// ============================================================
// v10.19.0 业务层 · 30-suyin-extra（搜索关键词构造）
// SF-12：退役源 suyinMigu 取链实现已移除，仅保留 suyinKuwo 搜索仍复用的 buildSearchKeywords。
// ============================================================
const { normalizeKeyword } = require("./09-match.js");

function buildSearchKeywords(songInfo) {
  const keywords = [];
  const name = songInfo?.name || "";
  const album = songInfo?.albumName || songInfo?.album || "";
  const singer = songInfo?.singer || "";
  if (name && album) {
    const kw = normalizeKeyword(name + album);
    if (kw) keywords.push({ keyword: kw, strict: true });
  }
  if (name && singer) {
    const kw = normalizeKeyword(name + singer);
    if (kw) keywords.push({ keyword: kw, strict: true });
  }
  if (name) {
    const kw = normalizeKeyword(name);
    if (kw) keywords.push({ keyword: kw, strict: false });
  }
  return keywords;
}

module.exports = { buildSearchKeywords };
