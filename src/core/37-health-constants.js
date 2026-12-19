// ============================================================
// v9.12.0 业务层 · 37-health-constants（健康快照导出/恢复共用常量）
// 独立叶子模块，供 18-health-persist / 28-health-export 直接复用，避免经 28 → 22 的环。
// ============================================================
const { SOURCE_VERSION } = require("./02-config.js");

const HEALTH_STATE_VERSION = 2; // 单一路径：只导出/恢复 v2

const HEALTH_STATE_SOURCE_VERSION = SOURCE_VERSION;   // v9.2：不再硬编码，跟随构建期版本

const HEALTH_STATES = ["closed", "open", "half-open"];

const HEALTH_QUALITY_NUMBER_FIELDS = ["req", "success", "time", "fail", "businessFail", "definitiveFail", "linkExpired", "rateLimitCount", "rateLimitUntil"];

const HEALTH_QUALITIES = ["128k", "320k", "flac", "flac24bit"];

module.exports = {
  HEALTH_STATE_VERSION,
  HEALTH_STATE_SOURCE_VERSION,
  HEALTH_STATES,
  HEALTH_QUALITY_NUMBER_FIELDS,
  HEALTH_QUALITIES,
};
