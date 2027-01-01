// changqingVip: 长青海棠（kw + kg 备援；wy 上游 404 已下线）

module.exports = {
  "id": "changqingVip",
  "name": "长青海棠",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw",
    "kg"
  ],
  "chain": {
    "kw": 6,
    "kg": 6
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
  "reviewAt": "2026-12-31",
  "reviewEveryDays": 30,
  "note": "v10.17.0：kw 走 /music/kw.php（standard/higher/lossless，上限 flac）；新增 kg 备援 /music/kg_song_kw.php?type=json&id={hash}&level=standard|exhigh|lossless 主备双主机（musicapi.haitangw.net / music.haitangw.cc），实测 128k/320k/flac 均可出链（flac 真 FLAC 206）；校验回显 hash/歌名/歌手，不交付换源错歌；wy 上游 404 已下线",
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
  "qualityMap": {
    "changqingKgLevel": {
      "128k": "standard",
      "320k": "exhigh",
      "flac": "lossless"
    }
  },
  "deliveryPolicy": {
    "lossyUrlGuard": true
  },
  "endpoints": [
    "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}",
    "https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}",
    "https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level={level}"
  ],
  "faultDomain": "haitangw",
  "order": 7,
  "handler": "changqingGetUrl"
};
