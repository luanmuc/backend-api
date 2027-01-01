// ============================================================
// v10.19.0（SF-04）业务层 · 41-delivery（实际交付平台映射 + 交付出口统一收尾）
// 从 22-chain 按缝拆出；对调用方保持 22-chain 兼容 re-export。
// ============================================================
const { deliveryPlatform: GENERATED_DELIVERY_PLATFORM } = require("../providers/generated.js");
const { parseUrlExpiresAt } = require("./07-net.js");

function actualDeliveryPlatform(sourceId, requestedPlatform) {
  return DELIVERY_PLATFORM_OVERRIDE[sourceId] || requestedPlatform;
}

const DELIVERY_PLATFORM_OVERRIDE = Object.freeze({ ...GENERATED_DELIVERY_PLATFORM });

/**
 * v10.0.0 统一跨平台交付出口：suyinKuwo 源内跨平台与 tryCrossPlatformFallback 共享链跨平台
 * 都经此补齐 sourcePlatform / crossPlatform / fallback{mode,from,to}，下游只认一种元数据形状。
 */
function finalizeDelivery(result, requestedPlatform, explicitMode) {
  if (!result || typeof result !== "object") return result;
  const out = { ...result };
  const sp = out.sourcePlatform || actualDeliveryPlatform(out.subSource, requestedPlatform);
  if (sp) out.sourcePlatform = sp;
  const cross = !!(requestedPlatform && sp && sp !== requestedPlatform);
  out.crossPlatform = cross;
  if (cross) {
    const mode = explicitMode || (out.fallback && out.fallback.mode) || (DELIVERY_PLATFORM_OVERRIDE[out.subSource] ? "source-internal" : "shared-chain");
    out.fallback = Object.assign({ from: requestedPlatform, to: sp }, out.fallback || {}, { mode });
  }
  // v10.19.0（SF-02 / F-11）：URL 缓存契约统一由交付出口补齐，App 才能按 expiresAt 收敛 TTL、
  // 区分未验真与不可缓存结果。旧调用方未显式提供时：verified 默认 true（沿用历史可缓存语义），
  // fragment 一律 cacheable=false；URL 自带显式过期参数则透传 epoch ms（已到期/不足 30s 标不可缓存）。
  // v10.19.1：verified=false 表示「验真未定论」——允许 App 落盘短 TTL（2 分钟）供下一曲预取接力，
  // 但不进源侧成功/跨平台长缓存；cacheable=false（片段/已过期）才完全禁止落盘。
  let parsedExp = null;
  if (out.expiresAt === undefined) {
    parsedExp = parseUrlExpiresAt(out.url);
    out.expiresAt = parsedExp > 0 ? parsedExp : 0;
  } else {
    const n = Number(out.expiresAt);
    out.expiresAt = Number.isFinite(n) && n > 0 ? n : 0;
  }
  if (out.verified === undefined) out.verified = true;
  else out.verified = out.verified === true;
  if (out.cacheable === undefined) out.cacheable = true;
  else out.cacheable = out.cacheable !== false;
  if (out.fragment === true || parsedExp === -1) out.cacheable = false;
  return out;
}

module.exports = { actualDeliveryPlatform, DELIVERY_PLATFORM_OVERRIDE, finalizeDelivery };
