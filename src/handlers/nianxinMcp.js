// nianxinMcp provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES } = require("./runtime.js");
const { assertProviderPlatform, NIANXIN_MCP_LEVELS, NIANXIN_KW_BASE, NIANXIN_MCP_BASE } = require("./shared.js");

// v9.9：念心 MCP（mcp.nianxinxz.com）—— wy 直链（302 跳转），按档位 level 出链；
// wy 全四档（standard/exhigh/lossless/jymaster）；kg/tx 从未接通完整 128k 阶梯，已由 v10.12.0 收口移除。
// v10.7.0：并回 kw 旧直链 music.nxinxz.com/kw.php（128k/320k/flac 上限 flac；偶发 12s 片段由验真闸门拦截）。
// v10.12.0（2026-12-25 实测）：tx/kg 128k 通道失效（tx 404、kg 302 Location:None 后 404），且 320k/flac
// 已有 qingliangTx/luoyueTx/kugouOfficial/xinghaiBackend 覆盖；本源收口为 wy/kw 双平台，不再接 tx/kg。
async function nianxinMcpGetUrl(platform, songId, quality, songInfo) {
  assertProviderPlatform(platform, ["wy", "kw"], "念心MCP仅支持wy/kw");
  const info = songInfo || {};
  const q = String(quality || "128k").toLowerCase();
  const level = NIANXIN_MCP_LEVELS[q] || "standard";
  let id = "";
  if (platform === "kw") {
    if (q !== "128k" && q !== "320k" && q !== "flac") {
      throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP kw仅支持128k/320k/flac`);
    }
    id = info.rid || info.songmid || info.id || songId || "";
    if (id === undefined || id === null || String(id).trim() === "") {
      throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP缺少歌曲ID`);
    }
    return `${NIANXIN_KW_BASE}?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
  }
  id = info.songmid || info.id || info.songId || info.hash || songId || "";
  if (id === undefined || id === null || String(id).trim() === "") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP缺少歌曲ID`);
  }
  return `${NIANXIN_MCP_BASE}wy.php?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
}

module.exports = { nianxinMcpGetUrl };
