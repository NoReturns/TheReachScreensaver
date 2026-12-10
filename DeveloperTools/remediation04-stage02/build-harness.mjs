// Build the Stage 02 harness against one Universe source tree.
// Usage: node build-harness.mjs <universe src folder> <output folder> [harness folder, default harness]
// The Universe tree is only read. Output goes to the ignored artifacts folder.
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [srcArg, outArg, rootArg = 'harness'] = process.argv.slice(2);
if (!srcArg || !outArg) throw new Error('Usage: build-harness.mjs <universe src> <output>');
const universeSrc = resolve(srcArg);
const outDir = resolve(outArg);
const modules = resolve(import.meta.dirname, '../../../Universe/node_modules');
const require = createRequire(resolve(modules, '..', 'package.json'));
const { build } = await import(pathToFileURL(resolve(require.resolve('vite/package.json'), '../dist/node/index.js')));
await build({
  root: resolve(import.meta.dirname, rootArg),
  configFile: false,
  base: './',
  logLevel: 'warn',
  define: { __BUILD_ID__: JSON.stringify('stage02-harness') },
  resolve: {
    alias: [
      { find: /^@universe\/(.*)$/, replacement: universeSrc.replaceAll('\\', '/') + '/$1' },
      { find: /^three$/, replacement: resolve(modules, 'three/build/three.module.js').replaceAll('\\', '/') },
      { find: /^three\/(?:addons|examples\/jsm)\/(.*)$/, replacement: resolve(modules, 'three/examples/jsm').replaceAll('\\', '/') + '/$1' },
    ],
  },
  build: { outDir, emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 100000 },
});
console.log('Stage 02 harness: ' + outDir + ' from ' + universeSrc);
