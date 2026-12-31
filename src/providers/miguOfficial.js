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
  "reviewAt": "2026-12-31",
  "reviewEveryDays": 30,
  "note": "v10.17.0（杰翔 v2.5.0 吸收）：PC listen v1.0（Channel 014X031）取 PQ 后路径替换 HQ/SQ/ZQ24；PC 返回 code=000000 但无 url 的免费曲（晴天/孤勇者/夜曲等）由 H5 listen-url v2.4 加密二进制解密兜底，仅 128k（H5 实测只回 PQ/128k，路径改写 404，高音质先走 PC+降级链）；VIP 受限曲仍无 url；搜索用 content/search_all.do 补 copyrightId",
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
    "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0",
    "https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4"
  ],
  "faultDomain": "migu-official",
  "order": 15,
  "handler": "miguOfficialGetUrl"
};
