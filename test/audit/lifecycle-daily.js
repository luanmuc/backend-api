#!/usr/bin/env node
/**
 * v10.10.0 生命周期裁决接入健康日报/告警（lifecycle-daily）D1~D7
 * 全部离线：合成 chain-sample 行 + 本地临时文件；CLI 集成只写临时目录。
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const { isPlayableLabel } = require(path.join(ROOT, 'scripts', 'lib', 'playable.js'));
const hd = require(path.join(ROOT, 'scripts', 'health-daily.js'));
const { evaluateLifecycle } = require(path.join(ROOT, 'scripts', 'lifecycle-auto.js'));

const TODAY = '2026-12-23';
function prevDay(date) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
function rowsFor(src, pattern, end = TODAY) {
  let d = end;
  const out = [];
  for (let i = pattern.length - 1; i >= 0; i--) {
    const ok = pattern[i];
    out.push({ date: d, src, plat: 'kw', ok, code: ok ? 'OK' : 'NOT_FOUND',
      playable: ok ? '206 audio/mpeg' : '', ms: 100, msg: ok ? '' : 'mock-fail' });
    d = prevDay(d);
  }
  return out;
}
function runAlert(payload) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-lifecycle-alert-'));
  try {
    const file = path.join(dir, '2026-12-23.json');
    fs.writeFileSync(file, JSON.stringify(payload));
    return execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'health-alert.js'), file], { encoding: 'utf8' });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let pass = 0; const fails = [];
function rec(id, name, fn) {
  try { fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.message}`); }
}

rec('D1', '可播口径共享单一真相：health-daily 与 lifecycle-auto 同源，health-daily 保留旧导出', () => {
  assert.strictEqual(hd.isPlayableLabel, isPlayableLabel);
  assert.strictEqual(evaluateLifecycle({ manifest: [], rows: [], now: TODAY }).summary.total, 0);
  assert.strictEqual(isPlayableLabel('206 audio/mpeg'), true);
  assert.strictEqual(isPlayableLabel('200 [FLAC] audio/flac'), true);
  assert.strictEqual(isPlayableLabel('307 '), false);
  assert.strictEqual(isPlayableLabel('200 text/html'), false);
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'health-daily.js'), 'utf8');
  const lc = fs.readFileSync(path.join(ROOT, 'scripts', 'lifecycle-auto.js'), 'utf8');
  assert.ok(src.includes("require('./lib/playable.js')"));
  assert.ok(lc.includes("require('./lib/playable.js')"));
});

rec('D2', 'buildLifecycleAuto 从证据生成日报摘要：可执行项进 items、blocked 独立、过期证据无动作', () => {
  const rows = rowsFor('helloworldKw', [true, true, true, true, false, false, false]);
  const built = hd.buildLifecycleAuto(rows, TODAY);
  assert.strictEqual(built.today, TODAY);
  assert.strictEqual(built.anchorDate, TODAY);
  assert.strictEqual(built.stale, false);
  assert.strictEqual(built.summary.actionable, 1);
  assert.strictEqual(built.items.length, 1);
  assert.strictEqual(built.items[0].id, 'helloworldKw');
  assert.strictEqual(built.items[0].action, 'sleep');
  assert.ok(built.items[0].next.includes('manifest:gen'));
  assert.ok(Array.isArray(built.items[0].edits) && built.items[0].edits.length > 0);
  assert.ok(Array.isArray(built.blocked));
  const stale = hd.buildLifecycleAuto(rows, '2026-12-31');
  assert.strictEqual(stale.stale, true);
  assert.strictEqual(stale.items.length, 0);
  assert.strictEqual(stale.summary.actionable, 0);
});

rec('D3', 'render 渲染生命周期章节：有动作出表，无动作明确写无，无数据可降级', () => {
  const rows = rowsFor('helloworldKw', [true, true, true, true, false, false, false]);
  const lifecycleAuto = hd.buildLifecycleAuto(rows, TODAY);
  const args = { rows: [], changes: [], targetDate: TODAY, prevDateLabel: '', lineNo: {}, dataThrough: '', gapDays: 0,
    chainSample: null, defaultFailStreaks: [], deviceDigest: null, sharedInfra: null, lifecycleAuto };
  const md = hd.render(args);
  assert.ok(md.includes('## 生命周期自动裁决（改单草案，不改 manifest）'), '应出现生命周期章节');
  assert.ok(md.includes('| helloworldKw | active/默认开 | sleep |'), '应列出可执行项与状态/裁决');
  assert.ok(md.includes('node scripts/source-audit.js'), '应带下一步复核动作');
  const quiet = hd.render({ ...args, lifecycleAuto: { ...lifecycleAuto, items: [], summary: { ...lifecycleAuto.summary, actionable: 0, sleep: 0 } } });
  assert.ok(quiet.includes('无立即动作。'), '无动作时应明确写无');
  const none = hd.render({ ...args, lifecycleAuto: null });
  assert.ok(none.includes('无生命周期裁决数据。'), '缺数据应安全降级');
});

rec('D4', 'health-daily CLI 端到端：JSON 汇总含 lifecycleAuto，Markdown 含生命周期章节', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-lifecycle-daily-'));
  try {
    const out = path.join(dir, '2026-12-23.md');
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'health-daily.js'), '--date', TODAY, '--out', out], { cwd: ROOT, stdio: 'pipe' });
    const md = fs.readFileSync(out, 'utf8');
    const json = JSON.parse(fs.readFileSync(path.join(dir, '2026-12-23.json'), 'utf8'));
    assert.ok(md.includes('## 生命周期自动裁决（改单草案，不改 manifest）'));
    assert.ok(json.lifecycleAuto && typeof json.lifecycleAuto === 'object', 'JSON 应有 lifecycleAuto');
    assert.strictEqual(json.lifecycleAuto.anchorDate, TODAY);
    assert.strictEqual(json.lifecycleAuto.summary.total, 19);
    assert.strictEqual(json.lifecycleAuto.items.length, json.lifecycleAuto.summary.actionable);
    assert.ok(json.lifecycleAuto.items.every(x => x.actionable === true && Array.isArray(x.edits) && !!x.next));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

rec('D5', 'health-alert：仅生命周期 actionable 也能生成告警正文（不依赖 handle）', () => {
  const lifecycleAuto = hd.buildLifecycleAuto(rowsFor('helloworldKw', [true, true, true, true, false, false, false]), TODAY);
  const out = runAlert({ date: TODAY, handle: [], changes: [], lifecycleAuto });
  assert.ok(out.includes('## 生命周期自动裁决 1 条'), '应生成生命周期告警段');
  assert.ok(out.includes('[sleep] helloworldKw'), '应列出裁决');
  assert.ok(out.includes('source-audit.js'), '应提示复核');
  assert.ok(out.includes('不改 manifest'), '应声明只出草案');
  assert.ok(!out.includes('## 需处理'), 'handle 为空时不渲染空的端点需处理段');
});

rec('D6', 'health-alert：无 handle 且无生命周期动作保持空正文；旧 JSON 无 lifecycleAuto 兼容', () => {
  const quiet = runAlert({ date: TODAY, handle: [], changes: [], lifecycleAuto: { items: [], summary: { actionable: 0 } } });
  assert.strictEqual(quiet, '');
  const legacy = runAlert({ date: TODAY, handle: [{ label: 'legacy', url: 'https://x.test/a', rate: 0, total: 5, consecutiveFail: 3, reason: 'HTTP 500', kind: 'payload', sources: ['legacySrc'] }], changes: [] });
  assert.ok(legacy.includes('## 需处理 1 条') && legacy.includes('legacySrc'), '旧格式告警不变');
  const malformed = runAlert({ date: TODAY, handle: [], changes: [], lifecycleAuto: 'oops' });
  assert.strictEqual(malformed, '', '异常 lifecycleAuto 不应崩或误报');
});

rec('D7', 'health-alert：端点需处理与生命周期裁决可同时输出，两段互不吞并', () => {
  const lifecycleAuto = hd.buildLifecycleAuto(rowsFor('helloworldKw', [true, true, true, true, false, false, false]), TODAY);
  const out = runAlert({ date: TODAY, changes: ['mock change'], handle: [{ label: 'gdstudio', url: 'https://x.test/a', rate: 0, total: 5, consecutiveFail: 3, reason: 'HTTP 500', kind: 'payload', sources: ['gdWy'] }], lifecycleAuto });
  assert.ok(out.includes('## 需处理 1 条') && out.includes('gdstudio'));
  assert.ok(out.includes('## 生命周期自动裁决 1 条') && out.includes('[sleep] helloworldKw'));
  assert.ok(out.indexOf('## 需处理 1 条') < out.indexOf('## 生命周期自动裁决 1 条'));
  assert.ok(out.includes('## 今日变化') && out.includes('mock change'));
});

console.log(`\nlifecycle-daily: ${pass} passed, ${fails.length} failed`);
if (require.main === module) process.exit(fails.length ? 1 : 0);