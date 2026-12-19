// ============================================================
// v9.0 业务层 · 28-health-export（健康状态导出（exportHealthState 与常量））
// v9.12.0：依赖已显式化（直接 import canonical 模块）；不再通过 dep(name)/legacy 注入
// ============================================================
const { HEALTH_STATE_VERSION, HEALTH_STATE_SOURCE_VERSION, HEALTH_STATES, HEALTH_QUALITY_NUMBER_FIELDS, HEALTH_QUALITIES } = require("./37-health-constants.js");
const { canExecute, qualityLedger } = require("./23-chain-state.js");
const { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require("./11-provider-meta.js");
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const { isUserEnabled, manualOff, manualOffAt, autoOff, autoOffAt, autoOffReason } = require("./35-source-switch.js");
const { getBreaker, playDeadStreak, playDeadDeadline, playDeadQuality, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt } = require("./34-breaker-state.js");

function exportHealthState() {
  const sources = {};
  for (const id of Object.keys(SOURCE_HANDLERS)) {
    const b = getBreaker(id);
    const byQuality = {};
    for (const [quality, q] of Object.entries(b.byQuality || {})) {
      if (!HEALTH_QUALITIES.includes(quality)) continue;
      byQuality[quality] = {};
      for (const field of HEALTH_QUALITY_NUMBER_FIELDS) byQuality[quality][field] = Number(q[field] || 0);
      // v9.8：档位限流三字段随快照落盘（旧版只落 rateLimited，重启后限流截止时间丢失）
      byQuality[quality].rateLimited = !!q.rateLimited;
      byQuality[quality].rateLimitCount = Number(q.rateLimitCount || 0);
      byQuality[quality].rateLimitUntil = Number(q.rateLimitUntil || 0);
      // v8.16.2（R-01）：档位熔断器必须随档位一起落盘。旧实现只写 7 个数字字段，
      // 恢复后 byQuality 条目没有 breaker，qualityLedger 会补一个默认 closed，
      // canExecute 于是直接放行——熔断在 App 每次冷启动 restore 后 100% 失效。
      const qbOld = q.breaker || {};
      byQuality[quality].breaker = {
        state: HEALTH_STATES.includes(qbOld.state) ? qbOld.state : "closed",
        failureCount: Number(qbOld.failureCount || 0),
        lastFailureTime: Number(qbOld.lastFailureTime || 0),
        trialInFlight: qbOld.trialInFlight === true
      };
    }
    sources[id] = {
      breaker: {
        state: HEALTH_STATES.includes(b.state) ? b.state : "closed",
        failureCount: Number(b.failureCount || 0),
        lastFailureTime: Number(b.lastFailureTime || 0),
        totalRequests: Number(b.totalRequests || 0),
        totalSuccess: Number(b.totalSuccess || 0),
        totalTime: Number(b.totalTime || 0),
        probeRequests: Number(b.probeRequests || 0),
        probeSuccess: Number(b.probeSuccess || 0),
        probeTime: Number(b.probeTime || 0),
        copyrightFail: Number(b.copyrightFail || 0),
        rateLimitCount: Number(b.rateLimitCount || 0),
        rateLimitUntil: Number(b.rateLimitUntil || 0),
        rateLimited: !!b.rateLimited,
        lastQuality: HEALTH_QUALITIES.includes(String(b.lastQuality || "").toLowerCase()) ? String(b.lastQuality).toLowerCase() : null
      },
      byQuality,
      playDead: {
        streak: Number(playDeadStreak.get(id) || 0),
        deadline: Number(playDeadDeadline.get(id) || 0),
        // v8.16.4（疑-31）：触发档随快照走——不持久化的话重启后豁免面直接回退成「源级」，
        // 表现为「重启后高档失败又把整源摘掉」。
        quality: playDeadQuality.get(id) || null
      },
      // v8.16.2（R-12⑤）：取链摘除必须与播放摘除对称持久化——旧实现只导 playDead，
      // 重启后「取链摘除」立即复活，而「播放摘除」保留，两种摘除的保护强度不一致。
      resolveDead: {
        streak: Number(resolveDeadStreak.get(id) || 0),
        deadline: Number(resolveDeadDeadline.get(id) || 0)
      }
    };
  }
  const qualityShortCircuit = {};
  for (const [key, at] of qualitySkipProbeAt) {
    const [id, quality] = String(key).split(":");
    if (!SOURCE_HANDLERS[id] || !HEALTH_QUALITIES.includes(quality)) continue;
    const n = Number(at);
    if (Number.isFinite(n) && n > 0) qualityShortCircuit[`${id}:${quality}`] = n;
  }
  // v8.14：用户意图永久持久化；autoOff 只做短期临时态，也一并导出供启动复验。
  const controls = collectHealthControls();
  return { v: HEALTH_STATE_VERSION, sourceVersion: HEALTH_STATE_SOURCE_VERSION, savedAt: Date.now(), sources, qualityShortCircuit, controls };
}







function collectHealthControls() {
  const controls = {};
  for (const id of Object.keys(SOURCE_HANDLERS)) {
    controls[id] = {
      enabled: isUserEnabled(id),
      manualOff: !!manualOff[id],
      manualOffAt: Number(manualOffAt[id] || 0),
      autoOff: !!autoOff[id],
      autoOffAt: Number(autoOffAt[id] || 0),
      autoOffReason: autoOffReason[id] || null
    };
  }
  return controls;
}





// [compat-reexport-frozen] 兼容 re-export 冻结：HEALTH_* 常量 canonical 为 37-health-constants.js；此处仅保留历史导出面，不再新增。
module.exports = {
  exportHealthState,
  HEALTH_QUALITIES,
  HEALTH_QUALITY_NUMBER_FIELDS,
  HEALTH_STATES,
  collectHealthControls,
  HEALTH_STATE_VERSION,
  HEALTH_STATE_SOURCE_VERSION,
};
