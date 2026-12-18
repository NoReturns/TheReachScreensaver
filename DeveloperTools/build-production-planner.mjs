// V18 production successor Destination Planner host (259 stops, REACH_PRODUCTION_ROUTE).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from './build-destination-planner.mjs';
import {
  distSurveyHashes,
  expectedBuildId,
  productionPlannerDigest,
  productionPlannerInputs,
  readJson,
} from './production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');
const root = resolve(repo, 'artifacts/v18-production-candidate');
const host = resolve(root, 'planner-host');
const pending = resolve(root, 'building-planner-' + Date.now());
const referenceDist = resolve(root, 'web/dist');
if (existsSync(host)) {
  try { rmSync(host, { recursive: true, force: true }); }
  catch { renameSync(host, resolve(root, 'planner-host-retired-' + Date.now())); }
}
if (!existsSync(kernelInput)) throw new Error('Missing V18 expanded kernel tree: ' + kernelInput);
if (!existsSync(referenceDist)) {
  throw new Error('Missing production web bundle. Build first: node DeveloperTools/v18-integration/build-production-candidate.mjs web');
}

const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const exe = resolve(installed, 'TheReachScreensaver.exe');
const manifestPath = resolve(installed, 'PAYLOAD-SHA256.json');
if (!existsSync(exe)) throw new Error('Installed V17.1 RC3 executable is required for the planner host.');

const plannerArgs = [resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web, '--planner', '--production-successor', '--validate'];
const timingJson = execFileSync(process.execPath, plannerArgs, { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
const plannerDocument = JSON.parse(timingJson);
if (!plannerDocument.timing?.configSchemaVersion) {
  throw new Error('Production successor planner inventory is missing a timing bundle.');
}
const timingBundleJson = JSON.stringify(plannerDocument.timing);

for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  REACH_KERNEL_INPUT: kernelInput,
  VITE_REACH_LOCAL_171: '1',
  BUILD_ID: expectedBuildId,
});

process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
await build({
  root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
  define: {
    __REACH_V18_BATCH1__: 'true',
    __REACH_V18_BATCH2__: 'true',
    __REACH_V18_BATCH3__: 'true',
    __REACH_V18_PRODUCTION_SUCCESSOR__: 'true',
    __REACH_V18_INTEGRATION_COMA__: 'true',
    __REACH_V18_INTEGRATION_SATURN__: 'true',
  },
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
  plugins: [{ name: 'reach-production-planner', enforce: 'pre',
    transform: (code, id) => plannerTransform(code, id, timingBundleJson) }],
});

async function attachAssets(distDir) {
  mkdirSync(resolve(distDir, 'reach-kernel'), { recursive: true });
  for (const name of ['index.json', 'positions.bin']) {
    copyFileSync(resolve(kernelInput, name), resolve(distDir, 'reach-kernel', name));
  }
  for (const rel of ['reach-smallbodies', 'reach-survey/bootes-void', 'reach-survey/coma-cluster']) {
    cpRecursive(resolve(referenceDist, rel), resolve(distDir, rel));
  }
}
function cpRecursive(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = resolve(src, entry.name);
    const to = resolve(dest, entry.name);
    if (entry.isDirectory()) cpRecursive(from, to);
    else copyFileSync(from, to);
  }
}
await attachAssets(resolve(pending, 'dist'));

const payload = readJson(manifestPath);
const exeEntry = payload.Files.find(f => f.Path === 'TheReachScreensaver.exe');
if (!exeEntry) throw new Error('PAYLOAD-SHA256.json is missing the host executable entry.');
const exeHash = exeEntry.SHA256;
const builtSurvey = await distSurveyHashes(resolve(pending, 'dist'));
const referenceSurvey = await distSurveyHashes(referenceDist);
if (builtSurvey.bootesField !== referenceSurvey.bootesField || builtSurvey.comaField !== referenceSurvey.comaField) {
  throw new Error('Packaged survey assets do not match the canonical production web bundle.');
}

copyFileSync(exe, resolve(pending, 'TheReachScreensaver.exe'));
copyFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), resolve(pending, 'timing-defaults.json'));
const hostInputs = await productionPlannerInputs(repo, web, exeHash, timingJson, referenceDist);
const packageDigest = productionPlannerDigest(hostInputs);
writeFileSync(resolve(pending, 'PRODUCTION-PLANNER-MANIFEST.json'), JSON.stringify({
  ...hostInputs,
  packageDigest,
  plannerStopCount: plannerDocument.stops.length,
  createdAt: new Date().toISOString(),
}, null, 2) + '\n');
renameSync(pending, host);
console.log(JSON.stringify({ host, buildId: expectedBuildId, packageDigest, stopCount: plannerDocument.stops.length }, null, 2));