// suyinKuwo: 溯音酷我

module.exports = {
  "id": "suyinKuwo",
  "name": "溯音酷我",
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
    "kw": 1,
    "wy": 6,
    "tx": 1,
    "mg": 2,
    "kg": 3
  },
  "upstreamGroup": "oiapi-kuwo",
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
  "identityStrict": true,
  "reviewAt": "2026-12-20",
  "reviewEveryDays": 90,
  "note": "五平台兜底；v9.8（2026-12-17）：按 data.types 动态选 1-based br（128k/320k/flac），时长回填 data.time；旧固定映射 128k=9 已修；v9.15.0 起无标签片段兜底拒绝（搜索源默认 identityStrict）",
  "probe": {
    "tier": "core",
    "probes": [
      {
        "quality": "flac",
        "useHandler": true,
        "songName": "__PROBE_SONG__"
      },
      {
        "quality": "320k",
        "useHandler": true,
        "songName": "__PROBE_SONG__"
      },
      {
        "quality": "128k",
        "useHandler": true,
        "songName": "__PROBE_SONG__"
      }
    ]
  },
  "endpoints": [
    "https://oiapi.net/api/Kuwo"
  ],
  "faultDomain": "oiapi",
  "deliveryPlatform": "kw",
  "order": 1,
  "handler": "suyinKuwoGetUrl"
};
