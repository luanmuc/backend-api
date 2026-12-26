// qishuiFallback provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, httpRequest, normalizeDurationSec, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require("./runtime.js");
const { qsNormText, QISHUI_TRACK_V2_API, QISHUI_OFFICIAL_UA, QISHUI_OFFICIAL_TIMEOUT_MS, QISHUI_VEHICLE_API, QISHUI_MOLAN_QUALITY, QISHUI_MOLAN_EXPECT, QISHUI_MOLAN_API, QISHUI_MOLAN_UA, QISHUI_MOLAN_TIMEOUT_MS, QISHUI_QS_QUALITY, QISHUI_QS_HOSTS } = require("./shared.js");

// v9.9：汽水音乐（星海后端 qs 通道）—— 五平台链尾最后兜底。
// 只出 128k/320k（higher/highest，实测 AAC ~132/260kbps）；flac 请求经外层降档到 320k 才会走到这里。
// 不新增 App 平台枚举：可按歌名+歌手在五平台任意失败后兜底；返回星海 redirect 代理链，播放器/验真自行跟随。
function qishuiToken() {
  const payload = JSON.stringify({
    device_id: QISHUI_DEVICE_ID,
    ip: "0.0.0.0",
    timestamp: Math.floor(Date.now() / 1000),
    random: Math.random().toString(36).slice(2, 12),
  });
  try {
    const u = utils && utils.buffer;
    if (u && typeof u.from === "function" && typeof u.bufToString === "function") {
      return u.bufToString(u.from(payload, "utf-8"), "base64");
    }
  } catch (e) { /* 走下一兜底 */ }
  // QuickJS 真机没有全局 Buffer/btoa，纯手动 UTF-8 → base64（Q3 静态门禁禁止 Buffer.xxx）
  const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const bytes = [];
  for (const ch of String(payload)) {
    const cp = ch.codePointAt(0) || 0;
    if (cp < 0x80) bytes.push(cp);
    else if (cp < 0x800) bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F));
    else if (cp < 0x10000) bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
    else bytes.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += b64[a >> 2] + b64[((a & 3) << 4) | (b >> 4)] + (i + 1 < bytes.length ? b64[((b & 15) << 2) | (c >> 6)] : "=") + (i + 2 < bytes.length ? b64[c & 63] : "=");
  }
  return out;
}

const QISHUI_DEVICE_ID = "lx-source-" + Math.random().toString(36).slice(2, 10);


// v10.1：汽水原始 WAV 分支（flac 档专用）。只返回 data.video_list[].main_url；
// data.video_model.video_list.video_1.main_url 是 base64 元数据（不是可播 URL），track_v2 自身的
// track_player.video_model 只有 60s 试听，都不接。外层 verifyDelivery 会 Range 验 WAV 并回填 flac。
async function qishuiOriginalWavGetUrl(trackId, wantSec, cancelToken = null) {
  const id = String(trackId || "").trim();
  if (!id) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲缺少 track_id`);
  const tUrl = `${QISHUI_TRACK_V2_API}?track_id=${encodeURIComponent(id)}&device_platform=web`;
  const tRes = await httpRequest(tUrl, {
    method: "GET",
    headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
    timeout: QISHUI_OFFICIAL_TIMEOUT_MS,
    cancelToken,
  });
  const tb = tRes && tRes.body;
  const tr = tb && tb.track;
  if (!tr || String(tr.id || "") !== id) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲校验失败(track_id 不一致)`);
  }
  const trSec = normalizeDurationSec(tr.duration);
  if (wantSec && trSec && Math.abs(trSec - wantSec) > 5) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲时长不匹配(${trSec}s vs ${wantSec}s)`);
  }
  const vid = String(tr.vid || "").trim();
  if (!vid) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲缺少 vid`);
  const vUrl = `${QISHUI_VEHICLE_API}?video_id=${encodeURIComponent(vid)}&codec_type=6&format_type=0`;
  const vRes = await httpRequest(vUrl, {
    method: "GET",
    headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
    timeout: QISHUI_OFFICIAL_TIMEOUT_MS,
    cancelToken,
  });
  const vb = vRes && vRes.body;
  if (!vb || Number(vb.errno) !== 0) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原版取链失败(${(vb && vb.msg) || "errno"})`);
  }
  const vd = vb.data || {};
  let vm = vd.video_model;
  if (typeof vm === "string") {
    try { vm = JSON.parse(vm); } catch (_) { vm = null; }
  }
  const modelList = vm && vm.video_list;
  const keys = modelList && typeof modelList === "object" ? Object.keys(modelList) : [];
  let picked = null;
  let pickedKey = "";
  for (const k of keys) {
    const it = modelList[k];
    if (!it || typeof it !== "object") continue;
    if (String(it.quality || "").toLowerCase() !== "original") continue;
    if (String(it.vtype || "").toLowerCase() !== "wav") continue;
    if (it.encryption_method) continue;
    if (!it.main_url) continue;
    picked = it;
    pickedKey = k;
    break;
  }
  if (!picked) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水未返回未加密的原始 WAV 档`);
  const arr = Array.isArray(vd.video_list) ? vd.video_list : [];
  let entry = arr[keys.indexOf(pickedKey)];
  if (!entry || typeof entry.main_url !== "string" || !HTTP_URL_REGEX.test(entry.main_url)) {
    entry = arr.find((x) => x && typeof x.main_url === "string" && HTTP_URL_REGEX.test(x.main_url));
  }
  if (!entry) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原始 WAV 缺少可播直链`);
  const u = upgradeToHttps(entry.main_url);
  if (isPreviewFragmentUrl(u)) {
    throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 汽水原始 WAV 链接疑似试听片段`);
  }
  return u;
}

function qishuiHitScore(it, wantName, wantSinger, wantSec) {
  const n = qsNormText(it && it.name);
  const a = qsNormText(it && it.artist);
  const sec = Number(it && it.duration) / 1000;
  const diff = wantSec && sec > 0 ? Math.abs(sec - wantSec) : 9999;
  return (n === wantName ? 0 : 10000) + (wantSinger && a === wantSinger ? 0 : (wantSinger ? 5000 : 0)) + diff;
}

// v10.13.0：汽水 molan 网关取链（二次取链备援）。只接受 code=0、playable!=false、未加密、
// actual_quality 与请求档位严格一致且 URL 合规的响应；任何一项不符都抛错交由原链路处理。
async function qishuiMolanGetUrl(trackId, quality, cancelToken = null) {
  const id = String(trackId || "").trim();
  if (!id) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 缺少 track_id`);
  const q = String(quality || "128k").toLowerCase();
  const code = QISHUI_MOLAN_QUALITY[q];
  const expect = QISHUI_MOLAN_EXPECT[q];
  if (!code) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水 molan 不支持音质 ${q}`);
  const url = `${QISHUI_MOLAN_API}?id=${encodeURIComponent(id)}&quality=${code}`;
  const res = await httpRequest(url, {
    method: "GET",
    headers: { "User-Agent": QISHUI_MOLAN_UA, "key": "molan", "Accept": "application/json" },
    timeout: QISHUI_MOLAN_TIMEOUT_MS,
    cancelToken,
  });
  const body = res && res.body;
  const d = body && body.data;
  if (!body || Number(body.code) !== 0 || !d || typeof d !== "object") {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 未返回有效链接${body && body.msg ? `(${String(body.msg).slice(0, 30)})` : ""}`);
  }
  if (d.playable === false) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 标记不可播`);
  if (d.encrypted === true) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 返回加密链接`);
  if (String(d.actual_quality || "").toLowerCase() !== expect) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 实际音质不符(${String(d.actual_quality || "unknown")} != ${expect})`);
  }
  if (typeof d.url !== "string" || !HTTP_URL_REGEX.test(d.url)) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 缺少可播直链`);
  }
  return upgradeToHttps(d.url);
}

async function qishuiFallbackGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (!platform || !["kw", "wy", "tx", "mg", "kg"].includes(platform)) {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底不支持该平台`);
  }
  const info = songInfo || {};
  const name = String(info.name || "").trim();
  const singer = String(info.singer || "").trim();
  if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底缺少歌名`);
  const q = String(quality || "128k").toLowerCase();
  if (q !== "128k" && q !== "320k" && q !== "flac") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底不支持音质 ${q}`);
  }
  const qsQuality = QISHUI_QS_QUALITY[q] || "highest";
  const wantName = qsNormText(name);
  const wantSinger = qsNormText(singer);
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  let lastErr = null;
  let flacMatched = false;
  const molanFailedIds = Object.create(null);
  const tryMolan = async (hit) => {
    const key = String(hit && hit.id);
    if (molanFailedIds[key]) return null;
    try {
      return await qishuiMolanGetUrl(hit.id, q, cancelToken);
    } catch (e) {
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      molanFailedIds[key] = true;
      lastErr = e;
      return null;
    }
  };
  for (const host of QISHUI_QS_HOSTS) {
    try {
      const searchUrl = `https://${host}/lx/api/qs.php?action=search&keywords=${encodeURIComponent(name)}&page=1`;
      const sRes = await httpRequest(searchUrl, {
        method: "GET",
        headers: { "User-Agent": "lx-music", "Accept": "application/json" },
        timeout: 6000,
        cancelToken,
      });
      const sb = sRes && sRes.body;
      const list = sb && sb.list;
      if (!sb || Number(sb.code) !== 200 || !Array.isArray(list) || !list.length) {
        throw new Error("汽水搜索无结果");
      }
      const matched = list.filter((it) => {
        if (!it || typeof it !== "object") return false;
        const n = qsNormText(it.name);
        if (!n) return false;
        if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
        if (wantSinger) {
          const a = qsNormText(it.artist);
          if (!a || (!a.includes(wantSinger) && !wantSinger.includes(a))) return false;
        }
        return it.id !== undefined && it.id !== null && String(it.id).trim() !== "";
      });
      if (!matched.length) {
        // 两个 host 共用同一套搜索目录；搜索已成功返回但未命中时重试第二个 host 只会放大耗时，
        // 标记 noRetryHost 直接收口（网络/上游错误仍允许切备域）。
        const missErr = new Error("汽水搜索未命中同名歌手匹配");
        missErr.noRetryHost = true;
        throw missErr;
      }
      let hit;
      if (q === "flac") {
        const durOk = matched.filter((it) => {
          const sec = Number(it.duration) / 1000;
          return !wantSec || !sec || Math.abs(sec - wantSec) <= 5;
        });
        if (!durOk.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲未命中时长匹配`);
        hit = durOk.slice().sort((a, b) => qishuiHitScore(a, wantName, wantSinger, wantSec) - qishuiHitScore(b, wantName, wantSinger, wantSec))[0];
        if (!hit) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲未命中`);
        flacMatched = true;
        const molanUrl = await tryMolan(hit);
        if (molanUrl) return molanUrl;
        return await qishuiOriginalWavGetUrl(hit.id, wantSec, cancelToken);
      }
      hit = matched.find((it) => {
        const sec = Number(it.duration) / 1000;
        return !wantSec || !sec || Math.abs(sec - wantSec) <= 30;
      }) || matched[0];
      const molanUrl = await tryMolan(hit);
      if (molanUrl) return molanUrl;
      const chainUrl = `https://${host}/lx/api/?source=qs&quality=${encodeURIComponent(qsQuality)}&songmid=${encodeURIComponent(String(hit.id))}&name=${encodeURIComponent(name)}&singer=${encodeURIComponent(singer)}`;
      const pRes = await httpRequest(chainUrl, {
        method: "GET",
        headers: { "User-Agent": "lx-music", "X-Token": qishuiToken(), "X-Client": "MultiLineSource/v1.0.11" },
        timeout: 6000,
        cancelToken,
      });
      const d = pRes && pRes.body;
      const url = d && (typeof d.url === "string" ? d.url
        : (d.data && typeof d.data.url === "string" ? d.data.url
          : (d.data && typeof d.data.stream_url === "string" ? d.data.stream_url : "")));
      if (!d || Number(d.code) !== 200 || !url) {
        throw new Error("汽水取链失败" + (d && d.msg ? `: ${String(d.msg).slice(0, 30)}` : ""));
      }
      const bitrate = Number(d.bitrate || (d.data && d.data.bitrate) || 0);
      const sec = Number(hit.duration) / 1000 || wantSec;
      if (bitrate > 0 && sec > 0 && (bitrate / 8) * sec < Math.max(128000, sec * 3000)) {
        throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 汽水返回的是短片段/占位文件`);
      }
      if (/^http:\/\/(?:[^/]+\.)?(?:kxwa\.top|dpdns\.org)(?::\d+)?\//i.test(url)) {
        return url.replace(/^http:/i, "https:");
      }
      return url;
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      // 同一搜索目录未命中时不再切第二个 host，避免把一次失败放大成两倍超时。
      if (e && e.noRetryHost) break;
      // flac 已命中歌曲后官方原版失败没有再换搜索镜像重试的意义（原版接口不依赖 qs 镜像），直接收口。
      if (q === "flac" && flacMatched) break;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 汽水兜底不可用`);
}

module.exports = { qishuiToken, qishuiOriginalWavGetUrl, qishuiHitScore, qishuiMolanGetUrl, qishuiFallbackGetUrl };
