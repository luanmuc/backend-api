// cxzjaWy: CXZJA 网易云（洛雪音源包反混淆补查）

module.exports = {
  "id": "cxzjaWy",
  "name": "CXZJA 网易",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 11
  },
  "upstreamGroup": "cxzja-wy",
  "auth": "optional",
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
  "note": "2026-12-20 实测：/api/wymusic?token=…&mode=json&rid={wyid}&br={standard|exhigh|lossless}，128k mp3 / 320k mp3 / flac 44.1kHz/16bit 均出 126 CDN 直链；hires 与 lossless 同为 flac16，不映射 flac24bit；2026-12-22 实测上游返回 514「今日该接口请求次数已达上限」，源码已把 429/511/514 统一归一 RATE_LIMIT。v10.4.0 凭据治理：token 不再内置公开 bundle，改由宿主配置 cxzjaWyToken 注入；未配置时报 CONFIG_ERROR，源默认关闭。",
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
  "qualityMap": {
    "cxzjaWyLevel": {
      "128k": "standard",
      "320k": "exhigh",
      "flac": "lossless"
    }
  },
  "endpoints": [
    "https://api.cxzja.cn/api/wymusic"
  ],
  "faultDomain": "cxzja",
  "order": 18,
  "handler": "cxzjaWyGetUrl"
};
