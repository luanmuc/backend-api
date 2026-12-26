// cxzjaWy provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, USER_CONFIG, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require("./runtime.js");
const { assertProviderPlatform, resolveWyExtraSongId, CXZJA_WY_LEVEL, CXZJA_WY_API, previewFragmentError } = require("./shared.js");

// CXZJA 网易云：JSON 接口（data.url），只接 128k/320k/flac；hires 实测与 lossless 同为 flac16，不映射。
async function cxzjaWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "CXZJA网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "CXZJA网易");
  const q = String(quality || "128k").toLowerCase();
  const level = CXZJA_WY_LEVEL[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: CXZJA网易不支持音质 ${q}`);
  const token = String(USER_CONFIG.cxzjaWyToken || "").trim();
  if (!token) {
    const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: CXZJA网易缺少凭据配置（cxzjaWyToken）`);
    cfgErr.code = ERROR_CODES.CONFIG_ERROR;
    throw cfgErr;
  }
  const target = `${CXZJA_WY_API}?token=${encodeURIComponent(token)}&mode=json&rid=${encodeURIComponent(id)}&br=${encodeURIComponent(level)}`;
  const res = await httpRequestWithRetry(target, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res && res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: CXZJA网易返回无效`);
  const code = Number(body.code);
  if (code === 429 || code === 511 || code === 514) {
    const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: CXZJA网易请求受限(${code}${body.msg ? " " + body.msg : ""})`);
    rateErr.code = ERROR_CODES.RATE_LIMIT;
    throw rateErr;
  }
  const msg = body.msg || body.message;
  const url = body.data && typeof body.data.url === "string" ? body.data.url : "";
  if (code !== 200 || !HTTP_URL_REGEX.test(url)) {
    throw new Error(msg ? `${ERROR_CODES.NOT_FOUND}: ${msg}` : `${ERROR_CODES.NOT_FOUND}: CXZJA网易未返回可用链接`);
  }
  const u = upgradeToHttps(url);
  if (isPreviewFragmentUrl(u)) throw previewFragmentError("CXZJA网易只给试听片段", u, q);
  return u;
}

module.exports = { cxzjaWyGetUrl };
