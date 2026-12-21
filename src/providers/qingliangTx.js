// qingliangTx: 晴亮(tx)

module.exports = {
  "id": "qingliangTx",
  "name": "晴亮(tx)",
  "lifecycle": "active",
  "defaultEnabled": true,
  "platforms": [
    "tx"
  ],
  "chain": {
    "tx": 2
  },
  "upstreamGroup": "qingliang-tx",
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
  "reviewEveryDays": 60,
  "note": "2026-11-15 实测 5/5 全曲 320k。2026-12-17 复核：主域 music.lzmhhh.com 返回 401 NEED_PASS，备用 xunhuisi.store 200 code:200 可解析；v9.8 修主线路 200 无有效直链时不切备用的缺陷",
  "probe": {
    "tier": "secondary",
    "quality": "128k",
    "useHandler": true,
    "handlerPlatform": "tx",
    "handlerSong": {
      "songmid": "0039MnYb0qxYhV",
      "name": "晴天",
      "singer": "周杰伦",
      "duration": 269000
    }
  },
  "endpoints": [
    "https://music.lzmhhh.com/api/music/url",
    "https://api.xunhuisi.store/API/QQMusic/Song.php"
  ],
  "faultDomain": "qingliang",
  "order": 10,
  "handler": "qingliangTxGetUrl"
};
