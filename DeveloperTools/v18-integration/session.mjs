// Headless Edge session against the V18 integration candidate bundle.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

export const repo = resolve(import.meta.dirname, '../..');
export const artifacts = resolve(repo, 'artifacts/v18-integration');
export const SUBJECTS = {
  bootes: { id: 'l-v14-bootes', review: 'l-v14-bootes@3', observation: 480 },
  coma: { id: 'l-v18-coma', review: 'l-v18-coma@1', observation: 480 },
};
const edge = process.env.REACH_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(repo, 'DeveloperTools/remediation04-stage02/probe.js'), 'utf8');
const defaults = readFileSync(resolve(repo, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.bin': 'application/octet-stream' };

export async function openSession({ subject, size = [1920, 1080], observation, site = 'reach-astronomy.example' }) {
  const spec = SUBJECTS[subject];
  if (!spec) throw new Error('Choose ' + Object.keys(SUBJECTS).join(', '));
  const id = spec.id;
  const dist = resolve(artifacts, 'web/dist');
  const obs = observation ?? spec.observation;
  const config = JSON.parse(defaults);
  config.revision = `v18-integration-${subject}-${obs}`;
  for (const rules of Object.values(config.ruleSets))
    (rules.destinationOverrides ??= {})[id] = { observationSeconds: [obs, obs] };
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
  const url = `${origin}/index.html?reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power`
    + `&reachRecipeChannel=candidate&reachEndpointReview=${spec.review}&reachAstronomicalToken=1&reachAstronomicalDirection=outbound`;
  const profile = await mkdtemp(resolve(artifacts, 'edge-profile-'));
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
    '--disable-background-timer-throttling', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist',
    '--remote-debugging-port=0', `--host-resolver-rules=MAP ${site} 127.0.0.1`,
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  const errors = [];
  let cdp;
  const close = async () => {
    if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
    await delay(400);
    if (browser.exitCode === null) browser.kill();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 250 }).catch(() => {});
  };
  try {
    const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 45000);
    const [port, path] = endpoint.trim().split(/\r?\n/);
    cdp = await connect('ws://127.0.0.1:' + port + path);
    cdp.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails?.exception?.description ?? 'exception'));
    const openPage = async () => {
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      const js = expression => evaluate(cdp, expression, sessionId);
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false }, sessionId);
      const started = () => poll(async () => {
        if (await js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false))
          throw new Error('Load error ' + errors.join('\n'));
        return js('Boolean(window.__reachTiming && window.__reachReadiness && document.getElementById("loader")?.classList.contains("done"))').catch(() => false);
      }, 'startup', 180000);
      await cdp.call('Page.navigate', { url }, sessionId);
      await started();
      return { js, sessionId,
        inspect: () => js('__reachTiming.inspect()'),
        frame: () => js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))'),
        image: async (format = 'png') => Buffer.from((await cdp.call('Page.captureScreenshot',
          { format }, sessionId)).data, 'base64') };
    };
    const toCruise = async page => {
      await page.js('__reachTiming.hold(true)');
      for (let k = 0; ; k++) {
        const s = await page.inspect();
        if (s.phase.kind === 'cruise' && s.savedTiming?.recipe?.recipeId === id) break;
        if (k > 24) throw new Error('The cruise to ' + id + ' was not reached');
        await page.js('__reachTiming.seekNext()');
      }
      let now = -(await page.inspect().then(s => s.phase.duration - s.phase.elapsed));
      page.seek = async to => { if (to > now) { await page.js(`__reachTiming.seek(${to - now})`); now = to; } };
      page.now = () => now;
    };
    return { openPage, toCruise, errors, close, id, spec };
  } catch (e) {
    await close();
    throw e;
  }
}