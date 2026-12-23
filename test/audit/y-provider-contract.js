#!/usr/bin/env node
/**
 * v8.13 Provider Contract 审计（Y1~Y15）
 * 目标：12 登记 / 10 上链 / 2 观察，契约非法时拒绝加载。
 */
const assert = require('assert');
const path = require('path');
const fs = require('fs');

const SRC = path.join(__dirname, '..', '..', 'lx-source.js');
// 最小宿主：契约审计不发起真实外呼，只要有 lx 壳即可完成加载。
globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0',
  env: {},
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: (url, opts, cb) => setTimeout(() => cb(new Error('mock-no-network'), null), 1),
  on: () => {},
  send: () => {},
};
const mod = require(SRC);

let pass = 0, fail = 0;
function rec(id, name, fn) {
  try { fn(); console.log(`✅ ${id} ${name}`); pass++; }
  catch (e) { console.log(`❌ ${id} ${name}\n   ${e.message}`); fail++; }
}

const H = mod.SOURCE_HANDLERS;
const ids = Object.keys(H);
const activeIds = ids.filter(id => H[id].lifecycle === 'active');
const probationIds = ids.filter(id => H[id].lifecycle === 'probation');

rec('Y1', '登记/上链/观察预算 = 19/19/0', () => {
  assert.strictEqual(ids.length, 19);
  assert.strictEqual(activeIds.length, 19);
  assert.strictEqual(probationIds.length, 0);
});
rec('Y2', '19 个上链源名单固定', () => {
  assert.deepStrictEqual(activeIds.sort(), ['suyinKuwo', 'wyOuter', 'kuwoOfficial', 'xinghaiBackend', 'helloworldKw', 'changqingVip', 'qingliangTx', 'luoyueTx', 'audius', 'nianxinMcp', 'miguOfficial', 'qishuiFallback', 'kuwoStream', 'cxzjaWy', 'bileizhenWy', 'nanorockyWy', 'kugouOfficial', 'baimusicWy', 'yunmgeKw'].sort());
});
rec('Y3', '无观察源；凭据源 cxzjaWy/yunmgeKw 默认关闭', () => {
  assert.deepStrictEqual(probationIds, []);
  assert.strictEqual(mod.SOURCE_TOGGLES.cxzjaWy, false);
  assert.strictEqual(mod.SOURCE_TOGGLES.yunmgeKw, false);
});
rec('Y4', '上游族唯一（同族不得多源）', () => {
  const groups = {};
  for (const id of ids) {
    const g = H[id].upstreamGroup || id;
    assert.ok(!groups[g], `上游族重复: ${g} → ${groups[g]} + ${id}`);
    groups[g] = id;
  }
});
rec('Y5', 'qualitys 必须由 maxQuality 截断且有序', () => {
  const ORDER = ['128k', '320k', 'flac', 'flac24bit'];
  for (const id of ids) {
    const q = H[id].qualitys;
    assert.ok(Array.isArray(q) && q.length > 0, `${id}: qualitys 为空`);
    const expect = ORDER.slice(0, ORDER.indexOf(H[id].maxQuality) + 1);
    assert.deepStrictEqual(q, expect, `${id}: qualitys 与 maxQuality 不一致`);
  }
});
rec('Y6', 'auth 只能是 none/optional/card/paid', () => {
  for (const id of ids) assert.ok(['none', 'optional', 'card', 'paid'].includes(H[id].auth), `${id}: auth=${H[id].auth}`);
  assert.strictEqual(H.cxzjaWy.auth, 'optional', 'cxzjaWy 应为 optional（需注入凭据）');
  assert.strictEqual(H.yunmgeKw.auth, 'optional', 'yunmgeKw 应为 optional（需注入凭据）');
});
rec('Y7', 'active 必须有链位次，且平台位次唯一', () => {
  for (const id of activeIds) {
    assert.ok(H[id].chain && Object.keys(H[id].chain).length > 0, `${id}: active 无链位次`);
    for (const [p, rank] of Object.entries(H[id].chain)) {
      assert.ok(Number.isInteger(rank) && rank >= 1, `${id}: ${p} rank 非法`);
    }
  }
  for (const p of ['kw', 'wy', 'tx', 'mg', 'kg', 'au']) {
    const ranks = activeIds.filter(id => H[id].chain[p]).map(id => H[id].chain[p]);
    assert.strictEqual(new Set(ranks).size, ranks.length, `${p} 链位次重复: ${ranks.join(',')}`);
  }
});
rec('Y8', '默认关闭凭据源默认不进链，启用后才进入链', () => {
  for (const id of ['cxzjaWy', 'yunmgeKw']) {
    assert.ok(H[id].chain && Object.keys(H[id].chain).length > 0, `${id}: active 需有链位次`);
    assert.strictEqual(mod.SOURCE_TOGGLES[id], false, `${id}: 凭据源默认必须关闭`);
    assert.match(String(H[id].reviewAt), /^\d{4}-\d{2}-\d{2}$/, `${id}: reviewAt 缺失`);
    assert.ok(!mod.buildSourceChain(Object.keys(H[id].chain)[0], '128k').some(h => h.id === id), `${id}: 默认关闭时不应进链`);
  }
});
rec('Y9', 'chain-golden.json 19 源 6×4 逐项一致，且不含观察源', () => {
  // 2026-11-20：huibq 默认关闭后，链里会被 default-off 过滤掉。
  // golden 是「能力基线」（dump-chain 生成时强制开启全部 active 源），
  // 这里用同口径开启，比对的是链序而不是开关状态。
  for (const id of Object.keys(mod.SOURCE_HANDLERS)) {
    if (mod.SOURCE_HANDLERS[id].lifecycle === 'active') mod.runtimeToggles[id] = true;
  }
  const golden = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'chain-golden.json'), 'utf8'));
  assert.strictEqual(golden.version, require(path.join(__dirname, '..', '..', 'package.json')).version);
  for (const p of ['kw', 'wy', 'tx', 'mg', 'kg']) {
    for (const q of ['128k', '320k', 'flac', 'flac24bit']) {
      const chain = mod.buildSourceChain(p, q);
      assert.ok(!chain.some(h => h.lifecycle === 'probation'), `${p}/${q} 链混入观察源`);
      assert.deepStrictEqual(chain.map(h => h.id), golden.platforms[p][q], `${p}/${q} 链序漂移`);
    }
  }
});
rec('Y10', '覆盖缺口显式登记（v9.9 起 mg/kg 缺口解除，仅 tx 风险）', () => {
  const gaps = mod.KNOWN_COVERAGE_GAPS;
  assert.ok(!gaps.some(g => g.platform === 'mg'), 'mg 已接入原生+兜底，不应再登记缺口');
  assert.ok(!gaps.some(g => g.platform === 'kg'), 'kg 已接入原生+兜底，不应再登记缺口');
  assert.ok(gaps.some(g => g.platform === 'tx' && g.risk === 'medium'));
  const snap = mod.getHealthSnapshot();
  assert.ok(snap._coverageGaps.length >= 1, '健康快照缺 _coverageGaps');
  assert.strictEqual(snap._platformRisk.tx.risk, 'medium');
  assert.strictEqual(snap._platformRisk.mg, undefined);
  assert.strictEqual(snap._platformRisk.kg, undefined);
});
rec('Y11', 'validateProviderContracts 正常返回预算', () => {
  const c = mod.validateProviderContracts();
  assert.strictEqual(c.registered, 19);
  assert.strictEqual(c.active, 19);
  assert.strictEqual(c.probation, 0);
});
rec('Y12', '契约非法：probation 源带链位次必须拒绝', () => {
  const backup = H.suyinKuwo.lifecycle;
  H.suyinKuwo.lifecycle = 'probation';
  try { assert.throws(() => mod.validateProviderContracts(), /probation|链位次/); }
  finally { H.suyinKuwo.lifecycle = backup; }
});
rec('Y13', '契约非法：上链源无链位次必须拒绝', () => {
  const backup = H.changqingVip.chain;
  H.changqingVip.chain = {};
  try { assert.throws(() => mod.validateProviderContracts(), /链位次|active/); }
  finally { H.changqingVip.chain = backup; }
});
rec('Y14', '契约非法：上游族重复必须拒绝', () => {
  const backup = H.wyOuter.upstreamGroup;
  H.wyOuter.upstreamGroup = H.suyinKuwo.upstreamGroup;
  try { assert.throws(() => mod.validateProviderContracts(), /upstreamGroup|重复/); }
  finally { H.wyOuter.upstreamGroup = backup; }
});
rec('Y15', '契约非法：qualitys 与 maxQuality 不一致必须拒绝', () => {
  const backup = H.changqingVip.qualitys;
  H.changqingVip.qualitys = ['320k', 'flac'];
  try { assert.throws(() => mod.validateProviderContracts(), /qualitys|128k/); }
  finally { H.changqingVip.qualitys = backup; }
});

// v8.16.3（R-13 配套）：源规格存在两份（legacy SOURCE_HANDLERS 与 src/providers/PROVIDER_SPECS），
// 只校验数量与登记无法发现「chain 位次/qualitys/coldStart 漂移」，这里补逐字段交叉断言。
rec('Y16', 'PROVIDER_SPECS 与 SOURCE_HANDLERS 逐字段一致', () => {
  const specs = mod.PROVIDER_SPECS;
  assert(specs && Array.isArray(specs.all), 'PROVIDER_SPECS 未导出');
  const FIELDS = ['lifecycle', 'platforms', 'chain', 'upstreamGroup', 'auth', 'maxQuality', 'qualitys', 'anchors', 'batch', 'verified', 'coldStart', 'minQuality', 'maxQualityByPlatform', 'identityStrict', 'reviewAt', 'reviewEveryDays', 'note'];
  for (const spec of specs.all) {
    const h = H[spec.id];
    assert(h, `PROVIDER_SPECS 里的 ${spec.id} 在 SOURCE_HANDLERS 中不存在`);
    for (const f of FIELDS) {
      assert.deepStrictEqual(h[f], spec[f], `${spec.id}.${f} 两份规格不一致：legacy=${JSON.stringify(h[f])} providers=${JSON.stringify(spec[f])}`);
    }
    assert(h.name === spec.name, `${spec.id}.name 不一致`);
    // v9.10.0：默认开关也收进清单，且必须与 SOURCE_TOGGLES 一致（契约层同样强制）。
    assert.strictEqual(spec.defaultEnabled, mod.SOURCE_TOGGLES[spec.id], `${spec.id}.defaultEnabled 与 SOURCE_TOGGLES 不一致`);
  }
  for (const id of ids) {
    assert(specs.all.some((s) => s.id === id), `SOURCE_HANDLERS 的 ${id} 未进 PROVIDER_SPECS`);
  }
});

console.log(`\nProvider Contract: ${pass} passed, ${fail} failed`);
// R34：原来只有 `if (require.main) process.exit(...)`——被 require 时失败既不退出也不置退出码。
if (fail) process.exitCode = 1;
if (require.main === module) process.exit(fail ? 1 : 0);
