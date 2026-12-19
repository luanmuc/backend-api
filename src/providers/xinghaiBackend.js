// xinghaiBackend: 星海后端
module.exports = {
  "id": "xinghaiBackend",
  "name": "星海后端",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 2
  },
  "upstreamGroup": "xinghai-backend",
  "auth": "none",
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
  "maxQualityByPlatform": null,
  "identityStrict": true,
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": ""
};
