#!/usr/bin/env node
/**
 * v10.19.0（SF-10）：运行期硬编码外呼主机门禁。
 * 扫 src/**\/*.js（排除 generated 产物）中字符串里的 http(s) 主机，要求每个主机都落在
 * generated.hostkeeperRules ∪ rawIpEndpoints 中；仅对明确不外呼的 Referer/资源前缀/注释
 * 保留显式白名单。新增端点必须先写进 src/providers/*.js 并重生成 manifest，防止绕过 HostKeeper。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const gen = require(path.join(ROOT, 'src/providers/generated.js'));
const ALLOWED = new Set([...(gen.hostkeeperRules || []), ...(gen.rawIpEndpoints || [])]);
// 非外呼主机白名单：只做请求头 Referer、或作为返回值拼给 App 的封面前缀（源侧不发请求）。
const NON_OUTBOUND = Object.freeze({
  'y.qq.com': 'QQ 搜索请求头 Referer',
  'y.migu.cn': '咪咕请求头 Referer',
  'img2.kuwo.cn': '歌词接口封面短路径拼接前缀（返回给 App，不由源侧外呼）',
});

function stripComments(src) {
  let out = '', i = 0, mode = 'code';
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (mode === 'code') {
      if (c === '/' && n === '/') { mode = 'line'; i += 2; continue; }
      if (c === '/' && n === '*') { mode = 'block'; i += 2; continue; }
      if (c === "'") mode = 'sq';
      else if (c === '"') mode = 'dq';
      else if (c === '`') mode = 'tpl';
      out += c; i++; continue;
    }
    if (mode === 'line') { if (c === '\n') { mode = 'code'; out += c; } i++; continue; }
    if (mode === 'block') { if (c === '*' && n === '/') { mode = 'code'; i += 2; continue; } if (c === '\n') out += c; i++; continue; }
    if (mode === 'sq' || mode === 'dq' || mode === 'tpl') {
      const close = mode === 'sq' ? "'" : (mode === 'dq' ? '"' : '`');
      if (c === '\\') { out += c + (n || ''); i += 2; continue; }
      if (c === close) mode = 'code';
      out += c; i++; continue;
    }
  }
  return out;
}

function walk(dir, acc = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (f.endsWith('.js') && !f.endsWith('.generated.js')) acc.push(p);
  }
  return acc;
}

const missing = new Map();
const files = walk(path.join(ROOT, 'src'));
for (const file of files) {
  const text = stripComments(fs.readFileSync(file, 'utf8'));
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    for (const m of lines[i].matchAll(/https?:\/\/([a-z0-9.-]+(?::\d+)?)/gi)) {
      const host = m[1].toLowerCase().replace(/:\d+$/, '');
      if (ALLOWED.has(host) || Object.prototype.hasOwnProperty.call(NON_OUTBOUND, host)) continue;
      if (!missing.has(host)) missing.set(host, []);
      missing.get(host).push(`${path.relative(ROOT, file)}:${i + 1}`);
    }
  }
}

if (missing.size) {
  console.error('[host-audit] 发现未登记在 provider manifest / HostKeeper 的外呼主机：');
  for (const [host, where] of missing) console.error(`  - ${host} @ ${where.slice(0, 4).join(', ')}`);
  console.error('请把端点写入 src/providers/<id>.js（或 cross-search.data.js）并运行 npm run manifest:gen；确属非外呼主机请登记到 scripts/host-audit.js 的 NON_OUTBOUND。');
  if (require.main === module) process.exit(1);
  else process.exitCode = 1;
}
console.log(`[host-audit] OK：${files.length} 个源码文件，外呼主机全部落入 ${gen.hostkeeperRules.length} 条 HostKeeper 规则 / ${(gen.rawIpEndpoints || []).length} 个裸 IP / ${Object.keys(NON_OUTBOUND).length} 个非外呼白名单`);
module.exports = { stripComments };
