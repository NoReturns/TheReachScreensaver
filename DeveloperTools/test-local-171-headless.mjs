import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from './native/cdp.mjs';

const output = resolve(process.argv[2]);
const dist = resolve(output, 'package/dist');
const edge = process.env.REACH_TIMING_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.json': 'application/json' };
const requested = new Set();
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  requested.add(path);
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
const origin = 'http://reach.example:' + server.address().port;
const key = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const get = 'JSON.parse(localStorage.getItem(' + JSON.stringify(key) + '))';
const fixtures = JSON.parse(await readFile(resolve(output,'fixtures.json'),'utf8'));
const evidence = [];
try {
for (const pass of ['fresh','resume','comet-67p']) {
const previousPort = await readFile(resolve(profile,'DevToolsActivePort'),'utf8').catch(()=>null);
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
  '--disable-background-networking', '--disable-component-update', '--disable-extensions',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach.example 127.0.0.1',
  '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
{ windowsHide: true, stdio: 'ignore' });
let browserError;
browser.on('error', error => { browserError = error; });
let cdp;
try {
  const endpoint = await poll(async () => {
    if (browserError) throw browserError;
    if (browser.exitCode !== null) throw new Error('Edge exited before DevTools became ready: ' + browser.exitCode);
    const current = await readFile(resolve(profile,'DevToolsActivePort'),'utf8').catch(()=>null);
    return current !== previousPort && current?.includes('/devtools/browser/') ? current : null;
  }, 'isolated Edge launch', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  const failures = [];
  cdp.on('Runtime.exceptionThrown', e => failures.push(e.exceptionDetails.exception?.description ?? e.exceptionDetails.text));
  cdp.on('Runtime.consoleAPICalled', event => {
    if (event.type === 'error') failures.push(event.args.map(arg => arg.value ?? arg.description).join(' '));
  });
  const start = origin + '/index.html?reach=1';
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
    if (pass === 'comet-67p') await cdp.call('Page.addScriptToEvaluateOnNewDocument', {
      source: 'localStorage.setItem(' + JSON.stringify(key) + ',' + JSON.stringify(JSON.stringify(fixtures[pass])) + ')',
    },sessionId);
    await cdp.call('Page.navigate', { url }, sessionId);
    return { sessionId, targetId, eval: expression => evaluate(cdp, expression, sessionId) };
  }

  const page = await tab(start + '&panorama=1', true);
  const state = await poll(async () => {
    const status = await page.eval('window.__reachPanoramaStatus?.()').catch(()=>null);
    if (failures.length) throw Error(failures.join(' '));
    if (status?.sequence >= 3) return {status,checkpoint:await page.eval(get)};
  },pass,90000);
  const {checkpoint:c} = state;
  assert.equal(c.itinerary.id,'local:v17-1');
  assert.equal(c.timing.profileId,'screensaver-power');
  assert.equal(c.phase.kind,'dwell');
  assert.equal(await page.eval('typeof window.__reachTiming'),'undefined');
  if(pass==='fresh') {
    assert.equal(c.destinationId,'earth');
    assert.equal(c.odometer.completedKm,0);
    assert.ok(c.phase.duration>=420 && c.phase.duration<=600);
  } else if(pass==='resume') {
    assert.equal(c.timing.seed,evidence[0].checkpoint.timing.seed);
    assert.equal(c.phase.duration,evidence[0].checkpoint.phase.duration);
    assert.ok(c.phase.elapsed>0);
  } else {
    assert.equal(c.destinationId,pass);
    assert.deepEqual(c.timing.recipe,fixtures[pass].timing.recipe);
  }
  await delay(1500);
  const after=await page.eval('__reachPanoramaStatus().sequence');
  assert.ok(after>state.status.sequence);
  assert.deepEqual(failures,[]);
  console.log(pass, c.destinationId, c.phase.elapsed, c.phase.duration, after);
  evidence.push({pass,...state,after});
  await cdp.call('Page.navigate',{url:'about:blank'},page.sessionId);
  await delay(700);
} finally {
  if(cdp) {
    await cdp.call('Browser.close').catch(()=>{});
    cdp.close();
  }
  await poll(()=>browser.exitCode!==null || browser.signalCode!==null,'isolated Edge shutdown '+pass,45000);
}
}
assert.ok(requested.has('/reach-kernel/positions.bin'));
await writeFile(resolve(output,'headless.json'),JSON.stringify({evidence,requested:[...requested]},null,2));
} finally { server.close(); }
