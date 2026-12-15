// Bundles the real Universe modules for Node checks. `batch` is 0 for an ordinary build, 1 for Batch 1 and 2 for both.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// REACH_WEB_ROOT selects another Universe tree, for example an extracted accepted one.
export const web = resolve(process.env.REACH_WEB_ROOT ?? resolve(import.meta.dirname, '../../../Universe'));
const { rolldown } = await import(pathToFileURL(resolve(web, 'node_modules/rolldown/dist/index.mjs')));
export const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
export async function load(files, batch = 2) {
  const bundle = await rolldown({ input: '\0entry', external: id => id === 'three' || id.includes('i18n'), logLevel: 'silent',
    transform: { define: { __REACH_V18_BATCH1__: String(batch > 0), __REACH_V18_BATCH2__: String(batch > 1) } },
    plugins: [{ name: 'entry',
      resolveId(id, importer) {
        if (id === '\0entry') return id;
        if (id.endsWith('?raw') && importer) return resolve(dirname(importer), id.slice(0, -4)) + '?raw';
      },
      load(id) {
        if (id === '\0entry') return files.map(([file, names]) =>
          `export ${names} from ${JSON.stringify(resolve(web, 'src', file).replaceAll('\\', '/'))};`).join('\n');
        if (id.endsWith('?raw')) return `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};`;
      } }] });
  const { output } = await bundle.generate({ format: 'cjs' });
  await bundle.close();
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output[0].code)(id => id === 'three' ? THREE
    : { _: text => text, fixed: String, fmtNum: String }, module, module.exports);
  return module.exports;
}
