# 源生命周期治理（v10.13.0）

> 目标：把“加源/砍源”从临时决定变成可复核流程。**自 v10.4.0 起冻结预算：19 登记 = 19 上链 + 0 观察，默认开启 16**（历史扩容：v9.9 15/13/2→19/17/2，v9.14→22/20/2，v10.1→23/21/2，v10.2→24/22/2，v10.3→25/23/2，v10.4.0 退役 6 源后收口为 19/19/0）。从本版起任何新增 active 必须绑定一次退役/降级（一进一出），不允许预算继续无声膨胀；`source-inventory --check` 与 `ACTIVE_ALLOWLIST` 一进一出断言、契约计数门禁已锁死当前 19/19/0，观察源强制合法 `admittedAt` 且观察期 ≥7 天。

> **v10.13.0 说明（2026-12-25）**：本版不增删源、不改 19/19/0 预算与默认开启 16；仅增强现有源上游接入弹性：`helloworldKw` 增 `nmsublist.kuwo.cn` 第二主机备援，`qishuiFallback` 增 molan 网关优先取链（失败回落原链路，仍默认关闭）；端点 32→34、HostKeeper 24→26，生命周期裁决/复核对法不变。

> **v10.12.0 说明（2026-12-25）**：复核 CI 生命周期草案的 9 个可执行项（3 demote + 6 sleep），真实多档位取链后确认全部候选源可用，**全部保留 active/defaultEnabled=true，不执行草案**；本版不增删源、不改 19/19/0 预算。见下方「2026-12-25 生命周期草案复核」。

> **v10.11.0 说明（2026-12-24）**：本版不增删源、不改变 19/19/0 预算与默认开启 16；仅修源本体通读缺陷（固定 ID 探针不轮换/不展开第二首、UNKNOWN 探针不计 `probeRequests`/健康分、half-open 并发跳过不误回退、验真取消不污染账本、本地拦截/取消不写失败缓存、档位小写与熔断计数重置等），使健康探测/证据口径更可信；生命周期裁决脚本与预算规则不变。

## 1. 预算与名额

| 项 | 数量 | 规则 |
|---|---:|---|
| 登记源 | 19 | `SOURCE_HANDLERS` / `SOURCE_TOGGLES` 必须等量 |
| 上链源 | 19 | 必须有 `lifecycle=active` + `chain` 位次 |
| 观察源 | 0 | 默认关闭、无链位次、必须 `reviewAt` |
| 同上游族 | 1 | 同 `upstreamGroup` 只允许一条在册 |

- 增加 active 源必须先空出一个 active 名额，或把一条现有 active 降为 probation；当前 19/19/0 已满额，新增只能先走退役/降级。
- 观察源不占上链名额，但占登记名额；到期未转正必须退出，不能无限续期。
- 卡密/付费源（`auth=card|paid`）只能先做 probation；转 active 需要连续 7 天探测通过 + 免费可用兜底。

## 2. 增源七步准入

1. **立项**：写明目标平台缺口、期望音质、是否同族重复；对应 `KNOWN_COVERAGE_GAPS` 中要解决的平台。
2. **端点直探**：DNS、HTTP 状态、响应体、鉴权方式；记录命令、时间、原始返回摘要。
3. **真实取链**：用 `node scripts/source-audit.js --only=<平台> --json` 至少 3 首不同歌曲，验 Range 206/音频魔数/时长。
4. **契约登记**：先写 `PROVIDER_CONTRACT` 字段（id、platforms、chain、upstreamGroup、auth、maxQuality、lifecycle），再改代码。
5. **测试先行**：新增 `y-provider-contract` / `source-inventory` 断言 + 该源正/负向用例；失败必须先红。
6. **观察期**：新源默认进入 probation，至少 7 天；默认关闭、持续探测、不进链。
7. **转正裁决**：观察期探测成功率 ≥ 80%、无 403/429 连续失败、无同族重复，且腾出 active 名额，才可转 active 并更新登记表。

### 探测与转正口径

- probation 源即使默认关闭也必须进入探测清单（`buildProbeConfig()` 可见）。
- probation 探测通过只记录“观察源已恢复”，**不得自动打开 `runtimeToggles`**、不得进链。
- 转正后**保留并更新** `reviewAt` 与 `reviewEveryDays`，纳入 R83 滚动复核窗口；`validateProviderContracts` 已强制所有 active 必须有 `reviewAt`（缺省即 `CONTRACT_ERROR`），不再存在 legacy 豁免。转正操作必须同时更新 `SOURCE_REGISTRY.md` 与 `CHANGELOG.md`。

## 3. 减源五条退出线

任一条命中即可发起退役评审；两条以上命中直接退役。

1. **真死**：域名 NXDOMAIN、接口恒抛、连续 7 天探测 0 成功。
2. **基础设施死**：上游 403 维护中、Cloudflare challenge、固定 502、平台级 429 长期不恢复。
3. **同质冗余**：与在册源同 `upstreamGroup` 或实测返回同一 CDN/同一签名链，且无独立覆盖价值。
4. **卡密/付费不可用**：无免费额度、卡密失效、付费成本高于收益。
5. **维护不可持续**：上游无公开文档、频繁改签名、连续 30 天无稳定窗口。

### 退役动作（一次做完）

1. 从 `SOURCE_HANDLERS` / `SOURCE_TOGGLES` / `buildProbeConfig()` 删除。
2. 从 `scripts/endpoint-registry.js` 删除端点，加入 `EXCLUDE_DOMAINS`（如仍扫描）。
3. 删除或改写引用该源的测试；`source-inventory --check` 必须通过。
4. 在 `docs/SOURCE_RETIREMENT.md` 记录证据、日期、裁决人。
5. 更新 `SOURCE_REGISTRY.md`、`ARCHITECTURE.md`、`DEV_GUIDE.md`、`CHANGELOG.md`。

## 4. 一进一出

- 任何新增 active 必须绑定一次退役或降级；提交说明必须写“进：X / 出：Y”。（v10.3.1 冻结期：新增 active 不得直接合入，先补 7 天 probation 与一进一出记录。）
- 只加观察源不触发一进一出，但登记总数仍不得超过 19。
- 紧急故障可先 `manualOff`/运行时关闭，不得直接改预算；正式退役仍走五条退出线。

## 5. 复核节奏

| 对象 | 周期 | 动作 |
|---|---|---|
| probation 源 | 到期日 | 转正 / 退役 / 最多一次 14 天续期（需记录理由） |
| 覆盖缺口平台（2026-12-18 起仅 tx） | 每 60 天 | 按 `KNOWN_COVERAGE_GAPS` 滚动复核；mg/kg 已补源（miguOfficial/nianxinMcp + qishuiFallback）解除缺口 |
| 限流型基础设施源（juheTx） | 7 天 | 连续失败则降为 probation 或退役 |
| 全量源 | 每月 | 跑 `source-audit` + `probe --quick`，更新健康日报（v10.3.1 起 `source-audit` 的 `ok` 必须同时满足 Range/音频类型与魔数，禁止假绿） |
| active 源 `reviewAt` | 按声明 `reviewEveryDays`（60/90 天） | 到期前复核；`12-provider-contract` 对 active 缺 `reviewAt` 直接失败 |

## 6. 机器闸门

```bash
node scripts/source-inventory.js --check   # 19/19/0、同族唯一、ACTIVE_ALLOWLIST、probation≥7 天
node test/audit/y-provider-contract.js     # 契约 16 条
node test/audit/s-source-lifecycle.js      # 生命周期 14 条
node test/lx-source-smoke-test.js          # 端到端冒烟
```

契约非法时 `lx-source.js` 加载即抛 `CONTRACT_ERROR`，不允许带病启动。

## 7. 生命周期自动裁决（v10.9.0，v10.10.0 接入日报/告警）

`scripts/lifecycle-auto.js` 读 manifest 与 `docs/chain-sample.jsonl`，复用 `scripts/lib/playable.js` 可播口径（v10.10.0 起下沉共享库；`health-daily` 保留 `isPlayableLabel` 导出），按 7 日窗口 + 连续失败/通过天数输出裁决与**改单草案**（不自动改 manifest；19/19/0 冻结与一进一出仍需人工合入）：

```bash
node scripts/lifecycle-auto.js --now 2026-12-23
node scripts/lifecycle-auto.js --json --out lifecycle.json
node scripts/lifecycle-auto.js --strict   # 存在可执行裁决时 exit 1
```

| 输入状态 | 触发条件 | 裁决 | 目标动作 |
|---|---|---|---|
| active 默认开 | 连续全失败 ≥7 天 | `demote` | active→probation、去链位、defaultEnabled=false、admittedAt=today、一进一出同步 |
| active 默认开 | 连续全失败 3~6 天，或 7 日样本≥5 且成功率<50% | `sleep` | defaultEnabled=false（保留 active/链位，可手动开启，进 resurrect 队列） |
| active 默认关 | `auth=none` 且连续通过 ≥3 天，或 7 日≥80% 且样本≥3 天 | `revive` | defaultEnabled=true |
| active 默认关 | `auth!=none` | `hold(auth-required)` | 凭据源不自动恢复默认开启 |
| active 默认关 | 连续失败 ≥7 天 | `retire-review` | 退役评审 |
| probation | 观察期<7 天 / 样本<3 天 | `hold` | observing / insufficient-evidence |
| probation | 连续失败 ≥3 天或 7 日<80% | `retire-review` | 退役评审（或最多续期 14 天并记录理由） |
| probation | 达标、名额可用、auth=none/optional | `promote` | 转 active（补 chain、reviewAt=today、一进一出同步） |
| probation | 名额满 / card\|paid | `promote-blocked` | 先腾名额 / 人工确认免费兜底 |
| 任意 | 最新抽样距 `--now` >3 天 | `hold(stale-evidence)` | 证据过期不动作 |

- 证据锚定 `<= --now` 的最新抽样日；缺日会打断连续计数；`ok:true` 但 playable 非 200/206 音频/octet-stream 记 `NOT_PLAYABLE` 失败。
- 实跑 2026-12-23 证据：`sleep 5 / demote 3 / hold 11`，全部只是草案，未改 manifest；合入前先跑 `source-audit.js` 复核。
- **日报/告警闭环（v10.10.0）**：`health-daily` 每日渲染「生命周期自动裁决（改单草案，不改 manifest）」章节并在 JSON 输出 `lifecycleAuto`（`summary`/可执行 `items`/`blocked`）；`health-alert` 在端点 `handle` 为空但 `items` 非空时也生成告警（证据/下一步 + 复核提示），两者都为空保持无告警；告警不自动改 manifest。


## 2026-12-25 生命周期草案复核（v10.12.0）

> 触发：2026-12-25 健康日报 / `lifecycle-auto` 输出 9 个可执行项（`demote` 3、`sleep` 6）。按临时多档位复核脚本串行真实取链 + 必要时下载 ffprobe 复核，结论为 **候选源均可用，全部保留 active/defaultEnabled=true，不执行 CI 草案**；CI 失败证据主要来自 GitHub runner 出口、超时或固定 VIP/付费样例，不代表源真死。

| 源 | 平台/档位实测（2026-12-25） | 判定 | 处理 |
|---|---|---|---|
| `helloworldKw` | kw 128/320/flac 均 HTTP 206 整曲（4.3 / 10.8 / 55.4MB） | 可用 | 保留 active |
| `miguOfficial` | mg 128/320/flac/flac24bit 均 206 整曲（3.8 / 9.6 / 24.0 / 45.0MB） | 可用 | 保留 active |
| `wyOuter` | VIP《海阔天空》id=347230 → 206 / 721,023B / ffprobe 45.035s 128k 试听（交付验真拦截）；免费《海阔天空 (Live)》id=28875146 → 206 / 5,911,658B 整曲 | 可用（免费曲整曲；VIP 试听链路行为正常） | 探针/巡检样例改 28875146 |
| `nanorockyWy` | wy 128/320/flac/flac24bit 均 206；flac 与 flac24bit 同为 181,756,578B（999000 即 24bit FLAC） | 可用 | 保留 active |
| `qingliangTx` | tx 128/320 均 206 `audio/mp4`，两者同为 6,519,764B（实交付高于请求档） | 可用 | 保留 active |
| `luoyueTx` | tx 128/320/flac/flac24bit 均 206 整曲（4.3 / 10.8 / 55.4 / 187.0MB） | 可用 | 保留 active |
| `audius` | au 128/320 均 206 整曲 7,682,092B（两档同流） | 可用 | 保留 active |
| `nianxinMcp` | wy 128/320/flac/flac24bit 全整曲（5.2 / 13.0 / 32.5 / 112.3MB）；kw 128k 4.3MB、flac 55.4MB 整曲，kw 320k 76,766B/12s 试听（验真拦截）；tx 128k 404（320/flac 整曲）、kg 128k 404（320 整曲） | wy/kw 可用；tx/kg 缺 128k 档 | 收口为 wy/kw，tx/kg 移出 platforms/chain/handler；探针改 wy 128k |
| `kugouOfficial` | 免费《千与千寻 (钢琴纯音乐)》/jaycd/182000 → 128/320/flac 206：2,914,675 / 7,286,319 / 8,616,963B；原固定样例《晴天》周杰伦为付费曲 → 恒 NOT_FOUND | 可用（仅免费曲，付费曲设计内 NOT_FOUND） | 探针/巡检样例改免费曲 |

**防误判口径**：`source-audit` 的 quick / 全量 / probation 分支统一使用 `scripts/lib/probe-songs.js` 的源级覆盖样例（`SOURCE_SONGS` / `songOfSource` / `idOfSource`），通用 `SONGS` 保持不变；`kugouOfficial`/`wyOuter` 改用免费整曲样例，`nianxinMcp` probe 改 wy 128k，避免把付费/VIP 样例或平台缺档误记为源死亡。生命周期间隔/阈值规则不变，后续若同一源在真实网络仍连续多日全失败，再按本流程复测并人工改单。
