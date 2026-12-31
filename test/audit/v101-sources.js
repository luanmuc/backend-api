#!/usr/bin/env node
/**
 * v10.1.0 三项扩展回归（V101-1~V101-5）：
 * 酷狗官方直连（纯 JS MD5 / 免费可播过滤 / 付费 NOT_FOUND）、落月 tx flac24bit（quality=14）、
 * 汽水兜底 flac 原始 WAV 分支（track_v2 id 校验 + data.video_list main_url + 不回落 320k AAC）、
 * 以及新源清单/链序契约。
 */
const assert = require('assert');
const crypto = require('crypto');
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
        const err = r && r.__error ? new Error(r.__error) : null;
        cb(err, err ? null : { statusCode: r.statusCode || 200, headers: r.headers || { 'content-type': 'application/json' }, body: r.body });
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
const molanDown = () => json({ code: 1, msg: 'molan down' });
const sha = (s) => crypto.createHash('md5').update(s).digest('hex');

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
  await recAsync('V101-1', '落月 tx：flac24bit 映射 quality=14 且 provider 能力声明到 flac24bit', async () => {
    const spec = PROVIDER_SPECS_ALL.find(x => x.id === 'luoyueTx');
    assert.strictEqual(spec.maxQuality, 'flac24bit');
    assert.deepStrictEqual(spec.qualitys, ['128k', '320k', 'flac', 'flac24bit']);
    mockResponder = (u) => {
      assert.ok(u.includes('api.vkeys.cn/music/tencent/song/link'));
      assert.ok(u.includes('quality=14'), `应请求 quality=14，实际 ${u}`);
      return json({ code: 0, data: { url: 'https://ws.stream.qqmusic.qq.com/hires.flac' } });
    };
    const u = await H.luoyueTx.fn('tx', '0039MnYb0qxYhV', 'flac24bit', { songmid: '0039MnYb0qxYhV', name: '晴天', singer: '周杰伦', duration: 269000 });
    assert.strictEqual(u, 'https://ws.stream.qqmusic.qq.com/hires.flac');
    assert.ok(calls[0].url.includes('mid=0039MnYb0qxYhV') && calls[0].url.includes('quality=14'));
    await assert.rejects(
      () => H.luoyueTx.fn('tx', '0039MnYb0qxYhV', 'atmos', { songmid: '0039MnYb0qxYhV', name: '晴天' }),
      /PARAM_ERROR|不支持音质/
    );
  });

  await recAsync('V101-2', '酷狗官方：免费曲目三档直链 + key=MD5(大写hash+kgcloudv2)；付费/版权曲明确 NOT_FOUND', async () => {
    const spec = PROVIDER_SPECS_ALL.find(x => x.id === 'kugouOfficial');
    assert.strictEqual(spec.maxQuality, 'flac');
    assert.deepStrictEqual(spec.qualitys, ['128k', '320k', 'flac']);
    const lists = [
      { SongName: '晴天', SingerName: '周杰伦', Duration: 269, Privilege: 10, PayType: 3, HQPrivilege: 10, SQPrivilege: 10, FileHash: 'PAID128', HQFileHash: 'PAID320', SQFileHash: 'PAIDFLAC' },
      { SongName: '晴天', SingerName: '蓝心羽', Duration: 176, Privilege: 0, PayType: 0, HQPrivilege: 0, SQPrivilege: 0, FileHash: 'f0315c676f1fa4837af90a2957081cf0', HQFileHash: 'da236f62b3ccc93f93699a97ca5e1ede', SQFileHash: '7c7bc10ec444d5ce7c36ff146904ab53' },
    ];
    let trackerHits = 0;
    mockResponder = (u) => {
      if (u.includes('songsearch.kugou.com/song_search_v2')) return json({ data: { lists } });
      if (u.includes('trackercdn.kugou.com/i/v2/')) {
        trackerHits++;
        const m = /[?&]hash=([^&]+).*?[?&]?key=([^&]+)/.exec(u);
        const hash = decodeURIComponent(m[1]);
        const key = decodeURIComponent(m[2]);
        assert.strictEqual(hash, hash.toUpperCase());
        assert.strictEqual(key, sha(hash + 'kgcloudv2'), `key 应为 MD5(大写 hash+kgcloudv2)，实际 ${key}`);
        return json({ status: 1, url: [`http://trackercdn.kugou.com/${hash}.mp3`] });
      }
      throw new Error('unexpected url ' + u);
    };
    const u128 = await H.kugouOfficial.fn('kg', null, '128k', { name: '晴天' });
    assert.strictEqual(u128, 'https://trackercdn.kugou.com/F0315C676F1FA4837AF90A2957081CF0.mp3');
    const u320 = await H.kugouOfficial.fn('kg', null, '320k', { name: '晴天' });
    assert.strictEqual(u320, 'https://trackercdn.kugou.com/DA236F62B3CCC93F93699A97CA5E1EDE.mp3');
    const uflac = await H.kugouOfficial.fn('kg', null, 'flac', { name: '晴天' });
    assert.strictEqual(uflac, 'https://trackercdn.kugou.com/7C7BC10EC444D5CE7C36FF146904AB53.mp3');
    assert.strictEqual(trackerHits, 3);

    calls.length = 0;
    trackerHits = 0;
    await assert.rejects(
      () => H.kugouOfficial.fn('kg', null, '128k', { name: '晴天', singer: '周杰伦', duration: 269000 }),
      /NOT_FOUND|免费可播/
    );
    assert.strictEqual(calls.filter(c => c.url.includes('trackercdn.kugou.com')).length, 0, '付费曲不应撞 tracker');
    assert.strictEqual(trackerHits, 0);

    mockResponder = (u) => {
      if (u.includes('songsearch.kugou.com')) return json({ data: { lists: [lists[1]] } });
      if (u.includes('trackercdn.kugou.com')) return json({ status: 2, url: [] });
      throw new Error('unexpected ' + u);
    };
    await assert.rejects(() => H.kugouOfficial.fn('kg', null, '128k', { name: '晴天' }), /NOT_FOUND|不可下载|status=2/);
  });

  await recAsync('V101-3', '汽水 flac：track_v2 校验 id → vehicle 取 data.video_list main_url（不拿 base64/试听）；失败不回落 320k AAC', async () => {
    const spec = PROVIDER_SPECS_ALL.find(x => x.id === 'qishuiFallback');
    assert.strictEqual(spec.maxQuality, 'flac');
    assert.deepStrictEqual(spec.qualitys, ['128k', '320k', 'flac']);
    assert.strictEqual(spec.faultDomain, 'qishui');
    const TRACK_ID = '7058504108760401921';
    const VID = 'v10ad6g50000c7qdg63c77u9tbrbtupg';
    const searchObj = { code: 200, list: [
      { id: '7124534695539083264', name: '成都小酒馆', artist: '胡洋', duration: 31584 },
      { id: TRACK_ID, name: '成都', artist: '赵雷', duration: 328000 },
    ] };
    let vehicleHits = 0;
    mockResponder = (u) => {
      if (u.includes('yy.kxwa.top/lx/api/qs.php')) return json(searchObj);
      if (u.includes('molan.guoyue2010.cn/qishui2.php')) {
        assert.ok(u.includes('id=' + TRACK_ID) && u.includes('quality=Q02'), `molan flac 参数不符: ${u}`);
        return molanDown();
      }
      if (u.includes('beta-luna.douyin.com/luna/h5/track_v2')) {
        assert.ok(u.includes('track_id=' + TRACK_ID), `track_v2 应带正确 track_id: ${u}`);
        return json({ track: { id: TRACK_ID, duration: 328363, vid: VID, name: '成都' } });
      }
      if (u.includes('api-vehicle.volcengine.com/v1/video/url')) {
        vehicleHits++;
        assert.ok(u.includes('video_id=' + VID) && u.includes('codec_type=6') && u.includes('format_type=0'));
        return json({
          errno: 0, msg: 'success',
          data: {
            video_list: [{ definition: '240p', main_url: 'https://v9-hscy.volcautovod.com/original-full.wav', backup_url: 'https://v6.example/b.wav' }],
            video_model: JSON.stringify({ video_list: { video_1: { definition: '240p', quality: 'original', vtype: 'wav', encryption_method: '', main_url: 'aHR0cHM6Ly9iYXNlNjQtc2hvdWxkLW5vdC1iZS11c2Vk' } } }),
          },
        });
      }
      throw new Error('flac 分支不应触达其他线路: ' + u);
    };
    const u = await H.qishuiFallback.fn('kw', null, 'flac', { name: '成都', singer: '赵雷', duration: 328000 });
    assert.strictEqual(u, 'https://v9-hscy.volcautovod.com/original-full.wav');
    assert.strictEqual(vehicleHits, 1);
    assert.strictEqual(calls.filter(c => c.url.includes('molan.guoyue2010.cn')).length, 1, 'flac 应先尝试 molan 再回落官方原版');
    assert.ok(!calls.some(c => c.url.includes('/lx/api/?source=qs&')), 'flac 不应走 AAC 代理链');

    // 原版取链失败 → NOT_FOUND，不得回落到 320k AAC 或第二条搜索镜像
    calls.length = 0;
    mockResponder = (u) => {
      if (u.includes('yy.kxwa.top/lx/api/qs.php')) return json(searchObj);
      if (u.includes('molan.guoyue2010.cn')) return molanDown();
      if (u.includes('beta-luna.douyin.com')) return json({ track: { id: TRACK_ID, duration: 328363, vid: VID } });
      if (u.includes('api-vehicle.volcengine.com')) return json({ errno: 500, msg: 'vehicle down' });
      throw new Error('unexpected ' + u);
    };
    await assert.rejects(
      () => H.qishuiFallback.fn('kw', null, 'flac', { name: '成都', singer: '赵雷', duration: 328000 }),
      /NOT_FOUND|汽水原版取链失败/
    );
    assert.ok(!calls.some(c => c.url.includes('/lx/api/?source=qs&')), 'flac 失败不得回落 AAC 链');
    assert.strictEqual(calls.filter(c => c.url.includes('qs.php')).length, 1, '原版失败不应重复打第二条搜索镜像');

    // track_v2 返回错歌 id → 必须拒绝，且不得继续请求 vehicle
    calls.length = 0;
    mockResponder = (u) => {
      if (u.includes('qs.php')) return json({ code: 200, list: [{ id: TRACK_ID, name: '成都', artist: '赵雷', duration: 328000 }] });
      if (u.includes('molan.guoyue2010.cn')) return molanDown();
      if (u.includes('track_v2')) return json({ track: { id: '9999999999999999999', duration: 328363, vid: VID } });
      throw new Error('不应继续请求: ' + u);
    };
    await assert.rejects(
      () => H.qishuiFallback.fn('kw', null, 'flac', { name: '成都', singer: '赵雷', duration: 328000 }),
      /NOT_FOUND|track_id 不一致/
    );
    assert.ok(!calls.some(c => c.url.includes('api-vehicle.volcengine.com')));

    // 128k 仍走原 AAC 代理链（molan 失败回落）
    calls.length = 0;
    mockResponder = (u) => {
      if (u.includes('qs.php')) return json(searchObj);
      if (u.includes('molan.guoyue2010.cn/qishui2.php')) return molanDown();
      if (u.includes('/lx/api/?source=qs&')) {
        assert.ok(u.includes('quality=higher') && u.includes('songmid=' + TRACK_ID), `AAC 链参数不符: ${u}`);
        return json({ code: 200, url: 'https://yy.kxwa.top/aac.mp3', bitrate: 260000 });
      }
      throw new Error('128k 不应走官方 WAV 分支: ' + u);
    };
    const aac = await H.qishuiFallback.fn('kw', null, '128k', { name: '成都', singer: '赵雷', duration: 328000 });
    assert.strictEqual(aac, 'https://yy.kxwa.top/aac.mp3');
    assert.strictEqual(calls.filter(c => c.url.includes('molan.guoyue2010.cn')).length, 1, '128k 应先尝试 molan 再回落 AAC 代理链');
    assert.ok(!calls.some(c => c.url.includes('beta-luna.douyin.com') || c.url.includes('api-vehicle.volcengine.com')));
  });

  await recAsync('V101-4', '链序契约：qishuiFallback 默认关闭不入链（v10.6.0）；手动开启后 kg 链 kugouOfficial→suyinKuwo→qishuiFallback→xinghaiBackend；tx flac24bit 含 luoyueTx', async () => {
    // v10.6.0：qishuiFallback 默认关闭，默认 kg 链不包含它；开启后恢复原链序与探针
    const kgDefault = mod.buildSourceChain('kg', '128k').map(h => h.id);
    assert.deepStrictEqual(kgDefault, ['kugouOfficial', 'suyinKuwo', 'xinghaiBackend', 'changqingVip']);
    const prevToggle = mod.runtimeToggles.qishuiFallback;
    mod.runtimeToggles.qishuiFallback = true;
    try {
      const kg128 = mod.buildSourceChain('kg', '128k').map(h => h.id);
      assert.deepStrictEqual(kg128, ['kugouOfficial', 'suyinKuwo', 'qishuiFallback', 'xinghaiBackend', 'changqingVip']);
      const kgFlac = mod.buildSourceChain('kg', 'flac').map(h => h.id);
      assert.deepStrictEqual(kgFlac, ['kugouOfficial', 'suyinKuwo', 'qishuiFallback', 'xinghaiBackend', 'changqingVip']);
      const qf = mod.buildProbeConfig().qishuiFallback;
      assert.deepStrictEqual(qf.probes.map(p => p.quality), ['flac', '128k']);
    } finally {
      mod.runtimeToggles.qishuiFallback = prevToggle;
    }
    const txHi = mod.buildSourceChain('tx', 'flac24bit').map(h => h.id);
    assert.ok(txHi.includes('luoyueTx'), 'tx flac24bit 链应包含 luoyueTx');
    const luo = mod.buildProbeConfig().luoyueTx;
    assert.deepStrictEqual(luo.probes.map(p => p.quality), ['flac24bit', 'flac', '320k', '128k']);
  });

  await recAsync('V101-5', '落月 tx：110001/风控文案归 RATE_LIMIT，普通业务错误仍 NOT_FOUND', async () => {
    mockResponder = () => json({ code: 110001, message: '账号被风控无法获取' });
    await assert.rejects(
      () => H.luoyueTx.fn('tx', '0039MnYb0qxYhV', 'flac', { songmid: '0039MnYb0qxYhV', name: '晴天' }),
      e => e && e.code === 'RATE_LIMIT' && /RATE_LIMIT/.test(e.message) && /风控/.test(e.message)
    );
    mockResponder = () => json({ code: 404, message: '歌曲不存在' });
    await assert.rejects(
      () => H.luoyueTx.fn('tx', '0039MnYb0qxYhV', 'flac', { songmid: '0039MnYb0qxYhV', name: '晴天' }),
      e => e && e.code === 'NOT_FOUND' && /NOT_FOUND/.test(e.message)
    );
  });

  await recAsync('V101-6', '咪咕搜索：优先“歌名 + 歌手”，无命中回退纯歌名；命中即停且保持严格过滤', async () => {
    const mgRight = [{ name: '晴天', singers: [{ name: '周杰伦' }], duration: 269000, contentId: 'C1', copyrightId: 'CR1' }];
    const mgWrong = [{ name: '晴天', singers: [{ name: '林俊杰' }], duration: 269000, contentId: 'CW', copyrightId: 'CRW' }];
    const searchTexts = [];
    let listenHits = 0;
    mockResponder = (u) => {
      if (u.includes('search_all.do')) {
        const m = /[?&]text=([^&]+)/.exec(u);
        const text = decodeURIComponent(m ? m[1] : '');
        searchTexts.push(text);
        return json({ songResultData: { result: searchTexts.length === 1 ? mgWrong : mgRight } });
      }
      if (u.includes('listen/v1.0')) {
        listenHits++;
        assert.ok(u.includes('contentId=C1') && u.includes('copyrightId=CR1'), `应使用严格过滤命中的 C1/CR1: ${u}`);
        return json({ code: '000000', data: { url: 'http://music.migu.cn/MP3_128_16_Stero/foo.mp3' } });
      }
      throw new Error('unexpected url ' + u);
    };
    const out = await H.miguOfficial.fn('mg', null, 'flac', { name: '晴天', singer: '周杰伦', duration: 269000 });
    assert.deepStrictEqual(searchTexts, ['晴天 周杰伦', '晴天']);
    assert.strictEqual(listenHits, 1);
    assert.ok(/\.flac$/.test(out), `flac 改写应落到 .flac: ${out}`);

    searchTexts.length = 0;
    listenHits = 0;
    mockResponder = (u) => {
      if (u.includes('search_all.do')) {
        const m = /[?&]text=([^&]+)/.exec(u);
        searchTexts.push(decodeURIComponent(m ? m[1] : ''));
        return json({ songResultData: { result: mgRight } });
      }
      if (u.includes('listen/v1.0')) {
        listenHits++;
        return json({ code: '000000', data: { url: 'http://music.migu.cn/MP3_128_16_Stero/foo.mp3' } });
      }
      throw new Error('unexpected url ' + u);
    };
    await H.miguOfficial.fn('mg', null, 'flac', { name: '晴天', singer: '周杰伦', duration: 269000 });
    assert.deepStrictEqual(searchTexts, ['晴天 周杰伦'], '组合词命中后不应再发纯歌名搜索');
    assert.strictEqual(listenHits, 1);
  });

  await recAsync('V101-7', '无损请求酷我 CDN 明显有损直链：1KB 验真前提前拒绝，不发音频下载', async () => {
    calls.length = 0;
    for (const url of ['https://car-bj.kuwo.cn/lx/resource/n2/song.mp3', 'https://other-er.kuwo.cn/foo/song.m4a?sign=1']) {
      const fake = Object.assign({}, H.helloworldKw, { fn: async () => url });
      const e = await mod.__debug.wrapExecute(fake, 'kw', { name: '晴天', singer: '周杰伦', rid: '228908', songmid: '228908', duration: 269000 }, 'flac', null).then(() => null, err => err);
      assert.ok(e && e.code === 'NOT_FOUND' && e.lossyUrlReject === true, `应由有损直链守卫拒绝(flac): ${e && e.message}`);
      assert.ok(/有损直链/.test(e.message) && /mp3|m4a/.test(e.message));
    }
    assert.strictEqual(calls.filter(c => /kuwo\.cn/.test(c.url)).length, 0, '明显有损直链不应进入 1KB 验真下载');
  });

  await recAsync('V101-8', '跨音质降档：非末档跳过本轮网络失败源，128k 保底保留候选', async () => {
    // kw flac/320k 链同为 suyinKuwo/xinghaiBackend/helloworldKw/changqingVip/kuwoStream；
    // 让 4 个源网络失败、changqingVip 返回 404（业务失败，不跳过）→ 320k 只剩 changqingVip，
    // 首个档网络的源不得在 320k 重试；128k 末档不按临时失败过滤，全部候选都再次尝试。
    mockResponder = (u) => {
      // v10.7.0：nianxinMcp kw 是直链源，探针网络错误会被「拿不准就放行」接住；
      // 本用例要模拟全链失败，故让它返回明确 404（直链失效）。
      if (u.includes('music.nxinxz.com/kw.php')) return { statusCode: 404, headers: { 'content-type': 'application/json' }, body: '{}' };
      if (u.includes('musicapi.haitangw.net')) return { statusCode: 404, headers: { 'content-type': 'application/json' }, body: '{}' };
      return { __error: 'mock network down' };
    };
    const song = { name: '跨档跳过测试曲', singer: '测试歌手', rid: '228908', songmid: '228908', duration: 269000 };
    await assert.rejects(() => mod.getUrlWithFallback('kw', song, 'flac'));
    const urls = calls.map(c => c.url);
    const suyin = urls.filter(u => u.includes('oiapi.net'));
    assert.ok(suyin.some(u => u.includes('br=1')), 'flac 档应尝试溯音酷我');
    assert.ok(!suyin.some(u => u.includes('br=5')), '320k 非末档不应重试本轮网络失败的溯音酷我');
    assert.ok(suyin.some(u => u.includes('br=7')), '128k 末档应保底重试溯音酷我');
    const cq = urls.filter(u => u.includes('musicapi.haitangw.net'));
    assert.ok(cq.some(u => u.includes('level=lossless')), 'flac 档应尝试长青海棠');
    assert.ok(cq.some(u => u.includes('level=higher')), '320k 非末档应保留业务失败的长青海棠');
    assert.ok(cq.some(u => u.includes('level=standard')), '128k 末档应保底重试长青海棠');
    assert.ok(urls.some(u => u.includes('musicapi.haitangw.net') && u.includes('level=higher')), '320k 档确实进入过请求链');
  });

  console.log(`\nv101-sources: ${pass} passed, ${fails.length} failed`);
  if (fails.length) console.log('FAILED: ' + fails.join(', '));
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();