// Stage 02 section 9: per-page census of large ArrayBuffers (one primary and N follower panorama
// pages in one disposable Edge profile). Uses CDP Runtime.queryObjects on ArrayBuffer.prototype;
// reports every live buffer of at least 1 MiB, so duplicate ephemeris copies are counted directly.
// Usage: node buffer-census.mjs [build=candidate] [followers=1]
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage02');
const edge = process.env.STAGE02_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const build = process.argv[2] ?? 'candidate';
const followers = Number(process.argv[3] ?? '1');
const dist = resolve(artifacts, `app-${build}/dist`);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json' };
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/__reach_timing/config.json') { response.writeHead(204).end(); return; }
  const file = resolve(dist, '.' + decodeURIComponent(path));
  const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://reach-astronomy.example:' + server.address().port;
const profile = await mkdtemp(resolve(artifacts, 'edge-census-profile-'));
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
  '--disable-background-networking', '--disable-component-update', '--use-angle=d3d11', '--enable-gpu',
  '--remote-debugging-port=0', '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1',
  '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let cdp;
const result = { build, followers, pages: [] };
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  const total = followers + 1;
  for (let index = 0; index < total; index++) {
    const primary = index === 0;
    const view = { schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: primary,
      monitorBounds: { x: 1280 * index, y: 0, width: 1280, height: 720 }, virtualDesktopBounds: { x: 0, y: 0, width: 1280 * total, height: 720 },
      viewportOffsetX: 1280 * index, viewportOffsetY: 0, viewportWidth: 1280, viewportHeight: 720,
      totalPanoramaWidth: 1280 * total, totalPanoramaHeight: 720, devicePixelRatio: 1 };
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    await cdp.call('Runtime.enable', {}, sessionId);
    await cdp.call('Page.enable', {}, sessionId);
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__reachPanorama = ' + JSON.stringify(view) }, sessionId);
    await cdp.call('Page.navigate', { url: `${origin}/index.html?reach=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power&reachAstronomicalToken=70&panorama=1` }, sessionId);
    await poll(() => evaluate(cdp, primary ? 'Boolean(window.__reachTiming)' : 'Boolean(window.__reachPanoramaStatus && __reachPanoramaStatus().sequence > 0)', sessionId).catch(() => false), 'page ' + index, 120000);
    await delay(4000);
    await cdp.call('HeapProfiler.enable', {}, sessionId);
    await cdp.call('HeapProfiler.collectGarbage', {}, sessionId);
    const { result: proto } = await cdp.call('Runtime.evaluate', { expression: 'ArrayBuffer.prototype' }, sessionId);
    const { objects } = await cdp.call('Runtime.queryObjects', { prototypeObjectId: proto.objectId }, sessionId);
    const { result: sizes } = await cdp.call('Runtime.callFunctionOn', { objectId: objects.objectId, returnByValue: true,
      functionDeclaration: 'function () { return this.map(b => b.byteLength).filter(n => n >= 1048576).sort((a, b) => b - a); }' }, sessionId);
    const { result: dvProto } = await cdp.call('Runtime.evaluate', { expression: 'DataView.prototype' }, sessionId);
    const { objects: views } = await cdp.call('Runtime.queryObjects', { prototypeObjectId: dvProto.objectId }, sessionId);
    const { result: viewSizes } = await cdp.call('Runtime.callFunctionOn', { objectId: views.objectId, returnByValue: true,
      functionDeclaration: 'function () { return { count: this.length, large: this.map(v => v.buffer.byteLength).filter(n => n >= 1048576) }; }' }, sessionId);
    const { result: all } = await cdp.call('Runtime.callFunctionOn', { objectId: objects.objectId, returnByValue: true,
      functionDeclaration: 'function () { return { count: this.length, max: Math.max(0, ...this.map(b => b.byteLength)) }; }' }, sessionId);
    const kernelRequested = await evaluate(cdp, "performance.getEntriesByType('resource').filter(e => /positions\\.bin/.test(e.name)).map(e => ({ size: e.decodedBodySize, ms: Math.round(e.duration) }))", sessionId);
    const heap = await cdp.call('Runtime.getHeapUsage', {}, sessionId);
    // Heap snapshot: native backing stores appear as nodes with large self sizes.
    const chunks = [];
    const off = cdp.on('HeapProfiler.addHeapSnapshotChunk', p => chunks.push(p.chunk));
    await cdp.call('HeapProfiler.takeHeapSnapshot', { reportProgress: false, captureNumericValue: false }, sessionId);
    off();
    const snap = JSON.parse(chunks.join(''));
    const meta = snap.snapshot.meta; const F = meta.node_fields.length;
    const iType = meta.node_fields.indexOf('type'), iName = meta.node_fields.indexOf('name'), iSize = meta.node_fields.indexOf('self_size');
    const types = meta.node_types[0];
    const big = [];
    let totalSelf = 0;
    for (let i = 0; i < snap.nodes.length; i += F) {
      const size = snap.nodes[i + iSize]; totalSelf += size;
      if (size >= 1048576) big.push({ type: types[snap.nodes[i + iType]], name: snap.strings[snap.nodes[i + iName]].slice(0, 60), bytes: size });
    }
    big.sort((x, y) => y.bytes - x.bytes);
    const page = { index, primary, largeBuffers: sizes.value, largeMB: +(sizes.value.reduce((a, b) => a + b, 0) / 1048576).toFixed(1),
      kernelCopies: sizes.value.filter(n => n === 83733696).length, jsHeapUsedMB: +(heap.usedSize / 1048576).toFixed(1),
      arrayBuffers: all.value, dataViews: viewSizes.value, kernelFetch: kernelRequested,
      snapshotLarge: big, snapshotTotalMB: +(totalSelf / 1048576).toFixed(1), snapshotKernelCopies: big.filter(n => n.bytes === 83733696).length };
    result.pages.push(page);
    console.log(JSON.stringify(page));
  }
  await writeFile(resolve(artifacts, `panorama/buffer-census-${build}.json`), JSON.stringify(result, null, 1));
} finally {
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
