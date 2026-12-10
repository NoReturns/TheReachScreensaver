// Stage 04A authored encounter inventory: one row per authored recipe (139), from the executable
// registry, the timing catalogue, the production jump tokens, the encounter source modules and the
// accepted Audit 04 destination inventory. Read-only.
//   node inventory.mjs <out-dir>
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const outDir = resolve(process.argv[2] ?? resolve(host, 'development/remediation04-stage04a/inventory'));
mkdirSync(outDir, { recursive: true });
const { modules } = await directorFixture();
const { recipes, timing, director } = modules;
const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
const tokens = director.REACH_DESTINATION_JUMP_STOPS.map(s => s.id);
const labels = Object.fromEntries(director.REACH_DESTINATION_JUMP_STOPS.map(s => [s.id, s.label]));

// Audit 04 rows: | Route | Jump | Name | Stable ID | Type | Introduction | Class and tags | Active subject | Hold camera / s | Clock | Assets | Findings |
const audit = {};
for (const line of readFileSync(resolve(host, 'development/REACH-V17-AUDIT-04-DESTINATION-INVENTORY.md'), 'utf8').split('\n')) {
  const cells = line.split('|').slice(1, -1).map(c => c.trim());
  if (cells.length !== 12 || !/^\d+$/.test(cells[0])) continue;
  const id = cells[3].replace(/`/g, '');
  audit[id] = { route: +cells[0], type: cells[4], introduction: cells[5], cls: cells[6].split(' / ')[0], tags: cells[6].split(' / ').slice(1).join(' / '),
    subject: cells[7].replace(/\[.*?\]\(.*?\)\.?/g, '').trim(), camera: cells[8], clock: cells[9], assets: cells[10], findings: cells[11] };
}

// Implementing module: the encounter source module (not samples, not the director) that names the encounter id.
const src = resolve(web, 'src/reach');
const sources = readdirSync(src).filter(f => /^Reach(V1\d|Stage\d|V15Orc1).*\.ts$/.test(f) && !/Samples/.test(f))
  .map(f => [f, readFileSync(resolve(src, f), 'utf8')]);
const ORDER = ['ReachV17', 'ReachV16', 'ReachV15', 'ReachV14', 'ReachV13', 'ReachV12', 'ReachStage'];
function module(encounter) {
  const hits = sources.filter(([, text]) => text.includes(`'${encounter}'`) || text.includes(`"${encounter}"`)
    || new RegExp(`\\b${encounter.replace(/[-]/g, '\\-')}\\s*:`).test(text)).map(([f]) => f);
  // Pose modules first (stage, batch, ORC 1); view, layer and dispatcher files supply presentation only.
  const pose = f => /Stage\d|Batch|Orc1/.test(f) && !/View|Layers/.test(f) ? 0 : 1;
  hits.sort((a, b) => pose(a) - pose(b) || ORDER.findIndex(p => a.startsWith(p)) - ORDER.findIndex(p => b.startsWith(p)));
  const layers = hits.filter(f => /View|Layers/.test(f));
  const main = hits.find(f => pose(f) === 0) ?? hits[0];
  return (main ?? (encounter === 'whirlpool-companion' ? 'ReachStage1.ts (reachWhirlpoolPose)' : 'unresolved'))
    + (layers.length && main !== layers[0] ? ' + ' + layers.join(', ') : '');
}
const infrastructure = row => [
  /irregular|nucleus|comet|asteroid|arrokoth|mesh/i.test(row?.assets + row?.subject) && 'irregular body',
  /BlackHole|lensing|accretion/i.test(row?.assets + row?.subject + row?.tags) && 'BlackHolePass / lensing',
  /image|\.jpg|\.png|\.webp|\.ktx2/i.test(row?.assets) && 'encounter imagery',
  /layer|points|seeded|procedural/i.test(row?.assets + row?.subject) && 'authored point/procedural layer',
  /Stage1View|ReachStage1View/i.test(row?.assets) && 'Stage1View layer',
].filter(Boolean);

// Batch proposal (Stage 04A organizational, adjustable). Specialized executable classes and authored
// cinematic/multi-element encounters (A5) carry the most restoration and readiness risk: 04B. Camera-led
// spatial encounters share pose modules and observation patterns: 04C, grouped by module family.
const PILOTS = { 'comet-67p': 'Stage 04A pilot', 'alpha-binary': 'Stage 04A pilot', 'sagittarius-a': 'Stage 04A pilot' };
function batch(recipeId, cls, mod) {
  if (PILOTS[recipeId]) return '04A';
  if (cls === 'A5' || cls === 'A4' || /Orc1|whirlpool/i.test(mod)) return '04B';
  return '04C';
}
function disposition(cls, recipeId) {
  if (PILOTS[recipeId]) return 'pilot (candidate exists)';
  if (cls === 'A0') return 'remediate: static hold; needs a living observation composition';
  if (cls === 'A1') return 'review: camera-led; likely needs an observation composition';
  if (cls === 'A2' || cls === 'A3') return 'review: subject animation continues; hold may be retainable';
  return 'review: structured authored motion; join and dwell composition needed';
}

const rows = [];
for (const [destinationId, row] of Object.entries(catalogue.destinations)) {
  if (!row[2]) continue;
  const recipeId = recipes.recipeIdFor(destinationId);
  const revisions = [...recipes.REACH_RECIPE_REVISIONS.get(recipeId).values()];
  const r1 = revisions.find(r => r.revision === 1);
  const a = audit[destinationId];
  const encounter = r1.kind === 'spatial' ? r1.encounterId : r1.kind;
  const mod = r1.kind === 'alpha-binary' ? 'ReachAlphaCentauri.ts (ReachAlphaCinematic)'
    : r1.kind === 'sagittarius' ? 'ReachSagittariusPreview.ts' : module(encounter);
  rows.push({
    token: tokens.indexOf(destinationId), route: a?.route ?? null, destinationId, label: labels[destinationId] ?? destinationId,
    recipeId, executable: revisions.map(r => `@${r.revision}:${r.status}`).join(' '), kind: r1.kind, encounter, module: mod,
    demonstrationSeconds: r1.demonstrationSeconds,
    endpoint: r1.kind === 'alpha-binary' ? 'final-overview shot end (88 s)' : r1.kind === 'sagittarius' ? 'establish pose after 8 legs (136 s)'
      : 'authored pose at progress 1',
    observation: revisions.map(r => `@${r.revision} ${r.observation.kind}`).join('; '),
    auditClass: a?.cls ?? '?', auditTags: a?.tags ?? '', holdCamera: a?.camera ?? '', findings: a?.findings ?? '',
    infrastructure: infrastructure(a), historicalDependencies: r1.kind === 'spatial'
      ? 'shared pose code via reachDeveloperPose; body orientation shared where applicable; cruise aims at progress-0 pose'
      : 'shared interpreter class with frozen table (revision-argument)',
    candidateExists: revisions.some(r => r.status === 'candidate'),
    disposition: disposition(a?.cls, recipeId), batch: batch(recipeId, a?.cls, mod),
    ownerReview: PILOTS[recipeId] ? (recipeId === 'alpha-binary' ? '@2 architecture accepted; @3 pending' : '@2 provisionally accepted (Aster)') : 'not reviewed',
    endpointApproval: 'not approved (production registry empty)', promoted: 'no (accepted channel: @1)',
  });
}
rows.sort((x, y) => (x.route ?? 999) - (y.route ?? 999));
const count = (key) => rows.reduce((m, r) => ({ ...m, [r[key]]: (m[r[key]] ?? 0) + 1 }), {});
const summary = { recipes: rows.length, byKind: count('kind'), byAuditClass: count('auditClass'), byBatch: count('batch'),
  byModule: rows.reduce((m, r) => { const k = r.module.split(' + ')[0]; return { ...m, [k]: (m[k] ?? 0) + 1 }; }, {}), withCandidate: rows.filter(r => r.candidateExists).length,
  approvedEndpoints: timing.REACH_TIMING_APPROVED_ENDPOINTS.size, unresolvedModules: rows.filter(r => r.module === 'unresolved').map(r => r.destinationId) };
writeFileSync(resolve(outDir, 'authored-inventory.json'), JSON.stringify({ summary, rows }, null, 1));
const md = ['# Stage 04A authored encounter inventory (generated)', '',
  'Generated by `DeveloperTools/remediation04-stage04a/inventory.mjs` from the executable registry, the timing catalogue, the',
  'production jump tokens, the encounter source modules and the accepted Audit 04 destination inventory. Audit class and',
  'findings are quoted from Audit 04 (A0 static, A1 camera-led, A2 rigid/orbital change, A3 timed cues, A4 structured local',
  'motion, A5 cinematic). Dispositions and batches are proposals, not approvals. No endpoint is approved; no candidate is promoted.', '',
  '```json', JSON.stringify(summary, null, 1), '```', '',
  '| Route | Token | Destination | Recipe / executable | Kind / encounter | Module | Demo s | Endpoint | Observation | Audit | Hold camera | Findings | Disposition | Batch | Review / approval |',
  '| ---: | ---: | --- | --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows.map(r => `| ${r.route ?? ''} | ${r.token} | ${r.label} (\`${r.destinationId}\`) | \`${r.recipeId}\` ${r.executable} | ${r.kind} / \`${r.encounter}\` | ${r.module} | ${r.demonstrationSeconds} | ${r.endpoint} | ${r.observation} | ${r.auditClass} | ${r.holdCamera} | ${r.findings} | ${r.disposition} | ${r.batch} | ${r.ownerReview}; ${r.endpointApproval} |`)];
writeFileSync(resolve(outDir, 'AUTHORED-INVENTORY.md'), md.join('\n') + '\n');
console.log(JSON.stringify(summary, null, 1));
