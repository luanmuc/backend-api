// 观察源：默认关闭、只探测、不进链
module.exports = {
  "suyinQQ": {
    "id": "suyinQQ",
    "name": "溯音QQ",
    "lifecycle": "probation",
    "defaultEnabled": false,
    "platforms": [
      "tx"
    ],
    "chain": {},
    "upstreamGroup": "oiapi-qq",
    "auth": "none",
    "maxQuality": "flac",
    "qualitys": [
      "128k",
      "320k",
      "flac"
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
    "reviewAt": "2026-11-23",
    "reviewEveryDays": 90,
    "note": "2026-11-11 实测 HTTP 403。R78（11-23 真实复核）：接口已下线，404 code -13001「接口不存在或已下线」（oiapi 的 QQ_Music 路由已移除）"
  },
  "suyinMigu": {
    "id": "suyinMigu",
    "name": "溯音咪咕",
    "lifecycle": "probation",
    "defaultEnabled": false,
    "platforms": [
      "mg"
    ],
    "chain": {},
    "upstreamGroup": "xcvts-migu",
    "auth": "none",
    "maxQuality": "flac",
    "qualitys": [
      "128k",
      "320k",
      "flac"
    ],
    "anchors": [],
    "batch": 1,
    "verified": true,
    "coldStart": false,
    "minQuality": null,
    "maxQualityByPlatform": null,
    "identityStrict": false,
    "reviewAt": "2026-12-17",
    "reviewEveryDays": 90,
    "note": "2026-11-11 实测上游 502。2026-12-17 复核：HTTP 200 但 body code:502「咪咕搜索接口均不可用（服务器 IP 可能被咪咕限制）」；mg 当前仅靠 suyinKuwo 按歌名跨源兜底，观察源保持关闭"
  }
};
