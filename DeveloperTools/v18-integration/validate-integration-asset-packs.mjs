// REACH-V18-STABILIZATION-02: deterministic integration asset inventory (OBL-020 infrastructure).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  candidateBundleDigest,
  candidateBundleInputs,
  readJson,
  hashFileSync,
} from '../integration-planner-provenance.mjs';

const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, 'artifacts/v18-integration');
const candidateDist = resolve(root, 'web/dist');
const hostDist = resolve(root, 'planner-host/dist');
const out = resolve(repo, 'development/v18-stabilization-02/asset-pack-validation.json');

function sha256(path) {
  return hashFileSync(path);
}

function listFiles(dir, prefix = '') {
  const rows = [];
  if (!existsSync(dir)) return rows;
  for (const name of readdirSync(dir)) {
    const path = resolve(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    const st = statSync(path);
    if (st.isDirectory()) rows.push(...listFiles(path, rel));
    else rows.push({ path: rel.replace(/\\/g, '/'), bytes: st.size, sha256: sha256(path) });
  }
  return rows;
}

const cases = [];
const pass = (id, detail) => cases.push({ id, result: 'PASS', ...detail });
const fail = (id, detail) => cases.push({ id, result: 'FAIL', ...detail });

const requiredRuntime = [
  { id: 'bootes_field', rel: 'reach-survey/bootes-void/field.bin', licence: 'DESI-CC-BY-4.0', attribution: 'Notice.md + DesiAttribution.ts' },
  { id: 'bootes_manifest', rel: 'reach-survey/bootes-void/manifest.json', licence: 'DESI-CC-BY-4.0', attribution: 'Notice.md + DesiAttribution.ts' },
  { id: 'coma_field', rel: 'reach-survey/coma-cluster/field.bin', licence: 'DESI-CC-BY-4.0-owner-confirm', attribution: 'Notice.md + DesiAttribution.ts' },
  { id: 'coma_manifest', rel: 'reach-survey/coma-cluster/manifest.json', licence: 'DESI-CC-BY-4.0-owner-confirm', attribution: 'Notice.md + DesiAttribution.ts' },
];

const kernelRoot = resolve(repo, 'artifacts/v18-batch03/kernel');
const kernelIndex = resolve(kernelRoot, 'index.json');
const kernelPositions = resolve(kernelRoot, 'positions.bin');

try {
  assert.ok(existsSync(candidateDist), 'integration candidate dist');
  const manifestPath = resolve(root, 'web/CANDIDATE-MANIFEST.json');
  assert.ok(existsSync(manifestPath));
  const manifest = readJson(manifestPath);
  const expected = candidateBundleDigest(candidateBundleInputs(repo, web, { coma: true }));
  assert.equal(manifest.packageDigest, expected);
  pass('candidate_manifest_digest', { digest: expected.slice(0, 16) + '…' });
} catch (e) { fail('candidate_manifest_digest', { error: e.message }); }

for (const asset of requiredRuntime) {
  for (const base of [candidateDist, hostDist]) {
    const file = resolve(base, asset.rel);
    try {
      assert.ok(existsSync(file), file);
      const size = statSync(file).size;
      assert.ok(size > 0);
      pass(`runtime_${asset.id}_${base === candidateDist ? 'candidate' : 'planner'}`, { bytes: size, sha256: sha256(file).slice(0, 16) + '…' });
    } catch (e) {
      fail(`runtime_${asset.id}_${base === candidateDist ? 'candidate' : 'planner'}`, { error: e.message });
    }
  }
}

try {
  assert.ok(existsSync(kernelIndex) && existsSync(kernelPositions));
  pass('v18_kernel_source', {
    indexSha256: sha256(kernelIndex).slice(0, 16) + '…',
    positionsBytes: statSync(kernelPositions).size,
  });
} catch (e) { fail('v18_kernel_source', { error: e.message }); }

const forbiddenPatterns = [
  { id: 'wmap_cmb_texture', globs: ['**/cmb-512.f16', '**/cmb-coarse-96.f16'], note: 'WMAP ILC — redistribution unresolved' },
  { id: 'sloan_dr8_pack', globs: ['**/sloan-dr8/**', '**/sdss-dr8/**'], note: 'OBL-002 — not cleared' },
];

for (const rule of forbiddenPatterns) {
  const bases = rule.id === 'wmap_cmb_texture'
    ? [{ base: candidateDist, scope: 'candidate_dist' }]
    : [{ base: candidateDist, scope: 'candidate_dist' }, { base: hostDist, scope: 'planner_dist' }];
  let hits = [];
  for (const { base, scope } of bases) {
    if (!existsSync(base)) continue;
    const files = listFiles(base).map(f => f.path);
    for (const pattern of rule.globs) {
      const needle = pattern.replace('**/', '');
      hits.push(...files.filter(f => f.includes(needle.replace('**', ''))).map(p => `${scope}:${p}`));
    }
  }
  const plannerOnlyCmb = rule.id === 'wmap_cmb_texture' && hits.every(h => h.startsWith('planner_dist:cmb-journey/'));
  if (hits.length === 0 || plannerOnlyCmb) {
    pass(`excluded_${rule.id}`, { note: rule.note, plannerDevOnly: plannerOnlyCmb || undefined });
  } else fail(`excluded_${rule.id}`, { hits, note: rule.note });
}

// CMB / web assets must not appear in ordinary integration dist (finale is planner patch only).
const finaleAssetNames = ['cmb-512.f16', 'cmb.json', 'web.bin', 'web.json'];
try {
  const inBundle = listFiles(candidateDist).filter(f => finaleAssetNames.some(n => f.path.endsWith(n)));
  assert.equal(inBundle.length, 0);
  pass('finale_assets_not_in_candidate_dist', { checked: finaleAssetNames });
} catch (e) { fail('finale_assets_not_in_candidate_dist', { error: e.message, found: listFiles(candidateDist).map(f => f.path) }); }

const inventory = {
  candidateDist: existsSync(candidateDist) ? listFiles(candidateDist).length : 0,
  plannerDist: existsSync(hostDist) ? listFiles(hostDist).length : 0,
  survey: requiredRuntime.map(a => ({
    ...a,
    candidateSha256: existsSync(resolve(candidateDist, a.rel)) ? sha256(resolve(candidateDist, a.rel)) : null,
    plannerSha256: existsSync(resolve(hostDist, a.rel)) ? sha256(resolve(hostDist, a.rel)) : null,
  })),
  sourceGenerated: [
    { id: 'bootes_field', source: '05B-2A manifest hash 98ccd84b…', builder: 'DeveloperTools/v18-integration/build-integration-candidate.mjs' },
    { id: 'coma_field', source: '05B-3A DESI-only scene', builder: 'DeveloperTools/v18-integration/build-coma-desi-pack.mjs' },
    { id: 'v18_kernel', source: 'artifacts/v18-batch03/kernel', builder: 'batch03 kernel build' },
  ],
  offlineAvailability: 'All required runtime assets present under artifacts/v18-integration/*/dist when ensure-integration-planner succeeds',
  redistributionSummary: {
    desiBootesComa: 'Favourable — full offline DESI acknowledgement required at packaging',
    sloanUpgrade: 'Excluded until OBL-002 cleared',
    wmapCmb: 'Excluded until written LAMBDA/SMD confirmation',
    cosmicWebBin: 'Original simulation — not in route bundle; size-only gitignore',
  },
};

const report = {
  taskId: 'REACH-V18-STABILIZATION-02-ASSET-PACKS',
  measuredAt: new Date().toISOString(),
  inventory,
  cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : 'fail',
};
writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ verdict: report.verdict, cases: cases.length }, null, 2));
if (report.verdict === 'fail') process.exit(1);