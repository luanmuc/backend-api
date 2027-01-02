// ============================================================
// v9.12.0 业务层 · 42-action-router（宿主 14-action 请求分发）
// 从 legacy.js 抽离：只做 action 路由与协议适配，业务逻辑全部调用各 core 模块。
// ============================================================
const { getHealthEvents, recordHealthEvent, getHealthEventSeq, attachHealthTrace, clipText } = require("./03-events.js");
const { probeState } = require("./36-runtime-state.js");
const { userEnabled, effectiveEnabled } = require("./35-source-switch.js");
const { breakerMap, forceQualityProbe, getBreaker } = require("./34-breaker-state.js");
const { isPlayDead, isResolveDead } = require("./23-chain-state.js");
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const { getHealthSnapshot, runHealthCheck, buildProbeConfig, probeSingleSource, applyProbeResult, healthHistory, HEALTH_HISTORY_MAX, inflightUrl } = require("./17-health-check.js");
const { restoreHealthState } = require("./18-health-persist.js");
const { exportHealthState } = require("./28-health-export.js");
const { toggleSource } = require("./27-sources-admin.js");
const { publicConfig, applyConfigUpdate } = require("./40-config-admin.js");
const { recordSuccess, recordFailure } = require("./19-dispatch.js");
const { normalizeErrCode } = require("./05-verdict.js");
const { getLyricForPlatform, getPicForPlatform } = require("./14-lyric.js");
const { getUrlWithCrossPlatformFallback } = require("./13-chain-helpers.js");
const { QUALITY_FIRST } = require("./16-chain-misc.js");
const { buildInflightKey, INFLIGHT_URL_MAX } = require("./10-vendors.js");
const { USER_CONFIG } = require("./02-config.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { logInfo, logWarn, logDebug } = require("./01-log.js");
const { successCache, clearCachedUrlsBySource } = require("./07-net.js");
const { clearCrossFallbackCachedBySource } = require("./33-cross-cache.js");
const { createCancelToken, raceWithCancel } = require("./04-cancel.js");

// v10.19.0（SF-09）：外部取消链路。App 每次 musicUrl 可带 info.cancelId；
// cancelMusicUrl action 通过 cancelId 取消该调用方令牌。单飞共享任务按等待者引用计数：
// 单个调用方取消只拒绝它自己的包装 Promise；最后一个等待者取消才取消底层 sharedToken（真正断上游）。
const musicUrlCancelMap = new Map(); // cancelId -> { token, key }
const musicUrlInflightEntries = new Map(); // inflight key -> { task, sharedToken, waiters:Set<token>, settled }
const MUSIC_URL_CANCEL_MAX = 200;
function rememberMusicUrlCancel(cancelId, token, key) {
  if (!cancelId) return;
  if (musicUrlCancelMap.size >= MUSIC_URL_CANCEL_MAX && !musicUrlCancelMap.has(cancelId)) {
    const oldest = musicUrlCancelMap.keys().next().value;
    if (oldest !== undefined) musicUrlCancelMap.delete(oldest);
  }
  musicUrlCancelMap.set(cancelId, { token, key });
}
function bindMusicUrlCaller(entry, callerToken, cancelId, key) {
  entry.waiters.add(callerToken);
  rememberMusicUrlCancel(cancelId, callerToken, key);
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    entry.waiters.delete(callerToken);
    if (cancelId) {
      const rec = musicUrlCancelMap.get(cancelId);
      if (rec && rec.token === callerToken) musicUrlCancelMap.delete(cancelId);
    }
    if (entry.waiters.size === 0 && !entry.settled) {
      // 所有等待者都取消了：底层任务不再有消费者，真正断掉上游请求/验真。
      entry.sharedToken.cancel("all_callers_canceled");
    }
  };
  return raceWithCancel(entry.task, callerToken).then(
    (r) => { cleanup(); return r; },
    (e) => { cleanup(); throw e; }
  );
}

function handleRequest({ action, source, info }) {
  // 2.4：只读事件环形缓冲（App 健康页/导出诊断包消费；不提供任何写能力）
  if (action === "healthEvents") {
    return Promise.resolve(getHealthEvents(info || {}));
  }
  if (action === "probeSource") {
    // v8.14：单源探测默认只读；只有显式 apply:true 才改健康状态（全局“手动探测”仍走 probe apply）。
    const id = info && (info.id || info.sourceId);
    const pc = id ? buildProbeConfig()[id] : null;
    if (!pc) return Promise.resolve({ ok: false, reason: "source-not-probeable", id: id || null });
    return probeSingleSource(id, pc).then((result) => {
      if (info && info.apply === true) applyProbeResult(id, result.usable, result);
      return {
        ok: true,
        id,
        outcome: result.outcome,
        usable: result.usable,
        code: result.code || null,
        targets: result.targets || [],
        applied: !!(info && info.apply === true)
      };
    });
  }
  if (action === "forceQualityProbe") {
    // v8.14.1（K07）：源侧强制探路，只解除一次档位短路；不改 breaker/健康账本。
    // R71：未知源不再 reject——业务否定不是协议错误，且 reject 会让 34-breaker-state 的
    //     `!SOURCE_HANDLERS[id]` 守卫永远是死代码（请求根本走不到那里）。
    // R71d：补显式 code。此前语义靠「返回值里没有 error 字段」承载，任何人给这里补个
    //     error 就会让上层归因从 miss 翻成 failed；现在由 code === UNSUPPORTED_ACTION 明说。
    const id = info && (info.sourceId || info.id);
    if (!id) return Promise.reject(new Error(`${ERROR_CODES.PARAM_ERROR}: missing source id`));
    const q = String((info && info.quality) || "flac").toLowerCase();
    const ok = forceQualityProbe(id, q);
    return Promise.resolve(ok
      ? { ok: true, id, quality: q }
      : { ok: false, id, quality: q, code: ERROR_CODES.UNSUPPORTED_ACTION, reason: "UNKNOWN_SOURCE" });
  }
  if (action === "reportPlayback") {
    // v8.14：真实播放回传。这是 playDead 的唯一“真实播放失败”入口；
    // App 播放器启动/失败/成功时调用，源侧不再把取链 HTTP 失败当播放失败。
    const id = info && (info.sourceId || info.source);
    if (!id) return Promise.reject(new Error(`${ERROR_CODES.PARAM_ERROR}: missing source id`));
    if (!SOURCE_HANDLERS[id]) {
      // R71e：未知源是业务否定，不记账、不写 playDead，也不 reject。
      // 切换/卸载音源后播放器残留的播放回传会命中这里；reject 只会让包装层打一条
      // 裸 console 噪音，用户侧什么也看不到（service.ts:75 早已静默 catch）。
      return Promise.resolve({ ok: false, id, code: ERROR_CODES.UNSUPPORTED_ACTION, reason: "UNKNOWN_SOURCE" });
    }
    const quality = String((info && info.quality) || "128k").trim().toLowerCase() || "128k";
    const ok = !!(info && info.ok === true);
    if (ok) {
      recordSuccess(id, Number(info && info.latencyMs) || 0, quality, { playback: true });
      return Promise.resolve({ ok: true, id, state: getBreaker(id).state, playDead: isPlayDead(id), resolveDead: isResolveDead(id) });
    }
    recordFailure(id, quality, { playDead: true, playbackOnly: true, code: (info && info.code) || ERROR_CODES.NETWORK_ERROR });
    // v10.0.0 K32：真实播放失败闭环——清该源成功缓存与跨平台缓存（App 侧已同步清本地 musicUrl 缓存）。
    const clearedCache = clearCachedUrlsBySource(id);
    const clearedCrossCache = clearCrossFallbackCachedBySource(id);
    if (clearedCache || clearedCrossCache) logWarn(`[播放反馈] ${id} 播放失败，清理成功缓存 ${clearedCache} 条、跨平台缓存 ${clearedCrossCache} 条`);
    return Promise.resolve({ ok: false, id, state: getBreaker(id).state, playDead: isPlayDead(id), clearedCache, clearedCrossCache, code: (info && info.code) || ERROR_CODES.NETWORK_ERROR });
  }
  // v4.0：健康快照 action（聚合查询，与请求的 source 无关）
  if (action === "health") {
    return Promise.resolve(getHealthSnapshot());
  }
  // P3：健康元数据导入/导出（宿主持久化；只接受白名单元数据）
  if (action === "exportHealthState") {
    return Promise.resolve(exportHealthState());
  }
  if (action === "restoreHealthState") {
    return Promise.resolve(restoreHealthState(info));
  }
  // v4.0：源级开关（手动启用/停用某子源；停用写入 manualOff 锁定，探测不再自动复活；启用清除锁定并清休眠立即纳入探测）
  if (action === "toggle") {
    try {
      return Promise.resolve(toggleSource(info?.id, info?.enabled !== false));
    } catch (e) {
      return Promise.reject(e);
    }
  }
  // v4.0：手动触发一轮健康探测（并发 ~6s；探测中返回 running:true 不排队）
  // v30.1：手动探测不存历史快照（避免污染趋势图）
  if (action === "probe") {
    if (probeState.running) {
      return Promise.resolve({ running: true });
    }
    return runHealthCheck(false).then(() => ({
      running: false,
      doneAt: Date.now(),
      round: globalThis.__probeRound || 0,
      active: Object.keys(userEnabled).filter(effectiveEnabled),
      sleeping: Object.keys(probeState.sleeping).filter(k => probeState.sleeping[k])
    })).catch(err => Promise.reject(err));
  }
  // v8.0：配置热更新 action（App 设置页读写 USER_CONFIG 内存值，免重载音源）
  // 无参数调用：返回当前所有配置项（只读）；带参数调用（{key: value}）：按白名单更新内存值
  if (action === "config") {
    if (!info || Object.keys(info).length === 0) {
      return Promise.resolve(publicConfig(USER_CONFIG));
    }
    const updated = applyConfigUpdate(info, USER_CONFIG);
    logInfo(`[config] 热更新配置：${JSON.stringify(updated)}`);
    if (Object.keys(updated).length) recordHealthEvent({ event: "config_change", reason: "config", code: Object.keys(updated).join(",") });
    // v30.1：修改熔断阈值后，重置所有源的 failureCount——避免"突然熔断"
    if (updated.breakerThreshold !== undefined) {
      for (const [, b] of breakerMap) {
        b.failureCount = 0;
        if (b.byQuality && typeof b.byQuality === "object") {
          for (const qb of Object.values(b.byQuality)) {
            if (qb && qb.breaker) qb.breaker.failureCount = 0;
          }
        }
      }
      logInfo(`[config] 熔断阈值已更新，所有源失败计数已重置`);
    }
    // v30.1：修改缓存 TTL 后，清空所有缓存——让新 TTL 立即生效
    if (updated.cacheTtlMs !== undefined) {
      successCache.clear();
      logInfo(`[config] 缓存 TTL 已更新，成功缓存已清空`);
    }
    return Promise.resolve({ updated, current: publicConfig(USER_CONFIG) });
  }
  // v8.0：健康趋势 action（返回历史健康快照数组，App 折线图展示）
  if (action === "trend") {
    return Promise.resolve({
      history: healthHistory,
      maxPoints: HEALTH_HISTORY_MAX
    });
  }
  // v3.0：歌词/封面 action（App fork userApi 已支持；失败 App 自动走内置源兜底）
  if (action === "lyric") {
    return getLyricForPlatform(source, info?.musicInfo).catch(err => Promise.reject(normalizeErrCode(err, ERROR_CODES.NOT_FOUND)));
  }
  if (action === "pic") {
    return getPicForPlatform(source, info?.musicInfo).catch(err => Promise.reject(normalizeErrCode(err)));
  }
  // v10.19.0（SF-09）：App 取消已发出的 musicUrl（只取消对应 cancelId 的调用方；单飞共享按引用计数）。
  if (action === "cancelMusicUrl") {
    const cancelId = clipText(info?.cancelId, 80);
    if (!cancelId) return Promise.resolve({ ok: false, canceled: false, reason: "missing_cancel_id" });
    const rec = musicUrlCancelMap.get(cancelId);
    if (!rec) return Promise.resolve({ ok: true, canceled: false });
    musicUrlCancelMap.delete(cancelId);
    const canceled = rec.token.cancel("user_cancel");
    return Promise.resolve({ ok: true, canceled });
  }
  if (action !== "musicUrl") {
    return Promise.reject(new Error(`${ERROR_CODES.PARAM_ERROR}: action not support`));
  }
  if (!info?.musicInfo) {
    const paramErr = new Error(`${ERROR_CODES.PARAM_ERROR}: 请求参数不完整`);
    paramErr.code = ERROR_CODES.PARAM_ERROR;
    return Promise.reject(paramErr);
  }
  const quality = info.type || (QUALITY_FIRST ? "flac" : "128k");
  const traceId = clipText(info.traceId, 64) || `src_${Date.now().toString(36)}_${getHealthEventSeq() + 1}`;
  attachHealthTrace(info.musicInfo, traceId);
  recordHealthEvent({ event: "play_start", traceId, platform: source, quality });
  // v10.19.4（R179）：App 起播后后台升级高音质时携带 waitForExactMs（毫秒，上限 8s）。
  // 普通点歌不传，沿用 raceMatchWaitMs（600ms）保证秒播；升级请求不阻塞起播，只在本平台
  // 音源链里多等一会儿同档精确源，不与普通单飞请求合并（键加 |strict 后缀）。
  const rawWait = Number(info.waitForExactMs);
  const waitForExactMs = Number.isFinite(rawWait) && rawWait > 0 ? Math.min(Math.round(rawWait), 8000) : 0;
  const strictOpts = waitForExactMs > 0 ? { strictQuality: true, waitForExactMs } : null;
  const baseKey = buildInflightKey(source, info.musicInfo, quality);
  const key = strictOpts ? `${baseKey}|strict` : baseKey;
  const cancelId = clipText(info.cancelId, 80);
  const callerToken = createCancelToken();
  if (inflightUrl.size > INFLIGHT_URL_MAX) {
    inflightUrl.clear();
    musicUrlInflightEntries.clear(); // 同步清理单飞索引，避免与 inflightUrl 失配；活动等待者由闭包持有并按 cancelId 正常取消
  }
  const prev = inflightUrl.get(key);
  if (prev) {
    logDebug(`[并发合并] ${key} 复用在途请求`);
    // v10.19.0（SF-11）：复用在途请求时，第二调用方不能只有 play_start；
    // 补 merged_inflight + 随共享任务结算的 merged_result，按各自 traceId 可追溯。
    const existingEntry = musicUrlInflightEntries.get(key);
    let wrapped;
    if (existingEntry && existingEntry.task === prev) {
      wrapped = bindMusicUrlCaller(existingEntry, callerToken, cancelId, key);
    } else {
      // 兼容外部/测试直接写入 inflightUrl 的 Promise：无共享令牌可取消，只做本调用方竞速与清理。
      if (cancelId) rememberMusicUrlCancel(cancelId, callerToken, key);
      wrapped = raceWithCancel(prev, callerToken).then(
        (r) => { if (cancelId) { const rec = musicUrlCancelMap.get(cancelId); if (rec && rec.token === callerToken) musicUrlCancelMap.delete(cancelId); } return r; },
        (e) => { if (cancelId) { const rec = musicUrlCancelMap.get(cancelId); if (rec && rec.token === callerToken) musicUrlCancelMap.delete(cancelId); } throw e; }
      );
    }
    const mergedAt = Date.now();
    recordHealthEvent({ event: "merged_inflight", traceId, platform: source, quality, ok: true, reason: "inflight_merge" });
    return wrapped.then(
      (res) => {
        recordHealthEvent({ event: "merged_result", traceId, platform: source, quality, ok: true, reason: "inflight_merge", latencyMs: Date.now() - mergedAt });
        return res;
      },
      (err) => {
        recordHealthEvent({ event: "merged_result", traceId, platform: source, quality, ok: false, code: (err && err.code) || "UNKNOWN", reason: "inflight_merge", latencyMs: Date.now() - mergedAt });
        throw err;
      }
    );
  }
  const sharedToken = createCancelToken();
  const task = getUrlWithCrossPlatformFallback(source, info.musicInfo, quality, traceId, sharedToken, strictOpts)
    .catch(err => Promise.reject(normalizeErrCode(err)));
  const entry = { task, sharedToken, waiters: new Set(), settled: false };
  inflightUrl.set(key, task);
  musicUrlInflightEntries.set(key, entry);
  const done = () => {
    entry.settled = true;
    if (inflightUrl.get(key) === task) inflightUrl.delete(key);
    if (musicUrlInflightEntries.get(key) === entry) musicUrlInflightEntries.delete(key);
  };
  task.then(done, done);
  return bindMusicUrlCaller(entry, callerToken, cancelId, key);
}

module.exports = { handleRequest };
