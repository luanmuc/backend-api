# 音源仓库压力测试计划 v2.0（重构版）
> **v10.20.0 增补（2027-01-02，已推送并随 App v1.9.5-b10 发布）**：源仓 v10.20.0（577977 bytes / 12204 行）随机点歌秒播再优化：压测关注：①竞速首批 ID 主源优先启动；搜索+降档候选 rank 0 默认只等 300ms，rank 提升按首候选时间重算窗口（不重复吃满窗口、慢速 ID 精确源仍可在 `matchWaitMs` 窗口内反超）；②`r165-quality-flow.js` **11/0**（R180-1~4：搜索降档约 300ms、rank 提升按首候选重算窗口、首批排序 ID 先于搜索、刚验真 exact 60s 内 0 探针而 120s 旧标记仍探针）；③`isAudioPlayable` 1 字节 Range + 1200ms 仅用于 suyin 内层 410/假链预筛，外层 32KB 完整验真与片段/时长判据不放松；④刚验真 exact 缓存 60s 免重探仅限 `verifiedAt` 存在且 `verified !== false`、同档、非临期；旧条目/unknown/estimated 仍复验；压测面 `npm test` 74 脚本、`r165-quality-flow.js`、`verify-bundle` 8/0、`self-check`、`docs-audit`、`api-surface`、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --full --strict` **22 killed / 0 survived**。
> **v10.19.4 增补（2027-01-02，已并入 v10.20.0 推送并随 App v1.9.5-b10 发布）**：源仓 v10.19.4（574496 bytes / 12166 行）恢复手动随机点歌秒播并新增后台严格升级窗口：压测关注：①普通点歌不传 `waitForExactMs` 时，fast 降档候选在 600ms 窗口内立即结算，慢主源不再拖到 3~4 秒；②`waitForExactMs` 仅作为可选请求参数生效，`strictQuality` 不跨平台、不污染普通单飞键，超时/失败不写错误缓存；③`r165-quality-flow` 7/0（R179-1 80ms 窗口测试 <500ms 结算、R179-2 窗口内精确反超）；压测面 `npm test` 74 脚本、`r165-quality-flow`、`verify-bundle` 8/0、`self-check`、`docs-audit`、`test:stress`、`test:mutation`。
> **v10.19.3 增补（2027-01-02，已推送并随 App v1.9.5-b9 发布）**：源仓 v10.19.3（574531 bytes / 12175 行）修复精确试听标记绕过 30s 兜底下限（`bitrate$0/$1` → `fragmentKnownTrial` → `classifyFragmentCandidate` 返回 `too-short`）、收紧 `flac24bit` 单档预算 6000→2500ms，并修正跨平台 grace 抢先失败覆盖主链 `PREVIEW_FRAGMENT`/`NOT_AUDIO` 错误归因（U16）；压测关注：①仅启用 `suyinKuwo` 请求 320k 不再交付 6 秒试听版（实网 `PREVIEW_FRAGMENT`）；②`nianxin-preview-floor` P21 试听标记回归 **27/0**；③`flac24bit tx` 实网约 9.7s 降档 320k 成功（原 15s 预算耗尽失败）；压测面 `npm test`、`verify-bundle` 8/0、`self-check`、`docs-audit`、`test:stress`、`test:mutation --full --strict`。
> **v10.19.2 增补（2027-01-02，已推送并随 App v1.9.5-b5 发布）**：源仓 v10.19.2（574376 bytes / 12170 行）修复试听片段兜底复用过期签名链；压测关注：①片段直链过期/临期/正常三态判据（`verdict-consolidation` F2）；②`fragmentUrlMap` 记录 `expiresAt` 与片段交付透传；③过期片段不再被当试听版反复交付/重试；压测面 `verdict-consolidation` **32/0**、`npm test` 74 脚本、`verify-bundle` 8/0、`self-check`、`docs-audit`、`test:mutation --full --strict` **22 killed / 0 survived**。
> **v10.19.1 增补（2027-01-02，已推送并随 App v1.9.5-b3 发布）**：源仓 v10.19.1（574047 bytes / 12166 行）修复未验真交付缓存策略回归；压测关注：①未验真交付 `verified=false/cacheable=true`（App 2 分钟短 TTL 预取接力）；②源侧成功缓存不写未验真、跨平台缓存拒绝 `verified=false`/`cacheable=false`；③片段/过期仍 `cacheable=false` 禁落盘；压测面 `playback-cache-repair` **13/0**、`npm test` 74 脚本、`verify-bundle` 8/0、`self-check`、`docs-audit`、跨平台/取消回归、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --full --strict` **22 killed / 0 survived**（killed 率 100%）。
> **v10.19.0 增补（2027-01-01，本地提交未推送）**：源仓 v10.19.0（573917 bytes / 12163 行，19/19/0、默认开启 16，端点 37 / HostKeeper 28）两轮审计收口；压测关注：①短原曲（<90s）片段判据收紧后 b-logic C1 与 `stress-round4` V12d 的 80s→40s 改为 REJECT；②SF-02 缓存契约 `expiresAt/verified/cacheable` 与片段/不可缓存不落盘（U5 跨平台测试夹具 `vkey` 不再含 `test` 词根，避免被 `isPreviewFragmentUrl` 误判）；③SF-09 取消链路 z-cancel Z12/Z13、跨平台/单飞取消；④SF-10 `host-audit` 硬编码主机门禁、HostKeeper 28；⑤SF-01/SF-03/SF-04 数据化与拆分后 `v10-engine` V9/V10、`api-surface` 103；⑥新增测试 `handler 模块 19 个（17 provider + shared/runtime）`。2027-01-01 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived**；`npm test` **74 脚本 rc=0**；`verify-bundle` **8/0**、`self-check`/`manifest:check`/`inventory`/`api-surface`/`docs-audit` 全过。

> **v10.11.0 增补（2026-12-24）**：源仓 v10.11.0（525848 bytes / 11143 行，19/19/0、默认开启 16）源本体通读缺陷修复；压测关注：①固定 ID 探针不轮换/不展开第二首、UNKNOWN 探针不计统计；②分片与未知总字节不伪造时长、BOM m3u8/STREAM_PLAYLIST 拒收、206 无 Content-Range `totalBytes=0`；③健康快照只读不写 deadline；④half-open 并发跳过不误回退，半开成功且请求档与实交付档不同时同步复位请求档 breaker（`stress-round4` V5 隔离单源断言回 closed）；⑤跨平台 au 零外呼/缓存探活异常回退/慢主平台晚失败不杀在飞跨平台；⑥晴亮备用 429 与取消保原码、咪咕时长不符不回退 `matched[0]`、档位小写与熔断计数重置；⑦新增 `v1011-fixes` 22/0，既有 164 条压测与 mutation 22 killed 全量回归；`test:mutation` MU12/MU15 锚点同步新源码。2026-12-24 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`npm test` **65 脚本 rc=0**。
> **v10.10.0 增补（2026-12-24）**：源仓 v10.10.0（546383 bytes / 11075 行，19/19/0、默认开启 16）生命周期裁决接入日报/告警；压测关注：①新增逻辑只在 `health-daily`/`health-alert`/`lib/playable.js` 离线链路，不进运行时热路径，确认既有 164 条压测与 mutation 22 killed 全量回归；②`test/audit/lifecycle-daily.js` D1~D7 覆盖可播口径共享、摘要、渲染、CLI 集成、告警正文/空正文/旧格式/并存两段；③`health-daily` 19 源真实 chain-sample 生成 `lifecycleAuto.summary.actionable=8`、`items=8`；④文档台账与 CI 接入不破坏既有门禁。2026-12-24 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`npm test` **64 脚本 rc=0**。
> **v10.9.0 增补（2026-12-24）**：源仓 v10.9.0（546370 bytes / 11075 行，19/19/0、默认开启 16）生命周期自动裁决；压测关注：①新增 `lifecycle-auto` 属离线工具，不进入运行时热路径，确认既有 164 条压测与 mutation 22 killed 全量回归；②`lifecycle-auto` 的窗口/连续天数/阈值边界/凭据守卫/名额阻塞/过期证据由 `test/audit/lifecycle-auto.js` 10/0 覆盖；③`health-daily` 仅导出 `isPlayableLabel` 无行为变更；④`source-pipeline` next 文案变更不改变队列数据与 P1~P7。2026-12-24 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`npm test` **63 脚本 rc=0**。
> **v10.8.0 增补（2026-12-24）**：源仓 v10.8.0（546350 bytes / 11075 行，19/19/0、默认开启 16）源准入体检流水线；压测关注：①新增 `source-intake` 属离线工具，不进入运行时热路径，确认既有 164 条压测与 mutation 22 killed 全量回归；②`source-intake` 的 8 道闸门/沙箱隔离/CLI 退出码由 `test/audit/source-intake.js` 8/0 覆盖；③`source-pipeline` discover 文案改动不改变队列数据与 P1~P7 断言。2026-12-24 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`npm test` **62 脚本 rc=0**。
> **v10.7.0 增补（2026-12-23）**：源仓 v10.7.0（546385 bytes / 11075 行，19/19/0、默认开启 16）念心 kw 旧直链并回；压测关注：①`nianxinMcp` kw 链位 7（changqingVip 后 / kuwoStream 前），128k/320k/flac 链进入、flac24bit 链排除（`maxQualityByPlatform.kw="flac"`）；②kw URL 仅 standard/exhigh/lossless，`flac24bit` 与缺 ID 显式 `PARAM_ERROR`，ID 回退 rid→songmid→id→songId；③`kw.php` 偶发 76,766B/12s 试听片段由既有验真/preview floor 拦截，不缓存未验真成功；④wy/tx/kg 旧 `mcp.nianxinxz.com` 通道不回退；⑤新增 `v107-sources` 4/0，smoke 67 组、`v101-sources` 8/0、`npm test` 61 脚本；既有 164 条压测与 mutation 22 killed 全量回归。2026-12-23 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`npm test` **61 脚本 rc=0**。
> **v10.6.2 增补（2026-12-23）**：源仓 v10.6.2（545202 bytes / 11053 行，19/19/0、默认开启 16）拾光吸收与降档优化；压测关注：①落月风控/限流归 `RATE_LIMIT` 后不写失败缓存且不误锁普通 `NOT_FOUND`；②咪咕组合词未命中回退纯歌名（网络异常不吞）；③`flac`/`flac24bit` 对已知酷我线路 `.mp3/.m4a/.aac` 直链在 1KB 验真前拒绝，其它源（如 `suyinKuwo`）仍按真实交付档回填不误伤；④跨档跳过本轮 `NETWORK_ERROR/NETWORK_TIMEOUT/RATE_LIMIT/SERVER_ERROR` 源，128k 末档保留全候选；既有 164 条压测与 mutation 22 killed 全量回归。2026-12-23 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`npm test` **60 脚本 rc=0**。
> **v10.6.0 增补（2026-12-23）**：源仓 v10.6.0（541656 bytes / 10992 行，契约 19/19/0、默认开启 16）真实可用性收口，压测/回归关注：①`qishuiFallback` 默认关闭（默认链/探针/健康快照均不含，手动开关可恢复原链序）；②`health-daily` 连续 ≥3 天全失败 streak（成功/缺日中断、仅默认启用源、qishui 不再入治理）；③V8 新增回归；实跑 S12/0 + T14/0 + V138/0；`test:mutation --full --strict` 22 killed / 0 survived。
> **v10.6.1 增补（2026-12-23）**：源仓 v10.6.1（541677 bytes / 10996 行，19/19/0、默认开启 16）健康快照透出；压测关注：快照 `byQuality` 计数完整性与缺省归零（S3），无运行时热路径变更。
> **v10.5.0 增补（2026-12-23）**：源仓 v10.5.0（541212 bytes / 10992 行，契约 19/19/0、默认开启 17）可用性收口，压测/回归关注：①凭据热更新：`config` 写 `cxzjaWyToken`/`yunmgeKwToken` 后 `updated` 仅返回 `***已设置***`，响应/日志无明文；带空白/控制字符/超 512 拒绝；空串清空后 `publicConfig` 无该键；②共享基础设施域名到期分档：观测日 2026-12-23 下 `2027-01-01` 注入 `wwwweb.top` critical（≤7）、`haitangw.cc` warning（≤14）、`nianxinxz.com` notice（≤30）、`kxwa.top` ok（>30），`alerts=3`；health-daily 预警章节/badge 与 `sharedInfra` JSON 同步，无预警时不渲染；`--strict` 预警即 exit 1；③真实网络复核：qishuiFallback 固定样例 kw/wy/tx 均快速失败（搜索未命中同名歌手，非超时），不调 flac 6s 预算；nianxinMcp wy/tx 可播；cxzja/yunmge 缺 token `CONFIG_ERROR`（默认关闭）；④既有压测 164 条（S12+T14+V138）与 mutation 22 killed 全量回归；⑤App 健康页凭据 token 录入/本机保存/启动注入/热更新（配置契约 40 数字 + 9 布尔 + 2 凭据字符串，SC26/SC27，三语 1075 键）。2026-12-23 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived（100%）**；`npm test` **60 脚本 rc=0**（含 `v10-engine` 9/0）；App `check_source_config_contract` **32/0**。

> **v10.4.0 增补（2026-12-23）**：源仓 v10.4.0（540154 bytes / 10970 行，契约 19/19/0、默认开启 17）。压测/回归关注：①凭据源 `cxzjaWy`/`yunmgeKw` 默认不进链不探测，缺 token 直调报 `CONFIG_ERROR`，注入 token 后可手动开启并进链；②退役 6 源不在产物/生成物/链/探针中，`source-inventory --check` 锁 19/19/0 + `ACTIVE_ALLOWLIST` + probation≥7 天；③共享基础设施台账（2 组网段、4 个域名到期记录）与 `shared-infra-audit.js` 的 `--json/--dns/--strict`；④既有 164 条压测（S12+T14+V138）与 mutation 22 killed 全量回归；⑤新增 60 个 npm test 脚本含 `v10-engine`/`source-pipeline`/`s-source-lifecycle` 等 19 源适配。

> **v10.3.1 增补（2026-12-23）**：源仓 v10.3.1（547297 bytes / 11315 行，契约 25/23/2、默认开启 19）上游治理与巡检修复，压测/回归关注：①`source-audit` 不可播行写 `NOT_PLAYABLE`（曾假绿），`chain-sample`/健康日报「出链且可播」口径，旧链抽样假绿在日报被判失败且不改写历史；②端点登记 37（+zrcdy、−htw 死备用、−changqing wy 双端点），HostKeeper 27 规则；`probe` 去 query/子路径/同 origin 根路径匹配，`yunmgeKw` 517/508/514→`RATE_LIMIT`、503/530→`SERVER_ERROR`；③HTTPS 升级（`wyOuter` 落点 `upgradeToHttps`、Kuwo 三接口/`kuwoOfficial`/`helloworldKw`）、`helloworldKw` 不再请求 htw 备用、`changqingVip` 平台/链位/档位收口 kw-only 且直调 wy `PARAM_ERROR`、`qingliangTx` 主域 401 冷却直走备用、`qishuiFallback` 未命中 `noRetryHost` 不重复请求备域；④8 个 active 源 `reviewAt/reviewEveryDays` 回填、active 缺复核日契约失败；⑤既有压测 164 条（S12+T14+V138）全量回归。2026-12-23 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived**。
>
> **v10.3.0 增补（2026-12-23）**：源仓 v10.3.0（551132 bytes / 11375 行，契约 25/23/2、默认开启 19）酷我补源，压测/回归关注：①`yunmgeKw` 仅 128k/320k/flac，`flac24bit` 明确 `PARAM_ERROR` 不静默降级，`flac` 只取 `2000kflac` 且 `.flac` 结尾项（避开 m4a/4000kflac）；②上游 1 req/s 限流 `code:511`/429 归一 `RATE_LIMIT` 并带 `err.code`，不退化成业务无版权失败；③按 `name=歌名 歌手` 查询且返回 `song_id` 必须等于请求 rid，歌名/歌手/时长(±5s) 不符抛 `SONG_MISMATCH`，防搜索首条错歌；④kw 链尾新增 `yunmgeKw` 后既有源优先级不变，`kw` 链 11 源；⑤HostKeeper 派生 29 域名（新增 `api.yunmge.com`，裸 IP 仍 2）；⑥既有压测 164 条（S12+T14+V138）全量回归。2026-12-23 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived**。
>
> **v10.2.0 增补（2026-12-22）**：源仓 v10.2.0（543098 bytes / 11223 行，契约 24/22/2、默认开启 18）网易补源与限流修复，压测/回归关注：①`baimusicWy` 三档直链 128k/320k/flac 与 `flac24bit` 明确 `PARAM_ERROR`（不静默降级），非 `music.126.net` 与 `d1.music.126.net/dmusic/` 试听链拒绝，HTTP 上游链升级 HTTPS；②`cxzjaWy` 429/511/514 统一 `RATE_LIMIT`（HTTP 200 + code 514 也要归一，不退化成业务失败）；③wy 链尾重排后 `suyinKuwo`/`xinghaiBackend` 等既有源优先级不变，`baimusicWy` 仅 `maxQuality=flac` 不进 flac24bit 候选；④HostKeeper 规则仍 28 域名（裸 IP 不新增域名规则）；⑤既有压测 164 条（S12+T14+V138）全量回归。2026-12-22 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived**。
>
> **v10.1.0 增补（2026-12-22）**：源仓 v10.1.0（537653 bytes / 11099 行，契约 23/21/2、默认开启 17）三源扩展，压测关注：①`kugouOfficial` 免费曲 `flac/320k/128k` 直链与付费/版权曲明确 `NOT_FOUND`（不跨曲凑数、不空耗链）；纯 JS MD5 key 与搜索匹配（歌名+歌手+时长 ±5s）；②`luoyueTx` `flac24bit→quality=14` 超大 FLAC（~187MB）Range 验真与预算；tx flac24bit 链 `luoyueTx → nianxinMcp`；③`qishuiFallback` `flac` 原始 WAV：`track_v2` track.id 校验、vehicle `data.video_list` 提取、`video_model` base64 不可用、失败不回落 320k AAC、首次搜索 3.8–4.6s + 2×2500ms 接近 6s 预算；④`faultDomain`：`qishui` 独立（`kxwa` 仅剩 `xinghaiBackend` 单源，故障域测试改用 `haitangw` 双源）；⑤HostKeeper 派生 28 域名（`songsearch.kugou.com`/`trackercdn.kugou.com`/`beta-luna.douyin.com`/`api-vehicle.volcengine.com`）。
>
> **v10.0.0 增补（2026-12-21）**：源仓 v10.0.0（514514 bytes / 10529 行，契约 22/20/2、默认开启 16）为源接入引擎 v2，无新增源/端点/能力缺口；压测关注：①故障域熔断（同域 2 个不同源基础设施失败/60s → 冷却 5min，`NOT_FOUND` 等业务码不计，其他故障域独立，任一源成功恢复正常）由 `v10-engine` V2a/V2b 覆盖；②K32 播放失败清 successCache/跨平台缓存且只写最近窗口样本不改累计账本（V3）；③跨平台所有交付出口统一 `crossPlatform/fallback.mode`（V4）；④生成探针 22 源 vs 运行期默认 18 源（V5）；⑤HostKeeper 派生清单 24 域名（V6）；⑥既有压测 164 条（S12+T14+V138）全量回归。2026-12-21 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived**。
>
> **v9.15.0 增补（2026-12-21）**：源仓 v9.15.0（488236 bytes / 9600 行，契约 22/20/2、默认开启 16）为可信调度修复，无新增源/端点；压测关注：①搜索匹配源（`suyinKuwo`/`qishuiFallback`/`kuwoOfficial`）`matchMode:"search"` 成功只写候选，仍有 ID 匹配源时等 `raceMatchWaitMs`，无剩余 ID 源立即结算，ID 源全失败结算候选；②冷启动排序与 `buildSourceChain` 一致（无 verified 静态偏置）；③`identityStrict` 拒绝 ≥30s 无标签片段为 `SONG_MISMATCH`，<30s 仍 `PREVIEW_FRAGMENT`；④健康分最近 20 条 / 6h 半衰窗口与恢复清零；⑤`stress-test` S9、`stress-round3` T5、`stress-round4` V12/V39 片段兜底夹具改用 `helloworldKw` 或给 FLAC 加 TITLE 标签，保留原闸门/时长边界覆盖；`z-cancel` Z6b/Z6c、`quality-chain-sort` Q8~Q10 新增。2026-12-21 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**，`test:mutation --full --strict` **22 killed / 0 survived**。
>
> **v9.14.0 增补（2026-12-20）**：源仓 v9.14.0（483823 bytes / 9524 行）新增 `cxzjaWy`/`bileizhenWy`/`nanorockyWy` 三条网易补源（wy 链 11/12/13，契约 22/20/2、默认开启 16）；压测关注：新源缺 id/不支持档位 PARAM_ERROR、JSON `data.url` / 直出 URL 的 128k 保底与 flac24bit 验真判档、chain-golden 与等价基线新链序；已有压测断言口径不变；2026-12-20 实跑 **S 12/0 + T 14/0 + V 138/0（164/0）**，`test:mutation --strict` **22 killed / 0 survived**。
>
> **v9.13.0 增补（2026-12-20）**：源仓 v9.13.0（473772 bytes / 9292 行）新增两条多平台源路径，压测/回归关注：①`xinghaiBackend` wy `flac24bit→master`、kg `flac24bit→hires`（`mainHash`）与 429→`RATE_LIMIT`；②长青海棠 wy `standard/exhigh/lossless/sky` 档位映射与主备主机切换；回归用例在 `test/audit/h-toggles.js` H15~H19（5 条），原有 S12 / T14 / V138 / D3 共 167 条压测断言口径不变；`test:mutation` 仍 22 killed。
>
> **重构说明**：原文件是第五轮压测的「覆盖率盲区清零」分册，标题与内容已不符。本文件重构为音源仓压测的**唯一入口**，覆盖三代压测脚本 + 本轮音质政策变更的压测关注点。
>
> **基线（唯一真值，2026-11-23）**：源仓 `master` **v9.3.3**（`ae13b6d`，产物 **400561 bytes / 7725 行**，错误码 **19** 个，ed25519 keyId=**k1**）；`npm test` **52 个脚本**（v9.9.1 起）/ 压测 **167 条**（S12 + T14 + V138 + D3）/ 变异 **22 killed**；App **v1.9.2-b207**（`1f9d62c3`，当前 HEAD；发布点 `8adc5d46`，已推送）。
>
> **R71~R74b 新增压测面（本轮并入）**：①`UNSUPPORTED_ACTION` 为**第 19 个**错误码（未知源 action 归一，`T8` 硬编码计数须同步）；②`sign-release` 裸 `git push` 被 `docs-audit` 并发提交顶掉（**R73**，已补 rebase，见 §3 表）；③App 侧全仓裸 console 归零后，音源侧 `logger` 相关跨仓断言无变化（音源自身不打 logger 通道）。
>
> **目标**：用可重复的纯 Node 压测，证明大并发、档位矩阵、跨平台、缓存上限、故障注入、边界输入下「不崩、不越界、不串歌、不假交付」。

## 1. 压测分组与边界

| 组 | 脚本 | 条数 | 覆盖边界 | 通过标准 |
|---|---|---:|---|---|
| 一代 S | `stress-test.js` | 12 | 档位矩阵（128k/320k/flac/flac24bit）、30 并发、探针故障注入 14 种 | 12/0，不崩、档位不串 |
| 二代 T | `stress-round3.js` | 14 | 跨歌冷却、冷却时长、缓冲撞车、片段率 | 14/0 |
| 三代 V | `stress-round4.js` | 138 | 跨平台 13 组 + 故障谱系 + 不变量 + 阈值边界 + 配置面 + 兜底档实证 + 无时长片段下限（V40）+ 兜底片段时长下限（V40c~V40e） | 138/0 |
| 四代 D（v8.17 巡检边界） | `probe.js` / `chain-sample.js` / `pull-device-digests.js` | 3 | `--reps` 1–10、当日样本 <2×端点 exit 3、chain/device 30/60 天滚动、匿名 403 降级 0 行 | 手测 rc0（51 样本 / 8·11 出链 / 1 条真机） |
| **合计** | — | **167** | — | **167/0** |

> 三组压测之外，CI 另有 `stress-long` job（长跑档，约 11 分钟）；本地按需执行，不并入 `npm test`（计时类断言与审计同跑会假红）。

> 音质真实标签（`quality-truth` 9 条）与音质政策优化（`quality-policy-v2` 12 条）属**审计**，不重复计入压测；其边界见 `AUDIT_PLAN_v10.md` §3。

## 2. 执行顺序

```bash
node test/stress-test.js                # S  12
node test/stress-round3.js              # T  14
node --expose-gc test/stress-round4.js  # V 138
node test/mutation/run.js --full --strict  # 变异 22 killed/0 survived（不可与压测同跑）
```

> 压测与变异不可同跑；计时类断言在高 CPU 抢占下会假红。

## 2b. 定制功能压测映射（排除车机版）

| 定制功能 | 压测脚本 | 条数 | 压测边界 |
|---|---|---:|---|
| 音质降级链/档位矩阵 | `stress-test` S 组 | 12 | 四档不串/30 并发/探针故障注入 14 种 |
| 跨歌冷却/缓冲撞车/片段率 | `stress-round3` T 组 | 14 | 冷却时长/缓冲撞车 |
| 跨平台/故障谱系/不变量/阈值/兜底档 | `stress-round4` V 组 | 138 | 13 组/故障谱系/阈值边界/兜底片段下限 |
| 音质政策（能力备档/短路/唯一源探路/旧快照兼容） | `quality-policy-v2`（审计归属，不计入压测） | 12 | QP1~QP12 |
| 音质真实标签（Range 探针/片段兜底） | `quality-truth`（审计归属，不计入压测） | 9 | QT1~QT9 |
| 变异测试 | `mutation/run.js` | 22 | killed 22 / survived 0 |

> 车机版相关项已移出本计划。


> **v9.9.0 新增压测关注点（2026-12-18）**：①四新源 mock 链路：`nianxinMcp` 302 URL / tx `standard` 超时重试 / kg 基础 hash vs 档位 hash；②`miguOfficial` 搜索补 copyrightId（title/artist/时长容差）、PQ 响应 URL 路径替换（320k/flac/flac24bit）与 VIP 无 url；③`qishuiFallback` X-Token 生成、歌名+歌手过滤防翻唱、`higher/highest`、五平台链尾；④`kuwoStream` 逐档 Range 206 判定与 400 切下一档；⑤FLAC STREAMINFO 位深判档（44.1/48k 24bit、6ch 16bit、截断头）；⑥契约 19/17/2、默认开 13、`chain-golden` 9.9.0、`REPORT_QUALITIES` 24bit。
> **v9.8.0 R93 新增压测关注点（2026-12-17）**：①动态档位（suyinKuwo types 1-based 缺档/越界/未知 type）与 changqingVip level 映射三档；②媒体验真极端长度（超大/截断/非音频/错误 Range 尾段）与 `verifyDurMaxRatio`/`verifyDurMaxGapSec` 边界；③取消/超时在竞速与跨平台下不串账；④4xx 分流（401/403/404/410/429）与分级 TTL；⑤健康快照限流三字段跨重启保留；⑥`chain-golden` 9.8.0 含 kw/320k `changqingVip`；⑦bundle 431931 bytes / 8275 行与契约 15/13/2（默认开 9）。

---

## 3. 音质政策变更的压测关注点（`fb94fcf` 新增）

| 关注点 | 判据 | 守的脚本 |
|---|---|---|
| 档位矩阵仍全链 | 128k/320k/flac/flac24bit 四档全链选择不被 `qualityConfidenceOf` 改变 | `stress-test` S 组 |
| 片段兜底语义 | 全档片段兜底仍返回 `fragment:true` + `confidence:unknown`，不把片段计完整交付 | `quality-truth` + `stress-round3` |
| Range 探针回归 | 上游忽略 Range 返回 200 全量时采用 `content-length` 作为整文件字节 | `quality-truth` QT-9 |
| 能力备档不续期 | 同档重复低质不刷新 `nextProbeAt`；transient 10min 后可试高质 | `quality-policy-v2` QP1~QP3 |
| 短路只算确定性失败 | 3 次超时不短路（走 breaker）、3 次 410 才短路 | `quality-policy-v2` QP4~QP5 |
| 唯一源探路窗口 | 平台内唯一高质源短路后 10min 放行一次 | `quality-policy-v2` QP9~QP10 |
| 旧快照兼容 | 缺 `definitiveFail` 的旧快照恢复回退旧 `fail` | `quality-policy-v2` QP8 |
| **健康快照版本兼容（v8.16.1）** | 旧版本快照按**数值比较**接受（`8.16` < `8.16.1` 仍拒），白名单 `[8.14.1, 8.15.1, 8.16.0, 8.16.1]`；不得因放宽而收下任意结构 | `health-persistence-v2` 10/0、`aa-p3-persist` 10/0 |
| **产物一致（v8.16.4）** | `lx-source.js` 6083 行 / 320161 bytes / `@version 8.16.4`；`chain-golden.json` 含 `version`/`sourceHead`（8.16.3） | `verify:bundle` 8/0、`y-provider-contract` Y9 |
| **拆包后行为等价（v9.0）** | 6272 行拆成 1290+33 模块后，链选择/档位/记账/取消行为必须逐项与 `test/fixtures/equiv-baseline.json` 一致（`equiv` 基线已随 9.0.0 重建）；`legacy` 行数不得回长、模块依赖已显式化（仅剩 19-dispatch 2 个 `dep()` 注入名） | `layer-check` L1~L6 + `verify:bundle` 8/0 |
| **发布签名与验签（v9.0）** | 真私钥签 v9.0.0 → App 内置 k1 公钥验 `{ok:true}`；**篡改产物中间字节必须验签失败**（尾部字节替换不算篡改，末尾本来就是换行）；无 `LX_SIGNING_KEY` 时跳过签名而不产半成品 | `sign-release` + App `check_source_signing` 6/0、`check_source_update_fetch` 9/0、`check_source_update_apply` 12/0 |
| **版本区间判定（v9.2/v9.5）** | 同主版本 + 最多前跳 2 minor + 仅同 minor 允许补丁回退；**不得有绝对 minor 下限**（否则 9.0.0 的 minor=0 会被判死、在线更新整体失效） | 12 条区间用例（含 9.0.0→9.1.0 采用 / 9.0.0→9.3.0 拒绝 / 9.0.0→8.16.4 拒绝） |
| **通读缺陷回归（v8.16.2）** | R-01~R-12 逐条有可用断言：档位熔断跨重启保留、真实音质入账、播放分账、快照运行期资格、试探键清理、半开名额后置、gateErr 带码、跨平台可取消、兜底结构化、ttl 死分支、7 项静态确认 | `readthrough-fixes` 18/0 |
| **巡检链口径单一真相（v9.1.4）** | `ok` 只认**端点级**最终结论（`httpOk && payload`），`httpOk`/`httpReason` 保留 HTTP 事实；成功率只有**探测级**一套（`rateRaw` + `wilsonLow`）；param 类端点一律不判可用；`legacy` 记录不参与统计；`consecutiveFail` 按全历史 | `probe --assert-samples`、`tg-truth` 口径一致、`f-repo` 57/0 |
| **仅试听降级（v9.1.4，用户口径）** | juheTx《晴天》稳定 60.1s / 960887B 试听片段 → 判「可用但受限」（`ok:true` + `fragment:true` + 实际时长），README 显示 `🟡 可用（仅试听 60s/271s）`、日报单列且**不进「需处理」**；依据是源本体 `src/core/15-verify.js` 的 `PREVIEW_FRAGMENT` 会拦截并换源，用户听不到片段 | 真实 `probe --reps=1` 三轮（可用 10/12） |
| **未知源 action 归一（R71d）** | `forceQualityProbe` / `reportPlayback` 对未注册源返回 `{ok:false, code:'UNSUPPORTED_ACTION', reason:'UNKNOWN_SOURCE'}`，不再抛裸异常；App `isBusinessRejection` 认这个码、不弹错误 | `force-probe-contract` FP4（带 code 断言）、`stress-round3` T8（19 码）、App `check_health_status_refactor` HS19 |
| **`sign-release` 推送竞态（R73）** | 三个写 master 的点里只有 `sign-release` 是裸 `git push`，会被 `docs-audit` 并发提交顶掉（`! [rejected] master -> master (fetch first)`，run `44924159855`）；必须 `git fetch origin master` + `git rebase origin/master` + `git push origin HEAD:master` | 修后 run `44925546101` 1m39s 全绿；重签提交 `754e996` 把 manifest 刷为 379380 / `487606a8` / k1 |

## 4. 本轮实测结果（2026-11-23 · v9.3.3 / `ae13b6d`）

| 项 | 结果 |
|---|---|
| `npm test`（**51 个脚本** = 冒烟 1 + 审计 48 + 压测 2） | **RC=0**；T 14/0、V 133/0 |
| `stress-test`（S，**不在 `npm test` 链上**，须单跑） | **12/0** |
| `stress-round3`（T，链内） | **14/0** |
| `stress-round4`（V，链内） | **133/0** |
| **压测合计** | **159/0**（S12 + T14 + V133） |
| 变异 `--full --strict` | **22 killed / 0 survived / 100%** |
| `v9-gate.sh --group core` | **通过 35s**（E0/L/C2/E1/E3/X/P/C1 全绿） |
| `layer-check` | ✅ 33 个 core 模块，无环 / 无反向引用 / 无同名定义 / 无直读 lx |
| `cross-repo-version` | ✅ 产物 **9.3.3** = legacy 9.3.3，App 解析器兼容 |
| `schema-parity` | ✅ 4 组计数语义对齐（probe/play ↔ by_source），顶层 probe/play/chain/schema 齐备 |
| `verify:bundle` | **8 passed / 0 failed**（**7725 行 / 400561 bytes**） |
| `self-check` | ✅ `@version=9.3.3`，actions 齐全，README/ROADMAP 同步 |
| `docs-audit --dry-run` | **待处理 0 项 · 报告 43 项 · 硬失败 0 项** |
| `api-surface` | ✅ 导出 27 / `__debug` 88 / **错误码 19** / 事件字段 12 / 快照键 6 |
| 发布签名 | `--verify` **true**（无独立 `.sig` 时读 manifest 内嵌 `sig`），sha256/version/size 三者一致；错误公钥 **rc1** |
| `f-repo`（U~Z 全仓覆盖） | **57/0** |
| 冒烟 `lx-source-smoke-test` | **67 组** |
| 元审计 M1~M14 + M9b/M9c | **16/0** |
| `force-probe-contract`（FP1~FP10） | **10/0** |
| anchors 声明一致性 | **15/15 源** |

> **本轮无红。** `stress-test.js`（S 组 12 条）不在 `npm test` 链上——它是按需档，不是漏跑；`npm test` 只带 `stress-round3` + `stress-round4`。压测总数 162 仍按 S+T+V+D 计，与实跑 159 分开记账。R85b 起 `sign-release --verify` 不再强依赖独立 `.sig`：仓库无该文件时从 manifest 内嵌 `sig` 验签（真公钥 **true**、错误公钥 **rc1**）；两者并存时必须一致。

## 5. 失败处置与外部阻塞

1. 任一脚本非 0 即记录失败，不以「局部通过」代替。
2. 计时类断言假红 → 单独串行重跑，不并发。
3. 真机/真上游长稳仍 blocked，本计划只对纯 Node/内存 FS 结论负责。

---

## 6. 压测负载设计（承接原 v9.0 §4 P1~P6）

> 原 `docs/AUDIT_PLAN.md` v9.0 的 §4 有更细的负载参数（并发数、时长、循环次数），此前未进本文件；归档前承接于此，作为压测脚本的**设计意图台账**（运行时以脚本内实际参数为准）。

| # | 套件 | 设计负载（原 v9 口径） | 通过标准 |
|---|---|---|---|
| P1 | `stress-test.js` | 1000 并发、200 并发、12s 总预算、限速窗口、熔断雪崩、505 首缓存、3000 次长跑、排序、TTL、200 次 × 2s Timer | 12/0；成功率 ≥95%；外呼收敛；Timer 不随请求线性增长；**S4b「窗口滑过后恢复」判据只看 `after`（窗口后那次请求是否成功），不得用累计外呼计数兜底——2026-11-19 前该断言写成 `after \|\| total() > 0`，因 `total()` 恒 >0 而永不失败** |
| P2 | `stress-round3.js` | 突发并发、缓存穿透、冷却、降档、限流、探针、跨平台 | 14/0；冷却仍写、128k 可走、外呼不放大 |
| P3 | `stress-round4.js` | 故障谱系、预热 TTL、探针双歌、档位 breaker、短路、排序、快照 | 133/0；TTL 内新增预热 0；半开只放一枪 |
| P4 | 变异 `mutation/run.js --full --strict` | 22 个锚点 | 22 killed / 0 survived；`--strict` 下 skipped 即失败 |
| P5 | 冒烟 `lx-source-smoke-test.js` | 67 组插件加载/导出/配置/取链 | 67/0 |
| P6 | 审计 `npm test` | **46 脚本 / 567 条断言**（含 e-extra 90/0、f-repo **57/0**、tg-truth 口径全一致） | 46 脚本 rc0 |

**执行顺序**：P5 → P6 → P1 → P2 → P3 → P4；任一红先修实现或明确夹具漂移，再全量复跑。

> 2026-11-16 起 P6 与 CI 判据同源：`npm test` 已并入 CI 的 L3/L4 全部审计脚本（42 个），本地绿不再等于「云端可能还有红」。

---

## 7. 压测方法论承接（原 stress-round4 §1/§3）

> `stress-round4.md` 的「五条不变量」与「四条压测自身翻过车」是方法论资产，随其归档后在此保留要点，避免以后重新踩坑。原文见 `docs/archive/AUDIT_HISTORY.md`「历史原文：`stress-round4.md`」一节。

### 7.1 五条不变量（任何压测组都要过）

| ID | 不变量 | 违反后果 |
|---|---|---|
| I1 | 交付 URL 必为 http(s) 且非空 | 用户拿到死链 |
| I2 | 失败必为 **19** 个 `ERROR_CODES` 之一（R71d 增 `UNSUPPORTED_ACTION` 后由 18 增至 19） | 上层无法分类重试 |
| I3 | 绝不 `ok:true` 但 `url` 空 | 静默失败，最难查 |
| I4 | 健康分 ∈ [0,100] | 调度被误伤或永久跳过 |
| I5 | 同歌同档并发合并成 1 次外呼 | 打爆第三方 / 触发限流 |

### 7.2 四条「压测自身翻过车」的经验（写新压测前必读）

| 组 | 翻车点 | 正确做法 |
|---|---|---|
| V17 音质短路 | 用 `500` 造故障不进短路统计（500 归 `recordBusinessFail`） | 用 `{error:'ECONNRESET'}` 进 `fail+linkExpired` 统计 |
| V19 超时阈值 | 绝对阈值 `tSlow>500` 在写死 timeout 的变异下仍绿 | 改相对比较 `tSlow>tFast*3 && tSlow>600` |
| V20 脏缓存标签 | 命中路径只判 `ok` 不回填音质，请求 flac 会留 128k 脏槽 | 命中返回用验真结果回填 `type`，**不改写槽位**（写点唯一） |
| V21 兜底档 | 末级 `strict:false` 跳过歌手校验，会交付错歌（D-31） | 兜底档放行必须落日志，并断言 stdout 有该条 |

---

## 8. 维护记录（只记基线变更，不堆历史）

| 日期 | 变更 | 实跑证据 |
|---|---|---|
| 2026-12-19 | **v9.9.1 裁决层收口（零行为变更）**：策略纯函数归口 05-verdict（B 方案片段判据、128k 预览豁免、代表码仲裁、记账账本、TTL 策略）；压测口径不变（S 12 / T 14 / V 138 = **164**），新增审计 `verdict-consolidation` **32/0** | `node --expose-gc test/stress-round4.js` **138/0**；`npm test` **53 脚本** rc0；B 方案 30s 下限 V40a~V40e 全绿 |
| 2026-12-18 | **v9.9.1 念心 12 秒专项 + 兜底片段下限**：V 组新增 **V40a/V40b**（无原曲时长 12s 片段必判 `PREVIEW_FRAGMENT` / 200s 整曲不误杀）与 **V40c~V40e**（30s 兜底下限：12s 全档片段必须失败不交付、40s 仍标「试听版」交付、`fragmentFallbackMinSec=0` 回旧行为）；V 组 133→**138**，压测合计 162→**167** | `node --expose-gc test/stress-round4.js` **138/0**；`npm test` 52 脚本 rc0（含新审计 `nianxin-preview-floor` **17/0**）；真实验证见 `KNOWN_ISSUES` K57 |
| 2026-11-23 | **R85b `sign-release --verify` 解耦独立 `.sig`**：无 `lx-source.js.sig` 时读 manifest 内嵌 `sig`；两签并存必须一致；manifest 缺失/错误公钥/篡改仍失败 | 真公钥 `--verify` **true**；错误公钥 **rc1**；`npm test` 与 docs-audit 见 AUDIT_PLAN |
| 2026-11-23 | **R85 基线刷新与实跑**：v9.3.3 / `ae13b6d`（400561 bytes / 7725 行），`npm test` **51 脚本**；App b207 / `1f9d62c3` | S **12/0**、T **14/0**、V **133/0**（合计 159/0）；变异 **22 killed / 0 survived**；`v9-gate[core]` **35s**；`verify:bundle` **8/0**；`docs-audit` 0/43/0 |
| 2026-11-22 | 基线升到 **v9.1.6 / `c38a2c1`**（产物 7375 行 / 379380 bytes）；`npm test` **46→47 脚本**；错误码 **18→19**；并入 R71d（未知源 action 归一）与 R73（`sign-release` 推送竞态）两个压测面；§7.1 I2 由「12 个错误码」校正为 **19** | `stress-test` S **12/0**、`stress-round3` T **14/0**、`stress-round4` V **133/0**（合计 **159/0**）；`npm test` rc0；变异 **22 killed / 0 survived**；`v9-gate[core]` 34s；`verify:bundle` 8/0 |
