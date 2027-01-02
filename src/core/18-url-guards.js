// ============================================================
// v10.19.0（SF-04）业务层 · 18-url-guards（交付前 URL 形态早拒：加密容器 / 精确试听词根 / 有损直链）
// 从 19-dispatch 按缝拆出；只做无状态纯判定，不读写健康账本。
// ============================================================
const { CODE_HINT } = require("./05-verdict.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { cfg } = require("./02-config.js");

// 2026-12-23（拾光吸收）：只在已知会静默降级的酷我线路（helloworldKw/changqingVip/yunmgeKw）
// 上，对无损请求的酷我 CDN 明显有损扩展名直链提前拒绝，避免并发竞速里先返回的
// 128k mp3/m4a/aac 抢胜，把同一轮仍在跑的真无损源挤掉；其它源与 1KB 验真兜底保持原行为。
const LOSSY_URL_EXT_RE = /\.(?:mp3|m4a|aac|ogg|opus|wma)$/i;
// v10.19.0（SF-01）：有损直链守卫名单从 provider manifest 的 deliveryPolicy.lossyUrlGuard 派生，
// 不再在本模块硬编码；新增源只需在 src/providers/<id>.js 声明策略并重生成 manifest。
const { deliveryPolicies: PROVIDER_DELIVERY_POLICIES } = require("../providers/generated.js");
const LOSSY_URL_GUARD_SOURCES = new Set(Object.keys(PROVIDER_DELIVERY_POLICIES || {}).filter(id => PROVIDER_DELIVERY_POLICIES[id] && PROVIDER_DELIVERY_POLICIES[id].lossyUrlGuard === true));

// v10.16.0（星尘 + fish 吸收）：加密/DRM 容器与解密接口无法由播放器直接播放，
// 在 Range 探针前统一早拒（NOT_AUDIO，交付类失败），避免白耗探针或把加密容器误交付。
// 只拦加密容器后缀，不把 .mp3/.m4a 等有损后缀全局一刀切，保留 v10.15 降档候选兜底。
const ENCRYPTED_CONTAINER_EXT_RE = /\.(?:mflac\w*|mgg\w*|qmc\w*|tkm|mmp4|kgma?|ofl(?:_en)?)$/i;
const DECRYPT_ACTION_RE = /(?:^|[?&])action=decrypt(?:&|#|$)/i;
// v10.16.0（星尘吸收）：精确试听词根/文件名（与 09-match PREVIEW_URL_RE 同口径）。
// 只匹配词边界上的 trial/audition 与 _30/30s/short 文件名，不误伤 industrial 等子串。
const EXACT_TRIAL_URL_RE = /(?:(?:^|[^a-z])(?:trial|audition)(?:[^a-z]|$))|(?:(?:_30|30s|short)\.(?:mp3|flac|m4a|aac)(?=$|[?#&]))/i;

function assertNotEncryptedAudioUrl(url) {
  const raw = String(url || "");
  const pathOnly = raw.split("#")[0].split("?")[0];
  const extMatch = ENCRYPTED_CONTAINER_EXT_RE.exec(pathOnly);
  const decrypt = DECRYPT_ACTION_RE.test(raw);
  if (!extMatch && !decrypt) return;
  const kind = extMatch ? extMatch[0].slice(1) : "action=decrypt";
  const err = new Error(`${ERROR_CODES.NOT_AUDIO}: 上游返回加密/DRM 容器或解密接口（${kind}），无法直接交付`);
  err.code = ERROR_CODES.NOT_AUDIO;
  err.deliveryCheck = true;
  err.evidence = "strong";
  throw err;
}

function assertNotExactTrialUrl(url, quality) {
  // 尊重既有 previewUrlPreFilter 开关：默认关闭时保持原行为（交给 handler/验真层），
  // 打开时把精确试听词根也纳入 0 探针早拒；不改变现有配置语义（V23a 守）。
  if (!cfg("previewUrlPreFilter", false)) return;
  if (!EXACT_TRIAL_URL_RE.test(String(url || ""))) return;
  const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: ${CODE_HINT[ERROR_CODES.PREVIEW_FRAGMENT] || "试听片段"}（URL 含精确试听标记）`);
  err.code = ERROR_CODES.PREVIEW_FRAGMENT;
  err.deliveryCheck = true;
  err.evidence = "strong";
  err.fragmentUrl = url;
  err.fragmentQuality = String(quality || "128k").toLowerCase();
  err.fragmentKnownTrial = true;
  throw err;
}

function assertLosslessUrlNotObviousLossy(url, quality, sourceId) {
  const reqQ = String(quality || "").toLowerCase();
  if (reqQ !== "flac" && reqQ !== "flac24bit") return;
  if (!LOSSY_URL_GUARD_SOURCES.has(String(sourceId || ""))) return;
  const hostMatch = /^https?:\/\/([^/:?#]+)/i.exec(String(url || ""));
  const host = hostMatch ? hostMatch[1].toLowerCase() : "";
  if (!/(^|\.)kuwo\.cn$/.test(host)) return;
  const pathOnly = String(url || "").split("#")[0].split("?")[0];
  const m = LOSSY_URL_EXT_RE.exec(pathOnly);
  if (!m) return;
  const ext = m[0].slice(1).toLowerCase();
  const err = new Error(`${ERROR_CODES.NOT_FOUND}: 请求无损(${reqQ})但上游只返回有损直链(${ext})`);
  err.code = ERROR_CODES.NOT_FOUND;
  err.lossyUrlReject = true;
  throw err;
}

module.exports = { assertNotEncryptedAudioUrl, assertNotExactTrialUrl, assertLosslessUrlNotObviousLossy };
