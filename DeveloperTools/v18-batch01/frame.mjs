// What a 1920x1080 view contains, second by second, from the real camera path. Sizes are radii in pixels, "lit" is the
// illuminated share of the anchor planet's disc, and the bearing is measured from the (first) star.
//   node frame.mjs <subject> [from] [to] [step]
import { THREE, load } from './load.mjs';
const [id, from = 0, to = 200, step = 4] = process.argv.slice(2);
const m = await load([['reach/ReachV18Batch1.ts', '*']]);
const focal = 1158, system = m.V18_SYSTEMS[id];
for (let t = +from; t <= +to; t += +step) {
  const { eye, look, up } = m.v18Pose(id, t), right = new THREE.Vector3().crossVectors(look, up).normalize();
  const top = new THREE.Vector3().crossVectors(right, look), all = m.v18Positions(id, t);
  const seen = system.bodies.map((b, i) => {
    const v = all[i].clone().sub(eye), z = v.dot(look);
    const x = 960 + focal * v.dot(right) / z, y = 540 - focal * v.dot(top) / z, r = focal * b.radius / system.unit / v.length();
    const wide = Math.abs(x - 960) > 960 ? '*' : '';
    return z > 0 && Math.abs(x - 960) < 2880 + r && y + r > 0 && y - r < 1080 ? `${b.name.slice(-3)}${wide}(${x | 0},${y | 0} r${r.toFixed(1)})` : '';
  }).filter(Boolean);
  const near = all.map((p, i) => [i, p.distanceTo(eye) / (system.bodies[i]?.radius ?? 1e-9)]).filter(([i]) => i < system.bodies.length && !system.bodies[i].star).sort((a, b) => a[1] - b[1])[0][0];
  const phase = all[0].clone().sub(all[near]).angleTo(eye.clone().sub(all[near]));
  const next = m.v18Pose(id, t + .1);
  console.log(String(t).padStart(4), (next.look.angleTo(look) * 573).toFixed(1).padStart(5) + '°/s', `lit ${(50 + 50 * Math.cos(phase)).toFixed(0)}%`.padEnd(9), seen.join(' '));
}
