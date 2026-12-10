// Stage 04A review: reproducible headless development captures, motion clips, a cold-restore readiness
// timeline, and an owner preview window (the only visible mode).
//
//   node review.mjs capture <subject> [--set hud|tour|confirm] [--direction outbound|inbound]
//                   [--revision 1|2|3] [--build stage04a|stage03] [--observation 554] [--size 1280x720] [--restore]
//   node review.mjs motion <subject> --at <point> [--seconds 12] [--fps 4] [...]   (real time from a held seek)
//   node review.mjs coldrestore 67p [--at middle] [...]   (reload inside the dwell; readiness timeline, no hold)
//   node review.mjs preview <subject> [--at <point>] [...]   (visible Edge window; owner invocation only)
//
// <subject> is 67p, alpha, sgra (authored pilots) or ordinary (star:c29786, a sustained ordinary encounter).
// Builds: stage04a = this stage's candidate bundle; stage03 = the Stage 03 candidate bundle (HUD "before").
// Revision 1 is accepted, 2 the Stage 03 candidate, 3 the Stage 04A Alpha candidate. All runs use the
// isolated D-H timing bundle on http://reach-astronomy.example in a disposable Edge profile that is deleted
// on exit: nothing touches the installed screensaver, owner WebView2 data or the owner journey. A dwell
// needs an approved endpoint, so authored runs use the separate review route with a synthetic approval
// for the selected revision only (`reachEndpointReview`). Stills are taken with the voyage held.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage04a');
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
const [mode, subjectName] = args;
const subject = SUBJECTS[subjectName];
if (!['capture', 'motion', 'coldrestore', 'preview'].includes(mode) || !subject)
  throw new Error('usage: review.mjs capture|motion|coldrestore|preview 67p|alpha|sgra|ordinary [options]');
const direction = option('direction', 'outbound');
const revision = Number(option('revision', subject.recipeId ? (subjectName === 'alpha' ? '3' : '2') : '1'));
const build = option('build', 'stage04a');
const observationSeconds = Number(option('observation', '554'));
const [WIDTH, HEIGHT] = option('size', '1280x720').split('x').map(Number);
const settle = Number(option('settle', '3000'));
const set = option('set', 'tour');
const restoreCheck = args.includes('--restore');
const channel = revision === 3 ? 'candidate-04a' : revision === 2 ? 'candidate' : null;
if (!['outbound', 'inbound'].includes(direction) || ![1, 2, 3].includes(revision)
  || (revision === 3 && (subjectName !== 'alpha' || build !== 'stage04a')) || !['stage04a', 'stage03'].includes(build))
  throw new Error('direction outbound|inbound; revision 1|2|3 (3: alpha, stage04a build only); build stage04a|stage03');
const recipeKey = subject.recipeId && subject.recipeId + '@' + revision;
const dwell = subject.recipeId !== null;
const label = [mode === 'capture' ? set : mode, subjectName, direction, build, 'r' + revision, option('tag', '')].filter(Boolean).join('-');
const output = resolve(artifacts, 'review', label);
await mkdir(output, { recursive: true });

// Observation points, in seconds from the start of the visit (demonstration start).
const D = subject.demo, W = observationSeconds - D;
function tourPoints() {
  // Mirrors alphaTourPlan for one cycle (src/reach/recipes/AlphaBinaryTourR3.ts); the capture records the
  // segment the page reports, so a mismatch is visible in record.json.
  const hold = (W - 172) / 2;
  const at = { 'to-a': [0, 42], 'alpha-a': [42, 42 + hold], 'cross-to-b': [42 + hold, 114 + hold],
    'alpha-b': [114 + hold, 114 + 2 * hold], 'to-overview': [114 + 2 * hold, 156 + 2 * hold], overview: [156 + 2 * hold, W] };
  const f = (name, x) => D + at[name][0] + x * (at[name][1] - at[name][0]);
  return { 'demo-final': D - 0.1, 'join-after': D + 0.5, 'to-a': f('to-a', 0.5), 'alpha-a-early': f('alpha-a', 0.1),
    'alpha-a': f('alpha-a', 0.5), 'alpha-a-late': f('alpha-a', 0.95), 'cross-25': f('cross-to-b', 0.25),
    'cross-50': f('cross-to-b', 0.5), 'cross-75': f('cross-to-b', 0.75), 'alpha-b': f('alpha-b', 0.5),
    'to-overview': f('to-overview', 0.5), overview: f('overview', 0.5), 'dwell-final': observationSeconds - 0.1,
    'departure-2s': observationSeconds + 2 };
}
const POINTS = {
  hud: dwell ? { demonstration: subject.shot, observation: D + W / 2, 'observation-ending': observationSeconds - 4,
    'departure-2s': observationSeconds + 2 } : { observation: W / 2 + D, 'observation-ending': observationSeconds - 4,
    'departure-2s': observationSeconds + 2 },
  tour: subjectName === 'alpha' && revision === 3 ? tourPoints()
    : { 'demo-final': D - 0.1, 'join-after': D + 0.5, early: D + 0.1 * W, middle: D + 0.5 * W, late: D + 0.9 * W,
      'dwell-final': observationSeconds - 0.1, 'departure-2s': observationSeconds + 2 },
  confirm: { 'demo-start': 0, 'strong-lensing': 68, 'demo-final': D - 0.1, 'join-after': D + 0.5, early: D + 0.1 * W,
    middle: D + 0.5 * W, late: D + 0.9 * W, 'dwell-final': observationSeconds - 0.1, 'departure-2s': observationSeconds + 2 },
};

const config = structuredClone(defaults);
config.revision = 'r04s04a-review-' + subjectName;
for (const ruleSet of Object.values(config.ruleSets))
  (ruleSet.destinationOverrides ??= {})[subject.id] = { observationSeconds: [observationSeconds, observationSeconds] };
const configText = JSON.stringify(config);
const dist = resolve(root, build === 'stage03' ? 'artifacts/v17-remediation04-stage03/app-candidate/dist' : 'artifacts/v17-remediation04-stage04a/app-candidate/dist');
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
  + `&reachAstronomicalToken=${subject.token}&reachAstronomicalDirection=${direction}`
  + (dwell ? `&reachEndpointReview=${recipeKey}` : '') + (channel ? '&reachRecipeChannel=' + channel : '');
const url = `${origin}/index.html?${query}`;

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
const record = { label, url, subject: subject.id, direction, revision, build, observationSeconds, captures: [], errors: [] };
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
  if (!visible) await cdp.call('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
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
    segment: s.observationSegment ?? null, observationTurn: s.observationTurn ?? 0,
    hud: document.getElementById('reach-countdown')?.textContent ?? null }; })()`);
  let index = 0;
  async function shot(name, extra = {}, wait = settle) {
    if (wait > 0) await delay(wait);
    await js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))');
    const { data } = await cdp.call('Page.captureScreenshot', { format: mode === 'capture' ? 'png' : 'jpeg', quality: 90 }, sessionId);
    const file = `${String(index++).padStart(2, '0')}-${name}.${mode === 'capture' ? 'png' : 'jpg'}`;
    await writeFile(resolve(output, file), Buffer.from(data, 'base64'));
    record.captures.push({ name, file, state: await state(), ...extra });
    const s = record.captures.at(-1).state;
    console.log(label, name, s.phase.kind, s.segment ?? '', JSON.stringify(s.hud));
  }
  await cdp.call('Page.navigate', { url }, sessionId);
  await ready();
  await js('__reachTiming.hold(true)');
  record.startupLinks = await js('window.__s2probe.links');
  // Predecessor departure -> cruise (mid-cruise HUD still) -> visit start.
  await js('__reachTiming.seekNext()');
  if (mode === 'capture' && set === 'hud') {
    await js('__reachTiming.seek(300)');
    await shot('cruise');
  }
  await js('__reachTiming.seekNext()');
  let clock = 0;
  const seekTo = async seconds => { if (seconds > clock) await js(`__reachTiming.seek(${seconds - clock})`); clock = Math.max(clock, seconds); };
  const points = Object.entries(POINTS[set] ?? POINTS.tour).sort((a, b) => a[1] - b[1]);
  const pointAt = name => {
    const all = { ...POINTS.hud, ...POINTS.tour, ...(subjectName === 'sgra' ? POINTS.confirm : {}) };
    if (!(name in all)) throw new Error('--at must be one of: ' + Object.keys(all).join(', '));
    return all[name];
  };
  if (mode === 'preview') {
    const at = option('at', 'join-after');
    await seekTo(pointAt(at));
    await js('__reachTiming.hold(false)');
    console.log(`Preview ${label} at ${at}. Close the window to finish.`);
    await new Promise(done => browser.once('exit', done));
  } else if (mode === 'motion') {
    // Real-time playback from a held seek: a short clip of frames at a fixed real-time interval.
    const at = option('at', 'cross-25');
    const seconds = Number(option('seconds', '12')), fps = Number(option('fps', '4'));
    await seekTo(pointAt(at));
    await delay(settle);
    await js('__reachTiming.hold(false)');
    const started = Date.now();
    for (let k = 0; k < seconds * fps; k++) {
      await delay(Math.max(0, started + k * 1000 / fps - Date.now()));
      await shot(at + '-' + String(k).padStart(3, '0'), { realSeconds: (Date.now() - started) / 1000 }, 0);
    }
    record.clip = { at, seconds, fps };
  } else if (mode === 'coldrestore') {
    // Reload inside the dwell and let it run in real time (no hold): the readiness timeline shows when the
    // observation is framed, when its resources become ready and attached, and when they are visible.
    const at = option('at', 'middle');
    await seekTo(pointAt(at));
    await shot('before-reload');
    await js('__reachTiming.hold(false)');
    const navigated = Date.now();
    await cdp.call('Page.reload', {}, sessionId);
    record.timeline = [];
    const end = Date.now() + 16000;
    let frame = 0;
    while (Date.now() < end) {
      const snap = await js(`(() => { if (!window.__reachReadiness) return null; const t = performance.now();
        return { t, subjects: window.__reachReadiness.snapshot().filter(s => /^(observation:|irregular:|startup-programs)/.test(s.subject))
          .map(s => ({ subject: s.subject, milestones: s.milestones, notes: s.notes })) }; })()`).catch(() => null);
      if (snap) record.timeline.push({ wallMs: Date.now() - navigated, ...snap });
      if (snap && frame < 8 && Date.now() - navigated >= [1500, 3000, 4500, 6000, 7500, 9000, 11000, 14000][frame]) {
        await shot('restored-' + ((Date.now() - navigated) / 1000).toFixed(1) + 's', { wallMs: Date.now() - navigated }, 0);
        frame++;
      }
      await delay(100);
    }
    record.readiness = await js('window.__reachReadiness.snapshot()');
  } else {
    for (const [name, t] of points) {
      await seekTo(t);
      await shot(name, { visitSeconds: t });
      if (restoreCheck && ['alpha-a', 'cross-50', 'middle'].includes(name)) {
        const before = record.captures.at(-1).state;
        await js('__reachTiming.hold(false)');
        await cdp.call('Page.reload', {}, sessionId);
        await ready();
        await js('__reachTiming.hold(true)');
        await shot(name + '-restored', { restoredFrom: before.phase });
        const { phase } = record.captures.at(-1).state;
        clock = phase.kind === 'dwell' ? D + phase.elapsed : phase.elapsed;
      }
    }
  }
  record.readiness ??= await js('window.__reachReadiness.snapshot()');
  record.links = await js('window.__s2probe.links');
  const slow = await js('window.__s2probe.slow');
  record.slowLinkCalls = slow.filter(c => /link|getProgramParameter/.test(c.name)).length;
} finally {
  await writeFile(resolve(output, 'record.json'), JSON.stringify(record, null, 1));
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
