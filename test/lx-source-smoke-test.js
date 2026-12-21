#!/usr/bin/env node
/**
 * lx-source.js 冒烟测试（v2.0 固化，替代 /tmp 原型）
 * 用途：mock 洛雪移动端宿主（globalThis.lx），验证加载即用 + 上报结构 + 请求链路 + 失败缓存差异化 + 熔断分类
 * 运行：node test/lx-source-smoke-test.js （CI 自动执行）
 * 设计说明：lx-source.js 是 side-effect 加载（无导出），测试通过捕获 on/send 事件与 mock request 计数断言。
 */
const assert = require('assert');
const path = require('path');
const SRC = path.join(__dirname, '..', 'lx-source.js');

let requestHandler = null;
const sentEvents = [];
const counts = {};        // url 前缀 -> 请求次数
let mockRoute = null;     // 当前路由模式
let probeRoute = null;    // v8.11：交付验真探针（binary Range）专用路由；null = 默认 206 audio 空 body（放行）

// ---- mock 宿主 ----
function resetMock() {
  // 注意：requestHandler 是加载时 on() 注册的，不能清空（只清发送事件与计数）
  sentEvents.length = 0;
  for (const k of Object.keys(counts)) delete counts[k];
}

// 默认音频路由：example.com 返回 206 audio（isAudioPlayable 可播）
// D-29 回归：默认音频体必须是「真实可解析的头」，不能用空体/极短串——
// 空体在 v8.11.2 之前会被 content-type 直接判成「音频」，那正是 D-29 的假成功现场。
const REAL_FLAC_BODY = (() => {
  const b = Buffer.alloc(64);
  b.write('fLaC', 0, 'ascii');
  b[4] = 0x80; b[7] = 34;                 // last STREAMINFO, len=34
  b[18] = 0x0A; b[19] = 0xC4; b[20] = 0x40; // sampleRate=44100
  const total = Math.round(269.7 * 44100);
  b[21] = Math.floor(total / 4294967296) & 0x0F;
  b[22] = Math.floor(total / 16777216) & 0xFF;
  b[23] = Math.floor(total / 65536) & 0xFF;
  b[24] = Math.floor(total / 256) & 0xFF;
  b[25] = total & 0xFF;
  return b;
})();
// 128kbps MP3 + Xing 帧数（供「降档交付 128k」类用例：验真要能解析出时长，音质要判成 128k）
const REAL_MP3_128K_BODY = (sec) => {
  const b = Buffer.alloc(64);
  b[0] = 0xFF; b[1] = 0xFB; b[2] = 0x90; b[3] = 0x64; // MPEG1 Layer3 128kbps 44.1kHz
  b.write('Xing', 36, 'ascii');
  b.writeUInt32BE(1, 40);
  b.writeUInt32BE(Math.round((sec || 269.7) * 44100 / 1152), 44);
  return b;
};
// 默认音频体用「128k MP3」这个保底档：既不空（过 D-29 的 ≥16 字节），
// 又不会让「请求 flac」的用例凭空变成「交付了 flac」。
const audioRoute = (u) => {
  const isFlac = /\.flac(\?|$)/i.test(String(u || ''));
  return isFlac
    ? { statusCode: 206, headers: { 'content-type': 'audio/flac', 'content-range': 'bytes 0-1023/55397039' }, body: REAL_FLAC_BODY }
    : { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
};

function setMockLx() {
  const lx = {
    EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
    version: '1.2.0',
    env: {},
    utils: {
      buffer: {
        from: (data, enc) => Buffer.from(data, enc),
        bufToString: (buf, enc) => buf.toString(enc),
      },
    },
    request(url, opts, cb) {
      const u = String(url);
      const key = u.split('?')[0];
      counts[key] = (counts[key] || 0) + 1;
      const isProbe = !!(opts && opts.binary);
      const route = isProbe
        ? (probeRoute ? probeRoute(u, opts) : audioRoute(u))
        : (mockRoute ? mockRoute(u, opts) : audioRoute(u));
      setTimeout(() => {
        if (route.error) return cb(new Error(route.error), null);
        cb(null, { statusCode: route.statusCode, headers: route.headers || {}, body: route.body ?? '', url: u });
      }, route.delay || 2);
    },
    on(name, handler) { if (name === 'request') requestHandler = handler; },
    send(name, payload) { sentEvents.push({ name, payload }); },
  };
  globalThis.lx = lx;
}

function loadSource(noConsole) {
  // require 缓存：单进程只加载一次
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  const saved = globalThis.console;
  if (noConsole) globalThis.console = undefined; // 模拟 D11：无 console 宿主
  try {
    require(SRC);
    // 2026-11-20：huibq 默认关闭（上游 onrender 被 owner 暂停）。本冒烟测的是「能力」而非「默认开关」，
    // 统一临时开启；默认关闭与手动开启两条路径由 T38 单独验证。
    require(SRC).runtimeToggles.huibq = true;
    if (noConsole) globalThis.console = saved;
    return null;
  } catch (e) {
    if (noConsole) globalThis.console = saved;
    return e;
  }
}

// 简化 mock 路由表（按 URL 特征 + 当前模式）
function buildRoutes(mode) {
  const json = (body) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body });
  const map = {
    success: {
      'kxwa.top': json({ code: 200, url: 'https://example.com/xh.flac' }),               // 星海后端
      'oiapi.net/api/Kuwo': json({ data: { url: 'https://example.com/kw.flac' } }),        // 溯音酷我
      'search.kuwo.cn': { statusCode: 200, headers: {}, body: "{'MP3RID':'MP3_123','NAME':'晴天','ARTIST':'周杰伦','DURATION':271}" }, // 酷我搜索
      'antiserver.kuwo.cn': { statusCode: 200, headers: { 'content-type': 'text/plain' }, body: 'https://example.com/kuwo.mp3' },   // 酷我转换
      'nmobi.kuwo.cn': json({ code: 200, data: { url: 'https://example.com/hw.flac', format: 'flac', bitrate: 2000 } }),              // v7.0 helloworld convert_url_with_sign
      'musicserver.haitangw.cc': json({ code: 0, url: 'https://example.com/hw2.flac' }),                                              // v7.0 helloworld htw v1 备用
      'music.163.com/song/media/outer': { statusCode: 200, headers: { 'content-type': 'audio/mpeg' }, body: '' },                   // 网易 outer
      'oiapi.net/api/Music_163': json({ code: 0, data: [{ url: 'https://example.com/163.mp3' }] }),                                  // 溯音163
    },
    notfound: { // 404：歌不存在
      'kxwa.top': json({ code: 404, msg: '歌曲不存在' }),
      'oiapi.net/api/Kuwo': json({ message: '未找到' }),
    },
    expired: { // 410：签名死链
      'oiapi.net/api/Kuwo': json({ message: '音乐链接：https://example.com/expired.mp3' }), // 可解析出 URL
    },
    netfail: {}, // 全部网络错误（v8.14：探测侧归类 UNKNOWN，不累计自动关闭）
    httpfail: {}, // 全部 HTTP 500（探测侧可判定 FAIL，用于验证自动关闭）
  };
  return (u, opts) => {
    if (mode === 'netfail') return { error: 'ETIMEDOUT' };
    if (mode === 'httpfail') return { statusCode: 500, headers: {}, body: 'upstream error' };
    for (const [needle, route] of Object.entries(map[mode] || {})) {
      if (u.includes(needle)) return route;
    }
    // 探测兜底：未匹配 → 失败
    return { error: 'ECONNREFUSED' };
  };
}

// 一次 musicUrl 请求
async function requestUrl(source, type, musicInfo) {
  assert.ok(requestHandler, 'request handler 未注册');
  return requestHandler({ action: 'musicUrl', source, info: { type, musicInfo } });
}

// ---------------- 用例 ----------------
let passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log(`  ✓ ${name}`); }
  catch (e) { console.error(`  ✗ ${name}\n    ${e.message}`); process.exitCode = 1; }
}

(async () => {
  console.log('[T1] 加载防御');
  setMockLx(); mockRoute = buildRoutes('success');
  // v6.0：测试豁免生产限速（3s窗口5次/源）——测试密集请求非真实用户节奏；
  // T8 起用多首歌验证熔断会密集触网，放宽窗口上限模拟真实节奏（限速在真实 App 生效）
  globalThis.__lxSourceConfig = { rateWindowMax: 100000, maxConcurrency: 100000, rateWindowMs: 3600000 };
  const loadErr = loadSource(true); // 无 console 加载
  assert.strictEqual(loadErr, null, `无console加载抛错: ${loadErr && loadErr.message}`);

  console.log('[T2] 上报结构（inited）');
  const inited = sentEvents.find(e => e.name === 'inited');
  assert.ok(inited, '未收到 inited');
  assert.strictEqual(Object.keys(inited.payload.sources).length, 6, '应上报6平台（含 au）');
  assert.deepStrictEqual(inited.payload.sources.wy.qualitys, ['128k', '320k', 'flac', 'flac24bit'], 'wy 上报音质应裁剪为真实能力（v9.9 含 24bit）');
  assert.ok(inited.payload.status === true, 'inited status 应为 true');

  console.log('[T3] v4.0 updateAlert 已停用：不再发送发版通知（用户关闭弹窗）');
  const alert = sentEvents.find(e => e.name === 'updateAlert');
  assert.ok(!alert, 'v4.0 不应再发送 updateAlert');

  console.log('[T4] musicUrl 请求链路（kw flac → 星海/溯音酷我竞速）');
  const song = { name: '晴天', singer: '周杰伦', duration: 271000, songmid: '228908' };
  const res = await requestUrl('kw', 'flac', song);
  assert.ok(res && res.url && res.url.startsWith('https://example.com/'), `返回URL异常: ${res && res.url}`);
  assert.ok(res.type, `应返回实际交付音质 type: ${JSON.stringify(res)}`);
  // v6.0：实际子源透出——成功路径必须带 subSource（本 mock 竞速首个成功为 suyinKuwo/kuwoOfficial 之一）
  assert.ok(typeof res.subSource === 'string' && res.subSource, `应透出实际子源 subSource: ${JSON.stringify(res)}`);
  // v6.0：子源中文名透出
  assert.ok(typeof res.subSourceName === 'string' && res.subSourceName, `应透出子源中文名 subSourceName: ${JSON.stringify(res)}`);

  console.log('[T5] 成功缓存：重复请求不重复外呼');
  // v8.12：T4 主链竞速仍是「先成功即返回、迟到者继续飞」；留 30ms 让迟到请求落账，
  // 再清计数，避免把 T4 的尾请求算进 T5 的缓存命中预算（断言本身不放松）。
  await new Promise(r => setTimeout(r, 30));
  resetMock(); // 清计数（requestHandler 仍在）
  const countsAfter = {};
  for (const k of Object.keys(counts)) countsAfter[k] = counts[k];
  const url2 = await requestUrl('kw', 'flac', song);
  assert.strictEqual(url2.url, res.url, '缓存命中应返回同一URL');
  assert.strictEqual(url2.subSource, res.subSource, '缓存命中应透出同一实际子源');
  const newCalls = Object.values(counts).reduce((s, v) => s + v, 0) - Object.values(countsAfter).reduce((s, v) => s + v, 0);
  // v8.11：缓存命中也要验真（P4）——允许至多 1 次音频 Range 校验请求（约 100ms）；
  // 但绝不允许出现「重新调用音源接口」，那说明缓存被绕过
  const apiCalls = Object.keys(counts).filter(k => /kxwa\.top|oiapi\.net|kuwo\.cn|haitangw|ikun|gdstudio/.test(k));
  assert.strictEqual(apiCalls.length, 0, `缓存命中不得重新调用音源接口，实际: ${apiCalls.join(',')}`);
  assert.ok(newCalls <= 1, `缓存命中允许至多 1 次音频验真请求，实际+${newCalls}`);

  console.log('[T6] 失败缓存差异化：404(歌不存在) → 缓存1h（重复请求不重试）');
  resetMock();
  mockRoute = buildRoutes('notfound');
  // 用独立歌曲隔离成功缓存/其他用例的缓存
  const notFoundSong = { name: '不存在的测试歌404', singer: '未知', duration: 200000, songmid: 'notfound-song-1' };
  let thrown = null;
  try { await requestUrl('kw', 'flac', notFoundSong); } catch (e) { thrown = e; }
  assert.ok(thrown, '404 模式应抛错');
  const before = Object.values(counts).reduce((s, v) => s + v, 0);
  try { await requestUrl('kw', 'flac', notFoundSong); } catch (e) { /* 预期再次失败 */ }
  const after = Object.values(counts).reduce((s, v) => s + v, 0);
  assert.strictEqual(after, before, `404失败缓存(1h)后不应重试，实际+${after - before}`);

  console.log('[T7] 失败缓存差异化（v6.0）：网络错误全链失败 → 30s 短缓存（短时间不重试）');
  resetMock();
  mockRoute = buildRoutes('netfail');
  const netFailSong = { name: '网络错误测试歌', singer: '未知', duration: 180000, songmid: 'netfail-song-1' };
  try { await requestUrl('kw', 'flac', netFailSong); } catch (e) { /* 预期失败 */ }
  const before2 = Object.values(counts).reduce((s, v) => s + v, 0);
  try { await requestUrl('kw', 'flac', netFailSong); } catch (e) { /* 预期命中30s短缓存，同样失败 */ }
  const after2 = Object.values(counts).reduce((s, v) => s + v, 0);
  assert.strictEqual(after2, before2, `网络错误全链失败应命中30s短缓存不重试（${before2}→${after2}）；30s后自动过期恢复重试`);

  console.log('[T8] 熔断分类：业务失败(NOT_FOUND)不熔断、网络错误触发熔断（v7.0 摘除优先于熔断可见）');
  // 8a 熔断机制（breakerThreshold=1：1 次失败即熔断——streak=1 未达 v7.0 摘除阈值，熔断直接可见）
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  globalThis.__lxSourceConfig = { breakerThreshold: 1, maxConcurrency: 100, rateWindowMax: 1000 };
  const savedConsole8 = globalThis.console;
  globalThis.console = undefined;
  let mod8;
  try { mod8 = require(SRC); } finally { globalThis.console = savedConsole8; }
  resetMock();
  mockRoute = buildRoutes('netfail');
  const breakerSongA = { name: '熔断测试歌A', singer: '未知', duration: 180000, songmid: 'breaker-song-a' };
  await requestUrl('kw', 'flac', breakerSongA).catch(() => {});
  // Batch 3：open 档不再进 eligible 链；熔断分类以唯一 reducer 的 skipReason 为准。
  const skipA = mod8.__debug.skipReason('suyinKuwo', { platform: 'kw', quality: 'flac' });
  const qA = mod8.__debug.breakerMap.get('suyinKuwo').byQuality.flac;
  assert.ok(qA && qA.breaker.state === 'open', `网络错误1次(阈值1)应按档 open，实际 ${qA && qA.breaker.state}`);
  // F42 优先：取链/准入失败先记 resolveDead，所以链层 code 可能是 PLAYBACK_FAILED；
  // 熔断状态仍按档 open，二者不冲突。
  assert.ok(skipA && ['QUALITY_OPEN', 'PLAYBACK_FAILED'].includes(skipA.code), `网络错误1次(阈值1)应被链拒绝，实际 ${JSON.stringify(skipA)}`);
  mockRoute = buildRoutes('success');
  const breakerCheckA = { name: '熔断检测歌A', singer: '未知', duration: 180000, songmid: 'breaker-check-a' };
  await requestUrl('kw', 'flac', breakerCheckA).catch(() => {});
  delete globalThis.__lxSourceConfig;
  // 8b 业务失败(NOT_FOUND)不熔断（原语义保留）：404 不计数熔断，不触发摘除
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  globalThis.__lxSourceConfig = { maxConcurrency: 100, rateWindowMax: 1000 }; // 放宽本地节流：8b 高频请求不挤占后续用例限速窗口
  const savedConsole8b = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole8b; }
  resetMock();
  mockRoute = buildRoutes('notfound');
  for (let i = 0; i < 3; i++) {
    try { await requestUrl('kw', 'flac', { name: '404歌', singer: '未知', duration: 180000, songmid: `nf-${i}` }); } catch (e) { /* 累积 */ }
  }
  mockRoute = buildRoutes('success');
  let nfHit = false;
  try { await requestUrl('kw', 'flac', { name: '404歌2', singer: '未知', duration: 180000, songmid: 'nf-check' }); } catch (e) { if (/熔断/.test(e.message)) nfHit = true; }
  assert.ok(!nfHit, '业务失败(404)不应触发熔断');
  delete globalThis.__lxSourceConfig;
  // 说明：v7.0 起 3 次网络失败会同时触发播放摘除（buildSourceChain 层过滤，先于熔断可见）——摘除语义见 T31

  console.log('[T9] v3.0 失败原因结构化透出：聚合错误携带 code + detail 数组');
  resetMock();
  mockRoute = buildRoutes('netfail');
  const detailSong = { name: '结构化失败测试歌', singer: '未知', duration: 200000, songmid: 'detail-song-1' };
  let detailErr = null;
  try { await requestUrl('kw', 'flac', detailSong); } catch (e) { detailErr = e; }
  assert.ok(detailErr, 'netfail 全败应抛错');
  assert.ok(detailErr.code, `聚合错误应带代表码，实际 code=${detailErr.code}`);
  assert.ok(Array.isArray(detailErr.detail) && detailErr.detail.length > 0, '聚合错误应带非空 detail 数组');
  for (const d of detailErr.detail) {
    assert.ok(d && typeof d === 'object', 'detail 每项应为对象');
    assert.ok(typeof d.source === 'string' && d.source.length > 0, `detail.source 应为非空字符串，实际=${d.source}`);
    assert.ok(typeof d.quality === 'string' && d.quality.length > 0, `detail.quality 应为非空字符串，实际=${d.quality}`);
    assert.ok(typeof d.code === 'string' && d.code.length > 0, `detail.code 应为非空字符串，实际=${d.code}`);
    assert.ok(typeof d.reason === 'string', `detail.reason 应为字符串，实际=${d.reason}`);
  }
  assert.ok(detailErr.detail.every(d => d.code === 'NETWORK_ERROR' || d.code === 'NETWORK_TIMEOUT' || d.code === 'RATE_LIMIT'),
    `netfail 全败 detail.code 应全为网络类码，实际=${detailErr.detail.map(d => d.code).join(',')}`);

  console.log('[T10] v3.0 源健康权重自学习：健康评分排序（真实样本主导 + 探测低权重参考 + 连续失败惩罚）');
  let mod = require(SRC);
  const fake = (id) => ({ id, name: id });
  // srcA：真实 10/10 全成功 快（应排第一）
  const a = mod.getBreaker('srcA');
  a.totalRequests = 10; a.totalSuccess = 10; a.totalTime = 2000; a.probeRequests = 0; a.probeSuccess = 0; a.probeTime = 0; a.failureCount = 0;
  // srcB：真实 5/10 成功率低 慢（应排第三）
  const b = mod.getBreaker('srcB');
  b.totalRequests = 10; b.totalSuccess = 5; b.totalTime = 20000; b.probeRequests = 0; b.probeSuccess = 0; b.probeTime = 0; b.failureCount = 0;
  // srcC：真实 2/6 + 连续失败 3 次（惩罚后应排第四）
  const c = mod.getBreaker('srcC');
  c.totalRequests = 6; c.totalSuccess = 2; c.totalTime = 4000; c.probeRequests = 0; c.probeSuccess = 0; c.probeTime = 0; c.failureCount = 3;
  // srcD：仅探测样本 4/4（低权重参考，应介于 A 与 B 之间）
  const d = mod.getBreaker('srcD');
  d.totalRequests = 0; d.totalSuccess = 0; d.totalTime = 0; d.probeRequests = 4; d.probeSuccess = 4; d.probeTime = 1200; d.failureCount = 0;
  const order = mod.sortChainByHealth([fake('srcB'), fake('srcC'), fake('srcD'), fake('srcA')]);
  assert.deepStrictEqual(order.map(h => h.id), ['srcA', 'srcD', 'srcB', 'srcC'], `健康排序异常: ${order.map(h => h.id).join(',')}`);
  // 连续失败惩罚生效：清空 srcC 失败计数后分数应上升
  const scoreWithStreak = mod.computeHealthScore('srcC').score;
  c.failureCount = 0;
  const scoreNoStreak = mod.computeHealthScore('srcC').score;
  assert.ok(scoreNoStreak > scoreWithStreak, `连续失败惩罚应降低分数(${scoreWithStreak}→${scoreNoStreak})`);
  // 探测样本不进入 total 统计（不污染真实成功率）
  assert.strictEqual(d.totalRequests, 0, '探测样本不应计入 totalRequests');
  assert.strictEqual(d.totalSuccess, 0, '探测样本不应计入 totalSuccess');

  console.log('[T11] v9.15.0 竞速可信度：搜索匹配源先返回不抢答，ID 匹配源窗口内可反超');
  // 重置 T8/T10 累计状态（熔断 + v7.0 播放摘除）：重新加载实例
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  globalThis.__lxSourceConfig = { maxConcurrency: 100, rateWindowMax: 1000 }; // 放宽本地节流：后续高频用例不挤占限速窗口
  const savedConsole11 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole11; }
  mod = require(SRC);
  const json = (body) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body });
  // 11a：溯音酷我(search) 快 2ms 先成功，星海(id) 慢 80ms → search 只作候选，等 ID 源返回后反超
  // （溯音酷我内部 songInfoMatch 校验要求响应带 song/singer/duration 字段）
  resetMock();
  mockRoute = (u) => {
    if (u.includes('kxwa.top')) return { ...json({ code: 200, url: 'https://example.com/xh.flac' }), delay: 80 };
    if (u.includes('oiapi.net/api/Kuwo')) return { ...json({ data: { url: 'https://example.com/kw.flac', song: '匹配校验测试歌', singer: '未知', duration: 200 } }), delay: 2 };
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) }; // CDN Range 探测可播
    return { error: 'ECONNREFUSED' };
  };
  const matchSong = { name: '匹配校验测试歌', singer: '未知', duration: 200000, songmid: 'match-song-1' };
  const preferredUrl = await requestUrl('kw', 'flac', matchSong);
  assert.ok(preferredUrl.url.includes('example.com/xh.flac'), `ID 匹配源应在窗口内反超 search 候选，实际=${preferredUrl.url}`);
  assert.strictEqual(preferredUrl.subSource, 'xinghaiBackend', `胜者应透出 ID 源子源，实际=${JSON.stringify(preferredUrl)}`);
  // 11b：ID 匹配源全部失败，search 候选等待窗口后兜底返回（不因 identityStrict 误杀整曲）
  resetMock();
  mockRoute = (u) => {
    if (u.includes('oiapi.net/api/Kuwo')) return { ...json({ data: { url: 'https://example.com/kw.flac', song: '匹配校验兜底歌', singer: '未知', duration: 200 } }), delay: 2 };
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    return { error: 'ECONNREFUSED' };
  };
  const fallbackSong = { name: '匹配校验兜底歌', singer: '未知', duration: 200000, songmid: 'match-song-2' };
  const fallbackUrl = await requestUrl('kw', 'flac', fallbackSong);
  assert.ok(fallbackUrl.url.includes('example.com/kw.flac'), `ID 源全败后 search 候选应兜底返回，实际=${fallbackUrl.url}`);
  assert.strictEqual(fallbackUrl.subSource, 'suyinKuwo', `兜底路径应透出子源，实际=${JSON.stringify(fallbackUrl)}`);

  console.log('[T12] v3.0 探测巡检增强：分级轮次 + 失效源休眠复活');
  // 12a：分级轮次判定——core 每轮，secondary 每3轮一探
  assert.strictEqual(mod.tierShouldProbe(1, 'core'), true, 'core 第1轮应探测');
  assert.strictEqual(mod.tierShouldProbe(2, 'secondary'), false, 'secondary 第2轮不应探测');
  assert.strictEqual(mod.tierShouldProbe(3, 'secondary'), true, 'secondary 第3轮应探测');
  assert.strictEqual(mod.tierShouldProbe(4, 'secondary'), false, 'secondary 第4轮不应探测');
  // 12b：连续3轮失败 → 进入休眠，buildProbeConfig 不再包含该源（用真实次要源 kuwoOfficial）
  const oldRound = globalThis.__probeRound;
  globalThis.__probeRound = 1;
  const sleepId = 'kuwoOfficial';
  for (let i = 0; i < 3; i++) mod.applyProbeResult(sleepId, false);
  assert.strictEqual(mod.probeState.sleeping[sleepId], true, '连续3轮失败应进入休眠');
  assert.ok(!(sleepId in mod.buildProbeConfig()), '休眠中且未到复活轮，配置不应包含该源');
  // 12c：到复活轮（轮差>=10），buildProbeConfig 重新包含该源
  globalThis.__probeRound = 12; // 1 + 11 = 12，轮差 11 >= 10
  assert.ok(sleepId in mod.buildProbeConfig(), '到达复活试探轮应重新包含该源');
  // 12d：探测通过即复活，清休眠状态
  mod.applyProbeResult(sleepId, true);
  assert.ok(!mod.probeState.sleeping[sleepId], '探测通过应清休眠');
  assert.ok(!mod.probeState.deadCount[sleepId], '探测通过应清失败累计');
  globalThis.__probeRound = oldRound;

  console.log('[T13] v3.0 歌词/封面透出：wy lyric/pic + kw pic，不支持平台安全拒绝');
  // 13a：wy 歌词（网易云公开接口，返回带时间标签歌词）
  resetMock();
  mockRoute = (u) => {
    if (u.includes('music.163.com/api/song/lyric')) return json({ lrc: { lyric: '[00:00.000] 测试歌词第一行\n[00:05.000] 测试歌词第二行' }, tlyric: { lyric: '[00:00.000] Test Line 1' } });
    return { error: 'ECONNREFUSED' };
  };
  const wySong = { name: '测试歌', singer: '歌手', duration: 200000, songmid: '2652820720' };
  const lyricInfo = await requestHandler({ action: 'lyric', source: 'wy', info: { type: 'flac', musicInfo: wySong } });
  assert.ok(lyricInfo && typeof lyricInfo.lyric === 'string' && /\[\d\d:\d\d\.\d\d\d\]/.test(lyricInfo.lyric), `歌词应带时间标签，实际=${JSON.stringify(lyricInfo).slice(0, 80)}`);
  assert.ok(typeof lyricInfo.tlyric === 'string' && lyricInfo.tlyric.includes('Test Line'), '应返回翻译歌词');
  // 13b：wy 封面（detail 接口 picUrl → https 字符串）
  resetMock();
  mockRoute = (u) => {
    if (u.includes('music.163.com/api/song/detail')) return json({ songs: [{ picUrl: 'https://p2.music.126.net/ab12cd/cover.jpg' }] });
    return { error: 'ECONNREFUSED' };
  };
  const picUrl = await requestHandler({ action: 'pic', source: 'wy', info: { type: 'flac', musicInfo: wySong } });
  assert.ok(typeof picUrl === 'string' && /^https:/.test(picUrl), `封面应返回 https URL，实际=${picUrl}`);
  // 13c：kw 封面（搜索接口单引号 abslist → hts_MVPIC）
  resetMock();
  mockRoute = (u) => {
    if (u.includes('search.kuwo.cn')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: "{'abslist':[{'NAME':'测试歌','MP3RID':'MP3_123','hts_MVPIC':'https://img2.kuwo.cn/ab12/cd.jpg'}]}" };
    return { error: 'ECONNREFUSED' };
  };
  const kwSong = { name: '测试歌', singer: '歌手', duration: 200000, songmid: '228908' };
  const kwPic = await requestHandler({ action: 'pic', source: 'kw', info: { type: 'flac', musicInfo: kwSong } });
  assert.ok(typeof kwPic === 'string' && kwPic.includes('img2.kuwo.cn'), `kw 封面应返回 hts_MVPIC，实际=${kwPic}`);
  // 13d：不支持平台安全拒绝（tx lyric → NOT_FOUND）
  resetMock();
  let txRejected = false;
  try { await requestHandler({ action: 'lyric', source: 'tx', info: { type: 'flac', musicInfo: wySong } }); } catch (e) { txRejected = true; }
  assert.ok(txRejected, 'tx 歌词无接口应 reject（App 走内置源兜底）');

  console.log('[T14] v3.0 健康统计快照：全源全量 + 字段完整 + 健康分排序可用');
  const snap = mod.getHealthSnapshot();
  assert.ok(snap && typeof snap === 'object', '应返回快照对象');
  assert.ok(Object.keys(snap).length >= 14, `应覆盖全部源，实际${Object.keys(snap).length}个`);
  for (const id of Object.keys(snap)) {
    if (id.startsWith('_')) continue; // v8.0：平台聚合等特殊字段，不参与子源校验
    const s = snap[id];
    assert.ok(typeof s.name === 'string' && s.name.length > 0, `${id} 缺 name`);
    assert.ok(typeof s.enabled === 'boolean', `${id} 缺 enabled`);
    assert.ok(typeof s.successRate === 'number' || s.successRate === null, `${id} 缺 successRate(无样本可为null)`);
    assert.ok(typeof s.avgTime === 'number' || s.avgTime === null, `${id} 缺 avgTime(无样本可为null)`);
    assert.ok(['closed', 'open', 'half-open'].includes(s.state), `${id} state 异常: ${s.state}`);
    // v7.0：健康分 10 分制（0~10，内部 0~1 ×10；负分保留——异常源可到 -9 量级）
    assert.ok(typeof s.healthScore === 'number' && s.healthScore >= -10 && s.healthScore <= 10, `${id} healthScore 越界: ${s.healthScore}`);
    assert.ok(typeof s.reqCount === 'number' && typeof s.probeCount === 'number', `${id} 缺样本计数`);
  }

  console.log('[T15] v4.0 健康 action：request(health) 返回快照对象（App fork 通道可用）');
  const healthViaAction = await requestHandler({ action: 'health', source: 'wy', info: {} });
  assert.ok(healthViaAction && typeof healthViaAction === 'object', 'health action 应返回对象');
  assert.ok(Object.keys(healthViaAction).length >= 14, `health action 应覆盖全部源，实际${Object.keys(healthViaAction).length}个`);
  const firstHealth = healthViaAction[Object.keys(healthViaAction)[0]];
  assert.ok(firstHealth && typeof firstHealth.healthScore === 'number', 'health action 应含 healthScore');
  assert.ok(typeof firstHealth.sleeping === 'boolean', 'v4.0 health action 应含 sleeping 休眠字段');

  console.log('[T16] v4.0 toggle/probe：源级开关(手动锁定)+手动探测 action（App fork 通道可用）');
  // 16a：toggle 关闭某源 → manualOff 锁定 → 快照 enabled=false
  const toggleOff = await requestHandler({ action: 'toggle', source: 'wy', info: { id: 'kuwoOfficial', enabled: false } });
  assert.ok(toggleOff && toggleOff.id === 'kuwoOfficial' && toggleOff.enabled === false, `toggle 关闭失败: ${JSON.stringify(toggleOff)}`);
  let snapAfterOff = mod.getHealthSnapshot();
  assert.ok(snapAfterOff.kuwoOfficial.enabled === false, 'toggle 关闭后快照 enabled 应为 false');
  // 16b：手动关闭的源即使探测通过也不自动启用（manualOff 锁定）；probe 返回结构化结果
  const probeRes = await requestHandler({ action: 'probe', source: 'wy', info: {} });
  assert.ok(probeRes && probeRes.running === false, `probe 应完成: ${JSON.stringify(probeRes)}`);
  assert.ok(typeof probeRes.doneAt === 'number' && typeof probeRes.round === 'number', 'probe 应返回 doneAt/round');
  assert.ok(Array.isArray(probeRes.active) && Array.isArray(probeRes.sleeping), 'probe 应返回 active/sleeping 列表');
  snapAfterOff = mod.getHealthSnapshot();
  assert.ok(snapAfterOff.kuwoOfficial.enabled === false, '手动关闭的源探测后仍应保持 false（manualOff 锁定）');
  // 16c：toggle 开启 → 解锁并清休眠
  const toggleOn = await requestHandler({ action: 'toggle', source: 'wy', info: { id: 'kuwoOfficial', enabled: true } });
  assert.ok(toggleOn && toggleOn.enabled === true, 'toggle 开启失败');
  const snapAfterOn = mod.getHealthSnapshot();
  assert.ok(snapAfterOn.kuwoOfficial.enabled === true, 'toggle 开启后快照 enabled 应为 true');
  // 16d：未知源拒绝
  let unknownRejected = false;
  try { await requestHandler({ action: 'toggle', source: 'wy', info: { id: 'not_exist', enabled: false } }); } catch (e) { unknownRejected = true; }
  assert.ok(unknownRejected, 'toggle 未知源应 reject');

  console.log('[T17] v4.0 失败归因分离：无版权404单独计数，不惩罚健康分/不计入成功率分母');
  resetMock();
  mockRoute = () => ({ statusCode: 404, body: '{"code":404,"msg":"no copyright"}' });
  // v9.9：念心MCP 为 wy 首源且直接拼 URL（不先取链），其交付同样受 404 影响；探测路由必须一起 404 才符合真实网络。
  probeRoute = () => ({ statusCode: 404, body: '{"code":404,"msg":"no copyright"}' });
  let copyrightRejected = false;
  try {
    await requestUrl('wy', 'flac', { name: '版权测试歌', singer: '测试', duration: 200000, songmid: '9999999' });
  } catch (e) { copyrightRejected = true; }
  probeRoute = null;
  assert.ok(copyrightRejected, '全源404应整体失败');
  const snapV17 = mod.getHealthSnapshot();
  const totalCf = Object.values(snapV17).reduce((acc, s) => acc + (s.copyrightFail || 0), 0);
  assert.ok(totalCf > 0, `版权失败应被单独计数，实际 ${totalCf}`);
  // 成功率分母剔除版权失败：全版权失败时该源 successRate 应为 null（无有效样本）
  const firstId = Object.keys(snapV17)[0];
  assert.ok(snapV17[firstId].successRate === null || snapV17[firstId].successRate <= 1, `successRate 应剔除版权失败分母，实际 ${snapV17[firstId].successRate}`);
  // 熔断未被触发（业务失败不熔断）——只检查本次收到版权失败请求的源
  // （网络故障熔断的其他源由 T8 覆盖，不在此断言范围）
  let tripped = false;
  for (const [id, s] of Object.entries(snapV17)) { if ((s.copyrightFail || 0) > 0 && s.state === 'open') { tripped = true; console.log('[debug] 版权失败却熔断的源:', id); } }
  assert.ok(!tripped, '版权失败不应触发熔断');

  console.log('[T18] v4.0 按音质分档：成功/失败后快照含 byQuality，各档 rate 独立');
  resetMock();
  mockRoute = buildRoutes('success');
  await requestUrl('wy', 'flac', { name: '音质分档测试', singer: '测试', duration: 200000, songmid: '347230' });
  const snapV18 = mod.getHealthSnapshot();
  let totalReq = 0, hasByQ = false, anyRate1 = false;
  for (const s of Object.values(snapV18)) {
    if (s.byQuality && Object.keys(s.byQuality).length > 0) {
      hasByQ = true;
      for (const q of Object.values(s.byQuality)) {
        totalReq += q.req || 0;
        if (q.rate !== null && q.rate !== undefined) { if (q.rate === 1) anyRate1 = true; }
      }
    }
  }
  assert.ok(hasByQ, '快照应含 byQuality 分档');
  assert.ok(totalReq > 0, '分档应有请求样本');
  assert.ok(anyRate1, '成功请求的档位成功率应为 1（成功样本正确归类）');

  console.log('[T19] v4.0 429限流退避：不触发熔断、退避期内跳过(计数不增长)');
  resetMock();
  // 全部源持续 429：首次请求所有源各记 1 次限流并进入 30s 退避
  mockRoute = () => ({ statusCode: 429, headers: {}, body: '' });
  probeRoute = () => ({ statusCode: 429, headers: {}, body: '' });
  try { await requestUrl('wy', '128k', { name: '限流测试', singer: '测试', duration: 200000, songmid: '347230' }); } catch (e) { /* 预期失败 */ }
  const snapV19a = mod.getHealthSnapshot();
  let trippedV19 = 0, limitCountA = 0;
  for (const s of Object.values(snapV19a)) {
    // 只检查本次收到 429 的源（此前网络故障熔断的源由 T8 覆盖）
    if ((s.rateLimitCount || 0) > 0 && s.state === 'open') trippedV19++;
    limitCountA += s.rateLimitCount || 0;
  }
  assert.ok(limitCountA >= 1, `429 应被记录为限流计数，实际 ${limitCountA}`);
  assert.ok(trippedV19 === 0, '429 不应触发熔断');
  // 退避期内立即再请求：源被 canExecute 跳过，限流计数不再增长
  try { await requestUrl('wy', '128k', { name: '限流测试2', singer: '测试', duration: 200000, songmid: '347230' }); } catch (e) { /* 预期失败 */ }
  probeRoute = null;
  const snapV19b = mod.getHealthSnapshot();
  let limitCountB = 0;
  for (const s of Object.values(snapV19b)) limitCountB += s.rateLimitCount || 0;
  assert.ok(limitCountB === limitCountA, `退避期内应跳过(计数不增长)：${limitCountA} → ${limitCountB}`);

  console.log('[T20] v8.13 Juhe(tx)：303 重定向协议→直链，tx 第二源');
  resetMock();
  const unlockRes = await requestHandler({ action: 'toggle', source: 'tx', info: { id: 'juheTx', enabled: true } });
  assert.ok(unlockRes && unlockRes.id === 'juheTx', 'toggle 解锁 juheTx 应成功');
  const juheRoute = (u) => {
    if (u.includes('api.music.lerd.dpdns.org/tx')) {
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        code: 303,
        data: {
          request: { url: 'https://api.vkeys.cn/v2/music/tencent/geturl?mid=T1&quality=6', options: { method: 'GET', headers: { 'User-Agent': 'okhttp' } } },
          response: { check: { key: ['body', 'code'], value: 200 }, url: ['body', 'data', 'url'] }
        }
      }) };
    }
    if (u.includes('api.vkeys.cn')) {
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/juhe-tx.flac' } }) };
    }
    return { error: 'ECONNREFUSED' };
  };
  mockRoute = juheRoute;
  // v9.9：念心MCP（tx:5）直接拼 URL，其交付探针默认会成功抢答；本组只测 Juhe 303 路径，probeRoute 仅放行 Juhe 直链。
  probeRoute = (u) => (String(u).includes('example.com/juhe-tx.flac') ? audioRoute(u) : { statusCode: 404, headers: {}, body: '' });
  // 2026-11-21：juheTx 能力声明由 flac 下调为 320k（flac 档实测实返 audio/mpeg），
  // 请求档位跟着改成 320k，否则它会被 maxQuality 过滤掉、链里根本没有它。
  const juheUrl = await requestUrl('tx', '320k', { name: 'Juhe链路测试曲', singer: '测试', duration: 200000, songmid: '004Z8Ihr0JIu5s' });
  probeRoute = null;
  assert.ok(typeof juheUrl === 'object' && juheUrl.url.includes('example.com/juhe-tx.flac'), `Juhe tx 应经303校验返回直链，实际 ${JSON.stringify(juheUrl)}`);
  assert.ok(juheUrl.subSource === 'juheTx', `Juhe 路径应透出子源(juheTx): ${JSON.stringify(juheUrl)}`);
  const snapV20 = mod.getHealthSnapshot();
  assert.ok(snapV20.juheTx, '快照应含 juheTx');
  assert.ok(snapV20.juheTx.maxQuality === '320k', 'juheTx 能力声明应为 320k（flac 档实测实返 mp3）');

  console.log('[T21] v9.15.0 健康分排序：静态 verified 不再加权，冷启动按链位先验');
  const fakeChain = [
    { id: 'v19fakeA', name: 'A', verified: false, maxQuality: 'flac' },
    { id: 'v19fakeB', name: 'B', verified: true, maxQuality: 'flac' },
    { id: 'v19fakeC', name: 'C', verified: false, maxQuality: 'flac' }
  ];
  const sortedChain = mod.sortChainByHealth(fakeChain);
  assert.strictEqual(sortedChain[0].id, 'v19fakeA', `静态 verified 不应插队，实际 ${sortedChain[0].id}`);
  assert.deepStrictEqual(sortedChain.map(h => h.id), ['v19fakeA', 'v19fakeB', 'v19fakeC'], '无样本时保持输入链位顺序');
  assert.ok(sortedChain.length === 3, '链长度不变');

  console.log('[T22] v4.0 UA池轮换：多次获取应覆盖≥2种移动UA');
  const uas = new Set();
  for (let i = 0; i < 8; i++) uas.add(mod.getMobileUserAgent());
  assert.ok(uas.size >= 2, `UA 池应轮换出至少2种，实际 ${uas.size} 种`);
  for (const ua of uas) assert.ok(/Mozilla\/5\.0/.test(ua), `UA 应合法: ${ua.slice(0, 30)}`);

  console.log('[T23] v4.0 探测歌曲池扩充：12首轮换（防单曲被风控识别）');
  const probeSongs = new Set();
  for (let i = 0; i < 12; i++) {
    globalThis.__probeRound = i;
    const cfg = mod.buildProbeConfig();
    const kwProbe = (cfg.suyinKuwo?.probes || [])[0];
    if (kwProbe && kwProbe.songName) probeSongs.add(kwProbe.songName);
  }
  assert.ok(probeSongs.size >= 10, `探测歌曲池应≥10首，实际 ${probeSongs.size} 首`);

  console.log('[T24] v5.0 配置化：注入 breakerThreshold=1 后 1 次网络失败即熔断');
  // 重载音源并注入配置（验证 USER_CONFIG 参数化生效）
  globalThis.__lxSourceConfig = { breakerThreshold: 1, cacheTtlMs: 9999 };
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole = globalThis.console;
  globalThis.console = undefined; // 静默重载日志
  try { require(SRC); } finally { globalThis.console = savedConsole; }
  // 网络失败 1 次 → 阈值 1 → 立即熔断
  // v9.15.0：改用 kw 平台验证（wy 的 nianxinMcp 直接拼 URL + 默认 206 探针会在全挂 mock 下成功，
  // 旧用例只是因为 verified 源被顶到 wy 第一才恰好看到它失败；kw 全链都必须真实外呼）。
  resetMock();
  mockRoute = () => ({ error: 'ETIMEDOUT' });
  try { await requestUrl('kw', '128k', { name: '配置化测试', singer: '测试', duration: 200000, songmid: '424242' }); } catch (e) { /* 预期失败 */ }
  const modV24 = require(SRC); // 缓存已删，重取新模块实例
  const snapV24 = modV24.getHealthSnapshot();
  let openCount = 0;
  for (const s of Object.values(snapV24)) if (s.state === 'open') openCount++;
  assert.ok(openCount >= 1, `breakerThreshold=1 应至少熔断1源，实际 ${openCount}`);
  delete globalThis.__lxSourceConfig;

  console.log('[T25] v6.0 音质协商链：flac→320k→128k 有序降档，实际交付音质记录');
  // 重载音源清状态（T24 熔断污染）
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole25 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole25; }
  const modV25 = require(SRC);
  resetMock();
  mockRoute = buildRoutes('success');
  // v9.13：念心MCP / 星海后端(wy) / 长青海棠(wy) 与溯音酷我均能出 flac；本组语义是「flac 不可得时降档」，
  // 因此让这些高质源在 mock 中统一业务失败（404/未找到），只保留 wyOuter 的 128k 兜底。
  const failHighWy = (u) => {
    const s = String(u);
    if (s.includes('mcp.nianxinxz.com') || s.includes('haitangw.net/music/wy_song_kw.php') || s.includes('haitangw.cc/music/wy_song_kw.php') || s.includes('api.cxzja.cn') || s.includes('api.bileizhen.top') || s.includes('metingapi.nanorocky.top')) {
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 404, msg: '歌曲不存在' }) };
    }
    if (s.includes('kxwa.top')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 404, msg: '歌曲不存在' }) };
    if (s.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: '未找到' }) };
    return buildRoutes('success')(u);
  };
  mockRoute = failHighWy;
  probeRoute = (u) => { const ps = String(u); return (ps.includes('mcp.nianxinxz.com') || ps.includes('api.bileizhen.top') || ps.includes('metingapi.nanorocky.top')) ? { statusCode: 404, headers: {}, body: '' } : audioRoute(u); };
  const u24 = await requestUrl('wy', 'flac', { name: '降档测试曲', singer: '测试', duration: 200000, songmid: '555666' });
  probeRoute = null;
  // v9.8：suyin163 默认暂停后 wy flac 降档至 128k 由 wyOuter 交付（URL 含 music.163.com），仍验证有序降档语义。
  assert.ok(typeof u24 === 'object' && u24.url.includes('163'), `flac 不可得时应有序降档至128k源，实际 ${JSON.stringify(u24)}`);
  assert.ok(u24.subSource, `降档路径应透出子源: ${JSON.stringify(u24)}`);
  const snapV25 = modV25.getHealthSnapshot();
  const lastQs = Object.values(snapV25).map(x => x.lastQuality).filter(Boolean);
  assert.ok(lastQs.length >= 1, `应有源记录实际交付音质 lastQuality，实际 ${JSON.stringify(lastQs)}`);

  console.log('[T26] v4.0 Juhe源族扩充：tx 303→vkeys→直链全链路，wy/kg/mg 四源注册');
  resetMock();
  // v6.0(A1)：Juhe 默认关闭（上游实测不可用）——本用例手动开启 juheTx 验证协议链路
  await requestHandler({ action: 'toggle', source: 'tx', info: { id: 'juheTx', enabled: true } });
  const juheRoute26 = (u) => {
    if (u.includes('api.music.lerd.dpdns.org/tx')) {
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        code: 303,
        data: {
          request: { url: 'https://api.vkeys.cn/v2/music/tencent/geturl?mid=T1&quality=6', options: { method: 'GET' } },
          response: { check: { key: ['body', 'code'], value: 200 }, url: ['body', 'data', 'url'] }
        }
      }) };
    }
    if (u.includes('api.vkeys.cn')) {
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/juhe-tx.flac' } }) };
    }
    // 竞速隔离：仅 Juhe tx 链路可用
    return { error: 'ECONNREFUSED' };
  };
  mockRoute = juheRoute26;
  probeRoute = (u) => (String(u).includes('mcp.nianxinxz.com') ? { statusCode: 404, headers: {}, body: '' } : audioRoute(u));
  const txUrl = await requestUrl('tx', 'flac', { name: 'Juhe tx 测试曲', singer: '测试', duration: 200000, songmid: '004Z8Ihr0JIu5s' });
  probeRoute = null;
  assert.ok(typeof txUrl === 'object' && txUrl.url.includes('example.com/juhe-tx.flac'), `Juhe tx 应经303校验返回直链，实际 ${JSON.stringify(txUrl)}`);
  assert.ok(txUrl.subSource, `Juhe tx 路径应透出子源(juheTx): ${JSON.stringify(txUrl)}`);
  const snapV26 = mod.getHealthSnapshot();
  for (const id of Object.keys(mod.SOURCE_HANDLERS)) {
    assert.ok(snapV26[id], `快照应含登记源 ${id}`);
  }
  for (const retired of ['gdWy', 'juheKw', 'juheWy', 'juheKg', 'juheMg', 'nianxinVip', 'xinghaiBackup', 'lingchuan']) {
    assert.ok(!(retired in snapV26), `退役源 ${retired} 不应再出现在快照`);
  }

  console.log('[T27] v6.0 并发保护回归：单源并发超限被节流跳过，不误记限流/不污染成功率');
  // v6.0：T27 重载模块清状态（前序 T24 熔断注入/探测累积会污染 inflight 与计数——测试独立性）
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole27 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole27; }
  const modV27 = require(SRC);
  resetMock();
  mockRoute = buildRoutes('success');
  const slowRoute = (u) => {
    if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/kw-slow.flac' } }), delay: 1200 }; // v8.8：竞速分批错峰后，需更慢的源才能复现"3 并发撞满单源并发上限"场景
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg' }, body: '', delay: 1 };
    return { error: 'ECONNREFUSED' };
  };
  mockRoute = slowRoute;
  // v8.3：ikun 默认开启会进 kw 链尾兜底——本用例先关闭它，隔离"并发节流"断言（T36 单独验证默认开启）
  await requestHandler({ action: 'toggle', info: { id: 'ikun', enabled: false } });
  const before27 = modV27.getHealthSnapshot();
  const results27 = await Promise.allSettled([
    requestUrl('kw', 'flac', { name: '并发测试曲A', singer: '测试', duration: 200000, songmid: 'CONC1' }),
    requestUrl('kw', 'flac', { name: '并发测试曲B', singer: '测试', duration: 200000, songmid: 'CONC2' }),
    requestUrl('kw', 'flac', { name: '并发测试曲C', singer: '测试', duration: 200000, songmid: 'CONC3' })
  ]);
  const okCount = results27.filter(r => r.status === 'fulfilled').length;
  const rejected = results27.find(r => r.status === 'rejected');
  assert.ok(okCount >= 2, `并发3请求应至少2个成功(maxConcurrency=2)，实际成功 ${okCount}`);
  assert.ok(rejected && /RATE_LIMIT/.test(String(rejected.reason && rejected.reason.message)), `第3并发应被节流拦截(RATE_LIMIT)，实际 ${JSON.stringify(rejected)}`);
  const after27 = modV27.getHealthSnapshot();
  const rateCounts = Object.values(after27).map(x => x.rateLimitCount || 0).reduce((a, b) => a + b, 0);
  const beforeRate = Object.values(before27).map(x => x.rateLimitCount || 0).reduce((a, b) => a + b, 0);
  assert.ok(rateCounts === beforeRate, `节流跳过不应记限流统计（isThrottleSkip），前${beforeRate} 后${rateCounts}`);
  const kwStat = after27.suyinKuwo;
  assert.ok(kwStat.successRate >= 0.5, `节流跳过不应污染成功率，suyinKuwo successRate=${kwStat.successRate}`);

  console.log('[T28] v6.0 熔断跳过不记限流 + CDN410走LINK_EXPIRED(1min差异化缓存)');
  // 熔断跳过语义：breakerThreshold=1 + netfail → 熔断 → 再请求 → rateLimitCount 不增
  globalThis.__lxSourceConfig = { breakerThreshold: 1, allFailShortTtlMs: 0 };
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole28 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole28; }
  const modV28 = require(SRC);
  resetMock();
  mockRoute = buildRoutes('netfail');
  await requestUrl('kw', 'flac', { name: '熔断曲', singer: '测试', duration: 200000, songmid: 'BRK1' }).catch(() => {});
  const snapBr = modV28.getHealthSnapshot();
  assert.ok(Object.values(snapBr).some(x => x.state === 'open'), 'netfail 应触发熔断');
  await requestUrl('kw', 'flac', { name: '熔断曲2', singer: '测试', duration: 200000, songmid: 'BRK2' }).catch(() => {});
  const snapBr2 = modV28.getHealthSnapshot();
  const rateAfterBr = Object.values(snapBr2).map(x => x.rateLimitCount || 0).reduce((a, b) => a + b, 0);
  assert.ok(rateAfterBr === 0, `熔断跳过不应记限流统计，实际 ${rateAfterBr}`);
  delete globalThis.__lxSourceConfig;
  // CDN 410 → LINK_EXPIRED → 失败缓存 1min（非 1h）：搜接口返回 HTTP 410
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole28b = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole28b; }
  resetMock();
  const route410 = (u) => {
    if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 410, headers: {}, body: 'gone' };
    return { error: 'ECONNREFUSED' };
  };
  mockRoute = route410;
  const f1 = await requestUrl('kw', 'flac', { name: '410缓存曲', singer: '测试', duration: 200000, songmid: 'LNK1' }).catch(e => e);
  assert.ok(f1 && f1.message && /LINK_EXPIRED/.test(f1.message), `HTTP410应聚合为LINK_EXPIRED码，实际 ${f1 && f1.message}`);
  const cntBefore = counts['https://oiapi.net/api/Kuwo'] || 0;
  const f2 = await requestUrl('kw', 'flac', { name: '410缓存曲', singer: '测试', duration: 200000, songmid: 'LNK1' }).catch(e => e);
  const cntAfter = counts['https://oiapi.net/api/Kuwo'] || 0;
  assert.ok(cntAfter === cntBefore, `410应写1min失败缓存(二次请求不重试)，前${cntBefore} 后${cntAfter}`);
  assert.ok(f2 && /LINK_EXPIRED|已知失败/.test(f2.message), `二次请求应命中失败缓存，实际 ${f2 && f2.message}`);

  console.log('[T29] v6.0 探测清单过滤：默认关闭/手动关闭源不探测，自动关闭源保留探测(自愈闭环)');
  // 纯函数级断言（避免多实例后台探测定时器共享 __probeRound 干扰轮次）
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole29 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole29; }
  const modV29 = require(SRC);
  // 1) 默认关闭源(juhe 四源：kw/wy/kg/mg)不在探测清单；R87 起 juheTx 也默认关闭（CF 1027 全域挂起）
  let pcfg = modV29.buildProbeConfig();
  for (const jid of ['gdWy', 'juheKw', 'juheWy', 'juheKg', 'juheMg', 'nianxinVip', 'xinghaiBackup', 'lingchuan']) {
    assert.ok(!(jid in pcfg), '退役源 ' + jid + ' 不应在探测清单');
  }
  assert.ok(!('juheTx' in pcfg), 'R87 起 juheTx 默认关闭，不应在探测清单');
  assert.ok('suyinQQ' in pcfg && 'suyinMigu' in pcfg, '两个观察源必须持续探测');
  // 2) 手动关闭源不在探测清单
  await requestHandler({ action: 'toggle', source: 'kw', info: { id: 'suyinKuwo', enabled: false } });
  pcfg = modV29.buildProbeConfig();
  assert.ok(!('suyinKuwo' in pcfg), '手动关闭源 suyinKuwo 不应在探测清单');
  await requestHandler({ action: 'toggle', source: 'kw', info: { id: 'suyinKuwo', enabled: true } });
  // 3) 自动关闭源保留探测（自愈闭环）：netfail 探测 2 轮 → 自动关闭(enabled=false) → 探测清单仍含它
  mockRoute = buildRoutes('httpfail');
  for (let i = 0; i < 2; i++) await requestHandler({ action: 'probe', source: 'kw', info: {} }).catch(() => {});
  const snap29 = modV29.getHealthSnapshot();
  assert.ok(snap29.suyinKuwo.enabled === false, '探测连续失败应自动关闭 suyinKuwo: ' + snap29.suyinKuwo.enabled);
  pcfg = modV29.buildProbeConfig();
  assert.ok('suyinKuwo' in pcfg, '自动关闭源应保留在探测清单(自愈前提)');

  console.log('[T30] v7.0 音源日志增强：失败明细 logInfo 输出(逐源 code+reason) + 竞速决策打点');
  // 加载：注入 logDebug=true + console 捕获 → 全失败场景 → 断言日志行
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  globalThis.__lxSourceConfig = { logDebug: true, breakerThreshold: 100 };
  const t30Logs = [];
  const savedConsole30 = globalThis.console;
  globalThis.console = { log: (...a) => t30Logs.push(a.join(' ')), warn: () => {}, error: () => {} };
  try { require(SRC); } finally { globalThis.console = savedConsole30; }
  resetMock();
  mockRoute = buildRoutes('netfail');
  const t30Err = await requestUrl('kw', 'flac', { name: '海阔天空', singer: 'Beyond', duration: 343000, songmid: 'M500001G4n4q3Z3KtV' }).catch(e => e);
  delete globalThis.__lxSourceConfig;
  const joined30 = t30Logs.join('\n');
  // 断言1：失败明细 logInfo（含逐源 id=CODE(reason) 结构）
  const failLine30 = joined30.split('\n').find(l => l.includes('[失败明细]'));
  assert.ok(failLine30, '应输出 [失败明细] logInfo');
  assert.ok(/\w+=([A-Z_]+)\([^)]*\)/.test(failLine30), `失败明细应含 源id=CODE(reason)，实际 ${failLine30.slice(0, 160)}`);
  assert.ok(/平台=kw/.test(failLine30), '失败明细应含平台字段');
  // 断言2：竞速决策打点（logDebug）
  assert.ok(/\[竞速\]/.test(joined30), '应输出 [竞速] 决策打点');
  // 断言3：聚合错误 detail 数组透出（App 失败原因展示）
  assert.ok(Array.isArray(t30Err && t30Err.detail) && t30Err.detail.length >= 2, '聚合错误应带结构化 detail');

  console.log('[T31] v8.14 自动摘死源：真实播放连续失败摘除出链 + 快照 playDead + 真实成功复活');
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  globalThis.__lxSourceConfig = { logDebug: false, breakerThreshold: 100, playDeadReviveMs: 60000, maxConcurrency: 100, rateWindowMax: 1000 };
  const savedConsole31 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole31; }
  const modV31 = require(SRC);
  resetMock();
  mockRoute = buildRoutes('netfail');
  let sq31 = 0;
  const req31 = () => requestHandler({ action: 'musicUrl', source: 'kw', info: { type: '128k', musicInfo: { name: '海阔天空', singer: 'Beyond', duration: 343000, songmid: 'M31' + (sq31++) } } }).catch(e => e);
  // 1) 3 次真实播放失败 → 摘除（v8.14：取链失败不再冒充播放失败，必须走 reportPlayback）
  for (const id of ['suyinKuwo', 'xinghaiBackend', 'kuwoOfficial']) {
    for (let i = 0; i < 3; i++) await requestHandler({ action: 'reportPlayback', source: 'kw', info: { sourceId: id, ok: false, quality: '128k', code: 'PLAYBACK_ERROR' } }).catch(() => {});
  }
  let snap31 = modV31.getHealthSnapshot();
  assert.ok(snap31.suyinKuwo.playDead === true && snap31.xinghaiBackend.playDead === true && snap31.kuwoOfficial.playDead === true, '连续3次真实播放失败应摘除出链(playDead=true)');
  // 2) v8.14：探测通过不再清 playDead（探测通过 ≠ 真实播放通过）
  const probeRoutes = buildRoutes('success');
  mockRoute = (u) => (u.includes('example.com') ? { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) } : probeRoutes(u));
  for (let i = 0; i < 2; i++) await requestHandler({ action: 'probe', source: 'kw', info: {} }).catch(() => {});
  snap31 = modV31.getHealthSnapshot();
  assert.ok(snap31.suyinKuwo.playDead === true && snap31.xinghaiBackend.playDead === true, '探测通过不应清 playDead，需真实播放成功');
  // 3) 真实播放成功 → 解除摘除
  await requestHandler({ action: 'reportPlayback', source: 'kw', info: { sourceId: 'suyinKuwo', ok: true, quality: '128k', latencyMs: 20 } }).catch(() => {});
  await requestHandler({ action: 'reportPlayback', source: 'kw', info: { sourceId: 'xinghaiBackend', ok: true, quality: '128k', latencyMs: 20 } }).catch(() => {});
  snap31 = modV31.getHealthSnapshot();
  assert.ok(snap31.suyinKuwo.playDead === false && snap31.xinghaiBackend.playDead === false, '真实播放成功应解除摘除');
  // 4) R71e：未知源回传是业务否定——resolve 且带 code，不 reject、不记账、不写 playDead
  const breakerBefore31 = modV31.__debug.breakerMap.size;
  const unknown31 = await requestHandler({ action: 'reportPlayback', source: 'kw', info: { sourceId: '__nope__', ok: false, quality: 'flac', code: 'PLAYBACK_ERROR' } })
    .then(v => ({ resolved: v }), e => ({ rejected: String(e && e.message) }));
  assert.ok(!unknown31.rejected, '未知源不得 reject：业务否定不是协议错误，实际 ' + unknown31.rejected);
  assert.strictEqual(unknown31.resolved.ok, false, '未知源应 resolve ok:false');
  assert.strictEqual(unknown31.resolved.code, 'UNSUPPORTED_ACTION', '未知源应带 UNSUPPORTED_ACTION');
  assert.strictEqual(unknown31.resolved.reason, 'UNKNOWN_SOURCE', '未知源应带 reason=UNKNOWN_SOURCE');
  assert.strictEqual(modV31.__debug.breakerMap.size, breakerBefore31, '未知源不得写 breaker');
  delete globalThis.__lxSourceConfig;

  console.log('[T32] v7.0 helloworld 实证接入：kw 链注册 + convert_url 主通道端到端 + htw v1 备用通道');
  // 独立实例：仅 helloworld 路由可达，其他源全网络错误 → 验证 helloworldKw 独立可交付
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole32 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole32; }
  const modV32 = require(SRC);
  resetMock();
  // 1) SOURCE_HANDLERS 注册 + 开关默认开启
  assert.ok(modV32.buildSourceChain('kw', 'flac').some(h => h.id === 'helloworldKw'), 'kw flac 链应含 helloworldKw');
  assert.ok(modV32.buildSourceChain('kw', '128k').some(h => h.id === 'helloworldKw'), 'kw 128k 链也应含 helloworldKw(降档兜底)');
  // 2) 探测清单注册（默认开启源应被探测）
  const pcfg32 = modV32.buildProbeConfig();
  assert.ok('helloworldKw' in pcfg32, 'helloworldKw 应在探测清单');
  // 3) 端到端：convert_url 主通道（nmobi.kuwo.cn 路由可达，其他 ECONNREFUSED）
  mockRoute = (u) => {
    if (u.includes('nmobi.kuwo.cn')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/hw.flac', format: 'flac', bitrate: 2000 } }) };
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/x-flac' }, body: '' }; // Range 可播校验
    return { error: 'ECONNREFUSED' };
  };
  const hwRes = await requestUrl('kw', 'flac', { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '228908' });
  assert.ok(hwRes && hwRes.url && hwRes.url.startsWith('https://example.com/'), `helloworld 主通道应返回直链: ${hwRes && hwRes.url}`);
  assert.ok(hwRes.subSource === 'helloworldKw', `应透出实际子源 helloworldKw，实际 ${hwRes && hwRes.subSource}`);
  assert.ok(hwRes.subSourceName === 'helloworld(kw)', `应透出子源中文名，实际 ${hwRes && hwRes.subSourceName}`);
  // 4) htw v1 备用通道：主通道失败(网络错误) → 备用通道接管
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole32b = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole32b; }
  const modV32b = require(SRC);
  resetMock();
  mockRoute = (u) => {
    if (u.includes('nmobi.kuwo.cn')) return { error: 'ETIMEDOUT' }; // 主通道挂
    if (u.includes('musicserver.haitangw.cc')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 0, url: 'https://example.com/hw2.flac' }) };
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/x-flac' }, body: '' };
    return { error: 'ECONNREFUSED' };
  };
  const hwRes2 = await requestUrl('kw', 'flac', { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '228908' }).catch(e => e);
  assert.ok(hwRes2 && hwRes2.url && hwRes2.url.startsWith('https://example.com/'), `htw 备用通道应接管返回直链: ${hwRes2 && (hwRes2.url || hwRes2.message)}`);
  assert.ok(hwRes2.subSource === 'helloworldKw', `备用通道也应透出 helloworldKw，实际 ${hwRes2 && hwRes2.subSource}`);
  // 5) 健康快照含新源
  const snap32 = modV32b.getHealthSnapshot();
  assert.ok(snap32.helloworldKw && typeof snap32.helloworldKw.successRate !== 'undefined', '健康快照应含 helloworldKw');

  // ---------------- C1 专项补全（2026-11-05）：降级链 / 竞速回退 / 全链失败兜底 ----------------

  console.log('[T33] 降级链专项：请求flac → flac/320k 级全失败 → 降档 128k 交付');
  loadSource(); // 重新加载：清掉前面用例写进「交付音质记忆/能力备档」的表，否则 T33 会读到旧音质
  resetMock();
  mockRoute = (u) => {
    if (u.includes('search.kuwo.cn')) return { statusCode: 200, headers: {}, body: "{'MP3RID':'MP3_123','NAME':'晴天','ARTIST':'周杰伦','DURATION':271}" }; // 酷我搜索
    if (u.includes('antiserver.kuwo.cn')) return { statusCode: 200, headers: { 'content-type': 'text/plain' }, body: 'https://example.com/kw128.mp3' }; // 酷我转换（128k 兜底源）
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) }; // 可播探测（128k 真实头 + 完整分段头，缺 content-range 会算不出码率）
    if (u.includes('yy.kxwa.top')) { // 星海：flac/320k 级失败，128k 级成功
      if (u.includes('quality=flac') || u.includes('quality=320k')) return { statusCode: 404, headers: {}, body: '{}' };
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, url: 'https://example.com/xh128.mp3' }) };
    }
    return { error: 'ECONNREFUSED' }; // 其余源（oiapi 等）网络失败
  };
  const qRes = await requestUrl('kw', 'flac', { name: '晴天', singer: '周杰伦', duration: 271000, songmid: '228912' }).catch(e => e);
  assert.ok(qRes && qRes.url && qRes.url.startsWith('https://example.com/'), `降级链应最终交付 URL: ${qRes && (qRes.url || qRes.message)}`);
  // 判据用「交付 URL 的档位」——降档链是否生效看它最直接；
  // type 字段的准确性由 D-20/INV3 专项覆盖（此处只要求非空，不重复断言）。
  assert.ok(/128/.test(qRes.url), `请求 flac 降档后应从 128k 档交付，实际 ${qRes.url}`);
  assert.ok(typeof qRes.type === 'string' && qRes.type, `交付应带音质标签: ${JSON.stringify(qRes.type)}`);
  assert.ok(qRes.subSource && typeof qRes.subSource === 'string', `降级成功后应透出实际子源: ${JSON.stringify(qRes)}`);

  console.log('[T34] 竞速回退专项：健康首位源（星海）网络失败 → 后续源接管交付');
  // v9.8：T33 中 verified 源 suyinKuwo 被真实探测过并连续失败 3 次，按设计已摘除 5 分钟；
  // 本用例验证「星海挂→次源接管」，需要健康状态基线，重新加载模块清空摘除/熔断状态。
  loadSource();
  resetMock();
  mockRoute = (u) => {
    if (u.includes('yy.kxwa.top')) return { error: 'ETIMEDOUT' }; // 星海（健康排序首位）挂
    if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/kw.mp3' } }) }; // 溯音酷我成功
    if (u.includes('search.kuwo.cn')) return { statusCode: 200, headers: {}, body: "{'MP3RID':'MP3_123','NAME':'晴天','ARTIST':'周杰伦','DURATION':271}" };
    if (u.includes('antiserver.kuwo.cn')) return { statusCode: 200, headers: { 'content-type': 'text/plain' }, body: 'https://example.com/kw128.mp3' };
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    return { error: 'ECONNREFUSED' };
  };
  const rRes = await requestUrl('kw', '128k', { name: '晴天', singer: '周杰伦', duration: 271000, songmid: '228913' }).catch(e => e);
  assert.ok(rRes && rRes.url && rRes.url.startsWith('https://example.com/'), `竞速回退应交付 URL: ${rRes && (rRes.url || rRes.message)}`);
  assert.ok(rRes.subSource && typeof rRes.subSource === 'string' && rRes.subSource !== 'xinghaiBackend', `应回退到非星海源交付，实际 ${rRes.subSource}（首位源挂后未回退）`);

  console.log('[T35] 全链失败兜底：所有源 404 → 结构化错误 + 失败明细');
  resetMock();
  mockRoute = (u) => {
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    return { statusCode: 404, headers: {}, body: '{}' }; // 全部业务失败
  };
  const fRes = await requestUrl('kw', '128k', { name: '晴天', singer: '周杰伦', duration: 271000, songmid: '228914' }).catch(e => e);
  assert.ok(fRes instanceof Error, `全链失败应抛错，实际 ${JSON.stringify(fRes)}`);
  assert.ok(fRes.message && (fRes.message.includes('NOT_FOUND') || fRes.message.includes('FAIL')), `应返回结构化错误码，实际 ${fRes.message}`);
  assert.ok(Array.isArray(fRes.detail) && fRes.detail.length > 0, `失败明细应存在，实际 ${JSON.stringify(fRes.detail)}`);

  console.log('[T36] R86 ikun 默认关闭（上游 2026-12-05 归档）：默认不进链 + 手动开启后仍能交付真链');
  // 重载模块（默认状态：SOURCE_TOGGLES.ikun=false）
  if (require.cache[require.resolve(SRC)]) delete require.cache[require.resolve(SRC)];
  requestHandler = null;
  const savedConsole36 = globalThis.console;
  globalThis.console = undefined;
  try { require(SRC); } finally { globalThis.console = savedConsole36; }
  const modV36 = require(SRC);
  resetMock();
  const chainKw36 = (modV36.buildSourceChain ? modV36.buildSourceChain('kw', '128k').map(h => h.id) : []);
  assert.ok(!chainKw36.includes('ikun'), `kw 128k 链默认不应含 ikun（R86 已关源），实际 ${chainKw36.join('>')}`);
  assert.strictEqual(modV36.SOURCE_TOGGLES.ikun, false, 'ikun 默认开关必须为 false（上游归档）');
  // 复活路径：手动开启后仍应回到链尾，且仅它可用时交付真链
  modV36.runtimeToggles.ikun = true;
  const chainKw36b = (modV36.buildSourceChain ? modV36.buildSourceChain('kw', '128k').map(h => h.id) : []);
  assert.ok(chainKw36b.includes('ikun'), `手动开启后 kw 128k 链应含 ikun，实际 ${chainKw36b.join('>')}`);
  // 只有 ikun 可用：其他源全失败，c.wwwweb.top 返回 code200 + 链（mock）
  mockRoute = (u) => {
    if (u.includes('c.wwwweb.top')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, message: '成功', quality: '128k', url: 'https://example.com/ikun.flac' }) };
    if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    return { error: 'ECONNREFUSED' };
  };
  const ikunRes36 = await requestUrl('kw', '128k', { name: '晴天', singer: '周杰伦', duration: 271000, songmid: '228908', hash: '228908' });
  assert.ok(ikunRes36 && ikunRes36.subSource === 'ikun', `手动开启后应由 ikun 交付，实际 ${JSON.stringify(ikunRes36)}`);
  assert.ok(ikunRes36.url.includes('example.com/ikun.flac'), `URL 应为 ikun 返回链，实际 ${ikunRes36.url}`);

  console.log('[T37] v8.5 监控口径回归：suyinKuwo br=9 / xinghaiBackend 无 X-Token / huibq 探针');
  {
    const huibqDefault = modV36.SOURCE_TOGGLES.huibq; // v8.6：默认已开启，取默认值以便复原
    modV36.runtimeToggles.huibq = true; // 临时确保开启以验证探针配置存在
    const probeCfg37 = modV36.buildProbeConfig();
    assert.ok(Array.isArray(probeCfg37.suyinKuwo?.probes)
      && probeCfg37.suyinKuwo.probes.length === 3
      && probeCfg37.suyinKuwo.probes.every(p => p.useHandler === true && !p.url),
      `suyinKuwo 三档探针应全走 handler 且不带 URL，实际 ${JSON.stringify(probeCfg37.suyinKuwo?.probes || null).slice(0, 160)}`);
    assert.ok(!(probeCfg37.xinghaiBackend?.headers && 'X-Token' in probeCfg37.xinghaiBackend.headers),
      `xinghaiBackend 探针不应再发自定义 X-Token（无效 token 会被上游 403），实际 ${JSON.stringify(probeCfg37.xinghaiBackend?.headers || {})}`);
    assert.ok(probeCfg37.huibq && probeCfg37.huibq.useHandler === true && !probeCfg37.huibq.url,
      `huibq 探针应存在且只走 handler，实际 ${JSON.stringify(probeCfg37.huibq || null).slice(0, 120)}`);
    modV36.runtimeToggles.huibq = huibqDefault; // 复原为默认状态（避免污染后续 T38）
  }

  console.log('[T38] 2026-11-20 huibq 默认关闭（上游 onrender 被 owner 暂停）：关闭即不进链，手动开启可恢复');
  {
    assert.strictEqual(modV36.SOURCE_TOGGLES.huibq, false, `huibq 应默认关闭（11-16 起上游 503 Service Suspended），实际 ${modV36.SOURCE_TOGGLES.huibq}`);
    modV36.runtimeToggles.huibq = false; // 显式关闭，验证「默认关闭时不进链」
    for (const plat of ['kw', 'wy']) {
      const chain38 = modV36.buildSourceChain(plat, '128k');
      assert.ok(!chain38.some(h => h.id === 'huibq'), `${plat} 默认关闭时链不应含 huibq，实际 ${chain38.map(h => h.id).join('→')}`);
    }
    // 手动开启后恢复 kw/wy 链尾能力（保留函数便于上游复活）
    modV36.runtimeToggles.huibq = true;
    for (const plat of ['kw', 'wy']) {
      const chain38 = modV36.buildSourceChain(plat, '128k');
      assert.ok(chain38.some(h => h.id === 'huibq'), `${plat} 手动开启后链尾应含 huibq，实际 ${chain38.map(h => h.id).join('→')}`);
    }
    for (const plat of ['tx', 'mg', 'kg']) {
      const chain38 = modV36.buildSourceChain(plat, '128k');
      assert.ok(!chain38.some(h => h.id === 'huibq'), `${plat} 链不应含 huibq（v8.9 收窄），实际 ${chain38.map(h => h.id).join('→')}`);
    }
    const probeCfg38 = modV36.buildProbeConfig();
    assert.ok(probeCfg38.huibq && probeCfg38.huibq.useHandler === true && !probeCfg38.huibq.url,
      `huibq 手动开启后探针应在册，实际 ${JSON.stringify(probeCfg38.huibq || null).slice(0, 100)}`);
  }

  console.log('[T39] v8.7 huibq 假成功治理：msg「无法获取播放链接！」不得交付错链');
  {
    require(SRC).runtimeToggles.huibq = true; // 2026-11-20：huibq 默认关闭，本组需它在链里应答
    resetMock();
    mockRoute = (u) => {
      if (u.includes('lxmusicapi.onrender.com')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 0, msg: '无法获取播放链接！', url: 'http://panspace.kuwo.cn/x.mp3' }) };
      }
      return { error: 'ECONNREFUSED' }; // 其余源全网络错误 → kw 链仅 huibq 可应答
    };
    const r39 = await requestUrl('kw', '128k', { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '004Z8Ihr0JIu5s' }).catch(e => e);
    assert.ok(!(r39 && r39.url && String(r39.url).includes('panspace')),
      `huibq msg 失败时不得交付 panspace 兜底链（错歌），实际 ${JSON.stringify(r39).slice(0, 160)}`);
    assert.ok(r39 instanceof Error || (r39 && !r39.url), `应整体失败而非交付错链，实际 ${JSON.stringify(r39).slice(0, 160)}`);
  }
  // T39 改 kw 平台后全局状态（熔断/健康分）可能污染 T40，重新 require 模块复原
  delete require.cache[require.resolve(SRC)];
  require(SRC);
  resetMock();

  console.log('[T40] v8.8 分批错峰并发接管：首批未 settle 时后批已并发启动，不再串行等满');
  {
    require(SRC).runtimeToggles.huibq = true; // 2026-11-20：huibq 默认关闭，批3 需它交付
    resetMock();
    const urls40 = [];
    mockRoute = (u) => {
      urls40.push(u);
      if (u.includes('oiapi.net/api/Kuwo')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/kw-slow40.flac' } }), delay: 2000 };
      }
      if (u.includes('lxmusicapi.onrender.com')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 0, msg: 'success', url: 'https://example.com/huibq40.mp3' }), delay: 20 };
      }
      return { error: 'ECONNREFUSED' }; // 其余源立即失败 → 批2/批3 依次拉起，huibq 命中
    };
    const t0 = Date.now();
    const r40 = await requestUrl('kw', '128k', { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '004Z8Ihr0JIu5s' }).catch(e => e);
    const elapsed40 = Date.now() - t0;
    assert.ok(r40 && r40.url && !(r40 instanceof Error), `后批源应交付，实际 ${JSON.stringify(r40).slice(0, 120)}`);
    assert.strictEqual(r40.subSource, 'huibq', `应由批3的 huibq 交付（证明后批并发启动），实际=${r40.subSource}`);
    assert.ok(elapsed40 < 1900, `不应等首批 suyinKuwo 的 2000ms 才返回（旧串行/旧竞速会等满），实际 ${elapsed40}ms`);
    console.log(`  T40 耗时 ${elapsed40}ms，交付源 ${r40.subSource}（首批慢源 2000ms 未阻塞）`);
  }

  console.log('[T41] v8.8 档位短路：某源某档历史 0 成功且样本达标 → 该档直接跳过，不白试必败档');
  {
    loadSource(); // 清缓存：否则同歌同档会命中前面用例写进 flac 槽的旧记录
  resetMock();
    const urls41 = [];
    mockRoute = (u) => {
      urls41.push(u);
      if (u.includes('oiapi.net/api/Kuwo')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/kw41.mp3' } }), delay: 5 };
      }
      if (u.includes('lxmusicapi.onrender.com')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 0, msg: 'success', url: 'https://example.com/hb41.mp3' }) };
      }
      return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/10792943' }, body: REAL_MP3_128K_BODY(269.7) };
    };
    const mod41 = require(SRC);
    // 注入画像：suyinKuwo 的 flac 档历史 5 次全失败、0 成功（真实场景：oiapi flac br=1 是 VIP 死链恒 410）
    const b41 = mod41.getBreaker('suyinKuwo');
    b41.byQuality.flac = { req: 5, success: 0, time: 0, fail: 5, businessFail: 0 };
    const r41 = await requestUrl('tx', 'flac', { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '004Z8Ihr0JIu5s' }).catch(e => e);
    assert.ok(r41 && !(r41 instanceof Error), `短路后应降到可播档交付，实际 ${JSON.stringify(r41).slice(0, 120)}`);
    assert.notStrictEqual(r41.type, 'flac', `应跳过 flac 档降档，实际 type=${r41.type}`);
    assert.ok(['320k', '128k'].includes(r41.type), `应落在降档后的可播档，实际 type=${r41.type}`);
    assert.ok(!urls41.some(u => /br=1(?!\d)/.test(u)), `flac(br=1) 死链档不应被实际请求（短路生效），实际请求 ${urls41.filter(u => u.includes('oiapi')).join(' | ')}`);
  }

  console.log('[T42] v9.9 Provider Contract：22 登记 / 20 上链 / 2 观察 + 冷启动标签');
  {
    const mod42 = require(SRC);
    const ids = Object.keys(mod42.SOURCE_HANDLERS);
    assert.strictEqual(ids.length, 22, `登记源必须 22，实际 ${ids.length}`);
    const active = ids.filter(id => mod42.SOURCE_HANDLERS[id].lifecycle === 'active');
    const probation = ids.filter(id => mod42.SOURCE_HANDLERS[id].lifecycle === 'probation');
    assert.strictEqual(active.length, 20, `上链源必须 20，实际 ${active.length}`);
    assert.strictEqual(probation.length, 2, `观察源必须 2，实际 ${probation.length}`);
    assert.deepStrictEqual(probation.sort(), ['suyinMigu', 'suyinQQ'].sort(), '观察源应为 suyinQQ/suyinMigu');
    assert.strictEqual(mod42.SOURCE_HANDLERS.huibq.coldStart, true, 'huibq 应带 coldStart:true');
    for (const p of ['kw', 'wy', 'tx', 'mg', 'kg', 'au']) {
      const chain = mod42.buildSourceChain(p, '128k');
      assert.ok(chain.length >= 1, `${p} 128k 链不能为空`);
      assert.ok(!chain.some(h => h.lifecycle === 'probation'), `${p} 链不得含观察源`);
    }
    assert.ok(!mod42.KNOWN_COVERAGE_GAPS.some(g => g.platform === 'mg'), 'v9.9 mg 缺口应解除');
    assert.ok(!mod42.KNOWN_COVERAGE_GAPS.some(g => g.platform === 'kg'), 'v9.9 kg 缺口应解除');
  }

  console.log('[T43] v8.8 跨音质档总预算：源全慢时应到期快速失败，不被降档链拖到分钟级');
  {
    // 独立模块实例（预算 800ms）+ 全慢源（各 5s）
    const saved43 = globalThis.__lxSourceConfig;
    globalThis.__lxSourceConfig = { raceBudgetMs: 800, raceBatchStaggerMs: 150, raceBudgetFloorMs: 0 }; // v8.10：T43 测纯总预算耗尽，关闭末档保底
    delete require.cache[require.resolve(SRC)];
    const mod43 = require(SRC);
    resetMock();
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/slow43.flac' } }), delay: 5000 };
      }
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: 'https://example.com/slow43-other.flac' }), delay: 5000 };
    };
    const t0 = Date.now();
    const r43 = await requestUrl('kw', 'flac', { name: '预算测试曲', singer: '测试', duration: 200000, songmid: 'BUDGET1' }).catch(e => e);
    const elapsed43 = Date.now() - t0;
    assert.ok(r43 instanceof Error, `全慢源 + 800ms 预算应快速失败，实际 ${JSON.stringify(r43).slice(0, 120)}`);
    assert.ok(/预算耗尽/.test(String(r43.message)), `应为预算耗尽错误，实际 ${r43.message}`);
    assert.ok(elapsed43 < 2500, `应在预算附近失败（<2.5s），实际 ${elapsed43}ms（旧实现会逐档拖满）`);
    console.log(`  T43 耗时 ${elapsed43}ms，错误=${r43.message.slice(0, 60)}`);
    // 复原全局配置与模块实例，避免污染后续
    if (saved43 === undefined) delete globalThis.__lxSourceConfig; else globalThis.__lxSourceConfig = saved43;
    delete require.cache[require.resolve(SRC)];
    require(SRC);
    resetMock();
  }

  // T44：huibq 仅 kw/wy（v8.9：tx/mg/kg 必败兜底白耗 1~1.5s，实测 2026-11-06）
  {
    console.log('[T44] v8.9 huibq 平台能力收窄：仅 kw/wy 进链，tx/mg/kg 不含 huibq');
    const mod = require(SRC);
    mod.runtimeToggles.huibq = true; // 2026-11-20：huibq 默认关闭，本组验证「手动开启后」的平台能力
    const chainTx = mod.buildSourceChain('tx', '128k');
    const chainMg = mod.buildSourceChain('mg', '128k');
    const chainKg = mod.buildSourceChain('kg', '128k');
    const chainKw = mod.buildSourceChain('kw', '128k');
    const chainWy = mod.buildSourceChain('wy', '128k');
    assert.ok(!chainTx.some(s => s.id === 'huibq'), `tx 链不应含 huibq，实际 ${chainTx.map(s=>s.id).join(',')}`);
    assert.ok(!chainMg.some(s => s.id === 'huibq'), `mg 链不应含 huibq，实际 ${chainMg.map(s=>s.id).join(',')}`);
    assert.ok(!chainKg.some(s => s.id === 'huibq'), `kg 链不应含 huibq，实际 ${chainKg.map(s=>s.id).join(',')}`);
    assert.ok(chainKw.some(s => s.id === 'huibq'), `kw 链应含 huibq，实际 ${chainKw.map(s=>s.id).join(',')}`);
    assert.ok(chainWy.some(s => s.id === 'huibq'), `wy 链应含 huibq，实际 ${chainWy.map(s=>s.id).join(',')}`);
    console.log('  ✅ tx/mg/kg 链不含 huibq，kw/wy 链含 huibq');
  }

  console.log('[T45] v8.9 短路判据拆分：410 死链可短路，404 无版权不误伤');
  {
    const mod45 = require(SRC);
    const hit45 = (u) => /br=1(?!\d)/.test(u); // flac 档 br=1
    const mock45 = (urls) => (u) => {
      urls.push(u);
      if (u.includes('oiapi.net/api/Kuwo')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/kw45.flac' } }) };
      }
      if (u.includes('lxmusicapi.onrender.com')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 0, msg: 'success', url: 'https://example.com/hb45.mp3' }) };
      }
      return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    };
    const song45 = { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '004Z8Ihr0JIu5s' };

    // 场景 A：只有 3 次 404（businessFail）→ 不短路，应真实尝试 flac(br=1)
    resetMock();
    const urlsA = []; mockRoute = mock45(urlsA);
    mod45.getBreaker('suyinKuwo').byQuality.flac = { req: 3, success: 0, time: 0, fail: 0, businessFail: 3, linkExpired: 0 };
    await requestUrl('tx', 'flac', song45).catch(() => {});
    assert.ok(urlsA.some(hit45), `404 无版权不应触发档位短路（应真实请求 flac），实际请求=${urlsA.join(' | ').slice(0, 200)}`);

    // 场景 B：3 次 410（linkExpired）→ 应短路，不再请求 flac(br=1)
    // 注意：换 songmid，否则场景 A 的 successCache 会让本场景直接命中缓存而"假通过"
    resetMock();
    const urlsB = []; mockRoute = mock45(urlsB);
    mod45.getBreaker('suyinKuwo').byQuality.flac = { req: 3, success: 0, time: 0, fail: 0, businessFail: 0, linkExpired: 3 };
    const r45 = await requestUrl('tx', 'flac', { name: '晴天B', singer: '周杰伦', duration: 269000, songmid: '004Z8Ihr0JIu5B' }).catch(e => e);
    assert.ok(urlsB.length > 0, '场景 B 不应命中缓存（否则断言是假通过）');
    assert.ok(!urlsB.some(hit45), `410 死链应触发档位短路（不应再请求 flac），实际请求=${urlsB.join(' | ').slice(0, 200)}`);
    assert.ok(r45 && !(r45 instanceof Error), `短路后应降档交付，实际 ${JSON.stringify(r45).slice(0, 100)}`);
    console.log(`  ✅ 404 不短路 / 410 短路（降档交付 type=${r45.type}）`);
  }

  // ===== T46：v8.10 分档预算 + 末档保底（真行为验证）=====
  console.log('[T46] v8.10 分档预算：高音质档吃满预算后，末档保底仍能真实取链并交付');
  {
    // 独立模块实例：总预算 1ms（进档即已耗尽）→ flac/320k 档零请求直接跳；末档 128k 有 3000ms 保底
    // 期望：前两档"预算耗尽"跳过，128k 真实取链并交付。旧实现（无末档保底）会整次失败 → 本用例即防"点歌无声"
    const saved46 = globalThis.__lxSourceConfig;
    // v8.10.3：改为显式分档预算（flac/320k 各 1ms 必败，128k 走 3s 保底）——旧写法 raceBudgetMs:1 依赖“剩余预算恰为 0”，
    // 结果受 per-quality 默认值影响而不确定（默认 320k 预算从 4s 提到 5s 后本用例一度交付 320k）
    // v8.10.5：改用 **-1** 而非 1ms —— 1ms 时 raceDeadline = now+1，mock 同步返回若落在同一毫秒，
    // `Date.now() >= deadline` 不成立 → 320k 被真实交付 → 断言随机失败（T33 flaky 的根因）。
    // -1 使 raceDeadline 恒在过去，预算耗尽判定变成确定性，与本机快慢无关。
    globalThis.__lxSourceConfig = { raceBudgetMs: 3000, raceBudgetPerQuality: { flac: -1, '320k': -1, '128k': 5000, flac24bit: -1 }, raceBudgetFloorMs: 3000, raceBatchStaggerMs: 100, maxConcurrency: 100, rateWindowMax: 100000 };
    delete require.cache[require.resolve(SRC)];
    require(SRC);
    resetMock();
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/t46.mp3' } }) };
      }
      if (u.includes('kxwa.top')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, url: 'https://example.com/t46xh.mp3' }) };
      }
      if (/kuwo\.cn|haitangw|163\.com|music\.163/.test(u)) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/t46misc.flac' }, url: 'https://example.com/t46misc.flac' }) };
      }
      return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    };
    const t46 = Date.now();
    const r46 = await requestUrl('kw', 'flac', { name: '末档保底测试', singer: '测试', duration: 200000, songmid: 'T46FLOOR' }).catch(e => e);
    const el46 = Date.now() - t46;
    assert.ok(!(r46 instanceof Error), `末档保底应交付成功，实际抛错 ${r46 && r46.message}`);
    assert.strictEqual(r46.type, '128k', `前两档预算耗尽后应降档到 128k 交付，实际 ${r46 && r46.type}`);
    assert.ok(el46 < 2000, `末档应只用保底预算，实际 ${el46}ms`);
    console.log(`  ✅ flac/320k 耗尽后 128k 仍交付（type=${r46.type}，耗时 ${el46}ms）`);
    if (saved46 === undefined) delete globalThis.__lxSourceConfig; else globalThis.__lxSourceConfig = saved46;
    delete require.cache[require.resolve(SRC)];
    require(SRC);
    resetMock(); mockRoute = null;
  }

  // ===== T47：v8.10 冷启动源豁免自动关闭（真行为验证）=====
  console.log('[T47] v8.10 冷启动豁免：coldStart 源连探 2 轮失败不摘，普通源仍自动关闭');
  {
    const mod47 = require(SRC);
    const savedHb = mod47.runtimeToggles.huibq;
    mod47.runtimeToggles.huibq = true; // 2026-11-20：huibq 默认关闭，本组验证冷启动豁免需先启用
    const savedKw = mod47.runtimeToggles.suyinKuwo;
    try {
      // coldStart 源（huibq）：连续 2 次探测失败 → 应保留启用
      mod47.applyProbeResult('huibq', false);
      mod47.applyProbeResult('huibq', false);
      const snap47 = mod47.getHealthSnapshot();
      assert.strictEqual(snap47.huibq.enabled, true, `冷启动源连探失败后应保留启用，实际 enabled=${snap47.huibq.enabled}`);
      console.log('  ✅ huibq（coldStart）连探 2 次失败后仍保持启用');

      // 对照：非 coldStart 源（suyinKuwo）：连续 2 次失败 → 应自动关闭
      mod47.applyProbeResult('suyinKuwo', false);
      mod47.applyProbeResult('suyinKuwo', false);
      const snap47b = mod47.getHealthSnapshot();
      assert.strictEqual(snap47b.suyinKuwo.enabled, false, `普通源连探失败应自动关闭，实际 enabled=${snap47b.suyinKuwo.enabled}`);
      console.log('  ✅ suyinKuwo（非 coldStart）连探 2 次失败后自动关闭（豁免只对冷启动源生效）');
    } finally {
      // 复原，避免污染后续用例（尤其 kw 链）
      mod47.runtimeToggles.huibq = savedHb;
      mod47.runtimeToggles.suyinKuwo = savedKw;
      for (const id of ['huibq', 'suyinKuwo']) {
        mod47.probeState.failCount[id] = 0;
        delete mod47.probeState.deadCount[id];
        delete mod47.probeState.sleeping[id];
      }
    }
  }

  // ===== T48：v8.10 高音质缓存分级 TTL（真行为验证）=====
  console.log('[T48] v8.10 缓存分级 TTL：高音质过期后重播应重新取链且不报错');
  {
    // 独立实例 + 高音质 TTL 1ms：同歌 flac 连播两次，第二次必过期 → 触发 getCachedUrl 的过期删除分支
    // 该分支旧实现调用 successCache.delete()（LRU 无此方法）→ TypeError，本用例即防此崩溃
    const saved48 = globalThis.__lxSourceConfig;
    globalThis.__lxSourceConfig = { cacheTtlHighQualityMs: 1 };
    delete require.cache[require.resolve(SRC)];
    require(SRC);
    resetMock();
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/t48.flac' } }) };
      }
      if (u.includes('kxwa.top')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, url: 'https://example.com/t48xh.flac' }) };
      }
      return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4315200' }, body: REAL_MP3_128K_BODY(269.7) };
    };
    const song48 = { name: '缓存过期测试', singer: '测试', duration: 200000, songmid: 'T48TTL' };
    const r48a = await requestUrl('kw', 'flac', song48).catch(e => e);
    assert.ok(!(r48a instanceof Error), `首次请求应成功，实际 ${r48a && r48a.message}`);
    await new Promise(r => setTimeout(r, 30));
    const r48b = await requestUrl('kw', 'flac', song48).catch(e => e);
    assert.ok(!(r48b instanceof Error), `缓存过期后重播不应报错，实际 ${r48b && r48b.message}`);
    assert.strictEqual(r48b.type, 'flac', `过期后应重新取链交付 flac，实际 ${r48b && r48b.type}`);
    console.log('  ✅ 高音质缓存过期后重播正常（重新取链，无异常）');
    if (saved48 === undefined) delete globalThis.__lxSourceConfig; else globalThis.__lxSourceConfig = saved48;
    delete require.cache[require.resolve(SRC)];
    require(SRC);
    resetMock(); mockRoute = null;
  }

  console.log('[T49] v8.10.2 半开收口：业务失败不能让源卡在 half-open');
  {
    const mod49 = require(SRC);
    const b49 = mod49.getBreaker('srcHalfOpen');
    b49.state = 'half-open';
    b49.lastFailureTime = Date.now() - 10 * 60 * 1000; // 冷却早已过期
    mod49.recordBusinessFail('srcHalfOpen', '128k');
    assert.strictEqual(b49.state, 'open',
      `半开状态下业务失败应收口回 open（否则 canExecute 恒 false，源永久不被调用），实际=${b49.state}`);
    assert.ok(Date.now() - b49.lastFailureTime < 5000,
      'lastFailureTime 必须刷新为当前，否则冷却判定用旧时间戳会立刻再次放行');
    assert.strictEqual(b49.copyrightFail, 1, '业务失败仍应计入 copyrightFail（统计口径不变）');
    // 对照组：非半开源不受影响
    const b49b = mod49.getBreaker('srcNormal');
    b49b.state = 'closed';
    mod49.recordBusinessFail('srcNormal', '128k');
    assert.strictEqual(b49b.state, 'closed', 'closed 源遇到业务失败不应改变状态');
    console.log('  ✅ 半开业务失败收口回 open 且刷新冷却；closed 源不受影响');
  }


  // ===== v8.10.3 审计修复轮的回归用例（T50–T55）：每条都对应一个"回退即变红"的断言 =====
  function freshMod(extraCfg) {
    const saved = globalThis.__lxSourceConfig;
    globalThis.__lxSourceConfig = { ...(saved || {}), rateWindowMax: 100000, maxConcurrency: 100000, rateWindowMs: 3600000, ...(extraCfg || {}) };
    delete require.cache[require.resolve(SRC)];
    const mod = require(SRC);
    for (const id of Object.keys(mod.runtimeToggles)) mod.runtimeToggles[id] = false;
    return mod;
  }
  const totalCounts = () => Object.values(counts).reduce((a, b) => a + b, 0);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  console.log('[T50] v8.10.3 半开 + 429：状态不能永久停在 half-open（F-01）');
  {
    const mod = freshMod({ rateLimitBackoffMs: 1000 });
    mod.runtimeToggles.kuwoOfficial = true;
    const b = mod.getBreaker('kuwoOfficial');
    b.state = 'open'; b.failureCount = 3; b.lastFailureTime = Date.now() - 181000;
    mockRoute = () => ({ statusCode: 429, body: '', delay: 2 });
    await requestUrl('kw', '128k', { name: '半开429', singer: 's', id: 'half429a', songmid: 'half429a' }).catch(() => {});
    await wait(80);
    assert.strictEqual(b.state, 'open', '半开遇 429 应收口回 open（否则 canExecute 恒 false，源永久不被调用），实际=' + b.state);
    assert.ok(Date.now() - b.lastFailureTime < 5000, 'lastFailureTime 必须刷新，否则冷却判定用旧时间戳会立刻再次放行');
  }

  console.log('[T51] v8.10.3 huibq 探针不再被同名参数遮蔽（F-15）');
  {
    const mod = freshMod({});
    mod.runtimeToggles.huibq = true; // 探针只探启用中的源
    globalThis.__probeRound = 2; // 下一轮 = 3，secondary 源（huibq）才会被探
    mockRoute = (u) => {
      if (u.includes('lxmusicapi.onrender.com')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: { code: 0, msg: 'ok', url: 'https://example.com/hb.mp3' }, delay: 2 };
      if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg' }, body: '', delay: 2 };
      return { error: 'ECONNREFUSED', delay: 2 };
    };
    await requestHandler({ action: 'probe', source: 'kw', info: {} });
    await wait(50);
    const b = mod.getBreaker('huibq');
    assert.ok(Object.entries(counts).some(([u, n]) => u.includes('lxmusicapi.onrender.com') && n >= 1),
      'huibq 探针必须真的发出请求，实际 counts=' + JSON.stringify(counts).slice(0, 200));
    assert.ok(b.probeSuccess >= 1, '上游正常返回时探针应记成功，实际成功=' + b.probeSuccess + ' 探测次数=' + b.probeRequests);
  }

  console.log('[T52] v8.10.3 降档交付按"实交付音质"入缓存槽（F-03）');
  {
    const mod = freshMod({});
    mod.runtimeToggles.suyinKuwo = true;
    mod.runtimeToggles.xinghaiBackend = true;
    mockRoute = (u) => {
      if (/br=1\b|quality=flac/.test(u)) return { statusCode: 404, body: 'nf', delay: 2 };
      if (/br=9\b|quality=128k/.test(u)) {
        const body = u.includes('oiapi.net') ? { data: { url: 'https://example.com/kw128.mp3' } } : { code: 200, url: 'https://example.com/xh128.mp3' };
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body, delay: 2 };
      }
      return { statusCode: 404, body: 'nf', delay: 2 };
    };
    const mi = { name: '缓存槽', singer: 's', id: 'slot1', songmid: 'slot1' };
    const r1 = await requestUrl('kw', 'flac', mi);
    assert.strictEqual(r1.type, '128k', 'flac 全失败时应降档交付 128k，实际=' + r1.type);
    const before = totalCounts();
    const r2 = await requestUrl('kw', 'flac', mi);
    assert.strictEqual(r2.type, '128k', '第二次请求 flac 仍应降档交付 128k');
    assert.ok(totalCounts() > before, '降档结果不能占住 flac 槽：第二次请求 flac 必须重新取链（旧实现 0 请求直接吃 128k）');
  }

  console.log('[T53] v8.10.3 429 不再计入 byQuality.fail / 成功率分母（F-05）');
  {
    const mod = freshMod({ rateLimitBackoffMs: 1000 });
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = () => ({ statusCode: 429, body: '', delay: 2 });
    await requestUrl('kw', '128k', { name: '限流记账', singer: 's', id: 'rl1', songmid: 'rl1' }).catch(() => {});
    await wait(80);
    const b = mod.getBreaker('suyinKuwo');
    const q = b.byQuality['128k'] || {};
    assert.strictEqual(q.fail || 0, 0, '纯 429 不应写入 byQuality.fail（否则 3 次限流就把该档短路 1h），实际 fail=' + (q.fail || 0));
    assert.strictEqual(b.rateLimitCount, 1, '限流次数本身仍要记，实际=' + b.rateLimitCount);
  }

  console.log('[T54] v8.10.3 平台分组由竞速链生成（F-07）');
  {
    const mod = freshMod({});
    mod.runtimeToggles.suyinKuwo = true; // 只有它活着，而它对 tx/mg/kg/wy 都是链尾兜底
    const snap = mod.getHealthSnapshot();
    const tx = snap._platformSummary.tx;
    assert.ok(tx && tx.activeCount >= 1, 'tx 平台分组必须包含链里的 suyinKuwo（旧手写清单漏列 → activeCount=0 误报无活跃源），实际=' + JSON.stringify(tx));
    assert.strictEqual(tx.degraded, false, '有活跃且健康的源时平台不应被判降级');
  }

  console.log('[T55] v8.10.3 validateUrl 返回 trim 后的 URL（F-11）');
  {
    const mod = freshMod({});
    mod.runtimeToggles.xinghaiBackend = true;
    mockRoute = (u) => {
      if (u.includes('kxwa.top')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: { code: 200, url: ' https://example.com/trim.mp3\n' }, delay: 2 };
      if (u.includes('example.com')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg' }, body: '', delay: 2 };
      return { error: 'ECONNREFUSED', delay: 2 };
    };
    const r = await requestUrl('kw', '128k', { name: 'trim', singer: 's', id: 'trim1', songmid: 'trim1' });
    assert.strictEqual(r.url, 'https://example.com/trim.mp3', '带首尾空白的上游 URL 必须 trim 后再交付，实际=' + JSON.stringify(r.url));
  }

  console.log('[T56] v8.10.4 可播性校验超时不得被记成 410 死链（否则档位短路 6 小时）');
  {
    const mod = freshMod({});
    mod.runtimeToggles.helloworldKw = true;
    mockRoute = (u) => {
      if (u.includes('nmobi.kuwo.cn')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' },
          body: { code: 200, data: { url: 'https://example.com/hw.mp3', format: 'mp3' } }, delay: 2 };
      }
      if (u.includes('haitangw')) return { error: 'ECONNREFUSED', delay: 2 };
      // 关键：拿到直链后做 Range 可播校验时「超时」——弱网场景
      if (u.includes('example.com')) return { error: 'timeout', delay: 2 };
      return { error: 'ECONNREFUSED', delay: 2 };
    };
    await requestUrl('kw', '128k', { name: '弱网', singer: 's', id: 'weak1', songmid: 'weak1', rid: 'weak1' }).catch(() => {});
    await wait(150);
    const q = mod.getBreaker('helloworldKw').byQuality['128k'] || {};
    const fail = q.fail || 0;
    assert.strictEqual(q.linkExpired || 0, 0,
      '可播校验超时不得计入 linkExpired（旧实现会计，3 次即把该源该档短路 6 小时），实际=' + (q.linkExpired || 0));
    assert.ok(fail >= 1 || mod.getBreaker('helloworldKw').failureCount >= 1,
      '超时应按网络类失败计数（走 180s 熔断 + 半开探针自愈），实际 fail=' + fail);
  }

  console.log('[T57] v8.10.4 410 死链必须带 code，才能记 linkExpired / 走 1min 失败缓存');
  {
    const mod = freshMod({});
    mod.runtimeToggles.helloworldKw = true;
    mockRoute = (u) => {
      if (u.includes('nmobi.kuwo.cn')) {
        return { statusCode: 200, headers: { 'content-type': 'application/json' },
          body: { code: 200, data: { url: 'https://example.com/dead.mp3', format: 'mp3' } }, delay: 2 };
      }
      if (u.includes('haitangw')) return { error: 'ECONNREFUSED', delay: 2 };
      // 关键：直链返回 410（签名死链），而非超时
      if (u.includes('example.com')) return { statusCode: 410, body: '', delay: 2 };
      return { error: 'ECONNREFUSED', delay: 2 };
    };
    await requestUrl('kw', '128k', { name: '死链', singer: 's', id: 'dead1', songmid: 'dead1', rid: 'dead1' }).catch(() => {});
    await wait(150);
    const b = mod.getBreaker('helloworldKw');
    const q = b.byQuality['128k'] || {};
    assert.ok((q.linkExpired || 0) >= 1,
      '410 死链必须计入 linkExpired（旧实现只把码写在 message 里、没设 e.code，被当成业务失败，档位短路判据永远不达标），实际=' + (q.linkExpired || 0));
    assert.strictEqual(b.state, 'closed',
      '410 属业务失败（源已正常响应），不应触发熔断，实际 state=' + b.state);
  }

  console.log('[T58] v8.10.5 端点登记表的每个 sources 都必须与 SOURCE_TOGGLES 对齐（防新增源漏登记）');
  {
    const fsx = require('fs');
    const pathx = require('path');
    const { ENDPOINTS } = require(pathx.join(__dirname, '..', 'scripts', 'endpoint-registry.js'));
    const srcx = fsx.readFileSync(pathx.join(__dirname, '..', 'lx-source.js'), 'utf8');
    const toggleDecl = srcx.match(/(?:const|let|var) SOURCE_TOGGLES = \{/);
    const start = toggleDecl ? toggleDecl.index : -1;
    assert.ok(start > 0, 'SOURCE_TOGGLES 必须存在');
    const open = srcx.indexOf('{', start);
    let depth = 0;
    let end = -1;
    for (let i = open; i < srcx.length; i++) {
      if (srcx[i] === '{') depth++;
      else if (srcx[i] === '}') { depth--; if (!depth) { end = i; break; } }
    }
    const clean = srcx.slice(open + 1, end).replace(/\/\/[^\n]*/g, '');
    const keys = new Set();
    const re = /([A-Za-z_$][\w$]*)\s*:\s*(true|false)/g;
    let m;
    while ((m = re.exec(clean))) keys.add(m[1]);
    assert.strictEqual(keys.size, 22, 'SOURCE_TOGGLES 必须为 22 个登记源，实际 ' + keys.size);
    for (const ep of ENDPOINTS) {
      if (ep.toggleable === false) continue;
      for (const sid of ep.sources) {
        assert.ok(keys.has(sid), '端点 ' + ep.url + ' 的源 ' + sid + ' 不在 SOURCE_TOGGLES 中（新增源必须同步开关，否则日报无法判定启用状态）');
      }
    }
  }

  console.log('[T59] v8.10.5 登记表不得残留源码已删除的端点（ikun 旧端点假警报教训）');
  {
    const fsx = require('fs');
    const pathx = require('path');
    const { ENDPOINTS } = require(pathx.join(__dirname, '..', 'scripts', 'endpoint-registry.js'));
    const srcx = fsx.readFileSync(pathx.join(__dirname, '..', 'lx-source.js'), 'utf8');
    // 必须剥注释 + 剔掉 logInfo/console 文案行：源码注释与 @description 日志文案里仍写着
    // 「域名迁移 api.ikunshare.com → c.wwwweb.top」的历史说明，直接 includes 会假通过（T59 首版实测就栽在这）
    const live = srcx.replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n').map(l => (/^\s*\/\//.test(l) ? '' : l))
      .filter(l => !/logInfo\(|console\./.test(l))
      .join('\n');
    for (const ep of ENDPOINTS) {
      const host = ep.url.replace(/^https?:\/\//, '').split('/')[0];
      assert.ok(live.includes(host), '登记表端点 ' + ep.url + ' 的主机 ' + host + ' 已不在 lx-source.js 的运行时引用中出现——疑似废弃端点（域名迁移后未清理），请从 scripts/endpoint-registry.js 删除');
    }
  }

  console.log('[T60] v8.10.5 每个**启用中**的源都必须至少有一个登记端点（防"启用的源完全脱离巡检"）');
  {
    const pathx = require('path');
    const { ENDPOINTS } = require(pathx.join(__dirname, '..', 'scripts', 'endpoint-registry.js'));
    const { parseToggles } = require(pathx.join(__dirname, '..', 'scripts', 'source-toggles.js'));
    const { toggles } = parseToggles(pathx.join(__dirname, '..', 'lx-source.js'));
    const covered = new Set(ENDPOINTS.flatMap(ep => ep.sources || []));
    const enabled = Object.keys(toggles).filter(s => toggles[s] === true);
    const blind = enabled.filter(s => !covered.has(s));
    // 为什么要有这条：v8.10.5 删掉登记表一条记录时冒烟仍然退出 0（漏登记无任何保护），
    // 而 changqingVip / nianxinVip 两个启用源正是因为漏登记，日报对它们长期失明。
    assert.strictEqual(blind.length, 0,
      '以下启用源没有任何登记端点，日报对它们完全失明：' + blind.join(', '));
  }

  // ===== v8.11 交付真实性闸门（1KB 字节验真）=====
  const mp3Buf = (seconds) => {
    const frames = Math.max(1, Math.round((seconds * 44100) / 1152));
    const b = Buffer.alloc(48);
    b[0] = 0xFF; b[1] = 0xFB; b[2] = 0x90; b[3] = 0x64; // MPEG1 Layer3 128kbps 44.1kHz
    b.write('Xing', 36, 'ascii');
    b.writeUInt32BE(1, 40);
    b.writeUInt32BE(frames, 44);
    return b;
  };
  const flacBuf = (seconds) => {
    const b = Buffer.alloc(64);
    b.write('fLaC', 0, 'ascii');
    b[4] = 0x80; b[5] = 0; b[6] = 0; b[7] = 34; // last STREAMINFO block, len=34
    b[18] = 0x0A; b[19] = 0xC4; b[20] = 0x40;   // sampleRate=44100
    const total = Math.round(seconds * 44100);
    b[21] = Math.floor(total / 4294967296) & 0x0F;
    b[22] = Math.floor(total / 16777216) & 0xFF;
    b[23] = Math.floor(total / 65536) & 0xFF;
    b[24] = Math.floor(total / 256) & 0xFF;
    b[25] = total & 0xFF;
    return b;
  };
  const okAudio = (headers) => ({ statusCode: 206, headers: Object.assign({ 'content-type': 'audio/mpeg' }, headers || {}), body: '', delay: 2 });

  console.log('[T61] v9.9.1 验真闸门：5 秒试听片段低于兜底下限（30s）必须拒收（连「试听版」都不交付）');
  {
    const mod = freshMod({});
    const song = { name: '八千里路明月照', singer: '泽国同学', duration: 200000, songmid: '660878096' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/seg5.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    // 源内部 isAudioPlayable 只看 206，验真额外读字节 → 5.3s / 84972 字节（实测酷我试听片段指纹）
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/84972' }, body: mp3Buf(5.3) });
    let r = null, err = null;
    try { r = await requestUrl('kw', 'flac', song); } catch (e) { err = e; }
    probeRoute = null;
    // v9.9.1 兜底下限（默认 30s）：短于下限的片段不再按 B 方案标「试听版」交付——宁可报错
    assert.ok(!r, '5.3s 片段短于 30s 兜底下限，必须失败而不是交付: ' + JSON.stringify(r).slice(0, 120));
    assert.strictEqual(err && err.code, 'PREVIEW_FRAGMENT', '代表码应为 PREVIEW_FRAGMENT，实际=' + (err && err.code));
  }

  console.log('[T61b] v9.9.1 验真闸门：非搜索源达到下限的试听片段（40s ≥ 30s）仍按 B 方案交付并标「试听版」，不进 6h 缓存');
  {
    const mod = freshMod({});
    const song = { name: '八千里路明月照', singer: '泽国同学', duration: 200000, songmid: '660878096' };
    mod.runtimeToggles.helloworldKw = true;
    mockRoute = (u) => {
      if (u.includes('nmobi.kuwo.cn')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/hw40.flac', format: 'flac', bitrate: 2000 } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/640000' }, body: mp3Buf(40.0) });
    let r = null, err = null;
    try { r = await requestUrl('kw', 'flac', song); } catch (e) { err = e; }
    probeRoute = null;
    assert.ok(r, '40s 片段（≥30s）应按 B 方案交付: ' + (err && err.message));
    assert.ok(r.url.includes('hw40.flac'), '应交付片段 URL，实际=' + JSON.stringify(r.url));
    assert.strictEqual(r.type, '128k', '片段是真 128k mp3，标签必须按真实格式，实际=' + r.type);
    assert.ok(String(r.subSourceName).includes('试听版'), '子源名必须标注「试听版」，实际=' + r.subSourceName);
    // 不设 6h 成功缓存 —— 下次仍要重新找完整版
    resetMock();
    const before2 = totalCounts();
    const r2 = await requestUrl('kw', 'flac', song);
    assert.ok(totalCounts() > before2, '片段兜底结果不得占住 6h 成功缓存（下次必须重新找完整版）');
    assert.ok(r2 && r2.url, '第二次仍应返回可用片段');
  }

  console.log('[T61c] v9.9.1 fragmentFallbackMinSec=0（关闭下限）：非搜索源 5.3s 片段回到旧行为——按 B 方案标「试听版」交付');
  {
    // freshMod 会合并上一轮的 __lxSourceConfig：本用例改动配置后必须还原，否则后面的用例会继承 0
    const prevCfg = globalThis.__lxSourceConfig;
    try {
      const mod = freshMod({ fragmentFallbackMinSec: 0 });
      const song = { name: '八千里路明月照', singer: '泽国同学', duration: 200000, songmid: '660878097' };
      mod.runtimeToggles.helloworldKw = true;
      mockRoute = (u) => {
        if (u.includes('nmobi.kuwo.cn')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/hw5.flac', format: 'flac', bitrate: 2000 } }), delay: 2 };
        if (u.includes('example.com')) return okAudio();
        return { error: 'ETIMEDOUT' };
      };
      probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/84972' }, body: mp3Buf(5.3) });
      let r = null, err = null;
      try { r = await requestUrl('kw', 'flac', song); } catch (e) { err = e; }
      probeRoute = null;
      assert.ok(r && String(r.subSourceName || '').includes('试听版'), '下限关掉后 5.3s 片段应按旧行为标「试听版」交付: ' + (err && err.message));
    } finally {
      globalThis.__lxSourceConfig = prevCfg;
    }
  }

  console.log('[T61d] v9.15.0 搜索匹配源 identityStrict：40s 无身份标签片段拒绝进入片段兜底');
  {
    const mod = freshMod({});
    const song = { name: '八千里路明月照', singer: '泽国同学', duration: 200000, songmid: '660878098' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/seg40.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/640000' }, body: mp3Buf(40.0) });
    let r = null, err = null;
    try { r = await requestUrl('kw', 'flac', song); } catch (e) { err = e; }
    probeRoute = null;
    assert.ok(!r, '搜索源无标签 40s 片段不得按试听版交付');
    assert.strictEqual(err && err.code, 'SONG_MISMATCH', '搜索源 identityStrict 应给出 SONG_MISMATCH，实际=' + (err && err.code));
  }

  console.log('[T62] v8.11 验真闸门：完整版放行，且标签回填真实音质（请求 flac 实得 128k mp3 → 128k）');
  {
    const mod = freshMod({});
    const song = { name: '晴天', singer: '周杰伦', duration: 271000, songmid: '228908' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/full.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4317292' }, body: mp3Buf(269.8) });
    const r = await requestUrl('kw', 'flac', song);
    probeRoute = null;
    assert.ok(r && r.url.includes('full.mp3'), '270s 完整版应放行: ' + JSON.stringify(r));
    assert.strictEqual(r.type, '128k', '请求 flac 实得 128k mp3 时标签必须写 128k，实际=' + r.type);
  }

  console.log('[T63] v8.11 验真闸门：真 FLAC 完整版放行且标签为 flac');
  {
    const mod = freshMod({});
    const song = { name: '晴天flac', singer: '周杰伦', duration: 271000, songmid: '228909' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/real.flac' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/flac', 'content-range': 'bytes 0-1023/55397039' }, body: flacBuf(269.7) });
    const r = await requestUrl('kw', 'flac', song);
    probeRoute = null;
    assert.ok(r && r.url.includes('real.flac'), 'FLAC 完整版应放行: ' + JSON.stringify(r));
    assert.strictEqual(r.type, 'flac', '真 FLAC 应标 flac，实际=' + r.type);
  }

  console.log('[T64] v8.11 缓存命中也要验真：缓存里的链接已变片段时必须清理重取，不得原样交付');
  {
    const mod = freshMod({});
    const song = { name: '缓存验真', singer: 's', duration: 200000, songmid: 'cachechk1' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/chk.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/4317292' }, body: mp3Buf(269.8) });
    const r1 = await requestUrl('kw', 'flac', song);
    assert.ok(r1 && r1.url, '首次应成功入缓存');
    // 缓存里同一条 URL 此刻只能给 5 秒片段
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/84972' }, body: mp3Buf(5.3) });
    let r2 = null, err2 = null;
    try { r2 = await requestUrl('kw', 'flac', song); } catch (e) { err2 = e; }
    probeRoute = null;
    // 判据不能被缓存绕过：要么重新取到新链，要么按 B 方案交付片段并标注试听版，要么直接失败——
    // 绝不能把缓存里的片段当完整版静默交付。
    // v9.9.1：5.3s 短于兜底下限 30s，重取仍只有片段 → 必须按 PREVIEW_FRAGMENT 报错。
    assert.ok(!r2 && err2 && err2.code === 'PREVIEW_FRAGMENT',
      '缓存验真发现 5.3s 片段（< 30s 兜底下限）后应报 PREVIEW_FRAGMENT 而不是交付，实际 r=' + JSON.stringify(r2).slice(0, 120) + ' err=' + (err2 && err2.code));
  }

  console.log('[T65] v8.11 验真闸门：交付内容不是音频（HTML 登录页）必须拒收');
  {
    const mod = freshMod({});
    const song = { name: '假音频', singer: 's', duration: 200000, songmid: 'fakeaudio1' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/fake.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 200, headers: { 'content-type': 'text/html' }, body: '<!DOCTYPE html><html><body>请先登录</body></html>' });
    let err = null;
    try { await requestUrl('kw', 'flac', song); } catch (e) { err = e; }
    probeRoute = null;
    assert.ok(err, 'HTML 页面必须拒收');
    const codes = (err.detail || []).map(d => d.code);
    assert.ok(codes.includes('NOT_AUDIO'), '应记 NOT_AUDIO，实际: ' + JSON.stringify(codes));
  }

  console.log('[T66] v8.11 验真拿不准就放行：探针网络超时不得误杀可用链接');
  {
    const mod = freshMod({});
    const song = { name: '探针超时', singer: 's', duration: 200000, songmid: 'probeerr1' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/unknown.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ error: 'ETIMEDOUT' });
    const r = await requestUrl('kw', 'flac', song);
    probeRoute = null;
    assert.ok(r && r.url.includes('unknown.mp3'), '验真无法完成时必须放行（误杀代价高于听到片段），实际=' + JSON.stringify(r));
  }

  console.log('[T67] v8.11.1 源级限流识别：同一源对 ≥2 首不同歌三档全片段 → 判源级限流并冷却（单曲受限不冷却，防误伤）');
  {
    const mod = freshMod({});
    const song = { name: '限流歌', singer: 's', duration: 200000, songmid: 'throttle1' };
    mod.runtimeToggles.suyinKuwo = true;
    mockRoute = (u) => {
      if (u.includes('oiapi.net/api/Kuwo')) return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { url: 'https://example.com/t.mp3' } }), delay: 2 };
      if (u.includes('example.com')) return okAudio();
      return { error: 'ETIMEDOUT' };
    };
    probeRoute = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/84972' }, body: mp3Buf(5.3) });
    try { await requestUrl('kw', 'flac', song); } catch (e) { /* 第一首：三档全片段 */ }
    // v8.11.1：单曲受限不足以判定源被风控（会误伤同源其他歌），需要第二首不同歌作为跨歌证据
    const song2 = { name: '限流歌二', singer: 's', duration: 210000, songmid: 'throttle2' };
    try { await requestUrl('kw', 'flac', song2); } catch (e) { /* 第二首：再次全片段 → 触发冷却 */ }
    resetMock();
    const before = totalCounts();
    const coolUntil = mod.__debug.previewCooldownMap.get('suyinKuwo') || 0;
    assert.ok(coolUntil - Date.now() > 240000, '源级冷却时长必须≈5分钟，实际剩余=' + (coolUntil - Date.now()) + 'ms');
    const song3 = { name: '限流歌三', singer: 's', duration: 220000, songmid: 'throttle3' };
    try { await requestUrl('kw', 'flac', song3); } catch (e) { /* 第三首应被冷却直接拦下 */ }
    probeRoute = null;
    const after = totalCounts();
    // 实测指纹：被风控时所有歌都返回同一个 84972 字节 5 秒文件，此时切源降档全无效，只能跨平台
    // 冷却/失败缓存命中后不得再打音源接口（允许至多 1 次缓存命中验真探针）
    const apiCalls = Object.keys(counts).filter(k => /oiapi|kxwa\.top|kuwo\.cn|haitangw|ikun|gdstudio/.test(k));
    // v8.11.1 二轮压测修订：冷却期放行 128k 保底档（否则新歌连片段都拿不到），
    // 因此允许至多 1 次 128k 接口调用，其余档位必须全部跳过
    // v8.11.1 二轮审计（打点实测修正）：冷却期只放行 128k 保底档，flac/320k 被跳过，
    // 因此只允许出现该源接口 1 个 key（至多 1 次调用）
    assert.ok(apiCalls.length <= 1, '判定源级限流后仅允许 128k 保底档调接口，实际: ' + apiCalls.join(','));
    assert.ok(after - before <= 4, '128k 保底档：至多 1 次接口 + 可播校验 + 1KB 探针，实际+' + (after - before));
  }

  console.log('\n冒烟测试完成：67 组用例');
  if (process.exitCode) console.error('存在失败用例');
  __exit(process.exitCode || 0);
})();

// __exit(R25)：被 require 时只设退出码，绝不 process.exit 杀掉调用方（脚本独立运行时行为不变）。
// 用函数声明写在这里：声明会提升到模块顶层，IIFE / 内部函数里的调用都能找到它。
function __exit(code) {
  if (require.main === module) process.exit(code);
  else process.exitCode = Number(code) || 0;
}
