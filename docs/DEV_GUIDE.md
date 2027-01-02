# 聚合音源开发文档（DEV_GUIDE）
> 当前音源版本：@version 10.20.0（随机点歌秒播再优化：竞速排序/搜索降档短窗 + 去重探针 + 缓存验真分级）


> 适用仓库：`luanmuc/backend-api` · 基线文件：`lx-source.js`（当前 **v10.20.0 随机点歌秒播再优化（已推送并随 App v1.9.5-b10 发布）：产物 577977 bytes / 12204 行**；端点登记 37 条 / HostKeeper 28 规则；契约 19 登记 / 19 上链 / 0 观察、默认开启 16；core 48 / 导出 27 / `__debug` 103 / 错误码 19）
> 上一版 v10.12.0 生命周期复核与探针样例修正（526759 bytes / 11128 行）；上一版 v10.11.0 源本体通读缺陷修复（525848 bytes / 11143 行）；v10.0.0 源接入引擎 v2（514514 bytes / 10529 行）；v9.15.0 可信调度修复版 488236 bytes / 9600 行；v9.14.0 洛雪音源包反混淆补查版 483823 bytes / 9524 行；v9.13.0 洛雪音源包接入版 473772 bytes / 9292 行；v9.12.0 架构收口版 468792 bytes / 9223 行。
> 上一版 v9.15.0 可信调度修复版 488236 bytes / 9600 行；v9.14.0 洛雪音源包反混淆补查版 483823 bytes / 9524 行；v9.13.0 洛雪音源包接入版 473772 bytes / 9292 行；v9.12.0 架构收口版 468792 bytes / 9223 行；v9.11.0 框架续作版 468938 bytes / 9212 行；v9.10.0 单一真源版 467276 bytes / 9159 行；v9.9.1 念心 12 秒闸门加固版 462685 bytes / 8919 行（45s 整曲可信下限 / 探针 8s 重试 / 未验真跳过缓存 / 全档片段兜底 30s 下限 / 四新源接入）。
> 本文件 = 代码深度分析 + 官方协议合规对照 + 实证驱动的升级路线图 + 发布 SOP。**改音源前先读此文件。**

---

## 一、仓库定位与集成关系

- **唯一权威音源**：App（`luanmuc/mobile-app`）每次云编译（CI）时，用 GitHub Contents API 拉取本仓库根目录 `lx-source.js`，生成 App 内 `assets/builtin_source.js`（**App 仓库已不再内置音源副本**，该文件由每次构建自动创建；以本仓库为准）。
- **发布节奏**：音源版本独立于 App 的 bN 构建号。音源发布 → （需要时）触发 App 构建 → App release。
- **架构一句话**：一个遵循「洛雪自定义音源协议」（`on/request + musicUrl action + send inited`）的**多子源聚合器**，内置 5 平台 × 多子源 × 音质降级 × 健康自愈。
- **生态背景（已实证）**：2023-10-18 因腾讯投诉，LX Music v2.6.0 移除所有内置自定义源，官方本体不再提供在线播放/下载（官方 FAQ）。**自定义源生态是用户可听歌的唯一路径**——本仓库的存在前提。

> 📖 **配套手册**：接口变更应对（修源取证 / 候选实证）见 `docs/INTERFACE_CHANGE_PLAYBOOK.md`——六类变更模式速查 + 取证工具表 + 真实案例库。

## 二、代码结构（8 大部分）

| 部分 | 行段 | 职责 |
|---|---|---|
| ① 常量配置 | 64~362 | `USER_CONFIG` 参数表、错误码、API 端点（GD/溯音/星海/酷我官方/ikun/长青/helloworldKw/huibq/juhe）、音质映射表 |
| ② 音源开关 + 健康探测 | 363~1062 | `SOURCE_TOGGLES` 静态默认；`userEnabled + autoOff + probeState.sleeping` 三层状态，`effectiveEnabled` 只读派生；`probeSingleSource` 并发探测 + Range 二次校验 |
| ③ 日志 + LRU 双层缓存 + 断路器 | 1063~1467 | `logInfo`、`successCache`/`failCache`、熔断 + 半开试探 + 成功率/均时统计 |
| ④ HTTP 封装 + 交付真实性判据层 + **L0 归一层 + L4 裁决层** | 1468~2632 | `httpRequest`、`httpRequestWithRetry`（指数退避，4xx/429 不重试）、`isAudioPlayable` Range 探测；`parseMpegFrameHeader`/`parseFlacDuration`/`parseMp3Info`/`sniffAudioBytes`/`probeAudioDelivery`/`verifyDelivery`（Range 0-1023 读真实字节，算真实时长与真实格式，未完成时放行 `ok:null`）；**v8.11.5 新增 L0**：`decodeBase64Ascii`/`toBytes`/`kindOf`/`headerEvidence`/`totalBytesOf`（认 `view`/数组/`{type:"Buffer",data}`/base64 串）；**v8.11.5 新增 L4**：`ADMISSION_POLICY`/`CODE_RANK`/`verdictOfCode`/`strongestEvidence`/`isFragmentInfo`/`admissionLedger`/`admit`/`skipReason`/`clearSourceLedger`/`trialMarkOf`/`applyAdmission`/`rememberFragmentSource`；**v8.11.6**：`structuralSkipReason`（建链纯结构判据）/`toggleSource`（开/关统一清账）/`probeByHeaders`（HEAD 补证）；**v8.11.7**：`config` 写模式布尔白名单（8 键）+ 数字白名单补齐 13 键，`verifyDurRatio`/`verifyDurGapSec` 允许 0 |
| ⑤ 歌曲信息与匹配工具 | 2633~3780 | `normalizeKeyword`、`titleMatch`/`durationMatch`、`buildSearchKeywords`、`songInfoMatch`、`buildCacheKey`、`getHashOrMid` |
| ⑥ 音源实现 | 3781~4365 | 19 个子源（19 上链 + 0 观察、默认开启 16）；元数据唯一真源在 `src/providers/*`（`maxQuality`/`platforms`/`lifecycle`/`chain`/`anchors`/`defaultEnabled` 等），`25-handlers` 只登记实现函数并由契约校验 `SOURCE_TOGGLES`/锚点/复核日一致 |
| ⑦ 注册表 + 调度 + 健康分 | 4366~4896 | `getHealthSnapshot`、`SOURCE_HANDLERS`、`buildSourceChain`、`sortChainByHealth`、`fallbackRace`、`buildQualityChain`、`getUrlWithFallback`、`wrapExecute`（成功走 `admit({probe})`、失败走 `admit+applyAdmission`）；**v8.12.0**：跨平台兜底（`getUrlWithCrossPlatformFallback`/`tryCrossPlatformFallback`/`crossSearchPlatform`/`resolveCrossPlatformCandidate`/`pickCrossCandidate`，tx→wy→kw，严格身份匹配，3s grace，10min 缓存，`cross_platform` 事件） |
| ⑧ 上报 + 事件监听 | 11975~12204（EOF） | `sourceConfig`（5 平台 × qualitys 按真实能力裁剪）、`on(request)` 入口、`send(inited)`、启动健康探测 |

> **v9.1.3（溯音163 接口兼容修复 + huibq 下线）**：`lx-source.js` / **365415 bytes**，`@version 9.1.3`。`oiapi.net/api/Music_163` 返回形态从 `data[]` 变 `data.items[]`（旧取值恒 `NOT_FOUND`），`suyin163GetUrl` 改为兼容 `data[]` / `data.items[]` / `data{url}` 三形态；`huibq` 默认关闭（上游 onrender 11-16 起 owner 暂停，`503 Service Suspended`），关闭即不进链、不探测，手动开启可恢复（`T38` 覆盖两条路径）。**v9.1.2（门禁与断言加固）**：跨平台缓存（TTL 10min）命中前必须 `isAudioPlayable(cachedUrl, 2000)` 探测，探不过 `deleteCrossFallbackCached` 清缓存后继续走链路；`RF22` 提供静态门禁（含负向自检）。**v9.1.1 修探针误报**：巡检调 handler 时第 2 参（songId）写死空串 `""`，而各 handler 取 id 都是 `songId ?? songInfo?.id` —— `??` 只对 null/undefined 生效，空串被当成"有值"选中后 `if (!id)` 抛 `PARAM_ERROR`（0~1ms，未发请求），导致 `wyOuter` / `xinghaiBackend` / `suyin163` 探测 100% 假失败、健康分被白扣；现传 `null` 让 handler 的 songInfo 兜底生效，并把 `suyin163` / `suyinMigu` 的「songInfo 风格」错配改为 5 参路径。`RF24` 静态门禁（含负向+正向自检）。上一版 v9.1.0 为缓存可用性判据 + 日志脱敏（363581 bytes）。上一版 **v9.0.0（模块化拆包 + 发布签名）**：`lx-source.js` 共 12204 行 / **362008 bytes**，`@version 9.0.0`；`src/legacy.js` 1290 行 + 33 个 `src/core` 模块（装配清单见文件头），`06-binding.js` 的 `bindDep/dep` 解耦；新增 `scripts/sign-release.js`（ed25519 签名/验签/篡改检测）与 `schema-parity.js`；`v9-gate.sh` 分 `fast/core/stress` 三组。上一版 v8.16.4 为播放摘除档位归因（320161 bytes）；真实播放失败改按「触发档」归因（`playDeadQuality`）：三次失败同档则不摘整源、其他有成功史的档（含 128k）继续可用；跨档失败置 `"*"` 按源级摘除、永不豁免；豁免放行不消费半开 trial；归因档随快照 `playDead.quality` 持久化（旧快照按源级）。新增回归 `RF21`（21/0）。上一版 v8.16.3 为本地拦截码收口（6060 行 / 318733 bytes，R-13 / `PLAYBACK_FAILED` 一等码 / Y16 交叉断言）。
> 行段为 **v8.16.0 产物**实测值；构建产物由 `scripts/build-source.js` 生成，`docs-audit` 规则 7 从 `var PROVIDER_CONTRACT` 校验末段边界 = EOF。
> **v8.15.1 压测适配**：`stress-round4` 的 V18 预热计数按 `coldStartTimeoutMs` 双键隔离；冷启动超时被钳到总预算后，测试需同步抬高 `raceBudgetMs`，否则实际请求超时变成总预算、按 4321ms 计数会假红。

> **v9.11.0 框架续作（2026-12-19）**：配置热更新白名单/校验抽离到 `core/40-config-admin.js`（legacy 1320→1214 行，core 40 模块）；`17-health-score` 新增 `computeQualityHealthScore`，`sortChainByHealth(chain, quality)` 按源×档位真实统计 0.5/0.5 混合（有效样本 ≥2，无样本/未传 quality 保持旧排序），`22-chain` 主路径传 `selectedQuality`；新增 `scripts/source-pipeline.js`（manifest + ecosystem 候选 → discover/resurrect/promote/maintain/rejected 统一队列，`--json`/`--ecosystem`/`--now`），pdone 映射收敛到 `scripts/lib/pdone-map.js`；新增回归 `quality-chain-sort` 7/0 与 `source-pipeline` 7/0。
>
> **v10.14.0 provider handler 拆分（2026-12-26）**：`src/core/25-handlers.js` 1545→185 行，只负责 provider 工厂/注册/兼容导出；19 个 provider 实现迁至 `src/handlers/*.js`，`shared.js` 收口跨 provider 常量与适配助手（含 `qsNormText`），`runtime.js` 统一核心依赖，避免各 handler 重复 require；`docs-audit` 规则 20 自动同步 README/DEV_GUIDE 计数与 ARCHITECTURE 产物头；新增 `v1014-structure.js` 5/0；产物 544810 bytes / 11393 行；`npm test` 68 脚本；行为/链序/契约不变。
>
> **v10.14.0 同版缓存修复（2026-12-26，本地未推送）**：`src/core/22-chain.js` ①成功缓存查询在请求档未命中时，按 `flac24bit→flac→320k→128k` 扫描低于请求档的最高可用档并记录 `[缓存跨档降档]`，按实际缓存档位进入验真/交付；②缓存命中时 `verifyDelivery` 上下文音质改用 `cached.quality || quality`（按实际交付档验真）；③过期缓存兜底前无条件调用 `verifyDelivery`（遵循 `verifyDelivery` 总开关），失败或 `unverified` 均丢弃兜底并继续抛全链失败；④`CANCELED` 原样上抛；⑤通过验真后按实际 `expiredQuality` 交付。产物 546767 bytes / 11425 行，`@version 10.14.0` 不变；新增 `playback-cache-repair.js` 4/0，`npm test` 69 脚本；契约/端点/默认开关不变。

> **v10.19.1 未验真短缓存修复（2027-01-02，已推送并随 App v1.9.5-b3 发布）**：修复 v10.19.0 切歌取链变慢——未验真交付由 `verified=false/cacheable=false` 改为 `verified=false/cacheable=true`（App 按 2 分钟短 TTL 落盘，供本曲末 10 秒预取的下一曲立即命中）；片段/过期仍 `cacheable=false` 禁落盘；源侧成功缓存继续跳过未验真，跨平台缓存拒绝 `verified=false`/`cacheable=false`；`playback-cache-repair.js` 13/0。
> **v10.19.0 两轮框架审计汇总收口（2027-01-01，已推送并发布，App v1.9.5-b2）**：SF-08 短原曲验真（<90s 不再跳过片段判据）；SF-02/F-11 交付出口 `expiresAt/verified/cacheable` 跨仓缓存契约（App 透传并按过期收敛）；SF-09 外部 `cancelMusicUrl` 与单飞引用计数取消贯通到 HTTP；SF-11 单飞 `merged_inflight/merged_result` trace；SF-10 跨平台搜索端点入 manifest/HostKeeper（28）与 `host-audit` 硬编码主机门禁；SF-01 质量映射/交付策略数据化；SF-03 `canonicalQualityDescriptor`/`buildMatchEvidence` 与 FLAC 无位深降 `estimated`；SF-04 按缝拆出 `11-quality-descriptor`/`18-url-guards`/`41-delivery`；SF-12 死代码与文档清理；`npm test` 74 脚本/76 入口。
> **v10.18.0 音质全流程修复（2027-01-01，本地未推送）**：①**严格同档缓存**（`22-chain`）——成功缓存只查当前 `quality` 的 `cacheKey`，删除“低于请求档最高可用档”回退；缓存命中验真 `realQ !== slotQ`（低或高）清条重取；未验真记 `cachedConf='unknown'` 不写回；过期缓存兜底仅同档且验真质量等于请求档；`truthConfidence` 默认 `unknown`，`admit` 对 `probe.unverified` 输出 `qualityConfidence='unknown'`；②**降档候选延迟结算**（`20-race-first`）——仅 `ID+精确(3)` 立即结算；`ID+降档(2)` 等主源 `primaryPending===0 && primaryStarted>=primaryTotal` 跑完；`搜索+精确(1)` 保留 `raceMatchWaitMs` 窗口等主源；`搜索+降档(0)` 等 `pending===0 && started>=total`；失败按 rank 同样等待，慢速真无损不被降档候选抢跑；③**置信度不再误报 exact**（`15-verify`/`19-dispatch`）——无码率/位深证据时 flac/wav/m4a/ogg/mp3/audio/aac 返回 `unknown`（有总字节+时长则 `estimated`）；`wrapExecute` 无证据默认 `unknown`，始终写 `deliveryConfidenceMap`，未验真清除残留 `deliveryQualityMap`；新增 `test/audit/r165-quality-flow.js` **6/0**，`playback-cache-repair.js` 改严格同档 **6/0**，`npm test` 73 脚本/76 入口；产物 572539 bytes / 11890 行，`@version 10.18.0`；契约 19/19/0、默认开启 16，端点 37 / HostKeeper 27 不变。

> **v10.17.0 机制吸收（2026-12-31，本地未推送）**：吸收 fish_music v1.10.5 与杰翔 v2.5.0 的可落地机制：①**长青海棠 kg 备援**——`changqingVip` 增 `kg` 平台与 kg6 链位，`resolveChangqingKgHash` 依次取 hash/mainHash/songId/songmid/id/songId/rid；`CHANGQING_KG_URLS` 主备双主机 `musicapi.haitangw.net`/`music.haitangw.cc`（主 0 重试、末主机 1 重试，仅网络/超时/5xx 切换），`CHANGQING_KG_LEVEL` 128k/320k/flac→standard/exhigh/lossless；回显 `data.hash||rid` 大小写不敏感一致 + 歌名/歌手匹配，不匹配立即 `SONG_MISMATCH`（不换备主机），空链接/非 HTTP 拒 `NOT_FOUND`，试听片段拒 `PREVIEW_FRAGMENT`；②**咪咕官方 H5 v2.4 兜底**——`miguH5FallbackGetUrl` 以 H5 头 `binary:true` 请求 `app.c.nf.migu.cn/strategy/listen-url/h5/v2.4`（contentId/copyrightId/resourceType=2/netType=01/toneFlag=PQ），`miguExtractH5Url` 校验 `0xAB 0xCD 0x01` 魔数并按 `(cipher + t - key[i%len]) & 0xff` 解密取 `data.url`；仅当 PC listen 成功响应无 out 且请求 128k 时尝试，高音质（320k/flac/flac24bit）不走 H5；③**统一 URL 最小清洗**——`07-net.normalizeDeliverableUrl` trim、解 `\u0026`/`\&`/`$param=` 转义（保留 query，不学杰翔截断 `?`），仅对 host 匹配 `(?:^|\.)(?:kuwo\.cn|music\.126\.net)$` 的 `http://` 升 `https://`；`validateUrl` 入口统一调用；④端点登记 34→37（changqing kg 主备 + migu H5），HostKeeper 生成 26→27 规则（新增 `music.haitangw.cc`，`*.haitangw.cc` 已覆盖）；新增 `test/audit/v1017-sources.js` 8/0，`npm test` 72 脚本/75 入口；产物 571865 bytes / 11882 行，`@version 10.17.0`，契约 19 登记 / 19 上链 / 0 观察、默认开启 16。

> **v10.16.0 机制吸收（2026-12-29，本地未推送）**：①**体积—时长/期望体积一致性校验**——`15-verify` 新增 `parseSizeBytes`/`expectedSizeBytes`/`checkMediaSizeConsistency`，先用 `totalBytes*8/dur/1000 < 24kbps` 拒严重截断，再按**实际交付档**从 `meta._qualitys`/`meta._types` 等读取期望体积（支持 KB/MB/GiB/逗号与 hires/master 等别名），低于 `expected - max(2MB, 25%)` 返回 `TRUNCATED_MEDIA`（strong）；请求 flac 实得 320k 按 320k 期望校验；②**加密容器/解密接口后缀与精确试听早拒**——`19-dispatch` 在 `validateUrl` 后、探针前对 `mflac*/mgg*/qmc*/tkm/mmp4/kgma?/ofl(_en)?` 与 `action=decrypt` 抛 `NOT_AUDIO`，`previewUrlPreFilter=true` 时对 `trial`/`audition`/`_30`/`30s`/`short` 精确词根抛 `PREVIEW_FRAGMENT`（默认关闭保持 V23a 旧语义，不全局封 `.mp3/.m4a`）；③**URL 过期感知缓存 TTL**——`07-net` 新增 `parseUrlExpiresAt`，显式 `expires/expire/exp/deadline` 与未来≤24h 的歧义 `time/ts/t` 解析剩余有效期，`successEntryTtlMs` 取 `min(档位 TTL, 剩余)`，`≤30s`/已过期不缓存；④`09-match` `PREVIEW_URL_RE` 扩精确试听词根（词边界避免命中 `industrial`）；新增 `v1016-mechanisms.js` 12/0，`npm test` 71 脚本；产物 561032 bytes / 11696 行，`@version 10.16.0`，契约/端点/链序/默认开关不变。

> **v10.15.0 机制吸收（2026-12-28，本地未推送）**：①**降档候选延迟结算**——`19-dispatch` 在 `wrapExecute` 成功 meta 写 `deliveredQuality: realQuality || reqQ0`，`fallbackRace` 返回 `deliveredQuality/exactQuality`；`20-race-first` 按 `ID+精确(3) > ID+降档(2) > 搜索+精确(1) > 搜索+降档(0)` 给候选排序，仅 rank 3 直接首胜，其余在 `raceMatchWaitMs` 窗口内等待仍在飞/未启动的同档主源，无剩余主源/窗口到期立即结算最高候选；②**全冷却应急探测**——`22-chain` 新增 `EMERGENCY_ESCAPE_REASONS={open,resolve-dead,play-dead}` 与每平台 30s 的 `emergencyProbeAt`，整档被瞬态保护挡空时从 `skipped` 选健康最优注册源置 `escapeProbe=true`，跳过 `preGate`/`canExecute`/dead 检查但保留预览冷却与限流；`19-dispatch` 对应急成功正常 `recordSuccess`、失败只记 `source_result` 后直抛，不经 `admit/applyAdmission` 不增 `failureCount`/不刷 `lastFailureTime`；429/关源/能力不足/档位短路不应急；③**酷我试听标记早拒**——`09-match` `PREVIEW_URL_RE` 加 `bitrate\$[01]`，`19-dispatch` 在 `validateUrl`/有损早拒后、`verifyDelivery` 前对 `/bitrate\$[01]/i` 直接抛 `PREVIEW_FRAGMENT`（`deliveryCheck=true`/`evidence="strong"`/保留 `fragmentUrl`），0 次 Range 探针，`?bitrate=1` 不误杀；新增 `v1015-mechanisms.js` 10/0，`e-extra` L3/FAULT4b 适配应急语义后 92/0，`npm test` 70 脚本；产物 553463 bytes / 11544 行，`@version 10.15.0`，契约/端点/链序/默认开关不变。

> **v10.14.1 ADTS AAC 12 秒试听识别修复（2026-12-27，本地未推送）**：`08-media-parse.js` 新增 `parseAdtsAacInfo`（裸 ADTS AAC 采样率/帧长/帧数→时长与码率，32KB 探测窗口按 `Content-Range` 总字节估算）；`08-media.js` 在 MP3 前识别 `format:"aac"`；`15-verify.js` `qualityFromDelivery` 支持 `aac` 档位，新增「无原曲时长 + 无真实时长 + 总字节 <128,000」体积保底 `PREVIEW_FRAGMENT`（medium）。真机《后海里没有海(DJ河马版)》念心 FLAC 12.04s/76,766B 试听在 App 缺 `interval` 时不再被当整曲无标记放行，链路自动降档 320k/128k 取整曲；新增 `nianxin-preview-floor.js` P12~P16（22/0）；产物 549676 bytes / 11488 行，`@version 10.14.1`，契约/端点/链序/默认开关不变。

> **v10.13.0 官方备援与汽水 molan 加支（2026-12-25）**：`helloworldKw` 增 `nmsublist.kuwo.cn/mobi.s` 官方第二主机备援（nmobi 主 / nmsublist 备，旧/新 APK 参数分别保留；主通道失败或 410 不可播才切，主通道 `LINK_EXPIRED` 归因优先保留，取消不切备援）；`qishuiFallback` 在 qs.php 搜索命中后优先走 molan 网关（HTTP `http://molan.guoyue2010.cn/qishui2.php` + `key: molan`；128k=Q08/higher、320k=Q06/highest、flac=Q02/lossless，校验 code/playable/encrypted/actual_quality/URL 后 HTTPS 返回），失败回落原 qs.php 取链或官方 WAV；同一 track 跨镜像不重复 molan，取消不回落；仍 `defaultEnabled:false`、链序不变；端点 32→34、HostKeeper 24→26；产物 531569 bytes / 11196 行；新增 `v1013-sources` 8/0，`npm test` 67 脚本。

> **v10.12.0 生命周期复核与探针样例修正（2026-12-25）**：复核 9 个生命周期草案候选源全部真实可用，保持 19/19/0、默认开启 16 不变；`probe-songs` 增 `SOURCE_SONGS` 源级样例（`songOfSource`/`idOfSource`），`source-audit` 三分支改用源级样例；`kugouOfficial` 探针换免费《千与千寻 (钢琴纯音乐)》、`wyOuter` 换免费《海阔天空 (Live)》(28875146)、`nianxinMcp` 探针改 wy 128k 并收口 platforms 为 wy/kw（handler 拒绝 tx/kg，tx/kg 128k 404 不再挂链）；产物 526759 bytes / 11128 行；新增 `v1012-lifecycle` 5/0，`npm test` 66 脚本。

> **v10.11.0 源本体通读缺陷修复（2026-12-24）**：单文件构建后剥离正文注释（保留空行与元数据头，行号不变，代码语义经压缩哈希等价校验），产物 **525848 bytes / 11143 行**，`@version 10.11.0`，契约/端点/HostKeeper 不变。产物 **525848 bytes / 11143 行**，`@version 10.11.0`，契约/端点/HostKeeper 不变。按源本体全量通读结果修 B1~B12 与 7 项次级风险：`17-health-check` 固定 ID 探针（`id/songmid/rid/hash`）不再轮换/展开第二首、`twoSong=false`；`08-media` 分片/未知总字节不伪造时长、BOM m3u8 与 `STREAM_PLAYLIST` 拒收、`isAudioPlayable` 预筛同码拒 HLS；`17-health-snapshot` 只读快照不写 deadline；`19-dispatch`/`23-chain-state` half-open 并发跳过不误回退、half-open 成功且请求档与实交付档不同时同步复位请求档 breaker；`21-cross-search`/`22-chain`/`13-chain-helpers` `interval` 时长识别、au 零跨平台外呼、跨平台缓存探活异常回退、慢主平台晚失败不杀在飞跨平台；`15-verify` 验真期取消抛 `CANCELED`、歌手标签校验、206 无 Content-Range `totalBytes=0`；`25-handlers` 晴亮备用 429/取消保留原码、咪咕时长不符不回退 `matched[0]`；`30-suyin-extra` 删死缓存；`42-action-router` 档位小写与熔断计数重置；本地拦截/取消不写失败缓存；新增 `test/audit/v1011-fixes.js` 22/0、`health-snapshot-eta` 11/0。

> **v10.10.0 生命周期裁决接入日报/告警（2026-12-24）**：产物 **546383 bytes / 11075 行**，`@version 10.10.0`，运行时行为不变。`health-daily` JSON 增 `lifecycleAuto`（`today`/`anchorDate`/`gapDays`/`stale`/`quota`/`summary`/可执行 `items`/`blocked`），Markdown 在「默认启用源连续失败」后新增「生命周期自动裁决（改单草案，不改 manifest）」章节（汇总 + 可执行项表 + blocked 提示 + 无动作/过期降级）；`health-alert` 在 `handle` 之外也消费 `lifecycleAuto.items`，任一非空即输出告警（含证据/下一步，明确只出草案），空则保持 exit 0；可播口径下沉 `scripts/lib/playable.js`（`lifecycle-auto` 改用共享库，`health-daily` 保留 `isPlayableLabel` 导出）；新增回归 `test/audit/lifecycle-daily.js` D1~D7 7/0（零外网）；`npm test` 64 脚本、CI L4.3 已接入。

> **v10.9.0 生命周期自动裁决（2026-12-24）**：产物 **546370 bytes / 11075 行**，`@version 10.9.0`，运行时行为不变。新增 `scripts/lifecycle-auto.js`（424 行）：读 manifest 与 `docs/chain-sample.jsonl`，复用 `health-daily.isPlayableLabel` 归一可播口径；7 日窗口 + 连续失败/通过天数；active 默认开 3 天全失败→`sleep`、7 天→`demote`、样本≥5 且成功率<50%→`sleep`；休眠源 `auth=none` 连胜 3 天/7 日≥80%→`revive`、失败≥7 天→`retire-review`；probation 观察≥7 天且 7 日≥80%→`promote`（满额/凭据策略→`promote-blocked`）否则 `retire-review`；证据过期>3 天一律 `hold(stale-evidence)`；仅输出裁决/改单草案/下一步命令（`--json`/`--out`/`--now`/`--chain`/`--strict`），不改 manifest；新增回归 `test/audit/lifecycle-auto.js` 10/0（零外网）；`source-pipeline` 的 promote/resurrect/maintain next 指向它；`npm test` 63 脚本、CI L4.3 已接入。
>
> **v10.8.0 源准入体检流水线（2026-12-24）**：产物 **546350 bytes / 11075 行**，`@version 10.8.0`，运行时行为不变。新增 `scripts/source-intake.js`（352 行）：输入候选脚本路径或 URL → 未知参数/抓取错误 exit 1；`mockLoadInVm` 在 Node `vm` 3s 沙箱加载（不暴露 process/require/fs/fetch，仅 lx mock 与基础 Buffer/URL/atob/同步定时器），采集 `inited`/`request` 事件；复用 `candidate-audit.staticExtract`；8 道闸门与 `intake-ready`/`manual`/`reject` 裁决；`--json`/`--out` 输出 `candidate/load/gates/conflicts/hostkeeper/quota/draft/nextSteps`，草稿默认 `probation`/`defaultEnabled:false`；`source-pipeline` discover 的下一步文案指向它。新增回归 `test/audit/source-intake.js` I1~I8 8/0（零外网）；`npm test` 62 脚本、CI L4.3 已接入。
>
> **v10.7.0 念心 kw 旧直链并回（2026-12-23）**：产物 **546385 bytes / 11075 行**，`@version 10.7.0`。`nianxinMcp` 增 `kw`（kw7，`maxQualityByPlatform:{kw:"flac"}`，跨平台 `anchors` 保持 `hash/songmid/id`（kw 单独读 `rid`））并走 `https://music.nxinxz.com/kw.php?id={rid}&level=standard|exhigh|lossless&type=mp3`（128k/320k/flac），kw `flac24bit` 抛 `PARAM_ERROR`；wy/tx/kg 原 `mcp.nianxinxz.com` 通道不变；偶发 76,766B/12s 试听由既有验真闸门拦截；`112.84.131.0/24` 共享组补 `music.nxinxz.com`；端点 31→32、HostKeeper 23→24；新增 `v107-sources` 4/0，smoke 67 组、`v101-sources` 8/0、`npm test` 61 脚本全绿。
>
> **v10.5.0 可用性收口（2026-12-23）**：产物 **541212 bytes / 10992 行**，`@version 10.5.0`。`40-config-admin.js` 新增 `ALLOWED_SECRET_KEYS=["cxzjaWyToken","yunmgeKwToken"]`/`sanitizeSecretValue`/`SECRET_MASK`，`config` 写模式可热更新两个凭据（只写不读，响应/日志仅掩码，空串清空，上限 512、拒绝空白/控制字符）；`shared-infra-audit.js` 输出 30/14/7 天三级预警（`evaluateExpiry`/`LEVEL`）并供 `health-daily.js` 渲染「共享基础设施预警」章节与 JSON `sharedInfra`；App 配置页接入凭据源 Token 区（本机保存、启动注入、只提交改动键）；`v10-engine` 增 V3b/V7；契约 19/19/0、默认开启 17、端点 31、HostKeeper 23 不变。
>
> **v10.4.0 凭据治理与生命周期收口（2026-12-23）**：产物 **540154 bytes / 10970 行**，`@version 10.4.0`。公开 bundle 移除 `huibqRequestKey`/`cxzjaWyToken`/`yunmgeKwToken`/`suyinQQKey` 4 个硬编码凭据，改由 `__lxSourceConfig` 注入，`publicConfig` 统一脱敏；`cxzjaWy`/`yunmgeKw` 默认关闭、缺凭据报 `CONFIG_ERROR`；退役 `suyin163`/`huibq`/`juheTx`/`ikun`（4 active）与 `suyinQQ`/`suyinMigu`（2 probation），`55-probation.js` 改为空清单；新增 `src/providers/shared-infrastructure.data.js`（2026-12-23 观测：`112.84.131.0/24` 关联网关 `qingliangTx`/`nianxinMcp`/`nanorockyWy`，`154.219.110.116/32` 关联 `xinghaiBackend`/`qishuiFallback`，含域名到期日）与 `scripts/shared-infra-audit.js`（`npm run infra:audit`，支持 `--json`/`--dns`/`--strict`），provider/健康快照带 `sharedInfrastructure`；`source-inventory` 新增 `ACTIVE_ALLOWLIST` 一进一出冻结名单与 `probation≥7 天` 契约断言；端点 37→31、HostKeeper 27→23；契约 **19 登记 / 19 上链 / 0 观察、默认开启 17**，core 46 / 导出 27 / `__debug` 101 / 错误码 19 不变。
> **v10.3.1 上游治理与巡检修复（2026-12-23）**：产物 **547297 bytes / 11315 行**，`@version 10.3.1`，契约仍 **25 登记 / 23 上链 / 2 观察、默认开启 19**，core 46 / 导出 27 / `__debug` 101 / 错误码 19 不变。观测层 `scripts/source-audit.js` 用 `inspectPlayable`（≤5 跳 3xx + 前 1024B + 200/206 + 音频 content-type/魔数）统一 quick/全量/probation，不可播记 `NOT_PLAYABLE`；`chain-sample` 文案改「出链且可播」，`health-daily` 复核历史假绿并把链抽样失败纳入「需处理」；`endpoint-registry` 补 `zrcdy.dpdns.org/lx/api/qs.php`、删 htw 死备用与 changqing wy 双端点（39→37），HostKeeper 27 规则；`probe.js` 修 query/子路径匹配误报。上游/安全：`yunmgeKw` 增 517/508/514→`RATE_LIMIT`、503/530→`SERVER_ERROR`；Kuwo 三接口/`kuwoOfficial`/`helloworldKw`/`wyOuter` 落点升 HTTPS；`helloworldKw` 移除停服 htw 备用（faultDomain=helloworld）；`changqingVip` 收口 kw-only（wy 主备 404）；`qingliangTx` 主域 401 冷却 10min 直走备用；`qishuiFallback` 同名未命中 `noRetryHost`。治理：8 个 active 源回填 `reviewAt/reviewEveryDays`，`12-provider-contract` 强制 active 不得缺复核日；`SOURCE_LIFECYCLE.md` 统一滚动复核与冻结 25/23/2 口径。测试：`v103-sources` 增 517/508/514/503/530、`h-toggles` H18 kw-only、`v10-engine` V2a oiapi 双源、smoke T27/T32、`f-repo` W5 37；golden 10.3.1。
> **v10.3.0 酷我补源（2026-12-23）**：产物 **551132 bytes / 11375 行**，`@version 10.3.0`，契约 **25 登记 / 23 上链 / 2 观察、默认开启 19**，core 46 模块，导出 27 / `__debug` 101 / 错误码 19 不变。新增 `src/providers/yunmgeKw.js`（`platforms:["kw"]`、`chain:{kw:11}`、`upstreamGroup:"yunmge-kw"`、`faultDomain:"yunmge"`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`anchors:["rid","songmid","id","songId"]`、`order:25`、`reviewAt:"2026-12-23"`）与 `25-handlers` 的 `YUNMGE_KW_API`/`YUNMGE_KW_TOKEN`/`YUNMGE_KW_LABEL`/`resolveKwSongRid`/`yunmgeKwGetUrl`：GET `https://api.yunmge.com/api/song_kuwo?token=…&name={歌名 歌手}&n=1&num=10`；返回 `song_id` 必须等于请求 rid，并校验歌名/歌手/时长 ±5s；flac 只取 `2000kflac` 且 `.flac` 结尾项，不接 `4000kflac/hires`；code 511/429 归一 `RATE_LIMIT` 并写 `err.code`；`endpoint-registry` 38→39；`chain-golden.json` 重生（kw 链尾 `yunmgeKw`）；新增 `test/audit/v103-sources.js` 5/0；HostKeeper 派生 28→29 域名（新增 `api.yunmge.com`，裸 IP 仍 2 条）；**旧 yunmge 判否记录按 2026-12-23 实测加注更正**（旧判基于实体定位误判/旧域名不可达，原文保留）。

> **v10.2.0 网易补源与限流修复（2026-12-22）**：产物 **543098 bytes / 11223 行**，`@version 10.2.0`，契约 **24 登记 / 22 上链 / 2 观察、默认开启 18**，core 46 模块，导出 27 / `__debug` 101 / 错误码 19 不变。①新增 `src/providers/baimusicWy.js`（`platforms:["wy"]`、`chain.wy:14`、`upstreamGroup/faultDomain:"baimusic-wy"`/`"baimusic"`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`anchors:["songmid","id","songId","rid","hash"]`、`order:24`、`reviewAt:"2026-12-22"`）；`25-handlers` 新增 `BAIMUSIC_WY_API`、`BAIMUSIC_WY_QUALITY`、`isWyCdnDirectUrl`、`baimusicWyGetUrl`：仅接受 `music.126.net` 直链并拒绝 `d1.music.126.net/dmusic/`，HTTP 链升级 HTTPS，`flac24bit` 抛 `PARAM_ERROR`（实测 `flac24bit` 回退 128k mp3、`master` 未验真不映射）；②`cxzjaWyGetUrl` 把 429/511/514 统一抛 `RATE_LIMIT`（2026-12-22 上游实测 514 每日上限）；③`endpoint-registry` 37→38；`chain-golden.json` 重生（wy 链尾 `baimusicWy`）；新增 `test/audit/v102-sources.js`（V102-1 规格/三档直链/CDN 过滤/flac24bit 拒绝，V102-2 429/511/514 归一 + 200 正常，2/0）；HostKeeper 派生仍 28 域名（裸 IP 计入 `rawIpEndpoints` 2 条）；星海 KG `_types` 独立实测无收益不改代码。

> **v10.1.0 三源扩展（2026-12-22）**：产物 **537653 bytes / 11099 行**，`@version 10.1.0`，契约 **23 登记 / 21 上链 / 2 观察、默认开启 17**，core 46 模块，导出 27 / `__debug` 101 / 错误码 19 不变。①`25-handlers.LUOYUE_TX_QUALITY` 增 `flac24bit:"14"`，`luoyueTx` maxQuality 提至 flac24bit、探针四档（flac24bit/flac/320k/128k）；②新增 `src/providers/kugouOfficial.js` 与纯 JS `kugouMd5Hex`/`kgPlain`/`kgNum`/`kugouOfficialGetUrl`——搜索 `songsearch.kugou.com/song_search_v2`，tracker `trackercdn.kugou.com/i/v2/`（key=`MD5(大写hash+"kgcloudv2")`），免费曲按档取 FileHash/HQFileHash/SQFileHash，付费/版权曲 `Privilege/PayType` 过滤或 tracker `status=2` 明确 `NOT_FOUND`，不跨曲凑数；③`qishuiFallbackGetUrl` 仅 `flac` 走 `qishuiOriginalWavGetUrl`：`track_v2` 校验 `track.id` + 时长 → `vehicle/v1/video/url` 取 `data.video_list` 原始 WAV（`video_model.video_list.video_1.main_url` 是 base64 元数据不可用），失败不回落 320k AAC；`qishuiFallback` `faultDomain` 改独立 `qishui`、kg 4；④`kg` 链更新为 `nianxinMcp → kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend`；`endpoint-registry` 33→37（新增 track_v2、vehicle、song_search_v2、trackercdn）；HostKeeper 派生 28 域名。
>
> **v10.0.0 源接入引擎 v2（2026-12-21）**：产物 **514514 bytes / 10529 行**，`@version 10.0.0`，契约仍 **22 登记 / 20 上链 / 2 观察、默认开启 16**，core **46** 模块，导出 27 / `__debug` **101**。①22 个 `src/providers/*.js`（含 `55-probation.js` 两观察源）清单新增 `handler`（实现函数名）、`order`、`probe`（原 `buildProbeConfig` 手写配置迁入，多档源保留 `probes`）、`endpoints`（真实 URL 模板）、`faultDomain`（共享上游域）、`suyinKuwo.deliveryPlatform="kw"`；②`scripts/generate-manifest.js` 校验必填/唯一 upstreamGroup/合法 handler，生成 `generated.js`（version=2 / order / activeIds / probationIds / summary / handlerNames / sourceToggles / probeConfig / faultDomains / endpoints / deliveryPlatform / hostkeeperRules 24 域名 / rawIpEndpoints `175.27.166.236` 注释跳过）、`index.generated.js`、`docs/hostkeeper-allow.generated.txt`，`--check` 漂移门禁已进 `npm test`；③`25-handlers` 按 `GENERATED_PROVIDER_ORDER` 装配并把 `HANDLER_IMPLS` 按声明名绑定（`suyinPlatformProvider` 按 `probe.handlerPlatform` 实例化），缺规格/缺实现抛错，`provider()` 挂 `handlerName/probe/endpoints/faultDomain/deliveryPlatform`；`35-source-switch` 读 `sourceToggles`，`12-provider-contract` 用生成计数并校验 `handlerName` 一致，`buildProbeConfig` clone 生成探针表后仅保留 suyin163 动态 ID 与关闭/休眠过滤（运行期默认 18 源，开启 suyin163 为 19），`22-chain` 的 `DELIVERY_PLATFORM_OVERRIDE` 读 `deliveryPlatform`；④新增 `38-fault-domain`（`recordFaultDomainFailure/Success`、`isFaultDomainOpen`、`getFaultDomainOpenUntil/Snapshot`、`resetFaultDomains`；阈值 2 个不同源 / 窗口 60s / 冷却 5min / 最多 100 域；仅 `NETWORK_ERROR/NETWORK_TIMEOUT/SERVER_ERROR/RATE_LIMIT` 计入，`NOT_FOUND` 等不计；`19-dispatch` 按 handler.faultDomain 接线，`22-chain.computeEligibility` 开域报 `fault-domain-open`/`SOURCE_UNREACHABLE`）；⑤`22-chain.finalizeDelivery(result, requestedPlatform, explicitMode)` 统一 success/cache/fragment/expired/cross 所有出口补 `crossPlatform` 与 `fallback:{mode:"source-internal"|"shared-chain",from,to}`；⑥`07-net.clearCachedUrlsBySource` + `33-cross-cache.clearCrossFallbackCachedBySource` + `19-dispatch playbackOnly` 写 `recordRecentHealthSample(false,0)`（不写累计账本）+ `42-action-router.reportPlayback` 失败时清两类缓存并返回 `clearedCache/clearedCrossCache`；⑦`legacy.__debug` 新增 12 个验证钩子（handleRequest/finalizeDelivery/actualDeliveryPlatform/isFaultDomainOpen/getFaultDomainOpenUntil/recordFaultDomainFailure/Success/getFaultDomainSnapshot/resetFaultDomains/clearCachedUrlsBySource/clearCrossFallbackCachedBySource/crossFallbackCache）；⑧`scripts/check-hostkeeper-allow.js` 由生成清单对照 HostKeeper `allow-default.list`，检出缺 `api.audius.co`/`api.vkeys.cn`/`api.xunhuisi.store` 3 条并已在 HostKeeper 仓 v1.2.0 本地提交补齐（allow 28→31，源仓复查 24/24 覆盖；HostKeeper 未推送）；⑨新增 `test/audit/v10-engine.js` 7/0，`api-surface.json` 基线更新 `__debug` 101，`chain-golden.json` 重生成（链序不变），`npm test` 56 个 node 脚本 + 1 生成器检查。

> **v9.15.0 可信调度修复（2026-12-21）**：产物 **488236 bytes / 9600 行**，`@version 9.15.0`，契约仍 **22 登记 / 20 上链 / 2 观察、默认开启 16**。①`25-handlers.provider()` 计算 `anchors` 后派生 `matchMode`（`anchors.length===0 ? "search" : "id"`），`12-provider-contract` 校验仅 `id`/`search` 且 `anchors:[]` 必须 `search`；②`17-health-score.chainSortMetric` 删除 `verifiedBoost`，`20-race-first` 删除 verified 抢先结算：ID 匹配源成功立即 `settle`，`search` 源成功只写候选，仍有 ID 源 pending/未启时等 `raceMatchWaitMs`，无剩余 ID 源则立即结算，ID 源全部失败且无剩余主源时结算候选；③`suyinKuwo`/`qishuiFallback`/`kuwoOfficial` `identityStrict:true`（无标签片段 ≥30s 拒 `SONG_MISMATCH`，<30s 仍走时长判据报 `PREVIEW_FRAGMENT`），`15-verify` 的 `identityStrict` 分支按 `fragmentFallbackMinSec` 判定时机并拒异常原曲时长（>24h 视为不可判定）；④健康分新增 `recentHealthSamples` 窗口（每源/源×档最多 20 条，6h 半衰）并接入 `19-dispatch` 成功/失败与 `18-health-persist` 恢复清零，无最近样本回退累计/探测口径；⑤回归：`quality-chain-sort` Q8~Q10、`z-cancel` Z6b/Z6c、`lx-source-smoke-test` T11/T11b/T21/T24/T61b~T61d、`nianxin-preview-floor` P8/P10、`e-extra` S3/S6/W1/INV5、`b-logic` C8b、`d-func` I4b/I5、`stress-round3` T5、`stress-round4` V12/V39 夹具同步；`chain-golden.json` 重生成（链序不变）。
>
> **v9.14.0 洛雪音源包反混淆补查（2026-12-20）**：产物 **483823 bytes / 9524 行**，`@version 9.14.0`，契约 **22 登记 / 20 上链 / 2 观察、默认开启 16**。对夸克包 29 份去重脚本全部 webcrack 反混淆，并对混淆/虚拟化脚本用 Node VM 拦截 `lx.request`；新增三条独立网易云线路：`cxzjaWy`（wy11，`api.cxzja.cn/api/wymusic?token=…&mode=json&rid=&br=standard|exhigh|lossless`，hires 同 lossless 不映射 flac24bit）、`bileizhenWy`（wy12，`api.bileizhen.top/api/netease?id=&level=` 直接 206；hires 部分真 24bit、部分回退 flac16，交验真判档）、`nanorockyWy`（wy13，`metingapi.nanorocky.top/?server=netease&type=url&id=&br=128|320|999000`，999000 实测 192kHz/24bit，flac/flac24bit 共用）。端点登记表 30→33（三条 param）；chain-golden 重生成；`package/test` 预算口径同步 22/20/2；`SOURCE_TOGGLES` 默认开启 16。
>
> **v9.13.0 洛雪音源包接入（2026-12-20）**：产物 **473772 bytes / 9292 行**，`@version 9.13.0`，契约仍 19 登记 / 17 上链 / 2 观察、默认开启 13。评估夸克分享「洛雪音源」包 29 份唯一脚本后，把两条存活上游扩进现有源：①`xinghaiBackend` 增 wy/kg（`kw2/wy7/kg4`，`maxQuality=flac24bit`、`maxQualityByPlatform={"kw":"flac"}`；wy `master` 192kHz/24bit、kg `hires` 44.1kHz/24bit 且用 `mainHash`；429 显式 `RATE_LIMIT`；kg 用 hash、wy 只用网易 id 字段）；②`changqingVip` 更名长青海棠并增 wy（`kw6/wy10`，`maxQuality=flac24bit`、`kw→flac`；`/music/wy_song_kw.php` 主备主机，`standard/exhigh/lossless/sky`，`flac24bit→sky` 96kHz/24bit，`hires` 伪 hi-res 不映射）。新增回归 `h-toggles` H15~H19；更新 `lx-source-smoke-test` T25、`quality-policy-v2` QP9/QP12、`chain-golden.json`、`endpoint-registry`（+2 条 wy 端点，28→30）、App 三语言 `health_source_changqingVip` 文案与跨仓指南文档。
>
> **v9.12.0 架构收口（2026-12-19）**：`dep()` 隐式依赖显式化（354 次/74 名 → 4 处/2 名：`admit`×3、`computeEligibility`×1，全在 `19-dispatch.js`；legacy 仅 2 条 `bindDep`），`14/15/17/24/30/31` 清理无用 `06-binding` 依赖；新增 `26-handler-registry`、`36-runtime-state`、`37-health-constants` 单一持有运行态/健康常量/处理器注册表；`legacy.js` 1214→229 行纯装配入口（`sourceConfig` 组装→`41-source-config`，14-action 分发→`42-action-router`），导出面 27 项/`__debug` 89 项不变；`25-handlers` 抽 `assertProviderPlatform`/`previewFragmentError`/`resolveTxSongMid`/`suyinPlatformProvider` 适配器收敛样板；兼容 re-export 标注 `[compat-reexport-frozen]` 冻结；配置键白名单/上下限集合冻结并由 `g-meta` M6 固化为回归；core 45 模块、产物 468792 bytes / 9223 行，`@version 9.12.0`。
>
> **v9.10.0 架构收口（2026-12-19）**：`src/core/` 33→39 模块——新增 `08-media-parse`（纯字节解析）、`17-health-score`（健康分/源统计/只读视图）、`17-health-snapshot`（健康快照装配）、`20-race-first`（竞速）、`23-chain-state`（熔断/摘除状态机）、`32-suyin163`（从 legacy 消化迁出）；`25-handlers` 的 `provider(id, fn)` 只登记实现函数，供应商标示全部来自 `src/providers/*` 单一真源并受 `validateProviderContracts` 交叉校验；父模块保留再导出，运行行为不变。
>
> **v8.16.0 构建口径（延续 v8.14.1）**：`scripts/build-source.js` 使用 esbuild `bundle:true / format:iife / globalName:__lxSourceBundle / platform:neutral / target:es2017`，产物末尾补 CommonJS 桥 `module.exports = __lxSourceBundle`。这样既是单文件 IIFE，又保留洛雪宿主读取的导出面；`verify-bundle` B1 校验 IIFE 包装与导出桥，B2 校验运行 API。11 个 active provider 已拆到 `src/providers/`；**v9.0 拆包已抽出 33 个模块到 `src/core/`：公共层 00-host / 01-log / 02-config / 02-error-codes / 03-events / 04-cancel / 05-verdict，依赖注入层 06-binding（`bindDep`/`dep` 绑定表，用于打断业务模块对 legacy 的反向引用），网络与媒资 07-net（22 定义）/ 08-media（19）/ 09-match（29）/ 10-vendors（22），业务层 13-chain-helpers（6 定义 链路辅助）/ 14-lyric（6 歌词封面）/ 15-verify（13 交付验真）/ 16-chain-misc（8 链路杂项）/ 17-health-check（33 健康巡检：调度/探活/结果应用/历史）/ 18-health-persist（15 健康持久化：校验/序列化/版本/上限）/ 19-dispatch（27 裁决/竞速/闸门：竞速兜底、半开回退、节流、熔断与死链计数）/ 21-cross-search（13 跨平台搜索候选）/ 22-chain（34 取链主路径：跨平台兜底、预算边界、冷启预热、实际交付平台）/ 24-kuwo-official（3 酷我官方线路）/ 25-handlers（27 平台处理器表 SOURCE_HANDLERS）/ 27-sources-admin（10 开关与账本清理）/ 28-health-export（7 健康状态导出）/ 29-search（6 聚合搜索入口）；业务层另有 35-source-switch（11 源开关：默认表/用户开关/自动关闭/手动关闭/运行时视图）/ 34-breaker-state（10 熔断与摘除状态：熔断计数/播放摘除/解析摘除/音质短路）/ 33-cross-cache（6 跨平台兜底缓存：容量/过期/键构造/读写）；公共层另有 11-provider-meta（供应商生命周期/鉴权常量）/ 12-provider-contract（2 供应商契约校验）/ 30-suyin-extra（3 溯音咪咕线路）/ 31-suyin-qq（5 溯音 QQ 线路）**；业务层模块对仍留在 legacy 的符号一律走 `dep(name)` 依赖注入（legacy 侧 `bindDep(name, X)` 注册，约 75 处），公共层与网络层模块在 `legacy.js` 原位 require（求值时点与拆分前一致）；其余业务运行时仍在 `src/legacy.js`（1290 行，产物 362214 bytes；头部含 33 模块装配清单）。

## 三、核心机制详解

### 3.1 请求处理全流程（getUrlWithFallback）

```
on(request musicUrl)
  → getUrlWithFallback(platform, songInfo, quality)
    1. 成功缓存命中（key = platform_id_name_singer_album_quality，值含实际音质）
    2. 失败缓存命中（按失败类型差异化 TTL，见 3.5 → 直接抛错）
    3. 音质降级链：buildQualityChain(quality) → [请求音质, 下一级, 再下一级]（≤3 级，QUALITY_FIRST）
       每级：selectQuality → buildSourceChain（按源 maxQuality 过滤）→ sortChainByHealth → fallbackRace
    4. 全部失败 → 过期成功缓存兜底（**音质校验**：过期缓存音质 ≥ 请求音质才返回，防 128k 冒充 flac）
    5. 仍失败 → 写失败缓存，抛 NOT_FOUND（错误摘要含各源失败原因）
```

**R180 缓存验真分级**：主链成功缓存（`22-chain.js`）与跨平台缓存（`13-chain-helpers.js` / `33-cross-cache.js`）在生产写入时携带 `verifiedAt`；命中时若 `verified !== false`、`qualityConfidence === 'exact'`、缓存槽与请求档一致、`verifiedAt` 在 `CACHE_FRESH_VERIFY_MS=60_000` 内且 `expiresAt` 不临近 30s，则跳过二次探针直接交付（跨平台缓存省 2s `isAudioPlayable`，主链省 32KB `verifyDelivery`）；`verified=false`、`unknown`、非 exact、旧条目/测试构造的无 `verifiedAt` 条目及临期条目全部照旧复验。`setCachedUrl` 仅在 `extra.verifiedAt` 为有限正数时写入该字段。

### 3.2 音质降级链（v1.0 起）

- `QUALITY_PRIORITY = [flac24bit, flac, 320k, 128k]`；`QUALITY_FIRST = true` → 解析从**请求音质**开始，逐级向下，最多 3 级。
- `QUALITY_RANK` 数值化音质，用于：① 源能力过滤（`maxQuality >= 请求` 才入链）；② 过期缓存兜底校验。
- 上报的 `qualitys` 按真实能力裁剪（`REPORT_QUALITIES`）：wy/tx/kw/kg/mg 均 `[128k, 320k, flac]`，**不再上报无人能交付的 flac24bit**（避免 App 选到无法满足的音质）。

### 3.3 竞速回退（fallbackRace）

- **v8.8 分批错峰并发**：链路按 `(h.batch||1)` 分组，首批（batch=1）最多 `raceBatchSize`(3) 个同时启动，批间错峰 `raceBatchStaggerMs`(300ms)；`batch>1` 的配额源（gdWy）排到后续批，前批全败才打；
- **搜索源候选等待（v9.15.0）**：ID 匹配源（`matchMode:"id"`）成功立即结算；搜索匹配源（`matchMode:"search"`）成功只写候选，若仍有 ID 匹配源在飞/未启动则等 `raceMatchWaitMs`(600ms)，无剩余 ID 源则立即结算候选；ID 源全部失败且无剩余主源时结算已有候选（不再用静态 `verified` 字段抢答）；
- **降档候选有界结算（v10.19.4 恢复秒播，覆盖 v10.18.0 无限等待）**：`wrapExecute` 成功 meta 记 `deliveredQuality`，`fallbackRace` 计算 `exactQuality`（`qualityRank(实交付档) >= qualityRank(请求档)`）；`raceFirst` 仅 `ID+精确档(3)` 直接首胜，`ID+降档(2)`/`搜索+精确档(1)`/`搜索+降档(0)` 只作候选，只要仍有主源在飞或未启动且 `raceMatchWaitMs>0` 就最多等一个 `raceMatchWaitMs`（默认 600ms）窗口；候选按 `ID+精确(3) > ID+降档(2) > 搜索+精确(1) > 搜索+降档(0)` 只升不降，窗口内更高 rank 到达替换候选，无剩余主源或窗口到期立即结算最高候选（ID 身份优先，ID 降档仍优先于搜索精确档）。**R180 竞速再优化**：首批 launcher 稳定排序 ID 主源(0) > 搜索主源(1) > 后批源(+2)；rank 0（搜索+降档）只等 `min(matchWaitMs, searchDowngradeWaitMs=300ms)`，rank 1/2 仍等 `matchWaitMs`；候选 rank 提升时按首候选到达时间重算剩余窗口并重挂 waiter；`settleWithLog` 记录来源/rank/首候选/等待耗时/原因。**后台严格升级窗口（R179）**：`musicUrl` 请求可带 `info.waitForExactMs`（上限 8000ms），>0 时 `42-action-router` 启用 `strictQuality`（不读/写跨平台缓存、不跨平台换歌，单飞键加 `|strict`），`getUrlWithFallback`→`fallbackRace`→`raceFirst` 用该值覆盖本次 `matchWaitMs`，供 App 起播后后台重取精确档；普通点歌不传，仍按 600ms 窗口秒播；
- **体积一致性校验（v10.16.0）**：`verifyDelivery` 在交付判定阶段调用 `checkMediaSizeConsistency`：无期望体积时只按 `totalBytes*8/时长/1000 < 24kbps` 判断严重截断；有期望体积时按实交付档取期望值，低于 `expected - max(2MB, 25%)` 判 `TRUNCATED_MEDIA`（`evidence:"strong"`，失败缓存 TTL 0）；`_qualitys`/`_types` 均支持数字与 `K/M/G/T`、`KB/MB/GiB`、逗号格式；期望值缺失不误杀；错误提示统一「音频数据不完整（文件截断或体积与时长明显不符）」。
- **加密容器/精确试听早拒（v10.16.0）**：`19-dispatch` 在 `validateUrl` 后、探针前检查 `ENCRYPTED_CONTAINER_EXT_RE`（`mflac*/mgg*/qmc*/tkm/mmp4/kgma?/ofl(_en)?`）与 `action=decrypt` 抛 `NOT_AUDIO`；`EXACT_TRIAL_URL_RE` 在 `cfg("previewUrlPreFilter", false)` 为真时命中 `trial`/`audition`/`_30`/`30s`/`short` 精确词根抛 `PREVIEW_FRAGMENT`（带 `fragmentUrl/fragmentQuality`，保留全档片段兜底资格）；只拦加密容器与精确试听词根，不全局 ban `.mp3/.m4a`。
- **长青海棠 kg 备援（v10.17.0）**：`src/handlers/changqingVip.js` `changqingGetUrl('kg', ...)` 将 `info` hash 映射为 `CHANGQING_KG_URLS`（`/music/kg_song_kw.php?type=json&id={id}&level={level}`）；`CHANGQING_KG_LEVEL` 为 `{"128k":"standard","320k":"exhigh","flac":"lossless"}`；`code!==200` 归 429→RATE_LIMIT、≥500→SERVER_ERROR、其余 NOT_FOUND；回显 `data.hash || data.rid`、`data.name`、`data.singer || data.artist` 任一不符抛 `SONG_MISMATCH` 且终止；URL 校验后 `upgradeToHttps` 并过试听预检；无 `http(s)` 链接抛 `NOT_FOUND`。
- **咪咕 H5 v2.4 加密响应兜底（v10.17.0）**：`src/handlers/miguOfficial.js` `miguExtractH5Url(body)` 接受对象或加密 Buffer，字节解密后 percent-encode + `decodeURIComponent` + `JSON.parse` 取 `data.url`；`miguH5FallbackGetUrl` 头含 `birth:h5page`、`channel/subchannel:014X031`、`ua:Android_migu`、`version:6.8.8` 等，0 重试；仅 128k 且 PC 无 url 时兜底，异常吞掉保留原 NOT_FOUND；`Accept` 用 `String.fromCharCode(42,47,42)` 运行时拼接，避免构建注释扫描误判。
- **交付 URL 最小清洗与限定 HTTPS（v10.17.0）**：`src/core/07-net.js` `normalizeDeliverableUrl` 做 trim、`/\\u0026/gi`→`&`、`/\\&/g`→`&`、`/\$([A-Za-z_][\w-]*=)/g`→`&$1`；`HTTPS_UPGRADE_HOST_RE` 仅匹配 `kuwo.cn`/`music.126.net` 及其子域；`19-dispatch.validateUrl` 清洗后用 `HTTP_URL_REGEX` 校验并返回清洗值；保留签名 query；不改既有 `upgradeToHttps` 全局行为。
- **URL 过期感知缓存 TTL（v10.16.0）**：`07-net` 的 `parseUrlExpiresAt` 识别显式 `expires/expire/exp/deadline`（过期时间戳/秒毫秒自适应；已过期或剩余≤30s 返回 -1）与歧义 `time/ts/t`（仅未来且≤24h 视为过期）；`setCachedUrl` 对 -1 不缓存、对未来条目写 `expiresAt`；`successEntryTtlMs` 取 `min(档位 TTL, expiresAt - ts)` 并在 `getCachedUrl` 用 `>=` 判定过期。
- **全冷却应急探测（v10.15.0）**：某档链为空且 `skipped` 中存在 `open`/`resolve-dead`/`play-dead` 的注册源时，每平台 30s 最多一次按 `sortChainByHealth` 选健康最优源，`escapeProbe` 跳过资格/熔断/摘除门禁但保留预览冷却与限流；成功正常 `recordSuccess`（关闭 open 熔断），失败只记 `source_result` 后直抛、不进入 `admit/applyAdmission`（不增 `failureCount`、不刷 `lastFailureTime`/180s 冷却）；429 限流、用户/默认关闭、能力不足、档位短路不参与；
- **跨音质档总预算 + v8.10 分档预算**：`getUrlWithFallback` 生成 `totalDeadline = now + raceBudgetMs`(默认 12s，可配上限 15s)，逐档算 `qBudget = min(该档预算, 剩余总预算)`；最后一档保底 `raceBudgetFloorMs`(3s) 防整次取链失败；v8.14.1 起 `raceBudgetMs + raceBudgetFloorMs` 运行时硬顶 16s，冷启动超时不得超过总预算（防高音质吃满总预算饿死低档致点歌无声）；
- **档位短路（v8.14.1 口径）**：某源某档 `byQuality[q].success=0` 且 `(definitiveFail + linkExpired) ≥ qualityShortCircuitSamples`(3) → 该档跳过该源（整链短路则直接降档）；非唯一源每 `qualityShortCircuitProbeMs`（实际默认 **1h**，`cfg` 默认 3600000）放行一次真实探路；若平台内只有这一个 active 源能交付该档，改用 `qualityShortCircuitUniqueProbeMs`（默认 **10min**，600000），避免唯一希望被 1h 压死。`forceQualityProbe(sourceId, quality)`（request action `forceQualityProbe`）可把下一次检查标记为到期，只放行一轮，不改 breaker/健康账本。
  - `definitiveFail` 只记“该档交付确实坏掉”的失败：`NOT_AUDIO` / `STREAM_PLAYLIST` / `BAD_ENVELOPE` / `TRUNCATED_MEDIA`；超时、5xx、`LINK_EXPIRED` 中的网络类不进来，交给 breaker 的 180s 冷却/半开。
  - 判据刻意排除 `businessFail` 的歌曲级结论（404 无版权/歌不存在/错歌）：这是歌的问题不是源的问题，连续 3 首无版权歌不该把源该档短路 1h；
  - 但包含 `linkExpired`（410 死链）：oiapi flac/320k 是 VIP 死链恒 410，属“这一档拿不到”，必须能短路（v8.9 拆分，冒烟 T45 固化两种场景）；
  - 旧持久化/旧注入对象没有 `definitiveFail` 字段时，按旧 `fail` 口径兼容（`health-persistence-v2` 已覆盖）。
- 全部失败 → 抛聚合错误（`code` + 非空 `detail`）；
- `sortChainByHealth` 用断路器统计（成功率相差 >5% 按成功率排，否则按均时）把健康源放前，减少竞速打到死源的概率。

### 3.3b L4 裁决层（admit：判定 + 记账的唯一入口）

> v8.11.5 起，**「这次取链算成功还是失败、失败算什么码、要记多久、要不要记账」只在这里判**。执行层只上报事实（`probe` / `delivery` / `attempts` / `error.code`），不再各自记账。

- **策略表 `ADMISSION_POLICY`**（八 verdict）：

| verdict | deliverable | ttlMs | ledger 类别 | 说明 |
|---|---|---|---|---|
| `PASS` | true | 0 | success | 验真通过，正常交付 |
| `FRAGMENT` | true | 30000 | businessFail | 试听片段兜底交付（标「试听版」、30s 短缓存） |
| `NOT_AUDIO` | false | 60000 | businessFail | 交付物不是音频（JSON/HTML/空体/播放列表）——**不再被 `NOT_FOUND` 吞** |
| `RATE_LIMITED` | false | 0 | businessFail | 429 / 源级冷却；`sourceCooldownMs=0` 表示使用 `rateLimitBackoffMs`（默认 30s） |
| `BUSINESS` | false | 3600000 | businessFail | 歌不存在/错歌/死链（1h 歌级锁） |
| `TRANSIENT` | false | 0 | hardFail | 网络类（超时/断连/5xx），不缓存失败 |
| `BROKEN` | false | 60000 | businessFail | 常量级失败（配置缺失/参数错误） |
| `BUDGET` | false | 0 | businessFail | 本地竞速/单源预算耗尽，不是上游超时；不 bump `resolveDead`/`playDead`，不摘除 |

- **`admit(input)` 五级短路**：`trialMark`（API 层试听标记）→ `ctx.probe.ok===true`（放行）→ `stage==='fallback' && attempts`（按 `CODE_RANK` 取最高 + 最强证据）→ `delivery`（429/非 200-206/字节分类）→ `error.code`；输出 `{verdict, code, deliverable, evidence, quality, ledger, reason}`。
- **代表码优先级 `CODE_RANK`**：交付类 `NOT_AUDIO`/`PREVIEW_FRAGMENT`/`STREAM_PLAYLIST` = **3**；业务类 `NOT_FOUND`/`MISMATCH`/`LINK_EXPIRED`/`PARAM_ERROR`/`CONFIG_ERROR` = **2**；网络与限流 = **1**。**大者优先**——旧实现「业务码一旦出现即固定」会把 `NOT_AUDIO` 吞成 `NOT_FOUND`，用户二次点击秒回「该请求已知失败(缓存中)」。
- **证据四档**：`none/weak/medium/strong`。`admissionLedger` 规定 **非 strong 证据 TTL 一律 `min(ttl, 60000)`**、`playDead` 只有 strong 才可置位（weak 不摘源）。
- **裁决层收口（v9.9.1，2026-12-19，零行为变更）**：`05-verdict.js` 现在是纯策略唯一真源——码序/证据强度/质量失败分类与备档 TTL 表/代表码仲裁 `adjudicateAttempts`/记账账本 `admissionLedger`/全失败短缓存 `allFailCacheTtl`/单码失败 TTL `failCacheTtlForCode`/跨平台确定性无匹配 `isDefinitiveNoMatch`/B 方案试听判据 `classifyFragmentCandidate`+`evaluateFragmentFallback`/128k 预览守卫三判据（`isPreviewExemptQuality`/`isPreviewCooldownActive`/`shouldFilterKnownFragmentSources`）；`09-match` 只 re-export 兼容，`22-chain`/`07-net`/`19-dispatch` 不再各写一份策略分支。运行态采集、健康状态机、调度编排、缓存计时仍留在各自层。
- **`skipReason()`**：`unknown-source` / `manual-off` / `play-dead` / `breaker` / `rate-limited`，统一回答「这个源为什么被跳过」。
- **`clearSourceLedger()`**：按 `handler.platforms` 前缀清 `fail_<平台>`；`playDeadStreak`/`playDeadDeadline` 删除；`probeState` 四项复位；断路器 `state/failureCount/lastFailureTime/rateLimitUntil/rateLimited` 归零 + `byQuality` 各项归零。`toggle` 开启分支只调它一处。
- **`applyAdmission(adm,ctx)`**：唯一允许把 ledger 翻成 `recordSuccess`/`recordBusinessFail`/`recordFailure`/`recordRateLimit` 的 reducer；`PREVIEW_FRAGMENT` 额外写 `rememberFragmentSource` + 片段 URL 映射，`LINK_EXPIRED` 额外 `byQuality.linkExpired++`。

### 3.4 健康自愈（健康探测）

- 每 10 分钟一轮（首轮延迟 1 分钟）；**并发**探测全部源，一轮 ~6s；
- 判定规则：连续 **2** 次通过才启用 / 连续 **2** 次失败才停用（防抖动）；`runtimeToggles` 覆盖静态开关，`buildSourceChain` 以运行时为准；
- **v8.10.3 状态机每条出口都要收口**：`recordBusinessFail`（业务失败）、节流跳过分支、**`recordRateLimit`（429 限流）** 三条出口在 `state === 'half-open'` 时必须迁回 `open` 并刷新 `lastFailureTime`（`canExecute` 在 half-open 恒 false，漏一条即该源永久不被调用）；同时**探针通过要一并复位断路器**（`closed`/`failureCount=0`/`lastFailureTime=0`/`rateLimitUntil=0`/`rateLimited=false`），否则面板会出现「探针正常 + 熔断中」矛盾态
- **v8.10.3 429 不是失败**：限流是「源没坏、只是过载」，`recordRateLimit` **不得**写 `totalRequests++`、`byQuality.req++/fail++`——旧实现这么做会被 `isQualityHopeless`（fail+linkExpired≥3）当成「该档 3 次全失败」直接短路 1 小时，并把面板成功率拉低
- **v8.10.3 缓存槽 = 实交付音质**：`setCachedUrl` 的 key 必须按「实际交付音质」构造（`writeKey = deliverQ === reqQ ? cacheKey : buildCacheKey(platform, songInfo, selectedQuality)`）。旧实现用请求音质的 key 存实交付音质的值，请求 flac 实给 128k 时这条 128k 会占住 flac 槽并按 128k 的 6h TTL 生效——6 小时内再点 flac 直接吃 128k、永不再试高音质
- **v8.10.3 失败缓存命中要还原 code**：命中路径不能只抛 `NOT_FOUND` 文案，必须取 `getFailCachedEntry(key).code` 还原代表性失败码（否则「网络全挂 30s 短缓存」会被 App 当「这首歌不存在」）；`getUrlWithFallback` 末尾的聚合错误前缀也改用 `lastFailCode`，与 `err.code` 一致
- **v8.10.3 平台分组由链生成**：`PLATFORM_GROUPS` 不再手写，改为按 `128k/320k/flac/flac24bit` 把 `buildSourceChain(p, q)` 的结果取并集——旧手写清单漏了「链构建会对所有非 kw 平台追加 `suyinKuwo`」，导致 wy/tx/mg/kg 只剩它活着时被判「无活跃源/全挂」
- **v8.10.3 探针形参不得遮蔽 `cfg()`**：`probeSingleSource(id, pc)` 的第一个数据参数不能叫 `cfg`，否则冷启动分支里的 `cfg('coldStartProbeTimeoutMs')` 变成对对象的调用 → TypeError 被内层 catch 吞成 `usable:false`；全仓唯一 `coldStart` 源是 huibq，等于它 100% 探针失败
- **v8.10.2 记账与半开收口**：`wrapExecute` 必须**先 `validateUrl` 再 `recordSuccess`**——反序会让 `validateUrl` 抛错的请求同时计入成功与业务失败（双记账）；与之配套，`recordBusinessFail` 与节流跳过分支在 `state === 'half-open'` 时必须迁回 `open` 并刷新 `lastFailureTime`，因为 `canExecute` 在 half-open 恒返回 false，不收口等于永久熔断该源。两处必须成对修改（只改顺序会引入死锁）
- **v8.10 缓存分级 TTL**：`getCachedUrl` 按 entry 音质判过期——`flac`/`320k`/`flac24bit` 用 `cacheTtlHighQualityMs`(30min，链接有效期短)，其余用 `cacheTtlMs`(6h)；entry 存 `ts`，过期即 `delete` 后重新取链（v8.10.1 补 LRU `delete` 方法，缺此方法时高音质缓存过期重播会抛 TypeError）
- **v8.10 历史快照扩容**：`HEALTH_HISTORY_MAX` 60→144（10min/条 ≈ 24h，趋势图跨天不断）
- **v8.10 冷启动源豁免**：`coldStart: true` 的源（huibq onrender 冷态 30s）探针超时放宽到 30s（原 6s 必误判），且连续失败不自动关闭（冷态未唤醒不是真死，保留启用等真实播放验证）；
- 单源多路探测（`probes`）：溯音酷我同时探测 flac(br=1) 与 128k(br=7)，**任一可播即存活**——防"flac 恢复但 128k 死链"时误摘高音质源；
- 探测歌曲池轮换（12 首随机轮换，防单曲被风控导致误判；连续通过 ≥5 轮后降频为每 2 轮一探）；
- 探测通过后若可提取 URL，**再做 Range 可播性二次校验**（`isAudioPlayable`），识破"网关 200 + CDN 签名过期 410"假存活。

### 3.4b 健康分评分机制（v3.0 起，v7.0 输出改 10 分制）

**公式**（`computeHealthScore`，v9.15.0 优先使用进程内最近 20 条 / 6h 半衰窗口：按样本时间戳做指数衰减加权成功率与均时；无最近窗口样本时回退累计真实请求样本，再无则探测样本率（同 K=4 收缩））：

```
score = rateReal(置信度收缩 K=4) − min(avgTime/5000, 1) × 0.5 − min(failureCount × 0.08, 0.5)
```

| 项 | 说明 |
|---|---|
| `rateReal` | 最近窗口加权成功率（无最近样本回退累计/探测），K=4 伪计数向 0.5 收缩（样本少时防"1 次成功=满分"） |
| 均时惩罚 | 最近窗口加权均时（无样本回退累计），归一化到 5000ms，封顶 0.5（响应越快越接近无惩罚） |
| 连续失败惩罚 | 每连败 1 次扣 0.08，封顶 0.5 |
| 中性基线 | 无样本时内部 0（×10 输出 0.0）——无样本按 9999ms 最劣均时惩罚压分（配合 App「待采样」状态提示，避免未采样源显示虚高） |

- **内部区间 −1~1**（理论满分 1.0 不可达：样本越多 rateReal 越接近真实值 ≈0.998，仍需扣均时惩罚，实际满分级 ≈0.97；无样本基线 0）；**快照输出 ×10 为 10 分制**（v7.0 起，一位小数如 8.5），负分保留（严重异常源可到 −9 量级）
- **消费方**：① `sortChainByHealth` 串行兜底按健康分降序；② 断路器/熔断阈值；③ v7.0 自动摘死源（连续失败摘除出链）；④ App 健康面板展示（v4.0 health action 快照）
- **口径注意**：版权/业务失败（v4.0 copyrightFail）不计入成功率分母、不惩罚健康分；探测样本仅在无真实请求样本时整体采用（有真实样本时探测不参与）

### 3.5 缓存与防死链

- 双层 LRU：成功 **v8.10 分级 TTL**——高音质（flac/320k）30min（链接有效期短，原 6h 链接已死仍返回死链）、低音质（128k）保持 6h；失败按类型差异化 TTL（404/无版权/歌信息不匹配=1h、410 签名死链=1min、限流/超时/网络/5xx=不缓存，其余兜底 5min）；key 含 songId+名称+歌手+专辑+音质（v1.0 加 songId，防同名不同版本冲突）；
- 溯源酷我成功前必过 `isAudioPlayable`（Range 1KB），死链不计成功、不缓存 → 防止坏 URL 被 6h 缓存锁死；
- 过期缓存兜底带音质校验（见 3.1 第 4 步）。

### 3.5b 源能力声明：`anchors` 与 `identityStrict`（v9.1.6）

**这两个字段过去是「声明了但没人读」的死字段，正因为没人读才长期写错。**

`provider()` 上每个源有两个能力声明字段，它们现在**真的会被建链层和验真层读取**：

| 字段 | 语义 | 谁在读 | 写错的后果 |
|---|---|---|---|
| `anchors` | 「我认哪些 `songInfo` 键来定位歌曲」。空数组 = **不依赖任何 id**（按歌名/歌手搜索） | `buildSourceChain`（K30 B 方案）：锚点一个都拿不到就**不进链** | 写宽了 → 什么歌都被选进链、白跑一次请求；写窄了 → 无 id 的歌把能用的源误剔 |
| `identityStrict` | 「我不能证明交付的是这首歌」 | `verifyDelivery`：交付音频**无身份标签**时不许走片段兜底 | 漏标 → 不存在的歌可能交付别人的片段（K31） |

**`anchors` 填写规则（2026-11-21 实测校准）**

- 只写**实现真的会读**的 `songInfo` 键，不要写「平台概念上有的键」。
- `songId` 是**函数第二个参数**，不是 `songInfo.songId`——不要写进 `anchors`（`changqingVip` 例外，`getPlatformSongId` 真的读 `songInfo.songId`）。
- `musicId` 对 tx 家族**不是定位键**：`getQQSongId` 只认 `meta.mid/songmid/id`，`musicId` 仅在 `juhe` 里作为附加字段透传给上游。
- 按歌名搜索的源（`suyinKuwo`、`kuwoOfficial`、`suyinMigu`）必须写 `[]`。
- 实现读 `hash` 的源（`xinghaiBackend`、`huibq`、`ikun`）必须把 `hash` 写进去。

**门禁**：`node test/audit/anchors-contract.js`（已接入 `npm test`）。它对**每个声明的键单独验证**——只给这一个键时若仍报「缺 id」，就说明实现不认这个键，直接红。另有一条检查巡检样本是否带齐该平台所有源 `anchors` 的并集。

**`identityStrict` 的判据边界**（重要，别简化成「无标签就拒」）

实测三条 32KB 探针（2026-11-21，星海 `kwplay.php`）：

| 场景 | 首字节 | ID3 |
|---|---|---|
| 无效 mid `999999999` → 181,521B | `fffb90c4`（裸 mp3 帧） | 无 |
| 真实现场版 `182061798` → mp3 | `fffb9064` | 无 |
| 真实曲目 `228908` → 4,317,292B | `49443303` | `TIT2=晴天 TPE1=周杰伦` |

**复现命令**（`scripts/probe-identity.js`，2026-11-21 实跑，上面三条全部原样复现）：

```bash
node scripts/probe-identity.js                        # 内置三条样本：999999999 / 1 / 228908
node scripts/probe-identity.js --mid 182061798 --expect 平凡之路   # 现场版反证：481,198B 无标签
node scripts/probe-identity.js --search 平凡之路 朴树              # 按名搜索取 mid 再取证
node scripts/probe-identity.js --mid 228908 --quality flac        # flac 档看 VORBIS_COMMENT
```

输出形如：

```
[PD1] mid=228908 totalBytes=4317292 readBytes=32768 head=49443303 ct=audio/mpeg range=yes hops=1 title="晴天" artist="周杰伦" album="叶惠美" verdict=OK
```

`totalBytes` 取自 `content-range` 的尾巴（整曲大小），`readBytes` 是本次 Range 读到的长度。判定四态：`OK` / `MISMATCH` / `NO-TAG`（附提示：无标签不等于错歌）/ `FAIL`。脚本判据与本文件描述的三段规则同源，但独立实现（`lx-source.js` 产物里的 `parseAudioTags` 需要 `globalThis.lx` 桩，脱机取证跑不起来）。

真实现场版同样没有标签，所以**「无标签」不能当错歌证据**。实际规则是三段：

1. 有标签且歌名对不上（归一化后既不相等也不互相包含）→ `MISMATCH`，任何源都拒；
2. 有标签且对得上 → 放行（强证据）；
3. 无标签：`identityStrict` 源**只在「被判为片段」时拒**（片段兜底是最危险的一条路），整曲交付放行；其余源一律放行。

### 3.6 歌曲匹配

- 搜索型源（溯音酷我/咪咕）用 `buildSearchKeywords` 生成三档关键词：歌名+专辑(strict) → 歌名+歌手(strict) → 纯歌名(非 strict)；
- `songInfoMatch` 校验：歌名包含匹配 + 歌手/专辑辅助；`durationMatch` 已接入（v1.0）；
- 已知限制：`normalizeKeyword` 会删除括号内容 → 「难却(15秒0.8x片段)」与「难却(DJ细霖版)」归一化后相同，v1.0 已用 FRAGMENT_RE + 兜底档校验封堵（见缺陷表）。

## 四、子源实测状态总表（2026-10-15 实测基线 + 2026-10-27 生态交叉验证）

> 交叉验证来源：`pdone/backend-api`（GitHub，★10,312）的 `.health-state.json`（GitHub Actions 每日探测，2026-10-27 抓取）。
> **口径注意**：pdone 探测来自 CI 服务器 IP，本仓库实测来自本机/沙箱 IP——**IP 维度不同**，出现分歧时不代表某一方错误，而是"上游对不同 IP 策略不同"（典型：溯音咪咕）。

| 子源 | 平台 | 音质 | 本仓库实测 | pdone 交叉验证（对应域名） | 结论 |
|---|---|---|---|---|---|
| suyinKuwo | kw+全平台兜底 | flac/320k/128k | ✅ 核心源 | oiapi.net = 可用 | ✅ 双源独立验证，核心地位稳固 |
| wyOuter | wy | 128k | ✅ 官方 outer 直连 | （官方接口，无第三方域名） | ✅ |
| kuwoOfficial | kw | 128k | ✅ 自研 | img1.kwcdn.kuwo.cn 失效 / nmobi.kuwo.cn 异常 | ⚠️ 酷我 CDN 系不稳 → 强化 D3 双源 |
| suyin163 | wy | 128k | ✅ | oiapi.net = 可用 | ✅ |
| gdWy | wy | flac/320k | ✅ 高音质链 | music-api.gdstudio.xyz：**国产出口可用、海外 IP 恒 403**（按出口 IP 拦截） | ⛔ **默认关闭**（v8.10.4+，commit `39a0fa8`）：限 5min/50 次、实测 75% 时间 403，关闭以省竞速预算 |
| xinghaiBackend | kw | 128k/320k/flac | ✅ 三档 | zddyr.top = 可用 | ✅（v1.0 已接入：E10 实测四档 code 200/206 可播/ID3 对应；URL http→https 升级） |
| changqingVip / nianxinVip | kw | 128k | ✅ 302 直链 | music.nxinxz.com(念心) = 可用；musicapi.haitangw.net / 175.27.166.236 / music.haitangw.cc(长青) = 异常 | ⚠️ 念心独立验证可用；长青系整体"异常"，与"长青仅 kw 可用"吻合 |
| suyinQQ | tx | — | ❌ 关闭 | oiapi.net 可用（源 API 活着） | ⚠️ 上游活着，是接口级 -403 → 有机会恢复 |
| suyinMigu | mg | — | ❌ 关闭 | **api.xcvts.cn = 可用** | 🔴 **关键分歧**：上游活着，本仓库 502 是 IP 封禁 → 值得测备用域名/换 IP |
| xinghaiBackup | 多平台 | — | ❌ 关闭 | （zrcdy.dpdns.org 未单列；music-dl.sayqz.com 失效） | ✅ 维持关闭 |
| huibq | 多平台 | — | ✅ 开启（v8.6） | lxmusicapi.onrender.com 实测五平台全音质出链可播；免费实例冷启动慢 | ✅ 已纳 A 方案 |
| lingchuan | 多平台 | — | ❌ 关闭 | api.lingchuan.com = DNS 失效（域名死，无公开替代） | ❌ 判否归档（2026-11-06 研究确认，probe 已排除监控） |
| ikun | kw/wy | 128k/320k/flac 等 | ❌ **关闭（2026-12-10）** | 上游 2026-12-05 commit `a7bead4` 已归档本源；`POST c.wwwweb.top/music/url` → `HTTP 404` + `code 404`，`api.ikunshare.com` / `www.ikunshare.com` / `ikunshare.com` 均 `NXDOMAIN` | ❌ 关源（`SOURCE_TOGGLES.ikun=false`，保留函数与链位次，复活改回 true） |

**交叉验证的三个规划含义**：
1. **溯音咪咕（mg）有机会**：pdone 的 CI 显示 `api.xcvts.cn` 可用，本仓库 502 是 IP 维度封禁 → 当时（v3.0 时代）规划测"备用域名/代理"路线恢复 mg，v7.0 已实测判否（溯音咪咕 502 IP 封禁未解除，见七章）。
2. **溯音QQ（tx）有机会**：源 API（oiapi.net）活着，-403 是接口级 → 可跟踪上游修复。
3. **酷我 CDN 系不稳**（kwcdn/mobi.kuwo.cn 异常/失效）→ `kuwoOfficial` 有单点风险，**kw 高音质第二来源（D3）比预想更紧迫**。

## 五、已知缺陷与风险（升级前必读）

| # | 缺陷 | 影响 | 位置 |
|---|---|---|---|
| D1 | **匹配错歌**：`normalizeKeyword` 删括号 → 片段版与完整版归一化相同 | 播放"能播但播错歌" | ✅ v1.0 已修复（FRAGMENT_RE + 兜底档校验） |
| D2 | **明文 http 链**：kw CDN 链为 http | 部分网络播不了高音质 | ✅ v1.0 已修复（upgradeToHttps） |
| D3 | **kw 高音质单点**：flac/320k 仅溯音酷我一路 | kw 高音质可用性脆弱（叠加酷我 CDN 不稳，见第四节） | ✅ v1.0 已修复（星海后端接入 kw flac/320k 双源，E10 实测；断溯音后星海可独立 Range 206） |
| D4 | durationMatch 未接入 | 时长维度错歌防线缺失 | ✅ v1.0 已接入 |
| D5 | 健康探测开销：一轮 ~7 源 + Range，每 10 分钟 | 上行流量/风控轻度风险 | 已知限制：探测独立定时运行（未并入竞速），v4.0 起连续通过≥5轮降频为每2轮一探，已缓解 |
| D6 | 非 strict 档校验、gdWy 无歌名校验 | 兜底源可能放错歌 | ✅ 兜底档已修；gdWy 按 id 直链保持已知限制 |
| D7 | 探测状态多运行时各自独立 | 不共享，可接受 | 保持 |
| D8 | 断路器把业务失败计熔断 | 健康源被误熔断 | ✅ v1.0 已修复 |
| D9 | gdWy/suyin163 探测缺 Range、不轮换 | 假存活/单曲风控误判 | ✅ v1.0 已修复 |
| D10 | 双降级逻辑并存 + 死函数 + 重复实现 | 维护成本 | ✅ v1.0 已清理 |
| D11 | **console 依赖风险**：`LOG_ENABLED=true` 且 `logInfo/logWarn/logError` 直接调用 `console.*`（健康探测/断路器/请求主路径均有调用）；但官方移动版文档「可用宿主环境 API」仅列 `setTimeout/clearTimeout`，fork `user-api-preload.js` 亦未注入 console | 移动端真机若 console 未定义：请求主路径的 logWarn（如熔断触发）直接抛 ReferenceError → **本应成功的请求变失败**；加载阶段日志（safeConsole/logInfo 定义区，见 lx-source.js L528~538）抛错会阻断健康探测启动 | ✅ v1.0 已修复（safeConsole 宿主防御；vm 无 console 沙箱验证：修复前加载抛 TypeError 复现，修复后加载/请求/探测/熔断全路径通过；**真机装包已验证通过（2026-11-05 用户真机确认：加载/请求/日志全路径正常）**） |
| D12 | **smoke-test 覆盖缺口**：32 组用例覆盖请求/缓存/熔断/日志/歌词/封面，但缺 action 类（health/toggle/probe）+ 降级链 + 竞速回退 + 摘死源 用例 | 下次改代码时若误动降级链/竞速/摘死逻辑，smoke-test 不会报警，可能带着 bug 发版 | ✅ 已完全闭合（2026-11-05：T15 健康 action、T16 toggle/probe、T31 自动摘死源、T4 竞速主路径 + 新增 T33 降级链/T34 竞速回退/T35 全链失败兜底，冒烟 35 组全绿） |

| D13 | **真机 QuickJS 把 `Date` 包成 Proxy**：`wang.harlon.quickjs:wrapper-android:2.4.0` 内嵌 QuickJS 2024-02-14，`Date` 被包成 Proxy（get 会对属性再包一层），宿主 `user-api-preload.js` 的 `freezeObjectProperty(globalThis)` 又把 `Date.parse` 冻成 non-configurable/non-writable | 任何一次 `Date.parse` 读取都会抛 `proxy: inconsistent get`，整个音源初始化失败（v9.2.0/v9.3.0 真机必现；V8/Node 不校验该 invariant，本地门禁永远绿） | ✅ v9.3.1 已修复（复核日校验改纯算术 `parseYmdToMs`）；新增 `test/audit/r81-proxy-compat.js` 6 条守卫进 `npm test`。**硬约束：真机侧禁用 `Date` 的静态方法（`parse`/`UTC`），`Date.now()` 与 `new Date()` 已证可用** |

## 六、官方协议合规对照（2026-10-27 实证核验）

> 依据：洛雪官方文档原文抓取（桌面版/移动版 custom-source 页）+ fork App 引擎源码（`luanmuc/mobile-app` 的 `user-api-preload.js`，21.8KB）。

| 协议面 | 官方文档定义 | fork App（mobile-app）实现 | 本仓库现状 | 结论 |
|---|---|---|---|---|
| 脚本头注释 | `@name/@description/@version/@author/@homepage`（name≤24 字，desc≤36） | 解析后注入 `currentScriptInfo` | ✅ 头部齐全，含 @contribution 实测注释 | 合规 |
| `globalThis.lx.version` | API 版本号 | `'2.0.0'` | （脚本侧无需校验） | — |
| `env` | desktop / mobile | `'mobile'` | （脚本侧未依赖） | — |
| `EVENT_NAMES` | inited / request / updateAlert | 同官方三事件 | ✅ 用 inited + request | 合规；**updateAlert 未使用（见路线图 P1-5）** |
| `send(inited)` | `{sources}`；sources 键 kw/kg/tx/wy/mg/local；type 固定 `music`；非 local 的 actions 固定 `['musicUrl']`；local 可 `['musicUrl','lyric','pic']`；qualitys 有效值 `['128k','320k','flac','flac24bit']` | 按 `supportSources/supportQualitys` 白名单过滤上报 | ✅ 5 平台 × 按真实能力裁剪的 qualitys | 合规 |
| `on(request)` | 回调 `({source, action, info})` 必须返回 Promise；musicUrl 返回 HTTP URL | 事件桥接 + Promise 链 | ✅ `getUrlWithFallback` 全链 Promise | 合规 |
| `info.type` 语义 | 标准音质名 128k/320k/flac/flac24bit；源内部再映射到接口参数（官方示例：`qualitys = { kw: { '128k': '128', ... } }`） | 透传标准名 | ✅ 本仓库 `QUALITY_TO_X` 表即此模型 | 合规（也是 P2-1 收敛 magic number 的官方依据） |
| `lyric/pic` action | 仅 local 源 | 仅 local | 非 local 不涉及 | — |
| `lx.request()` | `(url, {method, headers, body, form, formData, timeout}, cb) → cancel` | 同官方 + **扩展 `binary` 选项** | ✅ httpRequest 语义一致 | 合规；binary 未用到 |
| `lx.utils` | buffer / crypto(md5, randomBytes, aesEncrypt, rsaEncrypt) / zlib | 官方移动版子集：**zlib 未实现**；buffer 仅 base64/hex/utf8；aes 仅 cbc/ecb | 仅用 md5 → 无依赖风险 | 合规 |
| 移动版宿主 API | **仅 `setTimeout/clearTimeout`**；内置属性冻结（可扩展新属性，不可改写） | 同官方；**preload 未注入 console** | ⚠️ **代码依赖 `console.log/warn/error`（LOG_ENABLED=true，主路径调用）→ 移动端真机可能抛 ReferenceError** | **风险，见缺陷 D11** |
| 移动版 `inited` | 无 `openDevTools` | 无 | 未传 | 合规 |
| `updateAlert` | 源 v1.2.0+：`{log≤1024, updateUrl≤1024}`，每次运行仅一次 | 支持；**fork 实现：第二次调用 `reject(new Error('The update alert can only be called once.'))`** |  ⛔ **已停用（v16.5.1 按用户要求关闭：每次加载/导入不再弹更新提示，见 @description）** | 合规 |

**合规结论**：本仓库与官方协议（移动版 v2.0.0）**完全对齐，无分叉**；fork 的扩展点（`binary`）不影响脚本侧。协议层无需返工；`updateAlert` 发版通知已按用户要求停用（v16.5.1，见九章）。

## 七、升级优化规划（2026-10-29 实证重订）

> 原则：**播放正确性 > 可用性 > 性能/体验**。每轮迭代一个小版本，改动集中、实测后发布到 Release 页。
> 本版规划基于截至 v26.3（2026-10-29）的实证：v12~v26 系列规划已全部落地（并入 v12.0~v26.3 版本史），
> 剩余未完成项收敛为 **v27 系列（新候选实证接入）→ v28（自动健康日报）→ v29 系列（App 配合项）**（无服务器主线）；多项候选经实证判否（见下）。

### 实证结论（截至 2026-10-29）

| # | 实证 | 结论/落地 |
|---|---|---|
| E1+E3+E10 | 星海后端 `yy.kxwa.top`（R85 上游 v3.2.23 官方新域）实测 kw 128k/320k/flac 三档 code 200 → 链 `206 audio/x-flac 55397039B`；旧 yy1/yy.zddyr.top 已被注册局 serverHold | ✅ 已落地：xinghaiBackend 沿用 kw flac/320k 接入，高音质双源冗余（D3 闭环）；域名迁移见 K44 |
| E2 | `api.xcvts.cn`（溯音咪咕上游）pdone 可用；本仓库历史 502 = 出口 IP 维度封禁 | ✅ **2026-10-29 实测判否**：接口业务层 502（IP 封禁未解除）、Juhe mg 400（上游不可用）→ mg 真源恢复待上游解封，mg 平台走溯音酷我搜索兜底不受损 |
| E4 | 长青系/ikun/聆川/Huibq 异常或失效 | ✅ 维持关闭；这些方向不再投入（v25.7 探测清单已过滤手动关闭/默认关闭源） |
| E5 | pdone 观测层/协作层模板 | ✅ 已落地：v13.x 冒烟+CI+每日巡检健康表；AGENTS.md 协作规范 |
| E6 | updateAlert（官方源协议） | ✅ 已实施后停用（v16.5.1 按用户要求关闭发版弹窗） |
| E7 | 生态大源 333KB 混淆 | ✅ 差异化：可读性+可协作性为本仓库护城河，不追大源 |
| E8 | 第三方评测：接口端点突然失效是公认风险 | ✅ 接口生命周期管理（增/活/衰/替）已制度化；自动摘死源 v26.1 已交付（播放连续失败即摘除，探测/半开试探自动复活） |
| E9 | 本仓库定位 = App 内置为主的私有源 | ✅ README 已明确；对标 pdone 生态 |
| E11 | App 日志系统重建完成（b63~b71：4 类日志 error/source/diagnose/debug，双通道公共+私有） | ✅ 消费端就绪 → v26.0 音源侧日志增强有承载 |
| E12 | 子源透出链路两轮修复（App b72 preload 透传 subSource + b73 index.ts 透传 onSource）——历史多轮修复均未达此层 | 🟡 端到端已通（诊断日志「子源=溯音酷我」）；**回归用例待补** → v26.3 |

### 已实施路线图（v12~v25 全量，供回归定位）

| 系列 | 已实施版本（Release tag） |
|---|---|
| v12 | v12.0（kw 高音质双源）/ v12.1~12.3 并入 v13.4（失败缓存差异化/决策日志/updateAlert） |
| v13 | v13.4（配置化；v13.0~13.3 工程化并入） |
| v14 | v14.0（失败原因结构化）/ v14.1（健康权重）/ v14.2（竞速匹配校验）/ v14.3（分级探测+休眠复活） |
| v15 | v15.0（歌词/封面透出）/ v15.2（统计快照） |
| v16 | v16.2~v16.5.1（数据驱动：死源建议/健康面板联动/管理能力/发版弹窗停用） |
| v17 | v17.0（失败归因分离）/ v17.1（音质分档）/ v17.2（429 退避） |
| v18 | v18.0~v18.1（Juhe 源族扩充） |
| v19 | v19.0（健康排序）/ v19.1（调度限速）/ v19.2（探测自适应） |
| v22 | v22.0（配置化治理） |
| v23 | v23.1（发布前自检门） |
| v24 | v24.0（音质协商链可观测） |
| v25 | v25.0~v25.11（Juhe 治理/健康审计/子源透出/沙箱兼容） |

### v26 系列 — 收尾未完成项（无服务器，实证驱动）

| # | 任务 | 方案要点 | 实证依据 | 验收标准 |
|---|---|---|---|---|
| v26.0 | **音源日志增强** | 解析决策/竞速过程/音质降档原因/失败归因更多可观测点进 source.log；配合 App「音源日志」「运行诊断」按钮自查 | E11（App 日志系统已就位） | 一次失败可从音源日志定位到具体子源与原因 |
| v26.1 | **自动摘死源** ✅ 已交付（2026-10-29） | 真实播放连续失败≥3 次 → 自动摘除出竞速链（不等探测周期）+ 快照 playDead 状态 + 三路复活（播放成功即时解除 / 探测通过解除 / 冷却期满半开试探）；与 manualOff 分层；USER_CONFIG.playDeadReviveMs 可调冷却（默认 5min） | 主链路验证 9/9 + 半开试探专项 5/5；T31 固化，冒烟 31 组全绿 | 死源自动不参与竞速（链过滤打点可见）；探测源探测通过复活；非探测源（128k 兜底）半开试探复活 |
| ~~v26.2~~ | ~~yunmge kw 备胎实测~~ ❌ 已判否（2026-10-29；**2026-12-23 加注更正：`api.yunmge.com/api/song_kuwo` 实测可用，已接入为 `yunmgeKw`（v10.3.0），旧判否基于实体定位误判/旧域名不可达，原文保留**） | yunmge 实体为 Gitee 组织「云萌阁」，仅 1 个 PHP 短视频解析仓库（非音乐 API、需服务器）；GitHub 无此项目、相关域名不可达 → 不存在可实测 kw 上游 | 实体定位 + 多平台核实（Gitee/GitHub/域名） | 无音乐上游可接入，从规划移除（见 v10.3.0 更正） |
| v26.3 | **生态扫描制度化 + 子源透出回归** ✅ 已交付（2026-10-29） | `scripts/ecosystem-scan.js`（控制台/--json）抓 pdone 健康表交叉对比，自动产出新候选（pdone 可用未接入）/失效清单，纳入 AGENTS 迭代协议与测试清单；子源透出链音源侧冒烟已覆盖（成功/缓存/verified/兜底/Juhe/降档/tx 共 10+ 处 subSource 断言） | 真实抓取 pdone health-state.json（health-status 分支）跑通；子源冒烟覆盖确认 | 扫描自动产出候选清单（本轮实测产出 6 候选：fish/helloworld/hyw/jiexiang/lx/qdy）；子源透出回归全绿 |

> **mg 真源恢复**：2026-10-29 实测判否（溯音咪咕 502 IP 封禁未解除 + Juhe mg 400 上游不可用），已从 v26 系列移除；mg 平台走溯音酷我搜索兜底（128k）不受损，待上游解封/恢复后再评估。

> **tx 恢复**：持续跟踪上游——`oiapi.net/api/QQ_Music` 连续 5 天 403（2026-11-01 已进「死源建议」）；`oiapi.net/api/Music_163` 与 `/api/Kuwo` 仍可用。修复即解禁——触发条件驱动，不占固定版本号。

### v27 系列 — 新候选实证接入（2026-10-29 定稿，源自 v26.3 生态扫描）

> 背景：v26.3 生态扫描真实跑通（2026-10-29 数据），pdone 每日 CI 健康表产出 **6 个新候选**（可用、本仓库未接入）：fish / helloworld / hyw / jiexiang / lx / qdy。
> **接入规则（实证铁律）**：每个候选先抓 `latest.js` 分析上游 → 真实取链 → CDN Range 206 + 魔数/码率校验 → 通过才接入 kw 链（注册 SOURCE_HANDLERS + 探测配置 + 音质映射 + 冒烟用例）；不可用/无音乐上游即实证判否删除，继续下一个。**禁止凭 pdone 状态直接接入。**

| # | 任务 | 方案要点 | 验收标准 |
|---|---|---|---|
| ~~v27.1~~ | ~~候选 fish 实证~~ | ~~抓 pdone fish/latest.js → 分析上游 → 取链实测~~ | ❌ **已判否**（2026-10-29，见"已判否的候选"）：fish v1.9.0 混淆源码运行时加载成功（五平台上报），但取链与后端 haitangw 协议脱节——后端给可用直链脚本不用，官方接口被 -462 风控，kw 内部音质校验失败；端到端不可用 |
| ~~v27.2~~ | ~~候选 helloworld 实证~~ | ✅ **已交付**（2026-10-29）：kw 全链端到端实证通过——mock 宿主加载成功上报五平台；kw flac/320k 真实返回 car-er.kuwo.cn 直链（Range 206 + `audio/x-flac` + 魔数 fLaC 校验通过）；接入 kw 链与星海后端并列高音质竞速（convert_url_with_sign + haitangw v1 双通道，128k/320k/flac 三档，flac24bit 按服务器实际降级交付），探测/开关/健康全链路注册。详见"候选接入记录"节 |
| ~~v27.3~~ | ~~候选 hyw 实证~~ | ✅ **改为全面审计修复版已交付**（2026-10-30）：S1 三源+helloworldKw 内部缓存返回类型统一为裸 URL（旧包装对象被 validateUrl 拦截，缓存后跨平台取链 0ms 秒失败——含 v27.2 新源同源缺陷）；S4 wy 封面取 `songs[0].album.picUrl/blurPicUrl` 回退+补移动 UA；S5 probe.js 正则悬空 `|` 恒真修复 + ecosystem-scan.js 源表动态提取防漂移（probe 正则补 kuwo 关键词，保 helloworldKw 主通道纳入巡检） | 冒烟 32 组全绿 + L2 自检 + 真实网络复验（S1 缓存命中 0ms 返回裸 URL / S4 封面 107ms 拿到） |
| ~~v27.4~~ | ~~候选 hyw 实证~~ | ✅ **改为健康分 10 分制输出已交付**（2026-11-01 插队）：快照 `healthScore` 0~1→0~10（一位小数）——内部评分/排序/熔断不变，仅输出 ×10 换算；App Health.tsx 一位小数 + 阈值同步（≥3 绿 / ≥−5 默认 / <−5 红） | 语法 + 冒烟 32 组 + L2 自检全绿 |
| ~~v27.5~~ | ~~候选 hyw 实证~~ | ❌ **已判否**（2026-10-30）：HYWmusic v1.2.0 脚本未混淆、协议规范、内置卡密，mock 宿主加载上报 10 平台；但后端 `103.79.184.97` 全端点 http/https 多轮重试均 nginx 502（非 JSON）——脚本协议层无问题，系后端服务器当前不可用。后端恢复可重评（触发式待办） |
| ~~v27.6~~ | ~~候选 jiexiang 实证~~ | ⚠️ **实证通过但不整体接入**（2026-10-30）：杰翔聚合 kw 窗口竞速真实可用（flac/320k 直链 206+魔数通过），但成功通道走星海 zddyr——已由 xinghaiBackend 接入，零增量；独有新源（流媒体 404/笒鬼鬼 521/妖狐失效/聆澜 401 卡密）全不可用，整体并入膨胀 91KB+重复外呼。留档 |
| ~~v27.7~~ | ~~候选 lx 实证~~ | ❌ **已判否**（2026-10-30）：独家音源 v7 Unicode 混淆，加载上报 6 平台；但后端 88.lxmusic.中国 对 /rconfig、/v4s/url 返回 403「脚本完整性验证失败」——防搬运完整性校验，原始脚本+正确签名也被拒，提取改写进 lx-source 必然破坏完整性、后端不可复用 |
| ~~v27.8~~ | ~~候选 qdy 实证~~
| ~~v27.9~~ | ~~候选 huanyin 实证~~ | ❌ **已判否**（2026-11-05，v8.1 候选实证半自动化首用）：幻音 v3 未混淆、协议规范、mock 加载上报 4 平台（tx/kw/wy/mg）、无需鉴权；但 tx/kw/wy 取链走 `music-dl.sayqz.com` **DNS 已失效**（域名死亡），mg 走 `api.xcvts.cn` 返回业务 502「咪咕搜索接口均不可用（IP 被咪咕限制）」——后端依赖双失效，端到端不可用。上游恢复可重评（触发式待办） | | ❌ **已判否**（2026-10-30）：全豆要 v9.3 未混淆，架构与本仓库雷同；但唯一成功通道 oiapi 溯音返回的 kw-er.kuwo.cn 签名链连续多次/多请求均 410 死链（oiapi 接口 200 但产出 CDN 失效），其余上游 huibq DNS 失效/gdstudio 400 无新通道。对照本仓库同曲走 helloworld 拿 car-er 206 健康 |

### v28 — 自动健康日报（重编号：原 v23.0）

> 背景：`docs/probe-history.jsonl` 行数持续增长（不写死——用 `wc -l docs/probe-history.jsonl` 实时查询），每日巡检持续写入，2026-10-28 起，v16.0 近 7 日聚合口径 + v17.0 失败归因口径均已就绪——自动化条件成熟。

| 版本 | 任务 | 方案要点 | 验收标准 |
|---|---|---|---|
| v28 | 自动健康日报 | CI 每日汇总各源 7 日成功率/均时/健康分（v17 归因口径）写入 `docs/health-daily/`；连续 3 天真故障率超阈值的源自动生成"摘除建议" | 日报自动生成可读；摘除建议与 v26.1 摘死源机制互为补充 |
| v28.1 | 健康日报重写（v8.10.5，脚本级） | ①端点清单改由 `scripts/endpoint-registry.js` 单一维护，probe 正则抽取降级为**漂移校验**（源码有、表未登记则告警）②只对 `SOURCE_TOGGLES === true` 的源判定，关闭源静默归档 ③`param` 类端点（裸探测缺参恒 4xx）不参与判定 ④与前一有数据日做变化检测，只报翻转/成功率突变 ⑤每条结论给动作出口（改哪个文件的哪个开关） | L1 冒烟 T58（sources 与 SOURCE_TOGGLES 对齐）/ T59（登记表不得残留源码已删端点）；同一份数据摘除建议 7 条 → 1 条；告警通道：`需处理` 非空时开 GitHub Issue（本仓 Issues 2026-11-08 启用），Issues 不可用则退化为 step 失败触发邮件 |
| v28.2 | 巡检链路可信度修复（v8.10.5 续，脚本级） | ①**时间口径统一**：probe 写历史与 README 日期改用北京日期（原 UTC——CI cron `0 20` UTC 触发时，历史记 day N、日报查 N+1，"当天"恒缺数据）；历史写入改**原子写**（临时文件 + rename）②**今日无样本不冒充判定**：当天 0 样本的端点归 `no-today` 不参与判定，数据断档在首屏显式警告 ③**小样本不进「需处理」**（除非已连败 3 天）④`reason` 的换行/竖线净化，防打断 Markdown 表格 ⑤告警器输入异常 `exit 1`（原缺文件/handle 非数组都静默 `exit 0`）⑥90 天清理覆盖 `.json`（原只清 `.md`，孤儿堆积）⑦**登记补全**：changqing×3 / nianxin×1 / wyOuter 共 5 条；新增 T60「启用源零登记即红」⑧CI 不再 `|| true` 吞错（probe 只放行 exit 2、health-daily 失败即红、recheck/push/ecosystem 写 job 摘要），`git add` 补 `README.md` 并由自检规则锁死 ⑨`docs-audit` 纳入 ci.yml 组数校验 | 日报"参与判定"随真实样本变化；README 音源表能真正提交；任一巡检脚本崩溃 CI 必红；启用源不再对日报失明 |
| v28.3 | 巡检基准日与日期口径（v8.10.6，脚本级） | ①**T7 基准日按端点**：`health-daily.js` 新增 `prevDataDate()`，变化检测改用「该端点自己上一次有数据日」而非全局倒数第二天——原实现下，端点中间缺样本时`lastOk=null`，真正的翻转（可用→失败）不报 🔴，反被降级成一句「窗口成功率 100%→50%」的 pp 变化；②**F01 残留补修**：`health-daily` 默认日期由 `toISOString()`（UTC）改为 `todayCN()`（北京），日期实现收敛到新建的 `scripts/cn-date.js`（probe 同步改为 require）；③json 增 `prevDateMode`/`prevDates` 便于排障 | 合成「11-01 可用 / 11-07 缺样本 / 11-08 失败」序列：改前只出 🟡 pp 变化，改后出 🔴「11-01 可用 → 11-08 失败」；真实历史复跑与 CI 版 **diff 为空**（无回归）；北京 00:10 / 07:50 边界下旧写法确实差一天、新写法正确 |
| v28.4 | 巡检判定口径补漏（v8.10.7，脚本级） | ①**T2 `anti.s` 改 payload**：实测该接口对任何请求都回 206（缺参正文 6B `failed`），裸探测必然假绿；改为带 `type=convert_url` 取链 + `^https?://` 匹配 + `rangeOk` 真下载校验；②**T6 窗口改日历日**：由「最近 7 个有数据日」改为「目标日往前 7 个日历日」，避免断档时窗口静默老化到两周前 | T2：`probe --json` 输出 `payload:true`（改前无此字段、历史 32/35 恒绿）；T6：真实数据整份日报 diff 为空；断档 4 天两种口径均参与判定 0（不判死）；中间态样本 17→14（符合 7 天语义）；③**历史写入 payload 字段**：原 appendHistory 只落 6 个字段，payload 在写盘时丢失，无法追溯该端点是否真做过取链校验，改为有则写、无则略；④**payload 端点 fail-closed**：registry 声明 kind=payload 却无 PAYLOAD_CHECKS 实现时，probe 打 `::error::` 并 exit 1（防校验被撤销后静默退化回假绿）；⑤按同一断言补了 4 个既存缺口：huibq（真取链，从假绿转真实）、suyinQQ/gdWy（当前不可用，判死）、juhe×5（识破 `200 OK` 空壳 HTML） |
| v28.5 | 403/429 分级与自动升级（v8.10.10） | ①`403`/`429` 先归「观察」（服务器活着但拒绝，多见于巡检出口 IP 被拦截），备注写明「非必然用户不可用」；②设自动升级：连续失败 ≥5 天或成功率 <20%（样本≥20）→ 回升「需处理」；③日报首屏加「巡检出口」说明 | 三场景：真实数据（403·2 天·25%）需处理 0 条；合成 5 天全 403 → 1 条；合成 403 且 9.5% → 1 条 |
| v28.6 | 探测 id 修正（v8.10.11） | `gdWy` 的 payload 校验原写死 `id=186016`，而该 id 已被仓库自己标注「周杰伦 VIP 无 url 已排除」→ 端点无论好坏都判死。改用已验证出真实 mp3 的免费歌 id（2652820720 / 347230）双 id 兜底 | 改后 `gdstudio` 实测 `ok:true payload:true`（1068ms 真取到链）；但本机直连仍出现 403/503（403、403、503、200@4519ms），说明该端点自身不稳定，日报列「需处理」正确 |
| v28.7 | 巡检链重构：口径单一真相（v9.1.4，2026-11-20，脚本级，不改产物） | ①`ok` 改为**端点级最终结论**（`httpOk && payload`），新增 `httpOk`/`httpReason` 保留 HTTP 层事实——旧实现 payload 失败仍记 `ok:true`，`README_HEALTH` 与同日日报结论相反（实测历史 90 条矛盾记录：README 写 `PAYLOAD_NO_URL 失败`、日报写 `94.3% 正常`）②成功率统一**探测级**（`rateRaw` + `wilsonLow`），天级只留「可用天」辅助列，不再出现同端点同一天两个数字 ③param 类（带 `{id}`/`{level}` 模板）**一律不判可用**、也不再显示成功率（裸 GET 会被服务器当普通请求回 200/302，实测 `musicapi.haitangw.net`、`music.163.com/song/media/outer`）④`scripts/lib/history.js` 把归一化/读写/窗口统计/Wilson 收敛成单一实现，probe 与日报共用（删两边各一份约 80 行）⑤`scripts/lib/probe-songs.js` 五平台《晴天》271s 单一真相，替代 4 份手写歌单 ⑥`scripts/lib/source-host.js` **provider 驱动取链**，`PAYLOAD_CHECKS` 从 9 条手写 `getUrl` 降为 9 条 `{key,src,plat,expectSec}` 声明（修 suyin163「源已修三形态、探针仍只认 `data[0].url`」）⑦旧口径记录标 `mixedProviders`，不参与成功率/连续性 ⑧`consecutiveFail` 改**全历史**（旧值被 7 天窗口锁死，与 escalated 阈值 7 卡死）⑨工具端点从「正常/观察」表降为表后脚注 ⑩关闭源不再发真实取链 + 下 1KB 音频 ⑪`probe.js` 结尾先排空 stdout 再 `exit`（旧进程写完产物仍挂 11 分钟不退，CI 会等到 job 超时；裸 `process.exit` 又会截断日志）；⑫**仅试听降级**（2026-11-20 用户口径）：juheTx 对《晴天》稳定 60.1s 试听、上游对 10 首免费歌全 `NOT_FOUND`，故「仅试听」判**可用但受限**（`fragment:true` + 实际时长），日报单列且不进「需处理」——音源本体的 `PREVIEW_FRAGMENT` 会拦截并换源，用户听不到 | 真实 `probe --reps=1` 三轮：`suyin163 OK`（payload 通过，改前恒 `PAYLOAD_NO_URL`）、`juheTx PAYLOAD_FRAGMENT`（新发现它只出试听片段）、9/12 可用；`tg-truth` 口径全一致、`f-repo` 57/0、`docs-audit` 0 待处理、`v9-gate[fast]` 通过 |
| v28.8 | 失效源退役标记（v9.1.5，2026-11-21，注释级、产物字节变化） | 三个待退役源给出定案证据并写进 `src/core/35-source-switch.js` 注释：①`suyinQQ` 端点级下线——`oiapi.net/api/QQ_Music` 返 `404` + `code -13001`「接口不存在或已下线」，`br=4/5/7` 三档响应完全一致（296/130/51ms），原注释「11-11 实测 HTTP 403」已被上游演进覆盖；②`suyinMigu` 真实上游是 `api.xcvts.cn/api/music/migu`，返 `200` + body `code 502`「服务器 IP 可能被咪咕限制」，《海阔天空》《晴天》两首一致（162/140ms）——**`oiapi.net/api/Migu` 同样 404 但不在该链路上，不据此定案**；③`huibq` kw/wy 双档 `HTTP 503`（1424/915ms），保留默认关闭待上游复活。不加 `retired` 字段：`SOURCE_TOGGLES` 只支持布尔，新增字段会牵动 `schema-parity` 与 Y9/Y16 契约。行为零变化，产物 366678→367386 bytes，按发布口径升版本 | `source-audit --quick` 15/15；`probe` 三源状态与注释一致；`self-check` `@version=9.1.5`；`provider contract` 16/0；`f-repo` 57/0 |
| v28.9 | 源级能力备档（v9.1.6，2026-11-21，K03，行为变更） | 旧实现备档 key 是 `${platform}|${mid}`，`getUrlWithFallback` 直接把它压成整条链的起点档——一个源在这首歌给过 128k（`fallbackRace` 命中即停，其它源根本没被请求）就让平台级备档记成 128k，下次请求 flac 时整条链从 128k 起，同平台能给 flac 的源永远没机会。修法：①新增 `qualityCeilingBySourceMap`（`${platform}|${sourceId}|${mid}`）与 `getQualityCeilingBySource()`，`noteQualityCeiling()` 增第 5 参 `sourceId` 先写源级（沿用 K01「同档未过期不续期」）②`buildSourceChain(platform, quality, songInfo)` 增第 3 参，按源级备档剔候选（`songInfo` 缺省不过滤，冷启动预热等内部调用不变）③删除平台级压低起点的旧逻辑，`qualityCeilingApplied` 保留但恒 false（契约不变）④链空诊断补 `source-quality-ceiling` ⑤`countActiveQualitySources`（K08）故意不改，它属能力声明层语义 | `quality-policy-v2` **13/0**（新增 QP13）；**红绿双向**：旧产物 `buildSourceChain` 两参、`getQualityCeilingBySource` 0 处，新产物三参、7 处；`provider contract` 16/0；`self-check` `@version=9.1.6`；`source-audit --quick` 15/15；产物 367386→369670→**379380 bytes**（K31 标签解析 + 32KB 探针 + `flattenSongInfo` + `anchors-contract` 入 `npm test`，R71/R71d/R71e 再各加一轮）；manifest 由 CI `sign-release` 于 run `44925546101` 重签为 `754e996`（379380 / `487606a8`），此前仓库内为 K31 旧签 `f79472e`（378819 / `9681214e`） |
| v28.10 | 巡检静态门禁修复 + 生态扫描硬超时（2026-12-05，脚本级，不改产物） | ①R79/R80 新增的 `yy1` 主域与 Audius 元数据是 `kind=payload`，但 `PAYLOAD_CHECKS` 未补 → fail-closed 自检从 11-24 起每天 `exit 1`，真实探测/日报/健康表/告警全被跳过（健康表停在 11-23）。补两条校验 + `probe-songs` 的 `au` 探测歌（QJpGKw/HELLO/192s），并给源码构造基址（`https://api.audius.co/v1`）加“子端点已登记即覆盖”判定。②`ecosystem-scan` 的 `fetchJson` 加覆盖 DNS 的硬超时；`main()` 写完显式 `exit`（加载 `lx-source.js` 的句柄会持住事件循环，实测 JSON 已写完仍挂满 6h）；CI job 加 10 分钟兜底 | 本地 `probe --reps=3 --assert-samples` exit 0（23 端点/15 判定/11 可用/69 样本）；`yy1`/`yy`/audius 全绿；`f-repo` 57/0、`docs-audit` 0/0、`v9-gate[fast]`、`self-check`、`npm test` 全绿；`ecosystem-scan --json` 0.32s 退出 |

### v29 系列 — App 配合的音源能力（两仓库协同，按需推进，需 App 配合）

> 背景：以下四项均需 fork App（`mobile-app`）配合。音源侧先做数据/接口准备，App 侧随 bN 编译落地；统一收敛本系列避免版本号碎片化。**一次 bN 构建可同时带多项。**
> 前提项（实证铁律）：带 ⚑ 的版本必须先做 L2 实测确认能力存在再开发。**设计口径**：v29.3 持久化归 App（存储+启动注入）、即时生效归音源（config action）；v29.4 历史序列由 App 侧跨会话缓存（音源内存重启清零）。

| # | 任务 | 音源侧 | App 侧 | 前提实证 | 验收标准 |
|---|---|---|---|---|---|
| v29.1 | 逐字歌词透出（原 v21.2） | wy lyric 补 ylrc 字段（无逐字回退 lrc） | 逐字解析 + 渲染 + 进度联动 | ⚑ 网易接口 yrc/逐字字段实测；App 解析器逐字能力 | 逐字与音频进度同步 ≤±200ms；无逐字回退 lrc |
| v29.2 | 平台级降级状态（原 v24.1） | 快照平台级状态（全子源失效 + 兜底平台名） | 面板显示"平台级降级：正在用 xx 兜底" | 无 | 全源失效显示标记；恢复自动消失 |
| v29.3 | 配置热更新（原 v22.1） | config action（运行时读/改 USER_CONFIG） | 配置 UI + 本地持久化 + 启动注入 | 无 | 改配置即时生效；重启后保留 |
| v29.4 | 健康趋势图（原 v20.1） | 历史快照导出接口（时间序列） | 面板历史曲线 + 跨会话本地缓存 | 无 | 多会话曲线可见；重启历史保留 |

### ~~v9 系列（播放链路协同）~~ — ❌ 已全部放弃（2026-11-05 用户确认；完整设计归档见 docs/ARCHIVE_OLD_TAGS.md；**v9 编号已由下方跨仓库工程协同系列复用**）
### v8.1 —（候选实证半自动化 + ikun 源复活）

> 候选实证半自动化（原 v10.3 前移并入，2026-11-05 用户确认不开 v9 系列）；ikun 源复活（2026-11-06）。

> 背景：生态扫描（v7.0）每周自动产出候选清单，但候选接入仍全人工。v8.1 把"实证报告草案"自动化（mock 加载 + 静态提取），L2 真实取链仍人工。

| # | 任务 | 涉及仓库 | 实现要点 | 验收标准 | 状态 |
|---|---|---|---|---|---|
| **v8.1** | 候选实证半自动化（原 v10.3 前移并入） | 音源 | `scripts/candidate-audit.js`：输入候选脚本 URL → 自动抓取 + mock 加载验证 + 静态提取（API_BASE/音质表/actions/鉴权/可读性）→ 输出 Markdown 实证报告草案；混淆源标注需人工 | 新候选出实证报告草案；混淆源正确标注 | ✅ 已完成（2026-11-05） |
| **v8.10.4** | 可播校验错误码修复：超时/网络异常不判死链 + LINK_EXPIRED 补 code | 竞速链路 + 断路器 | ①`isAudioPlayable` 超时/网络异常改抛原码（NETWORK_TIMEOUT/NETWORK_ERROR/SERVER_ERROR/RATE_LIMIT），仅 LINK_EXPIRED 仍返回 false 判死链 → 弱网改走 180s 熔断 + 半开探针自愈；②三处 LINK_EXPIRED 抛错补 `err.code`，使 410 真正计入 `byQuality.linkExpired`（档位短路判据）与 1min 失败缓存；冒烟 55→57 组（T56/T57），均 red-green 验证 |
| **v8.10.3** | 全覆盖审计 15 项隐性缺陷全修 | 竞速链路 + 断路器 + 缓存 + 健康探测 + 文档 | 全覆盖审计修复（2026-11-07）：①`probeSingleSource` 形参 `cfg` 遮蔽全局 `cfg()`（huibq 唯一冷启动源探针 100% TypeError、请求从未发出）；②429 不再计入 `byQuality.fail`/成功率分母 + 半开遇 429 收口；③降档按**实交付音质**入缓存槽；④失败缓存命中还原代表性 `code`；⑤平台分组改由竞速链生成（消除手写清单漂移）；⑥探针通过一并复位断路器/限流；⑦末档预算上界显式钳制；⑧`validateUrl` 返回 `trim` 后 URL；⑨320k/128k 单档预算 4s→5s 对齐单源超时；⑩删死键 `raceOverallTimeoutMs`、暴露 `raceBudgetMs`；⑪huibq 假成功判据单点化并补进探针；⑫lingchuan 补 `platforms` 声明；⑬A19 备注 20→144；⑭冒烟新增 T50–T55（回退必红）共 55 组 | `node --check` + 冒烟 55 组全绿（T50–T55 回退必红） | ✅ 已完成并推送（2026-11-07，`47f527a`；计划回填 `79ffb01`） |
| **v8.10** | 分档预算 + 冷启动豁免 + 缓存分级 + 快照扩容（5 条全做） | 竞速链路 + 健康探测 + 缓存 | 分档预算 flac6s/320k4s/128k4s + 末档保底 3s + 冷启动探针 30s 超时与豁免自动关闭 + 短路窗口 6h→1h + 高音质缓存分级 TTL（flac/320k 30min）+ 历史快照 60→144；USER_CONFIG 新增 5 键 | 冒烟 48 组全绿（v8.10.2 起 49 组） | ✅ 已完成（2026-11-06） |
| **v8.8** | 竞速引擎改造（6 条全做） | 竞速链路 | `raceFirst` 改 launcher 分批错峰并发 + `raceDeadline` 跨档共享 12s + `isQualityHopeless` 档位短路（6h 探路）+ `warmUpColdStartSources` 冷启动预热与 8s 超时 + gdWy `batch:2` + `verifiedPending` 精确等待；USER_CONFIG 新增 7 键 | 冒烟 43 组全绿 | ✅ 已完成（2026-11-06） |
| **v8.7** | huibq 假成功治理 | 音源 | `huibqGetUrl` 增加 msg 失败词判定（无法获取/失败/错误/不存在/无效→NOT_FOUND）；原因：实测上游对拿不到的平台仍返回 code=0 + 可播错链（panspace 酷我 206），旧逻辑会静默播错歌；冒烟 T39 固化 | 冒烟 39 组全绿 | ✅ 已完成（2026-11-06） |
| **v8.6** | huibq 默认开启（A 方案） | 音源 | `SOURCE_TOGGLES.huibq` false→true；五平台链尾兜底（`buildSourceChain` 已有 push，无需改编排）；探针自动托管；冒烟 T38 固化（默认开启 + kw/wy/tx/mg/kg 链含 huibq + 探针在册）；文档/基线同步 | 冒烟 38 组全绿；自检通过 | ✅ 已完成（2026-11-06） |
| **v8.5** | 巡检工具与监控口径升级 | 工具+音源 | ①新增 `scripts/source-audit.js`（35 组逐源真实取链巡检，`--only=`/`--json`）②新增 `docs/SOURCE_AUDIT.md` 基线（21/35 状态表 + 不可修归档，巡检后对照更新）③`probe.js` 取链型端点二次校验（真实取链 + Range 可播；429/503 退避≈限流不判死；xcvts 假✅→真❌）④huibq 探针补齐 ⑤EXCLUDE_DOMAINS 移除 ikunshare | source-audit 可独立跑；probe 本地 11/15（xcvts 正确转失败）；冒烟 37 组全绿 | ✅ 已完成（2026-11-06） |
| **v8.4** | 全源全接口深度巡检修复 | 音源 | 35 组逐源真实调用：①suyinKuwo 128k br=7→9（br=9 唯一可播，flac/320k VIP 死链；探针 128k 路同步）②xinghaiBackend 去自定义 X-Token 匿名适配（无效 token 上游 403"请使用官方版本"，匿名 200 受 QPS 限；fn+探针同步） | 可用 15→21/35；冒烟 36 组全绿；剩余失败均为上游死/受限（已默认关或归档） | ✅ 已完成（2026-11-06） |
| **v8.3** | ikun 默认开启（A 方案） | 音源 | `SOURCE_TOGGLES.ikun` false→true：公益版免卡密默认可用；kw 链尾兜底 + 探测自动托管/失败自动关/恢复自动开自愈闭环；健康面板 kw 分组补 ikun | 默认状态（不 toggle）kw 128k 由 ikun 交付真链 206 可播；重启/重载后仍是开启 | ✅ 已完成（2026-11-06） |
| **v8.2** | ikun 探针接入 + POST 探测修复 | 音源 | `buildProbeConfig` 补 `ikun` 探针（POST `/music/url` 固定歌 kw 128k、code200+url 非空+Range 可播、tier=secondary）；修复 `probeSingleSource` 包装只透传 url/headers/check 漏 `method`/`body`——juhe 五源与 ikun 等 POST 协议型源实际发 GET（404/405 误判失败） | 开启后探针 POST 真实出链、健康分正常（实测 5.6）；关闭状态不探测不白探 | ✅ 已完成（2026-11-06） |
| **v8.1** | ikun 源复活 | 音源 | 上游换域 `api.ikunshare.com`→`c.wwwweb.top`、接口 GET `/url`→POST `/music/url`（body `{source,musicId,quality}` + `X-Api-Key`，公益版留空）；url 输出 https 升级 | 端到端实测：mock 宿主 kw 128k 请求（其他源全失败）→ ikun 交付真链 206 audio/mpeg 可播；死域名 sayqz/lingchuan 归档 + probe 排除 | ✅ 已完成（2026-11-06） |

### 已判否的候选（2026-10-29 三层实证，不再投入）

| 候选 | 判否依据 |
|---|---|
| **xm（汽水音乐）平台扩展** | ① 上游实测：music.douyin.com 搜索接口 404/Not Found，无公开稳定接口；② App 端 `xm.js` 为官方空壳（55 行占位，搜索/榜单/播放全 reject，官方原版同为空壳从未实现）；③ 业务闭环：自定义音源协议无搜索 action，App 无任何渠道产生 source=xm 的歌 → 上报即死代码 |
| **mg 真源恢复** | 2026-10-29 实测双路线失败：① 溯音咪咕 `api.xcvts.cn/api/music/migu` HTTP 200 但业务层 `code:502`（IP 封禁未解除）；② Juhe mg `api.music.lerd.dpdns.org/mg` HTTP 400（上游不可用）。待上游恢复后再评估 |
| **自建 API 网关（v14.0 方向）** | 需一台服务器，违反"无服务器"定位；触发条件维持：第三方源月度失效 ≥2 次 或 用户确认可长期维护服务器 |
| **fish（鱼源，fish_music v1.9.0，v27.1 候选）** | 2026-10-29 三层实证判否：① 加载层 OK——完全混淆源码（131KB/7 行，字符串全加密，静态零可读），mock lx 宿主运行时加载成功，上报 kw/wy/kg/tx/mg 五平台（musicUrl only，kw/tx 含 flac24bit）；② wy 链路脱节——后端 haitangw（`music.haitangw.cc/.net`）接口活着且返回**真实可用 FLAC 直链**（本机直测：HTTP 206、`audio/x-flac`、魔数 `fLaC` 校验通过），但 fish 脚本拿到后**不采用**，继续请求网易官方 `player/url`（2026-10-29 被 -462 验证码风控拦截，`url:null`）→ 酷我搜索跨源匹配失败（`strict cross-source match failed: no match`），wy 晴天/演员均如此；③ kw 链路校验失败——`convert_url_with_sign` 接口 16 连发（4 source×4 音质档）全部真实返回 url（2000kflac→flac、320kmp3→mp3），但 fish 内部判定 `kw nuoweida failed: no url`（请求 flac24bit 被服务器降级 128k，音质校验不匹配）。结论：**脚本取链逻辑与其后端协议脱节**（后端响应格式/音质期望不符），端到端不可用；pdone 健康表"可用"= 服务器 IP 直测后端接口，不等于脚本可用。**判否删除，不接入** |

---

### 2026-11-08 全网生态扫描重评

> 背景：candidate-status.md 自动探测到 hyw 后端恢复、huanyin 需人工核查 → 启动重评。

**重评结论：两个候选均维持判否，没有新的可接入源。**

| 候选 | 原判否原因 | 重评结论 |
|---|---|---|
| **hyw（HYWmusic v1.2.0）** | 后端 502 | 后端已恢复（http/https 103.79.184.97=HTTP 200），但首页显示**需要卡密**（"卡密总数/登录控制台"），非免费公益源 → 维持判否 |
| **huanyin（幻音 v3）** | 主域名 DNS 失效 + 咪咕 502 | 主域名 music-dl.sayqz.com DNS 仍失效；业务接口 api.xcvts.cn 已接入（suyinMigu）→ 无新增量，维持判否 |

> **2026-11-19 结案（两候选退出轮询）**：`recheck-candidates.js` 补了「人工结论层」——已结案的候选不再被单次探测结果反复拉回「🟡 需人工核查」。本轮实测：
> - **hyw → ⚪ 付费/卡密门（维持判否）**：业务 `GET /api/music/url?platform=tx&songmid=0039MnYb0qxYhV&quality=320k` 仍返回 **HTTP 401 / 业务码 401**（`cardKeyRequired`），首页偶发超时也不影响该结论；
> - **huanyin → ⚪ 无新增量（人工结案）**：备用通道 `api.xcvts.cn` 咪咕 `HTTP 200 / 业务码 400`（接口活着但需参数），该线路**已由 suyinMigu 接入**，同一线路无新增平台/音质；主域名 `music-dl.sayqz.com` 仍 `ENOTFOUND`。
>
> 两候选均不再要求人工复核；探测仍每次照跑，证据照记（`candidate-status.md` 顶部时间戳即最近一次实测）。新增自检 **RC5**（人工结论优先于探测结果），实跑 `自检 5/5`。

> **2026-11-16 复评（hyw 二次，附实测）**：`candidate-status.md` 又报 hyw「🟢 已恢复-可重评」，逐项实测后**仍是付费门**——
> `GET https://103.79.184.97/api/music/url?platform=tx&songmid=0039MnYb0qxYhV&quality=320k` → **HTTP 401**，
> body `{"code":401,"message":"需要卡密才能访问，请在请求中携带 key 参数","received":{…,"hasKey":false,"cardKeyRequired":true}}`；
> 首页 `https://103.79.184.97/` 仍是 HTTP 200 且页面含「卡密总数 / 登录控制台」。**维持判否**。
>
> 顺带修掉误报的根因：`scripts/recheck-candidates.js` 原来只看「首页 HTTP≠502 就算恢复」，把付费门当成了恢复。
> 改法：hyw 探测增加**业务接口**（`type:'biz'`）一项，判据优先级改为「付费/卡密门 > 域名 > 业务出链 code 0/200 > 参数疑变 > 仅首页活着 > 死」，
> 新增状态 `paid`（⚪ 付费门-维持判否）。并给脚本加 4 条内建自检（RC1~RC4，红证即今天的误报形状：仅首页 200 必须判 `review` 而不是 `recovered`），
> 自检失败时进程 rc=1。实跑：`node scripts/recheck-candidates.js` → 自检 4/4、hyw ⚪、huanyin 🟡、rc=0。

**新发现但无法接入的源：**
| 候选 | 原因 |
|---|---|
| CHKSZ API（api.chksz.com） | 需要 apikey（付费服务），返回 401 "缺少 apikey 参数" |
| pdone / 洛雪科技独家音源 | 代码完全混淆加密（变量名 Unicode 乱码），私有 API 服务器 lxmusics/lx-music-api-server，非开源 |
| SixYin（六音） | 官网 www.sixyin.com 是软件下载站，不是音乐 API 服务 |
| 汽水音乐（qs） | 星海支持，但需单独开发新平台，当前 5 平台已够用 |

**核心结论：我们已经把能接入的、免费的、长期稳定的独立 API 后端都接入了（10 个）。剩下的要么需要付费/卡密，要么是聚合音源（我们已经有它们的后端了），要么是小项目随时可能挂。**

### 候选接入记录（实证通过，已接入）

| 候选 | 实证过程 | 接入方式 |
|---|---|---|
| **helloworld（v27.2，2026-10-29）** | ① 静态层：`helloworld/latest.js`（544 行，**未混淆**可读），kw 上游 = 酷我官方 `convert_url_with_sign`（rid 直取）+ haitangw v1 `resolve-url` 双通道；② mock 宿主层：vm sandbox 加载成功，上报 kw/wy/kg/tx/mg 五平台（kw 含 atmos/atmos_plus/master/hires 高档位，实际交付降级）；③ 端到端层：kw 晴天(rid=228908)——`musicUrl` 请求 flac 档返回 car-er.kuwo.cn FLAC 直链、320k 档返回 mp3 直链；CDN 校验 **Range 206 + `audio/x-flac` + 魔数 `fLaC` + Content-Range 全量 55MB** 通过；flac24bit 档被服务器降级 128k mp3（与 fish 同况，不影响接入——按实际交付音质）；wy 链路上游失败（网易官方 url=null + haitangw wy 503）属上游问题非脚本问题。结论：**kw 端到端可用，pdone"可用"标记属实** | 新增 `helloworldKw` 子源：kw 链与星海后端并列高音质竞速（128k/320k/flac 三档），convert_url_with_sign 主通道 + haitangw v1 备用通道；SOURCE_HANDLERS 注册（maxQuality=flac）、SOURCE_TOGGLES 默认开启、探测（convert_url 2000kflac code=200+url 非空）、健康统计、失败明细全链路接入 |

### 接口生命周期管理（横切主线）

> 核心思想：接口从出生到死亡全程被管理——**增有闸门、活有监控、衰有动作、替有路线**。

| 阶段 | 机制 | 现状 | 落地版本 |
|---|---|---|---|
| 增 | 接入闸门（默认关 → Range 206 → 两轮探测 → 真实播放才开） | ✅ 制度化（AGENTS.md + 测试清单） | — |
| 增 | 候选观察池（见下） | ✅ 已建立 | — |
| 增 | 例行生态扫描 | ✅ v7.0 已脚本化（scripts/ecosystem-scan.js，纳入迭代协议） | v7.0 ✅ |
| 活 | 运行时防护（断路器/Range 二次校验/失败缓存差异化） | ✅ 已有 | v1.0 ✅ |
| 活 | 分级响应（IP 封禁→换域/代理；接口 -403→跟踪；签名 410→短缓存；域名死→摘除标注） | ✅ 已有 | v1.0/v1.0 ✅ |
| 活 | 每日自动巡检健康表 | ✅ scripts/probe.js + CI 写回 README_HEALTH.md（v8.10.5：端点清单单一真相 `endpoint-registry.js`，日报只判启用源 + 变化检测 + 动作出口） | v2.0/v8.10.5 ✅ |
| 衰 | 健康排序降权（sortChainByHealth） | ✅ 已有 | — |
| 衰 | **自动摘死源**（播放连续失败→摘除，复活三路径） | ✅ v7.0 已交付（2026-10-29） | v7.0 ✅ |
| 衰 | 死源档案（函数保留 + 原因注释 + README 标注） | ✅ 已有 | 制度化 |
| 替 | 单点替换（双源并行 → 逐步切换） | ✅ v1.0（kw 高音质双源） | v1.0 ✅ |
| 替 | 平台降级（全死 → 跨平台兜底） | ✅ 已有 | — |
| 替 | 架构根治（自建网关） | ❌ 已判否（需服务器） | — |

**候选观察池（2026-10-29 更新）**

| 候选 | 用途 | 状态 | 依据 |
|---|---|---|---|
| mg 真源恢复（溯音咪咕/Juhe mg） | mg 真源 | ❌ **已判否**（2026-10-29 实测：溯音 502 IP 封禁未解除、Juhe mg 400）；mg 平台走溯音酷我搜索兜底 | 见"已判否的候选" |
| yunmge（云萌阁） | kw 备胎 | ❌ 已判否（2026-10-29；**2026-12-23 加注更正：实测 `api.yunmge.com` 可用，已作为 `yunmgeKw` 接入 kw11，旧判否不成立**） | 旧 P1-1 候选（v10.3.0 已接入） |
| 溯音QQ 上游修复 | tx 恢复 | ⏳ 跟踪中（触发驱动） | `oiapi.net/api/QQ_Music` 连续 5 天 403（2026-11-01 进死源建议）；Music_163/Kuwo 仍可用 |
| gdWy 主端点波动 | wy 核心源监控 | ⛔ **已默认关闭**（2026-11-08）：近 10 日可用率 4/10、60% 403；限 5min/50 次配额常耗尽。重开前需先确认配额与出口 | music-api.gdstudio.xyz；连续 ≥3 天失败升级为迭代任务（v4.0 流程）；batch:2 降后批已隔离低可用率影响 |
| helloworldKw 备用通道 | kw 备胎 | 🟡 监测中（resolve-url 404，0/4 天） | 主通道 convert_url_with_sign 仍可用；备用通道失效不阻断 |
| 酷我官方 CDN 稳定化 | kuwoOfficial 加固 | 🟡 监测中 | kwcdn/nmobi 异常（nmobi 404）；已有多路兜底稀释风险 |
| xm（汽水音乐） | 新平台扩展 | ❌ **已判否**（2026-10-29 三层实证：无接口/App 空壳/无歌源渠道） | 见"已判否的候选" |
| fish（鱼源） | kw/wy 备胎（v7.0 候选） | ❌ **已判否**（2026-10-29 三层实证：后端给可用直链脚本不用/官方接口 -462 风控/kw 音质校验失败，端到端不可用） | 见"已判否的候选" |

## 七点五、事件字段白名单的运行时守备（v8.16.0）

健康事件环只写 `HEALTH_EVENT_FIELDS` 里的键，白名单外的一律丢弃。此前只有**测试侧**判据（`s-health-events` S5 解析产物文本，
要求不含 `name/url/songmid`），白名单被改坏时行为层抽样未必覆盖得到。v8.16.0 起加源码侧对偶：

| 守备 | 行为 | 触发点 |
|---|---|---|
| `assertEventFieldPolicy()` | 白名单含隐私字段（`name/url/songmid/account/token/cookie…`）或重复项 → 抛 `CONTRACT_ERROR` | **加载即执行**（顶层调用），与 Provider Contract 同一策略 |
| `recordHealthEvent` 未知键计数 | 隐私类键进 `privacyDropped`；其余未知键进 `unknownTotal` + 按键计数，首次出现 `logWarn` 一次（上限 20 键，防日志刷爆） | 每次写入 |
| `getHealthEventFieldAudit()` | 只读快照 `{unknown, unknownCounts, unknownTotal, privacyDropped}` | 测试 / 诊断包 |

要点：守备本身不新增任何对外字段（`getHealthEvents` 返回结构不变），App 侧无需改动；10,000 次写入实测 35ms，无性能代价。

## 八、测试清单（发布前必做）

> **前置**：所有改动先走 `AGENTS.md`「实证开发流程（强制）」验证链（L0 静态 → L1 模拟 → L2 接口实测 → L3 真机 → L4 回归）。本清单 = L4 回归的具体内容。

1. **语法**：`node --check lx-source.js`；
2. **冒烟（L1 模拟）**：`node test/lx-source-smoke-test.js` 全用例绿（67 组：加载防御/上报/请求链路/缓存/熔断分类/失败结构化/健康权重/竞速匹配/源族/音质降档/日志增强/摘死源/helloworld 双通道等）；CI 已在 push 时自动执行；
2b. **审计与压测（放行前必跑，以退出码为准）**：
   - `node test/audit/{a-static,b-logic,d-func,e-extra,f-repo,g-meta}.js`、`node test/audit/quality-truth.js` → 10 / 30 / 30 / **90** / **56** / **16** 条断言（`f-repo` 的 U~Z 六组：U14 新增 lock↔package.json 版本一致）；`node test/audit/h-toggles.js` → 14 条（默认关闭源的开启可用性）；`node test/audit/v-cross-platform-stress.js` → **13** 条（V1~V13 跨平台并发/缓存/开关压测）（`a-static` 另有 2 条、`e-extra` 另有 7 条 `· note` 信息登记，不计通过/失败；`e-extra` 的 90 已含 O 组补的 5 条上游 HTTP 状态码映射与应用层补测）
   - **release/tag 巡检写回**：`f-repo` 的 Z8/Z9 锁定 `ci.yml` 在 tag/release 事件 rebase 到 `master` 后写回；push 失败必须 `exit 1` 且 step summary 留痕（S-01），防止发布事件因 tag 已存在而静默丢失健康表。
   - `node --expose-gc test/stress-test.js`（S 组压量，12 条）、`node --expose-gc test/stress-round3.js`（T 组压态，**14** 条）、`node test/candidate-audit-test.js`（6 条）
   - **`g-meta` 是元审计**：查断言是否恒真、引用的导出名是否真实存在、脚本顶层 `process.exit` 是否有 `require.main` 守卫。**改过任何审计脚本后必须跑它**，否则可能把写死 true 的伪断言当成绿字
  - **M9b/M9c 是 require 安全的两面**：M9b 行为级（逐个 `require` 脚本，断言加载后仍能继续执行），M9c 静态级（顶层 `require` 外部包必须惰性、顶层 `require` 指向未入库 `dist/` 必须进 `main()`）。只有一面不够：`build-source` 顶层 require `esbuild` 与 `verify-bundle` 顶层断言/`require(DIST)`，在本地（有 esbuild、有 dist）M9b 恒绿，只有 CI 的 `npm ci --ignore-scripts` + 干净检出才炸——这就是 R44 的红（源仓 CI 连续 3 次 push 全红、本地全绿）
   - **变异门禁**：`node test/mutation/run.js --full --strict` 必须 22 killed / 0 survived、rc=0；缺 esbuild 时 runner 直接 exit 2（先 `npm ci`）；strict 把 `SURVIVED/UNCERTAIN/BUILD_FAILED/SKIPPED` 全部判失败，不再只看 survived
   - **拆包后锚点必须跟代码走（v9.0 教训）**：变异体是**文本锚点**，`from` 必须与当前真实源码逐字一致。v9.0 拆包后 `qualitySkipProbeAt` 改经 `dep()` 取用、`songInfo.duration = parsed.duration` 改 `setDurationHint()`，MU15/MU22 因此「锚点命中 0 次」被静默 skipped（`--full --strict` 下即红）。**任何一个模块搬家/改写法都要复跑一次 `--full --strict`**，不能只看 survived 数（2026-12-18 复核：`setCachedUrl` 新增第 6 参、D-39 改 `hintSec` 回填后 MU4/MU22 再次失配，已对齐锚点并以 `--only=MU4,MU22 --strict` 复验 2/2 killed）
   - 明细与判据原则见 [`TESTING.md`](./TESTING.md)
3. **平台抽查**（用 curl 复现各子源逻辑或直接装包实测）：
   - wy：《晴天》flac（走 gdWy）+ 免费歌 128k（走 suyin163/wyOuter）+ VIP 歌 128k（应失败不误报）；
   - kw：《难却(DJ细霖版)》flac/320k/128k 三档（重点：不匹配到片段版、URL 可 206 播放）；
   - tx/kg/mg：至少 128k 兜底可用；
4. **防错歌抽查**：带括号版本名（DJ/现场/Live/片段）、同名不同歌手场景；
5. **音质降级**：断掉高音质源（临时关开关）→ 请求 flac 应逐级降到 320k/128k 且 URL 可播；
6. **缓存行为**：同一首歌二次请求命中缓存；换音质 key 不同不串；失败缓存差异化（404→1h 不重试 / 410→1min / 网络错误→立即重试）；
7. **健康探测**：启动后首轮 ~1min 内完成，自动启用/停用行为正确；
8. **移动端真机日志验证**（D11 专项）：装包后确认无 `ReferenceError: console is not defined`；健康探测正常启动、请求路径无异常——**此条在修复 D11 后转为抽查项**；
9. **例行生态扫描**（v7.0 起脚本化）：`node scripts/ecosystem-scan.js`（可加 `--json` 供 CI）抓 pdone 每日健康表交叉对比，产出新候选（pdone 可用、本仓库未接入）与失效清单；新候选按 L2 真实取链 + Range 206 + 魔数/码率实测后才接入，不凭 pdone 状态直接接入。建议每轮迭代前或发现源异常时跑。

## 九、发布 SOP（每次迭代必须走完）

1. **改**：修改 `lx-source.js`，文件头 `@version` +1，`@description` 写明本轮变更与实测结论；头部注释须含 `@license 仅供学习交流，请支持正版`（生态惯例，星海/六音均有；mrkeyoor 评测亦提示内容权利）；README 保留免责声明；协作规范见 `AGENTS.md`；
2. **验**：跑完第八节测试清单；
2.5 **文档闸门**：`node scripts/self-check.js` + `node scripts/docs-audit.js` 双双零 ❌；新增/变更文档已在 `docs/DOC_INDEX.md` 登记，`docs/READTHROUGH.md` 四类清单与本版本状态一致（规则18/19 会抓漏）；
2.6 **CI 闸门**：push 后等本仓 Actions 的 `test` job 绿，再执行第 4 步；`test` job 红时禁止创建 Release，也禁止触发 App 构建（App 会直接拉 master，红提交会被打进 APK；v8.12.4 的 `1da2f56` 已发生过一次：T8 仍断言 12 码导致 test 红，后续 `2e9b204` 修测试才转绿）；
3. **提交**：`git add lx-source.js && git commit -m "feat(vX.Y): <变更摘要>" && git push origin master`（**push 前先 pull --rebase**，防远端冲突；功能级改动走分支 + PR，见 AGENTS.md）；
4. **发**：GitHub Releases 创建 `vX.Y`：标题 `聚合音源 vX.Y …`、正文 = 变更说明 + 实测结论、附件 = 当前 `lx-source.js`；
5. **通知**（已停用 v16.5.1）：`updateAlert` 发版弹窗已按用户要求关闭（每次加载/导入不再弹），版本信息看 logInfo/Release；
6. **联动**（需要 App 内置新音源时）：触发 `mobile-app` 的 release.yml（`workflow_dispatch` 或 push 空提交）；
7. **留档**：发布以 Git tag + GitHub Release 归档（tag `vX.Y` 指向发布提交，Release 附件 = 该版本 `lx-source.js`），无需本地 versions/ 目录；
8. **发布后监控**（v4.0 起）：Release 发布触发 CI 端点巡检（`release: published`），生成发布后基线健康表（含近 7 日成功率与「死源建议」清单）；发版后 3 天内关注健康表核心源（gdWy/xinghaiBackend/suyinKuwo/suyin163/wyOuter）成功率——若核心源连续失败（连续 ≥3 天）说明新版本引入回归，应回滚上一版并排查；死源建议清单是下一轮迭代「摘除/留档」的输入。

## 十、版本规划备忘（2026-10-29 实证重订）

| 版本 | 内容 | 状态 |
|---|---|---|
| v11.11~v25.11 | 历史版本全量（见 README 版本历史表） | ✅ 已发布（tag 数持续增长，不写死——用 `git tag | wc -l` 实时查询） |
| v14.0 自建 API 网关 | 架构根治（需服务器） | ❌ **已判否**（违反无服务器定位；触发条件：第三方源月度失效 ≥2 次 或 用户确认维护服务器） |
| v26.0 | 音源日志增强（配合 App 4 类日志系统） | ✅ 已交付（2026-10-29） |
| v26.1 | 自动摘死源（播放连续失败 → 摘除 + 三路复活） | ✅ 已交付（2026-10-29） |
| v26.2 | yunmge kw 备胎实测 | ❌ 已判否（2026-10-29 实证，无音乐上游；**2026-12-23 加注更正：`yunmgeKw` 已实测接入 v10.3.0**） |
| v26.3 | 生态扫描制度化 + 子源透出回归 | ✅ 已交付（2026-10-29：ecosystem-scan.js 脚本化 + 子源透出冒烟覆盖确认） |
| v27.1 | 候选 fish 实证接入 | ❌ **已判否**（2026-10-29 三层实证：后端给可用直链脚本不用/官方接口 -462 风控/kw 音质校验失败） |
| v27.2 | 候选 helloworld 实证接入 | ✅ **已交付**（2026-10-29：kw 全链端到端实证通过，接入 kw 链高音质竞速，详见"候选接入记录"） |
| v27.3 | 全面审计修复（S1 缓存类型/S4 封面/S5 脚本） | ✅ **已交付**（2026-10-30：非候选迭代，插队为修复版；含 v27.2 helloworldKw 同源缺陷一并修复） |
| v27.4 | 健康分 10 分制输出（App 健康面板直观化） | ✅ **已交付**（2026-11-01：非候选迭代，插队；快照 healthScore 0~1→0~10，内部逻辑不变） |
| ~~v27.5~v27.8~~ | ~~新候选实证接入（hyw/jiexiang/lx/qdy）~~ | ✅ **6 候选实证全部收官**（2026-10-30）：仅 v27.2 helloworld 接入；hyw ❌(后端502) / jiexiang ⚠️(零增量不接入留档) / lx ❌(防搬运403) / qdy ❌(410死链) 均判否，详见"已判否的候选" |
| v28 | 自动健康日报（原 v23.0 重编号） | ✅ **已交付**（2026-11-04：scripts/health-daily.js 聚合近7日/连续3天全失败生成摘除建议，输出 docs/health-daily/YYYY-MM-DD.md） |
| v29.1~v29.4 | App 配合的音源能力（逐字歌词/平台降级/配置热更新/健康趋势图） | ✅ 已交付（2026-11-04，现 v8.0 系列）：平台降级/配置热更新/健康趋势图均交付；逐字歌词 ❌ 判否（网易公开接口无 yrc 字段，转触发式待办） |
| ~~v9.1~v9.3~~ | ~~播放链路协同（播放失败自动换源/无缝队列/体验自适应）~~ | ❌ 已放弃（2026-11-05 用户确认；回归旧编号 v30.2~v30.4 放弃结论——App 已有重试/预加载机制，设计归档见 docs/ARCHIVE_OLD_TAGS.md） |
| **v8.1** | 候选实证半自动化（原 v10.3 前移并入） | ✅ 已完成（2026-11-05：`scripts/candidate-audit.js` 输入候选脚本 URL → 自动抓取 + mock 加载验证 + 静态提取 API_BASE/音质表/actions/鉴权/可读性 → 输出 Markdown 实证报告草案；混淆源码自动标注"需人工"；L2 真实取链仍人工）。**审计修复完成**（B1 鉴权误报/B2 sources 字段/B3 switch-case/B4 http 支持/B6 示例 URL/R1 安全提示/G1 专项测试 6 用例全绿） |
| mg 恢复评估 | **已判否**（2026-10-29 实测：溯音咪咕 502 IP 封禁未解除、Juhe mg 400 上游不可用） | ❌ 从规划移除 |
| tx 恢复 | 跟踪上游（oiapi.net 可用、接口 -403），修复即解禁 | ⏳ 触发条件驱动 |
| xm 平台扩展 | 已判否（2026-10-29：上游无接口实测 404 + App 端官方空壳 + 自定义源协议无搜索 action） | ❌ 不再投入 |

> 执行结果（2026-10-29~11-01）：v26.0 ✅ → v26.1 ✅ → v26.2 ❌ 判否 → v26.3 ✅。**v26 系列收尾**。v27.1 fish ❌ 判否 → **v27.2 helloworld ✅ 接入** → v27.3 全面审计修复 ✅ → v27.4 健康分 10 分制 ✅ → v27.5 hyw ❌(后端502) → v27.6 jiexiang ⚠️(零增量留档) → v27.7 lx ❌(防搬运403) → v27.8 qdy ❌(410死链)。**v27 系列 6 候选实证全部收官（2026-10-30），仅 helloworld 接入**。
> 推进序列（当前）：**v9 播放链路已放弃、v8.1 候选实证半自动化已完成（2026-11-05）**，无主线迭代项；运维观察项（gdWy 主端点 40% 可用率/haitangw 备用通道 404/oiapi QQ 403）由健康表监控、恶化升级为迭代任务；触发式待办（tx 恢复/hyw 后端恢复/qdy 通道恢复等外部条件驱动）+ 生态扫描持续产出新候选（按实证规则逐个推进，v8.1 已自动化草案生成）。

## 十一、配置键总表（v8.16.0 基线）

> 单一真相仍是 `lx-source.js` 的 `USER_CONFIG`（默认值）、`ALLOWED_KEYS`（40 个数字可写）、`ALLOWED_BOOL_KEYS`（9 个布尔可写）与 `PARAM_LIMITS`（上限）。本表是镜像，配置面有改动时必须同步。v8.10.3 曾出现「死键在面板能写、运行时根本不读」，根因就是没有可对照的键表。

### 11.1 面板可写（`config` action 生效）

#### 数字键（`ALLOWED_KEYS`，40 个）

| 键 | 默认 | 上限 | 说明 |
| --- | --- | --- | --- |
| `cacheTtlMs` | 21600000（6h） | max 7 天 | 低音质成功缓存 TTL |
| `cacheTtlHighQualityMs` | 1800000（30min） | max 7 天 | 高音质（flac/320k/flac24bit/hires）缓存 TTL |
| `failCacheNotFoundMs` | 3600000（1h） | max 1 天 | 404「歌不存在」失败缓存 |
| `failCacheExpiredMs` | 60000（1min） | max 1h | 410 死链失败缓存 |
| `breakerThreshold` | 3 | max 20 | 熔断阈值（网络类连续失败） |
| `breakerCooldownMs` | 180000（3min） | max 30min | 熔断冷却 |
| `rateLimitBackoffMs` | 30000 | max 5min | 429 退避 |
| `maxConcurrency` | 2 | max 5 | 单源并发上限 |
| `rateWindowMs` | 3000 | max 10s | 限速窗口 |
| `rateWindowMax` | 5 | max 20 | 窗口内请求上限 |
| `healthCheckIntervalMs` | 600000（10min） | min 1min | 健康探测间隔 |
| `healthCheckJitterRatio` | 0.1 | min 0 / max 0.5 | 探测间隔抖动比例 |
| `healthCheckPauseRetryMs` | 60000（1min） | min 1s / max 5min | 播放/取链在飞时暂停探测后的重试间隔 |
| `probeConcurrency` | 3 | min 1 / max 8 | 探测并发上限（App 面板键；源仓可注入） |
| `probeTierCoreInterval` | 1 | min 1 / max 10 | 核心源探测轮次间隔 |
| `probeTierSecondaryInterval` | 3 | min 1 / max 20 | 次要源探测轮次间隔 |
| `raceMatchWaitMs` | 600 | max 5s | 降档/搜索候选等待更高 rank 主源的有界窗口（v10.19.4 恢复；窗口到期即用就绪候选开播，无剩余主源立即结算；`info.waitForExactMs` 可按请求覆盖，≤8s，仅后台升级用） |
| `raceBudgetMs` | 12000 | max 15s | 单次取链总预算（跨音质档共享）；与 floor 合计硬顶 16s |
| `raceBudgetFloorMs` | 3000 | max 15s | 末档保底；与总预算合计不得超过 16s，超出部分运行时钳掉 |
| `raceBatchSize` | 3 | max 10 | 每批并发源数 |
| `raceBatchStaggerMs` | 300 | max 2000 | 批间错峰 |
| `coldStartTimeoutMs` | 5000 | max 30s | 冷启动源单源取链超时；不得超过 `raceBudgetMs` |
| `coldStartProbeTimeoutMs` | 30000 | max 60s | 冷启动源探针超时（onrender 冷态 30s） |
| `coldStartWarmTtlMs` | 300000 | max 1h | 冷启动预热间隔 |
| `qualityShortCircuitSamples` | 3 | max 20 | 短路样本门槛 |
| `qualityShortCircuitProbeMs` | 3600000（1h） | max 24h | 非唯一源短路放行探路间隔 |
| `qualityShortCircuitUniqueProbeMs` | 600000（10min） | min 1min / max 24h | 平台内唯一高质源短路放行探路间隔 |
| `verifyTimeoutMs` | 3000 | min 500 / max 10s | 交付验真 Range 超时 |
| `verifyMinOriginalSec` | 90 | max 3600 | 原曲短于此不按比例判 |
| `verifyDurRatio` | 0.6 | max 1 | 真实时长/原曲比例上限（0=关闭该门槛） |
| `verifyDurGapSec` | 15 | max 300 | 绝对差上限（0=关闭该门槛） |
| `verifyDurMaxRatio` | 1.5 | min 1 / max 3 | 过长护栏比例（真实时长/原曲超过即判 MISMATCH，v9.8 新增） |
| `verifyDurMaxGapSec` | 180 | min 1 / max 1800 | 过长护栏绝对差（v9.8 新增） |
| `verifyMinPlausibleSec` | 45 | min 1 / max 600 | 无原曲时长时的整曲可信下限（秒）；短于此判 `PREVIEW_FRAGMENT`（v9.9.1，source-only） |
| `verifyRetryTimeoutMs` | 8000 | min 500 / max 20s | 首探无结论后的重试超时（v9.9.1，source-only） |
| `fragmentFallbackMinSec` | 30 | 0~600（0=关闭） | 全档片段兜底时长下限（秒）；已知片段短于该值不按「试听版」交付、按失败返回；时长未知不受限（v9.9.1，source-only） |
| `cxzjaWyToken` / `yunmgeKwToken` | `""` | 0~512 字符（只写） | 凭据源 token；默认关闭，可由 `__lxSourceConfig` 启动注入或 `config` action 热更新；读/日志/响应仅返回 `***已设置***`（v10.5.0） |
| `allFailShortTtlMs` | 30000 | max 10min | 全链网络类失败短缓存 |
| `playDeadReviveMs` | 300000（5min） | max 2h | 播放摘除后的半开试探冷却 |
| `memoryMapMax` | 2000 | min 1 / max 20000 | 按歌曲累积记忆表条目上限 |
| `crossPlatformGraceMs` | 3000（3s） | max 30s | 跨平台兜底 grace 窗口（R-09，v8.16.2 新增） |

#### 布尔键（`ALLOWED_BOOL_KEYS`，9 个）

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `verifyDelivery` | true | 交付前 1KB 字节验真 |
| `truthfulQuality` | true | 音质标签回填实交付档 |
| `qualityFloor` | true | 降档时保留 128k 末档保底 |
| `verifyOnCacheHit` | true | 缓存命中同样验真 |
| `previewUrlPreFilter` | false | 试听 URL 关键词预筛（默认关，主判据仍是字节验真） |
| `fragmentFallback` | true | 片段直链兜底（需 hash/mid 锚点） |
| `qualityShortCircuit` | true | 档位短路开关 |
| `coldStartWarmEnabled` | true | 冷启动预热开关 |
| `crossPlatformEnabled` | true | 跨平台兜底总开关（v8.12.1 面板新增；关掉后不跨平台、不读跨平台缓存） |

### 11.2 只读（仅 `globalThis.__lxSourceConfig` 注入生效，面板不可写）

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `raceBudgetPerQuality` | `{flac:6000, 320k:5000, 128k:5000, flac24bit:2500}` | 分档预算；对象键不在 `ALLOWED_KEYS`，只能注入（R178：flac24bit 6000→2500，避免首档耗尽降档预算） |
| `ikunApiKey` / `lingchuanApiKey` / `xinghaiDeviceId` | 空 | 密钥类，仅注入生效，`config` 回显脱敏为 `***已设置***` |

### 11.3 已删除的键（不要再写回去）

| 键 | 状态 | 原因 |
| --- | --- | --- |
| `raceOverallTimeoutMs` | **v8.10.3 删除** | 默认值、`ALLOWED_KEYS`、`PARAM_LIMITS` 三处都有它，但 `getUrlWithFallback` 从来没有读过——面板写 1000ms 后实测仍跑 4006ms。真正截断预算的是 `raceBudgetPerQuality` 与总预算 `raceBudgetMs` |

