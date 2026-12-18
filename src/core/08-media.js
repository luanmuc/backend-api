// ============================================================
// v9.0 业务层 · 08-media（媒体解析 / 交付验真）
// 来源：由 legacy.js 整块迁出（v9.0 第六刀 · 种子闭包新增 0）
// ============================================================
const { version } = require("./00-host.js");
const { logWarn, logDebug } = require("./01-log.js");
const { ERROR_CODES } = require("./02-error-codes.js");

const MPEG_BR_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];

const MPEG_BR_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];

const MPEG_SR_V1 = [44100, 48000, 32000];

const MPEG_SR_V2 = [22050, 24000, 16000];

const MPEG_SR_V25 = [11025, 12000, 8000];

function bAt(buf, i) {
  if (i < 0) return 0;
  return typeof buf === "string" ? buf.charCodeAt(i) & 0xFF : buf[i];
}

function asciiAt(buf, off, str) {
  for (let i = 0; i < str.length; i++) if (bAt(buf, off + i) !== str.charCodeAt(i)) return false;
  return true;
}

function u32At(buf, o) {
  return (((bAt(buf, o) << 24) >>> 0) + (bAt(buf, o + 1) << 16) + (bAt(buf, o + 2) << 8) + bAt(buf, o + 3));
}

// R77（R76-P1-02）：FLAC VORBIS_COMMENT 的 vendor_length / comment_count / comment_length
// 按 FLAC 规范是**小端**；旧实现用大端 u32At 读 → vendorLen 被字节序反转成天文数字 → 标签恒空。
function u32Le(buf, o) {
  return (bAt(buf, o) + (bAt(buf, o + 1) << 8) + (bAt(buf, o + 2) << 16) + ((bAt(buf, o + 3) << 24) >>> 0));
}

// R77（R76-P2-03）：ID3v2.2 文本帧是 latin1 且无编码字节。
function latin1Decode(buf, s, e) {
  let out = "";
  for (let i = s; i < e; i++) out += String.fromCharCode(bAt(buf, i));
  return out;
}

function parseMpegFrameHeader(buf, off) {
  if (off + 4 > (buf.length || 0)) return null;
  const b0 = bAt(buf, off), b1 = bAt(buf, off + 1), b2 = bAt(buf, off + 2), b3 = bAt(buf, off + 3);
  if (b0 !== 0xFF || (b1 & 0xE0) !== 0xE0) return null;
  const verBits = (b1 >> 3) & 0x03;   // 3=MPEG1, 2=MPEG2, 0=MPEG2.5, 1=保留
  const layerBits = (b1 >> 1) & 0x03; // 1=LayerIII
  if (verBits === 1 || layerBits === 0) return null;
  const brIdx = (b2 >> 4) & 0x0F;
  const srIdx = (b2 >> 2) & 0x03;
  if (brIdx === 0 || brIdx === 15 || srIdx === 3) return null;
  const bitrateKbps = (verBits === 3 ? MPEG_BR_V1_L3 : MPEG_BR_V2_L3)[brIdx];
  const sampleRate = (verBits === 3 ? MPEG_SR_V1 : (verBits === 2 ? MPEG_SR_V2 : MPEG_SR_V25))[srIdx];
  const channelMode = (b3 >> 6) & 0x03; // 0=单声道；其余为双声道/联合立体声等
  return { bitrateKbps, sampleRate, samplesPerFrame: verBits === 3 ? 1152 : 576, version: verBits, channelMode };
}

// v9.9：FLAC STREAMINFO 同时给出采样率 / 声道 / 位深（bitsPerSample）。
// 仅按码率 >=2500kbps 判 24bit 会把 44.1/48kHz 24bit（约 1.5~1.8Mbps）误报成 16bit flac，
// 也会把 6 声道 16bit（如 atmos_plus 2.39Mbps）误报成 24bit；位深才是权威判据。
function parseFlacStreamInfo(buf) {
  if ((buf.length || 0) < 8 || !asciiAt(buf, 0, "fLaC")) return null;
  let p = 4;
  let guard = 0;
  while (p + 4 <= buf.length && guard++ < 8) {
    const last = (bAt(buf, p) & 0x80) !== 0;
    const type = bAt(buf, p) & 0x7F;
    const len = (bAt(buf, p + 1) << 16) | (bAt(buf, p + 2) << 8) | bAt(buf, p + 3);
    if (type === 0) {
      const q = p + 4 + 10;
      if (q + 8 > buf.length) return null;
      const sampleRate = (bAt(buf, q) << 12) | (bAt(buf, q + 1) << 4) | (bAt(buf, q + 2) >> 4);
      const channels = ((bAt(buf, q + 2) >> 1) & 0x07) + 1;
      const bitsPerSample = (((bAt(buf, q + 2) & 0x01) << 4) | (bAt(buf, q + 3) >> 4)) + 1;
      const totalSamples = ((bAt(buf, q + 3) & 0x0F) * 4294967296) + (bAt(buf, q + 4) * 16777216) +
        (bAt(buf, q + 5) * 65536) + (bAt(buf, q + 6) * 256) + bAt(buf, q + 7);
      return {
        sampleRate,
        channels,
        bitsPerSample,
        durationSec: (sampleRate > 0 && totalSamples > 0) ? +(totalSamples / sampleRate).toFixed(1) : null,
      };
    }
    p += 4 + len;
    if (last) break;
  }
  return null;
}

function parseFlacDuration(buf) {
  const info = parseFlacStreamInfo(buf);
  return info ? info.durationSec : null;
}

// ---- v9.1.6（K31）：音频自带的身份标签（ID3v2 / FLAC Vorbis） ----
// 用途：交付前判断「这条音频到底是不是这首歌」。星海后端对任意 mid 都返回可播音频，
// 验真层原来只比时长/体积比例，长度像样就放行 → 不存在的歌会交付别人的音频。
// 实测三条（2026-11-21，32KB Range）：
//   mid=999999999 → 首字节 fffb90c4（裸 mp3 帧）**无标签**
//   mid=1        → fffb9064 **无标签**
//   mid=228908   → 49443303(ID3v2.3) TIT2=晴天 TPE1=周杰伦
// 即「有标签」本身就是强身份证据；无标签则是「无法证明是这首歌」。
function id3Synchsafe(buf, o) {
  return ((bAt(buf, o) & 0x7F) << 21) | ((bAt(buf, o + 1) & 0x7F) << 14) | ((bAt(buf, o + 2) & 0x7F) << 7) | (bAt(buf, o + 3) & 0x7F);
}

// Q3：QuickJS 宿主没有全局 Buffer，这里一律按字节手写解码，不许出现 Buffer.xxx。
function utf8Decode(buf, s, e) {
  let out = "";
  let i = s;
  while (i < e) {
    const b0 = bAt(buf, i);
    if (b0 < 0x80) { out += String.fromCharCode(b0); i += 1; continue; }
    if (b0 >= 0xC0 && b0 < 0xE0) {
      out += String.fromCharCode(((b0 & 0x1F) << 6) | (bAt(buf, i + 1) & 0x3F)); i += 2; continue;
    }
    if (b0 >= 0xE0 && b0 < 0xF0) {
      out += String.fromCharCode(((b0 & 0x0F) << 12) | ((bAt(buf, i + 1) & 0x3F) << 6) | (bAt(buf, i + 2) & 0x3F)); i += 3; continue;
    }
    if (b0 >= 0xF0) {
      const cp = ((b0 & 0x07) << 18) | ((bAt(buf, i + 1) & 0x3F) << 12) | ((bAt(buf, i + 2) & 0x3F) << 6) | (bAt(buf, i + 3) & 0x3F);
      const v = cp - 0x10000;
      out += String.fromCharCode(0xD800 + (v >> 10), 0xDC00 + (v & 0x3FF)); i += 4; continue;
    }
    i += 1;
  }
  return out;
}

function utf16leDecode(buf, s, e) {
  let out = "";
  for (let i = s; i + 1 < e; i += 2) out += String.fromCharCode(bAt(buf, i) | (bAt(buf, i + 1) << 8));
  return out;
}

function utf16beDecode(buf, s, e) {
  let out = "";
  for (let i = s; i + 1 < e; i += 2) out += String.fromCharCode((bAt(buf, i) << 8) | bAt(buf, i + 1));
  return out;
}

function decodeId3Text(buf, s, e, enc) {
  let s0 = "";
  if (enc === 1) {
    // UTF-16 带 BOM：按 BOM 决定字节序；无 BOM 时按历史行为回落 LE
    if (e - s >= 2 && bAt(buf, s) === 0xFF && bAt(buf, s + 1) === 0xFE) s0 = utf16leDecode(buf, s + 2, e);
    else if (e - s >= 2 && bAt(buf, s) === 0xFE && bAt(buf, s + 1) === 0xFF) s0 = utf16beDecode(buf, s + 2, e);
    else s0 = utf16leDecode(buf, s, e);
  } else if (enc === 2) {
    s0 = utf16beDecode(buf, s, e);
  } else if (enc === 3) {
    s0 = utf8Decode(buf, s, e);
  } else {
    s0 = latin1Decode(buf, s, e);
  }
  return String(s0).replace(/\u0000/g, "").trim();
}

function parseId3Tags(buf) {
  if (!buf || buf.length < 10 || !asciiAt(buf, 0, "ID3")) return null;
  const ver = bAt(buf, 3);
  const tagSize = id3Synchsafe(buf, 6);
  const limit = Math.min(buf.length, 10 + tagSize);
  const tags = {};
  let p = 10;
  let guard = 0;
  if (ver === 2) {
    // R77（R76-P2-03）：ID3v2.2 帧头 = 3 字符 ID + 3 字节大端尺寸；文本帧 latin1、无编码字节。
    const MAP = { TT2: "TIT2", TP1: "TPE1", TAL: "TALB" };
    while (p + 6 <= limit && guard++ < 24) {
      const fid = String.fromCharCode(bAt(buf, p), bAt(buf, p + 1), bAt(buf, p + 2));
      if (!/^[A-Z0-9]{3}$/.test(fid)) break;
      const fsz = (bAt(buf, p + 3) << 16) | (bAt(buf, p + 4) << 8) | bAt(buf, p + 5);
      if (fsz <= 0 || p + 6 + fsz > limit) break;
      const mapped = MAP[fid];
      if (mapped) tags[mapped] = latin1Decode(buf, p + 6, p + 6 + fsz).replace(/\u0000/g, "").trim();
      p += 6 + fsz;
    }
    return { title: tags.TIT2 || "", artist: tags.TPE1 || "", album: tags.TALB || "" };
  }
  while (p + 10 <= limit && guard++ < 24) {
    const id = String.fromCharCode(bAt(buf, p), bAt(buf, p + 1), bAt(buf, p + 2), bAt(buf, p + 3));
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const fsz = ver >= 4 ? id3Synchsafe(buf, p + 4) : u32At(buf, p + 4);
    if (fsz <= 0 || p + 10 + fsz > limit) {
      // v9.8：超大 APIC/损坏尺寸不应导致后续 TIT2/TPE1/TALB 丢失；
      // 在剩余探测窗口内寻找下一个合法文本帧头（只认已知帧 ID，避免误把封面字节当帧）。
      const candidates = ["TIT2", "TPE1", "TALB"];
      let next = -1;
      for (const fid of candidates) {
        for (let k = p + 10; k + 10 <= limit; k++) {
          if (asciiAt(buf, k, fid)) {
            const sz = ver >= 4 ? id3Synchsafe(buf, k + 4) : u32At(buf, k + 4);
            if (sz > 0 && k + 10 + sz <= limit) { next = k; break; }
          }
        }
        if (next >= 0) break;
      }
      if (next < 0) break;
      p = next;
      continue;
    }
    if (id === "TIT2" || id === "TPE1" || id === "TALB") {
      tags[id] = decodeId3Text(buf, p + 11, p + 10 + fsz, bAt(buf, p + 10));
    }
    // 跳过帧头 10 字节 + 内容；ID3v2.3/2.4 的帧数据区不含额外头
    p += 10 + fsz;
  }
  return { title: tags.TIT2 || "", artist: tags.TPE1 || "", album: tags.TALB || "" };
}

function parseFlacTags(buf) {
  if (!buf || buf.length < 8 || !asciiAt(buf, 0, "fLaC")) return null;
  let p = 4;
  for (let g = 0; g < 8 && p + 4 <= buf.length; g++) {
    const last = (bAt(buf, p) & 0x80) !== 0;
    const type = bAt(buf, p) & 0x7F;
    const len = (bAt(buf, p + 1) << 16) | (bAt(buf, p + 2) << 8) | bAt(buf, p + 3);
    if (type === 4) {
      const end = Math.min(p + 4 + len, buf.length);
      let q = p + 4 + 4;                                  // 跳过 vendor 长度字段
      const vendorLen = u32Le(buf, q - 4) || 0;           // R77（R76-P1-02）：小端
      q += vendorLen;
      if (q + 4 > end) return { title: "", artist: "" };
      const count = u32Le(buf, q); q += 4;                // R77（R76-P1-02）：小端
      const out = {};
      for (let i = 0; i < count && q + 4 <= end; i++) {
        const cl = u32Le(buf, q); q += 4;                 // R77（R76-P1-02）：小端
        if (cl <= 0 || q + cl > end) break;
        const kv = utf8Decode(buf, q, q + cl); q += cl;
        const eq = kv.indexOf("=");
        if (eq > 0) out[kv.slice(0, eq).toUpperCase()] = kv.slice(eq + 1);
      }
      return { title: out.TITLE || "", artist: out.ARTIST || "" };
    }
    p += 4 + len;
    if (last) break;
  }
  return { title: "", artist: "" };
}

/** 取音频自带的身份标签；没有标签返回 null（= 无法证明是这首歌） */
function parseAudioTags(buf) {
  const id3 = parseId3Tags(buf);
  if (id3 && (id3.title || id3.artist)) return id3;
  const flac = parseFlacTags(buf);
  if (flac && (flac.title || flac.artist)) return flac;
  return null;
}

// R87（2026-12-10 m4a 真机取证）：m4a 解析出**真实时长**。
// 此前 m4a 分支只给 kind/format，`durationSec` 恒 null —— 于是「时长判据」对 m4a 整条失效：
// 实测 `suyinKuwo` 把《晴天+告白气球》串烧（506.4s / 3,085,464B / HE-AAC 48kbps）当《晴天》（269s）交付，
// 交付验真既没有标签也没有时长，任何一条都拦不住，用户点《晴天》听到的是 8 分半串烧。
// m4a 的 moov/mvhd 就在文件头（实测 ftyp 32B → moov 36B → mvhd 44B），1KB 探针足够读到。
function parseMp4Duration(buf) {
  const n = buf.length || 0;
  const limit = Math.min(n, 65536);
  for (let i = 0; i + 24 < limit; i++) {
    if (!asciiAt(buf, i, "mvhd")) continue;
    const ver = bAt(buf, i + 4);
    let timescale = 0, duration = 0;
    // `i` 指向 box type「mvhd」本身，所以版本在 i+4，creation/modification 各占 4，
    // v0 的 timescale/duration 落在 i+16 / i+20；v1 两个 64 位字段 → i+24 / i+28。
    // （第一版误按 box 起点 +12/+16 读，把 creation 当 timescale，算出来 0.00002s。）
    if (ver === 1 && i + 36 < n) {
      timescale = u32At(buf, i + 24);
      duration = u32At(buf, i + 28) * 4294967296 + u32At(buf, i + 32);
    } else {
      timescale = u32At(buf, i + 16);
      duration = u32At(buf, i + 20);
    }
    if (!timescale || !duration) return null;
    const sec = duration / timescale;
    // 合理性闸门：>1 秒且 <24 小时；异常值当「没有证据」而不是瞎猜
    return sec > 1 && sec < 86400 ? +sec.toFixed(1) : null;
  }
  return null;
}

function parseMp3Info(buf) {
  let off = 0;
  if ((buf.length || 0) >= 10 && asciiAt(buf, 0, "ID3")) {
    const size = id3Synchsafe(buf, 6);
    off = 10 + size;
  }
  let h = null, hOff = -1;
  const start = Math.max(off, 0);
  // v9.8：无 ID3 时扫整个探测窗口；有 ID3 时从标签后扫最多 32KB（原 4KB 窗口会漏掉长填充）。
  const limit = Math.min(buf.length - 4, start + 32768);
  for (let i = start; i < limit; i++) {
    h = parseMpegFrameHeader(buf, i);
    if (h) { hOff = i; break; }
  }
  if (!h) return null;
  // Xing/Info 偏移：MPEG1 单声道 17 / 双声道 32；MPEG2/2.5 单声道 9 / 双声道 17。
  const mono = h.channelMode === 0;
  const sideInfo = h.version === 3 ? (mono ? 17 : 32) : (mono ? 9 : 17);
  const xingOff = hOff + 4 + sideInfo;
  let durationSec = null;
  if (xingOff + 12 <= buf.length && (asciiAt(buf, xingOff, "Xing") || asciiAt(buf, xingOff, "Info"))) {
    const flags = u32At(buf, xingOff + 4);
    if (flags & 1) {
      const frames = u32At(buf, xingOff + 8);
      if (frames > 0) durationSec = +((frames * h.samplesPerFrame) / h.sampleRate).toFixed(1);
    }
  }
  return { bitrateKbps: h.bitrateKbps, sampleRate: h.sampleRate, durationSec };
}


function readU64Le(buf, o) {
  return u32Le(buf, o) + u32Le(buf, o + 4) * 4294967296;
}

// v9.8：Ogg Vorbis/Opus 识别头 + 页 granule 解析。
// 旧实现只凭 "OggS" 就返回 audio 且 durationSec=null → verifyDelivery 的片段/过长判据全跳过，
// 实测 13.35s / 2.56MB 的 OGG 片段可一路交付（码率被按 totalBytes 估算成 1536kbps）。
function parseOggInfo(buf, fullBody = false) {
  if (!buf || buf.length < 28 || !asciiAt(buf, 0, "OggS")) return null;
  const pageSegs = bAt(buf, 26);
  const p = 27 + pageSegs;
  let codec = "ogg", sampleRate = 0, preSkip = 0;
  if (p + 16 <= buf.length) {
    if (asciiAt(buf, p + 1, "vorbis")) {
      codec = "vorbis";
      sampleRate = u32Le(buf, p + 12);
    } else if (asciiAt(buf, p, "OpusHead")) {
      codec = "opus";
      sampleRate = 48000;
      preSkip = bAt(buf, p + 10) | (bAt(buf, p + 11) << 8);
    }
  }
  let durationSec = null;
  if (fullBody && sampleRate > 0) {
    const g = parseOggLastGranule(buf, sampleRate, preSkip, codec);
    if (g > 0) durationSec = +g.toFixed(1);
  }
  return { codec, sampleRate, preSkip, durationSec };
}

function parseOggLastGranule(buf, sampleRate, preSkip, codec) {
  if (!buf || !sampleRate) return 0;
  let last = -1;
  for (let i = Math.max(0, buf.length - 4); i >= 0; i--) {
    if (bAt(buf, i) === 0x4F && asciiAt(buf, i, "OggS")) {
      if (i + 14 <= buf.length) {
        const granule = readU64Le(buf, i + 6);
        // 0xFFFFFFFFFFFFFFFF 表示本页没有完成的 packet，不能当时长 granule
        if (granule >= 0 && granule < 9007199254740991) { last = granule; break; }
      }
    }
  }
  if (last <= 0) return 0;
  const samples = codec === "opus" ? Math.max(0, last - (preSkip || 0)) : last;
  return samples / sampleRate;
}

// v9.8：WAV（RIFF/WAVE）解析 fmt + data，得到精确时长与码率。
function parseWavInfo(buf, totalBytes) {
  if (!buf || buf.length < 12 || !asciiAt(buf, 0, "RIFF") || !asciiAt(buf, 8, "WAVE")) return null;
  let byteRate = 0, dataSize = 0;
  let p = 12;
  let guard = 0;
  while (p + 8 <= buf.length && guard++ < 32) {
    const id = String.fromCharCode(bAt(buf, p), bAt(buf, p + 1), bAt(buf, p + 2), bAt(buf, p + 3));
    const size = u32Le(buf, p + 4);
    if (id === "fmt " && p + 8 + 16 <= buf.length) {
      byteRate = u32Le(buf, p + 16);
    } else if (id === "data") {
      dataSize = size;
    }
    // data 区可能远超探测窗口，读完 data 头即可停止
    if (id === "data") break;
    p += 8 + size + (size % 2);
  }
  if (dataSize > 0 && dataSize < 0xFFFFFFFF) {
    if (!byteRate) return null;
    const dur = dataSize / byteRate;
    return dur > 0 && dur < 86400 ? { durationSec: +dur.toFixed(1), bitrateKbps: Math.round(byteRate * 8 / 1000) } : null;
  }
  if (byteRate && totalBytes > 44) {
    const dur = (totalBytes - 44) / byteRate;
    return dur > 0 && dur < 86400 ? { durationSec: +dur.toFixed(1), bitrateKbps: Math.round(byteRate * 8 / 1000) } : null;
  }
  return null;
}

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
  // 1. 文本类优先判死
  if (asciiAt(body, 0, "#EXTM3U")) { out.kind = "playlist"; out.format = "m3u8"; return out; }
  let s = 0;
  while (s < body.length && s < 64 && (bAt(body, s) === 0x20 || bAt(body, s) === 0x0A || bAt(body, s) === 0x0D || bAt(body, s) === 0x09 || bAt(body, s) === 0xEF)) s++;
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
    out.bitrateKbps = out.durationSec && totalBytes
      ? Math.round((totalBytes * 8) / out.durationSec / 1000)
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
      else if (out.durationSec && totalBytes) out.bitrateKbps = Math.round((totalBytes * 8) / out.durationSec / 1000);
    }
    return out;
  }
  if (asciiAt(body, 4, "ftyp")) {
    out.kind = "audio"; out.format = "m4a";
    out.durationSec = parseMp4Duration(body);
    if (out.durationSec && totalBytes) out.bitrateKbps = Math.round((totalBytes * 8) / out.durationSec / 1000);
    return out;
  }
  if (asciiAt(body, 0, "RIFF")) {
    out.kind = "audio"; out.format = "wav";
    const wav = parseWavInfo(body, out.totalBytes || totalBytes);
    if (wav) { out.durationSec = wav.durationSec; out.bitrateKbps = wav.bitrateKbps; }
    return out;
  }

  // 3. MP3（含 ID3v2 包裹）
  const mp3 = parseMp3Info(body);
  if (mp3) {
    out.kind = "audio"; out.format = "mp3";
    out.durationSec = mp3.durationSec;
    if (out.durationSec && totalBytes) {
      // 平均码率必须用「总字节 ÷ 时长」——首帧标称码率不可信（实测首帧标 80k 实为 128k）
      out.bitrateKbps = Math.round((totalBytes * 8) / out.durationSec / 1000);
    } else if (totalBytes && mp3.bitrateKbps) {
      out.durationSec = +((totalBytes * 8) / (mp3.bitrateKbps * 1000)).toFixed(1);
      out.bitrateKbps = mp3.bitrateKbps;
    } else {
      out.bitrateKbps = mp3.bitrateKbps;
    }
    return out;
  }

  // 4. 兜底：content-type 声称是音频就认（不因解析失败误杀）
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
};
