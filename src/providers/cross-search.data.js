// 跨平台兜底搜索使用的全局端点（v10.19.0 / SF-10）。
// 这些端点不属于单个 provider，但同样属于运行时真实外呼面：
//   - 进入 scripts/generate-manifest.js 统一校验、生成 generated.js 与 HostKeeper 放行清单；
//   - 21-cross-search.js 只从这里读取，禁止再在核心层硬编码 URL。
// 注意：kw 的跨平台搜索复用 kuwoOfficialSearch（search.kuwo.cn 已由 suyinKuwo 等 provider 端点覆盖）。
module.exports = {
  tx: "https://c.y.qq.com/soso/fcgi-bin/client_search_cp",
  wy: "https://music.163.com/api/search/get/web",
};
