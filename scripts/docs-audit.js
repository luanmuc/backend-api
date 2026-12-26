#!/usr/bin/env node
/**
 * docs-audit.js — 文档一致性巡检（L4 定时兜底）
 *
 * 目的：Hook 管"当下提交"，本脚本管"历史欠账"——每日检查文档中
 * 与真实状态漂移的「确定性低风险项」（数字/版本串/URL），自动对齐；
 * 语义类项（章节内容）只报告不修改。
 *
 * 用法：
 *   node scripts/docs-audit.js            # 自动修复低风险项
 *   node scripts/docs-audit.js --dry-run  # 只报告，不修改
 *
 * 修复前打印 before → after，全部为从真实文件提取的值（可复核）。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const report = [];
let fixed = 0;

function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function readAll() {
  const dir = path.join(ROOT, 'src/core');
  const cores = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')) : [];
  return [fs.readFileSync(path.join(ROOT, 'src/legacy.js'), 'utf8'), ...cores].join('\n');
}
function write(p, s) { fs.writeFileSync(path.join(ROOT, p), s); }

function fix(p, oldStr, newStr, note) {
  const s = read(p);
  if (s.includes(newStr)) return; // 已对齐
  if (!s.includes(oldStr)) {
    report.push(`⚠️ [${p}] 期望 ${JSON.stringify(oldStr)} 未找到，跳过`);
    return;
  }
  if (DRY) {
    report.push(`🟡 [${p}] ${note}\n    ${JSON.stringify(oldStr)} → ${JSON.stringify(newStr)}`);
  } else {
    write(p, s.replace(oldStr, newStr));
    fixed++;
    report.push(`✅ [${p}] ${note}\n    ${JSON.stringify(oldStr)} → ${JSON.stringify(newStr)}`);
  }
}

// ── 规则 1：冒烟用例数 ↔ AGENTS.md ─────────────────────────────────────
function ruleSmokeCount() {
  const test = read('test/lx-source-smoke-test.js');
  const count = (test.match(/console\.log\('\[T\d+\]/g) || []).length;
  const agents = read('docs/AGENTS.md');
  const m = agents.match(/(\d+) 组用例/);
  if (m && Number(m[1]) !== count) {
    fix('docs/AGENTS.md', `${m[1]} 组用例`, `${count} 组用例`, `冒烟用例数 ${m[1]}→${count}`);
  }
}

// ── 规则 2：lx-source.js @version ↔ README 当前版本行 ───────────────────
function ruleVersion() {
  const src = read('src/legacy.js');
  const m = src.match(/@version\s+([\d.]+)/);
  if (!m) { report.push('⚠️ lx-source.js 未找到 @version'); return; }
  const v = m[1];
  const readme = read('README.md');
  // 注意：README「当前版本」行是工具层版本（v8.1），lx-source.js @version 是音源层大版本（8.0），
  // 两条独立版本链——只对齐 README 行内「lx-source.js 内 @version X」子串标注。
  const m2 = readme.match(/lx-source\.js[/`]? 内 ?[`\u201c]?@version ([\d.]+)/) || readme.match(/lx-source\.js\u201d 内 \u201c?@version ([\d.]+)/) || readme.match(/@version ([\d.]+)\u201d/);
  if (m2 && m2[1] !== v) {
    fix('README.md', `@version ${m2[1]}`, `@version ${v}`, `README 内 @version 子串标注 ${m2[1]}→${v}`);
  }
}

// ── 规则 3：pdone 对照仓库名（防 URL 漂移回旧名）──────────────────────
function rulePdoneUrl() {
  const agents = read('docs/AGENTS.md');
  if (agents.includes('github.com/pdone/backend-api')) {
    fix('docs/AGENTS.md',
      'https://github.com/pdone/backend-api',
      'https://github.com/pdone/lx-music-source',
      'pdone 仓库 URL 回退旧名');
  }
}

// ── 规则 4：健康表更新时间戳新鲜度（报告项）────────────────────────────
// R87（2026-12-10）：新鲜度阈值 28h → 48h。
// 竞价背景：README_HEALTH / candidate-status 由**远端 schedule 的 probe job** 生成（push 事件不跑 probe），
// 而 GitHub schedule 实测排队延迟 6~8h（见 ci.yml 头部注释）。28h 只留 4h 余量：只要 probe 当天晚到
// 或失败一次，再叠上一个 push 就会让 audit-b 红在「别人的表没更新」上——本仓 12-07 的 c6d359b 就是这么红的
// （f-repo 56/1，唯一失败即 W2）。48h 的语义是「容忍错过一个日更周期」，仍能在连续两日不跑时报警。
const FRESH_LIMIT_HOURS = 48;

function ruleHealthFresh() {
  const h = read('README_HEALTH.md');
  const m = h.match(/更新于 ([\dT:.\-]+Z)/);
  if (m) {
    const ageH = (Date.now() - new Date(m[1]).getTime()) / 3600000;
    // 2026-11-10：README_HEALTH 由远端 schedule 的 probe job 生成，本地仓库改不出来。
    // 本地领先 origin 时会假红：明明该更新的是"远端跑一次"，不是"本地补一行"。
    // 因此按「提交是否已推送」分流：未推送 → 🟡 提示（不拦门禁）；已推送且超时 → 🔴（真问题）。
    let ahead = 0;
    try { ahead = Number(execSync('git rev-list --count origin/master..HEAD', { encoding: 'utf8' }).trim()) || 0; } catch (e) {}
    if (ageH > FRESH_LIMIT_HOURS) {
      if (ahead > 0) report.push(`🟡 README_HEALTH 已 ${ageH.toFixed(0)}h 未更新，但本地领先 origin ${ahead} 个提交未推送——该表由远端 probe 生成，推送后自然恢复，不拦本地门禁`);
      else report.push(`🔴 README_HEALTH 已 ${ageH.toFixed(0)}h 未更新（超过 ${FRESH_LIMIT_HOURS}h，probe 连续未跑？）`);
    } else report.push(`🟢 README_HEALTH 最近更新 ${ageH.toFixed(0)}h 前`);
  }
}

// ── 规则 5：candidate-status 是否今日生成（报告项）─────────────────────
function ruleCandidateFresh() {
  try {
    const c = read('docs/candidate-status.md');
    const m = c.match(/自动生成 · ([\dT:.\-]+Z)/);
    if (m) {
      const ageH = (Date.now() - new Date(m[1]).getTime()) / 3600000;
      if (ageH > FRESH_LIMIT_HOURS) report.push(`🔴 candidate-status 已 ${ageH.toFixed(0)}h 未更新（recheck 未跑？）`);
      else report.push(`🟢 candidate-status 最近更新 ${ageH.toFixed(0)}h 前`);
    }
  } catch (_) {
    report.push('🔴 docs/candidate-status.md 不存在（recheck-candidates 未跑过）');
  }
}

// ── 通用对齐器：正则定位 → 与真值比对 → 不一致则精确替换（一致也报绿）──
function align(p, re, build, label) {
  const s = read(p);
  const m = s.match(re);
  if (!m) { report.push(`⚠️ [${p}] ${label} 未命中`); return; }
  const want = build(m);
  if (m[0] === want) { report.push(`🟢 [${p}] ${label}：${m[0].slice(0, 72)}`); return; }
  fix(p, m[0], want, `${label} ${m[0]}→${want}`);
}

function srcBlock() {
  // v10.0.0：开关由 src/providers/*.js 生成到 src/providers/generated.js
  const raw = read('src/providers/generated.js');
  const m = raw.match(/"sourceToggles":\s*\{([\s\S]*?)\n\s*\}/);
  return m ? m[1] : '';
}

function handlerBlock() {
  const src = readAll();
  return src.split('const SOURCE_HANDLERS = {')[1].split('\n};')[0];
}

// ── 规则 6：冒烟用例数 ↔ 全部含该断言的文档（原本只扫 AGENTS 一处）──────
function ruleSmokeWide() {
  const t = read('test/lx-source-smoke-test.js');
  const n = (t.match(/console\.log\('\[T\d+\]/g) || []).length;
  align('docs/AGENTS.md', /(\d+) 组用例/, () => `${n} 组用例`, '冒烟组数');
  align('docs/AGENTS.md', /L1 冒烟 (\d+) 组/, () => `L1 冒烟 ${n} 组`, 'L1 冒烟组数');
  align('docs/DEV_GUIDE.md', /（(\d+) 组：加载防御/, () => `（${n} 组：加载防御`, '测试清单组数');
  align('README.md', /共 (\d+) 组/, () => `共 ${n} 组`, 'README 冒烟组数');
  // v8.10.5：T13 —— ci.yml 此前完全不在校验范围，L1 step 名里的「59 组用例」实际早已 60 组。
  // CI 是执行方，它写的组数与真实用例数不一致时，人看 CI 绿灯会以为旧数是对的。
  align('.github/workflows/ci.yml', /(\d+) 组用例/, () => `${n} 组用例`, 'CI 冒烟组数');
  if (!read('.github/workflows/ci.yml').includes('test/lx-source-smoke-test.js')) {
    report.push('🔴 [.github/workflows/ci.yml] ci.yml 没有调用冒烟测试，L1 等于没跑');
  }
}

// ── 规则 7：lx-source.js 总行数 + 行段表末段边界（EOF 段）──────────────
function ruleLinesAndSegments() {
  try {
    const n = execSync('wc -l < lx-source.js', { encoding: 'utf8', cwd: ROOT }).trim();
    // 构建产物会剥掉源码里的“第八部分”注释，末段边界以产物中真实存在的
    // PROVIDER_CONTRACT 初始化行为锚点，避免 start 为空导致 EOF 段永不校验。
    const start = execSync('grep -n "var PROVIDER_CONTRACT" lx-source.js | head -1 | cut -d: -f1', { encoding: 'utf8', cwd: ROOT }).trim();
    align('docs/DEV_GUIDE.md', /共 (\d+) 行/, () => `共 ${n} 行`, '音源总行数');
    if (!start) report.push('🔴 规则7：产物中找不到 `var PROVIDER_CONTRACT`，末段边界校验失效');
    else align('docs/DEV_GUIDE.md', /(\d+)~(\d+)（EOF）/, () => `${start}~${n}（EOF）`, '行段表末段边界');
  } catch (e) { report.push(`⚠️ 规则7 异常：${e.message}`); }
}

// ── 规则 8：setTimeout 实际使用处数 ↔ AGENTS ───────────────────────────
function ruleHostApi() {
  const n = (read('src/legacy.js').match(/setTimeout\(/g) || []).length;
  align('docs/AGENTS.md', /已用 (\d+) 处/, () => `已用 ${n} 处`, 'setTimeout 处数');
}

// ── 规则 9：登记源数 ↔ 行段表与 README ─────────────────────────────────
function ruleSourceCount() {
  // v10.4.0：handler 已改由 Manifest 动态装配，不再有 `id: provider(` 字面量；真值取 generated.order。
  const n = require(path.join(ROOT, 'src/providers/generated.js')).order.length;
  align('docs/DEV_GUIDE.md', /(\d+) 个子源/, () => `${n} 个子源`, '子源数');
}

// ── 规则 10：并联源开关默认值 ↔ README「已知失效/关闭源」表 ────────────
function ruleToggleTruth() {
  const blk = srcBlock();
  for (const id of ['cxzjaWy', 'yunmgeKw']) {
    const m = blk.match(new RegExp('["\']?' + id + '["\']?\\s*:\\s*(true|false)'));
    if (!m) { report.push(`⚠️ 规则10：SOURCE_TOGGLES 未找到 ${id}`); continue; }
    const on = m[1] === 'true';
    align('README.md', new RegExp('^\\| ' + id + ' \\| \\*\\*(开启|关闭)\\*\\*', 'mi'),
      (m) => m[0].replace(/开启|关闭/, on ? '开启' : '关闭'), `${id} 默认状态`);
  }
}

// ── 规则 11：持续增长量不得写死（写死必然下次就过期）───────────────────
function ruleHardcodedGrowing() {
  const g = read('docs/DEV_GUIDE.md');
  if (/共 \d+ 个 Release tag/.test(g)) report.push('🟡 DEV_GUIDE 写死了 Release tag 数——持续增长量应改为命令引用（`git tag | wc -l`）');
  else report.push('🟢 DEV_GUIDE 未写死 tag 数');
  if (/已积累 \d+ 行/.test(g)) report.push('🟡 DEV_GUIDE 写死了 probe-history 行数——应改为（`wc -l docs/probe-history.jsonl`）');
  else report.push('🟢 DEV_GUIDE 未写死 probe-history 行数');
}

// ── 规则 12：跨仓 · 本仓 @version ↔ App 仓 MUSIC_SOURCE_GUIDE（反向校验）──
function ruleCrossRepoAppDoc() {
  // 本机可能同时有 mobile-app-latest（主工作仓）与 lx-music-mobile（CI/历史克隆）；优先读主线，回退旧名
  const sib = ['../mobile-app-latest', '../lx-music-mobile']
    .map((d) => path.resolve(ROOT, d, 'docs', 'MUSIC_SOURCE_GUIDE.md'))
    .find((p) => fs.existsSync(p));
  if (!sib) { report.push('⚪ 规则12 跳过：本地无 ../mobile-app-latest 或 ../lx-music-mobile（CI 请先 clone App 仓）'); return; }
  const m = read('src/legacy.js').match(/@version[: \t]+([\d.]+)/);
  if (!m) { report.push('⚠️ 规则12：本仓 @version 未找到'); return; }
  const doc = fs.readFileSync(sib, 'utf8');
  const dv = doc.match(/豆包定制 v([\d.]+)/);
  if (!dv) { report.push('🔴 跨仓：App 的 MUSIC_SOURCE_GUIDE 未找到「豆包定制 vX」标注'); return; }
  if (dv[1] !== m[1]) report.push(`🔴 跨仓不一致：App MUSIC_SOURCE_GUIDE 写 v${dv[1]}，本仓 @version ${m[1]}——需在 App 仓更新该文档`);
  else report.push(`🟢 跨仓一致：App MUSIC_SOURCE_GUIDE 与本仓 @version 均 v${m[1]}`);
}

// ── 规则 13：ITERATION_ROADMAP 的「当前最新版本 vX」↔ @version ──────────
function ruleRoadmapVersion() {
  const m = read('src/legacy.js').match(/@version[: \t]+([\d.]+)/);
  if (!m) { report.push('⚠️ 规则13：本仓 @version 未找到'); return; }
  align('docs/ITERATION_ROADMAP.md', /当前最新版本 v([\d.]+)/, () => `当前最新版本 v${m[1]}`, 'ROADMAP 当前版本');
}

// ── 规则 14：SOURCE_AUDIT 的「N 个登记源」「N 个 verified 源」↔ 真值 ────
function ruleSourceAuditFacts() {
  // v8.15.1（R13）：原用 `^\s+\w+: \{` 数 handler 块，但登记写法自 v8.8 起是
  // `id: provider(...)`，只剩 1 个左花括号 → 本规则把 SOURCE_AUDIT 的「12 个登记源」
  // 自动改写成「1 个登记源」（审计程序写坏文档）。改与规则 9 同口径。
  const blk = handlerBlock();
  const n = (blk.match(/^\s+\w+: provider\(/gm) || []).length;
  align('docs/SOURCE_AUDIT.md', /(\d+) 个登记源/, () => `${n} 个登记源`, 'SOURCE_AUDIT 登记源数');
  // v9.10.0：verified 等元数据已收拢到 src/providers/*（单一真源），不再在 SOURCE_HANDLERS 字面块里。
  const provDir = path.join(ROOT, 'src/providers');
  const provSrc = fs.readdirSync(provDir).filter(f => f.endsWith('.js')).sort()
    .map(f => fs.readFileSync(path.join(provDir, f), 'utf8')).join('\n');
  const ve = (provSrc.match(/"verified"\s*:\s*true/g) || []).length;
  align('docs/SOURCE_AUDIT.md', /(\d+) 个 `verified` 源/, () => `${ve} 个 \`verified\` 源`, 'SOURCE_AUDIT verified 源数');
}

// ── 共用：全仓 tracked 文件 → 行数映射（矩阵/台账/索引类文档的真值来源）──
// 自动生成目录：每日 CI 会提交 docs/health-daily/*.md|json（scripts/health-daily.js 覆盖写），
// 逐文件登记会每天制造一次「未登记」红（bot 提交必然撞门禁，人工补登记永远追不上）。
// 口径：整目录作为一个登记单位——行数取目录内合计，台账/矩阵/DOC_INDEX 各留一行即可。
const AUTO_GEN_DIRS = ['docs/health-daily/'];
const autoGenDirOf = (f) => AUTO_GEN_DIRS.find((p) => f.startsWith(p)) || null;
// DOC_INDEX 里的整目录行（以目录名登记）：只要目录下还有文件就算有效，不报「登记了不存在的文件」
const dirRowOk = (f) => AUTO_GEN_DIRS.includes(f);

function trackedLines() {
  const list = execSync('git -c core.quotepath=false ls-files', { encoding: 'utf8', cwd: ROOT })
    .trim().split('\n').filter(Boolean);
  const map = new Map();
  for (const f of list) {
    const dir = autoGenDirOf(f);
    const key = dir || f;
    const n = Number(execSync(`wc -l < ${JSON.stringify(f)}`, { encoding: 'utf8', cwd: ROOT }).trim());
    map.set(key, (map.get(key) || 0) + n);
  }
  return map;
}

// 表格类文档的行数同步器：把「| `path` | 数字 |」里的数字对齐到实测值
function syncRowLines(p, map, label) {
  const s = read(p);
  let out = s;
  let n2 = 0;
  out = out.split('\n').map((line) => {
    const m = line.match(/^\| `([^`]+)` \| (\d+) \|/);
    if (!m) return line;
    if (!map.has(m[1])) return line;
    const real = map.get(m[1]);
    if (Number(m[2]) === real) return line;
    n2++;
    return line.replace(`| \`${m[1]}\` | ${m[2]} |`, `| \`${m[1]}\` | ${real} |`);
  }).join('\n');
  if (n2 && !DRY) { write(p, out); fixed++; report.push(`✅ [${p}] ${label}：同步 ${n2} 行行数`); }
  else if (n2) report.push(`🟡 [${p}] ${label}：待同步 ${n2} 行行数`);
  else report.push(`🟢 [${p}] ${label}：行数已与实测一致`);
}

// ── 规则 15：README「当前版本」行 ↔ @version（工具层与音源层已统一版本链）──
function ruleReadmeCurrentVersion() {
  const m = read('src/legacy.js').match(/@version[: \t]+([\d.]+)/);
  if (!m) { report.push('⚠️ 规则15：@version 未找到'); return; }
  align('README.md', /\| 当前版本 \| \*\*v([\d.]+)\*\*/, () => `| 当前版本 | **v${m[1]}**`, 'README 当前版本行');
  align('README.md', /内 `@version ([\d.]+)`/, () => `内 \`@version ${m[1]}\``, 'README 内 @version 标注');
}

// ── 规则 15b：README「当前版本」行的产物字节数 ↔ lx-source.js 实读 ──────
// 背景：v9.1.6 里 K03 本体把产物推到 369670，同版又加 K31 标签解析 / 32KB 探针 /
// flattenSongInfo / anchors-contract 入 npm test，产物两跳 369670→378819，
// 但文档只停在第一跳，没任何门禁发现（规则 2/7/15 都不看字节数）。
// 历史版本的字节数散落在同一行，故只锚定带 ** 加粗的当前值。
function ruleReadmeArtifactSize() {
  let size;
  try {
    size = execSync('wc -c < lx-source.js', { encoding: 'utf8', cwd: ROOT }).trim();
  } catch (e) {
    report.push('⚠️ 规则15b：读不到 lx-source.js 产物大小，跳过');
    return;
  }
  align('README.md', /产物 \*\*(\d+) bytes\*\*/, () => `产物 **${size} bytes**`, 'README 当前版本行产物字节数');
}

// ── 规则 16：ci.yml 变异体数 ↔ MUTANTS 实读，且必须带 --strict ─────────
function ruleMutationGate() {
  const r = read('test/mutation/run.js');
  const a = r.indexOf('const MUTANTS = [');
  let n = 0;
  if (a < 0) { report.push('⚠️ 规则16：MUTANTS 未找到'); }
  else {
    const b = r.indexOf('\n];', a);
    try { n = eval(r.slice(a + 16, b + 2)).length; } catch (e) { report.push(`⚠️ 规则16 解析 MUTANTS 失败：${e.message}`); }
  }
  if (n) align('.github/workflows/ci.yml', /(\d+) 变异体/, () => `${n} 变异体`, 'CI 变异体数');
  const ci = read('.github/workflows/ci.yml');
  const line = (ci.match(/node test\/mutation\/run\.js[^\n]*/) || [''])[0];
  if (!line) report.push('🔴 [ci.yml] 没有调用变异测试，变异门禁不存在');
  else if (!line.includes('--strict')) report.push(`🔴 [ci.yml] 变异测试未带 --strict（${line.trim()}）→ 有存活变异体也 exit 0，门禁 fail-open`);
  else report.push('🟢 [ci.yml] 变异测试带 --strict');
}

// ── 规则 17：AUDIT_MATRIX 行数 ↔ 实测，且不允许漏登 tracked 文件 ────────
function ruleMatrixCoverage() {
  const map = trackedLines();
  syncRowLines('docs/AUDIT_MATRIX.md', map, '矩阵行数');
  const s = read('docs/AUDIT_MATRIX.md');
  const listed = new Set([...s.matchAll(/^\| `([^`]+)` \| \d+ \|/gm)].map((m) => m[1]));
  const miss = [...map.keys()].filter((f) => !listed.has(f));
  if (miss.length) report.push(`🔴 [docs/AUDIT_MATRIX.md] ${miss.length} 个 tracked 文件未进矩阵：${miss.join(', ')}`);
  else report.push(`🟢 [docs/AUDIT_MATRIX.md] 矩阵覆盖全仓 ${map.size} 个文件`);
  align('docs/AUDIT_MATRIX.md', /文件总数：\*\*(\d+)\*\*/g, () => `文件总数：**${map.size}**`, '矩阵文件总数');
  const total = [...map.values()].reduce((x, y) => x + y, 0);
  align('docs/AUDIT_MATRIX.md', /总行数：\*\*(\d+)\*\*/g, () => `总行数：**${total}**`, '矩阵总行数');
}

// ── 规则 18：READTHROUGH 台账 ↔ 实测（文件数/总行数/逐行行数/版本）────
function ruleReadThroughLedger() {
  const map = trackedLines();
  syncRowLines('docs/READTHROUGH.md', map, '台账行数');
  const total = [...map.values()].reduce((x, y) => x + y, 0);
  align('docs/READTHROUGH.md', /文件数：\*\*(\d+)\*\*/, () => `文件数：**${map.size}**`, '台账文件数');
  align('docs/READTHROUGH.md', /总行数：\*\*(\d+)\*\*/, () => `总行数：**${total}**`, '台账总行数');
  const v = read('src/legacy.js').match(/@version[: \t]+([\d.]+)/);
  if (v) {
    // v8.11.5（门禁自指修复）：原实现每次审计都把台账 HEAD 改写成「当前 HEAD」，而任何后续
    // 提交都会让它立刻过期 → 每周 bot 为它单独提交一次，永远追不上（审计自己制造待提交改动）。
    // 现规则：记录的 sha 只须是 HEAD 的祖先（证明审计确实发生过）；本次台账提交本身必然
    // 让 HEAD 前进 1 条（sha 无法自指），lag=1 视为同步；lag>1 才 🟡 提示，不改写；非祖先
    // 或落后 >20 才重置。
    const head = execSync('git rev-parse --short HEAD', { encoding: 'utf8', cwd: ROOT }).trim();
    const line = read('docs/READTHROUGH.md').match(/HEAD `([0-9a-f]{7,})`（v([\d.]+)）/);
    const rewrite = () => `HEAD \`${head}\`（v${v[1]}）`;
    if (!line) {
      align('docs/READTHROUGH.md', /HEAD `[0-9a-f]{7,}`（v([\d.]+)）/, rewrite, '台账 HEAD 与版本');
      report.push('🟡 台账 HEAD 缺失，已写入当前 HEAD');
    } else if (line[2] !== v[1]) {
      align('docs/READTHROUGH.md', /HEAD `[0-9a-f]{7,}`（v([\d.]+)）/, rewrite, '台账 HEAD 与版本');
    } else {
      let isAncestor = false;
      try { execSync(`git merge-base --is-ancestor ${line[1]} HEAD`, { cwd: ROOT, stdio: 'ignore' }); isAncestor = true; } catch (e) { isAncestor = false; }
      if (!isAncestor) {
        // v9.0（本地 amend 收敛）：未推送前每仓保持「单提交」，任何一次 `commit --amend`
        // 都会把旧 HEAD 从历史上摘掉，台账 sha 于是永远不是祖先 —— 旧实现每次都报黄并改写，
        // 形成「改台账→再 amend→又失配」死循环。区分两种情况：
        //   ① 对象不存在（真漂移 / 陌生 sha）→ 🟡 重置；
        //   ② 对象存在（本地重写，reflog 仍在）→ 自动对齐为当前 HEAD 并判绿。
        let exists = false;
        try { execSync(`git cat-file -e ${line[1]}^{commit}`, { cwd: ROOT, stdio: 'ignore' }); exists = true; } catch (e) { exists = false; }
        if (exists) {
          // 不改写：本地 amend 是常态，改写会制造「改台账→再 amend→又失配」的待提交噪音。
          // 只校验「该 sha 在本仓对象库中确实存在（审计真的发生过）+ 版本号一致」。
          report.push('🟢 台账 HEAD 为本地 amend 前的自身提交（对象可解析，非漂移，不改写）');
        } else {
          align('docs/READTHROUGH.md', /HEAD `[0-9a-f]{7,}`（v([\d.]+)）/, rewrite, '台账 HEAD 与版本');
          report.push('🟡 台账 HEAD 不在当前历史中，已重置');
        }
      } else {
        const lag = Number(execSync(`git rev-list --count ${line[1]}..HEAD`, { encoding: 'utf8', cwd: ROOT }).trim());
        if (lag > 20) {
          align('docs/READTHROUGH.md', /HEAD `[0-9a-f]{7,}`（v([\d.]+)）/, rewrite, '台账 HEAD 与版本');
          report.push(`🟡 台账 HEAD 落后 ${lag} 条（>20），已重置`);
        } else if (lag > 1) {
          report.push(`🟡 台账 HEAD 落后 ${lag} 条（>1，不自动改写）`);
        } else {
          report.push(lag === 1 ? '🟢 台账 HEAD 与当前一致（lag=1 为本次台账提交自指）' : '🟢 台账 HEAD 与当前一致');
        }
      }
    }
  }
  const listed = new Set([...read('docs/READTHROUGH.md').matchAll(/^\| `([^`]+)` \| \d+ \|/gm)].map((m) => m[1]));
  const miss = [...map.keys()].filter((f) => !listed.has(f));
  if (miss.length) report.push(`🔴 [docs/READTHROUGH.md] ${miss.length} 个 tracked 文件未进台账：${miss.join(', ')}`);
}

// ── 规则 19：docs 下每个文件都必须在 DOC_INDEX 登记（新文档不得漏登）──
function ruleDocIndex() {
  const idx = read('docs/DOC_INDEX.md');
  const docs = execSync('git -c core.quotepath=false ls-files docs', { encoding: 'utf8', cwd: ROOT })
    .trim().split('\n').filter(Boolean);
  // 自动生成目录按整目录登记（与 trackedLines 同一口径），不逐文件要求
  const miss = docs.filter((f) => !autoGenDirOf(f)).filter((f) => !idx.includes('`' + f + '`'));
  const dirMiss = AUTO_GEN_DIRS.filter((d) => docs.some((f) => f.startsWith(d)) && !idx.includes('`' + d + '`'));
  if (dirMiss.length) report.push(`🔴 [docs/DOC_INDEX.md] 自动生成目录未登记：${dirMiss.join(', ')}`);
  if (miss.length) report.push(`🔴 [docs/DOC_INDEX.md] ${miss.length} 个 docs 文件未登记：${miss.join(', ')}`);
  else report.push(`🟢 [docs/DOC_INDEX.md] docs 下 ${docs.length} 个文件全部登记`);
  // 运行时数据文件：内容由 CI / 设备上报累积，允许整段时间为空（清空重置基线是合法操作）。
  // 只豁免「登记了不存在」，不影响「存在但未登记」的反向检查。
  const RUNTIME_DATA = [
    'docs/health-daily/',
    'docs/probe-history.jsonl',
    'docs/chain-sample.jsonl',
    'docs/device-digests.jsonl',
  ];
  const stale = [...idx.matchAll(/^\| `(docs\/[^`]+)` \|/gm)].map((m) => m[1])
    .filter((f) => RUNTIME_DATA.includes(f) ? false : (dirRowOk(f) ? !docs.some((d) => d.startsWith(f)) : !docs.includes(f)));
  if (stale.length) report.push(`🔴 [docs/DOC_INDEX.md] 登记了不存在的文件：${stale.join(', ')}`);
}

// ── 规则 20：测试入口数 ↔ test 下实际入口脚本数（含 npm test 子集与覆盖闸门）──
// v8.15.1（R21）：原先只数入口总数，两个数字各自漂——`npm test` 实际 23 条时文档还写 21；
// 且 test/audit 下有脚本既不在 npm test 也不在 CI（断言写了但永不执行）。
// v8.15.1（R22）：覆盖闸门原先只扫 test/audit 子目录，根级压测（stress-round3/4、
// stress-test、candidate-audit-test）与 test/mutation/run.js 全在守备之外；同时补「npm test
// 里登记的路径必须真实存在」——路径改名后该条会静默失败，整串退出码照样 0。
function ruleTestEntryCount() {
  const tracked = execSync('git ls-files test', { encoding: 'utf8', cwd: ROOT })
    .trim().split('\n').filter((f) => f.endsWith('.js'));
  const n = tracked.length;
  align('docs/README.md', /(\d+) 个测试入口/, () => `${n} 个测试入口`, '文档地图测试入口数');
  align('docs/TESTING.md', /\*\*(\d+) 个入口\*\*/, () => `**${n} 个入口**`, 'TESTING 入口数');

  const testCmd = JSON.parse(read('package.json')).scripts.test;
  const npmCount = (testCmd.match(/node /g) || []).length;
  align('docs/TESTING.md', /`npm test` 的 \*\*(\d+) 个脚本\*\*/, () => `\`npm test\` 的 **${npmCount} 个脚本**`, 'TESTING npm test 脚本数');
  align('docs/TESTING.md', /其余 (\d+) 个按需执行/, () => `其余 ${n - npmCount} 个按需执行`, 'TESTING 按需执行数');

  // (a) npm test 登记的每个脚本必须真实存在（否则那一步只是 ENOENT，却被整串 && 掩盖）
  const npmPaths = testCmd.split('&&').map((s) => s.trim()).map((s) => {
    const m = /^node(?:\s+--[^ ]+)*\s+([^ ]+\.js)$/.exec(s);
    return m ? m[1] : null;
  }).filter(Boolean);
  const dangling = npmPaths.filter((p) => !fs.existsSync(path.join(ROOT, p)));
  if (dangling.length) {
    for (const p of dangling) report.push(`🔴 规则20：package.json test 登记的 ${p} 不存在 —— 该步只会 ENOENT`);
  } else {
    report.push(`🟢 规则20：npm test 的 ${npmPaths.length} 个脚本路径均存在`);
  }

  // (b) test 下每个 .js 至少被 npm test 或 CI 引用一次（跨全部子目录，不只 audit/）
  const ci = read('.github/workflows/ci.yml');
  const uncovered = tracked.filter((f) => !testCmd.includes(f) && !ci.includes(f));
  if (uncovered.length) {
    for (const f of uncovered) report.push(`🔴 规则20：${f} 既不在 npm test 也不在 CI —— 断言永不执行`);
  } else {
    report.push(`🟢 规则20：test/ 全部 ${tracked.length} 个入口均被 npm test 或 CI 覆盖`);
  }
}

// ── 规则 21：缺陷编号上界 ↔ AUDIT_RESULTS 实有最大 D-xx ───────────────
function ruleDefectIdCeiling() {
  const res = read('docs/AUDIT_RESULTS.md');
  const max = Math.max(...[...res.matchAll(/D-(\d{2})/g)].map((m) => Number(m[1])));
  if (!Number.isFinite(max)) { report.push('⚠️ 规则21：AUDIT_RESULTS 未找到 D-xx'); return; }
  align('docs/README.md', /\*\*D-01~D-(\d+)\*\*/, () => `**D-01~D-${String(max).padStart(2, '0')}**`, '文档地图缺陷编号上界');
  align('docs/AUDIT_PLAN_v10.md', /缺陷总账已补齐 D-01~D-(\d+)/, () => `缺陷总账已补齐 D-01~D-${String(max).padStart(2, '0')}`, 'v10 缺陷编号上界');
}

// ── 规则 22：docs/SCRIPTS.md ↔ scripts/ 实测（脚本数 / 每个脚本行数 / 无幽灵条目）──
// v8.15.1（R19）：SCRIPTS.md 长期写「16 个脚本」，实 19 个，且 build-source / source-inventory /
// verify-bundle / dump-chain 四个脚本从未登记；行数、(20 条端点)、导出名(getToggles/today) 也各自漂。
// 旧审计规则一条都不管这个文件 → 漂了没人喊。本规则把它纳入门禁（能自动对齐的自动改，语义项报红）。
function ruleScriptsDoc() {
  const dir = path.join(ROOT, 'scripts');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  const p = 'docs/SCRIPTS.md';
  let s = read(p);
  let n2 = 0;
  for (const f of files) {
    const n = Number(execSync(`wc -l < ${JSON.stringify('scripts/' + f)}`, { encoding: 'utf8', cwd: ROOT }).trim());
    const m = s.match(new RegExp('`' + f.replace(/\./g, '\\.') + '`\\s*\\((\\d+)\\)'));
    if (!m) { report.push(`🔴 [${p}] scripts/${f} 未登记（新增脚本必须补条目：职责/触发/副作用）`); continue; }
    if (Number(m[1]) !== n) {
      const want = m[0].replace(`(${m[1]})`, `(${n})`);
      if (DRY) report.push(`🟡 [${p}] ${f} 行数 ${m[1]}→${n}`);
      else { s = s.replace(m[0], want); n2++; }
    }
  }
  const stale = [...s.matchAll(/^\| `([\w.-]+\.js)`\s*\(\d+\) \|/gm)].map((m) => m[1]).filter((f) => !files.includes(f));
  if (stale.length) report.push(`🔴 [${p}] 登记了不存在的脚本：${stale.join(', ')}`);
  if (n2) { write(p, s); fixed++; report.push(`✅ [${p}] 同步 ${n2} 个脚本行数`); }
  else report.push(`🟢 [${p}] 已登记 ${files.length} 个脚本，行数一致`);
  align(p, /(\d+) 个脚本/, () => `${files.length} 个脚本`, '脚本总数');
}

// ── 执行 ────────────────────────────────────────────────────────────────
// v8.15.1（R20）：规则原先在模块顶层无条件执行——被 require（如 g-meta M9b require-safety）
// 时会真的跑 22 条规则并**改文档**。现整体收进 CLI 分支：require 只导出规则表，不产生副作用。

// ── 规则 20：发布事实自动对齐（README/DEV_GUIDE 端点计数、ARCHITECTURE 产物头）──
// v10.14.0：把每次发版都要手抄的末端计数/产物行改为从 generated.js 与产物实读派生。
function ruleReleaseFacts() {
  const gen = require(path.join(ROOT, 'src/providers/generated.js'));
  // 端点计数以 scripts/endpoint-registry.js 的登记条目为唯一真源（34 条，含 param 变体），
  // generated.endpoints 按 provider 去重合并后只有 31 个 URL，不能当登记数。
  const registry = require(path.join(ROOT, 'scripts/endpoint-registry.js'));
  const endpoints = Array.isArray(registry) ? registry.length : (Array.isArray(registry.ENDPOINTS) ? registry.ENDPOINTS.length : (Array.isArray(registry.endpoints) ? registry.endpoints.length : 0));
  const hk = Array.isArray(gen.hostkeeperRules) ? gen.hostkeeperRules.length : 0;
  align('README.md', /端点 \*\*(\d+) 条 \/ HostKeeper (\d+) 规则\*\*/, () => `端点 **${endpoints} 条 / HostKeeper ${hk} 规则**`, 'README 端点/HostKeeper 计数');
  align('docs/DEV_GUIDE.md', /端点登记 (\d+) 条 \/ HostKeeper (\d+) 规则/, () => `端点登记 ${endpoints} 条 / HostKeeper ${hk} 规则`, 'DEV_GUIDE 端点/HostKeeper 计数');
  const v = (read('src/legacy.js').match(/@version[: \t]+([\d.]+)/) || [])[1] || '';
  const lines = execSync('wc -l < lx-source.js', { encoding: 'utf8', cwd: ROOT }).trim();
  const bytes = execSync('wc -c < lx-source.js', { encoding: 'utf8', cwd: ROOT }).trim();
  align('docs/ARCHITECTURE.md', /lx-source\.js`（(\d+) 行 \/ (\d+) bytes，v([\d.]+)）/, () => `lx-source.js\`（${lines} 行 / ${bytes} bytes，v${v}）`, 'ARCHITECTURE 产物头');
}

function runAll() {
  ruleSmokeCount();
ruleVersion();
rulePdoneUrl();
ruleHealthFresh();
ruleCandidateFresh();
ruleSmokeWide();
ruleLinesAndSegments();
ruleHostApi();
ruleSourceCount();
ruleToggleTruth();
// ── 规则 23：v9-gate.sh 分组完整性（v9.1-b）──────────────
// 防退化：谁删掉某组成员（比如把 L 分层依赖从 fast 里去掉），门禁就出现空洞而没人喊。
function ruleGateGroups() {
  const p = 'scripts/v9-gate.sh';
  const s = read(p);
  const must = [
    ['默认组为 core', /GROUP=core/],
    ['组枚举 fast|core|stress', /fast\|core\|stress/],
    ['E0 契约面', /api-surface\.js/],
    ['L 分层依赖', /layer-check\.js/],
    ['C2 产物', /C2 产物校验/],
    ['E1 抽样 100', /equiv-snapshot\.js --fast --sample 5/],
    ['E3 round3', /stress-round3\.js/],
    ['X 跨仓版本', /cross-repo-version\.js/],
    ['P schema 同构', /schema-parity\.js/],
    ['C1 App 契约', /C1 App 契约/],
    ['E1 全量', /step "E1 行为等价（全量）" node scripts\/equiv-snapshot\.js/],
    ['E3b round4', /stress-round4\.js/],
  ];
  const miss = must.filter(([, re]) => !re.test(s)).map(([n]) => n);
  const exits = (s.match(/exit 1/g) || []).length;
  if (miss.length) report.push(`🔴 [${p}] 门禁分组缺项：${miss.join(', ')}`);
  if (exits < 3) report.push(`🔴 [${p}] 失败路径不足：exit 1 仅 ${exits} 处（fast/core/stress 各需一次）`);
  if (!miss.length && exits >= 3) report.push(`🟢 [${p}] 分组完整性 ${must.length} 项齐备 / 失败路径 ${exits} 处`);
}

ruleHardcodedGrowing();
ruleCrossRepoAppDoc();
ruleRoadmapVersion();
ruleSourceAuditFacts();
ruleReadmeCurrentVersion();
ruleReadmeArtifactSize();
ruleMutationGate();
ruleMatrixCoverage();
ruleReadThroughLedger();
ruleDocIndex();
ruleTestEntryCount();
  ruleDefectIdCeiling();
  ruleScriptsDoc();
  ruleGateGroups();
  ruleReleaseFacts();

  console.log(`\n[L4 文档巡检] ${DRY ? 'DRY-RUN（不修改）' : '自动修复'} — ${new Date().toISOString().slice(0, 10)}\n`);
  for (const r of report) console.log(r);
  const hard = report.filter((r) => r.startsWith('🔴')).length;
  console.log(`\n汇总：${DRY ? '待处理' : '已修复'} ${fixed} 项 · 报告 ${report.length - fixed} 项 · 硬失败 ${hard} 项\n`);
  // v9.1.2（B03-005）：🔴 必须非零退出。此前恒 exit 0，22+ 条 🔴 只落在报告文本里，
  // 硬失败只能靠 weekly workflow `grep 🔴` 兜底 → push 门禁形同虚设。
  // 🟡/⚠️ 属「已自动修复」或「需关注但不阻塞」，保持 exit 0，避免把建议误判成流水线红。
  return hard;
}

if (require.main === module) {
  process.exit(runAll() ? 1 : 0);
}
module.exports = { runAll, RULES: { ruleScriptsDoc, ruleSourceAuditFacts } };
