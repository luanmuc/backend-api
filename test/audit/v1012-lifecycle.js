#!/usr/bin/env node
/**
 * v10.12.0 生命周期复核与探针样例修正回归（V1012-1~V1012-5）：
 * - 2026-12-25 CI 生命周期草案的 9 个候选源不得因误报被 demote/sleep
 * - kugouOfficial / wyOuter 探针与巡检样例改用免费整曲样例
 * - nianxinMcp 探针改 wy 128k；platforms/chain 收口为 wy/kw
 * - source-audit 按源使用样例覆盖，不再拿 VIP/付费曲误杀
 */
const assert = require('assert');
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..', '..');
globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0', env: 'mobile',
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: (u, o, cb) => setImmediate(() => cb(null, { statusCode: 500, headers: {}, body: '{}' })),
  on: () => {}, send: () => {},
};
const mod = require(path.join(ROOT, 'lx-source.js'));
const { all: PROVIDER_SPECS_ALL } = require(path.join(ROOT, 'src', 'providers', 'index.js'));
const { SONGS, SOURCE_SONGS, songOfSource, idOfSource } = require(path.join(ROOT, 'scripts', 'lib', 'probe-songs.js'));

let pass = 0; const fails = [];
async function recAsync(id, name, fn) {
  try {
    await fn();
    pass++;
    console.log(`✅ [${id}] ${name}`);
  } catch (e) {
    fails.push(id);
    console.log(`❌ [${id}] ${name}\n   ${e.stack || e.message}`);
  }
}
const specOf = (id) => PROVIDER_SPECS_ALL.find(x => x.id === id);

(async () => {
  await recAsync('V1012-1', '9 个候选源保持 active/defaultEnabled=true（不执行 CI 误报草案）', async () => {
    const candidates = ['helloworldKw', 'miguOfficial', 'wyOuter', 'kugouOfficial', 'nanorockyWy', 'nianxinMcp', 'qingliangTx', 'luoyueTx', 'audius'];
    for (const id of candidates) {
      const spec = specOf(id);
      assert.ok(spec, `缺少 ${id}`);
      assert.strictEqual(spec.lifecycle, 'active', `${id} 应为 active`);
      assert.strictEqual(spec.defaultEnabled, true, `${id} 应保持默认开启`);
      assert.ok(mod.runtimeToggles[id] === true || spec.auth !== 'none', `${id} 运行时默认开启`);
    }
    const all = specOf('nianxinMcp');
    assert.deepStrictEqual(all.platforms, ['wy', 'kw']);
    assert.deepStrictEqual(all.chain, { wy: 2, kw: 7 });
    assert.deepStrictEqual(specOf('kugouOfficial').chain, { kg: 2 });
    assert.deepStrictEqual(specOf('wyOuter').chain, { wy: 4 });
  });

  await recAsync('V1012-2', 'kugouOfficial 探针不再使用付费《晴天》', async () => {
    const probes = specOf('kugouOfficial').probe.probes;
    assert.strictEqual(probes.length, 3);
    for (const p of probes) {
      assert.strictEqual(p.handlerSong.name, '千与千寻 (钢琴纯音乐)');
      assert.strictEqual(p.handlerSong.singer, 'jaycd');
      assert.strictEqual(p.handlerSong.duration, 182000);
      assert.ok(!String(p.handlerSong.name).includes('晴天'));
    }
    assert.strictEqual(songOfSource('kugouOfficial', 'kg').name, '千与千寻 (钢琴纯音乐)');
    assert.strictEqual(idOfSource('kugouOfficial', 'kg'), 'F0315C676F1FA4837AF90A2957081CF0');
    assert.strictEqual(SONGS.kg.name, '海阔天空', '通用样例不应被源级覆盖污染');
  });

  await recAsync('V1012-3', 'wyOuter 探针与巡检改用免费整曲 id=28875146', async () => {
    const p = specOf('wyOuter').probe;
    assert.strictEqual(p.handlerPlatform, 'wy');
    assert.strictEqual(p.quality, '128k');
    assert.strictEqual(String(p.handlerSong.id), '28875146');
    assert.strictEqual(p.handlerSong.duration, 369400);
    assert.strictEqual(songOfSource('wyOuter', 'wy').id, 28875146);
    assert.strictEqual(idOfSource('wyOuter', 'wy'), '28875146');
    assert.strictEqual(songOfSource('nianxinMcp', 'wy').id, 347230, '其他 wy 源仍用通用样例');
    assert.strictEqual(SONGS.wy.id, 347230, '通用 wy 样例不应被源级覆盖污染');
  });

  await recAsync('V1012-4', 'nianxinMcp 探针改 wy 128k，kw 仍保留强校验', async () => {
    const p = specOf('nianxinMcp').probe;
    assert.strictEqual(p.handlerPlatform, 'wy');
    assert.strictEqual(p.quality, '128k');
    assert.strictEqual(String(p.handlerSong.songmid), '347230');
    assert.strictEqual(p.handlerSong.duration, 326000);
    assert.ok(specOf('nianxinMcp').endpoints.includes('https://mcp.nianxinxz.com/share/ceshi/'));
    assert.ok(specOf('nianxinMcp').endpoints.includes('https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3'));
    assert.ok(fs.existsSync(path.join(ROOT, 'scripts', 'lib', 'probe-songs.js')));
  });

  await recAsync('V1012-5', 'source-audit 全部巡检分支均走源级样例覆盖', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'scripts', 'source-audit.js'), 'utf8');
    assert.ok(src.includes("const { songOfSource, idOfSource } = require('./lib/probe-songs.js')"));
    assert.ok(!/const song = songOf\(plat\)/.test(src), '仍存在未走源级覆盖的 songOf(plat) 调用');
    assert.ok((src.match(/songOfSource\(h\.id, plat\)/g) || []).length >= 3);
    assert.ok((src.match(/idOfSource\(h\.id, plat\)/g) || []).length >= 3);
  });

  if (fails.length) {
    console.log(`\n❌ v10.12 lifecycle: ${pass} passed, ${fails.length} failed: ${fails.join(', ')}`);
  } else {
    console.log(`\n✅ v10.12 lifecycle: ${pass} passed`);
  }
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();
