// Records every checkpoint an ordinary (flag off) build writes around each existing visit, so two Universe trees can be compared.
//   REACH_WEB_ROOT=<tree> node checkpoints.mjs <out.json>
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';
const { subtle } = globalThis.crypto;
Object.defineProperty(globalThis, 'crypto', { value: { subtle, randomUUID: () => '00000000-0000-4000-8000-000000000018' }, configurable: true });
const target = resolve(process.argv[2]);
let draw = 1; Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;
const { make, step, modules } = await directorFixture();
const { pilot, solar, kernel, timing, nav, recipes } = modules;
const dir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(dir, 'index.json')), new Uint8Array(readFileSync(resolve(dir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z'), now = Date.now; Date.now = () => wall;
const timed = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: nav.REACH_LOCAL_ROUTE_ID });
const text = r => JSON.stringify(r.director.capture());
const out = { web, visits: {}, order: null }; let restored = 0, subjects = 0;
const stops = make(null, timed, timing.localProductionTiming()).director.stops.map(s => s.id);
out.order = stops;
const only = process.argv[3]?.split(',');
for (const id of stops.slice(1)) for (const direction of ['outbound', 'inbound']) {
  if (only && !only.includes(id)) continue;
  if (id === stops.at(-1) && direction === 'inbound') continue;
  draw = 1;
  try {
    const r = make(null, timed, timing.localProductionTiming()), saves = [];
    r.director.startAstronomicalApproach(id, direction);
    let departures = 0, seen = false;
    for (let guard = 0; guard < 80 && departures < 4; guard++) {
      const s = r.director.capture(); saves.push(JSON.stringify(s));
      if (s.phase.kind === 'departure' && s.phase.sourceId !== undefined && seen) departures++; else if (departures) break;
      if (s.phase.kind === 'demonstration' || s.phase.kind === 'dwell' || s.phase.kind === 'observe' || s.phase.kind === 'binary' || s.phase.kind === 'flyby') seen = true;
      step(r, s.phase.kind === 'departure' ? Math.max(.01, s.phase.duration / 3.5) : Math.max(1e-3, (s.phase.duration - s.phase.elapsed) / 1.0));
    }
    const leaving = saves.filter(s => JSON.parse(s).phase.kind === 'departure').at(-1), saved = leaving && JSON.parse(leaving);
    if (saved?.phase.encounterMotion) { subjects++;
      // A saved departure with a continued clock restores to the same checkpoint.
      const again = JSON.parse(text(make(saved, timed, timing.localProductionTiming())));
      if (JSON.stringify(again.phase) !== JSON.stringify(saved.phase)) throw new Error('restore differs');
      restored++; }
    out.visits[id + '|' + direction] = { saves: saves.length, schema: saved?.schema, motion: saved?.phase.encounterMotion ?? null,
      kinds: saves.map(s => JSON.parse(s)).map(s => s.phase.kind + ' ' + s.destinationId).join(', '),
      hash: createHash('sha256').update(saves.join('\n')).digest('hex') };
  } catch (e) { out.visits[id + '|' + direction] = { error: e.message }; }
}
// The older untimed voyage: no timing record, so a continued clock must never be written.
if (!only) { const r = make(null), hash = createHash('sha256'); let saves = 0, clocks = 0;
  for (let guard = 0; guard < 1400; guard++) { const s = r.director.capture(); hash.update(JSON.stringify(s)); saves++;
    if (s.phase.encounterMotion) clocks++;
    step(r, Math.max(1e-3, s.phase.duration - s.phase.elapsed)); }
  out.untimed = { saves, clocks, stop: r.director.capture().destinationId, hash: hash.digest('hex') }; console.log('untimed', JSON.stringify(out.untimed)); }
const v = Object.values(out.visits);
console.log(web, 'visits', v.length, 'errors', v.filter(x => x.error).length, v.find(x => x.error)?.error ?? '', 'departures with a continued clock', subjects, 'restored', restored, 'checkpoints', v.reduce((a, x) => a + (x.saves ?? 0), 0));
writeFileSync(target, JSON.stringify(out, null, 1));
