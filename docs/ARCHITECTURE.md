# 架构与调用链（ARCHITECTURE）

> 单文件聚合音源：`lx-source.js`（12204 行 / 577977 bytes，v10.20.0）在 App 的 QuickJS 沙箱里运行，不是 Node。R180 随机点歌秒播再优化：`20-race-first` 首批稳定排序 ID 主源优先于搜索/后批源，搜索+降档候选（rank 0）只等 `min(matchWaitMs, 300ms)`，rank 提升按首候选到达时间重算剩余窗口并重挂 waiter，`settleWithLog` 记录结算观测；`suyinKuwo` 内层 410/假链预筛改 1 字节 Range + 1200ms（外层仍完整 32KB `verifyDelivery`）；跨平台与主链刚验真 exact 同档缓存 60s 内免重探（`verifiedAt` 由生产缓存写入，`verified=false`/unknown/非 exact/临近过期 30s 仍复验）。R179 恢复手动随机点歌秒播与后台严格升级窗口（`info.waitForExactMs` ≤8000ms、`strictQuality` 不跨平台/单飞键 `|strict`）继续保留。
> 本文只讲**边界、调用顺序、状态机**；逐段职责见 [`DEV_GUIDE.md`](./DEV_GUIDE.md)，历史取舍见 [`AUDIT_RESULTS.md`](./AUDIT_RESULTS.md)。

> **v10.18.0 音质全流程修复（2027-01-01，本地未推送）**：①成功缓存与过期兜底均严格同档（`22-chain` 只查当前 `quality` 的 `cacheKey`，缓存验真 `realQ !== slotQ` 清条重取，过期兜底验真必须等于请求档）；②竞速降档候选延迟结算（`20-race-first`：仅 `ID+精确` 立即结算，`ID+降档`/`搜索+精确`/`搜索+降档` 按 rank 等主源批次/窗口/全部结束，失败同样等待）；③置信度不再误报精确（`15-verify`/`19-dispatch` 无码率证据返回 `unknown`、仅总字节+时长 `estimated`，`admit` 对 `probe.unverified` 输出 `unknown` 且不写缓存，始终写 `deliveryConfidenceMap`）；新增 `r165-quality-flow.js` 6/0、`playback-cache-repair.js` 6/0；产物 572539 bytes / 11890 行，`@version 10.18.0`，契约 19/19/0、默认开启 16，端点 37 / HostKeeper 27 不变。

> **v10.17.0 机制吸收（2026-12-31，本地未推送）**：①长青海棠 `changqingVip` 增 `kg` 平台/kg6 链位：海阔天空 `kg_song_kw.php` 主备双主机（`musicapi.haitangw.net`→`music.haitangw.cc`，仅网络/5xx 切换），128k/320k/flac→standard/exhigh/lossless，校验回显 hash/歌名/歌手防换源错歌；②咪咕官方 `miguOfficial` 增 H5 `strategy/listen-url/h5/v2.4` 加密二进制响应兜底（`0xAB 0xCD 0x01` + 固定 key 解密），仅 PC listen 无 url 且请求 128k 时尝试，高音质不降格；③`07-net.normalizeDeliverableUrl` 统一清洗转义 URL（`\u0026`/`\&`/`$param=`，保留签名 query），仅 `.kuwo.cn`/`.music.126.net` 升 HTTPS，`19-dispatch.validateUrl` 统一调用；端点 34→37、HostKeeper 26→27 规则（新增 `music.haitangw.cc`）；新增 `v1017-sources.js` 8/0；产物 571865 bytes / 11882 行，`@version 10.17.0`，契约 19/19/0、默认开启 16。

> **v10.16.0 机制吸收（2026-12-29，本地未推送）**：①体积一致性校验——`15-verify` 交付判定先按 `totalBytes*8/时长/1000<24kbps` 拒严重截断，再按实际交付档从 `meta._qualitys`/`_types` 取期望体积，低于 `expected - max(2MB,25%)` 判 `TRUNCATED_MEDIA`（strong）；②加密容器/精确试听早拒——`19-dispatch` 探针前拒 `mflac*/mgg*/qmc*/tkm/mmp4/kgma?/ofl(_en)?` 与 `action=decrypt`（`NOT_AUDIO`）、精确试听词根（`previewUrlPreFilter=true` 时 `PREVIEW_FRAGMENT`），不全局封 mp3/m4a；③URL 过期感知缓存——`07-net` 解析显式 `expires/expire/exp/deadline` 与未来≤24h 的 `time/ts/t`，缓存 TTL 收敛到 `min(档位 TTL, 剩余)`，≤30s/过期不缓存；④`09-match` 精确试听词根补充。新增 `v1016-mechanisms.js` 12/0；产物 561032 bytes / 11696 行，`@version 10.16.0`，19 源/34 端点/26 HostKeeper 规则不变。

> **v10.15.0 机制吸收（2026-12-28，本地未推送）**：①降档候选延迟结算——`wrapExecute` 成功 meta 写 `deliveredQuality`，`fallbackRace` 返回 `deliveredQuality/exactQuality`，`raceFirst` 仅 `ID+精确档` 直接首胜，其余候选按 `ID+精确(3) > ID+降档(2) > 搜索+精确(1) > 搜索+降档(0)` 保留并在 `raceMatchWaitMs` 窗口等待剩余主源；②全冷却应急探测——整档链为空且 `skipped` 为 `open`/`resolve-dead`/`play-dead` 时每平台 30s 一次选健康最优源注入 `escapeProbe`，跳过资格/熔断/dead 门禁但保留预览冷却与限流，成功正常 `recordSuccess`、失败只记事件不经 `admit/applyAdmission`；③酷我 `bitrate$0/$1` 试听标记在 `verifyDelivery` 前早拒 `PREVIEW_FRAGMENT`（0 次 Range 探针，保留 `fragmentUrl` 兜底资格）。新增 `v1015-mechanisms.js` 10/0、`e-extra` 92/0；产物 553463 bytes / 11544 行，`@version 10.15.0`，19 源/34 端点/26 HostKeeper 规则不变。

> **v10.14.1 ADTS AAC 12 秒试听识别（2026-12-27，本地未推送）**：`src/core/08-media-parse.js` 新增 `parseAdtsAacInfo`（裸 ADTS AAC：ID3 跳转、采样率表、frame_length 13bit、1024×raw_blocks 采样数，32KB Range 探针按平均帧字节 × `Content-Range` 总量估算时长与码率）；`08-media.js` 在 `sniffAudioBytes` 中先于 MP3 识别 `aac`；`15-verify.js` 为 `aac` 补码率档位映射，并新增「无原曲时长 + 无真实时长 + 总字节 <128,000」体积保底 `PREVIEW_FRAGMENT`。用途：拦截念心酷我 FLAC 链路返回的 76,766B/12.04s 裸 AAC 试听（App 缺 `interval` 也不漏放），自动降档 320k/128k 交付整曲。产物 549676 bytes / 11488 行，`@version 10.14.1`，19 源/34 端点/26 HostKeeper 规则不变。

> **v10.14.0 provider handler 拆分（2026-12-26）**：`src/core/25-handlers.js` 1545→185 行，只保留 `provider()` 工厂、`GENERATED_PROVIDER_ORDER` 装配、`HANDLER_IMPLS` 与兼容导出；各 provider 实现迁到 `src/handlers/*.js`（`wyOuter`/`cxzjaWy`/`bileizhenWy`/`nanorockyWy`/`baimusicWy`/`helloworldKw`/`changqingVip`/`yunmgeKw`/`kuwoStream`/`luoyueTx`/`qingliangTx`/`xinghaiBackend`/`audius`/`nianxinMcp`/`miguOfficial`/`qishuiFallback`/`kugouOfficial`/`mixedProviders`），跨 provider 常量和适配助手收敛到 `src/handlers/shared.js`，核心工具统一从 `src/handlers/runtime.js` 引入；`docs-audit` 规则 20 自动对齐 README/DEV_GUIDE 的端点与 HostKeeper 计数及本文件产物头。运行行为、链序、契约不变。

> **v10.8.0 源准入体检（2026-12-24）**：`scripts/source-intake.js` 是源仓供应链侧的离线准入工具（不进入 `lx-source.js` 运行时）：候选脚本 → `vm` 沙箱 mock 加载 + 静态提取 → 8 道准入闸门/冲突/名额/HostKeeper 体检 → 报告 + provider 草稿。运行时 19 源/32 端点/24 域名契约不变。

> **v10.13.0 官方备援与汽水 molan 加支（2026-12-25）**：`helloworldKw` 增 `nmsublist.kuwo.cn/mobi.s` 同厂官方第二主机备援（nmobi 主 / nmsublist 备；新版 APK 参数；主通道失败或 410 不可播才切，主通道 `LINK_EXPIRED` 归因优先保留、取消不切备援）；`qishuiFallback` 在 qs.php 搜索命中后优先调用 molan 网关 `http://molan.guoyue2010.cn/qishui2.php`（`key: molan`；Q08/Q06/Q02 严格校验 `higher/highest/lossless`、可播/未加密/URL 合规，返回 `upgradeToHttps` 的 douyinstatic 直链），失败再回落原 qs.php 取链（128k/320k）或官方 `track_v2+vehicle` WAV（flac）；同一 track 跨搜索镜像不重复尝试 molan，取消不回落；`qishuiFallback` 仍默认关闭。产物 531569 bytes / 11196 行，19 源/34 端点/26 HostKeeper 规则（core 模块、导出面与链序不变）。

> **v10.12.0 生命周期复核与探针样例修正（2026-12-25）**：9 个生命周期草案候选源逐源多档位实测均可用，全部保持 active/默认开启，不执行 demote/sleep；`scripts/lib/probe-songs.js` 增源级 `SOURCE_SONGS`（`songOfSource`/`idOfSource`），`source-audit` 三分支改用源级样例；`kugouOfficial`/`wyOuter` 探针换免费样例，`nianxinMcp` 探针改 wy 128k 且收口为 wy/kw（handler 拒绝 tx/kg）；产物 526759 bytes / 11128 行，19 源/32 端点/24 域名契约不变。

> **v10.11.0 源本体通读缺陷修复（2026-12-24）**：修复固定 ID 探针身份错配（`isFixedIdProbe` 不轮换/不展开第二首、`twoSong=false`）、分片/未知总字节不伪造时长、BOM m3u8 与 `STREAM_PLAYLIST` 拒收、健康快照只读不写 deadline、half-open 并发跳过不回退、`interval` 时长识别、晴亮备用 429/取消保留原码、au 零跨平台外呼、UNKNOWN 不计 `probeRequests`/健康分、验真取消抛 `CANCELED` 且不污染账本、跨平台缓存探活异常回退、慢主平台晚失败不杀在飞跨平台；补歌手标签校验、206 无 Content-Range `totalBytes=0`、咪咕时长不符不回退 `matched[0]`、本地拦截/取消不写失败缓存、档位小写与熔断计数重置、溯音咪咕死缓存清理。19 源/32 端点/24 域名契约不变。

> **v10.10.0 生命周期裁决接入日报/告警（2026-12-24）**：`scripts/health-daily.js` 渲染「生命周期自动裁决（改单草案，不改 manifest）」章节，JSON 增 `lifecycleAuto`（`summary`/可执行 `items`/`blocked`）；`scripts/health-alert.js` 在端点 `handle` 之外也消费 `lifecycleAuto.items`（非空即生成告警正文），只告警不改 manifest；可播口径下沉 `scripts/lib/playable.js`，`health-daily` 保留 `isPlayableLabel` 导出、`lifecycle-auto` 改用共享库以消除循环依赖。运行时 19 源/32 端点/24 域名契约不变。

> **v10.9.0 生命周期自动裁决（2026-12-24）**：`scripts/lifecycle-auto.js` 是源供应链侧的离线裁决工具（不进入 `lx-source.js` 运行时）：读 manifest + `docs/chain-sample.jsonl`，复用可播口径（落地时由 `health-daily` 导出，v10.10.0 起下沉 `scripts/lib/playable.js`），按 7 日窗口/连续失败/连续通过输出 sleep/demote/revive/promote/promote-blocked/retire-review 裁决与改单草案；只出草案不改 manifest。运行时 19 源/32 端点/24 域名契约不变。

## 一、运行环境边界（决定了很多"不能做"）

| 事实 | 影响 |
|---|---|
| 宿主是 QuickJS，不是 Node | 无 `import`/`require`、无 `fs`、无 `Object.hasOwn`、无 `Promise.any`、无 `fetch`/`AbortController`；只能用 `lx.request` |
| 生命周期随 App 走 | 模块加载即注册事件、起 `setInterval`；**不能假设进程长期存活**，缓存要能在冷启动后重建 |
| 只有一条网络通道 | 所有请求走 `lx.request(url, {method, headers, body, binary, timeout}, cb)`；`binary:true` 才回 Buffer |
| 单次点歌有软实时要求 | 总预算默认 12s（可配上限 15s），分档预算 flac24bit/flac 6s、320k 5s、128k 5s，末档保底默认 3s；运行时总预算 + 末档保底**硬顶 16s**（`BUDGET_TOTAL_HARD_LIMIT_MS`） |
| 跨平台兜底有独立窗口 | grace 默认 3s、搜索超时默认 3s；最坏 `3 + 3 + 16 = 22s`，低于 App 音源桥 23s 超时 |

## 二、八段结构（按职责）

| 段 | 职责 |
|---|---|
| ① 常量配置 | `USER_CONFIG`（40 个数字键 + 9 个布尔键 + `probeSongPool` 数组 + 凭据/设备字符串（v10.5 起 `cxzjaWyToken`/`yunmgeKwToken` 支持 config 热更新，只写不读）+ `raceBudgetPerQuality` 对象；App 面板契约 41 键 = 32 数字 + 9 布尔 + 2 凭据字符串键，source-only 8 个数字键）、`SOURCE_TOGGLES`（19 键）、19 个错误码、`CODE_HINT`、预算常量 |
| ② 开关与探测 | 三层开关真值（`userEnabled` / `autoOff` / `probeState.sleeping`）、`manualOff`、探测歌池、核心/次要轮次、并发 1~8、抖动、播放/取链在飞暂停、冷启动预热 |
| ③ 日志/缓存/断路器 | `logInfo/logWarn`、`createLRUCache`（成功 500 / 失败 300）、源级+音质档级双层 `getBreaker`、限流退避、健康事件环形缓冲 500 |
| ④ HTTP/判据/L0/L4 | `httpRequest` 自动 JSON、cancelToken、5xx→`SERVER_ERROR`、429→`RATE_LIMIT`、410→`LINK_EXPIRED`、4xx→`NETWORK_ERROR`，仅超时/网络/5xx 重试 1 次；约 32KB（32,767B）Range 字节嗅探（FLAC/MP3/OGG/M4A/WAV/m3u8/HTML/JSON/空体）、真实时长解析、`probeAudioDelivery`、`verifyDelivery`、`ADMISSION_POLICY` / `admit` / `applyAdmission` / `clearSourceLedger` |
| ⑤ 匹配工具 | `normalizeKeyword`、`getHashOrMid`、平台映射、跨平台候选严格匹配 |
| ⑥ 源实现 | 19 个登记源 handler（19 上链 / 0 观察，默认开启 16）；元数据/探针/端点/故障域/handler 声明单一真源在 `src/providers/*`，经 `scripts/generate-manifest.js` 派生 `generated.js`，`25-handlers` 按清单装配实现，`validateProviderContracts()` 启动强校验 |
| ⑦ 注册表与调度 | `sourceConfig`、`buildSourceChain`、`sortChainByHealth`、`fallbackRace`、`raceFirst`、`wrapExecute`；`getUrlWithFallback` 负责同档缓存、预算、失败兜底与跨平台兜底；健康分与 `getHealthSnapshot` |
| ⑧ 上报与事件 | `on(EVENT_NAMES.request)` 14 个 action 分发、`inited` 上报 `mediaEnvelope:2`、健康态导出/恢复 |

> **行号只在 `DEV_GUIDE.md` §二维护**；`docs-audit` 规则 7 从生成物 `var PROVIDER_CONTRACT` 到 EOF 校验末段边界。
>
> **架构收口（v9.10.0）**：供应商元数据以 `src/providers/*` 为唯一真源（id/name/lifecycle/平台/链/质量档/anchors/开关默认值/复核日等），`25-handlers` 的 `provider(id, fn)` 只补实现函数并派生运行时字段，契约层交叉校验清单与 `SOURCE_TOGGLES` 一致。按职责拆出 `08-media-parse`（纯字节解析器）、`17-health-score`（健康分/只读指标）、`17-health-snapshot`（只读快照装配）、`20-race-first`（并发竞速）、`23-chain-state`（熔断/摘除/短路状态机）、`32-suyin163`（从 legacy 迁出的取链适配）；父模块只做再导出，导出面零变化。K30 的资格层锚点剔源由 `test/audit/anchors-contract.js` 持续回归。
>
> **框架续作（v9.11.0）**：①配置热更新白名单/上下限校验/脱敏视图从 legacy 迁到 `40-config-admin.js`（`publicConfig`/`applyConfigUpdate`，日志/事件/熔断重置/缓存清理副作用仍由 legacy 配置 action 持有），core 40 模块、legacy 1214 行；②`17-health-score` 新增 `computeQualityHealthScore(sourceId, quality)`（有效样本 ≥2 才 applied），`13-chain-helpers` 的 `sortChainByHealth(chain, quality)` 在样本足够时把源级健康分与档位分按 0.5/0.5 混合、均时优先用档位均时并回退源级，无样本/未传 quality 与旧排序逐字段一致且同分保持输入序；`22-chain` 取链主路径显式传 `selectedQuality`；③`scripts/source-pipeline.js` 以 `src/providers/*` manifest（lifecycle/defaultEnabled/reviewAt/reviewEveryDays）为真源，合并 `ecosystem-scan --json` 候选产出 discover/resurrect/promote/maintain/rejected 队列，`scripts/lib/pdone-map.js` 收敛 pdone→local 单一映射。
>
> **念心 kw 旧直链并回（v10.7.0，2026-12-23）**：`nianxinMcp` 扩 `kw`（kw7，`maxQualityByPlatform:{kw:"flac"}`，跨平台 `anchors` 保持 `hash/songmid/id`（kw 单独读 `rid`）），走 `music.nxinxz.com/kw.php?id={rid}&level=standard|exhigh|lossless&type=mp3`（128k/320k/flac，kw 的 `flac24bit` 抛 `PARAM_ERROR`），wy/tx/kg 原 `mcp.nianxinxz.com` 通道不变；偶发 76,766B/12s 试听片段由既有验真/preview floor 拦；`112.84.131.0/24` 共享组补 `music.nxinxz.com`；契约 19/19/0、默认开启 16、端点 32、HostKeeper 24；产物 546385 bytes / 11075 行。
>
> **拾光吸收与降档优化（v10.6.2，2026-12-23）**：①`25-handlers.luoyueTxGetUrl` 把 `110001`/风控/限流文案归一 `RATE_LIMIT`（TTL 0、走 30s 退避，不写 1h 业务失败缓存），普通业务错误保持 `NOT_FOUND`；②`miguSearchSong` 拆 `miguSearchOnce`，优先「歌名+歌手」无命中回退纯歌名，保持严格 `titleMatch`/`artistMatch`/时长过滤；③`19-dispatch.wrapExecute` 在 `validateUrl` 后对 `helloworldKw`/`changqingVip`/`yunmgeKw` 的 `*.kuwo.cn` 直链新增无损请求有损扩展名早拒（`.mp3/.m4a/.aac/.ogg/.opus/.wma`，`lossyUrlReject=true`），其余仍交 1KB 验真兜底；④`22-chain.getUrlWithFallback` 维护请求级 `transientFailedSources`，非末档跳过本轮 `NETWORK_ERROR/NETWORK_TIMEOUT/RATE_LIMIT/SERVER_ERROR` 失败源（全过滤则保留原链），128k 末档保底全候选；契约 19/19/0、默认开启 16、端点 31、HostKeeper 23 不变；产物 545202 bytes / 11053 行。
>
> **健康快照透出（v10.6.1，2026-12-23）**：`17-health-score.getSourceStats().byQuality` 每档新增 `definitiveFail` / `linkExpired`（缺省归零），快照边界 `17-health-snapshot` 原样透传；修复 App 质量矩阵两列恒 0；契约 19/19/0、默认开启 16、端点 31、HostKeeper 23 不变；产物 541677 bytes / 10996 行。
>
> **真实可用性收口（v10.6.0，2026-12-23）**：`qishuiFallback` `defaultEnabled:false`（搜索 3–6s 超 6s 预算、连续 4 天 5 平台未命中；handler 与手动开启保留）；`health-daily` 增默认启用源连续 ≥3 天全失败治理章节与 JSON `defaultFailStreaks`；契约 19/19/0、默认开启 16、端点 31、HostKeeper 23；产物 541656 bytes / 10992 行。
>
> **可用性收口（v10.5.0，2026-12-23）**：`40-config-admin` 增 `ALLOWED_SECRET_KEYS`（两凭据键热更新只写不读、脱敏）；`shared-infra-audit` 域名到期 30/14/7 天三级预警并接入 `health-daily`；契约 19/19/0、默认 17、端点 31、HostKeeper 23 不变；产物 541212 bytes / 10992 行。
>
> **凭据治理与生命周期收口（v10.4.0，2026-12-23）**：公开 bundle 移除 4 个硬编码凭据（改 `__lxSourceConfig` 注入，读模式脱敏），`cxzjaWy`/`yunmgeKw` 默认关闭且缺凭据报 `CONFIG_ERROR`；退役 `suyin163`/`huibq`/`juheTx`/`ikun`/`suyinQQ`/`suyinMigu`，`55-probation.js` 空清单，契约 19/19/0、默认开启 17；新增 `src/providers/shared-infrastructure.data.js` 与 `scripts/shared-infra-audit.js`，健康快照/provider 带 `sharedInfrastructure`（共享网段关联源 + 域名到期）；`source-inventory` 增 `ACTIVE_ALLOWLIST` 一进一出与 probation≥7 天断言；端点 31 条 / HostKeeper 23 规则；core 46 / 导出 27 / `__debug` 101 不变。
> **上游治理与巡检修复（v10.3.1，2026-12-23）**：观测层 `source-audit` 改用 `inspectPlayable`（≤5 跳 3xx + 前 1024B + 200/206 + 音频 content-type/魔数），`chain-sample`/健康日报同步「出链且可播」口径并把链抽样失败纳入需处理；端点表 39→37（+zrcdy、−htw 死备用、−changqing wy 双端点），HostKeeper 27 规则；`yunmgeKw` 517/508/514→`RATE_LIMIT`、503/530→`SERVER_ERROR`；Kuwo 三接口、`kuwoOfficial`、`helloworldKw` 与 `wyOuter` 出口全升 HTTPS；`helloworldKw` 删停服 htw 备用、`faultDomain=helloworld`；`changqingVip` 收口 kw-only（wy 404）；`qingliangTx` 主域 401 冷却 10min 直走备用；`qishuiFallback` 同名未命中 `noRetryHost`；8 个 active 回填 `reviewAt/reviewEveryDays`，契约强制 active 不得缺复核日；契约 25/23/2、默认开启 19；核心模块/导出面不变。
> **酷我补源（v10.3.0，2026-12-23）**：新增 `yunmgeKw`（kw11，`platforms:["kw"]`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`faultDomain:"yunmge"`、`upstreamGroup:"yunmge-kw"`、`order:25`、`reviewAt:"2026-12-23"`），`25-handlers` 新增 `YUNMGE_KW_API`/`YUNMGE_KW_TOKEN`/`YUNMGE_KW_LABEL`/`resolveKwSongRid`/`yunmgeKwGetUrl`：GET `https://api.yunmge.com/api/song_kuwo?token=…&name={歌名 歌手}&n=1&num=10`，返回 `song_id` 必须等于请求 rid，并校验歌名/歌手/时长 ±5s；flac 仅取 `2000kflac` 且 `.flac` 结尾项；511/429 归一 `RATE_LIMIT`；`endpoint-registry` 38→39，HostKeeper 域名规则 28→29；契约 **25 登记 / 23 上链 / 2 观察、默认开启 19**；产物 551132 bytes / 11375 行；core 46 模块、导出 27 / `__debug` 101 不变。

> **网易补源与限流修复（v10.2.0，2026-12-22）**：新增 `baimusicWy`（wy14，`platforms:["wy"]`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`faultDomain/upstreamGroup:"baimusic-wy"`、`order:24`），`25-handlers` 新增 `BAIMUSIC_WY_API`/`BAIMUSIC_WY_QUALITY`/`isWyCdnDirectUrl`/`baimusicWyGetUrl`：GET `http://106.55.0.102/baimusic/musicurl.php?source=wy&musicId={id}&quality={128k|320k|flac}`，校验 `code===0`、仅接受 `music.126.net` 直链（拒绝 `d1.music.126.net/dmusic/`），`flac24bit` 严格不支持（实测回退 128k mp3），HTTP 上游结果升级 HTTPS；`cxzjaWyGetUrl` 把 429/511/514 统一归一 `RATE_LIMIT`；`endpoint-registry` 37→38，HostKeeper 域名规则仍 28（裸 IP 列入 `rawIpEndpoints` 2 条）；契约 **24 登记 / 22 上链 / 2 观察、默认开启 18**；产物 543098 bytes / 11223 行；core 46 模块、导出 27 / `__debug` 101 不变。

> **三源扩展（v10.1.0，2026-12-22）**：①`luoyueTx` 增 QQ `flac24bit`（`LUOYUE_TX_QUALITY` 新增 `flac24bit:"14"`，`maxQuality` 提至 `flac24bit`，探针四档）；②新增 `kugouOfficial`（`platforms:["kg"]`、`order:23`、`kg:2`、`maxQuality:"flac"`、`faultDomain/upstreamGroup:"kugou-official"`）——`songsearch.kugou.com/song_search_v2` 按歌名/歌手/时长 ±5s 匹配免费候选，`trackercdn.kugou.com/i/v2/` 用纯 JS MD5（`MD5(UPPER_HASH+"kgcloudv2")`）取直链，付费/版权曲 `status=2` 明确 `NOT_FOUND`；③`qishuiFallback` 扩 `flac` 分支（`beta-luna.douyin.com/luna/h5/track_v2` 校验 `track.id` → `api-vehicle.volcengine.com/v1/video/url` 取 `data.video_list` 原始 WAV，失败不回落 320k AAC；128k/320k 仍走原 AAC 链；`faultDomain` 独立为 `qishui`）；kg 链变为 `nianxinMcp → kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend`，tx flac24bit 链 `luoyueTx → nianxinMcp`；core 仍 46 模块，导出 27 / `__debug` 101；契约 **23 登记 / 21 上链 / 2 观察、默认开启 17**；产物 537653 bytes / 11099 行。
>
> **源接入引擎 v2（v10.0.0，2026-12-21）**：`src/providers/*.js` 每个源一份完整清单（meta + `handler` + `order` + `probe` + `endpoints` + `faultDomain` + `deliveryPlatform`），`scripts/generate-manifest.js` 派生 `generated.js`（注册顺序/handlerNames/计数/开关/探针表/故障域/端点/交付平台/HostKeeper 规则）、`index.generated.js` 与 `docs/hostkeeper-allow.generated.txt`，`npm run manifest:check` 防漂移；`25-handlers` 按清单顺序绑定实现函数并在声明/实现缺失时装配期抛错；`35-source-switch`/`12-provider-contract`/`17-health-check.buildProbeConfig`/`22-chain` 全部改读生成物。新增 `38-fault-domain` 故障域熔断（同域 2 个不同源基础设施失败/60s → 冷却 5min，最多 100 域；业务码不计；`computeEligibility` 返回 `fault-domain-open`/`SOURCE_UNREACHABLE`）。`22-chain.finalizeDelivery` 统一全部交付出口的 `crossPlatform` 与 `fallback:{mode,from,to}`。`reportPlayback` 失败清 `successCache`/跨平台缓存并写最近窗口样本（不改累计账本）。core **46** 模块，导出 27 / `__debug` **101**；契约仍 22/20/2、默认开启 16；产物 514514 bytes / 10529 行。

> **可信调度修复（v9.15.0，2026-12-21）**：`provider()` 由 `anchors` 派生 `matchMode`（`anchors:[]` ⇒ `search`，否则 `id`）并纳入契约校验；`chainSortMetric` 删除静态 `verified +0.15`，`raceFirst` 删除 verified 立即结算，改为 ID 匹配源优先、搜索匹配源只作候选等待（无剩余 ID 源/全部 ID 源失败才结算；`raceMatchWaitMs` 新语义）；`suyinKuwo`/`qishuiFallback`/`kuwoOfficial` 搜索源启用 `identityStrict`（无标签 ≥`fragmentFallbackMinSec` 片段拒绝兜底，短片段保留 `PREVIEW_FRAGMENT`）；`17-health-score` 增加每源/源×档最近 20 条、6h 半衰窗口，恢复健康态清空该窗口；异常原曲时长 >24h 视为不可判定。契约仍 22 登记 / 20 上链 / 2 观察，默认开启 16；产物 488236 bytes / 9600 行。
>
> **洛雪音源包反混淆补查（v9.14.0，2026-12-20）**：`cxzjaWy`（wy11，flac 上限）、`bileizhenWy`（wy12，flac24bit，hires 部分真 24bit/部分回退 flac16 由交付验真判档）、`nanorockyWy`（wy13，flac24bit，999000 实测 192kHz/24bit）作为独立 active 源接入 wy 链尾；契约 22 登记 / 20 上链 / 2 观察，默认开启 16；零新增平台枚举/导出面。
>
> **洛雪音源包接入（v9.13.0，2026-12-20）**：不新增登记源（仍 19/17/2、默认开启 13），只扩两条在册源的能力：`xinghaiBackend` 增 wy/kg（`kw2/wy7/kg4`，wy `flac24bit→master` 192kHz/24bit、kg `flac24bit→hires` 44.1kHz/24bit+`mainHash`、kw 上限 flac、429→`RATE_LIMIT`），`changqingVip` 更名长青海棠并增 wy（`kw6/wy10`，独立 JSON 接口主备主机，`standard/exhigh/lossless/sky`，`flac24bit→sky` 96kHz/24bit）；`provider()` 单一眼仍由 `src/providers/*` 提供 `platforms/chain/maxQuality/maxQualityByPlatform/anchors/note`，链层按平台过滤 `maxQualityByPlatform`；`25-handlers` 增加按平台 id/档位映射，不改 App 平台枚举与导出面。
>
> **架构收口（v9.12.0）**：①`dep()` 隐式依赖显式化——高频运行态模块全部改为直接 import canonical 模块，`dep()` 仅剩 `19-dispatch.js` 4 处调用 / 2 个注入名（`admit`/`computeEligibility`，形成 19↔22 最小环），`legacy.js` 仅保留 2 条 `bindDep`；②运行态与常量单一持有：新增 `26-handler-registry`（`SOURCE_HANDLERS` 共享注册表）、`36-runtime-state`（探测态/半开试探/片段旁路/限速窗口/冷启暖机/`boundedMapSet` 等唯一持有）、`37-health-constants`（`HEALTH_*` 叶子常量）；③`legacy.js` 恢复纯装配入口（229 行）：`sourceConfig` 组装抽到 `41-source-config`，14-action 请求分发抽到 `42-action-router`，保留 27 项公共导出与 89 项 `__debug`；④`25-handlers` 抽 `assertProviderPlatform`/`previewFragmentError`/`resolveTxSongMid`/`suyinPlatformProvider` 适配器收敛重复样板（912 行）；⑤兼容 re-export 标注 `[compat-reexport-frozen]` 冻结（新代码一律直连 canonical）；⑥配置热更新白名单/范围集合冻结，`g-meta` M6 守扩键。core 45 模块 / legacy 229 行 / 产物 468792 bytes。
>
> **裁决层边界（v9.9.1 收口）**：`src/core/05-verdict.js` 持有全部「结果→策略」纯函数与策略表——`ADMISSION_POLICY`/`CODE_RANK`/`FAIL_CACHE_TTL_BY_CODE`/`QUALITY_CEILING_TTL_BY_REASON`、`verdictOfCode`/`adjudicateAttempts`/`admissionLedger`/`allFailCacheTtl`/`failCacheTtlForCode`、`crossFallbackPolicy`/`isDefinitiveNoMatch`、B 方案 `evaluateFragmentFallback`、128k 预览守卫。判据采集（15-verify/08-media）、身份匹配（09-match）、调度编排（19/22）、健康状态机（17/18/34/35）、缓存计时（07-net）不并入；`22-chain` 的 `admit` 只做调用编排与交付体分类，`19-dispatch` 的 `applyAdmission` 是唯一记账 reducer。

## 三、一次点歌的完整调用链

```
App → lx.on(EVENT_NAMES.request)
      ↓  action 分发（14 个 action + cancelMusicUrl 外部取消控制 action）
      ├ musicUrl → getUrlWithFallback(platform, quality, musicInfo)
      │             ↓ 请求档同档缓存（严格同档，不跨档命中）→ 过期/不可缓存直接丢弃 → 缓存来源已关闭则丢弃 → verifyOnCacheHit（默认 true）
      │             ↓ 失败缓存命中直接抛；truthfulQuality 命中历史 ceiling 时从 ceiling 档起跑
      │             ↓ buildSourceChain：active + 平台匹配 + 有链位 + maxQuality 足够 + computeEligibility 通过
      │             ↓ 按 chain[platform] 升序，再按健康分排序（无样本/冷启动保持 buildSourceChain 顺序，不分差或同分保持链序；v9.15 起无 verified 静态偏置）
      │             ↓ fallbackRace：单链预算 max(deadline-now,0)，≤0 直接抛 BUDGET_EXHAUSTED；
      │             ↓              多链 primary/secondary 合并为 launchers 交给 raceFirst
      │             ↓ raceFirst：批大小 3、批间错峰 300ms；仅 ID+精确档直接结算；ID+降档/搜索源成功只写候选（ID+精确(3)>ID+降档(2)>搜索+精确(1)>搜索+降档(0)），仍有未完成主源时等 raceMatchWaitMs(600ms)，无剩余主源时立即结算最高候选
      │             ↓ 预算到期且已有候选 → 交付候选；否则抛 BUDGET_EXHAUSTED 并记录实际 budgetMs
      │             ↓ wrapExecute：冷却/熔断/限流检查（escapeProbe 应急探测跳过资格/熔断/dead，保留预览冷却/限流）→ handler.getUrl → validateUrl → 有损早拒/bitrate$0/$1 试听早拒 → isAudioPlayable
      │             ↓             → verifyDelivery（verifyDelivery=true 时；约 32KB / 32,767B Range 读真实时长/字节）
      │             ↓             时长比例 < verifyDurRatio 且差值 > verifyDurGapSec → PREVIEW_FRAGMENT
      │             ↓ 成功 → 按实交付档回填 quality → 写 successCache（按实际音质分槽）→ recordSuccess
      │             ↓ 失败 → admit({stage, attempts|probe|delivery|error.code}) → verdict + 代表码 + TTL
      │             ↓             → applyAdmission：预算耗尽 BUDGET 不 bump resolveDead/playDead
      │             ↓ 全档失败 → 片段兜底 → 过期缓存兜底 → 写失败缓存并聚合错误
      │             ↓ 主平台目录性失败且所有目标无候选 → tryCrossPlatformFallback（tx→wy→kw，排除主平台）
      ├ lyric / pic → wy 直连；其余明确 NOT_FOUND；出口 normalizeErrCode
      ├ health → getHealthSnapshot()（只读，零外呼）
      ├ healthEvents → getHealthEvents()（只读环形缓冲 500 条；traceId 串联，不记歌名/URL/账号/设备）
      ├ toggle → 校验 handlerId ∈ SOURCE_HANDLERS → 清 manualOff/probeState/deadCount + 重置熔断
      ├ probe / probeSource → 全量探测或单源探测；正在跑则 {running:true}
      ├ forceQualityProbe → 手动解除档位短路，只放行一次
      ├ reportPlayback → App 真实播放回传；playDead 的唯一真实播放入口
      ├ config → 读（卡密脱敏）/ 写（40 个数字 ALLOWED_KEYS + 9 个布尔 ALLOWED_BOOL_KEYS + probeSongPool，范围钳制）
      ├ exportHealthState / restoreHealthState → schema v2；完整态 7 天 TTL、controls-only 不受 TTL；源版本 9.1.2，恢复兼容不高于当前版本
      └ trend → {history, maxPoints}
```

## 四、状态机

| 状态机 | 状态/阈值 | 迁移条件 |
|---|---|---|
| 源级 + 档级断路器 | `closed → open → half-open → closed/open` | 连续失败 ≥ `breakerThreshold`（默认 3）→ 该档 open；`syncSourceBreaker` 聚合：所有档 open 才源级 open，任一档 half-open 则源级 half-open；半开成功 → closed；半开遇 429 直接重熔 |
| 全冷却应急探测（v10.15.0） | 每平台 30s 最多 1 次 | 某档链空且 `skipped` 含 `open`/`resolve-dead`/`play-dead` 注册源 → 健康最优源 `escapeProbe` 一次；成功 `recordSuccess` 复位；失败只记 `source_result`，不增失败计数/不刷冷却；429/关源/短路不参与 |
| 播放摘除 `playDead` | 连续 3 次真实播放失败 | 5 分钟（`playDeadReviveMs`）后半开试探；只由 `reportPlayback` 累计 |
| 取链摘除 `resolveDead` | 连续 3 次取链/准入失败 | 与 `playDead` 共用 5 分钟复活窗口；**预算耗尽 BUDGET 不累计** |
| 源级限流 | 连续 3 次 429 → `rateLimited` | 退避 `rateLimitBackoffMs` 默认 30s；半开试探遇 429 直接重熔；`sourceCooldownMs=0` 表示使用配置退避 |
| 档位短路 | 同源同档 `success=0` 且 `definitiveFail+linkExpired >= qualityShortCircuitSamples`（默认 3） | 普通源 1h 后再探，唯一高质源 10min 后再探；`forceQualityProbe` 可手动解除 |
| 探测休眠 | 连续 3 轮失败 → `sleeping` | 每 10 轮唤醒试探；PASS 复位熔断与限流；UNKNOWN 不关闭、不累计失败 |
| 缓存 | 成功 LRU 500 / 失败 LRU 300 | 成功 TTL：flac/320k 30min，128k 6h；失败 TTL：预算/网络/限流 0，404/错歌 1h，410 1min，片段 30s，非音频/流列表 1min |

## 五、账本口径（数字别混）

| 账本 | 记什么 | 不记什么 |
|---|---|---|
| `totalRequests` / `totalSuccess` | 真实发出的请求 / 真实交付 | 冷却跳过、熔断跳过、限速跳过 |
| `byQuality.fail` | 该档业务失败 | 429 不计入 |
| `byQuality.linkExpired` | 410 死链（必须带 `err.code`） | 超时/网络异常（走熔断，不判死链） |
| 健康分（10 分制） | 最近窗口样本（每源/源×档最多 20 条，6h 半衰按时间加权成功率/均时）优先；无最近样本回退累计/探测口径；连续失败惩罚（`HEALTH_PRIOR_K=4`，时间惩罚上限 0.5，连续失败步进 0.08 上限 0.5） | 无版权 404 单独计数，不进成功率分母 |

## 六、跨仓契约（App 侧依赖，改了就炸）

1. **版本唯一真相**：脚本 `@version` 首 token；`@description` / `logInfo` 不再作为版本识别依据。App 内置版本不可解析时不覆盖现有源，禁止降级。
2. `sourceConfig` 每个平台必须声明 `actions`：`musicUrl`、`health`、`toggle`、`probe`、`probeSource`、`reportPlayback`、`config`、`trend`、`healthEvents`、`exportHealthState`、`restoreHealthState`、`forceQualityProbe`；wy 额外 `lyric`/`pic`，kw 额外 `pic`；`fallbackOwner:"source"`；`send(inited)` 声明 `mediaEnvelope:2`。
3. `musicUrl` 返回 `{url, quality?}`：`quality` 必须是**实交付**音质，不能是请求档位。
4. 错误对象必须有 `err.code`（19 个 `ERROR_CODES` 键名），App 按码分类；只有 message 会显示"未知错误"。
5. `config` 写只接受 40 个数字键 + 9 个布尔键 + `probeSongPool` + 2 个凭据键（`cxzjaWyToken`/`yunmgeKwToken`，只写不读、响应与日志仅掩码）；与 App 41 键对表（App 侧 32 数字 + 9 布尔），8 个 source-only 数字键为 `probeConcurrency`、`probeTierCoreInterval`、`probeTierSecondaryInterval`、`qualityShortCircuitUniqueProbeMs`、`crossPlatformGraceMs`、`verifyMinPlausibleSec`、`verifyRetryTimeoutMs`、`fragmentFallbackMinSec`。
6. 健康态持久化 schema v2：完整态 7 天 TTL、controls-only 永久；导出源版本 9.1.2，恢复兼容不高于当前版本；禁止 URL/歌名/账号/设备。
