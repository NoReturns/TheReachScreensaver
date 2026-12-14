// Prints the neighbours of each Batch 1 destination in both stop lists the application holds.
import { load } from './load.mjs';
const files = [['reach/ReachVoyageDirector.ts', '* as director'], ['reach/ReachV18Batch1.ts', '* as batch']];
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { web } from './load.mjs';
const on = await load(files, true), journey = JSON.parse(readFileSync(resolve(web, 'src/reach/ReachAudit02Order.json'), 'utf8'));
const older = on.director.REACH_PRODUCTION_ROUTE.stops.map(s => s.id);
const name = new Map(on.director.REACH_PRODUCTION_ROUTE.stops.map(s => [s.id, s.label ?? s.id]));
const placed = on.batch.v18Placements.reduce((o, { before, ids }) => o.toSpliced(o.indexOf(before) + 1, 0, ...ids), journey);
for (const id of on.batch.REACH_V18_BATCH1_STOPS.map(s => s.id)) for (const [list, order] of [['journey (D-H)', placed], ['stop registry', older]]) {
  const i = order.indexOf(id); console.log(id.padEnd(16), list.padEnd(14), order.slice(i - 2, i + 3).map(x => name.get(x)).join(' > '));
}
const same = journey.filter(x => older.includes(x)).length; console.log('stops', journey.length, 'shared', same, 'same index', journey.filter((x, i) => older.filter(y => !y.includes('v18'))[i] === x).length);
