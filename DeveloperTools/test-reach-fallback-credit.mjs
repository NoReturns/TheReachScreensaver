// Run from Screensaver. Exercise the real provider and tile queue without a WebView or network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rolldown } from '../../Universe/node_modules/rolldown/dist/index.mjs';
import * as three from '../../Universe/node_modules/three/build/three.module.js';

async function load(path) {
  const build = await rolldown({
    input: '../Universe/src/' + path + '.ts',
    external: ['three', './shaders'],
    transform: { define: { 'import.meta.env.BASE_URL': "'/'" } },
  });
  try {
    const module = { exports: {} };
    const { output } = await build.generate({ format: 'cjs' });
    new Function('module', 'exports', 'require', output[0].code)(module, module.exports,
      id => id === 'three' ? three : { Shaders: {} });
    return module.exports;
  } finally { await build.close(); }
}

globalThis.window = { innerWidth: 1440, devicePixelRatio: 1 };
const { reachImagery } = await load('reach/ReachVisualAssets');
const { TileGlobe } = await load('render/TileGlobe');
const { assets } = JSON.parse(readFileSync('VisualAssets/reach-assets.manifest.json', 'utf8'));
const body = { equatorialRadius: 1, polarRadius: 1, position: new three.Vector3(), rotation: new three.Quaternion() };
const camera = new three.PerspectiveCamera();
const pos = new three.Vector3(0, 0, 4);
const basic = { mode: 'basic', assets: [] };
const enhanced = { mode: 'enhanced', assets: assets.map(a => ({ ...a, url: 'mock/' + a.assetId })) };
const different = [];
for (const id of new Set(assets.map(a => a.destinationBodyId))) {
  const local = reachImagery(id, basic);
  const selection = reachImagery(id, enhanced);
  assert.equal(reachImagery(id, { mode: 'procedural', assets: [] }), undefined);
  if (local && local.credit !== selection.credit) different.push(id);
  const views = [];
  for (const mode of ['success', 'retry', 'failure', 'basic']) {
    if (mode === 'basic' && !local) continue;
    const calls = [];
    three.TextureLoader.prototype.load = (url, ok, progress, fail) => {
      calls.push(url);
      if (mode === 'failure' || (mode === 'retry' && calls.length === 1)) fail();
      else ok(new three.Texture());
    };
    const imagery = mode === 'basic' ? local : selection;
    const view = new TileGlobe(body, imagery, {}, {}, 1);
    view.update(pos, camera, 100, []);
    const retry = mode === 'retry' || mode === 'failure';
    assert.deepEqual(calls, [imagery.day.url(), ...(retry && local ? [local.day.url()] : [])]);
    const visible = mode !== 'failure' && !(mode === 'retry' && !local);
    assert.equal(view.active, visible);
    if (visible) assert.equal(view.credit, mode === 'success' ? selection.credit : local.credit);
    views.push(view);
  }
  // A fallback on one panel must not overwrite the other panel's attribution.
  assert.equal(views[0].credit, selection.credit);
  for (const view of views) view.dispose();
}
assert.deepEqual(different.sort(), ['dione','enceladus','europa','io','mars','mercury','moon','rhea','tethys']);
console.log('Passed imagery credit selection, fallback, failed roots and view isolation:', different);
