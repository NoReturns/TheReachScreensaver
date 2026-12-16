// Scientific pack contracts for integration survey layers.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '../..');
const checks = [];

function verifyPack(name, dir, expectedRows) {
  if (!existsSync(dir)) return { name, verdict: 'skip', reason: 'missing' };
  const manifest = JSON.parse(readFileSync(resolve(dir, 'manifest.json'), 'utf8'));
  const field = readFileSync(resolve(dir, 'field.bin'));
  assert.equal(manifest.rows, expectedRows);
  assert.equal(field.length, manifest.rows * 14 * 4);
  const hash = createHash('sha256').update(field).digest('hex');
  assert.equal(hash, manifest.hashes['field.bin']);
  return { name, verdict: 'PASS', rows: manifest.rows, fieldSha256: hash };
}

const bootesLocal = resolve(repo, 'development/v18-stage05b-2a/local');
if (existsSync(resolve(bootesLocal, 'field.bin'))) {
  const bootesMeta = JSON.parse(readFileSync(resolve(repo, 'development/v18-stage05b-2a/manifest.json'), 'utf8'));
  const field = readFileSync(resolve(bootesLocal, 'field.bin'));
  const hash = createHash('sha256').update(field).digest('hex');
  assert.equal(hash, bootesMeta.hashes['field.bin']);
  assert.equal(field.length, bootesMeta.rows * 14 * 4);
  checks.push({ name: 'bootes-void', verdict: 'PASS', rows: bootesMeta.rows, fieldSha256: hash });
}
checks.push(verifyPack('coma-desi', resolve(repo, 'artifacts/v18-integration/coma-desi'), 1094));
const failed = checks.filter(c => c.verdict === 'FAIL');
console.log(JSON.stringify({ checks }, null, 2));
if (failed.length) process.exit(1);