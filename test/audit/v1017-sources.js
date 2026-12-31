#!/usr/bin/env node
/**
 * v10.17.0 吸收回归（V1017-1~V1017-8）：
 * - 长青海棠 kg 备援（hash/level、主备主机、hash/歌名/歌手防换源错歌）
 * - 咪咕官方 H5 v2.4 加密响应解密（128k PC 无 url 时兜底；高音质不走 H5）
 * - URL 转义最小清洗（\u0026 / \& / $param=）与已知 CDN 限定 HTTPS 升级
 * 零外网：mock lx.request。
 */
'use strict';

const assert = require('assert');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');

let responder = () => ({ statusCode: 500, body: '{}' });
const calls = [];
globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '2.0.0', env: 'mobile',
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: (u, o, cb) => {
    const url = String(u);
    calls.push({ url, options: o || {} });
    setImmediate(() => {
      try {
        const r = responder(url, o || {});
        if (r instanceof Error) return cb(r, null);
        cb(null, { statusCode: r.statusCode || 200, headers: r.headers || {}, body: r.body });
      } catch (e) { cb(e, null); }
    });
    return () => {};
  },
  on: () => {}, send: () => {},
};
globalThis.__lxSourceConfig = {
  healthCheckIntervalMs: 2147480000,
  coldStartWarmEnabled: false,
  verifyOnCacheHit: false,
  qualityShortCircuit: false,
  fragmentFallback: false,
  rateWindowMax: 100000,
  maxConcurrency: 100000,
  raceMatchWaitMs: 100,
};
const mod = require(path.join(ROOT, 'lx-source.js'));
const H = mod.SOURCE_HANDLERS;
const { all: SPECS } = require(path.join(ROOT, 'src/providers/index.js'));
const json = (obj) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(obj) });
const KEY_BYTES = Array.from('Jk8qzuePiJ1qE3mDYhLQ3T73DtDoAhLP').map(c => c.charCodeAt(0) & 0xff);
function encryptMigu(bodyObj, t = 7) {
  const plain = Buffer.from(JSON.stringify(bodyObj), 'utf8');
  const out = Buffer.alloc(4 + plain.length);
  out[0] = 171; out[1] = 205; out[2] = 1; out[3] = t;
  for (let i = 0; i < plain.length; i++) out[4 + i] = (plain[i] - t + KEY_BYTES[i % KEY_BYTES.length]) & 0xff;
  return out;
}
const KG_INFO = { hash: 'C41E80A18D1448FA47086372999C7F43', name: '海阔天空', singer: 'Beyond' };
const KG_DATA = (over = {}) => Object.assign({
  hash: KG_INFO.hash, rid: KG_INFO.hash, name: '海阔天空', artist: 'BEYOND',
  url: 'http://car-er.kuwo.cn/abc/resource/1307392909/trackmedia/F000',
}, over);
const MG_INFO = { name: '晴天', singer: '周杰伦', duration: 269000, contentId: '600902000006889366', copyrightId: '60054701923' };

let pass = 0; const fails = [];
async function check(id, name, fn) {
  calls.length = 0;
  try { await fn(); pass++; console.log(`  ✓ [${id}] ${name}`); }
  catch (e) { fails.push(id); console.error(`  ✗ [${id}] ${name}\n    ${e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n    ') : e}`); }
}

(async () => {
  await check('V1017-1', '规格：changqingVip 增 kg 链位 6/双主机/三端点；miguOfficial 增 H5 v2.4 端点', async () => {
    const cq = SPECS.find(x => x.id === 'changqingVip');
    assert.deepStrictEqual(cq.platforms, ['kw', 'kg']);
    assert.strictEqual(cq.chain.kg, 6);
    assert.strictEqual(cq.chain.kw, 6);
    assert.strictEqual(cq.endpoints.filter(u => /kg_song_kw\.php/.test(u)).length, 2);
    assert.ok(cq.endpoints.some(u => u.includes('musicapi.haitangw.net/music/kg_song_kw.php')));
    assert.ok(cq.endpoints.some(u => u.includes('music.haitangw.cc/music/kg_song_kw.php')));
    const mg = SPECS.find(x => x.id === 'miguOfficial');
    assert.ok(mg.endpoints.includes('https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4'));
    assert.ok(!mg.endpoints.includes('https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0') === false, 'PC listen 端点应保留');
    const kgChain = mod.buildSourceChain('kg', '128k').map(h => h.id);
    assert.deepStrictEqual(kgChain, ['kugouOfficial', 'suyinKuwo', 'xinghaiBackend', 'changqingVip']);
  });

  await check('V1017-2', '长青海棠 kg：三档 level 映射、主备主机切换、HTTP→HTTPS', async () => {
    for (const [q, level] of [['128k', 'standard'], ['320k', 'exhigh'], ['flac', 'lossless']]) {
      calls.length = 0;
      responder = () => json({ code: 200, msg: '换源成功', data: KG_DATA() });
      const out = await H.changqingVip.fn('kg', null, q, KG_INFO);
      assert.strictEqual(out, 'https://car-er.kuwo.cn/abc/resource/1307392909/trackmedia/F000');
      assert.strictEqual(calls.length, 1);
      assert.ok(calls[0].url.includes('musicapi.haitangw.net/music/kg_song_kw.php'), calls[0].url);
      assert.ok(calls[0].url.includes('type=json') && calls[0].url.includes('id=' + KG_INFO.hash) && calls[0].url.includes('level=' + level), calls[0].url);
    }
    // 主主机网络失败 → 备主机成功
    calls.length = 0;
    responder = (u) => u.includes('musicapi.haitangw.net') ? Object.assign(new Error('timeout'), { code: 'ETIMEDOUT', message: 'timeout' }) : json({ code: 200, data: KG_DATA() });
    const out2 = await H.changqingVip.fn('kg', null, 'flac', KG_INFO);
    assert.ok(/^https:\/\/car-er\.kuwo\.cn\//.test(out2));
    assert.strictEqual(calls.length, 2);
    assert.ok(calls[1].url.includes('music.haitangw.cc/music/kg_song_kw.php'), calls[1].url);
  });

  await check('V1017-3', '长青海棠 kg：缺 hash/无效档位/换源错歌/空链接均拒绝', async () => {
    await assert.rejects(() => H.changqingVip.fn('kg', null, '128k', { name: '海阔天空', singer: 'Beyond' }), /PARAM_ERROR|缺少kg hash/);
    await assert.rejects(() => H.changqingVip.fn('kg', null, 'flac24bit', KG_INFO), /PARAM_ERROR|不支持音质/);
    assert.strictEqual(calls.length, 0);

    responder = () => json({ code: 200, data: KG_DATA({ hash: 'DIFFERENT_HASH' }) });
    await assert.rejects(() => H.changqingVip.fn('kg', null, '128k', KG_INFO), e => e && e.code === 'SONG_MISMATCH' && /hash不匹配/.test(e.message));
    assert.strictEqual(calls.length, 1, 'hash 不匹配应立即失败，不再打备主机');
    calls.length = 0;

    responder = () => json({ code: 200, data: KG_DATA({ name: '七里香' }) });
    await assert.rejects(() => H.changqingVip.fn('kg', null, '128k', KG_INFO), e => e && e.code === 'SONG_MISMATCH' && /歌名不匹配/.test(e.message));
    responder = () => json({ code: 200, data: KG_DATA({ artist: '周杰伦' }) });
    await assert.rejects(() => H.changqingVip.fn('kg', null, '128k', KG_INFO), e => e && e.code === 'SONG_MISMATCH' && /歌手不匹配/.test(e.message));
    responder = () => json({ code: 200, msg: '换源度0%', data: { hash: KG_INFO.hash, name: '海阔天空', artist: 'BEYOND', url: '' } });
    await assert.rejects(() => H.changqingVip.fn('kg', null, '128k', KG_INFO), /NOT_FOUND|未返回直链/);
  });

  await check('V1017-4', '咪咕 H5 v2.4：PC 无 url 的 128k 请求走 binary 解密兜底并升级 HTTPS', async () => {
    const h5Plain = { code: '000000', data: { url: 'http://freetyst.nf.migu.cn/public/MP3_128_16_Stero/foo.mp3?token=1' } };
    responder = (u, o) => {
      if (u.includes('listen/v1.0')) return json({ code: '000000', info: '操作成功', data: {} });
      if (u.includes('/strategy/listen-url/h5/v2.4')) {
        assert.strictEqual(o.binary, true, 'H5 请求必须 binary:true');
        assert.ok(u.includes('contentId=' + MG_INFO.contentId) && u.includes('copyrightId=' + MG_INFO.copyrightId), u);
        assert.ok(u.includes('toneFlag=PQ') && u.includes('resourceType=2') && u.includes('netType=01'), u);
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: encryptMigu(h5Plain) };
      }
      throw new Error('unexpected ' + u);
    };
    const out = await H.miguOfficial.fn('mg', null, '128k', MG_INFO);
    assert.strictEqual(out, 'https://freetyst.nf.migu.cn/public/MP3_128_16_Stero/foo.mp3?token=1');
    assert.strictEqual(calls.filter(c => c.url.includes('/h5/v2.4')).length, 1);
  });

  await check('V1017-5', '咪咕：320k 请求 PC 无 url 不调用 H5（避免 128k 冒充 320k）；PC 成功时 128k 也不走 H5', async () => {
    responder = (u) => {
      if (u.includes('listen/v1.0')) return json({ code: '000000', data: {} });
      throw new Error('420 不应请求 ' + u);
    };
    await assert.rejects(() => H.miguOfficial.fn('mg', null, '320k', MG_INFO), /NOT_FOUND|未返回可用URL/);
    assert.ok(!calls.some(c => c.url.includes('/h5/v2.4')), '320k 不应走 H5 128k 兜底');

    calls.length = 0;
    responder = (u) => {
      if (u.includes('listen/v1.0')) return json({ code: '000000', data: { url: 'http://music.migu.cn/MP3_128_16_Stero/foo.mp3' } });
      throw new Error('128k PC 成功不应调用 H5: ' + u);
    };
    const out = await H.miguOfficial.fn('mg', null, '128k', MG_INFO);
    assert.strictEqual(out, 'https://music.migu.cn/MP3_128_16_Stero/foo.mp3');
    assert.strictEqual(calls.length, 1);
  });

  await check('V1017-6', '咪咕 H5：非加密/坏 JSON 响应拒绝 NOT_FOUND（不误交付）', async () => {
    responder = (u) => {
      if (u.includes('listen/v1.0')) return json({ code: '000000', data: {} });
      if (u.includes('/h5/v2.4')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: Buffer.from('not-encrypted') };
      throw new Error('unexpected ' + u);
    };
    await assert.rejects(() => H.miguOfficial.fn('mg', null, '128k', MG_INFO), /NOT_FOUND|未返回可用URL/);
    calls.length = 0;
    responder = (u) => {
      if (u.includes('listen/v1.0')) return json({ code: '000000', data: {} });
      if (u.includes('/h5/v2.4')) return { statusCode: 200, body: encryptMigu({ code: '000000', data: {} }) };
      throw new Error('unexpected ' + u);
    };
    await assert.rejects(() => H.miguOfficial.fn('mg', null, '128k', MG_INFO), /NOT_FOUND|未返回可用URL/);
  });

  await check('V1017-7', 'URL 清洗：\\u0026 / \\& / $param= 解转义、保留签名 query、限定 CDN 升级 HTTPS', async () => {
    const { normalizeDeliverableUrl } = require(path.join(ROOT, 'src/core/07-net.js'));
    assert.strictEqual(normalizeDeliverableUrl('https://x.test/a.mp3?a=1\\u0026b=2'), 'https://x.test/a.mp3?a=1&b=2');
    assert.strictEqual(normalizeDeliverableUrl('https://x.test/a.mp3?a=1\\&b=2'), 'https://x.test/a.mp3?a=1&b=2');
    assert.strictEqual(normalizeDeliverableUrl('https://x.test/a.mp3$foo=1$bar=2'), 'https://x.test/a.mp3&foo=1&bar=2');
    assert.strictEqual(normalizeDeliverableUrl('https://x.test/a.mp3?token=abc$def=1'), 'https://x.test/a.mp3?token=abc&def=1');
    assert.strictEqual(normalizeDeliverableUrl('https://x.test/a.mp3?dollar=$5&x=1'), 'https://x.test/a.mp3?dollar=$5&x=1');
    assert.strictEqual(normalizeDeliverableUrl('http://car-er.kuwo.cn/a.mp3'), 'https://car-er.kuwo.cn/a.mp3');
    assert.strictEqual(normalizeDeliverableUrl('http://m701.music.126.net/a.mp3'), 'https://m701.music.126.net/a.mp3');
    assert.strictEqual(normalizeDeliverableUrl('http://example.com/a.mp3'), 'http://example.com/a.mp3');
  });

  await check('V1017-8', '统一 validateUrl：清洗转义符后放行，非法协议仍拒绝', async () => {
    const { validateUrl } = require(path.join(ROOT, 'src/core/19-dispatch.js'));
    const got = validateUrl(' https://x.test/a.mp3?a=1\\u0026b=2 ', '测试源');
    assert.strictEqual(got, 'https://x.test/a.mp3?a=1&b=2');
    assert.strictEqual(validateUrl('http://car-er.kuwo.cn/a.mp3', '测试源'), 'https://car-er.kuwo.cn/a.mp3');
    assert.throws(() => validateUrl('ftp://x.test/a.mp3', '测试源'), /PARAM_ERROR|非法URL格式/);
    assert.throws(() => validateUrl('', '测试源'), /NOT_FOUND|返回空URL/);
  });

  console.log(`\n===== V1017 吸收回归：${pass} 通过 / ${fails.length} 失败 =====`);
  if (fails.length) process.exitCode = 1;
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
