// ============================================================
// v9.0 业务层 · 15-verify（交付验真（时长/提示符/片段判定））
// ============================================================
const { VERIFY_RANGE_BYTES } = require("./10-vendors.js");
const { toBytes, mediaEnvelopeErrorCode, sniffAudioBytes, kindOf, parseOggLastGranule, parseMp4Duration, parseMp3Info } = require("./08-media.js");
const { HTTP_URL_REGEX, httpRequest, getMobileUserAgent } = require("./07-net.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { throwIfCanceled } = require("./04-cancel.js");
const { logDebug, logInfo } = require("./01-log.js");
const { durationHintByKey, durationHintKey, normalizeDurationSec, normalizeKeyword, artistMatch } = require("./09-match.js");
const { cfg } = require("./02-config.js");
const { qualityConfidenceOf, qualityFromDelivery, canonicalQualityDescriptor } = require("./11-quality-descriptor.js");

const VERIFY_MIN_ORIGINAL_SEC = 90;     // 原曲短于此不按比例判（防误杀原生短歌）

// v10.19.0（F-08）：短原曲绝对差阈值。
// 旧实现 `origDur < 90` 时整条片段判据直接跳过，导致 60s 原曲交付 12s 片段被当整曲放行。
// 短原曲仍需同时满足「<60% 比例」且「绝对差 > 阈值」；阈值随原曲收紧（25%，下限 5s），
// 既拦住 60s→12s/30s→12s 这类明显片段，又不误杀 60s→50s、30s→28s 的完整短歌。
function fragmentGapThresholdSec(origDur) {
  const configured = cfg("verifyDurGapSec", VERIFY_DUR_GAP_SEC);
  if (origDur >= cfg("verifyMinOriginalSec", VERIFY_MIN_ORIGINAL_SEC)) return configured;
  return Math.min(configured, Math.max(5, origDur * 0.25));
}

function isFragmentInfo(info, songInfo) {
  const realDur = info && info.durationSec;
  const origDur = originalDurationSec(songInfo);
  if (!realDur || !origDur) return false;
  const ratio = realDur / origDur;
  const gap = origDur - realDur;
  return ratio < cfg("verifyDurRatio", VERIFY_DUR_RATIO) && gap > fragmentGapThresholdSec(origDur);
}

const VERIFY_DUR_GAP_SEC = 15;          // 且绝对差值 > 15 秒（双条件，容忍同名不同版本 175s/199s 并存）

const VERIFY_DUR_RATIO = 0.6;           // 真实时长 < 原曲 60%
// R87：过长护栏——真实时长 > 原曲 150% **且**多出 > 180s 判错曲（串烧/合辑/拼歌）。
// 为什么绝对差要拉到 180s：曲库 `interval` 本身会错（等价性快照 fixtures 全部标 2 分钟，
// 而 mock 交付 269.7s 的音频，差 140s），只看比例会把这些「元数据不准」的正当交付判死。
// 实测错曲样本（《晴天》269s → 串烧 506.4s）差 237s，仍在阈值外；留 180~237s 的窄带做容忍。
const VERIFY_DUR_MAX_RATIO = 1.5;
const VERIFY_DUR_MAX_GAP_SEC = 180;

// K48（v9.7.0）：m4a 码率 → 音质档。此前只有 `>=256k → 320k` 一条线，两档都落 128k：
// 193kbps 的 AAC-LC 真身被低报（用户放着 320k 的曲子被告知 128k），
// 48kbps 的 HE-AAC 串烧被高报（比真身还"达标"）。按实测定档：
//   br >= 160  → 320k（193k AAC-LC 实测样本；AAC 160k 等效 mp3 320k 的主观档位）
//   96 ~ 160   → 128k
//   br <  96   → 128k + lowBitrate 标记（HE-AAC 48k 这类"能放但明显薄"的交付）
const M4A_LOW_BITRATE_KBPS = 96;

// v10.16.0（星尘 + 六源合一吸收）：体积—时长/期望体积一致性。
// 依据：
//  - App 的 musicInfo 实际携带 meta._qualitys（旧结构为 _types/types），每个档位带搜索期 size；
//  - 探针已经拿到 totalBytes 与真实时长：先按「总字节÷时长」挡极低平均码率（严重截断），
//    再按「交付档」的期望体积做宽松下界校验（假无损/截断；降档候选按降档自身期望查，不误杀）。
// 不照搬星尘无期望时的盲测硬阈值（短歌/低码率无损误杀），也不照搬六源合一严格拒绝降档。
const MIN_PLAUSIBLE_AVG_KBPS = 24;
const SIZE_TOLERANCE_MIN_BYTES = 2 * 1024 * 1024;
const SIZE_TOLERANCE_RATIO = 0.25;
const QUALITY_SIZE_KEYS = {
  hires: ["hires", "flac24bit"],
  flac24bit: ["flac24bit", "hires"],
  master: ["master", "flac24bit", "hires"],
  atmos: ["atmos", "flac24bit", "hires"],
  atmos_plus: ["atmos_plus", "flac24bit", "hires"],
  sky: ["sky", "flac24bit", "hires"],
  jyeffect: ["jyeffect", "flac24bit", "hires"],
};

function parseSizeBytes(raw) {
  if (raw === undefined || raw === null) return 0;
  if (typeof raw === "number") return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
  const m = String(raw).trim().replace(/,/g, "").match(/^([\d.]+)\s*([KMGT]?)i?B?$/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  if (!Number.isFinite(n) || n <= 0) return 0;
  const unit = (m[2] || "").toUpperCase();
  const mul = { "": 1, K: 1024, M: 1048576, G: 1073741824, T: 1099511627776 }[unit] || 1;
  return Math.round(n * mul);
}

function expectedSizeBytes(songInfo, quality) {
  if (!songInfo || typeof songInfo !== "object") return 0;
  const q = String(quality || "").toLowerCase();
  if (!q) return 0;
  const keys = QUALITY_SIZE_KEYS[q] || [q];
  const maps = [
    songInfo.meta && songInfo.meta._qualitys,
    songInfo.meta && songInfo.meta._types,
    songInfo._qualitys,
    songInfo._types,
  ];
  for (const map of maps) {
    if (!map || typeof map !== "object" || Array.isArray(map)) continue;
    for (const k of keys) {
      const ent = map[k];
      if (ent === undefined || ent === null) continue;
      const bytes = parseSizeBytes(typeof ent === "object" ? ent.size : ent);
      if (bytes > 0) return bytes;
    }
  }
  const lists = [songInfo.meta && songInfo.meta.types, songInfo.types];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const k of keys) {
      for (const item of list) {
        if (!item || item.type !== k) continue;
        const bytes = parseSizeBytes(item.size);
        if (bytes > 0) return bytes;
      }
    }
  }
  return 0;
}

function checkMediaSizeConsistency(probe, ctx, deliveredQuality, realDur) {
  const info = (probe && probe.info) || {};
  const totalBytes = Number(probe && probe.totalBytes) || Number(info.totalBytes) || 0;
  if (!totalBytes) return null;
  const dur = Number(realDur) || Number(info.durationSec) || 0;
  const avgKbps = dur > 0 ? (totalBytes * 8) / dur / 1000 : (Number(info.bitrateKbps) || 0);
  if (dur > 0 && avgKbps > 0 && avgKbps < MIN_PLAUSIBLE_AVG_KBPS) {
    return {
      ok: false,
      code: ERROR_CODES.TRUNCATED_MEDIA,
      reason: `整曲体积 ${totalBytes} 字节 ÷ 时长 ${dur}s 仅 ${avgKbps.toFixed(1)}kbps（< ${MIN_PLAUSIBLE_AVG_KBPS}kbps），疑似文件截断/数据不完整`,
      evidence: "strong",
      realDurationSec: dur,
    };
  }
  // 期望体积按「实际交付档」查（例如请求 flac 实得 320k 时按 320k 的期望核对），
  // 这样降档候选仍可被 v10.15 延迟结算机制保留；只有交付档自己的体积严重不足才拒。
  const expected = expectedSizeBytes(ctx.songInfo, deliveredQuality);
  if (expected > 0) {
    const tolerance = Math.max(SIZE_TOLERANCE_MIN_BYTES, expected * SIZE_TOLERANCE_RATIO);
    if (totalBytes + tolerance < expected) {
      return {
        ok: false,
        code: ERROR_CODES.TRUNCATED_MEDIA,
        reason: `交付体积 ${(totalBytes / 1048576).toFixed(1)}MB 明显低于 ${deliveredQuality} 期望 ${(expected / 1048576).toFixed(1)}MB（容差 ${(tolerance / 1048576).toFixed(1)}MB），疑似截断/假无损`,
        evidence: "strong",
        realDurationSec: dur || undefined,
      };
    }
  }
  return null;
}

function originalDurationSec(songInfo) {
  const raw = songInfo?.duration ?? songInfo?.dt ?? songInfo?.interval ?? songInfo?.songDuration;
  // 调用方没给时长时，用子源解析出的旁路提示（D-39 修复的等价实现，无跨桥副作用）
  const hinted = (songInfo && typeof songInfo === "object")
    ? (durationHints.get(songInfo)
        ?? durationHintByKey.get(durationHintKey(songInfo))
        ?? durationHintByKey.get(durationHintNameKey(songInfo))
        ?? 0)
    : 0;
  if ((raw === undefined || raw === null || raw === "") && hinted) return hinted;
  if (typeof raw === "string" && raw.includes(":")) {
    const parts = raw.split(":").map(x => parseInt(x, 10)).filter(x => Number.isFinite(x));
    let sec = 0;
    if (parts.length === 2) sec = parts[0] * 60 + parts[1];
    else if (parts.length === 3) sec = parts[0] * 3600 + parts[1] * 60 + parts[2];
    return sec > 0 && sec <= 86400 ? sec : 0;
  }
  const sec = normalizeDurationSec(raw);
  // 1e9 这类明显异常的原曲时长（毫秒换算后会成为 11 天）不可作为「片段」判据，
  // 否则任何正常音频都会被当成片段；按不可判定处理。
  return sec > 0 && sec <= 86400 ? sec : 0;
}

function durationHintNameKey(songInfo) {
  if (!songInfo || typeof songInfo !== "object" || !songInfo.name) return "";
  return "n:" + String(songInfo.name);
}

const durationHints = new Map();

/**
 * v9.1.6（K31）：身份判据。
 * 返回 null = 通过（含「无证据但源不要求」的情形）；返回对象 = 拒绝裁决。
 * 规则：
 *  ①拿到标签且歌名对不上 → MISMATCH（明确错歌，任何源都拒）
 *  ②拿到标签且歌名对上 → 通过（强证据）
 *  ③没标签：只有 `identityStrict` 源才拒（它无法证明交付的是这首歌）；其余源放行，
 *    否则会误杀大量无标签的正常 CDN 直链。
 */
function checkDeliveryIdentity(info, ctx) {
  const want = String(ctx.songInfo?.name || "").trim();
  if (!want) return null;
  const tagTitle = String(info?.tagTitle || "").trim();
  const tagArtist = String(info?.tagArtist || "").trim();
  if (tagTitle) {
    const a = normalizeKeyword(tagTitle);
    const b = normalizeKeyword(want);
    if (a && b && a !== b) {
      // 包含关系放行（「晴天」vs「晴天 (Live)」「平凡之路-巡演版」这类同曲不同版本很常见）
      const contained = a.includes(b) || b.includes(a);
      if (!contained) {
        return {
          ok: false, code: ERROR_CODES.MISMATCH,
          reason: `交付音频自带标签为《${tagTitle}》${tagArtist ? ` / ${tagArtist}` : ""}，与请求《${want}》不符`,
          evidence: "strong", info,
        };
      }
    }
    const wantSinger = String(ctx.songInfo?.singer || "").trim();
    if (tagArtist && wantSinger && !artistMatch(wantSinger, tagArtist)) {
      return {
        ok: false, code: ERROR_CODES.MISMATCH,
        reason: `交付音频自带标签歌手为「${tagArtist}」，与请求歌手「${wantSinger}」不符`,
        evidence: "strong", info,
      };
    }
    return null;
  }
  // 无标签：区分「整曲」与「片段」。实测（2026-11-21）星海对
  //   · 无效 mid 999999999 → 裸 mp3 帧 181,521 字节（约 113s），对 180~300s 的请求必判片段
  //   · 真实存在的现场版 182061798 → 同样是裸 mp3 帧、同样无标签
  // 所以「无标签」本身不能当错歌证据，否则会误杀真实现场版。
  // 但**片段兜底**是最危险的一条路：长度差一截的音频被包装成「试听版」交付，
  // 用户点一首不存在的歌会听到别人的声音。故：要求身份的源，无标签时不许走片段兜底。
  // v9.15.0：只拦真正可能被片段兜底接住的片段（≥ fragmentFallbackMinSec）；更短片段让后续
  // 时长判据给标准 PREVIEW_FRAGMENT（保留「低于下限直接拒」的既有错误码与观测口径）。
  if (ctx.identityStrict === true && isFragmentInfo(info, ctx.songInfo)) {
    const realDur = Number(info && info.durationSec) || 0;
    const fallbackMinSec = Math.max(0, Number(cfg("fragmentFallbackMinSec", 30)) || 0);
    if (realDur >= fallbackMinSec) {
      return {
        ok: false, code: ERROR_CODES.MISMATCH,
        reason: `该源交付的片段没有任何身份标签，无法证明是《${want}》（源标记 identityStrict，拒绝片段兜底）`,
        evidence: "weak", info,
      };
    }
  }
  return null;
}

async function verifyDelivery(audioUrl, ctx = {}, cancelToken = null) {
  throwIfCanceled(cancelToken);
  if (!cfg("verifyDelivery", true)) return null;
  let probe = await probeAudioDelivery(audioUrl, cfg("verifyTimeoutMs", 3000), cancelToken);
  throwIfCanceled(cancelToken);
  if (probe.ok === null) {
    // v9.9.1：首探「没跑完」不等于内容有问题，但也可能是节点慢导致的假放行。
    // 给一次更长超时的重试，仍无结论才走「拿不准就放行」。
    const retryMs = cfg("verifyRetryTimeoutMs", 8000);
    const firstMs = cfg("verifyTimeoutMs", 3000);
    if (retryMs > firstMs) {
      logDebug(`[验真] 首探未定论(${probe.reason || ""})，按 ${retryMs}ms 重试一次`);
      probe = await probeAudioDelivery(audioUrl, retryMs, cancelToken);
      throwIfCanceled(cancelToken);
    }
  }
  if (probe.ok === null) {
    // 拿不准就放行（误杀代价高于听到片段）。v9.9.1：放行要带 unverified 标记，
    // 让调度层知道「这条没验过」——它不许进 6h 成功缓存，避免片段被缓存复用。
    // v10.18.0（R165）：未验真没有真实档位证据，置信度明确给 unknown，不回落 exact。
    logDebug(`[验真] 放行(未验真): ${probe.reason}`);
    return { ok: true, unverified: true, qualityConfidence: "unknown", reason: probe.reason || "" };
  }
  if (probe.ok === false && probe.code) {
    const err = new Error(`${probe.code}: ${probe.reason}`);
    err.code = probe.code;
    err.evidence = probe.evidence || "strong";
    err.probeInfo = probe.info || null;
    throw err;
  }
  // 探针的返回值只有三种：ok=true / ok=false（必带 code）/ ok=null。
  // 上面已分别处理，此处不再留「!probe.ok 但无 code」的死分支（覆盖率实测 0 行）。
  // v9.1.6（K31）：身份判据——交付的到底是不是这首歌。
  // 背景：星海后端对任意 mid 都返回可播音频，旧的四条判据只看时长/体积比例，
  // 一首 113s 的「别人的歌」对 180s 的请求比值 0.63 > 0.6 就能蒙过，被当「试听版」交付。
  // 证据来源：音频自带标签（ID3 TIT2/TPE1、FLAC VORBIS TITLE/ARTIST），实测真曲目有标签、
  // 星海对无效 mid 返回的是裸 mp3 帧（无标签）。
  const ident = checkDeliveryIdentity(probe.info, ctx);
  if (ident) return ident;
  const realDur = probe.info?.durationSec || null;
  const origDur = originalDurationSec(ctx.songInfo);
  // v10.19.0（F-08）：所有可确定的原曲时长都参与片段判据（原曲<90s 用收紧后的绝对差阈值），
  // 不再跳过短原曲，避免 60s 原曲的 12s 试听片段整条漏过。
  if (realDur && origDur) {
    const ratio = realDur / origDur;
    const gap = origDur - realDur;
    if (ratio < cfg("verifyDurRatio", VERIFY_DUR_RATIO) && gap > fragmentGapThresholdSec(origDur)) {
      // 即便是片段也带出真实格式——全档兜底时标签要写真话（实测 flac 档给的是 128kbps mp3）
      return { ok: false, code: ERROR_CODES.PREVIEW_FRAGMENT, reason: `仅 ${realDur}s，原曲 ${origDur}s`, quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)), qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)), evidence: probe.evidence || "strong", realDurationSec: realDur };
    }
  }
  // v9.9.1（念心 12 秒专项，真实取证 2026-12-18）：原曲时长缺失时比例判据整条跳过。
  // 实测：songInfo={name,singer} 无 interval、无检索期 hint 时，12.8s/76,766B 的酷我 lx 试听
  // 被 verifyDelivery 判 ok:true 当整曲交付，App 不打「试听」标——用户只听到 12 秒且以为拦截失效。
  // 修法：没有原曲时长可对照时，按「整曲可信下限」绝对判定（默认 45s，可配）。
  if (!origDur && realDur && realDur < cfg("verifyMinPlausibleSec", 45)) {
    return {
      ok: false, code: ERROR_CODES.PREVIEW_FRAGMENT,
      reason: `无原曲时长对照，交付仅 ${realDur}s（< ${cfg("verifyMinPlausibleSec", 45)}s 整曲可信下限）`,
      quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)),
      qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)),
      evidence: "medium",
      realDurationSec: realDur,
    };
  }
  // R87（2026-12-10 m4a 取证）：**过长的**同样是错曲，之前完全没人管。
  // 实测：点《晴天》（269s）→ `suyinKuwo` 给《晴天+告白气球》串烧 506.4s（HE-AAC 48kbps），
  // 旧判据只看「更短」，ratio 1.88、gap +237s 一路放行，交付的是 8 分半串烧。
  // 阈值取 1.5 倍**且**多出 180s（双条件，与片段判据对称）：真实 Live / 加长版极少同时满足，
  // 串烧、合辑、错曲（前后拼了别的歌）必然满足。
  if (realDur && origDur && origDur >= cfg("verifyMinOriginalSec", VERIFY_MIN_ORIGINAL_SEC)) {
    const overRatio = realDur / origDur;
    const overGap = realDur - origDur;
    if (overRatio > cfg("verifyDurMaxRatio", VERIFY_DUR_MAX_RATIO) && overGap > cfg("verifyDurMaxGapSec", VERIFY_DUR_MAX_GAP_SEC)) {
      return { ok: false, code: ERROR_CODES.MISMATCH, reason: `交付音频 ${realDur}s，比原曲 ${origDur}s 长出 ${Math.round(overGap)}s（疑似串烧/合辑/错曲）`, quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)), qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)), evidence: probe.evidence || "strong" };
    }
  }
  // medium 证据（无字节、只有体积）：按 3KB/s 下界估「明显短于目标曲目」的试听片段。
  // 依据：128kbps≈16KB/s，5 秒片段≈80KB；180 秒整曲≈2.8MB。保守取 3KB/s×60% 作下界，只拦明显偏小。
  if (!realDur && origDur && origDur >= cfg("verifyMinOriginalSec", VERIFY_MIN_ORIGINAL_SEC) && probe.totalBytes) {
    // R77（R76-P2-04）：字节保底启发式与比例分支同吃 verifyDurRatio 配置（旧实现用常量，面板旋钮只影响一半判据）。
      const minFull = Math.max(128000, origDur * 3000 * cfg('verifyDurRatio', VERIFY_DUR_RATIO));
    if (probe.totalBytes < minFull) {
      return {
        ok: false, code: ERROR_CODES.PREVIEW_FRAGMENT,
        reason: `体积仅 ${probe.totalBytes} 字节（< ${Math.round(minFull)}），明显短于 ${origDur}s 整曲`,
        quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)),
        qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)),
        evidence: "medium",
      };
    }
  }
  // v10.14.1：连原曲时长也没有、容器又解析不出时长时，体积保底兜底。
  // 实测酷我 lx 试听 76,766B；旧实现此时直接 ok:true 交付出无「试听」标的 12 秒片段。
  // 保守下限 128,000B（沿用上文最小值；128kbps 仅 8 秒，64kbps 约 16 秒），只拦明显不可能为整曲的极小文件。
  if (!realDur && !origDur && probe.totalBytes && probe.totalBytes < 128000) {
    return {
      ok: false, code: ERROR_CODES.PREVIEW_FRAGMENT,
      reason: `体积仅 ${probe.totalBytes} 字节（< 128000），无原曲时长且不足以判为整曲`,
      quality: qualityFromDelivery(probe.info, ctx.quality, 0),
      qualityConfidence: qualityConfidenceOf(probe.info, 0),
      evidence: "medium",
    };
  }
  const delivered = qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo));
  // v10.16.0（星尘 + 六源合一吸收）：体积—时长/期望体积一致性校验（按实交付档，避免误杀降档候选）
  const sizeIssue = checkMediaSizeConsistency(probe, ctx, delivered, realDur);
  if (sizeIssue) return sizeIssue;
  // K48：低码率只做"标记 + 日志"，不改判定结论（能放就放，薄不薄交给上层展示/健康分）。
  const brKbps = Number(probe.info?.bitrateKbps) || 0;
  const lowBitrate = probe.info?.format === "m4a" && brKbps > 0 && brKbps < M4A_LOW_BITRATE_KBPS;
  if (lowBitrate) logInfo(`[验真] 低码率交付：${brKbps}kbps HE-AAC 一类，按 128k 档记账并标记 lowBitrate`);
  return {
    ok: true,
    quality: delivered,
    qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)),
    realDurationSec: realDur,
    format: probe.info?.format || null,
    totalBytes: probe.totalBytes || 0,
    lowBitrate,
    evidence: probe.evidence || "strong",
  };
}

function buildMatchEvidence(info = {}, ctx = {}) {
  const i = info || {};
  const want = String(ctx.songInfo?.name || "").trim();
  const hasTitle = !!(i.tagTitle && String(i.tagTitle).trim());
  const hasArtist = !!(i.tagArtist && String(i.tagArtist).trim());
  let identity = "unknown";
  let identityEvidence = "none";
  if (hasTitle) {
    const a = normalizeKeyword(String(i.tagTitle));
    const b = normalizeKeyword(want);
    if (a && b && a !== b && !a.includes(b) && !b.includes(a)) { identity = "mismatch"; identityEvidence = "strong"; }
    else if (hasArtist && ctx.songInfo?.singer && !artistMatch(String(ctx.songInfo.singer), String(i.tagArtist))) { identity = "mismatch"; identityEvidence = "strong"; }
    else { identity = "match"; identityEvidence = "strong"; }
  } else if (ctx.identityStrict === true) {
    identity = "untagged-strict";
    identityEvidence = "weak";
  }
  const realDur = Number(i.durationSec) || 0;
  const origDur = originalDurationSec(ctx.songInfo);
  let duration = "unknown";
  let durationEvidence = "none";
  let ratio = 0;
  let gapSec = 0;
  if (realDur > 0 && origDur > 0) {
    ratio = +(realDur / origDur).toFixed(4);
    gapSec = +(origDur - realDur).toFixed(1);
    const gapLimit = fragmentGapThresholdSec(origDur);
    if (ratio < cfg("verifyDurRatio", VERIFY_DUR_RATIO) && gapSec > gapLimit) { duration = "fragment"; durationEvidence = "strong"; }
    else if (ratio > cfg("verifyDurMaxRatio", VERIFY_DUR_MAX_RATIO) && (realDur - origDur) > cfg("verifyDurMaxGapSec", VERIFY_DUR_MAX_GAP_SEC)) { duration = "too-long"; durationEvidence = "strong"; }
    else { duration = "plausible"; durationEvidence = "strong"; }
  } else if (realDur > 0) {
    duration = realDur < cfg("verifyMinPlausibleSec", 45) ? "fragment-unbounded" : "plausible-unbounded";
    durationEvidence = "medium";
  }
  return {
    identity: { status: identity, evidence: identityEvidence, hasTagTitle: hasTitle, hasTagArtist: hasArtist },
    duration: { status: duration, evidence: durationEvidence, deliveredSec: realDur, originalSec: origDur, ratio, gapSec },
    identityStrict: ctx.identityStrict === true,
  };
}

async function probeAudioDelivery(audioUrl, timeoutMs = 3000, cancelToken = null) {
  if (!audioUrl || typeof audioUrl !== "string" || !HTTP_URL_REGEX.test(audioUrl)) {
    return { ok: false, code: ERROR_CODES.PARAM_ERROR, reason: "非法URL" };
  }
  try {
    const res = await httpRequest(audioUrl, {
      method: "GET",
      headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=0-${VERIFY_RANGE_BYTES}` },
      timeout: timeoutMs,
      follow_max: 5,
      binary: true,
      cancelToken
    });
    const status = res.statusCode;
    let totalBytes = 0;
    const cr = String((res.headers && res.headers["content-range"]) || "");
    const m = cr.match(/\/\s*(\d+)/);
    if (m) totalBytes = parseInt(m[1], 10) || 0;
    if (!totalBytes) totalBytes = parseInt(String((res.headers && res.headers["content-length"]) || "0"), 10) || 0;
    // 注意：4xx/5xx 与 429 在 httpRequest 内已按状态码抛出（带 err.code），
    // 走 catch 统一映射，这里再判一遍只会得到不可能执行的死分支（覆盖率实测 0 行）。
    const body = res.body;
    const bytes = toBytes(body);
    const mediaErr = bytes ? null : mediaEnvelopeErrorCode(body);
    const totalBytesKnown = totalBytes;
    const fullBody = status === 200 && !String((res.headers && res.headers["content-range"]) || "");
    if (bytes) {
      const info = sniffAudioBytes(bytes, res.headers, totalBytesKnown, fullBody);
      if (info && info.kind === "audio") {
        // v9.8：OGG 时长在末页 granule / m4a moov 可能落在文件尾 / MP3 首帧可能被超大 ID3 封面挡在探测窗口外。
        // 仅在首段拿不到时长且确认文件更大时补一次尾部或标签后 Range；任何失败都不影响首段结论。
        if (!info.durationSec && totalBytesKnown > bytes.length) {
          try {
            if (info.format === "ogg" && info.oggSampleRate) {
              const start = Math.max(0, totalBytesKnown - 32768);
              const tailRes = await httpRequest(audioUrl, {
                method: "GET", headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=${start}-${totalBytesKnown - 1}` },
                timeout: timeoutMs, follow_max: 5, binary: true, cancelToken
              });
              const tailBytes = toBytes(tailRes.body);
              const dur = tailBytes ? parseOggLastGranule(tailBytes, info.oggSampleRate, info.oggPreSkip, info.oggCodec) : 0;
              if (dur > 0) {
                info.durationSec = +dur.toFixed(1);
                info.bitrateKbps = Math.round((totalBytesKnown * 8) / dur / 1000);
              }
            } else if (info.format === "m4a") {
              const start = Math.max(0, totalBytesKnown - 65536);
              const tailRes = await httpRequest(audioUrl, {
                method: "GET", headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=${start}-${totalBytesKnown - 1}` },
                timeout: timeoutMs, follow_max: 5, binary: true, cancelToken
              });
              const tailBytes = toBytes(tailRes.body);
              const dur = tailBytes ? parseMp4Duration(tailBytes) : null;
              if (dur) {
                info.durationSec = dur;
                info.bitrateKbps = Math.round((totalBytesKnown * 8) / dur / 1000);
              }
            } else if (info.format === "mp3" && bytes.length >= 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
              const tagSize = ((bytes[6] & 0x7F) << 21) | ((bytes[7] & 0x7F) << 14) | ((bytes[8] & 0x7F) << 7) | (bytes[9] & 0x7F);
              const audioStart = 10 + tagSize;
              if (audioStart > bytes.length) {
                const postRes = await httpRequest(audioUrl, {
                  method: "GET", headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=${audioStart}-${audioStart + VERIFY_RANGE_BYTES}` },
                  timeout: timeoutMs, follow_max: 5, binary: true, cancelToken
                });
                const postBytes = toBytes(postRes.body);
                const mp3 = postBytes ? parseMp3Info(postBytes) : null;
                if (mp3) {
                  if (mp3.durationSec) {
                    info.durationSec = mp3.durationSec;
                    info.bitrateKbps = Math.round((totalBytesKnown * 8) / mp3.durationSec / 1000);
                  } else if (mp3.bitrateKbps) {
                    info.durationSec = +((totalBytesKnown * 8) / (mp3.bitrateKbps * 1000)).toFixed(1);
                    info.bitrateKbps = mp3.bitrateKbps;
                  }
                }
              }
            }
          } catch (e) { /* 尾段/标签后补充探测失败：保留首段证据 */ }
        }
        return {
          ok: true, info, evidence: "strong", statusCode: status,
          contentType: String((res.headers && res.headers["content-type"]) || ""), totalBytes,
        };
      }
      const kind = (info && info.kind) || "unknown";
      if (kind === "empty") {
        return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: "交付内容为空(0~16 字节，不可能可播)", evidence: "strong", info, statusCode: status, totalBytes };
      }
      if (kind === "playlist") {
        return { ok: false, code: ERROR_CODES.STREAM_PLAYLIST, reason: "交付内容是流播放列表", evidence: "strong", info, statusCode: status, totalBytes };
      }
      if (kind === "json" || kind === "html") {
        return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: `交付内容不是音频(${kind})`, evidence: "strong", info, statusCode: status, totalBytes };
      }
      // 二进制但认不出形态：能走到这里说明响应头也不是音频（头是音频时 sniff 已判 audio），
      // 所以只能给弱证据，不判死但也不当交付成功。
      return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: "交付内容无法识别为音频", evidence: "weak", info, statusCode: status, totalBytes };
    }
    if (mediaErr) {
      return { ok: false, code: mediaErr, reason: `桥媒体信封损坏(${mediaErr})`, evidence: "strong", statusCode: status, totalBytes };
    }
    // 无字节（App 桥把二进制体变成了普通对象）：只信响应头，证据降为 medium/weak，
    // 绝不因为「拿不到字节」判 NOT_AUDIO —— 这正是真机全源误判的根因。
    // 但「明确给了空体」（''/{Buffer,data:[]}/零长视图）不是桥问题，是真空交付，必须判死。
    // 没有可识别字节时，仍要按形态判死：文本形态的 playlist/json/html 与空体，
    // 都是「明确不是音频」，不能因为「字节拿不到」就被响应头放行（否则 .m3u8 / 登录页会被当音频交付）。
    if (body !== undefined && body !== null) {
      const bk = kindOf(body);
      if (bk === "playlist") {
        return { ok: false, code: ERROR_CODES.STREAM_PLAYLIST, reason: "交付内容是流播放列表", evidence: "strong", statusCode: status, totalBytes };
      }
      if (bk === "json" || bk === "html") {
        return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: `交付内容不是音频(${bk})`, evidence: "strong", statusCode: status, totalBytes };
      }
      if (bk === "empty") {
        return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: "交付内容为空(空体)", evidence: "strong", statusCode: status, totalBytes };
      }
    }
    const hv = headerEvidence(res.headers, totalBytes);
    if (hv.ok === null) {
      // 头信息不足 → 补一次只取头（HEAD 1500ms，405 退回 GET Range 0-0）
      const byHead = await probeByHeaders(audioUrl, Math.min(1500, timeoutMs), cancelToken);
      if (byHead && byHead.ok !== null) {
        return Object.assign({}, byHead, { statusCode: byHead.statusCode || status, totalBytes: byHead.totalBytes || totalBytes });
      }
      return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: "无字节且头信息不足", evidence: "weak", statusCode: status };
    }
    return { ok: hv.ok, code: hv.code, reason: hv.reason, info: hv.info, evidence: hv.evidence, statusCode: status, totalBytes };
  } catch (e) {
    if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED || e.name === "AbortError")) throw e;
    const code = (e && e.code) ? e.code : ERROR_CODES.NETWORK_ERROR;
    // 只有 410/404 是确定结论（链接确实死了）才判死链换源，统一映射为 LINK_EXPIRED
    // —— 音频 CDN 的 404 语义就是"这条直链失效"，不是"歌不存在"（歌不存在发生在接口层）
    if (code === ERROR_CODES.LINK_EXPIRED || code === ERROR_CODES.NOT_FOUND) {
      return { ok: false, code: ERROR_CODES.LINK_EXPIRED, reason: `验真失败(${code})`, evidence: "strong" };
    }
    // 429 是确定结论（源在限流），不是「拿不准」——必须判失败并让裁决层转冷却/换源。
    if (code === ERROR_CODES.RATE_LIMIT) {
      return { ok: false, code: ERROR_CODES.RATE_LIMIT, reason: "HTTP 429", evidence: "strong" };
    }
    // v9.8：400/401/403 等 4xx 是服务端明确拒绝（参数/签名/鉴权），不是“拿不准”；
    // 旧实现落到尾部 ok:null 被当放行，且 NETWORK_ERROR 还会重试。
    if (code === ERROR_CODES.PARAM_ERROR || code === ERROR_CODES.CONFIG_ERROR) {
      return { ok: false, code, reason: `验真失败(${code})`, evidence: "strong" };
    }
    // 探针没跑完（超时/断连/5xx）：沿用「拿不准就放行」（T66/C8a 契约）——
    // 误杀一首能播的歌，比偶尔放一条没验过的链接更糟；真正的问题是「拿不到字节就判 NOT_AUDIO」，
    // 那种误判已经在上面用响应头证据消掉了。
    return { ok: null, code, reason: `验真未完成(${code})`, evidence: "weak" };
  }
}

async function probeByHeaders(audioUrl, timeoutMs = 1500, cancelToken = null) {
  const tryOnce = async (method, headers) => {
    const res = await httpRequest(audioUrl, {
      method, headers: { "User-Agent": getMobileUserAgent(), ...headers },
      timeout: timeoutMs, follow_max: 5, binary: true, cancelToken,
    });
    const cr = String((res.headers && res.headers["content-range"]) || "");
    const m = cr.match(/\/\s*(\d+)/);
    // 206 的 content-length 只是本次返回的分片长度（GET Range 0-0 时恒为 1），不能当总字节
    let totalBytes = m ? (parseInt(m[1], 10) || 0) : (res.statusCode === 206 ? 0 : (parseInt(String((res.headers && res.headers["content-length"]) || "0"), 10) || 0));
    const hv = headerEvidence(res.headers || {}, totalBytes);
    return { hv, statusCode: res.statusCode, totalBytes, contentType: String((res.headers && res.headers["content-type"]) || "") };
  };
  try {
    const head = await tryOnce("HEAD", {});
    if (head.hv && head.hv.ok !== null) {
      return { ok: head.hv.ok, code: head.hv.code, reason: head.hv.reason, info: head.hv.info, evidence: head.hv.evidence, statusCode: head.statusCode, totalBytes: head.totalBytes, via: "HEAD" };
    }
  } catch (e) {
    if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED || e.name === "AbortError")) throw e;
    /* HEAD 被拒（405/超时）→ 退回只取头的 GET */
  }
  try {
    const get = await tryOnce("GET", { Range: "bytes=0-0" });
    if (get.hv && get.hv.ok !== null) {
      return { ok: get.hv.ok, code: get.hv.code, reason: get.hv.reason, info: get.hv.info, evidence: get.hv.evidence, statusCode: get.statusCode, totalBytes: get.totalBytes, via: "GET-head" };
    }
    return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: "只取头也未取得可用证据", evidence: "weak", via: "GET-head" };
  } catch (e) {
    if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED || e.name === "AbortError")) throw e;
    return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: `只取头失败(${(e && e.code) || "NETWORK_ERROR"})`, evidence: "weak", via: "none" };
  }
}

function headerEvidence(headers, totalBytes) {
  const ct = String((headers && headers["content-type"]) || "").toLowerCase();
  const info = { kind: "unknown", format: null, durationSec: null, bitrateKbps: null };
  if (/mpegurl|m3u8?/i.test(ct)) {
    return { ok: false, code: ERROR_CODES.STREAM_PLAYLIST, reason: `响应头声明流播放列表(${ct.split(";")[0]})`, evidence: "strong", info: { kind: "playlist", format: "m3u8", durationSec: null } };
  }
  if (/json|html|text\/plain|xml/.test(ct)) {
    return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: `响应头声明非音频(${ct.split(";")[0]})`, evidence: "strong", info: { kind: "json", format: null, durationSec: null } };
  }
  if (/audio|octet|mpeg|mp3|flac|ogg|aac/.test(ct)) {
    info.kind = "audio";
    info.format = ct.includes("flac") ? "flac" : (ct.includes("mpeg") || ct.includes("mp3") ? "mp3" : "audio");
    // 曾经这里写死 `if (totalBytes && info.format === "mp3") info.bitrateKbps = 128`，
    // 等于把"只知道是 mpeg"当成"确定 128kbps"。实测反例：ikun 的 wy flac 档回真 flac
    // （文件头 66 4c 61 43），content-type 却是 audio/mpeg；若只剩头信息，128kbps 会把
    // 它记成 128k 并写成降档备档。码率改为留空（null），由调用方按"未知"处理。
    return { ok: true, info, evidence: "medium", reason: "仅头信息（桥未透传字节）" };
  }
  return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: "响应头不足以判定", evidence: "weak", info };
}

module.exports = {
  VERIFY_MIN_ORIGINAL_SEC,
  fragmentGapThresholdSec,
  isFragmentInfo,
  VERIFY_DUR_GAP_SEC,
  VERIFY_DUR_RATIO,
  originalDurationSec,
  durationHintNameKey,
  durationHints,
  verifyDelivery,
  qualityConfidenceOf,
  qualityFromDelivery,
  canonicalQualityDescriptor,
  buildMatchEvidence,
  probeAudioDelivery,
  probeByHeaders,
  headerEvidence,
};
