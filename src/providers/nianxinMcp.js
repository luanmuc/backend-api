// nianxinMcp: 念心MCP

module.exports = {
  "id": "nianxinMcp",
  "name": "念心MCP",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy",
    "tx",
    "kg"
  ],
  "chain": {
    "wy": 2,
    "tx": 5,
    "kg": 1
  },
  "upstreamGroup": "nianxin-mcp",
  "auth": "none",
  "maxQuality": "flac24bit",
  "qualitys": [
    "128k",
    "320k",
    "flac",
    "flac24bit"
  ],
  "anchors": [
    "hash",
    "songmid",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-18",
  "reviewEveryDays": 30,
  "note": "v9.9（2026-12-18 实测）：mcp.nianxinxz.com 免 key 直链（302）；wy 128k/320k/flac/flac24bit(jymaster 96k/24bit)，tx 128k/320k/flac(44.1k/24bit)，kg 用 songInfo.hash 可出 16/24bit 整曲；mg.php 空 body 不接入，kw lossless 仅片段不接入",
  "probe": {
    "tier": "core",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "kg",
    "handlerSong": {
      "hash": "C41E80A18D1448FA47086372999C7F43",
      "name": "海阔天空",
      "singer": "Beyond",
      "duration": 324860
    }
  },
  "endpoints": [
    "https://mcp.nianxinxz.com/share/ceshi/"
  ],
  "faultDomain": "nianxin",
  "order": 14,
  "handler": "nianxinMcpGetUrl"
};
