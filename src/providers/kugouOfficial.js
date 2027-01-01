// kugouOfficial: 酷狗官方直连

module.exports = {
  "id": "kugouOfficial",
  "name": "酷狗官方",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kg"
  ],
  "chain": {
    "kg": 2
  },
  "upstreamGroup": "kugou-official",
  "auth": "none",
  "maxQuality": "flac",
  "qualitys": [
    "128k",
    "320k",
    "flac"
  ],
  "anchors": [],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": true,
  "reviewAt": "2026-12-25",
  "reviewEveryDays": 30,
  "note": "v10.1（2026-12-22 实测）：酷狗官方搜索 `songsearch.kugou.com/song_search_v2` 按歌名+歌手+时长匹配，取 FileHash/HQFileHash/SQFileHash 后由 `trackercdn.kugou.com/i/v2/`（key=md5(大写hash+\"kgcloudv2\")）出直链；128k/320k/flac 实测真音频（《千与千寻 (钢琴纯音乐)》128/320/FLAC；《海阔天空》228s 免费版 128/320）。版权/付费曲 tracker 返回 status=2，明确 NOT_FOUND 不猜不回落；仅接免费可播曲目；v10.12.0（2026-12-25 复核）：探针原固定《晴天》周杰伦为付费曲必 NOT_FOUND，改为免费整曲《千与千寻 (钢琴纯音乐)》/jaycd/182s，实测 128k 2,914,675B / 320k 7,286,319B / flac 8,616,963B 均 206 真音频；巡检层同步使用免费样例。",
  "probe": {
    "tier": "secondary",
    "probes": [
      {
        "quality": "flac",
        "useHandler": true,
        "handlerPlatform": "kg",
        "handlerSong": {
          "name": "千与千寻 (钢琴纯音乐)",
          "singer": "jaycd",
          "duration": 182000
        }
      },
      {
        "quality": "320k",
        "useHandler": true,
        "handlerPlatform": "kg",
        "handlerSong": {
          "name": "千与千寻 (钢琴纯音乐)",
          "singer": "jaycd",
          "duration": 182000
        }
      },
      {
        "quality": "128k",
        "useHandler": true,
        "handlerPlatform": "kg",
        "handlerSong": {
          "name": "千与千寻 (钢琴纯音乐)",
          "singer": "jaycd",
          "duration": 182000
        }
      }
    ]
  },
  "qualityMap": {
    "kugouField": {
      "128k": "FileHash",
      "320k": "HQFileHash",
      "flac": "SQFileHash"
    },
    "kugouPriv": {
      "128k": [
        "Privilege",
        "PayType"
      ],
      "320k": [
        "HQPrivilege",
        "HQPayType"
      ],
      "flac": [
        "SQPrivilege",
        "SQPayType"
      ]
    }
  },
  "endpoints": [
    "https://songsearch.kugou.com/song_search_v2",
    "https://trackercdn.kugou.com/i/v2/"
  ],
  "faultDomain": "kugou-official",
  "deliveryPlatform": "kg",
  "order": 23,
  "handler": "kugouOfficialGetUrl"
};