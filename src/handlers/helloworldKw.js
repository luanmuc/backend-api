// helloworldKw provider 实现（从 25-handlers 按 provider 拆分；公共常量见 ./shared.js）。
const { ERROR_CODES, getUrlWithFallback, HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, assertDeliverableUrl, upgradeToHttps, isAudioPlayable, wrapExecute, cfg, isPreviewFragmentUrl } = require("./runtime.js");
const { assertProviderPlatform, HELLOWORLD_KW_BR } = require("./shared.js");

async function helloworldKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
  assertProviderPlatform(platform, ["kw"], "helloworld仅支持kw平台");
  const id = songInfo?.rid || songInfo?.songmid || songInfo?.id || songId;
  if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: helloworld缺少kw rid`);
  // v8.11：移除源内部缓存。旧实现在这里 6 小时直接返回裸 URL 且完全不校验——
  // 实测该源是酷我 VIP 歌「5 秒试听」的主要来源，内层缓存会把片段锁死 6 小时，
  // 即便外层判据已修好，重试也拿不到新链接。统一由 getUrlWithFallback 的单层缓存 + 命中校验管理。
  const q = String(quality || "128k").toLowerCase();
  const br = HELLOWORLD_KW_BR[q] || "2000kflac";
  let lastError = null;
  // 主通道若判定签名死链（LINK_EXPIRED），备援又网络失败时保留死链归因，避免被备援网络错误覆盖导致 linkExpired 统计丢失。
  let preferredError = null;
  // v10.13.0：nmobi 主通道 + nmsublist 官方备援（同一 convert_url_with_sign 协议，备援走新版 APK 参数）。
  // 注意在函数内构造通道表：src 单文件打包时 require("./10-vendors.js") 的解构晚于模块顶层求值。
  const channels = [
    { api: HELLOWORLD_KW_CONVERT_API, user: "0", source: "kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk" },
    { api: HELLOWORLD_KW_CONVERT_FALLBACK_API, user: "0", source: "kwplayer_ar_8.5.5.0_keluze.apk" },
  ];
  // 主通道失败（网络/结构/不可播）后切 nmsublist 官方第二主机；取消信号不切备援。
  for (const channel of channels) {
    const convertUrl = `${channel.api}?f=web&user=${encodeURIComponent(channel.user)}&source=${encodeURIComponent(channel.source)}&type=convert_url_with_sign&rid=${encodeURIComponent(String(id))}&br=${br}`;
    try {
      const res = await httpRequestWithRetry(convertUrl, {
        method: "GET",
        headers: { "User-Agent": getMobileUserAgent() },
        timeout: TIMEOUT_CONFIG.parse,
        cancelToken
      });
      const data = res?.body;
      // v7.0：校验结构——code=200 + data.url 为直链（实测响应 {code:200, data:{url,format,...}}）
      if (data && typeof data === "object" && Number(data.code) === 200 && data.data && typeof data.data.url === "string" && data.data.url.length > 0) {
        const rawUrl = data.data.url;
        if (HTTP_URL_REGEX.test(rawUrl)) {
          // v6.0 同款：CDN 410 签名死链防御——Range 轻量校验可播才返回（不缓存、不计成功）
          const httpsUrl = assertDeliverableUrl(upgradeToHttps(rawUrl), "helloworld");
          if (!await isAudioPlayable(httpsUrl, 2500, cancelToken)) {
            const helloworldErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: helloworld签名URL不可播(CDN 410)`);
            helloworldErr.code = ERROR_CODES.LINK_EXPIRED; // v8.10.4：必须设 code——竞速按 e.code 分类，只写在 message 里会被当成业务失败
            throw helloworldErr;
          }
          // v8.11：这里只做「URL 关键词式快速预筛」——实测对酷我试听直链（形如 car-bj.kuwo.cn/.../lx/resource/n2/53/24/1530828245.mp3）
          // 一个字都不沾，因此它从 v8.0 起就是死代码。真正的判据是 wrapExecute 里的 1KB 字节校验。
          if (cfg("previewUrlPreFilter", false) && isPreviewFragmentUrl(httpsUrl)) {
            throw new Error(`${ERROR_CODES.NOT_FOUND}: helloworld返回试听片段(非完整版)，跳过`);
          }
          return httpsUrl;
        }
      }
      lastError = new Error(`${ERROR_CODES.NOT_FOUND}: helloworld convert_url未返回有效链接`);
    } catch (e) {
      if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
      lastError = e;
      // 主通道已拿到直链但被本地判据拒绝（410 死链 / 试听片段预筛）时保留其归因，
      // 避免备援通道网络失败把根因覆盖成 NETWORK_ERROR。
      if (e && (e.code === ERROR_CODES.LINK_EXPIRED || /试听片段/.test(String(e.message || "")))) preferredError = e;
    }
  }
  throw preferredError || lastError || new Error(`${ERROR_CODES.NOT_FOUND}: helloworld失败`);
}

module.exports = { helloworldKwGetUrl };
