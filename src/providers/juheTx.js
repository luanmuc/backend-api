// juheTx: Juhe聚合(tx)

module.exports = {
  "id": "juheTx",
  "name": "Juhe聚合(tx)",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "tx"
  ],
  "chain": {
    "tx": 4
  },
  "upstreamGroup": "juhe",
  "auth": "none",
  "maxQuality": "320k",
  "qualitys": [
    "128k",
    "320k"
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
  "reviewAt": "2026-11-23",
  "reviewEveryDays": 60,
  "note": "2026-11-11 恢复；7 天复核，降为 tx 第三源。2026-11-21：flac 档实测实返 audio/mpeg，能力声明由 flac 下调为 320k。R78（11-23 真实复核）：上游全域 HTTP 429（根路径同样 429，CF 层限流/维护页），tx 与 kw 均不可用",
  "probe": {
    "tier": "secondary",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "tx",
    "handlerSong": {
      "name": "晴天",
      "singer": "周杰伦",
      "duration": 271000,
      "songmid": "228908",
      "id": "228908",
      "quality": "128k"
    }
  },
  "endpoints": [
    "https://api.music.lerd.dpdns.org"
  ],
  "faultDomain": "juhe",
  "order": 9,
  "handler": "juheGetUrl"
};
