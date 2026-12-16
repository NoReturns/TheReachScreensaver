// Integrated stellar encounter PNG samples (bounded). Requires integration candidate dist built with Stage 03C.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const repo = resolve(import.meta.dirname, '../..');
const dist = resolve(artifacts, 'web/dist');
if (!existsSync(resolve(dist, 'index.html'))) {
  console.log(JSON.stringify({ taskId: 'REACH-V18-INTEGRATION-STAGE-03C-stellar-captures', verdict: 'skip', reason: 'missing dist' }));
  process.exit(0);
}

const outDir = resolve(repo, 'development/v18-consolidation-audit01/stage03c-captures');
mkdirSync(outDir, { recursive: true });

/** Stars: accepted recipe revision per S2 closeout. Tokens index DESTINATION-JUMPS v17 itinerary. */
const STARS = [
  { tag: 'barnard', id: 'star:c80155', review: 'star:c80155@2', token: 49 },
  { tag: 'sol', id: 'sun', review: 'sun@2', token: 6 },
  { tag: 'epsilon-eridani', id: 'star:c15247', review: 'star:c15247@1', token: 54 },
  { tag: 'sirius', id: 'star:c29786', review: 'star:c29786@1', token: 52 },
];

const record = { taskId: 'REACH-V18-INTEGRATION-STAGE-03C-stellar-captures', buildDist: dist, stars: [], verdict: 'pass' };

for (const star of STARS) {
  const session = await openStellarPage(star);
  try {
    await session.page.js('__reachTiming.hold(true)');
    for (let k = 0; k < 40; k++) {
      const s = await session.page.inspect();
      if (s.phase?.kind === 'dwell' || (s.phase?.kind === 'observe' && s.savedTiming?.destinationId === star.id)) break;
      await session.page.js('__reachTiming.seekNext()');
    }
    await session.page.seek(75);
    await session.page.frame();
    const png = await session.page.image('png');
    const path = resolve(outDir, `${star.tag}-integrated-75s.png`);
    writeFileSync(path, png);
    const sample = await session.page.js(`(() => ({
      destination: __reachTiming?.countdown?.destinationId,
      recipe: __reachTiming?.savedTiming?.recipe,
      programs: window.__reachPrograms?.count?.() ?? null
    }))()`);
    record.stars.push({ ...star, path, sample });
  } finally {
    await session.close();
  }
}

const outJson = resolve(repo, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-03C-stellar-captures.json');
writeFileSync(outJson, JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify(record, null, 2));

async function openStellarPage(star) {
  const { spawn } = await import('node:child_process');
  const { createServer } = await import('node:http');
  const { createReadStream, readFileSync } = await import('node:fs');
  const { mkdtemp, readFile, rm } = await import('node:fs/promises');
  const { extname, resolve: r, sep } = await import('node:path');
  const { setTimeout: delay } = await import('node:timers/promises');
  const { connect, evaluate, poll } = await import('../native/cdp.mjs');
  const edge = process.env.REACH_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const probe = readFileSync(r(repo, 'DeveloperTools/remediation04-stage02/probe.js'), 'utf8');
  const defaults = readFileSync(r(repo, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8');
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.bin': 'application/octet-stream' };
  const site = 'reach-astronomy.example';
  const obs = 300;
  const config = JSON.parse(defaults);
  config.revision = `v18-integration-stellar-${star.tag}`;
  for (const rules of Object.values(config.ruleSets))
    (rules.destinationOverrides ??= {})[star.id] = { observationSeconds: [obs, obs] };
  const configText = JSON.stringify(config);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/__reach_timing/config.json') {
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(configText);
      return;
    }
    const file = r(dist, '.' + decodeURIComponent(path));
    const { stat } = await import('node:fs/promises');
    const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
    if (!info?.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = `http://${site}:` + server.address().port;
  const url = `${origin}/index.html?reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power`
    + `&reachRecipeChannel=accepted&reachEndpointReview=${star.review}&reachAstronomicalToken=${star.token}&reachAstronomicalDirection=outbound`;
  const profile = await mkdtemp(r(artifacts, 'edge-stellar-'));
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
    '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--remote-debugging-port=0',
    `--host-resolver-rules=MAP ${site} 127.0.0.1`, '--unsafely-treat-insecure-origin-as-secure=' + origin,
    '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let cdp;
  const close = async () => {
    if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
    await delay(400);
    if (browser.exitCode === null) browser.kill();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 250 }).catch(() => {});
  };
  const endpoint = await poll(() => readFile(r(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 45000);
  const [port, path] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + path);
  const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
  const js = expression => evaluate(cdp, expression, sessionId);
  await cdp.call('Runtime.enable', {}, sessionId);
  await cdp.call('Page.enable', {}, sessionId);
  await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
  await cdp.call('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false }, sessionId);
  await cdp.call('Page.navigate', { url }, sessionId);
  await poll(async () => js('document.getElementById("loader")?.classList.contains("done")').catch(() => false), 'startup', 180000);
  let now = 0;
  const page = {
    js,
    inspect: () => js('__reachTiming.inspect()'),
    frame: () => js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))'),
    image: async (format = 'png') => Buffer.from((await cdp.call('Page.captureScreenshot', { format }, sessionId)).data, 'base64'),
    seek: async to => { if (to > now) { await js(`__reachTiming.seek(${to - now})`); now = to; } },
  };
  return { page, close };
}