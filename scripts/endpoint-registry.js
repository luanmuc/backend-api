#!/usr/bin/env node
/**
 * v8.10.5 端点登记表：探测巡检的**单一真相**。
 *
 * 背景：此前 probe.js 用正则从 lx-source.js 抽 URL，health-daily.js 另写一份手写映射表，
 * 两份清单必然漂移——v8.1 ikun 域名迁到 c.wwwweb.top 后，probe.js 在 v8.5 已移除旧端点，
 * 但 health-daily.js 仍挂着 api.ikunshare.com，导致日报连续多日对 ikun 报"全失败"假警报。
 *
 * 现约定：端点清单只在这里维护一份；probe.js 与 health-daily.js 都读它。
 * probe.js 保留源码正则抽取，仅作**漂移校验**：源码里出现但本表未登记的 URL 会打印告警，
 * 提醒登记（而不是悄悄漏检——历史上已两次因白名单漏关键词导致新源主通道脱离巡检）。
 *
 * kind 三档（决定 health-daily 的判定口径）：
 *   endpoint —— 裸 GET 即可判定存活（公开查询接口）
 *   payload  —— 端点 200 ≠ 源可用，需真实取链 + 直链 Range 校验（probe.js 内置 payloadFetch，失败记 PAYLOAD_DEAD）
 *   param    —— 裸探测缺参恒 4xx（真实调用需 query/body），**不参与判定**，只留原始记录供排查
 *
 * sources：对应 lx-source.js 的 SOURCE_HANDLERS 键；多源共用端点时给数组（任一启用即参与判定）。
 */
const ENDPOINTS = [
  // ---- 源端点：v10.4.0 退役 suyinQQ/suyin163/suyinMigu/huibq/juheTx/ikun 后 31 条；v10.7.0 补念心 kw 1 条为 32 条；v10.13.0 补 nmsublist + molan 2 条为 34 条；v10.17.0 补海阔天空 kg 主备与咪咕 H5 共 3 条为 37 条（含工具类） ----
  { url: 'https://oiapi.net/api/Kuwo', sources: ['suyinKuwo'], kind: 'payload', note: 'v8.5 实锤：端点 100% 可用但源曾返回 CDN 410 死链' },
  { url: 'https://music.lzmhhh.com/api/music/url', sources: ['qingliangTx'], kind: 'param', note: '晴亮 tx 主线路；POST id+type=qq 且必带 Referer，裸 GET 恒 405/404；2026-12-17 主线路 401 NEED_PASS 时切备用' },
  { url: 'https://api.xunhuisi.store/API/QQMusic/Song.php', sources: ['qingliangTx'], kind: 'param', note: '晴亮 tx 备用线路（2026-12-17 实测 code 200 + music_url、m4a 206）；主线路结构化失败才切' },
  { url: 'https://api.vkeys.cn/music/tencent/song/link', sources: ['luoyueTx'], kind: 'param', note: '落月 tx；必须带 mid+quality(6=128k/8=320k/10=flac/14=flac24bit)，裸 GET 报参数错；同站 v2 geturl 只给试听片段，不可用作巡检' },
  { url: 'https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource', sources: ['audius'], kind: 'payload', note: 'R80 Audius 元数据：QJpGKw 为实测可流式曲目；200 + is_streamable=true 才算通（false 的曲 /stream 实测 404）' },
  { url: 'https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource', sources: ['audius'], kind: 'endpoint', note: 'R80 Audius 取链：302 → creatornode.audius.co，跟随得 206 audio/mpeg' },
  // R85（K44）：星海官方 v3.2.23 把 primary/middle/backup 全统一到 yy.kxwa.top，
  // 旧 yy1/yy.zddyr.top 已被注册局 serverHold（2026-12-09 07:09Z）。只登记新域一条。
  { url: 'https://yy.kxwa.top/lx/api/', sources: ['xinghaiBackend', 'qishuiFallback'], kind: 'payload', note: 'R85 官方新域；v9.13（2026-12-20）扩 kw/wy/kg：wy master 192kHz/24bit、kg hires 44.1kHz/24bit 实测 206；tx 403 不接；v9.9 起 qs 通道也走此取链' },
  { url: 'https://yy.kxwa.top/lx/api/qs.php', sources: ['qishuiFallback'], kind: 'param', note: 'v9.9 汽水 qs 搜索（需 action=search&keywords）；128k/320k 走 /lx/api/?source=qs，v10.1 起 flac 改走汽水官方原始 WAV 分支' },
  { url: 'https://zrcdy.dpdns.org/lx/api/qs.php', sources: ['qishuiFallback'], kind: 'param', note: 'v10.3.1 补登记：汽水 qs 搜索备域（与 yy.kxwa.top 同解析 IP，真实调用需 action=search&keywords；此前漏登记导致巡检盲区）' },
  { url: 'http://molan.guoyue2010.cn/qishui2.php', sources: ['qishuiFallback'], kind: 'param', note: 'v10.13.0 汽水 molan 网关（搜索命中后的优先取链，失败回落原 qs.php / 官方 WAV）：需 id+quality(Q08/Q06/Q02) 与请求头 key: molan，仅 HTTP 入口可用' },
  { url: 'https://beta-luna.douyin.com/luna/h5/track_v2', sources: ['qishuiFallback'], kind: 'param', note: 'v10.1 汽水原始 WAV 分支：需 track_id，校验返回 track.id 与请求一致后取 vid；不接 60s 试听' },
  { url: 'https://api-vehicle.volcengine.com/v1/video/url', sources: ['qishuiFallback'], kind: 'param', note: 'v10.1 汽水原始 WAV 分支：需 video_id+codec_type=6&format_type=0，取 data.video_list[].main_url（quality=original/vtype=wav）' },
  { url: 'https://songsearch.kugou.com/song_search_v2', sources: ['kugouOfficial'], kind: 'param', note: 'v10.1 酷狗官方搜索；需 keyword+platform=WebFilter 等参数' },
  { url: 'https://trackercdn.kugou.com/i/v2/', sources: ['kugouOfficial'], kind: 'param', note: 'v10.1 酷狗官方 tracker；需 hash+key=md5(大写hash+kgcloudv2)，仅免费曲目可出链' },
  { url: 'https://mcp.nianxinxz.com/share/ceshi/kg.php?id={id}&level={level}&type=mp3', sources: ['nianxinMcp'], kind: 'param', note: 'v9.9 念心 MCP 模板（wy/tx/kg.php；需真实 id+level，302 到 CDN）' },
  { url: 'https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3', sources: ['nianxinMcp'], kind: 'param', note: 'v10.7.0 念心 kw 补位（旧直链；128k/320k/flac，偶发 76,766B 12s 试听片段由验真拦截；kw 链 7）' },
  { url: 'https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do', sources: ['miguOfficial'], kind: 'param', note: 'v9.9 咪咕官方搜索（需 text/searchSwitch 参数）' },
  { url: 'https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0', sources: ['miguOfficial'], kind: 'param', note: 'v9.9 咪咕官方 PC listen（需 contentId/copyrightId/toneFlag，Channel 014X031）' },
  { url: 'https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4', sources: ['miguOfficial'], kind: 'param', note: 'v10.17.0 咪咕官方 H5 listen v2.4（binary 加密响应，固定 key 解密取 data.url；仅 128k 兜底）' },
  { url: 'http://175.27.166.236:8928/kwstream', sources: ['kuwoStream'], kind: 'param', note: 'v9.9 酷我 kwstream（需 id+level+stream=1，仅 master/atmos_plus/atmos）' },
  { url: 'https://antiserver.kuwo.cn/anti.s', sources: ['kuwoOfficial'], kind: 'payload', note: '需带参 convert_url 取链才可判活' },
  { url: 'https://nmobi.kuwo.cn/mobi.s', sources: ['helloworldKw'], kind: 'param', note: 'helloworldKw 主通道（HTTPS），真实调用为带参 convert_url_with_sign，裸 GET 恒 404；haitangw 备用已停服移除' },
  { url: 'https://nmsublist.kuwo.cn/mobi.s', sources: ['helloworldKw'], kind: 'param', note: 'v10.13.0 helloworldKw 官方第二主机备援（HTTPS，新版 APK 参数 convert_url_with_sign，裸 GET 恒 404；与 nmobi 规格一致）' },
  { url: 'https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}', sources: ['changqingVip'], kind: 'param', note: '长青 kw 模板；需 {id}/{level}' },
  { url: 'https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}', sources: ['changqingVip'], kind: 'param', note: 'v10.17.0 长青海棠 kg 备援主主机；需 hash+level=standard|exhigh|lossless，校验回显 hash/歌名/歌手' },
  { url: 'https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level={level}', sources: ['changqingVip'], kind: 'param', note: 'v10.17.0 长青海棠 kg 备援备主机；与主主机同参数，仅网络/5xx 时切换' },
  { url: 'https://music.163.com/song/media/outer/url?id={id}.mp3', sources: ['wyOuter'], kind: 'param', note: 'wyOuter 官方 outer 直连模板；需真实歌曲 id，裸探测恒 404' },
  { url: 'https://api.cxzja.cn/api/wymusic', sources: ['cxzjaWy'], kind: 'param', note: 'v9.14 CXZJA 网易；需 token+mode=json+rid+br，裸 GET 4xx；wy 链 11' },
  { url: 'https://api.bileizhen.top/api/netease', sources: ['bileizhenWy'], kind: 'param', note: 'v9.14 LeiZ 网易；需 id+level，直出音频流 206；wy 链 12' },
  { url: 'https://metingapi.nanorocky.top/', sources: ['nanorockyWy'], kind: 'param', note: 'v9.14 NanoRocky 网易；需 server=netease&type=url&id&br；999000 实测 192kHz/24bit；wy 链 13' },
  { url: 'http://106.55.0.102/baimusic/musicurl.php', sources: ['baimusicWy'], kind: 'param', note: 'v10.2 baimusic 网易（墨澜 2.4.1）；需 source=wy&musicId&quality=128k/320k/flac，返回 music.126.net 直链；明文 HTTP 裸 IP；wy 链 14' },
  { url: 'https://api.yunmge.com/api/song_kuwo', sources: ['yunmgeKw'], kind: 'param', note: 'v10.3 云萌阁酷我（拾光音源内置 token）；GET token&name=歌名 歌手&n=1&num=10，只接 128k/320k/flac，code 511/517 限流归一 RATE_LIMIT；kw 链 11' },
  // ---- 工具类端点（非 SOURCE_HANDLERS 里的源，无 SOURCE_TOGGLES 开关）----
  { url: 'https://music.163.com/api/song/lyric', sources: [], label: 'wyLyric 网易歌词接口', kind: 'endpoint', toggleable: false, note: '官方公开接口' },
  { url: 'https://music.163.com/api/song/detail', sources: [], label: 'wyDetail 网易详情接口', kind: 'endpoint', toggleable: false, note: '官方公开接口' },
  { url: 'https://search.kuwo.cn/r.s', sources: [], label: 'kuwoSearch 酷我搜索接口', kind: 'endpoint', toggleable: false, note: '' },
  // v9.1.4：两个搜索接口此前每天被"源码中未登记端点"告警命中（真漏登记，不是噪声）。
  // 真实调用必须带 query（QQ 的 w/s、网易的 s/type），裸探测 4xx 属正常 → kind=param，不参与可用判定。
  { url: 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp', sources: [], label: 'txSearch QQ 搜索接口', kind: 'param', toggleable: false, note: '真实调用需 w/s 参数' },
  { url: 'https://music.163.com/api/search/get/web', sources: [], label: 'wySearch 网易搜索接口', kind: 'param', toggleable: false, note: '真实调用需 s/type 参数' },
];

// 明确不登记（保留说明，避免后人以为是漏项）：
//   https://music-dl.sayqz.com/api/      —— xinghaiBackup，v8.13 已退役
//   https://api.lingchuan.com/v1         —— lingchuan，v8.13 已退役
//   https://music-api.gdstudio.xyz       —— gdWy，v8.13 已退役
//   https://oiapi.net/api/QQ_Music       —— suyinQQ，v10.4.0 退役
//   https://oiapi.net/api/Music_163      —— suyin163，v10.4.0 退役
//   https://api.xcvts.cn/api/music/migu  —— suyinMigu，v10.4.0 退役
//   https://lxmusicapi.onrender.com      —— huibq，v10.4.0 退役
//   https://api.music.lerd.dpdns.org     —— juheTx，v10.4.0 退役
//   https://c.wwwweb.top                 —— ikun，v10.4.0 退役
//   https://img2.kuwo.cn/                —— 封面 URL 模板，非源端点
//   https://github.com/luanmuc/backend-api/releases —— 文档链接，非源端点

function byUrl() {
  const map = new Map();
  for (const e of ENDPOINTS) map.set(e.url, e);
  return map;
}

function urls() {
  return ENDPOINTS.map(e => e.url);
}

/** 取端点对应的源 id 列表（未登记时返回空数组） */
function sourcesOf(url) {
  const hit = byUrl().get(url);
  return hit ? hit.sources : [];
}

// v8.10.5：巡检共用常量收敛到这里（此前 probe 与 health-daily 各自定义一份同值常量，改一处不改另一处即口径分叉，V13）
const WINDOW_DAYS = 7;           // 成功率统计窗口（按有数据日计）
const CONSECUTIVE_FAIL_DAYS = 3; // 连续失败天数阈值
// v8.10.5：永不探测的域名（此前 probe 内另有一份 EXCLUDE_DOMAINS，与本文件"明确不登记"清单是两套，V11）
const EXCLUDE_DOMAINS = [
  'music-dl.sayqz.com', // 星海备份：v8.13 已退役
  'api.lingchuan.com',  // 聆川：v8.13 已退役
  'music-api.gdstudio.xyz', // GD Studio：v8.13 已退役（Cloudflare 503）
];

module.exports = { ENDPOINTS, byUrl, urls, sourcesOf, WINDOW_DAYS, CONSECUTIVE_FAIL_DAYS, EXCLUDE_DOMAINS };
