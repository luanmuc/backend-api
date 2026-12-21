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
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "kw 128k/320k/flac；部分 VIP 歌可能只给片段，验真闸门兜底",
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
    "https://musicserver.haitangw.cc/v1/music/resolve-url",
    "http://nmobi.kuwo.cn/mobi.s"
  ],
  "faultDomain": "haitangw",
  "order": 6,
  "handler": "helloworldKwGetUrl"
};
