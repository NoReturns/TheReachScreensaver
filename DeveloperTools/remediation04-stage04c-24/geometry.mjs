// Reconstruct authored buffers independently of the browser draw probe.
import assert from 'node:assert/strict';
import { directorFixture } from '../reach-timing-fixture.mjs';

const { modules } = await directorFixture();
const layers = { dragon: modules.fieldSamples.reachV16Stage2Samples['dragon-arc'],
  zigzag: modules.lensSamples.reachV16Stage4Samples.zigzag,
  '3c236': modules.radioSamples.reachV16Stage3Samples['3c236'],
  '3c279': modules.lensSamples.reachV16Stage4Samples['3c279'] };
const results = {};
for (const [id, layer] of Object.entries(layers)) {
  const points = [], groups = {};
  layer((x, y, z, size, gain, red, green, blue, channel) => {
    points.push(x, y, z);
    const key = id === 'zigzag' ? red : channel;
    (groups[key] ??= []).push([x,y,z]);
  }, new modules.fieldRng.Rng(0x82401987));
  let hash = 2166136261;
  for (const byte of new Uint8Array(new Float32Array(points).buffer)) hash = Math.imul(hash ^ byte, 16777619);
  const result = results[id] = { count: points.length / 3, positionFNV: hash >>> 0 };
  if (id === 'zigzag') {
    for (const [key, red] of [['deflectorArc', .72], ['counterImage', .71]]) {
      const samples = groups[red];
      const xyz = [0,1,2].map(i => samples.reduce((sum,p) => sum+p[i],0) / samples.length);
      assert.ok(key === 'deflectorArc' ? xyz[0] < -.4 : xyz[0] > .9);
      result[key] = { count: samples.length, xyz };
    }
  }
  if (id === '3c236' || id === '3c279') {
    result.extents = Object.fromEntries(Object.entries(groups).map(([channel, samples]) => {
      const bounds = [0,1,2].map(i => {
        const values = samples.map(p => p[i]);
        return [Math.min(...values), Math.max(...values)];
      });
      return [channel, { count: samples.length, bounds }];
    }));
  }
}
console.log(JSON.stringify(results));
