// Stage 02 full-app readiness and frame-cadence evidence (headless Edge, disposable profiles).
// Usage: node app-perf.mjs <scenario> [--builds baseline,candidate] [--trials N] [--warm N]
//        [--gpu d3d11|swiftshader] [--size 1280x720] [--tag name]
// Each trial launches a NEW Edge process with a NEW profile (cold shader caches). --warm N then
// reloads the same page N times in that process (same-process warm reload, as Stage 3B).
// Each build gets its own Edge process per trial; build order alternates between trials.
// Output: artifacts/v17-remediation04-stage02/perf/<scenario><tag>/<build>-t<trial>-<run>.json
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';
import { SCENARIOS } from './scenarios.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage02');
const edge = process.env.STAGE02_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(import.meta.dirname, 'probe.js'), 'utf8');
const defaults = JSON.parse(readFileSync(resolve(root, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.ktx2': 'image/ktx2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.bin': 'application/octet-stream' };

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const name = args[0];
const scenario = SCENARIOS[name];
if (!scenario) throw new Error('Scenarios: ' + Object.keys(SCENARIOS).join(', '));
const builds = option('builds', 'baseline,candidate').split(',');
const trials = Number(option('trials', '1'));
const warm = Number(option('warm', '0'));
const gpu = option('gpu', 'd3d11');
const [WIDTH, HEIGHT] = option('size', scenario.size ?? '1280x720').split('x').map(Number);
const tag = option('tag', '');
const output = resolve(artifacts, 'perf', name + (tag ? '-' + tag : ''));
await mkdir(output, { recursive: true });

/** Fixture-only timing configuration: the packaged defaults plus directed-leg durations. */
function timingConfig() {
  if (!scenario.legs) return null;
  const config = structuredClone(defaults);
  config.revision = 'r04s02-fixture-' + name;
  for (const ruleSet of Object.values(config.ruleSets)) {
    ruleSet.directedLegOverrides ??= {};
    for (const [leg, value] of Object.entries(scenario.legs))
      ruleSet.directedLegOverrides[leg] = { kind: value.kind ?? 'ordinary', travelSeconds: value.seconds,
        reason: 'Stage 02 bounded preparation fixture (development only).' };
  }
  return JSON.stringify(config);
}
const config = timingConfig();

const servers = {};
for (const build of builds) {
  const dist = resolve(artifacts, `app-${build}/dist`);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/__reach_timing/config.json') {
      if (!config) { response.writeHead(204, { 'Cache-Control': 'no-store' }).end(); return; }
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(config);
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

function stats(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const at = p => sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  return { n: values.length, mean: +mean.toFixed(2), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: sorted.at(-1) };
}

/** Summarize the probe: draw-bearing intervals, callback cost, worst gaps with their slow calls. */
function summarize(data, windows) {
  const starts = [], costs = [];
  for (let i = 0; i < data.frames.length; i += 3) { starts.push(data.frames[i]); costs.push(data.frames[i + 1]); }
  const intervals = [];
  for (let i = 1; i < starts.length; i++) intervals.push(+(starts[i] - starts[i - 1]).toFixed(3));
  const worst = intervals.map((ms, i) => ({ ms, end: starts[i + 1], start: starts[i], cost: costs[i] }))
    .sort((a, b) => b.ms - a.ms).slice(0, 5)
    .map(gap => ({ ...gap, slow: data.slow.filter(c => c.at >= gap.start - 1 && c.at <= gap.end).sort((a, b) => b.ms - a.ms).slice(0, 4) }));
  const windowed = {};
  for (const [label, [from, to]] of Object.entries(windows)) {
    const sel = [];
    const selCost = [];
    for (let i = 1; i < starts.length; i++) if (starts[i] >= from && starts[i] <= to) { sel.push(starts[i] - starts[i - 1]); selCost.push(costs[i]); }
    const gpu = [];
    for (let i = 0; i < (data.gpu ?? []).length; i += 2) if (data.gpu[i] >= from && data.gpu[i] <= to) gpu.push(data.gpu[i + 1]);
    windowed[label] = { intervals: stats(sel.map(v => +v.toFixed(3))), callback: stats(selCost), gpu: stats(gpu) };
  }
  return { frames: starts.length, intervals: stats(intervals), callback: stats(costs), worst, windowed,
    slowTotals: Object.entries(data.slow.reduce((acc, c) => { acc[c.name] = (acc[c.name] ?? 0) + c.ms; return acc; }, {}))
      .map(([k, v]) => [k, +v.toFixed(1)]).sort((a, b) => b[1] - a[1]).slice(0, 8),
    links: data.links, compiles: data.compiles, longTasks: data.long.filter(t => t.ms >= 100) };
}

async function runTrial(trial, only) {
  const profile = await mkdtemp(resolve(artifacts, 'edge-perf-profile-'));
  const gpuFlags = gpu === 'd3d11' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-extensions',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    ...gpuFlags, '--remote-debugging-port=0', '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1',
    '--unsafely-treat-insecure-origin-as-secure=' + Object.values(servers).map(s => s.origin).join(','),
    '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let cdp;
  const order = [only];
  try {
    const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
    const [port, wsPath] = endpoint.trim().split(/\r?\n/);
    cdp = await connect('ws://127.0.0.1:' + port + wsPath);
    for (const build of order) {
      const { browserContextId } = await cdp.call('Target.createBrowserContext', { disposeOnDetach: true });
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      const errors = [];
      const off = cdp.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails?.exception?.description ?? 'exception'));
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
      if (scenario.extraProbe) await cdp.call('Page.addScriptToEvaluateOnNewDocument',
        { source: readFileSync(resolve(import.meta.dirname, scenario.extraProbe), 'utf8') }, sessionId);
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
      const query = scenario.query ?? `reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=${scenario.profile ?? 'screensaver-power'}`
        + `&reachAstronomicalToken=${scenario.token}` + (scenario.arrival ? '&reachTimingArrival=1' : '')
        + (scenario.direction ? `&reachAstronomicalDirection=${scenario.direction}` : '')
        + (scenario.fault ? `&s2fault=${scenario.fault}` : '');
      const url = `${servers[build].origin}/index.html?${query}`;
      const position = order.indexOf(build) === 0 ? 'first' : 'second';
      for (let run = 0; run <= warm; run++) {
        if (run === 0) await cdp.call('Page.navigate', { url }, sessionId);
        else await cdp.call('Page.reload', {}, sessionId);
        await poll(async () => {
          const failed = await evaluate(cdp, 'document.documentElement?.classList.contains("reach-load-error")', sessionId).catch(() => false);
          if (failed) throw new Error('Reach load error ' + errors.join('\n'));
          return evaluate(cdp, 'Boolean(window.__reachTiming)', sessionId).catch(() => false);
        }, `${name}/${build} startup`, 120000);
        const log = [];
        const marks = {};
        const now = () => evaluate(cdp, 'performance.now()', sessionId);
        marks.ready = await now();
        let shot = 0;
        for (const step of scenario.steps) {
          if (Array.isArray(step) && step[0] === 'wait') { await delay(step[1] * 1000); continue; }
          if (Array.isArray(step) && step[0] === 'mark') { marks[step[1]] = await now(); continue; }
          if (Array.isArray(step) && step[0] === 'until') {
            const ok = await poll(() => evaluate(cdp, step[1], sessionId).catch(() => false), step[1], step[2] * 1000).catch(() => false);
            log.push({ at: await now(), until: step[1], ok: !!ok });
            continue;
          }
          if (Array.isArray(step) && step[0] === 'profile') {
            // CPU profile for a bounded window; summarised as top self-time functions.
            await cdp.call('Profiler.enable', {}, sessionId);
            await cdp.call('Profiler.setSamplingInterval', { interval: 200 }, sessionId);
            await cdp.call('Profiler.start', {}, sessionId);
            await delay(step[1] * 1000);
            const { profile: cpu } = await cdp.call('Profiler.stop', {}, sessionId);
            await writeFile(resolve(output, `${build}-t${trial}-r${run}.cpuprofile`), JSON.stringify(cpu));
            const self = new Map(); const dt = (cpu.endTime - cpu.startTime) / 1000 / cpu.samples.length;
            const byId = new Map(cpu.nodes.map(n => [n.id, n]));
            for (const id of cpu.samples) { const f = byId.get(id).callFrame;
              const key = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}:${f.columnNumber}`;
              self.set(key, (self.get(key) ?? 0) + dt); }
            log.push({ at: await now(), profile: [...self].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [k, +v.toFixed(1)]) });
            continue;
          }
          if (Array.isArray(step) && step[0] === 'eval') { log.push({ at: await now(), eval: step[1], value: await evaluate(cdp, step[1], sessionId).catch(e => String(e)) }); continue; }
          if (step === 'inspect') {
            log.push({ at: await now(), inspect: await evaluate(cdp, '(() => { const s = __reachTiming.inspect(); return { phase: s.phase, resolved: s.resolved, revision: s.revision, accepted: s.source ?? s.status }; })()', sessionId).catch(e => String(e)) });
          } else if (step === 'seek') {
            log.push({ at: await now(), seek: await evaluate(cdp, '__reachTiming.seekNext().phase', sessionId) });
          } else if (step === 'shot') {
            await evaluate(cdp, 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))', sessionId);
            const { data } = await cdp.call('Page.captureScreenshot', { format: 'jpeg', quality: 88 }, sessionId);
            const file = `${build}-t${trial}-r${run}-${String(shot++).padStart(2, '0')}.jpg`;
            await writeFile(resolve(output, file), Buffer.from(data, 'base64'));
            log.push({ at: await now(), shot: file });
          }
        }
        const data = await evaluate(cdp, 'window.__s2probe', sessionId);
        const readiness = await evaluate(cdp, 'window.__reachReadiness ? window.__reachReadiness.snapshot() : null', sessionId).catch(() => null);
        const env = await evaluate(cdp, `(() => { const c = document.createElement('canvas').getContext('webgl2');
          const d = c && c.getExtension('WEBGL_debug_renderer_info');
          return { renderer: d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : null,
            parallel: !!(c && c.getExtension('KHR_parallel_shader_compile')),
            timer: !!(c && c.getExtension('EXT_disjoint_timer_query_webgl2')), ua: navigator.userAgent }; })()`, sessionId);
        const windows = Object.fromEntries(Object.entries(scenario.windows ?? {}).map(([label, [a, b]]) =>
          [label, [marks[a] ?? 0, marks[b] ?? Infinity]]));
        windows.all = [marks.ready, Infinity];
        const summary = summarize(data, windows);
        const record = { scenario: name, build, trial, run, position, cold: run === 0 && position === 'first',
          size: [WIDTH, HEIGHT], gpu, env, marks, log, summary, readiness, errors: [...errors], slow: data.slow, long: data.long,
          frames: data.frames, gpu: data.gpu };
        await writeFile(resolve(output, `${build}-t${trial}-r${run}.json`), JSON.stringify(record));
        const w = summary.worst[0];
        console.log(`${name} ${build} t${trial} r${run} ${record.cold ? 'COLD' : 'warm'}: frames ${summary.frames}`
          + ` p99 ${summary.intervals?.p99} max ${summary.intervals?.max} | worst ${w?.ms} ms`
          + ` [${(w?.slow ?? []).map(s => s.name + ' ' + s.ms).join(', ')}] links ${data.links} errors ${errors.length}`);
      }
      off();
      await cdp.call('Target.closeTarget', { targetId });
      await cdp.call('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
    }
  } finally {
    if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
    await delay(500);
    if (browser.exitCode === null) browser.kill();
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
}

try {
  for (let trial = 0; trial < trials; trial++)
    for (const build of trial % 2 === 0 ? builds : [...builds].reverse()) await runTrial(trial, build);
} finally {
  for (const { server } of Object.values(servers)) server.close();
}
