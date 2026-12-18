// Release-intended V18 integration candidate: Batches 1–3 + Coma + Saturn traversal on local:v17-1 v10 (259-stop successor).
// Sloan encounter remains production legacy; DR8 packs and blended Coma assets are excluded.
// Usage: node DeveloperTools/v18-integration/build-integration-candidate.mjs [name] [--coma]
import { copyFileSync, mkdirSync, existsSync, renameSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  candidateBundleDigest,
  candidateBundleInputs,
  distSurveyHashes,
  expectedBuildId,
} from '../integration-planner-provenance.mjs';

const comaEnabled = process.argv.includes('--coma') || process.env.REACH_INTEGRATION_COMA === '1';
const name = process.argv.slice(2).find(a => a !== '--coma' && !a.startsWith('--')) ?? 'web';
if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Use a lowercase build name');
const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, 'artifacts/v18-integration');
const host = resolve(root, name);
const pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) rmSync(host, { recursive: true, force: true });
const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');
if (!existsSync(kernelInput)) throw new Error('Missing V18 expanded kernel tree: ' + kernelInput);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  VITE_REACH_LOCAL_171: '1',
  REACH_KERNEL_INPUT: kernelInput,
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
    __REACH_V18_INTEGRATION_COMA__: comaEnabled ? 'true' : 'false',
    __REACH_V18_INTEGRATION_SATURN__: 'true',
  },
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
});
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
writeBootesManifest(bootesDir, bootesManifest);

if (comaEnabled) {
  const comaPack = resolve(repo, 'artifacts/v18-integration/coma-desi');
  if (!existsSync(resolve(comaPack, 'field.bin'))) {
    await import(pathToFileURL(resolve(repo, 'DeveloperTools/v18-integration/build-coma-desi-pack.mjs')));
  }
  const comaDir = resolve(pending, 'dist/reach-survey/coma-cluster');
  mkdirSync(comaDir, { recursive: true });
  copyFileSync(resolve(comaPack, 'field.bin'), resolve(comaDir, 'field.bin'));
  copyFileSync(resolve(comaPack, 'manifest.json'), resolve(comaDir, 'manifest.json'));
}

const bundleInputs = candidateBundleInputs(repo, web, { coma: comaEnabled });
const packageDigest = candidateBundleDigest(bundleInputs);
const survey = await distSurveyHashes(resolve(pending, 'dist'));
writeFileSync(resolve(pending, 'CANDIDATE-MANIFEST.json'), JSON.stringify({
  ...bundleInputs,
  packageDigest,
  survey,
  bundle: resolve(pending, 'dist'),
  createdAt: new Date().toISOString(),
}, null, 2) + '\n');
renameSync(pending, host);
console.log(JSON.stringify({
  buildId: expectedBuildId,
  packageDigest,
  bundle: host + '/dist',
  stopCount: 257 + (comaEnabled ? 1 : 0) + 1, // +1 Saturn A-ring traversal (always enabled in this build)
  comaEnabled,
  kernelInput,
}, null, 2));

function writeBootesManifest(dir, meta) {
  const slim = { rows: meta.rows, targetMpc: meta.targetMpc, hashes: { 'field.bin': meta.hashes['field.bin'] } };
  writeFileSync(resolve(dir, 'manifest.json'), JSON.stringify(slim, null, 2) + '\n');
}