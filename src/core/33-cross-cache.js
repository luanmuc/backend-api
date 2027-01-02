// ============================================================
// v9.0 业务层 · 33-cross-cache（跨平台兜底缓存：容量/过期/键构造/读写）
// ============================================================

const { buildCacheKey } = require("./07-net.js");

const CROSS_FALLBACK_CACHE_MAX = 200;

const CROSS_FALLBACK_CACHE_TTL_MS = 10 * 60 * 1000;

const crossFallbackCache = new Map();

function crossCacheKey(platform, songInfo, quality) {
  return buildCacheKey(`cross_${platform}`, songInfo, quality);
}

function getCrossFallbackCached(platform, songInfo, quality) {
  const key = crossCacheKey(platform, songInfo, quality);
  const e = crossFallbackCache.get(key);
  if (!e) return null;
  if (Date.now() - e.ts > CROSS_FALLBACK_CACHE_TTL_MS) { crossFallbackCache.delete(key); return null; }
  // v10.19.0（SF-02）：跨平台缓存也必须服从交付结果的 expiresAt（提前 30s 失效）与 cacheable=false。
  // v10.19.1：verified=false（验真未定论）只允许 App 短 TTL 接力，不得进 10 分钟源侧跨平台缓存。
  const result = e.result;
  if (result && (result.cacheable === false || result.verified === false)) { crossFallbackCache.delete(key); return null; }
  const exp = Number(result && result.expiresAt) || 0;
  if (exp > 0 && Date.now() >= exp - 30000) { crossFallbackCache.delete(key); return null; }
  return e;
}

function setCrossFallbackCached(platform, songInfo, quality, result) {
  if (result && (result.cacheable === false || result.verified === false)) return;
  const exp = Number(result && result.expiresAt) || 0;
  if (exp > 0 && exp - Date.now() <= 30000) return;
  if (crossFallbackCache.size > CROSS_FALLBACK_CACHE_MAX) crossFallbackCache.clear();
  const now = Date.now();
  crossFallbackCache.set(crossCacheKey(platform, songInfo, quality), {
    ts: now,
    verifiedAt: now,
    result,
  });
}

/* v9.1（缓存可用性）：命中后发现 URL 已失效时按「同一 key 语义」精确删除。
 * 键构造只在本模块内持有，调用方不要自己拼 key（拼错就删不掉，等于没修）。 */
function deleteCrossFallbackCached(platform, songInfo, quality) {
  return crossFallbackCache.delete(crossCacheKey(platform, songInfo, quality));
}

// v10.0.0 K32：播放失败回传时清掉指向该子源的跨平台缓存条目，避免继续复用坏链。
function clearCrossFallbackCachedBySource(sourceId) {
  let cleared = 0;
  for (const [k, e] of Array.from(crossFallbackCache.entries())) {
    const r = e && e.result;
    if (r && (r.subSource === sourceId || r.sourceId === sourceId)) { crossFallbackCache.delete(k); cleared++; }
  }
  return cleared;
}

module.exports = {
  clearCrossFallbackCachedBySource,
  CROSS_FALLBACK_CACHE_MAX,
  CROSS_FALLBACK_CACHE_TTL_MS,
  crossFallbackCache,
  crossCacheKey,
  getCrossFallbackCached,
  setCrossFallbackCached,
  deleteCrossFallbackCached,
};
