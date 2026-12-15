import { load, THREE } from './load.mjs';
const files = [['reach/ReachV18Batch2.ts', '* as batch'], ['reach/ReachV18Registry.ts', '* as registry'], ['reach/ReachVoyageDirector.ts', '* as director'],
  ['reach/ReachPilotRoute.ts', '* as pilot'], ['render/comet/look.ts', '* as look']];
for (const b of [2, 3]) {
  const m = await load(files, b);
  const stops = m.director.REACH_DESTINATION_JUMP_STOPS;
  console.log('batch', b, 'tokens', stops.length, 'last', stops.slice(-4).map(s => s.id).join(','));
  const route = m.director.REACH_PRODUCTION_ROUTE.stops.map(s => s.id), i = route.indexOf('iapetus');
  console.log(' route near Iapetus:', route.slice(i - 2, i + 5).join(' > '), 'stops', route.length);
}
const m = await load(files, 3);
console.log('pole', m.look.ATLAS_POLE, 'earth', m.look.ATLAS_TO_EARTH.toArray().map(x => x.toFixed(3)));
console.log('jets', m.look.ATLAS_JETS.map(j => j.mean.toArray().map(x => x.toFixed(3)).join(' ')));
console.log('dust rate kg/s', m.look.ATLAS_DUST_RATE.toFixed(1), 'area rate km2/s', m.look.ATLAS_AREA_RATE.toExponential(3));
const sun = new THREE.Vector3(1, 0, 0);
for (const t of [0, 20, 60, 100, 160, 250, 600]) { const p = m.batch.v18BodyPose('atlas3i', sun, new THREE.Vector3(), t); console.log(' t', t, 'distance km', p.offset.length().toFixed(1)); }
