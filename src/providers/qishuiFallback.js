// qishuiFallback: 汽水兜底
module.exports = {
  "id": "qishuiFallback",
  "name": "汽水兜底",
  "lifecycle": "active",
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
  "coldStart": false,
  "reviewAt": "2026-12-18",
  "reviewEveryDays": 30
};
