// huibq: Huibq

module.exports = {
  "id": "huibq",
  "name": "Huibq",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "kw",
    "wy"
  ],
  "chain": {
    "kw": 8,
    "wy": 8
  },
  "upstreamGroup": "huibq",
  "auth": "none",
  "maxQuality": "320k",
  "qualitys": [
    "128k",
    "320k"
  ],
  "anchors": [
    "hash",
    "songmid",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": true,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "onrender；**2026-11-16 起服务被 owner 主动暂停**（503 「This service has been suspended by its owner.」，根路径同样 503，0.8s 即返回）；11-04~11-15 连续 12 天 200 曾完全可用，冷启动只解释 11-01~11-03 的连接超时",
  "probe": {
    "tier": "secondary",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "kw",
    "handlerSong": {
      "name": "晴天",
      "singer": "周杰伦",
      "songmid": "228908",
      "id": "228908",
      "duration": 271000
    }
  },
  "endpoints": [
    "https://lxmusicapi.onrender.com/url/{platform}/{id}/{quality}"
  ],
  "faultDomain": "onrender",
  "order": 8,
  "handler": "huibqGetUrl"
};
