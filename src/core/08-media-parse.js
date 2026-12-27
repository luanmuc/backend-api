// ============================================================
// v9.10.0 业务层 · 08-media-parse（纯字节解析器：MP3/FLAC/ID3/MP4/OGG/WAV 与标签）
// 从 08-media 按职责拆出：只做「字节 → 元数据」，不依赖宿主/网络/日志，便于单测与复用。
// ============================================================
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

// v10.14.1：ADTS AAC 解析（念心酷我 12 秒试听为 audio/x-aac 裸 ADTS，旧 sniff 落到 content-type 兜底后
// durationSec=null；当 App 未传 interval 时三条片段判据全部跳过，12s 片段被当整曲放行且无「试听」标）。
// ADTS 固定头 7 字节（有 CRC 时 9 字节，frame_length 已包含头部）：从首帧起按 frame_length 扫描完整帧，
// 用平均每帧字节数 × 总字节估算流时长；探测窗口只有 32KB 时也能凭 Content-Range 总大小算出时长。
const ADTS_SR = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
function parseAdtsAacInfo(buf, totalBytes) {
  if (!buf || buf.length < 7) return null;
  let start = 0;
  if (buf.length >= 10 && asciiAt(buf, 0, "ID3")) start = 10 + id3Synchsafe(buf, 6);
  if (start < 0 || start + 7 > buf.length) return null;
  if (bAt(buf, start) !== 0xFF || (bAt(buf, start + 1) & 0xF6) !== 0xF0) return null;
  let p = start, frames = 0, bytes = 0, samples = 0, sampleRate = 0, channels = 0;
  while (p + 7 <= buf.length && frames < 20000) {
    if (bAt(buf, p) !== 0xFF || (bAt(buf, p + 1) & 0xF6) !== 0xF0) break;
    const b2 = bAt(buf, p + 2), b3 = bAt(buf, p + 3);
    const sr = ADTS_SR[(b2 >> 2) & 0x0F];
    if (!sr) break;
    const frameLength = ((b3 & 0x03) << 11) | (bAt(buf, p + 4) << 3) | ((bAt(buf, p + 5) >> 5) & 0x07);
    if (frameLength < 7 || p + frameLength > buf.length) break;
    if (!sampleRate) {
      sampleRate = sr;
      channels = ((b2 & 0x01) << 2) | ((b3 >> 6) & 0x03);
    }
    const blocks = (bAt(buf, p + 6) & 0x03) + 1;
    frames++;
    bytes += frameLength;
    samples += 1024 * blocks;
    p += frameLength;
  }
  if (!frames || !sampleRate || !samples) return null;
  const streamSec = samples / sampleRate;
  const total = Number(totalBytes) || 0;
  let durationSec = null;
  if (total >= bytes && total > 0) {
    const sec = total === bytes ? streamSec : (total / bytes) * streamSec;
    if (sec > 0 && sec < 86400) durationSec = +sec.toFixed(1);
  }
  const bitrateKbps = streamSec > 0 ? Math.round((bytes * 8) / streamSec / 1000) : 0;
  return { sampleRate, channels, durationSec, bitrateKbps };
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

module.exports = {
  MPEG_BR_V1_L3,
  MPEG_BR_V2_L3,
  MPEG_SR_V1,
  MPEG_SR_V2,
  MPEG_SR_V25,
  bAt,
  asciiAt,
  u32At,
  u32Le,
  latin1Decode,
  parseMpegFrameHeader,
  parseFlacStreamInfo,
  parseFlacDuration,
  id3Synchsafe,
  utf8Decode,
  utf16leDecode,
  utf16beDecode,
  decodeId3Text,
  parseId3Tags,
  parseFlacTags,
  parseAudioTags,
  parseMp4Duration,
  parseMp3Info,
  parseAdtsAacInfo,
  readU64Le,
  parseOggInfo,
  parseOggLastGranule,
  parseWavInfo,
};
