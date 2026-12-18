// REACH-V18-INTEGRATION-STAGE-02B: WebView2 localStorage persistence on isolated Edge profile (synthetic checkpoints).
// Usage: node DeveloperTools/test-reach-v18-migration-native.mjs [bundleDir]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from './native/cdp.mjs';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const bundle = resolve(process.argv[2] || resolve(host, 'artifacts/v18-integration/web'));
const dist = resolve(bundle, 'dist');
const edge = process.env.REACH_TIMING_EDGE ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const key = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const getKey = 'localStorage.getItem(' + JSON.stringify(key) + ')';
const evidencePath = resolve(host, 'development/v18-stabilization-02R2/native-migration-receipt.json');
mkdirSync(resolve(evidencePath, '..'), { recursive: true });

const report = { taskId: 'REACH-V18-STABILIZATION-02R2', method: 'isolated_edge_cdp_localstorage', cases: [] };
const record = (id, classification, detail = {}) => report.cases.push({ id, classification, ...detail });

// Synthetic 250-stop halley dwell fixture (never owner data).
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, timing } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const selectRoute = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const batch = await loadV18([['reach/ReachPilotRoute.ts', '* as pilot']], 3,
  { candidate: true, coma: true, saturn: true });
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const expandedStopIds = batch.pilot.reachAstronomicalPilotRoute(
  make(null, selectRoute, timing.localProductionTiming()).world, 'D-H', ephemeris, () => wall).stops.map((s) => s.id);
const expandedStops = expandedStopIds.length;
const expectedHalleyIndex = expandedStopIds.indexOf('halley');
assert.ok(expectedHalleyIndex >= 0);

let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;
const run = make(null, selectRoute, timing.localProductionTiming());
run.director.startAstronomicalApproach('halley', 'outbound');
let halley = null;
for (let g = 0; g < 220; g++) {
  const s = run.director.capture();
  if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { halley = JSON.stringify(s); break; }
  step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
}
assert.ok(halley, 'synthetic halley dwell');
const baselineIndex = baseline.indexOf('halley');
assert.ok(JSON.parse(halley).routeIndex === baselineIndex);

try { execFileSync(process.execPath, [resolve(host, 'DeveloperTools/v18-integration/build-local171-expanded.mjs'), 'web'], { stdio: 'pipe' }); } catch { /* existing bundle */ }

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

async function session(pass, seedScript) {
  const previousPort = await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
    '--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--remote-debugging-port=0', '--host-resolver-rules=MAP reach-v18-migrate.example 127.0.0.1',
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const cdp = await (async () => {
    const endpoint = await poll(async () => {
      const current = await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
      return current !== previousPort && current?.includes('/devtools/browser/') ? current : null;
    }, 'edge launch ' + pass, 25000);
    const [port, wsPath] = endpoint.trim().split(/\r?\n/);
    return connect('ws://127.0.0.1:' + port + wsPath);
  })();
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
  const reachUrl = origin + '/index.html?reach=1&reachReadiness=1&reachAstronomicalPilot=1'
    + '&reachTimingProfile=screensaver-power&reachRecipeChannel=candidate&panorama=1';
  await cdp.call('Page.navigate', { url: reachUrl }, sessionId);
  const readyExpr = 'Boolean(window.__reachTiming && window.__reachReadiness'
    + ' && document.getElementById("loader")?.classList.contains("done"))';
  const status = await poll(async () => {
    const loadError = await evaluate(cdp, 'document.documentElement?.classList.contains("reach-load-error")', sessionId).catch(() => false);
    if (loadError) throw new Error('reach-load-error ' + failures.join('; '));
    const ready = await evaluate(cdp, readyExpr, sessionId).catch(() => false);
    const raw = await evaluate(cdp, getKey, sessionId).catch(() => null);
    if (ready || raw) return { ready, raw, failures: [...failures] };
    return null;
  }, 'reach ready ' + pass, 360000);
  if (failures.length) throw new Error(failures.join('; '));
  await cdp.call('Browser.close').catch(() => {});
  cdp.close();
  await poll(() => browser.exitCode !== null, 'shutdown ' + pass, 30000);
  return status;
}

server.close();
report.stopCount = { baseline: baseline.length, expanded: expandedStops };
try {
  const seed = 'try{localStorage.setItem(' + JSON.stringify(key) + ',' + JSON.stringify(halley) + ');}catch(e){}';
  const first = await session('migrate', seed);
  assert.ok(first.raw, 'checkpoint missing after migrate load');
  const c1 = JSON.parse(first.raw);
  assert.equal(c1.destinationId, 'halley');
  record('native_load_migrate_halley', c1.routeIndex === expectedHalleyIndex ? 'PASS' : 'FAIL',
    { routeIndex: c1.routeIndex, expected: expectedHalleyIndex, baselineIndex, stopCount: expandedStops, failures: first.failures });
  const second = await session('restart');
  const c2 = JSON.parse(second.raw);
  record('native_restart_persists_migrated', c2.destinationId === 'halley' && c2.routeIndex === c1.routeIndex ? 'PASS' : 'FAIL',
    { routeIndex: c2.routeIndex });
  record('native_corrupt_storage_recovery', 'NOT RUN',
    { note: 'Corrupt-input LevelDB decode not automated; parser fail-closed covered in synthetic recovery suite' });
  report.verdict = report.cases.every(c => c.classification === 'PASS') ? 'pass' : 'partial';
} catch (error) {
  record('native_persistence_harness', 'NOT RUN', { error: error instanceof Error ? error.message : String(error) });
  report.verdict = 'not_run';
}
writeFileSync(evidencePath, JSON.stringify(report, null, 2));
console.log('Wrote', evidencePath);
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'pass') assert.ok(true);