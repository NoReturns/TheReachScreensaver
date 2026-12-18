// Isolated Edge CDP: synthetic checkpoint migration through packaged web bundle (never owner data).
// Usage: node DeveloperTools/test-reach-v18-migration-native.mjs [bundleDir]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { connect, evaluate, poll } from './native/cdp.mjs';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const READINESS_MS = 120_000;
const LAUNCH_MS = 25_000;
const SHUTDOWN_MS = 15_000;
const defaultProduction = resolve(host, 'artifacts/v18-production-candidate/web');
const defaultIntegration = resolve(host, 'artifacts/v18-integration/web');
const bundleArg = process.argv[2];
const bundle = resolve(bundleArg || (existsSync(defaultProduction) ? defaultProduction : defaultIntegration));
const dist = resolve(bundle, 'dist');
const productionBundle = bundle.includes('v18-production-candidate');
const edge = process.env.REACH_TIMING_EDGE ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const key = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const getKey = 'localStorage.getItem(' + JSON.stringify(key) + ')';
const evidencePath = resolve(host, 'development/v18-stabilization-03/native-migration-receipt.json');
mkdirSync(resolve(evidencePath, '..'), { recursive: true });

const report = {
  taskId: 'REACH-V18-STABILIZATION-03',
  method: 'isolated_edge_cdp_localstorage',
  bundle,
  priorAttempts: [
    { taskId: 'REACH-V18-STABILIZATION-02R2', verdict: 'not_run', note: '360s readiness poll timed out; five hung Edge/Node processes killed by owner' },
    { taskId: 'REACH-V18-INTEGRATION-STAGE-02B', verdict: 'incomplete', note: 'recorded as pass in error before timeout correction' },
  ],
  bounds: { readinessMs: READINESS_MS, launchMs: LAUNCH_MS, shutdownMs: SHUTDOWN_MS },
  cases: [],
};
const record = (id, classification, detail = {}) => report.cases.push({ id, classification, ...detail });

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const { make, step, modules } = await directorFixture();
const { pilot, solar, kernel, timing } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const v18 = await loadV18([
  ['reach/ReachVoyageDirector.ts', '{ REACH_PRODUCTION_ROUTE }'],
  ['reach/ReachPilotRoute.ts', '* as pilot'],
], 3, { productionSuccessor: true, coma: true, saturn: true });
const productionRoute = { ...v18.REACH_PRODUCTION_ROUTE, id: 'local:v17-1' };
const productionStopIds = productionRoute.stops.map(s => s.id);
const expectedHalleyIndex = productionStopIds.indexOf('halley');
assert.ok(expectedHalleyIndex >= 0);
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const baselineIndex = baseline.indexOf('halley');

let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;
const selectDh = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const run = make(null, selectDh, timing.localProductionTiming());
run.director.startAstronomicalApproach('halley', 'outbound');
let halley = null;
for (let g = 0; g < 220; g++) {
  const s = run.director.capture();
  if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { halley = JSON.stringify(s); break; }
  step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
}
assert.ok(halley, 'synthetic halley dwell');
assert.equal(JSON.parse(halley).routeIndex, baselineIndex);

if (!existsSync(resolve(dist, 'index.html'))) {
  try {
    const builder = productionBundle
      ? 'v18-integration/build-production-candidate.mjs'
      : 'v18-integration/build-integration-candidate.mjs';
    const args = productionBundle ? ['web'] : ['web', '--coma'];
    execFileSync(process.execPath, [resolve(host, 'DeveloperTools', builder), ...args], { stdio: 'pipe' });
  } catch (e) {
    record('bundle_present', 'FAIL', { error: e instanceof Error ? e.message : String(e), dist });
    report.verdict = 'blocked';
    writeFileSync(evidencePath, JSON.stringify(report, null, 2));
    process.exit(2);
  }
}

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = resolve(dist, '.' + decodeURIComponent(path));
  if (!file.startsWith(dist + sep)) { res.writeHead(404).end(); return; }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(res);
});
await mkdir(resolve(host, 'development/v18-integration'), { recursive: true });
const out = await mkdtemp(resolve(host, 'development/v18-integration/native-run-'));
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = 'http://reach-v18-migrate.example:' + server.address().port;
const profile = await mkdtemp(resolve(out, 'edge-profile-'));

async function killBrowser(browser) {
  if (browser.exitCode !== null) return;
  try { process.platform === 'win32' ? execFileSync('taskkill', ['/PID', String(browser.pid), '/T', '/F'], { stdio: 'ignore' })
    : browser.kill('SIGKILL'); } catch { browser.kill('SIGKILL'); }
  await poll(() => browser.exitCode !== null, 'force shutdown', SHUTDOWN_MS).catch(() => {});
}

async function session(pass, seedScript) {
  const previousPort = await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
    '--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--remote-debugging-port=0', '--host-resolver-rules=MAP reach-v18-migrate.example 127.0.0.1',
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
    { windowsHide: true, stdio: 'ignore' });
  let cdp;
  try {
    const endpoint = await poll(async () => {
      const current = await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
      return current !== previousPort && current?.includes('/devtools/browser/') ? current : null;
    }, 'edge launch ' + pass, LAUNCH_MS);
    const [port, wsPath] = endpoint.trim().split(/\r?\n/);
    cdp = await connect('ws://127.0.0.1:' + port + wsPath);
    const failures = [];
    cdp.on('Runtime.exceptionThrown', (e) => {
      const parts = [e.exceptionDetails.text, e.exceptionDetails.exception?.description].filter(Boolean);
      failures.push(parts.join(': ') || 'Runtime.exceptionThrown');
    });
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    await cdp.call('Page.enable', {}, sessionId);
    await cdp.call('Runtime.enable', {}, sessionId);
    const panorama = 'window.__reachPanorama = ' + JSON.stringify({ schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: true,
      monitorBounds: { x: 0, y: 0, width: 800, height: 600 },
      virtualDesktopBounds: { x: 0, y: 0, width: 800, height: 600 },
      viewportOffsetX: 0, viewportOffsetY: 0, viewportWidth: 800, viewportHeight: 600,
      totalPanoramaWidth: 800, totalPanoramaHeight: 600, devicePixelRatio: 1 });
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: panorama }, sessionId);
    if (seedScript) await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: seedScript }, sessionId);
    const reachUrl = productionBundle
      ? origin + '/index.html?reach=1&reachReadiness=1&reachTimingProfile=screensaver-power&panorama=1'
      : origin + '/index.html?reach=1&reachReadiness=1&reachAstronomicalPilot=1'
        + '&reachTimingProfile=screensaver-power&reachRecipeChannel=candidate&panorama=1';
    await cdp.call('Page.navigate', { url: reachUrl }, sessionId);
    const readyExpr = 'Boolean(window.__reachTiming && window.__reachReadiness'
      + ' && document.getElementById("loader")?.classList.contains("done"))';
    let lastLoader = '';
    const status = await poll(async () => {
      const loadError = await evaluate(cdp, 'document.documentElement?.classList.contains("reach-load-error")', sessionId).catch(() => false);
      if (loadError) throw new Error('reach-load-error ' + failures.join('; '));
      const ready = await evaluate(cdp, readyExpr, sessionId).catch(() => false);
      const raw = await evaluate(cdp, getKey, sessionId).catch(() => null);
      lastLoader = await evaluate(cdp, 'document.getElementById("loader")?.className', sessionId).catch(() => '') || lastLoader;
      if (ready || raw) return { ready, raw, failures: [...failures], loaderClass: lastLoader };
      return null;
    }, 'reach ready ' + pass, READINESS_MS);
    if (failures.length && !status.raw) throw new Error(failures.join('; '));
    return status;
  } finally {
    try { await cdp?.call('Browser.close'); } catch { /* */ }
  if (typeof cdp?.close === 'function') cdp.close();
    await killBrowser(browser);
  }
}

server.close();
report.stopCount = { baseline: baseline.length, production: productionStopIds.length, halleyIndexProduction: expectedHalleyIndex };
let harnessRan = false;
try {
  harnessRan = true;
  const seed = 'try{localStorage.setItem(' + JSON.stringify(key) + ',' + JSON.stringify(halley) + ');}catch(e){}';
  const first = await session('migrate', seed);
  if (!first.ready && !first.raw) {
    record('native_readiness', 'TIMED_OUT', {
      loaderClass: first.loaderClass, failures: first.failures,
      diagnostic: 'Bounded readiness check failed; no repeat launch per STABILIZATION-03 policy',
    });
    report.verdict = 'incomplete';
  } else {
    assert.ok(first.raw, 'checkpoint missing after migrate load');
    const c1 = JSON.parse(first.raw);
    assert.equal(c1.destinationId, 'halley');
    record('native_load_migrate_halley', c1.routeIndex === expectedHalleyIndex ? 'PASS' : 'FAIL',
      { routeIndex: c1.routeIndex, expected: expectedHalleyIndex, baselineIndex });
    const second = await session('restart');
    const c2 = JSON.parse(second.raw);
    record('native_restart_persists_migrated', c2.destinationId === 'halley' && c2.routeIndex === c1.routeIndex ? 'PASS' : 'FAIL',
      { routeIndex: c2.routeIndex });
    report.verdict = report.cases.every(c => c.classification === 'PASS') ? 'pass' : 'partial';
  }
} catch (error) {
  const msg = error instanceof Error ? error.message : String(error);
  const timedOut = /Timed out:\s*reach ready/i.test(msg);
  record(timedOut ? 'native_readiness' : 'native_persistence_harness', timedOut ? 'TIMED_OUT' : harnessRan ? 'INCOMPLETE' : 'BLOCKED',
    { error: msg, diagnostic: timedOut ? 'Bounded 120s readiness; no repeat launch' : undefined });
  report.verdict = 'incomplete';
}
writeFileSync(evidencePath, JSON.stringify(report, null, 2));
console.log('Wrote', evidencePath);
console.log(JSON.stringify(report, null, 2));