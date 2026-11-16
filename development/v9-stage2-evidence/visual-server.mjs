import { createServer } from 'file:///C:/Storage/Universe/node_modules/vite/dist/node/index.js';

// Isolated smoke server. Transform only served development modules; never write source/timing.
const server = await createServer({
  configFile: false, root: 'C:/Storage/Universe',
  define: { __BUILD_ID__: JSON.stringify('v9-stage2-visual-smoke') },
  server: { host: '127.0.0.1', port: 5190, strictPort: true },
  plugins: [{ name: 'stage2-smoke-only', enforce: 'pre', transform(source, id) {
    if (id.endsWith('/src/reach/ReachTiming.ts')) return source
      .replaceAll('[8, 8]', '[3, 3]')
      .replace('landmark: [90, 90]', 'landmark: [12, 12]')
      .replaceAll('star: [6, 6]', 'star: [12, 12]');
    if (id.endsWith('/src/main.ts')) return source.replace('if (!REACH_MODE) (window as unknown',
      'if (true) (window as unknown').replace('const app = new App(catalog, diagnosticJourney);', `
      const app = new App(catalog, diagnosticJourney);
      const smokeStatus = document.createElement('pre');
      smokeStatus.id = 'stage2-smoke';
      smokeStatus.style.cssText = 'position:fixed;left:8px;top:40px;z-index:9999;color:#fff;font:12px monospace;background:#0009';
      document.body.append(smokeStatus);
      setInterval(() => {
        if (!app.reach) return;
        const state = app.reach.capture();
        smokeStatus.dataset.destination = state.destinationId;
        smokeStatus.dataset.phase = state.phase.kind;
        smokeStatus.dataset.ready = String(state.phase.kind === 'observe' && state.phase.elapsed >= 3);
        const galaxyIndex = state.destinationId.startsWith('galaxy:g') ? Number(state.destinationId.slice(8)) : -1;
        const cloud = app.clouds.get(galaxyIndex);
        const renderer = cloud ? ' | cloudVisible=' + cloud.points.visible + ' | points=' + cloud.points.geometry.getAttribute('position').count : '';
        smokeStatus.textContent = 'STAGE 2 DEVELOPMENT ONLY | ' + state.destinationId + ' | ' + state.phase.kind + renderer;
      }, 100);
    `);
  } }],
});
await server.listen();
console.log('Isolated Stage 2 smoke: http://127.0.0.1:5190/?reach=1&reachPreview=v9-stage2&lang=en');
