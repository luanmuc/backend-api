// ============================================================
// v9.10.0 业务层 · 17-health-snapshot（健康快照：逐源资格 + 平台聚合 + 覆盖缺口）
// 从 17-health-check 按职责拆出：只读装配 App/巡检消费的快照，不参与探测调度。
// ============================================================
const { PLATFORM_QUALITIES } = require("./09-match.js");
const { successCache, failCache } = require("./07-net.js");
const { qualityCeilingMap } = require("./09-match.js");
const { cfg } = require("./02-config.js");
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const { effectiveEnabled, isUserEnabled, autoOff, autoOffReason, autoOffAt } = require("./35-source-switch.js");
const { probeState, coldStartWarmAt, lastUsedAt, fragmentUrlMap, fragmentSourceMap, deliveryQualityMap, fragmentHandlerSongsMap, MEMORY_MAP_MAX } = require("./36-runtime-state.js");
const { getBreaker } = require("./34-breaker-state.js");
const { isPlayDead, isResolveDead, isQualityHopeless } = require("./23-chain-state.js");
const { computeEligibility, buildSourceChain } = require("./22-chain.js");
const { KNOWN_COVERAGE_GAPS } = require("./12-provider-contract.js");
const { probeSchedule, PROBE_WAKE_EVERY_ROUND, qualityLastProbeAt, getSourceStats, computeHealthScore, getHealthOffState, peekThrottle } = require("./17-health-score.js");

function getHealthSnapshot() {
  const snapshot = {};
  for (const id of Object.keys(SOURCE_HANDLERS)) {
    const h = SOURCE_HANDLERS[id];
    const stats = getSourceStats(id);
    const score = computeHealthScore(id);
    // 方案 6.2 I1：快照必须给只读裁决，链/跳过/执行门/面板不再各自解释状态。
    // v8.16.2（R-04）：快照必须与链同源——旧实现用 runtime:false，computeEligibility 直接提前
    // return eligible=true，把熔断/限流/半开/预览冷却/档位短路全部跳过；同一份快照里
    // _platformSummary 却由 buildSourceChain(runtime:true) 算出，两口径互相打脸（App 面板显示
    // 「可用」而实际一次都不发请求）。改为 runtime:true + peekRuntime:true：只读运行态，不推进
    // open→half-open、不消费半开 trial。
    const gatePlatforms = (h.platforms || []).filter(p => h.chain && h.chain[p] != null);
    const gatePlatform = gatePlatforms[0] || (h.platforms || [])[0] || null;
    const gate = computeEligibility(id, gatePlatform, "128k", { runtime: true, peekRuntime: true, consumePlayDeadTrial: false, setProbe: false }); // R77（R76-P2-01）：快照只读，不得布防短路探路
    // R-12④：多平台源只测首个有链平台 → 逐平台只读资格另发一份，面板不再把「kw 可用」当成全平台可用。
    const platformEligibility = {};
    for (const p of gatePlatforms) {
      const pe = p === gatePlatform ? gate : computeEligibility(id, p, "128k", { runtime: true, peekRuntime: true, consumePlayDeadTrial: false, setProbe: false });
      platformEligibility[p] = { eligible: pe.eligible, reason: pe.reason, code: pe.code };
    }
    const offState = getHealthOffState(id, h);
    snapshot[id] = {
      name: h.name,
      maxQuality: h.maxQuality,
      lifecycle: h.lifecycle,
      upstreamGroup: h.upstreamGroup,
      // v10.4.0：共享网段/主机关联源（来自清单生成的 sharedInfrastructure 快照；无共享则为空数组）
      sharedInfrastructure: Array.isArray(h.sharedInfrastructure) ? h.sharedInfrastructure : [],
      auth: h.auth,
      reviewAt: h.reviewAt,
      platforms: h.platforms,
      enabled: effectiveEnabled(id),
      // v8.14：开关权威拆分。App 必须能区分“用户关闭 / 系统自动关闭 / 休眠 / 默认关闭”，
      // 不能再只拿 enabled=false 猜原因。
      userEnabled: isUserEnabled(id),
      autoOff: !!autoOff[id],
      offReason: offState.offReason,
      offAt: offState.offAt,
      // 方案 6.2 I1：allowed/reason/code/until 与 computeEligibility 同源，只读不写状态。
      eligible: gate.eligible,
      eligibilityReason: gate.reason,
      eligibilityCode: gate.code,
      eligibilityUntilMs: gate.untilMs,
      // R-12④：多平台源的逐平台只读资格（键=该源真正有链的平台）
      platformEligibility,
      autoOffReason: autoOffReason[id] || null,
      autoOffAt: autoOffAt[id] || 0,
      probeTargets: ((probeState.lastTargets && probeState.lastTargets[id]) || []).map(t => ({ ...t, at: Number(probeState.lastProbeAt[id] || 0) })),
      // F35：最近一次探测、下次探测时间与 ETA；没有调度时均为 0，UI 不编造时间。
      lastProbe: Number((probeState.lastProbeAt && probeState.lastProbeAt[id]) || 0),
      nextProbe: Number(probeSchedule.nextAt || 0),
      probeEtaMs: probeSchedule.nextAt ? Math.max(0, probeSchedule.nextAt - Date.now()) : 0,
      // F45/F46：本地限速/冷启动只读可见，不参与 eligible，更不触发自动关闭。
      localThrottle: peekThrottle(id),
      coldStart: h.coldStart ? (() => {
        const warmAt = Number(coldStartWarmAt.get(id) || 0);
        const warmUntil = warmAt ? warmAt + cfg("coldStartWarmTtlMs", 300000) : 0;
        return { active: warmAt > 0 && Date.now() < warmUntil, reason: "COLD_START", warmUntil };
      })() : null,
      successRate: stats.successRate,
      avgTime: stats.avgTime,
      state: stats.state,
      // v6.0：真实播放请求最后使用时间戳（App 五级分区'使用中'判定；0=从未用过）
      lastUsedAt: lastUsedAt.get(id) || 0,
      // v4.0：样本计数（App 显示采样数；无样本的 successRate/avgTime 为 null → 显示"-"）
      reqCount: stats.reqCount,
      probeCount: stats.probeCount,
      // v4.0：休眠状态（连续失败轮休眠，每 PROBE_WAKE_EVERY_ROUND 轮复活试探；App 显示"休眠中"）
      sleeping: !!probeState.sleeping[id],
      wakeEtaMs: (() => {
        if (!probeState.sleeping[id]) return 0;
        const since = probeState.sleepRound[id] || 0;
        const round = globalThis.__probeRound || 0;
        const remain = Math.max(0, PROBE_WAKE_EVERY_ROUND - (round - since));
        return remain * cfg("healthCheckIntervalMs", 600000);
      })(),
      // v4.0：版权/业务失败计数（无版权歌等；App 面板可在后续版本展示）
      copyrightFail: stats.copyrightFail,
      // v4.0：按音质分档统计（面板后续版本可消费）
      byQuality: Object.fromEntries(Object.entries(stats.byQuality || {}).map(([q, v]) => [q, Object.assign({}, v, { lastProbeAt: Number(qualityLastProbeAt.get(`${id}|${q}`) || 0) })])),
      // v8.14（F43）：质量档短路必须可见，不再只存在于链构建内部判断
      // R-12④：用与 gate 同一平台（旧实现固定 platforms[0]，多平台源测的平台与 gate 不是同一个）
      qualityShortCircuit: Object.fromEntries(["128k", "320k", "flac", "flac24bit"].map(q => [q, isQualityHopeless(id, q, gatePlatform, { setProbe: false })])),
      // v7.0：播放实时摘除状态（连续播放失败被摘除；App 可显示"已摘除"）
      playDead: isPlayDead(id),
      resolveDead: isResolveDead(id),
      // v4.0：限流状态（被限=连续429，App 显示"被限"而非"熔断"）
      rateLimited: !!getBreaker(id).rateLimited,
      rateLimitCount: getBreaker(id).rateLimitCount || 0,
      // 第五轮审计：面板"限流中"必须能亮。rateLimited（连续 3 次被上游真拒）在串行使用中不可达——
      // 第一次 429 就把 rateLimitUntil 推后 30s，后续请求被 canExecute 本地拦下、不构成新证据。
      // 所以另给"当前是否处于退避期"的派生值供面板用，与"已被风控"这个强标记分开：
      // rateLimitActive=true 表示"现在这个源不参与竞速"，rateLimited=true 表示"历史上被拒多次"。
      rateLimitUntil: getBreaker(id).rateLimitUntil || 0,
      rateLimitActive: (getBreaker(id).rateLimitUntil || 0) > Date.now(),
      // v6.0：最近成功交付音质（音质协商链降档后诊断用）
      lastQuality: getBreaker(id).lastQuality || null,
      // v7.0：健康分输出改 10 分制（0~10，一位小数）——内部评分仍为 0~1（排序/熔断逻辑不变），
      // 仅快照输出 ×10 换算，配合 App 健康面板直观显示；负分保留（异常源 App 标红）
      healthScore: Number((score.score * 10).toFixed(1))
    };
  }
  // v8.0：平台级降级聚合（按平台分组子源，判断某平台全部启用子源是否失效）
  // v8.10.3：平台分组不再手写——旧实现漏了"链构建会对所有非 kw 平台追加 suyinKuwo"这一事实
  // （wy/tx/mg/kg 的分组清单都没列它），导致这些平台只剩 suyinKuwo 活着时被判"无活跃源/全挂"。
  // 现改为按各音质把 buildSourceChain 的结果取并集：分组与竞速链永远一致，不会再漂移。
  const PLATFORM_GROUPS = {};
  const eligibleByPlatform = {};
  for (const p of Object.keys(PLATFORM_QUALITIES)) {
    const all = new Set();
    const eligible = new Set();
    for (const q of ["128k", "320k", "flac", "flac24bit"]) {
      for (const h of buildSourceChain(p, q, null, { setProbe: false })) eligible.add(h.id); // R77（R76-P2-01）：快照只读
    }
    for (const id of Object.keys(SOURCE_HANDLERS)) if (SOURCE_HANDLERS[id] && (SOURCE_HANDLERS[id].platforms || []).includes(p)) all.add(id);
    PLATFORM_GROUPS[p] = [...all];
    eligibleByPlatform[p] = eligible;
  }
  const platformSummary = {};
  const healthyPlatforms = [];
  for (const [platform, sourceIds] of Object.entries(PLATFORM_GROUPS)) {
    // F17/F68：先看用户启用，再按 eligibility 聚合；open/half/playDead/sleeping/短路源不得算 active。
    const enabledSources = sourceIds.filter(id => snapshot[id] && snapshot[id].enabled);
    if (!enabledSources.length) {
      platformSummary[platform] = { degraded: false, reason: "no_active_sources", activeCount: 0, eligibleCount: 0, deadCount: 0, offCount: sourceIds.length, blockedCount: 0, degradedCount: 0 };
      continue;
    }
    const eligible = eligibleByPlatform[platform] || new Set();
    const eligibleSources = enabledSources.filter(id => eligible.has(id));
    const blockedCount = enabledSources.length - eligibleSources.length;
    const offCount = sourceIds.length - enabledSources.length;
    // F17：degraded 只算“仍 eligible 但分数 <3”的源；blocked 是已被资格门拦下的源，二者不再混为 dead。
    const degradedCount = eligibleSources.filter(id => (snapshot[id].healthScore || 0) < 3).length;
    const deadCount = blockedCount;
    const allDead = eligibleSources.length === 0;
    const avgScore = eligibleSources.length
      ? eligibleSources.reduce((sum, id) => sum + (snapshot[id].healthScore || 0), 0) / eligibleSources.length
      : 0;
    platformSummary[platform] = {
      degraded: allDead,
      reason: allDead ? "no_eligible_sources" : null,
      activeCount: eligibleSources.length,
      eligibleCount: eligibleSources.length,
      deadCount,
      offCount,
      blockedCount,
      degradedCount,
      totalCount: sourceIds.length,
      avgScore: Math.round(avgScore * 10) / 10,
    };
    if (!allDead) healthyPlatforms.push({ platform, avgScore });
  }
  // v8.13：单源平台风险必须随健康快照显式下发；面板不得把 mg/kg 单源显示成“健康”。
  snapshot._coverageGaps = KNOWN_COVERAGE_GAPS.map(g => Object.assign({}, g));
  snapshot._platformRisk = {};
  for (const g of KNOWN_COVERAGE_GAPS) {
    snapshot._platformRisk[g.platform] = { risk: g.risk, reason: g.reason, reviewAt: g.reviewAt || null };
  }
  snapshot._platformSummary = platformSummary;
  // v30.1：兜底平台选健康分最高的（不再是第一个）
  healthyPlatforms.sort((a, b) => b.avgScore - a.avgScore);
  snapshot._fallbackPlatform = healthyPlatforms[0]?.platform || null;
  // 五轮 MEM：缓存/记忆表的条目数（长跑内存占用的唯一可观测口径，供巡检与断言读取）
  snapshot._memory = {
    successCache: successCache.size(),
    failCache: failCache.size(),
    deliveryQuality: deliveryQualityMap.size,
    fragmentSource: fragmentSourceMap.size,
    qualityCeiling: qualityCeilingMap.size,
    fragmentUrl: fragmentUrlMap.size,
    handlerSongs: [...fragmentHandlerSongsMap.values()].reduce((n, e) => n + (e && e.mids ? e.mids.size : 0), 0),
    limit: Math.max(1, Number(cfg('memoryMapMax', MEMORY_MAP_MAX)) || MEMORY_MAP_MAX)
  };
  return snapshot;
}

module.exports = { getHealthSnapshot };
