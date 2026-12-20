// Current-source validation: packages built now from the Universe working tree must match that source exactly.
// The kept packages in artifacts/v18-production-candidate have their own suite, test-archived-packages.mjs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { plannerExecutableCurrent } from './build-production-planner.mjs';
import {
  expectedBuildId,
  manifestCurrent,
  plannerRoot,
  productionBundleDigest,
  productionBundleInputs,
  productionNativeDigest,
  productionNativeInputs,
  productionPlannerDigest,
  productionPlannerInputs,
  readJson,
} from './production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const listScript = resolve(import.meta.dirname, 'list-destination-jumps.mjs');
const evidenceDir = resolve(repo, 'development/v18-package-validation');
const cases = [];
const pass = (name, detail = '') => cases.push({ name, result: 'PASS', detail });
const fail = (name, detail = '') => cases.push({ name, result: 'FAIL', detail });

function runList(args) {
  return JSON.parse(execFileSync(process.execPath, [listScript, web, ...args], {
    cwd: web, encoding: 'utf8', maxBuffer: 1 << 28,
  }));
}

// A generated staging folder, replaced by each run and removed after a pass.
const root = resolve(repo, 'artifacts/v18-current-source');
rmSync(root, { recursive: true, force: true });
for (const [name, script, ...args] of [
  ['planner_host_build', 'ensure-production-planner.mjs'],
  ['web_build', 'v18-integration/build-production-candidate.mjs', 'web', root],
  ['native_host_staging', 'v18-integration/stage-production-native.mjs', root],
]) {
  try {
    execFileSync(process.execPath, [resolve(import.meta.dirname, script), ...args], { cwd: repo, stdio: 'pipe', maxBuffer: 1 << 28 });
    pass(name);
  } catch (e) { fail(name, String(e.stderr || e.message)); }
}

let successor;
try {
  successor = runList(['--production-successor', '--validate']);
  pass('production_successor_validate', String(successor.stops?.length));
} catch (e) {
  fail('production_successor_validate', e.message);
  successor = null;
}

if (successor) {
  try {
    assert.equal(successor.expectedStopCount, 259);
    assert.equal(successor.stops.length, 259);
    assert.equal(new Set(successor.stops.map(s => s.id)).size, 259);
    assert.equal(new Set(successor.stops.map(s => s.token)).size, 259);
    pass('stop_count_259_unique_tokens');
  } catch (e) { fail('stop_count_259_unique_tokens', e.message); }

  try {
    const ids = successor.stops.map(s => s.id);
    const at = ids.indexOf('saturn-rings');
    assert.ok(at > 0);
    assert.deepEqual(ids.slice(at - 1, at + 2), ['saturn', 'saturn-rings', 'mimas']);
    pass('saturn_rings_neighbours');
  } catch (e) { fail('saturn_rings_neighbours', e.message); }

  try {
    successor = runList(['--planner', '--production-successor', '--validate']);
    assert.equal(successor.buildId, expectedBuildId);
    assert.equal(successor.mode, 'v18-production-successor');
    assert.ok(successor.timing?.configSchemaVersion);
    pass('planner_inventory');
  } catch (e) { fail('planner_inventory', e.message); }
}

const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const exeHash = readJson(resolve(installed, 'PAYLOAD-SHA256.json')).Files.find(f => f.Path === 'TheReachScreensaver.exe')?.SHA256;
const webRoot = resolve(root, 'web');
const webDist = resolve(webRoot, 'dist');

try {
  const manifest = readJson(resolve(webRoot, 'PRODUCTION-CANDIDATE-MANIFEST.json'));
  const expected = productionBundleDigest(productionBundleInputs(repo, web));
  assert.ok(manifestCurrent(manifest, expected));
  pass('web_manifest_provenance', expected.slice(0, 16) + '…');
} catch (e) { fail('web_manifest_provenance', e.message); }

try {
  const host = resolve(plannerRoot(repo), 'host');
  const timingJson = execFileSync(process.execPath,
    [listScript, web, '--planner', '--production-successor', '--validate'],
    { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
  const expected = productionPlannerDigest(productionPlannerInputs(repo, web, timingJson, resolve(installed, 'dist')));
  const manifest = readJson(resolve(host, 'PRODUCTION-PLANNER-MANIFEST.json'));
  assert.equal(manifest.packageDigest, expected);
  assert.equal(manifest.plannerStopCount, 259);
  assert.ok(plannerExecutableCurrent(host, manifest, manifest));
  for (const rel of ['TheReachScreensaver.exe', 'dist/index.html', 'dist/reach-kernel/positions.bin',
    'dist/reach-survey/coma-cluster/manifest.json']) {
    assert.ok(existsSync(resolve(host, rel)), rel);
  }
  pass('planner_host_packaged');
} catch (e) { fail('planner_host_packaged', e.message); }

try {
  const nativeHost = resolve(root, 'native-host');
  const expected = productionNativeDigest(await productionNativeInputs(repo, web, exeHash, webDist));
  const manifest = readJson(resolve(nativeHost, 'PRODUCTION-NATIVE-MANIFEST.json'));
  assert.equal(manifest.packageDigest, expected);
  execFileSync('python', [resolve(repo, 'DeveloperTools/release/package-manifest.py'), nativeHost, '--check'],
    { cwd: repo, stdio: 'pipe' });
  assert.ok(!existsSync(resolve(nativeHost, 'dist/cmb-journey')));
  pass('native_host_integrity');
} catch (e) { fail('native_host_integrity', e.message); }

try {
  const scan = JSON.parse(execFileSync(process.execPath,
    [resolve(import.meta.dirname, 'v18-integration/verify-candidate-payload.mjs'), webDist],
    { encoding: 'utf8' }));
  assert.equal(scan.verdict, 'PASS');
  pass('licensing_payload_scan');
} catch (e) { fail('licensing_payload_scan', e.message); }

mkdirSync(evidenceDir, { recursive: true });
if (successor) {
  writeFileSync(resolve(evidenceDir, 'planner-production-successor.json'),
    JSON.stringify(successor, null, 2) + '\n');
}
const report = {
  taskId: 'REACH-V18-CURRENT-SOURCE-VALIDATION',
  buildId: expectedBuildId,
  cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : cases.some(c => c.result === 'FAIL') ? 'fail' : 'partial',
};
writeFileSync(resolve(evidenceDir, 'current-source.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'fail') process.exit(1);
rmSync(root, { recursive: true, force: true });
