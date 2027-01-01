#!/usr/bin/env node
/**
 * v10.14.0 结构治理回归：25-handlers 收口注册表 + provider handler 拆分到 src/handlers/*。
 * 零外网：只读源码/模块导出；行为回归由既有 mock 测试覆盖。
 */
'use strict'
const fs = require('fs')
const path = require('path')
const assert = require('assert')
const vm = require('vm')
const ROOT = path.resolve(__dirname, '..', '..')
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')
let pass = 0
let fail = 0
const run = (id, fn) => {
  try { fn(); pass++; console.log(`  ✓ [${id}]`) } catch (e) { fail++; console.error(`  ✗ [${id}]\n    ${e.message}`) }
}

run('V1014-1 25-handlers 只保留注册表（≤220 行，无 provider 实现函数）', () => {
  const s = read('src/core/25-handlers.js')
  assert.ok(s.split('\n').length <= 220, `25-handlers 行数 ${s.split('\n').length} > 220`)
  for (const fn of ['helloworldKwGetUrl', 'qishuiFallbackGetUrl', 'xinghaiBackendGetUrl', 'kugouOfficialGetUrl']) {
    assert.ok(!new RegExp(`(?:async\\s+)?function\\s+${fn}\\b`).test(s), `${fn} 实现仍在 25-handlers`)
  }
})

run('V1014-2 handler 模块 19 个（17 provider + shared/runtime）且分层存在', () => {
  const dir = path.join(ROOT, 'src/handlers')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()
  assert.ok(files.includes('shared.js') && files.includes('runtime.js'))
  assert.ok(files.length >= 19, `handler 文件数 ${files.length} < 19`)
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8')
    assert.doesNotThrow(() => new vm.Script(src, { filename: f }), `${f} 语法错误`)
    assert.ok(/module\.exports\s*=/.test(src), `${f} 缺 module.exports`)
  }
})

run('V1014-3 每个 generated handler 都有可解析实现（suyin 包装 + kuwoOfficial 核心）', () => {
  const gen = require(path.join(ROOT, 'src/providers/generated.js'))
  const dir = path.join(ROOT, 'src/handlers')
  const corpus = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + '\n' + read('src/core/24-kuwo-official.js')
  for (const [id, name] of Object.entries(gen.handlerNames)) {
    if (id === 'suyinKuwo') continue
    assert.ok(new RegExp(`(?:async\\s+)?function\\s+${name}\\b|const\\s+${name}\\s*=|${name}\\s*:`).test(corpus), `${id} -> ${name} 缺少实现`)
  }
})

run('V1014-4 25-handlers 兼容导出面保持且 SOURCE_HANDLERS 19 源', () => {
  const s = read('src/core/25-handlers.js')
  const gen = require(path.join(ROOT, 'src/providers/generated.js'))
  assert.strictEqual(gen.order.length, 19)
  const exp = s.slice(s.indexOf('module.exports = {'))
  for (const k of ['provider', 'helloworldKwGetUrl', 'qishuiFallbackGetUrl', 'miguSearchSong', 'miguRewriteQualityUrl', 'providerQualitys', 'resolveColdStartTimeout', 'trialMarkOf', 'assertDeliverableUrl', 'notAudioError']) {
    assert.ok(new RegExp(`\\b${k}\\b`).test(exp), `缺少兼容导出 ${k}`)
  }
  assert.ok(/Object\.assign\(HANDLER_REGISTRY, SOURCE_HANDLERS\)/.test(s), '缺少 HANDLER_REGISTRY 填充')
})

run('V1014-5 架构文档登记 src/handlers 分层与当前版本', () => {
  const s = read('docs/ARCHITECTURE.md')
  assert.ok(s.includes('src/handlers/'), 'ARCHITECTURE 未登记 src/handlers/')
  assert.ok(s.includes('v10.14.0'), 'ARCHITECTURE 未登记 v10.14.0 收口')
})

console.log(`\n===== V1014 结构治理：${pass} 通过 / ${fail} 失败 =====`)
if (require.main === module) process.exit(fail ? 1 : 0)
