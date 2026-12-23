#!/usr/bin/env node
/**
 * v10.2.0 回归（V102-1~V102-2）：
 * - baimusicWy：wy 链尾候选，128k/320k/flac 直链 + 网易 CDN 前置校验（拒绝非 music.126.net / d1 dmusic 试听直链）
 * - cxzjaWy：429/511/514 限流码统一归一 RATE_LIMIT
 */
globalThis.__lxSourceConfig = { cxzjaWyToken: 'test-token' };
const assert = require('assert');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
let mockResponder = () => ({ statusCode: 500, body: '{}' });
const calls = [];

globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0', env: 'mobile',
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: (u, o, cb) => {
    calls.push({ url: String(u), options: o || {} });
    setImmediate(() => {
      try {
        const r = mockResponder(String(u), o || {});
        cb(null, { statusCode: r.statusCode || 200, headers: r.headers || { 'content-type': 'application/json' }, body: r.body });
      } catch (e) {
        cb(e, null);
      }
    });
  },
  on: () => {}, send: () => {},
};
const mod = require(path.join(ROOT, 'lx-source.js'));
const H = mod.SOURCE_HANDLERS;
const { all: PROVIDER_SPECS_ALL } = require(path.join(ROOT, 'src', 'providers', 'index.js'));
const json = (obj) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(obj) });

let pass = 0; const fails = [];
async function recAsync(id, name, fn) {
  calls.length = 0;
  try {
    await fn();
    pass++;
    console.log(`✅ [${id}] ${name}`);
  } catch (e) {
    fails.push(id);
    console.log(`❌ [${id}] ${name}\n   ${e.stack || e.message}`);
  }
}

(async () => {
  await recAsync('V102-1', 'baimusicWy：wy 链尾候选、三档直链、网易 CDN 前置校验', async () => {
    const spec = PROVIDER_SPECS_ALL.find(x => x.id === 'baimusicWy');
    assert.ok(spec, '缺少 baimusicWy 规格');
    assert.strictEqual(spec.lifecycle, 'active');
    assert.strictEqual(spec.defaultEnabled, true);
    assert.deepStrictEqual(spec.qualitys, ['128k', '320k', 'flac']);
    assert.strictEqual(spec.chain.wy, 14);
    assert.strictEqual(spec.faultDomain, 'baimusic');
    assert.ok(H.baimusicWy, '缺少 baimusicWy handler');

    for (const q of ['128k', '320k', 'flac']) {
      mockResponder = (u) => {
        assert.ok(u.includes('/baimusic/musicurl.php?source=wy&musicId=347230&quality=' + q), `请求参数不对: ${u}`);
        return json({ code: 0, url: `https://m701.music.126.net/${q}.mp3` });
      };
      const u = await H.baimusicWy.fn('wy', '347230', q, { songmid: '347230', name: '海阔天空', singer: 'Beyond', duration: 326000 });
      assert.strictEqual(u, `https://m701.music.126.net/${q}.mp3`);
      assert.ok(calls.some(c => c.url.includes('source=wy&musicId=347230')));
      calls.length = 0;
    }

    // HTTP CDN 会升级 HTTPS 后通过
    mockResponder = () => json({ code: 0, url: 'http://m701.music.126.net/http-upgrade.mp3' });
    assert.strictEqual(await H.baimusicWy.fn('wy', '347230', '128k', { songmid: '347230' }), 'https://m701.music.126.net/http-upgrade.mp3');

    // 非网易 CDN / d1 dmusic 试听直链前置拒绝
    for (const bad of ['https://music.163.com/song/media/outer/url?id=347230.mp3', 'https://d1.music.126.net/dmusic/preview.mp3', 'https://evil.example.com/music.126.net.mp3']) {
      mockResponder = () => json({ code: 0, url: bad });
      await assert.rejects(() => H.baimusicWy.fn('wy', '347230', '128k', { songmid: '347230' }), /NOT_FOUND|非 music\.126\.net 直链/);
    }

    mockResponder = () => json({ code: 0, url: 'https://m701.music.126.net/x.mp3' });
    await assert.rejects(() => H.baimusicWy.fn('wy', '347230', 'flac24bit', { songmid: '347230' }), /PARAM_ERROR|不支持音质/);
  });

  await recAsync('V102-2', 'cxzjaWy：429/511/514 统一归一 RATE_LIMIT', async () => {
    for (const code of [429, 511, 514]) {
      mockResponder = () => json({ code, msg: code === 514 ? '今日该接口请求次数已达上限' : 'limited' });
      await assert.rejects(
        () => H.cxzjaWy.fn('wy', '347230', '128k', { songmid: '347230' }),
        (e) => /RATE_LIMIT/.test(String(e.message)) && e.code === mod.ERROR_CODES.RATE_LIMIT,
        `code ${code} 应归一为 RATE_LIMIT`
      );
    }
    mockResponder = () => json({ code: 200, data: { url: 'https://m701.music.126.net/cxzja.mp3' } });
    assert.strictEqual(await H.cxzjaWy.fn('wy', '347230', '128k', { songmid: '347230' }), 'https://m701.music.126.net/cxzja.mp3');
  });

  if (fails.length) {
    console.log(`\n❌ v10.2 sources: ${pass} passed, ${fails.length} failed: ${fails.join(', ')}`);
  } else {
    console.log(`\n✅ v10.2 sources: ${pass} passed`);
  }
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();
