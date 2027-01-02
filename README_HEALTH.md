# 端点健康表（自动巡检）

> 由 `scripts/probe.js` 自动生成 · 更新于 2027-01-02T01:08:00.781Z · 判定规则：2xx/3xx 或 Range 206 为可用（4xx/5xx/超时/域名不可解析为失败）
>
> ⚠️ **口径（v9.1.4 起）**：`状态` = **端点级最终结论**（HTTP 可达 **且** 取链校验通过）。v9.1.4 前 payload 失败只落在历史 `payload` 字段、`状态` 仍显示可用，导致本表与健康日报结论相反（实测 suyin163：本表 `PAYLOAD_NO_URL` 失败、同日日报写 94.3% 正常）。`探测成功率` 按**探测次数**统计，与 `docs/health-daily/` 日报同源同算；`可用天` 是天级辅助视图。`param` 类（真实调用必须带参）一律不计入可用；**仅试听**（表里 `🟡 可用（仅试听 …）`）计入可用——片段由音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT`）拦截并换源，用户听不到，这里只记录能力边界。

共提取 37 个端点（其中 29 个 param 类不参与可用判定），可用 6/8 个；近 7 日探测成功率基于 `docs/probe-history.jsonl` 历史（2027-01-02 追加）。

### 平台健康汇总

- 🟢 **网易云 wy**：1/1 端点可用
- 🟡 **酷我 kw**：2/4 端点可用
- **QQ tx**：无独立源，走 kw 兜底
- 🟢 **酷狗 kg**：2/2 端点可用
- 🟢 **咪咕 mg**：1/1 端点可用
- 🟢 **Audius au**：1/1 端点可用

| 端点 | 状态 | HTTP | 耗时(ms) | 近7日探测成功率 | 可用天 | 说明 |
|---|---|---|---|---|---|---|
| `https://oiapi.net/api/Kuwo` | ✅ 可用 | 200 | 1141 | 57.1% (12/21 次) | 4/7 天 | OK |
| `https://music.lzmhhh.com/api/music/url` | ⚪ 不适用（需带参） | 403 | 273 | — | — | HTTP 403 |
| `https://api.xunhuisi.store/API/QQMusic/Song.php` | ⚪ 不适用（需带参） | 206 | 2581 | — | — | OK |
| `https://api.vkeys.cn/music/tencent/song/link` | ⚪ 不适用（需带参） | - | 4006 | — | — | TIMEOUT |
| `https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource` | ✅ 可用 | 206 | 457 | 100% (21/21 次) | 7/7 天 | OK |
| `https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource` | ✅ 可用 | 302 | 15 | 100% (21/21 次) | 7/7 天 | OK |
| `https://yy.kxwa.top/lx/api/` | ✅ 可用 | 200 | 867 | 76.2% (16/21 次) | 6/7 天 | OK |
| `https://yy.kxwa.top/lx/api/qs.php` | ⚪ 不适用（需带参） | 400 | 215 | — | — | HTTP 400 |
| `https://zrcdy.dpdns.org/lx/api/qs.php` | ⚪ 不适用（需带参） | 400 | 213 | — | — | HTTP 400 |
| `http://molan.guoyue2010.cn/qishui2.php` | ⚪ 不适用（需带参） | 401 | 206 | — | — | HTTP 401 |
| `https://beta-luna.douyin.com/luna/h5/track_v2` | ⚪ 不适用（需带参） | 200 | 1071 | — | — | OK |
| `https://api-vehicle.volcengine.com/v1/video/url` | ⚪ 不适用（需带参） | 200 | 1235 | — | — | OK |
| `https://songsearch.kugou.com/song_search_v2` | ⚪ 不适用（需带参） | 200 | 1975 | — | — | OK |
| `https://trackercdn.kugou.com/i/v2/` | ⚪ 不适用（需带参） | 200 | 1967 | — | — | OK |
| `https://mcp.nianxinxz.com/share/ceshi/kg.php?id={id}&level={level}&typ…` | ⚪ 不适用（需带参） | - | 4402 | — | — | TIMEOUT |
| `https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3` | ⚪ 不适用（需带参） | 200 | 2551 | — | — | OK |
| `https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do` | ⚪ 不适用（需带参） | 200 | 1158 | — | — | OK |
| `https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0` | ⚪ 不适用（需带参） | 200 | 832 | — | — | OK |
| `https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4` | ⚪ 不适用（需带参） | 200 | 237 | — | — | OK |
| `http://175.27.166.236:8928/kwstream` | ⚪ 不适用（需带参） | 400 | 245 | — | — | HTTP 400 |
| `https://antiserver.kuwo.cn/anti.s` | ❌ 失败 | - | 531 | 71.4% (15/21 次) | 5/7 天 | ETIMEDOUT |
| `https://nmobi.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | - | 503 | — | — | ETIMEDOUT |
| `https://nmsublist.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | - | 503 | — | — | ETIMEDOUT |
| `https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={lev…` | ⚪ 不适用（需带参） | 200 | 1054 | — | — | OK |
| `https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&l…` | ⚪ 不适用（需带参） | 200 | 2384 | — | — | OK |
| `https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level…` | ⚪ 不适用（需带参） | 200 | 1608 | — | — | OK |
| `https://music.163.com/song/media/outer/url?id={id}.mp3` | ⚪ 不适用（需带参） | 302 | 1464 | — | — | OK |
| `https://api.cxzja.cn/api/wymusic` | ⚪ 不适用（需带参） | 200 | 882 | — | — | OK |
| `https://api.bileizhen.top/api/netease` | ⚪ 不适用（需带参） | 400 | 250 | — | — | HTTP 400 |
| `https://metingapi.nanorocky.top/` | ⚪ 不适用（需带参） | 403 | 49 | — | — | HTTP 403 |
| `http://106.55.0.102/baimusic/musicurl.php` | ⚪ 不适用（需带参） | 200 | 476 | — | — | OK |
| `https://api.yunmge.com/api/song_kuwo` | ⚪ 不适用（需带参） | 200 | 1260 | — | — | OK |
| `https://music.163.com/api/song/lyric` | ✅ 可用 | 200 | 1033 | 100% (21/21 次) | 7/7 天 | OK |
| `https://music.163.com/api/song/detail` | ✅ 可用 | 200 | 1027 | 100% (21/21 次) | 7/7 天 | OK |
| `https://search.kuwo.cn/r.s` | ❌ 失败 | - | 502 | 71.4% (15/21 次) | 5/7 天 | ETIMEDOUT |
| `https://c.y.qq.com/soso/fcgi-bin/client_search_cp` | ⚪ 不适用（需带参） | 500 | 215 | — | — | HTTP 500 |
| `https://music.163.com/api/search/get/web` | ⚪ 不适用（需带参） | 200 | 259 | — | — | OK |
