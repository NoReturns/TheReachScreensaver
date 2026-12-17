// Technical measurements of the S2 ring-plane traversal candidate (headless, real renderer of the built candidate).
//   node measure-s2.mjs [--build host-s2] [--only determinism,continuity,cells,seam,clearance,lifecycle,cold,perf] [--size 1920x1080] [--live 70]
//        [--rebuilds 24] (lifecycle: corridor rebuilds, sampled after a forced collection every sixth)
// Writes artifacts/v18-saturn-rings/reports/measure-s2-<build>.json. Headless results only: not native-host certification.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host-s2');
const only = option('only', 'determinism,continuity,cells,seam,clearance,lifecycle,cold').split(',');
const reportFile = resolve(artifacts, 'reports', `measure-s2-${build}.json`);
await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const report = JSON.parse(await readFile(reportFile, 'utf8').catch(() => '{}'));
report.build = build; report.date = new Date().toISOString();
const save = () => writeFile(reportFile, JSON.stringify(report, null, 1));
const hash = buf => createHash('sha256').update(buf).digest('hex');
const b64 = buf => buf.toString('base64');
const py = (script, input) => JSON.parse(execFileSync('python', ['-c', script], { input: JSON.stringify(input), maxBuffer: 1 << 28 }).toString());

const STATS = `
import sys, json, base64, io
import numpy as np
from PIL import Image
job = json.load(sys.stdin)
def load(b): return np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(np.float64) / 255.0
def lin(a): return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def lum(a): l = lin(a); return 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]
out = {}
k = job['kind']
if k == 'trans':
    # Linear output over black and white backgrounds: radiance, and transmission = white - black.
    b, w = lum(load(job['black'])), lum(load(job['white']))
    out = {'radiance': float(b.mean()), 'transmission': float((w - b).mean())}
elif k == 'lum':
    out = {'lum': [float(lum(load(x)).mean()) for x in job['images']]}
elif k == 'steps':
    L = [lum(load(x)) for x in job['images']]
    out = {'lum': [float(l.mean()) for l in L], 'step': [float(np.abs(L[i] - L[i - 1]).mean()) for i in range(1, len(L))]}
elif k == 'columns':
    # Luminance profile across the image columns (cell boundary studies), in 32 bands.
    L = lum(load(job['image']))
    h, w = L.shape
    bands = np.array_split(L[int(h * .3):int(h * .9)], 32, axis=1)
    out = {'bands': [float(b.mean()) for b in bands]}
elif k == 'seam':
    single = load(job['single']); parts = [load(x) for x in job['parts']]
    stitched = np.concatenate(parts, axis=1)
    w = parts[0].shape[1]
    d = np.abs(single - stitched) * 255
    shifts, jumps = [], []
    L, S = lum(stitched), lum(single)
    for seam in (w, 2 * w):
        band = slice(seam - 48, seam + 48)
        gs, gw = np.diff(L[:, band], axis=1), np.diff(S[:, band], axis=1)
        best, bestc = 0, -1e9
        for s in np.arange(-6, 6.01, 0.25):
            shifted = np.array([np.interp(np.arange(gw.shape[1]) + s, np.arange(gw.shape[1]), row) for row in gw])
            c = float((shifted * gs).sum())
            if c > bestc: best, bestc = s, c
        shifts.append(float(best))
        jumps.append(float(abs(L[:, seam - 3:seam].mean() - L[:, seam:seam + 3].mean()) / max(1e-6, L[:, seam - 40:seam + 40].mean())))
        # The same jump measured inside the single wide view (what the scene itself does across those columns).
        jumps.append(float(abs(S[:, seam - 3:seam].mean() - S[:, seam:seam + 3].mean()) / max(1e-6, S[:, seam - 40:seam + 40].mean())))
    out = {'meanLsb': float(d.mean()), 'p99Lsb': float(np.percentile(d, 99)), 'shiftPx': shifts, 'seamLumJump': jumps[0::2], 'sceneLumJump': jumps[1::2]}
print(json.dumps(out))
`;

const STATS_PAIR = `
import sys, json, base64, io
import numpy as np
from PIL import Image
job = json.load(sys.stdin)
def load(b): return np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(np.int32)
d = np.abs(load(job['a']) - load(job['b'])).max(-1)
print(json.dumps({'maxLsb': int(d.max()), 'over0': int((d > 0).sum()), 'pixels': int(d.size)}))
`;
// A first view of new material can compile programs for longer than one debugging call allows: wait and retry.
async function settle(page) {
  for (let i = 0; ; i++) {
    try { await page.frame(); await page.frame(); return; } catch (e) { if (i >= 12) throw e; await new Promise(r => setTimeout(r, 5000)); }
  }
}
// Work that compiles programs can block the page longer than one debugging call allows: start it from a timer, then wait.
async function patient(page, expression) {
  await page.js(`setTimeout(() => { ${expression}; }, 0), 0`);
  for (let i = 0; i < 12; i++) { try { await settle(page); return; } catch { await new Promise(r => setTimeout(r, 5000)); } }
  throw new Error('Page did not recover after ' + expression);
}
async function at(page, t, look = null) {
  if (process.env.TRACE) console.error("at", t, look);
  // Only the front page animates: bring this one forward when several are open.
  await page.front();
  await page.js(`__saturn.seek(${t}), 0`);
  if (look) { const [c, f] = look.split(';'); await page.js(`__saturn.look([${c}],[${f}]), 0`); } else await page.js('__saturn.look(null), 0');
  await settle(page);
}

if (only.includes('determinism')) {
  // Same poses in two sessions; the second reaches them after a different history (other times, a rebuild). Hashes, and the
  // pixel differences where hashes differ. Run with and without the fixture's starfield.
  const poses = [['a', 125], ['b', 40], ['b', 75], ['b', 125], ['b', 150], ['c', 110]];
  const result = [];
  for (const stars of ['1', '0']) {
    const runs = [];
    for (let run = 0; run < 2; run++) {
      const session = await openSession({ build, size: [1280, 720] });
      const shots = [];
      try {
        for (const tr of ['a', 'b', 'c']) {
          const page = await session.openPage(`treatment=${tr}&hold=1&card=0&stars=${stars}`);
          if (run === 1) { for (const t of [200, 10, 133.3, 90]) await at(page, t); await patient(page, '__saturn.rebuild(60000)'); }
          for (const [ptr, t] of poses) if (ptr === tr) { await at(page, t); shots.push([tr, t, await page.image('png')]); }
          await page.close();
        }
      } finally { await session.close(); }
      runs.push(shots);
    }
    for (let i = 0; i < runs[0].length; i++) {
      const [tr, t, a] = runs[0][i], b = runs[1][i][2];
      const same = hash(a) === hash(b);
      result.push({ stars: stars === '1', treatment: tr, t, identical: same, ...(same ? {} : py(STATS_PAIR, { a: b64(a), b: b64(b) })) });
    }
  }
  report.determinism = result;
  console.log('determinism', JSON.stringify(result.map(d => [d.stars ? 'stars' : 'nostars', d.treatment, d.t, d.identical, d.maxLsb ?? 0, d.over0 ?? 0])));
  await save();
}

if (only.includes('continuity')) {
  // Linear output (no tone mapping or bloom) so radiance and transmission compose linearly.
  const views = { 'down 0.3 km': '0,0,0.3;0,0,-1', 'down 1 km': '0,0,1.0;0,0,-1', 'down 3 km': '0,0,3.0;0,0,-1',
    'oblique inward 0.3 km': '0,0,0.3;-0.8,0,-0.6', 'oblique outward 0.3 km': '0,0,0.3;0.8,0,-0.6', 'shallow 0.15 km': '0,0,0.15;-0.94,0,-0.34' };
  const session = await openSession({ build, size: [960, 540] });
  const levels = [];
  try {
    for (const tr of ['a', 'b', 'c']) {
      const pages = {};
      for (const [key, q] of [['resolved', ''], ['unresolved', '&unresolved=1']])
        pages[key] = await session.openPage(`treatment=${tr}&hold=1&card=0&stars=0&linear=1${q}`);
      for (const [name, look] of Object.entries(views)) {
        const scale = tr === 'a' ? 0.3 : tr === 'c' ? 3.2 : 1;
        const [c, f] = look.split(';'), cs = c.split(',').map(Number).map(x => x * scale).join(',');
        const r = {};
        for (const key of ['resolved', 'unresolved']) {
          const p = pages[key];
          await at(p, 60, `${cs};${f}`);
          await p.js('__saturn.setBackground(0)'); await settle(p); const black = b64(await p.image('png'));
          await p.js('__saturn.setBackground(1)'); await settle(p); const white = b64(await p.image('png'));
          await p.js('__saturn.setBackground(0)');
          r[key] = py(STATS, { kind: 'trans', black, white });
        }
        levels.push({ treatment: tr, view: name, camera: cs, ...r, radianceRatio: r.resolved.radiance / r.unresolved.radiance,
          transmissionRatio: r.resolved.transmission / r.unresolved.transmission });
      }
      for (const p of Object.values(pages)) await p.close();
    }
    report.levels = levels;
    console.log('levels', JSON.stringify(levels.map(l => [l.treatment, l.view, l.radianceRatio.toFixed(3), l.transmissionRatio.toFixed(3)])));
    // Thin sheet against the slab integration (the L0 hand-over), unresolved, along the descent.
    const slab = [];
    for (const tr of ['a', 'b', 'c']) {
      const thin = await session.openPage(`treatment=${tr}&hold=1&card=0&stars=0&linear=1&unresolved=1&thick=0`);
      const thick = await session.openPage(`treatment=${tr}&hold=1&card=0&stars=0&linear=1&unresolved=1&thick=1`);
      for (const t of [30, 45, 55, 62, 68]) {
        await at(thin, t); await at(thick, t);
        const [a, b] = py(STATS, { kind: 'lum', images: [b64(await thin.image('png')), b64(await thick.image('png'))] }).lum;
        slab.push({ treatment: tr, t, pose: await thin.js('__saturn.pose()'), thin: a, slab: b, ratio: b / a });
      }
      await thin.close(); await thick.close();
    }
    report.slab = slab.map(s => ({ ...s, altitudeKm: s.pose.camera[2], pose: undefined }));
    console.log('slab', JSON.stringify(report.slab.map(s => [s.treatment, s.t, s.altitudeKm.toFixed(3), s.ratio.toFixed(3)])));
    // L1 corridor swarms against the same view without them (sheet surrogate only): the L0-L1 reconciliation.
    const l1 = [];
    const on = await session.openPage('treatment=b&hold=1&card=0&stars=0&linear=1');
    const off = await session.openPage('treatment=b&hold=1&card=0&stars=0&linear=1&nol1=1');
    for (const t of [8, 12, 16, 20, 24, 28, 32]) {
      await at(on, t); await at(off, t);
      const [a, b] = py(STATS, { kind: 'lum', images: [b64(await on.image('png')), b64(await off.image('png'))] }).lum;
      l1.push({ t, altitudeKm: (await on.js('__saturn.pose()')).camera[2], withL1: a, withoutL1: b, ratio: a / b });
    }
    await on.close(); await off.close();
    report.l1 = l1;
    console.log('l1', JSON.stringify(l1.map(s => [s.t, s.altitudeKm.toFixed(0), s.ratio.toFixed(4)])));
  } finally { await session.close(); }
  // Frame-to-frame luminance steps along the whole path at 24 fps, sampled in windows around every hand-over.
  const steps = [];
  const s2 = await openSession({ build, size: [640, 360] });
  try {
    for (const tr of ['a', 'b', 'c']) {
      const page = await s2.openPage(`treatment=${tr}&hold=1&card=0&stars=0`);
      for (let w = 0; w < 240; w += 5) {
        const images = [];
        for (let i = 0; i < 4; i++) { await at(page, w + i / 24); images.push(b64(await page.image('png'))); }
        const r = py(STATS, { kind: 'steps', images });
        steps.push({ treatment: tr, t: w, lum: r.lum[0], maxStep: Math.max(...r.step), meanStep: r.step.reduce((a, b) => a + b) / r.step.length });
      }
      await page.close();
    }
  } finally { await s2.close(); }
  report.steps = steps;
  const peak = tr => steps.filter(s => s.treatment === tr).reduce((m, s) => s.maxStep > m.maxStep ? s : m);
  console.log('steps peak', JSON.stringify(['a', 'b', 'c'].map(tr => [tr, peak(tr).t, peak(tr).maxStep.toFixed(4)])));
  await save();
}

if (only.includes('cells')) {
  // Corridor cells: luminance across the shared boundaries, looking straight down from where the swarms are drawn, with and
  // without them. Boundary x = 0 (radial) is mid-image when the camera is above it, looking along y; and y = 0 likewise.
  const session = await openSession({ build, size: [1280, 720] });
  const out = [];
  try {
    const on = await session.openPage('treatment=b&hold=1&card=0&stars=0&linear=1');
    const off = await session.openPage('treatment=b&hold=1&card=0&stars=0&linear=1&nol1=1');
    for (const [name, look] of [['x boundary 900 km', '0,-600,900;0,0,-1'], ['y boundary 900 km', '-1200,0,900;0,0,-1'],
      ['x boundary 1500 km oblique', '0,-1500,1200;0,0.6,-0.8'], ['outer edge 900 km', '2400,-600,900;0,0,-1']]) {
      await at(on, 20, look); await at(off, 20, look);
      const a = py(STATS, { kind: 'columns', image: b64(await on.image('png')) }).bands;
      const b = py(STATS, { kind: 'columns', image: b64(await off.image('png')) }).bands;
      const ratio = a.map((x, i) => x / b[i]);
      const maxStep = Math.max(...ratio.slice(1).map((r, i) => Math.abs(r - ratio[i])));
      out.push({ view: name, ratio, maxAdjacentBandStep: maxStep, min: Math.min(...ratio), max: Math.max(...ratio) });
    }
  } finally { await session.close(); }
  report.cells = out;
  console.log('cells', JSON.stringify(out.map(c => [c.view, c.min.toFixed(4), c.max.toFixed(4), c.maxAdjacentBandStep.toFixed(4)])));
  await save();
}

if (only.includes('seam')) {
  // Three 1280x720 slices with the host's panorama contract against one 3840x720 view of the same camera.
  const results = [];
  for (const [tr, t] of [['b', 40], ['b', 75], ['b', 125], ['c', 110], ['a', 150]]) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const parts = [];
      for (let i = 0; i < 3; i++) {
        const page = await session.openPage(`treatment=${tr}&hold=1&card=0`, { panorama: session.panoramaView(i) });
        await at(page, t); parts.push(b64(await page.image('png')));
        await page.close();
      }
      const page = await session.openPage(`treatment=${tr}&hold=1&card=0`, { viewport: [3840, 720] });
      await at(page, t);
      const single = b64(await page.image('png'));
      results.push({ treatment: tr, t, ...py(STATS, { kind: 'seam', single, parts }) });
    } finally { await session.close(); }
  }
  report.seam = results;
  console.log('seam', JSON.stringify(results.map(r => [r.treatment, r.t, r.shiftPx, r.seamLumJump.map(x => x.toFixed(4)), r.sceneLumJump.map(x => x.toFixed(4)), r.meanLsb.toFixed(2)])));
  await save();
}

if (only.includes('clearance')) {
  // Smallest distance from the camera to any particle's bounding sphere, every 0.25 s through the whole glide.
  const session = await openSession({ build, size: [640, 360] });
  const out = [];
  try {
    for (const tr of ['a', 'b', 'c']) {
      const page = await session.openPage(`treatment=${tr}&hold=1&card=0`);
      const plan = await page.js('__saturn.plan');
      // The first probe compiles its program on the page thread, which can outlast one debugging call; wait for it.
      await patient(page, '__saturn.clearance()');
      let min = Infinity, minT = 0;
      const samples = [];
      for (let t = plan.tMid - plan.glide / 2 - 20; t <= plan.tMid + plan.glide / 2 + 20; t += 0.25) {
        await page.js(`__saturn.seek(${t})`);
        const c = await page.js('__saturn.clearance()');
        samples.push([+t.toFixed(2), c]);
        if (c < min) { min = c; minT = t; }
      }
      out.push({ treatment: tr, clearanceRadiusM: { a: 1.5, b: 3, c: 6 }[tr], minClearanceM: min, atT: minT, samples });
      await page.close();
    }
  } finally { await session.close(); }
  report.clearance = out;
  console.log('clearance', JSON.stringify(out.map(c => [c.treatment, c.minClearanceM.toFixed(2), c.atT.toFixed(2)])));
  await save();
}

if (only.includes('lifecycle')) {
  const session = await openSession({ build, size: [1280, 720] });
  try {
    const page = await session.openPage('treatment=b&hold=1&card=0');
    await at(page, 125);
    const sample = async () => ({ ...(await page.js('(() => { const s = __saturn.stats(); return { geometries: s.geometries, textures: s.textures, programs: s.programs }; })()')),
      heapMB: (await session.cdp.call('Runtime.getHeapUsage', {}, page.sessionId)).usedSize / 1048576 });
    const rows = [await sample()];
    for (let i = 0; i < Number(option('rebuilds', '24')); i++) {
      await patient(page, '__saturn.rebuild(60000)'); await at(page, 60 + (i % 6) * 15);
      if (i % 6 === 5) { await session.cdp.call('HeapProfiler.collectGarbage', {}, page.sessionId); rows.push(await sample()); }
    }
    report.lifecycle = rows;
    console.log('lifecycle', JSON.stringify(rows));
  } finally { await session.close(); }
  await save();
}

if (only.includes('cold')) {
  // Cold preparation: navigation to the first revealed frame (programs compiled before reveal), three fresh sessions per treatment.
  const out = [];
  for (const tr of ['a', 'b', 'c']) for (let i = 0; i < 2; i++) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const t0 = Date.now();
      const page = await session.openPage(`treatment=${tr}`);
      out.push({ treatment: tr, readyMs: Date.now() - t0 });
      await page.close();
    } finally { await session.close(); }
  }
  report.cold = out;
  console.log('cold', JSON.stringify(out.map(c => [c.treatment, c.readyMs])));
  await save();
}

if (only.includes('perf')) {
  // GPU time at held poses (median of timer queries) and real-time pacing through the layer, at 1920x1080.
  const size = option('size', '1920x1080').split('x').map(Number), live = option('live', '70') * 1000;
  const session = await openSession({ build, size });
  const gpu = [], pacing = [];
  try {
    for (const tr of ['a', 'b', 'c']) {
      const page = await session.openPage(`treatment=${tr}&hold=1&card=0`);
      for (const t of [0, 20, 40, 60, 75, 100, 125, 150, 175, 230]) {
        await at(page, t);
        gpu.push({ treatment: tr, t, phase: (await page.js('__saturn.pose()')).phase, gpuMs: await page.js('__saturn.gpuTime(20)') });
      }
      await page.close();
      // Real time: 70 s through the glide, from just above the layer.
      const live = await session.openPage(`treatment=${tr}&card=0&t=85`);
      await live.js('__saturn.resetStats()');
      await new Promise(r => setTimeout(r, live));
      const s = await live.js('__saturn.stats()');
      pacing.push({ treatment: tr, ...s, allocation: s.allocation });
      await live.close();
    }
  } finally { await session.close(); }
  report[size[0] === 1920 ? 'perf' : `perf${size.join('x')}`] = { size, gpu, pacing };
  console.log('gpu', JSON.stringify(gpu.map(g => [g.treatment, g.t, g.gpuMs?.toFixed(2)])));
  console.log('pacing', JSON.stringify(pacing.map(p => [p.treatment, p.frames, p.p50.toFixed(1), p.p99.toFixed(1), p.max.toFixed(1), p.over50])));
  await save();
}
console.log('Wrote', reportFile);
