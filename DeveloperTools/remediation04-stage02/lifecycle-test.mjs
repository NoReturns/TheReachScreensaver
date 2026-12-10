// Stage 02 closeout: deterministic preparation-lifecycle checks (real Engine and encounter view,
// headless Edge, disposable profile). Usage: node lifecycle-test.mjs [universe src] [output json]
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdtemp, readFile, rm, stat, writeFile, mkdir } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage02');
const universeSrc = resolve(process.argv[2] ?? resolve(root, '../Universe/src'));
const output = resolve(process.argv[3] ?? resolve(artifacts, 'lifecycle/lifecycle-results.json'));
const dist = resolve(artifacts, 'lifecycle-harness');
execFileSync(process.execPath, [resolve(import.meta.dirname, 'build-harness.mjs'), universeSrc, dist, 'lifecycle'], { stdio: 'inherit' });
const edge = process.env.STAGE02_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const fault = await readFile(resolve(import.meta.dirname, 'fault.js'), 'utf8');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (request, response) => {
  const file = resolve(dist, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  const info = file.startsWith(dist + sep) ? await stat(file).catch(() => null) : null;
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = 'http://127.0.0.1:' + server.address().port;
const profile = await mkdtemp(resolve(artifacts, 'edge-lifecycle-profile-'));
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
  '--disable-background-networking', '--disable-component-update', '--use-angle=d3d11', '--enable-gpu',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let cdp;
const report = { universeSrc, cases: {} };
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  for (const [name, query] of [['lifecycle', ''], ['noparallel', '?case=noparallel&s2fault=noparallel']]) {
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    await cdp.call('Runtime.enable', {}, sessionId);
    await cdp.call('Page.enable', {}, sessionId);
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: fault }, sessionId);
    await cdp.call('Page.bringToFront', {}, sessionId);
    await cdp.call('Page.navigate', { url: origin + '/index.html' + query }, sessionId);
    const exceptions = [];
    const off = cdp.on('Runtime.exceptionThrown', (p) => exceptions.push(p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text));
    const finished = await poll(() => evaluate(cdp, 'window.__lifecycle && window.__lifecycle.done', sessionId).catch(() => false), name, 60000)
      .then(() => true, () => false);
    off();
    report.cases[name] = (await evaluate(cdp, 'window.__lifecycle', sessionId).catch(() => null)) ?? { checks: [], errors: [] };
    if (!finished) report.cases[name].errors.push('did not finish within 60 s');
    for (const e of exceptions) report.cases[name].errors.push('page exception: ' + String(e).slice(0, 300));
    await cdp.call('Target.closeTarget', { targetId });
  }
} finally {
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
let failed = 0;
for (const [name, result] of Object.entries(report.cases)) {
  for (const c of result.checks) { if (!c.pass) failed++; console.log(`${c.pass ? 'PASS' : 'FAIL'} [${name}] ${c.name}${c.detail !== undefined ? ' ' + JSON.stringify(c.detail) : ''}`); }
  for (const e of result.errors) { failed++; console.log(`ERROR [${name}] ${e}`); }
}
report.failed = failed;
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(report, null, 1) + '\n');
console.log(failed ? `FAILED ${failed}` : 'PASS all lifecycle checks');
process.exitCode = failed ? 1 : 0;
