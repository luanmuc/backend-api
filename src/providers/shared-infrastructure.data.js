// v10.4.0 上游共享基础设施观测快照（数据文件，不参与 provider 清单加载）
// 来源：2026-12-23《音源上游与治理深挖巡检报告》本机 DNS/HTTP 实测。
// 仅用于关联源告警与健康快照展示；故障域仍按上游族独立，避免误合并改变链序语义。
module.exports = {
  observedAt: "2026-12-23",
  groups: {
    "112.84.131.0/24": {
      hosts: {
        "mcp.nianxinxz.com": "112.84.131.71",
        "music.nxinxz.com": "112.84.131.71",
        "api.xunhuisi.store": "112.84.131.71",
        "metingapi.nanorocky.top": "112.84.131.78"
      },
      note: "同 /24 承载念心 MCP（mcp/music 同解析组）、晴亮备用与 NanoRocky；任一主机/路由故障可能同时影响多源"
    },
    "154.219.110.116/32": {
      hosts: {
        "yy.kxwa.top": "154.219.110.116",
        "zrcdy.dpdns.org": "154.219.110.116"
      },
      note: "星海后端与汽水兜底共享同一主机 IP（kxwa 主机同时提供 qs.php 搜索）"
    }
  },
  domainExpiry: {
    "haitangw.cc": { expiresAt: "2027-02-21", note: "历史备用域名，已不在产物端点；避免回流" },
    "wwwweb.top": { expiresAt: "2027-01-24", note: "原 ikun 域名，ikun 已退役" },
    "nianxinxz.com": { expiresAt: "2027-03-17", note: "念心 MCP（wy/tx/kg/kw）重要源，临期需续费监控" },
    "kxwa.top": { expiresAt: "2027-07-11", note: "星海后端/汽水兜底，2026-07 新注册，年轻域名" }
  }
};