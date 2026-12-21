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
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "v9.15.0 起搜索匹配源启用 identityStrict（无标签片段兜底拒绝）"
};
