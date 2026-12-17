// Headless replay of an owner -V18Integration destination jump across the owner's three-display layout.
// Serves the packaged planner-host dist, opens one target per display with the exact native panorama
// contract (including the 150% left display), navigates the planner URL, and samples rendered frames
// and runtime status. Browser evidence only: this is not native WebView2 playback.
//
//   node replay-panorama.mjs --to 174 [--from 0] [--cruise 10] [--seconds 60] [--every 3] [--name bootes]
//        [--dist <dir>] [--scale 0.25] [--layout owner|single] [--extra key=value&...] [--hold 1]
//        [--timing <config.json>]  serve a timing configuration at /__reach_timing/config.json (observation overrides;
//        pair with --extra reachTimingProfile=...; only D-H bundles accept a profile, integration bundles reject it)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const repo = resolve(import.meta.dirname, '../..');
const artifacts = resolve(repo, 'artifacts/v18-integration');
const dist = resolve(opt('dist', resolve(artifacts, 'planner-host/dist')));
const to = Number(opt('to', '1'));
const from = Number(opt('from', '0'));
const cruise = Number(opt('cruise', '10'));
const seconds = Number(opt('seconds', '60'));
const every = Number(opt('every', '3'));
const scale = Number(opt('scale', '0.25'));
const name = opt('name', `jump-${to}`);
const out = resolve(opt('out', resolve(artifacts, 'recovery', name)));
const edge = process.env.REACH_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.ktx2': 'application/octet-stream', '.glb': 'model/gltf-binary' };

// Owner layout, copied from the native host log (virtual desktop 8320x2160 at (-3840,-720)).
const session = 'c'.repeat(32);
const desktop = { x: -3840, y: -720, width: 8320, height: 2160 };
const OWNER = [
  { id: 'DISPLAY2', css: [2560, 1440], dpr: 1.5, bounds: { x: -3840, y: -720, width: 3840, height: 2160 }, primary: false },
  { id: 'DISPLAY1', css: [2560, 1440], dpr: 1, bounds: { x: 0, y: 0, width: 2560, height: 1440 }, primary: true },
  { id: 'DISPLAY3', css: [1920, 1080], dpr: 1, bounds: { x: 2560, y: 360, width: 1920, height: 1080 }, primary: false },
];
const layout = opt('layout', 'owner') === 'single'
  ? [{ id: 'SINGLE', css: [1920, 1080], dpr: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, primary: true }]
  : OWNER;
const totalW = layout.length > 1 ? desktop.width : layout[0].bounds.width;
const totalH = layout.length > 1 ? desktop.height : layout[0].bounds.height;
const originX = layout.length > 1 ? desktop.x : 0, originY = layout.length > 1 ? desktop.y : 0;
const contract = d => ({ schema: 1, sessionId: session, isPrimaryDisplay: d.primary, monitorBounds: d.bounds,
  virtualDesktopBounds: layout.length > 1 ? desktop : d.bounds,
  viewportOffsetX: d.bounds.x - originX, viewportOffsetY: d.bounds.y - originY,
  viewportWidth: d.bounds.width, viewportHeight: d.bounds.height,
  totalPanoramaWidth: totalW, totalPanoramaHeight: totalH, devicePixelRatio: d.dpr });

const STATUS = `(() => {
  const s = window.__reachPanoramaStatus?.() ?? null;
  const i = window.__reachIntegrationStatus?.() ?? null;
  const hud = [...document.querySelectorAll('#reach-countdown, #reach-odometer')].map(e => e.textContent).join(' | ');
  return { t: performance.now(), sequence: s?.sequence, drawingBuffer: s?.drawingBuffer, canvas: s?.canvas,
    viewport: s?.viewport, integration: i, hud, loadError: document.documentElement.classList.contains('reach-load-error') };
})()`;

const probe = opt('probe', '') ? await readFile(resolve(opt('probe', '')), 'utf8') : null;
const timing = opt('timing', '') ? await readFile(resolve(opt('timing', '')), 'utf8') : null;
await mkdir(out, { recursive: true });
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (timing !== null && path === '/__reach_timing/config.json') {
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(timing);
    return;
  }
  const file = resolve(dist, '.' + decodeURIComponent(path));
  const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://reach.example:' + server.address().port;
const url = `${origin}/index.html?reach=1&reachPreview=destination-jump&reachTestStart=departure&reachStagedJump=17`
  + `&reachTestFrom=${from}&reachTestTo=${to}&reachTestCruise=${cruise}` + (layout.length > 1 ? '&panorama=1' : '') + (opt('extra', '') ? '&' + opt('extra', '') : '');
const profile = await mkdtemp(resolve(artifacts, 'replay-profile-'));
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach.example 127.0.0.1', '--unsafely-treat-insecure-origin-as-secure=' + origin,
  '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
const record = { taskId: 'REACH-V18-STAGE-03C-RECOVERY-REPLAY', evidence: 'headless Edge (browser simulation, not native WebView2)',
  url: url.replace(origin, 'https://reach.example'), dist, layout: layout.map(d => ({ ...d, contract: contract(d) })),
  samples: [], errors: [], console: [] };
let cdp;
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 45000);
  const [port, path] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + path);
  const pages = [];
  for (const d of layout) {
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    pages.push({ d, sessionId, js: e => evaluate(cdp, e, sessionId) });
  }
  const bySession = new Map(pages.map(p => [p.sessionId, p.d.id]));
  const seen = new Map();
  cdp.on('Runtime.exceptionThrown', (p, sid) => {
    const text = p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text ?? 'exception';
    const key = (bySession.get(sid) ?? '?') + ' ' + text.split('\n')[0];
    seen.set(key, (seen.get(key) ?? 0) + 1);
    if (seen.get(key) === 1) record.errors.push({ display: bySession.get(sid) ?? '?', text: text.slice(0, 600) });
  });
  cdp.on('Runtime.consoleAPICalled', (p, sid) => {
    if (!['error', 'warning'].includes(p.type)) return;
    const text = p.args.map(a => a.value ?? a.description).join(' ').slice(0, 400);
    if (record.console.length < 60) record.console.push({ display: bySession.get(sid) ?? '?', type: p.type, text });
  });
  for (const p of pages) {
    await cdp.call('Runtime.enable', {}, p.sessionId);
    await cdp.call('Page.enable', {}, p.sessionId);
    await cdp.call('Emulation.setDeviceMetricsOverride', { width: p.d.css[0], height: p.d.css[1],
      deviceScaleFactor: p.d.dpr, mobile: false }, p.sessionId);
    await cdp.call('Page.addScriptToEvaluateOnNewDocument',
      { source: 'window.__reachPanorama = ' + JSON.stringify(contract(p.d)) }, p.sessionId);
  }
  // Followers first, as the native host shows them, then the primary.
  for (const p of [...pages].sort((a, b) => a.d.primary - b.d.primary)) await cdp.call('Page.navigate', { url }, p.sessionId);
  await poll(async () => {
    for (const p of pages)
      if (await p.js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false))
        throw new Error('reach-load-error on ' + p.d.id);
    const ready = await Promise.all(pages.map(p => p.js('Boolean(document.getElementById("loader")?.classList.contains("done"))').catch(() => false)));
    return ready.every(Boolean);
  }, 'startup', 180000);
  const start = performance.now();
  for (let k = 0; ; k++) {
    const due = start + k * every * 1000;
    if (due - start > seconds * 1000) break;
    await delay(Math.max(0, due - performance.now()));
    const sample = { k, elapsed: +((performance.now() - start) / 1000).toFixed(2), displays: {} };
    for (const p of pages) {
      const status = await p.js(STATUS).catch(e => ({ error: e.message }));
      if (probe) status.probe = await p.js(probe).catch(e => ({ error: e.message }));
      const shot = await cdp.call('Page.captureScreenshot', { format: 'jpeg', quality: 82,
        clip: { x: 0, y: 0, width: p.d.css[0], height: p.d.css[1], scale } }, p.sessionId).catch(() => null);
      const file = `${String(k).padStart(3, '0')}-${p.d.id}.jpg`;
      if (shot) await writeFile(resolve(out, file), Buffer.from(shot.data, 'base64'));
      sample.displays[p.d.id] = { file: shot ? file : null, ...status };
    }
    record.samples.push(sample);
    const primary = sample.displays[layout.find(d => d.primary).id];
    console.log(name, sample.elapsed, primary?.hud?.replace(/\s+/g, ' ').slice(0, 90) ?? '',
      JSON.stringify(primary?.integration ?? {}).slice(0, 220));
  }
  record.exceptionCounts = Object.fromEntries(seen);
} catch (e) {
  record.failure = e.message;
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await writeFile(resolve(out, 'record.json'), JSON.stringify(record, null, 1));
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(() => {});
}
console.log(out);
