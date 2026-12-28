#!/usr/bin/env node
/**
 * v10.16.0 机制吸收回归（N1~N12，来自第三方音源包分析）：
 * 1) 体积—时长/期望体积一致性校验；2) 加密容器/解密接口后缀早拒；
 * 3) URL 过期时间感知缓存 TTL；4) 精确试听 URL 词根补充。
 * 零外网：mock lx.request + 假音频 Range 响应。
 */
'use strict'

const assert = require('assert')
const path = require('path')
const SRC = path.join(__dirname, '../../lx-source.js')
const MATCH = path.join(__dirname, '../../src/core/09-match.js')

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
  if (u.includes('trunc.flac')) return { statusCode: 206, headers: { 'content-type': 'audio/flac', 'content-range': 'bytes 0-1023/8388608' }, body: flac(200) }
  if (u.includes('ok.flac')) return { statusCode: 206, headers: { 'content-type': 'audio/flac', 'content-range': 'bytes 0-1023/28311552' }, body: flac(200) }
  if (u.includes('downgrade.mp3')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/8388608' }, body: mp3(200) }
  if (u.includes('tiny.mp3')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/300000' }, body: mp3(200) }
  if (u.includes('normal.mp3')) return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/3200000' }, body: mp3(200) }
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

async function main() {
  // ---------- N1：期望体积不足 → TRUNCATED_MEDIA ----------
  await check('N1', '交付 FLAC 体积 8MB 远低于 meta._qualitys.flac 期望 30M → TRUNCATED_MEDIA', async () => {
    const { __debug: d } = fresh()
    const song = { name: '晴天', singer: '周杰伦', duration: 200, meta: { _qualitys: { flac: { size: '30M' } } } }
    const r = await d.verifyDelivery('https://audio.test/trunc.flac', { songInfo: song, quality: 'flac' })
    assert.ok(r && r.ok === false, '应返回 TRUNCATED_MEDIA')
    assert.strictEqual(r.code, 'TRUNCATED_MEDIA', `code=${r.code}`)
    assert.ok(/体积/.test(String(r.reason)), r.reason)
  })

  await check('N2', '期望体积 30M、实际 27MB 落在宽松容差内 → 放行', async () => {
    const { __debug: d } = fresh()
    const song = { name: '晴天', singer: '周杰伦', duration: 200, meta: { _qualitys: { flac: { size: '30M' } } } }
    const r = await d.verifyDelivery('https://audio.test/ok.flac', { songInfo: song, quality: 'flac' })
    assert.ok(r && r.ok === true, `应放行: ${JSON.stringify(r)}`)
  })

  await check('N3', '请求 FLAC 实交付 320k MP3（8MB），按交付档查期望体积，不误杀降档候选', async () => {
    const { __debug: d } = fresh()
    const song = { name: '晴天', singer: '周杰伦', duration: 200, meta: { _qualitys: { flac: { size: '30M' }, '320k': { size: '8M' } } } }
    const r = await d.verifyDelivery('https://audio.test/downgrade.mp3', { songInfo: song, quality: 'flac' })
    assert.ok(r && r.ok === true, `降档候选应放行: ${JSON.stringify(r)}`)
    assert.strictEqual(r.quality, '320k')
  })

  await check('N4', '兼容旧 _types 对象（顶层）期望体积校验', async () => {
    const { __debug: d } = fresh()
    const song = { name: '晴天', singer: '周杰伦', duration: 200, _types: { flac: { size: '30MB' } } }
    const r = await d.verifyDelivery('https://audio.test/trunc.flac', { songInfo: song, quality: 'flac' })
    assert.ok(r && r.ok === false && r.code === 'TRUNCATED_MEDIA', `应拒: ${r && r.code}`)
  })

  await check('N5', '无期望体积时，200s/300KB（约 12kbps）体积极不合理 → TRUNCATED_MEDIA', async () => {
    const { __debug: d } = fresh()
    const song = { name: '晴天', singer: '周杰伦', duration: 200 }
    const r = await d.verifyDelivery('https://audio.test/tiny.mp3', { songInfo: song, quality: '128k' })
    assert.ok(r && r.ok === false, '应返回 TRUNCATED_MEDIA')
    assert.strictEqual(r.code, 'TRUNCATED_MEDIA', `code=${r.code}`)
    assert.ok(/kbps|码率/.test(String(r.reason)), r.reason)
  })

  await check('N6', '正常 128k（200s/3.2MB）不被体积/码率一致性误杀', async () => {
    const { __debug: d } = fresh()
    const song = { name: '晴天', singer: '周杰伦', duration: 200, meta: { _qualitys: { '128k': { size: '3.2M' } } } }
    const r = await d.verifyDelivery('https://audio.test/normal.mp3', { songInfo: song, quality: '128k' })
    assert.ok(r && r.ok === true, `应放行: ${JSON.stringify(r)}`)
    assert.strictEqual(r.quality, '128k')
  })

  // ---------- N7~N9：加密容器 / 解密接口 / 精确试听早拒 ----------
  for (const [id, name, url, code] of [
    ['N7', '.mflac 加密容器在 Range 探针前直接 NOT_AUDIO', 'https://audio.test/enc.mflac', 'NOT_AUDIO'],
    ['N8', 'action=decrypt 解密接口在探针前直接 NOT_AUDIO', 'https://audio.test/download?action=decrypt&id=1', 'NOT_AUDIO'],
    ['N9', 'trial / _30 / short 精确试听 URL 在探针前判 PREVIEW_FRAGMENT 并保留 fragmentUrl', 'https://audio.test/track_trial.mp3', 'PREVIEW_FRAGMENT'],
  ]) {
    await check(id, name, async () => {
      // 精确试听早拒遵循 previewUrlPreFilter 开关（默认关闭，V23a 守旧语义）
      const { __debug: d } = fresh(id === 'N9' ? { previewUrlPreFilter: true } : {})
      const h = { id: 'n' + id, name: 'n' + id, maxQuality: 'flac', fn: async () => url }
      let got = null
      try { await d.fallbackRace([h], 'kw', { songmid: id, name: id }, 'flac', Date.now() + 1000) }
      catch (e) { got = e }
      assert.ok(got, `应抛 ${code}`)
      assert.strictEqual(got.code, code, `code=${got.code}`)
      assert.strictEqual(probeCalls, 0, `不应发 Range 探针，实际 ${probeCalls} 次`)
      if (code === 'PREVIEW_FRAGMENT') assert.ok(String(got.fragmentUrl || '').includes('track_trial'), '应保留 fragmentUrl')
    })
  }

  await check('N10', '精确试听词根不误杀 industrial 等含 trial 子串的普通 URL', async () => {
    const match = require(MATCH)
    assert.strictEqual(match.isPreviewFragmentUrl('https://cdn.example.com/industrial_song.mp3'), false)
    assert.strictEqual(match.isPreviewFragmentUrl('https://cdn.example.com/song_30.flac?token=1'), true)
    assert.strictEqual(match.isPreviewFragmentUrl('https://cdn.example.com/short.mp3'), true)
    assert.strictEqual(match.isPreviewFragmentUrl('https://cdn.example.com/audition.mp3'), true)
    const { __debug: d } = fresh()
    const h = { id: 'n10', name: 'n10', maxQuality: 'flac', fn: async () => 'https://audio.test/industrial_song.mp3' }
    const r = await d.fallbackRace([h], 'kw', { songmid: 'N10', name: 'n10' }, '128k', Date.now() + 1000)
    assert.ok(r && r.url.includes('industrial_song'), '普通词根应进入探针并交付')
    assert.ok(probeCalls > 0)
  })

  // ---------- N11~N12：URL 过期时间感知缓存 TTL ----------
  await check('N11', 'URL expires 剩余 10 分钟：高音质缓存 TTL 收敛到 10 分钟；≤30s 不缓存', async () => {
    const { __debug: d } = fresh()
    const realNow = Date.now
    const t0 = 1700000000000
    try {
      Date.now = () => t0
      d.successCache.clear()
      const exp10m = Math.floor((t0 + 10 * 60 * 1000) / 1000)
      d.setCachedUrl('k10m', `https://audio.test/a.flac?expires=${exp10m}`, 'flac', 's', 'kw')
      assert.ok(d.successCache.get('k10m'), '写入时应在缓存中')
      Date.now = () => t0 + 11 * 60 * 1000
      assert.strictEqual(d.successCache.get('k10m'), null, '11 分钟后应过期（不能沿用 30 分钟）')

      Date.now = () => t0
      const exp10s = Math.floor((t0 + 10 * 1000) / 1000)
      d.setCachedUrl('k10s', `https://audio.test/b.flac?expires=${exp10s}`, 'flac', 's', 'kw')
      assert.strictEqual(d.successCache.get('k10s'), null, '剩余 ≤30s 不应写入缓存')
    } finally { Date.now = realNow }
  })

  await check('N12', '普通 URL 维持原档位 TTL：低音质 6h 内命中、超过 6h 失效；过期参数不污染无过期 URL', async () => {
    const { __debug: d } = fresh()
    const realNow = Date.now
    const t0 = 1700000000000
    try {
      Date.now = () => t0
      d.successCache.clear()
      d.setCachedUrl('k6h', 'https://audio.test/c.mp3', '128k', 's', 'kw')
      Date.now = () => t0 + 5 * 60 * 60 * 1000
      assert.ok(d.successCache.get('k6h'), '5h 应仍命中')
      Date.now = () => t0 + 6 * 60 * 60 * 1000 + 1000
      assert.strictEqual(d.successCache.get('k6h'), null, '超过 6h 应失效')
    } finally { Date.now = realNow }
  })

  console.log(`\n===== V1016 机制吸收：${pass} 通过 / ${fails.length} 失败 =====`)
  if (fails.length) process.exitCode = 1
  if (require.main === module) process.exit(fails.length ? 1 : 0)
}

main().catch(e => { console.error(e); process.exit(1) })