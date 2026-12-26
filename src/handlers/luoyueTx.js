// luoyueTx provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, httpRequestWithRetry, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require("./runtime.js");
const { assertProviderPlatform, resolveTxSongMid, LUOYUE_TX_QUALITY, LUOYUE_TX_API, LUOYUE_TX_TIMEOUT_MS, previewFragmentError } = require("./shared.js");

async function luoyueTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["tx"], "落月只注册了 tx");
  const mid = resolveTxSongMid(songId, songInfo, "落月tx");
  const selectedQuality = String(quality || "128k").toLowerCase();
  const q = LUOYUE_TX_QUALITY[selectedQuality];
  // 上游按数字档位取链（6=128k / 8=320k / 10=flac / 14=flac24bit 192kHz·24bit）。
  // 未知档位明确报错，不得回落到别的档，否则「请求 flac 拿到 128k」会被能力层记成 flac 成功。
  if (!q) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 落月tx不支持音质 ${selectedQuality}`);
  const res = await httpRequestWithRetry(`${LUOYUE_TX_API}?mid=${encodeURIComponent(mid.trim())}&quality=${q}`, {
    method: "GET",
    headers: { "User-Agent": "LX-Music-Mobile", "Referer": "https://api.vkeys.cn/" },
    timeout: LUOYUE_TX_TIMEOUT_MS,
    cancelToken
  }, 1);
  const d = res && res.body;
  // 实测成功形：{ code: 0, message: "访问成功", data: { songMID, kbps, link, url } }；
  // 与 v2 线路的 code:200 不同，这里 code 0 才是成功。
  // 2026-12-23（拾光吸收）：110001 是上游风控/限流（历史回归里被误归 NOT_FOUND，1h 业务失败缓存
  // 会掩盖恢复）；限流归 RATE_LIMIT：TTL 0 不写失败缓存，走 30s 退避，由外层按限流证据裁决。
  if (!d || Number(d.code) !== 0) {
    const upstreamMsg = (d && (d.message || d.msg)) || "响应异常";
    if (String(d && d.code) === "110001" || /风控|限流|频繁|rate\s*limit|too\s*many\s*requests|cookie\s*异常/i.test(String(upstreamMsg))) {
      const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: 落月tx ${upstreamMsg}`);
      rateErr.code = ERROR_CODES.RATE_LIMIT;
      throw rateErr;
    }
    const notFoundErr = new Error(`${ERROR_CODES.NOT_FOUND}: 落月tx ${upstreamMsg}`);
    notFoundErr.code = ERROR_CODES.NOT_FOUND;
    throw notFoundErr;
  }
  const url = d.data && typeof d.data.url === "string" ? d.data.url : "";
  if (!url || !HTTP_URL_REGEX.test(url)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: 落月tx 未返回可用直链`);
  const u = upgradeToHttps(url);
  if (isPreviewFragmentUrl(u)) {
    throw previewFragmentError("落月tx只给试听片段", u, selectedQuality);
  }
  return u;
}

module.exports = { luoyueTxGetUrl };
