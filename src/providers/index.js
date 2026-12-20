// 20 个上链源 + 1 组观察源（2 个）
const active = [
  require('./suyinKuwo.js'),
  require('./wyOuter.js'),
  require('./kuwoOfficial.js'),
  require('./suyin163.js'),
  require('./xinghaiBackend.js'),
  require('./helloworldKw.js'),
  require('./changqingVip.js'),
  require('./huibq.js'),
  require('./juheTx.js'),
  require('./qingliangTx.js'),
  require('./luoyueTx.js'),
  require('./audius.js'),
  require('./ikun.js'),
  require('./nianxinMcp.js'),
  require('./miguOfficial.js'),
  require('./qishuiFallback.js'),
  require('./kuwoStream.js'),
  require('./cxzjaWy.js'),
  require('./bileizhenWy.js'),
  require('./nanorockyWy.js')
];
const probation = require('./55-probation.js');
module.exports = { active, probation, all: active.concat(Object.values(probation)) };
