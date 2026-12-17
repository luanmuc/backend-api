module.exports = String.raw`/*!
 * @name 豆包定制[聚合音源]
 * @description v9.8.0 R93 全量审计修复版（2026-12-17）：①调度与裁决：取消码独立不记健康账，4xx 分流（401/403→LINK_EXPIRED，其余≥400→PARAM_ERROR），桥信封/截断/不支持能力归 BROKEN 不摘除源；竞速 verified 等待、跨平台取消透传、酷我官方歌手优先匹配；②媒体验真：MP3/ID3 同步安全与 UTF-16BE、MP4 mvhd 扩窗、OGG/Opus granule 与 WAV 时长解析，首段不足时按格式补尾段 Range；m4a 分档 160/96kbps 与 lowBitrate 标记；③音源档位：suyinKuwo 按 data.types 动态选档（1-based）并回填时长，changqingVip 按请求映射 standard/higher/lossless 并开放 flac，晴亮主线路 200 无有效直链时切备用；④默认开关：suyin163 复核仅 30s/VIP + CDN 403 反盗链，默认暂停（保留 active 登记与链位次）；15 登记源 / 13 上链 / 2 观察，默认开启 9；⑤App 联动：musicUrl 透传 fragment/lowBitrate/qualityConfidence，App 真实显示子源/音质并支持新配置键 verifyDurMaxRatio/verifyDurMaxGapSec）
 * @version 9.8.0 R93 全量审计修复版（suyinKuwo 动态档位 / changqingVip 三档 / 晴亮备用 / 媒体验真加固 / 15 登记 13 上链 2 观察，默认开启 9）
 * @author 豆包定制
 */`;
