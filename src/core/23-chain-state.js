// ============================================================
// v9.10.0 业务层 · 23-chain-state（熔断/摘除/短路状态机：canExecute、半开试探、档位账本）
// 从 22-chain 按职责拆出：只读写运行态裁决与健康账本，不参与链构建/取链编排。
// v9.12.0：依赖已显式化（直接 import canonical 模块）；不再通过 dep(name)/legacy 注入
// ============================================================
const { cfg } = require("./02-config.js");
const { logDebug } = require("./01-log.js");
const { qualityRank } = require("./09-match.js");
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const { playDeadStreak, playDeadQuality, playDeadDeadline, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt, qualityShortCircuitKey, breakerMap, getBreaker } = require("./34-breaker-state.js");
const { playDeadTrialAt, resolveDeadTrialAt, previewCooldownMap, deliveryQualityMap } = require("./36-runtime-state.js");

function isResolveDead(sourceId, quality, consume) {
  const streak = resolveDeadStreak.get(sourceId) || 0;
  if (streak < PLAY_DEAD_STREAK) return false;
  const reviveMs = cfg('playDeadReviveMs', 5 * 60 * 1000);
  const age = Date.now() - (resolveDeadDeadline.get(sourceId) || 0);
  if (age < reviveMs) return true;
  const trialKey = sourceId;
  const lastTrial = resolveDeadTrialAt.get(trialKey) || 0;
  if (Date.now() - lastTrial < RESOLVE_DEAD_TRIAL_TTL_MS) return true;
  // 结构读（链构建/快照）只判“是否仍被摘除”：冷却到期就不再拦链；
  // 真正的唯一试探在发请求前的 preGate 消费，避免链构建先吃掉 trial 后 wrapExecute 又拦一次。
  if (!consume) return false;
  resolveDeadTrialAt.set(trialKey, Date.now());
  logDebug(`[取链摘除] ${sourceId} 半开试探放行 quality=${quality || "default"} age=${age}ms revive=${reviveMs}ms`);
  return false;
}

function isPlayDead(sourceId, quality, consume) {
  const streak = playDeadStreak.get(sourceId) || 0;
  if (streak < PLAY_DEAD_STREAK) return false;
  // v8.16.4（疑-31）：档位归因豁免——摘除由某一档触发、且请求的是另一档、且该档有真实成功史时放行。
  // 判据要求「该档至少成功交付并播放过 1 次」（success>0），证据不足一律照旧拦。
  // 这里只放行、不消费 trial：半开唯一试探仍归触发档，避免整条链同时涌入。
  const deadQ = playDeadQuality.get(sourceId);
  const reqQ = String(quality || "").toLowerCase();
  if (deadQ && deadQ !== "*" && reqQ && reqQ !== deadQ) {
    const slot = getBreaker(sourceId).byQuality[reqQ];
    if (slot && Number(slot.success || 0) > 0) return false;
  }
  const reviveMs = cfg('playDeadReviveMs', 5 * 60 * 1000);
  const age = Date.now() - (playDeadDeadline.get(sourceId) || 0);
  if (age < reviveMs) return true;
  // 冷却期满 → half-open：每个 源×音质档 只放一个试探请求，成功才真正复活，
  // 失败由 recordFailure 重新计时；绝不放整条链同时涌入。
  const trialKey = sourceId; // 半开只允许一个请求/源，不按档各放一个
  const lastTrial = playDeadTrialAt.get(trialKey) || 0;
  if (Date.now() - lastTrial < PLAY_DEAD_TRIAL_TTL_MS) return true;
  // 结构读不消费 trial；冷却到期即放链，唯一试探由 wrapExecute preGate 消费。
  if (!consume) return false;
  playDeadTrialAt.set(trialKey, Date.now());
  logDebug(`[摘除判定] ${sourceId} 半开试探放行 quality=${quality || "default"} age=${age}ms revive=${reviveMs}ms`);
  return false;
}

const BREAKER_COOLDOWN_MS = 180000;

function canExecute(sourceId, quality) {
  const b = getBreaker(sourceId);
  // F39/F41：带 quality 时先看该档自己的限流/熔断；源级只作为聚合摘要，不能连坐其他档。
  if (quality) {
    const qSlot = qualityLedger(b, quality);
    const qb = qSlot.breaker;
    if (qSlot.rateLimitUntil > 0) {
      if (Date.now() < qSlot.rateLimitUntil) return false;
      qSlot.rateLimitUntil = 0;
      qSlot.rateLimited = false;
    }
    if (qb.state === 'closed') return true;
    if (qb.state === 'open') {
      if (Date.now() - qb.lastFailureTime >= cfg('breakerCooldownMs', BREAKER_COOLDOWN_MS)) {
        qb.state = 'half-open';
        qb.trialInFlight = true; // F40：冷却到期只放这一枪，后续并发在 trial 结束前全拒绝
        return true;
      }
      return false;
    }
    // half-open：已有 trial 在飞就拒绝；上一枪被本地拦截/未落地时才补放一枪。
    if (!qb.trialInFlight) {
      qb.trialInFlight = true;
      return true;
    }
    return false;
  }
  // 旧入口（诊断/外部直接调用）保留源级行为；源级聚合只在全档 open 时才拦。
  if (b.rateLimitUntil > 0) {
    if (Date.now() < b.rateLimitUntil) return false;
    b.rateLimitUntil = 0; b.rateLimited = false;
  }
  if (b.state === 'closed') return true;
  if (b.state === 'open') {
    if (Date.now() - b.lastFailureTime >= cfg('breakerCooldownMs', BREAKER_COOLDOWN_MS)) {
      b.state = 'half-open';
      b.trialInFlight = true;
      return true;
    }
    return false;
  }
  if (b.state === 'half-open') {
    if (!b.trialInFlight) {
      b.trialInFlight = true;
      return true;
    }
    return false;
  }
  return false;
}

function isQualityHopeless(sourceId, quality, platform, opts) {
  const o = opts || {};
  const b = breakerMap.get(sourceId);
  if (!b || !b.byQuality) return false;
  const q = b.byQuality[String(quality)];
  if (!q) return false;
  if ((q.success || 0) > 0) return false;
  // v8.15（P1）：只统计确定性失败 + linkExpired；超时/5xx 交给 breaker 的短冷却/半开，
  // 避免唯一 flac 源连续临时失败被压 1 小时。
  // 兼容旧持久化/旧注入对象：没有 definitiveFail 字段时，旧 fail 就是当时的“全部失败”，沿用其口径。
  const definitive = q.definitiveFail === undefined ? (q.fail || 0) : q.definitiveFail;
  if ((definitive + (q.linkExpired || 0)) < cfg('qualityShortCircuitSamples', 3)) return false;
  const key = qualityShortCircuitKey(sourceId, quality);
  // v8.14.1（K08）：平台内只有这一个源能交付该高质档时，1h 窗口会把“唯一希望”压死；
  // 唯一源用更短的 10min 探路，仍然保持短路（不每次点歌都白试）。
  const uniqueQualitySource = !!platform && countActiveQualitySources(platform, quality) <= 1;
  const probeMs = uniqueQualitySource
    ? cfg('qualityShortCircuitUniqueProbeMs', 600000)
    : cfg('qualityShortCircuitProbeMs', 21600000);
  if (!qualitySkipProbeAt.has(key)) {
    if (o.setProbe !== false) qualitySkipProbeAt.set(key, Date.now() + probeMs); // 首次达标即短路
    return true;
  }
  if (Date.now() >= qualitySkipProbeAt.get(key)) { qualitySkipProbeAt.set(key, Date.now() + probeMs); return false; } // 到期放行探路
  return true;
}

const PLAY_DEAD_STREAK = 3;

const RESOLVE_DEAD_TRIAL_TTL_MS = 60 * 1000;

const PLAY_DEAD_TRIAL_TTL_MS = 60 * 1000;

function qualityLedger(b, quality) {
  const key = String(quality || 'default')
  let q = b.byQuality[key]
  if (!q) q = b.byQuality[key] = { req: 0, success: 0, time: 0, fail: 0, businessFail: 0, definitiveFail: 0, linkExpired: 0 }
  if (!q.breaker) q.breaker = { state: 'closed', failureCount: 0, lastFailureTime: 0, trialInFlight: false }
  if (typeof q.rateLimitCount !== 'number') q.rateLimitCount = 0
  if (typeof q.rateLimitUntil !== 'number') q.rateLimitUntil = 0
  if (typeof q.rateLimited !== 'boolean') q.rateLimited = false
  return q
}

function countActiveQualitySources(platform, quality) {
  if (!platform) return 0;
  const q = String(quality || "128k").toLowerCase();
  return Object.values(SOURCE_HANDLERS).filter(h => h && h.lifecycle === "active"
    && h.platforms && h.platforms.includes(platform)
    && h.chain && h.chain[platform] != null
    && qualityRank((h.maxQualityByPlatform && h.maxQualityByPlatform[platform]) || h.maxQuality) >= qualityRank(q)).length;
}

module.exports = {
  isResolveDead,
  isPlayDead,
  BREAKER_COOLDOWN_MS,
  canExecute,
  isQualityHopeless,
  previewCooldownMap,
  deliveryQualityMap,
  PLAY_DEAD_STREAK,
  RESOLVE_DEAD_TRIAL_TTL_MS,
  PLAY_DEAD_TRIAL_TTL_MS,
  qualityLedger,
  countActiveQualitySources,
};
