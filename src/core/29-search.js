// ============================================================
// v9.0 业务层 · 29-search（聚合搜索入口（suyin 搜索与消息歌解析））
// 反向闭包裁剪簇；对遗留 legacy 符号走 dep(name) 依赖注入
// ============================================================
const { normalizeDurationSec } = require("./09-match.js");
const { originalDurationSec, verifyDelivery } = require("./15-verify.js");
const { httpGet } = require("./14-lyric.js");
const { RETRY_TIMES } = require("./07-net.js");
const { durationHintByKey, durationHintKey, songInfoMatch } = require("./09-match.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { durationHintNameKey, durationHints } = require("./15-verify.js");
const { cfg } = require("./02-config.js");
const { dep } = require("./06-binding.js");

// v9.8：oiapi 的 br 参数是 data.types 的 1-based 索引；旧实现固定映射且 128k=9 越界。
// 返回 0 表示 types 为空/非法；返回 1..N 为应请求的 br。
function selectKuwoTypeIndex(types, quality) {
  if (!Array.isArray(types) || !types.length) return 0;
  const q = String(quality || "128k").toLowerCase();
  const list = types.map((t, i) => ({
    i: i + 1,
    format: String((t && t.format) || "").toLowerCase(),
    bitrate: Number(t && t.bitrate) || 0,
  }));
  const pick = (arr) => arr.slice().sort((a, b) => (b.bitrate - a.bitrate) || (a.i - b.i))[0] || null;
  const isFlacQ = q === "flac" || q === "flac24bit" || q === "hires" || q === "24bit";
  let chosen = null;
  if (isFlacQ) {
    chosen = pick(list.filter(t => t.format === "flac"))
      || pick(list.filter(t => t.format === "mp3" && t.bitrate >= 256))
      || pick(list.filter(t => t.format === "mp3" && t.bitrate > 0));
  } else if (q === "320k") {
    chosen = pick(list.filter(t => t.format === "mp3" && t.bitrate >= 256 && t.bitrate <= 320))
      || pick(list.filter(t => t.format === "mp3" && t.bitrate >= 192))
      || pick(list.filter(t => t.bitrate >= 192 && t.bitrate <= 320));
  } else {
    chosen = pick(list.filter(t => t.format === "mp3" && t.bitrate <= 160 && t.bitrate > 0))
      || pick(list.filter(t => t.bitrate > 0 && t.bitrate <= 160 && t.format !== "aac"))
      || pick(list.filter(t => t.format === "mp3"));
  }
  if (!chosen) chosen = pick(list.filter(t => t.bitrate > 0)) || list[0];
  return chosen.i;
}

async function suyinKuwoSearch(keyword, br, songInfo = null, cancelToken = null, quality = null) {
  let res = await httpGet(SUYIN_KUWO_API, { msg: keyword, n: 1, br }, 'parse', null, RETRY_TIMES, cancelToken);
  // v9.8：先拿 data.types，再按请求档动态选 br 二次请求（只有 types 存在且索引不同才二次请求，
  // 旧 mock 只有 {data:{url}} 时保持一次请求的兼容行为）。
  const types = res && res.data && res.data.types;
  if (quality && Array.isArray(types) && types.length) {
    const wantIdx = selectKuwoTypeIndex(types, quality);
    if (wantIdx > 0 && wantIdx !== Number(br)) {
      try {
        const res2 = await httpGet(SUYIN_KUWO_API, { msg: keyword, n: 1, br: wantIdx }, 'parse', null, RETRY_TIMES, cancelToken);
        if (res2 && ((res2.data && res2.data.url) || res2.message)) res = res2;
      } catch (e) {
        if (!(res && ((res.data && res.data.url) || res.message))) throw e;
      }
    }
  }
  if (res?.data?.url) {
    const hintSec = (res.data.time !== undefined && res.data.time !== null && res.data.time !== "") ? res.data.time : res.data.duration;
    if (songInfo && hintSec) setDurationHint(songInfo, hintSec);
    if (songInfo && !songInfoMatch(res, songInfo)) throw new Error(`${ERROR_CODES.MISMATCH}: 溯音酷我歌曲信息不匹配`);
    return res.data.url;
  }
  if (res?.message) {
    const match = String(res.message).match(/音乐链接[：:](\S+)/);
    if (match && match[1]) {
      if (songInfo) {
        const parsed = parseMessageSongInfo(res.message);
        if (parsed && !songInfoMatch(parsed, songInfo)) throw new Error(`${ERROR_CODES.MISMATCH}: 溯音酷我歌曲信息不匹配`);
        // D-39：message 里的时长必须回填。旧实现只拿 parsed 做歌名校验，duration 就地丢弃，
        // 而外层 verifyDelivery 的 originalDurationSec 只读 ctx.songInfo —— 调用方没传 duration 时，
        // 整条时长校验静默失效（实测：声称 1:05:00、实际给 60 秒，直接放行且标 flac24bit）。
        // v8.16.2（R-12②）：改用 setDurationHint 旁路回填，不再写调用方对象（跨桥副作用）。
        const hintSec = (parsed && parsed.duration) || (res && res.data && (res.data.time || res.data.duration));
        if (hintSec) setDurationHint(songInfo, hintSec);
      }
      return match[1];
    }
  }
  throw new Error(`${ERROR_CODES.NOT_FOUND}: 溯音酷我未找到链接`);
}

const SUYIN_KUWO_API = "https://oiapi.net/api/Kuwo";

function parseMessageSongInfo(message) {
  if (!message) return null;
  const result = {};
  const lines = String(message).split("\n");
  for (const line of lines) {
    if (line.startsWith("歌名：")) result.song = line.replace("歌名：", "").trim();
    if (line.startsWith("歌手：")) result.singer = line.replace("歌手：", "").trim();
    if (line.startsWith("专辑：")) result.album = line.replace("专辑：", "").trim();
    // v1.0 P0-4 (D4)：消息路径带时长时一并解析，供时长校验使用
    // D-37：保留原始文本（可能是 mm:ss），交由 normalizeDurationSec 统一解析——旧实现这里就 Number() 掉了
    if (line.startsWith("时长：")) result.duration = line.replace("时长：", "").trim();
  }
  return result.song ? result : null;
}

function setDurationHint(songInfo, sec) {
  if (!songInfo || typeof songInfo !== "object") return;
  // 源解析出的时长可能是 "1:05:00" / "3:20" 文本（parseMessageSongInfo 原样给出），
  // 旧实现把这个字符串写回 songInfo.duration 再由 originalDurationSec 的冒号分支解析；
  // 旁路必须同口径，否则字符串一律 Number()=NaN 被丢，时长校验静默失效。
  let n = Number(sec);
  if (typeof sec === "string" && sec.includes(":")) {
    const parts = sec.split(":").map(x => parseInt(x, 10)).filter(x => Number.isFinite(x));
    if (parts.length === 2) n = parts[0] * 60 + parts[1];
    else if (parts.length === 3) n = parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (!Number.isFinite(n) || n <= 0) return;
  const v = Math.round(n);
  boundedMapSet(durationHints, songInfo, v);
  const k = durationHintKey(songInfo);
  if (k) boundedMapSet(durationHintByKey, k, v);
  const nk = durationHintNameKey(songInfo);
  if (nk) boundedMapSet(durationHintByKey, nk, v);
}

function boundedMapSet(map, key, value) {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  const max = Math.max(1, Number(cfg('memoryMapMax', MEMORY_MAP_MAX)) || MEMORY_MAP_MAX);
  if (map.size > max) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

const MEMORY_MAP_MAX = 2000;              // 按歌曲累积表上限（约 500 首 × 4 档）

module.exports = {
  suyinKuwoSearch,
  selectKuwoTypeIndex,
  SUYIN_KUWO_API,
  parseMessageSongInfo,
  setDurationHint,
  boundedMapSet,
  MEMORY_MAP_MAX,
};
