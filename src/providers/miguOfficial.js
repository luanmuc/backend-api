// miguOfficial: 咪咕官方

module.exports = {
  "id": "miguOfficial",
  "name": "咪咕官方",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "mg"
  ],
  "chain": {
    "mg": 1
  },
  "upstreamGroup": "migu-official",
  "auth": "none",
  "maxQuality": "flac24bit",
  "qualitys": [
    "128k",
    "320k",
    "flac",
    "flac24bit"
  ],
  "anchors": [
    "songmid",
    "copyrightId",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-18",
  "reviewEveryDays": 30,
  "note": "v9.9（2026-12-18 实测）：PC listen v1.0（Channel 014X031）取 PQ 后路径替换 HQ/SQ/ZQ24；海阔天空/起风了/晴天Live 四档 206；VIP 受限曲无 url；搜索用 content/search_all.do 补 copyrightId",
  "probe": {
    "tier": "core",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "mg",
    "handlerSong": {
      "songmid": "600914000002098075",
      "copyrightId": "6005751RNVE",
      "id": "600914000002098075",
      "name": "海阔天空",
      "singer": "Beyond",
      "duration": 325000
    }
  },
  "endpoints": [
    "https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do",
    "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0"
  ],
  "faultDomain": "migu-official",
  "order": 15,
  "handler": "miguOfficialGetUrl"
};
