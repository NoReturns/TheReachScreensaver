/**
 * REACH-V18-BATCH11-STAGE-02 cosmic scale contract.
 * Navigation-derived Sun distance + authored finale presentation clock.
 * Production fade curves from Universe/src/galaxy/FarUniverse.ts (mirrored here for isolation).
 */

export const MPC = 1e6;

/** Matches FAR_TIERS[0] fade windows (pc, Sun-centred). */
export const FAR_WEB_FADE = { fadeIn: [120 * MPC, 350 * MPC], fadeOut: [3200 * MPC, 6500 * MPC] };
/** Matches FAR_TIERS[1] fade windows. */
export const FAR_DEEP_FADE = { fadeIn: [1500 * MPC, 3500 * MPC], fadeOut: null };

export function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Production localFade(dSun). */
export function localFadeWeight(dSunPc) {
  return 1 - smoothstep(300 * MPC, 700 * MPC, dSunPc);
}

function tierFade(spec, dSunPc) {
  const [a, b] = spec.fadeIn;
  let f = smoothstep(a, b, dSunPc);
  if (spec.fadeOut) f *= 1 - smoothstep(spec.fadeOut[0], spec.fadeOut[1], dSunPc);
  return f;
}

export function farWebWeight(dSunPc) {
  return tierFade(FAR_WEB_FADE, dSunPc);
}

export function farDeepWeight(dSunPc) {
  return tierFade(FAR_DEEP_FADE, dSunPc);
}

/**
 * Map voyage + finale clocks to effective Sun-camera distance (pc).
 * @param {number} sNav navigation voyage phase [0,1]
 * @param {number} sPres finale presentation [0,1]
 * @param {'outbound'|'inbound'} direction
 */
export function effectiveSunDistancePc(sNav, sPres) {
  const dMin = 0.001 * MPC;
  const dHerc = 480 * MPC;
  const dDeep = 13_800 * MPC;
  const logNav = Math.log(dMin) + sNav * (Math.log(dHerc) - Math.log(dMin));
  const dNav = Math.exp(logNav);
  if (sPres <= 0) return dNav;
  const logEff = logNav + sPres * (Math.log(dDeep) - logNav);
  return Math.min(Math.exp(logEff), dDeep);
}

/** Regional medium proxy weight (survey-scale band); overlaps local intentionally (Option A). */
export function regionalWeight(dSunPc) {
  const rise = smoothstep(40 * MPC, 120 * MPC, dSunPc);
  const fall = 1 - smoothstep(400 * MPC, 900 * MPC, dSunPc);
  return rise * fall;
}

/** Band-5 placeholder: no CMB art in Stage 02 — weight channel only. */
export function cosmologyPlaceholderWeight(dSunPc, sPres) {
  if (sPres <= 0) return 0;
  // Gate on far-field presence; presentation clock carries most of the finale blend (Stage 02 placeholder).
  const depth = smoothstep(350 * MPC, 4500 * MPC, dSunPc);
  return depth * smoothstep(0.04, 0.92, sPres);
}

/**
 * Combined layer weights for rendering (Option A: independent fades, not flux-conserving).
 * @returns {{ local, regional, farWeb, farDeep, cosmology, dSunPc, dominantBand }}
 */
export function layerWeights({ sNav, sPres }) {
  const dSunPc = effectiveSunDistancePc(sNav, sPres);
  const local = localFadeWeight(dSunPc);
  const regional = regionalWeight(dSunPc);
  const farWeb = farWebWeight(dSunPc);
  const farDeep = farDeepWeight(dSunPc);
  const cosmology = cosmologyPlaceholderWeight(dSunPc, sPres);
  const layers = [
    { band: 1, w: local },
    { band: 2, w: regional },
    { band: 3, w: farWeb },
    { band: 4, w: farDeep },
    { band: 5, w: cosmology },
  ];
  const dominantBand = layers.reduce((a, b) => (b.w > a.w ? b : a)).band;
  return { local, regional, farWeb, farDeep, cosmology, dSunPc, dominantBand };
}

/** Deterministic restoration address (no particle state). */
export function scaleAddress({ sNav, sPres, direction, frame }) {
  const w = layerWeights({ sNav, sPres });
  const weights = {
    local: +w.local.toFixed(6),
    regional: +w.regional.toFixed(6),
    farWeb: +w.farWeb.toFixed(6),
    farDeep: +w.farDeep.toFixed(6),
    cosmology: +w.cosmology.toFixed(6),
  };
  return {
    frame,
    sNav: +sNav.toFixed(8),
    sPres: +sPres.toFixed(8),
    direction,
    dSunPc: +w.dSunPc.toFixed(3),
    dominantBand: w.dominantBand,
    weights,
  };
}

export function hashLayerWeights(w) {
  let h = 2166136261;
  const parts = [w.local, w.regional, w.farWeb, w.farDeep, w.cosmology, w.dominantBand];
  for (const v of parts) {
    const bytes = new Float64Array([v]).buffer;
    for (const b of new Uint8Array(bytes)) h = Math.imul(h ^ b, 16777619);
  }
  return h >>> 0;
}

/** Float32 absolute vs camera-relative error at deep scale (scene pc). */
export function precisionProbe(dSunPc) {
  const cam = dSunPc * 0.12;
  const world = dSunPc;
  const abs = new Float32Array([world, 0, 0]);
  const rel = new Float32Array([world - cam, 0, 0]);
  const errAbs = Math.abs(abs[0] - world);
  const trueOffset = world - cam;
  const errRel = Math.abs(rel[0] - trueOffset);
  return { dSunPc, cam, errAbs, errRel, requiresRelative: errAbs > 1 };
}

/**
 * Authored motion timeline for 721 frames @ 30fps (24.03s), turnaround at frame 360.
 * Outbound: s_nav 0→1 with finale s_pres 0→1 on frames 240-360.
 * Inbound leg of scale: s_nav mirrors; finale reverses on 480-600.
 */
export function frameClocks(frame, total = 720) {
  const half = total / 2;
  const u = frame / total;
  if (frame <= half) {
    const legT = frame / half;
    const sNav = 0.5 - 0.5 * Math.cos(Math.PI * legT);
    let sPres = 0;
    if (frame >= 240 && frame <= half) sPres = smoothstep(0, 1, (frame - 240) / 120);
    return { frame, direction: 'outbound', legT, sNav, sPres, u };
  }
  const mirror = total - frame;
  const legT = mirror / half;
  const sNav = 0.5 - 0.5 * Math.cos(Math.PI * legT);
  let sPres = 0;
  if (mirror >= 240 && mirror <= half) sPres = smoothstep(0, 1, (mirror - 240) / 120);
  return { frame, direction: 'inbound', legT, sNav, sPres, u };
}