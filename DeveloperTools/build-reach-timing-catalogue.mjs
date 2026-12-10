// Regenerate or verify Universe's ReachTimingCatalogue.json from the accepted Audit 03 inventories.
//   node DeveloperTools/build-reach-timing-catalogue.mjs --check   verify the shipped catalogue
//   node DeveloperTools/build-reach-timing-catalogue.mjs --write   rewrite it (Universe working tree)
// Sources: the hash-pinned D-H destination and directed-leg inventories, plus the ten positive-distance
// local exceptions documented in the Audit 03 example bundle. Coincident legs come only from an exact
// zero frozen scientific chord. Nothing here changes route order, identities or scientific distance.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fixtures, host, web } from './reach-timing-fixture.mjs';

const mode = process.argv[2];
assert.ok(mode === '--check' || mode === '--write', 'Use --check or --write');
const pinned = {
  'directed-legs.json': '6447317ec8e6c203f79fa5a981e9eb03b517390cf2c379523d517c8041548c94',
  'destinations.json': 'f3c461643b68f8633185bee61a43003cf294f29ff092e16b04e1ab88585683b0',
};
const input = {};
for (const [name, digest] of Object.entries(pinned)) {
  const bytes = readFileSync(resolve(fixtures, name));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, 'Accepted inventory changed: ' + name);
  input[name] = JSON.parse(bytes);
}
const stops = input['destinations.json'];
const legs = input['directed-legs.json'];
const example = JSON.parse(readFileSync(resolve(host, 'development/audit03/timing-profiles.example.json'), 'utf8'));
const local = new Set(Object.entries(example.ruleSets.expedition.directedLegOverrides)
  .filter(([, rule]) => rule.kind === 'local').map(([pair]) => pair));
assert.equal(local.size, 10);
const profiles = ['A', 'B', 'C', 'D'];
const span = ([low, , high]) => [low, high];

const destinations = {};
const authoredEncounters = {};
for (const stop of stops) {
  const fixed = stop.authoredHoldFixed ? stop.holdSeconds.A[0] : 0;
  if (fixed) assert.ok(profiles.every(p => stop.holdSeconds[p][0] === fixed && stop.holdSeconds[p][2] === fixed), stop.identity);
  destinations[stop.identity] = [stop.category, stop.holdKind, fixed, ...profiles.map(p => span(stop.holdSeconds[p]))];
  // Fixed-duration spatial encounters. Alpha and Sagittarius A* have dedicated recipes.
  if (stop.authoredTreatment && stop.authoredHoldFixed) authoredEncounters[stop.identity] = stop.authoredTreatment;
}
const legTable = {};
for (const leg of legs) {
  const pair = leg.from + '|' + leg.to;
  const kind = leg.frozenChordKm === 0 ? 'coincident' : local.has(pair) ? 'local' : 'ordinary';
  legTable[pair] = [kind, ...profiles.map(p => span(leg.profiles[p].cruise))];
}
assert.ok([...local].every(pair => legTable[pair]?.[0] === 'local'), 'A local exception must be a positive-distance accepted leg');

const row = value => JSON.stringify(value).replaceAll(',', ', ');
const block = (name, table, last) => '  ' + JSON.stringify(name) + ': {\n'
  + Object.entries(table).map(([key, value]) => '    ' + JSON.stringify(key) + ': ' + row(value)).join(',\n')
  + '\n  }' + (last ? '\n' : ',\n\n');
const text = '{\n' + block('destinations', destinations) + block('legs', legTable)
  + block('authoredEncounters', authoredEncounters, true) + '}\n';
const target = resolve(web, 'src/reach/ReachTimingCatalogue.json');
const generated = JSON.parse(text);
if (mode === '--write') writeFileSync(target, text);
else assert.deepEqual(JSON.parse(readFileSync(target, 'utf8')), generated, 'Shipped timing catalogue differs from the accepted inventory');
console.log(JSON.stringify({ catalogue: target, destinations: Object.keys(destinations).length, legs: Object.keys(legTable).length,
  authoredEncounters: Object.keys(authoredEncounters).length,
  classifications: Object.values(legTable).reduce((n, [kind]) => ({ ...n, [kind]: (n[kind] ?? 0) + 1 }), {}),
  sha256: createHash('sha256').update(readFileSync(target)).digest('hex'), mode }));
