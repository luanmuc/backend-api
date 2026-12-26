// ============================================================
// 25-handlers（平台处理器注册表）
// v10.14.0：各 provider 实现已按来源拆到 src/handlers/*.js；本文件只保留 provider 工厂、
// 注册顺序装配与兼容导出面（导出名与 __debug 不变）。
// ============================================================
const PROVIDER_SPECS = require("../providers/index.js");
const { order: GENERATED_PROVIDER_ORDER, sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE } = require("../providers/generated.js");
const { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require("./11-provider-meta.js");
const { SOURCE_HANDLERS: HANDLER_REGISTRY } = require("./26-handler-registry.js");
const runtime = require("../handlers/runtime.js");
const shared = require("../handlers/shared.js");
const wyOuter = require("../handlers/wyOuter.js");
const cxzjaWy = require("../handlers/cxzjaWy.js");
const bileizhenWy = require("../handlers/bileizhenWy.js");
const nanorockyWy = require("../handlers/nanorockyWy.js");
const baimusicWy = require("../handlers/baimusicWy.js");
const helloworldKw = require("../handlers/helloworldKw.js");
const changqingVip = require("../handlers/changqingVip.js");
const yunmgeKw = require("../handlers/yunmgeKw.js");
const kuwoStream = require("../handlers/kuwoStream.js");
const luoyueTx = require("../handlers/luoyueTx.js");
const qingliangTx = require("../handlers/qingliangTx.js");
const xinghaiBackend = require("../handlers/xinghaiBackend.js");
const audius = require("../handlers/audius.js");
const nianxinMcp = require("../handlers/nianxinMcp.js");
const miguOfficial = require("../handlers/miguOfficial.js");
const qishuiFallback = require("../handlers/qishuiFallback.js");
const kugouOfficial = require("../handlers/kugouOfficial.js");
const legacy = require("../handlers/mixedProviders.js");

const PROVIDER_SPEC_BY_ID = Object.fromEntries(
  (PROVIDER_SPECS.all || []).map((spec) => [spec.id, spec])
);

// 单一真源：所有供应商元数据只在 src/providers/ 下清单声明，本工厂只补运行时 fn 与派生字段。
// 缺失规格直接抛错，不再静默回退默认值。
function provider(id, fn) {
  const spec = PROVIDER_SPEC_BY_ID[id];
  if (!spec) throw new Error(`未登记的供应商规格: ${id}`);
  const lifecycle = spec.lifecycle || PROVIDER_LIFECYCLE.ACTIVE;
  const maxQuality = spec.maxQuality;
  const anchors = Array.isArray(spec.anchors) ? spec.anchors.slice() : ["songmid", "id"];
  const endpoints = Array.isArray(spec.endpoints) ? spec.endpoints.slice() : [];
  const hostSet = new Set();
  for (const u of endpoints) { const m = /^https?:\/\/([^/:?#]+)/i.exec(u); if (m) hostSet.add(m[1].toLowerCase()); }
  const sharedInfrastructure = [];
  for (const g of ((GENERATED_SHARED_INFRASTRUCTURE && GENERATED_SHARED_INFRASTRUCTURE.groups) || [])) {
    const hosts = Object.keys(g.hosts || {}).filter(host => hostSet.has(host));
    if (!hosts.length) continue;
    sharedInfrastructure.push({
      cidr: g.cidr,
      hosts,
      peers: (g.sources || []).filter(peer => peer !== id),
      faultDomains: (g.faultDomains || []).slice(),
    });
  }
  return {
    id,
    name: spec.name,
    fn,
    maxQuality,
    qualitys: shared.providerQualitys(maxQuality),
    platforms: Array.isArray(spec.platforms) ? spec.platforms.slice() : ["kw", "wy", "tx", "mg", "kg"],
    anchors,
    // 无平台 ID 锚点的源只能靠歌名/歌名+歌手搜索匹配；显式派生成 matchMode，
    // 供健康排序与竞速区分「原生 ID 命中」和「搜索匹配」（后者不得优先结算）。
    matchMode: spec.matchMode || (anchors.length === 0 ? "search" : "id"),
    chain: lifecycle === PROVIDER_LIFECYCLE.ACTIVE ? Object.freeze(Object.assign({}, spec.chain || {})) : Object.freeze({}),
    upstreamGroup: spec.upstreamGroup || id,
    auth: spec.auth || PROVIDER_AUTH.NONE,
    lifecycle,
    reviewAt: spec.reviewAt || null,
    reviewEveryDays: spec.reviewEveryDays || null,
    admittedAt: spec.admittedAt || null,
    batch: spec.batch || 1,
    verified: !!spec.verified,
    coldStart: !!spec.coldStart,
    minQuality: spec.minQuality || null,
    maxQualityByPlatform: spec.maxQualityByPlatform ? Object.assign({}, spec.maxQualityByPlatform) : null,
    identityStrict: spec.identityStrict === true,
    // Manifest v2：探针/端点/故障域/交付平台随清单进入 handler，探针与契约不再手写第二份。
    probe: spec.probe ? JSON.parse(JSON.stringify(spec.probe)) : null,
    endpoints,
    faultDomain: spec.faultDomain || spec.upstreamGroup || id,
    deliveryPlatform: spec.deliveryPlatform || null,
    handlerName: spec.handler || null,
    sharedInfrastructure,
    note: spec.note || "",
  };
}

const HANDLER_IMPLS = {
  suyinKuwoGetUrl: (platform, songId, quality, songInfo, cancelToken) => runtime.suyinKuwoGetUrl(songInfo, quality, cancelToken),
  wyOuterGetUrl: wyOuter.wyOuterGetUrl,
  kuwoOfficialGetUrl: runtime.kuwoOfficialGetUrl,
  xinghaiBackendGetUrl: xinghaiBackend.xinghaiBackendGetUrl,
  helloworldKwGetUrl: helloworldKw.helloworldKwGetUrl,
  changqingGetUrl: changqingVip.changqingGetUrl,
  huibqGetUrl: legacy.huibqGetUrl,
  luoyueTxGetUrl: luoyueTx.luoyueTxGetUrl,
  audiusGetUrl: audius.audiusGetUrl,
  juheGetUrl: legacy.juheGetUrl,
  qingliangTxGetUrl: qingliangTx.qingliangTxGetUrl,
  ikunGetUrl: legacy.ikunGetUrl,
  nianxinMcpGetUrl: nianxinMcp.nianxinMcpGetUrl,
  miguOfficialGetUrl: miguOfficial.miguOfficialGetUrl,
  qishuiFallbackGetUrl: qishuiFallback.qishuiFallbackGetUrl,
  kugouOfficialGetUrl: kugouOfficial.kugouOfficialGetUrl,
  kuwoStreamGetUrl: kuwoStream.kuwoStreamGetUrl,
  cxzjaWyGetUrl: cxzjaWy.cxzjaWyGetUrl,
  bileizhenWyGetUrl: bileizhenWy.bileizhenWyGetUrl,
  nanorockyWyGetUrl: nanorockyWy.nanorockyWyGetUrl,
  baimusicWyGetUrl: baimusicWy.baimusicWyGetUrl,
  yunmgeKwGetUrl: yunmgeKw.yunmgeKwGetUrl,
};
const SOURCE_HANDLERS = {};
for (const id of GENERATED_PROVIDER_ORDER) {
  const spec = PROVIDER_SPEC_BY_ID[id];
  if (!spec) throw new Error(`未登记的供应商规格: ${id}`);
  let fn;
  if (spec.handler === "suyinPlatformProvider") fn = shared.suyinPlatformProvider(spec.probe.handlerPlatform || spec.platforms[0]);
  else fn = HANDLER_IMPLS[spec.handler];
  if (typeof fn !== "function") throw new Error(`未实现的 handler: ${id} -> ${spec.handler}`);
  SOURCE_HANDLERS[id] = provider(id, fn);
}

// 注册表单一对象引用——25 直接填充，其余模块统一读 26-handler-registry，避免对 25 的反向依赖。
Object.assign(HANDLER_REGISTRY, SOURCE_HANDLERS);

// [compat-reexport-frozen] 兼容 re-export 冻结：导出面保持不变。
module.exports = {
  SOURCE_HANDLERS,
  provider,
  wyOuterGetUrl: wyOuter.wyOuterGetUrl,
  xinghaiBackendGetUrl: xinghaiBackend.xinghaiBackendGetUrl,
  helloworldKwGetUrl: helloworldKw.helloworldKwGetUrl,
  changqingGetUrl: changqingVip.changqingGetUrl,
  cxzjaWyGetUrl: cxzjaWy.cxzjaWyGetUrl,
  bileizhenWyGetUrl: bileizhenWy.bileizhenWyGetUrl,
  nanorockyWyGetUrl: nanorockyWy.nanorockyWyGetUrl,
  baimusicWyGetUrl: baimusicWy.baimusicWyGetUrl,
  yunmgeKwGetUrl: yunmgeKw.yunmgeKwGetUrl,
  huibqGetUrl: legacy.huibqGetUrl,
  juheGetUrl: legacy.juheGetUrl,
  qingliangTxGetUrl: qingliangTx.qingliangTxGetUrl,
  luoyueTxGetUrl: luoyueTx.luoyueTxGetUrl,
  audiusGetUrl: audius.audiusGetUrl,
  ikunGetUrl: legacy.ikunGetUrl,
  nianxinMcpGetUrl: nianxinMcp.nianxinMcpGetUrl,
  miguOfficialGetUrl: miguOfficial.miguOfficialGetUrl,
  miguSearchSong: miguOfficial.miguSearchSong,
  miguRewriteQualityUrl: miguOfficial.miguRewriteQualityUrl,
  qishuiFallbackGetUrl: qishuiFallback.qishuiFallbackGetUrl,
  kugouOfficialGetUrl: kugouOfficial.kugouOfficialGetUrl,
  kuwoStreamGetUrl: kuwoStream.kuwoStreamGetUrl,
  providerQualitys: shared.providerQualitys,
  WY_OUTER_API: shared.WY_OUTER_API,
  HELLOWORLD_KW_BR: shared.HELLOWORLD_KW_BR,
  assertDeliverableUrl: runtime.assertDeliverableUrl,
  isAudioPlayable: runtime.isAudioPlayable,
  NIANXIN_MCP_BASE: shared.NIANXIN_MCP_BASE,
  MIGU_SEARCH_API: shared.MIGU_SEARCH_API,
  MIGU_LISTEN_API: shared.MIGU_LISTEN_API,
  QISHUI_QS_SEARCH_API: shared.QISHUI_QS_SEARCH_API,
  QISHUI_TRACK_V2_API: shared.QISHUI_TRACK_V2_API,
  QISHUI_VEHICLE_API: shared.QISHUI_VEHICLE_API,
  KUGOU_SEARCH_API: shared.KUGOU_SEARCH_API,
  KUGOU_TRACKER_API: shared.KUGOU_TRACKER_API,
  KUWOSTREAM_API: shared.KUWOSTREAM_API,
  CHANGQING_KW_URL_TEMPLATE: shared.CHANGQING_KW_URL_TEMPLATE,
  CXZJA_WY_API: shared.CXZJA_WY_API,
  BILEIZHEN_WY_API: shared.BILEIZHEN_WY_API,
  NANOROCKY_WY_API: shared.NANOROCKY_WY_API,
  BAIMUSIC_WY_API: shared.BAIMUSIC_WY_API,
  YUNMGE_KW_API: shared.YUNMGE_KW_API,
  HUIBQ_API: shared.HUIBQ_API,
  resolveColdStartTimeout: shared.resolveColdStartTimeout,
  isHuibqFailMsg: shared.isHuibqFailMsg,
  QINGLIANG_TX_URL: shared.QINGLIANG_TX_URL,
  QINGLIANG_TX_TIMEOUT_MS: shared.QINGLIANG_TX_TIMEOUT_MS,
  trialMarkOf: shared.trialMarkOf,
  PROVIDER_QUALITY_ORDER: shared.PROVIDER_QUALITY_ORDER,
  notAudioError: runtime.notAudioError,
  HUIBQ_FAIL_MSG_REGEX: shared.HUIBQ_FAIL_MSG_REGEX,
};
