import { createServer } from 'file:///C:/Storage/Universe/node_modules/vite/dist/node/index.js';
import { readFileSync } from 'node:fs';
const fixture = readFileSync(new URL('./browser-fixture.txt',import.meta.url),'utf8');
const server = await createServer({configFile:false,root:'C:/Storage/Universe',
  define:{__BUILD_ID__:JSON.stringify('v9-stage4-review')},
  server:{host:'127.0.0.1',port:5192,strictPort:true},
  plugins:[{name:'isolated-stage4-review',enforce:'pre',transform(source,id){
    if(id.endsWith('/src/reach/ReachTiming.ts')) return source.replace('star: [6, 6]', 'star: [20, 20]');
    if(id.endsWith('/src/main.ts')) return source.replace('const app = new App(catalog, diagnosticJourney);',
      'const app = new App(catalog, diagnosticJourney);\n'+fixture);
  }}]});
await server.listen();
console.log('Stage 4 isolated review: http://127.0.0.1:5192/?reach=1&reachPreview=v9-stage4&lang=en');
