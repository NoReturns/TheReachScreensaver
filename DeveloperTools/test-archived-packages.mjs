// Archive validation: the kept packages in artifacts/v18-production-candidate must be exactly what was recorded.
// It never compares them with today's source. test-production-planner.mjs validates the current source.
// Usage: node DeveloperTools/test-archived-packages.mjs [package root]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { hashFileSync } from './integration-planner-provenance.mjs';
import {
  distSurveyHashes,
  productionBundleDigest,
  productionNativeDigest,
  readJson,
  treeDigest,
} from './production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const evidenceDir = resolve(repo, 'development/v18-package-validation');
const pins = readJson(resolve(evidenceDir, 'archive-pins.json'));
const root = resolve(repo, process.argv[2] ?? pins.root);
const cases = [];
async function check(name, test) {
  try { cases.push({ name, result: 'PASS', detail: await test() ?? '' }); }
  catch (e) { cases.push({ name, result: 'FAIL', detail: e.message }); }
}

// Remove the fields that each builder adds after computing its digest. The rest must reproduce it.
const recompute = {
  web: ({ packageDigest, stopCount, survey, bundle, createdAt, ...inputs }) => productionBundleDigest(inputs),
  'native-host': ({ packageDigest, stagedWebManifest, createdAt, ...inputs }) => productionNativeDigest(inputs),
  // The v1 planner digest has the same form as the native digest.
  'planner-host': ({ packageDigest, plannerStopCount, createdAt, ...inputs }) => productionNativeDigest(inputs),
};

for (const [name, pin] of Object.entries(pins.packages)) {
  const folder = resolve(root, name);
  const dist = resolve(folder, 'dist');
  const manifest = () => readJson(resolve(folder, pin.manifest));
  await check(name + '_identity', () => {
    const m = manifest();
    assert.equal(m.packageDigest, pin.packageDigest);
    assert.equal(m.buildId, pins.buildId);
    assert.equal(m.universeHead, pin.universeHead);
    assert.equal(m.screensaverHead, pin.screensaverHead);
    if (pin.webPackageDigest) assert.equal(m.webPackageDigest, pin.webPackageDigest);
    return pin.packageDigest.slice(0, 16);
  });
  await check(name + '_provenance_reproduces_digest', () => {
    const m = manifest();
    assert.equal(recompute[name](m), m.packageDigest);
  });
  await check(name + '_all_files_unchanged', () => {
    assert.equal(treeDigest(folder, ['.']), pin.treeDigest);
  });
  await check(name + '_recorded_assets', async () => {
    const m = manifest();
    assert.deepEqual(await distSurveyHashes(dist), m.survey);
    assert.equal(hashFileSync(resolve(dist, 'reach-kernel/index.json')), m.kernel.index);
    assert.equal(hashFileSync(resolve(dist, 'reach-kernel/positions.bin')), m.kernel.positions);
    assert.ok(existsSync(resolve(dist, 'index.html')));
    if (pin.exeHash) {
      assert.equal(m.exeHash, pin.exeHash);
      assert.equal(hashFileSync(resolve(folder, 'TheReachScreensaver.exe')).toUpperCase(), pin.exeHash);
    }
    // The native host manifest has no stop count.
    if (name !== 'native-host') assert.equal(m.stopCount ?? m.plannerStopCount, 259);
  });
  await check(name + '_licensing', () => {
    assert.ok(!existsSync(resolve(dist, 'cmb-journey')));
    const scan = JSON.parse(execFileSync(process.execPath,
      [resolve(import.meta.dirname, 'v18-integration/verify-candidate-payload.mjs'), dist], { encoding: 'utf8' }));
    assert.equal(scan.verdict, 'PASS');
  });
}
await check('native-host_payload_manifest', () => {
  const folder = resolve(root, 'native-host');
  assert.equal(hashFileSync(resolve(folder, 'PAYLOAD-SHA256.json')), pins.packages['native-host'].payloadManifest);
  return execFileSync('python', [resolve(import.meta.dirname, 'release/package-manifest.py'), folder, '--check'],
    { encoding: 'utf8', stdio: 'pipe' }).trim();
});

const report = {
  taskId: 'REACH-V18-ARCHIVE-VALIDATION',
  root: pins.root,
  cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : 'fail',
};
// Only a check of the real archive is evidence.
if (!process.argv[2]) writeFileSync(resolve(evidenceDir, 'archived-packages.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'fail') process.exit(1);
