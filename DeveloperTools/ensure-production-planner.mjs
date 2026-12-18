// Rebuild the production successor web bundle, planner host, and native stage when provenance is stale.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  expectedBuildId,
  manifestCurrent,
  productionBundleDigest,
  productionBundleInputs,
  productionPlannerDigest,
  productionPlannerInputs,
  readJson,
} from './production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '.');
const web = resolve(repo, '../Universe');
const root = resolve(repo, 'artifacts/v18-production-candidate');
const webRoot = resolve(root, 'web');
const webDist = resolve(webRoot, 'dist');
const host = resolve(root, 'planner-host');
const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const exe = resolve(installed, 'TheReachScreensaver.exe');
const manifestPath = resolve(installed, 'PAYLOAD-SHA256.json');
const quiet = process.argv.includes('--quiet');

function log(...args) {
  if (!quiet) console.log(...args);
}
function run(script, args = []) {
  execFileSync(process.execPath, [resolve(import.meta.dirname, script), ...args], {
    cwd: repo, stdio: quiet ? 'pipe' : 'inherit', maxBuffer: 1 << 28,
  });
}

if (!existsSync(exe) || !existsSync(manifestPath)) {
  throw new Error('Installed V17.1 RC3 is required for the production planner host.');
}
const payload = readJson(manifestPath);
const exeHash = payload.Files.find(f => f.Path === 'TheReachScreensaver.exe')?.SHA256;
if (!exeHash) throw new Error('Installed manifest missing executable hash.');

const expectedWebDigest = productionBundleDigest(productionBundleInputs(repo, web));
let webOk = false;
if (existsSync(resolve(webRoot, 'PRODUCTION-CANDIDATE-MANIFEST.json')) && existsSync(webDist)) {
  const manifest = readJson(resolve(webRoot, 'PRODUCTION-CANDIDATE-MANIFEST.json'));
  webOk = manifestCurrent(manifest, expectedWebDigest)
    && existsSync(resolve(webDist, 'reach-kernel/positions.bin'));
}
if (!webOk) {
  log('Rebuilding production web bundle (' + expectedBuildId + ')…');
  run('v18-integration/build-production-candidate.mjs', ['web']);
} else log('Production web bundle is current.');

const plannerArgs = [resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web, '--planner', '--production-successor', '--validate'];
const timingJson = execFileSync(process.execPath, plannerArgs, { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
JSON.parse(timingJson);
const plannerInputs = await productionPlannerInputs(repo, web, exeHash, timingJson, webDist);
const expectedPlannerDigest = productionPlannerDigest(plannerInputs);
const hostManifestPath = resolve(host, 'PRODUCTION-PLANNER-MANIFEST.json');
let hostOk = false;
if (existsSync(hostManifestPath) && existsSync(resolve(host, 'dist/index.html'))) {
  const manifest = readJson(hostManifestPath);
  hostOk = manifest.packageDigest === expectedPlannerDigest
    && manifest.exeHash === exeHash
    && manifest.survey?.bootesField === plannerInputs.survey.bootesField
    && manifest.survey?.comaField === plannerInputs.survey.comaField;
}
if (!hostOk) {
  log('Rebuilding production planner host…');
  run('build-production-planner.mjs');
} else log('Production planner host is current.');

run('v18-integration/stage-production-native.mjs');
if (!quiet) console.log(JSON.stringify({ buildId: expectedBuildId, web: webRoot, plannerHost: host, nativeHost: resolve(root, 'native-host') }, null, 2));