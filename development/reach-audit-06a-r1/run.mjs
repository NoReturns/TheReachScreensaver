import { readFileSync as read, writeFileSync as write, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';

const here = fileURLToPath(new URL('.', import.meta.url));
const universe = join(here, '../../../Universe');
const source = f => read(join(universe, 'src', f), 'utf8');
const shaders = Object.fromEntries(Object.entries({
  galaxyCloudVert: 'galaxycloud.vert', pointsFrag: 'points.frag',
}).map(([k, f]) => [k, source('render/shaders/' + f)]));

const files = new Map();
for (const name of ['three.module.js', 'three.core.js'])
  files.set('/' + name, read(join(universe, 'node_modules/three/build', name)));
for (const name of ['galaxy/GalaxyModel', 'render/GalaxyCloud', 'core/constants', 'gen/SystemGenerator']) {
  let s = source(name + '.ts');
  if (name === 'gen/SystemGenerator') s = s.slice(s.indexOf('export class Rng'), s.indexOf('export function hashSeed'));
  files.set('/' + name + '.js', stripTypeScriptTypes(s, { mode: 'transform' }));
}
files.set('/render/ProcStarPoints.js', 'export const PROCEDURAL_TINT=[0.35,1,0.55]');
files.set('/render/shaders.js', 'export const Shaders=' + JSON.stringify({
  galaxyCloudVert: shaders.galaxyCloudVert, pointsFrag: shaders.pointsFrag,
}));
files.set('/gen/SystemGenerator.js', stripTypeScriptTypes(
  source('gen/SystemGenerator.ts').slice(source('gen/SystemGenerator.ts').indexOf('export class Rng'),
    source('gen/SystemGenerator.ts').indexOf('export function hashSeed')), { mode: 'transform' }));
files.set('/galaxy/GalaxyModel.js', stripTypeScriptTypes(source('galaxy/GalaxyModel.ts'), { mode: 'transform' }));
files.set('/render/GalaxyCloud.js', stripTypeScriptTypes(source('render/GalaxyCloud.ts'), { mode: 'transform' }));
files.set('/fixture.js', read(join(here, 'fixture.js')));
files.set('/', '<!doctype html><title>06A rim</title><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/fixture.js"></script>');

const server = createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (!files.has(url)) { res.writeHead(404).end(); return; }
  res.setHeader('Content-Type', url === '/' ? 'text/html' : 'text/javascript');
  res.end(files.get(url));
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const profile = mkdtempSync(join(tmpdir(), 'audit06a-rim-'));
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new', '--remote-debugging-pipe', '--no-first-run',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--user-data-dir=' + profile, 'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
let id = 0, buf = '', sessionId;
const pending = new Map();
const call = (method, params = {}) => new Promise((resolve, reject) => {
  pending.set(++id, { resolve, reject });
  edge.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
});
edge.stdio[4].setEncoding('utf8').on('data', s => {
  buf += s;
  for (let i; (i = buf.indexOf('\0')) >= 0;) {
    const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
    if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
  }
});
const js = async e => {
  const r = await call('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = join(here, 'media');
mkdirSync(out, { recursive: true });
const targetId = (await call('Target.getTargets')).targetInfos.find(t => t.type === 'page').targetId;
sessionId = (await call('Target.attachToTarget', { targetId, flatten: true })).sessionId;
await call('Runtime.enable');
await call('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/' });
for (let i = 0; i < 80; i++) { if (await js('!!window.fixture')) break; await wait(100); }
const poses = ['face', 'oblique', 'departure'];
for (const variant of ['baseline', 'corrected']) {
  const info = await js(`fixture.start('${variant}')`);
  write(join(out, variant + '-prepare.json'), JSON.stringify(info));
  for (const p of poses) {
    const cap = await js(`fixture.capture('${p}')`);
    write(join(out, `${variant}-${p}.jpg`), Buffer.from(cap.image.split(',')[1], 'base64'));
    write(join(out, `${variant}-${p}-lum.json`), JSON.stringify({ maxRgbSum: cap.maxRgbSum }));
  }
  await js('fixture.dispose()');
  await call('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/' });
  await wait(200);
  for (let i = 0; i < 50; i++) { if (await js('!!window.fixture')) break; await wait(50); }
}
await call('Browser.close');
server.close();
console.log('Wrote captures to', out);
console.warn('Note: headless WebGL JPEGs may be empty on this host; use board.mjs + convert-board.ps1 for visual evidence.');