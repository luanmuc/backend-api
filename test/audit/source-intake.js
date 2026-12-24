#!/usr/bin/env node
/**
 * v10.8.0 源准入体检流水线（source-intake）I1~I8
 * 全部离线：合成候选源码 + 本地临时文件，不访问网络。
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const {
  mockLoadInVm, actionsFromEvents, evaluateCandidate, renderText,
  parseArgs, suggestId,
} = require(path.join(ROOT, 'scripts', 'source-intake.js'));

function makeSource(opts = {}) {
  const name = opts.name || '测试候选源';
  const platforms = opts.platforms || ['kw'];
  const actions = opts.musicUrl === false ? ['lyric'] : ['musicUrl', 'lyric'];
  const api = opts.api || 'https://api.newcandidate.example/v1/url';
  const authLine = opts.auth ? "const token = 'demo-secret';" : '';
  const extra = opts.extra || '';
  const code = `/**
 * @name ${name}
 * @version 1.2.3
 */
${authLine}
const DEMO_API = '${api}';
const PLATFORMS = ${JSON.stringify(platforms)};
const ACTIONS = ${JSON.stringify(actions)};
${extra}
lx.send('inited', { sources: { demo: { name: ${JSON.stringify(name)}, platforms: PLATFORMS, actions: ACTIONS, qualitys: ['128k', '320k', 'flac'] } } });
lx.on('request', (payload) => { if (payload && payload.action === '${actions[0]}') return; });
`;
  return { code, platforms, actions, api };
}

let pass = 0, fails = [];
function rec(id, name, fn) {
  try { fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.message}`); }
}

rec('I1', '正常候选 → 8 道闸门通过，结论 intake-ready，草稿骨架字段齐全', () => {
  const c = makeSource();
  const r = evaluateCandidate({ input: 'candidate.js', code: c.code, id: 'demoCandidate' });
  assert.strictEqual(r.verdict, 'intake-ready');
  assert.strictEqual(r.suggestedId, 'demoCandidate');
  assert.strictEqual(r.candidate.platforms.includes('kw'), true);
  assert.strictEqual(r.load.ok, true);
  assert.strictEqual(r.load.sourceCount, 1);
  assert.ok(r.load.actions.includes('musicUrl'));
  assert.ok(r.gates.every(g => g.ok || g.level === 'warn'));
  assert.strictEqual(r.draft.id, 'demoCandidate');
  assert.strictEqual(r.draft.lifecycle, 'probation');
  assert.strictEqual(r.draft.defaultEnabled, false);
  assert.deepStrictEqual(r.draft.qualitys, ['128k', '320k', 'flac']);
  assert.ok(r.draft.todo.length >= 3);
  assert.ok(r.nextSteps.some(s => s.includes('source-audit.js')));
  assert.ok(renderText(r).includes('intake-ready'));
});

rec('I2', '脚本加载失败 → reject，load-script 与 musicUrl 双失败', () => {
  const bad = makeSource({ extra: "throw new Error('boom-load');" }).code;
  const r = evaluateCandidate({ input: 'bad.js', code: bad, id: 'badCandidate' });
  assert.strictEqual(r.verdict, 'reject');
  assert.strictEqual(r.load.ok, false);
  assert.ok(/boom-load/.test(r.load.error));
  assert.strictEqual(r.gates.find(g => g.id === 'load-script').ok, false);
  assert.strictEqual(r.gates.find(g => g.id === 'musicUrl-action').ok, false);
  assert.ok(r.nextSteps.some(s => s.includes('candidate-audit.js')));
});

rec('I3', '未注册 musicUrl → reject；只有 lyric 不进入准入', () => {
  const c = makeSource({ musicUrl: false });
  const r = evaluateCandidate({ input: 'lyric.js', code: c.code, id: 'lyricOnly' });
  assert.strictEqual(r.load.ok, true);
  assert.strictEqual(r.verdict, 'reject');
  assert.strictEqual(r.gates.find(g => g.id === 'musicUrl-action').ok, false);
  assert.ok(r.candidate.actions.includes('lyric'));
});

rec('I4', '混淆源码 / 鉴权关键词 → manual，不自动放行', () => {
  const obf = `/*${'x'.repeat(900)}*/ lx.send('inited',{sources:{d:{name:'Obf',actions:['musicUrl'],platforms:['kw']}}}); lx.on('request',()=>{});`;
  const r1 = evaluateCandidate({ input: 'obf.js', code: obf, id: 'obfCandidate' });
  assert.strictEqual(r1.candidate.readability, 'obfuscated');
  assert.strictEqual(r1.verdict, 'manual');
  assert.strictEqual(r1.gates.find(g => g.id === 'readable').ok, false);

  const auth = makeSource({ auth: true });
  const r2 = evaluateCandidate({ input: 'auth.js', code: auth.code, id: 'authCandidate' });
  assert.strictEqual(r2.candidate.hasAuth, true);
  assert.strictEqual(r2.verdict, 'manual');
  assert.strictEqual(r2.gates.find(g => g.id === 'no-auth').ok, false);
  assert.ok(r2.draft.auth.includes('配置注入'));
});

rec('I5', 'id 与现有源冲突 / 端点域名撞现有上游 → manual 并列出冲突', () => {
  const c = makeSource({ api: 'https://mcp.nianxinxz.com/share/ceshi/kw.php' });
  const r = evaluateCandidate({ input: 'dup.js', code: c.code, id: 'nianxinMcp' });
  assert.strictEqual(r.verdict, 'manual');
  assert.strictEqual(r.conflicts.id, 'nianxinMcp');
  assert.ok(r.conflicts.domains.some(d => d.domain === 'mcp.nianxinxz.com' && d.existingSources.includes('nianxinMcp')));
  assert.strictEqual(r.gates.find(g => g.id === 'id-available').ok, false);
  assert.strictEqual(r.gates.find(g => g.id === 'upstream-unique').ok, false);
});

rec('I6', '名额提示与 HostKeeper 新域：19/19 满额只 warn，新域进入待同步清单', () => {
  const c = makeSource({ api: 'https://api.brand-new-candidate.example/v1/url' });
  const r = evaluateCandidate({ input: 'new.js', code: c.code, id: 'newCandidate' });
  assert.strictEqual(r.verdict, 'intake-ready');
  const slot = r.gates.find(g => g.id === 'admission-slot');
  assert.strictEqual(slot.ok, false);
  assert.strictEqual(slot.level, 'warn');
  assert.strictEqual(r.quota.total, 19);
  assert.strictEqual(r.quota.slotAvailable, false);
  assert.ok(r.hostkeeper.newDomains.includes('api.brand-new-candidate.example'));
  assert.ok(r.nextSteps.some(s => s.includes('HostKeeper')));
});

rec('I7', 'vm 沙箱隔离：候选脚本访问不到 process/require，且不污染外层对象', () => {
  const probe = `lx.send('inited',{sources:{p:{name:'Probe',actions:['musicUrl'],platforms:['kw']}}}); lx.on('request',()=>{});`;
  const lr = mockLoadInVm(probe);
  assert.strictEqual(lr.ok, true);
  assert.deepStrictEqual(actionsFromEvents(lr.sentEvents), { sourceCount: 1, actions: ['musicUrl'] });
  const blocked = `const leaked = (typeof process !== 'undefined') || (typeof require !== 'undefined'); lx.send('inited',{sources:{p:{name:'Blocked',actions:['musicUrl'],platforms:['kw']}}}); if (leaked) throw new Error('sandbox-leaked'); lx.on('request',()=>{});`;
  const r = mockLoadInVm(blocked);
  assert.strictEqual(r.ok, true, r.error || '');
  assert.strictEqual(typeof globalThis.lx, 'undefined');
});

rec('I8', 'CLI --json 读取本地文件 + 显式 --id；非法参数/缺失输入 exit 1', () => {
  const tmp = path.join(os.tmpdir(), `lx-intake-${process.pid}.js`);
  fs.writeFileSync(tmp, makeSource({ name: 'CLI 候选' }).code);
  try {
    const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'source-intake.js'), tmp, '--id', 'cliCandidate', '--json'], { encoding: 'utf8' });
    const r = JSON.parse(out);
    assert.strictEqual(r.verdict, 'intake-ready');
    assert.strictEqual(r.suggestedId, 'cliCandidate');
    assert.strictEqual(r.candidate.name, 'CLI 候选');
  } finally { try { fs.unlinkSync(tmp); } catch (_) {} }
  assert.throws(() => parseArgs(['--bogus']), /未知参数/);
  assert.throws(() => parseArgs([]), /用法/);
  let code = 0;
  try { execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'source-intake.js'), '--bogus'], { stdio: 'pipe' }); }
  catch (e) { code = e.status; }
  assert.strictEqual(code, 1);
  assert.strictEqual(suggestId(path.join(os.tmpdir(), 'foo.js'), { name: '' }, 'myId'), 'myId');
});

console.log(`\nsource-intake: ${pass} passed, ${fails.length} failed`);
if (require.main === module) process.exit(fails.length ? 1 : 0);
