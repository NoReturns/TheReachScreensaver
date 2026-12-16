# REACH-V18-STELLAR-PHOTOSPHERE-S1: Barnard's Star dynamic photosphere pilot

Status: **S1 closed (2026-12-16).** Owner artistic acceptance and Aster technical acceptance for **isolated development** recorded in
[CLOSEOUT-01](CLOSEOUT-01.md) and [VERIFICATION-01](VERIFICATION-01.md). Not production-integrated.
Barnard's Star is the S1 pilot star. **S2** extended the same renderer to Sol, Epsilon Eridani, and Sirius A in isolation;
see [S2-README.md](S2-README.md) and [S2-CLOSEOUT-01](S2-CLOSEOUT-01.md). Refinements and deferrals: STAR-01–10 in
[stellar-refinement-register.json](stellar-refinement-register.json).

Baseline: Universe `3eec246`, Screensaver `366c2e1` (both verified at start). Canonical build: `artifacts\v18-stellar-photosphere\host`.

| Record | Contents |
|---|---|
| this file | Assessment, rationale, architecture, evidence, commands, inventory, limitations, recommendations |
| [VALIDATION.md](VALIDATION.md) | Determinism, temporal coherence, seams, panorama, approach, lifecycle, cost, exclusion: method and results |
| `artifacts\v18-stellar-photosphere\reports\measure-host.json` | Machine-readable measurements of the canonical build |

## 1. Existing stellar rendering (assessment, production code read at `3eec246`)

- **Path.** `Universe.system('c80155')` builds the star with `generateSystem` from the HYG-derived catalogue. `BodyView` draws it as a
  128×96 sphere with `star.frag` (shared `surface.vert`), plus a camera-facing additive **corona billboard** (`corona.frag`, render order 5).
  Ordinary stars use the generic branch of `star.frag`; only Betelgeuse and WOH G64 have convection variants (`StellarConvection.ts`).
- **Barnard's physical inputs in production (catalogue-derived, measured from the running fixture):** temperature **3,691 K**
  (from B−V), radius **73,009 km (0.105 R☉)**, rotation period 1,421 h (generated). Published values are about **3,195 ± 28 K**
  and **0.185 ± 0.006 R☉**, rotation about 140–145 days (section 2). The catalogue values are therefore about 500 K too hot and
  ~43% too small. S1 does not change them (catalogue and geometry are out of scope); see recommendations.
- **Arrival and camera.** `nearbyStar` stops use `REACH_NEARBY_OBSERVATION_RADII` = **7.218 radii**, 50° vertical field, star
  centred (`goToVantage` with `autoOrbit = 0`), so the disc fills 30% of the screen height. The camera is still during observation.
- **Surface shading.** Granulation is three fBm/simplex layers plus a sunspot layer, blackbody colour (`pow(bb,3)` mixed with `bb`),
  limb darkening `0.3 + 0.7 μ^0.55`, a facular term near the limb and a 1.6× saturation boost. At the observation pose it reads as a
  pale tan disc with fine salt-and-pepper noise and a few brown spots (board, row 2).
- **Animation.** The surface noise clock is `ambientClock(simHours × 0.05)`: at simulation rate 1 this advances 1.4×10⁻⁵ noise units
  per second, i.e. it is static. The visible motion is entirely `uDrift` (`reachStarVisualDrift(Date.now())`, × 0.6): the whole noise
  field slides back and forth as a rigid overlay. Measured optical-flow speed 0.0017 radii/s; frame-to-frame change is at quantisation
  level (control flicker ratio 1.88 is noise, not motion). It is wall-clock driven, so not reproducible from a presentation time.
- **Bloom and tone mapping.** `UnrealBloomPass(strength 0.35, radius 0.4, threshold 0.92)`, ACES filmic, exposure 1.0; materials
  render into the composer's buffer.
- **Limb and atmosphere.** No limb structure; the sphere silhouette is the edge. The corona billboard supplies a grey-white glow out to
  ~4.5 radii. **Pre-existing defect found:** the corona's streamer noise uses `atan(c.y, c.x)`, whose branch cut shows as a faint
  horizontal line on the left of the billboard (visible at the limb pose in both control and candidate). Not changed in S1.
- **Resources.** `BodyView` owns its materials and disposes them; the sphere geometry is shared. A stellar program probe
  (`stellarProgramProbe`) prepares the ordinary star programs before the first stellar system.
- **Panorama.** One authoritative camera; slices differ only in projection offset (`Engine.setPanorama`). Anything evaluated in the
  body frame is therefore continuous across slices.

## 2. Scientific and artistic rationale

**Reference.** The owner's `Sun-SolarActivity.mp4` was found at `artifacts\Sun-SolarActivity.mp4` (and in Downloads; 1920×1080,
24 fps, 9.2 s). It was studied for character only (no frames, colours or shapes were copied). `BlueSun` was found as
`artifacts\BlueSun.jpg` (not `.webp`); it was not used, as directed. Measured on the reference: median optical-flow speed
0.011 disc radii/s; structure decorrelates over 1–2 s at fine scale while large regions persist.

**Physics of Barnard's Star** [recalled, checked against the A&A and ESPRESSO sources listed below]: M4 V, Teff ≈ 3,195 K, R ≈ 0.185 R☉,
rotation ≈ 140–145 d, old and magnetically quiet with occasional flares. It is fully convective. Granulation on such a star is
roughly a thousandth of its radius and only a few per cent in contrast: at the observation distance it is far below one pixel even
on a 4K display. **Scientifically, Barnard's Star at this distance is a nearly featureless orange-red disc with strong, reddening limb
darkening.** That is the honest baseline; everything visible beyond it is presentation.

What S1 keeps **physical** (labelled in `PhotosphereProfile.ts`):
- hue from the blackbody colour of the catalogue temperature [catalogue];
- quadratic limb darkening, u₁ = 0.42, u₂ = 0.33, representative of model-atmosphere coefficients for ~3,200 K dwarfs in the red-visible
  [modeled, not fitted to one band];
- limb cooling: colour temperature falls 11% toward the limb, so the limb is redder as well as darker [modeled];
- brightness and colour are coupled: brighter material is drawn hotter through Stefan–Boltzmann (T ∝ I^¼), scaled by a response factor;
- structure is foreshortened toward the limb while facular brightening increases there (as on the Sun);
- flows carry bright material from broad upwelling areas toward darker lanes (the convective picture), rather than scrolling.

What is **illustrative** (card: *"Surface: illustrative. Real granulation is far finer and fainter. Motion: illustrative convective
flow, accelerated."*):
- the size of the structure (filaments ~14 cycles per radian, granulation network 150) and its contrast;
- the speed: one advection cycle is 22 s; flow speed ≈ 0.01 radii/s, matching the reference's pace rather than any physical timescale;
- three fixed active regions (latitude 18°/−27°/41°), restrained (strength 0.5–0.75 × activity 0.82), because Barnard's Star is quiet;
- the near-limb fringe (spicule-like tongues, mean height 0.013 R). Chromospheric structure exists on M dwarfs but is not visible in
  white light; it is kept dim and thin.

Avoided by construction: no global scrolling (the visible field is never translated; only the flow field re-shapes), no texture or UV
mapping (no seams), no camera-facing plasma, no geometric loops, no flares/prominences/CMEs. Hue stays deep orange (the hot end of the
colour response is capped at +14% so filaments do not go white) and darker regions are pools of cooler plasma, never black crust,
which keeps it away from a lava-planet look.

Sources consulted in S1: [A&A 2025, Table 1 (Teff 3,195 ± 28 K from González Hernández et al. 2024; R 0.185 ± 0.006 R☉ from Schweitzer et al. 2019)](https://www.aanda.org/articles/aa/full_html/2025/01/aa52450-24/T1.html);
[ESO science release eso2414 (ESPRESSO paper; rotation ≈ 140 d dominates the RV activity)](https://eso.org/public/archives/releases/sciencepapers/eso2414/eso2414a.pdf);
[NASA Exoplanet Archive, Barnard's star overview](https://exoplanetarchive.ipac.caltech.edu/overview/GJ-699).

## 3. Candidate architecture

New Universe files only; no production file is modified.

| File | Role |
|---|---|
| `src/render/stellar/PhotosphereProfile.ts` | `StellarPhysical` (temperature, limb darkening, limb cooling) and `PhotospherePresentation` (all illustrative controls), `BARNARD_PHOTOSPHERE` preset with provenance labels |
| `src/render/stellar/PhotosphereClock.ts` | Pure presentation clock: seconds → bounded uniforms, reduced in double precision. Two staggered advection phases with integer-hashed seeds per cycle |
| `src/render/stellar/glsl.ts` | Photosphere and limb-fringe fragment shaders (after shared `common.glsl`; reuse of `snoise`, `blackbody`, production `surface.vert`) |
| `src/render/stellar/StellarPhotosphere.ts` | Attaches to a production `BodyView`: hides its surface mesh, adds the photosphere and fringe meshes to the view's group (sharing its sphere geometry), restores on dispose |
| `src/dev/stellar-photosphere.ts`, `stellar-photosphere.html` | Development fixture: production catalogue → `Universe.system` → `BodyView`, production corona, bloom, ACES, panorama contract; control or candidate |

**Shader structure (per pixel, body frame, unit sphere).**
1. Fixed active regions with ragged edges (one anchored noise).
2. A tangent **flow field** from a vector noise whose noise-space offset orbits on two incommensurate loops (re-shapes, never translates
   the visible field).
3. Two **advection phases**: each samples the plasma field at `p − v·d(t)`. Each phase lives one 22 s cycle, is re-seeded when its
   weight is zero, and the phases are blended with a variance-preserving weight, so contrast does not pulse at hand-over (measured).
4. **Plasma field**: domain-warped thin ridges in up to three octaves (filaments), plus mid-scale mottling (cooler pools).
5. **Large regions**: two anchored fields morphed with cos/sin weights (variance-preserving), period 340 s.
6. **Granulation**: a boiling network of dark lanes (period 37 s), present only where resolved.
7. Every octave above the base is weighted by its on-screen footprint (`fwidth` of the body-frame position): detail appears with
   approach instead of aliasing at distance. 22 simplex evaluations per disc pixel at most (3 flow, 2 × 7 plasma, 2 regions, 2 granulation, 1 active-region edge); fewer at distance.
8. Composition is multiplicative (regions × pools × filaments × lanes), then limb darkening, Stefan–Boltzmann hue and a chroma gain.

**Limb fringe.** A shell 1.078 R, additive, depth-tested, ray-marched in 6 steps in the body frame. Rays well inside the disc are
discarded, so only an annulus pays. Each limb point's fringe height varies with a clump field and a fine field (both morphing), giving
short radial tongues of uneven height.

**Reusable parameters** (`PhotospherePresentation`): `filamentScale`, `granulationScale`, `warp`, `turbulenceScale`, `regionScale`,
`flowPeriodS`, `flowLength`, `turbulencePeriodS`, `regionPeriodS`, `granulePeriodS`, `filamentContrast`, `granulationContrast`,
`regionContrast`, `activity`, `temperatureResponse`, `emission`, `saturation`, `limbPlasma`, `limbPlasmaHeight`, `activeRegionSize`,
`activeRegions`. Physical inputs stay separate (`StellarPhysical`, plus the catalogue temperature passed at construction). No
classification framework was built. The fixture accepts `p.<name>=<value>` overrides for review and tuning (diagnostic only).

**Timing authority.** The fixture's presentation clock (seconds since the review started) is the only input. The fixture drives the
control's production drift from the same clock instead of `Date.now()`, so control and candidate are matched and reproducible; the
production drift function itself is unchanged.

## 4. Matched production/candidate evidence

Under `artifacts\v18-stellar-photosphere\` (outside Git), all from the real renderer, headless, 1920×1080, same pose and time:
- `review\board.jpg`: control (left) against candidate (right) at arrival (60 R), observation (7.2 R), close inspection and grazing limb;
- `captures\final-control\`, `captures\final-candidate\`: the source PNGs and `record.json` for each;
- `review\reference-vs-candidate.jpg`: the owner reference beside the candidate's close inspection, for character only.

## 5. Representative motion

`captures\final-motion\final-motion.mp4`: candidate, observation pose, 1920×1080, 24 fps, 30 s of presentation time (t = 60–90 s,
which includes two advection hand-overs). The frame folder was removed after encoding (retention).

Measured on the clip (central disc region, OpenCV): median optical-flow speed **0.0089 radii/s** (reference 0.011, control
0.0017); high-pass structure correlation 0.79 at 0.25 s, 0.38 at 1 s, 0.05 at 4 s, so medium structure renews every few seconds while
the large regions persist (they re-shape over 340 s). Lossless renders show coherent motion at the observation pose (VALIDATION.md).

## 6. Performance, determinism and lifecycle

See VALIDATION.md for methods. Summary of `reports\measure-host.json`:

| Gate | Result |
|---|---|
| Determinism | 6 poses (incl. t = 1,800 s) identical across two browser sessions and after a different seek history (0 LSB) |
| Temporal coherence | Observation: flicker ratio 0.55 (coherent; white noise ≈ 1.7). Inspect 1.09, limb 1.03 |
| Hand-over (132 s, 0.5 s steps) | Disc mean CV 0.41%, contrast CV 1.0%; modulation at the 11 s hand-over: mean 0.06%, contrast 0.36% |
| Mesh seam / pole | Step across the longitude seam 0.0407 and pole 0.0329, within the image's own P99 (0.0454 / 0.0437) |
| Panorama (3 × 640 vs 1920 wide) | Feature shift 0 px at both seams in all three poses; mean difference ≤ 0.06 LSB, P99 ≤ 1 LSB |
| Approach 60 → 7.2 R | Largest central step 7.1× median (control 16.4×): no pop as octaves resolve |
| Cold preparation (fresh profile, 1080p) | control 357 / 358 ms, candidate 700 / 713 ms → **+~350 ms**, 2 extra programs |
| GPU frame time, 1080p | control 2.39–2.66 ms; candidate observe 2.73, inspect 2.79, limb 2.92 (≈ +0.1–0.4 ms; timer noise ≈ ±0.3) |
| GPU frame time, 3840×2160 | control 2.13–2.62 ms; candidate observe 2.97 (+0.37), inspect 3.96 (+1.51), limb 3.31 (+1.18) |
| Pacing, 60 s, 1080p | 10,800 frames each; p99 5.7 ms both; 0 frames over 50 ms; CPU 0.178 vs 0.164 ms/frame |
| Lifecycle | 24 rebuild/dispose cycles: programs 14, geometries 4, textures 13 throughout; drop → 12 programs = control, pixels identical |
| GPU memory | No textures or buffers added; the sphere geometry is shared; 2 materials/programs |
| Production exclusion | Ordinary `vite build` emits `index.html` only; no candidate identifier in the bundle; no tracked Universe source changed |
| Planner path | control/candidate/inspect adopt mode, tour and 240 s observation from the host query and timing profile, 0 errors |

At 30 FPS (33.3 ms budget) the worst measured increment, +1.5 ms on a full 4K close-up, is about 5% of one frame on this GPU.

Headless measurements on one RTX 4080 SUPER (ANGLE D3D11). This is **not** native-host or three-monitor certification. The owner's
displays total 14,054,400 pixels; the largest single view measured here is 3840×2160 (8,294,400). The star is centred on one display at
the observation pose, so a second and third display add background and corona only; the worst case for this shader is the diagnostic
close-inspection pose filling a 4K display.

## 7. Windowed Destination Planner review

Run from `C:\Storage\Screensaver` in PowerShell. Each opens the canonical candidate **windowed** (`/w`) with a new disposable profile
under `artifacts\v18-stellar-photosphere\sessions\`. It does not use the journey, settings, installed payload or Windows screensaver
selection. Close the window to end.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere control -RecipeRevision 1 -ObservationSeconds 300
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -RecipeRevision 1 -ObservationSeconds 300
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere inspect -RecipeRevision 1 -ObservationSeconds 300
```

- `control` and `candidate` play the same choreography: 45 s approach from 60 radii to the observation distance, then the observation
  pose for `-ObservationSeconds` (240–3600), looping. The surface clock never restarts at the loop.
- `inspect` is diagnostic: observation 30 s, close inspection 45 s, grazing limb 45 s, looping.
- `-RecipeRevision` selects the recipe revision; S1 has revision 1 only.
- Add `-ValidateOnly` to print the executable, arguments, environment and timing without launching.

To rebuild after a source change, rename `artifacts\v18-stellar-photosphere\host` first (the build refuses to overwrite):

```powershell
node DeveloperTools/v18-stellar-photosphere/build.mjs
```

## 8. Changed files

Universe (untracked, new):
- `stellar-photosphere.html`, `src/dev/stellar-photosphere.ts`
- `src/render/stellar/PhotosphereProfile.ts`, `PhotosphereClock.ts`, `glsl.ts`, `StellarPhotosphere.ts`

Screensaver:
- modified: `DeveloperTools/Launch-DestinationJump.ps1` (new `-StellarPhotosphere` block and parameter; other modes untouched)
- new: `DeveloperTools/v18-stellar-photosphere/` — `build.mjs`, `session.mjs`, `capture.mjs`, `measure.mjs`, `hostpath.mjs`, `board.py`
- new: `development/v18-stellar-photosphere/README.md`, `VALIDATION.md`

Not touched: production `star.frag`, `corona.frag`, `BodyRenderer.ts`, `StellarConvection.ts`, any other star, Saturn and Batch 1–3
code, itinerary, catalogue, journey and settings. The owner's pre-existing `AGENTS.md` changes in both repositories, and the
concurrent changes that appeared during this task in Screensaver (`development/REACH-DEVELOPMENT-ROADMAP.md`,
`development/v18-consolidation-audit01/obligation-register-01R.json`, `DeveloperTools/test-reach-v18-migration-prep.mjs`), were left
alone.

Artifacts (`artifacts\v18-stellar-photosphere\`, not in Git): `host\` (canonical build, purpose: review and regression contract),
`captures\final-control`, `captures\final-candidate`, `captures\final-motion`, `review\`, `reports\measure-host.json`. Disposable
intermediates created and removed during this task: the `dev1` build, `captures\look1-*`, `reports\measure-dev1-*`; tuning sheets and
scratch clips stayed in the session scratchpad. Browser profiles are deleted at the end of every headless session; Planner sessions
create one folder per launch under `sessions\`.

## 9. Known limitations

- **Owner visual acceptance** for the S1 candidate is recorded at closeout; headless evidence remains the regression contract.
- Physical inputs are the catalogue's (3,691 K, 0.105 R☉), which disagree with the literature. The candidate's hue follows the catalogue
  temperature so the comparison is matched; at the published 3,195 K the disc would be a deeper red-orange (`teff=3200` diagnostic).
- The production corona billboard is unchanged: its grey-white tint and the `atan` seam are visible, especially at the limb pose.
- Granulation (150 cycles/rad) never resolves at the observation pose; it is a close-range layer only.
- The candidate adds ~0.35 s of cold program preparation (no program cache). Production adoption must prepare it during cruise.
- The motion is pleasing to measurement, not yet to the owner's eye; the inspect pose shows more frame-to-frame change than the
  observation pose (VALIDATION.md, temporal).
- Native WebView2 host, multi-monitor and ordinary-workload memory acceptance were not run (no fullscreen launches, by policy).

## 10. Recommendations for adoption by a small number of ordinary stars

1. **First correct Barnard's physical inputs** in a separate authorized stage (Teff ≈ 3,195 K, R ≈ 0.185 R☉): the radius changes the
   observation distance in kilometres, which is navigation geometry, so it needs its own review.
2. **Next candidates:** one K dwarf (Epsilon Eridani, active: raise `activity`, add active regions) and one G dwarf (Tau Ceti, quiet). Only
   `PhotosphereProfile` presets are needed; the shader and clock are star-agnostic. Keep white dwarfs, neutron stars, binaries and
   Betelgeuse/WOH G64 out.
3. Scale `filamentScale` and `granulationScale` with surface gravity/temperature only as illustrative ratios; do not claim physical scale.
4. Integration path: a `StellarPhotosphere` per eligible star view, created at system entry, prepared with
   `engine.prepareEncounterProgram` during departure/cruise, driven by the encounter's presentation clock (not `Date.now()`), and
   replacing `reachStarVisualDrift` for those stars only.
5. Fix the corona `atan` seam and revisit the corona tint separately; they affect every star.
