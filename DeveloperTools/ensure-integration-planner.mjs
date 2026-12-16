// Rebuild the 03C integration bundle and planner host when provenance is stale.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  candidateBundleDigest,
  candidateBundleInputs,
  expectedBuildId,
  manifestCurrent,
  plannerHostDigest,
  plannerHostInputs,
  readJson,
} from './integration-planner-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, 'artifacts/v18-integration');
const candidateRoot = resolve(root, 'web');
const candidateDist = resolve(candidateRoot, 'dist');
const host = resolve(root, 'planner-host');
const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const exe = resolve(installed, 'TheReachScreensaver.exe');
const manifestPath = resolve(installed, 'PAYLOAD-SHA256.json');
const quiet = process.argv.includes('--quiet');
const checkOnly = process.argv.includes('--check');

function log(...args) {
  if (!quiet) console.log(...args);
}

function run(script, args = []) {
  execFileSync(process.execPath, [resolve(import.meta.dirname, script), ...args], {
    cwd: repo, stdio: quiet ? 'pipe' : 'inherit', maxBuffer: 1 << 28,
  });
}

if (!existsSync(exe) || !existsSync(manifestPath)) {
  throw new Error('Installed V17.1 RC3 is required for the integration planner host.');
}
const payload = readJson(manifestPath);
const exeEntry = payload.Files.find(f => f.Path === 'TheReachScreensaver.exe');
if (!exeEntry) throw new Error('PAYLOAD-SHA256.json is missing the host executable entry.');
const exeHash = exeEntry.SHA256;

const candidateInputs = candidateBundleInputs(repo, web, { coma: true });
const expectedCandidateDigest = candidateBundleDigest(candidateInputs);
const candidateManifestPath = resolve(candidateRoot, 'CANDIDATE-MANIFEST.json');
let candidateOk = false;
if (existsSync(candidateManifestPath) && existsSync(candidateDist)) {
  const manifest = readJson(candidateManifestPath);
  candidateOk = manifestCurrent(manifest, expectedCandidateDigest);
}

if (!candidateOk) {
  if (checkOnly) {
    console.error('Integration candidate bundle is stale or missing.');
    process.exit(2);
  }
  log('Rebuilding integration candidate bundle (' + expectedBuildId + ')…');
  run('v18-integration/build-integration-candidate.mjs', ['web', '--coma']);
} else {
  log('Integration candidate bundle is current.');
}

const plannerArgs = [resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'];
const timingJson = execFileSync(process.execPath, plannerArgs, { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
JSON.parse(timingJson);
const plannerInputs = await plannerHostInputs(repo, web, exeHash, timingJson, candidateDist);
const expectedPlannerDigest = plannerHostDigest(plannerInputs);
const hostManifestPath = resolve(host, 'INTEGRATION-PLANNER-MANIFEST.json');
let hostOk = false;
if (existsSync(hostManifestPath) && existsSync(resolve(host, 'dist/index.html'))) {
  const manifest = readJson(hostManifestPath);
  hostOk = manifestCurrent(manifest, expectedPlannerDigest)
    && manifest.exeHash === exeHash
    && manifest.survey?.bootesField === plannerInputs.survey.bootesField
    && manifest.survey?.comaField === plannerInputs.survey.comaField;
}

if (!hostOk) {
  if (checkOnly) {
    console.error('Integration planner host is stale or missing.');
    process.exit(3);
  }
  log('Rebuilding integration planner host…');
  run('build-integration-planner.mjs');
} else {
  log('Integration planner host is current.');
}

if (!quiet) {
  console.log(JSON.stringify({
    buildId: expectedBuildId,
    candidateDigest: expectedCandidateDigest,
    plannerDigest: expectedPlannerDigest,
    candidateBundle: candidateDist,
    plannerHost: host,
  }, null, 2));
}