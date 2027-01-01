#!/usr/bin/env node
/**
 * v10.11.0 源本体通读缺陷修复回归（B1~B12 + 次级风险）。
 * 零外网：全部通过 globalThis.lx mock 驱动已构建产物 lx-source.js 或其导出纯函数。
 */
'use strict';

const path = require('path');
const fs = require('fs');
const assert = require('assert');
const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'lx-source.js');

function setLx(onRequest) {
  globalThis.lx = {
    EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
    version: '2.0.0',
    env: 'mobile',
    utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
    request(url, opts, cb) {
      if (onRequest) return onRequest(url, opts, cb);
      setTimeout(() => cb(null, { statusCode: 404, headers: {}, body: '' }), 1);
      return () => {};
    },
    on() {},
    send() {},
  };
}

function fresh(cfg = {}, onRequest) {
  setLx(onRequest);
  globalThis.__lxSourceConfig = Object.assign({}, cfg);
  const p = require.resolve(SRC);
  if (require.cache[p]) delete require.cache[p];
  return require(SRC);
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const jsonRes = (obj) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body: obj });
const audioRes = (body, headers = {}) => ({ statusCode: 206, headers: Object.assign({ 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-63/5000000' }, headers), body });

function makeId3(frames) {
  const chunks = frames.map((f) => {
    const text = Buffer.from(f.text, 'utf8');
    const frame = Buffer.alloc(10 + 1 + text.length);
    frame.write(f.id, 0, 'latin1');
    frame[4] = 0; frame[5] = 0; frame[6] = 0; frame[7] = 1 + text.length;
    frame[10] = 3;
    text.copy(frame, 11);
    return frame;
  });
  const payload = Buffer.concat(chunks);
  const tag = Buffer.alloc(10 + payload.length);
  tag.write('ID3', 0, 'latin1'); tag[3] = 3; tag[4] = 0; tag[5] = 0;
  const size = payload.length;
  tag[6] = (size >> 21) & 0x7f; tag[7] = (size >> 14) & 0x7f; tag[8] = (size >> 7) & 0x7f; tag[9] = size & 0x7f;
  payload.copy(tag, 10);
  return Buffer.concat([tag, Buffer.from([0xff, 0xfb, 0x90, 0x64]), Buffer.alloc(32)]);
}
const mp3Bytes = (title = '晴天', artist = '周杰伦') => makeId3([{ id: 'TIT2', text: title }, { id: 'TPE1', text: artist }]);

function fixedProbeScene(audio = mp3Bytes()) {
  return (url, opts, cb) => {
    const u = String(url);
    let r;
    if (u.includes('yy.kxwa.top/lx/api/')) r = { res: jsonRes({ code: 200, url: 'https://cdn.test/song.mp3' }) };
    else if (u.includes('cdn.test/song.mp3')) r = { res: audioRes(audio) };
    else r = { err: Object.assign(new Error('unexpected ' + u), { code: 'NETWORK_ERROR' }) };
    setTimeout(() => cb(r.err || null, r.res || null), r.delay || 1);
    return () => {};
  };
}

let checks = 0;
let failures = 0;
async function check(id, name, fn) {
  try { await fn(); checks++; console.log(`  ✓ [${id}] ${name}`); }
  catch (e) { failures++; console.error(`  ✗ [${id}] ${name}\n     ${e && e.message}`); }
}

(async () => {
  console.log('A 组：探针/验真/媒体（B1~B4、B9、B10 与次级风险）');

  await check('V01', 'B1 固定 ID 源不轮换歌名、twoSong=false；非固定 ID 源仍轮换', async () => {
    const m = fresh();
    for (const k of Object.keys(m.runtimeToggles)) m.runtimeToggles[k] = true;
    globalThis.__probeRound = 0;
    const c0 = m.buildProbeConfig();
    const x0 = c0.xinghaiBackend;
    const t0 = (x0.probes || [x0])[0];
    assert.strictEqual(x0.twoSong, false, '固定 ID 源 twoSong 应为 false');
    const id0 = t0.handlerSong.songmid || t0.handlerSong.id || t0.handlerSong.rid || t0.handlerSong.hash;
    assert.ok(id0, '固定 ID 源应保留 ID');
    const kw0 = (c0.kuwoOfficial.probes || [c0.kuwoOfficial])[0].handlerSong.name;
    globalThis.__probeRound = 1;
    const c1 = m.buildProbeConfig();
    const t1 = (c1.xinghaiBackend.probes || [c1.xinghaiBackend])[0];
    assert.strictEqual(t1.handlerSong.name, t0.handlerSong.name, '固定 ID 源歌名不得随轮次变化');
    assert.strictEqual(t1.handlerSong.songmid || t1.handlerSong.id || t1.handlerSong.rid || t1.handlerSong.hash, id0);
    assert.strictEqual(c1.kuwoOfficial.twoSong, true, '非固定 ID 源 twoSong 应为 true');
    assert.notStrictEqual((c1.kuwoOfficial.probes || [c1.kuwoOfficial])[0].handlerSong.name, kw0, '非固定 ID 源跨轮应换歌');
    globalThis.__probeRound = 0;
  });

  await check('V02', 'B1 固定 ID 探针连续两轮稳定 PASS 且不拆成两首', async () => {
    const m = fresh({}, fixedProbeScene());
    m.runtimeToggles.xinghaiBackend = true;
    const outcomes = [];
    for (const round of [0, 1]) {
      globalThis.__probeRound = round;
      const pc = m.buildProbeConfig().xinghaiBackend;
      const r = await m.__debug.probeSingleSource('xinghaiBackend', pc);
      outcomes.push(r.outcome);
      assert.strictEqual(r.targets.length, 1, `固定 ID 源不应展开两首目标，实际 ${r.targets.length}`);
      assert.strictEqual(r.outcome, 'PASS', `第 ${round + 1} 轮应 PASS，实际 ${r.outcome}/${r.targets[0] && r.targets[0].code}`);
    }
    assert.deepStrictEqual(outcomes, ['PASS', 'PASS']);
    globalThis.__probeRound = 0;
  });

  await check('V03', 'B1 手工 twoSong=true 的固定 ID 源仍不展开第二首', async () => {
    const m = fresh({}, fixedProbeScene());
    m.runtimeToggles.xinghaiBackend = true;
    globalThis.__probeRound = 0;
    const pc = Object.assign({}, m.buildProbeConfig().xinghaiBackend, { twoSong: true });
    const r = await m.__debug.probeSingleSource('xinghaiBackend', pc);
    assert.strictEqual(r.targets.length, 1, `应只探测 1 个目标，实际 ${r.targets.length}`);
  });

  await check('V04', 'B2 206 分片探针不再用未净化 totalBytes 伪造时长/码率', async () => {
    const m = fresh();
    const mp3 = Buffer.alloc(1024); mp3[0] = 0xff; mp3[1] = 0xfb; mp3[2] = 0x90; mp3[3] = 0x64;
    const info = m.__debug.sniffAudioBytes(mp3, { 'content-type': 'audio/mpeg', 'content-length': '1024' }, 1024, false);
    assert.strictEqual(info.totalBytes, 0);
    assert.strictEqual(info.durationSec, null, `不应伪造时长，实际 ${info.durationSec}`);
    assert.ok(!(info.durationSec > 0 && info.durationSec < 1), '不得出现 0.1s 假时长');
  });

  await check('V05', 'B3 BOM/前导空白 m3u8 识别为 playlist，mpegurl 头部证据为 STREAM_PLAYLIST，可播预筛拒绝', async () => {
    const m = fresh({}, (url, opts, cb) => {
      setTimeout(() => cb(null, { statusCode: 206, headers: { 'content-type': 'application/vnd.apple.mpegurl' }, body: Buffer.from('#EXTM3U') }), 1);
      return () => {};
    });
    const bytes = Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), Buffer.from('\n  #EXTM3U\n#EXTINF:10,\nhttp://x/a.ts\n')]);
    const info = m.__debug.sniffAudioBytes(bytes, { 'content-type': 'application/vnd.apple.mpegurl' }, bytes.length, true);
    assert.strictEqual(info.kind, 'playlist');
    assert.strictEqual(info.format, 'm3u8');
    const verifyMod = require(path.join(ROOT, 'src/core/15-verify.js'));
    const hv = verifyMod.headerEvidence({ 'content-type': 'application/vnd.apple.mpegurl' }, 1000);
    assert.strictEqual(hv.ok, false);
    assert.strictEqual(hv.code, 'STREAM_PLAYLIST');
    let code = null;
    try { await m.__debug.isAudioPlayable('https://cdn.test/a.m3u8', 1000); } catch (e) { code = e.code; }
    assert.strictEqual(code, 'STREAM_PLAYLIST', `isAudioPlayable 应拒绝 mpegurl，实际 ${code}`);
  });

  await check('V06', 'B4 只读快照不刷新已到期的档位探路 deadline', async () => {
    const m = fresh();
    m.runtimeToggles.suyinKuwo = true;
    const b = m.getBreaker('suyinKuwo');
    b.byQuality['flac'] = { req: 0, success: 0, time: 0, fail: 3, businessFail: 0, definitiveFail: 3, linkExpired: 0,
      breaker: { state: 'closed', failureCount: 0, lastFailureTime: 0, trialInFlight: false }, rateLimitCount: 0, rateLimitUntil: 0, rateLimited: false };
    const key = m.__debug.qualityShortCircuitKey('suyinKuwo', 'flac');
    const old = Date.now() - 1000;
    m.__debug.qualitySkipProbeAt.set(key, old);
    const blocked = m.__debug.isQualityHopeless('suyinKuwo', 'flac', 'kw', { setProbe: false });
    assert.strictEqual(blocked, false);
    assert.strictEqual(m.__debug.qualitySkipProbeAt.get(key), old, '只读查询不得改 deadline');
    m.__debug.isQualityHopeless('suyinKuwo', 'flac', 'kw');
    assert.ok(m.__debug.qualitySkipProbeAt.get(key) > old, '可写查询到期后应推进探路窗口');
  });

  await check('V07', 'B5 half-open 并发跳过不打回在飞 trial、不延长冷却', async () => {
    const m = fresh();
    const b = m.getBreaker('suyinKuwo');
    const oldFail = Date.now() - 999999;
    b.byQuality['flac'] = { req: 0, success: 0, time: 0, fail: 3, businessFail: 0, definitiveFail: 0, linkExpired: 0,
      breaker: { state: 'half-open', failureCount: 3, lastFailureTime: oldFail, trialInFlight: true }, rateLimitCount: 0, rateLimitUntil: 0, rateLimited: false };
    let errCode = null;
    try { await m.__debug.wrapExecute(m.SOURCE_HANDLERS.suyinKuwo, 'kw', { name: '晴天', singer: '周杰伦', id: '228908', duration: 269 }, 'flac', m.__debug.createCancelToken()); }
    catch (e) { errCode = e.code; }
    const qb = m.getBreaker('suyinKuwo').byQuality['flac'].breaker;
    assert.strictEqual(errCode, 'RATE_LIMIT');
    assert.strictEqual(qb.state, 'half-open');
    assert.strictEqual(qb.trialInFlight, true);
    assert.strictEqual(qb.lastFailureTime, oldFail);
  });

  await check('V08', 'B6 跨平台评分与目标信息识别 App 的 interval 时长', async () => {
    const m = fresh();
    const cs = require(path.join(ROOT, 'src/core/21-cross-search.js'));
    const cand = { platform: 'tx', id: 'm', songmid: 'm', name: '晴天', singer: '周杰伦', duration: 600 };
    const target = { name: '晴天', singer: '周杰伦', interval: '4:31' };
    assert.strictEqual(cs.scoreCrossCandidate(cand, target), -1, '600s 候选不应匹配 271s 目标');
    const info = m.__debug.buildCrossTargetInfo({ name: '晴天', singer: '周杰伦' }, target, 'tx');
    assert.strictEqual(info.duration, 271);
  });

  await check('V09', 'B7 晴亮备用 429 保留 RATE_LIMIT 而非包成 NOT_FOUND', async () => {
    const calls = [];
    const m = fresh({}, (url, opts, cb) => {
      calls.push(String(url));
      if (String(url).includes('music.lzmhhh.com')) setTimeout(() => cb(null, { statusCode: 401, headers: {}, body: '' }), 1);
      else if (String(url).includes('api.xunhuisi.store')) setTimeout(() => cb(null, { statusCode: 429, headers: {}, body: '' }), 1);
      else setTimeout(() => cb(Object.assign(new Error('unexpected'), { code: 'NETWORK_ERROR' }), null), 1);
      return () => {};
    });
    let err = null;
    try { await m.SOURCE_HANDLERS.qingliangTx.fn('tx', null, '128k', { songmid: '0039MnYb0qxYhV' }, null); } catch (e) { err = e; }
    assert.strictEqual(err && err.code, 'RATE_LIMIT', `实际 ${err && err.code}: ${err && err.message}`);
    assert.ok(Array.isArray(err.detail) && err.detail.length === 2 && calls.length === 2);
  });

  await check('V10', 'B8 au 主平台失败零跨平台搜索外呼', async () => {
    const calls = [];
    const m = fresh({}, (url, opts, cb) => {
      calls.push(String(url));
      setTimeout(() => cb(null, { statusCode: 200, headers: { 'content-type': 'application/json' }, body: { data: { song: { list: [] } } } }), 1);
      return () => {};
    });
    let err = null;
    try { await m.__debug.tryCrossPlatformFallback('au', { name: 'Hello', singer: 'Adele', duration: 200 }, '128k', Object.assign(new Error('NOT_FOUND: x'), { code: 'NOT_FOUND' }), 't', null); } catch (e) { err = e; }
    assert.ok(err);
    assert.strictEqual(calls.length, 0, `不应外呼，实际 ${calls.join(',')}`);
  });

  await check('V11', 'B9 UNKNOWN 探针不计 probeRequests/健康分', async () => {
    const m = fresh({}, (url, opts, cb) => {
      setTimeout(() => cb(Object.assign(new Error('timeout'), { code: 'NETWORK_TIMEOUT' }), null), 1);
      return () => {};
    });
    const before = m.getHealthSnapshot().suyinKuwo.healthScore;
    const r = await m.__debug.probeSingleSource('suyinKuwo', { quality: '128k', url: 'https://x.test/a', check: () => true });
    const after = m.getHealthSnapshot().suyinKuwo.healthScore;
    const b = m.getBreaker('suyinKuwo');
    assert.strictEqual(r.outcome, 'UNKNOWN');
    assert.strictEqual(before, after, `健康分不应变化 ${before}->${after}`);
    assert.strictEqual(b.probeRequests, 0);
    assert.strictEqual(b.probeSuccess, 0);
  });

  await check('V12', 'B10 验真入口取消直接抛 CANCELED，不返回 unverified 放行', async () => {
    const m = fresh({}, (url, opts, cb) => {
      setTimeout(() => cb(null, { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-63/5000000' }, body: mp3Bytes() }), 1);
      return () => {};
    });
    const token = m.__debug.createCancelToken();
    token.cancel('race_winner');
    let code = null;
    try { await m.__debug.verifyDelivery('https://cdn.test/a.mp3', { quality: '128k', songInfo: { name: '晴天', singer: '周杰伦', duration: 269 } }, token); } catch (e) { code = e.code; }
    assert.strictEqual(code, 'CANCELED');
    let pcode = null;
    try { await m.__debug.probeAudioDelivery('https://cdn.test/a.mp3', 1000, token); } catch (e) { pcode = e.code || (e.canceled && 'CANCELED'); }
    assert.strictEqual(pcode, 'CANCELED');
  });

  await check('V13', 'B10 验真期间被取消不得 admit/recordSuccess 污染账本', async () => {
    const m = fresh({}, (url, opts, cb) => {
      const u = String(url);
      if (u.includes('cdn.test/a.mp3')) {
        setTimeout(() => cb(null, audioRes(mp3Bytes())), 30);
      } else {
        setTimeout(() => cb(Object.assign(new Error('unexpected'), { code: 'NETWORK_ERROR' }), null), 1);
      }
      return () => {};
    });
    m.runtimeToggles.suyinKuwo = true;
    const token = m.__debug.createCancelToken();
    const p = m.__debug.wrapExecute({ id: 'suyinKuwo', name: '测试源', fn: async () => 'https://cdn.test/a.mp3' }, 'kw', { name: '晴天', singer: '周杰伦', duration: 269 }, '128k', token).catch((e) => e);
    setTimeout(() => token.cancel('race_winner'), 5);
    const e = await p;
    assert.strictEqual(e && e.code, 'CANCELED', `应取消，实际 ${e && e.code}`);
    const bAfter = m.getBreaker('suyinKuwo');
    const qAfter = (bAfter.byQuality || {})['128k'] || {};
    assert.strictEqual(qAfter.req || 0, 0, '取消请求不得增加 req');
    assert.strictEqual(qAfter.success || 0, 0, '取消请求不得增加 success');
    assert.strictEqual(bAfter.totalSuccess || 0, 0, '取消请求不得增加 totalSuccess');
    assert.strictEqual(bAfter.probeSuccess || 0, 0, '取消请求不得增加 probeSuccess');
  });

  await check('V14', '次级风险：标签标题命中但歌手不符返回 SONG_MISMATCH', async () => {
    const m = fresh({}, (url, opts, cb) => {
      setTimeout(() => cb(null, audioRes(mp3Bytes('晴天', '林俊杰'))), 1);
      return () => {};
    });
    let v = null;
    try { v = await m.__debug.verifyDelivery('https://cdn.test/a.mp3', { quality: '128k', songInfo: { name: '晴天', singer: '周杰伦', duration: 269 } }); }
    catch (err) { v = err; }
    const code = v && v.code;
    assert.strictEqual(code, 'SONG_MISMATCH', `应 SONG_MISMATCH，实际 ${code}: ${v && v.message}`);
  });

  await check('V15', '次级风险：probeByHeaders 206 缺 Content-Range 不把 content-length=1 当总字节', async () => {
    const m = fresh({}, (url, opts, cb) => {
      const method = String((opts && opts.method) || 'GET').toUpperCase();
      if (method === 'HEAD') setTimeout(() => cb(null, { statusCode: 405, headers: {}, body: '' }), 1);
      else setTimeout(() => cb(null, { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-length': '1' }, body: Buffer.from([0]) }), 1);
      return () => {};
    });
    const res = await m.__debug.probeByHeaders('https://cdn.test/a.mp3', 1000);
    assert.ok(res && res.totalBytes === 0, `206 无 Content-Range 时 totalBytes 应为 0，实际 ${res && res.totalBytes}`);
  });

  await check('V16', '次级风险：咪咕搜索所有候选时长不符时不回退 matched[0]', async () => {
    const calls = [];
    const m = fresh({}, (url, opts, cb) => {
      const u = String(url);
      calls.push(u);
      if (u.includes('search_all.do')) {
        setTimeout(() => cb(null, jsonRes({ songResultData: { result: [{ name: '晴天', singers: [{ name: '周杰伦' }], duration: 600, contentId: 'wrong', copyrightId: 'wrong' }] } })), 1);
      } else {
        setTimeout(() => cb(null, jsonRes({ code: '000000', data: { url: 'https://cdn.test/should-not-use.mp3' } })), 1);
      }
      return () => {};
    });
    let err = null;
    try { await m.SOURCE_HANDLERS.miguOfficial.fn('mg', '', '128k', { name: '晴天', singer: '周杰伦', interval: '4:29' }, null); } catch (e) { err = e; }
    assert.ok(err && (err.code === 'NOT_FOUND' || /^NOT_FOUND\b/.test(String(err.message))), `应 NOT_FOUND，实际 ${err && err.code}: ${err && err.message}`);
    assert.ok(!calls.some((u) => u.includes('listen/v1.0')), '时长不符候选不得进入取链接口');
  });

  await check('V17', '次级风险：本地拦截/取消不写全失败短缓存', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/core/22-chain.js'), 'utf8');
    assert.ok(src.includes('const localOnly = finalAdm.verdict === "CANCELED" || finalAdm.verdict === "PLAYBACK_DEAD";'));
    assert.ok(src.includes('if (!localOnly) setFailCached(failKey, lastFailCode, failTtl);'));
  });

  await check('V18', '次级风险：回传档位小写归一 + 熔断阈值重置清逐档 failureCount', async () => {
    const m = fresh();
    const b = m.getBreaker('suyinKuwo');
    b.byQuality = b.byQuality || {};
    b.byQuality.flac = b.byQuality.flac || { breaker: { state: 'closed', failureCount: 4, lastFailureTime: 0, trialInFlight: false } };
    b.byQuality.flac.breaker.failureCount = 4;
    await m.__debug.handleRequest({ action: 'config', source: 'wy', info: { breakerThreshold: 9 } });
    assert.strictEqual(m.getBreaker('suyinKuwo').byQuality.flac.breaker.failureCount, 0);
    await m.__debug.handleRequest({ action: 'reportPlayback', source: 'kw', info: { sourceId: 'suyinKuwo', ok: true, quality: 'FLAC' } });
    const keys = Object.keys(m.getBreaker('suyinKuwo').byQuality || {});
    assert.ok(!keys.includes('FLAC'), `不得产生大写档位 key：${keys.join(',')}`);
    assert.ok(keys.includes('flac'), `应归一到 flac：${keys.join(',')}`);
  });

  await check('V19', '次级风险：溯音咪咕不再读不带 quality 的死缓存 key', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/core/30-suyin-extra.js'), 'utf8');
    assert.ok(!src.includes('buildCacheKey("mg", songInfo)'), '不应保留 mg 死缓存读取');
    assert.ok(!src.includes('getCachedUrl'), '30-suyin-extra 不应再读缓存');
  });


  // 跨平台兜底夹具（B11 / B12）：零外网
  const QQ_CAND = [{ songmid: '004ENCl816uT5Y', songname: 'Cry For Me (feat. Ami)', singer: [{ name: 'Michita (ミチタ)' }], albumname: 'Cry For Me', interval: 302 }];
  const KW_COVER = { abslist: [{ MP3RID: 'MP3_497813050', NAME: 'Cry For Me (feat. Ami)', ARTIST: 'ほんま　めいこ', DURATION: '302', FORMATS: 'MP3128' }] };
  const KW_EXACT = { abslist: [{ MP3RID: 'MP3_228908', NAME: 'Cry For Me (feat. Ami)', ARTIST: 'Michita (ミチタ)', DURATION: '302', FORMATS: 'MP3128' }] };
  const fakeMp3 = () => { const b = Buffer.alloc(64); b[0] = 0xFF; b[1] = 0xFB; b[2] = 0x90; b[3] = 0x64; return b; };
  const crossAudio = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-63/4847322' }, body: fakeMp3() });
  const makeCrossScene = (opts = {}) => {
    let audioFailed = false;
    return (u, o) => {
      if (u.includes('search.kuwo.cn')) return jsonRes(opts.kwExact ? KW_EXACT : KW_COVER);
      if (u.includes('antiserver.kuwo.cn')) {
        if (opts.primaryFail) return { error: 'NETWORK_TIMEOUT', delay: opts.primaryFailDelay || 40 };
        return { statusCode: 200, headers: { 'content-type': 'text/plain' }, body: 'https://kw-er.kuwo.cn/resource/30106/trackmedia/long/M500001GEZeb0vJKqv.mp3' };
      }
      if (u.includes('c.y.qq.com/soso')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: { code: 0, data: { song: { list: QQ_CAND } } }, delay: opts.crossDelay || 2 };
      if (u.includes('api.vkeys.cn/music/tencent/song/link')) return jsonRes({ code: 0, message: '访问成功', data: { url: 'http://ws.stream.qqmusic.qq.com/M50000145zmG37Aqx4.mp3?guid=api.vkeys.cn&vkey=8f3a9c' } });
      if (u.includes('ws.stream.qqmusic.qq.com') || u.includes('kw-er.kuwo.cn')) {
        if (opts.failFirstAudio && !audioFailed) { audioFailed = true; return { error: 'NETWORK_TIMEOUT', delay: 2 }; }
        return crossAudio();
      }
      return jsonRes({});
    };
  };
  const installScene = (scene) => (url, opts, cb) => {
    let r;
    try { r = scene(String(url), opts); } catch (e) { return setTimeout(() => cb(e, null), 1); }
    if (!r) r = {};
    setTimeout(() => {
      if (r.error) return cb(Object.assign(new Error(r.error), { code: r.error }), null);
      cb(null, { statusCode: r.statusCode, headers: r.headers || {}, body: r.body === undefined ? '' : r.body, url: String(url) });
    }, r.delay || 1);
    return () => {};
  };
  const crossCall = (m, traceId) => m.__debug.handleRequest({ action: 'musicUrl', source: 'kw', info: { type: '128k', traceId, musicInfo: { name: 'Cry For Me (feat. Ami)', singer: 'Michita (ミチタ)', duration: 302 } } });

  await check('V20', 'B11 跨平台缓存命中探活异常按缓存失效处理并重走跨平台', async () => {
    const scene = makeCrossScene({ kwExact: false, failFirstAudio: true });
    const m = fresh({}, installScene((u, o) => scene(u, o)));
    // fresh 后需要按首请求场景重建：phase1 音频探活成功；phase2 首次探活失败
    let phase2 = false;
    let failedOnce = false;
    const scene2 = (u, o) => {
      if (u.includes('ws.stream.qqmusic.qq.com') && phase2 && !failedOnce) { failedOnce = true; return { error: 'NETWORK_TIMEOUT', delay: 2 }; }
      const r = scene(u, o);
      return r;
    };
    const m2 = fresh({}, installScene(scene2));
    for (const k of Object.keys(m2.runtimeToggles)) m2.runtimeToggles[k] = false;
    m2.runtimeToggles.kuwoOfficial = true;
    m2.runtimeToggles.luoyueTx = true;
    let first = null;
    let second = null;
    let e2 = null;
    try {
      first = await crossCall(m2, 'v1011_b11_1');
      m2.__debug.successCache.clear();
      phase2 = true;
      second = await crossCall(m2, 'v1011_b11_2');
    } catch (e) { e2 = e; }
    assert.ok(first && first.sourcePlatform === 'tx', `首请求应跨平台交付，实际 ${first && first.sourcePlatform} / ${e2 && e2.code}`);
    assert.strictEqual(e2, null, `缓存探活异常后不应 reject：${e2 && e2.code}: ${e2 && e2.message}`);
    assert.ok(second && second.sourcePlatform === 'tx', `应重搜跨平台交付，实际 ${second && second.sourcePlatform}`);
  });

  await check('V21', 'B12 慢主平台晚到失败不杀掉在飞跨平台救援', async () => {
    const scene = makeCrossScene({ kwExact: true, primaryFail: true, primaryFailDelay: 40, crossDelay: 260 });
    const m = fresh({ crossPlatformGraceMs: 1, crossPlatformSearchTimeoutMs: 2000 }, installScene(scene));
    for (const k of Object.keys(m.runtimeToggles)) m.runtimeToggles[k] = false;
    m.runtimeToggles.kuwoOfficial = true;
    m.runtimeToggles.luoyueTx = true;
    let r = null;
    let err = null;
    try { r = await crossCall(m, 'v1011_b12'); } catch (e) { err = e; }
    assert.strictEqual(err, null, `主平台晚到失败不应 reject：${err && err.code}: ${err && err.message}`);
    assert.ok(r && r.sourcePlatform === 'tx', `应交付在飞跨平台结果，实际 ${r && r.sourcePlatform}`);
  });

  await check('V22', 'B7 晴亮备用取消原样上抛 CANCELED', async () => {
    const m = fresh({}, (url, opts, cb) => {
      const u = String(url);
      if (u.includes('music.lzmhhh.com')) setTimeout(() => cb(null, { statusCode: 401, headers: {}, body: '' }), 1);
      else setTimeout(() => cb(null, { statusCode: 200, headers: { 'content-type': 'application/json' }, body: { code: 200, music_url: 'https://cdn.test/a.mp3' } }), 80);
      return () => {};
    });
    const token = m.__debug.createCancelToken();
    const p = m.SOURCE_HANDLERS.qingliangTx.fn('tx', null, '128k', { songmid: '0039MnYb0qxYhV' }, token).catch((e) => e);
    setTimeout(() => token.cancel('race_winner'), 10);
    const err = await p;
    assert.strictEqual(err && err.code, 'CANCELED', `应原样抛 CANCELED，实际 ${err && err.code}: ${err && err.message}`);
  });

  console.log(`\n===== v10.11.0 修复回归：${checks} 通过 / ${failures} 失败 =====`);
  if (failures) process.exitCode = 1;
  if (require.main === module) process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
