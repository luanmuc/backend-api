// changqingVip: 长青海棠（kw-only；wy 上游 404 已下线）

module.exports = {
  "id": "changqingVip",
  "name": "长青海棠",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 6
  },
  "upstreamGroup": "changqing-haitang",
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
    "songId",
    "hash",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-20",
  "reviewEveryDays": 30,
  "note": "v10.3.1：kw 走 /music/kw.php（standard/higher/lossless，302 落 M500/M800/F000，上限 flac）；wy 主备 JSON 接口 2026-12-23 实测 404 已删除平台声明与链位",
  "probe": {
    "tier": "secondary",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "kw",
    "handlerSong": {
      "rid": "228908",
      "songmid": "228908",
      "id": "228908",
      "name": "晴天",
      "singer": "周杰伦",
      "duration": 271000
    }
  },
  "endpoints": [
    "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}"
  ],
  "faultDomain": "haitangw",
  "order": 7,
  "handler": "changqingGetUrl"
};
