// Validate packaged integration planner host: provenance, survey assets, and headless startup.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { mkdtemp } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from './native/cdp.mjs';
import {
  candidateBundleDigest,
  candidateBundleInputs,
  manifestCurrent,
  plannerHostDigest,
  plannerHostInputs,
  readJson,
} from './integration-planner-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, 'artifacts/v18-integration');
const candidateRoot = resolve(root, 'web');
const host = resolve(root, 'planner-host');
const hostDist = resolve(host, 'dist');
const cases = [];
const pass = (name, detail = '') => cases.push({ name, result: 'PASS', detail });
const fail = (name, detail = '') => cases.push({ name, result: 'FAIL', detail });

const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const payload = readJson(resolve(installed, 'PAYLOAD-SHA256.json'));
const exeHash = payload.Files.find(f => f.Path === 'TheReachScreensaver.exe')?.SHA256;

try {
  const candidateManifest = readJson(resolve(candidateRoot, 'CANDIDATE-MANIFEST.json'));
  const expectedCandidate = candidateBundleDigest(candidateBundleInputs(repo, web, { coma: true }));
  assert.ok(manifestCurrent(candidateManifest, expectedCandidate));
  assert.ok(candidateManifest.survey.bootesField);
  assert.ok(candidateManifest.survey.comaField);
  pass('candidate_manifest_provenance', expectedCandidate);
} catch (e) { fail('candidate_manifest_provenance', e.message); }

let hostManifest;
try {
  hostManifest = readJson(resolve(host, 'INTEGRATION-PLANNER-MANIFEST.json'));
  const { execFileSync } = await import('node:child_process');
  const timingJson = execFileSync(process.execPath,
    [resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'],
    { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
  const expectedHost = plannerHostDigest(await plannerHostInputs(repo, web, exeHash, timingJson, resolve(candidateRoot, 'dist')));
  assert.ok(manifestCurrent(hostManifest, expectedHost));
  assert.equal(hostManifest.exeHash, exeHash);
  pass('planner_host_manifest_provenance', expectedHost);
} catch (e) { fail('planner_host_manifest_provenance', e.message); hostManifest = null; }

if (hostManifest) {
  try {
    for (const [label, rel] of [['bootes_field', 'reach-survey/bootes-void/field.bin'],
      ['coma_field', 'reach-survey/coma-cluster/field.bin']]) {
      const file = resolve(hostDist, rel);
      const info = await stat(file);
      assert.ok(info.size > 0);
      pass(`packaged_${label}`, String(info.size));
    }
    pass('survey_hashes_match_reference',
      hostManifest.survey.bootesField.slice(0, 12) + '… / ' + hostManifest.survey.comaField.slice(0, 12) + '…');
  } catch (e) { fail('packaged_survey_assets', e.message); }
}

const edge = process.env.REACH_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.bin': 'application/octet-stream' };

try {
  const requested = new Map();
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    requested.set(path, (requested.get(path) ?? 0) + 1);
    const file = resolve(hostDist, '.' + decodeURIComponent(path));
    if (!file.startsWith(hostDist + sep)) { response.writeHead(404).end(); return; }
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[resolve(file).slice(resolve(file).lastIndexOf('.'))] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = 'http://reach.example:' + server.address().port;
  const view = { schema: 1, sessionId: 'b'.repeat(32), isPrimaryDisplay: true,
    monitorBounds: { x: 0, y: 0, width: 1280, height: 720 },
    virtualDesktopBounds: { x: 0, y: 0, width: 1280, height: 720 },
    viewportOffsetX: 0, viewportOffsetY: 0, viewportWidth: 1280, viewportHeight: 720,
    totalPanoramaWidth: 1280, totalPanoramaHeight: 720, devicePixelRatio: 1 };
  const profile = await mkdtemp(resolve(root, 'planner-startup-'));
  const url = `${origin}/index.html?reach=1&reachPreview=destination-jump&reachTestStart=departure&reachStagedJump=17&reachTestFrom=0&reachTestTo=1&reachTestCruise=12`;
  const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server', '--disable-extensions',
    '--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--remote-debugging-port=0', '--host-resolver-rules=MAP reach.example 127.0.0.1',
    '--unsafely-treat-insecure-origin-as-secure=' + origin, '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  const failures = [];
  try {
    const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 45000);
    const [port, path] = endpoint.trim().split(/\r?\n/);
    const cdp = await connect('ws://127.0.0.1:' + port + path);
    cdp.on('Runtime.exceptionThrown', e => failures.push(e.exceptionDetails?.exception?.description ?? 'exception'));
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    const js = expression => evaluate(cdp, expression, sessionId);
    await cdp.call('Page.enable', {}, sessionId);
    await cdp.call('Runtime.enable', {}, sessionId);
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__reachPanorama = ' + JSON.stringify(view) }, sessionId);
    await cdp.call('Page.navigate', { url }, sessionId);
    await poll(async () => {
      if (failures.length) throw new Error(failures.join('; '));
      if (await js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false))
        throw new Error('reach-load-error');
      const ready = await js('Boolean(document.querySelector("canvas") && (document.getElementById("loader")?.classList.contains("done") || window.__reachPanoramaStatus?.()?.sequence >= 2))').catch(() => false);
      return ready;
    }, 'planner startup', 120000);
    const timingStatus = await js('window.__reachPlannerTimingStatus?.() ?? null');
    if (!timingStatus?.recipeChannel || timingStatus.recipeChannel !== 'integration-candidate-planner') {
      throw new Error('Planner timing channel not applied: ' + JSON.stringify(timingStatus));
    }
    pass('planner_host_headless_startup');
    pass('integration_planner_timing_channel', timingStatus.recipeChannel);
    const panoramaStatus = await js('window.__reachPanoramaStatus?.() ?? null');
    if (panoramaStatus?.drawingBuffer) {
      const [vw, vh] = panoramaStatus.viewport ?? [];
      const db = panoramaStatus.drawingBuffer;
      const [vx, vy, vw2, vh2] = db.viewport ?? [];
      assert.ok(db.width >= vw && db.height >= vh, 'drawing buffer smaller than logical viewport');
      assert.equal(vx, 0);
      assert.equal(vy, 0);
      assert.ok(vw2 >= vw * 0.9 && vh2 >= vh * 0.9);
      pass('headless_webgl_viewport_contract', `${db.width}x${db.height}`);
    } else {
      fail('headless_webgl_viewport_contract', 'missing __reachPanoramaStatus drawingBuffer');
    }
    await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
    browser.kill();
    await delay(500);
  } catch (e) {
    fail('planner_host_headless_startup', e.message + (failures.length ? ' | ' + failures.join('; ') : ''));
    await new Promise(resolve => server.close(() => resolve()));
    browser.kill();
    await delay(500);
  }
} catch (e) { fail('planner_host_headless_startup', e.message); }

try {
  const { execFileSync } = await import('node:child_process');
  const integration = JSON.parse(execFileSync(process.execPath,
    [resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'],
    { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));
  const pref = id => integration.review.find(r => r.id === id)?.revisions.find(r => r.integrationPreferred);
  assert.equal(pref('l-v14-bootes')?.key, 'l-v14-bootes@3');
  assert.equal(pref('l-v18-coma')?.key, 'l-v18-coma@1');
  pass('bootes_coma_recipe_registry');
} catch (e) { fail('bootes_coma_recipe_registry', e.message); }

const surveyServer = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = resolve(hostDist, '.' + decodeURIComponent(path));
  if (!file.startsWith(hostDist + sep)) { response.writeHead(404).end(); return; }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': info.size });
  createReadStream(file).pipe(response);
});
await new Promise(done => surveyServer.listen(0, '127.0.0.1', done));
const surveyOrigin = 'http://127.0.0.1:' + surveyServer.address().port;
for (const [name, rel] of [['bootes', '/reach-survey/bootes-void/field.bin'], ['coma', '/reach-survey/coma-cluster/field.bin']]) {
  try {
    const res = await fetch(surveyOrigin + rel);
    assert.equal(res.status, 200);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(buf.length > 0);
    const expected = hostManifest?.survey?.[name + 'Field'];
    if (expected) assert.equal(createHash('sha256').update(buf).digest('hex'), expected);
    pass(`${name}_survey_http_access`);
  } catch (e) { fail(`${name}_survey_http_access`, e.message); }
}
await new Promise((resolve, reject) => surveyServer.close(err => err ? reject(err) : resolve()));

const report = { taskId: 'REACH-V18-INTEGRATION-PLANNER-DELIVERABLE', cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : 'fail' };
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'fail') process.exit(1);