#!/usr/bin/env node
/**
 * v10.15.0 机制吸收回归（M1~M10）：
 * 1) 降档候选延迟结算；2) 全冷却应急探测；3) 酷我 bitrate$0/$1 试听标记早拒。
 * 零外网：mock lx.request + 假音频 Range 响应。
 */
'use strict'

const assert = require('assert')
const path = require('path')
const SRC = path.join(__dirname, '../../lx-source.js')

function mp3(sec) {
  const f = Math.max(1, Math.round(sec * 44100 / 1152))
  const b = Buffer.alloc(48)
  b[0] = 0xFF; b[1] = 0xFB; b[2] = 0x90; b[3] = 0x64
  b.write('Xing', 36, 'ascii'); b.writeUInt32BE(1, 40); b.writeUInt32BE(f, 44)
  return b
}
function flac(sec, sr = 48000) {
  const b = Buffer.alloc(64)
  b.write('fLaC', 0, 'ascii'); b[4] = 0x80; b[5] = 0; b[6] = 0; b[7] = 34
  b[18] = (sr >> 12) & 0xFF; b[19] = (sr >> 4) & 0xFF; b[20] = (sr & 0x0F) << 4
  const t = Math.round(sec * sr)
  b[21] = Math.floor(t / 4294967296) & 0x0F; b[22] = Math.floor(t / 16777216) & 0xFF
  b[23] = Math.floor(t / 65536) & 0xFF; b[24] = Math.floor(t / 256) & 0xFF; b[25] = t & 0xFF
  return b
}

let probeCalls = 0
const audioResponse = (u) => {
  if (u.includes('fast.mp3')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/3200000' }, body: mp3(200) }
  if (u.includes('exact.flac') || u.includes('emergency.flac')) return { statusCode: 206, headers: { 'content-type': 'audio/flac', 'content-range': 'bytes 0-1023/45000000' }, body: flac(200) }
  return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/3200000' }, body: mp3(200) }
}
function installLx() {
  probeCalls = 0
  globalThis.lx = {
    EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
    version: '2.0.0', env: 'mobile',
    utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
    request(url, opts, cb) {
      if (opts && opts.binary) probeCalls++
      const u = String(url)
      setTimeout(() => {
        if (!u.includes('audio.test')) {
          const e = Object.assign(new Error('ECONNREFUSED'), { code: 'ECONNREFUSED' })
          return cb(e, null)
        }
        const r = audioResponse(u)
        cb(null, { statusCode: r.statusCode, headers: r.headers, body: r.body, url: u })
      }, 1)
      return () => {}
    },
    on() {}, send() {},
  }
}
function fresh(extra = {}) {
  installLx()
  globalThis.__lxSourceConfig = Object.assign({
    healthCheckIntervalMs: 2147480000,
    coldStartWarmEnabled: false,
    verifyOnCacheHit: false,
    qualityShortCircuit: false,
    fragmentFallback: false,
    rateWindowMax: 100000,
    maxConcurrency: 100000,
    raceMatchWaitMs: 200,
  }, extra)
  const p = require.resolve(SRC)
  if (require.cache[p]) delete require.cache[p]
  return require(SRC)
}

let pass = 0
const fails = []
const check = async (id, name, fn) => {
  try { await fn(); pass++; console.log(`  ✓ [${id}] ${name}`) }
  catch (e) { fails.push(id); console.error(`  ✗ [${id}] ${name}\n    ${e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n    ') : e}`) }
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

async function main() {
  // ---------- M1~M3：raceFirst 纯调度 ----------
  await check('M1', '降档候选等待同档精确源反超，不让 128k 抢跑 FLAC', async () => {
    const { __debug: d } = fresh()
    const launchers = [
      { handler: {}, run: async () => { await sleep(10); return { url: 'https://audio.test/fast.mp3', source: 'fast', exactQuality: false } } },
      { handler: {}, run: async () => { await sleep(60); return { url: 'https://audio.test/exact.flac', source: 'exact', exactQuality: true } } },
    ]
    const r = await d.raceFirst(launchers, { batchSize: 2, matchWaitMs: 200, deadline: Date.now() + 1000 })
    assert.strictEqual(r.source, 'exact', `胜者应为 exact，实际=${r.source}`)
    assert.strictEqual(r.exactQuality, true)
  })

  await check('M2', '只有降档候选且无其他主源时立即结算，不白等窗口', async () => {
    const { __debug: d } = fresh()
    const t0 = Date.now()
    const launchers = [{ handler: {}, run: async () => ({ url: 'https://audio.test/fast.mp3', source: 'only', exactQuality: false }) }]
    const r = await d.raceFirst(launchers, { batchSize: 1, matchWaitMs: 500, deadline: Date.now() + 1000 })
    const ms = Date.now() - t0
    assert.strictEqual(r.source, 'only')
    assert.strictEqual(r.exactQuality, false)
    assert.ok(ms < 250, `应立即结算，实际耗时 ${ms}ms`)
  })

  await check('M3', '同窗口内 ID 降档候选仍优先于搜索精确候选（ID 身份优先不倒退）', async () => {
    const { __debug: d } = fresh()
    const launchers = [
      { handler: { id: 's', matchMode: 'search' }, run: async () => { await sleep(10); return { url: 'https://audio.test/exact.flac', source: 'searchExact', exactQuality: true } } },
      { handler: { id: 'i', matchMode: 'id' }, run: async () => { await sleep(30); return { url: 'https://audio.test/fast.mp3', source: 'idDowngrade', exactQuality: false } } },
    ]
    const r = await d.raceFirst(launchers, { batchSize: 2, matchWaitMs: 120, deadline: Date.now() + 1000 })
    assert.strictEqual(r.source, 'idDowngrade', `ID 身份优先应保留，实际=${r.source}`)
  })

  // ---------- M4~M5：fallbackRace 端到端携带实交付档 ----------
  await check('M4', '端到端：请求 flac，先到的 128k 只做候选，80ms 后真 FLAC 胜出', async () => {
    const { __debug: d } = fresh()
    const fast = { id: 'm4fast', name: 'm4fast', maxQuality: 'flac', fn: async () => { await sleep(10); return 'https://audio.test/fast.mp3' } }
    const exact = { id: 'm4exact', name: 'm4exact', maxQuality: 'flac', fn: async () => { await sleep(80); return 'https://audio.test/exact.flac' } }
    const r = await d.fallbackRace([fast, exact], 'kw', { songmid: 'M4', name: 'm4' }, 'flac', Date.now() + 1500)
    assert.strictEqual(r.source, 'm4exact', `真 FLAC 应胜出，实际=${r.source}`)
    assert.strictEqual(r.deliveredQuality, 'flac')
    assert.strictEqual(r.exactQuality, true)
  })

  await check('M5', '端到端：只存在降档源时返回实交付 128k 且 exactQuality=false', async () => {
    const { __debug: d } = fresh()
    const fast = { id: 'm5fast', name: 'm5fast', maxQuality: 'flac', fn: async () => 'https://audio.test/fast.mp3' }
    const r = await d.fallbackRace([fast], 'kw', { songmid: 'M5', name: 'm5' }, 'flac', Date.now() + 1000)
    assert.strictEqual(r.source, 'm5fast')
    assert.strictEqual(r.deliveredQuality, '128k')
    assert.strictEqual(r.exactQuality, false)
  })

  // ---------- M6：bitrate$0/$1 早拒 ----------
  await check('M6', '酷我 bitrate$1 链接在 Range 探针前直接判 PREVIEW_FRAGMENT（0 次探针）', async () => {
    const { __debug: d } = fresh()
    const pv = { id: 'm6pv', name: 'm6pv', maxQuality: 'flac', fn: async () => 'https://audio.test/track?bitrate$1' }
    let got = null
    try { await d.fallbackRace([pv], 'kw', { songmid: 'M6', name: 'm6' }, 'flac', Date.now() + 1000) }
    catch (e) { got = e }
    assert.ok(got, '应抛 PREVIEW_FRAGMENT')
    assert.strictEqual(got.code, 'PREVIEW_FRAGMENT', `code=${got.code}`)
    assert.ok(String(got.message).includes('bitrate$0/$1'), got.message)
    assert.strictEqual(probeCalls, 0, `不应发 Range 探针，实际 ${probeCalls} 次`)
    assert.ok(String(got.fragmentUrl || '').includes('bitrate$1'), '应保留 fragmentUrl 供全档兜底')
  })

  await check('M6b', 'bitrate$0 同样早拒，普通 bitrate=1 参数不误杀', async () => {
    const { __debug: d } = fresh()
    const pv0 = { id: 'm6p0', name: 'm6p0', maxQuality: 'flac', fn: async () => 'https://audio.test/track?bitrate$0' }
    let got = null
    try { await d.fallbackRace([pv0], 'kw', { songmid: 'M6B', name: 'm6b' }, 'flac', Date.now() + 1000) } catch (e) { got = e }
    assert.strictEqual(got && got.code, 'PREVIEW_FRAGMENT')
    assert.strictEqual(probeCalls, 0)
    const ok = { id: 'm6ok', name: 'm6ok', maxQuality: 'flac', fn: async () => 'https://audio.test/ok.mp3?bitrate=1' }
    const r = await d.fallbackRace([ok], 'kw', { songmid: 'M6C', name: 'm6c' }, '128k', Date.now() + 1000)
    assert.ok(r && r.url.includes('bitrate=1'), '普通参数不得被 bitrate$ 标记误杀')
    assert.ok(probeCalls > 0, '普通链接应进入探针')
  })

  // ---------- M7：全冷却应急探测成功 + 30s 冷却 ----------
  await check('M7', '全冷却瞬态 open 时低频应急探测成功，并恢复熔断；30s 内不重复探测', async () => {
    const mod = fresh({
      raceBudgetMs: 2000, raceBudgetFloorMs: 300,
      raceBudgetPerQuality: { flac: 800, '320k': 500, '128k': 500 },
    })
    const d = mod.__debug
    for (const k of Object.keys(mod.runtimeToggles)) mod.runtimeToggles[k] = (k === 'suyinKuwo')
    const origFn = mod.SOURCE_HANDLERS.suyinKuwo.fn
    const calls = []
    mod.SOURCE_HANDLERS.suyinKuwo.fn = async (platform, id, q) => { calls.push(q); return 'https://audio.test/emergency.flac' }
    try {
      for (let i = 0; i < 3; i++) mod.recordFailure('suyinKuwo', 'flac', { code: 'NETWORK_TIMEOUT' })
      const res = await mod.getUrlWithFallback('kw', { songmid: 'M7', name: 'm7', singer: 'x' }, 'flac')
      assert.deepStrictEqual(calls, ['flac'], `首次应只尝试 flac 一次，实际=${JSON.stringify(calls)}`)
      assert.strictEqual(res.type, 'flac')
      assert.strictEqual(res.subSource, 'suyinKuwo')
      assert.strictEqual(d.breakerMap.get('suyinKuwo').byQuality.flac.breaker.state, 'closed', '成功后应关闭 flac 熔断')

      // 立刻再次把 flac 打开：30s 应急冷却内不得再次探测 flac，应直接降到 320k
      calls.length = 0
      mod.recordFailure('suyinKuwo', 'flac', { code: 'NETWORK_TIMEOUT' })
      mod.recordFailure('suyinKuwo', 'flac', { code: 'NETWORK_TIMEOUT' })
      mod.recordFailure('suyinKuwo', 'flac', { code: 'NETWORK_TIMEOUT' })
      const res2 = await mod.getUrlWithFallback('kw', { songmid: 'M7B', name: 'm7b', singer: 'x' }, 'flac')
      assert.ok(calls.length > 0 && calls[0] === '320k', `30s 内应跳过 flac 探测，实际 calls=${JSON.stringify(calls)}`)
      assert.ok(res2 && res2.url, '降档仍应正常取链')
    } finally {
      mod.SOURCE_HANDLERS.suyinKuwo.fn = origFn
    }
  })

  // ---------- M8：应急探测失败不改账本、不刷新冷却 ----------
  await check('M8', '应急探测失败不刷新 open 冷却/不增 failureCount/不触发半开记账', async () => {
    const mod = fresh({
      raceBudgetMs: 1200, raceBudgetFloorMs: 200,
      raceBudgetPerQuality: { flac: 400, '320k': 250, '128k': 250 },
    })
    const d = mod.__debug
    for (const k of Object.keys(mod.runtimeToggles)) mod.runtimeToggles[k] = (k === 'suyinKuwo')
    const origFn = mod.SOURCE_HANDLERS.suyinKuwo.fn
    const calls = []
    mod.SOURCE_HANDLERS.suyinKuwo.fn = async (platform, id, q) => {
      calls.push(q)
      const e = new Error('boom')
      e.code = mod.ERROR_CODES.NETWORK_ERROR
      throw e
    }
    try {
      for (let i = 0; i < 3; i++) mod.recordFailure('suyinKuwo', 'flac', { code: 'NETWORK_TIMEOUT' })
      const b = d.breakerMap.get('suyinKuwo').byQuality.flac.breaker
      const oldTs = Date.now() - 60000
      b.state = 'open'; b.failureCount = 3; b.lastFailureTime = oldTs
      let got = null
      try { await mod.getUrlWithFallback('kw', { songmid: 'M8', name: 'm8', singer: 'x' }, 'flac') } catch (e) { got = e }
      assert.ok(got, '应失败')
      assert.deepStrictEqual(calls.filter(q => q === 'flac'), ['flac'], '应只应急探测 flac 一次')
      assert.strictEqual(b.state, 'open')
      assert.strictEqual(b.failureCount, 3, `failureCount 不应增加: ${b.failureCount}`)
      assert.strictEqual(b.lastFailureTime, oldTs, `lastFailureTime 不应刷新: ${b.lastFailureTime - oldTs}ms`)
    } finally {
      mod.SOURCE_HANDLERS.suyinKuwo.fn = origFn
    }
  })

  // ---------- M9：429 不参与应急探测 ----------
  await check('M9', '全档 429 限流不触发应急探测（限流只等退避，不绕过）', async () => {
    const mod = fresh({ rateLimitBackoffMs: 600000, raceBudgetPerQuality: { flac: 300, '320k': 300, '128k': 300 }, raceBudgetFloorMs: 200 })
    for (const k of Object.keys(mod.runtimeToggles)) mod.runtimeToggles[k] = (k === 'suyinKuwo')
    const origFn = mod.SOURCE_HANDLERS.suyinKuwo.fn
    const calls = []
    mod.SOURCE_HANDLERS.suyinKuwo.fn = async (platform, id, q) => { calls.push(q); return 'https://audio.test/emergency.flac' }
    try {
      for (const q of ['flac', '320k', '128k']) mod.recordRateLimit('suyinKuwo', q)
      let got = null
      try { await mod.getUrlWithFallback('kw', { songmid: 'M9', name: 'm9', singer: 'x' }, 'flac') } catch (e) { got = e }
      assert.ok(got, '应返回限流失败')
      assert.strictEqual(got.code, 'RATE_LIMIT', `代表码应为 RATE_LIMIT，实际=${got.code}`)
      assert.deepStrictEqual(calls, [], `429 不应发起应急探测，实际=${JSON.stringify(calls)}`)
    } finally {
      mod.SOURCE_HANDLERS.suyinKuwo.fn = origFn
    }
  })

  console.log(`\n===== V1015 机制吸收：${pass} 通过 / ${fails.length} 失败 =====`)
  if (fails.length) process.exitCode = 1
  if (require.main === module) process.exit(fails.length ? 1 : 0)
}

main().catch(e => { console.error(e); process.exit(1) })