# 端点健康表（自动巡检）

> 由 `scripts/probe.js` 自动生成 · 更新于 2026-12-17T23:25:42.307Z · 判定规则：2xx/3xx 或 Range 206 为可用（4xx/5xx/超时/域名不可解析为失败）
>
> ⚠️ **口径（v9.1.4 起）**：`状态` = **端点级最终结论**（HTTP 可达 **且** 取链校验通过）。v9.1.4 前 payload 失败只落在历史 `payload` 字段、`状态` 仍显示可用，导致本表与健康日报结论相反（实测 suyin163：本表 `PAYLOAD_NO_URL` 失败、同日日报写 94.3% 正常）。`探测成功率` 按**探测次数**统计，与 `docs/health-daily/` 日报同源同算；`可用天` 是天级辅助视图。`param` 类（真实调用必须带参）一律不计入可用；**仅试听**（表里 `🟡 可用（仅试听 …）`）计入可用——片段由音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT`）拦截并换源，用户听不到，这里只记录能力边界。

共提取 23 个端点（其中 9 个 param 类不参与可用判定），可用 10/14 个；近 7 日探测成功率基于 `docs/probe-history.jsonl` 历史（2026-12-18 追加）。

### 平台健康汇总

- 🟢 **网易云 wy**：3/3 端点可用
- 🟢 **酷我 kw**：4/4 端点可用
- **QQ tx**：无独立源，走 kw 兜底
- **酷狗 kg**：无独立源，走 kw 兜底
- 🟢 **咪咕 mg**：1/1 端点可用
- 🟢 **Audius au**：1/1 端点可用

| 端点 | 状态 | HTTP | 耗时(ms) | 近7日探测成功率 | 可用天 | 说明 |
|---|---|---|---|---|---|---|
| `https://oiapi.net/api/QQ_Music` | ❌ 失败 | 404 | 241 | 0% (0/21 次) | 0/7 天 | HTTP 404 |
| `https://oiapi.net/api/Music_163` | ✅ 可用 | 200 | 1181 | 28.6% (6/21 次) | 2/7 天 | OK |
| `https://oiapi.net/api/Kuwo` | 🟡 可用（flac 档实返非无损） | 200 | 1445 | 85.7% (18/21 次) | 6/7 天 | flac 档实返 audio/mpeg；交付验真会按实际 format 回填档位 |
| `https://api.xcvts.cn/api/music/migu` | ✅ 可用 | 206 | 1437 | 100% (21/21 次) | 7/7 天 | OK |
| `https://lxmusicapi.onrender.com` | ❌ 失败 | - | 4032 | 0% (0/21 次) | 0/7 天 | TIMEOUT |
| `https://api.music.lerd.dpdns.org` | ❌ 失败 | 429 | 30 | 14.3% (3/21 次) | 1/7 天 | HTTP 429 |
| `https://music.lzmhhh.com/api/music/url` | ⚪ 不适用（需带参） | - | 4006 | — | — | TIMEOUT |
| `https://api.xunhuisi.store/API/QQMusic/Song.php` | ⚪ 不适用（需带参） | 200 | 2767 | — | — | OK |
| `https://api.vkeys.cn/music/tencent/song/link` | ⚪ 不适用（需带参） | 200 | 702 | — | — | OK |
| `https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource` | ✅ 可用 | 206 | 175 | 100% (21/21 次) | 7/7 天 | OK |
| `https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource` | ✅ 可用 | 302 | 400 | 100% (21/21 次) | 7/7 天 | OK |
| `https://yy.kxwa.top/lx/api/` | ✅ 可用 | 200 | 853 | 100% (21/21 次) | 7/7 天 | OK |
| `http://antiserver.kuwo.cn/anti.s` | ✅ 可用 | 206 | 912 | 42.9% (9/21 次) | 3/7 天 | OK |
| `https://c.wwwweb.top` | ❌ 失败 | 206 | 1021 | 61.9% (13/21 次) | 7/7 天 | OK |
| `http://nmobi.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | 404 | 235 | — | — | HTTP 404 |
| `https://musicserver.haitangw.cc/v1/music/resolve-url` | ⚪ 不适用（需带参） | 404 | 2048 | — | — | HTTP 404 |
| `https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={lev…` | ⚪ 不适用（需带参） | 200 | 942 | — | — | OK |
| `https://music.163.com/song/media/outer/url?id={id}.mp3` | ⚪ 不适用（需带参） | 302 | 956 | — | — | OK |
| `https://music.163.com/api/song/lyric` | ✅ 可用 | 200 | 234 | 100% (21/21 次) | 7/7 天 | OK |
| `https://music.163.com/api/song/detail` | ✅ 可用 | 200 | 235 | 100% (21/21 次) | 7/7 天 | OK |
| `http://search.kuwo.cn/r.s` | ✅ 可用 | 206 | 577 | 42.9% (9/21 次) | 3/7 天 | OK |
| `https://c.y.qq.com/soso/fcgi-bin/client_search_cp` | ⚪ 不适用（需带参） | 200 | 1733 | — | — | OK |
| `https://music.163.com/api/search/get/web` | ⚪ 不适用（需带参） | 200 | 235 | — | — | OK |
