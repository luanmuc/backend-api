// helloworldKw: helloworld(kw)

module.exports = {
  "id": "helloworldKw",
  "name": "helloworld(kw)",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 4
  },
  "upstreamGroup": "kuwo-convert",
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
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-23",
  "reviewEveryDays": 60,
  "note": "kw 128k/320k/flac；主通道 nmobi.kuwo.cn HTTPS；haitangw resolve-url 备用 2026-12-23 实测已停服（APP_UPGRADE_REQUIRED）已移除",
  "probe": {
    "tier": "secondary",
    "quality": "flac",
    "useHandler": true,
    "handlerPlatform": "kw",
    "handlerSong": {
      "rid": "228908",
      "name": "晴天",
      "duration": 0
    }
  },
  "endpoints": [
    "https://nmobi.kuwo.cn/mobi.s"
  ],
  "faultDomain": "helloworld",
  "order": 6,
  "handler": "helloworldKwGetUrl"
};
