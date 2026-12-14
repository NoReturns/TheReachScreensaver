// Face-on comparison board — baseline vs corrected (PNG via BMP).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, writeFileSync as write } from 'node:fs';
import { tmpdir } from 'node:os';
import { stripTypeScriptTypes } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const universe = resolve(here, '../../../Universe');
process.chdir(universe);

async function load() {
  const tmp = mkdtempSync(join(tmpdir(), 'audit06a-board-'));
  const three = 'file:///' + resolve('node_modules/three/build/three.module.js').replace(/\\/g, '/');
  const gen = readFileSync('src/gen/SystemGenerator.ts', 'utf8');
  write(join(tmp, 'Rng.mjs'), stripTypeScriptTypes(gen.slice(gen.indexOf('export class Rng'), gen.indexOf('export function hashSeed')), { mode: 'transform' }));
  write(join(tmp, 'GalaxyModel.mjs'), stripTypeScriptTypes(readFileSync('src/galaxy/GalaxyModel.ts', 'utf8')
    .replace("from 'three'", `from '${three}'`).replace("from '../gen/SystemGenerator'", "from './Rng.mjs'")
    .replace("import type { Rng }", "import { Rng }"), { mode: 'transform' }));
  const { Rng } = await import('file:///' + join(tmp, 'Rng.mjs').replace(/\\/g, '/'));
  const { GalaxyModel } = await import('file:///' + join(tmp, 'GalaxyModel.mjs').replace(/\\/g, '/'));
  const { Vector3, Matrix3 } = await import(three);
  return { Rng, GalaxyModel, Vector3, Matrix3 };
}

const { Rng, GalaxyModel, Vector3, Matrix3 } = await load();
const model = new GalaxyModel({
  id: 'g0', name: 'Milky Way', type: 'SB', seed: 1, center: new Vector3(), basis: new Matrix3().identity(),
  radius: 15000, absMag: -20.9, arms: 4, pitchDeg: 12, axisRatio: 0.1, catalog: true, distancePc: 1e6,
});

function patchLegacy() {
  const orig = GalaxyModel.prototype.sample;
  GalaxyModel.prototype.sample = function (rng, out) {
    const h = this.scaleLength, R = this.p.radius;
    if (rng.next() < 0.13) return orig.call(this, rng, out);
    let r = -h * (Math.log(Math.max(rng.next(), 1e-9)) + Math.log(Math.max(rng.next(), 1e-9)));
    r = Math.min(r, R * 1.3);
    const theta = rng.next() * Math.PI * 2;
    const uz = Math.min(Math.max(rng.next(), 1e-6), 1 - 1e-9);
    const z = this.scaleHeight * Math.atanh(2 * uz - 1);
    out.set(r * Math.cos(theta), z, r * Math.sin(theta));
    return 'disc';
  };
  return () => { GalaxyModel.prototype.sample = orig; };
}

function collect(variant) {
  const restore = variant === 'baseline' ? patchLegacy() : () => {};
  const rng = new Rng(1 ^ 0x9e3779b9);
  const pts = [];
  const out = new Vector3();
  for (let i = 0; i < 85_000; i++) {
    model.sample(rng, out);
    pts.push([out.x / model.radius, out.z / model.radius]);
  }
  restore();
  return pts;
}

/** Project normalized disc xz to a W×H RGB buffer centered in the image. */
function rasterPanel(pts, W, H, scale = 0.46) {
  const buf = new Uint8Array(W * H * 3);
  const cx = W / 2, cy = H / 2, rad = Math.min(W, H) * scale;
  let hits = 0;
  for (const [nx, nz] of pts) {
    const px = Math.floor(cx + nx * rad);
    const py = Math.floor(cy + nz * rad);
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    hits++;
    const splat = 2;
    for (let dy = -splat; dy <= splat; dy++) {
      for (let dx = -splat; dx <= splat; dx++) {
        const x = px + dx, y = py + dy;
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const i = (y * W + x) * 3;
        buf[i] = Math.min(255, buf[i] + 55);
        buf[i + 1] = Math.min(255, buf[i + 1] + 58);
        buf[i + 2] = Math.min(255, buf[i + 2] + 70);
      }
    }
  }
  return { buf, hits };
}

function writeBmp(path, W, H, buf) {
  const row = Math.ceil((W * 3) / 4) * 4;
  const pixelBytes = row * H;
  const file = Buffer.alloc(54 + pixelBytes);
  file.write('BM');
  file.writeUInt32LE(file.length, 2);
  file.writeUInt32LE(54, 10);
  file.writeUInt32LE(40, 14);
  file.writeInt32LE(W, 18);
  file.writeInt32LE(-H, 22);
  file.writeUInt16LE(1, 26);
  file.writeUInt16LE(24, 28);
  file.writeUInt32LE(pixelBytes, 34);
  for (let y = 0; y < H; y++) {
    const off = 54 + y * row;
    for (let x = 0; x < W; x++) {
      const s = (y * W + x) * 3;
      file[off + x * 3] = buf[s + 2];
      file[off + x * 3 + 1] = buf[s + 1];
      file[off + x * 3 + 2] = buf[s];
    }
  }
  writeFileSync(path, file);
}

const media = join(here, 'media');
mkdirSync(media, { recursive: true });
const W = 640, H = 640, gap = 24;
const base = rasterPanel(collect('baseline'), W, H);
const fixed = rasterPanel(collect('corrected'), W, H);
writeBmp(join(media, 'baseline-face.bmp'), W, H, base.buf);
writeBmp(join(media, 'corrected-face.bmp'), W, H, fixed.buf);

const boardW = W * 2 + gap;
const board = new Uint8Array(boardW * H * 3);
function blit(dst, dstW, src, srcW, x0) {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < srcW; x++) {
      const di = (y * dstW + x0 + x) * 3;
      const si = (y * srcW + x) * 3;
      dst[di] = src[si];
      dst[di + 1] = src[si + 1];
      dst[di + 2] = src[si + 2];
    }
  }
}
blit(board, boardW, base.buf, W, 0);
blit(board, boardW, fixed.buf, W, W + gap);
writeBmp(join(media, 'comparison-board.bmp'), boardW, H, board);

function maxBuf(buf) {
  let m = 0;
  for (let i = 0; i < buf.length; i++) if (buf[i] > m) m = buf[i];
  return m;
}
const summary = {
  baselineHits: base.hits,
  correctedHits: fixed.hits,
  maxBase: maxBuf(base.buf),
  maxFixed: maxBuf(fixed.buf),
  files: ['comparison-board.bmp', 'baseline-face.bmp', 'corrected-face.bmp'],
};
writeFileSync(join(media, 'board-metrics.json'), JSON.stringify(summary, null, 2));
console.log(summary);