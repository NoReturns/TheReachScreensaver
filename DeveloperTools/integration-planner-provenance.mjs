// Shared provenance inputs for the V18 integration candidate bundle and planner host.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';
import { relative, resolve, sep } from 'node:path';

const expectedBuildId = 'reach-v18-integration-stage-03d';

export { expectedBuildId };

export function gitHead(cwd) {
  const root = resolve(cwd);
  try {
    const head = readFileSync(resolve(root, '.git/HEAD'), 'utf8').trim();
    if (head.startsWith('ref:')) {
      return readFileSync(resolve(root, '.git', head.slice(4).trim()), 'utf8').trim();
    }
    return head;
  } catch {
    if (process.platform === 'win32') {
      return execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8', shell: true }).trim();
    }
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  }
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

/**
 * Digest of every file under Universe src/, so uncommitted edits anywhere in the bundle
 * (renderers, survey views, main.ts) mark the package stale, not only the voyage contract.
 */
export function universeReachDigest(web) {
  const root = resolve(web, 'src');
  const files = [];
  const walk = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = resolve(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) files.push(path);
    }
  };
  walk(root);
  const hash = createHash('sha256');
  for (const path of files.map(f => relative(root, f).split(sep).join('/')).sort()) {
    hash.update(path + '\0');
    hash.update(readFileSync(resolve(root, path)));
    hash.update('\0');
  }
  return hash.digest('hex');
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

/** CMB scale journey (Batch 11 Stage 04): bundled beside the planner application, development only. */
export const cmbJourneyFolder = 'development/v18-batch11-stage04';
export const cmbJourneyAssets = ['cmb-512.f16', 'cmb.json', 'web.bin', 'web.json'];
export function cmbJourneyDigest(repo) {
  const files = ['finale.js', 'web.js', 'integrate.mjs'].map(f => 'finale/' + f)
    .concat(cmbJourneyAssets.map(f => 'assets/' + f));
  const hash = createHash('sha256');
  for (const rel of files) {
    const path = resolve(repo, cmbJourneyFolder, rel);
    if (!existsSync(path)) throw new Error('Missing CMB journey input: ' + path);
    hash.update(rel + '\0').update(readFileSync(path)).update('\0');
  }
  return hash.digest('hex');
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
    cmbJourney: cmbJourneyDigest(repo),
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