// ============================================================
// v9.12.0 公共层 · 40-config-admin（配置热更新白名单 / 上下限校验 / 脱敏视图）
// 从 legacy.js 配置 action 消化迁出：纯函数式读写，不直接触发日志/事件/缓存清理副作用。
// 依赖 02-config 的 normalizeProbeSongPool；白名单与 PARAM_LIMITS 仍是唯一权威表。
// ============================================================
const { normalizeProbeSongPool } = require("./02-config.js");

// v9.12.0 配置键冻结：ALLOWED_KEYS/ALLOWED_BOOL_KEYS/ALLOWED_ARRAY_KEYS/ZERO_ALLOWED_KEYS/PARAM_LIMITS
// 集合只减不增；需要新增键必须显式修改 test/audit/g-meta.js M6 冻结快照并走架构评审。
const ALLOWED_KEYS = ["cacheTtlMs", "cacheTtlHighQualityMs", "failCacheNotFoundMs", "failCacheExpiredMs",
  "breakerThreshold", "breakerCooldownMs", "rateLimitBackoffMs",
  "maxConcurrency", "rateWindowMs", "rateWindowMax",
  "healthCheckIntervalMs", "healthCheckJitterRatio", "healthCheckPauseRetryMs", "probeConcurrency", "probeTierCoreInterval", "probeTierSecondaryInterval", "raceMatchWaitMs", "raceBudgetMs", "raceBudgetFloorMs",
  "raceBatchSize", "raceBatchStaggerMs", "coldStartTimeoutMs", "coldStartProbeTimeoutMs",
  "coldStartWarmTtlMs", "qualityShortCircuitSamples", "qualityShortCircuitProbeMs", "qualityShortCircuitUniqueProbeMs",
  "verifyTimeoutMs", "verifyMinOriginalSec", "verifyDurRatio", "verifyDurGapSec", "verifyDurMaxRatio", "verifyDurMaxGapSec",
  // v9.9.1：念心 12 秒专项三键（此前只在 USER_CONFIG 未登记白名单，config 写模式改不动）
  "verifyMinPlausibleSec", "verifyRetryTimeoutMs", "fragmentFallbackMinSec",
  "allFailShortTtlMs", "playDeadReviveMs", "memoryMapMax",
  // v8.16.2（R-09）：跨平台 grace 窗口此前不在白名单，面板/巡检无法调整
  "crossPlatformGraceMs"];
const ALLOWED_BOOL_KEYS = ["verifyDelivery", "truthfulQuality", "qualityFloor", "verifyOnCacheHit",
  "previewUrlPreFilter", "fragmentFallback", "qualityShortCircuit", "coldStartWarmEnabled",
  "crossPlatformEnabled"];
// v8.11.7：这两个阈值 0 是合法值（0=不设比例/间隔门槛），不能被 <=0 校验吞掉
// v9.9.1：fragmentFallbackMinSec=0 亦合法（关闭全档片段兜底的时长下限）
const ZERO_ALLOWED_KEYS = ["verifyDurRatio", "verifyDurGapSec", "fragmentFallbackMinSec"];
// v30.1：每个参数的合理上下限（防极端值触发上游风控/雪崩）
const PARAM_LIMITS = {
  cacheTtlMs: { max: 7 * 24 * 3600 * 1000 },        // 最大 7 天
  cacheTtlHighQualityMs: { max: 7 * 24 * 3600 * 1000 }, // 高音质缓存上限 7 天
  failCacheNotFoundMs: { max: 24 * 3600 * 1000 },   // 最大 1 天
  failCacheExpiredMs: { max: 3600 * 1000 },         // 最大 1 小时
  breakerThreshold: { max: 20 },                      // 最大 20 次
  breakerCooldownMs: { max: 30 * 60 * 1000 },       // 最大 30 分钟
  rateLimitBackoffMs: { max: 5 * 60 * 1000 },       // 最大 5 分钟
  maxConcurrency: { max: 5 },                          // 最大 5（单源并发，太大触发风控）
  rateWindowMs: { max: 10 * 1000 },                  // 最大 10 秒
  rateWindowMax: { max: 20 },                         // 最大 20 次
  healthCheckIntervalMs: { min: 60 * 1000 },        // 最小 1 分钟（防频繁探测）
  healthCheckJitterRatio: { min: 0, max: 0.5 },        // F06：抖动比例 0~0.5
  healthCheckPauseRetryMs: { min: 1000, max: 5 * 60 * 1000 }, // F06：暂停重试 1s~5min
  probeTierCoreInterval: { min: 1, max: 10 },        // F22：核心源间隔 1~10 轮
  probeTierSecondaryInterval: { min: 1, max: 20 },   // F22：次要源间隔 1~20 轮
  probeConcurrency: { min: 1, max: 8 },              // v8.14 探测并发上限 1~8
  raceBudgetMs: { max: 15 * 1000 },                     // v8.10.3：总预算（死键 raceOverallTimeoutMs 已移除，唯一真相；运行时与 floor 合计钳制 16s）
  raceBudgetFloorMs: { max: 15 * 1000 },            // 末档保底；与总预算合计不得超过 16s，超出部分运行时钳掉
  raceBatchSize: { max: 10 },                         // 每批并发源数
  raceBatchStaggerMs: { max: 2000 },                // 批间错峰
  raceMatchWaitMs: { max: 5 * 1000 },               // 最大 5 秒
  coldStartTimeoutMs: { max: 30 * 1000 },           // 冷启动单源超时
  coldStartProbeTimeoutMs: { max: 60 * 1000 },      // 冷启动探针超时
  coldStartWarmTtlMs: { max: 60 * 60 * 1000 },      // 预热间隔上限 1 小时
  qualityShortCircuitSamples: { max: 20 },          // 档位短路样本门槛
  qualityShortCircuitProbeMs: { max: 24 * 3600 * 1000 }, // 短路放行探路间隔上限 1 天
  qualityShortCircuitUniqueProbeMs: { min: 60 * 1000, max: 24 * 3600 * 1000 }, // 唯一高质源探路 1min~1天
  verifyTimeoutMs: { min: 500, max: 10 * 1000 },    // 验真 Range 超时
  verifyMinOriginalSec: { max: 3600 },              // 原曲短于此不按比例判
  verifyDurRatio: { max: 1 },                       // 真实时长/原曲 比例上限
  verifyDurGapSec: { max: 300 },                    // 绝对差上限
  verifyDurMaxRatio: { min: 1, max: 3 },            // v9.8：过长护栏比例（默认 1.5）
  verifyDurMaxGapSec: { min: 1, max: 1800 },        // v9.8：过长护栏绝对差（默认 180s）
  verifyMinPlausibleSec: { min: 1, max: 600 },      // v9.9.1：无原曲时长时的整曲可信下限（默认 45s）
  verifyRetryTimeoutMs: { min: 500, max: 20 * 1000 }, // v9.9.1：首探无结论后的重试超时（默认 8s）
  fragmentFallbackMinSec: { max: 600 },             // v9.9.1：全档片段兜底时长下限（默认 30s，0=关闭）
  memoryMapMax: { min: 1, max: 20000 },              // 五轮 MEM：记忆表条数上限（默认 2000）
  allFailShortTtlMs: { max: 10 * 60 * 1000 },       // 最大 10 分钟
  playDeadReviveMs: { max: 2 * 3600 * 1000 },       // 最大 2 小时
  crossPlatformGraceMs: { max: 30 * 1000 },         // v8.16.2（R-09）：grace 窗口上限 30s
};
const ALLOWED_ARRAY_KEYS = ["probeSongPool"];
// v10.5.0：凭据热更新（只写不读，日志/返回统一脱敏）。仅限当前 active 的两个凭据源；
// 退役源 key（huibqRequestKey/suyinQQKey）仍可经 __lxSourceConfig 注入，但不开放 config 写。
const ALLOWED_SECRET_KEYS = ["cxzjaWyToken", "yunmgeKwToken"];
const SECRET_VALUE_MAX_LEN = 512;
const SECRET_MASK = "***已设置***";

function sanitizeSecretValue(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text) return "";
  if (text.length > SECRET_VALUE_MAX_LEN) return null;
  if (/[\s\u0000-\u001f\u007f]/.test(text)) return null;
  return text;
}

function publicConfig(userConfig) {
  const { ikunApiKey, lingchuanApiKey, xinghaiDeviceId, cxzjaWyToken, yunmgeKwToken, huibqRequestKey, suyinQQKey, ...safeConfig } = userConfig;
  return {
    ...safeConfig,
    ikunApiKey: ikunApiKey ? "***已设置***" : "",
    lingchuanApiKey: lingchuanApiKey ? "***已设置***" : "",
    xinghaiDeviceId: xinghaiDeviceId ? "***已设置***" : "",
    cxzjaWyToken: cxzjaWyToken ? "***已设置***" : "",
    yunmgeKwToken: yunmgeKwToken ? "***已设置***" : "",
    huibqRequestKey: huibqRequestKey ? "***已设置***" : "",
    suyinQQKey: suyinQQKey ? "***已设置***" : ""
  };
}

function applyConfigUpdate(info, userConfig) {
const updated = {};
for (const [key, value] of Object.entries(info)) {
  if (ALLOWED_SECRET_KEYS.includes(key)) {
    const secret = sanitizeSecretValue(value);
    if (secret === null) continue;
    userConfig[key] = secret;
    // 只回掩码：日志/响应/健康事件永不出现明文，清空时回空串
    updated[key] = secret ? SECRET_MASK : "";
    continue;
  }
  if (ALLOWED_ARRAY_KEYS.includes(key)) {
    const pool = normalizeProbeSongPool(value);
    if (!pool) continue;
    userConfig[key] = pool;
    updated[key] = pool;
    continue;
  }
  if (ALLOWED_BOOL_KEYS.includes(key)) {
    if (typeof value !== "boolean") continue;
    userConfig[key] = value;
    updated[key] = value;
    continue;
  }
  if (!ALLOWED_KEYS.includes(key)) continue;
  if (typeof value !== "number" || !Number.isFinite(value)) continue;  // 五轮 EDGE：NaN 会绕过下面三条比较
  if (value < 0 || (value === 0 && !ZERO_ALLOWED_KEYS.includes(key))) continue;
  // v30.1：上下限校验
  const limits = PARAM_LIMITS[key];
  if (limits) {
    if (limits.min !== undefined && value < limits.min) continue;
    if (limits.max !== undefined && value > limits.max) continue;
  }
  userConfig[key] = value;
  updated[key] = value;
}  return updated;
}

module.exports = {
  ALLOWED_KEYS,
  ALLOWED_BOOL_KEYS,
  ZERO_ALLOWED_KEYS,
  PARAM_LIMITS,
  ALLOWED_ARRAY_KEYS,
  ALLOWED_SECRET_KEYS,
  SECRET_VALUE_MAX_LEN,
  SECRET_MASK,
  sanitizeSecretValue,
  publicConfig,
  applyConfigUpdate,
};
