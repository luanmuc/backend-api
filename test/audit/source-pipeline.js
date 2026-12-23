#!/usr/bin/env node
/**
 * v9.11.0 源发现 / 复活 / 转正 / 维护流水线（P1~P7）
 * 真源：src/providers manifest；候选输入：ecosystem-scan --json（通过文件注入，离线可测）。
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const { buildPipeline, reviewState, main } = require(path.join(ROOT, 'scripts', 'source-pipeline.js'));
const manifest = require(path.join(ROOT, 'src', 'providers', 'index.js')).all;

function __exit(code) {
  process.exit(code);
}

let pass = 0, fails = [];
function rec(id, name, fn) {
  try { fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.message}`); }
}

const base = buildPipeline({ now: '2026-12-19' });

rec('P1', '默认 manifest 队列计数：resurrect 3（2 凭据源 + qishuiFallback 默认关闭）/ promote 0 / maintain 16（合计 19）', () => {
  assert.strictEqual(base.manifestCount, 19);
  assert.strictEqual(base.summary.resurrect, 3);
  assert.strictEqual(base.summary.promote, 0);
  assert.strictEqual(base.summary.maintain, 16);
  assert.strictEqual(base.summary.discover, 0);
  assert.strictEqual(base.resurrect.length + base.promote.length + base.maintain.length, 19);
});

rec('P2', '默认源分类准确：默认关闭源（凭据源/qishuiFallback）与在线源不串队', () => {
  assert.deepStrictEqual(base.resurrect.map(x => x.id).sort(), ['cxzjaWy', 'qishuiFallback', 'yunmgeKw']);
  assert.deepStrictEqual(base.promote.map(x => x.id).sort(), []);
  assert.ok(base.maintain.some(x => x.id === 'nianxinMcp'));
  assert.ok(!base.maintain.some(x => x.id === 'cxzjaWy'));
});

rec('P3', '复核窗口计算：scheduled / due / unscheduled 及逾期天数', () => {
  const s = reviewState({ reviewAt: '2026-12-17', reviewEveryDays: 30 }, Date.parse('2026-12-19T00:00:00Z'));
  assert.deepStrictEqual([s.status, s.dueAt, s.daysUntilDue, s.overdueDays], ['scheduled', '2027-01-16', 28, 0]);
  const d = reviewState({ reviewAt: '2026-01-01', reviewEveryDays: 30 }, Date.parse('2026-03-05T00:00:00Z'));
  assert.strictEqual(d.status, 'due');
  assert.strictEqual(d.dueAt, '2026-01-31');
  assert.strictEqual(d.overdueDays, 33);
  const u = reviewState({ reviewAt: null, reviewEveryDays: null }, Date.parse('2026-12-19T00:00:00Z'));
  assert.strictEqual(u.status, 'unscheduled');
  const out = buildPipeline({
    manifest: [
      { id: 'dueOne', lifecycle: 'active', defaultEnabled: true, reviewAt: '2026-01-01', reviewEveryDays: 30 },
      { id: 'laterOne', lifecycle: 'active', defaultEnabled: true, reviewAt: '2026-12-01', reviewEveryDays: 30 },
    ],
    now: '2026-12-19',
  });
  assert.deepStrictEqual(out.maintain.map(x => x.id), ['dueOne', 'laterOne']);
  assert.strictEqual(out.summary.reviewDue, 1);
});

rec('P4', 'ecosystem 候选归队：新候选 discover / 已有映射或判否/失效 rejected', () => {
  const eco = {
    scannedAt: '2026-12-19T00:00:00Z',
    newCandidates: [
      { pdoneName: 'brandNew', status: '可用', note: 'x' },
      { pdoneName: 'brandNew', status: '可用', note: 'dup' },
      { pdoneName: 'huibq', status: '可用' },
      { pdoneName: 'suyinKuwo', status: '可用' },
    ],
    decided: [{ pdoneName: 'fish', status: '可用', verdict: '❌ 判否' }],
    deadUpstream: [{ pdoneName: 'deadX', status: '失效' }],
  };
  const r = buildPipeline({ ecosystem: eco, now: '2026-12-19' });
  assert.deepStrictEqual(r.discover.map(x => x.pdoneName), ['brandNew']);
  assert.strictEqual(r.summary.discover, 1);
  const reasons = r.rejected.map(x => `${x.pdoneName}:${x.reason}`).sort();
  assert.deepStrictEqual(reasons, ['deadX:upstream-dead', 'fish:decided', 'huibq:already-mapped', 'suyinKuwo:already-present']);
  assert.strictEqual(r.summary.rejected, 4);
});

rec('P5', '纯函数不改输入 manifest，JSON 可序列化，汇总计数与数组一致', () => {
  const m = manifest.map(x => ({ ...x }));
  const before = JSON.stringify(m);
  const r = buildPipeline({ manifest: m, now: '2026-12-19' });
  assert.strictEqual(JSON.stringify(m), before);
  const round = JSON.parse(JSON.stringify(r));
  for (const k of ['discover', 'resurrect', 'promote', 'maintain', 'rejected']) {
    assert.strictEqual(reviewArr(r[k]), r.summary[k], k);
  }
  function reviewArr(a) { return Array.isArray(a) ? a.length : -1; }
  assert.ok(round.today === '2026-12-19');
});

rec('P6', 'CLI --json + --ecosystem 文件读取与 --now 确定性输出', () => {
  const tmp = path.join(os.tmpdir(), `lx-pipe-${process.pid}.json`);
  fs.writeFileSync(tmp, JSON.stringify({ newCandidates: [{ pdoneName: 'cliNew', status: '可用' }] }));
  try {
    const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'source-pipeline.js'), '--json', '--now', '2026-12-19', '--ecosystem', tmp], { encoding: 'utf8' });
    const r = JSON.parse(out);
    assert.strictEqual(r.today, '2026-12-19');
    assert.deepStrictEqual(r.discover.map(x => x.pdoneName), ['cliNew']);
  } finally { try { fs.unlinkSync(tmp); } catch (_) {} }
});

rec('P7', 'CLI 非法 --now / 未知参数返回非零并报错', () => {
  assert.strictEqual(main(['--now', '2026/12/19']), 1);
  assert.strictEqual(main(['--bogus']), 1);
});

console.log(`\nSource pipeline: ${pass} passed, ${fails.length} failed`);
if (fails.length) process.exitCode = 1;
if (require.main === module) __exit(fails.length ? 1 : 0);
module.exports = { run: () => fails.length };
