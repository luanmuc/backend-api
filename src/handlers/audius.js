// audius provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, httpRequestWithRetry, getMobileUserAgent } = require("./runtime.js");
const { assertProviderPlatform, AUDIUS_API, AUDIUS_APP_NAME, AUDIUS_TIMEOUT_MS } = require("./shared.js");

async function audiusGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["au"], "audius 只注册 au 平台");
  const id = String((songInfo && (songInfo.songmid ?? songInfo.id)) || songId || "").trim();
  // Audius 的 songmid 就是 track 短 id（如 QJpGKw），大小写敏感，不做小写化/trim 之外的处理。
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius 缺 songmid`);
  const selectedQuality = String(quality || "320k").toLowerCase();
  // 只有 mp3 原文件，两个档位交付同一 URL（低档拿到原文件，不低于声明）。未知档明确报错，不回落。
  if (selectedQuality !== "128k" && selectedQuality !== "320k") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius 不支持音质 ${selectedQuality}`);
  }
  const res = await httpRequestWithRetry(`${AUDIUS_API}/tracks/${encodeURIComponent(id)}?app_name=${AUDIUS_APP_NAME}`, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent() },
    timeout: AUDIUS_TIMEOUT_MS,
    cancelToken
  }, 1);
  const t = res && res.body && res.body.data;
  if (!t || t.id !== id) throw new Error(`${ERROR_CODES.NOT_FOUND}: audius 曲目不存在(${id})`);
  // is_streamable=false 时 /stream 实测 404（qRgvP「周杰伦 - 反方向的钟」），不能当可播交付。
  if (t.is_streamable !== true) throw new Error(`${ERROR_CODES.NOT_FOUND}: audius 曲目不可流式(${id})`);
  // 不在这里跟随 302：跳转目标是带签名的 creatornode 直链，音源侧只拼 URL，不下载 8MB 音频。
  return `${AUDIUS_API}/tracks/${encodeURIComponent(id)}/stream?app_name=${AUDIUS_APP_NAME}`;
}

module.exports = { audiusGetUrl };
