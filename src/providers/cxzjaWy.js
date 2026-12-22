// cxzjaWy: CXZJA 网易云（洛雪音源包反混淆补查）

module.exports = {
  "id": "cxzjaWy",
  "name": "CXZJA 网易",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 11
  },
  "upstreamGroup": "cxzja-wy",
  "auth": "none",
  "maxQuality": "flac",
  "qualitys": [
    "128k",
    "320k",
    "flac"
  ],
  "anchors": [
    "songmid",
    "id",
    "songId",
    "rid",
    "hash"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-22",
  "reviewEveryDays": 30,
  "note": "2026-12-20 实测：/api/wymusic?token=…&mode=json&rid={wyid}&br={standard|exhigh|lossless}，128k mp3 / 320k mp3 / flac 44.1kHz/16bit 均出 126 CDN 直链；hires 与 lossless 同为 flac16，不映射 flac24bit；2026-12-22 实测上游返回 514「今日该接口请求次数已达上限」，源码已把 429/511/514 统一归一 RATE_LIMIT；上游 token 来自公开脚本，失效时需复核",
  "probe": {
    "tier": "secondary",
    "quality": "flac",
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
  "endpoints": [
    "https://api.cxzja.cn/api/wymusic"
  ],
  "faultDomain": "cxzja",
  "order": 18,
  "handler": "cxzjaWyGetUrl"
};
