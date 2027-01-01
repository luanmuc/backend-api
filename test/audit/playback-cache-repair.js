#!/usr/bin/env node
/**
 * 播放全链路缓存修复回归（音源仓侧）
 * v10.18.0（R165）：缓存严格同档命中——只有实交付档槽（含合理降档写入的实际档）可被同档复用；
 * 请求高档不得命中低档槽，请求低档也不得命中高档槽（双向取消跨档缓存）。
 * C1 降档交付后重新请求高档必须重新外呼；请求自己实际交付档可命中同档缓存
 * C2 过期缓存兜底前必须验真：验真失败/片段直接丢弃，返回失败
 * C3 过期缓存验真通过且档位一致时仍可兜底返回
 * 由 ci.yml 的 test/** 路径触发，确保跨仓文档修正后的最近 push CI 可刷新为绿
 */
const path = require('path');
const SRC = path.join(__dirname, '../../lx-source.js');

let handler = null;
let counts = {};
let fetchFault = null;
let probeFault = null;
const resetCounts = () => { counts = {}; };
const totalCalls = () => Object.values(counts).reduce((a, b) => a + b, 0);

const audio = (body, ct, tot) => ({ statusCode: 206, headers: { 'content-type': ct, ...(tot ? { 'content-range': `bytes 0-1023/${tot}` } : {}) }, body });
const flac = (sec, sr = 44100) => {
  const b = Buffer.alloc(64); b.write('fLaC', 0, 'ascii'); b[4] = 0x80; b[7] = 34;
  b[18] = (sr >> 12) & 0xFF; b[19] = (sr >> 4) & 0xFF; b[20] = (sr & 0x0F) << 4;
  const t = Math.round(sec * sr);
  b[21] = Math.floor(t / 4294967296) & 0x0F; b[22] = Math.floor(t / 16777216) & 0xFF;
  b[23] = Math.floor(t / 65536) & 0xFF; b[24] = Math.floor(t / 256) & 0xFF; b[25] = t & 0xFF;
  return b;
};
const OK_AUDIO = () => audio(flac(269.7), 'audio/flac', 55397039);

const setLx = () => {
  globalThis.lx = {
    EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
    version: '2.0.0', env: 'mobile',
    utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
    request(url, opts, cb) {
      const u = String(url);
      counts[u] = (counts[u] || 0) + 1;
      let r;
      try {
        if (u.includes('audio.test')) r = probeFault ? probeFault(u, opts) : OK_AUDIO();
        else r = fetchFault ? fetchFault(u, opts) : { error: 'ECONNREFUSED' };
      } catch (e) { return setTimeout(() => cb(e, null), 1); }
      setTimeout(() => {
        if (r && r.error) return cb(Object.assign(new Error(String(r.error)), { code: r.error }), null);
        cb(null, { statusCode: r.statusCode, headers: r.headers || {}, body: r.body ?? '', url: u });
      }, 1);
    },
    on(n, h) { if (n === 'request') handler = h; }, send() {},
  };
};
const BASE_CFG = {
  breakerCooldownMs: 60, breakerThreshold: 3,
  rateWindowMs: 80, rateWindowMax: 100000,
  cacheTtlMs: 600000, cacheTtlHighQualityMs: 600000,
  failCacheExpiredMs: 20, failCacheNotFoundMs: 20, allFailShortTtlMs: 20,
  verifyTimeoutMs: 400, verifyDelivery: true,
  fragmentFallback: false, truthfulQuality: true,
  healthCheckIntervalMs: 3600000,
  crossPlatformGraceMs: 6000, crossPlatformSearchTimeoutMs: 200,
  raceBudgetMs: 400, raceBudgetPerQuality: 400, raceBudgetFloorMs: 150,
  probeSleepAfterDead: 0, probeWakeEveryRound: 0,
};
const fresh = (cfg, toggles) => {
  setLx();
  resetCounts();
  probeFault = null; fetchFault = null;
  globalThis.__lxSourceConfig = Object.assign({}, BASE_CFG, cfg || {});
  const p = require.resolve(SRC);
  if (require.cache[p]) delete require.cache[p];
  const m = require(SRC);
  if (toggles) for (const k of Object.keys(m.runtimeToggles)) m.runtimeToggles[k] = toggles.includes(k);
  return m;
};
const okJSON = (name) => () => ({
  statusCode: 200, headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ message: `音乐链接：https://cdn.test/audio.test/${name}.mp3\n歌名：晴天\n歌手：周杰伦\n时长：269.7` }),
});

const res = [];
const check = (id, name, ok, detail = '') => {
  res.push(!!ok);
  console.log(`${ok ? '✓' : '✗'} [${id}] ${name}${detail ? ' — ' + detail : ''}`);
};

async function main() {
  // C1：请求 flac24bit，实际只交付 flac（降档）→ 再次请求 flac24bit 不得命中 flac 槽；
  // 请求 flac 可命中 flac 槽；请求 128k 不得命中 flac 槽。
  {
    resetCounts();
    const m = fresh(Object.assign({}, BASE_CFG, { verifyOnCacheHit: false }), ['suyinKuwo']);
    fetchFault = okJSON('c1');
    probeFault = () => OK_AUDIO();
    const song = { name: '晴天', singer: '周杰伦', duration: 269700 };
    const r1 = await m.getUrlWithFallback('kw', song, 'flac24bit').catch(e => ({ err: e }));
    check('C1a', '首次高档请求成功且按实际交付档标注', !!(r1 && r1.url), r1 && r1.err ? String(r1.err.code) : `type=${r1 && r1.type} conf=${r1 && r1.qualityConfidence}`);
    const n1 = totalCalls();
    const r2 = await m.getUrlWithFallback('kw', song, 'flac24bit').catch(e => ({ err: e }));
    const n2 = totalCalls();
    check('C1b', '再次请求高档不得命中低档槽（重新外呼）', !!(r2 && r2.url) && n2 > n1, `calls ${n1}→${n2} type=${r2 && r2.type}`);
    const r3 = await m.getUrlWithFallback('kw', song, 'flac').catch(e => ({ err: e }));
    const n3 = totalCalls();
    check('C1c', '请求实际交付档可命中同档缓存（无新增外呼）', !!(r3 && r3.url === r1.url) && n3 === n2, `calls ${n2}→${n3} type=${r3 && r3.type}`);
    const r4 = await m.getUrlWithFallback('kw', song, '128k').catch(e => ({ err: e }));
    const n4 = totalCalls();
    check('C1d', '请求低档不得命中高档缓存（反向不跨档）', !!(r4 && r4.url) && n4 > n3, `calls ${n3}→${n4} type=${r4 && r4.type}`);
  }

  // C2：过期缓存验真失败（片段）→ 不得返回死链/片段
  {
    resetCounts();
    const m = fresh(Object.assign({}, BASE_CFG, { cacheTtlMs: 120, cacheTtlHighQualityMs: 120, verifyOnCacheHit: false }), ['suyinKuwo']);
    fetchFault = okJSON('c2');
    probeFault = () => OK_AUDIO();
    const song = { name: '晴天', singer: '周杰伦', duration: 269700 };
    const r1 = await m.getUrlWithFallback('kw', song, 'flac');
    await new Promise(r => setTimeout(r, 350));
    fetchFault = () => ({ error: 'ECONNRESET' });
    probeFault = () => audio(flac(5), 'audio/flac', 55397039); // 5 秒片段，原曲 269.7s
    let r2 = null, err2 = null;
    try { r2 = await m.getUrlWithFallback('kw', song, 'flac'); } catch (e) { err2 = e; }
    check('C2', '过期缓存验真不合格被丢弃，不返回坏链', !!(r1 && r1.url) && !r2 && !!err2, `r2=${r2 ? r2.url : '无'} err=${err2 && err2.code}`);
  }

  // C3：过期缓存验真通过 → 仍可兜底返回
  {
    resetCounts();
    const m = fresh(Object.assign({}, BASE_CFG, { cacheTtlMs: 120, cacheTtlHighQualityMs: 120, verifyOnCacheHit: false }), ['suyinKuwo']);
    fetchFault = okJSON('c3');
    probeFault = () => OK_AUDIO();
    const song = { name: '晴天', singer: '周杰伦', duration: 269700 };
    const r1 = await m.getUrlWithFallback('kw', song, 'flac');
    await new Promise(r => setTimeout(r, 350));
    fetchFault = () => ({ error: 'ECONNRESET' });
    probeFault = () => OK_AUDIO();
    const r3 = await m.getUrlWithFallback('kw', song, 'flac').catch(e => ({ err: e }));
    check('C3', '过期缓存验真通过仍可兜底', !!(r3 && r3.url === r1.url), r3 && r3.err ? String(r3.err.code) : `type=${r3 && r3.type}`);
  }

  // C4（v10.19.0 / SF-02 + F-11）：交付结果必须透出 expiresAt / verified / cacheable，
  // App 才能按 min(档位 TTL, expiresAt-ts) 收敛缓存；跨平台缓存同样服从 expiresAt/cacheable。
  {
    resetCounts();
    const m = fresh(Object.assign({}, BASE_CFG, { verifyOnCacheHit: false }), ['suyinKuwo']);
    const expSec = Math.floor(Date.now() / 1000) + 600;
    fetchFault = () => ({
      statusCode: 200, headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: `音乐链接：https://cdn.test/audio.test/c4.mp3?expires=${expSec}\n歌名：晴天\n歌手：周杰伦\n时长：269.7` }),
    });
    probeFault = () => OK_AUDIO();
    const song = { name: '晴天', singer: '周杰伦', duration: 269700, songmid: 'c4exp' };
    const r1 = await m.getUrlWithFallback('kw', song, 'flac').catch(e => ({ err: e }));
    check('C4a', '首次交付透出 expiresAt(epoch ms) / verified / cacheable',
      !!r1 && r1.expiresAt === expSec * 1000 && r1.verified === true && r1.cacheable === true,
      r1 && !r1.err ? `exp=${r1.expiresAt} verified=${r1.verified} cacheable=${r1.cacheable}` : String(r1 && r1.err));
    const n1 = totalCalls();
    const r2 = await m.getUrlWithFallback('kw', song, 'flac').catch(e => ({ err: e }));
    check('C4b', '缓存命中保留 expiresAt 且仍标记已验证/可缓存',
      !!r2 && r2.expiresAt === expSec * 1000 && r2.verified === true && r2.cacheable === true && totalCalls() === n1,
      r2 && !r2.err ? `exp=${r2.expiresAt} calls=${totalCalls()}` : String(r2 && r2.err));
    const frag = m.__debug.finalizeDelivery({ url: 'https://cdn.test/audio.test/frag.mp3', type: '128k', fragment: true }, 'kw');
    check('C4c', '试听片段交付默认 cacheable=false', frag.cacheable === false && frag.verified === true, `cacheable=${frag.cacheable}`);
    const unv = m.__debug.finalizeDelivery({ url: 'https://cdn.test/audio.test/unv.mp3', type: '128k', verified: false }, 'kw');
    check('C4d', '未验真交付 verified=false 但 cacheable=true（App 短 TTL 接力）', unv.verified === false && unv.cacheable === true, `verified=${unv.verified} cacheable=${unv.cacheable}`);
    const cross = require('../../src/core/33-cross-cache.js');
    const cs = { name: '跨缓存歌', singer: 'x', duration: 269700, songmid: 'c4cross' };
    const now = Date.now();
    cross.setCrossFallbackCached('kw', cs, '128k', { url: 'https://cdn.test/near.mp3', expiresAt: now + 20000, cacheable: true });
    const near = cross.getCrossFallbackCached('kw', cs, '128k');
    cross.setCrossFallbackCached('kw', cs, '320k', { url: 'https://cdn.test/no.mp3', cacheable: false, expiresAt: now + 600000 });
    const noCache = cross.getCrossFallbackCached('kw', cs, '320k');
    cross.setCrossFallbackCached('kw', cs, 'flac', { url: 'https://cdn.test/ok.mp3', cacheable: true, expiresAt: now + 600000 });
    const okCross = cross.getCrossFallbackCached('kw', cs, 'flac');
    cross.setCrossFallbackCached('kw', cs, 'flac24bit', { url: 'https://cdn.test/unv.mp3', verified: false, cacheable: true, expiresAt: now + 600000 });
    const unvCross = cross.getCrossFallbackCached('kw', cs, 'flac24bit');
    check('C4e', '跨平台缓存拒绝临期(<30s)/cacheable=false/verified=false 条目，正常条目命中', !near && !noCache && !unvCross && !!okCross, `near=${!!near} noCache=${!!noCache} unv=${!!unvCross} ok=${!!okCross}`);
  }

  // C4f（v10.19.1）：真实链路的未验真交付保持 verified=false + cacheable=true（源侧不写长缓存，App 短 TTL 预取接力）。
  {
    resetCounts();
    const m = fresh(Object.assign({}, BASE_CFG, { verifyOnCacheHit: false, verifyTimeoutMs: 20, verifyRetryTimeoutMs: 20 }), ['suyinKuwo']);
    fetchFault = okJSON('c4f');
    let c4fProbeCalls = 0;
    // 首次探测给 handler 的可播预检放行；随后验真探针超时无结论 → 交付 unverified
    probeFault = () => (++c4fProbeCalls <= 1 ? OK_AUDIO() : { error: 'timeout' });
    const song = { name: '晴天', singer: '周杰伦', duration: 269700, songmid: 'c4unv' };
    const r = await m.getUrlWithFallback('kw', song, '128k').catch(e => ({ err: e }));
    check('C4f', '未验真链路交付 verified=false/cacheable=true 且源侧不写成功缓存',
      !!(r && r.url) && r.verified === false && r.cacheable === true && r.qualityConfidence === 'unknown',
      r && !r.err ? `verified=${r.verified} cacheable=${r.cacheable} conf=${r.qualityConfidence}` : String(r && r.err));
    const n1 = totalCalls();
    await m.getUrlWithFallback('kw', song, '128k').catch(() => null);
    check('C4g', '未验真交付不写源侧 6h 成功缓存（再次请求重新外呼）', totalCalls() > n1, `calls ${n1}→${totalCalls()}`);
  }

  const failed = res.filter(x => !x).length;
  console.log(`\n===== 播放缓存修复回归：${res.length - failed} 通过 / ${failed} 失败 =====`);
  return failed;
}

if (require.main === module) {
  main().then(failed => process.exit(failed ? 1 : 0)).catch(e => { console.error(e); process.exit(1); });
}
module.exports = { main };