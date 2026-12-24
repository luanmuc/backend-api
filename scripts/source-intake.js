#!/usr/bin/env node
/**
 * scripts/source-intake.js —— v10.8.0 候选源准入体检流水线
 *
 * 把「社区/网盘发现一个候选源」到「人工决定是否登记」之间的手工步骤收敛成一条可重复命令：
 *   1) 读取候选脚本（本地路径或 http/https URL）；
 *   2) 在受限 vm 沙箱里 mock 宿主加载（不接触 Node 的 fs/process/require，超时 3s）；
 *   3) 静态提取 + 与现有 manifest / endpoint-registry / HostKeeper allow 比对；
 *   4) 输出闸门结果、冲突项、新域名、provider 草稿骨架与下一步命令（文本或 --json）。
 *
 * 说明：本脚本只做**准入前体检**，不替代真实取链（source-audit）与人工契约裁决；
 *       L2 真实网络验证仍必须按 SOURCE_LIFECYCLE.md 的增源七步执行。
 *
 * 用法：
 *   node scripts/source-intake.js <脚本路径|URL> [--id <providerId>] [--json] [--out <file>]
 *
 * 退出码：0 = 体检完成（无论结论是 reject/manual/intake-ready）；1 = 抓取/参数/内部错误。
 * 无第三方依赖；require 时不读取网络、不加载 lx-source.js 产物。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { Buffer } = require('buffer');
const { staticExtract, fetchUrl } = require('./candidate-audit.js');
const { ENDPOINTS } = require('./endpoint-registry.js');
const manifest = require('../src/providers/index.js');
const { BUDGET } = require('./source-inventory.js');

const ROOT = path.join(__dirname, '..');
const PLATFORM_SET = new Set(['kw', 'wy', 'tx', 'kg', 'mg', 'au']);
const QUALITY_ORDER = ['128k', '320k', 'flac', 'flac24bit'];
const ID_RE = /^[A-Za-z][A-Za-z0-9_]*$/;

function hostOf(url) {
  try { return new URL(String(url).replace(/\{[^}]+\}/g, 'x')).hostname.toLowerCase(); }
  catch (_) {
    const m = String(url).match(/^https?:\/\/([^/:?#]+)/i);
    return m ? m[1].toLowerCase() : '';
  }
}

function readAllowDomains() {
  const p = path.join(ROOT, 'docs', 'hostkeeper-allow.generated.txt');
  try {
    return fs.readFileSync(p, 'utf8').split(/\r?\n/)
      .map(s => s.trim()).filter(s => s && !s.startsWith('#')).map(s => s.toLowerCase());
  } catch (_) { return []; }
}

function buildExistingDomains() {
  const map = new Map();
  const add = (url, source) => {
    const h = hostOf(url);
    if (!h) return;
    if (!map.has(h)) map.set(h, new Set());
    map.get(h).add(source || 'endpoint-registry');
  };
  for (const p of (manifest.all || [])) {
    for (const u of (p.endpoints || [])) add(u, p.id);
  }
  for (const e of (ENDPOINTS || [])) {
    if (e.sources && e.sources.length) for (const s of e.sources) add(e.url, s);
    else add(e.url, 'tool');
  }
  return map;
}

function suggestId(input, staticResult, explicitId) {
  if (explicitId) return String(explicitId).trim();
  const base = path.basename(String(input || '').split(/[?#]/)[0]).replace(/\.[a-z0-9]+$/i, '');
  const text = `${staticResult.name || ''} ${base}`;
  const ascii = text.match(/[A-Za-z][A-Za-z0-9_]{2,}/g);
  if (ascii && ascii.length) {
    const first = ascii.find(x => !/^(https?|js|source|music|index)$/i.test(x));
    if (first) return first.slice(0, 40);
  }
  return 'candidate';
}

/**
 * 受限 vm 沙箱 mock 宿主加载：不暴露 process/require/fs/fetch，timers 立即执行且有时间上限。
 * 返回结构与 candidate-audit.mockLoadScript 基本一致，便于对照。
 */
function mockLoadInVm(scriptCode) {
  const sentEvents = [];
  let hasRequestHandler = false;
  let timerSeq = 0;
  const lx = {
    EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
    version: '1.2.0',
    env: {},
    utils: {
      buffer: {
        from: (data, enc) => Buffer.from(data, enc),
        bufToString: (buf, enc) => Buffer.from(buf).toString(enc),
      },
    },
    request(url, opts, cb) {
      if (typeof cb === 'function') cb(null, { statusCode: 200, headers: {}, body: '', url: String(url) });
    },
    on(name, handler) { if (name === 'request') hasRequestHandler = true; },
    send(name, payload) { sentEvents.push({ name, payload }); },
  };
  const sandbox = {
    console: { log() {}, warn() {}, error() {}, info() {} },
    lx,
    Buffer,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    atob: (s) => Buffer.from(String(s), 'base64').toString('binary'),
    btoa: (s) => Buffer.from(String(s), 'binary').toString('base64'),
    setTimeout(fn) {
      if (typeof fn === 'function') { try { fn(); } catch (_) {} }
      return ++timerSeq;
    },
    clearTimeout() {},
    setInterval() { return ++timerSeq; },
    clearInterval() {},
  };
  let error = null;
  try {
    const ctx = vm.createContext(sandbox, { name: 'source-intake-mock' });
    vm.runInContext(String(scriptCode), ctx, { filename: 'candidate-source.js', timeout: 3000 });
  } catch (e) {
    error = e && e.message ? e.message : String(e);
  }
  return { ok: !error, error, sentEvents, hasRequestHandler };
}

function actionsFromEvents(sentEvents) {
  const actions = new Set();
  let sourceCount = 0;
  for (const ev of (sentEvents || [])) {
    if (!ev || ev.name !== 'inited' || !ev.payload || typeof ev.payload !== 'object') continue;
    const sources = ev.payload.sources;
    if (sources && typeof sources === 'object') {
      for (const s of Object.values(sources)) {
        sourceCount++;
        if (s && Array.isArray(s.actions)) for (const a of s.actions) actions.add(a);
      }
    }
  }
  return { sourceCount, actions: [...actions] };
}

function evaluateCandidate({ input, code, id, existingDomains, allowDomains, manifestList }) {
  const staticResult = staticExtract(String(code || ''));
  staticResult.scriptLength = String(code || '').length;
  const loadResult = mockLoadInVm(code);
  const reported = actionsFromEvents(loadResult.sentEvents);
  const staticPlatforms = (staticResult.platforms || []).filter(p => PLATFORM_SET.has(p));
  const platforms = [...new Set(staticPlatforms)];
  const staticActions = staticResult.actions || [];
  const actions = [...new Set([...reported.actions, ...staticActions])];
  const suggestedId = suggestId(input, staticResult, id);
  const all = manifestList || manifest.all || [];
  const existingIds = new Set(all.map(p => p.id));
  const domMap = existingDomains || buildExistingDomains();
  const allow = allowDomains || readAllowDomains();

  const idConflict = existingIds.has(suggestedId);
  const domainConflicts = [];
  for (const h of (staticResult.apiBases || [])) {
    const host = String(h).toLowerCase();
    if (domMap.has(host)) {
      domainConflicts.push({ domain: host, existingSources: [...domMap.get(host)].sort() });
    }
  }
  const newDomains = [];
  const coveredDomains = [];
  for (const h of (staticResult.apiBases || [])) {
    const host = String(h).toLowerCase();
    const covered = allow.some(d => host === d || host.endsWith('.' + d));
    if (covered) coveredDomains.push(host);
    else if (!newDomains.includes(host)) newDomains.push(host);
  }
  const quota = {
    total: all.length,
    active: all.filter(p => p.lifecycle === 'active').length,
    probation: all.filter(p => p.lifecycle === 'probation').length,
    budget: BUDGET,
    slotAvailable: all.length < BUDGET.total,
  };

  const hasMusicUrl = actions.includes('musicUrl');
  const gates = [];
  const gate = (gid, title, ok, detail, level) => {
    gates.push({ id: gid, title, ok: !!ok, level: ok ? 'pass' : (level || 'fail'), detail });
  };
  gate('load-script', '脚本可加载', loadResult.ok, loadResult.ok ? 'vm mock 宿主加载成功' : `加载失败：${loadResult.error}`);
  gate('musicUrl-action', '注册 musicUrl 取链 action', loadResult.ok && hasMusicUrl, hasMusicUrl ? `actions=${actions.join(',')}` : '未在 inited 上报或静态提取中发现 musicUrl');
  gate('readable', '非混淆源码', staticResult.readability !== 'obfuscated', `可读性=${staticResult.readability}（${staticResult.lineCount} 行）`);
  gate('no-auth', '无凭据/卡密门', !staticResult.hasAuth, staticResult.hasAuth ? '检测到 token/apikey/卡密关键词，需人工确认并改为配置注入/默认关闭' : '未发现鉴权关键词');
  gate('id-available', '候选 id 可用', ID_RE.test(suggestedId) && !idConflict, idConflict ? `id=${suggestedId} 与现有源冲突` : `suggestedId=${suggestedId}${ID_RE.test(suggestedId) ? '' : '（格式不合规）'}`);
  gate('upstream-unique', '端点域名不撞现有上游', domainConflicts.length === 0, domainConflicts.length ? `撞域：${domainConflicts.map(x => `${x.domain}(${x.existingSources.join('+')})`).join(', ')}` : '未发现与现有端点完全同域');
  gate('platform-known', '平台声明可识别', platforms.length > 0, platforms.length ? `platforms=${platforms.join(',')}` : '未识别到 kw/wy/tx/kg/mg/au 平台');
  gate('admission-slot', '登记名额可用', quota.slotAvailable, quota.slotAvailable ? `登记 ${quota.total}/${BUDGET.total}` : `登记 ${quota.total}/${BUDGET.total} 已满：入册前须先退役/降级一个 active（一进一出）`, 'warn');

  const rejectGates = ['load-script', 'musicUrl-action'];
  const manualGates = ['readable', 'no-auth', 'id-available', 'upstream-unique', 'platform-known'];
  let verdict;
  if (gates.some(g => rejectGates.includes(g.id) && !g.ok)) verdict = 'reject';
  else if (gates.some(g => manualGates.includes(g.id) && !g.ok)) verdict = 'manual';
  else verdict = 'intake-ready';

  const draft = {
    id: suggestedId,
    name: staticResult.name || suggestedId,
    platforms,
    lifecycle: 'probation',
    defaultEnabled: false,
    chain: {},
    upstreamGroup: '<待填：同上游族唯一>',
    auth: staticResult.hasAuth ? '<待填：凭据源需配置注入且默认关闭>' : 'none',
    maxQuality: '<待填：按实测最高档>',
    qualitys: (staticResult.qualitys || []).filter(q => QUALITY_ORDER.includes(q)),
    anchors: ['<待填：按平台补 hash/songmid/id/rid>'],
    order: null,
    endpoints: (staticResult.apiBases || []).map(h => `https://${h}/<待填路径>`),
    todo: ['真实取链至少 3 首：Range 206 + 音频魔数 + 时长/歌名歌手校验', '补 chain 位次（需一进一出腾名额）', '补 probe 样本与 faultDomain/upstreamGroup', '新增回归并同步文档后跑 npm test'],
  };

  const nextSteps = [];
  if (verdict === 'reject') {
    nextSteps.push('先修加载失败/未注册 musicUrl 的问题；混淆/语法错误可先用 node scripts/candidate-audit.js <input> 对比静态报告');
  } else if (verdict === 'manual') {
    for (const g of gates.filter(x => manualGates.includes(x.id) && !x.ok)) nextSteps.push(`处理闸门 ${g.id}：${g.detail}`);
  } else {
    nextSteps.push(`node scripts/source-audit.js --only=${platforms[0] || 'kw'} --json（真实取链至少 3 首，验 Range 206/魔数/时长）`);
    nextSteps.push('按 SOURCE_LIFECYCLE.md 增源七步登记 src/providers/ 与测试；若当前 19/19 满额先完成一进一出退役');
  }
  if (newDomains.length) nextSteps.push(`HostKeeper 新增域名待同步：${newDomains.join(', ')}（登记 provider 后跑 node scripts/check-hostkeeper-allow.js）`);

  return {
    input: input || null,
    generatedAt: new Date().toISOString(),
    verdict,
    suggestedId,
    candidate: {
      name: staticResult.name,
      version: staticResult.version,
      lineCount: staticResult.lineCount,
      scriptLength: staticResult.scriptLength,
      readability: staticResult.readability,
      platforms,
      actions,
      apiBases: staticResult.apiBases || [],
      qualitys: staticResult.qualitys || [],
      hasAuth: !!staticResult.hasAuth,
    },
    load: {
      ok: loadResult.ok,
      error: loadResult.error,
      sourceCount: reported.sourceCount,
      actions: reported.actions,
      hasRequestHandler: loadResult.hasRequestHandler,
      sentEvents: (loadResult.sentEvents || []).map(e => ({ name: e.name })),
    },
    gates,
    conflicts: { id: idConflict ? suggestedId : null, domains: domainConflicts },
    hostkeeper: { coveredDomains, newDomains },
    quota,
    draft,
    nextSteps,
  };
}

function renderText(r) {
  const lines = [];
  const icon = (g) => g.ok ? '✓' : (g.level === 'warn' ? '⚠' : '✗');
  lines.push(`===== 源准入体检：${r.candidate.name || r.input || '(未命名)'} =====`);
  const verdictText = r.verdict === 'intake-ready' ? 'intake-ready（前置闸门通过，仍需真实取链与名额）'
    : r.verdict === 'manual' ? 'manual（需人工裁决/处理失败项）' : 'reject（加载层或 musicUrl 不满足，不进入准入）';
  lines.push(`结论：${verdictText}`);
  lines.push(`建议 id：${r.suggestedId} | 平台：${r.candidate.platforms.join(',') || '未知'} | 版本：${r.candidate.version || '未知'} | ${r.candidate.lineCount} 行 | 可读性：${r.candidate.readability}`);
  lines.push(`加载：${r.load.ok ? `通过（上报 ${r.load.sourceCount} 个源，actions=${r.load.actions.join(',') || '无'}）` : `失败（${r.load.error || '未知'}）`}`);
  lines.push('闸门：');
  for (const g of r.gates) lines.push(`  ${icon(g)} [${g.id}] ${g.title}：${g.detail}`);
  if (r.conflicts.id || r.conflicts.domains.length) {
    lines.push('冲突：');
    if (r.conflicts.id) lines.push(`  - id 冲突：${r.conflicts.id}`);
    for (const c of r.conflicts.domains) lines.push(`  - 域名 ${c.domain} 已被 ${c.existingSources.join('+')} 使用`);
  }
  lines.push(`HostKeeper：已覆盖 ${r.hostkeeper.coveredDomains.length} 个域；新域 ${r.hostkeeper.newDomains.length ? r.hostkeeper.newDomains.join(', ') : '无'}`);
  lines.push(`名额：登记 ${r.quota.total}/${r.quota.budget.total}，active ${r.quota.active}/${r.quota.budget.active}，probation ${r.quota.probation}/${r.quota.budget.probation}`);
  lines.push('下一步：');
  for (const s of r.nextSteps) lines.push(`  - ${s}`);
  return lines.join('\n');
}

function parseArgs(argv) {
  const out = { input: null, id: null, json: false, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--id') {
      if (!argv[i + 1]) throw new Error('--id 需要 provider id');
      out.id = argv[++i];
    } else if (a.startsWith('--id=')) out.id = a.slice('--id='.length);
    else if (a === '--out') {
      if (!argv[i + 1]) throw new Error('--out 需要文件路径');
      out.out = argv[++i];
    } else if (a.startsWith('--out=')) out.out = a.slice('--out='.length);
    else if (a.startsWith('--')) throw new Error(`未知参数：${a}`);
    else if (!out.input) out.input = a;
    else throw new Error(`多余参数：${a}`);
  }
  if (!out.input) throw new Error('用法: node scripts/source-intake.js <脚本路径|URL> [--id <providerId>] [--json] [--out <file>]');
  return out;
}

async function loadSourceCode(input) {
  if (/^https?:\/\//i.test(input)) return fetchUrl(input);
  const p = path.resolve(input);
  return fs.readFileSync(p, 'utf8');
}

async function main(argv) {
  try {
    const args = parseArgs(argv);
    const code = await loadSourceCode(args.input);
    const result = evaluateCandidate({ input: args.input, code, id: args.id });
    const text = args.json ? JSON.stringify(result, null, 2) + '\n' : renderText(result) + '\n';
    if (args.out) fs.writeFileSync(path.resolve(args.out), text, 'utf8');
    process.stdout.write(text);
    return 0;
  } catch (e) {
    process.stderr.write(`源准入体检失败: ${e && e.message ? e.message : String(e)}\n`);
    return 1;
  }
}

module.exports = {
  mockLoadInVm,
  actionsFromEvents,
  evaluateCandidate,
  renderText,
  parseArgs,
  loadSourceCode,
  main,
  buildExistingDomains,
  readAllowDomains,
  suggestId,
};

if (require.main === module) {
  main(process.argv.slice(2)).then(code => process.exit(code));
}
