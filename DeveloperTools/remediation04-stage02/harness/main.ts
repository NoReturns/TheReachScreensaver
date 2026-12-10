// Reach Remediation 04 Stage 02 harness (derived from the Stage 01 clock harness). Renders real Universe renderers (BodyView,
// Belts, BlackHolePass) at caller-chosen simulation times so baseline and candidate builds can
// be compared frame by frame. Development evidence only; never part of a Reach bundle.
import {
  Vector2,
  ACESFilmicToneMapping, Color, Matrix3, PerspectiveCamera, Quaternion, Scene, SphereGeometry,
  SRGBColorSpace, Vector3, WebGLRenderer, type BufferGeometry,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CelestialBody } from '@universe/core/CelestialBody';
import { BodyView, type RenderSettings } from '@universe/render/BodyRenderer';
import { Belts } from '@universe/render/Belts';
import { BlackHolePass } from '@universe/render/BlackHolePass';
import { SOLAR_BELTS, SOLAR_SYSTEM } from '@universe/data/solarSystem';
import { PULSARS, pulsarBodies } from '@universe/data/pulsars';
import type { BodyData } from '@universe/data/types';

const AU = 149_597_870.7;
const width = Number(new URLSearchParams(location.search).get('w') ?? 480);
const height = Number(new URLSearchParams(location.search).get('h') ?? 270);
const canvas = document.createElement('canvas');
document.body.append(canvas);
const renderer = new WebGLRenderer({ canvas, antialias: false, logarithmicDepthBuffer: true, preserveDrawingBuffer: true });
// Draw calls are counted per frame across every pass of the chain.
renderer.info.autoReset = false;
renderer.setPixelRatio(1);
renderer.setSize(width, height);
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = ACESFilmicToneMapping;
renderer.setClearColor(new Color(0), 1);
const gl = renderer.getContext();
const sphere = new SphereGeometry(1, 128, 96);
const settings: RenderSettings = { atmospheres: true, clouds: true, rings: true, shadows: false, imagery: false };
const sunColor = new Vector3(1, 1, 1);

interface SceneState {
  render(hours: number, seconds: number): void;
}

function detached(id: string, patch: Partial<BodyData> = {}): BodyData {
  const data = SOLAR_SYSTEM.find(b => b.id === id);
  if (!data) throw new Error('Missing body ' + id);
  return { ...data, parent: undefined, orbit: undefined, ...patch } as BodyData;
}

function lookAt(camera: PerspectiveCamera, position: Vector3, target: Vector3, up = new Vector3(0, 1, 0)): void {
  camera.position.copy(position);
  camera.up.copy(up);
  camera.lookAt(target);
  camera.updateMatrixWorld();
}

/** A body at the origin seen from `view`; the spin is either live (body.update) or frozen. */
function bodyScene(data: BodyData, view: Vector3 | ((body: CelestialBody) => Vector3), sunDirection: Vector3 | null, fovDeg: number,
  options: { liveSpin: boolean; spinEpochSeconds: number; spinSlow?: number; beamGain?: number; production?: boolean }): SceneState {
  const scene = new Scene();
  const camera = new PerspectiveCamera(fovDeg, width / height, 1e-3, 1e12);
  const body = new CelestialBody(data);
  body.update(2_451_545 + options.spinEpochSeconds / 86_400, options.spinEpochSeconds);
  const view3 = new BodyView(body, sphere, data.type === 'star' ? body.radius : 695_700);
  view3.addTo(scene);
  const slow = options.spinSlow ?? 1;
  // production: the Engine pass chain (half-float RenderPass target, bloom, OutputPass), so
  // additive layers accumulate in half float and are tone-mapped once, as in the app.
  let composer: EffectComposer | null = null;
  if (options.production) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(1);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new Vector2(width, height), 0.35, 0.4, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  const camView = typeof view === 'function' ? view(body) : view;
  return {
    render(hours, seconds) {
      // spinSlow > 1 renders the comparison-only slowed visualization (spin only, not clocks).
      const spinSeconds = options.spinEpochSeconds + (seconds - options.spinEpochSeconds) / slow;
      if (options.liveSpin) body.update(2_451_545 + spinSeconds / 86_400, spinSeconds);
      const camPos = camView.clone();
      lookAt(camera, new Vector3(), new Vector3().sub(camPos));
      const sunPos = sunDirection ? sunDirection.clone().multiplyScalar(1e9) : new Vector3();
      // BodyView works camera-relative: the camera sits at the origin of render space.
      view3.update(camPos, camera.quaternion, camera, height, fovDeg * Math.PI / 180, sunPos,
        695_700, sunColor, hours, settings);
      // beamGain: comparison-only scaling of the integrated envelope (presentation-gain study).
      const beamMat = (view3 as unknown as { beamMat?: { uniforms: { uIntensity: { value: number } } } }).beamMat;
      if (options.beamGain && beamMat) beamMat.uniforms.uIntensity.value *= options.beamGain;
      if (composer) composer.render(); else renderer.render(scene, camera);
    },
  };
}

/**
 * Stage 02 ambient blend-window load: `count` noise-clock bodies (Sun, Jupiter, Neptune, Earth)
 * tiled across the view at once, each filling roughly its tile, all rendered through the
 * production pass chain. The time picks whether their noise clocks sit inside blend windows.
 */
function ambientMultiScene(params: Record<string, number>): SceneState {
  const scene = new Scene();
  const fov = 40;
  const camera = new PerspectiveCamera(fov, width / height, 1e-3, 1e12);
  const ids = ['sun', 'jupiter', 'neptune', 'earth'].slice(0, params.count ?? 4);
  const views = ids.map((id, i) => {
    const body = new CelestialBody(detached(id));
    body.update(2_451_545 + (params.spinEpochSeconds ?? 0) / 86_400, params.spinEpochSeconds ?? 0);
    const view = new BodyView(body, sphere, id === 'sun' ? body.radius : 695_700);
    view.addTo(scene);
    return { view, body, slot: i };
  });
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1);
  composer.setSize(width, height);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new Vector2(width, height), 0.35, 0.4, 0.92));
  composer.addPass(new OutputPass());
  return {
    render(hours) {
      camera.position.set(0, 0, 0);
      camera.lookAt(new Vector3(0, 0, -1));
      camera.updateMatrixWorld();
      const tan = Math.tan(fov * Math.PI / 360);
      for (const { view, body, slot } of views) {
        // Each body subtends about one quarter of the view width, side by side.
        const columns = views.length;
        const x = ((slot + 0.5) / columns - 0.5) * 2 * tan * (width / height);
        const distance = body.radius / (tan * (width / height) / columns * 0.95);
        const dir = new Vector3(x, 0, -1).normalize();
        const camPos = dir.clone().multiplyScalar(-distance);
        view.update(camPos, camera.quaternion, camera, height, fov * Math.PI / 180,
          new Vector3(0.6, 0.2, 1).normalize().multiplyScalar(1e9), 695_700, sunColor, hours, settings);
      }
      composer.render();
    },
  };
}

function beltScene(): SceneState {
  const scene = new Scene();
  const camera = new PerspectiveCamera(1.2, width / height, 1e3, 1e12);
  const belts = new Belts(scene);
  const sunGm = 1.32712440018e11;
  belts.setSystem(SOLAR_BELTS.slice(0, 1), sunGm, new Matrix3());
  // Camera in the belt plane at 2.75 AU, looking tangentially along the belt.
  const camPos = new Vector3(2.75 * AU, 0.01 * AU, 0);
  const sunRel = new Vector3().sub(camPos);
  return {
    render(_hours, seconds) {
      camera.position.set(0, 0, 0);
      camera.up.set(0, 1, 0);
      camera.lookAt(new Vector3(-0.35, -0.004, -1).normalize());
      camera.updateMatrixWorld();
      belts.update(seconds, sunRel, 1, true);
      renderer.render(scene, camera);
    },
  };
}

function blackHoleScene(): SceneState {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, width / height, 1e-3, 1e12);
  const data: BodyData = {
    id: 'stage01-bh', name: 'Stage 01 disk', type: 'blackhole', radius: 30, mass: 2e31, rotationPeriod: 24,
    pole: { ra: 0, dec: 90 },
    appearance: { kind: 'blackhole', seed: 17, disk: { inner: 3, outer: 12, temperature: 9000, brightness: 1 }, diskAbsMag: 0 },
  } as BodyData;
  const body = new CelestialBody(data);
  body.update(2_451_545, 0);
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1);
  composer.setSize(width, height);
  composer.addPass(new RenderPass(scene, camera));
  const pass = new BlackHolePass();
  composer.addPass(pass);
  composer.addPass(new OutputPass());
  const relPos = new Vector3(0, -0.32, -1).normalize().multiplyScalar(30 * 38);
  return {
    render(hours) {
      camera.position.set(0, 0, 0);
      camera.lookAt(relPos);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
      pass.target(body, relPos, camera.quaternion, camera, 40 * Math.PI / 180, height, hours);
      composer.render();
    },
  };
}

function scene(name: string, params: Record<string, number>): SceneState {
  const epoch = params.spinEpochSeconds ?? 0;
  switch (name) {
    case 'sun': return bodyScene(detached('sun'), new Vector3(0, 0.25, 1).normalize().multiplyScalar(695_700 * 3.2),
      null, 40, { liveSpin: false, spinEpochSeconds: epoch });
    case 'neptune': return bodyScene(detached('neptune'), new Vector3(0.25, -0.35, 1).normalize().multiplyScalar(24_764 * 3.0),
      new Vector3(0.6, 0.1, 1).normalize(), 40, { liveSpin: false, spinEpochSeconds: epoch });
    case 'earth': return bodyScene(detached('earth'), new Vector3(0.1, 0.3, 1).normalize().multiplyScalar(6_371 * 3.1),
      new Vector3(0.7, 0.2, 1).normalize(), 40, { liveSpin: false, spinEpochSeconds: epoch });
    case 'vela': {
      const data = pulsarBodies(PULSARS.find(p => p.id === 'l-vela')!)[0];
      return bodyScene(data, new Vector3(0.2, 0.55, 1).normalize().multiplyScalar(12 * 40), null, 50,
        { liveSpin: false, spinEpochSeconds: epoch });
    }
    case 'io': return bodyScene(detached('io', { rotationPeriod: 42.459 }), new Vector3(0, 0, 1).multiplyScalar(1_821.6 * 2.6),
      new Vector3(-1, 0.1, -0.2).normalize(), 40, { liveSpin: false, spinEpochSeconds: epoch });
    case 'crab': {
      const data = pulsarBodies(PULSARS.find(p => p.id === 'l-crabpsr')!)[0];
      // Camera at the stop's 40-radius standoff, at `losDeg` from the spin axis.
      const los = (params.losDeg ?? 55) * Math.PI / 180;
      const view = (body: CelestialBody) => {
        const pole = body.pole.clone();
        const perp = new Vector3().crossVectors(pole, new Vector3(0, 0, 1)).normalize();
        return pole.multiplyScalar(Math.cos(los)).addScaledVector(perp, Math.sin(los)).multiplyScalar(12 * 40);
      };
      return bodyScene(data, view, null, 50, { liveSpin: true, spinEpochSeconds: epoch, spinSlow: params.spinSlow, beamGain: params.beamGain, production: true });
    }
    case 'pulsar': {
      // Stage 02: any catalogue pulsar at `distRadii` radii, `losDeg` from its spin axis.
      const ids = ['l-crabpsr', 'l-hulsetaylor', 'l-lich', 'l-j0437', 'l-j1748', 'l-vela'];
      const data = pulsarBodies(PULSARS.find(p => p.id === ids[params.pulsar ?? 0])!)[0];
      const los = (params.losDeg ?? 55) * Math.PI / 180;
      const dist = params.distRadii ?? 40;
      const view = (body: CelestialBody) => {
        const pole = body.pole.clone();
        const perp = new Vector3().crossVectors(pole, new Vector3(0, 0, 1)).normalize();
        return pole.multiplyScalar(Math.cos(los)).addScaledVector(perp, Math.sin(los)).multiplyScalar(body.radius * dist);
      };
      return bodyScene(data, view, null, 50, { liveSpin: true, spinEpochSeconds: epoch, production: true });
    }
    case 'ambient-multi': return ambientMultiScene(params);
    case 'belt': return beltScene();
    case 'blackhole': return blackHoleScene();
    default: throw new Error('Unknown scene ' + name);
  }
}

let active: SceneState | null = null;
let previous: Uint8Array | null = null;
const pixels = new Uint8Array(width * height * 4);

function readFrame(): { mean: number; max: number; changed: number; luma: number } {
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  let sum = 0, max = 0, changed = 0, luma = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    luma += pixels[i] + pixels[i + 1] + pixels[i + 2];
    if (!previous) continue;
    const d = Math.abs(pixels[i] - previous[i]) + Math.abs(pixels[i + 1] - previous[i + 1]) + Math.abs(pixels[i + 2] - previous[i + 2]);
    sum += d;
    if (d > max) max = d;
    if (d > 6) changed++;
  }
  const n = width * height;
  previous = pixels.slice();
  return { mean: sum / (3 * n), max, changed, luma: luma / (3 * n) };
}

Object.assign(window, {
  stage01: {
    setup(name: string, params: Record<string, number> = {}) {
      active = scene(name, params);
      previous = null;
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      return { width, height, renderer: gl.getParameter(gl.VERSION) as string,
        gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) as string : 'unknown' };
    },
    /** Render at absolute simulation time; hours and seconds are both since J2000 (doubles). */
    frame(seconds: number, png = false) {
      const started = performance.now();
      renderer.info.reset();
      active!.render(seconds / 3600, seconds);
      const calls = renderer.info.render.calls, triangles = renderer.info.render.triangles;
      const stats = readFrame();
      return { ...stats, calls, triangles, ms: performance.now() - started, png: png ? canvas.toDataURL('image/png') : null };
    },
    /**
     * Timing only: for each time, cpu = render() call (JS + command submission), total = render
     * plus a 1-pixel readback that waits for the GPU to finish the frame.
     */
    bench(times: number[]) {
      const sync = new Uint8Array(4);
      const cpu: number[] = [];
      const total: number[] = [];
      let calls = 0;
      for (const seconds of times) {
        renderer.info.reset();
        const t0 = performance.now();
        active!.render(seconds / 3600, seconds);
        calls = renderer.info.render.calls;
        const t1 = performance.now();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, sync);
        cpu.push(t1 - t0);
        total.push(performance.now() - t0);
      }
      return { cpu, total, calls };
    },
  },
});
document.title = 'stage01-ready';
export { ambientMultiScene };
export type { BufferGeometry, Quaternion };
