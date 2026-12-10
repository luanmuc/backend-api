# 端点健康表（自动巡检）

> 由 `scripts/probe.js` 自动生成 · 更新于 2026-12-10T08:46:23.894Z · 判定规则：2xx/3xx 或 Range 206 为可用（4xx/5xx/超时/域名不可解析为失败）
>
> ⚠️ **口径（v9.1.4 起）**：`状态` = **端点级最终结论**（HTTP 可达 **且** 取链校验通过）。v9.1.4 前 payload 失败只落在历史 `payload` 字段、`状态` 仍显示可用，导致本表与健康日报结论相反（实测 suyin163：本表 `PAYLOAD_NO_URL` 失败、同日日报写 94.3% 正常）。`探测成功率` 按**探测次数**统计，与 `docs/health-daily/` 日报同源同算；`可用天` 是天级辅助视图。`param` 类（真实调用必须带参）一律不计入可用；**仅试听**（表里 `🟡 可用（仅试听 …）`）计入可用——片段由音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT`）拦截并换源，用户听不到，这里只记录能力边界。

共提取 22 个端点（其中 8 个 param 类不参与可用判定），可用 8/14 个；近 7 日探测成功率基于 `docs/probe-history.jsonl` 历史（2026-12-10 追加）。

### 平台健康汇总

- 🟡 **网易云 wy**：2/3 端点可用
- 🟡 **酷我 kw**：3/4 端点可用
- 🔴 **QQ tx**：0/1 端点可用
- **酷狗 kg**：无独立源，走 kw 兜底
- 🟢 **咪咕 mg**：1/1 端点可用

| 端点 | 状态 | HTTP | 耗时(ms) | 近7日探测成功率 | 可用天 | 说明 |
|---|---|---|---|---|---|---|
| `https://oiapi.net/api/QQ_Music` | ❌ 失败 | 404 | 247 | 0% (0/27 次) | 0/6 天 | HTTP 404 |
| `https://oiapi.net/api/Music_163` | ❌ 失败 | 200 | 1197 | 22.2% (6/27 次) | 1/6 天 | PAYLOAD_DEAD |
| `https://oiapi.net/api/Kuwo` | ✅ 可用 | 200 | 1443 | 88.9% (24/27 次) | 6/6 天 | OK |
| `https://api.xcvts.cn/api/music/migu` | ✅ 可用 | 200 | 1513 | 100% (27/27 次) | 6/6 天 | OK |
| `https://lxmusicapi.onrender.com` | ❌ 失败 | - | 4034 | 0% (0/27 次) | 0/6 天 | TIMEOUT |
| `https://api.music.lerd.dpdns.org` | ❌ 失败 | 429 | 16 | 22.2% (6/27 次) | 2/6 天 | HTTP 429 |
| `https://music.lzmhhh.com/api/music/url` | ⚪ 不适用（需带参） | - | 4140 | — | — | TIMEOUT |
| `https://api.vkeys.cn/music/tencent/song/link` | ⚪ 不适用（需带参） | 200 | 824 | — | — | OK |
| `https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource` | ✅ 可用 | 206 | 233 | 100% (27/27 次) | 6/6 天 | OK |
| `https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource` | ✅ 可用 | 302 | 65 | 100% (27/27 次) | 6/6 天 | OK |
| `https://yy.kxwa.top/lx/api/` | ✅ 可用 | 200 | 819 | 100% (6/6 次) | 1/1 天 | OK |
| `http://antiserver.kuwo.cn/anti.s` | ❌ 失败 | 206 | 898 | 44.4% (12/27 次) | 2/6 天 | PAYLOAD_DEAD |
| `https://c.wwwweb.top` | ❌ 失败 | 206 | 1049 | 0% (0/27 次) | 0/6 天 | PAYLOAD_NOT_FOUND |
| `http://nmobi.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | 404 | 240 | — | — | HTTP 404 |
| `https://musicserver.haitangw.cc/v1/music/resolve-url` | ⚪ 不适用（需带参） | 404 | 1237 | — | — | HTTP 404 |
| `https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={lev…` | ⚪ 不适用（需带参） | 200 | 923 | — | — | OK |
| `https://music.163.com/song/media/outer/url?id={id}.mp3` | ⚪ 不适用（需带参） | 302 | 767 | — | — | OK |
| `https://music.163.com/api/song/lyric` | ✅ 可用 | 200 | 799 | 100% (27/27 次) | 6/6 天 | OK |
| `https://music.163.com/api/song/detail` | ✅ 可用 | 200 | 214 | 100% (27/27 次) | 6/6 天 | OK |
| `http://search.kuwo.cn/r.s` | ✅ 可用 | 206 | 686 | 63% (17/27 次) | 4/6 天 | OK |
| `https://c.y.qq.com/soso/fcgi-bin/client_search_cp` | ⚪ 不适用（需带参） | - | 4597 | — | — | TIMEOUT |
| `https://music.163.com/api/search/get/web` | ⚪ 不适用（需带参） | 200 | 214 | — | — | OK |

## ⚠️ 死源建议（连续 3 天以上失败，供迭代时摘除/留档）

### 🔴 紧急（主路端点连续失败）

- `https://oiapi.net/api/Music_163`：连续 5 天失败（近7日探测成功率 22.2%，可用 1/6 天），当前仍失败 · PAYLOAD_DEAD

### 🟡 次要（备用/边缘端点连续失败）

- `https://c.wwwweb.top`：连续 6 天失败（近7日探测成功率 0%，可用 0/6 天），当前仍失败 · PAYLOAD_NOT_FOUND
- `http://antiserver.kuwo.cn/anti.s`：连续 4 天失败（近7日探测成功率 44.4%，可用 2/6 天），当前仍失败 · PAYLOAD_DEAD
- `https://api.music.lerd.dpdns.org`：连续 3 天失败（近7日探测成功率 22.2%，可用 2/6 天），当前仍失败 · HTTP 429
