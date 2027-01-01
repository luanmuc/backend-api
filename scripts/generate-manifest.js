#!/usr/bin/env node
/**
 * v10.0.0 源接入引擎 v2：从 src/providers/*.js 的单一清单生成派生表并做漂移检查。
 * 生成物：
 *   - src/providers/generated.js           运行期数据表（顺序/计数/探针/开关/故障域/端点/交付平台覆盖）
 *   - src/providers/index.generated.js     显式 require 注册表（兼容 esbuild 静态打包）
 *   - docs/hostkeeper-allow.generated.txt  从 endpoints 派生的 HostKeeper 放行域清单（裸 IP 跳过）
 * 用法：
 *   node scripts/generate-manifest.js           写入生成物
 *   node scripts/generate-manifest.js --check   只检查漂移，漂移退出 1
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PROV_DIR = path.join(ROOT, 'src/providers');
const CROSS_SEARCH_DATA = path.join(PROV_DIR, 'cross-search.data.js');
const GENERATED = path.join(PROV_DIR, 'generated.js');
const INDEX_GENERATED = path.join(PROV_DIR, 'index.generated.js');
const HOSTKEEPER_GENERATED = path.join(ROOT, 'docs/hostkeeper-allow.generated.txt');

function fail(msg) { console.error('[manifest] ' + msg); process.exit(1); }

function loadCrossSearchEndpoints() {
  if (!fs.existsSync(CROSS_SEARCH_DATA)) fail('缺跨平台搜索端点声明 src/providers/cross-search.data.js');
  const data = require(CROSS_SEARCH_DATA);
  const entries = Object.entries(data || {});
  if (!entries.length) fail('cross-search.data.js 为空');
  const out = {};
  for (const [platform, url] of entries) {
    if (typeof url !== 'string' || !/^https?:\/\//.test(url)) fail(`跨平台搜索端点非法: ${platform}=${url}`);
    out[platform] = url;
  }
  return out;
}

function loadManifestFiles() {
  const files = fs.readdirSync(PROV_DIR).filter(f => f.endsWith('.js') && !['index.js', 'index.generated.js', 'generated.js', 'shared-infrastructure.data.js', 'cross-search.data.js'].includes(f)).sort();
  const specs = [];
  for (const f of files) {
    const mod = require(path.join(PROV_DIR, f));
    const items = mod && mod.id ? [mod] : (mod && typeof mod === 'object' ? Object.values(mod) : []);
    for (const s of items) {
      if (!s || !s.id) fail(`${f} 缺少有效 id`);
      specs.push({ spec: s, file: f });
    }
  }
  return specs;
}

function validate(specs) {
  const ids = new Set();
  const groups = new Map();
  for (const { spec: s, file } of specs) {
    if (ids.has(s.id)) fail(`重复 id: ${s.id} (${file})`);
    ids.add(s.id);
    for (const k of ['name', 'lifecycle', 'platforms', 'upstreamGroup', 'faultDomain', 'maxQuality', 'anchors', 'handler']) {
      if (s[k] === undefined || s[k] === null) fail(`${s.id} 缺字段 ${k}`);
    }
    if (!Array.isArray(s.endpoints) || !s.endpoints.length) fail(`${s.id} 缺 endpoints`);
    for (const u of s.endpoints) {
      if (typeof u !== 'string' || !/^https?:\/\//.test(u)) fail(`${s.id} endpoint 非法: ${u}`);
    }
    if (typeof s.handler !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(s.handler)) fail(`${s.id} handler 非法: ${s.handler}`);
    if (!s.probe || !s.probe.tier) fail(`${s.id} 缺 probe.tier`);
    if (!Number.isInteger(s.order) || s.order < 1) fail(`${s.id} 缺 order 正整数`);
    const grp = s.upstreamGroup;
    if (groups.has(grp)) fail(`上游族重复: ${grp} (${groups.get(grp)} / ${s.id})`);
    groups.set(grp, s.id);
    if (s.qualityMap !== undefined) validateQualityMap(s.qualityMap, s.id);
    if (s.deliveryPolicy !== undefined) validateDeliveryPolicy(s.deliveryPolicy, s.id);
  }
}

const QUALITY_KEYS = new Set(['128k', '320k', 'flac', 'flac24bit']);
function validateQualityLeaf(obj, id, path) {
  const keys = Object.keys(obj);
  if (!keys.length) fail(`${id} qualityMap ${path} 为空`);
  for (const k of keys) {
    if (!QUALITY_KEYS.has(k)) fail(`${id} qualityMap ${path} 未知档位 ${k}`);
    const v = obj[k];
    if (typeof v === 'string') { if (!v.trim()) fail(`${id} qualityMap ${path}.${k} 不能为空串`); }
    else if (Array.isArray(v)) { if (!v.length || v.some(x => typeof x !== 'string' || !x.trim())) fail(`${id} qualityMap ${path}.${k} 数组非法`); }
    else fail(`${id} qualityMap ${path}.${k} 必须是字符串或非空字符串数组`);
  }
}
function validateQualityMap(qm, id, path = '') {
  if (!qm || typeof qm !== 'object' || Array.isArray(qm)) fail(`${id} qualityMap 必须是对象`);
  const keys = Object.keys(qm);
  if (!keys.length) fail(`${id} qualityMap 为空`);
  if (keys.some(k => QUALITY_KEYS.has(k))) return validateQualityLeaf(qm, id, path || 'root');
  for (const k of keys) {
    const v = qm[k];
    if (!v || typeof v !== 'object' || Array.isArray(v)) fail(`${id} qualityMap ${path ? path + '.' : ''}${k} 必须是映射对象`);
    validateQualityMap(v, id, path ? path + '.' + k : k);
  }
}
function validateDeliveryPolicy(dp, id) {
  if (!dp || typeof dp !== 'object' || Array.isArray(dp)) fail(`${id} deliveryPolicy 必须是对象`);
  for (const k of Object.keys(dp)) {
    if (k !== 'lossyUrlGuard') fail(`${id} deliveryPolicy 未知字段 ${k}`);
  }
  if (dp.lossyUrlGuard !== undefined && typeof dp.lossyUrlGuard !== 'boolean') fail(`${id} deliveryPolicy.lossyUrlGuard 必须是布尔值`);
}

function hostOf(u) {
  const m = /^https?:\/\/([^/:?#]+)/i.exec(u);
  if (!m) return '';
  return m[1].toLowerCase().replace(/^\[|\]$/g, '');
}
function isIpv4(h) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(h); }
function domainRule(h) {
  // HostKeeper 无法放行裸 IP：只对域名生成精确主机规则（最小放行面）
  return isIpv4(h) ? null : h;
}

function build() {
  const all = loadManifestFiles();
  validate(all);
  const active = all.filter(x => x.spec.lifecycle === 'active').sort((a, b) => a.spec.order - b.spec.order || a.spec.id.localeCompare(b.spec.id));
  const probation = all.filter(x => x.spec.lifecycle === 'probation').sort((a, b) => a.spec.order - b.spec.order || a.spec.id.localeCompare(b.spec.id));
  const ordered = active.concat(probation);
  const ids = ordered.map(x => x.spec.id);
  const summary = {
    registered: ordered.length,
    active: active.length,
    probation: probation.length,
    defaultEnabled: ordered.filter(x => x.spec.defaultEnabled === true).length,
  };
  const probeConfig = {};
  const sourceToggles = {};
  const faultDomains = {};
  const endpoints = {};
  const deliveryPlatform = {};
  const handlerNames = {};
  const qualityMaps = {};
  const deliveryPolicies = {};
  for (const { spec: s } of ordered) {
    if (s.qualityMap) qualityMaps[s.id] = s.qualityMap;
    if (s.deliveryPolicy) deliveryPolicies[s.id] = s.deliveryPolicy;
    handlerNames[s.id] = s.handler;
    probeConfig[s.id] = s.probe;
    sourceToggles[s.id] = s.defaultEnabled === true;
    faultDomains[s.id] = s.faultDomain;
    endpoints[s.id] = s.endpoints.slice();
    if (s.deliveryPlatform) deliveryPlatform[s.id] = s.deliveryPlatform;
  }
  const hostkeeperHosts = new Set();
  const rawIps = new Set();
  for (const { spec: s } of ordered) {
    for (const u of s.endpoints) {
      const h = hostOf(u);
      if (!h) continue;
      if (isIpv4(h)) rawIps.add(h);
      else hostkeeperHosts.add(h);
    }
  }
  const crossSearchEndpoints = loadCrossSearchEndpoints();
  for (const u of Object.values(crossSearchEndpoints)) {
    const h = hostOf(u);
    if (!h) continue;
    if (isIpv4(h)) rawIps.add(h);
    else hostkeeperHosts.add(h);
  }
  const hostkeeperRules = [...hostkeeperHosts].sort();
  const sharedInfrastructure = buildSharedInfrastructure(ordered);
  return { active, probation, ordered, ids, summary, handlerNames, probeConfig, sourceToggles, faultDomains, endpoints, deliveryPlatform, qualityMaps, deliveryPolicies, crossSearchEndpoints, hostkeeperRules, rawIps: [...rawIps].sort(), sharedInfrastructure };
}

// v10.4.0 共享基础设施：按 DNS 实测 hosts 快照反查当前清单中的关联源；
// 只输出仍被端点使用的 host，避免历史域名造成误报。
function buildSharedInfrastructure(ordered) {
  const dataPath = path.join(PROV_DIR, 'shared-infrastructure.data.js');
  const data = fs.existsSync(dataPath) ? require(dataPath) : { observedAt: '', groups: {}, domainExpiry: {} };
  const groups = [];
  for (const [cidr, g] of Object.entries(data.groups || {})) {
    const hosts = {};
    const sourceSet = new Set();
    const hostSources = {};
    for (const [host, ip] of Object.entries(g.hosts || {})) {
      const matched = ordered.filter(x => (x.spec.endpoints || []).some(u => hostOf(u) === host)).map(x => x.spec.id);
      if (!matched.length) continue;
      hosts[host] = ip;
      hostSources[host] = matched;
      for (const id of matched) sourceSet.add(id);
    }
    const sources = ordered.map(x => x.spec.id).filter(id => sourceSet.has(id));
    const faultDomains = [...new Set(ordered.filter(x => sourceSet.has(x.spec.id)).map(x => x.spec.faultDomain))].sort();
    groups.push({ cidr, hosts, hostSources, sources, faultDomains, note: g.note || '' });
  }
  return { observedAt: data.observedAt || '', groups, domainExpiry: data.domainExpiry || {} };
}

function renderGenerated(data) {
  const payload = {
    version: 2,
    order: data.ids,
    activeIds: data.active.map(x => x.spec.id),
    probationIds: data.probation.map(x => x.spec.id),
    summary: data.summary,
    handlerNames: data.handlerNames,
    sourceToggles: data.sourceToggles,
    probeConfig: data.probeConfig,
    faultDomains: data.faultDomains,
    endpoints: data.endpoints,
    deliveryPlatform: data.deliveryPlatform,
    qualityMaps: data.qualityMaps,
    deliveryPolicies: data.deliveryPolicies,
    crossSearchEndpoints: data.crossSearchEndpoints,
    hostkeeperRules: data.hostkeeperRules,
    rawIpEndpoints: data.rawIps,
    sharedInfrastructure: data.sharedInfrastructure,
  };
  return '// AUTO-GENERATED by scripts/generate-manifest.js — 请勿手改；改 src/providers/*.js 后运行 npm run manifest:gen\n' +
    'module.exports = ' + JSON.stringify(payload, null, 2) + ';\n';
}

function renderIndexGenerated(data) {
  const req = (x) => `  require('./${x.file.split(path.sep).join('/')}')`;
  return '// AUTO-GENERATED by scripts/generate-manifest.js — 请勿手改\n' +
    'const active = [\n' + data.active.map(req).join(',\n') + '\n];\n' +
    'const probation = require(\'./55-probation.js\');\n' +
    'module.exports = { active, probation, all: active.concat(Object.values(probation)) };\n';
}

function renderHostkeeper(data) {
  const lines = [
    '# AUTO-GENERATED by lx-music-source scripts/generate-manifest.js — 请勿手改',
    '# 来源：src/providers/*.js 的 endpoints 与 cross-search.data.js；HostKeeper 只支持域名，裸 IP 端点单独列在末尾注释。',
    ...data.hostkeeperRules,
    '',
  ];
  if (data.rawIps.length) lines.push('# raw-ip endpoints (not representable in hosts allowlist): ' + data.rawIps.join(', '));
  return lines.join('\n') + '\n';
}

function main() {
  const data = build();
  const outputs = [
    [GENERATED, renderGenerated(data)],
    [INDEX_GENERATED, renderIndexGenerated(data)],
    [HOSTKEEPER_GENERATED, renderHostkeeper(data)],
  ];
  if (process.argv.includes('--check')) {
    const drifted = [];
    for (const [f, want] of outputs) {
      const got = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
      if (got !== want) drifted.push(path.relative(ROOT, f));
    }
    if (drifted.length) {
      console.error('[manifest] 生成物漂移：' + drifted.join(', ') + '；请运行 npm run manifest:gen');
      process.exit(1);
    }
    console.log(`[manifest] OK：${data.summary.registered} 源（active ${data.summary.active} / probation ${data.summary.probation} / 默认开启 ${data.summary.defaultEnabled}），HostKeeper 规则 ${data.hostkeeperRules.length} 条`);
    return;
  }
  for (const [f, want] of outputs) fs.writeFileSync(f, want);
  console.log(`[manifest] 已生成 ${outputs.length} 个文件：${data.summary.registered} 源 / HostKeeper ${data.hostkeeperRules.length} 条规则（裸 IP ${data.rawIps.length} 个跳过）`);
}

if (require.main === module) main();
module.exports = { build, validate, hostOf };
