// V18 integration Destination Planner host: integration flags, planner playback transforms, and 03C assets.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from './build-destination-planner.mjs';
import { FURTHEST, bootstrap, finalePlugin } from '../development/v18-batch11-stage04/finale/integrate.mjs';
import {
  cmbJourneyAssets,
  cmbJourneyFolder,
  distSurveyHashes,
  expectedBuildId,
  plannerHostDigest,
  plannerHostInputs,
  readJson,
} from './integration-planner-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const data = process.env.LOCALAPPDATA;
const installed = resolve(data, 'Programs/TheReachScreensaver');
const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');
const root = resolve(repo, 'artifacts/v18-integration');
const host = resolve(root, 'planner-host');
const pending = resolve(root, 'building-planner-' + Date.now());
const referenceDist = resolve(root, 'web/dist');
if (existsSync(host)) rmSync(host, { recursive: true, force: true });
if (!existsSync(kernelInput)) throw new Error('Missing V18 expanded kernel tree: ' + kernelInput);
if (!existsSync(referenceDist)) {
  throw new Error('Missing integration candidate bundle. Build first: node DeveloperTools/v18-integration/build-integration-candidate.mjs web --coma');
}

const exe = resolve(installed, 'TheReachScreensaver.exe');
const manifestPath = resolve(installed, 'PAYLOAD-SHA256.json');
if (!existsSync(exe)) throw new Error('Installed V17.1 RC3 executable is required for the planner host.');

const plannerArgs = [resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'];
const timingJson = execFileSync(process.execPath, plannerArgs, { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
const plannerDocument = JSON.parse(timingJson);
if (!plannerDocument.timing?.configSchemaVersion) {
  throw new Error('Integration planner inventory is missing a timing bundle (configSchemaVersion).');
}
/** Serialized timing bundle only — not the full list-destination-jumps document. */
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
    __REACH_V18_INTEGRATION_CANDIDATE__: 'true',
    __REACH_V18_INTEGRATION_COMA__: 'true',
    __REACH_V18_INTEGRATION_SATURN__: 'true',
  },
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
  plugins: [{ name: 'reach-integration-planner', enforce: 'pre',
    transform: (code, id) => plannerTransform(code, id, timingBundleJson) }, finalePlugin(web)],
});

async function attachCandidateAssets(distDir) {
  mkdirSync(resolve(distDir, 'reach-smallbodies'), { recursive: true });
  const batch2 = resolve(repo, 'artifacts/v18-batch02');
  const batch3 = resolve(repo, 'artifacts/v18-batch03');
  for (const body of ['didymos', 'dimorphos', 'boulder', 'hyperion', 'chariklo']) {
    copyFileSync(resolve(batch2, 'meshes', body + '.bin'), resolve(distDir, 'reach-smallbodies', body + '.bin'));
  }
  for (const body of ['atlas3i', 'atlas3i-dust']) {
    copyFileSync(resolve(batch3, 'meshes', body + '.bin'), resolve(distDir, 'reach-smallbodies', body + '.bin'));
  }
  for (const rel of ['reach-survey/bootes-void/field.bin', 'reach-survey/bootes-void/manifest.json',
    'reach-survey/coma-cluster/field.bin', 'reach-survey/coma-cluster/manifest.json']) {
    const source = resolve(referenceDist, rel);
    if (!existsSync(source)) throw new Error('Reference integration bundle missing required asset: ' + rel);
    mkdirSync(resolve(distDir, ...rel.split('/').slice(0, -1)), { recursive: true });
    copyFileSync(source, resolve(distDir, ...rel.split('/')));
  }
}

await attachCandidateAssets(resolve(pending, 'dist'));

// The CMB finale is part of the application bundle and runs only for the cmb-journey development profile.
{
  const folder = resolve(pending, 'dist/cmb-journey');
  mkdirSync(folder, { recursive: true });
  for (const name of cmbJourneyAssets) copyFileSync(resolve(repo, cmbJourneyFolder, 'assets', name), resolve(folder, name));
  const page = resolve(pending, 'dist/index.html');
  const html = readFileSync(page, 'utf8');
  if (html.split('<head>').length !== 2) throw new Error('Expected one head element in the planner page.');
  const token = plannerDocument.stops.find(stop => stop.id === FURTHEST)?.index;
  if (!Number.isInteger(token)) throw new Error('The furthest destination is missing from the roster.');
  writeFileSync(page, html.replace('<head>', () => '<head>' + bootstrap(token)));
}

const indexHtml = readFileSync(resolve(pending, 'dist/index.html'), 'utf8');
if (!indexHtml.includes(expectedBuildId) && !existsSync(resolve(pending, 'dist', 'assets'))) {
  throw new Error('Integration planner bundle build did not produce assets.');
}
const payload = readJson(manifestPath);
const exeEntry = payload.Files.find(f => f.Path === 'TheReachScreensaver.exe');
if (!exeEntry) throw new Error('PAYLOAD-SHA256.json is missing the host executable entry.');
const exeHash = exeEntry.SHA256;

const builtDist = resolve(pending, 'dist');
const referenceSurvey = await distSurveyHashes(referenceDist);
const builtSurvey = await distSurveyHashes(builtDist);
if (builtSurvey.bootesField !== referenceSurvey.bootesField || builtSurvey.comaField !== referenceSurvey.comaField) {
  throw new Error('Packaged survey assets do not match the canonical integration candidate bundle.');
}

copyFileSync(exe, resolve(pending, 'TheReachScreensaver.exe'));
copyFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), resolve(pending, 'timing-defaults.json'));
const hostInputs = await plannerHostInputs(repo, web, exeHash, timingJson, referenceDist);
const packageDigest = plannerHostDigest(hostInputs);
writeFileSync(resolve(pending, 'INTEGRATION-PLANNER-MANIFEST.json'), JSON.stringify({
  ...hostInputs,
  packageDigest,
  createdAt: new Date().toISOString(),
}, null, 2) + '\n');
renameSync(pending, host);
console.log(JSON.stringify({ host, buildId: expectedBuildId, packageDigest, kernelInput, referenceDist }, null, 2));