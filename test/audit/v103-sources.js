#!/usr/bin/env node
/**
 * v10.3.0 回归（V103-1~V103-5）：
 * - yunmgeKw：kw 链尾候选（kw11），仅 128k/320k/flac
 * - 按 name=歌名 歌手 查询，校验返回 song_id 与请求 rid 一致 + 歌名/歌手/时长
 * - flac 只取 2000kflac 且 .flac 结尾项（不取 m4a / 4000kflac）
 * - code 511/429 归一 RATE_LIMIT（err.code）
 */
globalThis.__lxSourceConfig = { yunmgeKwToken: 'api-0123456789abcdef0123' };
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

const INFO = { rid: '228908', songmid: '228908', name: '晴天', singer: '周杰伦', duration: 269000 };
const baseData = () => ({
  song_id: 228908,
  name: '晴天',
  artist: '周杰伦',
  duration: '04:29',
  all_bitrates: [
    { bitrate: 128, label: '128kmp3', play_url: 'http://car-er.kuwo.cn/128.mp3' },
    { bitrate: 320, label: '320kmp3', play_url: 'http://car-er.kuwo.cn/320.mp3' },
    { bitrate: 2000, label: '2000kflac', play_url: 'http://car-er.kuwo.cn/2000.flac' },
    { bitrate: 4000, label: '4000kflac', play_url: 'http://car-er.kuwo.cn/4000.m4a' },
    { bitrate: 2000, label: '2000kflac', play_url: 'http://car-er.kuwo.cn/2000-dup.flac' }
  ]
});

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
  await recAsync('V103-1', 'yunmgeKw：kw 链尾候选规格与 handler', async () => {
    const spec = PROVIDER_SPECS_ALL.find(x => x.id === 'yunmgeKw');
    assert.ok(spec, '缺少 yunmgeKw 规格');
    assert.strictEqual(spec.name, '云萌阁酷我');
    assert.strictEqual(spec.lifecycle, 'active');
    assert.strictEqual(spec.defaultEnabled, false);
    assert.deepStrictEqual(spec.platforms, ['kw']);
    assert.deepStrictEqual(spec.qualitys, ['128k', '320k', 'flac']);
    assert.strictEqual(spec.chain.kw, 11);
    assert.strictEqual(spec.faultDomain, 'yunmge');
    assert.strictEqual(spec.handler, 'yunmgeKwGetUrl');
    assert.strictEqual(spec.order, 25);
    assert.ok(H.yunmgeKw, '缺少 yunmgeKw handler');
    assert.strictEqual(mod.__debug && typeof H.yunmgeKw.fn, 'function');
    mod.runtimeToggles.yunmgeKw = true;
    const kwChain = mod.buildSourceChain('kw', 'flac');
    assert.strictEqual(kwChain[kwChain.length - 1].id, 'yunmgeKw', 'yunmgeKw 应在 kw flac 链尾');
  });

  await recAsync('V103-2', 'yunmgeKw：三档 URL 选择、HTTPS 升级、flac 只取 .flac、请求参数', async () => {
    for (const q of ['128k', '320k', 'flac']) {
      mockResponder = () => json({ code: 200, data: baseData() });
      const u = await H.yunmgeKw.fn('kw', '228908', q, INFO);
      const want = q === 'flac' ? 'https://car-er.kuwo.cn/2000.flac' : `https://car-er.kuwo.cn/${q === '128k' ? '128' : '320'}.mp3`;
      assert.strictEqual(u, want, `${q} 选链错误`);
      const req = decodeURIComponent(calls[0].url);
      assert.ok(/token=api-[a-f0-9]{16,}/.test(req), '缺少 token');
      assert.ok(req.includes('name=晴天 周杰伦'), `查询词应拼接歌名 歌手: ${req}`);
      assert.ok(req.includes('n=1') && req.includes('num=10'), '缺少分页参数');
      calls.length = 0;
    }

    // 仅 m4a 的 2000kflac 不得当作 flac
    mockResponder = () => json({ code: 200, data: { ...baseData(), all_bitrates: [{ label: '2000kflac', play_url: 'https://car-er.kuwo.cn/x.m4a' }, { label: '4000kflac', play_url: 'https://car-er.kuwo.cn/4000.flac' }] } });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', 'flac', INFO), /NOT_FOUND|无 flac 链接/);
  });

  await recAsync('V103-3', 'yunmgeKw：song_id / 歌名 / 歌手 / 时长不匹配均拒绝', async () => {
    mockResponder = () => json({ code: 200, data: { ...baseData(), song_id: 321260769 } });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /SONG_MISMATCH|歌曲ID不匹配/);

    mockResponder = () => json({ code: 200, data: { ...baseData(), name: '七里香' } });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /SONG_MISMATCH|歌名或歌手不匹配/);

    mockResponder = () => json({ code: 200, data: { ...baseData(), artist: '蔡依林' } });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /SONG_MISMATCH|歌名或歌手不匹配/);

    mockResponder = () => json({ code: 200, data: { ...baseData(), duration: '00:30' } });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /SONG_MISMATCH|时长不匹配/);

    // 时长格式 mm:ss 边界 ±5s 内放行
    mockResponder = () => json({ code: 200, data: { ...baseData(), duration: '04:33' } });
    assert.strictEqual(await H.yunmgeKw.fn('kw', '228908', '128k', INFO), 'https://car-er.kuwo.cn/128.mp3');
  });

  await recAsync('V103-4', 'yunmgeKw：511/517/429/508/514 归一 RATE_LIMIT，503/530 归一 SERVER_ERROR，业务失败归一 NOT_FOUND', async () => {
    for (const code of [511, 517, 429, 508, 514]) {
      mockResponder = () => json({ code, msg: '接口请求频率过高（每秒上限1次），请稍后再试' });
      await assert.rejects(
        () => H.yunmgeKw.fn('kw', '228908', '128k', INFO),
        (e) => /RATE_LIMIT/.test(String(e.message)) && e.code === mod.ERROR_CODES.RATE_LIMIT,
        `code ${code} 应归一 RATE_LIMIT`
      );
    }
    for (const code of [503, 530]) {
      mockResponder = () => json({ code, msg: '上游服务暂不可用' });
      await assert.rejects(
        () => H.yunmgeKw.fn('kw', '228908', '128k', INFO),
        (e) => /SERVER_ERROR/.test(String(e.message)) && e.code === mod.ERROR_CODES.SERVER_ERROR,
        `code ${code} 应归一 SERVER_ERROR`
      );
    }
    mockResponder = () => json({ code: 404, msg: '歌曲不存在' });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /NOT_FOUND/);
    mockResponder = () => json({ code: 200, data: null });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /NOT_FOUND/);
  });

  await recAsync('V103-5', 'yunmgeKw：档位/平台/必填字段守卫与试听片段拒绝', async () => {
    mockResponder = () => json({ code: 200, data: baseData() });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', 'flac24bit', INFO), /PARAM_ERROR|不支持音质/);
    await assert.rejects(() => H.yunmgeKw.fn('wy', '228908', '128k', INFO), /PARAM_ERROR|仅支持kw/);
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', { rid: '228908' }), /PARAM_ERROR|需要歌名与歌手/);
    await assert.rejects(() => H.yunmgeKw.fn('kw', '', '128k', { name: '晴天', singer: '周杰伦' }), /PARAM_ERROR|缺少kw rid/);

    mockResponder = () => json({ code: 200, data: { ...baseData(), all_bitrates: [{ label: '128kmp3', play_url: 'https://car-er.kuwo.cn/preview/128.mp3' }] } });
    await assert.rejects(() => H.yunmgeKw.fn('kw', '228908', '128k', INFO), /PREVIEW_FRAGMENT|试听/);
  });

  if (fails.length) {
    console.log(`\n❌ v10.3 sources: ${pass} passed, ${fails.length} failed: ${fails.join(', ')}`);
  } else {
    console.log(`\n✅ v10.3 sources: ${pass} passed`);
  }
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();