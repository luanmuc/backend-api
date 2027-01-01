#!/usr/bin/env node
/**
 * R165 音质全流程修复回归（零外网）：
 * 1) 竞速：慢速真无损（300ms）不得被快速降档候选（10ms / 600ms 旧窗口）抢跑；
 * 2) 竞速：分批启动尚未跑到的精确源也必须等待；搜索降档候选不得按窗口提前结算；
 * 3) 置信度：mp3/audio 无码率证据、flac 仅响应头 → unknown，m4a 总字节+时长 → estimated；
 * 4) admit：未验真放行 → qualityConfidence=unknown（不回落 exact）；
 * 5) 端到端：探针超时未验真交付返回 qualityConfidence=unknown，不伪装精确档。
 */
'use strict'
const assert = require('assert')
const path = require('path')
const SRC = path.join(__dirname, '../../lx-source.js')
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

let requestHandler = null
let probeMode = 'ok'
const flac = (sec, sr = 48000) => {
  const b = Buffer.alloc(64)
  b.write('fLaC', 0, 'ascii'); b[4] = 0x80; b[7] = 34
  b[18] = (sr >> 12) & 0xFF; b[19] = (sr >> 4) & 0xFF; b[20] = (sr & 0x0F) << 4
  const t = Math.round(sec * sr)
  b[21] = Math.floor(t / 4294967296) & 0x0F; b[22] = Math.floor(t / 16777216) & 0xFF
  b[23] = Math.floor(t / 65536) & 0xFF; b[24] = Math.floor(t / 256) & 0xFF; b[25] = t & 0xFF
  return b
}
function installLx() {
  globalThis.lx = {
    EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
    version: '2.0.0', env: 'mobile',
    utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
    request(url, opts, cb) {
      requestHandler(url, opts, cb)
      return () => {}
    },
    on(n, h) { if (n === 'request') globalThis.__handler = h }, send() {},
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
    verifyTimeoutMs: 40,
    raceBudgetMs: 1200,
    raceBudgetPerQuality: 1200,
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

async function main() {
  await check('R165-1', '慢速真无损(300ms)不被快速降档(10ms)在旧 200ms 窗口抢跑', async () => {
    const { __debug: d } = fresh()
    const launchers = [
      { handler: {}, run: async () => { await sleep(10); return { url: 'https://audio.test/fast.mp3', source: 'fastDowngrade', exactQuality: false } } },
      { handler: {}, run: async () => { await sleep(300); return { url: 'https://audio.test/exact.flac', source: 'slowExact', exactQuality: true } } },
    ]
    const r = await d.raceFirst(launchers, { batchSize: 2, matchWaitMs: 100, deadline: Date.now() + 2000 })
    assert.strictEqual(r.source, 'slowExact', `胜者应为 slowExact，实际=${r.source}`)
    assert.strictEqual(r.exactQuality, true)
  })

  await check('R165-2', '分批尚未启动的精确源也算未完成，不得提前结算降档候选', async () => {
    const { __debug: d } = fresh()
    const launchers = [
      { handler: {}, run: async () => { await sleep(5); return { url: 'https://audio.test/fast.mp3', source: 'fastDowngrade', exactQuality: false } } },
      { handler: {}, run: async () => { await sleep(50); return { url: 'https://audio.test/exact.flac', source: 'laterBatchExact', exactQuality: true } } },
    ]
    const r = await d.raceFirst(launchers, { batchSize: 1, staggerMs: 40, matchWaitMs: 100, deadline: Date.now() + 2000 })
    assert.strictEqual(r.source, 'laterBatchExact', `胜者应为 laterBatchExact，实际=${r.source}`)
  })

  await check('R165-3', '搜索降档候选不得按 matchWaitMs 抢跑慢速主源真无损', async () => {
    const { __debug: d } = fresh()
    const launchers = [
      { handler: { id: 's', matchMode: 'search' }, run: async () => { await sleep(5); return { url: 'https://audio.test/fast.mp3', source: 'searchDowngrade', exactQuality: false } } },
      { handler: { id: 'p', matchMode: 'id' }, run: async () => { await sleep(250); return { url: 'https://audio.test/exact.flac', source: 'slowPrimaryExact', exactQuality: true } } },
    ]
    const r = await d.raceFirst(launchers, { batchSize: 2, matchWaitMs: 80, deadline: Date.now() + 2000 })
    assert.strictEqual(r.source, 'slowPrimaryExact', `胜者应为 slowPrimaryExact，实际=${r.source}`)
  })

  await check('R165-4', '无码率证据的头探测 mp3/audio/flac 置信度必须 unknown，有证据才 exact/estimated', async () => {
    const { __debug: d } = fresh()
    assert.strictEqual(d.qualityConfidenceOf({ format: 'mp3', bitrateKbps: null }, 200), 'unknown')
    assert.strictEqual(d.qualityConfidenceOf({ format: 'audio', bitrateKbps: null }, 200), 'unknown')
    assert.strictEqual(d.qualityConfidenceOf({ format: 'flac', bitrateKbps: null }, 200), 'unknown')
    assert.strictEqual(d.qualityConfidenceOf({ format: 'mp3', bitrateKbps: 128 }, 200), 'exact')
    assert.strictEqual(d.qualityConfidenceOf({ format: 'flac', bitsPerSample: 16 }, 200), 'exact')
    assert.strictEqual(d.qualityConfidenceOf({ format: 'm4a', bitrateKbps: null, totalBytes: 8000000 }, 200), 'estimated')
  })

  await check('R165-5', 'admit 未验真放行置信度为 unknown，不回落 exact', async () => {
    const { __debug: d } = fresh()
    const adm = d.admit({ probe: { ok: true, unverified: true, reason: 'timeout' }, songInfo: { name: 'x' }, quality: 'flac' })
    assert.strictEqual(adm.verdict, 'PASS')
    assert.strictEqual(adm.qualityConfidence, 'unknown')
  })

  await check('R165-6', '探针超时未验真交付：标签置信度 unknown，且不写成功缓存', async () => {
    const mod = fresh({ raceBudgetMs: 600, raceBudgetPerQuality: 600 })
    const d = mod.__debug
    let calls = 0
    requestHandler = (url, opts, cb) => {
      calls++
      const u = String(url)
      if (opts && opts.binary) return setTimeout(() => cb(Object.assign(new Error('probe network timeout'), { code: 'NETWORK_ERROR' }), null), 1) // 探针网络错误 → ok:null 未定论 → unverified
      setTimeout(() => {
        if (u.includes('audio.test')) return cb(null, {
          statusCode: 206,
          headers: { 'content-type': 'audio/flac', 'content-range': 'bytes 0-1023/45000000' },
          body: flac(269.7),
          url: u,
        })
        cb(null, {
          statusCode: 200,
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ message: '音乐链接：https://cdn.test/audio.test/r165.mp3\n歌名：晴天\n歌手：周杰伦\n时长：269.7' }),
        })
      }, 1)
    }
    for (const k of Object.keys(mod.runtimeToggles)) mod.runtimeToggles[k] = (k === 'suyinKuwo')
    const song = { name: '晴天', singer: '周杰伦', duration: 269700 }
    const r1 = await mod.getUrlWithFallback('kw', song, 'flac').catch(e => ({ err: e }))
    assert.ok(r1 && r1.url, `应放行未验真交付: ${r1 && r1.err && r1.err.code}`)
    assert.strictEqual(r1.qualityConfidence, 'unknown', `qualityConfidence=${r1.qualityConfidence}`)
    const firstCalls = calls
    const r2 = await mod.getUrlWithFallback('kw', song, 'flac').catch(e => ({ err: e }))
    assert.ok(r2 && r2.url)
    assert.ok(calls > firstCalls, `未验真结果不得写成功缓存，calls ${firstCalls}→${calls}`)
  })

  console.log(`\n===== R165 音质全流程修复回归：${pass} 通过 / ${fails.length} 失败 =====`)
  return fails.length
}
if (require.main === module) {
  main().then(failed => process.exit(failed ? 1 : 0)).catch(e => { console.error(e); process.exit(1) })
}
