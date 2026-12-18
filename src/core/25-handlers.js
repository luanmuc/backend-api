// ============================================================
// v9.0 业务层 · 25-handlers（平台处理器表（SOURCE_HANDLERS 与各平台取链/搜索入口））
// 反向闭包裁剪簇；对遗留 legacy 符号走 dep(name) 依赖注入
// ============================================================
const PROVIDER_QUALITY_ORDER = ["128k", "320k", "flac", "flac24bit"];

const HELLOWORLD_HTW_API = "https://musicserver.haitangw.cc/v1/music/resolve-url";

const CHANGQING_KW_URL_TEMPLATE = "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}";

const HUIBQ_REQUEST_KEY = "share-v3";

const QINGLIANG_TX_TIMEOUT_MS = 8000;

// R79：落月（api.vkeys.cn）—— tx 第二源。只接 v3 `song/link`：同站 `/v2/music/tencent/geturl`
// 实测只给 960,887 字节（约 30 秒）试听片段，接错会把片段当全曲交付。
const LUOYUE_TX_API = "https://api.vkeys.cn/music/tencent/song/link";
const LUOYUE_TX_QUALITY = { "128k": "6", "320k": "8", flac: "10" };
const LUOYUE_TX_TIMEOUT_MS = 8000;

// R80：Audius（国外开源曲库，免 key）。`/v1/tracks/{id}` 只用来校验 `is_streamable`（小 JSON），
// 通过后返回 `/stream` 链，由播放器与探针各自跟随 302 到 creatornode CDN（实测 206 audio/mpeg）。
const AUDIUS_API = "https://api.audius.co/v1";
const AUDIUS_APP_NAME = "LxSource";
const AUDIUS_TIMEOUT_MS = 8000;

const WY_OUTER_API = "https://music.163.com/song/media/outer/url?id={id}.mp3";

// v9.9 新源端点（出处与实测见 docs/SOURCE_REGISTRY.md / work/2026-12-18-source-hunt）
const NIANXIN_MCP_BASE = "https://mcp.nianxinxz.com/share/ceshi/";
const NIANXIN_MCP_LEVELS = { "128k": "standard", "320k": "exhigh", flac: "lossless", flac24bit: "jymaster" };
const MIGU_SEARCH_API = "https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do";
const MIGU_LISTEN_API = "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0";
const QISHUI_QS_SEARCH_API = "https://yy.kxwa.top/lx/api/qs.php";
const QISHUI_QS_HOSTS = ["yy.kxwa.top", "zrcdy.dpdns.org"];
const QISHUI_QS_QUALITY = { "128k": "higher", "320k": "highest", flac: "highest", flac24bit: "highest" };
const KUWOSTREAM_API = "http://175.27.166.236:8928/kwstream";
const KUWOSTREAM_LEVELS = {
  flac24bit: ["master", "atmos_plus", "atmos"],
  flac: ["atmos", "atmos_plus", "master"],
  "320k": ["atmos", "atmos_plus", "master"],
  "128k": ["atmos", "atmos_plus", "master"],
};

const HELLOWORLD_KW_BR = { "128k": "128kmp3", "320k": "320kmp3", flac: "2000kflac", flac24bit: "4000kflac" };
const { wrapExecute } = require("./19-dispatch.js");
const { getUrlWithFallback } = require("./22-chain.js");
const { ERROR_CODES } = require("./02-error-codes.js");
const { HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES } = require("./07-net.js");
const { getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch } = require("./09-match.js");
const { HELLOWORLD_KW_CONVERT_API, IKUN_API, JUHE_API, XINGHAI_BACKEND_APIS } = require("./10-vendors.js");
const { USER_CONFIG, cfg } = require("./02-config.js");
const { createTemplateVipSource } = require("./16-chain-misc.js");
const { suyinGetUrl, suyinKuwoGetUrl } = require("./13-chain-helpers.js");
const { kuwoOfficialGetUrl } = require("./24-kuwo-official.js");
const { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require("./11-provider-meta.js");
const { dep } = require("./06-binding.js");



function provider(id, name, fn, maxQuality, opts = {}) {
  const platforms = opts.platforms || ["kw", "wy", "tx", "mg", "kg"];
  const lifecycle = opts.lifecycle || PROVIDER_LIFECYCLE.ACTIVE;
  return {
    id,
    name,
    fn,
    maxQuality,
    qualitys: providerQualitys(maxQuality),
    platforms,
    anchors: opts.anchors || ["songmid", "id"],
    chain: lifecycle === PROVIDER_LIFECYCLE.ACTIVE ? Object.freeze(Object.assign({}, opts.chain || {})) : Object.freeze({}),
    upstreamGroup: opts.upstreamGroup || id,
    auth: opts.auth || PROVIDER_AUTH.NONE,
    lifecycle,
    reviewAt: opts.reviewAt || null,
    // R83（K43）：按源滚动复核窗口（天）。未声明则回落契约层默认 14 天。
    reviewEveryDays: opts.reviewEveryDays || null,
    batch: opts.batch || 1,
    verified: !!opts.verified,
    coldStart: !!opts.coldStart,
    minQuality: opts.minQuality || null,
    // 2026-11-21：同一源在不同平台的真实上限可以不同（ikun 实测 kw 到 flac、
    // wy 只到 mp3）。maxQuality 保留全局声明供契约校验与上报，按平台的过滤
    // 走 chain 层，否则「请求 flac 时把 wy 通道也选进候选」是虚的。
    maxQualityByPlatform: opts.maxQualityByPlatform || null,
    // v9.1.6（K31）：该源只按 id 中转、上游不校验 id 有效性时，必须要求交付音频自带身份标签。
    identityStrict: opts.identityStrict === true,
    note: opts.note || "",
  };
}

async function wyOuterGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "wy") throw new Error(`${ERROR_CODES.PARAM_ERROR}: 网易云官方仅支持wy平台`);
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
  return res.url || url;
}

async function xinghaiBackendGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "kw") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 星海后端主域仅接入kw(wy签名URL本机403疑绑定后端出口IP，需家庭宽带自验后再开)`);
  }
  // v1.0 (E10)：后端实测支持 128k/320k/flac 三档（flac24bit 亦返回 flac 同链，故 maxQuality 记为 flac），不再限制 128k
  const selectedQuality = String(quality || "128k").toLowerCase();
  // v8.11.4（F-01，云端真测暴露）：旧实现 `?? "1"` 在没有 id 时兜底成 1 号歌，
  // 而该源只按 mid 出链、name/singer 不参与校验 → 必交付别人的音频（片段兜底还会把它
  // 标成「试听版」，用户点一首不存在的歌会听到别人的 5 秒）。缺 id 必须明确报错，不得猜。
  const id = songId ?? getHashOrMid(songInfo) ?? null;
  if (!id) {
    const idErr = new Error(`${ERROR_CODES.PARAM_ERROR}: 星海后端缺少 songmid/id，无法定位歌曲`);
    idErr.code = ERROR_CODES.PARAM_ERROR;
    throw idErr;
  }
  const params = {
    source: "kw",
    name: songInfo?.name || '',
    singer: songInfo?.singer || '',
    songmid: id,
    interval: songInfo?.interval || songInfo?.duration || '',
    albumName: songInfo?.albumName || songInfo?.album || '',
    quality: selectedQuality
  };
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
  if (Number(body.code) !== 200 || !body.url) throw new Error(body.msg ? `${ERROR_CODES.NOT_FOUND}: ${body.msg}` : `${ERROR_CODES.NOT_FOUND}: 星海后端无可用链接`);
  // v1.0 (D2 模式)：实测 https 同路径 206 可播，http→https 升级，避免明文播放受限
  return String(body.url).replace(/^http:\/\//i, "https://");
}

async function helloworldKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "kw") throw new Error(`${ERROR_CODES.PARAM_ERROR}: helloworld仅支持kw平台`);
  const id = songInfo?.rid || songInfo?.songmid || songInfo?.id || songId;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: helloworld缺少kw rid`);
  // v8.11：移除源内部缓存。旧实现在这里 6 小时直接返回裸 URL 且完全不校验——
  // 实测该源是酷我 VIP 歌「5 秒试听」的主要来源，内层缓存会把片段锁死 6 小时，
  // 即便外层判据已修好，重试也拿不到新链接。统一由 getUrlWithFallback 的单层缓存 + 命中校验管理。
  const q = String(quality || "128k").toLowerCase();
  const br = HELLOWORLD_KW_BR[q] || "2000kflac";
  // 通道①：酷我官方 convert_url_with_sign（rid 签名直链）
  const convertUrl = `${HELLOWORLD_KW_CONVERT_API}?f=web&user=0&source=kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid=${encodeURIComponent(String(id))}&br=${br}`;
  let lastError = null;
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
  } catch (e) { lastError = e; }
  // 通道②：haitangw v1 resolve-url 备用（通道①网络失败/结构异常时兜底）
  try {
    const res2 = await httpRequestWithRetry(HELLOWORLD_HTW_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent() },
      body: JSON.stringify({
        source: "kw",
        songmid: String(id),
        quality: q === "128k" ? "standard" : (q === "320k" ? "high" : "lossless")
      }),
      timeout: TIMEOUT_CONFIG.parse,
      cancelToken
    });
    const d2 = res2?.body;
    if (d2 && typeof d2 === "object" && (Number(d2.code) === 0 || Number(d2.code) === 200) && typeof d2.url === "string" && d2.url.length > 0 && HTTP_URL_REGEX.test(d2.url)) {
      const httpsUrl2 = assertDeliverableUrl(upgradeToHttps(d2.url), "helloworld htw");
      if (!await isAudioPlayable(httpsUrl2, 2500, cancelToken)) {
        const helloworldHtwErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: helloworld htw签名URL不可播(CDN 410)`);
        helloworldHtwErr.code = ERROR_CODES.LINK_EXPIRED; // v8.10.4：同上，必须设 code
        throw helloworldHtwErr;
      }
      // v8.11：通道②同款预筛（默认关闭，理由同通道①：主判据在 wrapExecute 的字节校验）
      if (cfg("previewUrlPreFilter", false) && isPreviewFragmentUrl(httpsUrl2)) {
        throw new Error(`${ERROR_CODES.NOT_FOUND}: helloworld htw返回试听片段(非完整版)，跳过`);
      }
      return httpsUrl2;
    }
    if (!lastError) lastError = new Error(`${ERROR_CODES.NOT_FOUND}: helloworld htw未返回有效链接`);
  } catch (e) { if (!lastError) lastError = e; }
  throw lastError || new Error(`${ERROR_CODES.NOT_FOUND}: helloworld失败`);
}

const changqingGetUrl = createTemplateVipSource(CHANGQING_KW_URL_TEMPLATE, /kw\.php/, "长青");

async function huibqGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (!HUIBQ_API || !HUIBQ_REQUEST_KEY) throw new Error(`${ERROR_CODES.CONFIG_ERROR}: Huibq未配置`);
  const songIdVal = songInfo?.hash ?? songInfo?.songmid ?? songId;
  if (!songIdVal) throw new Error(`${ERROR_CODES.PARAM_ERROR}: Huibq缺少ID`);
  const selectedQuality = String(quality || "128k").toLowerCase(); // v1.0 (D10)：链级已过滤，直接音质
  const url = `${HUIBQ_API}/url/${platform}/${encodeURIComponent(songIdVal)}/${encodeURIComponent(selectedQuality)}`;
  const res = await httpRequestWithRetry(url, {
    method: "GET",
    headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent(), "X-Request-Key": HUIBQ_REQUEST_KEY },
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

async function qingliangTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "tx") throw new Error(`${ERROR_CODES.PARAM_ERROR}: 晴亮只注册了 tx`);
  const qqId = dep('getQQSongId')(songInfo);
  const mid = (qqId && qqId.type === "mid" ? qqId.value : null) || songInfo?.songmid || songInfo?.id || songId || "";
  // 该线路只按 mid 出链，歌名不参与校验——缺 mid 必须报错，绝不兜底成"1 号歌"（v8.11.4 F-01 同型坑）
  if (!mid || typeof mid !== "string" || !mid.trim()) {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 晴亮tx缺 songmid`);
  }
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
        const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 晴亮tx只给试听片段`);
        err.code = ERROR_CODES.PREVIEW_FRAGMENT;
        err.evidence = "medium";
        err.fragmentUrl = u;
        err.fragmentQuality = "128k";
        throw err;
      }
      return u;
    }
    // v9.8：主线路 HTTP 200 但 code!=="1" 或未给直链时，旧实现 try 正常结束返回 undefined，
    // 永远进不了 catch 切备用（晴亮主域 401 NEED_PASS 时整源直接失败）。显式抛错走备用线路。
    throw new Error(`${ERROR_CODES.NOT_FOUND}: 晴亮主线路未返回有效直链(code=${code || "?"})`);
  } catch (primaryErr) {
    // R87：主线路（qq-lzm）已实测 401 NEED_PASS，不再让整条源直接失败——切上游 v2.1.0 的 qq-dedicated 线路。
    // 只有「线路不可用」类失败才切备用。以下三类必须原样上抛，换成备用会改变语义：
    //   ①取消/超时（AbortError / CANCELED）——用户主动放弃，不是线路故障；
    //   ②PREVIEW_FRAGMENT——主线路**成功返回了链**但只有试听片段，交上层按片段策略处理（R87 前 A3d 在此回归过）；
    //   ③PARAM_ERROR——请求参数本身不合法，换线路也一样失败，徒增一次外呼。
    if (primaryErr && (primaryErr.name === 'AbortError'
      || primaryErr.code === ERROR_CODES.CANCELED
      || primaryErr.code === ERROR_CODES.PREVIEW_FRAGMENT
      || primaryErr.code === ERROR_CODES.PARAM_ERROR)) throw primaryErr;
    try {
      return await qingliangTxBackupGetUrl(mid.trim(), cancelToken);
    } catch (backupErr) {
      const err = new Error(`${ERROR_CODES.NOT_FOUND}: 晴亮tx主线路失败(${primaryErr && primaryErr.message ? primaryErr.message : primaryErr})，备线路亦失败(${backupErr && backupErr.message ? backupErr.message : backupErr})`);
      err.code = ERROR_CODES.NOT_FOUND;
      err.detail = [primaryErr, backupErr];
      throw err;
    }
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
    const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 晴亮备线路只给试听片段`);
    err.code = ERROR_CODES.PREVIEW_FRAGMENT;
    err.evidence = "medium";
    err.fragmentUrl = u;
    err.fragmentQuality = "320k";
    throw err;
  }
  return u;
}


async function luoyueTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "tx") throw new Error(`${ERROR_CODES.PARAM_ERROR}: 落月只注册了 tx`);
  const qqId = dep('getQQSongId')(songInfo);
  const mid = (qqId && qqId.type === "mid" ? qqId.value : null) || songInfo?.songmid || songInfo?.id || songId || "";
  // 该线路只按 mid 出链，歌名不参与校验——缺 mid 必须报错，绝不兜底（v8.11.4 F-01 同型坑）
  if (!mid || typeof mid !== "string" || !mid.trim()) {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 落月tx缺 songmid`);
  }
  const selectedQuality = String(quality || "128k").toLowerCase();
  const q = LUOYUE_TX_QUALITY[selectedQuality];
  // 上游按数字档位取链（6=128k / 8=320k / 10=flac）。未知档位明确报错，不得回落到别的档，
  // 否则「请求 flac 拿到 128k」会被能力层记成 flac 成功。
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
  if (!d || Number(d.code) !== 0) throw new Error(`${ERROR_CODES.NOT_FOUND}: 落月tx ${(d && (d.message || d.msg)) || "响应异常"}`);
  const url = d.data && typeof d.data.url === "string" ? d.data.url : "";
  if (!url || !HTTP_URL_REGEX.test(url)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: 落月tx 未返回可用直链`);
  const u = upgradeToHttps(url);
  if (isPreviewFragmentUrl(u)) {
    const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: 落月tx只给试听片段`);
    err.code = ERROR_CODES.PREVIEW_FRAGMENT;
    err.evidence = "medium";
    err.fragmentUrl = u;
    err.fragmentQuality = selectedQuality;
    throw err;
  }
  return u;
}

async function audiusGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "au") throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius 只注册 au 平台`);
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
  if (platform !== "kw" && platform !== "wy") throw new Error(`${ERROR_CODES.PARAM_ERROR}: ikun仅支持kw/wy平台`);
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





function assertDeliverableUrl(url, sourceName) {
  const u = typeof url === "string" ? url.trim() : "";
  if (!HTTP_URL_REGEX.test(u)) {
    const err = new Error(`${ERROR_CODES.PARAM_ERROR}: ${sourceName}返回非法URL(非http/https)`);
    err.code = ERROR_CODES.PARAM_ERROR;
    throw err;
  }
  return u;
}

async function isAudioPlayable(audioUrl, timeoutMs = 3000, cancelToken = null) {
  if (!audioUrl || typeof audioUrl !== "string" || !HTTP_URL_REGEX.test(audioUrl)) return false;
  try {
    const res = await httpRequest(audioUrl, {
      method: "GET",
      headers: { "User-Agent": getMobileUserAgent(), "Range": "bytes=0-1023" },
      timeout: timeoutMs,
      follow_max: 5,
      cancelToken
    });
    const ct = String(res.headers?.["content-type"] || "");
    // v8.16.2（R-12⑦）：旧实现 206 一律放行——Range 请求几乎都是 206，于是 content-type
    // 是 text/html / application/json 的「假音频」也被判可播。这里 206/200 同口径：
    // 有 content-type 就必须像音频；缺失时仍放行（不少 CDN 不返回该头，保持原宽容度）。
    const looksAudio = /audio|octet|mpeg|mp3|flac|ogg|aac|mp4|m4a/i.test(ct);
    const looksText = /text\/|json|html/i.test(ct);
    // v9.1：200 与 206 口径对齐。此前两处不对称会**误杀**正常源（不是漏判，是错判）：
    //   ① 206 缺 content-type 放行，200 缺头却判死 —— 忽略 Range 头、直接回 200 的 CDN 被封成死链；
    //   ② 200 分支的音频正则不含 mp4|m4a —— `audio/mp4` 的 m4a 直链被判死。
    // 误杀的代价：上层把 false 翻成 LINK_EXPIRED 进 byQuality.linkExpired，累计 3 次压制该源该档 6 小时。
    // 主判据仍是 08-media.js 的 sniffAudioBytes（读真实字节判魔数），这里只是预筛，口径必须一致。
    if (res.statusCode === 206) {
      if (!ct) return true;                    // 缺头仍放行（部分 CDN 不给 content-type）
      if (looksAudio) return true;
      throw notAudioError(ct);                 // 206 + text/html / json：内容不是音频，不是死链
    }
    if (res.statusCode === 200) {
      if (!ct) return true;                    // ① 与 206 统一：缺头不再判死
      if (looksAudio) return true;             // ② 放行 audio/mp4 / video/mp4 等 m4a 常见类型
      if (looksText) throw notAudioError(ct);  // 200 + 文本类：内容不是音频
      return false;                            // 其余未知类型：保守判不可播（与旧 200 行为一致）
    }
    return false;
  } catch (e) {
    // v8.10.4：网络类异常 ≠ 死链。旧实现一律 return false，调用方据此抛 LINK_EXPIRED，
    // 该码不进 failureCount 但会计入 byQuality.linkExpired，命中档位短路判据
    // (fail+linkExpired)>=3 后把该源该音质档压制 6 小时——而按网络类处理只需 180s 冷却 + 半开探针自愈。
    // 故此处改为抛出原错误码（NETWORK_TIMEOUT / NETWORK_ERROR / SERVER_ERROR / RATE_LIMIT），
    // 仅当确实是 LINK_EXPIRED（410）时才仍返回 false 交给调用方判死链。
    const code = (e && e.code) ? e.code : ERROR_CODES.NETWORK_ERROR;
    if (code === ERROR_CODES.LINK_EXPIRED) return false;
    const err = new Error(`${code}: 可播性校验未完成(${(e && e.message) || "unknown"})`);
    err.code = code;
    throw err;
  }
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



function notAudioError(ct) {
  const err = new Error(`${ERROR_CODES.NOT_AUDIO}: 交付内容不是音频(content-type=${String(ct).slice(0, 64)})`);
  err.code = ERROR_CODES.NOT_AUDIO;
  return err;
}

const HUIBQ_FAIL_MSG_REGEX = /无法获取|获取失败|失败|错误|不存在|无效|error/i;

// v9.9：念心 MCP（mcp.nianxinxz.com）—— wy/tx/kg 三平台直链（302 跳转），按档位 level 出链；
// wy 全四档（standard/exhigh/lossless/jymaster），tx 只用 standard/exhigh/lossless（lossless 实测 24bit），
// kg 必须用 songInfo.hash（App 的 128k 基础 FileHash），不能用 meta._types 里的特定档 hash（会出片段/错档）。
async function nianxinMcpGetUrl(platform, songId, quality, songInfo) {
  if (platform !== "wy" && platform !== "tx" && platform !== "kg") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP仅支持wy/tx/kg`);
  }
  const info = songInfo || {};
  const q = String(quality || "128k").toLowerCase();
  let level = NIANXIN_MCP_LEVELS[q] || "standard";
  if (platform === "tx" && q === "flac24bit") level = "lossless";
  let id = "";
  if (platform === "wy") {
    id = info.songmid || info.id || info.songId || info.hash || songId || "";
  } else if (platform === "tx") {
    let qq = null;
    try { qq = dep("getQQSongId")(info); } catch (e) { qq = null; }
    id = (qq && qq.type === "mid" ? qq.value : "") || info.songmid || info.id || info.hash || songId || "";
  } else {
    id = info.hash || info.songmid || info.id || songId || "";
  }
  if (id === undefined || id === null || String(id).trim() === "") {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 念心MCP缺少歌曲ID`);
  }
  return `${NIANXIN_MCP_BASE}${platform}.php?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
}

// v9.9：咪咕官方 PC listen v1.0 —— mg 平台原生源。
// 搜索补 copyrightId/contentId，取 PQ 基础链后按请求档位替换路径：
// 320k → 标清高清/MP3_320_16_Stero（mp3）；flac → 歌曲下载/flac（.flac）；
// flac24bit → 歌曲下载/flac_24bit（.flac）。PQ/ZQ 资源不存在的歌由外层验真/降档处理。
async function miguSearchSong(name, singer, wantSec, cancelToken = null) {
  if (!name) return null;
  const searchSwitch = encodeURIComponent(JSON.stringify({ song: 1 }));
  const url = `${MIGU_SEARCH_API}?text=${encodeURIComponent(String(name))}&pageNo=1&pageSize=12&searchSwitch=${searchSwitch}`;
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
  }) || matched[0];
  return {
    contentId: String(hit.contentId || hit.id || "").trim(),
    copyrightId: String(hit.copyrightId || "").trim(),
  };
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
  if (platform !== "mg") throw new Error(`${ERROR_CODES.PARAM_ERROR}: 咪咕官方仅支持mg平台`);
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
    const u = globalThis.lx && globalThis.lx.utils && globalThis.lx.utils.buffer;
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

async function qishuiFallbackGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (!platform || !["kw", "wy", "tx", "mg", "kg"].includes(platform)) {
    throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底不支持该平台`);
  }
  const info = songInfo || {};
  const name = String(info.name || "").trim();
  const singer = String(info.singer || "").trim();
  if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: 汽水兜底缺少歌名`);
  const q = String(quality || "128k").toLowerCase();
  const qsQuality = QISHUI_QS_QUALITY[q] || "highest";
  const wantName = qsNormText(name);
  const wantSinger = qsNormText(singer);
  const wantSec = normalizeDurationSec(info.duration ?? info.interval);
  let lastErr = null;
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
      if (!matched.length) throw new Error("汽水搜索未命中同名歌手匹配");
      const hit = matched.find((it) => {
        const sec = Number(it.duration) / 1000;
        return !wantSec || !sec || Math.abs(sec - wantSec) <= 30;
      }) || matched[0];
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
    }
  }
  throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: 汽水兜底不可用`);
}

// v9.9：酷我 kwstream（175.27.166.236:8928）—— 仅 master / atmos_plus / atmos 三档，
// 不支持 128k/320k/flac。按请求档位依次用 1 字节 Range 试探可用 level，命中 206 才返回直链；
// 由于它只出 FLAC，在 128k/320k 请求中只作 kw 链尾兜底（外层验真会按实际容器回填 flac/flac24bit）。
async function kuwoStreamGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  if (platform !== "kw") throw new Error(`${ERROR_CODES.PARAM_ERROR}: 酷我高音质仅支持kw平台`);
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

const SOURCE_HANDLERS = {
  // ---- 上链源：17 个（其中 suyin163/huibq/ikun/juheTx 默认暂停但保留登记与链位次） ----
  suyinKuwo: provider("suyinKuwo", "溯音酷我", (platform, songId, quality, songInfo, cancelToken) => suyinKuwoGetUrl(songInfo, quality, cancelToken), "flac", {
    platforms: ["kw", "wy", "tx", "mg", "kg"],
    // v9.1.6（K30，B 方案）：这个源**完全按歌名+歌手搜索**（实现签名只有 songInfo，不读 songId），
    // 原来那句 anchors: ["rid","songmid","id"] 是错的——字段没人读，错声明就一直没被发现。
    // 声明为空 = 不依赖任何 id 键，链构建阶段不会因为「没 id」把它剔掉。
    anchors: [],
    chain: { kw: 1, wy: 6, tx: 1, mg: 2, kg: 2 },
    upstreamGroup: "oiapi-kuwo",
    verified: true,
    note: "五平台兜底；v9.8（2026-12-17）：按 data.types 动态选 1-based br（128k/320k/flac），时长回填 data.time；旧固定映射 128k=9 已修",
  }),
  wyOuter: provider("wyOuter", "网易云官方", wyOuterGetUrl, "128k", {
    platforms: ["wy"], anchors: ["songmid", "id"], chain: { wy: 4 }, upstreamGroup: "wy-official",
    note: "官方 outer 直连，默认只做 128k",
  }),
  kuwoOfficial: provider("kuwoOfficial", "酷我官方直连", kuwoOfficialGetUrl, "128k", {
    platforms: ["kw"],
    // v9.1.6（K30）：酷我官方是**按歌名搜索**（kuwoOfficialSearch + 歌名精确/包含/歌手时长辅助），
    // 不读任何 id 键。原声明写好听的 rid/songmid/id，但字段没人读，错了好几年没暴露。
    anchors: [],
    chain: { kw: 5 }, upstreamGroup: "kuwo-official",
  }),
  suyin163: provider("suyin163", "溯音163", (platform, songId, quality, songInfo, cancelToken) => suyinGetUrl("wy", songId, quality, songInfo, cancelToken), "128k", {
    platforms: ["wy"], anchors: ["songmid", "id"], chain: { wy: 3 }, upstreamGroup: "oiapi-163",
    note: "2026-12-17 复核：热门/VIP 歌仅返回 30s 试听片段且 CDN 403 反盗链（oiapi 163 接口当前形态无法保证整曲），默认暂停；保留登记与链位次，上游恢复后把 SOURCE_TOGGLES.suyin163 改回 true",
  }),
  xinghaiBackend: provider("xinghaiBackend", "星海后端", xinghaiBackendGetUrl, "flac", {
    platforms: ["kw"], anchors: ["hash", "songmid", "id"], chain: { kw: 2 }, upstreamGroup: "xinghai-backend",
    // v9.1.6（K31）：实测它对**任意 mid** 都返回可播音频（mid=999999999 落地 181KB 裸 mp3 帧、
    // 无任何 ID3；真曲目 228908 才有 TIT2/TPE1）。它自己无法证明交付的是这首歌，故要求身份标签。
    identityStrict: true,
  }),
  helloworldKw: provider("helloworldKw", "helloworld(kw)", helloworldKwGetUrl, "flac", {
    platforms: ["kw"], anchors: ["rid", "songmid", "id"], chain: { kw: 4 }, upstreamGroup: "kuwo-convert",
    note: "kw 128k/320k/flac；部分 VIP 歌可能只给片段，验真闸门兜底",
  }),
  changqingVip: provider("changqingVip", "长青kw", changqingGetUrl, "flac", {
    platforms: ["kw"], anchors: ["rid", "songmid", "songId", "hash", "id"], chain: { kw: 6 }, upstreamGroup: "changqing-kw",
    reviewAt: "2026-12-17", reviewEveryDays: 30,
    note: "2026-12-17 实测：按请求档映射 level=standard/higher/lossless，302 分别落 M500 mp3(128k)/M800 mp3(320k)/F000 flac；旧实现写死 standard 导致高档请求退 128k",
  }),
  huibq: provider("huibq", "Huibq", huibqGetUrl, "320k", {
    platforms: ["kw", "wy"], anchors: ["hash", "songmid", "id"], chain: { kw: 8, wy: 8 }, upstreamGroup: "huibq",
    coldStart: true,
    note: "onrender；**2026-11-16 起服务被 owner 主动暂停**（503 「This service has been suspended by its owner.」，根路径同样 503，0.8s 即返回）；11-04~11-15 连续 12 天 200 曾完全可用，冷启动只解释 11-01~11-03 的连接超时",
  }),
  luoyueTx: provider("luoyueTx", "落月(tx)", luoyueTxGetUrl, "flac", {
    platforms: ["tx"], anchors: ["songmid", "id"], chain: { tx: 3 }, upstreamGroup: "vkeys-luoyue",
    reviewAt: "2026-12-17",
    reviewEveryDays: 60,
    note: "R79（2026-11-23 实测）：`api.vkeys.cn` 落月线路，128k 4.31MB / 320k 10.79MB / flac 55.39MB（真 `fLaC`），三档均为 QQ 官方 CDN `ws.stream.qqmusic.qq.com`（M500/M800/F000 前缀）。只接 v3 `song/link`——同站 `/v2/music/tencent/geturl` 只给 960KB 试听片段。2026-12-17 复核：song/link 200 code:0 128kbps 正常",
  }),
  audius: provider("audius", "Audius", audiusGetUrl, "320k", {
    platforms: ["au"], anchors: ["songmid", "id"], chain: { au: 1 }, upstreamGroup: "audius",
    reviewAt: "2026-12-17",
    reviewEveryDays: 30,
    note: "R80（2026-11-23 实测）：国外开源曲库，免 key。`/v1/tracks/{id}` 200 + `is_streamable` 判定（false 的曲 /stream 实测 404）；`/stream` 302 → `creatornode.audius.co`，跟随得 `206 audio/mpeg` 8.49MB `ID3v2.4`。2026-12-17 复核 /tracks/{id} 与 /stream 正常。中文歌能搜到但多为翻唱/不可流式；au 为独立平台维度，不参与 tx/wy/kw 跨平台兜底",
  }),
  juheTx: provider("juheTx", "Juhe聚合(tx)", juheGetUrl, "320k", {
    platforms: ["tx"], anchors: ["songmid", "id"], chain: { tx: 4 }, upstreamGroup: "juhe",
    reviewAt: "2026-11-23", reviewEveryDays: 60, note: "2026-11-11 恢复；7 天复核，降为 tx 第三源。2026-11-21：flac 档实测实返 audio/mpeg，能力声明由 flac 下调为 320k。R78（11-23 真实复核）：上游全域 HTTP 429（根路径同样 429，CF 层限流/维护页），tx 与 kw 均不可用",
  }),
  qingliangTx: provider("qingliangTx", "晴亮(tx)", qingliangTxGetUrl, "320k", {
    platforms: ["tx"], anchors: ["songmid", "id"], chain: { tx: 2 }, upstreamGroup: "qingliang-tx",
    reviewAt: "2026-12-17", reviewEveryDays: 60, note: "2026-11-15 实测 5/5 全曲 320k。2026-12-17 复核：主域 music.lzmhhh.com 返回 401 NEED_PASS，备用 xunhuisi.store 200 code:200 可解析；v9.8 修主线路 200 无有效直链时不切备用的缺陷",
  }),
  ikun: provider("ikun", "ikun", ikunGetUrl, "flac", {
    platforms: ["kw", "wy"], anchors: ["hash", "songmid", "id"], chain: { kw: 7, wy: 5 }, upstreamGroup: "ikun",
    auth: PROVIDER_AUTH.OPTIONAL,
    // 2026-11-21 实测：kw 到 flac、wy 只到 mp3（320k 档返 audio/mpeg）。
    maxQualityByPlatform: { wy: "320k" },
    note: "公益版免卡密；卡密可选",
  }),
  nianxinMcp: provider("nianxinMcp", "念心MCP", nianxinMcpGetUrl, "flac24bit", {
    platforms: ["wy", "tx", "kg"], anchors: ["hash", "songmid", "id"], chain: { wy: 2, tx: 5, kg: 1 },
    upstreamGroup: "nianxin-mcp", reviewAt: "2026-12-18", reviewEveryDays: 30,
    note: "v9.9（2026-12-18 实测）：mcp.nianxinxz.com 免 key 直链（302）；wy 128k/320k/flac/flac24bit(jymaster 96k/24bit)，tx 128k/320k/flac(44.1k/24bit)，kg 用 songInfo.hash 可出 16/24bit 整曲；mg.php 空 body 不接入，kw lossless 仅片段不接入",
  }),
  miguOfficial: provider("miguOfficial", "咪咕官方", miguOfficialGetUrl, "flac24bit", {
    platforms: ["mg"], anchors: ["songmid", "copyrightId", "id"], chain: { mg: 1 },
    upstreamGroup: "migu-official", reviewAt: "2026-12-18", reviewEveryDays: 30,
    note: "v9.9（2026-12-18 实测）：PC listen v1.0（Channel 014X031）取 PQ 后路径替换 HQ/SQ/ZQ24；海阔天空/起风了/晴天Live 四档 206；VIP 受限曲无 url；搜索用 content/search_all.do 补 copyrightId",
  }),
  qishuiFallback: provider("qishuiFallback", "汽水兜底", qishuiFallbackGetUrl, "320k", {
    platforms: ["kw", "wy", "tx", "mg", "kg"], anchors: [], chain: { kw: 10, wy: 9, tx: 6, mg: 3, kg: 3 },
    upstreamGroup: "xinghai-qs", reviewAt: "2026-12-18", reviewEveryDays: 30,
    note: "v9.9（2026-12-18 实测）：星海后端 qs.php 搜索 + /lx/api/?source=qs 取链（X-Token/X-Client），按歌名+歌手匹配，320k highest 实测 AAC ~260kbps；五平台链尾最后兜底，不改 App 平台枚举；汽水官方直连仍只有 30s 预览",
  }),
  kuwoStream: provider("kuwoStream", "酷我高音质", kuwoStreamGetUrl, "flac24bit", {
    platforms: ["kw"], anchors: ["rid", "songmid", "id"], chain: { kw: 9 },
    upstreamGroup: "kwstream", reviewAt: "2026-12-18", reviewEveryDays: 30,
    note: "v9.9（2026-12-18 实测）：kwstream 仅 master/atmos_plus/atmos（128/320/flac 参数 400）；master 192kHz/24bit FLAC、atmos 44.1/16 2ch、atmos_plus 6ch；逐档 Range 206 探测，按请求档位选候选",
  }),
  // ---- 观察源：2 个（probation，只探测、不进链） ----
  suyinQQ: provider("suyinQQ", "溯音QQ", (platform, songId, quality, songInfo, cancelToken) => suyinGetUrl("tx", songId, quality, songInfo, cancelToken), "flac", {
    platforms: ["tx"], anchors: ["songmid", "id"], lifecycle: PROVIDER_LIFECYCLE.PROBATION,
    upstreamGroup: "oiapi-qq", reviewAt: "2026-11-23", reviewEveryDays: 90, note: "2026-11-11 实测 HTTP 403。R78（11-23 真实复核）：接口已下线，404 code -13001「接口不存在或已下线」（oiapi 的 QQ_Music 路由已移除）",
  }),
  suyinMigu: provider("suyinMigu", "溯音咪咕", (platform, songId, quality, songInfo, cancelToken) => suyinGetUrl("mg", songId, quality, songInfo, cancelToken), "flac", {
    platforms: ["mg"],
    // v9.1.6（K30）：溯音咪咕同样按歌名搜索（SUYIN_MIGU_API 传 gm=关键词），不读 copyrightId。
    anchors: [],
    lifecycle: PROVIDER_LIFECYCLE.PROBATION,
    upstreamGroup: "xcvts-migu", reviewAt: "2026-12-17", reviewEveryDays: 90, note: "2026-11-11 实测上游 502。2026-12-17 复核：HTTP 200 但 body code:502「咪咕搜索接口均不可用（服务器 IP 可能被咪咕限制）」；mg 当前仅靠 suyinKuwo 按歌名跨源兜底，观察源保持关闭",
    verified: true,
  }),
};

module.exports = {
  SOURCE_HANDLERS,
  provider,
  wyOuterGetUrl,
  xinghaiBackendGetUrl,
  helloworldKwGetUrl,
  changqingGetUrl,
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
  KUWOSTREAM_API,
  HELLOWORLD_HTW_API,
  CHANGQING_KW_URL_TEMPLATE,
  HUIBQ_API,
  HUIBQ_REQUEST_KEY,
  resolveColdStartTimeout,
  isHuibqFailMsg,
  QINGLIANG_TX_URL,
  QINGLIANG_TX_TIMEOUT_MS,
  trialMarkOf,
  PROVIDER_QUALITY_ORDER,
  notAudioError,
  HUIBQ_FAIL_MSG_REGEX,
};
