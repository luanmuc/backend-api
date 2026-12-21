// ============================================================
// v9.0 业务层 · 35-source-switch（源开关：默认表 / 用户开关 / 自动关闭 / 手动关闭 / 运行时视图）
// 状态对象必须保持同一引用：userEnabled / autoOff / manualOff 被写时其它模块立即可见
// ============================================================

// v10.0.0：默认开关表由 provider manifest 的 defaultEnabled 生成（scripts/generate-manifest.js）。
const { sourceToggles: SOURCE_TOGGLES } = require("../providers/generated.js");
const userEnabled = { ...SOURCE_TOGGLES };

const autoOff = {}; // { [id]: true }

const autoOffReason = {}; // { [id]: 'AUTO_OFF_PROBE' | 'AUTO_OFF_UNREACHABLE' }

const autoOffAt = {}; // { [id]: timestamp }

function isUserEnabled(id) { return userEnabled[id] !== false; }

function isAutoOff(id) { return !!autoOff[id]; }

function effectiveEnabled(id) { return isUserEnabled(id) && !isAutoOff(id); }

// 普通对象 + defineProperty 动态 getter/setter 视图（勿改回 Proxy）。
// 来由更正（R82）：v9.2.0 曾把真机 `proxy: inconsistent get` 归因到这里的 `new Proxy({}, {...})`，
// R81 用产物行号对齐 + 引擎 so 版本（QuickJS CONFIG_VERSION 2024-02-14）实证后已推翻：
// 真根因是 `Date` 被包成 Proxy、宿主 preload 冻结 `Date.parse`（见 KNOWN_ISSUES K41 订正 / K42）。
// 这处改普通对象本身没错（少一个 Proxy 面），但不是当时的根因；Object.keys 走真实自有属性，各引擎一致。
const runtimeToggles = {};
for (const id of Object.keys(SOURCE_TOGGLES)) {
  Object.defineProperty(runtimeToggles, id, {
    enumerable: true,
    configurable: true,
    get() { return effectiveEnabled(id); },
    set(value) {
      userEnabled[id] = !!value;
      if (value) delete autoOff[id];
    },
  });
}

const manualOff = {};

const manualOffAt = {}; // v8.14：手动关闭时间，供快照 offAt 与诊断解释

module.exports = {
  SOURCE_TOGGLES,
  userEnabled,
  autoOff,
  autoOffReason,
  autoOffAt,
  isUserEnabled,
  isAutoOff,
  effectiveEnabled,
  runtimeToggles,
  manualOff,
  manualOffAt,
};
