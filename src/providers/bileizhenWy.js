// bileizhenWy: LeiZ 网易云（洛雪音源包栖弦/星尘脚本 wy_leiz 线路）

module.exports = {
  "id": "bileizhenWy",
  "name": "LeiZ 网易",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 12
  },
  "upstreamGroup": "bileizhen-wy",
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
    "id",
    "songId",
    "rid",
    "hash"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-20",
  "reviewEveryDays": 30,
  "note": "2026-12-20 实测：/api/netease?id={wyid}&level={standard|exhigh|lossless|hires} 直接 206 音频流；128k/320k mp3、lossless flac 44.1kHz/16bit；hires 部分歌曲为真 24bit（起风了 88.2kHz/24bit、1901371647 48kHz/24bit），部分回退 flac16，交交付验真按实判档；VIP 歌 404",
  "probe": {
    "tier": "secondary",
    "quality": "flac",
    "useHandler": true,
    "handlerPlatform": "wy",
    "handlerSong": {
      "songmid": "347230",
      "id": "347230",
      "name": "海阔天空",
      "singer": "Beyond",
      "duration": 326000
    }
  },
  "qualityMap": {
    "bileizhenWyLevel": {
      "128k": "standard",
      "320k": "exhigh",
      "flac": "lossless",
      "flac24bit": "hires"
    }
  },
  "endpoints": [
    "https://api.bileizhen.top/api/netease"
  ],
  "faultDomain": "bileizhen",
  "order": 19,
  "handler": "bileizhenWyGetUrl"
};
