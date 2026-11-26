import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from '../../../Universe/node_modules/vite/dist/node/index.js';

const root = fileURLToPath(new URL('../../../Universe/', import.meta.url));
const fixture = readFileSync(new URL('review-fixture.txt', import.meta.url), 'utf8');
export const server = await createServer({
  root, configFile: false,
  cacheDir: fileURLToPath(new URL('../../artifacts/v11-stage1/vite-cache/', import.meta.url)),
  define: { __BUILD_ID__: JSON.stringify('v11-stage1-review') },
  server: { host: '127.0.0.1', port: 5211, strictPort: true },
  plugins: [{
    name: 'v11-stage1-review',
    enforce: 'pre',
    transform(source, id) {
      if (!id.replaceAll('\\', '/').endsWith('/src/main.ts')) return;
      for (const line of ['eng.render();', 'const app = new App(catalog, diagnosticJourney);'])
        if (!source.includes(line)) throw new Error('Review fixture anchor is missing: ' + line);
      return source
        .replace('const frameStarted = this.arrivalTrace',
          'if (window.stageReview?.skipBaselineFrame(now)) return;\n    const frameStarted = this.arrivalTrace')
        .replace('eng.render();', 'const reviewStart = performance.now(); eng.render();\n'
          + '    window.stageReview?.returned(now, performance.now() - reviewStart);')
        .replace('const app = new App(catalog, diagnosticJourney);',
          'const app = new App(catalog, diagnosticJourney);\n' + fixture);
    },
  }],
});
await server.listen();
console.log('V11 review at http://127.0.0.1:5211');
