// qishuiFallback: 汽水兜底

module.exports = {
  "id": "qishuiFallback",
  "name": "汽水兜底",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "kw",
    "wy",
    "tx",
    "mg",
    "kg"
  ],
  "chain": {
    "kw": 10,
    "wy": 9,
    "tx": 6,
    "mg": 3,
    "kg": 4
  },
  "upstreamGroup": "xinghai-qs",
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
  "note": "v9.9（2026-12-18 实测）：星海后端 qs.php 搜索 + /lx/api/?source=qs 取链（X-Token/X-Client），按歌名+歌手匹配，128k/320k 为 AAC（higher/highest）；v10.1（2026-12-22 实测）：flac 档走汽水原始 WAV 分支——track_v2 取 vid → api-vehicle.volcengine.com codec_type=6 取 quality=original/vtype=wav 的 data.video_list main_url（《成都》44.1kHz/16bit / 328.363s / 57,924,324B，Range 206 RIFF/WAVE），不接 track_v2 的 60s 试听、不接 flac24bit；五平台链尾兜底，不改 App 平台枚举；flac 失败不拿 320k AAC 冒充。v10.6.0（2026-12-23 实测）：上游搜索 5-7s/次（接近或超过单源 6s 预算），固定样例《晴天》仅返回翻唱无原曲，连续 4 天 5 平台未命中；改为 defaultEnabled=false（能力保留，手动开启仍可在搜索命中且上游足够快时使用）。v10.13.0（2026-12-25 实测）：搜索命中后优先走 molan 网关（HTTP 入口 key=molan，Q08/Q06/Q02 三档 actual_quality 严格校验 higher/highest/lossless，CDN 为 HTTPS douyinstatic），失败再回落原 qs.php 取链 / 官方 track_v2+vehicle 原始 WAV；molan 仅替代取链步骤，搜索仍走 qs.php；仍 defaultEnabled=false。",
  "probe": {
    "tier": "secondary",
    "probes": [
      {
        "quality": "flac",
        "useHandler": true,
        "handlerPlatform": "kw",
        "handlerSong": {
          "id": "7058504108760401921",
          "songmid": "7058504108760401921",
          "name": "成都",
          "singer": "赵雷",
          "duration": 328000
        }
      },
      {
        "quality": "128k",
        "useHandler": true,
        "handlerPlatform": "kw",
        "handlerSong": {
          "id": "7058504108760401921",
          "songmid": "7058504108760401921",
          "name": "成都",
          "singer": "赵雷",
          "duration": 328000
        }
      }
    ]
  },
  "qualityMap": {
    "qishuiQs": {
      "128k": "higher",
      "320k": "highest"
    },
    "qishuiMolan": {
      "128k": "Q08",
      "320k": "Q06",
      "flac": "Q02"
    },
    "qishuiMolanExpect": {
      "128k": "higher",
      "320k": "highest",
      "flac": "lossless"
    }
  },
  "endpoints": [
    "https://yy.kxwa.top/lx/api/qs.php",
    "https://yy.kxwa.top/lx/api/",
    "https://zrcdy.dpdns.org/lx/api/qs.php",
    "http://molan.guoyue2010.cn/qishui2.php",
    "https://beta-luna.douyin.com/luna/h5/track_v2",
    "https://api-vehicle.volcengine.com/v1/video/url"
  ],
  "faultDomain": "qishui",
  "order": 16,
  "handler": "qishuiFallbackGetUrl"
};