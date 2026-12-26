// wyOuter provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, upgradeToHttps } = require("./runtime.js");
const { assertProviderPlatform, WY_OUTER_API } = require("./shared.js");

async function wyOuterGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "网易云官方仅支持wy平台");
  const id = songId ?? songInfo?.id ?? songInfo?.songmid;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 网易云官方缺少歌曲ID`);
  const url = WY_OUTER_API.replace("{id}", encodeURIComponent(String(id)));
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent() },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const ct = String(res.headers?.["content-type"] || "");
  if (res.statusCode !== 200 || !/audio|octet|mpeg/i.test(ct)) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 网易云该歌曲不可试听(可能需VIP)，跳过`);
  }
  // v10.3.1：outer 302 落点实测为 http://m802.music.126.net/...，同路径 HTTPS 206 可播；
  // 统一升级后再交付，避免明文落地 + Android cleartext 风险。
  return upgradeToHttps(res.url || url);
}

module.exports = { wyOuterGetUrl };
