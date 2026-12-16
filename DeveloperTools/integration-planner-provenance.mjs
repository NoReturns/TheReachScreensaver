// Shared provenance inputs for the V18 integration candidate bundle and planner host.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const expectedBuildId = 'reach-v18-integration-stage-03c';

export { expectedBuildId };

export function gitHead(cwd) {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();
}

export function hashBuffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

export function hashText(text) {
  return hashBuffer(Buffer.from(text, 'utf8'));
}

export function hashFileSync(path) {
  return hashBuffer(readFileSync(path));
}

export function hashFile(path) {
  return new Promise((done, fail) => {
    const hash = createHash('sha256');
    createReadStream(path).on('data', chunk => hash.update(chunk)).on('end', () => done(hash.digest('hex'))).on('error', fail);
  });
}

const reachSources = [
  'ReachExpeditionTiming.ts',
  'ReachRecipeRevisions.ts',
  'ReachStellarPhotosphereIntegration.ts',
  'ReachV18IntegrationGate.ts',
  'ReachVoyageDirector.ts',
  'ReachDestinations.ts',
];

export function universeReachDigest(web) {
  return hashText(reachSources.map(name => readFileSync(resolve(web, 'src/reach', name), 'utf8')).join('\n'));
}

export function candidateToolingDigest(repo) {
  return hashText(readFileSync(resolve(repo, 'DeveloperTools/v18-integration/build-integration-candidate.mjs'), 'utf8'));
}

export function plannerToolingDigest(repo) {
  const files = [
    'DeveloperTools/build-integration-planner.mjs',
    'DeveloperTools/build-destination-planner.mjs',
    'DeveloperTools/list-destination-jumps.mjs',
  ];
  return hashText(files.map(rel => readFileSync(resolve(repo, rel), 'utf8')).join('\n'));
}

export function surveySourceHashes(repo) {
  const bootesField = resolve(repo, 'development/v18-stage05b-2a/local/field.bin');
  const bootesManifest = resolve(repo, 'development/v18-stage05b-2a/manifest.json');
  const comaField = resolve(repo, 'artifacts/v18-integration/coma-desi/field.bin');
  const comaManifest = resolve(repo, 'artifacts/v18-integration/coma-desi/manifest.json');
  if (!existsSync(bootesField)) throw new Error('Missing Boötes survey source: ' + bootesField);
  if (!existsSync(comaField)) throw new Error('Missing Coma DESI pack. Run build-coma-desi-pack.mjs');
  return {
    bootesField: hashFileSync(bootesField),
    bootesManifest: hashFileSync(bootesManifest),
    comaField: hashFileSync(comaField),
    comaManifest: hashFileSync(comaManifest),
  };
}

export function kernelDigest(repo) {
  const kernelInput = resolve(repo, 'artifacts/v18-batch03/kernel');
  const index = resolve(kernelInput, 'index.json');
  const bin = resolve(kernelInput, 'positions.bin');
  return {
    kernelInput,
    index: hashFileSync(index),
    positions: hashFileSync(bin),
  };
}

/** Inputs that must match before the canonical web/dist bundle is current. */
export function candidateBundleInputs(repo, web, { coma = true } = {}) {
  return {
    schema: 'reach.v18-integration-candidate.v1',
    buildId: expectedBuildId,
    comaEnabled: coma,
    universeHead: gitHead(web),
    universeReachDigest: universeReachDigest(web),
    toolingDigest: candidateToolingDigest(repo),
    timingDefaults: hashFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json')),
    kernel: kernelDigest(repo),
    surveySources: surveySourceHashes(repo),
  };
}

export function digestRecord(record) {
  return hashText(JSON.stringify(record));
}

export async function distSurveyHashes(distDir) {
  return {
    bootesField: await hashFile(resolve(distDir, 'reach-survey/bootes-void/field.bin')),
    bootesManifest: await hashFile(resolve(distDir, 'reach-survey/bootes-void/manifest.json')),
    comaField: await hashFile(resolve(distDir, 'reach-survey/coma-cluster/field.bin')),
    comaManifest: await hashFile(resolve(distDir, 'reach-survey/coma-cluster/manifest.json')),
  };
}

/** Inputs for the packaged planner host (includes built reference bundle fingerprints). */
export async function plannerHostInputs(repo, web, exeHash, timingJson, referenceDist) {
  const survey = await distSurveyHashes(referenceDist);
  const indexHtml = resolve(referenceDist, 'index.html');
  const mainAsset = existsSync(indexHtml) ? hashFileSync(indexHtml) : null;
  const candidateManifestPath = resolve(repo, 'artifacts/v18-integration/web/CANDIDATE-MANIFEST.json');
  const candidatePackageDigest = existsSync(candidateManifestPath)
    ? readJson(candidateManifestPath).packageDigest : null;
  return {
    schema: 'reach.v18-integration-planner-host.v2',
    buildId: expectedBuildId,
    universeHead: gitHead(web),
    universeReachDigest: universeReachDigest(web),
    toolingDigest: plannerToolingDigest(repo),
    candidatePackageDigest,
    exeHash,
    timingDigest: hashText(timingJson),
    referenceBundle: referenceDist,
    referenceIndex: mainAsset,
    survey,
    kernel: kernelDigest(repo),
  };
}

export function plannerHostDigest(inputs) {
  return digestRecord({ ...inputs, referenceBundle: undefined });
}

export function candidateBundleDigest(inputs) {
  return digestRecord(inputs);
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function manifestCurrent(manifest, expectedDigest) {
  return manifest?.packageDigest === expectedDigest && manifest?.buildId === expectedBuildId;
}