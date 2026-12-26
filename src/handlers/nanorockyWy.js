// nanorockyWy provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, assertDeliverableUrl } = require("./runtime.js");
const { assertProviderPlatform, resolveWyExtraSongId, NANOROCKY_WY_BR, NANOROCKY_WY_API } = require("./shared.js");

// NanoRocky Meting 网易云：/ 直接 206 音频流；999000 实测 192kHz/24bit FLAC，flac/flac24bit 共用。
async function nanorockyWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "NanoRocky网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "NanoRocky网易");
  const q = String(quality || "128k").toLowerCase();
  const br = NANOROCKY_WY_BR[q];
  if (!br) throw new Error(`${ERROR_CODES.PARAM_ERROR}: NanoRocky网易不支持音质 ${q}`);
  const u = `${NANOROCKY_WY_API}?server=netease&type=url&id=${encodeURIComponent(id)}&br=${encodeURIComponent(br)}`;
  return assertDeliverableUrl(u, "NanoRocky网易");
}

module.exports = { nanorockyWyGetUrl };
