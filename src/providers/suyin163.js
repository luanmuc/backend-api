// suyin163: 溯音163

module.exports = {
  "id": "suyin163",
  "name": "溯音163",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 3
  },
  "upstreamGroup": "oiapi-163",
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
  "reviewAt": null,
  "reviewEveryDays": null,
  "note": "2026-12-17 复核：热门/VIP 歌仅返回 30s 试听片段且 CDN 403 反盗链（oiapi 163 接口当前形态无法保证整曲），默认暂停；保留登记与链位次，上游恢复后把 SOURCE_TOGGLES.suyin163 改回 true",
  "probe": {
    "tier": "core",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "wy",
    "handlerSong": {
      "id": "__PROBE_163__",
      "songmid": "__PROBE_163__",
      "name": "海阔天空",
      "singer": "Beyond",
      "duration": 326000
    }
  },
  "endpoints": [
    "https://oiapi.net/api/Music_163"
  ],
  "faultDomain": "oiapi",
  "order": 4,
  "handler": "suyinPlatformProvider"
};
