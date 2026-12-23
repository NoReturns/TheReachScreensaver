import * as T from 'three'
import {
  MPC, frameClocks, layerWeights, scaleAddress, precisionProbe, hashLayerWeights,
} from './scale.js'

const W = 1152
const H = 648
const F = H / 2 / Math.tan(Math.PI / 8)
const PAD = 64
const CROP_W = W + 2 * PAD
const CROP_H = H + 2 * PAD
const V = T.Vector3
const check = (x, msg) => { if (!x) throw Error(msg) }
const now = () => performance.now()

function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)
    return (s >>> 0) / 4294967296
  }
}

/** Reduced FarTier-like shell (deterministic). */
function farShell(seed, count, rMin, rMax, colour) {
  const u = rng(seed)
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const th = u() * Math.PI * 2
    const ph = Math.acos(2 * u() - 1)
    const r = rMin + u() ** 0.55 * (rMax - rMin)
    pos[3 * i] = r * Math.sin(ph) * Math.cos(th)
    pos[3 * i + 1] = r * Math.sin(ph) * Math.sin(th)
    pos[3 * i + 2] = r * Math.cos(ph)
    col[3 * i] = colour[0]
    col[3 * i + 1] = colour[1]
    col[3 * i + 2] = colour[2]
  }
  return { pos, col, count }
}

function makePoints(scene, shell, size, name) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(shell.pos, 3))
  geo.setAttribute('color', new T.BufferAttribute(shell.col, 3))
  const mat = new T.PointsMaterial({
    size, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  })
  const pts = new T.Points(geo, mat)
  pts.name = name
  pts.frustumCulled = false
  scene.add(pts)
  return { pts, mat, geo }
}

let renderer, gl, camera
let scene, layers, target, screen, trace = []

function ensureRenderer() {
  if (renderer) return
  renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true, logarithmicDepthBuffer: true })
  renderer.setSize(W, H)
  gl = renderer.getContext()
  camera = new T.PerspectiveCamera(45, W / H, 0.001, 1e14)
  camera.setViewOffset(W, H, -PAD, -PAD, W + 2 * PAD, H + 2 * PAD)
}

function eyeFromDistance(dSunPc) {
  const z = Math.max(dSunPc * 0.12, 0.01 * MPC)
  const x = z * 0.06 * Math.sin(dSunPc / (800 * MPC))
  const y = z * 0.03 * Math.cos(dSunPc / (1200 * MPC))
  return new V(x, y, z)
}

function drawFrame(frame) {
  const clocks = frameClocks(frame)
  const w = layerWeights(clocks)
  const eye = eyeFromDistance(w.dSunPc)
  camera.position.copy(eye)
  camera.lookAt(0, 0, 0)
  layers.local.mat.opacity = w.local * 0.85
  layers.regional.mat.opacity = w.regional * 0.7
  layers.farWeb.mat.opacity = w.farWeb * 0.55
  layers.farDeep.mat.opacity = w.farDeep * 0.45
  layers.cosmo.material.uniforms.uStrength.value = w.cosmology
  for (const k of ['local', 'regional', 'farWeb', 'farDeep']) {
    layers[k].pts.visible = layers[k].mat.opacity > 0.002
  }
  renderer.setRenderTarget(target)
  renderer.setClearColor(0x030508, 1)
  renderer.clear()
  renderer.render(scene, camera)
  renderer.setRenderTarget(null)
  renderer.render(screen, camera)
  const addr = scaleAddress({ ...clocks, frame })
  const read = sampleCentre()
  return { ...clocks, ...w, eye: eye.toArray(), address: addr, hash: hashLayerWeights(w), ...read }
}

function sampleCentre() {
  const px = new Uint8Array(4)
  gl.readPixels(W / 2, H / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
  const green = px[1]
  gl.readPixels(8, 8, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
  const corner = px[0] + px[1] + px[2]
  return { green, corner, bright: green > 40 }
}

async function buildScene() {
  ensureRenderer()
  scene = new T.Scene()
  const local = farShell(0xA11CE, 2400, 5 * MPC, 180 * MPC, [0.45, 0.72, 1.0])
  const regional = farShell(0xB00E5, 1200, 80 * MPC, 600 * MPC, [0.35, 0.9, 0.55])
  const farWeb = farShell(0xFA01, 6000, 500 * MPC, 4500 * MPC, [1.0, 0.62, 0.28])
  const farDeep = farShell(0xFA02, 4000, 4000 * MPC, 13500 * MPC, [0.75, 0.45, 1.0])
  layers = {
    local: makePoints(scene, local, 2.2, 'local'),
    regional: makePoints(scene, regional, 2.6, 'regional'),
    farWeb: makePoints(scene, farWeb, 2.0, 'farWeb'),
    farDeep: makePoints(scene, farDeep, 2.4, 'farDeep'),
  }
  const cosmo = new T.Mesh(
    new T.SphereGeometry(1.2e13, 32, 16),
    new T.ShaderMaterial({
      uniforms: { uStrength: { value: 0 } },
      vertexShader: `varying vec3 vN; void main(){ vN=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uStrength; varying vec3 vN;
        void main(){
          float band = 0.5+0.5*sin(vN.x*40.0+vN.y*18.0);
          vec3 c = vec3(0.12,0.14,0.22)*(0.85+band*0.08);
          gl_FragColor = vec4(c, uStrength*0.35);
        }`,
      transparent: true, depthWrite: false, side: T.BackSide,
    }),
  )
  cosmo.frustumCulled = false
  scene.add(cosmo)
  layers.cosmo = cosmo
  target = new T.WebGLRenderTarget(W + 2 * PAD, H + 2 * PAD, { type: T.HalfFloatType, depthBuffer: false })
  screen = new T.Scene()
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { tex: { value: target.texture } },
    vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tex; varying vec2 st;
      void main(){
        vec3 x = texture2D(tex,(st-.5)*vec2(${W}.0/${CROP_W}.0,${H}.0/${CROP_H}.0)+.5).rgb;
        gl_FragColor = vec4(vec3(0.009,0.015,0.032)+0.98*(1.-exp(-2.1*x)),1.);
      }`,
  }))
  plane.frustumCulled = false
  screen.add(plane)
  await renderer.compileAsync(scene, camera)
  await renderer.compileAsync(screen, camera)
}

function capturePng(t) {
  const f = drawFrame(Math.round(t * 720))
  return renderer.domElement.toDataURL('image/png')
}

async function runSelfTests() {
  const pairs = []
  for (let i = 0; i <= 720; i++) pairs.push(drawFrame(i))
  for (let i = 0; i < 360; i++) {
    const a = pairs[i]
    const b = pairs[720 - i]
    check(a.sNav === b.sNav, 'nav symmetry')
    check(Math.abs(a.sPres - b.sPres) < 1e-9, 'pres symmetry')
    check(a.hash === b.hash, 'weight hash symmetry at frame ' + i)
  }
  for (let i = 1; i < pairs.length; i++) {
    const d = Math.abs(pairs[i].dSunPc - pairs[i - 1].dSunPc) / pairs[i - 1].dSunPc
    check(d < 0.12 || pairs[i].direction !== pairs[i - 1].direction, 'monotonic dSun except turnaround')
  }
  const p = precisionProbe(13800 * MPC)
  check(p.requiresRelative && p.errRel < 64, 'camera-relative precision')
  let maxJump = 0
  for (let i = 1; i < pairs.length; i++) {
    maxJump = Math.max(maxJump, Math.abs(pairs[i].green - pairs[i - 1].green) / 255)
  }
  return { selfTest: true, maxGreenJump: maxJump, precision: p, turnaroundFrame: pairs[360] }
}

window.fixture = {
  async start() {
    trace = []
    await buildScene()
    const self = await runSelfTests()
    const mem = {
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    }
    return { ...self, mem, renderer: renderer.capabilities ? 'webgl2' : 'webgl' }
  },
  frame(j) {
    const r = drawFrame(j)
    trace.push(r)
    return r
  },
  capture(t) { return capturePng(t) },
  probes() {
    const samples = [0, 120, 240, 300, 360, 420, 480, 600, 720].map((f) => drawFrame(f))
  return { samples, complement: samples.map((s) => {
      const sum = s.local + s.regional + s.farWeb + s.farDeep + s.cosmology
      return { frame: s.frame, sum, dominantBand: s.dominantBand, weights: s.address.weights }
    }) }
  },
  restore(frame) {
    const clocks = frameClocks(frame)
    const expectHash = hashLayerWeights(layerWeights(clocks))
    const f = drawFrame(frame)
    check(f.hash === expectHash, 'restore hash')
    return f
  },
  dispose() {
    for (const k of ['local', 'regional', 'farWeb', 'farDeep']) {
      layers[k].geo.dispose()
      layers[k].mat.dispose()
    }
    layers.cosmo.geometry.dispose()
    layers.cosmo.material.dispose()
    target.dispose()
    const geos = renderer.info.memory.geometries
    const tex = renderer.info.memory.textures
    renderer.dispose()
    scene = null
    renderer = gl = camera = null
    return { geometries: geos, textures: tex }
  },
}