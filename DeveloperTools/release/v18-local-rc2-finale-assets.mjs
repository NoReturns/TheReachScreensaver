// Accepted R3 finale payload bytes (FINALE-03 private-local candidate). Private owner install only.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const FINALE_ASSET_NAMES = ['cmb-512.f16', 'web.bin', 'web.json'];

/** Authoritative source tree used in build-finale-03-private.mjs and visual acceptance. */
export const FINALE_ASSET_SOURCE_DIR = resolve(import.meta.dirname, '../../development/v18-batch11-stage04/assets');

/** Hash reference copy from the accepted isolated candidate web-dist. */
export const FINALE_ASSET_REFERENCE_DIR = resolve(
  import.meta.dirname, '../../artifacts/v18-finale-03-private-local/dist/cmb-journey',
);

export const ACCEPTED_FINALE_ASSET_SHA256 = {
  'cmb-512.f16': '100D659A4F1336FA2AA143E99AADEF96F4180B2967EEC03C5774082E7696DA31',
  'web.bin': 'E438D98298F58E4DD5DF1025626660D60B7DD4DEA4DA58476F19819A530E5454',
  'web.json': 'A9657AB7E0D8DDDF6F78A29B89434A54D15C7906588E9DBF0CDDC938BD975BC8',
};

export function digestFile(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex').toUpperCase();
}

export function verifyFinaleAssetDirectory(dir, label = dir) {
  const missing = [];
  const mismatches = [];
  for (const name of FINALE_ASSET_NAMES) {
    const path = resolve(dir, name);
    if (!existsSync(path)) {
      missing.push(name);
      continue;
    }
    const got = digestFile(path);
    const expected = ACCEPTED_FINALE_ASSET_SHA256[name];
    if (got !== expected) mismatches.push({ name, got, expected });
  }
  if (missing.length) throw new Error(`${label}: missing finale assets: ${missing.join(', ')}`);
  if (mismatches.length) {
    const detail = mismatches.map((m) => `${m.name} got ${m.got} expected ${m.expected}`).join('; ');
    throw new Error(`${label}: finale asset hash mismatch: ${detail}`);
  }
  return { dir, files: FINALE_ASSET_NAMES, sha256: ACCEPTED_FINALE_ASSET_SHA256 };
}

export function assertFinaleAssetInputsPresent() {
  if (!existsSync(FINALE_ASSET_SOURCE_DIR)) {
    throw new Error(`Missing finale asset source: ${FINALE_ASSET_SOURCE_DIR}`);
  }
  verifyFinaleAssetDirectory(FINALE_ASSET_SOURCE_DIR, 'batch11-stage04/assets');
  if (existsSync(FINALE_ASSET_REFERENCE_DIR)) {
    verifyFinaleAssetDirectory(FINALE_ASSET_REFERENCE_DIR, 'finale-03-private-local/cmb-journey');
  }
}