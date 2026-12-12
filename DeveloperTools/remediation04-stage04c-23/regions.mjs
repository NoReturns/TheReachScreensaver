import assert from 'node:assert/strict';
import { directorFixture } from '../reach-timing-fixture.mjs';

const { modules, make } = await directorFixture();
const { fieldSamples, fieldRng, fieldFrames } = modules;
const model = make(null).world.galaxies.model(0);
const points = [];
fieldSamples.reachV16Stage2Samples['milky-way-exterior'](
  (x, y, z) => points.push(x, y, z), new fieldRng.Rng(0x82401987), model);
let hash = 2166136261;
for (const byte of new Uint8Array(new Float32Array(points).buffer)) hash = Math.imul(hash ^ byte, 16777619);
const targets = [...fieldSamples.MILKY_WAY_REACH_NEBULAE.map(l => [l.id, l.ra, l.dec, l.distancePc]),
  ...fieldSamples.MILKY_WAY_EXTRA_NEBULAE];
const regions = targets.map(([id, ra, dec, pc], i) => {
  const position = fieldFrames.raDecToScene(ra, dec).multiplyScalar(pc);
  const expected = model.toLocal(position).divideScalar(model.radius);
  const start = points.length - (targets.length - i) * 92 * 3;
  const mean = expected.clone().setScalar(0);
  for (let j = 0; j < 67; j++) mean.add(expected.clone().fromArray(points, start + j * 3));
  const error = mean.divideScalar(67).distanceTo(expected);
  assert.ok(error < .01, id);
  return { id, xyz: expected.toArray(), error };
});
console.log(JSON.stringify({ count: points.length / 3, positionFNV: hash >>> 0, regions,
  radius: model.radius, center: model.center.toArray(), basis: model.p.basis.toArray() }));
