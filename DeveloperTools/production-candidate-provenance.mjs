// Provenance inputs for the V18 production successor web bundle and staged native host.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import {
  digestRecord,
  distSurveyHashes,
  gitHead,
  hashFileSync,
  hashText,
  kernelDigest,
  readJson,
  surveySourceHashes,
  universeReachDigest,
} from './integration-planner-provenance.mjs';

export { distSurveyHashes, gitHead, hashFileSync as hashFile, readJson } from './integration-planner-provenance.mjs';

export const expectedBuildId = 'reach-v18-production-candidate-stabilization-04';

function productionToolingDigest(repo) {
  const files = [
    'DeveloperTools/v18-integration/build-production-candidate.mjs',
    'DeveloperTools/list-destination-jumps.mjs',
    'DeveloperTools/production-candidate-provenance.mjs',
  ];
  return hashText(files.map(rel => readFileSync(resolve(repo, rel), 'utf8')).join('\n'));
}

function plannerToolingDigest(repo) {
  const files = [
    'DeveloperTools/build-production-planner.mjs',
    'DeveloperTools/ensure-production-planner.mjs',
    'DeveloperTools/build-destination-planner.mjs',
    'DeveloperTools/list-destination-jumps.mjs',
    'DeveloperTools/production-candidate-provenance.mjs',
  ];
  return hashText(files.map(rel => readFileSync(resolve(repo, rel), 'utf8')).join('\n'));
}

export function productionBundleInputs(repo, web) {
  return {
    schema: 'reach.v18-production-candidate.v1',
    buildId: expectedBuildId,
    screensaverHead: gitHead(resolve(repo, '.')),
    universeHead: gitHead(web),
    universeReachDigest: universeReachDigest(web),
    toolingDigest: productionToolingDigest(repo),
    timingDefaults: hashFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json')),
    kernel: kernelDigest(repo),
    surveySources: surveySourceHashes(repo),
  };
}

export function productionBundleDigest(inputs) {
  return digestRecord(inputs);
}

export async function productionNativeInputs(repo, web, exeHash, referenceDist) {
  const survey = await distSurveyHashes(referenceDist);
  const manifestPath = resolve(referenceDist, '../PRODUCTION-CANDIDATE-MANIFEST.json');
  const webPackageDigest = existsSync(manifestPath) ? readJson(manifestPath).packageDigest : null;
  const kernelIndex = hashFileSync(resolve(referenceDist, 'reach-kernel/index.json'));
  const kernelPositions = hashFileSync(resolve(referenceDist, 'reach-kernel/positions.bin'));
  return {
    schema: 'reach.v18-production-native-host.v1',
    buildId: expectedBuildId,
    screensaverHead: gitHead(resolve(repo, '.')),
    universeHead: gitHead(web),
    universeReachDigest: universeReachDigest(web),
    toolingDigest: hashText(readFileSync(resolve(repo, 'DeveloperTools/v18-integration/stage-production-native.mjs'), 'utf8')),
    webPackageDigest,
    exeHash,
    referenceBundle: referenceDist,
    survey,
    kernel: { ...kernelDigest(repo), packagedIndex: kernelIndex, packagedPositions: kernelPositions },
  };
}

export function productionNativeDigest(inputs) {
  return digestRecord({ ...inputs, referenceBundle: undefined });
}

/** Content digest of every file under the given files and folders, independent of commits and timestamps. */
export function treeDigest(root, rels) {
  const files = [];
  const walk = path => {
    if (!statSync(path).isDirectory()) files.push(path);
    else for (const name of readdirSync(path)) walk(resolve(path, name));
  };
  for (const rel of rels) walk(resolve(root, rel));
  const hash = createHash('sha256');
  for (const path of files.map(f => relative(root, f).split(sep).join('/')).sort())
    hash.update(path + '\0').update(readFileSync(resolve(root, path))).update('\0');
  return hash.digest('hex');
}

/** Generated planner host. It is rebuilt in place and is never acceptance evidence. */
export const plannerRoot = repo => resolve(repo, 'artifacts/v18-planner');
/** Kernel, survey and mesh packs that the renderer needs. The planner takes them from the installed package. */
export const plannerPacks = ['reach-kernel', 'reach-smallbodies', 'reach-survey'];

/** Native host source, as listed by TheReachScreensaver.csproj. The planner builds its own executable from these files. */
export const nativeHostSources = ['Application', 'Assets', 'Diagnostics', 'Display', 'Journey', 'Native', 'Persistence',
  'Properties', 'Rendering', 'Shaders', 'VisualAssets', 'Program.cs', 'TheReachScreensaver.csproj', 'app.manifest', 'global.json',
  'CREDITS.txt', 'LICENSE', 'PRIVACY.md'];

/** Everything that changes what the planner shows, including uncommitted host and Universe source and texture edits. */
export function productionPlannerInputs(repo, web, timingJson, installedDist) {
  return {
    schema: 'reach.v18-production-planner-host.v3',
    buildId: expectedBuildId,
    universeDigest: treeDigest(web, ['src', 'public', 'index.html', 'vite.config.ts', 'package-lock.json']),
    toolingDigest: plannerToolingDigest(repo),
    hostSourceDigest: treeDigest(repo, nativeHostSources),
    timingDigest: hashText(timingJson),
    packs: treeDigest(installedDist, plannerPacks),
  };
}

export function productionPlannerDigest(inputs) {
  return digestRecord(inputs);
}

export function manifestCurrent(manifest, expectedDigest) {
  return manifest?.packageDigest === expectedDigest && manifest?.buildId === expectedBuildId;
}