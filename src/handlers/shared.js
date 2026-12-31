// 音源 handlers 共享常量/适配助手（从 25-handlers 抽出的跨 provider 公共层）。
const { USER_CONFIG, wrapExecute, getUrlWithFallback, ERROR_CODES, HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES, assertDeliverableUrl, isAudioPlayable, notAudioError, getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch, HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, IKUN_API, JUHE_API, XINGHAI_BACKEND_APIS, cfg, createTemplateVipSource, suyinGetUrl, suyinKuwoGetUrl, kuwoOfficialGetUrl, PROVIDER_AUTH, PROVIDER_LIFECYCLE, getQQSongId } = require("./runtime.js");

const PROVIDER_QUALITY_ORDER = ["128k", "320k", "flac", "flac24bit"];

const CHANGQING_KW_URL_TEMPLATE = "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}";

// v10.17.0（fish_music v1.10.5 吸收）：海阔天空 haitang 同域 kg 备援，主备两主机同路径、同参数。
// level 实测映射：standard=128k MP3 / exhigh=320k MP3 / lossless=FLAC；响应 data.hash 可校验回源曲目。
const CHANGQING_KG_URLS = [
  "https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}",
  "https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level={level}"
];
const CHANGQING_KG_LEVEL = { "128k": "standard", "320k": "exhigh", flac: "lossless" };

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

// v10.17.0（杰翔 v2.5.0 吸收）：咪咕官方 H5 listen-url v2.4，响应为 0xAB 0xCD 0x01 开头的加密二进制，
// 按固定密钥做字节级回滚解密后取 data.url；实测返回的是 PQ/128k 链路，只做 128k 取链兜底。
const MIGU_H5_LISTEN_API = "https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4";
const MIGU_H5_SECURE_KEY = "Jk8qzuePiJ1qE3mDYhLQ3T73DtDoAhLP";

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

function resolveWyExtraSongId(songId, songInfo, label) {
  const info = songInfo || {};
  const vals = [info.songmid, info.id, info.songId, info.rid, info.hash, songId];
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}缺少wy songmid/id`);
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

function resolveKwSongRid(songId, songInfo, label) {
  const info = songInfo || {};
  const vals = [info.rid, info.songmid, info.id, info.songId, songId];
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim().replace(/^MUSIC_/i, "");
  }
  throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}缺少kw rid`);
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

function qsNormText(v) {
  return String(v || "")
    .replace(/[\s()\[\]（）【】·\-_.,!！，。、'"“”‘’~～:：;；/\\|]/g, "")
    .toLowerCase();
}

module.exports = { qsNormText, PROVIDER_QUALITY_ORDER, CHANGQING_KW_URL_TEMPLATE, CHANGQING_KG_URLS, CHANGQING_KG_LEVEL, XINGHAI_BACKEND_QUALITY, QINGLIANG_TX_TIMEOUT_MS, LUOYUE_TX_API, LUOYUE_TX_QUALITY, LUOYUE_TX_TIMEOUT_MS, AUDIUS_API, AUDIUS_APP_NAME, AUDIUS_TIMEOUT_MS, WY_OUTER_API, NIANXIN_MCP_BASE, NIANXIN_KW_BASE, NIANXIN_MCP_LEVELS, MIGU_SEARCH_API, MIGU_LISTEN_API, MIGU_H5_LISTEN_API, MIGU_H5_SECURE_KEY, QISHUI_QS_SEARCH_API, QISHUI_QS_HOSTS, QISHUI_QS_QUALITY, QISHUI_MOLAN_API, QISHUI_MOLAN_QUALITY, QISHUI_MOLAN_EXPECT, QISHUI_MOLAN_TIMEOUT_MS, QISHUI_MOLAN_UA, QISHUI_TRACK_V2_API, QISHUI_VEHICLE_API, QISHUI_OFFICIAL_TIMEOUT_MS, KUGOU_SEARCH_API, KUGOU_TRACKER_API, KUGOU_TIMEOUT_MS, KUGOU_QUALITY_FIELD, KUGOU_QUALITY_PRIV, QISHUI_OFFICIAL_UA, KUWOSTREAM_API, KUWOSTREAM_LEVELS, CXZJA_WY_API, CXZJA_WY_LEVEL, BILEIZHEN_WY_API, BILEIZHEN_WY_LEVEL, NANOROCKY_WY_API, NANOROCKY_WY_BR, BAIMUSIC_WY_API, BAIMUSIC_WY_QUALITY, YUNMGE_KW_API, YUNMGE_KW_LABEL, HELLOWORLD_KW_BR, assertProviderPlatform, previewFragmentError, resolveTxSongMid, suyinPlatformProvider, resolveWyExtraSongId, isWyCdnDirectUrl, resolveKwSongRid, providerQualitys, HUIBQ_API, resolveColdStartTimeout, isHuibqFailMsg, QINGLIANG_TX_URL, QINGLIANG_TX_BACKUP_URL, trialMarkOf, HUIBQ_FAIL_MSG_REGEX };
