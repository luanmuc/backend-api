// kuwoStream: 酷我高音质

module.exports = {
  "id": "kuwoStream",
  "name": "酷我高音质",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 9
  },
  "upstreamGroup": "kwstream",
  "auth": "none",
  "maxQuality": "flac24bit",
  "qualitys": [
    "128k",
    "320k",
    "flac",
    "flac24bit"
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
  "reviewAt": "2026-12-18",
  "reviewEveryDays": 30,
  "note": "v9.9（2026-12-18 实测）：kwstream 仅 master/atmos_plus/atmos（128/320/flac 参数 400）；master 192kHz/24bit FLAC、atmos 44.1/16 2ch、atmos_plus 6ch；逐档 Range 206 探测，按请求档位选候选",
  "probe": {
    "tier": "secondary",
    "quality": "flac",
    "useHandler": true,
    "handlerPlatform": "kw",
    "handlerSong": {
      "rid": 228908,
      "songmid": "228908",
      "id": "228908",
      "name": "晴天",
      "singer": "周杰伦",
      "duration": 269800
    }
  },
  "qualityMap": {
    "kuwoStreamLevels": {
      "flac24bit": [
        "master",
        "atmos_plus",
        "atmos"
      ],
      "flac": [
        "atmos",
        "atmos_plus",
        "master"
      ],
      "320k": [
        "atmos",
        "atmos_plus",
        "master"
      ],
      "128k": [
        "atmos",
        "atmos_plus",
        "master"
      ]
    }
  },
  "endpoints": [
    "http://175.27.166.236:8928/kwstream"
  ],
  "faultDomain": "kwstream",
  "order": 17,
  "handler": "kuwoStreamGetUrl"
};
