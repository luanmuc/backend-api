/*!
 * @name 豆包定制[聚合音源]
 * @description v10.20.0 竞速首批 ID 优先/搜索降档短窗口 + 预热优先后台升级 + 去重探针与 freshly exact 缓存免重探（19 登记源 / 19 上链 / 0 观察）
 * @version 10.20.0 竞速排序与分档等待、去重探针、exact 缓存免重探
 * @author 豆包定制
 */
var __lxSourceBundle = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __objRest = (source, exclude) => {
    var target = {};
    for (var prop in source)
      if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
        target[prop] = source[prop];
    if (source != null && __getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(source)) {
        if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
          target[prop] = source[prop];
      }
    return target;
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };


  var require_generated = __commonJS({
    "src/providers/generated.js"(exports, module) {
      module.exports = {
        "version": 2,
        "order": [
          "suyinKuwo",
          "wyOuter",
          "kuwoOfficial",
          "xinghaiBackend",
          "helloworldKw",
          "changqingVip",
          "qingliangTx",
          "luoyueTx",
          "audius",
          "nianxinMcp",
          "miguOfficial",
          "qishuiFallback",
          "kuwoStream",
          "cxzjaWy",
          "bileizhenWy",
          "nanorockyWy",
          "kugouOfficial",
          "baimusicWy",
          "yunmgeKw"
        ],
        "activeIds": [
          "suyinKuwo",
          "wyOuter",
          "kuwoOfficial",
          "xinghaiBackend",
          "helloworldKw",
          "changqingVip",
          "qingliangTx",
          "luoyueTx",
          "audius",
          "nianxinMcp",
          "miguOfficial",
          "qishuiFallback",
          "kuwoStream",
          "cxzjaWy",
          "bileizhenWy",
          "nanorockyWy",
          "kugouOfficial",
          "baimusicWy",
          "yunmgeKw"
        ],
        "probationIds": [],
        "summary": {
          "registered": 19,
          "active": 19,
          "probation": 0,
          "defaultEnabled": 16
        },
        "handlerNames": {
          "suyinKuwo": "suyinKuwoGetUrl",
          "wyOuter": "wyOuterGetUrl",
          "kuwoOfficial": "kuwoOfficialGetUrl",
          "xinghaiBackend": "xinghaiBackendGetUrl",
          "helloworldKw": "helloworldKwGetUrl",
          "changqingVip": "changqingGetUrl",
          "qingliangTx": "qingliangTxGetUrl",
          "luoyueTx": "luoyueTxGetUrl",
          "audius": "audiusGetUrl",
          "nianxinMcp": "nianxinMcpGetUrl",
          "miguOfficial": "miguOfficialGetUrl",
          "qishuiFallback": "qishuiFallbackGetUrl",
          "kuwoStream": "kuwoStreamGetUrl",
          "cxzjaWy": "cxzjaWyGetUrl",
          "bileizhenWy": "bileizhenWyGetUrl",
          "nanorockyWy": "nanorockyWyGetUrl",
          "kugouOfficial": "kugouOfficialGetUrl",
          "baimusicWy": "baimusicWyGetUrl",
          "yunmgeKw": "yunmgeKwGetUrl"
        },
        "sourceToggles": {
          "suyinKuwo": true,
          "wyOuter": true,
          "kuwoOfficial": true,
          "xinghaiBackend": true,
          "helloworldKw": true,
          "changqingVip": true,
          "qingliangTx": true,
          "luoyueTx": true,
          "audius": true,
          "nianxinMcp": true,
          "miguOfficial": true,
          "qishuiFallback": false,
          "kuwoStream": true,
          "cxzjaWy": false,
          "bileizhenWy": true,
          "nanorockyWy": true,
          "kugouOfficial": true,
          "baimusicWy": true,
          "yunmgeKw": false
        },
        "probeConfig": {
          "suyinKuwo": {
            "tier": "core",
            "probes": [
              {
                "quality": "flac",
                "useHandler": true,
                "songName": "__PROBE_SONG__"
              },
              {
                "quality": "320k",
                "useHandler": true,
                "songName": "__PROBE_SONG__"
              },
              {
                "quality": "128k",
                "useHandler": true,
                "songName": "__PROBE_SONG__"
              }
            ]
          },
          "wyOuter": {
            "tier": "core",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "wy",
            "handlerSong": {
              "id": "28875146",
              "songmid": "28875146",
              "name": "\u6D77\u9614\u5929\u7A7A (Live)",
              "singer": "Beyond",
              "duration": 369400
            }
          },
          "kuwoOfficial": {
            "tier": "secondary",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "kw",
            "handlerSong": {
              "name": "\u6674\u5929",
              "singer": "\u5468\u6770\u4F26",
              "duration": 271e3
            }
          },
          "xinghaiBackend": {
            "tier": "core",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "kw",
            "handlerSong": {
              "name": "\u6674\u5929",
              "singer": "\u5468\u6770\u4F26",
              "songmid": "228908",
              "id": "228908",
              "duration": 271e3
            }
          },
          "helloworldKw": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "kw",
            "handlerSong": {
              "rid": "228908",
              "name": "\u6674\u5929",
              "duration": 0
            }
          },
          "changqingVip": {
            "tier": "secondary",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "kw",
            "handlerSong": {
              "rid": "228908",
              "songmid": "228908",
              "id": "228908",
              "name": "\u6674\u5929",
              "singer": "\u5468\u6770\u4F26",
              "duration": 271e3
            }
          },
          "qingliangTx": {
            "tier": "secondary",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "tx",
            "handlerSong": {
              "songmid": "0039MnYb0qxYhV",
              "name": "\u6674\u5929",
              "singer": "\u5468\u6770\u4F26",
              "duration": 269e3
            }
          },
          "luoyueTx": {
            "tier": "secondary",
            "probes": [
              {
                "quality": "flac24bit",
                "useHandler": true,
                "handlerPlatform": "tx",
                "handlerSong": {
                  "songmid": "0039MnYb0qxYhV",
                  "name": "\u6674\u5929",
                  "singer": "\u5468\u6770\u4F26",
                  "duration": 269e3
                }
              },
              {
                "quality": "flac",
                "useHandler": true,
                "handlerPlatform": "tx",
                "handlerSong": {
                  "songmid": "0039MnYb0qxYhV",
                  "name": "\u6674\u5929",
                  "singer": "\u5468\u6770\u4F26",
                  "duration": 269e3
                }
              },
              {
                "quality": "320k",
                "useHandler": true,
                "handlerPlatform": "tx",
                "handlerSong": {
                  "songmid": "0039MnYb0qxYhV",
                  "name": "\u6674\u5929",
                  "singer": "\u5468\u6770\u4F26",
                  "duration": 269e3
                }
              },
              {
                "quality": "128k",
                "useHandler": true,
                "handlerPlatform": "tx",
                "handlerSong": {
                  "songmid": "0039MnYb0qxYhV",
                  "name": "\u6674\u5929",
                  "singer": "\u5468\u6770\u4F26",
                  "duration": 269e3
                }
              }
            ]
          },
          "audius": {
            "tier": "secondary",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "au",
            "handlerSong": {
              "songmid": "QJpGKw",
              "name": "HELLO",
              "singer": "YAN MI",
              "duration": 192e3
            }
          },
          "nianxinMcp": {
            "tier": "core",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "wy",
            "handlerSong": {
              "songmid": "347230",
              "id": "347230",
              "name": "\u6D77\u9614\u5929\u7A7A",
              "singer": "Beyond",
              "duration": 326e3
            }
          },
          "miguOfficial": {
            "tier": "core",
            "quality": "128k",
            "useHandler": true,
            "handlerPlatform": "mg",
            "handlerSong": {
              "songmid": "600914000002098075",
              "copyrightId": "6005751RNVE",
              "id": "600914000002098075",
              "name": "\u6D77\u9614\u5929\u7A7A",
              "singer": "Beyond",
              "duration": 325e3
            }
          },
          "qishuiFallback": {
            "tier": "secondary",
            "probes": [
              {
                "quality": "flac",
                "useHandler": true,
                "handlerPlatform": "kw",
                "handlerSong": {
                  "id": "7058504108760401921",
                  "songmid": "7058504108760401921",
                  "name": "\u6210\u90FD",
                  "singer": "\u8D75\u96F7",
                  "duration": 328e3
                }
              },
              {
                "quality": "128k",
                "useHandler": true,
                "handlerPlatform": "kw",
                "handlerSong": {
                  "id": "7058504108760401921",
                  "songmid": "7058504108760401921",
                  "name": "\u6210\u90FD",
                  "singer": "\u8D75\u96F7",
                  "duration": 328e3
                }
              }
            ]
          },
          "kuwoStream": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "kw",
            "handlerSong": {
              "rid": 228908,
              "songmid": "228908",
              "id": "228908",
              "name": "\u6674\u5929",
              "singer": "\u5468\u6770\u4F26",
              "duration": 269800
            }
          },
          "cxzjaWy": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "wy",
            "handlerSong": {
              "songmid": "347230",
              "id": "347230",
              "name": "\u6D77\u9614\u5929\u7A7A",
              "singer": "Beyond",
              "duration": 326e3
            }
          },
          "bileizhenWy": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "wy",
            "handlerSong": {
              "songmid": "347230",
              "id": "347230",
              "name": "\u6D77\u9614\u5929\u7A7A",
              "singer": "Beyond",
              "duration": 326e3
            }
          },
          "nanorockyWy": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "wy",
            "handlerSong": {
              "songmid": "347230",
              "id": "347230",
              "name": "\u6D77\u9614\u5929\u7A7A",
              "singer": "Beyond",
              "duration": 326e3
            }
          },
          "kugouOfficial": {
            "tier": "secondary",
            "probes": [
              {
                "quality": "flac",
                "useHandler": true,
                "handlerPlatform": "kg",
                "handlerSong": {
                  "name": "\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)",
                  "singer": "jaycd",
                  "duration": 182e3
                }
              },
              {
                "quality": "320k",
                "useHandler": true,
                "handlerPlatform": "kg",
                "handlerSong": {
                  "name": "\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)",
                  "singer": "jaycd",
                  "duration": 182e3
                }
              },
              {
                "quality": "128k",
                "useHandler": true,
                "handlerPlatform": "kg",
                "handlerSong": {
                  "name": "\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)",
                  "singer": "jaycd",
                  "duration": 182e3
                }
              }
            ]
          },
          "baimusicWy": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "wy",
            "handlerSong": {
              "songmid": "347230",
              "id": "347230",
              "name": "\u6D77\u9614\u5929\u7A7A",
              "singer": "Beyond",
              "duration": 326e3
            }
          },
          "yunmgeKw": {
            "tier": "secondary",
            "quality": "flac",
            "useHandler": true,
            "handlerPlatform": "kw",
            "handlerSong": {
              "rid": "228908",
              "songmid": "228908",
              "id": "228908",
              "name": "\u6674\u5929",
              "singer": "\u5468\u6770\u4F26",
              "duration": 269e3
            }
          }
        },
        "faultDomains": {
          "suyinKuwo": "oiapi",
          "wyOuter": "163-outer",
          "kuwoOfficial": "kuwo-official",
          "xinghaiBackend": "kxwa",
          "helloworldKw": "helloworld",
          "changqingVip": "haitangw",
          "qingliangTx": "qingliang",
          "luoyueTx": "vkeys",
          "audius": "audius",
          "nianxinMcp": "nianxin",
          "miguOfficial": "migu-official",
          "qishuiFallback": "qishui",
          "kuwoStream": "kwstream",
          "cxzjaWy": "cxzja",
          "bileizhenWy": "bileizhen",
          "nanorockyWy": "nanorocky",
          "kugouOfficial": "kugou-official",
          "baimusicWy": "baimusic",
          "yunmgeKw": "yunmge"
        },
        "endpoints": {
          "suyinKuwo": [
            "https://oiapi.net/api/Kuwo"
          ],
          "wyOuter": [
            "https://music.163.com/song/media/outer/url?id={id}.mp3"
          ],
          "kuwoOfficial": [
            "https://search.kuwo.cn/r.s",
            "https://antiserver.kuwo.cn/anti.s",
            "https://nmobi.kuwo.cn/mobi.s"
          ],
          "xinghaiBackend": [
            "https://yy.kxwa.top/lx/api/"
          ],
          "helloworldKw": [
            "https://nmobi.kuwo.cn/mobi.s",
            "https://nmsublist.kuwo.cn/mobi.s"
          ],
          "changqingVip": [
            "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}",
            "https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}",
            "https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level={level}"
          ],
          "qingliangTx": [
            "https://music.lzmhhh.com/api/music/url",
            "https://api.xunhuisi.store/API/QQMusic/Song.php"
          ],
          "luoyueTx": [
            "https://api.vkeys.cn/music/tencent/song/link"
          ],
          "audius": [
            "https://api.audius.co/v1"
          ],
          "nianxinMcp": [
            "https://mcp.nianxinxz.com/share/ceshi/",
            "https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3"
          ],
          "miguOfficial": [
            "https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do",
            "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0",
            "https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4"
          ],
          "qishuiFallback": [
            "https://yy.kxwa.top/lx/api/qs.php",
            "https://yy.kxwa.top/lx/api/",
            "https://zrcdy.dpdns.org/lx/api/qs.php",
            "http://molan.guoyue2010.cn/qishui2.php",
            "https://beta-luna.douyin.com/luna/h5/track_v2",
            "https://api-vehicle.volcengine.com/v1/video/url"
          ],
          "kuwoStream": [
            "http://175.27.166.236:8928/kwstream"
          ],
          "cxzjaWy": [
            "https://api.cxzja.cn/api/wymusic"
          ],
          "bileizhenWy": [
            "https://api.bileizhen.top/api/netease"
          ],
          "nanorockyWy": [
            "https://metingapi.nanorocky.top/"
          ],
          "kugouOfficial": [
            "https://songsearch.kugou.com/song_search_v2",
            "https://trackercdn.kugou.com/i/v2/"
          ],
          "baimusicWy": [
            "http://106.55.0.102/baimusic/musicurl.php"
          ],
          "yunmgeKw": [
            "https://api.yunmge.com/api/song_kuwo"
          ]
        },
        "deliveryPlatform": {
          "suyinKuwo": "kw",
          "kugouOfficial": "kg"
        },
        "qualityMaps": {
          "xinghaiBackend": {
            "xinghaiBackend": {
              "kw": {
                "128k": "128k",
                "320k": "320k",
                "flac": "flac",
                "flac24bit": "flac"
              },
              "wy": {
                "128k": "128k",
                "320k": "320k",
                "flac": "flac",
                "flac24bit": "master"
              },
              "kg": {
                "128k": "128k",
                "320k": "320k",
                "flac": "flac",
                "flac24bit": "hires"
              }
            }
          },
          "helloworldKw": {
            "helloworldKwBr": {
              "128k": "128kmp3",
              "320k": "320kmp3",
              "flac": "2000kflac",
              "flac24bit": "4000kflac"
            }
          },
          "changqingVip": {
            "changqingKgLevel": {
              "128k": "standard",
              "320k": "exhigh",
              "flac": "lossless"
            }
          },
          "luoyueTx": {
            "luoyueTx": {
              "128k": "6",
              "320k": "8",
              "flac": "10",
              "flac24bit": "14"
            }
          },
          "nianxinMcp": {
            "nianxinMcpLevels": {
              "128k": "standard",
              "320k": "exhigh",
              "flac": "lossless",
              "flac24bit": "jymaster"
            }
          },
          "qishuiFallback": {
            "qishuiQs": {
              "128k": "higher",
              "320k": "highest"
            },
            "qishuiMolan": {
              "128k": "Q08",
              "320k": "Q06",
              "flac": "Q02"
            },
            "qishuiMolanExpect": {
              "128k": "higher",
              "320k": "highest",
              "flac": "lossless"
            }
          },
          "kuwoStream": {
            "kuwoStreamLevels": {
              "flac24bit": [
                "master",
                "atmos_plus",
                "atmos"
              ],
              "flac": [
                "atmos",
                "atmos_plus",
                "master"
              ],
              "320k": [
                "atmos",
                "atmos_plus",
                "master"
              ],
              "128k": [
                "atmos",
                "atmos_plus",
                "master"
              ]
            }
          },
          "cxzjaWy": {
            "cxzjaWyLevel": {
              "128k": "standard",
              "320k": "exhigh",
              "flac": "lossless"
            }
          },
          "bileizhenWy": {
            "bileizhenWyLevel": {
              "128k": "standard",
              "320k": "exhigh",
              "flac": "lossless",
              "flac24bit": "hires"
            }
          },
          "nanorockyWy": {
            "nanorockyWyBr": {
              "128k": "128",
              "320k": "320",
              "flac": "999000",
              "flac24bit": "999000"
            }
          },
          "kugouOfficial": {
            "kugouField": {
              "128k": "FileHash",
              "320k": "HQFileHash",
              "flac": "SQFileHash"
            },
            "kugouPriv": {
              "128k": [
                "Privilege",
                "PayType"
              ],
              "320k": [
                "HQPrivilege",
                "HQPayType"
              ],
              "flac": [
                "SQPrivilege",
                "SQPayType"
              ]
            }
          },
          "baimusicWy": {
            "baimusicWyQuality": {
              "128k": "128k",
              "320k": "320k",
              "flac": "flac"
            }
          },
          "yunmgeKw": {
            "yunmgeKwLabel": {
              "128k": "128kmp3",
              "320k": "320kmp3",
              "flac": "2000kflac"
            }
          }
        },
        "deliveryPolicies": {
          "helloworldKw": {
            "lossyUrlGuard": true
          },
          "changqingVip": {
            "lossyUrlGuard": true
          },
          "yunmgeKw": {
            "lossyUrlGuard": true
          }
        },
        "crossSearchEndpoints": {
          "tx": "https://c.y.qq.com/soso/fcgi-bin/client_search_cp",
          "wy": "https://music.163.com/api/search/get/web"
        },
        "hostkeeperRules": [
          "antiserver.kuwo.cn",
          "api-vehicle.volcengine.com",
          "api.audius.co",
          "api.bileizhen.top",
          "api.cxzja.cn",
          "api.vkeys.cn",
          "api.xunhuisi.store",
          "api.yunmge.com",
          "app.c.nf.migu.cn",
          "app.c.vip.migu.cn",
          "beta-luna.douyin.com",
          "c.y.qq.com",
          "mcp.nianxinxz.com",
          "metingapi.nanorocky.top",
          "molan.guoyue2010.cn",
          "music.163.com",
          "music.haitangw.cc",
          "music.lzmhhh.com",
          "music.nxinxz.com",
          "musicapi.haitangw.net",
          "nmobi.kuwo.cn",
          "nmsublist.kuwo.cn",
          "oiapi.net",
          "search.kuwo.cn",
          "songsearch.kugou.com",
          "trackercdn.kugou.com",
          "yy.kxwa.top",
          "zrcdy.dpdns.org"
        ],
        "rawIpEndpoints": [
          "106.55.0.102",
          "175.27.166.236"
        ],
        "sharedInfrastructure": {
          "observedAt": "2026-12-23",
          "groups": [
            {
              "cidr": "112.84.131.0/24",
              "hosts": {
                "mcp.nianxinxz.com": "112.84.131.71",
                "music.nxinxz.com": "112.84.131.71",
                "api.xunhuisi.store": "112.84.131.71",
                "metingapi.nanorocky.top": "112.84.131.78"
              },
              "hostSources": {
                "mcp.nianxinxz.com": [
                  "nianxinMcp"
                ],
                "music.nxinxz.com": [
                  "nianxinMcp"
                ],
                "api.xunhuisi.store": [
                  "qingliangTx"
                ],
                "metingapi.nanorocky.top": [
                  "nanorockyWy"
                ]
              },
              "sources": [
                "qingliangTx",
                "nianxinMcp",
                "nanorockyWy"
              ],
              "faultDomains": [
                "nanorocky",
                "nianxin",
                "qingliang"
              ],
              "note": "\u540C /24 \u627F\u8F7D\u5FF5\u5FC3 MCP\uFF08mcp/music \u540C\u89E3\u6790\u7EC4\uFF09\u3001\u6674\u4EAE\u5907\u7528\u4E0E NanoRocky\uFF1B\u4EFB\u4E00\u4E3B\u673A/\u8DEF\u7531\u6545\u969C\u53EF\u80FD\u540C\u65F6\u5F71\u54CD\u591A\u6E90"
            },
            {
              "cidr": "154.219.110.116/32",
              "hosts": {
                "yy.kxwa.top": "154.219.110.116",
                "zrcdy.dpdns.org": "154.219.110.116"
              },
              "hostSources": {
                "yy.kxwa.top": [
                  "xinghaiBackend",
                  "qishuiFallback"
                ],
                "zrcdy.dpdns.org": [
                  "qishuiFallback"
                ]
              },
              "sources": [
                "xinghaiBackend",
                "qishuiFallback"
              ],
              "faultDomains": [
                "kxwa",
                "qishui"
              ],
              "note": "\u661F\u6D77\u540E\u7AEF\u4E0E\u6C7D\u6C34\u515C\u5E95\u5171\u4EAB\u540C\u4E00\u4E3B\u673A IP\uFF08kxwa \u4E3B\u673A\u540C\u65F6\u63D0\u4F9B qs.php \u641C\u7D22\uFF09"
            }
          ],
          "domainExpiry": {
            "haitangw.cc": {
              "expiresAt": "2027-02-21",
              "note": "\u5386\u53F2\u5907\u7528\u57DF\u540D\uFF0C\u5DF2\u4E0D\u5728\u4EA7\u7269\u7AEF\u70B9\uFF1B\u907F\u514D\u56DE\u6D41"
            },
            "wwwweb.top": {
              "expiresAt": "2027-01-24",
              "note": "\u539F ikun \u57DF\u540D\uFF0Cikun \u5DF2\u9000\u5F79"
            },
            "nianxinxz.com": {
              "expiresAt": "2027-03-17",
              "note": "\u5FF5\u5FC3 MCP\uFF08wy/tx/kg/kw\uFF09\u91CD\u8981\u6E90\uFF0C\u4E34\u671F\u9700\u7EED\u8D39\u76D1\u63A7"
            },
            "kxwa.top": {
              "expiresAt": "2027-07-11",
              "note": "\u661F\u6D77\u540E\u7AEF/\u6C7D\u6C34\u515C\u5E95\uFF0C2026-07 \u65B0\u6CE8\u518C\uFF0C\u5E74\u8F7B\u57DF\u540D"
            }
          }
        }
      };
    }
  });


  var require_source_switch = __commonJS({
    "src/core/35-source-switch.js"(exports, module) {
      var { sourceToggles: SOURCE_TOGGLES } = require_generated();
      var userEnabled = __spreadValues({}, SOURCE_TOGGLES);
      var autoOff = {};
      var autoOffReason = {};
      var autoOffAt = {};
      function isUserEnabled(id) {
        return userEnabled[id] !== false;
      }
      function isAutoOff(id) {
        return !!autoOff[id];
      }
      function effectiveEnabled(id) {
        return isUserEnabled(id) && !isAutoOff(id);
      }
      var runtimeToggles = {};
      for (const id of Object.keys(SOURCE_TOGGLES)) {
        Object.defineProperty(runtimeToggles, id, {
          enumerable: true,
          configurable: true,
          get() {
            return effectiveEnabled(id);
          },
          set(value) {
            userEnabled[id] = !!value;
            if (value) delete autoOff[id];
          }
        });
      }
      var manualOff = {};
      var manualOffAt = {};
      module.exports = {
        SOURCE_TOGGLES,
        userEnabled,
        autoOff,
        autoOffReason,
        autoOffAt,
        isUserEnabled,
        isAutoOff,
        effectiveEnabled,
        runtimeToggles,
        manualOff,
        manualOffAt
      };
    }
  });


  var require_handler_registry = __commonJS({
    "src/core/26-handler-registry.js"(exports, module) {
      var SOURCE_HANDLERS = {};
      module.exports = { SOURCE_HANDLERS };
    }
  });


  var require_breaker_state = __commonJS({
    "src/core/34-breaker-state.js"(exports, module) {
      var { SOURCE_HANDLERS } = require_handler_registry();
      var breakerMap = new Map();
      var playDeadStreak = new Map();
      var playDeadQuality = new Map();
      var playDeadDeadline = new Map();
      var resolveDeadStreak = new Map();
      var resolveDeadDeadline = new Map();
      var qualitySkipProbeAt = new Map();
      var qualityShortCircuitKey = (id, quality) => `${id}:${String(quality || "").toLowerCase()}`;
      function getBreaker(sourceId) {
        if (!breakerMap.has(sourceId)) {
          breakerMap.set(sourceId, {
            state: "closed",
            failureCount: 0,
            lastFailureTime: 0,
            totalRequests: 0,
            totalSuccess: 0,
            totalTime: 0,

            probeRequests: 0,
            probeSuccess: 0,
            probeTime: 0,


            copyrightFail: 0,

            byQuality: {},

            rateLimitCount: 0,
            rateLimitUntil: 0,
            rateLimited: false,

            lastQuality: null
          });
        }
        return breakerMap.get(sourceId);
      }
      function forceQualityProbe(sourceId, quality) {
        if (!SOURCE_HANDLERS[sourceId]) return false;
        const q = String(quality || "flac").toLowerCase();
        qualitySkipProbeAt.set(qualityShortCircuitKey(sourceId, q), Date.now());
        return true;
      }
      module.exports = {
        breakerMap,
        playDeadStreak,
        playDeadQuality,
        playDeadDeadline,
        resolveDeadStreak,
        resolveDeadDeadline,
        qualitySkipProbeAt,
        qualityShortCircuitKey,
        getBreaker,
        forceQualityProbe
      };
    }
  });


  var require_error_codes = __commonJS({
    "src/core/02-error-codes.js"(exports, module) {
      var ERROR_CODES = {
        NETWORK_TIMEOUT: "NETWORK_TIMEOUT",

        BUDGET_EXHAUSTED: "BUDGET_EXHAUSTED",
        NETWORK_ERROR: "NETWORK_ERROR",
        PARAM_ERROR: "PARAM_ERROR",
        RATE_LIMIT: "RATE_LIMIT",
        SERVER_ERROR: "SERVER_ERROR",
        NOT_FOUND: "NOT_FOUND",
        MISMATCH: "SONG_MISMATCH",
        CONFIG_ERROR: "CONFIG_ERROR",
        LINK_EXPIRED: "LINK_EXPIRED",


        PREVIEW_FRAGMENT: "PREVIEW_FRAGMENT",

        NOT_AUDIO: "NOT_AUDIO",

        STREAM_PLAYLIST: "STREAM_PLAYLIST",

        TRUNCATED_MEDIA: "TRUNCATED_MEDIA",

        BAD_ENVELOPE: "BAD_ENVELOPE",

        CONTRACT_ERROR: "CONTRACT_ERROR",



        PLAYBACK_FAILED: "PLAYBACK_FAILED",


        UNSUPPORTED_ACTION: "UNSUPPORTED_ACTION",
        CANCELED: "CANCELED"

      };
      module.exports = { ERROR_CODES };
    }
  });


  var require_config = __commonJS({
    "src/core/02-config.js"(exports, module) {
      var SOURCE_VERSION = true ? "10.20.0" : "10.20.0";
      var DEFAULT_PROBE_SONG_POOL = ["\u6674\u5929", "\u6D77\u9614\u5929\u7A7A", "\u7A3B\u9999", "\u9752\u82B1\u74F7", "\u4E03\u91CC\u9999", "\u591C\u66F2", "\u540E\u6765", "\u5149\u5E74\u4E4B\u5916", "\u6F14\u5458", "\u5E73\u51E1\u4E4B\u8DEF", "\u6210\u90FD", "\u5C0F\u5E78\u8FD0"];
      function normalizeProbeSongPool(value) {
        if (!Array.isArray(value)) return null;
        const out = [];
        for (const item of value) {
          if (typeof item !== "string") continue;
          const name = item.trim();
          if (!name || name.length > 20) continue;
          if (!out.includes(name)) out.push(name);
        }
        return out.length && out.length <= 20 ? out : null;
      }
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s;
      var USER_CONFIG = {
        ikunApiKey: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.ikunApiKey || "",

        lingchuanApiKey: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.lingchuanApiKey || "",
        xinghaiDeviceId: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.xinghaiDeviceId || "",


        cxzjaWyToken: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.cxzjaWyToken || "",
        yunmgeKwToken: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.yunmgeKwToken || "",
        huibqRequestKey: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.huibqRequestKey || "",
        suyinQQKey: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.suyinQQKey || "",




        verifyDelivery: (_a = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyDelivery) != null ? _a : true,
        truthfulQuality: (_b = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.truthfulQuality) != null ? _b : true,
        qualityFloor: (_c = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.qualityFloor) != null ? _c : true,
        verifyOnCacheHit: (_d = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyOnCacheHit) != null ? _d : true,


        crossPlatformEnabled: (_e = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.crossPlatformEnabled) != null ? _e : true,
        crossPlatformGraceMs: (_f = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.crossPlatformGraceMs) != null ? _f : 3e3,
        crossPlatformSearchTimeoutMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.crossPlatformSearchTimeoutMs || 3e3,


        previewUrlPreFilter: (_g = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.previewUrlPreFilter) != null ? _g : false,
        fragmentFallback: (_h = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.fragmentFallback) != null ? _h : true,



        fragmentFallbackMinSec: (_i = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.fragmentFallbackMinSec) != null ? _i : 30,


        verifyTimeoutMs: (_j = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyTimeoutMs) != null ? _j : 3e3,
        verifyMinOriginalSec: (_k = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyMinOriginalSec) != null ? _k : 90,
        verifyDurRatio: (_l = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyDurRatio) != null ? _l : 0.6,
        verifyDurGapSec: (_m = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyDurGapSec) != null ? _m : 15,
        verifyDurMaxRatio: (_n = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyDurMaxRatio) != null ? _n : 1.5,
        verifyDurMaxGapSec: (_o = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyDurMaxGapSec) != null ? _o : 180,


        verifyMinPlausibleSec: (_p = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyMinPlausibleSec) != null ? _p : 45,


        verifyRetryTimeoutMs: (_q = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.verifyRetryTimeoutMs) != null ? _q : 8e3,
        cacheTtlMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.cacheTtlMs || 216e5,

        cacheTtlHighQualityMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.cacheTtlHighQualityMs || 18e5,

        failCacheNotFoundMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.failCacheNotFoundMs || 36e5,

        failCacheExpiredMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.failCacheExpiredMs || 6e4,

        breakerThreshold: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.breakerThreshold || 3,

        breakerCooldownMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.breakerCooldownMs || 18e4,

        rateLimitBackoffMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.rateLimitBackoffMs || 3e4,

        maxConcurrency: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.maxConcurrency || 2,

        rateWindowMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.rateWindowMs || 3e3,

        rateWindowMax: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.rateWindowMax || 5,

        healthCheckIntervalMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.healthCheckIntervalMs || 6e5,

        healthCheckJitterRatio: (_r = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.healthCheckJitterRatio) != null ? _r : 0.1,

        healthCheckPauseRetryMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.healthCheckPauseRetryMs || 6e4,

        probeSongPool: normalizeProbeSongPool(typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.probeSongPool) || DEFAULT_PROBE_SONG_POOL,

        probeTierCoreInterval: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.probeTierCoreInterval || 1,

        probeTierSecondaryInterval: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.probeTierSecondaryInterval || 3,

        probeConcurrency: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.probeConcurrency || 3,

        raceMatchWaitMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.raceMatchWaitMs || 600,

        allFailShortTtlMs: (_s = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.allFailShortTtlMs) != null ? _s : 3e4,

        raceBudgetMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.raceBudgetMs || 12e3,



        raceBudgetPerQuality: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.raceBudgetPerQuality || { flac: 6e3, "320k": 5e3, "128k": 5e3, flac24bit: 2500 },

        raceBudgetFloorMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.raceBudgetFloorMs != null ? globalThis.__lxSourceConfig.raceBudgetFloorMs : 3e3,

        raceBatchSize: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.raceBatchSize || 3,

        raceBatchStaggerMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.raceBatchStaggerMs || 300,

        coldStartTimeoutMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.coldStartTimeoutMs || 5e3,

        coldStartProbeTimeoutMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.coldStartProbeTimeoutMs || 3e4,

        coldStartWarmTtlMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.coldStartWarmTtlMs || 3e5,

        qualityShortCircuit: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig ? globalThis.__lxSourceConfig.qualityShortCircuit : void 0,

        coldStartWarmEnabled: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig ? globalThis.__lxSourceConfig.coldStartWarmEnabled : void 0,

        qualityShortCircuitSamples: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.qualityShortCircuitSamples || 3,

        qualityShortCircuitProbeMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.qualityShortCircuitProbeMs || 36e5,

        qualityShortCircuitUniqueProbeMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.qualityShortCircuitUniqueProbeMs || 6e5,

        playDeadReviveMs: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.playDeadReviveMs || 3e5,


        memoryMapMax: typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.memoryMapMax || 2e3
      };
      function cfg(key, def) {
        const v = USER_CONFIG[key];
        if (v === void 0 || v === null || v === "") return def;
        if (typeof def === "number" && !Number.isFinite(v)) return def;
        return v;
      }
      module.exports = { DEFAULT_PROBE_SONG_POOL, normalizeProbeSongPool, USER_CONFIG, cfg, SOURCE_VERSION };
    }
  });


  var require_verdict = __commonJS({
    "src/core/05-verdict.js"(exports, module) {
      var { ERROR_CODES } = require_error_codes();
      var { cfg } = require_config();
      function normalizeErrCode(err, fallback) {
        if (!err || err.code) return err;
        const msg = String(err.message || "");
        const hitKey = Object.keys(ERROR_CODES).find((k) => msg.startsWith(k + ":") || msg.startsWith(ERROR_CODES[k] + ":"));
        err.code = hitKey ? ERROR_CODES[hitKey] : fallback || ERROR_CODES.NETWORK_ERROR;
        return err;
      }
      var CODE_HINT = {
        [ERROR_CODES.PREVIEW_FRAGMENT]: "\u8BE5\u66F2\u76EE\u53EA\u63D0\u4F9B\u8BD5\u542C\u7247\u6BB5\uFF08\u5DF2\u5C3D\u91CF\u7ED9\u51FA\u53EF\u7528\u7247\u6BB5\uFF09",
        [ERROR_CODES.NOT_AUDIO]: "\u63A5\u53E3\u8FD4\u56DE\u7684\u4E0D\u662F\u6709\u6548\u97F3\u9891\u5185\u5BB9",
        [ERROR_CODES.STREAM_PLAYLIST]: "\u63A5\u53E3\u8FD4\u56DE\u7684\u662F\u6D41\u64AD\u653E\u5217\u8868\uFF0C\u64AD\u653E\u5668\u4E0D\u652F\u6301",
        [ERROR_CODES.TRUNCATED_MEDIA]: "\u97F3\u9891\u6570\u636E\u4E0D\u5B8C\u6574\uFF08\u6587\u4EF6\u622A\u65AD\u6216\u4F53\u79EF\u4E0E\u65F6\u957F\u660E\u663E\u4E0D\u7B26\uFF09",
        [ERROR_CODES.BAD_ENVELOPE]: "\u6865\u5A92\u4F53\u4FE1\u5C01\u7ED3\u6784\u6216\u957F\u5EA6\u4E0D\u7B26",
        [ERROR_CODES.BUDGET_EXHAUSTED]: "\u672C\u5730\u53D6\u94FE\u9884\u7B97\u8017\u5C3D\uFF08\u4E0D\u662F\u4E0A\u6E38\u8D85\u65F6\uFF09",
        [ERROR_CODES.PLAYBACK_FAILED]: "\u8BE5\u97F3\u6E90\u6B63\u5728\u6458\u9664\u671F\u6216\u534A\u5F00\u540D\u989D\u5DF2\u88AB\u5360\u7528\uFF08\u672C\u5730\u62E6\u622A\uFF0C\u672A\u8BF7\u6C42\u4E0A\u6E38\uFF09",
        [ERROR_CODES.CANCELED]: "\u8BF7\u6C42\u5DF2\u53D6\u6D88",
        [ERROR_CODES.UNSUPPORTED_ACTION]: "\u8BE5\u97F3\u6E90\u4E0D\u652F\u6301\u6B64\u64CD\u4F5C"
      };
      var FAIL_CACHE_TTL_BY_CODE = {
        [ERROR_CODES.NOT_FOUND]: 60 * 60 * 1e3,

        [ERROR_CODES.MISMATCH]: 60 * 60 * 1e3,

        [ERROR_CODES.LINK_EXPIRED]: 60 * 1e3,

        [ERROR_CODES.PARAM_ERROR]: 60 * 1e3,


        [ERROR_CODES.PREVIEW_FRAGMENT]: 30 * 1e3,

        [ERROR_CODES.NOT_AUDIO]: 60 * 1e3,

        [ERROR_CODES.STREAM_PLAYLIST]: 60 * 1e3,

        [ERROR_CODES.TRUNCATED_MEDIA]: 0,

        [ERROR_CODES.BAD_ENVELOPE]: 0,

        [ERROR_CODES.RATE_LIMIT]: 0,

        [ERROR_CODES.NETWORK_TIMEOUT]: 0,

        [ERROR_CODES.BUDGET_EXHAUSTED]: 0,

        [ERROR_CODES.NETWORK_ERROR]: 0,

        [ERROR_CODES.SERVER_ERROR]: 0,

        [ERROR_CODES.PLAYBACK_FAILED]: 0,

        [ERROR_CODES.CANCELED]: 0,
        [ERROR_CODES.UNSUPPORTED_ACTION]: 0
      };
      var QUALITY_BUSINESS_CODES = new Set([
        ERROR_CODES.NOT_FOUND,
        ERROR_CODES.MISMATCH,
        ERROR_CODES.PREVIEW_FRAGMENT
      ]);
      var QUALITY_DELIVERY_CODES = new Set([
        ERROR_CODES.NOT_AUDIO,
        ERROR_CODES.STREAM_PLAYLIST,
        ERROR_CODES.BAD_ENVELOPE,
        ERROR_CODES.TRUNCATED_MEDIA
      ]);
      var QUALITY_TRANSIENT_CODES = new Set([
        ERROR_CODES.BUDGET_EXHAUSTED,
        ERROR_CODES.LINK_EXPIRED,
        ERROR_CODES.NETWORK_TIMEOUT,
        ERROR_CODES.NETWORK_ERROR,
        ERROR_CODES.SERVER_ERROR,
        ERROR_CODES.PARAM_ERROR,
        ERROR_CODES.CONFIG_ERROR
      ]);
      var ADMISSION_POLICY = {

        PASS: { deliverable: true, ttlMs: 0, health: "success", playDead: false, resolveDead: false, sourceCooldownMs: 0 },
        FRAGMENT: { deliverable: true, ttlMs: 3e4, health: "businessFail", playDead: false, resolveDead: false, sourceCooldownMs: 0 },
        NOT_AUDIO: { deliverable: false, ttlMs: 6e4, health: "businessFail", playDead: false, resolveDead: false, sourceCooldownMs: 0 },
        RATE_LIMITED: { deliverable: false, ttlMs: 0, health: "businessFail", playDead: false, resolveDead: false, sourceCooldownMs: 0 },
        BUSINESS: { deliverable: false, ttlMs: 36e5, health: "businessFail", playDead: false, resolveDead: false, sourceCooldownMs: 0 },
        TRANSIENT: { deliverable: false, ttlMs: 0, health: "hardFail", playDead: false, resolveDead: true, sourceCooldownMs: 0 },
        BROKEN: { deliverable: false, ttlMs: 6e4, health: "businessFail", playDead: false, resolveDead: false, sourceCooldownMs: 0 },

        BUDGET: { deliverable: false, ttlMs: 0, health: "businessFail", playDead: false, resolveDead: false, sourceCooldownMs: 0 },

        PLAYBACK_DEAD: { deliverable: false, ttlMs: 0, health: "skip", playDead: false, resolveDead: false, sourceCooldownMs: 0 },

        CANCELED: { deliverable: false, ttlMs: 0, health: "skip", playDead: false, resolveDead: false, sourceCooldownMs: 0 }
      };
      var CODE_RANK = {
        [ERROR_CODES.NOT_AUDIO]: 3,
        [ERROR_CODES.PREVIEW_FRAGMENT]: 3,
        [ERROR_CODES.STREAM_PLAYLIST]: 3,
        [ERROR_CODES.NOT_FOUND]: 2,
        [ERROR_CODES.MISMATCH]: 2,
        [ERROR_CODES.LINK_EXPIRED]: 2,
        [ERROR_CODES.PARAM_ERROR]: 2,
        [ERROR_CODES.CONFIG_ERROR]: 2,
        [ERROR_CODES.RATE_LIMIT]: 1,

        [ERROR_CODES.BUDGET_EXHAUSTED]: 2,
        [ERROR_CODES.NETWORK_TIMEOUT]: 1,
        [ERROR_CODES.NETWORK_ERROR]: 1,
        [ERROR_CODES.SERVER_ERROR]: 1,

        [ERROR_CODES.PLAYBACK_FAILED]: 1,
        [ERROR_CODES.TRUNCATED_MEDIA]: 3,
        [ERROR_CODES.BAD_ENVELOPE]: 3,
        [ERROR_CODES.CANCELED]: 1,
        [ERROR_CODES.UNSUPPORTED_ACTION]: 2
      };
      function verdictOfCode(code) {
        switch (code) {
          case ERROR_CODES.RATE_LIMIT:
            return "RATE_LIMITED";
          case ERROR_CODES.NOT_FOUND:
          case ERROR_CODES.MISMATCH:
          case ERROR_CODES.LINK_EXPIRED:
            return "BUSINESS";
          case ERROR_CODES.NOT_AUDIO:
          case ERROR_CODES.STREAM_PLAYLIST:
            return "NOT_AUDIO";
          case ERROR_CODES.PREVIEW_FRAGMENT:
            return "FRAGMENT";

          case ERROR_CODES.TRUNCATED_MEDIA:
          case ERROR_CODES.BAD_ENVELOPE:
          case ERROR_CODES.UNSUPPORTED_ACTION:
            return "BROKEN";
          case ERROR_CODES.CANCELED:
            return "CANCELED";
          case ERROR_CODES.PARAM_ERROR:
          case ERROR_CODES.CONFIG_ERROR:
            return "BROKEN";
          case ERROR_CODES.BUDGET_EXHAUSTED:
            return "BUDGET";


          case ERROR_CODES.PLAYBACK_FAILED:
            return "PLAYBACK_DEAD";
          default:
            return "TRANSIENT";
        }
      }
      function extractErrorCode(e) {
        if (e && e.code) return e.code;
        const m = String(e && e.message || "").match(/^([A-Z_]+):/);
        if (!m) return ERROR_CODES.NETWORK_ERROR;
        const prefix = m[1];
        if (ERROR_CODES[prefix]) return ERROR_CODES[prefix];
        const byValue = Object.keys(ERROR_CODES).find((k) => ERROR_CODES[k] === prefix);
        return byValue ? ERROR_CODES[byValue] : ERROR_CODES.NETWORK_ERROR;
      }
      var CROSS_NO_FALLBACK_CODES = new Set([
        ERROR_CODES.NETWORK_ERROR,
        ERROR_CODES.NETWORK_TIMEOUT,
        ERROR_CODES.BUDGET_EXHAUSTED,
        ERROR_CODES.PARAM_ERROR,
        ERROR_CODES.CONFIG_ERROR,
        ERROR_CODES.CANCELED
      ]);
      function crossFallbackPolicy(err) {
        if (!err) return { fallback: true, reason: "UNKNOWN" };
        const code = String(extractErrorCode(err) || "");
        if (err.canceled === true || code === ERROR_CODES.CANCELED) return { fallback: false, reason: "canceled" };
        if (err.fromFailCache === true) {
          const failCode = String(err.failCode || code);
          if (failCode === ERROR_CODES.RATE_LIMIT) return { fallback: true, reason: "fail-cache-rate-limit" };
          return { fallback: false, reason: `fail-cache:${failCode}` };
        }
        if (err.isThrottleSkip === true || err.localProtect === true) return { fallback: false, reason: "local-protect" };
        if (CROSS_NO_FALLBACK_CODES.has(code)) return { fallback: false, reason: code || "budget" };
        return { fallback: true, reason: code || "FAILED" };
      }
      var codeRank = (c) => CODE_RANK[c] || 1;
      var EVIDENCE_ORDER = { none: 0, weak: 1, medium: 2, strong: 3 };
      function strongestEvidence(list) {
        let best = "none";
        for (const e of list || []) {
          const v = String(e || "none");
          if ((EVIDENCE_ORDER[v] || 0) > (EVIDENCE_ORDER[best] || 0)) best = v;
        }
        return best;
      }
      function classifyQualityFailureCode(code) {
        const c = String(code || "").toUpperCase();
        if (!c) return "unknown";
        if (c === ERROR_CODES.RATE_LIMIT) return "rate_limit";
        if (QUALITY_BUSINESS_CODES.has(c)) return "business";
        if (QUALITY_DELIVERY_CODES.has(c)) return "delivery";
        if (QUALITY_TRANSIENT_CODES.has(c)) return "transient";
        return "unknown";
      }
      function qualityCeilingReasonForCodes(codes) {
        const list = (codes || []).map(classifyQualityFailureCode);
        if (list.includes("business")) return "definitive";
        if (list.includes("delivery") || list.includes("transient")) return "transient";
        if (list.includes("rate_limit")) return "rate_limit";
        return "unknown";
      }
      var QUALITY_CEILING_TTL_BY_REASON = {
        definitive: 6 * 3600 * 1e3,
        transient: 10 * 60 * 1e3,
        unknown: 30 * 60 * 1e3,
        rate_limit: 0
      };
      function adjudicateAttempts(attempts) {
        const list = Array.isArray(attempts) ? attempts : [];
        let best = null, bestRank = -1;
        for (const a of list) {
          if (!a || !a.code) continue;
          const r = codeRank(a.code);
          if (r > bestRank) {
            best = a;
            bestRank = r;
          }
        }
        const code = best && best.code || ERROR_CODES.NETWORK_ERROR;
        const verdict = verdictOfCode(code);
        return {
          code,
          verdict,
          evidence: strongestEvidence(list.map((a) => a && a.evidence)),
          deliverable: verdict === "FRAGMENT",
          reason: best && best.reason || ""
        };
      }
      function admissionLedger(verdict, code, evidence) {
        const policy = ADMISSION_POLICY[verdict] || ADMISSION_POLICY.TRANSIENT;
        let ttlMs = policy.ttlMs;
        if (code === ERROR_CODES.LINK_EXPIRED) {
          const cfgTtl = Math.max(0, Number(cfg("failCacheExpiredMs", 6e4)) || 6e4);
          ttlMs = Math.min(ttlMs || cfgTtl, cfgTtl);
        } else if (code === ERROR_CODES.NOT_FOUND) {
          const cfgTtl = Math.max(0, Number(cfg("failCacheNotFoundMs", 36e5)) || 36e5);
          ttlMs = cfgTtl;
        }
        if (evidence !== "strong") ttlMs = Math.min(ttlMs || 0, 6e4);
        return {
          ttlMs,
          health: policy.health,
          playDead: evidence === "strong" ? policy.playDead : false,
          resolveDead: evidence === "strong" ? policy.resolveDead : false,
          sourceCooldownMs: policy.sourceCooldownMs
        };
      }
      function allFailCacheTtl(ledgerTtlMs, fallbackMs) {
        if (ledgerTtlMs === 0) return cfg("allFailShortTtlMs", 3e4);
        return ledgerTtlMs || fallbackMs;
      }
      function isDefinitiveNoMatch(err) {
        const code = extractErrorCode(err);
        return code === ERROR_CODES.NOT_FOUND || code === ERROR_CODES.MISMATCH || code === ERROR_CODES.PARAM_ERROR;
      }
      function failCacheTtlForCode(code, overrides) {
        const o = overrides || {};
        if (code === ERROR_CODES.NOT_FOUND) return o.failCacheNotFoundMs !== void 0 ? o.failCacheNotFoundMs : cfg("failCacheNotFoundMs", 36e5);
        if (code === ERROR_CODES.LINK_EXPIRED) return o.failCacheExpiredMs !== void 0 ? o.failCacheExpiredMs : cfg("failCacheExpiredMs", 6e4);
        return FAIL_CACHE_TTL_BY_CODE[code];
      }
      function classifyFragmentCandidate(f, opts) {
        const o = opts || {};
        if (!f || !f.source || o.sourceEnabled === false) return "disabled";
        const now = Number.isFinite(o.now) ? o.now : Date.now();
        const ttlMs = Math.max(0, Number(o.ttlMs) || 0);
        if (now - (f.ts || 0) > ttlMs) return "expired";
        const expiresAt = Number(f.expiresAt) || 0;
        if (expiresAt > 0 && now >= expiresAt - 5e3) return "expired";
        const minFragSec = Number(o.minSec) || 0;
        if (minFragSec > 0 && typeof f.dur === "number" && f.dur > 0 && f.dur < minFragSec) return "too-short";
        if (f.knownTrial === true) return "too-short";
        return "accept";
      }
      function evaluateFragmentFallback(candidates, opts) {
        const o = opts || {};
        const minSec = Math.max(0, Number(o.minSec) || 0);
        const out = { candidate: null, tooShort: 0, dropped: [], acceptedCount: 0, minSec, disabled: false };
        if (o.enabled === false) {
          out.disabled = true;
          return out;
        }
        const now = Number.isFinite(o.now) ? o.now : Date.now();
        const ttlMs = Math.max(0, Number(o.ttlMs) || 0);
        const rankOf = typeof o.rankOf === "function" ? o.rankOf : () => 0;
        const accepted = [];
        for (const c of Array.isArray(candidates) ? candidates : []) {
          const f = c && c.entry;
          if (!f) continue;
          const sourceEnabled = typeof o.sourceEnabled === "function" ? !!o.sourceEnabled(f.source) : true;
          const status = classifyFragmentCandidate(f, { now, ttlMs, minSec, sourceEnabled });
          if (status === "disabled" || status === "expired") {
            if (c.key !== void 0) out.dropped.push(c.key);
            continue;
          }
          if (status === "too-short") {
            out.tooShort++;
            continue;
          }
          accepted.push(f);
        }
        accepted.sort((a, b) => rankOf(b) - rankOf(a));
        out.acceptedCount = accepted.length;
        out.candidate = accepted[0] || null;
        return out;
      }
      function isPreviewExemptQuality(quality) {
        return String(quality || "").toLowerCase() === "128k";
      }
      function isPreviewCooldownActive(untilMs, quality, now) {
        const deadline = Number(untilMs);
        if (!Number.isFinite(deadline)) return false;
        const ts = Number.isFinite(now) ? now : Date.now();
        return deadline > ts && !isPreviewExemptQuality(quality);
      }
      function shouldFilterKnownFragmentSources(quality, chainLength, opts) {
        const o = opts || {};
        if (o.enabled === false) return false;
        if (isPreviewExemptQuality(quality)) return false;
        return Number(chainLength) > 1;
      }
      module.exports = {
        CODE_HINT,
        FAIL_CACHE_TTL_BY_CODE,
        CODE_RANK,
        ADMISSION_POLICY,
        verdictOfCode,
        normalizeErrCode,
        extractErrorCode,
        crossFallbackPolicy,
        QUALITY_DELIVERY_CODES,
        QUALITY_TRANSIENT_CODES,
        QUALITY_BUSINESS_CODES,
        CROSS_NO_FALLBACK_CODES,
        codeRank,
        EVIDENCE_ORDER,
        strongestEvidence,
        classifyQualityFailureCode,
        qualityCeilingReasonForCodes,
        QUALITY_CEILING_TTL_BY_REASON,
        adjudicateAttempts,
        admissionLedger,
        allFailCacheTtl,
        isDefinitiveNoMatch,
        failCacheTtlForCode,
        classifyFragmentCandidate,
        evaluateFragmentFallback,
        isPreviewExemptQuality,
        isPreviewCooldownActive,
        shouldFilterKnownFragmentSources
      };
    }
  });


  var require_cancel = __commonJS({
    "src/core/04-cancel.js"(exports, module) {
      var { ERROR_CODES } = require_error_codes();
      function createCancelToken() {
        let canceled = false;
        let reason = "";
        const listeners = new Set();
        return {
          get canceled() {
            return canceled;
          },
          get reason() {
            return reason;
          },
          cancel(why) {
            if (canceled) return false;
            canceled = true;
            reason = String(why || "canceled");
            for (const fn of listeners) {
              try {
                fn(reason);
              } catch (e) {
              }
            }
            listeners.clear();
            return true;
          },
          onCancel(fn) {
            if (typeof fn !== "function") return () => {
            };
            if (canceled) {
              try {
                fn(reason);
              } catch (e) {
              }
              return () => {
              };
            }
            listeners.add(fn);
            return () => listeners.delete(fn);
          }
        };
      }
      function canceledError(reason) {
        const err = new Error(`${ERROR_CODES.CANCELED}: \u5DF2\u53D6\u6D88(${String(reason || "race_settled")})`);
        err.code = ERROR_CODES.CANCELED;
        err.canceled = true;
        return err;
      }
      function throwIfCanceled(token) {
        if (token && token.canceled) throw canceledError(token.reason);
      }
      function raceWithCancel(promise, token) {
        if (!token) return Promise.resolve(promise);
        if (token.canceled) return Promise.reject(canceledError(token.reason));
        return new Promise((resolve, reject) => {
          let done = false;
          const off = token.onCancel((reason) => {
            if (done) return;
            done = true;
            reject(canceledError(reason));
          });
          Promise.resolve(promise).then(
            (v) => {
              if (done) return;
              done = true;
              off();
              resolve(v);
            },
            (e) => {
              if (done) return;
              done = true;
              off();
              reject(e);
            }
          );
        });
      }
      module.exports = { createCancelToken, canceledError, throwIfCanceled, raceWithCancel };
    }
  });


  var require_host = __commonJS({
    "src/core/00-host.js"(exports, module) {
      var lx = globalThis.lx;
      var { EVENT_NAMES, request, on, send, utils: utils2, env, version } = lx;
      module.exports = { lx, EVENT_NAMES, request, on, send, utils: utils2, env, version };
    }
  });


  var require_log = __commonJS({
    "src/core/01-log.js"(exports, module) {
      var safeConsole = {
        log: typeof console !== "undefined" && typeof console.log === "function" ? console.log.bind(console) : () => {
        },
        warn: typeof console !== "undefined" && typeof console.warn === "function" ? console.warn.bind(console) : () => {
        }
      };
      var LOG_ENABLED = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.logEnabled !== void 0 ? !!globalThis.__lxSourceConfig.logEnabled : true;
      var LOG_DEBUG = typeof globalThis !== "undefined" && globalThis.__lxSourceConfig && globalThis.__lxSourceConfig.logDebug || false;
      function logInfo(...args) {
        if (LOG_ENABLED) safeConsole.log("[\u805A\u5408\u97F3\u6E90][\u4FE1\u606F]", ...args);
      }
      function logWarn(...args) {
        if (LOG_ENABLED) safeConsole.warn("[\u805A\u5408\u97F3\u6E90][\u8B66\u544A]", ...args);
      }
      function logDebug(...args) {
        if (LOG_ENABLED && LOG_DEBUG) safeConsole.log("[\u805A\u5408\u97F3\u6E90][\u51B3\u7B56]", ...args);
      }
      module.exports = { safeConsole, LOG_ENABLED, LOG_DEBUG, logInfo, logWarn, logDebug };
    }
  });


  var require_net = __commonJS({
    "src/core/07-net.js"(exports, module) {
      var { failCacheTtlForCode } = require_verdict();
      var { canceledError, raceWithCancel, throwIfCanceled } = require_cancel();
      var { request, utils: utils2 } = require_host();
      var { logInfo, logWarn, logDebug } = require_log();
      var { cfg } = require_config();
      var { ERROR_CODES } = require_error_codes();
      var CACHE_TTL_MS = 216e5;
      var FAIL_CACHE_TTL_MS = 3e5;
      var CACHE_MAX_SIZE = 500;
      var FAIL_CACHE_MAX_SIZE = 300;
      var URL_EXPIRY_MIN_REMAIN_MS = 3e4;
      var URL_EXPIRY_EXPLICIT_KEYS = new Set(["expires", "expire", "exp", "deadline"]);
      var URL_EXPIRY_AMBIGUOUS_KEYS = new Set(["time", "ts", "t"]);
      var HTTP_URL_REGEX = /^https?:\/\//i;
      var RETRY_TIMES = 1;
      var TIMEOUT_CONFIG = { search: 3e3, parse: 5e3, default: 5e3 };
      function createLRUCache(maxSize, ttl) {
        const map = new Map();
        const ttlNow = (entry) => {
          const raw = typeof ttl === "function" ? ttl(entry ? entry.value : void 0) : ttl;
          return Number(raw) || 0;
        };
        return {
          get(key) {
            const entry = map.get(key);
            if (!entry) return null;
            if (Date.now() - entry.timestamp >= ttlNow(entry)) {
              return null;
            }
            map.delete(key);
            map.set(key, entry);
            return entry.value;
          },

          delete(key) {
            map.delete(key);
          },
          set(key, value) {
            if (map.has(key)) map.delete(key);
            map.set(key, { value, timestamp: Date.now() });
            if (map.size > maxSize) {
              const firstKey = map.keys().next().value;
              if (firstKey !== void 0) map.delete(firstKey);
            }
          },
          hasExpired(key) {
            const entry = map.get(key);
            if (!entry) return false;
            return Date.now() - entry.timestamp >= ttlNow(entry);
          },
          getExpired(key) {
            const entry = map.get(key);
            return entry ? entry.value : null;
          },

          clear() {
            map.clear();
          },

          size() {
            return map.size;
          },

          keys() {
            return map.keys();
          }
        };
      }
      function parseUrlExpiresAt(url) {
        if (!url || typeof url !== "string") return 0;
        const re = /(?:^|[?&])(expires|expire|exp|deadline|time|ts|t)=(\d{10}|\d{13})(?=&|#|$)/gi;
        let explicit = 0;
        let ambiguous = 0;
        let m;
        while (m = re.exec(url)) {
          const key = m[1].toLowerCase();
          const digits = m[2];
          const raw = Number(digits);
          if (!Number.isFinite(raw) || raw <= 0) continue;
          const ms = digits.length === 13 ? raw : raw * 1e3;
          const remain = ms - Date.now();
          if (URL_EXPIRY_EXPLICIT_KEYS.has(key)) {
            if (remain <= URL_EXPIRY_MIN_REMAIN_MS) return -1;
            if (!explicit || ms < explicit) explicit = ms;
          } else if (URL_EXPIRY_AMBIGUOUS_KEYS.has(key)) {
            if (remain > URL_EXPIRY_MIN_REMAIN_MS && remain <= 24 * 3600 * 1e3) {
              if (!ambiguous || ms < ambiguous) ambiguous = ms;
            }
          }
        }
        return explicit || ambiguous || 0;
      }
      function successEntryTtlMs(entry) {
        const q = String(entry && entry.quality || "128k").toLowerCase();
        const high = q === "flac" || q === "320k" || q === "flac24bit" || q === "hires" || q === "24bit";
        const base = high ? cfg("cacheTtlHighQualityMs", 18e5) : cfg("cacheTtlMs", CACHE_TTL_MS);
        const expiresAt = Number(entry && entry.expiresAt) || 0;
        if (expiresAt > 0) {
          const remain = expiresAt - (Number(entry && entry.ts) || Date.now());
          return Math.max(0, Math.min(base, remain));
        }
        return base;
      }
      var successCache = createLRUCache(CACHE_MAX_SIZE, successEntryTtlMs);
      var failCache = createLRUCache(FAIL_CACHE_MAX_SIZE, Number.MAX_SAFE_INTEGER);
      function httpRequest(url, options = { method: "GET" }) {
        const timeout = options.timeout || TIMEOUT_CONFIG.default;
        const cancelToken = options.cancelToken || null;
        const requestOptions = Object.assign({}, options);
        delete requestOptions.cancelToken;
        if (cancelToken && cancelToken.canceled) return Promise.reject(canceledError(cancelToken.reason));
        let hostCancel = null;
        const offCancel = cancelToken ? cancelToken.onCancel(() => {
          if (typeof hostCancel === "function") {
            try {
              hostCancel();
            } catch (e) {
            }
          }
        }) : null;
        const rawPromise = new Promise((resolve, reject) => {
          const startTime = Date.now();
          const ret = request(url, __spreadValues({ timeout }, requestOptions), (err, res) => {
            var _a;
            const duration = Date.now() - startTime;
            if (err) {
              const code = String(err.message || "").includes("timeout") ? ERROR_CODES.NETWORK_TIMEOUT : ERROR_CODES.NETWORK_ERROR;
              const error = new Error(`${code}: ${err.message}`);
              error.code = code;
              reject(error);
              return;
            }
            let body = res == null ? void 0 : res.body;
            if (typeof body === "string") {
              const trimmed = body.trim();
              if (trimmed.startsWith("{") || trimmed.startsWith("[") || trimmed.startsWith('"')) {
                try {
                  body = JSON.parse(trimmed);
                } catch (e) {
                }
              }
            }
            const result = { statusCode: (_a = res == null ? void 0 : res.statusCode) != null ? _a : 0, headers: (res == null ? void 0 : res.headers) || {}, body, duration, url: (res == null ? void 0 : res.url) || url };
            if (result.statusCode >= 500) {
              const error = new Error(`${ERROR_CODES.SERVER_ERROR}: HTTP ${result.statusCode}`);
              error.code = ERROR_CODES.SERVER_ERROR;
              reject(error);
            } else if (result.statusCode === 429) {
              const error = new Error(`${ERROR_CODES.RATE_LIMIT}: \u88AB\u9650\u6D41`);
              error.code = ERROR_CODES.RATE_LIMIT;
              reject(error);
            } else if (result.statusCode === 410) {
              const error = new Error(`${ERROR_CODES.LINK_EXPIRED}: \u94FE\u63A5\u5DF2\u8FC7\u671F(HTTP 410)`);
              error.code = ERROR_CODES.LINK_EXPIRED;
              reject(error);
            } else if (result.statusCode === 404) {
              const error = new Error(`${ERROR_CODES.NOT_FOUND}: \u8D44\u6E90\u4E0D\u5B58\u5728(HTTP 404)`);
              error.code = ERROR_CODES.NOT_FOUND;
              reject(error);
            } else if (result.statusCode === 401 || result.statusCode === 403) {
              const error = new Error(`${ERROR_CODES.LINK_EXPIRED}: \u8BBF\u95EE\u88AB\u62D2\u7EDD(HTTP ${result.statusCode})`);
              error.code = ERROR_CODES.LINK_EXPIRED;
              reject(error);
            } else if (result.statusCode >= 400) {
              const error = new Error(`${ERROR_CODES.PARAM_ERROR}: \u8BF7\u6C42\u65E0\u6548(HTTP ${result.statusCode})`);
              error.code = ERROR_CODES.PARAM_ERROR;
              reject(error);
            } else {
              resolve(result);
            }
          });
          if (typeof ret === "function") {
            hostCancel = ret;
            if (cancelToken && cancelToken.canceled) {
              try {
                hostCancel();
              } catch (e) {
              }
            }
          }
        });
        const clearHostCancel = () => {
          if (offCancel) offCancel();
        };
        return raceWithCancel(rawPromise, cancelToken).then(
          (v) => {
            clearHostCancel();
            return v;
          },
          (e) => {
            clearHostCancel();
            throw e;
          }
        );
      }
      async function httpRequestWithRetry(url, options = {}, retries = RETRY_TIMES) {
        let lastError = null;
        const cancelToken = options && options.cancelToken;
        for (let i = 0; i <= retries; i++) {
          throwIfCanceled(cancelToken);
          try {
            return await httpRequest(url, options);
          } catch (e) {
            lastError = e;
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
            if (e.code !== ERROR_CODES.NETWORK_TIMEOUT && e.code !== ERROR_CODES.NETWORK_ERROR && e.code !== ERROR_CODES.SERVER_ERROR) break;
            if (i < retries) {
              const delay = Math.pow(2, i) * 200;
              await new Promise((r) => setTimeout(r, delay));
            }
          }
        }
        throw lastError;
      }
      function buildQueryString(params = {}) {
        const parts = Object.entries(params).filter(([, v]) => v !== void 0 && v !== null).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
        return parts.length ? "?" + parts.join("&") : "";
      }
      var MOBILE_UA_POOL = [
        "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
        "Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0 Mobile Safari/537.36"
      ];
      var __uaCounter = 0;
      function getMobileUserAgent() {
        return MOBILE_UA_POOL[(__uaCounter++ + Math.floor(Date.now() / 6e4)) % MOBILE_UA_POOL.length];
      }
      function upgradeToHttps(url) {
        if (!url || typeof url !== "string") return url;
        return url.replace(/^http:\/\//i, "https://");
      }
      var HTTPS_UPGRADE_HOST_RE = /(?:^|\.)(?:kuwo\.cn|music\.126\.net)$/i;
      function normalizeDeliverableUrl(url) {
        if (!url || typeof url !== "string") return url;
        let s = url.trim().replace(/\\+u0026/gi, "&").replace(/\\&/g, "&").replace(/\$([A-Za-z_][\w-]*=)/g, "&$1");
        const m = /^http:\/\/([^/?#]+)(?=[/?#]|$)/i.exec(s);
        if (m) {
          const host = m[1].split(":")[0].toLowerCase();
          if (HTTPS_UPGRADE_HOST_RE.test(host)) s = "https://" + s.slice(7);
        }
        return s;
      }
      function buildCacheKey(prefix, songInfo, quality = "") {
        var _a, _b;
        const id = (songInfo == null ? void 0 : songInfo.id) || (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.hash) || (songInfo == null ? void 0 : songInfo.rid) || "";
        const name = (songInfo == null ? void 0 : songInfo.name) || "";
        const singer = (songInfo == null ? void 0 : songInfo.singer) || "";
        const album = (songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album) || "";
        const rawDur = (_b = (_a = songInfo == null ? void 0 : songInfo.duration) != null ? _a : songInfo == null ? void 0 : songInfo.interval) != null ? _b : "";
        const durSeg = rawDur !== "" ? `_${String(rawDur)}` : "";
        return `${prefix}_${id}_${name}_${singer}_${album}${durSeg}_${quality}`;
      }
      function getCachedUrl(cacheKey) {
        const entry = successCache.get(cacheKey);
        if (!entry) return null;
        const ttl = successEntryTtlMs(entry);
        if (ttl <= 0) return null;
        if (entry.ts && Date.now() - entry.ts >= ttl) {
          return null;
        }
        return entry;
      }
      function setCachedUrl(cacheKey, url, quality, source, platform, extra) {
        const expiresAt = parseUrlExpiresAt(url);
        if (expiresAt < 0) return;
        const item = { url, quality: quality || "128k", source, platform: platform || "", ts: Date.now() };
        if (expiresAt > 0) item.expiresAt = expiresAt;
        if (extra && typeof extra === "object") {
          if (extra.lowBitrate === true) item.lowBitrate = true;
          if (typeof extra.qualityConfidence === "string" && extra.qualityConfidence) item.qualityConfidence = extra.qualityConfidence;
          if (Number.isFinite(Number(extra.verifiedAt)) && Number(extra.verifiedAt) > 0) item.verifiedAt = Number(extra.verifiedAt);
        }
        successCache.set(cacheKey, item);
      }
      function clearCachedUrlsBySource(sourceId) {
        let cleared = 0;
        for (const k of Array.from(successCache.keys())) {
          const e = successCache.get(k);
          if (e && e.source === sourceId) {
            successCache.delete(k);
            cleared++;
          }
        }
        return cleared;
      }
      function setFailCached(failKey, code, ttl) {
        failCache.set(failKey, { code: code || ERROR_CODES.NETWORK_ERROR, ts: Date.now(), ttl });
      }
      function getFailCachedEntry(failKey) {
        const entry = failCache.get(failKey);
        if (!entry) return null;
        const ttl = entry.ttl !== void 0 ? entry.ttl : failCacheTtlForCode(entry.code);
        const effTtl = ttl === void 0 ? FAIL_CACHE_TTL_MS : ttl;
        if (effTtl === void 0) return entry;
        if (effTtl === 0) return null;
        return Date.now() - entry.ts < effTtl ? entry : null;
      }
      module.exports = {
        httpRequest,
        httpRequestWithRetry,
        TIMEOUT_CONFIG,
        RETRY_TIMES,
        getMobileUserAgent,
        MOBILE_UA_POOL,
        __uaCounter,
        upgradeToHttps,
        normalizeDeliverableUrl,
        parseUrlExpiresAt,
        HTTP_URL_REGEX,
        buildQueryString,
        successCache,
        getCachedUrl,
        setCachedUrl,
        clearCachedUrlsBySource,
        getFailCachedEntry,
        setFailCached,
        buildCacheKey,
        CACHE_MAX_SIZE,
        CACHE_TTL_MS,
        createLRUCache,
        failCache,
        FAIL_CACHE_MAX_SIZE,
        FAIL_CACHE_TTL_MS
      };
    }
  });


  var require_cross_cache = __commonJS({
    "src/core/33-cross-cache.js"(exports, module) {
      var { buildCacheKey } = require_net();
      var CROSS_FALLBACK_CACHE_MAX = 200;
      var CROSS_FALLBACK_CACHE_TTL_MS = 10 * 60 * 1e3;
      var crossFallbackCache = new Map();
      function crossCacheKey(platform, songInfo, quality) {
        return buildCacheKey(`cross_${platform}`, songInfo, quality);
      }
      function getCrossFallbackCached(platform, songInfo, quality) {
        const key = crossCacheKey(platform, songInfo, quality);
        const e = crossFallbackCache.get(key);
        if (!e) return null;
        if (Date.now() - e.ts > CROSS_FALLBACK_CACHE_TTL_MS) {
          crossFallbackCache.delete(key);
          return null;
        }
        const result = e.result;
        if (result && (result.cacheable === false || result.verified === false)) {
          crossFallbackCache.delete(key);
          return null;
        }
        const exp = Number(result && result.expiresAt) || 0;
        if (exp > 0 && Date.now() >= exp - 3e4) {
          crossFallbackCache.delete(key);
          return null;
        }
        return e;
      }
      function setCrossFallbackCached(platform, songInfo, quality, result) {
        if (result && (result.cacheable === false || result.verified === false)) return;
        const exp = Number(result && result.expiresAt) || 0;
        if (exp > 0 && exp - Date.now() <= 3e4) return;
        if (crossFallbackCache.size > CROSS_FALLBACK_CACHE_MAX) crossFallbackCache.clear();
        const now = Date.now();
        crossFallbackCache.set(crossCacheKey(platform, songInfo, quality), {
          ts: now,
          verifiedAt: now,
          result
        });
      }
      function deleteCrossFallbackCached(platform, songInfo, quality) {
        return crossFallbackCache.delete(crossCacheKey(platform, songInfo, quality));
      }
      function clearCrossFallbackCachedBySource(sourceId) {
        let cleared = 0;
        for (const [k, e] of Array.from(crossFallbackCache.entries())) {
          const r = e && e.result;
          if (r && (r.subSource === sourceId || r.sourceId === sourceId)) {
            crossFallbackCache.delete(k);
            cleared++;
          }
        }
        return cleared;
      }
      module.exports = {
        clearCrossFallbackCachedBySource,
        CROSS_FALLBACK_CACHE_MAX,
        CROSS_FALLBACK_CACHE_TTL_MS,
        crossFallbackCache,
        crossCacheKey,
        getCrossFallbackCached,
        setCrossFallbackCached,
        deleteCrossFallbackCached
      };
    }
  });


  var require_provider_meta = __commonJS({
    "src/core/11-provider-meta.js"(exports, module) {
      var PROVIDER_LIFECYCLE = Object.freeze({ ACTIVE: "active", PROBATION: "probation" });
      var PROVIDER_AUTH = Object.freeze({ NONE: "none", OPTIONAL: "optional" });
      module.exports = { PROVIDER_LIFECYCLE, PROVIDER_AUTH };
    }
  });


  var require_binding = __commonJS({
    "src/core/06-binding.js"(exports, module) {
      var __bindings = Object.create(null);
      function bindDep(name, value) {
        if (value === void 0) throw new Error("bindDep: \u7ED1\u5B9A\u503C\u4E3A undefined: " + name);
        if (__bindings[name] !== void 0 && __bindings[name] !== value) {
          throw new Error("bindDep: \u91CD\u590D\u7ED1\u5B9A\uFF08\u4E24\u5957\u5B9E\u73B0\u5171\u5B58\u4F1A\u9759\u9ED8\u5206\u88C2\uFF09: " + name);
        }
        __bindings[name] = value;
        return value;
      }
      function dep(name) {
        const v = __bindings[name];
        if (v === void 0) throw new Error("dep: \u4F9D\u8D56\u672A\u7ED1\u5B9A: " + name);
        return v;
      }
      function depBound(name) {
        return __bindings[name] !== void 0;
      }
      module.exports = { bindDep, dep, depBound, __bindings };
    }
  });


  var require_config_admin = __commonJS({
    "src/core/40-config-admin.js"(exports, module) {
      var { normalizeProbeSongPool } = require_config();
      var ALLOWED_KEYS = [
        "cacheTtlMs",
        "cacheTtlHighQualityMs",
        "failCacheNotFoundMs",
        "failCacheExpiredMs",
        "breakerThreshold",
        "breakerCooldownMs",
        "rateLimitBackoffMs",
        "maxConcurrency",
        "rateWindowMs",
        "rateWindowMax",
        "healthCheckIntervalMs",
        "healthCheckJitterRatio",
        "healthCheckPauseRetryMs",
        "probeConcurrency",
        "probeTierCoreInterval",
        "probeTierSecondaryInterval",
        "raceMatchWaitMs",
        "raceBudgetMs",
        "raceBudgetFloorMs",
        "raceBatchSize",
        "raceBatchStaggerMs",
        "coldStartTimeoutMs",
        "coldStartProbeTimeoutMs",
        "coldStartWarmTtlMs",
        "qualityShortCircuitSamples",
        "qualityShortCircuitProbeMs",
        "qualityShortCircuitUniqueProbeMs",
        "verifyTimeoutMs",
        "verifyMinOriginalSec",
        "verifyDurRatio",
        "verifyDurGapSec",
        "verifyDurMaxRatio",
        "verifyDurMaxGapSec",

        "verifyMinPlausibleSec",
        "verifyRetryTimeoutMs",
        "fragmentFallbackMinSec",
        "allFailShortTtlMs",
        "playDeadReviveMs",
        "memoryMapMax",

        "crossPlatformGraceMs"
      ];
      var ALLOWED_BOOL_KEYS = [
        "verifyDelivery",
        "truthfulQuality",
        "qualityFloor",
        "verifyOnCacheHit",
        "previewUrlPreFilter",
        "fragmentFallback",
        "qualityShortCircuit",
        "coldStartWarmEnabled",
        "crossPlatformEnabled"
      ];
      var ZERO_ALLOWED_KEYS = ["verifyDurRatio", "verifyDurGapSec", "fragmentFallbackMinSec"];
      var PARAM_LIMITS = {
        cacheTtlMs: { max: 7 * 24 * 3600 * 1e3 },

        cacheTtlHighQualityMs: { max: 7 * 24 * 3600 * 1e3 },

        failCacheNotFoundMs: { max: 24 * 3600 * 1e3 },

        failCacheExpiredMs: { max: 3600 * 1e3 },

        breakerThreshold: { max: 20 },

        breakerCooldownMs: { max: 30 * 60 * 1e3 },

        rateLimitBackoffMs: { max: 5 * 60 * 1e3 },

        maxConcurrency: { max: 5 },

        rateWindowMs: { max: 10 * 1e3 },

        rateWindowMax: { max: 20 },

        healthCheckIntervalMs: { min: 60 * 1e3 },

        healthCheckJitterRatio: { min: 0, max: 0.5 },

        healthCheckPauseRetryMs: { min: 1e3, max: 5 * 60 * 1e3 },

        probeTierCoreInterval: { min: 1, max: 10 },

        probeTierSecondaryInterval: { min: 1, max: 20 },

        probeConcurrency: { min: 1, max: 8 },

        raceBudgetMs: { max: 15 * 1e3 },

        raceBudgetFloorMs: { max: 15 * 1e3 },

        raceBatchSize: { max: 10 },

        raceBatchStaggerMs: { max: 2e3 },

        raceMatchWaitMs: { max: 5 * 1e3 },

        coldStartTimeoutMs: { max: 30 * 1e3 },

        coldStartProbeTimeoutMs: { max: 60 * 1e3 },

        coldStartWarmTtlMs: { max: 60 * 60 * 1e3 },

        qualityShortCircuitSamples: { max: 20 },

        qualityShortCircuitProbeMs: { max: 24 * 3600 * 1e3 },

        qualityShortCircuitUniqueProbeMs: { min: 60 * 1e3, max: 24 * 3600 * 1e3 },

        verifyTimeoutMs: { min: 500, max: 10 * 1e3 },

        verifyMinOriginalSec: { max: 3600 },

        verifyDurRatio: { max: 1 },

        verifyDurGapSec: { max: 300 },

        verifyDurMaxRatio: { min: 1, max: 3 },

        verifyDurMaxGapSec: { min: 1, max: 1800 },

        verifyMinPlausibleSec: { min: 1, max: 600 },

        verifyRetryTimeoutMs: { min: 500, max: 20 * 1e3 },

        fragmentFallbackMinSec: { max: 600 },

        memoryMapMax: { min: 1, max: 2e4 },

        allFailShortTtlMs: { max: 10 * 60 * 1e3 },

        playDeadReviveMs: { max: 2 * 3600 * 1e3 },

        crossPlatformGraceMs: { max: 30 * 1e3 }

      };
      var ALLOWED_ARRAY_KEYS = ["probeSongPool"];
      var ALLOWED_SECRET_KEYS = ["cxzjaWyToken", "yunmgeKwToken"];
      var SECRET_VALUE_MAX_LEN = 512;
      var SECRET_MASK = "***\u5DF2\u8BBE\u7F6E***";
      function sanitizeSecretValue(value) {
        if (typeof value !== "string") return null;
        const text = value.trim();
        if (!text) return "";
        if (text.length > SECRET_VALUE_MAX_LEN) return null;
        if (/[\s\u0000-\u001f\u007f]/.test(text)) return null;
        return text;
      }
      function publicConfig(userConfig) {
        const _a = userConfig, { ikunApiKey, lingchuanApiKey, xinghaiDeviceId, cxzjaWyToken, yunmgeKwToken, huibqRequestKey, suyinQQKey } = _a, safeConfig = __objRest(_a, ["ikunApiKey", "lingchuanApiKey", "xinghaiDeviceId", "cxzjaWyToken", "yunmgeKwToken", "huibqRequestKey", "suyinQQKey"]);
        return __spreadProps(__spreadValues({}, safeConfig), {
          ikunApiKey: ikunApiKey ? "***\u5DF2\u8BBE\u7F6E***" : "",
          lingchuanApiKey: lingchuanApiKey ? "***\u5DF2\u8BBE\u7F6E***" : "",
          xinghaiDeviceId: xinghaiDeviceId ? "***\u5DF2\u8BBE\u7F6E***" : "",
          cxzjaWyToken: cxzjaWyToken ? "***\u5DF2\u8BBE\u7F6E***" : "",
          yunmgeKwToken: yunmgeKwToken ? "***\u5DF2\u8BBE\u7F6E***" : "",
          huibqRequestKey: huibqRequestKey ? "***\u5DF2\u8BBE\u7F6E***" : "",
          suyinQQKey: suyinQQKey ? "***\u5DF2\u8BBE\u7F6E***" : ""
        });
      }
      function applyConfigUpdate(info, userConfig) {
        const updated = {};
        for (const [key, value] of Object.entries(info)) {
          if (ALLOWED_SECRET_KEYS.includes(key)) {
            const secret = sanitizeSecretValue(value);
            if (secret === null) continue;
            userConfig[key] = secret;
            updated[key] = secret ? SECRET_MASK : "";
            continue;
          }
          if (ALLOWED_ARRAY_KEYS.includes(key)) {
            const pool = normalizeProbeSongPool(value);
            if (!pool) continue;
            userConfig[key] = pool;
            updated[key] = pool;
            continue;
          }
          if (ALLOWED_BOOL_KEYS.includes(key)) {
            if (typeof value !== "boolean") continue;
            userConfig[key] = value;
            updated[key] = value;
            continue;
          }
          if (!ALLOWED_KEYS.includes(key)) continue;
          if (typeof value !== "number" || !Number.isFinite(value)) continue;
          if (value < 0 || value === 0 && !ZERO_ALLOWED_KEYS.includes(key)) continue;
          const limits = PARAM_LIMITS[key];
          if (limits) {
            if (limits.min !== void 0 && value < limits.min) continue;
            if (limits.max !== void 0 && value > limits.max) continue;
          }
          userConfig[key] = value;
          updated[key] = value;
        }
        return updated;
      }
      module.exports = {
        ALLOWED_KEYS,
        ALLOWED_BOOL_KEYS,
        ZERO_ALLOWED_KEYS,
        PARAM_LIMITS,
        ALLOWED_ARRAY_KEYS,
        ALLOWED_SECRET_KEYS,
        SECRET_VALUE_MAX_LEN,
        SECRET_MASK,
        sanitizeSecretValue,
        publicConfig,
        applyConfigUpdate
      };
    }
  });


  var require_vendors = __commonJS({
    "src/core/10-vendors.js"(exports, module) {
      var VERIFY_RANGE_BYTES = 32767;
      var XINGHAI_BACKEND_APIS = ["https://yy.kxwa.top/lx/api/"];
      var XINGHAI_BACKEND_API = XINGHAI_BACKEND_APIS[0];
      var KUWO_SEARCH_API = "https://search.kuwo.cn/r.s";
      var KUWO_CONVERT_API = "https://antiserver.kuwo.cn/anti.s";
      var CROSS_PLATFORM_NAMES = { tx: "QQ\u97F3\u4E50", wy: "\u7F51\u6613\u4E91\u97F3\u4E50", kw: "\u9177\u6211\u97F3\u4E50" };
      var HELLOWORLD_KW_CONVERT_API = "https://nmobi.kuwo.cn/mobi.s";
      var HELLOWORLD_KW_CONVERT_FALLBACK_API = "https://nmsublist.kuwo.cn/mobi.s";
      var REPORT_QUALITIES = {
        wy: ["128k", "320k", "flac", "flac24bit"],

        tx: ["128k", "320k", "flac", "flac24bit"],

        kw: ["128k", "320k", "flac", "flac24bit"],

        kg: ["128k", "320k", "flac", "flac24bit"],

        mg: ["128k", "320k", "flac", "flac24bit"],

        au: ["128k", "320k"]

      };
      function kuwoUnescape(text) {
        return String(text || "").replace(/&nbsp;/g, " ").replace(/\\u([0-9a-fA-F]{4})/g, (m, hex) => String.fromCharCode(parseInt(hex, 16))).trim();
      }
      var INFLIGHT_URL_MAX = 200;
      function buildInflightKey(platform, songInfo, quality) {
        const m = songInfo && typeof songInfo === "object" ? songInfo : {};
        const id = m.songmid || m.hash || m.musicId || m.copyrightId || m.id || "";
        return `${platform}|${quality}|${id}|${m.name || ""}|${m.singer || ""}|${m.duration || 0}`;
      }
      var sourceConfig = {};
      var PLATFORM_NAMES = {
        wy: "\u7F51\u6613\u4E91\u97F3\u4E50",
        tx: "QQ\u97F3\u4E50",
        kw: "\u9177\u6211\u97F3\u4E50",
        kg: "\u9177\u72D7\u97F3\u4E50",
        mg: "\u54AA\u5495\u97F3\u4E50",
        au: "Audius"
      };
      module.exports = {
        VERIFY_RANGE_BYTES,
        XINGHAI_BACKEND_API,
        XINGHAI_BACKEND_APIS,
        KUWO_SEARCH_API,
        KUWO_CONVERT_API,
        CROSS_PLATFORM_NAMES,
        HELLOWORLD_KW_CONVERT_API,
        HELLOWORLD_KW_CONVERT_FALLBACK_API,
        REPORT_QUALITIES,
        kuwoUnescape,
        INFLIGHT_URL_MAX,
        buildInflightKey,
        sourceConfig,
        PLATFORM_NAMES
      };
    }
  });


  var require_media_parse = __commonJS({
    "src/core/08-media-parse.js"(exports, module) {
      var MPEG_BR_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
      var MPEG_BR_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
      var MPEG_SR_V1 = [44100, 48e3, 32e3];
      var MPEG_SR_V2 = [22050, 24e3, 16e3];
      var MPEG_SR_V25 = [11025, 12e3, 8e3];
      function bAt(buf, i) {
        if (i < 0) return 0;
        return typeof buf === "string" ? buf.charCodeAt(i) & 255 : buf[i];
      }
      function asciiAt(buf, off, str) {
        for (let i = 0; i < str.length; i++) if (bAt(buf, off + i) !== str.charCodeAt(i)) return false;
        return true;
      }
      function u32At(buf, o) {
        return (bAt(buf, o) << 24 >>> 0) + (bAt(buf, o + 1) << 16) + (bAt(buf, o + 2) << 8) + bAt(buf, o + 3);
      }
      function u32Le(buf, o) {
        return bAt(buf, o) + (bAt(buf, o + 1) << 8) + (bAt(buf, o + 2) << 16) + (bAt(buf, o + 3) << 24 >>> 0);
      }
      function latin1Decode(buf, s, e) {
        let out = "";
        for (let i = s; i < e; i++) out += String.fromCharCode(bAt(buf, i));
        return out;
      }
      function parseMpegFrameHeader(buf, off) {
        if (off + 4 > (buf.length || 0)) return null;
        const b0 = bAt(buf, off), b1 = bAt(buf, off + 1), b2 = bAt(buf, off + 2), b3 = bAt(buf, off + 3);
        if (b0 !== 255 || (b1 & 224) !== 224) return null;
        const verBits = b1 >> 3 & 3;
        const layerBits = b1 >> 1 & 3;
        if (verBits === 1 || layerBits === 0) return null;
        const brIdx = b2 >> 4 & 15;
        const srIdx = b2 >> 2 & 3;
        if (brIdx === 0 || brIdx === 15 || srIdx === 3) return null;
        const bitrateKbps = (verBits === 3 ? MPEG_BR_V1_L3 : MPEG_BR_V2_L3)[brIdx];
        const sampleRate = (verBits === 3 ? MPEG_SR_V1 : verBits === 2 ? MPEG_SR_V2 : MPEG_SR_V25)[srIdx];
        const channelMode = b3 >> 6 & 3;
        return { bitrateKbps, sampleRate, samplesPerFrame: verBits === 3 ? 1152 : 576, version: verBits, channelMode };
      }
      function parseFlacStreamInfo(buf) {
        if ((buf.length || 0) < 8 || !asciiAt(buf, 0, "fLaC")) return null;
        let p = 4;
        let guard = 0;
        while (p + 4 <= buf.length && guard++ < 8) {
          const last = (bAt(buf, p) & 128) !== 0;
          const type = bAt(buf, p) & 127;
          const len = bAt(buf, p + 1) << 16 | bAt(buf, p + 2) << 8 | bAt(buf, p + 3);
          if (type === 0) {
            const q = p + 4 + 10;
            if (q + 8 > buf.length) return null;
            const sampleRate = bAt(buf, q) << 12 | bAt(buf, q + 1) << 4 | bAt(buf, q + 2) >> 4;
            const channels = (bAt(buf, q + 2) >> 1 & 7) + 1;
            const bitsPerSample = ((bAt(buf, q + 2) & 1) << 4 | bAt(buf, q + 3) >> 4) + 1;
            const totalSamples = (bAt(buf, q + 3) & 15) * 4294967296 + bAt(buf, q + 4) * 16777216 + bAt(buf, q + 5) * 65536 + bAt(buf, q + 6) * 256 + bAt(buf, q + 7);
            return {
              sampleRate,
              channels,
              bitsPerSample,
              durationSec: sampleRate > 0 && totalSamples > 0 ? +(totalSamples / sampleRate).toFixed(1) : null
            };
          }
          p += 4 + len;
          if (last) break;
        }
        return null;
      }
      function parseFlacDuration(buf) {
        const info = parseFlacStreamInfo(buf);
        return info ? info.durationSec : null;
      }
      function id3Synchsafe(buf, o) {
        return (bAt(buf, o) & 127) << 21 | (bAt(buf, o + 1) & 127) << 14 | (bAt(buf, o + 2) & 127) << 7 | bAt(buf, o + 3) & 127;
      }
      function utf8Decode(buf, s, e) {
        let out = "";
        let i = s;
        while (i < e) {
          const b0 = bAt(buf, i);
          if (b0 < 128) {
            out += String.fromCharCode(b0);
            i += 1;
            continue;
          }
          if (b0 >= 192 && b0 < 224) {
            out += String.fromCharCode((b0 & 31) << 6 | bAt(buf, i + 1) & 63);
            i += 2;
            continue;
          }
          if (b0 >= 224 && b0 < 240) {
            out += String.fromCharCode((b0 & 15) << 12 | (bAt(buf, i + 1) & 63) << 6 | bAt(buf, i + 2) & 63);
            i += 3;
            continue;
          }
          if (b0 >= 240) {
            const cp = (b0 & 7) << 18 | (bAt(buf, i + 1) & 63) << 12 | (bAt(buf, i + 2) & 63) << 6 | bAt(buf, i + 3) & 63;
            const v = cp - 65536;
            out += String.fromCharCode(55296 + (v >> 10), 56320 + (v & 1023));
            i += 4;
            continue;
          }
          i += 1;
        }
        return out;
      }
      function utf16leDecode(buf, s, e) {
        let out = "";
        for (let i = s; i + 1 < e; i += 2) out += String.fromCharCode(bAt(buf, i) | bAt(buf, i + 1) << 8);
        return out;
      }
      function utf16beDecode(buf, s, e) {
        let out = "";
        for (let i = s; i + 1 < e; i += 2) out += String.fromCharCode(bAt(buf, i) << 8 | bAt(buf, i + 1));
        return out;
      }
      function decodeId3Text(buf, s, e, enc) {
        let s0 = "";
        if (enc === 1) {
          if (e - s >= 2 && bAt(buf, s) === 255 && bAt(buf, s + 1) === 254) s0 = utf16leDecode(buf, s + 2, e);
          else if (e - s >= 2 && bAt(buf, s) === 254 && bAt(buf, s + 1) === 255) s0 = utf16beDecode(buf, s + 2, e);
          else s0 = utf16leDecode(buf, s, e);
        } else if (enc === 2) {
          s0 = utf16beDecode(buf, s, e);
        } else if (enc === 3) {
          s0 = utf8Decode(buf, s, e);
        } else {
          s0 = latin1Decode(buf, s, e);
        }
        return String(s0).replace(/\u0000/g, "").trim();
      }
      function parseId3Tags(buf) {
        if (!buf || buf.length < 10 || !asciiAt(buf, 0, "ID3")) return null;
        const ver = bAt(buf, 3);
        const tagSize = id3Synchsafe(buf, 6);
        const limit = Math.min(buf.length, 10 + tagSize);
        const tags = {};
        let p = 10;
        let guard = 0;
        if (ver === 2) {
          const MAP = { TT2: "TIT2", TP1: "TPE1", TAL: "TALB" };
          while (p + 6 <= limit && guard++ < 24) {
            const fid = String.fromCharCode(bAt(buf, p), bAt(buf, p + 1), bAt(buf, p + 2));
            if (!/^[A-Z0-9]{3}$/.test(fid)) break;
            const fsz = bAt(buf, p + 3) << 16 | bAt(buf, p + 4) << 8 | bAt(buf, p + 5);
            if (fsz <= 0 || p + 6 + fsz > limit) break;
            const mapped = MAP[fid];
            if (mapped) tags[mapped] = latin1Decode(buf, p + 6, p + 6 + fsz).replace(/\u0000/g, "").trim();
            p += 6 + fsz;
          }
          return { title: tags.TIT2 || "", artist: tags.TPE1 || "", album: tags.TALB || "" };
        }
        while (p + 10 <= limit && guard++ < 24) {
          const id = String.fromCharCode(bAt(buf, p), bAt(buf, p + 1), bAt(buf, p + 2), bAt(buf, p + 3));
          if (!/^[A-Z0-9]{4}$/.test(id)) break;
          const fsz = ver >= 4 ? id3Synchsafe(buf, p + 4) : u32At(buf, p + 4);
          if (fsz <= 0 || p + 10 + fsz > limit) {
            const candidates = ["TIT2", "TPE1", "TALB"];
            let next = -1;
            for (const fid of candidates) {
              for (let k = p + 10; k + 10 <= limit; k++) {
                if (asciiAt(buf, k, fid)) {
                  const sz = ver >= 4 ? id3Synchsafe(buf, k + 4) : u32At(buf, k + 4);
                  if (sz > 0 && k + 10 + sz <= limit) {
                    next = k;
                    break;
                  }
                }
              }
              if (next >= 0) break;
            }
            if (next < 0) break;
            p = next;
            continue;
          }
          if (id === "TIT2" || id === "TPE1" || id === "TALB") {
            tags[id] = decodeId3Text(buf, p + 11, p + 10 + fsz, bAt(buf, p + 10));
          }
          p += 10 + fsz;
        }
        return { title: tags.TIT2 || "", artist: tags.TPE1 || "", album: tags.TALB || "" };
      }
      function parseFlacTags(buf) {
        if (!buf || buf.length < 8 || !asciiAt(buf, 0, "fLaC")) return null;
        let p = 4;
        for (let g = 0; g < 8 && p + 4 <= buf.length; g++) {
          const last = (bAt(buf, p) & 128) !== 0;
          const type = bAt(buf, p) & 127;
          const len = bAt(buf, p + 1) << 16 | bAt(buf, p + 2) << 8 | bAt(buf, p + 3);
          if (type === 4) {
            const end = Math.min(p + 4 + len, buf.length);
            let q = p + 4 + 4;
            const vendorLen = u32Le(buf, q - 4) || 0;
            q += vendorLen;
            if (q + 4 > end) return { title: "", artist: "" };
            const count = u32Le(buf, q);
            q += 4;
            const out = {};
            for (let i = 0; i < count && q + 4 <= end; i++) {
              const cl = u32Le(buf, q);
              q += 4;
              if (cl <= 0 || q + cl > end) break;
              const kv = utf8Decode(buf, q, q + cl);
              q += cl;
              const eq = kv.indexOf("=");
              if (eq > 0) out[kv.slice(0, eq).toUpperCase()] = kv.slice(eq + 1);
            }
            return { title: out.TITLE || "", artist: out.ARTIST || "" };
          }
          p += 4 + len;
          if (last) break;
        }
        return { title: "", artist: "" };
      }
      function parseAudioTags(buf) {
        const id3 = parseId3Tags(buf);
        if (id3 && (id3.title || id3.artist)) return id3;
        const flac = parseFlacTags(buf);
        if (flac && (flac.title || flac.artist)) return flac;
        return null;
      }
      function parseMp4Duration(buf) {
        const n = buf.length || 0;
        const limit = Math.min(n, 65536);
        for (let i = 0; i + 24 < limit; i++) {
          if (!asciiAt(buf, i, "mvhd")) continue;
          const ver = bAt(buf, i + 4);
          let timescale = 0, duration = 0;
          if (ver === 1 && i + 36 < n) {
            timescale = u32At(buf, i + 24);
            duration = u32At(buf, i + 28) * 4294967296 + u32At(buf, i + 32);
          } else {
            timescale = u32At(buf, i + 16);
            duration = u32At(buf, i + 20);
          }
          if (!timescale || !duration) return null;
          const sec = duration / timescale;
          return sec > 1 && sec < 86400 ? +sec.toFixed(1) : null;
        }
        return null;
      }
      function parseMp3Info(buf) {
        let off = 0;
        if ((buf.length || 0) >= 10 && asciiAt(buf, 0, "ID3")) {
          const size = id3Synchsafe(buf, 6);
          off = 10 + size;
        }
        let h = null, hOff = -1;
        const start = Math.max(off, 0);
        const limit = Math.min(buf.length - 4, start + 32768);
        for (let i = start; i < limit; i++) {
          h = parseMpegFrameHeader(buf, i);
          if (h) {
            hOff = i;
            break;
          }
        }
        if (!h) return null;
        const mono = h.channelMode === 0;
        const sideInfo = h.version === 3 ? mono ? 17 : 32 : mono ? 9 : 17;
        const xingOff = hOff + 4 + sideInfo;
        let durationSec = null;
        if (xingOff + 12 <= buf.length && (asciiAt(buf, xingOff, "Xing") || asciiAt(buf, xingOff, "Info"))) {
          const flags = u32At(buf, xingOff + 4);
          if (flags & 1) {
            const frames = u32At(buf, xingOff + 8);
            if (frames > 0) durationSec = +(frames * h.samplesPerFrame / h.sampleRate).toFixed(1);
          }
        }
        return { bitrateKbps: h.bitrateKbps, sampleRate: h.sampleRate, durationSec };
      }
      var ADTS_SR = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
      function parseAdtsAacInfo(buf, totalBytes) {
        if (!buf || buf.length < 7) return null;
        let start = 0;
        if (buf.length >= 10 && asciiAt(buf, 0, "ID3")) start = 10 + id3Synchsafe(buf, 6);
        if (start < 0 || start + 7 > buf.length) return null;
        if (bAt(buf, start) !== 255 || (bAt(buf, start + 1) & 246) !== 240) return null;
        let p = start, frames = 0, bytes = 0, samples = 0, sampleRate = 0, channels = 0;
        while (p + 7 <= buf.length && frames < 2e4) {
          if (bAt(buf, p) !== 255 || (bAt(buf, p + 1) & 246) !== 240) break;
          const b2 = bAt(buf, p + 2), b3 = bAt(buf, p + 3);
          const sr = ADTS_SR[b2 >> 2 & 15];
          if (!sr) break;
          const frameLength = (b3 & 3) << 11 | bAt(buf, p + 4) << 3 | bAt(buf, p + 5) >> 5 & 7;
          if (frameLength < 7 || p + frameLength > buf.length) break;
          if (!sampleRate) {
            sampleRate = sr;
            channels = (b2 & 1) << 2 | b3 >> 6 & 3;
          }
          const blocks = (bAt(buf, p + 6) & 3) + 1;
          frames++;
          bytes += frameLength;
          samples += 1024 * blocks;
          p += frameLength;
        }
        if (!frames || !sampleRate || !samples) return null;
        const streamSec = samples / sampleRate;
        const total = Number(totalBytes) || 0;
        let durationSec = null;
        if (total >= bytes && total > 0) {
          const sec = total === bytes ? streamSec : total / bytes * streamSec;
          if (sec > 0 && sec < 86400) durationSec = +sec.toFixed(1);
        }
        const bitrateKbps = streamSec > 0 ? Math.round(bytes * 8 / streamSec / 1e3) : 0;
        return { sampleRate, channels, durationSec, bitrateKbps };
      }
      function readU64Le(buf, o) {
        return u32Le(buf, o) + u32Le(buf, o + 4) * 4294967296;
      }
      function parseOggInfo(buf, fullBody = false) {
        if (!buf || buf.length < 28 || !asciiAt(buf, 0, "OggS")) return null;
        const pageSegs = bAt(buf, 26);
        const p = 27 + pageSegs;
        let codec = "ogg", sampleRate = 0, preSkip = 0;
        if (p + 16 <= buf.length) {
          if (asciiAt(buf, p + 1, "vorbis")) {
            codec = "vorbis";
            sampleRate = u32Le(buf, p + 12);
          } else if (asciiAt(buf, p, "OpusHead")) {
            codec = "opus";
            sampleRate = 48e3;
            preSkip = bAt(buf, p + 10) | bAt(buf, p + 11) << 8;
          }
        }
        let durationSec = null;
        if (fullBody && sampleRate > 0) {
          const g = parseOggLastGranule(buf, sampleRate, preSkip, codec);
          if (g > 0) durationSec = +g.toFixed(1);
        }
        return { codec, sampleRate, preSkip, durationSec };
      }
      function parseOggLastGranule(buf, sampleRate, preSkip, codec) {
        if (!buf || !sampleRate) return 0;
        let last = -1;
        for (let i = Math.max(0, buf.length - 4); i >= 0; i--) {
          if (bAt(buf, i) === 79 && asciiAt(buf, i, "OggS")) {
            if (i + 14 <= buf.length) {
              const granule = readU64Le(buf, i + 6);
              if (granule >= 0 && granule < 9007199254740991) {
                last = granule;
                break;
              }
            }
          }
        }
        if (last <= 0) return 0;
        const samples = codec === "opus" ? Math.max(0, last - (preSkip || 0)) : last;
        return samples / sampleRate;
      }
      function parseWavInfo(buf, totalBytes) {
        if (!buf || buf.length < 12 || !asciiAt(buf, 0, "RIFF") || !asciiAt(buf, 8, "WAVE")) return null;
        let byteRate = 0, dataSize = 0;
        let p = 12;
        let guard = 0;
        while (p + 8 <= buf.length && guard++ < 32) {
          const id = String.fromCharCode(bAt(buf, p), bAt(buf, p + 1), bAt(buf, p + 2), bAt(buf, p + 3));
          const size = u32Le(buf, p + 4);
          if (id === "fmt " && p + 8 + 16 <= buf.length) {
            byteRate = u32Le(buf, p + 16);
          } else if (id === "data") {
            dataSize = size;
          }
          if (id === "data") break;
          p += 8 + size + size % 2;
        }
        if (dataSize > 0 && dataSize < 4294967295) {
          if (!byteRate) return null;
          const dur = dataSize / byteRate;
          return dur > 0 && dur < 86400 ? { durationSec: +dur.toFixed(1), bitrateKbps: Math.round(byteRate * 8 / 1e3) } : null;
        }
        if (byteRate && totalBytes > 44) {
          const dur = (totalBytes - 44) / byteRate;
          return dur > 0 && dur < 86400 ? { durationSec: +dur.toFixed(1), bitrateKbps: Math.round(byteRate * 8 / 1e3) } : null;
        }
        return null;
      }
      module.exports = {
        MPEG_BR_V1_L3,
        MPEG_BR_V2_L3,
        MPEG_SR_V1,
        MPEG_SR_V2,
        MPEG_SR_V25,
        bAt,
        asciiAt,
        u32At,
        u32Le,
        latin1Decode,
        parseMpegFrameHeader,
        parseFlacStreamInfo,
        parseFlacDuration,
        id3Synchsafe,
        utf8Decode,
        utf16leDecode,
        utf16beDecode,
        decodeId3Text,
        parseId3Tags,
        parseFlacTags,
        parseAudioTags,
        parseMp4Duration,
        parseMp3Info,
        parseAdtsAacInfo,
        readU64Le,
        parseOggInfo,
        parseOggLastGranule,
        parseWavInfo
      };
    }
  });


  var require_media = __commonJS({
    "src/core/08-media.js"(exports, module) {
      var { version } = require_host();
      var { logWarn, logDebug } = require_log();
      var { ERROR_CODES } = require_error_codes();
      var { HTTP_URL_REGEX, httpRequest, getMobileUserAgent } = require_net();
      var {
        MPEG_BR_V1_L3,
        MPEG_BR_V2_L3,
        MPEG_SR_V1,
        MPEG_SR_V2,
        MPEG_SR_V25,
        bAt,
        asciiAt,
        u32At,
        latin1Decode,
        parseMpegFrameHeader,
        parseFlacStreamInfo,
        parseFlacDuration,
        parseId3Tags,
        parseFlacTags,
        parseAudioTags,
        parseMp4Duration,
        parseMp3Info,
        parseAdtsAacInfo,
        parseOggInfo,
        parseOggLastGranule,
        parseWavInfo
      } = require_media_parse();
      function sniffAudioBytes(body, headers, totalBytes, fullBody = false) {
        const ct = String(headers && headers["content-type"] || "").toLowerCase();
        const out = { kind: "unknown", format: null, durationSec: null, bitrateKbps: null, totalBytes: 0 };
        const bodyLength = body && body.length || 0;
        const declaredBytes = Number(totalBytes) || 0;
        const headerBytes = Number(headers && headers["content-length"]) || 0;
        out.totalBytes = fullBody && declaredBytes > 0 || declaredBytes > bodyLength ? declaredBytes : headerBytes > bodyLength ? headerBytes : 0;
        if (!body || body.length < 16) {
          out.kind = "empty";
          return out;
        }
        const tags = parseAudioTags(body);
        if (tags) {
          out.tagTitle = tags.title;
          out.tagArtist = tags.artist;
        }
        let s = 0;
        if (bAt(body, 0) === 239 && bAt(body, 1) === 187 && bAt(body, 2) === 191) s = 3;
        while (s < body.length && s < 64 && (bAt(body, s) === 32 || bAt(body, s) === 10 || bAt(body, s) === 13 || bAt(body, s) === 9)) s++;
        if (asciiAt(body, s, "#EXTM3U")) {
          out.kind = "playlist";
          out.format = "m3u8";
          return out;
        }
        if (bAt(body, s) === 60) {
          if (asciiAt(body, s, "<html") || asciiAt(body, s, "<!DOCTYPE") || asciiAt(body, s, "<?xml") || asciiAt(body, s, "<HTML")) {
            out.kind = "html";
            return out;
          }
        }
        if (bAt(body, s) === 123 || bAt(body, s) === 91) {
          out.kind = "json";
          return out;
        }
        if (asciiAt(body, 0, "fLaC")) {
          out.kind = "audio";
          out.format = "flac";
          const flacInfo = parseFlacStreamInfo(body);
          out.durationSec = flacInfo ? flacInfo.durationSec : null;
          if (flacInfo) {
            out.bitsPerSample = flacInfo.bitsPerSample;
            out.flacChannels = flacInfo.channels;
            out.flacSampleRate = flacInfo.sampleRate;
          }
          out.bitrateKbps = out.durationSec && out.totalBytes ? Math.round(out.totalBytes * 8 / out.durationSec / 1e3) : 1e3;
          return out;
        }
        if (asciiAt(body, 0, "OggS")) {
          out.kind = "audio";
          out.format = "ogg";
          const ogg = parseOggInfo(body, fullBody);
          if (ogg) {
            out.durationSec = ogg.durationSec;
            out.oggSampleRate = ogg.sampleRate;
            out.oggCodec = ogg.codec;
            out.oggPreSkip = ogg.preSkip;
            if (out.durationSec && out.totalBytes) out.bitrateKbps = Math.round(out.totalBytes * 8 / out.durationSec / 1e3);
          }
          return out;
        }
        if (asciiAt(body, 4, "ftyp")) {
          out.kind = "audio";
          out.format = "m4a";
          out.durationSec = parseMp4Duration(body);
          if (out.durationSec && out.totalBytes) out.bitrateKbps = Math.round(out.totalBytes * 8 / out.durationSec / 1e3);
          return out;
        }
        if (asciiAt(body, 0, "RIFF")) {
          out.kind = "audio";
          out.format = "wav";
          const wav = parseWavInfo(body, out.totalBytes);
          if (wav) {
            out.durationSec = wav.durationSec;
            out.bitrateKbps = wav.bitrateKbps;
          }
          return out;
        }
        const aac = parseAdtsAacInfo(body, out.totalBytes);
        if (aac) {
          out.kind = "audio";
          out.format = "aac";
          out.durationSec = aac.durationSec;
          out.bitrateKbps = aac.bitrateKbps;
          out.aacSampleRate = aac.sampleRate;
          out.aacChannels = aac.channels;
          return out;
        }
        const mp3 = parseMp3Info(body);
        if (mp3) {
          out.kind = "audio";
          out.format = "mp3";
          out.durationSec = mp3.durationSec;
          if (out.durationSec && out.totalBytes) {
            out.bitrateKbps = Math.round(out.totalBytes * 8 / out.durationSec / 1e3);
          } else if (out.totalBytes && mp3.bitrateKbps) {
            out.durationSec = +(out.totalBytes * 8 / (mp3.bitrateKbps * 1e3)).toFixed(1);
            out.bitrateKbps = mp3.bitrateKbps;
          } else {
            out.bitrateKbps = mp3.bitrateKbps;
          }
          return out;
        }
        if (/mpegurl|m3u8?/i.test(ct)) {
          out.kind = "playlist";
          out.format = "m3u8";
          return out;
        }
        if (/audio|octet|mpeg|mp3|flac|ogg|aac/.test(ct)) {
          out.kind = "audio";
          out.format = ct.includes("flac") ? "flac" : ct.includes("mpeg") || ct.includes("mp3") ? "mp3" : "audio";
          return out;
        }
        return out;
      }
      var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      function decodeBase64Ascii(s) {
        let pad = 0;
        const origLen = s.length;
        while (s.length && s.charAt(s.length - 1) === "=") {
          pad++;
          s = s.slice(0, -1);
        }
        const out = new Uint8Array(Math.floor(origLen / 4) * 3 - pad);
        let o = 0, buf = 0, bits = 0;
        for (let i = 0; i < s.length; i++) {
          const v = B64_CHARS.indexOf(s.charAt(i));
          if (v < 0) return null;
          buf = buf << 6 | v;
          bits += 6;
          if (bits >= 8) {
            bits -= 8;
            out[o++] = buf >> bits & 255;
          }
        }
        return out;
      }
      function decodeMediaEnvelope(x) {
        if (!x || typeof x !== "object") return null;
        if (x.__lxMedia !== 2) return null;
        try {
          if (String(x.encoding || "").toLowerCase() !== "base64") return null;
          if (x.byteLength === 0 && x.body === void 0 && x.chunks === void 0) return new Uint8Array(0);
          let parts = null;
          if (Array.isArray(x.chunks)) {
            if (!x.chunks.length) return null;
            for (let i = 0; i < x.chunks.length; i++) {
              if (typeof x.chunks[i] !== "string") return null;
            }
            parts = x.chunks;
          } else if (typeof x.body === "string") {
            parts = [x.body];
          } else {
            return null;
          }
          let total = 0;
          const decoded = [];
          for (let i = 0; i < parts.length; i++) {
            const s = String(parts[i]).replace(/\s+/g, "");
            if (!s.length) return x.byteLength === 0 ? new Uint8Array(0) : null;
            if (s.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) return null;
            const part = decodeBase64Ascii(s);
            if (!part) return null;
            decoded.push(part);
            total += part.length;
          }
          if (typeof x.byteLength === "number" && Number.isFinite(x.byteLength) && total !== x.byteLength) return null;
          if (decoded.length === 1) return decoded[0];
          const bytes = new Uint8Array(total);
          let offset = 0;
          for (let i = 0; i < decoded.length; i++) {
            bytes.set(decoded[i], offset);
            offset += decoded[i].length;
          }
          return bytes;
        } catch (e) {
          return null;
        }
      }
      function mediaEnvelopeErrorCode(x) {
        if (!x || typeof x !== "object" || x.__lxMedia !== 2) return null;
        if (String(x.encoding || "").toLowerCase() !== "base64") return ERROR_CODES.BAD_ENVELOPE;
        if (x.byteLength === 0 && x.body === void 0 && x.chunks === void 0) return null;
        let parts = null;
        if (Array.isArray(x.chunks)) {
          if (!x.chunks.length) return ERROR_CODES.TRUNCATED_MEDIA;
          for (let i = 0; i < x.chunks.length; i++) {
            if (typeof x.chunks[i] !== "string") return ERROR_CODES.BAD_ENVELOPE;
            if (!String(x.chunks[i]).replace(/\s+/g, "").length) return ERROR_CODES.TRUNCATED_MEDIA;
          }
          const chunkBytes = Number(x.chunkBytes);
          if (Number.isFinite(chunkBytes) && chunkBytes > 0 && Number.isFinite(x.byteLength) && x.chunks.length < Math.ceil(x.byteLength / chunkBytes)) return ERROR_CODES.TRUNCATED_MEDIA;
          parts = x.chunks;
        } else if (typeof x.body === "string") {
          if (!x.body.replace(/\s+/g, "").length) return ERROR_CODES.TRUNCATED_MEDIA;
          parts = [x.body];
        } else {
          return ERROR_CODES.TRUNCATED_MEDIA;
        }
        let total = 0;
        for (let i = 0; i < parts.length; i++) {
          const b = String(parts[i]).replace(/\s+/g, "");
          if (b.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b)) return ERROR_CODES.BAD_ENVELOPE;
          const part = decodeBase64Ascii(b);
          if (!part) return ERROR_CODES.BAD_ENVELOPE;
          total += part.length;
        }
        if (typeof x.byteLength === "number" && Number.isFinite(x.byteLength) && total !== x.byteLength) return ERROR_CODES.BAD_ENVELOPE;
        return null;
      }
      function toBytes(x) {
        if (x == null) return null;
        try {
          if (typeof ArrayBuffer !== "undefined" && Object.prototype.toString.call(x) === "[object ArrayBuffer]") {
            return new Uint8Array(x);
          }
          if (typeof ArrayBuffer !== "undefined" && typeof ArrayBuffer.isView === "function" && ArrayBuffer.isView(x)) {
            if (x instanceof Uint8Array) return x;
            return new Uint8Array(x.buffer, x.byteOffset || 0, x.byteLength);
          }
          if (Array.isArray(x)) {
            if (!x.length) return null;
            for (let i = 0; i < x.length; i++) {
              const n = x[i];
              if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 255) return null;
            }
            return Uint8Array.from ? Uint8Array.from(x) : new Uint8Array(x);
          }
          if (typeof x === "object") {
            if (x.__lxMedia === 2) return decodeMediaEnvelope(x);
            const t = String(x.type || "");
            if (/buffer/i.test(t) && Array.isArray(x.data)) return toBytes(x.data);
            if (Array.isArray(x.data)) return toBytes(x.data);
            if (x.data && typeof x.data === "object") return toBytes(x.data);
            return null;
          }
          if (typeof x === "string") {
            const s = x.replace(/\s+/g, "");
            if (s.length < 16 || s.length % 4 !== 0) return null;
            if (!/^[A-Za-z0-9+/]+=*$/.test(s)) return null;
            return decodeBase64Ascii(s);
          }
        } catch (e) {
          return null;
        }
        return null;
      }
      function kindOf(x) {
        if (x == null) return "unknown";
        const bytes = toBytes(x);
        if (bytes) {
          if (!bytes.length || bytes.length < 16) return "empty";
          const info = sniffAudioBytes(bytes, {}, bytes.length);
          if (info && info.kind) return info.kind;
          return "unknown";
        }
        if (typeof x === "string") {
          const s = x.trim();
          if (s.indexOf("#EXTM3U") === 0) return "playlist";
          if (s.indexOf("<") === 0) return "html";
          if (s.indexOf("{") === 0 || s.indexOf("[") === 0) return "json";
          return s.length < 16 ? "empty" : "unknown";
        }
        if (typeof x === "object") {
          if (x.code !== void 0 || x.msg !== void 0 || x.error !== void 0 || x.url !== void 0) return "json";
          return "unknown";
        }
        return "unknown";
      }
      function totalBytesOf(delivery) {
        if (!delivery) return 0;
        if (delivery.totalBytes) return Number(delivery.totalBytes) || 0;
        const h = delivery.headers || {};
        const cr = String(h["content-range"] || "");
        const m = cr.match(/\/\s*(\d+)/);
        if (m) return parseInt(m[1], 10) || 0;
        return parseInt(String(h["content-length"] || "0"), 10) || 0;
      }
      function assertDeliverableUrl(url, sourceName) {
        const u = typeof url === "string" ? url.trim() : "";
        if (!HTTP_URL_REGEX.test(u)) {
          const err = new Error(`${ERROR_CODES.PARAM_ERROR}: ${sourceName}\u8FD4\u56DE\u975E\u6CD5URL(\u975Ehttp/https)`);
          err.code = ERROR_CODES.PARAM_ERROR;
          throw err;
        }
        return u;
      }
      async function isAudioPlayable(audioUrl, timeoutMs = 3e3, cancelToken = null, rangeEnd = 1023) {
        var _a;
        const safeRangeEnd = Math.max(0, Math.floor(Number(rangeEnd) || 0));
        if (!audioUrl || typeof audioUrl !== "string" || !HTTP_URL_REGEX.test(audioUrl)) return false;
        try {
          const res = await httpRequest(audioUrl, {
            method: "GET",
            headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=0-${safeRangeEnd}` },
            timeout: timeoutMs,
            follow_max: 5,
            cancelToken
          });
          const ct = String(((_a = res.headers) == null ? void 0 : _a["content-type"]) || "");
          if (/mpegurl|m3u8?/i.test(ct)) {
            const err = new Error(`${ERROR_CODES.STREAM_PLAYLIST}: \u4EA4\u4ED8\u5185\u5BB9\u662F\u6D41\u64AD\u653E\u5217\u8868(content-type=${String(ct).slice(0, 64)})`);
            err.code = ERROR_CODES.STREAM_PLAYLIST;
            throw err;
          }
          const looksAudio = /audio|octet|mpeg|mp3|flac|ogg|aac|mp4|m4a/i.test(ct);
          const looksText = /text\/|json|html/i.test(ct);
          if (res.statusCode === 206) {
            if (!ct) return true;
            if (looksAudio) return true;
            throw notAudioError(ct);
          }
          if (res.statusCode === 200) {
            if (!ct) return true;
            if (looksAudio) return true;
            if (looksText) throw notAudioError(ct);
            return false;
          }
          return false;
        } catch (e) {
          const code = e && e.code ? e.code : ERROR_CODES.NETWORK_ERROR;
          if (code === ERROR_CODES.LINK_EXPIRED) return false;
          const err = new Error(`${code}: \u53EF\u64AD\u6027\u6821\u9A8C\u672A\u5B8C\u6210(${e && e.message || "unknown"})`);
          err.code = code;
          throw err;
        }
      }
      function notAudioError(ct) {
        const err = new Error(`${ERROR_CODES.NOT_AUDIO}: \u4EA4\u4ED8\u5185\u5BB9\u4E0D\u662F\u97F3\u9891(content-type=${String(ct).slice(0, 64)})`);
        err.code = ERROR_CODES.NOT_AUDIO;
        return err;
      }
      module.exports = {
        parseAudioTags,
        parseId3Tags,
        parseFlacTags,
        parseFlacDuration,
        parseFlacStreamInfo,
        parseMp3Info,
        parseMp4Duration,
        parseMpegFrameHeader,
        parseOggInfo,
        parseOggLastGranule,
        parseWavInfo,
        u32At,
        asciiAt,
        bAt,
        MPEG_BR_V1_L3,
        MPEG_BR_V2_L3,
        MPEG_SR_V1,
        MPEG_SR_V2,
        MPEG_SR_V25,
        decodeBase64Ascii,
        B64_CHARS,
        decodeMediaEnvelope,
        mediaEnvelopeErrorCode,
        sniffAudioBytes,
        kindOf,
        totalBytesOf,
        toBytes,
        assertDeliverableUrl,
        isAudioPlayable,
        notAudioError
      };
    }
  });


  var require_match = __commonJS({
    "src/core/09-match.js"(exports, module) {
      var { logWarn, logDebug } = require_log();
      var { ERROR_CODES } = require_error_codes();
      var { codeRank, EVIDENCE_ORDER, strongestEvidence, classifyQualityFailureCode, qualityCeilingReasonForCodes, QUALITY_CEILING_TTL_BY_REASON } = require_verdict();
      var QUALITY_CEILING_TTL_MS = 216e5;
      var Q = ["128k", "320k", "flac", "flac24bit"];
      var PLATFORM_QUALITIES = { wy: Q, tx: Q, kw: Q, kg: Q, mg: Q, au: ["128k", "320k"] };
      var QUALITY_TO_X = {

        br: { "128k": "128", "192k": "192", "320k": "320", flac: "740", flac24bit: "999", "24bit": "999" },

        suyinQQ: { "128k": 7, "320k": 5, flac: 4, hires: 3, atmos: 2, master: 1, "24bit": 1 },



        kuwo: { flac: 1, "320k": 5, "128k": 7, "24bit": 1 },

        gd: { "128k": "128", "192k": "320", "320k": "320", flac: "999", flac24bit: "999", hires: "999" }
      };
      var QUALITY_PRIORITY = ["flac24bit", "flac", "320k", "128k"];
      var QUALITY_RANK = { "128k": 1, "192k": 2, "320k": 3, flac: 4, flac24bit: 5, hires: 4, master: 5, atmos: 5, "24bit": 5 };
      function qualityRank(q) {
        return QUALITY_RANK[String(q || "128k").toLowerCase()] || 1;
      }
      var qualityCeilingMap = new Map();
      var qualityCeilingBySourceMap = new Map();
      function getQualityCeilingBySource(platform, sourceId, songInfo) {
        if (!platform || !sourceId || !songInfo) return "";
        const key = `${platform}|${sourceId}|${getHashOrMid(songInfo)}`;
        const entry = qualityCeilingBySourceMap.get(key);
        if (!entry) return "";
        const deadline = Number(entry.nextProbeAt || Number(entry.ts || 0) + Number(entry.ttlMs || QUALITY_CEILING_TTL_MS));
        if (Date.now() >= deadline) {
          qualityCeilingBySourceMap.delete(key);
          return "";
        }
        return entry.quality || "";
      }
      var durationHintByKey = new Map();
      function durationHintKey(songInfo) {
        var _a, _b;
        if (!songInfo || typeof songInfo !== "object") return "";
        if (songInfo.hash) return "h:" + String(songInfo.hash);
        if (!songInfo.name) return "";
        return "n:" + String(songInfo.name) + "|" + String((_b = (_a = songInfo.singer) != null ? _a : songInfo.artist) != null ? _b : "");
      }
      function getQualityCeiling(platform, songInfo) {
        const key = `${platform}|${getHashOrMid(songInfo)}`;
        const entry = qualityCeilingMap.get(key);
        if (!entry) return "";
        const deadline = Number(entry.nextProbeAt || Number(entry.ts || 0) + Number(entry.ttlMs || QUALITY_CEILING_TTL_MS));
        if (Date.now() >= deadline) {
          qualityCeilingMap.delete(key);
          return "";
        }
        return entry.quality || "";
      }
      var SONG_META_PASSTHROUGH_KEYS = [
        "hash",
        "rid",
        "copyrightId",
        "musicId",
        "strMediaMid",
        "mediaMid",
        "albumAudioId",
        "albumId",
        "albumMid",
        "songid",
        "songId",
        "albumName",
        "lrcUrl"
      ];
      function flattenSongInfo(songInfo) {
        if (!songInfo || typeof songInfo !== "object") return songInfo;
        const meta = songInfo.meta;
        if (!meta || typeof meta !== "object") return songInfo;
        let out = null;
        for (const k of SONG_META_PASSTHROUGH_KEYS) {
          const v = meta[k];
          if (v === void 0 || v === null || v === "") continue;
          const cur = songInfo[k];
          if (cur !== void 0 && cur !== null && cur !== "") continue;
          if (!out) out = Object.assign({}, songInfo);
          out[k] = v;
        }
        return out || songInfo;
      }
      function getHashOrMid(songInfo) {
        var _a, _b, _c;
        return (_c = (_b = (_a = songInfo == null ? void 0 : songInfo.hash) != null ? _a : songInfo == null ? void 0 : songInfo.songmid) != null ? _b : songInfo == null ? void 0 : songInfo.id) != null ? _c : null;
      }
      function normalizeKeyword(keyword) {
        if (!keyword) return "";
        return String(keyword).replace(/\([^)]*\)/g, "").replace(/\s+/g, "").replace(/[^\w\u4e00-\u9fa5]/g, "").trim().toLowerCase();
      }
      function titleMatch(a, b) {
        const na = normalizeKeyword(a);
        const nb = normalizeKeyword(b);
        if (!na || !nb) return true;
        return na.includes(nb) || nb.includes(na);
      }
      function durationMatch(dur1, dur2, threshold = 5) {
        if (!dur1 || !dur2) return true;
        return Math.abs(Number(dur1) - Number(dur2)) <= threshold;
      }
      function identityNormalize(v) {
        if (v === void 0 || v === null) return "";
        return String(v).replace(/\([^)]*\)/g, " ").replace(/（[^）]*）/g, " ").replace(/\[[^\]]*\]/g, " ").replace(/【[^】]*】/g, " ").replace(/[^0-9A-Za-z\u00C0-\u024F\u3040-\u30FF\u3400-\u9FFF\uF900-\uFAFF]/g, "").trim().toLowerCase();
      }
      function identityTokens(v) {
        return String(v || "").split(/\s*[\/、,&;|]\s*|\s+feat\.?\s*|\s+ft\.?\s*/i).map(identityNormalize).filter((t) => t.length >= 2);
      }
      function artistMatch(target, candidate) {
        const t = identityNormalize(target);
        const c = identityNormalize(candidate);
        if (!t) return true;
        if (!c) return false;
        if (t === c || t.includes(c) || c.includes(t)) return true;
        const tt = identityTokens(target);
        const ct = identityTokens(candidate);
        return tt.some((x) => ct.includes(x) || ct.some((y) => y.includes(x)));
      }
      var FRAGMENT_RE = /(15\s*秒|0\.?\s*8x|片段|试听|demo|preview|teaser)/i;
      var PREVIEW_URL_RE = /(preview|test|sample|试听|片段|demo|teaser|clip|\/RS\d|bitrate\$[01]|(?:^|[^a-z])(?:trial|audition)(?:[^a-z]|$)|(?:_30|30s|short)\.(?:mp3|flac|m4a|aac)(?=$|[?#&]))/i;
      function isPreviewFragmentUrl(url) {
        if (!url || typeof url !== "string") return false;
        return PREVIEW_URL_RE.test(url);
      }
      function normalizeDurationSec(d) {
        if (typeof d === "string" && d.indexOf(":") >= 0) {
          const parts = d.split(":").map((x) => Number(String(x).trim()));
          if (parts.some((x) => !Number.isFinite(x) || x < 0)) return 0;
          if (parts.length === 2) return Math.round(parts[0] * 60 + parts[1]);
          if (parts.length === 3) return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]);
          return 0;
        }
        const v = Number(d);
        if (!Number.isFinite(v) || v <= 0) return 0;
        return v > 5e3 ? Math.floor(v / 1e3) : Math.round(v);
      }
      function songInfoMatch(responseData, songInfo) {
        var _a, _b, _c, _d, _e, _f, _g;
        const song = (responseData == null ? void 0 : responseData.song) || ((_a = responseData == null ? void 0 : responseData.data) == null ? void 0 : _a.song) || "";
        const singer = (responseData == null ? void 0 : responseData.singer) || ((_b = responseData == null ? void 0 : responseData.data) == null ? void 0 : _b.singer) || "";
        const album = (responseData == null ? void 0 : responseData.album) || ((_c = responseData == null ? void 0 : responseData.data) == null ? void 0 : _c.album) || "";
        if (!titleMatch(song, (songInfo == null ? void 0 : songInfo.name) || "")) return false;
        const targetName = String((songInfo == null ? void 0 : songInfo.name) || "");
        if (targetName && song && !FRAGMENT_RE.test(targetName) && FRAGMENT_RE.test(String(song))) return false;
        if ((songInfo == null ? void 0 : songInfo.singer) && singer && !artistMatch(songInfo.singer, singer)) return false;
        if (((songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album)) && album && !titleMatch(album, songInfo.albumName || songInfo.album)) return false;
        const tDur = normalizeDurationSec((_d = songInfo == null ? void 0 : songInfo.duration) != null ? _d : songInfo == null ? void 0 : songInfo.interval);
        const rDur = normalizeDurationSec((responseData == null ? void 0 : responseData.duration) || ((_e = responseData == null ? void 0 : responseData.data) == null ? void 0 : _e.duration) || ((_f = responseData == null ? void 0 : responseData.musicInfo) == null ? void 0 : _f.duration) || ((_g = responseData == null ? void 0 : responseData.data) == null ? void 0 : _g.time));
        if (tDur && rDur && !durationMatch(tDur, rDur, 5)) return false;
        return true;
      }
      module.exports = {
        songInfoMatch,
        titleMatch,
        artistMatch,
        durationMatch,
        identityNormalize,
        identityTokens,
        normalizeKeyword,
        FRAGMENT_RE,
        isPreviewFragmentUrl,
        PREVIEW_URL_RE,
        normalizeDurationSec,
        durationHintByKey,
        durationHintKey,
        qualityRank,
        QUALITY_RANK,
        QUALITY_TO_X,
        QUALITY_PRIORITY,
        PLATFORM_QUALITIES,
        codeRank,
        strongestEvidence,
        EVIDENCE_ORDER,
        getQualityCeiling,
        getQualityCeilingBySource,
        qualityCeilingReasonForCodes,
        QUALITY_CEILING_TTL_BY_REASON,
        QUALITY_CEILING_TTL_MS,
        classifyQualityFailureCode,
        getHashOrMid,
        qualityCeilingMap,
        qualityCeilingBySourceMap,
        Q,
        flattenSongInfo
      };
    }
  });


  var require_quality_descriptor = __commonJS({
    "src/core/11-quality-descriptor.js"(exports, module) {
      var M4A_TIER_320_KBPS = 160;
      function qualityConfidenceOf(info, durationSec) {
        const fmt = info && info.format;
        const br = Number(info && info.bitrateKbps) || 0;
        if (fmt === "flac") {
          if (Number(info && info.bitsPerSample) > 0) return "exact";
          return br > 0 ? "estimated" : "unknown";
        }
        if (fmt === "wav") {
          return br > 0 ? "exact" : "unknown";
        }
        if (fmt === "m4a" || fmt === "ogg") {
          if (br > 0) return "exact";
          const bytes = Number(info && info.totalBytes) || 0;
          const dur = Number(durationSec) || 0;
          return bytes && dur ? "estimated" : "unknown";
        }
        return br > 0 ? "exact" : "unknown";
      }
      function qualityFromDelivery(info, requestedQuality, durationSec) {
        const fmt = info == null ? void 0 : info.format;
        const bytes = Number(info == null ? void 0 : info.totalBytes) || 0;
        const dur = Number(durationSec) || 0;
        const br = (info == null ? void 0 : info.bitrateKbps) || (bytes && dur ? Math.round(bytes * 8 / dur / 1e3) : 0);
        if (fmt === "flac") {
          const bits = Number(info == null ? void 0 : info.bitsPerSample) || 0;
          if (bits >= 24) return "flac24bit";
          if (bits > 0) return "flac";
          return br >= 2500 ? "flac24bit" : "flac";
        }
        if (fmt === "wav") return "flac";
        if (fmt === "m4a") {
          if (br >= M4A_TIER_320_KBPS) return "320k";
          if (br > 0) return "128k";
          return requestedQuality || "128k";
        }
        if (fmt === "ogg") {
          if (br >= 256) return "320k";
          if (br > 0) return "128k";
          return requestedQuality || "128k";
        }
        if (fmt === "aac") {
          if (br >= 160) return "320k";
          if (br > 0) return "128k";
          return requestedQuality || "128k";
        }
        if (fmt === "mp3" || fmt === "audio") {
          if (br >= 256) return "320k";
          if (br > 0) return "128k";
          return requestedQuality || "128k";
        }
        return requestedQuality || "128k";
      }
      function canonicalQualityDescriptor(info = {}, requestedQuality = "128k", durationSec = 0) {
        const i = info || {};
        const bytes = Number(i.totalBytes) || 0;
        const dur = Number(durationSec) || 0;
        const bits = Number(i.bitsPerSample) || 0;
        const estimatedBitrate = bytes > 0 && dur > 0 ? Math.round(bytes * 8 / dur / 1e3) : 0;
        const br = Number(i.bitrateKbps) || estimatedBitrate || 0;
        return {
          requested: String(requestedQuality || "128k").toLowerCase(),
          delivered: qualityFromDelivery(i, requestedQuality, dur),
          confidence: qualityConfidenceOf(i, dur),
          container: i.format || null,
          bitrateKbps: br,
          bitrateEstimated: !(bits > 0 && i.format === "flac"),
          bitsPerSample: bits,
          sampleRate: Number(i.sampleRate || i.flacSampleRate) || 0,
          durationSec: dur,
          totalBytes: bytes,
          evidence: bits > 0 ? "container-header" : br > 0 ? "bytes-duration-estimate" : "none"
        };
      }
      module.exports = { qualityConfidenceOf, qualityFromDelivery, canonicalQualityDescriptor };
    }
  });


  var require_verify = __commonJS({
    "src/core/15-verify.js"(exports, module) {
      var { VERIFY_RANGE_BYTES } = require_vendors();
      var { toBytes, mediaEnvelopeErrorCode, sniffAudioBytes, kindOf, parseOggLastGranule, parseMp4Duration, parseMp3Info } = require_media();
      var { HTTP_URL_REGEX, httpRequest, getMobileUserAgent } = require_net();
      var { ERROR_CODES } = require_error_codes();
      var { throwIfCanceled } = require_cancel();
      var { logDebug, logInfo } = require_log();
      var { durationHintByKey, durationHintKey, normalizeDurationSec, normalizeKeyword, artistMatch } = require_match();
      var { cfg } = require_config();
      var { qualityConfidenceOf, qualityFromDelivery, canonicalQualityDescriptor } = require_quality_descriptor();
      var VERIFY_MIN_ORIGINAL_SEC = 90;
      function fragmentGapThresholdSec(origDur) {
        const configured = cfg("verifyDurGapSec", VERIFY_DUR_GAP_SEC);
        if (origDur >= cfg("verifyMinOriginalSec", VERIFY_MIN_ORIGINAL_SEC)) return configured;
        return Math.min(configured, Math.max(5, origDur * 0.25));
      }
      function isFragmentInfo(info, songInfo) {
        const realDur = info && info.durationSec;
        const origDur = originalDurationSec(songInfo);
        if (!realDur || !origDur) return false;
        const ratio = realDur / origDur;
        const gap = origDur - realDur;
        return ratio < cfg("verifyDurRatio", VERIFY_DUR_RATIO) && gap > fragmentGapThresholdSec(origDur);
      }
      var VERIFY_DUR_GAP_SEC = 15;
      var VERIFY_DUR_RATIO = 0.6;
      var VERIFY_DUR_MAX_RATIO = 1.5;
      var VERIFY_DUR_MAX_GAP_SEC = 180;
      var M4A_LOW_BITRATE_KBPS = 96;
      var MIN_PLAUSIBLE_AVG_KBPS = 24;
      var SIZE_TOLERANCE_MIN_BYTES = 2 * 1024 * 1024;
      var SIZE_TOLERANCE_RATIO = 0.25;
      var QUALITY_SIZE_KEYS = {
        hires: ["hires", "flac24bit"],
        flac24bit: ["flac24bit", "hires"],
        master: ["master", "flac24bit", "hires"],
        atmos: ["atmos", "flac24bit", "hires"],
        atmos_plus: ["atmos_plus", "flac24bit", "hires"],
        sky: ["sky", "flac24bit", "hires"],
        jyeffect: ["jyeffect", "flac24bit", "hires"]
      };
      function parseSizeBytes(raw) {
        if (raw === void 0 || raw === null) return 0;
        if (typeof raw === "number") return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
        const m = String(raw).trim().replace(/,/g, "").match(/^([\d.]+)\s*([KMGT]?)i?B?$/i);
        if (!m) return 0;
        const n = parseFloat(m[1]);
        if (!Number.isFinite(n) || n <= 0) return 0;
        const unit = (m[2] || "").toUpperCase();
        const mul = { "": 1, K: 1024, M: 1048576, G: 1073741824, T: 1099511627776 }[unit] || 1;
        return Math.round(n * mul);
      }
      function expectedSizeBytes(songInfo, quality) {
        if (!songInfo || typeof songInfo !== "object") return 0;
        const q = String(quality || "").toLowerCase();
        if (!q) return 0;
        const keys = QUALITY_SIZE_KEYS[q] || [q];
        const maps = [
          songInfo.meta && songInfo.meta._qualitys,
          songInfo.meta && songInfo.meta._types,
          songInfo._qualitys,
          songInfo._types
        ];
        for (const map of maps) {
          if (!map || typeof map !== "object" || Array.isArray(map)) continue;
          for (const k of keys) {
            const ent = map[k];
            if (ent === void 0 || ent === null) continue;
            const bytes = parseSizeBytes(typeof ent === "object" ? ent.size : ent);
            if (bytes > 0) return bytes;
          }
        }
        const lists = [songInfo.meta && songInfo.meta.types, songInfo.types];
        for (const list of lists) {
          if (!Array.isArray(list)) continue;
          for (const k of keys) {
            for (const item of list) {
              if (!item || item.type !== k) continue;
              const bytes = parseSizeBytes(item.size);
              if (bytes > 0) return bytes;
            }
          }
        }
        return 0;
      }
      function checkMediaSizeConsistency(probe, ctx, deliveredQuality, realDur) {
        const info = probe && probe.info || {};
        const totalBytes = Number(probe && probe.totalBytes) || Number(info.totalBytes) || 0;
        if (!totalBytes) return null;
        const dur = Number(realDur) || Number(info.durationSec) || 0;
        const avgKbps = dur > 0 ? totalBytes * 8 / dur / 1e3 : Number(info.bitrateKbps) || 0;
        if (dur > 0 && avgKbps > 0 && avgKbps < MIN_PLAUSIBLE_AVG_KBPS) {
          return {
            ok: false,
            code: ERROR_CODES.TRUNCATED_MEDIA,
            reason: `\u6574\u66F2\u4F53\u79EF ${totalBytes} \u5B57\u8282 \xF7 \u65F6\u957F ${dur}s \u4EC5 ${avgKbps.toFixed(1)}kbps\uFF08< ${MIN_PLAUSIBLE_AVG_KBPS}kbps\uFF09\uFF0C\u7591\u4F3C\u6587\u4EF6\u622A\u65AD/\u6570\u636E\u4E0D\u5B8C\u6574`,
            evidence: "strong",
            realDurationSec: dur
          };
        }
        const expected = expectedSizeBytes(ctx.songInfo, deliveredQuality);
        if (expected > 0) {
          const tolerance = Math.max(SIZE_TOLERANCE_MIN_BYTES, expected * SIZE_TOLERANCE_RATIO);
          if (totalBytes + tolerance < expected) {
            return {
              ok: false,
              code: ERROR_CODES.TRUNCATED_MEDIA,
              reason: `\u4EA4\u4ED8\u4F53\u79EF ${(totalBytes / 1048576).toFixed(1)}MB \u660E\u663E\u4F4E\u4E8E ${deliveredQuality} \u671F\u671B ${(expected / 1048576).toFixed(1)}MB\uFF08\u5BB9\u5DEE ${(tolerance / 1048576).toFixed(1)}MB\uFF09\uFF0C\u7591\u4F3C\u622A\u65AD/\u5047\u65E0\u635F`,
              evidence: "strong",
              realDurationSec: dur || void 0
            };
          }
        }
        return null;
      }
      function originalDurationSec(songInfo) {
        var _a, _b, _c, _d, _e, _f;
        const raw = (_c = (_b = (_a = songInfo == null ? void 0 : songInfo.duration) != null ? _a : songInfo == null ? void 0 : songInfo.dt) != null ? _b : songInfo == null ? void 0 : songInfo.interval) != null ? _c : songInfo == null ? void 0 : songInfo.songDuration;
        const hinted = songInfo && typeof songInfo === "object" ? (_f = (_e = (_d = durationHints.get(songInfo)) != null ? _d : durationHintByKey.get(durationHintKey(songInfo))) != null ? _e : durationHintByKey.get(durationHintNameKey(songInfo))) != null ? _f : 0 : 0;
        if ((raw === void 0 || raw === null || raw === "") && hinted) return hinted;
        if (typeof raw === "string" && raw.includes(":")) {
          const parts = raw.split(":").map((x) => parseInt(x, 10)).filter((x) => Number.isFinite(x));
          let sec2 = 0;
          if (parts.length === 2) sec2 = parts[0] * 60 + parts[1];
          else if (parts.length === 3) sec2 = parts[0] * 3600 + parts[1] * 60 + parts[2];
          return sec2 > 0 && sec2 <= 86400 ? sec2 : 0;
        }
        const sec = normalizeDurationSec(raw);
        return sec > 0 && sec <= 86400 ? sec : 0;
      }
      function durationHintNameKey(songInfo) {
        if (!songInfo || typeof songInfo !== "object" || !songInfo.name) return "";
        return "n:" + String(songInfo.name);
      }
      var durationHints = new Map();
      function checkDeliveryIdentity(info, ctx) {
        var _a, _b;
        const want = String(((_a = ctx.songInfo) == null ? void 0 : _a.name) || "").trim();
        if (!want) return null;
        const tagTitle = String((info == null ? void 0 : info.tagTitle) || "").trim();
        const tagArtist = String((info == null ? void 0 : info.tagArtist) || "").trim();
        if (tagTitle) {
          const a = normalizeKeyword(tagTitle);
          const b = normalizeKeyword(want);
          if (a && b && a !== b) {
            const contained = a.includes(b) || b.includes(a);
            if (!contained) {
              return {
                ok: false,
                code: ERROR_CODES.MISMATCH,
                reason: `\u4EA4\u4ED8\u97F3\u9891\u81EA\u5E26\u6807\u7B7E\u4E3A\u300A${tagTitle}\u300B${tagArtist ? ` / ${tagArtist}` : ""}\uFF0C\u4E0E\u8BF7\u6C42\u300A${want}\u300B\u4E0D\u7B26`,
                evidence: "strong",
                info
              };
            }
          }
          const wantSinger = String(((_b = ctx.songInfo) == null ? void 0 : _b.singer) || "").trim();
          if (tagArtist && wantSinger && !artistMatch(wantSinger, tagArtist)) {
            return {
              ok: false,
              code: ERROR_CODES.MISMATCH,
              reason: `\u4EA4\u4ED8\u97F3\u9891\u81EA\u5E26\u6807\u7B7E\u6B4C\u624B\u4E3A\u300C${tagArtist}\u300D\uFF0C\u4E0E\u8BF7\u6C42\u6B4C\u624B\u300C${wantSinger}\u300D\u4E0D\u7B26`,
              evidence: "strong",
              info
            };
          }
          return null;
        }
        if (ctx.identityStrict === true && isFragmentInfo(info, ctx.songInfo)) {
          const realDur = Number(info && info.durationSec) || 0;
          const fallbackMinSec = Math.max(0, Number(cfg("fragmentFallbackMinSec", 30)) || 0);
          if (realDur >= fallbackMinSec) {
            return {
              ok: false,
              code: ERROR_CODES.MISMATCH,
              reason: `\u8BE5\u6E90\u4EA4\u4ED8\u7684\u7247\u6BB5\u6CA1\u6709\u4EFB\u4F55\u8EAB\u4EFD\u6807\u7B7E\uFF0C\u65E0\u6CD5\u8BC1\u660E\u662F\u300A${want}\u300B\uFF08\u6E90\u6807\u8BB0 identityStrict\uFF0C\u62D2\u7EDD\u7247\u6BB5\u515C\u5E95\uFF09`,
              evidence: "weak",
              info
            };
          }
        }
        return null;
      }
      async function verifyDelivery(audioUrl, ctx = {}, cancelToken = null) {
        var _a, _b, _c, _d;
        throwIfCanceled(cancelToken);
        if (!cfg("verifyDelivery", true)) return null;
        let probe = await probeAudioDelivery(audioUrl, cfg("verifyTimeoutMs", 3e3), cancelToken);
        throwIfCanceled(cancelToken);
        if (probe.ok === null) {
          const retryMs = cfg("verifyRetryTimeoutMs", 8e3);
          const firstMs = cfg("verifyTimeoutMs", 3e3);
          if (retryMs > firstMs) {
            logDebug(`[\u9A8C\u771F] \u9996\u63A2\u672A\u5B9A\u8BBA(${probe.reason || ""})\uFF0C\u6309 ${retryMs}ms \u91CD\u8BD5\u4E00\u6B21`);
            probe = await probeAudioDelivery(audioUrl, retryMs, cancelToken);
            throwIfCanceled(cancelToken);
          }
        }
        if (probe.ok === null) {
          logDebug(`[\u9A8C\u771F] \u653E\u884C(\u672A\u9A8C\u771F): ${probe.reason}`);
          return { ok: true, unverified: true, qualityConfidence: "unknown", reason: probe.reason || "" };
        }
        if (probe.ok === false && probe.code) {
          const err = new Error(`${probe.code}: ${probe.reason}`);
          err.code = probe.code;
          err.evidence = probe.evidence || "strong";
          err.probeInfo = probe.info || null;
          throw err;
        }
        const ident = checkDeliveryIdentity(probe.info, ctx);
        if (ident) return ident;
        const realDur = ((_a = probe.info) == null ? void 0 : _a.durationSec) || null;
        const origDur = originalDurationSec(ctx.songInfo);
        if (realDur && origDur) {
          const ratio = realDur / origDur;
          const gap = origDur - realDur;
          if (ratio < cfg("verifyDurRatio", VERIFY_DUR_RATIO) && gap > fragmentGapThresholdSec(origDur)) {
            return { ok: false, code: ERROR_CODES.PREVIEW_FRAGMENT, reason: `\u4EC5 ${realDur}s\uFF0C\u539F\u66F2 ${origDur}s`, quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)), qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)), evidence: probe.evidence || "strong", realDurationSec: realDur };
          }
        }
        if (!origDur && realDur && realDur < cfg("verifyMinPlausibleSec", 45)) {
          return {
            ok: false,
            code: ERROR_CODES.PREVIEW_FRAGMENT,
            reason: `\u65E0\u539F\u66F2\u65F6\u957F\u5BF9\u7167\uFF0C\u4EA4\u4ED8\u4EC5 ${realDur}s\uFF08< ${cfg("verifyMinPlausibleSec", 45)}s \u6574\u66F2\u53EF\u4FE1\u4E0B\u9650\uFF09`,
            quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)),
            qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)),
            evidence: "medium",
            realDurationSec: realDur
          };
        }
        if (realDur && origDur && origDur >= cfg("verifyMinOriginalSec", VERIFY_MIN_ORIGINAL_SEC)) {
          const overRatio = realDur / origDur;
          const overGap = realDur - origDur;
          if (overRatio > cfg("verifyDurMaxRatio", VERIFY_DUR_MAX_RATIO) && overGap > cfg("verifyDurMaxGapSec", VERIFY_DUR_MAX_GAP_SEC)) {
            return { ok: false, code: ERROR_CODES.MISMATCH, reason: `\u4EA4\u4ED8\u97F3\u9891 ${realDur}s\uFF0C\u6BD4\u539F\u66F2 ${origDur}s \u957F\u51FA ${Math.round(overGap)}s\uFF08\u7591\u4F3C\u4E32\u70E7/\u5408\u8F91/\u9519\u66F2\uFF09`, quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)), qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)), evidence: probe.evidence || "strong" };
          }
        }
        if (!realDur && origDur && origDur >= cfg("verifyMinOriginalSec", VERIFY_MIN_ORIGINAL_SEC) && probe.totalBytes) {
          const minFull = Math.max(128e3, origDur * 3e3 * cfg("verifyDurRatio", VERIFY_DUR_RATIO));
          if (probe.totalBytes < minFull) {
            return {
              ok: false,
              code: ERROR_CODES.PREVIEW_FRAGMENT,
              reason: `\u4F53\u79EF\u4EC5 ${probe.totalBytes} \u5B57\u8282\uFF08< ${Math.round(minFull)}\uFF09\uFF0C\u660E\u663E\u77ED\u4E8E ${origDur}s \u6574\u66F2`,
              quality: qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo)),
              qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)),
              evidence: "medium"
            };
          }
        }
        if (!realDur && !origDur && probe.totalBytes && probe.totalBytes < 128e3) {
          return {
            ok: false,
            code: ERROR_CODES.PREVIEW_FRAGMENT,
            reason: `\u4F53\u79EF\u4EC5 ${probe.totalBytes} \u5B57\u8282\uFF08< 128000\uFF09\uFF0C\u65E0\u539F\u66F2\u65F6\u957F\u4E14\u4E0D\u8DB3\u4EE5\u5224\u4E3A\u6574\u66F2`,
            quality: qualityFromDelivery(probe.info, ctx.quality, 0),
            qualityConfidence: qualityConfidenceOf(probe.info, 0),
            evidence: "medium"
          };
        }
        const delivered = qualityFromDelivery(probe.info, ctx.quality, originalDurationSec(ctx.songInfo));
        const sizeIssue = checkMediaSizeConsistency(probe, ctx, delivered, realDur);
        if (sizeIssue) return sizeIssue;
        const brKbps = Number((_b = probe.info) == null ? void 0 : _b.bitrateKbps) || 0;
        const lowBitrate = ((_c = probe.info) == null ? void 0 : _c.format) === "m4a" && brKbps > 0 && brKbps < M4A_LOW_BITRATE_KBPS;
        if (lowBitrate) logInfo(`[\u9A8C\u771F] \u4F4E\u7801\u7387\u4EA4\u4ED8\uFF1A${brKbps}kbps HE-AAC \u4E00\u7C7B\uFF0C\u6309 128k \u6863\u8BB0\u8D26\u5E76\u6807\u8BB0 lowBitrate`);
        return {
          ok: true,
          quality: delivered,
          qualityConfidence: qualityConfidenceOf(probe.info, originalDurationSec(ctx.songInfo)),
          realDurationSec: realDur,
          format: ((_d = probe.info) == null ? void 0 : _d.format) || null,
          totalBytes: probe.totalBytes || 0,
          lowBitrate,
          evidence: probe.evidence || "strong"
        };
      }
      function buildMatchEvidence(info = {}, ctx = {}) {
        var _a, _b;
        const i = info || {};
        const want = String(((_a = ctx.songInfo) == null ? void 0 : _a.name) || "").trim();
        const hasTitle = !!(i.tagTitle && String(i.tagTitle).trim());
        const hasArtist = !!(i.tagArtist && String(i.tagArtist).trim());
        let identity = "unknown";
        let identityEvidence = "none";
        if (hasTitle) {
          const a = normalizeKeyword(String(i.tagTitle));
          const b = normalizeKeyword(want);
          if (a && b && a !== b && !a.includes(b) && !b.includes(a)) {
            identity = "mismatch";
            identityEvidence = "strong";
          } else if (hasArtist && ((_b = ctx.songInfo) == null ? void 0 : _b.singer) && !artistMatch(String(ctx.songInfo.singer), String(i.tagArtist))) {
            identity = "mismatch";
            identityEvidence = "strong";
          } else {
            identity = "match";
            identityEvidence = "strong";
          }
        } else if (ctx.identityStrict === true) {
          identity = "untagged-strict";
          identityEvidence = "weak";
        }
        const realDur = Number(i.durationSec) || 0;
        const origDur = originalDurationSec(ctx.songInfo);
        let duration = "unknown";
        let durationEvidence = "none";
        let ratio = 0;
        let gapSec = 0;
        if (realDur > 0 && origDur > 0) {
          ratio = +(realDur / origDur).toFixed(4);
          gapSec = +(origDur - realDur).toFixed(1);
          const gapLimit = fragmentGapThresholdSec(origDur);
          if (ratio < cfg("verifyDurRatio", VERIFY_DUR_RATIO) && gapSec > gapLimit) {
            duration = "fragment";
            durationEvidence = "strong";
          } else if (ratio > cfg("verifyDurMaxRatio", VERIFY_DUR_MAX_RATIO) && realDur - origDur > cfg("verifyDurMaxGapSec", VERIFY_DUR_MAX_GAP_SEC)) {
            duration = "too-long";
            durationEvidence = "strong";
          } else {
            duration = "plausible";
            durationEvidence = "strong";
          }
        } else if (realDur > 0) {
          duration = realDur < cfg("verifyMinPlausibleSec", 45) ? "fragment-unbounded" : "plausible-unbounded";
          durationEvidence = "medium";
        }
        return {
          identity: { status: identity, evidence: identityEvidence, hasTagTitle: hasTitle, hasTagArtist: hasArtist },
          duration: { status: duration, evidence: durationEvidence, deliveredSec: realDur, originalSec: origDur, ratio, gapSec },
          identityStrict: ctx.identityStrict === true
        };
      }
      async function probeAudioDelivery(audioUrl, timeoutMs = 3e3, cancelToken = null) {
        if (!audioUrl || typeof audioUrl !== "string" || !HTTP_URL_REGEX.test(audioUrl)) {
          return { ok: false, code: ERROR_CODES.PARAM_ERROR, reason: "\u975E\u6CD5URL" };
        }
        try {
          const res = await httpRequest(audioUrl, {
            method: "GET",
            headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=0-${VERIFY_RANGE_BYTES}` },
            timeout: timeoutMs,
            follow_max: 5,
            binary: true,
            cancelToken
          });
          const status = res.statusCode;
          let totalBytes = 0;
          const cr = String(res.headers && res.headers["content-range"] || "");
          const m = cr.match(/\/\s*(\d+)/);
          if (m) totalBytes = parseInt(m[1], 10) || 0;
          if (!totalBytes) totalBytes = parseInt(String(res.headers && res.headers["content-length"] || "0"), 10) || 0;
          const body = res.body;
          const bytes = toBytes(body);
          const mediaErr = bytes ? null : mediaEnvelopeErrorCode(body);
          const totalBytesKnown = totalBytes;
          const fullBody = status === 200 && !String(res.headers && res.headers["content-range"] || "");
          if (bytes) {
            const info = sniffAudioBytes(bytes, res.headers, totalBytesKnown, fullBody);
            if (info && info.kind === "audio") {
              if (!info.durationSec && totalBytesKnown > bytes.length) {
                try {
                  if (info.format === "ogg" && info.oggSampleRate) {
                    const start = Math.max(0, totalBytesKnown - 32768);
                    const tailRes = await httpRequest(audioUrl, {
                      method: "GET",
                      headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=${start}-${totalBytesKnown - 1}` },
                      timeout: timeoutMs,
                      follow_max: 5,
                      binary: true,
                      cancelToken
                    });
                    const tailBytes = toBytes(tailRes.body);
                    const dur = tailBytes ? parseOggLastGranule(tailBytes, info.oggSampleRate, info.oggPreSkip, info.oggCodec) : 0;
                    if (dur > 0) {
                      info.durationSec = +dur.toFixed(1);
                      info.bitrateKbps = Math.round(totalBytesKnown * 8 / dur / 1e3);
                    }
                  } else if (info.format === "m4a") {
                    const start = Math.max(0, totalBytesKnown - 65536);
                    const tailRes = await httpRequest(audioUrl, {
                      method: "GET",
                      headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=${start}-${totalBytesKnown - 1}` },
                      timeout: timeoutMs,
                      follow_max: 5,
                      binary: true,
                      cancelToken
                    });
                    const tailBytes = toBytes(tailRes.body);
                    const dur = tailBytes ? parseMp4Duration(tailBytes) : null;
                    if (dur) {
                      info.durationSec = dur;
                      info.bitrateKbps = Math.round(totalBytesKnown * 8 / dur / 1e3);
                    }
                  } else if (info.format === "mp3" && bytes.length >= 10 && bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51) {
                    const tagSize = (bytes[6] & 127) << 21 | (bytes[7] & 127) << 14 | (bytes[8] & 127) << 7 | bytes[9] & 127;
                    const audioStart = 10 + tagSize;
                    if (audioStart > bytes.length) {
                      const postRes = await httpRequest(audioUrl, {
                        method: "GET",
                        headers: { "User-Agent": getMobileUserAgent(), "Range": `bytes=${audioStart}-${audioStart + VERIFY_RANGE_BYTES}` },
                        timeout: timeoutMs,
                        follow_max: 5,
                        binary: true,
                        cancelToken
                      });
                      const postBytes = toBytes(postRes.body);
                      const mp3 = postBytes ? parseMp3Info(postBytes) : null;
                      if (mp3) {
                        if (mp3.durationSec) {
                          info.durationSec = mp3.durationSec;
                          info.bitrateKbps = Math.round(totalBytesKnown * 8 / mp3.durationSec / 1e3);
                        } else if (mp3.bitrateKbps) {
                          info.durationSec = +(totalBytesKnown * 8 / (mp3.bitrateKbps * 1e3)).toFixed(1);
                          info.bitrateKbps = mp3.bitrateKbps;
                        }
                      }
                    }
                  }
                } catch (e) {
                }
              }
              return {
                ok: true,
                info,
                evidence: "strong",
                statusCode: status,
                contentType: String(res.headers && res.headers["content-type"] || ""),
                totalBytes
              };
            }
            const kind = info && info.kind || "unknown";
            if (kind === "empty") {
              return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: "\u4EA4\u4ED8\u5185\u5BB9\u4E3A\u7A7A(0~16 \u5B57\u8282\uFF0C\u4E0D\u53EF\u80FD\u53EF\u64AD)", evidence: "strong", info, statusCode: status, totalBytes };
            }
            if (kind === "playlist") {
              return { ok: false, code: ERROR_CODES.STREAM_PLAYLIST, reason: "\u4EA4\u4ED8\u5185\u5BB9\u662F\u6D41\u64AD\u653E\u5217\u8868", evidence: "strong", info, statusCode: status, totalBytes };
            }
            if (kind === "json" || kind === "html") {
              return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: `\u4EA4\u4ED8\u5185\u5BB9\u4E0D\u662F\u97F3\u9891(${kind})`, evidence: "strong", info, statusCode: status, totalBytes };
            }
            return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: "\u4EA4\u4ED8\u5185\u5BB9\u65E0\u6CD5\u8BC6\u522B\u4E3A\u97F3\u9891", evidence: "weak", info, statusCode: status, totalBytes };
          }
          if (mediaErr) {
            return { ok: false, code: mediaErr, reason: `\u6865\u5A92\u4F53\u4FE1\u5C01\u635F\u574F(${mediaErr})`, evidence: "strong", statusCode: status, totalBytes };
          }
          if (body !== void 0 && body !== null) {
            const bk = kindOf(body);
            if (bk === "playlist") {
              return { ok: false, code: ERROR_CODES.STREAM_PLAYLIST, reason: "\u4EA4\u4ED8\u5185\u5BB9\u662F\u6D41\u64AD\u653E\u5217\u8868", evidence: "strong", statusCode: status, totalBytes };
            }
            if (bk === "json" || bk === "html") {
              return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: `\u4EA4\u4ED8\u5185\u5BB9\u4E0D\u662F\u97F3\u9891(${bk})`, evidence: "strong", statusCode: status, totalBytes };
            }
            if (bk === "empty") {
              return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: "\u4EA4\u4ED8\u5185\u5BB9\u4E3A\u7A7A(\u7A7A\u4F53)", evidence: "strong", statusCode: status, totalBytes };
            }
          }
          const hv = headerEvidence(res.headers, totalBytes);
          if (hv.ok === null) {
            const byHead = await probeByHeaders(audioUrl, Math.min(1500, timeoutMs), cancelToken);
            if (byHead && byHead.ok !== null) {
              return Object.assign({}, byHead, { statusCode: byHead.statusCode || status, totalBytes: byHead.totalBytes || totalBytes });
            }
            return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: "\u65E0\u5B57\u8282\u4E14\u5934\u4FE1\u606F\u4E0D\u8DB3", evidence: "weak", statusCode: status };
          }
          return { ok: hv.ok, code: hv.code, reason: hv.reason, info: hv.info, evidence: hv.evidence, statusCode: status, totalBytes };
        } catch (e) {
          if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED || e.name === "AbortError")) throw e;
          const code = e && e.code ? e.code : ERROR_CODES.NETWORK_ERROR;
          if (code === ERROR_CODES.LINK_EXPIRED || code === ERROR_CODES.NOT_FOUND) {
            return { ok: false, code: ERROR_CODES.LINK_EXPIRED, reason: `\u9A8C\u771F\u5931\u8D25(${code})`, evidence: "strong" };
          }
          if (code === ERROR_CODES.RATE_LIMIT) {
            return { ok: false, code: ERROR_CODES.RATE_LIMIT, reason: "HTTP 429", evidence: "strong" };
          }
          if (code === ERROR_CODES.PARAM_ERROR || code === ERROR_CODES.CONFIG_ERROR) {
            return { ok: false, code, reason: `\u9A8C\u771F\u5931\u8D25(${code})`, evidence: "strong" };
          }
          return { ok: null, code, reason: `\u9A8C\u771F\u672A\u5B8C\u6210(${code})`, evidence: "weak" };
        }
      }
      async function probeByHeaders(audioUrl, timeoutMs = 1500, cancelToken = null) {
        const tryOnce = async (method, headers) => {
          const res = await httpRequest(audioUrl, {
            method,
            headers: __spreadValues({ "User-Agent": getMobileUserAgent() }, headers),
            timeout: timeoutMs,
            follow_max: 5,
            binary: true,
            cancelToken
          });
          const cr = String(res.headers && res.headers["content-range"] || "");
          const m = cr.match(/\/\s*(\d+)/);
          let totalBytes = m ? parseInt(m[1], 10) || 0 : res.statusCode === 206 ? 0 : parseInt(String(res.headers && res.headers["content-length"] || "0"), 10) || 0;
          const hv = headerEvidence(res.headers || {}, totalBytes);
          return { hv, statusCode: res.statusCode, totalBytes, contentType: String(res.headers && res.headers["content-type"] || "") };
        };
        try {
          const head = await tryOnce("HEAD", {});
          if (head.hv && head.hv.ok !== null) {
            return { ok: head.hv.ok, code: head.hv.code, reason: head.hv.reason, info: head.hv.info, evidence: head.hv.evidence, statusCode: head.statusCode, totalBytes: head.totalBytes, via: "HEAD" };
          }
        } catch (e) {
          if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED || e.name === "AbortError")) throw e;
        }
        try {
          const get = await tryOnce("GET", { Range: "bytes=0-0" });
          if (get.hv && get.hv.ok !== null) {
            return { ok: get.hv.ok, code: get.hv.code, reason: get.hv.reason, info: get.hv.info, evidence: get.hv.evidence, statusCode: get.statusCode, totalBytes: get.totalBytes, via: "GET-head" };
          }
          return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: "\u53EA\u53D6\u5934\u4E5F\u672A\u53D6\u5F97\u53EF\u7528\u8BC1\u636E", evidence: "weak", via: "GET-head" };
        } catch (e) {
          if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED || e.name === "AbortError")) throw e;
          return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: `\u53EA\u53D6\u5934\u5931\u8D25(${e && e.code || "NETWORK_ERROR"})`, evidence: "weak", via: "none" };
        }
      }
      function headerEvidence(headers, totalBytes) {
        const ct = String(headers && headers["content-type"] || "").toLowerCase();
        const info = { kind: "unknown", format: null, durationSec: null, bitrateKbps: null };
        if (/mpegurl|m3u8?/i.test(ct)) {
          return { ok: false, code: ERROR_CODES.STREAM_PLAYLIST, reason: `\u54CD\u5E94\u5934\u58F0\u660E\u6D41\u64AD\u653E\u5217\u8868(${ct.split(";")[0]})`, evidence: "strong", info: { kind: "playlist", format: "m3u8", durationSec: null } };
        }
        if (/json|html|text\/plain|xml/.test(ct)) {
          return { ok: false, code: ERROR_CODES.NOT_AUDIO, reason: `\u54CD\u5E94\u5934\u58F0\u660E\u975E\u97F3\u9891(${ct.split(";")[0]})`, evidence: "strong", info: { kind: "json", format: null, durationSec: null } };
        }
        if (/audio|octet|mpeg|mp3|flac|ogg|aac/.test(ct)) {
          info.kind = "audio";
          info.format = ct.includes("flac") ? "flac" : ct.includes("mpeg") || ct.includes("mp3") ? "mp3" : "audio";
          return { ok: true, info, evidence: "medium", reason: "\u4EC5\u5934\u4FE1\u606F\uFF08\u6865\u672A\u900F\u4F20\u5B57\u8282\uFF09" };
        }
        return { ok: null, code: ERROR_CODES.NETWORK_ERROR, reason: "\u54CD\u5E94\u5934\u4E0D\u8DB3\u4EE5\u5224\u5B9A", evidence: "weak", info };
      }
      module.exports = {
        VERIFY_MIN_ORIGINAL_SEC,
        fragmentGapThresholdSec,
        isFragmentInfo,
        VERIFY_DUR_GAP_SEC,
        VERIFY_DUR_RATIO,
        originalDurationSec,
        durationHintNameKey,
        durationHints,
        verifyDelivery,
        qualityConfidenceOf,
        qualityFromDelivery,
        canonicalQualityDescriptor,
        buildMatchEvidence,
        probeAudioDelivery,
        probeByHeaders,
        headerEvidence
      };
    }
  });


  var require_suyin_qq = __commonJS({
    "src/core/31-suyin-qq.js"(exports, module) {
      function getQQSongId(songInfo) {
        var _a, _b, _c, _d, _e, _f;
        const mid = ((_b = (_a = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _a.qq) == null ? void 0 : _b.mid) || ((_c = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _c.mid) || (songInfo == null ? void 0 : songInfo.songmid) || (typeof (songInfo == null ? void 0 : songInfo.id) === "string" && !/^\d+$/.test(songInfo.id) ? songInfo.id : null);
        if (mid) return { type: "mid", value: mid };
        const songid = ((_e = (_d = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _d.qq) == null ? void 0 : _e.songid) || ((_f = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _f.songid) || (typeof (songInfo == null ? void 0 : songInfo.id) === "number" ? songInfo.id : typeof (songInfo == null ? void 0 : songInfo.id) === "string" && /^\d+$/.test(songInfo.id) ? Number(songInfo.id) : null);
        if (songid) return { type: "songid", value: songid };
        return null;
      }
      module.exports = { getQQSongId };
    }
  });


  var require_runtime_state = __commonJS({
    "src/core/36-runtime-state.js"(exports, module) {
      var { cfg } = require_config();
      var { resolveDeadStreak, resolveDeadDeadline } = require_breaker_state();
      var MEMORY_MAP_MAX = 2e3;
      function boundedMapSet(map, key, value) {
        if (map.has(key)) map.delete(key);
        map.set(key, value);
        const max = Math.max(1, Number(cfg("memoryMapMax", MEMORY_MAP_MAX)) || MEMORY_MAP_MAX);
        if (map.size > max) {
          const oldest = map.keys().next().value;
          if (oldest !== void 0) map.delete(oldest);
        }
      }
      var probeState = {
        passCount: {},

        passStreak: {},
        failCount: {},

        deadCount: {},
        sleeping: {},
        sleepRound: {},
        sleepAt: {},


        lastTargets: {},

        lastProbeAt: {},
        running: false
      };
      var playDeadTrialAt = new Map();
      var resolveDeadTrialAt = new Map();
      function clearTrialKeys(map, sourceId) {
        map.delete(sourceId);
        for (const k of map.keys()) if (String(k).startsWith(sourceId + "|")) map.delete(k);
      }
      function clearPlayDeadTrials(sourceId) {
        clearTrialKeys(playDeadTrialAt, sourceId);
      }
      function clearResolveDeadTrials(sourceId) {
        clearTrialKeys(resolveDeadTrialAt, sourceId);
      }
      function clearResolveDead(sourceId) {
        resolveDeadStreak.delete(sourceId);
        resolveDeadDeadline.delete(sourceId);
        clearResolveDeadTrials(sourceId);
      }
      var fragmentUrlMap = new Map();
      var fragmentSourceMap = new Map();
      var FRAGMENT_SOURCE_TTL_MS = 3e5;
      var coldStartWarmAt = new Map();
      var previewCooldownMap = new Map();
      var deliveryQualityMap = new Map();
      var deliveryConfidenceMap = new Map();
      var deliveryMetaMap = new Map();
      var fragmentHandlerSongsMap = new Map();
      var inflightCount = new Map();
      var reqTimestamps = new Map();
      var lastUsedAt = new Map();
      var SOURCE_MAX_CONCURRENCY = 2;
      var RATE_WINDOW_MS = 3e3;
      var RATE_WINDOW_MAX = 5;
      module.exports = {
        MEMORY_MAP_MAX,
        boundedMapSet,
        probeState,
        playDeadTrialAt,
        resolveDeadTrialAt,
        clearTrialKeys,
        clearPlayDeadTrials,
        clearResolveDeadTrials,
        clearResolveDead,
        fragmentUrlMap,
        fragmentSourceMap,
        FRAGMENT_SOURCE_TTL_MS,
        coldStartWarmAt,
        previewCooldownMap,
        deliveryQualityMap,
        deliveryConfidenceMap,
        deliveryMetaMap,
        fragmentHandlerSongsMap,
        inflightCount,
        reqTimestamps,
        lastUsedAt,
        SOURCE_MAX_CONCURRENCY,
        RATE_WINDOW_MS,
        RATE_WINDOW_MAX
      };
    }
  });


  var require_chain_misc = __commonJS({
    "src/core/16-chain-misc.js"(exports, module) {
      var { ERROR_CODES } = require_error_codes();
      var { httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, upgradeToHttps } = require_net();
      var { QUALITY_PRIORITY, getHashOrMid } = require_match();
      var { cfg } = require_config();
      var { getQQSongId } = require_suyin_qq();
      var { deliveryConfidenceMap, deliveryMetaMap } = require_runtime_state();
      var HEALTH_CHECK_INTERVAL_MS = 10 * 60 * 1e3;
      function nextHealthCheckDelay(intervalMs, rand) {
        var _a;
        const iv = Math.max(1e3, Number(intervalMs) || HEALTH_CHECK_INTERVAL_MS);
        const ratio = Math.max(0, Math.min(0.5, Number((_a = cfg("healthCheckJitterRatio", 0.1)) != null ? _a : 0.1)));
        const r = typeof rand === "function" ? rand() : Math.random();
        return Math.max(1e3, Math.round(iv * (1 - ratio + 2 * ratio * r)));
      }
      var QUALITY_FIRST = true;
      function buildQualityChain(requested) {
        const req = String(requested || "flac").toLowerCase();
        if (QUALITY_FIRST) {
          const chain2 = [req];
          const idx = QUALITY_PRIORITY.indexOf(req);
          if (idx >= 0) {
            const rest = QUALITY_PRIORITY.slice(idx + 1);
            for (const q of rest) chain2.push(q);
          } else {
            chain2.push("128k");
          }
          return chain2.filter((q, i) => chain2.indexOf(q) === i);
        }
        const req2 = String(requested || "128k").toLowerCase();
        const idx2 = QUALITY_PRIORITY.indexOf(req2);
        const start = idx2 >= 0 ? idx2 : QUALITY_PRIORITY.length - 1;
        const chain = [];
        for (let i = start; i < QUALITY_PRIORITY.length; i++) {
          chain.push(QUALITY_PRIORITY[i]);
        }
        if (!chain.includes(req2)) chain.unshift(req2);
        return chain;
      }
      function deliveryMetaKey(handlerId, platform, songInfo, quality) {
        return `${handlerId}|${platform}|${getHashOrMid(songInfo)}|${String(quality || "").toLowerCase()}`;
      }
      function getDeliveryConfidence(handlerId, platform, songInfo, quality) {
        const key = deliveryMetaKey(handlerId, platform, songInfo, quality);
        return deliveryConfidenceMap.get(key) || "";
      }
      function setDeliveryMeta(handlerId, platform, songInfo, quality, meta) {
        const key = deliveryMetaKey(handlerId, platform, songInfo, quality);
        const prev = deliveryMetaMap.get(key) || {};
        deliveryMetaMap.set(key, Object.assign({}, prev, meta || {}));
        const max = Math.max(1, Number(cfg("memoryMapMax", 2e3)) || 2e3);
        if (deliveryMetaMap.size > max) {
          const oldest = deliveryMetaMap.keys().next().value;
          if (oldest !== void 0) deliveryMetaMap.delete(oldest);
        }
      }
      function getDeliveryMeta(handlerId, platform, songInfo, quality) {
        return deliveryMetaMap.get(deliveryMetaKey(handlerId, platform, songInfo, quality)) || null;
      }
      var TEMPLATE_VIP_LEVEL = { "128k": "standard", "320k": "higher", flac: "lossless", flac24bit: "lossless", hires: "lossless", "24bit": "lossless" };
      function createTemplateVipSource(templateUrl, rejectRe, sourceName) {
        return async function templateVipGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
          if (platform !== "kw") throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${sourceName}\u4ECA\u65E5\u4EC5kw\u6062\u590D(\u5176\u4F59\u5E73\u53F0\u4ECD403/401/404)`);
          const id = getPlatformSongId(platform, songInfo);
          if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${sourceName}\u7F3A\u5C11kw rid`);
          const q = String(quality || "128k").toLowerCase();
          const level = TEMPLATE_VIP_LEVEL[q] || "standard";
          const target = templateUrl.replace("{id}", encodeURIComponent(String(id))).replace("{level}", encodeURIComponent(level));
          const res = await httpRequestWithRetry(target, {
            method: "GET",
            headers: { "User-Agent": getMobileUserAgent(), "Range": "bytes=0-1023" },
            timeout: TIMEOUT_CONFIG.parse,
            follow_max: 5,
            cancelToken
          });
          const finalUrl = res.url || target;
          if (!HTTP_URL_REGEX.test(finalUrl) || rejectRe.test(finalUrl)) {
            throw new Error(`${ERROR_CODES.NOT_FOUND}: ${sourceName}\u672A\u8DDF\u968F\u5230\u97F3\u9891\u76F4\u94FE`);
          }
          return upgradeToHttps(finalUrl);
        };
      }
      function getPlatformSongId(platform, songInfo) {
        if (platform === "kg") return (songInfo == null ? void 0 : songInfo.hash) || (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id) || (songInfo == null ? void 0 : songInfo.rid) || (songInfo == null ? void 0 : songInfo.mid) || null;
        if (platform === "tx") {
          const qqId = getQQSongId(songInfo);
          if (qqId == null ? void 0 : qqId.value) return qqId.value;
        }
        return (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id) || (songInfo == null ? void 0 : songInfo.songId) || (songInfo == null ? void 0 : songInfo.rid) || (songInfo == null ? void 0 : songInfo.hash) || null;
      }
      module.exports = {
        HEALTH_CHECK_INTERVAL_MS,
        nextHealthCheckDelay,
        QUALITY_FIRST,
        buildQualityChain,
        deliveryConfidenceMap,
        deliveryMetaMap,
        getDeliveryConfidence,
        deliveryMetaKey,
        setDeliveryMeta,
        getDeliveryMeta,
        TEMPLATE_VIP_LEVEL,
        createTemplateVipSource,
        getPlatformSongId
      };
    }
  });


  var require_suyinKuwo = __commonJS({
    "src/providers/suyinKuwo.js"(exports, module) {
      module.exports = {
        "id": "suyinKuwo",
        "name": "\u6EAF\u97F3\u9177\u6211",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kw",
          "wy",
          "tx",
          "mg",
          "kg"
        ],
        "chain": {
          "kw": 1,
          "wy": 6,
          "tx": 1,
          "mg": 2,
          "kg": 3
        },
        "upstreamGroup": "oiapi-kuwo",
        "auth": "none",
        "maxQuality": "flac",
        "qualitys": [
          "128k",
          "320k",
          "flac"
        ],
        "anchors": [],
        "batch": 1,
        "verified": true,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": true,
        "reviewAt": "2026-12-20",
        "reviewEveryDays": 90,
        "note": "\u4E94\u5E73\u53F0\u515C\u5E95\uFF1Bv9.8\uFF082026-12-17\uFF09\uFF1A\u6309 data.types \u52A8\u6001\u9009 1-based br\uFF08128k/320k/flac\uFF09\uFF0C\u65F6\u957F\u56DE\u586B data.time\uFF1B\u65E7\u56FA\u5B9A\u6620\u5C04 128k=9 \u5DF2\u4FEE\uFF1Bv9.15.0 \u8D77\u65E0\u6807\u7B7E\u7247\u6BB5\u515C\u5E95\u62D2\u7EDD\uFF08\u641C\u7D22\u6E90\u9ED8\u8BA4 identityStrict\uFF09",
        "probe": {
          "tier": "core",
          "probes": [
            {
              "quality": "flac",
              "useHandler": true,
              "songName": "__PROBE_SONG__"
            },
            {
              "quality": "320k",
              "useHandler": true,
              "songName": "__PROBE_SONG__"
            },
            {
              "quality": "128k",
              "useHandler": true,
              "songName": "__PROBE_SONG__"
            }
          ]
        },
        "endpoints": [
          "https://oiapi.net/api/Kuwo"
        ],
        "faultDomain": "oiapi",
        "deliveryPlatform": "kw",
        "order": 1,
        "handler": "suyinKuwoGetUrl"
      };
    }
  });


  var require_wyOuter = __commonJS({
    "src/providers/wyOuter.js"(exports, module) {
      module.exports = {
        "id": "wyOuter",
        "name": "\u7F51\u6613\u4E91\u5B98\u65B9",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "wy"
        ],
        "chain": {
          "wy": 4
        },
        "upstreamGroup": "wy-official",
        "auth": "none",
        "maxQuality": "128k",
        "qualitys": [
          "128k"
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
        "reviewAt": "2026-12-25",
        "reviewEveryDays": 90,
        "note": "\u5B98\u65B9 outer \u76F4\u8FDE\uFF0C\u9ED8\u8BA4\u53EA\u505A 128k\uFF1Bv10.12.0\uFF082026-12-25 \u5B9E\u6D4B\uFF09\uFF1A\u514D\u8D39\u66F2\u6574\u66F2\u53EF\u64AD\uFF08\u300A\u6D77\u9614\u5929\u7A7A (Live)\u300Bid=28875146 fee=8\uFF0C369s / 5,911,658B / 128kbps\uFF09\uFF0CVIP \u66F2\u5982\u300A\u6D77\u9614\u5929\u7A7A\u300Bid=347230 \u53EA\u56DE 45.0s / 721,023B \u8BD5\u542C\u7247\u6BB5\uFF0C\u7531\u4EA4\u4ED8\u524D\u9A8C\u771F\u62E6\u622A\uFF1B\u63A2\u9488\u56FA\u5B9A\u6539\u7528\u514D\u8D39\u6574\u66F2\u6837\u4F8B\uFF0C\u907F\u514D\u628A VIP \u8BD5\u542C\u8BEF\u5224\u6210\u6E90\u6545\u969C",
        "probe": {
          "tier": "core",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "wy",
          "handlerSong": {
            "id": "28875146",
            "songmid": "28875146",
            "name": "\u6D77\u9614\u5929\u7A7A (Live)",
            "singer": "Beyond",
            "duration": 369400
          }
        },
        "endpoints": [
          "https://music.163.com/song/media/outer/url?id={id}.mp3"
        ],
        "faultDomain": "163-outer",
        "order": 2,
        "handler": "wyOuterGetUrl"
      };
    }
  });


  var require_kuwoOfficial = __commonJS({
    "src/providers/kuwoOfficial.js"(exports, module) {
      module.exports = {
        "id": "kuwoOfficial",
        "name": "\u9177\u6211\u5B98\u65B9\u76F4\u8FDE",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kw"
        ],
        "chain": {
          "kw": 5
        },
        "upstreamGroup": "kuwo-official",
        "auth": "none",
        "maxQuality": "128k",
        "qualitys": [
          "128k"
        ],
        "anchors": [],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": true,
        "reviewAt": "2026-12-22",
        "reviewEveryDays": 90,
        "note": "v9.15.0 \u8D77\u641C\u7D22\u5339\u914D\u6E90\u542F\u7528 identityStrict\uFF08\u65E0\u6807\u7B7E\u7247\u6BB5\u515C\u5E95\u62D2\u7EDD\uFF09",
        "probe": {
          "tier": "secondary",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "kw",
          "handlerSong": {
            "name": "\u6674\u5929",
            "singer": "\u5468\u6770\u4F26",
            "duration": 271e3
          }
        },
        "endpoints": [
          "https://search.kuwo.cn/r.s",
          "https://antiserver.kuwo.cn/anti.s",
          "https://nmobi.kuwo.cn/mobi.s"
        ],
        "faultDomain": "kuwo-official",
        "order": 3,
        "handler": "kuwoOfficialGetUrl"
      };
    }
  });


  var require_xinghaiBackend = __commonJS({
    "src/providers/xinghaiBackend.js"(exports, module) {
      module.exports = {
        "id": "xinghaiBackend",
        "name": "\u661F\u6D77\u540E\u7AEF",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kw",
          "wy",
          "kg"
        ],
        "chain": {
          "kw": 2,
          "wy": 7,
          "kg": 5
        },
        "upstreamGroup": "xinghai-backend",
        "auth": "none",
        "maxQuality": "flac24bit",
        "qualitys": [
          "128k",
          "320k",
          "flac",
          "flac24bit"
        ],
        "anchors": [
          "hash",
          "songmid",
          "id"
        ],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": {
          "kw": "flac"
        },
        "identityStrict": true,
        "reviewAt": "2026-12-22",
        "reviewEveryDays": 60,
        "note": "2026-12-20 \u5B9E\u6D4B\uFF1Akw \u4E0A\u9650 flac\uFF1Bwy \u6863\u4F4D master \u8FD4 192kHz/24bit\uFF08flac24bit \u6620\u5C04 master\uFF09\uFF1Bkg \u6863\u4F4D hires \u8FD4 44.1kHz/24bit\uFF08flac24bit \u6620\u5C04 hires\uFF0CmainHash \u4F20\u53C2\uFF09\uFF1Btx 403 \u4E0D\u63A5\uFF1B\u9AD8\u5E76\u53D1\u89E6\u53D1 429 \u5F52\u4E00 RATE_LIMIT",
        "probe": {
          "tier": "core",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "kw",
          "handlerSong": {
            "name": "\u6674\u5929",
            "singer": "\u5468\u6770\u4F26",
            "songmid": "228908",
            "id": "228908",
            "duration": 271e3
          }
        },
        "qualityMap": {
          "xinghaiBackend": {
            "kw": {
              "128k": "128k",
              "320k": "320k",
              "flac": "flac",
              "flac24bit": "flac"
            },
            "wy": {
              "128k": "128k",
              "320k": "320k",
              "flac": "flac",
              "flac24bit": "master"
            },
            "kg": {
              "128k": "128k",
              "320k": "320k",
              "flac": "flac",
              "flac24bit": "hires"
            }
          }
        },
        "endpoints": [
          "https://yy.kxwa.top/lx/api/"
        ],
        "faultDomain": "kxwa",
        "order": 5,
        "handler": "xinghaiBackendGetUrl"
      };
    }
  });


  var require_helloworldKw = __commonJS({
    "src/providers/helloworldKw.js"(exports, module) {
      module.exports = {
        "id": "helloworldKw",
        "name": "helloworld(kw)",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kw"
        ],
        "chain": {
          "kw": 4
        },
        "upstreamGroup": "kuwo-convert",
        "auth": "none",
        "maxQuality": "flac",
        "qualitys": [
          "128k",
          "320k",
          "flac"
        ],
        "anchors": [
          "rid",
          "songmid",
          "id"
        ],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": false,
        "reviewAt": "2026-12-25",
        "reviewEveryDays": 60,
        "note": "kw 128k/320k/flac\uFF1Bnmobi.kuwo.cn \u4E3B\u901A\u9053\uFF08\u65E7 APK \u53C2\u6570\uFF09+ nmsublist.kuwo.cn \u5B98\u65B9\u7B2C\u4E8C\u4E3B\u673A\u5907\u63F4\uFF08v10.13.0\uFF0C\u65B0\u7248 APK \u53C2\u6570\uFF0C\u89C4\u683C\u4E00\u81F4\uFF09\uFF1Bhaitangw resolve-url \u5907\u7528 2026-12-23 \u5B9E\u6D4B\u5DF2\u505C\u670D\uFF08APP_UPGRADE_REQUIRED\uFF09\u5DF2\u79FB\u9664",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "kw",
          "handlerSong": {
            "rid": "228908",
            "name": "\u6674\u5929",
            "duration": 0
          }
        },
        "qualityMap": {
          "helloworldKwBr": {
            "128k": "128kmp3",
            "320k": "320kmp3",
            "flac": "2000kflac",
            "flac24bit": "4000kflac"
          }
        },
        "deliveryPolicy": {
          "lossyUrlGuard": true
        },
        "endpoints": [
          "https://nmobi.kuwo.cn/mobi.s",
          "https://nmsublist.kuwo.cn/mobi.s"
        ],
        "faultDomain": "helloworld",
        "order": 6,
        "handler": "helloworldKwGetUrl"
      };
    }
  });


  var require_changqingVip = __commonJS({
    "src/providers/changqingVip.js"(exports, module) {
      module.exports = {
        "id": "changqingVip",
        "name": "\u957F\u9752\u6D77\u68E0",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kw",
          "kg"
        ],
        "chain": {
          "kw": 6,
          "kg": 6
        },
        "upstreamGroup": "changqing-haitang",
        "auth": "none",
        "maxQuality": "flac",
        "qualitys": [
          "128k",
          "320k",
          "flac"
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
        "maxQualityByPlatform": null,
        "identityStrict": false,
        "reviewAt": "2026-12-31",
        "reviewEveryDays": 30,
        "note": "v10.17.0\uFF1Akw \u8D70 /music/kw.php\uFF08standard/higher/lossless\uFF0C\u4E0A\u9650 flac\uFF09\uFF1B\u65B0\u589E kg \u5907\u63F4 /music/kg_song_kw.php?type=json&id={hash}&level=standard|exhigh|lossless \u4E3B\u5907\u53CC\u4E3B\u673A\uFF08musicapi.haitangw.net / music.haitangw.cc\uFF09\uFF0C\u5B9E\u6D4B 128k/320k/flac \u5747\u53EF\u51FA\u94FE\uFF08flac \u771F FLAC 206\uFF09\uFF1B\u6821\u9A8C\u56DE\u663E hash/\u6B4C\u540D/\u6B4C\u624B\uFF0C\u4E0D\u4EA4\u4ED8\u6362\u6E90\u9519\u6B4C\uFF1Bwy \u4E0A\u6E38 404 \u5DF2\u4E0B\u7EBF",
        "probe": {
          "tier": "secondary",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "kw",
          "handlerSong": {
            "rid": "228908",
            "songmid": "228908",
            "id": "228908",
            "name": "\u6674\u5929",
            "singer": "\u5468\u6770\u4F26",
            "duration": 271e3
          }
        },
        "qualityMap": {
          "changqingKgLevel": {
            "128k": "standard",
            "320k": "exhigh",
            "flac": "lossless"
          }
        },
        "deliveryPolicy": {
          "lossyUrlGuard": true
        },
        "endpoints": [
          "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}",
          "https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}",
          "https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level={level}"
        ],
        "faultDomain": "haitangw",
        "order": 7,
        "handler": "changqingGetUrl"
      };
    }
  });


  var require_qingliangTx = __commonJS({
    "src/providers/qingliangTx.js"(exports, module) {
      module.exports = {
        "id": "qingliangTx",
        "name": "\u6674\u4EAE(tx)",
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
        "note": "2026-11-15 \u5B9E\u6D4B 5/5 \u5168\u66F2 320k\u30022026-12-17 \u590D\u6838\uFF1A\u4E3B\u57DF music.lzmhhh.com \u8FD4\u56DE 401 NEED_PASS\uFF0C\u5907\u7528 xunhuisi.store 200 code:200 \u53EF\u89E3\u6790\uFF1Bv9.8 \u4FEE\u4E3B\u7EBF\u8DEF 200 \u65E0\u6709\u6548\u76F4\u94FE\u65F6\u4E0D\u5207\u5907\u7528\u7684\u7F3A\u9677",
        "probe": {
          "tier": "secondary",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "tx",
          "handlerSong": {
            "songmid": "0039MnYb0qxYhV",
            "name": "\u6674\u5929",
            "singer": "\u5468\u6770\u4F26",
            "duration": 269e3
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
    }
  });


  var require_luoyueTx = __commonJS({
    "src/providers/luoyueTx.js"(exports, module) {
      module.exports = {
        "id": "luoyueTx",
        "name": "\u843D\u6708(tx)",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "tx"
        ],
        "chain": {
          "tx": 3
        },
        "upstreamGroup": "vkeys-luoyue",
        "auth": "none",
        "maxQuality": "flac24bit",
        "qualitys": [
          "128k",
          "320k",
          "flac",
          "flac24bit"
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
        "reviewAt": "2026-12-22",
        "reviewEveryDays": 60,
        "note": "R79\uFF082026-11-23 \u5B9E\u6D4B\uFF09\uFF1A`api.vkeys.cn` \u843D\u6708\u7EBF\u8DEF\uFF0C128k 4.31MB / 320k 10.79MB / flac 55.39MB\uFF08\u771F `fLaC`\uFF09\uFF0C\u4E09\u6863\u5747\u4E3A QQ \u5B98\u65B9 CDN `ws.stream.qqmusic.qq.com`\uFF08M500/M800/F000 \u524D\u7F00\uFF09\u3002v10.1\uFF082026-12-22 \u5B9E\u6D4B\uFF09\uFF1Aflac24bit \u6620\u5C04 quality=14\uFF0C192kHz/24bit FLAC\uFF08\u300A\u6674\u5929\u300B~187MB\uFF0C\u9996\u90E8 AI00001...\uFF09\uFF0Cflac \u4ECD\u7528 quality=10\uFF0844.1kHz/24bit 55.4MB\uFF09\uFF1Bquality=13 \u5B9E\u6D4B\u4EC5 44.1kHz/16bit \u4E0D\u63A5\u3002\u53EA\u63A5 v3 `song/link`\u2014\u2014\u540C\u7AD9 `/v2/music/tencent/geturl` \u53EA\u7ED9 960KB \u8BD5\u542C\u7247\u6BB5\u3002",
        "probe": {
          "tier": "secondary",
          "probes": [
            {
              "quality": "flac24bit",
              "useHandler": true,
              "handlerPlatform": "tx",
              "handlerSong": {
                "songmid": "0039MnYb0qxYhV",
                "name": "\u6674\u5929",
                "singer": "\u5468\u6770\u4F26",
                "duration": 269e3
              }
            },
            {
              "quality": "flac",
              "useHandler": true,
              "handlerPlatform": "tx",
              "handlerSong": {
                "songmid": "0039MnYb0qxYhV",
                "name": "\u6674\u5929",
                "singer": "\u5468\u6770\u4F26",
                "duration": 269e3
              }
            },
            {
              "quality": "320k",
              "useHandler": true,
              "handlerPlatform": "tx",
              "handlerSong": {
                "songmid": "0039MnYb0qxYhV",
                "name": "\u6674\u5929",
                "singer": "\u5468\u6770\u4F26",
                "duration": 269e3
              }
            },
            {
              "quality": "128k",
              "useHandler": true,
              "handlerPlatform": "tx",
              "handlerSong": {
                "songmid": "0039MnYb0qxYhV",
                "name": "\u6674\u5929",
                "singer": "\u5468\u6770\u4F26",
                "duration": 269e3
              }
            }
          ]
        },
        "qualityMap": {
          "luoyueTx": {
            "128k": "6",
            "320k": "8",
            "flac": "10",
            "flac24bit": "14"
          }
        },
        "endpoints": [
          "https://api.vkeys.cn/music/tencent/song/link"
        ],
        "faultDomain": "vkeys",
        "order": 11,
        "handler": "luoyueTxGetUrl"
      };
    }
  });


  var require_audius = __commonJS({
    "src/providers/audius.js"(exports, module) {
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
        "note": "R80\uFF082026-11-23 \u5B9E\u6D4B\uFF09\uFF1A\u56FD\u5916\u5F00\u6E90\u66F2\u5E93\uFF0C\u514D key\u3002`/v1/tracks/{id}` 200 + `is_streamable` \u5224\u5B9A\uFF08false \u7684\u66F2 /stream \u5B9E\u6D4B 404\uFF09\uFF1B`/stream` 302 \u2192 `creatornode.audius.co`\uFF0C\u8DDF\u968F\u5F97 `206 audio/mpeg` 8.49MB `ID3v2.4`\u30022026-12-17 \u590D\u6838 /tracks/{id} \u4E0E /stream \u6B63\u5E38\u3002\u4E2D\u6587\u6B4C\u80FD\u641C\u5230\u4F46\u591A\u4E3A\u7FFB\u5531/\u4E0D\u53EF\u6D41\u5F0F\uFF1Bau \u4E3A\u72EC\u7ACB\u5E73\u53F0\u7EF4\u5EA6\uFF0C\u4E0D\u53C2\u4E0E tx/wy/kw \u8DE8\u5E73\u53F0\u515C\u5E95",
        "probe": {
          "tier": "secondary",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "au",
          "handlerSong": {
            "songmid": "QJpGKw",
            "name": "HELLO",
            "singer": "YAN MI",
            "duration": 192e3
          }
        },
        "endpoints": [
          "https://api.audius.co/v1"
        ],
        "faultDomain": "audius",
        "order": 12,
        "handler": "audiusGetUrl"
      };
    }
  });


  var require_nianxinMcp = __commonJS({
    "src/providers/nianxinMcp.js"(exports, module) {
      module.exports = {
        "id": "nianxinMcp",
        "name": "\u5FF5\u5FC3MCP",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "wy",
          "kw"
        ],
        "chain": {
          "wy": 2,
          "kw": 7
        },
        "upstreamGroup": "nianxin-mcp",
        "auth": "none",
        "maxQuality": "flac24bit",
        "qualitys": [
          "128k",
          "320k",
          "flac",
          "flac24bit"
        ],
        "anchors": [
          "hash",
          "songmid",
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
        "reviewAt": "2026-12-25",
        "reviewEveryDays": 30,
        "note": "v10.12.0\uFF082026-12-25 \u590D\u6838\uFF09\uFF1A\u4FDD\u7559 wy/kw \u53CC\u5E73\u53F0\u2014\u2014wy \u8D70 mcp.nianxinxz.com/share/ceshi/wy.php\uFF0C128k/320k/flac/flac24bit \u56DB\u6863\u5B9E\u6D4B\u6574\u66F2\uFF085.2MB/13.0MB/32.5MB/112.3MB\uFF09\uFF1Bkw \u8D70 legacy music.nxinxz.com/kw.php\uFF08128k/flac \u6574\u66F2\uFF0C320k \u5076\u53D1 76,766B/12s \u8BD5\u542C\u7531\u4EA4\u4ED8\u524D\u9A8C\u771F\u62E6\u622A\uFF1B\u4E0A\u9650 flac\uFF0C\u4E0D\u63A5 flac24bit\uFF09\uFF1Btx/kg \u56E0 128k \u901A\u9053\u5931\u6548\uFF08tx 404\u3001kg 302 Location:None \u540E 404\uFF09\u4E14 320k/flac \u5DF2\u6709 qingliangTx/luoyueTx/kugouOfficial/xinghaiBackend \u8986\u76D6\uFF0C\u4ECE platforms/chain \u6536\u53E3\u79FB\u9664\uFF1Bmg.php \u7A7A body \u4E0D\u63A5\u5165",
        "probe": {
          "tier": "core",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "wy",
          "handlerSong": {
            "songmid": "347230",
            "id": "347230",
            "name": "\u6D77\u9614\u5929\u7A7A",
            "singer": "Beyond",
            "duration": 326e3
          }
        },
        "qualityMap": {
          "nianxinMcpLevels": {
            "128k": "standard",
            "320k": "exhigh",
            "flac": "lossless",
            "flac24bit": "jymaster"
          }
        },
        "endpoints": [
          "https://mcp.nianxinxz.com/share/ceshi/",
          "https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3"
        ],
        "faultDomain": "nianxin",
        "order": 14,
        "handler": "nianxinMcpGetUrl"
      };
    }
  });


  var require_miguOfficial = __commonJS({
    "src/providers/miguOfficial.js"(exports, module) {
      module.exports = {
        "id": "miguOfficial",
        "name": "\u54AA\u5495\u5B98\u65B9",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "mg"
        ],
        "chain": {
          "mg": 1
        },
        "upstreamGroup": "migu-official",
        "auth": "none",
        "maxQuality": "flac24bit",
        "qualitys": [
          "128k",
          "320k",
          "flac",
          "flac24bit"
        ],
        "anchors": [
          "songmid",
          "copyrightId",
          "id"
        ],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": false,
        "reviewAt": "2026-12-31",
        "reviewEveryDays": 30,
        "note": "v10.17.0\uFF08\u6770\u7FD4 v2.5.0 \u5438\u6536\uFF09\uFF1APC listen v1.0\uFF08Channel 014X031\uFF09\u53D6 PQ \u540E\u8DEF\u5F84\u66FF\u6362 HQ/SQ/ZQ24\uFF1BPC \u8FD4\u56DE code=000000 \u4F46\u65E0 url \u7684\u514D\u8D39\u66F2\uFF08\u6674\u5929/\u5B64\u52C7\u8005/\u591C\u66F2\u7B49\uFF09\u7531 H5 listen-url v2.4 \u52A0\u5BC6\u4E8C\u8FDB\u5236\u89E3\u5BC6\u515C\u5E95\uFF0C\u4EC5 128k\uFF08H5 \u5B9E\u6D4B\u53EA\u56DE PQ/128k\uFF0C\u8DEF\u5F84\u6539\u5199 404\uFF0C\u9AD8\u97F3\u8D28\u5148\u8D70 PC+\u964D\u7EA7\u94FE\uFF09\uFF1BVIP \u53D7\u9650\u66F2\u4ECD\u65E0 url\uFF1B\u641C\u7D22\u7528 content/search_all.do \u8865 copyrightId",
        "probe": {
          "tier": "core",
          "quality": "128k",
          "useHandler": true,
          "handlerPlatform": "mg",
          "handlerSong": {
            "songmid": "600914000002098075",
            "copyrightId": "6005751RNVE",
            "id": "600914000002098075",
            "name": "\u6D77\u9614\u5929\u7A7A",
            "singer": "Beyond",
            "duration": 325e3
          }
        },
        "endpoints": [
          "https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do",
          "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0",
          "https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4"
        ],
        "faultDomain": "migu-official",
        "order": 15,
        "handler": "miguOfficialGetUrl"
      };
    }
  });


  var require_qishuiFallback = __commonJS({
    "src/providers/qishuiFallback.js"(exports, module) {
      module.exports = {
        "id": "qishuiFallback",
        "name": "\u6C7D\u6C34\u515C\u5E95",
        "lifecycle": "active",
        "defaultEnabled": false,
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
          "kg": 4
        },
        "upstreamGroup": "xinghai-qs",
        "auth": "none",
        "maxQuality": "flac",
        "qualitys": [
          "128k",
          "320k",
          "flac"
        ],
        "anchors": [],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": true,
        "reviewAt": "2026-12-25",
        "reviewEveryDays": 30,
        "note": "v9.9\uFF082026-12-18 \u5B9E\u6D4B\uFF09\uFF1A\u661F\u6D77\u540E\u7AEF qs.php \u641C\u7D22 + /lx/api/?source=qs \u53D6\u94FE\uFF08X-Token/X-Client\uFF09\uFF0C\u6309\u6B4C\u540D+\u6B4C\u624B\u5339\u914D\uFF0C128k/320k \u4E3A AAC\uFF08higher/highest\uFF09\uFF1Bv10.1\uFF082026-12-22 \u5B9E\u6D4B\uFF09\uFF1Aflac \u6863\u8D70\u6C7D\u6C34\u539F\u59CB WAV \u5206\u652F\u2014\u2014track_v2 \u53D6 vid \u2192 api-vehicle.volcengine.com codec_type=6 \u53D6 quality=original/vtype=wav \u7684 data.video_list main_url\uFF08\u300A\u6210\u90FD\u300B44.1kHz/16bit / 328.363s / 57,924,324B\uFF0CRange 206 RIFF/WAVE\uFF09\uFF0C\u4E0D\u63A5 track_v2 \u7684 60s \u8BD5\u542C\u3001\u4E0D\u63A5 flac24bit\uFF1B\u4E94\u5E73\u53F0\u94FE\u5C3E\u515C\u5E95\uFF0C\u4E0D\u6539 App \u5E73\u53F0\u679A\u4E3E\uFF1Bflac \u5931\u8D25\u4E0D\u62FF 320k AAC \u5192\u5145\u3002v10.6.0\uFF082026-12-23 \u5B9E\u6D4B\uFF09\uFF1A\u4E0A\u6E38\u641C\u7D22 5-7s/\u6B21\uFF08\u63A5\u8FD1\u6216\u8D85\u8FC7\u5355\u6E90 6s \u9884\u7B97\uFF09\uFF0C\u56FA\u5B9A\u6837\u4F8B\u300A\u6674\u5929\u300B\u4EC5\u8FD4\u56DE\u7FFB\u5531\u65E0\u539F\u66F2\uFF0C\u8FDE\u7EED 4 \u5929 5 \u5E73\u53F0\u672A\u547D\u4E2D\uFF1B\u6539\u4E3A defaultEnabled=false\uFF08\u80FD\u529B\u4FDD\u7559\uFF0C\u624B\u52A8\u5F00\u542F\u4ECD\u53EF\u5728\u641C\u7D22\u547D\u4E2D\u4E14\u4E0A\u6E38\u8DB3\u591F\u5FEB\u65F6\u4F7F\u7528\uFF09\u3002v10.13.0\uFF082026-12-25 \u5B9E\u6D4B\uFF09\uFF1A\u641C\u7D22\u547D\u4E2D\u540E\u4F18\u5148\u8D70 molan \u7F51\u5173\uFF08HTTP \u5165\u53E3 key=molan\uFF0CQ08/Q06/Q02 \u4E09\u6863 actual_quality \u4E25\u683C\u6821\u9A8C higher/highest/lossless\uFF0CCDN \u4E3A HTTPS douyinstatic\uFF09\uFF0C\u5931\u8D25\u518D\u56DE\u843D\u539F qs.php \u53D6\u94FE / \u5B98\u65B9 track_v2+vehicle \u539F\u59CB WAV\uFF1Bmolan \u4EC5\u66FF\u4EE3\u53D6\u94FE\u6B65\u9AA4\uFF0C\u641C\u7D22\u4ECD\u8D70 qs.php\uFF1B\u4ECD defaultEnabled=false\u3002",
        "probe": {
          "tier": "secondary",
          "probes": [
            {
              "quality": "flac",
              "useHandler": true,
              "handlerPlatform": "kw",
              "handlerSong": {
                "id": "7058504108760401921",
                "songmid": "7058504108760401921",
                "name": "\u6210\u90FD",
                "singer": "\u8D75\u96F7",
                "duration": 328e3
              }
            },
            {
              "quality": "128k",
              "useHandler": true,
              "handlerPlatform": "kw",
              "handlerSong": {
                "id": "7058504108760401921",
                "songmid": "7058504108760401921",
                "name": "\u6210\u90FD",
                "singer": "\u8D75\u96F7",
                "duration": 328e3
              }
            }
          ]
        },
        "qualityMap": {
          "qishuiQs": {
            "128k": "higher",
            "320k": "highest"
          },
          "qishuiMolan": {
            "128k": "Q08",
            "320k": "Q06",
            "flac": "Q02"
          },
          "qishuiMolanExpect": {
            "128k": "higher",
            "320k": "highest",
            "flac": "lossless"
          }
        },
        "endpoints": [
          "https://yy.kxwa.top/lx/api/qs.php",
          "https://yy.kxwa.top/lx/api/",
          "https://zrcdy.dpdns.org/lx/api/qs.php",
          "http://molan.guoyue2010.cn/qishui2.php",
          "https://beta-luna.douyin.com/luna/h5/track_v2",
          "https://api-vehicle.volcengine.com/v1/video/url"
        ],
        "faultDomain": "qishui",
        "order": 16,
        "handler": "qishuiFallbackGetUrl"
      };
    }
  });


  var require_kuwoStream = __commonJS({
    "src/providers/kuwoStream.js"(exports, module) {
      module.exports = {
        "id": "kuwoStream",
        "name": "\u9177\u6211\u9AD8\u97F3\u8D28",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kw"
        ],
        "chain": {
          "kw": 9
        },
        "upstreamGroup": "kwstream",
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
          "id"
        ],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": false,
        "reviewAt": "2026-12-18",
        "reviewEveryDays": 30,
        "note": "v9.9\uFF082026-12-18 \u5B9E\u6D4B\uFF09\uFF1Akwstream \u4EC5 master/atmos_plus/atmos\uFF08128/320/flac \u53C2\u6570 400\uFF09\uFF1Bmaster 192kHz/24bit FLAC\u3001atmos 44.1/16 2ch\u3001atmos_plus 6ch\uFF1B\u9010\u6863 Range 206 \u63A2\u6D4B\uFF0C\u6309\u8BF7\u6C42\u6863\u4F4D\u9009\u5019\u9009",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "kw",
          "handlerSong": {
            "rid": 228908,
            "songmid": "228908",
            "id": "228908",
            "name": "\u6674\u5929",
            "singer": "\u5468\u6770\u4F26",
            "duration": 269800
          }
        },
        "qualityMap": {
          "kuwoStreamLevels": {
            "flac24bit": [
              "master",
              "atmos_plus",
              "atmos"
            ],
            "flac": [
              "atmos",
              "atmos_plus",
              "master"
            ],
            "320k": [
              "atmos",
              "atmos_plus",
              "master"
            ],
            "128k": [
              "atmos",
              "atmos_plus",
              "master"
            ]
          }
        },
        "endpoints": [
          "http://175.27.166.236:8928/kwstream"
        ],
        "faultDomain": "kwstream",
        "order": 17,
        "handler": "kuwoStreamGetUrl"
      };
    }
  });


  var require_cxzjaWy = __commonJS({
    "src/providers/cxzjaWy.js"(exports, module) {
      module.exports = {
        "id": "cxzjaWy",
        "name": "CXZJA \u7F51\u6613",
        "lifecycle": "active",
        "defaultEnabled": false,
        "platforms": [
          "wy"
        ],
        "chain": {
          "wy": 11
        },
        "upstreamGroup": "cxzja-wy",
        "auth": "optional",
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
        "note": "2026-12-20 \u5B9E\u6D4B\uFF1A/api/wymusic?token=\u2026&mode=json&rid={wyid}&br={standard|exhigh|lossless}\uFF0C128k mp3 / 320k mp3 / flac 44.1kHz/16bit \u5747\u51FA 126 CDN \u76F4\u94FE\uFF1Bhires \u4E0E lossless \u540C\u4E3A flac16\uFF0C\u4E0D\u6620\u5C04 flac24bit\uFF1B2026-12-22 \u5B9E\u6D4B\u4E0A\u6E38\u8FD4\u56DE 514\u300C\u4ECA\u65E5\u8BE5\u63A5\u53E3\u8BF7\u6C42\u6B21\u6570\u5DF2\u8FBE\u4E0A\u9650\u300D\uFF0C\u6E90\u7801\u5DF2\u628A 429/511/514 \u7EDF\u4E00\u5F52\u4E00 RATE_LIMIT\u3002v10.4.0 \u51ED\u636E\u6CBB\u7406\uFF1Atoken \u4E0D\u518D\u5185\u7F6E\u516C\u5F00 bundle\uFF0C\u6539\u7531\u5BBF\u4E3B\u914D\u7F6E cxzjaWyToken \u6CE8\u5165\uFF1B\u672A\u914D\u7F6E\u65F6\u62A5 CONFIG_ERROR\uFF0C\u6E90\u9ED8\u8BA4\u5173\u95ED\u3002",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "wy",
          "handlerSong": {
            "songmid": "347230",
            "id": "347230",
            "name": "\u6D77\u9614\u5929\u7A7A",
            "singer": "Beyond",
            "duration": 326e3
          }
        },
        "qualityMap": {
          "cxzjaWyLevel": {
            "128k": "standard",
            "320k": "exhigh",
            "flac": "lossless"
          }
        },
        "endpoints": [
          "https://api.cxzja.cn/api/wymusic"
        ],
        "faultDomain": "cxzja",
        "order": 18,
        "handler": "cxzjaWyGetUrl"
      };
    }
  });


  var require_bileizhenWy = __commonJS({
    "src/providers/bileizhenWy.js"(exports, module) {
      module.exports = {
        "id": "bileizhenWy",
        "name": "LeiZ \u7F51\u6613",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "wy"
        ],
        "chain": {
          "wy": 12
        },
        "upstreamGroup": "bileizhen-wy",
        "auth": "none",
        "maxQuality": "flac24bit",
        "qualitys": [
          "128k",
          "320k",
          "flac",
          "flac24bit"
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
        "reviewAt": "2026-12-20",
        "reviewEveryDays": 30,
        "note": "2026-12-20 \u5B9E\u6D4B\uFF1A/api/netease?id={wyid}&level={standard|exhigh|lossless|hires} \u76F4\u63A5 206 \u97F3\u9891\u6D41\uFF1B128k/320k mp3\u3001lossless flac 44.1kHz/16bit\uFF1Bhires \u90E8\u5206\u6B4C\u66F2\u4E3A\u771F 24bit\uFF08\u8D77\u98CE\u4E86 88.2kHz/24bit\u30011901371647 48kHz/24bit\uFF09\uFF0C\u90E8\u5206\u56DE\u9000 flac16\uFF0C\u4EA4\u4EA4\u4ED8\u9A8C\u771F\u6309\u5B9E\u5224\u6863\uFF1BVIP \u6B4C 404",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "wy",
          "handlerSong": {
            "songmid": "347230",
            "id": "347230",
            "name": "\u6D77\u9614\u5929\u7A7A",
            "singer": "Beyond",
            "duration": 326e3
          }
        },
        "qualityMap": {
          "bileizhenWyLevel": {
            "128k": "standard",
            "320k": "exhigh",
            "flac": "lossless",
            "flac24bit": "hires"
          }
        },
        "endpoints": [
          "https://api.bileizhen.top/api/netease"
        ],
        "faultDomain": "bileizhen",
        "order": 19,
        "handler": "bileizhenWyGetUrl"
      };
    }
  });


  var require_nanorockyWy = __commonJS({
    "src/providers/nanorockyWy.js"(exports, module) {
      module.exports = {
        "id": "nanorockyWy",
        "name": "NanoRocky \u7F51\u6613",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "wy"
        ],
        "chain": {
          "wy": 13
        },
        "upstreamGroup": "nanorocky-wy",
        "auth": "none",
        "maxQuality": "flac24bit",
        "qualitys": [
          "128k",
          "320k",
          "flac",
          "flac24bit"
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
        "reviewAt": "2026-12-20",
        "reviewEveryDays": 30,
        "note": "2026-12-20 \u5B9E\u6D4B\uFF1A/?server=netease&type=url&id={wyid}&br={128|320|999000} \u76F4\u63A5 206 \u97F3\u9891\u6D41\uFF1B128/320 mp3\uFF1B999000 \u4E3A 192kHz/24bit FLAC\uFF08\u6D77\u9614\u5929\u7A7A 181.8MB\u3001\u8D77\u98CE\u4E86 213.6MB\uFF0C\u5B9E\u6D4B STREAMINFO 24bit\uFF09\uFF0Cflac/flac24bit \u5747\u6620\u5C04 999000\uFF1Btx \u901A\u9053 503 \u4E0D\u63A5",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "wy",
          "handlerSong": {
            "songmid": "347230",
            "id": "347230",
            "name": "\u6D77\u9614\u5929\u7A7A",
            "singer": "Beyond",
            "duration": 326e3
          }
        },
        "qualityMap": {
          "nanorockyWyBr": {
            "128k": "128",
            "320k": "320",
            "flac": "999000",
            "flac24bit": "999000"
          }
        },
        "endpoints": [
          "https://metingapi.nanorocky.top/"
        ],
        "faultDomain": "nanorocky",
        "order": 20,
        "handler": "nanorockyWyGetUrl"
      };
    }
  });


  var require_kugouOfficial = __commonJS({
    "src/providers/kugouOfficial.js"(exports, module) {
      module.exports = {
        "id": "kugouOfficial",
        "name": "\u9177\u72D7\u5B98\u65B9",
        "lifecycle": "active",
        "defaultEnabled": true,
        "platforms": [
          "kg"
        ],
        "chain": {
          "kg": 2
        },
        "upstreamGroup": "kugou-official",
        "auth": "none",
        "maxQuality": "flac",
        "qualitys": [
          "128k",
          "320k",
          "flac"
        ],
        "anchors": [],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": true,
        "reviewAt": "2026-12-25",
        "reviewEveryDays": 30,
        "note": 'v10.1\uFF082026-12-22 \u5B9E\u6D4B\uFF09\uFF1A\u9177\u72D7\u5B98\u65B9\u641C\u7D22 `songsearch.kugou.com/song_search_v2` \u6309\u6B4C\u540D+\u6B4C\u624B+\u65F6\u957F\u5339\u914D\uFF0C\u53D6 FileHash/HQFileHash/SQFileHash \u540E\u7531 `trackercdn.kugou.com/i/v2/`\uFF08key=md5(\u5927\u5199hash+"kgcloudv2")\uFF09\u51FA\u76F4\u94FE\uFF1B128k/320k/flac \u5B9E\u6D4B\u771F\u97F3\u9891\uFF08\u300A\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)\u300B128/320/FLAC\uFF1B\u300A\u6D77\u9614\u5929\u7A7A\u300B228s \u514D\u8D39\u7248 128/320\uFF09\u3002\u7248\u6743/\u4ED8\u8D39\u66F2 tracker \u8FD4\u56DE status=2\uFF0C\u660E\u786E NOT_FOUND \u4E0D\u731C\u4E0D\u56DE\u843D\uFF1B\u4EC5\u63A5\u514D\u8D39\u53EF\u64AD\u66F2\u76EE\uFF1Bv10.12.0\uFF082026-12-25 \u590D\u6838\uFF09\uFF1A\u63A2\u9488\u539F\u56FA\u5B9A\u300A\u6674\u5929\u300B\u5468\u6770\u4F26\u4E3A\u4ED8\u8D39\u66F2\u5FC5 NOT_FOUND\uFF0C\u6539\u4E3A\u514D\u8D39\u6574\u66F2\u300A\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)\u300B/jaycd/182s\uFF0C\u5B9E\u6D4B 128k 2,914,675B / 320k 7,286,319B / flac 8,616,963B \u5747 206 \u771F\u97F3\u9891\uFF1B\u5DE1\u68C0\u5C42\u540C\u6B65\u4F7F\u7528\u514D\u8D39\u6837\u4F8B\u3002',
        "probe": {
          "tier": "secondary",
          "probes": [
            {
              "quality": "flac",
              "useHandler": true,
              "handlerPlatform": "kg",
              "handlerSong": {
                "name": "\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)",
                "singer": "jaycd",
                "duration": 182e3
              }
            },
            {
              "quality": "320k",
              "useHandler": true,
              "handlerPlatform": "kg",
              "handlerSong": {
                "name": "\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)",
                "singer": "jaycd",
                "duration": 182e3
              }
            },
            {
              "quality": "128k",
              "useHandler": true,
              "handlerPlatform": "kg",
              "handlerSong": {
                "name": "\u5343\u4E0E\u5343\u5BFB (\u94A2\u7434\u7EAF\u97F3\u4E50)",
                "singer": "jaycd",
                "duration": 182e3
              }
            }
          ]
        },
        "qualityMap": {
          "kugouField": {
            "128k": "FileHash",
            "320k": "HQFileHash",
            "flac": "SQFileHash"
          },
          "kugouPriv": {
            "128k": [
              "Privilege",
              "PayType"
            ],
            "320k": [
              "HQPrivilege",
              "HQPayType"
            ],
            "flac": [
              "SQPrivilege",
              "SQPayType"
            ]
          }
        },
        "endpoints": [
          "https://songsearch.kugou.com/song_search_v2",
          "https://trackercdn.kugou.com/i/v2/"
        ],
        "faultDomain": "kugou-official",
        "deliveryPlatform": "kg",
        "order": 23,
        "handler": "kugouOfficialGetUrl"
      };
    }
  });


  var require_baimusicWy = __commonJS({
    "src/providers/baimusicWy.js"(exports, module) {
      module.exports = {
        "id": "baimusicWy",
        "name": "baimusic \u7F51\u6613",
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
        "note": "2026-12-22 \u5B9E\u6D4B\uFF08\u58A8\u6F9C 2.4.1 \u65B0\u589E wy \u4E3B\u63A5\u53E3\uFF09\uFF1AGET /baimusic/musicurl.php?source=wy&musicId={wyid}&quality={128k|320k|flac} \u8FD4\u56DE code=0 + music.126.net \u76F4\u94FE\uFF08Range 206 \u97F3\u9891\u6D41\uFF09\uFF1Bflac24bit \u5B9E\u6D4B\u56DE\u9000 128k mp3 \u4E0D\u6620\u5C04\uFF0Cmaster \u672A\u9A8C\u771F\u4E0D\u6620\u5C04\uFF1B\u63A5\u53E3\u4E3A\u660E\u6587 HTTP\uFF0C\u4F5C\u4E3A wy \u94FE\u5C3E\u5019\u9009",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "wy",
          "handlerSong": {
            "songmid": "347230",
            "id": "347230",
            "name": "\u6D77\u9614\u5929\u7A7A",
            "singer": "Beyond",
            "duration": 326e3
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
    }
  });


  var require_yunmgeKw = __commonJS({
    "src/providers/yunmgeKw.js"(exports, module) {
      module.exports = {
        "id": "yunmgeKw",
        "name": "\u4E91\u840C\u9601\u9177\u6211",
        "lifecycle": "active",
        "defaultEnabled": false,
        "platforms": [
          "kw"
        ],
        "chain": {
          "kw": 11
        },
        "upstreamGroup": "yunmge-kw",
        "auth": "optional",
        "maxQuality": "flac",
        "qualitys": [
          "128k",
          "320k",
          "flac"
        ],
        "anchors": [
          "rid",
          "songmid",
          "id",
          "songId"
        ],
        "batch": 1,
        "verified": false,
        "coldStart": false,
        "minQuality": null,
        "maxQualityByPlatform": null,
        "identityStrict": false,
        "reviewAt": "2026-12-23",
        "reviewEveryDays": 30,
        "note": "2026-12-23 \u5B9E\u6D4B\uFF08\u62FE\u5149\u97F3\u6E90\u5185\u7F6E token\uFF09\uFF1AGET https://api.yunmge.com/api/song_kuwo?token=\u2026&name={\u6B4C\u540D \u6B4C\u624B}&n=1&num=10 \u8FD4\u56DE code=200 + data.song_id + all_bitrates\uFF1B\u53EA\u6620\u5C04\u5B9E\u6D4B\u6709\u6548\u7684 128k/320k/flac\uFF08\u6674\u5929 228908 / \u4E03\u91CC\u9999 94237 / \u7A3B\u9999 440613 / \u6D77\u9614\u5929\u7A7A 5886682\uFF1A128k\u22484.8-5.2MB\u3001320k\u224812-13MB\u3001flac\u224832.8-35.8MB \u771F fLaC\uFF0CRange 206\uFF09\uFF1B4000kflac/hires \u5B9E\u6D4B\u4E0E flac \u540C\u6587\u4EF6\u6216\u8FD4\u56DE 209MB \u5F02\u5E38\u9B54\u6570\u4E0D\u6620\u5C04\uFF1B\u4E0A\u6E38 1 req/s \u9650\u6D41\u8FD4\u56DE code 511/517 \u7EDF\u4E00\u5F52\u4E00 RATE_LIMIT\uFF1B\u8FD4\u56DE song_id \u5FC5\u987B\u4E0E\u8BF7\u6C42 rid \u4E00\u81F4\uFF08search \u975E\u76F4\u67E5 id\uFF09\uFF0C\u5E76\u6821\u9A8C\u6B4C\u540D/\u6B4C\u624B/\u65F6\u957F\u3002v10.4.0 \u51ED\u636E\u6CBB\u7406\uFF1Atoken \u4E0D\u518D\u5185\u7F6E\u516C\u5F00 bundle\uFF0C\u6539\u7531\u5BBF\u4E3B\u914D\u7F6E yunmgeKwToken \u6CE8\u5165\uFF1B\u672A\u914D\u7F6E\u65F6\u62A5 CONFIG_ERROR\uFF0C\u6E90\u9ED8\u8BA4\u5173\u95ED\u3002",
        "probe": {
          "tier": "secondary",
          "quality": "flac",
          "useHandler": true,
          "handlerPlatform": "kw",
          "handlerSong": {
            "rid": "228908",
            "songmid": "228908",
            "id": "228908",
            "name": "\u6674\u5929",
            "singer": "\u5468\u6770\u4F26",
            "duration": 269e3
          }
        },
        "qualityMap": {
          "yunmgeKwLabel": {
            "128k": "128kmp3",
            "320k": "320kmp3",
            "flac": "2000kflac"
          }
        },
        "deliveryPolicy": {
          "lossyUrlGuard": true
        },
        "endpoints": [
          "https://api.yunmge.com/api/song_kuwo"
        ],
        "faultDomain": "yunmge",
        "order": 25,
        "handler": "yunmgeKwGetUrl"
      };
    }
  });


  var require_probation = __commonJS({
    "src/providers/55-probation.js"(exports, module) {
      module.exports = {};
    }
  });


  var require_index_generated = __commonJS({
    "src/providers/index.generated.js"(exports, module) {
      var active = [
        require_suyinKuwo(),
        require_wyOuter(),
        require_kuwoOfficial(),
        require_xinghaiBackend(),
        require_helloworldKw(),
        require_changqingVip(),
        require_qingliangTx(),
        require_luoyueTx(),
        require_audius(),
        require_nianxinMcp(),
        require_miguOfficial(),
        require_qishuiFallback(),
        require_kuwoStream(),
        require_cxzjaWy(),
        require_bileizhenWy(),
        require_nanorockyWy(),
        require_kugouOfficial(),
        require_baimusicWy(),
        require_yunmgeKw()
      ];
      var probation = require_probation();
      module.exports = { active, probation, all: active.concat(Object.values(probation)) };
    }
  });


  var require_providers = __commonJS({
    "src/providers/index.js"(exports, module) {
      module.exports = require_index_generated();
    }
  });


  var require_events = __commonJS({
    "src/core/03-events.js"(exports, module) {
      var { logInfo, logWarn } = require_log();
      var { cfg } = require_config();
      var { ERROR_CODES } = require_error_codes();
      var HEALTH_EVENT_MAX = 500;
      var HEALTH_EVENT_FIELDS = ["traceId", "eventId", "event", "sourceId", "platform", "quality", "ok", "code", "latencyMs", "reason", "from", "to"];
      var HEALTH_EVENT_PRIVACY_RE = /^(name|songName|songNameRaw|singer|artist|album|url|uri|hash|songmid|mid|rid|lyric|account|phone|imei|device|token|cookie|openid|secret)$/i;
      var healthEventFieldAudit = { unknown: new Map(), privacyDropped: 0, unknownTotal: 0, warned: new Set() };
      function assertEventFieldPolicy() {
        const bad = HEALTH_EVENT_FIELDS.filter((f) => HEALTH_EVENT_PRIVACY_RE.test(String(f)));
        const dup = HEALTH_EVENT_FIELDS.filter((f, i) => HEALTH_EVENT_FIELDS.indexOf(f) !== i);
        const errors = [];
        if (bad.length) errors.push(`\u9690\u79C1\u5B57\u6BB5 ${bad.join(",")}`);
        if (dup.length) errors.push(`\u91CD\u590D\u5B57\u6BB5 ${[...new Set(dup)].join(",")}`);
        if (errors.length) {
          const err = new Error(`${ERROR_CODES.CONTRACT_ERROR}: \u4E8B\u4EF6\u5B57\u6BB5\u767D\u540D\u5355\u975E\u6CD5 -> ${errors.join(" | ")}`);
          err.code = ERROR_CODES.CONTRACT_ERROR;
          throw err;
        }
        return HEALTH_EVENT_FIELDS.length;
      }
      assertEventFieldPolicy();
      var healthEventRing = [];
      var healthEventSeq = 0;
      var healthEventDropped = 0;
      var HEALTH_TRACE_KEY = Symbol("lxHealthTrace");
      var clipText = (v, max) => String(v == null ? "" : v).slice(0, max);
      function recordHealthEvent(entry) {
        if (!entry || typeof entry !== "object") return;
        const e = {
          seq: ++healthEventSeq,
          eventId: `evt-${healthEventSeq}`,
          ts: Date.now(),
          traceId: clipText(entry.traceId, 64),
          event: clipText(entry.event || "unknown", 32)
        };
        for (const k of Object.keys(entry)) {
          if (k === "seq" || k === "eventId" || k === "ts") continue;
          if (HEALTH_EVENT_FIELDS.indexOf(k) >= 0) continue;
          if (HEALTH_EVENT_PRIVACY_RE.test(k)) healthEventFieldAudit.privacyDropped++;
          else {
            healthEventFieldAudit.unknownTotal++;
            const c = (healthEventFieldAudit.unknown.get(k) || 0) + 1;
            healthEventFieldAudit.unknown.set(k, c);
            if (c === 1 && healthEventFieldAudit.warned.size < 20) {
              healthEventFieldAudit.warned.add(k);
              logWarn(`\u5065\u5EB7\u4E8B\u4EF6\u51FA\u73B0\u672A\u767B\u8BB0\u5B57\u6BB5 "${k}"\uFF08\u5DF2\u4E22\u5F03\uFF09\u2014\u2014\u5982\u9700\u8BB0\u5F55\u8BF7\u5148\u52A0\u8FDB HEALTH_EVENT_FIELDS`);
            }
          }
        }
        for (const k of HEALTH_EVENT_FIELDS) {
          if (k === "traceId" || k === "event" || entry[k] === void 0) continue;
          if (k === "ok") {
            if (typeof entry.ok === "boolean") e.ok = entry.ok;
          } else if (k === "latencyMs") {
            const n = Number(entry.latencyMs);
            if (Number.isFinite(n) && n >= 0) e.latencyMs = Math.round(n);
          } else {
            e[k] = clipText(entry[k], k === "reason" ? 40 : 48);
          }
        }
        healthEventRing.push(e);
        while (healthEventRing.length > HEALTH_EVENT_MAX) {
          const dropAt = healthEventRing.findIndex((x) => x.event !== "health_transition");
          healthEventRing.splice(dropAt >= 0 ? dropAt : 0, 1);
          healthEventDropped++;
        }
      }
      function getHealthEventFieldAudit() {
        const unknownCounts = {};
        for (const [k, v] of healthEventFieldAudit.unknown) unknownCounts[k] = v;
        return {
          unknown: [...healthEventFieldAudit.unknown.keys()].sort(),
          unknownCounts,
          unknownTotal: healthEventFieldAudit.unknownTotal,
          privacyDropped: healthEventFieldAudit.privacyDropped
        };
      }
      function getHealthEvents(params) {
        const cap = Math.min(Math.max(Number(params && params.limit) || HEALTH_EVENT_MAX, 1), HEALTH_EVENT_MAX);
        const traceId = clipText(params && params.traceId, 64);
        const filtered = traceId ? healthEventRing.filter((e) => e.traceId === traceId) : healthEventRing;
        return {
          schema: 1,
          capacity: HEALTH_EVENT_MAX,
          dropped: healthEventDropped,
          events: filtered.slice(-cap).map((e) => __spreadValues({}, e))
        };
      }
      function attachHealthTrace(songInfo, traceId) {
        if (!songInfo || typeof songInfo !== "object") return;
        try {
          Object.defineProperty(songInfo, HEALTH_TRACE_KEY, {
            value: clipText(traceId, 64),
            configurable: true,
            enumerable: false
          });
        } catch (e) {
        }
      }
      function healthTraceOf(songInfo) {
        return songInfo && typeof songInfo === "object" && songInfo[HEALTH_TRACE_KEY] || "";
      }
      module.exports = {
        HEALTH_EVENT_MAX,
        HEALTH_EVENT_FIELDS,
        HEALTH_EVENT_PRIVACY_RE,
        healthEventFieldAudit,
        assertEventFieldPolicy,
        healthEventRing,
        HEALTH_TRACE_KEY,
        clipText,
        recordHealthEvent,
        getHealthEventFieldAudit,
        getHealthEvents,
        attachHealthTrace,
        healthTraceOf,
        getHealthEventSeq: () => healthEventSeq,
        getHealthEventDropped: () => healthEventDropped
      };
    }
  });


  var require_chain_state = __commonJS({
    "src/core/23-chain-state.js"(exports, module) {
      var { cfg } = require_config();
      var { logDebug } = require_log();
      var { qualityRank } = require_match();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { playDeadStreak, playDeadQuality, playDeadDeadline, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt, qualityShortCircuitKey, breakerMap, getBreaker } = require_breaker_state();
      var { playDeadTrialAt, resolveDeadTrialAt, previewCooldownMap, deliveryQualityMap } = require_runtime_state();
      function isResolveDead(sourceId, quality, consume) {
        const streak = resolveDeadStreak.get(sourceId) || 0;
        if (streak < PLAY_DEAD_STREAK) return false;
        const reviveMs = cfg("playDeadReviveMs", 5 * 60 * 1e3);
        const age = Date.now() - (resolveDeadDeadline.get(sourceId) || 0);
        if (age < reviveMs) return true;
        const trialKey = sourceId;
        const lastTrial = resolveDeadTrialAt.get(trialKey) || 0;
        if (Date.now() - lastTrial < RESOLVE_DEAD_TRIAL_TTL_MS) return true;
        if (!consume) return false;
        resolveDeadTrialAt.set(trialKey, Date.now());
        logDebug(`[\u53D6\u94FE\u6458\u9664] ${sourceId} \u534A\u5F00\u8BD5\u63A2\u653E\u884C quality=${quality || "default"} age=${age}ms revive=${reviveMs}ms`);
        return false;
      }
      function isPlayDead(sourceId, quality, consume) {
        const streak = playDeadStreak.get(sourceId) || 0;
        if (streak < PLAY_DEAD_STREAK) return false;
        const deadQ = playDeadQuality.get(sourceId);
        const reqQ = String(quality || "").toLowerCase();
        if (deadQ && deadQ !== "*" && reqQ && reqQ !== deadQ) {
          const slot = getBreaker(sourceId).byQuality[reqQ];
          if (slot && Number(slot.success || 0) > 0) return false;
        }
        const reviveMs = cfg("playDeadReviveMs", 5 * 60 * 1e3);
        const age = Date.now() - (playDeadDeadline.get(sourceId) || 0);
        if (age < reviveMs) return true;
        const trialKey = sourceId;
        const lastTrial = playDeadTrialAt.get(trialKey) || 0;
        if (Date.now() - lastTrial < PLAY_DEAD_TRIAL_TTL_MS) return true;
        if (!consume) return false;
        playDeadTrialAt.set(trialKey, Date.now());
        logDebug(`[\u6458\u9664\u5224\u5B9A] ${sourceId} \u534A\u5F00\u8BD5\u63A2\u653E\u884C quality=${quality || "default"} age=${age}ms revive=${reviveMs}ms`);
        return false;
      }
      var BREAKER_COOLDOWN_MS = 18e4;
      function canExecute(sourceId, quality) {
        const b = getBreaker(sourceId);
        if (quality) {
          const qSlot = qualityLedger(b, quality);
          const qb = qSlot.breaker;
          if (qSlot.rateLimitUntil > 0) {
            if (Date.now() < qSlot.rateLimitUntil) return false;
            qSlot.rateLimitUntil = 0;
            qSlot.rateLimited = false;
          }
          if (qb.state === "closed") return true;
          if (qb.state === "open") {
            if (Date.now() - qb.lastFailureTime >= cfg("breakerCooldownMs", BREAKER_COOLDOWN_MS)) {
              qb.state = "half-open";
              qb.trialInFlight = true;
              return true;
            }
            return false;
          }
          if (!qb.trialInFlight) {
            qb.trialInFlight = true;
            return true;
          }
          return false;
        }
        if (b.rateLimitUntil > 0) {
          if (Date.now() < b.rateLimitUntil) return false;
          b.rateLimitUntil = 0;
          b.rateLimited = false;
        }
        if (b.state === "closed") return true;
        if (b.state === "open") {
          if (Date.now() - b.lastFailureTime >= cfg("breakerCooldownMs", BREAKER_COOLDOWN_MS)) {
            b.state = "half-open";
            b.trialInFlight = true;
            return true;
          }
          return false;
        }
        if (b.state === "half-open") {
          if (!b.trialInFlight) {
            b.trialInFlight = true;
            return true;
          }
          return false;
        }
        return false;
      }
      function isQualityHopeless(sourceId, quality, platform, opts) {
        const o = opts || {};
        const b = breakerMap.get(sourceId);
        if (!b || !b.byQuality) return false;
        const q = b.byQuality[String(quality)];
        if (!q) return false;
        if ((q.success || 0) > 0) return false;
        const definitive = q.definitiveFail === void 0 ? q.fail || 0 : q.definitiveFail;
        if (definitive + (q.linkExpired || 0) < cfg("qualityShortCircuitSamples", 3)) return false;
        const key = qualityShortCircuitKey(sourceId, quality);
        const uniqueQualitySource = !!platform && countActiveQualitySources(platform, quality) <= 1;
        const probeMs = uniqueQualitySource ? cfg("qualityShortCircuitUniqueProbeMs", 6e5) : cfg("qualityShortCircuitProbeMs", 216e5);
        if (!qualitySkipProbeAt.has(key)) {
          if (o.setProbe !== false) qualitySkipProbeAt.set(key, Date.now() + probeMs);
          return true;
        }
        if (Date.now() >= qualitySkipProbeAt.get(key)) {
          if (o.setProbe !== false) qualitySkipProbeAt.set(key, Date.now() + probeMs);
          return false;
        }
        return true;
      }
      var PLAY_DEAD_STREAK = 3;
      var RESOLVE_DEAD_TRIAL_TTL_MS = 60 * 1e3;
      var PLAY_DEAD_TRIAL_TTL_MS = 60 * 1e3;
      function qualityLedger(b, quality) {
        const key = String(quality || "default");
        let q = b.byQuality[key];
        if (!q) q = b.byQuality[key] = { req: 0, success: 0, time: 0, fail: 0, businessFail: 0, definitiveFail: 0, linkExpired: 0 };
        if (!q.breaker) q.breaker = { state: "closed", failureCount: 0, lastFailureTime: 0, trialInFlight: false };
        if (typeof q.rateLimitCount !== "number") q.rateLimitCount = 0;
        if (typeof q.rateLimitUntil !== "number") q.rateLimitUntil = 0;
        if (typeof q.rateLimited !== "boolean") q.rateLimited = false;
        return q;
      }
      function countActiveQualitySources(platform, quality) {
        if (!platform) return 0;
        const q = String(quality || "128k").toLowerCase();
        return Object.values(SOURCE_HANDLERS).filter((h) => h && h.lifecycle === "active" && h.platforms && h.platforms.includes(platform) && h.chain && h.chain[platform] != null && qualityRank(h.maxQualityByPlatform && h.maxQualityByPlatform[platform] || h.maxQuality) >= qualityRank(q)).length;
      }
      module.exports = {
        isResolveDead,
        isPlayDead,
        BREAKER_COOLDOWN_MS,
        canExecute,
        isQualityHopeless,
        previewCooldownMap,
        deliveryQualityMap,
        PLAY_DEAD_STREAK,
        RESOLVE_DEAD_TRIAL_TTL_MS,
        PLAY_DEAD_TRIAL_TTL_MS,
        qualityLedger,
        countActiveQualitySources
      };
    }
  });


  var require_race_first = __commonJS({
    "src/core/20-race-first.js"(exports, module) {
      var { ERROR_CODES } = require_error_codes();
      var { cfg } = require_config();
      var { logDebug } = require_log();
      var { createCancelToken, canceledError } = require_cancel();
      function raceFirst(launchers, opts = {}) {
        const batchSize = Math.max(1, Number(opts.batchSize || cfg("raceBatchSize", 3)));
        const staggerMs = Math.max(0, Number(opts.staggerMs !== void 0 ? opts.staggerMs : cfg("raceBatchStaggerMs", 300)));
        const matchWaitMs = Math.max(0, Number(opts.matchWaitMs !== void 0 ? opts.matchWaitMs : cfg("raceMatchWaitMs", 600)));
        const searchDowngradeWaitMs = Math.max(0, Number(opts.searchDowngradeWaitMs !== void 0 ? opts.searchDowngradeWaitMs : 300));
        const deadline = Number(opts.deadline || Date.now() + cfg("raceBudgetMs", 12e3));
        if (!launchers || launchers.length === 0) {
          const emptyErr = new Error(`${ERROR_CODES.PARAM_ERROR}: \u65E0\u53EF\u7ADE\u901F\u7684\u97F3\u6E90\uFF08\u8BE5\u5E73\u53F0\u6240\u6709\u6E90\u90FD\u7F3A\u5C11\u672C\u9996\u6B4C\u6240\u9700\u7684\u6807\u8BC6\uFF09`);
          emptyErr.code = ERROR_CODES.PARAM_ERROR;
          return Promise.reject(emptyErr);
        }
        const outerCancelToken = opts.cancelToken || null;
        if (outerCancelToken && outerCancelToken.canceled) {
          return Promise.reject(canceledError(outerCancelToken.reason || "outer_canceled"));
        }
        const racePriority = (item) => {
          const h = item && item.handler || {};
          return (h.matchMode === "search" ? 1 : 0) + (Number(h.batch || 1) > 1 ? 2 : 0);
        };
        const orderedLaunchers = launchers.map((item, idx) => ({ item, idx, prio: racePriority(item) })).sort((a, b) => a.prio - b.prio || a.idx - b.idx).map((x) => x.item);
        return new Promise((resolve, reject) => {
          const enteredAt = Date.now();
          const budgetMs = Math.max(0, Math.round(deadline - enteredAt));
          let settled = false;
          let offOuterCancel = null;
          const cancelTokens = orderedLaunchers.map(() => createCancelToken());
          const cancelAll = (why) => {
            for (const t of cancelTokens) t.cancel(why);
          };
          let started = 0;
          let pending = 0;
          let primaryPending = 0;
          let primaryStarted = 0;
          const isPrimaryLauncher = (item) => !(item && item.handler && item.handler.matchMode === "search");
          const primaryTotal = orderedLaunchers.filter(isPrimaryLauncher).length;
          let batchTimer = null;
          let candidate = null;
          let candidateRank = -1;
          let waiter = null;
          let waiterRank = -1;
          let firstCandidateAt = 0;
          let budgetTimer = null;
          const errs = [];
          const primaryRemainingNow = () => primaryPending > 0 || primaryStarted < primaryTotal;
          const waitLimitFor = (rank) => rank <= 0 ? Math.min(matchWaitMs, searchDowngradeWaitMs) : matchWaitMs;
          const settleCandidateIfReady = (fromWindow) => {
            if (settled || !candidate) return;
            const waitLimit = waitLimitFor(candidateRank);
            if (!fromWindow && waitLimit > 0 && primaryRemainingNow()) {
              if (!waiter || waiterRank < candidateRank) {
                if (waiter) {
                  clearTimeout(waiter);
                  waiter = null;
                }
                const elapsed = firstCandidateAt ? Math.max(0, Date.now() - firstCandidateAt) : 0;
                const remain = Math.max(0, waitLimit - elapsed);
                waiterRank = candidateRank;
                waiter = setTimeout(() => {
                  waiter = null;
                  waiterRank = -1;
                  if (!settled && candidate) settleWithLog(candidate, "window");
                }, remain);
              }
              return;
            }
            settleWithLog(candidate, fromWindow ? "window" : "no_primary");
          };
          const total = orderedLaunchers.length;
          const publicResult = (res, url, source) => {
            const out = { url, source: source || "" };
            if (res && typeof res === "object") {
              if (res.deliveredQuality) out.deliveredQuality = res.deliveredQuality;
              if (typeof res.exactQuality === "boolean") out.exactQuality = res.exactQuality;
            }
            return out;
          };
          const detachOuterCancel = () => {
            if (offOuterCancel) {
              offOuterCancel();
              offOuterCancel = null;
            }
          };
          const settleWithLog = (val, why) => {
            const waitedMs = firstCandidateAt ? Math.max(0, Date.now() - firstCandidateAt) : 0;
            logDebug(`[\u7ADE\u901F] \u7ED3\u7B97: \u6E90=${val && val.source || "\u672A\u77E5"} rank=${candidateRank} \u9996\u5019\u9009=${firstCandidateAt ? Math.max(0, firstCandidateAt - enteredAt) : 0}ms \u7B49\u5F85=${waitedMs}ms \u539F\u56E0=${why}`);
            settle(val);
          };
          const settle = (val) => {
            if (settled) return;
            settled = true;
            detachOuterCancel();
            cancelAll("race_winner");
            if (waiter) {
              clearTimeout(waiter);
              waiter = null;
            }
            if (batchTimer) {
              clearTimeout(batchTimer);
              batchTimer = null;
            }
            if (budgetTimer) {
              clearTimeout(budgetTimer);
              budgetTimer = null;
            }
            resolve(val);
          };
          const fail = (err) => {
            if (settled) return;
            settled = true;
            detachOuterCancel();
            cancelAll("race_failed");
            if (waiter) {
              clearTimeout(waiter);
              waiter = null;
            }
            if (batchTimer) {
              clearTimeout(batchTimer);
              batchTimer = null;
            }
            if (budgetTimer) {
              clearTimeout(budgetTimer);
              budgetTimer = null;
            }
            reject(err);
          };
          if (outerCancelToken) {
            offOuterCancel = outerCancelToken.onCancel((why) => {
              cancelAll(why || "outer_canceled");
              const err = canceledError(why || "outer_canceled");
              err.code = ERROR_CODES.CANCELED;
              fail(err);
            });
          }
          const startOne = (i) => {
            const item = orderedLaunchers[i];
            const h = item && item.handler || null;
            const run = typeof item === "function" ? item : item && item.run;
            const isPrimary = isPrimaryLauncher(item);
            started += 1;
            pending += 1;
            if (isPrimary) {
              primaryPending += 1;
              primaryStarted += 1;
            }
            Promise.resolve().then(() => run(cancelTokens[i])).then(
              (res) => {
                pending -= 1;
                if (isPrimary) primaryPending -= 1;
                if (settled) return;
                const url = res && typeof res === "object" && res.url ? res.url : res;
                const source = res && typeof res === "object" && res.source ? res.source : h && h.id || "";
                const exactQuality = !(res && typeof res === "object" && res.exactQuality === false);
                const rank = (isPrimary ? 2 : 0) + (exactQuality ? 1 : 0);
                logDebug(`[\u7ADE\u901F] \u5019\u9009\u6210\u529F: \u6E90=${source || "\u672A\u77E5"} matchMode=${isPrimary ? "id" : "search"} \u5B9E\u4EA4\u4ED8\u6863=${exactQuality ? "\u7CBE\u786E" : "\u964D\u6863"}`);
                const settledResult = publicResult(res, url, source);
                if (!firstCandidateAt) firstCandidateAt = Date.now();
                if (rank === 3) return settleWithLog(settledResult, "exact_first");
                if (rank > candidateRank) {
                  candidate = settledResult;
                  candidateRank = rank;
                }
                settleCandidateIfReady(false);
              },
              (e) => {
                pending -= 1;
                if (isPrimary) primaryPending -= 1;
                errs.push(e);
                if (settled) return;
                if (candidate) settleCandidateIfReady(false);
                if (pending === 0 && started >= total) {
                  logDebug(`[\u7ADE\u901F] \u5019\u9009\u5168\u8D25: ${errs.length} \u4E2A: ${errs.map((x) => String(x && x.message || "")).join(" | ")}`);
                  return fail({ allFailed: true, errors: errs });
                }
              }
            );
          };
          const launchBatch = () => {
            if (settled) return;
            const endIdx = Math.min(started + batchSize, total);
            while (started < endIdx) startOne(started);
            if (started < total) batchTimer = setTimeout(launchBatch, staggerMs);
          };
          launchBatch();
          budgetTimer = setTimeout(() => {
            budgetTimer = null;
            if (settled) return;
            if (candidate) return settleWithLog(candidate, "budget");
            fail(new Error(`${ERROR_CODES.BUDGET_EXHAUSTED}: \u7ADE\u901F\u9884\u7B97\u8017\u5C3D(${budgetMs}ms)`));
          }, Math.max(deadline - Date.now(), 0));
        });
      }
      module.exports = { raceFirst };
    }
  });


  var require_health_score = __commonJS({
    "src/core/17-health-score.js"(exports, module) {
      var { cfg } = require_config();
      var { getBreaker } = require_breaker_state();
      var { manualOff, manualOffAt, autoOff, autoOffAt, isUserEnabled } = require_source_switch();
      var { probeState, inflightCount, reqTimestamps, SOURCE_MAX_CONCURRENCY, RATE_WINDOW_MS, RATE_WINDOW_MAX } = require_runtime_state();
      var { isPlayDead } = require_chain_state();
      var probeSchedule = { lastStartedAt: 0, nextAt: 0 };
      var qualityLastProbeAt = new Map();
      var PROBE_WAKE_EVERY_ROUND = 10;
      var RECENT_SAMPLE_WINDOW = 20;
      var RECENT_HALF_LIFE_MS = 6 * 60 * 60 * 1e3;
      var recentHealthSamples = new Map();
      function recentList(entry, quality) {
        if (!quality) return entry.all;
        const q = String(quality).toLowerCase();
        let list = entry.byQuality.get(q);
        if (!list) {
          list = [];
          entry.byQuality.set(q, list);
        }
        return list;
      }
      function recordRecentHealthSample(sourceId, quality, ok, duration) {
        if (!sourceId) return;
        let entry = recentHealthSamples.get(sourceId);
        if (!entry) {
          entry = { all: [], byQuality: new Map() };
          recentHealthSamples.set(sourceId, entry);
        }
        const sample = { ok: !!ok, time: ok ? Math.max(0, Number(duration) || 0) : 0, ts: Date.now() };
        for (const list of [entry.all, recentList(entry, quality || "128k")]) {
          list.push(sample);
          if (list.length > RECENT_SAMPLE_WINDOW) list.splice(0, list.length - RECENT_SAMPLE_WINDOW);
        }
      }
      function resetRecentHealthStats(sourceId) {
        if (sourceId === void 0) recentHealthSamples.clear();
        else recentHealthSamples.delete(sourceId);
      }
      function getRecentHealthMetrics(sourceId, quality) {
        const entry = recentHealthSamples.get(sourceId);
        if (!entry) return null;
        const list = quality ? entry.byQuality.get(String(quality).toLowerCase()) : entry.all;
        if (!list || !list.length) return null;
        const now = Date.now();
        let weight = 0, success = 0, timeSum = 0;
        for (const s of list) {
          const age = Math.max(0, now - Number(s.ts || 0));
          const w = Math.pow(0.5, age / RECENT_HALF_LIFE_MS);
          weight += w;
          if (s.ok) {
            success += w;
            timeSum += w * Number(s.time || 0);
          }
        }
        if (!(weight > 0)) return null;
        return { weight, success, avgTime: success > 0 ? timeSum / success : null };
      }
      function getSourceStats(sourceId) {
        const b = getBreaker(sourceId);
        const reqCount = b.totalRequests || 0;
        const probeCount = b.probeRequests || 0;
        const validCount = Math.max(reqCount - (b.copyrightFail || 0), 0);
        return {
          successRate: validCount === 0 ? null : b.totalSuccess / validCount,
          avgTime: b.totalSuccess === 0 ? null : b.totalTime / b.totalSuccess,
          state: b.state,
          reqCount,
          probeCount,
          copyrightFail: b.copyrightFail || 0,

          byQuality: Object.fromEntries(Object.entries(b.byQuality || {}).map(([quality, q]) => {
            const valid = Math.max(q.req - q.businessFail, 0);
            return [quality, {
              rate: valid === 0 ? null : q.success / valid,
              avgTime: q.success === 0 ? null : q.time / q.success,
              req: q.req,
              success: q.success,
              fail: q.fail,
              businessFail: q.businessFail,


              definitiveFail: Number(q.definitiveFail || 0),
              linkExpired: Number(q.linkExpired || 0),

              state: q.breaker ? q.breaker.state : "closed",
              rateLimited: !!q.rateLimited,
              rateLimitUntil: Number(q.rateLimitUntil || 0)
            }];
          }))
        };
      }
      var QUALITY_STAT_MIN_SAMPLES = 2;
      function computeQualityHealthScore(sourceId, quality) {
        const b = getBreaker(sourceId);
        const qKey = String(quality || "128k").toLowerCase();
        const q = b && b.byQuality ? b.byQuality[qKey] : null;
        if (!q) return { score: null, rate: null, avgTime: null, samples: 0, applied: false };
        const req = Number(q.req || 0);
        const businessFail = Number(q.businessFail || 0);
        const valid = Math.max(req - businessFail, 0);
        const success = Number(q.success || 0);
        const recent = getRecentHealthMetrics(sourceId, qKey);
        const avgTime = recent && recent.weight > 0 ? recent.avgTime : success > 0 ? Number(q.time || 0) / success : null;
        if (valid < QUALITY_STAT_MIN_SAMPLES) {
          return { score: null, rate: null, avgTime, samples: valid, applied: false };
        }
        const rate = recent && recent.weight > 0 ? (recent.success + HEALTH_PRIOR_K * 0.5) / (recent.weight + HEALTH_PRIOR_K) : (success + HEALTH_PRIOR_K * 0.5) / (valid + HEALTH_PRIOR_K);
        const timePenalty = Math.min((avgTime === null ? 9999 : avgTime) / 5e3, 1) * HEALTH_TIME_PENALTY;
        const streak = q.breaker ? Number(q.breaker.failureCount || 0) : 0;
        const streakPenalty = Math.min(streak * HEALTH_STREAK_STEP, HEALTH_STREAK_CAP);
        const score = rate - timePenalty - streakPenalty;
        return { score, rate, avgTime, samples: valid, applied: true };
      }
      function computeHealthScore(sourceId) {
        const b = getBreaker(sourceId);
        const realReq = Math.max(b.totalRequests - (b.copyrightFail || 0), 0);
        const realSuccess = b.totalSuccess;
        const rateReal = realReq === 0 ? 0.5 : (realSuccess + HEALTH_PRIOR_K * 0.5) / (realReq + HEALTH_PRIOR_K);
        const probeReq = b.probeRequests || 0;
        const probeSuccess = b.probeSuccess || 0;
        const rateProbe = probeReq === 0 ? 0.5 : (probeSuccess + HEALTH_PRIOR_K * 0.5) / (probeReq + HEALTH_PRIOR_K);
        const recent = getRecentHealthMetrics(sourceId, null);
        const useRecent = !!(recent && recent.weight > 0);
        const rate = useRecent ? (recent.success + HEALTH_PRIOR_K * 0.5) / (recent.weight + HEALTH_PRIOR_K) : realReq > 0 ? rateReal : rateProbe;
        const avgTime = useRecent ? recent.avgTime === null ? 9999 : recent.avgTime : realSuccess > 0 ? b.totalTime / realSuccess : probeSuccess > 0 ? (b.probeTime || 0) / probeSuccess : 9999;
        const timePenalty = Math.min(avgTime / 5e3, 1) * HEALTH_TIME_PENALTY;
        const streakPenalty = Math.min(b.failureCount * HEALTH_STREAK_STEP, HEALTH_STREAK_CAP);
        const score = rate - timePenalty - streakPenalty;
        return { score, rate, avgTime, state: b.state };
      }
      function getHealthOffState(id, h) {
        if (manualOff[id]) return { offReason: "USER_OFF", offAt: Number(manualOffAt[id] || 0) };
        if (!isUserEnabled(id)) return { offReason: "DEFAULT_OFF", offAt: 0 };
        if (autoOff[id]) return { offReason: "AUTO_OFF_PROBE", offAt: Number(autoOffAt[id] || 0) };
        if (probeState.sleeping[id]) return { offReason: "SLEEPING", offAt: Number(probeState.sleepAt[id] || 0) };
        if (isPlayDead(id)) return { offReason: "PLAY_DEAD", offAt: 0 };
        return { offReason: null, offAt: 0 };
      }
      function peekThrottle(sourceId) {
        const now = Date.now();
        const inflight = inflightCount.get(sourceId) || 0;
        const maxConc = cfg("maxConcurrency", SOURCE_MAX_CONCURRENCY);
        const winMs = cfg("rateWindowMs", RATE_WINDOW_MS);
        const winMax = cfg("rateWindowMax", RATE_WINDOW_MAX);
        const original = reqTimestamps.get(sourceId) || [];
        const ts = original.filter((t) => now - t < winMs);
        const concurrent = inflight >= maxConc;
        const windowFull = ts.length >= winMax;
        return {
          active: concurrent || windowFull,
          reason: concurrent ? "LOCAL_THROTTLE_CONCURRENCY" : windowFull ? "LOCAL_THROTTLE_WINDOW" : null,
          inflight,
          maxConcurrency: maxConc,
          windowCount: ts.length,
          windowMax: winMax,
          untilMs: windowFull ? Number(ts[0] || now) + winMs : 0
        };
      }
      var HEALTH_PRIOR_K = 4;
      var HEALTH_TIME_PENALTY = 0.5;
      var HEALTH_STREAK_STEP = 0.08;
      var HEALTH_STREAK_CAP = 0.5;
      function chainSortMetric(h, quality) {
        const source = computeHealthScore(h.id);
        if (!quality) return { score: source.score, avgTime: source.avgTime };
        const qs = computeQualityHealthScore(h.id, quality);
        if (!qs.applied) return { score: source.score, avgTime: source.avgTime };
        return {
          score: source.score * 0.5 + qs.score * 0.5,
          avgTime: qs.avgTime !== null ? qs.avgTime : source.avgTime
        };
      }
      function sortChainByHealth(chain, quality = null) {
        return chain.slice().filter((x) => x && x.eligible !== false && !x.skipReason).map((h, index) => ({ h, index })).sort((a, b) => {
          const ma = chainSortMetric(a.h, quality);
          const mb = chainSortMetric(b.h, quality);
          if (Math.abs(mb.score - ma.score) > 0.05) return mb.score - ma.score;
          const dt = (ma.avgTime === null ? 9999 : ma.avgTime) - (mb.avgTime === null ? 9999 : mb.avgTime);
          if (Math.abs(dt) > 1e-3) return dt;
          return a.index - b.index;
        }).map((x) => x.h);
      }
      module.exports = {
        probeSchedule,
        PROBE_WAKE_EVERY_ROUND,
        qualityLastProbeAt,
        getSourceStats,
        computeHealthScore,
        computeQualityHealthScore,
        QUALITY_STAT_MIN_SAMPLES,
        recordRecentHealthSample,
        resetRecentHealthStats,
        RECENT_SAMPLE_WINDOW,
        RECENT_HALF_LIFE_MS,
        getHealthOffState,
        peekThrottle,
        chainSortMetric,
        sortChainByHealth,
        HEALTH_PRIOR_K,
        HEALTH_TIME_PENALTY,
        HEALTH_STREAK_STEP,
        HEALTH_STREAK_CAP
      };
    }
  });


  var require_fault_domain = __commonJS({
    "src/core/38-fault-domain.js"(exports, module) {
      var { ERROR_CODES } = require_error_codes();
      var { cfg } = require_config();
      var { logWarn } = require_log();
      var FAULT_DOMAIN_THRESHOLD = 2;
      var FAULT_DOMAIN_WINDOW_MS = 60 * 1e3;
      var FAULT_DOMAIN_COOLDOWN_MS = 5 * 60 * 1e3;
      var FAULT_DOMAIN_MAX_ENTRIES = 100;
      var faultDomainState = new Map();
      function normDomain(domain) {
        return String(domain || "").trim().toLowerCase();
      }
      function isInfrastructureFailureCode(code) {
        const c = String(code || "");
        return c === ERROR_CODES.NETWORK_ERROR || c === ERROR_CODES.NETWORK_TIMEOUT || c === ERROR_CODES.SERVER_ERROR || c === ERROR_CODES.RATE_LIMIT;
      }
      function getDomainEntry(domain, now = Date.now()) {
        const key = normDomain(domain);
        if (!key) return null;
        const st = faultDomainState.get(key);
        if (!st) return null;
        const windowMs = Math.max(1e3, Number(cfg("faultDomainWindowMs", FAULT_DOMAIN_WINDOW_MS)) || FAULT_DOMAIN_WINDOW_MS);
        st.failures = (st.failures || []).filter((x) => now - x.ts <= windowMs);
        if (st.openUntil && now >= st.openUntil) {
          st.openUntil = 0;
          st.failures = [];
        }
        if (!st.failures.length && !st.openUntil) {
          faultDomainState.delete(key);
          return null;
        }
        return st;
      }
      function isFaultDomainOpen(domain, now = Date.now()) {
        const st = getDomainEntry(domain, now);
        return !!(st && st.openUntil && now < st.openUntil);
      }
      function getFaultDomainOpenUntil(domain, now = Date.now()) {
        const st = getDomainEntry(domain, now);
        return st && st.openUntil && now < st.openUntil ? st.openUntil : null;
      }
      function recordFaultDomainFailure(sourceId, domain, code, now = Date.now()) {
        const key = normDomain(domain);
        if (!key || !sourceId || !isInfrastructureFailureCode(code)) return { opened: false, distinctSources: 0, openUntil: 0 };
        let st = faultDomainState.get(key);
        if (!st) {
          if (faultDomainState.size >= FAULT_DOMAIN_MAX_ENTRIES) {
            const oldest = faultDomainState.keys().next().value;
            if (oldest !== void 0) faultDomainState.delete(oldest);
          }
          st = { failures: [], openUntil: 0 };
          faultDomainState.set(key, st);
        }
        const windowMs = Math.max(1e3, Number(cfg("faultDomainWindowMs", FAULT_DOMAIN_WINDOW_MS)) || FAULT_DOMAIN_WINDOW_MS);
        st.failures = (st.failures || []).filter((x) => now - x.ts <= windowMs && x.sourceId !== sourceId);
        st.failures.push({ sourceId: String(sourceId), ts: now, code: String(code) });
        const distinct = new Set(st.failures.map((x) => x.sourceId)).size;
        const threshold = Math.max(2, Number(cfg("faultDomainThreshold", FAULT_DOMAIN_THRESHOLD)) || FAULT_DOMAIN_THRESHOLD);
        let opened = false;
        if (distinct >= threshold && !(st.openUntil && now < st.openUntil)) {
          const cooldown = Math.max(1e3, Number(cfg("faultDomainCooldownMs", FAULT_DOMAIN_COOLDOWN_MS)) || FAULT_DOMAIN_COOLDOWN_MS);
          st.openUntil = now + cooldown;
          opened = true;
          logWarn(`[\u6545\u969C\u57DF] ${key} \u7A97\u53E3\u5185 ${distinct} \u4E2A\u6E90\u57FA\u7840\u8BBE\u65BD\u5931\u8D25\uFF08${st.failures.map((x) => x.sourceId).join(",")}\uFF09\uFF0C\u7194\u65AD ${Math.round(cooldown / 1e3)} \u79D2`);
        }
        return { opened, distinctSources: distinct, openUntil: st.openUntil || 0 };
      }
      function recordFaultDomainSuccess(domain, sourceId = "") {
        const key = normDomain(domain);
        if (!key) return false;
        const st = faultDomainState.get(key);
        if (!st) return false;
        faultDomainState.delete(key);
        if (st.openUntil) logWarn(`[\u6545\u969C\u57DF] ${key} \u7531 ${sourceId || "\u6E90"} \u6210\u529F\u4EA4\u4ED8\u6062\u590D\uFF0C\u89E3\u9664\u7194\u65AD`);
        return true;
      }
      function getFaultDomainSnapshot() {
        const out = {};
        for (const [domain, st] of faultDomainState) {
          out[domain] = { failures: st.failures.map((x) => __spreadValues({}, x)), openUntil: st.openUntil || 0 };
        }
        return out;
      }
      function resetFaultDomains() {
        faultDomainState.clear();
      }
      module.exports = {
        FAULT_DOMAIN_THRESHOLD,
        FAULT_DOMAIN_WINDOW_MS,
        FAULT_DOMAIN_COOLDOWN_MS,
        isInfrastructureFailureCode,
        isFaultDomainOpen,
        getFaultDomainOpenUntil,
        recordFaultDomainFailure,
        recordFaultDomainSuccess,
        getFaultDomainSnapshot,
        resetFaultDomains
      };
    }
  });


  var require_url_guards = __commonJS({
    "src/core/18-url-guards.js"(exports, module) {
      var { CODE_HINT } = require_verdict();
      var { ERROR_CODES } = require_error_codes();
      var { cfg } = require_config();
      var LOSSY_URL_EXT_RE = /\.(?:mp3|m4a|aac|ogg|opus|wma)$/i;
      var { deliveryPolicies: PROVIDER_DELIVERY_POLICIES } = require_generated();
      var LOSSY_URL_GUARD_SOURCES = new Set(Object.keys(PROVIDER_DELIVERY_POLICIES || {}).filter((id) => PROVIDER_DELIVERY_POLICIES[id] && PROVIDER_DELIVERY_POLICIES[id].lossyUrlGuard === true));
      var ENCRYPTED_CONTAINER_EXT_RE = /\.(?:mflac\w*|mgg\w*|qmc\w*|tkm|mmp4|kgma?|ofl(?:_en)?)$/i;
      var DECRYPT_ACTION_RE = /(?:^|[?&])action=decrypt(?:&|#|$)/i;
      var EXACT_TRIAL_URL_RE = /(?:(?:^|[^a-z])(?:trial|audition)(?:[^a-z]|$))|(?:(?:_30|30s|short)\.(?:mp3|flac|m4a|aac)(?=$|[?#&]))/i;
      function assertNotEncryptedAudioUrl(url) {
        const raw = String(url || "");
        const pathOnly = raw.split("#")[0].split("?")[0];
        const extMatch = ENCRYPTED_CONTAINER_EXT_RE.exec(pathOnly);
        const decrypt = DECRYPT_ACTION_RE.test(raw);
        if (!extMatch && !decrypt) return;
        const kind = extMatch ? extMatch[0].slice(1) : "action=decrypt";
        const err = new Error(`${ERROR_CODES.NOT_AUDIO}: \u4E0A\u6E38\u8FD4\u56DE\u52A0\u5BC6/DRM \u5BB9\u5668\u6216\u89E3\u5BC6\u63A5\u53E3\uFF08${kind}\uFF09\uFF0C\u65E0\u6CD5\u76F4\u63A5\u4EA4\u4ED8`);
        err.code = ERROR_CODES.NOT_AUDIO;
        err.deliveryCheck = true;
        err.evidence = "strong";
        throw err;
      }
      function assertNotExactTrialUrl(url, quality) {
        if (!cfg("previewUrlPreFilter", false)) return;
        if (!EXACT_TRIAL_URL_RE.test(String(url || ""))) return;
        const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: ${CODE_HINT[ERROR_CODES.PREVIEW_FRAGMENT] || "\u8BD5\u542C\u7247\u6BB5"}\uFF08URL \u542B\u7CBE\u786E\u8BD5\u542C\u6807\u8BB0\uFF09`);
        err.code = ERROR_CODES.PREVIEW_FRAGMENT;
        err.deliveryCheck = true;
        err.evidence = "strong";
        err.fragmentUrl = url;
        err.fragmentQuality = String(quality || "128k").toLowerCase();
        err.fragmentKnownTrial = true;
        throw err;
      }
      function assertLosslessUrlNotObviousLossy(url, quality, sourceId) {
        const reqQ = String(quality || "").toLowerCase();
        if (reqQ !== "flac" && reqQ !== "flac24bit") return;
        if (!LOSSY_URL_GUARD_SOURCES.has(String(sourceId || ""))) return;
        const hostMatch = /^https?:\/\/([^/:?#]+)/i.exec(String(url || ""));
        const host = hostMatch ? hostMatch[1].toLowerCase() : "";
        if (!/(^|\.)kuwo\.cn$/.test(host)) return;
        const pathOnly = String(url || "").split("#")[0].split("?")[0];
        const m = LOSSY_URL_EXT_RE.exec(pathOnly);
        if (!m) return;
        const ext = m[0].slice(1).toLowerCase();
        const err = new Error(`${ERROR_CODES.NOT_FOUND}: \u8BF7\u6C42\u65E0\u635F(${reqQ})\u4F46\u4E0A\u6E38\u53EA\u8FD4\u56DE\u6709\u635F\u76F4\u94FE(${ext})`);
        err.code = ERROR_CODES.NOT_FOUND;
        err.lossyUrlReject = true;
        throw err;
      }
      module.exports = { assertNotEncryptedAudioUrl, assertNotExactTrialUrl, assertLosslessUrlNotObviousLossy };
    }
  });


  var require_dispatch = __commonJS({
    "src/core/19-dispatch.js"(exports, module) {
      var { verifyDelivery } = require_verify();
      var { deliveryConfidenceMap, getDeliveryMeta, setDeliveryMeta } = require_chain_misc();
      var { qualityRank, getHashOrMid } = require_match();
      var { HTTP_URL_REGEX, normalizeDeliverableUrl, parseUrlExpiresAt } = require_net();
      var { CODE_HINT, CODE_RANK, extractErrorCode, classifyQualityFailureCode, isPreviewCooldownActive } = require_verdict();
      var { createCancelToken, throwIfCanceled, raceWithCancel } = require_cancel();
      var { recordHealthEvent, healthTraceOf } = require_events();
      var { ERROR_CODES } = require_error_codes();
      var { cfg } = require_config();
      var { logInfo, logWarn, logDebug } = require_log();
      var { dep } = require_binding();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { autoOff, autoOffAt, autoOffReason, isUserEnabled } = require_source_switch();
      var { getBreaker, playDeadDeadline, playDeadQuality, playDeadStreak, resolveDeadDeadline, resolveDeadStreak } = require_breaker_state();
      var { BREAKER_COOLDOWN_MS, canExecute, isPlayDead, isResolveDead, PLAY_DEAD_STREAK, qualityLedger } = require_chain_state();
      var { boundedMapSet, deliveryQualityMap, fragmentSourceMap, FRAGMENT_SOURCE_TTL_MS, fragmentUrlMap, previewCooldownMap, inflightCount, reqTimestamps, lastUsedAt, SOURCE_MAX_CONCURRENCY, RATE_WINDOW_MS, RATE_WINDOW_MAX, fragmentHandlerSongsMap, clearPlayDeadTrials, clearResolveDeadTrials, clearResolveDead } = require_runtime_state();
      var { raceFirst } = require_race_first();
      var { recordRecentHealthSample } = require_health_score();
      var { recordFaultDomainFailure, recordFaultDomainSuccess } = require_fault_domain();
      var { assertNotEncryptedAudioUrl, assertNotExactTrialUrl, assertLosslessUrlNotObviousLossy } = require_url_guards();
      async function fallbackRace(chain, platform, songInfo, quality, deadline, opts = {}) {
        const escapeProbe = !!(opts && opts.escapeProbe === true);
        const outerCancelToken = opts && opts.cancelToken || null;
        if (outerCancelToken) {
          const { throwIfCanceled: throwIfCanceled2 } = require_cancel();
          throwIfCanceled2(outerCancelToken);
        }
        if (deadline && Date.now() >= deadline) {
          const budgetErr = new Error(`${ERROR_CODES.BUDGET_EXHAUSTED}: \u7ADE\u901F\u9884\u7B97\u8017\u5C3D\uFF08\u672C\u6863\u5DF2\u5230\u671F\uFF09\uFF0C\u8DF3\u8FC7\u672C\u6863`);
          budgetErr.code = ERROR_CODES.BUDGET_EXHAUSTED;
          budgetErr.detail = [{ source: "budget", quality, code: ERROR_CODES.BUDGET_EXHAUSTED, reason: "\u9884\u7B97\u8017\u5C3D" }];
          throw budgetErr;
        }
        const collectDetails = [];
        if (chain.length === 1) {
          logDebug(`[\u7ADE\u901F] \u5355\u94FE\u8BF7\u6C42: ${platform} ${quality} \u6E90=${chain[0].id}`);
          const budgetLeft = Math.max((Number(deadline) || Date.now() + cfg("raceBudgetMs", 12e3)) - Date.now(), 0);
          if (budgetLeft <= 0) throw Object.assign(new Error(`${ERROR_CODES.BUDGET_EXHAUSTED}: \u5355\u6E90\u8D85\u51FA\u9884\u7B97(0ms)`), { code: ERROR_CODES.BUDGET_EXHAUSTED });
          let singleTimer = null;
          const singleToken = createCancelToken();
          if (escapeProbe) singleToken.escapeProbe = true;
          const offSingleOuter = outerCancelToken ? outerCancelToken.onCancel((why) => singleToken.cancel(why || "outer_canceled")) : null;
          if (outerCancelToken && outerCancelToken.canceled) singleToken.cancel(outerCancelToken.reason || "outer_canceled");
          try {
            const url = await Promise.race([
              wrapExecute(chain[0], platform, songInfo, quality, singleToken),
              new Promise((_, reject) => {
                singleTimer = setTimeout(() => {
                  singleToken.cancel("single_budget");
                  reject(Object.assign(new Error(`${ERROR_CODES.BUDGET_EXHAUSTED}: \u5355\u6E90\u8D85\u51FA\u9884\u7B97(${Math.round(budgetLeft)}ms)`), { code: ERROR_CODES.BUDGET_EXHAUSTED }));
                }, budgetLeft);
              })
            ]);
            const meta = getDeliveryMeta(chain[0].id, platform, songInfo, quality) || {};
            const dq = meta.deliveredQuality || quality;
            return { url, source: chain[0].id, lowBitrate: !!meta.lowBitrate, qualityConfidence: meta.qualityConfidence || "", deliveredQuality: dq, exactQuality: qualityRank(dq) >= qualityRank(quality) };
          } catch (e) {
            const code = extractErrorCode(e);
            const aggErr2 = new Error(`${chain[0].name}: ${e.message}`);
            aggErr2.code = code;
            if (e && typeof e === "object") {
              for (const k of ["evidence", "fragmentUrl", "fragmentQuality", "fragmentDurationSec", "fragmentKnownTrial", "admission", "sourceId"]) {
                if (e[k] !== void 0) aggErr2[k] = e[k];
              }
            }
            aggErr2.sourceId = chain[0].id;
            collectDetails.push({ source: chain[0].id, quality, code, reason: String(e && e.message || ""), evidence: e && e.evidence || "strong" });
            aggErr2.detail = collectDetails;
            throw aggErr2;
          } finally {
            if (singleTimer) clearTimeout(singleTimer);
            if (offSingleOuter) offSingleOuter();
            singleToken.cancel("single_settled");
          }
        }
        const primary = chain.filter((h) => (h.batch || 1) === 1);
        const secondary = chain.filter((h) => (h.batch || 1) > 1);
        const launchers = [...primary, ...secondary].map((h) => ({
          handler: h,
          run: (cancelToken) => {
            if (escapeProbe) cancelToken.escapeProbe = true;
            return wrapExecute(h, platform, songInfo, quality, cancelToken).then((url) => {
              const meta = getDeliveryMeta(h.id, platform, songInfo, quality) || {};
              const dq = meta.deliveredQuality || quality;
              return { url, source: h.id, deliveredQuality: dq, exactQuality: qualityRank(dq) >= qualityRank(quality) };
            });
          }
        }));
        const batchSize = Math.min(cfg("raceBatchSize", 3), Math.max(primary.length, 1));
        const errors = [];
        const details = collectDetails;
        const attempts = [];
        const recordFail = (handlerId, q, err) => {
          const code = extractErrorCode(err);
          const evidence = err && err.evidence || "strong";
          attempts.push({ code, evidence, reason: String(err && err.message || "") });
          details.push({ source: handlerId, quality: q, code, evidence, reason: String(err && err.message || "") });
          errors.push(err.message);
        };
        try {
          const raceOpts = { batchSize, deadline, cancelToken: outerCancelToken };
          if (opts && Number(opts.matchWaitMs) > 0) raceOpts.matchWaitMs = Number(opts.matchWaitMs);
          const winner = await raceFirst(launchers, raceOpts);
          logDebug(`[\u7ADE\u901F] ${platform} ${quality} \u9996\u80DC: \u6E90=${winner && winner.source || "unknown"}`);
          return winner;
        } catch (e) {
          if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED)) throw e;
          if (e && e.allFailed && Array.isArray(e.errors)) {
            for (const err of e.errors) {
              recordFail(err.sourceId || "race", quality, err);
            }
          } else {
            recordFail("race", quality, e);
          }
        }
        const finalAdm = dep("admit")({ stage: "fallback", platform, quality, songInfo, attempts });
        const aggErr = new Error(errors.join("; "));
        aggErr.code = finalAdm.code || ERROR_CODES.NETWORK_ERROR;
        aggErr.detail = details;
        aggErr.admission = finalAdm;
        throw aggErr;
      }
      async function wrapExecute(handler, platform, songInfo, quality, cancelToken) {
        var _a;
        throwIfCanceled(cancelToken);
        const traceId = healthTraceOf(songInfo);
        const escapeProbe = !!(cancelToken && cancelToken.escapeProbe === true);
        const preGate = !escapeProbe && SOURCE_HANDLERS[handler.id] ? dep("computeEligibility")(handler.id, platform, quality, { runtime: false, consumePlayDeadTrial: false }) : { eligible: true, code: "ELIGIBLE", reason: null };
        if (!preGate.eligible) {
          recordHealthEvent({ event: "source_skip", traceId, sourceId: handler.id, platform, quality, reason: preGate.reason || "eligibility" });
          const gateErr = new Error(`${preGate.code || ERROR_CODES.RATE_LIMIT}: \u97F3\u6E90[${handler.name}]\u53D1\u8BF7\u6C42\u524D\u8D44\u683C\u5931\u6548\uFF08${preGate.reason || "eligibility"}\uFF09`);
          gateErr.code = preGate.code || ERROR_CODES.RATE_LIMIT;
          gateErr.sourceId = handler.id;
          gateErr.isThrottleSkip = true;
          throw gateErr;
        }
        const previewCoolUntil = previewCooldownMap.get(handler.id);
        if (isPreviewCooldownActive(previewCoolUntil, quality)) {
          recordHealthEvent({ event: "source_skip", traceId, sourceId: handler.id, platform, quality, reason: "preview_cooldown" });
          const coolErr = new Error(`${ERROR_CODES.RATE_LIMIT}: \u97F3\u6E90[${handler.name}]\u5224\u5B9A\u4E3A\u6E90\u7EA7\u9650\u6D41\uFF0C\u51B7\u5374\u4E2D\uFF08128k \u4FDD\u5E95\u6863\u9664\u5916\uFF09`);
          coolErr.code = ERROR_CODES.RATE_LIMIT;
          coolErr.sourceId = handler.id;
          coolErr.isThrottleSkip = true;
          throw coolErr;
        }
        if (!escapeProbe && !canExecute(handler.id, quality)) {
          recordHealthEvent({ event: "source_skip", traceId, sourceId: handler.id, platform, quality, reason: "breaker" });
          logDebug(`[\u65AD\u8DEF\u5668] ${handler.id} ${quality || "128k"} \u5904\u4E8E${((_a = (getBreaker(handler.id).byQuality[String(quality || "default")] || {}).breaker) == null ? void 0 : _a.state) || getBreaker(handler.id).state}\u72B6\u6001\uFF0C\u8DF3\u8FC7`);
          const breakerSkip = new Error(`${ERROR_CODES.RATE_LIMIT}: \u97F3\u6E90[${handler.name}]\u5DF2\u7194\u65AD`);
          breakerSkip.code = ERROR_CODES.RATE_LIMIT;
          breakerSkip.sourceId = handler.id;
          breakerSkip.isThrottleSkip = true;
          throw breakerSkip;
        }
        if (!throttleCheck(handler.id)) {
          recordHealthEvent({ event: "source_skip", traceId, sourceId: handler.id, platform, quality, reason: "local_throttle" });
          revertHalfOpenOnSkip(handler.id, quality);
          const skipErr = new Error(`${ERROR_CODES.RATE_LIMIT}: \u97F3\u6E90[${handler.name}]\u89E6\u53D1\u5E76\u53D1/\u9650\u901F\u4FDD\u62A4\uFF0C\u672C\u8F6E\u8DF3\u8FC7`);
          skipErr.code = ERROR_CODES.RATE_LIMIT;
          skipErr.sourceId = handler.id;
          skipErr.isThrottleSkip = true;
          throw skipErr;
        }
        if (SOURCE_HANDLERS[handler.id] && !escapeProbe) {
          const rd = isResolveDead(handler.id, quality, false);
          const pd = rd ? false : isPlayDead(handler.id, quality, false);
          const deadReason = rd ? "resolve-dead" : pd ? "play-dead" : null;
          if (deadReason) {
            revertHalfOpenOnSkip(handler.id, quality);
            recordHealthEvent({ event: "source_skip", traceId, sourceId: handler.id, platform, quality, reason: deadReason });
            const deadErr = new Error(`${ERROR_CODES.PLAYBACK_FAILED}: \u97F3\u6E90[${handler.name}]\u534A\u5F00\u540D\u989D\u5DF2\u88AB\u5360\u7528\uFF08${deadReason}\uFF09\uFF0C\u672C\u8F6E\u8DF3\u8FC7`);
            deadErr.code = ERROR_CODES.PLAYBACK_FAILED;
            deadErr.sourceId = handler.id;
            deadErr.isThrottleSkip = true;
            throw deadErr;
          }
          isResolveDead(handler.id, quality, true);
          isPlayDead(handler.id, quality, true);
        }
        inflightCount.set(handler.id, (inflightCount.get(handler.id) || 0) + 1);
        if (!reqTimestamps.has(handler.id)) reqTimestamps.set(handler.id, []);
        reqTimestamps.get(handler.id).push(Date.now());
        lastUsedAt.set(handler.id, Date.now());
        const startTime = Date.now();
        recordHealthEvent({ event: "source_attempt", traceId, sourceId: handler.id, platform, quality });
        try {
          const mid = getHashOrMid(songInfo);
          throwIfCanceled(cancelToken);
          const url = cancelToken ? await raceWithCancel(Promise.resolve().then(() => handler.fn(platform, mid, quality, songInfo, cancelToken)), cancelToken) : await handler.fn(platform, mid, quality, songInfo, cancelToken);
          throwIfCanceled(cancelToken);
          const finalUrl = validateUrl(url, handler.name);
          assertNotEncryptedAudioUrl(finalUrl);
          assertNotExactTrialUrl(finalUrl, quality);
          assertLosslessUrlNotObviousLossy(finalUrl, quality, handler.id);
          if (/bitrate\$[01]/i.test(finalUrl)) {
            const pvErr = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: ${CODE_HINT[ERROR_CODES.PREVIEW_FRAGMENT] || "\u8BD5\u542C\u7247\u6BB5"}\uFF08URL \u542B bitrate$0/$1 \u8BD5\u542C\u6807\u8BB0\uFF09`);
            pvErr.code = ERROR_CODES.PREVIEW_FRAGMENT;
            pvErr.deliveryCheck = true;
            pvErr.evidence = "strong";
            pvErr.fragmentUrl = finalUrl;
            pvErr.fragmentQuality = String(quality || "128k").toLowerCase();
            pvErr.fragmentKnownTrial = true;
            throw pvErr;
          }
          const verdict = await verifyDelivery(finalUrl, { platform, handlerId: handler.id, quality, songInfo, identityStrict: handler.identityStrict === true }, cancelToken);
          throwIfCanceled(cancelToken);
          if (verdict && verdict.ok === false) {
            const vErr = new Error(`${verdict.code}: ${CODE_HINT[verdict.code] || "\u4EA4\u4ED8\u6821\u9A8C\u672A\u901A\u8FC7"}\uFF08${verdict.reason}\uFF09`);
            vErr.code = verdict.code;
            vErr.deliveryCheck = true;
            vErr.evidence = verdict.evidence || "strong";
            if (verdict.code === ERROR_CODES.PREVIEW_FRAGMENT) {
              vErr.fragmentUrl = finalUrl;
              if (verdict.quality) vErr.fragmentQuality = verdict.quality;
              if (typeof verdict.realDurationSec === "number" && verdict.realDurationSec > 0) vErr.fragmentDurationSec = verdict.realDurationSec;
            }
            throw vErr;
          }
          const adm = dep("admit")({ probe: verdict, songInfo, quality });
          const realQuality = adm.quality || verdict && verdict.quality || "";
          const realConfidence = adm.qualityConfidence || verdict && verdict.qualityConfidence || "unknown";
          const unverified = !!(verdict && verdict.unverified);
          const reqQ0 = String(quality || "").toLowerCase();
          setDeliveryMeta(handler.id, platform, songInfo, reqQ0, {
            lowBitrate: !!(verdict && verdict.lowBitrate),
            qualityConfidence: realConfidence,
            unverified: !!(verdict && verdict.unverified),
            deliveredQuality: realQuality || reqQ0
          });
          const deliveryKey = `${handler.id}|${platform}|${mid}|${reqQ0}`;
          boundedMapSet(deliveryConfidenceMap, deliveryKey, realConfidence);
          if (realQuality) {
            boundedMapSet(deliveryQualityMap, deliveryKey, realQuality);
            if (realQuality !== reqQ0) {
              logInfo(`[${handler.name}] \u5B9E\u4EA4\u4ED8\u97F3\u8D28\u4E0E\u8BF7\u6C42\u6863\u4E0D\u7B26: \u8BF7\u6C42[${quality || "128k"}] \u2192 \u5B9E\u5F97[${realQuality}]\uFF08\u7F6E\u4FE1${realConfidence}\uFF09`);
            }
          } else if (unverified) {
            deliveryQualityMap.delete(deliveryKey);
            logInfo(`[${handler.name}] \u4EA4\u4ED8\u672A\u9A8C\u771F\uFF0C\u7F6E\u4FE1\u5EA6\u6807 unknown\uFF08\u4E0D\u6807\u7CBE\u786E\u6863\uFF09`);
          }
          const deliveredQuality = realQuality || String(quality || "128k").toLowerCase();
          recordSuccess(handler.id, Date.now() - startTime, deliveredQuality, { requestedQuality: quality });
          const reqQuality = String(quality || "128k").toLowerCase();
          if (deliveredQuality !== reqQuality && qualityRank(deliveredQuality) < qualityRank(reqQuality)) {
            noteQualityDowngrade(handler.id, reqQuality, deliveredQuality);
          }
          recordHealthEvent({ event: "source_result", traceId, sourceId: handler.id, platform, quality, ok: true, code: "", latencyMs: Date.now() - startTime });
          logInfo(`[${handler.name}] \u89E3\u6790\u6210\u529F: ${(songInfo == null ? void 0 : songInfo.name) || ""} \u97F3\u8D28[${quality || "128k"}]`);
          return finalUrl;
        } catch (e) {
          if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED)) {
            revertHalfOpenOnSkip(handler.id, quality);
            if (typeof e === "object") e.code = e.code || ERROR_CODES.CANCELED;
            throw e;
          }
          if (e && e.isThrottleSkip) {
            revertHalfOpenOnSkip(handler.id, quality);
            throw e;
          }
          recordHealthEvent({ event: "source_result", traceId, sourceId: handler.id, platform, quality, ok: false, code: extractErrorCode(e), latencyMs: Date.now() - startTime });
          if (escapeProbe) {
            if (e && typeof e === "object" && !e.sourceId) e.sourceId = handler.id;
            logDebug(`[\u5E94\u6025\u63A2\u6D4B] ${handler.name} \u5931\u8D25 code=${e && e.code || "?"}\uFF08\u4E0D\u6539\u8D26\u672C\uFF09`);
            throw e;
          }
          if (e && typeof e === "object" && !e.sourceId) e.sourceId = handler.id;
          logDebug(`[${handler.name}] \u5931\u8D25 code=${e.code || "?"} msg=${e.message}; \u7194\u65AD\u7C7B=${e.code === ERROR_CODES.NETWORK_TIMEOUT || e.code === ERROR_CODES.NETWORK_ERROR || e.code === ERROR_CODES.SERVER_ERROR || e.code === ERROR_CODES.RATE_LIMIT}`);
          const adm = dep("admit")({
            stage: "candidate",
            platform,
            quality,
            songInfo,
            source: handler.id,
            error: { code: extractErrorCode(e), reason: String(e && e.message || ""), evidence: e && e.evidence || "strong" }
          });
          applyAdmission(adm, { source: handler.id, quality, platform, songInfo, error: e, name: handler.name });
          throw e;
        } finally {
          inflightCount.set(handler.id, Math.max((inflightCount.get(handler.id) || 0) - 1, 0));
        }
      }
      function revertHalfOpenOnSkip(sourceId, quality) {
        const b = getBreaker(sourceId);
        const q = quality ? qualityLedger(b, quality) : null;
        if (q && q.breaker.state === "half-open") {
          q.breaker.state = "open";
          q.breaker.trialInFlight = false;
          q.breaker.lastFailureTime = Date.now();
          logWarn(`\u65AD\u8DEF\u5668[${sourceId}] ${quality} \u534A\u5F00\u8BD5\u63A2\u88AB\u672C\u5730\u62E6\u622A\uFF0C\u9000\u56DE\u7194\u65AD\u7B49\u5F85\u4E0B\u6B21\u51B7\u5374`);
        }
        if (b.state === "half-open") {
          b.state = "open";
          b.trialInFlight = false;
          b.lastFailureTime = Date.now();
          logWarn(`\u65AD\u8DEF\u5668[${sourceId}] \u534A\u5F00\u8BD5\u63A2\u88AB\u672C\u5730\u62E6\u622A\uFF0C\u9000\u56DE\u7194\u65AD\u7B49\u5F85\u4E0B\u6B21\u51B7\u5374`);
        }
        if (q) syncSourceBreaker(b);
      }
      function throttleCheck(sourceId) {
        const inflight = inflightCount.get(sourceId) || 0;
        const maxConc = cfg("maxConcurrency", SOURCE_MAX_CONCURRENCY);
        if (inflight >= maxConc) {
          logDebug(`[\u9650\u901F] ${sourceId} \u5E76\u53D1${inflight}\u2265${maxConc}\uFF0C\u672C\u8F6E\u8DF3\u8FC7`);
          return false;
        }
        const now = Date.now();
        const winMs = cfg("rateWindowMs", RATE_WINDOW_MS);
        const winMax = cfg("rateWindowMax", RATE_WINDOW_MAX);
        const ts = (reqTimestamps.get(sourceId) || []).filter((t) => now - t < winMs);
        reqTimestamps.set(sourceId, ts);
        if (ts.length >= winMax) {
          logDebug(`[\u9650\u901F] ${sourceId} ${winMs / 1e3}s\u5185${ts.length}\u6B21\u2265${winMax}\uFF0C\u672C\u8F6E\u8DF3\u8FC7`);
          return false;
        }
        return true;
      }
      function validateUrl(url, sourceName) {
        if (!url || typeof url !== "string" || !url.trim()) throw new Error(`${ERROR_CODES.NOT_FOUND}: ${sourceName}\u8FD4\u56DE\u7A7AURL`);
        const cleaned = normalizeDeliverableUrl(url);
        if (!cleaned || !HTTP_URL_REGEX.test(cleaned.trim())) throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${sourceName}\u975E\u6CD5URL\u683C\u5F0F`);
        return cleaned.trim();
      }
      function recordSuccess(sourceId, duration, quality, opts = {}) {
        const b = getBreaker(sourceId);
        const playback = opts.playback === true;
        if (!playback) {
          b.totalRequests++;
          b.totalSuccess++;
          b.totalTime += duration;
          const q = qualityLedger(b, quality);
          q.req++;
          q.success++;
          q.time += duration;
          recordRecentHealthSample(sourceId, quality, true, duration);
        }
        b.lastQuality = String(quality || "128k");
        const resetQualities = [quality];
        if (opts.requestedQuality != null && String(opts.requestedQuality).toLowerCase() !== String(quality || "").toLowerCase()) {
          resetQualities.push(opts.requestedQuality);
        }
        let recovered = false;
        for (const qKey of resetQualities) {
          const qItem = qualityLedger(b, qKey);
          if (qItem.breaker.state === "half-open" || qItem.breaker.state === "open") {
            qItem.breaker.state = "closed";
            qItem.breaker.failureCount = 0;
            qItem.breaker.trialInFlight = false;
            recovered = true;
            logWarn(`\u65AD\u8DEF\u5668[${sourceId}] ${qKey || "128k"} \u534A\u5F00\u8BD5\u63A2\u6210\u529F\uFF0C\u6062\u590D`);
          }
        }
        if (!recovered && b.state === "half-open") {
          b.state = "closed";
          b.failureCount = 0;
        }
        b.failureCount = 0;
        syncSourceBreaker(b);
        if (SOURCE_HANDLERS[sourceId] && SOURCE_HANDLERS[sourceId].faultDomain) recordFaultDomainSuccess(SOURCE_HANDLERS[sourceId].faultDomain, sourceId);
        if (autoOff[sourceId] && isUserEnabled(sourceId)) {
          delete autoOff[sourceId];
          delete autoOffReason[sourceId];
          delete autoOffAt[sourceId];
          recordHealthEvent({ event: "health_transition", sourceId, from: "AUTO_OFF", to: "ELIGIBLE", reason: "real_success" });
        }
        clearResolveDead(sourceId);
        if (opts.playback === true && (playDeadStreak.get(sourceId) || 0) > 0) {
          playDeadStreak.set(sourceId, 0);
          playDeadDeadline.delete(sourceId);
          playDeadQuality.delete(sourceId);
          clearPlayDeadTrials(sourceId);
          logWarn(`\u64AD\u653E\u6458\u9664: [${sourceId}] \u771F\u5B9E\u64AD\u653E\u6210\u529F\uFF0C\u89E3\u9664\u6458\u9664`);
        }
      }
      function noteQualityDowngrade(sourceId, requestedQuality, deliveredQuality) {
        const reqQ = String(requestedQuality || "").toLowerCase();
        const realQ = String(deliveredQuality || "").toLowerCase();
        if (!reqQ || !realQ || reqQ === realQ) return false;
        if (qualityRank(realQ) >= qualityRank(reqQ)) return false;
        const b = getBreaker(sourceId);
        const q = qualityLedger(b, reqQ);
        q.definitiveFail = (q.definitiveFail || 0) + 1;
        logInfo(`[${sourceId}] \u97F3\u8D28\u964D\u7EA7\u6837\u672C: \u8BF7\u6C42[${reqQ}] \u5B9E\u4EA4\u4ED8[${realQ}]\uFF0C\u8BE5\u6863\u786E\u5B9A\u6027\u964D\u7EA7\u7B2C ${q.definitiveFail} \u6B21`);
        return true;
      }
      function applyAdmission(adm, ctx) {
        const id = ctx && ctx.source;
        if (!adm || !id) return adm;
        const q = ctx.quality;
        const L = adm.ledger || {};
        if (adm.verdict === "PASS") {
          recordSuccess(id, Number(ctx.elapsed) || 0, q);
          return adm;
        }
        if (adm.verdict === "RATE_LIMITED") recordRateLimit(id, q, L.sourceCooldownMs);
        else if (L.health === "skip") return adm;
        else if (L.health === "hardFail") recordFailure(id, q, { playDead: L.playDead === true, resolveDead: L.resolveDead === true, code: adm.code });
        else recordBusinessFail(id, q, { code: adm.code });
        const err = ctx.error || {};
        if (adm.code === ERROR_CODES.PREVIEW_FRAGMENT) {
          rememberFragmentSource(ctx.platform, ctx.songInfo, id, q);
          if (err.fragmentUrl) {
            const fragDur = typeof err.fragmentDurationSec === "number" && err.fragmentDurationSec > 0 ? Math.round(err.fragmentDurationSec * 100) / 100 : null;
            const fragExp = parseUrlExpiresAt(err.fragmentUrl);
            boundedMapSet(
              fragmentUrlMap,
              `${ctx.platform}|${getHashOrMid(ctx.songInfo)}|${String(q || "").toLowerCase()}`,
              { url: err.fragmentUrl, quality: err.fragmentQuality || String(q || "128k").toLowerCase(), source: id, name: ctx.name, ts: Date.now(), dur: fragDur, expiresAt: fragExp > 0 ? fragExp : 0, knownTrial: err.fragmentKnownTrial === true }
            );
          }
        }
        if (adm.code === ERROR_CODES.LINK_EXPIRED) {
          const qStat = getBreaker(id).byQuality[String(q)];
          if (qStat) qStat.linkExpired = (qStat.linkExpired || 0) + 1;
        }
        return adm;
      }
      function syncSourceBreaker(b) {
        const ledgers = Object.values(b.byQuality || {}).filter((q) => q && q.breaker);
        if (!ledgers.length) return;
        const allOpen = ledgers.every((q) => q.breaker.state === "open");
        const anyHalf = ledgers.some((q) => q.breaker.state === "half-open");
        if (allOpen) {
          b.state = "open";
          b.lastFailureTime = Math.max(...ledgers.map((q) => q.breaker.lastFailureTime || 0));
        } else if (anyHalf) {
          b.state = "half-open";
        } else {
          b.state = "closed";
        }
      }
      function recordRateLimit(sourceId, quality, cooldownMs) {
        const b = getBreaker(sourceId);
        const wasSourceHalfOpen = b.state === "half-open";
        const wasSourceOpen = b.state === "open";
        const q = qualityLedger(b, quality);
        const backoff = Number(cooldownMs) > 0 ? cooldownMs : cfg("rateLimitBackoffMs", RATE_LIMIT_BACKOFF_MS);
        b.rateLimitCount = (b.rateLimitCount || 0) + 1;
        b.rateLimitUntil = Date.now() + backoff;
        if (b.rateLimitCount >= RATE_LIMIT_TRIP) b.rateLimited = true;
        q.rateLimitCount++;
        q.rateLimitUntil = Date.now() + backoff;
        if (q.rateLimitCount >= RATE_LIMIT_TRIP) q.rateLimited = true;
        if (q.breaker.state === "half-open" || b.state === "half-open") {
          q.breaker.state = "open";
          q.breaker.trialInFlight = false;
          q.breaker.lastFailureTime = Date.now();
          logWarn(`\u65AD\u8DEF\u5668[${sourceId}] \u534A\u5F00\u8BD5\u63A2\u5931\u8D25(${quality || "128k"} \u9650\u6D41429)\uFF0C\u91CD\u65B0\u7194\u65AD`);
        }
        syncSourceBreaker(b);
        if (wasSourceHalfOpen || wasSourceOpen) {
          b.state = "open";
          b.lastFailureTime = Date.now();
        }
        logDebug(`[${sourceId}] 429\u9650\u6D41\u7B2C${b.rateLimitCount}\u6B21\uFF0C\u9000\u907F${backoff / 1e3}s${b.rateLimited ? "\uFF08\u5DF2\u6807\u8BB0\u88AB\u9650\uFF09" : ""}`);
      }
      function recordFailure(sourceId, quality, opts = {}) {
        const b = getBreaker(sourceId);
        if (opts.playbackOnly === true) {
          bumpPlayDead(sourceId, quality);
          recordRecentHealthSample(sourceId, quality, false, 0);
          return;
        }
        const wasSourceHalfOpen = b.state === "half-open";
        b.totalRequests++;
        b.failureCount++;
        b.lastFailureTime = Date.now();
        recordRecentHealthSample(sourceId, quality, false, 0);
        const q = qualityLedger(b, quality);
        q.req++;
        q.fail++;
        const failureClass = classifyQualityFailureCode(opts.code);
        if (!opts.code || failureClass !== "transient" && failureClass !== "rate_limit") q.definitiveFail = (q.definitiveFail || 0) + 1;
        q.breaker.failureCount++;
        q.breaker.lastFailureTime = Date.now();
        if (opts.resolveDead === true) bumpResolveDead(sourceId);
        if (opts.playDead === true) bumpPlayDead(sourceId, quality);
        const thr = cfg("breakerThreshold", BREAKER_THRESHOLD);
        if (q.breaker.state === "half-open" || b.state === "half-open") {
          q.breaker.state = "open";
          q.breaker.trialInFlight = false;
          logWarn(`\u65AD\u8DEF\u5668[${sourceId}] ${quality || "128k"} \u534A\u5F00\u8BD5\u63A2\u5931\u8D25\uFF0C\u91CD\u65B0\u7194\u65AD`);
        } else if (q.breaker.state === "closed" && q.breaker.failureCount >= thr) {
          q.breaker.state = "open";
          logWarn(`\u65AD\u8DEF\u5668[${sourceId}] ${quality || "128k"} \u8FDE\u7EED\u5931\u8D25${thr}\u6B21\uFF0C\u7194\u65AD${cfg("breakerCooldownMs", BREAKER_COOLDOWN_MS) / 1e3}\u79D2`);
        }
        syncSourceBreaker(b);
        if (SOURCE_HANDLERS[sourceId] && SOURCE_HANDLERS[sourceId].faultDomain) recordFaultDomainFailure(sourceId, SOURCE_HANDLERS[sourceId].faultDomain, opts.code);
        if (wasSourceHalfOpen) b.state = "open";
      }
      function recordBusinessFail(sourceId, quality, opts = {}) {
        const b = getBreaker(sourceId);
        const wasSourceHalfOpen = b.state === "half-open";
        b.totalRequests++;
        b.copyrightFail = (b.copyrightFail || 0) + 1;
        const q = qualityLedger(b, quality);
        q.req++;
        q.businessFail++;
        if (opts.code && classifyQualityFailureCode(opts.code) === "delivery") q.definitiveFail = (q.definitiveFail || 0) + 1;
        if (q.breaker.state === "half-open" || b.state === "half-open") {
          q.breaker.state = "open";
          q.breaker.trialInFlight = false;
          q.breaker.lastFailureTime = Date.now();
          syncSourceBreaker(b);
          if (wasSourceHalfOpen) b.state = "open";
          logWarn(`\u65AD\u8DEF\u5668[${sourceId}] \u534A\u5F00\u8BD5\u63A2\u5931\u8D25(${quality || "128k"} \u4E1A\u52A1\u5931\u8D25)\uFF0C\u91CD\u65B0\u7194\u65AD`);
        }
      }
      function rememberFragmentSource(platform, songInfo, handlerId, quality) {
        const key = `${platform}|${getHashOrMid(songInfo)}`;
        const ts = Date.now();
        let entry = fragmentSourceMap.get(key);
        if (!entry || ts - entry.ts > FRAGMENT_SOURCE_TTL_MS) {
          entry = { sources: new Set(), bySource: new Map(), ts };
          boundedMapSet(fragmentSourceMap, key, entry);
        }
        entry.ts = ts;
        entry.sources.add(handlerId);
        const qs = entry.bySource.get(handlerId) || new Set();
        qs.add(String(quality || "128k").toLowerCase());
        entry.bySource.set(handlerId, qs);
        const midKey = `${platform}|${getHashOrMid(songInfo)}`;
        let hEntry = fragmentHandlerSongsMap.get(handlerId);
        if (!hEntry || ts - hEntry.ts > FRAGMENT_SOURCE_TTL_MS) {
          hEntry = { mids: new Set(), ts };
          boundedMapSet(fragmentHandlerSongsMap, handlerId, hEntry);
        }
        hEntry.ts = ts;
        if (qs.size >= 1) hEntry.mids.add(midKey);
        if (hEntry.mids.size >= 2) {
          const songCount = hEntry.mids.size;
          hEntry.mids.clear();
          previewCooldownMap.set(handlerId, ts + PREVIEW_COOLDOWN_MS);
          logWarn(`[${handlerId}] \u8FDE\u7EED ${songCount} \u9996\u4E0D\u540C\u6B4C\u5747\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5 \u2192 \u5224\u5B9A\u6E90\u7EA7\u9650\u6D41\uFF0C\u51B7\u5374 ${Math.round(PREVIEW_COOLDOWN_MS / 6e4)} \u5206\u949F\u5E76\u8F6C\u8DE8\u5E73\u53F0`);
        }
      }
      var RATE_LIMIT_BACKOFF_MS = 3e4;
      var RATE_LIMIT_TRIP = 3;
      function bumpPlayDead(sourceId, quality) {
        const q = String(quality || "").toLowerCase();
        const first = playDeadQuality.get(sourceId);
        if (!first) {
          if (q) playDeadQuality.set(sourceId, q);
        } else if (q && first !== q) playDeadQuality.set(sourceId, "*");
        playDeadStreak.set(sourceId, (playDeadStreak.get(sourceId) || 0) + 1);
        if (playDeadStreak.get(sourceId) >= PLAY_DEAD_STREAK) {
          playDeadDeadline.set(sourceId, Date.now());
          clearPlayDeadTrials(sourceId);
        }
        if (isPlayDead(sourceId)) logWarn(`\u64AD\u653E\u6458\u9664: [${sourceId}] \u8FDE\u7EED${PLAY_DEAD_STREAK}\u6B21\u64AD\u653E\u5931\u8D25\uFF0C\u5DF2\u4ECE\u7ADE\u901F\u94FE\u6458\u9664(${Math.round(cfg("playDeadReviveMs", 5 * 60 * 1e3) / 6e4)}\u5206\u949F\u540E\u534A\u5F00\u8BD5\u63A2\u81EA\u52A8\u590D\u6D3B)`);
      }
      function bumpResolveDead(sourceId) {
        resolveDeadStreak.set(sourceId, (resolveDeadStreak.get(sourceId) || 0) + 1);
        if (resolveDeadStreak.get(sourceId) >= PLAY_DEAD_STREAK) {
          resolveDeadDeadline.set(sourceId, Date.now());
          clearResolveDeadTrials(sourceId);
        }
        if (isResolveDead(sourceId)) logWarn(`\u53D6\u94FE\u6458\u9664: [${sourceId}] \u8FDE\u7EED${PLAY_DEAD_STREAK}\u6B21\u53D6\u94FE/\u51C6\u5165\u5931\u8D25\uFF0C\u5DF2\u4ECE\u7ADE\u901F\u94FE\u6458\u9664(${Math.round(cfg("playDeadReviveMs", 5 * 60 * 1e3) / 6e4)}\u5206\u949F\u540E\u534A\u5F00\u8BD5\u63A2\u81EA\u52A8\u590D\u6D3B)`);
      }
      var BREAKER_THRESHOLD = 3;
      var PREVIEW_COOLDOWN_MS = 3e5;
      module.exports = {
        fallbackRace,
        wrapExecute,
        raceFirst,
        revertHalfOpenOnSkip,
        throttleCheck,
        inflightCount,
        reqTimestamps,
        lastUsedAt,
        validateUrl,
        recordSuccess,
        noteQualityDowngrade,
        applyAdmission,
        syncSourceBreaker,
        SOURCE_MAX_CONCURRENCY,
        RATE_WINDOW_MS,
        RATE_WINDOW_MAX,
        recordRateLimit,
        recordFailure,
        recordBusinessFail,
        rememberFragmentSource,
        RATE_LIMIT_BACKOFF_MS,
        RATE_LIMIT_TRIP,
        bumpPlayDead,
        bumpResolveDead,
        BREAKER_THRESHOLD,
        fragmentHandlerSongsMap,
        PREVIEW_COOLDOWN_MS
      };
    }
  });


  var require_kuwo_official = __commonJS({
    "src/core/24-kuwo-official.js"(exports, module) {
      var { httpRequest, HTTP_URL_REGEX, setCachedUrl, buildCacheKey } = require_net();
      var { KUWO_CONVERT_API } = require_vendors();
      var { kuwoUnescape } = require_vendors();
      var { ERROR_CODES } = require_error_codes();
      var { artistMatch, normalizeKeyword, titleMatch } = require_match();
      var { KUWO_SEARCH_API } = require_vendors();
      var { TIMEOUT_CONFIG, getMobileUserAgent, httpRequestWithRetry } = require_net();
      var { request } = require_host();
      async function kuwoOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        if (platform !== "kw") throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u6211\u5B98\u65B9\u4EC5\u652F\u6301kw\u5E73\u53F0`);
        if (!(songInfo == null ? void 0 : songInfo.name)) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u6211\u5B98\u65B9\u9700\u8981\u6B4C\u66F2\u540D`);
        const targetName = normalizeKeyword(songInfo.name);
        const items = await kuwoOfficialSearch(`${songInfo.name} ${songInfo.singer || ""}`.trim(), 10, cancelToken);
        if (!items.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u6211\u5B98\u65B9\u641C\u7D22\u65E0\u7ED3\u679C`);
        let match = null;
        if (targetName) {
          const exact = items.filter((item) => normalizeKeyword(item.name) === targetName);
          match = songInfo.singer && exact.find((item) => artistMatch(songInfo.singer, item.singer)) || exact[0] || null;
          if (!match && targetName.length >= 2) {
            const contains = items.filter((item) => {
              const n = normalizeKeyword(item.name);
              return n && n.includes(targetName);
            });
            match = songInfo.singer && contains.find((item) => artistMatch(songInfo.singer, item.singer)) || contains[0] || null;
          }
        }
        if (!match) match = items[0];
        if (!titleMatch(match.name, songInfo.name) || songInfo.singer && !artistMatch(songInfo.singer, match.singer)) {
          throw new Error(`${ERROR_CODES.MISMATCH}: \u9177\u6211\u5B98\u65B9\u5339\u914D\u7ED3\u679C\u4E0E\u76EE\u6807\u6B4C\u66F2\u4E0D\u7B26`);
        }
        const url = await kuwoOfficialConvert(match.rid, cancelToken);
        return url;
      }
      async function kuwoOfficialSearch(keyword, rn = 10, cancelToken = null) {
        const url = `${KUWO_SEARCH_API}?client=kt&all=${encodeURIComponent(keyword)}&pn=0&rn=${rn}&ft=music&rformat=json&encoding=utf8`;
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent() },
          timeout: TIMEOUT_CONFIG.search,
          cancelToken
        });
        const raw = typeof res.body === "string" ? res.body : String(res.body || "");
        let parsed = res.body && typeof res.body === "object" ? res.body : null;
        if (!parsed) {
          try {
            parsed = JSON.parse(raw);
          } catch (e) {
          }
          if (!parsed) {
            const cleaned = raw.replace(/'/g, '"');
            try {
              parsed = JSON.parse(cleaned);
            } catch (e) {
            }
          }
        }
        if (parsed && Array.isArray(parsed.abslist)) {
          return parsed.abslist.map((item) => ({
            rid: String(item.MP3RID || "").replace("MP3_", ""),
            name: kuwoUnescape(item.NAME),
            singer: kuwoUnescape(item.ARTIST),
            duration: Number(item.DURATION) || 0
          })).filter((i) => i.rid);
        }
        const items = [];
        const blockRe = /\{'MP3RID':'MP3_(\d+)'/g;
        let m;
        while (m = blockRe.exec(raw)) {
          items.push({ rid: m[1], name: "", singer: "", duration: 0 });
        }
        return items;
      }
      async function kuwoOfficialConvert(rid, cancelToken = null) {
        if (!rid) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u6211\u5B98\u65B9\u7F3A\u5C11rid`);
        const url = `${KUWO_CONVERT_API}?type=convert_url&rid=${encodeURIComponent(rid)}&format=mp3&response=url`;
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent() },
          timeout: TIMEOUT_CONFIG.parse,
          cancelToken
        });
        const text = typeof res.body === "string" ? res.body.trim() : String(res.body || "").trim();
        if (!text || text === "refuse request!" || !HTTP_URL_REGEX.test(text)) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u6211\u5B98\u65B9convert_url\u672A\u8FD4\u56DE\u94FE\u63A5`);
        }
        return text;
      }
      module.exports = {
        kuwoOfficialGetUrl,
        kuwoOfficialSearch,
        kuwoOfficialConvert
      };
    }
  });


  var require_cross_search = __commonJS({
    "src/core/21-cross-search.js"(exports, module) {
      var { crossSearchEndpoints } = require_generated();
      var { artistMatch, identityNormalize, normalizeDurationSec } = require_match();
      var { httpRequestWithRetry, getMobileUserAgent } = require_net();
      var { cfg } = require_config();
      var { kuwoOfficialSearch } = require_kuwo_official();
      async function resolveCrossPlatformCandidate(platform, songInfo, cancelToken = null) {
        const list = await crossSearchPlatform(platform, songInfo, cancelToken);
        return pickCrossCandidate(list, songInfo);
      }
      async function crossSearchPlatform(platform, songInfo, cancelToken = null) {
        var _a, _b, _c;
        const query = buildCrossSearchQuery(songInfo);
        if (!query) return [];
        const timeout = cfg("crossPlatformSearchTimeoutMs", 3e3);
        if (platform === "tx") {
          const url = `${crossSearchEndpoints.tx}?w=${encodeURIComponent(query)}&format=json&n=10&p=1`;
          const res = await httpRequestWithRetry(url, {
            method: "GET",
            headers: { "Referer": "https://y.qq.com/", "User-Agent": getMobileUserAgent() },
            timeout,
            cancelToken
          });
          const body = parseJsonBody(res.body);
          const list = ((_b = (_a = body == null ? void 0 : body.data) == null ? void 0 : _a.song) == null ? void 0 : _b.list) || [];
          return list.map(normalizeQQCandidate).filter(Boolean);
        }
        if (platform === "wy") {
          const url = `${crossSearchEndpoints.wy}?s=${encodeURIComponent(query)}&type=1&limit=10&offset=0`;
          const res = await httpRequestWithRetry(url, {
            method: "GET",
            headers: { "Referer": "https://music.163.com/", "User-Agent": getMobileUserAgent() },
            timeout,
            cancelToken
          });
          const body = parseJsonBody(res.body);
          const list = ((_c = body == null ? void 0 : body.result) == null ? void 0 : _c.songs) || (body == null ? void 0 : body.songs) || [];
          return list.map(normalizeWYCandidate).filter(Boolean);
        }
        if (platform === "kw") {
          const list = await kuwoOfficialSearch(query, 10, cancelToken);
          return list.map(normalizeKWCandidate).filter(Boolean);
        }
        return [];
      }
      function pickCrossCandidate(list, target) {
        if (!Array.isArray(list) || !list.length) return null;
        let best = null;
        let bestScore = -1;
        for (const cand of list) {
          const s = scoreCrossCandidate(cand, target);
          if (s > bestScore) {
            best = cand;
            bestScore = s;
          }
        }
        return bestScore >= 0 ? best : null;
      }
      function buildCrossSearchQuery(songInfo) {
        const rawName = String((songInfo == null ? void 0 : songInfo.name) || "").replace(/\([^)]*\)/g, " ").replace(/（[^）]*）/g, " ").trim() || String((songInfo == null ? void 0 : songInfo.name) || "");
        const rawSinger = String((songInfo == null ? void 0 : songInfo.singer) || "").replace(/\([^)]*\)/g, " ").replace(/（[^）]*）/g, " ").trim();
        const firstSinger = rawSinger.split(/\s*[\/、,&;|]\s*/)[0] || rawSinger;
        return `${rawName} ${firstSinger}`.trim();
      }
      function parseJsonBody(body) {
        if (body && typeof body === "object") return body;
        if (typeof body !== "string") return {};
        try {
          return JSON.parse(body);
        } catch (e) {
          return {};
        }
      }
      function normalizeQQCandidate(item) {
        var _a;
        if (!item) return null;
        const singer = Array.isArray(item.singer) ? item.singer.map((x) => (x == null ? void 0 : x.name) || "").filter(Boolean).join(" & ") : item.singer || "";
        const mid = item.songmid || item.mid || "";
        if (!mid) return null;
        return {
          platform: "tx",
          id: mid,
          songmid: mid,
          name: item.songname || item.name || "",
          singer,
          album: item.albumname || ((_a = item.album) == null ? void 0 : _a.name) || "",
          duration: normalizeDurationSec(item.interval || item.duration)
        };
      }
      function normalizeWYCandidate(item) {
        var _a;
        if (!item) return null;
        const id = item.id || item.songId || "";
        if (!id) return null;
        const singer = Array.isArray(item.artists) ? item.artists.map((x) => (x == null ? void 0 : x.name) || "").filter(Boolean).join(" & ") : item.singer || item.artist || "";
        const album = ((_a = item.album) == null ? void 0 : _a.name) || item.albumName || item.album || "";
        return {
          platform: "wy",
          id,
          songmid: id,
          name: item.name || item.songName || "",
          singer,
          album,
          duration: normalizeDurationSec(item.duration)
        };
      }
      function normalizeKWCandidate(item) {
        if (!item || !item.rid) return null;
        return {
          platform: "kw",
          id: item.rid,
          rid: item.rid,
          name: item.name || "",
          singer: item.singer || "",
          album: item.album || "",
          duration: normalizeDurationSec(item.duration)
        };
      }
      function scoreCrossCandidate(cand, target) {
        var _a, _b;
        const tn = identityNormalize(target == null ? void 0 : target.name);
        const cn = identityNormalize(cand == null ? void 0 : cand.name);
        if (!tn || !cn) return -1;
        let score = 0;
        if (tn === cn) score += 6;
        else if (strictTitleMatch(target == null ? void 0 : target.name, cand == null ? void 0 : cand.name)) score += 4;
        else return -1;
        const ta = identityNormalize(target == null ? void 0 : target.singer);
        const ca = identityNormalize(cand == null ? void 0 : cand.singer);
        if (ta && !ca) return -1;
        if (ta && ca) {
          if (!artistMatch(target == null ? void 0 : target.singer, cand == null ? void 0 : cand.singer)) return -1;
          score += 4;
        }
        const td = normalizeDurationSec((_b = (_a = target == null ? void 0 : target.duration) != null ? _a : target == null ? void 0 : target.interval) != null ? _b : target == null ? void 0 : target.songDuration);
        const cd = normalizeDurationSec(cand == null ? void 0 : cand.duration);
        if (td && cd) {
          const diff = Math.abs(td - cd);
          if (diff > 5) return -1;
          score += diff === 0 ? 3 : diff <= 2 ? 2 : 1;
        }
        if (!crossVariantCompatible(target == null ? void 0 : target.name, cand == null ? void 0 : cand.name)) return -1;
        const talb = identityNormalize((target == null ? void 0 : target.albumName) || (target == null ? void 0 : target.album));
        const calb = identityNormalize(cand == null ? void 0 : cand.album);
        if (talb && calb && talb === calb) score += 1;
        return score;
      }
      function strictTitleMatch(target, candidate) {
        const t = identityNormalize(target);
        const c = identityNormalize(candidate);
        if (!t || !c) return false;
        if (t === c) return true;
        return (t.includes(c) || c.includes(t)) && Math.min(t.length, c.length) >= 4;
      }
      function crossVariantCompatible(targetName, candidateName) {
        const targetWords = crossVariantWords(targetName);
        return crossVariantWords(candidateName).every((w) => targetWords.indexOf(w) >= 0);
      }
      function crossVariantWords(name) {
        const m = String(name || "").match(new RegExp(CROSS_VARIANT_RE.source, "gi"));
        return m ? m.map((x) => x.toLowerCase()) : [];
      }
      var CROSS_VARIANT_RE = /(remix|dj|伴奏|翻唱|cover|live|现场|instrumental|纯音乐|节奏|加速|慢速|片段|试听|demo|preview|teaser|版)/i;
      module.exports = {
        resolveCrossPlatformCandidate,
        crossSearchPlatform,
        pickCrossCandidate,
        buildCrossSearchQuery,
        parseJsonBody,
        normalizeQQCandidate,
        normalizeWYCandidate,
        normalizeKWCandidate,
        scoreCrossCandidate,
        strictTitleMatch,
        crossVariantCompatible,
        crossVariantWords,
        CROSS_VARIANT_RE
      };
    }
  });


  var require_delivery = __commonJS({
    "src/core/41-delivery.js"(exports, module) {
      var { deliveryPlatform: GENERATED_DELIVERY_PLATFORM } = require_generated();
      var { parseUrlExpiresAt } = require_net();
      function actualDeliveryPlatform(sourceId, requestedPlatform) {
        return DELIVERY_PLATFORM_OVERRIDE[sourceId] || requestedPlatform;
      }
      var DELIVERY_PLATFORM_OVERRIDE = Object.freeze(__spreadValues({}, GENERATED_DELIVERY_PLATFORM));
      function finalizeDelivery(result, requestedPlatform, explicitMode) {
        if (!result || typeof result !== "object") return result;
        const out = __spreadValues({}, result);
        const sp = out.sourcePlatform || actualDeliveryPlatform(out.subSource, requestedPlatform);
        if (sp) out.sourcePlatform = sp;
        const cross = !!(requestedPlatform && sp && sp !== requestedPlatform);
        out.crossPlatform = cross;
        if (cross) {
          const mode = explicitMode || out.fallback && out.fallback.mode || (DELIVERY_PLATFORM_OVERRIDE[out.subSource] ? "source-internal" : "shared-chain");
          out.fallback = Object.assign({ from: requestedPlatform, to: sp }, out.fallback || {}, { mode });
        }
        let parsedExp = null;
        if (out.expiresAt === void 0) {
          parsedExp = parseUrlExpiresAt(out.url);
          out.expiresAt = parsedExp > 0 ? parsedExp : 0;
        } else {
          const n = Number(out.expiresAt);
          out.expiresAt = Number.isFinite(n) && n > 0 ? n : 0;
        }
        if (out.verified === void 0) out.verified = true;
        else out.verified = out.verified === true;
        if (out.cacheable === void 0) out.cacheable = true;
        else out.cacheable = out.cacheable !== false;
        if (out.fragment === true || parsedExp === -1) out.cacheable = false;
        return out;
      }
      module.exports = { actualDeliveryPlatform, DELIVERY_PLATFORM_OVERRIDE, finalizeDelivery };
    }
  });


  var require_chain = __commonJS({
    "src/core/22-chain.js"(exports, module) {
      var { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require_provider_meta();
      var { wrapExecute, recordFailure } = require_dispatch();
      var { throwIfCanceled } = require_cancel();
      var { PLATFORM_QUALITIES, QUALITY_CEILING_TTL_MS, QUALITY_PRIORITY, flattenSongInfo, getHashOrMid, getQualityCeiling, getQualityCeilingBySource, qualityCeilingBySourceMap, qualityCeilingMap, qualityRank, normalizeDurationSec } = require_match();
      var { ERROR_CODES } = require_error_codes();
      var { resolveCrossPlatformCandidate } = require_cross_search();
      var { LOG_DEBUG, logDebug, logInfo, logWarn } = require_log();
      var { isFaultDomainOpen, getFaultDomainOpenUntil } = require_fault_domain();
      var { extractErrorCode, verdictOfCode, admissionLedger, adjudicateAttempts, allFailCacheTtl, evaluateFragmentFallback, isDefinitiveNoMatch, isPreviewCooldownActive, qualityCeilingReasonForCodes, QUALITY_CEILING_TTL_BY_REASON, shouldFilterKnownFragmentSources } = require_verdict();
      var { CROSS_PLATFORM_NAMES } = require_vendors();
      var { FAIL_CACHE_TTL_MS, buildCacheKey, getCachedUrl, getFailCachedEntry, parseUrlExpiresAt, setCachedUrl, setFailCached, successCache } = require_net();
      var { cfg } = require_config();
      var { headerEvidence, isFragmentInfo, originalDurationSec, qualityConfidenceOf, qualityFromDelivery, verifyDelivery } = require_verify();
      var { QUALITY_FIRST, buildQualityChain, getDeliveryConfidence, getDeliveryMeta } = require_chain_misc();
      var { sortChainByHealth } = require_health_score();
      var { fallbackRace } = require_dispatch();
      var { actualDeliveryPlatform, DELIVERY_PLATFORM_OVERRIDE, finalizeDelivery } = require_delivery();
      var { kindOf, mediaEnvelopeErrorCode, sniffAudioBytes, toBytes, totalBytesOf } = require_media();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { effectiveEnabled, isUserEnabled, manualOff, autoOff, autoOffAt } = require_source_switch();
      var { fragmentUrlMap, fragmentSourceMap, FRAGMENT_SOURCE_TTL_MS, coldStartWarmAt, boundedMapSet, probeState } = require_runtime_state();
      var { getBreaker, playDeadDeadline, resolveDeadDeadline, qualityShortCircuitKey, qualitySkipProbeAt } = require_breaker_state();
      var { isResolveDead, isPlayDead, BREAKER_COOLDOWN_MS, canExecute, isQualityHopeless, previewCooldownMap, deliveryQualityMap, PLAY_DEAD_STREAK, RESOLVE_DEAD_TRIAL_TTL_MS, PLAY_DEAD_TRIAL_TTL_MS, qualityLedger, countActiveQualitySources } = require_chain_state();
      var TRANSIENT_QUALITY_SKIP_CODES = new Set([
        ERROR_CODES.NETWORK_ERROR,
        ERROR_CODES.NETWORK_TIMEOUT,
        ERROR_CODES.RATE_LIMIT,
        ERROR_CODES.SERVER_ERROR
      ]);
      var EMERGENCY_ESCAPE_REASONS = new Set(["open", "resolve-dead", "play-dead"]);
      var EMERGENCY_PROBE_COOLDOWN_MS = 3e4;
      var emergencyProbeAt = new Map();
      async function tryCrossPlatformFallback(primaryPlatform, songInfo, quality, primaryErr, traceId, cancelToken = null) {
        throwIfCanceled(cancelToken);
        if (primaryPlatform === "au") throw primaryErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u8DE8\u5E73\u53F0\u4E0D\u515C\u5E95 au`);
        const targets = CROSS_PLATFORM_ORDER.filter((p) => p !== primaryPlatform && PLATFORM_QUALITIES[p]);
        if (!targets.length) throw primaryErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u65E0\u8DE8\u5E73\u53F0\u76EE\u6807`);
        let lastErr = null;
        let noCandidateCount = 0;
        let hadUncertain = false;
        for (const target of targets) {
          throwIfCanceled(cancelToken);
          let candidate = null;
          try {
            candidate = await resolveCrossPlatformCandidate(target, songInfo, cancelToken);
          } catch (e) {
            lastErr = e;
            if (!isDefinitiveNoMatch(e)) hadUncertain = true;
            logDebug(`[\u8DE8\u5E73\u53F0] ${primaryPlatform}\u2192${target} \u641C\u7D22\u5931\u8D25: ${e.code || "?"} ${e.message}`);
            continue;
          }
          if (!candidate) {
            noCandidateCount++;
            logDebug(`[\u8DE8\u5E73\u53F0] ${primaryPlatform}\u2192${target} \u65E0\u4E25\u683C\u5339\u914D\u5019\u9009`);
            continue;
          }
          const targetInfo = buildCrossTargetInfo(candidate, songInfo, target);
          logInfo(`[\u8DE8\u5E73\u53F0] ${primaryPlatform}\u2192${target} \u547D\u4E2D: ${candidate.name} / ${candidate.singer} / ${candidate.duration || "?"}s (${candidate.id})`);
          try {
            const r = await getUrlWithFallback(target, targetInfo, quality, cancelToken);
            return finalizeDelivery(__spreadProps(__spreadValues({}, r), {
              sourcePlatform: r.sourcePlatform || target,
              fallback: { from: primaryPlatform, reason: extractErrorCode(primaryErr) || "FAILED", matched: candidate.id, mode: "shared-chain" }
            }), primaryPlatform, "shared-chain");
          } catch (e) {
            lastErr = e;
            if (!isDefinitiveNoMatch(e)) hadUncertain = true;
            logDebug(`[\u8DE8\u5E73\u53F0] ${primaryPlatform}\u2192${target} \u76EE\u6807\u94FE\u5931\u8D25: ${e.code || "?"} ${e.message}`);
          }
        }
        const primaryCode = extractErrorCode(primaryErr);
        const primaryUncertain = primaryCode === ERROR_CODES.NETWORK_TIMEOUT || primaryCode === ERROR_CODES.NETWORK_ERROR;
        const primaryCatalogMiss = primaryCode === ERROR_CODES.NOT_FOUND || primaryCode === ERROR_CODES.MISMATCH;
        if (primaryCatalogMiss && !primaryUncertain && noCandidateCount === targets.length && !hadUncertain) {
          const e = new Error(`${ERROR_CODES.NOT_FOUND}: \u4E3B\u5E73\u53F0${primaryCode || "\u5931\u8D25"}\uFF0C\u8DE8\u5E73\u53F0\u5747\u65E0\u4E25\u683C\u5339\u914D\uFF08${targets.map((p) => CROSS_PLATFORM_NAMES[p] || p).join("/")}\uFF09`);
          e.code = ERROR_CODES.NOT_FOUND;
          e.detail = [{ source: "cross-platform", code: ERROR_CODES.NOT_FOUND, reason: "\u65E0\u6B4C\u540D+\u6B4C\u624B+\u65F6\u957F\u4E25\u683C\u5339\u914D" }];
          throw e;
        }
        throw primaryErr || lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u8DE8\u5E73\u53F0\u5747\u5931\u8D25`);
      }
      var CROSS_PLATFORM_ORDER = ["tx", "wy", "kw"];
      function buildCrossTargetInfo(candidate, original, targetPlatform) {
        var _a, _b;
        const info = {
          name: candidate.name || original.name,
          singer: candidate.singer || original.singer,
          albumName: candidate.album || original.albumName || original.album || "",
          duration: candidate.duration || normalizeDurationSec((_b = (_a = original.duration) != null ? _a : original.interval) != null ? _b : original.songDuration),
          source: targetPlatform,

          meta: { crossPlatformFrom: original.source }
        };
        if (targetPlatform === "tx") info.songmid = candidate.songmid || candidate.id;
        if (targetPlatform === "wy") {
          info.id = candidate.id;
          info.songmid = candidate.songmid || candidate.id;
        }
        if (targetPlatform === "kw") {
          info.id = candidate.rid || candidate.id;
          info.rid = candidate.rid || candidate.id;
        }
        return info;
      }
      async function getUrlWithFallback(platform, songInfo, quality, cancelToken = null, opts = null) {
        var _a, _b, _c;
        if (!platform || typeof platform !== "string" || !PLATFORM_QUALITIES[platform]) {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u65E0\u6548\u7684\u5E73\u53F0\u53C2\u6570`);
        }
        throwIfCanceled(cancelToken);
        if (!songInfo || typeof songInfo !== "object") {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u65E0\u6548\u7684\u6B4C\u66F2\u4FE1\u606F`);
        }
        songInfo = flattenSongInfo(songInfo);
        const cacheKey = buildCacheKey(platform, songInfo, quality);
        let matchedCacheKey = cacheKey;
        const cached = getCachedUrl(cacheKey);
        const cachedSourceDisabled = !!(cached && cached.url && cached.source && (!effectiveEnabled(cached.source) || manualOff[cached.source]));
        if (cachedSourceDisabled) {
          logInfo(`[\u7F13\u5B58\u5931\u6548] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u7F13\u5B58\u6765\u81EA\u5DF2\u5173\u95ED\u6E90 ${cached.source}\uFF0C\u4E22\u5F03\u5E76\u91CD\u65B0\u89E3\u6790`);
          successCache.delete(matchedCacheKey);
        }
        if (cached && cached.url && !cachedSourceDisabled) {
          let cacheOk = true;
          let realQ = "";
          let cachedLow = !!cached.lowBitrate;
          let cachedConf = cached.qualityConfidence || "unknown";
          let cacheUnverified = false;
          const CACHE_FRESH_VERIFY_MS = 60 * 1e3;
          const cachedSlotQ = String(cached.quality || quality || "128k").toLowerCase();
          const cachedVerifiedAt = Number(cached.verifiedAt) || 0;
          const cachedExpiresAt = Number(cached.expiresAt) || 0;
          const freshExactHit = cfg("verifyOnCacheHit", true) && cachedVerifiedAt > 0 && Date.now() - cachedVerifiedAt >= 0 && Date.now() - cachedVerifiedAt < CACHE_FRESH_VERIFY_MS && cached.verified !== false && cachedConf === "exact" && cachedSlotQ === String(quality || "128k").toLowerCase() && !(cachedExpiresAt > 0 && cachedExpiresAt - Date.now() <= 3e4);
          if (freshExactHit) {
            logDebug(`[\u7F13\u5B58\u6821\u9A8C] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u97F3\u8D28[${quality || "128k"}] \u521A\u9A8C\u771F exact ${Math.round((Date.now() - cachedVerifiedAt) / 1e3)}s\uFF0C60s \u5185\u514D\u4E8C\u6B21\u63A2\u9488`);
          } else if (cfg("verifyOnCacheHit", true)) {
            try {
              const v = await verifyDelivery(cached.url, { platform, handlerId: cached.source || "", quality: cached.quality || quality, songInfo, identityStrict: !!(cached.source && SOURCE_HANDLERS[cached.source] && SOURCE_HANDLERS[cached.source].identityStrict) });
              if (v && v.ok === false) {
                cacheOk = false;
                logWarn(`[\u7F13\u5B58\u6821\u9A8C] \u5185\u5BB9\u4E0D\u5408\u683C(${v.code})\uFF0C\u6E05\u9664\u8BE5\u6761\u5E76\u91CD\u65B0\u89E3\u6790: ${(songInfo == null ? void 0 : songInfo.name) || ""} \u97F3\u8D28[${quality || "128k"}]`);
              } else {
                if (v && v.unverified) cacheUnverified = true;
                if (v && v.quality) realQ = String(v.quality).toLowerCase();
                if (v && v.lowBitrate) cachedLow = true;
                if (v && v.qualityConfidence) cachedConf = v.qualityConfidence;
              }
            } catch (e) {
              cacheOk = false;
              logDebug(`[\u7F13\u5B58\u6821\u9A8C] \u6821\u9A8C\u5F02\u5E38(${e.code || "?"})\uFF0C\u6E05\u9664\u8BE5\u6761: ${e.message}`);
            }
          }
          if (cacheOk) {
            const slotQ = String(cached.quality || quality || "128k").toLowerCase();
            const tagQ = realQ || slotQ;
            if (realQ && realQ !== slotQ) {
              cacheOk = false;
              logInfo(`[\u7F13\u5B58\u6821\u9A8C] \u69FD\u4F4D[${slotQ}]\u4E0E\u5B9E\u4EA4\u4ED8[${realQ}]\u4E0D\u4E00\u81F4\uFF0C\u6E05\u9664\u8BE5\u6761\u5E76\u91CD\u65B0\u89E3\u6790: ${(songInfo == null ? void 0 : songInfo.name) || ""}`);
            } else if (cacheUnverified) {
              cachedConf = "unknown";
              logInfo(`[\u7F13\u5B58\u6821\u9A8C] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u9A8C\u771F\u672A\u5B9A\u8BBA\uFF0C\u6309\u672A\u77E5\u7F6E\u4FE1\u5EA6\u8FD4\u56DE\u7F13\u5B58\u4E14\u4E0D\u6807\u7CBE\u786E\u6863`);
            } else {
            }
            if (cacheOk) {
              return finalizeDelivery({ url: cached.url, type: tagQ, subSource: cached.source || "", subSourceName: ((_a = SOURCE_HANDLERS[cached.source]) == null ? void 0 : _a.name) || "", sourcePlatform: actualDeliveryPlatform(cached.source, cached.platform || platform), lowBitrate: cachedLow, qualityConfidence: cachedConf || "unknown", expiresAt: Number(cached.expiresAt) || 0, verified: !cacheUnverified && cached.verified !== false, cacheable: true }, platform);
            }
          }
          successCache.delete(cacheKey);
        }
        const failKey = buildCacheKey(`fail_${platform}`, songInfo, quality);
        const failEntry = getFailCachedEntry(failKey);
        if (failEntry) {
          logDebug(`\u5931\u8D25\u7F13\u5B58\u547D\u4E2D[${platform}] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u97F3\u8D28${quality || "128k"}\uFF0C\u8DF3\u8FC7\u91CD\u590D\u8BF7\u6C42`);
          const cachedCode = failEntry.code || ERROR_CODES.NOT_FOUND;
          const hitErr = new Error(`${cachedCode}: \u8BE5\u8BF7\u6C42\u5DF2\u77E5\u5931\u8D25(\u7F13\u5B58\u4E2D)\uFF0C\u8DF3\u8FC7\u91CD\u590D\u8BF7\u6C42`);
          hitErr.code = cachedCode;
          hitErr.fromFailCache = true;
          hitErr.failCode = cachedCode;
          throw hitErr;
        }
        if (cfg("coldStartWarmEnabled", true)) warmUpColdStartSources(platform);
        const errors = [];
        const details = [];
        let lastFailCode = ERROR_CODES.NETWORK_ERROR;
        let localProtect = false;
        const attempts = [];
        const transientFailedSources = new Set();
        const noteTransientSource = (d) => {
          if (!d || !d.source || !TRANSIENT_QUALITY_SKIP_CODES.has(d.code)) return;
          if (SOURCE_HANDLERS[d.source]) transientFailedSources.add(d.source);
        };
        const noteAttempt = (code, evidence) => {
          if (code) attempts.push({ code, evidence: evidence || "strong" });
        };
        const effectiveQuality = quality || (QUALITY_FIRST ? "flac" : "128k");
        const qualityChain = buildQualityChain(effectiveQuality);
        const attemptedQualities = new Set();
        const { totalMs: totalBudgetMs, floorMs: budgetFloorMs } = resolveBudgetBounds(cfg("raceBudgetMs", 12e3), cfg("raceBudgetFloorMs", 3e3));
        const totalDeadline = Date.now() + totalBudgetMs;
        const perQBudget = cfg("raceBudgetPerQuality", { flac: 6e3, "320k": 5e3, "128k": 5e3, flac24bit: 2500 });
        for (let qi = 0; qi < qualityChain.length; qi++) {
          const q = qualityChain[qi];
          const isLast = qi === qualityChain.length - 1;
          const selectedQuality = q;
          const chainAll = sortChainByHealth(buildSourceChain(platform, selectedQuality, songInfo), selectedQuality);
          let chain = chainAll;
          let emergencyProbe = false;
          if (!isLast && transientFailedSources.size) {
            const filtered = chain.filter((h) => !transientFailedSources.has(h.id));
            if (filtered.length && filtered.length !== chain.length) {
              logDebug(`[${platform}][${q}] \u8DF3\u8FC7\u672C\u8F6E\u4E34\u65F6\u5931\u8D25\u6E90: ${chain.filter((h) => transientFailedSources.has(h.id)).map((h) => h.id).join(",")}`);
              chain = filtered;
            }
          }
          if (shouldFilterKnownFragmentSources(selectedQuality, chain.length, { enabled: !!cfg("qualityFloor", true) })) {
            const frag = getFragmentSources(platform, songInfo);
            if (frag.size) {
              const filtered = chain.filter((h) => !frag.has(h.id));
              if (filtered.length && filtered.length !== chain.length) {
                logDebug(`[${platform}][${q}] \u8DF3\u8FC7\u5DF2\u5224\u7247\u6BB5\u6E90: ${chain.filter((h) => frag.has(h.id)).map((h) => h.id).join(",")}`);
                chain = filtered;
              }
            }
          }
          if (chainAll.length && !chain.length) {
            logDebug(`[${platform}][${q}] \u6863\u4F4D\u77ED\u8DEF\uFF1A\u5168\u90E8\u6E90\u8BE5\u6863\u5386\u53F2 0 \u6210\u529F\uFF0C\u76F4\u63A5\u964D\u6863`);
            errors.push(`[${q}] \u6863\u4F4D\u77ED\u8DEF(\u5168\u90E8\u6E90\u8BE5\u6863\u5386\u53F20\u6210\u529F)`);
            details.push({ source: "quality-short-circuit", quality: q, code: ERROR_CODES.NETWORK_ERROR, reason: "\u5168\u90E8\u6E90\u8BE5\u6863\u5386\u53F20\u6210\u529F\uFF0C\u5DF2\u77ED\u8DEF\u964D\u6863" });
            noteAttempt(ERROR_CODES.NETWORK_ERROR, "weak");
            continue;
          }
          if (!chain.length) {
            const skipped = Object.keys(SOURCE_HANDLERS).map((id) => SOURCE_HANDLERS[id]).filter((h) => h && h.lifecycle === PROVIDER_LIFECYCLE.ACTIVE).filter((h) => h.platforms.includes(platform) && h.chain[platform] != null).filter((h) => qualityRank(h.maxQualityByPlatform && h.maxQualityByPlatform[platform] || h.maxQuality) >= qualityRank(q)).map((h) => {
              const ceil = getQualityCeilingBySource(platform, h.id, songInfo);
              if (ceil && qualityRank(ceil) < qualityRank(q)) {
                return { id: h.id, reason: "source-quality-ceiling", code: ERROR_CODES.NETWORK_ERROR, untilMs: null };
              }
              const e = computeEligibility(h.id, platform, q, { runtime: true, peekRuntime: true, qualityShortCircuit: true, consumePlayDeadTrial: false });
              return e.eligible ? null : { id: h.id, reason: e.reason, code: e.code, untilMs: e.untilMs };
            }).filter(Boolean);
            const nowProbe = Date.now();
            const escapeCandidates = skipped.filter((s) => EMERGENCY_ESCAPE_REASONS.has(s.reason) && SOURCE_HANDLERS[s.id]);
            const lastProbe = emergencyProbeAt.get(platform) || 0;
            if (escapeCandidates.length && nowProbe - lastProbe >= EMERGENCY_PROBE_COOLDOWN_MS) {
              const best = sortChainByHealth(escapeCandidates.map((x) => SOURCE_HANDLERS[x.id]), q)[0];
              if (best) {
                emergencyProbeAt.set(platform, nowProbe);
                emergencyProbe = true;
                chain = [best];
                logWarn(`[\u5E94\u6025\u63A2\u6D4B] ${platform} ${q} \u5168\u6863\u5019\u9009\u5904\u4E8E\u77AC\u6001\u4FDD\u62A4\uFF08${escapeCandidates.map((x) => x.id + ":" + x.reason).join(",")}\uFF09\uFF0C\u4F4E\u9891\u5C1D\u8BD5 ${best.id}`);
              }
            }
            if (!emergencyProbe) {
              const chosen = skipped.find((s) => s.code === ERROR_CODES.RATE_LIMIT || s.code === "RATE_LIMITED") || skipped[0];
              if (chosen) {
                const untilText = chosen.untilMs ? `\uFF0C\u81F3 ${chosen.untilMs}` : "";
                const isRateLimited = chosen.code === ERROR_CODES.RATE_LIMIT || chosen.code === "RATE_LIMITED";
                const code = isRateLimited ? ERROR_CODES.RATE_LIMIT : ERROR_CODES.NETWORK_ERROR;
                if (["rate-limited", "open", "half-open", "resolve-dead", "play-dead", "preview_cooldown", "quality-short-circuit"].includes(chosen.reason)) {
                  localProtect = true;
                }
                errors.push(`[${q}] \u65E0\u53EF\u7528\u97F3\u6E90\uFF08${chosen.id}: ${chosen.reason}${untilText}\uFF09`);
                details.push({ source: chosen.id, quality: q, code, reason: `\u65E0\u53EF\u7528\u97F3\u6E90\uFF1A${chosen.reason}` });
                noteAttempt(code, "weak");
              } else {
                errors.push(`[${q}] \u65E0\u53EF\u7528\u97F3\u6E90`);
              }
              continue;
            }
          }
          const remaining = Math.max(totalDeadline - Date.now(), 0);
          const perQ = perQBudget[q] || totalBudgetMs;
          const floorMs = budgetFloorMs;
          const qBudget = Math.min(perQ, remaining);
          const budget = isLast ? Math.min(Math.max(qBudget, floorMs), totalBudgetMs + floorMs) : qBudget;
          if (chain.length) attemptedQualities.add(q);
          const raceDeadline = Date.now() + budget;
          logDebug(`[${platform}][${q}] \u97F3\u6E90\u94FE: ${chain.map((h) => h.id).join(">")} (\u6309\u5065\u5EB7\u6392\u5E8F)\uFF0C\u9884\u7B97 ${Math.round(raceDeadline - Date.now())}ms${isLast ? "\uFF08\u672B\u6863\u4FDD\u5E95\uFF0C\u53EF\u6EA2\u51FA\u603B\u9884\u7B97\u81F3" + Math.round((totalBudgetMs + floorMs) / 1e3) + "s\uFF09" : ""}${emergencyProbe ? " [\u5E94\u6025\u63A2\u6D4B]" : ""}`);
          try {
            const raceRes = await fallbackRace(chain, platform, songInfo, selectedQuality, raceDeadline, __spreadProps(__spreadValues(__spreadValues({}, emergencyProbe ? { escapeProbe: true } : {}), opts && Number(opts.waitForExactMs) > 0 ? { matchWaitMs: Number(opts.waitForExactMs) } : {}), {
              cancelToken
            }));
            const { url, source } = raceRes;
            const reqQ = String(quality || (QUALITY_FIRST ? "flac" : "128k")).toLowerCase();
            const deliverQ = String(selectedQuality || "128k").toLowerCase();
            const truthQ = cfg("truthfulQuality", true) && getDeliveryQuality(source, platform, songInfo, selectedQuality) || deliverQ;
            const delMeta = getDeliveryMeta(source, platform, songInfo, selectedQuality) || {};
            const lowBitrate = !!(raceRes.lowBitrate || delMeta.lowBitrate);
            const truthConfidence = cfg("truthfulQuality", true) && getDeliveryConfidence(source, platform, songInfo, selectedQuality) || delMeta.qualityConfidence || "unknown";
            const writeKey = truthQ === reqQ ? cacheKey : buildCacheKey(platform, songInfo, truthQ);
            if (delMeta.unverified) {
              logInfo(`[${platform}] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u4EA4\u4ED8\u672A\u9A8C\u771F\uFF08\u63A2\u9488\u65E0\u7ED3\u8BBA\uFF09\uFF0C\u8DF3\u8FC7\u6E90\u4FA7\u6210\u529F\u7F13\u5B58\uFF08App \u4FA7\u4EC5\u77ED TTL \u7F13\u5B58\u4F9B\u4E0B\u4E00\u66F2\u9884\u53D6\u63A5\u529B\uFF09`);
            } else {
              setCachedUrl(writeKey, url, truthQ, source, actualDeliveryPlatform(source, platform), { lowBitrate, qualityConfidence: truthConfidence, verifiedAt: Date.now() });
            }
            if (truthQ !== reqQ) {
              logInfo(`[${platform}] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u97F3\u8D28\u534F\u5546\u964D\u6863: ${reqQ}\u2192${truthQ}\uFF08\u6309\u5B9E\u4EA4\u4ED8\u6863\u5165\u7F13\u5B58\u69FD\uFF09`);
            }
            const ceilingApplied = qualityRank(effectiveQuality) < qualityRank(reqQ);
            if (cfg("truthfulQuality", true) && !ceilingApplied && attemptedQualities.has(reqQ) && qualityRank(truthQ) < qualityRank(reqQ)) {
              const reqFailCodes = details.filter((d) => String(d.quality || "").toLowerCase() === reqQ).map((d) => d.code);
              noteQualityCeiling(platform, songInfo, truthQ, qualityCeilingReasonForCodes(reqFailCodes), source || null);
            }
            return finalizeDelivery({ url, type: truthQ, subSource: source || "", subSourceName: ((_b = SOURCE_HANDLERS[source]) == null ? void 0 : _b.name) || "", sourcePlatform: actualDeliveryPlatform(source, platform), qualityConfidence: truthConfidence, qualityCeilingApplied: ceilingApplied, lowBitrate, verified: !delMeta.unverified, cacheable: true }, platform);
          } catch (e) {
            if (e && (e.canceled === true || e.code === ERROR_CODES.CANCELED)) throw e;
            noteAttempt(extractErrorCode(e), e && e.evidence || "strong");
            errors.push(`[${q}] ${e.message}`);
            if (e && Array.isArray(e.detail) && e.detail.length) {
              for (const d of e.detail) {
                noteTransientSource(d);
                details.push(__spreadValues({}, d));
                noteAttempt(d.code, d.evidence);
              }
            } else {
              const c = extractErrorCode(e);
              noteTransientSource({ source: e && e.sourceId, code: c });
              details.push({ source: "chain", quality: q, code: c, reason: String(e && e.message || "") });
              noteAttempt(c, e && e.evidence || "strong");
            }
          }
        }
        const fragAnchor = getHashOrMid(songInfo);
        const hasFragDetail = !!fragAnchor && details.some((d) => d.code === ERROR_CODES.PREVIEW_FRAGMENT);
        const hasFragCache = qualityChain.some((q) => fragmentUrlMap.has(`${platform}|${getHashOrMid(songInfo)}|${String(q || "").toLowerCase()}`));
        if (fragAnchor && (hasFragDetail || hasFragCache)) {
          const fragPolicy = evaluateFragmentFallback(
            qualityChain.map((q) => {
              const k = `${platform}|${getHashOrMid(songInfo)}|${String(q || "").toLowerCase()}`;
              return { key: k, entry: fragmentUrlMap.get(k) };
            }),
            {
              enabled: !!cfg("fragmentFallback", true),
              now: Date.now(),
              ttlMs: FRAGMENT_URL_TTL_MS,
              minSec: Number(cfg("fragmentFallbackMinSec", 30)) || 0,
              rankOf: (entry) => qualityRank(entry.quality),
              sourceEnabled: (id) => !!id && !!effectiveEnabled(id) && !manualOff[id]
            }
          );
          for (const k of fragPolicy.dropped) fragmentUrlMap.delete(k);
          const best = fragPolicy.candidate;
          if (best) {
            logWarn(`[\u5168\u6863\u7247\u6BB5] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u6240\u6709\u6E90\u90FD\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5 \u2192 \u6309 B \u65B9\u6848\u4EA4\u4ED8\u7247\u6BB5\u5E76\u6807\u6CE8\u300C\u8BD5\u542C\u7248\u300D\uFF08\u4E0D\u8BBE 6h \u7F13\u5B58\uFF09`);
            return finalizeDelivery({
              url: best.url,
              type: best.quality,
              subSource: best.source,
              subSourceName: `${best.name} \xB7 \u8BD5\u542C\u7248`,
              sourcePlatform: actualDeliveryPlatform(best.source, platform),
              fragment: true,
              expiresAt: Number(best.expiresAt) || 0,
              qualityConfidence: "unknown"
            }, platform);
          }
          if (fragPolicy.tooShort) {
            logWarn(`[\u5168\u6863\u7247\u6BB5] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u7247\u6BB5\u77ED\u4E8E\u515C\u5E95\u4E0B\u9650 ${fragPolicy.minSec}s\uFF08${fragPolicy.tooShort} \u6761\uFF09\u2192 \u4E0D\u6309\u8BD5\u542C\u7248\u4EA4\u4ED8\uFF0C\u6309\u5931\u8D25\u8FD4\u56DE`);
          }
        }
        let expired = null;
        if (successCache.hasExpired(cacheKey)) expired = successCache.getExpired(cacheKey);
        const expiredReqQ = String(quality || "128k").toLowerCase();
        if (expired && expired.source && (!effectiveEnabled(expired.source) || manualOff[expired.source])) {
          logInfo(`[\u8FC7\u671F\u7F13\u5B58] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u7F13\u5B58\u6765\u81EA\u5DF2\u5173\u95ED\u6E90 ${expired.source}\uFF0C\u4E0D\u515C\u5E95`);
          expired = null;
        }
        if (expired) {
          if (expired && expired.url) {
            const expiredSlotQ = String(expired.quality || expiredReqQ).toLowerCase();
            if (expiredSlotQ === expiredReqQ) {
              let expiredOk = true;
              let expiredQuality = expiredSlotQ;
              let expiredConf = expired.qualityConfidence || "unknown";
              try {
                const v = await verifyDelivery(expired.url, { platform, handlerId: expired.source || "", quality: expiredQuality, songInfo, identityStrict: !!(expired.source && SOURCE_HANDLERS[expired.source] && SOURCE_HANDLERS[expired.source].identityStrict) }, cancelToken);
                if (v && (v.ok === false || v.unverified)) {
                  expiredOk = false;
                  logWarn(`[\u8FC7\u671F\u7F13\u5B58] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u9A8C\u771F\u4E0D\u5408\u683C(${v.code || "UNVERIFIED"})\uFF0C\u4E22\u5F03\u515C\u5E95`);
                } else {
                  if (v && v.quality) expiredQuality = String(v.quality).toLowerCase();
                  if (v && v.qualityConfidence) expiredConf = v.qualityConfidence;
                  if (expiredQuality !== expiredReqQ) {
                    expiredOk = false;
                    logWarn(`[\u8FC7\u671F\u7F13\u5B58] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u69FD\u4F4D[${expiredSlotQ}]\u9A8C\u771F\u4E3A[${expiredQuality}]\uFF0C\u4E0E\u8BF7\u6C42\u6863\u4E0D\u7B26\uFF0C\u4E22\u5F03\u515C\u5E95`);
                  }
                }
              } catch (e) {
                if (e && e.code === ERROR_CODES.CANCELED) throw e;
                expiredOk = false;
                logWarn(`[\u8FC7\u671F\u7F13\u5B58] ${(songInfo == null ? void 0 : songInfo.name) || ""} \u9A8C\u771F\u5F02\u5E38(${(e == null ? void 0 : e.code) || "?"})\uFF0C\u4E22\u5F03\u515C\u5E95: ${(e == null ? void 0 : e.message) || e}`);
              }
              if (expiredOk) {
                logWarn(`\u5168\u90E8\u97F3\u6E90\u5931\u8D25\uFF0C\u8FD4\u56DE\u8FC7\u671F\u7F13\u5B58\u515C\u5E95(\u7F13\u5B58\u97F3\u8D28${expiredQuality}, \u8BF7\u6C42${quality})`);
                return finalizeDelivery({ url: expired.url, type: expiredQuality, subSource: expired.source || "", subSourceName: ((_c = SOURCE_HANDLERS[expired.source]) == null ? void 0 : _c.name) || "", sourcePlatform: actualDeliveryPlatform(expired.source, platform), lowBitrate: !!expired.lowBitrate, qualityConfidence: expiredConf || "unknown", expiresAt: Number(expired.expiresAt) || 0, verified: true, cacheable: false }, platform);
              }
            } else {
              logWarn(`\u8FC7\u671F\u7F13\u5B58\u69FD\u4F4D\u97F3\u8D28(${expiredSlotQ})\u4E0E\u8BF7\u6C42(${expiredReqQ})\u4E0D\u7B26\uFF0C\u4E0D\u515C\u5E95`);
            }
          }
        }
        const finalAdm = admit({ stage: "fallback", attempts });
        if (finalAdm.code) lastFailCode = finalAdm.code;
        const localOnly = finalAdm.verdict === "CANCELED" || finalAdm.verdict === "PLAYBACK_DEAD";
        const failTtl = localOnly ? 0 : allFailCacheTtl(finalAdm.ledger.ttlMs, FAIL_CACHE_TTL_MS);
        if (!localOnly) setFailCached(failKey, lastFailCode, failTtl);
        logDebug(`\u5931\u8D25\u7F13\u5B58\u5199\u5165[${platform}] code=${lastFailCode} ttl=${failTtl / 1e3}s\uFF08evidence=${finalAdm.evidence}\xB7${finalAdm.verdict}\uFF09`);
        if (details.length) {
          logInfo(`[\u5931\u8D25\u660E\u7EC6] \u5E73\u53F0=${platform} \u6B4C=${(songInfo == null ? void 0 : songInfo.name) || ""} \u97F3\u8D28=${quality || "128k"} \u4EE3\u8868\u7801=${lastFailCode}: ${details.map((d) => `${d.source}=${d.code}(${String(d.reason || "").slice(0, 50)})`).join(" | ")}`);
        }
        const finalErr = new Error(`${lastFailCode}: \u6240\u6709\u6E90\u5747\u5931\u8D25 [${errors.join(" | ")}]`);
        finalErr.code = lastFailCode;
        if (localProtect) finalErr.isThrottleSkip = true;
        finalErr.detail = details;
        throw finalErr;
      }
      var COLD_START_ANCHORS = {
        kw: { songmid: "228908", name: "\u6674\u5929", singer: "\u5468\u6770\u4F26", duration: 271e3 },
        wy: { songmid: "347230", name: "\u6D77\u9614\u5929\u7A7A", singer: "Beyond", duration: 326e3 },
        tx: { songmid: "0039MnYb0qxYhV", name: "\u6674\u5929", singer: "\u5468\u6770\u4F26", duration: 269e3 }
      };
      function warmUpColdStartSources(platform) {
        for (const h of Object.values(SOURCE_HANDLERS)) {
          if (!h || !h.coldStart || !effectiveEnabled(h.id)) continue;
          if (Date.now() - (coldStartWarmAt.get(h.id) || 0) < cfg("coldStartWarmTtlMs", 3e5)) continue;
          if (!buildSourceChain(platform, "128k").some((x) => x.id === h.id)) continue;
          const anchorPlatform = h.platforms.includes(platform) ? platform : h.platforms[0] || "kw";
          const anchor = COLD_START_ANCHORS[anchorPlatform] || COLD_START_ANCHORS.kw;
          if (!anchor) continue;
          coldStartWarmAt.set(h.id, Date.now());
          logDebug(`[\u9884\u70ED] ${h.id} \u51B7\u542F\u52A8\u9884\u70ED\u5DF2\u53D1\u51FA\uFF08${anchorPlatform}\uFF09`);
          Promise.resolve().then(() => h.fn(anchorPlatform, anchor.songmid, "128k", __spreadValues({}, anchor), null)).catch(() => {
          });
        }
      }
      function resolveBudgetBounds(totalRaw, floorRaw) {
        const totalMs = Math.min(Math.max(Number(totalRaw) || 12e3, 1e3), 15e3);
        const floorNum = Number(floorRaw);
        const floorBase = Number.isFinite(floorNum) ? Math.max(floorNum, 0) : 3e3;
        const floorMs = Math.min(floorBase, Math.max(0, BUDGET_TOTAL_HARD_LIMIT_MS - totalMs));
        return { totalMs, floorMs };
      }
      function buildSourceChain(platform, quality, songInfo = null, opts = null) {
        const chainOpts = opts || {};
        const q = String(quality || "128k").toLowerCase();
        const handlers = Object.keys(SOURCE_HANDLERS).map((id) => SOURCE_HANDLERS[id]).filter((h) => h && h.lifecycle === PROVIDER_LIFECYCLE.ACTIVE).filter((h) => h.platforms.includes(platform)).filter((h) => h.chain[platform] != null).filter((h) => qualityRank(h.maxQualityByPlatform && h.maxQualityByPlatform[platform] || h.maxQuality) >= qualityRank(q)).filter((h) => {
          if (!songInfo) return true;
          const anchors = Array.isArray(h.anchors) ? h.anchors : [];
          if (anchors.length === 0) return true;
          const reachable = anchors.some((k) => {
            const v = songInfo[k];
            return v !== void 0 && v !== null && String(v).trim() !== "";
          });
          if (!reachable) {
            if (LOG_DEBUG) logDebug(`[\u94FE] ${h.id} \u8DF3\u8FC7\uFF08\u951A\u70B9\u4E0D\u53EF\u8FBE\uFF1A\u9700 ${anchors.join("/")}\uFF0C\u672C\u6761\u90FD\u6CA1\u6709\uFF09`);
            return false;
          }
          return true;
        }).filter((h) => {
          const ceil = getQualityCeilingBySource(platform, h.id, songInfo);
          if (ceil && qualityRank(ceil) < qualityRank(q)) {
            if (LOG_DEBUG) logDebug(`[\u94FE] ${h.id} \u8DF3\u8FC7\uFF08\u6E90\u7EA7\u5907\u6863 ${ceil} < \u8BF7\u6C42 ${q}\uFF09`);
            return false;
          }
          return true;
        }).map((h) => {
          const e = computeEligibility(h.id, platform, q, __spreadValues({ runtime: true, peekRuntime: true, qualityShortCircuit: true, consumePlayDeadTrial: false }, chainOpts));
          if (!e.eligible) {
            if (LOG_DEBUG) logDebug(`[\u94FE] ${h.id} \u8DF3\u8FC7\uFF08${e.reason}${e.untilMs ? `\uFF0C\u81F3 ${e.untilMs}` : ""}\uFF09`);
            return null;
          }
          return Object.assign({}, h, { eligibility: e });
        }).filter(Boolean).sort((a, b) => (a.chain[platform] || 999) - (b.chain[platform] || 999));
        if (LOG_DEBUG) logDebug(`[\u94FE] ${platform} ${q}: ${handlers.map((h) => h.id).join(" \u2192 ")}`);
        return handlers;
      }
      function getFragmentSources(platform, songInfo) {
        const key = `${platform}|${getHashOrMid(songInfo)}`;
        const entry = fragmentSourceMap.get(key);
        if (!entry) return new Set();
        if (Date.now() - entry.ts > FRAGMENT_SOURCE_TTL_MS) {
          fragmentSourceMap.delete(key);
          return new Set();
        }
        return entry.sources;
      }
      function computeEligibility(source, platform, quality, opts) {
        const id = source;
        const o = opts || {};
        const q = String(quality || "128k").toLowerCase();
        if (!SOURCE_HANDLERS[id]) return { eligible: false, reason: "unknown-source", code: "SOURCE_UNREACHABLE", untilMs: null };
        const h = SOURCE_HANDLERS[id];
        if (manualOff[id]) return { eligible: false, reason: "user-off", code: "USER_OFF", untilMs: null };
        if (!isUserEnabled(id)) return { eligible: false, reason: "default-off", code: "DEFAULT_OFF", untilMs: null };
        if (autoOff[id]) return { eligible: false, reason: "auto-off", code: "AUTO_OFF_PROBE", untilMs: autoOffAt[id] ? autoOffAt[id] + cfg("playDeadReviveMs", 5 * 60 * 1e3) : null };
        if (h.faultDomain && isFaultDomainOpen(h.faultDomain)) {
          return { eligible: false, reason: "fault-domain-open", code: "SOURCE_UNREACHABLE", untilMs: getFaultDomainOpenUntil(h.faultDomain) };
        }
        if (probeState.sleeping[id]) return { eligible: false, reason: "sleeping", code: "SOURCE_SLEEPING", untilMs: null };
        if (platform && h.platforms && !h.platforms.includes(platform)) return { eligible: false, reason: "platform-unsupported", code: "PLATFORM_UNSUPPORTED", untilMs: null };
        if (isResolveDead(id, q, o.consumePlayDeadTrial === true)) return { eligible: false, reason: "resolve-dead", code: ERROR_CODES.PLAYBACK_FAILED, untilMs: resolveDeadDeadline.get(id) || null };
        if (isPlayDead(id, q, o.consumePlayDeadTrial === true)) return { eligible: false, reason: "play-dead", code: ERROR_CODES.PLAYBACK_FAILED, untilMs: playDeadDeadline.get(id) || null };
        if (o.runtime && o.peekRuntime) {
          const br = getBreaker(id);
          const qSlot = br.byQuality[q];
          const qb = qSlot && qSlot.breaker;
          const now = Date.now();
          if (qSlot && qSlot.rateLimitUntil > now) return { eligible: false, reason: "rate-limited", code: "RATE_LIMITED", untilMs: qSlot.rateLimitUntil };
          if (qb && qb.state === "open" && now - (qb.lastFailureTime || 0) < cfg("breakerCooldownMs", BREAKER_COOLDOWN_MS)) {
            return { eligible: false, reason: "open", code: "QUALITY_OPEN", untilMs: (qb.lastFailureTime || 0) + cfg("breakerCooldownMs", BREAKER_COOLDOWN_MS) };
          }
          if (qb && qb.state === "half-open" && qb.trialInFlight) return { eligible: false, reason: "half-open", code: "QUALITY_OPEN", untilMs: null };
        } else if (o.runtime && typeof canExecute === "function" && !canExecute(id, q)) {
          const br = getBreaker(id);
          const qSlot = br.byQuality[q];
          const qb = qSlot && qSlot.breaker;
          const reason = qb && qb.state || br.state || "breaker";
          const until = qSlot ? qSlot.rateLimitUntil : br.rateLimitUntil;
          const code = (until || 0) > Date.now() ? "RATE_LIMITED" : "QUALITY_OPEN";
          return { eligible: false, reason, code, untilMs: until || null };
        }
        const brNow = getBreaker(id);
        const qbNow = brNow.byQuality[q] && brNow.byQuality[q].breaker;
        const breakerTrialReady = !!(o.runtime && qbNow && (qbNow.state === "half-open" || qbNow.state === "open" && Date.now() - (qbNow.lastFailureTime || 0) >= cfg("breakerCooldownMs", BREAKER_COOLDOWN_MS)));
        if (!breakerTrialReady && (o.runtime || o.qualityShortCircuit) && cfg("qualityShortCircuit", true) && isQualityHopeless(id, q, platform, { setProbe: o.setProbe })) {
          return { eligible: false, reason: "quality-short-circuit", code: "QUALITY_SHORT_CIRCUIT", untilMs: qualitySkipProbeAt.get(qualityShortCircuitKey(id, q)) || null };
        }
        const pv = previewCooldownMap.get(id);
        if (isPreviewCooldownActive(pv, q)) {
          return { eligible: false, reason: "preview_cooldown", code: "PREVIEW_COOLDOWN", untilMs: pv };
        }
        if (!o.runtime) return { eligible: true, reason: null, code: "ELIGIBLE", untilMs: null };
        return { eligible: true, reason: null, code: "ELIGIBLE", untilMs: null };
      }
      function getDeliveryQuality(handlerId, platform, songInfo, quality) {
        const key = `${handlerId}|${platform}|${getHashOrMid(songInfo)}|${String(quality || "").toLowerCase()}`;
        return deliveryQualityMap.get(key) || "";
      }
      function noteQualityCeiling(platform, songInfo, achievedQuality, reason, sourceId = null) {
        const mid = getHashOrMid(songInfo);
        const now = Date.now();
        const normalizedReason = QUALITY_CEILING_TTL_BY_REASON[reason] !== void 0 ? reason : "unknown";
        const ttlMs = QUALITY_CEILING_TTL_BY_REASON[normalizedReason];
        if (sourceId) {
          const sKey = `${platform}|${sourceId}|${mid}`;
          if (!ttlMs) {
            qualityCeilingBySourceMap.delete(sKey);
          } else {
            const sExisting = qualityCeilingBySourceMap.get(sKey);
            const sDeadline = sExisting ? Number(sExisting.nextProbeAt || Number(sExisting.ts || 0) + Number(sExisting.ttlMs || QUALITY_CEILING_TTL_MS)) : 0;
            const sNoRefresh = sExisting && qualityRank(sExisting.quality) >= qualityRank(achievedQuality) && now < sDeadline;
            if (!sNoRefresh) {
              boundedMapSet(qualityCeilingBySourceMap, sKey, {
                quality: achievedQuality,
                ts: now,
                recordedAt: now,
                nextProbeAt: now + ttlMs,
                reason: normalizedReason,
                ttlMs,
                source: sourceId
              });
            }
          }
        }
        const key = `${platform}|${mid}`;
        if (!ttlMs) {
          qualityCeilingMap.delete(key);
          return;
        }
        const existing = qualityCeilingMap.get(key);
        if (existing && qualityRank(existing.quality) >= qualityRank(achievedQuality)) {
          const deadline = Number(existing.nextProbeAt || Number(existing.ts || 0) + Number(existing.ttlMs || QUALITY_CEILING_TTL_MS));
          if (now < deadline) return;
        }
        boundedMapSet(qualityCeilingMap, key, {
          quality: achievedQuality,
          ts: now,
          recordedAt: now,
          nextProbeAt: now + ttlMs,
          reason: normalizedReason,
          ttlMs
        });
      }
      var FRAGMENT_URL_TTL_MS = 6e5;
      function admit(input) {
        const ctx = input || {};
        const stage = ctx.stage || "candidate";
        const delivery = ctx.delivery || null;
        let verdict = "TRANSIENT";
        let code = ERROR_CODES.NETWORK_ERROR;
        let evidence = "none";
        let reason = "";
        let quality = "";
        let qualityConfidence = "";
        let deliverable = false;
        if (ctx.trialMark === true) {
          verdict = "FRAGMENT";
          code = ERROR_CODES.PREVIEW_FRAGMENT;
          evidence = "medium";
          deliverable = true;
          reason = "\u63A5\u53E3\u5C42\u5DF2\u6807\u8BB0\u8BD5\u542C";
        } else if (ctx.probe && ctx.probe.ok === true) {
          verdict = "PASS";
          code = null;
          evidence = ctx.probe.evidence || "strong";
          deliverable = true;
          quality = ctx.probe.quality || "";
          qualityConfidence = ctx.probe.qualityConfidence || (ctx.probe.unverified ? "unknown" : "");
          reason = "\u63A2\u9488\u5DF2\u5224\u53EF\u4EA4\u4ED8";
        } else if (stage === "fallback" && Array.isArray(ctx.attempts) && ctx.attempts.length) {
          const picked = adjudicateAttempts(ctx.attempts);
          code = picked.code;
          verdict = picked.verdict;
          evidence = picked.evidence;
          deliverable = picked.deliverable;
          reason = picked.reason;
        } else if (delivery) {
          const status = Number(delivery.statusCode) || 0;
          if (status === 429) {
            verdict = "RATE_LIMITED";
            code = ERROR_CODES.RATE_LIMIT;
            evidence = "strong";
            reason = "HTTP 429";
          } else if (status && status !== 200 && status !== 206) {
            const dead = status === 404 || status === 410;
            verdict = dead ? "BUSINESS" : "TRANSIENT";
            code = dead ? ERROR_CODES.LINK_EXPIRED : ERROR_CODES.NETWORK_ERROR;
            evidence = dead ? "strong" : "weak";
            reason = `HTTP ${status}`;
          } else {
            const bytes = toBytes(delivery.body);
            const mediaErr = bytes ? null : mediaEnvelopeErrorCode(delivery.body);
            const shape = kindOf(bytes || delivery.body);
            const totalBytes = totalBytesOf(delivery);
            if (bytes) {
              const fullBody = status === 200 && !String((delivery.headers || {})["content-range"] || "");
              const info = sniffAudioBytes(bytes, delivery.headers || {}, totalBytes, fullBody);
              const kind = info && info.kind || "unknown";
              if (kind === "audio") {
                evidence = "strong";
                if (isFragmentInfo(info, ctx.songInfo)) {
                  verdict = "FRAGMENT";
                  code = ERROR_CODES.PREVIEW_FRAGMENT;
                  deliverable = true;
                } else {
                  verdict = "PASS";
                  code = null;
                  deliverable = true;
                }
                quality = qualityFromDelivery(info, ctx.quality, originalDurationSec(ctx.songInfo));
                qualityConfidence = qualityConfidenceOf(info, originalDurationSec(ctx.songInfo));
                reason = `\u5B57\u8282\u53EF\u5B9A(${info.format || "audio"}${info.durationSec ? "/" + info.durationSec + "s" : ""})`;
              } else if (kind === "playlist") {
                verdict = "NOT_AUDIO";
                code = ERROR_CODES.STREAM_PLAYLIST;
                evidence = "strong";
                reason = "\u4EA4\u4ED8\u5185\u5BB9\u662F\u6D41\u64AD\u653E\u5217\u8868";
              } else if (kind === "json" || kind === "html" || kind === "empty") {
                verdict = "NOT_AUDIO";
                code = ERROR_CODES.NOT_AUDIO;
                evidence = "strong";
                reason = kind === "empty" ? "\u4EA4\u4ED8\u5185\u5BB9\u4E3A\u7A7A" : `\u4EA4\u4ED8\u5185\u5BB9\u4E0D\u662F\u97F3\u9891(${kind})`;
              } else {
                verdict = "NOT_AUDIO";
                code = ERROR_CODES.NOT_AUDIO;
                evidence = "weak";
                reason = "\u4EA4\u4ED8\u5185\u5BB9\u65E0\u6CD5\u8BC6\u522B\u4E3A\u97F3\u9891";
              }
            } else if (mediaErr) {
              verdict = "TRANSIENT";
              code = mediaErr;
              evidence = "strong";
              reason = `\u6865\u5A92\u4F53\u4FE1\u5C01\u635F\u574F(${mediaErr})`;
            } else {
              if (shape === "playlist") {
                verdict = "NOT_AUDIO";
                code = ERROR_CODES.STREAM_PLAYLIST;
                evidence = "strong";
                reason = "\u4EA4\u4ED8\u5185\u5BB9\u662F\u6D41\u64AD\u653E\u5217\u8868";
              } else if (shape === "json" || shape === "html" || shape === "empty") {
                verdict = "NOT_AUDIO";
                code = ERROR_CODES.NOT_AUDIO;
                evidence = "strong";
                reason = shape === "empty" ? "\u4EA4\u4ED8\u5185\u5BB9\u4E3A\u7A7A" : `\u4EA4\u4ED8\u5185\u5BB9\u4E0D\u662F\u97F3\u9891(${shape})`;
              } else {
                const hv = headerEvidence(delivery.headers || {}, totalBytes);
                if (hv.ok === true) {
                  verdict = "PASS";
                  code = null;
                  evidence = "medium";
                  deliverable = true;
                  quality = qualityFromDelivery(hv.info, ctx.quality, originalDurationSec(ctx.songInfo));
                  qualityConfidence = qualityConfidenceOf(hv.info, originalDurationSec(ctx.songInfo));
                  reason = hv.reason;
                } else if (hv.ok === false) {
                  verdict = "NOT_AUDIO";
                  code = hv.code;
                  evidence = "strong";
                  reason = hv.reason;
                } else {
                  verdict = "TRANSIENT";
                  code = ERROR_CODES.NETWORK_ERROR;
                  evidence = "weak";
                  reason = hv.reason;
                }
              }
            }
          }
        } else if (ctx.error && ctx.error.code) {
          code = ctx.error.code;
          verdict = verdictOfCode(code);
          evidence = ctx.error.evidence || "strong";
          deliverable = verdict === "FRAGMENT";
          reason = ctx.error.reason || "";
        }
        const ledger = admissionLedger(verdict, code, evidence);
        return { verdict, code: code || null, evidence, deliverable, quality, qualityConfidence, reason, ledger };
      }
      var BUDGET_TOTAL_HARD_LIMIT_MS = 16e3;
      module.exports = {
        tryCrossPlatformFallback,
        CROSS_PLATFORM_ORDER,
        isDefinitiveNoMatch,
        buildCrossTargetInfo,
        getUrlWithFallback,
        actualDeliveryPlatform,
        finalizeDelivery,
        warmUpColdStartSources,
        resolveBudgetBounds,
        buildSourceChain,
        getFragmentSources,
        computeEligibility,
        getDeliveryQuality,
        noteQualityCeiling,
        fragmentUrlMap,
        FRAGMENT_URL_TTL_MS,
        admit,
        DELIVERY_PLATFORM_OVERRIDE,
        coldStartWarmAt,
        BUDGET_TOTAL_HARD_LIMIT_MS,
        fragmentSourceMap,
        FRAGMENT_SOURCE_TTL_MS,
        isResolveDead,
        isPlayDead,
        BREAKER_COOLDOWN_MS,
        canExecute,
        isQualityHopeless,
        previewCooldownMap,
        deliveryQualityMap,
        admissionLedger,
        PLAY_DEAD_STREAK,
        RESOLVE_DEAD_TRIAL_TTL_MS,
        PLAY_DEAD_TRIAL_TTL_MS,
        qualityLedger,
        countActiveQualitySources
      };
    }
  });


  var require_suyin_extra = __commonJS({
    "src/core/30-suyin-extra.js"(exports, module) {
      var { normalizeKeyword } = require_match();
      function buildSearchKeywords(songInfo) {
        const keywords = [];
        const name = (songInfo == null ? void 0 : songInfo.name) || "";
        const album = (songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album) || "";
        const singer = (songInfo == null ? void 0 : songInfo.singer) || "";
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
    }
  });


  var require_lyric = __commonJS({
    "src/core/14-lyric.js"(exports, module) {
      var { ERROR_CODES } = require_error_codes();
      var { RETRY_TIMES, buildQueryString, TIMEOUT_CONFIG, httpRequestWithRetry, getMobileUserAgent } = require_net();
      var { KUWO_SEARCH_API } = require_vendors();
      var WY_LYRIC_API = "https://music.163.com/api/song/lyric";
      async function getLyricForPlatform(platform, songInfo) {
        var _a, _b;
        if (!songInfo || typeof songInfo !== "object") throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u65E0\u6548\u7684\u6B4C\u66F2\u4FE1\u606F`);
        if (platform !== "wy") throw new Error(`${ERROR_CODES.NOT_FOUND}: ${platform} \u5E73\u53F0\u6682\u65E0\u7A33\u5B9A\u6B4C\u8BCD\u63A5\u53E3`);
        const id = (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id);
        if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u7F51\u6613\u4E91\u6B4C\u8BCD\u7F3A\u5C11\u6B4C\u66F2ID`);
        const res = await httpGet(WY_LYRIC_API, { id: String(id), lv: 1, kv: 1, tv: -1 }, "parse", null, 0);
        const lyric = (_a = res == null ? void 0 : res.lrc) == null ? void 0 : _a.lyric;
        if (typeof lyric !== "string" || !lyric.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u7F51\u6613\u4E91\u6B4C\u8BCD\u4E0D\u5B58\u5728\u6216\u9700VIP`);
        return {
          lyric,
          tlyric: typeof ((_b = res == null ? void 0 : res.tlyric) == null ? void 0 : _b.lyric) === "string" && res.tlyric.lyric.length ? res.tlyric.lyric : null,
          rlyric: null
        };
      }
      async function httpGet(url, params = {}, timeoutType = "default", headers = null, retries = RETRY_TIMES, cancelToken = null) {
        const fullUrl = url + buildQueryString(params);
        const opts = { method: "GET", timeout: TIMEOUT_CONFIG[timeoutType] || TIMEOUT_CONFIG.default, cancelToken };
        if (headers && typeof headers === "object" && Object.keys(headers).length) opts.headers = headers;
        const res = await httpRequestWithRetry(fullUrl, opts, retries);
        return res.body;
      }
      async function getPicForPlatform(platform, songInfo) {
        var _a, _b, _c;
        if (!songInfo || typeof songInfo !== "object") throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u65E0\u6548\u7684\u6B4C\u66F2\u4FE1\u606F`);
        if (platform === "wy") {
          const id = (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id);
          if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u7F51\u6613\u4E91\u5C01\u9762\u7F3A\u5C11\u6B4C\u66F2ID`);
          const res = await httpGet(WY_DETAIL_API, { id: String(id), ids: `[${String(id)}]` }, "parse", { "User-Agent": getMobileUserAgent() });
          const song = (_a = res == null ? void 0 : res.songs) == null ? void 0 : _a[0];
          const picUrl = (song == null ? void 0 : song.picUrl) || ((_b = song == null ? void 0 : song.album) == null ? void 0 : _b.picUrl) || ((_c = song == null ? void 0 : song.album) == null ? void 0 : _c.blurPicUrl);
          if (typeof picUrl !== "string" || !/^https?:/.test(picUrl)) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u7F51\u6613\u4E91\u5C01\u9762\u83B7\u53D6\u5931\u8D25`);
          return picUrl;
        }
        if (platform === "kw") {
          const keyword = (songInfo == null ? void 0 : songInfo.name) ? `${songInfo.name} ${(songInfo == null ? void 0 : songInfo.singer) || ""}`.trim() : "";
          if (!keyword) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u6211\u5C01\u9762\u7F3A\u5C11\u6B4C\u66F2\u540D`);
          return kuwoPicSearch(keyword);
        }
        throw new Error(`${ERROR_CODES.NOT_FOUND}: ${platform} \u5E73\u53F0\u6682\u65E0\u7A33\u5B9A\u5C01\u9762\u63A5\u53E3`);
      }
      async function kuwoPicSearch(keyword) {
        var _a;
        const url = `${KUWO_SEARCH_API}?client=kt&all=${encodeURIComponent(keyword)}&pn=0&rn=1&ft=music&rformat=json&encoding=utf8`;
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent() },
          timeout: TIMEOUT_CONFIG.search
        });
        const raw = typeof res.body === "string" ? res.body : String(res.body || "");
        let parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (e) {
        }
        if (!parsed) {
          const cleaned = raw.replace(/'/g, '"');
          try {
            parsed = JSON.parse(cleaned);
          } catch (e) {
          }
        }
        try {
          const item = (_a = parsed == null ? void 0 : parsed.abslist) == null ? void 0 : _a[0];
          if (item) {
            const pic = item.hts_MVPIC || (item.MVPIC ? `https://img2.kuwo.cn/${item.MVPIC}` : null);
            if (typeof pic === "string" && /^https?:/.test(pic)) return pic;
          }
        } catch (e) {
        }
        throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u6211\u5C01\u9762\u83B7\u53D6\u5931\u8D25`);
      }
      var WY_DETAIL_API = "https://music.163.com/api/song/detail";
      module.exports = {
        WY_LYRIC_API,
        getLyricForPlatform,
        httpGet,
        getPicForPlatform,
        kuwoPicSearch,
        WY_DETAIL_API
      };
    }
  });


  var require_search = __commonJS({
    "src/core/29-search.js"(exports, module) {
      var { normalizeDurationSec } = require_match();
      var { originalDurationSec, verifyDelivery } = require_verify();
      var { httpGet } = require_lyric();
      var { RETRY_TIMES } = require_net();
      var { durationHintByKey, durationHintKey, songInfoMatch } = require_match();
      var { ERROR_CODES } = require_error_codes();
      var { durationHintNameKey, durationHints } = require_verify();
      var { cfg } = require_config();
      var { boundedMapSet, MEMORY_MAP_MAX } = require_runtime_state();
      function selectKuwoTypeIndex(types, quality) {
        if (!Array.isArray(types) || !types.length) return 0;
        const q = String(quality || "128k").toLowerCase();
        const list = types.map((t, i) => ({
          i: i + 1,
          format: String(t && t.format || "").toLowerCase(),
          bitrate: Number(t && t.bitrate) || 0
        }));
        const pick = (arr) => arr.slice().sort((a, b) => b.bitrate - a.bitrate || a.i - b.i)[0] || null;
        const isFlacQ = q === "flac" || q === "flac24bit" || q === "hires" || q === "24bit";
        let chosen = null;
        if (isFlacQ) {
          chosen = pick(list.filter((t) => t.format === "flac")) || pick(list.filter((t) => t.format === "mp3" && t.bitrate >= 256)) || pick(list.filter((t) => t.format === "mp3" && t.bitrate > 0));
        } else if (q === "320k") {
          chosen = pick(list.filter((t) => t.format === "mp3" && t.bitrate >= 256 && t.bitrate <= 320)) || pick(list.filter((t) => t.format === "mp3" && t.bitrate >= 192)) || pick(list.filter((t) => t.bitrate >= 192 && t.bitrate <= 320));
        } else {
          chosen = pick(list.filter((t) => t.format === "mp3" && t.bitrate <= 160 && t.bitrate > 0)) || pick(list.filter((t) => t.bitrate > 0 && t.bitrate <= 160 && t.format !== "aac")) || pick(list.filter((t) => t.format === "mp3"));
        }
        if (!chosen) chosen = pick(list.filter((t) => t.bitrate > 0)) || list[0];
        return chosen.i;
      }
      async function suyinKuwoSearch(keyword, br, songInfo = null, cancelToken = null, quality = null) {
        var _a;
        let res = await httpGet(SUYIN_KUWO_API, { msg: keyword, n: 1, br }, "parse", null, RETRY_TIMES, cancelToken);
        const types = res && res.data && res.data.types;
        if (quality && Array.isArray(types) && types.length) {
          const wantIdx = selectKuwoTypeIndex(types, quality);
          if (wantIdx > 0 && wantIdx !== Number(br)) {
            try {
              const res2 = await httpGet(SUYIN_KUWO_API, { msg: keyword, n: 1, br: wantIdx }, "parse", null, RETRY_TIMES, cancelToken);
              if (res2 && (res2.data && res2.data.url || res2.message)) res = res2;
            } catch (e) {
              if (!(res && (res.data && res.data.url || res.message))) throw e;
            }
          }
        }
        if ((_a = res == null ? void 0 : res.data) == null ? void 0 : _a.url) {
          const hintSec = res.data.time !== void 0 && res.data.time !== null && res.data.time !== "" ? res.data.time : res.data.duration;
          if (songInfo && hintSec) setDurationHint(songInfo, hintSec);
          if (songInfo && !songInfoMatch(res, songInfo)) throw new Error(`${ERROR_CODES.MISMATCH}: \u6EAF\u97F3\u9177\u6211\u6B4C\u66F2\u4FE1\u606F\u4E0D\u5339\u914D`);
          return res.data.url;
        }
        if (res == null ? void 0 : res.message) {
          const match = String(res.message).match(/音乐链接[：:](\S+)/);
          if (match && match[1]) {
            if (songInfo) {
              const parsed = parseMessageSongInfo(res.message);
              if (parsed && !songInfoMatch(parsed, songInfo)) throw new Error(`${ERROR_CODES.MISMATCH}: \u6EAF\u97F3\u9177\u6211\u6B4C\u66F2\u4FE1\u606F\u4E0D\u5339\u914D`);
              const hintSec = parsed && parsed.duration || res && res.data && (res.data.time || res.data.duration);
              if (hintSec) setDurationHint(songInfo, hintSec);
            }
            return match[1];
          }
        }
        throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6EAF\u97F3\u9177\u6211\u672A\u627E\u5230\u94FE\u63A5`);
      }
      var SUYIN_KUWO_API = "https://oiapi.net/api/Kuwo";
      function parseMessageSongInfo(message) {
        if (!message) return null;
        const result = {};
        const lines = String(message).split("\n");
        for (const line of lines) {
          if (line.startsWith("\u6B4C\u540D\uFF1A")) result.song = line.replace("\u6B4C\u540D\uFF1A", "").trim();
          if (line.startsWith("\u6B4C\u624B\uFF1A")) result.singer = line.replace("\u6B4C\u624B\uFF1A", "").trim();
          if (line.startsWith("\u4E13\u8F91\uFF1A")) result.album = line.replace("\u4E13\u8F91\uFF1A", "").trim();
          if (line.startsWith("\u65F6\u957F\uFF1A")) result.duration = line.replace("\u65F6\u957F\uFF1A", "").trim();
        }
        return result.song ? result : null;
      }
      function setDurationHint(songInfo, sec) {
        if (!songInfo || typeof songInfo !== "object") return;
        let n = Number(sec);
        if (typeof sec === "string" && sec.includes(":")) {
          const parts = sec.split(":").map((x) => parseInt(x, 10)).filter((x) => Number.isFinite(x));
          if (parts.length === 2) n = parts[0] * 60 + parts[1];
          else if (parts.length === 3) n = parts[0] * 3600 + parts[1] * 60 + parts[2];
        }
        if (!Number.isFinite(n) || n <= 0) return;
        const v = Math.round(n);
        boundedMapSet(durationHints, songInfo, v);
        const k = durationHintKey(songInfo);
        if (k) boundedMapSet(durationHintByKey, k, v);
        const nk = durationHintNameKey(songInfo);
        if (nk) boundedMapSet(durationHintByKey, nk, v);
      }
      module.exports = {
        suyinKuwoSearch,
        selectKuwoTypeIndex,
        SUYIN_KUWO_API,
        parseMessageSongInfo,
        setDurationHint,
        boundedMapSet,
        MEMORY_MAP_MAX
      };
    }
  });


  var require_chain_helpers = __commonJS({
    "src/core/13-chain-helpers.js"(exports, module) {
      var { songInfoMatch } = require_match();
      var { extractErrorCode, crossFallbackPolicy } = require_verdict();
      var { recordHealthEvent, clipText } = require_events();
      var { createCancelToken } = require_cancel();
      var { cfg } = require_config();
      var { logInfo, logDebug } = require_log();
      var { ERROR_CODES } = require_error_codes();
      var { QUALITY_TO_X } = require_match();
      var { buildCacheKey, getCachedUrl, upgradeToHttps, failCache } = require_net();
      var { sortChainByHealth } = require_health_score();
      var { canExecute } = require_chain_state();
      var { validateUrl } = require_dispatch();
      var { buildSearchKeywords } = require_suyin_extra();
      var { suyinKuwoSearch } = require_search();
      var { getCrossFallbackCached, deleteCrossFallbackCached, setCrossFallbackCached, CROSS_FALLBACK_CACHE_TTL_MS } = require_cross_cache();
      var { buildSourceChain, computeEligibility, getUrlWithFallback, tryCrossPlatformFallback, actualDeliveryPlatform } = require_chain();
      var { assertDeliverableUrl, isAudioPlayable } = require_media();
      function throwIfCanceledLocal(token) {
        if (token && token.canceled) {
          const e = new Error(`${ERROR_CODES.CANCELED}: \u5DF2\u53D6\u6D88(${token.reason || "outer_canceled"})`);
          e.code = ERROR_CODES.CANCELED;
          e.canceled = true;
          throw e;
        }
      }
      async function suyinKuwoGetUrl(songInfo, quality, cancelToken = null) {
        if (!(songInfo == null ? void 0 : songInfo.name)) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u6EAF\u97F3\u9177\u6211\u9700\u8981\u6B4C\u66F2\u540D`);
        const cacheKey = buildCacheKey("kw", songInfo, quality);
        const cached = getCachedUrl(cacheKey);
        if (cached && cached.url) return cached.url;
        const br = QUALITY_TO_X.kuwo[String(quality || "128k").toLowerCase()] || 1;
        const keywords = buildSearchKeywords(songInfo);
        let lastError = null;
        for (const item of keywords) {
          try {
            const url = await suyinKuwoSearch(item.keyword, br, item.strict ? songInfo : { name: songInfo.name, duration: songInfo.duration, interval: songInfo.interval }, cancelToken, quality);
            if (url) {
              const httpsUrl = assertDeliverableUrl(upgradeToHttps(url), "\u6EAF\u97F3\u9177\u6211");
              if (!await isAudioPlayable(httpsUrl, 1200, cancelToken, 0)) {
                const suyinExpiredErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: \u6EAF\u97F3\u9177\u6211\u7B7E\u540DURL\u5DF2\u8FC7\u671F(CDN 410)\uFF0C\u4E0D\u53EF\u64AD`);
                suyinExpiredErr.code = ERROR_CODES.LINK_EXPIRED;
                throw suyinExpiredErr;
              }
              if (!item.strict) {
                logInfo(`[\u515C\u5E95\u6863] \u6B4C\u624B\u672A\u6821\u9A8C\uFF08\u4EC5\u6B4C\u540D+\u65F6\u957F\uFF09: ${(songInfo == null ? void 0 : songInfo.name) || ""} \u2190 \u5173\u952E\u8BCD\u300C${item.keyword}\u300D`);
              }
              return httpsUrl;
            }
          } catch (e) {
            lastError = e;
          }
        }
        throw lastError || new Error(`${ERROR_CODES.NOT_FOUND}: \u6EAF\u97F3\u9177\u6211\u5931\u8D25`);
      }
      function skipReason(source, ctx) {
        const e = computeEligibility(source, ctx && ctx.platform, ctx && ctx.quality, { runtime: true, peekRuntime: true, consumePlayDeadTrial: false });
        if (e.eligible) return null;
        return { reason: e.reason, code: e.code, untilMs: e.untilMs };
      }
      function structuralSkipReason(source, quality, consumePlayDeadTrial) {
        const e = computeEligibility(source, null, quality, { runtime: false, consumePlayDeadTrial: consumePlayDeadTrial === true });
        if (e.eligible) return null;
        return { reason: e.reason, code: e.code, untilMs: e.untilMs };
      }
      function freshCacheHit(crossCached) {
        const r = crossCached && crossCached.result;
        const freshAt = Number(crossCached && crossCached.verifiedAt || 0);
        const age = Date.now() - freshAt;
        return !!(r && r.verified !== false && r.qualityConfidence === "exact" && freshAt > 0 && age >= 0 && age < 60 * 1e3);
      }
      async function getUrlWithCrossPlatformFallback(platform, songInfo, quality, traceId, cancelToken = null, opts = null) {
        if (cancelToken) throwIfCanceledLocal(cancelToken);
        if (opts && opts.strictQuality === true) return getUrlWithFallback(platform, songInfo, quality, cancelToken, opts);
        if (platform === "au" || !cfg("crossPlatformEnabled", true) || !(songInfo == null ? void 0 : songInfo.name)) return getUrlWithFallback(platform, songInfo, quality, cancelToken, opts);
        const crossCached = getCrossFallbackCached(platform, songInfo, quality);
        if (crossCached) {
          const cachedUrl = crossCached.result && crossCached.result.url;
          if (cachedUrl && typeof cachedUrl === "string") {
            if (freshCacheHit(crossCached)) return __spreadValues({}, crossCached.result);
            let stillPlayable = false;
            try {
              stillPlayable = await isAudioPlayable(cachedUrl, 2e3);
            } catch (e) {
              stillPlayable = false;
              logDebug(`[\u8DE8\u5E73\u53F0\u7F13\u5B58] ${platform} ${(songInfo == null ? void 0 : songInfo.name) || ""} \u547D\u4E2D ${crossCached.result.sourcePlatform} \u4F46\u63A2\u6D3B\u5F02\u5E38(${e.code || "?"})\uFF0C\u6309\u7F13\u5B58\u5931\u6548\u5904\u7406`);
            }
            if (!stillPlayable) {
              deleteCrossFallbackCached(platform, songInfo, quality);
              logInfo(`[\u8DE8\u5E73\u53F0\u7F13\u5B58] ${platform} ${(songInfo == null ? void 0 : songInfo.name) || ""} \u547D\u4E2D ${crossCached.result.sourcePlatform} \u4F46 URL \u5DF2\u5931\u6548\uFF0C\u5DF2\u5220\u7F13\u5B58\u91CD\u65B0\u8D70\u8DE8\u5E73\u53F0\u94FE\u8DEF`);
            } else {
              logDebug(`[\u8DE8\u5E73\u53F0\u7F13\u5B58] ${platform} ${(songInfo == null ? void 0 : songInfo.name) || ""} \u547D\u4E2D ${crossCached.result.sourcePlatform}\uFF0C${CROSS_FALLBACK_CACHE_TTL_MS / 6e4}min \u5185\u4E0D\u518D\u641C\uFF08URL \u5DF2\u9A8C\u53EF\u64AD\uFF09`);
              return __spreadValues({}, crossCached.result);
            }
          } else {
            logDebug(`[\u8DE8\u5E73\u53F0\u7F13\u5B58] ${platform} ${(songInfo == null ? void 0 : songInfo.name) || ""} \u547D\u4E2D ${crossCached.result.sourcePlatform}\uFF08\u65E0 url \u5B57\u6BB5\uFF0C\u6309\u539F\u884C\u4E3A\u8FD4\u56DE\uFF09`);
            return __spreadValues({}, crossCached.result);
          }
        }
        return new Promise((resolve, reject) => {
          let settled = false;
          let fallbackStarted = false;
          let fallbackDone = false;
          let fallbackErr = null;
          let primaryErr = null;
          let timer = null;
          const crossToken = createCancelToken();
          const primaryToken = createCancelToken();
          const offOuterCancel = cancelToken ? cancelToken.onCancel((why) => {
            primaryToken.cancel(why || "outer_canceled");
            crossToken.cancel(why || "outer_canceled");
          }) : null;
          const failKey = buildCacheKey(`fail_${platform}`, songInfo, quality);
          const settleOk = (r) => {
            if (settled) return;
            settled = true;
            if (timer) clearTimeout(timer);
            if (offOuterCancel) offOuterCancel();
            primaryToken.cancel("primary_settled");
            crossToken.cancel("primary_settled");
            resolve(r);
          };
          const settleErr = (e) => {
            if (settled) return;
            settled = true;
            if (timer) clearTimeout(timer);
            if (offOuterCancel) offOuterCancel();
            primaryToken.cancel("primary_failed");
            crossToken.cancel("primary_failed");
            reject(e);
          };
          const startFallback = (reason) => {
            if (settled || fallbackStarted) return;
            fallbackStarted = true;
            recordHealthEvent({
              event: "cross_platform",
              traceId,
              platform: "multi",
              quality,
              ok: false,
              code: "START",
              reason: clipText(reason || "FAILED", 40)
            });
            tryCrossPlatformFallback(platform, songInfo, quality, primaryErr, traceId, crossToken).then((r) => {
              if (settled) return;
              failCache.delete(failKey);
              setCrossFallbackCached(platform, songInfo, quality, r);
              recordHealthEvent({
                event: "cross_platform",
                traceId,
                platform: r.sourcePlatform,
                sourceId: r.subSource,
                quality,
                ok: true,
                code: "",
                reason: clipText(`${platform}->${r.sourcePlatform}`, 40),
                latencyMs: 0
              });
              logInfo(`[\u8DE8\u5E73\u53F0] ${platform} \u5931\u8D25(${extractErrorCode(primaryErr) || "?"}) \u2192 ${r.sourcePlatform} \u4EA4\u4ED8 ${r.subSource || ""}\uFF0C\u5DF2\u6E05\u4E3B\u5E73\u53F0\u5931\u8D25\u7F13\u5B58`);
              settleOk(r);
            }).catch((e) => {
              if (settled) return;
              fallbackDone = true;
              fallbackErr = e;
              recordHealthEvent({
                event: "cross_platform",
                traceId,
                platform: "multi",
                quality,
                ok: false,
                code: extractErrorCode(e) || ERROR_CODES.NOT_FOUND,
                reason: clipText(`${platform}->all`, 40)
              });
              if (primaryErr) settleErr(primaryErr);
            });
          };
          const primaryTask = getUrlWithFallback(platform, songInfo, quality, primaryToken, opts);
          primaryTask.then((r) => {
            if (settled) return;
            settleOk(__spreadProps(__spreadValues({}, r), { sourcePlatform: r.sourcePlatform || actualDeliveryPlatform(r.subSource, platform) }));
          }).catch((e) => {
            primaryErr = e;
            const policy = crossFallbackPolicy(e);
            if (!policy.fallback) {
              logDebug(`[\u8DE8\u5E73\u53F0] \u4E0D\u515C\u5E95: ${policy.reason}\uFF08code=${extractErrorCode(e) || "?"}\uFF09`);
              if (fallbackStarted) {
                if (fallbackDone && fallbackErr) settleErr(e);
                return;
              }
              settleErr(e);
              return;
            }
            startFallback(policy.reason);
            if (fallbackDone && fallbackErr) settleErr(e);
          });
          const graceMs = Math.max(0, Number(cfg("crossPlatformGraceMs", 3e3)) || 0);
          timer = setTimeout(() => {
            if (!settled) startFallback(primaryErr ? extractErrorCode(primaryErr) : "PRIMARY_SLOW");
          }, graceMs);
        });
      }
      module.exports = {
        suyinKuwoGetUrl,
        skipReason,
        structuralSkipReason,
        sortChainByHealth,
        getUrlWithCrossPlatformFallback
      };
    }
  });


  var require_runtime = __commonJS({
    "src/handlers/runtime.js"(exports, module) {
      var { wrapExecute } = require_dispatch();
      var { getUrlWithFallback } = require_chain();
      var { ERROR_CODES } = require_error_codes();
      var { HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES } = require_net();
      var { assertDeliverableUrl, isAudioPlayable, notAudioError, toBytes } = require_media();
      var { getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch } = require_match();
      var { HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, XINGHAI_BACKEND_APIS } = require_vendors();
      var { USER_CONFIG, cfg } = require_config();
      var { createTemplateVipSource } = require_chain_misc();
      var { suyinKuwoGetUrl } = require_chain_helpers();
      var { kuwoOfficialGetUrl } = require_kuwo_official();
      var { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require_provider_meta();
      var { getQQSongId } = require_suyin_qq();
      module.exports = { wrapExecute, getUrlWithFallback, ERROR_CODES, HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES, assertDeliverableUrl, isAudioPlayable, notAudioError, toBytes, getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch, HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, XINGHAI_BACKEND_APIS, USER_CONFIG, cfg, createTemplateVipSource, suyinKuwoGetUrl, kuwoOfficialGetUrl, PROVIDER_AUTH, PROVIDER_LIFECYCLE, getQQSongId };
    }
  });


  var require_shared = __commonJS({
    "src/handlers/shared.js"(exports, module) {
      var { USER_CONFIG, wrapExecute, getUrlWithFallback, ERROR_CODES, HTTP_URL_REGEX, TIMEOUT_CONFIG, getMobileUserAgent, httpRequest, httpRequestWithRetry, upgradeToHttps, RETRY_TIMES, assertDeliverableUrl, isAudioPlayable, notAudioError, getHashOrMid, isPreviewFragmentUrl, normalizeDurationSec, titleMatch, artistMatch, HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, XINGHAI_BACKEND_APIS, cfg, createTemplateVipSource, suyinKuwoGetUrl, kuwoOfficialGetUrl, PROVIDER_AUTH, PROVIDER_LIFECYCLE, getQQSongId } = require_runtime();
      var PROVIDER_QUALITY_ORDER = ["128k", "320k", "flac", "flac24bit"];
      var { qualityMaps: PROVIDER_QUALITY_MAPS } = require_generated();
      var CHANGQING_KW_URL_TEMPLATE = "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}";
      var CHANGQING_KG_URLS = [
        "https://musicapi.haitangw.net/music/kg_song_kw.php?type=json&id={id}&level={level}",
        "https://music.haitangw.cc/music/kg_song_kw.php?type=json&id={id}&level={level}"
      ];
      var CHANGQING_KG_LEVEL = PROVIDER_QUALITY_MAPS.changqingVip.changqingKgLevel;
      var XINGHAI_BACKEND_QUALITY = PROVIDER_QUALITY_MAPS.xinghaiBackend.xinghaiBackend;
      var QINGLIANG_TX_TIMEOUT_MS = 8e3;
      var LUOYUE_TX_API = "https://api.vkeys.cn/music/tencent/song/link";
      var LUOYUE_TX_QUALITY = PROVIDER_QUALITY_MAPS.luoyueTx.luoyueTx;
      var LUOYUE_TX_TIMEOUT_MS = 8e3;
      var AUDIUS_API = "https://api.audius.co/v1";
      var AUDIUS_APP_NAME = "LxSource";
      var AUDIUS_TIMEOUT_MS = 8e3;
      var WY_OUTER_API = "https://music.163.com/song/media/outer/url?id={id}.mp3";
      var NIANXIN_MCP_BASE = "https://mcp.nianxinxz.com/share/ceshi/";
      var NIANXIN_KW_BASE = "https://music.nxinxz.com/kw.php";
      var NIANXIN_MCP_LEVELS = PROVIDER_QUALITY_MAPS.nianxinMcp.nianxinMcpLevels;
      var MIGU_SEARCH_API = "https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do";
      var MIGU_LISTEN_API = "https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0";
      var MIGU_H5_LISTEN_API = "https://app.c.nf.migu.cn/strategy/listen-url/h5/v2.4";
      var MIGU_H5_SECURE_KEY = "Jk8qzuePiJ1qE3mDYhLQ3T73DtDoAhLP";
      var QISHUI_QS_SEARCH_API = "https://yy.kxwa.top/lx/api/qs.php";
      var QISHUI_QS_HOSTS = ["yy.kxwa.top", "zrcdy.dpdns.org"];
      var QISHUI_QS_QUALITY = PROVIDER_QUALITY_MAPS.qishuiFallback.qishuiQs;
      var QISHUI_MOLAN_API = "http://molan.guoyue2010.cn/qishui2.php";
      var QISHUI_MOLAN_QUALITY = PROVIDER_QUALITY_MAPS.qishuiFallback.qishuiMolan;
      var QISHUI_MOLAN_EXPECT = PROVIDER_QUALITY_MAPS.qishuiFallback.qishuiMolanExpect;
      var QISHUI_MOLAN_TIMEOUT_MS = 3e3;
      var QISHUI_MOLAN_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
      var QISHUI_TRACK_V2_API = "https://beta-luna.douyin.com/luna/h5/track_v2";
      var QISHUI_VEHICLE_API = "https://api-vehicle.volcengine.com/v1/video/url";
      var QISHUI_OFFICIAL_TIMEOUT_MS = 2500;
      var KUGOU_SEARCH_API = "https://songsearch.kugou.com/song_search_v2";
      var KUGOU_TRACKER_API = "https://trackercdn.kugou.com/i/v2/";
      var KUGOU_TIMEOUT_MS = 4500;
      var KUGOU_QUALITY_FIELD = PROVIDER_QUALITY_MAPS.kugouOfficial.kugouField;
      var KUGOU_QUALITY_PRIV = PROVIDER_QUALITY_MAPS.kugouOfficial.kugouPriv;
      var QISHUI_OFFICIAL_UA = "okhttp/3.12.13";
      var KUWOSTREAM_API = "http://175.27.166.236:8928/kwstream";
      var KUWOSTREAM_LEVELS = PROVIDER_QUALITY_MAPS.kuwoStream.kuwoStreamLevels;
      var CXZJA_WY_API = "https://api.cxzja.cn/api/wymusic";
      var CXZJA_WY_LEVEL = PROVIDER_QUALITY_MAPS.cxzjaWy.cxzjaWyLevel;
      var BILEIZHEN_WY_API = "https://api.bileizhen.top/api/netease";
      var BILEIZHEN_WY_LEVEL = PROVIDER_QUALITY_MAPS.bileizhenWy.bileizhenWyLevel;
      var NANOROCKY_WY_API = "https://metingapi.nanorocky.top/";
      var NANOROCKY_WY_BR = PROVIDER_QUALITY_MAPS.nanorockyWy.nanorockyWyBr;
      var BAIMUSIC_WY_API = "http://106.55.0.102/baimusic/musicurl.php";
      var BAIMUSIC_WY_QUALITY = PROVIDER_QUALITY_MAPS.baimusicWy.baimusicWyQuality;
      var YUNMGE_KW_API = "https://api.yunmge.com/api/song_kuwo";
      var YUNMGE_KW_LABEL = PROVIDER_QUALITY_MAPS.yunmgeKw.yunmgeKwLabel;
      var HELLOWORLD_KW_BR = PROVIDER_QUALITY_MAPS.helloworldKw.helloworldKwBr;
      function assertProviderPlatform(platform, allowed, message) {
        if (!allowed.includes(platform)) throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${message}`);
      }
      function previewFragmentError(message, fragmentUrl, fragmentQuality) {
        const err = new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: ${message}`);
        err.code = ERROR_CODES.PREVIEW_FRAGMENT;
        err.evidence = "medium";
        err.fragmentUrl = fragmentUrl;
        err.fragmentQuality = fragmentQuality;
        return err;
      }
      function resolveTxSongMid(songId, songInfo, label) {
        const qqId = getQQSongId(songInfo);
        const mid = (qqId && qqId.type === "mid" ? qqId.value : null) || (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id) || songId || "";
        if (!mid || typeof mid !== "string" || !mid.trim()) {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}\u7F3A songmid`);
        }
        return mid.trim();
      }
      function resolveWyExtraSongId(songId, songInfo, label) {
        const info = songInfo || {};
        const vals = [info.songmid, info.id, info.songId, info.rid, info.hash, songId];
        for (const v of vals) {
          if (v !== void 0 && v !== null && String(v).trim() !== "") return String(v).trim();
        }
        throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}\u7F3A\u5C11wy songmid/id`);
      }
      function isWyCdnDirectUrl(url) {
        const m = /^https?:\/\/([^/?#]+)(\/[^?#]*)?/i.exec(String(url || ""));
        if (!m) return false;
        const host = m[1].split(":")[0].toLowerCase();
        if (!/(^|\.)music\.126\.net$/.test(host)) return false;
        if (host === "d1.music.126.net" && /^\/dmusic\//i.test(m[2] || "")) return false;
        return true;
      }
      function resolveKwSongRid(songId, songInfo, label) {
        const info = songInfo || {};
        const vals = [info.rid, info.songmid, info.id, info.songId, songId];
        for (const v of vals) {
          if (v !== void 0 && v !== null && String(v).trim() !== "") return String(v).trim().replace(/^MUSIC_/i, "");
        }
        throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}\u7F3A\u5C11kw rid`);
      }
      function providerQualitys(maxQuality) {
        const rank = PROVIDER_QUALITY_ORDER.indexOf(String(maxQuality || "128k").toLowerCase());
        const cap = rank < 0 ? 0 : rank;
        return PROVIDER_QUALITY_ORDER.slice(0, cap + 1);
      }
      function resolveColdStartTimeout(coldRaw, totalRaw) {
        const totalMs = Math.min(Math.max(Number(totalRaw) || 12e3, 1e3), 15e3);
        return Math.min(Math.max(Number(coldRaw) || 5e3, 1e3), totalMs);
      }
      function isHuibqFailMsg(msg) {
        return HUIBQ_FAIL_MSG_REGEX.test(String(msg || ""));
      }
      var QINGLIANG_TX_URL = "https://music.lzmhhh.com/api/music/url";
      var QINGLIANG_TX_BACKUP_URL = "https://api.xunhuisi.store/API/QQMusic/Song.php";
      function trialMarkOf(payload) {
        if (!payload || typeof payload !== "object") return false;
        for (const key of ["freeTrialInfo", "freeTrialPrivilege", "trialInfo", "freeTrial", "privilege"]) {
          const v = payload[key];
          if (v === true) return true;
          if (Array.isArray(v) && v.length > 0) return true;
          if (v && typeof v === "object") {
            if (v.freeTrial === true || v.trial === true || v.flag === 1 || v.status === 1) return true;
          }
        }
        const rs0 = payload.RS0 !== void 0 ? payload.RS0 : payload.rs0;
        if (rs0 === 1 || rs0 === "1") return true;
        return false;
      }
      var HUIBQ_FAIL_MSG_REGEX = /无法获取|获取失败|失败|错误|不存在|无效|error/i;
      function qsNormText(v) {
        return String(v || "").replace(/[\s()\[\]（）【】·\-_.,!！，。、'"“”‘’~～:：;；/\\|]/g, "").toLowerCase();
      }
      module.exports = { qsNormText, PROVIDER_QUALITY_ORDER, CHANGQING_KW_URL_TEMPLATE, CHANGQING_KG_URLS, CHANGQING_KG_LEVEL, XINGHAI_BACKEND_QUALITY, QINGLIANG_TX_TIMEOUT_MS, LUOYUE_TX_API, LUOYUE_TX_QUALITY, LUOYUE_TX_TIMEOUT_MS, AUDIUS_API, AUDIUS_APP_NAME, AUDIUS_TIMEOUT_MS, WY_OUTER_API, NIANXIN_MCP_BASE, NIANXIN_KW_BASE, NIANXIN_MCP_LEVELS, MIGU_SEARCH_API, MIGU_LISTEN_API, MIGU_H5_LISTEN_API, MIGU_H5_SECURE_KEY, QISHUI_QS_SEARCH_API, QISHUI_QS_HOSTS, QISHUI_QS_QUALITY, QISHUI_MOLAN_API, QISHUI_MOLAN_QUALITY, QISHUI_MOLAN_EXPECT, QISHUI_MOLAN_TIMEOUT_MS, QISHUI_MOLAN_UA, QISHUI_TRACK_V2_API, QISHUI_VEHICLE_API, QISHUI_OFFICIAL_TIMEOUT_MS, KUGOU_SEARCH_API, KUGOU_TRACKER_API, KUGOU_TIMEOUT_MS, KUGOU_QUALITY_FIELD, KUGOU_QUALITY_PRIV, QISHUI_OFFICIAL_UA, KUWOSTREAM_API, KUWOSTREAM_LEVELS, CXZJA_WY_API, CXZJA_WY_LEVEL, BILEIZHEN_WY_API, BILEIZHEN_WY_LEVEL, NANOROCKY_WY_API, NANOROCKY_WY_BR, BAIMUSIC_WY_API, BAIMUSIC_WY_QUALITY, YUNMGE_KW_API, YUNMGE_KW_LABEL, HELLOWORLD_KW_BR, assertProviderPlatform, previewFragmentError, resolveTxSongMid, resolveWyExtraSongId, isWyCdnDirectUrl, resolveKwSongRid, providerQualitys, resolveColdStartTimeout, isHuibqFailMsg, QINGLIANG_TX_URL, QINGLIANG_TX_BACKUP_URL, trialMarkOf, HUIBQ_FAIL_MSG_REGEX };
    }
  });


  var require_wyOuter2 = __commonJS({
    "src/handlers/wyOuter.js"(exports, module) {
      var { ERROR_CODES, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, upgradeToHttps } = require_runtime();
      var { assertProviderPlatform, WY_OUTER_API } = require_shared();
      async function wyOuterGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        var _a, _b;
        assertProviderPlatform(platform, ["wy"], "\u7F51\u6613\u4E91\u5B98\u65B9\u4EC5\u652F\u6301wy\u5E73\u53F0");
        const id = (_a = songId != null ? songId : songInfo == null ? void 0 : songInfo.id) != null ? _a : songInfo == null ? void 0 : songInfo.songmid;
        if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u7F51\u6613\u4E91\u5B98\u65B9\u7F3A\u5C11\u6B4C\u66F2ID`);
        const url = WY_OUTER_API.replace("{id}", encodeURIComponent(String(id)));
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent() },
          timeout: TIMEOUT_CONFIG.parse,
          follow_max: 5,
          cancelToken
        });
        const ct = String(((_b = res.headers) == null ? void 0 : _b["content-type"]) || "");
        if (res.statusCode !== 200 || !/audio|octet|mpeg/i.test(ct)) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u7F51\u6613\u4E91\u8BE5\u6B4C\u66F2\u4E0D\u53EF\u8BD5\u542C(\u53EF\u80FD\u9700VIP)\uFF0C\u8DF3\u8FC7`);
        }
        return upgradeToHttps(res.url || url);
      }
      module.exports = { wyOuterGetUrl };
    }
  });


  var require_cxzjaWy2 = __commonJS({
    "src/handlers/cxzjaWy.js"(exports, module) {
      var { ERROR_CODES, USER_CONFIG, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require_runtime();
      var { assertProviderPlatform, resolveWyExtraSongId, CXZJA_WY_LEVEL, CXZJA_WY_API, previewFragmentError } = require_shared();
      async function cxzjaWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["wy"], "CXZJA\u7F51\u6613\u4EC5\u652F\u6301wy\u5E73\u53F0");
        const id = resolveWyExtraSongId(songId, songInfo, "CXZJA\u7F51\u6613");
        const q = String(quality || "128k").toLowerCase();
        const level = CXZJA_WY_LEVEL[q];
        if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: CXZJA\u7F51\u6613\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const token = String(USER_CONFIG.cxzjaWyToken || "").trim();
        if (!token) {
          const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: CXZJA\u7F51\u6613\u7F3A\u5C11\u51ED\u636E\u914D\u7F6E\uFF08cxzjaWyToken\uFF09`);
          cfgErr.code = ERROR_CODES.CONFIG_ERROR;
          throw cfgErr;
        }
        const target = `${CXZJA_WY_API}?token=${encodeURIComponent(token)}&mode=json&rid=${encodeURIComponent(id)}&br=${encodeURIComponent(level)}`;
        const res = await httpRequestWithRetry(target, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
          timeout: TIMEOUT_CONFIG.parse,
          follow_max: 5,
          cancelToken
        });
        const body = res && res.body;
        if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: CXZJA\u7F51\u6613\u8FD4\u56DE\u65E0\u6548`);
        const code = Number(body.code);
        if (code === 429 || code === 511 || code === 514) {
          const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: CXZJA\u7F51\u6613\u8BF7\u6C42\u53D7\u9650(${code}${body.msg ? " " + body.msg : ""})`);
          rateErr.code = ERROR_CODES.RATE_LIMIT;
          throw rateErr;
        }
        const msg = body.msg || body.message;
        const url = body.data && typeof body.data.url === "string" ? body.data.url : "";
        if (code !== 200 || !HTTP_URL_REGEX.test(url)) {
          throw new Error(msg ? `${ERROR_CODES.NOT_FOUND}: ${msg}` : `${ERROR_CODES.NOT_FOUND}: CXZJA\u7F51\u6613\u672A\u8FD4\u56DE\u53EF\u7528\u94FE\u63A5`);
        }
        const u = upgradeToHttps(url);
        if (isPreviewFragmentUrl(u)) throw previewFragmentError("CXZJA\u7F51\u6613\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5", u, q);
        return u;
      }
      module.exports = { cxzjaWyGetUrl };
    }
  });


  var require_bileizhenWy2 = __commonJS({
    "src/handlers/bileizhenWy.js"(exports, module) {
      var { ERROR_CODES, assertDeliverableUrl } = require_runtime();
      var { assertProviderPlatform, resolveWyExtraSongId, BILEIZHEN_WY_LEVEL, BILEIZHEN_WY_API } = require_shared();
      async function bileizhenWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["wy"], "LeiZ\u7F51\u6613\u4EC5\u652F\u6301wy\u5E73\u53F0");
        const id = resolveWyExtraSongId(songId, songInfo, "LeiZ\u7F51\u6613");
        const q = String(quality || "128k").toLowerCase();
        const level = BILEIZHEN_WY_LEVEL[q];
        if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: LeiZ\u7F51\u6613\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const u = `${BILEIZHEN_WY_API}?id=${encodeURIComponent(id)}&level=${encodeURIComponent(level)}`;
        return assertDeliverableUrl(u, "LeiZ\u7F51\u6613");
      }
      module.exports = { bileizhenWyGetUrl };
    }
  });


  var require_nanorockyWy2 = __commonJS({
    "src/handlers/nanorockyWy.js"(exports, module) {
      var { ERROR_CODES, assertDeliverableUrl } = require_runtime();
      var { assertProviderPlatform, resolveWyExtraSongId, NANOROCKY_WY_BR, NANOROCKY_WY_API } = require_shared();
      async function nanorockyWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["wy"], "NanoRocky\u7F51\u6613\u4EC5\u652F\u6301wy\u5E73\u53F0");
        const id = resolveWyExtraSongId(songId, songInfo, "NanoRocky\u7F51\u6613");
        const q = String(quality || "128k").toLowerCase();
        const br = NANOROCKY_WY_BR[q];
        if (!br) throw new Error(`${ERROR_CODES.PARAM_ERROR}: NanoRocky\u7F51\u6613\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const u = `${NANOROCKY_WY_API}?server=netease&type=url&id=${encodeURIComponent(id)}&br=${encodeURIComponent(br)}`;
        return assertDeliverableUrl(u, "NanoRocky\u7F51\u6613");
      }
      module.exports = { nanorockyWyGetUrl };
    }
  });


  var require_baimusicWy2 = __commonJS({
    "src/handlers/baimusicWy.js"(exports, module) {
      var { ERROR_CODES, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require_runtime();
      var { assertProviderPlatform, resolveWyExtraSongId, BAIMUSIC_WY_QUALITY, BAIMUSIC_WY_API, isWyCdnDirectUrl, previewFragmentError } = require_shared();
      async function baimusicWyGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["wy"], "baimusic\u7F51\u6613\u4EC5\u652F\u6301wy\u5E73\u53F0");
        const id = resolveWyExtraSongId(songId, songInfo, "baimusic\u7F51\u6613");
        const q = String(quality || "128k").toLowerCase();
        const level = BAIMUSIC_WY_QUALITY[q];
        if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: baimusic\u7F51\u6613\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const target = `${BAIMUSIC_WY_API}?source=wy&musicId=${encodeURIComponent(id)}&quality=${encodeURIComponent(level)}`;
        const res = await httpRequestWithRetry(target, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
          timeout: TIMEOUT_CONFIG.parse,
          follow_max: 5,
          cancelToken
        });
        const body = res && res.body;
        if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: baimusic\u7F51\u6613\u8FD4\u56DE\u65E0\u6548`);
        if (Number(body.code) !== 0) {
          throw new Error(body.msg || body.message ? `${ERROR_CODES.NOT_FOUND}: ${body.msg || body.message}` : `${ERROR_CODES.NOT_FOUND}: baimusic\u7F51\u6613\u672A\u8FD4\u56DE\u53EF\u7528\u94FE\u63A5`);
        }
        const raw = typeof body.url === "string" ? body.url : "";
        if (!HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.NOT_FOUND}: baimusic\u7F51\u6613\u672A\u8FD4\u56DE\u53EF\u7528\u94FE\u63A5`);
        const u = upgradeToHttps(raw);
        if (!isWyCdnDirectUrl(u)) throw new Error(`${ERROR_CODES.NOT_FOUND}: baimusic\u7F51\u6613\u8FD4\u56DE\u975E music.126.net \u76F4\u94FE`);
        if (isPreviewFragmentUrl(u)) throw previewFragmentError("baimusic\u7F51\u6613\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5", u, q);
        return u;
      }
      module.exports = { baimusicWyGetUrl };
    }
  });


  var require_helloworldKw2 = __commonJS({
    "src/handlers/helloworldKw.js"(exports, module) {
      var { ERROR_CODES, getUrlWithFallback, HELLOWORLD_KW_CONVERT_API, HELLOWORLD_KW_CONVERT_FALLBACK_API, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, HTTP_URL_REGEX, assertDeliverableUrl, upgradeToHttps, isAudioPlayable, wrapExecute, cfg, isPreviewFragmentUrl } = require_runtime();
      var { assertProviderPlatform, HELLOWORLD_KW_BR } = require_shared();
      async function helloworldKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["kw"], "helloworld\u4EC5\u652F\u6301kw\u5E73\u53F0");
        const id = (songInfo == null ? void 0 : songInfo.rid) || (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id) || songId;
        if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: helloworld\u7F3A\u5C11kw rid`);
        const q = String(quality || "128k").toLowerCase();
        const br = HELLOWORLD_KW_BR[q] || "2000kflac";
        let lastError = null;
        let preferredError = null;
        const channels = [
          { api: HELLOWORLD_KW_CONVERT_API, user: "0", source: "kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk" },
          { api: HELLOWORLD_KW_CONVERT_FALLBACK_API, user: "0", source: "kwplayer_ar_8.5.5.0_keluze.apk" }
        ];
        for (const channel of channels) {
          const convertUrl = `${channel.api}?f=web&user=${encodeURIComponent(channel.user)}&source=${encodeURIComponent(channel.source)}&type=convert_url_with_sign&rid=${encodeURIComponent(String(id))}&br=${br}`;
          try {
            const res = await httpRequestWithRetry(convertUrl, {
              method: "GET",
              headers: { "User-Agent": getMobileUserAgent() },
              timeout: TIMEOUT_CONFIG.parse,
              cancelToken
            });
            const data = res == null ? void 0 : res.body;
            if (data && typeof data === "object" && Number(data.code) === 200 && data.data && typeof data.data.url === "string" && data.data.url.length > 0) {
              const rawUrl = data.data.url;
              if (HTTP_URL_REGEX.test(rawUrl)) {
                const httpsUrl = assertDeliverableUrl(upgradeToHttps(rawUrl), "helloworld");
                if (!await isAudioPlayable(httpsUrl, 2500, cancelToken)) {
                  const helloworldErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: helloworld\u7B7E\u540DURL\u4E0D\u53EF\u64AD(CDN 410)`);
                  helloworldErr.code = ERROR_CODES.LINK_EXPIRED;
                  throw helloworldErr;
                }
                if (cfg("previewUrlPreFilter", false) && isPreviewFragmentUrl(httpsUrl)) {
                  throw new Error(`${ERROR_CODES.NOT_FOUND}: helloworld\u8FD4\u56DE\u8BD5\u542C\u7247\u6BB5(\u975E\u5B8C\u6574\u7248)\uFF0C\u8DF3\u8FC7`);
                }
                return httpsUrl;
              }
            }
            lastError = new Error(`${ERROR_CODES.NOT_FOUND}: helloworld convert_url\u672A\u8FD4\u56DE\u6709\u6548\u94FE\u63A5`);
          } catch (e) {
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
            lastError = e;
            if (e && (e.code === ERROR_CODES.LINK_EXPIRED || /试听片段/.test(String(e.message || "")))) preferredError = e;
          }
        }
        throw preferredError || lastError || new Error(`${ERROR_CODES.NOT_FOUND}: helloworld\u5931\u8D25`);
      }
      module.exports = { helloworldKwGetUrl };
    }
  });


  var require_changqingVip2 = __commonJS({
    "src/handlers/changqingVip.js"(exports, module) {
      var { createTemplateVipSource, ERROR_CODES, httpRequestWithRetry, TIMEOUT_CONFIG, getMobileUserAgent, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl, titleMatch, artistMatch } = require_runtime();
      var { CHANGQING_KW_URL_TEMPLATE, CHANGQING_KG_URLS, CHANGQING_KG_LEVEL } = require_shared();
      var changqingKwGetUrl = createTemplateVipSource(CHANGQING_KW_URL_TEMPLATE, /kw\.php/, "\u957F\u9752");
      function resolveChangqingKgHash(songId, songInfo, label) {
        const info = songInfo || {};
        const vals = [info.hash, info.mainHash, songId, info.songmid, info.id, info.songId, info.rid];
        for (const v of vals) {
          if (v !== void 0 && v !== null && String(v).trim() !== "") return String(v).trim();
        }
        throw new Error(`${ERROR_CODES.PARAM_ERROR}: ${label}\u7F3A\u5C11kg hash`);
      }
      function changqingKgBodyErrorCode(body) {
        var _a;
        const code = Number(body && ((_a = body.code) != null ? _a : body.status));
        if (code === 429) return ERROR_CODES.RATE_LIMIT;
        if (code >= 500) return ERROR_CODES.SERVER_ERROR;
        return ERROR_CODES.NOT_FOUND;
      }
      async function changqingKgGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        const q = String(quality || "128k").toLowerCase();
        const level = CHANGQING_KG_LEVEL[q];
        if (!level) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u957F\u9752\u6D77\u68E0kg\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const hash = resolveChangqingKgHash(songId, songInfo, "\u957F\u9752\u6D77\u68E0kg");
        const info = songInfo || {};
        let lastErr = null;
        for (let i = 0; i < CHANGQING_KG_URLS.length; i++) {
          const isLast = i === CHANGQING_KG_URLS.length - 1;
          const url = CHANGQING_KG_URLS[i].replace("{id}", encodeURIComponent(hash)).replace("{level}", encodeURIComponent(level));
          try {
            const res = await httpRequestWithRetry(url, {
              method: "GET",
              headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
              timeout: TIMEOUT_CONFIG.parse,
              cancelToken
            }, isLast ? 1 : 0);
            let body = res && res.body;
            if (typeof body === "string") {
              try {
                body = JSON.parse(body);
              } catch (e) {
                throw new Error(`${ERROR_CODES.SERVER_ERROR}: \u957F\u9752\u6D77\u68E0kg\u8FD4\u56DE\u975EJSON`);
              }
            }
            if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: \u957F\u9752\u6D77\u68E0kg\u8FD4\u56DE\u65E0\u6548`);
            const code = Number(body.code);
            if (code !== 200) {
              const ec = changqingKgBodyErrorCode(body);
              const e = new Error(`${ec}: \u957F\u9752\u6D77\u68E0kg\u65E0\u53EF\u7528\u94FE\u63A5${body.msg ? `(${String(body.msg).slice(0, 40)})` : ""}`);
              e.code = ec;
              throw e;
            }
            const data = body.data && typeof body.data === "object" ? body.data : {};
            const gotHash = String(data.hash || data.rid || "").trim();
            const mismatchErr = (msg) => {
              const e = new Error(`${ERROR_CODES.MISMATCH}: ${msg}`);
              e.code = ERROR_CODES.MISMATCH;
              return e;
            };
            if (gotHash && gotHash.toLowerCase() !== hash.toLowerCase()) {
              throw mismatchErr(`\u957F\u9752\u6D77\u68E0kg\u8FD4\u56DEhash\u4E0D\u5339\u914D(${gotHash} != ${hash})`);
            }
            if (info.name && data.name && !titleMatch(data.name, info.name)) {
              throw mismatchErr(`\u957F\u9752\u6D77\u68E0kg\u8FD4\u56DE\u6B4C\u540D\u4E0D\u5339\u914D(${data.name})`);
            }
            if (info.singer && data.artist && !artistMatch(info.singer, data.artist)) {
              throw mismatchErr(`\u957F\u9752\u6D77\u68E0kg\u8FD4\u56DE\u6B4C\u624B\u4E0D\u5339\u914D(${data.artist})`);
            }
            const raw = String(data.url || "").trim();
            if (!raw || !HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u957F\u9752\u6D77\u68E0kg\u672A\u8FD4\u56DE\u76F4\u94FE`);
            const out = upgradeToHttps(raw);
            if (isPreviewFragmentUrl(out)) throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: \u957F\u9752\u6D77\u68E0kg\u53EA\u8FD4\u56DE\u8BD5\u542C\u7247\u6BB5`);
            return out;
          } catch (e) {
            lastErr = e;
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
            const mismatch = e && (String(e.code) === ERROR_CODES.MISMATCH || String(e.message || "").startsWith(ERROR_CODES.MISMATCH + ":"));
            if (mismatch || e && e.code === ERROR_CODES.PREVIEW_FRAGMENT) throw e;
            if (isLast) throw e;
            const switchable = e && (e.code === ERROR_CODES.NETWORK_ERROR || e.code === ERROR_CODES.NETWORK_TIMEOUT || e.code === ERROR_CODES.SERVER_ERROR);
            if (!switchable) throw e;
          }
        }
        throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u957F\u9752\u6D77\u68E0kg\u4E0D\u53EF\u7528`);
      }
      async function changqingGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        if (platform === "kg") return changqingKgGetUrl(platform, songId, quality, songInfo, cancelToken);
        if (platform !== "kw") {
          const e = new Error(`${ERROR_CODES.PARAM_ERROR}: \u957F\u9752\u6D77\u68E0\u4EC5\u652F\u6301kw/kg\u5E73\u53F0`);
          e.code = ERROR_CODES.PARAM_ERROR;
          throw e;
        }
        return changqingKwGetUrl(platform, songId, quality, songInfo, cancelToken);
      }
      module.exports = { changqingKwGetUrl, changqingKgGetUrl, changqingGetUrl };
    }
  });


  var require_yunmgeKw2 = __commonJS({
    "src/handlers/yunmgeKw.js"(exports, module) {
      var { ERROR_CODES, USER_CONFIG, httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, titleMatch, artistMatch, normalizeDurationSec, HTTP_URL_REGEX, upgradeToHttps, assertDeliverableUrl, isPreviewFragmentUrl } = require_runtime();
      var { assertProviderPlatform, resolveKwSongRid, YUNMGE_KW_LABEL, YUNMGE_KW_API, previewFragmentError } = require_shared();
      async function yunmgeKwGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        var _a;
        assertProviderPlatform(platform, ["kw"], "\u4E91\u840C\u9601\u9177\u6211\u4EC5\u652F\u6301kw\u5E73\u53F0");
        const rid = resolveKwSongRid(songId, songInfo, "\u4E91\u840C\u9601\u9177\u6211");
        const q = String(quality || "128k").toLowerCase();
        const label = YUNMGE_KW_LABEL[q];
        if (!label) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u4E91\u840C\u9601\u9177\u6211\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const info = songInfo || {};
        const name = String(info.name || info.title || "").trim();
        const singer = Array.isArray(info.singer) ? info.singer.join(" ") : String(info.singer || info.artist || "").trim();
        if (!name || !singer) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u4E91\u840C\u9601\u9177\u6211\u9700\u8981\u6B4C\u540D\u4E0E\u6B4C\u624B`);
        const token = String(USER_CONFIG.yunmgeKwToken || "").trim();
        if (!token) {
          const cfgErr = new Error(`${ERROR_CODES.CONFIG_ERROR}: \u4E91\u840C\u9601\u9177\u6211\u7F3A\u5C11\u51ED\u636E\u914D\u7F6E\uFF08yunmgeKwToken\uFF09`);
          cfgErr.code = ERROR_CODES.CONFIG_ERROR;
          throw cfgErr;
        }
        const target = `${YUNMGE_KW_API}?token=${encodeURIComponent(token)}&name=${encodeURIComponent(`${name} ${singer}`)}&n=1&num=10`;
        const res = await httpRequestWithRetry(target, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
          timeout: TIMEOUT_CONFIG.parse,
          follow_max: 5,
          cancelToken
        });
        const body = res && res.body;
        if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: \u4E91\u840C\u9601\u9177\u6211\u8FD4\u56DE\u65E0\u6548`);
        const code = Number(body.code);
        if (code === 511 || code === 517 || code === 429 || code === 508 || code === 514) {
          const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: \u4E91\u840C\u9601\u9177\u6211\u8BF7\u6C42\u53D7\u9650(${code}${body.msg ? " " + body.msg : ""})`);
          rateErr.code = ERROR_CODES.RATE_LIMIT;
          throw rateErr;
        }
        const msg = body.msg || body.message;
        if (code === 503 || code === 530) {
          const svcErr = new Error(`${ERROR_CODES.SERVER_ERROR}: \u4E91\u840C\u9601\u9177\u6211\u670D\u52A1\u5F02\u5E38(${code}${msg ? " " + msg : ""})`);
          svcErr.code = ERROR_CODES.SERVER_ERROR;
          throw svcErr;
        }
        if (code !== 200) {
          throw new Error(msg ? `${ERROR_CODES.NOT_FOUND}: ${msg}` : `${ERROR_CODES.NOT_FOUND}: \u4E91\u840C\u9601\u9177\u6211\u672A\u8FD4\u56DE\u53EF\u7528\u94FE\u63A5`);
        }
        const data = body.data;
        if (!data || typeof data !== "object") throw new Error(`${ERROR_CODES.NOT_FOUND}: \u4E91\u840C\u9601\u9177\u6211\u8FD4\u56DE\u65E0\u6570\u636E`);
        if (String(data.song_id === void 0 || data.song_id === null ? "" : data.song_id) !== rid) {
          throw new Error(`${ERROR_CODES.MISMATCH}: \u4E91\u840C\u9601\u9177\u6211\u8FD4\u56DE\u6B4C\u66F2ID\u4E0D\u5339\u914D(${data.song_id} != ${rid})`);
        }
        if (!titleMatch(name, data.name) || !artistMatch(singer, data.artist)) {
          throw new Error(`${ERROR_CODES.MISMATCH}: \u4E91\u840C\u9601\u9177\u6211\u8FD4\u56DE\u6B4C\u540D\u6216\u6B4C\u624B\u4E0D\u5339\u914D`);
        }
        const wantSec = normalizeDurationSec((_a = info.duration) != null ? _a : info.interval);
        const gotSec = normalizeDurationSec(data.duration);
        if (wantSec && gotSec && Math.abs(wantSec - gotSec) > 5) {
          throw new Error(`${ERROR_CODES.MISMATCH}: \u4E91\u840C\u9601\u9177\u6211\u8FD4\u56DE\u65F6\u957F\u4E0D\u5339\u914D(${gotSec}s != ${wantSec}s)`);
        }
        const list = Array.isArray(data.all_bitrates) ? data.all_bitrates : [];
        let candidates = list.filter((it) => it && String(it.label || "").toLowerCase() === label && typeof it.play_url === "string" && HTTP_URL_REGEX.test(it.play_url));
        if (q === "flac") candidates = candidates.filter((it) => /\.flac(?:$|[?#])/i.test(it.play_url));
        if (!candidates.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u4E91\u840C\u9601\u9177\u6211\u65E0 ${q} \u94FE\u63A5`);
        const u = upgradeToHttps(assertDeliverableUrl(candidates[0].play_url, "\u4E91\u840C\u9601\u9177\u6211"));
        if (isPreviewFragmentUrl(u)) throw previewFragmentError("\u4E91\u840C\u9601\u9177\u6211\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5", u, q);
        return u;
      }
      module.exports = { yunmgeKwGetUrl };
    }
  });


  var require_kuwoStream2 = __commonJS({
    "src/handlers/kuwoStream.js"(exports, module) {
      var { ERROR_CODES, httpRequest, getMobileUserAgent } = require_runtime();
      var { assertProviderPlatform, KUWOSTREAM_LEVELS, KUWOSTREAM_API } = require_shared();
      async function kuwoStreamGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["kw"], "\u9177\u6211\u9AD8\u97F3\u8D28\u4EC5\u652F\u6301kw\u5E73\u53F0");
        const info = songInfo || {};
        const rid = info.rid !== void 0 && info.rid !== null && info.rid !== "" ? info.rid : info.songmid !== void 0 && info.songmid !== null && info.songmid !== "" ? info.songmid : info.id !== void 0 && info.id !== null && info.id !== "" ? info.id : songId;
        if (rid === void 0 || rid === null || String(rid).trim() === "") {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u6211\u9AD8\u97F3\u8D28\u7F3A\u5C11kw rid`);
        }
        const q = String(quality || "128k").toLowerCase();
        const levels = KUWOSTREAM_LEVELS[q] || KUWOSTREAM_LEVELS["128k"];
        let lastErr = null;
        for (const level of levels) {
          const url = `${KUWOSTREAM_API}?id=${encodeURIComponent(String(rid).trim())}&level=${level}&stream=1`;
          try {
            const res = await httpRequest(url, {
              method: "GET",
              headers: { "Range": "bytes=0-0", "User-Agent": getMobileUserAgent() },
              timeout: 5e3,
              follow_max: 0,
              cancelToken
            });
            const cr = String(res && res.headers && res.headers["content-range"] || "");
            if (res && res.statusCode === 206 && /bytes\s+0-0\/\d+/i.test(cr)) return url;
            lastErr = new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u6211\u9AD8\u97F3\u8D28 ${level} \u4E0D\u53EF\u7528(HTTP ${res && res.statusCode})`);
          } catch (e) {
            lastErr = e;
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
          }
        }
        throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u6211\u9AD8\u97F3\u8D28\u65E0\u53EF\u7528\u6863\u4F4D`);
      }
      module.exports = { kuwoStreamGetUrl };
    }
  });


  var require_luoyueTx2 = __commonJS({
    "src/handlers/luoyueTx.js"(exports, module) {
      var { ERROR_CODES, httpRequestWithRetry, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require_runtime();
      var { assertProviderPlatform, resolveTxSongMid, LUOYUE_TX_QUALITY, LUOYUE_TX_API, LUOYUE_TX_TIMEOUT_MS, previewFragmentError } = require_shared();
      async function luoyueTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["tx"], "\u843D\u6708\u53EA\u6CE8\u518C\u4E86 tx");
        const mid = resolveTxSongMid(songId, songInfo, "\u843D\u6708tx");
        const selectedQuality = String(quality || "128k").toLowerCase();
        const q = LUOYUE_TX_QUALITY[selectedQuality];
        if (!q) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u843D\u6708tx\u4E0D\u652F\u6301\u97F3\u8D28 ${selectedQuality}`);
        const res = await httpRequestWithRetry(`${LUOYUE_TX_API}?mid=${encodeURIComponent(mid.trim())}&quality=${q}`, {
          method: "GET",
          headers: { "User-Agent": "LX-Music-Mobile", "Referer": "https://api.vkeys.cn/" },
          timeout: LUOYUE_TX_TIMEOUT_MS,
          cancelToken
        }, 1);
        const d = res && res.body;
        if (!d || Number(d.code) !== 0) {
          const upstreamMsg = d && (d.message || d.msg) || "\u54CD\u5E94\u5F02\u5E38";
          if (String(d && d.code) === "110001" || /风控|限流|频繁|rate\s*limit|too\s*many\s*requests|cookie\s*异常/i.test(String(upstreamMsg))) {
            const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: \u843D\u6708tx ${upstreamMsg}`);
            rateErr.code = ERROR_CODES.RATE_LIMIT;
            throw rateErr;
          }
          const notFoundErr = new Error(`${ERROR_CODES.NOT_FOUND}: \u843D\u6708tx ${upstreamMsg}`);
          notFoundErr.code = ERROR_CODES.NOT_FOUND;
          throw notFoundErr;
        }
        const url = d.data && typeof d.data.url === "string" ? d.data.url : "";
        if (!url || !HTTP_URL_REGEX.test(url)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: \u843D\u6708tx \u672A\u8FD4\u56DE\u53EF\u7528\u76F4\u94FE`);
        const u = upgradeToHttps(url);
        if (isPreviewFragmentUrl(u)) {
          throw previewFragmentError("\u843D\u6708tx\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5", u, selectedQuality);
        }
        return u;
      }
      module.exports = { luoyueTxGetUrl };
    }
  });


  var require_qingliangTx2 = __commonJS({
    "src/handlers/qingliangTx.js"(exports, module) {
      var { httpRequestWithRetry, getMobileUserAgent, upgradeToHttps, isPreviewFragmentUrl, ERROR_CODES, HTTP_URL_REGEX } = require_runtime();
      var { assertProviderPlatform, resolveTxSongMid, QINGLIANG_TX_URL, QINGLIANG_TX_TIMEOUT_MS, trialMarkOf, previewFragmentError, QINGLIANG_TX_BACKUP_URL } = require_shared();
      var qingliangPrimaryCooldownUntil = 0;
      var QINGLIANG_TX_PRIMARY_COOLDOWN_MS = 10 * 60 * 1e3;
      async function qingliangTxGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["tx"], "\u6674\u4EAE\u53EA\u6CE8\u518C\u4E86 tx");
        const mid = resolveTxSongMid(songId, songInfo, "\u6674\u4EAEtx");
        let primaryErr = null;
        if (Date.now() >= qingliangPrimaryCooldownUntil) {
          try {
            const res = await httpRequestWithRetry(QINGLIANG_TX_URL, {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Referer": "https://music.lzmhhh.com/",
                "User-Agent": getMobileUserAgent()
              },
              body: `id=${encodeURIComponent(mid.trim())}&type=qq`,
              timeout: QINGLIANG_TX_TIMEOUT_MS,
              cancelToken
            }, 1);
            const d = res && res.body;
            const code = d && d.code !== void 0 && d.code !== null ? String(d.code) : "";
            const data = d && d.data;
            const url = typeof data === "string" ? data : data && typeof data.url === "string" ? data.url : "";
            if (code === "1" && typeof url === "string" && /^https?:/.test(url)) {
              const u = upgradeToHttps(url);
              if (trialMarkOf(d) || isPreviewFragmentUrl(u)) {
                throw previewFragmentError("\u6674\u4EAEtx\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5", u, "128k");
              }
              return u;
            }
            primaryErr = new Error(`${ERROR_CODES.NOT_FOUND}: \u6674\u4EAE\u4E3B\u7EBF\u8DEF\u672A\u8FD4\u56DE\u6709\u6548\u76F4\u94FE(code=${code || "?"})`);
          } catch (primaryCatch) {
            primaryErr = primaryCatch;
            if (primaryErr && (primaryErr.name === "AbortError" || primaryErr.code === ERROR_CODES.CANCELED || primaryErr.code === ERROR_CODES.PREVIEW_FRAGMENT || primaryErr.code === ERROR_CODES.PARAM_ERROR)) throw primaryErr;
            if (primaryErr && primaryErr.code === ERROR_CODES.LINK_EXPIRED) {
              qingliangPrimaryCooldownUntil = Date.now() + QINGLIANG_TX_PRIMARY_COOLDOWN_MS;
            }
          }
        } else {
          primaryErr = new Error(`${ERROR_CODES.LINK_EXPIRED}: \u6674\u4EAE\u4E3B\u7EBF\u8DEF\u51B7\u5374\u4E2D(\u6700\u8FD1\u4E00\u6B21\u9274\u6743\u5931\u8D25)`);
        }
        try {
          return await qingliangTxBackupGetUrl(mid.trim(), cancelToken);
        } catch (backupErr) {
          if (backupErr && (backupErr.name === "AbortError" || backupErr.code === ERROR_CODES.CANCELED || backupErr.code === ERROR_CODES.PREVIEW_FRAGMENT || backupErr.code === ERROR_CODES.PARAM_ERROR)) throw backupErr;
          const pickCode = (e) => e && e.code && e.code !== ERROR_CODES.NOT_FOUND ? e.code : "";
          const code = pickCode(backupErr) || pickCode(primaryErr) || ERROR_CODES.NOT_FOUND;
          const err = new Error(`${code}: \u6674\u4EAEtx\u4E3B\u7EBF\u8DEF\u5931\u8D25(${primaryErr && primaryErr.message ? primaryErr.message : primaryErr})\uFF0C\u5907\u7EBF\u8DEF\u4EA6\u5931\u8D25(${backupErr && backupErr.message ? backupErr.message : backupErr})`);
          err.code = code;
          err.detail = [primaryErr, backupErr];
          throw err;
        }
      }
      async function qingliangTxBackupGetUrl(mid, cancelToken = null) {
        const res = await httpRequestWithRetry(`${QINGLIANG_TX_BACKUP_URL}?mid=${encodeURIComponent(mid)}&type=json`, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent() },
          timeout: QINGLIANG_TX_TIMEOUT_MS,
          cancelToken
        }, 1);
        const d = res && res.body;
        if (!d || Number(d.code) !== 200) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6674\u4EAE\u5907\u7EBF\u8DEF\u54CD\u5E94\u5F02\u5E38(${d && (d.msg || d.message) || "\u672A\u77E5"})`);
        const raw = typeof d.music_url === "string" ? d.music_url.trim() : "";
        if (!raw || !HTTP_URL_REGEX.test(raw)) throw new Error(`${ERROR_CODES.SERVER_ERROR}: \u6674\u4EAE\u5907\u7EBF\u8DEF\u672A\u8FD4\u56DE\u53EF\u7528\u76F4\u94FE`);
        const u = upgradeToHttps(raw);
        if (isPreviewFragmentUrl(u)) {
          throw previewFragmentError("\u6674\u4EAE\u5907\u7EBF\u8DEF\u53EA\u7ED9\u8BD5\u542C\u7247\u6BB5", u, "320k");
        }
        return u;
      }
      module.exports = { qingliangPrimaryCooldownUntil, qingliangTxGetUrl, qingliangTxBackupGetUrl };
    }
  });


  var require_xinghaiBackend2 = __commonJS({
    "src/handlers/xinghaiBackend.js"(exports, module) {
      var { getHashOrMid, ERROR_CODES, XINGHAI_BACKEND_APIS, httpRequestWithRetry, TIMEOUT_CONFIG, RETRY_TIMES } = require_runtime();
      var { assertProviderPlatform, XINGHAI_BACKEND_QUALITY } = require_shared();
      async function xinghaiBackendGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        assertProviderPlatform(platform, ["kw", "wy", "kg"], "\u661F\u6D77\u540E\u7AEF\u4EC5\u652F\u6301kw/wy/kg\u5E73\u53F0");
        const selectedQuality = String(quality || "128k").toLowerCase();
        const pickId = (...vals) => {
          for (const v of vals) if (v !== void 0 && v !== null && String(v).trim() !== "") return v;
          return null;
        };
        const id = platform === "kg" ? pickId(songInfo == null ? void 0 : songInfo.hash, songInfo == null ? void 0 : songInfo.mainHash, songId, songInfo == null ? void 0 : songInfo.songmid, songInfo == null ? void 0 : songInfo.id) : platform === "wy" ? pickId(songInfo == null ? void 0 : songInfo.songmid, songInfo == null ? void 0 : songInfo.id, songInfo == null ? void 0 : songInfo.songId, songInfo == null ? void 0 : songInfo.rid, songId) : pickId(songInfo == null ? void 0 : songInfo.songmid, songInfo == null ? void 0 : songInfo.id, songInfo == null ? void 0 : songInfo.songId, songInfo == null ? void 0 : songInfo.rid, songId, getHashOrMid(songInfo));
        if (!id) {
          const idErr = new Error(`${ERROR_CODES.PARAM_ERROR}: \u661F\u6D77\u540E\u7AEF\u7F3A\u5C11 songmid/hash\uFF0C\u65E0\u6CD5\u5B9A\u4F4D\u6B4C\u66F2`);
          idErr.code = ERROR_CODES.PARAM_ERROR;
          throw idErr;
        }
        const qMap = XINGHAI_BACKEND_QUALITY[platform] || {};
        const params = {
          source: platform,
          name: (songInfo == null ? void 0 : songInfo.name) || "",
          singer: (songInfo == null ? void 0 : songInfo.singer) || "",
          interval: (songInfo == null ? void 0 : songInfo.interval) || (songInfo == null ? void 0 : songInfo.duration) || "",
          albumName: (songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album) || "",
          quality: qMap[selectedQuality] || selectedQuality
        };
        if (platform === "kg") params.mainHash = id;
        else params.songmid = id;
        const query = Object.keys(params).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join("&");
        let res = null;
        let lastError = null;
        for (let i = 0; i < XINGHAI_BACKEND_APIS.length; i++) {
          try {
            res = await httpRequestWithRetry(`${XINGHAI_BACKEND_APIS[i]}?${query}`, {
              method: "GET",


              headers: {
                "X-Client": "lx-aggregate/12.0",
                "User-Agent": "LX-Music-Mobile"
              },
              timeout: TIMEOUT_CONFIG.parse,
              cancelToken
            }, i === XINGHAI_BACKEND_APIS.length - 1 ? RETRY_TIMES : 0);
            break;
          } catch (e) {
            lastError = e;
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
            const switchable = e && (e.code === ERROR_CODES.NETWORK_ERROR || e.code === ERROR_CODES.NETWORK_TIMEOUT || e.code === ERROR_CODES.SERVER_ERROR);
            if (!switchable) throw e;
          }
        }
        if (!res) throw lastError || new Error(`${ERROR_CODES.NETWORK_ERROR}: \u661F\u6D77\u540E\u7AEF\u57DF\u540D\u4E0D\u53EF\u8FBE`);
        const body = res.body;
        if (!body || typeof body !== "object") throw new Error(`${ERROR_CODES.SERVER_ERROR}: \u661F\u6D77\u540E\u7AEF\u8FD4\u56DE\u65E0\u6548`);
        if (Number(body.code) === 429) {
          const rateErr = new Error(`${ERROR_CODES.RATE_LIMIT}: \u661F\u6D77\u540E\u7AEF\u8BF7\u6C42\u8FC7\u9891${body.msg ? `(${String(body.msg).slice(0, 60)})` : ""}`);
          rateErr.code = ERROR_CODES.RATE_LIMIT;
          throw rateErr;
        }
        if (Number(body.code) !== 200 || !body.url) throw new Error(body.msg ? `${ERROR_CODES.NOT_FOUND}: ${body.msg}` : `${ERROR_CODES.NOT_FOUND}: \u661F\u6D77\u540E\u7AEF\u65E0\u53EF\u7528\u94FE\u63A5`);
        return String(body.url).replace(/^http:\/\//i, "https://");
      }
      module.exports = { xinghaiBackendGetUrl };
    }
  });


  var require_audius2 = __commonJS({
    "src/handlers/audius.js"(exports, module) {
      var { ERROR_CODES, httpRequestWithRetry, getMobileUserAgent } = require_runtime();
      var { assertProviderPlatform, AUDIUS_API, AUDIUS_APP_NAME, AUDIUS_TIMEOUT_MS } = require_shared();
      async function audiusGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        var _a;
        assertProviderPlatform(platform, ["au"], "audius \u53EA\u6CE8\u518C au \u5E73\u53F0");
        const id = String(songInfo && ((_a = songInfo.songmid) != null ? _a : songInfo.id) || songId || "").trim();
        if (!id) throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius \u7F3A songmid`);
        const selectedQuality = String(quality || "320k").toLowerCase();
        if (selectedQuality !== "128k" && selectedQuality !== "320k") {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: audius \u4E0D\u652F\u6301\u97F3\u8D28 ${selectedQuality}`);
        }
        const res = await httpRequestWithRetry(`${AUDIUS_API}/tracks/${encodeURIComponent(id)}?app_name=${AUDIUS_APP_NAME}`, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent() },
          timeout: AUDIUS_TIMEOUT_MS,
          cancelToken
        }, 1);
        const t = res && res.body && res.body.data;
        if (!t || t.id !== id) throw new Error(`${ERROR_CODES.NOT_FOUND}: audius \u66F2\u76EE\u4E0D\u5B58\u5728(${id})`);
        if (t.is_streamable !== true) throw new Error(`${ERROR_CODES.NOT_FOUND}: audius \u66F2\u76EE\u4E0D\u53EF\u6D41\u5F0F(${id})`);
        return `${AUDIUS_API}/tracks/${encodeURIComponent(id)}/stream?app_name=${AUDIUS_APP_NAME}`;
      }
      module.exports = { audiusGetUrl };
    }
  });


  var require_nianxinMcp2 = __commonJS({
    "src/handlers/nianxinMcp.js"(exports, module) {
      var { ERROR_CODES } = require_runtime();
      var { assertProviderPlatform, NIANXIN_MCP_LEVELS, NIANXIN_KW_BASE, NIANXIN_MCP_BASE } = require_shared();
      async function nianxinMcpGetUrl(platform, songId, quality, songInfo) {
        assertProviderPlatform(platform, ["wy", "kw"], "\u5FF5\u5FC3MCP\u4EC5\u652F\u6301wy/kw");
        const info = songInfo || {};
        const q = String(quality || "128k").toLowerCase();
        const level = NIANXIN_MCP_LEVELS[q] || "standard";
        let id = "";
        if (platform === "kw") {
          if (q !== "128k" && q !== "320k" && q !== "flac") {
            throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u5FF5\u5FC3MCP kw\u4EC5\u652F\u6301128k/320k/flac`);
          }
          id = info.rid || info.songmid || info.id || songId || "";
          if (id === void 0 || id === null || String(id).trim() === "") {
            throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u5FF5\u5FC3MCP\u7F3A\u5C11\u6B4C\u66F2ID`);
          }
          return `${NIANXIN_KW_BASE}?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
        }
        id = info.songmid || info.id || info.songId || info.hash || songId || "";
        if (id === void 0 || id === null || String(id).trim() === "") {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u5FF5\u5FC3MCP\u7F3A\u5C11\u6B4C\u66F2ID`);
        }
        return `${NIANXIN_MCP_BASE}wy.php?id=${encodeURIComponent(String(id).trim())}&level=${level}&type=mp3`;
      }
      module.exports = { nianxinMcpGetUrl };
    }
  });


  var require_miguOfficial2 = __commonJS({
    "src/handlers/miguOfficial.js"(exports, module) {
      var { httpRequestWithRetry, getMobileUserAgent, TIMEOUT_CONFIG, titleMatch, artistMatch, normalizeDurationSec, ERROR_CODES, toBytes, upgradeToHttps } = require_runtime();
      var { MIGU_SEARCH_API, assertProviderPlatform, MIGU_LISTEN_API, MIGU_H5_LISTEN_API, MIGU_H5_SECURE_KEY } = require_shared();
      async function miguSearchOnce(keyword, name, singer, wantSec, cancelToken = null) {
        const searchSwitch = encodeURIComponent(JSON.stringify({ song: 1 }));
        const url = `${MIGU_SEARCH_API}?text=${encodeURIComponent(String(keyword))}&pageNo=1&pageSize=12&searchSwitch=${searchSwitch}`;
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          headers: { "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
          timeout: TIMEOUT_CONFIG.parse,
          cancelToken
        }, 1);
        const body = res && res.body;
        const arr = body && body.songResultData && body.songResultData.result;
        if (!Array.isArray(arr) || !arr.length) return null;
        const clean = (v) => String(v || "").replace(/<[^>]+>/g, "").trim();
        const matched = arr.filter((it) => {
          if (!it || typeof it !== "object") return false;
          const t = clean(it.name);
          if (!t || !titleMatch(t, name)) return false;
          if (!singer) return true;
          const singers = Array.isArray(it.singers) ? it.singers.map((x) => clean(x && x.name)).filter(Boolean).join("/") : "";
          return !!singers && artistMatch(singer, singers);
        });
        if (!matched.length) return null;
        const hit = matched.find((it) => {
          const d = normalizeDurationSec(it.duration || it.length || it.interval);
          return !wantSec || !d || Math.abs(d - wantSec) <= 5;
        });
        if (!hit) return null;
        return {
          contentId: String(hit.contentId || hit.id || "").trim(),
          copyrightId: String(hit.copyrightId || "").trim()
        };
      }
      async function miguSearchSong(name, singer, wantSec, cancelToken = null) {
        if (!name) return null;
        const songName = String(name).trim();
        const singerText = Array.isArray(singer) ? singer.filter(Boolean).join(" ") : String(singer || "").trim();
        const combined = singerText ? `${songName} ${singerText}`.trim() : songName;
        const first = await miguSearchOnce(combined, songName, singerText, wantSec, cancelToken);
        if (first || !singerText) return first;
        return miguSearchOnce(songName, songName, singerText, wantSec, cancelToken);
      }
      function miguRewriteQualityUrl(rawUrl, quality) {
        let u = "";
        try {
          u = decodeURIComponent(String(rawUrl || "")).trim();
        } catch (e) {
          u = String(rawUrl || "").trim();
        }
        if (!u) return "";
        const q = String(quality || "128k").toLowerCase();
        if (q === "320k") {
          u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero/ig, "\u6807\u6E05\u9AD8\u6E05/MP3_320_16_Stero");
          u = u.replace(/\.flac(?=\?|$)/i, ".mp3");
        } else if (q === "flac") {
          u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero|歌曲下载\/flac_24bit|歌曲下载\/flac/ig, "\u6B4C\u66F2\u4E0B\u8F7D/flac");
          u = u.replace(/\.mp3(?=\?|$)/i, ".flac");
        } else if (q === "flac24bit") {
          u = u.replace(/(?:标清高清\/)?MP3_(?:128|320)_16_Stero|歌曲下载\/flac_24bit|歌曲下载\/flac/ig, "\u6B4C\u66F2\u4E0B\u8F7D/flac_24bit");
          u = u.replace(/\.mp3(?=\?|$)/i, ".flac");
        }
        return encodeURI(u).replace(/^http:\/\//i, "https://");
      }
      function miguH5DeviceId() {
        let hex = "";
        for (let i = 0; i < 32; i++) hex += "0123456789abcdef"[Math.floor(Math.random() * 16)];
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`.toUpperCase();
      }
      function miguExtractH5Url(body) {
        if (!body) return "";
        if (typeof body === "object" && !Array.isArray(body) && body.data && typeof body.data.url === "string") return body.data.url;
        const bytes = toBytes(body);
        if (!bytes || bytes.length < 5 || bytes[0] !== 171 || bytes[1] !== 205 || bytes[2] !== 1) return "";
        const key = [];
        for (let i = 0; i < MIGU_H5_SECURE_KEY.length; i++) key.push(MIGU_H5_SECURE_KEY.charCodeAt(i) & 255);
        const t = bytes[3];
        const out = new Uint8Array(bytes.length - 4);
        for (let s = 0, c = 4; c < bytes.length; c++, s++) out[s] = bytes[c] + t - key[s % key.length] & 255;
        let pct = "";
        for (let i = 0; i < out.length; i++) pct += "%" + (out[i] < 16 ? "0" : "") + out[i].toString(16);
        let json = "";
        try {
          json = decodeURIComponent(pct);
        } catch (e) {
          return "";
        }
        try {
          const obj = json ? JSON.parse(json) : null;
          if (obj && obj.data && typeof obj.data.url === "string") return obj.data.url;
        } catch (e) {
        }
        return "";
      }
      async function miguH5FallbackGetUrl(contentId, copyrightId, cancelToken = null) {
        const query = [
          "contentId=" + encodeURIComponent(contentId),
          "copyrightId=" + encodeURIComponent(copyrightId || ""),
          "resourceType=2",
          "netType=01",
          "toneFlag=PQ",
          "scene=",
          "lowerQualityContentId=" + encodeURIComponent(contentId)
        ].join("&");
        const url = `${MIGU_H5_LISTEN_API}?${query}`;
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          binary: true,
          headers: {
            "birth": "h5page",
            "channel": "014X031",
            "subchannel": "014X031",
            "mgm-network-operators": "02",
            "mgm-user-agent": "",
            "recommendstatus": "1",
            "signature": "1",
            "test": "00",
            "ua": "Android_migu",
            "uid": "",
            "version": "6.8.8",
            "deviceId": miguH5DeviceId(),
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
            "Referer": "https://y.migu.cn/",
            "Accept": "application/json, text/plain, " + String.fromCharCode(42, 47, 42)
          },
          timeout: TIMEOUT_CONFIG.parse,
          cancelToken
        }, 0);
        const rawUrl = miguExtractH5Url(res && res.body);
        if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u54AA\u5495H5 v2.4 \u89E3\u5BC6\u540E\u65E0\u64AD\u653E\u5730\u5740`);
        return upgradeToHttps(rawUrl);
      }
      async function miguOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        var _a;
        assertProviderPlatform(platform, ["mg"], "\u54AA\u5495\u5B98\u65B9\u4EC5\u652F\u6301mg\u5E73\u53F0");
        const info = songInfo || {};
        const wantSec = normalizeDurationSec((_a = info.duration) != null ? _a : info.interval);
        let contentId = info.contentId || info.songmid || info.id || songId || "";
        let copyrightId = info.copyrightId || info.meta && info.meta.copyrightId || "";
        if (!contentId || !copyrightId) {
          const found = await miguSearchSong(info.name, info.singer, wantSec, cancelToken);
          if (found) {
            if (!contentId) contentId = found.contentId;
            if (!copyrightId) copyrightId = found.copyrightId;
          }
        }
        contentId = String(contentId || "").trim();
        copyrightId = String(copyrightId || "").trim();
        if (!contentId || !copyrightId) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u54AA\u5495\u7F3A\u5C11contentId/copyrightId\u4E14\u641C\u7D22\u672A\u547D\u4E2D`);
        }
        const url = `${MIGU_LISTEN_API}?contentId=${encodeURIComponent(contentId)}&copyrightId=${encodeURIComponent(copyrightId)}&resourceType=2&toneFlag=PQ`;
        const res = await httpRequestWithRetry(url, {
          method: "GET",
          headers: { "Channel": "014X031", "User-Agent": getMobileUserAgent(), "Accept": "application/json" },
          timeout: TIMEOUT_CONFIG.parse,
          cancelToken
        }, 1);
        const body = res && res.body;
        const baseUrl = body && body.data && body.data.url;
        let out = "";
        if (body && String(body.code) === "000000" && baseUrl) out = miguRewriteQualityUrl(baseUrl, quality);
        if (!out && String(quality || "128k").toLowerCase() === "128k") {
          try {
            out = await miguH5FallbackGetUrl(contentId, copyrightId, cancelToken);
          } catch (e) {
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
          }
        }
        if (!out) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u54AA\u5495\u5B98\u65B9\u672A\u8FD4\u56DE\u53EF\u7528URL${body && body.info ? `(${String(body.info).slice(0, 30)})` : ""}`);
        }
        return out;
      }
      module.exports = { miguSearchOnce, miguSearchSong, miguRewriteQualityUrl, miguExtractH5Url, miguH5FallbackGetUrl, miguOfficialGetUrl };
    }
  });


  var require_qishuiFallback2 = __commonJS({
    "src/handlers/qishuiFallback.js"(exports, module) {
      var { ERROR_CODES, httpRequest, normalizeDurationSec, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require_runtime();
      var { qsNormText, QISHUI_TRACK_V2_API, QISHUI_OFFICIAL_UA, QISHUI_OFFICIAL_TIMEOUT_MS, QISHUI_VEHICLE_API, QISHUI_MOLAN_QUALITY, QISHUI_MOLAN_EXPECT, QISHUI_MOLAN_API, QISHUI_MOLAN_UA, QISHUI_MOLAN_TIMEOUT_MS, QISHUI_QS_QUALITY, QISHUI_QS_HOSTS } = require_shared();
      function qishuiToken() {
        const payload = JSON.stringify({
          device_id: QISHUI_DEVICE_ID,
          ip: "0.0.0.0",
          timestamp: Math.floor(Date.now() / 1e3),
          random: Math.random().toString(36).slice(2, 12)
        });
        try {
          const u = utils && utils.buffer;
          if (u && typeof u.from === "function" && typeof u.bufToString === "function") {
            return u.bufToString(u.from(payload, "utf-8"), "base64");
          }
        } catch (e) {
        }
        const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        const bytes = [];
        for (const ch of String(payload)) {
          const cp = ch.codePointAt(0) || 0;
          if (cp < 128) bytes.push(cp);
          else if (cp < 2048) bytes.push(192 | cp >> 6, 128 | cp & 63);
          else if (cp < 65536) bytes.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
          else bytes.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
        }
        let out = "";
        for (let i = 0; i < bytes.length; i += 3) {
          const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
          out += b64[a >> 2] + b64[(a & 3) << 4 | b >> 4] + (i + 1 < bytes.length ? b64[(b & 15) << 2 | c >> 6] : "=") + (i + 2 < bytes.length ? b64[c & 63] : "=");
        }
        return out;
      }
      var QISHUI_DEVICE_ID = "lx-source-" + Math.random().toString(36).slice(2, 10);
      async function qishuiOriginalWavGetUrl(trackId, wantSec, cancelToken = null) {
        const id = String(trackId || "").trim();
        if (!id) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u66F2\u7F3A\u5C11 track_id`);
        const tUrl = `${QISHUI_TRACK_V2_API}?track_id=${encodeURIComponent(id)}&device_platform=web`;
        const tRes = await httpRequest(tUrl, {
          method: "GET",
          headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
          timeout: QISHUI_OFFICIAL_TIMEOUT_MS,
          cancelToken
        });
        const tb = tRes && tRes.body;
        const tr = tb && tb.track;
        if (!tr || String(tr.id || "") !== id) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u66F2\u6821\u9A8C\u5931\u8D25(track_id \u4E0D\u4E00\u81F4)`);
        }
        const trSec = normalizeDurationSec(tr.duration);
        if (wantSec && trSec && Math.abs(trSec - wantSec) > 5) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u66F2\u65F6\u957F\u4E0D\u5339\u914D(${trSec}s vs ${wantSec}s)`);
        }
        const vid = String(tr.vid || "").trim();
        if (!vid) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u66F2\u7F3A\u5C11 vid`);
        const vUrl = `${QISHUI_VEHICLE_API}?video_id=${encodeURIComponent(vid)}&codec_type=6&format_type=0`;
        const vRes = await httpRequest(vUrl, {
          method: "GET",
          headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
          timeout: QISHUI_OFFICIAL_TIMEOUT_MS,
          cancelToken
        });
        const vb = vRes && vRes.body;
        if (!vb || Number(vb.errno) !== 0) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u7248\u53D6\u94FE\u5931\u8D25(${vb && vb.msg || "errno"})`);
        }
        const vd = vb.data || {};
        let vm = vd.video_model;
        if (typeof vm === "string") {
          try {
            vm = JSON.parse(vm);
          } catch (_) {
            vm = null;
          }
        }
        const modelList = vm && vm.video_list;
        const keys = modelList && typeof modelList === "object" ? Object.keys(modelList) : [];
        let picked = null;
        let pickedKey = "";
        for (const k of keys) {
          const it = modelList[k];
          if (!it || typeof it !== "object") continue;
          if (String(it.quality || "").toLowerCase() !== "original") continue;
          if (String(it.vtype || "").toLowerCase() !== "wav") continue;
          if (it.encryption_method) continue;
          if (!it.main_url) continue;
          picked = it;
          pickedKey = k;
          break;
        }
        if (!picked) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u672A\u8FD4\u56DE\u672A\u52A0\u5BC6\u7684\u539F\u59CB WAV \u6863`);
        const arr = Array.isArray(vd.video_list) ? vd.video_list : [];
        let entry = arr[keys.indexOf(pickedKey)];
        if (!entry || typeof entry.main_url !== "string" || !HTTP_URL_REGEX.test(entry.main_url)) {
          entry = arr.find((x) => x && typeof x.main_url === "string" && HTTP_URL_REGEX.test(x.main_url));
        }
        if (!entry) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u59CB WAV \u7F3A\u5C11\u53EF\u64AD\u76F4\u94FE`);
        const u = upgradeToHttps(entry.main_url);
        if (isPreviewFragmentUrl(u)) {
          throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: \u6C7D\u6C34\u539F\u59CB WAV \u94FE\u63A5\u7591\u4F3C\u8BD5\u542C\u7247\u6BB5`);
        }
        return u;
      }
      function qishuiHitScore(it, wantName, wantSinger, wantSec) {
        const n = qsNormText(it && it.name);
        const a = qsNormText(it && it.artist);
        const sec = Number(it && it.duration) / 1e3;
        const diff = wantSec && sec > 0 ? Math.abs(sec - wantSec) : 9999;
        return (n === wantName ? 0 : 1e4) + (wantSinger && a === wantSinger ? 0 : wantSinger ? 5e3 : 0) + diff;
      }
      async function qishuiMolanGetUrl(trackId, quality, cancelToken = null) {
        const id = String(trackId || "").trim();
        if (!id) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34 molan \u7F3A\u5C11 track_id`);
        const q = String(quality || "128k").toLowerCase();
        const code = QISHUI_MOLAN_QUALITY[q];
        const expect = QISHUI_MOLAN_EXPECT[q];
        if (!code) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u6C7D\u6C34 molan \u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const url = `${QISHUI_MOLAN_API}?id=${encodeURIComponent(id)}&quality=${code}`;
        const res = await httpRequest(url, {
          method: "GET",
          headers: { "User-Agent": QISHUI_MOLAN_UA, "key": "molan", "Accept": "application/json" },
          timeout: QISHUI_MOLAN_TIMEOUT_MS,
          cancelToken
        });
        const body = res && res.body;
        const d = body && body.data;
        if (!body || Number(body.code) !== 0 || !d || typeof d !== "object") {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34 molan \u672A\u8FD4\u56DE\u6709\u6548\u94FE\u63A5${body && body.msg ? `(${String(body.msg).slice(0, 30)})` : ""}`);
        }
        if (d.playable === false) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34 molan \u6807\u8BB0\u4E0D\u53EF\u64AD`);
        if (d.encrypted === true) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34 molan \u8FD4\u56DE\u52A0\u5BC6\u94FE\u63A5`);
        if (String(d.actual_quality || "").toLowerCase() !== expect) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34 molan \u5B9E\u9645\u97F3\u8D28\u4E0D\u7B26(${String(d.actual_quality || "unknown")} != ${expect})`);
        }
        if (typeof d.url !== "string" || !HTTP_URL_REGEX.test(d.url)) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34 molan \u7F3A\u5C11\u53EF\u64AD\u76F4\u94FE`);
        }
        return upgradeToHttps(d.url);
      }
      async function qishuiFallbackGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        var _a;
        if (!platform || !["kw", "wy", "tx", "mg", "kg"].includes(platform)) {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u6C7D\u6C34\u515C\u5E95\u4E0D\u652F\u6301\u8BE5\u5E73\u53F0`);
        }
        const info = songInfo || {};
        const name = String(info.name || "").trim();
        const singer = String(info.singer || "").trim();
        if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u6C7D\u6C34\u515C\u5E95\u7F3A\u5C11\u6B4C\u540D`);
        const q = String(quality || "128k").toLowerCase();
        if (q !== "128k" && q !== "320k" && q !== "flac") {
          throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u6C7D\u6C34\u515C\u5E95\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        }
        const qsQuality = QISHUI_QS_QUALITY[q] || "highest";
        const wantName = qsNormText(name);
        const wantSinger = qsNormText(singer);
        const wantSec = normalizeDurationSec((_a = info.duration) != null ? _a : info.interval);
        let lastErr = null;
        let flacMatched = false;
        const molanFailedIds = Object.create(null);
        const tryMolan = async (hit) => {
          const key = String(hit && hit.id);
          if (molanFailedIds[key]) return null;
          try {
            return await qishuiMolanGetUrl(hit.id, q, cancelToken);
          } catch (e) {
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
            molanFailedIds[key] = true;
            lastErr = e;
            return null;
          }
        };
        for (const host of QISHUI_QS_HOSTS) {
          try {
            const searchUrl = `https://${host}/lx/api/qs.php?action=search&keywords=${encodeURIComponent(name)}&page=1`;
            const sRes = await httpRequest(searchUrl, {
              method: "GET",
              headers: { "User-Agent": "lx-music", "Accept": "application/json" },
              timeout: 6e3,
              cancelToken
            });
            const sb = sRes && sRes.body;
            const list = sb && sb.list;
            if (!sb || Number(sb.code) !== 200 || !Array.isArray(list) || !list.length) {
              throw new Error("\u6C7D\u6C34\u641C\u7D22\u65E0\u7ED3\u679C");
            }
            const matched = list.filter((it) => {
              if (!it || typeof it !== "object") return false;
              const n = qsNormText(it.name);
              if (!n) return false;
              if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
              if (wantSinger) {
                const a = qsNormText(it.artist);
                if (!a || !a.includes(wantSinger) && !wantSinger.includes(a)) return false;
              }
              return it.id !== void 0 && it.id !== null && String(it.id).trim() !== "";
            });
            if (!matched.length) {
              const missErr = new Error("\u6C7D\u6C34\u641C\u7D22\u672A\u547D\u4E2D\u540C\u540D\u6B4C\u624B\u5339\u914D");
              missErr.noRetryHost = true;
              throw missErr;
            }
            let hit;
            if (q === "flac") {
              const durOk = matched.filter((it) => {
                const sec2 = Number(it.duration) / 1e3;
                return !wantSec || !sec2 || Math.abs(sec2 - wantSec) <= 5;
              });
              if (!durOk.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u66F2\u672A\u547D\u4E2D\u65F6\u957F\u5339\u914D`);
              hit = durOk.slice().sort((a, b) => qishuiHitScore(a, wantName, wantSinger, wantSec) - qishuiHitScore(b, wantName, wantSinger, wantSec))[0];
              if (!hit) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u539F\u66F2\u672A\u547D\u4E2D`);
              flacMatched = true;
              const molanUrl2 = await tryMolan(hit);
              if (molanUrl2) return molanUrl2;
              return await qishuiOriginalWavGetUrl(hit.id, wantSec, cancelToken);
            }
            hit = matched.find((it) => {
              const sec2 = Number(it.duration) / 1e3;
              return !wantSec || !sec2 || Math.abs(sec2 - wantSec) <= 30;
            }) || matched[0];
            const molanUrl = await tryMolan(hit);
            if (molanUrl) return molanUrl;
            const chainUrl = `https://${host}/lx/api/?source=qs&quality=${encodeURIComponent(qsQuality)}&songmid=${encodeURIComponent(String(hit.id))}&name=${encodeURIComponent(name)}&singer=${encodeURIComponent(singer)}`;
            const pRes = await httpRequest(chainUrl, {
              method: "GET",
              headers: { "User-Agent": "lx-music", "X-Token": qishuiToken(), "X-Client": "MultiLineSource/v1.0.11" },
              timeout: 6e3,
              cancelToken
            });
            const d = pRes && pRes.body;
            const url = d && (typeof d.url === "string" ? d.url : d.data && typeof d.data.url === "string" ? d.data.url : d.data && typeof d.data.stream_url === "string" ? d.data.stream_url : "");
            if (!d || Number(d.code) !== 200 || !url) {
              throw new Error("\u6C7D\u6C34\u53D6\u94FE\u5931\u8D25" + (d && d.msg ? `: ${String(d.msg).slice(0, 30)}` : ""));
            }
            const bitrate = Number(d.bitrate || d.data && d.data.bitrate || 0);
            const sec = Number(hit.duration) / 1e3 || wantSec;
            if (bitrate > 0 && sec > 0 && bitrate / 8 * sec < Math.max(128e3, sec * 3e3)) {
              throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: \u6C7D\u6C34\u8FD4\u56DE\u7684\u662F\u77ED\u7247\u6BB5/\u5360\u4F4D\u6587\u4EF6`);
            }
            if (/^http:\/\/(?:[^/]+\.)?(?:kxwa\.top|dpdns\.org)(?::\d+)?\//i.test(url)) {
              return url.replace(/^http:/i, "https:");
            }
            return url;
          } catch (e) {
            lastErr = e;
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
            if (e && e.noRetryHost) break;
            if (q === "flac" && flacMatched) break;
          }
        }
        throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u6C7D\u6C34\u515C\u5E95\u4E0D\u53EF\u7528`);
      }
      module.exports = { qishuiToken, qishuiOriginalWavGetUrl, qishuiHitScore, qishuiMolanGetUrl, qishuiFallbackGetUrl };
    }
  });


  var require_kugouOfficial2 = __commonJS({
    "src/handlers/kugouOfficial.js"(exports, module) {
      var { ERROR_CODES, normalizeDurationSec, httpRequestWithRetry, HTTP_URL_REGEX, upgradeToHttps, isPreviewFragmentUrl } = require_runtime();
      var { qsNormText, assertProviderPlatform, KUGOU_QUALITY_FIELD, KUGOU_SEARCH_API, QISHUI_OFFICIAL_UA, KUGOU_TIMEOUT_MS, KUGOU_QUALITY_PRIV, KUGOU_TRACKER_API } = require_shared();
      function kugouMd5Hex(input) {
        const s = String(input == null ? "" : input);
        const bytes = [];
        for (let i = 0; i < s.length; i++) {
          const cp = s.charCodeAt(i);
          if (cp < 128) bytes.push(cp);
          else if (cp < 2048) bytes.push(192 | cp >> 6, 128 | cp & 63);
          else bytes.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
        }
        const bitLen = bytes.length * 8;
        bytes.push(128);
        while (bytes.length % 64 !== 56) bytes.push(0);
        bytes.push(bitLen & 255, bitLen >>> 8 & 255, bitLen >>> 16 & 255, bitLen >>> 24 & 255, 0, 0, 0, 0);
        let a0 = 1732584193, b0 = 4023233417, c0 = 2562383102, d0 = 271733878;
        const K = [];
        for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
        const S = [
          7,
          12,
          17,
          22,
          7,
          12,
          17,
          22,
          7,
          12,
          17,
          22,
          7,
          12,
          17,
          22,
          5,
          9,
          14,
          20,
          5,
          9,
          14,
          20,
          5,
          9,
          14,
          20,
          5,
          9,
          14,
          20,
          4,
          11,
          16,
          23,
          4,
          11,
          16,
          23,
          4,
          11,
          16,
          23,
          4,
          11,
          16,
          23,
          6,
          10,
          15,
          21,
          6,
          10,
          15,
          21,
          6,
          10,
          15,
          21,
          6,
          10,
          15,
          21
        ];
        const rotl = (x, c) => x << c | x >>> 32 - c | 0;
        for (let off = 0; off < bytes.length; off += 64) {
          const M = [];
          for (let i = 0; i < 16; i++) {
            const j = off + i * 4;
            M[i] = bytes[j] | bytes[j + 1] << 8 | bytes[j + 2] << 16 | bytes[j + 3] << 24 | 0;
          }
          let A = a0, B = b0, C = c0, D = d0;
          for (let i = 0; i < 64; i++) {
            let F, g;
            if (i < 16) {
              F = B & C | ~B & D;
              g = i;
            } else if (i < 32) {
              F = D & B | ~D & C;
              g = (5 * i + 1) % 16;
            } else if (i < 48) {
              F = B ^ C ^ D;
              g = (3 * i + 5) % 16;
            } else {
              F = C ^ (B | ~D);
              g = 7 * i % 16;
            }
            const tmp = D;
            D = C;
            C = B;
            B = B + rotl(A + F + K[i] + M[g] | 0, S[i]) | 0;
            A = tmp;
          }
          a0 = a0 + A | 0;
          b0 = b0 + B | 0;
          c0 = c0 + C | 0;
          d0 = d0 + D | 0;
        }
        const hex = (n) => {
          let out = "";
          for (let i = 0; i < 4; i++) {
            const v = n >>> i * 8 & 255;
            out += (v < 16 ? "0" : "") + v.toString(16);
          }
          return out;
        };
        return hex(a0) + hex(b0) + hex(c0) + hex(d0);
      }
      function kgPlain(v) {
        return String(v == null ? "" : v).replace(/<[^>]*>/g, "").trim();
      }
      function kgNum(v) {
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
      }
      async function kugouOfficialGetUrl(platform, songId, quality, songInfo, cancelToken = null) {
        var _a;
        assertProviderPlatform(platform, ["kg"], "\u9177\u72D7\u5B98\u65B9\u53EA\u6CE8\u518C\u4E86 kg");
        const info = songInfo || {};
        const name = String(info.name || "").trim();
        if (!name) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u72D7\u5B98\u65B9\u7F3A\u5C11\u6B4C\u540D`);
        const q = String(quality || "128k").toLowerCase();
        const field = KUGOU_QUALITY_FIELD[q];
        if (!field) throw new Error(`${ERROR_CODES.PARAM_ERROR}: \u9177\u72D7\u5B98\u65B9\u4E0D\u652F\u6301\u97F3\u8D28 ${q}`);
        const singer = String(info.singer || "").trim();
        const wantName = qsNormText(name);
        const wantSinger = qsNormText(singer);
        const wantSec = normalizeDurationSec((_a = info.duration) != null ? _a : info.interval);
        const searchUrl = `${KUGOU_SEARCH_API}?keyword=${encodeURIComponent(name)}&page=1&pagesize=20&platform=WebFilter&userid=-1&clientver=2000&iscorrection=1&privilege_filter=0&filter=10`;
        const sRes = await httpRequestWithRetry(searchUrl, {
          method: "GET",
          headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
          timeout: KUGOU_TIMEOUT_MS,
          cancelToken
        }, 1);
        const sb = sRes && sRes.body;
        const rawList = sb && sb.data && Array.isArray(sb.data.lists) ? sb.data.lists : [];
        if (!rawList.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u72D7\u641C\u7D22\u65E0\u7ED3\u679C`);
        const matched = rawList.filter((it) => {
          if (!it || typeof it !== "object") return false;
          const n = qsNormText(kgPlain(it.SongName));
          if (!n) return false;
          if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
          if (wantSinger) {
            const a = qsNormText(kgPlain(it.SingerName));
            if (!a || !a.includes(wantSinger) && !wantSinger.includes(a)) return false;
          }
          if (wantSec && kgNum(it.Duration) > 0 && Math.abs(kgNum(it.Duration) - wantSec) > 5) return false;
          return true;
        });
        if (!matched.length) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u72D7\u672A\u547D\u4E2D\u540C\u540D\u6B4C\u624B/\u65F6\u957F\u5339\u914D`);
        const privKeys = KUGOU_QUALITY_PRIV[q] || [];
        const free = matched.filter((it) => {
          if (kgNum(it.Privilege) > 0 || kgNum(it.PayType) > 0) return false;
          for (const k of privKeys) if (kgNum(it[k]) > 0) return false;
          const h = kgPlain(it[field]).toUpperCase();
          return !!h && h !== "0";
        });
        if (!free.length) {
          throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u72D7\u672A\u627E\u5230\u514D\u8D39\u53EF\u64AD ${q} \u66F2\u76EE\uFF08\u4ED8\u8D39/\u7248\u6743\u66F2\u4E0D\u63D0\u4F9B\u5B98\u65B9\u76F4\u8FDE\uFF09`);
        }
        const score = (it) => {
          const n = qsNormText(kgPlain(it.SongName));
          const a = qsNormText(kgPlain(it.SingerName));
          const sec = kgNum(it.Duration);
          return (n === wantName ? 0 : 1e3) + (wantSinger && a === wantSinger ? 0 : wantSinger ? 100 : 0) + (wantSec && sec > 0 ? Math.abs(sec - wantSec) : 0);
        };
        free.sort((a, b) => score(a) - score(b));
        let lastErr = null;
        for (const it of free.slice(0, 3)) {
          try {
            const hash = kgPlain(it[field]).toUpperCase();
            const key = kugouMd5Hex(hash + "kgcloudv2");
            const tUrl = `${KUGOU_TRACKER_API}?cdnBackup=1&behavior=download&pid=1&cmd=21&appid=1001&hash=${encodeURIComponent(hash)}&key=${encodeURIComponent(key)}`;
            const tRes = await httpRequestWithRetry(tUrl, {
              method: "GET",
              headers: { "User-Agent": QISHUI_OFFICIAL_UA, "Accept": "application/json" },
              timeout: KUGOU_TIMEOUT_MS,
              cancelToken
            }, 1);
            const tb = tRes && tRes.body;
            if (!tb || Number(tb.status) !== 1) {
              throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u72D7\u66F2\u76EE\u4E0D\u53EF\u4E0B\u8F7D(status=${tb && tb.status})`);
            }
            const urls = Array.isArray(tb.url) ? tb.url : Array.isArray(tb.mp3Url) ? tb.mp3Url : [];
            const raw = urls.find((x) => typeof x === "string" && HTTP_URL_REGEX.test(x));
            if (!raw) throw new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u72D7 tracker \u672A\u8FD4\u56DE\u76F4\u94FE`);
            const u = upgradeToHttps(raw);
            if (isPreviewFragmentUrl(u)) {
              throw new Error(`${ERROR_CODES.PREVIEW_FRAGMENT}: \u9177\u72D7\u53EA\u8FD4\u56DE\u8BD5\u542C\u7247\u6BB5`);
            }
            return u;
          } catch (e) {
            lastErr = e;
            if (e && (e.canceled || e.code === ERROR_CODES.CANCELED)) throw e;
          }
        }
        throw lastErr || new Error(`${ERROR_CODES.NOT_FOUND}: \u9177\u72D7\u5B98\u65B9\u76F4\u8FDE\u4E0D\u53EF\u7528`);
      }
      module.exports = { kugouMd5Hex, kgPlain, kgNum, kugouOfficialGetUrl };
    }
  });


  var require_handlers = __commonJS({
    "src/core/25-handlers.js"(exports, module) {
      var PROVIDER_SPECS = require_providers();
      var { order: GENERATED_PROVIDER_ORDER, sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE } = require_generated();
      var { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require_provider_meta();
      var { SOURCE_HANDLERS: HANDLER_REGISTRY } = require_handler_registry();
      var runtime = require_runtime();
      var shared = require_shared();
      var wyOuter = require_wyOuter2();
      var cxzjaWy = require_cxzjaWy2();
      var bileizhenWy = require_bileizhenWy2();
      var nanorockyWy = require_nanorockyWy2();
      var baimusicWy = require_baimusicWy2();
      var helloworldKw = require_helloworldKw2();
      var changqingVip = require_changqingVip2();
      var yunmgeKw = require_yunmgeKw2();
      var kuwoStream = require_kuwoStream2();
      var luoyueTx = require_luoyueTx2();
      var qingliangTx = require_qingliangTx2();
      var xinghaiBackend = require_xinghaiBackend2();
      var audius = require_audius2();
      var nianxinMcp = require_nianxinMcp2();
      var miguOfficial = require_miguOfficial2();
      var qishuiFallback = require_qishuiFallback2();
      var kugouOfficial = require_kugouOfficial2();
      var PROVIDER_SPEC_BY_ID = Object.fromEntries(
        (PROVIDER_SPECS.all || []).map((spec) => [spec.id, spec])
      );
      function provider(id, fn) {
        const spec = PROVIDER_SPEC_BY_ID[id];
        if (!spec) throw new Error(`\u672A\u767B\u8BB0\u7684\u4F9B\u5E94\u5546\u89C4\u683C: ${id}`);
        const lifecycle = spec.lifecycle || PROVIDER_LIFECYCLE.ACTIVE;
        const maxQuality = spec.maxQuality;
        const anchors = Array.isArray(spec.anchors) ? spec.anchors.slice() : ["songmid", "id"];
        const endpoints = Array.isArray(spec.endpoints) ? spec.endpoints.slice() : [];
        const hostSet = new Set();
        for (const u of endpoints) {
          const m = /^https?:\/\/([^/:?#]+)/i.exec(u);
          if (m) hostSet.add(m[1].toLowerCase());
        }
        const sharedInfrastructure = [];
        for (const g of GENERATED_SHARED_INFRASTRUCTURE && GENERATED_SHARED_INFRASTRUCTURE.groups || []) {
          const hosts = Object.keys(g.hosts || {}).filter((host) => hostSet.has(host));
          if (!hosts.length) continue;
          sharedInfrastructure.push({
            cidr: g.cidr,
            hosts,
            peers: (g.sources || []).filter((peer) => peer !== id),
            faultDomains: (g.faultDomains || []).slice()
          });
        }
        return {
          id,
          name: spec.name,
          fn,
          maxQuality,
          qualitys: shared.providerQualitys(maxQuality),
          platforms: Array.isArray(spec.platforms) ? spec.platforms.slice() : ["kw", "wy", "tx", "mg", "kg"],
          anchors,


          matchMode: spec.matchMode || (anchors.length === 0 ? "search" : "id"),
          chain: lifecycle === PROVIDER_LIFECYCLE.ACTIVE ? Object.freeze(Object.assign({}, spec.chain || {})) : Object.freeze({}),
          upstreamGroup: spec.upstreamGroup || id,
          auth: spec.auth || PROVIDER_AUTH.NONE,
          lifecycle,
          reviewAt: spec.reviewAt || null,
          reviewEveryDays: spec.reviewEveryDays || null,
          admittedAt: spec.admittedAt || null,
          batch: spec.batch || 1,
          verified: !!spec.verified,
          coldStart: !!spec.coldStart,
          minQuality: spec.minQuality || null,
          maxQualityByPlatform: spec.maxQualityByPlatform ? Object.assign({}, spec.maxQualityByPlatform) : null,
          identityStrict: spec.identityStrict === true,

          probe: spec.probe ? JSON.parse(JSON.stringify(spec.probe)) : null,
          endpoints,
          faultDomain: spec.faultDomain || spec.upstreamGroup || id,
          deliveryPlatform: spec.deliveryPlatform || null,
          handlerName: spec.handler || null,
          sharedInfrastructure,
          note: spec.note || ""
        };
      }
      var HANDLER_IMPLS = {
        suyinKuwoGetUrl: (platform, songId, quality, songInfo, cancelToken) => runtime.suyinKuwoGetUrl(songInfo, quality, cancelToken),
        wyOuterGetUrl: wyOuter.wyOuterGetUrl,
        kuwoOfficialGetUrl: runtime.kuwoOfficialGetUrl,
        xinghaiBackendGetUrl: xinghaiBackend.xinghaiBackendGetUrl,
        helloworldKwGetUrl: helloworldKw.helloworldKwGetUrl,
        changqingGetUrl: changqingVip.changqingGetUrl,
        luoyueTxGetUrl: luoyueTx.luoyueTxGetUrl,
        audiusGetUrl: audius.audiusGetUrl,
        qingliangTxGetUrl: qingliangTx.qingliangTxGetUrl,
        nianxinMcpGetUrl: nianxinMcp.nianxinMcpGetUrl,
        miguOfficialGetUrl: miguOfficial.miguOfficialGetUrl,
        qishuiFallbackGetUrl: qishuiFallback.qishuiFallbackGetUrl,
        kugouOfficialGetUrl: kugouOfficial.kugouOfficialGetUrl,
        kuwoStreamGetUrl: kuwoStream.kuwoStreamGetUrl,
        cxzjaWyGetUrl: cxzjaWy.cxzjaWyGetUrl,
        bileizhenWyGetUrl: bileizhenWy.bileizhenWyGetUrl,
        nanorockyWyGetUrl: nanorockyWy.nanorockyWyGetUrl,
        baimusicWyGetUrl: baimusicWy.baimusicWyGetUrl,
        yunmgeKwGetUrl: yunmgeKw.yunmgeKwGetUrl
      };
      var SOURCE_HANDLERS = {};
      for (const id of GENERATED_PROVIDER_ORDER) {
        const spec = PROVIDER_SPEC_BY_ID[id];
        if (!spec) throw new Error(`\u672A\u767B\u8BB0\u7684\u4F9B\u5E94\u5546\u89C4\u683C: ${id}`);
        let fn;
        fn = HANDLER_IMPLS[spec.handler];
        if (typeof fn !== "function") throw new Error(`\u672A\u5B9E\u73B0\u7684 handler: ${id} -> ${spec.handler}`);
        SOURCE_HANDLERS[id] = provider(id, fn);
      }
      Object.assign(HANDLER_REGISTRY, SOURCE_HANDLERS);
      module.exports = {
        SOURCE_HANDLERS,
        provider,
        wyOuterGetUrl: wyOuter.wyOuterGetUrl,
        xinghaiBackendGetUrl: xinghaiBackend.xinghaiBackendGetUrl,
        helloworldKwGetUrl: helloworldKw.helloworldKwGetUrl,
        changqingGetUrl: changqingVip.changqingGetUrl,
        cxzjaWyGetUrl: cxzjaWy.cxzjaWyGetUrl,
        bileizhenWyGetUrl: bileizhenWy.bileizhenWyGetUrl,
        nanorockyWyGetUrl: nanorockyWy.nanorockyWyGetUrl,
        baimusicWyGetUrl: baimusicWy.baimusicWyGetUrl,
        yunmgeKwGetUrl: yunmgeKw.yunmgeKwGetUrl,
        qingliangTxGetUrl: qingliangTx.qingliangTxGetUrl,
        luoyueTxGetUrl: luoyueTx.luoyueTxGetUrl,
        audiusGetUrl: audius.audiusGetUrl,
        nianxinMcpGetUrl: nianxinMcp.nianxinMcpGetUrl,
        miguOfficialGetUrl: miguOfficial.miguOfficialGetUrl,
        miguSearchSong: miguOfficial.miguSearchSong,
        miguRewriteQualityUrl: miguOfficial.miguRewriteQualityUrl,
        qishuiFallbackGetUrl: qishuiFallback.qishuiFallbackGetUrl,
        kugouOfficialGetUrl: kugouOfficial.kugouOfficialGetUrl,
        kuwoStreamGetUrl: kuwoStream.kuwoStreamGetUrl,
        providerQualitys: shared.providerQualitys,
        WY_OUTER_API: shared.WY_OUTER_API,
        HELLOWORLD_KW_BR: shared.HELLOWORLD_KW_BR,
        assertDeliverableUrl: runtime.assertDeliverableUrl,
        isAudioPlayable: runtime.isAudioPlayable,
        NIANXIN_MCP_BASE: shared.NIANXIN_MCP_BASE,
        MIGU_SEARCH_API: shared.MIGU_SEARCH_API,
        MIGU_LISTEN_API: shared.MIGU_LISTEN_API,
        QISHUI_QS_SEARCH_API: shared.QISHUI_QS_SEARCH_API,
        QISHUI_TRACK_V2_API: shared.QISHUI_TRACK_V2_API,
        QISHUI_VEHICLE_API: shared.QISHUI_VEHICLE_API,
        KUGOU_SEARCH_API: shared.KUGOU_SEARCH_API,
        KUGOU_TRACKER_API: shared.KUGOU_TRACKER_API,
        KUWOSTREAM_API: shared.KUWOSTREAM_API,
        CHANGQING_KW_URL_TEMPLATE: shared.CHANGQING_KW_URL_TEMPLATE,
        CXZJA_WY_API: shared.CXZJA_WY_API,
        BILEIZHEN_WY_API: shared.BILEIZHEN_WY_API,
        NANOROCKY_WY_API: shared.NANOROCKY_WY_API,
        BAIMUSIC_WY_API: shared.BAIMUSIC_WY_API,
        YUNMGE_KW_API: shared.YUNMGE_KW_API,
        resolveColdStartTimeout: shared.resolveColdStartTimeout,
        isHuibqFailMsg: shared.isHuibqFailMsg,
        QINGLIANG_TX_URL: shared.QINGLIANG_TX_URL,
        QINGLIANG_TX_TIMEOUT_MS: shared.QINGLIANG_TX_TIMEOUT_MS,
        trialMarkOf: shared.trialMarkOf,
        PROVIDER_QUALITY_ORDER: shared.PROVIDER_QUALITY_ORDER,
        notAudioError: runtime.notAudioError,
        HUIBQ_FAIL_MSG_REGEX: shared.HUIBQ_FAIL_MSG_REGEX
      };
    }
  });


  var require_provider_contract = __commonJS({
    "src/core/12-provider-contract.js"(exports, module) {
      var { SOURCE_HANDLERS } = require_handler_registry();
      var PROVIDER_SPECS = require_providers();
      var { summary: PROVIDER_SUMMARY, handlerNames: GENERATED_HANDLER_NAMES, sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE } = require_generated();
      var { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require_provider_meta();
      var { PLATFORM_QUALITIES } = require_match();
      var { ERROR_CODES } = require_error_codes();
      var { SOURCE_TOGGLES } = require_source_switch();
      var REVIEW_GRACE_DAYS = 14;
      var REVIEW_EVERY_MIN_DAYS = 7;
      var REVIEW_EVERY_MAX_DAYS = 365;
      var REVIEW_FUTURE_TOLERANCE_MS = 24 * 3600 * 1e3;
      function parseYmdToMs(s) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
        if (!m) return NaN;
        const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
        if (!(mo >= 1 && mo <= 12) || !(d >= 1 && d <= 31)) return NaN;
        const yy = mo <= 2 ? y - 1 : y;
        const era = Math.floor(yy / 400);
        const yoe = yy - era * 400;
        const doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1;
        const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
        const days = era * 146097 + doe - 719468;
        const ms = days * 864e5;
        return Number.isFinite(ms) ? ms : NaN;
      }
      function probeEngineCapabilities(env) {
        const E = env || {};
        const D = E.Date || (typeof Date !== "undefined" ? Date : null);
        const caps = { dateNow: false, newDate: false, dateParseReadable: false, dateParseError: null, freeze: false, proxy: false };
        try {
          caps.dateNow = !!(D && typeof D.now === "function") && Number.isFinite(D.now());
        } catch (e) {
          caps.dateNow = false;
        }
        try {
          const d = new D(0);
          caps.newDate = d.getTime() === 0;
        } catch (e) {
          caps.newDate = false;
        }
        try {
          const holder = { Date: D };
          caps.dateParseReadable = typeof holder.Date["parse"] === "function";
        } catch (e) {
          caps.dateParseReadable = false;
          caps.dateParseError = String(e && e.message || e);
        }
        try {
          const O = E.Object || (typeof Object !== "undefined" ? Object : null);
          O.freeze({ probe: 1 });
          caps.freeze = true;
        } catch (e) {
          caps.freeze = false;
        }
        try {
          const P = E.Proxy || (typeof Proxy !== "undefined" ? Proxy : null);
          caps.proxy = typeof P === "function";
        } catch (e) {
          caps.proxy = false;
        }
        return caps;
      }
      function validateProviderContracts(nowMs = Date.now()) {
        const checkFresh = (owner, reviewAt, reviewEveryDays) => {
          if (!reviewAt) return;
          const days = reviewEveryDays == null ? REVIEW_GRACE_DAYS : Number(reviewEveryDays);
          if (!Number.isInteger(days) || days < REVIEW_EVERY_MIN_DAYS || days > REVIEW_EVERY_MAX_DAYS) {
            errors.push(`${owner}: reviewEveryDays \u975E\u6CD5 ${reviewEveryDays}\uFF08\u5141\u8BB8 ${REVIEW_EVERY_MIN_DAYS}~${REVIEW_EVERY_MAX_DAYS} \u5929\uFF09`);
            return;
          }
          const ts = parseYmdToMs(reviewAt);
          if (!Number.isFinite(ts)) {
            errors.push(`${owner}: reviewAt \u975E\u6CD5 ${reviewAt}`);
            return;
          }
          if (ts - nowMs > REVIEW_FUTURE_TOLERANCE_MS) {
            errors.push(`${owner}: reviewAt ${reviewAt} \u662F\u672A\u6765\u65E5\u671F\uFF0C\u5FC5\u987B\u586B\u771F\u5B9E\u590D\u6838\u65E5\uFF08\u4E0D\u5F97\u7528\u672A\u6765\u65E5\u671F\u7ED5\u8FC7\u5BBD\u9650\uFF09`);
            return;
          }
          if (nowMs - ts > days * 24 * 3600 * 1e3) {
            errors.push(`${owner}: reviewAt ${reviewAt} \u5DF2\u8D85\u590D\u6838\u7A97\u53E3 ${days} \u5929\uFF0C\u9700\u590D\u6838\u6216\u663E\u5F0F\u987A\u5EF6`);
          }
        };
        const errors = [];
        const ids = Object.keys(SOURCE_HANDLERS);
        const toggleIds = Object.keys(SOURCE_TOGGLES);
        const registered = ids.length;
        const active = ids.filter((id) => SOURCE_HANDLERS[id].lifecycle === PROVIDER_LIFECYCLE.ACTIVE);
        const probation = ids.filter((id) => SOURCE_HANDLERS[id].lifecycle === PROVIDER_LIFECYCLE.PROBATION);
        if (registered !== PROVIDER_SUMMARY.registered) errors.push(`\u767B\u8BB0\u6E90\u5FC5\u987B\u4E3A ${PROVIDER_SUMMARY.registered}\uFF0C\u5B9E\u9645 ${registered}`);
        if (active.length !== PROVIDER_SUMMARY.active) errors.push(`\u4E0A\u94FE\u6E90\u5FC5\u987B\u4E3A ${PROVIDER_SUMMARY.active}\uFF0C\u5B9E\u9645 ${active.length}`);
        if (probation.length !== PROVIDER_SUMMARY.probation) errors.push(`\u89C2\u5BDF\u6E90\u5FC5\u987B\u4E3A ${PROVIDER_SUMMARY.probation}\uFF0C\u5B9E\u9645 ${probation.length}`);
        if (toggleIds.length !== registered) errors.push(`SOURCE_TOGGLES \u5FC5\u987B\u4E0E SOURCE_HANDLERS \u7B49\u91CF\uFF0Ctoggles=${toggleIds.length}, handlers=${registered}`);
        for (const id of toggleIds) if (!SOURCE_HANDLERS[id]) errors.push(`SOURCE_TOGGLES \u5B58\u5728\u672A\u767B\u8BB0\u6E90 ${id}`);
        const manifest = Array.isArray(PROVIDER_SPECS.all) ? PROVIDER_SPECS.all : [];
        if (manifest.length !== registered) errors.push(`PROVIDER_MANIFEST \u6570\u91CF ${manifest.length} \u4E0E SOURCE_HANDLERS ${registered} \u4E0D\u4E00\u81F4`);
        const manifestIds = new Set();
        for (const spec of manifest) {
          if (!spec || !spec.id) {
            errors.push("PROVIDER_MANIFEST \u5B58\u5728\u7F3A\u5C11 id \u7684\u89C4\u683C");
            continue;
          }
          if (manifestIds.has(spec.id)) errors.push(`PROVIDER_MANIFEST \u91CD\u590D id ${spec.id}`);
          manifestIds.add(spec.id);
          if (!SOURCE_HANDLERS[spec.id]) errors.push(`PROVIDER_MANIFEST \u5B58\u5728\u672A\u767B\u8BB0 handler ${spec.id}`);
          else if (SOURCE_HANDLERS[spec.id].handlerName !== spec.handler || GENERATED_HANDLER_NAMES[spec.id] !== spec.handler) {
            errors.push(`${spec.id}: handler \u58F0\u660E\u6F02\u79FB\uFF08\u6E05\u5355=${spec.handler}\uFF0C\u8FD0\u884C\u65F6=${SOURCE_HANDLERS[spec.id].handlerName}\uFF09`);
          }
          if (SOURCE_TOGGLES[spec.id] !== spec.defaultEnabled) {
            errors.push(`${spec.id}: defaultEnabled=${spec.defaultEnabled} \u4E0E SOURCE_TOGGLES \u4E0D\u4E00\u81F4`);
          }
        }
        for (const id of ids) if (!manifestIds.has(id)) errors.push(`${id}: \u7F3A\u5C11 PROVIDER_MANIFEST \u89C4\u683C`);
        const upstreamGroups = new Set();
        for (const id of ids) {
          const h = SOURCE_HANDLERS[id];
          if (!h || h.id !== id) {
            errors.push(`${id}: id \u4E0E\u952E\u4E0D\u4E00\u81F4`);
            continue;
          }
          if (!h.name || typeof h.name !== "string") errors.push(`${id}: \u7F3A\u5C11 name`);
          if (typeof h.fn !== "function") errors.push(`${id}: \u7F3A\u5C11 fn`);
          if (h.matchMode !== "id" && h.matchMode !== "search") errors.push(`${id}: matchMode \u975E\u6CD5 ${h.matchMode}`);
          if (Array.isArray(h.anchors) && h.anchors.length === 0 && h.matchMode !== "search") errors.push(`${id}: \u65E0 ID \u951A\u70B9\u5FC5\u987B\u6807\u8BB0\u4E3A search \u5339\u914D`);
          if (!h.qualitys.includes("128k")) errors.push(`${id}: qualitys \u5FC5\u987B\u5305\u542B 128k`);
          if (!h.qualitys.includes(h.maxQuality)) errors.push(`${id}: qualitys \u672A\u5305\u542B maxQuality=${h.maxQuality}`);
          if (!Array.isArray(h.platforms) || !h.platforms.length) errors.push(`${id}: platforms \u4E3A\u7A7A`);
          if (!h.upstreamGroup) errors.push(`${id}: upstreamGroup \u4E3A\u7A7A`);
          if (upstreamGroups.has(h.upstreamGroup)) errors.push(`${id}: upstreamGroup \u91CD\u590D ${h.upstreamGroup}`);
          upstreamGroups.add(h.upstreamGroup);
          if (!Object.values(PROVIDER_AUTH).includes(h.auth)) errors.push(`${id}: auth \u975E\u6CD5 ${h.auth}`);
          if (!Object.values(PROVIDER_LIFECYCLE).includes(h.lifecycle)) errors.push(`${id}: lifecycle \u975E\u6CD5 ${h.lifecycle}`);
          if (h.lifecycle === PROVIDER_LIFECYCLE.PROBATION) {
            if (Object.keys(h.chain).length) errors.push(`${id}: probation \u6E90\u4E0D\u5F97\u6709\u94FE\u4F4D\u6B21`);
            if (SOURCE_TOGGLES[id] !== false) errors.push(`${id}: probation \u6E90\u9ED8\u8BA4\u5FC5\u987B\u5173\u95ED`);
            if (!h.reviewAt) errors.push(`${id}: probation \u6E90\u5FC5\u987B\u6709 reviewAt`);
            else checkFresh(`${id} \u590D\u6838\u65E5`, h.reviewAt, h.reviewEveryDays);
            const admitted = parseYmdToMs(h.admittedAt);
            if (!Number.isFinite(admitted)) errors.push(`${id}: probation \u6E90\u5FC5\u987B\u58F0\u660E\u771F\u5B9E admittedAt\uFF08YYYY-MM-DD\uFF09`);
            else if (nowMs - admitted < 7 * 24 * 3600 * 1e3) errors.push(`${id}: probation \u89C2\u5BDF\u671F\u672A\u6EE1 7 \u5929\uFF08admittedAt=${h.admittedAt}\uFF09`);
          } else {
            if (!Object.keys(h.chain).length) errors.push(`${id}: active \u6E90\u5FC5\u987B\u6709\u94FE\u4F4D\u6B21`);
            if (!h.reviewAt) errors.push(`${id}: active \u6E90\u5FC5\u987B\u6709 reviewAt\uFF08\u6EDA\u52A8\u590D\u6838\uFF0C\u4E0D\u5F97\u8C41\u514D\uFF09`);
            else checkFresh(`${id} \u590D\u6838\u65E5`, h.reviewAt, h.reviewEveryDays);
          }
        }
        for (const g of GENERATED_SHARED_INFRASTRUCTURE && GENERATED_SHARED_INFRASTRUCTURE.groups || []) {
          if (!g.cidr || !Array.isArray(g.sources) || !g.sources.length) {
            errors.push("sharedInfrastructure \u5B58\u5728\u7A7A group");
            continue;
          }
          for (const sid of g.sources) {
            const sh = SOURCE_HANDLERS[sid];
            if (!sh) {
              errors.push(`sharedInfrastructure ${g.cidr}: \u5F15\u7528\u672A\u767B\u8BB0\u6E90 ${sid}`);
              continue;
            }
            if (!(sh.sharedInfrastructure || []).some((item) => item.cidr === g.cidr)) errors.push(`${sid}: \u672A\u6302\u8F7D\u5171\u4EAB\u57FA\u7840\u8BBE\u65BD ${g.cidr}`);
          }
        }
        for (const platform of Object.keys(PLATFORM_QUALITIES)) {
          const chain = active.filter((id) => SOURCE_HANDLERS[id].platforms.includes(platform) && SOURCE_HANDLERS[id].chain[platform] != null);
          if (!chain.length) errors.push(`${platform}: \u6CA1\u6709\u4EFB\u4F55\u4E0A\u94FE\u6E90`);
          const ranks = chain.map((id) => SOURCE_HANDLERS[id].chain[platform]);
          if (new Set(ranks).size !== ranks.length) errors.push(`${platform}: \u94FE\u4F4D\u6B21\u91CD\u590D`);
        }
        for (const gap of KNOWN_COVERAGE_GAPS) {
          checkFresh(`\u8986\u76D6\u7F3A\u53E3 ${gap.platform}`, gap.reviewAt, gap.reviewEveryDays);
          const count = active.filter((id) => SOURCE_HANDLERS[id].platforms.includes(gap.platform) && SOURCE_HANDLERS[id].chain[gap.platform] != null).length;
          if (!count) errors.push(`${gap.platform}: \u767B\u8BB0\u4E3A\u8986\u76D6\u7F3A\u53E3\uFF0C\u4F46\u5B9E\u9645\u6CA1\u6709\u4EFB\u4F55\u4E0A\u94FE\u6E90`);
        }
        if (errors.length) {
          const err = new Error(`${ERROR_CODES.CONTRACT_ERROR}: Provider Contract \u6821\u9A8C\u5931\u8D25 -> ${errors.join(" | ")}`);
          err.code = ERROR_CODES.CONTRACT_ERROR;
          err.contractErrors = errors;
          throw err;
        }
        return { ok: true, registered, active: active.length, probation: probation.length, platforms: Object.keys(PLATFORM_QUALITIES), sharedInfrastructure: GENERATED_SHARED_INFRASTRUCTURE || { groups: [], domainExpiry: {} } };
      }
      var KNOWN_COVERAGE_GAPS = Object.freeze([





        Object.freeze({ platform: "tx", reason: "2026-12-18 \u590D\u6838\uFF1A\u767B\u8BB0\u516D\u6E90\uFF0CqingliangTx \u5907\u7528 xunhuisi.store \u53EF\u89E3\u6790\uFF1BluoyueTx \u53EF\u7528\uFF1BnianxinMcp\uFF08tx \u94FE\u5C3E\uFF09\u4E0E qishuiFallback\uFF08qs \u515C\u5E95\uFF09\u5DF2\u63A5\u5165\uFF1BsuyinKuwo \u8DE8\u6E90\u515C\u5E95\u4E0D\u7A33\uFF1BjuheTx \u9ED8\u8BA4\u5173\u95ED\uFF08\u5168\u57DF 429 \u6302\u8D77\uFF09\u2192 \u98CE\u9669 medium", risk: "medium", reviewAt: "2026-12-18", reviewEveryDays: 60 })
      ]);
      module.exports = {
        validateProviderContracts,
        probeEngineCapabilities,
        KNOWN_COVERAGE_GAPS
      };
    }
  });


  var require_health_snapshot = __commonJS({
    "src/core/17-health-snapshot.js"(exports, module) {
      var { PLATFORM_QUALITIES } = require_match();
      var { successCache, failCache } = require_net();
      var { qualityCeilingMap } = require_match();
      var { cfg } = require_config();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { effectiveEnabled, isUserEnabled, autoOff, autoOffReason, autoOffAt } = require_source_switch();
      var { probeState, coldStartWarmAt, lastUsedAt, fragmentUrlMap, fragmentSourceMap, deliveryQualityMap, fragmentHandlerSongsMap, MEMORY_MAP_MAX } = require_runtime_state();
      var { getBreaker } = require_breaker_state();
      var { isPlayDead, isResolveDead, isQualityHopeless } = require_chain_state();
      var { computeEligibility, buildSourceChain } = require_chain();
      var { KNOWN_COVERAGE_GAPS } = require_provider_contract();
      var { probeSchedule, PROBE_WAKE_EVERY_ROUND, qualityLastProbeAt, getSourceStats, computeHealthScore, getHealthOffState, peekThrottle } = require_health_score();
      function getHealthSnapshot() {
        var _a;
        const snapshot = {};
        for (const id of Object.keys(SOURCE_HANDLERS)) {
          const h = SOURCE_HANDLERS[id];
          const stats = getSourceStats(id);
          const score = computeHealthScore(id);
          const gatePlatforms = (h.platforms || []).filter((p) => h.chain && h.chain[p] != null);
          const gatePlatform = gatePlatforms[0] || (h.platforms || [])[0] || null;
          const gate = computeEligibility(id, gatePlatform, "128k", { runtime: true, peekRuntime: true, consumePlayDeadTrial: false, setProbe: false });
          const platformEligibility = {};
          for (const p of gatePlatforms) {
            const pe = p === gatePlatform ? gate : computeEligibility(id, p, "128k", { runtime: true, peekRuntime: true, consumePlayDeadTrial: false, setProbe: false });
            platformEligibility[p] = { eligible: pe.eligible, reason: pe.reason, code: pe.code };
          }
          const offState = getHealthOffState(id, h);
          snapshot[id] = {
            name: h.name,
            maxQuality: h.maxQuality,
            lifecycle: h.lifecycle,
            upstreamGroup: h.upstreamGroup,

            sharedInfrastructure: Array.isArray(h.sharedInfrastructure) ? h.sharedInfrastructure : [],
            auth: h.auth,
            reviewAt: h.reviewAt,
            platforms: h.platforms,
            enabled: effectiveEnabled(id),


            userEnabled: isUserEnabled(id),
            autoOff: !!autoOff[id],
            offReason: offState.offReason,
            offAt: offState.offAt,

            eligible: gate.eligible,
            eligibilityReason: gate.reason,
            eligibilityCode: gate.code,
            eligibilityUntilMs: gate.untilMs,

            platformEligibility,
            autoOffReason: autoOffReason[id] || null,
            autoOffAt: autoOffAt[id] || 0,
            probeTargets: (probeState.lastTargets && probeState.lastTargets[id] || []).map((t) => __spreadProps(__spreadValues({}, t), { at: Number(probeState.lastProbeAt[id] || 0) })),

            lastProbe: Number(probeState.lastProbeAt && probeState.lastProbeAt[id] || 0),
            nextProbe: Number(probeSchedule.nextAt || 0),
            probeEtaMs: probeSchedule.nextAt ? Math.max(0, probeSchedule.nextAt - Date.now()) : 0,

            localThrottle: peekThrottle(id),
            coldStart: h.coldStart ? (() => {
              const warmAt = Number(coldStartWarmAt.get(id) || 0);
              const warmUntil = warmAt ? warmAt + cfg("coldStartWarmTtlMs", 3e5) : 0;
              return { active: warmAt > 0 && Date.now() < warmUntil, reason: "COLD_START", warmUntil };
            })() : null,
            successRate: stats.successRate,
            avgTime: stats.avgTime,
            state: stats.state,

            lastUsedAt: lastUsedAt.get(id) || 0,

            reqCount: stats.reqCount,
            probeCount: stats.probeCount,

            sleeping: !!probeState.sleeping[id],
            wakeEtaMs: (() => {
              if (!probeState.sleeping[id]) return 0;
              const since = probeState.sleepRound[id] || 0;
              const round = globalThis.__probeRound || 0;
              const remain = Math.max(0, PROBE_WAKE_EVERY_ROUND - (round - since));
              return remain * cfg("healthCheckIntervalMs", 6e5);
            })(),

            copyrightFail: stats.copyrightFail,

            byQuality: Object.fromEntries(Object.entries(stats.byQuality || {}).map(([q, v]) => [q, Object.assign({}, v, { lastProbeAt: Number(qualityLastProbeAt.get(`${id}|${q}`) || 0) })])),


            qualityShortCircuit: Object.fromEntries(["128k", "320k", "flac", "flac24bit"].map((q) => [q, isQualityHopeless(id, q, gatePlatform, { setProbe: false })])),

            playDead: isPlayDead(id),
            resolveDead: isResolveDead(id),

            rateLimited: !!getBreaker(id).rateLimited,
            rateLimitCount: getBreaker(id).rateLimitCount || 0,




            rateLimitUntil: getBreaker(id).rateLimitUntil || 0,
            rateLimitActive: (getBreaker(id).rateLimitUntil || 0) > Date.now(),

            lastQuality: getBreaker(id).lastQuality || null,


            healthScore: Number((score.score * 10).toFixed(1))
          };
        }
        const PLATFORM_GROUPS = {};
        const eligibleByPlatform = {};
        for (const p of Object.keys(PLATFORM_QUALITIES)) {
          const all = new Set();
          const eligible = new Set();
          for (const q of ["128k", "320k", "flac", "flac24bit"]) {
            for (const h of buildSourceChain(p, q, null, { setProbe: false })) eligible.add(h.id);
          }
          for (const id of Object.keys(SOURCE_HANDLERS)) if (SOURCE_HANDLERS[id] && (SOURCE_HANDLERS[id].platforms || []).includes(p)) all.add(id);
          PLATFORM_GROUPS[p] = [...all];
          eligibleByPlatform[p] = eligible;
        }
        const platformSummary = {};
        const healthyPlatforms = [];
        for (const [platform, sourceIds] of Object.entries(PLATFORM_GROUPS)) {
          const enabledSources = sourceIds.filter((id) => snapshot[id] && snapshot[id].enabled);
          if (!enabledSources.length) {
            platformSummary[platform] = { degraded: false, reason: "no_active_sources", activeCount: 0, eligibleCount: 0, deadCount: 0, offCount: sourceIds.length, blockedCount: 0, degradedCount: 0 };
            continue;
          }
          const eligible = eligibleByPlatform[platform] || new Set();
          const eligibleSources = enabledSources.filter((id) => eligible.has(id));
          const blockedCount = enabledSources.length - eligibleSources.length;
          const offCount = sourceIds.length - enabledSources.length;
          const degradedCount = eligibleSources.filter((id) => (snapshot[id].healthScore || 0) < 3).length;
          const deadCount = blockedCount;
          const allDead = eligibleSources.length === 0;
          const avgScore = eligibleSources.length ? eligibleSources.reduce((sum, id) => sum + (snapshot[id].healthScore || 0), 0) / eligibleSources.length : 0;
          platformSummary[platform] = {
            degraded: allDead,
            reason: allDead ? "no_eligible_sources" : null,
            activeCount: eligibleSources.length,
            eligibleCount: eligibleSources.length,
            deadCount,
            offCount,
            blockedCount,
            degradedCount,
            totalCount: sourceIds.length,
            avgScore: Math.round(avgScore * 10) / 10
          };
          if (!allDead) healthyPlatforms.push({ platform, avgScore });
        }
        snapshot._coverageGaps = KNOWN_COVERAGE_GAPS.map((g) => Object.assign({}, g));
        snapshot._platformRisk = {};
        for (const g of KNOWN_COVERAGE_GAPS) {
          snapshot._platformRisk[g.platform] = { risk: g.risk, reason: g.reason, reviewAt: g.reviewAt || null };
        }
        snapshot._platformSummary = platformSummary;
        healthyPlatforms.sort((a, b) => b.avgScore - a.avgScore);
        snapshot._fallbackPlatform = ((_a = healthyPlatforms[0]) == null ? void 0 : _a.platform) || null;
        snapshot._memory = {
          successCache: successCache.size(),
          failCache: failCache.size(),
          deliveryQuality: deliveryQualityMap.size,
          fragmentSource: fragmentSourceMap.size,
          qualityCeiling: qualityCeilingMap.size,
          fragmentUrl: fragmentUrlMap.size,
          handlerSongs: [...fragmentHandlerSongsMap.values()].reduce((n, e) => n + (e && e.mids ? e.mids.size : 0), 0),
          limit: Math.max(1, Number(cfg("memoryMapMax", MEMORY_MAP_MAX)) || MEMORY_MAP_MAX)
        };
        return snapshot;
      }
      module.exports = { getHealthSnapshot };
    }
  });


  var require_health_check = __commonJS({
    "src/core/17-health-check.js"(exports, module) {
      var { PROVIDER_LIFECYCLE } = require_provider_meta();
      var { HEALTH_CHECK_INTERVAL_MS, nextHealthCheckDelay } = require_chain_misc();
      var { PLATFORM_QUALITIES } = require_match();
      var { httpRequest, getMobileUserAgent, upgradeToHttps, successCache, failCache } = require_net();
      var { ERROR_CODES } = require_error_codes();
      var { USER_CONFIG } = require_config();
      var { logInfo, logDebug } = require_log();
      var { qualityCeilingMap } = require_match();
      var { cfg } = require_config();
      var { recordHealthEvent } = require_events();
      var { logWarn } = require_log();
      var { extractErrorCode } = require_verdict();
      var { verifyDelivery } = require_verify();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { userEnabled, isUserEnabled, effectiveEnabled, autoOff, autoOffReason, autoOffAt, manualOff } = require_source_switch();
      var { probeState, inflightCount } = require_runtime_state();
      var { getBreaker } = require_breaker_state();
      var { qualityLedger } = require_chain_state();
      var { isAudioPlayable } = require_media();
      var {
        probeSchedule,
        PROBE_WAKE_EVERY_ROUND,
        qualityLastProbeAt,
        getSourceStats,
        computeHealthScore,
        computeQualityHealthScore,
        getHealthOffState,
        peekThrottle,
        HEALTH_PRIOR_K,
        HEALTH_TIME_PENALTY,
        HEALTH_STREAK_STEP,
        HEALTH_STREAK_CAP,
        sortChainByHealth
      } = require_health_score();
      var { getHealthSnapshot } = require_health_snapshot();
      function startHealthCheck() {
        const schedule = (delay) => {
          probeSchedule.nextAt = Date.now() + delay;
          return setTimeout(async () => {
            probeSchedule.nextAt = 0;
            probeSchedule.lastStartedAt = Date.now();
            if (hasActiveWork()) {
              const retry = Math.max(1e3, Number(cfg("healthCheckPauseRetryMs", 6e4)) || 6e4);
              logDebug(`[\u5065\u5EB7\u63A2\u6D4B] \u68C0\u6D4B\u5230\u64AD\u653E/\u53D6\u94FE\u6D41\u91CF\uFF0C\u6682\u505C\u672C\u8F6E\uFF0C${Math.round(retry / 1e3)}s \u540E\u91CD\u8BD5`);
              schedule(retry);
              return;
            }
            try {
              await runHealthCheck();
            } catch (e) {
              logWarn(`\u5065\u5EB7\u63A2\u6D4B\u5F02\u5E38: ${e.message}`);
            }
            schedule(nextHealthCheckDelay(cfg("healthCheckIntervalMs", HEALTH_CHECK_INTERVAL_MS)));
          }, delay);
        };
        schedule(HEALTH_CHECK_INITIAL_DELAY_MS);
      }
      function hasActiveWork() {
        let active = inflightUrl.size;
        for (const n of inflightCount.values()) active += Number(n) || 0;
        return active > 0;
      }
      async function runHealthCheck(saveHistory = true) {
        if (probeState.running) return;
        probeState.running = true;
        try {
          const round = globalThis.__probeRound = (globalThis.__probeRound || 0) + 1;
          const probeConfig = buildProbeConfig();
          const ids = Object.keys(probeConfig).filter((id) => tierShouldProbe(round, probeConfig[id].tier || "core", id));
          logInfo(`\u5065\u5EB7\u63A2\u6D4B: \u5F00\u59CB\u7B2C${round}\u8F6E\uFF0C\u5171${ids.length}\u4E2A\u6E90(\u6838\u5FC3\u6BCF\u8F6E/\u6B21\u8981${PROBE_TIER_SECONDARY_INTERVAL}\u8F6E\u4E00\u63A2)`);
          const concurrency = Math.max(1, Math.min(8, Number(cfg("probeConcurrency", 3)) || 3));
          const queue = ids.slice();
          const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
            while (queue.length) {
              const id = queue.shift();
              if (!id) break;
              const result = await probeSingleSource(id, probeConfig[id]);
              applyProbeResult(id, result.usable, result);
            }
          });
          await Promise.all(workers);
          const active = Object.keys(userEnabled).filter(effectiveEnabled);
          logInfo(`\u5065\u5EB7\u63A2\u6D4B: \u672C\u8F6E\u5B8C\u6210\uFF0C\u5F53\u524D\u81EA\u52A8\u542F\u7528: ${active.join(", ")}`);
          if (saveHistory) {
            const snap = getHealthSnapshot();
            const historyEntry = {
              timestamp: Date.now(),
              sources: {}
            };
            for (const [id, item] of Object.entries(snap)) {
              if (id.startsWith("_")) continue;
              historyEntry.sources[id] = {
                score: item.healthScore,
                successRate: item.successRate
              };
            }
            healthHistory.push(historyEntry);
            if (healthHistory.length > HEALTH_HISTORY_MAX) healthHistory.shift();
          }
        } catch (e) {
          logWarn(`\u5065\u5EB7\u63A2\u6D4B\u5F02\u5E38: ${e && e.message ? e.message : String(e)}`);
        } finally {
          probeState.running = false;
        }
      }
      var HEALTH_CHECK_INITIAL_DELAY_MS = 60 * 1e3;
      var inflightUrl = new Map();
      function isFixedIdProbe(handlerSong) {
        if (!handlerSong || typeof handlerSong !== "object") return false;
        return [handlerSong.id, handlerSong.songmid, handlerSong.rid, handlerSong.hash].some((v) => v !== void 0 && v !== null && String(v).trim() !== "");
      }
      function withProbeSong(handlerSong, song) {
        if (!handlerSong) return handlerSong;
        if (isFixedIdProbe(handlerSong)) return handlerSong;
        const hs = Object.assign({}, handlerSong, { name: song });
        delete hs.singer;
        delete hs.duration;
        delete hs.interval;
        return hs;
      }
      var { probeConfig: GENERATED_PROBE_CONFIG } = require_generated();
      function buildProbeConfig() {
        const probePool = USER_CONFIG.probeSongPool;
        const probeSong = probePool[(globalThis.__probeRound || 0) % probePool.length];
        const probe163Id = PROBE_163_IDS[(globalThis.__probeRound || 0) % PROBE_163_IDS.length];
        const cfg2 = JSON.parse(JSON.stringify(GENERATED_PROBE_CONFIG));
        if (cfg2.suyin163 && cfg2.suyin163.handlerSong) {
          cfg2.suyin163.handlerSong.id = probe163Id;
          cfg2.suyin163.handlerSong.songmid = probe163Id;
        }
        const handlerOnly = (p) => {
          if (!p || !p.useHandler) return p;
          for (const k of ["url", "method", "body", "headers", "check", "checkRes", "extractUrl"]) delete p[k];
          return p;
        };
        for (const id of Object.keys(cfg2)) {
          if (Array.isArray(cfg2[id].probes)) cfg2[id].probes = cfg2[id].probes.map(handlerOnly);
          else cfg2[id] = handlerOnly(cfg2[id]);
        }
        const round = globalThis.__probeRound || 0;
        for (const id of Object.keys(cfg2)) {
          if (!SOURCE_HANDLERS[id]) {
            delete cfg2[id];
            continue;
          }
          if (manualOff[id]) {
            delete cfg2[id];
            continue;
          }
          const probation = SOURCE_HANDLERS[id].lifecycle === "probation";
          if (!probation && !isUserEnabled(id)) {
            delete cfg2[id];
            continue;
          }
          if (probeState.sleeping[id]) {
            const since = probeState.sleepRound[id] || 0;
            if (round - since < PROBE_WAKE_EVERY_ROUND) {
              delete cfg2[id];
            } else {
              logWarn(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u5230\u8FBE\u590D\u6D3B\u8BD5\u63A2\u8F6E\uFF0C\u91CD\u63A2`);
              recordHealthEvent({ event: "health_transition", sourceId: id, from: "SLEEPING", to: "PROBING", reason: "probe_wake" });
            }
          }
        }
        const pool = USER_CONFIG.probeSongPool;
        const roundNo = globalThis.__probeRound || 0;
        for (const pc of Object.values(cfg2)) {
          if (!pc || typeof pc !== "object") continue;
          const targets = pc.probes || [pc];
          pc.twoSong = targets.some((t) => !isFixedIdProbe(t.handlerSong));
          targets.forEach((t, i) => {
            const song = pool[(roundNo + i) % pool.length];
            if (t.handlerSong) t.handlerSong = withProbeSong(t.handlerSong, song);
            else t.songName = song;
          });
        }
        return cfg2;
      }
      function tierShouldProbe(round, tier, sourceId) {
        const interval = tier === "secondary" ? cfg("probeTierSecondaryInterval", PROBE_TIER_SECONDARY_INTERVAL) : cfg("probeTierCoreInterval", PROBE_TIER_CORE_INTERVAL);
        if (round % interval !== 0) return false;
        if (sourceId && (probeState.passStreak[sourceId] || 0) >= 5 && round % 2 !== 0) return false;
        return true;
      }
      async function probeSingleSource(id, pc) {
        probeState.lastProbeAt[id] = Date.now();
        let probes = pc.probes || [{
          quality: pc.quality,
          useHandler: pc.useHandler,
          songName: pc.songName,
          handlerSong: pc.handlerSong,
          handlerPlatform: pc.handlerPlatform,
          handlerStyle: pc.handlerStyle,
          url: pc.url,


          method: pc.method,
          body: pc.body,
          headers: pc.headers,
          check: pc.check,
          checkRes: pc.checkRes,
          extractUrl: pc.extractUrl
        }];
        if (pc.twoSong) {
          const pool = USER_CONFIG.probeSongPool;
          const round = globalThis.__probeRound || 0;
          const songAt = (i) => pool[(round + i) % pool.length];
          if (probes.length < 2) {
            if (!isFixedIdProbe(probes[0].handlerSong)) {
              const second = songAt(1);
              probes = [Object.assign({}, probes[0], { songName: second, handlerSong: withProbeSong(probes[0].handlerSong, second) })];
              probes.unshift(Object.assign({}, probes[0], { songName: songAt(0), handlerSong: withProbeSong(probes[0].handlerSong, songAt(0)) }));
            }
          } else {
            probes = probes.map((p, i) => {
              const song = songAt(i);
              return Object.assign({}, p, { songName: song, handlerSong: withProbeSong(p.handlerSong, song) });
            });
          }
        }
        const traceId = `probe:${globalThis.__probeRound || 0}:${id}`;
        try {
          const results = await Promise.all(probes.map(async (p) => {
            const startProbe = Date.now();
            const quality = p.quality || pc.quality || null;
            try {
              const h = SOURCE_HANDLERS[id];
              const probeTimeout = h && h.coldStart ? cfg("coldStartProbeTimeoutMs", 3e4) : HEALTH_CHECK_TIMEOUT;
              if (p.useHandler) {
                try {
                  const h2 = SOURCE_HANDLERS[id];
                  if (h2 && typeof h2.fn === "function") {
                    const hSong = p.handlerSong || { name: p.songName, duration: 0 };
                    const url = p.handlerStyle === "songInfo" ? await h2.fn(hSong, null) : await h2.fn(p.handlerPlatform || "kw", null, quality, hSong, null);
                    const probeUrl = typeof url === "string" ? upgradeToHttps(url) : "";
                    let playable = !!probeUrl && await isAudioPlayable(probeUrl, probeTimeout);
                    let verdict = null;
                    if (playable) {
                      verdict = await verifyDelivery(probeUrl, { platform: p.handlerPlatform || "kw", handlerId: id, quality, songInfo: hSong }, null);
                      if (verdict && verdict.ok === false) playable = false;
                    }
                    const duration2 = Date.now() - startProbe;
                    const failCode = playable ? "" : verdict && verdict.code || "PROBE_FAIL";
                    const reason = playable ? "PASS" : verdict && verdict.reason || "FAIL";
                    recordHealthEvent({ event: "probe_result", traceId, sourceId: id, quality, ok: playable, code: failCode, latencyMs: duration2, reason });
                    return { usable: playable, outcome: playable ? "PASS" : "FAIL", code: failCode, quality, duration: duration2, viaHandler: true };
                  }
                } catch (e) {
                  if (typeof logDebug === "function") logDebug(`[\u63A2\u6D4B] ${id} handler \u63A2\u9488\u5931\u8D25\uFF1A${extractErrorCode(e)}`);
                  throw e;
                }
              }
              const res = await httpRequest(p.url || "", {
                method: p.method || "GET",
                headers: __spreadValues({ "User-Agent": getMobileUserAgent() }, p.headers || {}),
                body: p.body,
                timeout: probeTimeout,
                follow_max: 5

              });
              let usable2 = p.checkRes ? p.checkRes(res) : p.check ? p.check(res.body) : true;
              if (usable2 && typeof p.extractUrl === "function") {
                const audioUrl = p.extractUrl(res.body);
                usable2 = audioUrl ? await isAudioPlayable(audioUrl, probeTimeout) : false;
              }
              const outcome2 = usable2 ? "PASS" : "FAIL";
              const duration = Date.now() - startProbe;
              recordHealthEvent({ event: "probe_result", traceId, sourceId: id, quality, ok: usable2, code: usable2 ? "" : "PROBE_FAIL", latencyMs: duration, reason: outcome2 });
              return { usable: usable2, outcome: outcome2, code: usable2 ? "" : "PROBE_FAIL", quality, duration };
            } catch (e) {
              const duration = Date.now() - startProbe;
              const classified = probeErrorOutcome(e);
              recordHealthEvent({ event: "probe_result", traceId, sourceId: id, quality, ok: false, code: classified.code, latencyMs: duration, reason: classified.outcome });
              return { usable: false, outcome: classified.outcome, code: classified.code, quality, duration };
            }
          }));
          for (const r of results) if (r.quality) {
            const at = probeState.lastProbeAt[id] || Date.now();
            qualityLastProbeAt.set(`${id}|${r.quality}`, at);
            const slot = qualityLedger(getBreaker(id), r.quality);
            slot.lastProbeAt = at;
          }
          const passCount = results.filter((r) => r.outcome === "PASS").length;
          const failCount = results.filter((r) => r.outcome === "FAIL").length;
          const unknownCount = results.filter((r) => r.outcome === "UNKNOWN").length;
          const outcome = passCount > 0 ? "PASS" : failCount > 0 ? "FAIL" : "UNKNOWN";
          const usable = outcome === "PASS";
          const code = passCount > 0 ? "" : (results.find((r) => r.code) || {}).code || (outcome === "UNKNOWN" ? "PROBE_UNKNOWN" : "PROBE_FAIL");
          if (outcome !== "UNKNOWN") recordProbeResult(id, usable, results.reduce((s, r) => s + r.duration, 0) / Math.max(results.length, 1));
          return {
            usable,
            outcome,
            code,
            results,
            targets: results.map((r) => ({ quality: r.quality, outcome: r.outcome, code: r.code || null, latencyMs: r.duration, viaHandler: !!r.viaHandler })),
            passCount,
            failCount,
            unknownCount,
            viaHandler: results.some((r) => r.viaHandler === true),
            raw: null
          };
        } catch (e) {
          const classified = probeErrorOutcome(e);
          recordHealthEvent({ event: "probe_result", traceId, sourceId: id, ok: false, code: classified.code, latencyMs: 0, reason: classified.outcome });
          if (classified.outcome !== "UNKNOWN") recordProbeResult(id, false, 0);
          return { usable: false, outcome: classified.outcome, code: classified.code, results: [], targets: [], passCount: 0, failCount: 0, unknownCount: 0, raw: null };
        }
      }
      function applyProbeResult(id, usable, detail = {}) {
        const outcome = detail.outcome || (usable ? "PASS" : "FAIL");
        if (Array.isArray(detail.targets) && detail.targets.length) probeState.lastTargets[id] = detail.targets.map((t) => ({ quality: t.quality || null, outcome: t.outcome || outcome, code: t.code || null, latencyMs: Number(t.latencyMs || 0) }));
        if (outcome === "UNKNOWN") {
          probeState.passCount[id] = 0;
          probeState.passStreak[id] = 0;
          logInfo(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u7ED3\u679C UNKNOWN\uFF08\u672C\u5730\u7F51\u7EDC/\u8D85\u65F6/\u672A\u53D6\u8BC1\uFF09\uFF0C\u4E0D\u5173\u95ED\u3001\u4E0D\u7D2F\u8BA1\u5931\u8D25`);
          recordHealthEvent({ event: "health_transition", sourceId: id, reason: "probe_unknown" });
          return { outcome, enabled: effectiveEnabled(id), autoOff: !!autoOff[id] };
        }
        if (usable) {
          const br = getBreaker(id);
          const targeted = Array.isArray(detail.targets) ? detail.targets.filter((t) => t && t.quality) : [];
          const passQuals = new Set(targeted.filter((t) => t.outcome === "PASS").map((t) => String(t.quality).toLowerCase()));
          if (targeted.length) {
            for (const q of passQuals) {
              const qs = br.byQuality && br.byQuality[q] || qualityLedger(br, q);
              if (!qs) continue;
              if (qs.breaker && typeof qs.breaker === "object") {
                qs.breaker.state = "closed";
                qs.breaker.failureCount = 0;
                qs.breaker.lastFailureTime = 0;
                qs.breaker.trialInFlight = false;
              }
              qs.rateLimitCount = 0;
              qs.rateLimitUntil = 0;
              qs.rateLimited = false;
            }
            const now = Date.now();
            const anyOpen = Object.values(br.byQuality || {}).some((qs) => qs && qs.breaker && qs.breaker.state === "open");
            const anyRateLimited = Object.values(br.byQuality || {}).some((qs) => qs && Number(qs.rateLimitUntil || 0) > now);
            if (!anyOpen && (br.state !== "closed" || br.failureCount > 0)) {
              br.state = "closed";
              br.failureCount = 0;
              br.lastFailureTime = 0;
              logInfo(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u63A2\u6D4B\u901A\u8FC7\uFF0C\u6E90\u7EA7\u65AD\u8DEF\u5668\u5DF2\u590D\u4F4D`);
            }
            if (!anyRateLimited && br.rateLimited) {
              br.rateLimitUntil = 0;
              br.rateLimited = false;
              br.rateLimitCount = 0;
              logInfo(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u63A2\u6D4B\u901A\u8FC7\uFF0C\u6E90\u7EA7\u9650\u6D41\u9000\u907F\u5DF2\u590D\u4F4D`);
            }
          } else {
            if (br.state !== "closed" || br.failureCount > 0 || br.rateLimited) {
              br.state = "closed";
              br.failureCount = 0;
              br.lastFailureTime = 0;
              br.rateLimitUntil = 0;
              br.rateLimited = false;
              br.rateLimitCount = 0;
              logInfo(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u63A2\u6D4B\u901A\u8FC7\uFF0C\u65AD\u8DEF\u5668\u4E0E\u9650\u6D41\u9000\u907F\u5DF2\u590D\u4F4D`);
            }
            if (br.byQuality) {
              for (const qs of Object.values(br.byQuality)) {
                if (!qs || typeof qs !== "object") continue;
                if (qs.breaker && typeof qs.breaker === "object") {
                  qs.breaker.state = "closed";
                  qs.breaker.failureCount = 0;
                  qs.breaker.lastFailureTime = 0;
                  qs.breaker.trialInFlight = false;
                }
                qs.rateLimitCount = 0;
                qs.rateLimitUntil = 0;
                qs.rateLimited = false;
              }
            }
          }
          probeState.failCount[id] = 0;
          probeState.passCount[id] = (probeState.passCount[id] || 0) + 1;
          probeState.passStreak[id] = (probeState.passStreak[id] || 0) + 1;
          delete probeState.deadCount[id];
          delete probeState.sleeping[id];
          delete probeState.sleepRound[id];
          delete probeState.sleepAt[id];
          if (probeState.passCount[id] >= PROBE_PASS_REQUIRED) {
            const h = SOURCE_HANDLERS[id];
            const canAutoOn = isUserEnabled(id) && !manualOff[id];
            if (h && h.lifecycle === PROVIDER_LIFECYCLE.PROBATION) {
              logInfo(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u89C2\u5BDF\u6E90\u63A2\u6D4B\u901A\u8FC7\uFF08\u4FDD\u6301\u4E0D\u8FDB\u94FE\uFF0C\u590D\u6838\u65E5 ${h.reviewAt || "\u672A\u5B9A"}\uFF09`);
            } else if (canAutoOn && autoOff[id]) {
              const from = "AUTO_OFF";
              delete autoOff[id];
              delete autoOffReason[id];
              delete autoOffAt[id];
              logInfo(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u8FDE\u7EED${PROBE_PASS_REQUIRED}\u6B21\u63A2\u6D4B\u901A\u8FC7\uFF0C\u81EA\u52A8\u5173\u95ED\u5DF2\u89E3\u9664\uFF08AUTO_ON_PROBE\uFF09`);
              recordHealthEvent({ event: "health_transition", sourceId: id, from, to: "ELIGIBLE", reason: "auto_on_probe" });
            }
            probeState.passCount[id] = 0;
          }
        } else {
          probeState.passCount[id] = 0;
          probeState.passStreak[id] = 0;
          probeState.failCount[id] = (probeState.failCount[id] || 0) + 1;
          if (probeState.failCount[id] >= PROBE_FAIL_REQUIRED) {
            const h = SOURCE_HANDLERS[id];
            const isColdStart = h && h.coldStart;
            const shouldAutoOff = isUserEnabled(id) && !manualOff[id] && !isColdStart && !autoOff[id];
            if (shouldAutoOff) {
              autoOff[id] = true;
              autoOffReason[id] = "AUTO_OFF_PROBE";
              autoOffAt[id] = Date.now();
              logWarn(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u8FDE\u7EED${PROBE_FAIL_REQUIRED}\u6B21\u63A2\u6D4B\u5931\u8D25\uFF0C\u5DF2\u81EA\u52A8\u5173\u95ED\uFF08AUTO_OFF_PROBE\uFF0C\u6062\u590D\u540E\u81EA\u52A8\u63A2\u6D4B\u5F00\u542F\uFF09`);
              recordHealthEvent({ event: "health_transition", sourceId: id, from: "ELIGIBLE", to: "AUTO_OFF", reason: "auto_off_probe" });
            } else if (isColdStart) {
              logWarn(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u8FDE\u7EED${PROBE_FAIL_REQUIRED}\u6B21\u63A2\u6D4B\u5931\u8D25\uFF0C\u51B7\u542F\u52A8\u8C41\u514D\u81EA\u52A8\u5173\u95ED\uFF08\u51B7\u6001\u53EF\u80FD\u672A\u5524\u9192\uFF0C\u4FDD\u7559\u542F\u7528\uFF09`);
            }
            probeState.failCount[id] = 0;
          }
          probeState.deadCount[id] = (probeState.deadCount[id] || 0) + 1;
          if (probeState.deadCount[id] >= PROBE_SLEEP_AFTER_DEAD) {
            if (!probeState.sleeping[id]) {
              probeState.sleeping[id] = true;
              probeState.sleepRound[id] = globalThis.__probeRound || 0;
              probeState.sleepAt[id] = Date.now();
              logWarn(`\u5065\u5EB7\u63A2\u6D4B: [${id}] \u8FDE\u7EED${PROBE_SLEEP_AFTER_DEAD}\u8F6E\u5931\u8D25\uFF0C\u8FDB\u5165\u4F11\u7720(\u6BCF${PROBE_WAKE_EVERY_ROUND}\u8F6E\u590D\u6D3B\u8BD5\u63A2\u4E00\u6B21)`);
              recordHealthEvent({ event: "health_transition", sourceId: id, from: autoOff[id] ? "AUTO_OFF" : "ELIGIBLE", to: "SLEEPING", reason: "probe_sleep" });
            } else {
              probeState.sleepRound[id] = globalThis.__probeRound || 0;
            }
          }
        }
        return { outcome, enabled: effectiveEnabled(id), autoOff: !!autoOff[id], reason: autoOffReason[id] || null };
      }
      var healthHistory = [];
      var HEALTH_HISTORY_MAX = 1008;
      var PROBE_163_IDS = ["347230"];
      function juheProbeCfg(platform, ids) {
        return {
          tier: "secondary",

          useHandler: true,
          handlerPlatform: platform,
          handlerSong: __spreadValues({ name: "\u6674\u5929", singer: "\u5468\u6770\u4F26", duration: 271e3 }, ids)
        };
      }
      var PROBE_TIER_SECONDARY_INTERVAL = 3;
      var PROBE_TIER_CORE_INTERVAL = 1;
      var HEALTH_CHECK_TIMEOUT = 6e3;
      function probeErrorOutcome(e) {
        const code = extractErrorCode(e);
        const msg = String(e && e.message || "");
        if (code === ERROR_CODES.NETWORK_TIMEOUT) return { outcome: "UNKNOWN", code };
        if (code === ERROR_CODES.NETWORK_ERROR && !/NETWORK_ERROR:\s*HTTP\s+\d+/i.test(msg)) return { outcome: "UNKNOWN", code };
        return { outcome: "FAIL", code };
      }
      function recordProbeResult(id, usable, avgDuration) {
        const b = getBreaker(id);
        b.probeRequests = (b.probeRequests || 0) + 1;
        if (usable) {
          b.probeSuccess = (b.probeSuccess || 0) + 1;
          b.probeTime = (b.probeTime || 0) + (avgDuration || 0);
        }
      }
      var PROBE_PASS_REQUIRED = 2;
      var PROBE_FAIL_REQUIRED = 2;
      var PROBE_SLEEP_AFTER_DEAD = 3;
      module.exports = {
        startHealthCheck,
        probeSchedule,
        hasActiveWork,
        runHealthCheck,
        HEALTH_CHECK_INITIAL_DELAY_MS,
        inflightUrl,
        buildProbeConfig,
        tierShouldProbe,
        probeSingleSource,
        applyProbeResult,
        getHealthSnapshot,
        healthHistory,
        HEALTH_HISTORY_MAX,
        PROBE_163_IDS,
        juheProbeCfg,
        PROBE_WAKE_EVERY_ROUND,
        PROBE_TIER_SECONDARY_INTERVAL,
        PROBE_TIER_CORE_INTERVAL,
        HEALTH_CHECK_TIMEOUT,
        probeErrorOutcome,
        qualityLastProbeAt,
        recordProbeResult,
        PROBE_PASS_REQUIRED,
        PROBE_FAIL_REQUIRED,
        PROBE_SLEEP_AFTER_DEAD,
        getSourceStats,
        computeHealthScore,
        computeQualityHealthScore,
        getHealthOffState,
        peekThrottle,
        HEALTH_PRIOR_K,
        HEALTH_TIME_PENALTY,
        HEALTH_STREAK_STEP,
        HEALTH_STREAK_CAP
      };
    }
  });


  var require_sources_admin = __commonJS({
    "src/core/27-sources-admin.js"(exports, module) {
      var { PROBE_PASS_REQUIRED } = require_health_check();
      var { ERROR_CODES } = require_error_codes();
      var { logInfo } = require_log();
      var { recordHealthEvent } = require_events();
      var { failCache, successCache } = require_net();
      var { fragmentUrlMap, fragmentSourceMap, previewCooldownMap, deliveryQualityMap, deliveryConfidenceMap, deliveryMetaMap, probeState, playDeadTrialAt, resolveDeadTrialAt, clearPlayDeadTrials, clearResolveDeadTrials, clearTrialKeys, clearResolveDead } = require_runtime_state();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { userEnabled, manualOff, manualOffAt, autoOff, autoOffReason, autoOffAt } = require_source_switch();
      var { qualitySkipProbeAt, playDeadStreak, playDeadDeadline, playDeadQuality, resolveDeadStreak, resolveDeadDeadline, getBreaker } = require_breaker_state();
      var { crossFallbackCache } = require_cross_cache();
      function toggleSource(target, enabled) {
        if (!target || !SOURCE_HANDLERS[target]) throw new Error(`${ERROR_CODES.PARAM_ERROR}: unknown source id`);
        const next = enabled !== false;
        userEnabled[target] = next;
        if (next) {
          delete manualOff[target];
          delete manualOffAt[target];
          delete autoOff[target];
          delete autoOffReason[target];
          delete autoOffAt[target];
        } else {
          manualOff[target] = true;
          manualOffAt[target] = Date.now();
        }
        clearSourceLedger(target, { scope: "authority" });
        clearCrossFallbackCache();
        logInfo(`[\u6E90\u5F00\u5173] ${target} ${next ? "\u5F00\u542F" : "\u5173\u95ED"}\uFF0C\u5DF2\u6E05\u7528\u6237\u8D26\uFF08\u5931\u8D25\u7F13\u5B58/\u6458\u9664/\u7194\u65AD\u9650\u6D41/\u63A2\u6D4B\u6001\uFF09\uFF0C\u4FDD\u7559\u8D28\u91CF\u5386\u53F2`);
        recordHealthEvent({ event: "config_change", sourceId: target, reason: next ? "toggle_on" : "toggle_off" });
        return { id: target, enabled: next, userEnabled: next, autoOff: false };
      }
      function clearSourceLedger(source, opts = {}) {
        const scope = opts.scope || "all";
        const handler = SOURCE_HANDLERS[source];
        if (!handler) return false;
        const prefixes = (handler.platforms || []).map((p) => `fail_${p}`);
        for (const k of Array.from(failCache.keys())) {
          if (!prefixes.length || prefixes.some((pre) => k.includes(pre))) failCache.delete(k);
        }
        for (const k of Array.from(successCache.keys())) {
          const entry = successCache.getExpired ? successCache.getExpired(k) : successCache.get ? successCache.get(k) : null;
          if (entry && entry.source === source) successCache.delete(k);
        }
        for (const [k, v] of Array.from(fragmentUrlMap.entries())) {
          if (v && v.source === source) fragmentUrlMap.delete(k);
        }
        for (const [k, v] of Array.from(fragmentSourceMap.entries())) {
          if (v && v.sources && v.sources.has(source)) {
            v.sources.delete(source);
            if (v.bySource && typeof v.bySource.delete === "function") v.bySource.delete(source);
            if (!v.sources.size) fragmentSourceMap.delete(k);
          }
        }
        previewCooldownMap.delete(source);
        for (const k of Array.from(deliveryQualityMap.keys())) if (String(k).startsWith(source + "|")) deliveryQualityMap.delete(k);
        for (const map of [deliveryConfidenceMap, deliveryMetaMap]) {
          if (!map) continue;
          for (const k of Array.from(map.keys())) if (String(k).startsWith(source + "|")) map.delete(k);
        }
        for (const k of Array.from(qualitySkipProbeAt.keys())) if (String(k).startsWith(source + ":")) qualitySkipProbeAt.delete(k);
        playDeadStreak.delete(source);
        playDeadDeadline.delete(source);
        playDeadQuality.delete(source);
        clearResolveDead(source);
        clearPlayDeadTrials(source);
        delete probeState.sleeping[source];
        delete probeState.deadCount[source];
        delete probeState.sleepRound[source];
        delete probeState.sleepAt[source];
        probeState.failCount[source] = 0;
        const br = getBreaker(source);
        br.state = "closed";
        br.failureCount = 0;
        br.lastFailureTime = 0;
        br.rateLimitUntil = 0;
        br.rateLimited = false;
        if (br.byQuality) for (const q of Object.keys(br.byQuality)) {
          const s = br.byQuality[q];
          if (!s || typeof s !== "object") continue;
          if (s.breaker && typeof s.breaker === "object") {
            s.breaker.state = "closed";
            s.breaker.failureCount = 0;
            s.breaker.lastFailureTime = 0;
            s.breaker.trialInFlight = false;
          }
          s.rateLimitCount = 0;
          s.rateLimitUntil = 0;
          s.rateLimited = false;
          s.definitiveFail = 0;
          s.linkExpired = 0;
          if (scope !== "authority") {
            s.fail = 0;
            s.success = 0;
            s.businessFail = 0;
            s.req = 0;
            s.time = 0;
          }
        }
        return true;
      }
      function clearCrossFallbackCache() {
        crossFallbackCache.clear();
      }
      module.exports = {
        toggleSource,
        clearSourceLedger,
        clearCrossFallbackCache,
        clearResolveDead,
        clearPlayDeadTrials,
        probeState,
        clearResolveDeadTrials,
        clearTrialKeys,
        playDeadTrialAt,
        resolveDeadTrialAt
      };
    }
  });


  var require_health_constants = __commonJS({
    "src/core/37-health-constants.js"(exports, module) {
      var { SOURCE_VERSION } = require_config();
      var HEALTH_STATE_VERSION = 2;
      var HEALTH_STATE_SOURCE_VERSION = SOURCE_VERSION;
      var HEALTH_STATES = ["closed", "open", "half-open"];
      var HEALTH_QUALITY_NUMBER_FIELDS = ["req", "success", "time", "fail", "businessFail", "definitiveFail", "linkExpired", "rateLimitCount", "rateLimitUntil"];
      var HEALTH_QUALITIES = ["128k", "320k", "flac", "flac24bit"];
      module.exports = {
        HEALTH_STATE_VERSION,
        HEALTH_STATE_SOURCE_VERSION,
        HEALTH_STATES,
        HEALTH_QUALITY_NUMBER_FIELDS,
        HEALTH_QUALITIES
      };
    }
  });


  var require_health_export = __commonJS({
    "src/core/28-health-export.js"(exports, module) {
      var { HEALTH_STATE_VERSION, HEALTH_STATE_SOURCE_VERSION, HEALTH_STATES, HEALTH_QUALITY_NUMBER_FIELDS, HEALTH_QUALITIES } = require_health_constants();
      var { canExecute, qualityLedger } = require_chain_state();
      var { PROVIDER_AUTH, PROVIDER_LIFECYCLE } = require_provider_meta();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { isUserEnabled, manualOff, manualOffAt, autoOff, autoOffAt, autoOffReason } = require_source_switch();
      var { getBreaker, playDeadStreak, playDeadDeadline, playDeadQuality, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt } = require_breaker_state();
      function exportHealthState() {
        const sources = {};
        for (const id of Object.keys(SOURCE_HANDLERS)) {
          const b = getBreaker(id);
          const byQuality = {};
          for (const [quality, q] of Object.entries(b.byQuality || {})) {
            if (!HEALTH_QUALITIES.includes(quality)) continue;
            byQuality[quality] = {};
            for (const field of HEALTH_QUALITY_NUMBER_FIELDS) byQuality[quality][field] = Number(q[field] || 0);
            byQuality[quality].rateLimited = !!q.rateLimited;
            byQuality[quality].rateLimitCount = Number(q.rateLimitCount || 0);
            byQuality[quality].rateLimitUntil = Number(q.rateLimitUntil || 0);
            const qbOld = q.breaker || {};
            byQuality[quality].breaker = {
              state: HEALTH_STATES.includes(qbOld.state) ? qbOld.state : "closed",
              failureCount: Number(qbOld.failureCount || 0),
              lastFailureTime: Number(qbOld.lastFailureTime || 0),
              trialInFlight: qbOld.trialInFlight === true
            };
          }
          sources[id] = {
            breaker: {
              state: HEALTH_STATES.includes(b.state) ? b.state : "closed",
              failureCount: Number(b.failureCount || 0),
              lastFailureTime: Number(b.lastFailureTime || 0),
              totalRequests: Number(b.totalRequests || 0),
              totalSuccess: Number(b.totalSuccess || 0),
              totalTime: Number(b.totalTime || 0),
              probeRequests: Number(b.probeRequests || 0),
              probeSuccess: Number(b.probeSuccess || 0),
              probeTime: Number(b.probeTime || 0),
              copyrightFail: Number(b.copyrightFail || 0),
              rateLimitCount: Number(b.rateLimitCount || 0),
              rateLimitUntil: Number(b.rateLimitUntil || 0),
              rateLimited: !!b.rateLimited,
              lastQuality: HEALTH_QUALITIES.includes(String(b.lastQuality || "").toLowerCase()) ? String(b.lastQuality).toLowerCase() : null
            },
            byQuality,
            playDead: {
              streak: Number(playDeadStreak.get(id) || 0),
              deadline: Number(playDeadDeadline.get(id) || 0),


              quality: playDeadQuality.get(id) || null
            },


            resolveDead: {
              streak: Number(resolveDeadStreak.get(id) || 0),
              deadline: Number(resolveDeadDeadline.get(id) || 0)
            }
          };
        }
        const qualityShortCircuit = {};
        for (const [key, at] of qualitySkipProbeAt) {
          const [id, quality] = String(key).split(":");
          if (!SOURCE_HANDLERS[id] || !HEALTH_QUALITIES.includes(quality)) continue;
          const n = Number(at);
          if (Number.isFinite(n) && n > 0) qualityShortCircuit[`${id}:${quality}`] = n;
        }
        const controls = collectHealthControls();
        return { v: HEALTH_STATE_VERSION, sourceVersion: HEALTH_STATE_SOURCE_VERSION, savedAt: Date.now(), sources, qualityShortCircuit, controls };
      }
      function collectHealthControls() {
        const controls = {};
        for (const id of Object.keys(SOURCE_HANDLERS)) {
          controls[id] = {
            enabled: isUserEnabled(id),
            manualOff: !!manualOff[id],
            manualOffAt: Number(manualOffAt[id] || 0),
            autoOff: !!autoOff[id],
            autoOffAt: Number(autoOffAt[id] || 0),
            autoOffReason: autoOffReason[id] || null
          };
        }
        return controls;
      }
      module.exports = {
        exportHealthState,
        HEALTH_QUALITIES,
        HEALTH_QUALITY_NUMBER_FIELDS,
        HEALTH_STATES,
        collectHealthControls,
        HEALTH_STATE_VERSION,
        HEALTH_STATE_SOURCE_VERSION
      };
    }
  });


  var require_health_persist = __commonJS({
    "src/core/18-health-persist.js"(exports, module) {
      var { version } = require_host();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { userEnabled, manualOff, manualOffAt, autoOff, autoOffReason, autoOffAt } = require_source_switch();
      var { getBreaker, playDeadStreak, playDeadDeadline, playDeadQuality, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt } = require_breaker_state();
      var { HEALTH_STATES, HEALTH_QUALITIES, HEALTH_QUALITY_NUMBER_FIELDS, HEALTH_STATE_SOURCE_VERSION } = require_health_constants();
      var { resetRecentHealthStats } = require_health_score();
      function restoreHealthState(state) {
        try {
          if (!isHealthPlainObject(state)) return { ok: false, reason: "state \u5FC5\u987B\u662F\u5BF9\u8C61" };
          if (!HEALTH_STATE_ACCEPTED_VERSIONS.includes(state.v)) return { ok: false, reason: "schema version \u4E0D\u7B26" };
          if (!healthNumber(state.savedAt, true)) return { ok: false, reason: "savedAt \u975E\u6CD5" };
          const controlsRaw = state.controls === void 0 ? {} : state.controls;
          if (!isHealthPlainObject(controlsRaw)) return { ok: false, reason: "controls \u975E\u6CD5" };
          const controlsOnly = (!isHealthPlainObject(state.sources) || Object.keys(state.sources).length === 0) && Object.keys(controlsRaw).length > 0;
          const age = Date.now() - state.savedAt;
          if (age < -HEALTH_STATE_FUTURE_TOLERANCE_MS) return { ok: false, reason: "savedAt \u5728\u672A\u6765" };
          if (!controlsOnly && age > HEALTH_STATE_TTL_MS) return { ok: false, reason: "savedAt \u8D85\u51FA TTL" };
          if (JSON.stringify(state).length > HEALTH_STATE_MAX_BYTES) return { ok: false, reason: "state \u8D85\u8FC7 256KB" };
          const forbidden = checkHealthForbiddenKeys(state, "state");
          if (forbidden) return { ok: false, reason: `\u7981\u6B62\u5B57\u6BB5 ${forbidden}` };
          if (!controlsOnly && !isAcceptedSourceVersion(state.sourceVersion)) return { ok: false, reason: "sourceVersion \u4E0D\u7B26" };
          if (!isHealthPlainObject(state.sources)) {
            if (!controlsOnly) return { ok: false, reason: "sources \u5FC5\u987B\u662F\u5BF9\u8C61" };
          }
          const ids = isHealthPlainObject(state.sources) ? Object.keys(state.sources) : [];
          if (!controlsOnly && !ids.length) return { ok: false, reason: "sources \u4E3A\u7A7A" };
          const sanitized = {};
          for (const id of ids) {
            if (!SOURCE_HANDLERS[id]) continue;
            const item = state.sources[id];
            if (!isHealthPlainObject(item) || !isHealthPlainObject(item.breaker)) return { ok: false, reason: `${id}.breaker \u975E\u6CD5` };
            const b = item.breaker;
            if (!HEALTH_STATES.includes(b.state)) return { ok: false, reason: `${id}.state \u975E\u6CD5` };
            for (const field of HEALTH_BREAKER_NUMBER_FIELDS) {
              if (!healthNumber(b[field], true)) return { ok: false, reason: `${id}.${field} \u975E\u6CD5` };
            }
            for (const field of HEALTH_BREAKER_BOOL_FIELDS) {
              if (typeof b[field] !== "boolean") return { ok: false, reason: `${id}.${field} \u975E\u6CD5` };
            }
            if (b.lastQuality !== null && !HEALTH_QUALITIES.includes(String(b.lastQuality).toLowerCase())) {
              return { ok: false, reason: `${id}.lastQuality \u975E\u6CD5` };
            }
            if (!isHealthPlainObject(item.byQuality)) return { ok: false, reason: `${id}.byQuality \u975E\u6CD5` };
            const byQuality = {};
            for (const [quality, q] of Object.entries(item.byQuality)) {
              if (!HEALTH_QUALITIES.includes(quality)) return { ok: false, reason: `${id}.byQuality.${quality} \u975E\u6CD5` };
              if (!isHealthPlainObject(q)) return { ok: false, reason: `${id}.byQuality.${quality} \u975E\u6CD5` };
              byQuality[quality] = {};
              for (const field of HEALTH_QUALITY_NUMBER_FIELDS) {
                const raw = q[field] === void 0 ? field === "definitiveFail" ? q.fail || 0 : 0 : q[field];
                if (!healthNumber(raw, true)) return { ok: false, reason: `${id}.${quality}.${field} \u975E\u6CD5` };
                byQuality[quality][field] = raw;
              }
              const qRateLimited = q.rateLimited === void 0 ? false : q.rateLimited;
              if (typeof qRateLimited !== "boolean") return { ok: false, reason: `${id}.${quality}.rateLimited \u975E\u6CD5` };
              byQuality[quality].rateLimited = qRateLimited;
              for (const field of ["rateLimitCount", "rateLimitUntil"]) {
                const raw = q[field] === void 0 ? 0 : q[field];
                if (!healthNumber(raw, true)) return { ok: false, reason: `${id}.${quality}.${field} \u975E\u6CD5` };
                byQuality[quality][field] = raw;
              }
              const qbRaw = q.breaker === void 0 ? null : q.breaker;
              if (qbRaw !== null) {
                if (!isHealthPlainObject(qbRaw)) return { ok: false, reason: `${id}.${quality}.breaker \u975E\u6CD5` };
                if (!HEALTH_STATES.includes(qbRaw.state)) return { ok: false, reason: `${id}.${quality}.breaker.state \u975E\u6CD5` };
                for (const field of ["failureCount", "lastFailureTime"]) {
                  if (!healthNumber(qbRaw[field], true)) return { ok: false, reason: `${id}.${quality}.breaker.${field} \u975E\u6CD5` };
                }
                if (qbRaw.trialInFlight !== void 0 && typeof qbRaw.trialInFlight !== "boolean") {
                  return { ok: false, reason: `${id}.${quality}.breaker.trialInFlight \u975E\u6CD5` };
                }
              }
              byQuality[quality].breaker = qbRaw === null ? { state: "closed", failureCount: 0, lastFailureTime: 0, trialInFlight: false } : {
                state: qbRaw.state === "half-open" ? "open" : qbRaw.state,
                failureCount: Number(qbRaw.failureCount || 0),
                lastFailureTime: Number(qbRaw.lastFailureTime || 0),
                trialInFlight: false
              };
            }
            const pd = item.playDead || {};
            if (!isHealthPlainObject(pd)) return { ok: false, reason: `${id}.playDead \u975E\u6CD5` };
            if (!healthNumber(pd.streak || 0, true) || !healthNumber(pd.deadline || 0, true)) return { ok: false, reason: `${id}.playDead \u975E\u6CD5` };
            const pdQuality = pd.quality === void 0 || pd.quality === null || pd.quality === "" ? null : String(pd.quality).toLowerCase();
            if (pdQuality !== null && pdQuality !== "*" && !HEALTH_QUALITIES.includes(pdQuality)) {
              return { ok: false, reason: `${id}.playDead.quality \u975E\u6CD5` };
            }
            const rd = item.resolveDead || { streak: 0, deadline: 0 };
            if (!isHealthPlainObject(rd)) return { ok: false, reason: `${id}.resolveDead \u975E\u6CD5` };
            if (!healthNumber(rd.streak || 0, true) || !healthNumber(rd.deadline || 0, true)) return { ok: false, reason: `${id}.resolveDead \u975E\u6CD5` };
            sanitized[id] = {
              breaker: {
                state: b.state,
                failureCount: b.failureCount,
                lastFailureTime: b.lastFailureTime,
                totalRequests: b.totalRequests,
                totalSuccess: b.totalSuccess,
                totalTime: b.totalTime,
                probeRequests: b.probeRequests,
                probeSuccess: b.probeSuccess,
                probeTime: b.probeTime,
                copyrightFail: b.copyrightFail,
                rateLimitCount: b.rateLimitCount,
                rateLimitUntil: b.rateLimitUntil,
                rateLimited: b.rateLimited,
                lastQuality: b.lastQuality === null ? null : String(b.lastQuality).toLowerCase()
              },
              byQuality,
              playDead: { streak: Number(pd.streak || 0), deadline: Number(pd.deadline || 0), quality: pdQuality },
              resolveDead: { streak: Number(rd.streak || 0), deadline: Number(rd.deadline || 0) }
            };
          }
          const qsc = state.qualityShortCircuit === void 0 ? {} : state.qualityShortCircuit;
          if (!isHealthPlainObject(qsc)) return { ok: false, reason: "qualityShortCircuit \u975E\u6CD5" };
          const qualityShortCircuit = {};
          for (const [key, at] of Object.entries(qsc)) {
            const [id, quality] = String(key).split(":");
            if (!SOURCE_HANDLERS[id]) continue;
            if (!HEALTH_QUALITIES.includes(quality)) return { ok: false, reason: `qualityShortCircuit.${key} \u975E\u6CD5` };
            if (!healthNumber(at, false)) return { ok: false, reason: `qualityShortCircuit.${key} \u975E\u6CD5` };
            qualityShortCircuit[`${id}:${quality}`] = at;
          }
          const controls = {};
          for (const [id, c] of Object.entries(controlsRaw)) {
            if (!SOURCE_HANDLERS[id]) continue;
            if (!isHealthPlainObject(c)) return { ok: false, reason: `controls.${id} \u975E\u6CD5` };
            if (typeof c.enabled !== "boolean") return { ok: false, reason: `controls.${id}.enabled \u975E\u6CD5` };
            if (c.manualOff !== void 0 && typeof c.manualOff !== "boolean") return { ok: false, reason: `controls.${id}.manualOff \u975E\u6CD5` };
            if (c.manualOffAt !== void 0 && !healthNumber(c.manualOffAt, true)) return { ok: false, reason: `controls.${id}.manualOffAt \u975E\u6CD5` };
            if (c.autoOff !== void 0 && typeof c.autoOff !== "boolean") return { ok: false, reason: `controls.${id}.autoOff \u975E\u6CD5` };
            if (c.autoOffAt !== void 0 && !healthNumber(c.autoOffAt, true)) return { ok: false, reason: `controls.${id}.autoOffAt \u975E\u6CD5` };
            controls[id] = {
              enabled: c.enabled,
              manualOff: !!c.manualOff,
              manualOffAt: Number(c.manualOffAt || 0),
              autoOff: !!c.autoOff,
              autoOffAt: Number(c.autoOffAt || 0),
              autoOffReason: typeof c.autoOffReason === "string" ? c.autoOffReason.slice(0, 40) : null
            };
          }
          let restored = 0;
          for (const [id, item] of Object.entries(sanitized)) {
            const b = getBreaker(id);
            Object.assign(b, item.breaker);
            b.byQuality = item.byQuality;
            resetRecentHealthStats(id);
            if (item.playDead.streak > 0) playDeadStreak.set(id, item.playDead.streak);
            else playDeadStreak.delete(id);
            if (item.playDead.deadline > 0) playDeadDeadline.set(id, item.playDead.deadline);
            else playDeadDeadline.delete(id);
            const dq = String(item.playDead.quality || "").toLowerCase();
            if (dq) playDeadQuality.set(id, dq);
            else playDeadQuality.delete(id);
            if (item.resolveDead.streak > 0) resolveDeadStreak.set(id, item.resolveDead.streak);
            else resolveDeadStreak.delete(id);
            if (item.resolveDead.deadline > 0) resolveDeadDeadline.set(id, item.resolveDead.deadline);
            else resolveDeadDeadline.delete(id);
            restored++;
          }
          applyHealthControls(controls);
          if (controlsOnly) return { ok: true, restored: 0, controlsRestored: Object.keys(controls).length };
          qualitySkipProbeAt.clear();
          for (const [key, at] of Object.entries(qualityShortCircuit)) qualitySkipProbeAt.set(key, at);
          return { ok: true, restored, controlsRestored: Object.keys(controls).length };
        } catch (e) {
          return { ok: false, reason: e && e.message ? e.message : String(e) };
        }
      }
      function isHealthPlainObject(v) {
        return !!v && typeof v === "object" && !Array.isArray(v);
      }
      var HEALTH_STATE_ACCEPTED_VERSIONS = [2];
      function healthNumber(value, allowZero) {
        return typeof value === "number" && Number.isFinite(value) && (allowZero ? value >= 0 : value > 0);
      }
      var HEALTH_STATE_FUTURE_TOLERANCE_MS = 3600 * 1e3;
      var HEALTH_STATE_TTL_MS = 7 * 24 * 3600 * 1e3;
      var HEALTH_STATE_MAX_BYTES = 256 * 1024;
      function checkHealthForbiddenKeys(value, path) {
        if (!isHealthPlainObject(value)) return null;
        for (const key of Object.keys(value)) {
          if (HEALTH_FORBIDDEN_KEYS.test(key)) return `${path}.${key}`;
          const nested = checkHealthForbiddenKeys(value[key], `${path}.${key}`);
          if (nested) return nested;
        }
        return null;
      }
      function isAcceptedSourceVersion(stateVersion) {
        if (typeof stateVersion !== "string" || !stateVersion) return false;
        const a = parseHealthSourceVersion(stateVersion);
        const max = parseHealthSourceVersion(HEALTH_STATE_SOURCE_VERSION);
        if (!a || !max) return false;
        for (let i = 0; i < 3; i++) {
          if (a[i] !== max[i]) return a[i] < max[i];
        }
        return true;
      }
      var HEALTH_BREAKER_NUMBER_FIELDS = [
        "failureCount",
        "lastFailureTime",
        "totalRequests",
        "totalSuccess",
        "totalTime",
        "probeRequests",
        "probeSuccess",
        "probeTime",
        "copyrightFail",
        "rateLimitCount",
        "rateLimitUntil"
      ];
      var HEALTH_BREAKER_BOOL_FIELDS = ["rateLimited"];
      function applyHealthControls(controls) {
        for (const [id, c] of Object.entries(controls)) {
          userEnabled[id] = c.enabled;
          if (c.manualOff) {
            manualOff[id] = true;
            manualOffAt[id] = Number(c.manualOffAt || 0) || Date.now();
          } else {
            delete manualOff[id];
            delete manualOffAt[id];
          }
          const autoAge = Date.now() - (c.autoOffAt || 0);
          if (c.autoOff && (!c.autoOffAt || autoAge <= 6 * 60 * 60 * 1e3)) {
            autoOff[id] = true;
            autoOffAt[id] = c.autoOffAt || Date.now();
            autoOffReason[id] = c.autoOffReason || "AUTO_OFF_PROBE";
          } else {
            delete autoOff[id];
            delete autoOffAt[id];
            delete autoOffReason[id];
          }
        }
      }
      var HEALTH_FORBIDDEN_KEYS = /^(url|successurl|failcache|successcache|cache|songinfo|musicinfo|name|singer|account|cookie|token|headers|body)$/i;
      function parseHealthSourceVersion(v) {
        const parts = String(v || "").trim().split(".");
        if (parts.length !== 3) return null;
        const nums = parts.map((n) => Number(n));
        if (nums.some((n) => !Number.isInteger(n) || n < 0)) return null;
        return nums;
      }
      module.exports = {
        restoreHealthState,
        isHealthPlainObject,
        HEALTH_STATE_ACCEPTED_VERSIONS,
        healthNumber,
        HEALTH_STATE_FUTURE_TOLERANCE_MS,
        HEALTH_STATE_TTL_MS,
        HEALTH_STATE_MAX_BYTES,
        checkHealthForbiddenKeys,
        isAcceptedSourceVersion,
        HEALTH_BREAKER_NUMBER_FIELDS,
        HEALTH_BREAKER_BOOL_FIELDS,
        applyHealthControls,
        HEALTH_FORBIDDEN_KEYS,
        parseHealthSourceVersion
      };
    }
  });


  var require_source_config = __commonJS({
    "src/core/41-source-config.js"(exports, module) {
      var { PLATFORM_QUALITIES } = require_match();
      var { PLATFORM_NAMES, REPORT_QUALITIES, sourceConfig } = require_vendors();
      var BASE_ACTIONS = ["musicUrl", "health", "toggle", "probe", "probeSource", "reportPlayback", "config", "trend", "healthEvents", "exportHealthState", "restoreHealthState", "forceQualityProbe"];
      function actionsForPlatform(platform) {
        const actions = ["musicUrl"];
        if (platform === "wy") actions.push("lyric", "pic");
        else if (platform === "kw") actions.push("pic");
        for (const a of BASE_ACTIONS) if (a !== "musicUrl" && !actions.includes(a)) actions.push(a);
        return actions;
      }
      function buildSourceConfig(target = sourceConfig) {
        for (const platform of Object.keys(PLATFORM_QUALITIES)) {
          target[platform] = {
            name: PLATFORM_NAMES[platform],
            type: "music",
            actions: actionsForPlatform(platform),
            qualitys: REPORT_QUALITIES[platform] || ["128k"],



            fallbackOwner: "source"
          };
        }
        return target;
      }
      var SOURCE_CONFIG = buildSourceConfig(sourceConfig);
      module.exports = { sourceConfig: SOURCE_CONFIG, buildSourceConfig, actionsForPlatform };
    }
  });


  var require_action_router = __commonJS({
    "src/core/42-action-router.js"(exports, module) {
      var { getHealthEvents, recordHealthEvent, getHealthEventSeq, attachHealthTrace, clipText } = require_events();
      var { probeState } = require_runtime_state();
      var { userEnabled, effectiveEnabled } = require_source_switch();
      var { breakerMap, forceQualityProbe, getBreaker } = require_breaker_state();
      var { isPlayDead, isResolveDead } = require_chain_state();
      var { SOURCE_HANDLERS } = require_handler_registry();
      var { getHealthSnapshot, runHealthCheck, buildProbeConfig, probeSingleSource, applyProbeResult, healthHistory, HEALTH_HISTORY_MAX, inflightUrl } = require_health_check();
      var { restoreHealthState } = require_health_persist();
      var { exportHealthState } = require_health_export();
      var { toggleSource } = require_sources_admin();
      var { publicConfig, applyConfigUpdate } = require_config_admin();
      var { recordSuccess, recordFailure } = require_dispatch();
      var { normalizeErrCode } = require_verdict();
      var { getLyricForPlatform, getPicForPlatform } = require_lyric();
      var { getUrlWithCrossPlatformFallback } = require_chain_helpers();
      var { QUALITY_FIRST } = require_chain_misc();
      var { buildInflightKey, INFLIGHT_URL_MAX } = require_vendors();
      var { USER_CONFIG } = require_config();
      var { ERROR_CODES } = require_error_codes();
      var { logInfo, logWarn, logDebug } = require_log();
      var { successCache, clearCachedUrlsBySource } = require_net();
      var { clearCrossFallbackCachedBySource } = require_cross_cache();
      var { createCancelToken, raceWithCancel } = require_cancel();
      var musicUrlCancelMap = new Map();
      var musicUrlInflightEntries = new Map();
      var MUSIC_URL_CANCEL_MAX = 200;
      function rememberMusicUrlCancel(cancelId, token, key) {
        if (!cancelId) return;
        if (musicUrlCancelMap.size >= MUSIC_URL_CANCEL_MAX && !musicUrlCancelMap.has(cancelId)) {
          const oldest = musicUrlCancelMap.keys().next().value;
          if (oldest !== void 0) musicUrlCancelMap.delete(oldest);
        }
        musicUrlCancelMap.set(cancelId, { token, key });
      }
      function bindMusicUrlCaller(entry, callerToken, cancelId, key) {
        entry.waiters.add(callerToken);
        rememberMusicUrlCancel(cancelId, callerToken, key);
        let cleaned = false;
        const cleanup = () => {
          if (cleaned) return;
          cleaned = true;
          entry.waiters.delete(callerToken);
          if (cancelId) {
            const rec = musicUrlCancelMap.get(cancelId);
            if (rec && rec.token === callerToken) musicUrlCancelMap.delete(cancelId);
          }
          if (entry.waiters.size === 0 && !entry.settled) {
            entry.sharedToken.cancel("all_callers_canceled");
          }
        };
        return raceWithCancel(entry.task, callerToken).then(
          (r) => {
            cleanup();
            return r;
          },
          (e) => {
            cleanup();
            throw e;
          }
        );
      }
      function handleRequest({ action, source, info }) {
        if (action === "healthEvents") {
          return Promise.resolve(getHealthEvents(info || {}));
        }
        if (action === "probeSource") {
          const id = info && (info.id || info.sourceId);
          const pc = id ? buildProbeConfig()[id] : null;
          if (!pc) return Promise.resolve({ ok: false, reason: "source-not-probeable", id: id || null });
          return probeSingleSource(id, pc).then((result) => {
            if (info && info.apply === true) applyProbeResult(id, result.usable, result);
            return {
              ok: true,
              id,
              outcome: result.outcome,
              usable: result.usable,
              code: result.code || null,
              targets: result.targets || [],
              applied: !!(info && info.apply === true)
            };
          });
        }
        if (action === "forceQualityProbe") {
          const id = info && (info.sourceId || info.id);
          if (!id) return Promise.reject(new Error(`${ERROR_CODES.PARAM_ERROR}: missing source id`));
          const q = String(info && info.quality || "flac").toLowerCase();
          const ok = forceQualityProbe(id, q);
          return Promise.resolve(ok ? { ok: true, id, quality: q } : { ok: false, id, quality: q, code: ERROR_CODES.UNSUPPORTED_ACTION, reason: "UNKNOWN_SOURCE" });
        }
        if (action === "reportPlayback") {
          const id = info && (info.sourceId || info.source);
          if (!id) return Promise.reject(new Error(`${ERROR_CODES.PARAM_ERROR}: missing source id`));
          if (!SOURCE_HANDLERS[id]) {
            return Promise.resolve({ ok: false, id, code: ERROR_CODES.UNSUPPORTED_ACTION, reason: "UNKNOWN_SOURCE" });
          }
          const quality2 = String(info && info.quality || "128k").trim().toLowerCase() || "128k";
          const ok = !!(info && info.ok === true);
          if (ok) {
            recordSuccess(id, Number(info && info.latencyMs) || 0, quality2, { playback: true });
            return Promise.resolve({ ok: true, id, state: getBreaker(id).state, playDead: isPlayDead(id), resolveDead: isResolveDead(id) });
          }
          recordFailure(id, quality2, { playDead: true, playbackOnly: true, code: info && info.code || ERROR_CODES.NETWORK_ERROR });
          const clearedCache = clearCachedUrlsBySource(id);
          const clearedCrossCache = clearCrossFallbackCachedBySource(id);
          if (clearedCache || clearedCrossCache) logWarn(`[\u64AD\u653E\u53CD\u9988] ${id} \u64AD\u653E\u5931\u8D25\uFF0C\u6E05\u7406\u6210\u529F\u7F13\u5B58 ${clearedCache} \u6761\u3001\u8DE8\u5E73\u53F0\u7F13\u5B58 ${clearedCrossCache} \u6761`);
          return Promise.resolve({ ok: false, id, state: getBreaker(id).state, playDead: isPlayDead(id), clearedCache, clearedCrossCache, code: info && info.code || ERROR_CODES.NETWORK_ERROR });
        }
        if (action === "health") {
          return Promise.resolve(getHealthSnapshot());
        }
        if (action === "exportHealthState") {
          return Promise.resolve(exportHealthState());
        }
        if (action === "restoreHealthState") {
          return Promise.resolve(restoreHealthState(info));
        }
        if (action === "toggle") {
          try {
            return Promise.resolve(toggleSource(info == null ? void 0 : info.id, (info == null ? void 0 : info.enabled) !== false));
          } catch (e) {
            return Promise.reject(e);
          }
        }
        if (action === "probe") {
          if (probeState.running) {
            return Promise.resolve({ running: true });
          }
          return runHealthCheck(false).then(() => ({
            running: false,
            doneAt: Date.now(),
            round: globalThis.__probeRound || 0,
            active: Object.keys(userEnabled).filter(effectiveEnabled),
            sleeping: Object.keys(probeState.sleeping).filter((k) => probeState.sleeping[k])
          })).catch((err) => Promise.reject(err));
        }
        if (action === "config") {
          if (!info || Object.keys(info).length === 0) {
            return Promise.resolve(publicConfig(USER_CONFIG));
          }
          const updated = applyConfigUpdate(info, USER_CONFIG);
          logInfo(`[config] \u70ED\u66F4\u65B0\u914D\u7F6E\uFF1A${JSON.stringify(updated)}`);
          if (Object.keys(updated).length) recordHealthEvent({ event: "config_change", reason: "config", code: Object.keys(updated).join(",") });
          if (updated.breakerThreshold !== void 0) {
            for (const [, b] of breakerMap) {
              b.failureCount = 0;
              if (b.byQuality && typeof b.byQuality === "object") {
                for (const qb of Object.values(b.byQuality)) {
                  if (qb && qb.breaker) qb.breaker.failureCount = 0;
                }
              }
            }
            logInfo(`[config] \u7194\u65AD\u9608\u503C\u5DF2\u66F4\u65B0\uFF0C\u6240\u6709\u6E90\u5931\u8D25\u8BA1\u6570\u5DF2\u91CD\u7F6E`);
          }
          if (updated.cacheTtlMs !== void 0) {
            successCache.clear();
            logInfo(`[config] \u7F13\u5B58 TTL \u5DF2\u66F4\u65B0\uFF0C\u6210\u529F\u7F13\u5B58\u5DF2\u6E05\u7A7A`);
          }
          return Promise.resolve({ updated, current: publicConfig(USER_CONFIG) });
        }
        if (action === "trend") {
          return Promise.resolve({
            history: healthHistory,
            maxPoints: HEALTH_HISTORY_MAX
          });
        }
        if (action === "lyric") {
          return getLyricForPlatform(source, info == null ? void 0 : info.musicInfo).catch((err) => Promise.reject(normalizeErrCode(err, ERROR_CODES.NOT_FOUND)));
        }
        if (action === "pic") {
          return getPicForPlatform(source, info == null ? void 0 : info.musicInfo).catch((err) => Promise.reject(normalizeErrCode(err)));
        }
        if (action === "cancelMusicUrl") {
          const cancelId2 = clipText(info == null ? void 0 : info.cancelId, 80);
          if (!cancelId2) return Promise.resolve({ ok: false, canceled: false, reason: "missing_cancel_id" });
          const rec = musicUrlCancelMap.get(cancelId2);
          if (!rec) return Promise.resolve({ ok: true, canceled: false });
          musicUrlCancelMap.delete(cancelId2);
          const canceled = rec.token.cancel("user_cancel");
          return Promise.resolve({ ok: true, canceled });
        }
        if (action !== "musicUrl") {
          return Promise.reject(new Error(`${ERROR_CODES.PARAM_ERROR}: action not support`));
        }
        if (!(info == null ? void 0 : info.musicInfo)) {
          const paramErr = new Error(`${ERROR_CODES.PARAM_ERROR}: \u8BF7\u6C42\u53C2\u6570\u4E0D\u5B8C\u6574`);
          paramErr.code = ERROR_CODES.PARAM_ERROR;
          return Promise.reject(paramErr);
        }
        const quality = info.type || (QUALITY_FIRST ? "flac" : "128k");
        const traceId = clipText(info.traceId, 64) || `src_${Date.now().toString(36)}_${getHealthEventSeq() + 1}`;
        attachHealthTrace(info.musicInfo, traceId);
        recordHealthEvent({ event: "play_start", traceId, platform: source, quality });
        const rawWait = Number(info.waitForExactMs);
        const waitForExactMs = Number.isFinite(rawWait) && rawWait > 0 ? Math.min(Math.round(rawWait), 8e3) : 0;
        const strictOpts = waitForExactMs > 0 ? { strictQuality: true, waitForExactMs } : null;
        const baseKey = buildInflightKey(source, info.musicInfo, quality);
        const key = strictOpts ? `${baseKey}|strict` : baseKey;
        const cancelId = clipText(info.cancelId, 80);
        const callerToken = createCancelToken();
        if (inflightUrl.size > INFLIGHT_URL_MAX) {
          inflightUrl.clear();
          musicUrlInflightEntries.clear();
        }
        const prev = inflightUrl.get(key);
        if (prev) {
          logDebug(`[\u5E76\u53D1\u5408\u5E76] ${key} \u590D\u7528\u5728\u9014\u8BF7\u6C42`);
          const existingEntry = musicUrlInflightEntries.get(key);
          let wrapped;
          if (existingEntry && existingEntry.task === prev) {
            wrapped = bindMusicUrlCaller(existingEntry, callerToken, cancelId, key);
          } else {
            if (cancelId) rememberMusicUrlCancel(cancelId, callerToken, key);
            wrapped = raceWithCancel(prev, callerToken).then(
              (r) => {
                if (cancelId) {
                  const rec = musicUrlCancelMap.get(cancelId);
                  if (rec && rec.token === callerToken) musicUrlCancelMap.delete(cancelId);
                }
                return r;
              },
              (e) => {
                if (cancelId) {
                  const rec = musicUrlCancelMap.get(cancelId);
                  if (rec && rec.token === callerToken) musicUrlCancelMap.delete(cancelId);
                }
                throw e;
              }
            );
          }
          const mergedAt = Date.now();
          recordHealthEvent({ event: "merged_inflight", traceId, platform: source, quality, ok: true, reason: "inflight_merge" });
          return wrapped.then(
            (res) => {
              recordHealthEvent({ event: "merged_result", traceId, platform: source, quality, ok: true, reason: "inflight_merge", latencyMs: Date.now() - mergedAt });
              return res;
            },
            (err) => {
              recordHealthEvent({ event: "merged_result", traceId, platform: source, quality, ok: false, code: err && err.code || "UNKNOWN", reason: "inflight_merge", latencyMs: Date.now() - mergedAt });
              throw err;
            }
          );
        }
        const sharedToken = createCancelToken();
        const task = getUrlWithCrossPlatformFallback(source, info.musicInfo, quality, traceId, sharedToken, strictOpts).catch((err) => Promise.reject(normalizeErrCode(err)));
        const entry = { task, sharedToken, waiters: new Set(), settled: false };
        inflightUrl.set(key, task);
        musicUrlInflightEntries.set(key, entry);
        const done = () => {
          entry.settled = true;
          if (inflightUrl.get(key) === task) inflightUrl.delete(key);
          if (musicUrlInflightEntries.get(key) === entry) musicUrlInflightEntries.delete(key);
        };
        task.then(done, done);
        return bindMusicUrlCaller(entry, callerToken, cancelId, key);
      }
      module.exports = { handleRequest };
    }
  });


  var require_legacy = __commonJS({
    "src/legacy.js"(exports, module) {
      var { SOURCE_TOGGLES, userEnabled, autoOff, autoOffReason, autoOffAt, isUserEnabled, effectiveEnabled, runtimeToggles, manualOff, manualOffAt } = require_source_switch();
      var { breakerMap, playDeadStreak, playDeadQuality, playDeadDeadline, resolveDeadStreak, resolveDeadDeadline, qualitySkipProbeAt, qualityShortCircuitKey, getBreaker, forceQualityProbe } = require_breaker_state();
      var { CROSS_FALLBACK_CACHE_TTL_MS, crossFallbackCache, getCrossFallbackCached, setCrossFallbackCached, deleteCrossFallbackCached, clearCrossFallbackCachedBySource } = require_cross_cache();
      var { PROVIDER_LIFECYCLE } = require_provider_meta();
      var { bindDep } = require_binding();
      var { normalizeProbeSongPool, USER_CONFIG, cfg } = require_config();
      var { publicConfig, applyConfigUpdate } = require_config_admin();
      var { originalDurationSec, durationHints, verifyDelivery, qualityConfidenceOf, qualityFromDelivery, canonicalQualityDescriptor, buildMatchEvidence, probeAudioDelivery, probeByHeaders } = require_verify();
      var { nextHealthCheckDelay, QUALITY_FIRST, buildQualityChain } = require_chain_misc();
      var { SOURCE_HANDLERS, provider, wyOuterGetUrl, helloworldKwGetUrl, changqingGetUrl, qingliangTxGetUrl, providerQualitys, assertDeliverableUrl, isAudioPlayable, resolveColdStartTimeout, isHuibqFailMsg, trialMarkOf } = require_handlers();
      var { toggleSource, clearSourceLedger, clearCrossFallbackCache, clearResolveDead, clearPlayDeadTrials, probeState, clearResolveDeadTrials, playDeadTrialAt, resolveDeadTrialAt } = require_sources_admin();
      var { exportHealthState, HEALTH_QUALITIES, HEALTH_QUALITY_NUMBER_FIELDS, HEALTH_STATES, HEALTH_STATE_SOURCE_VERSION } = require_health_export();
      var { suyinKuwoSearch, setDurationHint, boundedMapSet, MEMORY_MAP_MAX } = require_search();
      var { fallbackRace, wrapExecute, raceFirst, throttleCheck, inflightCount, reqTimestamps, lastUsedAt, validateUrl, recordSuccess, noteQualityDowngrade, applyAdmission, SOURCE_MAX_CONCURRENCY, RATE_WINDOW_MS, RATE_WINDOW_MAX, recordRateLimit, recordFailure, recordBusinessFail, rememberFragmentSource, bumpPlayDead, bumpResolveDead, fragmentHandlerSongsMap } = require_dispatch();
      var { resolveCrossPlatformCandidate, crossSearchPlatform, pickCrossCandidate, scoreCrossCandidate, crossVariantCompatible, crossVariantWords } = require_cross_search();
      var { tryCrossPlatformFallback, CROSS_PLATFORM_ORDER, buildCrossTargetInfo, getUrlWithFallback, actualDeliveryPlatform, finalizeDelivery, resolveBudgetBounds, buildSourceChain, computeEligibility, noteQualityCeiling, fragmentUrlMap, admit, coldStartWarmAt, fragmentSourceMap, FRAGMENT_SOURCE_TTL_MS, isResolveDead, isPlayDead, BREAKER_COOLDOWN_MS, canExecute, isQualityHopeless, previewCooldownMap, deliveryQualityMap, admissionLedger, PLAY_DEAD_STREAK, qualityLedger } = require_chain();
      var { kuwoOfficialGetUrl, kuwoOfficialSearch } = require_kuwo_official();
      var { ERROR_CODES } = require_error_codes();
      var { createCancelToken, canceledError, throwIfCanceled, raceWithCancel } = require_cancel();
      var { ADMISSION_POLICY, normalizeErrCode, crossFallbackPolicy } = require_verdict();
      var { validateProviderContracts, probeEngineCapabilities, KNOWN_COVERAGE_GAPS } = require_provider_contract();
      var { INFLIGHT_URL_MAX, buildInflightKey, sourceConfig } = require_vendors();
      var { getLyricForPlatform, httpGet, getPicForPlatform } = require_lyric();
      var { startHealthCheck, probeSchedule, hasActiveWork, runHealthCheck, inflightUrl, buildProbeConfig, tierShouldProbe, probeSingleSource, applyProbeResult, getHealthSnapshot, healthHistory, HEALTH_HISTORY_MAX, computeHealthScore, computeQualityHealthScore } = require_health_check();
      var { restoreHealthState, checkHealthForbiddenKeys, isAcceptedSourceVersion } = require_health_persist();
      var { HEALTH_EVENT_FIELDS, assertEventFieldPolicy, clipText, recordHealthEvent, getHealthEventFieldAudit, getHealthEvents, attachHealthTrace, getHealthEventSeq } = require_events();
      var { LOG_DEBUG, logInfo, logDebug } = require_log();
      var { httpRequest, RETRY_TIMES, getMobileUserAgent, successCache, setCachedUrl, clearCachedUrlsBySource, getFailCachedEntry, setFailCached, buildCacheKey, failCache } = require_net();
      var { isFaultDomainOpen, getFaultDomainOpenUntil, recordFaultDomainFailure, recordFaultDomainSuccess, getFaultDomainSnapshot, resetFaultDomains } = require_fault_domain();
      var { mediaEnvelopeErrorCode, sniffAudioBytes, kindOf, toBytes } = require_media();
      var { titleMatch, normalizeKeyword, QUALITY_TO_X, QUALITY_PRIORITY, PLATFORM_QUALITIES, getQualityCeiling, getQualityCeilingBySource, qualityCeilingBySourceMap, classifyQualityFailureCode, qualityCeilingMap } = require_match();
      var { suyinKuwoGetUrl, skipReason, sortChainByHealth, getUrlWithCrossPlatformFallback } = require_chain_helpers();
      var { sourceConfig: SOURCE_CONFIG } = require_source_config();
      var { handleRequest } = require_action_router();
      var { EVENT_NAMES, request, on, send, utils: utils2, env, version } = globalThis.lx;
      bindDep("admit", admit);
      bindDep("computeEligibility", computeEligibility);
      var PROVIDER_CONTRACT = validateProviderContracts();
      var ENGINE_CAPABILITIES = probeEngineCapabilities();
      logInfo(`[\u5F15\u64CE\u80FD\u529B] ${JSON.stringify(ENGINE_CAPABILITIES)}`);
      on(EVENT_NAMES.request, handleRequest);
      send(EVENT_NAMES.inited, {
        status: true,
        openDevTools: false,

        mediaEnvelope: 2,
        sources: SOURCE_CONFIG
      });
      logInfo(`\u8C46\u5305\u5B9A\u5236\u805A\u5408\u97F3\u6E90 v10.20.0 \u5DF2\u52A0\u8F7D\uFF08${PROVIDER_CONTRACT.registered} \u767B\u8BB0 / ${PROVIDER_CONTRACT.active} \u4E0A\u94FE / ${PROVIDER_CONTRACT.probation} \u89C2\u5BDF\uFF0C\u9ED8\u8BA4\u5F00\u542F 16\uFF1BcxzjaWy/yunmgeKw \u53EF\u5728 App \u914D\u7F6E token \u540E\u624B\u52A8\u5F00\u542F\uFF0CqishuiFallback \u9ED8\u8BA4\u5173\u95ED\u53EF\u5728\u6E90\u7BA1\u7406\u624B\u52A8\u5F00\u542F\uFF09\uFF1BProvider Contract + \u751F\u547D\u5468\u671F\u6CBB\u7406 + \u771F\u53D6\u6D88\uFF1B\u5355\u6587\u4EF6\u6784\u5EFA\uFF09\uFF0C\u4E0A\u62A5 ${Object.keys(SOURCE_CONFIG).length} \u4E2A\u5E73\u53F0\u914D\u7F6E / ${PROVIDER_CONTRACT.registered} \u4E2A\u767B\u8BB0\u6E90\uFF08\u5386\u53F2\u7248\u672C\u89C1 docs/CHANGELOG.md\uFF09`);
      startHealthCheck();
      if (typeof module !== "undefined" && module.exports) {
        module.exports = {
          computeHealthScore,

          getMobileUserAgent,
          sortChainByHealth,
          buildSourceChain,
          getUrlWithFallback,
          getBreaker,
          recordSuccess,
          recordFailure,
          recordRateLimit,

          recordBusinessFail,

          ERROR_CODES,
          QUALITY_PRIORITY,

          tierShouldProbe,
          applyProbeResult,
          buildProbeConfig,

          SOURCE_HANDLERS,

          PROVIDER_CONTRACT,
          PROVIDER_LIFECYCLE,
          KNOWN_COVERAGE_GAPS,
          validateProviderContracts,
          probeState,
          probeSchedule,
          runtimeToggles,
          SOURCE_TOGGLES,


          getHealthSnapshot,

          exportHealthState,
          restoreHealthState
        };
        Object.defineProperty(module.exports, "__debug", {
          value: Object.freeze({
            isQualityHopeless,
            sortChainByHealth,
            computeQualityHealthScore,
            canExecute,
            qualitySkipProbeAt,

            noteQualityCeiling,
            getQualityCeiling,
            qualityCeilingMap,

            getQualityCeilingBySource,
            qualityCeilingBySourceMap,
            buildSourceChain,
            classifyQualityFailureCode,
            forceQualityProbe,
            createCancelToken,
            canceledError,
            raceWithCancel,
            httpRequest,
            raceFirst,
            resolveBudgetBounds,
            resolveColdStartTimeout,
            wrapExecute,
            throwIfCanceled,
            probeSingleSource,
            sniffAudioBytes,
            qualityFromDelivery,
            qualityConfidenceOf,
            canonicalQualityDescriptor,
            buildMatchEvidence,

            toBytes,
            kindOf,
            mediaEnvelopeErrorCode,

            admit,
            computeEligibility,
            previewCooldownMap,

            skipReason,
            clearSourceLedger,
            probeAudioDelivery,
            probeByHeaders,
            verifyDelivery,

            successCache,

            crossFallbackCache,
            crossPlatformOrder: CROSS_PLATFORM_ORDER,
            crossSearchPlatform,
            buildCrossTargetInfo,
            applyAdmission,

            getHealthSnapshot,

            trialMarkOf,

            handleRequest,
            finalizeDelivery,
            actualDeliveryPlatform,
            isFaultDomainOpen,
            getFaultDomainOpenUntil,
            recordFaultDomainFailure,
            recordFaultDomainSuccess,
            getFaultDomainSnapshot,
            resetFaultDomains,
            clearCachedUrlsBySource,
            clearCrossFallbackCachedBySource,
            HEALTH_EVENT_FIELDS,

            assertEventFieldPolicy,

            getHealthEventFieldAudit,

            qingliangTxGetUrl,

            ADMISSION_POLICY,
            admissionLedger,
            suyinKuwoSearch,



            runHealthCheck,
            nextHealthCheckDelay,

            hasActiveWork,

            inflightCount,

            get inflightUrl() {
              return inflightUrl;
            },
            recordHealthEvent,

            getHealthEvents,
            get healthHistory() {
              return healthHistory.slice();
            },
            normalizeProbeSongPool,
            get probeSongPool() {
              return USER_CONFIG.probeSongPool.slice();
            },
            suyinKuwoGetUrl,

            setCachedUrl,

            buildCacheKey,
            breakerMap,
            recordRateLimit,

            playDeadStreak,
            playDeadQuality,
            resolveDeadStreak,
            isPlayDead,
            isResolveDead,
            bumpResolveDead,
            bumpPlayDead,

            toggleSource,
            get playDeadDeadline() {
              return playDeadDeadline;
            },
            qualityShortCircuitKey,
            buildQualityChain,

            runtimeToggles,

            fallbackRace,

            cfg,

            setFailCached,

            getFailCachedEntry,

            get failCache() {
              return failCache;
            },


            noteQualityDowngrade,

            isAudioPlayable,

            tryCrossPlatformFallback,

            crossFallbackPolicy,

            durationHints,

            setDurationHint
          }),
          enumerable: false
        });
      }
    }
  });


  var require_entry = __commonJS({
    "src/80-entry.js"(exports, module) {
      var core = require_legacy();
      var specs = require_providers();
      module.exports = core;
      Object.defineProperty(module.exports, "PROVIDER_SPECS", {
        value: specs,
        enumerable: false,
        configurable: false,
        writable: false
      });
    }
  });
  return require_entry();
})();

if (typeof module !== "undefined" && module.exports) module.exports = __lxSourceBundle;
