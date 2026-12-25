# 音源可用性基线（SOURCE_AUDIT）

> 本文件是**源级取链巡检**的对照基线，与 `README_HEALTH.md`（端点连通巡检）互补。
> 每次巡检后对照"上次状态 → 本次状态"，判断某源是"新坏"还是"本来就好/本来就没救"。
> **2026-11-09 端到端矩阵补测（与 11-06 基线不同，以此为准）**：加载音源模块本体、`lx.request` 换真实 HTTP，调真实聚合入口 `getUrlWithFallback`，跑「5 平台 × flac/128k」共 10 次 ——
> **10/10 全部交付**（kw 的 flac 由 `xinghaiBackend` 交付，其余四平台由 `suyinKuwo` 以酷我 CDN 交付、`sourcePlatform` 回填 `kw`；其中 mg/kg 的 128k 首次被本地限流 `RATE_LIMIT` 拦，错开 3s 窗口复测均成功）。
> 所以 11-06 记的「suyinKuwo flac/320k 为 VIP 死链」「5 平台全 410」是**时点状态，不是固定结论**：链接时效逐次波动，`D-20` 的 1KB 验真闸门正是为这一刻设计的。方法与完整表格见 `docs/reports/v8.11.1-第六轮缺口审计.md` §12.5。

> 最近一次巡检：**2026-11-06**（v8.4 修复后）；**2026-11-07 未巡检**——v8.10.3 只改了链路逻辑（状态机收口/缓存槽/预算/探针），不改变任何上游端点，且沙箱出口 IP 被三平台风控（L4 不可达），故本基线不回填。真实网络下请跑 `node scripts/source-audit.js` 后对照。

## 〇、v10.13.0 当前口径（19 登记 / 19 上链 / 0 观察，默认开启 16；官方备援与汽水 molan 加支，无新增源）

> **v10.13.0 增量（2026-12-25）**：`helloworldKw` 增 `https://nmsublist.kuwo.cn/mobi.s` 官方第二主机备援（nmobi 主，失败/410 不可播才切，仍单源 kw4）；`qishuiFallback` 搜索命中后优先走 `http://molan.guoyue2010.cn/qishui2.php`（Q08/Q06/Q02 严格校验 higher/highest/lossless，失败回落原 qs.php / 官方 WAV），仍默认关闭；不新增源、不改链序；端点 32→34、HostKeeper 24→26（新增 molan 域，nmsublist 归 `*.kuwo.cn`）；契约 19/19/0、默认开启 16 不变；新增 `v1013-sources` 8/0。

> **v10.12.0 增量（2026-12-25）**：复核 9 个生命周期草案候选源均可用并全部保留 active/默认开启；`source-audit` 三分支统一使用 `probe-songs.SOURCE_SONGS` 源级样例；`kugouOfficial` 探针换免费《千与千寻 (钢琴纯音乐)》、`wyOuter` 换免费《海阔天空 (Live)》id=28875146、`nianxinMcp` 探针改 wy 128k 且收口为 wy/kw（tx/kg 128k 404 移出链与 handler）；契约 19/19/0、默认开启 16、端点 32、HostKeeper 24 不变。

> **v10.11.0 增量（2026-12-24）**：源本体通读缺陷修复（B1~B12 + 7 项次级风险），无新增源/端点/域名，契约 19/19/0、默认开启 16 不变。固定 ID 探针不再轮换/展开第二首；分片/未知总字节不伪造时长；BOM m3u8/`STREAM_PLAYLIST`/HLS 拒收；健康快照只读；half-open 并发跳过不回退；`interval` 时长识别；晴亮备用 429/取消保留原码；au 零跨平台外呼；UNKNOWN 不计统计；验真取消 `CANCELED` 且不污染账本；跨平台缓存探活异常回退；慢主平台晚失败不杀在飞跨平台；歌手标签校验/206 无 Content-Range `totalBytes=0`/咪咕时长不符不回退 `matched[0]`/本地拦截取消不写失败缓存/档位小写熔断重置/死缓存清理。

> **v10.10.0 增量（2026-12-24）**：`health-daily` 日报新增「生命周期自动裁决（改单草案，不改 manifest）」章节，JSON 透出 `lifecycleAuto`（`summary` + 可执行 `items` + `blocked`）；`health-alert` 在端点 `handle` 之外也消费生命周期可执行改单草案（非空即生成告警，仍只告警不改 manifest）；可播口径下沉 `scripts/lib/playable.js` 共享；契约/端点/HostKeeper 不变（19/19/0、默认开启 16、端点 32、HostKeeper 24）。

> **v10.7.0 增量（2026-12-23）**：`nianxinMcp` 扩 `kw`（kw7，`changqingVip` 后 / `kuwoStream` 前），走 `music.nxinxz.com/kw.php?id={rid}&level=standard|exhigh|lossless&type=mp3`（128k/320k/flac，偶发 76,766B/12s 试听片段由既有验真闸门拦截），`maxQualityByPlatform:{kw:"flac"}` 排除 `flac24bit`；wy/tx/kg 原 `mcp.nianxinxz.com` 通道不变；共享组 `112.84.131.0/24` 补 `music.nxinxz.com`；契约 19/19/0、默认开启 16 不变，端点 31→32、HostKeeper 23→24；新增 `v107-sources` 4/0。
>
> **v10.6.2 增量（2026-12-23）**：落月 `110001`/风控/限流归 `RATE_LIMIT`（不写 1h 失败缓存）；咪咕搜索优先「歌名+歌手」无命中回退纯歌名；`flac`/`flac24bit` 对 `helloworldKw`/`changqingVip`/`yunmgeKw` 的 `*.kuwo.cn` 明显有损直链（`.mp3/.m4a/.aac` 等）在 1KB 验真前早拒，其他源仍由验真按实交付档回填；同次取链非末档跳过本轮网络/超时/限流/服务端失败源，128k 末档保底全候选；契约 19/19/0、默认开启 16、端点 31、HostKeeper 23 不变。
>
> **v10.6.1 增量（2026-12-23）**：`getSourceStats().byQuality` 每档透出 `definitiveFail`/`linkExpired` 并缺省归零，App 健康质量矩阵确定性降级/链接过期列不再恒 0；契约 19/19/0、默认开启 16、端点 31、HostKeeper 23 不变。
>
> **v10.6.0 增量（2026-12-23）**：`qishuiFallback` 默认关闭（defaultEnabled=false，连续 4 天 5 平台未命中、搜索 3–6s 超预算，能力保留可手动开启）；`health-daily` 增默认启用源连续 ≥3 天全失败治理章节与 `defaultFailStreaks`；`nianxinMcp` 直连 wy/tx/kg 206 正常，超时归因巡检 6s 探针/偶发慢节点（K17 观察）；契约 19/19/0、默认开启 16、端点 31、HostKeeper 23 不变。
>
> **v10.5.0 增量（2026-12-23）**：契约/源数不变（19/19/0、默认开启 17、端点 31、HostKeeper 23）；`cxzjaWy`/`yunmgeKw` 支持 App 健康页录入 token、本机保存/启动注入与 `config` 热更新（只写不读、响应/日志掩码）；`shared-infra-audit` 域名到期升级为 30/14/7 天三级并进入 `health-daily` 日报/JSON；2026-12-23 真网络巡检确认 `qishuiFallback` 固定样例为同名歌手未命中（非超时）、`nianxinMcp` wy/tx 可播、`miguOfficial` 出口差异仍在（K17 留档）。
>
> **v10.4.0 增量（2026-12-23）**：公开 bundle 4 个硬编码凭据外置并脱敏，`cxzjaWy`/`yunmgeKw` 默认关闭（缺 token 报 `CONFIG_ERROR`）；退役 `suyin163`/`huibq`/`juheTx`/`ikun` 与 `suyinQQ`/`suyinMigu` 6 源，登记源 19 / 上链 19 / 观察 0、默认开启 17；端点 37→31、HostKeeper 27→23；新增共享基础设施快照与 `scripts/shared-infra-audit.js`（`112.84.131.0/24`、`154.219.110.116/32` 关联源与域名到期预警）；`source-inventory` 加 `ACTIVE_ALLOWLIST` 一进一出与 probation≥7 天断言。
> **v10.3.1 增量（2026-12-23）**：`source-audit` 的 `ok` 改为 `inspectPlayable` 判据（3xx 最多 5 跳 + 读取前 1024B + 200/206 且音频 content-type 或魔数），quick/全量/probation 不可播记 `NOT_PLAYABLE` 并附可播明细；`chain-sample` 文案改「出链且可播」；健康日报复核历史假绿并把链抽样失败纳入「今日变化/需处理」；端点登记补 `zrcdy.dpdns.org/lx/api/qs.php`、删 `musicserver.haitangw.cc` 与 changqing wy 两条（39→37），HostKeeper 27 规则；`yunmgeKw` 增 517/508/514→`RATE_LIMIT`、503/530→`SERVER_ERROR`；Kuwo 三接口/`kuwoOfficial`/`helloworldKw`/`wyOuter` 落点全 HTTPS；`helloworldKw` 移除停服 htw 备用（faultDomain 改 helloworld）；`changqingVip` 收口 kw-only（wy 主备 404）；`qingliangTx` 主域 401 冷却 10min 直走备用；`qishuiFallback` 同名未命中不重复请求 zrcdy；8 个 active 源回填 `reviewAt/reviewEveryDays`，契约强制 active 不得缺复核日；`yunmgeKw` 复核日 2026-12-23/30 天；契约 25/23/2、default 19。
> **v10.3.0 增量**：新增第 25 位登记源 `yunmgeKw`（kw11，云萌阁酷我链尾候选，`https://api.yunmge.com/api/song_kuwo?token=…&name={歌名 歌手}&n=1&num=10`，仅接 128k/320k/flac；按 name 查询且必须校验返回 `song_id===请求 rid` + 歌名/歌手/时长 ±5s；flac 只取 `2000kflac` 且 `.flac` 结尾项；`code 511/429` 归一 `RATE_LIMIT`；token 来自拾光音源公开脚本）；端点登记 39；HostKeeper 派生 29 域名（新增 `api.yunmge.com`，裸 IP 仍 2 个）；2026-12-23 实测晴天 228908 / 七里香 94237 / 稻香 440613 / 海阔天空 5886682 三档均真全曲 Range 206；2026-10-29 旧 yunmge 判否记录已加注更正。
>
> **v10.2.0 增量**：新增第 24 位登记源 `baimusicWy`（wy14，网易链尾候选，`http://106.55.0.102/baimusic/musicurl.php?source=wy&musicId={id}&quality={128k|320k|flac}`，前置校验只接受 `music.126.net` 直链并拒绝 `d1.music.126.net/dmusic/`，仅接实测有效的 128k/320k/flac；`flac24bit` 实测回退 128k mp3 不映射；明文 HTTP 裸 IP）；`cxzjaWy` 限流码补 `429/511/514 → RATE_LIMIT`（2026-12-22 实测上游返回 514「今日该接口请求次数已达上限」）；wy 链新增 `baimusicWy` 链尾（仅 128k/flac 档，flac24bit 不受影响）；端点登记 38；HostKeeper 派生 28 域名（裸 IP 不加入域名规则）。星海 KG `_types` 专属 hash 独立实测：输入 `FileHash/HQFileHash/SQFileHash` 对 128k/320k/flac/hires 均返回同档同链，不切换。
>
> **v10.1.0 增量（历史）**：`luoyueTx` 增 QQ `flac24bit`（quality 14）；新增 `kugouOfficial`（kg chain 2，免费曲 128k/320k/flac，付费/版权曲 NOT_FOUND）；`qishuiFallback` 扩 `flac` 原始 WAV（track_v2 + vehicle）；端点登记 37；HostKeeper 派生 28 域名。
>
> **v10.0.0 增量（历史）**：22 源清单补 `handler/order/probe/endpoints/faultDomain/deliveryPlatform` 并由 `scripts/generate-manifest.js` 生成 `generated.js`/`index.generated.js`/HostKeeper 清单（`manifest:check` 漂移门禁进 npm test）；新增 `38-fault-domain` 故障域熔断；`22-chain.finalizeDelivery` 统一 `crossPlatform/fallback` 元数据；`reportPlayback` 失败清 successCache/跨平台缓存 + 写最近窗口样本；core 46 模块。

- 登记源：**0 个登记源**（上链 19 + 观察 0）；观察源：**0**（`55-probation.js` 空清单，`suyinQQ`/`suyinMigu` 已退役）。
- 默认开启 16 个：`suyinKuwo` `wyOuter` `kuwoOfficial` `xinghaiBackend` `helloworldKw` `changqingVip` `qingliangTx` `luoyueTx` `audius` `nianxinMcp` `miguOfficial` `kuwoStream` `bileizhenWy` `nanorockyWy` `baimusicWy` `kugouOfficial`。
- 默认关闭 3 个：`qishuiFallback`（v10.6.0 默认关闭：上游搜索 3–6s 超预算、连续 4 天 5 平台未命中；能力保留可在源管理手动开启）；凭据源 `cxzjaWy`（需 `__lxSourceConfig.cxzjaWyToken`）/ `yunmgeKw`（需 `__lxSourceConfig.yunmgeKwToken`），配置后手动开启进链。
- 已退役（v10.4.0 移除，不在册/不探测/不进链）：`suyin163`、`huibq`、`juheTx`、`ikun`、`suyinQQ`、`suyinMigu`。
- 平台结构（v10.7）：kw 12 源（nianxinMcp kw7、kuwoStream kw9、qishuiFallback kw10、yunmgeKw kw11）；wy 14 源（nianxinMcp wy2、qishuiFallback wy9、baimusicWy wy14 仅到 flac）；tx 6 源（nianxinMcp tx5、qishuiFallback tx6，luoyueTx tx3 提供 flac24bit）；mg 3 源（miguOfficial mg1、qishuiFallback mg3）；kg 5 源（nianxinMcp kg1 → kugouOfficial kg2 → suyinKuwo kg3 → qishuiFallback kg4 → xinghaiBackend kg5）。
- 24bit 判档：v9.9 起 FLAC 由 `parseFlacStreamInfo`（STREAMINFO 位深）判 `flac` / `flac24bit`；`REPORT_QUALITIES` 的 wy/tx/kw/kg/mg 均含 `flac24bit`（au 仅 128k/320k）。v10.1 起 tx `flac24bit` 由 `luoyueTx` quality=14 提供，汽水 `flac` 为原始 WAV。
- 本节以下“21/35 可用”等为 v8.4 及更早历史时点基线，不代表 v9.9 源表。


## 一、巡检方法

```bash
node scripts/source-audit.js            # 表格输出（默认只跑 10 个上链源）
node scripts/source-audit.js --include-probation  # 兼容旧参数（v9.9 默认已全开 runtimeToggles）
node scripts/source-audit.js --only=kw  # 只测单平台
node scripts/source-audit.js --json     # 机器可读，供对比基线
```

原理：mock 宿主加载 `lx-source.js`（真实网络转发、支持 302 跟随）→ 临时全开 `runtimeToggles` → 对每个平台 `buildSourceChain()` 取全部 handler → 逐个调用 `fn(platform, songId, '128k', songInfo)`（固定歌：晴天 rid=228908 / wy id=2652820720 / tx songmid=004Z8Ihr0JIu5s）→ 直链做 Range 可播校验。
**与 probe.js 的区别**：probe.js 探"端点是否活着"；本脚本探"源能否真的出可播链接"。

## 二、历史基线：21/35 可用（2026-11-06，v8.4，历史快照）

### 可用源（21/35）

| 源 | kw | wy | tx | mg | kg | 备注 |
|---|---|---|---|---|---|---|
| suyinKuwo 溯音酷我 | ✅ | ✅ | ✅ | ✅ | ✅ | v8.4 修复：128k br=7→9（唯一可播 mp3）；flac/320k 为 VIP 死链会失败降级 |
| xinghaiBackend 星海后端 | ✅ | — | — | — | — | v8.4 修复：去无效 X-Token 改匿名调用（受总 QPS 限，429 需退避） |
| juheKw / juheTx / juheMg | ❌ | — | ✅ | ✅ | — | **2026-12-10（R87）关源**：`api.music.lerd.dpdns.org` 全域 `429` + `error code: 1027`（CF 站点挂起，含根路径与 `/init.conf`）；上游 v3 单域名无备用 |
| suyin163 溯音163 | — | ✅ | — | — | — | 稳定 |
| ikun | ❌ | ❌ | — | — | — | **2026-12-10 关源**：上游 12-05 commit `a7bead4` 归档本源；`POST c.wwwweb.top/music/url` → `HTTP 404` + `code 404`；三备域均 `NXDOMAIN`。此前 v8.3 起默认开启、kw/wy 全音质 206 |
| helloworldKw | ✅ | — | — | — | — | convert_url_with_sign 双主机（https nmobi 主 / nmsublist 官方备援；htw 备用已停服移除） |
| kuwoOfficial 酷我官方 | ✅ | — | — | — | — | 自研搜索→convert_url |
| changqingVip 长青 / nianxinVip 念心 | ✅ | — | — | — | — | kw 128k（v10.3.1 wy 线 404 已收口 kw-only） |
| wyOuter 网易云官方 | — | ✅ | — | — | — | 本地 mock 不跟随 302 会假阴性；curl 跟随实测 206 可播 |
| huibq | ✅ | ✅ | ❌ | ❌ | ❌ | **v8.6 起默认开启**（v8.9 收窄：仅 kw/wy 实测可用，tx/mg/kg 必败已按 handler `platforms` 声明移出链）；onrender 免费实例冷启动慢，位于链尾（仅前面源全失败时打到） |

### 不可用（14/35，均为上游问题，非本仓库可修）

| 源 | 平台 | 原因 | 处置 |
|---|---|---|---|
| xinghaiBackup 星海备 | kw/wy/tx/mg | `music-dl.sayqz.com` 域名不可解析（服务方放弃；星海主域 R85 已迁 `yy.kxwa.top`，旧 `yy.zddyr.top` 被注册局 serverHold） | 归档排除：默认关闭 + `EXCLUDE_DOMAINS` + 候选监控 `recheck-candidates.js` |
| lingchuan 聆川 | kw/wy/tx/mg/kg | `api.lingchuan.com` 域名不可解析，全网无新地址 | 归档排除（同上） |
| suyinQQ 溯音QQ | tx | `oiapi.net/api/QQ_Music` 连续 7 天 HTTP 403（oiapi 服务端限制） | 默认关闭；恢复由端点巡检感知 |
| suyinMigu 溯音咪咕 | mg | `api.xcvts.cn` 返回 502"咪咕搜索接口均不可用（服务器 IP 被咪咕限制）"——上游服务端 IP 被封 | 默认关闭；恢复由 probe payload 校验感知 |
| juheWy / juheKg | wy / kg | Juhe 服务端对 wy（网易云 1027 风控）、kg 取链受限 | 默认关闭；juheTx/juheKw/juheMg 正常 |

## 三、本次巡检发现并修复（v8.4，2026-11-06）

| 问题 | 根因 | 修复 |
|---|---|---|
| suyinKuwo 5 平台全 LINK_EXPIRED(CDN 410) | 128k 用 br=7，实测 br=9 才是唯一可播 mp3；flac/320k 返回 VIP 链（loginUid 空）→ 410 | `QUALITY_TO_X.kuwo` 128k 7→9；探针 128k 路同步 br=9 |
| xinghaiBackend kw HTTP 403 | 上游升级 token 校验：自定义 X-Token 判"无效或已过期，请使用官方版本"；匿名第三方调用放行（200，受总 QPS 限） | fn + 探针去掉 X-Token，改匿名调用（保留 X-Client 标注） |

**效果：15/35 → 21/35 可用。**

## 四、监控口径（重要）

- `README_HEALTH.md`（probe.js 每日 CI）：**端点级**健康。v8.5 起对取链型端点（oiapi Kuwo/163、ikun、星海后端、溯音咪咕、huibq 待开）增加**真实取链 + 直链 Range 可播**二次校验，失败标 `PAYLOAD_*`；429/503 退避重试≈限流不判死（`PAYLOAD_THROTTLED`）。
- **端点可用 ≠ 音源可用**：以 App 健康面板（源内探针，带 Range 校验 + 自动摘死/自愈）为最终判据。
- 已知历史假阳性案例：oiapi Kuwo 端点连续 7 天 100% 可用，但源实际 410 死链（2026-11-06 实锤）；yy.zddyr.top 端点 200 但真实取链曾因无效 token 403。

### 补充（v8.7，2026-11-06 实测）

huibq 存在**假成功**通路：对某平台拿不到链接时仍返回 `code:0` + `msg:"无法获取播放链接！"` + 酷我 `panspace.kuwo.cn` 兜底链（Range 206 可播，但**歌不对**）。已改为按 msg 失败词判失败，避免静默交付错歌。

## 五、决策记录

- **huibq 默认开启**（2026-11-06 用户拍板，v8.6）：全平台全音质实测可用，探针已补齐；收益 wy/tx/mg/kg 各多一个兜底源；风险（onrender 免费实例冷启动慢/限速）通过"链尾兜底"位置抵消——只有前面源全失败才打到。

## v8.8 竞速引擎改造（2026-11-06）

用户确认 6 条竞速优化全做。改造前实测的链结构事实（v8.7 默认态，健康分排序后）：

| 平台·音质 | 实际链 | 长度 |
|---|---|---|
| kw flac | suyinKuwo(v) → xinghaiBackend → helloworldKw → ikun | 4 |
| kw 128k | suyinKuwo(v) → xinghaiBackend → helloworldKw → kuwoOfficial → changqingVip → nianxinVip → ikun → huibq | 8 |
| wy flac | suyinKuwo(v) → gdWy → ikun | 3 |
| wy 128k | suyinKuwo(v) → suyin163 → wyOuter → ikun → huibq | 5 |
| tx/mg/kg 128k | suyinKuwo(v)，实际酷我 CDN、标签 kw | 1 |
| tx/mg/kg flac | 仅 suyinKuwo 单源，实际酷我 CDN、标签 kw | 1 |

**关键修正（v9.15.0）**：全仓仍有 1 个 `verified` 源（`suyinKuwo`），但 verified 字段不再参与排序/竞速（仅保留登记），冷启动顺序与 `buildSourceChain` 一致；`suyinKuwo` 等搜索匹配源按 `matchMode:"search"` 只作候选等待 ID 源；`identityStrict` 拒绝无标签片段兜底。

六条落地：

1. **全链分批错峰并发**：`raceFirst` 由"promise 数组 + 竞速3 + `for rest` 串行"改为 launcher 数组分批启动（批间 `raceBatchStaggerMs`=300ms），`fallbackRace` 全链转 launcher；kw 128k 最坏 31s → ≤10.5s。
2. **跨音质档 12s 总预算**：`getUrlWithFallback` 生成 `raceDeadline` 传入每档 `fallbackRace`，耗尽即抛 `NETWORK_TIMEOUT`（附 `detail:[{source:"budget"}]`），防三级降档叠加。
3. **档位短路**：`isQualityHopeless` 读 `getBreaker(id).byQuality[q]`，某档 success=0 且 (fail+businessFail)≥`qualityShortCircuitSamples`(3) 即跳过该源该档；整链短路则直接降档并写结构化 detail。**防死锁**：每 `qualityShortCircuitProbeMs`（默认 1h，v8.10 由 6h 收窄）放行一次真实探路。
4. **冷启动源预热**：`huibq` 打 `coldStart` 标签，首次进链后台 fire-and-forget 预热（不阻塞/不计统计），单源超时放宽到 `coldStartTimeoutMs`(8s)——onrender 免费实例冷态 30s > 旧 5s 必败。
5. **gdWy 降后批**：`batch:2`，前批全败才打，省 5min/50 次配额。
6. **搜索源候选等待（v9.15.0）**：ID 匹配源成功立即结算；搜索匹配源只写候选，仍有 ID 源在飞/未启动时等 `raceMatchWaitMs`(600ms)，无剩余 ID 源立即结算。

回归：T27 调整为 1200ms 慢源（错峰后原 300ms 场景不再撞满并发上限），新增 T40（后批并发接管，实测 620ms 交付而非等首批 2000ms）、T41（档位短路：注入 flac 5 战 0 胜 → 不再请求 br=1）、T42（gdWy batch/huibq coldStart 标签 + wy flac 首批不含 gdWy）。冒烟 43 组全绿（含 T43：预算耗尽 800ms 快速失败）。
