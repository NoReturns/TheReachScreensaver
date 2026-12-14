// Radial sampling validation: legacy clamp vs corrected truncated draws.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, writeFileSync as write } from 'node:fs';
import { tmpdir } from 'node:os';
import { stripTypeScriptTypes } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const universe = resolve(root, '../Universe');
const out = join(dirname(fileURLToPath(import.meta.url)), 'validation.json');
mkdirSync(dirname(out), { recursive: true });
process.chdir(universe);

async function loadModules() {
  const tmp = mkdtempSync(join(tmpdir(), 'audit06a-'));
  const rngSrc = readFileSync('src/gen/SystemGenerator.ts', 'utf8');
  const rngPart = rngSrc.slice(rngSrc.indexOf('export class Rng'), rngSrc.indexOf('export function hashSeed'));
  write(join(tmp, 'Rng.mjs'), stripTypeScriptTypes(rngPart, { mode: 'transform' }));
  const three = 'file:///' + resolve('node_modules/three/build/three.module.js').replace(/\\/g, '/');
  const modelSrc = readFileSync('src/galaxy/GalaxyModel.ts', 'utf8');
  write(join(tmp, 'GalaxyModel.mjs'), stripTypeScriptTypes(modelSrc
    .replace("from 'three'", `from '${three}'`)
    .replace("from '../gen/SystemGenerator'", "from './Rng.mjs'")
    .replace("import type { Rng }", "import { Rng }"), { mode: 'transform' }));
  const { Rng } = await import('file:///' + join(tmp, 'Rng.mjs').replace(/\\/g, '/'));
  const { GalaxyModel, GalaxyType } = await import('file:///' + join(tmp, 'GalaxyModel.mjs').replace(/\\/g, '/'));
  return { Rng, GalaxyModel };
}

const { Rng, GalaxyModel } = await loadModules();
const threeUrl = 'file:///' + resolve(universe, 'node_modules/three/build/three.module.js').replace(/\\/g, '/');
const { Matrix3, Vector3 } = await import(threeUrl);

const SPECS = [
  { label: 'Milky Way', type: 'SB', radius: 15000, arms: 4, pitchDeg: 12, axisRatio: 0.1, seed: 1, absMag: -20.9 },
  { label: 'M31', type: 'S', radius: 23000, arms: 4, pitchDeg: 12, axisRatio: 0.12, seed: 2, absMag: -21.5 },
  { label: 'M83', type: 'SB', radius: 13000, arms: 4, pitchDeg: 12, axisRatio: 0.12, seed: 3, absMag: -20.8 },
  { label: 'Sombrero', type: 'S0', radius: 14500, arms: 2, pitchDeg: 10, axisRatio: 0.12, seed: 4, absMag: -21.7 },
  { label: 'M87', type: 'E', radius: 20000, arms: 1, pitchDeg: 10, axisRatio: 0.85, seed: 5, absMag: -22.3 },
  { label: 'Cartwheel', type: 'Irr', radius: 45000, arms: 0, pitchDeg: 0, axisRatio: 0.2, seed: 6, absMag: -19 },
];

function makeModel(spec) {
  return new GalaxyModel({
    id: 'audit', name: spec.label, type: spec.type, seed: spec.seed, center: new Vector3(),
    basis: new Matrix3().identity(), radius: spec.radius, absMag: spec.absMag, arms: Math.max(1, spec.arms),
    pitchDeg: spec.pitchDeg, axisRatio: spec.axisRatio, catalog: true, distancePc: 1e6,
  });
}

function patchLegacySample(model) {
  const proto = GalaxyModel.prototype;
  const orig = proto.sample;
  proto.sample = function legacySample(rng, out) {
    const t = this.p.type;
    const R = this.p.radius;
    if (t === 'Irr' || t === 'E') return orig.call(this, rng, out);
    const bulgeFrac = t === 'S0' ? 0.45 : 0.13;
    if (rng.next() < bulgeFrac) return orig.call(this, rng, out);
    const h = this.scaleLength;
    let r = -h * (Math.log(Math.max(rng.next(), 1e-9)) + Math.log(Math.max(rng.next(), 1e-9)));
    r = Math.min(r, R * 1.3);
    let theta = rng.next() * Math.PI * 2;
    const uz = Math.min(Math.max(rng.next(), 1e-6), 1 - 1e-9);
    const z = this.scaleHeight * Math.atanh(2 * uz - 1);
    out.set(r * Math.cos(theta), z, r * Math.sin(theta));
    return 'disc';
  };
  return () => { proto.sample = orig; };
}

const SAMPLES = 400_000;
const BINS = 50;
const RIM = 1.32;

function measure(model, seed) {
  const R = model.radius;
  const rng = new Rng(seed ^ 0x9e3779b9);
  const counts = new Float64Array(BINS);
  const areas = new Float64Array(BINS);
  const densityBins = new Float64Array(BINS);
  for (let b = 0; b < BINS; b++) {
    const r0 = (b / BINS) * R * RIM;
    const r1 = ((b + 1) / BINS) * R * RIM;
    areas[b] = Math.PI * (r1 * r1 - r0 * r0);
    densityBins[b] = model.density({ x: (r0 + r1) * 0.5, y: 0, z: 0 });
  }
  let atShell = 0;
  const out = new Vector3();
  for (let i = 0; i < SAMPLES; i++) {
    model.sample(rng, out);
    const r = Math.hypot(out.x, out.z);
    if (r >= R * 1.29) atShell++;
    counts[Math.min(BINS - 1, Math.floor((r / (R * RIM)) * BINS))]++;
  }
  const sampleDensity = [...counts].map((c, b) => c / areas[b]);
  const meanS = sampleDensity.reduce((a, x) => a + x, 0) / BINS;
  const normS = sampleDensity.map(x => x / meanS);
  const meanD = densityBins.reduce((a, x) => a + x, 0) / BINS || 1;
  const normD = [...densityBins].map(x => x / meanD);
  let l2 = 0;
  for (let b = 0; b < BINS; b++) l2 += (normS[b] - normD[b]) ** 2;
  l2 = Math.sqrt(l2 / BINS);
  const last = BINS - 1;
  return {
    shellSharePct: +(atShell / SAMPLES * 100).toFixed(4),
    outerAnnulusAreaNorm: +normS[last].toFixed(4),
    densityL2: +l2.toFixed(4),
    outerVsMid: +(normS[last] / (normS[Math.floor(0.55 * BINS)] + 1e-9)).toFixed(3),
  };
}

const results = [];
for (const spec of SPECS) {
  const model = makeModel(spec);
  const restore = patchLegacySample(model);
  const legacy = measure(model, spec.seed);
  restore();
  const corrected = measure(model, spec.seed);
  const t0 = performance.now();
  const rng = new Rng(spec.seed ^ 0x9e3779b9);
  const tmp = new Vector3();
  const n = spec.label === 'Milky Way' ? 260_000 : 160_000;
  for (let i = 0; i < n; i++) model.sample(rng, tmp);
  results.push({
    label: spec.label, type: spec.type, legacy, corrected,
    cloudPrepareMs: +(performance.now() - t0).toFixed(1), cloudPoints: n,
  });
}

const payload = { samples: SAMPLES, bins: BINS, rim: RIM, generated: new Date().toISOString(), results };
writeFileSync(out, JSON.stringify(payload, null, 2));
console.log(JSON.stringify(payload, null, 2));