#!/usr/bin/env node
/**
 * v10.0.0 HostKeeper 白名单派生检查：读取 docs/hostkeeper-allow.generated.txt 的域名，
 * 对照 HostKeeper allow-default.list 的规则，报告未覆盖域名（或 --write 追加缺失规则）。
 * 用法：
 *   node scripts/check-hostkeeper-allow.js [--target /path/allow-default.list] [--write]
 * 未显式给 --target 且默认路径不存在时只做生成物自检并 exit 0（CI/容器可不带 HostKeeper 仓）。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const GEN = path.join(ROOT, 'docs/hostkeeper-allow.generated.txt');
const DEFAULT_TARGET = process.env.HOSTKEEPER_ALLOW || '/home/user/HostKeeper/repo/allow-default.list';

function parseRules(text) {
  return text.split('\n').map(l => l.replace(/#.*$/, '').trim()).filter(Boolean);
}
function coveredByRule(host, rule) {
  if (rule.startsWith('*.')) {
    const suffix = rule.slice(2);
    return host === suffix || host.endsWith('.' + suffix);
  }
  return host === rule;
}
function main() {
  const args = process.argv.slice(2);
  const ti = args.indexOf('--target');
  const explicit = ti >= 0;
  const target = explicit ? args[ti + 1] : DEFAULT_TARGET;
  const write = args.includes('--write');
  const rulesGen = parseRules(fs.readFileSync(GEN, 'utf8'));
  if (!fs.existsSync(target)) {
    if (explicit) { console.error(`[hostkeeper] 目标不存在: ${target}`); process.exit(1); }
    console.log(`[hostkeeper] 生成清单 ${rulesGen.length} 个域名（目标 ${target} 不存在，跳过对照）`);
    return;
  }
  const list = parseRules(fs.readFileSync(target, 'utf8'));
  const missing = rulesGen.filter(h => !list.some(r => coveredByRule(h, r)));
  if (!missing.length) {
    console.log(`[hostkeeper] OK：${rulesGen.length} 个音源端点域名均被 allow-default.list 覆盖`);
    return;
  }
  if (write) {
    const marker = '\n# v10.0.0 音源端点自动派生补漏（scripts/check-hostkeeper-allow.js --write）\n';
    fs.appendFileSync(target, marker + missing.join('\n') + '\n');
    console.log(`[hostkeeper] 已追加 ${missing.length} 条缺失放行规则: ${missing.join(', ')}`);
    return;
  }
  console.error(`[hostkeeper] allow-default.list 缺少 ${missing.length} 条音源端点域名：${missing.join(', ')}`);
  console.error('[hostkeeper] 运行 node scripts/check-hostkeeper-allow.js --write 可自动补入');
  process.exit(1);
}
if (require.main === module) main();
module.exports = { coveredByRule, parseRules };
