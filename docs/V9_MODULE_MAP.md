# v9.0 模块迁移地图（引用闭包静态分析）

> 由 `node scripts/ref-closure.js --write` 生成，随代码变动需重跑。
> 口径：剥离注释后的**词频级**引用，虚报方向是多算、漏报方向是动态字符串访问。

顶层定义 2 个 / legacy 1214 行 / 已拆公共层 40 个模块

## 枢纽（入度最高，迁移风险最大）
| 定义 | 行数 | 被引用 | 引用别人 | 用公共层 |
|---|---|---|---|---|
| `PROVIDER_CONTRACT` | 1 | 0 | 0 | validateProviderContracts |
| `ENGINE_CAPABILITIES` | 1 | 0 | 0 | probeEngineCapabilities |

## 叶子（出度 0，共 2 个，迁移零连带）
- `PROVIDER_CONTRACT`（1 行，被引用 0）
- `ENGINE_CAPABILITIES`（1 行，被引用 0）

## 近叶子（出度 ≤2，共 0 个，候选批次主体）
