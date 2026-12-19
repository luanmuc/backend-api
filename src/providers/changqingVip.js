// changqingVip: 长青kw
module.exports = {
  "id": "changqingVip",
  "name": "长青kw",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 6
  },
  "upstreamGroup": "changqing-kw",
  "auth": "none",
  "maxQuality": "flac",
  "qualitys": [
    "128k",
    "320k",
    "flac"
  ],
  "anchors": [
    "rid",
    "songmid",
    "songId",
    "hash",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-17",
  "reviewEveryDays": 30,
  "note": "2026-12-17 实测：按请求档映射 level=standard/higher/lossless，302 分别落 M500 mp3(128k)/M800 mp3(320k)/F000 flac；旧实现写死 standard 导致高档请求退 128k"
};
