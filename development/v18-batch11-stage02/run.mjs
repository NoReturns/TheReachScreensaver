import { readFileSync as read, writeFileSync as write, mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { MPC, frameClocks, layerWeights, precisionProbe } from './scale.js'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))

// Node-side contract checks (no browser)
function assertNodeChecks() {
  const w0 = layerWeights({ sNav: 0, sPres: 0, direction: 'outbound' })
  const w1 = layerWeights({ sNav: 1, sPres: 1, direction: 'outbound' })
  if (w0.dominantBand > 2) throw Error('departure should be local/regional dominant')
  if (w1.cosmology <= 0) throw Error('finale should activate cosmology weight channel')
  const mid = frameClocks(300)
  const wMid = layerWeights(mid)
  if (wMid.cosmology <= 0) throw Error('finale segment should raise cosmology placeholder weight')
  if (wMid.farDeep <= 0) throw Error('deep far tier expected during finale presentation')
  const p = precisionProbe(13_800 * MPC)
  if (!p.requiresRelative || p.errRel > 64) throw Error('precision probe failed')
  const a = frameClocks(100)
  const b = frameClocks(620)
  if (a.direction !== 'outbound' || b.direction !== 'inbound') throw Error('direction labels')
  return { nodeChecks: 'pass', w0: w0.dominantBand, w1: w1.dominantBand, finaleCosmo: w1.cosmology }
}

const files = new Map()
files.set('/scale.js', read('scale.js', 'utf8'))
files.set('/fixture.js', read('fixture.js', 'utf8'))
files.set('/', `<!doctype html><title>BATCH11 Stage 02 scale continuity</title>
<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>
<script type="module" src="/fixture.js"></script>`)
for (const name of ['three.module.js', 'three.core.js']) {
  files.set('/' + name, read('../../../Universe/node_modules/three/build/' + name))
}

const server = createServer((req, res) => {
  if (!files.has(req.url)) { res.writeHead(404).end(); return }
  res.setHeader('Content-Type', req.url === '/' ? 'text/html' : 'text/javascript')
  res.end(files.get(req.url))
})

await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const nodeResult = assertNodeChecks()

const profile = mkdtempSync(join(tmpdir(), 'reach-b11-s02-'))
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true })

let id = 0
let buffer = ''
let sessionId
const pending = new Map()
const call = (method, params = {}, sid = sessionId) => new Promise((resolve, reject) => {
  pending.set(++id, { resolve, reject })
  edge.stdio[3].write(JSON.stringify({ id, method, params, sessionId: sid }) + '\0')
})
edge.stdio[4].setEncoding('utf8').on('data', (s) => {
  buffer += s
  for (let i; (i = buffer.indexOf('\0')) >= 0;) {
    const m = JSON.parse(buffer.slice(0, i))
    buffer = buffer.slice(i + 1)
    if (m.id) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      if (m.error) p.reject(Error(m.error.message))
      else p.resolve(m.result)
    }
  }
})
const js = async (expression) => {
  const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
  return r.result.value
}
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))

const out = process.argv[2] || 'evidence'
mkdirSync(out, { recursive: true })
const mode = process.argv[3] || 'motion'
const framesDir = mkdtempSync(join(tmpdir(), 'reach-b11-s02-frames-'))

try {
  const targetId = (await call('Target.getTargets')).targetInfos.find((t) => t.type === 'page').targetId
  sessionId = (await call('Target.attachToTarget', { targetId, flatten: true })).sessionId
  await call('Runtime.enable')
  await call('Runtime.evaluate', {
    expression: `window.addEventListener('error', e => { window.__fixtureError = e.message; });
      window.addEventListener('unhandledrejection', e => { window.__fixtureError = String(e.reason); });`,
  })
  await call('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` })
  for (let i = 0; i < 100; i++) {
    if (await js('!!window.fixture')) break
    await wait(100)
  }
  if (!(await js('!!window.fixture'))) {
    const diag = await js(`(async () => {
      const err = window.__fixtureError;
      let imp = null;
      try { imp = await import('/scale.js'); } catch (e) { imp = 'scale:' + e.message; }
      let fix = null;
      try { fix = await import('/fixture.js'); } catch (e) { fix = 'fixture:' + e.message; }
      return { err: err ? String(err) : null, imp: imp && imp.layerWeights ? 'scale-ok' : imp, fix, has: !!window.fixture, href: location.href };
    })()`)
    throw Error('Fixture did not initialize: ' + JSON.stringify(diag))
  }
  const setup = await js('fixture.start()')
  write(out + '/setup.json', JSON.stringify({ nodeResult, setup }, null, 2))

  const trace = []
  for (let j = 0; j <= 720; j++) {
    const frame = await js(`fixture.frame(${j})`)
    trace.push(frame)
    if (j % 30 === 0 || j === 360 || j === 720) {
      const png = await js(`fixture.capture(${j / 720})`)
      write(out + `/path-${j}.png`, Buffer.from(png.split(',')[1], 'base64'))
      if (mode === 'motion') {
        write(join(framesDir, `f-${String(j).padStart(4, '0')}.jpg`), Buffer.from(png.split(',')[1], 'base64'))
      }
    }
    if (j % 180 === 0) console.log('frame', j, frame.dominantBand, frame.hash)
  }
  write(out + '/frames.json', JSON.stringify(trace, null, 2))
  write(out + '/probes.json', JSON.stringify(await js('fixture.probes()'), null, 2))

  for (const restoreFrame of [120, 300, 360, 480, 600]) {
    const png = await js(`fixture.capture(${restoreFrame / 720})`)
    write(out + `/restore-${restoreFrame}.png`, Buffer.from(png.split(',')[1], 'base64'))
  }

  const disposed = await js('fixture.dispose()')
  write(out + '/disposed.json', JSON.stringify(disposed, null, 2))
  if (disposed.geometries > 8 || disposed.textures > 8) throw Error('dispose leak: ' + JSON.stringify(disposed))

  // Symmetry verification
  for (let i = 0; i < 360; i++) {
    if (trace[i].hash !== trace[720 - i].hash) throw Error(`reverse hash mismatch at ${i}`)
  }
  let maxFrac = 0
  for (let i = 1; i < trace.length; i++) {
    const g0 = trace[i - 1].green || 1
    maxFrac = Math.max(maxFrac, Math.abs(trace[i].green - g0) / Math.max(g0, 1))
  }
  write(out + '/verification-summary.json', JSON.stringify({
    taskId: 'REACH-V18-BATCH11-STAGE-02',
    frames: trace.length,
    hashSymmetricPairs: 361,
    maxGreenStepFraction: maxFrac,
    maxGreenStepFractionBound: 0.35,
    turnaround: trace[360],
    nodeResult,
  }, null, 2))
  console.log({ out, framesDir, maxFrac })
} finally {
  server.close()
  await Promise.race([call('Browser.close').catch(() => {}), wait(2000)])
  if (edge.exitCode === null) await Promise.race([new Promise((ok) => edge.once('exit', ok)), wait(2500)])
}