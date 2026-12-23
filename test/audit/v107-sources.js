#!/usr/bin/env node
/**
 * v10.7.0 回归（V107-1~V107-4）：
 * - nianxinMcp 扩展 kw：platforms 含 kw、kw 链位 7、maxQualityByPlatform.kw=flac（kw 取 ID 仍支持 rid）
 * - kw 走 legacy music.nxinxz.com/kw.php：128k/320k/flac → standard/exhigh/lossless，拒绝 flac24bit
 * - kw 取 ID 顺序 rid → songmid → id → songId，缺 ID 明确 PARAM_ERROR
 * - kw 链位置 changqingVip 之后、kuwoStream 之前；flac24bit 链不含 nianxinMcp；wy/tx/kg 行为不回退
 */
const assert = require('assert');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
globalThis.lx = {
  EVENT_NAMES: { inited: 'inited', request: 'request', updateAlert: 'updateAlert' },
  version: '1.2.0', env: 'mobile',
  utils: { buffer: { from: (d, e) => Buffer.from(d, e), bufToString: (b, e) => b.toString(e) } },
  request: (u, o, cb) => setImmediate(() => cb(null, { statusCode: 500, headers: {}, body: '{}' })),
  on: () => {}, send: () => {},
};
const mod = require(path.join(ROOT, 'lx-source.js'));
const H = mod.SOURCE_HANDLERS;
const { all: PROVIDER_SPECS_ALL } = require(path.join(ROOT, 'src', 'providers', 'index.js'));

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

(async () => {
  await recAsync('V107-1', 'nianxinMcp：kw 平台规格、链位 7 与 maxQualityByPlatform', async () => {
    const spec = PROVIDER_SPECS_ALL.find(x => x.id === 'nianxinMcp');
    assert.ok(spec, '缺少 nianxinMcp 规格');
    assert.deepStrictEqual(spec.platforms, ['wy', 'tx', 'kg', 'kw']);
    assert.strictEqual(spec.chain.kw, 7);
    assert.strictEqual(spec.maxQuality, 'flac24bit');
    assert.deepStrictEqual(spec.qualitys, ['128k', '320k', 'flac', 'flac24bit']);
    assert.deepStrictEqual(spec.maxQualityByPlatform, { kw: 'flac' });
    assert.ok(spec.anchors.includes('id') && !spec.anchors.includes('rid'), 'anchors 保持跨平台公共键（rid 仅 kw 读取，不声明为跨平台锚点）');
    assert.strictEqual(spec.handler, 'nianxinMcpGetUrl');
    assert.ok(spec.endpoints.includes('https://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3'));
    assert.ok(H.nianxinMcp && typeof H.nianxinMcp.fn === 'function');
  });

  await recAsync('V107-2', 'nianxinMcp kw：三档 URL 映射与 flac24bit/缺 ID 守卫', async () => {
    const cases = [
      ['128k', 'standard'],
      ['320k', 'exhigh'],
      ['flac', 'lossless'],
    ];
    for (const [q, level] of cases) {
      const u = await H.nianxinMcp.fn('kw', 'fallback-id', q, { rid: '228908', songmid: '999' });
      assert.strictEqual(u, `https://music.nxinxz.com/kw.php?id=228908&level=${level}&type=mp3`, `${q} 映射错误`);
    }
    await assert.rejects(
      () => H.nianxinMcp.fn('kw', '228908', 'flac24bit', { rid: '228908' }),
      (e) => /PARAM_ERROR/.test(String(e.message)) && /仅支持128k\/320k\/flac/.test(String(e.message)),
      'kw flac24bit 必须拒绝'
    );
    await assert.rejects(
      () => H.nianxinMcp.fn('kw', '', '128k', { name: '晴天' }),
      /PARAM_ERROR.*缺少歌曲ID/,
      '缺 ID 必须拒绝'
    );
    await assert.rejects(
      () => H.nianxinMcp.fn('mg', '228908', '128k', { rid: '228908' }),
      /PARAM_ERROR/,
      '非支持平台必须拒绝'
    );
  });

  await recAsync('V107-3', 'nianxinMcp kw：ID 回退顺序 rid → songmid → id → songId，并编码特殊字符', async () => {
    const mk = async (songId, info) => H.nianxinMcp.fn('kw', songId, '128k', info);
    assert.ok((await mk('sid', { rid: '1', songmid: '2', id: '3' })).includes('id=1&'));
    assert.ok((await mk('sid', { songmid: '2', id: '3' })).includes('id=2&'));
    assert.ok((await mk('sid', { id: '3' })).includes('id=3&'));
    assert.ok((await mk('sid', {})).includes('id=sid&'));
    assert.ok((await mk('', { rid: 'a b/c' })).includes('id=a%20b%2Fc&'), 'ID 应 URL 编码');
  });

  await recAsync('V107-4', 'kw 链位与 flac24bit 排除；wy/tx/kg 旧通道不回退', async () => {
    const kwFlac = mod.buildSourceChain('kw', 'flac').map(x => x.id);
    const kw320 = mod.buildSourceChain('kw', '320k').map(x => x.id);
    const kw128 = mod.buildSourceChain('kw', '128k').map(x => x.id);
    const kw24 = mod.buildSourceChain('kw', 'flac24bit').map(x => x.id);
    for (const ids of [kwFlac, kw320, kw128]) {
      const idx = ids.indexOf('nianxinMcp');
      assert.ok(idx >= 0, 'kw 链应含 nianxinMcp');
      assert.ok(ids.indexOf('changqingVip') < idx, 'nianxinMcp 应在 changqingVip 之后');
      assert.ok(idx < ids.indexOf('kuwoStream'), 'nianxinMcp 应在 kuwoStream 之前');
    }
    assert.ok(!kw24.includes('nianxinMcp'), 'kw flac24bit 链不应含 nianxinMcp');

    assert.strictEqual(
      await H.nianxinMcp.fn('wy', 'sid', '320k', { songmid: 'wy-1' }),
      'https://mcp.nianxinxz.com/share/ceshi/wy.php?id=wy-1&level=exhigh&type=mp3'
    );
    assert.strictEqual(
      await H.nianxinMcp.fn('tx', 'sid', 'flac24bit', { songmid: 'tx-1' }),
      'https://mcp.nianxinxz.com/share/ceshi/tx.php?id=tx-1&level=lossless&type=mp3'
    );
    assert.strictEqual(
      await H.nianxinMcp.fn('kg', 'sid', 'flac', { hash: 'HASH-1' }),
      'https://mcp.nianxinxz.com/share/ceshi/kg.php?id=HASH-1&level=lossless&type=mp3'
    );
  });

  if (fails.length) {
    console.log(`\n❌ v10.7 sources: ${pass} passed, ${fails.length} failed: ${fails.join(', ')}`);
  } else {
    console.log(`\n✅ v10.7 sources: ${pass} passed`);
  }
  if (require.main === module) process.exit(fails.length ? 1 : 0);
})();