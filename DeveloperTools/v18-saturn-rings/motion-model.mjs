// Stage 03D-R1 (SAT-02): a double-precision CPU model of particleAt (Universe src/render/saturn/near/glsl.ts) for diagnosing
// particle motion. particle(..., { r1: true }) follows the R1 equations, without it the 03D ones. Hashes approximate the GPU's
// float arithmetic, so individual particles differ from the renderer's; the statistics are what it is for.
// Import with: node --import ./DeveloperTools/v18-saturn-rings/ts-register.mjs ...
// CPU model of particleAt (glsl.ts) for diagnosis. Double precision; hashes approximate the GPU's float behaviour.
const T = await import('file:///C:/Storage/Universe/src/render/saturn/near/treatments.ts');
const C = await import('file:///C:/Storage/Universe/src/render/saturn/near/choreography.ts');
export const tr = T.TREATMENTS.c, bins = T.binsFor(tr), plan = C.planPath(tr, 240);
export const Om = T.CORRIDOR_OMEGA * tr.dynamics, P = T.wakePeriod(tr), H = tr.thickness;
const lam = tr.wake, K = tr.wakeContrast, WARP = 0.25, CANT = 21 * Math.PI / 180, WN = [Math.cos(CANT), Math.sin(CANT)];
const fract = x => x - Math.floor(x);
export function grainHash(px, py) { px = fract(px * 0.1031); py = fract(py * 0.1030); const d = px * py + py * px; // dot(p, p.yx + 33.33)
  const dd = px * (py + 33.33) + py * (px + 33.33); px += dd; py += dd; return fract((px + py) * px); }
export function grainNoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = grainHash(ix, iy), b = grainHash(ix + 1, iy), c = grainHash(ix, iy + 1), d = grainHash(ix + 1, iy + 1);
  return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy; }
function wakePhase(qx, qy, ox, oy) {
  const warp = WARP * ((grainNoise(qx / (2.7 * lam) + ox, qy / (2.7 * lam) + oy) - 0.5) + 0.5 * (grainNoise(qx / (1.6 * lam) + oy, qy / (1.6 * lam) + ox) - 0.5));
  return 2 * Math.PI * ((qx * WN[0] + qy * WN[1]) / lam + warp);
}
function wakeOne(x, y, age, cycle) {
  const qx = x, qy = y + 1.5 * Om * x * age;
  const ox = grainHash(cycle, 1.7) * 97, oy = grainHash(3.1, cycle) * 97;
  const psi = wakePhase(qx, qy, ox, oy), e = 0.05 * lam;
  const gqx = (wakePhase(qx + e, qy, ox, oy) - psi) / e, gqy = (wakePhase(qx, qy + e, ox, oy) - psi) / e;
  const gx = gqx + gqy * 1.5 * Om * age, gy = gqy, g2 = Math.max(gx * gx + gy * gy, 1e-6);
  return { pull: [-K * Math.sin(psi) * gx / g2, -K * Math.sin(psi) * gy / g2], d: Math.sqrt(1 - K * K) / (1 - K * Math.cos(psi)) };
}
export let SMOOTH = false; export const setSmooth = v => { SMOOTH = v; };
export function wakePull(x, y, t, period = P) {
  const a0 = ((t % period) + period) % period, a1 = (((t + 0.5 * period) % period) + period) % period;
  const c0 = Math.floor(t / period), c1 = Math.floor((t + 0.5 * period) / period) + 0.5;
  const tri = 1 - Math.abs(2 * a0 / period - 1); const w0 = SMOOTH ? tri * tri * (3 - 2 * tri) : tri;
  const A = wakeOne(x, y, a0 - 0.5 * period, c0), B = wakeOne(x, y, a1 - 0.5 * period, c1);
  return { pull: [w0 * A.pull[0] + (1 - w0) * B.pull[0], w0 * A.pull[1] + (1 - w0) * B.pull[1]], d: w0 * A.d + (1 - w0) * B.d, w0, A, B };
}
let ps = 0;
function pdraw() { ps = (Math.imul(ps, 747796405) + 2891336453) >>> 0; const word = Math.imul(((ps >>> ((ps >>> 28) + 4)) ^ ps) >>> 0, 277803737) >>> 0; return (((word >>> 22) ^ word) >>> 8) / 16777216; }
export const camAt = s => C.pathPose(tr, plan, Math.min(Math.max(s, 0), 240));
/** One particle by its cell (ix, iy0 at tt = 0 unsheared row, iz, bin, slot), evaluated at time tt with options. */
export function particle(b, ix, iyCell, iz, slot, tt, opt = {}) {
  const B = bins[b], cell = B.cell;
  ps = ((Math.imul(ix + 1048576, 2654435761 | 0) ^ Math.imul(iyCell + 1048576, 2246822519 | 0) ^ Math.imul(iz, 3266489917 | 0) ^ Math.imul(b * 16 + slot, 668265263) ^ 0x9e3779b9) >>> 0);
  pdraw(); pdraw();
  const u1 = pdraw(), u2 = pdraw(), u3 = pdraw(), occ = pdraw();
  const x0 = (ix + u1) * cell, y0 = (iyCell + u2) * cell;
  const q = tr.q, e1 = 1 - q, ua = pdraw();
  const a = Math.pow(Math.pow(B.aLo, e1) + ua * (Math.pow(B.aHi, e1) - Math.pow(B.aLo, e1)), 1 / e1);
  const sb = 0.68 + 0.27 * pdraw(), sc = 0.46 + 0.3 * pdraw();
  const axmax = a / Math.cbrt(sb * sc);
  const cool = Math.min(1, Math.sqrt(0.002 / a));
  const e = 0.25 * H * cool * pdraw(), pe = 2 * Math.PI * pdraw(), pz = 2 * Math.PI * pdraw();
  let z0, amp; const layers = B.layers, ch = B.cellHeight;
  if (layers > 1.5) { z0 = -0.4 * H + (iz + u3) * ch * 0.8; amp = Math.min(0.1 * H, 0.4 * ch) * cool; } else { z0 = (u3 - 0.5) * 0.8 * H; amp = 0.1 * H * cool; }
  const gc = [x0, y0 - 1.5 * Om * x0 * tt, z0];
  if (opt.r1) {
    const epi = [e * Math.cos(pe + Om * tt), -2 * e * Math.sin(pe + Om * tt), amp * Math.sin(pz + Om * tt)];
    setSmooth(true); const pl = wakePull(gc[0] + epi[0], gc[1] + epi[1], tt, P * 3).pull; setSmooth(false);
    const ps_ = 0.4 + 0.6 * cool; const pec = [epi[0] + pl[0] * ps_, epi[1] + pl[1] * ps_, epi[2]];
    for (let i = 0; i < 4; i++) pdraw();
    const sz = 2 * pdraw() - 1, sa = 2 * Math.PI * pdraw();
    const spinRate = (1 + (tr.spin - 1) * cool * cool) * Om * (0.5 + pdraw()) * (pdraw() < 0.5 ? -1 : 1);
    pdraw(); pdraw(); pdraw(); const side = pdraw();
    const bound = 1.3 * axmax;
    let p = gc.map((v, i) => v + pec[i]);
    const pre = p.slice();
    if (!opt.noClear) {
      const g = tr.glide, yaw = 18 * Math.PI / 180; const D = [Math.cos(g) * Math.cos(yaw), -Math.cos(g) * Math.sin(yaw), Math.sin(g)];
      let U = [-D[0] * D[1], 1 - D[1] * D[1], -D[2] * D[1]]; const lu = Math.hypot(...U); U = U.map(v => v / lu);
      const V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const need = tr.clearance + bound, R = 3 * need, core = 0.5 * need;
      const vg = dot(gc, V);
      const pecMax = Math.hypot(V[0], V[1]) * (2 * e + Math.hypot(...pl) * ps_) + Math.abs(V[2]) * amp + 1e-12;
      const pv = dot(pec, V), f = 1 - Math.min(1, Math.max(0, Math.abs(vg) - core) / pecMax);
      p = p.map((x, i) => x - V[i] * pv * f);
      const u = dot(p, U), v = dot(p, V);
      const sgn = Math.abs(vg) < core ? (side < 0.5 ? -1 : 1) : Math.sign(vg);
      const t = sgn * v, lifted = t < R ? need + (t + core) * (R - need) / (R + core) : t;
      const sm = x => { const c = Math.min(1, Math.max(0, (x - need) / (R - need))); return c * c * (3 - 2 * c); };
      p = p.map((x, i) => x + V[i] * (sgn * lifted - v) * (1 - sm(Math.abs(u))));
    }
    const clr = p.map((v, i) => v - pre[i]);
    return { p, gc, epi, pull: pl.map(v => v * ps_), clr, a, bound, spinRate, cool, occ, occupied: occ < B.occupancy };
  }
  const epi = opt.noEpi ? [0, 0, 0] : [e * Math.cos(pe + Om * tt), -2 * e * Math.sin(pe + Om * tt), amp * Math.sin(pz + Om * tt)];
  let p = [gc[0] + epi[0], gc[1] + epi[1], gc[2] + epi[2]];
  const wp = opt.pullFn ? opt.pullFn(p[0], p[1], tt, a, cool) : wakePull(p[0], p[1], tt).pull.map(v => v * (0.4 + 0.6 * cool));
  p = [p[0] + wp[0], p[1] + wp[1], p[2]];
  const prePull = p.slice();
  // orientation draws
  for (let i = 0; i < 4; i++) pdraw();
  const sz = 2 * pdraw() - 1, sa = 2 * Math.PI * pdraw();
  const spinRate = tr.spin * Om * (0.5 + pdraw()) * (pdraw() < 0.5 ? -1 : 1);
  pdraw(); pdraw(); pdraw(); const side = 2 * Math.PI * pdraw();
  const bound = 1.3 * axmax;
  let clr = [0, 0, 0];
  if (!opt.noClear) {
    const g = tr.glide, yaw = 18 * Math.PI / 180, sgn = 1; const D = [Math.cos(g) * Math.cos(yaw), -Math.cos(g) * Math.sin(yaw), sgn * Math.sin(g)];
    const along = p[0] * D[0] + p[1] * D[1] + p[2] * D[2];
    const perp = [p[0] - D[0] * along, p[1] - D[1] * along, p[2] - D[2] * along], rho = Math.hypot(...perp);
    const need = tr.clearance + bound, R = 3 * need;
    if (rho < R) {
      let n1 = Math.abs(D[2]) < 0.9 ? [D[1], -D[0], 0] : [0, D[2], -D[1]]; const l1 = Math.hypot(...n1); n1 = n1.map(v => v / l1);
      const n2 = [D[1] * n1[2] - D[2] * n1[1], D[2] * n1[0] - D[0] * n1[2], D[0] * n1[1] - D[1] * n1[0]];
      const fs = n1.map((v, i) => Math.cos(side) * v + Math.sin(side) * n2[i]);
      const s = Math.min(1, Math.max(0, rho / (0.5 * need))), w = s * s * (3 - 2 * s);
      let dir = fs.map((v, i) => v + (perp[i] / Math.max(rho, 1e-12) - v) * w + 1e-6 * v); const ld = Math.hypot(...dir); dir = dir.map(v => v / ld);
      const np = D.map((v, i) => v * along + dir[i] * (need + rho * (R - need) / R));
      clr = np.map((v, i) => v - p[i]); p = np;
    }
  }
  return { p, gc, epi, pull: wp, clr, a, bound, spinRate, cool, occ, occupied: occ < B.occupancy * 1.0 };
}
