// Rebuild the V18 planner host when the Universe or host source, installed package or planner tooling has changed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildProductionPlanner, plannerExecutableCurrent } from './build-production-planner.mjs';
import {
  manifestCurrent,
  plannerPacks,
  plannerRoot,
  productionPlannerDigest,
  productionPlannerInputs,
  readJson,
  treeDigest,
} from './production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(process.argv[2] ?? resolve(repo, '../Universe'));
// Optional: another unpacked package and planner folder, for checking a package that is not installed.
const root = resolve(process.argv[4] ?? plannerRoot(repo));
const host = resolve(root, 'host');
const installed = resolve(process.argv[3] ?? resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver'));
for (const pack of plannerPacks) {
  if (!existsSync(resolve(installed, 'dist', pack))) throw new Error('The package is missing dist/' + pack + '. Install a V18 package.');
}

const plannerJson = execFileSync(process.execPath,
  [resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web, '--planner', '--production-successor', '--validate'],
  { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 });
// Fingerprint before building. An edit made during a build then leaves the host stale for the next launch.
const inputs = productionPlannerInputs(repo, web, plannerJson, resolve(installed, 'dist'));
const manifestPath = resolve(host, 'PRODUCTION-PLANNER-MANIFEST.json');
const manifest = existsSync(manifestPath) ? readJson(manifestPath) : null;
const current = manifestCurrent(manifest, productionPlannerDigest(inputs))
  && existsSync(resolve(host, 'dist')) && treeDigest(host, ['dist']) === manifest.distDigest
  && plannerExecutableCurrent(host, manifest, inputs);
if (!current) {
  mkdirSync(root, { recursive: true });
  try {
    await buildProductionPlanner({ repo, web, root, installed, inputs, plannerDocument: JSON.parse(plannerJson) });
  } catch (error) {
    // The planner shows this text in a dialog. Keep the cause and leave out the stack.
    console.error(error.message.replace(/\x1b\[[\d;]+m/g, '').split(/\r?\n/).filter(line => !/^\s+at /.test(line)).join('\n').trim());
    process.exit(1);
  }
}
console.log(current ? 'current' : 'rebuilt');
