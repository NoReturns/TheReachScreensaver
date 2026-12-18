// Production runtime: missing finale assets must skip cosmicScale via main.ts + finale.js.
// Usage: node DeveloperTools/test-reach-cosmic-scale-asset-recovery.mjs
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, cpSync, existsSync, readFileSync, rmSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { connect, evaluate, poll } from './native/cdp.mjs';

const repo = resolve(import.meta.dirname, '..');
const distSource = resolve(repo, 'artifacts/v18-finale-03-private-local/dist');
const seedPath = resolve(repo, 'development/v18-finale-03/evidence/pre-finale-entry.json');
const journeyKey = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const edge = process.env.REACH_TIMING_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

if (!existsSync(distSource)) {
  execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/v18-integration/build-finale-03-private.mjs')],
    { stdio: 'inherit', cwd: repo, maxBuffer: 1 << 28 });
}
if (!existsSync(seedPath)) {
  execFileSync(process.execPath, [
    resolve(repo, 'DeveloperTools/test-reach-cosmic-scale-lifecycle.mjs'),
    '--out', resolve(repo, 'development/v18-finale-03/evidence'),
  ], { stdio: 'pipe', cwd: repo, maxBuffer: 1 << 28 });
}
const seed = JSON.stringify({
  ...JSON.parse(readFileSync(seedPath, 'utf8')),
  phase: { kind: 'cosmicScale', elapsed: 0, duration: 12, simulationEpoch: 2461380.590681818 },
});

const work = await mkdtemp(resolve(repo, 'development/v18-finale-03/evidence/asset-serve-'));
const dist = join(work, 'dist');
cpSync(distSource, dist, { recursive: true });
rmSync(join(dist, 'cmb-journey'), { recursive: true, force: true });

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.json': 'application/json', '.f16': 'application/octet-stream', '.bin': 'application/octet-stream' };
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = resolve(dist, '.' + decodeURIComponent(path));
  if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
  try {
    const info = statSync(file);
    if (!info.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  } catch { response.writeHead(404).end(); }
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://reach.example:${server.address().port}`;
const profile = join(work, 'edge-profile');
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
  `--host-resolver-rules=MAP reach.example 127.0.0.1`,
  `--unsafely-treat-insecure-origin-as-secure=${origin}`, `--user-data-dir=${profile}`, 'about:blank'],
{ windowsHide: true, stdio: 'ignore' });

try {
  const endpoint = await poll(async () => {
    const { readFile } = await import('node:fs/promises');
    const portFile = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
    if (!portFile?.includes('/devtools/browser/')) return null;
    const [port, wsPath] = portFile.trim().split(/\r?\n/);
    return `ws://127.0.0.1:${port}${wsPath}`;
  }, 'Edge DevTools', 30_000);
  const cdp = await connect(endpoint);
  const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
  await cdp.call('Page.enable', {}, sessionId);
  await cdp.call('Runtime.enable', {}, sessionId);
  await cdp.call('Page.addScriptToEvaluateOnNewDocument',
    { source: `localStorage.setItem(${JSON.stringify(journeyKey)}, ${JSON.stringify(seed)});` }, sessionId);
  await cdp.call('Page.navigate', { url: `${origin}/index.html?reach=1` }, sessionId);
  await poll(async () => evaluate(cdp, "document.getElementById('loader')?.classList.contains('done')", sessionId),
    'loader', 180_000);

  let sawError = false;
  let last = null;
  const sample = await poll(async () => {
    const status = await evaluate(cdp, `(async () => {
      for (let i = 0; i < 24; i++) await new Promise(r => requestAnimationFrame(r));
      const cosmic = window.__reachCosmic?.status?.() ?? null;
      const integration = window.__reachFinaleIntegrationStatus?.() ?? null;
      const fetchStatus = await fetch('/cmb-journey/web.bin').then(r => r.status).catch(() => 0);
      return { integration, cosmic, cosmicError: cosmic?.error ?? integration?.cosmic?.error ?? null, fetchStatus };
    })()`, sessionId);
    last = status;
    if (status?.cosmicError) sawError = true;
    return status?.integration?.phase?.kind === 'departure' ? status.integration : null;
  }, 'asset failure skip to departure', 120_000).catch(error => {
    const out = resolve(repo, 'development/v18-finale-03/evidence/finale-03-asset-recovery-last.json');
    writeFileSync(out, JSON.stringify({ last, sawError }, null, 2));
    throw error;
  });

  assert.ok(sawError, 'expected presentation asset error when cmb-journey assets are absent');
  assert.equal(sample.phase.kind, 'departure');
  const out = resolve(repo, 'development/v18-finale-03/evidence/finale-03-asset-recovery.json');
  mkdirSync(resolve(out, '..'), { recursive: true });
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), sample, sawError }, null, 2) + '\n');
  console.log('PASS runtime asset failure skips cosmic finale and resumes voyage');
} finally {
  server.close();
  try { browser.kill(); } catch { /* */ }
}