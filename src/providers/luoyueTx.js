// luoyueTx: 落月(tx)

module.exports = {
  "id": "luoyueTx",
  "name": "落月(tx)",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "tx"
  ],
  "chain": {
    "tx": 3
  },
  "upstreamGroup": "vkeys-luoyue",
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
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-22",
  "reviewEveryDays": 60,
  "note": "R79（2026-11-23 实测）：`api.vkeys.cn` 落月线路，128k 4.31MB / 320k 10.79MB / flac 55.39MB（真 `fLaC`），三档均为 QQ 官方 CDN `ws.stream.qqmusic.qq.com`（M500/M800/F000 前缀）。v10.1（2026-12-22 实测）：flac24bit 映射 quality=14，192kHz/24bit FLAC（《晴天》~187MB，首部 AI00001...），flac 仍用 quality=10（44.1kHz/24bit 55.4MB）；quality=13 实测仅 44.1kHz/16bit 不接。只接 v3 `song/link`——同站 `/v2/music/tencent/geturl` 只给 960KB 试听片段。",
  "probe": {
    "tier": "secondary",
    "probes": [
      {
        "quality": "flac24bit",
        "useHandler": true,
        "handlerPlatform": "tx",
        "handlerSong": {
          "songmid": "0039MnYb0qxYhV",
          "name": "晴天",
          "singer": "周杰伦",
          "duration": 269000
        }
      },
      {
        "quality": "flac",
        "useHandler": true,
        "handlerPlatform": "tx",
        "handlerSong": {
          "songmid": "0039MnYb0qxYhV",
          "name": "晴天",
          "singer": "周杰伦",
          "duration": 269000
        }
      },
      {
        "quality": "320k",
        "useHandler": true,
        "handlerPlatform": "tx",
        "handlerSong": {
          "songmid": "0039MnYb0qxYhV",
          "name": "晴天",
          "singer": "周杰伦",
          "duration": 269000
        }
      },
      {
        "quality": "128k",
        "useHandler": true,
        "handlerPlatform": "tx",
        "handlerSong": {
          "songmid": "0039MnYb0qxYhV",
          "name": "晴天",
          "singer": "周杰伦",
          "duration": 269000
        }
      }
    ]
  },
  "qualityMap": {
    "luoyueTx": {
      "128k": "6",
      "320k": "8",
      "flac": "10",
      "flac24bit": "14"
    }
  },
  "endpoints": [
    "https://api.vkeys.cn/music/tencent/song/link"
  ],
  "faultDomain": "vkeys",
  "order": 11,
  "handler": "luoyueTxGetUrl"
};