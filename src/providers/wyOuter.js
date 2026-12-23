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
  "reviewAt": "2026-12-21",
  "reviewEveryDays": 90,
  "note": "官方 outer 直连，默认只做 128k",
  "probe": {
    "tier": "core",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "wy",
    "handlerSong": {
      "id": "347230",
      "songmid": "347230",
      "name": "海阔天空",
      "singer": "Beyond",
      "duration": 326000
    }
  },
  "endpoints": [
    "https://music.163.com/song/media/outer/url?id={id}.mp3"
  ],
  "faultDomain": "163-outer",
  "order": 2,
  "handler": "wyOuterGetUrl"
};
