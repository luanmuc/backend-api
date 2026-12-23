// kuwoOfficial: 酷我官方直连

module.exports = {
  "id": "kuwoOfficial",
  "name": "酷我官方直连",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 5
  },
  "upstreamGroup": "kuwo-official",
  "auth": "none",
  "maxQuality": "128k",
  "qualitys": [
    "128k"
  ],
  "anchors": [],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": true,
  "reviewAt": "2026-12-22",
  "reviewEveryDays": 90,
  "note": "v9.15.0 起搜索匹配源启用 identityStrict（无标签片段兜底拒绝）",
  "probe": {
    "tier": "secondary",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "kw",
    "handlerSong": {
      "name": "晴天",
      "singer": "周杰伦",
      "duration": 271000
    }
  },
  "endpoints": [
    "https://search.kuwo.cn/r.s",
    "https://antiserver.kuwo.cn/anti.s",
    "https://nmobi.kuwo.cn/mobi.s"
  ],
  "faultDomain": "kuwo-official",
  "order": 3,
  "handler": "kuwoOfficialGetUrl"
};
