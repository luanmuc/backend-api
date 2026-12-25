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
  "reviewAt": "2026-12-25",
  "reviewEveryDays": 90,
  "note": "官方 outer 直连，默认只做 128k；v10.12.0（2026-12-25 实测）：免费曲整曲可播（《海阔天空 (Live)》id=28875146 fee=8，369s / 5,911,658B / 128kbps），VIP 曲如《海阔天空》id=347230 只回 45.0s / 721,023B 试听片段，由交付前验真拦截；探针固定改用免费整曲样例，避免把 VIP 试听误判成源故障",
  "probe": {
    "tier": "core",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "wy",
    "handlerSong": {
      "id": "28875146",
      "songmid": "28875146",
      "name": "海阔天空 (Live)",
      "singer": "Beyond",
      "duration": 369400
    }
  },
  "endpoints": [
    "https://music.163.com/song/media/outer/url?id={id}.mp3"
  ],
  "faultDomain": "163-outer",
  "order": 2,
  "handler": "wyOuterGetUrl"
};
