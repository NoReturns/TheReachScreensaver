// Stage 03D-R1 (SAT-02): peculiar motion of the particles near the camera, 03D against R1 equations, in 10 s windows of the
// Treatment C traversal. Peculiar = position minus the Keplerian guiding centre. A track "curls" when its net displacement is
// under 60% of its path (a loop or reversal) over a path of more than 3 m.
//   node --import ./DeveloperTools/v18-saturn-rings/ts-register.mjs DeveloperTools/v18-saturn-rings/motion-diagnosis.mjs [out.json]
import { writeFileSync } from 'node:fs';
import * as M from './motion-model.mjs';

function windowStats(r1, T0) {
  const OPT = { r1 }, T1 = T0 + 10, rows = [];
  for (let b = 2; b < M.bins.length; b++) {
    const cell = M.bins[b].cell, seen = new Map();
    for (let s = T0; s <= T1; s += 0.5) {
      const cam = M.camAt(s).camera, r = Math.ceil(0.15 / cell) + 1;
      const ix0 = Math.floor(cam[0] / cell), iy0 = Math.floor((cam[1] + 1.5 * M.Om * (ix0 + .5) * cell * s) / cell);
      for (let ox = -r; ox <= r; ox++) for (let oy = -r; oy <= r; oy++) for (let slot = 0; slot < 16; slot++) {
        const ix = ix0 + ox, iy = iy0 + oy, key = ix + ',' + iy + ',' + slot;
        if (seen.has(key)) continue;
        const P = M.particle(b, ix, iy, 0, slot, s, OPT);
        if (P.occupied && Math.hypot(P.p[0] - cam[0], P.p[1] - cam[1], P.p[2] - cam[2]) < 0.15) seen.set(key, [ix, iy, slot]);
      }
    }
    for (const [ix, iy, slot] of seen.values()) {
      let prev = null, path = 0, minClear = Infinity, first = null, last = null, P = null;
      for (let s = T0; s <= T1 + 1e-9; s += 0.1) {
        P = M.particle(b, ix, iy, 0, slot, s, OPT); const cam = M.camAt(s).camera;
        minClear = Math.min(minClear, Math.hypot(P.p[0] - cam[0], P.p[1] - cam[1], P.p[2] - cam[2]) - P.bound);
        const pec = P.p.map((v, i) => v - P.gc[i]);
        if (prev) path += Math.hypot(...pec.map((v, i) => v - prev[i]));
        first ??= pec; last = pec; prev = pec;
      }
      const net = Math.hypot(...last.map((v, i) => v - first[i]));
      rows.push({ path: path * 1000, straight: net / Math.max(path, 1e-12), minClear: minClear * 1000, spin: Math.abs(P.spinRate) * 180 / Math.PI });
    }
  }
  const moving = rows.filter(r => r.path > 3);
  const q = (v, p) => { const s = v.slice().sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))] ?? null; };
  return { window: [T0, T1], particles: rows.length, movingOver3m: moving.length, curled: moving.filter(r => r.straight < 0.6).length,
    peculiarPathM: { p50: +q(rows.map(r => r.path), .5).toFixed(1), max: +Math.max(...rows.map(r => r.path)).toFixed(1) },
    minClearanceM: +Math.min(...rows.map(r => r.minClear)).toFixed(1), spinDegPerSMax: +Math.max(...rows.map(r => r.spin)).toFixed(2) };
}
const out = { note: 'CPU model; particles within 150 m of the camera, bins 3.6-28.8 m; 10 s windows; m and s', results: [] };
for (const T0 of [85, 95, 105, 120, 140, 155]) for (const r1 of [false, true]) out.results.push({ equations: r1 ? 'R1' : '03D', ...windowStats(r1, T0) });
console.table(out.results.map(r => ({ eq: r.equations, from: r.window[0], particles: r.particles, moving: r.movingOver3m, curled: r.curled,
  pathP50: r.peculiarPathM.p50, pathMax: r.peculiarPathM.max, minClear: r.minClearanceM, spinMax: r.spinDegPerSMax })));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
