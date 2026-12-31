#!/usr/bin/env node
/**
 * v10.13.0 源补强回归（V1013-1~V1013-8）：
 * 1) helloworldKw：nmobi 主通道 + nmsublist 官方第二主机备援（新版 APK 参数），失败/不可播才切；
 * 2) qishuiFallback：molan 网关三档优先取链（actual_quality/playable/encrypted/URL 严格校验），
 *    失败回落原 qs.php / 官方 track_v2+vehicle WAV；两主机不重复打 molan；仍默认关闭；
 * 3) 取消信号不触发备援；端点登记表 34 条。
 */
const assert = require('assert');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
let mockResponder = () => ({ statusCode: 500, body: '{}' });
let hangContains = '';
const calls = [];

globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0', env: 'mobile',
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: (u, o, cb) => {
    const url = String(u);
    calls.push({ url, options: o || {} });
    if (hangContains && url.includes(hangContains)) return () => {};
    setImmediate(() => {
      try {
        const r = mockResponder(url, o || {});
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
const dbg = mod.__debug;
const H = mod.SOURCE_HANDLERS;
const { all: PROVIDER_SPECS_ALL } = require(path.join(ROOT, 'src', 'providers', 'index.js'));
const ENDPOINTS = require(path.join(ROOT, 'scripts', 'endpoint-registry.js')).ENDPOINTS;

const json = (obj) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(obj) });
const TRACK_ID = '7058504108760401921';
const SEARCH_OBJ = {
  code: 200,
  list: [
    { id: '7124534695539083264', name: '成都小酒馆', artist: '胡洋', duration: 31584 },
    { id: TRACK_ID, name: '成都', artist: '赵雷', duration: 328000 },
  ],
};
const SONGS = { name: '成都', singer: '赵雷', duration: 328000 };

let pass = 0;
const fails = [];
async function rec(id, name, fn) {
  calls.length = 0;
  hangContains = '';
  try {
    await fn();
    pass++;
    console.log(`✅ [${id}] ${name}`);
  } catch (e) {
    fails.push(id);
    console.log(`❌ [${id}] ${name}\n   ${e.stack || e.message}`);
  } finally {
    hangContains = '';
  }
}

const mediaOk = (u) => {
  if (u.includes('car.kuwo.cn') || u.includes('car-fallback.kuwo.cn') || u.includes('example.com')) {
    return { statusCode: 206, headers: { 'content-type': 'audio/mpeg' }, body: '' };
  }
  return null;
};

(async () => {
  await rec('V1013-1', '清单与登记表：helloworldKw 登记 nmsublist、qishuiFallback 登记 molan；qishuiFallback 仍默认关闭；端点 37 条（v10.17.0 增海阔天空 kg 主备与咪咕 H5）', async () => {
    const hw = PROVIDER_SPECS_ALL.find((s) => s.id === 'helloworldKw');
    assert.deepStrictEqual(hw.endpoints, ['https://nmobi.kuwo.cn/mobi.s', 'https://nmsublist.kuwo.cn/mobi.s']);
    assert.strictEqual(hw.reviewAt, '2026-12-25');
    assert.strictEqual(hw.defaultEnabled, true);
    const qs = PROVIDER_SPECS_ALL.find((s) => s.id === 'qishuiFallback');
    assert.ok(qs.endpoints.includes('http://molan.guoyue2010.cn/qishui2.php'), 'qishuiFallback 应登记 molan HTTP 入口');
    assert.strictEqual(qs.defaultEnabled, false, 'qishuiFallback 必须保持默认关闭');
    assert.strictEqual(qs.reviewAt, '2026-12-25');
    assert.strictEqual(ENDPOINTS.length, 37, `endpoint-registry 应 37 条，实际 ${ENDPOINTS.length}`);
    assert.ok(ENDPOINTS.some((e) => e.url === 'https://nmsublist.kuwo.cn/mobi.s' && e.sources.includes('helloworldKw')));
    assert.ok(ENDPOINTS.some((e) => e.url === 'http://molan.guoyue2010.cn/qishui2.php' && e.sources.includes('qishuiFallback')));
    assert.ok(ENDPOINTS.some((e) => e.url.includes('musicapi.haitangw.net/music/kg_song_kw.php') && e.sources.includes('changqingVip')));
    assert.ok(ENDPOINTS.some((e) => e.url.includes('music.haitangw.cc/music/kg_song_kw.php') && e.sources.includes('changqingVip')));
    assert.ok(ENDPOINTS.some((e) => e.url === 'https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4' && e.sources.includes('miguOfficial')));
    assert.ok(mod.buildSourceChain('kw', 'flac').some((h) => h.id === 'helloworldKw'));
    assert.ok(!mod.buildSourceChain('kw', '128k').some((h) => h.id === 'qishuiFallback'), '默认链不应包含默认关闭的 qishuiFallback');
  });

  await rec('V1013-2', 'helloworldKw：nmobi 主通道成功时只走旧 APK 参数且绝不请求 nmsublist', async () => {
    mockResponder = (u) => {
      if (u.includes('nmobi.kuwo.cn/mobi.s')) {
        assert.ok(u.includes('user=0') && u.includes('source=kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk') && u.includes('type=convert_url_with_sign') && u.includes('rid=228908') && u.includes('br=2000kflac'), `nmobi 参数不符: ${u}`);
        return json({ code: 200, data: { url: 'http://car.kuwo.cn/primary.flac', format: 'flac', bitrate: 2000 } });
      }
      if (u.includes('nmsublist.kuwo.cn')) throw new Error('主通道成功不得请求备援: ' + u);
      const m = mediaOk(u);
      if (m) return m;
      throw new Error('unexpected url: ' + u);
    };
    const url = await H.helloworldKw.fn('kw', '228908', 'flac', { rid: '228908' });
    assert.strictEqual(url, 'https://car.kuwo.cn/primary.flac');
    assert.strictEqual(calls.filter((c) => c.url.includes('nmsublist.kuwo.cn')).length, 0);
  });

  await rec('V1013-3', 'helloworldKw：nmobi 结构化失败或链接不可播 → nmsublist 新版 APK 参数接管并返回 HTTPS 直链', async () => {
    // 3a) 结构化失败（code=500）→ 备援 320k 参数映射
    mockResponder = (u) => {
      if (u.includes('nmobi.kuwo.cn/mobi.s')) return json({ code: 500, msg: 'nmobi down' });
      if (u.includes('nmsublist.kuwo.cn/mobi.s')) {
        assert.ok(u.includes('user=0') && u.includes('source=kwplayer_ar_8.5.5.0_keluze.apk') && u.includes('rid=228908') && u.includes('br=320kmp3'), `nmsublist 参数不符: ${u}`);
        return json({ code: 200, data: { url: 'http://car-fallback.kuwo.cn/fallback.mp3', format: 'mp3', bitrate: 320 } });
      }
      const m = mediaOk(u);
      if (m) return m;
      throw new Error('unexpected url: ' + u);
    };
    const url = await H.helloworldKw.fn('kw', '228908', '320k', { rid: '228908' });
    assert.strictEqual(url, 'https://car-fallback.kuwo.cn/fallback.mp3');
    assert.ok(calls.findIndex((c) => c.url.includes('nmobi.kuwo.cn')) < calls.findIndex((c) => c.url.includes('nmsublist.kuwo.cn')), '必须先主后备');
    assert.strictEqual(calls.filter((c) => c.url.includes('nmsublist.kuwo.cn')).length, 1);

    // 3b) 主通道返回直链但 Range 返回 410 不可播 → 也必须切备援
    calls.length = 0;
    mockResponder = (u) => {
      if (u.includes('nmobi.kuwo.cn/mobi.s')) return json({ code: 200, data: { url: 'http://car.kuwo.cn/dead.flac' } });
      if (u.includes('car.kuwo.cn/dead.flac')) return { statusCode: 410, headers: { 'content-type': 'text/plain' }, body: '' };
      if (u.includes('nmsublist.kuwo.cn/mobi.s')) return json({ code: 200, data: { url: 'http://car-fallback.kuwo.cn/fallback.flac' } });
      if (u.includes('car-fallback.kuwo.cn')) return { statusCode: 206, headers: { 'content-type': 'audio/flac' }, body: '' };
      throw new Error('unexpected url: ' + u);
    };
    const url2 = await H.helloworldKw.fn('kw', '228908', 'flac', { rid: '228908' });
    assert.strictEqual(url2, 'https://car-fallback.kuwo.cn/fallback.flac');
  });

  await rec('V1013-4', 'helloworldKw：两条通道都失败时返回 NOT_FOUND，并保留双主机各请求一次', async () => {
    mockResponder = (u) => {
      if (u.includes('nmobi.kuwo.cn/mobi.s')) return json({ code: 500, msg: 'nmobi down' });
      if (u.includes('nmsublist.kuwo.cn/mobi.s')) return json({ code: 500, msg: 'nmsublist down' });
      throw new Error('unexpected url: ' + u);
    };
    await assert.rejects(() => H.helloworldKw.fn('kw', '228908', 'flac', { rid: '228908' }), /NOT_FOUND|helloworld/);
    assert.strictEqual(calls.filter((c) => c.url.includes('nmobi.kuwo.cn/mobi.s')).length, 1);
    assert.strictEqual(calls.filter((c) => c.url.includes('nmsublist.kuwo.cn/mobi.s')).length, 1);
  });

  await rec('V1013-5', 'qishuiFallback molan 三档直达：128k=Q08/higher、320k=Q06/highest、flac=Q02/lossless；不再走原取链', async () => {
    const cases = [
      { q: '128k', code: 'Q08', aq: 'higher', url: 'http://sf6-cdn-tos.douyinstatic.com/obj/qs-128.m4a' },
      { q: '320k', code: 'Q06', aq: 'highest', url: 'https://sf6-cdn-tos.douyinstatic.com/obj/qs-320.m4a' },
      { q: 'flac', code: 'Q02', aq: 'lossless', url: 'http://sf6-cdn-tos.douyinstatic.com/obj/qs-flac.flac' },
    ];
    for (const c of cases) {
      calls.length = 0;
      mockResponder = (u, o) => {
        if (u.includes('yy.kxwa.top/lx/api/qs.php')) return json(SEARCH_OBJ);
        if (u.includes('molan.guoyue2010.cn/qishui2.php')) {
          assert.ok(u.startsWith('http://molan.guoyue2010.cn/qishui2.php?') && u.includes('id=' + TRACK_ID) && u.includes('quality=' + c.code), `molan 参数不符: ${u}`);
          assert.strictEqual(o.headers && o.headers.key, 'molan', 'molan 请求必须带 key: molan');
          assert.ok(/application\/json/i.test((o.headers && o.headers.Accept) || ''), 'molan 请求必须 Accept: application/json');
          return json({ code: 0, data: { url: c.url, actual_quality: c.aq, bitrate: 900000, playable: true, encrypted: false } });
        }
        throw new Error(`molan 命中后不应回落到其他链路(${c.q}): ${u}`);
      };
      const got = await H.qishuiFallback.fn('kw', null, c.q, SONGS);
      assert.strictEqual(got, c.url.replace(/^http:/, 'https:'), `${c.q} 应升级为 HTTPS 并返回 molan 直链`);
      assert.strictEqual(calls.filter((x) => x.url.includes('molan.guoyue2010.cn')).length, 1);
      assert.ok(!calls.some((x) => x.url.includes('/lx/api/?source=qs&')));
      if (c.q === 'flac') assert.ok(!calls.some((x) => x.url.includes('track_v2') || x.url.includes('api-vehicle.volcengine.com')));
    }
  });

  await rec('V1013-6', 'qishuiFallback molan 校验闸门：音质不符/不可播/加密/非法 URL/code!=0 均回落原链路', async () => {
    const officialWavRoute = (u) => {
      if (u.includes('beta-luna.douyin.com/luna/h5/track_v2')) return json({ track: { id: TRACK_ID, duration: 328363, vid: 'v10ad6g50000c7qdg63c77u9tbrbtupg' } });
      if (u.includes('api-vehicle.volcengine.com/v1/video/url')) {
        return json({
          errno: 0, msg: 'success',
          data: {
            video_list: [{ main_url: 'https://v9-hscy.volcautovod.com/official-full.wav' }],
            video_model: JSON.stringify({ video_list: { video_1: { quality: 'original', vtype: 'wav', encryption_method: '', main_url: 'https://v9-hscy.volcautovod.com/official-full.wav' } } }),
          },
        });
      }
      return null;
    };
    const badCases = [
      { q: 'flac', data: { code: 0, data: { url: 'https://sf6-cdn-tos.douyinstatic.com/obj/fake.flac', actual_quality: 'highest', playable: true, encrypted: false } }, fallback: 'https://v9-hscy.volcautovod.com/official-full.wav' },
      { q: 'flac', data: { code: 7, msg: 'rate limit' }, fallback: 'https://v9-hscy.volcautovod.com/official-full.wav' },
      { q: '128k', data: { code: 0, data: { url: 'https://sf6-cdn-tos.douyinstatic.com/obj/fake.m4a', actual_quality: 'higher', playable: false, encrypted: false } }, fallback: 'https://yy.kxwa.top/fallback-128.mp3' },
      { q: '320k', data: { code: 0, data: { url: 'https://sf6-cdn-tos.douyinstatic.com/obj/fake.m4a', actual_quality: 'highest', playable: true, encrypted: true } }, fallback: 'https://yy.kxwa.top/fallback-320.mp3' },
      { q: '128k', data: { code: 0, data: { url: 'javascript:alert(1)', actual_quality: 'higher', playable: true, encrypted: false } }, fallback: 'https://yy.kxwa.top/fallback-128.mp3' },
    ];
    for (const c of badCases) {
      calls.length = 0;
      mockResponder = (u) => {
        if (u.includes('yy.kxwa.top/lx/api/qs.php')) return json(SEARCH_OBJ);
        if (u.includes('molan.guoyue2010.cn/qishui2.php')) return json(c.data);
        if (u.includes('/lx/api/?source=qs&')) return json({ code: 200, url: c.fallback, bitrate: 260000 });
        const w = officialWavRoute(u);
        if (w) return w;
        throw new Error('unexpected url: ' + u);
      };
      const got = await H.qishuiFallback.fn('kw', null, c.q, SONGS);
      assert.strictEqual(got, c.fallback, `${c.q} molan 校验失败后应回落原链路`);
      assert.strictEqual(calls.filter((x) => x.url.includes('molan.guoyue2010.cn')).length, 1, '每首命中只打一次 molan');
      assert.strictEqual(calls.filter((x) => x.url.includes('qs.php')).length, 1);
    }
  });

  await rec('V1013-7', 'qishuiFallback 128k：主搜索镜像的 molan 失败后，备镜像不重复打 molan，直接走备镜像取链', async () => {
    mockResponder = (u) => {
      if (u.includes('yy.kxwa.top/lx/api/qs.php')) return json(SEARCH_OBJ);
      if (u.includes('zrcdy.dpdns.org/lx/api/qs.php')) return json(SEARCH_OBJ);
      if (u.includes('molan.guoyue2010.cn')) return json({ code: 1, msg: 'molan down' });
      if (u.includes('yy.kxwa.top/lx/api/?source=qs&')) return json({ code: 500, msg: 'busy' });
      if (u.includes('zrcdy.dpdns.org/lx/api/?source=qs&')) {
        assert.ok(u.includes('quality=higher') && u.includes('songmid=' + TRACK_ID), `备镜像参数不符: ${u}`);
        return json({ code: 200, url: 'https://yy.kxwa.top/host2.mp3', bitrate: 260000 });
      }
      throw new Error('unexpected url: ' + u);
    };
    const got = await H.qishuiFallback.fn('kw', null, '128k', SONGS);
    assert.strictEqual(got, 'https://yy.kxwa.top/host2.mp3');
    assert.strictEqual(calls.filter((c) => c.url.includes('molan.guoyue2010.cn')).length, 1, 'molan 每首只应尝试一次（跨镜像记忆失败）');
    assert.strictEqual(calls.filter((c) => c.url.includes('qs.php')).length, 2, '应搜两个镜像');
    assert.strictEqual(calls.filter((c) => c.url.includes('/lx/api/?source=qs&')).length, 2, '应尝试两个镜像取链');
  });

  await rec('V1013-8', '取消信号不透传备援：helloworldKw 取消后不请求 nmsublist；qishuiFallback molan 取消后不回落原链路', async () => {
    // helloworld: nmobi 挂起 → 取消 → 不请求 nmsublist
    mockResponder = () => { throw new Error('挂起期间不应回调'); };
    hangContains = 'nmobi.kuwo.cn';
    const token1 = dbg.createCancelToken();
    setTimeout(() => token1.cancel('test-hw'), 5);
    await assert.rejects(() => H.helloworldKw.fn('kw', '228908', 'flac', { rid: '228908' }, token1), (e) => e && (e.canceled === true || e.code === mod.ERROR_CODES.CANCELED));
    assert.strictEqual(calls.filter((c) => c.url.includes('nmobi.kuwo.cn')).length, 1);
    assert.strictEqual(calls.filter((c) => c.url.includes('nmsublist.kuwo.cn')).length, 0);

    // qishui: 搜索成功 → molan 挂起 → 取消 → 不走 qs 取链/第二镜像
    calls.length = 0;
    hangContains = 'molan.guoyue2010.cn';
    mockResponder = (u) => {
      if (u.includes('yy.kxwa.top/lx/api/qs.php')) return json(SEARCH_OBJ);
      throw new Error('molan 挂起期间不应回调');
    };
    const token2 = dbg.createCancelToken();
    setTimeout(() => token2.cancel('test-qs'), 5);
    await assert.rejects(() => H.qishuiFallback.fn('kw', null, '128k', SONGS, token2), (e) => e && (e.canceled === true || e.code === mod.ERROR_CODES.CANCELED));
    assert.strictEqual(calls.filter((c) => c.url.includes('molan.guoyue2010.cn')).length, 1);
    assert.strictEqual(calls.filter((c) => c.url.includes('/lx/api/?source=qs&')).length, 0);
    assert.strictEqual(calls.filter((c) => c.url.includes('qrcdy') || c.url.includes('zrcdy')).length, 0);
  });

  console.log(`\nv1013-sources: ${pass} pass / ${fails.length} fail`);
  if (fails.length) console.log('FAILED: ' + fails.join(', '));
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();