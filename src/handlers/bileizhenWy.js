// bileizhenWy provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, assertDeliverableUrl } = require("./runtime.js");
const { assertProviderPlatform, resolveWyExtraSongId, BILEIZHEN_WY_LEVEL, BILEIZHEN_WY_API } = require("./shared.js");

// LeiZ 网易云：/api/netease 直接 206 音频流；hires 部分歌为真 24bit、部分回退 flac16，由交付验真判实际档。
async function bileizhenWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "LeiZ网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "LeiZ网易");
  const q = String(quality || "128k").toLowerCase();
  const level = BILEIZHEN_WY_LEVEL[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: LeiZ网易不支持音质 ${q}`);
  const u = `${BILEIZHEN_WY_API}?id=${encodeURIComponent(id)}&level=${encodeURIComponent(level)}`;
  return assertDeliverableUrl(u, "LeiZ网易");
}

module.exports = { bileizhenWyGetUrl };
