// yunmgeKw: yunmge 酷我（拾光音源内置公共 token，kw 链尾候选）

module.exports = {
  "id": "yunmgeKw",
  "name": "云萌阁酷我",
  "lifecycle": "active",
  "defaultEnabled": false,
  "platforms": [
    "kw"
  ],
  "chain": {
    "kw": 11
  },
  "upstreamGroup": "yunmge-kw",
  "auth": "optional",
  "maxQuality": "flac",
  "qualitys": [
    "128k",
    "320k",
    "flac"
  ],
  "anchors": [
    "rid",
    "songmid",
    "id",
    "songId"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": null,
  "identityStrict": false,
  "reviewAt": "2026-12-23",
  "reviewEveryDays": 30,
  "note": "2026-12-23 实测（拾光音源内置 token）：GET https://api.yunmge.com/api/song_kuwo?token=…&name={歌名 歌手}&n=1&num=10 返回 code=200 + data.song_id + all_bitrates；只映射实测有效的 128k/320k/flac（晴天 228908 / 七里香 94237 / 稻香 440613 / 海阔天空 5886682：128k≈4.8-5.2MB、320k≈12-13MB、flac≈32.8-35.8MB 真 fLaC，Range 206）；4000kflac/hires 实测与 flac 同文件或返回 209MB 异常魔数不映射；上游 1 req/s 限流返回 code 511/517 统一归一 RATE_LIMIT；返回 song_id 必须与请求 rid 一致（search 非直查 id），并校验歌名/歌手/时长。v10.4.0 凭据治理：token 不再内置公开 bundle，改由宿主配置 yunmgeKwToken 注入；未配置时报 CONFIG_ERROR，源默认关闭。",
  "probe": {
    "tier": "secondary",
    "quality": "flac",
    "useHandler": true,
    "handlerPlatform": "kw",
    "handlerSong": {
      "rid": "228908",
      "songmid": "228908",
      "id": "228908",
      "name": "晴天",
      "singer": "周杰伦",
      "duration": 269000
    }
  },
  "qualityMap": {
    "yunmgeKwLabel": {
      "128k": "128kmp3",
      "320k": "320kmp3",
      "flac": "2000kflac"
    }
  },
  "deliveryPolicy": {
    "lossyUrlGuard": true
  },
  "endpoints": [
    "https://api.yunmge.com/api/song_kuwo"
  ],
  "faultDomain": "yunmge",
  "order": 25,
  "handler": "yunmgeKwGetUrl"
};