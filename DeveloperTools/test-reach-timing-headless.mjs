// Usage: node DeveloperTools/test-reach-timing-headless.mjs [output folder holding host/dist]
// Without a folder it builds the current timing bundle into a temporary one, so that it never tests an old bundle.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from './native/cdp.mjs';

const temporary = process.argv[2] ? null : await mkdtemp(resolve(tmpdir(), 'reach-timing-headless-'));
const output = temporary ?? resolve(process.argv[2]);
if (temporary) execFileSync(process.execPath, [resolve(import.meta.dirname, 'build-reach-timing-bundle.mjs'),
  resolve(output, 'host'), '--web-only'], { stdio: ['ignore', 'ignore', 'inherit'] });
const dist = resolve(output, 'host/dist');
const edge = process.env.REACH_TIMING_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const packaged = JSON.parse(await readFile(resolve(import.meta.dirname,
  '../../Universe/src/reach/ReachTimingDefaults.json'), 'utf8'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.json': 'application/json' };
let config = null;
let reads = 0;
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/__reach_timing/config.json') {
    reads++;
    response.writeHead(config === null ? 204 : 200, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' });
    response.end(config);
    return;
  }
  const file = resolve(dist, '.' + decodeURIComponent(path));
  if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await mkdir(output, { recursive: true });
const profile = await mkdtemp(resolve(output, 'headless-timing-'));
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://reach-astronomy.example:' + server.address().port;
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
  '--disable-background-networking', '--disable-component-update', '--disable-extensions',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1',
  '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
{ windowsHide: true, stdio: 'ignore' });
let browserError;
browser.on('error', error => { browserError = error; });
let cdp;
try {
  const endpoint = await poll(async () => {
    if (browserError) throw browserError;
    if (browser.exitCode !== null) throw new Error('Edge exited before DevTools became ready: ' + browser.exitCode);
    return readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
  }, 'isolated Edge launch', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  const failures = [];
  cdp.on('Runtime.consoleAPICalled', event => {
    if (event.type === 'error') failures.push(event.args.map(arg => arg.value ?? arg.description).join(' '));
  });
  const start = origin + '/index.html?reach=1&reachAstronomicalPilot=1&reachTimingProfile=default';
  const view = { schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: true,
    monitorBounds: { x: 0, y: 0, width: 800, height: 600 },
    virtualDesktopBounds: { x: 0, y: 0, width: 1600, height: 600 },
    viewportOffsetX: 0, viewportOffsetY: 0, viewportWidth: 800, viewportHeight: 600,
    totalPanoramaWidth: 1600, totalPanoramaHeight: 600, devicePixelRatio: 1 };
  async function tab(url, primary) {
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    await cdp.call('Page.enable', {}, sessionId);
    await cdp.call('Runtime.enable', {}, sessionId);
    if (primary !== undefined) await cdp.call('Page.addScriptToEvaluateOnNewDocument', {
      source: 'window.__reachPanorama = ' + JSON.stringify(primary ? view : {
        ...view, isPrimaryDisplay: false, viewportOffsetX: 800, monitorBounds: { ...view.monitorBounds, x: 800 },
      }),
    }, sessionId);
    await cdp.call('Page.navigate', { url }, sessionId);
    return { sessionId, targetId, eval: expression => evaluate(cdp, expression, sessionId) };
  }
  async function load(page, hook) {
    return poll(async () => {
      const value = await page.eval('({ failed: document.documentElement?.classList.contains("reach-load-error")'
        + ', message: document.querySelector(".loader-text")?.textContent })')
        .catch(() => null);
      if (value?.failed) throw new Error([value.message, ...failures].join('\n'));
      return page.eval('Boolean(window.' + hook + ')').catch(() => false);
    }, 'timing bundle startup', 55000);
  }

  const primary = await tab(start + '&panorama=1', true);
  await load(primary, '__reachTiming');
  const first = await primary.eval('__reachTiming.inspect()');
  assert.equal(first.revision, 'audit03-defaults-1');
  assert.equal(first.phase.kind, 'dwell');
  // The host's reset probe reads this exact key (JourneyReset.TimingCheckpointKey("screensaver")).
  const timingKey = 'the-reach:journey:development:v17-timing:v10:reach-comoving-chord-v1';
  const freshCheckpoint = await poll(() => primary.eval('localStorage.getItem(' + JSON.stringify(timingKey) + ')'),
    'fresh timing checkpoint', 20000);
  assert.equal(JSON.parse(freshCheckpoint).schema, 2);
  const updated = structuredClone(packaged);
  updated.revision = 'headless-update';
  updated.ruleSets.expedition.departureSeconds.default = 12;
  config = JSON.stringify(updated);
  const changed = await primary.eval('__reachTiming.reload()');
  assert.equal(changed.revision, 'headless-update');
  const active = await primary.eval('__reachTiming.inspect()');
  assert.equal(active.phase.duration, first.phase.duration);
  assert.equal(active.savedTiming.configRevision, first.savedTiming.configRevision);
  const departure = await primary.eval('__reachTiming.seekNext()');
  assert.equal(departure.phase.duration, 12);
  assert.equal(departure.timing.configRevision, 'headless-update');
  config = '{"invalid":true}';
  const rejected = await primary.eval('__reachTiming.reload()');
  assert.equal(rejected.revision, 'headless-update');
  assert.match(rejected.error, /invalid/i);

  const follower = await tab(start + '&panorama=1', false);
  await load(follower, '__reachPanoramaStatus');
  await cdp.call('Target.activateTarget', { targetId: primary.targetId });
  const priorSequence = (await primary.eval('__reachPanoramaStatus()')).sequence;
  const cruise = await primary.eval('__reachTiming.seekNext()');
  assert.equal(cruise.phase.kind, 'cruise');
  await poll(async () => (await primary.eval('__reachPanoramaStatus()')).sequence > priorSequence,
    'primary publishes after seek', 20000);
  await cdp.call('Target.activateTarget', { targetId: follower.targetId });
  const synced = await poll(async () => {
    const value = await follower.eval('__reachPanoramaStatus()');
    return value.sequence >= 0 && value;
  }, 'follower consumes primary state', 25000);
  assert.equal(synced.primary, false);
  assert.equal(await follower.eval('Boolean(window.__reachTiming)'), false);
  const next = await primary.eval('__reachTiming.seekNext()');
  assert.equal(next.destinationId, 'iss');
  assert.equal(next.odometer.leg, null);
  const cached = await primary.eval('JSON.parse(localStorage.getItem("the-reach:timing:development:config:v1")).revision');
  assert.equal(cached, 'headless-update');
  assert.equal(await primary.eval('localStorage.getItem("the-reach:journey:v17")'), null);
  assert.equal(cdp.events.length, 0, JSON.stringify(cdp.events).slice(0, 1000));

  await cdp.call('Target.closeTarget', { targetId: follower.targetId });
  await cdp.call('Target.closeTarget', { targetId: primary.targetId });
  const restored = await tab(start);
  await load(restored, '__reachTiming');
  const resumed = await restored.eval('__reachTiming.inspect()');
  assert.equal(resumed.revision, 'headless-update');
  assert.equal(resumed.phase.duration, next.phase.duration);
  assert.equal(resumed.savedTiming.seed, next.timing.seed);
  assert.match(resumed.error, /invalid/i);
  await writeFile(resolve(output, 'headless.json'), JSON.stringify({
    first, active, departure: departure.phase, cruise: cruise.phase, arrival: next.phase, rejected,
    followerSequence: synced.sequence, cached, readRequests: reads, resumed: resumed.phase, freshCheckpoint,
  }, null, 2));
  console.log('PASS headless timing startup, live reload, seek, follower, isolation and last-known-valid restart');
} finally {
  if (cdp) {
    await cdp.call('Browser.close').catch(() => {});
    cdp.close();
  }
  await delay(100);
  if (!browserError && browser.exitCode === null) browser.kill();
  server.close();
  if (temporary) await rm(temporary, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(() => {});
}
