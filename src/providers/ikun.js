// ikun: ikun

module.exports = {
  "id": "ikun",
  "name": "ikun",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "kw",
    "wy"
  ],
  "chain": {
    "kw": 7,
    "wy": 5
  },
  "upstreamGroup": "ikun",
  "auth": "optional",
  "maxQuality": "flac",
  "qualitys": [
    "128k",
    "320k",
    "flac"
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
    "wy": "320k"
  },
  "identityStrict": false,
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "公益版免卡密；卡密可选",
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
    "https://c.wwwweb.top/music/url"
  ],
  "faultDomain": "ikun",
  "order": 13,
  "handler": "ikunGetUrl"
};
