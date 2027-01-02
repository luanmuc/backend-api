# 源登记表（v10.20.0）

> 单一真相：运行时 `PROVIDER_CONTRACT` / `SOURCE_HANDLERS`。本表由 `scripts/source-inventory.js` 校验；任何增删源先改契约，再同步本表。v10.20.0 为随机点歌秒播再优化（R180：竞速首批 ID 主源优先、搜索降档等待默认 300ms、rank 提升按首候选重算窗口、suyin 内层 1 字节 Range 1200ms 预筛、刚验真 exact 缓存 60s 内免重探；源契约不变，仍 19 登记 / 19 上链 / 0 观察、默认开启 16；端点 37 / HostKeeper 28 规则）。v10.19.4 为恢复手动随机点歌秒播（`20-race-first` 有界 `raceMatchWaitMs` 窗口）+ 新增后台严格高音质升级参数 `info.waitForExactMs`（源契约不变，仍 19 登记 / 19 上链 / 0 观察、默认开启 16；端点 37 / HostKeeper 28 规则）。v10.19.3 为精确试听标记不参与试听版兜底 + flac24bit 单档预算 6000→2500ms（源契约不变，仍 19 登记 / 19 上链 / 0 观察、默认开启 16；端点 37 / HostKeeper 28 规则）。v10.19.2 为片段直链过期丢弃（片段记忆记录 `expiresAt`、临期即丢弃并透传）。v10.19.1 为未验真交付缓存策略回归修复。v10.19.0 两轮审计收口，跨平台 QQ 搜索主机 c.y.qq.com 入清单。

## 预算

| 项 | 预算 | 当前 |
|---|---:|---:|
| 登记源 | 19 | 19 |
| 上链源（active） | 19 | 19 |
| 观察源（probation） | 0 | 0 |

- 上链源 = 参与 `buildSourceChain()` 竞速、计入健康分/熔断/探测托管。
- 观察源 = 默认关闭、不进链、持续探测；只在复核日期前保留名额，到期必须裁决。
- 同族只保留一条；同族第二条只能作为观察源，且不得与在册源同 `upstreamGroup`。

## 19 个登记源

| # | id | 名称 | 生命周期 | 平台 | 链位次 | 上游族 | 鉴权 | maxQuality | 备注 |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | `suyinKuwo` | 溯音酷我 | active | kw/wy/tx/mg/kg | kw1, wy6, tx1, mg2, kg3 | oiapi-kuwo | none | flac | 五平台入口；非 kw 交付回填 `sourcePlatform=kw`。2026-12-17 实测搜索返回动态 `data.types` 与 `time`，按 1-based 动态选档并回填时长；v10.1 起 kg 让位念心/酷狗官方后降至 kg3 |
| 2 | `wyOuter` | 网易云官方 | active | wy | wy4 | wy-official | none | 128k | 官方 outer 直连；免费曲整曲，VIP 曲仅 45s 试听（交付验真拦截）；v10.12.0 探针/巡检样例改免费《海阔天空 (Live)》id=28875146 |
| 3 | `kuwoOfficial` | 酷我官方直连 | active | kw | kw5 | kuwo-official | none | 128k | 官方接口全链路 https（search/antiserver/nmobi）；`reviewAt 2026-12-22 / 90天` |
| 4 | `xinghaiBackend` | 星海后端 | active | kw/wy/kg | kw2, wy7, kg5 | xinghai-backend | none | flac24bit（kw 上限 flac） | v9.13（2026-12-20）扩 wy/kg：官方域 `yy.kxwa.top/lx/api/`，wy flac24bit→master 192kHz/24bit、kg flac24bit→hires 44.1kHz/24bit（`mainHash`）、kw 上限 flac；tx 403 不接；429→RATE_LIMIT；同域 `/lx/api/` 也承载 `qishuiFallback` 的 qs 取链 |
| 5 | `helloworldKw` | helloworld(kw) | active | kw | kw4 | kuwo-convert | none | flac | **v10.13.0（2026-12-25 实测）**：`https://nmobi.kuwo.cn/mobi.s` 主通道（旧 APK 参数）+ `https://nmsublist.kuwo.cn/mobi.s` 同厂官方第二主机备援（新版 APK 参数 `kwplayer_ar_8.5.5.0_keluze.apk`）；两通道均 `convert_url_with_sign`，128k/320k/flac 规格一致（实测 4,317,292 / 10,792,943 / 55,397,039B），主通道失败或 410 不可播才切，主通道 `LINK_EXPIRED` 归因优先保留、取消不切备援；已停服 htw `resolve-url` 不复活；可能只给片段，靠验真闸门 |
| 6 | `changqingVip` | 长青海棠 | active | kw/kg | kw6, kg6 | changqing-haitang | none | flac | **v10.17.0（2026-12-31 实测）**：kw 沿用 `https://musicapi.haitangw.net/music/kw.php`（standard/higher/lossless，上限 flac）；**新增 kg 备援** `kg_song_kw.php?type=json&id={hash}&level=standard\|exhigh\|lossless` 主备双主机 `musicapi.haitangw.net`/`music.haitangw.cc`（仅网络/5xx 切备），海阔天空 128k/320k/flac 实测可出链（flac 真 `fLaC` 32.88MB），校验回显 hash/歌名/歌手防换源错歌；wy 上游 404 已下线 |
| 7 | `qingliangTx` | 晴亮(tx) | active | tx | tx2 | qingliang-tx | none | 320k | 主线路 `music.lzmhhh.com` 401 NEED_PASS（实测不可匿名用）；v10.3.1 起命中 `LINK_EXPIRED` 后进程内冷却 10min 直走备用 `api.xunhuisi.store/API/QQMusic/Song.php`，冷却到期再探主域 |
| 8 | `luoyueTx` | 落月(tx) | active | tx | tx3 | vkeys-luoyue | none | flac24bit | **v10.1（2026-12-22 实测）**：`api.vkeys.cn/music/tencent/song/link` 增 flac24bit→quality=14（192kHz/24bit FLAC，《晴天》~187MB），flac 仍用 quality=10（44.1kHz/24bit 55.4MB）；quality=13 实测 44.1/16 不接；只接 v3，v2 geturl 只给 960KB 片段；复核 2026-12-22 窗口 60 天 |
| 9 | `audius` | Audius | active | au | au1 | audius | none | 320k | `api.audius.co/v1`，免 key；`is_streamable` 校验 + `/stream` 302→206 audio/mpeg；au 独立平台（仅 mp3） |
| 10 | `nianxinMcp` | 念心MCP | active | wy/kw | wy2, kw7 | nianxin-mcp | none | flac24bit（kw 上限 flac） | **v10.12.0（2026-12-25 实测复核）**：收口为 wy/kw（原 tx/kg 因 128k 档 404 移出链与 handler；tx/kg 其余档虽可用但链上缺 128k 档）。wy 沿用 `mcp.nianxinxz.com/share/ceshi/wy.php`（128/320/flac/flac24bit 四档整曲，5.2/13.0/32.5/112.3MB）；kw 走旧直链 `music.nxinxz.com/kw.php?id={rid}&level=standard\|exhigh\|lossless&type=mp3`（128/flac 整曲，320 偶发 76,766B/12s 试听由验真闸门拦截；kw 上限 flac，不接 flac24bit）；mg.php 空 body 不接入 |
| 11 | `miguOfficial` | 咪咕官方 | active | mg | mg1 | migu-official | none | flac24bit | **v10.17.0（2026-12-31 实测）**：PC `app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0`（Channel 014X031）取 PQ 后按请求档位替换路径：320k→`标清高清/MP3_320_16_Stero`，flac→`歌曲下载/flac`，flac24bit→`歌曲下载/flac_24bit`；PC 返回 `code=000000` 但无 url 的免费曲（晴天/孤勇者/夜曲等）由 H5 `app.c.nf.migu.cn/strategy/listen-url/h5/v2.4` 加密二进制响应解密兜底，**仅 128k**（实测三 toneFlag 均只回 PQ/128k，路径改写 404；高音质先 PC + 降档链）；VIP 受限曲仍无 url；搜索 `content/search_all.do` 补 copyrightId |
| 12 | `qishuiFallback` | 汽水兜底 | active | kw/wy/tx/mg/kg | kw10, wy9, tx6, mg3, kg4 | xinghai-qs | none | flac | **v10.13.0（2026-12-25 实测）**：qs.php 搜索命中后优先走 molan 网关 `http://molan.guoyue2010.cn/qishui2.php?id={trackId}&quality={Q08|Q06|Q02}` + 请求头 `key: molan`（128k=Q08/higher、320k=Q06/highest、flac=Q02/lossless；严格校验 code=0/playable!=false/encrypted!=true/actual_quality/URL 后 HTTPS 返回，CDN douyinstatic）；失败回落原 **qs.php 取链**（128k/320k，`/lx/api/?source=qs`）或 **官方 WAV 分支**（flac：`track_v2` 校验 `track.id` → `api-vehicle.volcengine.com` codec_type=6 取 `data.video_list[].main_url`，44.1kHz/16bit 57,924,324B）；同一 track 跨搜索镜像不重复打 molan、取消不回落；flac 失败不回落 320k AAC；同名未命中 `noRetryHost` 不重复 zrcdy；v10.6.0 起 `defaultEnabled:false` 保持 |
| 13 | `kuwoStream` | 酷我高音质 | active | kw | kw9 | kwstream | none | flac24bit | **v9.9（2026-12-18 实测）**：`http://175.27.166.236:8928/kwstream?id=&level=&stream=1`，仅 master(192kHz/24bit FLAC)/atmos_plus(6ch 44.1/16)/atmos(2ch 44.1/16)；128k/320k/flac 参数 400；handler 逐档 `Range bytes=0-0` 找 206；127/320 请求由外层回填实际 flac/flac24bit |
| 14 | `cxzjaWy` | CXZJA 网易 | active | wy | wy11 | cxzja-wy | optional | flac | **v9.14（2026-12-20 实测）**：`https://api.cxzja.cn/api/wymusic?token=…&mode=json&rid={wyid}&br={standard\|exhigh\|lossless}`；128k 5.2MB mp3 / 320k 13MB mp3 / flac 32.5MB FLAC 44.1kHz/16bit（206 出 126 CDN）；hires 同 lossless 不映射 flac24bit；**v10.2 补：429/511/514 统一归一 RATE_LIMIT；2026-12-22 实测上游返 514 今日上限**；上游公开 token 失效需复核 |
| 15 | `bileizhenWy` | LeiZ 网易 | active | wy | wy12 | bileizhen-wy | none | flac24bit | **v9.14（2026-12-20 实测）**：`https://api.bileizhen.top/api/netease?id={wyid}&level={standard\|exhigh\|lossless\|hires}` 直接 206 音频流；128k/320k mp3、lossless flac 44.1k/16；hires 部分真 24bit（《起风了》88.2k/24bit、1901371647 48k/24bit），部分回退 flac16 交交付验真判档；VIP 歌 404 |
| 16 | `nanorockyWy` | NanoRocky 网易 | active | wy | wy13 | nanorocky-wy | none | flac24bit | **v9.14（2026-12-20 实测）**：`https://metingapi.nanorocky.top/?server=netease&type=url&id={wyid}&br={128\|320\|999000}` 直接 206；999000 实测 192kHz/24bit FLAC（《海阔天空》181.8MB、《起风了》213.6MB），flac/flac24bit 共用 999000；tx 503 不接 |
| 17 | `kugouOfficial` | 酷狗官方 | active | kg | kg2 | kugou-official | none | flac | **v10.1（2026-12-22 实测）/ v10.12.0 复核**：`songsearch.kugou.com/song_search_v2`（pagesize=20）按歌名+歌手+时长(±5s) 匹配免费候选，按档取 FileHash/HQFileHash/SQFileHash，`trackercdn.kugou.com/i/v2/` key=`md5(大写hash+"kgcloudv2")` 出链；《千与千寻(钢琴纯音乐)》jaycd 182s 三档 Range 206 真音频（2,914,675 / 7,286,319 / 8,616,963B）；付费/版权曲（如《晴天》周杰伦）tracker status=2 → 明确 NOT_FOUND，不伪装不回落；v10.12.0 探针/巡检样例固定用该免费曲 |
| 18 | `baimusicWy` | baimusic 网易 | active | wy | wy14 | baimusic-wy | none | flac | **v10.2（2026-12-22 实测）**：墨澜 v2.4.1 新增 wy 主接口 `http://106.55.0.102/baimusic/musicurl.php?source=wy&musicId={wyid}&quality={128k\|320k\|flac}` 返回 `code=0` + `music.126.net` 直链（Range 206 音频流）；`flac24bit` 实测回退 128k mp3 不映射、`master` 未验真不映射；前置校验仅接受 `music.126.net` 并拒绝 `d1.music.126.net/dmusic/`；接口为明文 HTTP 裸 IP，仅作 wy 链尾候选；复核 2026-12-22 |
| 19 | `yunmgeKw` | 云萌阁酷我 | active | kw | kw11 | yunmge-kw | optional | flac | **v10.3.1 补充**：511/517/429/508/514→`RATE_LIMIT`，503/530→`SERVER_ERROR`；**v10.3（2026-12-23 实测）**：`https://api.yunmge.com/api/song_kuwo?token=…&name={歌名 歌手}&n=1&num=10`（必须按 name 查询，不能传 id 直查；1 req/s 限流 code 511）；晴天 228908 / 七里香 94237 / 稻香 440613 / 海阔天空 5886682 实测 128k 4.8-5.2MB、320k 12-13MB、flac 32.8-35.8MB 真 `fLaC` 全曲（Range 206）；只接 128k/320k/flac，`4000kflac/hires` 同 flac 或 209MB 异常魔数不映射；返回 `song_id` 必须等于请求 rid，并校验歌名/歌手/时长 ±5s；上游 HTTP 链升级 HTTPS；token 来自公开脚本可能失效；复核 2026-12-23 |

> **v10.17.0 变更**：`changqingVip` 增 `kg` 平台/kg6 链位（kg 链尾：`changqingVip`），`miguOfficial` 增 H5 v2.4 128k 兜底；端点 34→37（+changqing kg 主备、+migu H5），HostKeeper 生成 26→27 规则（新增 `music.haitangw.cc`，既有 `*.haitangw.cc` 通配已覆盖）；契约仍 19/19/0、默认开启 16。
>
> **v10.7.0 变更**：`nianxinMcp` 增 kw 平台与 kw7 链位（wy/tx/kg 通道不变），kw 上限 flac；端点登记 31→32、HostKeeper 23→24（新增 `music.nxinxz.com`）；契约仍 19/19/0、默认开启 16。
>
> **v10.6.0 变更**：登记/链位不变；`qishuiFallback` 默认关闭（defaultEnabled=false，能力保留可手动开启），默认开启 17→16、默认关闭 3（qishuiFallback/cxzjaWy/yunmgeKw）。
>
> **v10.5.0 变更**：登记/链位不变；`cxzjaWy`/`yunmgeKw` 在 App 健康页可填写并热更新 token（默认仍关闭，需手动开启）。
>
> **v10.4.0 退役（6 源）**：`suyin163`、`huibq`、`juheTx`、`ikun`（原 active，长期关闭）、`suyinQQ`、`suyinMigu`（原 probation，长期 404/502）已从登记表、链位、探测与生成物移除；`cxzjaWy`/`yunmgeKw` 改凭据源默认关闭（`__lxSourceConfig` 注入 token）。

## 平台链（v10.17.0 golden，全 active 开着口径；默认关闭源运行期不进链）

| 平台 | 128k 链 | 320k 链 | flac 链 | flac24bit 链 |
|---|---|---|---|---|
| kw | suyinKuwo → xinghaiBackend → helloworldKw → kuwoOfficial → changqingVip → nianxinMcp → kuwoStream → qishuiFallback → yunmgeKw | suyinKuwo → xinghaiBackend → helloworldKw → changqingVip → nianxinMcp → kuwoStream → qishuiFallback → yunmgeKw | suyinKuwo → xinghaiBackend → helloworldKw → changqingVip → nianxinMcp → kuwoStream → qishuiFallback → yunmgeKw | kuwoStream |
| wy | nianxinMcp → wyOuter → suyinKuwo → xinghaiBackend → qishuiFallback → cxzjaWy → bileizhenWy → nanorockyWy → baimusicWy | nianxinMcp → suyinKuwo → xinghaiBackend → qishuiFallback → cxzjaWy → bileizhenWy → nanorockyWy → baimusicWy | nianxinMcp → suyinKuwo → xinghaiBackend → qishuiFallback → cxzjaWy → bileizhenWy → nanorockyWy → baimusicWy | nianxinMcp → xinghaiBackend → bileizhenWy → nanorockyWy |
| tx | suyinKuwo → qingliangTx → luoyueTx → qishuiFallback | suyinKuwo → qingliangTx → luoyueTx → qishuiFallback | suyinKuwo → luoyueTx → qishuiFallback | luoyueTx |
| mg | miguOfficial → suyinKuwo → qishuiFallback | miguOfficial → suyinKuwo → qishuiFallback | miguOfficial → suyinKuwo → qishuiFallback | miguOfficial |
| kg | kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend → changqingVip | kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend → changqingVip | kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend → changqingVip | xinghaiBackend |
| au | audius | audius | —（仅 mp3） | —（仅 mp3） |

> **v10.12.0 变更**：`nianxinMcp` 收口 wy/kw，tx/kg 移出 platforms/chain/handler；tx 链变为 `suyinKuwo → qingliangTx → luoyueTx → qishuiFallback`（flac24bit 仅 `luoyueTx`），kg 链变为 `kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend`（flac24bit 仅 `xinghaiBackend`）。
> **v10.13.0 变更**：不新增/退役源，链序不变；`helloworldKw` 增 `nmsublist.kuwo.cn` 备援，`qishuiFallback` 增 molan 网关优先取链（失败回落原链路，仍默认关闭）；端点 32→34、HostKeeper 24→26（新增 `molan.guoyue2010.cn`，`nmsublist.kuwo.cn` 由 `*.kuwo.cn` 覆盖）。
>
> **v10.7.0 变更**：`nianxinMcp` 增 `kw` 链位 7（`changqingVip` 后、`kuwoStream` 前），kw golden 各 128k/320k/flac 链含 `nianxinMcp`，`flac24bit` 链仍只有 `kuwoStream`（`maxQualityByPlatform.kw="flac"`）。
>
### v10.4.0 上游治理与巡检修复摘要（2026-12-23）

- **观测口径**：`source-audit` 的 `ok` 改为必须通过 `inspectPlayable`（3xx 最多 5 跳、前 1024B、200/206 且音频 content-type 或魔数）；`chain-sample` 文案改「出链且可播」；健康日报复核旧假绿并把链抽样失败纳入「今日变化/需处理」。端点登记 39→37（+zrcdy，−htw 死备用、−changqing wy 主备），HostKeeper 27 规则。
- **上游/安全**：`yunmgeKw` 增 517/508/514→RATE_LIMIT、503/530→SERVER_ERROR；Kuwo 三接口/`kuwoOfficial`/`helloworldKw`/`wyOuter` 落点全 HTTPS；`helloworldKw` 移除停服 htw 备用（faultDomain=helloworld）；`changqingVip` 收口 kw-only（faultDomain 仍 haitangw）；`qingliangTx` 主域 401 冷却 10min 直走备用；`qishuiFallback` 未命中不重试备域。
- **治理**：8 个 active 源回填 `reviewAt/reviewEveryDays`，契约强制 active 不得缺复核日；预算冻结 25/23/2、一进一出口径写入 `SOURCE_LIFECYCLE.md`；长期关闭 active 降级/退役、共享网段合并、硬编码 token 外置留待后续治理。

### v10.3 酷我补源摘要（2026-12-23）

- 来源：夸克「洛雪音源」新增两份脚本之一 `拾光音源 · 夏·立夏`，其 `KEY_VAULT.yunmge` 内置公开 token；2026-12-23 真实探测 `api.yunmge.com/api/song_kuwo` 可用，128k/320k/flac 返回真全曲，Range 206。
- 接入方式：`kw` 链尾（kw11，`maxQuality:"flac"`，`platforms:["kw"]`，`anchors:["rid","songmid","id","songId"]`）默认开启候选；要求歌名+歌手查询，返回 `song_id` 必须与请求 rid 完全一致，并校验歌名/歌手/时长（±5s），不符抛 `SONG_MISMATCH` / `NOT_FOUND`，不会拿搜索首条硬凑。
- 档位：只映射 `128k→128kmp3`、`320k→320kmp3`、`flac→2000kflac`，且 flac 仅取 URL 以 `.flac` 结尾的项（避开同 label 的 `.m4a` 与 `4000kflac`）；`flac24bit/hires` 明确 `PARAM_ERROR`。
- 限流：上游 1 req/s，返回 `code:511`（或 429）统一归一 `RATE_LIMIT` 并写 `err.code`，交调度层退避/熔断，不误记为无版权失败。
- **旧记录更正**：2026-10-29 的 `yunmge` 判否基于当时的实体定位/旧域名不可达，不代表当前接口；以本次真实探测为准（旧记录保留在历史归档，不篡改原文）。
- HostKeeper：新增 `api.yunmge.com`（生成清单 29 条域名规则，裸 IP 仍 2 个）。

### v10.2 网易候选补源摘要（2026-12-22）

- 墨澜 v2.4.1 反混淆后新增 `baimusic` 网易主接口（此前 v9.14 仅探测 128k/flac 判不接；2026-12-22 复核 128k/320k/flac 均可用，Range 206）。
- 实测 `flac24bit` 三首歌均回退为 128k mp3，`master` 返回 FLAC（未验样率/位深），因此仅接 `maxQuality=flac` 三档并放 wy 链尾（wy14）作候选，不抢占现有主链。
- 前置校验：只接受 `music.126.net` 域名直链，拒绝 `d1.music.126.net/dmusic/` 试听/无效链；接口为明文 HTTP 裸 IP，HostKeeper 只能放域名，裸 IP 列入 `rawIpEndpoints`，不伪造域名规则。
- `cxzjaWy` 限流码补齐 `429/511/514 → RATE_LIMIT`（2026-12-22 实测返回 514「今日该接口请求次数已达上限」）。
- 星海 KG `_types` 专属 hash 实测：分别用 `FileHash/HQFileHash/SQFileHash` 请求 `128k/320k/flac/hires`，上游返回同一档同一链（仅按 `mainHash` 定位歌曲后自行解析对应档），不改用 `_types` 以保留避免念心片段错档的防线。

### v9.14 洛雪音源包反混淆补查摘要（2026-12-20）

- 29 份去重脚本全部 webcrack 反混淆（`work/2026-12-20-quark-sources/deobfuscated_all/`）；对 `Hei Music`、`墨澜`、`屿溪-终章`、`栖弦`、`星尘`、`杰翔` 等混淆/VM 脚本用 Node VM 拦截 `lx.request` 抓出隐藏接口。
- 三条活线路实测：`cxzjaWy` 128/320/flac 均 206（`iot*.music.126.net`）；`bileizhenWy` 直出 206，hires 部分真 24bit（`STREAMINFO` 88.2k/24bit、48k/24bit），部分回退 flac16；`nanorockyWy` `999000` 实测 192kHz/24bit FLAC（181.8MB/213.6MB）。
- 其余候选：`molan.guoyue2010.cn/qmc.php` 仅返 `.mgg/.mflac` 加密链不可播；`106.55.0.102/baimusic/musicurl.php` 裸 IP HTTP、仅 128k/flac 且同 host tx/kw/kg 假链，不接；`api.canxiang.cn` / `api.xinghai.com` 503、`zrcdy.dpdns.org` 410、`api.bugpk.com` 仅官方 outer 128k、`q35am7h` 403、`fish` 端点为已有、`野花/野草` DNS 死、`独家音源-v9` 502、`haitangw qt.haitangw.net` 凭据拒绝，均不接。

### v9.13 洛雪音源包真实验证摘要（2026-12-20）

- 夸克分享 `https://pan.quark.cn/s/64ebaa489986`：公开分享需先 GET 建访客 Cookie 再 POST `drive-h.quark.cn/1/clouddrive/share/sharepage/token` + `detail` / `file/share/download` 下载；32 js + 1 zip，去重后 29 份唯一脚本，大部分是已知源打包/二改。
- `yy.kxwa.top/lx/api/`（星海后端）：wy `?source=wy&songmid=347230` 128k=5.2MB mp3、320k=13.0MB mp3、flac=32.5MB FLAC 44.1k/16、`master`=181.7MB 192kHz/24bit FLAC（`flac24bit`/`hires` 仅回 flac16 同链）；kg `?source=kg&mainHash=C41E80A18D1448FA47086372999C7F43` 128k=5.2MB、320k=13.3MB、flac=32.9MB FLAC 44.1k/16、`hires`=33.8MB 44.1kHz/24bit FLAC（`flac24bit` 反降 320k，故映射 hires）、`master`=134.5MB 96kHz/24bit；tx `code 403` 不接；10 并发触发 `code 429`（未验证通道每 IP 限速），串行 1.5s 间隔正常。
- 长青海棠 wy：`https://musicapi.haitangw.net/music/wy_song_kw.php?type=json&id=347230&level=...`（备 `music.haitangw.cc` 同路径）`standard`=5.2MB、`exhigh`=13.0MB、`lossless`=32.5MB FLAC 44.1/16、`sky`=112.3MB 96kHz/24bit FLAC；`hires` 只是 flac16 同链（伪 hi-res），`master` 在备域返 721KB 试听（不映射）；返回 `{code:200,data:{url,quality,size,duration,name,artist}}`，对《晴天》186016 /《海阔天空》347230 /《彩虹》185809 /《起风了》1330348068 身份时长一致。
- 其它候选：`musicserver.haitangw.cc/v1/music/resolve-url` 全平台 `AUTH_CREDENTIALS_REJECTED`；`cyapi.top` 共享 key 且全档同链、`101.200.224.166/musicfree` 咪咕仅到 flac（ZQ24 404、私有 key）、`api-v2.yuafeng.cn` 只给试听片段，均不接入。

## 显式覆盖缺口（`KNOWN_COVERAGE_GAPS`）

v9.9（2026-12-18）起 mg/kg 已接入原生源 + 汽水 qs 兜底，缺口解除；当前仅保留 tx 风险提示：

| 平台 | 风险 | 原因 | 复核 |
|---|---|---|---|
| tx | medium | 登记 4 源：`qingliangTx`（主线路 401 时切备用）、`luoyueTx`（flac24bit）、`qishuiFallback`（兜底）、`suyinKuwo`（跨源兜底不稳）；`nianxinMcp` tx 128k 404 已收口退出 tx 链；`juheTx` 默认关闭（全域 429 挂起） | 2026-12-25（窗口 60 天，到期 2027-02-23） |

### v9.9 新源实测摘要（2026-12-18，`work/2026-12-18-source-hunt/notes/verified-findings.md`）

- **念心 MCP（`nianxinMcp`）**：`wy` 347230《海阔天空》standard 5,217,010B / exhigh 13,042,460B / lossless 32,511,640B FLAC 44.1/16 / jymaster 112,270,434B FLAC 96/24（2026-12-25 复核四档整曲）；`tx`/`kg` 探针 128k 档 404 已于 v10.12.0 收口退出链（历史实测：tx exhigh 10,792,943B / lossless 55,397,039B，kg 基础 hash standard 5,198,360B / exhigh 12,995,598B / lossless 32,879,211B）；`mg.php` 200 空 body 不接入。
- **咪咕官方（`miguOfficial`）**：`contentId=600914000002098075` / `copyrightId=6005751RNVE`《海阔天空》PQ 5,203,217B / HQ 13,001,708B / SQ 32,952,927B FLAC 44.1/16；《起风了》SQ 41,934,499B / ZQ24 73,175,151B FLAC 24bit；《晴天 Live》四档全过；VIP 曲（晴天原版）无 url。
- **汽水兜底（`qishuiFallback`）**：`qs.php` 搜索《成都》命中 id `7058504108760401921`（328.363s）；`/lx/api/?source=qs&quality=highest` 返回 `redirect.php` 链，跟随 302 → `113.207.105.205:46000/stream` 200 `audio/mp4` ftypM4A，`bitrate=260167`；128k→higher（~132kbps）、320k→highest（~260kbps）；`zrcdy.dpdns.org` 为备域。**边界**：这是星海后端第三方通道，非汽水官方直连；官方匿名仍只有 30s 预览（K51 结论不变）。
- **酷我高音质（`kuwoStream`）**：`228908`《晴天》master 206 `Content-Range 0-4095/186980254`（192kHz/24bit FLAC 5.55Mbps）、atmos_plus 80,437,198B（6ch 44.1/16）、atmos 31,168,013B（2ch 44.1/16）；`5886682` master 400 但 atmos 可用；handler 按 206 逐档试探。

## 候选测评（R79，2026-11-23 全网搜集 + 真机级实测）

> 口径：`curl`/`fetch` 取链后对返回的音频 URL 发 `Range: bytes=0-4095`，看 `http`/`content-type`/`content-range`/`magic`。只认「拿到真音频字节」为可用；只返回 JSON 不算。

| 候选 | 端点 | 实测证据 | 判定 |
|---|---|---|---|
| 星海**官方新域（R85 现役）** | `https://yy.kxwa.top/lx/api/` | `?source=kw&songmid=228908&quality=128k` → `200` + `kwplay.php` 链 → **`206 audio/x-flac 55397039B`**（flac 档）；320k/128k 同接口均 206 `audio/mpeg`；`node scripts/source-audit.js --only=kw` 实测 **✅ 604ms** | **已接入**（`xinghaiBackend`）；旧 yy1/yy.zddyr.top RDAP `serverHold`，上游 v3.2.23 明示「旧域名已被注册局封禁」 |
| 星海旧主域（R79 历史） | `https://yy1.zddyr.top/lx/api/`（与在册 `xinghaiBackend` 同族，现役常量指向旧域 `yy.zddyr.top`，见 `src/core/10-vendors.js:21`） | `?source=kw&songmid=228908` → `200` + `kwplay.php` 中转链 → **`http=206 type=audio/x-flac range=bytes 0-4095/55397039` magic=`fLaC`**（53.5MB 真 FLAC）；`?source=wy&songmid=347230` → `m701.music.126.net` 直链 → **206 / 32.5MB / `fLaC`**；`?source=migu&songmid=228908` → `freetyst.nf.migu.cn` 直链 → **206 / 3.9MB / `ID3v2.3` mp3**；`?source=kg` → `200 code 502 KG_SONG_NOT_FOUND`（接口活、hash 无效）；`?source=qq` → `403`「仅对认证用户开放」 | **kw / wy 可用；mg 实测证否**。mg 追加验证（R79 二次探测）：`songmid=228908` 时 `name=晴天` 与 `name=演员` 返回**完全相同**的 URL（3.9MB ID3v2.3），另一 mid 直接 `502` → 该分支按酷我 mid 做固定映射、不读歌名，无法证明交付的是点的那首歌，**不得接入**（见 K39） |
| GD Studio | `https://music-api.gdstudio.xyz/api.php`（与退役 `gdWy` 同族） | `types=search&source=netease` → `200` 真实结果；`types=url&source=netease&id=2652820720&br=320` → `m701.music.126.net` → **206 / 11.16MB / `ID3v2.4`**；`source=tencent`、`source=kuwo` → **`400 {"detail":"Value of source is not supported."}`** | 仅 wy 可用（与在册 wy 链重叠） |
| ChKSz | `https://api.chksz.com`（星海插件二级上游） | `/api/163_music`、`/api/qq_music`（不带 key）→ **`401 {"code":401,"msg":"缺少 apikey 参数"}`** | 需付费 key，**不接** |
| Audius | `https://api.audius.co/v1`（Open Audio Protocol，只读免 key） | `/tracks/trending?limit=1` → `200` 真实 track；`/tracks/V66vyPP/stream?app_name=…` → **206 / `audio/mpeg` / 8.49MB / `ID3v2.4`**，落到 R2 CDN，支持 Range | **可用 → R80 已落地**：国外唯一「免 key + 合规 + 全曲 + Range」源，已作为 `au` 平台接入（见 #15） |
| Jamendo | `https://api.jamendo.com/v3.0/tracks`（CC 授权） | `client_id=709fa152` → **`200 code 11 "Your application has been suspended"`** | 需自注册 client_id，**暂不可用** |
| Internet Archive | `https://archive.org/advancedsearch.php` | `fetch failed`（本机网络层，未通） | **未通**，待换网络复测 |
| `pdone/lx-music-source` | GitHub ★11,155，v6（commit `f97ffd0`，2026-09-11） | 未逐条探测；第三方评审称无 release、8 个适配器无测试覆盖 | **待评** |
| `web-music-api` | npm 1.0.0 / AGPL-3.0，浏览器端 SDK，自带 weapi/eapi/千千 MD5 签名，覆盖 netease/qq/kuwo/migu/**千千**/**5sing** | 未探测（需在 RN 内注入 `fetch` 才可跑） | **待评**（千千 / 5sing 是当前完全没有的平台） |

| **落月 vkeys** | `https://api.vkeys.cn`（xinglan 插件 v4.0.2 的 QQ 主线路） | `v2/music/tencent/geturl?mid=0039MnYb0qxYhV&quality=8` → `200`「请求成功」，但返回音频仅 **960887 bytes 片段**（`fffb` 裸 MP3 帧，约 30 秒试听），`quality=10`（flac）同样 960887 → **该线路只给试听**；`music/tencent/song/link?mid=…&quality=8` → **206 / 10.79MB / `ID3v2.3` 真全曲 320k** | **tx 备选可用，但只能用 v3 `song/link` 线路**（v2 出的是试听片段，接错会把片段当全曲） |
| `pdone/lx-music-source` | 20 个源目录（GitHub ★11,155） | 目录全部为已知族（`changqing/helloworld/huibq/hyw/ikun/juhe/qingliang/sixyin/suyin/xinghai` 等）+ 8 个新名（`feichangdao/fish/flower/grass/jiexiang/qdy/xinglan/yuningxi`）。**静态归因（只读文本、不执行）**：新名里覆盖 kg/mg，但上游多为复用已知端点（`api.xcvts.cn`、`music-api.gdstudio.xyz`、`musicapi.haitangw.net`、`api.huibq.com`、`api.lingchuan.com`、`music-dl.sayqz.com`）；真正新端点 4 个：`api.vkeys.cn`（见上）、`ffapi.cn`（`fetch failed`）、`api.chksz.top`（网页）、`api.qishui.com`（`404`） | **无独立新增量**（除 `api.vkeys.cn`）；**⚠️ 该仓库 README 声明已下架「LX 独家音源」脚本，因其含 `shutdown` 强制关机恶意逻辑（issue #16）→ 任何第三方源接入前必须做静态审计，禁止直接执行** |

**结论（分级）**

- **A 级 · 已落地（R79 执行）**：① 落月 `luoyueTx` 接入 tx 链第三源（三档实测真音频，tx 风险档 high→medium）；② 星海后端改主备双域（K38 修复）。`*.zddyr.top` 已在放行清单；`*.vkeys.cn` 本轮补入（第 18 条）。
- **A 级 · 可靠性修复**：`XINGHAI_BACKEND_API` 单域名且指向上游标注的「旧/备用域」，上游插件已给新主域 `yy1` 并自带「网络失败/5xx 切备用」逻辑 → 见 K38。
- **A 级 · 已落地（R80）**：Audius（`au` 平台）——音源侧已接入并实测 206 真音频；App 侧平台类型/搜索/UI 同步落地后可见。
- **C 级 · 不接或暂缓**：ChKSz（付费 key）、Jamendo（应用被停用）、Internet Archive（未通）、GD Studio（仅 wy，与现役链重叠）、`pdone`/`web-music-api`（待评）。

## 默认开关

| 状态 | 源 |
|---|---|
| 默认开启（16） | `suyinKuwo` `wyOuter` `kuwoOfficial` `xinghaiBackend` `helloworldKw` `changqingVip` `qingliangTx` `luoyueTx` `audius` `nianxinMcp` `miguOfficial` `kuwoStream` `bileizhenWy` `nanorockyWy` `baimusicWy` `kugouOfficial` |
| 默认关闭（3） | `qishuiFallback`（v10.6.0 默认关闭，能力保留可手动开启）；凭据源 `cxzjaWy` / `yunmgeKw`（缺 token 报 `CONFIG_ERROR`，配置后可手动开启） |

## 退役源（不在册、不探测）

`xinghaiBackup` `lingchuan` `gdWy` `juheKw` `juheWy` `juheKg` `juheMg` `nianxinVip`

> `nianxinVip` 是“能通但同质”的主动退役，不是死源；证据与退出路径见 `SOURCE_RETIREMENT.md`。

## 域名与拦截器协同（HostKeeper）

本仓所有源用到的域名，必须同步登记在 HostKeeper 的内置放行清单 `allow-default.list`（仓库 `luanmuc/hostkeeper`，`v1.1.1` 起随包分发）。HostKeeper 按后缀通配匹配，因此新增源时按“域名族”登记，而不是逐个域名登记。

当前登记清单（v9.14 新增 `api.cxzja.cn` / `api.bileizhen.top` / `metingapi.nanorocky.top`；v10.3 新增 `api.yunmge.com`；v10.7.0 新增 `music.nxinxz.com`；v10.13.0 新增 `molan.guoyue2010.cn`，`nmsublist.kuwo.cn` 由既有 `*.kuwo.cn` 覆盖；生成清单 27 条域名规则（v10.17.0 新增 `music.haitangw.cc`，`*.haitangw.cc` 已在 HostKeeper `allow-default.list` 通配放行；v10.2 的 `baimusicWy` 为裸 IP `106.55.0.102`，HostKeeper 只支持域名，生成清单不新增域名规则，裸 IP 记入 `rawIpEndpoints`），对应 `src/providers/*` 与 `src/core/25-handlers.js` 中的全部外部端点：

| 类别 | 规则 |
|---|---|
| 平台主站与 API | `*.163.com` `*.qq.com` `*.kuwo.cn` `*.kugou.com` `*.migu.cn` |
| 播放 CDN | `*.126.net` |
| 第三方聚合 / 中转 | `*.oiapi.net` `*.lzmhhh.com` `*.zddyr.top` `*.haitangw.cc` `*.haitangw.net` `*.gdstudio.xyz` `*.onrender.com` `*.xcvts.cn` `*.dpdns.org` `*.lingchuan.com` `*.wwwweb.top` `*.vkeys.cn` `*.audius.co` `*.audius.org` `mcp.nianxinxz.com` `music.nxinxz.com` `*.kxwa.top` `api.cxzja.cn` `api.bileizhen.top` `metingapi.nanorocky.top` `api.yunmge.com` `molan.guoyue2010.cn` `*.migu.cn`（已有） |

维护要求：

- **新增源**：先把域名补进 `allow-default.list`，再重跑 HostKeeper 的 `check.sh`（当前断言规则数 ≥ 26；v10.17.0 生成清单 27 条，HostKeeper `allow-default.list` 36 条已含 `*.haitangw.cc`）。
- **退役源**：规则可保留（代价极低），避免上游复活时还要回滚两边。
- **通配边界**：`*.kuwo.cn` 只覆盖子域，不会放行 `notkuwo.cn` —— 逐级剥离前缀匹配，同名子串不误伤。
- **不要指望它修网络故障**：放行清单只防“被拦截列表误杀”，App 侧连接失败、DNS、代理等问题不在其覆盖范围。

### v10.7.0 念心 kw 旧直链并回摘要（2026-12-23）

- `nianxinMcp` 增 `kw`（kw7，`跨平台 `anchors` 保持公共键（kw 单独读 `rid`），`maxQualityByPlatform:{kw:"flac"}`）；kw 走 `https://music.nxinxz.com/kw.php?id={rid}&level=standard|exhigh|lossless&type=mp3`，128k/320k/flac 实测整曲为主（晴天 lossless 55,397,039B FLAC），偶发 76,766B/12s 试听由既有验真闸门拦截；`flac24bit` 显式 `PARAM_ERROR`。
- `112.84.131.0/24` 共享基础设施组新增 `music.nxinxz.com`（与 `mcp.nianxinxz.com` 同解析组）；端点记录 31→32，HostKeeper 生成规则 23→24，`allow-default.list` 同步新增；新增 `test/audit/v107-sources.js` 4/0。

## v10.1（2026-12-22）三项扩展摘要

- **落月 tx `flac24bit`**：`luoyueTx` maxQuality 提到 `flac24bit`，`LUOYUE_TX_QUALITY` 增 `flac24bit→14`；实测《晴天》q14 为 192kHz/24bit FLAC（约 187MB，magic `AI00001...`），q10 仍为 44.1kHz/24bit 55.4MB；q13 仅 44.1kHz/16bit 不映射。`luoyueTx` 探针补 `flac24bit/flac/320k/128k` 四档；v10.12.0 起 `nianxinMcp` 收口 wy/kw，tx flac24bit 链为 `luoyueTx` 单源。
- **酷狗官方直连 `kugouOfficial`**：新增 kg 第 2 源（v10.12.0 起链序 `kugouOfficial → suyinKuwo → qishuiFallback → xinghaiBackend`）；搜索 `song_search_v2?platform=WebFilter&pagesize=20` 返回 `FileHash/HQFileHash/SQFileHash/Duration/Privilege/PayType` 等；tracker `trackercdn.kugou.com/i/v2/` key 必须 `md5(大写原样 hash + kgcloudv2)`（小写 hash 计算会 Bad key）；仅免费可播曲目出链（《千与千寻(钢琴纯音乐)》jaycd 182s 三档 status=1，Range 206 真 128/320/FLAC；《遗失的心跳》萧亚轩 216s 三档可播；《海阔天空》BEYOND 228s 免费版 128/320）；付费/版权曲（《晴天》周杰伦）Privilege/PayType=10/3 → tracker status=2，handler 直接 `NOT_FOUND`，不伪装成功不跨曲凑数；探针 `flac/320k/128k` 三档（轮换歌名均有免费三档候选）。
- **汽水原始 WAV flac 分支**：`qishuiFallback` maxQuality `320k→flac`、qualitys 增 `flac`、faultDomain `kxwa→qishui`（与星海后端解耦）、kg 链位 3→4；`flac` 不走 AAC 代理链，改为 `qs.php` 搜索（同名+歌手+时长 ±5s 严格选曲）→ `beta-luna.douyin.com/luna/h5/track_v2` 校验 `track.id === 请求 id` 取 `vid` → `api-vehicle.volcengine.com/v1/video/url?video_id=<vid>&codec_type=6&format_type=0` 取 `data.video_list[].main_url`（`data.video_model.video_list.video_1` 为 `quality=original/vtype=wav`，其 main_url 是 base64 元数据，不可当 URL；`track_player.video_model` 仅 60s 试听，不接）；《成都》赵雷实测 44.1kHz/16bit WAV 57,924,324B / 328.363s，Range 206 `audio/wav` + `RIFF/WAVE`，外层 `qualityFromDelivery` 回填 `flac`；`track_v2`/vehicle 各 2500ms 超时，qs 搜索 6000ms 以容纳实测 3.8–4.6s；`flac` 失败明确 `NOT_FOUND/PREVIEW_FRAGMENT`，绝不回落 320k AAC；探针补 `flac + 128k` 两档。
- **HostKeeper**：新增 `beta-luna.douyin.com`、`api-vehicle.volcengine.com`（酷狗 `songsearch.kugou.com`/`trackercdn.kugou.com` 归 `*.kugou.com` 但生成清单显式列出）；生成清单域名 24→27（+3 非裸 IP 新域；酷狗两域显式化，规则总数 28）。HostKeeper `allow-default.list` 同步补两个新域（v1.2.1 本地提交，不推送）。
- **测试与门禁**：新增 `test/audit/v101-sources.js`（4 条 mock 回归：luoyue q14、酷狗 MD5/免费过滤/付费 NOT_FOUND、汽水 WAV 分支/id 校验/不回落 AAC、链序+探针契约）；`npm test` 58 步。


### v10.13.0 官方备援与汽水 molan 加支摘要（2026-12-25）

- `helloworldKw`：`endpoints` 增 `https://nmsublist.kuwo.cn/mobi.s`；`HELLOWORLD_KW_CONVERT_FALLBACK_API` 与第二通道 `kwplayer_ar_8.5.5.0_keluze.apk` 参数落地；主失败/410 不可播切备援、主 `LINK_EXPIRED` 归因优先、取消不切。
- `qishuiFallback`：`endpoints` 增 `http://molan.guoyue2010.cn/qishui2.php`；`qishuiMolanGetUrl` 三档严格校验 + 同 track 跨镜像不重复打 molan；失败回落原 qs.php / 官方 WAV；仍 `defaultEnabled:false`。
- `endpoint-registry` 32→34；HostKeeper 生成 24→26 规则（新增 `molan.guoyue2010.cn`，`nmsublist.kuwo.cn` 已由 `*.kuwo.cn` 覆盖）；新增 `test/audit/v1013-sources.js` 8/0，`v101-sources` / smoke T32 对齐；`npm test` 67 脚本；产物 531569 bytes / 11196 行。

### v10.12.0 生命周期复核与探针样例修正摘要（2026-12-25）

- 9 个 CI 生命周期草案候选源（3 demote + 6 sleep）逐源多档位真实取链复核全部可用，保持 active/defaultEnabled=true，**不执行草案**；详见 `SOURCE_LIFECYCLE.md` 2026-12-25 复核表。
- `kugouOfficial` 探针/巡检改用免费《千与千寻 (钢琴纯音乐)》/jaycd/182000（原固定《晴天》为付费曲，恒定 NOT_FOUND）；`wyOuter` 探针/巡检改用免费《海阔天空 (Live)》id=28875146（原 VIP 曲只返 45s 试听，会被验真拦截）。
- `nianxinMcp` 收口 wy/kw：tx/kg 128k 档 404 移出 platforms/chain/handler；kw 保留 128/flac 整曲（320 偶发 12s 试听由验真闸门拦截）；probe 改 wy 128k《海阔天空》id=347230。
- `scripts/lib/probe-songs.js` 新增 `SOURCE_SONGS`/`songOfSource`/`idOfSource`，`scripts/source-audit.js` 三分支统一走源级样例；契约 19/19/0、默认开启 16、端点 32、HostKeeper 24 不变。
