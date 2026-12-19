// ============================================================
// v9.12.0 业务层 · 41-source-config（洛雪宿主 sourceConfig 组装）
// 从 legacy.js 抽离：按平台能力声明 actions/qualitys/fallbackOwner，保持 10-vendors.sourceConfig 单例引用。
// ============================================================
const { PLATFORM_QUALITIES } = require("./09-match.js");
const { PLATFORM_NAMES, REPORT_QUALITIES, sourceConfig } = require("./10-vendors.js");

const BASE_ACTIONS = ["musicUrl", "health", "toggle", "probe", "probeSource", "reportPlayback", "config", "trend", "healthEvents", "exportHealthState", "restoreHealthState", "forceQualityProbe"];

function actionsForPlatform(platform) {
  const actions = ["musicUrl"];
  // v3.0：歌词/封面按平台真实能力声明（App fork 声明即注册 getLyric/getPic）——
  // wy: 歌词+封面；kw: 封面；tx/kg/mg: 无稳定接口不声明，App 自动走内置源兜底
  if (platform === "wy") actions.push("lyric", "pic");
  else if (platform === "kw") actions.push("pic");
  // v4.0/v8.0/v8.14/v2.4/P2/P3：健康、开关、探测、播放回传、配置、趋势、事件、持久化、强制探路
  for (const a of BASE_ACTIONS) if (a !== "musicUrl" && !actions.includes(a)) actions.push(a);
  return actions;
}

function buildSourceConfig(target = sourceConfig) {
  for (const platform of Object.keys(PLATFORM_QUALITIES)) {
    target[platform] = {
      name: PLATFORM_NAMES[platform],
      type: "music",
      actions: actionsForPlatform(platform),
      qualitys: REPORT_QUALITIES[platform] || ["128k"], // v1.0 P0-6：按真实能力裁剪
      // P1：显式声明换源所有权。本脚本内部已有跨平台兜底（tx→wy→kw），
      // 声明 source 后 App 不再重复搜索其他平台，避免同一平台被两层各搜一次。
      fallbackOwner: "source"
    };
  }
  return target;
}

const SOURCE_CONFIG = buildSourceConfig(sourceConfig);

module.exports = { sourceConfig: SOURCE_CONFIG, buildSourceConfig, actionsForPlatform };
