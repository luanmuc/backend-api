// kugouOfficial provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, normalizeDurationSec, httpRequestWithRetry, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require("./runtime.js");
const { qsNormText, assertProviderPlatform, KUGOU_QUALITY_FIELD, KUGOU_SEARCH_API, QISHUI_OFFICIAL_UA, KUGOU_TIMEOUT_MS, KUGOU_QUALITY_PRIV, KUGOU_TRACKER_API } = require("./shared.js");

// v10.1：酷狗官方直连（kg）。纯 JS MD5（QuickJS 无 Node crypto），输入为大写 hash + "kgcloudv2"。
function kugouMd5Hex(input) {
  const s = String(input == null ? "" : input);
  const bytes = [];
  for (let i = 0; i < s.length; i++) {
    const cp = s.charCodeAt(i);
    if (cp < 0x80) bytes.push(cp);
    else if (cp < 0x800) bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F));
    else bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  bytes.push(bitLen & 255, (bitLen >>> 8) & 255, (bitLen >>> 16) & 255, (bitLen >>> 24) & 255, 0, 0, 0, 0);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const K = [];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) | 0;
  const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  const rotl = (x, c) => ((x << c) | (x >>> (32 - c))) | 0;
  for (let off = 0; off < bytes.length; off += 64) {
    const M = [];
    for (let i = 0; i < 16; i++) {
      const j = off + i * 4;
      M[i] = (bytes[j] | (bytes[j + 1] << 8) | (bytes[j + 2] << 16) | (bytes[j + 3] << 24)) | 0;
    }
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      const tmp = D;
      D = C;
      C = B;
      B = (B + rotl((A + F + K[i] + M[g]) | 0, S[i])) | 0;
      A = tmp;
    }
    a0 = (a0 + A) | 0;
    b0 = (b0 + B) | 0;
    c0 = (c0 + C) | 0;
    d0 = (d0 + D) | 0;
  }
  const hex = (n) => {
    let out = "";
    for (let i = 0; i < 4; i++) {
      const v = (n >>> (i * 8)) & 255;
      out += (v < 16 ? "0" : "") + v.toString(16);
    }
    return out;
  };
  return hex(a0) + hex(b0) + hex(c0) + hex(d0);
}

function kgPlain(v) {
  return String(v == null ? "" : v).replace(/<[^>]*>/g, "").trim();
}

function kgNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

async function kugouOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kg"], "酷狗官方只注册了 kg");
  const info = songInfo || {};
  const name = String(info.name || "").trim();
  if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷狗官方缺少歌名`);
  const q = String(quality || "128k").toLowerCase();
  const field = KUGOU_QUALITY_FIELD[q];
  if (!field) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷狗官方不支持音质 ${q}`);
  const singer = String(info.singer || "").trim();
  const wantName = qsNormText(name);
  const wantSinger = qsNormText(singer);
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  const searchUrl = `${KUGOU_SEARCH_API}?keyword=${encodeURIComponent(name)}&page=1&pagesize=20&platform=WebFilter&userid=-1&clientver=2000&iscorrection=1&privilege_filter=0&filter=10`;
  const sRes = await httpRequestWithRetry(searchUrl, {
    method: "GET",
    headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
    timeout: KUGOU_TIMEOUT_MS,
    cancelToken,
  }, 1);
  const sb = sRes && sRes.body;
  const rawList = sb && sb.data && Array.isArray(sb.data.lists) ? sb.data.lists : [];
  if (!rawList.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗搜索无结果`);
  const matched = rawList.filter((it) => {
    if (!it || typeof it !== "object") return false;
    const n = qsNormText(kgPlain(it.SongName));
    if (!n) return false;
    if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
    if (wantSinger) {
      const a = qsNormText(kgPlain(it.SingerName));
      if (!a || (!a.includes(wantSinger) && !wantSinger.includes(a))) return false;
    }
    if (wantSec && kgNum(it.Duration) > 0 && Math.abs(kgNum(it.Duration) - wantSec) > 5) return false;
    return true;
  });
  if (!matched.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗未命中同名歌手/时长匹配`);
  const privKeys = KUGOU_QUALITY_PRIV[q] || [];
  const free = matched.filter((it) => {
    if (kgNum(it.Privilege) > 0 || kgNum(it.PayType) > 0) return false;
    for (const k of privKeys) if (kgNum(it[k]) > 0) return false;
    const h = kgPlain(it[field]).toUpperCase();
    return !!h && h !== "0";
  });
  if (!free.length) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗未找到免费可播 ${q} 曲目（付费/版权曲不提供官方直连）`);
  }
  const score = (it) => {
    const n = qsNormText(kgPlain(it.SongName));
    const a = qsNormText(kgPlain(it.SingerName));
    const sec = kgNum(it.Duration);
    return (n === wantName ? 0 : 1000) + (wantSinger && a === wantSinger ? 0 : (wantSinger ? 100 : 0)) + (wantSec && sec > 0 ? Math.abs(sec - wantSec) : 0);
  };
  free.sort((a, b) => score(a) - score(b));
  let lastErr = null;
  for (const it of free.slice(0, 3)) {
    try {
      const hash = kgPlain(it[field]).toUpperCase();
      const key = kugouMd5Hex(hash + "kgcloudv2");
      const tUrl = `${KUGOU_TRACKER_API}?cdnBackup=1&behavior=download&pid=1&cmd=21&appid=1001&hash=${encodeURIComponent(hash)}&key=${encodeURIComponent(key)}`;
      const tRes = await httpRequestWithRetry(tUrl, {
        method: "GET",
        headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
        timeout: KUGOU_TIMEOUT_MS,
        cancelToken,
      }, 1);
      const tb = tRes && tRes.body;
      if (!tb || Number(tb.status) !== 1) {
        throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗曲目不可下载(status=${tb && tb.status})`);
      }
      const urls = Array.isArray(tb.url) ? tb.url : (Array.isArray(tb.mp3Url) ? tb.mp3Url : []);
      const raw = urls.find((x) => typeof x === "string" && HTTP_URL_REGEX.test(x));
      if (!raw) throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗 tracker 未返回直链`);
      const u = upgradeToHttps(raw);
      if (isPreviewFragmentUrl(u)) {
        throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 酷狗只返回试听片段`);
      }
      return u;
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗官方直连不可用`);
}

module.exports = { kugouMd5Hex, kgPlain, kgNum, kugouOfficialGetUrl };
