// changqingVip provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { createTemplateVipSource, ERROR_CODES } = require("./runtime.js");
const { CHANGQING_KW_URL_TEMPLATE } = require("./shared.js");

const changqingKwGetUrl = createTemplateVipSource(CHANGQING_KW_URL_TEMPLATE, /kw\.php/, "长青");

// 长青海棠（v10.3.1）：wy 主备 JSON 接口实测 404（2026-12-23 上游已下线），收口为 kw-only；
// 保留 kw 模板与源身份，未来 wy 恢复时需重新实测后再接回并更新 provider 规格/链位。
async function changqingGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "kw") {
    const e = new Error(`${ERROR_CODES.PARAM_ERROR}: 长青海棠仅支持kw平台`);
    e.code = ERROR_CODES.PARAM_ERROR;
    throw e;
  }
  return changqingKwGetUrl(platform, songId, quality, songInfo, cancelToken);
}

module.exports = { changqingKwGetUrl, changqingGetUrl };
