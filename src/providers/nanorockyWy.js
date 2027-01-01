// nanorockyWy: NanoRocky Meting 网易云（洛雪音源包屿溪-终章/lx-Pro 线路）

module.exports = {
  "id": "nanorockyWy",
  "name": "NanoRocky 网易",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 13
  },
  "upstreamGroup": "nanorocky-wy",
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
  "note": "2026-12-20 实测：/?server=netease&type=url&id={wyid}&br={128|320|999000} 直接 206 音频流；128/320 mp3；999000 为 192kHz/24bit FLAC（海阔天空 181.8MB、起风了 213.6MB，实测 STREAMINFO 24bit），flac/flac24bit 均映射 999000；tx 通道 503 不接",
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
    "nanorockyWyBr": {
      "128k": "128",
      "320k": "320",
      "flac": "999000",
      "flac24bit": "999000"
    }
  },
  "endpoints": [
    "https://metingapi.nanorocky.top/"
  ],
  "faultDomain": "nanorocky",
  "order": 20,
  "handler": "nanorockyWyGetUrl"
};
