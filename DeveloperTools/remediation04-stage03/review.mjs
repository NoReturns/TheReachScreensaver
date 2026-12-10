// Stage 03 pilot review: reproducible development captures and an owner preview window.
//
//   node review.mjs capture <pilot> [--direction outbound|inbound] [--revision 1|2] [--build candidate|baseline]
//                   [--observation 360] [--size 1280x720] [--gpu d3d11|swiftshader] [--restore]
//   node review.mjs reveal <pilot> [--direction ...] [--revision 1|2]   (real-time departure and cruise start; no seeks)
//   node review.mjs preview <pilot> [--direction ...] [--revision 1|2] [--build ...] [--at <point>] [--observation 360]
//
// <pilot> is 67p, alpha or sgra. Revision 1 is the accepted recipe; revision 2 is the Stage 03 candidate.
// Both use the isolated D-H timing bundle on http://reach-astronomy.example in a disposable Edge profile:
// nothing touches the installed screensaver, owner WebView2 data or the owner journey. Observation dwell
// needs an approved endpoint, so the page uses the separate review route with a synthetic approval for
// the selected revision only (`reachEndpointReview`); the baseline build (Universe 3b946ea) has neither
// and shows the accepted sequence-only behavior. The observation window is fixed through the external
// development timing file (fixture only) so every capture lands at the same dwell times.
//
// Seeks run only after the startup programs report ready (Stage 02 harness note), and the voyage is
// held between seeks (`__reachTiming.hold`) so each still is taken at an exact authoritative time.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage03');
const edge = process.env.STAGE03_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(root, 'DeveloperTools/remediation04-stage02/probe.js'), 'utf8');
const defaults = JSON.parse(readFileSync(resolve(root, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.ktx2': 'image/ktx2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.bin': 'application/octet-stream' };

// Demonstration points are seconds from the start of the authored sequence (revision 1 = revision 2).
const PILOTS = {
  '67p': { id: 'comet-67p', token: 230, recipeId: 'comet-67p', demo: 52,
    points: { 'demo-start': 0, 'shot-1': 11.44, 'shot-2': 21.84, 'shot-3': 32.24, 'shot-4': 41.6, 'demo-final': 51.9 } },
  alpha: { id: 'alpha-centauri-ab', token: 48, recipeId: 'alpha-binary', demo: 88,
    points: { 'demo-start': 0, 'approach-a': 9, 'observe-a': 19, 'retract-a': 27, 'cross-to-b': 36, 'approach-b': 50,
      'observe-b': 60, 'retract-b': 68, 'final-overview': 78, 'demo-final': 87.9 } },
  sgra: { id: 'sgra', token: 81, recipeId: 'sagittarius-a', demo: 136,
    points: { 'demo-start': 0, 'face-on': 17, oblique: 34, 'edge-on': 51, 'strong-lensing': 68, 'return-edge-on': 85,
      'return-oblique': 102, 'return-face-on': 119, 'demo-final': 135.9 } },
};
// Observation points are fractions of the dwell; departure points are seconds after the dwell ends.
const OBSERVATION = { 'join-after': 0.5 / 360, early: 0.1, middle: 0.5, late: 0.9, 'dwell-final': -0.1 };
const DEPARTURE = { 'departure-2s': 2, 'departure-6s': 6 };

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const [mode, pilotName] = args;
const pilot = PILOTS[pilotName];
if (!['capture', 'preview', 'reveal'].includes(mode) || !pilot) throw new Error('usage: review.mjs capture|preview|reveal 67p|alpha|sgra [options]');
const direction = option('direction', 'outbound');
const revision = Number(option('revision', '2'));
const build = option('build', 'candidate');
const observationSeconds = Number(option('observation', '360'));
const [WIDTH, HEIGHT] = option('size', '1280x720').split('x').map(Number);
const gpu = option('gpu', 'd3d11');
// Held settle before each still: cold irregular workers and body views finish while authoritative time
// stands still (a seek crosses the cruise in one task, so nothing had frames to prepare in).
const settle = Number(option('settle', '3000'));
const restoreCheck = args.includes('--restore');
const dwell = build === 'candidate';
const recipeKey = pilot.recipeId + '@' + revision;
if (!['outbound', 'inbound'].includes(direction) || ![1, 2].includes(revision) || (build === 'baseline' && revision !== 1))
  throw new Error('direction outbound|inbound; revision 1|2; the baseline build has revision 1 only');
const label = `${mode === 'reveal' ? 'reveal-' : ''}${pilotName}-${direction}-${build}-r${revision}${option('tag', '') ? '-' + option('tag', '') : ''}`;
const output = resolve(artifacts, 'review', label);
await mkdir(output, { recursive: true });

const config = structuredClone(defaults);
config.revision = 'r04s03-review-' + pilotName;
for (const ruleSet of Object.values(config.ruleSets))
  (ruleSet.destinationOverrides ??= {})[pilot.id] = { observationSeconds: [observationSeconds, observationSeconds] };
const configText = JSON.stringify(config);
const dist = resolve(artifacts, `app-${build}/dist`);
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/__reach_timing/config.json') {
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(configText);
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
const origin = 'http://reach-astronomy.example:' + server.address().port;
const query = 'reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power'
  + `&reachAstronomicalToken=${pilot.token}&reachAstronomicalDirection=${direction}`
  + (dwell ? `&reachEndpointReview=${recipeKey}` : '') + (revision === 2 ? '&reachRecipeChannel=candidate' : '');
const url = `${origin}/index.html?${query}`;

const profile = await mkdtemp(resolve(artifacts, 'edge-review-profile-'));
const gpuFlags = gpu === 'd3d11' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = spawn(edge, [...(mode !== 'preview' ? ['--headless=new'] : [`--window-size=${WIDTH},${HEIGHT + 90}`, '--new-window']),
  '--no-first-run', '--no-proxy-server', '--no-default-browser-check', '--disable-background-networking',
  '--disable-component-update', '--disable-extensions', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', ...gpuFlags, '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1', '--unsafely-treat-insecure-origin-as-secure=' + origin,
  '--user-data-dir=' + profile, 'about:blank'], { windowsHide: mode !== 'preview', stdio: 'ignore' });
let cdp;
const record = { label, url, pilot: pilot.id, direction, revision, build, observationSeconds, captures: [], errors: [] };
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  const targets = await cdp.call('Target.getTargets');
  const page = targets.targetInfos.find(t => t.type === 'page');
  const { sessionId } = await cdp.call('Target.attachToTarget', { targetId: page.targetId, flatten: true });
  cdp.on('Runtime.exceptionThrown', p => record.errors.push(p.exceptionDetails?.exception?.description ?? 'exception'));
  await cdp.call('Runtime.enable', {}, sessionId);
  await cdp.call('Page.enable', {}, sessionId);
  await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
  if (mode !== 'preview')
    await cdp.call('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
  const js = expression => evaluate(cdp, expression, sessionId);
  async function ready() {
    await poll(async () => {
      if (await js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false))
        throw new Error('Reach load error ' + record.errors.join('\n'));
      return js(`Boolean(window.__reachTiming && window.__reachReadiness && window.__reachReadiness.snapshot()
        .some(s => s.subject === 'startup-programs' && s.milestones['program-ready'] !== undefined))`).catch(() => false);
    }, label + ' startup readiness', 120000);
  }
  const state = () => js(`(() => { const s = __reachTiming.inspect(); return { phase: s.phase, recipe: s.recipe ?? null,
    route: s.route ?? null, observationTurn: s.observationTurn ?? 0, saved: s.savedTiming?.recipe ?? null }; })()`);
  const shot = async (name, extra = {}) => capture(name, extra);
  let index = 0;
  async function capture(name, extra = {}) {
    if (settle > 0 && build !== 'baseline') await delay(settle);
    await js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))');
    const { data } = await cdp.call('Page.captureScreenshot', { format: 'jpeg', quality: 90 }, sessionId);
    const file = `${String(index++).padStart(2, '0')}-${name}.jpg`;
    await writeFile(resolve(output, file), Buffer.from(data, 'base64'));
    const links = await js('window.__s2probe ? window.__s2probe.links : null');
    record.captures.push({ name, file, state: await state(), links, ...extra });
    console.log(label, name, JSON.stringify(record.captures.at(-1).state.phase));
  }
  await cdp.call('Page.navigate', { url }, sessionId);
  await ready();
  if (mode === 'reveal') {
    // Real-time playback from the restored predecessor departure into the pilot's cruise, without seeks
    // or holds: records phase transitions and readiness on one performance.now() clock, so preparation
    // (the irregular nucleus, stellar and lensing programs) can be compared with the cruise it precedes.
    record.timeline = [];
    let last = '';
    const started = Date.now();
    while (Date.now() - started < 120000) {
      const now = await js(`(() => { const p = __reachTiming.inspect().phase; return { t: performance.now(), kind: p.kind,
        shot: p.shot ?? null, elapsed: p.elapsed ?? 0, duration: p.duration ?? 0 }; })()`);
      const key = now.kind + (now.shot ?? '');
      if (key !== last) { record.timeline.push(now); console.log(label, 'phase', key, now.t.toFixed(0)); last = key; }
      // Preparation is requested from departure; 15 s of real cruise shows it completing (the cruise is ~10 min).
      if (now.kind === 'cruise' && now.elapsed > 15) break;
      await delay(100);
    }
    await shot('reveal-check');
    record.readiness = await js('window.__reachReadiness.snapshot()');
    record.links = await js('window.__s2probe.links');
    const slow = await js('window.__s2probe.slow');
    record.slowLinkCalls = slow.filter(c => /link|getProgramParameter/.test(c.name)).length;
    throw Object.assign(new Error('reveal-done'), { done: true });
  }
  if (build === 'baseline') {
    // Universe 3b946ea has only boundary seeks: capture the sequence start and every phase or shot
    // boundary through departure. Frames run in real time between seeks (no hold in that build).
    await js('__reachTiming.seekNext()');
    await js('__reachTiming.seekNext()');
    await shot('demo-start');
    for (let i = 0; i < 12; i++) {
      const phase = (await js('__reachTiming.seekNext().phase'));
      await shot(phase.kind === 'binary' ? phase.shot : phase.kind);
      if (phase.kind === 'departure') break;
    }
    record.readiness = await js('window.__reachReadiness ? window.__reachReadiness.snapshot() : null');
    record.links = await js('window.__s2probe.links');
    throw Object.assign(new Error('baseline-done'), { done: true });
  }
  await js('__reachTiming.hold(true)');
  record.startupLinks = await js('window.__s2probe.links');
  // Departure from the D-H predecessor, then the ordinary cruise, then the authored sequence.
  await js('__reachTiming.seekNext()');
  await js('__reachTiming.seekNext()');
  let clock = 0;
  const seekTo = async seconds => { if (seconds > clock) await js(`__reachTiming.seek(${seconds - clock})`); clock = Math.max(clock, seconds); };
  const stops = [...Object.entries(pilot.points).map(([name, t]) => [name, t]),
    ...(dwell ? Object.entries(OBSERVATION).map(([name, f]) => [name, pilot.demo + (f < 0
      ? observationSeconds - pilot.demo + f : f * (observationSeconds - pilot.demo))]) : []),
    ...Object.entries(DEPARTURE).map(([name, s]) => [name, (dwell ? observationSeconds : pilot.demo) + s])];
  if (mode === 'preview') {
    const at = option('at', 'demo-start');
    const target = stops.find(([name]) => name === at);
    if (!target) throw new Error('--at must be one of: ' + stops.map(([name]) => name).join(', '));
    await seekTo(target[1]);
    await js('__reachTiming.hold(false)');
    console.log(`Preview ${label} at ${at} (${target[1]} s into the authored visit). Close the window to finish.`);
    await new Promise(done => browser.once('exit', done));
  } else {
    for (const [name, t] of stops) {
      await seekTo(t);
      await shot(name, { visitSeconds: t });
      if (restoreCheck && ['shot-2', 'cross-to-b', 'strong-lensing', 'middle'].includes(name)) {
        // Representative cold restore from the saved checkpoint (page reload in the same profile).
        const before = record.captures.at(-1).state;
        await js('__reachTiming.hold(false)');
        await cdp.call('Page.reload', {}, sessionId);
        await ready();
        await js('__reachTiming.hold(true)');
        await shot(name + '-restored', { restoredFrom: before.phase });
        // The reloaded page ran briefly before the hold; continue from its authoritative clock.
        const { phase } = record.captures.at(-1).state;
        const shotStart = Object.values(pilot.points).filter(t => t <= clock).length && phase.kind === 'binary'
          ? clock - before.phase.elapsed : 0;
        clock = phase.kind === 'dwell' ? pilot.demo + phase.elapsed
          : phase.kind === 'binary' ? shotStart + phase.elapsed : phase.elapsed;
      }
    }
    record.readiness = await js('window.__reachReadiness.snapshot()');
    record.links = await js('window.__s2probe.links');
    record.compiles = await js('window.__s2probe.compiles');
    const slow = await js('window.__s2probe.slow');
    record.slowLinkCalls = slow.filter(c => /link|getProgramParameter/.test(c.name)).length;
  }
} catch (error) {
  if (!error.done) throw error;
} finally {
  await writeFile(resolve(output, 'record.json'), JSON.stringify(record, null, 1));
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
