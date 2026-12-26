// baimusicWy provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require("./runtime.js");
const { assertProviderPlatform, resolveWyExtraSongId, BAIMUSIC_WY_QUALITY, BAIMUSIC_WY_API, isWyCdnDirectUrl, previewFragmentError } = require("./shared.js");

async function baimusicWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "baimusic网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "baimusic网易");
  const q = String(quality || "128k").toLowerCase();
  const level = BAIMUSIC_WY_QUALITY[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: baimusic网易不支持音质 ${q}`);
  const target = `${BAIMUSIC_WY_API}?source=wy&musicId=${encodeURIComponent(id)}&quality=${encodeURIComponent(level)}`;
  const res = await httpRequestWithRetry(target, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res && res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: baimusic网易返回无效`);
  if (Number(body.code) !== 0) {
    throw new Error(body.msg || body.message ? `${ERROR_CODES.NOT_FOUND}: ${body.msg || body.message}` : `${ERROR_CODES.NOT_FOUND}: baimusic网易未返回可用链接`);
  }
  const raw = typeof body.url === "string" ? body.url : "";
  if (!HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.NOT_FOUND}: baimusic网易未返回可用链接`);
  const u = upgradeToHttps(raw);
  if (!isWyCdnDirectUrl(u)) throw new Error(`${ERROR_CODES.NOT_FOUND}: baimusic网易返回非 music.126.net 直链`);
  if (isPreviewFragmentUrl(u)) throw previewFragmentError("baimusic网易只给试听片段", u, q);
  return u;
}

module.exports = { baimusicWyGetUrl };
