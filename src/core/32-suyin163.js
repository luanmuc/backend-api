// ============================================================
// v9.10.0 业务层 · 32-suyin163（溯音163 取链适配，从 legacy.js 消化迁出）
// 只做请求与三种响应形态归一；对外仍由 legacy.bindDep('suyin163GetUrl') 注入 13-chain-helpers。
// ============================================================
const { ERROR_CODES } = require("./02-error-codes.js");
const { RETRY_TIMES } = require("./07-net.js");
const { httpGet } = require("./14-lyric.js");

const SUYIN_163_API = "https://oiapi.net/api/Music_163";

async function suyin163GetUrl(songInfo, cancelToken = null) {
  const id = songInfo?.songmid || songInfo?.id;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 溯音163缺少songmid/id`);
  const res = await httpGet(SUYIN_163_API, { id }, 'parse', null, RETRY_TIMES, cancelToken);
  if (res?.code === 0 && res?.data) {
    // 三种返回形态都要认（2026-11 起 oiapi 把 items 包了一层）：
    //   data[]        —— 老版数组
    //   data.items[]  —— 现役
    //   data{url}     —— 单对象直挂
    const payload = res.data;
    const item = Array.isArray(payload) ? payload[0]
      : Array.isArray(payload.items) ? payload.items[0]
      : payload;
    if (item?.url) return item.url;
  }
  throw new Error(`${ERROR_CODES.NOT_FOUND}: 溯音163获取失败`);
}

module.exports = { SUYIN_163_API, suyin163GetUrl };
