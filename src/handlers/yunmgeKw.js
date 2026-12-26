// yunmgeKw provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, USER_CONFIG, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, titleMatch, artistMatch, normalizeDurationSec, HTTP_URL_REGEX, upgradeToHttps, assertDeliverableUrl, isPreviewFragmentUrl } = require("./runtime.js");
const { assertProviderPlatform, resolveKwSongRid, YUNMGE_KW_LABEL, YUNMGE_KW_API, previewFragmentError } = require("./shared.js");

// yunmge 酷我（拾光音源内置公共 token）：GET /api/song_kuwo?token=&name={歌名 歌手}；只接 128k/320k/flac。
// 上游按 name 搜索且 1 req/s 限流（code 511）→ 必须校验返回 song_id 与请求 rid 一致 + 歌名/歌手/时长。
async function yunmgeKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw"], "云萌阁酷我仅支持kw平台");
  const rid = resolveKwSongRid(songId, songInfo, "云萌阁酷我");
  const q = String(quality || "128k").toLowerCase();
  const label = YUNMGE_KW_LABEL[q];
  if (!label) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 云萌阁酷我不支持音质 ${q}`);
  const info = songInfo || {};
  const name = String(info.name || info.title || "").trim();
  const singer = Array.isArray(info.singer) ? info.singer.join(" ") : String(info.singer || info.artist || "").trim();
  if (!name || !singer) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 云萌阁酷我需要歌名与歌手`);
  const token = String(USER_CONFIG.yunmgeKwToken || "").trim();
  if (!token) {
    const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: 云萌阁酷我缺少凭据配置（yunmgeKwToken）`);
    cfgErr.code = ERROR_CODES.CONFIG_ERROR;
    throw cfgErr;
  }
  const target = `${YUNMGE_KW_API}?token=${encodeURIComponent(token)}&name=${encodeURIComponent(`${name} ${singer}`)}&n=1&num=10`;
  const res = await httpRequestWithRetry(target, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res && res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: 云萌阁酷我返回无效`);
  const code = Number(body.code);
  // 上游错误码文档（api.yunmge.com/docx-song_bot.html）：
  // 511 频率过高、517 请求过于频繁被临时限制、508 今日 token 次数达上限、514 今日接口次数上限 → 限流类；
  // 503 维护、530 服务异常 → 服务端错误（不能落 NOT_FOUND 诱导换歌/误判歌曲不存在）。
  if (code === 511 || code === 517 || code === 429 || code === 508 || code === 514) {
    const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: 云萌阁酷我请求受限(${code}${body.msg ? " " + body.msg : ""})`);
    rateErr.code = ERROR_CODES.RATE_LIMIT;
    throw rateErr;
  }
  const msg = body.msg || body.message;
  if (code === 503 || code === 530) {
    const svcErr = new Error(`${ERROR_CODES.SERVER_ERROR}: 云萌阁酷我服务异常(${code}${msg ? " " + msg : ""})`);
    svcErr.code = ERROR_CODES.SERVER_ERROR;
    throw svcErr;
  }
  if (code !== 200) {
    throw new Error(msg ? `${ERROR_CODES.NOT_FOUND}: ${msg}` : `${ERROR_CODES.NOT_FOUND}: 云萌阁酷我未返回可用链接`);
  }
  const data = body.data;
  if (!data || typeof data !== "object") throw new Error(`${ERROR_CODES.NOT_FOUND}: 云萌阁酷我返回无数据`);
  if (String(data.song_id === undefined || data.song_id === null ? "" : data.song_id) !== rid) {
    throw new Error(`${ERROR_CODES.MISMATCH}: 云萌阁酷我返回歌曲ID不匹配(${data.song_id} != ${rid})`);
  }
  if (!titleMatch(name, data.name) || !artistMatch(singer, data.artist)) {
    throw new Error(`${ERROR_CODES.MISMATCH}: 云萌阁酷我返回歌名或歌手不匹配`);
  }
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  const gotSec = normalizeDurationSec(data.duration);
  if (wantSec && gotSec && Math.abs(wantSec - gotSec) > 5) {
    throw new Error(`${ERROR_CODES.MISMATCH}: 云萌阁酷我返回时长不匹配(${gotSec}s != ${wantSec}s)`);
  }
  const list = Array.isArray(data.all_bitrates) ? data.all_bitrates : [];
  let candidates = list.filter(it => it && String(it.label || "").toLowerCase() === label && typeof it.play_url === "string" && HTTP_URL_REGEX.test(it.play_url));
  if (q === "flac") candidates = candidates.filter(it => /\.flac(?:$|[?#])/i.test(it.play_url));
  if (!candidates.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 云萌阁酷我无 ${q} 链接`);
  const u = upgradeToHttps(assertDeliverableUrl(candidates[0].play_url, "云萌阁酷我"));
  if (isPreviewFragmentUrl(u)) throw previewFragmentError("云萌阁酷我只给试听片段", u, q);
  return u;
}

module.exports = { yunmgeKwGetUrl };
