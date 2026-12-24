#!/usr/bin/env node
/**
 * v10.9.0 生命周期自动裁决（lifecycle-auto）L1~L10
 * 全部离线：合成 manifest + 合成 chain-sample 行 + 本地临时文件。
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const {
  evaluateLifecycle, normalizeRows, renderText, parseArgs, THRESHOLDS,
} = require(path.join(ROOT, 'scripts', 'lifecycle-auto.js'));

const TODAY = '2026-12-23';
function prevDay(date) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
function dayList(n, end = TODAY) {
  const out = [];
  let d = end;
  for (let i = 0; i < n; i++) { out.unshift(d); d = prevDay(d); }
  return out;
}
function makeProvider(id, extra = {}) {
  return {
    id, name: `源-${id}`, lifecycle: 'active', defaultEnabled: true, auth: 'none',
    platforms: ['kw'], reviewAt: '2026-12-01', reviewEveryDays: 90, ...extra,
  };
}
function row(date, src, ok, playable) {
  return { date, src, plat: 'kw', ok, code: ok ? 'OK' : 'NOT_FOUND',
    playable: playable === undefined ? (ok ? '206 audio/mpeg' : '') : playable,
    ms: 100, msg: ok ? '' : 'mock-fail' };
}
function rowsFor(src, pattern, end = TODAY) {
  // pattern: 'ok' | 'fail' | array of boolean (最早→最新)
  const days = dayList(pattern.length, end);
  return days.map((d, i) => row(d, src, pattern[i]));
}
function byId(result, id) { return result.items.find(x => x.id === id); }

let pass = 0, fails = [];
function rec(id, name, fn) {
  try { fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.message}`); }
}

rec('L1', '健康 active 源保持 hold healthy，指标含 7 日成功率/连续通过天数', () => {
  const manifest = [makeProvider('okSrc')];
  const rows = rowsFor('okSrc', [true, true, true, true, true, true, true]);
  const r = evaluateLifecycle({ manifest, rows, now: TODAY });
  const x = byId(r, 'okSrc');
  assert.strictEqual(r.today, TODAY);
  assert.strictEqual(r.anchorDate, TODAY);
  assert.strictEqual(r.stale, false);
  assert.strictEqual(x.action, 'hold');
  assert.strictEqual(x.reason, 'healthy');
  assert.strictEqual(x.metrics.totalRows, 7);
  assert.strictEqual(x.metrics.okRows, 7);
  assert.strictEqual(x.metrics.successRate, 100);
  assert.strictEqual(x.metrics.passStreakDays, 7);
  assert.strictEqual(x.actionable, false);
  assert.strictEqual(r.summary.actionable, 0);
});

rec('L2', 'active 默认开连续 3 天全失败 → sleep 草案（defaultEnabled true→false + manifest:gen）', () => {
  const manifest = [makeProvider('sleepSrc')];
  const rows = rowsFor('sleepSrc', [true, true, true, true, false, false, false]);
  const r = evaluateLifecycle({ manifest, rows, now: TODAY });
  const x = byId(r, 'sleepSrc');
  assert.strictEqual(x.action, 'sleep');
  assert.strictEqual(x.reason, 'fail-streak-3d');
  assert.strictEqual(x.metrics.failStreakDays, 3);
  assert.ok(x.edits.some(e => e.field === 'defaultEnabled' && e.from === true && e.to === false));
  assert.ok(x.edits.some(e => e.file === 'src/providers/generated.js'));
  assert.ok(x.next.includes('manifest:gen'));
  assert.strictEqual(r.summary.sleep, 1);
  assert.strictEqual(r.summary.actionable, 1);
});

rec('L3', 'active 默认开连续 7 天全失败 → demote（active→probation、去链位、一进一出改单）', () => {
  const manifest = [makeProvider('demoteSrc')];
  const rows = rowsFor('demoteSrc', [true, true, true, true, true, false, false, false, false, false, false, false]);
  const r = evaluateLifecycle({ manifest, rows, now: TODAY });
  const x = byId(r, 'demoteSrc');
  assert.strictEqual(x.action, 'demote');
  assert.strictEqual(x.reason, 'fail-streak-7d');
  assert.strictEqual(x.metrics.failStreakDays, 7);
  assert.ok(x.edits.some(e => e.field === 'lifecycle' && e.from === 'active' && e.to === 'probation'));
  assert.ok(x.edits.some(e => e.field === 'chain' && e.action === 'remove'));
  assert.ok(x.edits.some(e => e.field === 'admittedAt' && e.to === TODAY));
  assert.ok(x.edits.some(e => e.file === 'scripts/source-inventory.js'));
  assert.ok(x.next.includes('SOURCE_LIFECYCLE'));
  assert.strictEqual(r.summary.demote, 1);
});

rec('L4', '非全失败但 7 日样本≥5 且成功率<50% → sleep low-success-rate；50%~79% 只 watch', () => {
  const rows = [
    row('2026-12-21', 'lowRate', true), row('2026-12-21', 'lowRate', false),
    row('2026-12-22', 'lowRate', false), row('2026-12-23', 'lowRate', false),
    row('2026-12-20', 'lowRate', false), row('2026-12-19', 'lowRate', false),
  ];
  const rLow = evaluateLifecycle({ manifest: [makeProvider('lowRate')], rows, now: TODAY });
  const xLow = byId(rLow, 'lowRate');
  assert.strictEqual(xLow.metrics.totalRows, 6);
  assert.strictEqual(xLow.metrics.successRate, 16.7);
  assert.strictEqual(xLow.action, 'sleep');
  assert.strictEqual(xLow.reason, 'low-success-rate');

  const rowsWatch = [
    row('2026-12-21', 'watchSrc', true), row('2026-12-21', 'watchSrc', false),
    row('2026-12-22', 'watchSrc', false), row('2026-12-23', 'watchSrc', true),
    row('2026-12-20', 'watchSrc', false), row('2026-12-19', 'watchSrc', false),
  ];
  const rWatch = evaluateLifecycle({ manifest: [makeProvider('watchSrc')], rows: rowsWatch, now: TODAY });
  const xWatch = byId(rWatch, 'watchSrc');
  assert.strictEqual(xWatch.metrics.successRate, 33.3);
  assert.strictEqual(xWatch.action, 'sleep');
  const rowsWatch2 = [
    row('2026-12-21', 'watchSrc2', true), row('2026-12-21', 'watchSrc2', true),
    row('2026-12-22', 'watchSrc2', true), row('2026-12-23', 'watchSrc2', false),
    row('2026-12-20', 'watchSrc2', false),
  ];
  const rWatch2 = evaluateLifecycle({ manifest: [makeProvider('watchSrc2')], rows: rowsWatch2, now: TODAY });
  assert.strictEqual(byId(rWatch2, 'watchSrc2').metrics.successRate, 60);
  assert.strictEqual(byId(rWatch2, 'watchSrc2').action, 'hold');
  assert.strictEqual(byId(rWatch2, 'watchSrc2').reason, 'watch');
});

rec('L5', '休眠 active 源：auth 非 none 不自动恢复；auth=none 连胜 3 天/7 日≥80% → revive', () => {
  const manifest = [
    makeProvider('credSrc', { defaultEnabled: false, auth: 'optional' }),
    makeProvider('reviveSrc', { defaultEnabled: false }),
    makeProvider('rateSrc', { defaultEnabled: false }),
  ];
  const rows = [
    ...rowsFor('credSrc', [true, true, true, true, true, true, true]),
    ...rowsFor('reviveSrc', [true, true, true, true, true, true, true]),
    ...rowsFor('rateSrc', [true, true, true, true, true, false, true]),
  ];
  const r = evaluateLifecycle({ manifest, rows, now: TODAY });
  assert.strictEqual(byId(r, 'credSrc').action, 'hold');
  assert.strictEqual(byId(r, 'credSrc').reason, 'auth-required');
  assert.strictEqual(byId(r, 'reviveSrc').action, 'revive');
  assert.strictEqual(byId(r, 'reviveSrc').reason, 'pass-streak-3d');
  assert.ok(byId(r, 'reviveSrc').edits.some(e => e.field === 'defaultEnabled' && e.from === false && e.to === true));
  assert.strictEqual(byId(r, 'rateSrc').action, 'revive');
  assert.strictEqual(byId(r, 'rateSrc').reason, 'recovery-rate-80');
  assert.strictEqual(r.summary.revive, 2);
});

rec('L6', '休眠 active 源连续 7 天失败 → retire-review；未恢复只 hold awaiting-recovery', () => {
  const manifest = [
    makeProvider('sleepDead', { defaultEnabled: false }),
    makeProvider('sleepWait', { defaultEnabled: false }),
  ];
  const rows = [
    ...rowsFor('sleepDead', [true, true, true, false, false, false, false, false, false, false, false]),
    ...rowsFor('sleepWait', [true, true, true, false, false, false]),
  ];
  const r = evaluateLifecycle({ manifest, rows, now: TODAY });
  assert.strictEqual(byId(r, 'sleepDead').action, 'retire-review');
  assert.strictEqual(byId(r, 'sleepDead').reason, 'sleeping-fail-7d');
  assert.strictEqual(byId(r, 'sleepWait').action, 'hold');
  assert.strictEqual(byId(r, 'sleepWait').reason, 'awaiting-recovery');
});

rec('L7', 'probation：观察不足 hold；失败 retire-review；达标且有槽 promote；满额 promote-blocked', () => {
  const now = '2026-12-23';
  const pObserve = makeProvider('pObserve', { lifecycle: 'probation', defaultEnabled: false, admittedAt: '2026-12-20' });
  const pFail = makeProvider('pFail', { lifecycle: 'probation', defaultEnabled: false, admittedAt: '2026-12-01' });
  const pPromote = makeProvider('pPromote', { lifecycle: 'probation', defaultEnabled: false, admittedAt: '2026-12-01' });
  const rows = [
    ...rowsFor('pObserve', [true, true, true]),
    ...rowsFor('pFail', [true, true, false, false, false, false, false]),
    ...rowsFor('pPromote', [true, true, true, true, true, true, true]),
  ];
  const r = evaluateLifecycle({ manifest: [makeProvider('anchorActive'), pObserve, pFail, pPromote], rows, now });
  assert.strictEqual(byId(r, 'pObserve').action, 'hold');
  assert.strictEqual(byId(r, 'pObserve').reason, 'observing');
  assert.strictEqual(byId(r, 'pFail').action, 'retire-review');
  assert.strictEqual(byId(r, 'pFail').reason, 'probation-failed');
  assert.strictEqual(byId(r, 'pPromote').action, 'promote');
  assert.strictEqual(byId(r, 'pPromote').reason, 'probation-passed');
  assert.ok(byId(r, 'pPromote').edits.some(e => e.field === 'lifecycle' && e.from === 'probation' && e.to === 'active'));
  assert.strictEqual(r.quota.slotAvailable, true);

  const rBlocked = evaluateLifecycle({ manifest: [makeProvider('anchorActive'), pPromote], rows, now, budgetActive: 1 });
  assert.strictEqual(byId(rBlocked, 'pPromote').action, 'promote-blocked');
  assert.strictEqual(byId(rBlocked, 'pPromote').reason, 'active-slot-full');
  assert.strictEqual(rBlocked.quota.slotAvailable, false);
  assert.strictEqual(rBlocked.summary['promote-blocked'], 1);

  const pCard = makeProvider('pCard', { lifecycle: 'probation', defaultEnabled: false, admittedAt: '2026-12-01', auth: 'card' });
  const rCard = evaluateLifecycle({ manifest: [makeProvider('anchorActive'), pCard], rows: rowsFor('pCard', [true, true, true, true, true, true, true]), now });
  assert.strictEqual(byId(rCard, 'pCard').action, 'promote-blocked');
  assert.strictEqual(byId(rCard, 'pCard').reason, 'auth-policy-review');
});

rec('L8', '证据过期/无数据：最新抽样距 now >3 天一律 hold stale-evidence；单源无行 hold no-data', () => {
  const manifest = [makeProvider('x'), makeProvider('noRows')];
  const oldRows = rowsFor('x', [true, true, true, true, true, true, true], '2026-12-19');
  const rStale = evaluateLifecycle({ manifest, rows: oldRows, now: '2026-12-23' });
  assert.strictEqual(rStale.anchorDate, '2026-12-19');
  assert.strictEqual(rStale.gapDays, 4);
  assert.strictEqual(rStale.stale, true);
  assert.strictEqual(byId(rStale, 'x').action, 'hold');
  assert.strictEqual(byId(rStale, 'x').reason, 'stale-evidence');
  assert.strictEqual(rStale.summary.actionable, 0);

  const rNoData = evaluateLifecycle({ manifest, rows: rowsFor('x', [true, true, true]), now: '2026-12-23' });
  assert.strictEqual(byId(rNoData, 'noRows').action, 'hold');
  assert.strictEqual(byId(rNoData, 'noRows').reason, 'no-data');
  const rEmpty = evaluateLifecycle({ manifest, rows: [], now: '2026-12-23' });
  assert.strictEqual(rEmpty.anchorDate, null);
  assert.strictEqual(rEmpty.stale, true);
});

rec('L9', '可播口径与窗口：ok:true 但非音频/307 记 NOT_PLAYABLE 失败；窗口外行不计入 7 日指标；纯函数不改输入', () => {
  const manifest = [makeProvider('labelSrc')];
  const rows = [
    row('2026-12-23', 'labelSrc', true, '307 '),
    row('2026-12-22', 'labelSrc', true, '206 audio/mpeg'),
    row('2026-12-21', 'labelSrc', true, '206 application/octet-stream'),
    row('2026-12-20', 'labelSrc', true, 'TIMEOUT'),
    row('2026-12-01', 'labelSrc', true, '206 audio/mpeg'),
  ];
  const snapshot = JSON.stringify(rows);
  const r = evaluateLifecycle({ manifest, rows, now: TODAY });
  assert.strictEqual(JSON.stringify(rows), snapshot);
  const x = byId(r, 'labelSrc');
  assert.strictEqual(x.metrics.totalRows, 4);
  assert.strictEqual(x.metrics.okRows, 2);
  assert.strictEqual(x.metrics.failStreakDays, 1);
  assert.strictEqual(x.metrics.lastCode, 'NOT_PLAYABLE');
  const normalized = normalizeRows(rows);
  assert.strictEqual(normalized[0].ok, false);
  assert.strictEqual(normalized[0].code, 'NOT_PLAYABLE');
  assert.strictEqual(normalized[1].ok, true);
  assert.strictEqual(renderText(r).includes('生命周期自动裁决'), true);
  assert.strictEqual(THRESHOLDS.demoteFailDays, 7);
});

rec('L10', 'CLI --json/--out/--strict 与错误退出；--strict 仅 actionable>0 时 exit 1', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-lifecycle-'));
  const chain = path.join(dir, 'chain.jsonl');
  const out = path.join(dir, 'out.json');
  const mkBad = path.join(dir, 'bad.jsonl');
  fs.writeFileSync(chain, rowsFor('helloworldKw', [false, false, false]).map(r => JSON.stringify(r)).join('\n') + '\n');
  fs.writeFileSync(mkBad, rowsFor('audius', [true, true, true]).map(r => JSON.stringify(r)).join('\n') + '\n');
  try {
    let badStatus = 0;
    try {
      execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'lifecycle-auto.js'), '--chain', chain, '--now', TODAY, '--json', '--out', out, '--strict'], { stdio: 'pipe' });
    } catch (e) { badStatus = e.status; }
    assert.strictEqual(badStatus, 1);
    const parsed = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.strictEqual(parsed.today, TODAY);
    assert.strictEqual(parsed.summary.sleep, 1);
    const stdout = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'lifecycle-auto.js'), '--chain', chain, '--now', TODAY, '--json'], { encoding: 'utf8' });
    assert.strictEqual(JSON.parse(stdout).summary.actionable, 1);
    const okOut = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'lifecycle-auto.js'), '--chain', mkBad, '--now', TODAY, '--json', '--strict'], { encoding: 'utf8' });
    assert.strictEqual(JSON.parse(okOut).summary.actionable, 0);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  assert.throws(() => parseArgs(['--bogus']), /未知参数/);
  assert.throws(() => parseArgs(['--now', '2026-13-40']), /有效日期/);
  assert.throws(() => parseArgs(['--chain']), /需要文件路径/);
  let missing = 0;
  try { execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'lifecycle-auto.js'), '--chain', path.join(os.tmpdir(), 'no-such-lifecycle.jsonl')], { stdio: 'pipe' }); }
  catch (e) { missing = e.status; }
  assert.strictEqual(missing, 1);
});

console.log(`\nlifecycle-auto: ${pass} passed, ${fails.length} failed`);
if (require.main === module) process.exit(fails.length ? 1 : 0);
