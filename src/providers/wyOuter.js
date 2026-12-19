// wyOuter: 网易云官方
module.exports = {
  "id": "wyOuter",
  "name": "网易云官方",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 4
  },
  "upstreamGroup": "wy-official",
  "auth": "none",
  "maxQuality": "128k",
  "qualitys": [
    "128k"
  ],
  "anchors": [
    "songmid",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "官方 outer 直连，默认只做 128k"
};
