# 端点健康表（自动巡检）

> 由 `scripts/probe.js` 自动生成 · 更新于 2026-12-19T22:51:37.185Z · 判定规则：2xx/3xx 或 Range 206 为可用（4xx/5xx/超时/域名不可解析为失败）
>
> ⚠️ **口径（v9.1.4 起）**：`状态` = **端点级最终结论**（HTTP 可达 **且** 取链校验通过）。v9.1.4 前 payload 失败只落在历史 `payload` 字段、`状态` 仍显示可用，导致本表与健康日报结论相反（实测 suyin163：本表 `PAYLOAD_NO_URL` 失败、同日日报写 94.3% 正常）。`探测成功率` 按**探测次数**统计，与 `docs/health-daily/` 日报同源同算；`可用天` 是天级辅助视图。`param` 类（真实调用必须带参）一律不计入可用；**仅试听**（表里 `🟡 可用（仅试听 …）`）计入可用——片段由音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT`）拦截并换源，用户听不到，这里只记录能力边界。

共提取 28 个端点（其中 14 个 param 类不参与可用判定），可用 10/14 个；近 7 日探测成功率基于 `docs/probe-history.jsonl` 历史（2026-12-20 追加）。

### 平台健康汇总

- 🟢 **网易云 wy**：3/3 端点可用
- 🟡 **酷我 kw**：3/4 端点可用
- **QQ tx**：无独立源，走 kw 兜底
- **酷狗 kg**：无独立源，走 kw 兜底
- 🟢 **咪咕 mg**：1/1 端点可用
- 🟢 **Audius au**：1/1 端点可用

| 端点 | 状态 | HTTP | 耗时(ms) | 近7日探测成功率 | 可用天 | 说明 |
|---|---|---|---|---|---|---|
| `https://oiapi.net/api/QQ_Music` | ❌ 失败 | 404 | 258 | 0% (0/21 次) | 0/7 天 | HTTP 404 |
| `https://oiapi.net/api/Music_163` | ✅ 可用 | 200 | 975 | 57.1% (12/21 次) | 4/7 天 | OK |
| `https://oiapi.net/api/Kuwo` | ❌ 失败 | 200 | 1196 | 85.7% (18/21 次) | 6/7 天 | PAYLOAD_LINK_EXPIRED |
| `https://api.xcvts.cn/api/music/migu` | ✅ 可用 | 200 | 1452 | 100% (21/21 次) | 7/7 天 | OK |
| `https://lxmusicapi.onrender.com` | ❌ 失败 | - | 4023 | 0% (0/21 次) | 0/7 天 | TIMEOUT |
| `https://api.music.lerd.dpdns.org` | ❌ 失败 | 429 | 28 | 14.3% (3/21 次) | 1/7 天 | HTTP 429 |
| `https://music.lzmhhh.com/api/music/url` | ⚪ 不适用（需带参） | - | 4075 | — | — | TIMEOUT |
| `https://api.xunhuisi.store/API/QQMusic/Song.php` | ⚪ 不适用（需带参） | 200 | 1622 | — | — | OK |
| `https://api.vkeys.cn/music/tencent/song/link` | ⚪ 不适用（需带参） | 200 | 915 | — | — | OK |
| `https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource` | ✅ 可用 | 206 | 200 | 100% (21/21 次) | 7/7 天 | OK |
| `https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource` | ✅ 可用 | 302 | 320 | 100% (21/21 次) | 7/7 天 | OK |
| `https://yy.kxwa.top/lx/api/` | ✅ 可用 | 200 | 865 | 100% (21/21 次) | 7/7 天 | OK |
| `https://yy.kxwa.top/lx/api/qs.php` | ⚪ 不适用（需带参） | 400 | 191 | — | — | HTTP 400 |
| `https://mcp.nianxinxz.com/share/ceshi/kg.php?id={id}&level={level}&typ…` | ⚪ 不适用（需带参） | - | 4000 | — | — | TIMEOUT |
| `https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do` | ⚪ 不适用（需带参） | 200 | 959 | — | — | OK |
| `https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0` | ⚪ 不适用（需带参） | 200 | 1148 | — | — | OK |
| `http://175.27.166.236:8928/kwstream` | ⚪ 不适用（需带参） | 400 | 237 | — | — | HTTP 400 |
| `http://antiserver.kuwo.cn/anti.s` | ✅ 可用 | 206 | 797 | 42.9% (9/21 次) | 3/7 天 | OK |
| `https://c.wwwweb.top` | ✅ 可用 | 206 | 985 | 47.6% (10/21 次) | 7/7 天 | OK |
| `http://nmobi.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | 404 | 242 | — | — | HTTP 404 |
| `https://musicserver.haitangw.cc/v1/music/resolve-url` | ⚪ 不适用（需带参） | 404 | 1460 | — | — | HTTP 404 |
| `https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={lev…` | ⚪ 不适用（需带参） | 200 | 888 | — | — | OK |
| `https://music.163.com/song/media/outer/url?id={id}.mp3` | ⚪ 不适用（需带参） | 302 | 1125 | — | — | OK |
| `https://music.163.com/api/song/lyric` | ✅ 可用 | 200 | 233 | 100% (21/21 次) | 7/7 天 | OK |
| `https://music.163.com/api/song/detail` | ✅ 可用 | 200 | 785 | 100% (21/21 次) | 7/7 天 | OK |
| `http://search.kuwo.cn/r.s` | ✅ 可用 | 206 | 793 | 52.4% (11/21 次) | 4/7 天 | OK |
| `https://c.y.qq.com/soso/fcgi-bin/client_search_cp` | ⚪ 不适用（需带参） | 200 | 1144 | — | — | OK |
| `https://music.163.com/api/search/get/web` | ⚪ 不适用（需带参） | 200 | 234 | — | — | OK |
