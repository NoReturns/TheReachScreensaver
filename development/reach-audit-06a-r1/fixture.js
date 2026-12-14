import * as T from 'three';
import { Rng } from '/gen/SystemGenerator.js';
import { GalaxyModel } from '/galaxy/GalaxyModel.js';

const W = 1280, H = 720;
const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
document.body.appendChild(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color(0);
const camera = new T.PerspectiveCamera(50, W / H, 0.01, 500);
let points = null;
const milky = { type: 'SB', radius: 15000, arms: 4, pitchDeg: 12, axisRatio: 0.1, seed: 1, absMag: -20.9 };

function mwModel() {
  return new GalaxyModel({
    id: 'g0', name: 'Milky Way', type: milky.type, seed: milky.seed,
    center: new T.Vector3(0, 0, 0), basis: new T.Matrix3().identity(),
    radius: milky.radius, absMag: milky.absMag, arms: milky.arms, pitchDeg: milky.pitchDeg,
    axisRatio: milky.axisRatio, catalog: true, distancePc: 8278,
  });
}

function patchLegacy() {
  const proto = GalaxyModel.prototype;
  const orig = proto.sample;
  proto.sample = function (rng, out) {
    const t = this.p.type, R = this.p.radius;
    if (t !== 'SB' && t !== 'S' && t !== 'S0') return orig.call(this, rng, out);
    const bulgeFrac = t === 'S0' ? 0.45 : 0.13;
    if (rng.next() < bulgeFrac) return orig.call(this, rng, out);
    const h = this.scaleLength;
    let r = -h * (Math.log(Math.max(rng.next(), 1e-9)) + Math.log(Math.max(rng.next(), 1e-9)));
    r = Math.min(r, R * 1.3);
    const theta = rng.next() * Math.PI * 2;
    const uz = Math.min(Math.max(rng.next(), 1e-6), 1 - 1e-9);
    const z = this.scaleHeight * Math.atanh(2 * uz - 1);
    out.set(r * Math.cos(theta), z, r * Math.sin(theta));
    return 'disc';
  };
  return () => { proto.sample = orig; };
}

function buildCloud(variant) {
  if (points) { scene.remove(points); points.geometry.dispose(); points.material.dispose(); points = null; }
  const model = mwModel();
  const restore = variant === 'baseline' ? patchLegacy() : () => {};
  const rng = new Rng(model.p.seed ^ 0x9e3779b9);
  const count = 80_000;
  const pos = new Float32Array(count * 3);
  const v = new T.Vector3();
  const t0 = performance.now();
  for (let i = 0; i < count; i++) {
    model.sample(rng, v);
    pos[i * 3] = v.x;
    pos[i * 3 + 1] = v.y;
    pos[i * 3 + 2] = v.z;
  }
  restore();
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  points = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 6, sizeAttenuation: false }));
  scene.add(points);
  return performance.now() - t0;
}

function pose(name) {
  const dist = name === 'departure' ? 220_000 : name === 'oblique' ? 180_000 : 200_000;
  const tilt = name === 'face' ? 0.04 : name === 'oblique' ? 0.42 : 0.58;
  const yaw = name === 'departure' ? 0.15 : 0;
  camera.position.set(Math.sin(yaw) * dist * 0.1, dist * tilt, dist);
  camera.lookAt(0, 0, 0);
}

window.fixture = {
  start(variant) {
    const prepareMs = buildCloud(variant);
    return { variant, prepareMs, layer: 'GalaxyCloud-equivalent point field (sample loop only)' };
  },
  capture(poseName) {
    pose(poseName);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/jpeg', 0.92);
    const g = renderer.domElement.getContext('webgl2') || renderer.domElement.getContext('webgl');
    const px = new Uint8Array(W * H * 4);
    g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, px);
    let maxRgbSum = 0;
    for (let i = 0; i < px.length; i += 4) maxRgbSum = Math.max(maxRgbSum, px[i] + px[i + 1] + px[i + 2]);
    return { image: url, maxRgbSum };
  },
  dispose() {
    if (points) { scene.remove(points); points.geometry.dispose(); points.material.dispose(); }
    renderer.dispose();
    return true;
  },
};