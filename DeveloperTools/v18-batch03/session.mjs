// One isolated headless Edge session playing the Batch 3 candidate. Shared by the capture, performance and
// behaviour tools. Uses a disposable profile and a loopback server; nothing owned by the user is read or written.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

export const repo = resolve(import.meta.dirname, '../..');
export const artifacts = resolve(repo, 'artifacts/v18-batch03');
export const CONTROLS = { arrokoth: { id: 'arrokoth', token: 231 }, comet67p: { id: 'comet-67p', token: 230 } };
export const SUBJECTS = { atlas3i: 'atlas3i', didymos: 'didymos', hyperion: 'hyperion', chariklo: 'chariklo', wd1856: 'l-v18-wd1856', trappist1: 'l-v18-trappist1', kepler16: 'l-v18-kepler16' };
const edge = process.env.REACH_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(repo, 'DeveloperTools/remediation04-stage02/probe.js'), 'utf8');
const defaults = readFileSync(resolve(repo, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json' };

export async function openSession({ build = 'host', observation = 360, size = [1280, 720], direction = 'outbound', subject, query, site = 'reach-astronomy.example' }) {
  // Controls are irregular bodies already in the voyage, for matched comparisons.
  const dist = resolve(artifacts, build, 'dist'), control = CONTROLS[subject], id = control?.id ?? SUBJECTS[subject];
  if (!id) throw new Error('Choose ' + Object.keys(SUBJECTS).join(', '));
  const config = JSON.parse(defaults);
  config.revision = `v18-batch3-${subject}-${observation}`;
  // Rules are checked against the batch build's own destination list.
  for (const rules of Object.values(config.ruleSets))
    (rules.destinationOverrides ??= {})[id] = { observationSeconds: [observation, observation] };
  const configText = JSON.stringify(config);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/__reach_timing/config.json') {
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(configText);
      return;
    }
    const file = resolve(dist, '.' + decodeURIComponent(path));
    const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
    if (!info?.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = `http://${site}:` + server.address().port;
  const url = query ? `${origin}/index.html?reach=1&reachReadiness=1&${query}` : `${origin}/index.html?reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power`
    + `&reachAstronomicalToken=${control?.token ?? 1}&reachAstronomicalDirection=${direction}${control ? '' : `&reachEndpointReview=${id}@1`}`;
  await mkdir(artifacts, { recursive: true });
  const profile = await mkdtemp(resolve(artifacts, 'edge-profile-'));
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-extensions', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--use-angle=d3d11', '--enable-gpu',
    '--ignore-gpu-blocklist', '--remote-debugging-port=0', `--host-resolver-rules=MAP ${site} 127.0.0.1`,
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  const errors = [];
  let cdp;
  const close = async () => {
    if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
    await delay(500);
    if (browser.exitCode === null) browser.kill();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }).catch(() => {});
  };
  try {
    const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
    const [port, path] = endpoint.trim().split(/\r?\n/);
    cdp = await connect('ws://127.0.0.1:' + port + path);
    cdp.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails?.exception?.description ?? 'exception'));
    cdp.on('Runtime.consoleAPICalled', p => { if (p.type === 'error') errors.push(p.args.map(a => a.value ?? a.description).join(' ')); });
    /** Open one display. `panorama` is the contract the host gives each monitor. */
    const openPage = async ({ panorama, extra = '', needTiming = true } = {}) => {
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: Boolean(panorama) });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      const js = expression => evaluate(cdp, expression, sessionId);
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
      if (panorama) await cdp.call('Page.addScriptToEvaluateOnNewDocument',
        { source: 'window.__reachPanorama = ' + JSON.stringify(panorama) }, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false }, sessionId);
      const follower = panorama && !panorama.isPrimaryDisplay;
      const started = () => poll(async () => {
        if (await js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false))
          throw new Error('Load error ' + errors.join('\n'));
        return js(`Boolean(${follower || !needTiming ? '' : 'window.__reachTiming && '}window.__reachReadiness && document.getElementById('loader')?.classList.contains('done'))`).catch(() => false);
      }, 'startup', 120000);
      await cdp.call('Page.navigate', { url: url + (panorama ? '&panorama=1' : '') + extra }, sessionId);
      await started();
      const page = { js, sessionId, started,
        reload: async () => { await cdp.call('Page.reload', {}, sessionId); await delay(400); await started(); },
        /** Leave the page and forget its voyage. The next page in this browser starts afresh with warm caches. */
        retire: async () => { await cdp.call('Page.navigate', { url: 'about:blank' }, sessionId); await delay(700);
          await cdp.call('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage' }, sessionId); },
        inspect: () => js('__reachTiming.inspect()'),
        frame: () => js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))'),
        image: async (format = 'png') => Buffer.from((await cdp.call('Page.captureScreenshot',
          { format, ...(format === 'jpeg' ? { quality: 93 } : {}) }, sessionId)).data, 'base64') };
      return page;
    };
    /** Three displays side by side, as the host opens them: the middle one leads and the others follow it. */
    const openDisplays = async () => {
      const [width, height] = size, desktop = { x: 0, y: 0, width: width * 3, height };
      const view = i => ({ schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: i === 1,
        monitorBounds: { x: width * i, y: 0, width, height }, virtualDesktopBounds: desktop,
        viewportOffsetX: width * i, viewportOffsetY: 0, viewportWidth: width, viewportHeight: height,
        totalPanoramaWidth: width * 3, totalPanoramaHeight: height, devicePixelRatio: 1 });
      const left = openPage({ panorama: view(0) }), right = openPage({ panorama: view(2) });
      const middle = await openPage({ panorama: view(1) });
      return { left: await left, middle, right: await right };
    };
    /** Hold the clocks and move to the cruise that ends at the subject. */
    const toCruise = async page => {
      await page.js('__reachTiming.hold(true)');
      for (let k = 0; ; k++) {
        const s = await page.inspect();
        if (s.phase.kind === 'cruise' && s.savedTiming?.recipe?.recipeId === id) break;
        if (k > 12) throw new Error('The cruise to the subject was not reached');
        await page.js('__reachTiming.seekNext()');
      }
      // Visit time: negative before arrival, then seconds since arrival.
      let now = -(await page.inspect().then(s => s.phase.duration - s.phase.elapsed));
      page.seek = async to => { if (to > now) { await page.js(`__reachTiming.seek(${to - now})`); now = to; } };
      page.now = () => now;
      page.setNow = value => { now = value; };
    };
    return { cdp, browserPid: browser.pid, errors, openPage, openDisplays, toCruise, close, url, id };
  } catch (error) { await close(); throw error; }
}
