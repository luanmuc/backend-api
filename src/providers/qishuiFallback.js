// qishuiFallback: 汽水兜底

module.exports = {
  "id": "qishuiFallback",
  "name": "汽水兜底",
  "lifecycle": "active",
  "defaultEnabled": true,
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
    "kg": 3
  },
  "upstreamGroup": "xinghai-qs",
  "auth": "none",
  "maxQuality": "320k",
  "qualitys": [
    "128k",
    "320k"
  ],
  "anchors": [],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": true,
  "reviewAt": "2026-12-18",
  "reviewEveryDays": 30,
  "note": "v9.9（2026-12-18 实测）：星海后端 qs.php 搜索 + /lx/api/?source=qs 取链（X-Token/X-Client），按歌名+歌手匹配，320k highest 实测 AAC ~260kbps；五平台链尾最后兜底，不改 App 平台枚举；汽水官方直连仍只有 30s 预览；v9.15.0 起无标签片段兜底拒绝",
  "probe": {
    "tier": "secondary",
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
  },
  "endpoints": [
    "https://yy.kxwa.top/lx/api/qs.php",
    "https://yy.kxwa.top/lx/api/",
    "https://zrcdy.dpdns.org/lx/api/qs.php"
  ],
  "faultDomain": "kxwa",
  "order": 16,
  "handler": "qishuiFallbackGetUrl"
};
