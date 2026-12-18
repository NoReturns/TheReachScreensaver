// Provenance inputs for the V18 production successor web bundle and staged native host.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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

export { distSurveyHashes, gitHead, readJson } from './integration-planner-provenance.mjs';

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
  const manifestPath = resolve(repo, 'artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json');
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

export async function productionPlannerInputs(repo, web, exeHash, timingJson, referenceDist) {
  const survey = await distSurveyHashes(referenceDist);
  const manifestPath = resolve(repo, 'artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json');
  const webPackageDigest = existsSync(manifestPath) ? readJson(manifestPath).packageDigest : null;
  return {
    schema: 'reach.v18-production-planner-host.v1',
    buildId: expectedBuildId,
    screensaverHead: gitHead(resolve(repo, '.')),
    universeHead: gitHead(web),
    universeReachDigest: universeReachDigest(web),
    toolingDigest: plannerToolingDigest(repo),
    webPackageDigest,
    exeHash,
    timingDigest: hashText(timingJson),
    referenceBundle: referenceDist,
    survey,
    kernel: kernelDigest(repo),
  };
}

export function productionPlannerDigest(inputs) {
  return digestRecord({ ...inputs, referenceBundle: undefined });
}

export function manifestCurrent(manifest, expectedDigest) {
  return manifest?.packageDigest === expectedDigest && manifest?.buildId === expectedBuildId;
}