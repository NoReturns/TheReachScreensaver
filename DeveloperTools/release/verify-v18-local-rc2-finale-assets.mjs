// Verify installed or staged RC2 dist/cmb-journey matches accepted FINALE-03 candidate hashes.
// Usage: node DeveloperTools/release/verify-v18-local-rc2-finale-assets.mjs <package-or-dist-root>
import { join, resolve } from 'node:path';
import { verifyFinaleAssetDirectory } from './v18-local-rc2-finale-assets.mjs';

const root = resolve(process.argv[2] ?? '');
if (!root) {
  console.error('Usage: verify-v18-local-rc2-finale-assets.mjs <path>');
  process.exit(2);
}
const candidates = [join(root, 'dist', 'cmb-journey'), join(root, 'cmb-journey')];
let verified = null;
for (const dir of candidates) {
  try {
    verified = verifyFinaleAssetDirectory(dir);
    break;
  } catch { /* try next layout */ }
}
if (!verified) throw new Error(`No dist/cmb-journey under ${root}`);
console.log('PASS RC2 private finale assets match accepted candidate', verified.dir);