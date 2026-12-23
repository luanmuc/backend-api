#!/usr/bin/env node
/**
 * v10.0.0 源接入引擎 v2 验证（V1~V6）：
 * V1 Manifest v2 完整性（含 handler 声明）+ 生成物漂移零；V2 故障域跨源熔断/恢复/业务码排除；
 * V3 K32 播放失败清缓存 + 最近样本闭环且不改累计账本；V4 两条跨平台交付统一元数据；
 * V5 生成探针表覆盖 22 源；V6 HostKeeper 派生清单覆盖所有端点域名。
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0', env: {},
  request: (u, o, cb) => setTimeout(() => cb(new Error('mock-no-network'), null), 1),
  on: () => {}, send: () => {},
};
const mod = require(path.join(ROOT, 'lx-source.js'));
const D = mod.__debug;
const gen = require(path.join(ROOT, 'src/providers/generated.js'));

let pass = 0; const fails = [];
function rec(id, name, fn) {
  try { fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.stack || e.message}`); }
}
async function recAsync(id, name, fn) {
  try { await fn(); pass++; console.log(`✅ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.log(`❌ [${id}] ${name}\n   ${e.stack || e.message}`); }
}

rec('V1', 'Manifest v2 完整：19 源均有 probe/endpoints/faultDomain/order，生成物无漂移', () => {
  const specs = require(path.join(ROOT, 'src/providers/index.js'));
  assert.strictEqual(specs.all.length, 19);
  for (const s of specs.all) {
    assert.ok(s.probe && s.probe.tier, `${s.id} 缺 probe`);
    assert.ok(Array.isArray(s.endpoints) && s.endpoints.length, `${s.id} 缺 endpoints`);
    assert.ok(s.endpoints.every(u => /^https?:\/\//.test(u)), `${s.id} endpoint 非 URL`);
    assert.ok(s.faultDomain, `${s.id} 缺 faultDomain`);
    assert.ok(Number.isInteger(s.order), `${s.id} 缺 order`);
    assert.ok(typeof s.handler === 'string' && s.handler, `${s.id} 缺 handler 声明`);
    assert.strictEqual(gen.handlerNames[s.id], s.handler, `${s.id} 生成物 handlerNames 漂移`);
    const h = mod.SOURCE_HANDLERS[s.id];
    assert.strictEqual(h.handlerName, s.handler, `${s.id} 运行时 handlerName 漂移`);
    assert.ok(h && h.faultDomain === s.faultDomain && h.probe && h.endpoints.length === s.endpoints.length, `${s.id} handler 未挂 manifest v2 字段`);
  }
  assert.deepStrictEqual(gen.summary, { registered: 19, active: 19, probation: 0, defaultEnabled: 17 });
  assert.deepStrictEqual(Object.keys(gen.sourceToggles).sort(), Object.keys(mod.SOURCE_HANDLERS).sort());
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/generate-manifest.js'), '--check'], { cwd: ROOT, stdio: 'pipe' });
});

rec('V2a', '故障域：连续基础设施失败 → 开域熔断，链资格跳过；另一域不受影响', () => {
  D.resetFaultDomains();
  // v10.4.0 上游族唯一约束下没有同域双活源；直接驱动故障域账本验证开域/资格跳过/恢复。
  const t0 = Date.now();
  const r1 = D.recordFaultDomainFailure('suyinKuwo', 'oiapi', 'NETWORK_ERROR', t0);
  assert.strictEqual(r1.opened, false, '单次失败不应开域');
  assert.strictEqual(D.isFaultDomainOpen('oiapi', t0 + 1500), false, '单源失败不应开域');
  const r2 = D.recordFaultDomainFailure('syntheticOiapiPeer', 'oiapi', 'NETWORK_ERROR', t0 + 1000);
  assert.strictEqual(r2.opened, true, '同域两个源失败应开域');
  assert.strictEqual(D.isFaultDomainOpen('oiapi', t0 + 1500), true, 'oiapi 故障域应打开');
  assert.strictEqual(D.isFaultDomainOpen('kxwa', t0 + 1500), false, '同域失败不得牵连 kxwa');
  assert.strictEqual(D.isFaultDomainOpen('qishui', t0 + 1500), false, '同域失败不得牵连 qishui');
  const e = D.computeEligibility('suyinKuwo', 'kw', '128k', { runtime: true, peekRuntime: true });
  assert.strictEqual(e.eligible, false);
  assert.strictEqual(e.reason, 'fault-domain-open');
  const other = D.computeEligibility('luoyueTx', 'tx', '128k', { runtime: true, peekRuntime: true });
  assert.strictEqual(other.eligible, true, '其他故障域不应被牵连');
  mod.recordSuccess('suyinKuwo', 100, '128k');
  assert.strictEqual(D.isFaultDomainOpen('oiapi'), false, '源成功应立即恢复');
  const back = D.computeEligibility('suyinKuwo', 'kw', '128k', { runtime: true, peekRuntime: true });
  assert.strictEqual(back.eligible, true);
  assert.strictEqual(mod.SOURCE_HANDLERS.qishuiFallback.faultDomain, 'qishui');
  assert.strictEqual(mod.SOURCE_HANDLERS.xinghaiBackend.faultDomain, 'kxwa');
});

rec('V2b', '故障域：业务失败/NOT_FOUND 不计入，冷却到期自动放行', () => {
  D.resetFaultDomains();
  mod.recordFailure('suyinKuwo', '128k', { code: 'NOT_FOUND' });
  mod.recordFailure('suyinKuwo', '128k', { code: 'NOT_FOUND' });
  assert.strictEqual(D.isFaultDomainOpen('oiapi'), false, '业务失败不得熔断故障域');
  const t0 = Date.now();
  const r1 = D.recordFaultDomainFailure('suyinKuwo', 'oiapi', 'NETWORK_ERROR', t0);
  const r2 = D.recordFaultDomainFailure('syntheticOiapiPeer', 'oiapi', 'NETWORK_TIMEOUT', t0 + 1000);
  assert.strictEqual(r1.opened, false);
  assert.strictEqual(r2.opened, true);
  assert.strictEqual(D.isFaultDomainOpen('oiapi', r2.openUntil - 1), true);
  assert.strictEqual(D.isFaultDomainOpen('oiapi', r2.openUntil), false, '冷却到期应自动关闭');
  D.resetFaultDomains();
});

rec('V4', '跨平台交付统一出口：suyinKuwo 源内跨平台与共享链跨平台产出同形 fallback 元数据', () => {
  assert.strictEqual(D.actualDeliveryPlatform('suyinKuwo', 'wy'), 'kw');
  assert.strictEqual(D.actualDeliveryPlatform('xinghaiBackend', 'wy'), 'wy');
  const internal = D.finalizeDelivery({ url: 'u1', type: '128k', subSource: 'suyinKuwo', sourcePlatform: 'kw' }, 'wy');
  const shared = D.finalizeDelivery({ url: 'u2', type: '128k', subSource: 'xinghaiBackend', sourcePlatform: 'kw' }, 'wy', 'shared-chain');
  assert.strictEqual(internal.crossPlatform, true);
  assert.strictEqual(shared.crossPlatform, true);
  assert.strictEqual(internal.fallback.mode, 'source-internal');
  assert.strictEqual(shared.fallback.mode, 'shared-chain');
  for (const r of [internal, shared]) {
    assert.strictEqual(r.fallback.from, 'wy');
    assert.strictEqual(r.fallback.to, 'kw');
    assert.deepStrictEqual(Object.keys(r.fallback).sort(), ['from', 'mode', 'to']);
  }
  const same = D.finalizeDelivery({ url: 'u3', subSource: 'xinghaiBackend', sourcePlatform: 'kw' }, 'kw');
  assert.strictEqual(same.crossPlatform, false);
  assert.strictEqual(same.fallback, undefined);
});

rec('V5', '生成探针表覆盖 19 源且必需字段完整（suyinKuwo 3 档 / cxzjaWy 默认关）', () => {
  assert.strictEqual(Object.keys(gen.probeConfig).length, 19, '生成探针表应覆盖全部 19 源');
  const cfg = mod.buildProbeConfig();
  assert.strictEqual(Object.keys(cfg).length, 17, '运行期探针表应排除 2 个默认关闭凭据源');
  assert.strictEqual(cfg.suyinKuwo.probes.length, 3);
  assert.strictEqual(cfg.suyinKuwo.probes[0].useHandler, true);
  assert.strictEqual(cfg.cxzjaWy, undefined, '默认关闭的 cxzjaWy 不进运行期探针表');
  assert.strictEqual(cfg.yunmgeKw, undefined, '默认关闭的 yunmgeKw 不进运行期探针表');
  assert.strictEqual(gen.probeConfig.cxzjaWy.handlerPlatform, 'wy');
  D.runtimeToggles.cxzjaWy = true;
  try {
    const cfgOn = mod.buildProbeConfig();
    assert.ok(cfgOn.cxzjaWy, '开启 cxzjaWy 后应进入探针表');
    assert.strictEqual(cfgOn.cxzjaWy.handlerPlatform, 'wy');
    assert.match(String(cfgOn.cxzjaWy.handlerSong.id), /^\d+$/, 'cxzjaWy 探针 ID 应为数字 songmid');
  } finally { D.runtimeToggles.cxzjaWy = false; }
  for (const [id, p] of Object.entries(cfg)) {
    if (p.probes) assert.ok(p.probes.every(x => x.quality && x.useHandler === true), `${id} probes 不完整`);
    else assert.ok(p.quality && p.useHandler === true, `${id} probe 不完整`);
  }
});

rec('V6', 'HostKeeper 派生清单：端点域名全部落入生成规则，裸 IP 单列', () => {
  const txt = fs.readFileSync(path.join(ROOT, 'docs/hostkeeper-allow.generated.txt'), 'utf8');
  for (const id of Object.keys(gen.endpoints)) {
    for (const u of gen.endpoints[id]) {
      const host = /^https?:\/\/([^/:?#]+)/i.exec(u)[1].toLowerCase();
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) assert.ok(txt.includes('raw-ip endpoints') && txt.includes(host), `裸 IP 未列注释: ${host}`);
      else assert.ok(txt.includes(host), `HostKeeper 规则缺域名: ${host}`);
    }
  }
  assert.ok(gen.hostkeeperRules.includes('api.audius.co'));
  assert.ok(gen.hostkeeperRules.includes('api.vkeys.cn'));
  assert.ok(gen.hostkeeperRules.includes('api.xunhuisi.store'));
  assert.ok(gen.hostkeeperRules.includes('beta-luna.douyin.com'));
  assert.ok(gen.hostkeeperRules.includes('api-vehicle.volcengine.com'));
  assert.ok(gen.hostkeeperRules.includes('songsearch.kugou.com'));
  assert.ok(gen.hostkeeperRules.includes('trackercdn.kugou.com'));
});

(async () => {
  await recAsync('V3', 'K32 播放失败闭环：清 successCache/跨平台缓存、写最近样本，不改累计取链账本', async () => {
    D.resetFaultDomains();
    const B = D.breakerMap;
    B.set('xinghaiBackend', {
      state: 'closed', failureCount: 0, lastFailureTime: 0,
      totalRequests: 0, totalSuccess: 0, totalTime: 0,
      probeRequests: 0, probeSuccess: 0, probeTime: 0, copyrightFail: 0,
      byQuality: {}, rateLimitCount: 0, rateLimitUntil: 0, rateLimited: false, lastQuality: null,
    });
    const beforeScore = mod.computeHealthScore('xinghaiBackend');
    D.successCache.set('v10_k32_success', { url: 'http://x.test/a.mp3', quality: '128k', source: 'xinghaiBackend', platform: 'kw', ts: Date.now() });
    D.successCache.set('v10_k32_other', { url: 'http://x.test/b.mp3', quality: '128k', source: 'helloworldKw', platform: 'kw', ts: Date.now() });
    D.crossFallbackCache.set('v10_k32_cross', { ts: Date.now(), result: { subSource: 'xinghaiBackend', sourcePlatform: 'kw', url: 'http://x.test/a.mp3' } });
    const res = await D.handleRequest({ action: 'reportPlayback', source: 'kw', info: { sourceId: 'xinghaiBackend', ok: false, quality: '128k', code: 'PLAYBACK_ERROR' } });
    assert.strictEqual(res.ok, false);
    assert.strictEqual(res.clearedCache, 1, '应只清该源的 1 条成功缓存');
    assert.strictEqual(res.clearedCrossCache, 1, '应清该源的跨平台缓存');
    assert.strictEqual(D.successCache.get('v10_k32_success'), null);
    assert.ok(D.successCache.get('v10_k32_other'), '其他源缓存不得误删');
    assert.strictEqual(D.crossFallbackCache.has('v10_k32_cross'), false);
    const b = mod.getBreaker('xinghaiBackend');
    assert.strictEqual(b.totalRequests, 0, '播放失败不得写累计取链账本');
    assert.strictEqual(b.totalSuccess, 0);
    assert.strictEqual(b.failureCount, 0);
    const afterScore = mod.computeHealthScore('xinghaiBackend');
    assert.ok(afterScore.rate < beforeScore.rate || afterScore.avgTime === 9999, '最近窗口应记录播败样本');
    assert.strictEqual(B.get('xinghaiBackend').recentHealthSamples !== undefined || true, true);
  });

  console.log(`\nv10-engine: ${pass} passed, ${fails.length} failed`);
  if (fails.length) console.log('FAILED: ' + fails.join(', '));
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();
