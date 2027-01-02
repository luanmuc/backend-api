// ============================================================
// v9.10.0 业务层 · 20-race-first（竞速首胜：分批启动 / 搜索匹配等待 ID 匹配 / 预算硬截止 / 取消落败）
// v9.15.0：移除静态 verified 优先；改为 matchMode="search" 源即使先成功也只做候选，
//          在 raceMatchWaitMs 窗口内等待尚未结束/尚未启动的 ID 匹配源，避免跨平台搜索兜底抢答。
// v10.15.0（墨澜/拾光/杰翔机制吸收）：实际交付档低于请求档的结果也只做候选，
//          在窗口内等待仍在飞/尚未启动的同档 ID 源，避免 128k 抢跑本可交付的 FLAC。
// v10.18.0（R165 音质全流程修复）：显式请求档的降档候选不得在 600ms 窗口后抢跑——
//          必须等同档主源全部结束失败（或预算截止）；否则慢速真无损会被快降档取消。
// v10.19.4（R179 恢复秒播）：撤回上面的无限等待——用户手动随机点歌没有预热，不能被慢速主源
//          拖到 3~4 秒。降档候选最多等 raceMatchWaitMs（默认 600ms）；窗口内精确档/更高 rank
//          候选到达仍优先，窗口到期立即用已就绪候选开播，并保留真实交付档标签。
// v10.20.0（R180 竞速优化）：首批按「ID 主源优先于搜索源、非后批优先于后批」稳定排序；
//          搜索+降档候选只等 raceSearchDowngradeWaitMs（300ms），ID 降档候选仍等 matchWaitMs；
//          候选 rank 提升时按首候选时间重新计算剩余窗口，不重复吃满窗口。结算打点记录耗时便于调参。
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
  const searchDowngradeWaitMs = Math.max(0, Number(opts.searchDowngradeWaitMs !== undefined ? opts.searchDowngradeWaitMs : 300));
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
  // R180：稳定排序，保证首批优先启动 ID 主源（matchMode!=search 且 batch=1）。
  // 同优先级保持调用方健康分顺序，不打乱既有健康排序。
  const racePriority = (item) => {
    const h = (item && item.handler) || {};
    return ((h.matchMode === "search") ? 1 : 0) + ((Number(h.batch || 1) > 1) ? 2 : 0);
  };
  const orderedLaunchers = launchers
    .map((item, idx) => ({ item, idx, prio: racePriority(item) }))
    .sort((a, b) => a.prio - b.prio || a.idx - b.idx)
    .map(x => x.item);
  return new Promise((resolve, reject) => {
    const enteredAt = Date.now();
    const budgetMs = Math.max(0, Math.round(deadline - enteredAt));
    let settled = false;
    let offOuterCancel = null;
    const cancelTokens = orderedLaunchers.map(() => createCancelToken());
    const cancelAll = (why) => { for (const t of cancelTokens) t.cancel(why); };
    let started = 0;
    let pending = 0;
    let primaryPending = 0;
    let primaryStarted = 0;
    // v9.15.0：matchMode="id" 的候选是主证据；search（无平台锚点/按歌名匹配）只作兜底候选。
    // 旧实现用静态 verified 字段做同一件事，导致仅 suyinKuwo 带 verified=true 就全平台插队。
    const isPrimaryLauncher = (item) => !(item && item.handler && item.handler.matchMode === "search");
    const primaryTotal = orderedLaunchers.filter(isPrimaryLauncher).length;
    let batchTimer = null
    let candidate = null
    let candidateRank = -1
    let waiter = null
    let waiterRank = -1
    let firstCandidateAt = 0
    let budgetTimer = null
    const errs = []
    const primaryRemainingNow = () => primaryPending > 0 || primaryStarted < primaryTotal
    // v10.19.4（R179 恢复秒播）：候选结算按 rank 选优，但等待时间有界：
    // - rank 3（ID+精确）立即首胜；
    // - rank 2/1/0 只要还有主源在飞或未启动批次，最多等 matchWaitMs；
    //   窗口内更高 rank 成功会替换 candidate；窗口到期立即结算，不再无限等慢速同档源。
    const waitLimitFor = (rank) => rank <= 0 ? Math.min(matchWaitMs, searchDowngradeWaitMs) : matchWaitMs
    const settleCandidateIfReady = (fromWindow) => {
      if (settled || !candidate) return
      const waitLimit = waitLimitFor(candidateRank)
      if (!fromWindow && waitLimit > 0 && primaryRemainingNow()) {
        // 窗口从首个候选到达起算；候选 rank 提升时按新上限重算剩余时间，避免提前结算。
        if (!waiter || waiterRank < candidateRank) {
          if (waiter) { clearTimeout(waiter); waiter = null; }
          const elapsed = firstCandidateAt ? Math.max(0, Date.now() - firstCandidateAt) : 0
          const remain = Math.max(0, waitLimit - elapsed)
          waiterRank = candidateRank
          waiter = setTimeout(() => {
            waiter = null
            waiterRank = -1
            if (!settled && candidate) settleWithLog(candidate, "window")
          }, remain)
        }
        return
      }
      settleWithLog(candidate, fromWindow ? "window" : "no_primary")
    }
    const total = orderedLaunchers.length;
    const publicResult = (res, url, source) => {
      const out = { url, source: source || "" };
      if (res && typeof res === "object") {
        if (res.deliveredQuality) out.deliveredQuality = res.deliveredQuality;
        if (typeof res.exactQuality === "boolean") out.exactQuality = res.exactQuality;
      }
      return out;
    };
    const detachOuterCancel = () => { if (offOuterCancel) { offOuterCancel(); offOuterCancel = null; } };
    const settleWithLog = (val, why) => {
      const waitedMs = firstCandidateAt ? Math.max(0, Date.now() - firstCandidateAt) : 0;
      logDebug(`[竞速] 结算: 源=${(val && val.source) || "未知"} rank=${candidateRank} 首候选=${firstCandidateAt ? Math.max(0, firstCandidateAt - enteredAt) : 0}ms 等待=${waitedMs}ms 原因=${why}`);
      settle(val);
    };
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
      const item = orderedLaunchers[i];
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
          if (!firstCandidateAt) firstCandidateAt = Date.now();
          if (rank === 3) return settleWithLog(settledResult, "exact_first");
          if (rank > candidateRank) {
            candidate = settledResult;
            candidateRank = rank;
          }
          settleCandidateIfReady(false);
        },
        (e) => {
          pending -= 1;
          if (isPrimary) primaryPending -= 1;
          errs.push(e);
          if (settled) return;
          if (candidate) settleCandidateIfReady(false);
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
      if (candidate) return settleWithLog(candidate, "budget");
      fail(new Error(`${ERROR_CODES.BUDGET_EXHAUSTED}: 竞速预算耗尽(${budgetMs}ms)`));
    }, Math.max(deadline - Date.now(), 0));
  });
}

module.exports = { raceFirst };
