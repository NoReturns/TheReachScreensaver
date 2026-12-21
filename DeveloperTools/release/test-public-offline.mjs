// Plays the packaged web bundle in headless Edge with every host except its own blocked, on synthetic journeys only.
// A browser simulation of the WebView, drawn by the processor: it proves loading, saving and network use, not appearance.
// Usage: node DeveloperTools/release/test-public-offline.mjs --package <dir> --saves <file> --work <new dir> [--out <file>]
//   --saves: written by audit-public-package-journeys.mjs --saves
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createReadStream, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const { values: options } = parseArgs({ options: { package: { type: 'string' }, saves: { type: 'string' },
  work: { type: 'string' }, out: { type: 'string' } } });
const dist = resolve(options.package, 'dist'), work = resolve(options.work);
const saves = JSON.parse(readFileSync(options.saves, 'utf8'));
const edge = process.env.REACH_TIMING_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const KEY = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1', OLD = 'the-reach:journey:v1';
const oldJourney = JSON.stringify({ synthetic: 'v1.2.0 journey', completedKm: 123 });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json' };
mkdirSync(work); // must be new
const missing = new Set();
const server = createServer((request, response) => {
  const file = resolve(dist, '.' + decodeURIComponent(new URL(request.url, 'http://x').pathname));
  const info = file.startsWith(dist + sep) && statSync(file, { throwIfNoEntry: false });
  if (!info || !info.isFile()) { missing.add(request.url); response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://reach.example:' + server.address().port;

// The host's own reset: remove this journey's key before the page loads (Persistence/JourneyReset.cs, RemovalScriptFor).
const RESET = `try { localStorage.removeItem(${JSON.stringify(KEY)}); window.__reachResetApplied = true; } catch { window.__reachResetApplied = false; }`;

async function play(name, profile, seed, check, script = '') {
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-extensions', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
    '--host-resolver-rules=MAP reach.example 127.0.0.1,MAP * ~NOTFOUND,EXCLUDE 127.0.0.1',
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  let cdp;
  try {
    const endpoint = await new Promise((done, fail) => {
      let text = '';
      browser.stderr.on('data', chunk => { text += chunk; const at = /ws:\/\/\S+/.exec(text); if (at) done(at[0]); });
      browser.on('exit', code => fail(new Error('Edge exited: ' + code)));
      browser.on('error', fail);
    });
    cdp = await connect(endpoint);
    const foreign = new Set(), errors = [];
    cdp.on('Network.requestWillBeSent', event => { if (!/^(data|blob):/.test(event.request.url) && !event.request.url.startsWith(origin + '/')) foreign.add(event.request.url); });
    cdp.on('Network.webSocketCreated', event => foreign.add(event.url));
    cdp.on('Runtime.exceptionThrown', event => errors.push(event.exceptionDetails.exception?.description ?? event.exceptionDetails.text));
    cdp.on('Runtime.consoleAPICalled', event => { if (event.type === 'error') errors.push(event.args.map(arg => arg.value ?? arg.description).join(' ')); });
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    for (const domain of ['Page', 'Runtime', 'Network']) await cdp.call(domain + '.enable', {}, sessionId);
    const view = { schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: true, monitorBounds: { x: 0, y: 0, width: 640, height: 360 },
      virtualDesktopBounds: { x: 0, y: 0, width: 640, height: 360 }, viewportOffsetX: 0, viewportOffsetY: 0, viewportWidth: 640,
      viewportHeight: 360, totalPanoramaWidth: 640, totalPanoramaHeight: 360, devicePixelRatio: 1 };
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__reachPanorama = ' + JSON.stringify(view) + ';'
      + Object.entries(seed).map(([key, value]) => `localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(value)});`).join('') + script }, sessionId);
    await cdp.call('Page.navigate', { url: origin + '/index.html?reach=1&panorama=1' }, sessionId);
    const saved = () => evaluate(cdp, `JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}))`, sessionId);
    const before = seed[KEY] ? JSON.parse(seed[KEY]) : null;
    const state = await poll(async () => {
      if (errors.length) throw new Error(errors.join('\n'));
      const now = await saved().catch(() => null);
      const frames = await evaluate(cdp, 'window.__reachPanoramaStatus?.()?.sequence ?? 0', sessionId).catch(() => 0);
      return now && frames >= 3 && now.phase.elapsed > 0 && (!before || script || now.phase.elapsed !== before.phase.elapsed || now.phase.kind !== before.phase.kind) && now;
    }, name + ' plays and saves', 100_000);
    check(state);
    if (seed[OLD] || name === 'restart') assert.equal(await evaluate(cdp, `localStorage.getItem(${JSON.stringify(OLD)})`, sessionId), oldJourney, 'old journey untouched');
    assert.deepEqual(errors, []); assert.deepEqual([...foreign], [], 'requests to other hosts');
    const line = { case: name, destination: state.destinationId, phase: state.phase.kind, elapsed: Math.round(state.phase.elapsed), recipe: state.timing?.recipe ?? null };
    console.log('PASS', JSON.stringify(line));
    return { line, state };
  } finally {
    if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
    if (browser.exitCode === null) await Promise.race([new Promise(done => browser.once('exit', done)), new Promise(done => setTimeout(done, 15_000))]);
    if (browser.exitCode === null) browser.kill();
  }
}

const same = id => state => assert.equal(state.destinationId, id);
const results = await Promise.all([
  (async () => {
    const profile = resolve(work, 'fresh');
    const first = await play('fresh beside a v1.2.0 journey', profile, { [OLD]: oldJourney }, state => {
      assert.equal(state.destinationId, 'earth'); assert.equal(state.odometer.completedKm, 0); });
    const second = await play('restart', profile, {}, state => {
      assert.equal(state.timing.seed, first.state.timing.seed, 'the same expedition continues'); });
    return [first.line, second.line];
  })(),
  (async () => {
    const encounter = await play('saved during an encounter', resolve(work, 'encounter'), { [KEY]: JSON.stringify(saves.observation) }, same('mars'));
    const finale = await play('saved in the finale', resolve(work, 'finale'), { [KEY]: JSON.stringify(saves.finale) }, state => {
      assert.equal(state.phase.kind, 'cosmicScale'); });
    const reset = await play('Reset Trip during an encounter', resolve(work, 'reset'), { [KEY]: JSON.stringify(saves.observation), [OLD]: oldJourney }, state => {
      assert.equal(state.destinationId, 'earth'); assert.equal(state.odometer.completedKm, 0); }, RESET);
    return [encounter.line, finale.line, reset.line];
  })(),
]);
server.close();
const receipt = { package: options.package.replaceAll('\\', '/').split('/').slice(-3).join('/'), method: 'headless Edge, software rendering, all other hosts blocked',
  cases: results.flat(), foreignRequests: 0, notFound: [...missing] };
if (options.out) writeFileSync(options.out, JSON.stringify(receipt, null, 2) + '\n');
console.log('PASS', receipt.cases.length, 'cases, no request to another host; not found:', receipt.notFound.join(', ') || 'none');
process.exit(0);
