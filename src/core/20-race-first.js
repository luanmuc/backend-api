// ============================================================
// v9.10.0 业务层 · 20-race-first（竞速首胜：分批启动 / 搜索匹配等待 ID 匹配 / 预算硬截止 / 取消落败）
// v9.15.0：移除静态 verified 优先；改为 matchMode="search" 源即使先成功也只做候选，
//          在 raceMatchWaitMs 窗口内等待尚未结束/尚未启动的 ID 匹配源，避免跨平台搜索兜底抢答。
// 从 19-dispatch 按职责拆出：纯并发竞速调度，不读写熔断/健康账本；由 19-dispatch 再导出。
// ============================================================
const { ERROR_CODES } = require("./02-error-codes.js");
const { cfg } = require("./02-config.js");
const { logDebug } = require("./01-log.js");
const { createCancelToken } = require("./04-cancel.js");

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
  return new Promise((resolve, reject) => {
    const enteredAt = Date.now();
    const budgetMs = Math.max(0, Math.round(deadline - enteredAt));
    let settled = false;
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
    let batchTimer = null;
    let candidate = null;
    let waiter = null;
    let budgetTimer = null;
    const errs = [];
    const total = launchers.length;
    const settle = (val) => {
      if (settled) return;
      settled = true;
      cancelAll("race_winner");
      if (waiter) { clearTimeout(waiter); waiter = null; }
      if (batchTimer) { clearTimeout(batchTimer); batchTimer = null; }
      if (budgetTimer) { clearTimeout(budgetTimer); budgetTimer = null; }
      resolve(val);
    };
    const fail = (err) => {
      if (settled) return;
      settled = true;
      cancelAll("race_failed");
      if (waiter) { clearTimeout(waiter); waiter = null; }
      if (batchTimer) { clearTimeout(batchTimer); batchTimer = null; }
      if (budgetTimer) { clearTimeout(budgetTimer); budgetTimer = null; }
      reject(err);
    };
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
          logDebug(`[竞速] 候选成功: 源=${source || "未知"} matchMode=${isPrimary ? "id" : "search"}`);
          if (isPrimary) return settle({ url, source: source || "" });
          // 搜索匹配先成功：只保存候选，给仍在飞/尚未启动的 ID 匹配源一个窗口。
          if (!candidate) {
            candidate = { url, source: source || "" };
            const primaryRemaining = primaryPending > 0 || primaryStarted < primaryTotal;
            if (matchWaitMs > 0 && primaryRemaining) {
              waiter = setTimeout(() => { waiter = null; if (!settled && candidate) settle(candidate); }, matchWaitMs);
            } else {
              settle(candidate);
            }
          }
        },
        (e) => {
          pending -= 1;
          if (isPrimary) primaryPending -= 1;
          errs.push(e);
          if (settled) return;
          if (candidate) {
            const primaryRemaining = primaryPending > 0 || primaryStarted < primaryTotal;
            if (matchWaitMs <= 0 || !primaryRemaining) return settle(candidate);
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
