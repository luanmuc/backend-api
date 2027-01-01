# 脚本索引（scripts/）

> 37 个脚本（含 1 条 shell runner `v9-gate.sh`，其余为 .js）+ `scripts/lib/` 6 个子库文件（不计入以上顶层台账）+ 4 个 git hook 相关文件。**改任何脚本前先看「副作用」列**——有的会改文件、有的会起定时器、有的会打网络。
> 单一真相原则：端点清单只认 `endpoint-registry.js`，开关只认 `source-toggles.js`，日期只认 `cn-date.js`。别在别的脚本里再抄一份。
> v8.15.1 起本文件纳入 `docs-audit.js` 规则 22：脚本数、每个脚本行数、幽灵条目都会被门禁校验（登记不全直接报红）。

## 一、构建与产物（决定交付物）

| 脚本 | 职责 | 触发 | 副作用 |
|---|---|---|---|
| `build-source.js` (85) | 单文件产物构建：`src/*.js` → esbuild IIFE + CommonJS 桥，写 `lx-source.js`，并校验产物 IIFE 形态与 `@version` 一致性 | `npm run build` / 发布前 | **改** `lx-source.js`（唯一权威产物） |
| `verify-bundle.js` (105) | 产物门禁 B1~B8：版本头、契约 19/19/0、逐源一致、五平台链可重建、取消 API、退役源不在产物、体积/行数上限；**dist/ 不存在时先就地重建再校验**（干净检出也能跑） | `npm run verify:bundle` / CI | 缺产物会写 dist/ |
| `source-inventory.js` (134) | 源清单预算：19/19/0（登记/上链/观察）+ `ACTIVE_ALLOWLIST` 一进一出 + 退役 14 源不得回产物 + 观察源至少 7 天观察期与合法 `admittedAt` | `npm run inventory` / CI | 只读 + 报错退出 |
| `dump-chain.js` (75) | 链序 golden 生成：11 个 active 源 × 5 平台 × 4 音质，写 `test/fixtures/chain-golden.json`（`sourceHead` 读真实 HEAD，不写死） | 链序变更后手动 `--json` | **改** `test/fixtures/chain-golden.json` |

## 二、巡检与健康（会打网络）

| 脚本 | 职责 | 触发 | 副作用 |
|---|---|---|---|
| `probe.js` (801) | 端点存活巡检：HTTP 探测 + 取链型端点做 Range 可播二次校验（`PAYLOAD_CHECKS`）+ mp3/flac 时长自检；输出 README 可用性表 | 手动 / CI dispatch | **改** `README.md`、`README_HEALTH.md`、追加 `docs/probe-history.jsonl` |
| `probe-identity.js` (266) | **交付身份取证（K31 证据链）**：给定 mid 或按歌名搜索，走星海取链 → 跟 302 → `Range: bytes=0-32767` → 解 ID3v2 `TIT2`/`TPE1`/`TALB` 与 FLAC VORBIS `TITLE`/`ARTIST`，打印整曲总字节、首帧 hex、content-type 与判定（`OK`/`MISMATCH`/`NO-TAG`/`FAIL`）。判据与 `15-verify.js` 的 `checkDeliveryIdentity` 同源，但独立实现以便脱机取证 | 手动（需网络） | 只读网络，不写文件；**不进 `npm test`**（联网会抖） |
| `health-daily.js` (646) | **v10.10.0** 健康日报：变化检测 + 分级 + 动作出口，新增「生命周期自动裁决（改单草案，不改 manifest）」章节与 JSON `lifecycleAuto`（`buildLifecycleAuto` 复用 `lifecycle-auto.evaluateLifecycle`，只展示 actionable `items` 与 `blocked`），产出 `docs/health-daily/<日期>.md/.json`（90 天清理） | CI 每日 | 新增当日日报文件；不碰 README |
| `pull-device-digests.js` (103) | 拉取公开仓 `lx-telemetry` 的真机摘要，写 `docs/device-digests.jsonl`（60 天滚动），供日报做 CI vs 真机对照 | CI 每日（日报前）；手动 | **覆写** `docs/device-digests.jsonl`；只读网络 |
| `chain-sample.js` (77) | 每日出链抽样：调用 `source-audit.js --quick`，对**启用中的源**各测 1 首固定样例（128k），补「端点活着 ≠ 能出链」 | CI 每日（probe 之后）；手动 | **追加** `docs/chain-sample.jsonl`（同日同源覆盖、30 天滚动） |
| `source-audit.js` (268) | 全源全接口深度巡检（比 probe 更细，逐源逐档真实取链 + Range 校验），`--include-probation` / `--strict` | 手动 | 只打日志 |
| `candidate-audit.js` (342) | 新候选源实证半自动化：mock 加载 + 静态提取 + 报告草案 | 手动 | 产出报告草案（不写仓库文件） |
| `source-intake.js` (352) | **v10.8.0 候选源准入体检流水线**：输入候选脚本路径/URL → Node `vm` 3s 沙箱 mock 加载（仅 lx mock 与基础 Buffer/URL/atob/同步定时器，不暴露 process/require/fs/fetch）→ 复用 `candidate-audit.staticExtract` 静态提取 → 8 道闸门（load-script / musicUrl-action / readable / no-auth / id-available / upstream-unique / platform-known / admission-slot）＋与现有 manifest/端点/HostKeeper 的 id/域名冲突、待同步新域、19/19 名额提示 → `intake-ready`/`manual`/`reject` 结论 + provider 草稿骨架 + nextSteps；`--id`/`--json`/`--out`；退出码 0 完成体检、1 参数/抓取/内部错误；`require` 无副作用、不加载产物 | 手动（新候选评估 / 源仓准入前体检） | 只读；传 URL 时有网络抓取；`--out` 会写指定报告文件；不写仓库文件、不登记源 |
| `recheck-candidates.js` (202) | 判否候选恢复探测，**改** `docs/candidate-status.md` | CI 每日 | 覆写 candidate-status |
| `ecosystem-scan.js` (178) | 抓 pdone 生态健康表，交叉验证本仓源状态（源列表由产物导出面读取，v8.15.1 起不再依赖正则） | CI 每日（schedule）；手动 | 只打日志 |
| `health-alert.js` (96) | **v10.10.0** 读当日 `<date>.json` 生成 GitHub Issue 正文：端点 `handle` 与生命周期 `lifecycleAuto.items` 任一非空即输出（生命周期段列裁决/证据/下一步，明示只出草案不改 manifest）；两者皆空保持 exit 0；旧 JSON/异常类型兼容 | 被 health-daily 调用 | 无 |
| `verify-real-platforms.js` (83) | 真实 HTTP 宿主加载 `lx-source.js`，逐平台调 `musicUrl`，输出 `sourcePlatform/subSource/host`；`--all` / `--without-suyin` 用于区分兜底链 | 手动 | 只打日志，不写仓库文件 |
| `verify-real-platform-chains.js` (106) | G7 真实平台 ID 链：先走 QQ/网易搜索拿 `songmid/id`，再隔离 `juheTx` / `wyOuter` 调 `musicUrl`，输出输入 ID、实际平台、子源、`subSourceName`、`trial`、host 与失败码 | 手动 | 只打日志，不写仓库文件 |

## 三、门禁与文档一致性（不联网）

| 脚本 | 职责 | 触发 | 副作用 |
|---|---|---|---|
| `source-pipeline.js` (237) | **源发现/复活/转正/维护流水线（v9.11.0）**：以 `src/providers/*` manifest 为真源（lifecycle/defaultEnabled/reviewAt/reviewEveryDays）输出 discover/resurrect/promote/maintain/rejected 五类队列；`--ecosystem <file>` 合并 `ecosystem-scan --json` 的新候选并按映射/判否/已接入归入 rejected；`--now YYYY-MM-DD` 可注入日期，`--json` 输出机器可读结果，默认人读报告；`require` 不加载产物、不启动定时器、无网络 | 例行源治理 / 新候选评估 / 复核到期检查；手动 | 只读 + 打印报告（不改文件） |
| `lifecycle-auto.js` (424) | **v10.9.0 生命周期自动裁决（v10.10.0 起接日报/告警）**：读 manifest + `docs/chain-sample.jsonl`（复用 `lib/playable.js` 可播口径，`health-daily` 消费其 `evaluateLifecycle`）→ 7 日窗口/连续全失败/连续通过 → active 默认开 3 天全失败 `sleep` / 7 天 `demote` / 低成功率 `sleep`；休眠源 `revive`（auth=none 连胜3天或7日≥80%）/ `retire-review`；probation `promote`/`promote-blocked`/`retire-review`；证据过期>3 天 `hold(stale-evidence)`；输出逐源指标、改单草案与下一步命令；`--now`/`--chain`/`--json`/`--out`/`--strict`；`require` 安全、无网络、不改 manifest | 例行源治理 / 日度生命周期裁决；手动 | 只读；`--out` 写指定 JSON 报告；不改仓库文件、不改 manifest |
| `generate-manifest.js` (261) | **v10.0.0 Manifest v2 生成器**：读 `src/providers/*.js` 校验必填字段/唯一 upstreamGroup/合法 handler，生成 `generated.js`（order/handlerNames/summary/toggles/probe/故障域/端点/交付平台/HostKeeper 清单）、`index.generated.js`、`docs/hostkeeper-allow.generated.txt`；`--check` 只验漂移不写文件 | `npm run manifest:gen` / `manifest:check`（已进 npm test） | 默认**写** 3 个生成物；`--check` 只读 + 漂移 exit 1 |
| `host-audit.js` (77) | **v10.19.0 硬编码外呼主机门禁**：去注释扫描 `src/**/*.js`（排除 `*.generated.js`）中的 http(s) 主机，要求落在 `generated.hostkeeperRules ∪ rawIpEndpoints`，仅放行显式非外呼白名单（`y.qq.com`/`y.migu.cn` Referer、`img2.kuwo.cn` 封面 URL 前缀）；`--check` 无需，直接校验；已进 `npm test` | `npm test` / 手动 | 只读 + 失败 exit 1 |
| `check-hostkeeper-allow.js` (54) | **v10.0.0 HostKeeper 白名单派生检查**：解析 `docs/hostkeeper-allow.generated.txt` 对照 `/home/user/HostKeeper/repo/allow-default.list`，报告缺失域名；`--write` 自动追加；`--target` 可指定清单 | 手动 / v10 验收 | 只读；`--write` 会改 HostKeeper 清单文件 |
| `self-check.js` (131) | 发布自检门 L2：`@version` ↔ logInfo 串、各平台 actions 声明、README/ROADMAP 三向同步 | 手动 / CI | 只读 + 报错退出 |
| `docs-audit.js` (594) | 文档一致性 L4：23 条规则（新增规则23：v9-gate 分组完整性），可自动修数字/版本/行数/脚本清单 | CI 每日 / `--dry-run` | **默认会改文档**；`--dry-run` 只报告 |
| `layer-check.js` (92) | 分层依赖检查：core 模块无环、不反向 require legacy、无同名顶层定义、不直读 globalThis.lx | `v9-gate --group fast/core` | 只读 |
| `cross-repo-version.js` (55) | 跨仓版本闸门：用 App 的 `HEADER_VERSION_LINE_REGEX` 真实解析源仓产物，断言产物版本 = legacy 版本、形态合法、App 内置源不高于源仓 | `v9-gate --group core` | 只读 |
| `schema-parity.js` (48) | probe/telemetry 同 schema 校验：源仓 probeRequests/probeSuccess/totalRequests/totalSuccess ↔ App DigestSourceCount{total,ok}，顶层 probe/play/chain/schema 齐备 | `v9-gate --group core` | 只读 |
| `sign-release.js` (111) | ed25519 发布签名：`--gen-key` 生成密钥对；默认读 `LX_SIGNING_KEY` 签 `lx-source.js` → `.sig` + `.manifest.json`；`--verify --pub <b64>` 验签，无独立 `.sig` 时回退 manifest 内嵌 `sig`，两签并存必须一致 | 发布前 / CI | **会写 `.sig` 与 `.manifest.json`**；无密钥时跳过（不产坏签名） |
| `check-data-retention.js` (99) | 数据保留巡检（**只读，不删数据**）：`docs/probe-history.jsonl` 覆盖天数 > 30 则列出可归档区间；`docs/health-daily/` 日报数 > 14 则列出最老可归档日期 | 手动 / 定期巡检 | 只读；`--strict` 超限 exit 1 |
| `shared-infra-audit.js` (117) | **v10.5.0 共享基础设施监控**：读取 `src/providers/shared-infrastructure.data.js`，输出共享网段/主机关联源与域名到期 30/14/7 天三级预警（`evaluateExpiry` 同时供 health-daily 复用）；`--json` 机器可读、`--dns` 实时检查域名、`--strict` 一致性错误或 30 天预警窗命中即 exit 1 | 手动 / 周度巡检 / CI | 只读；`--dns` 有网络访问 |


**CI（ci.yml `sign-release` job）**：push master 且 test-fast 通过后重建产物 → 用 secret `LX_SIGNING_KEY` 签名 → 用内置公钥自校验 → 上传 artifact。**刻意不自动改 Release 资产**：Release 手工发版，CI 擅自覆盖会让「哪些包被签过」失去可审计性。缺 secret 时跳过签名（不产半成品）。| `doc-sync-map.js` (125) | 改动文件 → 必同步文档清单（hook 用），`--check` 硬触发拦截 | commit 时 hook | 无（被 hook 调用） |

## 四、单一真相模块（被其他脚本 require）

| 脚本 | 职责 | 关键出口 |
|---|---|---|
| `endpoint-registry.js` (105) | 33 条端点登记表（按 kind 分 10 payload + 19 param + 4 endpoint；v9.14 +3 条网易补源 param 端点），探测与巡检的唯一来源 | `ENDPOINTS`/`urls`/`sourcesOf`/`EXCLUDE_DOMAINS` |
| `source-toggles.js` (139) | 单遍字符扫描解析 `SOURCE_TOGGLES` 真值（health-daily 与 probe 共用） | `parseToggles`/`stripLineComment`/`matchBrace` |
| `cn-date.js` (17) | 北京日期（CI cron 是 UTC，直接 `new Date()` 会差一天） | `todayCN` |
| `lib/history.js` (v9.1.4) | 巡检历史（`probe-history.jsonl`）的唯一读写口：归一化旧 schema、原子追加、30 天清理、探测级/天级聚合、Wilson 下限、全历史连续失败天数 | `load`/`append`/`windowStats`/`dailyAggregate`/`consecutiveFailDays`/`prevDataDate` |
| `lib/probe-songs.js` (v9.1.4) | 巡检固定探测歌（《晴天》271s）的五平台 id 单一真相，probe 与 source-audit 共用 | `SONGS`/`songOf`/`idOf`/`EXPECT_SEC` |
| `lib/source-host.js` (v9.1.4) | 真实 HTTP 宿主：把 `lx-source.js` 加载起来当 App 用，取链直接走源自己的 provider（不再手写第二份取链实现） | `loadSource`/`resolveUrl`/`createHost` |

> **v9.1.4 新增的三个 lib 为什么必须存在**：此前 probe 的 `PAYLOAD_CHECKS` 与 source-audit 的 `SONGS` 各自维护"取链逻辑 + 探测歌"，与 `lx-source.js` 的 provider 形成第三、第四份实现。suyin163 的 legacy 已修成兼容 `data[] / data.items[] / data{url}`，PAYLOAD_CHECKS 仍只认 `data[0].url` —— 源修好了、巡检还报 `PAYLOAD_NO_URL`（2026-11-20 实测）。取链只能有一份：源自己那份。

## 五、git hooks（`scripts/hooks/`）

| hook | 行为 |
|---|---|
| `prepare-commit-msg` (13) | 调 `doc-sync-map.js`，改脚本/测试却无文档更新 → 提示并 `exit 1` |
| `commit-msg` (7) | 校验提交信息格式 |
| `pre-push` (16) | 推送前跑轻量门禁 |
| `install-hooks.sh` (8) | 设置 `core.hooksPath=scripts/hooks` |

## 六、require 安全约定（v8.15.1 起为门禁项）

除显式标注为纯 CLI 的脚本外，`scripts/*.js` 被 `require` 时**不得**写文件、打网络、`process.exit`。
入口一律写 `if (require.main === module) main();`，纯 CLI 脚本（`health-alert.js`）在被 require 时首行 return。
`test/audit/g-meta.js` 的 M9b 会逐个 require 全部脚本并断言「加载后仍能继续执行」，缩进的 `process.exit` 与顶层 `main()` 都会被抓出来。M9c 再补静态面：顶层 `require` 外部包（如 `esbuild`）必须惰性加载、顶层 `require` 指向未入库的 `dist/` 产物必须进 `main()`——这两类只在 CI 干净检出里才炸（`npm ci --ignore-scripts` 无 esbuild 二进制、`dist/` 不在库里），本地有产物时 M9b 照样绿。

## 七、常用命令

```bash
node scripts/build-source.js             # 重建 lx-source.js（改 src/ 后必跑）
node scripts/verify-bundle.js            # 产物门禁 B1~B8
node scripts/source-inventory.js         # 源预算 19/19/0 与退役源检查
node scripts/probe.js                    # 全端点探测（会改 README，pull 前先 git checkout -- 这三个文件）
node scripts/probe.js --selftest-duration # 时长解析自检 4/4，不联网
node scripts/health-daily.js             # 生成当日健康日报
node scripts/self-check.js               # 发布前自检
node scripts/docs-audit.js --dry-run     # 文档一致性只读检查
node scripts/docs-audit.js               # 自动修数字（改完记得 git diff）
node scripts/dump-chain.js --json        # 链序变更后重生成 golden
```

## 九、v9 拆包门禁（只读，不碰产物）

| 脚本 | 职责 | 触发 | 副作用 |
|---|---|---|---|
| `api-surface.js` (178) | E0 契约面提取/比对：静态解析导出面（27）/ `__debug`（85）/ 错误码（18）/ 事件字段（12）/ 快照键（6），基线 `test/fixtures/api-surface.json`；拆包前后必须逐项一致 | `npm run api-surface` / 拆包每刀 | 默认只读；`--write` 改 fixture |
| `equiv-snapshot.js` (216) | E1 行为等价快照：固定 mock 宿主 + 60 歌 × 6 平台 × 4 档 = 1440 例，录 URL/错误码指纹。`--fast --sample 5` 走正常面 120 例（实测 1s）；全量含故障面约 878s，只给段末用 | 拆包每刀（抽样）/ 段末（全量） | `--write` 改 `test/fixtures/equiv-baseline.json` |
| `v9-gate.sh` (75) | v9 分组门禁 runner（v9.1-b）：`--group fast` = E0+L 分层+C2（0s）；`--group core`（默认）= fast + E1 抽样100 + E3 round3 + X 跨仓版本 + C1 App 契约（36s）；`--group stress` = core + E1 全量 + round4；`--full` 等价 stress | `npm run gate:v9` | 只读；C1 会 cd App 仓跑契约脚本 |
| `ref-closure.js` (183) | 引用闭包地图（v9.0 拆包选批依据）：静态抽顶层定义的块范围 + 出边/入边/是否用公共层，输出枢纽 top15、叶子、近叶子；`--write` 写 `docs/V9_MODULE_MAP.md` | `npm run ref-map` / 拆包选批前 | 默认只读；`--write` 改 `docs/V9_MODULE_MAP.md` |
| `lib/pdone-map.js` (13) | v9.11.0 `PDONE_TO_LOCAL` 单一映射（pdone 源名 → 本仓 provider id），`ecosystem-scan.js` 与 `source-pipeline.js` 共用；只读常量，避免两份映射漂移 | 被两脚本 require | 无 |
| `lib/playable.js` (17) | **v10.10.0 可播口径单一真相**：`isPlayableLabel`（200/206 + 音频/octet-stream 或显式魔数标签；拒绝 HTML/404 假绿） | `health-daily.js` 与 `lifecycle-auto.js` require | 无 |
| `lib/js-block.js` (190) | v9.0 拆包切块共享库（**`scripts/lib/` 子目录，不计入顶层 24 个台账**）：`scanToClose` / `blockEnd` / `findDef` / `topDefs` / `parseExports` / `assertParseable`，内置字符串·模板·注释·正则感知 + 默认参数保护 + esbuild 单块 parse 自检 | 被 `/tmp` 迁移脚本与拆包流程 `require` | 纯只读：不写文件、不打网络、不退出 |
