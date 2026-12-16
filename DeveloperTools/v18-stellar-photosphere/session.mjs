// One isolated headless Edge session drawing the Barnard's Star photosphere S1 fixture. Shared by the capture, measurement and performance
// tools. Uses a disposable browser profile and a loopback server; nothing owned by the user is read or written.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

export const repo = resolve(import.meta.dirname, '../..');
export const artifacts = resolve(repo, 'artifacts/v18-stellar-photosphere');
const edge = process.env.REACH_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm' };

export async function openSession({ build = 'host', size = [1280, 720], software = false, timing = null } = {}) {
  const dist = resolve(artifacts, build, 'dist');
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    // The host answers this request from the Destination Planner's timing profile.
    if (path === '/__reach_timing/config.json' && timing) { response.writeHead(200, { 'Content-Type': 'application/json' }).end(timing); return; }
    const file = resolve(dist, '.' + decodeURIComponent(path));
    const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
    if (!info?.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = 'http://127.0.0.1:' + server.address().port;
  await mkdir(artifacts, { recursive: true });
  const profile = await mkdtemp(resolve(artifacts, 'edge-profile-'));
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-extensions', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    ...(software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']),
    '--enable-webgl-draft-extensions', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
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
    cdp.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text ?? 'exception'));
    cdp.on('Runtime.consoleAPICalled', p => { if (p.type === 'error' || p.type === 'warning') errors.push(p.args.map(a => a.value ?? a.description).join(' ')); });
    /** Open the fixture with the given query. `panorama` is the contract the host would give one monitor. */
    const openPage = async (query, { panorama, viewport = size } = {}) => {
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: Boolean(panorama) });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      const js = expression => evaluate(cdp, expression, sessionId);
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      if (panorama) await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__reachPanorama = ' + JSON.stringify(panorama) }, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: viewport[0], height: viewport[1], deviceScaleFactor: 1, mobile: false }, sessionId);
      await cdp.call('Page.navigate', { url: `${origin}/index.html?${query}` }, sessionId);
      await poll(() => js('Boolean(window.__photosphere && window.__photosphere.ready)').catch(() => false), 'fixture start', 120000);
      return {
        js, sessionId, targetId, front: () => cdp.call('Page.bringToFront', {}, sessionId),
        frame: () => js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))'),
        image: async (format = 'png') => Buffer.from((await cdp.call('Page.captureScreenshot',
          { format, ...(format === 'jpeg' ? { quality: 93 } : {}) }, sessionId)).data, 'base64'),
        close: () => cdp.call('Target.closeTarget', { targetId }),
      };
    };
    /** Three displays side by side, as the host opens them. */
    const panoramaView = i => {
      const [width, height] = size;
      return { schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: i === 1, monitorBounds: { x: width * i, y: 0, width, height },
        virtualDesktopBounds: { x: 0, y: 0, width: width * 3, height }, viewportOffsetX: width * i, viewportOffsetY: 0,
        viewportWidth: width, viewportHeight: height, totalPanoramaWidth: width * 3, totalPanoramaHeight: height, devicePixelRatio: 1 };
    };
    return { cdp, browserPid: browser.pid, errors, openPage, panoramaView, close, origin };
  } catch (error) { await close(); throw error; }
}
