// miguOfficial provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, titleMatch, artistMatch, normalizeDurationSec, ERROR_CODES } = require("./runtime.js");
const { MIGU_SEARCH_API, assertProviderPlatform, MIGU_LISTEN_API } = require("./shared.js");

// v9.9：咪咕官方 PC listen v1.0 —— mg 平台原生源。
// 搜索补 copyrightId/contentId，取 PQ 基础链后按请求档位替换路径：
// 320k → 标清高清/MP3_320_16_Stero（mp3）；flac → 歌曲下载/flac（.flac）；
// flac24bit → 歌曲下载/flac_24bit（.flac）。PQ/ZQ 资源不存在的歌由外层验真/降档处理。
async function miguSearchOnce(keyword, name, singer, wantSec, cancelToken = null) {
  const searchSwitch = encodeURIComponent(JSON.stringify({ song: 1 }));
  const url = `${MIGU_SEARCH_API}?text=${encodeURIComponent(String(keyword))}&pageNo=1&pageSize=12&searchSwitch=${searchSwitch}`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    cancelToken,
  }, 1);
  const body = res && res.body;
  const arr = body && body.songResultData && body.songResultData.result;
  if (!Array.isArray(arr) || !arr.length) return null;
  const clean = (v) => String(v || "").replace(/<[^>]+>/g, "").trim();
  const matched = arr.filter((it) => {
    if (!it || typeof it !== "object") return false;
    const t = clean(it.name);
    if (!t || !titleMatch(t, name)) return false;
    if (!singer) return true;
    const singers = Array.isArray(it.singers) ? it.singers.map((x) => clean(x && x.name)).filter(Boolean).join("/") : "";
    return !!singers && artistMatch(singer, singers);
  });
  if (!matched.length) return null;
  const hit = matched.find((it) => {
    const d = normalizeDurationSec(it.duration || it.length || it.interval);
    return !wantSec || !d || Math.abs(d - wantSec) <= 5;
  });
  if (!hit) return null;
  return {
    contentId: String(hit.contentId || hit.id || "").trim(),
    copyrightId: String(hit.copyrightId || "").trim(),
  };
}

async function miguSearchSong(name, singer, wantSec, cancelToken = null) {
  if (!name) return null;
  const songName = String(name).trim();
  const singerText = Array.isArray(singer) ? singer.filter(Boolean).join(" ") : String(singer || "").trim();
  const combined = singerText ? `${songName} ${singerText}`.trim() : songName;
  // 2026-12-23（拾光吸收）：优先「歌名 + 歌手」提高检索准确率；组合词无命中再回退纯歌名，
  // 两次搜索共用同一套严格歌名/歌手/时长过滤；网络异常直接上抛，不吞成无命中。
  const first = await miguSearchOnce(combined, songName, singerText, wantSec, cancelToken);
  if (first || !singerText) return first;
  return miguSearchOnce(songName, songName, singerText, wantSec, cancelToken);
}

function miguRewriteQualityUrl(rawUrl, quality) {
  let u = "";
  try { u = decodeURIComponent(String(rawUrl || "")).trim(); } catch (e) { u = String(rawUrl || "").trim(); }
  if (!u) return "";
  const q = String(quality || "128k").toLowerCase();
  if (q === "320k") {
    u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero/ig, "标清高清/MP3_320_16_Stero");
    u = u.replace(/\.flac(?=\?|$)/i, ".mp3");
  } else if (q === "flac") {
    u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero|歌曲下载\/flac_24bit|歌曲下载\/flac/ig, "歌曲下载/flac");
    u = u.replace(/\.mp3(?=\?|$)/i, ".flac");
  } else if (q === "flac24bit") {
    u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero|歌曲下载\/flac_24bit|歌曲下载\/flac/ig, "歌曲下载/flac_24bit");
    u = u.replace(/\.mp3(?=\?|$)/i, ".flac");
  }
  return encodeURI(u).replace(/^http:\/\//i, "https://");
}

async function miguOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["mg"], "咪咕官方仅支持mg平台");
  const info = songInfo || {};
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  let contentId = info.contentId || info.songmid || info.id || songId || "";
  let copyrightId = info.copyrightId || (info.meta && info.meta.copyrightId) || "";
  if (!contentId || !copyrightId) {
    const found = await miguSearchSong(info.name, info.singer, wantSec, cancelToken);
    if (found) {
      if (!contentId) contentId = found.contentId;
      if (!copyrightId) copyrightId = found.copyrightId;
    }
  }
  contentId = String(contentId || "").trim();
  copyrightId = String(copyrightId || "").trim();
  if (!contentId || !copyrightId) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕缺少contentId/copyrightId且搜索未命中`);
  }
  const url = `${MIGU_LISTEN_API}?contentId=${encodeURIComponent(contentId)}&copyrightId=${encodeURIComponent(copyrightId)}&resourceType=2&toneFlag=PQ`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "Channel": "014X031", "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    cancelToken,
  }, 1);
  const body = res && res.body;
  const baseUrl = body && body.data && body.data.url;
  if (!body || String(body.code) !== "000000" || !baseUrl) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕官方未返回可用URL${body && body.info ? `(${String(body.info).slice(0, 30)})` : ""}`);
  }
  const out = miguRewriteQualityUrl(baseUrl, quality);
  if (!out) throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕官方URL改写失败`);
  return out;
}

module.exports = { miguSearchOnce, miguSearchSong, miguRewriteQualityUrl, miguOfficialGetUrl };
