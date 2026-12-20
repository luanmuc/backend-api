// ============================================================
// v9.0 业务层 · 17-health-check（健康巡检（调度/探活/结果应用/历史））
// v9.12.0：依赖已显式化（直接 import canonical 模块）；不再通过 dep(name)/legacy 注入
// ============================================================
const { PROVIDER_LIFECYCLE } = require("./11-provider-meta.js");
const { HEALTH_CHECK_INTERVAL_MS, nextHealthCheckDelay } = require("./16-chain-misc.js");
const { PLATFORM_QUALITIES } = require("./09-match.js");
const { httpRequest, getMobileUserAgent, upgradeToHttps, successCache, failCache } = require("./07-net.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { USER_CONFIG } = require("./02-config.js");
const { logInfo, logDebug } = require("./01-log.js");
const { qualityCeilingMap } = require("./09-match.js");
const { cfg } = require("./02-config.js");
const { recordHealthEvent } = require("./03-events.js");
const { logWarn } = require("./01-log.js");
const { extractErrorCode } = require("./05-verdict.js");
const { verifyDelivery } = require("./15-verify.js");
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const { userEnabled, isUserEnabled, effectiveEnabled, autoOff, autoOffReason, autoOffAt, manualOff } = require("./35-source-switch.js");
const { probeState, inflightCount } = require("./36-runtime-state.js");
const { getBreaker } = require("./34-breaker-state.js");
const { qualityLedger } = require("./23-chain-state.js");
const { isAudioPlayable } = require("./08-media.js");
const {
  probeSchedule,
  PROBE_WAKE_EVERY_ROUND,
  qualityLastProbeAt,
  getSourceStats,
  computeHealthScore,
  computeQualityHealthScore,
  getHealthOffState,
  peekThrottle,
  HEALTH_PRIOR_K,
  HEALTH_TIME_PENALTY,
  HEALTH_STREAK_STEP,
  HEALTH_STREAK_CAP,
  sortChainByHealth,
} = require("./17-health-score.js");
const { getHealthSnapshot } = require("./17-health-snapshot.js");

function startHealthCheck() {
  const schedule = (delay) => {
    // F35：先记下次探测时间，快照/UI 才能给 ETA；真正触发时清空为 0。
    probeSchedule.nextAt = Date.now() + delay;
    return setTimeout(async () => {
    probeSchedule.nextAt = 0;
    probeSchedule.lastStartedAt = Date.now();
    if (hasActiveWork()) {
      const retry = Math.max(1000, Number(cfg('healthCheckPauseRetryMs', 60000)) || 60000);
      logDebug(`[健康探测] 检测到播放/取链流量，暂停本轮，${Math.round(retry / 1000)}s 后重试`);
      schedule(retry);
      return;
    }
    try { await runHealthCheck(); } catch (e) { logWarn(`健康探测异常: ${e.message}`); }
    schedule(nextHealthCheckDelay(cfg('healthCheckIntervalMs', HEALTH_CHECK_INTERVAL_MS)));
    }, delay);
  };
  schedule(HEALTH_CHECK_INITIAL_DELAY_MS);
}


function hasActiveWork() {
  let active = inflightUrl.size;
  for (const n of inflightCount.values()) active += Number(n) || 0;
  return active > 0;
}

async function runHealthCheck(saveHistory = true) {
  if (probeState.running) return;
  probeState.running = true;
  try {  // v6.0：try/finally——构建配置等任何异常都不会把 running 锁死（否则探测链永久停摆）
  // v1.0：轮次先递增再构建配置，确保探测歌曲池轮换从首轮生效
  const round = (globalThis.__probeRound = (globalThis.__probeRound || 0) + 1);
  const probeConfig = buildProbeConfig();
  // v3.0：分级探测——核心源每轮，次要源每 PROBE_TIER_SECONDARY_INTERVAL 轮一探
  const ids = Object.keys(probeConfig).filter(id => tierShouldProbe(round, probeConfig[id].tier || "core", id));
  logInfo(`健康探测: 开始第${round}轮，共${ids.length}个源(核心每轮/次要${PROBE_TIER_SECONDARY_INTERVAL}轮一探)`);
  // v8.14：探测限并发，避免一轮把上游打出 429 再被判失败（探测 traffic 不得扰动被测系统）。
  const concurrency = Math.max(1, Math.min(8, Number(cfg('probeConcurrency', 3)) || 3));
  const queue = ids.slice();
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const id = queue.shift();
      if (!id) break;
      const result = await probeSingleSource(id, probeConfig[id]);
      applyProbeResult(id, result.usable, result);
    }
  });
  await Promise.all(workers);
  const active = Object.keys(userEnabled).filter(effectiveEnabled);
  logInfo(`健康探测: 本轮完成，当前自动启用: ${active.join(", ")}`);
  // v8.0：记录历史快照（用于趋势图）——v30.1：手动探测不存历史，避免污染趋势
  if (saveHistory) {
    const snap = getHealthSnapshot();
    const historyEntry = {
      timestamp: Date.now(),
      sources: {}
    };
    for (const [id, item] of Object.entries(snap)) {
      if (id.startsWith('_')) continue; // 跳过平台聚合等特殊字段
      // v30.1：只存趋势图需要的字段（score + successRate），去掉多余的 name/enabled
      historyEntry.sources[id] = {
        score: item.healthScore,
        successRate: item.successRate
      };
    }
    healthHistory.push(historyEntry);
    if (healthHistory.length > HEALTH_HISTORY_MAX) healthHistory.shift();
  }
  } catch (e) {
    logWarn(`健康探测异常: ${e && e.message ? e.message : String(e)}`);
  } finally {
    probeState.running = false; // v6.0：异常也释放探测锁
  }
}

const HEALTH_CHECK_INITIAL_DELAY_MS = 60 * 1000; // 加载后1分钟开始第一轮

const inflightUrl = new Map();

// R77（治理项-探针元数据）：池轮换覆盖歌名时同步清除 singer/duration/interval——
// 旧实现只改 name，严格源（name+duration 匹配）会拿「新歌名+旧歌手/旧时长」的错配身份去匹配，
// 探测结果建立在错误身份上（假 FAIL / 假 PASS）。id/songmid 型定位字段保留（id 型源按 id 取歌）。
function withProbeSong(handlerSong, song) {
  if (!handlerSong) return handlerSong;
  const hs = Object.assign({}, handlerSong, { name: song });
  delete hs.singer;
  delete hs.duration;
  delete hs.interval;
  return hs;
}

function buildProbeConfig() {
  const probePool = USER_CONFIG.probeSongPool;
  const probeSong = probePool[(globalThis.__probeRound || 0) % probePool.length];
  const probe163Id = PROBE_163_IDS[(globalThis.__probeRound || 0) % PROBE_163_IDS.length];
  const cfg = {
    // ---- 上链源：20 个（suyin163/huibq/ikun/juheTx 默认暂停，未开启时被下方过滤） ----
    suyinKuwo: {
      tier: "core",
      probes: [
        {
          quality: "flac",
          useHandler: true,
          songName: probeSong,
        },
        {
          quality: "320k",
          useHandler: true,
          songName: probeSong,
        },
        {
          quality: "128k",
          useHandler: true,
          songName: probeSong,
        }
      ]
    },
    xinghaiBackend: {
      tier: "core",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kw",
      handlerSong: { name: "晴天", singer: "周杰伦", songmid: "228908", id: "228908", duration: 271000 },
    },
    suyin163: {
      tier: "core",
      quality: "128k",
      useHandler: true,
      // v9.1.1（探针误报）：此源注册的是 5 参包装 (platform, songId, quality, songInfo, cancelToken)，
      // 旧配置标了「songInfo 风格」→ 走两参调用 → hSong 被塞进 platform、songId=null，
      // 内层 suyin163GetUrl(songInfo=undefined) 必抛「缺少songmid/id」→ 探测 100% 假失败。
      handlerPlatform: "wy",
      handlerSong: { id: probe163Id, songmid: probe163Id, name: "海阔天空", singer: "Beyond", duration: 326000 },
    },
    wyOuter: {
      tier: "core",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "wy",
      handlerSong: { id: "347230", songmid: "347230", name: "海阔天空", singer: "Beyond", duration: 326000 },
    },
    kuwoOfficial: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kw",
      handlerSong: { name: "晴天", singer: "周杰伦", duration: 271000 },
    },
    helloworldKw: {
      tier: "secondary",
      quality: "flac",
      useHandler: true,
      handlerPlatform: "kw",
      handlerSong: { rid: "228908", name: "晴天", duration: 0 },
    },
    changqingVip: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kw",
      handlerSong: { rid: "228908", songmid: "228908", id: "228908", name: "晴天", singer: "周杰伦", duration: 271000 },
    },
    juheTx: juheProbeCfg("tx", { songmid: "228908", id: "228908", quality: "128k" }),
    qingliangTx: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "tx",
      handlerSong: { songmid: "0039MnYb0qxYhV", name: "晴天", singer: "周杰伦", duration: 269000 },
    },
    luoyueTx: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "tx",
      handlerSong: { songmid: "0039MnYb0qxYhV", name: "晴天", singer: "周杰伦", duration: 269000 },
    },
    audius: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "au",
      // QJpGKw 为 R80 实测可流式曲（YAN MI - HELLO，192s）；qRgvP 那条 is_streamable=false，不可当探针
      handlerSong: { songmid: "QJpGKw", name: "HELLO", singer: "YAN MI", duration: 192000 },
    },
    ikun: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kw",
      handlerSong: { name: "晴天", singer: "周杰伦", songmid: "228908", id: "228908", duration: 271000 },
    },
    huibq: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kw",
      handlerSong: { name: "晴天", singer: "周杰伦", songmid: "228908", id: "228908", duration: 271000 },
    },
    // ---- v9.9 新源（2026-12-18）----
    nianxinMcp: {
      tier: "core",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kg",
      // kg 用基础 FileHash（海阔天空 Beyond，324.86s），不要用 meta._types 的特定档 hash
      handlerSong: { hash: "C41E80A18D1448FA47086372999C7F43", name: "海阔天空", singer: "Beyond", duration: 324860 },
    },
    miguOfficial: {
      tier: "core",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "mg",
      // 海阔天空 / Beyond：contentId 600914000002098075 + copyrightId 6005751RNVE（实测 PQ/HQ/SQ 206）
      handlerSong: { songmid: "600914000002098075", copyrightId: "6005751RNVE", id: "600914000002098075", name: "海阔天空", singer: "Beyond", duration: 325000 },
    },
    qishuiFallback: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      handlerPlatform: "kw",
      // 成都 / 赵雷（328.36s；qs 搜索+highest/higher 实测可出链）
      handlerSong: { id: "7058504108760401921", songmid: "7058504108760401921", name: "成都", singer: "赵雷", duration: 328000 },
    },
    kuwoStream: {
      tier: "secondary",
      quality: "flac",
      useHandler: true,
      handlerPlatform: "kw",
      // 晴天 / 周杰伦（rid 228908）：atmos 44.1/16 2ch FLAC 实测 206
      handlerSong: { rid: 228908, songmid: "228908", id: "228908", name: "晴天", singer: "周杰伦", duration: 269800 },
    },
    // ---- v9.14 网易补源（2026-12-20）----
    cxzjaWy: {
      tier: "secondary",
      quality: "flac",
      useHandler: true,
      handlerPlatform: "wy",
      handlerSong: { songmid: "347230", id: "347230", name: "海阔天空", singer: "Beyond", duration: 326000 },
    },
    bileizhenWy: {
      tier: "secondary",
      quality: "flac",
      useHandler: true,
      handlerPlatform: "wy",
      handlerSong: { songmid: "347230", id: "347230", name: "海阔天空", singer: "Beyond", duration: 326000 },
    },
    nanorockyWy: {
      tier: "secondary",
      quality: "flac",
      useHandler: true,
      handlerPlatform: "wy",
      handlerSong: { songmid: "347230", id: "347230", name: "海阔天空", singer: "Beyond", duration: 326000 },
    },
    // ---- 观察源：2 个（只探测，不进链） ----
    suyinQQ: {
      tier: "secondary",
      probes: [
        {
          quality: "128k",
          useHandler: true,
          handlerPlatform: "tx",
          handlerSong: { songmid: "0039MnYb0qxYpD", name: "晴天", duration: 0 },
        },
        {
          quality: "320k",
          useHandler: true,
          handlerPlatform: "tx",
          handlerSong: { songmid: "0039MnYb0qxYpD", name: "晴天", duration: 0 },
        }
      ]
    },
    suyinMigu: {
      tier: "secondary",
      quality: "128k",
      useHandler: true,
      // v9.1.1：与 suyin163 同一类错配——注册是 5 参包装，旧配置却走两参调用。
      handlerPlatform: "mg",
      handlerSong: { name: "晴天", singer: "周杰伦", duration: 271000 },
    }
  };
  // 单一路径：生产探测只走 handler；URL/check/headers 等旧探针字段一律不进入运行时配置。
  const handlerOnly = (p) => {
    if (!p || !p.useHandler) return p;
    for (const k of ["url", "method", "body", "headers", "check", "checkRes", "extractUrl"]) delete p[k];
    return p;
  };
  for (const id of Object.keys(cfg)) {
    if (Array.isArray(cfg[id].probes)) cfg[id].probes = cfg[id].probes.map(handlerOnly);
    else cfg[id] = handlerOnly(cfg[id]);
  }
  // 休眠源过滤——连续 PROBE_SLEEP_AFTER_DEAD 轮失败后不再每轮空打；
  // 每 PROBE_WAKE_EVERY_ROUND 轮做一次复活试探（上游恢复/新端点时自动回归）
  const round = globalThis.__probeRound || 0;
  for (const id of Object.keys(cfg)) {
    if (!SOURCE_HANDLERS[id]) { delete cfg[id]; continue; }
    // v8.14：只有用户关闭才排除探测；autoOff 源必须继续探测才能自动恢复。
    if (manualOff[id]) { delete cfg[id]; continue; }
    // 默认关闭的观察源（probation）仍要探测以观察上游；默认关闭的非观察源不探测。
    const probation = SOURCE_HANDLERS[id].lifecycle === "probation";
    if (!probation && !isUserEnabled(id)) { delete cfg[id]; continue; }
    if (probeState.sleeping[id]) {
      const since = probeState.sleepRound[id] || 0;
      if (round - since < PROBE_WAKE_EVERY_ROUND) {
        delete cfg[id];
      } else {
        logWarn(`健康探测: [${id}] 到达复活试探轮，重探`);
        recordHealthEvent({ event: "health_transition", sourceId: id, from: "SLEEPING", to: "PROBING", reason: "probe_wake" });
      }
    }
  }
  // F24：生产配置标记每轮至少两首不同歌；单目标源由 probeSingleSource 补第二首。
  const pool = USER_CONFIG.probeSongPool;
  const roundNo = globalThis.__probeRound || 0;
  for (const pc of Object.values(cfg)) {
    if (!pc || typeof pc !== "object") continue;
    pc.twoSong = true;
    const targets = pc.probes || [pc];
    targets.forEach((t, i) => {
      const song = pool[(roundNo + i) % pool.length];
      if (t.handlerSong) t.handlerSong = withProbeSong(t.handlerSong, song);
      else t.songName = song;
    });
  }
  return cfg;
}

function tierShouldProbe(round, tier, sourceId) {
  const interval = tier === "secondary" ? cfg("probeTierSecondaryInterval", PROBE_TIER_SECONDARY_INTERVAL) : cfg("probeTierCoreInterval", PROBE_TIER_CORE_INTERVAL);
  if (round % interval !== 0) return false;
  // v4.0/v6.0：探测频率自适应——连续通过≥5轮的源降频为每2轮一探（健康源无需高频验证，省上游外呼）
  // v6.0 修复：改用 passStreak（连续通过轮数）判定——旧实现用 passCount，但 passCount 到 2 即清零，降频从未生效
  if (sourceId && (probeState.passStreak[sourceId] || 0) >= 5 && round % 2 !== 0) return false;
  return true;
}

async function probeSingleSource(id, pc) {
  probeState.lastProbeAt[id] = Date.now();
  // v8.10.3：形参从 cfg 改名 pc —— 旧名遮蔽了全局配置读取函数 cfg(key, def)，
  // 而下面冷启动分支要调 cfg('coldStartProbeTimeoutMs')，直接 TypeError 被 catch 吞成"探测失败"。
  // 全仓唯一 coldStart 源是 huibq。注意「探针 100% 失败」的说法已被证伪：
  // probe-history 显示 11-04~11-15 连续 12 天 200（正常响应、score 正常）；
  // 真正 100% 失败的是 11-16 之后——那是 owner 暂停服务（503 Service Suspended），不是冷启动。
  // v8.14：逐目标三值探测。每个质量档单独给 PASS/FAIL/UNKNOWN，源级只做聚合：
  //   任一目标 PASS = 源可达（但不能证明所有档可交付）；全部 FAIL = 源失败；否则 UNKNOWN。
  let probes = pc.probes || [{
    quality: pc.quality,
    useHandler: pc.useHandler,
    songName: pc.songName,
    handlerSong: pc.handlerSong,
    handlerPlatform: pc.handlerPlatform,
    handlerStyle: pc.handlerStyle,
    url: pc.url,
    // v8.2 修复：method/body 漏透传——juheProbeCfg(juhe 五源)与 ikun 探针都是 POST 协议型源，
    // 旧实现只透传 url/headers/check，实际发出 GET → 上游 404/405 误判失败（juhe 探测长期"失败"的隐藏原因之一）
    method: pc.method,
    body: pc.body,
    headers: pc.headers,
    check: pc.check,
    checkRes: pc.checkRes,
    extractUrl: pc.extractUrl
  }];
  // F24：每轮至少两首不同歌；多目标按目标轮换，单目标补第二首（不改变生产配置形状）。
  if (pc.twoSong) {
    const pool = USER_CONFIG.probeSongPool;
    const round = globalThis.__probeRound || 0;
    const songAt = (i) => pool[(round + i) % pool.length];
    if (probes.length < 2) {
      const second = songAt(1);
      probes = [Object.assign({}, probes[0], { songName: second, handlerSong: withProbeSong(probes[0].handlerSong, second) })];
      probes.unshift(Object.assign({}, probes[0], { songName: songAt(0), handlerSong: withProbeSong(probes[0].handlerSong, songAt(0)) }));
    } else {
      probes = probes.map((p, i) => {
        const song = songAt(i);
        return Object.assign({}, p, { songName: song, handlerSong: withProbeSong(p.handlerSong, song) });
      });
    }
  }
  const traceId = `probe:${globalThis.__probeRound || 0}:${id}`;
  try {
    const results = await Promise.all(probes.map(async p => {
      const startProbe = Date.now();
      const quality = p.quality || pc.quality || null;
      try {
        // v8.10：冷启动源探针超时放宽（onrender 冷态 30s，6s 必误判）
        const h = SOURCE_HANDLERS[id];
        const probeTimeout = (h && h.coldStart) ? cfg('coldStartProbeTimeoutMs', 30000) : HEALTH_CHECK_TIMEOUT;
        if (p.useHandler) {
          // v8.14：优先复用真实 handler 的取链路径，避免探针维护第二套 URL/解析规则；
          // handler 抛错时直接按三值失败（UNKNOWN/FAIL）返回，不回退旧 URL 探针——
          // 生产配置已无 URL 字段，回退旧探针既无输入可用，也会重新引入双路径。
          try {
            const h = SOURCE_HANDLERS[id];
            if (h && typeof h.fn === "function") {
              const hSong = p.handlerSong || { name: p.songName, duration: 0 };
              // 少数源的签名是 (songInfo, cancelToken)，用显式风格标记适配，不硬套五参。
              const url = p.handlerStyle === "songInfo"
                ? await h.fn(hSong, null)
                // v9.1.1（探针误报）：第二个参数是 songId，旧实现写死空串 ""。
                // 而各 handler 取 id 都是 `songId ?? songInfo?.id` —— `??` 只对 null/undefined 生效，
                // 空串会被当成"有值"选中，随后 `if (!id)` 抛 PARAM_ERROR（0~1ms，一个字节都没发出去），
                // 于是 wyOuter / xinghaiBackend / suyin163 的探测 100% 假失败、健康分被白扣。
                // 传 null 让 handler 自己的 songInfo 兜底生效（不写死某个字段，保留各源的多字段兜底）。
                : await h.fn(p.handlerPlatform || "kw", null, quality, hSong, null);
              const probeUrl = typeof url === "string" ? upgradeToHttps(url) : "";
              let playable = !!probeUrl && await isAudioPlayable(probeUrl, probeTimeout);
              // v9.8：旧探针只做 isAudioPlayable（能播即 PASS），片段/非音频/错歌能骗过巡检——
              // 与生产交付闸门同判据：再由 verifyDelivery 看真实字节与时长。
              let verdict = null;
              if (playable) {
                verdict = await verifyDelivery(probeUrl, { platform: p.handlerPlatform || "kw", handlerId: id, quality, songInfo: hSong }, null);
                if (verdict && verdict.ok === false) playable = false;
              }
              const duration = Date.now() - startProbe;
              const failCode = playable ? "" : ((verdict && verdict.code) || "PROBE_FAIL");
              const reason = playable ? "PASS" : ((verdict && verdict.reason) || "FAIL");
              recordHealthEvent({ event: "probe_result", traceId, sourceId: id, quality, ok: playable, code: failCode, latencyMs: duration, reason });
              return { usable: playable, outcome: playable ? "PASS" : "FAIL", code: failCode, quality, duration, viaHandler: true };
            }
          } catch (e) {
            if (typeof logDebug === "function") logDebug(`[探测] ${id} handler 探针失败：${extractErrorCode(e)}`);
            throw e;
          }
        }
        // 低层显式 url 仅用于审计夹具；生产 buildProbeConfig 不再输出任何 URL 字段。
        const res = await httpRequest(p.url || "", {
          method: p.method || "GET",
          headers: { "User-Agent": getMobileUserAgent(), ...(p.headers || {}) },
          body: p.body,
          timeout: probeTimeout,
          follow_max: 5   // v1.0 P0：统一跟随302，修复wyOuter(outer 302→mp3)被误判失败
        });
        let usable = p.checkRes ? p.checkRes(res) : (p.check ? p.check(res.body) : true);
        // v1.0 P0：结构/状态通过后，对解析出的音频URL做Range可播性二次校验，
        // 识破"网关200、结构完整、但CDN签名已过期410死链"的假存活(如溯音酷我)
        if (usable && typeof p.extractUrl === "function") {
          const audioUrl = p.extractUrl(res.body);
          usable = audioUrl ? await isAudioPlayable(audioUrl, probeTimeout) : false; // v8.10：冷启动源可播校验同放宽
        }
        const outcome = usable ? "PASS" : "FAIL";
        const duration = Date.now() - startProbe;
        recordHealthEvent({ event: "probe_result", traceId, sourceId: id, quality, ok: usable, code: usable ? "" : "PROBE_FAIL", latencyMs: duration, reason: outcome });
        return { usable, outcome, code: usable ? "" : "PROBE_FAIL", quality, duration };
      } catch (e) {
        const duration = Date.now() - startProbe;
        const classified = probeErrorOutcome(e);
        recordHealthEvent({ event: "probe_result", traceId, sourceId: id, quality, ok: false, code: classified.code, latencyMs: duration, reason: classified.outcome });
        return { usable: false, outcome: classified.outcome, code: classified.code, quality, duration };
      }
    }));
    for (const r of results) if (r.quality) {
      const at = probeState.lastProbeAt[id] || Date.now();
      qualityLastProbeAt.set(`${id}|${r.quality}`, at);
      const slot = qualityLedger(getBreaker(id), r.quality);
      slot.lastProbeAt = at;
    }
    const passCount = results.filter(r => r.outcome === "PASS").length;
    const failCount = results.filter(r => r.outcome === "FAIL").length;
    const unknownCount = results.filter(r => r.outcome === "UNKNOWN").length;
    const outcome = passCount > 0 ? "PASS" : failCount > 0 ? "FAIL" : "UNKNOWN";
    const usable = outcome === "PASS";
    const code = passCount > 0 ? "" : (results.find(r => r.code) || {}).code || (outcome === "UNKNOWN" ? "PROBE_UNKNOWN" : "PROBE_FAIL");
    // v1.0：探测结果并入竞速统计（成功率/均时供 sortChainByHealth 排序复用；
    // 只更新统计、不触发熔断——熔断仅由真实播放请求触发，避免探测与熔断双机制打架）
    recordProbeResult(id, usable, results.reduce((s, r) => s + r.duration, 0) / Math.max(results.length, 1));
    return {
      usable,
      outcome,
      code,
      results,
      targets: results.map(r => ({ quality: r.quality, outcome: r.outcome, code: r.code || null, latencyMs: r.duration, viaHandler: !!r.viaHandler })),
      passCount,
      failCount,
      unknownCount,
      viaHandler: results.some(r => r.viaHandler === true),
      raw: null
    };
  } catch (e) {
    const classified = probeErrorOutcome(e);
    recordHealthEvent({ event: "probe_result", traceId, sourceId: id, ok: false, code: classified.code, latencyMs: 0, reason: classified.outcome });
    recordProbeResult(id, false, 0);
    return { usable: false, outcome: classified.outcome, code: classified.code, results: [], targets: [], passCount: 0, failCount: 0, unknownCount: 0, raw: null };
  }
}

function applyProbeResult(id, usable, detail = {}) {
  const outcome = detail.outcome || (usable ? "PASS" : "FAIL");
  if (Array.isArray(detail.targets) && detail.targets.length) probeState.lastTargets[id] = detail.targets.map(t => ({ quality: t.quality || null, outcome: t.outcome || outcome, code: t.code || null, latencyMs: Number(t.latencyMs || 0) }));
  // v8.14：三值探测。本地网络/DNS/超时不能当“源已死”证据，只记录不累计失败。
  if (outcome === "UNKNOWN") {
    probeState.passCount[id] = 0;
    probeState.passStreak[id] = 0;
    logInfo(`健康探测: [${id}] 结果 UNKNOWN（本地网络/超时/未取证），不关闭、不累计失败`);
    recordHealthEvent({ event: "health_transition", sourceId: id, reason: "probe_unknown" });
    return { outcome, enabled: effectiveEnabled(id), autoOff: !!autoOff[id] };
  }
  if (usable) {
    // v8.10.3：探测通过 → 复位断路器与限流退避（仅“可达性”证据，不等价于真实播放成功）
    const br = getBreaker(id);
    // v9.8：逐档探测时只复位本次 PASS 的档位——旧实现一个档 PASS 把其他档 open/限流也全清掉，
    // 未通过档位立刻重新进链并被反复请求。源级聚合在没有其他档阻塞时才复位。
    const targeted = Array.isArray(detail.targets) ? detail.targets.filter(t => t && t.quality) : [];
    const passQuals = new Set(targeted.filter(t => t.outcome === "PASS").map(t => String(t.quality).toLowerCase()));
    if (targeted.length) {
      for (const q of passQuals) {
        const qs = (br.byQuality && br.byQuality[q]) || qualityLedger(br, q);
        if (!qs) continue;
        if (qs.breaker && typeof qs.breaker === "object") {
          qs.breaker.state = "closed";
          qs.breaker.failureCount = 0;
          qs.breaker.lastFailureTime = 0;
          qs.breaker.trialInFlight = false;
        }
        qs.rateLimitCount = 0;
        qs.rateLimitUntil = 0;
        qs.rateLimited = false;
      }
      const now = Date.now();
      const anyOpen = Object.values(br.byQuality || {}).some(qs => qs && qs.breaker && qs.breaker.state === "open");
      const anyRateLimited = Object.values(br.byQuality || {}).some(qs => qs && Number(qs.rateLimitUntil || 0) > now);
      if (!anyOpen && (br.state !== "closed" || br.failureCount > 0)) {
        br.state = "closed"; br.failureCount = 0; br.lastFailureTime = 0;
        logInfo(`健康探测: [${id}] 探测通过，源级断路器已复位`);
      }
      if (!anyRateLimited && br.rateLimited) {
        br.rateLimitUntil = 0; br.rateLimited = false; br.rateLimitCount = 0;
        logInfo(`健康探测: [${id}] 探测通过，源级限流退避已复位`);
      }
    } else {
      if (br.state !== "closed" || br.failureCount > 0 || br.rateLimited) {
        br.state = "closed"; br.failureCount = 0; br.lastFailureTime = 0;
        br.rateLimitUntil = 0; br.rateLimited = false; br.rateLimitCount = 0;
        logInfo(`健康探测: [${id}] 探测通过，断路器与限流退避已复位`);
      }
      if (br.byQuality) {
        for (const qs of Object.values(br.byQuality)) {
          if (!qs || typeof qs !== "object") continue;
          if (qs.breaker && typeof qs.breaker === "object") {
            qs.breaker.state = "closed";
            qs.breaker.failureCount = 0;
            qs.breaker.lastFailureTime = 0;
            qs.breaker.trialInFlight = false;
          }
          qs.rateLimitCount = 0;
          qs.rateLimitUntil = 0;
          qs.rateLimited = false;
        }
      }
    }
    probeState.failCount[id] = 0;
    probeState.passCount[id] = (probeState.passCount[id] || 0) + 1;
    probeState.passStreak[id] = (probeState.passStreak[id] || 0) + 1;
    // v8.14：探测通过不再清 playDead/resolveDead。播放失败只能由真实取链/播放成功解除；
    // 探针只证明“源可达”，不能证明“真实歌曲可交付”，否则会制造假阳性复活。
    // v3.0：探测通过即清休眠（休眠是探测态，不是播放态）。
    delete probeState.deadCount[id];
    delete probeState.sleeping[id];
    delete probeState.sleepRound[id];
    delete probeState.sleepAt[id];
    if (probeState.passCount[id] >= PROBE_PASS_REQUIRED) {
      const h = SOURCE_HANDLERS[id];
      const canAutoOn = isUserEnabled(id) && !manualOff[id];
      if (h && h.lifecycle === PROVIDER_LIFECYCLE.PROBATION) {
        logInfo(`健康探测: [${id}] 观察源探测通过（保持不进链，复核日 ${h.reviewAt || "未定"}）`);
      } else if (canAutoOn && autoOff[id]) {
        const from = "AUTO_OFF";
        delete autoOff[id];
        delete autoOffReason[id];
        delete autoOffAt[id];
        logInfo(`健康探测: [${id}] 连续${PROBE_PASS_REQUIRED}次探测通过，自动关闭已解除（AUTO_ON_PROBE）`);
        recordHealthEvent({ event: "health_transition", sourceId: id, from, to: "ELIGIBLE", reason: "auto_on_probe" });
      }
      probeState.passCount[id] = 0;
    }
  } else {
    probeState.passCount[id] = 0;
    probeState.passStreak[id] = 0;
    probeState.failCount[id] = (probeState.failCount[id] || 0) + 1;
    if (probeState.failCount[id] >= PROBE_FAIL_REQUIRED) {
      const h = SOURCE_HANDLERS[id];
      const isColdStart = h && h.coldStart;
      const shouldAutoOff = isUserEnabled(id) && !manualOff[id] && !isColdStart && !autoOff[id];
      if (shouldAutoOff) {
        autoOff[id] = true;
        autoOffReason[id] = "AUTO_OFF_PROBE";
        autoOffAt[id] = Date.now();
        logWarn(`健康探测: [${id}] 连续${PROBE_FAIL_REQUIRED}次探测失败，已自动关闭（AUTO_OFF_PROBE，恢复后自动探测开启）`);
        recordHealthEvent({ event: "health_transition", sourceId: id, from: "ELIGIBLE", to: "AUTO_OFF", reason: "auto_off_probe" });
      } else if (isColdStart) {
        logWarn(`健康探测: [${id}] 连续${PROBE_FAIL_REQUIRED}次探测失败，冷启动豁免自动关闭（冷态可能未唤醒，保留启用）`);
      }
      probeState.failCount[id] = 0;
    }
    // v3.0：连续失败累计 → 休眠（不再每轮空打无效请求）
    probeState.deadCount[id] = (probeState.deadCount[id] || 0) + 1;
    if (probeState.deadCount[id] >= PROBE_SLEEP_AFTER_DEAD) {
      if (!probeState.sleeping[id]) {
        probeState.sleeping[id] = true;
        probeState.sleepRound[id] = globalThis.__probeRound || 0;
        probeState.sleepAt[id] = Date.now();
        logWarn(`健康探测: [${id}] 连续${PROBE_SLEEP_AFTER_DEAD}轮失败，进入休眠(每${PROBE_WAKE_EVERY_ROUND}轮复活试探一次)`);
        recordHealthEvent({ event: "health_transition", sourceId: id, from: autoOff[id] ? "AUTO_OFF" : "ELIGIBLE", to: "SLEEPING", reason: "probe_sleep" });
      } else {
        probeState.sleepRound[id] = globalThis.__probeRound || 0;
      }
    }
  }
  return { outcome, enabled: effectiveEnabled(id), autoOff: !!autoOff[id], reason: autoOffReason[id] || null };
}


const healthHistory = [];

const HEALTH_HISTORY_MAX = 1008; // F07：历史快照上限 1008（10min/条 ≈ 7d，144≈24h 已不够 7d 趋势）

// 2026-11-21 修正：原为 ["2652820720", "347230"]，其中 2652820720 经实测是
// 「晴天(深情版)/Lucky小爱」翻唱版，不是周杰伦原版（网易云无周杰伦版权）。
// 轮换一个不存在的曲目只会让 wy 探测在「翻唱 vs 原版」之间摆动，
// 收敛到实测确认的《海阔天空》/ Beyond（326 秒）。
const PROBE_163_IDS = ["347230"];

function juheProbeCfg(platform, ids) {
  return {
    tier: "secondary",  // 每3轮一探（免费 worker，减少对限流中上游的打扰）
    useHandler: true,
    handlerPlatform: platform,
    handlerSong: { name: "晴天", singer: "周杰伦", duration: 271000, ...ids },
  };
}


const PROBE_TIER_SECONDARY_INTERVAL = 3;

const PROBE_TIER_CORE_INTERVAL = 1;

const HEALTH_CHECK_TIMEOUT = 6000;                // 单次探测超时(v1.0:4000→6000，减少误摘)

function probeErrorOutcome(e) {
  const code = extractErrorCode(e);
  const msg = String((e && e.message) || "");
  // 只有“本地没拿到可信响应”的超时/连接错误才是 UNKNOWN；HTTP 4xx/5xx 是上游明确失败。
  if (code === ERROR_CODES.NETWORK_TIMEOUT) return { outcome: "UNKNOWN", code };
  if (code === ERROR_CODES.NETWORK_ERROR && !/NETWORK_ERROR:\s*HTTP\s+\d+/i.test(msg)) return { outcome: "UNKNOWN", code };
  return { outcome: "FAIL", code };
}


function recordProbeResult(id, usable, avgDuration) {
  const b = getBreaker(id);
  b.probeRequests = (b.probeRequests || 0) + 1;
  if (usable) {
    b.probeSuccess = (b.probeSuccess || 0) + 1;
    b.probeTime = (b.probeTime || 0) + (avgDuration || 0);
  }
}

const PROBE_PASS_REQUIRED = 2;                    // 连续通过2次才判定可用（防抖动）

const PROBE_FAIL_REQUIRED = 2;                    // 连续失败2次才判定失效（防抖动）

const PROBE_SLEEP_AFTER_DEAD = 3;


// [compat-reexport-frozen] 兼容 re-export 冻结：health-score / health-snapshot / 37-health-constants 的符号 canonical 为其各自模块；此处仅保留历史导出面，不再新增。
module.exports = {
  startHealthCheck,
  probeSchedule,
  hasActiveWork,
  runHealthCheck,
  HEALTH_CHECK_INITIAL_DELAY_MS,
  inflightUrl,
  buildProbeConfig,
  tierShouldProbe,
  probeSingleSource,
  applyProbeResult,
  getHealthSnapshot,
  healthHistory,
  HEALTH_HISTORY_MAX,
  PROBE_163_IDS,
  juheProbeCfg,
  PROBE_WAKE_EVERY_ROUND,
  PROBE_TIER_SECONDARY_INTERVAL,
  PROBE_TIER_CORE_INTERVAL,
  HEALTH_CHECK_TIMEOUT,
  probeErrorOutcome,
  qualityLastProbeAt,
  recordProbeResult,
  PROBE_PASS_REQUIRED,
  PROBE_FAIL_REQUIRED,
  PROBE_SLEEP_AFTER_DEAD,
  getSourceStats,
  computeHealthScore,
  computeQualityHealthScore,
  getHealthOffState,
  peekThrottle,
  HEALTH_PRIOR_K,
  HEALTH_TIME_PENALTY,
  HEALTH_STREAK_STEP,
  HEALTH_STREAK_CAP,
};
