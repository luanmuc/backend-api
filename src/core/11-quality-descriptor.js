// ============================================================
// v10.19.0（SF-04）业务层 · 11-quality-descriptor（交付质量描述符与置信度）
// 从 15-verify 按缝拆出；纯函数，不依赖验真探针/网络。canonical 描述符只用于诊断与 __debug，
// 对外仍保持 App 四档枚举。
// ============================================================
const M4A_TIER_320_KBPS = 160;

function qualityConfidenceOf(info, durationSec) {
  const fmt = info && info.format;
  const br = Number(info && info.bitrateKbps) || 0;
  // v10.18.0（R165）：只有拿到实际码率/容器位深证据才允许 exact；
  // mp3/audio/aac 等无字节、仅响应头且码率未知时必须 unknown（旧实现恒 exact，会把请求档伪称精确档）。
  if (fmt === "flac") {
    // v10.19.0（SF-03）：FLAC 的 exact 只认 STREAMINFO 位深；仅凭总字节/时长推出来的码率
    // （包括 sniffAudioBytes 在拿不到 STREAMINFO 时的估算/默认值）不能当真无损证据，
    // 否则 6 声道 16bit（~2.4Mbps）或估算偏高的 128k 会被误标 exact。无位深降到 estimated。
    if (Number(info && info.bitsPerSample) > 0) return "exact";
    return br > 0 ? "estimated" : "unknown";
  }
  if (fmt === "wav") {
    return br > 0 ? "exact" : "unknown";
  }
  if (fmt === "m4a" || fmt === "ogg") {
    if (br > 0) return "exact";
    const bytes = Number(info && info.totalBytes) || 0;
    const dur = Number(durationSec) || 0;
    return bytes && dur ? "estimated" : "unknown";
  }
  return br > 0 ? "exact" : "unknown";
}

function qualityFromDelivery(info, requestedQuality, durationSec) {
  const fmt = info?.format;
  const bytes = Number(info?.totalBytes) || 0;
  const dur = Number(durationSec) || 0;
  const br = info?.bitrateKbps || (bytes && dur ? Math.round((bytes * 8) / dur / 1000) : 0);
  if (fmt === "flac") {
    // v9.9：FLAC 位深是权威判据（44.1/48kHz 24bit 码率可低至 1.5Mbps；6ch 16bit 可超 2.5Mbps）。
    // 拿不到 STREAMINFO 位深时才回落旧码率阈值。
    const bits = Number(info?.bitsPerSample) || 0;
    if (bits >= 24) return "flac24bit";
    if (bits > 0) return "flac";
    return br >= 2500 ? "flac24bit" : "flac";
  }
  if (fmt === "wav") return "flac";
  if (fmt === "m4a") {
    if (br >= M4A_TIER_320_KBPS) return "320k";
    if (br > 0) return "128k";
    // 拿不到总字节/时长：保留请求档（兼容旧行为，不制造新的误标）
    return requestedQuality || "128k";
  }
  if (fmt === "ogg") {
    if (br >= 256) return "320k";
    if (br > 0) return "128k";
    return requestedQuality || "128k";
  }
  if (fmt === "aac") {
    // 裸 ADTS 常见于酷我 lx 试听/低码率链路；按实际码率落档，未知时保留请求档（不凭猜测改标签）
    if (br >= 160) return "320k";
    if (br > 0) return "128k";
    return requestedQuality || "128k";
  }
  if (fmt === "mp3" || fmt === "audio") {
    if (br >= 256) return "320k";
    if (br > 0) return "128k";
    // 码率未知：走这条说明桥没透传字节、只剩响应头（headerEvidence 已不再硬编 128kbps）。
    // 此时既看不见容器也看不见码率，凭空断言 128k 会把真 flac/320k 记成 128k，
    // 再经 noteQualityCeiling 写成该源的降档备档，反向压住本来能出高质的源。保留请求档。
    return requestedQuality || "128k";
  }
  // 其他未知格式：保留请求档
  return requestedQuality || "128k";
}

// v10.19.0（SF-03）：canonical 质量描述符与同曲匹配证据（诊断/__debug 用）。
// 对外交付仍只暴露 App 既有四档枚举（type），不新增对外字段/ISRC 主键。
function canonicalQualityDescriptor(info = {}, requestedQuality = "128k", durationSec = 0) {
  const i = info || {};
  const bytes = Number(i.totalBytes) || 0;
  const dur = Number(durationSec) || 0;
  const bits = Number(i.bitsPerSample) || 0;
  const estimatedBitrate = bytes > 0 && dur > 0 ? Math.round((bytes * 8) / dur / 1000) : 0;
  const br = Number(i.bitrateKbps) || estimatedBitrate || 0;
  return {
    requested: String(requestedQuality || "128k").toLowerCase(),
    delivered: qualityFromDelivery(i, requestedQuality, dur),
    confidence: qualityConfidenceOf(i, dur),
    container: i.format || null,
    bitrateKbps: br,
    bitrateEstimated: !(bits > 0 && i.format === "flac"),
    bitsPerSample: bits,
    sampleRate: Number(i.sampleRate || i.flacSampleRate) || 0,
    durationSec: dur,
    totalBytes: bytes,
    evidence: bits > 0 ? "container-header" : (br > 0 ? "bytes-duration-estimate" : "none"),
  };
}

module.exports = { qualityConfidenceOf, qualityFromDelivery, canonicalQualityDescriptor };
