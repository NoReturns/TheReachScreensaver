# REACH-V18-STELLAR-PHOTOSPHERE-S1 — VERIFICATION-01

Independent technical verification for isolated-development acceptance closeout.

**Date:** 2026-12-16  
**Reviewer:** Codex (assigned closeout)  
**Baselines:** Universe `3eec246`, Screensaver `366c2e1`  
**Canonical build:** `artifacts/v18-stellar-photosphere/host`  
**Checksum manifest:** `artifacts/v18-stellar-photosphere/reports/host-manifest.json`  
**Status:** No material blocker found for S1 isolated closeout. **Not** production integration or native-host certification.

Evidence labels:

| Label | Meaning |
|---|---|
| **Verified** | Confirmed in source and/or artifacts in this pass |
| **Reported** | From S1 implementation records or prior `measure.mjs` run, not re-executed end-to-end here |
| **Inferred** | Logical from code structure; not directly measured in this pass |

---

## 1. Verdict

**S1 may close** with owner artistic acceptance (reported) and Aster technical acceptance for **isolated development** only.

Outstanding work is captured in [stellar-refinement-register.json](stellar-refinement-register.json) (STAR-01–06). No shader, catalogue, corona, or production routing changes are authorized by this gate.

---

## 2. Implementation review (Verified)

### 2.1 Physical vs illustrative separation

**Verified** `PhotosphereProfile.ts`: `StellarPhysical` (temperature default, limb darkening, limb cooling with provenance labels) is separate from `PhotospherePresentation` (all motion/structure/contrast controls marked illustrative). `StellarPhotosphere` constructor takes `temperatureK` defaulting to profile physical default; the fixture passes **catalogue** `star.data.appearance.temperature` so hue tracks production inputs.

### 2.2 Presentation clock determinism

**Verified** `PhotosphereClock.ts`: uniforms are pure functions of `seconds` and presentation parameters; double-precision CPU reduction; staggered advection phases with `hash01` seeds per cycle; velocity offset and morph angles use exact fractional periods.

**Verified** fixture `stellar-photosphere.ts`: presentation clock is the sole timing authority for candidate and for control drift substitution (`reachStarVisualDrift(t)` on fixture clock, not `Date.now()`).

### 2.3 Advection-phase stability

**Verified** shader blend in `glsl.ts` uses variance-preserving weights on filament mean-centered terms (`FILAMENT_MEAN`, `inversesqrt` normalization).

**Reported** `measure-host.json` temporal series: 132 s at 0.5 s steps — mean CV 0.41%, contrast CV 1.0%; hand-over modulation mean 0.06%, contrast 0.36%.

### 2.4 Surface anchoring and panorama

**Verified** shading uses `vObjPos` / body-frame normals; flow velocity projected tangent to sphere; no camera-facing photosphere terms.

**Verified** fixture uses production `BodyView.update`, `Engine.setPanorama`, and shared `Shaders.surfaceVert`.

**Reported** panorama gate: 0 px shift at seams; mean ≤ 0.06 LSB, P99 ≤ 1 LSB (`measure-host.json`).

### 2.5 Shader preparation and render-target compatibility

**Verified** fixture calls `engine.prepareScenePrograms()` (composer read-buffer target), matching production Reach preparation pattern (`Engine.ts`).

**Reported** preparation: control ~357–358 ms / 12 programs; candidate ~700–713 ms / 14 programs.

### 2.6 Shared geometry ownership

**Verified** `StellarPhotosphere`: shares `SphereGeometry` from fixture; `dispose()` disposes materials only, not geometry; meshes removed from `view.group`.

### 2.7 Material disposal and production restoration

**Verified** `attach()` sets `view.surface.visible = false`; `dispose()` restores `visible = true`, removes candidate meshes, disposes `surfaceMaterial` and optional `limbMaterial`.

**Reported** lifecycle: 24 rebuild cycles stable counts; after `drop()`, 12 programs and pixels identical to control (0 LSB).

### 2.8 Production exclusion

**Verified** this pass: ordinary `vite build` to `artifacts/v18-stellar-photosphere/scratch-prod-build` emits `index.html` only; **no** matches for `StellarPhotosphere`, `BARNARD_PHOTOSPHERE`, `stellar-photosphere`, or `photosphere-s1` identifiers (legacy production `photosphereNoise` in `star.frag` remains).

**Verified** new Universe modules are imported only from `src/dev/stellar-photosphere.ts` and `src/render/stellar/*` (not from `main.ts` or production render path).

### 2.9 Launcher isolation and mode compatibility

**Verified** `Launch-DestinationJump.ps1` `-StellarPhotosphere` block: dedicated artifact host, disposable session root, strips REACH/WebView2 env vars, restricts co-parameters, sets `REACH_DEV_RECIPE_REVIEW=stellar-photosphere-<mode>@<rev>`.

**Verified** this pass: `hostpath.mjs` — control, candidate, inspect adopt mode/tour/observation with 0 errors.

**Verified** Saturn (`-SaturnRings`) and Batch 1–3 parameter sets remain separate `ValidateSet` branches; stellar block is an additional early exit, not a change to other modes.

### 2.10 Evidence integrity

**Verified** `host/dist/assets/stellar-photosphere-CUiuvCch.js` SHA-256 matches manifest entry `6a520ff76af27d3fb7c623697f12268823c8e9199b3fa133e8cf67b068586b76`.

**Reported** full manifest covers executable, bundle, acceptance board, motion clip, and `measure-host.json`.

---

## 3. Temporal and endurance qualifications (Verified against records)

| Claim | Qualification |
|---|---|
| Determinism at **t = 1,800 s** | **Verified reported:** single-frame reconstruction at presentation timestamp 1,800 s (bounded clock state), 0 LSB vs other sessions — **not** a continuous 30-minute playback proof. |
| **132 s** observation series | **Reported:** 265 samples at 0.5 s through 12 advection hand-overs — continuous **fixture** observation, not native host. |
| **30 s** motion clip | **Reported:** `final-motion.mp4` covers t = 60–90 s at observation pose (two hand-overs). |
| Native-host endurance | **Not established** (STAR-06). |

Do **not** describe timestamp-1,800 s determinism as a completed 30-minute native endurance test.

---

## 4. Temporal coherence vs smooth-motion threshold (Verified reported)

VALIDATION criterion: flicker ratio below white-noise (√3 ≈ 1.73); **smooth motion** guidance **&lt; 1** on 24-frame windows.

| Fixture | Candidate flicker | Note |
|---|---|---|
| barnard-observe | **0.55** | Clearly smooth |
| barnard-limb | **1.03** | Marginally above strict &lt;1; still well below white-noise |
| barnard-inspect | **1.09** | Slightly above strict &lt;1; diagnostic close pose with higher frame-step variance |

**Conclusion:** Gates pass relative to white-noise ceiling; inspect/limb slightly exceed the strict smooth-motion &lt;1 guideline without approaching quantisation-limited control flicker (~1.88). Accepted visual appearance is preserved by owner sign-off; no retune authorized at this gate.

---

## 5. Material blockers

None identified.

---

## 6. Stop statement

Independent verification complete. Local Git checkpoints and roadmap update follow. **No Git push.** Stopped for owner and Aster review.