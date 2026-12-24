#!/usr/bin/env node
/**
 * scripts/source-pipeline.js —— v9.11.0 源发现 / 复活 / 转正 / 维护统一流水线
 *
 * 真源：src/providers/index.js 的 manifest（lifecycle / defaultEnabled / reviewAt / reviewEveryDays）。
 * 可选合并 ecosystem-scan --json 的候选清单，输出四类可执行队列 + 拒绝留档：
 *   discover  新候选（未接入）→ candidate-audit → 真实取链/Range → 登记 manifest
 *   resurrect active 但默认关闭的暂停源 → 复核并决定是否改回 defaultEnabled
 *   promote   probation 观察源 → 达标后转 active
 *   maintain  active 且默认开启的在线源 → 按 reviewAt + reviewEveryDays 滚动复核
 *   rejected  已判否 / 已有映射 / 上游失效（不投入）
 *
 * 用法：
 *   node scripts/source-pipeline.js
 *   node scripts/source-pipeline.js --json
 *   node scripts/source-pipeline.js --ecosystem /tmp/ecosystem.json --now 2026-12-19
 *
 * 无网络、无第三方依赖、require 时不启动定时器。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const manifestDefault = require('../src/providers/index.js');
const { PDONE_TO_LOCAL } = require('./lib/pdone-map.js');

const DAY_MS = 24 * 3600 * 1000;

function toMs(now) {
  if (now === undefined || now === null) return Date.now();
  if (now instanceof Date) return now.getTime();
  if (typeof now === 'number') return now;
  const ms = Date.parse(String(now));
  if (!Number.isFinite(ms)) throw new Error(`无效 now：${String(now)}`);
  return ms;
}

function isoDate(ms) { return new Date(ms).toISOString().slice(0, 10); }

function reviewState(provider, nowMs) {
  const at = provider.reviewAt ? Date.parse(`${provider.reviewAt}T00:00:00Z`) : NaN;
  const every = Number(provider.reviewEveryDays);
  if (!Number.isFinite(at) || !(every > 0)) {
    return { status: 'unscheduled', dueAt: null, overdueDays: 0, daysUntilDue: null };
  }
  const dueMs = at + every * DAY_MS;
  if (nowMs >= dueMs) {
    return { status: 'due', dueAt: isoDate(dueMs), overdueDays: Math.floor((nowMs - dueMs) / DAY_MS), daysUntilDue: 0 };
  }
  return {
    status: 'scheduled',
    dueAt: isoDate(dueMs),
    overdueDays: 0,
    daysUntilDue: Math.ceil((dueMs - nowMs) / DAY_MS),
  };
}

const PRIORITY = { due: 0, scheduled: 1, unscheduled: 2 };

function stateItem(provider, action, nowMs, next) {
  const rv = reviewState(provider, nowMs);
  return {
    action,
    id: provider.id,
    name: provider.name || provider.id,
    lifecycle: provider.lifecycle,
    defaultEnabled: !!provider.defaultEnabled,
    platforms: provider.platforms || [],
    reviewAt: provider.reviewAt || null,
    reviewEveryDays: provider.reviewEveryDays || null,
    reviewStatus: rv.status,
    dueAt: rv.dueAt,
    overdueDays: rv.overdueDays,
    daysUntilDue: rv.daysUntilDue,
    next,
  };
}

function byPriority(a, b) {
  const pa = PRIORITY[a.reviewStatus] ?? 9;
  const pb = PRIORITY[b.reviewStatus] ?? 9;
  if (pa !== pb) return pa - pb;
  return String(a.id || a.pdoneName || '').localeCompare(String(b.id || b.pdoneName || ''));
}

function buildPipeline(options = {}) {
  const manifest = Array.isArray(options.manifest) ? options.manifest : manifestDefault.all;
  const ecosystem = options.ecosystem || null;
  const nowMs = toMs(options.now);
  const today = isoDate(nowMs);
  const ids = new Set(manifest.map(p => p.id));

  const resurrect = [];
  const promote = [];
  const maintain = [];
  for (const p of manifest) {
    if (p.lifecycle === 'probation') {
      promote.push(stateItem(p, 'promote', nowMs,
        `node scripts/source-audit.js --include-probation；node scripts/lifecycle-auto.js --json 自动裁决转正/续期/退役 → 转正后改 src/providers/${p.id}.js lifecycle=active 并同步 SOURCE_TOGGLES`));
    } else if (p.lifecycle === 'active' && p.defaultEnabled === false) {
      resurrect.push(stateItem(p, 'resurrect', nowMs,
        `node scripts/lifecycle-auto.js --json 看恢复裁决；复核上游恢复后改 src/providers/${p.id}.js defaultEnabled=true → npm run manifest:gen 重生 SOURCE_TOGGLES`));
    } else if (p.lifecycle === 'active') {
      maintain.push(stateItem(p, 'maintain', nowMs,
        '按 reviewEveryDays 复核端点/取链/Range；到期前用 source-audit.js 实测并更新 reviewAt；持续失败/恢复用 node scripts/lifecycle-auto.js 自动裁决'));
    }
  }

  const discover = [];
  const rejected = [];
  const seenDiscover = new Set();
  if (ecosystem && typeof ecosystem === 'object') {
    for (const c of (ecosystem.newCandidates || [])) {
      const pdoneName = String(c && c.pdoneName || '').trim();
      if (!pdoneName) continue;
      const mapped = PDONE_TO_LOCAL[pdoneName] || (ids.has(pdoneName) ? pdoneName : null);
      if (mapped) {
        rejected.push({
          action: 'rejected', pdoneName, status: c.status || null,
          reason: PDONE_TO_LOCAL[pdoneName] ? 'already-mapped' : 'already-present',
          mappedTo: mapped, verdict: c.note || '已接入/已有映射，不作为新候选',
        });
        continue;
      }
      if (seenDiscover.has(pdoneName)) continue;
      seenDiscover.add(pdoneName);
      discover.push({
        action: 'discover', id: null, pdoneName, status: c.status || null,
        reason: 'ecosystem-new-candidate',
        next: 'node scripts/source-intake.js <脚本路径|URL> → 准入闸门/冲突/名额体检 → 真实取链 + CDN Range 206 + 魔数/码率校验 → 通过后登记 src/providers/',
        note: c.note || '',
      });
    }
    for (const d of (ecosystem.decided || [])) {
      const pdoneName = String(d && d.pdoneName || '').trim();
      if (!pdoneName) continue;
      rejected.push({
        action: 'rejected', pdoneName, status: d.status || null,
        reason: 'decided', verdict: d.verdict || d.note || '已判否留档',
      });
    }
    for (const x of (ecosystem.deadUpstream || [])) {
      const pdoneName = String(x && x.pdoneName || '').trim();
      if (!pdoneName) continue;
      rejected.push({
        action: 'rejected', pdoneName, status: x.status || null,
        reason: 'upstream-dead', verdict: 'pdone 上游失效/异常，不投入',
      });
    }
  }

  resurrect.sort(byPriority);
  promote.sort(byPriority);
  maintain.sort(byPriority);
  discover.sort(byPriority);
  rejected.sort(byPriority);
  const dueTotal = [...resurrect, ...promote, ...maintain].filter(x => x.reviewStatus === 'due').length;
  return {
    generatedAt: new Date(nowMs).toISOString(),
    today,
    manifestCount: manifest.length,
    ecosystemScannedAt: ecosystem && ecosystem.scannedAt || null,
    summary: {
      discover: discover.length,
      resurrect: resurrect.length,
      promote: promote.length,
      maintain: maintain.length,
      rejected: rejected.length,
      reviewDue: dueTotal,
    },
    discover,
    resurrect,
    promote,
    maintain,
    rejected,
  };
}

function renderText(r) {
  const lines = [];
  lines.push(`===== 源流水线（${r.today}）=====`);
  lines.push(`manifest ${r.manifestCount} 个源 | discover ${r.summary.discover} / resurrect ${r.summary.resurrect} / promote ${r.summary.promote} / maintain ${r.summary.maintain} / rejected ${r.summary.rejected} | 复核到期 ${r.summary.reviewDue}`);
  lines.push('');
  const block = (title, arr, fmt) => {
    lines.push(`${title}（${arr.length}）`);
    if (!arr.length) lines.push('   （无）');
    for (const x of arr) lines.push('   - ' + fmt(x));
    lines.push('');
  };
  const reviewTag = x => `复核:${x.reviewStatus}${x.dueAt ? `(${x.dueAt}${x.reviewStatus === 'due' ? `,逾期${x.overdueDays}天` : `,剩${x.daysUntilDue}天`})` : ''}`;
  block('① discover 新候选', r.discover, x => `${x.pdoneName}（${x.status || '未知'}）→ ${x.next}`);
  block('② resurrect 可复活/重启（active 默认关闭）', r.resurrect, x => `${x.id}（${x.name}）${reviewTag(x)} → ${x.next}`);
  block('③ promote 观察源（probation）', r.promote, x => `${x.id}（${x.name}）${reviewTag(x)} → ${x.next}`);
  block('④ maintain 在线源', r.maintain, x => `${x.id}（${x.name}）${reviewTag(x)}`);
  block('⑤ rejected 留档', r.rejected, x => `${x.pdoneName}（${x.status || '未知'}）[${x.reason}] ${x.verdict || ''}`);
  return lines.join('\n');
}

function parseArgs(argv) {
  const out = { json: false, ecosystem: null, now: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--ecosystem') {
      if (!argv[i + 1]) throw new Error('--ecosystem 需要文件路径');
      out.ecosystem = argv[++i];
    } else if (a.startsWith('--ecosystem=')) out.ecosystem = a.slice('--ecosystem='.length);
    else if (a === '--now') {
      if (!argv[i + 1]) throw new Error('--now 需要 YYYY-MM-DD');
      out.now = argv[++i];
    } else if (a.startsWith('--now=')) out.now = a.slice('--now='.length);
    else throw new Error(`未知参数：${a}`);
  }
  if (out.now !== null && !/^\d{4}-\d{2}-\d{2}$/.test(out.now)) throw new Error('--now 必须为 YYYY-MM-DD');
  return out;
}

function main(argv) {
  try {
    const args = parseArgs(argv);
    let ecosystem = null;
    if (args.ecosystem) ecosystem = JSON.parse(fs.readFileSync(path.resolve(args.ecosystem), 'utf8'));
    const result = buildPipeline({ ecosystem, now: args.now });
    if (args.json) process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    else console.log(renderText(result));
    return 0;
  } catch (e) {
    process.stderr.write(`源流水线失败: ${e && e.message ? e.message : String(e)}\n`);
    return 1;
  }
}

module.exports = { buildPipeline, reviewState, renderText, parseArgs, main, PDONE_TO_LOCAL };

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}
