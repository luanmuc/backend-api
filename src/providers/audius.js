// audius: Audius（au 平台，国外开源曲库）

module.exports = {
  "id": "audius",
  "name": "Audius",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "au"
  ],
  "chain": {
    "au": 1
  },
  "upstreamGroup": "audius",
  "auth": "none",
  "maxQuality": "320k",
  "qualitys": [
    "128k",
    "320k"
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
  "reviewAt": "2026-12-17",
  "reviewEveryDays": 30,
  "note": "R80（2026-11-23 实测）：国外开源曲库，免 key。`/v1/tracks/{id}` 200 + `is_streamable` 判定（false 的曲 /stream 实测 404）；`/stream` 302 → `creatornode.audius.co`，跟随得 `206 audio/mpeg` 8.49MB `ID3v2.4`。2026-12-17 复核 /tracks/{id} 与 /stream 正常。中文歌能搜到但多为翻唱/不可流式；au 为独立平台维度，不参与 tx/wy/kw 跨平台兜底",
  "probe": {
    "tier": "secondary",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "au",
    "handlerSong": {
      "songmid": "QJpGKw",
      "name": "HELLO",
      "singer": "YAN MI",
      "duration": 192000
    }
  },
  "endpoints": [
    "https://api.audius.co/v1"
  ],
  "faultDomain": "audius",
  "order": 12,
  "handler": "audiusGetUrl"
};
