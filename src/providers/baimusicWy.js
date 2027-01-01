// baimusicWy: baimusic 网易云（墨澜音源 v2.4.1 新增主接口，wy 链尾候选）

module.exports = {
  "id": "baimusicWy",
  "name": "baimusic 网易",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "wy"
  ],
  "chain": {
    "wy": 14
  },
  "upstreamGroup": "baimusic-wy",
  "auth": "none",
  "maxQuality": "flac",
  "qualitys": [
    "128k",
    "320k",
    "flac"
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
  "reviewAt": "2026-12-22",
  "reviewEveryDays": 30,
  "note": "2026-12-22 实测（墨澜 2.4.1 新增 wy 主接口）：GET /baimusic/musicurl.php?source=wy&musicId={wyid}&quality={128k|320k|flac} 返回 code=0 + music.126.net 直链（Range 206 音频流）；flac24bit 实测回退 128k mp3 不映射，master 未验真不映射；接口为明文 HTTP，作为 wy 链尾候选",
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
    "baimusicWyQuality": {
      "128k": "128k",
      "320k": "320k",
      "flac": "flac"
    }
  },
  "endpoints": [
    "http://106.55.0.102/baimusic/musicurl.php"
  ],
  "faultDomain": "baimusic",
  "order": 24,
  "handler": "baimusicWyGetUrl"
};
