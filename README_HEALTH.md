# 端点健康表（自动巡检）

> 由 `scripts/probe.js` 自动生成 · 更新于 2026-12-22T02:00:28.652Z · 判定规则：2xx/3xx 或 Range 206 为可用（4xx/5xx/超时/域名不可解析为失败）
>
> ⚠️ **口径（v9.1.4 起）**：`状态` = **端点级最终结论**（HTTP 可达 **且** 取链校验通过）。v9.1.4 前 payload 失败只落在历史 `payload` 字段、`状态` 仍显示可用，导致本表与健康日报结论相反（实测 suyin163：本表 `PAYLOAD_NO_URL` 失败、同日日报写 94.3% 正常）。`探测成功率` 按**探测次数**统计，与 `docs/health-daily/` 日报同源同算；`可用天` 是天级辅助视图。`param` 类（真实调用必须带参）一律不计入可用；**仅试听**（表里 `🟡 可用（仅试听 …）`）计入可用——片段由音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT`）拦截并换源，用户听不到，这里只记录能力边界。

共提取 37 个端点（其中 23 个 param 类不参与可用判定），可用 12/14 个；近 7 日探测成功率基于 `docs/probe-history.jsonl` 历史（2026-12-22 追加）。

### 平台健康汇总

- 🟢 **网易云 wy**：2/2 端点可用
- 🟢 **酷我 kw**：4/4 端点可用
- 🔴 **QQ tx**：0/1 端点可用
- 🟢 **酷狗 kg**：2/2 端点可用
- 🟢 **咪咕 mg**：1/1 端点可用
- 🟢 **Audius au**：1/1 端点可用

| 端点 | 状态 | HTTP | 耗时(ms) | 近7日探测成功率 | 可用天 | 说明 |
|---|---|---|---|---|---|---|
| `https://oiapi.net/api/QQ_Music` | ❌ 失败 | 404 | 263 | 0% (0/33 次) | 0/7 天 | HTTP 404 |
| `https://oiapi.net/api/Music_163` | ✅ 可用 | 200 | 1060 | 90.9% (30/33 次) | 6/7 天 | OK |
| `https://oiapi.net/api/Kuwo` | ✅ 可用 | 200 | 1231 | 72.7% (24/33 次) | 7/7 天 | OK |
| `https://api.xcvts.cn/api/music/migu` | ✅ 可用 | 200 | 2015 | 100% (33/33 次) | 7/7 天 | OK |
| `https://lxmusicapi.onrender.com` | ❌ 失败 | - | 4034 | 0% (0/33 次) | 0/7 天 | TIMEOUT |
| `https://api.music.lerd.dpdns.org` | ✅ 可用 | 200 | 224 | 45.5% (15/33 次) | 4/7 天 | OK |
| `https://music.lzmhhh.com/api/music/url` | ⚪ 不适用（需带参） | - | 4118 | — | — | TIMEOUT |
| `https://api.xunhuisi.store/API/QQMusic/Song.php` | ⚪ 不适用（需带参） | 200 | 1739 | — | — | OK |
| `https://api.vkeys.cn/music/tencent/song/link` | ⚪ 不适用（需带参） | 200 | 1260 | — | — | OK |
| `https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource` | ✅ 可用 | 206 | 154 | 100% (33/33 次) | 7/7 天 | OK |
| `https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource` | ✅ 可用 | 302 | 352 | 100% (33/33 次) | 7/7 天 | OK |
| `https://yy.kxwa.top/lx/api/` | ✅ 可用 | 200 | 875 | 100% (33/33 次) | 7/7 天 | OK |
| `https://yy.kxwa.top/lx/api/qs.php` | ⚪ 不适用（需带参） | 400 | 201 | — | — | HTTP 400 |
| `https://beta-luna.douyin.com/luna/h5/track_v2` | ⚪ 不适用（需带参） | 200 | 1138 | — | — | OK |
| `https://api-vehicle.volcengine.com/v1/video/url` | ⚪ 不适用（需带参） | 200 | 1465 | — | — | OK |
| `https://songsearch.kugou.com/song_search_v2` | ⚪ 不适用（需带参） | 200 | 1644 | — | — | OK |
| `https://trackercdn.kugou.com/i/v2/` | ⚪ 不适用（需带参） | 200 | 1816 | — | — | OK |
| `https://mcp.nianxinxz.com/share/ceshi/kg.php?id={id}&level={level}&typ…` | ⚪ 不适用（需带参） | 520 | 2944 | — | — | HTTP 520 |
| `https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do` | ⚪ 不适用（需带参） | 200 | 1228 | — | — | OK |
| `https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0` | ⚪ 不适用（需带参） | 200 | 1010 | — | — | OK |
| `http://175.27.166.236:8928/kwstream` | ⚪ 不适用（需带参） | 400 | 243 | — | — | HTTP 400 |
| `http://antiserver.kuwo.cn/anti.s` | ✅ 可用 | 206 | 475 | 63.6% (21/33 次) | 4/7 天 | OK |
| `https://c.wwwweb.top` | ✅ 可用 | 200 | 848 | 63.6% (21/33 次) | 7/7 天 | OK |
| `http://nmobi.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | 404 | 240 | — | — | HTTP 404 |
| `https://musicserver.haitangw.cc/v1/music/resolve-url` | ⚪ 不适用（需带参） | 404 | 1090 | — | — | HTTP 404 |
| `https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={lev…` | ⚪ 不适用（需带参） | 200 | 1134 | — | — | OK |
| `https://musicapi.haitangw.net/music/wy_song_kw.php?type=json&id={id}&l…` | ⚪ 不适用（需带参） | 404 | 245 | — | — | HTTP 404 |
| `https://music.haitangw.cc/music/wy_song_kw.php?type=json&id={id}&level…` | ⚪ 不适用（需带参） | 404 | 735 | — | — | HTTP 404 |
| `https://music.163.com/song/media/outer/url?id={id}.mp3` | ⚪ 不适用（需带参） | 302 | 979 | — | — | OK |
| `https://api.cxzja.cn/api/wymusic` | ⚪ 不适用（需带参） | 200 | 1091 | — | — | OK |
| `https://api.bileizhen.top/api/netease` | ⚪ 不适用（需带参） | 400 | 236 | — | — | HTTP 400 |
| `https://metingapi.nanorocky.top/` | ⚪ 不适用（需带参） | 403 | 72 | — | — | HTTP 403 |
| `https://music.163.com/api/song/lyric` | ✅ 可用 | 200 | 229 | 100% (33/33 次) | 7/7 天 | OK |
| `https://music.163.com/api/song/detail` | ✅ 可用 | 200 | 1076 | 100% (33/33 次) | 7/7 天 | OK |
| `http://search.kuwo.cn/r.s` | ✅ 可用 | 206 | 504 | 69.7% (23/33 次) | 5/7 天 | OK |
| `https://c.y.qq.com/soso/fcgi-bin/client_search_cp` | ⚪ 不适用（需带参） | 200 | 3469 | — | — | OK |
| `https://music.163.com/api/search/get/web` | ⚪ 不适用（需带参） | 200 | 230 | — | — | OK |
