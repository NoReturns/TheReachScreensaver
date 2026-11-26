import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from '../../../Universe/node_modules/vite/dist/node/index.js';

const root = fileURLToPath(new URL('../../../Universe/', import.meta.url));
const fixturePath = new URL('./review-fixture.txt', import.meta.url);
const checkpoints = new URL('./checkpoint-fixtures.json', import.meta.url);
const frameStart = 'if (!REACH_FLICKER) requestAnimationFrame(this.frame);\n    const frameStarted';
const server = await createServer({
  root, configFile: false,
  cacheDir: fileURLToPath(new URL('../../artifacts/v10-stage1/vite-cache/', import.meta.url)),
  define: { __BUILD_ID__: JSON.stringify('v10-stage1-review') },
  server: { host: '127.0.0.1', port: 5206, strictPort: true },
  plugins: [{
    name: 'v10-stage1-review',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use('/checkpoints.json', (_request, response) => {
        response.setHeader('Content-Type', 'application/json');
        if (existsSync(checkpoints)) response.end(readFileSync(checkpoints));
        else { response.statusCode = 404; response.end('Run test-cycle.mjs first'); }
      });
    },
    transform(source, id) {
      if (!id.replaceAll('\\', '/').endsWith('/src/main.ts')) return;
      source = source.replaceAll('\r\n', '\n');
      for (const line of [frameStart,
        'eng.render();', 'const app = new App(catalog, diagnosticJourney);'])
        if (!source.includes(line)) throw new Error('Review fixture anchor is missing: ' + line);
      return "import { reachGalaxyVantage as reviewVantage } from './reach/ReachGalaxyEncounter';\n" + source
        .replace(frameStart,
          'if (!REACH_FLICKER) requestAnimationFrame(this.frame);\n'
          + '    if (window.stageReview && this.panorama?.isPrimaryDisplay !== false && !window.stageReview.accept(now)) return;\n'
          + '    const frameStarted')
        .replace('eng.render();', 'const reviewStart = performance.now(); eng.render();\n'
          + '    window.stageReview?.returned(now, performance.now() - reviewStart);')
        .replace('const app = new App(catalog, diagnosticJourney);',
          'const app = new App(catalog, diagnosticJourney);\n' + readFileSync(fixturePath, 'utf8'));
    },
  }],
});
await server.listen();
console.log('Stage 1 review running at http://127.0.0.1:5206');
