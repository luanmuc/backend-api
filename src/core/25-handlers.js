// ============================================================
// v9.0 业务层 · 25-handlers（平台处理器表（SOURCE_HANDLERS 与各平台取链/搜索入口））
// ============================================================
const { utils } = require("./00-host.js");
const PROVIDER_SPECS = require("../providers/index.js");
const { order: GENERATED_PROVIDER_ORDER, sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE } = require("../providers/generated.js");

const PROVIDER_QUALITY_ORDER = ["128k", "320k", "flac", "flac24bit"];

const CHANGQING_KW_URL_TEMPLATE = "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}";
// 2026-12-20 实测：长青家族 wy 走独立 JSON 接口，主备主机同路径；sky=96kHz/24bit FLAC（其余档位 standard/exhigh/lossless）
// 星海后端多平台档位映射（2026-12-20 实测）：wy flac24bit→master(192kHz/24bit)；kg flac24bit→hires(44.1kHz/24bit)；kw 上限 flac
const XINGHAI_BACKEND_QUALITY = {
  kw: { "128k": "128k", "320k": "320k", flac: "flac", flac24bit: "flac" },
  wy: { "128k": "128k", "320k": "320k", flac: "flac", flac24bit: "master" },
  kg: { "128k": "128k", "320k": "320k", flac: "flac", flac24bit: "hires" }
};

// v10.4.0 凭据治理：可选 request key 不再硬编码，改由 USER_CONFIG.huibqRequestKey 注入。

const QINGLIANG_TX_TIMEOUT_MS = 8000;

// R79：落月（api.vkeys.cn）—— tx 第二源。只接 v3 `song/link`：同站 `/v2/music/tencent/geturl`
// 实测只给 960,887 字节（约 30 秒）试听片段，接错会把片段当全曲交付。
const LUOYUE_TX_API = "https://api.vkeys.cn/music/tencent/song/link";
const LUOYUE_TX_QUALITY = { "128k": "6", "320k": "8", flac: "10", flac24bit: "14" };
const LUOYUE_TX_TIMEOUT_MS = 8000;

// R80：Audius（国外开源曲库，免 key）。`/v1/tracks/{id}` 只用来校验 `is_streamable`（小 JSON），
// 通过后返回 `/stream` 链，由播放器与探针各自跟随 302 到 creatornode CDN（实测 206 audio/mpeg）。
const AUDIUS_API = "https://api.audius.co/v1";
const AUDIUS_APP_NAME = "LxSource";
const AUDIUS_TIMEOUT_MS = 8000;

const WY_OUTER_API = "https://music.163.com/song/media/outer/url?id={id}.mp3";

// v9.9 新源端点（出处与实测见 docs/SOURCE_REGISTRY.md / work/2026-12-18-source-hunt）
const NIANXIN_MCP_BASE = "https://mcp.nianxinxz.com/share/ceshi/";
const NIANXIN_KW_BASE = "https://music.nxinxz.com/kw.php";
const NIANXIN_MCP_LEVELS = { "128k": "standard", "320k": "exhigh", flac: "lossless", flac24bit: "jymaster" };
const MIGU_SEARCH_API = "https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do";
const MIGU_LISTEN_API = "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0";
const QISHUI_QS_SEARCH_API = "https://yy.kxwa.top/lx/api/qs.php";
const QISHUI_QS_HOSTS = ["yy.kxwa.top", "zrcdy.dpdns.org"];
const QISHUI_QS_QUALITY = { "128k": "higher", "320k": "highest" };
// v10.13.0：汽水 molan 网关（二次取链备援，搜索仍走 qs.php）。实测仅 HTTP 入口可用（HTTPS 503），
// 返回 URL 为 HTTPS douyinstatic CDN；三档 actual_quality 必须与请求档位严格一致才采用。
const QISHUI_MOLAN_API = "http://molan.guoyue2010.cn/qishui2.php";
const QISHUI_MOLAN_QUALITY = { "128k": "Q08", "320k": "Q06", flac: "Q02" };
const QISHUI_MOLAN_EXPECT = { "128k": "higher", "320k": "highest", flac: "lossless" };
const QISHUI_MOLAN_TIMEOUT_MS = 3000;
const QISHUI_MOLAN_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const QISHUI_TRACK_V2_API = "https://beta-luna.douyin.com/luna/h5/track_v2";
const QISHUI_VEHICLE_API = "https://api-vehicle.volcengine.com/v1/video/url";
const QISHUI_OFFICIAL_TIMEOUT_MS = 2500;
const KUGOU_SEARCH_API = "https://songsearch.kugou.com/song_search_v2";
const KUGOU_TRACKER_API = "https://trackercdn.kugou.com/i/v2/";
const KUGOU_TIMEOUT_MS = 4500;
const KUGOU_QUALITY_FIELD = { "128k": "FileHash", "320k": "HQFileHash", flac: "SQFileHash" };
const KUGOU_QUALITY_PRIV = {
  "128k": ["Privilege", "PayType"],
  "320k": ["HQPrivilege", "HQPayType"],
  flac: ["SQPrivilege", "SQPayType"],
};
const QISHUI_OFFICIAL_UA = "okhttp/3.12.13";
const KUWOSTREAM_API = "http://175.27.166.236:8928/kwstream";
const KUWOSTREAM_LEVELS = {
  flac24bit: ["master", "atmos_plus", "atmos"],
  flac: ["atmos", "atmos_plus", "master"],
  "320k": ["atmos", "atmos_plus", "master"],
  "128k": ["atmos", "atmos_plus", "master"],
};

// v9.14：洛雪音源包反混淆补查出的三条独立网易云线路（2026-12-20 实测 206 真音频）
const CXZJA_WY_API = "https://api.cxzja.cn/api/wymusic";
// v10.4.0 凭据治理：token 从 USER_CONFIG.cxzjaWyToken 注入，公开 bundle 不再内置字面量。
const CXZJA_WY_LEVEL = { "128k": "standard", "320k": "exhigh", flac: "lossless" };
const BILEIZHEN_WY_API = "https://api.bileizhen.top/api/netease";
const BILEIZHEN_WY_LEVEL = { "128k": "standard", "320k": "exhigh", flac: "lossless", flac24bit: "hires" };
const NANOROCKY_WY_API = "https://metingapi.nanorocky.top/";
const NANOROCKY_WY_BR = { "128k": "128", "320k": "320", flac: "999000", flac24bit: "999000" };
// 2026-12-22：墨澜 v2.4.1 新增 wy 主接口；只接实测有效的 128k/320k/flac（flac24bit 实测回退 128k mp3）
const BAIMUSIC_WY_API = "http://106.55.0.102/baimusic/musicurl.php";
const BAIMUSIC_WY_QUALITY = { "128k": "128k", "320k": "320k", flac: "flac" };
const YUNMGE_KW_API = "https://api.yunmge.com/api/song_kuwo";
// v10.4.0 凭据治理：token 从 USER_CONFIG.yunmgeKwToken 注入，公开 bundle 不再内置字面量。
const YUNMGE_KW_LABEL = { "128k": "128kmp3", "320k": "320kmp3", flac: "2000kflac" };

const HELLOWORLD_KW_BR = { "128k": "128kmp3", "320k": "320kmp3", flac: "2000kflac", flac24bit: "4000kflac" };
const { wrapExecute } = require("./19-dispatch.js");
const { getUrlWithFallback } = require("./22-chain.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES } = require("./07-net.js");
const { assertDeliverableUrl, isAudioPlayable, notAudioError } = require("./08-media.js");
const { getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch } = require("./09-match.js");
const { HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, IKUN_API, JUHE_API, XINGHAI_BACKEND_APIS } = require("./10-vendors.js");
const { USER_CONFIG, cfg } = require("./02-config.js");
const { createTemplateVipSource } = require("./16-chain-misc.js");
const { suyinGetUrl, suyinKuwoGetUrl } = require("./13-chain-helpers.js");
const { kuwoOfficialGetUrl } = require("./24-kuwo-official.js");
const { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require("./11-provider-meta.js");
const { SOURCE_HANDLERS: HANDLER_REGISTRY } = require("./26-handler-registry.js");
const { getQQSongId } = require("./31-suyin-qq.js");

const PROVIDER_SPEC_BY_ID = Object.fromEntries(
  (PROVIDER_SPECS.all || []).map((spec) => [spec.id, spec])
);

// 单一真源：所有供应商元数据只在 src/providers/ 下清单 声明，本工厂只补运行时的 fn 与派生字段。
// v9.10.0：旧版 provider(id,name,fn,maxQuality,opts) 把 id/name/platforms/chain/... 在
// 25-handlers 里再抄一遍，与 PROVIDER_SPECS 双写；现在缺失规格会直接抛错，不再静默回退默认值。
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
    qualitys: providerQualitys(maxQuality),
    platforms: Array.isArray(spec.platforms) ? spec.platforms.slice() : ["kw", "wy", "tx", "mg", "kg"],
    anchors,
    // v9.15.0：无平台 ID 锚点的源只能靠歌名/歌名+歌手搜索匹配；显式派生成 matchMode，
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
    // v10.0.0 Manifest v2：探针/端点/故障域/交付平台随清单进入 handler，探针与契约不再手写第二份。
    probe: spec.probe ? JSON.parse(JSON.stringify(spec.probe)) : null,
    endpoints,
    faultDomain: spec.faultDomain || spec.upstreamGroup || id,
    deliveryPlatform: spec.deliveryPlatform || null,
    handlerName: spec.handler || null,
    sharedInfrastructure,
    note: spec.note || "",
  };
}

// v9.12.0：取链适配器公共助手（平台守卫 / 试听片段错误 / tx mid 解析 / suyin 包装），
// 统一减少 19 个 handler 的重复样板，不改变对外错误码与字段。
function assertProviderPlatform(platform, allowed, message) {
  if (!allowed.includes(platform)) throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${message}`);
}

function previewFragmentError(message, fragmentUrl, fragmentQuality) {
  const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: ${message}`);
  err.code = ERROR_CODES.PREVIEW_FRAGMENT;
  err.evidence = "medium";
  err.fragmentUrl = fragmentUrl;
  err.fragmentQuality = fragmentQuality;
  return err;
}

function resolveTxSongMid(songId, songInfo, label) {
  const qqId = getQQSongId(songInfo);
  const mid = (qqId && qqId.type === "mid" ? qqId.value : null) || songInfo?.songmid || songInfo?.id || songId || "";
  // 该线路只按 mid 出链，歌名不参与校验——缺 mid 必须报错，绝不兜底（v8.11.4 F-01 同型坑）
  if (!mid || typeof mid !== "string" || !mid.trim()) {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}缺 songmid`);
  }
  return mid.trim();
}

function suyinPlatformProvider(platform) {
  return (platformArg, songId, quality, songInfo, cancelToken) => suyinGetUrl(platform, songId, quality, songInfo, cancelToken);
}

async function wyOuterGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "网易云官方仅支持wy平台");
  const id = songId ?? songInfo?.id ?? songInfo?.songmid;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 网易云官方缺少歌曲ID`);
  const url = WY_OUTER_API.replace("{id}", encodeURIComponent(String(id)));
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent() },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const ct = String(res.headers?.["content-type"] || "");
  if (res.statusCode !== 200 || !/audio|octet|mpeg/i.test(ct)) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 网易云该歌曲不可试听(可能需VIP)，跳过`);
  }
  // v10.3.1：outer 302 落点实测为 http://m802.music.126.net/...，同路径 HTTPS 206 可播；
  // 统一升级后再交付，避免明文落地 + Android cleartext 风险。
  return upgradeToHttps(res.url || url);
}

async function xinghaiBackendGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw", "wy", "kg"], "星海后端仅支持kw/wy/kg平台");
  // 2026-12-20 实测：kw 上限 flac；wy 支持 128k/320k/flac，master 返 192kHz/24bit；kg 支持 128k/320k/flac，hires 返 44.1kHz/24bit
  const selectedQuality = String(quality || "128k").toLowerCase();
  // v8.11.4（F-01，云端真测暴露）：旧实现 `?? "1"` 在没有 id 时兜底成 1 号歌，
  // 而该源只按 mid 出链、name/singer 不参与校验 → 必交付别人的音频（片段兜底还会把它
  // 标成「试听版」，用户点一首不存在的歌会听到别人的 5 秒）。缺 id 必须明确报错，不得猜。
  const pickId = (...vals) => {
    for (const v of vals) if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    return null;
  };
  // kg 用 hash/mainHash；wy 只认网易 id 字段（避免误把 kg hash 当 wy songmid）；kw 保持原多字段兜底
  const id = platform === "kg"
    ? pickId(songInfo?.hash, songInfo?.mainHash, songId, songInfo?.songmid, songInfo?.id)
    : platform === "wy"
      ? pickId(songInfo?.songmid, songInfo?.id, songInfo?.songId, songInfo?.rid, songId)
      : pickId(songInfo?.songmid, songInfo?.id, songInfo?.songId, songInfo?.rid, songId, getHashOrMid(songInfo));
  if (!id) {
    const idErr = new Error(`${ERROR_CODES.PARAM_ERROR}: 星海后端缺少 songmid/hash，无法定位歌曲`);
    idErr.code = ERROR_CODES.PARAM_ERROR;
    throw idErr;
  }
  const qMap = XINGHAI_BACKEND_QUALITY[platform] || {};
  const params = {
    source: platform,
    name: songInfo?.name || '',
    singer: songInfo?.singer || '',
    interval: songInfo?.interval || songInfo?.duration || '',
    albumName: songInfo?.albumName || songInfo?.album || '',
    quality: qMap[selectedQuality] || selectedQuality
  };
  // kg 上游按 mainHash 定位（2026-12-20 实测），kw/wy 用 songmid
  if (platform === "kg") params.mainHash = id;
  else params.songmid = id;
  const query = Object.keys(params).map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
  // R85：候选改为单一官方域 yy.kxwa.top（上游 v3.2.23 统一切换，旧域被注册局 serverHold）。
  // 仍保留有序候选结构：非末位只给 1 次机会快速失败，末位走完整重试；
  // 只在「网络错误 / 超时 / 5xx」切换，4xx 与业务码直接抛出（同一业务错在下一域再打一遍没意义）。
  let res = null;
  let lastError = null;
  for (let i = 0; i < XINGHAI_BACKEND_APIS.length; i++) {
    try {
      res = await httpRequestWithRetry(`${XINGHAI_BACKEND_APIS[i]}?${query}`, {
        method: "GET",
        // v8.4 修复：上游 token 校验升级——自定义 X-Token 被判"无效/过期，请使用官方版本"返回 403；
        // 实测不带 X-Token 的第三方调用放行(200，受总 QPS 限，notice 要求标注来源)。故不再发送自定义 token。
        headers: {
          "X-Client": "lx-aggregate/12.0",
          "User-Agent": "LX-Music-Mobile"
        },
        timeout: TIMEOUT_CONFIG.parse,
        cancelToken
      }, i === XINGHAI_BACKEND_APIS.length - 1 ? RETRY_TIMES : 0);
      break;
    } catch (e) {
      lastError = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      const switchable = e && (e.code === ERROR_CODES.NETWORK_ERROR || e.code === ERROR_CODES.NETWORK_TIMEOUT || e.code === ERROR_CODES.SERVER_ERROR);
      if (!switchable) throw e;
    }
  }
  if (!res) throw lastError || new Error(`${ERROR_CODES.NETWORK_ERROR}: 星海后端域名不可达`);
  const body = res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: 星海后端返回无效`);
  // 2026-12-20 实测：未验证通道每 IP 限速，高并发返回 code 429；归一为 RATE_LIMIT 避免被当作普通无版权失败
  if (Number(body.code) === 429) {
    const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: 星海后端请求过频${body.msg ? `(${String(body.msg).slice(0, 60)})` : ""}`);
    rateErr.code = ERROR_CODES.RATE_LIMIT;
    throw rateErr;
  }
  if (Number(body.code) !== 200 || !body.url) throw new Error(body.msg ? `${ERROR_CODES.NOT_FOUND}: ${body.msg}` : `${ERROR_CODES.NOT_FOUND}: 星海后端无可用链接`);
  // v1.0 (D2 模式)：实测 https 同路径 206 可播，http→https 升级，避免明文播放受限
  return String(body.url).replace(/^http:\/\//i, "https://");
}

async function helloworldKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw"], "helloworld仅支持kw平台");
  const id = songInfo?.rid || songInfo?.songmid || songInfo?.id || songId;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: helloworld缺少kw rid`);
  // v8.11：移除源内部缓存。旧实现在这里 6 小时直接返回裸 URL 且完全不校验——
  // 实测该源是酷我 VIP 歌「5 秒试听」的主要来源，内层缓存会把片段锁死 6 小时，
  // 即便外层判据已修好，重试也拿不到新链接。统一由 getUrlWithFallback 的单层缓存 + 命中校验管理。
  const q = String(quality || "128k").toLowerCase();
  const br = HELLOWORLD_KW_BR[q] || "2000kflac";
  let lastError = null;
  // 主通道若判定签名死链（LINK_EXPIRED），备援又网络失败时保留死链归因，避免被备援网络错误覆盖导致 linkExpired 统计丢失。
  let preferredError = null;
  // v10.13.0：nmobi 主通道 + nmsublist 官方备援（同一 convert_url_with_sign 协议，备援走新版 APK 参数）。
  // 注意在函数内构造通道表：src 单文件打包时 require("./10-vendors.js") 的解构晚于模块顶层求值。
  const channels = [
    { api: HELLOWORLD_KW_CONVERT_API, user: "0", source: "kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk" },
    { api: HELLOWORLD_KW_CONVERT_FALLBACK_API, user: "0", source: "kwplayer_ar_8.5.5.0_keluze.apk" },
  ];
  // 主通道失败（网络/结构/不可播）后切 nmsublist 官方第二主机；取消信号不切备援。
  for (const channel of channels) {
    const convertUrl = `${channel.api}?f=web&user=${encodeURIComponent(channel.user)}&source=${encodeURIComponent(channel.source)}&type=convert_url_with_sign&rid=${encodeURIComponent(String(id))}&br=${br}`;
    try {
      const res = await httpRequestWithRetry(convertUrl, {
        method: "GET",
        headers: { "User-Agent": getMobileUserAgent() },
        timeout: TIMEOUT_CONFIG.parse,
        cancelToken
      });
      const data = res?.body;
      // v7.0：校验结构——code=200 + data.url 为直链（实测响应 {code:200, data:{url,format,...}}）
      if (data && typeof data === "object" && Number(data.code) === 200 && data.data && typeof data.data.url === "string" && data.data.url.length > 0) {
        const rawUrl = data.data.url;
        if (HTTP_URL_REGEX.test(rawUrl)) {
          // v6.0 同款：CDN 410 签名死链防御——Range 轻量校验可播才返回（不缓存、不计成功）
          const httpsUrl = assertDeliverableUrl(upgradeToHttps(rawUrl), "helloworld");
          if (!await isAudioPlayable(httpsUrl, 2500, cancelToken)) {
            const helloworldErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: helloworld签名URL不可播(CDN 410)`);
            helloworldErr.code = ERROR_CODES.LINK_EXPIRED; // v8.10.4：必须设 code——竞速按 e.code 分类，只写在 message 里会被当成业务失败
            throw helloworldErr;
          }
          // v8.11：这里只做「URL 关键词式快速预筛」——实测对酷我试听直链（形如 car-bj.kuwo.cn/.../lx/resource/n2/53/24/1530828245.mp3）
          // 一个字都不沾，因此它从 v8.0 起就是死代码。真正的判据是 wrapExecute 里的 1KB 字节校验。
          if (cfg("previewUrlPreFilter", false) && isPreviewFragmentUrl(httpsUrl)) {
            throw new Error(`${ERROR_CODES.NOT_FOUND}: helloworld返回试听片段(非完整版)，跳过`);
          }
          return httpsUrl;
        }
      }
      lastError = new Error(`${ERROR_CODES.NOT_FOUND}: helloworld convert_url未返回有效链接`);
    } catch (e) {
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      lastError = e;
      // 主通道已拿到直链但被本地判据拒绝（410 死链 / 试听片段预筛）时保留其归因，
      // 避免备援通道网络失败把根因覆盖成 NETWORK_ERROR。
      if (e && (e.code === ERROR_CODES.LINK_EXPIRED || /试听片段/.test(String(e.message || "")))) preferredError = e;
    }
  }
  throw preferredError || lastError || new Error(`${ERROR_CODES.NOT_FOUND}: helloworld失败`);
}

const changqingKwGetUrl = createTemplateVipSource(CHANGQING_KW_URL_TEMPLATE, /kw\.php/, "长青");

// 长青海棠（v10.3.1）：wy 主备 JSON 接口实测 404（2026-12-23 上游已下线），收口为 kw-only；
// 保留 kw 模板与源身份，未来 wy 恢复时需重新实测后再接回并更新 provider 规格/链位。
async function changqingGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "kw") {
    const e = new Error(`${ERROR_CODES.PARAM_ERROR}: 长青海棠仅支持kw平台`);
    e.code = ERROR_CODES.PARAM_ERROR;
    throw e;
  }
  return changqingKwGetUrl(platform, songId, quality, songInfo, cancelToken);
}

function resolveWyExtraSongId(songId, songInfo, label) {
  const info = songInfo || {};
  const vals = [info.songmid, info.id, info.songId, info.rid, info.hash, songId];
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}缺少wy songmid/id`);
}

// CXZJA 网易云：JSON 接口（data.url），只接 128k/320k/flac；hires 实测与 lossless 同为 flac16，不映射。
async function cxzjaWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "CXZJA网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "CXZJA网易");
  const q = String(quality || "128k").toLowerCase();
  const level = CXZJA_WY_LEVEL[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: CXZJA网易不支持音质 ${q}`);
  const token = String(USER_CONFIG.cxzjaWyToken || "").trim();
  if (!token) {
    const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: CXZJA网易缺少凭据配置（cxzjaWyToken）`);
    cfgErr.code = ERROR_CODES.CONFIG_ERROR;
    throw cfgErr;
  }
  const target = `${CXZJA_WY_API}?token=${encodeURIComponent(token)}&mode=json&rid=${encodeURIComponent(id)}&br=${encodeURIComponent(level)}`;
  const res = await httpRequestWithRetry(target, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res && res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: CXZJA网易返回无效`);
  const code = Number(body.code);
  if (code === 429 || code === 511 || code === 514) {
    const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: CXZJA网易请求受限(${code}${body.msg ? " " + body.msg : ""})`);
    rateErr.code = ERROR_CODES.RATE_LIMIT;
    throw rateErr;
  }
  const msg = body.msg || body.message;
  const url = body.data && typeof body.data.url === "string" ? body.data.url : "";
  if (code !== 200 || !HTTP_URL_REGEX.test(url)) {
    throw new Error(msg ? `${ERROR_CODES.NOT_FOUND}: ${msg}` : `${ERROR_CODES.NOT_FOUND}: CXZJA网易未返回可用链接`);
  }
  const u = upgradeToHttps(url);
  if (isPreviewFragmentUrl(u)) throw previewFragmentError("CXZJA网易只给试听片段", u, q);
  return u;
}

// baimusic 网易云（墨澜 v2.4.1 新增）：JSON code=0 + url；只接 128k/320k/flac，且前置校验必须为网易 CDN 直链。
function isWyCdnDirectUrl(url) {
  const m = /^https?:\/\/([^/?#]+)(\/[^?#]*)?/i.exec(String(url || ""));
  if (!m) return false;
  const host = m[1].split(":")[0].toLowerCase();
  if (!/(^|\.)music\.126\.net$/.test(host)) return false;
  if (host === "d1.music.126.net" && /^\/dmusic\//i.test(m[2] || "")) return false;
  return true;
}

async function baimusicWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "baimusic网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "baimusic网易");
  const q = String(quality || "128k").toLowerCase();
  const level = BAIMUSIC_WY_QUALITY[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: baimusic网易不支持音质 ${q}`);
  const target = `${BAIMUSIC_WY_API}?source=wy&musicId=${encodeURIComponent(id)}&quality=${encodeURIComponent(level)}`;
  const res = await httpRequestWithRetry(target, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res && res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: baimusic网易返回无效`);
  if (Number(body.code) !== 0) {
    throw new Error(body.msg || body.message ? `${ERROR_CODES.NOT_FOUND}: ${body.msg || body.message}` : `${ERROR_CODES.NOT_FOUND}: baimusic网易未返回可用链接`);
  }
  const raw = typeof body.url === "string" ? body.url : "";
  if (!HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.NOT_FOUND}: baimusic网易未返回可用链接`);
  const u = upgradeToHttps(raw);
  if (!isWyCdnDirectUrl(u)) throw new Error(`${ERROR_CODES.NOT_FOUND}: baimusic网易返回非 music.126.net 直链`);
  if (isPreviewFragmentUrl(u)) throw previewFragmentError("baimusic网易只给试听片段", u, q);
  return u;
}

function resolveKwSongRid(songId, songInfo, label) {
  const info = songInfo || {};
  const vals = [info.rid, info.songmid, info.id, info.songId, songId];
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim().replace(/^MUSIC_/i, "");
  }
  throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}缺少kw rid`);
}

// yunmge 酷我（拾光音源内置公共 token）：GET /api/song_kuwo?token=&name={歌名 歌手}；只接 128k/320k/flac。
// 上游按 name 搜索且 1 req/s 限流（code 511）→ 必须校验返回 song_id 与请求 rid 一致 + 歌名/歌手/时长。
async function yunmgeKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw"], "云萌阁酷我仅支持kw平台");
  const rid = resolveKwSongRid(songId, songInfo, "云萌阁酷我");
  const q = String(quality || "128k").toLowerCase();
  const label = YUNMGE_KW_LABEL[q];
  if (!label) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 云萌阁酷我不支持音质 ${q}`);
  const info = songInfo || {};
  const name = String(info.name || info.title || "").trim();
  const singer = Array.isArray(info.singer) ? info.singer.join(" ") : String(info.singer || info.artist || "").trim();
  if (!name || !singer) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 云萌阁酷我需要歌名与歌手`);
  const token = String(USER_CONFIG.yunmgeKwToken || "").trim();
  if (!token) {
    const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: 云萌阁酷我缺少凭据配置（yunmgeKwToken）`);
    cfgErr.code = ERROR_CODES.CONFIG_ERROR;
    throw cfgErr;
  }
  const target = `${YUNMGE_KW_API}?token=${encodeURIComponent(token)}&name=${encodeURIComponent(`${name} ${singer}`)}&n=1&num=10`;
  const res = await httpRequestWithRetry(target, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res && res.body;
  if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: 云萌阁酷我返回无效`);
  const code = Number(body.code);
  // 上游错误码文档（api.yunmge.com/docx-song_bot.html）：
  // 511 频率过高、517 请求过于频繁被临时限制、508 今日 token 次数达上限、514 今日接口次数上限 → 限流类；
  // 503 维护、530 服务异常 → 服务端错误（不能落 NOT_FOUND 诱导换歌/误判歌曲不存在）。
  if (code === 511 || code === 517 || code === 429 || code === 508 || code === 514) {
    const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: 云萌阁酷我请求受限(${code}${body.msg ? " " + body.msg : ""})`);
    rateErr.code = ERROR_CODES.RATE_LIMIT;
    throw rateErr;
  }
  const msg = body.msg || body.message;
  if (code === 503 || code === 530) {
    const svcErr = new Error(`${ERROR_CODES.SERVER_ERROR}: 云萌阁酷我服务异常(${code}${msg ? " " + msg : ""})`);
    svcErr.code = ERROR_CODES.SERVER_ERROR;
    throw svcErr;
  }
  if (code !== 200) {
    throw new Error(msg ? `${ERROR_CODES.NOT_FOUND}: ${msg}` : `${ERROR_CODES.NOT_FOUND}: 云萌阁酷我未返回可用链接`);
  }
  const data = body.data;
  if (!data || typeof data !== "object") throw new Error(`${ERROR_CODES.NOT_FOUND}: 云萌阁酷我返回无数据`);
  if (String(data.song_id === undefined || data.song_id === null ? "" : data.song_id) !== rid) {
    throw new Error(`${ERROR_CODES.MISMATCH}: 云萌阁酷我返回歌曲ID不匹配(${data.song_id} != ${rid})`);
  }
  if (!titleMatch(name, data.name) || !artistMatch(singer, data.artist)) {
    throw new Error(`${ERROR_CODES.MISMATCH}: 云萌阁酷我返回歌名或歌手不匹配`);
  }
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  const gotSec = normalizeDurationSec(data.duration);
  if (wantSec && gotSec && Math.abs(wantSec - gotSec) > 5) {
    throw new Error(`${ERROR_CODES.MISMATCH}: 云萌阁酷我返回时长不匹配(${gotSec}s != ${wantSec}s)`);
  }
  const list = Array.isArray(data.all_bitrates) ? data.all_bitrates : [];
  let candidates = list.filter(it => it && String(it.label || "").toLowerCase() === label && typeof it.play_url === "string" && HTTP_URL_REGEX.test(it.play_url));
  if (q === "flac") candidates = candidates.filter(it => /\.flac(?:$|[?#])/i.test(it.play_url));
  if (!candidates.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 云萌阁酷我无 ${q} 链接`);
  const u = upgradeToHttps(assertDeliverableUrl(candidates[0].play_url, "云萌阁酷我"));
  if (isPreviewFragmentUrl(u)) throw previewFragmentError("云萌阁酷我只给试听片段", u, q);
  return u;
}

// LeiZ 网易云：/api/netease 直接 206 音频流；hires 部分歌为真 24bit、部分回退 flac16，由交付验真判实际档。
async function bileizhenWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "LeiZ网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "LeiZ网易");
  const q = String(quality || "128k").toLowerCase();
  const level = BILEIZHEN_WY_LEVEL[q];
  if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: LeiZ网易不支持音质 ${q}`);
  const u = `${BILEIZHEN_WY_API}?id=${encodeURIComponent(id)}&level=${encodeURIComponent(level)}`;
  return assertDeliverableUrl(u, "LeiZ网易");
}

// NanoRocky Meting 网易云：/ 直接 206 音频流；999000 实测 192kHz/24bit FLAC，flac/flac24bit 共用。
async function nanorockyWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["wy"], "NanoRocky网易仅支持wy平台");
  const id = resolveWyExtraSongId(songId, songInfo, "NanoRocky网易");
  const q = String(quality || "128k").toLowerCase();
  const br = NANOROCKY_WY_BR[q];
  if (!br) throw new Error(`${ERROR_CODES.PARAM_ERROR}: NanoRocky网易不支持音质 ${q}`);
  const u = `${NANOROCKY_WY_API}?server=netease&type=url&id=${encodeURIComponent(id)}&br=${encodeURIComponent(br)}`;
  return assertDeliverableUrl(u, "NanoRocky网易");
}

async function huibqGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  const requestKey = String(USER_CONFIG.huibqRequestKey || "").trim();
  if (!HUIBQ_API || !requestKey) {
    const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: Huibq未配置（需 huibqRequestKey）`);
    cfgErr.code = ERROR_CODES.CONFIG_ERROR;
    throw cfgErr;
  }
  const songIdVal = songInfo?.hash ?? songInfo?.songmid ?? songId;
  if (!songIdVal) throw new Error(`${ERROR_CODES.PARAM_ERROR}: Huibq缺少ID`);
  const selectedQuality = String(quality || "128k").toLowerCase(); // v1.0 (D10)：链级已过滤，直接音质
  const url = `${HUIBQ_API}/url/${platform}/${encodeURIComponent(songIdVal)}/${encodeURIComponent(selectedQuality)}`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent(), "X-Request-Key": requestKey },
    timeout: resolveColdStartTimeout(cfg('coldStartTimeoutMs', 5000), cfg('raceBudgetMs', 12000)), // v8.14.1：冷启动超时不得超过总预算
    cancelToken
  });
  const body = res.body;
  if (!body || typeof body !== "object" || Number.isNaN(Number(body.code))) throw new Error(`${ERROR_CODES.SERVER_ERROR}: Huibq返回无效`);
  if (Number(body.code) !== 0 || !body.url) throw new Error(body.msg || `${ERROR_CODES.NOT_FOUND}: Huibq未返回URL`);
  // v8.7：上游"未取到"时假成功治理——实测 tx/mg 请求拿不到时仍返回 code=0 + 一条可播但不属于该平台的兜底链
  //（msg「无法获取播放链接！」+ 酷我 panspace 链 206 可播 = 错歌）。必须按 msg 失败词判失败，避免静默交付错歌。
  if (isHuibqFailMsg(body.msg)) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: Huibq未取到该平台链接(${String(body.msg || "").slice(0, 40)})`);
  }
  return body.url;
}

async function juheGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  const juheQ = String(quality || "128k").toLowerCase();
  const mid = songInfo?.songmid || songInfo?.id || songId || "";
  // v4.0：各平台标识字段——kw/tx/mg 用 songmid，wy 用 id，kg 用 hash（酷狗哈希）
  // 实测（2026-10-28）：tx 全链路通(POST→303→vkeys 中转→qqmusic 直链)；wy/kg/mg 服务端
  // 当前受限(网易云上游 1027 风控/取链失败/超时)，注册为尽力型源，恢复即自动可用
  const idFields = platform === "kg"
    ? { hash: songInfo?.hash || mid, songmid: mid, id: mid }
    : platform === "wy"
      ? { id: mid, songmid: mid }
      : { songmid: mid, id: mid };
  // v6.0：完整字段透传（借鉴 HYWmusic 模式）——tx 高音质解析依赖 strMediaMid/mediaMid、
  // kg 依赖 hash、mg 依赖 copyrightId/rid/albumAudioId 等原始 ID；meta.* 层兜底，
  // 服务端拿到完整字段才能解析高音质直链
  const extraFields = {};
  for (const f of ['strMediaMid', 'mediaMid', 'hash', 'rid', 'copyrightId', 'musicId', 'albumAudioId', 'albumId', 'albumMid', 'songid', 'songId']) {
    const v = songInfo?.[f];
    if (v !== undefined && v !== null && v !== '') extraFields[f] = v;
  }
  for (const f of ['strMediaMid', 'mediaMid', 'hash', 'rid', 'copyrightId', 'name', 'singer', 'album']) {
    const v = songInfo?.meta?.[f];
    if (v !== undefined && v !== null && v !== '' && extraFields[f] === undefined) extraFields[f] = v;
  }
  const info = {
    type: juheQ,
    musicInfo: {
      ...extraFields,
      name: songInfo?.name || "",
      singer: songInfo?.singer || "",
      album: songInfo?.album || "",
      duration: songInfo?.duration || 0,
      // R77（R76-P2-02）：App 只发 interval（"mm:ss"），旧实现只读 duration → 恒发 interval=0。
      interval: normalizeDurationSec(songInfo?.duration ?? songInfo?.interval),
      source: platform === "kw" ? "kw" : String(platform || "kw"),
      ...idFields,
      quality: juheQ
    }
  };
  const res = await httpRequestWithRetry(`${JUHE_API}/${platform}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent() },
    body: JSON.stringify(info),
    timeout: 15000,
    cancelToken
  }, 1);
  const d = res.body;
  // v8.11.2（N1 实测）：上游 code 时而 "200"(字符串) 时而 200(数字)，旧实现严格比数字，
  // 字符串形态一律落到"响应异常"——该源在这种响应下 100% 失败。统一 String 归一后再比。
  const dCode = d && d.code !== undefined && d.code !== null ? String(d.code) : "";
  if (dCode === "200" && typeof d.data?.url === "string") return upgradeToHttps(d.data.url);
  if (dCode === "303" && d.data?.request) {
    const r = d.data.request;
    const resp = await httpRequest(r.url, {
      method: String(r.options?.method || "GET").toUpperCase(),
      headers: r.options?.headers || {},
      timeout: 10000,
      cancelToken
    });
    // 校验作用于整个响应对象（body 已由 httpRequest 解析为对象）：
    // check.key ['body','code'] → resp.body.code；url ['body','data','url'] → resp.body.data.url
    const check = d.data.response?.check;
    if (check && check.key?.length) {
      const got = check.key.reduce((acc, k) => (acc && typeof acc === "object" ? acc[k] : undefined), resp);
      // v8.11.2（N2 实测）：check.value 是 200(数字)、响应体是 "200"(字符串) 时旧实现严格比类型判失败。
      if (got === undefined || got === null || String(got) !== String(check.value)) throw new Error(`${ERROR_CODES.NOT_FOUND}: Juhe重定向校验失败`);
    }
    const u = (d.data.response?.url || []).reduce((acc, k) => (acc && typeof acc === "object" ? acc[k] : undefined), resp);
    if (typeof u === "string" && /^https?:/.test(u)) return upgradeToHttps(u);
    throw new Error(`${ERROR_CODES.NOT_FOUND}: Juhe重定向未取到直链`);
  }
  throw new Error(`${ERROR_CODES.NOT_FOUND}: Juhe响应异常(${d?.msg || "未知"})`);
}

let qingliangPrimaryCooldownUntil = 0;
const QINGLIANG_TX_PRIMARY_COOLDOWN_MS = 10 * 60 * 1000;

async function qingliangTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["tx"], "晴亮只注册了 tx");
  const mid = resolveTxSongMid(songId, songInfo, "晴亮tx");
  let primaryErr = null;
  // v10.3.1：主线路已实测 401 NEED_PASS，命中鉴权拒绝后在进程内冷却 10 分钟，直接走已验证可用的
  // 备用线路（xunhuisi），避免每次都先打一遍死主域拖慢整条 tx 链；冷却到期会自动再探主域（可复活）。
  if (Date.now() >= qingliangPrimaryCooldownUntil) {
    try {
      const res = await httpRequestWithRetry(QINGLIANG_TX_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Referer": "https://music.lzmhhh.com/",
          "User-Agent": getMobileUserAgent()
        },
        body: `id=${encodeURIComponent(mid.trim())}&type=qq`,
        timeout: QINGLIANG_TX_TIMEOUT_MS,
        cancelToken
      }, 1);
      const d = res && res.body;
      const code = d && d.code !== undefined && d.code !== null ? String(d.code) : "";
      const data = d && d.data;
      const url = typeof data === "string" ? data : (data && typeof data.url === "string" ? data.url : "");
      if (code === "1" && typeof url === "string" && /^https?:/.test(url)) {
        const u = upgradeToHttps(url);
        // v8.16（借 xinglan 的 freeTrialInfo/RS0 思路）：接口层已给结构化试听标记，或链是 QQ 试听前缀，
        // 就直接判片段——省一次 Range，也不让 60s 片段被当全曲交付；fragmentUrl 带出去供 B 方案兜底。
        if (trialMarkOf(d) || isPreviewFragmentUrl(u)) {
          throw previewFragmentError("晴亮tx只给试听片段", u, "128k");
        }
        return u;
      }
      // v9.8：主线路 HTTP 200 但 code!=="1" 或未给直链时，旧实现 try 正常结束返回 undefined，
      // 永远进不了 catch 切备用（晴亮主域 401 NEED_PASS 时整源直接失败）。显式抛错走备用线路。
      primaryErr = new Error(`${ERROR_CODES.NOT_FOUND}: 晴亮主线路未返回有效直链(code=${code || "?"})`);
    } catch (primaryCatch) {
      primaryErr = primaryCatch;
      // 以下三类必须原样上抛，换成备用会改变语义：
      //   ①取消（AbortError / CANCELED）——用户主动放弃，不是线路故障；
      //   ②PREVIEW_FRAGMENT——主线路**成功返回了链**但只有试听片段，交上层按片段策略处理；
      //   ③PARAM_ERROR——请求参数本身不合法，换线路也一样失败，徒增一次外呼。
      if (primaryErr && (primaryErr.name === 'AbortError'
        || primaryErr.code === ERROR_CODES.CANCELED
        || primaryErr.code === ERROR_CODES.PREVIEW_FRAGMENT
        || primaryErr.code === ERROR_CODES.PARAM_ERROR)) throw primaryErr;
      if (primaryErr && primaryErr.code === ERROR_CODES.LINK_EXPIRED) {
        qingliangPrimaryCooldownUntil = Date.now() + QINGLIANG_TX_PRIMARY_COOLDOWN_MS;
      }
    }
  } else {
    primaryErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: 晴亮主线路冷却中(最近一次鉴权失败)`);
  }
  try {
    return await qingliangTxBackupGetUrl(mid.trim(), cancelToken);
  } catch (backupErr) {
    // 取消/试听片段/参数错误必须原样上抛，不能包成 NOT_FOUND 改变上层语义
    if (backupErr && (backupErr.name === "AbortError"
      || backupErr.code === ERROR_CODES.CANCELED
      || backupErr.code === ERROR_CODES.PREVIEW_FRAGMENT
      || backupErr.code === ERROR_CODES.PARAM_ERROR)) throw backupErr;
    const pickCode = (e) => e && e.code && e.code !== ERROR_CODES.NOT_FOUND ? e.code : "";
    const code = pickCode(backupErr) || pickCode(primaryErr) || ERROR_CODES.NOT_FOUND;
    const err = new Error(`${code}: 晴亮tx主线路失败(${primaryErr && primaryErr.message ? primaryErr.message : primaryErr})，备线路亦失败(${backupErr && backupErr.message ? backupErr.message : backupErr})`);
    err.code = code;
    err.detail = [primaryErr, backupErr];
    throw err;
  }
}
// R87：qq-dedicated 备用线路（上游 qingliang v2.1.0 原样移植）。
// 成功形：{ code:200, msg:"解析成功", music_url:"https://isure6.stream.qqmusic.qq.com/…m4a", quality:"M4A高品质(320kbps AAC)" }。
// 只认 code===200 且 music_url 为 http(s) 串，其余一律结构化失败（不猜、不兜底成 1 号歌）。
async function qingliangTxBackupGetUrl(mid, cancelToken = null) {
  const res = await httpRequestWithRetry(`${QINGLIANG_TX_BACKUP_URL}?mid=${encodeURIComponent(mid)}&type=json`, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent() },
    timeout: QINGLIANG_TX_TIMEOUT_MS,
    cancelToken
  }, 1);
  const d = res && res.body;
  if (!d || Number(d.code) !== 200) throw new Error(`${ERROR_CODES.NOT_FOUND}: 晴亮备线路响应异常(${(d && (d.msg || d.message)) || "未知"})`);
  const raw = typeof d.music_url === "string" ? d.music_url.trim() : "";
  if (!raw || !HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: 晴亮备线路未返回可用直链`);
  const u = upgradeToHttps(raw);
  if (isPreviewFragmentUrl(u)) {
    throw previewFragmentError("晴亮备线路只给试听片段", u, "320k");
  }
  return u;
}

async function luoyueTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["tx"], "落月只注册了 tx");
  const mid = resolveTxSongMid(songId, songInfo, "落月tx");
  const selectedQuality = String(quality || "128k").toLowerCase();
  const q = LUOYUE_TX_QUALITY[selectedQuality];
  // 上游按数字档位取链（6=128k / 8=320k / 10=flac / 14=flac24bit 192kHz·24bit）。
  // 未知档位明确报错，不得回落到别的档，否则「请求 flac 拿到 128k」会被能力层记成 flac 成功。
  if (!q) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 落月tx不支持音质 ${selectedQuality}`);
  const res = await httpRequestWithRetry(`${LUOYUE_TX_API}?mid=${encodeURIComponent(mid.trim())}&quality=${q}`, {
    method: "GET",
    headers: { "User-Agent": "LX-Music-Mobile", "Referer": "https://api.vkeys.cn/" },
    timeout: LUOYUE_TX_TIMEOUT_MS,
    cancelToken
  }, 1);
  const d = res && res.body;
  // 实测成功形：{ code: 0, message: "访问成功", data: { songMID, kbps, link, url } }；
  // 与 v2 线路的 code:200 不同，这里 code 0 才是成功。
  // 2026-12-23（拾光吸收）：110001 是上游风控/限流（历史回归里被误归 NOT_FOUND，1h 业务失败缓存
  // 会掩盖恢复）；限流归 RATE_LIMIT：TTL 0 不写失败缓存，走 30s 退避，由外层按限流证据裁决。
  if (!d || Number(d.code) !== 0) {
    const upstreamMsg = (d && (d.message || d.msg)) || "响应异常";
    if (String(d && d.code) === "110001" || /风控|限流|频繁|rate\s*limit|too\s*many\s*requests|cookie\s*异常/i.test(String(upstreamMsg))) {
      const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: 落月tx ${upstreamMsg}`);
      rateErr.code = ERROR_CODES.RATE_LIMIT;
      throw rateErr;
    }
    const notFoundErr = new Error(`${ERROR_CODES.NOT_FOUND}: 落月tx ${upstreamMsg}`);
    notFoundErr.code = ERROR_CODES.NOT_FOUND;
    throw notFoundErr;
  }
  const url = d.data && typeof d.data.url === "string" ? d.data.url : "";
  if (!url || !HTTP_URL_REGEX.test(url)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: 落月tx 未返回可用直链`);
  const u = upgradeToHttps(url);
  if (isPreviewFragmentUrl(u)) {
    throw previewFragmentError("落月tx只给试听片段", u, selectedQuality);
  }
  return u;
}

async function audiusGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["au"], "audius 只注册 au 平台");
  const id = String((songInfo && (songInfo.songmid ?? songInfo.id)) || songId || "").trim();
  // Audius 的 songmid 就是 track 短 id（如 QJpGKw），大小写敏感，不做小写化/trim 之外的处理。
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius 缺 songmid`);
  const selectedQuality = String(quality || "320k").toLowerCase();
  // 只有 mp3 原文件，两个档位交付同一 URL（低档拿到原文件，不低于声明）。未知档明确报错，不回落。
  if (selectedQuality !== "128k" && selectedQuality !== "320k") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius 不支持音质 ${selectedQuality}`);
  }
  const res = await httpRequestWithRetry(`${AUDIUS_API}/tracks/${encodeURIComponent(id)}?app_name=${AUDIUS_APP_NAME}`, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent() },
    timeout: AUDIUS_TIMEOUT_MS,
    cancelToken
  }, 1);
  const t = res && res.body && res.body.data;
  if (!t || t.id !== id) throw new Error(`${ERROR_CODES.NOT_FOUND}: audius 曲目不存在(${id})`);
  // is_streamable=false 时 /stream 实测 404（qRgvP「周杰伦 - 反方向的钟」），不能当可播交付。
  if (t.is_streamable !== true) throw new Error(`${ERROR_CODES.NOT_FOUND}: audius 曲目不可流式(${id})`);
  // 不在这里跟随 302：跳转目标是带签名的 creatornode 直链，音源侧只拼 URL，不下载 8MB 音频。
  return `${AUDIUS_API}/tracks/${encodeURIComponent(id)}/stream?app_name=${AUDIUS_APP_NAME}`;
}

async function ikunGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw", "wy"], "ikun仅支持kw/wy平台");
  const id = songInfo?.hash ?? songInfo?.songmid ?? songId;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: ikun缺少歌曲ID`);
  const res = await httpRequestWithRetry(`${IKUN_API}/music/url`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent(), "X-Api-Key": USER_CONFIG.ikunApiKey || "" },
    body: JSON.stringify({ source: platform, musicId: String(id), quality: quality || "128k" }),
    timeout: TIMEOUT_CONFIG.parse,
    follow_max: 5,
    cancelToken
  });
  const body = res.body;
  if (!body || typeof body !== "object" || Number.isNaN(Number(body.code))) throw new Error(`${ERROR_CODES.SERVER_ERROR}: ikun返回无效`);
  const code = Number(body.code);
  if (code === 200 && body.url) return upgradeToHttps(body.url);
  if (code === 403) throw new Error(`${ERROR_CODES.CONFIG_ERROR}: ikun卡密失效/鉴权失败（公益版留空卡密即可）`);
  if (code === 429) throw new Error(`${ERROR_CODES.RATE_LIMIT}: ikun请求过频`);
  throw new Error(`${ERROR_CODES.NOT_FOUND}: ikun ${body.message || "获取URL失败"}`);
}

function providerQualitys(maxQuality) {
  const rank = PROVIDER_QUALITY_ORDER.indexOf(String(maxQuality || "128k").toLowerCase());
  const cap = rank < 0 ? 0 : rank;
  return PROVIDER_QUALITY_ORDER.slice(0, cap + 1);
}

const HUIBQ_API = "https://lxmusicapi.onrender.com";

function resolveColdStartTimeout(coldRaw, totalRaw) {
  const totalMs = Math.min(Math.max(Number(totalRaw) || 12000, 1000), 15000);
  return Math.min(Math.max(Number(coldRaw) || 5000, 1000), totalMs);
}

function isHuibqFailMsg(msg) { return HUIBQ_FAIL_MSG_REGEX.test(String(msg || "")); }

const QINGLIANG_TX_URL = "https://music.lzmhhh.com/api/music/url";
// R87（2026-12-10）：晴亮主线路 401 NEED_PASS 后启用的备用 tx 线路。出处＝上游 qingliang v2.1.0
// 的 EXTRA["qq-dedicated"]（pdone/lx-music-source qingliang/latest.js L230），实测 mid=0039MnYb0qxYhV
// 返回 {code:200, music_url:"https://isure6.stream.qqmusic.qq.com/C6000…m4a"}，Range 206 audio/mp4 6.5MB。
const QINGLIANG_TX_BACKUP_URL = "https://api.xunhuisi.store/API/QQMusic/Song.php";

function trialMarkOf(payload) {
  if (!payload || typeof payload !== "object") return false;
  for (const key of ["freeTrialInfo", "freeTrialPrivilege", "trialInfo", "freeTrial", "privilege"]) {
    const v = payload[key];
    if (v === true) return true;
    if (Array.isArray(v) && v.length > 0) return true;
    if (v && typeof v === "object") {
      if (v.freeTrial === true || v.trial === true || v.flag === 1 || v.status === 1) return true;
    }
  }
  const rs0 = payload.RS0 !== undefined ? payload.RS0 : payload.rs0;
  if (rs0 === 1 || rs0 === "1") return true;
  return false;
}

const HUIBQ_FAIL_MSG_REGEX = /无法获取|获取失败|失败|错误|不存在|无效|error/i;

// v9.9：念心 MCP（mcp.nianxinxz.com）—— wy 直链（302 跳转），按档位 level 出链；
// wy 全四档（standard/exhigh/lossless/jymaster）；kg/tx 从未接通完整 128k 阶梯，已由 v10.12.0 收口移除。
// v10.7.0：并回 kw 旧直链 music.nxinxz.com/kw.php（128k/320k/flac 上限 flac；偶发 12s 片段由验真闸门拦截）。
// v10.12.0（2026-12-25 实测）：tx/kg 128k 通道失效（tx 404、kg 302 Location:None 后 404），且 320k/flac
// 已有 qingliangTx/luoyueTx/kugouOfficial/xinghaiBackend 覆盖；本源收口为 wy/kw 双平台，不再接 tx/kg。
async function nianxinMcpGetUrl(platform, songId, quality, songInfo) {
  assertProviderPlatform(platform, ["wy", "kw"], "念心MCP仅支持wy/kw");
  const info = songInfo || {};
  const q = String(quality || "128k").toLowerCase();
  const level = NIANXIN_MCP_LEVELS[q] || "standard";
  let id = "";
  if (platform === "kw") {
    if (q !== "128k" && q !== "320k" && q !== "flac") {
      throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP kw仅支持128k/320k/flac`);
    }
    id = info.rid || info.songmid || info.id || songId || "";
    if (id === undefined || id === null || String(id).trim() === "") {
      throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP缺少歌曲ID`);
    }
    return `${NIANXIN_KW_BASE}?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
  }
  id = info.songmid || info.id || info.songId || info.hash || songId || "";
  if (id === undefined || id === null || String(id).trim() === "") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP缺少歌曲ID`);
  }
  return `${NIANXIN_MCP_BASE}wy.php?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
}

// v9.9：咪咕官方 PC listen v1.0 —— mg 平台原生源。
// 搜索补 copyrightId/contentId，取 PQ 基础链后按请求档位替换路径：
// 320k → 标清高清/MP3_320_16_Stero（mp3）；flac → 歌曲下载/flac（.flac）；
// flac24bit → 歌曲下载/flac_24bit（.flac）。PQ/ZQ 资源不存在的歌由外层验真/降档处理。
async function miguSearchOnce(keyword, name, singer, wantSec, cancelToken = null) {
  const searchSwitch = encodeURIComponent(JSON.stringify({ song: 1 }));
  const url = `${MIGU_SEARCH_API}?text=${encodeURIComponent(String(keyword))}&pageNo=1&pageSize=12&searchSwitch=${searchSwitch}`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    cancelToken,
  }, 1);
  const body = res && res.body;
  const arr = body && body.songResultData && body.songResultData.result;
  if (!Array.isArray(arr) || !arr.length) return null;
  const clean = (v) => String(v || "").replace(/<[^>]+>/g, "").trim();
  const matched = arr.filter((it) => {
    if (!it || typeof it !== "object") return false;
    const t = clean(it.name);
    if (!t || !titleMatch(t, name)) return false;
    if (!singer) return true;
    const singers = Array.isArray(it.singers) ? it.singers.map((x) => clean(x && x.name)).filter(Boolean).join("/") : "";
    return !!singers && artistMatch(singer, singers);
  });
  if (!matched.length) return null;
  const hit = matched.find((it) => {
    const d = normalizeDurationSec(it.duration || it.length || it.interval);
    return !wantSec || !d || Math.abs(d - wantSec) <= 5;
  });
  if (!hit) return null;
  return {
    contentId: String(hit.contentId || hit.id || "").trim(),
    copyrightId: String(hit.copyrightId || "").trim(),
  };
}

async function miguSearchSong(name, singer, wantSec, cancelToken = null) {
  if (!name) return null;
  const songName = String(name).trim();
  const singerText = Array.isArray(singer) ? singer.filter(Boolean).join(" ") : String(singer || "").trim();
  const combined = singerText ? `${songName} ${singerText}`.trim() : songName;
  // 2026-12-23（拾光吸收）：优先「歌名 + 歌手」提高检索准确率；组合词无命中再回退纯歌名，
  // 两次搜索共用同一套严格歌名/歌手/时长过滤；网络异常直接上抛，不吞成无命中。
  const first = await miguSearchOnce(combined, songName, singerText, wantSec, cancelToken);
  if (first || !singerText) return first;
  return miguSearchOnce(songName, songName, singerText, wantSec, cancelToken);
}

function miguRewriteQualityUrl(rawUrl, quality) {
  let u = "";
  try { u = decodeURIComponent(String(rawUrl || "")).trim(); } catch (e) { u = String(rawUrl || "").trim(); }
  if (!u) return "";
  const q = String(quality || "128k").toLowerCase();
  if (q === "320k") {
    u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero/ig, "标清高清/MP3_320_16_Stero");
    u = u.replace(/\.flac(?=\?|$)/i, ".mp3");
  } else if (q === "flac") {
    u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero|歌曲下载\/flac_24bit|歌曲下载\/flac/ig, "歌曲下载/flac");
    u = u.replace(/\.mp3(?=\?|$)/i, ".flac");
  } else if (q === "flac24bit") {
    u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero|歌曲下载\/flac_24bit|歌曲下载\/flac/ig, "歌曲下载/flac_24bit");
    u = u.replace(/\.mp3(?=\?|$)/i, ".flac");
  }
  return encodeURI(u).replace(/^http:\/\//i, "https://");
}

async function miguOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["mg"], "咪咕官方仅支持mg平台");
  const info = songInfo || {};
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  let contentId = info.contentId || info.songmid || info.id || songId || "";
  let copyrightId = info.copyrightId || (info.meta && info.meta.copyrightId) || "";
  if (!contentId || !copyrightId) {
    const found = await miguSearchSong(info.name, info.singer, wantSec, cancelToken);
    if (found) {
      if (!contentId) contentId = found.contentId;
      if (!copyrightId) copyrightId = found.copyrightId;
    }
  }
  contentId = String(contentId || "").trim();
  copyrightId = String(copyrightId || "").trim();
  if (!contentId || !copyrightId) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕缺少contentId/copyrightId且搜索未命中`);
  }
  const url = `${MIGU_LISTEN_API}?contentId=${encodeURIComponent(contentId)}&copyrightId=${encodeURIComponent(copyrightId)}&resourceType=2&toneFlag=PQ`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "Channel": "014X031", "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
    timeout: TIMEOUT_CONFIG.parse,
    cancelToken,
  }, 1);
  const body = res && res.body;
  const baseUrl = body && body.data && body.data.url;
  if (!body || String(body.code) !== "000000" || !baseUrl) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕官方未返回可用URL${body && body.info ? `(${String(body.info).slice(0, 30)})` : ""}`);
  }
  const out = miguRewriteQualityUrl(baseUrl, quality);
  if (!out) throw new Error(`${ERROR_CODES.NOT_FOUND}: 咪咕官方URL改写失败`);
  return out;
}

// v9.9：汽水音乐（星海后端 qs 通道）—— 五平台链尾最后兜底。
// 只出 128k/320k（higher/highest，实测 AAC ~132/260kbps）；flac 请求经外层降档到 320k 才会走到这里。
// 不新增 App 平台枚举：可按歌名+歌手在五平台任意失败后兜底；返回星海 redirect 代理链，播放器/验真自行跟随。
function qishuiToken() {
  const payload = JSON.stringify({
    device_id: QISHUI_DEVICE_ID,
    ip: "0.0.0.0",
    timestamp: Math.floor(Date.now() / 1000),
    random: Math.random().toString(36).slice(2, 12),
  });
  try {
    const u = utils && utils.buffer;
    if (u && typeof u.from === "function" && typeof u.bufToString === "function") {
      return u.bufToString(u.from(payload, "utf-8"), "base64");
    }
  } catch (e) { /* 走下一兜底 */ }
  // QuickJS 真机没有全局 Buffer/btoa，纯手动 UTF-8 → base64（Q3 静态门禁禁止 Buffer.xxx）
  const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const bytes = [];
  for (const ch of String(payload)) {
    const cp = ch.codePointAt(0) || 0;
    if (cp < 0x80) bytes.push(cp);
    else if (cp < 0x800) bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F));
    else if (cp < 0x10000) bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
    else bytes.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += b64[a >> 2] + b64[((a & 3) << 4) | (b >> 4)] + (i + 1 < bytes.length ? b64[((b & 15) << 2) | (c >> 6)] : "=") + (i + 2 < bytes.length ? b64[c & 63] : "=");
  }
  return out;
}

const QISHUI_DEVICE_ID = "lx-source-" + Math.random().toString(36).slice(2, 10);

function qsNormText(v) {
  return String(v || "")
    .replace(/[\s()\[\]（）【】·\-_.,!！，。、'"“”‘’~～:：;；/\\|]/g, "")
    .toLowerCase();
}

// v10.1：汽水原始 WAV 分支（flac 档专用）。只返回 data.video_list[].main_url；
// data.video_model.video_list.video_1.main_url 是 base64 元数据（不是可播 URL），track_v2 自身的
// track_player.video_model 只有 60s 试听，都不接。外层 verifyDelivery 会 Range 验 WAV 并回填 flac。
async function qishuiOriginalWavGetUrl(trackId, wantSec, cancelToken = null) {
  const id = String(trackId || "").trim();
  if (!id) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲缺少 track_id`);
  const tUrl = `${QISHUI_TRACK_V2_API}?track_id=${encodeURIComponent(id)}&device_platform=web`;
  const tRes = await httpRequest(tUrl, {
    method: "GET",
    headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
    timeout: QISHUI_OFFICIAL_TIMEOUT_MS,
    cancelToken,
  });
  const tb = tRes && tRes.body;
  const tr = tb && tb.track;
  if (!tr || String(tr.id || "") !== id) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲校验失败(track_id 不一致)`);
  }
  const trSec = normalizeDurationSec(tr.duration);
  if (wantSec && trSec && Math.abs(trSec - wantSec) > 5) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲时长不匹配(${trSec}s vs ${wantSec}s)`);
  }
  const vid = String(tr.vid || "").trim();
  if (!vid) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲缺少 vid`);
  const vUrl = `${QISHUI_VEHICLE_API}?video_id=${encodeURIComponent(vid)}&codec_type=6&format_type=0`;
  const vRes = await httpRequest(vUrl, {
    method: "GET",
    headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
    timeout: QISHUI_OFFICIAL_TIMEOUT_MS,
    cancelToken,
  });
  const vb = vRes && vRes.body;
  if (!vb || Number(vb.errno) !== 0) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原版取链失败(${(vb && vb.msg) || "errno"})`);
  }
  const vd = vb.data || {};
  let vm = vd.video_model;
  if (typeof vm === "string") {
    try { vm = JSON.parse(vm); } catch (_) { vm = null; }
  }
  const modelList = vm && vm.video_list;
  const keys = modelList && typeof modelList === "object" ? Object.keys(modelList) : [];
  let picked = null;
  let pickedKey = "";
  for (const k of keys) {
    const it = modelList[k];
    if (!it || typeof it !== "object") continue;
    if (String(it.quality || "").toLowerCase() !== "original") continue;
    if (String(it.vtype || "").toLowerCase() !== "wav") continue;
    if (it.encryption_method) continue;
    if (!it.main_url) continue;
    picked = it;
    pickedKey = k;
    break;
  }
  if (!picked) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水未返回未加密的原始 WAV 档`);
  const arr = Array.isArray(vd.video_list) ? vd.video_list : [];
  let entry = arr[keys.indexOf(pickedKey)];
  if (!entry || typeof entry.main_url !== "string" || !HTTP_URL_REGEX.test(entry.main_url)) {
    entry = arr.find((x) => x && typeof x.main_url === "string" && HTTP_URL_REGEX.test(x.main_url));
  }
  if (!entry) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原始 WAV 缺少可播直链`);
  const u = upgradeToHttps(entry.main_url);
  if (isPreviewFragmentUrl(u)) {
    throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 汽水原始 WAV 链接疑似试听片段`);
  }
  return u;
}

function qishuiHitScore(it, wantName, wantSinger, wantSec) {
  const n = qsNormText(it && it.name);
  const a = qsNormText(it && it.artist);
  const sec = Number(it && it.duration) / 1000;
  const diff = wantSec && sec > 0 ? Math.abs(sec - wantSec) : 9999;
  return (n === wantName ? 0 : 10000) + (wantSinger && a === wantSinger ? 0 : (wantSinger ? 5000 : 0)) + diff;
}

// v10.13.0：汽水 molan 网关取链（二次取链备援）。只接受 code=0、playable!=false、未加密、
// actual_quality 与请求档位严格一致且 URL 合规的响应；任何一项不符都抛错交由原链路处理。
async function qishuiMolanGetUrl(trackId, quality, cancelToken = null) {
  const id = String(trackId || "").trim();
  if (!id) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 缺少 track_id`);
  const q = String(quality || "128k").toLowerCase();
  const code = QISHUI_MOLAN_QUALITY[q];
  const expect = QISHUI_MOLAN_EXPECT[q];
  if (!code) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水 molan 不支持音质 ${q}`);
  const url = `${QISHUI_MOLAN_API}?id=${encodeURIComponent(id)}&quality=${code}`;
  const res = await httpRequest(url, {
    method: "GET",
    headers: { "User-Agent": QISHUI_MOLAN_UA, "key": "molan", "Accept": "application/json" },
    timeout: QISHUI_MOLAN_TIMEOUT_MS,
    cancelToken,
  });
  const body = res && res.body;
  const d = body && body.data;
  if (!body || Number(body.code) !== 0 || !d || typeof d !== "object") {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 未返回有效链接${body && body.msg ? `(${String(body.msg).slice(0, 30)})` : ""}`);
  }
  if (d.playable === false) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 标记不可播`);
  if (d.encrypted === true) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 返回加密链接`);
  if (String(d.actual_quality || "").toLowerCase() !== expect) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 实际音质不符(${String(d.actual_quality || "unknown")} != ${expect})`);
  }
  if (typeof d.url !== "string" || !HTTP_URL_REGEX.test(d.url)) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水 molan 缺少可播直链`);
  }
  return upgradeToHttps(d.url);
}

async function qishuiFallbackGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (!platform || !["kw", "wy", "tx", "mg", "kg"].includes(platform)) {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底不支持该平台`);
  }
  const info = songInfo || {};
  const name = String(info.name || "").trim();
  const singer = String(info.singer || "").trim();
  if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底缺少歌名`);
  const q = String(quality || "128k").toLowerCase();
  if (q !== "128k" && q !== "320k" && q !== "flac") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底不支持音质 ${q}`);
  }
  const qsQuality = QISHUI_QS_QUALITY[q] || "highest";
  const wantName = qsNormText(name);
  const wantSinger = qsNormText(singer);
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  let lastErr = null;
  let flacMatched = false;
  const molanFailedIds = Object.create(null);
  const tryMolan = async (hit) => {
    const key = String(hit && hit.id);
    if (molanFailedIds[key]) return null;
    try {
      return await qishuiMolanGetUrl(hit.id, q, cancelToken);
    } catch (e) {
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      molanFailedIds[key] = true;
      lastErr = e;
      return null;
    }
  };
  for (const host of QISHUI_QS_HOSTS) {
    try {
      const searchUrl = `https://${host}/lx/api/qs.php?action=search&keywords=${encodeURIComponent(name)}&page=1`;
      const sRes = await httpRequest(searchUrl, {
        method: "GET",
        headers: { "User-Agent": "lx-music", "Accept": "application/json" },
        timeout: 6000,
        cancelToken,
      });
      const sb = sRes && sRes.body;
      const list = sb && sb.list;
      if (!sb || Number(sb.code) !== 200 || !Array.isArray(list) || !list.length) {
        throw new Error("汽水搜索无结果");
      }
      const matched = list.filter((it) => {
        if (!it || typeof it !== "object") return false;
        const n = qsNormText(it.name);
        if (!n) return false;
        if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
        if (wantSinger) {
          const a = qsNormText(it.artist);
          if (!a || (!a.includes(wantSinger) && !wantSinger.includes(a))) return false;
        }
        return it.id !== undefined && it.id !== null && String(it.id).trim() !== "";
      });
      if (!matched.length) {
        // 两个 host 共用同一套搜索目录；搜索已成功返回但未命中时重试第二个 host 只会放大耗时，
        // 标记 noRetryHost 直接收口（网络/上游错误仍允许切备域）。
        const missErr = new Error("汽水搜索未命中同名歌手匹配");
        missErr.noRetryHost = true;
        throw missErr;
      }
      let hit;
      if (q === "flac") {
        const durOk = matched.filter((it) => {
          const sec = Number(it.duration) / 1000;
          return !wantSec || !sec || Math.abs(sec - wantSec) <= 5;
        });
        if (!durOk.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲未命中时长匹配`);
        hit = durOk.slice().sort((a, b) => qishuiHitScore(a, wantName, wantSinger, wantSec) - qishuiHitScore(b, wantName, wantSinger, wantSec))[0];
        if (!hit) throw new Error(`${ERROR_CODES.NOT_FOUND}: 汽水原曲未命中`);
        flacMatched = true;
        const molanUrl = await tryMolan(hit);
        if (molanUrl) return molanUrl;
        return await qishuiOriginalWavGetUrl(hit.id, wantSec, cancelToken);
      }
      hit = matched.find((it) => {
        const sec = Number(it.duration) / 1000;
        return !wantSec || !sec || Math.abs(sec - wantSec) <= 30;
      }) || matched[0];
      const molanUrl = await tryMolan(hit);
      if (molanUrl) return molanUrl;
      const chainUrl = `https://${host}/lx/api/?source=qs&quality=${encodeURIComponent(qsQuality)}&songmid=${encodeURIComponent(String(hit.id))}&name=${encodeURIComponent(name)}&singer=${encodeURIComponent(singer)}`;
      const pRes = await httpRequest(chainUrl, {
        method: "GET",
        headers: { "User-Agent": "lx-music", "X-Token": qishuiToken(), "X-Client": "MultiLineSource/v1.0.11" },
        timeout: 6000,
        cancelToken,
      });
      const d = pRes && pRes.body;
      const url = d && (typeof d.url === "string" ? d.url
        : (d.data && typeof d.data.url === "string" ? d.data.url
          : (d.data && typeof d.data.stream_url === "string" ? d.data.stream_url : "")));
      if (!d || Number(d.code) !== 200 || !url) {
        throw new Error("汽水取链失败" + (d && d.msg ? `: ${String(d.msg).slice(0, 30)}` : ""));
      }
      const bitrate = Number(d.bitrate || (d.data && d.data.bitrate) || 0);
      const sec = Number(hit.duration) / 1000 || wantSec;
      if (bitrate > 0 && sec > 0 && (bitrate / 8) * sec < Math.max(128000, sec * 3000)) {
        throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 汽水返回的是短片段/占位文件`);
      }
      if (/^http:\/\/(?:[^/]+\.)?(?:kxwa\.top|dpdns\.org)(?::\d+)?\//i.test(url)) {
        return url.replace(/^http:/i, "https:");
      }
      return url;
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      // 同一搜索目录未命中时不再切第二个 host，避免把一次失败放大成两倍超时。
      if (e && e.noRetryHost) break;
      // flac 已命中歌曲后官方原版失败没有再换搜索镜像重试的意义（原版接口不依赖 qs 镜像），直接收口。
      if (q === "flac" && flacMatched) break;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 汽水兜底不可用`);
}

// v10.1：酷狗官方直连（kg）。纯 JS MD5（QuickJS 无 Node crypto），输入为大写 hash + "kgcloudv2"。
function kugouMd5Hex(input) {
  const s = String(input == null ? "" : input);
  const bytes = [];
  for (let i = 0; i < s.length; i++) {
    const cp = s.charCodeAt(i);
    if (cp < 0x80) bytes.push(cp);
    else if (cp < 0x800) bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F));
    else bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  bytes.push(bitLen & 255, (bitLen >>> 8) & 255, (bitLen >>> 16) & 255, (bitLen >>> 24) & 255, 0, 0, 0, 0);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const K = [];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) | 0;
  const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  const rotl = (x, c) => ((x << c) | (x >>> (32 - c))) | 0;
  for (let off = 0; off < bytes.length; off += 64) {
    const M = [];
    for (let i = 0; i < 16; i++) {
      const j = off + i * 4;
      M[i] = (bytes[j] | (bytes[j + 1] << 8) | (bytes[j + 2] << 16) | (bytes[j + 3] << 24)) | 0;
    }
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      const tmp = D;
      D = C;
      C = B;
      B = (B + rotl((A + F + K[i] + M[g]) | 0, S[i])) | 0;
      A = tmp;
    }
    a0 = (a0 + A) | 0;
    b0 = (b0 + B) | 0;
    c0 = (c0 + C) | 0;
    d0 = (d0 + D) | 0;
  }
  const hex = (n) => {
    let out = "";
    for (let i = 0; i < 4; i++) {
      const v = (n >>> (i * 8)) & 255;
      out += (v < 16 ? "0" : "") + v.toString(16);
    }
    return out;
  };
  return hex(a0) + hex(b0) + hex(c0) + hex(d0);
}

function kgPlain(v) {
  return String(v == null ? "" : v).replace(/<[^>]*>/g, "").trim();
}

function kgNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

async function kugouOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kg"], "酷狗官方只注册了 kg");
  const info = songInfo || {};
  const name = String(info.name || "").trim();
  if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷狗官方缺少歌名`);
  const q = String(quality || "128k").toLowerCase();
  const field = KUGOU_QUALITY_FIELD[q];
  if (!field) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷狗官方不支持音质 ${q}`);
  const singer = String(info.singer || "").trim();
  const wantName = qsNormText(name);
  const wantSinger = qsNormText(singer);
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  const searchUrl = `${KUGOU_SEARCH_API}?keyword=${encodeURIComponent(name)}&page=1&pagesize=20&platform=WebFilter&userid=-1&clientver=2000&iscorrection=1&privilege_filter=0&filter=10`;
  const sRes = await httpRequestWithRetry(searchUrl, {
    method: "GET",
    headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
    timeout: KUGOU_TIMEOUT_MS,
    cancelToken,
  }, 1);
  const sb = sRes && sRes.body;
  const rawList = sb && sb.data && Array.isArray(sb.data.lists) ? sb.data.lists : [];
  if (!rawList.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗搜索无结果`);
  const matched = rawList.filter((it) => {
    if (!it || typeof it !== "object") return false;
    const n = qsNormText(kgPlain(it.SongName));
    if (!n) return false;
    if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
    if (wantSinger) {
      const a = qsNormText(kgPlain(it.SingerName));
      if (!a || (!a.includes(wantSinger) && !wantSinger.includes(a))) return false;
    }
    if (wantSec && kgNum(it.Duration) > 0 && Math.abs(kgNum(it.Duration) - wantSec) > 5) return false;
    return true;
  });
  if (!matched.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗未命中同名歌手/时长匹配`);
  const privKeys = KUGOU_QUALITY_PRIV[q] || [];
  const free = matched.filter((it) => {
    if (kgNum(it.Privilege) > 0 || kgNum(it.PayType) > 0) return false;
    for (const k of privKeys) if (kgNum(it[k]) > 0) return false;
    const h = kgPlain(it[field]).toUpperCase();
    return !!h && h !== "0";
  });
  if (!free.length) {
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗未找到免费可播 ${q} 曲目（付费/版权曲不提供官方直连）`);
  }
  const score = (it) => {
    const n = qsNormText(kgPlain(it.SongName));
    const a = qsNormText(kgPlain(it.SingerName));
    const sec = kgNum(it.Duration);
    return (n === wantName ? 0 : 1000) + (wantSinger && a === wantSinger ? 0 : (wantSinger ? 100 : 0)) + (wantSec && sec > 0 ? Math.abs(sec - wantSec) : 0);
  };
  free.sort((a, b) => score(a) - score(b));
  let lastErr = null;
  for (const it of free.slice(0, 3)) {
    try {
      const hash = kgPlain(it[field]).toUpperCase();
      const key = kugouMd5Hex(hash + "kgcloudv2");
      const tUrl = `${KUGOU_TRACKER_API}?cdnBackup=1&behavior=download&pid=1&cmd=21&appid=1001&hash=${encodeURIComponent(hash)}&key=${encodeURIComponent(key)}`;
      const tRes = await httpRequestWithRetry(tUrl, {
        method: "GET",
        headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
        timeout: KUGOU_TIMEOUT_MS,
        cancelToken,
      }, 1);
      const tb = tRes && tRes.body;
      if (!tb || Number(tb.status) !== 1) {
        throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗曲目不可下载(status=${tb && tb.status})`);
      }
      const urls = Array.isArray(tb.url) ? tb.url : (Array.isArray(tb.mp3Url) ? tb.mp3Url : []);
      const raw = urls.find((x) => typeof x === "string" && HTTP_URL_REGEX.test(x));
      if (!raw) throw new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗 tracker 未返回直链`);
      const u = upgradeToHttps(raw);
      if (isPreviewFragmentUrl(u)) {
        throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 酷狗只返回试听片段`);
      }
      return u;
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 酷狗官方直连不可用`);
}

// v9.9：酷我 kwstream（175.27.166.236:8928）—— 仅 master / atmos_plus / atmos 三档，
// 不支持 128k/320k/flac。按请求档位依次用 1 字节 Range 试探可用 level，命中 206 才返回直链；
// 由于它只出 FLAC，在 128k/320k 请求中只作 kw 链尾兜底（外层验真会按实际容器回填 flac/flac24bit）。
async function kuwoStreamGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw"], "酷我高音质仅支持kw平台");
  const info = songInfo || {};
  const rid = info.rid !== undefined && info.rid !== null && info.rid !== "" ? info.rid
    : (info.songmid !== undefined && info.songmid !== null && info.songmid !== "" ? info.songmid
      : (info.id !== undefined && info.id !== null && info.id !== "" ? info.id : songId));
  if (rid === undefined || rid === null || String(rid).trim() === "") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷我高音质缺少kw rid`);
  }
  const q = String(quality || "128k").toLowerCase();
  const levels = KUWOSTREAM_LEVELS[q] || KUWOSTREAM_LEVELS["128k"];
  let lastErr = null;
  for (const level of levels) {
    const url = `${KUWOSTREAM_API}?id=${encodeURIComponent(String(rid).trim())}&level=${level}&stream=1`;
    try {
      const res = await httpRequest(url, {
        method: "GET",
        headers: { "Range": "bytes=0-0", "User-Agent": getMobileUserAgent() },
        timeout: 5000,
        follow_max: 0,
        cancelToken,
      });
      const cr = String((res && res.headers && res.headers["content-range"]) || "");
      if (res && res.statusCode === 206 && /bytes\s+0-0\/\d+/i.test(cr)) return url;
      lastErr = new Error(`${ERROR_CODES.NOT_FOUND}: 酷我高音质 ${level} 不可用(HTTP ${res && res.statusCode})`);
    } catch (e) {
      lastErr = e;
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 酷我高音质无可用档位`);
}

// v10.0.0 Manifest v2：handler 名也由清单声明；本表只做「声明名 -> 本地实现」绑定，
// 注册顺序、开关、探针、端点、故障域全部由 generated.js 派生，改名/漏实现会在装配期直接报错。
const HANDLER_IMPLS = {
  suyinKuwoGetUrl: (platform, songId, quality, songInfo, cancelToken) => suyinKuwoGetUrl(songInfo, quality, cancelToken),
  wyOuterGetUrl,
  kuwoOfficialGetUrl,
  xinghaiBackendGetUrl,
  helloworldKwGetUrl,
  changqingGetUrl,
  huibqGetUrl,
  luoyueTxGetUrl,
  audiusGetUrl,
  juheGetUrl,
  qingliangTxGetUrl,
  ikunGetUrl,
  nianxinMcpGetUrl,
  miguOfficialGetUrl,
  qishuiFallbackGetUrl,
  kugouOfficialGetUrl,
  kuwoStreamGetUrl,
  cxzjaWyGetUrl,
  bileizhenWyGetUrl,
  nanorockyWyGetUrl,
  baimusicWyGetUrl,
  yunmgeKwGetUrl,
};
const SOURCE_HANDLERS = {};
for (const id of GENERATED_PROVIDER_ORDER) {
  const spec = PROVIDER_SPEC_BY_ID[id];
  if (!spec) throw new Error(`未登记的供应商规格: ${id}`);
  let fn;
  if (spec.handler === "suyinPlatformProvider") fn = suyinPlatformProvider(spec.probe.handlerPlatform || spec.platforms[0]);
  else fn = HANDLER_IMPLS[spec.handler];
  if (typeof fn !== "function") throw new Error(`未实现的 handler: ${id} -> ${spec.handler}`);
  SOURCE_HANDLERS[id] = provider(id, fn);
}

// v9.12.0：注册表单一对象引用——25 直接填充，其余模块统一读 26-handler-registry，
// 避免对 25-handlers 的反向依赖；SOURCE_HANDLERS 导出仍保持原引用。
Object.assign(HANDLER_REGISTRY, SOURCE_HANDLERS);

// [compat-reexport-frozen] 兼容 re-export 冻结：08-media 的三个 URL 校验函数 canonical 为 08-media.js；SOURCE_HANDLERS canonical 为 26-handler-registry.js，不再新增。
module.exports = {
  SOURCE_HANDLERS,
  provider,
  wyOuterGetUrl,
  xinghaiBackendGetUrl,
  helloworldKwGetUrl,
  changqingGetUrl,
  cxzjaWyGetUrl,
  bileizhenWyGetUrl,
  nanorockyWyGetUrl,
  baimusicWyGetUrl,
  yunmgeKwGetUrl,
  huibqGetUrl,
  juheGetUrl,
  qingliangTxGetUrl,
  luoyueTxGetUrl,
  audiusGetUrl,
  ikunGetUrl,
  nianxinMcpGetUrl,
  miguOfficialGetUrl,
  miguSearchSong,
  miguRewriteQualityUrl,
  qishuiFallbackGetUrl,
  kugouOfficialGetUrl,
  kuwoStreamGetUrl,
  providerQualitys,
  WY_OUTER_API,
  HELLOWORLD_KW_BR,
  assertDeliverableUrl,
  isAudioPlayable,
  NIANXIN_MCP_BASE,
  MIGU_SEARCH_API,
  MIGU_LISTEN_API,
  QISHUI_QS_SEARCH_API,
  QISHUI_TRACK_V2_API,
  QISHUI_VEHICLE_API,
  KUGOU_SEARCH_API,
  KUGOU_TRACKER_API,
  KUWOSTREAM_API,
  CHANGQING_KW_URL_TEMPLATE,
  CXZJA_WY_API,
  BILEIZHEN_WY_API,
  NANOROCKY_WY_API,
  BAIMUSIC_WY_API,
  YUNMGE_KW_API,
  HUIBQ_API,
  resolveColdStartTimeout,
  isHuibqFailMsg,
  QINGLIANG_TX_URL,
  QINGLIANG_TX_TIMEOUT_MS,
  trialMarkOf,
  PROVIDER_QUALITY_ORDER,
  notAudioError,
  HUIBQ_FAIL_MSG_REGEX,
};
