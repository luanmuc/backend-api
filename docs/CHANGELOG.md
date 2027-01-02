# 版本历史（CHANGELOG）

## v10.20.0 — 随机点歌秒播再优化：竞速排序/搜索降档短窗 + 去重探针 + 缓存验真分级（2027-01-02，已推送并随 App v1.9.5-b10 发布）

**范围**：在 v10.19.4 恢复 600ms 有界窗口的基础上继续压缩随机点歌首播等待与重复探针，不新增登记源/端点/配置键/错误码/事件字段（契约仍 **19 登记 / 19 上链 / 0 观察，默认开启 16**，端点 37 / HostKeeper 28 规则不变）。用户口径不变：首曲/随机点击允许先降档秒播，下一首靠预热拿高音质，播放中后台拿到更高真实档位由 App 保留进度切回。

- **竞速排序与分档窗口**（`src/core/20-race-first.js`）：首批 launcher 稳定排序 `ID 主源(0) > 搜索主源(1) > 后批源(+2)`，同优先级保持调用方健康分顺序；rank 0（搜索+降档）只等 `min(matchWaitMs, searchDowngradeWaitMs)`（默认 300ms），rank 1/2 仍等 `matchWaitMs`；候选 rank 提升时按首候选到达时间重算剩余窗口并重挂 waiter（不重复吃满窗口，也不提前结算）。新增 `settleWithLog` 调试日志记录来源/rank/首候选耗时/等待耗时/原因（`exact_first`/`window`/`no_primary`/`budget`）。
- **去重探针**（`src/core/13-chain-helpers.js`、`src/core/08-media.js`）：`suyinKuwo` 内层 410/假链预筛改为 1 字节 Range + 1200ms 超时（`isAudioPlayable(url, 1200, cancelToken, 0)`），失败仍继续下一关键词；外层 `wrapExecute` 完整 32KB `verifyDelivery` 保留（时长/片段判据不放松）。`isAudioPlayable` 第 4 可选参数 `rangeEnd=1023` 默认行为不变。
- **缓存验真分级**（`src/core/22-chain.js`、`src/core/13-chain-helpers.js`、`src/core/07-net.js`、`src/core/33-cross-cache.js`）：主链成功缓存与跨平台缓存写入 `verifiedAt`；刚验真 `exact` 60s 内且 `verified !== false`、同档、非临近 `expiresAt` 30s 的条目免二次探针，跨平台缓存省 2s `isAudioPlayable`、主链省 32KB `verifyDelivery`；`verified=false`/`unknown`/非 exact/旧条目/测试构造缓存无 `verifiedAt` 一律照旧复验。`setCachedUrl` 仅在 `extra.verifiedAt` 为有限正数时写入该字段。
- **版本与回归**：版本 `10.19.4 → 10.20.0`（`package.json`/`package-lock.json`/`00-header.js`/`legacy.js`/`02-config.js`）；`test/audit/r165-quality-flow.js` 新增 R180-1~4（搜索降档默认约 300ms、rank 提升按首候选重算窗口等来 ID 精确源、首批排序 ID 先于搜索、刚验真 exact 60s 内 0 探针而 120s 旧标记仍探针），**11/0**；`chain-golden.json` 重生成。
- **回归/门禁适配**：`RF9` 的 6000 字符静态切片要求跨平台兜底函数保持紧凑，故将刚验真 exact 判定抽为模块级 `freshCacheHit(crossCached)` 并压缩早退分支；`stress-round4` 的 V29b 在构造「脏缓存」时把 `verifiedAt` 置为 61s 前以越过 R180 的 60s 免探期，继续验证 `verifyOnCacheHit=true` 超期仍复验并拒 `PREVIEW_FRAGMENT`；`test/mutation/run.js` 的 MU4 锚点同步新增 `verifiedAt: Date.now()` 参数，其余 21 个变异体保持原锚点。
- **配套 App R180**：后台升级请求接入取消链路并通知源仓 `cancelMusicUrl`；下一首预热进行中当前歌后台升级让路；后台升级启动延迟 700→300ms；补升级耗时日志与竞速/升级观测打点。
- **验证**：`npm run build` 产物 `@version 10.20.0`（577977 bytes / 12204 行）；`npm test` 74 脚本 rc=0；`r165-quality-flow.js` 11/0；`verify:bundle` 8/0；`self-check`、`docs-audit --dry-run` 硬失败 0、`manifest --check`、`source-inventory --check`、`api-surface` 通过；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --full --strict` **22 killed / 0 survived**。

## v10.19.4 — 恢复手动随机点歌秒播 + 后台严格高音质升级窗口（2027-01-02，已并入 v10.20.0 推送并随 App v1.9.5-b10 发布）

**范围**：修复 App v1.9.5-b9 真机反馈「播放列表里手动随机点任何一首歌都要卡 3~4 秒，不如之前秒播」。根因是 v10.18.0（R165）把降档候选改成无限等慢速同档主源：无预热的随机点歌必须等慢速星海解析（1.1~2.1s）+ 32KB Range 验真（1.4~1.6s）全部结束，快源已就绪也要被拖到 3 秒。v10.19.4 接受用户口径：首曲/随机点击先拿低音质开播，后面靠预热拿高音质；播放过程中后台再向音源仓要精确档，拿到更高真实档位由 App 保留进度切回。不新增登记源/端点/配置键/错误码/事件字段：契约仍 **19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 37 / HostKeeper 28 规则不变。

- **恢复秒播有界窗口**（`src/core/20-race-first.js`）：撤回 v10.18.0 的「rank 2 等全部同档主源结束 / rank 0 等全部候选结束」，恢复用户确认的 `raceMatchWaitMs`（默认 600ms）窗口语义：rank 3（ID+精确）仍立即首胜；rank 2/1/0 只要还有主源在飞或未启动批次就最多等一个 `matchWaitMs` 窗口，窗口内更高 rank 到达替换候选，到期立即结算候选开播；无主源剩余时立即结算。保留真实交付档标签（320K/128K 不冒充 FLAC）和试听片段拦截。
- **后台严格高音质升级参数**（`src/core/42-action-router.js`、`src/core/13-chain-helpers.js`、`src/core/19-dispatch.js`、`src/core/22-chain.js`）：`musicUrl` 请求可带可选 `info.waitForExactMs`（正数，上限 8000ms）；>0 时源仓启用 `strictQuality`（不读写跨平台缓存、不跨平台换歌，只在本平台链内等待同档精确源，失败静默返回），单飞键加 `|strict` 后缀避免与普通秒播请求合并；`getUrlWithFallback`/`fallbackRace`/`raceFirst` 按请求把 `matchWaitMs` 覆盖为该窗口值。普通点歌不传该字段，仍走 600ms 默认窗口，不影响首播。
- **回归**（`test/audit/r165-quality-flow.js`）：R165-1 改为「窗口内慢速真无损 150ms 仍反超快速降档 10ms（matchWaitMs=500）」；R165-2 保留分批窗口内反超；原 R165-3 改为 R179-1「2500ms 慢主源不得拖住 5ms 快降档，80ms 窗口后 <500ms 结算」；新增 R179-2「窗口内搜索降档等来 40ms ID 精确源仍优先精确档」；**7/0**。
- **验证**：`npm run build` 产物 `@version 10.19.4`（574496 bytes / 12166 行）；`npm test` 全量通过（74 脚本）；`r165-quality-flow.js` 7/0；`verify-bundle`、`self-check`、`manifest --check`、`source-inventory --check`、`docs-audit`、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --full --strict` **22 killed / 0 survived**；`api-surface` 契约面一致。配套 App 侧 R179 在播放器起播后 700ms 后台请求严格精确档（等待 4500ms），拿到更高档且当前歌仍在播放时用 `getPosition()` 保留进度替换资源；暂停只清定时器不丢任务、恢复同一首继续升级，切歌/停止/失败静默清空或保持当前播放。

## v10.19.3 — 明确试听标记不参与试听版兜底 + flac24bit 单档预算收紧（2027-01-02，已推送并随 App v1.9.5-b9 发布）

**范围**：修复用户播放页《只为见你一面（合唱律动版）》再次出现「酷我音乐 · 溯音酷我 · 试听版 00:04/00:06」的问题，并缩短首曲高音质降档耗时。不新增登记源/端点/配置键/错误码/事件字段：契约仍 **19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 37 / HostKeeper 28 规则不变。

- **试听标记不再当试听版兜底**（`src/core/18-url-guards.js`、`src/core/19-dispatch.js`、`src/core/05-verdict.js`）：`assertNotExactTrialUrl` 早拒抛出前在错误上标记 `fragmentKnownTrial=true`；聚合错误复制与 `fragmentUrlMap` 条目透传/记录 `knownTrial`；`classifyFragmentCandidate` 对 `knownTrial=true` 一律返回 `too-short`，彻底堵住酷我 `bitrate$0/$1` 6 秒试听链因 `dur=null` 绕过 `fragmentFallbackMinSec=30` 的旧通道。
- **降档预算收紧**（`src/core/02-config.js`、`src/core/22-chain.js`）：`raceBudgetPerQuality.flac24bit` 默认 6000→2500ms（flac 6000 / 320k 5000 / 128k 5000 不变），避免 flac24bit 单档在多数平台仅 1 源可用时耗尽整段预算，导致后续降档无时间完成。
- **跨平台错误归因修复**（`src/core/13-chain-helpers.js`）：主平台超过 grace 时跨平台会抢跑；若跨平台只拿到搜索超时的 `NETWORK_ERROR`，主平台随后返回 `PREVIEW_FRAGMENT`/`NOT_AUDIO` 等确定失败码，旧实现用 `settleErr(fallbackErr)` 把主链结论覆盖成网络错误。现统一以主平台失败归因为准（`primaryErr` 存在时优先 `primaryErr`），避免 App 误判为可重试网络失败。
- **回归**：`test/audit/nianxin-preview-floor.js` 新增 `trialMark` mock 与 P21「`bitrate$1` 明确试听标记不得按试听版兜底，返回 `PREVIEW_FRAGMENT`」，**27/0**；`test/audit/u-cross-platform.js` 新增 U16「grace 跨平台抢先失败不覆盖主链 `PREVIEW_FRAGMENT`」，**16/0**；实网仅启用 `suyinKuwo` 请求 320k 不再交付 6 秒试听版（`ok:false, code: PREVIEW_FRAGMENT`）；实网 `flac24bit tx` 在新预算下约 9.7s 降档 320k 成功（原 15s 预算耗尽失败）；实测测试曲《只为见你一面（合唱律动版）》flac 由 helloworldKw 3.96s 交付完整 flac（exact/verified），320k 失败归因保持 `PREVIEW_FRAGMENT` 而非网络错误。
- **验证**：`npm run build` 产物 `@version 10.19.3`（574531 bytes / 12175 行）；`npm test` **74 脚本 rc=0**；`verify-bundle` **8/0**；`self-check` 通过；`generate-manifest --check`（19 源 active19/probation0/默认开启16，HostKeeper 28 规则）与 `source-inventory --check` 通过；`docs-audit --dry-run` 待处理 0 / 报告 46 / 硬失败 0；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --full --strict` **22 killed / 0 survived**（killed 率 100%）。

## v10.19.2 — 试听片段直链过期丢弃（2027-01-02，已推送并随 App v1.9.5-b5 发布）

**范围**：修复试听片段兜底复用已过期签名链的问题——片段查证按 `fragmentUrlMap` 记忆 10 分钟复用时只判记忆时间，未判 URL 自身 `expiresAt`；`finalizeDelivery` 虽对过期直链置 `cacheable=false` 仍照常交付，真机表现为试听片段「缓冲几次都播放不了」。

- **片段记忆记录签名过期**（`19-dispatch.js`）：`applyAdmission` 对 `PREVIEW_FRAGMENT` 用 `parseUrlExpiresAt(err.fragmentUrl)` 解析直链自带过期时间并随条目写入 `expiresAt`（无法解析记 0）。
- **判据临期丢弃**（`05-verdict.js`）：`classifyFragmentCandidate` 对 `expiresAt > 0 && now >= expiresAt - 5000` 返回 `expired`，过期/临期片段不再进入 `evaluateFragmentFallback` 候选。
- **交付透传真实寿命**（`22-chain.js`）：片段兜底交付显式携带 `expiresAt`，App 可据此按真实寿命刷新/收敛预取交接，不再误以为长期有效。
- **回归**：`verdict-consolidation.js` F2 扩充「已过期 / 临期 4 秒 / 剩余 6 秒正常」三态断言，脚本仍 **32 项 / 0 失败**。
- **验证**：`npm test` 74 脚本 rc=0；`verify-bundle` 8/0；`self-check` 通过；`docs-audit --dry-run` 待处理 0 / 硬失败 0；`manifest:check`/`inventory` 通过；`test:mutation --full --strict` **22 killed / 0 survived**（killed 率 100%）。


## v10.19.1 — 修复未验真交付缓存策略：下一曲预取接力恢复（2027-01-02，已推送并随 App v1.9.5-b3 发布）

**范围**：修复 v10.19.0 引入的切歌取链变慢回归——未验真（`verified=false`）交付被 App 一并拒绝落盘，导致本曲最后 10 秒预取的下一曲 URL 被丢弃，切歌后重新走 1~3 秒取链（界面显示「歌曲链接获取中」）。

- **后端交付语义区分**（`22-chain.js`/`41-delivery.js`/`33-cross-cache.js`）：`verified=false` 表示验真未定论，交付保留 `cacheable=true`，允许 App 以 2 分钟短 TTL 落盘供预取接力；源侧 6h 成功缓存仍跳过未验真，10 分钟跨平台缓存拒绝 `verified=false`/`cacheable=false`；片段/已过期才返回 `cacheable=false` 禁止落盘。
- **回归**：`playback-cache-repair.js` C4d 改为未验真 `verified=false/cacheable=true`，C4e 跨平台缓存拒绝未验真，新增 C4f/C4g 真实链路未验真交付与源侧不写成功缓存断言，**13/0**。
- **验证**：`npm test` **74 脚本 rc=0**（含 `playback-cache-repair` 13/0）；`verify-bundle` **8/0**；`self-check` 通过；`docs-audit --dry-run` 待处理 0 / 硬失败 0；`manifest:check` 19 源 / HostKeeper 28 规则通过；`inventory` 通过；`test:stress` **S12/0 + T14/0 + V138/0**；`chain-golden` 已刷新为 v10.19.1；`test:mutation --full --strict` **22 killed / 0 survived**（killed 率 100%）。

## v10.19.0 — 两轮音源框架审计汇总收口（2027-01-01，未推送）

**范围**：汇总落地 2027-01-01 两轮审计（全网复盘 REPORT.md + 全层级审计 LAYER_AUDIT_2027-01-01.md）：F-08/SF-08 短原曲验真、SF-02/F-11 跨仓缓存契约、SF-09 外部取消闭环、SF-10 跨平台搜索端点进 manifest 与硬编码主机门禁、SF-11 单飞合并 trace、SF-01 manifest 质量映射数据化、SF-03 质量/匹配证据诊断、SF-04 按缝拆大模块、SF-12 死代码/文档清理。不新增登记源/配置键/错误码/事件字段：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 37 / HostKeeper 28 规则（新增 `c.y.qq.com`）。

- **短原曲验真（`src/core/15-verify.js`）**：`fragmentGapThresholdSec(origDur)` 对短原曲（<90s）收紧为 `min(configured, max(5, origDur*25%))`，`isFragmentInfo`/主时长判据去掉 `origDur>=90` 空档，60s→12s、30s→12s 均判 `PREVIEW_FRAGMENT`，60s→60s、30s→28s 正常放行；`nianxin-preview-floor` 增 P17~P20。
- **跨仓缓存契约（`22-chain.js`/`33-cross-cache.js`/`41-delivery.js`）**：交付出口 `finalizeDelivery` 统一补齐 `expiresAt`（URL 显式过期参数 epoch ms，未知 0）、`verified`、`cacheable`；未验真/片段/临期<30s 不缓存；跨平台缓存命中同样过期感知。App 侧 `userApi`/preload 透传、`data.ts` 按 `min(档位 TTL, expiresAt)` 收敛并拒绝不可缓存落盘。
- **外部取消闭环（`42-action-router.js`/`13-chain-helpers.js`/`19-dispatch.js`/`20-race-first.js`/`22-chain.js`）**：`cancelMusicUrl` 控制 action 与 `musicUrl` 内 `cancelId` 绑定；单飞共享任务按等待者引用计数取消，最后一个调用方取消才断底层上游；外部取消令牌现在贯通 `getUrlWithFallback`/`fallbackRace`/`raceFirst`/`wrapExecute`/`httpRequest`。App `canceleFn` 中止待决请求并向源侧发送 `cancelMusicUrl`，候选任务落败/预算超时/主请求预算超时均触发取消。
- **单飞 trace（`42-action-router.js`）**：复用在途请求的第二调用方补 `merged_inflight` 与 `merged_result`（成功/失败按各自 traceId 归因）。
- **manifest 数据化（`scripts/generate-manifest.js` + `src/providers/*.js`）**：新增可选 `qualityMap`（13 源，shared.js 常量单一真源）与 `deliveryPolicy.lossyUrlGuard`（3 源，取代 19-dispatch 硬编码名单）；`crossSearchEndpoints` 进入 manifest/HostKeeper；新增 `scripts/host-audit.js` 硬编码外呼主机门禁（入 npm test）。
- **质量/匹配证据（`11-quality-descriptor.js`/`15-verify.js`）**：`__debug.canonicalQualityDescriptor`/`buildMatchEvidence` 诊断钩子；FLAC 无 STREAMINFO 位深时置信度降为 `estimated`，不再仅凭估算码率冒称 `exact`。
- **按缝拆分（保留兼容 re-export）**：`18-url-guards.js`（19-dispatch URL 早拒）、`41-delivery.js`（22-chain 交付收尾与平台映射）、`11-quality-descriptor.js`（15-verify 质量描述符）。
- **清理与门禁**：删除退役 `mixedProviders.js`/`32-suyin163.js` 及 huibq/juhe/ikun/suyinGetUrl 死码；`f-repo` Z1 阈值 50→120ms；启动日志修正为「6 个平台配置 / 19 个登记源」；`api-surface` `__debug` 101→103。
- **回归**：`nianxin-preview-floor` 26/0、`playback-cache-repair` 11/0、`z-cancel` 15/0、`e-extra` 93/0、`v10-engine` 12/0、`host-audit` OK；全套 `npm test` 与门禁结果见下方「验证」。
- **验证**：`npm test` **74 脚本 rc=0**（含上述回归与 `f-repo` U~Z 全过）；`verify-bundle` 8/0；`self-check` 通过；`generate-manifest --check`/`source-inventory --check`/`api-surface` 通过；`docs-audit --dry-run` 硬失败 0/待处理 0；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --full --strict` **22 killed / 0 survived**；`dump-chain.js --json` 已写入 v10.19.0 chain-golden；测试夹具 `vkey=test`→`vkey=8f3a9c`（避免命中 `test` 试听词根）；`b-logic` C1 与 `stress-round4` V12d 同步短原曲新判据。

## v10.18.0 — 音质全流程修复：严格同档缓存 + 降档候选等真无损 + 未验真未知置信度（2027-01-01，已推送）

**范围**：用户反馈“设置无损有时请求/交付成 128K，听感却与无损相近”，全流程审计定位到四类根因并修复：源仓跨档缓存、竞速降档抢跑慢速真无损、未验真仍标精确档、App 丢弃 `qualityConfidence` 且切音质不重取当前歌（App 侧改动见 mobile-app 仓同步版本）。不新增登记源/端点/配置键，契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 37 / HostKeeper 27 规则不变；产物 `lx-source.js` **572539 bytes / 11890 行**，`@version 10.18.0`。

- **严格同档缓存（`src/core/22-chain.js`）**：
  - 成功缓存查询只查当前 `quality` 的 `cacheKey`，彻底删除「低于请求档最高可用档」回退（不再把 320k/128k 缓存当 flac 交付）。
  - 缓存命中验真：`realQ !== slotQ`（低于或高于请求档）一律清条并重新取链；未判定（无真实质量）时把置信度记为 `unknown` 且不写回缓存。
  - 过期缓存兜底只查同档 `cacheKey`，验真后的实际质量必须等于请求档；验真未定论/不一致一律丢弃。
  - `truthConfidence` 默认改 `unknown`；`admit` 对 `probe.unverified` 交付输出 `qualityConfidence: "unknown"`（`type` 可回落请求档，但不再冒充精确）。
- **降档候选不再抢跑慢速真无损（`src/core/20-race-first.js`）**：
  - 结算按候选 rank：仅 `ID+精确(3)` 立即首胜；`ID+降档(2)` 清理 waiter 后等待主源 `primaryPending===0 && primaryStarted>=primaryTotal` 批次跑完再结算；`搜索+精确(1)` 保留 `raceMatchWaitMs` 窗口等主源；`搜索+降档(0)` 等 `pending===0 && started>=total`；失败处理同样按候选 rank 等待。
  - 回归验证：慢速真无损 300ms 不再被 10ms 降档候选抢跑，分批未启动精确源也等待。
- **置信度不再误报精确（`src/core/15-verify.js` / `19-dispatch.js`）**：
  - `probe.ok===null` 返回 `qualityConfidence:"unknown"`；`qualityConfidenceOf` 仅在有 `bitrateKbps>0`（或 flac/wav `bitsPerSample>0`）时对 flac/wav 判 `exact`，m4a/ogg 有 br 才 exact、仅总字节+时长则 `estimated`，mp3/audio/aac 等无 br 一律 `unknown`。
  - `wrapExecute` 的 `realConfidence` 无证据默认 `unknown`；始终写 `deliveryConfidenceMap`；未验真且无真实质量时删除残留 `deliveryQualityMap` 键并记日志；`setDeliveryMeta` 写实际质量与 `unknown` 置信度。
- **测试与文档**：
  - 新增 `test/audit/r165-quality-flow.js`（**6/0**）：慢速真无损反超、分批精确源等待、搜索降档不抢跑、置信度判据、`admit(unverified)` 输出 unknown、端到端探针失败未验真→unknown 且不写成功缓存；加入 `npm test`。
  - 更新 `test/audit/playback-cache-repair.js`：C1 重写为 C1a~C1d 严格同档断言（跨档不得命中、缓存验真不一致清条），C2/C3 改用 `flac` 请求匹配 mock 实际 flac 槽，**6/0**；`quality-truth.js` 9/0、`v1015-mechanisms.js` 10/0、`quality-chain-sort.js` 10/0。
  - 同步 `test/fixtures/chain-golden.json` 版本、`package-lock.json`、`package.json`（10.18.0 / test 链）、`src/00-header.js`、`src/legacy.js`、`src/core/02-config.js` fallback；`docs/TESTING.md` 增 `r165-quality-flow.js` 行并改 `playback-cache-repair.js` 描述；`npm test` **73 脚本/76 入口**。
  - **CI 修复**：`test/mutation/run.js` 的 `MU17` 旧锚点对应已删除的跨档缓存回退逻辑，改为严格同档缓存「槽位与实交付质量不一致不清条」变异（`if (realQ && realQ !== slotQ)` → `if (false)`，`stress-round4` 杀掉），`--strict --fast --only=MU17` 1 killed / 0 survived。
- **验证**：`node test/audit/r165-quality-flow.js` **6/0**；`npm test` 全量通过；`node scripts/verify-bundle.js` **8 passed / 0 failed**；`node scripts/generate-manifest.js --check` OK；`node scripts/self-check.js` 通过；`node scripts/docs-audit.js --dry-run` 硬失败 0；产物 **572539 bytes / 11890 行**。

## v10.17.0 — 机制吸收：fish_music kg 备援 + 杰翔咪咕 H5 v2.4 兜底 + URL 最小清洗/限定 HTTPS（2026-12-31，本地提交）

**范围**：吸收 fish_music（大鱼吃小鱼）v1.10.5 与杰翔音乐源 v2.5.0 中可落地且已实测的 4 项机制；不整体接入任何第三方脚本，不引入登录 Cookie、内嵌 key 或裸 IP 通道，不新增登记源/配置键，不改默认开关。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 **34→37**；HostKeeper 生成 **26→27** 规则（新增 `music.haitangw.cc`，HostKeeper 既有 `*.haitangw.cc` 通配已覆盖）；产物 `lx-source.js` **571865 bytes / 11882 行**，`@version 10.17.0`。

- **长青海棠 kg 备援**：
  - `src/handlers/shared.js` 新增 `CHANGQING_KG_URLS`（主 `https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}`、备 `https://music.haitangw.cc/music/kg_song_kw.php?...`）与 `CHANGQING_KG_LEVEL`（128k→standard、320k→exhigh、flac→lossless）。
  - `src/handlers/changqingVip.js` 新增 `resolveChangqingKgHash`（hash/mainHash/songId/songmid/id/songId/rid）、`changqingKgBodyErrorCode`（429→RATE_LIMIT、≥500→SERVER_ERROR、其余 NOT_FOUND）、`changqingKgGetUrl`；`changqingGetUrl` 支持 `kg`；回显 `data.hash || data.rid` 与请求 hash 大小写不敏感一致、歌名/歌手匹配，不匹配抛 `SONG_MISMATCH` 不切备主机；仅网络/超时/5xx 切备主机；URL 过 `HTTP_URL_REGEX` + `upgradeToHttps` + 试听片段预检。
  - `src/providers/changqingVip.js` 平台改 `["kw","kg"]`、链位 `{kw:6, kg:6}`、endpoints 3 条、reviewAt 2026-12-31；`scripts/endpoint-registry.js` 增 2 条 kg param 端点。
- **咪咕官方 H5 v2.4 加密响应兜底**：
  - `src/handlers/shared.js` 新增 `MIGU_H5_LISTEN_API`、`MIGU_H5_SECURE_KEY`；`src/handlers/miguOfficial.js` 新增 `miguH5DeviceId`、`miguExtractH5Url`（支持对象或加密 Buffer；magic `0xAB 0xCD 0x01`，按 `(cipher + t - key[i%len]) & 0xff` 解密，percent-encode→decodeURIComponent→JSON.parse→`data.url`）、`miguH5FallbackGetUrl`（H5 请求头 + `binary:true` + 0 重试）；PC listen 返回 code=000000 但无 out 且请求 `128k` 时尝试，失败吞错保留原 NOT_FOUND；320k/flac/flac24bit 不走 H5。`runtime.js` re-export `toBytes`。
  - `src/providers/miguOfficial.js` reviewAt 2026-12-31、endpoints 增 H5 URL；`scripts/endpoint-registry.js` 增 1 条 H5 param 端点。
- **交付 URL 最小清洗 + 限定 CDN HTTPS**：
  - `src/core/07-net.js` 新增 `HTTPS_UPGRADE_HOST_RE` 与 `normalizeDeliverableUrl`：trim、`/\u0026/gi`→`&`、`/\&/g`→`&`、`/\$([A-Za-z_][\w-]*=)/g`→`&$1`，仅 host 去端口后匹配 `(?:^|\.)(?:kuwo\.cn|music\.126\.net)$` 时 `http://`→`https://`；保留查询串，不截断签名参数。
  - `src/core/19-dispatch.js` `validateUrl(url, sourceName)` 空值判断后调用 `normalizeDeliverableUrl`，再用 `HTTP_URL_REGEX` 校验并返回清洗结果。
- **回归与文档**：
  - 新增 `test/audit/v1017-sources.js`（V1017-1~8，**8/0**）：规格/链序、kg 三档与主备切换、缺 hash/档位/换源错歌/空链、H5 binary 解密兜底、320k 不调用 H5、坏加密响应拒绝、URL 清洗、统一 validateUrl。
  - 更新 `test/audit/v101-sources.js` kg 默认链期待（末尾增 `changqingVip`）、`test/audit/v1013-sources.js` 端点 37、`test/audit/f-repo.js` W5 端点 37、`test/fixtures/chain-golden.json` 版本与 kg 链、`docs/TESTING.md` 75 入口/72 脚本；`package.json` test 链接入 `v1017-sources.js`。
- **验证**：`node test/audit/v1017-sources.js` **8/0**；`npm test` 全量通过（含 `v1017-sources` 8/0、`anchors-contract` 19/0、冒烟/审计/压力）；`node scripts/verify-bundle.js` **8 passed / 0 failed**；`npm run api-surface` E0 契约面一致；`npm run inventory` 通过；`node scripts/self-check.js` 通过；`node scripts/docs-audit.js --dry-run` **硬失败 0**；`bash scripts/v9-gate.sh --group fast` 通过；`node scripts/equiv-snapshot.js --fast --sample 5` 120 例差异 0；`node test/candidate-audit-test.js` **6/0**；`node scripts/probe.js --selftest-duration` **4/4**；`npm run test:mutation -- --full --strict` **22 killed / 0 survived（100%）**；产物 `571865 bytes / 11882 行`。

## v10.16.0 — 机制吸收：体积一致性校验 + 加密容器/试听早拒 + URL 过期感知缓存 TTL + 精确试听词根（2026-12-29，本地提交）

**范围**：吸收第三方音源（洛雪大佬 22 脚本反混淆分析）中筛选出的 4 项处理机制，只改 `src/core/07-net.js` / `09-match.js` / `15-verify.js` / `19-dispatch.js` / `05-verdict.js` 与新增审计测试；不新增登记源、端点、域名或配置键，不改链序/默认开关/契约。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 34；HostKeeper 26 规则；产物 `lx-source.js` **561032 bytes / 11696 行**，`@version 10.16.0`。

- **体积—时长/期望体积一致性校验**：
  - `15-verify.js` 新增 `MIN_PLAUSIBLE_AVG_KBPS=24`、`SIZE_TOLERANCE_MIN_BYTES=2MB`、`SIZE_TOLERANCE_RATIO=0.25`、`QUALITY_SIZE_KEYS`（hires↔flac24bit、master/atmos/atmos_plus/sky/jyeffect 等别名）、`parseSizeBytes`（数字/`K/M/G/T`/`KB/MB/GiB`/逗号）、`expectedSizeBytes`（依次查 `meta._qualitys`、`meta._types`、`_qualitys`、`_types`、`meta.types`、`types`）、`checkMediaSizeConsistency`：先以 `totalBytes*8/dur/1000 < 24kbps` 拒严重截断，再按**实际交付档**查期望体积，低于 `expected - max(2MB, 25%)` 拒；在 `verifyDelivery` 算出 `delivered` 后、`lowBitrate` 返回前调用；返回 `{ok:false, code:'TRUNCATED_MEDIA', reason, evidence:'strong'}`；请求 flac 实得 320k 时按 320k 期望校验，不误杀既有降档候选。
  - `05-verdict.js`：`CODE_HINT[TRUNCATED_MEDIA]` 更新为「音频数据不完整（文件截断或体积与时长明显不符）」。
- **加密容器/解密接口后缀与精确试听早拒**：
  - `19-dispatch.js`：新增 `ENCRYPTED_CONTAINER_EXT_RE`（`mflac*/mgg*/qmc*/tkm/mmp4/kgma?/ofl(_en)?`）、`DECRYPT_ACTION_RE`（`action=decrypt`）、`EXACT_TRIAL_URL_RE`（与 `09-match` 同口径）；`wrapExecute` 在 `validateUrl` 后依次调用 `assertNotEncryptedAudioUrl`（抛 `NOT_AUDIO`，带 `deliveryCheck=true`/`evidence:"strong"`）与 `assertNotExactTrialUrl`（仅 `cfg("previewUrlPreFilter", false)` 为真时生效，抛 `PREVIEW_FRAGMENT`，带 `fragmentUrl`/`fragmentQuality`；默认关闭保持 V23a 旧语义）。只拦加密容器，不全局 ban `.mp3`/`.m4a`。
- **URL 过期时间感知缓存 TTL**：
  - `07-net.js`：新增 `URL_EXPIRY_MIN_REMAIN_MS=30000`、显式参数 `expires/expire/exp/deadline`、歧义参数 `time/ts/t`、`parseUrlExpiresAt(url)`（0=无信息、>0=未来过期毫秒、-1=显式已过期或 ≤30s；歧义参数仅未来且≤24h 才当过期）；`successEntryTtlMs(entry)` 取 `min(档位 TTL, expiresAt - entry.ts)`；`getCachedUrl` 用 `>=` 判过期；`setCachedUrl` 对 `-1` 不写入、对 >0 记 `item.expiresAt`；未新增导出。
- **精确试听 URL 词根补充**：
  - `09-match.js`：`PREVIEW_URL_RE` 扩充 `trial`/`audition`（词边界）与 `_30|30s|short` 音频扩展名精确后缀；不加入 `outer/url` 宽规则，词边界避免命中 `industrial`。
- **回归与验证**：
  - 新增 `test/audit/v1016-mechanisms.js`（N1~N12，**12/0**）：截断 FLAC/正常 FLAC/降档 mp3 按交付档校验/无期望体积 300KB 12kbps 拒/普通 mp3 放行/过期或遗漏期望不误杀/加密容器与 `action=decrypt` 早拒/精确试听词根与 `industrial` 不误杀/`expires` 与歧义 `time` 的缓存 TTL 边界/普通 URL 维持原档位 TTL。
  - `package.json` `test` 链接入 `v1016-mechanisms.js`（71 个脚本）。
  - `test/audit/b-logic.js` C1 片段比例用例的假总字节改为按 128kbps×实测时长配比，避免被新体积闸门误伤（只考比例判据）；`test/fixtures/chain-golden.json` 版本随 10.16.0 同步。
- **验证**：`node test/audit/v1016-mechanisms.js` **12/0**；`npm test` 全量通过（含 `b-logic` 30/0、`stress-round4` 138/0、`tg-truth` 入口 74/脚本 71 一致）；`docs-audit` 硬失败 0；`self-check`、`verify:bundle` 8/0、`api-surface`、`source-inventory --check` 全通过；`test:mutation --full --strict` **22 killed / 0 survived**。

## v10.15.0 — 机制吸收：降档候选延迟结算 + 全冷却应急探测 + 酷我试听标记早拒（2026-12-28，本地提交）

**范围**：吸收竞品音源（墨澜 v2.5.0、拾光「夏·小满」、杰翔 v2.4.9）中值得借鉴的 3 项处理机制，只改 `src/core/09-match.js` / `19-dispatch.js` / `20-race-first.js` / `22-chain.js` 与对应审计测试；不新增登记源、端点、域名或配置键，不改链序/默认开关/契约。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 34；HostKeeper 26 规则；产物 `lx-source.js` **553463 bytes / 11544 行**，`@version 10.15.0`。

- **降档候选延迟结算（请求高音质时不让降档抢跑）**：
  - `19-dispatch.js`：`fallbackRace(chain, platform, songInfo, quality, deadline, opts={})` 增加 `escapeProbe` 选项；单链成功返回补 `deliveredQuality`（取 `getDeliveryMeta(...).deliveredQuality || 请求档`）与 `exactQuality`；多链 launcher 的 `wrapExecute` 成功后读取 delivery meta 并计算 `exactQuality = qualityRank(dq) >= qualityRank(quality)`；`wrapExecute` 成功时 `setDeliveryMeta` 写入 `deliveredQuality: realQuality || reqQ0`。
  - `20-race-first.js`：`publicResult()` 透传 `deliveredQuality`/`exactQuality`；候选排序为 **ID+精确档(3) > ID+降档(2) > 搜索+精确档(1) > 搜索+降档(0)**；只有 rank 3 直接首胜，其余先写入候选；只要 `primaryPending > 0 || primaryStarted < primaryTotal` 且 `matchWaitMs > 0` 就等待窗口，候选只在排名更高时替换，窗口到期/无剩余主源时交付最高排名候选（窗口内低排名不覆盖高排名，避免更低质量抢答）。
  - 产品取舍：ID 身份优先不倒退——ID 降档仍优先于搜索精确档（M3 已固化注释与断言）。
- **全冷却应急探测（整档候选被瞬态保护全挡时低频放一个健康最优源）**：
  - `22-chain.js`：新增 `EMERGENCY_ESCAPE_REASONS = new Set(["open","resolve-dead","play-dead"])`、`EMERGENCY_PROBE_COOLDOWN_MS = 30000` 与模块级 `emergencyProbeAt` Map（按平台 30s 一次）；`if (!chain.length)` 计算 `skipped` 后筛出 `EMERGENCY_ESCAPE_REASONS` 且注册表存在的源，用 `sortChainByHealth(...)[0]` 选健康最优源，置 `emergencyProbe=true`、`chain=[best]`、写 `emergencyProbeAt` 并记录 `[应急探测]` 日志；无候选再走原「无可用音源」跳过报告；预算计算后调用 `fallbackRace(..., { escapeProbe: true })`（仅应急探测时）。
  - `19-dispatch.js`：`wrapExecute` 读取 `cancelToken.escapeProbe`；应急探测时跳过 `preGate`、`canExecute` 与 dead 检查（`isResolveDead`/`isPlayDead` 及半开名额消费），**仍保留** `previewCooldown` / `throttleCheck`；成功正常 `recordSuccess`（会关闭 open 熔断）；失败在记录 `source_result` 后直接 `throw`，**不进入** `admit`/`applyAdmission`，不增 `failureCount`、不刷新 `lastFailureTime`、不刷新 180s 冷却。应急候选只来自 `open`/`resolve-dead`/`play-dead`；429 限流、用户/默认关闭、能力不足、档位短路不参与。
  - 实测语义：M7 `flac` open 时应急探测只打 flac 一次且成功、breaker 次日恢复 closed，30s 内再次全冷却不再打 flac 直接降 320k；M8 应急失败后 calls=`['flac','320k','128k']`，flac 仍只试一次、`state=open`、`failureCount=3`、`lastFailureTime` 不变；M9 全档 429 不触发应急探测。
- **酷我 `bitrate$0/$1` 试听标记早拒（探针前 0 外呼）**：
  - `09-match.js`：`PREVIEW_URL_RE` 追加 `bitrate\$[01]`（保留原 preview/test/sample/试听/片段/demo/teaser/clip/RS 判据）。
  - `19-dispatch.js`：在 `validateUrl` 与 `assertLosslessUrlNotObviousLossy` 之后、`verifyDelivery` 之前增加精确 `/bitrate\$[01]/i` 检查，命中即抛 `PREVIEW_FRAGMENT`，带 `deliveryCheck=true`、`evidence="strong"`、`fragmentUrl=finalUrl`、`fragmentQuality=请求档`，保留全档片段兜底资格；只认精确标记，不扩宽泛 `vip/会员` 关键字；M6 实测 0 次探针、M6b 验证 `bitrate$0` 也拒、`?bitrate=1` 不误杀且进入探针。
- **回归与测试适配**：
  - 新增 `test/audit/v1015-mechanisms.js`（M1~M9，含 M6b，共 **10/0**）：降档候选延迟结算、ID 降档优先于搜索精确档、无剩余主源快速结算、应急探测成功/失败/冷却/429 排除、`bitrate$0/$1` 早拒与 `?bitrate=1` 不误杀。
  - 更新 `test/audit/e-extra.js`：L3 旧断言「熔断期外呼=0」改为「首轮允许一次应急外呼 + 30s 内再请求外呼=0 + 冷却后半开恢复」；FAULT4b 旧断言「熔断后立即不再外呼」改为「首轮应急一次后 `after2===after` 且 state=open」；实跑 **92/0**。`test/stress-round4.js` V5b 旧断言「冷却期外呼=0」改为「全冷却首次允许 1 次应急探测（`c0+1`）」，V 组 **138/0**。
  - `package.json` `test` 链接入 `v1015-mechanisms.js`（70 个脚本）。
- **验证**：`npm run build` 产出 553463 bytes / 11544 行；`node test/audit/v1015-mechanisms.js` **10/0**；`node test/audit/e-extra.js` **92/0**；`npm test` 全量通过；`verify:bundle`、`manifest:check`、`source-inventory --check`、`self-check`、`docs-audit` 硬失败 0；`test:stress` **S12/0 + T14/0 + V138/0（164/0）**；`test:mutation --full --strict` **22 killed / 0 survived**。
- **文档同步**：README、CHANGELOG、DEV_GUIDE、ARCHITECTURE、ITERATION_ROADMAP、TESTING、AUDIT_MATRIX、READTHROUGH 与 App 仓 `docs/MUSIC_SOURCE_GUIDE.md` 同步。
- **备注**：本地单提交（未推送）；不改源名单/链序/默认开关；不涉及 App 运行时。

## v10.14.1 — ADTS AAC 12 秒试听识别修复（2026-12-27，本地提交）

**范围**：复现并修复真机截图《后海里没有海 (DJ河马版)》何小北在「酷我音乐 · 念心 MCP / FLAC」只播 12 秒且无「试听」标的问题。只改 `src/core/08-media-parse.js` / `08-media.js` / `15-verify.js` 与 `test/audit/nianxin-preview-floor.js`；不新增登记源、端点、域名或配置键，不改链序与默认开关。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 34；HostKeeper 26 规则；产物 `lx-source.js` **549676 bytes / 11488 行**，`@version 10.14.1`。

- **真实取证（2026-12-27）**：酷我 rid `676726381` 为付费/VIP 曲（`DURATION=199s`，`PAY=16711935`、`fpay=1`）；念心 `kw.php?level=lossless` 实测一次返回 `Content-Range bytes 0-76765/76766`、`audio/x-aac`、落地 `.../lx/resource/...aac`（12 秒试听），`level=exhigh`（320k，7,989,495B）与 `level=standard`（128k，3,195,921B）为整曲。故 12 秒**是酷我付费曲试听片段**，不是整曲。
- **根因**：`sniffAudioBytes` 只解析 FLAC/MP3/MP4/OGG/WAV，不解析裸 ADTS AAC，`audio/x-aac` 落 content-type 兜底为 `format:"audio"`、`durationSec=null`；App 传入 `songInfo` 缺 `interval`（如专辑/榜单/历史列表或检索无 durationHint）时，`verifyDelivery` 的比例判据与无原曲绝对下限（要求 `realDur`）跳过，字节保底又要求 `origDur`，最终 `ok:true` 直接交付、无 `fragment` 标记，App 不显示「试听」。
- **修复**：`08-media-parse.js` 新增 `parseAdtsAacInfo(buf,totalBytes)`（ID3 跳转、ADTS 同步头/layer=00、采样率表、frame_length 13bit、1024×raw_blocks 采样数；32KB Range 探针用平均帧字节 × `Content-Range` 总量估算时长与平均码率，总字节未知不伪造）；`08-media.js` 在 MP3 前识别 `format:"aac"` 并写入 `durationSec/bitrateKbps/aacSampleRate/aacChannels`；`15-verify.js` 的 `qualityFromDelivery` 为 `aac` 按实际码率落 320k/128k，并新增「`!realDur && !origDur && totalBytes < 128000`」体积保底返回 `PREVIEW_FRAGMENT`（medium），防止其他不可解析小容器再漏过。
- **回归**：`test/audit/nianxin-preview-floor.js` 新增 P12~P16，总计 **22/0**：12s ADTS AAC + 无 `interval` → `PREVIEW_FRAGMENT`（不再无标记放行）；12s + `interval 03:19` → `PREVIEW_FRAGMENT` 且 `realDurationSec≈12`；200s 整曲 AAC + 无 interval → 放行不误杀；无 interval + 76,766B 不可解析流（`audio/x-aac`）→ 体积保底拦截；完整链路「仅念心 + 无 interval + 请求 FLAC + FLAC 返回 12s AAC 试听 + 320k 返回整曲」→ 自动降档 320k 交付、`fragment=false`。
- **验证**：`node --check lx-source.js`；`node test/audit/nianxin-preview-floor.js` **22/0**；`npm run build` → 549676 bytes / 11488 行；`npm run golden` 更新版本夹具；`npm test` 全绿；`verify:bundle`、`manifest:check`、`inventory`、`self-check`、`docs-audit` 硬失败 0。
- **文档同步**：README、CHANGELOG、DEV_GUIDE、ARCHITECTURE、ITERATION_ROADMAP、TESTING、AUDIT_MATRIX、READTHROUGH 更新；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步。
- **备注**：本地提交（未推送）；App 本地 URL 缓存高音质 TTL 30min，若真机此前已缓存旧的 12s 链接，更新音源后需清该歌曲缓存或等缓存过期/刷新后重试。

## v10.14.0 同版修订 — 播放全流程审计缓存修复（2026-12-26，已推送并随 App v1.9.4-b23 发布）

**范围**：承接《播放全流程审计报告》确认的音源仓问题，只改 `src/core/22-chain.js` 的成功缓存查询/验真/兜底路径；不新增登记源、端点、域名或配置键，不改链序、默认开关、版本号（仍 v10.14.0）。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 34；HostKeeper 26 规则；`lx-source.js` 重建后 **546767 bytes / 11425 行**（此前 544810 / 11393）。

- **成功缓存跨档回退**：请求档缓存未命中时，按 `flac24bit→flac→320k→128k` 向低于请求档的最高可用档扫描，命中记 `[缓存跨档降档]`，按 `cached.quality || quality` 进入验真/交付；解决上次协商降档交付写入低档槽后二次同请求反复外呼的问题。
- **缓存命中按实档验真**：缓存命中传给 `verifyDelivery` 的上下文音质改用 `cached.quality || quality`，避免拿请求高档参数误判实际低档缓存。
- **过期缓存兜底强制验真**：全链失败读取过期缓存兜底前无条件调用 `verifyDelivery`（其内部遵循 `verifyDelivery` 总开关，关闭时返回 null 放行）；验真失败或 `unverified` 均丢弃兜底并继续抛全链失败，不再因缓存过期就直接交出失效/试听片段链接；通过验真后按实际 `expiredQuality` 交付。
- **取消原样上抛**：`CANCELED` 不进入缓存兜底/降档包装，保持协作式取消语义。
- **新增回归**：`test/audit/playback-cache-repair.js` C1~C3 **4/0**（C1 降档入缓存后跨档二次命中零新增外呼；C2 过期缓存验真失败丢弃；C3 验真通过仍可兜底），已加入 `package.json` `test` 链（`npm test` 69 脚本）。
- **验证**：`npm run build` 产出 546767 bytes / 11425 行（`@version 10.14.0`）；`node test/audit/playback-cache-repair.js` 4/0；`npm test` **69 脚本 rc=0**；`verify:bundle` 8/0、`manifest:check`、`inventory`、`self-check`、`docs-audit` 硬失败 0；App 仓双仓全量预检（`--with-source`）**62 通过 / 0 失败**（含本仓 5 项）。
- **发布**：源仓修复与文档修正提交已推送 master（`7fe833b` → `eceb6b9`）；`lx-source CI` `51917800600` **success**（`audit-b` 57/0、`sign-release` 重签 manifest `e19f127`：size 546767 / sha256 `03b038e9…` 与产物一致）；App 随 `v1.9.4-b23`（versionCode 395，Build `51918096621`）发布。
- **文档同步**：README、CHANGELOG、DEV_GUIDE、TESTING、ARCHITECTURE、AUDIT_MATRIX、READTHROUGH 同步；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 同步本轮播放修复说明。

## v10.14.0 — provider handler 拆分与文档口径自动同步（2026-12-26，本地提交）

**范围**：结构治理版，**运行行为零变化**。把 `src/core/25-handlers.js`（1545 行）按 provider 拆分到 `src/handlers/*.js`（19 个实现/分组模块 + `shared.js` 共享常量与适配助手 + `runtime.js` 核心依赖聚合），25-handlers 收口为 185 行注册表（`provider()` 工厂、顺序装配、兼容导出）；`docs-audit` 新增规则 20 自动同步 README/DEV_GUIDE 的端点与 HostKeeper 计数、ARCHITECTURE 产物头（行数/字节/版本）；新增结构回归 `test/audit/v1014-structure.js`。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 34；HostKeeper 26 规则；产物 `lx-source.js` **544810 bytes / 11393 行**，`@version 10.14.0`。

- **handler 拆分**：`src/handlers/` 覆盖 wyOuter/cxzjaWy/bileizhenWy/nanorockyWy/baimusicWy/helloworldKw/changqingVip/yunmgeKw/kuwoStream/luoyueTx/qingliangTx/xinghaiBackend/audius/nianxinMcp/miguOfficial/qishuiFallback/kugouOfficial/legacy；跨 provider 复用的 `qsNormText` 等常量/助手放 `shared.js`，核心工具从 `runtime.js` 单点引入；`25-handlers` 仅按 `GENERATED_PROVIDER_ORDER` 装配 `HANDLER_IMPLS`，原 27 项导出与 `__debug` 面不变。
- **文档同步面收缩**：`scripts/docs-audit.js` 规则 20 自动从 `src/providers/generated.js` 派生端点（34）与 HostKeeper 规则（26）计数并回写 README/DEV_GUIDE，从 `lx-source.js` 实读行数/字节/版本回写 ARCHITECTURE 产物头，减少每次发版手抄项。
- **兼容/测试**：`test/audit/r77-fixes.js` C01 的静态锚点随 `juheGetUrl` 迁到 `src/handlers/mixedProviders.js`；新增 `v1014-structure.js` **5/0**（25-handlers ≤220 行且无 provider 实现、20 个 handler 模块可加载、generated handler 全有实现、兼容导出面与 19 源、文档登记），`npm test` 68 脚本；既有 67 脚本和 smoke 67 组全部通过。
- **验证**：`npm run build` 产出 544810 bytes / 11393 行（`@version 10.14.0`）；`npm test` **68 脚本 rc=0**；`test:stress` **S12/0 + T14/0 + V138/0（164/0）**；`verify:bundle` 8/0、`manifest:check`、`inventory`、`self-check`、`api-surface --check`（导出 27 / `__debug` 101 / 错误码 19）、`docs-audit` 硬失败 0 全部通过；`test:mutation --strict` **22 killed / 0 survived**。
- **备注**：本地提交（未推送）；不改源名单/链序/默认开关；不涉及 App 运行时（App 仅同步 MUSIC_SOURCE_GUIDE 版本注记）。

## v10.13.0 — 官方备援与汽水 molan 加支（2026-12-25，本地提交）

**范围**：吸收 `hebijunge/musicfree-plugins` 评估后的两个小改动：① `helloworldKw` 增加 `nmsublist.kuwo.cn/mobi.s` 同厂官方第二主机备援（nmobi 仍主通道，参数保持旧 APK 不变）；② `qishuiFallback` 在 qs.php 搜索命中后优先尝试 molan 网关取链，失败回落原 qs.php（128k/320k）或官方 `track_v2+vehicle` 原始 WAV（flac）。不新增登记源、不改链序、不改 `qishuiFallback` 默认关闭（`defaultEnabled:false`）。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 32→**34 条**；HostKeeper 24→**26 规则**；产物 `lx-source.js` **531569 bytes / 11196 行**，`@version 10.13.0`。

- **`helloworldKw`（`src/core/10-vendors.js` / `25-handlers.js` / `src/providers/helloworldKw.js`）**：新增 `HELLOWORLD_KW_CONVERT_FALLBACK_API="https://nmsublist.kuwo.cn/mobi.s"`；`helloworldKwGetUrl` 顺序尝试 `nmobi.kuwo.cn`（`user=0&source=kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk`）与 `nmsublist.kuwo.cn`（`user=0&source=kwplayer_ar_8.5.5.0_keluze.apk`），沿用 `convert_url_with_sign`、`rid`/`br` 映射（128kmp3/320kmp3/2000kflac/4000kflac）、JSON 结构校验、`assertDeliverableUrl` + `isAudioPlayable` Range 预检；主通道结构化失败、网络失败或 410 不可播均切备援，主通道 `LINK_EXPIRED` 在备援也失败时优先保留归因（不丢 `linkExpired` 统计）；取消错误原样上抛不切备援；主通道因“试听片段预筛”拒绝时若备援也失败，最终归因保留主通道“试听片段”错误（避免被备援网络错误覆盖）。实测 nmsublist 128k=4,317,292B、320k=10,792,943B、flac=55,397,039B（44.1kHz/24bit），与 nmobi 规格一致。provider `endpoints` 增补 nmsublist、`reviewAt` 改 2026-12-25。
- **`qishuiFallback`（`src/core/25-handlers.js` / `src/providers/qishuiFallback.js`）**：新增 `QISHUI_MOLAN_API="http://molan.guoyue2010.cn/qishui2.php"`、`QISHUI_MOLAN_QUALITY={"128k":"Q08","320k":"Q06",flac:"Q02"}`、`QISHUI_MOLAN_EXPECT={"128k":"higher","320k":"highest",flac:"lossless"}`、超时 3000ms、桌面 Chrome UA；请求带 `key: molan` 与 `Accept: application/json`。`qishuiMolanGetUrl` 严格校验 `code===0`、`data.url` 匹配 `HTTP_URL_REGEX`、`playable!==false`、`encrypted!==true`、`actual_quality` 与档位严格一致后返回 `upgradeToHttps(url)`（实测 Q02 FLAC 32,087,468B / lossless，Q06 AAC 10,566,916B / highest / ~257kbps，Q08 AAC 5,312,151B / higher / ~129kbps；CDN 为 `sf6-cdn-tos.douyinstatic.com`，HTTPS molan 入口实测 503，仅 HTTP 入口可用）。搜索仍走现有 `QISHUI_QS_HOSTS` 的 `qs.php`；命中后先 `tryMolan`，失败才走原取链；同一 track 跨搜索镜像用 `molanFailedIds` 记忆，不重复打 molan；取消不回落。仍默认关闭。
- **端点与生成物**：`scripts/endpoint-registry.js` 增 `https://nmsublist.kuwo.cn/mobi.s` 与 `http://molan.guoyue2010.cn/qishui2.php` 两条 `param` 登记（32→34），`test/audit/f-repo.js` W5 同步 34；provider 清单重生 `src/providers/generated.js` / `index.generated.js` / `docs/hostkeeper-allow.generated.txt`（HostKeeper 24→26 规则；裸 IP 仍 2 条）。
- **版本与产物**：`package.json` / `package-lock.json` 10.12.0→10.13.0；`src/00-header.js`、`src/legacy.js`（含启动日志版本串）、`src/core/02-config.js` 版本串同步；`npm run build` 产出 **531569 bytes / 11196 行**；`npm run golden` 更新 `test/fixtures/chain-golden.json` 版本。
- **测试**：新增 `test/audit/v1013-sources.js` V1013-1~V1013-8 **8/0**（清单与端点登记、nmobi 主通道成功不触备援、nmobi 结构化失败/410 不可播切 nmsublist、双主机全失败、molan 三档直链与请求头、molan 五类校验失败回落、跨镜像不重复 molan、取消不切备援/不回落）；`test/audit/v101-sources.js` V101-3 为既有 flac/128k 用例补 molan 失败回落 mock 并断言先打 molan；`test/lx-source-smoke-test.js` T32 改为 nmsublist 备援交付断言。
- **验证**：`npm test` **67 脚本 rc=0**；`verify:bundle` **8/0**；`manifest:check` / `source-inventory --check` OK；`test:stress` **S12/0 + T14/0 + V138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`docs-audit` 硬失败 0、`self-check` 通过；`f-repo` 57/0。
- **文档同步**：README、CHANGELOG、ARCHITECTURE、DEV_GUIDE、ITERATION_ROADMAP、SOURCE_LIFECYCLE、SOURCE_REGISTRY、SOURCE_AUDIT、SOURCE_CAPABILITY、TESTING、AUDIT_MATRIX、READTHROUGH、docs/README 同步；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步（App 运行时零改动）；HostKeeper `allow-default.list` 补 `molan.guoyue2010.cn`（`nmsublist.kuwo.cn` 已由 `*.kuwo.cn` 覆盖），并同步 HostKeeper 审计/压测计划与记录。
- **备注**：`molan` 仅替代搜索命中后的取链步骤，不消除 qs.php 搜索耗时（qishuiFallback 搜索 5-7s 问题不变，仍默认关闭）；本轮不推送、不发版，待用户明确说“推送”。

## v10.12.0 — 生命周期复核与探针样例修正（2026-12-25，本地提交）

**范围**：复核 2026-12-25 健康日报 / `lifecycle-auto` 标出的 9 个可执行项（3 个 `demote` + 6 个 `sleep`），逐源做多档位真实取链与下载取证，确认全部 9 个候选源实际可用、**全部保留 `active` / `defaultEnabled=true`，不执行 CI 草案**；本版只修巡检/探针样例误报与念心失效平台收口，不增删源、不改默认开关与预算。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 32 条；HostKeeper 24 条；产物 `lx-source.js` **526759 bytes / 11128 行**，`@version 10.12.0`。

- **9 候选源真实复核（2026-12-25）**：`source-audit` 各平台初筛 + `probe-candidates.js` 串行复测 35 条链，逐项结果：`helloworldKw` kw 128/320/flac 均 206 整曲（4.3/10.8/55.4MB）；`miguOfficial` mg 128/320/flac/flac24bit 均 206 整曲（3.8/9.6/24.0/45.0MB）；`wyOuter` wy 128k 对 VIP《海阔天空》id=347230 仅 45.035s / 721,023B 试听（会被交付验真拦截），对免费《海阔天空 (Live)》id=28875146 返回 5,911,658B 整曲；`nanorockyWy` wy 四档均 206（flac 与 flac24bit 同为 181,756,578B，既有 note 已说明 999000 为 24bit FLAC）；`qingliangTx` tx 128/320 均 206 `audio/mp4` 且同 6,519,764B（实交付高于请求档，非故障）；`luoyueTx` tx 四档均 206 整曲（4.3/10.8/55.4/187.0MB）；`audius` au 128/320 均 206 整曲 7,682,092B（两档同流，非故障）；`nianxinMcp` wy 四档整曲（5.2/13.0/32.5/112.3MB），kw 128/flac 整曲、kw 320 偶发 76,766B/12s 试听（既有验真闸门拦截），tx 128k 404（320/flac 整曲）、kg 128k 404（302 后 404，320 整曲）；`kugouOfficial` 固定探针原用付费《晴天》周杰伦导致长期 NOT_FOUND，换免费曲《千与千寻 (钢琴纯音乐)》/jaycd/182000ms 后 128/320/flac 实测 2,914,675 / 7,286,319 / 8,616,963B 均 206。
- **生命周期裁决结论**：CI 的 `demote`/`sleep` 草案主要源于 GitHub runner 出口受限、探针超时或固定 VIP/付费样例，不是源真死；9 源保持 `active` 且 `defaultEnabled=true`，不修改 `src/providers/generated.js` 生命周期与 `SOURCE_REGISTRY` 预算。`docs/SOURCE_LIFECYCLE.md` 补 2026-12-25 复核表与后续复跑口径。
- **`scripts/lib/probe-songs.js` / `scripts/source-audit.js`**：新增 `SOURCE_SONGS` 源级样例覆盖、`songOfSource()` / `idOfSource()`（通用 `SONGS` 不变，通用 wy 仍 347230、kg 仍 海阔天空）；`source-audit` 的 quick / 全量 / probation 三个分支全部改用源级样例，避免固定探针把正常源判死。导出新增 `SOURCE_SONGS`、`songOfSource`、`idOfSource`。
- **`src/providers/wyOuter.js`**：`reviewAt` 改 2026-12-25；probe handlerSong 改免费整曲 `id/songmid=28875146`、`name="海阔天空 (Live)"`、`duration=369400`；note 记录 VIP 45s 片段与免费整曲实测。
- **`src/providers/kugouOfficial.js`**：`reviewAt` 改 2026-12-25；三档 probe handlerSong 改免费曲《千与千寻 (钢琴纯音乐)》/jaycd/182000；note 补 2026-12-25 三档实测。
- **`src/providers/nianxinMcp.js` + `src/core/25-handlers.js`**：`platforms` 收口为 `["wy","kw"]`，`chain` 改 `{wy:2,kw:7}`，移除 tx/kg 平台声明与 handler 分支（tx/kg 128k 404 不再挂链，避免链上缺档）；wy 仍走 `mcp.nianxinxz.com/share/ceshi/wy.php`（四档整曲），kw 仍走 `music.nxinxz.com/kw.php`（128/flac 整曲，320 偶发 12s 试听由验真拦截）；probe 改 wy 128k《海阔天空》id=347230；`reviewAt` 改 2026-12-25；note 记录 tx/kg 收口证据。
- **版本与产物**：`package.json` / `package-lock.json` 10.11.0→10.12.0；`src/00-header.js`、`src/legacy.js`、`src/core/02-config.js` 版本串同步；`npm run build` 产出 **526759 bytes / 11128 行**；`manifest:gen` 重生 `generated.js` / `index.generated.js` / `docs/hostkeeper-allow.generated.txt`（19 源 / HostKeeper 24 不变）；`golden` 重生 `chain-golden.json`。
- **测试**：新增 `test/audit/v1012-lifecycle.js` V1012-1~V1012-5 **5/0**（9 候选源保留 active/默认开启与规格；酷狗免费探针/巡检样例；wyOuter 28875146 且不污染通用 SONGS；念心探针 wy 128k；source-audit 全分支走源级覆盖），已加入 `npm test`（66 脚本）；`test/audit/v101-sources.js` 8/0、`v107-sources.js` 4/0 对齐念心 wy/kw 收口后的链预期。
- **验证**：`node --check lx-source.js` OK；`npm test` **66 脚本 rc=0**；`verify:bundle` **8/0**；`manifest:check` / `source-inventory --check` OK；`test:stress` S12/0 + T14/0 + V138/0；`test:mutation --strict` 22 killed / 0 survived；`docs-audit` 硬失败 0、`self-check` 通过。
- **文档同步**：README、CHANGELOG、ARCHITECTURE、DEV_GUIDE、ITERATION_ROADMAP、SOURCE_LIFECYCLE、SOURCE_REGISTRY、SOURCE_AUDIT、SOURCE_CAPABILITY、TESTING、AUDIT_MATRIX、READTHROUGH、docs/README 同步；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步（App 运行时零改动）。
- **备注**：v10.11.0 已于 2026-12-24 推送，ROADMAP 中「本地提交（未推送）」为旧状态笔误，本版一并更正。

## v10.11.0 — 源本体通读缺陷修复（2026-12-24，本地提交）

**范围**：对 `lx-source.js`/`src/` 本体做全量通读与冗余注释清理后，修复确认的 B1~B12 隐性缺陷与 7 项次级风险；不新增源/端点/域名、不改源名单与默认开启策略。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；端点 32 条；HostKeeper 24 条；产物 `lx-source.js` **525848 bytes / 11143 行**，`@version 10.11.0`。

- **注释清理**：梳理 46 个 core 模块 + legacy + providers，删除过时/重复/调试残留注释与注释中的失效行号（未改运行时行为）；`docs/AUDIT_MATRIX.md`、`docs/READTHROUGH.md` 同步新测试台账。
- **单文件去注释**：`scripts/build-source.js` 构建后剥离 `lx-source.js` 正文 `//` 注释与 `/* @__PURE__ */` 注解（注释行替换为空行，保持 11143 行行号不变；仅保留 `/*! ... */` 宿主元数据头，`@description` 精简为一句）；`src/` 注释保留用于维护。去注释前后用 esbuild 压缩哈希校验代码完全等价，单文件由 550893 → **525848 bytes**。
- **`17-health-check`（B1/B9）**：新增 `isFixedIdProbe`（`id/songmid/rid/hash` 非空视为固定 ID）；固定 ID 探针不轮换歌池、不再展开第二首，`buildProbeConfig` 以 `pc.twoSong = targets.some(t => !isFixedIdProbe(t.handlerSong))`；聚合/外层 `UNKNOWN` 结果不再写入 `recordProbeResult`（不计 `probeRequests`/健康分）。
- **`08-media` / `15-verify`（B2/B3 + 次级）**：`sniffAudioBytes` 统一采用净化后的 `out.totalBytes`，分片/未知总字节不伪造 FLAC/OGG/M4A/WAV/MP3 时长；跳过 UTF-8 BOM/空白判 `#EXTM3U`；`mpegurl|m3u8` 响应头在 `headerEvidence` 返回 `STREAM_PLAYLIST`，`isAudioPlayable` 预筛同样以 `STREAM_PLAYLIST` 拒绝 HLS；`probeByHeaders` 206 无 `Content-Range` 时 `totalBytes=0`；`checkDeliveryIdentity` 在标题匹配后补歌手标签校验（不符 `SONG_MISMATCH`）；`verifyDelivery`/`probeAudioDelivery`/`probeByHeaders` 取消抛 `CANCELED`，`wrapExecute` 验真后兜底 `throwIfCanceled` 防取消污染账本。
- **`19-dispatch` / `23-chain-state`（B5/B10 + 次级）**：`canExecute=false` 分支不再 `revertHalfOpenOnSkip`，避免把在飞 half-open trial 打回 open/续冷却；`revertHalfOpenOnSkip` 源级 half-open 分支清 `trialInFlight`；`recordSuccess` 在半开成功且请求档与实交付档不同（如 128k→flac）时同时复位请求档 breaker，避免 `trialInFlight` 卡死 half-open；本地拦截/取消不写失败缓存仍保持；`isQualityHopeless` 到期分支仅 `setProbe !== false` 时刷新 `qualitySkipProbeAt`（只读快照不推进探路窗口）。
- **`15-verify` / `17-health-snapshot`（B4）**：健康快照只读分支不再写 `qualitySkipProbeAt` deadline（与 `setProbe:false` 配套）。
- **`21-cross-search` / `22-chain` / `13-chain-helpers`（B6/B8/B11/B12）**：跨平台时长评分/目标信息兼容 `interval`/`songDuration`；`tryCrossPlatformFallback` 顶部对 `au` 直接抛原错误（au 零跨平台外呼），缓存探活 `isAudioPlayable` 用 try/catch 异常按失效回退；主平台 `.catch` 在 `!policy.fallback` 且 `fallbackStarted=true` 时等 fallback 完成，不因慢主平台晚到失败杀在飞跨平台；全失败缓存写入前 `localOnly = verdict==="CANCELED" || verdict==="PLAYBACK_DEAD"` 跳过 `setFailCached`。
- **`25-handlers` / `30-suyin-extra` / `42-action-router`（B7 + 次级）**：`qingliangTx` 备用 catch 对 `AbortError/CANCELED/PREVIEW_FRAGMENT/PARAM_ERROR` 原样重抛，其余错误按“backup 非 NOT_FOUND 码 > primary 非 NOT_FOUND 码 > NOT_FOUND”并保留 `detail`；`miguSearchOnce` 删除无合适时长候选时 `|| matched[0]` 兜底；删除 `suyinMiguGetUrl` 中不带 quality 的死缓存读取；`reportPlayback` 回传档位小写化，`config` 更新 `breakerThreshold` 时清零各档 `breaker.failureCount`。
- **测试**：新增 `test/audit/v1011-fixes.js` V01~V22 **22/0**（零外网 mock）；`test/audit/health-snapshot-eta.js` S11 对齐固定 ID 不轮换口径 **11/0**；`test/stress-round4.js` V5 隔离单源并断言半开成功回 `closed`；`test/mutation/run.js` 同步 MU12/MU15 新源码锚点。
- **验证**：`node --check lx-source.js` OK；`v1011-fixes` **22/0**；`health-snapshot-eta` **11/0**；`npm test` **65 脚本 rc=0**；`verify:bundle` **8/0**；`manifest:check`/`inventory`/`api-surface` OK；`test:stress` **S12/0 + T14/0 + V138/0（164/0）**；`test:mutation --strict` **22 killed / 0 survived**；`docs-audit` 硬失败 0、`self-check` 通过。
- **文档同步**：README、CHANGELOG、ARCHITECTURE、DEV_GUIDE、ITERATION_ROADMAP、SOURCE_AUDIT、SOURCE_LIFECYCLE、SOURCE_REGISTRY、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、AUDIT_MATRIX、READTHROUGH、CI（L4.3 加 v1011-fixes）；App `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步（App 运行时零改动）。

## v10.10.0 — 生命周期裁决接入日报/告警 lifecycle-daily（2026-12-24，本地提交）

**范围**：把 v10.9.0 的 `lifecycle-auto` 改单草案接进每日健康日报与告警闭环，让「证据 → 裁决 → 日报/告警」每天自动可见、无需另跑命令；**只展示/告警，不自动改 manifest**（19/19/0 预算冻结与一进一出仍需人工复核合入）。**不新增源/端点/域名，运行时行为不变**。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；产物 `lx-source.js` **546383 bytes / 11075 行**，`@version 10.10.0`；端点 32 条；HostKeeper 24 条。

- **`scripts/lib/playable.js`（新增，17 行）**：可播口径单一真相 `isPlayableLabel`（200/206 + 音频/octet-stream 或显式魔数标签；404/HTML 假绿不算），由 `health-daily` 与 `lifecycle-auto` 共用，解开两脚本双向 require 的循环依赖；`health-daily` 保留 `isPlayableLabel` 旧导出不破坏调用方。
- **`scripts/health-daily.js`（646 行）**：新增 `buildLifecycleAuto(historyRows, targetDate)`，调用 `evaluateLifecycle` 生成日报摘要 `{today, anchorDate, gapDays, stale, quota, summary, items, blocked}`（`items` 仅 `actionable` 的 sleep/demote/revive/promote/retire-review，`blocked` 仅 `promote-blocked`）；Markdown 新增「生命周期自动裁决（改单草案，不改 manifest）」章节（汇总计数、可执行项表：源/当前/裁决/原因/证据/下一步、blocked 提示、无动作与证据过期/无数据降级）；JSON 顶层新增 `lifecycleAuto`。
- **`scripts/health-alert.js`（96 行）**：`handle` 为空但 `lifecycleAuto.items` 非空时也生成告警正文（`## 生命周期自动裁决 N 条（改单草案，不改 manifest）`，逐条列裁决/证据/动作并提示先 `source-audit` 复核再人工合入）；`handle` 与 lifecycle 可同时输出；两者均为空（含旧 JSON 无 `lifecycleAuto`、异常类型）保持空正文 exit 0；端点需处理段格式与旧行为不变。
- **`scripts/lifecycle-auto.js`（424 行）**：可播口径改从 `lib/playable.js` 引入（不再 require `health-daily`），裁决规则/阈值/CLI 输出不变；`health-daily` 改为顶层 require 它，依赖方向单向。
- **`test/audit/lifecycle-daily.js`（新增，142 行，7 条）**：D1 可播口径同源与旧导出兼容；D2 `buildLifecycleAuto` 摘要（可执行/blocked/过期证据）；D3 `render` 章节（有动作表/无动作/无数据）；D4 `health-daily` CLI 端到端（临时目录 JSON `lifecycleAuto` + MD 章节，19 源、items=actionable、均含 edits/next）；D5 `health-alert` 仅 lifecycle actionable 生成正文；D6 空/旧 JSON 兼容与异常类型不崩；D7 端点与生命周期两段同时输出且顺序正确。全部离线。
- **版本与构建**：`package.json`/`package-lock.json` 10.9.0→10.10.0；`src/00-header.js`/`src/legacy.js` 版本与日志串 10.10.0；`src/core/02-config.js` fallback 10.10.0；`npm run build`（546383 bytes / 11075 行）、`manifest:gen`（19 源/24 规则）、`golden`（chain-golden version 10.10.0）重生。
- **实跑基线（2026-12-23 证据，`--date 2026-12-23`）**：`health-daily` 输出 `lifecycleAuto.summary = {actionable:8, sleep:5, demote:3, hold:11}`，`items` 8 条；`health-alert` 在 `handle=[]` 时生成「生命周期自动裁决 8 条」正文；均为草案未改 manifest。
- **验证**：`node test/audit/lifecycle-daily.js` **7/0**；`lifecycle-auto` **10/0**；`npm test` **64 脚本 rc=0**；`verify:bundle` **8/0**；`manifest:check`/`inventory`/`api-surface` OK；`self-check` 通过；`docs-audit` 硬失败 0；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --strict` **22 killed / 0 survived**。
- **文档同步**：README、CHANGELOG、ARCHITECTURE、DEV_GUIDE、ITERATION_ROADMAP、SOURCE_LIFECYCLE、SOURCE_REGISTRY、SOURCE_AUDIT、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、SCRIPTS、AUDIT_MATRIX、READTHROUGH、CI（L4.3 加 lifecycle-daily）；App `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步。

## v10.9.0 — 生命周期自动裁决 lifecycle-auto（2026-12-24，本地提交）

**范围**：把「源健康证据 → 生命周期动作」落成可重复的离线裁决器。新增 `scripts/lifecycle-auto.js`，读取 provider manifest 与 `docs/chain-sample.jsonl`，自动计算 7 日窗口指标、连续全失败/连续通过天数，输出 `sleep`（休眠）/`demote`（降级 probation）/`revive`（休眠恢复）/`promote`（观察转正）/`promote-blocked`（名额或策略阻塞）/`retire-review`（退役评审）与改单草案、下一步命令。**只出裁决与草案，不直接改 manifest**（19/19/0 预算冻结、契约门禁与一进一出要求人工合入）；**不新增源/端点/域名，运行时行为不变**。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；产物 `lx-source.js` **546370 bytes / 11075 行**，`@version 10.9.0`；端点 32 条；HostKeeper 24 条。

- **`scripts/lifecycle-auto.js`（新增，424 行）**：CLI `node scripts/lifecycle-auto.js [--now YYYY-MM-DD] [--chain <jsonl>] [--json] [--out <json>] [--strict]`；默认读 `docs/chain-sample.jsonl`；纯函数 `evaluateLifecycle({manifest, rows, now, budgetActive...})`；可播口径复用 `scripts/health-daily.js` 新导出的 `isPlayableLabel`（`ok:true` 但 playable 非 200/206 音频/octet-stream 记 `NOT_PLAYABLE` 失败）；按 UTC 日历日计算连续失败/连续通过/7 日窗口；证据日锚定 <=now 的最新抽样日，距 now 超过 3 天全部 `hold(stale-evidence)`。
- **裁决规则（导出 `THRESHOLDS`）**：
  - active+默认开：连续全失败 ≥7 天 → `demote`（active→probation、去链位、defaultEnabled=false、admittedAt=today，同步 BUDGET/ACTIVE_ALLOWLIST/SOURCE_REGISTRY/SOURCE_RETIREMENT）；≥3 天 → `sleep`（defaultEnabled=false，保留能力/链位，进 resurrect 队列）；7 日样本 ≥5 且成功率 <50% → `sleep(low-success-rate)`；其余 hold（healthy/watch）。
  - active+默认关（休眠）：`auth!=none` → `hold(auth-required)` 不自动恢复；连续通过 ≥3 天或 7 日成功率 ≥80% 且样本 ≥3 天 → `revive`（defaultEnabled=true）；连续失败 ≥7 天 → `retire-review`；其余 `awaiting-recovery`。
  - probation：观察期（admittedAt→today）<7 天 → `hold(observing)`；7 日样本 <3 天 → `hold(insufficient-evidence)`；连续失败 ≥3 天或 7 日成功率 <80% → `retire-review(probation-failed)`；card/paid 需人工确认免费兜底 → `promote-blocked(auth-policy-review)`；active 名额满 → `promote-blocked(active-slot-full)`；否则 `promote`（lifecycle→active、补 chain 位次、一进一出同步）。
- **`scripts/health-daily.js`**：仅导出 `isPlayableLabel` 供复用，判定逻辑与行数不变。
- **`scripts/source-pipeline.js`**：promote/resurrect/maintain 的 `next` 文案补 `node scripts/lifecycle-auto.js --json` 自动裁决入口。
- **`test/audit/lifecycle-auto.js`（新增，283 行，10 条）**：L1 健康源 hold；L2 3 天全失败→sleep；L3 7 天全失败→demote 草案；L4 低成功率 sleep 与 watch 边界；L5 凭据源不自动恢复 / 连胜与 80% 恢复；L6 休眠失败 7 天 retire-review 与 awaiting-recovery；L7 probation 观察/失败/转正/满额阻塞/card 阻塞；L8 证据过期与无数据；L9 可播口径/窗口/纯函数不修改输入；L10 CLI `--json`/`--out`/`--strict` 与非法参数/缺失文件 exit 1。全部离线（合成 manifest/rows + 临时文件）。
- **版本与构建**：`package.json`/`package-lock.json` 10.8.0→10.9.0；`src/00-header.js`/`src/legacy.js` 版本与日志串 10.9.0；`src/core/02-config.js` fallback 10.9.0；`npm run build`（546370 bytes / 11075 行）、`manifest:gen`（19 源/24 规则）、`dump-chain.js --json`（chain-golden version 10.9.0）重生。
- **实跑基线（2026-12-23 证据）**：`node scripts/lifecycle-auto.js --now 2026-12-23` 输出 `sleep 5 / demote 3 / hold 11`、`actionable 8`（sleep: qingliangTx/luoyueTx/nianxinMcp/miguOfficial/nanorockyWy；demote: wyOuter/helloworldKw/audius），均为待人工复核的改单草案，未改 manifest。
- **验证**：`node test/audit/lifecycle-auto.js` **10/0**；`npm test` **63 脚本 rc=0**；`verify:bundle` **8/0**；`manifest:check`/`inventory`/`api-surface` OK；`self-check` 通过；`docs-audit` 硬失败 0；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --strict` **22 killed / 0 survived**。
- **文档同步**：README、CHANGELOG、ARCHITECTURE、DEV_GUIDE、ITERATION_ROADMAP、SOURCE_LIFECYCLE、SOURCE_REGISTRY、SOURCE_CAPABILITY、SOURCE_AUDIT、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、SCRIPTS、AUDIT_MATRIX、READTHROUGH、CI（L4.3 加 lifecycle-auto）；App `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步。

## v10.8.0 — 源准入体检流水线 source-intake（2026-12-24，本地提交）

**范围**：把「候选脚本 → 能否进源仓」从手工审查落成一条可重复、可复跑的准入体检命令。新增 `scripts/source-intake.js`，对候选脚本来做受限 vm mock 加载、静态提取、与现有 manifest/端点/HostKeeper 冲突与名额检查，输出结论（`intake-ready` / `manual` / `reject`）+ provider 草稿骨架 + 下一步命令；**不新增源、不改运行时网络/调度、不改产物字节行为**。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；产物 `lx-source.js` **546350 bytes / 11075 行**，`@version 10.8.0`；端点 32 条；HostKeeper 24 条。

- **`scripts/source-intake.js`（新增，352 行）**：CLI `node scripts/source-intake.js <脚本路径|URL> [--id <providerId>] [--json] [--out <file>]`；`mockLoadInVm` 用 Node `vm` 3s 超时沙箱（仅注入 lx mock + Buffer/URL/URLSearchParams/TextEncoder/TextDecoder/atob/btoa + 同步立即执行式定时器，不暴露 process/require/fs/fetch）；复用 `candidate-audit.staticExtract`；8 道闸门：`load-script`、`musicUrl-action`、`readable`（opaque/可读）、`no-auth`（静态鉴权关键词）、`id-available`、`upstream-unique`（端点 host 撞现有源）、`platform-known`、`admission-slot`（满额 warn，提示一进一出）；`verdict`：加载/动作失败 → `reject`，任一 manual 失败 → `manual`，否则 `intake-ready`；JSON 输出含 `candidate`/`load`/`gates`/`conflicts`/`hostkeeper`/`quota`/`draft`/`nextSteps`；`draft` 给 `probation`/`defaultEnabled:false`/`auth`/`chain`/`anchors`/`endpoints` 与待办（真实取链 3 首、链位一进一出、probe/faultDomain/upstreamGroup、回归/文档/门禁）；`require` 无副作用、不加载 `lx-source.js`；退出码 0 完成体检（不论结论）、1 参数/抓取/内部错误。
- **`scripts/source-pipeline.js`**：discover 队列的 `next` 文案改为指向 `node scripts/source-intake.js <脚本路径|URL>`，再接真实取链/206/魔数校验与 `src/providers/` 登记。
- **`test/audit/source-intake.js`（新增，156 行，8 条）**：I1 正常候选 → intake-ready 与草稿字段；I2 加载失败 → reject；I3 未注册 musicUrl → reject；I4 混淆/鉴权 → manual；I5 id/域名冲突列出既有源；I6 19/19 名额仅 warn + 新域进入 HostKeeper 待同步清单；I7 vm 沙箱隔离（候选拿不到 process/require，不污染外层 `globalThis.lx`）；I8 CLI `--json` 本地文件 + 显式 `--id`、非法参数/缺输入 exit 1。全部离线（合成源码 + 本地临时文件）。
- **版本与构建**：`package.json`/`package-lock.json` 10.7.0→10.8.0；`src/00-header.js`/`src/legacy.js` 版本与日志串 10.8.0；`src/core/02-config.js` fallback 10.8.0；`npm run build`、`manifest:gen`、`dump-chain.js --json` 重生（`chain-golden.json` version 10.8.0，19/19/0、24 域名、链序不变）。
- **验证**：`test/audit/source-intake.js` **8/0**；`source-pipeline` **7/0**；`manifest:check` OK（19 源 / 24 规则）；`inventory --check` 通过；`npm test` **62 脚本 rc=0**；`verify:bundle` **8/0**；`api-surface` E0；`self-check` 通过；`docs-audit` 硬失败 0；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --strict` **22 killed / 0 survived**。
- **文档同步**：README、CHANGELOG、ARCHITECTURE、DEV_GUIDE、ITERATION_ROADMAP、SOURCE_REGISTRY、SOURCE_CAPABILITY、SOURCE_AUDIT、KNOWN_ISSUES、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、SCRIPTS、AUDIT_MATRIX、READTHROUGH、CI（L4.3 加 source-intake）；App `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md` 版本注记同步。

## v10.7.0 — 念心 kw 旧直链并回 nianxinMcp（2026-12-23，本地提交）

**范围**：按 2026-12-23 音源猎手社区盘点与念心旧直链实测，把 `music.nxinxz.com/kw.php` 并回 `nianxinMcp` 作为 `kw` 链 320k/flac 备援（`qijieya` 仅保留观察、不接入）。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；产物 `lx-source.js` **546385 bytes / 11075 行**，`@version 10.7.0`；端点 **32 条**；HostKeeper **24 条**。

- **`src/providers/nianxinMcp.js`**：`platforms` 增 `kw`，`chain` 增 `kw:7`（`changqingVip` 后、`kuwoStream` 前），跨平台 `anchors` 保持 `hash/songmid/id`（kw 单独读 `rid`）；保留 `maxQuality:"flac24bit"` 与四档 `qualitys` 以过 Y5，新增 `maxQualityByPlatform:{kw:"flac"}` 将 kw 限到 `flac`；`endpoints` 增 `https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3`；`reviewAt` 更新 2026-12-23。
- **`src/core/25-handlers.js`**：`NIANXIN_KW_BASE` 指向 `https://music.nxinxz.com/kw.php`；`nianxinMcpGetUrl` 扩 `kw`，ID 取 `info.rid || info.songmid || info.id || songId` 并 `encodeURIComponent`，level 用 `standard/exhigh/lossless`，kw 的 `flac24bit` 与未知档抛 `PARAM_ERROR`；wy/tx/kg 原分支不变。实测 `kw.php` 8 次中 7 次全曲 FLAC（晴天 55,397,039B），偶发 1 次 76,766B/12s `audio/x-aac` 试听（海阔天空 5/6、稻香 5/6 全曲），由既有 `verifyDelivery`/preview floor 闸门拦截；`jymaster` 异常 209MB 不接，数字 level 不稳定统一用词档。
- **`src/providers/shared-infrastructure.data.js`**：`112.84.131.0/24` 组 hosts 增 `music.nxinxz.com`（与 `mcp.nianxinxz.com` 同 CNAME/解析组 112.84.131.71 / 116.153.78.57 / 119.36.225.67），域名到期备注改 wy/tx/kg/kw 重要源。
- **`scripts/endpoint-registry.js` / `scripts/probe.js` / `test/audit/f-repo.js`**：端点登记 31→32 条（新增 kw 模板，W5 断言同步 32）；kw probe `endpointKeys` 增 `music.nxinxz.com/kw.php`；`manifest:gen` 重生 `generated.js` 与 `hostkeeper-allow.generated.txt`（HostKeeper 23→24 条）。
- **回归**：新增 `test/audit/v107-sources.js` V107-1~V107-4（provider 规格 / kw 三档 URL 与 `flac24bit` 守卫 / ID 回退顺序 / kw 链位与 flac24bit 排除 + wy/tx/kg 不回退）；`lx-source-smoke-test.js` 为 `music.nxinxz.com/kw.php` 增加成功/404 路由并让探针跟随 `mockRoute`（防「拿不准就放行」把 404/网络全挂场景误判成功）；`v101-sources.js` V101-8 同因补 404；`chain-golden.json` 重生（10.7.0）。
- **验证**：`npm test` **61 脚本 rc=0**；`v107-sources` **4/0**；`v101-sources` **8/0**；`verify:bundle` **8/0**；`manifest:check`/`inventory`/`api-surface` OK；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --strict` **22 killed / 0 survived**；`docs-audit` 硬失败 0；`self-check` 通过。
- **文档同步**：README、CHANGELOG、ITERATION_ROADMAP、ARCHITECTURE、DEV_GUIDE、SOURCE_REGISTRY、SOURCE_CAPABILITY、SOURCE_AUDIT、KNOWN_ISSUES、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、AUDIT_MATRIX、READTHROUGH、SCRIPTS；App `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md`。

## v10.6.2 — 拾光吸收与降档优化（2026-12-23，本地提交）

**范围**：按《拾光音源 · 夏·立夏》吸收评估落地 4 项：落月 `110001`/风控/限流归 `RATE_LIMIT`、咪咕搜索先「歌名+歌手」后回退纯歌名、无损请求对已知酷我线路明显有损直链提前拒绝、同次取链跨音质降档跳过本轮网络/超时/限流失败源（末档保底保留全候选）。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；产物 `lx-source.js` **545202 bytes / 11053 行**，`@version 10.6.2`；端点 31 条；HostKeeper 23 条。

- **`src/core/25-handlers.js`**：`luoyueTxGetUrl` 把 `code=110001` 或 message 命中 `风控|限流|频繁|rate limit|too many requests|cookie异常` 的错误显式设 `code=RATE_LIMIT`（TTL 0 不写失败缓存、走 30s 退避），其余非 0 仍 `NOT_FOUND` 并补显式 `err.code`；`miguSearchSong` 拆出 `miguSearchOnce`，优先查 `歌名 歌手`，无严格命中再回退纯歌名，二次均保持 `titleMatch`/`artistMatch`/时长 ±5s 过滤且网络异常不吞。
- **`src/core/19-dispatch.js`**：`wrapExecute` 在 `validateUrl` 后增加 `assertLosslessUrlNotObviousLossy`：仅对 `helloworldKw`/`changqingVip`/`yunmgeKw` 的 `*.kuwo.cn` 直链、且请求 `flac`/`flac24bit`、URL 路径以 `.mp3/.m4a/.aac/.ogg/.opus/.wma` 结尾时，提前抛 `NOT_FOUND`（`lossyUrlReject=true`），避免竞速中被静默降级的低档直链抢胜；其它源仍走 1KB 验真并按真实交付档回填。
- **`src/core/22-chain.js`**：`getUrlWithFallback` 维持请求级 `transientFailedSources`，从当档 `e.detail` 收集 `NETWORK_ERROR`/`NETWORK_TIMEOUT`/`RATE_LIMIT`/`SERVER_ERROR` 的已注册源；非末档过滤这些源（全被过滤时保留原链），128k 末档不按临时失败过滤、保留全候选。
- **回归**：`test/audit/v101-sources.js` 新增 V101-5~V101-8（落月限流/业务错误、咪咕组合词回退/命中即停、酷我有损直链早拒不发 1KB、跨档跳过临时失败源且 128k 保底）；`test/audit/source-pipeline.js` P1/P2 同步 v10.6.0 的 `qishuiFallback` 默认关闭口径（resurrect 3 / maintain 16）。
- **验证**：`node --check lx-source.js` OK；`test/audit/v101-sources.js` **8/0**；`lx-source-smoke-test.js` 67 组通过；`npm test` **60 脚本 rc=0**；`verify:bundle` **8/0**；`manifest:check`/`inventory`/`api-surface` OK；`test:stress` **S12/0 + T14/0 + V138/0**；`test:mutation --strict` **22 killed / 0 survived**；`docs-audit` 硬失败 0；`self-check` 通过。
- **文档同步**：README、CHANGELOG、ITERATION_ROADMAP、ARCHITECTURE、DEV_GUIDE、SOURCE_AUDIT、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、AUDIT_MATRIX、READTHROUGH；App `docs/MUSIC_SOURCE_GUIDE.md` / `docs/CUSTOM_CHANGELOG.md`。

## v10.6.1 — 健康快照透出（2026-12-23，本地提交）

**范围**：修复 App 健康页审计发现的源侧唯一断点——`getSourceStats().byQuality` 未输出 `definitiveFail` / `linkExpired`，导致 App 质量矩阵「确定性降级」「链接过期」恒为 0。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 16**；产物 `lx-source.js` **541677 bytes / 10996 行**，`@version 10.6.1`；端点 31 条；HostKeeper 23 条。

- **`src/core/17-health-score.js`**：`getSourceStats().byQuality` 每档新增 `definitiveFail: Number(q.definitiveFail || 0)`、`linkExpired: Number(q.linkExpired || 0)`，旧账本缺字段归零；`state/rateLimited/rateLimitUntil` 等既有字段不变。
- **回归**：`test/audit/health-scoped-reset.js` 新增 S3（快照透出 definitiveFail/linkExpired + 档位熔断/限流 + 缺省归零）；`v10-engine` 10/0；`npm test` 全绿。
- **文档同步**：CHANGELOG、README、ITERATION_ROADMAP、ARCHITECTURE、DEV_GUIDE、SOURCE_AUDIT、KNOWN_ISSUES、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、AUDIT_MATRIX、READTHROUGH；App `docs/MUSIC_SOURCE_GUIDE.md` / `CUSTOM_CHANGELOG.md` 同步。

## v10.6.0 — 真实可用性收口（2026-12-23，本地提交）

**范围**：按真实网络取证收敛默认启用源可用性：`qishuiFallback` 默认关闭（能力保留、可手动开启），`health-daily` 新增默认启用源连续失败治理。契约 **19 登记 / 19 上链 / 0 观察，默认开启 16**（原 17）；产物 `lx-source.js` **541656 bytes / 10992 行**，`@version 10.6.0`；端点 31 条；HostKeeper 23 条。

- **qishuiFallback 默认关闭**：`src/providers/qishuiFallback.js` 改 `defaultEnabled:false`、`reviewAt:"2026-12-23"`，note 记录实测依据；保留 handler、汽水 flac WAV 两段取链与手动开启能力；`chain-golden` / 探针默认表随之移除该源，App 健康页通过既有 `DEFAULT_OFF` 分支显示「默认关闭」。
- **真实取证**：上游搜索 `yy.kxwa.top/lx/api/qs.php` 单次 3–6s（《晴天》3.2–6s、《成都》5.7–7.3s、《七里香》4.9–6.9s），备域 504；固定样例《晴天》只返回翻唱 → 未命中同名歌手；`docs/health-daily/2026-12-20~23` 连续 4 天 5 平台全 ERR。搜索本身已接近/超过单源 6s 预算，`flac` 还需 `track_v2`+`vehicle` 两次 2500ms 调用，判定为不可稳定交付。
- **默认启用源持续失败治理**：`scripts/health-daily.js` 新增 `loadChainHistory`/`computeDefaultFailStreaks`（按源统计连续 ≥3 天当日全部平台行 `ok:false`，成功/缺日中断，仅统计当前默认启用源），渲染章节「默认启用源持续失败（默认开关治理）」，JSON 汇总新增 `defaultFailStreaks`。
- **nianxinMcp 复核**：直连 `mcp.nianxinxz.com/share/ceshi/` 实测 wy `id=347230`（约 1.07s）、tx `id=0039MnYb0qxYhV`（约 1.49s）、kg `hash=C41E80A18D1448FA47086372999C7F43` standard/exhigh 均 206；lossless/jymaster 404；`source-audit` TIMEOUT 属 6s 探针/偶发慢节点，未改 handler，K17 观察。
- **回归/测试**：`test/audit/v10-engine.js` 新增 V8（qishui 默认关闭 + streak 治理渲染/JSON）并将 V1/V5 默认口径改 16；`test/audit/v101-sources.js` V101-4 改为验证默认链排除 qishui、手动开启后链序/探针恢复；全量 `npm test`、`test:stress`、`test:mutation --full --strict`、`verify:bundle`、文档门禁见 AUDIT_PLAN/STRESS_PLAN 增补。
- **文档同步**：README、CHANGELOG、ITERATION_ROADMAP、ARCHITECTURE、DEV_GUIDE、SOURCE_AUDIT、SOURCE_REGISTRY、KNOWN_ISSUES、AUDIT_PLAN_v10、STRESS_PLAN、TESTING、AUDIT_MATRIX、READTHROUGH；App `docs/MUSIC_SOURCE_GUIDE.md` / `CUSTOM_CHANGELOG.md` / `AUDIT_PLAN.md` / `STRESS_PLAN.md`。

## v10.5.0 — 可用性收口（2026-12-23，本地提交）

**范围**：承接 v10.4.0 后续治理，补齐「凭据源在 App 里可用」与「共享域名到期可预警」，并记录真实网络复核。契约不变：**19 登记 / 19 上链 / 0 观察，默认开启 17**；产物 `lx-source.js` **541212 bytes / 10992 行**，`@version 10.5.0`；端点登记 **31 条**；HostKeeper **23 条**域名规则。

- **凭据热更新（源侧）**：`40-config-admin.js` 新增 `ALLOWED_SECRET_KEYS = ["cxzjaWyToken","yunmgeKwToken"]`、`sanitizeSecretValue`（trim、≤512、拒绝空白/控制字符）、`SECRET_MASK="***已设置***"`；`applyConfigUpdate` 对这两个键只写 `USER_CONFIG`，`updated` 仅返回掩码（空串清空），`config` 响应/日志不出现明文；`publicConfig` 继续只读掩码。
- **凭据配置链路（App 仓）**：`src/core/sourceConfig.ts` 增 `SECRET_CONFIG_KEYS`/`SECRET_VALUE_MAX_LEN`/`SECRET_MASK`，`filterConfigForInjection` 支持字符串 token（trim、≤512、拒绝空白/控制字符），`buildConfigUpdates` 增第 4 参数 `secrets`（只传改动键；空串=清空；非法整次不提交，新错误码 `not-string`/`token-too-long`/`token-invalid`）；`Health.tsx` 配置弹窗新增「凭据源 Token」区（密码框、已设置占位、错误提示），`showConfig` 从本机 `lx_source_config` 回填，`saveConfig` 仅发送改动键、合并写回本机并调用源 `config` 热更新；三语言新增凭据/错误文案。
- **域名到期三级预警**：`scripts/shared-infra-audit.js` 输出版本化阈值 `{notice:30, warning:14, critical:7}`，每项域名带 `alertLevel`（`expired/critical/warning/notice/ok/unknown`）与 `daysLeft`，输出 `alerts`/`alertCounts`/`hardErrors`；`--strict` 在一致性错误或 30 天预警窗命中时退出码 1（此前只判 hard error，与注释不一致）。`scripts/health-daily.js` 接入 `evaluateExpiry`，日报新增「共享基础设施预警（域名到期）」章节（仅预警窗非空时渲染），JSON 汇总新增 `sharedInfra`。
- **真实网络复核**：2026-12-23 巡检确认 `qishuiFallback` 在固定样例上为「搜索未命中同名歌手」快速失败（kw 2.1s / tx 2.5s / wy 4.5s，非超时），`nianxinMcp` wy/tx 可播、`miguOfficial` 受出口影响；`K17`/`K60` 按实测更新，不虚报修复、不调 flac 6s 预算；共享域名快照观测值保持 2026-12-23。
- **回归/测试**：`test/audit/v10-engine.js` 新增 V3b（凭据热更新脱敏/清空/非法拒绝）与 V7（30/14/7 分级 + health-daily 渲染/JSON）；App 仓 `check_source_config_contract.js` 新增 SC 凭据注入/过滤/校验用例并扩三语言凭据键检查；`npm run build` / `manifest:gen` / `golden` 重建（golden 10.5.0）。
- **文档同步**：README、CHANGELOG、ITERATION_ROADMAP、ARCHITECTURE、DEV_GUIDE、SCRIPTS、TESTING、KNOWN_ISSUES、AUDIT_MATRIX、READTHROUGH；App `docs/MUSIC_SOURCE_GUIDE.md`。

## v10.4.0 — 凭据治理与生命周期收口（2026-12-23，本地提交）

**范围**：按 2026-12-23 上游治理报告的 3 项后续治理落地：①凭据外置/默认关闭；②生命周期退役 6 源并一进一出；③共享基础设施监控。契约 **19 登记 / 19 上链 / 0 观察，默认开启 17**；产物 `lx-source.js` **540154 bytes / 10970 行**，`@version 10.4.0`；端点登记 **31 条**；HostKeeper 派生 **23 条**域名规则（裸 IP 仍 2 个）。

- **凭据外置**：`25-handlers` 移除 `HUIBQ_REQUEST_KEY`/`CXZJA_WY_TOKEN`/`YUNMGE_KW_TOKEN`/`SUYIN_QQ_KEY` 明文常量，改从 `USER_CONFIG.huibqRequestKey/cxzjaWyToken/yunmgeKwToken/suyinQQKey` 读取；缺失直调报 `CONFIG_ERROR`；`02-config` 增 4 个只读键并升 fallback 版本；`40-config-admin.publicConfig` 统一脱敏；`cxzjaWy`/`yunmgeKw` 改 `defaultEnabled:false, auth:"optional"`。
- **退役 6 源**：删除 `suyin163`/`huibq`/`juheTx`/`ikun` provider 与 handler 实现，删除 `55-probation.js` 中 `suyinQQ`/`suyinMigu`（改为 `{}`）；链位、端点、探针、HostKeeper 清单、generated/index/lx-source 全部重建为 19/19/0。
- **共享基础设施监控**：新增 `src/providers/shared-infrastructure.data.js`（`112.84.131.0/24` 关联 `qingliangTx/nianxinMcp/nanorockyWy`，`154.219.110.116/32` 关联 `xinghaiBackend/qishuiFallback`，含 4 个域名到期日）与 `scripts/shared-infra-audit.js`；`generate-manifest` 生成 `sharedInfrastructure` 并反查关联源；provider 附 `sharedInfrastructure`/`admittedAt`，健康快照与 CLI 输出告警。
- **生命周期**：`source-inventory.js` 预算改 19/19/0，`RETIRED` 扩到 14 源，新增 `ACTIVE_ALLOWLIST` 与 `PROBATION_MIN_DAYS=7`，probation 强制合法 `admittedAt` 且观察期 ≥7 天；`source-inventory --check` 通过。
- **测试/文档**：所有审计脚本与 `tools/live/run.js` 对齐新计数与凭据源；smoke 67 组；README/DEV_GUIDE/SOURCE_AUDIT/SOURCE_LIFECYCLE/SOURCE_REGISTRY/SOURCE_RETIREMENT/KNOWN_ISSUES/ARCHITECTURE/AUDIT_PLAN/STRESS_PLAN/TESTING/SCRIPTS/AUDIT_MATRIX/READTHROUGH 与 App `MUSIC_SOURCE_GUIDE.md` 同步；golden 10.4.0。


## v10.3.1 — 上游治理与巡检修复（2026-12-23，本地提交）

**范围**：按 2026-12-23《音源上游与治理深挖巡检报告》修复观测层假绿、已坏上游、明文 HTTP 与治理覆盖缺口。契约 **25 登记 / 23 上链 / 2 观察，默认开启 19**；产物 `lx-source.js` **547297 bytes / 11315 行**，`@version 10.3.1`；端点登记 **37 条**；HostKeeper 派生 **27 条**域名规则（裸 IP 仍 2 个）。

- **观测层（B1）**：
  - `scripts/source-audit.js` 用 `inspectPlayable` 替代旧 `rangeCheck`：递归跟随最多 5 跳 3xx、读取前 1024 字节，只有状态码 200/206 且音频 content-type 或音频魔数（`fLaC/ID3/MP3/WAV/MP4/OGG`）才记 `ok:true`；quick/全量/probation 三条路径均把不可播行写为 `ok:false, code:"NOT_PLAYABLE"` 并附 `playable` 明细，不再只要拿到 URL 就假绿。
  - `scripts/chain-sample.js` 输出文案改为「出链且可播」；`scripts/health-daily.js` 读侧用 `isPlayableLabel` 复核旧记录，历史假绿在日报显示为失败但不改写 `docs/chain-sample.jsonl`；链抽样失败进入「今日变化」与「需处理（启用源）」的「出链抽样失败」子表，页脚统计「需处理 X 条端点 + 出链失败 Y 条」。
  - `scripts/endpoint-registry.js` 补登记 `https://zrcdy.dpdns.org/lx/api/qs.php`（qishuiFallback 备域）、删除 `musicserver.haitangw.cc` 死备用与 `changqingVip` wy 主备两条（39→37）；Kuwo 三个端点改 https；yunmge 备注 511/517 限流。`scripts/probe.js` 的 `isRegisteredUrl` 支持去 query/子路径/同 origin 根路径匹配，消除 `c.wwwweb.top/music/url`、`api.yunmge.com/api/song_kuwo?token=` 误报，并移除 helloworld 对 `musicapi.haitangw.net` 的旧映射。
- **上游/安全（B2）**：
  - `yunmgeKw` 增加 `517/508/514 → RATE_LIMIT`、`503/530 → SERVER_ERROR`（并写 `err.code`），保留上游 msg；`test/audit/v103-sources.js` V103-4 补 517/508/514/503/530 断言。
  - `KUWO_SEARCH_API`、`KUWO_CONVERT_API`、`HELLOWORLD_KW_CONVERT_API` 及 `kuwoOfficial` 三个端点由 `http://` 升 `https://`；`wyOuterGetUrl` 返回前 `upgradeToHttps`，修掉 outer 302 落点明文。
  - `helloworldKw` 删除已停服（`APP_UPGRADE_REQUIRED`）的 haitangw `resolve-url` 备用分支及常量/导出，只保留 `https://nmobi.kuwo.cn/mobi.s`；`faultDomain` 由 `haitangw` 改 `helloworld`，Endpoint/HostKeeper 同步移除死域。
  - `changqingVip` 收口 `platforms:["kw"]`（wy 主备实测 404）：删 `CHANGQING_WY_URL_TEMPLATES`/wy 档位，`chain:{kw:6}`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`maxQualityByPlatform:null`、endpoints 仅保留 kw 模板；wy 链位与 golden 同步移除，直调 wy 返回 `PARAM_ERROR`。
  - `qingliangTxGetUrl` 主域命中 401 `LINK_EXPIRED` 后置 10min 进程内冷却，后续直接走已验证的 `api.xunhuisi.store` 备用线路；到期重新探主域；取消/`PREVIEW_FRAGMENT`/`PARAM_ERROR` 原样上抛。
  - `qishuiFallbackGetUrl` 搜索成功但同名歌手未命中时抛带 `noRetryHost=true` 的错误并终止 host 循环，不再对第二搜索域重复请求；网络/上游错误仍可切备域。
- **治理（B3 部分）**：
  - 8 个 active 源（`suyinKuwo`、`wyOuter`、`kuwoOfficial`、`suyin163`、`xinghaiBackend`、`helloworldKw`、`huibq`、`ikun`）回填真实 `reviewAt`（2026-12-17~23）与 `reviewEveryDays`（60/90 天），消除 legacy 永久豁免。
  - `src/core/12-provider-contract.js` 收紧 active 分支：缺 `reviewAt` 直接契约失败，不再 `if (h.reviewAt)` 跳过；`docs/SOURCE_LIFECYCLE.md` 将「转正后清空 reviewAt」改为保留并纳入 R83 滚动复核，预算口径改为冻结 25/23/2 与一进一出，移除“固定/一进一出”与历史扩容的自相矛盾。
  - 未在本版执行：4 个长期关闭 active 降级/退役、共享网段故障域合并、硬编码 token 外置（作为后续治理项留档；本版未删源、未改链位排序，避免影响 App 链兼容）。
- **版本/构建/测试**：`package.json`/`package-lock.json` 10.3.1；`src/core/02-config.js` 非构建兜底版本 9.13.0→10.3.1；`src/legacy.js` 启动日志版本同步；`lx-source.js` 重建；`test/fixtures/chain-golden.json` 重生成（version 10.3.1，wy 链移除 changqingVip）；`h-toggles` H18 改 kw-only/`PARAM_ERROR`；`v10-engine` V2a 改用 oiapi 两源；smoke T27 固定竞速配置消除时序抖动、T32 校验 htw 备用不再请求；`f-repo` W5 端点断言 39→37。
- **验证**：`npm test` 全绿；`verify:bundle`、`inventory`、`manifest:check`、`docs-audit` 见收口记录；`README_HEALTH.md` 由推送后定时 probe 自动刷新。


## v10.3.0 — 酷我补源：yunmgeKw 云萌阁酷我链尾候选（2026-12-23，本地提交）

**范围**：按 2026-12-23「洛雪音源」夸克包全量分析报告建议，把 `拾光音源 · 夏·立夏` 内置的 `yunmge` 酷我上游作为 KW 链尾候选接入；仅接实测有效的 128k/320k/flac。契约 **25 登记 / 23 上链 / 2 观察，默认开启 19**；产物 `lx-source.js` **551132 bytes / 11375 行**，`@version 10.3.0`；导出 27 / `__debug` 101 / 错误码 19 / 事件字段 12 / 快照键 6；core 46 模块；端点登记 **39**；HostKeeper 派生 **29** 条域名规则（裸 IP 仍 2 个列入 `rawIpEndpoints`）。

- **新增 `yunmgeKw`（kw11，链尾候选）**：`src/providers/yunmgeKw.js`（`platforms:["kw"]`、`chain:{kw:11}`、`upstreamGroup:"yunmge-kw"`、`faultDomain:"yunmge"`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`anchors:["rid","songmid","id","songId"]`、`order:25`、`reviewAt:"2026-12-23"`、`reviewEveryDays:30`）；`25-handlers` 新增 `YUNMGE_KW_API` / `YUNMGE_KW_TOKEN` / `YUNMGE_KW_LABEL` / `resolveKwSongRid` / `yunmgeKwGetUrl`：GET `https://api.yunmge.com/api/song_kuwo?token=…&name={歌名 歌手}&n=1&num=10`；**校验返回 `song_id` 与请求 rid 完全一致**（上游按 name 搜索，不能传 id 直查，防同名错歌），并校验歌名（`titleMatch`）/歌手（`artistMatch`）/时长（±5s）；不符抛 `SONG_MISMATCH`。
- **档位与限流**：只映射 `128k→128kmp3`、`320k→320kmp3`、`flac→2000kflac`；flac 只取 URL 以 `.flac` 结尾的项（同一 label 会出现重复及 `.m4a` 项，必须避开）；`flac24bit` 明确 `PARAM_ERROR`（`4000kflac/hires` 实测与 flac 同文件或返回 209,499,272B 异常魔数 `/;3!` 不映射）；上游 1 req/s 限流返回 `code:511`（或 429）统一归一 `RATE_LIMIT` 并写 `err.code`；正常链升级 HTTPS 并过 `assertDeliverableUrl`/预览片段过滤。
- **旧判否记录加注更正**：2026-10-29 文档中 `yunmge` 判否（Gitee 实体定位 + 域名不可达）不成立；2026-12-23 实测 `api.yunmge.com/api/song_kuwo` 可用，晴天 228908 / 七里香 94237 / 稻香 440613 / 海阔天空 5886682 三档均真全曲（128k 4.8-5.2MB、320k 12-13MB、flac 32.8-35.8MB `fLaC`，Range 206）。历史原文保留并在文内追加更正注记。
- **契约/测试/生成物**：`endpoint-registry` 38→39（`api.yunmge.com`）；`scripts/source-inventory.js` 预算 25/23/2；`src/providers/generated.js` / `index.generated.js` / `docs/hostkeeper-allow.generated.txt` 重生成（25 源 / active 23 / probation 2 / 默认 19 / 29 域名规则）；`test/fixtures/chain-golden.json` 重生成（kw 链尾增 `yunmgeKw`）；新增 `test/audit/v103-sources.js` V103-1~5（5/0：规格与链尾、三档选链与 HTTPS/flac 过滤/请求参数、song_id/歌名/歌手/时长拒绝、511/429 归一 `RATE_LIMIT`、档位/平台/必填/片段守卫）；同步 `y-provider-contract`、`s-source-lifecycle`、`v10-engine`、`f-repo`、`source-pipeline`、`readthrough-fixes`、`lx-source-smoke-test`、`verify-bundle`、`tools/live/run.js` 源数 23→24→25；`package-lock.json` 版本同步 10.3.0。
- **文档同步**：源仓 `README`/`ARCHITECTURE`/`DEV_GUIDE`/`ITERATION_ROADMAP`/`SOURCE_REGISTRY`/`SOURCE_LIFECYCLE`/`SOURCE_CAPABILITY`/`SOURCE_AUDIT`/`AUDIT_PLAN_v10`/`STRESS_PLAN`/`TESTING`/`AUDIT_MATRIX`/`READTHROUGH`/`KNOWN_ISSUES`/`CHANGELOG`；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` / `CUSTOM_CHANGELOG.md` / `AUDIT_PLAN.md` / `STRESS_PLAN.md` / `DOWNLOAD_DESIGN.md` 与三语 `health_source_yunmgeKw` 同步（App 运行时/配置契约零改动）；本轮为本地提交，不推送。

## v10.2.0 — 网易补源与限流修复：baimusicWy + CXZJA 514 归一（2026-12-22，本地提交）

**范围**：按墨澜音乐源 v2.4.1 分析后的建议落地：新增 `baimusicWy` 网易链尾候选、`cxzjaWy` 429/511/514 统一归一 `RATE_LIMIT`、星海 KG `_types` 专属 hash 独立实测（无收益不改代码）。契约 **24 登记 / 22 上链 / 2 观察，默认开启 18**；产物 `lx-source.js` **543098 bytes / 11223 行**，`@version 10.2.0`；导出 27 / `__debug` 101 / 错误码 19 / 事件字段 12 / 快照键 6；core 46 模块；端点登记 **38**；HostKeeper 派生 **28** 条域名规则（裸 IP 2 个列入 `rawIpEndpoints`）。

- **新增 `baimusicWy`（wy14，链尾候选）**：`src/providers/baimusicWy.js`（`platforms:["wy"]`、`chain:{wy:14}`、`upstreamGroup:"baimusic-wy"`、`faultDomain:"baimusic"`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`anchors:["songmid","id","songId","rid","hash"]`、`order:24`、`reviewAt:"2026-12-22"`）；`25-handlers` 新增 `BAIMUSIC_WY_API` / `BAIMUSIC_WY_QUALITY` / `isWyCdnDirectUrl` / `baimusicWyGetUrl`：GET `http://106.55.0.102/baimusic/musicurl.php?source=wy&musicId={id}&quality={128k|320k|flac}`，校验 `code===0`、只接受 `music.126.net` 直链并拒绝 `d1.music.126.net/dmusic/`、预览片段过滤、上游 HTTP 链升级 HTTPS；`flac24bit` 明确 `PARAM_ERROR`（实测 `flac24bit` 在 347230/1901371647/1330348068 均返回与 128k 相同的 mp3 直链，`master` 虽返 FLAC 但未验样率/位深，不映射）；明文 HTTP 裸 IP 仅作链尾候选。
- **`cxzjaWy` 限流归一**：`cxzjaWyGetUrl` 把 `body.code` 的 `429/511/514` 统一抛 `ERROR_CODES.RATE_LIMIT`（含 HTTP 200 + code 514；2026-12-22 实测 `https://api.cxzja.cn/api/wymusic` 返回 `{"code":514,"msg":"今日该接口请求次数已达上限"}`），避免落成业务失败；200 正常链不受影响。
- **星海 KG `_types` 独立实测**：以真实 `FileHash=f0315c…` / `HQFileHash=da236f…` / `SQFileHash=7c7bc1…` 分别请求 `yy.kxwa.top/lx/api/?source=kg&quality=128k|320k|flac|hires`，同档不同输入均返回相同 CDN 文件名（如 flac 同为 `7c7bc1…`、hires 同为 `63b951…`）；上游按 `mainHash` 定位歌曲后自行选择档位文件，换 `_types` 专属 hash 无收益，保持当前 `mainHash` 实现不改。
- **契约/测试/生成物**：`endpoint-registry` 37→38；`scripts/source-inventory.js` 预算 24/22/2；`src/providers/generated.js` / `index.generated.js` / `docs/hostkeeper-allow.generated.txt` 重生成（24 源 / active 22 / probation 2 / 默认 18 / 28 域名规则）；`test/fixtures/chain-golden.json` 重生成（wy 链尾增 `baimusicWy`）；新增 `test/audit/v102-sources.js` V102-1~2（2/0：规格/三档直链/HTTPS 升级/CDN 过滤/`flac24bit` 拒绝；429/511/514 归一与 200 正常）；同步 `y-provider-contract`、`s-source-lifecycle`、`v10-engine`、`z-cancel`、`health-snapshot-eta`、`f-repo`、`source-pipeline`、`r77-fixes`、`readthrough-fixes`、`lx-source-smoke-test`、`tg-truth`（`tools/live/run.js` 源数 23→24）、`verify-bundle` 计数断言；`package-lock.json` 版本同步 10.2.0。
- **文档同步**：源仓 `README`/`ARCHITECTURE`/`DEV_GUIDE`/`ITERATION_ROADMAP`/`SOURCE_REGISTRY`/`SOURCE_LIFECYCLE`/`SOURCE_CAPABILITY`/`SOURCE_AUDIT`/`AUDIT_PLAN_v10`/`STRESS_PLAN`/`TESTING`/`AUDIT_MATRIX`/`READTHROUGH`/`KNOWN_ISSUES`/`CHANGELOG`；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` / `CUSTOM_CHANGELOG.md` / `AUDIT_PLAN.md` / `STRESS_PLAN.md` / `DOWNLOAD_DESIGN.md` 与三语 `health_source_baimusicWy`（各 1063 键）同步，App 代码/配置契约零改动。
- **验证**：`npm test` **59 脚本 rc=0**；`verify:bundle` **8/0**；`api-surface` **27/101/19/12/6**；`self-check` @version=10.2.0 通过；`docs-audit` **硬失败 0**；`test:stress` **S 12/0 + T 14/0 + V 138/0 = 164/0**；`test:mutation --full --strict` **22 killed / 0 survived**（100%）；App `check_source_platform_label` 13/13 通过、App `docs-audit` 硬失败 0（三语 1063 键一致）。

## v10.1.0 — 三源扩展：落月 flac24bit + 酷狗官方直连 + 汽水原始 WAV flac（2026-12-22，本地提交）

**范围**：按既定三项方案落地 ① `luoyueTx` 增加 QQ `flac24bit`（`api.vkeys.cn` quality `14`）；② 新增酷狗官方直连源 `kugouOfficial`；③ 扩展 `qishuiFallback` 原始 WAV `flac` 分支。契约 **23 登记 / 21 上链 / 2 观察，默认开启 17**；产物 `lx-source.js` **537653 bytes / 11099 行**，`@version 10.1.0`；导出 27 / `__debug` 101 / 错误码 19 / 事件字段 12 / 快照键 6；core 46 模块；端点登记 **37**。

- **落月 tx `flac24bit`**：`LUOYUE_TX_QUALITY` 新增 `flac24bit:"14"`（实测 192kHz/24bit FLAC）；`luoyueTx` `maxQuality:"flac24bit"`、`qualitys:["128k","320k","flac","flac24bit"]`、探针四档、`reviewAt:"2026-12-22"`；tx `flac24bit` 链 `luoyueTx → nianxinMcp`。
- **酷狗官方直连 `kugouOfficial`**：新增 `src/providers/kugouOfficial.js`（`platforms:["kg"]`、`kg:2`、`maxQuality:"flac"`、`qualitys:["128k","320k","flac"]`、`faultDomain/upstreamGroup:"kugou-official"`、`order:23`）；`25-handlers` 新增纯 JS `kugouMd5Hex` 与 `kugouOfficialGetUrl`：`songsearch.kugou.com/song_search_v2` 搜索并按歌名/歌手/时长 ±5s 匹配免费候选，按档取 `FileHash/HQFileHash/SQFileHash`；`trackercdn.kugou.com/i/v2/` 用 `MD5(UPPER_HASH+"kgcloudv2")` 取直链，仅接受 `status===1`，付费/版权曲明确 `NOT_FOUND`，不跨曲凑数；kg 链改为 `nianxinMcp → kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend`（`suyinKuwo.kg 2→3`、`qishuiFallback.kg 3→4`、`xinghaiBackend.kg 4→5`）。
- **汽水原始 WAV `flac`**：`qishuiFallback` `maxQuality:"flac"`、`qualitys` 增 flac、`faultDomain:"qishui"`、探针 `flac/128k`；新增 `qishuiOriginalWavGetUrl` / `qishuiHitScore`：仅 `flac` 走原始 WAV（`beta-luna.douyin.com/luna/h5/track_v2` 校验 `track.id` 与时长 → `api-vehicle.volcengine.com/v1/video/url` 取 `data.video_list` 中 `quality=original & vtype=wav` 的 `main_url`；`video_model.video_list...main_url` 为 base64 元数据不可用），失败不回落 320k AAC；128k/320k 仍走原 `/lx/api/?source=qs` AAC 链。
- **门禁与文档**：`npm run manifest:gen` 生成 23 源 / HostKeeper 28 域名规则；`endpoint-registry` 33→37；`chain-golden.json` 重建；新增 `test/audit/v101-sources.js` 4/0；`npm test` 58 脚本；同步 README/ARCHITECTURE/DEV_GUIDE/ITERATION_ROADMAP/SOURCE_REGISTRY/SOURCE_LIFECYCLE/SOURCE_CAPABILITY/SOURCE_AUDIT/AUDIT_PLAN_v10/STRESS_PLAN/TESTING/AUDIT_MATRIX/READTHROUGH/KNOWN_ISSUES/CHANGELOG 与 App 仓 `MUSIC_SOURCE_GUIDE`/`CUSTOM_CHANGELOG`/三语 `health_source_kugouOfficial`；HostKeeper 白名单补 `beta-luna.douyin.com` 与 `api-vehicle.volcengine.com`。
- **验证**：`npm run build` 通过（537653 bytes / 11099 行）；`v101-sources` 4/0、`v10-engine` 7/0、`y-provider-contract` 16/0、`s-source-lifecycle` 14/0、`g-meta` 16/0；`npm test` 58 脚本 rc=0；`verify:bundle` 8/0；`api-surface` 27/101/19/12/6；`docs-audit` 硬失败 0；`self-check` @version=10.1.0 通过。

## v10.0.0 — 源接入引擎 v2（2026-12-21，本地提交）

**范围**：把「新增/调整一个源要改 5+ 处手写清单」收口为 Provider 清单 v2 单一真源 + 生成器派生；补齐同上游多源雪崩的故障域熔断、跨平台交付元数据统一出口与 K32 播放失败清缓存闭环。不新增源/端点/平台枚举；契约仍 **22 登记 / 20 上链 / 2 观察，默认开启 16**；产物 `lx-source.js` **514514 bytes / 10529 行**，`@version 10.0.0`；导出 27 / `__debug` 101（+12 验证钩子）/ 错误码 19 / 事件字段 12 / 快照键 6；core **46** 模块。

- **Manifest v2**：22 个 `src/providers/*.js`（含 `55-probation.js` 的 suyinQQ/suyinMigu）补 `handler`（实现函数声明）、`order`、`probe`（原 `17-health-check.buildProbeConfig` 手写配置迁移，多档源保留 `probes`）、`endpoints`（真实 API URL 模板）、`faultDomain`（共享上游域）、`suyinKuwo.deliveryPlatform="kw"`；`25-handlers.provider()` 自动挂载 `handlerName/probe/endpoints/faultDomain/deliveryPlatform`。
- **生成器派生**：新增 `scripts/generate-manifest.js`（`npm run manifest:gen/check`），输出 `src/providers/generated.js`（version=2 / order / activeIds / probationIds / summary / handlerNames / sourceToggles / probeConfig / faultDomains / endpoints / deliveryPlatform / hostkeeperRules 24 条 / rawIpEndpoints 1 条）与 `src/providers/index.generated.js`；`src/providers/index.js` 仅再导出；`35-source-switch`、`12-provider-contract`、`17-health-check.buildProbeConfig`（克隆生成探针表后仅做 suyin163 动态 ID/关闭源过滤）、`22-chain` deliveryPlatform 覆盖表均改读生成物；`25-handlers` 按清单顺序装配 handler 并在声明名不存在/函数未实现时抛错；`12-provider-contract` 校验 `handlerName` 与生成计数。`scripts/source-toggles.js`、`scripts/docs-audit.js`、`test/audit/f-repo.js`、`smoke T58` 适配新真源。
- **故障域熔断**：新增 `src/core/38-fault-domain.js`（阈值 2 个不同源 / 窗口 60s / 冷却 5min / 最多 100 域；仅 `NETWORK_ERROR/NETWORK_TIMEOUT/SERVER_ERROR/RATE_LIMIT` 计数，`NOT_FOUND` 等业务失败不计；任一源成功即清零）；`19-dispatch.recordFailure/recordSuccess` 按 `SOURCE_HANDLERS[id].faultDomain` 记账；`22-chain.computeEligibility` 开域时返回 `eligible:false, reason:"fault-domain-open", code:"SOURCE_UNREACHABLE"`。
- **跨平台交付统一**：`22-chain.finalizeDelivery(result, requestedPlatform, explicitMode)` 统一补 `crossPlatform` 与 `fallback:{mode:"source-internal"|"shared-chain", from, to}`，success/cache/fragment/expired/cross fallback 所有出口套用；新增 `actualDeliveryPlatform` / `finalizeDelivery` 调试钩子。
- **K32 播放反馈闭环**：`07-net.clearCachedUrlsBySource` 清 successCache 对应源条目；`33-cross-cache.clearCrossFallbackCachedBySource` 清跨平台缓存；`19-dispatch.recordFailure playbackOnly` 写 `recordRecentHealthSample(..., false, 0)`（只进最近窗口，不改累计账本）；`42-action-router.reportPlayback` 失败时调用两者并返回 `clearedCache/clearedCrossCache`。
- **HostKeeper 派生检查**：新增 `scripts/check-hostkeeper-allow.js`，由 `docs/hostkeeper-allow.generated.txt` 对照 `allow-default.list`；检测到 HostKeeper 缺少 `api.audius.co` / `api.vkeys.cn` / `api.xunhuisi.store` 3 条，已按跨仓约定在 HostKeeper 仓完成 v1.2.0（allow 28→31、本地提交 `d1b77cd`、未推送，包 `HostKeeper-v1.2.0.zip` 453,919 字节）；源仓复查脚本现报 24/24 域名全覆盖。
- **测试**：新增 `test/audit/v10-engine.js` V1~V6 7/0（manifest/漂移、故障域开域-恢复-业务码排除-到期、K32 清缓存/最近样本/账本不变、跨平台元数据同形、生成探针 22 vs 运行期 18、HostKeeper 清单 24 域）；`api-surface.json` 基线更新为 `__debug` 101；`chain-golden.json` 重生成（链序不变）；`npm test` 纳入 `manifest:check` 与 `v10-engine`（56 个 node 脚本 + 1 个生成器检查 = 57 步）。
- **文档同步**：`README`/`ARCHITECTURE`/`DEV_GUIDE`/`ITERATION_ROADMAP`/`SOURCE_REGISTRY`/`SOURCE_CAPABILITY`/`SOURCE_AUDIT`/`AUDIT_PLAN_v10`/`STRESS_PLAN`/`TESTING`/`AUDIT_MATRIX`/`READTHROUGH`/`KNOWN_ISSUES`/`CHANGELOG` 同步；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` 与 `docs/CUSTOM_CHANGELOG.md` 同步 v10.0.0 说明（App 代码/配置契约零改动）。
- **验证**：`npm test` 57 步 rc=0；`verify:bundle` 8/0；`api-surface` 27/101/19/12/6；`self-check` @version=10.0.0 通过；`docs-audit` 硬失败 0；`v9-gate[core]` 45s 通过；`test:stress` S 12/0 + T 14/0 + V 138/0（164/0）；`test:mutation --full --strict` 22 killed / 0 survived（100%）；等价基线全量 1440 例差异 0（digest `134d1b73acd9e896180ba25d25478012`，与 v9.15 基线一致）；HostKeeper 跨仓 v1.2.0 本地提交 `d1b77cd`（check RC=0、allow_seed 30/30、真实编译 8/8、包 453,919 字节）。

## v9.15.0 — 可信调度修复版（2026-12-21，本地提交）

**范围**：按上一轮架构深度评估的下一步执行 v9.15.0「可信调度修复」，不新增源/端点/平台枚举；解决 active 源中唯一 `verified:true` 的 `suyinKuwo` 在冷启动被固定加分并抢先结算（它是 `anchors:[]` 的跨平台歌名搜索兜底，存在同名/错版本优先风险），同时给健康分补时间衰减。契约仍 **22 登记 / 20 上链 / 2 观察，默认开启 16**；产物 `lx-source.js` **488236 bytes / 9600 行**，`@version 9.15.0`；导出 27 / `__debug` 89 / 错误码 19 / 事件字段 12 / 快照键 6 不变；core 45 模块。

- **匹配模式单一派生**：`25-handlers.provider()` 计算 `anchors` 后派生运行时字段 `matchMode = spec.matchMode || (anchors.length===0 ? "search" : "id")`；`12-provider-contract.validateProviderContracts()` 校验 `matchMode` 仅 `id`/`search` 且 `anchors.length===0` 必须为 `search`。当前搜索匹配源：`suyinKuwo`、`qishuiFallback`、`kuwoOfficial`。
- **移除静态 verified 偏置**：`17-health-score.chainSortMetric()` 删除 `verifiedBoost`（原 +0.15）；`20-race-first.raceFirst()` 删除 verified 立即结算，改为按 `matchMode`：ID 匹配源成功立即 `settle`；搜索匹配源成功只写 `candidate`，若 `matchWaitMs>0` 且仍有 ID 匹配源 `pending`/未启动则等 `raceMatchWaitMs`，无剩余 ID 源时立即结算候选；ID 源全部失败且无剩余主源且已有候选时立即结算候选。冷启动排序恢复与 `buildSourceChain` 一致（kw: suyinKuwo(S) > xinghaiBackend > helloworldKw > kuwoOfficial(S) > changqingVip > kuwoStream > qishuiFallback(S)；wy: nianxinMcp > wyOuter > suyinKuwo(S) > xinghaiBackend > ...；mg: miguOfficial > suyinKuwo(S) > qishuiFallback(S) 等）。
- **搜索源 identityStrict**：`suyinKuwo`/`qishuiFallback`/`kuwoOfficial` 的 `identityStrict` 设为 true（note 同步）——搜索匹配源无身份标签片段不再兜底；`15-verify.checkDeliveryIdentity()` 只对 `realDur >= fragmentFallbackMinSec`（默认 30s，可配 0）的无标签片段提前判 `SONG_MISMATCH`，短于下限仍交给时长判据返回 `PREVIEW_FRAGMENT`，保留既有短片段错误码与观测口径。同时 `originalDurationSec()` 将 >24h（如 1e9ms 换算成 11 天）的异常原曲时长视为不可判定，避免任何正常音频被误判为片段。
- **健康分时间衰减**：`17-health-score` 新增进程内最近样本窗口（每源、每源×档最多 20 条，`RECENT_HALF_LIFE_MS=6h`；`recordRecentHealthSample`/`resetRecentHealthStats`/`getRecentHealthMetrics`），`computeHealthScore`/`computeQualityHealthScore` 有最近窗口时按指数时间衰减加权成功率与均时，无最近样本回退累计/探测口径；`19-dispatch` 的成功（非 playback）/失败(非 playbackOnly) 路径记入窗口，`18-health-persist.restoreHealthState()` 恢复每源时清空窗口防旧进程样本污染；`sortChainByHealth` 冷启动/无样本保持链序，源恢复后 6h 量级可回升。
- **测试与夹具**：`quality-chain-sort` 新增 Q8（五平台冷启动稳定序）、Q9（24h 后健康分回升）、Q10（搜索源 `matchMode`/`identityStrict` 断言）→ 10/0；`z-cancel` Z6/Z6b/Z6c（搜索源 0ms 先成等待 ID 源 25ms 胜出；仅搜索源候选不空等 300ms 窗口）→ 13/0；`lx-source-smoke-test` T11/T11b/T21/T24/T61b/T61c/T61d 等按新调度语义更新（T61b/c 片段兜底改用非搜索源 `helloworldKw`，新增 T61d 搜索源 `suyinKuwo` 40s 无标签片段拒 `SONG_MISMATCH`）；`e-extra` S3/S6/W1/INV5、`b-logic` C8b、`d-func` I4b/I5、`nianxin-preview-floor` P8/P10、`stress-round3` T5、`stress-test` S9 等把片段兜底夹具由 `suyinKuwo` 切到非搜索源 `helloworldKw` 或补匹配标签（V39a 用带 TITLE 的 FLAC）以保留原验真判据覆盖；`chain-golden.json` 重生成（链序不变）。
- **文档同步**：`README`/`ARCHITECTURE`/`DEV_GUIDE`/`ITERATION_ROADMAP`/`SOURCE_REGISTRY`/`SOURCE_CAPABILITY`/`SOURCE_AUDIT`/`AUDIT_PLAN_v10`/`STRESS_PLAN`/`TESTING`/`AUDIT_MATRIX`/`READTHROUGH`/`CHANGELOG` 同步；App 仓 `docs/MUSIC_SOURCE_GUIDE.md` 与 `docs/CUSTOM_CHANGELOG.md` 同步 v9.15.0 说明（App 代码/配置契约零改动）。
- **验证**：`npm run build` 488236 bytes / 9600 行；`npm test` 55 脚本全绿；`verify-bundle` 8/0；`api-surface` 27/89/19/12/6；`self-check` 通过（@version=9.15.0）；`docs-audit` 硬失败 0；`v9-gate[core]` 通过；`test:stress` S 12/0 + T 14/0 + V 138/0（164/0）；`test:mutation --full --strict` **22 killed / 0 survived**；`equiv-baseline.json` 全量重录 1440 例（`version=9.15.0`、`sourceHandlers=22`，digest `134d1b73acd9e896180ba25d25478012`）+ `--fast --sample 5` 120 例差异 0；产物 sha256 前缀 `56b4abc813fcbe74b66a562e5f458c193a32e68b72a519b89256488865230f09`（manifest 待推送后 CI `sign-release` 重签回写）。

## v9.14.0 — 洛雪音源包反混淆补查版（2026-12-20，本地提交）

**范围**：用户质疑上一轮洛雪音源包「只分析出两条线路、是否没做反编译」后，对夸克分享包 32 js + 1 zip（去重 29 份唯一脚本）全部用 `webcrack` 反混淆（`work/2026-12-20-quark-sources/deobfuscated_all/`），并对混淆/虚拟化脚本用 Node VM 拦截 `lx.request` 抓隐藏接口；确认上一轮确实漏掉三条仍存活且可播的独立网易云线路，本版全部作为 active 源接入 wy 链尾（不新增平台枚举/导出面）。契约 **22 登记 / 20 上链 / 2 观察，默认开启 16**；产物 `lx-source.js` **483823 bytes / 9524 行**，`@version 9.14.0`。

- **新增 `cxzjaWy`（wy11）**：`https://api.cxzja.cn/api/wymusic?token=…&mode=json&rid={wyid}&br={standard|exhigh|lossless}`；2026-12-20 实测 128k 5.2MB mp3 / 320k 13MB mp3 / flac 32.5MB FLAC 44.1kHz/16bit（206 出 `iot*.music.126.net`）；必须传 `rid`（传 `id` 报错），`hires` 与 lossless 同为 flac16 故不映射 flac24bit；`maxQuality=flac`。
- **新增 `bileizhenWy`（wy12）**：`https://api.bileizhen.top/api/netease?id={wyid}&level={standard|exhigh|lossless|hires}` GET 直接 206 音频流；128k/320k mp3、lossless flac 44.1k/16；`hires` 部分歌曲为真 24bit（《起风了》88.2kHz/24bit、1901371647 48kHz/24bit），部分回退 flac16，`maxQuality=flac24bit` 交交付验真按实判档；VIP 歌 404。
- **新增 `nanorockyWy`（wy13）**：`https://metingapi.nanorocky.top/?server=netease&type=url&id={wyid}&br={128|320|999000}` 直接 206 音频流；`br=999000` 实测 192kHz/24bit FLAC（《海阔天空》181.8MB、《起风了》213.6MB，STREAMINFO 24bit），flac/flac24bit 均映射 999000；tx 通道 503 不接。
- **其余反混淆候选结论**：`molan.guoyue2010.cn/qmc.php` 返回 `.mgg/.mflac` 加密链不可直接播；`106.55.0.102/baimusic/musicurl.php` 裸 IP HTTP、wy 仅 128k/flac 且同 host tx/kw/kg 返失效 liuyunidc 链，不接；`api.canxiang.cn` / `api.xinghai.com` 503、`api.xinghai-backend.cn` NXDOMAIN、`zrcdy.dpdns.org` 410、`api.bugpk.com` 仅网易官方 outer 128k、`q35am7h` 403、`animemusic.bzxhkj.com` 超时、`flower/grass.tempmusics.tk` DNS 死、`88.lxmusic.xn--fiqs8s` 502、`haitangw qt.haitangw.net`/`musicserver.haitangw.cc` 凭据拒绝、Hei Music 字符串表与 Fish 端点均为已有/已测候选。
- **契约/测试/文档**：新增 3 个 `src/providers/*.js` 与 handler/常量；`SOURCE_TOGGLES` +3 默认 true；`PROVIDER_CONTRACT`、`source-inventory` 预算、`verify-bundle`、`y-provider-contract`、`s-source-lifecycle`、`anchors-contract`、`source-pipeline`、`z-cancel`、`health-snapshot-eta`、`f-repo`、`r77-fixes`、`readthrough-fixes`、`lx-source-smoke-test`（T25 夹具+T42+T48）、`endpoint-registry`（+3 param 端点，30→33）、`chain-golden.json` 同步；README/ARCHITECTURE/DEV_GUIDE/ITERATION_ROADMAP/SOURCE_REGISTRY/SOURCE_CAPABILITY/SOURCE_AUDIT/SOURCE_LIFECYCLE/SCRIPTS/README_HEALTH/AUDIT_PLAN_v10/STRESS_PLAN/CHANGELOG 同步；HostKeeper 放行清单追加 3 个新域（HostKeeper v1.1.9，allow 25→28，已本地提交未推送）。
- **验证**：`npm run build` 483823 bytes / 9524 行；`npm test` 55 脚本全绿；`verify-bundle` 8/0；`api-surface` 一致（27/89/19/12/6）；`self-check` 通过（@version=9.14.0）；`v9-gate[core]` 通过；`docs-audit` 硬失败 0；`test:stress` 全绿（S 12/0 + T 14/0 + V 138/0，合计 164/0）；`test:mutation --strict` **22 killed / 0 survived / 0 skipped（100%）**；`equiv-baseline.json` 全量重录 1440 例（`version=9.14.0`、`sourceHandlers=22`、digest 仍为 `2f58165d2e773b0dbe154de2f8c9f82b`、elapsedMs 795341），重建后 `--fast --sample 5` 抽样 120 例差异 0。

## v9.13.0 — 洛雪音源包接入版（2026-12-20，本地提交）

**范围**：评估用户提供的夸克分享「洛雪音源」包（`https://pan.quark.cn/s/64ebaa489986`，32 个 js + 1 个 zip，去重后 29 份唯一脚本）并真实验证各上游后，把两条仍存活且确有增量的线路扩进在册源（**不新增登记源**，契约仍 **19 登记 / 17 上链 / 2 观察，默认开启 13**）。产物 `lx-source.js` **473772 bytes / 9292 行**，`@version 9.13.0`。

- **星海后端（`xinghaiBackend`）扩 wy/kg**：同一 `yy.kxwa.top/lx/api/`，平台声明 `kw/wy/kg`，链位次 `kw2 / wy7 / kg4`；`maxQuality=flac24bit`，`maxQualityByPlatform={"kw":"flac"}`。2026-12-20 实测：wy 128k=5.2MB mp3 / 320k=13.0MB mp3 / flac=32.5MB FLAC 44.1k/16 / `flac24bit→master` 返回 181.7MB 192kHz/24bit FLAC；kg 128k=5.2MB mp3 / 320k=13.3MB mp3 / flac=32.9MB FLAC 44.1k/16 / `flac24bit→hires` 返回 33.8MB 44.1kHz/24bit FLAC（kg 以 `mainHash` 定位）；tx 返回 403 不接；高并发 `code 429` 归一 `RATE_LIMIT`（显式 `err.code`，避免落成普通无版权失败）。id 选择按平台区分：kg 用 hash/mainHash，wy 只用网易 id 字段（不误把 kg hash 当 wy songmid），kw 保持原多字段兜底。
- **长青海棠（`changqingVip`，原名长青kw）扩 wy**：平台声明 `kw/wy`，链位次 `kw6 / wy10`，`maxQuality=flac24bit`、`maxQualityByPlatform={"kw":"flac"}`；wy 走 `/music/wy_song_kw.php?type=json&id=&level=`（主 `musicapi.haitangw.net`、备 `music.haitangw.cc`，仅网络错误/超时/5xx 切换），档位映射 `standard/exhigh/lossless/sky`（`flac24bit→sky`，实测 96kHz/24bit FLAC；`hires` 是伪 hi-res 不映射；sky 返回 107MB），返回 JSON `data.url` 直出 163 CDN；kw 继续走原 302 模板（standard/higher/lossless）。provider 名称/上游族同步改为 `长青海棠` / `changqing-haitang`，复核日 2026-12-20。
- **夸克包其余候选结论**：HYW（103.79.184.97 502 / 23.254.145.153 503）、`a.aa.cab`、`88.lxmusic.xn--fiqs8s`、`api.chksz.top`、`tang.api.s01s.cn`、`www.cunyuapi.top`、`api.cenguigui.cn`、`ncm.kangqiovo.com`、`metings.qjqq.cn`、`ffapi.cn`、`api.s0o1.com`、`api.yutangxiaowu.cn`、`api.nki.pw`、`music.nxinxz.com`、`mcp.nianxinxz.com/kgqq/kg.php`、`api.vsaa.cn`、`api.317ak.cn`、`api.yaohud.cn`、`yunmge`（**2026-12-23 加注更正：实测 `api.yunmge.com/api/song_kuwo` 可用，已接入为 `yunmgeKw` v10.3.0，本条历史结论不成立**）、`apione.apibyte.cn`、`ws.suol.cc`、`api.ygking.cn`、`api.liuyunidc.cn`、`ynx.de5.net`、`111.170.163.118:3037`、`api-v2.yuafeng.cn`（试听片段）、海棠 `musicserver.haitangw.cc/v1/music/resolve-url`（需票据，`AUTH_CREDENTIALS_REJECTED`）等均不可用或已在新源中；`cyapi.top`（第三方共享 key、全档同链、限额不明）、`101.200.224.166` 咪咕（raw IP 私有 key、仅到 flac）、`api.nki.pw` 等不纳入。多数脚本为已知源打包/二改（HYW/星海/聚合/轻量等）。
- **回归与门禁**：新增 `h-toggles` H15~H19（星海 wy master / kg mainHash+hires / 429→RATE_LIMIT、长青海棠 wy sky / 主备切换）；更新 `lx-source-smoke-test` T25（wy 已有真 flac 源后，mock 让高质源业务失败验证 128k 降档）、`quality-policy-v2` QP9/QP12（唯一高质档从 kg/flac24bit 改为 kw/flac24bit 仅 kuwoStream）；`chain-golden.json` 重生成（wy/kg 链序变化）；`endpoint-registry` +2 条 changqing wy 端点（28→30，W5 同步）；README/ARCHITECTURE/DEV_GUIDE/ITERATION_ROADMAP/SOURCE_REGISTRY/SOURCE_CAPABILITY/STRESS_PLAN/AUDIT_PLAN_v10/CHANGELOG/AUDIT_MATRIX/READTHROUGH 同步；App 仓三语言 `health_source_changqingVip` 文案与 `MUSIC_SOURCE_GUIDE.md`/`CUSTOM_CHANGELOG.md` 同步。
- **验证**：`npm run build` 473772 bytes / 9292 行；`npm test` 55 脚本全绿；`verify-bundle` 8/0；`api-surface` 一致（27/89/19/12/6）；`self-check` 通过（@version=9.13.0）；`g-meta`；`f-repo`；`docs-audit` 硬失败 0；`test:stress`；`test:mutation` 22 killed / 0 survived / 0 skipped；`scripts/lib/source-host.js` 真实宿主补齐回传最终 `url`（修复 changqingVip 等 302 模板源在真实宿主脚本里误报「未跟随到音频直链」，顺带让真实巡检与 App 语义一致）。产物 sha256 前缀 `443ef5a3`（manifest 待推送后 CI `sign-release` 重签回写）；行为等价基线 `equiv-baseline.json` 全量 1440 例按 v9.13.0 新链重录（digest `2f58165d2e773b0dbe154de2f8c9f82b`，反映 wy/kg flac24bit 新增源后的预期变化）。

## v9.12.0 — 架构收口版（2026-12-19，本地提交）

**范围**：按架构评估建议完成 6 项收口：消除 `dep()` 隐式依赖、抽离 25-handlers 取链适配器、legacy 恢复纯装配入口、兼容 re-export 标注冻结、配置键冻结、文档/版本/门禁同步。产物 `lx-source.js` **468792 bytes / 9223 行**，`@version 9.12.0`，契约仍 **19 登记 / 17 上链 / 2 观察，默认开启 13**。

- **依赖显式化**：`dep()` 由 354 次/74 名收敛到 **4 处/2 名**（`19-dispatch.js` 的 `admit`×3、`computeEligibility`×1，保留 19↔22 最小环）；`legacy.js` 的 `bindDep` 由 111 条降至 2 条。`13/14/15/16/17-check/17-score/17-snapshot/18/21/22/23/24/25/27/28/29/30/31` 等改为直接 import canonical 模块，`14/15/17/24/30/31` 清除无用 `06-binding` require。
- **运行态/常量/注册表单一持有**：新增 `26-handler-registry.js`（`SOURCE_HANDLERS` 空注册表，25 末尾 `Object.assign` 填充，34 依赖叶子无环）、`36-runtime-state.js`（探测态/半开试探/片段与交付旁路/限速窗口/冷启暖机/`boundedMapSet`/`MEMORY_MAP_MAX` 等唯一持有）、`37-health-constants.js`（`HEALTH_*` 叶子常量，打断 18→28→22 环）。
- **legacy 纯装配入口**：`sourceConfig` 组装抽到 `41-source-config.js`（`sourceConfig`/`buildSourceConfig`/`actionsForPlatform`，保持 10-vendors 单例引用），14-action 请求分发整体抽到 `42-action-router.js`（`handleRequest`）；`legacy.js` 1214→**229 行**，只保留导入、契约初始化、`sourceConfig`/router 注册、`send/logInfo/startHealthCheck`、`module.exports` 与 `__debug`；公共导出仍 27 项、`__debug` 仍 89 项、错误码 19/事件字段 12/快照键 6 不变。
- **25-handlers 取链适配器**：新增 `assertProviderPlatform`/`previewFragmentError`/`resolveTxSongMid`/`suyinPlatformProvider` 公共助手，统一 10 处平台守卫、3 处试听片段错误字段、2 处 tx mid 解析、3 处 suyin 平台包装；25-handlers 958→**912 行**，错误码与错误文案保持逐字一致。
- **兼容 re-export 冻结**：`08-media`/`09-match`/`13-chain-helpers`/`16-chain-misc`/`17-health-check`/`19-dispatch`/`22-chain`/`25-handlers`/`27-sources-admin`/`28-health-export`/`29-search` 的再导出块标注 `[compat-reexport-frozen]`，内部引用全部直连 canonical 模块，后续不再新增 re-export。
- **配置键冻结**：`ALLOWED_KEYS`（40 数字）/`ALLOWED_BOOL_KEYS`（9 布尔）/`ALLOWED_ARRAY_KEYS`（`probeSongPool`）/`ZERO_ALLOWED_KEYS`（3）/`PARAM_LIMITS`（40）集合只减不增，`test/audit/g-meta.js` M6 固化快照防扩张；秘密键与只读键边界写入注释。
- **门禁锚点同步**：`self-check` 兼容 esbuild `var sourceConfig` 与 `41-source-config` 的 `BASE_ACTIONS` 窗口；`g-meta` M13 跟到 `42-action-router`；`health-probe-batch2` B7 改为校验 router 调 `runHealthCheck(false)` + 17-health-check 内部 `applyProbeResult`；`readthrough-fixes` RF22 改校验 13 直接 import；`api-surface.json` 重建。
- **文档与版本**：`package.json`/`package-lock`/`chain-golden.json`/`00-header`/`mixedProviders`/`02-config` 升 9.12.0；README/ARCHITECTURE/DEV_GUIDE/ITERATION_ROADMAP/CHANGELOG/AUDIT_MATRIX/READTHROUGH/V9_MODULE_MAP/SCRIPTS/TESTING 同步；App 仓 `MUSIC_SOURCE_GUIDE.md`/`CUSTOM_CHANGELOG.md` 同步 v9.12.0 说明（App 代码/配置契约零改动）。
- **验证**：`npm run build` 468792 bytes / 9223 行；`npm test` 55 脚本全绿（`NPMTEST_RC=0`）；`verify-bundle` 8 passed / 0 failed；`api-surface` 一致（27/89/19/12/6）；`layer-check` 45 模块无环/无反向引用/无同名定义；`self-check` 通过（@version=9.12.0）；`g-meta` 16/0；`f-repo` 57/0；`docs-audit` 硬失败 0（225 文件 / 73798 行）；`npm run test:stress` 全绿（V 组 138/0）；`npm run test:mutation` 22 killed / 0 survived / 0 skipped（killed 100%）。产物 sha256 前缀 `3d9622ab`（manifest 现仍为上一版 `468938/31319d6f`，按既定流程待推送后 CI `sign-release` 重签回写）。

## v9.11.0 — 框架续作版（2026-12-19，本地提交）

**范围**：在 v9.10.0 架构收口基础上补齐用户确认继续做的三项：源发现/复活流水线、源×档位统计驱动排序、legacy 配置热更新抽离，并同步版本/文档/门禁。产物 `lx-source.js` **468938 bytes / 9212 行**，`@version 9.11.0`，契约仍 **19 登记 / 17 上链 / 2 观察，默认开启 13**。

- **源发现/复活流水线**：新增 `scripts/source-pipeline.js`（require 时不加载产物、不启动定时器、无网络）。以 `src/providers/*` manifest 为唯一真源输出五类队列：`resurrect`（active 且默认关闭 4 个：huibq/ikun/juheTx/suyin163）、`promote`（probation 2 个：suyinQQ/suyinMigu）、`maintain`（active 且默认开启 13 个）、`discover`（可选 `--ecosystem <file>` 合并 `ecosystem-scan --json` 的 `newCandidates`，过滤已映射/已接入/重复）、`rejected`（decided/已映射/上游失效留档）。复核窗口按 `reviewAt + reviewEveryDays` 计算 `scheduled`/`due`（含逾期天数）/`unscheduled`，due 优先排序；支持 `--json`、`--now YYYY-MM-DD` 确定性输出与人读报告。`PDONE_TO_LOCAL` 从 `ecosystem-scan.js` 抽到 `scripts/lib/pdone-map.js` 单一映射，ecosystem-scan 导出面不变。回归 `test/audit/source-pipeline.js`（P1~P7：计数/分类/窗口/discover 去重与 rejected 归因/纯函数不改输入/CLI JSON/非法参数）。
- **源×档位统计驱动排序**：`17-health-score.js` 新增 `computeQualityHealthScore(sourceId, quality)` 与 `QUALITY_STAT_MIN_SAMPLES=2`——读 breaker `byQuality[quality]`，有效样本剔除 `businessFail`，样本不足返 `{applied:false,score:null}`；样本充足按与源级健康分相同的收缩先验（`HEALTH_PRIOR_K=4`）与时间/连续失败惩罚算分。`13-chain-helpers.js` 的 `sortChainByHealth(chain, quality)`：未传 quality 或档位未 applied 时完全保持旧口径；applied 时 `score = 源级分*0.5 + 档位分*0.5 + verified*0.15`，均时用档位均时（无成功样本回退源级均时），同分最终按输入序稳定排序。`22-chain.js` 取链主路径显式传 `selectedQuality`；`__debug` 暴露 `sortChainByHealth`/`computeQualityHealthScore` 便于测试。回归 `test/audit/quality-chain-sort.js`（Q1~Q7：无样本旧序/档位反超/业务失败剔除/0.5 混合复算/avgTime 回退/样本边界/集成不脱节）。
- **legacy 进一步消化**：新增 `src/core/40-config-admin.js`（119 行），迁出 `ALLOWED_KEYS`/`ALLOWED_BOOL_KEYS`/`ZERO_ALLOWED_KEYS`/`PARAM_LIMITS`/`ALLOWED_ARRAY_KEYS` 与 `publicConfig(userConfig)`/`applyConfigUpdate(info, userConfig)`；legacy 的 `config` action 只保留日志、`config_change` 事件、breaker 失败计数重置、成功缓存清理和返回值编排，legacy.js 1320→1214 行，core 40 模块，装配清单与 V9_MODULE_MAP 同步；`17-health-check.js` 再导出 `computeQualityHealthScore`。
- **文档与门禁**：README/ARCHITECTURE/ITERATION_ROADMAP/DEV_GUIDE/CHANGELOG/TESTING/SCRIPTS/AUDIT_MATRIX/READTHROUGH/V9_MODULE_MAP 同步；`package.json`/`package-lock` 升 9.11.0，`test/fixtures/chain-golden.json` 版本同步，`aa-p3-persist` 的“未来版本”夹具改为按当前版本动态 +1 次版本（不再硬编码）；`npm test` 脚本 53→55，TESTING 入口 57→59；新测试登记 SCRIPTS 并进入 V9_MODULE_MAP；App 仓 `MUSIC_SOURCE_GUIDE.md`/`CUSTOM_CHANGELOG.md` 同步 v9.11.0 说明（App 代码/配置契约零改动）。
- **验证**：`npm run build`（468938 bytes / 9212 行）、`npm test`（55 脚本全绿）、`stress-round4` 138/0、`mutation --strict --fast --only=MU2` killed、`mutation --strict --fast --only=MU10` killed（配置校验迁移后 MU10 锚点同步改指 `src/core/40-config-admin.js`；另修复 `aa-p3-persist` 未来版本夹具随 v9.11.0 过期的问题，改为动态推算）、`verify-bundle` 8/0、`layer-check` 40 模块无环、`schema-parity`、`cross-repo-version` 9.11.0、`g-meta`/`f-repo`/`y-provider-contract`/`anchors-contract`/`r77-fixes`/`verdict-consolidation`/`docs-audit` 硬失败 0。

## v9.10.0 — 架构收口版（2026-12-19，本地提交）

**范围**：按用户「按你的建议做一下」落地 4 项框架优化：①修复/收口 K30；②供应商元数据单一真源；③按职责拆大模块并消化 legacy（导出面零变化）；④修正 `ARCHITECTURE.md` 头部版本漂移并同步全量文档/门禁。产物 `lx-source.js` **467276 bytes / 9159 行**，`@version 9.10.0`，契约仍 **19 登记 / 17 上链 / 2 观察、默认开启 13**。

- **供应商元数据单一真源**：`src/providers/*`（17 active 文件 + `55-probation.js`）成为完整权威清单，补齐 `defaultEnabled`/`anchors`/`batch`/`verified`/`minQuality`/`maxQualityByPlatform`/`identityStrict`/`note`；`src/core/25-handlers.js` 的 `provider(id, fn)` 只登记实现函数并从清单读取元数据（缺失规格直接抛错，不再静默回退默认值）；`validateProviderContracts` 反向核对清单数量/ID/`SOURCE_TOGGLES` 默认值；`y-provider-contract` Y16 扩为逐字段交叉断言（含 `defaultEnabled`）；`verify-bundle` B4 保持 19 源逐源一致；运行时 19 个 handler 元数据与重构前逐字段相等（脚本比对 0 diff）。
- **按职责拆分（纯搬移，父模块再导出）**：`08-media.js` → `08-media-parse.js`（417 行纯字节解析器：MPEG/FLAC/ID3/MP4/OGG/WAV）；`17-health-check.js` → `17-health-score.js`（120 行健康分/源统计/只读视图）+ `17-health-snapshot.js`（187 行快照装配）；`19-dispatch.js` → `20-race-first.js`（117 行并发竞速）；`22-chain.js` → `23-chain-state.js`（178 行熔断/摘除/短路状态机）；`legacy.js` 消化 `suyin163GetUrl` → `32-suyin163.js`（29 行）。core 模块 33→39，`legacy.js` 1332→1320 行，`22-chain` 993→854 行、`19-dispatch` 746→642 行、`17-health-check` 966→711 行、`08-media` 687→327 行。
- **K30 收口**：v9.1.6 B 方案已实现 `buildSourceChain` 按 `anchors` 剔源；本轮在 `test/audit/anchors-contract.js` 补「无 id 歌曲的 5 平台链不得含锚点不可达源、且按歌名搜索源仍可进链」回归（5/5 通过），`docs/KNOWN_ISSUES.md` K30 标 FIXED 并给出证据。
- **文档与门禁**：`docs/ARCHITECTURE.md` 头部由「7100 行 / 364735 bytes / v9.1.2」修正为实测「9159 行 / 467276 bytes / v9.10.0」，补 v9.10.0 模块边界说明；`docs-audit` 规则 14 的 verified 源数改从 `src/providers/*` 读取；新增 6 个 core 文件登记进 `AUDIT_MATRIX`/`READTHROUGH`；App 仓 `docs/MUSIC_SOURCE_GUIDE.md`、`docs/CUSTOM_CHANGELOG.md` 同步版本（App 代码/配置契约零改动）。
- **验证**：`verify-bundle` 8/0、`layer-check` 39 模块无环、`y-provider-contract` 16/0、`anchors-contract` 5/5 平台 K30 回归通过、`r77-fixes` 27/0、`npm test` 全绿、`stress-round4` 全绿、`mutation` MU2 严格通过、`docs-audit` 硬失败 0。


## v9.9.1 — 念心 12 秒试听闸门加固版（2026-12-18，本地提交）

**范围**：用户报「念心音源有时候只给 12 秒试听」，按要求真实复现、定位到**不是单一源故障，而是交付前真实性闸门的三条缺口 + 全档片段兜底没有时长下限**并修复（用户确认「要设」）；产物 `lx-source.js` 462685 bytes / 8919 行，契约不变（19 登记 / 17 上链 / 2 观察，默认开启 13）。

- **真实取证（云端直连上游，非推测）**：念心 kg 通道把 kg hash 映射到酷我 CDN，同一首歌间歇返回两种链接——`.../resource/...` 整曲（《海阔天空》324.9s / 320kbps / 12,995,598B）与 `.../lx/re...` 试听（**12.040545s / 48kbps / 76,766B**，且几十秒内即 404）。5 首 kg 样本 × 3 档共 15 次：整曲 6 次、12s 片段 3 次、`location: None` 失败 6 次；wy 通道四档全部整曲（含 jymaster 96k/24bit）。
- **缺口 1（P0）：原曲时长缺失时判据整条跳过**。`songInfo` 只有 name/singer（App 类型 `interval: string | null`，检索期也可能没有 `durationHint`）时 `originalDurationSec` 返回 0，比例判据 `realDur && origDur && ...` 短路；本地 12s 片段夹具实测旧产物返回 `{ok:true}`，App 不打「试听」标 → 用户只听到 12 秒且以为拦截失效。修法：新增 **`verifyMinPlausibleSec`（默认 45s）整曲可信下限**——无原曲时长对照时，交付短于该值直接判 `PREVIEW_FRAGMENT`（medium 证据）。
- **缺口 2（P0）：探针 3s 超时即「拿不准就放行」**。慢节点/5xx/断连时 `probe.ok===null` 直接放过片段。修法：新增 **`verifyRetryTimeoutMs`（默认 8000ms）**，首探无结论时按更长超时重试一次；仍无结论才放行，且放行结果带 **`unverified: true`**。
- **缺口 3（P1）：未验真的 URL 会进 6h 成功缓存**。放行后的片段被缓存复用，形成「一次超时、半天 12 秒」。修法：`setDeliveryMeta` 回传 `unverified`，链层 `delMeta.unverified` 时**跳过 `setCachedUrl`**（日志「交付未验真（探针无结论），跳过成功缓存」）。
- **缺口 4（用户确认「要设」）：B 方案全档片段兜底没有时长下限**。原逻辑：所有源都只给片段时「有片段总比没有强」，按 B 方案交付并标「试听版」——但上游偶尔只给 12s（甚至 <12s）的片段，等于把 12 秒垃圾当兜底结果交付。修法：新增 **`fragmentFallbackMinSec`（默认 30s，0=关闭）**；验真判 `PREVIEW_FRAGMENT` 时把实测片段时长（`realDurationSec`）经 `fragmentDurationSec` 写入 `fragmentUrlMap` 条目的 `dur`（`19-dispatch.js` 的 `applyAdmission`），B 方案读取时 `typeof f.dur === 'number' && f.dur < minFragSec` → 跳过并 `logWarn`「片段短于兜底下限 30s（N 条）→ 不按试听版交付，按失败返回」；**全部候选都过短 → 整体返回 `PREVIEW_FRAGMENT` 失败**。时长未知（`dur:null`，如 handler 侧试听标记 / 字节保底）**不设限，保持旧行为**；`fragmentFallbackMinSec` 为 source-only 键（不进 App 面板），已登记 `ALLOWED_KEYS`/`ZERO_ALLOWED_KEYS`/`PARAM_LIMITS`（0~600），数字键 37→40（App 暴露 32 + source-only 8）。
- **不误杀**：无 interval 的 200s 整曲照常交付（P3 / V40b 对照）；有 interval 的比例判据、过长护栏、身份判据全部保持原语义。
- **回归**：新增 `test/audit/nianxin-preview-floor.js`（17 条，合成 MP3 帧 + 本地 Range 服务，零外网）——12s+interval 判片段 / 12s 无时长走 45s 下限（medium）/ 200s 整曲放行 / 首探超时重试后照拦 / 两次无结论放行必须带 `unverified` / 产物 5 条静态锚点（含 `fragmentFallbackMinSec` 默认 30、`f.dur < minFragSec` 过滤、`fragmentDurationSec` 回传）/ P7~P11 真链路：12s 全档片段必须失败 `PREVIEW_FRAGMENT`、35s 仍标「试听版」交付、无原曲时长 12s 也不交付、`fragmentFallbackMinSec:0` 回旧行为、时长未知的试听标记不受下限影响；`test/stress-round4.js` 新增 **V40a~V40e**（V 组 133→138）；既有审计里「期望按试听版交付」的片段夹具（`b-logic` C8b / `d-func` I5·I4b / `e-extra` S6·W1 / `stress-test` S9 / `stress-round3` T5 / smoke T61b）由 5.3s 改为 40s 以适配新默认下限。红绿：把 `verifyMinPlausibleSec` 分支与重试删掉后对应断言红。
- **门禁**：`npm test` 51→52 脚本全绿；`chain-golden.json` 升 9.9.1；`g-meta` 16/0（M7/M8/M9 同步登记）；`docs-audit` 见下；App 仓 `check_source_config_contract.js` 同步（40 数字键 / 8 source-only）。
- **裁决层收口（2026-12-19，零行为变更）**：把散落在其它模块的纯策略统一归口 `05-verdict`，减少「两处各判一次」的漂移面：①`codeRank`/`EVIDENCE_ORDER`/`strongestEvidence`、`classifyQualityFailureCode`/`qualityCeilingReasonForCodes`/`QUALITY_CEILING_TTL_BY_REASON`（原 09-match）；②`adjudicateAttempts`（原 `admit` 内联代表码仲裁：`CODE_RANK` 取最高 + 最强证据）、`admissionLedger`（原 22-chain，含 LINK_EXPIRED/NOT_FOUND 配置覆盖与非 strong 60s 封顶）、`allFailCacheTtl`（全失败短缓存收口，`allFailShortTtlMs=0` 不吞）、`isDefinitiveNoMatch`（原 22-chain）、`failCacheTtlForCode`（原 07-net 内联两段 cfg 分支）；③B 方案试听兜底判据 `classifyFragmentCandidate`/`evaluateFragmentFallback`（30s 下限、`dur:null` 不设限、关闭源/过期直链剔除、按音质选优，链层只取候选/清 dropped/执行交付；保留 P6f 静态锚点）；④128k 预览守卫唯一判据 `isPreviewExemptQuality`/`isPreviewCooldownActive`/`shouldFilterKnownFragmentSources`（原 19-dispatch 冷却判断与 22-chain 降档跳过/资格判断三处各写一遍）。`09-match` 保留同名 re-export 兼容旧调用与测试；新增 `test/audit/verdict-consolidation.js`（**32** 条，含防双份真相/防回退断言），`npm test` **52→53 脚本**全绿；`chain-golden`/旧有行为回归（冒烟 67、审计全套、压测 164）全部不变。
- **门禁维护（2026-12-19）**：`05-verdict` 收口把 `cfg("fragmentFallback", true)` 前提移入 `evaluateFragmentFallback` 的 `enabled` 参数后，链层入口条件简化为 `fragAnchor && (hasFragDetail || hasFragCache)`，`test/mutation/run.js` 的 MU2 旧文本锚点命中 0 次导致 CI `mutation` strict 判失败；已把 MU2 锚点迁到新入口行并指定 `q-quickjs-real` 专属门禁（该审计实测可杀掉 MU2），本地 `node test/mutation/run.js --strict --fast --only=MU2` **1 killed / 0 survived**；其余 21 个变异体在 CI 已 killed，CI 复跑恢复 22/22 可判定。

## v9.9.0 — 四新源接入版（2026-12-18，已推送）

**范围**：在完成第三轮全球社区/仓库真网络取链验真（`work/2026-12-18-source-hunt/notes/verified-findings.md`）后，按优先级落地 4 个新 active 源并修复 FLAC 位深判档；契约 **19 登记 / 17 上链 / 2 观察，默认开启 13**，产物 `lx-source.js` 454162 bytes / 8770 行。

- **念心 MCP（`nianxinMcp`，wy/tx/kg）**：`https://mcp.nianxinxz.com/share/ceshi/{platform}.php?id=...&level=...&type=mp3`（GET 302 到 CDN，免 key）；wy 映射 standard/exhigh/lossless/jymaster（实测《海阔天空》jymaster 112.3MB FLAC 96k/24bit），tx 映射 standard/exhigh/lossless（《晴天》55.4MB FLAC 44.1/24bit），kg 优先基础 `songInfo.hash`（严禁 `meta._types` 档位 hash，否则 76KB 片段）；`mg.php` 200 空 body、kw lossless 片段不接入。链位 wy:2 / tx:5 / kg:1。
- **咪咕官方（`miguOfficial`，mg）**：`app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do` 搜索补 contentId/copyrightId（歌名+歌手+时长容差），`app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0?contentId=...&copyrightId=...&resourceType=2&toneFlag=PQ` + `Channel:014X031` 取 PQ，按请求档替换 URL 路径：320k→`标清高清/MP3_320_16_Stero`、flac→`歌曲下载/flac`、flac24bit→`歌曲下载/flac_24bit`；实测《海阔天空》PQ/HQ/SQ、《起风了》SQ/ZQ24、《晴天 Live》四档 206；VIP 曲无 url。链位 mg:1。
- **汽水兜底（`qishuiFallback`，kw/wy/tx/mg/kg）**：经星海后端 `yy.kxwa.top/lx/api/qs.php?action=search` 搜索（备域 `zrcdy.dpdns.org`）后按归一化歌名包含 + 歌手 + 时长 ±30s 过滤，再请求 `/lx/api/?source=qs&quality=higher|highest`（自动带 `X-Token` base64 JSON 与 `X-Client: MultiLineSource/v1.0.11`）；128k→higher（~132kbps AAC）、320k→highest（~260kbps AAC），实测《成都》328s 全曲 `audio/mp4` 200/206；仅作五平台链尾兜底，不改 App 平台枚举；官方直连 30s 预览限制不变（K51）。
- **酷我高音质（`kuwoStream`，kw）**：`http://175.27.166.236:8928/kwstream?id=&level=&stream=1`，逐档对 `master/atmos_plus/atmos` 发 `Range: bytes=0-0`，仅 206 且 `Content-Range` 匹配才返回；master 实测 192kHz/24bit FLAC（《晴天》186.9MB/5.55Mbps），atmos_plus 6ch 44.1/16、atmos 2ch 44.1/16；128k/320k/flac 参数上游 400，外层实际交付按验真位深回填；链位 kw:9。
- **FLAC 位深判档修复**：新增 `parseFlacStreamInfo`（STREAMINFO 采样率/声道/位深/时长），`sniffAudioBytes` 回填 `bitsPerSample/flacChannels/flacSampleRate`，`qualityFromDelivery` 对 flac 先按位深（≥24→flac24bit，>0→flac，未知回落旧 2500kbps 阈值）；避免 44.1/48k 24bit（约 1.5~1.8Mbps）被降标为 flac、6ch 16bit（2.39Mbps）虚标 24bit。
- **契约/开关/探针/端点/测试**：`PROVIDER_CONTRACT` 19/17/2，`KNOWN_COVERAGE_GAPS` 移除 mg/kg 仅保留 tx medium；`SOURCE_TOGGLES` 新增 4 源默认 true，默认开启 13（关闭 6：suyin163/huibq/ikun/juheTx/suyinQQ/suyinMigu）；`suyinKuwo` 链位 mg2/kg2；新增 4 探针与端点登记；`REPORT_QUALITIES` wy/tx/kw/kg/mg 补 `flac24bit`；`chain-golden.json` 升 9.9.0；审计/smoke/契约/文档同步；App 语言包与指南联动同步（见 App 仓本轮提交）。
- **门禁维护（2026-12-18）**：修复 `test/mutation/run.js` MU4/MU22 文本锚点与现行源码失配（MU4 补 `setCachedUrl` 第 6 个交付元数据参数，MU22 对齐 `hintSec` 回填行），本地 `--only=MU4,MU22 --strict` 2/2 killed；CI `mutation` fast 子集恢复全量可判定。
- **已知边界**：念心 MCP `standard` 偶发超时需重试；汽水官方直连仍不可免签全曲；酷我 kwstream 仅高音质档，无普通 128/320；`chain-golden` 重建后 `sourceHead` 记录为提交前 HEAD `238f673`。

## v9.8.0 — R93 全量审计修复版（2026-12-17，2026-12-18 已推送）

**范围**：2026-12-17 全仓逐行/审计 CR-01~CR-25 + 治理项 + 音源档位（`changqingVip`/`suyinKuwo`/`suyin163`）真实复核修复；已同步 App 联动文档与契约（App 侧 R94）。

- **调度与裁决**：取消错误码独立不记健康账（CANCELED 裁决）；4xx 分流（401/403→LINK_EXPIRED，其余 ≥400→PARAM_ERROR）；桥信封/截断/不支持能力归 BROKEN 不摘源；竞速 `verified` 精确等待；跨平台取消透传、确定性失败回退与 6s grace；酷我官方匹配优先歌手。
- **媒体验真**：MP3/ID3v2（同步安全解码、UTF-16BE、压缩/扩展头拒收）、MP4 `mvhd` v0/v1 扩窗、OGG/Opus granule、WAV `fmt/data` 时长解析；首段字节不足按格式补尾段 Range；`verifyDurMaxRatio`/`verifyDurMaxGapSec` 过长护栏与逐档复位；健康快照导出/恢复补 `byQuality.rateLimitCount/rateLimitUntil`，重启后限流不丢。
- **音源档位与开关**：`suyinKuwo` 按 `data.types`（1-based）动态选档并回填时长；`changqingVip` 按请求 `level` 映射 `standard/higher/lossless` 并开放 `flac`（`maxQuality=flac`，qualitys 128k/320k/flac）；`qingliangTx` 主线路 401 时切备用站（主备均衡）；`suyin163` 2026-12-17 复核仅 30s/VIP 试听且 CDN 403，默认暂停（`SOURCE_TOGGLES.suyin163=false`，保留登记与链位次）；契约 15 登记 / 13 上链 / 2 观察，默认开启 9。
- **Provider 契约**：`luoyueTx`/`audius`/`qingliangTx`/`suyinMigu`/`changqingVip` `reviewAt` 更新为 2026-12-17（真实复核）；`suyinQQ` 保持 2026-11-23；`chain-golden.json` 升 9.8.0 并包含 `kw/320k` 的 `changqingVip`；bundle 431931 bytes / 8275 行。
- **治理**：docs-audit 规则 10 纳入 `suyin163` 开关真值；legacy 去除重复 `buildSourceChain` 导出键；文档全量同步（README/ROADMAP/DEV_GUIDE/SOURCE_REGISTRY/SOURCE_CAPABILITY/AUDIT_PLAN_v10/STRESS_PLAN/AUDIT_MATRIX/READTHROUGH）。
- **等价基线重建（2026-12-18）**：CI `test-fast` 发现 `test/fixtures/equiv-baseline.json` 仍停留在 9.3.0（长期未重建），已按 v9.8.0 行为重建 1440 例（`version=9.8.0`、digest `0341aed953554431e556fef244617d9e`）；与旧基线 180 行差异均为 9.4~9.8 累积的已承认行为（`suyinKuwo` 128k 请求 URL 指纹 100 行、tx HTTP500 错误码 `SERVER_ERROR→NOT_FOUND` 80 行，后者来自 v9.6.0 晴亮备用失败包装）；`node scripts/equiv-snapshot.js --fast --sample 5` 差异 0。


## 2026-12-10 · v9.7.0：m4a 码率→音质档分档（K48 结案，R92）

**一、为什么改**

R88 把 m4a 的真时长与码率算准了，但档位映射还留着一条老线 `>=256kbps → 320k，其余 128k`。两个方向都错：

- 193kbps 的 AAC-LC 真身（晴亮备用线 `C600003Qui1q2u1Zho.m4a`，6,519,764B / 269.8s）被**低报**成 128k——用户放着接近 320k 主观档的曲子，面板说 128k；
- 48kbps 的 HE-AAC 串烧（`suyinKuwo` 交付的《晴天+告白气球》，3,085,464B / 506.4s）同样记 128k，等于**高报**，比真身还"达标"。

档位枚举只有 `128k / 320k / flac / flac24bit`，没有"192k"这种中间档，所以只能按 AAC 的等效主观档分带。

**二、改成什么**

`src/core/15-verify.js`：

```
M4A_TIER_320_KBPS   = 160   // >=160kbps AAC → 320k 档
M4A_LOW_BITRATE_KBPS = 96   // <96kbps → 128k 档 + lowBitrate 标记
```

- `br >= 160` → `320k`
- `96 <= br < 160` → `128k`
- `0 < br < 96` → `128k` + `lowBitrate: true`（打日志 `[验真] 低码率交付：48kbps HE-AAC 一类…`）
- 码率未知 → 保留请求档（旧行为不变，不制造新误标）

`ogg` 单独留一支，仍按 `>=256k → 320k`；只把 m4a 拆出来，避免顺手动到没测过的格式。

**三、影响面**

- `lowBitrate` 只挂在 `verifyDelivery` 返回对象上，**不进**健康快照 / 缓存 key / 任何落盘 schema，App 侧零改动、契约 15 登记不变；
- 缓存槽与健康分分母按 `quality` 字段走：193kbps 交付从 128k 槽迁到 320k 槽，与"实际听起来的质量"一致；48k 仍落 128k 槽（枚举里没有更低档），靠 `lowBitrate` 区分。

**四、验证**

- `R87b`：193kbps → 放行、`format=m4a`、`quality=320k`、`confidence=exact`、`lowBitrate=false`；
- `R87c`（新增）：48kbps → 放行、`quality=128k`、`lowBitrate=true`；
- 红绿双向：阈值退回 256 → R87b 红（`q=128k`）；低码率线收到 20 → R87c 红（`low=false`）；还原全绿，R 组 **27/0**；
- `npm test` 全绿、`equiv-snapshot --fast --sample 5` 差异 **0**（1440 例基线 / 抽样 120 例）。

## 2026-12-10 · v9.6.1：m4a 真时长 + 「过长 = 错曲」护栏（R88）

**一、怎么发现的（真网络，非构造）**

为回答「晴亮备用线路返回的 m4a 真机能不能播」，顺手把整条 tx 链在真网络上跑了一遍（`getUrlWithFallback('tx', {name:'晴天',songmid:'0039MnYb0qxYhV',interval:'04:29'}, '320k')`）。结果交付的**不是**晴亮的链，而是链首 `suyinKuwo` 的：

```
https://kw-er.kuwo.cn/…/C2000045bwUx2bQm9Q.m4a?bitrate$48&format$aac&…
HTTP 200 · 3,085,464 bytes · audio/mp4
ffprobe: aac HE-AAC · 44.1kHz · 2ch · 47,988 bps · duration 506.380767
TAG:title = 晴天+告白气球     TAG:artist = 周杰伦
```

即：点《晴天》（269s），交付的是**《晴天+告白气球》串烧 8 分 26 秒**，还是 48kbps HE-AAC。文件自带标签已经把「串烧」写明了。

**二、为什么两道判据都没拦住**

| 判据 | 旧行为 | 结果 |
|---|---|---|
| 交付身份（`checkDeliveryIdentity`） | 只认 ID3 / FLAC VORBIS 标签，m4a 的 iTunes `©nam/©ART` 不解析 → `tagTitle` 为空 | 「无标签」被当成「没有证据」，放行 |
| 时长比例（`verifyDelivery`） | m4a 分支只给 `kind/format`，`durationSec` 恒 `null` → 比例分支整条跳过；即便有时长，判据也只挡「更短」 | ratio 1.88、gap **+237s** 一路放行 |

**三、改法**

1. `08-media.js` 新增 `parseMp4Duration(body)`：在文件头 2KB 内找 `moov/mvhd`，按 v0（`timescale@+16` / `duration@+20`）与 v1（64 位，`@+24`/`@+28`）两种版式取值；合理性闸门 `>1s 且 <24h`，异常当「没证据」而不是瞎猜。`sniffAudioBytes` 的 m4a 分支据此回填 `durationSec`，并用 `totalBytes × 8 ÷ 时长` 回填 `bitrateKbps`。
   - 实测落点：两个样本的 `mvhd` 都在**文件头第 44 字节**（`ftyp` 32B → `moov` 36B → `mvhd` 44B），1KB 探针足够，不需要多拉字节。
   - 踩坑记录：第一版按「box 起点」算偏移（+12/+16），把 `creation_time` 当 timescale，算出 0.00002s；改为按 **type 字段位置** +16/+20 才对。
2. `15-verify.js` 新增「过长」护栏：真实时长 > 原曲 `150%` **且** 多出 > `180s` → `MISMATCH`（与片段判据 `60% / 15s` 对称的双条件；真实 Live / 加长版极少同时命中，串烧/合辑/拼歌必然命中）。

**三·补：为什么护栏的绝对差是 180s 而不是 60s**

第一版按「与片段判据对称」取了 `60s`，结果 `equiv-snapshot --fast` 立刻红：基线里 60 首样例的 `interval` 全是 `02:SS`（~130s），而 mock 交付的是 269.7s 的音频，差 140s / ratio 2.07 → 被判 `MISMATCH`，`差异 0` 变 `差异 100`。

这说明**曲库 `interval` 自己会不准**（元数据 2 分钟、实际 4 分半很常见），只按比例判会误杀正当交付。于是绝对差取 `180s`：mock 的 140s 差放行；实测错曲（269s → 506.4s，差 237s）仍被拦。带宽留给「元数据漂移」，只抓「多出一整首歌」的串烧/合辑。

**四、验证（红绿双向 + 真网络）**

- 新增回归 `R87a`（506.4s / 3,085,464B → `MISMATCH`）、`R87b`（269.8s / 6,519,764B / 193kbps → 放行，`format=m4a`、`quality=128k`、`confidence=exact`），均在 `test/audit/r-admission.js`；R 组 24→26 条。
- 反向验证：把 `VERIFY_DUR_MAX_RATIO` 改 99 → `R87a` 立刻红；把 m4a 的 `durationSec` 置 null → `R87a`/`R87b` 同时红；还原后全绿。
- 真网络复测：同一请求连跑两次，交付改由 `luoyueTx` 出 `M800003Qui1q2u1Zho.mp3`（320k），不再串烧。
- 全量：`npm test` RC=0（724 断言）、`self-check` 通过、`docs-audit --dry-run` 硬失败 0。

**五、同时确认的事实（回答「m4a 能不能播」）**

- 晴亮备用线真身：`C600003Qui1q2u1Zho.m4a` → 200 / **6,519,764B** / AAC-LC 44.1kHz 立体声 / **269.8s** / 193kbps，标签 `title=晴天`、`album=叶惠美`，`ftypmp42`；源侧据此判 `128k`（低报，见 K48）。
- App 侧播放能力：`react-native-track-player` 走 media3 `ProgressiveMediaSource + DefaultExtractorsFactory`（`Track.java:209`），`DefaultExtractorsFactory` 含 `Mp4Extractor`，m4a/AAC 原生可解；track 未限定 `contentType`，由 ExoPlayer 嗅探容器。

**产物**：`@version 9.6.1`，**408960 bytes**，契约 15 登记 / 13 上链 / 2 观察（默认开启 10）。

## 2026-12-10 · v9.6.0：juheTx 关源（CF 1027 站点挂起）+ qingliangTx 移植上游备用线路（R87）

**一、juheTx 关源**

巡检 12-05 起对 `juheTx` 连续失败。12-10 复测：`https://api.music.lerd.dpdns.org` 的 **五个路径** `/tx`、`/kw`、`/init.conf`、根路径 `/`、`/v1/tx` 全部返回 `HTTP 429`，body 统一 `error code: 1027`。

- **1027 的含义**：Cloudflare 的「This website has been suspended」——站点/账号被挂起，不是 rate limit。判据有两条：①限流不会连根路径和 `/init.conf` 一起 429；②响应头带 `cf-nel` 上报端点、DNS 仍解析到 CF 节点（`2606:4700:3035::ac43:9e23`），说明 CF 代理链路本身是通的，只是站点被停。
- **上游出处**：`pdone/lx-music-source` 的 `juhe/` 目录只有 `3.js` 与 `latest.js`，最后一次提交 `53ffd83`（2025-11-12「Update lx to v4」）；`latest.js` 全文只出现 `https://api.music.lerd.dpdns.org` **一个** 域名，`/init.conf` 是它唯一的初始化入口 —— 没有备用线路可切。
- **处理**：`SOURCE_TOGGLES.juheTx: true → false`，保留 handler 与 `tx:3` 链位次；tx 链变为 `suyinKuwo → qingliangTx → luoyueTx`。

**二、qingliangTx 移植上游备用线路（不关源）**

- **现状**：`POST https://music.lzmhhh.com/api/music/url`（`id=…&type=qq`，Referer 同站）恒 `HTTP 401` + `{"code":-1,"error":"NEED_PASS"}`；GET、去 Referer、换 UA 结果一致 → 上游给这条公益线路加了通行证校验。
- **上游出处**：`pdone/lx-music-source` 的 `qingliang/latest.js` 是 **v2.1.0「四平台多源并行」**，`EXTRA` 里 tx 有两条：`qq-lzm`（就是失效的这条）与 `qq-dedicated`（`api.xunhuisi.store/API/QQMusic/Song.php?mid=…&type=json`，上游只在 tx `128k` 时启用）。
- **实测**：`mid=0039MnYb0qxYhV` → `{"code":200,"msg":"解析成功","title":"晴天","singer":"周杰伦","music_url":"https://isure6.stream.qqmusic.qq.com/C6000…m4a","quality":"M4A高品质(320kbps AAC)"}`；对返回链 `Range: bytes=0-2047` → **`206`、`content-type: audio/mp4`、`content-range: bytes 0-2047/6519764`、magic `ftypmp42`**（真 M4A，非片段）。
- **实现**：`qingliangTxGetUrl` 主线路包 `try`，主线路给出结构化失败时切 `qingliangTxBackupGetUrl`（原样移植上游解析：只认 `code===200` + `music_url` 为 http(s)）；**取消/超时（`AbortError` / `CANCELED`）原样上抛**，不当线路故障换源；两条都失败时抛 `NOT_FOUND` 并把两侧错误挂在 `detail`。
- **端到端（真实网络，非 mock）**：`SOURCE_HANDLERS.qingliangTx.fn('tx', null, '320k', {songmid:'0039MnYb0qxYhV'})` → 1288ms 返回 `isure6.stream.qqmusic.qq.com/…m4a`，Range **206 audio/mp4**。

| # | 改动 | 落点 | 判据/证据 |
|---|---|---|---|
| 1 | juheTx 默认关 | `src/core/35-source-switch.js` | `SOURCE_TOGGLES.juheTx === false`；默认 tx 链不含 juheTx |
| 2 | 晴亮备用线路 | `src/core/25-handlers.js`（新增 `QINGLIANG_TX_BACKUP_URL` / `qingliangTxBackupGetUrl`） | 真实网络端到端 1288ms 出链 + Range 206 audio/mp4 6.5MB |
| 3 | 回归调整 | `lx-source-smoke-test` T29 改「juheTx 不在探测清单」；`health-snapshot-eta` S11 补 `runtimeToggles.juheTx = true`；`q2-dseries` R3 的现役 tx 源改指 `luoyueTx` | `npm test` RC=0 |

**三、修 W2 竞态：docs-audit 新鲜度阈值 28h → 48h**

- **现象**：本地 12-07 复现提交 `c6d359b` 上 `f-repo` 56/1，唯一失败项 W2 是「README_HEALTH 超 28h 未更新」，而那张表由**远端 schedule 的 probe job** 生成、push 事件不跑 probe，本地根本改不出来。
- **根因**：GitHub schedule 实测排队延迟 6~8h（`ci.yml` 头部注释已记），28h 只留 4h 余量；probe 当天晚到一次、或失败一次，再叠上一个 push 就会红在「别人的表没更新」上。
- **修法**：`scripts/docs-audit.js` 抽出 `FRESH_LIMIT_HOURS = 48`，README_HEALTH 与 candidate-status 两条新鲜度规则共用；语义改为「容忍错过一个日更周期」，连续两日不跑仍会报红。原「本地领先 origin → 🟡 不拦门禁」分流保留。
- **红绿双向实测**：把 `README_HEALTH` 时间戳改成 34h 前 → `🟢 最近更新 34h 前`（改前同输入是 🔴）；改成 60h 前 → 仍被判超期（本地因领先 origin 1 个提交降级为 🟡，推送后同输入走 🔴）。两次改动后均还原原文件（`git status` 干净）。

**产物**：`@version 9.6.0`，**406019 bytes / 7769 行**（v9.5.0 为 402230 bytes / 7730 行）。

## 2026-12-10 · v9.5.0：ikun 关源（上游归档 / 端点 404 / 备域 NXDOMAIN）（R86）

**背景**：巡检自 2026-12-05 起对 `ikun` 连续报端点失败，12-08/12-09 各 3 reps 全败。本源不是本仓代码问题，是上游整体下线。

**上游出处（三方交叉）**：

1. **上游仓库归档**：`pdone/lx-music-source` commit `a7bead48314d004cdebaf1ef8dd867a14c1af377`（2026-12-05T09:20:51Z）「chore: 归档失效音源 ikun 与 sixyin」，该目录 `ikun/` 已从仓库删除（`contents/ikun` → `404 Not Found`），完整提交历史只剩归档这一条与两条历史 Update。
2. **主端点**：`POST https://c.wwwweb.top/music/url`（`content-type: application/json`，body 含 `source/id/type`）→ **`HTTP 404` + `{"code":404,"message":"接口不存在"}`**；同址 `GET ?id=…&type=wy` 同样 **404**。`c.wwwweb.top` 本身解析正常（`2408:8740:d4fc:338::1b`），所以是**应用层下线**，不是 DNS 或机房故障。
3. **备域**：`api.ikunshare.com` / `www.ikunshare.com` / `ikunshare.com` 三个历史域名 **均无 A/AAAA 记录**（`getent hosts` 空），即 NXDOMAIN。

结论：**端点级下线**（接口不存在），不是歌级 404，也不是限流。上游已放弃维护，本仓没有可绕的路径。

| # | 改动 | 落点 | 判据/证据 |
|---|---|---|---|
| 1 | **默认关源** | `src/core/35-source-switch.js`：`ikun: true → false`，注释记录归档 commit、404 体、三备域 NXDOMAIN、复活方式 | `SOURCE_TOGGLES.ikun === false`；`buildSourceChain('kw','128k')` 默认不含 `ikun`；`runtimeToggles.ikun = true` 后链位次恢复（复活只需改回 `true`） |
| 2 | **保留 handler 与链位次** | 不改 `src/providers/ikun.js`（`kw:7 / wy:5`）、不改 `ikunGetUrl` | 契约仍 15 登记 / 13 上链 / 2 观察；`verify:bundle` B3/B4 通过；B7 退役 8 源列表不含 ikun（它只是默认关，不是退役） |
| 3 | **巡检与健康表剔除** | `scripts/endpoint-registry.js` 保留 `c.wwwweb.top` 一条（便于上游复活时自动发现），但 `probe.js` / `health-daily.js` 既有「关闭源跳过真实取链 + 不计入失败分母」逻辑自动生效 | `probe` 对该端点只做端存活、`payloadSkipped: 'disabled'`；健康日报把它记作「源已关闭（`SOURCE_TOGGLES=false`），静默不告警」，不再污染可用率 |
| 4 | **回归** | `test/lx-source-smoke-test.js` T36 改为「默认不进链 + 手动开启后仍能交付真链」；`test/audit/health-snapshot-eta.js` S11 补 `runtimeToggles.ikun = true`（全开口径校验） | `npm test` 全绿；T36 两段正反断言均通过 |

**产物**：`@version 9.5.0`，**402230 bytes / 7730 行**（v9.4.0 为 401023 bytes / 7725 行，+1207 bytes 主要是关源注释与说明）。

**为什么不是删除源**：与 `huibq` / `suyinQQ` / `suyinMigu` 同一处理口径——登记在册、默认关闭、保留函数与链位次。删源要动契约预算、chain-golden、Provider Contract 白名单与 8 处断言，而上游一旦复活还得全部反向改一遍；留 false 开关的复活成本是 1 行。

## 2026-12-10 · v9.4.0：星海后端迁移到官方新域 yy.kxwa.top（R85）

**背景**：星海后端（`xinghaiBackend`，kw 第二源）从 2026-12-08 起在巡检里连续 `ENOTFOUND`。根因不在本仓代码：双域 `yy1.zddyr.top` / `yy.zddyr.top` 被注册局 **serverHold**（RDAP `last changed=2026-12-09T07:09:39Z`；阿里 DoH：`yy1`→`127.0.0.2` 沉洞、`yy`→NXDOMAIN），上游 v3.2.22 的中间层 `zrcdy.dpdns.org/lx/versionh2.php` 公告 **v3.2.23**「旧域名已被注册局封禁（原因不详，暂未收到邮件通知），必须更新到本版才能继续使用」。

**上游出处（三方交叉）**：①注册局 RDAP `status=[client transfer prohibited, server hold]`；②v3.2.22 中间层公告指向 v3.2.23；③官方下载页 `yy.kxwa.top/lx/vers.php` 的 `xinghai-music-sourcev3.2.23.js` 源码 `URL_CONFIG.domains` 明确 `primary/middle/backup` **全部为 `yy.kxwa.top`**（旧域注释「已不再使用」）。

| # | 改动 | 落点 | 判据/证据 |
|---|---|---|---|
| 1 | **切官方新域** | `src/core/10-vendors.js`：`XINGHAI_BACKEND_APIS = ["https://yy.kxwa.top/lx/api/"]` | 新域 `?source=kw&songmid=228908&quality=128k/320k/flac` 均 `code 200`；链 `Range` 均 **206**（flac `audio/x-flac 55397039B`）；连续 10 次调用 **0 个 429** |
| 2 | **重试语义修正** | `src/core/25-handlers.js`：非末位候选仍 0 重试快速失败，**末位候选给完整 `RETRY_TIMES`**（单域时不会一次网络抖动就判死） | 代码路径：`i === XINGHAI_BACKEND_APIS.length - 1 ? RETRY_TIMES : 0` |
| 3 | **巡检同步** | `scripts/endpoint-registry.js` 删 2 条死端点、加 1 条新域（22 条）；`scripts/probe.js` `PAYLOAD_CHECKS` 换 `yy.kxwa.top/lx/api`；`scripts/probe-identity.js` `XH_API` 同步 | `node scripts/source-audit.js --only=kw`：`xinghaiBackend ✅ OK 604ms 206 audio/mpeg`（修复前 `ENOTFOUND`） |
| 4 | **测试与文档连锁** | smoke/`b-logic`/`h-toggles` mock 域名换 `kxwa.top`；`f-repo` W5 端点表 23→22；README/DEV_GUIDE/ROADMAP/SOURCE_* /KNOWN_ISSUES K44 同步 | `npm test` 全绿；`verify:bundle` 8/0；`api-surface` 一致 |

**为什么不接中间层 `zrcdy.dpdns.org`**：它的 `/lx/api/` 与我们共用同一出口配额（`auth.ip=127.0.0.1`、`request_count=130628`），实测 **429「未授权用户每日上限 10000 次，今日已用完」**；仅 `/lx/versionh2.php`、`/ip.php` 可用，属升级引导，不作为播放候选。上游 v3.2.23 也已把它从 `primary/middle/backup` 移除。

**产物**：`@version 9.4.0`，**401023 bytes / 7725 行**。

## 2026-12-05 · 工具链（不改产物）：巡检静态门禁修复 + 生态扫描硬超时（R84）

**背景**：源仓每日 schedule 从 **2026-11-24 起连续 11 次全红**（最后一次成功 11-22），但红在 probe 的**静态自检**、不是端点挂了：`endpoint-registry` 在 R79（星海主域 `yy1`）/ R80（Audius）新增了两条 `kind=payload` 端点，`PAYLOAD_CHECKS` 没有同步补，probe 按 v8.10.9 的 fail-closed 契约直接 `exit 1`，一个真实请求都没发；后续「真机摘要 / 出链抽样 / 健康日报 / 健康表写回 / 滚动 Issue 告警」全部被跳过。健康表因此停在 `2026-11-23T00:38Z`（276h），又连带把 `audit-b` 的 `f-repo` W2（`docs-audit --dry-run`）打红。另一条并行红是 `ecosystem` job：脚本把 JSON 写完后进程仍不退出（加载 `lx-source.js` 留下的句柄），每天挂满 GitHub 默认 6h 才被 job 超时杀掉。

| # | 改动 | 落点 | 判据/证据 |
|---|---|---|---|
| 1 | **补齐 payload 校验** | `scripts/probe.js` 的 `PAYLOAD_CHECKS` 加 `yy1.zddyr.top/lx/api`（`xinghaiBackend`/kw）与 `api.audius.co/v1/tracks/QJpGKw?`（`audius`/au）；键带 `QJpGKw?` 避免把相邻 `/stream`（kind=endpoint）误当取链型 | 本地 `probe --reps=3 --assert-samples` exit 0；`yy1`、`yy`、audius 元数据均 ✅ 206 |
| 2 | **补 au 探测歌** | `scripts/lib/probe-songs.js` 加 `au`：`QJpGKw / HELLO / 192s`（与 `src/core/17-health-check.js` 的 `buildProbeConfig` 同一首；`qRgvP` 实测 `is_streamable=false`，不可用） | audius payload 真实取链 + Range 通过 |
| 3 | **基址漂移降噪** | `probe.js` 的未登记端点判定：源码里的构造基址（如 `https://api.audius.co/v1`）只要其下已有登记端点就算覆盖；真正的新域名/新路径仍会告警 | 修前每天 1 条“未登记端点”，修后 0 条 |
| 4 | **生态扫描硬超时 + 显式退出** | `scripts/ecosystem-scan.js`：`fetchJson` 加覆盖 DNS 阶段的硬计时器（`req.setTimeout` 在 DNS 卡住时不触发）；`main()` 成功后按 probe 同法排空 stdout 再 `exit 0`；`ci.yml` 的 `ecosystem` job 加 `timeout-minutes: 10` 兜底 | 修前 job `6h0m15s` 超时；修后本地 `--json` **0.32s** 正常退出 |

**行为**：只动 `scripts/**` 与 `ci.yml`，`src/**` 与 `lx-source.js` 产物零改动，`@version 9.3.3` / 400561 bytes 不变，**不升版本号**。
**巡检首跑（2026-12-05，本地出口）**：23 端点 / 8 param / 参与判定 15，可用 **11/15**；audius 两条、`yy1`/`yy` 全绿；`ikun` `c.wwwweb.top` 判 `PAYLOAD_LINK_EXPIRED`、`juheTx` 429、`suyinQQ` 404、`huibq` 超时（后三者均为关闭/观察源）。日报「需处理 0」，出链抽样 12/17。
**验证**：`f-repo` **57/0**（修前 56/1）、`docs-audit --dry-run` 待处理 0 / 硬失败 0、`v9-gate[fast]` 通过、`self-check` 通过、`npm test` 全量通过（V 组 133/0）。

## 2026-11-23 · v9.3.3：复核日滚动窗口 + 引擎能力自检（R83）

**背景**：①`docs/KNOWN_ISSUES.md` **K43** 指出 15 个登记项（13 provider + 2 覆盖缺口）的 `reviewAt` 全是 `2026-11-23`，统一 14 天宽限 → **2026-12-07 集体过期**，到期前无人动、到期后整仓红；②R81/R82 证明「本地 Node 绿 ≠ 真机可用」，`wrapper-android` 一旦升级引入新的 Proxy invariant，音源会在初始化那一刻直接死掉，且当前没有任何启动期观测。

| # | 改动 | 落点 | 判据/证据 |
|---|---|---|---|
| 1 | **复核窗口按源声明** | `src/core/12-provider-contract.js`：新增 `REVIEW_EVERY_MIN_DAYS=7` / `MAX=365`，`checkFresh(owner, reviewAt, reviewEveryDays)` 按声明窗口判过期；未声明才回落 `REVIEW_GRACE_DAYS=14`；非法值直接契约失败 | 15 个登记项到期日由 **12-07 一个日期** 摊到 **12-23（30 天：audius/mg/kg）/ 01-22（60 天：juheTx/luoyueTx/qingliangTx/tx 缺口）/ 02-21（90 天：suyinQQ/suyinMigu）** |
| 2 | **上链源不再漏管** | 旧实现只校验 probation 与覆盖缺口，active 源即便登记 `reviewAt` 也无人看；R83 改为 active 分支同样 `checkFresh` | `r83-governance` R5：时间注入到 **2026-12-08**（旧集体过期日次日）必须 `ok:true`；注入 **2027-01-02** 必须报「已超复核窗口 30 天」 |
| 3 | **字段链路透传** | `src/core/25-handlers.js` 的 `provider()` 增 `reviewEveryDays`；6 个 provider 文件（`audius`/`juheTx`/`luoyueTx`/`qingliangTx`/`55-probation` 两项）与 `SOURCE_HANDLERS` 内联选项同步；`test/audit/y-provider-contract.js` Y16 白名单加字段 | Y16 逐字段一致；`r83-governance` R1/R2 断言所有带 `reviewAt` 的项都有 7~365 整数窗口 |
| 4 | **启动期引擎能力自检** | 新增 `probeEngineCapabilities(env?)`：量 `Date.now` / `new Date(0)` / `Date["parse"]` 可读性 / `Object.freeze` / `Proxy`；`src/legacy.js` 初始化时 `logInfo('[引擎能力] …')` | 真机事故形态可被捕获：E2 用「读 `parse` 即抛 `proxy: inconsistent get`」的宿主模拟，必须 `dateParseReadable:false` 且不冒泡；**只写日志**，不进健康快照 / 不扩 telemetry `digest.schema.json` |
| 5 | **回归入口** | 新增 `test/audit/r83-governance.js`（E1~E2 + R1~R5，7 条）并挂进 `npm test` | 首跑 **7/0**；E2 为红绿双向的「宿主 Proxy invariant」模拟 |

**行为**：契约错误码仍 **19** 个；`@version 9.3.3`，产物 **400561 bytes / 7725 行**（v9.3.2 为 397273 bytes / 7654 行，+3288 bytes 为自检实现 + 注释 + 窗口字段 + 9 个 provider 的显式 null 字段）。
**未做**：不改 `reviewAt` 语义（仍是「上一次真实复核日」，仍禁止写未来日期绕过窗口）；不把引擎能力塞进 `getHealthSnapshot()`（快照按源 id 迭代、App 面板与多测做 `deepStrictEqual`，加顶层键会破坏既有契约）；不恢复 ed25519 在线验签链，App 侧只做 manifest `size+sha256` 且 **fail-open**（K36）。

## 2026-11-23 · v9.3.2：注释归因订正（R82）

**背景**：R82 前后端一起检查时发现 `src/core/35-source-switch.js:52-56` 的注释仍写着「R80 真机 P0 根因是 runtimeToggles 的 `new Proxy`」，与 `docs/KNOWN_ISSUES.md` 的 **K41（第一轮误判，已排除）** / **K42（真根因 Date-Proxy）** 直接冲突 —— 后来人读代码会照旧叙事把方向再走一遍。

**改动**

| # | 项 | 落地 |
|---|---|---|
| 1 | 注释订正 | `35-source-switch.js` 段注释改为「普通对象 + `defineProperty` 视图（勿改回 Proxy）」，注明 v9.2.0 的归因已被 R81 推翻、真根因见 K41/K42 |
| 2 | 治理提醒 | `docs/KNOWN_ISSUES.md` 新增 **K43**：13 个 provider + 2 个覆盖缺口的 `reviewAt` 均为 `2026-11-23`，14 天宽限到 **2026-12-07** 集体过期，需在此之前复核或显式顺延 |

**行为**：零改动（只有注释与文档）。`@version 9.3.2`，产物 **397273 bytes / 7654 行**（v9.3.1 为 396999 bytes，+274 来自头部注释）。

**验证**：`npm run build` rc0；`verify:bundle` **8/0**；`equiv --fast --sample 5` 基线 1440 / 现 120 / **差异 0**；`r81-proxy-compat` 全过；`npm test` 全绿；`self-check` 「@version=9.3.2，actions 齐全」；`docs-audit` 硬失败 0。

---

## 2026-11-23 · v9.3.1：真机 `proxy: inconsistent get` 根除（R81）

**背景**：v9.3.0（R80 Audius）已出包并推送，用户装后真机仍在音源面板弹「初始化失败：proxy: inconsistent get」，栈 `checkFresh → validateProviderContracts → src/legacy.js → <eval>`。上一轮判定的「runtimeToggles 的 Proxy」已被移除且产物 `new Proxy` 计数为 0，说明那一轮打空 —— 必须重新定根因。

**根因（行号 + 引擎版本双向对齐）**

| 证据 | 内容 |
|---|---|
| 产物行号 | v9.3.0 `dist/lx-source.js` 7654 行：`:6066` 正是 `const ts = Date.parse(...)`；`:6111` 是 `else checkFresh(..., h.reviewAt)`，与真机栈完全一致（v9.2.0 对应 6076/6111，差值即 runtimeToggles 段，证明真机加载的是新版） |
| 真机引擎 | `wang.harlon.quickjs:wrapper-android:2.4.0` 的 so（`jni/x86_64/libquickjs-android-wrapper.so`）内含 `CONFIG_VERSION` 串 **2024-02-14** 与消息 `proxy: inconsistent get` → 不是 2021 系旧版 |
| 触发条件 | QuickJS 2024 把 `Date` 包成 Proxy（handler get 会对属性返回新的 Proxy 包装）；宿主 `user-api-preload.js:762` 的 `freezeObjectProperty(globalThis)` 把 `Date.parse` 冻成 non-configurable/non-writable → 读取返回值与不可配置描述符不一致 → `JS_ProxyGetProperty` 抛 `proxy: inconsistent get` |
| 时间线 | 复核日校验是 R77 之后（v9.1.7/9.2.0）引入；v9.1.6 初始化不碰 `Date.parse` 所以正常，`Date.now()` 全链在用且真机正常 → 只有被冻结的静态 `parse` 命中 invariant |
| 本地为何绿 | V8/Node 不校验该 invariant；自编译 QuickJS 2021-03-27 / 2020-07-05 / 2020-01-19 / 2026-06-04 配真 preload 跑 9.1.6/9.2.0/9.3.0 全部 `SETUP_OK` |

**改动**

| # | 项 | 落地 |
|---|---|---|
| 1 | 去掉 Date 静态解析 | `src/core/12-provider-contract.js` 新增 `parseYmdToMs`（`YYYY-MM-DD` 正则 + Howard Hinnant `days_from_civil`），`checkFresh` 改用它；`Date.now` 保留（真机已证可用） |
| 2 | 防回潮守卫 | 新增 `test/audit/r81-proxy-compat.js`（6 条）：产物可执行代码（去注释）`Date.parse` 必须 0、必须含 `parseYmdToMs`、`new Proxy` 必须 0；源码 `Date.parse(` 必须 0；`parseYmdToMs` 与 `Date.parse` 12 例等价。已并入 `npm test` |
| 3 | 版本与文档 | `@version 9.3.1`（`00-header.js`）、`package.json`/`package-lock.json`、`legacy.js` 加载日志、README/ROADMAP/CHANGELOG/KNOWN_ISSUES(K41 订正 + K42)/TESTING 入口表与计数（54 入口 / 50 脚本 / L4.3 191 条） |

**逐项证据（2026-11-23）**

- `node /tmp/ymd_check.js`：`2026-11-23` / `2024-02-29` / `1970-01-01` / `1969-12-31` / `2000-03-01` / `2026-13-01` / `2026-11-32` 等 12 例 `parseYmdToMs` 与 `Date.parse` **全部 MATCH**。
- `npm run build` → `lx-source.js` 396999 B / 7654 行；去注释后 `Date.parse` **0**、`new Proxy` **0**、`parseYmdToMs` **2**。
- `npm run verify:bundle` → **8 passed / 0 failed**（B1 认到 9.3.1 版本头，B3 契约 15/13/2）。
- `node scripts/equiv-snapshot.js --fast --sample 5` → **基线 1440 / 现 120 / 差异 0**。
- `npm test` → 冒烟 67 组 + 全部 audit 全绿（含新增 P1~P6），元审计 **16 通过 / 0 失败**。
- `node scripts/self-check.js` → 「自检通过：@version=9.3.1，actions 齐全，README/ROADMAP 同步」。
- `LX_APP_DIR=../mobile-app node scripts/cross-repo-version.js --verbose` → 「✅ 产物 9.3.1 = legacy 9.3.1，App 解析器兼容」。首轮 CI（45111452760）曾报 **X3「产物版本 9.3.1 ≠ legacy 版本 9.3.0」** —— `src/legacy.js:7` 的头部 `@version` 漏改，已同步为 9.3.1。

## 2026-11-23 · v9.3.0：接入 Audius 作为第 6 个平台 au（R80）

**背景**：R79 全网测评里 Audius 是唯一「免 key + 合规 + 全曲 + Range」的国外源，当时列为待决策。R80 按用户「单开一轮」落地。

**改动**

| # | 项 | 落地 |
|---|---|---|
| 1 | 新平台 au | `src/core/09-match.js` 的 `PLATFORM_QUALITIES` 加 `au: ["128k","320k"]`（只有 mp3，无 flac 档）；`CROSS_PLATFORM_ORDER`（tx/wy/kw）不含 au，互不兜底 |
| 2 | 新源 audius | `src/providers/audius.js`（id `audius`、platforms `["au"]`、chain `{au:1}`、maxQuality `320k`、qualitys 128k/320k、upstreamGroup `audius`）；`src/core/25-handlers.js` 加 `AUDIUS_API`/`AUDIUS_APP_NAME`/`AUDIUS_TIMEOUT_MS` 与 `audiusGetUrl` |
| 3 | handler 判定 | `GET /v1/tracks/{id}?app_name=LxSource`（小 JSON）→ `data.id === id` 且 `is_streamable === true` 才交付；否则 `NOT_FOUND`。通过后返回 `GET /v1/tracks/{id}/stream?app_name=LxSource`（302 → `creatornode.audius.co`，播放器/探针各自跟随），音源侧不下载 8MB 音频 |
| 4 | 严格档位 | 未知档位（flac/flac24bit）`PARAM_ERROR`，不回落；非 au 平台 `PARAM_ERROR` |

**逐项证据（2026-11-23 实测）**

- `GET /v1/tracks/QJpGKw` → `200`，`{"title":"🖤YAN MI - HELLO","is_streamable":true,"duration":192}`；`/stream` 跟随 302 → **`206 audio/mpeg` / 4096B / `ID3`**。
- `GET /v1/tracks/qRgvP`（周杰伦翻唱）→ `200` 但 `is_streamable:false`；`/stream` → **`404`**，handler 按此拒收（`NOT_FOUND: audius 曲目不可流式`）。
- 搜索 `GET /v1/tracks/search?query=`（hello/adele/周杰伦均 `200`，中文能出结果但多为翻唱/不可流式）；`/v1/tracks/trending` `200`。
- 端到端（mock 宿主加载产物）：`contract 15/13/2`；`QJpGKw` 320k/128k 均 `206 audio/mpeg ID3`；qRgvP → NOT_FOUND；flac 档 → PARAM_ERROR；`kw` 平台 → PARAM_ERROR。

**连带同步（15 登记 / 13 上链 / 2 观察）**

契约预算 14/12 → 15/13；`SOURCE_TOGGLES` 加 `audius: true`（默认开启 11 → 12）；`buildProbeConfig` 加 `audius` 探针段（`handlerPlatform: au`、`handlerSong: QJpGKw / HELLO / 192s`）；`scripts/endpoint-registry.js` 19 → 23 条（+元数据 +stream）；`source-inventory` BUDGET 15/13/2；`verify-bundle` B3/B4；`dump-chain.js` PLATFORMS 加 au（golden 6×4）；`tools/live/run.js` L1-2；smoke 与 8 个审计脚本断言（Y/S/Z/F/D1/health-snapshot-eta/r77-fixes/readthrough-fixes）；`package.json` description。

**文档**：SOURCE_REGISTRY（15 源 + au 链 + HostKeeper 19 条含 `*.audius.co`）、SOURCE_CAPABILITY（+audius 行，可用 12）、SOURCE_LIFECYCLE、SOURCE_AUDIT、KNOWN_ISSUES（K40）、CHANGELOG、README、DEV_GUIDE、ARCHITECTURE、ITERATION_ROADMAP、AUDIT_PLAN_v10、AUDIT_MATRIX、READTHROUGH、SCRIPTS、V9_MODULE_MAP。

**真机 P0 修复（R80 期间定位，同日）**：App 真机加载 v9.2.0 报「初始化失败」，日志栈 `proxy: inconsistent get → checkFresh → validateProviderContracts → src/legacy.js → <eval>`。根因在 `src/core/35-source-switch.js` 的 `runtimeToggles`：原先用 `new Proxy({}, {...})` 做运行时视图，QuickJS（Android quickjs-android）对 Proxy 做严格一致性校验，`Object.keys(SOURCE_TOGGLES)` 抛 `proxy: inconsistent get`；V8/Node 不报，故本地门禁全绿、真机必挂（v9.1.6 无该路径，故那台机正常）。修法：**彻底移除 Proxy**，改为普通对象 + 对每个登记 id `Object.defineProperty` 动态 getter/setter（`get → effectiveEnabled(id)`，`set → userEnabled[id]/autoOff`），`Object.keys` 走真实自有属性，任何引擎行为一致。验证：`runtimeToggles` 15 键（含 audius）、描述符 get/set 均为函数、读写双向生效、全仓 `new Proxy` 仅剩注释。

**产物**：`lx-source.js` **395916 bytes**（396028 − 112：移除 Proxy 改 defineProperty）（v9.2.0 392277 → +3364 = Audius handler + au 平台维度 + 探针段），manifest 待 CI `sign-release` 重签。

## 2026-11-23 · v9.2.0：落月 tx 接入 + 星海主备双域 + mg 零源结论纠正（R79 产物版）

**与同日「调研（不改产物）」条目的关系**：上一条只做测评、不动代码；本条是用户拍板「4 个全部执行」后的落地产物。四个待办里 3 个落地、1 个被实测证否。

**改动**

| # | 项 | 落地 |
|---|---|---|
| 1 | K38 主备双域 | `src/core/10-vendors.js` 新增 `XINGHAI_BACKEND_APIS = ["https://yy1.zddyr.top/lx/api/", "https://yy.zddyr.top/lx/api/"]`（新主域在前、旧备域在后），`XINGHAI_BACKEND_API` 保留为首元素；`src/core/25-handlers.js` 的 `xinghaiBackendGetUrl` 改为有序候选循环：主域 `retries=0` 快速失败，仅 `NETWORK_ERROR`/`NETWORK_TIMEOUT`/`SERVER_ERROR` 切备用域（备用域走完整 `RETRY_TIMES`），4xx 与业务码直接抛出、不浪费请求 |
| 2 | 落月 tx 第二源 | 新增 `src/providers/luoyueTx.js`（id `luoyueTx`、「落月(tx)」、platforms `["tx"]`、`upstreamGroup: "vkeys-luoyue"`、qualitys 128k/320k/flac、reviewAt 2026-11-23）；`src/core/25-handlers.js` 加 `LUOYUE_TX_API`/`LUOYUE_TX_QUALITY`(6/8/10)/`LUOYUE_TX_TIMEOUT_MS` 与 `luoyueTxGetUrl`（缺 mid → `PARAM_ERROR`；未知档位报错不回落；`code!==0` → `NOT_FOUND`；`isPreviewFragmentUrl` 判 960KB 试听片段）；`src/providers/juheTx.js` chain tx3→tx4，tx 链变 `suyinKuwo → qingliangTx → luoyueTx → juheTx` |
| 3 | mg 放开 | **证否、不接**。复核 `suyinMigu` 两首仍 `200` + body `code 502`；星海 mg 分支对任意 mid 恒定返回同一首（`name=晴天` 与 `name=演员` 返回完全相同的 3.9MB `ID3v2.3` URL，换 mid `440610` 直接 502）→ 无法证明交付的是用户点的那首。已在 `KNOWN_COVERAGE_GAPS` 写明「mg 无可用源」 |
| 4 | Audius 新平台 | 未接（见下方「未做理由」） |

**逐项证据**

- 落月三档：`GET https://api.vkeys.cn/music/tencent/song/link?mid=0039MnYb0qxYhV&quality=6|8|10` → `128k` 4.31MB / `320k` 10.79MB / `flac` 55.39MB，全部 `Range: bytes=0-4095` 返回 `206` 且 `fLaC` 命中，实际落在 QQ 官方 CDN `ws.stream.qqmusic.qq.com`（M500/M800/F000 前缀）。同站 `/v2/music/tencent/geturl` 只给 960,887 字节试听片段，故只接 v3 `song/link`。
- 星海主备：`yy1.zddyr.top/lx/api/` kw `206 audio/x-flac` 53.5MB、wy `206` 32.5MB，均真音频；`yy.zddyr.top` 同接口此前可用，作为备域保留。
- mg 证否细节：`mid=228908` + `name=晴天` 与 `name=演员` 返回**同一 URL**；`mid=440610` → `code 502`。说明该分支按酷我 mid 固定映射、不读歌名。
- `suyinMigu`：`https://api.xcvts.cn/api/music/migu?gm=…&n=1&num=1&type=json`，《海阔天空》《晴天》均 `code 502`（上游 IP 被咪咕限制），与 11-21 记录一致。

**连带同步（14 登记 / 12 上链 / 2 观察）**

契约预算 `12-provider-contract.js` 13/11 → 14/12；`KNOWN_COVERAGE_GAPS` mg/tx 口径改写（tx `risk` `high` → `medium`，理由：可用 2 源）；`35-source-switch.js` 加 `luoyueTx: true`（默认开启源 10 → 11）；`17-health-check.js` `buildProbeConfig` 加 `luoyueTx` 探测段（tier secondary、`handlerPlatform: tx`、`handlerSong: 晴天 / 0039MnYb0qxYhV`，上链源 12 个）；`scripts/endpoint-registry.js` 加 `luoyueTx` 端点并把星海拆 `yy1`/`yy` 两条（19 → 21 条）；`scripts/source-inventory.js` `BUDGET` 14/12/2；`scripts/verify-bundle.js` B3/B4；`tools/live/run.js` L1-2；`test/` 共 8 个审计脚本与 smoke 断言（Y/S/Z/F/health-snapshot-eta/r77-fixes 的 B09）；`test/fixtures/chain-golden.json` 重生成。

**未做理由（Audius）**：音源侧取链已实测可用（`/v1/tracks/{id}/stream` `206 audio/mpeg` 8.49MB，R2 CDN、免 key、支持 Range），但 App 侧需同时改 `OnlineSource` 联合类型、`MusicInfoBase<'au'>`、`utils/index.ts` 两处 switch、`healthPersistence.HEALTH_STATE_LEGACY_SOURCE_IDS`、搜索源与平台选择器 UI、i18n，且曲库为英文（中文歌搜不到）。属跨仓功能级改动，单独排期，不在本轮抢跑。

**产物**：`lx-source.js` 392277 bytes（上版 386202，+6075 = 落月 handler + 主备域循环）；manifest 由 CI `sign-release` 重签；版本 9.2.0（`package.json` / `package-lock.json` 两处 / `src/00-header.js` / `src/legacy.js:7` 与 `:1177`）。

## 2026-11-23 · 调研（不改产物）：全网音乐 API 候选测评 —— 找到 mg 零源缺口的直接补位源

**做法**：不止 GitHub，国内 + 国外一起扫（LX 音源插件分发站、Gitee 收集库、npm、官方开放平台、国外开源曲库），对每个候选**真发请求拿链**，再对拿到的音频 URL 发 `Range: bytes=0-4095`，只认「真音频字节 + magic」为可用（只返回 JSON 不算）。

**实测结果（2026-11-23 07:15~07:30）**

| 候选 | 平台 | 实测 | 判定 |
|---|---|---|---|
| 星海新主域 `yy1.zddyr.top/lx/api/` | kw / wy / mg | kw **206 `audio/x-flac` 53.5MB `fLaC`**；wy **206 32.5MB `fLaC`**；mg **206 3.9MB `ID3v2.3`** | **可用**（mg 正是当前零源缺口） |
| 星海同接口 | kg / tx | kg `200 code 502 KG_SONG_NOT_FOUND`（接口活、hash 无效）；tx `403` 仅认证用户 | kg 需 hash；tx 不接 |
| GD Studio `music-api.gdstudio.xyz` | wy | **206 11.16MB `ID3v2.4`**；`source=tencent`/`kuwo` → `400 not supported` | 仅 wy |
| Audius `api.audius.co/v1` | 国外曲库 | **206 `audio/mpeg` 8.49MB `ID3v2.4`**，R2 CDN，免 key、支持 Range | **可用（新平台）** |
| ChKSz `api.chksz.com` | — | `401 缺少 apikey` | 不接 |
| Jamendo | — | `200 code 11 应用已停用` | 暂不可用 |
| Internet Archive | — | `fetch failed` | 未通 |

**顺带坐实一项治理缺陷（K38）**：`src/core/10-vendors.js:21` 的 `XINGHAI_BACKEND_API` 只有单域名且指向上游标注的「旧/备用域」`yy.zddyr.top`；上游插件 v3.2.20 已给新主域 `yy1.zddyr.top`（注释：主域名专为「避开部分地区 DNS 拦截」）并自带「网络失败/5xx 切备用」逻辑。这与 R78 记录的真机 `NETWORK_ERROR` 287ms 互为印证。修法仅需「有序候选 + 三类错误切换」，不改拓扑、不改 HostKeeper（`*.zddyr.top` 已放行）。

**本轮不改产物**：`lx-source.js` 零改动、不升版本号；候选结论落 `SOURCE_REGISTRY.md`（新增「候选测评（R79）」节）与 `KNOWN_ISSUES.md`（K34 补位证据、K38 新登记）。接入与否（mg 放开 / Audius 新平台 / K38 修复）均为待决策项。

## 2026-11-23 · 工具链（不改产物）：文档同步闸门从「只在文档里」变成「每次提交都拦」

**问题**：`docs/AGENTS.md` §文档同步规范写着「强制、无需提醒」，`scripts/hooks/` 与 `scripts/doc-sync-map.js` 也都在库，但两处失效——① 本机 `core.hooksPath` 未设置，`.git/hooks/` 只有 sample，提交时既不打印清单也不拦截；② `RULES` 只匹配产物 `lx-source.js`，v9.0 拆包后真正被改的是 `src/core/*`、`src/providers/*`，改源码时清单为空、`--check` 也不拒（R77 改了 15 个 src 文件，全部静默通过）。

**改法**

| 位置 | 改动 |
|---|---|
| `scripts/doc-sync-map.js` | `RULES` 补 `src/` → DEV_GUIDE / KNOWN_ISSUES / CHANGELOG / README + 跨仓 action；`test/` 补 AUDIT_MATRIX / TESTING；`HARD_TRIGGER` 补 `src/` |
| `scripts/install-hooks.sh` | 两仓各执行一次（`core.hooksPath=scripts/hooks`），装后 `prepare-commit-msg` 打印清单、`commit-msg` 拒绝「改代码不带文档」 |
| `docs/AGENTS.md` | 第 3 条补 `src/` 触发面；新增第 7 条「安装自检」（`git config core.hooksPath` 为空即未生效） |
| `docs/KNOWN_ISSUES.md` | 登记 K36（规则空转，FIXED）、K37（App 侧 `getStagedFiles` 静默放行，FIXED） |

**验证（红绿双向）**：暂存 `src/core/02-error-codes.js` 单文件改动 → `doc-sync-map --check` rc=**1**（打印「本次改动包含代码/脚本，但未包含任何文档更新」）；再叠加文档改动 → rc=**0** 且清单正确列出 7 条（含跨仓 action）。`lx-source.js` 产物零改动，不升版本号。

## 2026-11-21 · v9.1.6 同版收尾（R71e）：`reportPlayback` 未知源归一为业务否定

**问题**：`forceQualityProbe` 已改成 resolve，但 `reportPlayback` 仍 `reject(PARAM_ERROR: unknown source id)`。切换/卸载音源后，播放器残留的播放回传必然命中这条——App 侧包装是 `.catch(err => { console.log(err.message); return Promise.reject(err) })`，于是每播一次就往控制台打一行 `PARAM_ERROR: unknown source id`；服务侧不记账、用户侧无感知，纯粹噪音。

**改法**

| 层 | 改动 |
|---|---|
| 音源 | 缺 `id` 仍 reject `missing source id`；未知源改 resolve `{ ok:false, id, code:UNSUPPORTED_ACTION, reason:'UNKNOWN_SOURCE' }`，不记账、不写 `playDead` |
| App 包装 | `reportPlayback` 的 catch 先判 `code === 'UNSUPPORTED_ACTION'` 直接返回 `{ ok:false }`；其余才 `logger.warn` 并 reject。裸 `console.log` 去掉 |

产物 379235 → **379380 bytes**（+145）。

**验证**：`lx-source-smoke-test` T32 增 6 条断言（不 reject / `ok:false` / `code` / `reason` / 不写 breaker）；**红绿双向**：把产物改回 `reject(...)` → `AssertionError: 未知源不得 reject：业务否定不是协议错误，实际 PARAM_ERROR: unknown source id`，恢复后仍 379380。冒烟 67 组 rc 0。

**未做**：`mobile-app/src/core/init/userApi/index.ts` 里还有 12 处裸 `console.log(err.message)`（各 action 的失败路径），属同一类噪音，留待 R72 统一改 `logger`。

## 2026-11-21 · v9.1.6 同版收尾（R71d）：`UNSUPPORTED_ACTION` 显式业务否定码

**先纠正 R71 的叙事（我写错了）**

R71 的注释与文档写「未知源 reject 会让 App 的 `health_quality_retry_miss` 不可达」。取证后不成立：

- `userApi/index.ts` 里每个 querier 的包装都是 `.then(res => unwrapSourceResult(res.data)).catch(err => ({ ok:false, reason }))`；
- 源侧无论 reject 还是返回 v2 失败 envelope，到 App 都是 **已 resolve** 的 `{ ok:false }`；
- `Health.tsx` 的 `try/catch` 只在 promise reject 时触发，所以 `health_quality_retry_failed` 才是那条永远打不出来的分支。

真实结论：miss 文案在 R71 之前就可达。R71 的实际价值是「业务否定不再用 reject 表达」+「`34-breaker-state:42-47` 的 `!SOURCE_HANDLERS[id]` 守卫被执行到（此前是死代码，因为 reject 在调用前就返回了）」。

**R71d 改了什么**

| 层 | 改动 |
|---|---|
| 码表 | `02-error-codes.js` 新增 `UNSUPPORTED_ACTION`（对外值 18→19，`api-surface` 快照同步，digest `ade9367e`） |
| 源侧 | `legacy.js` 的 `forceQualityProbe` 未知源返回值补 `code: UNSUPPORTED_ACTION`；语义不再靠「返回值里没有 error 字段」承载 |
| 契约 | `E0` 契约面 `errorCodes` 18→19；`契约面` 校验现为「导出 27 / `__debug` 88 / 错误码 19 / 事件字段 12 / 快照键 6」 |

产物 378885 → **379235 bytes**（+350）。

**验证**：`force-probe-contract` 10/0（FP4 增 `code` 断言）、`api-surface` 一致、`npm test` rc 0。

## 2026-11-21 · v9.1.6：源级能力备档（K03）

**问题（代码路径可证，不需现场数据）**

- 写入：`22-chain.js` 的 `noteQualityCeiling()` 用 `${platform}|${getHashOrMid(songInfo)}` 作 key（`09-match.js:57`），**不含源**。
- 读取：`getUrlWithFallback()` 拿这个平台级值直接把 `effectiveQuality` 压到该档（原 `22-chain.js:209-214`），随后 `buildQualityChain(effectiveQuality)` 从低档起跑。
- 结果：该平台该歌只有 `suyinKuwo` 交付过一次 128k（`fallbackRace` 命中即停，其它源根本没被请求），备档就记成平台级 128k，**下次请求 flac 整条链从 128k 起，同平台能给 flac 的源永远拿不到机会**。

**修法**

| 层 | 改动 |
|---|---|
| 存储 | 新增 `qualityCeilingBySourceMap`（`${platform}|${sourceId}|${mid}`）与 `getQualityCeilingBySource()`；`noteQualityCeiling()` 增第 5 参 `sourceId`，先写源级、再写平台级。源级同样遵守 K01「同档或更高档未过期不续期」，避免重复低质交付刷新 TTL |
| 决策 | `buildSourceChain(platform, quality, songInfo)` 增第 3 参，在 `maxQuality` 过滤之后、资格裁决之前，按源级备档剔除候选。`songInfo` 缺省时不过滤（冷启动预热等内部调用行为不变） |
| 起点 | **删除**平台级备档压低 `effectiveQuality` 的旧逻辑。`qualityCeilingApplied` 字段保留，值恒 `false`（App/巡检消费契约不变） |
| 诊断 | 链空时的 skipped 列表补 `source-quality-ceiling` 原因，避免把「能力不足」误读成「网络全挂」 |
| 观测 | 平台级 `qualityCeilingMap` 继续写，`17-health-check.js` 的 `qualityCeiling: qualityCeilingMap.size` 语义不变 |

**为什么不改 `countActiveQualitySources`**：它服务 K08「平台内唯一高质源走 10min 探路」，语义是**能力声明层面**的可用源数。若掺入源级备档，唯一源判定会随临时降级抖动，改变 K08 的既有行为。暂保持原样，已在 K03 条目下注明。

**验证**

- 新增 `QP13`（`test/audit/quality-policy-v2.js`）：同歌同平台单源 128k 备档不得把该源剔出 flac 候选之外的判断、不得跨歌压制、128k 档不受影响、平台级条目仍写。
- **红绿双向**：旧产物 `dd9e421` 的 `buildSourceChain` 是两参且 `getQualityCeilingBySource` 出现 **0** 次（`grep -c`），QP13 在旧代码上必红；新产物三参、出现 **7** 次，`quality-policy-v2` **13/0**。
- `provider contract` **16/0**；`self-check` `@version=9.1.6`；`source-audit --quick` **15/15**。
- 产物 367386 → **369670 bytes**。

**同版附带：巡检「可播」列盲区（`scripts/source-audit.js`）**

`isKwPlayDirect` 把 `.php` / `kwplay` 出链整体排除在 Range 验真之外（全量巡检里命中时 `playable` 直接留空串，抽样分支则标 `skipped`），理由是"签名直链可能不稳"。实测推翻了这个前提：

| 环节 | 结果 |
|---|---|
| `https://yy.zddyr.top/lx/api/?source=kw&songmid=228908&quality=128k` | `HTTP 200`，383ms，返回 `kwplay.php?mid=228908&q=128k` 签名链 |
| 该链带 `Range: bytes=0-1023` | `HTTP 206`，162ms，**1 跳**，`audio/mpeg`，`content-range: bytes 0-1023/4317292` |

也就是说星海这条链**真能播**，只是巡检从未验证过它。改为出链一律 `rangeCheck`，删掉 `isKwPlayDirect`：假绿（`200 + text/html`）现在同样会被 `content-type` 暴露，不必再用"跳过"来兜。改后 `xinghaiBackend` 的可播列从空串变成 `206 audio/mpeg`；全量 **15/17**（两轮一致），失败的仍是 `huibq` 两平台 503。本轮 `wyOuter` 出现一次 `NOT_FOUND` 抖动，同平台连跑两次均 `206 audio/mpeg` 恢复，属上游试听判定波动，非本次改动影响。

**同版附带：判据层不再把「只知道是 mpeg」当成「确定 128kbps」（`15-verify.js`）**

探到真因：`ikun` 的 wy 通道三档全部 `200 code=200`，字节数 5,217,010 / 13,042,460 / 32,511,640（326s 对应约 128k / 320k / 800k），但 `content-type` 三档**一律** `audio/mpeg`。取文件头验证：

| 档 | 前 16 字节 | 结论 |
|---|---|---|
| 128k | `49443304…` | `ID3` 标签头（mp3） |
| 320k | `49443304…` | `ID3` 标签头（mp3） |
| flac | `664c6143…` | **`fLaC` 魔数，真 FLAC** |

也就是说"CDN 把 flac 标成 mpeg"是常态，不能靠 content-type 判档。而 `headerEvidence()` 原来有一行 `if (totalBytes && info.format === "mp3") info.bitrateKbps = 128`——把"只知道是 mpeg"硬编成"确定 128kbps"。App 桥不透传二进制时（只信响应头，证据降为 medium）就会走进这里，`qualityFromDelivery()` 随即返回 `128k`：真 flac 被记成 128k，再经 `noteQualityCeiling` 写成该源的降档备档，反过来压住本来能出高质的源——正好放大 K03 要修的症状。

改法：删掉那行硬编码率（改为不设，由调用方按"未知"处理）；`qualityFromDelivery()` 的 `mp3/audio` 分支在 `br` 未知时不再无条件返回 `128k`，改为保留请求档。有字节时走 `sniffAudioBytes` 按魔数判容器，不受影响。

**验证**：`npm test` **133 通过 / 0 失败**（V 组，含 V38 系列「实交付音质与请求档不符」正向用例）；`f-repo` 57/0（Z10 自动读到新 `size 369670 / sha 1293ec98`）。产物 369688 → **369670 bytes**。

**同版附带：`anchors` 从死字段变成真约束（K30 · B 方案）**

`anchors` 自 `provider()` 引入起**只被声明、从未被读取**。正因为没人读，它可以随便写错——实测查出七处与实现不符：`suyinKuwo` / `kuwoOfficial` / `suyinMigu` 的实现**完全按歌名搜索**却声明 `rid/songmid/id`；`huibq` / `ikun` 读 `hash ?? songmid ?? songId` 却声明 `rid`；tx 家族声明 `musicId`，而 `getQQSongId` 只认 `meta.mid/songmid/id`；`songId` 其实是**函数第二个参数**，不是 `songInfo.songId`。

按 B 方案把它接进建链：锚点一个都拿不到的源不进链（不再到 handler 里才抛 `PARAM_ERROR` 白跑一次），`anchors: []` 表示按名搜索、照常进链。链空时明确抛 `PARAM_ERROR` 而不是裸 `NOT_FOUND`→`NETWORK_ERROR`（后者会让 App 以为网络抖动而无限重试）。

配套两项：
- **入口摊平 `meta`**：`flattenSongInfo`（`09-match.js`）在 `getUrlWithFallback` 入口生效，顶层优先、只补 `meta` 空缺，源不必各自猜 `hash`/`strMediaMid` 在哪。
- **一致性门禁**（新脚本 `test/audit/anchors-contract.js`，已进 `npm test`）：对**每个声明的键单独验证**，只给该键仍报缺 id 就说明实现不认它；另查巡检样本是否带齐该平台 anchors 并集。负向注入 `rid` 到 `huibq` 会立即红。

**同版附带（P0）：交付身份校验，不再交付「别人的歌」（K31）**

`tools/live` 的 `L4-5` 实测暴露：一首不存在的歌（`id=999999999`）被交付了 `kwplay.php?mid=999999999` 并标「试听版」。直连三条 mid 全是 `206 audio/mpeg`：

| mid | 落地字节 | ID3 |
|---|---|---|
| `999999999`（不存在） | 181,521 | 无（首字节 `fffb90c4`，裸 mp3 帧） |
| `1`（不存在） | 1,047,532 | 无 |
| `228908`（晴天） | 4,317,292 | `TIT2=晴天 TPE1=周杰伦` |

根因两层：星海对任意 mid 都生成播放链；`15-verify.js` 的四条判据只有时长/体积比例，**没有任何身份证据**，113s 对 180s 的请求比值 0.63 > 0.6 就能蒙过。

修法：新增 `parseAudioTags`（ID3v2 `TIT2`/`TPE1` + FLAC VORBIS `TITLE`/`ARTIST`，纯字节解码、**不用 `Buffer`**——QuickJS 宿主没有全局 `Buffer`，被 Q3 当场抓到）；探针 Range 从 1KB 提到 32KB（ID3 带封面时前 1KB 读不到 `TIT2`）；`checkDeliveryIdentity` 三段判据：
1. 有标签且歌名对不上（归一化后不相等也不互相包含）→ `MISMATCH`，任何源都拒；
2. 有标签且对得上 → 放行；
3. 无标签：`identityStrict` 源**只在被判片段时**拒，整曲放行；其余源放行。

第 3 条是实测逼出来的边界——**真实现场版 `182061798` 同样无标签**，若写成「无标签一律拒」会误杀真实曲目。

`provider()` 新增 `identityStrict`，目前只有星海标记开启（它是唯一被证实「对任意 mid 都返回音频」的源）。

**工具链补记**：`tools/live/run.js` 的 `kwRid` 原来只取搜索结果第一条，实测拿到的是「平凡之路-2018南昌…音乐节现场片段」（本身就是片段），于是「请求一首完整歌」的断言实际在拿片段当样本。改为取 10 条、剔掉片段/现场/翻唱/伴奏/DJ 等、再按歌手命中优先。

**R71（同版收尾）**：`forceQualityProbe` 的未知源从 `Promise.reject("PARAM_ERROR: unknown source id")` 改为 `Promise.resolve({ ok: false, id, quality, reason: "UNKNOWN_SOURCE" })`，只有缺 `id` 才 reject。原因（R71d 已纠正，原写法有误）：业务否定不该用 reject 表达，且只有走到 resolve 分支，`34-breaker-state.js:42-47` 的 `if (!SOURCE_HANDLERS[sourceId]) return false` 守卫才被执行到——reject 在调用前就返回，守卫是死代码。原文称「App 的 `health_quality_retry_miss` 永远不可达」是错的：App 侧每个 querier 的包装都会把一切失败归一成**已 resolve** 的 `{ok:false}`，miss 一直可达；真正打不出来的是 `health_quality_retry_failed`。`34-breaker-state.js:43` 的 `if (!SOURCE_HANDLERS[sourceId]) return false` 也从死代码变回真正的第二道防线（实测：`__nope__` → `ok:false/UNKNOWN_SOURCE`，`suyinKuwo` → `ok:true`，缺 id → `PARAM_ERROR: missing source id`）。

**本版最终产物**：369670 → 378819（K31 标签解析 + 32KB 探针 + `flattenSongInfo` 白名单 + `anchors-contract` 入 `npm test`，sha `9681214e`）→ 378885 bytes（R71，+66）→ 379235（R71d，+350）→ **379380 bytes**（R71e，+145）。

**manifest 已重签到位**：推送后 `sign-release` 于 run `44925546101` 重签并自动提交 `754e996`，manifest 现为 `size 379380` / sha `487606a8` / `keyId k1`，与仓库产物逐字节一致。此前仓库内留的是 K31 时代旧签（`f79472e` / `378819` / `9681214e`）。

**R73（CI 竞态）**：首次推送 run `44924159855` 的 `sign-release` 推送失败——`docs-audit` workflow 并发写了 master（`bfdb804`），`git push` 报 `! [rejected] master -> master (fetch first)`，整条 CI 红、manifest 没更新。修法与 probe 写回、`docs-audit.yml` 同口径：push 前 `git fetch origin master` + `git rebase origin/master`，失败才判红。修后 `963dbce` 触发的 `44925546101` 全绿。

**同版附带：`tools/live` 真宿主桩四红清零（`tools/live/run.js`）**

云端无设备时 `tools/live` 是最接近端到端的路径，但它长期 `l1l4 = 10 通过 / 4 失败`，四个红里三个是断言自身过期：

| 断言 | 原判据 | 为什么红 | 改法 |
|---|---|---|---|
| L1-2 | `meta.length === 3` | `health` 元信息键已从 3 增到 5（`_fallbackPlatform`、`_memory`） | 改为 `>= 3` 并打印实际键 |
| L2-4 | 数外呼 `(ce - cd) > 0` | toggle 取到 `wyOuter`（只有 wy），`clearSourceLedger` 按源所属平台前缀删 `fail_${platform}`，`fail_kw` 天然留着；旧判据数外呼还会被 successCache 命中干扰 | 改为 ①只挑 `platforms` 含 kw 的源 ②直接看 `getFailCachedEntry(failKey)` 是否为 null |
| L4-1 | 要求 `PREVIEW_FRAGMENT` 或含「试听版」 | 样本《八千里路明月照》无 id/hash，先撞 `PARAM_ERROR`，根本走不到片段判定 | 显式 `⏭` 跳过并写明原因（不冒充通过）；同时把「如实降档」也纳入合格 |
| L4-5 | 不存在歌必须 `NOT_FOUND` | 样本无 id，handler 直接抛 `PARAM_ERROR`（缺 id），测不到「不能被交付」 | 补一个格式合法但查不到的 `id: '999999999'` |

改完 `l1l4` **13 通过 / 0 失败**；`l5` **9/1**（唯一失败是 `huibq` 的 503，已知）；`l6l7` **5/0**。

**顺带查出一个真缺陷（定金 K30，未修）**：`l1l4` 的 L3-4 连点 5 首，`七里香`/`平凡之路` 报 `PARAM_ERROR: 所有源均失败`，而 `err.detail` 是 `RATE_LIMIT/RATE_LIMIT/RATE_LIMIT/PARAM_ERROR/PARAM_ERROR`。根因：`xinghaiBackendGetUrl` 这类「只按 mid 出链」的源在 `songInfo` 无 id 时抛 `PARAM_ERROR`（源自身能力不足），而 `CODE_RANK` 给 `PARAM_ERROR` 排 2、`RATE_LIMIT` 排 1，`admit({stage:'fallback'})` 取 rank 最高 → 整个平台结论被写成「参数错误」，App 会把上游限流当参数问题而不重试。单测已验证 `admit` 本身正确（只喂一条 `RATE_LIMIT` 时返回 `RATE_LIMIT`）。修法方向记录在 `KNOWN_ISSUES` K30。


## 2026-11-21 · v9.1.5：失效源退役标记（suyinQQ / suyinMigu / huibq）

**性质**：只改 `src/core/35-source-switch.js` 的注释，不改任何行为、不改链、不改阈值。产物因注释进包从 366678 变 367386 bytes，按发布口径升版本。

**三条定案证据（2026-11-21 实测）**

| 源 | 端点 | 结果 | 结论 |
|---|---|---|---|
| `suyinQQ` | `https://oiapi.net/api/QQ_Music` | `404` + `code -13001`「接口不存在或已下线」，`br=4/5/7` 三档响应完全一致（296/130/51ms） | **端点级下线**，不是歌级 404。原注释「11-11 实测 HTTP 403」已被上游演进覆盖 |
| `suyinMigu` | `https://api.xcvts.cn/api/music/migu` | `200` + body `code 502`「咪咕搜索接口均不可用（服务器 IP 可能被咪咕限制）」，《海阔天空》《晴天》两首一致（162/140ms） | 上游中转 IP 被咪咕限，非我方问题。`reviewAt` 保持 2026-11-26 |
| `huibq` | 同源 kw / wy | `HTTP 503`（1424ms / 915ms） | 与 11-20 关闭时一致，保留默认关闭；函数在，接口恢复改 `true` 即复活 |

**一处必须澄清的误判路径**：`oiapi.net/api/Migu` 同样返 404 `-13001`，但 `suyinMigu` 的上游是 `api.xcvts.cn/api/music/migu`（`src/core/30-suyin-extra.js:60`），**两者不是同一条链路**。拿 `oiapi.net/api/Migu` 的 404 给 `suyinMigu` 定案会得出错误结论。

**同域存活面**（用于判断是整站还是单端点）：`/api/Kuwo` 200 `code 1`、`/api/Music_163` 200 `code 0` 获取成功、`/api/QQ_Music` 404、`/api/Migu` 404。前两个是 `suyinKuwo` / `suyin163` 的现役上游，均健康。

**为什么不加 `retired` 字段**：`SOURCE_TOGGLES` 只有布尔值，`effectiveEnabled`/`runtimeToggles`/健康快照消费方全部按布尔处理；新增字段会牵动 `schema-parity`、Y9/Y16 provider 契约与快照结构，风险远大于「注释表达清楚」的收益。故标记落在注释，代码保留。

**验证**：`source-audit --quick` **15/15** 全可用；`probe` 三源状态与上表一致。


## 2026-11-21 · v9.1.4：按平台音质上限 + 探测曲目修正（阶段 3）

阶段 3 动产物，所以必须先认一件事：**`lx-source.js` 是 `src/00-header.js` + esbuild 的构建产物**，直接改产物下次构建就被覆盖。三处改动都落在 `src/`，重建后才生效（366,678 bytes）。

- **`ikun` 按平台拆音质上限**：新增 `maxQualityByPlatform`，kw 保持 flac、**wy 降到 320k**。实测 wy 三档全返 `audio/mpeg`，原来全局声明 flac 会让 wy 的 flac 请求把它选进候选、必然降档。`maxQuality` 仍保留全局值供契约校验与上报。链层三处按档位过滤（`22-chain.js` 建链 / 候选 / 计数）改为「平台上限优先、否则回落全局」。
- **`juheTx` 从 flac 下调 320k**：这里要纠正一个此前的说法——**不是「没校验」，而是「校验到了但没改声明」**。交付闸门 `wrapExecute` 一直在验，flac 档收到 mp3 会写 `deliveryQualityMap`、打日志「实交付音质与请求档不符」、并 `noteQualityDowngrade`；App 侧 `qualityFromDelivery` 也会显示真实档位。真正的问题是能力声明写着 flac，于是它被排进 flac 候选却永远给不了。下调后 `tx/flac` 链只剩 `suyinKuwo`。
- **wy 探测曲目换成《海阔天空》**：原 `PROBE_163_IDS = ["2652820720","347230"]`，实测第一个 id 在 `oiapi.net/api/Music_163` 返回的是「晴天(深情版)/Lucky小爱」**翻唱版**；用网易云官方搜索「晴天 周杰伦」出来的也全是翻唱——**网易云没有周杰伦版权**。也就是说，`probe-songs.js` 里「五平台统一用《晴天》271 秒」这个前提在 wy 上从来就不成立，一直拿翻唱版冒充原版在探测。改为实测确认的《海阔天空》/ Beyond（id 347230，326 秒），`PROBE_163_IDS` 收敛为单 id，`buildProbeConfig` 两处 `handlerSong` 同步，新增 `expectSecOf(platform)`（wy=326s、其余 271s）。
- 连带同步：`chain-golden.json`（version→9.1.4、wy/flac 去 ikun、tx/flac 去 juheTx）、`package-lock.json`、`legacy.js` 加载日志版本号、冒烟测试 T21 与 QP10。

**验证**：provider 契约 **16/0**；冒烟测试 **67 组**全过；`quality-policy-v2` **12/0**（QP10 原本测 `tx/flac` 的「非唯一源」，改后该链只剩一个源，已换到 `kw/flac`）；`f-repo` **57/0**；`docs-audit` 硬失败 0；`self-check` 通过（`@version=9.1.4`）；`npm test` 全量 exit 0（V 组 133/0、S 组 27/0）。实跑 `source-audit --quick` **15/15**，`ikun` wy 与 `juheTx` 均返 `audio/mpeg` 与新声明一致；`probe` 里 wy 期望值已是 326s（实际返 30s 试听是网易云免费链限制，判「仅试听」并由交付验真换源）。

**签名**：本地无 `LX_SIGNING_KEY`，产物 sha 由 `b8144361` 变为 `82ac6458`，`Z10` 已标注「待 CI sign-release 重签回写」，推送后由 CI 补签。

## 2026-11-21 · 阶段 2：上报数据补齐音质维度（App + telemetry + 云端聚合）

先说被推翻的判断：之前把 `recent_events` 里的「历史事件重复出现」记成 App 的窗口过滤缺陷，**是错的**。每份摘要都是「最近 24h」滑动窗口，b171（01:25）与 b185（09:17）重叠 16 小时，8 条同时间戳事件同时落在两份里；App 侧 `buildDigest` 的去重一直正常，重复产生在云端把两份直接相加这一步。

- **App 侧补三个维度**：`DigestEvent` 声明 `quality`（采集端本来就有 `quality`，只是接口没声明、聚合时被丢）；`probe`/`play` 各加 `by_quality`；顶层加 `source.version`（取 `active_source_version`，与设置页导出证据同一个键）；`recent_events` 每条加 `q`，去重键也补上档位。
- **为什么要 `by_quality`**：只有 `by_source` 时，128k 通、flac 实返 mp3 这种降档虚标在源维度是 100% 成功，在档位维度才是 0%——混在一起等于把最该抓的问题藏起来。
- **telemetry 侧不是"加字段就生效"**：`digest.schema.json` 顶层、`probe`/`play`、`recent_events` items 三处都是 `additionalProperties: false`，`ingest-digest.js` 另有 4 处白名单（顶层 / `validateCount` / `recent_events` 条目 / `source` 子结构）。只改 App 不改 telemetry，新包摘要会被以「含未知字段」拒收，且从回执看不出是版本不兼容。两处已同步，key 长上限按 `by_quality` 12 字符、`source.version` 32 字符设定。
- **云端补齐两处缺口**：`health-daily.js` 原来只汇总 `probe.by_source`，**播放侧源维度从未被汇总**（放不出来时看不出是哪个源），新增 `play.bySource`；旧包缺 `by_quality` 只跳过、不补零，避免把「无音质信息」算成失败。
- **窗口重叠重复计数**：`pull-device-digests.js` 原来只按 `设备|generated_at` 去重，同设备同日两份摘要直接相加。改为按「设备 + 北京日」只留当日最后一份——摘要无事件级明细，无法精确去重，这是可接受近似。

**验证**：App 摘要契约 9 → **12 条，12/0**；14 个健康相关脚本全绿（含跨仓往返 4/0，需 `LX_SOURCE_ROOT` 强制跑）；`tsc --noEmit` rc=0；telemetry `node --test` **9/9**（旧格式仍通过）；四种样本实测「新格式通过 / 旧格式通过 / 多余键+超长 q 拒收 / `total=5000` 拒收」。

## 2026-11-21 · 巡检阶段 1：补三处盲区（只动 `scripts/**`，不改产物）

上一轮 13 源实测（见 `docs/SOURCE_CAPABILITY.md`）暴露出巡检自身的三处盲区，本阶段全部修掉：

- **多平台源只测第一个平台**：`source-audit.js` 的 `--quick` 分支原来取 `(h.platforms || [])[0]`。`suyinKuwo` 声明 kw/wy/tx/mg/kg，且在 `tx:1`/`mg:1`/`kg:1` 都是链首位，这三个平台的首选源此前从未被巡检覆盖。改为逐平台各测一条，`total` 由 11 升至 15。
- **payload 固定测 128k**：`probe.js:runPayloadCheck` 原来把 `quality` 写死 `'128k'`，声明 320k/flac 的源高档位从未验证。改为按 `SOURCE_HANDLERS[src].maxQuality` 逐档抽测，主结论仍以 128k 为准，高档结果落到 `qualityMismatch` 标记。
- **可播判定不看 content-type**：`rangeOk` 原来只认状态码，flac 请求收到 `audio/mpeg` 照样判 `PLAYABLE`。新增 `QUALITY_MISMATCH` 态（仅对 flac 档判，128k/320k 同为 mpeg 无法从 content-type 区分，强判会误报）。
- **`kwplay` 直链判定误伤**：原实现在整串 URL 上搜 `kwplay`，而酷我 CDN 直链带 `source$kwplayerhd_ar_1.1.4.5_...` 参数，导致 `helloworldKw` / `changqingVip` / `ikun` 的普通 CDN 链接被判成"kwplay 直链"跳过 Range 验真（实测长期 `playable=skipped`）。改为只在 `origin + pathname` 上匹配。
- `chain-sample.js` 保留上游 `msg`（原来只留 `code`），`helloworldKw` 连续五天的 `NOT_FOUND` 终于可分因。

**验证**：`source-audit --quick --json` 15/15 全通（`helloworldKw`/`changqingVip`/`ikun` 由 `skipped` 转 206）；`probe --reps=1` 抓到 `api.music.lerd.dpdns.org` 的 `flac 档实返 audio/mpeg` 并写入 history；`chain-sample` 产出带 `msg` 字段；`docs-audit` 硬失败 0；`npm test` 第三轮 U~Z 56 通过（唯一失败项 `docs/CHANGELOG.md` 缺首行 H1，已修）。

**影响面**：只动 `scripts/source-audit.js`、`scripts/probe.js`、`scripts/chain-sample.js`，`lx-source.js` 产物与 `src/**` 零改动，不升版本号。

## 2026-11-21 · 新增 `docs/SOURCE_CAPABILITY.md`：13 源能力实测矩阵

- 逐源逐档实测 46 组样本（13 源 × 平台 × 128k/320k/flac），对返回 URL 发 `Range: bytes=0-1023` 验真。可用 10 / 失效 3（`huibq` 503、`suyinQQ` 404、`suyinMigu` NOT_FOUND）。
- 记录两处**音质虚标**：`juheTx`(tx) 与 `ikun`(wy) 的 flac 档实际返回 `audio/mpeg`。
- 确认 `suyinKuwo` 是**按歌名搜索型**（`lx-source.js:2794` 无 platform 参数、缓存键固定 `"kw"`），实测三个不同平台 id 返回同一条 URL；其“5 平台”语义为兜底，非精确取链。
- 记录 `xinghaiBackend` 三档全部 `302 → 206`，终点落 `bd-er.kuwo.cn`；证书正常（Let's Encrypt，`Verify return code: 0`）。
- 记录 `PROBE_163_IDS`（`2652820720` / `347230`）与探测声明曲目（晴天/周杰伦）不符，实测分别返回「晴天(深情版)/Lucky小爱」与「海阔天空/Beyond」。
- 附复现命令（单档用 `source-audit --quick --json`，多档用文档内附的临时 mock 脚本）。
- 只新增文档，`lx-source.js` 产线与 `scripts/**` 零改动。

## 2026-11-21 · 清空巡检与真机上报数据，重置观测基线

- 删除 `docs/chain-sample.jsonl`、`docs/probe-history.jsonl`、`docs/device-digests.jsonl` 与 `docs/health-daily/`（33 份），同步清空 `lx-telemetry` 的 `digests/*.jsonl`。
- 原因：历史数据横跨 b147~b185 五个 App 版本、两种采集口径，`PARAM_ERROR` 仅存于 b147/b156 却被算进当前状态（实测 48% 为跨版本混算产物）。
- `scripts/docs-audit.js` 新增 `RUNTIME_DATA` 白名单，允许这四类运行时数据暂缺；只豁免正向检查，反向「存在但未登记」仍报红。清空后 `docs-audit` 硬失败由 1 转 0。

## 2026-11-21 · CI 并行化：审计门禁拆出 test-fast

- `ci.yml`：把串在 `test-fast` 里的 5 个审计 step（L3 / L4 / L4.1 / L4.2 / L4.3，合计约 106s）拆成 `audit-a`（L3 + L4.1 + L4.2，本地实测 54s）与 `audit-b`（L4 + L4.3，实测 61s）两个并行 job，与 `test-fast` 同时跑。
- 43 个 audit 脚本覆盖数不变（拆前 43/43、拆后 43/43，已用差集复核）。
- `sign-release` 与 `purge-cdn` 的 `needs` 同步加入两个新 job，避免「审计红但照样签名/purge」。
- 实测墙钟：拆前 `lx-source CI` 2m51s（`test-fast` 2m34 为长尾），拆后按本地实测推算约 1m30s。

| **v9.1.4 巡检链重构：口径单一真相（2026-11-20，本地单提交待推送，不改产物）** | 逐行通读 5 个巡检脚本 + 3 个共享库（1609 行）后重构，修 3 条 P0。**①口径断裂（致命）**：`probe.js` 写历史时 `ok` 只记"这一次裸 HTTP 探测成不成"，payload 二次校验只落在 `payload` 字段，而 `health-daily.js` 判定只看 `ok` —— 实测历史 1414 条里有 90 条 `ok:true`+`payload:false` 的矛盾记录，同一次巡检 `README_HEALTH.md` 写 `suyin163 → PAYLOAD_NO_URL 失败`、同日 `docs/health-daily/2026-11-20.md` 却写 `94.3% 正常`，v8.5 引入取链校验的核心价值整条丢失。现 `ok` = 端点级最终结论（`httpOk && payload`），并新增 `httpOk`/`httpReason` 保留 HTTP 层原始事实，便于区分"端点死了"与"端点活着但取不出链"。**②三套成功率口径**：天级（probe 聚合）/探测级（health-daily）/README 列名混用，同一端点同一天必然两个数字 → 统一为**探测级**（`rateRaw` 点估计 + `wilsonLow` 判定），天级只保留「可用天」辅助列。**③param 类假绿**：5 个带 `{id}`/`{level}` 模板的端点在 `extractEndpoints` 里被跳过、却仍被 probe 真去 GET，服务器当普通请求返回 200/302 就被记成 ✅ 可用（实测 `musicapi.haitangw.net` 200、`music.163.com/song/media/outer` 302）→ 现 param 类一律「⚪ 不适用」，不计入可用、也不再显示成功率（否则同一行「不适用」配「100%（36/36 次）」自相矛盾）。**结构收敛**：新增 `scripts/lib/history.js`（归一化/读写/窗口统计/Wilson 单一实现，probe 与日报共用，删掉两边各一份的约 80 行重复）、`scripts/lib/probe-songs.js`（五平台《晴天》271s 单一真相，替代 4 份手写歌单）、`scripts/lib/source-host.js`（provider 驱动取链，替代 `PAYLOAD_CHECKS` 里的第 4 份手写 `getUrl`——`suyin163` 的 legacy 早已修成三形态兼容，探针却仍只认 `data[0].url`，于是"源修好了、巡检还报 `PAYLOAD_NO_URL`"）；`PAYLOAD_CHECKS` 从 9 条手写取链降为 9 条 `{key,src,plat,expectSec}` 声明，异常码直接透传源自己的 `NOT_FOUND`/`SERVER_ERROR`。**legacy 隔离**：旧口径记录整体标 `mixedProviders`，只留作证据、不参与成功率与连续性统计——否则新口径上线要背 7 天历史包袱（实测 suyin163 今天 payload 已通过，却被 32 条 legacy 记录把 7 日成功率拉到 13.5%、判「需处理」）。**其他缺陷**：`consecutiveFail` 改全历史（旧值被 7 天窗口锁死，最大 7，与 escalated 阈值 7 卡死）；`--assert-samples` 阈值改 `results × REPS`（旧硬编码 `×2`，`--reps=1` 必然误红）；关闭源不再发真实取链 + 下 1KB 音频；工具类端点从「正常/观察」表降为表后脚注（旧实现把 wyLyric/wyDetail/kuwoSearch 算进"正常"，读者会以为有 8 个源健康）；`pull-device-digests` 的 `KEEP_DAYS=60` 从未参与过滤却照它打印"保留 60 天"（删）；README 表格锚点缺失改为 exit 1（旧实现正则不匹配就静默跳过）；`git add` 补 `README.md`（V14/V15 已漏过）；`probe.js` 结尾先排空 stdout 再 exit（旧进程写完产物仍挂 11 分钟不退出，CI 会一路等到 job 超时；裸 `process.exit` 又会截断日志，实测只剩一行）。**仅试听降级（2026-11-20 用户口径）**：juheTx 对 VIP《晴天》稳定返回 **60.1s / 960887B** 试听片段，而其上游对 10 首免费歌（含 `payplay=0` 的经典老歌）**全部 `NOT_FOUND`**——把探测歌换成免费歌只会让它从"仅试听"变成"完全失败"。故把"仅试听"从"失败"降为**可用但受限**：`ok:true` + `fragment:true` + 实际时长，`README_HEALTH` 显示 `🟡 可用（仅试听 60s/271s）`，日报单列「仅试听（能力受限，不影响用户）」段且**不进「需处理」**——依据是音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT` + 3KB/s 体积下界）会拦截片段并继续换源，用户根本听不到。**验证**：真实 `probe --reps=1` 三轮（`suyin163 OK` payload 通过、`juheTx` 判 `🟡 可用（仅试听 60s/271s）`、可用 **10/12**）；`docs-audit` 0 待处理、`self-check` 通过、`v9-gate[fast]` 通过、`tg-truth` 口径全一致、`f-repo` 57/0。**影响面**：只动 `scripts/**`、`test/audit/f-repo.js` 与 `.github/workflows/ci.yml`，`src/**` 与 `lx-source.js` 产物零改动，故不升版本号。 | 2026-11-20 |
| **Z10 签名 manifest 判据修正：无密钥环境放行待重签（2026-11-20，本地单提交，不改产物）** | 修 v9.1.3 推送后 CI `test-fast` 的 L4 硬红。`f-repo.js` 的 Z10 要求 `lx-source.js.manifest.json` 的 size/sha256 与产物一致，但 `sign-release` 是 `needs: [test-fast]`，而 test-fast 不注入 `LX_SIGNING_KEY` —— 改产物后本地签不出新 manifest，形成**死锁**（Z10 红 → sign-release 不跑 → manifest 永远旧）。**修法**：Z10 拆成两级 —— ①硬性（不变）：manifest 必须入库、被 git 跟踪、未被 `.gitignore` 忽略；②一致性：`process.env.LX_SIGNING_KEY` 存在时必须 size/sha256 双匹配，不存在时放行并在 detail 标注「产物已变更，无签名密钥，待 CI sign-release 重签回写」。**红绿双向**：无密钥 → `第三轮 57 通过 / 0 失败`（标注待重签）；注入假密钥 → `56 通过 / 1 失败`（“有密钥环境必须重签”），证明放行只对「无密钥」这一维生效，不是把断言废掉。**影响面**：仅 `test/audit/f-repo.js`，`src/**` 与 `lx-source.js` 产物零改动，不升版本号。**闭环**：test-fast 转绿后 `sign-release` 用真实密钥重签并 commit 回写 manifest（`[skip ci]`），仓库最终一致。 | 2026-11-20 |
| **签名 manifest 入库 + 发版流程闭环（2026-11-19，本地单提交待推送，不改产物）** | 修 App 端「手动更新音源走验签链」的落地缺口：**jsDelivr 不服务 GitHub Release assets**，manifest 若只放 Release，兜底通道根本拉不到 → 验签链在 CDN 路径必然失败。**改法**：①`.gitignore` 放行 `lx-source.js.manifest.json` 并入库当前 v9.1.2 的签名 manifest（322B / sha256 `d406bef1…` / size 364735，与产物三项交叉核对一致）；②`scripts/sign-release.js` 删除 `signedAt` 字段——manifest 唯一的非确定性字段，入库后会让「每次签名 → 提交」产生无意义的每日变更；③`ci.yml` 的 `sign-release` job 加 `permissions: contents: write` + 签名后自动提交 manifest 回 master（提交信息带 `[skip ci]`，push 失败 exit 1 并提示手工提交，不再静默）；④`purge-cdn` 改为同时刷新 `lx-source.js` 与 `lx-source.js.manifest.json` 两个 URL——只刷一个会形成「脚本新、manifest 旧」的错配，App 侧必然验签失败。**验证**：用 App 内置公钥 k1 对入库 manifest 与产物验签通过（`✅ 验签通过（v9.1.2 / sha256 d406bef1441d…）`），`manifest.sig` 与 Release `.sig` 逐字节一致；删 `signedAt` 后三处核对（size / sha256 / version）仍全部一致。**影响面**：`lx-source.js` 产物零改动（364735 bytes / `@version 9.1.2` 不变），故**不升版本号**。 | 2026-11-19 |
| **v9.1.3 溯音163 接口兼容修复（2026-11-20）** | ①`oiapi.net/api/Music_163` 返回从 `data[]` 变成 `data.items[]`，旧取值恒 `undefined` → `NOT_FOUND`（真机探测 0/6、出链抽样失败，端点层却 94.3% 正常）；取值兼容 `data[]` / `data.items[]` / `data{url}` 三形态 ②本地 `source-audit` **14/17 → 15/17**（suyin163 ✅ 206 audio/mpeg）③`huibq` HTTP 503 属 onrender 冷启动（源码已标 `coldStart:true`），非本版引入 |
| **健康探测冷启动豁免断言（O6a/O6b，2026-11-19，本地未推送，不改产物）** | `AUDIT_PLAN §7` 记「自动关闭 TTL 6h 重启复验」为未闭环项，取证结论：①重启复验语义**已实现** —— `src/core/17-health-check.js:463-464` 的 `shouldAutoOff` 带 `!isColdStart`，冷启动探测失败**不**自动关闭（冷态可能只是进程未唤醒，照常 autoOff 会让每次冷启动都把源关掉，用户侧表现为「重启后源莫名变灰」），`:447-451` 连续探测通过后自动恢复并清 `autoOff/autoOffReason/autoOffAt`；②「TTL 6h」两侧代码均未落地，且恢复依赖探测成功而非时间，**不需要**。缺口因此转为测试护栏（`test/audit/e-extra.js` O 段只断言冷启动预热上限，未断言豁免），补 **O6a/O6b**：O6a 冷启动源 `huibq` 连续 2 次探测失败 → `autoOff=false` / `offReason=null`；O6b 对照非冷启动源 `suyinKuwo` 同样 2 次失败 → `autoOff=true` / `AUTO_OFF_PROBE`（证明豁免不是「autoOff 整体失效」）。**红绿**：变异删掉 `!isColdStart &&` → O6a 红、O6b 仍绿（91/1），还原后 **92/0**（原 90，+2）。**影响面**：仅 `test/audit/e-extra.js`，`src/**` 与 `lx-source.js` 产物零改动，不升版本号；该脚本已在 `ci.yml:97` 执行，断言自动进 CI。 | 2026-11-19 |
| **v9.1.2 门禁与断言加固（P1 修复 9 条，2026-11-19，本地未推送）** | ①`docs-audit` 有 🔴 即 exit 1（此前恒 0，假绿）②`verify-real-platforms` / `verify-real-platform-chains` 加 `--require-all-ok`（默认保持诊断语义）③`sign-release` 加 `--require-key`，ci.yml 缺钥显式失败（`ALLOW_UNSIGNED=1` 才降级告警）④`v9-gate --group fast` + `equiv-snapshot --fast` 进 test-fast；App 稀疏检出（`_app`）后跑 X/P 跨仓校验，三处脚本支持 `LX_APP_DIR` 覆盖⑤`tools/live/run.js` 清理 4 个退役源 id，L6 组改按「源×档」计熔断（同档连打 3 首）⑥`12-provider-contract` tx 行三源口径与 `SOURCE_REGISTRY` 同步，`reviewAt` 回填 2026-11-18⑦`a-static` B6 改为「异步拒绝必须落在产物 ERROR_CODES 枚举」⑧`b-logic` C10 加外呼上限 ≤ 4⑨`package.json` 新增 `test:stress` / `test:mutation` 可发现入口；mutation 在 push（src 变更）跑 fast 子集 |
| **READTHROUGH 补 33 个 core 模块结论 + 口径统一（2026-11-19，本地未推送，不改产物）** | 台账里 `src/core/` 33 个模块的结论列全是 `====` 占位符（声称「逐行通读」但无结论），无法用于回归判断。**修法**：33 条全部补为「职责 + 导出面 + 已知缺陷编号（B0x-00x）」，读源码时同步修正 5 处过期行数（`13-chain-helpers` 198→216、`17-health-check` 835→844、`25-handlers` 537→547、`33-cross-cache` 40→47、`lx-source.js` 7,071→7,097），并补 18 个错误码（原写 16）。台账口径统一到 `docs-audit` 机器口径：文件数 **185 登记单位**（= 211 tracked 文件 − `docs/health-daily/` 27 + 整目录 1，见 `AUTO_GEN_DIRS`）、总行数 **57,766**；`HEAD/版本` 行从「当前工作区 v8.16.1 + 记录 HEAD ddbcc44（v9.1.1）」的自相矛盾改为「当前工作区 **v9.1.1**、产物 **7,097 行 / @version 9.1.1**」。**验证**：`docs-audit` 自动修复 3 项后 `--dry-run` 待处理 **0 项**；`tg-truth` 口径全一致；`f-repo` **56/0**。 | 2026-11-19 |
| **24 个 audit 脚本接入 CI（2026-11-19，本地未推送，不改产物）** | `test/audit/` 下 43 个脚本此前只有 19 个进了 `ci.yml`（L3 4 个 + L4 14 个 + L5.2 1 个），其余 24 个从未在流水线里跑过——含 14 个 `health-*`（状态机 v2 / 统一资格 / 开关权威拆分 / 按档熔断 / 健康联动不变量 / 取链摘除 / scoped 清账 / 探测 Batch2 / 探测保真 / 探测三值 / 持久化 v2 / 假时钟调度 / 快照时间 / 迁移事件）与 `readthrough-fixes`（RF1~RF21）/ `y-provider-contract`（Y1~Y16）/ `quality-policy-v2` / `quality-truth` / `v-eligibility` / `z-cancel` / `s-source-lifecycle` / `aa-p3-persist` / `budget-admission` / `tg-truth`。**修法**：在 L4 之后新增三个 step——L4.1（7 个健康族①：44 条断言）、L4.2（7 个健康族②：58 条）、L4.3（10 个质量/契约/生命周期/预算/口径：120 条），合计 **222 条断言**全部进 gates。**实测**：24 个在干净环境（`node_modules` 为空、纯内置依赖）全部 **exit 0**；改完复跑元审计确认无自伤——`f-repo` **56/0**（X7「CI 引用的脚本全部存在」仍绿）、`tg-truth` **口径全一致**（G13/G17/G18 不受影响）、`g-meta` **16/0**；`ci.yml` YAML 解析通过。**影响面**：仅 `.github/workflows/ci.yml` 与 `docs/TESTING.md`，无 `src/**` 与 `lx-source.js` 产物变更，故不升版本号。 | 2026-11-19 |
| **门禁自检缺陷修复（P0×2，2026-11-19，本地未推送，不改产物）** | 修正两处「门禁写了但永远绿」的自检缺陷：**①`ci.yml:264` escalated 标签读错字段** —— 读 `s.rows`，而 `health-daily.js:438-441` 顶层只产出 `handle`/`watch`/`fragment`，`rows` 仅存在于 `chainSample.rows` → `(s.rows\|\|[])` 恒空，「连续 ≥7 天未恢复打 escalated」分支永不触发（11-15/11-16 已出现 7 连失败却未打标）。改为读 `s.handle` 并去掉冗余的 `r.bucket==="handle"` 判断，同时补 3 行字段口径注释。**②`test/stress-test.js` S4b 判据恒真** —— `after \|\| total() > 0` 中 `total()` 是自 `fresh()` 起的累计外呼计数（S4 前段已发 10 次），右操作数恒真，限流窗口永不恢复时仍 PASS。判据改为只看 `after`，`total()` 降为 detail 输出。**验证**：历史 JSON 逐日对照（11-12/13/14 maxCf=4/5/6 两判据均不触发；**11-15/11-16 maxCf=7 老不触发·新触发**；11-17 handle 为空；11-18 maxCf=3 均不触发）；S4b 两场景最小复现（窗口永不恢复：旧 PASS 假绿 / 新 FAIL 正确；窗口恢复：两者都 PASS）。**影响面**：仅 `.github/workflows/ci.yml` 与 `test/stress-test.js`，无 `src/**`、无 `lx-source.js` 产物变更，故不升版本号。 | 2026-11-19 |
| **v8.16.4 播放摘除档位归因（疑-31，2026-11-17，本地单提交待推送）** | 通读报告登记的观察项「`reportPlayback` 的 `playDeadStreak` 只按 sourceId、无档位维度」经取证确认**是真缺陷**：①`reportPlayback` 收到 `{sourceId, quality, ok:false, code}`，失败走 `recordFailure(...,{playbackOnly:true})` → `bumpPlayDead(sourceId)`，**quality 被整条丢掉**；②`isPlayDead(sourceId, quality, consume)` 只读 `playDeadStreak/deadline/trial`，完全不看 quality（注释「半开只放一个/源」是有意设计）；③成功解除只在 `recordSuccess{playback:true}` 且 `playDeadStreak>0`，但摘除期内 `preGate` 已被 `isPlayDead` 拦，**用户无法通过正常播放来自证恢复**。后果：App 侧唯一失败码是 `PLAYBACK_ERROR`（`player/service.ts:142`），高档（flac24bit/flac）因解码器/大文件播放失败 3 次，就会把该源 **所有档**（含 128k 保底）摘 5 分钟，表现为「换个音质也没声」。修法（保留「playDead = 真实播放失败、源级摘除、半开一个/源」的设计意图，只补归因维度）：**a)** 新增 `playDeadQuality`（sourceId → 触发档）；`bumpPlayDead(sourceId, quality)` 首次记录、**跨档置 `"*"` 哨兵表示源级**（此后不豁免任何档，直到真实播放成功清零）；**b)** `isPlayDead()` 在 `deadQ && deadQ !== "*" && 请求档 !== deadQ && 该档 success>0` 时返回 `false`（放行且**不消费 trial**，半开唯一试探仍归触发档）；**c)** 解除与清账同步删归因（`recordSuccess{playback}` 清零、`clearSourceLedger` 清理）；**d)** 健康快照 `playDead` 增 `quality` 字段并回填（旧快照无该字段 → `null` → 按源级处理，行为不弱于旧版）；**e)** 取链失败路径 `recordFailure` 也带 `quality`（同档连续失败才算该档原因）。**红绿**：`readthrough-fixes` 增 **RF21**（触发档仍拦 / 其他有成功史档不连坐 / 无成功史档不豁免 / 跨档失败不豁免 / 快照必须带 quality），先跑 **20 passed / 1 failed**（`playDeadQuality` 不存在）→ 修后 **21/0**；`y-provider-contract` **16/0**。**版本**：`@version` 8.16.4（`src/00-header.js`、`src/legacy.js`、产物）、`package.json`/`package-lock.json`、`HEALTH_STATE_SOURCE_VERSION="8.16.4"` 且接受列表追加（兼容 8.14.1~8.16.3）、启动日志；`chain-golden.json` 重建。实跑：`readthrough-fixes` 21/0 · `y-provider-contract` 16/0 · `verify:bundle` 8/0 · `source-inventory --check` 通过 · `npm test` rc=0 · 产物 **6083 行 / 320161 bytes** / md5 `50431e1a1a578b1b062645b496afad11`。 | 2026-11-17 |
| **v8.16.3 本地拦截码收口（2026-11-17，本地单提交待推送）** | 按 `docs/archive/READTHROUGH_v8.16.2.md` 结论修掉 1 条真缺陷 + 1 项码级收口 + 1 条防漂移门禁：**①R-13（真缺陷）** `skipReason()` 旧实现调 `computeEligibility(..., {runtime:true})` 未带 `peekRuntime`，落到 `canExecute` 的可写分支——遇到「`state:"open"` 且冷却已满」的档位时，`canExecute` 会把它推进成 `half-open` 并置 `trialInFlight=true` 返回 `false`，于是「只读地问一句为什么跳过」就把该源该档 60s 内唯一的一次半开试探名额烧掉，随后所有真实取链被 `rejectHalfOpenInFlight` 拒绝。修法：加 `peekRuntime:true`（走只读分支，只读冷却/限流/在飞状态，不写状态机），并留注释说明后果；**②`PLAYBACK_FAILED` 升一等码（码级收口）** 它此前只在 `computeEligibility` 与 `wrapExecute` 裸写字符串，`verdictOfCode` 无分支 → 落 `TRANSIENT` → `bumpResolveDead` 自伤，且 `extractErrorCode` 抓不到键、日志被兜底成 `NETWORK_ERROR`（真机「无可用音源：resolve-dead」显示成网络失败）。修法：`ERROR_CODES` 补 `PLAYBACK_FAILED`、`CODE_HINT` 补中文提示、`FAIL_CACHE_TTL_BY_CODE[PLAYBACK_FAILED]=0`（请求没发出去，不写失败缓存）、`CODE_RANK=1`（与网络类同档，聚合时不被抬成业务/交付类）、新增 `verdictOfCode → "PLAYBACK_DEAD"` 与 `ADMISSION_POLICY.PLAYBACK_DEAD={deliverable:false,ttlMs:0,health:"skip",playDead:false,resolveDead:false,sourceCooldownMs:0}`，`applyAdmission` 增 `else if (L.health === "skip") return adm;`（本地拦截不记任何账），`computeEligibility` 两处 `code`、`wrapExecute` 的 `deadErr.code`/message 改用常量；**③`PROVIDER_SPECS` ↔ `SOURCE_HANDLERS` 交叉断言（防漂移）** 源规格存在两份（`src/legacy.js` 的 `SOURCE_HANDLERS` 与 `src/providers/PROVIDER_SPECS`），原有门禁只校验数量与登记，字段级漂移（chain 位次/qualitys/coldStart）无人看住；新增 `Y16` 逐 id 比对 `lifecycle/platforms/chain/upstreamGroup/auth/maxQuality/qualitys/coldStart/reviewAt/name` 并双向覆盖（当前两份规格一致，属护栏）。**红绿**：`readthrough-fixes` 先跑 **18 passed / 2 failed**（RF19 `getBreaker` 不在 `__debug` 报 `is not a function`、RF20 `ERROR_CODES` 缺键）→ 修码+补测试后 **20/0**；`y-provider-contract` **16/0**（Y16 因当时无漂移，首跑即绿）。**版本**：`@version` 8.16.3（`src/00-header.js`、`src/legacy.js`、产物）、`package.json`/`package-lock.json`、`HEALTH_STATE_SOURCE_VERSION="8.16.3"` 且接受列表追加 `8.16.3`（兼容 8.14.1~8.16.2）、启动日志版本号；`chain-golden.json` 重建（version 8.16.3 / sourceHead 见文件）。实跑：`readthrough-fixes` 20/0 · `y-provider-contract` 16/0 · `verify:bundle` 8/0 · `source-inventory --check` 通过 · `npm test` rc=0 · 产物 **6060 行 / 318733 bytes** / md5 `bb4b0df7f1aae6e85ad54eb920b180a4`。 | 2026-11-17 |
| **v8.16.2 推送后 CI 回归修复（同版本，R-12⑦/R-12② 语义修正）** | 推送后云端 `stress-short` 报 **V 组 130/3 红**（V1e / V28e / V39a），本地复现确认是真回归，不是环境差：①**V1e/V28e**：`isAudioPlayable` 改「206 也校验 content-type」后，源侧把「内容不是音频」的 `false` 一律翻译成 `LINK_EXPIRED`（410 死链语义），登录页/JSON 被记成死链；修法新增 `notAudioError()`——状态码正常但 content-type 明确是文本/JSON/HTML 时**带 `NOT_AUDIO` 码抛出**，保留「缺头放行」的宽容度，410 仍返回 false。②**V39a**：`setDurationHint` 旁路一开始只按对象引用存 hint，兜底档传给 `suyinKuwoSearch` 的是 `{name, duration}` 浅拷贝，外层 `originalDurationSec` 读不到 → 时长校验（D-39）静默失效，「声称 1:05:00、实际 60 秒」被放行且标 flac24bit；修法补「歌曲身份键」（hash → 歌名|歌手 → 仅歌名，`boundedMapSet` 控容量），并让 `setDurationHint` 支持 `hh:mm:ss`/`mm:ss` 文本时长（原实现 `Number("1:05:00")=NaN` 直接丢弃）。③RF16 断言随契约收紧为「必须抛 NOT_AUDIO」。实跑：`stress-round4` **133/0**、`npm test` **rc=0（43 脚本 / 49 入口）**、`readthrough-fixes` 18/0；产物 **6045 行 / 317403 bytes**。 | 2026-11-17 |
| **v8.16.2 逐行通读缺陷全修（2026-11-17，本地单提交，待推送）** | 按 `docs/archive/READTHROUGH_v8.16.1.md` 第六节给定顺序修完 R-01~R-12 十二条缺陷（P0 两条）：**R-01** 档位熔断随健康快照持久化（`exportHealthState` 的 `byQuality[q]` 增 `breaker:{state,failureCount,lastFailureTime,trialInFlight}`，`restoreHealthState` 回填；旧快照无 `breaker` 按 `closed` 兼容，`half-open` 收敛为 `open` 且 `trialInFlight=false`）；**R-02** 按**真实交付音质**入账（`wrapExecute` 取 `realQuality` 作 `deliveredQuality` 传给 `recordSuccess`），降档另记 `noteQualityDowngrade`——只给**请求档** `definitiveFail++`，不进 `req`/`success` 分母；**R-03** 播放失败与取链账本分账（`recordSuccess{playback:true}` 跳过 `totalRequests/totalSuccess/totalTime/req/success`，`recordFailure{playbackOnly:true}` 只 `bumpPlayDead` 早退）；**R-04** 快照 `eligible` 改走运行期资格 `computeEligibility(..., {runtime:true, peekRuntime:true, consumePlayDeadTrial:false})`，新增 `platformEligibility` 逐平台 `{eligible,reason,code}`；**R-05** `clearTrialKeys(map, sourceId)` 同时删裸键与历史前缀键（写入侧一直是裸键，旧前缀匹配永不命中）；**R-06** `preGate` 不再消费半开名额，改为全部门禁通过后、`source_attempt` 事件前独占消费（命中抛 `PLAYBACK_FAILED` + `isThrottleSkip`）；**R-07** `gateErr`/`coolErr`/`breakerSkip`/`skipErr` 四处 `throw` 前显式补 `code` 与 `sourceId`；**R-09** 跨平台兜底真可取消（`getUrlWithFallback`/`tryCrossPlatformFallback` 增 `cancelToken`，主链 settle 即 `crossToken.cancel()`），`crossPlatformGraceMs` 进热更新白名单；**R-10** 兜底判据结构化 `crossFallbackPolicy(err)` + `CROSS_NO_FALLBACK_CODES`（删四条中文正则；失败缓存命中不兜底、`RATE_LIMIT` 例外、网络/预算类不兜底）；**R-11** 删 `failEntry.ttl === 0 ? "不缓存" : "缓存中"` 死分支，统一「(缓存中)」并打 `fromFailCache`/`failCode` 结构化标记；**R-12** 七项静态确认：①删 `kwoff` 只读不写死缓存 ②`suyinKuwoSearch` 改 `setDurationHint` 旁路 Map（不再回写 App 桥对象，保住 `attachHealthTrace` 的同一引用）③平台不支持码改 `PLATFORM_UNSUPPORTED` ④见 R-04 ⑤`resolveDead:{streak,deadline}` 进快照 ⑥`createLRUCache` 支持函数 ttl，`successCache` 动态读 `cfg('cacheTtlMs')` ⑦`isAudioPlayable` 206 分支也校验 content-type。**版本/口径**：`@version` 8.16.2、`HEALTH_STATE_SOURCE_VERSION="8.16.2"`、13 登记源 / 11 上链 / 2 观察口径同步到 `src/00-header.js`、`package.json`、`package-lock.json`、README、DEV_GUIDE、ARCHITECTURE、SCRIPTS、AUDIT_PLAN_v10 等。**红绿**：新建 `test/audit/readthrough-fixes.js`（RF1~RF18）先跑 **0/18 全红**（逐条对得上报告条目）→ 修码后 **18/18 绿**；`npm test` 首跑红 `Y9 chain-golden`（版本 8.16.1）→ 重建金标；二跑红 `S14`（`package-lock` 漏改）→ 补 lock；三跑红元审计 M3/M7/M9（新脚本自指字面量 / 入口表未登记 / `process.exit` 无 `require.main` 守卫）→ 三处修补后 **`npm test` rc=0**。实跑：`npm test` rc=0（**43 脚本 / 49 入口**）· `readthrough-fixes` 18/0 · `verify:bundle` 8/0 · `source-inventory --check` 通过（13/11/2）· 产物 **6045 行 / 317403 bytes**。 | 2026-11-17 |
| **每日巡检第一阶段升级（2026-11-17，本地未推送）** | `probe.js` 每端点每次 3 次探测（历史样本 2/日→6/日）+ `--assert-samples`（当日样本 <2×端点判红）；`health-daily.js` 加 Wilson 95% 下限（正常需下限 ≥60%）与「出链抽样」段；新增 `scripts/chain-sample.js` + `source-audit --quick`（启用源各 1 首真实取链，实测 8/11）；告警改滚动 Issue（恢复自动关、连续 7 天打 escalated）；新增 `pull-device-digests.js`（只读公开仓 `lx-telemetry`）+ 日报「真机对照」段；CI 加仓体积软阈值守卫；`tg-truth` 加 G15/G17/G18 |
| **App v1.9.2-b146 内置本仓 `ff97a10`（2026-11-16）** | App Build `43908153668` success，全程 4m26s（Lint 68s ∥ Checks 77s ∥ Android 3m57s → Release 25s），5 APK / vc305；本仓同次 CI 2.6min（`stress-long` 按变更面跳过） |
| **CI 提速：L1.3 压力测试按变更面触发（2026-11-16）** | 新增 `changes` job：`lx-source.js` / `src/**` 未变时（只改 test/scripts/docs）跳过体积最大的 `stress-long`（云端 8m36），schedule/dispatch/release 仍全跑；`purge-cdn` 改 `always()` + 依赖结果判定，避免因跳过的 job 连带不执行 |
| **App v1.9.2-b145 内置本仓 `cae74df`（2026-11-16，已推送）** | App Build `43896413859` success（Checks 50s / Lint 58s / Android 6m58s / Release 49s），5 APK / versionCode 304；该次 Android job 同时是 App `compileSdk 35` 的编译证据。本仓本次只改 `package.json`+docs，`ci.yml` 路径未命中→源仓 CI 不触发 |
| **补 `engines.node`（N-1166，2026-11-16，本地未推送）** | `package.json` 加 `"engines": { "node": ">= 18" }`（纯声明，零运行时影响）；与 `ci.yml` 钉 node 20 一致，避免协作者环境漂移。实跑：`npm test` rc0（42 脚本）、`docs-audit --dry-run` 0 红、`tg-truth` 7/7 |
| **App v1.9.2-b144 内置本仓 `e529ad7`（2026-11-16，已推送）** | App Build #43864636348 success（Lint 1m16s / Checks 1m15s / Android 3m36s / Release 22s），5 APK / versionCode 303；源仓 `npm test` 42 脚本在云端同链通过，与本地判据同源 |
| **计划唯一性 + 4 份计划按版本重维护（2026-11-16，已推送 `e529ad7`，CI #43863896420 success 8m55s）** | 压测计划从 `docs/audit-plans/stress-round5.md` 归位为 `docs/STRESS_PLAN.md`（目录删除）；v9.0 与 round1~5、stress-round4 共 7 份历史计划合并为 `docs/archive/AUDIT_HISTORY.md`（110840 bytes，只读）；`tg-truth` 新增 **G14**（活跃计划各 1 份）；`npm test` 26→42 脚本（并入 CI 的 L3/L4 审计清单，`f-repo` 从此本地就跑）、修 `AUDIT_HISTORY` 多个 H1 与全仓死链；两份计划基线升到 v8.16.1 / App b143。实跑：`npm test` rc0（564 条断言）、`f-repo` 56/0、`verify:bundle` 8/0、`docs-audit --dry-run` 0 红、变异 22 killed/0 survived |
| **v8.16.1 健康态跨版本恢复（HC，2026-11-16，已推送 master + tag `v8.16.1` + Release）** | 用户追问「v1 兼容还有没有用」时查出的真问题：**旧版本健康快照被整包拒绝**，等于音源每升一个版本就清一次用户的熔断/短路账本。取证：`restoreHealthState` 用 `HEALTH_STATE_ACCEPTED_SOURCE_VERSIONS=["8.14.1","8.15.1","8.16.0"]` 白名单，App 侧更早一道 `input.sourceVersion === expectedVersion` 精确相等直接判不符并 `removeData` 物理删除 → 白名单永远走不到，v8.15.1 写的「升级不丢用户已存健康账本」实际没生效。修法：新增 `parseHealthSourceVersion()` + `isAcceptedSourceVersion()`——白名单命中或**数值 ≤ 当前源版本**即接受，未来版本（如 `9.9.9`）仍拒绝，非法版本号仍拒绝；结构校验（`sources/breaker/byQuality/playDead/qualityShortCircuit` 逐字段）继续兜底。App 侧同步：`compareSourceVersion()` 旧版本接受、未来拒绝，并在交给源前把 `sourceVersion` 归一为当前版本。红绿：`aa-p3-persist` A4 先红（`旧版本应恢复，实际 false / sourceVersion 不符`）→ 改后 10/0；App `check_source_health_persistence` 17/0（A8 增 HC-1/2/3）、`check_health_persistence_v2` 9/0。实跑：`npm test` rc=0 · `test/audit` 41/41 rc=0 · `verify:bundle` 8/0 · 产物 5881 行 307,075 bytes。另 `AGENTS.md` 协作规则新增第 8 条：**未推送前一仓只保留一个提交**（推前 `git reset --soft origin/master` 合并，自检 `git rev-list --count origin/master..HEAD` = 1）。**未发版**：`@version` 仍 8.16.0，随下一次 `8.16.1` 一起发布。 | 2026-11-16 |
| **v8.16.0 修 CI 红：require 安全的「环境侧依赖」+ 新增 M9c（R44，2026-11-16，未发版）** | 源仓 `lx-source CI` 连续 3 次 push 全红（含本次 R43 提交），失败点单一是 `test-fast` 的 L4 门禁 `✗ [M9b] build-source.js(rc=1,exit-before-return), verify-bundle.js(rc=1,exit-before-return)`，而**本地 `npm test` 全绿**。定位为「本地有、CI 没有」的环境差：①`scripts/build-source.js` 顶层 `const esbuild = require('esbuild')`——CI 用 `npm ci --ignore-scripts` 装不到 esbuild 二进制，require 即抛（本地已装好，所以永远绿）；②`scripts/verify-bundle.js` 的 B1~B8 断言写在**模块顶层**、并在顶层 `require(DIST)`，`dist/` 是 gitignored 产物，干净检出里不存在（本地有旧 dist，所以永远绿）。修法：①esbuild 改惰性（进 `build()` 内 require）；②`verify-bundle` 全部断言收进 `main()`，只留 `if (require.main === module) process.exit(main().fail ? 1 : 0)` 与 `module.exports = { main }`，直接运行行为与输出不变（`8 passed, 0 failed`、`8 passed/0 failed` 逐条一致）。新增判据 **M9c**（静态、本地可复现）：`scripts/*.js` 顶层（col 0）①`require` 非内置非相对路径的外部包 → 必须惰性；②`require` 的路径变量若指向未入库 `dist/` → 必须进 `main()`。红绿取证（关键：M9b 在**未修版本上本地仍绿**，这正是它抓不到的两类形状）：未修时 `✗ [M9c] build-source.js:13(esbuild), verify-bundle.js:29(DIST->dist)` → 修后 `✓ [M9c] 19 个脚本顶层依赖均为内置模块或已入库文件`；另用两种干净环境直接验证 require 安全：`mv dist` 后 `require(verify-bundle)` → `AFTER_REQUIRE` rc=0，`mv node_modules/esbuild` 后 `require(build-source)` → `AFTER_REQUIRE` rc=0（修前两者分别报 `MODULE_NOT_FOUND` 与 `Cannot find module 'esbuild'`）。实跑：`g-meta` **16/0**（M1~M14 + M9b + M9c）· `npm test` rc=0（0 条 ✗）· `f-repo` 56/0 · `verify:bundle` 8/0（重建产物 306,286 bytes，与入库产物逐字节相同）· `source-inventory --check` 通过 · `docs-audit` 0 红。 | 2026-11-16 |
| **v8.16.0 判否候选复核 + 修探测误报（R43，2026-11-16，未发版）** | `candidate-status.md` 再次把 hyw 报成「🟢 已恢复-可重评」，按 11-15 的重评口径复测：首页 `https://103.79.184.97/` 仍 HTTP 200，但业务 `GET /api/music/url?platform=tx&songmid=0039MnYb0qxYhV&quality=320k` 返回 **HTTP 401** `{"code":401,"message":"需要卡密才能访问，请在请求中携带 key 参数","received":{…,"hasKey":false,"cardKeyRequired":true}}`，页面也仍写「卡密总数 / 登录控制台」→ **付费门，维持判否**。误报根因在探测工具本身：`scripts/recheck-candidates.js` 的 `candidateState()` 只要「首页 HTTP≠502」就判 `recovered`，等于把「站点活着」当「通道可用」。修法：hyw 探测增加业务接口项（`type:'biz'`，不带 key 直取 `/api/music/url`）；`checkHttp` 解析 `cardKeyRequired` / message 识别付费门；判定优先级改为 `paid`（401·403 且自述需卡密）> `recovered`（DNS 通或业务 code 0/200）> `review`（业务 400 或仅首页活着）> `dead`；新增输出状态「⚪ 付费门-维持判否」，不再触发重评提示。脚本再加 4 条内建自检 `RC1~RC4`（自检失败 rc=1），其中 **RC2 守的就是今天的误报形状——仅首页 200、无业务证据必须判 `review` 而不是 `recovered`**；红证为改前实跑输出「🟢 已恢复-可重评」→ 改后「⚪ 付费/卡密门」。另 huanyin 复核：DNS 仍 `ENOTFOUND`、`api.xcvts.cn` 咪咕 200/业务码 400，且该上游已由 `suyinMigu` 覆盖 → 维持观察、无新增量。实跑：`node scripts/recheck-candidates.js` 自检 4/4 · rc=0 · `candidate-status.md` 重生成；`f-repo` 56/0 · `docs-audit` 0 红 · `npm test` rc=0。产品代码零改动，产物与 `v8.16.0` tag 不变。 | 2026-11-16 |


| **v8.16.0 接入晴亮 tx 源（2026-11-15，已推送：master `4d51249` + tag `v8.16.0` + Release 资产 `lx-source-v8.16.0.js`）** | 生态扫描（`ecosystem-scan.js`）报的 4 个候选里，只有 `qingliang` 的 tx 线路经真实取链验证能给**全曲**：5 首矩阵（晴天/稻香/孤勇者/起风了/七里香）全为 `HTTP 206 + audio/mpeg`，按 `bytes × 8 / duration` 折算 **≈320k**，头部 `ID3\x03` 合法标签；取回链**裸请求**（无 UA、无 Referer）同样 206，播放器可直接吃。对照 `xinglan` 主线路 `api.vkeys.cn/v2/music/tencent/geturl` 只给 `quality:"音乐试听"` 的 `RS0` 文件（960,887 vs 全曲 10,792,943，差 11.2 倍），v3 降级 `code:110000/500011` 当前不可用；`feichangdao`/`suyin` 端点全落在我方既有 `oiapi.net`/`api.xcvts.cn`（`suyin` 连 key 都同一个）→ **只接 qingliang 的 tx 一条**。落地：新增 `qingliangTxGetUrl`（`POST https://music.lzmhhh.com/api/music/url`，`id=<songmid>&type=qq`，**必带 `Referer: https://music.lzmhhh.com/`**；缺 mid 直接 `PARAM_ERROR`，绝不兜底成 1 号歌）；超时/重试/竞速/预算/取消**全部交本仓框架**（`raceWithBudget` + `cancelToken`），只留 `QINGLIANG_TX_TIMEOUT_MS=8000` 防悬挂上限，**不复刻候选脚本自带的 3s 内层超时**——两套超时会互相打断，表现为外层预算还剩 5s、内层 3s 先 abort，白丢一次竞速机会。契约：登记源 **12→13**、上链源 **10→11**、观察 2；`qingliangTx` 取 `tx chain 2`（`maxQuality 320k`，不虚报 flac），`juheTx` 因连续 7 天 0% 成功降为 `tx 3`；`SOURCE_TOGGLES` 13 键、探测配置 +1（晴亮用真实 mid `0039MnYb0qxYhV`）、`KNOWN_COVERAGE_GAPS` tx 行改三源；`src/providers/qingliangTx.js` 规格镜像 + `verify-bundle` B3/B4 计数、`endpoint-registry` 端点表 13→14 条、`source-inventory` 预算 13/11。事件白名单**加源码侧运行时守备**（此前只有测试侧判据：S5 解析产物文本要求不含隐私字段名，白名单一旦被改坏，行为层抽样未必覆盖得到）：①新增 `assertEventFieldPolicy()` 并**加载即执行**——白名单含隐私字段（name/url/songmid/account/token…）或重复项直接抛 `CONTRACT_ERROR`，与 Provider Contract 同一条「宁可起不来」策略；②`recordHealthEvent` 不再静默吞未知键——隐私类键记 `privacyDropped`、其余未知键记 `unknownTotal`/按键计数并在首次出现时 `logWarn` 一次（告警上限 20 键），通过 `getHealthEventFieldAudit()` 只读取证；③`s-health-events` 新增 S5b 三条断言（隐私键被丢且计数 / 未知键进名单 / 白名单漂移抛 CONTRACT_ERROR / 顶层调用存在），红证为「未导出 → 不抛 → 无顶层调用」逐条转红后接线转绿。10,000 次写入仍 35ms（守备不拖性能）。另借 xinglan 的 `freeTrialInfo`/`RS0` 思路把接口层试听标记**接上真实生产者**：`trialMarkOf` 原本只有测试直接驱动、生产链路里没有任何地方置 `ctx.trialMark`（打的是「没人会置的开关」），现于晴亮取链处对返回 JSON 与 URL 判一次——`PREVIEW_URL_RE` 补 QQ 试听链结构特征 `/RS\d`（全曲是 `M800`/`M500` 前缀，非猜词），命中即抛 `PREVIEW_FRAGMENT` 并带 `fragmentUrl` 供 B 方案兜底，省一次 Range 且不让 60s 片段冒充全曲；`r-admission` 新增 A3d 三向断言（RS0 链 / `freeTrialInfo` / 正常全曲不得误判），红证为「未导出 → RS0 返 PASS → 接线后 PREVIEW_FRAGMENT」。实证：`verify:bundle` 8/0、`source-inventory --check` 通过、`y-provider-contract` 15/0、`s-source-lifecycle` 14/0、`z-cancel` 11/0、`npm test` rc=0（243 ✓）、`docs-audit` 已修复 0 · 报告 41（仅台账 HEAD 黄灯）。版本 `8.16.0`：`package.json` / `src/00-header.js` / `src/legacy.js` `@version` / `HEALTH_STATE_SOURCE_VERSION`（兼容 8.14.1、8.15.1）/ 产物 5863 行 306286 bytes；App 侧 `MUSIC_SOURCE_GUIDE` 同步到「豆包定制 v8.16.0」。 | 2026-11-15 |

| **v8.16.0 通读收尾（R42，2026-11-16）** | 补读最后两个未逐字读的生成物：`docs/health-daily/2026-11-16.md|json`（47+65 行，bot 当日新生成；口径与 11-08 起新口径一致——参与判定 10 / 登记 17、需处理只有 `juheTx` 429 连 7 天、`suyin163` 与 `huibq` 各一条「今日变化」）与 `package-lock.json`（499 行，lockfileVersion 3，esbuild 0.28.2 + 25 个平台可选包，registry 走 npmmirror）。补读当场抓到一个真漂移：lock 根 `version` 与 `packages[""].version` 仍是 **8.15.0**，而 `package.json` 已是 8.16.0——升版只改 package.json 就会留下这种长期漂移，`npm ci` 的版本核对也会踩。修复：两处改 8.16.0；`f-repo` 新增 **U14**（lock 根 version / packages[""].version 必须等于 package.json），红证为「lock=8.15.0 lockRoot=8.15.0」→ 改后 8.16.0；`npm ci --dry-run` rc=0（added 25 packages in 357ms）。另把 `docs/health-daily/` 改整目录登记后，台账自动跟随（23 份 / 1281 行）。实跑：`test/audit` 41/41、`npm test` rc=0、`f-repo` 56/0、`docs-audit` 0 红。 | 2026-11-16 |
| **v8.15.1 批量自审第八批（R38，2026-11-15，并入本地单提交·`test/audit` 41 个正文读完）** | 逐字读完最后 2 个脚本（`w-fallback-owner`51 / `budget-admission`38），抓到 4 处：①两个脚本的退出码都只有 `if (require.main) process.exit(...)`，被 require 时失败不置退出码 → 补 `exitCode`（`w-fallback-owner` 红证：把期望改成 `'host'` → `✗ [W2]` + `AFTER_REQUIRE exitCode=1`）。②`w-fallback-owner` 头部列了 W3「未声明时 App 回退 host」但**没有对应判据**，写在验收目标里会让人误以为已覆盖 → 标注为 App 侧契约（由 App 仓 `check_source_config_contract.js` 守），头部只列真实存在的 W1/W2。③`budget-admission` 的 A2-2 / A2-3 用**完全相同的入参**各调一次 `admissionLedger`，纯重复调用 → 合并成一次复用。④同文件 A2-4 的正则 `ERROR_CODES\.NETWORK_TIMEOUT.*(?:竞速预算耗尽\|单源超出预算)` 的 `.*` **不跨行**——一旦写法变成「先赋 NETWORK_TIMEOUT、下一行再拼文案」就漏检 → 改成 `[\s\S]{0,120}` 跨行窗口。红绿取证：A2-4 把 `!bad` 翻成 `bad` → `✗ [A2-4]` + `FAIL (1 failures)`；W2 期望改 `'host'` → `✗ [W2]` + `exitCode=1`；均回滚为绿。实跑：`w-fallback-owner` 2/0 · `budget-admission` 7/0 · `npm test` rc=0（243 ✓）· `g-meta` 15/0。**至此 `test/audit/` 41 个脚本正文全部逐字读完**（R23~R38 共 16 批，修复判据缺陷 70+ 处）。 | 2026-11-15 |

| **v8.15.1 批量自审第七批（R37，2026-11-15，并入本地单提交）** | 一次逐字读完 4 个脚本（`health-resolve-dead`101 / `q2-dseries`79 / `health-scoped-reset`74 / `health-scheduler-fake-clock`58），抓到 4 处：①`health-resolve-dead` 的 R2 **前置没建立 `resolveDead`**——只种了 `playDead`，而 `reset()` 之后 `resolveDead` 本来就是 false，于是「链成功应解除 resolveDead」在恒假前置上恒真；实测把 `recordSuccess` 换成空函数它照样绿 → 先补 3 次准入失败造出 `resolveDead=true`，再验解除。②`q2-dseries` 的 R2 说「死键 `raceOverallTimeoutMs` 必须被忽略」，但**从没尝试写它**，只写真键后读 `cfg('raceOverallTimeoutMs', 12000)`——该调用对任何未知键都原样返回传入默认值，`dead === 12000` 恒真 → 改成真的写一次，再用哨兵默认值 `-1` 读。③`q2-dseries` require 模式失败不置退出码 → 补 `exitCode`。④`health-scheduler-fake-clock` 的 N1 标题写「且不会低于 1s」，三组判据只喂 600000，**下限保护从未验证** → 补 0/1/100/500/-5 五档钳位断言 + 非数字 0 回落默认间隔。`health-scoped-reset` 逐字读完**未发现缺陷**（S1 断言质量历史得以保留、S2 断言 all 归零，均落在真实 breaker 字段上）。红绿取证：R2 期望改 `resolveDead === true` → `✗ R2`（3/1）；死键哨兵期望改 15000 → `✗ [R2] ... 死键读(哨兵-1)=-1`；下限期望改 `v > 1000` → `✗ N1 ... 实际 1000`；均回滚为绿。实跑：`health-resolve-dead` 4/0 · `q2-dseries` 3/0 · `health-scoped-reset` 2/0 · `health-scheduler-fake-clock` 2/0 · `npm test` rc=0（243 ✓）· `g-meta` 15/0。 | 2026-11-15 |

| **v8.15.1 批量自审第六批（R36，2026-11-15，并入本地单提交）** | 一次逐字读完 4 个脚本（`health-authority-split`125 / `quality-truth`121 / `s-source-lifecycle`114 / `health-transition-events`112），抓到 5 处：①`s-source-lifecycle` 的 S13 用 `readFileSync('scripts/source-inventory.js').includes('12')` 验预算——**近乎恒真**：文件里任何一处 "12"（阈值 12000、行号、版本号）都能让它绿，等于没验「12 登记 = 10 上链 + 2 观察」口径 → 收紧到该句式的正则。②同文件 S11 用裸 `/12/` 验预算（文档里 "12" 出现 4 次，含无关数字），改成 `/12 登记 = 10 上链 + 2 观察/`。③`s-source-lifecycle` / `quality-truth` 退出码都只有 `if (require.main) process.exit(...)`，被 require 时失败不置退出码 → 补 `exitCode`。④`health-transition-events` U2 的状态枚举漏了 `PROBING`——休眠唤醒路径会写 `from: SLEEPING, to: PROBING`（probe_wake），一旦用例走到唤醒迁移，合法状态会被判成「未知状态」 → 枚举补 PROBING。⑤同文件 `handler` 声明与赋值从未被读取（全部断言走 `applyProbeResult` / `__debug`）→ 删死代码。`health-authority-split` 逐字读完**未发现缺陷**（A1~A9 的 userEnabled/manualOff/autoOff/offReason/offAt 五层判据均落在真实快照字段上）。红绿取证：S11/S13 期望改成「9 上链」→ `❌ S11` / `❌ S13`（12 passed/2 failed）；QT-1 期望改 `RED_PROOF` → 6 passed/3 failed + `AFTER_REQUIRE exitCode=1`；均回滚为绿。实跑：`health-authority-split` 9/0 · `quality-truth` 9/0 · `s-source-lifecycle` 14/0 · `health-transition-events` 7/0 · `npm test` rc=0（243 ✓）· `g-meta` 15/0。 | 2026-11-15 |

| **v8.15.1 批量自审第五批（R35，2026-11-15，并入本地单提交）** | 一次逐字读完 4 个脚本（`health-probe-outcome`136 / `q-dfix`133 / `health-eligibility-batch3`131 / `q-quickjs-real`127），抓到 4 处：①`health-probe-outcome` 收口又是「`__exit(1)` 后跟无条件 `__exit(0)`」——**第三份同形状脚本**（R33 health-linkage-invariants、R34 t-health-events-stress 之后），实测 8 passed/1 failed 仍报 `exitCode=0`；改为 `__exit(failures.length ? 1 : 0)`，同批删掉从未被读取的 `handler` 死变量。②`q-dfix` 的 `module.exports = { results: { fail } }` 存的是**模块求值时刻的 0 快照**，Q1~Q5 跑完 fail=1 也不更新，读该字段的人永远看到 0 → 改取值函数 `results: () => ({ fail })`；同文件退出码只有 `if (require.main) process.exit(...)`，require 模式失败不可见 → 补 `exitCode`。③同文件 Q1/Q2 用的 `gdKw`/`gdKg` 是 v8.13 之前的旧源 id，**当前 12 源登记里不存在**（注释却写「已注册源」），会在 `breakerMap` 里多出一条幽灵条目 → 换成真实在册源 `suyinKuwo`/`suyin163`。④`q-quickjs-real`：`vm.evalCode('__tick()')` 返回的 handle **在 3000 次轮询循环里从未 dispose**（QuickJS 堆泄漏，真机等价内存泄漏）→ 补 dispose 与 error 分支；`CAND` 注释写「显式指定优先于以上」但 `QUICKJS_EMSCRIPTEN` 排在最后（实际是兜底）→ 按注释语义前置。`health-eligibility-batch3` 逐字读完**未发现缺陷**（C1~C9 判据均落在真实 reducer 上，slot 注入只是绕开真实失败路径、不影响判据强度）。红绿取证：O1 期望改 9 → `✗ [O1]` + `AFTER_REQUIRE exitCode=1`（修复前同条件为 0）；`results()` 快照红证：把导出改回 `fail: 0` 常量后读回 0，改函数后读回真实值。实跑：`health-probe-outcome` 9/0 · `q-dfix` 5/0 · `health-eligibility-batch3` 9/0 · `q-quickjs-real` 3/0（真引擎，非 SKIP）· `npm test` rc=0（243 ✓）· `g-meta` 15/0。 | 2026-11-15 |

| **v8.15.1 批量自审第四批（R34，2026-11-15，并入本地单提交）** | 一次逐字读完 4 个脚本（`y-provider-contract`143 / `health-snapshot-eta`141 / `t-health-events-stress`137 / `health-breaker-quality`137），抓到 5 处：①`health-snapshot-eta` 的 S11 标题写「生产探测配置每轮至少两首不同歌」，**与实现不符**：`buildProbeConfig` 是每轮每目标 1 首（按 `__probeRound` 轮换：round0 全晴天 / round1 全海阔天空 / round2 全稻香），「两首」是 `probeSingleSource` 执行期把单目标展开成两首；而判据写成 `if (songs.length >= 2) assert(...)`，12 个源里只有 suyinKuwo 有 3 个目标，其余 11 个源整段被跳过——条件断言等于没断言。改为对真实设计取证：12 个源全覆盖 `twoSong` 标记 + 跨轮次换歌覆盖 12/12 + 多目标源单轮目标间不同歌。②`t-health-events-stress` 收口又是「`__exit(1)` 后再跟无条件 `__exit(0)`」（与 R33 的 health-linkage-invariants 同一形状），require 模式下把失败覆盖成 0；改为 `__exit(failed.length ? 1 : 0)`。③同文件 T1 的四条断言共用同一编号 `T1`（明细里分不清），拆成 T1a/T1b/T1c/T1d；`allowedKeys` 漏了 `from`/`to`（transition 事件会被误判成多出字段），补齐并改标题「仅白名单内键」。④`y-provider-contract` 退出码只有 `if (require.main) process.exit(...)`，被 require 时失败不置退出码 → 补 `exitCode`。⑤`health-breaker-quality` 的 `handler` 声明与赋值从未被读取（全部断言直接驱动 `__debug`）→ 删除死代码。红绿取证：T1a 期望改 501 → `✗ [T1a]` + `AFTER_REQUIRE exitCode=1`；S11 把跨轮期望改 `ids.length - 1` → `✗ [S11] ... 跨轮换歌只覆盖 12/12 个源`；均回滚为绿。实跑：`y-provider-contract` 15/0 · `health-snapshot-eta` 11/0 · `t-health-events-stress` 12/0 · `health-breaker-quality` 5/0 · `npm test` rc=0（243 ✓）· `g-meta` 15/0。 | 2026-11-15 |

| **v8.15.1 批量自审第三批（R33，2026-11-15，并入本地单提交）** | 一次逐字读完 4 个脚本（`health-probe-batch2`152 / `health-linkage-invariants`151 / `n-fixes`150 / `health-state-machine-v2`145），抓到 4 处：①`health-linkage-invariants` 的收口是「失败分支 `__exit(1)`，后面再跟一句无条件 `__exit(0)`」——`__exit` 被 require 时只写 `process.exitCode`、不终止进程，于是后一句把 1 直接覆盖成 0：**调用方看到的是全绿**。独立运行时看不出来（`__exit(1)` 里的 `process.exit` 先终止了）；require 模式实测「4 passed, 1 failed」→ `AFTER_REQUIRE exitCode=0`。改为只调一次 `__exit(failures.length \? 1 : 0)`，同一场景复测 `exitCode=1`。②`health-state-machine-v2` 的 M7 标题写的是 `code=SOURCE_SLEEPING`，判据却写成 `['SOURCE_SLEEPING','AUTO_OFF_PROBE'].includes(...)`（二者之一即可，等于放水）。实测连续 3 轮 FAIL 是「先 autoOff（2 轮）再休眠」：快照同时 `sleeping=true` / `autoOff=true`，而 gate 给 `AUTO_OFF_PROBE`（autoOff 优先级高于 sleeping）。标题与判据一起改成真实状态机，并逐字段锁定（`autoOff` / `sleeping` / `offReason` / gate code）。③`health-state-machine-v2` M8 里有一个 `cases` 数组（两条 setup+code 期望），**从未被读取**——真正的断言写在下面两段；删除。④`n-fixes` 的 `load()` 又是「把上一次配置整包合并」（同 R31/R32 的 p-gaps、h-toggles）→ 改固定基线；`health-probe-batch2` B2 声明了 `r` 却从未断言（断言对象是事件）→ 删除。实跑：`health-probe-batch2` 9/0 · `health-linkage-invariants` 5/0 · `n-fixes` 4/0 · `health-state-machine-v2` 10/0 · `npm test` rc=0（243 ✓）· `g-meta` 15/0。 | 2026-11-15 |

| **v8.15.1 批量自审第二批（R32，2026-11-15，并入本地单提交）** | 一次逐字读完 4 个脚本（`h-toggles`170 / `health-persistence-v2`170 / `x-media-envelope`157 / `z-cancel`156），抓到 6 处：①`z-cancel` 的 Z9/Z10 判据用的是 `b.realSuccess` / `b.realReq`——**这两个不是 breaker 字段**，它们是 `computeHealthScore` 里的局部变量（实测 `typeof` 均为 undefined），于是 `b.realSuccess || 0 === 0` 和 `b1.realReq || 0 === before.realReq` 两条断言恒真。「取消不记账」这件事从来没被真正验证过；改判真正的记账字段 `totalSuccess` / `totalRequests`，并先断言字段类型存在。②`x-media-envelope` 的 X12 基准断言取的是 `Math.min(...samples)`（**最快**样本），报错文案却写「最慢样本」——抖动到 30ms 也照样绿；改成 `Math.max` 并用全部样本值报错（实测 2.16/5.11/2.25/2.08/2.70 全在预算内）。③同文件的退出码只有收尾 `if (require.main) process.exit(...)`——被 require 时失败既不退出也不置退出码；改 `exitCode` 收尾模式。④`h-toggles` 的封面用例编号也是 `H13`（与上方 `changqingVip` 重号），明细里分不清是哪条 → 改 `H14`。⑤`h-toggles` 的 `fresh()` 与 `p-gaps` 同病：把上一次配置整包合并进来，用例互相污染 → 改固定基线；另删掉空壳占位 `const reset = () => {};`（两处调用都落在它上面）与 `];;` 多余分号。⑥`health-persistence-v2` 的 P6 传 `healthV2Enabled:false` 断言导出仍是 v2——该键在产物里根本不存在（传了等于没传，同 R28 的 A10）；改为对源码取证「非注释出现次数为 0」。实跑：`h-toggles` 8/0 · `health-persistence-v2` 10/0 · `x-media-envelope` 12/0（X12 红证：阈值改 0.001 → `✗ X12 ... 最慢样本 5.11ms`）· `z-cancel` 11/0 · `npm test` rc=0（243 ✓）· `g-meta` 15/0。 | 2026-11-15 |

| **v8.15.1 零覆盖补测自审（R31，2026-11-15，并入本地单提交）** | 逐字读完 `p-gaps.js`（170 行，P1~P4，补 T-4/T-5/T-6/T-7 四处零覆盖点），4 处：①`load()` 把**上一次**的配置整包合并进来（`Object.assign({}, 旧配置, …)`），于是 P1 设下的 `previewUrlPreFilter` 会漏进 P2/P3 的用例——用例之间不独立；改为从固定基线重建配置。②`P2`（FLAC 多 metadata 块遍历）只断言多块时长，单块时长只进了 detail 打印（`单块=flac/269.7`）——解析器在单块路径上算错也不会红；补单块时长断言。③`P1`（`previewUrlPreFilter` 开启才拦试听直链）只判 `off.r.url` 真值，没验证交付的就是那条 preview 直链；补 URL 正则。④`P4` 里有 `globalThis.__lxSourceConfig = globalThis.__lxSourceConfig;` 这条自赋值空语句，以及一个从未被任何请求读取的 `scene` 设置（本轮全靠 `applyProbeResult` 直接驱动 reducer，不打网络）；另有从未使用的 `BASE` 常量。全部删除。红绿取证：P1 的 URL 正则改成 `/RED_PROOF/` → `✗ [P1]`；P2 单块期望改成 999 → `✗ [P2] T-6`；回滚 → 4/0。实跑：P 组 **4/0**、`npm test` rc=0（243 ✓）、`docs-audit` 待处理 0。 | 2026-11-15 |

| **v8.15.1 探测保真审计自审（R30，2026-11-15，并入本地单提交）** | 逐字读完 `health-probe-fidelity.js`（171 行，F1~F10），抓到一类**成批存在的退出码地雷 + 元审计 M9 只做文件级判断**：①该文件失败分支 `if (failures.length) { …; process.exit(1) }` 是**裸 exit**——被 require 时直接杀掉调用方，而收尾的 `exit(0)` 才有 `require.main` 守卫；同类形状在 13 个测试脚本里都存在（`health-authority-split`/`health-breaker-quality`/`health-eligibility-batch3`/`health-persistence-v2`/`health-probe-batch2`/`health-resolve-dead`/`health-scheduler-fake-clock`/`health-scoped-reset`/`health-snapshot-eta`/`health-state-machine-v2`/`health-transition-events`/`v-eligibility`/`aa-p3-persist`）。统一改成「失败分支只置 `process.exitCode = 1`，收尾 `process.exit(process.exitCode || 0)`」——独立运行行为不变，被 require 不再杀调用方。`q-dfix.js` / `test/mutation/run.js` 的顶层裸 `exit(1)`/`exit(2)` 改为「独立运行照旧退出，被 require 抛错」。②`M9` 原来只判「文件里出现过 `require.main`」——同一个文件里既有带守卫的 exit(0)、又有裸的 exit(1)，照样全绿（正是 health-probe-fidelity 的形状）。改为分两类口径：`scripts/` 保持文件级（工具脚本的 exit 都在「只在守卫下调用的函数」里，逐点判会大量假阳性，这块由 M9b 行为级兜底）；`test/` 逐调用点判（同文件内允许的形态：同一行带守卫 / 上方 3 行内 if 块带守卫 / 落在 `__exit` 助手体内）。③踩坑：逐点判据不剥注释时，我写在失败分支上方的说明句「原先裸 process.exit(1)…」自己命中了正则——判据把注释当代码抓了自己（与 R26 的 M4 同一类病）；且第一版剥注释时把行一起删了，报出来的行号比真实文件偏 8 行，改为「剥字符保留换行」。红绿取证：把 health-probe-fidelity 的失败分支改回裸 `exit(1)` → `✗ M9 health-probe-fidelity.js:167`（行号准确）；require 模式注入一条失败断言 → `9 passed, 1 failed` + `AFTER_REQUIRE exitCode=1`（进程存活，修复前会被裸 exit 直接杀掉）。实跑：13 个改动脚本逐个 0 失败 · `npm test` rc=0（243 ✓）· `g-meta` 15/0（M9 报 66 个脚本全部安全）· `docs-audit` 待处理 0。 | 2026-11-15 |

| **v8.15.1 音质策略审计自审（R29，2026-11-15，并入本地单提交）** | 逐字读完 `quality-policy-v2.js`（179 行，QP1~QP12），3 处：①**退出码语义坏了**：末尾两处 `process.exit` 都被 `require.main === module` 拦住——被 require 时失败既不退出、也不置 `exitCode`，上层永远看不到红（与 R24 已统一的那 16 个脚本口径不一致）。改走 `__exit`：独立运行真退出，被 require 时置 `exitCode`。②`QP10`（非唯一高质源走 1h 探路）只有下界 `left >= 59min`——真写成 10 小时也照样绿；补 59~61min 上界。③`QP1` 直接取 `e1.ts`，条目没写入时报的是 TypeError，看不出「没写入」这件事；补显式存在性断言（`e1`/`e2` 均须存在且 ts/nextProbeAt 为数字）。红绿取证：把 QP7 的 `'unknown'` 改成 `'RED_PROOF_X'` → 独立运行 11/1，`require` 模式 `REQUIRE_MODE exitCode=1`（修复前该场景恒为 0）；回滚 → 12/0。实跑：QP 组 **12/0**、`npm test` rc=0（243 ✓）、`docs-audit` 待处理 0。 | 2026-11-15 |

| **v8.15.1 持久化审计自审（R28，2026-11-15，并入本地单提交）** | 逐字读完 `aa-p3-persist.js`（212 行，A1~A10），5 处判据问题：①`A5`（restore 不写入 successCache/failCache）**在空缓存上恒真**：恢复前缓存本来就是空的，`size()===0` 只能抓「凭空写入」，抓不到「清空 / 覆盖已有缓存」。改为先种一条真缓存再恢复，要求 size 保持 1 且内容不变（红证：往 `restoreHealthState` 注入 `successCache.clear()` → `✗ 实际 0`）。②`A2`（恢复后快照一致）比对 `before[key]` 与 `after[key]`，但快照字段被改名/删掉时两边都是 `undefined`，`JSON.stringify` 相等 → **恒过**；补前置 `!== undefined` 断言。③`A4`（版本/过期/超容量）三条只看 `ok===false`，被别的规则先拒也照样绿；补 reason 真判据（`sourceVersion` / `TTL` / `256KB`）。④`A1` 里 `call('exportHealthState')` 的 Promise 除了 `typeof` 断言之外从未 await/使用（残留探索代码 + 悬空 Promise），已删，改为直读模块导出函数。⑤`A10`（无回滚开关）在 `fresh({healthV2Enabled:false})` 上断言 `v===2`——而这个键在产物里根本不存在，传进去等于没传；改为对源码取证：`healthV2Enabled` 非注释出现次数必须为 0。实跑：A 组 **10/0**、`npm test` rc=0（243 ✓）、`g-meta` 15/0、`docs-audit` 待处理 0。 | 2026-11-15 |

| **v8.15.1 健康事件审计自审（R27，2026-11-15，本地提交未推送）** | 逐字读完 `s-health-events.js`（230 行，S1~S9），4 处问题：①`S5`（事件不含歌名/URL）**在空数组上恒真**：它在 S4 的 `fresh()` 之后还去查 `traceOk`，而重载已经清空环形缓冲，detail 打印出来就是 `[]` —— 两条隐私断言永远不可能失败。改为查整条缓冲（含 S4 那首 `SECRET_SONG_NAME` 的失败链）并要求非空。②`S3`（事件带 traceId）**也是恒真**：`eventsOf(traceId)` 已按 traceId 过滤，再断言「每条都带这个 traceId」不可能失败。拆成两条真判据：不存在的 traceId 必须返回 0 条（过滤真生效）+ 返回事件非空且带 traceId。③`S5` 补结构性守门：隐私真正的保证不是行为抽样，而是 `recordHealthEvent` 的**字段白名单** `HEALTH_EVENT_FIELDS`——实测往 `play_start` 里注入 `songName:"SECRET_SONG_NAME"` 会被直接丢弃，事件里根本没这个字段，所以行为层抽样抓不到白名单被改坏。新增判据直接解析白名单并要求不含 `name/songName/singer/url/hash/songmid/lyric`。④死变量：`probeFn`（声明 + 两处赋值，从未被读取，探针实际走 `scene`）与 `boot`（`fresh()` 返回值从未使用）已删。踩坑记录：白名单解析第一版写死 `const HEALTH_EVENT_FIELDS`，而产物是 `var`（与 R16 的 docs-audit 同一类错），实测报「白名单 0 字段」当场转红，改 `(?:const|var|let)` 后 12 字段。红绿取证：把 `songName`/`url` 塞进白名单 → `✗ 白名单 14 字段，含隐私字段: songName,url`；回滚重建 → 24/0。产品代码零改动。实跑：S 组 **24/0**（原 22 条）、`g-meta` 15/0、`docs-audit` 待处理 0。 | 2026-11-15 |

| **v8.15.1 元审计自审（R26，2026-11-15，本地提交未推送）** | 逐字读完 `g-meta.js`（M1~M14）后，在元审计自己身上抓到 3 处：①`M3`（审计脚本无自指字面量）只扫 `test/audit/` 顶层，根级压测 `stress-round*` 与 `test/mutation/run.js` 全在守备之外——与 M1/M2/M8/M9 的口径不一致，已改为同源的全部 47 个测试脚本。②`M4`（测试引用的导出名必须真实存在）只解析 `module.exports = { … }` 字面量块，`__debug` 是用 `Object.defineProperty` 挂的测试钩子，不在块里——于是任何「`const m = require('…/lx-source.js')` 后取 `m.__debug.admit`」的合法测试都会被判红（已用临时探针复现：`zz-tmp-probe.js:m.__debug`）；已把 defineProperty 挂载名一并计入导出面（27 → 28 项）。③改完立刻踩到第二层：我写在 M4 注释里的示例句本身就是 `bindRe` 的形状，M4 扫描不剥注释 → **元审计把自己抓红**（`g-meta.js:m.index`）。改为扫描前先剥行注释/块注释，并把示例句改写成不含字面量的措辞。红绿取证：合法探针（`m.__debug`）转绿；伪造 `m.notARealExport` 探针稳定判红。产品代码零改动。实跑：`g-meta` **15/0**（M4 导出面 28 项）、`npm test` rc=0。 | 2026-11-15 |

| **v8.15.1 跨平台压测 V 组自审（R25，2026-11-15，本地提交未推送）** | **`v-cross-platform-stress.js` 的「不串歌」其实没测**：①`midFor` 只取 sha 前 9 位（≈歌名前 3.6 字符），「Miss Song 0…200」201 首构造出的 songmid **全部塌成同一个 `0044D6973732`**——V4 名义上压「201 首不同歌 + 缓存超上限不串歌」，实际压的是同一首歌命中缓存，缓存键串歌这类真缺陷永远测不出来；改为「头 6 位 + 尾 6 位」，并给 V4 补真判据：201 首必须**各自**触发一次目标平台搜索（`qqSearch=+201`），塌成个位数即缓存串歌。②`V2` 判据 `qqSearch <= 20` 在 20 个请求下恒真（0 次也算过），改为「≥1 且 ≤20」——既证明真走了跨平台，又证明并发没放大。③`sceneFor` 的 `wy` 参数是死参数：`wy='empty'` 与其它取值返回同一份 `{songs:[]}`，等于该分支从未生效，已删参数与同值分支。④`V6` 算出 `toggledOff`/`toggledOn` 却只打印不进判据，补断言开关回读必须分别是 `enabled:false`/`true`。产品代码零改动，不升 `@version`。实跑：V 组 **13/13**（V4 `ok=201 qqSearch=+201`）。 | 2026-11-15 |

| **v8.15.1 测试正文审计·第二批（R24，2026-11-15，本地提交未推送）** | **`e-extra` / `u-cross-platform` 正文 + M9 漏检面**：①`e-extra` 五处恒温/死代码——`N2` 的「failCache 容量 300 有界」只断言「有外呼」（根本没验容量）、`P4` 的「片段不计为成功」只断言快照存在、`S1` 的 `out.every(x => x)` 只挡空串、`S3` 的 4 种异常时长只要求 ≥1 种交付、`Q1` 注释写了 `Array.at` 却没判；以及 4 个两侧同值/从未使用的死变量（`decl`/`txt`/`masked`/`hs`）与只构造不使用的 `arr`。全部改为真判据：`failCache.size=300` 实测封顶、片段前后 `totalSuccess` 必须持平、每个非法档位要么降档交付要么给 `ERROR_CODES` 已知码、四种异常时长全部放行、补判 `.at(`。②`g-meta` **M9 的守备范围本身是坏的**：只认「行首无缩进」的 `process.exit`，且只扫 `scripts/` 与 `test/audit/`——实测 16 个脚本在 IIFE 里缩进写 exit（`e-extra`/`u-cross-platform`/`v-cross-platform-stress`/`s-health-events`/`q-quickjs-real`/根级三个压测等），被 require 时会直接杀掉调用方；`M9b` 是行为级但只跑 `scripts/`，测试侧完全在守备之外。现扩为「全部 47 个测试入口 + 19 个工具脚本，只要出现 `process.exit(` 就必须有 `require.main` 守卫（`===` 或 `!==` 两写都认）」，报 66 个脚本。③16 个脚本的终结 exit 统一改走文件末尾的 `__exit(code)`（`require.main === module` 才真退出，否则只设 `exitCode`）；行为实测：`require('./test/audit/u-cross-platform.js')` 后进程仍存活、`exitCode=0`、用例 15/15。产品代码零改动，不升 `@version`、不重建产物。实跑：`e-extra` **90/0**、`u-cross-platform` 15/0、`stress-round3` 14/0、`stress-round4` 133/0、`g-meta` 15/0、`npm test` rc=0。 | 2026-11-15 |

| **v8.15.1 测试正文审计（R23，2026-11-15，本地提交未推送）** | **逐字读 `test/audit/` 正文时抓出的假断言与判据缺陷**：①`d-func` 的 I2（编码场景）第三参直接写 `true`、F4（注入字符）用从未赋值的 `let ok = true` 送 `rec` —— 两条恒真，现改为「必须拿到交付或明确错误码」；②`d-func` 两处断言重号（都叫 `I4`）→ 拆 `I4`/`I4b`，失败可定位；F3 里 `Math.random()` 造 songmid 改为固定序号（消除偶发不重现）；③`a-static` B4 旧判据 `|| /url\s*,/.test(code)` 在全文件里几乎必命中＝恒真 → 改「交付对象必须带 url+type+subSourceName，且 App 侧解构含 url/type」（App 仓不在场时只校源侧，不误红）；`a-static` `process.exit` 之后的失败明细块永远执行不到（不可达死码）已删，顶层 exit 补 `require.main` 守卫；④`b-logic` C3 期望值笔误 `'RASS'`（靠 typo 才等价 REJECT）改正 `'REJECT'`；C7 的三元 `? '128' : ('128' : '128')` 恒等写死；⑤`g-meta` M1 新增第三种恒真形状（第二参变量 + 第三参 `true`）——补完当场抓出 I2；`allTestJs` 去重（R22 递归后与 `auditFiles` 重复扫描，脚本数被算成 88，真实 47）；M8/M9 改用去重清单；⑥`f-repo` X6 旧判据「注释里出现 ≥10 次规则编号」恒真 → 改数 `function ruleXxx(` 实际 22 个与 `DOC_SEMANTIC_CHECKLIST` 声明 22 逐数比对；删占位死变量。产品代码零改动，不升 `@version`、不重建产物（仍 5733 行 / 299939 bytes）。实跑：`a-static` 10/0、`b-logic` 30/0、`d-func` 30/0、`f-repo` 54/0、`g-meta` 15/0、`npm test` rc=0。 | 2026-11-15 |

| **v8.15.1 门禁纵深补齐（R22，2026-11-15，已推送 master）** | **守备边界与恒真断言两面收口**：①`docs-audit` 规则 20 的覆盖闸门原先只扫 `test/audit/`，根级压测（`stress-test`/`stress-round3`/`stress-round4`/`candidate-audit-test`）与 `test/mutation/run.js` 全在守备之外；扩为 `git ls-files test` 全量核对，并新增「**`npm test` 登记的路径必须真实存在**」——路径改名后那一步只会 ENOENT，被整串 `&&` 掩盖成绿。②`g-meta` M7 原先只 `readdir` 顶层 + `audit/`，子目录入口漏扫（报「46 个脚本均已登记」比实际少 1）；改为递归并**按仓库相对路径**核对，现报 47 个。③`g-meta` M1 的恒真扫描只认 `rec(id, 名称, true)` 形状，`rec('V37a', true, …)` 这种「第二参布尔直写」抓不到 → 新增该形状；补完后立刻抓出 `stress-round4` V37a 是写死 `true` 的假断言，改为真读 `successCache` 断言脏条目确实注入（V 组仍 133/0）。④`g-meta` M12 的 ID 输出判据只认变量名恰好叫 `id`，递归后对 `[\${r.id}]` 假红 → 放宽为「括号内含 id 的模板」。⑤`stress-round4.js` 删掉 V17d 前一个游离数字字面量 `40`（合法表达式语句，静默无害但属编辑残留）。⑥`docs-audit` 规则 20 注释误写 `v8.15.2`（该版本不存在）改回 `v8.15.1`。产品代码零改动，不升 `@version`、不重建产物（仍 5733 行 / 299939 bytes）。本轮实跑：`npm test` rc=0（25 脚本、g-meta 15/0）· `stress-round4` 133/0 rc=0 · `self-check` rc=0 · `verify:bundle` 8/0 · `source-inventory --check` rc=0 · `docs-audit` 0 红（首跑修 5 项、复跑待处理 0）。 | 2026-11-15 |

| **v8.15.1 契约与死配置收口版（2026-11-15，已推送 master + tag `v8.15.1` + Release）** | **把“文档写着、代码不读”的配置面收干净**：①`HEALTH_STATE_SOURCE_VERSION` 升 `8.15.1`，新增 `HEALTH_STATE_ACCEPTED_SOURCE_VERSIONS=["8.14.1","8.15.1"]`，完整健康态恢复改为 `includes`，升级不丢用户已存健康账本；②删除 `failCacheDefaultMs` 读取点，失败缓存默认 TTL 直接用 `FAIL_CACHE_TTL_MS`；③删除 `resolveDeadReviveMs` 读取点，取链摘除与播放摘除统一用 `playDeadReviveMs`（5min）；④`ADMISSION_POLICY.RATE_LIMITED.sourceCooldownMs` 从 45000 改为 0，`recordRateLimit(sourceId, quality, cooldownMs)` 只在正数时覆盖，实际退避由 `rateLimitBackoffMs`（默认 30s）决定；⑤`CHANGQING_URL_TEMPLATES` 收敛为 `CHANGQING_KW_URL_TEMPLATE`，删除 tx/wy/kg/mg 四个只定义不用的死模板；⑥删除 provider 契约与 huibq 的 `timeoutMs` 元数据，取链超时唯一真相为 `resolveColdStartTimeout`/预算函数；⑦`docs-audit` 规则 7 改从产物 `var PROVIDER_CONTRACT` 取末段起点，恢复 EOF 边界校验；⑧版本/文档同步，产物 **5733 行 / 299939 bytes**；`npm test` rc=0、`npm run build` rc=0、`verify:bundle` 8/0。 | 2026-11-15 |

| **v8.15.1 门禁欠账补齐（R21，2026-11-15，本地提交未推送）** | **两条断言从未被任何门禁跑过**：①`test/audit/aa-p3-persist.js`（A1~A10，健康态导出/恢复/拒绝面）与 `test/audit/v-eligibility.js`（V1~V7，资格裁决）既不在 `npm test` 也不在 CI —— 17 条断言写了却永不执行；本轮补入 `npm test`（23→**25 个脚本**），两条实跑 10/0 与 7/0。②`docs/TESTING.md` 写「`npm test` 的 21 个脚本 / 其余 26 个按需」，实测 23 / 24，旧口径两处同时漂；③`docs-audit` 规则 20 扩为四向咬合：入口总数、`npm test` 条目数、按需条目数，并新增**覆盖闸门**——`test/audit/*.js` 既不在 npm test 也不在 CI 时直接报 🔴（本类欠账以后不会再静默）；④`.github/workflows/docs-audit.yml` 注释「21 条规则」改 22。产品代码零改动，故不升 `@version`、不重建产物。本轮实跑：`npm test` rc=0（25 脚本，g-meta M1~M14 15/0）、`self-check` rc=0、`verify:bundle` 8/0、`inventory` rc=0、`docs-audit` 0 红（自动同步 SCRIPTS 行数）。 | 2026-11-15 |

| **v8.15.1 工具链补修（2026-11-15，并入同一版本并随 tag 发布）** | **审计自伤 + 从未跑通的门禁**：①`docs-audit` 规则 14 原用 `^\s+\w+: \{` 数 handler 块，但登记写法早已是 `id: provider(...)`，只剩 1 个左花括号 → 规则**自己**把 `docs/SOURCE_AUDIT.md`「12 个登记源」改写成「1 个登记源」（审计程序写坏文档，R13 漂移真凶）；改与规则 9 同口径。②`ecosystem-scan.js` 从产物里正则抠 `const SOURCE_HANDLERS = {`，单文件构建后产物是 `var ...` 且格式不同 → 自 v8.13 起一启动即抛错（生态扫描制度从未跑通，本轮实跑恢复并扫出 4 个新候选 feichangdao/qingliang/suyin/xinglan）；改为最小宿主加载产物读导出面，映射 `juhe→juheKw` 修 `juheTx`、`yuningxi→nianxinVip` 移入退役留档。③9 个脚本补 `require.main` 守卫（build-source/health-daily/source-inventory/probe/source-audit/recheck-candidates/verify-real-platforms/verify-real-platform-chains/health-alert/self-check/docs-audit/dump-chain），被 require 时不再写文件/打网络/exit；新增 `g-meta` **M9b 行为级门禁**逐个 require 全部 19 个脚本并断言加载后仍能继续执行（补 M9 只认「行首无缩进 exit」的漏检）。④`dump-chain.js` 的 `sourceHead:'0cba276'` 改读真实 HEAD；`endpoint-registry.js` 删重复「明确不登记」注释块、段头由「上链源 10 个」改为「源端点 13 条 / 全表 16 条」。⑤`docs/SCRIPTS.md` 全文重写（19 个脚本 + 4 个 hook 文件、补 build-source/source-inventory/verify-bundle/dump-chain 四条、导出名改 `parseToggles`/`todayCN`、端点 20→16），并新增 `docs-audit` **规则 22** 把脚本数/逐脚本行数/幽灵条目纳入门禁。⑥`AUDIT_MATRIX` 95~97 行残缺表复原、`AUDIT_PLAN_v10` 基线改 v8.15.1/5733 行/299939 bytes/b134。`npm test` 含 g-meta rc=0（M 组 15/0）、`build` rc=0（5733 行 / 299939 bytes）、`verify:bundle` 8/0、`inventory` rc=0、`docs-audit` 0 红。 | 2026-11-15 |

| **v8.15.0 预算边界与归因版（已推送 master，已建 tag `v8.15.0`，2026-11-15）** | **预算耗尽不再冒充网络超时，且不再越界拖时**：①新增 `ERROR_CODES.BUDGET_EXHAUSTED`，`raceFirst`/`fallbackRace`/单源超预算统一改抛该码；`verdictOfCode` 新增 `BUDGET`，`ADMISSION_POLICY.BUDGET` 为 `businessFail`、`deliverable:false`、`resolveDead:false`、`playDead:false`，预算耗尽不累计摘除；②单源冷启动默认 `coldStartTimeoutMs` 8000→5000，跨平台 `crossPlatformGraceMs` 6000→3000、`crossPlatformSearchTimeoutMs` 4000→3000；③新增 `resolveBudgetBounds`，`raceBudgetMs + raceBudgetFloorMs` 运行时硬顶 16s（`floor=0` 仍按合法关闭处理），跨平台最坏 `3+3+16=22s`，低于 App 桥 23s；④新增 `resolveColdStartTimeout`，冷启动超时不得超过总预算；⑤单链预算到期不再白给 1s，`<=0` 直接抛 `BUDGET_EXHAUSTED`；⑥`ALLOWED_KEYS` 34 键不变，App 对表 30 键 + 4 个 source-only；⑦新增 `test/audit/budget-admission.js` A2-1~A2-7 7/0；`npm test` rc=0、`npm run build` rc=0、`verify:bundle` 8/0，产物 `5740 行 / 300268 bytes`。健康态 schema 未变，升级不清健康账本。**未单独建 Release 资产。** | 2026-11-15 |

| **双仓联动预算/归因修复（已并入 v8.15.0，2026-11-15）** | **预算耗尽不再冒充网络超时**：①新增 `ERROR_CODES.BUDGET_EXHAUSTED`，`raceFirst`/`fallbackRace`/单源超预算统一改抛该码；`verdictOfCode` 新增 `BUDGET`，`ADMISSION_POLICY.BUDGET` 为 `businessFail`、`resolveDead:false`、`playDead:false`，预算耗尽不再累计摘除；②单源冷启动默认 `coldStartTimeoutMs` 8000→5000，跨平台 `crossPlatformGraceMs` 6000→3000、`crossPlatformSearchTimeoutMs` 4000→3000，跨平台最坏按总预算+末档保底硬顶 `3+3+16=22s`，低于 App 桥 23s；③总预算/末档保底合计钳制 16s，冷启动超时不得超过总预算，单链预算到期不再给 1s 宽限；④源仓 `ALLOWED_KEYS` 34 键不变，App 对表 30 键 + 4 个 source-only；⑤新增 `test/audit/budget-admission.js` A2-1~A2-7 7/0；`npm test` rc=0、`npm run build` rc=0，本地产物 `5740 行 / 300126 bytes`。**不升版本、不触发 Release。** | 2026-11-15 |

| **v8.14.1 健康数据分层与升级契约（HDM-3，2026-11-15，已随 App b129 发布）** | **L0 用户控制意图永久化 + 未知源跳过 + 事件 context/起播语义 + 提交后审计补修**：①`restoreHealthState` 的 controls-only 路径不再受 7 天 TTL，用户手动关源/开源的意图跨版本、跨 8 天以上停机仍存活；完整健康态（`sources/qualityShortCircuit`）仍按 7 天 TTL，不复活旧熔断；②未知 control 源 ID 从“拒绝整包”改为跳过，已删除源的旧开关不会导致其余开关一起丢失；③v1 仍不迁移、不兼容；④App 侧同步落地 `context=user/preload/refresh`、`playback_start` 与 legacy 分桶；⑤提交后审计补修：controls-only 在 `applyHealthControls` 后直接返回，不再误清 `qualitySkipProbeAt`（P10），完整健康态才重建质量短路表。`lx-source.js` 由 `npm run build` 重新生成（5709 行 / 297937 bytes）。 | 2026-11-15 |
| **v8.14.0 音质优先与 CI 编排（2026-11-14，正式发布）** | **音质优先播放 + 真实交付档 + K08/K07 探路 + CI 并行**：①App 自定义源只按 `global.lx.qualityList` 选请求档，不再用内置 `_qualitys` 把 flac 错降 128k；②源侧真实交付档回填（m4a/ogg 按总字节+时长估算码率、wav→flac、未知总字节保留请求档）、片段 `fragment` 标记、`qualityConfidence`、`musicUrl` 透出 `qualityCeilingApplied` 供 App 展示能力备档压制、缓存按实际档写入；③K08 新增 `qualityShortCircuitUniqueProbeMs`（默认 600000=10min，1min~24h）与 `countActiveQualitySources`；④K07 新增 `forceQualityProbe(sourceId, quality)` 与 request action `forceQualityProbe`，只放行一轮档位短路，不改 breaker/健康账本；⑤源仓 CI 拆 `test-fast`/`stress-long`/`stress-short` 并行，`purge-cdn` 依赖三者；App CI 四 job + node_modules/Gradle build cache。`lx-source.js` **297753 bytes / 5707 行**。 | 2026-11-14 |
| **音质策略 K08/K07 源侧闭环（2026-11-14，随 v8.14.0 发布）** | **唯一源探路窗口 + 强制探路**：①新增 `qualityShortCircuitUniqueProbeMs`（默认 600000=10min，白名单/上下限 1min~24h）与 `countActiveQualitySources(platform, quality)`；`isQualityHopeless()` 按平台内 active 高质源数量选择 10min/1h，`getHealthSnapshot()` 以 `{setProbe:false}` 只读判断，避免面板先写死 1h；②新增 `forceQualityProbe(sourceId, quality)` 与 request action `forceQualityProbe`，只把 `qualitySkipProbeAt` 标记为已到期、放行一轮，不改 breaker/健康账本；未知源返回 `PARAM_ERROR`；③`__debug` 暴露 `forceQualityProbe`/`qualitySkipProbeAt`；④QP9~QP12 覆盖 kg 唯一 10min、tx 非唯一 1h、强制后一次放行再恢复短路、健康快照只读不抢先写 1h；`quality-policy-v2` 12/0，`npm test` rc0，全量 audit 40/40 rc0（`g-meta` 14/0），`verify:bundle` 8/0（bundle **297666 bytes**）。App 可见入口仍 P2。 | 2026-11-14 |
| **音质策略 P0/P1（2026-11-14，工作区未发版）** | **能力备档不再续期 + 档位短路只看确定性失败**：①`noteQualityCeiling()` 同档/更低档只在 `nextProbeAt` 到期后重写，新增 `{quality, ts, recordedAt, nextProbeAt, reason, ttlMs}`；business→6h、delivery/transient→10min、rate_limit→不记、unknown→30min；②`getUrlWithFallback()` 新增 `attemptedQualities`，高质档被短路/熔断跳过时不记“该歌没有高质”，从 ceiling 低档起跑时也不刷新上限；③`isQualityHopeless()` 由 `fail+linkExpired` 改为 `definitiveFail+linkExpired`，新增 `definitiveFail` 持久化字段并兼容旧快照（缺字段沿用旧 `fail`）；`recordBusinessFail()` 对 NOT_AUDIO/STREAM_PLAYLIST/BAD_ENVELOPE/TRUNCATED_MEDIA 记 definitive，超时/5xx 不记；④新增 `test/audit/quality-policy-v2.js` QP1~QP8 8/0；`npm test` rc0、冒烟 67/0、全量 audit 40/40 rc0（g-meta 14/0）、`verify:bundle` 8/0。未升版本、未推送。 | 2026-11-14 |
| **v8.13.1 音质真实标签补修（2026-11-14，本地未推送）** | **m4a/ogg/wav 不再无条件保留请求档 + 片段布尔标记**：`qualityFromDelivery` 在能拿到完整 `content-length` 与歌曲时长时按平均码率回填（m4a/ogg ≥256kbps→320k、其余→128k；wav→flac）；拿不到总字节/时长才保留请求档，不制造新误标。`sniffAudioBytes` 新增 `totalBytes`（只认 header content-length 或明确大于探测块的总量，不把 1KB 探针当全文件）。全档片段兜底返回 `fragment: true` + `qualityConfidence: "unknown"`，App 适配层透传并在播放诊断标注片段/置信；`__debug` 暴露 `qualityFromDelivery`。新增 `test/audit/quality-truth.js` 8/0；`n-fixes` 4/0、`health-breaker-quality` 5/0、`d-func` 30/0、冒烟 67 组。 | 2026-11-14 |
| **v8.13.1 审计修复版（2026-11-14，已推送）** | **版本号补升，确保 App 更新按钮能识别**：v8.13.0 代码修复后 `@version` 未变，App `Source.tsx` 以版本字符串相等判“已是最新”，会跳过更新；本轮补升 `8.13.1` 并同步 `HEALTH_STATE_SOURCE_VERSION`、golden 夹具、生命周期/持久化断言、构建版本守卫；重建 `lx-source.js` **288771 bytes**。`npm test` 19 脚本 rc0，e-extra **90/0**，冒烟 67/0，L3+L4 18/18，mutation **22/0**，docs-audit 0 红。 | 2026-11-14 |
| **v8.13.0 单一路径收口（2026-11-13，本地未推送）** | **删除新旧双轨**：移除 `shadowLegacyEligibility`/`eligibilityShadow` 影子裁决；`HEALTH_STATE_ACCEPTED_VERSIONS` 只保留 `[2]`，删除 `healthV2Enabled` v1 回滚导出；`applyHealthControls` 只认 `manualOffAt`，不再回退 `offAt`；删除生产态 `runtimeToggles` 镜像，统一走 `effectiveEnabled`（仅 `__debug` 保留测试投影）；`buildProbeConfig` 生产探测只输出 handler 字段，删除 `probeSingleSource` 的 handler 失败→URL 回退，显式 URL 仅保留给审计夹具。`npm test` 17 脚本 rc0。 |


> 根 `README.md` 的版本历史表是**摘要**（同时被 `docs-audit` 用来校验数字，不要删改其结构）。
> 本文件是**完整历史**：新版本的详细改动只写这里，README 每版保留一行即可。
> 2026-11-05 之前（v11.11 ~ v29.9 共 53 个小版本）见 [`ARCHIVE_OLD_TAGS.md`](./ARCHIVE_OLD_TAGS.md)。

### v9.0.0 发布补丁（2026-11-18，CI）

- **`sign-release` job 补 `npm ci`**：该 job 在 `setup-node` 后直接跑 `build-source.js`，`esbuild` 是 devDependency，未安装 → `Cannot find module 'esbuild'`，首推 CI 唯一红点。补装依赖后 job 绿，产出 `source-release-signed` artifact（`lx-source.js` + `.sig` + manifest）。


## 完整版本表

| 版本 | 核心功能 |
|---|---|
| 2026-11-19 | `recheck-candidates.js` 增人工结论层（`manualVerdict`）+ RC5 自检；hyw ⚪ 付费门、huanyin ⚪ 无新增量（双候选退出轮询）；RC5 变异验证红→绿 | `自检 5/5`；变异删人工层→RC5 红实得 review，还原→5/5 |
| **v8.13.0 CI L3 收口（2026-11-14，已推送 `03fe893`，CI success）** | **链空不再一律 NETWORK_ERROR + 本地保护态不被跨平台绕过 + e-extra 纳入 npm test**：①`getUrlWithFallback` 在链空时用 `computeEligibility` 只读回收真实跳过原因；限流退避返回 `RATE_LIMIT`，熔断/摘取/冷却/档位短路保持 `NETWORK_ERROR` 代表码但带 `isThrottleSkip`，跨平台兜底直接拒绝绕过本地保护（FAULT8：三次 429 全部 `RATE_LIMIT`、后两次零外呼；L1/L2/L3/L4 熔断期零外呼）；②`e-extra` 的 L3b/L4 夹具补 `playDeadReviveMs:300`，隔离 5 分钟 `resolveDead` 对断路器半开断言的干扰；③`npm test` 从 18 脚本扩到 19 脚本（新增 `test/audit/e-extra.js`），避免本地绿而 CI L3 红的覆盖盲区；④本轮实测：`npm test` 19/0（含 e-extra **90/0**）、冒烟 67/0、`stress-test` 12/0、`stress-round3` 14/0、`stress-round4` **133/0**、mutation **22 killed / 0 survived**、`lx-source.js` **288720 bytes**、`docs-audit` 待处理 0。 | 2026-11-14 |
| **v8.13.0 最终审计修复（2026-11-13，本地未提交）** | **代码/运行逻辑审计**：①`computeEligibility` 的 preview 冷却只拦非 128k，修复 128k 保底档被整源过滤（`buildSourceChain('kw','128k')` 重新包含冷却源，flac/320k 仍返回 `PREVIEW_COOLDOWN`）；②新增 `breakerTrialReady`，冷却到期的 open 与 half-open 同等视为“唯一试探就绪”，`qualityShortCircuit` 不再抢在 `canExecute` 前剪链；③resolveDead/playDead 的 trial 从链构建移到 `wrapExecute` preGate 消费，避免链构建吃掉 trial 后 preGate 再拦一次；④`probeSingleSource` handler catch 注释改为“直接三值失败、不回退旧 URL 探针”；⑤C6/T2/V18c/V25b/V25c/S5 夹具按新语义修正。`npm test` 18 脚本 rc0、冒烟 67/0、`lx-source.js` **286995 bytes**。 |
| **v8.13.0 F06/F07/F17/F32/F35/F45/F46 缺口补齐（2026-11-13，本地未推送）** | **审计第八节逐项落地**：`healthCheckJitterRatio`/`healthCheckPauseRetryMs` 进入 `USER_CONFIG/ALLOWED_KEYS/PARAM_LIMITS`；`probeSongPool` 支持数组配置/校验（默认 12 首，1~20 首）；`HEALTH_HISTORY_MAX=1008`（约 7d）；`platformSummary` 拆 `offCount/blockedCount/degradedCount/totalCount`（`deadCount=blockedCount` 兼容）；事件新增唯一 `eventId`；快照新增 `lastProbe/nextProbe/probeEtaMs/localThrottle/coldStart`，`probeSchedule` 与 `peekThrottle` 均为只读投影；`sortChainByHealth` 自带 eligible/skipReason 防线；F22 tier 间隔可配；F23 生产探测配置源码字面字段清理完成（`juheProbeCfg`/`buildProbeConfig` 只留 handler），输出仍可防御性剥离；F30 唤醒事件/ETA；F46 coldStart active 只表示预热窗口内。新增 `test/audit/health-snapshot-eta.js` S1~S11 11/0，`npm test` 18 脚本 rc0。 |

| **v8.13.0 Batch 3 统一 Eligibility 接入（2026-11-13，本地未推送）** | **建链运行期门只读接入**：`computeEligibility` 新增 `peekRuntime` 分支，读 `byQuality[q].rateLimitUntil/breaker.state/trialInFlight`，不推进 `open→half-open`、不消费 trial；`buildSourceChain` 改 `{runtime:true, peekRuntime:true}`，open/限流/半开在飞源不再进 eligible 链，冷却到期的 open 与未飞半开仍可入链交由 `wrapExecute` 唯一 trial 门。新增 `test/audit/health-eligibility-batch3.js` C1~C9 9/0，验证链与 `skipReason` 同 reducer、preview 冷却/质量档短路不入链、建链零状态变更/零事件。旧冒烟 T8 改为按档 `breaker.state==='open'` + 链拒绝断言（F42 下链层 code 可为 `PLAYBACK_FAILED`）。整仓 `npm test` 18 脚本 rc0。 |
| **v8.13.0 Batch 2 探测/质量档审计（2026-11-13，本地未推送）** | **逐档探测证据固化**：新增 `test/audit/health-probe-batch2.js` B1~B9 9/0，验证 suyinKuwo flac/320k/128k 三档齐全且目标全部走 handler（旧 URL 仅作 mock/临时回退）、每 target 一条 `probe_result` 且无 URL/歌名、flac FAIL+128k PASS 判源 PASS 不关源、本地断网 UNKNOWN 不关源、全档 FAIL 连续两轮才 AUTO_OFF、探测通过不清 playDead、单源探测默认只读仅显式 apply 才写状态、快照 `probeTargets` 无敏感字段、事件环过渡优先。整仓 `npm test` 17 脚本 rc0。 |
| **v8.13.0 Batch 1 开关权威拆分（2026-11-13，本地未推送）** | **userEnabled/manualOff/autoOff/effectiveEnabled 四层收口**：`runtimeToggles` 只做派生镜像；`toggleSource` 只写用户意图（`manualOff` + `manualOffAt`），探测只写 `autoOff/autoOffAt`；快照新增统一 `offAt`，与 `offReason` 同源（USER_OFF→manualOffAt、AUTO_OFF_PROBE→autoOffAt、SLEEPING→sleepAt、DEFAULT_OFF→0）；controls 导出/恢复新增 `manualOffAt`，重启后手动关闭的 offAt 不丢。新增 `test/audit/health-authority-split.js` A1~A9 9/0：用户关闭后探测不能自动开、连续 FAIL 不改 userEnabled、UNKNOWN 不关源、旧 runtimeToggles 入口仍解释为 AUTO_OFF。整仓 `npm test` 16 脚本 rc0。 |
| **v8.13.0 Batch 0 影子裁决（2026-11-13，本地未推送）** | **新旧资格并行 + diff 全解释 + 零行为变化**：新增只读 `shadowLegacyEligibility`，复现旧 `buildSourceChain` 的结构门（runtime/manual + playDead），不碰 breaker、不推进 half-open、不消费 trial、不写事件；`computeEligibility` 为现代裁决。新增影子裁决测试 S1~S12 12/0（已随 v8.13.0 单一路径收口删除）：正常源一致、手动关闭同码、auto-off 旧折叠成 USER_OFF、休眠旧结构门看不到、resolveDead 新门、单档短路新门、playDead 旧码折叠、运行期门不混入链层、每条 diff 有 explanation、影子只读、未知源、`eligibilityShadow` 日志开关不改链。影子日志默认关闭，打开只写 debug。整仓 `npm test` 15 脚本 rc0。 |
| **v8.13.0 状态机 v2 + 探测保真（2026-11-13，本地未推送）** | **快照只读裁决 + 探针不冒充播放**：`getHealthSnapshot` 每源新增 `eligible/eligibilityReason/eligibilityCode/eligibilityUntilMs`，与 `computeEligibility` 同源，链/跳过/执行门/面板不再各自解释状态；快照只读不写状态。新增 `test/audit/health-state-machine-v2.js` M1~M10（链项 eligibility、USER_OFF 最高、AUTO_OFF 只认 FAIL、探测不清摘除、单档隔离、短路可见、休眠优先、快照同源、只读、未知源）10/0；新增 `test/audit/health-probe-fidelity.js` F1~F10（逐目标三值、全 FAIL、超时 UNKNOWN、POST 透传、check/可播校验、单源隔离、不写质量账、不清摘除、事件无 URL）10/0。整仓 `npm test` 14 脚本 rc0。 |
| **v8.13.0 持久化 v2（F36/F57，2026-11-13，本地未推送）** | **control 独立 + v1 兼容 + 可回滚**：`exportHealthState` 升 `schema v2`，`controls` 与健康元数据分离；`restoreHealthState` 仍接受 v1；新增 `controls-only` 恢复路径（`sources:{}` + `controls`），控制态不绑 `sourceVersion`、只按 7 天 TTL/64KB 校验；`healthV2Enabled=false` 回旧 v1 导出，旧宿主忽略 v2。`aa-p3-persist` 扩至 A1~A10（v2 结构、v1 兼容、controls-only、回滚开关）10/0。 |
| **v8.13.0 健康整功能重构**（2026-11-13，本地未推送） | **开关权威拆分 + 三值探测 + 真实播放回传 + 半开单请求**：①新增 `userEnabled/autoOff/autoOffReason/autoOffAt`，`structuralSkipReason` 区分 `user-off/default-off/auto-off/play-dead`，App 不再把自动关闭诊断成手动关闭；②探测结果改三值 `PASS/FAIL/UNKNOWN`，超时/连接错误不累计失败，HTTP 4xx/5xx 才 FAIL；`suyinKuwo` 探针补 `320k`（flac/320k/128k 三档逐目标），`applyProbeResult` 按档记账、PASS 不再清 playDead；③`playDead` 只由 App `reportPlayback` 真实播放失败累计，取链失败/准入失败不再误摘；真实播放成功/探测成功/链成功按各自证据复活，半开期只放**一个**试探请求（source 级 trial，防整链涌入）；④`exportHealthState/restoreHealthState` 增 `controls`（用户意图 + autoOff 短 TTL 6h），重启后用户手动关闭不会被静默恢复；⑤`getHealthSnapshot` 增 `userEnabled/autoOff/offReason/autoOffAt/probeTargets`，App 4 主状态 + reason；⑥`config` 增 `probeConcurrency`（1~8，默认 3），探测限并发；⑦新增 `probeSource`（默认只读，`apply:true` 才落账）与 `reportPlayback` action；⑧新增统一 `computeEligibility` 作为链构建/诊断唯一资格入口，`sleeping` 不再进链、观察源默认关闭不再误报 AUTO_OFF；`controls.manualOff` 独立持久化，默认关闭源不会在恢复时冒充用户关闭；`suyinKuwo` flac/320k/128k 探针优先走真实 `suyinKuwoGetUrl`，handler 抛错才回退旧 URL 探针；`suyinQQ` 观察探针补 320k（128k/320k 双档），`suyinMigu` 上游无档位参数不补；`helloworldKw`/`kuwoOfficial`/`suyinQQ`/Juhe 五源/星海后端/ikun/huibq/wyOuter/changqingVip 也试点 handler 探针（各自保留旧 URL 回退）；`suyin163`/`suyinMigu` 通过 `handlerStyle:"songInfo"` 薄适配复用真实 handler（旧 URL 仍保留回退），结果带 `viaHandler` 供诊断；`QUALITY_SHORT_CIRCUIT` 并入 `computeEligibility`，链构建不再二次过滤；V9a 增加 `--expose-gc` 缺失即 exit 3 的守卫，避免测成假失败；⑨冒烟 T29/T31 重写，`s-health-events` 22/0、生命周期 14/0、新增 `v-eligibility` 6/0。⑩**F39/F41 按档熔断/限流**：每个已请求档位独立 `req/success/fail/breaker/rateLimit`，`canExecute(source, quality)` 以档位为唯一执行门；源级 `state` 只做聚合，任一档 half-open 则 half-open，全部已建账档 open 才 open；429 只退避命中档、不记 fail、不连坐 128k。**F40 半开单 trial**：档位 `trialInFlight` 并发第二次直接拒绝，成功 close、失败/429/本地拦截回 open；半开首次 trial 不被 `QUALITY_SHORT_CIRCUIT` 二次拦。新增 `test/audit/health-breaker-quality.js` Q1~Q5 5/0。**F42 resolveDead/playDead 分层**：取链/准入失败只记 `resolveDead`，App `reportPlayback` 真实失败才记 `playDead`；取链成功只清 resolveDead，真实播放成功才清 playDead；`admit` 输出 `resolveDead` 建议（仅 strong hardFail）；新增 `test/audit/health-resolve-dead.js` R1~R4 4/0。**F17/F68 platformSummary** 改按实际 eligible 聚合，open/half/playDead/sleeping/档位短路源不再计入 active，并新增 L5；**F38 scoped 清账**：`toggleSource` 走 `{scope:"authority"}`，只清失败缓存/摘除/熔断/限流/探测态，保留 byQuality 质量历史，`clearSourceLedger(id)` 仍为完整归零，新增 S1~S2 2/0；**F21 探测调度**：间隔 ±10% jitter，检测到播放/取链流量在途时暂停本轮，新增 N1~N2 2/0。整仓 `npm test` 9 脚本 rc0。

**F16 质量档矩阵数据面**：`getHealthSnapshot.byQuality` 每档新增 `fail` 字段，App 可逐档展示请求/成功/失败/耗时，不再只用源级成功率掩盖单档故障；App 侧新增 `buildQualityMatrixRows` 与健康页音质列展开，HS9 9/0。 | 2026-11-13 |
| **v8.13.0 验证补证**（2026-11-13） | **G7 平台 ID 链真实验证**：新增 `scripts/verify-real-platform-chains.js`，先走 QQ/网易搜索拿 `songmid/id`，再隔离 `juheTx` / `wyOuter` 调 `musicUrl`。实测 wy 输入 ID `2668397359` → `sourcePlatform=wy`、`subSource=wyOuter`、host `m701.music.126.net`；tx 输入 songmid `0039MnYb0qxYhV` → Juhe 303 指向 vkeys，vkeys 返回 `code:503`，溯音QQ `-403`，源侧正确拒绝为 `NOT_FOUND`，不伪造 tx 交付。结论：wy 原生 ID 链成立；tx 原生链当前被上游 503/403 阻断，属于外部依赖缺口。2026-11-13 09:44 复测：vkeys 直连不带 quality 可返回 `code:200` 的 60 秒试听（ffprobe 60.029s / 960887 bytes），但 Juhe `quality=6` 仍 `503`，源侧连续 5 次 `NOT_FOUND: Juhe重定向校验失败`；tx 既不稳定也不是完整曲目，G7 未闭环。 | 2026-11-13 |
| **v8.13.0**（源完全体：12 登记源 / 10 上链 / 2 观察；Provider Contract 加载即校验；生命周期治理（七步准入/五条退出/一进一出）；协作式真取消；单文件构建；退役 8 源。**P3**：新增 `exportHealthState`/`restoreHealthState`（schema v1、源版本 8.13.0、7 天 TTL、256KB、禁止 URL/歌名键），只恢复 `breaker/byQuality/playDead/qualityShortCircuit`，不写 `successCache/failCache`；跨平台目标收敛为 `tx→wy→kw`；mg/kg 保留直连但由 `suyinKuwo` 实际交付酷我 CDN 时 `sourcePlatform` 回填 `kw`，不再冒充咪咕/酷狗；`aa-p3-persist` 6/0、`u-cross-platform` 15/15（U15 先红后绿）） | 2026-11-12 |
| **v8.12.5**（死代码清理：删除未被任何路径调用的 `getFailCached` 包装与 `safeConsole.error`，运行行为不变；源仓 25 个测试入口全量回归（核心 19 + 压测 3 + 专项 3）） | 2026-11-12 |
| **v8.12.4**（P2 负向归因：缺片返回 `TRUNCATED_MEDIA`、`byteLength`/base64 不符返回 `BAD_ENVELOPE`，probe/admit 均保留错误码；X5/X9/X11/X12 先红后绿；T8 错误码总数 12→14） | 2026-11-12 |
| **v8.12.3**（2026-11-12） | **P2 桥媒体信封**：App 二进制响应改 base64 信封（1MiB 从 3.57x/87ms 降到 1.33x/4.43ms 量级），>256KB 按 256KB 分片；源侧 `toBytes` 识别 `__lxMedia:2`，`body` 与 `chunks` 均支持，分片逐片解码（避免拼串后中间 `=` 非法），`byteLength` 不符返回 null，0 字节返回零长 `Uint8Array`；旧 `{type:"Buffer",data}` 继续兼容；新增 `x-media-envelope` X1~X8，首跑 2/4 红、修后 8/0 | 2026-11-12 |
| **v8.12.2**（2026-11-12） | **P1 降级所有权**：`inited` 5 个平台显式声明 `fallbackOwner="source"`，App 对声明源不再重复换源；新增 `w-fallback-owner` W1/W2 | 2026-11-12 |
| **v8.12.1**（2026-11-11） | **跨平台缓存失效 + 面板开关**：①`toggleSource` 关闭/开启子源时清 10min 跨平台结果缓存；②成功缓存命中若来源已被手动关闭则丢弃重解析；③健康面板只暴露 `crossPlatformEnabled` 总开关（9 布尔/37 键，三语 874）。`u-cross-platform` 9→10（U10 先红后绿） | 2026-11-11 |
| **v8.12.1 审计补强**（2026-11-11） | 新增 `test/audit/v-cross-platform-stress.js` V1~V13：20 并发同歌 / QQ 搜索不放大 / 50 次顺序只搜 1 次 / 201 首缓存上限 / 总开关零跨平台 / 关源与重开 / remix-only 全拒绝 / 主跨交替不串 / 全目标 5xx 保留原码 / 慢主平台并发 / 事件隐私 / 主命中零跨平台 / 同名同歌手时长差 199s 拒绝；实跑 13/0。审计 **349** / 压测 159 / 冒烟 67 = **575**。 | 2026-11-11 |
| **v8.12.0**（2026-11-11） | **跨平台兜底**：主平台 `NOT_FOUND`/同名错歌/网络超时时按 `tx→wy→kw` 换平台，严格歌名归一 + 歌手分词 + 时长 ±5s；目标平台 ID 独立（不把 kw rid 丢给 tx）；确定性失败立即回退、`NETWORK_TIMEOUT` 等 6s grace；10min 跨平台缓存 + 清主平台失败缓存；`cross_platform` 事件；`juheTx` 默认开启。`u-cross-platform` 9/9 | 2026-11-11 |
| **v8.11.7**（2026-11-10） | **健康面板配置可管**（App 音源健康页 B 方案配套）：①`config` 写模式新增 8 个布尔开关并严格校验 `typeof value === "boolean"`——`"false"`、`0` 等非布尔值不再被静默写入；②数字白名单补齐 13 键（高音质缓存/验真超时与阈值/竞速批参数/冷启动族/档位短路族），并补齐对应 `PARAM_LIMITS`，防极端值；③`verifyDurRatio`/`verifyDurGapSec` 允许 0（0=关闭该门槛），不再被 `<=0` 一并拒绝。`e-extra` K4c 由「有意不开放」改为「可写并读回」，新增 K4d/K4e，第二轮审计 94 通过 / 0 失败。|
| **v8.11.6**（当前，2026-11-10） | **L4 收尾加固**（第二提交）：①`buildSourceChain.push()` 不再直接 `isPlayDead`，改 `structuralSkipReason()`（unknown-source/manual-off/play-dead 三态，无副作用）；`skipReason()` 拆「纯结构判据 + 运行期判据（`canExecute`/限流）」——修第一版「建链调 `skipReason` 提前把 breaker 从 open 推到 half-open、消耗半开试探」导致 e-extra L3/L4 与 round4 V5c/V5d 外呼 0 次而红。②新增 `toggleSource(target,enabled)` 为源开关唯一入口，开/关都 `clearSourceLedger` 并打日志（旧实现只开侧清账）。③`fallbackRace` 删 `aggCode/mergeCode`（「业务码一旦出现即固定」），改 `attempts[]` 累积 + 末尾 `admit({stage:'fallback'})`，代表码按 `CODE_RANK` 取最高，`NOT_AUDIO` 不再被 `NOT_FOUND` 吞成 1h 歌级锁。④新增 `probeByHeaders`：GET 无字节且响应头不足时补只取头探针（HEAD 1500ms，405 回退 GET Range 0-0），证据 weak→medium，不再直接 `ok:null`。⑤`r-admission` 补 A16~A20 共 **23 条**（链过滤/关源清账/fallback codeRank/HEAD 补证/非 strong TTL 全遍历），逐条注入回退均变红。门禁：冒烟 67、审计全 0、round3 14/0、round4 133/0。|
| **v8.11.5**（2026-11-10） | **L4 裁决层落地**（设计框架 draft-1 全采纳）：①新增 **L0 归一层**（`decodeBase64Ascii`/`toBytes`/`kindOf`/`headerEvidence`/`totalBytesOf`）——App 原生桥 `sendAction(action, JSON.stringify(data))` 使 `binary:true` 的 Buffer 到音源侧变成 `{type:"Buffer",data:[…]}` 普通对象，旧 `isByteView` 为假 → 全源判 `NOT_AUDIO: 交付内容是 JSON 对象而不是音频`；归一后同链在模拟桥里 `ok=true/evidence=strong/kind=audio`。②`probeAudioDelivery` 重写：429→`RATE_LIMIT strong`；非 200/206 仅 404/410 判 `LINK_EXPIRED strong`、其余判 `NETWORK_ERROR weak`；有字节按 sniff 分类（audio 放行 / empty·playlist·json·html 判 `NOT_AUDIO`）；无字节只看响应头，**不再因拿不到字节判 NOT_AUDIO**。③`verifyDelivery` 失败带 `err.evidence`/`probeInfo`，新增 **medium 尺寸比分支**（无真实时长但有 `origDur≥90s` 与总字节时，`minFull=max(128000, origDur*3000*VERIFY_DUR_RATIO)`）。④新增 **L4 段**：`ADMISSION_POLICY`（PASS/FRAGMENT/NOT_AUDIO/RATE_LIMITED/BUSINESS/TRANSIENT/BROKEN 七 verdict 对应 deliverable、TTL、记账类别、源级冷却）、`CODE_RANK`（交付类 3 > 业务类 2 > 网络类 1）、`verdictOfCode`/`strongestEvidence`/`isFragmentInfo`、`admissionLedger`（非 strong 证据 TTL 一律 ≤60s、playDead 仅 strong 可置位）、`admit(input)`（trialMark → probe.ok → fallback attempts → delivery → error.code 五级短路）、`skipReason()`（unknown-source/manual-off/play-dead/breaker/rate-limited）、`clearSourceLedger()`、`trialMarkOf()`。⑤`applyAdmission(adm,ctx)` 成为**唯一**把 ledger 翻成 `record*` 的 reducer；`wrapExecute` 成功路径走 `admit({probe})`、catch 整段换成 `admit+applyAdmission`；`getUrlWithFallback` 的 `mergeLastCode` 删除，改 `attempts + noteAttempt + 末尾 admit`；`toggle` 改调 `clearSourceLedger`；`fallbackRace` 的 details 补 `evidence`。⑥新增 `test/audit/r-admission.js`（A1~A8/A2b/A3b/A3c 共 11 条，首跑 0/11 全红且失败理由均为「功能缺失」，实现后 11/0；K14 再补 A9~A15 共 18 条，最新 18/0，L0+L4 全部新函数行覆盖 100%）；`__debug` 增 9 项导出。门禁：冒烟 67 组、审计 261、`stress-test` 12/0、`stress-round3` 14/0、`stress-round4` 133/0 全 rc=0。|
| **v8.11.4**（2026-11-10） | 云端 L1~L7 真测暴露的 **F-01 错歌兜底**：①`xinghaiBackendGetUrl` 的 `songId ?? getHashOrMid ?? "1"` 在无 id 时兜底成 1 号歌，该源只按 mid 出链、`name`/`singer` 不参与校验 → 结构上必交付别人的音频；现缺 id 直接抛 `PARAM_ERROR`（显式带 `err.code`）。②B 方案片段兜底只判「是不是 5 秒音频」不判「是不是这首歌」，错歌恰为 5 秒即被标「试听版」放行；现加 `fragAnchor = getHashOrMid(songInfo)` 前提，无锚点不交付片段、报错不猜歌。新增 `test/audit/q-dfix.js` Q5（直调 `SOURCE_HANDLERS.xinghaiBackend.fn`），先红 `code=undefined` → 后绿 `code=PARAM_ERROR`；真网复验「无 id 不存在的歌 → 拒绝」「有 id 真实片段歌 → 正常 128k」。同版入库 `tools/live/{host,run}.js`（真宿主桩 + L1~L7 实跑），文档登记见 AUDIT_MATRIX/READTHROUGH/TESTING。|
| **v8.11.3**（2026-11-10） | 源开关失败缓存失效（D-01）：`toggle` 手动开启某源时旧实现只重置熔断/限流/探测状态，**没清失败缓存**——失败缓存是 `fail_<平台>` 粒度（404 记 1h、410 记 1min），开启新源后仍命中「歌不存在」，新源根本没机会被调用（体感「开了还是不出歌」）。现按该源声明的 `platforms` 前缀精确失效，并给自建 LRU 补 `keys()`；新增 `q-dfix` Q3 先红后绿。|
| **v8.11.1+**（2026-11-09，未发版） | 第六轮缺口审计的修复：①`assertDeliverableUrl`（C-1）——上游返回 `javascript:`/`file:`/`data:` 时改报 `PARAM_ERROR`，不再误判成 `LINK_EXPIRED`（『签名URL已过期』的排障方向完全是错的），`PARAM_ERROR` 失败缓存改 1min；②`inflightUrl` 同歌同档并发合并（G4）——同 key 5 并发从 5 次外呼降到 1 次，失败也共享，`INFLIGHT_URL_MAX=200` 兜底；③星海备挂载条件改按 `PLATFORM_TO_XINGHAI_BACKUP` 过滤（D-26）——旧条件漏了 mg，每次白 push 一个必败源；④7 个审计脚本接入 CI（G1）——此前 `grep -c "audit/"` = 0，22 条 A 级断言从未守过提交 |
| **v8.11.2**（2026-11-09，未发版） | D-32 过期缓存兜底（实测死代码→已修）：`createLRUCache.get()`/`getCachedUrl()` 过期不再删条目，兜底改跨档查找（原只查请求档槽，实交付档不同则永不命中）；V22a/V22b 上锁，V 组 66→68 | 真机引擎盲区（D-28）：①`probeAudioDelivery` 的交付体判定裸用 `Buffer.isBuffer(body)`——App 的 QuickJS 宿主（`android/app/src/main/assets/script/user-api-preload.js`）**只注入 `lx.utils.buffer`、没有全局 Buffer**，真机上抛 `ReferenceError` 被归一成 `NETWORK_ERROR`，再落进「网络错误拿不准放行」分支 → **JSON 假链接被当成功交付**，交付真实性闸门在真机上等于失效（Node 里 Buffer 在场，228 条断言全绿恰好把它盖住）；改 `ArrayBuffer.isView`/`Array.isArray` 判字节，无 Buffer 环境同样成立；②断言补漏（D-28b）：Q3 旧判据 `typeof Buffer || Buffer.isBuffer` 用「或」，出现裸引用也绿；Q4 定义了 `origBuf` 却没真删，只测「能加载」；现 Q3 改硬判据（非注释代码中禁止 `Buffer.xxx`）、Q4 真删后加载、新增 **Q7 行为断言**（删 `globalThis.Buffer` 跑交付验真，JSON 必须判 `NOT_AUDIO`，任何放行即红）；e-extra 88→89 ；③`sniffAudioBytes` 空体/极短体（0~16 字节）不再按 content-type 判成「音频」——改判 `kind="empty"` 并由 `verifyDelivery` 返回 `NOT_AUDIO`，修掉「0 字节响应被当成功交付、连失败缓存都不进」的 D-29；④新增 `test/stress-round4.js`（V 组 **66 条**，第四轮压测压「判据」：故障谱系 150 组零假成功、100 并发合并且只外呼 1 次、220 并发无违约、缓存 LRU 400/700 首边界、熔断全周期、限流滑窗、降档预算、随机 2000 次不变量、soak 4000 次堆收敛、20 次重载不跨实例；后续补 V11~V17：MISMATCH 拒错歌、验真时长三阈值边界、CONFIG_ERROR、配置脱敏与写白名单、logEnabled 静音、raceBatchSize 串并行、音质短路拦停、冷启动预热开关与 TTL；音质短路到期放行经 5 轮端到端尝试无法隔离，改由只读测试钩子 __debug 在判据层验证（V17 四条 + V19 两条，双向反向验证均红）） |
| **v8.11.1** | 压测加固（2026-11-08）：新增 `test/stress-test.js`（G1 档位矩阵 / G2 30 并发 / G3 探针故障注入 14 种 / G4 duration 边界 / G5 2000 首长跑堆增长 / G6 全档片段兜底 / G7 冷却误伤 / G8 缓存命中开销，共 32 断言）。压测暴露并修复三处：①`httpRequest` 把 `{` 开头文本 parse 成对象后，验真判成 unknown 被「拿不准放行」→ 交付一段 JSON 给播放器（点歌没声），现直接判 `NOT_AUDIO`；②源级限流冷却从「单歌三档全片段」改为「同源 ≥2 首不同歌都全片段」的跨歌证据，避免一首 VIP 歌把同源其他能播的歌一起冷却 5 分钟；③片段直链是临时签名，兜底加 10 分钟 TTL，过期不再拿旧链糊弄；④**交付真实性闸门的 5 个开关 + 4 个阈值此前不在 `USER_CONFIG` 白名单**，`cfg()` 永远返回默认值，「可关闭/可回滚」实际是空话（实测 `__lxSourceConfig.verifyDelivery=false` 完全无效），现已全部纳入白名单（布尔键用 `??` 防 false 被吞）；⑤**单源链绕过预算**：链上只有 1 个源时 `fallbackRace` 直接 `await`，不经 `raceFirst`、不受任何 deadline 约束——实测单源 8s 无响应时 flac 档跑 20.4s、末档 floor 再跑 20.4s，单次点歌 **40.8s**；已给单链分支补单源硬上限，实测降到 **14.0s**；⑥新增交付类错误码补中文可读文案（App 直接展示 message）；⑦**二轮全覆盖审计（57 项）+ 压测重做（10 组）**：抓出 65 处 `throw` 未赋 `err.code`（App 拿 undefined）、歌词超时翻倍到 10.2s、源级冷却导致新歌连片段都拿不到，均已修；留 1 项源级冷却未拦请求待专项排查｜**第三轮全仓结构治理 + 全仓审计 + 全新压测**（同日）：①结构治理 10 项——归档 3 份过期报告进 `docs/archive/`，`AUDIT_PLAN` 897→430 行、结果部分拆出 `AUDIT_RESULTS`（含 D-01~D-19 缺陷总账），新增 6 份文档（`README` 文档地图 / `ARCHITECTURE` / `TESTING` / `SCRIPTS` / `CHANGELOG` / `AUDIT_MATRIX`），覆盖矩阵 **58 个 tracked 文件 / 14100 行 × U~Z 七维，未覆盖文件 0**；②`test/audit/f-repo.js` 六组 50 项（U 静态 13 / V 交叉引用 8 / W 脚本自洽 9 / X 功能联动 9 / Y 残留死码 6 / Z 资源 5）；③`test/stress-round3.js` T1~T12 只压「态」（跨档总预算不累加、源级冷却与本地限速同码分离、片段→完整版翻转、闸门 8 组合矩阵回滚真实性、config 热更新与 9 个闸门键不可远端改、12 错误码注入、probe 与取链不互锁、写满容量堆增长、三档交替无串槽、熔断不跨源污染）；④修 4 个真缺陷：**D-16（高）`scripts/doc-sync-map.js` 顶层 `process.exit(main())` 会静默杀掉任何 require 它的进程**（表现为 f-repo 截断且退出码仍 0、X/Y/Z 24 条断言从未执行），同类隐患一并修 `docs-audit.js`、`self-check.js`；D-17 删 3 个只定义不用的死常量（3139→3136 行）；D-18 README 两条链接指向已归档文件；D-19 `SOURCE_TOGGLES` 计数口径改以 `parseToggles()` 解析出的 20 键为准；⑤T2/T3 判据由空断言收紧为「冷却分支文案 + 第3/第1 外呼比 = 1/3 + 不锁死」，并做 red-green 反向验证（禁用冷却 → 断言必红）；13 道门禁 rc 全 0；**第四轮元审计（同日）**：新增 `test/audit/g-meta.js`（M1~M12）**专审断言本身**，抓出 **10 处写死 true 的伪断言**（`a-static` A5/A6/B1、`e-extra` L3/M1/M4/M5/N3/N4/O2/O4），其中 B1（外呼唯一通道）/M1（并发布明确结果）/M4（退避真生效）改成真判据，其余降为不计入通过/失败的 `· note`；M9 抓出 `f-repo` 与 `g-meta` 顶层 `process.exit` 无守卫（同类 D-16）；另修 3 处判据自身错误（M2 误报工具函数的 `typeof`、M4 解析 0 项却报绿、M6 把活键 `raceMatchWaitMs` 当死键）；发现 `docs/audit-plans/round1~3.md` **从未进 git**（本轮连同 round4 一并入库）；回归 a-static 10/0、e-extra 55/0、f-repo 50/0、g-meta 12/0，覆盖 63 文件 / 15338 行；**H 组未测源开启（同日）**：新增 `test/audit/h-toggles.js`（H1~H14）——每条只开一个默认关闭/从未开启的源，mock 按其真实响应形状返回，断言拿到 https 直链且 `subSource` 正确；覆盖 helloworldKw/星海后端/酷我官方/Juhe×5/聆川/gdWy/溯音QQ/溯音咪咕/酷我封面/星海备，**14/0**；首跑全绿后注入 3 处回退（code 200→403、Juhe 200→500、封面清单清空）**三条全红**再还原，排除恒真空断言；新脚本被元审计当场抓 M7（TESTING 未登记）+ M12（输出 ID 格式），修脚本而非放宽判据，`g-meta` 回到 12/0；**O 组覆盖率（同日）**：用 `NODE_V8_COVERAGE` 跑 10 个入口采集 39 份 json，按「覆盖每行行首 offset 的最内层 range」判定（用外层 range 会得出假的「未执行 0 行」），实测未执行代码行 **829/1811 = 45.8%**、208 个未执行区间、137 个函数中 115 个有未执行行；据此补 `e-extra` U500/U410/U404/U429/U403 五条「上游状态码 → 错误码」断言（含错误对象是否真带 `code`），e-extra 50→**55/0**；覆盖率暴露的零执行重点：`httpRequest` 五状态码分支、`truthQ` 降档链、`verifyDelivery` 放行与三类非音频判定、`sniffAudioBytes` 头部解析、`realQuality` 回填、`recordBusinessFail` **整函数从未被调用**，以及 9 个默认关闭源的整条取链接收链；**五轮审计（2026-11-09，审断言）**：变异测试 12 算子 100% killed + INV 6 条 / EDGE 5 条 / FAULT 8 条 / MEM 3 条（`e-extra` 57→78、`g-meta` M14、`stress-round3` T14）；修复 D-20（5 秒片段被当 FLAC 完整版交付且写进缓存，删三处内层 `setCachedUrl`）、D-21（NaN 绕过配置校验致实例所有请求超时，校验加 `Number.isFinite`）；22 条断言经注入确认能红，EDGE5/FAULT7b/INV2/INV5 如实降级为防回归；补多源换源 INV2b、429 连发 FAULT8/8b，并给快照加 rateLimitActive（面板「限流中」在退避期即可亮，不再显示成正常） |
| v8.11.0 | 交付真实性闸门（2026-11-08）：①交付前 1KB 字节验真（FLAC STREAMINFO / MP3 Xing 算真实时长），「能播但只有 5 秒」的试听片段不再被当 FLAC 交付——实测 VIP 歌三档统一 84972 字节 / 5.3 秒，修复后全部拒收并换源，同曲最终交付 46,787,765 字节 / 199.4 秒真 FLAC；②音质标签回填真话（请求 flac 实得 128kbps mp3 → 显示 128K）；③降档链修复 128k 终档被截断；④缓存双入口验真 + 移除 helloworld 内层缓存；⑤源级限流识别（同源三档全片段 → 判定被风控，冷却 5 分钟转跨平台）；⑥巡检同判据（probe 片段判定 + 日报片段率单列）；冒烟 60→67 组，新增 probe 时长解析自检（mp3/flac × 完整/片段 4 例） |
| v8.10.12 ~ v8.10.5 | 巡检与治理闭环（2026-11-07 ~ 11-08）：端点登记表单一维护（registry + source-toggles + 三态对齐自检：启用源必须至少有一个登记端点）、candidate-audit 专项、健康日报基准日按端点各取、半开态收口（业务失败 / 429 不得永久滞留 half-open）、huibq 探针形参遮蔽修复、validateUrl 返回 trim 后 URL、可播校验超时不再记 410、LINK_EXPIRED 必须带 err.code、探测素材改为免费歌池轮换 |
| **v8.10.4** | 可播校验错误码修复（2026-11-08）：①`isAudioPlayable` 超时/网络异常不再判死链，改抛 `NETWORK_TIMEOUT`/`NETWORK_ERROR` 等原码 → 弱网走 180s 熔断 + 半开探针自愈（旧实现被当成业务失败，不熔断不冷却）；②三处 `LINK_EXPIRED` 抛错补 `err.code`（旧实现只把码写进 message）→ 410 死链才真正计入 `byQuality.linkExpired` 与 1min 失败缓存；冒烟 55→57 组（T56 超时 / T57 410），均 red-green；冒烟共 60 组 |
| **v8.10.3** | 全覆盖审计修复（2026-11-07）：15 项隐性缺陷全修——①`probeSingleSource` 形参 `cfg` 遮蔽全局 `cfg()`（huibq 唯一冷启动源探针 100% TypeError、请求从未发出）；②429 不再计入 `byQuality.fail`/成功率分母 + 半开遇 429 收口；③降档按**实交付音质**入缓存槽；④失败缓存命中还原代表性 `code`；⑤平台分组改由竞速链生成（消除手写清单漂移）；⑥探针通过一并复位断路器/限流；⑦末档预算上界显式钳制；⑧`validateUrl` 返回 `trim` 后 URL；⑨320k/128k 单档预算 4s→5s 对齐单源超时；⑩删死键 `raceOverallTimeoutMs`、暴露 `raceBudgetMs`；⑪huibq 假成功判据单点化并补进探针；⑫lingchuan 补 `platforms` 声明；⑬A19 备注 20→144；⑭冒烟新增 T50–T55（回退必红），当时 55 组 |
| **v8.10.2** | 记账顺序修复 + 半开收口（2026-11-06）：①`wrapExecute` 改为**先 validateUrl 后 recordSuccess**——旧顺序把"URL 非法"的请求既记成功又记业务失败，成功率/健康分双记账失真；②`recordBusinessFail` 与本地节流分支补**半开收口**：half-open 试探的业务失败/节流跳过一律 `half-open → open` 并刷新 `lastFailureTime`，否则源会永久停在 half-open（`canExecute` 恒 false）；③冒烟新增 T49 断言收口，T46 放宽限流干扰；`recordBusinessFail` 加入测试导出块 |
| **v8.10.1** | 缓存 LRU delete 补修 + 用例真化（v8.10.1，2026-11-06）：`getCachedUrl` 分级 TTL 过期分支调用 `successCache.delete()` 而 LRU 无该方法 → 高音质缓存超 30min 重播必抛 TypeError（实测复现）；补 `delete(key)`；注释/DEV_GUIDE 同步；冒烟 T46/T47/T48 由空壳断言改为真行为验证（T48 先在旧实现复现崩溃再修实现转绿） |
| **v8.10** | 分档预算 + 冷启动豁免 + 缓存分级（2026-11-06）：①分档预算 flac 6s/320k 4s/128k 4s + 末档保底 3s（防高音质吃满总预算饿死低档致点歌无声）；②冷启动源探针超时放宽到 30s + 豁免自动关闭（onrender 冷态 30s 不再被 20min 误摘）；③短路探路窗口 6h→1h（源临时波动后用户不用等 6h 才恢复高音质）；④高音质缓存分级 TTL——flac/320k 30min（原 6h 链接已死仍返回死链），128k 保持 6h；⑤历史快照 60→144（10h→24h，趋势图跨天不断）；新增 5 配置键 + 冒烟 T46/T47/T48 |
| **v8.9** | huibq 平台能力收窄 + 收尾修复（2026-11-06）：实测 tx/mg/kg 必败（"无法获取播放链接"），从三平台链尾移除，仅保留 kw/wy 进链（省 1~1.5s 白耗）；source-audit.js 跑完自动退出（防进程常驻）；hyw 候选状态修正为"已判否（自动复检）" |
| **v8.8** | 竞速引擎改造（2026-11-06）：6 条全做——全链分批错峰并发（消灭"竞速3+串行 rest"）、跨音质档共享 12s 总预算、档位短路（历史 0 成功的档跳过 + 6h 探路）、冷启动源预热与超时放宽（huibq 8s）、gdWy 配额源降后批、verified 精确等待；新增 7 配置键 + 冒烟 T40/T41/T42/T43 |
| **v8.7** | huibq 假成功治理（2026-11-06）：实测上游"无法获取播放链接！"仍返回 `code:0` + 一条可播但不属于该平台的兜底链（酷我 panspace 206）= 静默播错歌；改为按 msg 失败词判失败 |
| **v8.6** | huibq 默认开启（2026-11-06）：全源巡检实测 kw/wy/tx/mg/kg 全平台 flac/320k/128k 均出链可播，纳入 A 方案——五平台链尾兜底 + 探针自动托管（onrender 免费实例冷启动慢，仅前面源全失败时打到） |
| **v8.5** | 巡检工具与监控口径升级（2026-11-06）：新增 `scripts/source-audit.js` 全源取链巡检工具 + `docs/SOURCE_AUDIT.md` 基线（每次巡检对照打勾）；`scripts/probe.js` 对取链型端点加真实取链 + Range 可播二次校验（治理"端点✅但源 410 死链"假阳性，如 xcvts 由假✅转真❌）；huibq 探针补齐；真死域名排除清单更新（移除已复活的 ikunshare） |
| **v8.4** | 全源全接口深度巡检修复（2026-11-06）：逐源真实调用 35 组 → 溯音酷我 128k br 修正（br=7→9，实测唯一可播、flac/320k 为 VIP 死链）；星海后端去无效 X-Token 匿名适配（上游 403"请使用官方版本"）；可用源 15→21/35。剩余失败：xinghaiBackup/lingchuan 域名死（归档）、juheWy/Kg 服务端受限、suyinQQ 403、suyinMigu 上游 IP 被咪咕封（均已默认关闭） |
| **v8.3** | ikun 默认开启（A 方案，2026-11-06）：公益版免卡密，默认进 kw 链尾兜底 + 每 30 分钟自动探测（tier=secondary）+ 探测失败 2 次自动关/恢复自动开自愈闭环；健康面板 kw 平台分组补 ikun |
| **v8.2** | ikun 探针接入 + POST 探测修复（2026-11-06）：默认关闭源补齐健康探针（用户手动开启后自动监控健康：POST `/music/url` 固定歌 + code200/url非空 + Range 可播二次校验，tier=secondary 每3轮一探）；修复 `probeSingleSource` 漏透传 `method`/`body`（juhe 五源/ikun 等 POST 协议型源旧实现实际发 GET → 404/405 误判失败） |
| **v8.1** | 候选实证半自动化：`scripts/candidate-audit.js` 输入候选 URL → 自动 mock 加载 + 静态提取 + 实证报告草案；`scripts/recheck-candidates.js` 判否候选恢复探测（触发式待办自动监控，2026-11-05）<br>ikun 源复活（2026-11-06）：域名 `api.ikunshare.com`→`c.wwwweb.top`、接口 GET `/url`→POST `/music/url`、公益版免卡密（实测 rid=228908 出真实128k链） |
| **v8.0** | 全量审计修复 + 自动健康日报 + App 配合功能（趋势图/配置热更新/平台降级） |
| **v7.0** | 候选源生态：helloworld（kw 高音质竞速）实证接入，fish/hyw/qdy/jiexiang/lx 等候选逐层实证判否 + 自动摘死源（播放连续失败摘除）+ 健康分 10 分制 |
| **v6.0** | 音质协商链 + 全链路审计 + 子源透出（播放页显示「平台·子源名」） |
| **v5.0** | 配置化全参数 + 发布前自检门 |
| **v4.0** | 智能调度：仓库级统计 + 死源建议/自动标记 + 失败归因 + Juhe 源族 + 并发限速 + 自适应探测 |
| **v3.0** | 健康系统雏形：失败原因结构化 + 健康权重 + 竞速校验 + 歌词封面透出 + 健康快照 |
| **v2.0** | 工程化：CI 冒烟 + 巡检 + 协作规范 + 配置化可选源 |
| **v1.0** | 基础四源（kw/wy/tx/mg）+ 高音质双源冗余 + 失败缓存 |

### v8.11.1 补丁：D-39 message 时长回填

- **D-39**：`parseMessageSongInfo` 解析出的 `duration` 从未回填 `songInfo`，导致调用方没传
  `duration` 时 `originalDurationSec` 恒为 0、时长校验整体短路——声称 1:05:00 实际给 60 秒
  仍照常交付并标 flac24bit。修：歌名校验后按需回填 `songInfo.duration`。
- 测试：V38（网易云 VIP 不可试听，双边）、V39（`hh:mm:ss` 三段，双边）、MU22。
