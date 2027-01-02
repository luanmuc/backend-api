# 测试基建索引（test/）

> **76 个入口**，**没有统一 runner**，逐条跑；CI 必跑子集已全部并进 `npm test` 的 **74 个脚本**（70 个 `node test/...` 脚本 + 2 个 `--expose-gc` 压测 + 1 个 `manifest:check` 生成器检查；2026-11-16 把 CI 的 L3/L4 审计清单全量并入，此前本地只跑 26 个，`f-repo` 这类文档死链门禁本地根本不跑；**2026-11-17 把 `stress-round3/4` 并入本地 `npm test`**——此前这两条只在云端 `stress-short` 跑，导致「本地全绿、推送后云端红」（T8 硬编码错误码数 17）的盲区反复出现；**2026-11-19 起 `test/audit/` 下 44 个脚本全部进 CI**——此前只接 19 个，24 个（含 14 个 `health-*`）零执行点，新增 L4.1/L4.2/L4.3 三个 step 补齐，实测 222 条断言在干净环境全绿），其余 2 个按需执行（**`test/` 下每个 `.js`（含 `audit/`、根级压测、`mutation/run.js`）至少被 `npm test` 或 CI 引用一次**，且 `npm test` 登记的路径必须真实存在，否则由 `docs-audit` 规则 20 报红）。
> **QuickJS 3 条（QR）需 `NODE_PATH` 指向装了 `quickjs-emscripten` 的目录**（CI 在 L66-67 自装）；
> 缺依赖时脚本以**退出码 3** 报「未验证」——**跳过不等于通过，不得计入 363**。
> 断言实测（v10.2.0 当前工作树）：冒烟 **67 组** + 压测 **164 条**（12/14/**138**）+ 审计断言按各脚本输出汇总（v10.2.0 新增 `v102-sources` **2/0**、v10.1.0 新增 `v101-sources` **4/0**、`v10-engine` **7/0**、`y-provider-contract` **16/0**；quality-chain-sort **10/0**、z-cancel **13/0**、verdict-consolidation **32/0**）；历史 429/655 是旧口径，不再作为当前总数。逐入口明细见下方「入口总表」。变异体 **22 个**（`--full --strict` 全量 **22 killed / 0 survived**（v10.0.0 全量复跑 22 killed / 0 survived））。
> 铁律：截图式的"一堆绿字"不算证据，**退出码 + 通过/失败计数**才算。取退出码必须取被测命令本身，不能取管道末端的 `tail`/`grep`。

## 〇、CI 覆盖（`.github/workflows/ci.yml`）

三套压测**全部**在 CI 里跑，不是只在本地跑：

| 步骤 | 门禁 | 断言 |
|---|---|---|
| L3 | `node test/audit/e-extra.js` | 90（J~U 二轮 + L3/L4/FAULT8 熔断/限流） |
| L4 | `node test/audit/r-admission.js` / `node test/audit/u-cross-platform.js` / `node test/audit/v-cross-platform-stress.js` | 23 + 15 + 13（L4 裁决层 + 跨平台兜底 + 跨平台压力） |
| L4.1 | 7 个 `health-*`（状态机/资格/权威/熔断/不变量/摘除/清账） | 44（10+9+9+5+5+4+2） |
| L4.2 | 7 个 `health-*`（探测/持久化/调度/快照/事件） | 58（9+10+9+10+2+11+7） |
| L4.3 | `quality-policy-v2` / `quality-truth` / `y-provider-contract` / `s-source-lifecycle` / `v-eligibility` / `z-cancel` / `aa-p3-persist` / `budget-admission` / `tg-truth` / `readthrough-fixes` / `security-url-guard` / `force-probe-contract` / `anchors-contract` / `r77-fixes` / `nianxin-preview-floor` / `verdict-consolidation` / `r81-proxy-compat` / `r83-governance` / `quality-chain-sort` / `source-pipeline` / `source-intake` / `lifecycle-auto` / `lifecycle-daily` / `v1011-fixes` / `v1012-lifecycle` / `v1013-sources` / `v1014-structure` | 338（12+9+16+14+7+11+10+7+10+24+12+10+18+27+22+32+6+7+7+7+8+10+7+22+5+8+5） |
| L1.3 | `node --expose-gc test/stress-test.js` | 12（S 组，压量） |
| L5 | `node --expose-gc test/stress-round3.js` | 14（T 组，压态） |
| L5.1 | `node --expose-gc test/stress-round4.js` | 138（V 组，压判据） |
| mutation job | `node test/mutation/run.js --full --strict` | 22 个变异体，killed 率必须 100%（`--strict` 下 survived 即 exit 1） |

> 说明：`stress-round4` 曾长期缺席 CI（另两套早就在），2026-11-09 补入 L5.1。

## 一、入口总表

| 入口 | 断言数 | 覆盖 | 依赖 | 命令 |
|---|---|---|---|---|
| `test/audit/r83-governance.js` | 7 | R83 治理：E1/E2 引擎能力自检（真实环境；模拟宿主读 `Date["parse"]` 抛 `proxy: inconsistent get` 必须被捕获）；R1/R2 所有带 `reviewAt` 的项必须声明 7~365 整数窗口；R3 到期日至少 3 个不同日期；R4 未来日期仍被拒；R5 `2026-12-08` 必须通过、`2027-01-02` 报 30 天窗口过期 | mock 宿主 + `__debug` + src 层 | `node test/audit/r83-governance.js` |
| `test/audit/r81-proxy-compat.js` | 6 | R81 真机 QuickJS Proxy 兼容守卫：产物可执行代码不得含 `Date.parse` / 必须含纯算术 `parseYmdToMs` / 不得含 `new Proxy`；源码 `Date.parse(` 调用为 0；`parseYmdToMs` 与 `Date.parse` 12 例等价（闰年 / 跨纪元 / 非法输入） | 读产物 + 源码 | `node test/audit/r81-proxy-compat.js` |
| `test/lx-source-smoke-test.js` | 67 组 | 主链行为回归：取链/降档/验真/缓存/熔断/限速/冷却/探针/歌词 | 纯 mock 宿主 | `node test/lx-source-smoke-test.js` |
| `test/audit/a-static.js` | 10(+2 note) | 静态：常量一致性、导出面、无死键、注释与代码对齐 | 读文件 | `node test/audit/a-static.js` |
| `test/audit/b-logic.js` | 30 | 逻辑：闸门判据、降档链、缓存键、记账口径、冷却状态机 | mock 宿主 | `node test/audit/b-logic.js` |
| `test/audit/d-func.js` | 30 | 功能：五平台取链、音质矩阵、订阅源、错误码、配置读写 | mock 宿主 | `node test/audit/d-func.js` |
| `test/audit/quality-truth.js` | 9 | 音质真实标签：m4a/ogg 按总字节+时长估码率、wav 无损、未知总字节保留请求档、200 全量响应采用 content-length | 纯函数 | `node test/audit/quality-truth.js` |
| `test/audit/budget-admission.js` | 7 | 预算边界与归因：`BUDGET_EXHAUSTED` 策略不摘源、预算源码不冒充 `NETWORK_TIMEOUT`、总预算+末档保底 16s、冷启动不得超总预算、单链预算 0 宽限 | mock 宿主 + `__debug` | `node test/audit/budget-admission.js` |
| `test/audit/quality-policy-v2.js` | 12 | 音质策略 P0/P1 + K08/K07：能力备档同档不续期 · definitive/transient/rate_limit TTL · 到期探路 · 超时不短路 · 确定性失败短路 · 429 只退避 · 旧快照兼容 · 唯一源 10min 探路 · 非唯一源 1h · 强制探路一次后恢复短路 · 健康快照只读不写 1h | mock 宿主 + `__debug` | `node test/audit/quality-policy-v2.js` |
| `test/audit/e-extra.js` | **90** | 二轮新增：歌词/管理 action/断路器/限速/缓存容量/冷启动/健康分/QuickJS/定时器/参数/日志脱敏；四轮 U 组：上游 HTTP 500/410/404/429/403 码映射；六轮新增 G4b/G4c（同歌 5 并发只 1 次外呼、结果一致）+ G12a~G12d（星海备按 `PLATFORM_TO_XINGHAI_BACKUP` 过滤平台，mg/kg 不再白 push 必败源）+ **Q7**（真删 `globalThis.Buffer` 跑交付验真，JSON 假交付必须判 `NOT_AUDIO`，不得 fail-open 放行）+ **K4c~K4e**（v8.11.7 健康面板配置可管：布尔开关可写读回/非布尔拒写/数字参数白名单补齐）+ **L3/L4/FAULT8**（熔断半开恢复、半开失败回开路、连续 429 独立退避；2026-11-14 已纳入 `npm test`） | mock 宿主 | `node test/audit/e-extra.js` |
| `test/audit/p-gaps.js` | 4 | 六轮新增：通读发现的零覆盖点补测（P1 previewUrlPreFilter 开/关差值 · P2 FLAC 多 metadata 块遍历 · P3 MP3 无 Xing 按码率回填时长 · P4 探测连续 2 次通过才自动启用）；逐条反向改坏实现 → 全红后还原 | mock 宿主 + `__debug` | `node test/audit/p-gaps.js` |
| `test/audit/q-dfix.js` | 5 | D 系列行为断言：Q1 half-open 遇 429 必须收口回 open（删收口段立刻红）；Q2 closed 态遇 429 只退避不熔断；Q3（v8.11.3）toggle 开启某源后该平台失败缓存必须失效——先红（仍 NOT_FOUND）后绿（none）；Q4（D-08）单链悬挂源预算内超时；Q5（v8.11.4，F-01）星海后端缺 songmid 必须 `PARAM_ERROR`，不得兜底 1 号歌——先红（code=undefined）后绿 | 宿主桩 + `__debug` | `node test/audit/q-dfix.js` |
| `test/audit/q2-dseries.js` | 3 | D 系列剩余行为断言：R1 D-06 布尔键 `??`（注入 false 必须取到 false）、R2 D-05 真键可写/死键忽略、R3 v8.13 观察源 `suyinQQ` 手动开启后仍不进 tx 链（tx 链含 `juheTx`）；三条均已注入回退验证会红 | 宿主桩 + `__debug.cfg` + `buildSourceChain` | `node test/audit/q2-dseries.js` |
| `test/audit/n-fixes.js` | 4 | 六轮新增：通读推断缺陷的红绿回归（N1 Juhe code 字符串 / N2 Juhe 303 校验值类型 / N3 flac24bit 起跑保留 320k / N4 CONFIG_ERROR 5 分钟过期） | mock 宿主 + `__debug` 只读钩子 | `node test/audit/n-fixes.js` |
| `test/audit/s-health-events.js` | **22** | 2.4 方案：`healthEvents` 只读环形缓冲（schema/capacity 500/dropped）、成功链 `play_start`→`source_attempt`→`source_result`、失败链 `ok:false` 且 code 非空、探测与开关事件、同 traceId 串联、返回副本不回写、隐私边界（不含歌名/URL）、超容丢弃 | mock 宿主 + `__debug` | `node test/audit/s-health-events.js` |
| `test/audit/t-health-events-stress.js` | **12** | 2.4 方案压力：10000 条灌满后容量 500/dropped 9500/seq 单调、同 trace 链、limit 边界、副本、非法参数、字段白名单、隐私注入、读取吞吐 | mock 宿主 + `__debug` | `node test/audit/t-health-events-stress.js` |
| `test/audit/h-toggles.js` | 8 | v8.13 口径：helloworldKw / 星海后端 / 酷我官方 / Juhe(tx) / changqingVip 开启后最小可用性；两个观察源手动开启仍不进链但探测可见；酷我封面透出 | mock 宿主 | `node test/audit/h-toggles.js` |
| `test/audit/f-repo.js` | 54 | 三轮新增：全仓 **72** 文件静态合规 + 交叉引用 + 脚本自洽 + 功能联动 + 残留死码 + 资源启动（详见下方「f-repo 六组」） | 读文件 + 子进程 | `node test/audit/f-repo.js` |
| `test/audit/anchors-contract.js` | 3 | v9.1.6（K30 后续）：`anchors` 声明一致性——声明与实现交叉验证（逐键单给、`[]` 源不许报缺 id）+ 巡检样本并集覆盖 | mock 宿主（零联网） | `node test/audit/anchors-contract.js` |
| `test/audit/force-probe-contract.js` | 10 | R71：`forceQualityProbe` action 契约——已知源 ok/写立即到期标记/不动 breaker；未知源 resolve `{ok:false,UNKNOWN_SOURCE}` 且不 reject；缺 id reject；默认 flac 与大写归一 | mock 宿主（零联网） | `node test/audit/force-probe-contract.js` |
| `test/audit/g-meta.js` | 16 | 四轮元审计：恒真断言/空壳断言/自指/导出面真实性/死键回流/入口登记/退出码链路/require 安全/顶层环境侧依赖/口径统一/输出可定位 | 读文件 + 子进程 | `node test/audit/g-meta.js` |
| `test/audit/r77-fixes.js` | **27** | **R77**：R76 通读缺陷修复回归（v9.1.7）——G12 导出→恢复全字段等价（quality 白名单 + "*" 多档 + 非法拒整包）/ G13 FLAC 小端与 ID3v2.2/2.3/2.4 真实字节夹具 / G14 快照纯度（不布防）+ gate setProbe 静态锚点 / P2-06 档位复位 / G9 缓存 key 含时长 / 契约复核新鲜度（时间注入）/ interval 回退 / 解析顺序 / 预热锚点 / 探针元数据；红绿双向逐点验证 | mock 宿主 + `__debug` + src 层夹具 | `node test/audit/r77-fixes.js` |
| `test/audit/nianxin-preview-floor.js` | **22** | **v9.9.1 念心 12 秒试听闸门 + v10.14.1 ADTS AAC 修复**：12s+interval 判片段 / 12s 无原曲时长走 45s 整曲可信下限（medium）/ 200s 整曲不误杀 / 首探超时 8s 重试后照拦 / 两次无结论放行必须带 `unverified` / 产物 7 条静态锚点（含 `fragmentFallbackMinSec` 默认 30）/ P7~P11 兜底时长下限真链路 / P12~P16：12s ADTS AAC 无 interval 判片段、12s+interval 判片段且带真实时长、200s AAC 整曲放行、76,766B 不可解析小流体积保底、念心 FLAC 12s 试听自动降档 320k 整曲 | 合成 MP3/AAC 帧 + 本地 Range 服务（零外网） | `node test/audit/nianxin-preview-floor.js` |
| `test/audit/quality-chain-sort.js` | **10** | **v9.11.0 源×档位统计驱动排序 + v9.15.0 可信调度**：Q1 无样本/少样本稳定保持旧序且 `applied:false` · Q2 128k 0/4 源被 4/4 源反超 · Q3 `businessFail` 从有效样本剔除（1 条有效仍不启用）· Q4 混合权重 0.5/0.5 可复算且源级强不被坏档完全翻转 · Q5 档位成功 0 次时 avgTime 回退源级 · Q6 最小样本边界 1→false / 2→true · Q7 `22-chain` 取链主路径显式传 `selectedQuality` · Q8 五平台冷启动排序与 `buildSourceChain` 一致 · Q9 失败后 24h 时间衰减健康分回升 · Q10 三搜索源 `matchMode:"search"`+`identityStrict:true` | mock 宿主 + 直接写 `breakerMap`（零外网） | `node test/audit/quality-chain-sort.js` |
| `test/audit/v10-engine.js` | **7** | **v10.0.0 源接入引擎 v2（v10.1 计数/故障域同步）**：V1 Manifest v2（24 源 handler/probe/endpoints/faultDomain/order + generated 漂移零）· V2a/V2b 故障域（同域 2 源基础设施失败开域、业务码 NOT_FOUND 不计、其他域不牵连、冷却到期恢复、任一成功清零；v10.1 用 haitangw 双源并断言 qishui 独立域）· V3 K32 播放失败清 successCache/跨平台缓存 + 写最近窗口样本、不改累计账本 · V4 跨平台交付 `finalizeDelivery` 同形 `crossPlatform/fallback` 元数据 · V5 生成探针表 23 源 vs 运行期默认 19 源 · V6 HostKeeper 派生清单覆盖 28 域名（裸 IP 注释跳过） | mock 宿主 + `__debug` + 生成物 | `node test/audit/v10-engine.js` |
| `test/audit/v101-sources.js` | **4** | **v10.1.0 三源扩展**：V101-1 落月 tx flac24bit→quality=14 且能力声明到 flac24bit · V101-2 酷狗官方三档免费直链 + 纯 JS MD5 key=MD5(大写hash+kgcloudv2) + 付费曲零 tracker 请求 NOT_FOUND · V101-3 汽水 flac track_v2 id 校验→vehicle data.video_list main_url（不拿 base64/试听）、失败不回落 320k AAC、track_id 错配拒绝、128k 仍走 AAC 链 · V101-4 kg/tx 链序契约与探针档位 | mock 宿主（零外网） | `node test/audit/v101-sources.js` |
| `test/audit/v102-sources.js` | **2** | **v10.2.0 网易补源与限流**：V102-1 `baimusicWy` 规格（wy14、maxQuality=flac、anchors/order/reviewAt）/ 128k/320k/flac 网易 CDN 直链 / HTTP→HTTPS / 非网易 CDN 与 `d1.music.126.net/dmusic/` 拒绝 / `flac24bit` 明确不支持；V102-2 `cxzjaWy` 429/511/514 统一归一 `RATE_LIMIT` 且 200 正常链不受影响 | mock 宿主（零外网） | `node test/audit/v102-sources.js` |
| `test/audit/v107-sources.js` | **4** | **v10.7.0 念心 kw 旧直链并回（v10.12 收口更新）**：V107-1 `nianxinMcp` 规格（platforms=wy/kw、chain.wy=2/kw=7、maxQualityByPlatform.kw=flac、qualitys 仍四档、anchors 保持跨平台公共键（kw 单独读 rid）、kw 端点模板）· V107-2 kw 三档 URL（128k→standard / 320k→exhigh / flac→lossless）与 flac24bit/缺 ID/非支持平台拒绝 · V107-3 ID 回退 rid→songmid→id→songId 且编码特殊字符 · V107-4 kw 链位置（changqingVip 后、kuwoStream 前）、flac24bit 链排除、wy 通道保留、tx/kg 收口移除且 handler 明确拒绝 | mock 宿主（零外网） | `node test/audit/v107-sources.js` |
| `test/audit/v1012-lifecycle.js` | **5** | **v10.12.0 生命周期复核与探针样例修正**：V1012-1 9 个候选源保持 active/默认开启 · V1012-2 kugouOfficial 探针/巡检改用免费整曲样例（不改通用 SONGS）· V1012-3 wyOuter 探针/巡检改用免费整曲 id=28875146 · V1012-4 nianxinMcp 探针改 wy 128k · V1012-5 source-audit 全分支走源级样例覆盖 | mock 宿主 + 源码级断言（零外网） | `node test/audit/v1012-lifecycle.js` |
| `test/audit/v1013-sources.js` | **8** | **v10.13.0 官方备援与汽水 molan 加支**：V1013-1 清单/端点 34/默认关闭 · V1013-2 helloworld nmobi 成功不请求备援 · V1013-3 主通道结构化失败/410 不可播切 nmsublist · V1013-4 双主机全失败归因 · V1013-5 molan 三档直达（含请求头与 HTTPS 升级）· V1013-6 molan 校验失败（音质不符/code≠0/playable:false/encrypted:true/非法 URL）回落原链路 · V1013-7 主镜像 molan 失败后备镜像不重复 molan · V1013-8 取消不切备援/不回落 | mock 宿主（零外网） | `node test/audit/v1013-sources.js` |
| `test/audit/v1014-structure.js` | **5** | **v10.14.0 provider handler 拆分**：V1014-1 25-handlers ≤220 行且无 provider 实现 · V1014-2 20 个 handler 模块可加载 · V1014-3 generated handler 均有实现 · V1014-4 兼容导出面与 19 源保持 · V1014-5 架构文档登记 src/handlers/ 与 v10.14.0 | 源码静态 | `node test/audit/v1014-structure.js` |
| `test/audit/v1015-mechanisms.js` | **10** | **v10.15.0 机制吸收**：M1~M4 请求高音质降档只作候选、窗口等 ID 同档源、ID 降档优先于搜索精确档、无剩余主源立即结算；M5~M9 全冷却 open/resolve-dead/play-dead 应急探测每平台 30s 一次、成功复位账本、失败不增 failureCount/不刷 lastFailureTime、30s 内不重复、429/关源/短路不应急；M6/M6b 酷我 `bitrate$0/$1` 0 次探针早拒 `PREVIEW_FRAGMENT` 且保留 fragmentUrl（`?bitrate=1` 不误杀） | mock 宿主 + 合成 MP3/FLAC Range 响应（零外网） | `node test/audit/v1015-mechanisms.js` |
| `test/audit/v1016-mechanisms.js` | **12** | **v10.16.0 机制吸收**：N1~N4 体积—时长/期望体积一致性校验（截断 FLAC 拒、正常 FLAC 放行、降档 320k 按交付档期望校验、无期望体积 300KB/200s<24kbps 拒）、N5/N6 普通 mp3 放行与期望缺失不误杀；N7~N10 加密容器后缀/`action=decrypt` 早拒 `NOT_AUDIO`、精确试听词根（`previewUrlPreFilter=true`）早拒 `PREVIEW_FRAGMENT`、`industrial` 不误杀、不全局封 mp3/m4a；N11/N12 `expires` 与歧义 `time` 过期感知缓存 TTL 及普通 URL 原档位 TTL | mock 宿主 + 合成 MP3/FLAC Range 响应 + 假时钟（零外网） | `node test/audit/v1016-mechanisms.js` |
| `test/audit/v1017-sources.js` | **8** | **v10.17.0 吸收回归**：V1017-1 规格（changqingVip 增 kg 链位 6/双主机/3 端点、miguOfficial 增 H5 v2.4 端点、kg 默认链末位）；V1017-2 长青海棠 kg 三档 level 映射、主备主机切换、HTTP→HTTPS；V1017-3 缺 hash/无效档位/换源错歌（hash/歌名/歌手）/空链接拒绝；V1017-4 咪咕 H5 v2.4 binary 加密响应解密兜底并升级 HTTPS；V1017-5 320k 不调用 H5、PC 成功不走 H5；V1017-6 H5 非加密/坏 JSON 响应拒绝；V1017-7 URL `\u0026`/`\&`/`$param=` 清洗与限定 CDN HTTPS 升级；V1017-8 统一 validateUrl 清洗后放行与非法协议拒绝 | mock lx.request + 合成咪咕加密 Buffer（零外网） | `node test/audit/v1017-sources.js` |
| `test/audit/playback-cache-repair.js` | **6** | **v10.18.0 严格同档播放缓存修复**：C1a 首次高档请求降档后按实交付档入缓存但二次同请求不得跨档命中低档缓存（重新取链）· C1b 缓存命中验真实交付质量低于缓存槽位时清条重取 · C1c 缓存命中验真实交付质量高于缓存槽位时清条重取 · C1d 同档缓存命中且验真一致可直接交付 · C2 过期缓存兜底验真判定为试听片段时丢弃不返回坏链 · C3 过期缓存同档验真通过仍可正常兜底并按实际缓存档交付 | mock 宿主 + 假时钟（零外网） | `node test/audit/playback-cache-repair.js` |
| `test/audit/r165-quality-flow.js` | **6** | **v10.18.0 音质全流程修复**：R165-1 慢速真无损（300ms）不被 10ms 降档候选抢跑 · R165-2 分批未启动的精确源也等待 · R165-3 搜索降档候选不抢跑主源 · R165-4 置信度判据（无码率证据 mp3/audio 返回 unknown，flac 无码率/位深 unknown，有总字节+时长 estimated）· R165-5 `admit` 对 `probe.unverified` 输出 `qualityConfidence=unknown` · R165-6 端到端探针失败未验真→unknown 且不写成功缓存 | mock 宿主（零外网） | `node test/audit/r165-quality-flow.js` |
| `test/audit/v103-sources.js` | **5** | **v10.3.0 酷我补源 `yunmgeKw`**：V103-1 规格与 handler（kw11、128k/320k/flac、anchors/order）；V103-2 三档 URL、HTTPS 升级、flac 仅 `.flac`；V103-3 `song_id`/歌名/歌手/时长不匹配拒绝；V103-4 511/517/429/508/514→`RATE_LIMIT`、503/530→`SERVER_ERROR`、业务失败→`NOT_FOUND`；V103-5 档位/平台/必填字段守卫与试听片段拒绝 | mock 宿主（零外网） | `node test/audit/v103-sources.js` |
| `test/audit/source-intake.js` | **8** | **v10.8.0 候选源准入体检**：I1 正常候选 → intake-ready + 草稿字段 · I2 加载失败 → reject · I3 未注册 musicUrl → reject · I4 混淆/鉴权 → manual · I5 id/域名冲突列出既有源 · I6 19/19 名额仅 warn + 新域 HostKeeper 待同步 · I7 vm 沙箱隔离（拿不到 process/require、不污染外层）· I8 CLI `--json`/`--id` 与非法参数/缺输入 exit 1 | 合成源码 + 本地临时文件（零外网） | `node test/audit/source-intake.js` |
| `test/audit/lifecycle-daily.js` | **7** | **v10.10.0 生命周期裁决接入日报/告警**：D1 可播口径同源与旧导出兼容 · D2 `buildLifecycleAuto` 摘要（可执行/blocked/过期证据）· D3 `render` 章节（有动作表/无动作/无数据）· D4 `health-daily` CLI 端到端 JSON `lifecycleAuto` + MD 章节 · D5 `health-alert` 仅 lifecycle actionable 生成正文 · D6 空/旧 JSON/异常类型兼容 · D7 端点与生命周期两段并存且顺序正确 | 合成 rows + 本地临时文件（零外网） | `node test/audit/lifecycle-daily.js` |
| `test/audit/v1011-fixes.js` | **22** | **v10.11.0 源本体通读缺陷修复**：V01 固定 ID 探针不轮换/twoSong=false · V02 分片不伪造时长 · V03 BOM m3u8/STREAM_PLAYLIST/NOT_AUDIO · V04 只读快照不改 deadline · V05 half-open 并发跳过不误回退 · V06 interval 时长识别 · V07 晴亮备用 429 保留 RATE_LIMIT/取消保留 CANCELED · V08 au 零跨平台外呼 · V09 UNKNOWN 不计 probeRequests/健康分 · V10 验真期取消抛 CANCELED 且不污染账本 · V11 跨平台缓存探活异常回退 · V12 慢主平台不杀在飞跨平台；次级：歌手标签不符 SONG_MISMATCH、206 无 Content-Range totalBytes=0、咪咕时长不符不回退 matched[0]、本地拦截/取消不写失败缓存、回传档位小写与熔断计数重置、溯音咪咕死缓存清理 | mock 宿主 + 纯函数 + 源码级断言（零外网） | `node test/audit/v1011-fixes.js` |
| `test/audit/lifecycle-auto.js` | **10** | **v10.9.0 生命周期自动裁决**：L1 健康源 hold · L2 3 天全失败→sleep · L3 7 天全失败→demote 草案 · L4 低成功率 sleep / watch 边界 · L5 凭据源不自动恢复 / 连胜与 80% revive · L6 休眠失败 7 天 retire-review / awaiting-recovery · L7 probation 观察/失败/转正/满额阻塞/card 阻塞 · L8 证据过期与无数据 · L9 可播口径/窗口/纯函数不改输入 · L10 CLI `--json`/`--out`/`--strict` 与错误退出 | 合成 manifest + rows + 本地临时文件（零外网） | `node test/audit/lifecycle-auto.js` |
| `test/audit/source-pipeline.js` | **7** | **v9.11.0 源流水线**：P1 默认队列计数 resurrect 4/promote 2/maintain 13（合计 19）· P2 暂停源/观察源/在线源不串队 · P3 复核窗口 scheduled/due（含逾期天数）/unscheduled 与 due 优先排序 · P4 ecosystem 候选归队（新候选 discover、重复去重、已映射/已存在/判否/上游失效 rejected）· P5 纯函数不改输入且汇总一致 · P6 CLI `--json --ecosystem --now` 确定性输出 · P7 非法 `--now`/未知参数返回非零 | 纯函数 + 临时 JSON 文件（零外网） | `node test/audit/source-pipeline.js` |
| `test/audit/verdict-consolidation.js` | **32** | **v9.9.1 裁决层收口**：码序/证据强度/质量失败分类/质量备档 TTL 表归口 05-verdict · `adjudicateAttempts` 代表码仲裁 · `admissionLedger` 账本（含 cfg 覆盖与 60s 封顶）· `allFailCacheTtl` 全失败短缓存（0 不吞）· `failCacheTtlForCode` 单码 TTL · `isDefinitiveNoMatch` · B 方案 `classifyFragmentCandidate`/`evaluateFragmentFallback`（30s 下限/未知时长不设限/关闭过期剔除/音质选优）· 128k 预览豁免三判据 · 防回退：09/22 只 re-export、07 不再内联 TTL 分支 | 纯函数 + 读源码（零外网） | `node test/audit/verdict-consolidation.js` |
| `test/audit/security-url-guard.js` | 12 | **R75**：运行时非法 URL 防线——`validateUrl` / `probeAudioDelivery` / `upgradeToHttps` 三入口对 `javascript:`、`file://`、`data:`、`//evil.com`、空/null、100KB 超长必须拒绝；`http:` 可升级 `https:` 但不得降级 | mock 宿主（零联网） | `node test/audit/security-url-guard.js` |
| `test/audit/readthrough-fixes.js` | **21** | v8.16.2~v8.16.3 逐行通读缺陷回归（RF1~RF20）：RF1 档位熔断跨重启保留 / RF2 真实交付音质入账 + 降级样本不进请求分母 / RF3 播放与取链分账 / RF4 快照 eligible 反映运行时 / RF5 试探键清理命中 / RF6 preGate 不提前消耗半开名额 / RF7 gateErr 带 code 与 sourceId / RF8 跨平台 fallback 可取消 / RF9 兜底控制流结构化（静态）/ RF10 删除 ttl=0 死分支（静态）/ RF11 取链摘除持久化 / RF12 平台不支持码语义 / RF13 多平台逐平台资格可见 / RF14 kwoff 死读清除（静态）/ RF15 provider 不写调用方对象（静态）/ RF16 206 也校验 content-type / RF17 cacheTtlMs 热更新生效（静态）/ RF18 版本与口径一致（静态）/ **RF19 `skipReason` 只读：冷却已满的 open 档不被推进 half-open、`trialInFlight` 不被占用、JSON 前后一致、名额仍可被 `canExecute` 放行（R-13）** / **RF21 播放摘除按档位归因（疑-31）：触发档仍拦、其他有成功史的档不连坐、无成功史档不豁免、跨档失败不豁免、快照 `playDead.quality` 必须存在** / **RF20 `PLAYBACK_FAILED` 为一等码：`ERROR_CODES` 有键、`admit` 判 `PLAYBACK_DEAD`、`ttlMs=0`、`health=skip`、资格层不再裸写字面量** | mock 宿主 + `__debug` 钩子 + 产物文本断言（非 ASCII 先解码 \u 转义） | `node test/audit/readthrough-fixes.js` |
| `test/audit/tg-truth.js` | 6 | 口径门禁：源数断言 vs provider 实数 / 入口数 / 脚本数 / 旧会话绝对路径 / 版本串 / ci.yml 是否覆盖 `src/**`（读不到按红处理） | 读文件 | `node test/audit/tg-truth.js` |
| `test/stress-test.js` | 12 | 压测 S 组压「量」：并发/预算/配额/熔断/缓存容量/长跑/极端参数/闸门对照/定时器 | `--expose-gc` | `node --expose-gc test/stress-test.js` |
| `test/stress-round3.js` | 14 | 压测 T 组压「态」：跨档总预算、源级冷却与本地限速分离、片段翻转、闸门 8 组合矩阵、config 热更新、错误码注入、probe 并发、写满容量堆增长、档位串槽、熔断跨源污染 | `--expose-gc` | `node --expose-gc test/stress-round3.js` |
| `test/stress-round4.js` | **138** | 压测 V 组压「判据」（第四轮新增）：故障谱系 10 类 × 5 平台 × 3 档 = 150 组零假成功 / 同歌同档 100 并发只外呼 1 次 / 220 首并发无违约 / 缓存 400 首内命中·700 首后 LRU 淘汰 / 熔断全周期 / 限流滑窗 / 降档预算与末档保底 / 随机 2000 次 4 条不变量 / soak 4000 次堆收敛与句柄不累积 / 20 次重载缓存不跨实例 / MISMATCH 拒错歌 / 验真时长三阈值边界 / CONFIG_ERROR / 配置脱敏与写白名单 / logEnabled 静音 / raceBatchSize 串并行 / 音质短路拦停 / 冷启动预热开关与 TTL（预热计数按 URL+timeout 双键，隔离同 URL 健康探针） | 纯 mock 宿主 | `node --expose-gc test/stress-round4.js` |
| `test/candidate-audit-test.js` | 6 | 候选实证流程 | 本地 | `node test/candidate-audit-test.js` |
| `test/audit/q-quickjs-real.js` | 3（可选） | **真 QuickJS 引擎**跑：能否加载 / 宿主是否真没有 Buffer / 无 Buffer 下 JSON 假交付必须判 NOT_AUDIO（D-28 就靠它抓出） | 需 `quickjs-emscripten`，未装自动 SKIP | `NODE_PATH=<装了它的 node_modules> node test/audit/q-quickjs-real.js` |
| `test/audit/r-admission.js` | **23** | L4 裁决层：桥序列化体归一 / 无字节凭头判 PASS / JSON 头判 NOT_AUDIO / 5 秒片段 / API 试听标记 / 代表码优先级（NOT_AUDIO 不被 NOT_FOUND 吞）/ weak 证据 TTL≤60s / clearSourceLedger / 裁决幂等 / skipReason / 片段与试听标记边界（A2b/A3b/A3c）/ K14 新增 A9~A15：probe 四种状态映射、交付体四形态、verify medium 尺寸比、admit delivery 全分支、clearSourceLedger 逐档归零、5xx→hardFail→recordFailure；A16~A20（v8.11.6 收尾）：链过滤与 skipReason 同源、关源清账对称、fallback 按 codeRank 取代表码、GET 无字节 HEAD 补证、非 strong 证据 TTL 全遍历 | 纯 mock 宿主，不外呼 | `node test/audit/r-admission.js` |
| `test/audit/health-transition-events.js` | **7** | F33 状态迁移事件：U1 字段完整 · U2 状态枚举 · U3 transition 不被 probe 洪水挤掉 · U4 溢出只压 probe · U5 auto_on 只发一次 · U6 无敏感字段 · U7 容量恒 500 | `__debug.recordHealthEvent`/`applyProbeResult` | `node test/audit/health-transition-events.js` |
| `test/audit/health-eligibility-batch3.js` | **9** | Batch 3 统一 Eligibility：C1 open 不入链 · C2 限流不入链 · C3 半开在飞不入链/未飞可入 · C4 建链只读不推进 trial · C5 skipReason 同 reducer · C6 preview 冷却不入链 · C7 质量短路可见 · C8 正常源带 eligibility · C9 建链稳定不写事件 | `computeEligibility`/`buildSourceChain`/`skipReason`/`breakerMap`/`previewCooldownMap` | `node test/audit/health-eligibility-batch3.js` |
| `test/audit/health-probe-batch2.js` | **9** | Batch 2 探测/质量档：B1 三档齐且全走 handler · B2 每 target 一条事件无 URL · B3 flac FAIL+128k PASS 只降级不关源 · B4 UNKNOWN 不关源 · B5 全 FAIL 两轮才关 · B6 探测不清 playDead · B7 单源只读/显式 apply · B8 快照逐档结果脱敏 · B9 transition 优先 | `buildProbeConfig`/`__debug.probeSingleSource`/`applyProbeResult`/`getHealthSnapshot` | `node test/audit/health-probe-batch2.js` |
| `test/audit/health-authority-split.js` | **9** | Batch 1 开关权威：A1 手动关闭只写 user · A2 用户关闭探测不能开 · A3 连续 FAIL 只写 autoOff · A4 自动恢复 · A5 UNKNOWN 不关源 · A6 controls 导出/恢复保留手动关闭与 offAt · A7 默认关闭/休眠可区分 · A8 offAt 与 reason 同源 · A9 runtimeToggles 仅派生镜像 | `__debug.toggleSource`/`applyProbeResult`/`getHealthSnapshot`/`exportHealthState`/`restoreHealthState` | `node test/audit/health-authority-split.js` |
| `test/audit/health-state-machine-v2.js` | **10** | 方案 6.2 状态机：M1 链项 eligibility · M2 USER_OFF 最高 · M3 AUTO_OFF 只认 FAIL · M4 探测不清摘除 · M5 单档隔离 · M6 短路可见 · M7 休眠优先 · M8 快照同源 · M9 只读 · M10 未知源 | `__debug.computeEligibility`/`buildSourceChain`/`getHealthSnapshot` | `node test/audit/health-state-machine-v2.js` |
| `test/audit/health-probe-fidelity.js` | **10** | F20/F22 探测保真：F1 逐目标三值 · F2 全 FAIL · F3 超时 UNKNOWN · F4 POST 透传 · F5 check 生效 · F6 可播校验 · F7 单源隔离 · F8 不写质量账 · F9 不清摘除 · F10 事件无 URL | `__debug.probeSingleSource` + `lx.request` mock | `node test/audit/health-probe-fidelity.js` |
| `test/audit/health-probe-outcome.js` | **9** | F20/F22 探测三值：O1 单档 PASS · O2 404=FAIL · O3 超时=UNKNOWN · O4 任一 PASS 源级 PASS · O5 全 FAIL · O6 全 UNKNOWN · O7 UNKNOWN 不累计失败 · O8 PASS 不清 playDead/resolveDead · O9 事件无 URL | mock 宿主 `lx.request` + `__debug.probeSingleSource`/`applyProbeResult` | `node test/audit/health-probe-outcome.js` |
| `test/audit/health-persistence-v2.js` | **8** | F36/F57 持久化 v2：P1 v2 结构 · P2 v1 拒绝 · P3 controls-only 不绑 sourceVersion · P4 controls-only 不恢复健康元数据 · P5 autoOff 6h 复验 · P6 始终 v2 · P7 版本/未知源/容量/禁止字段 · P8 导出无 URL/歌名/缓存 | mock 宿主 + `__debug` | `node test/audit/health-persistence-v2.js` |
| `test/audit/health-breaker-quality.js` | **5** | F39/F41 按档熔断/限流：Q1 单档 open 只挡该档 · Q2 429 只退避命中档且不记 fail · Q3 半开单 trial · Q4 全档 open 才聚合 open · Q5 429 不污染其他档 | `__debug.canExecute`/`recordRateLimit`/`breakerMap` | `node test/audit/health-breaker-quality.js` |
| `test/audit/health-linkage-invariants.js` | **5** | F17/F68 联动不变量：L1 链与快照同源 · L2 摘除源不进链 · L3 关源不进链 · L4 单档短路不误伤整源 · L5 platformSummary 只按 eligible 聚合 | `computeEligibility`/`buildSourceChain`/`getHealthSnapshot` | `node test/audit/health-linkage-invariants.js` |
| `test/audit/health-resolve-dead.js` | **4** | F42 取链/播放摘除分层：R1 取链失败只记 resolveDead · R2 播放失败记 playDead · R3 取链成功只清 resolveDead · R4 非 strong 不产生摘除建议 | `__debug.admit`/`recordFailure`/`getHealthSnapshot` | `node test/audit/health-resolve-dead.js` |
| `test/audit/health-scheduler-fake-clock.js` | **2** | F21 探测调度：N1 间隔 jitter 边界 · N2 有播放/取链流量在途时暂停本轮 | `__debug.nextHealthCheckDelay`/`hasActiveWork`/`inflightCount` | `node test/audit/health-scheduler-fake-clock.js` |
| `test/audit/health-scoped-reset.js` | **2** | F38 作用域清账：S1 authority 只清失败/摘除/熔断/限流并保留质量历史 · S2 all 全归零 | `__debug.clearSourceLedger`/`toggleSource` | `node test/audit/health-scoped-reset.js` |
| `test/audit/health-snapshot-eta.js` | **11** | F35/F45/F46 快照：S1~S11 lastProbe/nextProbe/ETA、localThrottle/coldStart 只读、平台摘要守恒、jitter 边界、歌曲池校验 | `__debug.getHealthSnapshot`/`nextHealthCheckDelay`/`normalizeProbeSongPool` | `node test/audit/health-snapshot-eta.js` |
| `test/audit/v-eligibility.js` | **7** | 统一资格入口：V1~V7 链/快照/skipReason 同源、休眠/默认关闭/短路不误报、质量档短路不二次过滤 | `__debug.computeEligibility`/`buildSourceChain`/`getHealthSnapshot` | `node test/audit/v-eligibility.js` |
| `test/audit/aa-p3-persist.js` | **10** | P3 宿主持久化 v2：A1 导出 v2 结构/controls · A2 合法状态往返一致 · A3 含 `successUrl` 必须拒绝 · A4 版本/过期/超容量拒绝 · A5 restore 不写 `successCache/failCache` · A6 档位短路恢复 · A7 controls 权威 · A8 v1 拒绝 · A9 controls-only 不绑 sourceVersion · A10 始终 v2 | mock 宿主 + `__debug` | `node test/audit/aa-p3-persist.js` |
| `test/audit/u-cross-platform.js` | **16** | v8.12.1 跨平台兜底 + 缓存失效 + v8.12.4 覆盖补证（按脚本实际 `rec()` 编号）：U1 转 tx 并交付 Michita 原版 / U2 严格匹配 302s 原版（拒绝 remix/翻唱/同名异歌手）/ U3 kw 主平台成功且未搜 QQ / U4 `subSource=juheTx` / U5 二次命中缓存、平台仍 tx、无新搜索 / U6 全平台无匹配抛 `NOT_FOUND` / U7 留下 `cross_platform` 事件 / U8 tx 源只收到 songmid、无 kw rid / U9 慢主平台最终交付 kw，不被跨平台失败提前判死 / U10 关闭目标源后不得再交付其缓存 / U11 wy 候选归一化后按 id 交付 / U12 kw 候选归一化后按 rid 交付 / U13 跨平台目标顺序 tx>wy>kw / U14 mg/kg 不再作为跨平台目标 / U15 mg 经 suyinKuwo 实际交付酷我 CDN 时 `sourcePlatform` 必须回填 `kw` / U16 主链慢且确定失败（`PREVIEW_FRAGMENT`）、grace 跨平台搜索先超时失败时，最终错误码保持主链 `PREVIEW_FRAGMENT` 不被 `NETWORK_ERROR` 覆盖 | mock 宿主 | `node test/audit/u-cross-platform.js` |
| `test/audit/w-fallback-owner.js` | **2** | v8.12.2 P1 降级所有权：W1 `inited` 已上报 / W2 5 个平台均显式声明 `fallbackOwner="source"` | mock 宿主 | `node test/audit/w-fallback-owner.js` |
| `test/audit/x-media-envelope.js` | **11** | v8.12.4 P2 桥媒体信封：X1 64B body SHA / X2 64B FLAC 信封 `kindOf=audio` / X3 1MiB / X4 8MiB 32 片 / X5 `byteLength` 不符返回 `BAD_ENVELOPE` / X6 旧 `{type:"Buffer",data}` 兼容 / X7 `inited.mediaEnvelope=2` 能力声明 / X8 0 字节零长 / X9 缺片 `TRUNCATED_MEDIA` / X10 1B/1KB roundtrip / X11 缺片进入 admit / X12 1MiB `JSON.parse` ≤10ms | mock 宿主 | `node test/audit/x-media-envelope.js` |
| `test/audit/v-cross-platform-stress.js` | **12** | v8.12.1 跨平台压力（V 组）：V1 20 并发同歌 20/20 tx / V2 并发 QQ 搜索不放大 / V3 50 次顺序同歌只搜 1 次 / V4 201 首不同歌缓存上限清空后仍可交付 / V5 总开关关闭零跨平台 / V6 关源不交付缓存、重开恢复 / V7 30 次 remix-only 全拒绝 / V8 主/跨交替 40 次标签不串 / V9 目标全 5xx 保留主平台 NOT_FOUND / V10 10 并发慢主平台全部 kw / V11 `cross_platform` 事件 ≥5 且无歌名/URL / V12 100 首主命中零跨平台 | mock 宿主 | `node test/audit/v-cross-platform-stress.js` |
| `test/audit/y-provider-contract.js` | **16** | v8.13 Provider Contract：12/10/2 预算、key 对齐、上游族唯一、qualitys/platforms/chain、active 必须有链位次、probation 无链位次且默认关闭 + reviewAt、覆盖缺口、非法契约拒绝加载 ；**Y16 `PROVIDER_SPECS` 与 `SOURCE_HANDLERS` 逐字段一致**（`lifecycle/platforms/chain/upstreamGroup/auth/maxQuality/qualitys/coldStart/reviewAt/name` 逐 id 比对 + 双向覆盖，防两份源规格漂移） | mock 宿主 + `validateProviderContracts` | `node test/audit/y-provider-contract.js` |
| `test/audit/s-source-lifecycle.js` | **14** | v8.15.1 生命周期治理：三份治理文档存在、增源七步/减源五条/一进一出、`source-inventory --check`、退役源清零、版本 8.15.1 | 读文件 + 子进程 | `node test/audit/s-source-lifecycle.js` |
| `test/audit/z-cancel.js` | **13** | v8.13 协作式真取消 + v9.15 搜索源候选等待：预取消零外呼、请求中取消调用宿主 `lx.request` 返回的取消句柄、race 取消全部 launcher、wrapExecute 前后检查、取消不写熔断/失败计数、观察源不进链；Z6/Z6b/Z6c 覆盖匹配模式与候选等待（搜索源先成不抢答、仅搜索源不空等） | mock 宿主 + `__debug` | `node test/audit/z-cancel.js` |
| `test/mutation/run.js` | 22 变异体 | 五轮新增：把源码改坏一处，看门禁能否发现（在临时副本上跑）；2026-11-13 `--full --strict` 全量（MU19 锚点已随 `revertHalfOpenOnSkip(id,quality)` 更新） **22 killed / 0 survived**；变异器改为改 `src/*` 后重建再跑门禁，22 个锚点全部命中；2026-11-10 曾因对压缩产物打锚点出现 skipped，已消除 | 本地 | `node test/mutation/run.js [--full] [--strict]` |

### 按需执行（不进 `npm test`，v9.1.2 / B05-002·B05-003）

这几类跑起来慢（压测约 8 分钟、变异全量约 20 分钟），所以**不塞进 `npm test` 主链**，但已补上可发现的本土入口——不用翻 `ci.yml` 才知道怎么跑：

| 入口 | 命令 | 何时跑 | CI 处 |
|---|---|---|---|
| 压力三件套（压测 S 组 12 + round3 + round4） | `npm run test:stress` | 改并发/预算/缓存容量/熔断层后；发版前 | `stress-long` job：push 且 `src` 有变更时 |
| 变异测试（fast 子集 5 门禁） | `npm run test:mutation` | 改了门禁判据本身，验证「改坏能红」 | `mutation` job：push 且 `src` 有变更时跑 `--fast` |
| 变异测试（全量 22 变异体） | `node test/mutation/run.js --full --strict` | 发版前 / 每周巡检 | `mutation` job：schedule 与 workflow_dispatch |

> 注：`test:mutation` 别名默认即 `--strict`（22 变异体必须 100% killed）；push 场景为省时间只跑 `FAST_GATES` 5 个门禁。压测三个脚本都依赖 `--expose-gc`（时长/内存断言），别名已内置。
>
> 锚点自检：`node test/mutation/run.js --strict --only=MU4,MU22` 可快速验证指定变异体仍能命中并 killed（改过 `setCachedUrl` 签名或 `setDurationHint` 回填行后必跑相关项）。v10.18.0 起 `MU17` 锚点随严格同档缓存改造更新为「`realQ !== slotQ` 清条校验失效」变异；原跨档回退锚点已随旧逻辑删除，不再使用。

## 二、mock 宿主必须同构的四件事（不照做会出现假故障）

1. **非 binary 的可播校验与 1KB 探针也走 `request`**——`scene` 必须对音频直链返回音频，否则被误判 410 `LINK_EXPIRED`
2. `lx.request` 只有 `binary: true` 才回 Buffer；非 binary 走 text + 自动 `JSON.parse`（文本响应必须返 **string**）
3. 必须实现 `opts.timeout` 中断
4. `fragmentFallback` 开时会掩盖 `PREVIEW_FRAGMENT`——测片段判据必须把它关掉

另：`suyinKuwo` 的 mock 必须带 `{code:200, data:{url}}`，缺 `code:200` 直接判 `NETWORK_ERROR`。

## 三、测并发/缓存类前必须先注入的配置

```js
globalThis.__lxSourceConfig = {
  breakerThreshold: 999,        // 默认很小，连续 3 次失败就熔断，会把并发测试全打成跳过
  rateWindowMax: 100000,        // 否则窗口配额先打满
  rateWindowMs: 3600000,
  maxConcurrency: 100000,
  fragmentFallback: false,      // 要测片段判据时
}
```

`qualityShortCircuit` 默认开：全部源该档 0 成功会短路降档，批量压测须关掉，否则测不到真实路径。

## 四、隔离

单进程内多次请求会共享 `successCache` / `failCache` / `previewCooldownMap` / 熔断状态。每组用例前 `delete require.cache` 重载模块（各脚本里的 `fresh()` 就是干这个）。

## 五、如何新增一条断言

1. 先写断言，跑一遍确认**它是因为缺陷而红**（不是语法/拼写错）
2. 改代码让它变绿
3. 反向验证：把修复回退，断言必须重新变红（否则这条断言是空壳）
4. 固化到对应组，脚本末尾必须有 `process.exit(fail ? 1 : 0)`——`a-static` 缺这句进程不会退出

## 六、失败怎么读

- 每条输出带 `[编号] 名称 — 实际 …`，编号与 `AUDIT_RESULTS.md` 的缺陷编号可对照
- 汇总行 `X 通过 / Y 失败`，**以退出码为准**
- 断言自己错了（口径写错/mock 缺分支）时，改判据前先记录"原判据为什么错"，不要静默放宽

## 七、f-repo 六组（U~Z，54 条）· 全仓覆盖的唯一入口

| 组 | 维度 | 条数 | 覆盖内容 | 单条跑法 |
|---|---|---|---|---|
| U | 静态合规 | 13 | 21 个 `.js` 逐个 `node --check`；`.md` 的 H1 唯一（跟踪 ``` 围栏排除 bash 注释）；BOM/CRLF/TODO/`/tmp`/明文 40 位密钥/console 残留/json·jsonl 可解析/YAML 无 Tab/无空文件 | `node test/audit/f-repo.js U` |
| V | 交叉引用 | 8 | 20 个 `.md` 相对链接逐个验在否、`@version` 三文档一致、冒烟组数/开关数/错误码数、文档引用的脚本存在 | 同上 |
| W | 脚本契约 | 9 | 4 脚本退出码、登记表 20 条 url 唯一且字段完整、开关解析取 `.toggles`、北京日期 `todayCN`、doc-sync 路径、hook 语法 | 同上 |
| X | 功能联动 | 9 | 片段码↔巡检、日报字段↔`README_HEALTH`、`candidate-status` 格式、候选名单两处一致、**解析值↔源码默认值逐键比对**、docs-audit 规则数、CI/workflow 引用、兜底层 | 同上 |
| Y | 残留死码 | 6 | 重复函数 72 个、只定义不用的常量、`debugger`、12 个错误码使用率、未用 `let`、导出面 | 同上 |
| Z | 资源 | 7 | 加载 <120ms、重复加载堆增长、导出面 19 项、非法入库文件、无 >600KB 单文件（v10 起预算，最大 502.5KB）、健康表 push 失败 fail-closed、假 git 真实注入 push 失败 | 同上 |

- 覆盖分母：`git ls-files` 的 **79 个文件 / 20309 行**（实测值以 [`AUDIT_MATRIX.md`](./AUDIT_MATRIX.md) 汇总为准，该表由规则17 自动同步），未覆盖文件 **0**
- **六组在同一脚本内顺序执行，不支持只跑某一组**（传组名参数会被忽略，实测过）：要定位失败直接看输出行首的 `[U1]`…`[Z5]` 编号
- **改完任何文件都要重跑**：U 组会因行数/BOM/新增文件而红；改文档后顺手把 `AUDIT_MATRIX.md` 的行数同步（`docs-audit` 不校验该表数字）

## 八、真网分层实跑（L1~L7，`tools/live/`）

本地 mock 与 QuickJS 都跑在「宿主已给定」的前提下，**真网/真宿主契约**要另用这一套：

```bash
node tools/live/run.js l1l4   # L1 协议 + L2 缓存 + L3 调度 + L4 验真
node tools/live/run.js l5     # L5 单源逐个开启（每源独立歌曲 + 真实 id，避开共享缓存）
node tools/live/run.js l6l7   # L6 状态机 + L7 巡检
node scripts/verify-real-platform-chains.js  # G7 平台 ID 链：先搜 songmid/id，再隔离 tx/wy 取链
```

- `tools/live/host.js` 是**真宿主桩**：按 lx 移动端 `request(url, opts, cb)` 契约实现，真 https，支持 `timeout/method/headers/follow_max/binary`，302 手动跟链并记 `hops`；每次调用落 `{url, status, ms, hops, range}`。
- 计数口径：`fullCalls()` **排除 Range 请求**、`rangeCalls()` 单独计——因为交付前的 1KB 验真本身就是一次外呼，不二分会把「验真」误判成「又解析了一次」。
- 这几个分支**会真连上游**，结果随上游存活波动；用例本身是固定夹具（含 `NOSONG`/`FRAG_SONG`/`FREE2`），失败要先按「上游 vs 本仓逻辑」归因再动手。
- `verify-real-platform-chains.js` 是 G7 专用：先走 QQ/网易真实搜索拿 `songmid`/`id`，再分别隔离 `juheTx`、`wyOuter`，避免跨平台兜底掩盖原生结果；失败时保留上游码（如 Juhe 303 目标 vkeys 503、溯音QQ -403），不伪造交付。2026-11-13 复测：vkeys 直连不带 `quality` 可返回 60 秒试听（ffprobe 60.029s / 960887 bytes），但 `quality=6` 仍 503；源侧连续 5 次 `NOT_FOUND`，只能算 tx 间歇试听，不能算完整原生链。
- 该工具不进 CI（依赖外部网络与上游可用性），只作人工验收/回归。

## QuickJS 依赖的持久化位置

`test/audit/q-quickjs-real.js` 需要 `quickjs-emscripten`。**`/tmp` 会被系统清理（已踩过两次），
仓库内 `node_modules/` 会被 `git clean -fdx` 或重新 clone 抹掉**，所以依赖查找按以下顺序：

1. `<repo>/node_modules/quickjs-emscripten`（临时，可被清）
2. **`<workdir>/vendor/quickjs/node_modules/quickjs-emscripten`** ← 主路径，工作区持久目录
3. `$QUICKJS_EMSCRIPTEN`（显式覆盖）
4. 都没有时**自动 `npm i` 到工作区 `vendor/quickjs`**，网络不可用才退 `exit 3`

第三层是自愈：只要网络可用，任何干净环境首次跑都能自动就位。`vendor/` 不在仓库内，
不占仓库体积、不受 `git clean` 影响。CI 侧仍由 `.github/workflows/ci.yml` 自行安装。

**`exit 3` 的语义是「未验证」，不是通过**——若看到 exit 3，说明依赖缺失，那 3 条不计入 249。

## 发布门禁未闭环（2026-11-13）

- **G2 真机验收：blocked**。云主机无 `adb`、无 `/dev/kvm`、`ANDROID_HOME` 未设置；`scripts/health_device_acceptance.sh --dry-run` 返回 3。未执行真机 UI 验收，不得写成通过。
- **G7 tx 完整链：blocked**。上游约 60 秒试听；代码只能识别 `PREVIEW_FRAGMENT` 并回退，不能证明完整曲目。

## 九、v9 拆包门禁（`npm run gate:v9`）

拆包期的单一安全网，36s 跑完，每个 commit 必过：

```bash
npm run gate:v9          # E0 契约面 + E1 抽样100例 + E3 round3 + C2 产物 + C1 App 契约
npm run gate:v9 -- --full # 再加 round4(138条) 与 E1 全量(1440例, ~878s)
npm run api-surface      # 只查 E0 契约面
node scripts/equiv-snapshot.js --fast --sample 5   # 只查 E1（1s）
node scripts/equiv-snapshot.js --write             # 行为改动被承认后重建基线
```

注意：E1 全量含故障面（`n%3===0` 空 url / `n%3===1` HTTP 500），故障例会触发降档重试链，所以慢；日常只跑正常面抽样，全量留给段末。

> 2026-12-20（v9.14.0）：三条网易补源接入，契约升 22/20/2、默认开启 16；`endpoint-registry` 30→33；`chain-golden.json`、`equiv-baseline.json` 按 v9.14.0 重建（1440 例、`sourceHandlers=22`、digest `2f58165d2e773b0dbe154de2f8c9f82b`、elapsedMs 795341），重建后 `--fast --sample 5` 抽样 120 例差异 0；`test:stress` S 12/0 + T 14/0 + V 138/0，`test:mutation --strict` 22 killed / 0 survived。历史：2026-12-18（v9.9.0）：源仓契约升 19/17/2、默认开启 13，新增四源测试面（`y-provider-contract` / `s-source-lifecycle` / smoke / 探针 / 文档台账）；`chain-golden.json` 与 `equiv-baseline.json` 均已按 v9.9.0 重建（1440 例、`version=9.9.0`、`sourceHandlers=19`、digest `f9a70c0914484a9ccf37b82664118350`、produced 640 / failed 800、elapsed 665892ms）；重建后 `--fast --sample 5` 抽样 120 例差异 0。历史记录：v9.8.0 基线 `version=9.8.0`、digest `0341aed953554431e556fef244617d9e`、produced 400 / failed 1040。


> 2026-12-21（v10.0.0）：源接入引擎 v2——Manifest v2 22 源 + 生成器 `generated.js`/`index.generated.js`/HostKeeper 清单、故障域熔断、跨平台交付统一、K32 播放反馈闭环；产物 514514 bytes / 10529 行、core 46 模块、`__debug` 101、契约 22/20/2、默认开启 16；`npm test` **57 脚本**（56 node + 1 生成器检查）rc=0，`test:stress` S 12/0 + T 14/0 + V 138/0（164/0）；`v10-engine` 7/0；等价基线全量 1440 例差异 0（digest `134d1b73acd9e896180ba25d25478012`，与 v9.15 基线一致）；`test:mutation --full --strict` 22 killed / 0 survived。

> 2026-12-22（v10.1.0）：三源扩展——落月 tx `flac24bit`（quality 14）、新增酷狗官方直连源 `kugouOfficial`（kg chain 2，免费曲 128k/320k/flac，付费曲 NOT_FOUND）、汽水兜底 `qishuiFallback` 扩原始 WAV `flac`（不回落 320k AAC，`faultDomain:qishui`）；契约 23/21/2、默认开启 17；产物 537653 bytes / 11099 行；端点登记 37；新增 `test/audit/v101-sources.js` 4/0，`npm test` 58 脚本。


> 2026-12-23（v10.4.0）：凭据治理与生命周期收口——4 个硬编码凭据外置并脱敏；`cxzjaWy`/`yunmgeKw` 默认关闭、缺 token `CONFIG_ERROR`；退役 `suyin163`/`huibq`/`juheTx`/`ikun`/`suyinQQ`/`suyinMigu` 6 源；新增 `shared-infrastructure.data.js` + `shared-infra-audit.js`；`source-inventory` 加 `ACTIVE_ALLOWLIST` 一进一出与 probation≥7 天断言；契约 19/19/0、默认开启 17；端点 31、HostKeeper 23；产物 540154 bytes / 10970 行；`npm test` 60 脚本全绿。
> 2026-12-23（v10.3.1）：上游治理与巡检修复——`v103-sources` V103-4 增 517/508/514→RATE_LIMIT、503/530→SERVER_ERROR；`h-toggles` H18 改 changqing kw-only/`PARAM_ERROR`；`v10-engine` V2a 改 oiapi 双源；smoke T27 固定竞速配置消时序抖动、T32 断言不再请求 htw 备用；`f-repo` W5 端点 39→37；新增 active `reviewAt` 契约强制断言；契约 25/23/2、默认开启 19；产物 547297 bytes / 11315 行；端点登记 37、HostKeeper 27 规则；`npm test` 全绿。
> 2026-12-23（v10.3.0）：酷我补源——新增 `yunmgeKw`（kw11，128k/320k/flac，按歌名+歌手查询、`song_id===rid` + 歌名/歌手/时长 ±5s 校验、flac 仅 `.flac`、511/429 归一 `RATE_LIMIT`）；契约 25/23/2、默认开启 19；产物 551132 bytes / 11375 行；端点登记 39；新增 `test/audit/v103-sources.js` 5/0，`npm test` 60 脚本。
> 2026-12-22（v10.2.0）：网易补源与限流修复——新增 `baimusicWy`（wy14，128k/320k/flac，`music.126.net` 直链前置校验、`flac24bit` 不映射、明文 HTTP 仅链尾候选）、`cxzjaWy` 429/511/514 归一 `RATE_LIMIT`；契约 24/22/2、默认开启 18；产物 543098 bytes / 11223 行；端点登记 38；新增 `test/audit/v102-sources.js` 2/0，`npm test` 59 脚本。

> 2026-12-23（v10.5.0）：可用性收口——凭据源 `cxzjaWyToken`/`yunmgeKwToken` 支持 App 配置注入与源侧 `config` 热更新（只写不读、响应/日志仅掩码 `***已设置***`，≤512 且禁空白/控制字符）；共享基础设施域名到期 30/14/7 天三级预警进入 `shared-infra-audit.js` 与 `health-daily.js`（`alerts`/`alertCounts`/`sharedInfra`）；新增 `v10-engine` V3b/V7 回归；契约 19/19/0、默认开启 17；产物 541212 bytes / 10992 行；`npm test` **60 脚本 rc=0**、`verify:bundle` 8/0、`f-repo` 57/0、`test:stress` S 12/0 + T 14/0 + V 138/0、`test:mutation --full --strict` 22 killed / 0 survived、`docs-audit` 硬失败 0、`self-check` 通过。
>
> 2026-12-24（v10.11.0）：源本体通读缺陷修复——修复 B1~B12 与 7 项次级风险（固定 ID 探针不轮换/不展开第二首、分片/未知总字节不伪造时长、BOM m3u8 与 STREAM_PLAYLIST 拒收、只读快照不写 deadline、half-open 并发跳过不回退、interval 时长、晴亮备用 429/取消原码、au 零跨平台、UNKNOWN 不计统计、验真取消 CANCELED 不污染账本、跨平台缓存探活异常回退、慢主平台晚失败不杀在飞跨平台；歌手标签/206 无 Content-Range/咪咕时长/本地拦截不写失败缓存/档位小写熔断重置/死缓存清理；half-open 成功且请求档与实交付档不同时同步复位请求档 breaker）；新增 `test/audit/v1011-fixes.js` **22/0**、`health-snapshot-eta` **11/0**、V5 隔离单源并断言半开回 closed；`npm test` **65 脚本 rc=0**、`verify:bundle` **8/0**、`manifest:check`/`inventory`/`api-surface` OK、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --strict` **22 killed / 0 survived**、`docs-audit` 硬失败 0、`self-check` 通过；契约 19/19/0、默认开启 16；产物 525848 bytes / 11143 行。

> 2026-12-24（v10.10.0）：生命周期裁决接入日报/告警——`health-daily` 新增「生命周期自动裁决（改单草案，不改 manifest）」章节与 JSON `lifecycleAuto`（`summary`/可执行 `items`/`blocked`）；`health-alert` 在 `handle` 之外消费 `lifecycleAuto.items`（非空即告警，空则 exit 0；旧 JSON/异常类型兼容）；可播口径下沉 `scripts/lib/playable.js`（消除 health-daily↔lifecycle-auto 循环依赖，旧导出保留）；新增 `test/audit/lifecycle-daily.js` **7/0**、`lifecycle-auto` **10/0**；实跑 2026-12-23 证据得到 `lifecycleAuto.summary.actionable=8`、`items=8`，`health-alert` 仅 lifecycle 时生成 8 条草案告警（不改 manifest）；`npm test` **64 脚本 rc=0**、`verify:bundle` **8/0**、`manifest:check`/`inventory`/`api-surface` OK、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --strict` **22 killed / 0 survived**、`docs-audit` 硬失败 0、`self-check` 通过；契约 19/19/0、默认开启 16；产物 546383 bytes / 11075 行。
> 2026-12-24（v10.9.0）：生命周期自动裁决——新增 `scripts/lifecycle-auto.js` 与 `test/audit/lifecycle-auto.js` **10/0**；`health-daily` 导出 `isPlayableLabel`；`source-pipeline` 下一步引用 lifecycle-auto；实跑 2026-12-23 证据得到 sleep 5 / demote 3 / hold 11（仅草案）；`npm test` **63 脚本 rc=0**、`verify:bundle` **8/0**、`manifest:check`/`inventory`/`api-surface` OK、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --strict` **22 killed / 0 survived**、`docs-audit` 硬失败 0、`self-check` 通过；契约 19/19/0、默认开启 16；产物 546370 bytes / 11075 行。
> 2026-12-24（v10.8.0）：源准入体检流水线——新增 `scripts/source-intake.js` 与 `test/audit/source-intake.js` **8/0**；`source-pipeline` discover 下一步指向 source-intake；`npm test` **62 脚本 rc=0**、`verify:bundle` **8/0**、`manifest:check`/`inventory`/`api-surface` OK、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --strict` **22 killed / 0 survived**、`docs-audit` 硬失败 0、`self-check` 通过；契约 19/19/0、默认开启 16；产物 546350 bytes / 11075 行。
> 2026-12-25（v10.13.0）：官方备援与汽水 molan 加支——`helloworldKw` 增 `nmsublist.kuwo.cn` 备援、`qishuiFallback` 增 molan 三档网关优先取链（失败回落 qs.php / 官方 WAV，仍默认关闭）；端点 34、HostKeeper 26；新增 `v1013-sources` 8/0，`v101-sources` 8/0、smoke 67 组对齐；`npm test` 67 脚本、`verify:bundle` 8/0、`test:stress` S12/0+T14/0+V138/0、`test:mutation --strict` 22 killed/0 survived、`docs-audit` 硬失败 0；契约 19/19/0、默认开启 16；产物 531569 bytes / 11196 行；CI L4.3 增补 `v1012-lifecycle` 与 `v1013-sources`。

> 2026-12-23（v10.7.0）：念心 kw 旧直链并回——`nianxinMcp` 扩 `kw`（kw7，changqingVip 后 / kuwoStream 前，`maxQualityByPlatform:{kw:"flac"}`）；`music.nxinxz.com/kw.php` 接 128k/320k/flac，偶发 76,766B/12s 试听由既有验真拦截；端点 31→32、HostKeeper 23→24；新增 `v107-sources` **4/0**，smoke 67 组（补 kw 直链 mock）、`v101-sources` 8/0、`npm test` **61 脚本 rc=0**、`verify:bundle` **8/0**、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --strict` **22 killed / 0 survived**、`docs-audit` 硬失败 0、`self-check` 通过；契约 19/19/0、默认开启 16；产物 546385 bytes / 11075 行。
> 2026-12-23（v10.6.2）：拾光吸收与降档优化——`v101-sources` 新增 V101-5~V101-8（落月 110001/风控→`RATE_LIMIT` 与普通 `NOT_FOUND`、咪咕搜索「歌名+歌手」回退纯歌名/命中即停、酷我 CDN 有损直链 1KB 前早拒、非末档跳过本轮网络失败源且 128k 保底）；`source-pipeline` P1/P2 同步 `qishuiFallback` 默认关闭（resurrect 3 / maintain 16）；`v101-sources` **8/0**、smoke 67 组、`npm test` **60 脚本 rc=0**、`verify:bundle` **8/0**、`manifest:check`/`inventory`/`api-surface` OK、`test:stress` **S12/0 + T14/0 + V138/0**、`test:mutation --strict` **22 killed / 0 survived**、`docs-audit` 硬失败 0、`self-check` 通过；契约 19/19/0、默认开启 16；产物 545202 bytes / 11053 行。
>
> 2026-12-23（v10.6.1）：健康快照透出——`getSourceStats().byQuality` 每档补 `definitiveFail`/`linkExpired`（缺省归零），`health-scoped-reset` 新增 S3；`v10-engine` 10/0、`npm test` 60 脚本 rc=0；契约 19/19/0、默认开启 16；产物 541677 bytes / 10996 行。
>
> 2026-12-23（v10.6.0）：真实可用性收口——`qishuiFallback` 默认关闭（能力保留可手动开启），`health-daily.js` 增默认启用源连续 ≥3 天全失败治理章节与 JSON `defaultFailStreaks`；`v10-engine` 新增 V8、V1/V5 改默认开启 16；`v101-sources` V101-4 改默认链排除 qishui、手动开启后链序/探针恢复；契约 19/19/0、默认开启 16；产物 541656 bytes / 10992 行。
