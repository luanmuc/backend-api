// nianxinMcp: 念心MCP

module.exports = {
  "id": "nianxinMcp",
  "name": "念心MCP",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy",
    "tx",
    "kg",
    "kw"
  ],
  "chain": {
    "wy": 2,
    "tx": 5,
    "kg": 1,
    "kw": 7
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
  "maxQualityByPlatform": {
    "kw": "flac"
  },
  "identityStrict": false,
  "reviewAt": "2026-12-23",
  "reviewEveryDays": 30,
  "note": "v10.7.0（2026-12-23 实测）：wy/tx/kg 沿用 mcp.nianxinxz.com/share/ceshi/{wy,tx,kg}.php（wy 四档、tx 三档、kg 用基础 songInfo.hash）；新增 kw 走 legacy music.nxinxz.com/kw.php（128k/320k/flac 全曲为主，偶发 76,766B 12s 试听片段由交付前验真拦截；kw 上限 flac，不接 flac24bit）；mg.php 空 body 不接入",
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
    "https://mcp.nianxinxz.com/share/ceshi/",
    "https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3"
  ],
  "faultDomain": "nianxin",
  "order": 14,
  "handler": "nianxinMcpGetUrl"
};
