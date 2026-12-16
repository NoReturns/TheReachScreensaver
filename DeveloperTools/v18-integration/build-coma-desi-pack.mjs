// DESI-only Coma cluster field.bin + manifest for integration bundle (Stage 03B).
// Source: development/v18-stage05b-3a/local/scene.json (1094 residents, depth seed 67).
// Excludes blended 05B-3B literature tables and hybrid cloud assets.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '../..');
const scenePath = resolve(repo, 'development/v18-stage05b-3a/local/scene.json');
const outDir = resolve(repo, 'artifacts/v18-integration/coma-desi');
const STRIDE = 14;

function sourceId(key) {
  const s = String(key);
  if (/^\d+$/.test(s)) return BigInt(s);
  let h = 1469598103934665603n;
  for (const byte of new TextEncoder().encode(s)) h = (h ^ BigInt(byte)) * 1099511628211n;
  return h & ((1n << 64n) - 1n);
}

function rgbFromGr(gr) {
  const k = Math.max(0, Math.min(1, (gr - 0.4) / 0.64));
  const blue = [0.46, 0.7, 1];
  const mid = [1, 0.97, 0.93];
  const red = [1, 0.66, 0.34];
  return k < 0.5
    ? blue.map((v, i) => v + (mid[i] - v) * k * 2)
    : mid.map((v, i) => v + (red[i] - v) * (k * 2 - 1));
}

function surveyType(kind) {
  return kind === 0 ? 0 : kind === 1 ? 2 : 4;
}

const rows = JSON.parse(readFileSync(scenePath, 'utf8'));
if (rows.length !== 1094) throw new Error(`Expected 1094 scene rows, got ${rows.length}`);
const ids = rows.map(r => sourceId(r.key));
if (new Set(ids.map(String)).size !== rows.length) throw new Error('Duplicate packed source ids');

const buf = Buffer.alloc(rows.length * STRIDE * 4);
const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
let off = 0;
for (let i = 0; i < rows.length; i++) {
  const row = rows[i];
  const pos = row['67'];
  if (!pos || pos.length !== 3) throw new Error('Missing seed-67 position for row ' + row.key);
  const flux = row.flux;
  const radiusPc = (3 * row.size * 96e6) / 206265;
  const light = Math.min(7, Math.max(0.22, flux ** 0.55 / 150 ** 0.55));
  const rgb = rgbFromGr(row.color ?? 0.72);
  view.setBigInt64(off * 4, ids[i], true);
  view.setFloat32((off + 2) * 4, pos[0] * 1e6, true);
  view.setFloat32((off + 3) * 4, pos[1] * 1e6, true);
  view.setFloat32((off + 4) * 4, pos[2] * 1e6, true);
  view.setFloat32((off + 5) * 4, radiusPc, true);
  view.setFloat32((off + 6) * 4, light, true);
  view.setUint32((off + 7) * 4, 1, true);
  view.setFloat32((off + 8) * 4, rgb[0], true);
  view.setFloat32((off + 9) * 4, rgb[1], true);
  view.setFloat32((off + 10) * 4, rgb[2], true);
  view.setFloat32((off + 11) * 4, surveyType(row.kind ?? 0), true);
  view.setFloat32((off + 12) * 4, 1, true);
  view.setFloat32((off + 13) * 4, 0, true);
  off += STRIDE;
}

const fieldHash = createHash('sha256').update(buf).digest('hex');
mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, 'field.bin'), buf);
const manifest = {
  provenance: 'DESI DR1 Iron SV3 bright + conservative membership (development/v18-stage05b-3a). Depth seed 67. No literature blend.',
  rows: rows.length,
  targetMpc: [0, 0, 0],
  depthSeed: 67,
  sceneSha256: '64e5443855ec1d94b9f962c58a57c73e192638e4a7a5236b1b7ae7a878976591',
  hashes: { 'field.bin': fieldHash },
};
writeFileSync(resolve(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ outDir, rows: rows.length, fieldSha256: fieldHash, bytes: buf.length }, null, 2));