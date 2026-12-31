// miguOfficial provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, titleMatch, artistMatch, normalizeDurationSec, ERROR_CODES, toBytes, upgradeToHttps } = require("./runtime.js");
const { MIGU_SEARCH_API, assertProviderPlatform, MIGU_LISTEN_API, MIGU_H5_LISTEN_API, MIGU_H5_SECURE_KEY } = require("./shared.js");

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

// v10.17.0（杰翔 v2.5.0 吸收）：咪咕官方 H5 listen-url v2.4 加密响应解密。
// 响应前 4 字节 0xAB 0xCD 0x01 + 偏移 t；正文按固定 key 逐字节 (cipher + t - key[i%len]) & 0xff 还原为 UTF-8 JSON。
function miguH5DeviceId() {
  let hex = "";
  for (let i = 0; i < 32; i++) hex += "0123456789abcdef"[Math.floor(Math.random() * 16)];
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`.toUpperCase();
}

function miguExtractH5Url(body) {
  if (!body) return "";
  if (typeof body === "object" && !Array.isArray(body) && body.data && typeof body.data.url === "string") return body.data.url;
  const bytes = toBytes(body);
  if (!bytes || bytes.length < 5 || bytes[0] !== 171 || bytes[1] !== 205 || bytes[2] !== 1) return "";
  const key = [];
  for (let i = 0; i < MIGU_H5_SECURE_KEY.length; i++) key.push(MIGU_H5_SECURE_KEY.charCodeAt(i) & 0xff);
  const t = bytes[3];
  const out = new Uint8Array(bytes.length - 4);
  for (let s = 0, c = 4; c < bytes.length; c++, s++) out[s] = (bytes[c] + t - key[s % key.length]) & 0xff;
  let pct = "";
  for (let i = 0; i < out.length; i++) pct += "%" + (out[i] < 16 ? "0" : "") + out[i].toString(16);
  let json = "";
  try { json = decodeURIComponent(pct); } catch (e) { return ""; }
  try {
    const obj = json ? JSON.parse(json) : null;
    if (obj && obj.data && typeof obj.data.url === "string") return obj.data.url;
  } catch (e) { /* 非 JSON 视为无地址 */ }
  return "";
}

async function miguH5FallbackGetUrl(contentId, copyrightId, cancelToken = null) {
  // H5 v2.4 实测无论 toneFlag 传 PQ/HQ/SQ 都只返回 128k PQ 签名地址（路径改写不可用，404），
  // 因此只作为 128k 请求的取链兜底；高音质仍先走 PC listen + 路径改写，失败后由音质降级链回落到 128k。
  const query = [
    "contentId=" + encodeURIComponent(contentId),
    "copyrightId=" + encodeURIComponent(copyrightId || ""),
    "resourceType=2", "netType=01", "toneFlag=PQ", "scene=",
    "lowerQualityContentId=" + encodeURIComponent(contentId)
  ].join("&");
  const url = `${MIGU_H5_LISTEN_API}?${query}`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    binary: true,
    headers: {
      "birth": "h5page", "channel": "014X031", "subchannel": "014X031",
      "mgm-network-operators": "02", "mgm-user-agent": "", "recommendstatus": "1",
      "signature": "1", "test": "00", "ua": "Android_migu", "uid": "", "version": "6.8.8",
      "deviceId": miguH5DeviceId(),
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
      "Referer": "https://y.migu.cn/",
      "Accept": "application/json, text/plain, " + String.fromCharCode(42, 47, 42),
    },
    timeout: TIMEOUT_CONFIG.parse,
    cancelToken,
  }, 0);
  const rawUrl = miguExtractH5Url(res && res.body);
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕H5 v2.4 解密后无播放地址`);
  return upgradeToHttps(rawUrl);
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
  let out = "";
  if (body && String(body.code) === "000000" && baseUrl) out = miguRewriteQualityUrl(baseUrl, quality);
  // PC listen 对部分免费曲返回 code=000000 但无 url（2026-12-31 实测晴天/孤勇者/夜曲等）；128k 改走 H5 v2.4 兜底。
  if (!out && String(quality || "128k").toLowerCase() === "128k") {
    try {
      out = await miguH5FallbackGetUrl(contentId, copyrightId, cancelToken);
    } catch (e) {
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      // H5 兜底失败保留原错误口径，交给外层音质链/跨源回退
    }
  }
  if (!out) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕官方未返回可用URL${body && body.info ? `(${String(body.info).slice(0, 30)})` : ""}`);
  }
  return out;
}

module.exports = { miguSearchOnce, miguSearchSong, miguRewriteQualityUrl, miguExtractH5Url, miguH5FallbackGetUrl, miguOfficialGetUrl };
