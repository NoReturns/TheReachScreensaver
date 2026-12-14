// How fast any body that looks at least 12 pixels in radius moves across a 1920x1080 picture, in pixels per second.
//   node sweep.mjs [subject ...]
import { THREE, load } from './load.mjs';
const focal = 1158, m = await load([['reach/ReachV18Batch1.ts', '*']]);
export function sweep(id, end, start = 0) {
  const system = m.V18_SYSTEMS[id], see = t => {
    const { eye, look, up } = m.v18Pose(id, t), right = new THREE.Vector3().crossVectors(look, up).normalize(), top = new THREE.Vector3().crossVectors(right, look);
    const all = m.v18Positions(id, t);
    return system.bodies.map((b, i) => { const v = all[i].sub(eye), z = v.dot(look), r = focal * b.radius / system.unit / v.length();
      const x = focal * v.dot(right) / z, y = focal * v.dot(top) / z;
      return z > 0 && r >= 12 && Math.abs(x) < 960 + r && Math.abs(y) < 540 + r ? [x, y] : null; });
  };
  const rows = [];
  for (let t = start; t < end; t += .1) { const a = see(t), b = see(t + .1);
    a.forEach((p, i) => { if (p && b[i]) rows.push([Math.hypot(b[i][0] - p[0], b[i][1] - p[1]) * 10, t, system.bodies[i].name]); }); }
  return rows.sort((a, b) => b[0] - a[0]);
}
if (process.argv[1].endsWith('sweep.mjs')) for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(m.V18_SYSTEMS)) {
  const rows = sweep(id, 400), seconds = {};
  for (const [v, t, n] of rows) { const k = n + '@' + (t | 0); seconds[k] = Math.max(seconds[k] ?? 0, Math.round(v)); }
  console.log(id, Object.entries(seconds).slice(0, 12).map(e => e.join(' ')).join(', '));
}
