// xinghaiBackend: 星海后端（kw/wy/kg）
module.exports = {
  "id": "xinghaiBackend",
  "name": "星海后端",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw",
    "wy",
    "kg"
  ],
  "chain": {
    "kw": 2,
    "wy": 7,
    "kg": 4
  },
  "upstreamGroup": "xinghai-backend",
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
  "identityStrict": true,
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "2026-12-20 实测：kw 上限 flac；wy 档位 master 返 192kHz/24bit（flac24bit 映射 master）；kg 档位 hires 返 44.1kHz/24bit（flac24bit 映射 hires，mainHash 传参）；tx 403 不接；高并发触发 429 归一 RATE_LIMIT"
}
