/**
 * 出链抽样的可播口径单一真相（v10.10.0）。
 *
 * 调用方：scripts/health-daily.js（日报/JSON）、scripts/lifecycle-auto.js（生命周期裁决）。
 * 口径：playable 字段形如 "206 audio/mpeg" / "200 [MAGIC] ..."；
 * 只认 200/206 + 音频类 Content-Type（或显式魔数标签），避免把 404/HTML 假绿当可播。
 */
'use strict';

function isPlayableLabel(playable) {
  const s = String(playable || '');
  const m = /^(200|206)\s+(\S+)/.exec(s);
  if (!m) return false;
  if (/\[[A-Za-z0-9]+\]/.test(s)) return true;
  return /audio|octet-stream|mpeg|flac/i.test(m[2]);
}

module.exports = { isPlayableLabel };