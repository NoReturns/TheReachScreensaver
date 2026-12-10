// Stage 02 simulated multi-display evidence: one Edge process and one profile per build, one
// primary page and N follower pages in separate headless windows (the host likewise shares one
// WebView2 environment across displays). Records per-page readiness, frame cadence and the
// private memory of every Edge process before, during and after the pages run.
// This is SIMULATED multi-page evidence on one GPU; it is not physical three-monitor evidence.
// Usage: node panorama-perf.mjs <scenario> [--builds baseline,candidate] [--followers 2] [--tag t]
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';
import { SCENARIOS } from './scenarios.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage02');
const edge = process.env.STAGE02_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(import.meta.dirname, 'probe.js'), 'utf8');
const defaults = JSON.parse(readFileSync(resolve(root, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.ktx2': 'image/ktx2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.bin': 'application/octet-stream' };

const args = process.argv.slice(2);
const option = (key, fallback) => { const i = args.indexOf('--' + key); return i >= 0 ? args[i + 1] : fallback; };
const name = args[0];
const scenario = SCENARIOS[name];
if (!scenario) throw new Error('Scenarios: ' + Object.keys(SCENARIOS).join(', '));
const builds = option('builds', 'baseline,candidate').split(',');
const followers = Number(option('followers', '2'));
const tag = option('tag', '');
const W = 1280, H = 720;
const output = resolve(artifacts, 'panorama', name + (tag ? '-' + tag : ''));
await mkdir(output, { recursive: true });

function timingConfig() {
  if (!scenario.legs) return null;
  const config = structuredClone(defaults);
  config.revision = 'r04s02-fixture-' + name;
  for (const ruleSet of Object.values(config.ruleSets)) {
    ruleSet.directedLegOverrides ??= {};
    for (const [leg, value] of Object.entries(scenario.legs))
      ruleSet.directedLegOverrides[leg] = { kind: value.kind ?? 'ordinary', travelSeconds: value.seconds,
        reason: 'Stage 02 bounded preparation fixture (development only).' };
  }
  return JSON.stringify(config);
}
const config = timingConfig();

async function serve(build) {
  const dist = resolve(artifacts, `app-${build}/dist`);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/__reach_timing/config.json') {
      if (!config) { response.writeHead(204, { 'Cache-Control': 'no-store' }).end(); return; }
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(config);
      return;
    }
    const file = resolve(dist, '.' + decodeURIComponent(path));
    if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  return { server, origin: 'http://reach-astronomy.example:' + server.address().port };
}

/** Private bytes and working set of every Edge process launched with this profile (read-only query). */
function edgeMemory(profile) {
  const needle = profile.replace(/'/g, "''");
  const script = `$p = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*${needle}*' };`
    + ` $p | ForEach-Object { $q = Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue; if ($q) {`
    + ` $t = if ($_.CommandLine -match '--type=([a-z-]+)') { $matches[1] } else { 'browser' };`
    + ` $s = if ($_.CommandLine -match '--utility-sub-type=([\\w.]+)') { $matches[1] } else { '' };`
    + ` '{0}|{1}|{2}|{3}|{4}' -f $_.ProcessId, $t, $s, $q.PrivateMemorySize64, $q.WorkingSet64 } }`;
  const text = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { encoding: 'utf8' });
  const rows = text.trim().split(/\r?\n/).filter(Boolean).map(line => {
    const [pid, type, sub, priv, ws] = line.split('|');
    return { pid: Number(pid), type, sub, privateMB: Number(priv) / 1048576, workingSetMB: Number(ws) / 1048576 };
  });
  const by = {};
  for (const row of rows) {
    const key = row.type === 'utility' ? 'utility:' + row.sub : row.type;
    by[key] ??= { count: 0, privateMB: 0, workingSetMB: 0 };
    by[key].count++; by[key].privateMB += row.privateMB; by[key].workingSetMB += row.workingSetMB;
  }
  for (const v of Object.values(by)) { v.privateMB = +v.privateMB.toFixed(1); v.workingSetMB = +v.workingSetMB.toFixed(1); }
  return { total: +rows.reduce((a, r) => a + r.privateMB, 0).toFixed(1), by, rows };
}

async function run(build) {
  const { server, origin } = await serve(build);
  const profile = await mkdtemp(resolve(artifacts, 'edge-pano-profile-'));
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-extensions',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist',
    '--remote-debugging-port=0', '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1',
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  const memory = [];
  const sample = async (label, page) => memory.push({ label, at: page ? await evaluate(cdp, 'performance.now()', page.sessionId) : null, ...edgeMemory(profile) });
  let cdp;
  try {
    const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
    const [port, wsPath] = endpoint.trim().split(/\r?\n/);
    cdp = await connect('ws://127.0.0.1:' + port + wsPath);
    await delay(1500);
    await sample('browser-idle');
    const total = followers + 1;
    const primaryIndex = Math.floor(total / 2);
    const base = { schema: 1, sessionId: 'cafe'.repeat(8),
      virtualDesktopBounds: { x: 0, y: 0, width: W * total, height: H },
      viewportOffsetY: 0, viewportWidth: W, viewportHeight: H,
      totalPanoramaWidth: W * total, totalPanoramaHeight: H, devicePixelRatio: 1 };
    const query = `reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=${scenario.profile ?? 'screensaver-power'}`
      + `&reachAstronomicalToken=${scenario.token}` + (scenario.arrival ? '&reachTimingArrival=1' : '') + '&panorama=1';
    const url = `${origin}/index.html?${query}`;
    const pages = [];
    const errors = [];
    cdp.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails?.exception?.description ?? 'exception'));
    const open = async index => {
      const primary = index === primaryIndex;
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: true, width: W, height: H });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
      await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__reachPanorama = ' + JSON.stringify({
        ...base, isPrimaryDisplay: primary, monitorBounds: { x: W * index, y: 0, width: W, height: H }, viewportOffsetX: W * index }) }, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }, sessionId);
      await cdp.call('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
      await cdp.call('Page.navigate', { url }, sessionId);
      const page = { index, primary, targetId, sessionId };
      await poll(async () => {
        const failed = await evaluate(cdp, 'document.documentElement?.classList.contains("reach-load-error")', sessionId).catch(() => false);
        if (failed) throw new Error('Reach load error ' + errors.join('\n'));
        return evaluate(cdp, primary ? 'Boolean(window.__reachTiming)' : 'Boolean(window.__reachPanoramaStatus && __reachPanoramaStatus().sequence > 0)', sessionId).catch(() => false);
      }, `${name}/${build} page ${index}`, 120000);
      page.loadedAt = await evaluate(cdp, 'performance.now()', sessionId);
      pages.push(page);
      return page;
    };
    // The primary loads first, as the host orders displays primary-first.
    const order = [primaryIndex, ...Array.from({ length: total }, (_, i) => i).filter(i => i !== primaryIndex)];
    for (const index of order) {
      const page = await open(index);
      await delay(1500);
      await sample(`loaded-${pages.length}-page${pages.length > 1 ? 's' : ''}`, page);
    }
    const primary = pages.find(page => page.primary);
    const marks = { ready: await evaluate(cdp, 'performance.now()', primary.sessionId) };
    for (const step of scenario.steps) {
      if (Array.isArray(step) && step[0] === 'wait') { await delay(step[1] * 1000); continue; }
      if (Array.isArray(step) && step[0] === 'mark') { marks[step[1]] = await evaluate(cdp, 'performance.now()', primary.sessionId); await sample('mark-' + step[1], primary); continue; }
      if (Array.isArray(step) && step[0] === 'until') {
        await poll(() => evaluate(cdp, step[1], primary.sessionId).catch(() => false), step[1], step[2] * 1000).catch(() => false);
        continue;
      }
      if (step === 'seek') await evaluate(cdp, '__reachTiming.seekNext().phase', primary.sessionId);
    }
    await sample('scenario-end', primary);
    const results = [];
    for (const page of pages) {
      const data = await evaluate(cdp, 'window.__s2probe', page.sessionId);
      const readiness = await evaluate(cdp, 'window.__reachReadiness ? window.__reachReadiness.snapshot() : null', page.sessionId).catch(() => null);
      const status = await evaluate(cdp, 'window.__reachPanoramaStatus ? __reachPanoramaStatus() : null', page.sessionId).catch(() => null);
      const clock = await evaluate(cdp, 'performance.timeOrigin', page.sessionId);
      // probe.js stores frames flat as [start, duration, draws, ...]; skip the first second of frames.
      const starts = data.frames.filter((_, i) => i % 3 === 0);
      const intervals = starts.slice(1).map((t, i) => t - starts[i]).filter((v, i) => v > 0 && starts[i] > starts[0] + 1000).sort((a, b) => a - b);
      const pct = p => intervals.length ? +intervals[Math.min(intervals.length - 1, Math.floor(p * intervals.length))].toFixed(1) : null;
      results.push({ index: page.index, primary: page.primary, timeOrigin: clock, loadedAt: page.loadedAt,
        frames: starts.length, mean: intervals.length ? +(intervals.reduce((x, y) => x + y, 0) / intervals.length).toFixed(2) : null,
        over50: intervals.filter(v => v > 50).length, links: data.links, p50: pct(0.5), p95: pct(0.95), p99: pct(0.99), max: intervals.at(-1),
        slow: data.slow.filter(s => s.ms >= 20).slice(0, 30), readiness,
        status: status && { phase: status.phase, destinationId: status.destinationId, sequence: status.sequence } });
    }
    for (const page of pages.filter(p => !p.primary)) await cdp.call('Target.closeTarget', { targetId: page.targetId });
    await delay(3000);
    await sample('followers-closed');
    await cdp.call('Target.closeTarget', { targetId: primary.targetId });
    await delay(3000);
    await sample('all-closed');
    const record = { scenario: name, build, followers, size: [W, H], simulated: true, marks, memory, pages: results, errors };
    await writeFile(resolve(output, `${build}.json`), JSON.stringify(record));
    console.log(`${name} ${build}: ` + results.map(r => `${r.primary ? 'P' : 'F'}${r.index} frames ${r.frames} p99 ${r.p99} max ${r.max?.toFixed(1)}`).join(' | '));
    console.log('  memory MB: ' + memory.map(m => `${m.label} ${m.total} (renderer ${m.by.renderer?.privateMB ?? 0} x${m.by.renderer?.count ?? 0}, gpu ${m.by['gpu-process']?.privateMB ?? 0})`).join('; '));
  } finally {
    if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
    await delay(500);
    if (browser.exitCode === null) browser.kill();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
}

for (const build of builds) await run(build);
