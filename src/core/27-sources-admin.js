// ============================================================
// v9.0 业务层 · 27-sources-admin（源开关与账本清理（toggleSource / clear 系列））
// v9.12.0：依赖已显式化（直接 import canonical 模块）；不再通过 dep(name)/legacy 注入
// ============================================================
const { PROBE_PASS_REQUIRED } = require("./17-health-check.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { logInfo } = require("./01-log.js");
const { recordHealthEvent } = require("./03-events.js");
const { failCache, successCache } = require("./07-net.js");
const { fragmentUrlMap, fragmentSourceMap, previewCooldownMap, deliveryQualityMap, deliveryConfidenceMap, deliveryMetaMap, probeState, playDeadTrialAt, resolveDeadTrialAt, clearPlayDeadTrials, clearResolveDeadTrials, clearTrialKeys, clearResolveDead } = require("./36-runtime-state.js");
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const { userEnabled, manualOff, manualOffAt, autoOff, autoOffReason, autoOffAt } = require("./35-source-switch.js");
const { qualitySkipProbeAt, playDeadStreak, playDeadDeadline, playDeadQuality, resolveDeadStreak, resolveDeadDeadline, getBreaker } = require("./34-breaker-state.js");
const { crossFallbackCache } = require("./33-cross-cache.js");

function toggleSource(target, enabled) {
  if (!target || !SOURCE_HANDLERS[target]) throw new Error(`${ERROR_CODES.PARAM_ERROR}: unknown source id`);
  const next = enabled !== false;
  userEnabled[target] = next;
  if (next) {
    delete manualOff[target];
    delete manualOffAt[target];
    delete autoOff[target];
    delete autoOffReason[target];
    delete autoOffAt[target];
  } else {
    manualOff[target] = true;
    manualOffAt[target] = Date.now();
  }
  clearSourceLedger(target, { scope: 'authority' });
  clearCrossFallbackCache();
  logInfo(`[源开关] ${target} ${next ? "开启" : "关闭"}，已清用户账（失败缓存/摘除/熔断限流/探测态），保留质量历史`);
  recordHealthEvent({ event: "config_change", sourceId: target, reason: next ? "toggle_on" : "toggle_off" });
  return { id: target, enabled: next, userEnabled: next, autoOff: false };
}

function clearSourceLedger(source, opts = {}) {
  const scope = opts.scope || 'all';
  const handler = SOURCE_HANDLERS[source];
  if (!handler) return false;
  // failCache 按平台前缀清（旧实现会误删所有平台的失败缓存：读 handler.platforms 清的是全部含前缀项，但
  // 这里严格限定本 handler 的平台；同时补清 successCache，旧实现漏掉导致关源重开后还吃旧缓存）。
  const prefixes = (handler.platforms || []).map(p => `fail_${p}`);
  for (const k of Array.from(failCache.keys())) {
    if (!prefixes.length || prefixes.some(pre => k.includes(pre))) failCache.delete(k);
  }
  for (const k of Array.from(successCache.keys())) {
    const entry = successCache.getExpired ? successCache.getExpired(k) : (successCache.get ? successCache.get(k) : null);
    if (entry && entry.source === source) successCache.delete(k);
  }
  // v9.8：片段兜底/冷却/交付旁路/质量短路探路窗口同样属于用户账，切源/清账时必须一并清。
  for (const [k, v] of Array.from(fragmentUrlMap.entries())) {
    if (v && v.source === source) fragmentUrlMap.delete(k);
  }
  for (const [k, v] of Array.from(fragmentSourceMap.entries())) {
    if (v && v.sources && v.sources.has(source)) {
      v.sources.delete(source);
      if (v.bySource && typeof v.bySource.delete === "function") v.bySource.delete(source);
      if (!v.sources.size) fragmentSourceMap.delete(k);
    }
  }
  previewCooldownMap.delete(source);
  for (const k of Array.from(deliveryQualityMap.keys())) if (String(k).startsWith(source + "|")) deliveryQualityMap.delete(k);
  for (const map of [deliveryConfidenceMap, deliveryMetaMap]) {
    if (!map) continue;
    for (const k of Array.from(map.keys())) if (String(k).startsWith(source + "|")) map.delete(k);
  }
  for (const k of Array.from(qualitySkipProbeAt.keys())) if (String(k).startsWith(source + ":")) qualitySkipProbeAt.delete(k);
  playDeadStreak.delete(source);
  playDeadDeadline.delete(source);
  playDeadQuality.delete(source);
  clearResolveDead(source);
  clearPlayDeadTrials(source);
  delete probeState.sleeping[source];
  delete probeState.deadCount[source];
  delete probeState.sleepRound[source];
  delete probeState.sleepAt[source];
  probeState.failCount[source] = 0;
  const br = getBreaker(source);
  br.state = "closed"; br.failureCount = 0; br.lastFailureTime = 0;
  br.rateLimitUntil = 0; br.rateLimited = false;
  if (br.byQuality) for (const q of Object.keys(br.byQuality)) {
    const s = br.byQuality[q];
    if (!s || typeof s !== "object") continue;
    if (s.breaker && typeof s.breaker === "object") {
      s.breaker.state = "closed"; s.breaker.failureCount = 0; s.breaker.lastFailureTime = 0; s.breaker.trialInFlight = false;
    }
    s.rateLimitCount = 0; s.rateLimitUntil = 0; s.rateLimited = false;
    // v9.8：definitiveFail/linkExpired 参与档位短路，authority 作用域也必须清，否则重开后仍被短路。
    s.definitiveFail = 0; s.linkExpired = 0;
    if (scope !== 'authority') { s.fail = 0; s.success = 0; s.businessFail = 0; s.req = 0; s.time = 0; }
  }
  return true;
}

function clearCrossFallbackCache() {
  crossFallbackCache.clear();
}

// [compat-reexport-frozen] 兼容 re-export 冻结：probeState/clear* 等 canonical 为 36-runtime-state.js；此处仅保留历史导出面，不再新增。
module.exports = {
  toggleSource,
  clearSourceLedger,
  clearCrossFallbackCache,
  clearResolveDead,
  clearPlayDeadTrials,
  probeState,
  clearResolveDeadTrials,
  clearTrialKeys,
  playDeadTrialAt,
  resolveDeadTrialAt,
};
