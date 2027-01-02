// ============================================================
// v9.0 业务层 · 08-media（媒体解析 / 交付验真）
// ============================================================
const { version } = require("./00-host.js");
const { logWarn, logDebug } = require("./01-log.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { HTTP_URL_REGEX, httpRequest, getMobileUserAgent } = require("./07-net.js");

const {
  MPEG_BR_V1_L3,
  MPEG_BR_V2_L3,
  MPEG_SR_V1,
  MPEG_SR_V2,
  MPEG_SR_V25,
  bAt,
  asciiAt,
  u32At,
  latin1Decode,
  parseMpegFrameHeader,
  parseFlacStreamInfo,
  parseFlacDuration,
  parseId3Tags,
  parseFlacTags,
  parseAudioTags,
  parseMp4Duration,
  parseMp3Info,
  parseAdtsAacInfo,
  parseOggInfo,
  parseOggLastGranule,
  parseWavInfo,
} = require("./08-media-parse.js");

function sniffAudioBytes(body, headers, totalBytes, fullBody = false) {
  const ct = String((headers && headers["content-type"]) || "").toLowerCase();
  const out = { kind: "unknown", format: null, durationSec: null, bitrateKbps: null, totalBytes: 0 };
  // 只有 header 的 content-length（或明确大于探测块）才是完整文件大小；
  // 探测块自身的 bytes.length 不能当总字节，否则会把 1KB 探针算成 128k。
  const bodyLength = (body && body.length) || 0;
  const declaredBytes = Number(totalBytes) || 0;
  const headerBytes = Number(headers && headers["content-length"]) || 0;
  // Range 探针的 content-length 是「这一段」的长度，不是整文件；只有 content-range
  // 的总长度、或明确大于当前响应体的声明，才可当作完整文件大小。
  // 200 全量响应（无 content-range）时，content-length 就是整文件大小；
  // Range 探针仍只在声明/头明确大于响应体时才采用。
  out.totalBytes = (fullBody && declaredBytes > 0) || declaredBytes > bodyLength ? declaredBytes : (headerBytes > bodyLength ? headerBytes : 0);
  // D-29：能拿到响应体、里面却没有任何字节（或短到装不下任何音频头），是**确定不可播**，
  // 不是"拿不准"。旧逻辑在这里把 content-type 为 audio 的空体直接判成 audio ——
  // 206 + 0 字节会被当成"验真通过"交付出去：用户点到的是 0 字节 URL，播放器必报错，
  // 而音源认为成功、连失败缓存都不进，于是每次重试都重新外呼、每次都"成功"。
  // 16 字节的下限依据：FLAC 的 STREAMINFO 至少 34 字节；ID3 标签头 10 字节 + 帧头 4 字节；
  // MP3 单帧头 4 字节。任何真实音频文件的"开头 16 字节"都不可能短于这个量。
  if (!body || body.length < 16) {
    out.kind = "empty";
    return out;
  }
  // v9.1.6（K31）：先取一次自带标签，供后续身份校验（拿不到不算错，只代表「无证据」）
  const tags = parseAudioTags(body);
  if (tags) { out.tagTitle = tags.title; out.tagArtist = tags.artist; }
  // 1. 文本类优先判死：先跳过 UTF-8 BOM 与前导空白，否则 #EXTM3U 会漏判
  let s = 0;
  if (bAt(body, 0) === 0xEF && bAt(body, 1) === 0xBB && bAt(body, 2) === 0xBF) s = 3;
  while (s < body.length && s < 64 && (bAt(body, s) === 0x20 || bAt(body, s) === 0x0A || bAt(body, s) === 0x0D || bAt(body, s) === 0x09)) s++;
  if (asciiAt(body, s, "#EXTM3U")) { out.kind = "playlist"; out.format = "m3u8"; return out; }
  if (bAt(body, s) === 0x3C) { // '<'
    if (asciiAt(body, s, "<html") || asciiAt(body, s, "<!DOCTYPE") || asciiAt(body, s, "<?xml") || asciiAt(body, s, "<HTML")) {
      out.kind = "html"; return out;
    }
  }
  if (bAt(body, s) === 0x7B || bAt(body, s) === 0x5B) { out.kind = "json"; return out; }

  // 2. 音频魔数
  if (asciiAt(body, 0, "fLaC")) {
    out.kind = "audio"; out.format = "flac";
    const flacInfo = parseFlacStreamInfo(body);
    out.durationSec = flacInfo ? flacInfo.durationSec : null;
    if (flacInfo) {
      out.bitsPerSample = flacInfo.bitsPerSample;
      out.flacChannels = flacInfo.channels;
      out.flacSampleRate = flacInfo.sampleRate;
    }
    out.bitrateKbps = out.durationSec && out.totalBytes
      ? Math.round((out.totalBytes * 8) / out.durationSec / 1000)
      : 1000;
    return out;
  }
  if (asciiAt(body, 0, "OggS")) {
    out.kind = "audio"; out.format = "ogg";
    const ogg = parseOggInfo(body, fullBody);
    if (ogg) {
      out.durationSec = ogg.durationSec;
      out.oggSampleRate = ogg.sampleRate;
      out.oggCodec = ogg.codec;
      out.oggPreSkip = ogg.preSkip;
      if (out.durationSec && out.totalBytes) out.bitrateKbps = Math.round((out.totalBytes * 8) / out.durationSec / 1000);
    }
    return out;
  }
  if (asciiAt(body, 4, "ftyp")) {
    out.kind = "audio"; out.format = "m4a";
    out.durationSec = parseMp4Duration(body);
    if (out.durationSec && out.totalBytes) out.bitrateKbps = Math.round((out.totalBytes * 8) / out.durationSec / 1000);
    return out;
  }
  if (asciiAt(body, 0, "RIFF")) {
    out.kind = "audio"; out.format = "wav";
    const wav = parseWavInfo(body, out.totalBytes);
    if (wav) { out.durationSec = wav.durationSec; out.bitrateKbps = wav.bitrateKbps; }
    return out;
  }

  // 2.5 ADTS AAC（裸流，无 ftyp 容器；念心 kw 试听片段 audio/x-aac 走这里）
  const aac = parseAdtsAacInfo(body, out.totalBytes);
  if (aac) {
    out.kind = "audio";
    out.format = "aac";
    out.durationSec = aac.durationSec;
    out.bitrateKbps = aac.bitrateKbps;
    out.aacSampleRate = aac.sampleRate;
    out.aacChannels = aac.channels;
    return out;
  }

  // 3. MP3（含 ID3v2 包裹）
  const mp3 = parseMp3Info(body);
  if (mp3) {
    out.kind = "audio"; out.format = "mp3";
    out.durationSec = mp3.durationSec;
    if (out.durationSec && out.totalBytes) {
      // 平均码率必须用「总字节 ÷ 时长」——首帧标称码率不可信（实测首帧标 80k 实为 128k）
      out.bitrateKbps = Math.round((out.totalBytes * 8) / out.durationSec / 1000);
    } else if (out.totalBytes && mp3.bitrateKbps) {
      out.durationSec = +((out.totalBytes * 8) / (mp3.bitrateKbps * 1000)).toFixed(1);
      out.bitrateKbps = mp3.bitrateKbps;
    } else {
      out.bitrateKbps = mp3.bitrateKbps;
    }
    return out;
  }

  // 4. 兜底：content-type 声称是音频就认（不因解析失败误杀）；mpegurl/m3u8 是流播放列表，不是音频
  if (/mpegurl|m3u8?/i.test(ct)) { out.kind = "playlist"; out.format = "m3u8"; return out; }
  if (/audio|octet|mpeg|mp3|flac|ogg|aac/.test(ct)) {
    out.kind = "audio";
    out.format = ct.includes("flac") ? "flac" : (ct.includes("mpeg") || ct.includes("mp3") ? "mp3" : "audio");
    return out;
  }
  return out;
}

const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeBase64Ascii(s) {
  let pad = 0;
  const origLen = s.length;   // 必须先按含 '=' 的原长算输出字节数：剥掉填充后再算会少 1~2 字节
  while (s.length && s.charAt(s.length - 1) === "=") { pad++; s = s.slice(0, -1); }
  const out = new Uint8Array(Math.floor(origLen / 4) * 3 - pad);
  let o = 0, buf = 0, bits = 0;
  for (let i = 0; i < s.length; i++) {
    const v = B64_CHARS.indexOf(s.charAt(i));
    if (v < 0) return null;
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; out[o++] = (buf >> bits) & 0xFF; }
  }
  return out;
}

function decodeMediaEnvelope(x) {
  if (!x || typeof x !== "object") return null;
  if (x.__lxMedia !== 2) return null;
  try {
    if (String(x.encoding || "").toLowerCase() !== "base64") return null;
    // 0 字节信封只带 byteLength，不应伪造 body/chunks；必须返回零长字节而不是 null。
    if (x.byteLength === 0 && x.body === undefined && x.chunks === undefined) return new Uint8Array(0);
    let parts = null;
    if (Array.isArray(x.chunks)) {
      if (!x.chunks.length) return null;
      for (let i = 0; i < x.chunks.length; i++) {
        if (typeof x.chunks[i] !== "string") return null;
      }
      parts = x.chunks;
    } else if (typeof x.body === "string") {
      parts = [x.body];
    } else {
      return null;
    }
    // 每片独立解码：base64 分片各自带 '=' 填充，拼成一个大串后中间的 '=' 非法。
    let total = 0;
    const decoded = [];
    for (let i = 0; i < parts.length; i++) {
      const s = String(parts[i]).replace(/\s+/g, "");
      if (!s.length) return x.byteLength === 0 ? new Uint8Array(0) : null;
      if (s.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) return null;
      const part = decodeBase64Ascii(s);
      if (!part) return null;
      decoded.push(part);
      total += part.length;
    }
    if (typeof x.byteLength === "number" && Number.isFinite(x.byteLength) && total !== x.byteLength) return null;
    if (decoded.length === 1) return decoded[0];
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < decoded.length; i++) { bytes.set(decoded[i], offset); offset += decoded[i].length; }
    return bytes;
  } catch (e) { return null; }
}

function mediaEnvelopeErrorCode(x) {
  if (!x || typeof x !== "object" || x.__lxMedia !== 2) return null;
  if (String(x.encoding || "").toLowerCase() !== "base64") return ERROR_CODES.BAD_ENVELOPE;
  if (x.byteLength === 0 && x.body === undefined && x.chunks === undefined) return null;
  let parts = null;
  if (Array.isArray(x.chunks)) {
    if (!x.chunks.length) return ERROR_CODES.TRUNCATED_MEDIA;
    for (let i = 0; i < x.chunks.length; i++) {
      if (typeof x.chunks[i] !== "string") return ERROR_CODES.BAD_ENVELOPE;
      if (!String(x.chunks[i]).replace(/\s+/g, "").length) return ERROR_CODES.TRUNCATED_MEDIA;
    }
    const chunkBytes = Number(x.chunkBytes);
    if (Number.isFinite(chunkBytes) && chunkBytes > 0 && Number.isFinite(x.byteLength) &&
        x.chunks.length < Math.ceil(x.byteLength / chunkBytes)) return ERROR_CODES.TRUNCATED_MEDIA;
    parts = x.chunks;
  } else if (typeof x.body === "string") {
    if (!x.body.replace(/\s+/g, "").length) return ERROR_CODES.TRUNCATED_MEDIA;
    parts = [x.body];
  } else {
    return ERROR_CODES.TRUNCATED_MEDIA;
  }
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    const b = String(parts[i]).replace(/\s+/g, "");
    if (b.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b)) return ERROR_CODES.BAD_ENVELOPE;
    const part = decodeBase64Ascii(b);
    if (!part) return ERROR_CODES.BAD_ENVELOPE;
    total += part.length;
  }
  if (typeof x.byteLength === "number" && Number.isFinite(x.byteLength) && total !== x.byteLength) return ERROR_CODES.BAD_ENVELOPE;
  return null;
}

function toBytes(x) {
  if (x == null) return null;
  try {
    if (typeof ArrayBuffer !== "undefined" && Object.prototype.toString.call(x) === "[object ArrayBuffer]") {
      return new Uint8Array(x);
    }
    if (typeof ArrayBuffer !== "undefined" && typeof ArrayBuffer.isView === "function" && ArrayBuffer.isView(x)) {
      if (x instanceof Uint8Array) return x;
      return new Uint8Array(x.buffer, x.byteOffset || 0, x.byteLength);
    }
    if (Array.isArray(x)) {
      if (!x.length) return null;
      for (let i = 0; i < x.length; i++) {
        const n = x[i];
        if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 255) return null;
      }
      return Uint8Array.from ? Uint8Array.from(x) : new Uint8Array(x);
    }
    if (typeof x === "object") {
      // P2：新桥信封（base64 单体或 256KB 分片）
      if (x.__lxMedia === 2) return decodeMediaEnvelope(x);
      // 旧桥产物：{ type:"Buffer", data:[…] }（真机实测形状）
      const t = String(x.type || "");
      if (/buffer/i.test(t) && Array.isArray(x.data)) return toBytes(x.data);
      if (Array.isArray(x.data)) return toBytes(x.data);
      if (x.data && typeof x.data === "object") return toBytes(x.data);
      return null;
    }
    if (typeof x === "string") {
      const s = x.replace(/\s+/g, "");
      if (s.length < 16 || s.length % 4 !== 0) return null;
      if (!/^[A-Za-z0-9+/]+=*$/.test(s)) return null;
      return decodeBase64Ascii(s);
    }
  } catch (e) { return null; }
  return null;
}

function kindOf(x) {
  if (x == null) return "unknown";
  const bytes = toBytes(x);
  if (bytes) {
    if (!bytes.length || bytes.length < 16) return "empty";
    const info = sniffAudioBytes(bytes, {}, bytes.length);
    if (info && info.kind) return info.kind; // audio/playlist/html/json/empty/unknown
    return "unknown";
  }
  if (typeof x === "string") {
    const s = x.trim();
    if (s.indexOf("#EXTM3U") === 0) return "playlist";
    if (s.indexOf("<") === 0) return "html";
    if (s.indexOf("{") === 0 || s.indexOf("[") === 0) return "json";
    // 既不是 base64、又不是 JSON/HTML/播放列表，而且短到不足 16 字节：不可能是音频体
    return s.length < 16 ? "empty" : "unknown";
  }
  if (typeof x === "object") {
    if (x.code !== undefined || x.msg !== undefined || x.error !== undefined || x.url !== undefined) return "json";
    return "unknown";
  }
  return "unknown";
}

function totalBytesOf(delivery) {
  if (!delivery) return 0;
  if (delivery.totalBytes) return Number(delivery.totalBytes) || 0;
  const h = delivery.headers || {};
  const cr = String(h["content-range"] || "");
  const m = cr.match(/\/\s*(\d+)/);
  if (m) return parseInt(m[1], 10) || 0;
  return parseInt(String(h["content-length"] || "0"), 10) || 0;
}

function assertDeliverableUrl(url, sourceName) {
  const u = typeof url === "string" ? url.trim() : "";
  if (!HTTP_URL_REGEX.test(u)) {
    const err = new Error(`${ERROR_CODES.PARAM_ERROR}: ${sourceName}返回非法URL(非http/https)`);
    err.code = ERROR_CODES.PARAM_ERROR;
    throw err;
  }
  return u;
}

async function isAudioPlayable(audioUrl, timeoutMs = 3000, cancelToken = null, rangeEnd = 1023) {
  const safeRangeEnd = Math.max(0, Math.floor(Number(rangeEnd) || 0));
  if (!audioUrl || typeof audioUrl !== "string" || !HTTP_URL_REGEX.test(audioUrl)) return false;
  try {
    const res = await httpRequest(audioUrl, {
      method: "GET",
      headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=0-${safeRangeEnd}` },
      timeout: timeoutMs,
      follow_max: 5,
      cancelToken
    });
    const ct = String(res.headers?.["content-type"] || "");
    // v8.16.2（R-12⑦）：旧实现 206 一律放行——Range 请求几乎都是 206，于是 content-type
    // 是 text/html / application/json 的「假音频」也被判可播。这里 206/200 同口径：
    // 有 content-type 就必须像音频；缺失时仍放行（不少 CDN 不返回该头，保持原宽容度）。
    if (/mpegurl|m3u8?/i.test(ct)) {
      const err = new Error(`${ERROR_CODES.STREAM_PLAYLIST}: 交付内容是流播放列表(content-type=${String(ct).slice(0, 64)})`);
      err.code = ERROR_CODES.STREAM_PLAYLIST;
      throw err;
    }
    const looksAudio = /audio|octet|mpeg|mp3|flac|ogg|aac|mp4|m4a/i.test(ct);
    const looksText = /text\/|json|html/i.test(ct);
    // v9.1：200 与 206 口径对齐。此前两处不对称会**误杀**正常源（不是漏判，是错判）：
    //   ① 206 缺 content-type 放行，200 缺头却判死 —— 忽略 Range 头、直接回 200 的 CDN 被封成死链；
    //   ② 200 分支的音频正则不含 mp4|m4a —— `audio/mp4` 的 m4a 直链被判死。
    // 误杀的代价：上层把 false 翻成 LINK_EXPIRED 进 byQuality.linkExpired，累计 3 次压制该源该档 6 小时。
    // 主判据仍是 08-media.js 的 sniffAudioBytes（读真实字节判魔数），这里只是预筛，口径必须一致。
    if (res.statusCode === 206) {
      if (!ct) return true;                    // 缺头仍放行（部分 CDN 不给 content-type）
      if (looksAudio) return true;
      throw notAudioError(ct);                 // 206 + text/html / json：内容不是音频，不是死链
    }
    if (res.statusCode === 200) {
      if (!ct) return true;                    // ① 与 206 统一：缺头不再判死
      if (looksAudio) return true;             // ② 放行 audio/mp4 / video/mp4 等 m4a 常见类型
      if (looksText) throw notAudioError(ct);  // 200 + 文本类：内容不是音频
      return false;                            // 其余未知类型：保守判不可播（与旧 200 行为一致）
    }
    return false;
  } catch (e) {
    // v8.10.4：网络类异常 ≠ 死链。旧实现一律 return false，调用方据此抛 LINK_EXPIRED，
    // 该码不进 failureCount 但会计入 byQuality.linkExpired，命中档位短路判据
    // (fail+linkExpired)>=3 后把该源该音质档压制 6 小时——而按网络类处理只需 180s 冷却 + 半开探针自愈。
    // 故此处改为抛出原错误码（NETWORK_TIMEOUT / NETWORK_ERROR / SERVER_ERROR / RATE_LIMIT），
    // 仅当确实是 LINK_EXPIRED（410）时才仍返回 false 交给调用方判死链。
    const code = (e && e.code) ? e.code : ERROR_CODES.NETWORK_ERROR;
    if (code === ERROR_CODES.LINK_EXPIRED) return false;
    const err = new Error(`${code}: 可播性校验未完成(${(e && e.message) || "unknown"})`);
    err.code = code;
    throw err;
  }
}

function notAudioError(ct) {
  const err = new Error(`${ERROR_CODES.NOT_AUDIO}: 交付内容不是音频(content-type=${String(ct).slice(0, 64)})`);
  err.code = ERROR_CODES.NOT_AUDIO;
  return err;
}

// [compat-reexport-frozen] 兼容 re-export 冻结：08-media-parse 的解析函数 + 本模块的 assertDeliverableUrl/isAudioPlayable/notAudioError；canonical 分别为 08-media-parse / 08-media，内部调用一律直连 canonical，不再新增 re-export。
module.exports = {
  parseAudioTags,
  parseId3Tags,
  parseFlacTags,
  parseFlacDuration,
  parseFlacStreamInfo,
  parseMp3Info,
  parseMp4Duration,
  parseMpegFrameHeader,
  parseOggInfo,
  parseOggLastGranule,
  parseWavInfo,
  u32At,
  asciiAt,
  bAt,
  MPEG_BR_V1_L3,
  MPEG_BR_V2_L3,
  MPEG_SR_V1,
  MPEG_SR_V2,
  MPEG_SR_V25,
  decodeBase64Ascii,
  B64_CHARS,
  decodeMediaEnvelope,
  mediaEnvelopeErrorCode,
  sniffAudioBytes,
  kindOf,
  totalBytesOf,
  toBytes,
  assertDeliverableUrl,
  isAudioPlayable,
  notAudioError,
};
