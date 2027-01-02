#!/usr/bin/env node
/**
 * v9.9.1（2026-12-18）念心 12 秒试听专项回归：交付前真实性闸门的三条缺口 + 全档片段兜底时长下限（P7~P11）。
 *
 * 真实取证（云端 curl 直连 mcp.nianxinxz.com，2026-12-18）：
 *  - 念心 kg 通道把 kg hash 映射到酷我 CDN，同一首歌会间歇返回两种链接：
 *    `.../resource/...` 整曲（《海阔天空》324.9s / 320kbps / 13MB）与
 *    `.../lx/re...` 试听（12.040545s / 48kbps / 76,766B），后者还会很快 404。
 *  - 旧闸门在「原曲时长缺失」（App `songInfo.interval` 为 null 且检索期无 durationHint）时
 *    比例判据整条跳过，实测 12.8s 片段被判 ok:true 当整曲交付（无「试听」标）。
 *  - 旧闸门探针 3s 超时即「拿不准就放行」，慢节点下片段同样能过关。
 *  - 且 B 方案全档片段兜底没有时长下限：12s 片段也会被标「试听版」交付；
 *    现由 `fragmentFallbackMinSec=30` 兜底（已知片段 <30s 宁可报 PREVIEW_FRAGMENT 失败）。
 *
 * 本用例用**合成 MP3 帧**（有效期时长、无版权音频）起本地 Range 服务，直接驱动
 * `src/core/15-verify.js` 的 verifyDelivery，另加产物静态锚点防回退。
 */
'use strict'

const path = require('path')
const fs = require('fs')
const http = require('http')
const assert = require('assert')
const { execFileSync } = require('child_process')

const ROOT = path.resolve(__dirname, '..', '..')

// 用仓库自带真实宿主桩：probeAudioDelivery 走 lx.request（真 http + Range），
// 不能只塞一个会抛错的 request —— 那会让所有用例退化成「探针无结论」。
const { createHost } = require(path.join(ROOT, 'tools', 'live', 'host.js'))
createHost({})
const verify = require(path.join(ROOT, 'src', 'core', '15-verify.js'))

let checks = 0
let failures = 0
const rec = (id, name, got, want) => {
  try {
    assert.deepStrictEqual(got, want)
    checks++
    console.log(`  ✓ [${id}] ${name}`)
  } catch (e) {
    failures++
    console.error(`  ✗ [${id}] ${name}\n     got=${JSON.stringify(got)} want=${JSON.stringify(want)}`)
  }
}
const recTrue = (id, name, cond, detail) => {
  if (cond) { checks++; console.log(`  ✓ [${id}] ${name}`) }
  else { failures++; console.error(`  ✗ [${id}] ${name}\n     ${detail || ''}`) }
}

// MPEG1 Layer3 128kbps 44.1kHz 无 CRC 立体声：帧长 417B，n 帧 ≈ 时长
const FRAME = 417
function buildMp3(seconds) {
  const frames = Math.max(1, Math.round((seconds * 128000) / 8 / FRAME))
  const buf = Buffer.alloc(frames * FRAME)
  for (let i = 0; i < frames; i++) {
    const o = i * FRAME
    buf[o] = 0xff; buf[o + 1] = 0xfb; buf[o + 2] = 0x90; buf[o + 3] = 0x64
  }
  return buf
}

// v10.14.1：酷我 lx 试听实测形态——裸 ADTS AAC（44.1kHz，约 51kbps，12.04s ≈ 76,766B）。
// 单帧 148B = 7B 固定头 + 141B 负载；帧头按 ADTS 规范构造，足够让解析器量出时长。
function buildAac(seconds) {
  const frameLen = 148
  const frames = Math.max(1, Math.round((seconds * 44100) / 1024))
  const buf = Buffer.alloc(frames * frameLen)
  for (let i = 0; i < frames; i++) {
    const o = i * frameLen
    buf[o] = 0xff; buf[o + 1] = 0xf1; buf[o + 2] = 0x50; buf[o + 3] = 0x80
    buf[o + 4] = (frameLen >> 3) & 0xff
    buf[o + 5] = ((frameLen & 7) << 5) | 0x1f
    buf[o + 6] = 0xfc
  }
  return buf
}

function serve(buf, delayMs) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const send = () => {
        const range = req.headers.range
        if (range) {
          const m = /bytes=(\d+)-(\d*)/.exec(range)
          const start = Number(m[1])
          const end = m[2] ? Number(m[2]) : buf.length - 1
          res.writeHead(206, {
            'Content-Type': 'audio/mpeg',
            'Content-Range': `bytes ${start}-${end}/${buf.length}`,
            'Content-Length': end - start + 1,
          })
          res.end(buf.slice(start, end + 1))
        } else {
          res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': buf.length })
          res.end(buf)
        }
      }
      if (delayMs) setTimeout(send, delayMs)
      else send()
    })
    server.listen(0, '127.0.0.1', () => resolve(server))
  })
}

const urlOf = (server) => `http://127.0.0.1:${server.address().port}/f.mp3`

;(async () => {
  console.log('v9.9.1 念心 12 秒试听闸门回归')

  // P1：有原曲时长 → 比例判据（既有行为，防回退）
  {
    const s = await serve(buildMp3(12), 0)
    const out = await verify.verifyDelivery(urlOf(s), { songInfo: { name: '海阔天空', singer: 'Beyond', interval: '05:24' }, quality: '320k' })
    s.close()
    rec('P1', '12s 片段 + interval 05:24 → PREVIEW_FRAGMENT（原曲 324s）', [out.ok, out.code, /原曲 324s/.test(out.reason)], [false, 'PREVIEW_FRAGMENT', true])
  }

  // P2：缺原曲时长 → 绝对下限兜底（本次修复核心）
  {
    const s = await serve(buildMp3(12), 0)
    const out = await verify.verifyDelivery(urlOf(s), { songInfo: { name: '海阔天空', singer: 'Beyond' }, quality: '320k' })
    s.close()
    rec('P2', '12s 片段 + 无 interval → PREVIEW_FRAGMENT（整曲可信下限 45s，medium）', [out.ok, out.code, out.evidence, /整曲可信下限/.test(out.reason)], [false, 'PREVIEW_FRAGMENT', 'medium', true])
  }

  // P3：整曲不误杀（无 interval 的 200s 交付必须放行）
  {
    const s = await serve(buildMp3(200), 0)
    const out = await verify.verifyDelivery(urlOf(s), { songInfo: { name: '海阔天空', singer: 'Beyond' }, quality: '128k' })
    s.close()
    rec('P3', '200s 整曲 + 无 interval → 放行（不误杀）', [out.ok, Math.round(out.realDurationSec)], [true, 200])
  }

  // P4：慢节点（首探 3s 必超时，重试 8s 拿到）→ 仍要拦下片段，不能回到「超时即放行」
  {
    const s = await serve(buildMp3(12), 3500)
    const t0 = Date.now()
    const out = await verify.verifyDelivery(urlOf(s), { songInfo: { name: '海阔天空', singer: 'Beyond', interval: '05:24' }, quality: '320k' })
    const ms = Date.now() - t0
    s.close()
    rec('P4', '首探超时 → 8s 重试后照拦 12s 片段', [out.ok, out.code, ms >= 3000], [false, 'PREVIEW_FRAGMENT', true])
  }

  // P5：两次探针都无结论 → 放行但必须带 unverified（链层据此跳过 6h 成功缓存）
  {
    const child = `
      const http = require('http');
      const { createHost } = require(${JSON.stringify(path.join(ROOT, 'tools', 'live', 'host.js'))});
      createHost({ verifyTimeoutMs: 120, verifyRetryTimeoutMs: 150 });
      const v = require(${JSON.stringify(path.join(ROOT, 'src', 'core', '15-verify.js'))});
      const FRAME = 417; const frames = 460; const buf = Buffer.alloc(frames * FRAME);
      for (let i = 0; i < frames; i++) { const o = i * FRAME; buf[o] = 0xff; buf[o+1] = 0xfb; buf[o+2] = 0x90; buf[o+3] = 0x64; }
      const s = http.createServer((req, res) => { setTimeout(() => { res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': buf.length }); res.end(buf); }, 600); });
      s.listen(0, '127.0.0.1', async () => {
        const url = 'http://127.0.0.1:' + s.address().port + '/f.mp3';
        const out = await v.verifyDelivery(url, { songInfo: { name: '海阔天空', singer: 'Beyond' }, quality: '128k' });
        process.stdout.write(JSON.stringify(out));
        s.close();
      });
    `
    let parsed = {}
    try {
      const raw = execFileSync(process.execPath, ['-e', child], { encoding: 'utf8', timeout: 20000 })
      parsed = JSON.parse(raw)
    } catch (e) {
      parsed = { error: String(e.message) }
    }
    rec('P5', '两次探针均无结论 → ok:true + unverified:true（放行但标记未验真）', [parsed.ok, parsed.unverified], [true, true])
  }

  // P12~P15（v10.14.1）：裸 ADTS AAC 12 秒试听——旧实现嗅探落 content-type 兜底 durationSec=null，
  // 无 interval 时三条判据全跳过直接 ok:true 交付无「试听」标（2026-12-27 真机截图《后海里没有海》）。
  {
    const aac = buildAac(12)
    const server = await new Promise((resolve) => {
      const s = http.createServer((req, res) => {
        const range = req.headers.range
        const m = range && /bytes=(\d+)-(\d*)/.exec(range)
        const start = m ? Number(m[1]) : 0
        const end = m && m[2] ? Math.min(Number(m[2]), aac.length - 1) : aac.length - 1
        res.writeHead(m ? 206 : 200, {
          'Content-Type': 'audio/x-aac',
          'Content-Range': `bytes ${start}-${end}/${aac.length}`,
          'Content-Length': end - start + 1,
        })
        res.end(aac.slice(start, end + 1))
      })
      s.listen(0, '127.0.0.1', () => resolve(s))
    })
    const url = `http://127.0.0.1:${server.address().port}/preview.aac`
    const outNoInterval = await verify.verifyDelivery(url, { songInfo: { name: '后海里没有海 (DJ河马版)', singer: '何小北' }, quality: 'flac' })
    rec('P12', '12s ADTS AAC + 无 interval → PREVIEW_FRAGMENT（不再无标记放行）', [outNoInterval.ok, outNoInterval.code, outNoInterval.evidence, Math.round(outNoInterval.realDurationSec)], [false, 'PREVIEW_FRAGMENT', 'medium', 12])
    const outWithInterval = await verify.verifyDelivery(url, { songInfo: { name: '后海里没有海 (DJ河马版)', singer: '何小北', interval: '03:19' }, quality: 'flac' })
    rec('P13', '12s ADTS AAC + interval 03:19 → PREVIEW_FRAGMENT 并带真实时长', [outWithInterval.ok, outWithInterval.code, /原曲 199s/.test(outWithInterval.reason), Math.round(outWithInterval.realDurationSec)], [false, 'PREVIEW_FRAGMENT', true, 12])
    server.close()
  }

  // P14：200s 整曲 ADTS AAC（同样无 interval）→ 放行，不误杀
  {
    const aac = buildAac(200)
    const server = await new Promise((resolve) => {
      const s = http.createServer((req, res) => {
        const range = req.headers.range
        const m = range && /bytes=(\d+)-(\d*)/.exec(range)
        const start = m ? Number(m[1]) : 0
        const end = m && m[2] ? Math.min(Number(m[2]), aac.length - 1) : aac.length - 1
        res.writeHead(m ? 206 : 200, {
          'Content-Type': 'audio/x-aac',
          'Content-Range': `bytes ${start}-${end}/${aac.length}`,
          'Content-Length': end - start + 1,
        })
        res.end(aac.slice(start, end + 1))
      })
      s.listen(0, '127.0.0.1', () => resolve(s))
    })
    const out = await verify.verifyDelivery(`http://127.0.0.1:${server.address().port}/full.aac`, { songInfo: { name: '海阔天空', singer: 'Beyond' }, quality: 'flac' })
    server.close()
    rec('P14', '200s 整曲 ADTS AAC + 无 interval → 放行且时长≈200s', [out.ok, Math.round(out.realDurationSec)], [true, 200])
  }

  // P15：无原曲时长 + 无法解析容器但体积仅 76KB（内容头声称 audio/x-aac）→ 字节保底仍拦
  {
    const tiny = Buffer.alloc(76766, 0x41)
    const server = await new Promise((resolve) => {
      const s = http.createServer((req, res) => {
        res.writeHead(206, { 'Content-Type': 'audio/x-aac', 'Content-Range': `bytes 0-${tiny.length - 1}/${tiny.length}`, 'Content-Length': tiny.length })
        res.end(tiny)
      })
      s.listen(0, '127.0.0.1', () => resolve(s))
    })
    const out = await verify.verifyDelivery(`http://127.0.0.1:${server.address().port}/tiny.aac`, { songInfo: { name: '海阔天空', singer: 'Beyond' }, quality: 'flac' })
    server.close()
    rec('P15', '无原曲时长 + 76,766B 无法解析流（audio/x-aac）→ 体积保底拦 PREVIEW_FRAGMENT', [out.ok, out.code, out.evidence], [false, 'PREVIEW_FRAGMENT', 'medium'])
  }

  // P6：产物静态锚点（防回退到旧实现）
  {
    const bundle = fs.readFileSync(path.join(ROOT, 'lx-source.js'), 'utf8')
    recTrue('P6a', '产物含 verifyMinPlausibleSec 默认 45', bundle.includes('verifyMinPlausibleSec') && /verifyMinPlausibleSec[^;]{0,80}: 45/.test(bundle))
    recTrue('P6b', '产物含未验真跳过成功缓存分支', bundle.includes('delMeta.unverified'))
    recTrue('P6c', '产物含探针重试超时配置', bundle.includes('verifyRetryTimeoutMs'))
    recTrue('P6d', '产物含 unverified 元数据回传', bundle.includes('unverified: !!(verdict && verdict.unverified)'))
    recTrue('P6e', '产物含兜底下限 fragmentFallbackMinSec 默认 30', /fragmentFallbackMinSec[^;]{0,90}: 30/.test(bundle))
    recTrue('P6f', '产物含兜底按已知时长过滤片段（f.dur < minFragSec）', bundle.includes('typeof f.dur === "number"') && bundle.includes('f.dur < minFragSec'))
    recTrue('P6g', '产物含片段真实时长回传（fragmentDurationSec / dur: fragDur）', bundle.includes('fragmentDurationSec') && bundle.includes('dur: fragDur'))
  }

  // P7~P11：B 方案「全档片段兜底」时长下限（v9.9.1 补丁）
  // 走整条 lx-source.js 链路（suyinKuwo 单源 + 合成音频字节 + 零外网），验证「短于下限宁可报错」。
  const runChain = (opts) => {
    const o = Object.assign({
      cfg: {}, toggles: ['suyinKuwo'], audioSec: 12, mode: 'suyin', platform: 'kw', quality: 'flac',
      song: { name: '海阔天空', singer: 'Beyond', duration: 271000, songmid: 'nxchain01' },
    }, opts || {})
    const script = `
      const SRC = ${JSON.stringify(path.join(ROOT, 'lx-source.js'))};
      globalThis.__lxSourceConfig = Object.assign({
        rateWindowMax: 100000, maxConcurrency: 99, rateWindowMs: 3600000, healthCheckIntervalMs: 3600000,
        verifyTimeoutMs: 400, verifyDelivery: true, fragmentFallback: true
      }, ${JSON.stringify(o.cfg)});
      let handler = null;
      const mp3 = (sec) => { const f = Math.max(1, Math.round(sec * 44100 / 1152)); const b = Buffer.alloc(48); b[0]=0xFF; b[1]=0xFB; b[2]=0x90; b[3]=0x64; b.write('Xing', 36, 'ascii'); b.writeUInt32BE(1, 40); b.writeUInt32BE(f, 44); return b; };
      const AUDIO_SEC = ${o.audioSec};
      const MODE = ${JSON.stringify(o.mode)};
      const json = (x) => ({ statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(x) });
      const aac = (sec) => { const len = 148, n = Math.max(1, Math.round(sec * 44100 / 1024)); const b = Buffer.alloc(n * len); for (let i = 0; i < n; i++) { const o = i * len; b[o]=0xFF; b[o+1]=0xF1; b[o+2]=0x50; b[o+3]=0x80; b[o+4]=(len>>3)&0xFF; b[o+5]=((len&7)<<5)|0x1F; b[o+6]=0xFC; } return b; };
      const audioResp = () => ({ statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/' + Math.max(84972, Math.round(AUDIO_SEC * 16000)) }, body: mp3(AUDIO_SEC) });
      const aacPreview = () => { const b = aac(12); return { statusCode: 206, headers: { 'content-type': 'audio/x-aac', 'content-range': 'bytes 0-32767/' + b.length }, body: b.slice(0, 32768) }; };
      const full320 = () => { const b = mp3(199); return { statusCode: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': 'bytes 0-1023/7989495' }, body: b }; };
      globalThis.lx = {
        EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
        version: '2.0.0', env: 'mobile',
        utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
        request(url, opts, cb) {
          const u = String(url);
          let r;
          if (u.includes('audio.test')) r = audioResp();
          else if (MODE === 'nianxin' && u.includes('music.nxinxz.com/kw.php')) r = /level=lossless/.test(u) ? aacPreview() : full320();
          else if (MODE === 'hw') r = json({ code: 200, data: { url: 'https://audio.test/a.mp3', format: 'mp3', bitrate: 128 } });
          else if (MODE === 'trialMark') r = json({ code: 200, data: { url: 'https://audio.test/a.mp3?bitrate$1', format: 'mp3', bitrate: 128 } });
          else if (MODE === 'luoyue') r = json({ code: 0, message: '访问成功', data: { songMID: '0039MnYb0qxYhV', kbps: 128, link: 'https://audio.test/preview_demo.mp3', url: 'https://audio.test/preview_demo.mp3' } });
          else r = json({ code: 200, data: { url: 'https://audio.test/a.mp3' } });
          setTimeout(() => cb(null, Object.assign({ headers: {}, body: '', url: u }, r)), 1);
        },
        on(n, h) { if (n === 'request') handler = h; }, send() {}
      };
      delete require.cache[require.resolve(SRC)];
      const m = require(SRC);
      for (const k of Object.keys(m.runtimeToggles)) m.runtimeToggles[k] = ${JSON.stringify(o.toggles)}.includes(k);
      Promise.resolve()
        .then(() => handler({ action: 'musicUrl', source: ${JSON.stringify(o.platform)}, info: { type: ${JSON.stringify(o.quality)}, musicInfo: ${JSON.stringify(o.song)} } }))
        .then(x => { process.stdout.write('\\n__NXJSON__' + JSON.stringify({ ok: true, url: x && x.url, type: x && x.type, subSourceName: x && x.subSourceName, fragment: !!(x && x.fragment) })); process['exit'](0); })
        .catch(e => { process.stdout.write('\\n__NXJSON__' + JSON.stringify({ ok: false, code: (e && e.code) || '', message: String((e && e.message) || '').slice(0, 300) })); process['exit'](0); });
    `
    try {
      const raw = execFileSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 40000 })
      const i = raw.lastIndexOf('__NXJSON__')
      return JSON.parse(raw.slice(i + '__NXJSON__'.length))
    } catch (e) {
      return { ok: false, code: 'CHILD_ERROR', message: String(e.message || e).slice(0, 200) }
    }
  }

  // P7：默认下限 30s：12s 片段连「试听版」都不交付，直接按失败返回
  {
    const out = runChain({ audioSec: 12 })
    rec('P7', '全档只有 12s 片段（< 30s 兜底下限）→ 不交付，报 PREVIEW_FRAGMENT', [out.ok, out.code], [false, 'PREVIEW_FRAGMENT'])
  }

  // P8：35s 片段（≥30s 且 <45s 整曲下限）→ 仍按 B 方案标「试听版」交付
  // v9.15.0：suyinKuwo 是搜索匹配源（identityStrict）会拒绝片段兜底，改由非搜索源 helloworldKw 覆盖
  {
    const out = runChain({ audioSec: 35, toggles: ['helloworldKw'], mode: 'hw' })
    rec('P8', '35s 片段（≥30s）→ 仍按 B 方案交付并标「试听版」', [out.ok, /试听版/.test(String(out.subSourceName || '')), out.fragment], [true, true, true])
  }

  // P9：无原曲时长时同样生效（45s 绝对下限判片段 → 12s 不交付）
  {
    const out = runChain({ audioSec: 12, song: { name: '海阔天空', singer: 'Beyond', songmid: 'nxchain02' } })
    rec('P9', '无原曲时长 + 12s → 仍判 PREVIEW_FRAGMENT 且不交付', [out.ok, out.code], [false, 'PREVIEW_FRAGMENT'])
  }

  // P10：fragmentFallbackMinSec=0 → 关闭下限，回到旧行为（12s 也标试听版交付）
  {
    const out = runChain({ audioSec: 12, cfg: { fragmentFallbackMinSec: 0 }, toggles: ['helloworldKw'], mode: 'hw' })
    rec('P10', 'fragmentFallbackMinSec=0（关闭下限）→ 12s 片段仍按旧行为标「试听版」交付', [out.ok, /试听版/.test(String(out.subSourceName || ''))], [true, true])
  }

  // P16（v10.14.1）：完整链路复现真机路径——仅念心源、无 interval、请求 FLAC，念心 FLAC 返回 12s AAC 试听，
  // 验真识别并拒收 → 自动降档 320k 拿到整曲；不再把 12 秒试听标成 FLAC 交付。
  {
    const out = runChain({
      mode: 'nianxin', toggles: ['nianxinMcp'], platform: 'kw', quality: 'flac', audioSec: 12,
      song: { name: '后海里没有海 (DJ河马版)', singer: '何小北', songmid: '676726381', rid: '676726381' },
    })
    rec('P16', '无 interval + 念心 FLAC 给 12s AAC 试听 → 拒收并降档 320k 整曲（fragment=false）', [out.ok, out.type, out.subSourceName, out.fragment], [true, '320k', '念心MCP', false])
  }

  // P11：时长未知的片段（handler 侧试听标记，如落月 tx 试听链）→ 不误杀，仍按试听版交付
  {
    const out = runChain({
      mode: 'luoyue', toggles: ['luoyueTx'], platform: 'tx', quality: '128k', audioSec: 12,
      song: { name: '晴天', singer: '周杰伦', duration: 269000, songmid: '0039MnYb0qxYhV' },
    })
    rec('P11', '时长未知（handler 试听标记）→ 不受下限影响，仍标「试听版」交付（不误杀）', [out.ok, /试听版/.test(String(out.subSourceName || ''))], [true, true])
  }

  // P21（R178）：酷我 bitrate$0/$1 是明确试听标记（实测 6.3s），虽无探针时长，
  // 也不得被当成「时长未知」绕过 fragmentFallbackMinSec=30 按试听版交付。
  {
    const out = runChain({
      mode: 'trialMark', toggles: ['helloworldKw'], platform: 'kw', quality: '320k', audioSec: 6,
      song: { name: '只为见你一面 (合唱律动版)', singer: '小行哥', duration: 199000, songmid: '939056485' },
    })
    rec('P21', 'bitrate$1 明确试听标记（无时长）→ 不按试听版兜底交付，报 PREVIEW_FRAGMENT', [out.ok, out.code], [false, 'PREVIEW_FRAGMENT'])
  }

  // P17~P20（v10.19.0 / F-08）：短原曲（<90s）不得成为验真空档。
  {
    const short60 = { name: '短歌', singer: '测试', duration: 60000, songmid: 'short01' }
    const short30 = { name: '更短歌', singer: '测试', duration: 30000, songmid: 'short02' }
    const p17 = runChain({ audioSec: 12, quality: '320k', song: short60 })
    rec('P17', '原曲 60s 交付 12s 片段 → 仍判 PREVIEW_FRAGMENT 不交付', [p17.ok, p17.code], [false, 'PREVIEW_FRAGMENT'])
    const p18 = runChain({ audioSec: 60, quality: '320k', song: short60 })
    rec('P18', '原曲 60s 交付 60s 整曲 → 正常交付（不误杀短歌）', [p18.ok, p18.fragment], [true, false])
    const p19 = runChain({ audioSec: 12, quality: '320k', song: short30 })
    rec('P19', '原曲 30s 交付 12s 片段 → 仍判 PREVIEW_FRAGMENT 不交付', [p19.ok, p19.code], [false, 'PREVIEW_FRAGMENT'])
    const p20 = runChain({ audioSec: 28, quality: '320k', song: short30 })
    rec('P20', '原曲 30s 交付 28s 整曲 → 正常交付（短原曲自适应阈值不误杀）', [p20.ok, p20.fragment], [true, false])
  }

  console.log(`\n念心 12 秒闸门回归：${checks} passed, ${failures} failed`)
  // M9：只有 require.main 时才真正退出；被 require 时只置退出码。
  if (failures) process.exitCode = 1
  if (require.main === module) process.exit(failures ? 1 : 0)
})()