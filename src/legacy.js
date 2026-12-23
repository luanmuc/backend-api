/*!

 * @name 豆包定制[聚合音源]
 * @description v10.4.0 凭据治理与生命周期收口（2026-12-23）：公开 bundle 移除 4 个硬编码 token/key（改由 __lxSourceConfig 注入并脱敏），cxzjaWy/yunmgeKw 默认关闭、缺凭据报 CONFIG_ERROR；退役 suyin163/huibq/juheTx/ikun 与 suyinQQ/suyinMigu；共享网段/主机关联源进入健康快照与巡检，active 冻结名单与 probation≥7 天写入自动化断言；契约 19 登记 / 19 上链 / 0 观察，默认开启 17。
 * @version 10.4.0 凭据治理与生命周期收口
 * @author 豆包定制
 * @contribution 基线同v11.11(2026-10-15实测)；v11.12为代码加固(防错歌/https/熔断分类/探测一致性/清理)；v11.13(2026-10-28)：D11日志防御——vm无console沙箱验证通过(修复前加载抛TypeError复现)，真机装包待验证；v12.0(2026-10-28)：星海后端kw高音质——E10实测(128k/320k/flac/flac24bit四档code200、URL均Range 206、魔数正确、码率吻合、ID3歌名对应songmid)，解除仅128k限制并接入kw链双源，URL http→https升级(实测https 206可播)；v12.1-v13.4(2026-10-28)：失败缓存差异化+探测收敛+决策日志+updateAlert+自动化测试CI+端点巡检+音质表收敛+配置化，走验证链L0-L1(L2按需)
 */

// ============================================================
// v9.12.0 入口装配（纯装配层）
// 规则：依赖默认由各 core 模块直接 require；仅 19-dispatch ↔ 22-chain 的 2 个双向点
// 保留 bindDep 注入（admit / computeEligibility）。14 个 action 路由见 core/42-action-router，
// sourceConfig 组装见 core/41-source-config；本文件只负责导入、契约自检、注册宿主回调与导出测试面。
// ============================================================
const { SOURCE_TOGGLES, userEnabled, autoOff, autoOffReason, autoOffAt, isUserEnabled, effectiveEnabled, runtimeToggles, manualOff, manualOffAt } = require("./core/35-source-switch.js");
const { breakerMap, playDeadStreak, playDeadQuality, playDeadDeadline, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt, qualityShortCircuitKey, getBreaker, forceQualityProbe } = require("./core/34-breaker-state.js");
const { CROSS_FALLBACK_CACHE_TTL_MS, crossFallbackCache, getCrossFallbackCached, setCrossFallbackCached, deleteCrossFallbackCached, clearCrossFallbackCachedBySource } = require("./core/33-cross-cache.js");
const { PROVIDER_LIFECYCLE } = require("./core/11-provider-meta.js");
const { bindDep } = require("./core/06-binding.js");
const { normalizeProbeSongPool, USER_CONFIG, cfg } = require("./core/02-config.js");
const { publicConfig, applyConfigUpdate } = require("./core/40-config-admin.js");
const { originalDurationSec, durationHints, verifyDelivery, qualityConfidenceOf, qualityFromDelivery, probeAudioDelivery, probeByHeaders } = require("./core/15-verify.js");
const { nextHealthCheckDelay, QUALITY_FIRST, buildQualityChain } = require("./core/16-chain-misc.js");
const { SOURCE_HANDLERS, provider, wyOuterGetUrl, helloworldKwGetUrl, changqingGetUrl, huibqGetUrl, qingliangTxGetUrl, providerQualitys, assertDeliverableUrl, isAudioPlayable, resolveColdStartTimeout, isHuibqFailMsg, trialMarkOf } = require("./core/25-handlers.js");
const { toggleSource, clearSourceLedger, clearCrossFallbackCache, clearResolveDead, clearPlayDeadTrials, probeState, clearResolveDeadTrials, playDeadTrialAt, resolveDeadTrialAt } = require("./core/27-sources-admin.js");
const { exportHealthState, HEALTH_QUALITIES, HEALTH_QUALITY_NUMBER_FIELDS, HEALTH_STATES, HEALTH_STATE_SOURCE_VERSION } = require("./core/28-health-export.js");
const { suyinKuwoSearch, setDurationHint, boundedMapSet, MEMORY_MAP_MAX } = require("./core/29-search.js");
const { fallbackRace, wrapExecute, raceFirst, throttleCheck, inflightCount, reqTimestamps, lastUsedAt, validateUrl, recordSuccess, noteQualityDowngrade, applyAdmission, SOURCE_MAX_CONCURRENCY, RATE_WINDOW_MS, RATE_WINDOW_MAX, recordRateLimit, recordFailure, recordBusinessFail, rememberFragmentSource, bumpPlayDead, bumpResolveDead, fragmentHandlerSongsMap } = require("./core/19-dispatch.js");
const { resolveCrossPlatformCandidate, crossSearchPlatform, pickCrossCandidate, scoreCrossCandidate, crossVariantCompatible, crossVariantWords } = require("./core/21-cross-search.js");
const { tryCrossPlatformFallback, CROSS_PLATFORM_ORDER, buildCrossTargetInfo, getUrlWithFallback, actualDeliveryPlatform, finalizeDelivery, resolveBudgetBounds, buildSourceChain, computeEligibility, noteQualityCeiling, fragmentUrlMap, admit, coldStartWarmAt, fragmentSourceMap, FRAGMENT_SOURCE_TTL_MS, isResolveDead, isPlayDead, BREAKER_COOLDOWN_MS, canExecute, isQualityHopeless, previewCooldownMap, deliveryQualityMap, admissionLedger, PLAY_DEAD_STREAK, qualityLedger } = require("./core/22-chain.js");
const { kuwoOfficialGetUrl, kuwoOfficialSearch } = require("./core/24-kuwo-official.js");
const { ERROR_CODES } = require("./core/02-error-codes.js");
const { createCancelToken, canceledError, throwIfCanceled, raceWithCancel } = require("./core/04-cancel.js");
const { ADMISSION_POLICY, normalizeErrCode, crossFallbackPolicy } = require("./core/05-verdict.js");
const { validateProviderContracts, probeEngineCapabilities, KNOWN_COVERAGE_GAPS } = require("./core/12-provider-contract.js");
const { suyinMiguGetUrl, buildSearchKeywords } = require("./core/30-suyin-extra.js");
const { suyinQQGetUrl, getQQSongId } = require("./core/31-suyin-qq.js");
const { suyin163GetUrl } = require("./core/32-suyin163.js");
const { INFLIGHT_URL_MAX, buildInflightKey, sourceConfig } = require("./core/10-vendors.js");
const { getLyricForPlatform, httpGet, getPicForPlatform } = require("./core/14-lyric.js");
const { startHealthCheck, probeSchedule, hasActiveWork, runHealthCheck, inflightUrl, buildProbeConfig, tierShouldProbe, probeSingleSource, applyProbeResult, getHealthSnapshot, healthHistory, HEALTH_HISTORY_MAX, computeHealthScore, computeQualityHealthScore } = require("./core/17-health-check.js");
const { restoreHealthState, checkHealthForbiddenKeys, isAcceptedSourceVersion } = require("./core/18-health-persist.js");
const { HEALTH_EVENT_FIELDS, assertEventFieldPolicy, clipText, recordHealthEvent, getHealthEventFieldAudit, getHealthEvents, attachHealthTrace, getHealthEventSeq } = require("./core/03-events.js");
const { LOG_DEBUG, logInfo, logDebug } = require("./core/01-log.js");
const { httpRequest, RETRY_TIMES, getMobileUserAgent, successCache, setCachedUrl, clearCachedUrlsBySource, getFailCachedEntry, setFailCached, buildCacheKey, failCache } = require("./core/07-net.js");
const { isFaultDomainOpen, getFaultDomainOpenUntil, recordFaultDomainFailure, recordFaultDomainSuccess, getFaultDomainSnapshot, resetFaultDomains } = require("./core/38-fault-domain.js");
const { mediaEnvelopeErrorCode, sniffAudioBytes, kindOf, toBytes } = require("./core/08-media.js");
const { titleMatch, normalizeKeyword, QUALITY_TO_X, QUALITY_PRIORITY, PLATFORM_QUALITIES, getQualityCeiling, getQualityCeilingBySource, qualityCeilingBySourceMap, classifyQualityFailureCode, qualityCeilingMap } = require("./core/09-match.js");
const { suyinKuwoGetUrl, skipReason, sortChainByHealth, getUrlWithCrossPlatformFallback } = require("./core/13-chain-helpers.js");
const { sourceConfig: SOURCE_CONFIG } = require("./core/41-source-config.js");
const { handleRequest } = require("./core/42-action-router.js");

const { EVENT_NAMES, request, on, send, utils, env, version } = globalThis.lx;

// 仅保留仍存在反向依赖环的 2 个注入名（dep() 调用 4 处，全部在 19-dispatch）
bindDep('admit', admit);
bindDep('computeEligibility', computeEligibility);

// v8.13：Provider Contract 在加载时校验——契约不合法直接拒绝加载，不允许带病启动。
const PROVIDER_CONTRACT = validateProviderContracts();
// R83：引擎能力自检（10ms 级）。只写日志，不进健康快照/digest：
// 快照按源 id 迭代、digest 有 1:1 schema 校验，塞顶层字段会破坏 App 面板与 telemetry 契约。
// 用途：wrapper-android 升级后若引入新的 Proxy/invariant，启动日志第一时间能看到。
const ENGINE_CAPABILITIES = probeEngineCapabilities();
logInfo(`[引擎能力] ${JSON.stringify(ENGINE_CAPABILITIES)}`);


on(EVENT_NAMES.request, handleRequest);

send(EVENT_NAMES.inited, {
  status: true,
  openDevTools: false,
  // P2：显式声明桥媒体信封能力；App 只对该脚本的二进制请求启用 base64 信封
  mediaEnvelope: 2,
  sources: SOURCE_CONFIG
});

// v4.0.1：发版通知（updateAlert）已停用——每次加载/导入都弹更新提示过于打扰，
// 用户选择关闭（App 端「允许显示更新弹窗」勾选与否都不再弹；版本信息看 logInfo/Release）
//
// v9.1.2：下面这行**必须**保留字面量版本号 —— `scripts/self-check.js:38-47` 用
// `/豆包定制聚合音源\s+v(\S+)/` 取第一个匹配并与 @version 比对，App 内置升级正则同理。
// 因此：①不能改成模板变量；②本注释也不要写出被该正则命中的完整串（否则注释先于 logInfo
// 被匹配到，会报「版本串不同步」）。升版本时这里和 `src/00-header.js` 的 @version 一起改。
logInfo(`豆包定制聚合音源 v10.4.0 已加载（19 登记 / 19 上链 / 0 观察，默认开启 17；cxzjaWy/yunmgeKw 需配置注入 token 后手动开启）；Provider Contract + 生命周期治理 + 真取消；单文件构建），上报 ${Object.keys(SOURCE_CONFIG).length} 个音源（历史版本见 docs/CHANGELOG.md）`);

// 启动健康探测（全自动自愈）
startHealthCheck();

// v3.0：测试导出块——宿主动态执行无 module，自动跳过；冒烟测试 require 后可断言纯函数
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    computeHealthScore,
    // v4.0：UA 池轮换（供测试/巡检验证轮换生效）
    getMobileUserAgent,
    sortChainByHealth,
    buildSourceChain,
    getUrlWithFallback,
    getBreaker,
    recordSuccess,
    recordFailure,
    recordRateLimit, // v8.14（F41）：按档限流审计需要直接驱动 429 记账
    recordBusinessFail, // v8.10.2：导出供测试断言半开收口
    ERROR_CODES,
    QUALITY_PRIORITY,
    // v3.0：探测巡检增强（分级轮次 + 休眠复活 + 配置构建）
    tierShouldProbe,
    applyProbeResult,
    buildProbeConfig, // v6.0：导出供测试断言探测清单过滤（关闭源不探测/自愈闭环保留）
    SOURCE_HANDLERS, // v8.8：导出供测试断言源标签（batch/coldStart）
    PROVIDER_CONTRACT,
    PROVIDER_LIFECYCLE,
    KNOWN_COVERAGE_GAPS,
    validateProviderContracts,
    probeState,
    probeSchedule,
    runtimeToggles,
    SOURCE_TOGGLES, // v8.6：导出供测试/巡检断言各源默认开关状态（A 方案默认开启源必须可见）
    // v3.0：健康统计快照（App 健康面板/巡检消费）
    getHealthSnapshot,
    // P3：宿主持久化协议（只含健康元数据，不含 URL/歌名）
    exportHealthState,
    restoreHealthState
  };
  // 测试钩子（非枚举）：压测需要验证「纯判据」语义（如音质短路到期放行、
  // 单源探针超时），而端到端外呼层会被冷却/摘除/失败缓存多层叠加干扰（实测无法隔离）。
  // 非枚举可避免影响导出面断言；不暴露任何写能力给外部调用方。
  Object.defineProperty(module.exports, "__debug", {
    value: Object.freeze({
      isQualityHopeless,
      sortChainByHealth,
      computeQualityHealthScore,
      canExecute,
      qualitySkipProbeAt,
      // v8.15（P0/P1）：策略单测钩子（只读 + 直接驱动纯策略，不参与生产调用）
      noteQualityCeiling,
      getQualityCeiling,
      qualityCeilingMap,
      // v9.1.6（K03）：源级备档与链构建（供 K03 回归断言直接驱动）
      getQualityCeilingBySource,
      qualityCeilingBySourceMap,
      buildSourceChain,
      classifyQualityFailureCode,
      forceQualityProbe,
      createCancelToken,
      canceledError,
      raceWithCancel,
      httpRequest,
      raceFirst,
      resolveBudgetBounds,
      resolveColdStartTimeout,
      wrapExecute,
      throwIfCanceled,
      probeSingleSource,
      sniffAudioBytes,
      qualityFromDelivery,
      qualityConfidenceOf,
      // L4：L0 形态归一 + 单一判定（纯函数，供 r-admission 断言）
      toBytes,
      kindOf,
      mediaEnvelopeErrorCode,
      // L4 裁决层：唯一裁决入口 + 读侧查询 + 清账；probe 供桥模拟直接驱动
      admit,
      computeEligibility,
      previewCooldownMap, // Batch 3：只读审计用
      skipReason,
      clearSourceLedger,
      probeAudioDelivery,
      probeByHeaders,
      verifyDelivery,      // K14：medium 尺寸比分支需要直接驱动
      successCache,        // P3：断言恢复不写缓存
      crossFallbackCache,
      crossPlatformOrder: CROSS_PLATFORM_ORDER,
      crossSearchPlatform,
      buildCrossTargetInfo,
      applyAdmission,      // K14：reducer 的 PASS/记账分支
      getHealthSnapshot,   // F42：取链/播放摘除分层断言
      trialMarkOf,
      // v10.0.0：故障域 / 跨平台统一交付 / K32 播放反馈闭环测试钩子
      handleRequest,
      finalizeDelivery,
      actualDeliveryPlatform,
      isFaultDomainOpen,
      getFaultDomainOpenUntil,
      recordFaultDomainFailure,
      recordFaultDomainSuccess,
      getFaultDomainSnapshot,
      resetFaultDomains,
      clearCachedUrlsBySource,
      clearCrossFallbackCachedBySource,
      HEALTH_EVENT_FIELDS,        // S5b：策略校验需要能注入漂移的白名单
      assertEventFieldPolicy,     // S5b：白名单漂移必须加载即炸
      getHealthEventFieldAudit,   // S5b：未知/隐私字段计数（只读快照）
      qingliangTxGetUrl,   // A3d：试听标记必须有真实生产者，防「没人会置的开关」
      ADMISSION_POLICY,
      admissionLedger,
      suyinKuwoSearch,   // 供测试验证 D-31
      // v8.11.2（覆盖率补测）：健康巡检主流程 L572-626 整段此前零覆盖——runHealthCheck 未导出，
      // 只能从定时器间接触发（初始延迟 60s），测试无法稳定驱动。此处只读导出（healthHistory 返回副本）。
      runHealthCheck,
      nextHealthCheckDelay,   // F21：jitter 边界（可注入 rand 做确定性断言）
      hasActiveWork,          // F21：播放中暂停判定
      inflightCount,          // F21：断言构造“有播放流量”
      get inflightUrl() { return inflightUrl; },
      recordHealthEvent,   // 2.4 压测：注入事件验证容量/白名单（只读 action 不暴露写口）
      getHealthEvents,
      get healthHistory() { return healthHistory.slice(); },
      normalizeProbeSongPool,
      get probeSongPool() { return USER_CONFIG.probeSongPool.slice(); },
      suyinKuwoGetUrl,   // 供测试验证 D-31 端到端：兜底档日志是否落
      setCachedUrl,      // 供测试构造脏缓存（复现"槽位是 flac、内容是 128k"的历史条目）
      buildCacheKey,
      breakerMap,
      recordRateLimit,   // D-04 回归：半开态遇 429 必须收口回 open（否则永久卡死）
      playDeadStreak,
      playDeadQuality,
      resolveDeadStreak,
      isPlayDead,
      isResolveDead,
      bumpResolveDead,
      bumpPlayDead,   // v8.16.4：按档位归因回归（RF21）
      toggleSource,
      get playDeadDeadline() { return playDeadDeadline; },
      qualityShortCircuitKey,
      buildQualityChain,          // N3（F12）：降档链构造，只读
      runtimeToggles,             // v8.11.5 收尾：断言内临时开/关源（用完还原）
      fallbackRace,               // D-08：单链分支硬上限回归（可传入只含 1 个源的自造链）
      cfg,                        // D-05/D-06：配置白名单与布尔键 `??` 语义（只读求值，不改值）
      setFailCached,              // N4（F10）：构造失败缓存条目
      getFailCachedEntry,         // N4（F10）：读取时按 TTL 判过期
      get failCache() { return failCache; },   // N4：只用于把 ts 往前挪，模拟 5 分钟流逝
      // v8.16.2：通读修复的只读/直调钩子
      noteQualityDowngrade,       // R-02：质量档降级样本入账（纯策略，供断言短路生效）
      isAudioPlayable,            // R-12⑦：206 也必须核对 content-type
      tryCrossPlatformFallback,   // R-09：跨平台可取消（传入 token 断言 settle 后不再打上游）
      crossFallbackPolicy,        // R-10：兜底结构化判据（纯函数，断言文案不再决定行为）
      durationHints,              // R-12②：子源时长旁路回填（断言不再写调用方对象）
      setDurationHint,
    }),
    enumerable: false,
  });
}
