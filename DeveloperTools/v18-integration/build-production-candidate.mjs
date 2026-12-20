// Isolated V18 production-build candidate: REACH_PACKAGE with successor route (259 stops), no integration planner gate.
// Usage: node DeveloperTools/v18-integration/build-production-candidate.mjs [name] [output root]
import { copyFileSync, mkdirSync, existsSync, renameSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  distSurveyHashes,
  expectedBuildId,
  productionBundleDigest,
  productionBundleInputs,
} from '../production-candidate-provenance.mjs';

const name = process.argv[2] ?? 'web';
if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Use a lowercase build name');
const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, process.argv[3] ?? 'artifacts/v18-production-candidate');
const host = resolve(root, name);
const pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) rmSync(host, { recursive: true, force: true });
mkdirSync(root, { recursive: true });
const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');
if (!existsSync(kernelInput)) throw new Error('Missing V18 expanded kernel tree: ' + kernelInput);

for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, { REACH_PACKAGE: '1', BUILD_ID: expectedBuildId });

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
});

const kernelDir = resolve(pending, 'dist/reach-kernel');
mkdirSync(kernelDir, { recursive: true });
for (const file of ['index.json', 'positions.bin']) {
  copyFileSync(resolve(kernelInput, file), resolve(kernelDir, file));
}

mkdirSync(resolve(pending, 'dist/reach-smallbodies'), { recursive: true });
const batch2 = resolve(repo, 'artifacts/v18-batch02');
const batch3 = resolve(repo, 'artifacts/v18-batch03');
for (const body of ['didymos', 'dimorphos', 'boulder', 'hyperion', 'chariklo'])
  copyFileSync(resolve(batch2, 'meshes', body + '.bin'), resolve(pending, 'dist/reach-smallbodies', body + '.bin'));
for (const body of ['atlas3i', 'atlas3i-dust'])
  copyFileSync(resolve(batch3, 'meshes', body + '.bin'), resolve(pending, 'dist/reach-smallbodies', body + '.bin'));

const bootesDir = resolve(pending, 'dist/reach-survey/bootes-void');
mkdirSync(bootesDir, { recursive: true });
const bootesLocal = resolve(repo, 'development/v18-stage05b-2a/local');
copyFileSync(resolve(bootesLocal, 'field.bin'), resolve(bootesDir, 'field.bin'));
const bootesManifest = JSON.parse(readFileSync(resolve(repo, 'development/v18-stage05b-2a/manifest.json'), 'utf8'));
writeFileSync(resolve(bootesDir, 'manifest.json'), JSON.stringify({
  rows: bootesManifest.rows, targetMpc: bootesManifest.targetMpc,
  hashes: { 'field.bin': bootesManifest.hashes['field.bin'] },
}, null, 2) + '\n');

const comaPack = resolve(repo, 'artifacts/v18-integration/coma-desi');
if (!existsSync(resolve(comaPack, 'field.bin'))) {
  await import(pathToFileURL(resolve(repo, 'DeveloperTools/v18-integration/build-coma-desi-pack.mjs')));
}
const comaDir = resolve(pending, 'dist/reach-survey/coma-cluster');
mkdirSync(comaDir, { recursive: true });
copyFileSync(resolve(comaPack, 'field.bin'), resolve(comaDir, 'field.bin'));
copyFileSync(resolve(comaPack, 'manifest.json'), resolve(comaDir, 'manifest.json'));

const jump = JSON.parse(execFileSync(process.execPath, [
  resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--production-successor', '--validate'],
  { encoding: 'utf8', cwd: web }));

const bundleInputs = productionBundleInputs(repo, web);
const packageDigest = productionBundleDigest(bundleInputs);
const survey = await distSurveyHashes(resolve(pending, 'dist'));
renameSync(pending, host);
writeFileSync(resolve(host, 'PRODUCTION-CANDIDATE-MANIFEST.json'), JSON.stringify({
  ...bundleInputs,
  packageDigest,
  stopCount: jump.stops.length,
  survey,
  bundle: resolve(host, 'dist'),
  createdAt: new Date().toISOString(),
}, null, 2) + '\n');
console.log(JSON.stringify({ buildId: expectedBuildId, packageDigest, bundle: host + '/dist', stopCount: jump.stops.length }, null, 2));