#!/usr/bin/env node
/**
 * v8.10.5 巡检告警正文生成器。
 *
 * 读 health-daily 输出的机器可读汇总（<date>.json），生成 GitHub Issue 正文。
 * 「需处理」为空时输出空内容并退出 0 —— CI 侧据此判断是否要开 Issue，避免无意义刷屏。
 *
 * 用法：node scripts/health-alert.js docs/health-daily/2026-11-08.json
 */
const fs = require('fs');

// v8.15.1（R15）：本脚本是纯 CLI（读 argv、多处 process.exit）。被 require 时必须立刻返回，
// 否则 require 它的一方会被这里按自己的 argv 判死（D-16 同类：脚本静默杀掉调用方）。
if (require.main !== module) {
  module.exports = { clean };
  return;
}

const p = process.argv[2];
// v8.10.5：缺参数/文件不存在**不是"无需告警"**，而是异常（当日日报没生成）。
// 旧实现 exit 0 静默，叠加 CI 的 `|| true` 会让"日报没生成"整条链路无任何信号（V5/V23）。
function clean(s) { return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|'); }
if (!p) { console.error('用法: node scripts/health-alert.js <health-daily/YYYY-MM-DD.json>'); process.exit(1); }
if (!fs.existsSync(p)) {
  console.error(`汇总文件不存在: ${p} —— 当日 health-daily 很可能没跑成功（这是异常，不是"无需告警"）`);
  process.exit(1);
}

let d;
try {
  d = JSON.parse(fs.readFileSync(p, 'utf8'));
} catch (e) {
  console.error(`汇总文件解析失败: ${e.message}`);
  process.exit(1);
}
// 结构校验：handle 必须是数组；否则是生成器出问题，不能照常发告警（旧实现会输出一堆 undefined 并建垃圾 Issue）
if (!Array.isArray(d.handle)) {
  console.error(`汇总结构异常：handle 不是数组（实际 ${typeof d.handle}），拒绝生成告警`);
  process.exit(1);
}
// v10.10.0：生命周期自动裁决改单草案也可触发告警（只告警，不改 manifest）
const lifecycleAuto = d.lifecycleAuto && typeof d.lifecycleAuto === 'object' ? d.lifecycleAuto : null;
const lifecycleItems = lifecycleAuto && Array.isArray(lifecycleAuto.items) ? lifecycleAuto.items : [];
if (!d.handle.length && !lifecycleItems.length) process.exit(0);

const L = [];
L.push(`# 巡检告警 ${clean(d.date) || '(日期缺失)'}`);
L.push('');
L.push('> 由每日端点巡检自动生成。端点部分只对**启用中**的源告警；生命周期部分只列出可执行改单草案（**不改 manifest**，需人工复核后合入）。');
L.push('> 本告警回答"端点还活不活着 + 生命周期裁决"，能不能真出链需 `node scripts/source-audit.js` 复核。');
L.push('');

if (d.handle.length) {
  L.push(`## 需处理 ${d.handle.length} 条`);
  L.push('');
  for (const h of d.handle) {
    const id = h.sources && h.sources.length ? h.sources[0] : h.label;
    L.push(`- **${clean(h.label)}**：成功率 ${h.rate}%（${h.total} 样本），连续失败 ${h.consecutiveFail} 天`);
    L.push(`  - 端点：\`${clean(h.url).slice(0, 90)}\``);
    L.push(`  - 最近原因：${clean(h.reason) || '-'}`);
    if (h.kind === 'payload') {
      L.push(`  - 动作：先跑 \`node scripts/source-audit.js\` 确认取链，再决定 \`SOURCE_TOGGLES.${id}: true → false\``);
    } else {
      L.push(`  - 动作：改 \`SOURCE_TOGGLES.${id}: true → false\``);
    }
  }
  L.push('');
}

if (lifecycleItems.length) {
  L.push(`## 生命周期自动裁决 ${lifecycleItems.length} 条（改单草案，不改 manifest）`);
  L.push('');
  L.push(`> 证据日 ${clean(lifecycleAuto.anchorDate) || '无'}${lifecycleAuto.stale ? '（证据过期，按口径全部 hold）' : ''}；按 7 日窗口 + 连续失败/通过天数裁决；先跑 \`node scripts/source-audit.js\` 复核，再人工合入。`);
  L.push('');
  for (const it of lifecycleItems) {
    const m = it.metrics || {};
    L.push(`- **[${clean(it.action)}] ${clean(it.id)}**（${clean(it.lifecycle)}${it.defaultEnabled ? '/默认开' : '/默认关'}）：${clean(it.detail || it.reason)}`);
    if (m.hasRows) {
      L.push(`  - 证据：7 日 ${m.okRows}/${m.totalRows}（${m.successRate === null ? '-' : m.successRate + '%'}，${m.sampleDays} 天），连续失败 ${m.failStreakDays} 天 / 连续通过 ${m.passStreakDays} 天，末码 ${clean(m.lastCode) || '-'}`);
    }
    if (it.next) L.push(`  - 动作：${clean(it.next)}`);
  }
  L.push('');
}

L.push('## 今日变化');
L.push('');
if (d.changes && d.changes.length) {
  for (const c of d.changes) L.push(`- ${c}`);
} else {
  L.push('无');
}
L.push('');
L.push(`完整日报：\`docs/health-daily/${d.date}.md\``);
L.push('');
console.log(L.join('\n'));
