// nianxinMcp: 念心MCP

module.exports = {
  "id": "nianxinMcp",
  "name": "念心MCP",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy",
    "kw"
  ],
  "chain": {
    "wy": 2,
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
  "reviewAt": "2026-12-25",
  "reviewEveryDays": 30,
  "note": "v10.12.0（2026-12-25 复核）：保留 wy/kw 双平台——wy 走 mcp.nianxinxz.com/share/ceshi/wy.php，128k/320k/flac/flac24bit 四档实测整曲（5.2MB/13.0MB/32.5MB/112.3MB）；kw 走 legacy music.nxinxz.com/kw.php（128k/flac 整曲，320k 偶发 76,766B/12s 试听由交付前验真拦截；上限 flac，不接 flac24bit）；tx/kg 因 128k 通道失效（tx 404、kg 302 Location:None 后 404）且 320k/flac 已有 qingliangTx/luoyueTx/kugouOfficial/xinghaiBackend 覆盖，从 platforms/chain 收口移除；mg.php 空 body 不接入",
  "probe": {
    "tier": "core",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "wy",
    "handlerSong": {
      "songmid": "347230",
      "id": "347230",
      "name": "海阔天空",
      "singer": "Beyond",
      "duration": 326000
    }
  },
  "qualityMap": {
    "nianxinMcpLevels": {
      "128k": "standard",
      "320k": "exhigh",
      "flac": "lossless",
      "flac24bit": "jymaster"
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
