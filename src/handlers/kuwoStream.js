// kuwoStream provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, httpRequest, getMobileUserAgent } = require("./runtime.js");
const { assertProviderPlatform, KUWOSTREAM_LEVELS, KUWOSTREAM_API } = require("./shared.js");

// v9.9：酷我 kwstream（175.27.166.236:8928）—— 仅 master / atmos_plus / atmos 三档，
// 不支持 128k/320k/flac。按请求档位依次用 1 字节 Range 试探可用 level，命中 206 才返回直链；
// 由于它只出 FLAC，在 128k/320k 请求中只作 kw 链尾兜底（外层验真会按实际容器回填 flac/flac24bit）。
async function kuwoStreamGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw"], "酷我高音质仅支持kw平台");
  const info = songInfo || {};
  const rid = info.rid !== undefined && info.rid !== null && info.rid !== "" ? info.rid
    : (info.songmid !== undefined && info.songmid !== null && info.songmid !== "" ? info.songmid
      : (info.id !== undefined && info.id !== null && info.id !== "" ? info.id : songId));
  if (rid === undefined || rid === null || String(rid).trim() === "") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷我高音质缺少kw rid`);
  }
  const q = String(quality || "128k").toLowerCase();
  const levels = KUWOSTREAM_LEVELS[q] || KUWOSTREAM_LEVELS["128k"];
  let lastErr = null;
  for (const level of levels) {
    const url = `${KUWOSTREAM_API}?id=${encodeURIComponent(String(rid).trim())}&level=${level}&stream=1`;
    try {
      const res = await httpRequest(url, {
        method: "GET",
        headers: { "Range": "bytes=0-0", "User-Agent": getMobileUserAgent() },
        timeout: 5000,
        follow_max: 0,
        cancelToken,
      });
      const cr = String((res && res.headers && res.headers["content-range"]) || "");
      if (res && res.statusCode === 206 && /bytes\s+0-0\/\d+/i.test(cr)) return url;
      lastErr = new Error(`${ERROR_CODES.NOT_FOUND}: 酷我高音质 ${level} 不可用(HTTP ${res && res.statusCode})`);
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 酷我高音质无可用档位`);
}

module.exports = { kuwoStreamGetUrl };
