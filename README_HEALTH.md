# 端点健康表（自动巡检）

> 由 `scripts/probe.js` 自动生成 · 更新于 2026-12-04T17:06:01.764Z · 判定规则：2xx/3xx 或 Range 206 为可用（4xx/5xx/超时/域名不可解析为失败）
>
> ⚠️ **口径（v9.1.4 起）**：`状态` = **端点级最终结论**（HTTP 可达 **且** 取链校验通过）。v9.1.4 前 payload 失败只落在历史 `payload` 字段、`状态` 仍显示可用，导致本表与健康日报结论相反（实测 suyin163：本表 `PAYLOAD_NO_URL` 失败、同日日报写 94.3% 正常）。`探测成功率` 按**探测次数**统计，与 `docs/health-daily/` 日报同源同算；`可用天` 是天级辅助视图。`param` 类（真实调用必须带参）一律不计入可用；**仅试听**（表里 `🟡 可用（仅试听 …）`）计入可用——片段由音源本体的交付验真（`src/core/15-verify.js` 的 `PREVIEW_FRAGMENT`）拦截并换源，用户听不到，这里只记录能力边界。

共提取 23 个端点（其中 8 个 param 类不参与可用判定），可用 11/15 个；近 7 日探测成功率基于 `docs/probe-history.jsonl` 历史（2026-12-05 追加）。

### 平台健康汇总

- 🟢 **网易云 wy**：3/3 端点可用
- 🟢 **酷我 kw**：4/4 端点可用
- 🔴 **QQ tx**：0/1 端点可用
- **酷狗 kg**：无独立源，走 kw 兜底
- 🟢 **咪咕 mg**：1/1 端点可用

| 端点 | 状态 | HTTP | 耗时(ms) | 近7日探测成功率 | 可用天 | 说明 |
|---|---|---|---|---|---|---|
| `https://oiapi.net/api/QQ_Music` | ❌ 失败 | 404 | 243 | 0% (0/6 次) | 0/1 天 | HTTP 404 |
| `https://oiapi.net/api/Music_163` | 🟡 可用（仅试听 30s / 326s） | 200 | 1001 | 100% (6/6 次) | 1/1 天 | 仅试听 30s（应 326s）；交付验真会拦截并换源 |
| `https://oiapi.net/api/Kuwo` | ✅ 可用 | 200 | 2061 | 100% (6/6 次) | 1/1 天 | OK |
| `https://api.xcvts.cn/api/music/migu` | ✅ 可用 | 206 | 2169 | 100% (6/6 次) | 1/1 天 | OK |
| `https://lxmusicapi.onrender.com` | ❌ 失败 | - | 4011 | 0% (0/6 次) | 0/1 天 | TIMEOUT |
| `https://api.music.lerd.dpdns.org` | ❌ 失败 | 429 | 30 | 0% (0/6 次) | 0/1 天 | HTTP 429 |
| `https://music.lzmhhh.com/api/music/url` | ⚪ 不适用（需带参） | - | 4002 | — | — | TIMEOUT |
| `https://api.vkeys.cn/music/tencent/song/link` | ⚪ 不适用（需带参） | 200 | 5419 | — | — | OK |
| `https://api.audius.co/v1/tracks/QJpGKw?app_name=LxSource` | ✅ 可用 | 206 | 129 | 100% (6/6 次) | 1/1 天 | OK |
| `https://api.audius.co/v1/tracks/QJpGKw/stream?app_name=LxSource` | ✅ 可用 | 302 | 256 | 100% (6/6 次) | 1/1 天 | OK |
| `https://yy1.zddyr.top/lx/api/` | ✅ 可用 | 200 | 3737 | 100% (6/6 次) | 1/1 天 | OK |
| `https://yy.zddyr.top/lx/api/` | ✅ 可用 | 200 | 2719 | 100% (6/6 次) | 1/1 天 | OK |
| `http://antiserver.kuwo.cn/anti.s` | ✅ 可用 | 206 | 1046 | 100% (6/6 次) | 1/1 天 | OK |
| `https://c.wwwweb.top` | ❌ 失败 | 200 | 1604 | 0% (0/6 次) | 0/1 天 | PAYLOAD_LINK_EXPIRED |
| `http://nmobi.kuwo.cn/mobi.s` | ⚪ 不适用（需带参） | 404 | 229 | — | — | HTTP 404 |
| `https://musicserver.haitangw.cc/v1/music/resolve-url` | ⚪ 不适用（需带参） | 404 | 305 | — | — | HTTP 404 |
| `https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={lev…` | ⚪ 不适用（需带参） | 200 | 2036 | — | — | OK |
| `https://music.163.com/song/media/outer/url?id={id}.mp3` | ⚪ 不适用（需带参） | 302 | 1675 | — | — | OK |
| `https://music.163.com/api/song/lyric` | ✅ 可用 | 200 | 1077 | 100% (6/6 次) | 1/1 天 | OK |
| `https://music.163.com/api/song/detail` | ✅ 可用 | 200 | 278 | 100% (6/6 次) | 1/1 天 | OK |
| `http://search.kuwo.cn/r.s` | ✅ 可用 | 206 | 231 | 100% (6/6 次) | 1/1 天 | OK |
| `https://c.y.qq.com/soso/fcgi-bin/client_search_cp` | ⚪ 不适用（需带参） | 200 | 2365 | — | — | OK |
| `https://music.163.com/api/search/get/web` | ⚪ 不适用（需带参） | 200 | 277 | — | — | OK |

## ⚠️ 死源建议（连续 3 天以上失败，供迭代时摘除/留档）

### 🟡 次要（备用/边缘端点连续失败）

- `https://api.music.lerd.dpdns.org`：连续 3 天失败（近7日探测成功率 0%，可用 0/1 天），当前仍失败 · HTTP 429
