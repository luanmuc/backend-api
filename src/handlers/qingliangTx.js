// qingliangTx provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { httpRequestWithRetry, getMobileUserAgent, upgradeToHttps, isPreviewFragmentUrl, ERROR_CODES, HTTP_URL_REGEX } = require("./runtime.js");
const { assertProviderPlatform, resolveTxSongMid, QINGLIANG_TX_URL, QINGLIANG_TX_TIMEOUT_MS, trialMarkOf, previewFragmentError, QINGLIANG_TX_BACKUP_URL } = require("./shared.js");

let qingliangPrimaryCooldownUntil = 0;

const QINGLIANG_TX_PRIMARY_COOLDOWN_MS = 10 * 60 * 1000;

async function qingliangTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["tx"], "晴亮只注册了 tx");
  const mid = resolveTxSongMid(songId, songInfo, "晴亮tx");
  let primaryErr = null;
  // v10.3.1：主线路已实测 401 NEED_PASS，命中鉴权拒绝后在进程内冷却 10 分钟，直接走已验证可用的
  // 备用线路（xunhuisi），避免每次都先打一遍死主域拖慢整条 tx 链；冷却到期会自动再探主域（可复活）。
  if (Date.now() >= qingliangPrimaryCooldownUntil) {
    try {
      const res = await httpRequestWithRetry(QINGLIANG_TX_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Referer": "https://music.lzmhhh.com/",
          "User-Agent": getMobileUserAgent()
        },
        body: `id=${encodeURIComponent(mid.trim())}&type=qq`,
        timeout: QINGLIANG_TX_TIMEOUT_MS,
        cancelToken
      }, 1);
      const d = res && res.body;
      const code = d && d.code !== undefined && d.code !== null ? String(d.code) : "";
      const data = d && d.data;
      const url = typeof data === "string" ? data : (data && typeof data.url === "string" ? data.url : "");
      if (code === "1" && typeof url === "string" && /^https?:/.test(url)) {
        const u = upgradeToHttps(url);
        // v8.16（借 xinglan 的 freeTrialInfo/RS0 思路）：接口层已给结构化试听标记，或链是 QQ 试听前缀，
        // 就直接判片段——省一次 Range，也不让 60s 片段被当全曲交付；fragmentUrl 带出去供 B 方案兜底。
        if (trialMarkOf(d) || isPreviewFragmentUrl(u)) {
          throw previewFragmentError("晴亮tx只给试听片段", u, "128k");
        }
        return u;
      }
      // v9.8：主线路 HTTP 200 但 code!=="1" 或未给直链时，旧实现 try 正常结束返回 undefined，
      // 永远进不了 catch 切备用（晴亮主域 401 NEED_PASS 时整源直接失败）。显式抛错走备用线路。
      primaryErr = new Error(`${ERROR_CODES.NOT_FOUND}: 晴亮主线路未返回有效直链(code=${code || "?"})`);
    } catch (primaryCatch) {
      primaryErr = primaryCatch;
      // 以下三类必须原样上抛，换成备用会改变语义：
      //   ①取消（AbortError / CANCELED）——用户主动放弃，不是线路故障；
      //   ②PREVIEW_FRAGMENT——主线路**成功返回了链**但只有试听片段，交上层按片段策略处理；
      //   ③PARAM_ERROR——请求参数本身不合法，换线路也一样失败，徒增一次外呼。
      if (primaryErr && (primaryErr.name === 'AbortError'
        || primaryErr.code === ERROR_CODES.CANCELED
        || primaryErr.code === ERROR_CODES.PREVIEW_FRAGMENT
        || primaryErr.code === ERROR_CODES.PARAM_ERROR)) throw primaryErr;
      if (primaryErr && primaryErr.code === ERROR_CODES.LINK_EXPIRED) {
        qingliangPrimaryCooldownUntil = Date.now() + QINGLIANG_TX_PRIMARY_COOLDOWN_MS;
      }
    }
  } else {
    primaryErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: 晴亮主线路冷却中(最近一次鉴权失败)`);
  }
  try {
    return await qingliangTxBackupGetUrl(mid.trim(), cancelToken);
  } catch (backupErr) {
    // 取消/试听片段/参数错误必须原样上抛，不能包成 NOT_FOUND 改变上层语义
    if (backupErr && (backupErr.name === "AbortError"
      || backupErr.code === ERROR_CODES.CANCELED
      || backupErr.code === ERROR_CODES.PREVIEW_FRAGMENT
      || backupErr.code === ERROR_CODES.PARAM_ERROR)) throw backupErr;
    const pickCode = (e) => e && e.code && e.code !== ERROR_CODES.NOT_FOUND ? e.code : "";
    const code = pickCode(backupErr) || pickCode(primaryErr) || ERROR_CODES.NOT_FOUND;
    const err = new Error(`${code}: 晴亮tx主线路失败(${primaryErr && primaryErr.message ? primaryErr.message : primaryErr})，备线路亦失败(${backupErr && backupErr.message ? backupErr.message : backupErr})`);
    err.code = code;
    err.detail = [primaryErr, backupErr];
    throw err;
  }
}

// R87：qq-dedicated 备用线路（上游 qingliang v2.1.0 原样移植）。
// 成功形：{ code:200, msg:"解析成功", music_url:"https://isure6.stream.qqmusic.qq.com/…m4a", quality:"M4A高品质(320kbps AAC)" }。
// 只认 code===200 且 music_url 为 http(s) 串，其余一律结构化失败（不猜、不兜底成 1 号歌）。
async function qingliangTxBackupGetUrl(mid, cancelToken = null) {
  const res = await httpRequestWithRetry(`${QINGLIANG_TX_BACKUP_URL}?mid=${encodeURIComponent(mid)}&type=json`, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent() },
    timeout: QINGLIANG_TX_TIMEOUT_MS,
    cancelToken
  }, 1);
  const d = res && res.body;
  if (!d || Number(d.code) !== 200) throw new Error(`${ERROR_CODES.NOT_FOUND}: 晴亮备线路响应异常(${(d && (d.msg || d.message)) || "未知"})`);
  const raw = typeof d.music_url === "string" ? d.music_url.trim() : "";
  if (!raw || !HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: 晴亮备线路未返回可用直链`);
  const u = upgradeToHttps(raw);
  if (isPreviewFragmentUrl(u)) {
    throw previewFragmentError("晴亮备线路只给试听片段", u, "320k");
  }
  return u;
}

module.exports = { qingliangPrimaryCooldownUntil, qingliangTxGetUrl, qingliangTxBackupGetUrl };
