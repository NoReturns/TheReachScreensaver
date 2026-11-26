import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from '../../../Universe/node_modules/vite/dist/node/index.js';

const anchor = 'const app = new App(catalog, diagnosticJourney);';
const server = await createServer({
  root: fileURLToPath(new URL('../../../Universe/', import.meta.url)),
  cacheDir: fileURLToPath(new URL('../../artifacts/v10-integration/vite-cache/', import.meta.url)),
  configFile: false,
  define: { __BUILD_ID__: JSON.stringify('reach-v10-bounds-fixture') },
  server: { host: '127.0.0.1', port: 5210, strictPort: true },
  plugins: [{
    name: 'reach-v10-bounds-fixture',
    enforce: 'pre',
    transform(source, id) {
      if (!id.replaceAll('\\', '/').endsWith('/src/main.ts')) return;
      assert.ok(source.includes(anchor));
      return source.replace(anchor, anchor + '\n' + (() => {
        window.boundsFixture = {
          restore(state) {
            app.time.paused = true;
            app.time.setRate(state.simulation.rate);
            app.time.jd = state.simulation.jd;
            if (state.frame.starId !== app.universe.current.starId)
              app.universe.switchTo(state.frame.starId, app.time.jd, app.time.t);
            app.universe.update(app.time.jd, app.time.t);
            if (state.phase.kind === 'observe') {
              state.phase.duration = 30;
              state.phase.elapsed = 8;
            }
            app.reach.restore(state);
            app.compositionInitialized = false;
          },
        };
      }).toString().replace(/^\(\) => \{/, '(() => {') + ')();');
    },
  }],
});
await server.listen();
console.log('Bounds fixture listening on 5210');
