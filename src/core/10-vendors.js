// ============================================================
// v10.19.0 业务层 · 10-vendors（外部接口常量 / 在途请求键）
// SF-12：退役源（gdWy/xinghaiBackup/lingchuan/juhe/huibq/ikun/suyinQQ/suyin163/suyinMigu）
// 的取链实现已从 bundle 移除，本文件只保留活跃源共用的常量与单飞键构造。
// ============================================================

// v9.1.6（K31）：从 1KB 提到 32KB。原因：ID3v2 标签（尤其带封面 APIC 的文件）前 1KB
// 常常只够读到标签头，读不到 TIT2/TPE1，而验真要靠这两个字段判断「是不是这首歌」。
// 代价是每次验真多下 ~31KB；音频本身是 MB 级，占比可忽略。
const VERIFY_RANGE_BYTES = 32767;

// R85（2026-12-10）：上游 v3.2.23 把 primary/middle/backup 统一为 yy.kxwa.top。
// 中间层 zrcdy.dpdns.org 仅保留 version/ip 引导（/lx/api/ 共享配额已耗尽），不作播放候选。
const XINGHAI_BACKEND_APIS = ["https://yy.kxwa.top/lx/api/"];
const XINGHAI_BACKEND_API = XINGHAI_BACKEND_APIS[0];

const KUWO_SEARCH_API = "https://search.kuwo.cn/r.s";

const KUWO_CONVERT_API = "https://antiserver.kuwo.cn/anti.s";

const CROSS_PLATFORM_NAMES = { tx: "QQ音乐", wy: "网易云音乐", kw: "酷我音乐" };

const HELLOWORLD_KW_CONVERT_API = "https://nmobi.kuwo.cn/mobi.s";
// v10.13.0：同厂官方第二主机（nmsublist），参数用新版 APK；实测 128k/320k/flac 整曲，规格与 nmobi 一致。
const HELLOWORLD_KW_CONVERT_FALLBACK_API = "https://nmsublist.kuwo.cn/mobi.s";

const REPORT_QUALITIES = {
  wy: ["128k", "320k", "flac", "flac24bit"],   // v9.9：念心 MCP jymaster 96k/24bit；outer=128k；suyinKuwo=flac兜底
  tx: ["128k", "320k", "flac", "flac24bit"],   // v9.9：念心 MCP lossless 实测 44.1k/24bit；suyinKuwo 跨源兜底
  kw: ["128k", "320k", "flac", "flac24bit"],   // v9.9：kwstream master 192k/24bit；kuwoOfficial/xinghaiBackend=128k；suyinKuwo=flac
  kg: ["128k", "320k", "flac", "flac24bit"],   // v9.9：念心 MCP 基础 hash 出 16/24bit 整曲；suyinKuwo 跨源兜底
  mg: ["128k", "320k", "flac", "flac24bit"],   // v9.9：咪咕官方 SQ/ZQ24；suyinKuwo 跨源兜底
  au: ["128k", "320k"]            // v9.8：Audius 只有 mp3 128k/320k
};

function kuwoUnescape(text) {
  return String(text || "")
    .replace(/&nbsp;/g, " ")
    .replace(/\\u([0-9a-fA-F]{4})/g, (m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .trim();
}

const INFLIGHT_URL_MAX = 200; // 兜底：异常情况下不让这个 Map 无界增长

function buildInflightKey(platform, songInfo, quality) {
  const m = (songInfo && typeof songInfo === "object") ? songInfo : {};
  const id = m.songmid || m.hash || m.musicId || m.copyrightId || m.id || "";
  return `${platform}|${quality}|${id}|${m.name || ""}|${m.singer || ""}|${m.duration || 0}`;
}

const sourceConfig = {};

const PLATFORM_NAMES = {
  wy: "网易云音乐", tx: "QQ音乐", kw: "酷我音乐", kg: "酷狗音乐", mg: "咪咕音乐", au: "Audius"
};

module.exports = {
  VERIFY_RANGE_BYTES,
  XINGHAI_BACKEND_API,
  XINGHAI_BACKEND_APIS,
  KUWO_SEARCH_API,
  KUWO_CONVERT_API,
  CROSS_PLATFORM_NAMES,
  HELLOWORLD_KW_CONVERT_API,
  HELLOWORLD_KW_CONVERT_FALLBACK_API,
  REPORT_QUALITIES,
  kuwoUnescape,
  INFLIGHT_URL_MAX,
  buildInflightKey,
  sourceConfig,
  PLATFORM_NAMES,
};
