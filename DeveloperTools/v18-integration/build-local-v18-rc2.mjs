// V18 Local RC2 web-dist: 259-stop successor + FINALE-04 cosmic-scale expedition lifecycle.
// Usage: node DeveloperTools/v18-integration/build-local-v18-rc2.mjs
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expectedBuildId, manifestCurrent, productionBundleDigest, productionBundleInputs, readJson } from '../production-candidate-provenance.mjs';
import { assertFinaleAssetInputsPresent, FINALE_ASSET_NAMES, FINALE_ASSET_SOURCE_DIR } from '../release/v18-local-rc2-finale-assets.mjs';

const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const saturn = process.argv.includes('--soak-02');
const repair = saturn || process.argv.includes('--soak-repair');
const soak = repair || process.argv.includes('--soak');
const outRoot = resolve(repo, saturn ? 'artifacts/reach-soak-02-repair' : repair ? 'artifacts/reach-soak-01b' : soak ? 'artifacts/reach-soak-01' : 'artifacts/v18-local-rc2');
if (soak && existsSync(resolve(outRoot, 'web-dist'))) throw Error('Preserve existing soak build');
const webDist = resolve(outRoot, 'web-dist');
const referenceManifest = resolve(repo, 'artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json');
const referenceDist = resolve(repo, soak ? 'artifacts/v18-local-rc2/package/dist' : 'artifacts/v18-production-candidate/web/dist');
const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');
if (!existsSync(kernelInput)) throw new Error('Missing V18 expanded kernel tree: ' + kernelInput);

const expectedWebDigest = soak ? readJson(referenceManifest).packageDigest : productionBundleDigest(productionBundleInputs(repo, web));
if (!soak && (!existsSync(referenceManifest) || !manifestCurrent(readJson(referenceManifest), expectedWebDigest) || !existsSync(referenceDist))) {
  execFileSync(process.execPath, [resolve(import.meta.dirname, 'build-production-candidate.mjs'), 'web'], {
    cwd: repo, stdio: 'inherit', maxBuffer: 1 << 28,
  });
}

if (existsSync(webDist)) rmSync(webDist, { recursive: true, force: true });
mkdirSync(outRoot, { recursive: true });
const pending = resolve(outRoot, 'building-' + Date.now());
mkdirSync(pending, { recursive: true });

for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  VITE_REACH_LOCAL_171: '1',
  REACH_KERNEL_INPUT: kernelInput,
  BUILD_ID: saturn ? 'reach-v18-local-rc2-soak02' : repair ? 'reach-v18-local-rc2-soak01b' : soak ? 'reach-v18-local-rc2-soak01' : 'reach-v18-local-rc2',
});

process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
await build({
  root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
  define: {
    __REACH_V18_BATCH1__: 'true',
    __REACH_V18_BATCH2__: 'true',
    __REACH_V18_BATCH3__: 'true',
    __REACH_V18_PRODUCTION_SUCCESSOR__: 'true',
    __REACH_V18_INTEGRATION_COMA__: 'true',
    __REACH_V18_INTEGRATION_SATURN__: 'true',
    __REACH_COSMIC_SCALE_FINALE__: 'true',
  },
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
});

const distDir = resolve(pending, 'dist');
mkdirSync(resolve(distDir, 'reach-kernel'), { recursive: true });
for (const file of ['index.json', 'positions.bin']) {
  copyFileSync(resolve(kernelInput, file), resolve(distDir, 'reach-kernel', file));
}
for (const rel of ['reach-smallbodies', 'reach-survey']) {
  cpSync(resolve(referenceDist, rel), resolve(distDir, rel), { recursive: true });
}
assertFinaleAssetInputsPresent();
mkdirSync(resolve(distDir, 'cmb-journey'), { recursive: true });
for (const file of FINALE_ASSET_NAMES) {
  copyFileSync(resolve(FINALE_ASSET_SOURCE_DIR, file), resolve(distDir, 'cmb-journey', file));
}

const jump = JSON.parse(execFileSync(process.execPath, [
  resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--production-successor', '--validate'],
  { encoding: 'utf8', cwd: web, maxBuffer: 1 << 28 }));
if (jump.stops.length !== 259) throw new Error('Expected 259 production successor stops, got ' + jump.stops.length);

rmSync(webDist, { recursive: true, force: true });
cpSync(distDir, webDist, { recursive: true });
rmSync(pending, { recursive: true, force: true });

writeFileSync(resolve(outRoot, 'web-build.json'), JSON.stringify({
  buildId: process.env.BUILD_ID,
  successorBuildId: expectedBuildId,
  successorPackageDigest: expectedWebDigest,
  stopCount: jump.stops.length,
  cosmicScaleFinale: { outwardSeconds: 2700, horizonSeconds: 20, returnSeconds: 2700, expeditionFinaleLifecycle: true },
  webDist,
  createdAt: new Date().toISOString(),
}, null, 2) + '\n');
console.log(JSON.stringify({ webDist, stopCount: jump.stops.length, successorPackageDigest: expectedWebDigest }, null, 2));
