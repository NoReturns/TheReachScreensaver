// Stage 04A-R review: headless development captures and motion clips of the 67P revision 3 and Alpha
// revision 3 candidates, initial-scene readiness cold-start measurements, and an owner preview window
// (the only visible mode). Derived from remediation04-stage04a/review.mjs; the Stage 04A tool is unchanged.
//
//   node review.mjs capture <subject> [--set tour|hud|budget] [--direction outbound|inbound] [--revision 1|2|3]
//                   [--build stage04a-r|stage04a] [--observation 360] [--size 1280x720] [--tag name]
//   node review.mjs motion <subject> --at <point> [--seconds 12] [--fps 4] [...]   (real time from a held seek)
//   node review.mjs coldrestore <subject> [--at middle] [--readiness] [--worker delay:<ms>|missing]
//                   [--panorama primary|follower] [...]   (reload in place; startup and readiness timeline)
//   node review.mjs embedded [--readiness]   (the web side of the Settings embedded preview: 152x112, no
//                   timing host, exactly the host's start URL; with --readiness the page must refuse)
//   node review.mjs preview <subject> [--at <point>] [--reload] [--readiness] [...]   (visible Edge window; owner invocation only)
//
// <subject>: 67p, alpha, sgra (authored pilots) or ordinary (star:c29786, a sustained ordinary encounter).
// Revisions: 1 accepted; 2 Stage 03 candidate; 3 = comet-67p@3 (Stage 04A-R) or alpha-binary@3 (Stage 04A),
// both on channel candidate-04a-r. Every run uses the isolated D-H timing bundle on
// http://reach-astronomy.example in a disposable Edge profile deleted on exit: nothing touches the installed
// screensaver, owner WebView2 data or the owner journey. A dwell needs an approved endpoint, so authored runs
// use the separate review route with a synthetic approval for the selected revision only.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage04a-r');
const edge = process.env.STAGE04A_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(root, 'DeveloperTools/remediation04-stage02/probe.js'), 'utf8');
const defaults = JSON.parse(readFileSync(resolve(root, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.ktx2': 'image/ktx2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.bin': 'application/octet-stream' };

const SUBJECTS = {
  '67p': { id: 'comet-67p', token: 230, recipeId: 'comet-67p', demo: 52, shot: 21.84 },
  alpha: { id: 'alpha-centauri-ab', token: 48, recipeId: 'alpha-binary', demo: 88, shot: 19 },
  sgra: { id: 'sgra', token: 81, recipeId: 'sagittarius-a', demo: 136, shot: 68 },
  ordinary: { id: 'star:c29786', token: 52, recipeId: null, demo: 0, shot: 0 },
};
const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const mode = args[0];
const subjectName = mode === 'embedded' ? 'ordinary' : args[1];
const subject = SUBJECTS[subjectName];
if (!['capture', 'motion', 'coldrestore', 'embedded', 'preview'].includes(mode) || !subject)
  throw new Error('usage: review.mjs capture|motion|coldrestore|preview 67p|alpha|sgra|ordinary [options] | embedded');
const direction = option('direction', 'outbound');
const revision = Number(option('revision', subject.recipeId ? (subjectName === 'sgra' ? '2' : '3') : '1'));
const build = option('build', 'stage04a-r');
const observationSeconds = Number(option('observation', '360'));
const [WIDTH, HEIGHT] = (mode === 'embedded' ? '152x112' : option('size', '1280x720')).split('x').map(Number);
const settle = Number(option('settle', '3000'));
const set = option('set', 'tour');
const readinessGate = args.includes('--readiness');
const worker = option('worker', null);
const panorama = option('panorama', null);
const channel = revision === 3 ? 'candidate-04a-r' : revision === 2 ? 'candidate' : null;
if (!['outbound', 'inbound'].includes(direction) || ![1, 2, 3].includes(revision)
  || (revision === 3 && !['67p', 'alpha'].includes(subjectName)) || !['stage04a-r', 'stage04a-r-closeout', 'stage04a'].includes(build)
  || (build === 'stage04a' && (revision === 3 && subjectName === '67p' || readinessGate))
  || (worker !== null && !/^(delay:\d+|missing)$/.test(worker)) || (panorama !== null && !['primary', 'follower'].includes(panorama)))
  throw new Error('bad options: revision 3 = 67p|alpha (67p and --readiness need the stage04a-r build); --worker delay:<ms>|missing; --panorama primary|follower');
const recipeKey = subject.recipeId && subject.recipeId + '@' + revision;
const dwell = subject.recipeId !== null;
const label = [mode === 'capture' ? set : mode, mode === 'embedded' ? null : subjectName, mode === 'embedded' ? null : direction,
  build, mode === 'embedded' ? null : 'r' + revision, readinessGate ? 'gate' : 'control', worker?.replace(':', '-'), panorama,
  option('tag', '')].filter(Boolean).join('-');
const output = resolve(artifacts, 'review', label);
await mkdir(output, { recursive: true });

// Observation points, in seconds from the start of the visit (demonstration start).
const D = subject.demo, W = observationSeconds - D;
const POINTS = {
  hud: dwell ? { demonstration: subject.shot, observation: D + W / 2, 'observation-ending': observationSeconds - 4,
    'departure-2s': observationSeconds + 2 } : { observation: W / 2 + D, 'observation-ending': observationSeconds - 4,
    'departure-2s': observationSeconds + 2 },
  tour: { 'demo-final': D - 0.1, 'join-after': D + 0.5, early: D + 0.1 * W, middle: D + 0.5 * W, late: D + 0.9 * W,
    'dwell-final': observationSeconds - 0.1, 'departure-0s': observationSeconds + 0.05, 'departure-2s': observationSeconds + 2,
    'departure-6s': observationSeconds + 6, 'departure-9s': observationSeconds + 9.5 },
};
const pointAt = name => {
  const all = { ...POINTS.hud, ...POINTS.tour };
  if (!(name in all)) throw new Error('--at must be one of: ' + Object.keys(all).join(', '));
  return all[name];
};

const config = structuredClone(defaults);
config.revision = 'r04s04a-r-review-' + subjectName + '-' + observationSeconds;
for (const ruleSet of Object.values(config.ruleSets))
  (ruleSet.destinationOverrides ??= {})[subject.id] = { observationSeconds: [observationSeconds, observationSeconds] };
const configText = JSON.stringify(config);
const dist = resolve(root, `artifacts/v17-remediation04-${build}/app-candidate/dist`);
// Fault injection for the readiness candidate: delay or withhold the irregular-shape worker script.
let workerRequests = 0;
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/__reach_timing/config.json') {
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(configText);
    return;
  }
  if (worker && /\/assets\/worker-[^/]+\.js$/.test(path)) {
    workerRequests++;
    if (worker === 'missing') { response.writeHead(404).end(); return; }
    await delay(Number(worker.slice(6)));
  }
  const file = resolve(dist, '.' + decodeURIComponent(path));
  if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size,
    'Cache-Control': 'no-store' });
  createReadStream(file).pipe(response);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://reach-astronomy.example:' + server.address().port;
const query = mode === 'embedded'
  // The Settings embedded preview loads the host's start URL with no development parameters (PreviewHost.cs).
  ? 'reach=1&reachReadiness=1' + (readinessGate ? '&reachInitialReadiness=1' : '')
  : 'reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power'
    + `&reachAstronomicalToken=${subject.token}&reachAstronomicalDirection=${direction}`
    + (dwell ? `&reachEndpointReview=${recipeKey}` : '') + (channel ? '&reachRecipeChannel=' + channel : '')
    + (readinessGate ? '&reachInitialReadiness=1' : '');
const url = `${origin}/index.html?${query}`;
// A simulated two-display panorama contract (this display is the left one), injected as the host does.
const panoramaScript = panorama && `window.__reachPanorama = ${JSON.stringify({ schema: 1, sessionId: '0123456789abcdef0123456789abcdef',
  isPrimaryDisplay: panorama === 'primary', monitorBounds: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
  virtualDesktopBounds: { x: 0, y: 0, width: 2 * WIDTH, height: HEIGHT }, viewportOffsetX: 0, viewportOffsetY: 0,
  viewportWidth: WIDTH, viewportHeight: HEIGHT, totalPanoramaWidth: 2 * WIDTH, totalPanoramaHeight: HEIGHT, devicePixelRatio: 1 })};`;

const profile = await mkdtemp(resolve(artifacts, 'edge-review-profile-'));
const visible = mode === 'preview';
const browser = spawn(edge, [...(visible ? [`--window-size=${WIDTH},${HEIGHT + 90}`, '--new-window'] : ['--headless=new']),
  '--no-first-run', '--no-proxy-server', '--no-default-browser-check', '--disable-background-networking',
  '--disable-component-update', '--disable-extensions', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1', '--unsafely-treat-insecure-origin-as-secure=' + origin,
  '--user-data-dir=' + profile, 'about:blank'], { windowsHide: !visible, stdio: 'ignore' });
let cdp;
const record = { label, url, subject: subject.id, direction, revision, build, observationSeconds, readinessGate, worker,
  panorama, captures: [], errors: [] };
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
  if (panoramaScript) await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: panoramaScript }, sessionId);
  if (!visible) await cdp.call('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
  const js = expression => evaluate(cdp, expression, sessionId);
  const loadError = () => js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false);
  async function started(timing = true) {
    await poll(async () => {
      if (await loadError()) throw new Error('Reach load error ' + record.errors.join('\n'));
      return js(`Boolean(${timing ? 'window.__reachTiming &&' : ''} window.__reachReadiness && document.getElementById('loader')?.classList.contains('done'))`).catch(() => false);
    }, label + ' startup', 120000);
  }
  const state = () => js(`(() => { const s = __reachTiming.inspect(); return { phase: s.phase, recipe: s.recipe ?? null,
    segment: s.observationSegment ?? null, observationTurn: s.observationTurn ?? 0,
    hud: document.getElementById('reach-countdown')?.textContent ?? null }; })()`);
  let index = 0;
  async function shot(name, extra = {}, wait = settle, withState = true) {
    if (wait > 0) await delay(wait);
    await js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))');
    const { data } = await cdp.call('Page.captureScreenshot', { format: mode === 'capture' ? 'png' : 'jpeg', quality: 90 }, sessionId);
    const file = `${String(index++).padStart(2, '0')}-${name}.${mode === 'capture' ? 'png' : 'jpg'}`;
    await writeFile(resolve(output, file), Buffer.from(data, 'base64'));
    record.captures.push({ name, file, state: withState ? await state().catch(() => null) : null, ...extra });
    const s = record.captures.at(-1).state;
    console.log(label, name, s?.phase?.kind ?? '', JSON.stringify(s?.hud ?? ''));
  }
  // Startup metrics of the current document, all on its own performance clock (0 = navigation start).
  const startupMetrics = () => js(`(() => {
    const snap = window.__reachReadiness.snapshot();
    const get = (s, m) => snap.find(x => x.subject === s)?.milestones[m] ?? null;
    const notes = s => snap.find(x => x.subject === s)?.notes ?? null;
    const frames = window.__s2probe.frames;
    const starts = []; for (let i = 0; i < frames.length; i += 3) starts.push(frames[i]);
    const first = starts[0] ?? null;
    const begin = get('startup-programs', 'program-ready');
    const irregular = snap.filter(x => x.subject.startsWith('irregular:'));
    const observation = snap.filter(x => x.subject.startsWith('observation:'));
    const lensing = snap.filter(x => x.subject.startsWith('lensing:'));
    const after = first === null ? [] : starts.filter(t => t >= first + 1000);
    const gaps = after.slice(1).map((t, i) => t - after[i]).sort((a, b) => a - b);
    const q = p => gaps.length ? +gaps[Math.min(gaps.length - 1, Math.floor(p * gaps.length))].toFixed(1) : null;
    const slow = window.__s2probe.slow.filter(c => /link|getProgramParameter/.test(c.name));
    return {
      initialLoadingMs: begin, startupReason: notes('startup-programs')?.reason ?? null,
      startupWaitMs: notes('startup-programs')?.waitMs ?? null,
      initialScene: snap.find(x => x.subject === 'initial-scene') ?? null,
      firstCompletedFrameMs: first,
      essentialReadyMs: Math.max(...[...irregular.map(x => x.milestones['program-ready'] ?? Infinity),
        ...(snap.some(x => x.subject === 'lensing-program') ? [get('lensing-program', 'program-ready') ?? Infinity] : [])], -Infinity),
      irregular: irregular.map(x => ({ subject: x.subject, milestones: x.milestones, notes: x.notes })),
      lensing: lensing.map(x => ({ subject: x.subject, milestones: x.milestones })),
      lensingProgram: snap.find(x => x.subject === 'lensing-program')?.milestones ?? null,
      observation: observation.map(x => ({ subject: x.subject, milestones: x.milestones })),
      firstCompleteVisibleEncounterMs: observation.map(x => x.milestones.visible).find(v => v !== undefined)
        ?? lensing.map(x => x.milestones['first-visible']).find(v => v !== undefined) ?? null,
      inSession: { frames: after.length, p50IntervalMs: q(0.5), p95IntervalMs: q(0.95), maxIntervalMs: q(1),
        over50ms: gaps.filter(g => g > 50).length },
      slowLinkCallsAfterFirstFrame: first === null ? null : slow.filter(c => c.at >= first).length,
      slowLinkCallsTotal: slow.length,
    };
  })()`);

  if (mode === 'embedded') {
    await cdp.call('Page.navigate', { url }, sessionId);
    if (readinessGate) {
      // The candidate must refuse outside the isolated timing host: the preview can never activate it.
      await poll(async () => (await loadError()) || record.errors.length > 0, 'expected refusal', 60000);
      record.refused = true;
      await shot('refused', {}, 1000, false);
    } else {
      await started(false);
      await delay(5000);
      await shot('embedded-preview', {}, 0, false);
      record.metrics = await startupMetrics();
      if (record.metrics.initialScene !== null) throw new Error('initial-scene gate active in the embedded preview');
    }
  } else if (mode === 'coldrestore' && panorama === 'follower') {
    // A follower has no voyage of its own: record only whether the gate engaged and its startup timing.
    await cdp.call('Page.navigate', { url }, sessionId);
    await started(false);
    await delay(3000);
    record.metrics = await startupMetrics();
    if (record.metrics.initialScene !== null) throw new Error('initial-scene gate active on a follower');
  } else {
    await cdp.call('Page.navigate', { url }, sessionId);
    await started();
    await js('__reachTiming.hold(true)');
    record.startup = await startupMetrics();
    // Predecessor departure -> cruise -> visit start: an ordinary in-session arrival (the gate must not act).
    await js('__reachTiming.seekNext()');
    await js('__reachTiming.seekNext()');
    let clock = 0;
    const seekTo = async seconds => { if (seconds > clock) await js(`__reachTiming.seek(${seconds - clock})`); clock = Math.max(clock, seconds); };
    if (mode === 'preview') {
      const at = option('at', 'join-after');
      await seekTo(pointAt(at));
      await js('__reachTiming.hold(false)');
      // --reload: reload in place after the seek, so the owner sees the cold start of the saved scene
      // (with --readiness, the gated first frame; without it, the control).
      if (args.includes('--reload')) { await delay(1000); await cdp.call('Page.reload', {}, sessionId); }
      console.log(`Preview ${label} at ${at}${args.includes('--reload') ? ', reloaded' : ''}. Close the window to finish.`);
      await new Promise(done => browser.once('exit', done));
    } else if (mode === 'motion') {
      const at = option('at', 'join-after');
      const seconds = Number(option('seconds', '12')), fps = Number(option('fps', '4'));
      await seekTo(pointAt(at));
      await delay(settle);
      await js('__reachTiming.hold(false)');
      const t0 = Date.now();
      for (let k = 0; k < seconds * fps; k++) {
        await delay(Math.max(0, t0 + k * 1000 / fps - Date.now()));
        await shot(at + '-' + String(k).padStart(3, '0'), { realSeconds: (Date.now() - t0) / 1000 }, 0);
      }
      record.clip = { at, seconds, fps };
    } else if (mode === 'coldrestore') {
      const at = option('at', 'middle');
      await seekTo(pointAt(at));
      record.inSessionArrivalInitialScene = (await startupMetrics()).initialScene;
      await shot('before-reload');
      const before = record.captures.at(-1).state;
      await js('__reachTiming.hold(false)');
      const navigated = Date.now();
      await cdp.call('Page.reload', {}, sessionId);
      const shots = [1000, 2500, 4000, 6000, 9000, 12000];
      let k = 0;
      const end = Date.now() + 16000;
      while (Date.now() < end) {
        const live = await js('Boolean(window.__reachTiming)').catch(() => false);
        if (live && k < shots.length && Date.now() - navigated >= shots[k]) {
          await shot('restored-' + ((Date.now() - navigated) / 1000).toFixed(1) + 's', { wallMs: Date.now() - navigated }, 0);
          k++;
        }
        await delay(100);
      }
      record.metrics = await startupMetrics();
      record.restoredFrom = before?.phase ?? null;
      record.restoredState = await state();
      record.workerRequests = workerRequests;
    } else {
      for (const [name, t] of Object.entries(POINTS[set] ?? POINTS.tour).sort((a, b) => a[1] - b[1])) {
        await seekTo(t);
        await shot(name, { visitSeconds: t });
      }
    }
  }
  record.links = await js('window.__s2probe.links').catch(() => null);
} finally {
  await writeFile(resolve(output, 'record.json'), JSON.stringify(record, null, 1));
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
