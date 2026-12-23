// ============================================================
// v9.0 业务层 · 12-provider-contract（供应商契约校验（PROVIDER_CONTRACT / validateProviderContracts / 覆盖缺口））
// v9.12.0：依赖已显式化（直接 import canonical 模块）；不再通过 dep(name)/legacy 注入
// ============================================================
const { SOURCE_HANDLERS } = require("./26-handler-registry.js");
const PROVIDER_SPECS = require("../providers/index.js");
const { summary: PROVIDER_SUMMARY, handlerNames: GENERATED_HANDLER_NAMES, sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE } = require("../providers/generated.js");
const { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require("./11-provider-meta.js");
const { PLATFORM_QUALITIES } = require("./09-match.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { SOURCE_TOGGLES } = require("./35-source-switch.js");

// R77（R76 治理项）：复核日期必须新鲜。过期超过宽限天数未复核 → 契约失败，
// 逼人工复核或显式顺延（顺延本身同样受窗口约束，不会无限拖）。
// R83（K43 根治）：原来所有登记项共用 14 天宽限，而 15 个登记项的 reviewAt 全是
// 2026-11-23 → 全部在 2026-12-07 同一刻集体过期（到期前没人动，到期后整仓红）。
// 改为「按源滚动窗口」：每个登记项可声明 reviewEveryDays（7~365 天），未声明才回落到
// REVIEW_GRACE_DAYS。reviewAt 语义仍是「上一次真实复核日」，R78 的「不得写未来日期」
// 规则原样保留 —— 窗口只决定这次复核能撑多久，不允许把日期改成将来来绕过期。
const REVIEW_GRACE_DAYS = 14;
const REVIEW_EVERY_MIN_DAYS = 7;
const REVIEW_EVERY_MAX_DAYS = 365;
// R78（R77 顺延留下的洞）：reviewAt 语义是「上一次真实复核的日期」，写未来日期等于用
// 日历绕过上面那道过期判定（nowMs - ts 变负永远不超窗）。这里反向卡死：晚于当前超过
// FUTURE_TOLERANCE 判非法。容差 1 天是因为 reviewAt 只到日历日精度、按 UTC 零点解析，
// 北京凌晨（00:00~08:00）时 UTC 仍是前一日，今天的日期会算成 +4~8h。
const REVIEW_FUTURE_TOLERANCE_MS = 24 * 3600 * 1e3;
// R81 真机 P0：真机 QuickJS 2024（wrapper-android 2.4.0）把 Date 包成 Proxy，宿主
// user-api-preload.js 的 freezeObjectProperty(globalThis) 又把 Date.parse 冻结成
// non-configurable/non-writable，读 Date.parse 会抛 "proxy: inconsistent get"（栈
// checkFresh → validateProviderContracts → legacy.js）。V8/Node/旧版 QuickJS 都不校验
// 这个 invariant，所以本地门禁全绿、真机初始化直接失败。这里改用纯算术解析 YYYY-MM-DD，
// 不碰 Date 的任何静态方法（Date.now 已证真机可用，保留不动）。
function parseYmdToMs(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
  if (!m) return NaN;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (!(mo >= 1 && mo <= 12) || !(d >= 1 && d <= 31)) return NaN;
  // 日历年 → 距 1970-01-01 的天数（Howard Hinnant days_from_civil）
  const yy = mo <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  const days = era * 146097 + doe - 719468;
  const ms = days * 86400000;
  return Number.isFinite(ms) ? ms : NaN;
}

// R83：真机引擎能力自检（10ms 级，纯防御，不与业务耦合）。
// 动机：R81 的 Date-Proxy 事故说明「本地 Node 绿 ≠ 真机可用」；wrapper-android 一旦升级，
// 任何新的 invariant 都会在启动那一刻直接把音源打死。这里在 init 时把引擎假设量一遍，
// 结果写日志（不塞进健康快照：快照按源 id 迭代，加顶层字段会破坏 App 面板与既有断言；
// telemetry digest schema 也保持一字段不加）。
// 注意：这里必须用 `Date["parse"]` 而不是 `Date.parse` —— 真机上后者一读就抛 Proxy
// invariant，而且产物守卫（r81-proxy-compat P1）禁止字面量 `Date.parse` 出现在产物里。
// env 参数只为测试可注入（模拟「读属性抛错」的宿主），生产调用不传。
function probeEngineCapabilities(env) {
  const E = env || {};
  const D = E.Date || (typeof Date !== "undefined" ? Date : null);
  const caps = { dateNow: false, newDate: false, dateParseReadable: false, dateParseError: null, freeze: false, proxy: false };
  try {
    caps.dateNow = !!(D && typeof D.now === "function") && Number.isFinite(D.now());
  } catch (e) { caps.dateNow = false; }
  try {
    const d = new D(0);
    caps.newDate = d.getTime() === 0;
  } catch (e) { caps.newDate = false; }
  try {
    const holder = { Date: D };
    caps.dateParseReadable = typeof holder.Date["parse"] === "function";
  } catch (e) {
    caps.dateParseReadable = false;
    caps.dateParseError = String((e && e.message) || e);
  }
  try {
    const O = E.Object || (typeof Object !== "undefined" ? Object : null);
    O.freeze({ probe: 1 });
    caps.freeze = true;
  } catch (e) { caps.freeze = false; }
  try {
    const P = E.Proxy || (typeof Proxy !== "undefined" ? Proxy : null);
    caps.proxy = typeof P === "function";
  } catch (e) { caps.proxy = false; }
  return caps;
}

function validateProviderContracts(nowMs = Date.now()) {
  const checkFresh = (owner, reviewAt, reviewEveryDays) => {
    if (!reviewAt) return;
    const days = reviewEveryDays == null ? REVIEW_GRACE_DAYS : Number(reviewEveryDays);
    if (!Number.isInteger(days) || days < REVIEW_EVERY_MIN_DAYS || days > REVIEW_EVERY_MAX_DAYS) {
      errors.push(`${owner}: reviewEveryDays 非法 ${reviewEveryDays}（允许 ${REVIEW_EVERY_MIN_DAYS}~${REVIEW_EVERY_MAX_DAYS} 天）`);
      return;
    }
    const ts = parseYmdToMs(reviewAt);
    if (!Number.isFinite(ts)) { errors.push(`${owner}: reviewAt 非法 ${reviewAt}`); return; }
    if (ts - nowMs > REVIEW_FUTURE_TOLERANCE_MS) {
      errors.push(`${owner}: reviewAt ${reviewAt} 是未来日期，必须填真实复核日（不得用未来日期绕过宽限）`);
      return;
    }
    if (nowMs - ts > days * 24 * 3600 * 1e3) {
      errors.push(`${owner}: reviewAt ${reviewAt} 已超复核窗口 ${days} 天，需复核或显式顺延`);
    }
  };
  const errors = [];
  const ids = Object.keys(SOURCE_HANDLERS);
  const toggleIds = Object.keys(SOURCE_TOGGLES);
  const registered = ids.length;
  const active = ids.filter(id => SOURCE_HANDLERS[id].lifecycle === PROVIDER_LIFECYCLE.ACTIVE);
  const probation = ids.filter(id => SOURCE_HANDLERS[id].lifecycle === PROVIDER_LIFECYCLE.PROBATION);

  // v10.0.0：期望计数由 manifest 生成（不再硬编码 22/20/2）；生成物校验保证与清单一致。
  if (registered !== PROVIDER_SUMMARY.registered) errors.push(`登记源必须为 ${PROVIDER_SUMMARY.registered}，实际 ${registered}`);
  if (active.length !== PROVIDER_SUMMARY.active) errors.push(`上链源必须为 ${PROVIDER_SUMMARY.active}，实际 ${active.length}`);
  if (probation.length !== PROVIDER_SUMMARY.probation) errors.push(`观察源必须为 ${PROVIDER_SUMMARY.probation}，实际 ${probation.length}`);
  if (toggleIds.length !== registered) errors.push(`SOURCE_TOGGLES 必须与 SOURCE_HANDLERS 等量，toggles=${toggleIds.length}, handlers=${registered}`);
  for (const id of toggleIds) if (!SOURCE_HANDLERS[id]) errors.push(`SOURCE_TOGGLES 存在未登记源 ${id}`);

  // v9.10.0：src/providers/ 下清单 是唯一元数据真源；契约反向核对清单完整性、无重复 ID、默认开关一致。
  const manifest = Array.isArray(PROVIDER_SPECS.all) ? PROVIDER_SPECS.all : [];
  if (manifest.length !== registered) errors.push(`PROVIDER_MANIFEST 数量 ${manifest.length} 与 SOURCE_HANDLERS ${registered} 不一致`);
  const manifestIds = new Set();
  for (const spec of manifest) {
    if (!spec || !spec.id) { errors.push("PROVIDER_MANIFEST 存在缺少 id 的规格"); continue; }
    if (manifestIds.has(spec.id)) errors.push(`PROVIDER_MANIFEST 重复 id ${spec.id}`);
    manifestIds.add(spec.id);
    if (!SOURCE_HANDLERS[spec.id]) errors.push(`PROVIDER_MANIFEST 存在未登记 handler ${spec.id}`);
    else if (SOURCE_HANDLERS[spec.id].handlerName !== spec.handler || GENERATED_HANDLER_NAMES[spec.id] !== spec.handler) {
      errors.push(`${spec.id}: handler 声明漂移（清单=${spec.handler}，运行时=${SOURCE_HANDLERS[spec.id].handlerName}）`);
    }
    if (SOURCE_TOGGLES[spec.id] !== spec.defaultEnabled) {
      errors.push(`${spec.id}: defaultEnabled=${spec.defaultEnabled} 与 SOURCE_TOGGLES 不一致`);
    }
  }
  for (const id of ids) if (!manifestIds.has(id)) errors.push(`${id}: 缺少 PROVIDER_MANIFEST 规格`);

  const upstreamGroups = new Set();
  for (const id of ids) {
    const h = SOURCE_HANDLERS[id];
    if (!h || h.id !== id) { errors.push(`${id}: id 与键不一致`); continue; }
    if (!h.name || typeof h.name !== "string") errors.push(`${id}: 缺少 name`);
    if (typeof h.fn !== "function") errors.push(`${id}: 缺少 fn`);
    if (h.matchMode !== "id" && h.matchMode !== "search") errors.push(`${id}: matchMode 非法 ${h.matchMode}`);
    if (Array.isArray(h.anchors) && h.anchors.length === 0 && h.matchMode !== "search") errors.push(`${id}: 无 ID 锚点必须标记为 search 匹配`);
    if (!h.qualitys.includes("128k")) errors.push(`${id}: qualitys 必须包含 128k`);
    if (!h.qualitys.includes(h.maxQuality)) errors.push(`${id}: qualitys 未包含 maxQuality=${h.maxQuality}`);
    if (!Array.isArray(h.platforms) || !h.platforms.length) errors.push(`${id}: platforms 为空`);
    if (!h.upstreamGroup) errors.push(`${id}: upstreamGroup 为空`);
    if (upstreamGroups.has(h.upstreamGroup)) errors.push(`${id}: upstreamGroup 重复 ${h.upstreamGroup}`);
    upstreamGroups.add(h.upstreamGroup);
    if (!Object.values(PROVIDER_AUTH).includes(h.auth)) errors.push(`${id}: auth 非法 ${h.auth}`);
    if (!Object.values(PROVIDER_LIFECYCLE).includes(h.lifecycle)) errors.push(`${id}: lifecycle 非法 ${h.lifecycle}`);
    if (h.lifecycle === PROVIDER_LIFECYCLE.PROBATION) {
      if (Object.keys(h.chain).length) errors.push(`${id}: probation 源不得有链位次`);
      if (SOURCE_TOGGLES[id] !== false) errors.push(`${id}: probation 源默认必须关闭`);
      if (!h.reviewAt) errors.push(`${id}: probation 源必须有 reviewAt`);
      else checkFresh(`${id} 复核日`, h.reviewAt, h.reviewEveryDays);
      // v10.4.0 治理：新源必须先观察至少 7 天；admittedAt 记录进入观察期日期。
      const admitted = parseYmdToMs(h.admittedAt);
      if (!Number.isFinite(admitted)) errors.push(`${id}: probation 源必须声明真实 admittedAt（YYYY-MM-DD）`);
      else if (nowMs - admitted < 7 * 24 * 3600 * 1e3) errors.push(`${id}: probation 观察期未满 7 天（admittedAt=${h.admittedAt}）`);
    } else {
      if (!Object.keys(h.chain).length) errors.push(`${id}: active 源必须有链位次`);
      // v10.3.1：上链源也必须声明真实复核日——旧实现 `if (h.reviewAt)` 让 8 个 legacy active
      // 永久豁免复核（2026-12-23 审计实锤）。现在一律必填并按滚动窗口校验。
      if (!h.reviewAt) errors.push(`${id}: active 源必须有 reviewAt（滚动复核，不得豁免）`);
      else checkFresh(`${id} 复核日`, h.reviewAt, h.reviewEveryDays);
    }
  }

  // v10.4.0 共享基础设施：生成快照列出的每个关联源都必须挂上对应 group，防止清单挂载漏项。
  for (const g of ((GENERATED_SHARED_INFRASTRUCTURE && GENERATED_SHARED_INFRASTRUCTURE.groups) || [])) {
    if (!g.cidr || !Array.isArray(g.sources) || !g.sources.length) { errors.push("sharedInfrastructure 存在空 group"); continue; }
    for (const sid of g.sources) {
      const sh = SOURCE_HANDLERS[sid];
      if (!sh) { errors.push(`sharedInfrastructure ${g.cidr}: 引用未登记源 ${sid}`); continue; }
      if (!(sh.sharedInfrastructure || []).some(item => item.cidr === g.cidr)) errors.push(`${sid}: 未挂载共享基础设施 ${g.cidr}`);
    }
  }

  for (const platform of Object.keys(PLATFORM_QUALITIES)) {
    const chain = active.filter(id => SOURCE_HANDLERS[id].platforms.includes(platform) && SOURCE_HANDLERS[id].chain[platform] != null);
    if (!chain.length) errors.push(`${platform}: 没有任何上链源`);
    const ranks = chain.map(id => SOURCE_HANDLERS[id].chain[platform]);
    if (new Set(ranks).size !== ranks.length) errors.push(`${platform}: 链位次重复`);
  }
  for (const gap of KNOWN_COVERAGE_GAPS) {
    checkFresh(`覆盖缺口 ${gap.platform}`, gap.reviewAt, gap.reviewEveryDays);
    const count = active.filter(id => SOURCE_HANDLERS[id].platforms.includes(gap.platform) && SOURCE_HANDLERS[id].chain[gap.platform] != null).length;
    if (!count) errors.push(`${gap.platform}: 登记为覆盖缺口，但实际没有任何上链源`);
  }

  if (errors.length) {
    const err = new Error(`${ERROR_CODES.CONTRACT_ERROR}: Provider Contract 校验失败 -> ${errors.join(" | ")}`);
    err.code = ERROR_CODES.CONTRACT_ERROR;
    err.contractErrors = errors;
    throw err;
  }
  return { ok: true, registered, active: active.length, probation: probation.length, platforms: Object.keys(PLATFORM_QUALITIES), sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE || { groups: [], domainExpiry: {} } };
}

const KNOWN_COVERAGE_GAPS = Object.freeze([
  // v9.9（2026-12-18）：mg 已接入原生咪咕官方 PC listen v1.0（miguOfficial，mg:1）+
  // 汽水 qs 兜底（qishuiFallback，mg:3），kg 已接入念心 MCP（nianxinMcp，kg:1）+
  // 汽水 qs 兜底（qishuiFallback，kg:3）；mg/kg 零源/单源缺口解除，从缺口表移除。
  // tx：登记 6 源（suyinKuwo/qingliangTx/luoyueTx/juheTx/nianxinMcp/qishuiFallback），
  // juheTx 默认关闭（全域 429 挂起），实际可用 5 源，保留 tx 风险提示。
  Object.freeze({ platform: "tx", reason: "2026-12-18 复核：登记六源，qingliangTx 备用 xunhuisi.store 可解析；luoyueTx 可用；nianxinMcp（tx 链尾）与 qishuiFallback（qs 兜底）已接入；suyinKuwo 跨源兜底不稳；juheTx 默认关闭（全域 429 挂起）→ 风险 medium", risk: "medium", reviewAt: "2026-12-18", reviewEveryDays: 60 }),
]);

module.exports = {
  validateProviderContracts,
  probeEngineCapabilities,
  KNOWN_COVERAGE_GAPS,
};
