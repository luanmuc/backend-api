// 音源 handlers 运行时依赖聚合：所有 provider handler 只从这里取核心工具，避免各自复制 require 路径。
const { wrapExecute } = require("../core/19-dispatch.js");
const { getUrlWithFallback } = require("../core/22-chain.js");
const { ERROR_CODES } = require("../core/02-error-codes.js");
const { HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES } = require("../core/07-net.js");
const { assertDeliverableUrl, isAudioPlayable, notAudioError, toBytes } = require("../core/08-media.js");
const { getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch } = require("../core/09-match.js");
const { HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, IKUN_API, JUHE_API, XINGHAI_BACKEND_APIS } = require("../core/10-vendors.js");
const { USER_CONFIG, cfg } = require("../core/02-config.js");
const { createTemplateVipSource } = require("../core/16-chain-misc.js");
const { suyinGetUrl, suyinKuwoGetUrl } = require("../core/13-chain-helpers.js");
const { kuwoOfficialGetUrl } = require("../core/24-kuwo-official.js");
const { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require("../core/11-provider-meta.js");
const { getQQSongId } = require("../core/31-suyin-qq.js");

module.exports = { wrapExecute, getUrlWithFallback, ERROR_CODES, HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES, assertDeliverableUrl, isAudioPlayable, notAudioError, toBytes, getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch, HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, IKUN_API, JUHE_API, XINGHAI_BACKEND_APIS, USER_CONFIG, cfg, createTemplateVipSource, suyinGetUrl, suyinKuwoGetUrl, kuwoOfficialGetUrl, PROVIDER_AUTH, PROVIDER_LIFECYCLE, getQQSongId };
