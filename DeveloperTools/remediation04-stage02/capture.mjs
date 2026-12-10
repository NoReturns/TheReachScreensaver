// Headless capture driver for the Stage 02 harness (derived from the Stage 01 driver).
// Usage: node capture.mjs <plan name> [<plan name> ...]
// Serves the baseline and candidate harness builds on loopback and renders them in an isolated,
// disposable headless Edge profile (SwiftShader). Output: artifacts/v17-remediation04-stage02/captures.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';
import { PLANS } from './plans.mjs';

const artifacts = resolve(import.meta.dirname, '../../artifacts/v17-remediation04-stage02');
const output = resolve(artifacts, 'captures');
const edge = process.env.STAGE02_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' };
const roots = { baseline: resolve(artifacts, 'harness-baseline'), candidate: resolve(artifacts, 'harness-candidate') };
const names = process.argv.slice(2);
if (!names.length || names.some(name => !PLANS[name])) throw new Error('Plans: ' + Object.keys(PLANS).join(', '));

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const [, build, ...rest] = url.pathname.split('/');
  const root = roots[build];
  const file = root && resolve(root, '.' + sep + decodeURIComponent(rest.join('/') || 'index.html'));
  const info = file && file.startsWith(root) ? await stat(file).catch(() => null) : null;
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await mkdir(output, { recursive: true });
const profile = await mkdtemp(resolve(artifacts, 'edge-profile-'));
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--no-default-browser-check',
  '--disable-background-networking', '--disable-component-update', '--disable-extensions',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  ...(process.env.STAGE02_ANGLE === 'd3d11' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--remote-debugging-port=0',
  '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let cdp;
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  for (const name of names) {
    const plan = PLANS[name]();
    const directory = resolve(output, name + (process.env.STAGE02_ANGLE ? '-' + process.env.STAGE02_ANGLE : '')
      + (process.env.STAGE02_PERF_SIZE ? '-' + process.env.STAGE02_PERF_SIZE : ''));
    await mkdir(directory, { recursive: true });
    const report = { plan: name, description: plan.description, runs: [] };
    for (const run of plan.runs) {
      const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
      await cdp.call('Runtime.enable', {}, sessionId);
      await cdp.call('Page.enable', {}, sessionId);
      await cdp.call('Page.navigate', { url: `${origin}/${run.build}/index.html?w=${run.width ?? 480}&h=${run.height ?? 270}` }, sessionId);
      await poll(() => evaluate(cdp, 'document.title === "stage01-ready"', sessionId).catch(() => false), 'harness ready', 30000)
        .catch(error => { throw new Error(error.message + ' ' + JSON.stringify(cdp.events).slice(0, 3000)); });
      const info = await evaluate(cdp, `stage01.setup(${JSON.stringify(run.scene)}, ${JSON.stringify(run.params ?? {})})`, sessionId);
      if (run.bench) {
        const result = await evaluate(cdp, `stage01.bench(${JSON.stringify(run.times)})`, sessionId);
        const stats = values => {
          const v = values.slice(run.warmup ?? 0).sort((a, b) => a - b);
          const at = q => v[Math.min(v.length - 1, Math.floor(q * (v.length - 1)))];
          return { n: v.length, mean: v.reduce((s, x) => s + x, 0) / v.length, p50: at(0.5), p95: at(0.95), p99: at(0.99), max: v[v.length - 1] };
        };
        if (cdp.events.length) throw new Error(JSON.stringify(cdp.events).slice(0, 2000));
        report.runs.push({ id: run.id, build: run.build, scene: run.scene, params: run.params ?? {}, note: run.note ?? '', info,
          angle: process.env.STAGE02_ANGLE ?? 'swiftshader', size: [run.width ?? 480, run.height ?? 270], cpu: stats(result.cpu), total: stats(result.total), calls: result.calls });
        await cdp.call('Target.closeTarget', { targetId });
        const t = report.runs.at(-1).total;
        console.log(`${name} ${run.id}: total mean ${t.mean.toFixed(2)} p95 ${t.p95.toFixed(2)} p99 ${t.p99.toFixed(2)} max ${t.max.toFixed(2)} ms, cpu mean ${report.runs.at(-1).cpu.mean.toFixed(2)} ms, calls ${result.calls}`);
        continue;
      }
      const frames = [];
      for (let i = 0; i < run.times.length; i++) {
        const png = run.png?.includes(i) ?? false;
        const frame = await evaluate(cdp, `stage01.frame(${run.times[i]}, ${png})`, sessionId);
        if (frame.png) {
          const file = `${run.id}-${String(i).padStart(4, '0')}.png`;
          await writeFile(resolve(directory, file), Buffer.from(frame.png.split(',')[1], 'base64'));
          frame.png = file;
        }
        frames.push({ index: i, seconds: run.times[i], ...frame });
      }
      if (cdp.events.length) throw new Error(JSON.stringify(cdp.events).slice(0, 2000));
      report.runs.push({ id: run.id, build: run.build, scene: run.scene, params: run.params ?? {}, note: run.note ?? '', info, frames });
      await cdp.call('Target.closeTarget', { targetId });
      console.log(`${name} ${run.id}: ${frames.length} frames, ${(frames.reduce((s, f) => s + f.ms, 0) / frames.length).toFixed(1)} ms/frame`);
    }
    await writeFile(resolve(directory, 'report.json'), JSON.stringify(report, null, 1));
  }
} finally {
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(300);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
}
