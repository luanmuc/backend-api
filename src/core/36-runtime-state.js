// ============================================================
// v9.12.0 业务层 · 36-runtime-state（运行期临时状态单一持有处）
// 探测态、半开试探表、片段/交付旁路、限速窗口、冷启动暖机、有界 Map 工具统一放这里，
// 保持对象引用稳定；各原定义模块继续 re-export 兼容。
// ============================================================
const { cfg } = require("./02-config.js");
const { resolveDeadStreak, resolveDeadDeadline } = require("./34-breaker-state.js");

const MEMORY_MAP_MAX = 2000;              // 按歌曲累积表上限（约 500 首 × 4 档）

function boundedMapSet(map, key, value) {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  const max = Math.max(1, Number(cfg('memoryMapMax', MEMORY_MAP_MAX)) || MEMORY_MAP_MAX);
  if (map.size > max) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

const probeState = {
  passCount: {},
  // v6.0：连续通过轮数（不清零的长期连胜，用于探测降频；passCount 到 PROBE_PASS_REQUIRED 会清零，无法承载降频判断）
  passStreak: {},
  failCount: {},
  // v3.0：失效休眠状态——deadCount 连续失败累计；sleeping=true 进入休眠；sleepRound 记录休眠起点轮
  deadCount: {},
  sleeping: {},
  sleepRound: {},
  sleepAt: {}, // v8.14：进入休眠时间，供快照 offAt；醒来/清账时删除
  // v8.14：最近一次逐质量档探测结果，供健康页 matrix / 诊断使用（只存枚举和延迟，不存 URL）
  lastTargets: {},
  // F35：每源最近一次探测开始时间；调度器另存全局下次探测时间
  lastProbeAt: {},
  running: false
};

const playDeadTrialAt = new Map(); // 半开试探：sourceId → 已放行试探的时间（半开只放一个请求/源）
const resolveDeadTrialAt = new Map();

function clearTrialKeys(map, sourceId) {
  map.delete(sourceId);
  for (const k of map.keys()) if (String(k).startsWith(sourceId + "|")) map.delete(k);
}
function clearPlayDeadTrials(sourceId) { clearTrialKeys(playDeadTrialAt, sourceId); }
function clearResolveDeadTrials(sourceId) { clearTrialKeys(resolveDeadTrialAt, sourceId); }
function clearResolveDead(sourceId) {
  resolveDeadStreak.delete(sourceId);
  resolveDeadDeadline.delete(sourceId);
  clearResolveDeadTrials(sourceId);
}

const fragmentUrlMap = new Map();       // `${platform}|${mid}|${quality}` → {url,quality,source,name,ts,dur}
const fragmentSourceMap = new Map();    // `${platform}|${mid}` → { sources:Set<handlerId>, ts }
const FRAGMENT_SOURCE_TTL_MS = 300000;  // 5 分钟
const coldStartWarmAt = new Map();
const previewCooldownMap = new Map();   // `${handlerId}` → 截止时间戳（源级限流冷却）
const deliveryQualityMap = new Map();   // `${handlerId}|${platform}|${mid}|${请求档}` → 实交付音质
const deliveryConfidenceMap = new Map();
const deliveryMetaMap = new Map();
const fragmentHandlerSongsMap = new Map(); // handlerId → { mids:Set, ts }

const inflightCount = new Map();
const reqTimestamps = new Map();
const lastUsedAt = new Map();
const SOURCE_MAX_CONCURRENCY = 2;    // v4.0：单源最大并发数
const RATE_WINDOW_MS = 3000;         // v4.0：滑动窗口限速窗口(3s)
const RATE_WINDOW_MAX = 5;           // v4.0：窗口内最大请求数

module.exports = {
  MEMORY_MAP_MAX,
  boundedMapSet,
  probeState,
  playDeadTrialAt,
  resolveDeadTrialAt,
  clearTrialKeys,
  clearPlayDeadTrials,
  clearResolveDeadTrials,
  clearResolveDead,
  fragmentUrlMap,
  fragmentSourceMap,
  FRAGMENT_SOURCE_TTL_MS,
  coldStartWarmAt,
  previewCooldownMap,
  deliveryQualityMap,
  deliveryConfidenceMap,
  deliveryMetaMap,
  fragmentHandlerSongsMap,
  inflightCount,
  reqTimestamps,
  lastUsedAt,
  SOURCE_MAX_CONCURRENCY,
  RATE_WINDOW_MS,
  RATE_WINDOW_MAX,
};
