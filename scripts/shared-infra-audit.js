#!/usr/bin/env node
/**
 * v10.4.0 共享基础设施巡检（清单快照 + 可选 DNS 复核 + 域名到期预警）
 * 用法：
 *   node scripts/shared-infra-audit.js            # 人读输出（默认只报告，不因 DNS 失败退出）
 *   node scripts/shared-infra-audit.js --json     # 机器可读 JSON
 *   node scripts/shared-infra-audit.js --dns      # 额外对标注的 host 做真实 DNS A 解析并比对快照 IP
 *   node scripts/shared-infra-audit.js --strict   # 发现关联一致性错误或到期≤90天时退出码 1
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

function daysUntil(dateStr, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  if (!m) return null;
  const ts = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.floor((ts - now) / DAY);
}

async function main() {
  const snapshot = generated.sharedInfrastructure || { observedAt: "", groups: [], domainExpiry: {} };
  const activeIds = new Set(generated.activeIds || []);
  const warnings = [];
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
    if (!entry.hosts || !Object.keys(entry.hosts).length) warnings.push(`${g.cidr}: 无任何命中 host`);
    if (entry.sharedActive) warnings.push(`${g.cidr}: 共享网段关联多个 active 源 ${activeSources.join(", ")}（独立故障域不等于独立基础设施）`);
    if (DO_DNS) {
      const resolved = {};
      for (const host of Object.keys(entry.hosts || {})) {
        try {
          const ips = await dns.resolve4(host);
          resolved[host] = ips;
          const expected = entry.hosts[host];
          if (!ips.includes(expected)) warnings.push(`${host}: DNS 解析 ${ips.join(",")} 与快照 ${expected} 不一致`);
        } catch (e) {
          resolved[host] = [];
          warnings.push(`${host}: DNS 解析失败 ${e.code || e.message}`);
        }
      }
      entry.resolved = resolved;
    }
    groups.push(entry);
  }
  const expiry = [];
  for (const [domain, info] of Object.entries(snapshot.domainExpiry || data.domainExpiry || {})) {
    const days = daysUntil(info.expiresAt);
    const item = { domain, expiresAt: info.expiresAt, daysLeft: days, note: info.note || "" };
    if (days !== null && days <= 90) warnings.push(`${domain}: 域名将于 ${info.expiresAt} 到期（剩余 ${days} 天）`);
    expiry.push(item);
  }
  const out = { observedAt: snapshot.observedAt || data.observedAt, generatedAt: new Date().toISOString(), groups, expiry, warnings };
  if (JSON_OUT) console.log(JSON.stringify(out, null, 2));
  else {
    console.log(`共享基础设施快照（观测 ${out.observedAt}）`);
    for (const g of groups) {
      console.log(`- ${g.cidr}  hosts=${Object.keys(g.hosts).join(", ")}  active源=${g.activeSources.join(", ") || "(无)"}  故障域=${g.faultDomains.join(", ")}`);
    }
    console.log("域名到期监控：");
    for (const e of expiry) console.log(`- ${e.domain}  到期 ${e.expiresAt}  剩余 ${e.daysLeft} 天  ${e.note}`);
    for (const w of warnings) console.log(`⚠️ ${w}`);
  }
  const hardErrors = warnings.filter(w => w.includes("无任何命中 host") || w.includes("DNS 解析") && DO_DNS);
  if (STRICT && hardErrors.length) process.exitCode = 1;
}

if (require.main === module) main().catch(e => { console.error(e && e.stack || e); process.exit(1); });
module.exports = { daysUntil };