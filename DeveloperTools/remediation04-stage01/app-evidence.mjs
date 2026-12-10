// Full-app headless evidence for Stage 01 (T01 Magellanic Stream reveal, M13 duplicate catalogue
// points, M04 Crab in the app). Serves the isolated D-H timing-pilot bundles built by
// build-app-bundle.mjs (baseline = 2f0a713, candidate = working tree) and drives them in a
// disposable headless Edge profile. Each scenario gets its own browser context, so no journey,
// checkpoint or cache crosses scenarios, builds or the owner's profiles.
// Usage: node app-evidence.mjs <scenario> [<scenario> ...]   (scenarios: see SCENARIOS)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const artifacts = resolve(import.meta.dirname, '../../artifacts/v17-remediation04-stage01');
const output = resolve(artifacts, 'app-captures');
const edge = process.env.STAGE01_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.ktx2': 'image/ktx2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const BUILDS = ['baseline', 'candidate'];
const WIDTH = 960, HEIGHT = 540;
const base = 'index.html?reach=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power';

/** Each scenario: url query, then a list of steps (wait seconds | shot | inspect | seek | reload).
 * seek = __reachTiming.seekNext(): advance the simulation to the next phase boundary. */
const SCENARIOS = {
  // T01: inbound cruise to the Magellanic Stream from its D-H predecessor, frames during the
  // first seconds of the cruise, then a mid-cruise restore (page reload from the checkpoint).
  'stream-cruise': { token: 219, arrival: false, steps: [
    'inspect', 'seek', 'inspect', 'shot', ['wait', 0.5], 'shot', ['wait', 0.5], 'shot', ['wait', 0.5], 'shot', ['wait', 1], 'shot',
    ['wait', 2], 'shot', 'inspect', 'reload', 'inspect', 'shot', ['wait', 1], 'shot'] },
  // M13: arrival observation at the three authored encounters that duplicate a catalogue star.
  'red-rectangle': { token: 209, arrival: true, steps: [['wait', 2], 'inspect', 'shot'] },
  'r-aquarii': { token: 211, arrival: true, steps: [['wait', 4], 'inspect', 'shot'] },
  'ngc404': { token: 135, arrival: true, steps: [['wait', 2], 'inspect', 'shot'] },
  // M13, matched: seek departure -> cruise -> arrival boundary and shoot the first frame, so both
  // builds show the same demonstration instant (the seek lands exactly on the boundary).
  'red-rectangle-seek': { token: 209, arrival: false, steps: ['seek', 'seek', 'inspect', 'shot'] },
  'r-aquarii-seek': { token: 211, arrival: false, steps: ['seek', 'seek', 'inspect', 'shot'] },
  'ngc404-seek': { token: 135, arrival: false, steps: ['seek', 'seek', 'inspect', 'shot'] },
  // M04: the Crab Pulsar arrival in the app, consecutive screenshots.
  'crab-arrival': { token: 74, arrival: true, steps: [['wait', 2], 'inspect', 'shot', 'shot', 'shot', 'shot', 'shot', 'shot'] },
};

const names = process.argv.slice(2);
if (!names.length || names.some(name => !SCENARIOS[name])) throw new Error('Scenarios: ' + Object.keys(SCENARIOS).join(', '));

const servers = {};
for (const build of BUILDS) {
  const dist = resolve(artifacts, `app-${build}/dist`);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/__reach_timing/config.json') {
      response.writeHead(204, { 'Cache-Control': 'no-store' }).end();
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
  servers[build] = { server, origin: 'http://reach-astronomy.example:' + server.address().port };
}
await mkdir(output, { recursive: true });
const profile = await mkdtemp(resolve(artifacts, 'edge-app-profile-'));
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
  '--disable-background-networking', '--disable-component-update', '--disable-extensions',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1',
  '--unsafely-treat-insecure-origin-as-secure=' + BUILDS.map(build => servers[build].origin).join(','),
  '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let cdp;
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  for (const name of names) {
    const scenario = SCENARIOS[name];
    const directory = resolve(output, name);
    await mkdir(directory, { recursive: true });
    const report = { scenario: name, token: scenario.token, arrival: scenario.arrival, builds: {} };
    for (const build of BUILDS) {
      const { browserContextId } = await cdp.call('Target.createBrowserContext', { disposeOnDetach: true });
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      const errors = [];
      cdp.on('Runtime.exceptionThrown', params => errors.push(params.exceptionDetails?.exception?.description ?? 'exception'));
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
      const url = `${servers[build].origin}/${base}&reachAstronomicalToken=${scenario.token}`
        + (scenario.arrival ? '&reachTimingArrival=1' : '');
      const ready = async () => {
        await poll(async () => {
          const failed = await evaluate(cdp, 'document.documentElement?.classList.contains("reach-load-error")', sessionId).catch(() => false);
          if (failed) throw new Error("Reach load error: " + await evaluate(cdp, "document.querySelector(\".loader-text\")?.textContent", sessionId) + " " + errors.join("\n") + JSON.stringify(cdp.events).slice(0, 1500));
          return evaluate(cdp, 'Boolean(window.__reachTiming)', sessionId).catch(() => false);
        }, `${name}/${build} startup`, 120000);
      };
      await cdp.call('Page.navigate', { url }, sessionId);
      await ready();
      const t0 = performance.now();
      const log = [];
      let shot = 0;
      for (const step of scenario.steps) {
        const at = +((performance.now() - t0) / 1000).toFixed(2);
        if (Array.isArray(step) && step[0] === 'wait') { await delay(step[1] * 1000); continue; }
        if (step === 'inspect') {
          const state = await evaluate(cdp, '(() => { const s = __reachTiming.inspect(); return { phase: s.phase, profile: s.profileId, revision: s.revision }; })()', sessionId);
          log.push({ at, inspect: state });
        } else if (step === 'shot') {
          // Two animation frames, so the shot shows a frame rendered after any preceding seek.
          await evaluate(cdp, 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))', sessionId);
          const { data } = await cdp.call('Page.captureScreenshot', { format: 'png' }, sessionId);
          const file = `${name}-${build}-${String(shot++).padStart(2, '0')}.png`;
          await writeFile(resolve(directory, file), Buffer.from(data, 'base64'));
          log.push({ at, shot: file });
        } else if (step === 'seek') {
          const state = await evaluate(cdp, '(() => { const s = __reachTiming.seekNext(); return { phase: s.phase }; })()', sessionId);
          log.push({ at, seek: state.phase });
        } else if (step === 'reload') {
          await cdp.call('Page.reload', {}, sessionId);
          await ready();
          log.push({ at, reload: true });
        }
      }
      report.builds[build] = { url: url.replace(servers[build].origin, ''), log, errors: [...errors] };
      await cdp.call('Target.closeTarget', { targetId });
      await cdp.call('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
      console.log(`${name} ${build}: ${shot} shots, ${errors.length} exceptions`);
    }
    await writeFile(resolve(directory, 'report.json'), JSON.stringify(report, null, 1));
  }
} finally {
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(300);
  if (browser.exitCode === null) browser.kill();
  for (const { server } of Object.values(servers)) server.close();
}
