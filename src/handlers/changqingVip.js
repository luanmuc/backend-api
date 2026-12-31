// changqingVip provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { createTemplateVipSource, ERROR_CODES, httpRequestWithRetry, TIMEOUT_CONFIG, getMobileUserAgent, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl, titleMatch, artistMatch } = require("./runtime.js");
const { CHANGQING_KW_URL_TEMPLATE, CHANGQING_KG_URLS, CHANGQING_KG_LEVEL } = require("./shared.js");

const changqingKwGetUrl = createTemplateVipSource(CHANGQING_KW_URL_TEMPLATE, /kw\.php/, "长青");

// 海阔天空 haitang kg 备援（v10.17.0，fish_music v1.10.5 吸收）：按 kg hash 直取，主备两主机同参数。
// 上游会做“换源匹配”并回显 data.hash；若回显 hash/歌名/歌手与目标不符必须判 SONG_MISMATCH，不能交付错歌。
// 实测 128k=standard MP3、320k=exhigh MP3（Kuwo M800）、flac=lossless FLAC（Kuwo F000，Range 206 audio/x-flac）。
function resolveChangqingKgHash(songId, songInfo, label) {
  const info = songInfo || {};
  const vals = [info.hash, info.mainHash, songId, info.songmid, info.id, info.songId, info.rid];
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}缺少kg hash`);
}

function changqingKgBodyErrorCode(body) {
  const code = Number(body && (body.code ?? body.status));
  if (code === 429) return ERROR_CODES.RATE_LIMIT;
  if (code >= 500) return ERROR_CODES.SERVER_ERROR;
  return ERROR_CODES.NOT_FOUND;
}

async function changqingKgGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  const q = String(quality || "128k").toLowerCase();
  const level = CHANGQING_KG_LEVEL[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 长青海棠kg不支持音质 ${q}`);
  const hash = resolveChangqingKgHash(songId, songInfo, "长青海棠kg");
  const info = songInfo || {};
  let lastErr = null;
  for (let i = 0; i < CHANGQING_KG_URLS.length; i++) {
    const isLast = i === CHANGQING_KG_URLS.length - 1;
    const url = CHANGQING_KG_URLS[i].replace("{id}", encodeURIComponent(hash)).replace("{level}", encodeURIComponent(level));
    try {
      const res = await httpRequestWithRetry(url, {
        method: "GET",
        headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
        timeout: TIMEOUT_CONFIG.parse,
        cancelToken,
      }, isLast ? 1 : 0);
      let body = res && res.body;
      if (typeof body === "string") {
        try { body = JSON.parse(body); } catch (e) { throw new Error(`${ERROR_CODES.SERVER_ERROR}: 长青海棠kg返回非JSON`); }
      }
      if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: 长青海棠kg返回无效`);
      const code = Number(body.code);
      if (code !== 200) {
        const ec = changqingKgBodyErrorCode(body);
        const e = new Error(`${ec}: 长青海棠kg无可用链接${body.msg ? `(${String(body.msg).slice(0, 40)})` : ""}`);
        e.code = ec;
        throw e;
      }
      const data = body.data && typeof body.data === "object" ? body.data : {};
      const gotHash = String(data.hash || data.rid || "").trim();
      const mismatchErr = (msg) => { const e = new Error(`${ERROR_CODES.MISMATCH}: ${msg}`); e.code = ERROR_CODES.MISMATCH; return e; };
      if (gotHash && gotHash.toLowerCase() !== hash.toLowerCase()) {
        throw mismatchErr(`长青海棠kg返回hash不匹配(${gotHash} != ${hash})`);
      }
      if (info.name && data.name && !titleMatch(data.name, info.name)) {
        throw mismatchErr(`长青海棠kg返回歌名不匹配(${data.name})`);
      }
      if (info.singer && data.artist && !artistMatch(info.singer, data.artist)) {
        throw mismatchErr(`长青海棠kg返回歌手不匹配(${data.artist})`);
      }
      const raw = String(data.url || "").trim();
      if (!raw || !HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.NOT_FOUND}: 长青海棠kg未返回直链`);
      const out = upgradeToHttps(raw);
      if (isPreviewFragmentUrl(out)) throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 长青海棠kg只返回试听片段`);
      return out;
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      const mismatch = e && (String(e.code) === ERROR_CODES.MISMATCH || String(e.message || "").startsWith(ERROR_CODES.MISMATCH + ":"));
      if (mismatch || (e && e.code === ERROR_CODES.PREVIEW_FRAGMENT)) throw e;
      if (isLast) throw e;
      const switchable = e && (e.code === ERROR_CODES.NETWORK_ERROR || e.code === ERROR_CODES.NETWORK_TIMEOUT || e.code === ERROR_CODES.SERVER_ERROR);
      if (!switchable) throw e;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 长青海棠kg不可用`);
}

// 长青海棠（v10.17.0）：kw 保持 /music/kw.php 模板；新增 kg /music/kg_song_kw.php 主备双主机备援（链位 kg6）。
async function changqingGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform === "kg") return changqingKgGetUrl(platform, songId, quality, songInfo, cancelToken);
  if (platform !== "kw") {
    const e = new Error(`${ERROR_CODES.PARAM_ERROR}: 长青海棠仅支持kw/kg平台`);
    e.code = ERROR_CODES.PARAM_ERROR;
    throw e;
  }
  return changqingKwGetUrl(platform, songId, quality, songInfo, cancelToken);
}

module.exports = { changqingKwGetUrl, changqingKgGetUrl, changqingGetUrl };
