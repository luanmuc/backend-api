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
  "note": "公益版免卡密；卡密可选"
};
