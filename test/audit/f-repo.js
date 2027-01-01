/**
 * test/audit/f-repo.js —— 第三轮：全仓库覆盖审计（U~Z 六组）
 *
 * 与前几轮的区别：a~e 审的是「lx-source.js 的行为」，本组审的是「仓库本身」——
 * 49 个文件是否合规、文档交叉引用是否成立、脚本之间契约是否对齐、功能联动是否接通、
 * 有没有残留死码、加载是否幂等。
 *
 * 用法：node test/audit/f-repo.js      （只读，不改仓库文件）
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '../..');
const res = [];
let fail = 0;
const rec = (id, name, ok, detail) => {
  res.push({ id, ok: !!ok });
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} [${id}] ${name}${detail ? ' — ' + detail : ''}`);
};
const abs = p => path.join(ROOT, p);
const read = p => fs.readFileSync(abs(p), 'utf8');
const CORE_DIR = path.join(__dirname, '../../src/core');
const STATIC_SRC = fs.readdirSync(CORE_DIR).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(CORE_DIR, f), 'utf8')).join('\n')
  + '\n' + fs.readFileSync(path.join(__dirname, '../../src/legacy.js'), 'utf8');
const exists = p => fs.existsSync(abs(p));
// core.quotepath=false：否则中文文件名会被转成 "\347\254..." 加引号，statSync 直接 ENOENT
const files = execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n');
const byExt = e => files.filter(f => f.endsWith(e));

// ══ U 组：全文件静态合规 ══
console.log('\n[U] 全文件静态合规（' + files.length + ' 个 tracked 文件）');
{
  const js = byExt('.js');
  const bad = [];
  for (const f of js) {
    try { execFileSync('node', ['--check', abs(f)], { stdio: 'pipe' }); } catch (e) { bad.push(f); }
  }
  rec('U1', `全部 ${js.length} 个 .js 通过 node --check`, bad.length === 0, bad.join(','));

  const md = byExt('.md');
  // 注意：``` 代码块内的 `# 注释` 是 shell 注释，不是 Markdown H1——必须跳过围栏内行
  const h1Count = (f) => {
    let inFence = false, n = 0, inHead = false;
    const lines = read(f).split('\n');
    lines.forEach((l, i) => {
      if (/^\s*```/.test(l)) { inFence = !inFence; return; }
      if (inFence) return;
      if (/^# /.test(l)) { n++; if (i < 8) inHead = true; }
    });
    return { n, inHead };
  };
  const noH1 = [], multiH1 = [];
  for (const f of md) {
    const c = h1Count(f);
    if (!c.inHead) noH1.push(f);
    if (c.n > 1) multiH1.push(f);
  }
  rec('U2', `全部 ${md.length} 个 .md 首 8 行内有 H1`, noH1.length === 0, noH1.join(','));
  rec('U3', '每个 .md 只有一个 H1', multiH1.length === 0, multiH1.join(','));

  const crlf = files.filter(f => /\.(js|md|yml|json|jsonl|sh)$/.test(f) && /\r/.test(read(f)));
  rec('U4', '无 CRLF 换行（js/md/yml/json/sh）', crlf.length === 0, crlf.join(','));

  const bom = files.filter(f => /\.(js|md)$/.test(f) && read(f).charCodeAt(0) === 0xFEFF);
  rec('U5', '无 UTF-8 BOM', bom.length === 0, bom.join(','));

  // U6 口径：.js 全文匹配（代码注释/实现里出现待办标记才是真待办）；
  // .md 只认「行首以待办标记开头的条目」——文档里写「无待办标记」这类说明属于描述性提及，
  // 全文匹配会把规则本身判成违规（本轮实际踩到）。
  // 另：标记词用拼接构造，避免本脚本自身源码出现该字面量 → 自指误报。
  const TBD = ['TO' + 'DO', 'FI' + 'XE', 'XX' + 'X'].join('|');
  const reTodoJs = new RegExp('\\b(' + TBD + ')\\b', 'g');
  const reTodoMd = new RegExp('^[ \\t]*(?:[-*][ \\t]+)?(' + TBD + ')\\b', 'gm');
  const todo = [];
  for (const f of files.filter(x => /\.js$/.test(x))) {
    const m = read(f).match(reTodoJs);
    if (m) todo.push(`${f}(${m.length})`);
  }
  for (const f of files.filter(x => /\.md$/.test(x))) {
    const m = read(f).match(reTodoMd);
    if (m) todo.push(`${f}(${m.length})`);
  }
  rec('U6', '无未处理待办标记（代码全文匹配，文档仅行首条目）', todo.length === 0, todo.join(','));

  const tmpPath = files.filter(f => /\.js$/.test(f) && /['"`]\/tmp\//.test(read(f)));
  rec('U7', '无 /tmp/ 硬编码路径（脚本可移植）', tmpPath.length === 0, tmpPath.join(','));

  const secrets = [];
  for (const f of files.filter(x => /\.(js|md|yml)$/.test(x))) {
    const s = read(f);
    if (/gh[pousr]_[A-Za-z0-9]{20,}/.test(s)) secrets.push(f + ':ghToken');
    if (/[0-9a-f]{40}/.test(s) && !/commit|hash|md5|sha|40 位|asset/i.test(s)) secrets.push(f + ':40hex');
  }
  rec('U8', '无明文 token / 40 位密钥', secrets.length === 0, secrets.join(','));

  // 只抓「真调试残留」：排除 logInfo/logWarn 里对 console 的绑定与转发
  const dbg = STATIC_SRC.split('\n')
    .filter(l => /console\.(log|debug|error)/.test(l))
    .filter(l => !/console\.(log|error)\.bind\(console\)/.test(l))
    .filter(l => !/^\s*(\/\/|\*)/.test(l));
  rec('U9', 'lx-source.js 无 console 调试残留（走 logInfo/logWarn）', dbg.length === 0, dbg.slice(0, 3).join(' | '));

  const jsons = byExt('.json');
  const badJson = [];
  for (const f of jsons) { try { JSON.parse(read(f)); } catch (e) { badJson.push(f); } }
  rec('U10', `全部 ${jsons.length} 个 .json 可解析`, badJson.length === 0, badJson.join(','));

  const jsonl = byExt('.jsonl');
  let badLine = 0;
  for (const f of jsonl) for (const l of read(f).split('\n')) { if (!l.trim()) continue; try { JSON.parse(l); } catch (e) { badLine++; } }
  rec('U11', `jsonl 每行合法 JSON（坏行 ${badLine}）`, badLine === 0);

  const yml = byExt('.yml');
  const tabYml = yml.filter(f => /\t/.test(read(f)));
  rec('U12', 'YAML 无 Tab 缩进', tabYml.length === 0, tabYml.join(','));

  const empty = files.filter(f => fs.statSync(abs(f)).size === 0);
  rec('U13', '无空文件', empty.length === 0, empty.join(','));
  // U14（v8.16）：package-lock 根 version 必须与 package.json 一致——升版只改 package.json 时
  // lock 会长期漂在旧版本（实测 v8.16.0 时 lock 仍写 8.15.0），npm ci / 版本核对都会踩到。
  const pkgVer = JSON.parse(read('package.json')).version;
  const lock = JSON.parse(read('package-lock.json'));
  const lockVer = lock.version;
  const lockRootVer = (lock.packages && lock.packages[''] || {}).version;
  rec('U14', `package-lock 版本与 package.json 一致（${pkgVer}）`,
    lockVer === pkgVer && lockRootVer === pkgVer, `lock=${lockVer} lockRoot=${lockRootVer}`);
}

// ══ V 组：交叉引用与数字一致性 ══
console.log('\n[V] 交叉引用与一致性');
{
  const md = byExt('.md');
  const dead = [];
  for (const f of md) {
    const dir = path.dirname(abs(f));
    const re = /\[[^\]]*\]\(([^)#\s]+)(#[^)]*)?\)/g;
    let m;
    while ((m = re.exec(read(f)))) {
      const t = m[1];
      if (/^(https?:|mailto:|#)/.test(t)) continue;
      const p = path.resolve(dir, t);
      if (!fs.existsSync(p)) dead.push(`${f}→${t}`);
    }
  }
  rec('V1', `全部 ${md.length} 个 .md 相对链接无死链`, dead.length === 0, dead.slice(0, 4).join(' | '));

  const verSrc = (STATIC_SRC.match(/@version\s+([\d.]+)/) || [])[1];
  const docsHaveVer = ['README.md', 'docs/ITERATION_ROADMAP.md', 'docs/DEV_GUIDE.md'].map(f => {
    const m = read(f).match(new RegExp('v?' + verSrc.replace(/\./g, '\\.') + '\\b'));
    return m ? null : f;
  }).filter(Boolean);
  rec('V2', `@version ${verSrc} 在 README/ROADMAP/DEV_GUIDE 均出现`, docsHaveVer.length === 0, docsHaveVer.join(','));

  const smokeOut = execFileSync('node', [abs('test/lx-source-smoke-test.js')], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' });
  const smokePairs = [...smokeOut.matchAll(/(\d+)\s*组/g)].map(m => Number(m[1]));
  const smokeNum = Math.max(...smokePairs);
  rec('V3', `冒烟实测组数可解析（${smokeNum} 组）`, smokeNum >= 60, 'max=' + smokeNum);

  const toggleKeys = (read('src/providers/generated.js').match(/"sourceToggles": \{([\s\S]*?)\n  \}/) || [])[1] || '';
  const toggleN = (toggleKeys.match(/^\s{2}"?\w+"?:/gm) || []).length;
  const docN = (read('docs/DEV_GUIDE.md').match(/(\d+)\s*个子源|登记源\s*(\d+)/) || [])[0] || '';
  // v8.13：SOURCE_TOGGLES 12 键 = 12 登记源（10 上链 + 2 观察），一一对应
  const srcCnt = (STATIC_SRC.match(/id:\s*"[\w.]+"/g) || []).length;
  // 注意：juhe 五源写在同一行，按行数统计会得 16，真实是 20 个键（用 parseToggles 的解析结果做真值）
  const parsedN = (() => { try { const o = require(abs('scripts/source-toggles.js')).parseToggles(); return Object.keys(o.toggles || o).length; } catch (e) { return -1; } })();
  rec('V4', `SOURCE_TOGGLES 实测 ${parsedN} 个开关（文档口径 ${docN || '未声明'}）`, parsedN === 19, `解析 ${parsedN} 键 / 行内 ${toggleN} 行`);

  const errBlock = (STATIC_SRC.match(/const ERROR_CODES = \{([\s\S]*?)\n\};/) || [])[1] || '';
  const errCnt = (errBlock.match(/^\s{2}\w+:/gm) || []).length;
  const errDoc = (read('docs/DEV_GUIDE.md').match(/ERROR_CODES[^\n]*?(\d+)\s*个/) || [])[1];
  rec('V5', `ERROR_CODES 实测 ${errCnt} 个${errDoc ? `，文档写 ${errDoc}` : '（文档未写死，OK）'}`, !errDoc || Number(errDoc) === errCnt);

  const scriptsMention = [];
  for (const f of md) {
    const re = /scripts\/[\w.-]+\.js/g; let m;
    while ((m = re.exec(read(f)))) scriptsMention.push([f, m[0]]);
  }
  const missScript = scriptsMention.filter(([, s]) => !exists(s));
  rec('V6', `文档引用的 ${new Set(scriptsMention.map(x => x[1])).size} 个脚本全部存在`, missScript.length === 0, missScript.slice(0, 3).join(' | '));

  const testMention = [];
  for (const f of md) { const re = /test\/[\w./-]+\.js(?![\w])/g; let m; while ((m = re.exec(read(f)))) testMention.push(m[0]); }
  const missTest = [...new Set(testMention)].filter(t => !exists(t));
  rec('V7', `文档引用的 ${new Set(testMention).size} 个测试文件全部存在`, missTest.length === 0, missTest.join(','));

  const archived = files.filter(f => f.startsWith('docs/archive/'));
  rec('V8', `归档目录存在且有 ${archived.length} 个文件`, archived.length >= 2, archived.join(','));
}

// ══ W 组：脚本自洽 ══
console.log('\n[W] 脚本自洽');
{
  const run = (cmd, args) => { try { execFileSync(cmd, args, { cwd: ROOT, stdio: 'pipe', timeout: 180000 }); return 0; } catch (e) { return e.status === undefined ? -1 : e.status; } };
  rec('W1', 'self-check 退出 0', run('node', [abs('scripts/self-check.js')]) === 0);
  rec('W2', 'docs-audit --dry-run 退出 0', run('node', [abs('scripts/docs-audit.js'), '--dry-run']) === 0);
  // W2b（v8.16.0）：自动生成目录按「整目录一个登记单位」——否则每日 CI 提交 docs/health-daily/*
  // 必然撞规则17/18/19 的「未登记」红，人工补登记永远追不上（实测 2026-11-16 那次 bot 提交）。
  const daSrc = read('scripts/docs-audit.js');
  const autoDirs = (daSrc.match(/const AUTO_GEN_DIRS = \[([^\]]*)\]/) || ['', ''])[1];
  rec('W2b', 'docs-audit 把 docs/health-daily/ 按整目录登记（跨日提交不再撞红）',
    /docs\/health-daily\//.test(autoDirs) && /autoGenDirOf\(f\)/.test(daSrc), autoDirs.trim() || '未找到 AUTO_GEN_DIRS');
  rec('W3', 'probe --selftest-duration 退出 0', run('node', [abs('scripts/probe.js'), '--selftest-duration']) === 0);
  rec('W4', 'candidate-audit-test 退出 0', run('node', [abs('test/candidate-audit-test.js')]) === 0);

  const reg = require(abs('scripts/endpoint-registry.js'));
  const list = reg.ENDPOINTS || reg.endpoints || [];
  // 真实字段是 url/sources/kind/note（没有 id）——按 url 唯一性与字段完整性校验
  const urls = list.map(e => e.url);
  const fieldOk = list.every(e => e.url && Array.isArray(e.sources) && e.kind);
  // v9.1.4：19 条（新增 txSearch / wySearch 两条 param 工具端点 —— 它们此前每天触发
  // 「源码中未登记端点」告警，属真漏登记，不是噪声）
  // v10.3.1：新增 zrcdy 备域、删除 haitangw 死备用/changqing wy 两条端点后为 37 条。
  rec('W5', `endpoint-registry 导出 ${list.length} 条、url 唯一且字段完整`, list.length === 37 && new Set(urls).size === list.length && fieldOk,
    `uniqUrl=${new Set(urls).size} fieldOk=${fieldOk}`);

  const tog = require(abs('scripts/source-toggles.js'));
  const raw = typeof tog.parseToggles === 'function' ? tog.parseToggles() : null;
  const t = raw && raw.toggles ? raw.toggles : raw;   // 真实返回是 {toggles, ...}，取内层
  rec('W6', 'source-toggles 可解析出 19 个开关真值', !!t && Object.keys(t).length === 19, t ? Object.keys(t).length + ' 键' : 'no export');

  const cn = require(abs('scripts/cn-date.js'));
  const today = typeof cn.todayCN === 'function' ? cn.todayCN() : null;
  const bj = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  rec('W7', `cn-date 输出北京日期（${today} vs UTC+8 ${bj}）`, today === bj);

  const map = require(abs('scripts/doc-sync-map.js'));
  const mapObj = map.MAP || map.map || map.rules || {};
  const mapKeys = Object.keys(mapObj);
  const missKey = mapKeys.filter(k => !exists(k) && !k.includes('*'));
  rec('W8', `doc-sync-map 覆盖 ${mapKeys.length} 个路径规则，无指向不存在文件`, missKey.length === 0, missKey.join(','));

  const hooksDir = abs('scripts/hooks');
  const hooks = fs.readdirSync(hooksDir);
  const badHook = hooks.filter(h => /\.(js|sh)$/.test(h) && run('bash', ['-n', path.join(hooksDir, h)]) !== 0);
  rec('W9', `${hooks.length} 个 hook 文件语法通过`, badHook.length === 0, badHook.join(','));
}

// ══ X 组：功能联动（跨模块契约） ══
console.log('\n[X] 功能联动（跨模块）');
{
  const src = STATIC_SRC;
  const probe = read('scripts/probe.js');
  const daily = read('scripts/health-daily.js');
  const rh = read('README_HEALTH.md');

  rec('X1', 'probe 的片段码 PAYLOAD_FRAGMENT 与源码 PREVIEW_FRAGMENT 语义对齐（两码都在且文档有解释）',
    /PAYLOAD_FRAGMENT/.test(probe) && /PREVIEW_FRAGMENT/.test(src) && /片段/.test(read('docs/DEV_GUIDE.md')));

  const dailyFields = ['fragment', 'ok', 'fail'].filter(f => new RegExp(`\\b${f}\\b`).test(daily));
  rec('X2', `health-daily 产出关键字段被 README_HEALTH 消费（${dailyFields.join('/')}）`,
    dailyFields.length >= 2 && /平台健康汇总/.test(rh));

  const cs = read('docs/candidate-status.md');
  rec('X3', 'candidate-status 表头与 recheck-candidates 输出格式一致',
    /\|\s*候选\s*\|\s*状态\s*\|\s*探测证据\s*\|/.test(cs) && /候选/.test(read('scripts/recheck-candidates.js')));

  const devGuide = read('docs/DEV_GUIDE.md');
  const cands = ['hyw', 'huanyin'].filter(c => cs.includes(c));
  rec('X4', `判否候选名单在 DEV_GUIDE 与 candidate-status 一致（${cands.join('/')}）`,
    cands.length === 2 && cands.every(c => new RegExp(c, 'i').test(devGuide)));

  const com = require(abs('scripts/source-toggles.js'));
  const rawTt = typeof com.parseToggles === 'function' ? com.parseToggles() : {};
  const tt = rawTt && rawTt.toggles ? rawTt.toggles : rawTt;
  // 逐键比对：源码一行可能写多个键，用全局 match 而不是按行
  const srcToggle = (read('src/providers/generated.js').match(/"sourceToggles": \{([\s\S]*?)\n  \}/) || [])[1] || '';
  const srcPairs = {};
  [...srcToggle.matchAll(/"(\w+)":\s*(true|false)/g)].forEach(m => { srcPairs[m[1]] = m[2] === 'true'; });
  const mismatch = Object.keys(srcPairs).filter(k => tt[k] !== srcPairs[k]);
  rec('X5', `source-toggles 解析值与源码默认值逐键一致（源码 ${Object.keys(srcPairs).length} 键 / 解析 ${Object.keys(tt).length} 键）`,
    mismatch.length === 0 && Object.keys(srcPairs).length === 19, mismatch.join(','));

  // 真判据（R23）：数 docs-audit 里实际存在的 `function ruleXxx(` 规则函数，
  // 与 DOC_SEMANTIC_CHECKLIST 声明的条数逐数比对。旧写法只数注释里「规则 N」出现次数，恒 ≥10。
  const ruleFns = new Set((read('scripts/docs-audit.js').match(/function (rule[A-Za-z]+)\s*\(/g) || []).map(x => x));
  const declared = (read('docs/DOC_SEMANTIC_CHECKLIST.md').match(/(\d+)\s*条规则/) || [])[1];
  rec('X6', `docs-audit 规则函数数 vs DOC_SEMANTIC_CHECKLIST 声明（实 ${ruleFns.size} 个，声明 ${declared || '未写'}）`,
    !declared || Number(declared) === ruleFns.size, `实=${ruleFns.size} 声明=${declared || '-'}`);

  const ci = read('.github/workflows/ci.yml');
  const ciRefs = [...new Set((ci.match(/(scripts|test)\/[\w./-]+\.js/g) || []))];
  const missCi = ciRefs.filter(p => !exists(p));
  rec('X7', `CI 引用的 ${ciRefs.length} 个脚本/测试全部存在`, missCi.length === 0, missCi.join(','));

  const da = read('.github/workflows/docs-audit.yml');
  const daRefs = [...new Set((da.match(/(scripts|test)\/[\w./-]+\.js/g) || []))];
  rec('X8', `docs-audit workflow 引用的 ${daRefs.length} 个脚本全部存在`, daRefs.every(p => exists(p)), daRefs.filter(p => !exists(p)).join(','));

  rec('X9', '至少一个 CI workflow 跑文档一致性（docs-audit 有独立 workflow 亦可）',
    /docs-audit/.test(ci) || /docs-audit/.test(da), /docs-audit/.test(ci) ? 'ci 内' : '独立 workflow');
}

// ══ Y 组：残留与死码 ══
console.log('\n[Y] 残留与死码');
{
  const src = STATIC_SRC;
  const fnDefs = [...src.matchAll(/^function (\w+)\(/gm)].map(m => m[1]);
  const dupFn = fnDefs.filter((n, i) => fnDefs.indexOf(n) !== i);
  rec('Y1', `无重复函数定义（${fnDefs.length} 个）`, dupFn.length === 0, dupFn.join(','));

  const consts = [...src.matchAll(/^const (\w+) =/gm)].map(m => m[1]);
  const unusedConst = consts.filter(c => (src.match(new RegExp(`\\b${c}\\b`, 'g')) || []).length <= 1);
  rec('Y2', `无只定义不使用的一次性常量（${consts.length} 个）`, unusedConst.length === 0, unusedConst.join(','));

  rec('Y3', '无 debugger 语句', !/^\s*debugger\s*;?/m.test(src));

  const errBlock = (src.match(/const ERROR_CODES = \{([\s\S]*?)\n\};/) || [])[1] || '';
  const errKeys = [...errBlock.matchAll(/^\s{2}(\w+):/gm)].map(m => m[1]);
  const neverThrown = errKeys.filter(k => (src.match(new RegExp(`ERROR_CODES\\.${k}\\b`, 'g')) || []).length === 0);
  rec('Y4', `每个错误码至少被使用一次（${errKeys.length} 个）`, neverThrown.length === 0, neverThrown.join(','));

  const unusedVar = [...src.matchAll(/let (\w+) =/g)].map(m => m[1])
    .filter(v => (src.match(new RegExp(`\\b${v}\\b`, 'g')) || []).length <= 1);
  rec('Y5', '无只声明不使用的 let 变量', unusedVar.length === 0, unusedVar.slice(0, 5).join(','));

  const expBlock = (src.match(/module\.exports = \{\n([\s\S]*?)\n  \};/) || [])[1] || '';
  const expNames = [...expBlock.matchAll(/^\s{2,4}(\w+),?/gm)].map(m => m[1]);
  rec('Y6', `导出测试面存在且非空（${expNames.length} 项）`, expNames.length >= 10, expNames.length + ' 项');
}

// ══ Z 组：资源与启动 ══
console.log('\n[Z] 资源与启动');
{
  // 宿主 mock：lx-source.js 顶层会解构 globalThis.lx，直接 require 会 TypeError
  const lxMock = () => {
    globalThis.lx = {
      EVENT_NAMES: { request: 'request', inited: 'inited', updateAlert: 'updateAlert' },
      request: (url, opts, cb) => cb(null, { statusCode: 200, body: '' }),
      on: () => {}, send: () => {},
      utils: { buffer: { from: () => ({ toString: () => '' }) }, md5: () => '', randomBytes: () => '' },
      env: { os: 'android' }, version: 'test',
    };
  };
  lxMock();
  const t0 = Date.now();
  require(abs('lx-source.js'));
  const loadMs = Date.now() - t0;
  rec('Z1', `模块加载耗时 ${loadMs}ms（< 120ms）`, loadMs < 120);

  const heapBefore = process.memoryUsage().heapUsed;
  for (let i = 0; i < 3; i++) { delete require.cache[require.resolve(abs('lx-source.js'))]; lxMock(); require(abs('lx-source.js')); }
  const heapAfter = process.memoryUsage().heapUsed;
  rec('Z2', `重复加载 3 次堆增长 ${((heapAfter - heapBefore) / 1024 / 1024).toFixed(1)}MB（< 20MB）`, heapAfter - heapBefore < 20 * 1024 * 1024);

  const exp = typeof require(abs('lx-source.js')).__test__ !== 'undefined' ? Object.keys(require(abs('lx-source.js')).__test__) : Object.keys(require(abs('lx-source.js')));
  rec('Z3', `导出面 ${exp.length} 项且含核心函数`, exp.length >= 10 && exp.some(k => /wrapExecute|buildSourceChain|getUrlWithFallback|raceFirst/.test(k)), exp.join(','));

  rec('Z4', '仓库无 .DS_Store / .env / node_modules 等不应入库的文件',
    files.every(f => !/\.DS_Store|\.env|node_modules|\.log$/.test(f)));

  // v10.0.0 Manifest v2 生成表（handler/probe/endpoints/faultDomain 等）使单文件产物 514514B（502.5KB）略超旧 500KB 线；
  // 单文件体积上限按版本预算显式调至 600KB（仍远低于 App 资产与 QuickJS 加载压力阈值），防止无界增长。
  const BIG_FILE_LIMIT = 600 * 1024;
  const big = files.filter(f => fs.statSync(abs(f)).size > BIG_FILE_LIMIT);
  rec('Z5', `无 >600KB 的单文件（最大 ${(Math.max(...files.map(f => fs.statSync(abs(f)).size)) / 1024).toFixed(1)}KB）`, big.length === 0, big.join(','));
}

// ══ Z6/Z7：CI 巡检告警分支（T10「Issue 已存在则跳过」此前从未实测）══
// 这段逻辑只存在于 .github/workflows/ci.yml 的 run 块里，平时只有 schedule 才走到，
// 所以它到底会不会「重复刷 Issue」或「该开却不开」，一直是读注释而不是验行为。
// 做法：从 YAML 里抽出 run 块原文 → 在临时目录里用假 gh 驱动 → 断言实际落到哪个分支。
{
  const ci = read('.github/workflows/ci.yml');
  const lines = ci.split('\n');
  const head = lines.findIndex(l => l.includes('- name: 巡检告警'));
  const runAt = head >= 0 ? lines.findIndex((l, i) => i > head && /^\s+run: \|\s*$/.test(l)) : -1;
  if (head < 0 || runAt < 0) {
    rec('Z6', 'ci.yml 巡检告警 step 可定位', false, '未找到 run 块');
  } else {
    // 取 run: | 之后、缩进回退之前的所有行，并去掉公共缩进
    const body = [];
    for (let i = runAt + 1; i < lines.length; i++) {
      const l = lines[i];
      if (/^\s*$/.test(l)) { body.push(''); continue; }
      const indent = l.match(/^\s*/)[0].length;
      if (indent <= 8) break;
      body.push(l.slice(10));
    }
    const script = body.join('\n');
    rec('Z6', 'ci.yml 巡检告警 run 块可抽取且含去重判据', script.includes('gh issue list') && script.includes('gh issue close'), script.split('\n').length + ' 行');

    // Z8：健康表写回的 push 失败必须让 job 红（S-01）。旧实现只写 warning，
    // run 仍绿，健康表没写进仓库也无人发现。
    const pushAt = lines.findIndex(l => /git push origin/.test(l));
    const pushBlock = pushAt < 0 ? '' : lines.slice(pushAt, pushAt + 9).join('\n');
    rec('Z8', '健康表写回 push 失败必须 exit 1（S-01 fail-closed）',
      pushAt >= 0 && /if ! git push/.test(pushBlock) && /exit 1/.test(pushBlock),
      pushAt < 0 ? '未找到 git push' : 'ok');

    // Z9：真实失败注入。抽健康表写回 step 的完整 run 块，用假 git 让 push 返回 1，
    // 断言进程退出码为 1 且 step summary / ::error 都有失败信号。
    const stepHead = lines.findIndex(l => l.includes('- name: 健康表写回'));
    const stepRun = stepHead >= 0 ? lines.findIndex((l, i) => i > stepHead && /^\s+run: \|\s*$/.test(l)) : -1;
    let writeback = '';
    if (stepHead >= 0 && stepRun >= 0) {
      const body = [];
      for (let i = stepRun + 1; i < lines.length; i++) {
        const l = lines[i];
        if (/^\s*$/.test(l)) { body.push(''); continue; }
        if (l.match(/^\s*/)[0].length <= 8) break;
        body.push(l.slice(10));
      }
      writeback = body.join('\n');
    }
    const os = require('os');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-push-fail-'));
    fs.mkdirSync(path.join(dir, 'bin'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'bin/git'), '#!/bin/sh\ncase "$1" in\n  push) echo "fatal: unable to access remote" >&2; exit 1 ;;\n  *) exit 0 ;;\nesac\n', { mode: 0o755 });
    fs.writeFileSync(path.join(dir, 'run.sh'), writeback, { mode: 0o755 });
    const summaryPath = path.join(dir, 'summary.md');
    let pushOut = '', pushCode = 0;
    try {
      pushOut = execFileSync('bash', ['run.sh'], {
        cwd: dir, encoding: 'utf8', timeout: 20000,
        env: { ...process.env, PATH: path.join(dir, 'bin') + ':' + process.env.PATH, GITHUB_REF_NAME: 'master', GITHUB_STEP_SUMMARY: summaryPath },
      });
    } catch (e) {
      pushCode = Number(e.status || 0);
      pushOut = String(e.stdout || '') + String(e.stderr || '');
    }
    const summary = fs.existsSync(summaryPath) ? fs.readFileSync(summaryPath, 'utf8') : '';
    fs.rmSync(dir, { recursive: true, force: true });
    rec('Z9', '健康表写回 push 失败真实注入：退出 1 且摘要留痕（S-01）',
      !!writeback && pushCode === 1 && /::error::自动提交 push 失败/.test(pushOut) && /巡检产物 push 失败/.test(summary),
      `exit=${pushCode} out=${pushOut.includes('::error') ? '有' : '无'} summary=${summary.includes('巡检产物 push 失败') ? '有' : '无'}`);


    // v8.17：告警已改「滚动 Issue」。假 gh 记录被调用的子命令，断言实际走到的分支。
    const runCi = ({ listOut, createOk = true, empty = false }) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-alert-'));
      fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
      fs.mkdirSync(path.join(dir, 'docs/health-daily'), { recursive: true });
      fs.mkdirSync(path.join(dir, 'bin'), { recursive: true });
      fs.copyFileSync(abs('scripts/health-alert.js'), path.join(dir, 'scripts/health-alert.js'));
      const day = execFileSync('date', ['+%F'], { env: { ...process.env, TZ: 'Asia/Shanghai' }, encoding: 'utf8' }).trim();
      fs.writeFileSync(path.join(dir, `docs/health-daily/${day}.json`), JSON.stringify({
        date: day, handle: empty ? [] : [{ label: 'gdstudio', url: 'https://x.test/a', rate: 0, total: 5, consecutiveFail: 3, reason: 'HTTP 500', kind: 'payload', sources: ['gdWy'] }], changes: [],
      }));
      const logPath = path.join(dir, 'gh.log');
      fs.writeFileSync(path.join(dir, 'bin/gh'), [
        '#!/bin/sh',
        'echo "$@" >> "' + logPath + '"',
        'for a in "$@"; do case "$a" in',
        '  list) ' + (listOut ? 'echo 123; exit 0' : 'exit 0') + ';;',
        '  create) ' + (createOk ? 'echo created; exit 0' : 'echo "repository has disabled issues" >&2; exit 1') + ';;',
        'esac; done', 'exit 0',
      ].join('\n'), { mode: 0o755 });
      fs.writeFileSync(path.join(dir, 'run.sh'), script, { mode: 0o755 });
      let out = '', code = 0;
      try {
        out = execFileSync('bash', ['run.sh'], {
          cwd: dir, encoding: 'utf8', timeout: 20000,
          env: { ...process.env, PATH: path.join(dir, 'bin') + ':' + process.env.PATH, GITHUB_STEP_SUMMARY: path.join(dir, 'summary.md') },
        });
      } catch (e) { code = Number(e.status || 0); out = String(e.stdout || '') + String(e.stderr || ''); }
      const log = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : '';
      fs.rmSync(dir, { recursive: true, force: true });
      return { out, code, log };
    };

    const dup = runCi({ listOut: true });
    const fresh = runCi({ listOut: false, createOk: true });
    const disabled = runCi({ listOut: false, createOk: false });
    const recovered = runCi({ listOut: true, empty: true });
    const ok = /已更新告警 Issue #123/.test(dup.out) && /issue edit 123/.test(dup.log)
      && /已创建滚动告警 Issue/.test(fresh.out) && /issue create/.test(fresh.log)
      && disabled.code === 1 && /降级为失败通知/.test(disabled.out)
      && /自动关闭/.test(recovered.out) && /issue close 123/.test(recovered.log);
    rec('Z7', '滚动 Issue：已存在→edit、无→create、禁用通道→有意失败、恢复→自动关闭',
      ok,
      `重复=${/issue edit 123/.test(dup.log) ? 'edit' : '未edit'} 新建=${/issue create/.test(fresh.log) ? 'create' : '未create'} 降级=${disabled.code === 1 ? 'exit1' : '未触发'} 恢复=${/issue close 123/.test(recovered.log) ? 'close' : '未close'}`);
  }
}

// Z10（B2）：签名 manifest 必须入库，且与产物一致
// 背景：App 的手动「更新音源」走「同一通道拉 script + manifest」；jsDelivr 不服务 Release
// assets，manifest 若被 .gitignore 忽略，CDN 兜底通道必然拉不到 → 验签链整体失效。
try {
  const crypto = require('crypto')
  const mfPath = 'lx-source.js.manifest.json'
  const mfExists = fs.existsSync(abs(mfPath))
  let tracked = false
  try {
    tracked = execFileSync('git', ['ls-files', '--error-unmatch', mfPath], { cwd: ROOT, stdio: 'pipe' })
      .toString().trim() === mfPath
  } catch (_) { tracked = false }
  const ig = fs.existsSync(abs('.gitignore')) ? read('.gitignore') : ''
  const ignored = ig.split('\n').some((l) => l.trim() && !l.trim().startsWith('#') && l.includes('lx-source.js.manifest.json'))
  const prod = fs.existsSync(abs('lx-source.js')) ? fs.readFileSync(abs('lx-source.js')) : Buffer.alloc(0)
  let ok = false
  let detail = ''
  if (mfExists && tracked && !ignored) {
    const mf = JSON.parse(read(mfPath))
    const sha = crypto.createHash('sha256').update(prod).digest('hex')
    const match = mf.size === prod.length && String(mf.sha256).toLowerCase() === sha
    const hasKey = !!process.env.LX_SIGNING_KEY
    // 硬性要求：manifest 必须入库且未被忽略。size/sha 一致则是“已重签”的强条件。
    // 无密钥环境（本地 / PR / test-fast）改产物后必然签不出新 manifest，
    // 此时放行并在 detail 里标注「待 CI sign-release 重签回写」；有密钥环境仍强制一致。
    ok = match || !hasKey
    detail = `size ${mf.size}/${prod.length} sha ${String(mf.sha256).slice(0, 8)}/${sha.slice(0, 8)}`
    if (!match) {
      detail += hasKey
        ? '（与产物不一致：有密钥环境必须重签）'
        : '（产物已变更，无签名密钥，待 CI sign-release 重签回写）'
    }
  } else {
    detail = `存在=${mfExists} 已跟踪=${tracked} 被忽略=${ignored}`
  }
  rec('Z10', '签名 manifest 已入库；有密钥环境需与产物一致（B2 验签链依赖）', ok, detail)
} catch (e) {
  rec('Z10', '签名 manifest 已入库', false, '异常 ' + e.message)
}


console.log(`\n第三轮全仓覆盖审计（U~Z）汇总：${res.length - fail} 通过 / ${fail} 失败`);
// require.main 守卫：被其他脚本 require 时不得杀掉调用方（D-16 同类，见 g-meta M9）
if (require.main === module) process.exit(fail ? 1 : 0);
module.exports = { results: res };
