#!/usr/bin/env node
/**
 * v10.5.0 共享基础设施巡检（清单快照 + 可选 DNS 复核 + 域名到期三级预警）
 * 用法：
 *   node scripts/shared-infra-audit.js            # 人读输出（默认只报告，不因 DNS 失败退出）
 *   node scripts/shared-infra-audit.js --json     # 机器可读 JSON
 *   node scripts/shared-infra-audit.js --dns      # 额外对标注的 host 做真实 DNS A 解析并比对快照 IP
 *   node scripts/shared-infra-audit.js --strict   # 一致性错误或域名进入 30 天预警窗时退出码 1
 */
const path = require("path");
const dns = require("dns").promises;
const ROOT = path.join(__dirname, "..");
const generated = require(path.join(ROOT, "src/providers/generated.js"));
const data = require(path.join(ROOT, "src/providers/shared-infrastructure.data.js"));

const JSON_OUT = process.argv.includes("--json");
const DO_DNS = process.argv.includes("--dns");
const STRICT = process.argv.includes("--strict");
const DAY = 24 * 3600 * 1000;
// v10.5.0：30/14/7 天三级预警；临界阈值包含等号（剩 7 天即 critical）
const EXPIRY_THRESHOLDS = { notice: 30, warning: 14, critical: 7 };

function daysUntil(dateStr, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  if (!m) return null;
  const ts = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.floor((ts - now) / DAY);
}

function levelForDays(days) {
  if (days === null || days === undefined) return "unknown";
  if (days < 0) return "expired";
  if (days <= EXPIRY_THRESHOLDS.critical) return "critical";
  if (days <= EXPIRY_THRESHOLDS.warning) return "warning";
  if (days <= EXPIRY_THRESHOLDS.notice) return "notice";
  return "ok";
}

// 供 health-daily 复用：输出每个域名的 daysLeft / alertLevel，alerts 只保留进入 30 天窗口的项。
function evaluateExpiry(snapshot, now = Date.now()) {
  const source = snapshot || {};
  const items = [];
  for (const [domain, info] of Object.entries(source.domainExpiry || data.domainExpiry || {})) {
    const daysLeft = daysUntil(info.expiresAt, now);
    const alertLevel = levelForDays(daysLeft);
    items.push({ domain, expiresAt: info.expiresAt, daysLeft, alertLevel, note: info.note || "" });
  }
  items.sort((a, b) => (a.daysLeft === null ? 1 : b.daysLeft === null ? -1 : a.daysLeft - b.daysLeft));
  return {
    observedAt: source.observedAt || data.observedAt || "",
    thresholds: EXPIRY_THRESHOLDS,
    items,
    alerts: items.filter(x => x.alertLevel !== "ok" && x.alertLevel !== "unknown"),
  };
}

async function main() {
  const snapshot = generated.sharedInfrastructure || { observedAt: "", groups: [], domainExpiry: {} };
  const activeIds = new Set(generated.activeIds || []);
  const warnings = [];
  const hardErrors = [];
  const groups = [];
  for (const g of snapshot.groups || []) {
    const activeSources = (g.sources || []).filter(id => activeIds.has(id));
    const entry = {
      cidr: g.cidr,
      hosts: g.hosts,
      hostSources: g.hostSources || {},
      sources: g.sources,
      activeSources,
      faultDomains: g.faultDomains,
      sharedActive: activeSources.length >= 2,
      note: g.note || "",
    };
    if (!entry.hosts || !Object.keys(entry.hosts).length) { const msg = `${g.cidr}: 无任何命中 host`; warnings.push(msg); hardErrors.push(msg); }
    if (entry.sharedActive) warnings.push(`${g.cidr}: 共享网段关联多个 active 源 ${activeSources.join(", ")}（独立故障域不等于独立基础设施）`);
    if (DO_DNS) {
      const resolved = {};
      for (const host of Object.keys(entry.hosts || {})) {
        try {
          const ips = await dns.resolve4(host);
          resolved[host] = ips;
          const expected = entry.hosts[host];
          if (!ips.includes(expected)) { const msg = `${host}: DNS 解析 ${ips.join(",")} 与快照 ${expected} 不一致`; warnings.push(msg); hardErrors.push(msg); }
        } catch (e) {
          resolved[host] = [];
          const msg = `${host}: DNS 解析失败 ${e.code || e.message}`;
          warnings.push(msg); hardErrors.push(msg);
        }
      }
      entry.resolved = resolved;
    }
    groups.push(entry);
  }
  const evaluated = evaluateExpiry(snapshot);
  const expiry = evaluated.items;
  const alerts = evaluated.alerts;
  for (const a of alerts) warnings.push(`${a.domain}: [${a.alertLevel}] 域名将于 ${a.expiresAt} 到期（剩余 ${a.daysLeft} 天）`);
  const alertCounts = { expired: 0, critical: 0, warning: 0, notice: 0 };
  for (const a of alerts) alertCounts[a.alertLevel] = (alertCounts[a.alertLevel] || 0) + 1;
  const out = { observedAt: snapshot.observedAt || data.observedAt, generatedAt: new Date().toISOString(), thresholds: EXPIRY_THRESHOLDS, groups, expiry, alerts, alertCounts, warnings, hardErrors };
  if (JSON_OUT) console.log(JSON.stringify(out, null, 2));
  else {
    console.log(`共享基础设施快照（观测 ${out.observedAt}）`);
    for (const g of groups) {
      console.log(`- ${g.cidr}  hosts=${Object.keys(g.hosts).join(", ")}  active源=${g.activeSources.join(", ") || "(无)"}  故障域=${g.faultDomains.join(", ")}`);
    }
    console.log("域名到期监控：");
    const badge = { expired: "⛔", critical: "🔴", warning: "🟠", notice: "🟡", ok: "✅", unknown: "❔" };
    for (const e of expiry) console.log(`- ${badge[e.alertLevel] || ""} ${e.domain}  到期 ${e.expiresAt}  剩余 ${e.daysLeft} 天  [${e.alertLevel}]  ${e.note}`);
    for (const w of warnings.filter(x => !/^[^ ]+: \[(expired|critical|warning|notice)\]/.test(x))) console.log(`⚠️ ${w}`);
    console.log(`到期预警：expired=${alertCounts.expired} critical=${alertCounts.critical} warning=${alertCounts.warning} notice=${alertCounts.notice}`);
  }
  if (STRICT && (hardErrors.length || alerts.length)) process.exitCode = 1;
}

if (require.main === module) main().catch(e => { console.error(e && e.stack || e); process.exit(1); });
module.exports = { daysUntil, levelForDays, evaluateExpiry, EXPIRY_THRESHOLDS };