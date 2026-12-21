// Universe bundle of the public release: Universe's own "npm run build" with REACH_PACKAGE=1, as for v1.2.0, plus the
// V18 switches and the generated data that Git does not hold.
// Usage: node DeveloperTools/release/build-public-web.mjs --version 2.0.0 --data <folder> --out <new folder>
// <folder> is the "dist" folder of an official package of the same version, or any folder with the same files.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { version: { type: 'string' }, data: { type: 'string' }, out: { type: 'string' } } });
if (!/^\d+\.\d+\.\d+$/.test(values.version ?? '') || !values.data || !values.out) throw Error('Use --version x.y.z --data <folder> --out <new folder>');
const repo = resolve(import.meta.dirname, '../..'), web = resolve(repo, '../Universe');
const data = resolve(values.data), out = resolve(values.out);
if (existsSync(out)) throw Error('The output folder exists: ' + out);
const git = (...args) => execFileSync('git', args, { cwd: web, encoding: 'utf8' }).trim();
const dirty = git('status', '--porcelain');
if (dirty) throw Error('Universe has uncommitted changes; a release is built from committed source.\n' + dirty);

const { files } = JSON.parse(readFileSync(join(import.meta.dirname, 'public-release-data.json'), 'utf8'));
for (const [name, hash] of Object.entries(files)) {
  if (createHash('sha256').update(readFileSync(join(data, name))).digest('hex') !== hash) throw Error('Wrong release data: ' + name);
}
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, { REACH_PACKAGE: '1', REACH_PUBLIC_EPHEMERIS: '1', VITE_REACH_LOCAL_171: '1',
  REACH_KERNEL_INPUT: join(data, 'reach-kernel'), BUILD_ID: 'reach-v' + values.version });
process.chdir(web);
execFileSync(process.execPath, [resolve(web, 'node_modules/typescript/bin/tsc'), '--noEmit'], { stdio: 'inherit' });
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
await build({
  root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
  define: {
    __REACH_V18_BATCH1__: 'true',
    __REACH_V18_BATCH2__: 'true',
    __REACH_V18_BATCH3__: 'true',
    __REACH_V18_PRODUCTION_SUCCESSOR__: 'true',
    __REACH_V18_INTEGRATION_COMA__: 'true',
    __REACH_V18_INTEGRATION_SATURN__: 'true',
    __REACH_COSMIC_SCALE_FINALE__: 'true',
  },
  build: { outDir: out, emptyOutDir: false },
});
for (const name of Object.keys(files).filter(name => !name.startsWith('reach-kernel/'))) {
  mkdirSync(dirname(join(out, name)), { recursive: true });
  cpSync(join(data, name), join(out, name));
}
writeFileSync(out + '-build.json', JSON.stringify({ buildId: process.env.BUILD_ID, universe: git('rev-parse', 'HEAD'),
  node: process.version }, null, 2) + '\n');
console.log(`Built ${process.env.BUILD_ID} in ${out}`);
