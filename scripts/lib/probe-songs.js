'use strict';

/**
 * 巡检用固定探测歌 —— probe（payload 二次校验）与 source-audit（全源深度巡检）共用一份。
 *
 * 【为什么独立】
 * 此前 probe.js 的 PAYLOAD_CHECKS 与 source-audit.js 的 SONGS 各写一份「晴天」的 id，
 * 连 wy 的 id 都出现过「186016 是 VIP 无 url」与「2652820720 可用」两种写法。
 * 两个巡检用不同的歌，结论就无法互相对照，也没法解释"为什么这边通那边不通"。
 *
 * 【2026-11-21 修正：wy 不能用《晴天》】
 * 原文件假设「五平台都用《晴天》271 秒版本」，这个前提在 wy 上不成立 —— **网易云没有
 * 周杰伦版权**。实测 oiapi `Music_163?id=2652820720` 返回的是「晴天(深情版) / Lucky小爱」
 * （翻唱），不是周杰伦原版；网易云官方搜索「晴天 周杰伦」出来的也全是翻唱版。
 * 也就是说，此前 wy 分支拿翻唱版当「周杰伦《晴天》」在探测，声明与实物不符。
 * 因此 wy 改用网易云确实有版权、且实测能出链的《海阔天空》/ Beyond（id 347230，326 秒）。
 * 代价是五平台不再同名同曲，所以期望时长必须按平台取，不能再用单一 EXPECT_SEC。
 */
const SONGS = {
  // songId 也补上：changqingVip 的 getPlatformSongId 会读 songInfo.songId，并集一致性门禁要求样本带齐
  kw: { name: '晴天', singer: '周杰伦', album: '叶惠美', duration: 271000, interval: 271, hash: '228908', rid: 228908, songmid: '228908', id: '228908', songId: '228908' },
  // wy 与其余四平台不同曲：原因见文件头「wy 不能用《晴天》」。改回《晴天》前请先确认
  // 网易云拿到了周杰伦版权，否则等于又拿翻唱版冒充原版。
  // hash 也补上：huibq/ikun 在 wy 上同样读 songInfo.hash（跨平台通用取法），并集门禁要求带齐
  // v9.13：长青海棠扩 wy 后，wy anchors 并集新增 rid/songId（getPlatformSongId 多字段兜底），样本须带齐
  wy: { name: '海阔天空', singer: 'Beyond', album: '', duration: 326000, interval: 326, id: 347230, songmid: '347230', hash: '347230', rid: 347230, songId: '347230' },
  // v9.1.6（K31 后续）：补 id。tx 家族的 anchors 是 songmid/id 两个键，样本只给 songmid 时
  // 无法验证「只给 id」的路径，也无法覆盖将来把 id 优先读的实现。
  // v9.9：补 hash（念心 MCP 的 anchors 并集要求），统一用实测可用的《晴天》mid 0039MnYb0qxYhV（269s）
  tx: { name: '晴天', singer: '周杰伦', album: '叶惠美', duration: 269000, interval: 269, songmid: '0039MnYb0qxYhV', id: '0039MnYb0qxYhV', hash: '0039MnYb0qxYhV' },
  // v9.9：mg 改用咪咕官方可实测的《海阔天空》/Beyond（contentId 600914000002098075 + copyrightId 6005751RNVE）
  mg: { name: '海阔天空', singer: 'Beyond', album: '', duration: 324830, interval: 325, songmid: '600914000002098075', id: '600914000002098075', copyrightId: '6005751RNVE' },
  // v9.9：kg 改用真实酷狗 FileHash（《海阔天空》/Beyond，基础 hash 可出全曲 16/24bit），并补 id
  kg: { name: '海阔天空', singer: 'Beyond', album: '', duration: 324860, interval: 325, hash: 'C41E80A18D1448FA47086372999C7F43', songmid: 'C41E80A18D1448FA47086372999C7F43', id: 'C41E80A18D1448FA47086372999C7F43' },
  // R80：Audius 只有 mp3，QJpGKw（YAN MI - HELLO，192s）为实测可流式曲；
  // qRgvP 实测 is_streamable=false（/stream 404），不可当探针。songmid 与 id 同值，供 audiusGetUrl 读取。
  au: { name: 'HELLO', singer: 'YAN MI', album: '', duration: 192000, interval: 192, songmid: 'QJpGKw', id: 'QJpGKw' },
};

/** 默认期望时长（秒）—— 未单独声明的平台用它 */
const EXPECT_SEC = 271;

/** 取某平台的期望时长（秒）；wy 是《海阔天空》326s，au 是 HELLO 192s，其余为《晴天》271s */
function expectSecOf(platform) {
  const s = SONGS[platform];
  return s && typeof s.interval === 'number' ? s.interval : EXPECT_SEC;
}

/** 取某平台的探测歌；无该平台返回 null */
function songOf(platform) {
  return SONGS[platform] || null;
}

/** 取某平台探测歌的主 id（hash > songmid > id） */
function idOf(platform) {
  const s = SONGS[platform];
  if (!s) return null;
  return String(s.hash || s.songmid || s.id || '');
}

module.exports = { SONGS, songOf, idOf, EXPECT_SEC, expectSecOf };
