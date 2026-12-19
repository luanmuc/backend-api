// ============================================================
// v9.10.0 业务层 · 17-health-score（健康分/源统计/只读状态视图）
// 从 17-health-check 按职责拆出：只读账本派生指标，不调度拨测、不写健康状态。
// ============================================================
const { cfg } = require("./02-config.js");
const { getBreaker } = require("./34-breaker-state.js");
const { manualOff, manualOffAt, autoOff, autoOffAt, isUserEnabled } = require("./35-source-switch.js");
const { probeState, inflightCount, reqTimestamps, SOURCE_MAX_CONCURRENCY, RATE_WINDOW_MS, RATE_WINDOW_MAX } = require("./36-runtime-state.js");
const { isPlayDead } = require("./23-chain-state.js");

const probeSchedule = { lastStartedAt: 0, nextAt: 0 };

const qualityLastProbeAt = new Map();

const PROBE_WAKE_EVERY_ROUND = 10;

function getSourceStats(sourceId) {
  const b = getBreaker(sourceId);
  // v4.0：无样本时返回 null（App 显示"-"），不再用 1/9999 误导；同时暴露样本计数
  const reqCount = b.totalRequests || 0;
  const probeCount = b.probeRequests || 0;
  // v4.0：有效请求 = 总请求 - 版权/业务失败（无版权歌不惩罚源）；全部都是版权失败 → 无有效样本
  const validCount = Math.max(reqCount - (b.copyrightFail || 0), 0);
  return {
    successRate: validCount === 0 ? null : b.totalSuccess / validCount,
    avgTime: b.totalSuccess === 0 ? null : b.totalTime / b.totalSuccess,
    state: b.state,
    reqCount,
    probeCount,
    copyrightFail: b.copyrightFail || 0,
    // v4.0：按音质分档 { quality: {rate, avgTime, req, success, businessFail} }——flac 坏但 128k 好的源可精确呈现
    byQuality: Object.fromEntries(Object.entries(b.byQuality || {}).map(([quality, q]) => {
      const valid = Math.max(q.req - q.businessFail, 0);
      return [quality, {
        rate: valid === 0 ? null : q.success / valid,
        avgTime: q.success === 0 ? null : q.time / q.success,
        req: q.req, success: q.success, fail: q.fail, businessFail: q.businessFail,
        // F39/F41：按档熔断/限流状态必须能被快照/诊断读到，不再只看源级 state。
        state: q.breaker ? q.breaker.state : 'closed',
        rateLimited: !!q.rateLimited,
        rateLimitUntil: Number(q.rateLimitUntil || 0)
      }];
    }))
  };
}

// v9.11.0：源×档位统计驱动的独立健康分（只在真实请求样本足够时生效）。
// 与源级 computeHealthScore 同一公式与收缩先验，避免两套口径漂移；
// 返回 applied=false 时调用方必须回退源级分，保证无样本/少样本时排序不变。
const QUALITY_STAT_MIN_SAMPLES = 2;

function computeQualityHealthScore(sourceId, quality) {
  const b = getBreaker(sourceId);
  const qKey = String(quality || "128k").toLowerCase();
  const q = b && b.byQuality ? b.byQuality[qKey] : null;
  if (!q) return { score: null, rate: null, avgTime: null, samples: 0, applied: false };
  const req = Number(q.req || 0);
  const businessFail = Number(q.businessFail || 0);
  const valid = Math.max(req - businessFail, 0);
  const success = Number(q.success || 0);
  const avgTime = success > 0 ? Number(q.time || 0) / success : null;
  if (valid < QUALITY_STAT_MIN_SAMPLES) {
    return { score: null, rate: null, avgTime, samples: valid, applied: false };
  }
  const rate = (success + HEALTH_PRIOR_K * 0.5) / (valid + HEALTH_PRIOR_K);
  const timePenalty = Math.min((avgTime === null ? 9999 : avgTime) / 5000, 1) * HEALTH_TIME_PENALTY;
  const streak = q.breaker ? Number(q.breaker.failureCount || 0) : 0;
  const streakPenalty = Math.min(streak * HEALTH_STREAK_STEP, HEALTH_STREAK_CAP);
  const score = rate - timePenalty - streakPenalty;
  return { score, rate, avgTime, samples: valid, applied: true };
}

function computeHealthScore(sourceId) {
  const b = getBreaker(sourceId);
  // v6.0：有效真实请求 = 真实请求 - 版权/业务失败（无版权歌不惩罚健康分）
  // 修复：probe* 为独立计数(recordProbeResult 单独记账)，totalRequests/totalSuccess 不含探测——
  // 旧实现做减法会把真实样本削掉(探测多时 realReq 归零、成功率退回 0.5)，健康分系统性偏低且与面板成功率口径不一致
  const realReq = Math.max(b.totalRequests - (b.copyrightFail || 0), 0);
  const realSuccess = b.totalSuccess;
  // 真实样本成功率（置信度收缩）
  const rateReal = realReq === 0 ? 0.5 : (realSuccess + HEALTH_PRIOR_K * 0.5) / (realReq + HEALTH_PRIOR_K);
  // 探测样本参考（纯探测期：无真实样本时用探测成功率收缩）
  const probeReq = b.probeRequests || 0;
  const probeSuccess = b.probeSuccess || 0;
  const rateProbe = probeReq === 0 ? 0.5 : (probeSuccess + HEALTH_PRIOR_K * 0.5) / (probeReq + HEALTH_PRIOR_K);
  const rate = realReq > 0 ? rateReal : rateProbe; // 真实样本存在时主导，否则退回探测参考
  // 均时惩罚：真实样本均时优先，纯探测用探测均时；无样本按 9999 最劣
  const avgTime = realSuccess > 0
    ? b.totalTime / realSuccess   // v6.0：totalTime 只计真实成功耗时，不再减 probeTime（同 S1 口径修复）
    : (probeSuccess > 0 ? (b.probeTime || 0) / probeSuccess : 9999);
  const timePenalty = Math.min(avgTime / 5000, 1) * HEALTH_TIME_PENALTY;
  // 连续失败惩罚（熔断阈值内递增；已熔断由 canExecute 挡链，此处仅影响参考分）
  const streakPenalty = Math.min(b.failureCount * HEALTH_STREAK_STEP, HEALTH_STREAK_CAP);
  const score = rate - timePenalty - streakPenalty;
  return { score, rate, avgTime, state: b.state };
}

function getHealthOffState(id, h) {
  if (manualOff[id]) return { offReason: "USER_OFF", offAt: Number(manualOffAt[id] || 0) };
  if (!isUserEnabled(id)) return { offReason: "DEFAULT_OFF", offAt: 0 };
  if (autoOff[id]) return { offReason: "AUTO_OFF_PROBE", offAt: Number(autoOffAt[id] || 0) };
  if (probeState.sleeping[id]) return { offReason: "SLEEPING", offAt: Number(probeState.sleepAt[id] || 0) };
  if (isPlayDead(id)) return { offReason: "PLAY_DEAD", offAt: 0 };
  return { offReason: null, offAt: 0 };
}

function peekThrottle(sourceId) {
  const now = Date.now();
  const inflight = inflightCount.get(sourceId) || 0;
  const maxConc = cfg('maxConcurrency', SOURCE_MAX_CONCURRENCY);
  const winMs = cfg('rateWindowMs', RATE_WINDOW_MS);
  const winMax = cfg('rateWindowMax', RATE_WINDOW_MAX);
  const original = reqTimestamps.get(sourceId) || [];
  const ts = original.filter(t => now - t < winMs);
  const concurrent = inflight >= maxConc;
  const windowFull = ts.length >= winMax;
  return {
    active: concurrent || windowFull,
    reason: concurrent ? 'LOCAL_THROTTLE_CONCURRENCY' : (windowFull ? 'LOCAL_THROTTLE_WINDOW' : null),
    inflight,
    maxConcurrency: maxConc,
    windowCount: ts.length,
    windowMax: winMax,
    untilMs: windowFull ? Number(ts[0] || now) + winMs : 0,
  };
}

const HEALTH_PRIOR_K = 4;      // 置信度收缩伪计数（样本少时成功率向 0.5 收缩，防止"1 次成功=满分"）

const HEALTH_TIME_PENALTY = 0.5; // 均时惩罚系数（归一化到 5000ms）

const HEALTH_STREAK_STEP = 0.08; // 每 1 次连续失败扣分

const HEALTH_STREAK_CAP = 0.5;   // 连续失败惩罚上限



function chainSortMetric(h, quality) {
  const source = computeHealthScore(h.id);
  const verifiedBoost = h.verified ? 0.15 : 0;
  if (!quality) return { score: source.score + verifiedBoost, avgTime: source.avgTime };
  const qs = computeQualityHealthScore(h.id, quality);
  // v9.11.0：只有该源×该档达到最小真实样本数才混合档位分；否则保持源级分不变。
  // 权重 0.5/0.5：档位分能纠正「总成功率高但某档一直挂」的源，又不会被 2 次小样本完全支配。
  if (!qs.applied) return { score: source.score + verifiedBoost, avgTime: source.avgTime };
  return {
    score: source.score * 0.5 + qs.score * 0.5 + verifiedBoost,
    avgTime: qs.avgTime !== null ? qs.avgTime : source.avgTime,
  };
}

// v9.12.0：从 13-chain-helpers 迁入（唯一实现），打断 22-chain ↔ 13-chain-helpers 直接环；
// 13 保留 re-export 兼容旧导出面。
function sortChainByHealth(chain, quality = null) {
  // F62：排序函数自带 eligible 防线；buildSourceChain 仍是唯一过滤入口，这里只防复用退化。
  // v9.11.0：传入 quality 时用「源×档位」真实统计修正排序；无样本/未传时与旧行为逐字段一致。
  return chain.slice().filter(x => x && x.eligible !== false && !x.skipReason).map((h, index) => ({ h, index })).sort((a, b) => {
    const ma = chainSortMetric(a.h, quality);
    const mb = chainSortMetric(b.h, quality);
    if (Math.abs(mb.score - ma.score) > 0.05) return mb.score - ma.score;
    const dt = (ma.avgTime === null ? 9999 : ma.avgTime) - (mb.avgTime === null ? 9999 : mb.avgTime);
    if (Math.abs(dt) > 0.001) return dt;
    return a.index - b.index;
  }).map(x => x.h);
}

module.exports = {
  probeSchedule,
  PROBE_WAKE_EVERY_ROUND,
  qualityLastProbeAt,
  getSourceStats,
  computeHealthScore,
  computeQualityHealthScore,
  QUALITY_STAT_MIN_SAMPLES,
  getHealthOffState,
  peekThrottle,
  chainSortMetric,
  sortChainByHealth,
  HEALTH_PRIOR_K,
  HEALTH_TIME_PENALTY,
  HEALTH_STREAK_STEP,
  HEALTH_STREAK_CAP,
};
