// Validates the packaged CMB scale journey (planner-host) on the owner's three-display layout.
//   node validate-cmb-journey.mjs play  [--journey 20] [--observe 5] [--cycles 1] [--shots 0] [--scale 1]
//   node validate-cmb-journey.mjs stills --at 0,15,25,60 (seconds of a 60 s journey) [--single]
//   node validate-cmb-journey.mjs window [--journey 20] [--observe 5]   one 1280x720 native WebView2 window
//   node validate-cmb-journey.mjs native [--journey 60] [--observe 20]   one fullscreen session, owner authorization needed
// play and stills use headless Edge: browser evidence, not native WebView2. Output: artifacts/v18-integration/cmb-journey/<name>.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createReadStream, mkdirSync, writeFileSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { connect, evaluate, poll, screenshot } from '../native/cdp.mjs';
import { nativeRun } from '../native/native-harness.mjs';

const { values: o, positionals: [mode] } = parseArgs({ allowPositionals: true, options: {
  journey: { type: 'string', default: '20' }, observe: { type: 'string', default: '5' }, cycles: { type: 'string', default: '1' },
  shots: { type: 'string', default: '0' }, scale: { type: 'string' }, at: { type: 'string', default: '0' }, name: { type: 'string' },
  single: { type: 'boolean', default: false }, whole: { type: 'boolean', default: false }, gpu: { type: 'boolean', default: false }, dist: { type: 'string' } } });
if (!['play', 'stills', 'window', 'native'].includes(mode)) throw new Error('Choose play, stills, window or native');
const root = resolve(import.meta.dirname, '../../artifacts/v18-integration');
const dist = resolve(o.dist ?? resolve(root, 'planner-host/dist'));
const J = Number(o.journey), O = Number(o.observe), CYCLE = J + O + 2;
const out = resolve(root, 'cmb-journey', o.name ?? `${mode}-${J}-${O}`);
mkdirSync(out, { recursive: true });

// Owner layout from the native host log.
const desktop = { x: -3840, y: -720, width: 8320, height: 2160 };
const LAYOUT = o.whole ? [{ id: 'WHOLE', dpr: 1, primary: true, bounds: { ...desktop, } }] : o.single
  ? [{ id: 'SINGLE', dpr: 1, primary: true, bounds: { x: 0, y: 0, width: 1920, height: 1080 } }] : [
    { id: 'LEFT', dpr: 1.5, primary: false, bounds: { x: -3840, y: -720, width: 3840, height: 2160 } },
    { id: 'CENTRE', dpr: 1, primary: true, bounds: { x: 0, y: 0, width: 2560, height: 1440 } },
    { id: 'RIGHT', dpr: 1, primary: false, bounds: { x: 2560, y: 360, width: 1920, height: 1080 } }];
const contract = d => ({ schema: 1, sessionId: 'c'.repeat(32), isPrimaryDisplay: d.primary, monitorBounds: d.bounds,
  virtualDesktopBounds: desktop, viewportOffsetX: d.bounds.x - desktop.x, viewportOffsetY: d.bounds.y - desktop.y,
  viewportWidth: d.bounds.width, viewportHeight: d.bounds.height, totalPanoramaWidth: desktop.width,
  totalPanoramaHeight: desktop.height, devicePixelRatio: d.dpr });

/** The native host's ValidatePanoramaStatus, applied to the page's own report. */
function checkSlice(s, c) {
  const v = s.viewOffset, shift = s.compositionShiftX;
  assert.ok(Number.isFinite(shift) && Math.abs(shift) <= c.virtualDesktopBounds.width / 2 && v.enabled);
  assert.deepEqual([v.fullWidth, v.fullHeight, v.width, v.height, v.offsetY],
    [c.totalPanoramaWidth, c.totalPanoramaHeight, c.viewportWidth, c.viewportHeight, c.viewportOffsetY]);
  assert.ok(Math.abs(v.offsetX - (c.viewportOffsetX - shift)) <= .001);
  assert.equal(s.primary, c.isPrimaryDisplay); assert.equal(s.countdown, c.isPrimaryDisplay);
}
const stats = list => { const s = list.toSorted((a, b) => a - b), q = p => +(s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? 0).toFixed(1);
  return { n: s.length, p50: q(.5), p95: q(.95), p99: q(.99), max: q(1), over50: s.filter(x => x > 50).length, over100: s.filter(x => x > 100).length }; };

const record = { mode, J, O, evidence: mode === 'window' ? 'native WebView2 window' : mode === 'native' ? 'native WebView2 fullscreen' : 'headless Edge', errors: [], samples: [], pacing: {} };
const save = () => writeFileSync(resolve(out, 'record.json'), JSON.stringify(record, null, 1));
const STATUS = 'JSON.parse(JSON.stringify({...__reachCmbJourney.status(),opacity:document.getElementById("scene").style.opacity,hud:document.getElementById("reach-countdown")?.textContent,sub:document.getElementById("reach-odometer")?.textContent,intervals:__reachCmbJourney.intervals()}))';

/** Follow real-time playback. pages: [{id, js, shot}]. Samples every display together, once a second. */
async function follow(pages, cycles, shots) {
  const phases = Object.fromEntries(pages.map(p => [p.id, {}]));
  let taken = new Set();
  for (;;) {
    const all = await Promise.all(pages.map(p => p.js(STATUS)));
    const lead = all[pages.findIndex(p => p.primary)], n = lead.shown?.n ?? 0;
    const phase = lead.t >= J ? 'observe' : ['solar-stars', 'milky-way', 'galaxies-web', 'lookback', 'microwave'][n < 400 ? 0 : n < 650 ? 1 : n < 1100 ? 2 : n < 1530 ? 3 : 4];
    all.forEach((s, i) => (phases[pages[i].id][phase] ??= []).push(...s.intervals));
    record.samples.push({ t: lead.t, cycle: lead.cycle, phase, displays: Object.fromEntries(all.map((s, i) => [pages[i].id,
      { t: s.t, sequence: s.sequence, frames: s.frames, n: s.shown?.n, D: s.shown?.D, eye: s.shown?.eye, opacity: s.opacity, lost: s.lost, memory: s.memory, storage: s.storage, hud: s.hud, sub: s.sub }])) });
    const slot = shots && Math.floor(lead.t / CYCLE * shots);
    if (shots && lead.cycle === 0 && !taken.has(slot)) { taken.add(slot);
      await Promise.all(pages.map(p => p.shot(`play-${String(slot).padStart(2, '0')}-${p.id}`))); }
    if (lead.cycle >= cycles && lead.t > 3) break;
    await delay(1000);
  }
  for (const p of pages) record.pacing[p.id] = Object.fromEntries(Object.entries(phases[p.id]).map(([k, v]) => [k, stats(v)]));
  const lag = record.samples.flatMap(s => { const v = Object.values(s.displays); return [Math.max(...v.map(d => d.t)) - Math.min(...v.map(d => d.t))]; });
  record.sync = { samples: lag.length, maxClockSpreadMs: +(1000 * Math.max(...lag.filter(x => x < 5))).toFixed(0) };
  // Every display must draw new frames between every pair of samples.
  record.frozen = pages.flatMap(p => record.samples.slice(1).filter((s, i) => s.displays[p.id].frames <= record.samples[i].displays[p.id].frames).map(s => [p.id, s.t]));
  save();
  for (const [id, v] of Object.entries(record.pacing)) console.log(id, Object.entries(v).map(([k, s]) => `${k} p50 ${s.p50} p95 ${s.p95} max ${s.max} >50:${s.over50}/${s.n}`).join(' | '));
  console.log('sync', JSON.stringify(record.sync), 'frozen', JSON.stringify(record.frozen), 'memory', JSON.stringify(record.samples.at(-1).displays), 'errors', JSON.stringify(record.errors));
}

async function headless(run) {
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  const requests = [];
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname, file = resolve(dist, '.' + decodeURIComponent(path));
    const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
    requests.push((info?.isFile() ? 200 : 404) + ' ' + path);
    if (!info?.isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(res);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const profile = await mkdtemp(resolve(out, 'profile-'));
  const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-first-run', '--no-proxy-server',
    '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  let cdp;
  try {
    const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge');
    const [port, path] = endpoint.trim().split(/\r?\n/);
    cdp = await connect(`ws://127.0.0.1:${port}${path}`);
    const pages = [];
    for (const d of LAYOUT) {
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: true });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      const css = [d.bounds.width / d.dpr, d.bounds.height / d.dpr];
      await cdp.call('Runtime.enable', {}, sessionId); await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: css[0], height: css[1], deviceScaleFactor: d.dpr, mobile: false }, sessionId);
      if (!o.single) await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: `window.__reachPanorama=${JSON.stringify(contract(d))};window.__reachCountdown={enabled:true,primaryDisplay:${d.primary},position:'auto'};document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('reach-panorama'))` }, sessionId);
      pages.push({ ...d, sessionId, js: e => evaluate(cdp, e, sessionId), shot: async name => {
        const r = await cdp.call('Page.captureScreenshot', { format: 'png' }, sessionId); writeFileSync(resolve(out, name + '.png'), Buffer.from(r.data, 'base64')); } });
    }
    const name = sid => pages.find(p => p.sessionId === sid)?.id;
    cdp.on('Runtime.exceptionThrown', (p, sid) => record.errors.push([name(sid), p.exceptionDetails?.exception?.description?.slice(0, 500)]));
    cdp.on('Runtime.consoleAPICalled', (p, sid) => { if (['error', 'warning'].includes(p.type)) record.errors.push([name(sid), p.type, p.args.map(a => a.value ?? a.description).join(' ').slice(0, 500)]); });
    const url = `http://127.0.0.1:${server.address().port}/index.html?reach=1&reachAstronomicalPilot=1&reachTimingProfile=cmb-journey-${J}-${O}&reachTimingMode=screensaver${o.single ? '' : '&panorama=1'}${o.scale ? '&reachCmbScale=' + o.scale : ''}`;
    const began = performance.now();
    await Promise.all(pages.map(p => cdp.call('Page.navigate', { url }, p.sessionId)));
    await poll(async () => { const s = await Promise.all(pages.map(p => p.js('window.__reachCmbJourney?.status().started??false').catch(() => false)));
      if (await pages[0].js('document.documentElement.classList.contains("reach-load-error")').catch(() => false)) throw new Error('load error ' + JSON.stringify(record.errors)); return s.every(Boolean); }, 'journey start', 60000);
    record.startupMs = Math.round(performance.now() - began);
    record.setup = await Promise.all(pages.map(p => p.js('(()=>{const s=__reachCmbJourney.status().setup;return {gpu:s.gpu,readyMs:s.readyMs,points:s.points}})()')));
    if (!o.single) { record.slices = await Promise.all(pages.map(p => p.js('__reachPanoramaStatus()'))); record.slices.forEach((s, i) => checkSlice(s, contract(pages[i]))); console.log('slices pass the native host rules'); }
    console.log('started', record.startupMs, 'ms', JSON.stringify(record.setup.map(s => Math.round(s.readyMs))));
    await run(pages, cdp);
    record.missing = requests.filter(r => r.startsWith('404')); record.requests = [...new Set(requests)];
    console.log('requests', record.requests.join(', '));
    save();
  } finally {
    save();
    if (cdp) { await Promise.race([cdp.call('Browser.close').catch(() => {}), delay(3000)]); cdp.close(); }
    if (edge.exitCode === null) await Promise.race([new Promise(done => edge.once('exit', done)), delay(4000)]);
    if (edge.exitCode === null) edge.kill();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(() => {});
  }
}

if (mode === 'play') await headless(pages => follow(pages, Number(o.cycles), Number(o.shots)));
if (mode === 'stills') await headless(async pages => {
  const lead = pages.find(p => p.primary);
  if (o.whole) await lead.js('__reachCmbJourney.compose(960,Math.atan(360/(1080/Math.tan(25*Math.PI/180))))');
  for (const at of o.at.split(',').map(Number)) {
    await lead.js(`__reachCmbJourney.hold(${at})`);
    await poll(async () => (await Promise.all(pages.map(p => p.js('__reachCmbJourney.status().shown?.n')))).every(n => Math.abs(n - Math.min(1800, 1800 * at / J)) < 1e-6), 'held frame');
    await delay(300);
    if (o.gpu) { // each display alone, the others paused
      await Promise.all(pages.map(p => p.js('__reachCmbJourney.pause(true)')));
      const row = {};
      for (const p of pages) { const v = (await p.js('__reachCmbJourney.gpu(8)')).filter(x => x !== null).sort((a, b) => a - b); row[p.id] = +v[v.length >> 1].toFixed(1); }
      (record.gpuMs ??= {})[at] = row; console.log('gpu ms at', at, JSON.stringify(row), 'sum', Object.values(row).reduce((a, b) => a + b).toFixed(1));
      await Promise.all(pages.map(p => p.js('__reachCmbJourney.pause(false)')));
    }
    for (const p of pages) await p.shot(`t${String(at).padStart(4, '0')}-${p.id}`);
  }
  console.log(out, 'errors', JSON.stringify(record.errors));
});
if (mode === 'window') {
  await nativeRun(resolve(root, 'planner-host'), async ({ clients: [c] }) => {
    c.on('Runtime.consoleAPICalled', p => { if (['error', 'warning'].includes(p.type)) record.errors.push(['WINDOW', p.type, p.args.map(a => a.value ?? a.description).join(' ').slice(0, 500)]); });
    await poll(() => evaluate(c, 'window.__reachCmbJourney?.status().started ?? false'), 'journey start', 60000);
    record.page = await evaluate(c, '({href:location.href,canvas:[document.getElementById("scene").width,document.getElementById("scene").height],gpu:__reachCmbJourney.status().setup.gpu,agent:navigator.userAgent})');
    console.log(JSON.stringify(record.page));
    await follow([{ id: 'WINDOW', primary: true, js: e => evaluate(c, e), shot: name => screenshot(c, resolve(out, name + '.jpg')) }], Number(o.cycles), Number(o.shots));
  }, { workRoot: out, displays: ['window'], args: ['--reach-dev-astronomy', '/w'], staged: true, windowed: true, profileFolder: 'WebView2TimingPilot',
    origin: 'https://reach-astronomy.example/', port: 9254, environment: { REACH_DEV_TIMING_PROFILE: `cmb-journey-${J}-${O}` } });
  save();
}
if (mode === 'native') {
  const packagePath = resolve(root, 'planner-host');
  await nativeRun(packagePath, async ({ clients, rows }) => {
    const ids = { '3840x2160': 'LEFT', '2560x1440': 'CENTRE', '1920x1080': 'RIGHT' };
    rows.forEach(r => checkSlice(r, r.contract));
    record.slices = rows;
    clients.forEach((c, i) => c.on('Runtime.consoleAPICalled', p => { if (['error', 'warning'].includes(p.type)) record.errors.push([rows[i].canvas.join('x'), p.type, p.args.map(a => a.value ?? a.description).join(' ').slice(0, 500)]); }));
    await follow(clients.map((c, i) => ({ id: ids[rows[i].canvas.join('x')], primary: rows[i].primary, js: e => evaluate(c, e),
      shot: name => screenshot(c, resolve(out, name + '.jpg')) })), Number(o.cycles), Number(o.shots));
  }, { workRoot: out, displays: LAYOUT.map(d => `${d.bounds.width}x${d.bounds.height}`), args: ['--reach-dev-astronomy', '/s'], staged: true,
    profileFolder: 'WebView2TimingPilot', origin: 'https://reach-astronomy.example/', port: 9254, environment: { REACH_DEV_TIMING_PROFILE: `cmb-journey-${J}-${O}` } });
  save();
}
