// xinghaiBackend provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { getHashOrMid, ERROR_CODES, XINGHAI_BACKEND_APIS, httpRequestWithRetry, TIMEOUT_CONFIG, RETRY_TIMES } = require("./runtime.js");
const { assertProviderPlatform, XINGHAI_BACKEND_QUALITY } = require("./shared.js");

async function xinghaiBackendGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw", "wy", "kg"], "星海后端仅支持kw/wy/kg平台");
  // 2026-12-20 实测：kw 上限 flac；wy 支持 128k/320k/flac，master 返 192kHz/24bit；kg 支持 128k/320k/flac，hires 返 44.1kHz/24bit
  const selectedQuality = String(quality || "128k").toLowerCase();
  // v8.11.4（F-01，云端真测暴露）：旧实现 `?? "1"` 在没有 id 时兜底成 1 号歌，
  // 而该源只按 mid 出链、name/singer 不参与校验 → 必交付别人的音频（片段兜底还会把它
  // 标成「试听版」，用户点一首不存在的歌会听到别人的 5 秒）。缺 id 必须明确报错，不得猜。
  const pickId = (...vals) => {
    for (const v of vals) if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    return null;
  };
  // kg 用 hash/mainHash；wy 只认网易 id 字段（避免误把 kg hash 当 wy songmid）；kw 保持原多字段兜底
  const id = platform === "kg"
    ? pickId(songInfo?.hash, songInfo?.mainHash, songId, songInfo?.songmid, songInfo?.id)
    : platform === "wy"
      ? pickId(songInfo?.songmid, songInfo?.id, songInfo?.songId, songInfo?.rid, songId)
      : pickId(songInfo?.songmid, songInfo?.id, songInfo?.songId, songInfo?.rid, songId, getHashOrMid(songInfo));
  if (!id) {
    const idErr = new Error(`${ERROR_CODES.PARAM_ERROR}: 星海后端缺少 songmid/hash，无法定位歌曲`);
    idErr.code = ERROR_CODES.PARAM_ERROR;
    throw idErr;
  }
  const qMap = XINGHAI_BACKEND_QUALITY[platform] || {};
  const params = {
    source: platform,
    name: songInfo?.name || '',
    singer: songInfo?.singer || '',
    interval: songInfo?.interval || songInfo?.duration || '',
    albumName: songInfo?.albumName || songInfo?.album || '',
    quality: qMap[selectedQuality] || selectedQuality
  };
  // kg 上游按 mainHash 定位（2026-12-20 实测），kw/wy 用 songmid
  if (platform === "kg") params.mainHash = id;
  else params.songmid = id;
  const query = Object.keys(params).map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
  // R85：候选改为单一官方域 yy.kxwa.top（上游 v3.2.23 统一切换，旧域被注册局 serverHold）。
  // 仍保留有序候选结构：非末位只给 1 次机会快速失败，末位走完整重试；
  // 只在「网络错误 / 超时 / 5xx」切换，4xx 与业务码直接抛出（同一业务错在下一域再打一遍没意义）。
  let res = null;
  let lastError = null;
  for (let i = 0; i < XINGHAI_BACKEND_APIS.length; i++) {
    try {
      res = await httpRequestWithRetry(`${XINGHAI_BACKEND_APIS[i]}?${query}`, {
        method: "GET",
        // v8.4 修复：上游 token 校验升级——自定义 X-Token 被判"无效/过期，请使用官方版本"返回 403；
        // 实测不带 X-Token 的第三方调用放行(200，受总 QPS 限，notice 要求标注来源)。故不再发送自定义 token。
        headers: {
          "X-Client": "lx-aggregate/12.0",
          "User-Agent": "LX-Music-Mobile"
        },
        timeout: TIMEOUT_CONFIG.parse,
        cancelToken
      }, i === XINGHAI_BACKEND_APIS.length - 1 ? RETRY_TIMES : 0);
      break;
    } catch (e) {
      lastError = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      const switchable = e && (e.code === ERROR_CODES.NETWORK_ERROR || e.code === ERROR_CODES.NETWORK_TIMEOUT || e.code === ERROR_CODES.SERVER_ERROR);
      if (!switchable) throw e;
    }
  }
  if (!res) throw lastError || new Error(`${ERROR_CODES.NETWORK_ERROR}: 星海后端域名不可达`);
  const body = res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: 星海后端返回无效`);
  // 2026-12-20 实测：未验证通道每 IP 限速，高并发返回 code 429；归一为 RATE_LIMIT 避免被当作普通无版权失败
  if (Number(body.code) === 429) {
    const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: 星海后端请求过频${body.msg ? `(${String(body.msg).slice(0, 60)})` : ""}`);
    rateErr.code = ERROR_CODES.RATE_LIMIT;
    throw rateErr;
  }
  if (Number(body.code) !== 200 || !body.url) throw new Error(body.msg ? `${ERROR_CODES.NOT_FOUND}: ${body.msg}` : `${ERROR_CODES.NOT_FOUND}: 星海后端无可用链接`);
  // v1.0 (D2 模式)：实测 https 同路径 206 可播，http→https 升级，避免明文播放受限
  return String(body.url).replace(/^http:\/\//i, "https://");
}

module.exports = { xinghaiBackendGetUrl };
