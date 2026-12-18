// REACH-V18-FINALE-03 private-local integration package (non-distributable).
// Usage: node DeveloperTools/v18-integration/build-finale-03-private.mjs
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { productionBundleDigest, productionBundleInputs, readJson, manifestCurrent, expectedBuildId } from '../production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const assetSrc = resolve(repo, 'development/v18-batch11-stage04/assets');
const outRoot = resolve(repo, 'artifacts/v18-finale-03-private-local');
const pending = resolve(repo, 'artifacts', 'v18-finale-03-private-local-staging-' + Date.now());
const distDir = resolve(pending, 'dist');
const hostDir = resolve(pending, 'host');
const referenceManifest = resolve(repo, 'artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json');
const referenceDist = resolve(repo, 'artifacts/v18-production-candidate/web/dist');
const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');

for (const p of [assetSrc, kernelInput]) if (!existsSync(p)) throw new Error('Missing input: ' + p);

const expectedWebDigest = productionBundleDigest(productionBundleInputs(repo, web));
if (!existsSync(referenceManifest) || !manifestCurrent(readJson(referenceManifest), expectedWebDigest) || !existsSync(referenceDist)) {
  execFileSync(process.execPath, [resolve(import.meta.dirname, 'build-production-candidate.mjs'), 'web'], {
    cwd: repo, stdio: 'inherit', maxBuffer: 1 << 28,
  });
}

mkdirSync(distDir, { recursive: true });
mkdirSync(hostDir, { recursive: true });
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  VITE_REACH_LOCAL_171: '1',
  REACH_KERNEL_INPUT: kernelInput,
  BUILD_ID: 'reach-v18-finale-03-private-local',
});

process.chdir(web);
const timingRaw = JSON.parse(readFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), 'utf8'));
timingRaw.ruleSets.expedition.cosmicScaleFinale = {
  enabled: true,
  outwardSeconds: 120,
  horizonSeconds: 20,
  returnSeconds: 120,
  allowSkipOnError: true,
  expeditionFinaleLifecycle: true,
};
const enabledTimingRaw = structuredClone(timingRaw);
enabledTimingRaw.ruleSets.expedition.cosmicScaleFinale.enabled = true;
enabledTimingRaw.profiles['screensaver-power'].travel.boundsSeconds = [8, 12];
enabledTimingRaw.ruleSets.expedition.observationSeconds = [6, 12];
enabledTimingRaw.ruleSets.expedition.directedLegOverrides['l-v14-herculesa|earth'] = {
  kind: 'local', travelSeconds: 40,
  reason: 'Direct Earth return after the terminal expedition stop (FINALE-04 owner demo cadence).',
};
writeFileSync(resolve(pending, 'timing-bundle.json'), JSON.stringify(enabledTimingRaw, null, 2) + '\n');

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
  build: { outDir: distDir, emptyOutDir: false },
});

const indexPath = resolve(distDir, 'index.html');
const timingInject = `<script>window.__reachLocalTiming=${JSON.stringify(enabledTimingRaw)}</script>`;
writeFileSync(indexPath, readFileSync(indexPath, 'utf8').replace('</head>', `${timingInject}</head>`));

mkdirSync(resolve(distDir, 'reach-kernel'), { recursive: true });
for (const file of ['index.json', 'positions.bin']) {
  copyFileSync(resolve(kernelInput, file), resolve(distDir, 'reach-kernel', file));
}
for (const rel of ['reach-smallbodies', 'reach-survey']) {
  cpSync(resolve(referenceDist, rel), resolve(distDir, rel), { recursive: true });
}
mkdirSync(resolve(distDir, 'cmb-journey'), { recursive: true });
for (const file of ['cmb-512.f16', 'web.bin', 'web.json', 'cmb.json']) {
  const src = resolve(assetSrc, file);
  if (!existsSync(src)) throw new Error('Missing restricted finale asset: ' + file);
  copyFileSync(src, resolve(distDir, 'cmb-journey', file));
}

// Native host from production planner base (not the preserved R3 candidate folder).
const plannerHost = resolve(repo, 'artifacts/v18-integration/planner-host');
if (!existsSync(plannerHost)) {
  execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/build-production-planner.mjs')], {
    cwd: repo, stdio: 'inherit', maxBuffer: 1 << 28,
  });
}
cpSync(plannerHost, hostDir, { recursive: true });
cpSync(distDir, resolve(hostDir, 'dist'), { recursive: true });

const jump = JSON.parse(execFileSync(process.execPath, [
  resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--production-successor', '--validate'],
  { encoding: 'utf8', cwd: web, maxBuffer: 1 << 28 }));

const sha256File = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const manifest = {
  schema: 'reach.v18-finale-03-private-local.v1',
  buildId: 'reach-v18-finale-03-private-local',
  nonDistributable: true,
  wmapClearance: 'outstanding',
  successorBuildId: expectedBuildId,
  stopCount: jump.stops.length,
  timing: { outwardSeconds: 120, horizonSeconds: 20, returnSeconds: 120 },
  cosmicScaleFinaleEnabled: true,
  createdAt: new Date().toISOString(),
  host: hostDir,
  webDist: distDir,
  distSha256: sha256File(resolve(distDir, 'index.html')),
};
writeFileSync(resolve(pending, 'FINALE-03-PRIVATE-MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n');
writeFileSync(resolve(pending, 'NON-DISTRIBUTABLE.txt'),
  'REACH-V18-FINALE-03 private-local integration build. Not for redistribution. WMAP clearance outstanding.\n');

if (existsSync(outRoot)) rmSync(outRoot, { recursive: true, force: true });
mkdirSync(outRoot, { recursive: true });
for (const name of ['dist', 'host', 'timing-bundle.json', 'FINALE-03-PRIVATE-MANIFEST.json', 'NON-DISTRIBUTABLE.txt']) {
  cpSync(resolve(pending, name), resolve(outRoot, name), { recursive: true });
}
rmSync(pending, { recursive: true, force: true });

console.log(JSON.stringify({ outRoot, host: resolve(outRoot, 'host'), stopCount: jump.stops.length }, null, 2));