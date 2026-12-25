#!/usr/bin/env node
/**
 * 全源全接口深度巡检（v8.5 沉淀自 2026-11-06 v8.4 巡检）
 *
 * 与 scripts/probe.js 的区别：
 * - probe.js：端点连通/结构巡检（CI 每日跑，写 README_HEALTH）——只回答"端点活着没"
 * - 本脚本：源级取链巡检——真实调用每个源的 fn(platform, id, quality, songInfo)，
 *   拿到直链后做 Range 可播校验，回答"这个源现在能不能真的出可播链接"
 *
 * 用法：
 *   node scripts/source-audit.js            # 表格输出
 *   node scripts/source-audit.js --json     # JSON 输出（供机器消费/对比基线）
 *   node scripts/source-audit.js --only=kw  # 只测某平台
 *
 * 基线：docs/SOURCE_AUDIT.md（每次巡检后对照并更新）
 */
const http = require('http');
const https = require('https');
const path = require('path');

const SRC = path.resolve(__dirname, '..', 'lx-source.js');
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').split('=')[1] || '';
const JSON_OUT = process.argv.includes('--json');
const INCLUDE_PROBATION = process.argv.includes('--include-probation');
// v8.17：--quick = 只测「启用中的源」各 1 首固定样例，供每日巡检抽样用（不做全量）
const QUICK = process.argv.includes('--quick');
const TIMEOUT = 9000;
const FOLLOW_MAX = 5;

// ---- mock 宿主：真实网络转发（支持 302 跟随，避免 wyOuter 类源被误判）----
let requestHandler = null;
function realRequest(url, opts, cb) {
  const visit = (u, depth) => {
    const lib = String(u).startsWith('https') ? https : http;
    const req = lib.request(u, {
      method: (opts && opts.method) || 'GET',
      headers: (opts && opts.headers) || {},
      timeout: TIMEOUT,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && depth < FOLLOW_MAX) {
        res.resume();
        return visit(new URL(res.headers.location, u).toString(), depth + 1);
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => cb(null, {
        statusCode: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf-8'),
        url: u,
      }));
    });
    req.on('timeout', () => { req.destroy(); cb(new Error('timeout'), null); });
    req.on('error', e => cb(e, null));
    if (opts && opts.body) req.write(opts.body);
    req.end();
  };
  try { visit(String(url), 0); } catch (e) { cb(e, null); }
}

globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '2.6.0', env: 'mobile',
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: realRequest,
  on(name, handler) { if (name === 'request') requestHandler = handler; },
  send() {},
};

const realLog = console.log;
console.log = () => {};
const mod = require(SRC);
console.log = realLog;

// 全开开关：默认关闭的源也要纳入巡检（结论用于判断"开启值不值"）
// --quick 例外：每日抽样只测真实启用的源，否则等于给用户不用的源发请求。
if (!QUICK) for (const k of Object.keys(mod.runtimeToggles)) mod.runtimeToggles[k] = true;

// v9.1.4：探测歌收敛到 scripts/lib/probe-songs.js（与 probe 的 payload 校验共用一份）。
// 此前两处各写一份《晴天》id —— wy 的 id 就出现过 186016（VIP 无 url）与 2652820720 两种写法，
// 两个巡检用不同的歌，结论无法互相对照。
const { songOfSource, idOfSource } = require('./lib/probe-songs.js');

// v9.1.6：删掉 `isKwPlayDirect`。它原本用来把 ".php / kwplay 直链" 排除在 Range 验真之外，
// 但两次收紧（先整串搜 `kwplay`、后只看 origin+path）都只是在猜"这类链不能验"，
// 实测星海 `lx/api/kwplay.php` 带 Range 直接 206 + audio/mpeg，可播却常年被标 skipped。
// 现在的口径是：出链一律验真，rangeCheck 回出状态码 + content-type，假绿天然暴露。

// v10.3.1：可播判定必须同时满足「Range/整包 2xx + 音频类型或音频魔数」。
// 旧实现只回 `状态码 content-type` 字符串，调用方无脑写 ok:true（2026-12-23 审计实锤：
// 5 个源 ok:true 实际是 400/403/TIMEOUT/520 或 206 但 content-type 非音频）。
// 多跳 3xx 递归跟随，读前 1024 字节校验 fLaC/ID3/MP3/WAV/MP4/OGG 魔数。
const AUDIO_MAGIC = (buf) => {
  if (!buf || buf.length < 4) return '';
  const a4 = buf.toString('ascii', 0, 4);
  if (a4 === 'fLaC') return 'fLaC';
  if (buf.toString('ascii', 0, 3) === 'ID3') return 'ID3';
  if (a4 === 'RIFF' && buf.length >= 12 && buf.toString('ascii', 8, 12) === 'WAVE') return 'WAV';
  if (a4 === 'OggS') return 'OGG';
  if (buf.length >= 8 && buf.toString('ascii', 4, 8) === 'ftyp') return 'MP4';
  if (buf[0] === 0xFF && (buf[1] & 0xE0) === 0xE0) return 'MP3';
  return '';
};

function isAudioContentType(ct) {
  return /^(audio\/|application\/(octet-stream|ogg|flac|mp4|mpeg))|audio|mpeg|flac/i.test(String(ct || ''));
}

function inspectPlayable(url, depth = 0) {
  return new Promise((resolve) => {
    if (!url || !/^https?:\/\//.test(String(url))) return resolve({ ok: false, detail: 'NO_URL' });
    if (depth > FOLLOW_MAX) return resolve({ ok: false, detail: 'TOO_MANY_REDIRECTS' });
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    let parsed;
    try { parsed = new URL(String(url)); } catch (e) { return fin({ ok: false, detail: 'BAD_URL' }); }
    const lib = parsed.protocol === 'https:' ? https : http;
    let req;
    try {
      req = lib.get(parsed.toString(), {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) Mobile', Range: 'bytes=0-1023', 'Accept-Encoding': 'identity' },
        timeout: 6000,
      }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          let nxt;
          try { nxt = new URL(res.headers.location, parsed.toString()).toString(); } catch (e) { return fin({ ok: false, detail: `${res.statusCode} BAD_REDIRECT` }); }
          return inspectPlayable(nxt, depth + 1).then(fin);
        }
        const status = res.statusCode;
        const ct = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
        const chunks = [];
        let got = 0;
        const finish = () => {
          const buf = Buffer.concat(chunks);
          const magic = AUDIO_MAGIC(buf);
          const looksAudio = isAudioContentType(ct) || !!magic;
          const ok = (status === 206 || status === 200) && looksAudio;
          const label = `${status} ${ct || '-'}${magic ? ` [${magic}]` : ''}`;
          fin({ ok, detail: label, status, ct, magic });
        };
        res.on('data', (c) => {
          if (done) return;
          const remain = 1024 - got;
          if (remain > 0) { chunks.push(c.slice(0, remain)); got += Math.min(c.length, remain); }
          if (got >= 1024) {
            const finishAndClose = finish;
            finishAndClose();
            try { res.destroy(); } catch (e) {}
          }
        });
        res.on('end', () => { if (!done) finish(); });
        res.on('error', () => { if (!done) fin({ ok: false, detail: 'STREAM_ERROR' }); });
      });
      req.on('timeout', () => { req.destroy(); fin({ ok: false, detail: 'TIMEOUT' }); });
      req.on('error', () => fin({ ok: false, detail: 'ERR' }));
    } catch (e) { fin({ ok: false, detail: 'ERR' }); }
  });
}

// 只有直接运行才巡检；被 require 时不得打网络、不得 exit。
if (require.main === module) (async () => {
  const rows = [];
  // v8.17 quick 模式：每个启用源 1 首，不做全量、不测未启用源
  if (QUICK) {
    for (const h of Object.values(mod.SOURCE_HANDLERS || {})) {
      if (h.lifecycle === 'probation') continue;
      if (mod.runtimeToggles[h.id] !== true) continue;
      if (ONLY && !(h.platforms || []).includes(ONLY)) continue;
      // v9.2：多平台源必须逐平台各测一条。旧实现只取 platforms[0]，
      // 而 suyinKuwo 声明 kw/wy/tx/mg/kg、在 tx:1/mg:1/kg:1 都是链首位，
      // 这三个平台的首选源此前从未被巡检覆盖（实测 2026-11-21）。
      for (const plat of (ONLY ? [ONLY] : (h.platforms || []))) {
        const song = songOfSource(h.id, plat);
        const idVal = idOfSource(h.id, plat);
        if (!song || !idVal) continue;
        const t0 = Date.now();
        try {
          const url = await h.fn(plat, idVal, '128k', song);
          const host = (String(url).match(/^(https?:\/\/[^/]+)/) || [, ''])[1];
          const chk = await inspectPlayable(String(url));
          if (!chk.ok) {
            rows.push({ src: h.id, plat, ok: false, code: 'NOT_PLAYABLE', host, playable: chk.detail, msg: `可播校验失败(${chk.detail})`, ms: Date.now() - t0 });
            continue;
          }
          rows.push({ src: h.id, plat, ok: true, code: 'OK', host, playable: chk.detail, ms: Date.now() - t0 });
        } catch (e) {
          const msg = String((e && e.message) || e);
          const code = (msg.match(/^([A-Z_]+):/) || [, 'ERR'])[1];
          rows.push({ src: h.id, plat, ok: false, code, msg: msg.slice(0, 100), ms: Date.now() - t0 });
        }
      }
    }
    if (JSON_OUT) realLog(JSON.stringify({ checkedAt: new Date().toISOString(), total: rows.length, ok: rows.filter(r => r.ok).length, rows }, null, 2));
    else {
      realLog('\n=== 每日出链抽样（每启用源 1 首 128k）===');
      for (const r of rows) realLog(`${r.src.padEnd(16)} | ${r.plat} | ${r.ok ? '✅' : '❌'} | ${String(r.code).padEnd(14)} | ${(r.ok ? (r.host || '') : r.msg).slice(0, 48)} | ${r.ms}ms`);
      realLog(`\n统计：${rows.filter(r => r.ok).length}/${rows.length} 可用`);
    }
    const strict = process.argv.includes('--strict');
    process.exit(strict && rows.some(r => !r.ok) ? 1 : 0);
    return;
  }
  const platforms = ONLY ? [ONLY] : ['kw', 'wy', 'tx', 'mg', 'kg'];
  for (const plat of platforms) {
    const chain = mod.buildSourceChain(plat, '128k');
    for (const h of chain) {
      const song = songOfSource(h.id, plat);
      const idVal = idOfSource(h.id, plat);
      if (!song || !idVal) continue; // v9.1.4：探测歌缺失时跳过该源，不拿空 id 硬打上游
      const t0 = Date.now();
      try {
        const url = await h.fn(plat, idVal, '128k', song);
        const host = (String(url).match(/^(https?:\/\/[^/]+)/) || [, ''])[1];
        const chk = await inspectPlayable(String(url));
        if (!chk.ok) {
          rows.push({ src: h.id, plat, ok: false, code: 'NOT_PLAYABLE', host, playable: chk.detail, msg: `可播校验失败(${chk.detail})`, ms: Date.now() - t0 });
          continue;
        }
        rows.push({ src: h.id, plat, ok: true, code: 'OK', host, playable: chk.detail, ms: Date.now() - t0 });
      } catch (e) {
        const msg = String((e && e.message) || e);
        const code = (msg.match(/^([A-Z_]+):/) || [, 'ERR'])[1];
        rows.push({ src: h.id, plat, ok: false, code, msg: msg.slice(0, 100), ms: Date.now() - t0 });
      }
    }
  }

  if (INCLUDE_PROBATION) {
    for (const h of Object.values(mod.SOURCE_HANDLERS)) {
      if (h.lifecycle !== 'probation') continue;
      if (ONLY && !h.platforms.includes(ONLY)) continue;
      const plat = ONLY || h.platforms[0];
      const song = songOfSource(h.id, plat);
      const idVal = idOfSource(h.id, plat);
      if (!song || !idVal) continue; // v9.1.4：探测歌缺失时跳过该源，不拿空 id 硬打上游
      const t0 = Date.now();
      try {
        const url = await h.fn(plat, idVal, '128k', song);
        const chk = await inspectPlayable(String(url));
        if (!chk.ok) {
          rows.push({ src: h.id, plat, probation: true, ok: false, code: 'NOT_PLAYABLE', host: (String(url).match(/^(https?:\/\/[^/]+)/) || [, ''])[1], playable: chk.detail, msg: `可播校验失败(${chk.detail})`, ms: Date.now() - t0 });
          continue;
        }
        rows.push({ src: h.id, plat, probation: true, ok: true, code: 'OK', host: (String(url).match(/^(https?:\/\/[^/]+)/) || [, ''])[1], playable: chk.detail, ms: Date.now() - t0 });
      } catch (e) {
        const msg = String((e && e.message) || e);
        const code = (msg.match(/^([A-Z_]+):/) || [, 'ERR'])[1];
        rows.push({ src: h.id, plat, probation: true, ok: false, code, msg: msg.slice(0, 100), ms: Date.now() - t0 });
      }
    }
  }

  if (JSON_OUT) {
    realLog(JSON.stringify({ checkedAt: new Date().toISOString(), total: rows.length, ok: rows.filter(r => r.ok).length, rows }, null, 2));
    process.exit(0);
  }
  realLog('\n=== 全源深度巡检（128k 固定歌 晴天）===');
  realLog('源 | 平台 | 结果 | 码 | 域名/原因 | 可播 | 耗时');
  for (const r of rows) {
    realLog(`${r.src.padEnd(16)} | ${r.plat} | ${r.ok ? '✅' : '❌'} | ${String(r.code).padEnd(14)} | ${(r.ok ? (r.host || '') : r.msg).slice(0, 48).padEnd(48)} | ${String(r.playable || '').slice(0, 22)} | ${r.ms}ms`);
  }
  realLog(`\n统计：${rows.filter(r => r.ok).length}/${rows.length} 可用`);
  // v8.9：巡检完成后强制退出——HTTP keep-alive agent 会挂住事件循环，不加 exit 进程常驻。
  // 退出码：默认 0（巡检是信息性输出，死源属常态）；`--strict` 时有任一源不可用则返回 1（供 CI 门禁用）
  const strict = process.argv.includes('--strict');
  process.exit(strict && rows.some(r => !r.ok) ? 1 : 0);
})();
