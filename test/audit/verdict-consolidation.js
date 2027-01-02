#!/usr/bin/env node
/**
 * v9.9.1 裁决层收口回归（2026-12-19）
 *
 * 校验原散落在 09-match / 22-chain / 19-dispatch / 07-net 的纯策略已统一归口到 05-verdict：
 *   - codeRank / strongestEvidence / classifyQualityFailureCode / qualityCeilingReasonForCodes
 *   - adjudicateAttempts / admissionLedger / allFailCacheTtl / failCacheTtlForCode / isDefinitiveNoMatch
 *   - classifyFragmentCandidate / evaluateFragmentFallback（B 方案试听兜底判据，含 30s 下限语义）
 *   - isPreviewExemptQuality / isPreviewCooldownActive / shouldFilterKnownFragmentSources（128k 保底豁免）
 * 全部断言纯函数行为，零外网、零计时依赖。
 */
'use strict'

const path = require('path')
const ROOT = path.resolve(__dirname, '..', '..')
const { createHost } = require(path.join(ROOT, 'tools', 'live', 'host.js'))
createHost({ failCacheNotFoundMs: 7200000, failCacheExpiredMs: 120000, allFailShortTtlMs: 25000, fragmentFallbackMinSec: 30 })

const v = require(path.join(ROOT, 'src', 'core', '05-verdict.js'))
const match = require(path.join(ROOT, 'src', 'core', '09-match.js'))
const chain = require(path.join(ROOT, 'src', 'core', '22-chain.js'))
const EC = require(path.join(ROOT, 'src', 'core', '02-error-codes.js')).ERROR_CODES

let checks = 0
let fail = 0
const rec = (id, name, ok, detail) => {
  checks++
  if (!ok) fail++
  console.log(`${ok ? '✓' : '✗'} [${id}] ${name}${ok || !detail ? '' : ' — ' + detail}`)
}
const eq = (id, name, got, want) => rec(id, name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)} want=${JSON.stringify(want)}`)

// —— 码序 / 证据强度 / 质量失败分类 ——
eq('C1', 'codeRank：交付类 3 / 业务类 2 / 网络类 1 / 未知 1', [v.codeRank(EC.NOT_AUDIO), v.codeRank(EC.NOT_FOUND), v.codeRank(EC.RATE_LIMIT), v.codeRank('WHATEVER')], [3, 2, 1, 1])
eq('C2', 'strongestEvidence：取最强证据，空列表 none', [v.strongestEvidence(['none', 'weak', 'strong', 'medium']), v.strongestEvidence(['weak', 'bogus']), v.strongestEvidence([])], ['strong', 'weak', 'none'])
eq('C3', 'classifyQualityFailureCode：五类映射', [
  v.classifyQualityFailureCode(EC.RATE_LIMIT), v.classifyQualityFailureCode(EC.NOT_FOUND), v.classifyQualityFailureCode(EC.PREVIEW_FRAGMENT),
  v.classifyQualityFailureCode(EC.NOT_AUDIO), v.classifyQualityFailureCode(EC.NETWORK_TIMEOUT), v.classifyQualityFailureCode(''),
], ['rate_limit', 'business', 'business', 'delivery', 'transient', 'unknown'])
eq('C4', 'qualityCeilingReasonForCodes：优先级 business>delivery/transient>rate_limit>unknown', [
  v.qualityCeilingReasonForCodes([EC.NOT_FOUND, EC.RATE_LIMIT]), v.qualityCeilingReasonForCodes([EC.NOT_AUDIO]),
  v.qualityCeilingReasonForCodes([EC.RATE_LIMIT]), v.qualityCeilingReasonForCodes([EC.SERVER_ERROR]), v.qualityCeilingReasonForCodes([]),
], ['definitive', 'transient', 'rate_limit', 'transient', 'unknown'])

// —— 代表码仲裁 & 记账账本 ——
{
  const a = v.adjudicateAttempts([{ code: EC.NOT_FOUND, evidence: 'strong' }, { code: EC.PREVIEW_FRAGMENT, evidence: 'medium', reason: '片段' }])
  eq('C5', 'adjudicateAttempts：交付类优先，证据取最强，FRAGMENT 可交付', [a.code, a.verdict, a.evidence, a.deliverable, a.reason], [EC.PREVIEW_FRAGMENT, 'FRAGMENT', 'strong', true, '片段'])
  const b = v.adjudicateAttempts([{ code: EC.NOT_FOUND, evidence: 'weak' }, { code: EC.NETWORK_ERROR, evidence: 'strong' }])
  eq('C5b', 'adjudicateAttempts：业务类压过网络类', [b.code, b.verdict, b.deliverable], [EC.NOT_FOUND, 'BUSINESS', false])
  const c = v.adjudicateAttempts([])
  eq('C5c', 'adjudicateAttempts：空 attempts 回落 NETWORK_ERROR/TRANSIENT', [c.code, c.verdict, c.evidence, c.deliverable], [EC.NETWORK_ERROR, 'TRANSIENT', 'none', false])
  const pass = v.admissionLedger('PASS', null, 'strong')
  eq('C6', 'admissionLedger：PASS=success/0 TTL 不摘除', [pass.ttlMs, pass.health, pass.resolveDead, pass.playDead], [0, 'success', false, false])
  const frag = v.admissionLedger('FRAGMENT', EC.PREVIEW_FRAGMENT, 'strong')
  eq('C6b', 'admissionLedger：FRAGMENT 30s businessFail 不摘除', [frag.ttlMs, frag.health, frag.resolveDead], [30000, 'businessFail', false])
  const trans = v.admissionLedger('TRANSIENT', EC.NETWORK_ERROR, 'strong')
  eq('C6c', 'admissionLedger：TRANSIENT(strong) 才 bump resolveDead', [trans.resolveDead, trans.health, trans.ttlMs], [true, 'hardFail', 0])
  const weak = v.admissionLedger('TRANSIENT', EC.NETWORK_ERROR, 'medium')
  eq('C6d', 'admissionLedger：medium 证据不摘除（I6）', [weak.resolveDead, weak.playDead, weak.ttlMs], [false, false, 0])
  const nf = v.admissionLedger('BUSINESS', EC.NOT_FOUND, 'strong')
  eq('C7', 'admissionLedger：NOT_FOUND 走 failCacheNotFoundMs 配置', nf.ttlMs, 7200000)
  const le = v.admissionLedger('BUSINESS', EC.LINK_EXPIRED, 'strong')
  eq('C7b', 'admissionLedger：LINK_EXPIRED 走 failCacheExpiredMs 且不放大', le.ttlMs, 120000)
  const leWeak = v.admissionLedger('BUSINESS', EC.LINK_EXPIRED, 'weak')
  eq('C7c', 'admissionLedger：非 strong 证据 TTL 封顶 60s', leWeak.ttlMs, 60000)
  const nfWeak = v.admissionLedger('BUSINESS', EC.NOT_FOUND, 'weak')
  eq('C7d', 'admissionLedger：NOT_FOUND 非 strong 也封顶 60s', nfWeak.ttlMs, 60000)
}
eq('C8', 'allFailCacheTtl：0→短缓存配置；非 0 沿用；缺省回落 fallback', [v.allFailCacheTtl(0, 300000), v.allFailCacheTtl(3600000, 300000), v.allFailCacheTtl(undefined, 300000)], [25000, 3600000, 300000])
eq('C9', 'failCacheTtlForCode：两处 cfg 覆盖 + 码表 + undefined', [
  v.failCacheTtlForCode(EC.NOT_FOUND), v.failCacheTtlForCode(EC.LINK_EXPIRED), v.failCacheTtlForCode(EC.PREVIEW_FRAGMENT),
  v.failCacheTtlForCode(EC.TRUNCATED_MEDIA), v.failCacheTtlForCode('UNKNOWN_CODE'),
  v.failCacheTtlForCode(EC.NOT_FOUND, { failCacheNotFoundMs: 777 }),
], [7200000, 120000, 30000, 0, undefined, 777])
eq('C10', 'isDefinitiveNoMatch：仅 NOT_FOUND / MISMATCH / PARAM_ERROR', [
  v.isDefinitiveNoMatch({ code: EC.NOT_FOUND }), v.isDefinitiveNoMatch({ message: 'SONG_MISMATCH: 错歌' }),
  v.isDefinitiveNoMatch({ code: EC.PARAM_ERROR }), v.isDefinitiveNoMatch({ code: EC.SERVER_ERROR }),
], [true, true, true, false])

// —— 试听片段兜底判据（B 方案） ——
{
  const now = 1000000
  const TTL = 600000
  const mk = (o) => Object.assign({ source: 'su', ts: now - 1000, dur: 40, quality: 'flac', url: 'http://u', name: 'n' }, o)
  const st = (o, opts) => v.classifyFragmentCandidate(mk(o), Object.assign({ now, ttlMs: TTL, minSec: 30 }, opts))
  eq('F1', 'classifyFragmentCandidate：accept / too-short / expired / disabled', [
    st({}), st({ dur: 12 }), st({ ts: now - TTL - 1 }), st({ source: '' }),
  ], ['accept', 'too-short', 'expired', 'disabled'])
  eq('F2', 'classifyFragmentCandidate：未知时长不设限；minSec=0 关闭下限；边界值放行；直链签名临近过期丢弃', [
    st({ dur: null }), st({ dur: 12 }, { minSec: 0 }), st({ dur: 30 }), st({ ts: now - TTL }), st({}, { sourceEnabled: false }),
    st({ expiresAt: now - 1 }), st({ expiresAt: now + 4000 }), st({ expiresAt: now + 6000 }),
  ], ['accept', 'accept', 'accept', 'accept', 'disabled', 'expired', 'expired', 'accept'])
  const r = v.evaluateFragmentFallback([
    { key: 'q128', entry: mk({ quality: '320k' }) },
    { key: 'qflac', entry: mk({ quality: 'flac' }) },
    { key: 'short', entry: mk({ dur: 12 }) },
    { key: 'off', entry: mk({ source: 'off' }) },
    { key: 'old', entry: mk({ ts: now - TTL - 1 }) },
  ], { enabled: true, now, ttlMs: TTL, minSec: 30, rankOf: e => (e.quality === 'flac' ? 4 : 3), sourceEnabled: id => id !== 'off' })
  eq('F3', 'evaluateFragmentFallback：按音质选优 + 计数 + dropped 列表', [r.candidate && r.candidate.quality, r.tooShort, r.acceptedCount, r.dropped], ['flac', 1, 2, ['off', 'old']])
  const r0 = v.evaluateFragmentFallback([{ key: 'a', entry: mk({}) }], { enabled: false, now, ttlMs: TTL, minSec: 30 })
  eq('F4', 'evaluateFragmentFallback：开关关闭 → 不交付、不删缓存', [r0.candidate, r0.dropped.length, r0.disabled], [null, 0, true])
  const rShortOnly = v.evaluateFragmentFallback([{ key: 'short', entry: mk({ dur: 12 }) }], { enabled: true, now, ttlMs: TTL, minSec: 30 })
  eq('F5', 'evaluateFragmentFallback：全是短片段 → 无候选但 tooShort 计数', [rShortOnly.candidate, rShortOnly.tooShort, rShortOnly.dropped.length], [null, 1, 0])
  const rUnknown = v.evaluateFragmentFallback([{ key: 'u', entry: mk({ dur: null }) }], { enabled: true, now, ttlMs: TTL, minSec: 30 })
  eq('F6', 'evaluateFragmentFallback：时长未知（dur:null）仍可交付', [rUnknown.candidate && rUnknown.candidate.url, rUnknown.acceptedCount], ['http://u', 1])
}

// —— 128k 保底豁免（预览守卫） ——
eq('P1', 'isPreviewExemptQuality：仅 128k（大小写归一）', [v.isPreviewExemptQuality('128k'), v.isPreviewExemptQuality('128K'), v.isPreviewExemptQuality('320k'), v.isPreviewExemptQuality('')], [true, true, false, false])
eq('P2', 'isPreviewCooldownActive：非 128k 且未到期才生效', [
  v.isPreviewCooldownActive(10001, '320k', 10000), v.isPreviewCooldownActive(10001, '128k', 10000),
  v.isPreviewCooldownActive(10000, '320k', 10000), v.isPreviewCooldownActive(undefined, '320k', 10000),
], [true, false, false, false])
eq('P3', 'shouldFilterKnownFragmentSources：非 128k + 多源 + 开关开', [
  v.shouldFilterKnownFragmentSources('320k', 2, { enabled: true }), v.shouldFilterKnownFragmentSources('128k', 2, { enabled: true }),
  v.shouldFilterKnownFragmentSources('320k', 1, { enabled: true }), v.shouldFilterKnownFragmentSources('320k', 2, { enabled: false }),
], [true, false, false, false])

// —— 归口防回退：旧模块只做 re-export，不再保留第二份实现 ——
const fs = require('fs')
const src05 = fs.readFileSync(path.join(ROOT, 'src', 'core', '05-verdict.js'), 'utf8')
const src09 = fs.readFileSync(path.join(ROOT, 'src', 'core', '09-match.js'), 'utf8')
const src22 = fs.readFileSync(path.join(ROOT, 'src', 'core', '22-chain.js'), 'utf8')
rec('R1', '09-match 不再重复定义 codeRank/strongestEvidence/classifyQualityFailureCode', !/function classifyQualityFailureCode|function strongestEvidence|const codeRank =/.test(src09))
rec('R2', '22-chain 不再重复定义 admissionLedger/isDefinitiveNoMatch', !/function admissionLedger|function isDefinitiveNoMatch/.test(src22))
rec('R3', '09-match / 22-chain 导出与 05-verdict 同一实现（防双份真相）',
  match.codeRank === v.codeRank && match.strongestEvidence === v.strongestEvidence && match.classifyQualityFailureCode === v.classifyQualityFailureCode
  && chain.admissionLedger === v.admissionLedger && chain.isDefinitiveNoMatch === v.isDefinitiveNoMatch)
rec('R4', '05-verdict 保留 P6f 静态锚点（f.dur / minFragSec）', src05.includes('typeof f.dur === "number"') && src05.includes('f.dur < minFragSec'))
rec('R5', '07-net 不再内联 NOT_FOUND/LINK_EXPIRED 的 TTL 分支', !/entry\.code === ERROR_CODES\.NOT_FOUND/.test(fs.readFileSync(path.join(ROOT, 'src', 'core', '07-net.js'), 'utf8')) && fs.readFileSync(path.join(ROOT, 'src', 'core', '07-net.js'), 'utf8').includes('failCacheTtlForCode'))

console.log(`\n${fail ? 'FAIL' : 'PASS'} (${checks} checks, ${fail} failures)`)
if (fail) process.exitCode = 1
if (require.main === module) process.exit(fail ? 1 : 0)
