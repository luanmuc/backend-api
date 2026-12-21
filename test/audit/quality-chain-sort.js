#!/usr/bin/env node
/**
 * v9.11.0 源×档位统计驱动排序（Q1~Q7）
 * v9.15.0 冷启动去 verified + 时间衰减 + 搜索源契约（Q8~Q10）
 * 目标：无样本/少样本时必须与旧排序完全一致；样本足够时按「源级分 + 档位分」0.5/0.5 混合，
 * 且业务失败/版权失败不计入有效样本。
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0', env: {},
  request: (u, o, cb) => setTimeout(() => cb(new Error('mock-no-network'), null), 1),
  on: () => {}, send: () => {},
};
const mod = require(path.join(ROOT, 'lx-source.js'));
const D = mod.__debug;
const B = D.breakerMap;

function __exit(code) {
  process.exit(code);
}

function put(id, src, byQuality) {
  B.set(id, {
    state: 'closed', failureCount: 0, lastFailureTime: 0,
    totalRequests: src.req, totalSuccess: src.success, totalTime: src.time,
    probeRequests: 0, probeSuccess: 0, probeTime: 0, copyrightFail: 0,
    byQuality: byQuality || {}, rateLimitCount: 0, rateLimitUntil: 0, rateLimited: false, lastQuality: null,
  });
}

let pass = 0, fails = [];
function rec(id, name, fn) {
  try { fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.message}`); }
}

// 两个等源级分源：无档位样本时稳定保持输入顺序
put('__q_a', { req: 4, success: 4, time: 4000 }, { '128k': { req: 4, success: 0, time: 0, fail: 4, businessFail: 0 } });
put('__q_b', { req: 4, success: 4, time: 4000 }, { '128k': { req: 4, success: 4, time: 1000, fail: 0, businessFail: 0 } });
const AB = [{ id: '__q_a', verified: false }, { id: '__q_b', verified: false }];

rec('Q1', '无档位样本/少样本时排序与旧口径一致（稳定保持原序）', () => {
  const noQ = D.sortChainByHealth(AB).map(x => x.id);
  assert.deepStrictEqual(noQ, ['__q_a', '__q_b']);
  const flac = D.sortChainByHealth(AB, 'flac').map(x => x.id);
  assert.deepStrictEqual(flac, ['__q_a', '__q_b']);
  const sq = D.computeQualityHealthScore('__q_a', 'flac');
  assert.strictEqual(sq.applied, false);
  assert.strictEqual(sq.score, null);
});

rec('Q2', '样本足够时档位分生效并修正排序（128k 0/4 的源被 4/4 源反超）', () => {
  const qa = D.computeQualityHealthScore('__q_a', '128k');
  const qb = D.computeQualityHealthScore('__q_b', '128k');
  assert.strictEqual(qa.applied, true);
  assert.strictEqual(qb.applied, true);
  assert.strictEqual(qa.samples, 4);
  assert.ok(qb.score > qa.score, 'high quality stat must outscore low');
  const sorted = D.sortChainByHealth(AB, '128k').map(x => x.id);
  assert.deepStrictEqual(sorted, ['__q_b', '__q_a']);
});

rec('Q3', '业务失败（版权/无版权）从有效样本剔除，不计入档位分', () => {
  put('__q_biz', { req: 4, success: 4, time: 4000 }, { '128k': { req: 10, success: 1, time: 100, fail: 9, businessFail: 9 } });
  const r = D.computeQualityHealthScore('__q_biz', '128k');
  assert.strictEqual(r.samples, 1);
  assert.strictEqual(r.applied, false);
  put('__q_biz2', { req: 4, success: 4, time: 4000 }, { '128k': { req: 10, success: 1, time: 100, fail: 0, businessFail: 0 } });
  const r2 = D.computeQualityHealthScore('__q_biz2', '128k');
  assert.strictEqual(r2.samples, 10);
  assert.strictEqual(r2.applied, true);
});

rec('Q4', '混合权重 0.5/0.5：源级强+档位弱不被单次坏档完全翻转，公式可复算', () => {
  put('__q_c', { req: 100, success: 100, time: 1000 }, { '128k': { req: 10, success: 0, time: 0, fail: 10, businessFail: 0 } });
  put('__q_d', { req: 100, success: 0, time: 0 }, { '128k': { req: 10, success: 10, time: 1000, fail: 0, businessFail: 0 } });
  const sc = mod.computeHealthScore('__q_c');
  const sd = mod.computeHealthScore('__q_d');
  const qc = D.computeQualityHealthScore('__q_c', '128k');
  const qd = D.computeQualityHealthScore('__q_d', '128k');
  assert.ok(sc.score > sd.score);
  assert.ok(qd.score > qc.score);
  const mc = sc.score * 0.5 + qc.score * 0.5;
  const md = sd.score * 0.5 + qd.score * 0.5;
  const sorted = D.sortChainByHealth([{ id: '__q_c', verified: false }, { id: '__q_d', verified: false }], '128k').map(x => x.id);
  assert.deepStrictEqual(sorted, mc >= md - 0.05 ? ['__q_c', '__q_d'] : ['__q_d', '__q_c']);
  assert.deepStrictEqual(D.sortChainByHealth([{ id: '__q_c', verified: false }, { id: '__q_d', verified: false }]).map(x => x.id), ['__q_c', '__q_d']);
});

rec('Q5', '档位成功次数为 0 时 avgTime 回退源级均时（不拿 9999 二次惩罚）', () => {
  put('__q_e', { req: 4, success: 4, time: 4000 }, { '128k': { req: 4, success: 0, time: 0, fail: 4, businessFail: 0 } });
  const q = D.computeQualityHealthScore('__q_e', '128k');
  assert.strictEqual(q.avgTime, null);
  assert.strictEqual(q.applied, true);
  const sorted = D.sortChainByHealth([{ id: '__q_e', verified: false }, { id: '__q_b', verified: false }], '128k').map(x => x.id);
  assert.deepStrictEqual(sorted, ['__q_b', '__q_e']);
});

rec('Q6', '最小样本边界：1 条不启用，2 条启用', () => {
  put('__q_s1', { req: 0, success: 0, time: 0 }, { '128k': { req: 1, success: 1, time: 100, fail: 0, businessFail: 0 } });
  put('__q_s2', { req: 0, success: 0, time: 0 }, { '128k': { req: 2, success: 2, time: 200, fail: 0, businessFail: 0 } });
  assert.strictEqual(D.computeQualityHealthScore('__q_s1', '128k').applied, false);
  assert.strictEqual(D.computeQualityHealthScore('__q_s2', '128k').applied, true);
});

rec('Q7', '取链主路径显式传入 selectedQuality（集成不脱节）', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'core', '22-chain.js'), 'utf8');
  assert.ok(src.includes('sortChainByHealth(buildSourceChain(platform, selectedQuality, songInfo), selectedQuality)'));
});

rec('Q8', 'v9.15.0 冷启动不再被静态 verified 插队：各平台排序保持链位先验', () => {
  for (const platform of ['kw', 'wy', 'tx', 'mg', 'kg']) {
    const chain = D.buildSourceChain(platform, '128k');
    const sorted = D.sortChainByHealth(chain, '128k');
    assert.deepStrictEqual(sorted.map(h => h.id), chain.map(h => h.id), `${platform} 冷启动排序应保持链位先验`);
  }
  const wy = D.sortChainByHealth(D.buildSourceChain('wy', '128k'), '128k').map(h => h.id);
  assert.strictEqual(wy[0], 'nianxinMcp', `wy 首源应为 nianxinMcp，实际=${wy[0]}`);
  assert.ok(wy.indexOf('suyinKuwo') > 0, 'suyinKuwo 不应再被 verified 顶到 wy 第一');
});

rec('Q9', 'v9.15.0 健康分时间衰减：旧失败随时间变轻，新成功可拉回排序分', () => {
  const realNow = Date.now;
  let now = 1800000000000;
  Date.now = () => now;
  try {
    put('__q_decay', { req: 0, success: 0, time: 0 }, {});
    for (let i = 0; i < 5; i++) mod.recordFailure('__q_decay', '128k', { playDead: false, code: mod.ERROR_CODES.NETWORK_TIMEOUT });
    mod.recordSuccess('__q_decay', 300, '128k');
    const before = mod.computeHealthScore('__q_decay').score;
    now += 24 * 60 * 60 * 1000; // 4 个半衰期，旧失败权重降到 1/16
    const after = mod.computeHealthScore('__q_decay').score;
    assert.ok(after > before, `时间衰减后健康分应回升: ${before} -> ${after}`);
  } finally {
    Date.now = realNow;
  }
});

rec('Q10', 'v9.15.0 搜索匹配源契约：matchMode=search 且默认 identityStrict', () => {
  for (const id of ['suyinKuwo', 'qishuiFallback', 'kuwoOfficial']) {
    const h = mod.SOURCE_HANDLERS[id];
    assert.strictEqual(h.matchMode, 'search', `${id} 应标记 search 匹配`);
    assert.strictEqual(h.identityStrict, true, `${id} 应启用 identityStrict`);
  }
  assert.strictEqual(mod.SOURCE_HANDLERS.xinghaiBackend.matchMode, 'id', '有 ID 锚点的源应标记 id 匹配');
});

console.log(`\nQuality chain sort: ${pass} passed, ${fails.length} failed`);
if (fails.length) process.exitCode = 1;
if (require.main === module) __exit(fails.length ? 1 : 0);
module.exports = { run: () => fails.length };
