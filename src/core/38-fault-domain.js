// ============================================================
// v10.0.0 业务层 · 38-fault-domain（按上游故障域的短时熔断）
// 与单源断路器互补：同一上游（如 kxwa / haitangw / oiapi）下多个源共享基础设施，
// 当一个窗口内多个不同源出现基础设施类失败（网络/超时/5xx/限流），说明不是单源故障，
// 短时跳过该故障域全部源，避免在已挂的上游上串行耗完整条预算；任一源成功即清零。
// 状态为进程内跨请求；等价基线每条用例重新加载模块，默认隔离不影响旧行为。
// ============================================================
const { ERROR_CODES } = require("./02-error-codes.js");
const { cfg } = require("./02-config.js");
const { logWarn } = require("./01-log.js");

const FAULT_DOMAIN_THRESHOLD = 2;
const FAULT_DOMAIN_WINDOW_MS = 60 * 1000;
const FAULT_DOMAIN_COOLDOWN_MS = 5 * 60 * 1000;
const FAULT_DOMAIN_MAX_ENTRIES = 100;

const faultDomainState = new Map();

function normDomain(domain) {
  return String(domain || "").trim().toLowerCase();
}

function isInfrastructureFailureCode(code) {
  const c = String(code || "");
  return c === ERROR_CODES.NETWORK_ERROR
    || c === ERROR_CODES.NETWORK_TIMEOUT
    || c === ERROR_CODES.SERVER_ERROR
    || c === ERROR_CODES.RATE_LIMIT;
}

function getDomainEntry(domain, now = Date.now()) {
  const key = normDomain(domain);
  if (!key) return null;
  const st = faultDomainState.get(key);
  if (!st) return null;
  const windowMs = Math.max(1000, Number(cfg("faultDomainWindowMs", FAULT_DOMAIN_WINDOW_MS)) || FAULT_DOMAIN_WINDOW_MS);
  st.failures = (st.failures || []).filter(x => now - x.ts <= windowMs);
  if (st.openUntil && now >= st.openUntil) {
    st.openUntil = 0;
    st.failures = [];
  }
  if (!st.failures.length && !st.openUntil) {
    faultDomainState.delete(key);
    return null;
  }
  return st;
}

/** 判定某故障域是否在熔断冷却期 */
function isFaultDomainOpen(domain, now = Date.now()) {
  const st = getDomainEntry(domain, now);
  return !!(st && st.openUntil && now < st.openUntil);
}

function getFaultDomainOpenUntil(domain, now = Date.now()) {
  const st = getDomainEntry(domain, now);
  return st && st.openUntil && now < st.openUntil ? st.openUntil : null;
}

/**
 * 记录一次基础设施类失败；同一故障域窗口内不同源数达到阈值则开启冷却。
 * @returns {{opened:boolean, distinctSources:number, openUntil:number}}
 */
function recordFaultDomainFailure(sourceId, domain, code, now = Date.now()) {
  const key = normDomain(domain);
  if (!key || !sourceId || !isInfrastructureFailureCode(code)) return { opened: false, distinctSources: 0, openUntil: 0 };
  let st = faultDomainState.get(key);
  if (!st) {
    if (faultDomainState.size >= FAULT_DOMAIN_MAX_ENTRIES) {
      const oldest = faultDomainState.keys().next().value;
      if (oldest !== undefined) faultDomainState.delete(oldest);
    }
    st = { failures: [], openUntil: 0 };
    faultDomainState.set(key, st);
  }
  const windowMs = Math.max(1000, Number(cfg("faultDomainWindowMs", FAULT_DOMAIN_WINDOW_MS)) || FAULT_DOMAIN_WINDOW_MS);
  st.failures = (st.failures || []).filter(x => now - x.ts <= windowMs && x.sourceId !== sourceId);
  st.failures.push({ sourceId: String(sourceId), ts: now, code: String(code) });
  const distinct = new Set(st.failures.map(x => x.sourceId)).size;
  const threshold = Math.max(2, Number(cfg("faultDomainThreshold", FAULT_DOMAIN_THRESHOLD)) || FAULT_DOMAIN_THRESHOLD);
  let opened = false;
  if (distinct >= threshold && !(st.openUntil && now < st.openUntil)) {
    const cooldown = Math.max(1000, Number(cfg("faultDomainCooldownMs", FAULT_DOMAIN_COOLDOWN_MS)) || FAULT_DOMAIN_COOLDOWN_MS);
    st.openUntil = now + cooldown;
    opened = true;
    logWarn(`[故障域] ${key} 窗口内 ${distinct} 个源基础设施失败（${st.failures.map(x => x.sourceId).join(",")}），熔断 ${Math.round(cooldown / 1000)} 秒`);
  }
  return { opened, distinctSources: distinct, openUntil: st.openUntil || 0 };
}

/** 任一源成功即证明故障域可用，立即清零并关闭 */
function recordFaultDomainSuccess(domain, sourceId = "") {
  const key = normDomain(domain);
  if (!key) return false;
  const st = faultDomainState.get(key);
  if (!st) return false;
  faultDomainState.delete(key);
  if (st.openUntil) logWarn(`[故障域] ${key} 由 ${sourceId || "源"} 成功交付恢复，解除熔断`);
  return true;
}

function getFaultDomainSnapshot() {
  const out = {};
  for (const [domain, st] of faultDomainState) {
    out[domain] = { failures: st.failures.map(x => ({ ...x })), openUntil: st.openUntil || 0 };
  }
  return out;
}

function resetFaultDomains() {
  faultDomainState.clear();
}

module.exports = {
  FAULT_DOMAIN_THRESHOLD,
  FAULT_DOMAIN_WINDOW_MS,
  FAULT_DOMAIN_COOLDOWN_MS,
  isInfrastructureFailureCode,
  isFaultDomainOpen,
  getFaultDomainOpenUntil,
  recordFaultDomainFailure,
  recordFaultDomainSuccess,
  getFaultDomainSnapshot,
  resetFaultDomains,
};
