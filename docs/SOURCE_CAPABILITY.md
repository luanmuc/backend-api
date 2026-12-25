# 音源能力矩阵与适配要求

> 实测日期：2026-11-21（R79 2026-11-23；R80 2026-11-23；R85 2026-12-10；R86 ikun 关源 2026-12-10；R87 2026-12-10；v9.9 四新源 2026-12-18；v9.13 洛雪音源包 2026-12-20；**v9.14 三条网易补源 2026-12-20**；**v9.15 可信调度修复 2026-12-21（无新增源/能力变更）**；**v10 源接入引擎 v2 2026-12-21**；**v10.4.0 凭据治理与生命周期收口 2026-12-23（退役 6 源，无新增能力）**；**v10.5.0 可用性收口 2026-12-23（无新增源/能力，凭据源 App 配置链路 + 域名到期三级预警）**；**v10.7.0 念心 kw 旧直链并回 2026-12-23（nianxinMcp 扩 kw，无新增源）**；**v10.13.0 官方备援与汽水 molan 加支 2026-12-25（无新增源：helloworldKw 双主机 + qishuiFallback molan 分支）**）　基线：`lx-source.js` **v10.13.0**（**19 登记源 / 19 上链 / 0 观察，默认开启 16**；下表历史行保留关源前实测存档，v9.9/v9.13/v9.14/v10.1/v10.2/v10.3/v10.7 新源/能力见 §2.1~§2.6；v10.4.0 退役 6 源：`suyin163/huibq/juheTx/ikun/suyinQQ/suyinMigu`）
> 方法：mock `lx` 宿主后逐个源调用 `SOURCE_HANDLERS[id].fn`，对返回 URL 发 `Range: bytes=0-1023` 验真
> 出口网络：本机直连（`yy.kxwa.top` 本机直连正常；旧 yy.zddyr.top 已被注册局 serverHold，不可解析）

本文件记录**实测得到的能力边界**，与源码里的声明分开。声明写在 `provider()` 的 `platforms` / `maxQuality`，实测写在这里。两者不一致的地方都在下方标注。

---

## 1. 注册表

| 源 | 名称 | 平台 | 声明音质 | 生命周期 | 链位置 |
|---|---|---|---|---|---|
| `suyinKuwo` | 溯音酷我 | kw/wy/tx/mg/kg | 128k·320k·flac | active | kw:1 / wy:6 / tx:1 / mg:2 / kg:3 |
| `wyOuter` | 网易云官方 | wy | 128k | active | wy:4 |
| `kuwoOfficial` | 酷我官方直连 | kw | 128k | active | kw:5 |
| `suyin163` | 溯音163 | wy | 128k | active（默认关） | wy:3 |
| `xinghaiBackend` | 星海后端 | kw/wy/kg | 128k·320k·flac·flac24bit（kw 上限 flac） | active | kw:2 / wy:7 / kg:5 |
| `helloworldKw` | helloworld(kw) | kw | 128k·320k·flac | active | kw:4（https nmobi 主通道 + nmsublist 官方备援） |
| `changqingVip` | 长青海棠 | kw | 128k·320k·flac | active | kw:6 |
| `huibq` | Huibq | kw/wy | 128k·320k | active（默认关） | kw:8 / wy:8 |
| `juheTx` | Juhe聚合(tx) | tx | 128k·320k | active（默认关） | tx:4 |
| `qingliangTx` | 晴亮(tx) | tx | 128k·320k | active | tx:2 |
| `luoyueTx` | 落月(tx) | tx | 128k·320k·flac·flac24bit | active | tx:3 |
| `audius` | Audius | au | 128k·320k（同文件） | active | au:1 |
| `ikun` | ikun | kw/wy | 128k·320k·flac | active（默认关，2026-12-10 关源） | kw:7 / wy:5 |
| `suyinQQ` | 溯音QQ | tx | 128k·320k·flac | probation | — |
| `suyinMigu` | 溯音咪咕 | mg | 128k·320k·flac | probation | — |
| `nianxinMcp` | 念心MCP | wy/kw | 128k·320k·flac·flac24bit（kw 上限 flac） | active | wy:2 / kw:7 |
| `miguOfficial` | 咪咕官方 | mg | 128k·320k·flac·flac24bit | active | mg:1 |
| `qishuiFallback` | 汽水兜底 | kw/wy/tx/mg/kg | 128k·320k·flac（molan 优先：Q08/Q06/Q02 → higher/highest/lossless；回落 128k/320k AAC 或 flac 原始 WAV） | active | kw:10 / wy:9 / tx:6 / mg:3 / kg:4 |
| `kuwoStream` | 酷我高音质 | kw | 128k·320k·flac·flac24bit（实交 24bit/多声道） | active | kw:9 |
| `kugouOfficial` | 酷狗官方 | kg | 128k·320k·flac | active | kg:2 |

> **v10.13.0 实测补充（2026-12-25）**：`helloworldKw` 增 `nmsublist.kuwo.cn/mobi.s`（新版 APK 参数）备援，实测《晴天》rid=228908 128k=4,317,292B、320k=10,792,943B、flac=55,397,039B（44.1kHz/24bit），与 nmobi 规格一致；`qishuiFallback` 增 `molan.guoyue2010.cn/qishui2.php`（仅 HTTP，`key: molan`），《成都》track_id=7058504108760401921：Q08 higher AAC 5,312,151B / ~129kbps、Q06 highest AAC 10,566,916B / ~257kbps、Q02 lossless FLAC 32,087,468B（44.1kHz/16bit），URL 为 HTTPS `sf6-cdn-tos.douyinstatic.com`；三档 `actual_quality` 与请求档严格一致才交付，失败回落原链路，仍默认关闭。

> **v10.12.0 实测补充（2026-12-25）**：`nianxinMcp` 收口 wy/kw：wy 128/320/flac/flac24bit 四档整曲（5.2/13.0/32.5/112.3MB）；kw 128k 4.3MB、flac 55.4MB 整曲，kw 320k 偶发 76,766B/12s 试听（验真拦截）；原 tx/kg 因 128k 档 404 移出链与 handler（tx 320/flac、kg 320 历史实测可用，但链上缺 128k 档）；`wyOuter` 免费曲《海阔天空 (Live)》28875146 整曲、VIP 曲 45s 试听；`kugouOfficial` 免费《千与千寻 (钢琴纯音乐)》三档整曲、付费曲设计内 NOT_FOUND。
>
> **v10.7.0 实测补充（2026-12-23）**：`nianxinMcp` 扩 `kw`（kw7），`music.nxinxz.com/kw.php?id={rid}&level={standard|exhigh|lossless}&type=mp3`；晴天 `id=228908` exhigh → 10,792,943B `audio/mpeg`、lossless → 55,397,039B `audio/x-flac`（8 次中 7 次全曲，1 次 76,766B `audio/x-aac` 12s 试听）；海阔天空 `5886682` lossless 5/6 全曲 32,879,211B、稻香 `440613` 5/6 全曲 26,012,257B；`jymaster` 异常 209,499,272B 不接；数字 level 不稳定统一用词档；kw `flac24bit` 抛 `PARAM_ERROR`。
>
> **v10.1.0 实测补充（2026-12-22）**：①`luoyueTx` `api.vkeys.cn/music/tencent/song/link` quality=14 实测《晴天》192kHz/24bit FLAC（~187MB；quality=10 为 44.1kHz/24bit 55.4MB），tx `flac24bit` 链 `luoyueTx → nianxinMcp`；②`kugouOfficial` `songsearch.kugou.com/song_search_v2` + `trackercdn.kugou.com/i/v2/`（key=`MD5(大写hash+"kgcloudv2")`）免费曲可出 128k/320k/flac，付费/版权曲（如周杰伦《晴天》Privilege=10/PayType=3）明确 `NOT_FOUND`，不跨曲凑数；③`qishuiFallback` `flac` 实测《成都》track_id `7058504108760401921` → vid `v10ad6g50000c7qdg63c77u9tbrbtupg` → `data.video_list[0].main_url` 原始 WAV 57,924,324B / 328.363s（Range 206 audio/wav RIFF/WAVE），不回落 320k AAC；首次搜索 3.8–4.6s + track/vehicle 各 2500ms 超时，接近 flac 档 6s 预算。

## 2. 实测矩阵（47 组样本）

| 源 | 平台 | 128k | 320k | flac | 交付域名 |
|---|---|---|---|---|---|
| `suyinKuwo` | kw | 206 flac | 206 mpeg | 206 flac | `kw-er.kuwo.cn` |
| `suyinKuwo` | wy | 206 flac | 206 mpeg | 206 flac | `kw-er.kuwo.cn` |
| `suyinKuwo` | tx | 206 flac | 206 mpeg | 206 flac | `kw-er.kuwo.cn` |
| `suyinKuwo` | mg | 206 flac | 206 mpeg | 206 flac | `kw-er.kuwo.cn` |
| `suyinKuwo` | kg | 206 flac | 206 mpeg | 206 flac | `kw-er.kuwo.cn` |
| `wyOuter` | wy | 206 mpeg | — | — | `m801.music.126.net` |
| `kuwoOfficial` | kw | 206 mpeg | — | — | `kw-bj.kuwo.cn` |
| `suyin163` | wy | 206 mpeg | — | — | `m801.music.126.net` |
| `xinghaiBackend` | kw | 302→206 mpeg | 302→206 mpeg | 302→206 flac | `bd-er.kuwo.cn` |
| `helloworldKw` | kw | 206 mpeg | 206 mpeg | 206 flac | `car-er.kuwo.cn` |
| `changqingVip` | kw | 206 mpeg | — | — | `car-er.kuwo.cn` |
| `huibq` | kw | 503 | 503 | — | — |
| `huibq` | wy | 503 | 503 | — | — |
| `juheTx` | tx | 206 mpeg | 206 mpeg | **206 mpeg** | `ws.stream.qqmusic.qq.com` |
| `qingliangTx` | tx | 206 mpeg | 206 mpeg | — | `aqqmusic.tc.qq.com` |
| `luoyueTx` | tx | 206 mpeg | 206 mpeg | **206 flac** | `ws.stream.qqmusic.qq.com` |
| `audius` | au | 206 mpeg | 206 mpeg | — | `creatornode.audius.co` |
| `ikun` | kw | 206 mpeg | 206 mpeg | 206 flac | `car-er.kuwo.cn` |
| `ikun` | wy | 206 mpeg | 206 mpeg | **206 mpeg** | `m701.music.126.net` |
| `suyinQQ` | tx | 404 | 404 | 404 | — |
| `suyinMigu` | mg | NOT_FOUND | NOT_FOUND | NOT_FOUND | — |

可用 12 / 失效 3。所有可用档位都满足 `HTTP 206` 且 `content-type` 命中音频。

### 2.1 v9.9 四新源实测（2026-12-18，原记录见 `work/2026-12-18-source-hunt/notes/verified-findings.md`）

| 源 | 平台 | 128k | 320k | flac | flac24bit | 交付域名/说明 |
|---|---|---|---|---|---|---|
| `nianxinMcp` | wy | 5.2MB 128k | 13.0MB 320k | 32.5MB FLAC 44.1/16 | 112.3MB FLAC 96k/24bit（jymaster） | `mcp.nianxinxz.com` 302→CDN |
| `nianxinMcp` | tx | standard（偶发超时需重试） | 10.8MB 320k | 55.4MB FLAC 44.1/24bit | 同 flac（lossless 即 24bit） | 同上；`standard` 用 `standard` |
| `nianxinMcp` | kg | 5.2MB 128k | 13.0MB 320k | 32.9MB FLAC 44.1/16 | 另有 48k/24bit 曲目 53.3MB | 必须用基础 `songInfo.hash`，用档位 hash 仅 76KB 片段 |
| `nianxinMcp` | kw | 未单独测 | 10,792,943B 320k（晴天） | 55,397,039B FLAC 44.1/16（晴天） | 不接 flac24bit | v10.7.0 `music.nxinxz.com/kw.php` 旧直链；8 次中 7 次全曲，偶发 76,766B/12s 试听由验真拦截 |
| `miguOfficial` | mg | 5.2MB PQ | 13.0MB HQ | 33.0MB SQ FLAC 44.1/16 | 73.2MB ZQ24（《起风了》，《晴天 Live》四档全过） | `freetyst.nf.migu.cn`；VIP 曲无 url；PQ 响应后按档替换 URL 路径 |
| `qishuiFallback` | kw/wy/tx/mg/kg | higher ~132kbps AAC | highest ~260kbps AAC | — | — | `yy.kxwa.top` 星海 `/lx/api/` qs 通道（`X-Token` 自签），302→`stream` 200 `audio/mp4`；`zrcdy.dpdns.org` 备域 |
| `kuwoStream` | kw | 仅 128k/320k/flac 参数 400（外层 128k 请求最终可交 flac） | 同左 | atmos/atmos_plus 实为 FLAC（44.1/16 2ch 或 6ch） | master 192kHz/24bit FLAC（《晴天》186,980,254B / 5.55Mbps） | `175.27.166.236:8928`；逐档 Range 206 探测；atmos_plus 80.4MB / atmos 31.2MB |

**验证结论**：念心 MCP、咪咕官方、酷我高音质的 flac/flac24bit 均拿到 `fLaC` 魔数经 `sniffAudioBytes` 判档；汽水 qs 为 AAC（m4a/MP4 容器，ftypM4A）真全曲，故 `qishuiFallback` 最高声明 320k，且作为五平台链尾兜底，不改 App 平台枚举。

### 2.2 v9.13–v9.14 洛雪音源包实测（2026-12-20，见 `docs/SOURCE_REGISTRY.md` 摘要与 `work/2026-12-20-quark-sources/`）

| 源 | 平台 | 128k | 320k | flac | flac24bit | 交付域名/说明 |
|---|---|---|---|---|---|---|
| `xinghaiBackend` | wy | 5.2MB mp3 | 13.0MB mp3 | 32.5MB FLAC 44.1k/16 | `master` 181.7MB FLAC 192kHz/24bit | `yy.kxwa.top/lx/api/` JSON `url`；`flac24bit→master`；kw 上限仍 flac |
| `xinghaiBackend` | kg | 5.2MB mp3 | 13.3MB mp3 | 32.9MB FLAC 44.1k/16 | `hires` 33.8MB FLAC 44.1kHz/24bit | `mainHash` 传参；`flac24bit→hires`（不能传 flac24bit，会降 320k）；`master` 134.5MB 96k/24bit |
| `changqingVip` | wy | `standard` 5.2MB mp3 | `exhigh` 13.0MB mp3 | `lossless` 32.5MB FLAC 44.1k/16 | `sky` 112.3MB FLAC 96kHz/24bit | `musicapi.haitangw.net/music/wy_song_kw.php` 主 / `music.haitangw.cc` 备；`hires` 为伪 hi-res 不映射，`master` 备域返 721KB 试听不映射 |
| `cxzjaWy` | wy | `standard` 5.2MB mp3 | `exhigh` 13MB mp3 | `lossless` 32.5MB FLAC 44.1k/16 | 不映射（`hires` 同 lossless flac16） | `api.cxzja.cn/api/wymusic` JSON `data.url` 出 126 CDN；wy 链 11 |
| `bileizhenWy` | wy | `standard` 5.2MB mp3 | `exhigh` 13MB mp3 | `lossless` 32.5MB FLAC 44.1k/16 | `hires` 真 24bit（《起风了》88.2k/24bit）或回退 flac16 由验真判档 | `api.bileizhen.top/api/netease` 直出 206 音频流；wy 链 12；VIP 歌 404 |
| `nanorockyWy` | wy | `br=128` 5.2MB mp3 | `br=320` 13.0MB mp3 | `br=999000` 与 flac24bit 共用 | `br=999000` 实测 192kHz/24bit FLAC（181.8MB/213.6MB） | `metingapi.nanorocky.top/` 直出 206；wy 链 13；tx 503 不接 |

### 2.3 v10.2 网易候选补源与限流修正（2026-12-22，见 `docs/SOURCE_REGISTRY.md` 摘要）

| 源 | 平台 | 128k | 320k | flac | flac24bit | 交付域名/说明 |
|---|---|---|---|---|---|---|
| `baimusicWy` | wy | ✅ `m701.music.126.net` 直链，Range 206 | ✅ 同 host 直链，Range 206 | ✅ 同 host FLAC，Range 206 | 不接（实测 `quality=flac24bit` 三首歌均返回与 128k 相同的 mp3 直链；`quality=master` 返 FLAC 但未验样率/位深） | `http://106.55.0.102/baimusic/musicurl.php?source=wy&musicId={id}&quality={q}`；JSON `code=0` + `url`；前置校验仅接受 `music.126.net` 并拒绝 `d1.music.126.net/dmusic/`；明文 HTTP 裸 IP，仅作 wy14 链尾候选 |
| `cxzjaWy` | wy | 同 v9.14 | 同 v9.14 | 同 v9.14 | 不映射 | 2026-12-22 上游返回 `code=514`「今日该接口请求次数已达上限」，handler 429/511/514 统一归一 `RATE_LIMIT` |

**星海 KG `_types` hash 独立实测**：以《晴天》蓝心羽真实 `FileHash=f0315c…` / `HQFileHash=da236f…` / `SQFileHash=7c7bc1…` 分别请求 `yy.kxwa.top/lx/api/?source=kg&quality=128k|320k|flac|hires`，同一档四种输入均返回完全相同的 CDN 文件名（128k→`f0315c…`、320k→`da236f…`、flac→`7c7bc1…`、hires→`63b951…`）；上游按 `mainHash` 定位歌曲后自行解析档位文件，换 `_types` 专属 hash 无收益，保留主 `hash` 防片段/错档。

### 2.4 v10.3 酷我候选补源（2026-12-23，见 `docs/SOURCE_REGISTRY.md` 摘要）

| 源 | 平台 | 128k | 320k | flac | flac24bit | 交付域名/说明 |
|---|---|---|---|---|---|---|
| `yunmgeKw` | kw | ✅ `128kmp3` 4.8-5.2MB（晴天/七里香/海阔天空/稻香） | ✅ `320kmp3` 12-13MB | ✅ `2000kflac` 32.8-35.8MB 真 `fLaC`，Range 206；只取 `.flac` 结尾项 | 不接（`4000kflac/hires` 与 flac 同文件或返回 209MB 异常魔数） | `https://api.yunmge.com/api/song_kuwo?token=<公开脚本 token>&name={歌名 歌手}&n=1&num=10`；返回 `data.song_id` 必须等于请求 rid，并校验歌名/歌手/时长 ±5s；1 req/s 限流 code 511/517/429/508/514 → `RATE_LIMIT`，503/530 → `SERVER_ERROR`；kw 链 11 链尾候选 |

**旧判否更正**：2026-10-29 曾在文档中记录 `yunmge` 判否（旧域名/实体定位误判）；2026-12-23 对 `https://api.yunmge.com/api/song_kuwo` 实测 128k/320k/flac 均为真全曲，按新实证接入，历史原文保留在归档不篡改。

**验证结论**：v10.3.1 起 `changqingVip` 的 wy 主备 `wy_song_kw.php` 实测均 404，已收口为 kw-only（上表 wy 行为历史存档，不再声明可用）；`xinghaiBackend` 429 归一 `RATE_LIMIT`，wy/kg 经 `mainHash`/`songmid` 与真实歌曲身份对齐。

### 2.5 v10.3.1 上游治理与巡检口径（2026-12-23）

| 项 | 实测/修复结论 |
|---|---|
| `changqingVip` | wy 主备 `musicapi.haitangw.net/music/wy_song_kw.php`、`music.haitangw.cc/...` 带参均 404 → 删 wy 平台/链位/档位，只留 kw（`maxQuality=flac`，`0.00` 无虚报） |
| `helloworldKw` | `musicserver.haitangw.cc/v1/music/resolve-url` 返 `APP_UPGRADE_REQUIRED` 已停服 → 删除备用；主通道 `nmobi.kuwo.cn` 升 HTTPS；`faultDomain=helloworld` |
| `kuwoOfficial` / 全局 Kuwo | `search.kuwo.cn/r.s`、`antiserver.kuwo.cn/anti.s`、`nmobi.kuwo.cn/mobi.s` 与 provider endpoints 全改 https；`wyOuterGetUrl` 返回前 `upgradeToHttps` |
| `qingliangTx` | 主域 `music.lzmhhh.com` 401 `NEED_PASS` 后进程内冷却 10min，直接走 `api.xunhuisi.store` 备用；到期再探主域 |
| `qishuiFallback` | 搜索结果无同名歌手时 `noRetryHost` 直接终止 host 循环，不再重复请求 `zrcdy` 备域；`zrcdy` 已补登记端点表 |
| `yunmgeKw` | 上游 `511/517/429/508/514` → `RATE_LIMIT`，`503/530` → `SERVER_ERROR`；共享 token 1 req/s 仍为已知风险（见 KNOWN_ISSUES） |
| 巡检口径 | `source-audit` 用 `inspectPlayable` 校验 3xx≤5 跳 + 200/206 + 音频 content-type/魔数，避免 `400/403/TIMEOUT` 假绿；`chain-sample`/健康日报同步失败口径 |



R80 实测（2026-11-23）：`audius` 两档（128k/320k）交付同一 `/stream` 链，跟随 302 → `creatornode.audius.co`，`Range: bytes=0-4095` → `206 audio/mpeg` 4096 字节 `ID3`；原文件多为 320k mp3，低档拿到原文件不低于声明。`is_streamable=false` 的曲（如 qRgvP）`/stream` 直接 404，handler 已按此拒收。中文歌能搜到但多为翻唱/不可流式。

R79 复核（2026-11-23）：`luoyueTx` 三档均 `Range: bytes=0-4095` → `206`，128k 4.31MB / 320k 10.79MB / flac 55.39MB（`fLaC` 命中），落 QQ 官方 CDN（M500/M800/F000 前缀）；同站 `/v2/music/tencent/geturl` 只给 960,887 字节试听片段，故只接 v3 `song/link`。mg 侧：`suyinMigu` 两首仍 `code 502`，`xinghaiBackend` mg 分支对任意 mid 恒定返回同一首（`name=晴天`/`name=演员` URL 完全相同、3.9MB `ID3v2.3`）→ **mg 仍无可用源**。

## 3. 音质真实性：两处虚标

| 源 | 平台 | 档位 | 实际内容 | 判定 |
|---|---|---|---|---|
| `juheTx` | tx | flac | `audio/mpeg` | flac 档交付 mp3 |
| `ikun` | wy | flac | `audio/mpeg` | flac 档交付 mp3 |

其余 flac 档（`suyinKuwo` 五平台 + `xinghaiBackend` + `helloworldKw` + `ikun` kw）实测均为 `audio/x-flac`。**v9.9（2026-12-18）**：新增 `parseFlacStreamInfo` 解析 FLAC STREAMINFO 的位深/采样率/声道/时长，`sniffAudioBytes` 回填 `bitsPerSample`，`qualityFromDelivery` 对 flac 先按位深判档（≥24 → `flac24bit`，否则 `flac`），不再用 2500kbps 阈值误判 44.1/48k 24bit（约 1.5~1.8Mbps）或 6ch 16bit（约 2.39Mbps）。

`ikun` 的分档能力是不对称的：kw 通道给 flac，wy 通道最高只到 mp3。而 `qualitys` 字段是源级别的，无法表达这种差异。

## 4. 三种取链模型

### 4.1 按 id 直取（14 个源）

把平台 id 直接投给上游，能否出链取决于该 id 在对方库里是否有效。
`wyOuter` / `kuwoOfficial` / `suyin163` / `xinghaiBackend` / `helloworldKw` / `changqingVip` / `huibq` / `juheTx` / `qingliangTx` / `ikun` / `suyinQQ` / `suyinMigu` / `nianxinMcp` / `kuwoStream`。另有 `miguOfficial` 按 contentId/copyrightId 直取 listen 接口（缺 copyrightId 时按歌名搜索补齐，属搜索+直取混合）。

### 4.2 按歌名搜索（`suyinKuwo`；`qishuiFallback` 按歌名+歌手过滤）

`suyinKuwoGetUrl(songInfo, quality)` **没有 platform 参数**，缓存键 `buildCacheKey("kw", ...)` 里平台固定写死（源码搜索匹配委托给 `qishuiFallback`）。实测同一时刻三个不同 id 拿到的是同一条 URL：

```
kw  id=228908          → kw-er.kuwo.cn/015a8218…/6b013925/…F0000
wy  id=2652820720      → kw-er.kuwo.cn/015a8218…/6b013925/…F0000
tx  id=004Z8Ihr0JIu5s  → kw-er.kuwo.cn/015a8218…/6b013925/…F0000
mg  id=228908          → kw-er.kuwo.cn/015a8218…/6b013925/…F0000
kg  id=228908          → kw-er.kuwo.cn/015a8218…/6b013925/…F0000
```

说明：它声明的“支持 5 平台”语义是**可作任意平台的兜底**，不是“给出该平台的文件”。它靠 `buildSearchKeywords` 搜出来的第一条命中，**不保证是用户点的那一版**（同名翻唱/live/不同编曲都可能命中）。

v9.9 起它在链里的位置是 `kw:1`、`tx:1`，`mg:2` / `kg:2`（原生新源占第一顺位），`wy:6`。

`qishuiFallback` 用 `qs.php?action=search` 搜索后按归一化歌名包含 + 歌手匹配 + 时长 ≤30s 优选（防同名翻唱），再请求 `/lx/api/?source=qs&quality=higher|highest`；它是五平台链尾（kw:10/wy:9/tx:6/mg:3/kg:3）的最后兜底，不保证原生平台文件，但音频为完整 AAC。

### 4.3 平台代理

`xinghaiBackend` 302 一次后落到 `bd-er.kuwo.cn`，即酷我 CDN 的转发代理，不是独立曲库。

## 5. 播放适配要求

1. **必须跟随 302**。`xinghaiBackend` 三档全部先返回 302，跟随一次才拿到 206。App 侧 `isAudioPlayable` 的 `follow_max: 5` 已满足；任何不跟随重定向的客户端会把 302 判成不可播。
2. **必须发 `Range: bytes=0-1023`**。所有 206 都依赖 Range；不带 Range 时服务端可能返回 200 全量，验真逻辑会落到另一个分支。
3. **音质按平台分别声明**。`ikun` 的 kw/wy 能力不同，源级 `qualitys` 表达不了。
4. **`suyinKuwo` 只可作兜底，且应走 `strict`（带歌手校验）**。非 strict 分支只校验歌名+时长，会放大同名错配。
5. **24bit 判档看位深**：FLAC 44.1/48k 24bit 码率部分低于 2500kbps，必须由 `parseFlacStreamInfo` 的 `bitsPerSample` 判定，避免把 Hi-Res 降标成普通 flac 或把 6ch 16bit 虚标成 24bit。
6. **`kuwoStream` 直连 HTTP IP**：`175.27.166.236:8928` 不走 hosts 放行清单；App `network_security_config.xml` 已允许明文。
7. **`qishuiFallback` 强制携带 X-Token/X-Client**：缺任一 header 会被星海后端拒绝；搜索必须过滤同名翻唱。

## 6. 失败源现状

- **`huibq`**：HTTP 503，根路径同样 503、0.8s 即返回。`provider()` 的 note 已记录“2026-11-16 起服务被 owner 主动暂停”。当前占 `kw:8` / `wy:8` 末位。
- **`suyinQQ`**：三档全 404，`reviewAt` 为 2026-11-23。**R78（2026-11-23 复核）**：`404 code -13001「接口不存在或已下线」`——路由已移除，不再是借权的 403。
- **`suyinMigu`**：三档全 `NOT_FOUND: 溯音咪咕失败`，`reviewAt` 为 2026-11-23。**R78 复核：`200 code=1` 能出直链（911ms）**，是 mg 平台当前唯一可用候选。
- **`suyin163`**：2026-12-17 实测 30s/VIP + CDN 403，默认暂停；`/api/163_Music` 复核记录 404 -13001。
- **`suyinKuwo`**：2026-12-17 已恢复动态 `data.types` 选档；v9.9 起 mg/kg 首源让位 `miguOfficial`/`nianxinMcp`，五平台仍可作兜底。
- **mg/kg 缺口解除（2026-12-18）**：`miguOfficial`（mg 首源）与 `nianxinMcp`（kg 首源、wy/tx 增援）+ `qishuiFallback` 链尾兜底接入；`KNOWN_COVERAGE_GAPS` 移除 mg/kg，仅剩 tx medium。

## 7. 探测用例与源真实能力不一致

`suyin163` 的探测 id 池为 `PROBE_163_IDS = ["2652820720", "347230"]`（`lx-source.js:5077`），而 `buildProbeConfig()` 里为该源声明的曲目是 `name: "晴天", singer: "周杰伦"`（`:4594`）。实测这两个 id 在 `https://oiapi.net/api/Music_163` 返回：

| id | 实际歌曲 |
|---|---|
| `2652820720` | 晴天(深情版) / Lucky小爱 |
| `347230` | 海阔天空 / Beyond |

接口本身 `code=0` 且有 url，但歌曲与探测声明不符，一致性校验过不去即归 `NOT_FOUND`。

## 8. 复现方法

单档全源（128k，仓库自带）：

```bash
cd <音源仓> && node scripts/source-audit.js --quick --json
```

多档矩阵（临时脚本，mock `lx` 宿主后调 handler，对返回 URL 发 Range 请求）：

```bash
cat > _matrix.js <<'JS'
const path=require('path'),http=require('http'),https=require('https');
const SRC=path.resolve(__dirname,'lx-source.js');
function realRequest(url,opts,cb){const v=(u,d)=>{const lib=String(u).startsWith('https')?https:http;
 const req=lib.request(u,{method:(opts&&opts.method)||'GET',headers:(opts&&opts.headers)||{},timeout:8000},res=>{
  if(res.statusCode>=300&&res.statusCode<400&&res.headers.location&&d<5){res.resume();return v(new URL(res.headers.location,u).toString(),d+1)}
  const ch=[];res.on('data',c=>ch.push(c));res.on('end',()=>cb(null,{statusCode:res.statusCode,headers:res.headers,body:Buffer.concat(ch).toString('utf-8'),url:u}))});
 req.on('timeout',()=>{req.destroy();cb(new Error('timeout'),null)});req.on('error',e=>cb(e,null));if(opts&&opts.body)req.write(opts.body);req.end()};
 try{v(String(url),0)}catch(e){cb(e,null)}}
globalThis.lx={EVENT_NAMES:{inited:'inited',request:'request',updateAlert:'updateAlert'},version:'2.6.0',env:'mobile',
 utils:{buffer:{from:(d,e)=>Buffer.from(d,e),bufToString:(b,e)=>b.toString(e)}},request:realRequest,
 on(n,h){if(n==='request')globalThis.__h=h},send(){}};
const L=console.log; console.log=()=>{}; const mod=require(SRC); console.log=L;
const {songOf,idOf}=require('./scripts/lib/probe-songs.js');
(async()=>{ for(const [id,h] of Object.entries(mod.SOURCE_HANDLERS)){
  for(const plat of (h.platforms||[])) for(const q of (h.qualitys||[])){
    try{ const u=await h.fn(plat,idOf(plat),q,songOf(plat),null);
      console.log(id,plat,q,'->',String(u).slice(0,90)); }catch(e){ console.log(id,plat,q,'X',String(e.message).slice(0,50)); }
  } } process.exit(0); })();
JS
node _matrix.js; rm -f _matrix.js
```

## 9. 据此得出的待修项

| 级别 | 项 | 依据 |
|---|---|---|
| P0 | `suyinKuwo` 在 kw/tx/mg/kg 排首位，但按歌名搜索、不认 id | §4.2 |
| P0 | `juheTx`(tx) 与 `ikun`(wy) 的 flac 档交付 mp3 | §3 |
| P1 | `PROBE_163_IDS` 与探测声明曲目不符 | §7 |
| P1 | `chain-sample.js` 丢弃 `msg`，`NOT_FOUND` 无法归因 | `scripts/chain-sample.js` 只保留 code |
| P1 | `health-daily` 的 `deviceDigest` 不区分 App 版本 | 跨 b147~b185 数据混算 |
| P2 | `huibq` 已 503 五天，`suyinQQ`/`suyinMigu` 复核期已到 | §6 |

`xinghaiBackend` 不在待修列表内：证书正常（Let's Encrypt，`Verify return code: 0`），三档实测全部可出链。

### 9.1 修复进度

**阶段 1（2026-11-21，已完成，只动 `scripts/**`）**

| 项 | 状态 | 验证 |
|---|---|---|
| 多平台源逐平台测（原只测 `platforms[0]`） | 已修 | `--quick` 由 11 → 15 行，`suyinKuwo` 五平台各一行 |
| payload 按 `maxQuality` 逐档抽测 | 已修 | `probe --reps=1` 抓到 `api.music.lerd.dpdns.org` 的 `flac 档实返 audio/mpeg` |
| 可播判定纳入 content-type | 已修 | 新增 `QUALITY_MISMATCH` 态，`README_HEALTH` 显示「flac 档实返 audio/mpeg」 |
| `chain-sample` 保留上游 `msg` | 已修 | 产出记录含 `msg` 字段 |
| `kwplay` 直链判定误伤（整串匹配） | 已修 | `helloworldKw`/`changqingVip`/`ikun` 由 `playable=skipped` 转 206 |

**阶段 2（2026-11-21，已完成，动 App 仓 + telemetry 仓 + 云端聚合）**

先说一个被推翻的判断：`recent_events` 里出现的「跨窗口重复」不是 App 的过滤 bug。每份摘要都是「最近 24h」的滑动窗口，两份相隔 N 小时就有 24−N 小时重叠；11-20 的 b171（01:25）与 b185（09:17）重叠 16 小时，于是有 8 条同时间戳事件同时出现在两份里。App 侧 `buildDigest` 的去重本来就正常，重复发生在**云端把两份直接相加**这一步。

| 项 | 改在哪 | 状态 | 验证 |
|---|---|---|---|
| `DigestEvent` 补 `quality` 声明 | App `healthDigest.ts` | 已改 | 采集端本来就有 `quality`（`healthLog.ts:185`），只是接口没声明、聚合时被丢掉 |
| `probe`/`play` 各加 `by_quality` | App + 云端 + schema + ingest | 已改 | 契约 A10：同源 128k 通、flac 挂能分开；不影响 `total` |
| 顶层加 `source.version` | App + 云端 + schema + ingest | 已改 | 取 `active_source_version`（与设置页导出证据同一个键）；契约 A11 验证缺省时不伪造 |
| `recent_events` 每条加 `q` | App + schema + ingest | 已改 | 契约 A12：同毫秒同源不同档**不合并**，同档重复仍去重 |
| 播放侧源维度从未汇总 | 云端 `health-daily.js` | 已修 | 新增 `play.bySource`，此前只汇总 `probe.by_source` |
| 旧包字段缺失兜底 | 云端 `health-daily.js` | 已改 | `by_quality` 缺省只跳过、不补零，避免把「无音质信息」算成失败 |
| 窗口重叠重复计数 | 云端 `pull-device-digests.js` | 已改 | 同设备同日多份按 `generated_at` 只留最后一份；摘要无事件级明细，无法精确去重，这是可接受近似 |

**改 schema 时踩到的硬约束**：telemetry 侧不是「加了字段自然生效」——`digest.schema.json` 的顶层、`probe`/`play`、`recent_events` items 三处都是 `additionalProperties: false`，且 `ingest-digest.js` 有 4 处独立白名单（顶层、`validateCount`、`recent_events` 条目、`source` 子结构）。**只改 App 不改 telemetry，新包的摘要会被原样拒收**，而且拒收理由是「含未知字段」，从 Issue 回执上看不出是版本不兼容。

验证数字：App 摘要契约 **9 → 12 条**（12/0）；14 个健康相关脚本全绿（含跨仓往返 4/0，需 `LX_SOURCE_ROOT` 强制跑）；`tsc --noEmit` rc=0；telemetry `node --test` **9/9**（旧格式仍通过）；新格式、旧格式、坏样本（多余键/超长 `q`）、超限（`total=5000`）四种样本分别验证为「通过/通过/拒收/拒收」。

**阶段 3（2026-11-21，已完成，动产物并升到 v9.1.4）**

| 项 | 状态 | 验证 |
|---|---|---|
| `ikun` 按平台拆音质上限（kw=flac / wy=320k） | 已修 | `source-audit` 中 `ikun` wy 返 `206 audio/mpeg`，与新声明一致 |
| `juheTx` 能力声明 flac → 320k | 已修 | 同源 flac 档实测 `audio/mpeg`；声明下调后 `tx/flac` 链只剩 `suyinKuwo` |
| wy 探测曲目《晴天》→《海阔天空》 | 已修 | `probe` 期望值显示 326s；实测 `Music_163?id=2652820720` 是翻唱版「晴天(深情版)/Lucky小爱」 |
| `PROBE_163_IDS` 收敛单 id + `buildProbeConfig` 同步 | 已修 | 契约 16/0；`expectSecOf('wy')=326` |

**一个必须先认清的事实**：`lx-source.js` 是 `src/00-header.js` + esbuild 的构建产物，直接改产物会在下次 `build-source.js` 时被覆盖。三处改动全部落在 `src/providers/*.js` 与 `src/core/*.js`，重建后才生效（366,678 bytes）。

**`juheTx` 那条要纠正之前的说法**：不是「交付验真不看 content-type」，而是**验到了却没改声明**。`wrapExecute` 的 `verifyDelivery`/`admit` 一直在跑，flac 档收到 mp3 会写 `deliveryQualityMap`、打「实交付音质与请求档不符」日志、并 `noteQualityDowngrade`，App 侧 `qualityFromDelivery` 也会显示真实档位。真正的问题是 `maxQuality` 写着 flac，于是它被排进 flac 候选却永远给不了——把能力声明下调才是对的，加校验只是重复已有能力。

**wy 探测曲目**：`probe-songs.js` 原设计写「五平台统一用《晴天》271 秒版本」，这个前提在 wy 上从来就不成立——网易云没有周杰伦版权，原 `2652820720` 是翻唱版。现改为《海阔天空》/ Beyond（326 秒），并新增 `expectSecOf(platform)`，因为五平台已不再同名同曲。

**阶段 4（未开始）**：`huibq` / `suyinQQ` / `suyinMigu` 退役与复核。

---

> 本文件为实测快照，源侧接口随时可能变化。复测请按 §8 重跑后更新本文件，不要凭本文件断言当前可用性。
