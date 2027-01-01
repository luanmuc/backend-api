// ============================================================
// v9.10.0 业务层 · 20-race-first（竞速首胜：分批启动 / 搜索匹配等待 ID 匹配 / 预算硬截止 / 取消落败）
// v9.15.0：移除静态 verified 优先；改为 matchMode="search" 源即使先成功也只做候选，
//          在 raceMatchWaitMs 窗口内等待尚未结束/尚未启动的 ID 匹配源，避免跨平台搜索兜底抢答。
// v10.15.0（墨澜/拾光/杰翔机制吸收）：实际交付档低于请求档的结果也只做候选，
//          在窗口内等待仍在飞/尚未启动的同档 ID 源，避免 128k 抢跑本可交付的 FLAC。
// v10.18.0（R165 音质全流程修复）：显式请求档的降档候选不得在 600ms 窗口后抢跑——
//          必须等同档主源全部结束失败（或预算截止）；否则慢速真无损会被快降档取消。
// 从 19-dispatch 按职责拆出：纯并发竞速调度，不读写熔断/健康账本；由 19-dispatch 再导出。
// ============================================================
const { ERROR_CODES } = require("./02-error-codes.js");
const { cfg } = require("./02-config.js");
const { logDebug } = require("./01-log.js");
const { createCancelToken, canceledError } = require("./04-cancel.js");

function raceFirst(launchers, opts = {}) {
  const batchSize = Math.max(1, Number(opts.batchSize || cfg('raceBatchSize', 3)));
  const staggerMs = Math.max(0, Number(opts.staggerMs !== undefined ? opts.staggerMs : cfg('raceBatchStaggerMs', 300)));
  const matchWaitMs = Math.max(0, Number(opts.matchWaitMs !== undefined ? opts.matchWaitMs : cfg('raceMatchWaitMs', 600)));
  const deadline = Number(opts.deadline || (Date.now() + cfg('raceBudgetMs', 12000)));
  if (!launchers || launchers.length === 0) {
    // v9.1.6（K30，B 方案）：链为空多半是「这条歌缺该源认的标识」，不是「歌不存在」。
    // 旧实现抛裸 NOT_FOUND 且不设 code → 落到 NETWORK_ERROR → App 当网络抖动不停重试，
    // 而真实情况是再怎么重试也不会好（缺 id 不会自己长出来）。明确标成 PARAM_ERROR。
    const emptyErr = new Error(`${ERROR_CODES.PARAM_ERROR}: 无可竞速的音源（该平台所有源都缺少本首歌所需的标识）`);
    emptyErr.code = ERROR_CODES.PARAM_ERROR;
    return Promise.reject(emptyErr);
  }
  const outerCancelToken = opts.cancelToken || null;
  if (outerCancelToken && outerCancelToken.canceled) {
    return Promise.reject(canceledError(outerCancelToken.reason || "outer_canceled"));
  }
  return new Promise((resolve, reject) => {
    const enteredAt = Date.now();
    const budgetMs = Math.max(0, Math.round(deadline - enteredAt));
    let settled = false;
    let offOuterCancel = null;
    const cancelTokens = launchers.map(() => createCancelToken());
    const cancelAll = (why) => { for (const t of cancelTokens) t.cancel(why); };
    let started = 0;
    let pending = 0;
    let primaryPending = 0;
    let primaryStarted = 0;
    // v9.15.0：matchMode="id" 的候选是主证据；search（无平台锚点/按歌名匹配）只作兜底候选。
    // 旧实现用静态 verified 字段做同一件事，导致仅 suyinKuwo 带 verified=true 就全平台插队。
    const isPrimaryLauncher = (item) => !(item && item.handler && item.handler.matchMode === "search");
    const primaryTotal = launchers.filter(isPrimaryLauncher).length;
    let batchTimer = null
    let candidate = null
    let candidateRank = -1
    let waiter = null
    let budgetTimer = null
    const errs = []
    const clearWaiter = () => { if (waiter) { clearTimeout(waiter); waiter = null } }
    const primaryRemainingNow = () => primaryPending > 0 || primaryStarted < primaryTotal
    // v10.18.0：候选结算时机按档位质量与身份分级：
    // - rank 3（ID+精确）立即首胜；
    // - rank 2（ID+降档）等同档主源全部结束/未启动批次跑完，绝不按 matchWaitMs 抢跑；
    // - rank 1（搜索+精确）保留 matchWaitMs 窗口等 ID 主源，保证身份优先；
    // - rank 0（搜索+降档）等全部候选结束，避免抢跑仍在飞的搜索精确源。
    const settleCandidateIfReady = () => {
      if (settled || !candidate) return
      if (candidateRank === 2) {
        if (!primaryRemainingNow()) settle(candidate)
        return
      }
      if (candidateRank === 1) {
        if (!primaryRemainingNow() || matchWaitMs <= 0) return settle(candidate)
        if (!waiter) {
          waiter = setTimeout(() => {
            waiter = null
            if (!settled && candidate) settle(candidate)
          }, matchWaitMs)
        }
        return
      }
      if (pending === 0 && started >= total) settle(candidate)
    }
    const total = launchers.length;
    const publicResult = (res, url, source) => {
      const out = { url, source: source || "" };
      if (res && typeof res === "object") {
        if (res.deliveredQuality) out.deliveredQuality = res.deliveredQuality;
        if (typeof res.exactQuality === "boolean") out.exactQuality = res.exactQuality;
      }
      return out;
    };
    const detachOuterCancel = () => { if (offOuterCancel) { offOuterCancel(); offOuterCancel = null; } };
    const settle = (val) => {
      if (settled) return;
      settled = true;
      detachOuterCancel();
      cancelAll("race_winner");
      if (waiter) { clearTimeout(waiter); waiter = null; }
      if (batchTimer) { clearTimeout(batchTimer); batchTimer = null; }
      if (budgetTimer) { clearTimeout(budgetTimer); budgetTimer = null; }
      resolve(val);
    };
    const fail = (err) => {
      if (settled) return;
      settled = true;
      detachOuterCancel();
      cancelAll("race_failed");
      if (waiter) { clearTimeout(waiter); waiter = null; }
      if (batchTimer) { clearTimeout(batchTimer); batchTimer = null; }
      if (budgetTimer) { clearTimeout(budgetTimer); budgetTimer = null; }
      reject(err);
    };
    if (outerCancelToken) {
      offOuterCancel = outerCancelToken.onCancel((why) => {
        cancelAll(why || "outer_canceled");
        const err = canceledError(why || "outer_canceled");
        err.code = ERROR_CODES.CANCELED;
        fail(err);
      });
    }
    const startOne = (i) => {
      const item = launchers[i];
      const h = (item && item.handler) || null;
      const run = typeof item === "function" ? item : (item && item.run);
      const isPrimary = isPrimaryLauncher(item);
      started += 1;
      pending += 1;
      if (isPrimary) { primaryPending += 1; primaryStarted += 1; }
      Promise.resolve().then(() => run(cancelTokens[i])).then(
        (res) => {
          pending -= 1;
          if (isPrimary) primaryPending -= 1;
          if (settled) return;
          const url = (res && typeof res === "object" && res.url) ? res.url : res;
          const source = (res && typeof res === "object" && res.source) ? res.source : ((h && h.id) || "");
          const exactQuality = !(res && typeof res === "object" && res.exactQuality === false);
          // 排序：ID 身份优先，其次实交付档：ID+精确档(3) > ID+降档(2) > 搜索+精确档(1) > 搜索+降档(0)。
          // 只有 ID+精确档可以直接首胜；其余先做候选，给能交同档的主源留窗口。
          const rank = (isPrimary ? 2 : 0) + (exactQuality ? 1 : 0);
          logDebug(`[竞速] 候选成功: 源=${source || "未知"} matchMode=${isPrimary ? "id" : "search"} 实交付档=${exactQuality ? "精确" : "降档"}`);
          const settledResult = publicResult(res, url, source);
          if (rank === 3) return settle(settledResult);
          if (rank > candidateRank) {
            candidate = settledResult;
            candidateRank = rank;
            if (candidateRank === 2) clearWaiter();
          }
          settleCandidateIfReady();
        },
        (e) => {
          pending -= 1;
          if (isPrimary) primaryPending -= 1;
          errs.push(e);
          if (settled) return;
          if (candidate) {
            if (candidateRank === 2) {
              if (!primaryRemainingNow()) return settle(candidate);
            } else if (candidateRank === 1) {
              if (matchWaitMs <= 0 || !primaryRemainingNow()) return settle(candidate);
            } else if (pending === 0 && started >= total) {
              return settle(candidate);
            }
          }
          if (pending === 0 && started >= total) {
            logDebug(`[竞速] 候选全败: ${errs.length} 个: ${errs.map(x => String((x && x.message) || "")).join(" | ")}`);
            return fail({ allFailed: true, errors: errs });
          }
        }
      );
    };
    const launchBatch = () => {
      if (settled) return;
      const endIdx = Math.min(started + batchSize, total);
      while (started < endIdx) startOne(started);
      if (started < total) batchTimer = setTimeout(launchBatch, staggerMs);
    };
    launchBatch();
    budgetTimer = setTimeout(() => {
      budgetTimer = null;
      if (settled) return;
      if (candidate) return settle(candidate);
      fail(new Error(`${ERROR_CODES.BUDGET_EXHAUSTED}: 竞速预算耗尽(${budgetMs}ms)`));
    }, Math.max(deadline - Date.now(), 0));
  });
}

module.exports = { raceFirst };
