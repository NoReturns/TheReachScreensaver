// Isolated browser QA only. Transforms served source in memory, never the web bundle.
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../Universe');
const { createServer } = await import(pathToFileURL(resolve(root, 'node_modules/vite/dist/node/index.js')));
const fixture = `
app.time.paused = true;
const advanceDirector = app.reach.update.bind(app.reach);
app.reach.update = () => {};
const panel = document.createElement('div');
panel.style.cssText = 'position:fixed;top:8px;left:8px;z-index:10000;color:white;background:#111d;font:12px monospace;padding:8px;max-width:900px';
document.body.append(panel);
const report = document.createElement('div');
const writes = [];
const originalSet = Storage.prototype.setItem;
Storage.prototype.setItem = function(k,v) { writes.push(k); return originalSet.call(this,k,v); };
const neutral = {flush:()=>({dx:0,dy:0,wheel:0,pinch:0,panX:0,panY:0}),down:()=>false};
let busy = false;
for (const phase of ['approach','observation','departure']) {
  const button = document.createElement('button');
  button.textContent = 'Show ' + phase;
  button.onclick = () => {
    if (busy) return;
    busy = true;
    try {
      const target = REACH_ROUTE.stops[1];
      let reached = false;
      for (let n=0; n<4000; n++) {
        const s = app.reach.capture();
        if (s.destinationId === target.id && (phase === 'approach'
          ? s.phase.kind === 'cruise' && s.phase.elapsed >= s.phase.duration * .9
          : phase === 'observation' ? s.phase.kind === 'observe' && s.phase.elapsed >= .5
          : s.phase.kind === 'departure' && s.phase.elapsed >= .5)) { reached = true; break; }
        app.time.advance(.1); app.universe.update(app.time.jd,app.time.t);
        if (!app.reach.directing) app.camera.update(.1,neutral,app.engine.width,app.engine.height,app.engine.localVerticalFovRad);
        advanceDirector(.1,false);
      }
      if (!reached) throw new Error('Phase unavailable: '+phase);
      requestAnimationFrame(()=>requestAnimationFrame(()=> {
        const s = app.reach.capture();
        window.dispatchEvent(new Event('pagehide'));
        report.textContent = JSON.stringify({id:target.id,label:target.label ?? target.id,
          phase:s.phase.kind, elapsed:s.phase.elapsed, frame:s.frame.starId,
          cameraTarget:app.camera.target?.id, anchor:app.camera.anchor?.name,
          lens:app.engine.blackHole.enabled, render:app.engine.renderer.info.render,
          storeDisabled:app.reachStore === null, writes, viewport:[app.engine.width,app.engine.height]});
        busy=false;
      }));
    } catch(e) { report.textContent = String(e); busy=false; }
  };
  panel.append(button);
}
panel.append(report);
report.textContent = 'ISOLATED DIRECT DESTINATION QA: '+REACH_ROUTE.stops[1].id;
`;
const server = await createServer({ root, configFile:false,
  define:{__BUILD_ID__:JSON.stringify('destination-jump-qa')},
  server:{host:'127.0.0.1',port:5197,strictPort:true},
  plugins:[{name:'destination-qa',enforce:'pre',transform(source,id) {
    if (id.endsWith('/src/main.ts')) return source.replace('const app = new App(catalog, diagnosticJourney);',
      'const app = new App(catalog, diagnosticJourney);\n'+fixture);
  }}],
});
await server.listen();
console.log('Isolated QA on http://127.0.0.1:5197 (direct developer queue query required)');
