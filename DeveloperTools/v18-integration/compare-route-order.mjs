// Emits REACH-V18-STABILIZATION-02R route-order comparison (V17.1 250 vs V18 integration 259).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { host, read, web } from '../reach-timing-fixture.mjs';

const outDir = resolve(host, 'development/v18-stabilization-02R');
mkdirSync(outDir, { recursive: true });

const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const integration = JSON.parse(execFileSync(process.execPath, [
  resolve(host, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'],
  { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));
const v18Ids = integration.stops.map(s => s.id);

const extra = v18Ids.filter(id => !baseline.includes(id));
const missing = baseline.filter(id => !v18Ids.includes(id));

const baselineIndex = new Map(baseline.map((id, i) => [id, i]));
const v18Index = new Map(v18Ids.map((id, i) => [id, i]));

const reorderMoves = [];
for (const id of baseline) {
  if (!extra.includes(id)) {
    const oldI = baselineIndex.get(id);
    const newI = v18Index.get(id);
    const oldBefore = oldI > 0 ? baseline[oldI - 1] : null;
    const oldAfter = oldI < baseline.length - 1 ? baseline[oldI + 1] : null;
    const newBefore = newI > 0 ? v18Ids[newI - 1] : null;
    const newAfter = newI < v18Ids.length - 1 ? v18Ids[newI + 1] : null;
    if (oldBefore !== newBefore || oldAfter !== newAfter) {
      reorderMoves.push({ id, oldIndex: oldI, newIndex: newI, oldBefore, oldAfter, newBefore, newAfter });
    }
  }
}

const insertions = extra.map(id => {
  const newIndex = v18Index.get(id);
  return {
    id,
    newIndex,
    inbound: newIndex > 0 ? v18Ids[newIndex - 1] : null,
    outbound: newIndex < v18Ids.length - 1 ? v18Ids[newIndex + 1] : null,
    baselinePredecessor: baseline.filter(bid => v18Index.get(bid) < newIndex).at(-1) ?? null,
  };
});

function legConsequence(id, oldIndex, newIndex) {
  const notes = [];
  if (oldIndex !== newIndex) notes.push('routeIndex remapped on migration if destination is current or pending');
  if (id === 'mars' || id === 'sun') notes.push('inner-solar distance-order reconciliation (epoch-aware D-H)');
  if (id.startsWith('star:') || id === 'l-v18-kepler16') notes.push('stellar outbound leg uses transitional restore when pinned to baseline successor');
  return notes;
}

const report = {
  taskId: 'REACH-V18-STABILIZATION-02R-ROUTE-ORDER',
  measuredAt: new Date().toISOString(),
  baselineStopCount: baseline.length,
  integrationStopCount: v18Ids.length,
  extraCount: extra.length,
  missing,
  extra,
  insertions,
  reorderMoves: reorderMoves.map(entry => ({
    ...entry,
    intent: entry.id === 'mars' || entry.id === 'sun'
      ? 'intentional_distance_order'
      : entry.newBefore?.startsWith('l-v18-b') || entry.newAfter?.startsWith('l-v18-b')
        ? 'batch_insertion_neighbour_shift'
        : entry.id === 'star:c10818' || entry.newBefore === 'l-v18-kepler16'
          ? 'batch01_kepler16_gateway_insertion'
          : 'incidental_subsequence_drift',
    journeyConsequences: legConsequence(entry.id, entry.oldIndex, entry.newIndex),
  })),
  strictSubsequencePrefix: (() => {
    let bi = 0;
    for (const id of v18Ids) if (bi < baseline.length && id === baseline[bi]) bi++;
    return bi;
  })(),
};

writeFileSync(resolve(outDir, 'route-order-diff.json'), JSON.stringify(report, null, 2));

const md = [
  '# V17.1 production (250) vs V18 integration (259) — route order',
  '',
  `Measured: ${report.measuredAt}`,
  '',
  `Baseline: ${report.baselineStopCount} stops. Integration: ${report.integrationStopCount} stops.`,
  `New destinations (${report.extraCount}): ${extra.join(', ')}`,
  missing.length ? `Missing from integration: ${missing.join(', ')}` : 'All baseline ids present.',
  `Strict subsequence prefix match: ${report.strictSubsequencePrefix} / ${report.baselineStopCount}.`,
  '',
  '## Insertions',
  ...insertions.map(i => `- **${i.id}** @ V18 index ${i.newIndex}: after \`${i.inbound}\`, before \`${i.outbound}\``),
  '',
  '## Reordered baseline destinations (neighbour / index changes)',
  ...report.reorderMoves.map(r =>
    `- **${r.id}** ${r.oldIndex}→${r.newIndex}: V17 neighbours [\`${r.oldBefore}\`, \`${r.oldAfter}\`] → V18 [\`${r.newBefore}\`, \`${r.newAfter}\`] — _${r.intent}_`),
  '',
  '## Journey state (no silent repair)',
  '- **Completed** stops remain valid ids; index remapping applies only when the active checkpoint is remapped by parse.',
  '- **Current** outbound/inbound legs pinned to baseline successors require `transitionFromRouteLength: 250` on the 259-stop route.',
  '- **Pending** destinations after the active leg follow expanded metric order; strict subsequence is not preserved.',
  '',
  'Full machine-readable detail: `route-order-diff.json`.',
].join('\n');
writeFileSync(resolve(outDir, 'ROUTE-ORDER-REPORT.md'), md);
console.log('Wrote', resolve(outDir, 'ROUTE-ORDER-REPORT.md'), report.reorderMoves.length, 'reorders', insertions.length, 'insertions');