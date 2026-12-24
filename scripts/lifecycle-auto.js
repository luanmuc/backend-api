#!/usr/bin/env node
/**
 * scripts/lifecycle-auto.js —— v10.9.0 源生命周期自动裁决器（证据驱动，无网络）
 *
 * 输入：manifest（src/providers/index.js）+ docs/chain-sample.jsonl（每日出链抽样证据）
 * 输出：逐源自动裁决 + 改单草案 + 下一步命令；`--json`/`--out` 机器可读。
 *
 * 口径（与 docs/SOURCE_LIFECYCLE.md 对齐，全部只给裁决/草案，不直接改 manifest）：
 *   active + defaultEnabled：
 *     连续全失败 >= 7 天 → demote（active→probation，退观察期，释放 active 名额）
 *     连续全失败 >= 3 天 → sleep（defaultEnabled=false，保留 active/链位，进 resurrect 队列）
 *     7 日样本 >= 5 且成功率 < 50% → sleep（low-success-rate）
 *   active + !defaultEnabled（休眠中）：
 *     auth 非 none → 不自动恢复（auth-required）
 *     连续通过 >= 3 天，或 7 日成功率 >= 80% 且样本 >= 3 天 → revive
 *     连续失败 >= 7 天 → retire-review
 *   probation：
 *     观察期 < 7 天 → hold（observing）
 *     7 日样本不足 → hold（insufficient-evidence）
 *     连续失败 >= 3 天或 7 日成功率 < 80% → retire-review
 *     达标且 active 名额未满 → promote；名额满 → promote-blocked（active-slot-full）
 *
 * 证据新鲜度：以 <= --now 的最新抽样日为锚；距 --now 超过 3 天一律 hold（stale-evidence）。
 * 用法：
 *   node scripts/lifecycle-auto.js
 *   node scripts/lifecycle-auto.js --now 2026-12-23 --json
 *   node scripts/lifecycle-auto.js --chain /path/chain-sample.jsonl --out lifecycle.json
 *   node scripts/lifecycle-auto.js --strict   # 存在可执行裁决时 exit 1
 */
'use strict';

const fs = require('fs');
const path = require('path');
const manifestDefault = require('../src/providers/index.js');
const { BUDGET } = require('./source-inventory.js');
const { isPlayableLabel } = require('./lib/playable.js');
const { reviewState } = require('./source-pipeline.js');

const DAY_MS = 24 * 3600 * 1000;
const CHAIN_PATH = path.join(__dirname, '..', 'docs', 'chain-sample.jsonl');
const THRESHOLDS = {
  windowDays: 7,
  sleepFailDays: 3,
  demoteFailDays: 7,
  sleepMinSamples: 5,
  sleepLowRate: 50,
  revivePassDays: 3,
  reviveMinRate: 80,
  reviveMinSampleDays: 3,
  promoteMinDays: 7,
  promoteMinRate: 80,
  staleDays: 3,
};
const ACTIONABLE = new Set(['sleep', 'demote', 'revive', 'promote', 'retire-review']);

function parseYmd(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return NaN;
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(ms);
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return NaN;
  return ms;
}
function ymd(ms) { return new Date(ms).toISOString().slice(0, 10); }
function prevDay(date) { return ymd(parseYmd(date) - DAY_MS); }
function addDays(date, n) { return ymd(parseYmd(date) + n * DAY_MS); }
function daysBetween(a, b) { return Math.floor((parseYmd(b) - parseYmd(a)) / DAY_MS); }

function toMs(now) {
  if (now === undefined || now === null) return Date.now();
  if (now instanceof Date) return now.getTime();
  if (typeof now === 'number') return now;
  const s = String(now);
  const ms = parseYmd(s);
  if (Number.isFinite(ms)) return ms;
  const p = Date.parse(s);
  if (!Number.isFinite(p)) throw new Error(`无效 now：${String(now)}`);
  return p;
}

function normalizeRows(rows) {
  const out = [];
  for (const r of (Array.isArray(rows) ? rows : [])) {
    if (!r || !r.date || !r.src) continue;
    if (!Number.isFinite(parseYmd(r.date))) continue;
    const rawOk = !!r.ok;
    const playable = isPlayableLabel(r.playable);
    const ok = rawOk && playable;
    out.push({
      ...r,
      ok,
      code: rawOk && !playable ? 'NOT_PLAYABLE' : (r.code || (ok ? 'OK' : 'ERR')),
      msg: rawOk && !playable ? (r.msg || '未通过可播口径') : (r.msg || ''),
    });
  }
  return out;
}

function groupRows(rows) {
  const bySrc = new Map();
  for (const r of rows) {
    if (!bySrc.has(r.src)) bySrc.set(r.src, new Map());
    const days = bySrc.get(r.src);
    if (!days.has(r.date)) days.set(r.date, []);
    days.get(r.date).push(r);
  }
  return bySrc;
}

function metricsFor(days, anchorDate) {
  if (!days || !days.size) {
    return { hasRows: false, lastDate: null, sampleDays: 0, totalRows: 0, okRows: 0, successRate: null,
      failStreakDays: 0, passStreakDays: 0, lastCode: null, lastMsg: '' };
  }
  const windowStart = addDays(anchorDate, -(THRESHOLDS.windowDays - 1));
  let totalRows = 0, okRows = 0, sampleDays = 0;
  for (const [date, list] of days) {
    if (date < windowStart || date > anchorDate) continue;
    sampleDays += 1;
    totalRows += list.length;
    okRows += list.filter(r => r.ok).length;
  }
  let failStreakDays = 0, passStreakDays = 0;
  let d = anchorDate;
  while (days.has(d)) {
    const list = days.get(d);
    if (!list.length || list.some(r => r.ok)) break;
    failStreakDays += 1;
    d = prevDay(d);
  }
  d = anchorDate;
  while (days.has(d)) {
    const list = days.get(d);
    if (!list.length || list.some(r => !r.ok)) break;
    passStreakDays += 1;
    d = prevDay(d);
  }
  const sortedDates = [...days.keys()].sort();
  const lastDate = sortedDates[sortedDates.length - 1] || null;
  const lastRows = lastDate ? days.get(lastDate) : [];
  const lastBad = lastRows.find(r => !r.ok) || lastRows[0] || null;
  return {
    hasRows: true, lastDate, sampleDays, totalRows, okRows,
    successRate: totalRows ? Math.round(okRows / totalRows * 1000) / 10 : null,
    failStreakDays, passStreakDays,
    lastCode: lastBad ? lastBad.code : null,
    lastMsg: lastBad ? (lastBad.msg || '') : '',
  };
}

function hold(reason, detail) { return { action: 'hold', reason, detail: detail || '' }; }

function decideProvider(provider, metrics, ctx) {
  const today = ctx.today;
  const auth = provider.auth || 'none';
  if (ctx.stale) return hold('stale-evidence', `最新抽样日 ${ctx.anchorDate || '无'}，距 ${today} 超过 ${THRESHOLDS.staleDays} 天`);
  if (!metrics.hasRows) return hold('no-data', '窗口内无该源出链抽样');

  if (provider.lifecycle === 'active' && provider.defaultEnabled === true) {
    if (metrics.failStreakDays >= THRESHOLDS.demoteFailDays) {
      return { action: 'demote', reason: 'fail-streak-7d', detail: `连续 ${metrics.failStreakDays} 天出链抽样全失败，按退出线降为 probation 复核` };
    }
    if (metrics.failStreakDays >= THRESHOLDS.sleepFailDays) {
      return { action: 'sleep', reason: 'fail-streak-3d', detail: `连续 ${metrics.failStreakDays} 天出链抽样全失败，先默认休眠` };
    }
    if (metrics.totalRows >= THRESHOLDS.sleepMinSamples && metrics.successRate !== null && metrics.successRate < THRESHOLDS.sleepLowRate) {
      return { action: 'sleep', reason: 'low-success-rate', detail: `7 日成功率 ${metrics.successRate}% < ${THRESHOLDS.sleepLowRate}%（样本 ${metrics.totalRows}）` };
    }
    if (metrics.successRate !== null && metrics.successRate < THRESHOLDS.reviveMinRate) {
      return hold('watch', `7 日成功率 ${metrics.successRate}% < ${THRESHOLDS.reviveMinRate}%`);
    }
    return hold('healthy', metrics.successRate === null ? '无窗口样本' : `7 日成功率 ${metrics.successRate}%`);
  }

  if (provider.lifecycle === 'active' && provider.defaultEnabled === false) {
    if (auth !== 'none') return hold('auth-required', `auth=${auth}，凭据源不得自动恢复默认开启`);
    if (metrics.passStreakDays >= THRESHOLDS.revivePassDays) {
      return { action: 'revive', reason: 'pass-streak-3d', detail: `连续 ${metrics.passStreakDays} 天通过，休眠源恢复默认开启` };
    }
    if (metrics.sampleDays >= THRESHOLDS.reviveMinSampleDays && metrics.successRate !== null && metrics.successRate >= THRESHOLDS.reviveMinRate) {
      return { action: 'revive', reason: 'recovery-rate-80', detail: `7 日成功率 ${metrics.successRate}% ≥ ${THRESHOLDS.reviveMinRate}%（样本 ${metrics.sampleDays} 天）` };
    }
    if (metrics.failStreakDays >= THRESHOLDS.demoteFailDays) {
      return { action: 'retire-review', reason: 'sleeping-fail-7d', detail: `休眠源连续 ${metrics.failStreakDays} 天全失败，发起退役评审` };
    }
    return hold('awaiting-recovery', `连续通过 ${metrics.passStreakDays} 天 / 7 日成功率 ${metrics.successRate === null ? '-' : metrics.successRate + '%'}`);
  }

  if (provider.lifecycle === 'probation') {
    const admitted = provider.admittedAt && Number.isFinite(parseYmd(provider.admittedAt)) ? daysBetween(provider.admittedAt, today) : 0;
    if (admitted < THRESHOLDS.promoteMinDays) return hold('observing', `观察期 ${admitted}/${THRESHOLDS.promoteMinDays} 天`);
    if (metrics.sampleDays < THRESHOLDS.reviveMinSampleDays || metrics.successRate === null) {
      return hold('insufficient-evidence', `窗口样本 ${metrics.sampleDays} 天，不足以转正裁决`);
    }
    if (metrics.failStreakDays >= THRESHOLDS.sleepFailDays || metrics.successRate < THRESHOLDS.promoteMinRate) {
      return { action: 'retire-review', reason: 'probation-failed', detail: `观察期达标失败：成功率 ${metrics.successRate}% / 连续失败 ${metrics.failStreakDays} 天` };
    }
    if (auth === 'card' || auth === 'paid') {
      return { action: 'promote-blocked', reason: 'auth-policy-review', detail: `auth=${auth}，转正需人工确认免费可用兜底` };
    }
    if (!ctx.slotAvailable) {
      return { action: 'promote-blocked', reason: 'active-slot-full', detail: `active 名额已满（${ctx.active}/${ctx.budgetActive}），需一进一出先腾名额` };
    }
    return { action: 'promote', reason: 'probation-passed', detail: `观察 ${admitted} 天 / 成功率 ${metrics.successRate}% / 连续通过 ${metrics.passStreakDays} 天` };
  }

  return hold('unknown-lifecycle', `未知 lifecycle=${provider.lifecycle}`);
}

function editsFor(action, p, today) {
  const file = `src/providers/${p.id}.js`;
  if (action === 'sleep') {
    return [
      { file, field: 'defaultEnabled', from: true, to: false },
      { file: 'src/providers/generated.js', note: 'npm run manifest:gen 自动重生（SOURCE_TOGGLES 等）' },
    ];
  }
  if (action === 'demote') {
    return [
      { file, field: 'lifecycle', from: 'active', to: 'probation' },
      { file, field: 'defaultEnabled', from: true, to: false },
      { file, field: 'chain', action: 'remove' },
      { file, field: 'admittedAt', to: today },
      { file: 'scripts/source-inventory.js', field: 'BUDGET / ACTIVE_ALLOWLIST', note: '一进一出：active-1 / probation+1 并同步冻结名单' },
      { file: 'docs/SOURCE_REGISTRY.md', note: '同步源登记表与预算，并按 SOURCE_RETIREMENT.md 留痕' },
    ];
  }
  if (action === 'revive') {
    return [
      { file, field: 'defaultEnabled', from: false, to: true },
      { file: 'src/providers/generated.js', note: 'npm run manifest:gen 自动重生（SOURCE_TOGGLES 等）' },
    ];
  }
  if (action === 'promote') {
    return [
      { file, field: 'lifecycle', from: 'probation', to: 'active' },
      { file, field: 'defaultEnabled', from: false, to: true },
      { file, field: 'chain', note: '按平台/音质补回链位（一进一出已确认名额）' },
      { file, field: 'reviewAt', to: today },
      { file: 'scripts/source-inventory.js', field: 'BUDGET / ACTIVE_ALLOWLIST', note: '一进一出：active+1 / probation-1 并同步冻结名单' },
    ];
  }
  if (action === 'promote-blocked') {
    return [{ file: 'scripts/source-inventory.js', field: 'BUDGET / ACTIVE_ALLOWLIST', note: '先降级/退役一个 active 腾出名额（一进一出）' }];
  }
  if (action === 'retire-review') {
    return [
      { file: 'docs/SOURCE_RETIREMENT.md', note: '补退役评审证据（连续失败/成功率/起止日期）' },
      { file, note: '按退出线五条确认：退役删除 / 续期一次 14 天（记录理由）' },
    ];
  }
  return [];
}

function nextFor(action, p, today) {
  if (action === 'sleep') return `先 node scripts/source-audit.js --only=${(p.platforms || [])[0] || 'kw'} 复核 → 改 src/providers/${p.id}.js defaultEnabled:false → npm run manifest:gen → npm test（保留能力，源列表可手动开启；进入 resurrect 队列）`;
  if (action === 'demote') return `先复核 → 按 SOURCE_LIFECYCLE 降为 probation（去链位、defaultEnabled:false、admittedAt:${today}），同步 BUDGET/ACTIVE_ALLOWLIST/SOURCE_REGISTRY/SOURCE_RETIREMENT → source-inventory --check → npm test`;
  if (action === 'revive') return `先复核 → 改 src/providers/${p.id}.js defaultEnabled:true → npm run manifest:gen → 跑 source-audit 与 npm test，确认恢复默认开启`;
  if (action === 'promote') return `先复核 → 按 SOURCE_LIFECYCLE 转正（lifecycle:active、补 chain 位次、同步 BUDGET/ACTIVE_ALLOWLIST/SOURCE_REGISTRY/CHANGELOG）→ source-inventory --check → npm test`;
  if (action === 'promote-blocked') return '先按一进一出降级/退役一个 active 腾名额，再重跑 node scripts/lifecycle-auto.js 获取 promote 裁决';
  if (action === 'retire-review') return `按 SOURCE_LIFECYCLE 退出线走退役评审（或 probation 最多续期 14 天并记录理由）；在 docs/SOURCE_RETIREMENT.md 留证据后执行退役五步`;
  if (action === 'hold') return '';
  return '';
}

function evaluateLifecycle(options = {}) {
  const manifest = Array.isArray(options.manifest) ? options.manifest : manifestDefault.all;
  const rawRows = Array.isArray(options.rows) ? options.rows : [];
  const nowMs = toMs(options.now);
  const today = ymd(nowMs);
  const rows = normalizeRows(rawRows).filter(r => r.date <= today);
  const bySrc = groupRows(rows);
  const dates = [...new Set(rows.map(r => r.date))].sort();
  const anchorDate = dates.length ? dates[dates.length - 1] : null;
  const gapDays = anchorDate ? Math.max(0, daysBetween(anchorDate, today)) : null;
  const stale = !anchorDate || gapDays > THRESHOLDS.staleDays;
  const budgetActive = Number(options.budgetActive || BUDGET.active || 19);
  const activeCount = manifest.filter(p => p.lifecycle === 'active').length;
  const probationCount = manifest.filter(p => p.lifecycle === 'probation').length;
  const slotAvailable = activeCount < budgetActive;
  const ctx = { today, anchorDate, gapDays, stale, slotAvailable, active: activeCount, probation: probationCount, budgetActive };

  const items = [];
  for (const p of manifest) {
    const metrics = metricsFor(bySrc.get(p.id), anchorDate);
    const dec = decideProvider(p, metrics, ctx);
    const rv = reviewState(p, nowMs);
    items.push({
      id: p.id,
      name: p.name || p.id,
      lifecycle: p.lifecycle,
      defaultEnabled: !!p.defaultEnabled,
      auth: p.auth || 'none',
      platforms: p.platforms || [],
      action: dec.action,
      reason: dec.reason,
      detail: dec.detail || '',
      actionable: ACTIONABLE.has(dec.action),
      metrics,
      review: rv,
      edits: editsFor(dec.action, p, today),
      next: nextFor(dec.action, p, today),
    });
  }

  const summary = {
    total: items.length,
    actionable: items.filter(x => x.actionable).length,
    sleep: items.filter(x => x.action === 'sleep').length,
    demote: items.filter(x => x.action === 'demote').length,
    revive: items.filter(x => x.action === 'revive').length,
    promote: items.filter(x => x.action === 'promote').length,
    'promote-blocked': items.filter(x => x.action === 'promote-blocked').length,
    'retire-review': items.filter(x => x.action === 'retire-review').length,
    hold: items.filter(x => x.action === 'hold').length,
  };
  return {
    generatedAt: new Date(nowMs).toISOString(),
    today,
    anchorDate,
    gapDays,
    stale,
    thresholds: THRESHOLDS,
    quota: {
      total: manifest.length,
      active: activeCount,
      probation: probationCount,
      budgetTotal: Number(options.budgetTotal || BUDGET.total || 19),
      budgetActive,
      budgetProbation: Number(options.budgetProbation ?? BUDGET.probation ?? 0),
      slotAvailable,
    },
    summary,
    items,
  };
}

function renderText(r) {
  const L = [];
  L.push(`===== 生命周期自动裁决（${r.today}，证据日 ${r.anchorDate || '无'}${r.stale ? '，证据过期' : ''}）=====`);
  L.push(`源 ${r.summary.total} | 可执行 ${r.summary.actionable} | sleep ${r.summary.sleep} / demote ${r.summary.demote} / revive ${r.summary.revive} / promote ${r.summary.promote} / promote-blocked ${r.summary['promote-blocked']} / retire-review ${r.summary['retire-review']} / hold ${r.summary.hold} | active ${r.quota.active}/${r.quota.budgetActive}、probation ${r.quota.probation}/${r.quota.budgetProbation}`);
  L.push('裁决口径：连续 3 天全失败→休眠；连续 7 天全失败→降级 probation；休眠源连续 3 天通过/7 日≥80%→恢复；probation 满 7 天且 7 日≥80%→转正；全部只出改单草案，不改 manifest。');
  L.push('');
  const tag = x => `[${x.action}] ${x.id}（${x.lifecycle}${x.defaultEnabled ? '/默认开' : '/默认关'}）${x.reason}`;
  const line = x => {
    const m = x.metrics;
    const ev = !m.hasRows ? '无抽样' : `证据日 ${r.anchorDate}，7日 ${m.okRows}/${m.totalRows}（${m.successRate === null ? '-' : m.successRate + '%'}，${m.sampleDays}天），连败${m.failStreakDays}天/连胜${m.passStreakDays}天，末码 ${m.lastCode || '-'}`;
    return `${tag(x)} :: ${ev}${x.detail ? ` :: ${x.detail}` : ''}`;
  };
  const block = (title, arr) => {
    L.push(`${title}（${arr.length}）`);
    if (!arr.length) L.push('   （无）');
    for (const x of arr) {
      L.push('   - ' + line(x));
      if (x.next) L.push('     next: ' + x.next);
      for (const e of x.edits) L.push(`     edit: ${e.file} ${e.field || ''}${e.from !== undefined ? ` ${e.from}→${e.to}` : (e.to !== undefined ? ` →${e.to}` : '')}${e.note ? `（${e.note}）` : ''}${e.action ? ` ${e.action}` : ''}`);
    }
    L.push('');
  };
  block('① 立即动作（sleep / demote / revive）', r.items.filter(x => ['sleep', 'demote', 'revive'].includes(x.action)));
  block('② 观察期/退役裁决（promote / promote-blocked / retire-review）', r.items.filter(x => ['promote', 'promote-blocked', 'retire-review'].includes(x.action)));
  block('③ 保持/观察（hold）', r.items.filter(x => x.action === 'hold'));
  return L.join('\n');
}

function parseArgs(argv) {
  const out = { json: false, chain: CHAIN_PATH, now: null, out: null, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--strict') out.strict = true;
    else if (a === '--chain') {
      if (!argv[i + 1]) throw new Error('--chain 需要文件路径');
      out.chain = argv[++i];
    } else if (a.startsWith('--chain=')) out.chain = a.slice('--chain='.length);
    else if (a === '--now') {
      if (!argv[i + 1]) throw new Error('--now 需要 YYYY-MM-DD');
      out.now = argv[++i];
    } else if (a.startsWith('--now=')) out.now = a.slice('--now='.length);
    else if (a === '--out') {
      if (!argv[i + 1]) throw new Error('--out 需要文件路径');
      out.out = argv[++i];
    } else if (a.startsWith('--out=')) out.out = a.slice('--out='.length);
    else throw new Error(`未知参数：${a}`);
  }
  if (out.now !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(out.now) || !Number.isFinite(parseYmd(out.now)))) throw new Error('--now 必须为有效日期 YYYY-MM-DD');
  return out;
}

function loadRows(chainPath) {
  const p = path.resolve(chainPath);
  if (!fs.existsSync(p)) throw new Error(`抽样文件不存在：${p}`);
  const rows = [];
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try { rows.push(JSON.parse(line)); } catch (_) { /* 跳过坏行，不因单行污染整份证据 */ }
  }
  return rows;
}

function main(argv) {
  try {
    const args = parseArgs(argv);
    const rows = loadRows(args.chain);
    const result = evaluateLifecycle({ rows, now: args.now });
    if (args.out) fs.writeFileSync(path.resolve(args.out), JSON.stringify(result, null, 2) + '\n');
    if (args.json) process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    else process.stdout.write(renderText(result) + '\n');
    if (args.strict && result.summary.actionable > 0) return 1;
    return 0;
  } catch (e) {
    process.stderr.write(`生命周期裁决失败: ${e && e.message ? e.message : String(e)}\n`);
    return 1;
  }
}

module.exports = {
  evaluateLifecycle, normalizeRows, metricsFor, decideProvider,
  renderText, parseArgs, loadRows, main, THRESHOLDS, ACTIONABLE,
};

if (require.main === module) {
  process.exit(main(process.argv.slice(2)));
}
