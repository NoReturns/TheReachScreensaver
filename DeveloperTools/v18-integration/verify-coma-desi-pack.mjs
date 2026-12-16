// Contract check: Coma DESI pack row count, stride, and manifest hash.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const packDir = resolve(import.meta.dirname, '../../artifacts/v18-integration/coma-desi');
if (!existsSync(packDir)) {
  console.log(JSON.stringify({ verdict: 'skip', reason: 'pack not built', packDir }, null, 2));
  process.exit(0);
}
const manifest = JSON.parse(readFileSync(resolve(packDir, 'manifest.json'), 'utf8'));
const field = readFileSync(resolve(packDir, 'field.bin'));
assert.equal(manifest.rows, 1094);
assert.equal(field.length, manifest.rows * 14 * 4);
const hash = createHash('sha256').update(field).digest('hex');
assert.equal(hash, manifest.hashes['field.bin']);
const f = new Float32Array(field.buffer, field.byteOffset, field.byteLength / 4);
for (let i = 0; i < manifest.rows; i++) {
  const o = i * 14;
  assert.ok(Number.isFinite(f[o + 2]) && Number.isFinite(f[o + 5]) && f[o + 5] > 0);
}
console.log(JSON.stringify({ verdict: 'PASS', rows: manifest.rows, fieldSha256: hash }, null, 2));