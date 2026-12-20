// changqingVip: 长青海棠（kw/wy）
module.exports = {
  "id": "changqingVip",
  "name": "长青海棠",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "kw",
    "wy"
  ],
  "chain": {
    "kw": 6,
    "wy": 10
  },
  "upstreamGroup": "changqing-haitang",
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
    "songId",
    "hash",
    "id"
  ],
  "batch": 1,
  "verified": false,
  "coldStart": false,
  "minQuality": null,
  "maxQualityByPlatform": {
    "kw": "flac"
  },
  "identityStrict": false,
  "reviewAt": "2026-12-20",
  "reviewEveryDays": 30,
  "note": "2026-12-20 实测：kw 走 /music/kw.php（standard/higher/lossless，302 落 M500/M800/F000，上限 flac）；wy 走 /music/wy_song_kw.php（standard/exhigh/lossless/sky；sky 返 96kHz/24bit FLAC，flac24bit 映射 sky），主备主机 haitangw.net / haitangw.cc"
}
