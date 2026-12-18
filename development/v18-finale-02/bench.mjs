// Headless Edge bench for a finale build (R2 or R3): one 16:9 page, or the owner's three displays. Browser evidence, not native
// WebView2. Every run has its own server and disposable browser profile, and touches no owner state.
import { spawn } from 'node:child_process';
import { createReadStream, mkdirSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../../DeveloperTools/native/cdp.mjs';

export const root = resolve(import.meta.dirname, '../../artifacts/v18-integration');
export const R2 = resolve(root, 'planner-host-cmb-r2-accepted-261218/dist');
export const R3 = resolve(root, 'planner-host-cmb-r3-candidate-261218/dist');
export const EPOCH = 2461393.25; // 18 December 2026, 18:00 UT: a fixed date for repeatable frames
const desktop = { x: -3840, y: -720, width: 8320, height: 2160 };
export const PANORAMA = [
  { id: 'LEFT', dpr: 1.5, primary: false, bounds: { x: -3840, y: -720, width: 3840, height: 2160 } },
  { id: 'CENTRE', dpr: 1, primary: true, bounds: { x: 0, y: 0, width: 2560, height: 1440 } },
  { id: 'RIGHT', dpr: 1, primary: false, bounds: { x: 2560, y: 360, width: 1920, height: 1080 } }];
export const single = (width = 1920, height = 1080) => [{ id: 'SINGLE', dpr: 1, primary: true, bounds: { x: 0, y: 0, width, height } }];
export const contract = d => ({ schema: 1, sessionId: 'c'.repeat(32), isPrimaryDisplay: d.primary, monitorBounds: d.bounds,
  virtualDesktopBounds: desktop, viewportOffsetX: d.bounds.x - desktop.x, viewportOffsetY: d.bounds.y - desktop.y,
  viewportWidth: d.bounds.width, viewportHeight: d.bounds.height, totalPanoramaWidth: desktop.width,
  totalPanoramaHeight: desktop.height, devicePixelRatio: d.dpr });

export async function bench({ dist, profile, layout = single(), epoch = EPOCH, api = '__reachCosmic' }, run) {
  const errors = [], requests = new Set(), work = resolve(root, 'cosmic-journey');
  mkdirSync(work, { recursive: true });
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname, file = resolve(dist, '.' + decodeURIComponent(path));
    const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
    requests.add((info?.isFile() ? 200 : 404) + ' ' + path);
    if (!info?.isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(res);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const folder = await mkdtemp(resolve(work, 'profile-'));
  const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-first-run', '--no-proxy-server',
    '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--remote-debugging-port=0', '--user-data-dir=' + folder, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  let cdp;
  try {
    const endpoint = await poll(() => readFile(resolve(folder, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge');
    const [port, path] = endpoint.trim().split(/\r?\n/);
    cdp = await connect(`ws://127.0.0.1:${port}${path}`);
    const pages = [];
    for (const d of layout) {
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: true });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      await cdp.call('Runtime.enable', {}, sessionId); await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: d.bounds.width / d.dpr, height: d.bounds.height / d.dpr, deviceScaleFactor: d.dpr, mobile: false }, sessionId);
      await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: `window.__reachCosmicEpoch=${epoch};` + (layout.length === 1 ? ''
        : `window.__reachPanorama=${JSON.stringify(contract(d))};window.__reachCountdown={enabled:true,primaryDisplay:${d.primary},position:'auto'};document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('reach-panorama'))`) }, sessionId);
      pages.push({ ...d, sessionId, js: e => evaluate(cdp, e, sessionId),
        shot: async (format = 'png', quality) => Buffer.from((await cdp.call('Page.captureScreenshot', { format, quality, optimizeForSpeed: true }, sessionId)).data, 'base64') });
    }
    const name = sid => pages.find(p => p.sessionId === sid)?.id;
    cdp.on('Runtime.exceptionThrown', (p, sid) => errors.push([name(sid), p.exceptionDetails?.exception?.description?.slice(0, 600)]));
    cdp.on('Runtime.consoleAPICalled', (p, sid) => { if (['error', 'warning'].includes(p.type)) errors.push([name(sid), p.type, p.args.map(a => a.value ?? a.description).join(' ').slice(0, 600)]); });
    const url = `http://127.0.0.1:${server.address().port}/index.html?reach=1&reachAstronomicalPilot=1&reachTimingProfile=${profile}&reachTimingMode=screensaver${layout.length === 1 ? '' : '&panorama=1'}`;
    const began = performance.now();
    await Promise.all(pages.map(p => cdp.call('Page.navigate', { url }, p.sessionId)));
    await poll(async () => {
      if (errors.some(e => !/favicon/.test(String(e)) && e[1] !== 'warning' && e.length === 2)) throw new Error(JSON.stringify(errors));
      return (await Promise.all(pages.map(p => p.js(`!!window.${api}?.status().ready`).catch(() => false)))).every(Boolean); }, 'finale ready', 90000);
    const lead = pages.find(p => p.primary);
    /** Hold the clock at t and wait until every display has drawn that moment `settle` times. */
    const hold = async (t, settle = 2) => {
      await lead.js(`${api}.hold(${t})`);
      await Promise.all(pages.map(p => p.js(`new Promise((ok,no)=>{let n=0;const end=performance.now()+20000;const f=()=>{const s=${api}.status();if(Math.abs(s.clock-${t})<1e-6&&++n>${settle})ok(true);else if(performance.now()>end)no(Error('hold '+JSON.stringify(s)));else requestAnimationFrame(f)};requestAnimationFrame(f)})`)));
    };
    return await run({ pages, lead, hold, errors, requests, cdp, startupMs: Math.round(performance.now() - began) });
  } finally {
    if (cdp) { await Promise.race([cdp.call('Browser.close').catch(() => {}), delay(3000)]); cdp.close(); }
    if (edge.exitCode === null) await Promise.race([new Promise(done => edge.once('exit', done)), delay(4000)]);
    if (edge.exitCode === null) edge.kill();
    server.close();
    await rm(folder, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(() => {});
  }
}
