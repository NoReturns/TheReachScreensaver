# Reach V17 Remediation 04, Stage 01: shared animation infrastructure and clock integrity

Status: **accepted by Aster at report-review level for isolated development
(REACH-V17-REMEDIATION-04-STAGE-01-CLOSEOUT).** Owner visual acceptance is
outstanding (section 15). Committed locally after the bounded closeout; nothing
was pushed, promoted or installed. Stage 02 has not started.
Authorization: owner and Aster authorized Audit 04 Stage 01 implementation in
isolated development (assignment REACH-V17-REMEDIATION-04-STAGE-01).

Evidence: [`remediation04-stage01/`](remediation04-stage01/README.md). Bulk frames
and disposable builds are in `artifacts/v17-remediation04-stage01/`, which is
gitignored.

Labels used here:
- **Observed**: measured in a headless run or by a numerical test.
- **Code finding**: established by reading the source.
- **Inference**: a reasoned conclusion that was not measured.

## 1. Start and end states

| Repository | Branch | Start | End |
| --- | --- | --- | --- |
| Universe | `dev/2026-11-15-rendering-checkpoint` | `2f0a713` (2f0a7136c02a6e7464210ff6ec209aa4e3ae2f1c), clean | `9819c91` (9819c91e2d6d90ec42dfb97932d8fc9f163dc8ae), clean; 17 modified files and 1 new file (section 14) |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `03e69af` (03e69afb7594e3c04fee8c91b81bbb97f7c0fed7), clean | The Stage 01 closeout commit, parent `03e69af`: report, roadmap, evidence and tooling (section 14) |

Not touched:
- Installed V17 and Windows screensaver selection.
- WebView2 profiles, owner journeys, imagery caches and deployment backups.
- Packaging and timing defaults.

Every browser run used a disposable profile under
`artifacts/v17-remediation04-stage01/` and the isolated `reach-astronomy.example`
development origin. Native fullscreen and three-monitor sessions did not run.

## 2. Clock architecture and consumer inventory

**Before (code finding).** Simulation time is held in double precision on the
CPU: `TimeSystem.jd` and `t`, in seconds since J2000. Orbits and spin are
evaluated in double precision and reach the GPU as transforms, so they were
never quantized; JD spacing is 47 µs in 2026. The defects came from passing
absolute epoch time directly to shader uniforms, which are float32:
- `time` in **hours** since J2000 went to the body shaders.
- **Seconds** since J2000 went to the belt shader.
- Hours modulo 500 went to BlackHolePass.

**After.** A single module, `Universe/src/render/AnimationClock.ts`, performs
the remaining reductions. It holds no state of its own. Every value is a pure
function of the shared simulation time, so a restored journey and every
panorama display reproduce it exactly. It is not a second time authority.

| Clock kind | Authority | Consumers | Stage 01 change |
| --- | --- | --- | --- |
| Astronomical epoch | `TimeSystem` (double JD and seconds) | Ephemerides, `CelestialBody.update` | None |
| Body rotation and orbit | CPU double, `CelestialBody` | Spin quaternions, pole bases, Belts Kepler elements | None to rotation. Belt mean anomaly is now re-based in double precision (below). |
| Voyage phase elapsed | `ReachVoyageDirector` (autopilot `t`, departure, flyby, observe clocks; contract 2 `flight.elapsed`) | Odometer, countdown, cues, **Magellanic Stream reveal** (new: `cruiseElapsed`) | New read-only getter and an optional panorama field |
| Authored demonstration | Director demonstration clock and `encounterProgress` (recipe-pinned) | Authored encounter layers | None |
| Observation dwell | Director dwell clock | Dwell holds | None |
| Local ambient, noise drift | `AnimationClock.ambientClock` of simulation hours | `star.frag`, `clouds.frag`, `corona.frag`, `gasgiant.frag` (`uAmbient`), `blackhole.frag` (`uDiskClock`) | Replaces float32 `uTime` hours and the hours-mod-500 wrap |
| Renderer-periodic phase | `AnimationClock.cyclePhase` of simulation hours | `beam.frag` streaks, `terrestrial.frag` lava, gas-giant storm drift | Replaces float32 `uTime*k` |
| Belt orbital clock | `Belts` with `AnimationClock.beltEpoch` | `belt.vert` (`uTime` is now seconds since the belt epoch) | Replaces seconds since J2000 |
| Wall-clock presentation | `Date.now` or `performance.now` (double) | `ReachStarVisualDrift`, `StellarConvection`, cloud-deck fade, encounter image fade, `LandmarkSprites` flash | None. The flash wraps every 1000 s (section 13). |
| Presentation frame interval | `PRESENTATION_EXPOSURE_S` = 1/30 s (classification threshold only) | Pulsar beams with \|P\| < 2/30 s | New: rotation-averaged beam envelope |

**AnimationClock design.** Each technique is chosen to remove float32 error
without adding a wrap discontinuity.

1. `cyclePhase(hours, radPerHour)`:
   - Reduces `hours·rate` modulo 2π in double precision before conversion.
   - Used only for genuinely periodic terms: sin of a phase, or a longitude.
   - The wrap is exact because the consumer is itself 2π-periodic.
2. `ambientClock(hours, rate, out, period = 8, window = 2)`:
   - Applies to non-periodic noise drift; fbm in the shaders is not lattice-periodic, because lacunarity is 2.03.
   - The clock τ = hours·rate is split into x = τ mod P and y = x − P, with a blend weight z.
   - z ramps with smootherstep across the last `window` units of each period.
   - The shader evaluates the field at x and, only while z > 0, also at y. It blends them with a variance-preserving mix (`ambientBlend`: `mix·inversesqrt(1−2w(1−w))`).
   - At the wrap, y becomes x of the next period, so the output is continuous.
   - Contrast is preserved: at the window midpoint the std is 0.75 with correction versus 0.53 without (observed; the samples are noisy, section 5).
   - Precision: x < 8 noise units, so float32 spacing is ≤ 4.8e-7 units at any epoch.
   - BlackHolePass uses the same scheme in hours (P = 500 h, window = 100 h), so its existing streak timescales are kept.
3. `beltEpoch(t) = floor(t/2²⁰)·2²⁰` seconds:
   - Belts keep each particle's mean anomaly at J2000 in a Float64 array.
   - When the epoch changes, about every 12.1 simulated days, each particle's mean anomaly is re-based in double precision to M₀ + n·epoch and re-uploaded.
   - The shader receives `t − epoch` < 2²⁰ s, so spacing is ≤ 0.0625 s.
   - The rebase is exact in double precision; the float32 attribute step is ≤ 4.8e-7 rad (section 5).
4. Rate constants:
   - They preserve each shader's previous drift speed in its own units: star 0.05, clouds 0.01, corona 0.01, gas 0.02 noise units per hour; disk 0.02.
   - The previous `uTime*k` coefficients were moved into the clock rates. Shader-internal multipliers were adjusted so that apparent speeds are unchanged; for example, corona streamers use `t*3` and `t*2` where they previously used `uTime*0.03` and `0.02` at τ = 0.01·h.
   - The noise *pattern* at a given date differs from before, because the field is sampled at τ mod 8 instead of raw hours. Section 6 reports this as an appearance change.

## 3. Root causes

| Finding | Root cause | Evidence type |
| --- | --- | --- |
| M03/T02 body clocks | Absolute hours since J2000 (≈236,148 h in December 2026) sent as float32: spacing 2⁻⁶ h = 56.25 s. Spacing grows with distance from J2000: 112.5 s in 1950, 225 s in 2100, 1800 s in 2500. | Code finding plus observed holds |
| M03/T02 belt | Absolute seconds (≈8.5e8 s) as float32: 64 s spacing. A belt particle at 2.75 AU jumped 1,569 km every 64 s. | Code finding plus observed |
| M04/T03 Crab | Instantaneous beam drawn at spin phase t·2π/33.392 ms. The sampling cadence aliases the 29.95 Hz spin: at 30 FPS there is a near-stationary false creep of −0.053 Hz; at 60 FPS the beam flips between two orientations every frame; irregular cadences give random orientations. The surface spin and line-of-sight pulse alias the same way. Separately, float32 beam streaks stepped every 56.25 s. | Observed |
| T01 Magellanic Stream | The reveal computed elapsed time as `REACH_TEST_CRUISE_SECONDS (8 s) − secondsLeft`. That is the destination-test preview clock. On any real cruise the reveal stayed at 0 until 7.45 s before arrival. | Code finding plus observed in the full app |
| M11 BlackHolePass | `((time % 500)+500)%500` hours fed `mod(t·ω·25, 2π)` and `mod(t, 50)` turbulence. Both jump at the wrap, and float32(499.99999) rounds to 500, which produces a double jump. The 50 h turbulence sawtooth jumps independently. | Observed |
| M13 duplicate sources | The duplicate-point map was filled only when `REACH_PREVIEW_ROUTE` was set. That holds for destination-jump previews but never for the production route. It was introduced with the V16 production integration (`d9df93c`); V16 documents the intended suppression while the authored cue is shown. | Code finding plus observed in the full app |

## 4. Implementation

**Universe** (uncommitted):
- **`src/render/AnimationClock.ts`** (new, 112 lines): `cyclePhase`, `ambientClock`, `beltEpoch`, rates, and `spinNeedsIntegration`.
- **`src/render/shaders/common.glsl`**: adds `ambientBlend`.
- **`star.frag`, `clouds.frag`, `corona.frag`, `gasgiant.frag`**:
  - `uTime` becomes `uAmbient`.
  - Each noise term is factored into a function of t and evaluated at x, and at y inside the window.
  - Betelgeuse and WOH G64 convection paths are untouched; they keep their own wall-clock convection phase.
- **`gasgiant.frag`**: `uStormPhase`. **`terrestrial.frag`**: `uLavaPhase`. **`beam.frag`**: `uStreakPhase`.
- **`blackhole.frag`** and **`BlackHolePass.ts`**:
  - `uDiskClock` comes from `ambientClock(hours, 1, …, 500, 100)`.
  - The disk turbulence term is continuous (`t·0.02` inside the clock) in place of `mod(t, 50)`.
- **`belt.vert`** and **`Belts.ts`**: belt-epoch rebase from a Float64 M₀ store.
- **`BodyRenderer.ts`**:
  - Sets the new uniforms.
  - Pulsars with |P| < 2/30 s are drawn as a rotation-averaged beam envelope: the Crab (33.4 ms), Hulse–Taylor PSR B1913+16 (59.0 ms), Lich PSR B1257+12 (6.2 ms), PSR J0437−4715 (5.8 ms) and PSR J1748−2446ad (1.40 ms):
    - 32 beam cones evenly spaced over one full rotation, held in the pole frame. This is an average over a whole turn, not an integral over one actual 1/30 s exposure; the 1/30 s constant only decides which pulsars are averaged.
    - The whole body group, surface included, is held in the pole frame, so the surface rotation is not drawn for these pulsars.
    - Intensity is `BEAM_EXPOSURE_GAIN/32`, with gain 8 as an illustrative display gain.
    - The line-of-sight pulse is averaged over the same 32 phases.
  - Vela (89 ms, 2.7 frames per turn at 30 FPS), Geminga (237 ms), PSR B1919+21 (1.34 s) and SGR 1806−20 (7.56 s) keep the instantaneous beam.
- **`ReachVoyageDirector.ts`**: adds a read-only `cruiseElapsed`: autopilot `t` during `cruise`, otherwise 0. It is the same clock contract 2 saves as `flight.elapsed`.
- **`ReachPanorama.ts`**: an optional, validated `cruiseElapsed` in the primary frame (finite, ≥ 0).
- **`main.ts`**:
  - The primary publishes `cruiseElapsed`. The Stream reveal reads the authoritative cruise clock from the primary or from the shared frame, keeping the same 0.55 s delay and 1.1 s ease.
  - The duplicate-point map is filled from `REACH_ROUTE`, so production and pilot routes suppress the three points exactly as previews did. Its cue conditions are unchanged.
- **`src/dev/stellar-seed-audit.ts`** and **`src/dev/woh-g64-audit.ts`**: updated to the new uniform.

**Screensaver** (untracked tooling, `DeveloperTools/remediation04-stage01/`):
- **Harness**: `harness/`, `build-harness.mjs`, `capture.mjs`, `plans.mjs`. A Vite-built clock harness renders individual body, belt, black-hole and Crab scenes at absolute dates in disposable headless Edge. Baseline is the `git archive 2f0a713 src` source; candidate is the working tree.
- **`clock-precision.mjs`**: numerical tests that import `AnimationClock.ts` directly.
- **Full-app evidence**: `build-app-bundle.mjs` and `app-evidence.mjs` build the isolated D-H timing-pilot bundle from a reconstructed baseline tree and from the candidate, then drive them headless.
- **Boards and summaries**: `boards.py`, `app-boards.py`, `summarize.py`.

Not changed:
- Recipe timings, cues and poses.
- Endpoint registry, timing defaults and resolver.
- Checkpoint schema and route.

## 5. Numerical results (observed)

The source is `remediation04-stage01/numeric/clock-precision.json`.

| Quantity | Baseline | Candidate |
| --- | --- | --- |
| Body shader time spacing, 2026 | 56.25 s | Worst case: star 0.034 s, clouds and corona 0.17 s, gas 0.086 s (noise-clock float spacing converted to time). Independent of epoch. |
| Belt time spacing, 2026 | 64 s | 0.0625 s |
| Body spacing 1950 / 2100 / 2500 / 3000 | 112.5 / 225 / 1800 / 3600 s | Unchanged from 2026, because spacing no longer depends on the epoch |
| Beam streak, lava, storm phase spacing | 56.25 s | 5.7e-5 s / 0.0025 s / 0.43 s (the storm moves 0.004 rad/h, so 0.43 s is invisible) |
| Disk clock spacing | Same as candidate below the wrap | 0.11 s |
| 3,601 frames (120 s at 1x, 30 FPS): distinct values of the star-surface noise clock (longest hold) | 3 (56.23 s) | 3,496, 97% of frames (two consecutive equal frames at most, 0.033 s) |
| The same for the belt relative clock | 3 (64 s) | 1,921, 53% of frames (0.0625 s float spacing: about every second frame advances) |
| The same for the beam streak and cloud clocks | 3 (56.2 s), 2 (98.9 s) | 3,601, every frame (0 s); 2,797, 78% (0.033 s) |
| The same for the disk clock (below the wrap, both builds) | 2,186, 61% (0.033 s) | Identical |
| Belt particle at 2.75 AU over 120 s | 3 positions, max jump 1,569 km | 88 positions: a 24.5 km step about every 1.4 s (float32 angle floor; true motion 0.6 km per frame). Sub-pixel in the belt view, but positions do **not** advance every frame. |
| Belt rebase, 24,000 particles at an epoch boundary | n/a | Max discontinuity 4.8e-7 rad (232 km at 2.75 AU, below one pixel in the belt view; observed frame diff 0), every 12.14 simulated days |
| Rate changes 1x→900x→1x over 360 frames | n/a | Max upload error 2.4e-7 noise units; no spurious wraps |
| Wrap continuity, star field in 0.002-unit steps | n/a | Outside window P99 0.050, max 0.085. Inside window P99 0.039, max 0.072. **Across the wrap max 0.036**, within the ordinary step. |
| Disk at the 500 h wrap, azimuth jump | 0.46–2.64 rad by radius; turbulence jumps 1 unit every 50 h | 0 (continuous) |
| Primary and follower | n/a | Seconds, ambient clocks and belt epoch identical (pure functions of the shared date) |
| CPU cost | n/a | `ambientClock` 11.7 ns, `cyclePhase` 9.4 ns per call. Belt rebase 0.225 ms plus a 459 KB upload once per 2²⁰ simulated s. |

**Crab cadence analysis (observed, numerical):**

| Cadence | Baseline apparent beam motion | Baseline frame-to-frame corona-gain change | Candidate |
| --- | --- | --- | --- |
| 30 FPS | −0.053 Hz false slow creep | 0.078 | Constant envelope; pulse 0.0511, corona gain 1.077 |
| 29.9 FPS | +0.048 Hz false creep | 0.071 | Same |
| 60 FPS | 179.7° flip every frame | 1.5 (full flicker) | Same |
| 144 Hz slots | Step std 29.9°, max 60.5° | 1.5 | Same |
| 30 FPS ± 1 ms jitter | Step std 14.8°, max 48.3° | 1.43 | Same |

## 5a. Magellanic Stream behavior by phase

Measured evidence is the full-app `stream-cruise` run (`app/stream-cruise.json`,
`boards/t01-stream-cruise-board.png`) and the headless follower test. No
complete real-time cruise was run. Code-derived rows follow from `main.ts`,
where the reveal factor applies only while the countdown phase is `NEXT`
(the `cruise` stage). In every other phase it is 1 in both builds, and the
encounter layer's own distance gate governs visibility.

| Phase | Baseline (2f0a713) | Candidate | Basis |
| --- | --- | --- | --- |
| Departure toward the Stream (preceding stop) | Not drawn: the camera target is still the preceding stop | Same | Measured: one departure frame per build (t = 0 on the board) shows no Stream; code-derived target selection |
| Outbound cruise, first seconds | Hidden until 7.45 s before arrival (the reveal used the 8 s preview clock) | Fades in 0.55–1.65 s after cruise start; full by the 2.1 s frame | **Measured**, 1,133.9 s `screensaver-power` cruise |
| Inbound cruise | Same formula: hidden until the last 7.45 s | Same formula as outbound. Visibility at cruise start also depends on the distance gate from the inbound predecessor. | Code-derived; carried to the visual review register |
| Destination-jump preview (8 s cruise) | Fade at 0.55–1.65 s | Identical: in the preview, `8 − secondsLeft` equals the autopilot clock | Code-derived; not rerun in Stage 01 |
| Mid-cruise restore | Hidden (restored at 7.5 s of a 1,134 s cruise) | Present in the first screenshot after restore | **Measured** |
| Arrival and observation | Reveal 1 (unchanged) | Reveal 1 (unchanged) | Code-derived |
| Departure from the Stream | Reveal 1 (unchanged) | Reveal 1 (unchanged) | Code-derived |
| Primary and follower | Follower used the shared `secondsLeft`, with the same preview-clock error | Follower uses the primary's published `cruiseElapsed`. It is validated as finite and ≥ 0, and it lags the primary by at most one publication. | Measured: the headless follower test syncs with frames that carry the field. The Stream on a follower display was not captured. |

## 6. Visual evidence (observed; sampled motion sequences)

All boards are in `remediation04-stage01/boards/`. The harness scenes and the
full app were rendered headless (SwiftShader) unless noted otherwise.

- **M03, `m03-1x-frame-diff-chart.png` and `m03-1x-sequence-board.png`.** Sun, Neptune, Earth and Vela at 1x, 121 frames 1 s apart, spin frozen to isolate the clock.
  - Baseline: zero change for 55–98 s, then a jump. Sun max |Δ| 0.037, Vela 0.083.
  - Candidate: changes at every 1 s sample, at a steady 1.4e-4 to 1.4e-3, with no jumps. Residual float32 quantization remains below one frame interval for these clocks (section 5); not every rendered frame differs.
  - At 900x: baseline P95 0.037, and half the frames did not change; candidate is uniform (P95 0.018).
  - At 1950, 2100 and 2500: baseline holds 31, 56 and 60+ frames; candidate is identical to 2026.
  - Io's lava is visually static at 1 s steps in both builds; 0.7 rad/h is too slow to see.
- **Belt.** The baseline changed 3 times in 200 s; the candidate 20 times, each sub-pixel. Across a belt epoch boundary there is zero frame difference in both builds.
- **M04 Crab harness, `m04-crab-sequence-board.png`.** Uses the production pass chain: half-float target, bloom, OutputPass.
  - Baseline: a frozen false beam at 30 FPS; a flip-flop at 60 FPS (mean |Δ| 11.8 per frame); random orientations at irregular cadences.
  - Candidate: a constant swept-cone envelope at every cadence. Mean |Δ| ≤ 0.0009, which is only the slow streak phase. Luma is constant at 14.64.
  - **`m04-crab-gain-study.png` shows why the gain is 8.** The plain time average (×1) is invisible: the beam lights a given point only about 1/8 of each turn. ×4 is barely visible; ×8 brings the envelope to roughly the instantaneous beam's brightness; ×12 is brighter than the current beam.
- **M04 in the app, `m04-crab-app-arrival-board.png`.** Crab Pulsar arrival, 6 consecutive screenshots.
  - Baseline: the beams point in a different random direction in every screenshot.
  - Candidate: a steady, faint swept envelope over the nebula.
  - The coincident Crab Nebula and Crab Pulsar anchors, and their zero-mileage reframes, are untouched (code finding: no route or anchor change).
- **T01, `t01-stream-cruise-board.png`.** Full D-H pilot app, `screensaver-power`, token 219, seeked to the start of the outbound 1,133.9 s cruise (the pilot's default direction). Section 5a lists every Stream phase.
  - Baseline: no Stream during the cruise, as expected until 7.45 s before arrival.
  - Candidate: the Stream fades in by 2.1 s and holds.
  - Mid-cruise restore (reload at 7.2 s elapsed; restored at 7.5 s): the Stream is fully present in the first screenshot after the restored app was ready. The baseline still shows no Stream.
- **M11, `m11-blackhole-wrap-board.png` and `m11-blackhole-diff-chart.png`.**
  - Baseline: frame |Δ| jumps to 0.85 at the 500 h wrap and 0.75 at the 50 h step. The ordinary per-frame change is 0.001.
  - Candidate: the 30 frames across each boundary stay at 0.0005–0.001.
  - Pre-existing and unchanged: Keplerian wind-up turns the streaks into fine speckle late in each cycle. The candidate's cross-fade replaces the hard reset with a gradual 100 h hand-over (window samples on the board).
- **M13, `m13-duplicate-points-board.png`.** Full-app arrivals with seek-matched frames at demonstration elapsed 0.
  - The NGC 404 catalogue point (HIP 5447, |Δ| 59 at the target) and the R Aquarii point (HIP 117054, |Δ| 26) are removed in the candidate; no other pixel differs by more than 24 levels.
  - The Red Rectangle (HIP 30089) shows no pixel difference at that instant; the point is not drawn there in either build. Section 9 explains why this case is not fully verified.
- **Appearance change (observed).** Noise fields are now sampled at τ mod 8 instead of raw hours, so the cloud, spot and band pattern at a given date differs from 2f0a713 (Earth frame luma 66.6 → 64.3; Sun 98.8 → 99.2). Character, scale and drift speed are unchanged. This is appearance-only: no recipe clock, cue or pose depends on it.

## 7. Regression (observed)

| Check | Result |
| --- | --- |
| Universe `tsc --noEmit` | PASS |
| Universe production `vite build` (into `artifacts/…/production-build-check`) | PASS |
| `test-reach-journey` (checkpoint v1/v2/v3 migration, restore) | PASS |
| `test-reach-navigation-persistence` (24 live captures, 100,000 voyages) | PASS |
| `test-blackhole-panorama-projection` | PASS |
| `test-stellar-seeds`, `test-woh-g64` | PASS |
| `test-reach-sgra`, `test-reach-interstellar` (Alpha Centauri), `test-reach-landmark` (Crab, Tarantula), `test-reach-cinematic` | PASS |
| Screensaver `test-reach-timing` (resolver and config, authored demonstration restore, exactly-once) | PASS |
| `test-reach-timing-boundaries` (exact-boundary cruise and Alpha shots) | PASS |
| `test-reach-timing-headless` on the candidate D-H bundle (startup, live reload, seek, **primary/follower sync with the new frame field**, isolation, last-known-valid restart) | PASS |
| Route budget, `screensaver-power` | 666,007 / 685,195 / 704,383 s, identical to Timing 01; cruise rules 20 directed + 478 profile = 498 legs |

Logs are in `remediation04-stage01/regression/`. No full production cycle and
no Audit 03 matrix were run.

## 8. Performance (observed, headless; not a three-monitor claim)

Harness frame time is render plus a 1-pixel readback (GPU-synchronized), over
300 frames at 60 FPS cadence after 60 warm-up frames. It ran on an NVIDIA RTX
4080 SUPER (ANGLE D3D11, headless Edge) at 2560×1440. Values are in ms.

| Scene | Baseline mean / P95 / P99 / max | Candidate mean / P95 / P99 / max | Δ mean |
| --- | --- | --- | --- |
| Sun | 1.01 / 1.5 / 2.0 / 2.1 | 1.29 / 1.8 / 2.2 / 9.9* | +0.28 |
| Sun, blend window | 0.97 / 1.3 / 1.9 / 2.1 | 1.22 / 1.7 / 2.1 / 2.1 | +0.25 |
| Neptune | 0.86 / 1.2 / 1.7 / 1.9 | 0.84 / 1.1 / 1.7 / 1.8 | −0.02 |
| Neptune, blend window | 0.93 / 1.4 / 1.8 / 22.9* | 1.19 / 1.6 / 2.0 / 2.1 | +0.26 |
| Earth | 2.26 / 2.9 / 3.6 / 3.8 | 2.25 / 3.0 / 3.6 / 3.8 | 0.00 |
| Earth, blend window | 2.24 / 3.4 / 3.7 / 3.8 | 2.58 / 3.7 / 3.9 / 4.1 | +0.34 |
| Vela | 0.34 / 0.5 / 0.7 / 0.9 | 0.35 / 0.5 / 0.7 / 1.1 | +0.01 |
| **Crab (integrated beams)** | 0.59 / 0.8 / 1.0 / 1.4 | **1.57 / 2.2 / 3.1 / 3.4** | **+0.98** |
| Belt | 0.22 / 0.4 / 0.6 / 0.8 | 0.22 / 0.4 / 0.7 / 1.0 | 0.00 |
| Black hole | 0.79 / 1.2 / 1.7 / 1.7 | 0.78 / 1.1 / 1.6 / 1.8 | 0.00 |
| Black hole, blend window | 0.79 / 1.1 / 1.7 / 1.8 | 0.82 / 1.3 / 1.7 / 2.0 | +0.03 |

\* Single-frame outliers that are not repeated, one in each build.

- Shader cost: the second noise evaluation inside a blend window costs up to about 0.35 ms per full-screen body at 1440p on this GPU. Each material is in its window about 25% of the time.
- The Crab envelope's 64 additive cone draws add about 1 ms per display while the Crab is close; beams fade out with distance.
- At 960×540 the differences were within timer resolution, except the Crab (+0.4 ms).
- SwiftShader timings (CPU-emulated) showed the same pattern: Crab +13 ms per frame at 400×300.
- CPU: section 5 covers the per-frame cost. No per-frame allocation was added; clock outputs are written into existing uniform vectors. Belt rebase is 0.225 ms plus 459 KB, about every 12 simulated days.
- Allocations: the Crab view creates 32 pivot groups and 64 meshes once, sharing one geometry and one material. Belts keep one Float64Array per belt (8 bytes per particle).
- Not measured: ordinary-workload memory and pressure, real WebView2 per-display cost, and three physical monitors. Those need the native acceptance session.

## 9. Scientific limitations

- **Crab presentation.** The envelope is the instantaneous beam model averaged over one full rotation (32 evenly spaced phases), shown with an illustrative display gain of 8. It is not an integral over one actual 1/30 s exposure, although for the Crab one frame interval is close to one rotation. Catalogue rotation periods are unchanged.
  - It claims nothing about frequency: the catalogue period, 33.392 ms, is unchanged and shown on the card.
  - Real Crab pulses would be invisible to the eye at 30 Hz. The beams are an illustrative radio-beam geometry, as before.
  - Gain 8 is a presentation choice for owner and Aster.
  - Alternatives, compared in the evidence but not implemented:
    - The plain average (×1, effectively invisible).
    - A labeled slowed view (spin shown 60× slower). It needs a visible label and would no longer show the real rate.
- **Surface spin.** For the five averaged pulsars the whole body, surface included, is held in the pole frame. Their surface rotation is not drawn, so no surface-spin aliasing remains for them; surface noise drift continues on the ambient clock. The distant landmark-point flash is a separate illustrative ~1 Hz blink on the wall clock.
- **Vela** keeps the instantaneous beam *and* instantaneous surface spin: at 2.7 frames per turn it is above the two-frame threshold but still aliases mildly at 30 FPS. Geminga (7.1 frames per turn) and slower pulsars sample adequately. Vela is carried forward (section 13) without expanding this stage. Hulse–Taylor (1.8 frames per turn) is just inside the threshold and is averaged.
- **Information card.** A future card requirement is recorded: the card must identify the averaged pulsar representation and its illustrative brightness enhancement.
- **Ambient noise clocks** are artistic drift, not modeled astrophysics. The 8-unit period puts cross-fades every 160 h for stellar surfaces, 400 h for gas giants and 800 h for clouds and coronae. No pattern repeats inside a window.
- **M13 Red Rectangle** is only partially verified. The code path is identical for all three stops, and NGC 404 and R Aquarii are observed to suppress. At the Red Rectangle arrival instant the HIP 30089 point was not drawn in either build. Inference: the existing current-system disc rule already hides it at that standoff, so the duplicate appears only at other ranges.

## 10. Per-finding disposition

| Finding | Disposition | Confidence |
| --- | --- | --- |
| **M03 / T02** shader clock quantization | **Fixed.** All float32 epoch clocks replaced; no wrap discontinuity introduced; deterministic and identical across displays. Residual quantization is bounded and sub-pixel (section 5): noise clocks advance on 78–97% of frames, and belt particles step 24.5 km about every 1.4 s. | Confirmed, numerical and visual |
| **M04 / T03** Crab aliasing | **Fixed** with a rotation-averaged beam envelope for \|P\| < 2/30 s (Crab, Hulse–Taylor and three millisecond pulsars). Gain 8 retained at closeout; owner visual acceptance outstanding. | Confirmed, numerical and visual in harness and app |
| **T01** Magellanic Stream fade | **Fixed.** The reveal reads the authoritative cruise clock, with the same delay and ease. Production: fade-in 0.55–1.65 s after cruise start (previously the last 7.45 s). Preview: identical. Restore and follower use the saved and shared clock. | Confirmed in the full app |
| **M11** BlackHolePass wrap | **Fixed**, narrowly. Seamless 500 h disk clock and continuous turbulence. The first-use stall stays in Stage 02. | Confirmed |
| **M13** duplicate sources | **Fixed** (gate on `REACH_ROUTE`). Two of three observed in the app; Red Rectangle partially verified. | Code confirmed, visual partial |

## 11. Recipe impact

- No recipe timing, cue, phase semantic or restored pose changed.
- The Stream reveal is an encounter-layer opacity, not part of the `magellanic-stream` recipe clock.
- Noise-pattern and Crab beam changes are appearance-only, so no new recipe revision is needed (handoff §1a).
- The endpoint registry `REACH_TIMING_APPROVED_ENDPOINTS` is still **empty**.

## 12. Protected-state verification

- **Universe diff.** Limited to the render, clock and shader files plus three Reach files: an additive getter, an optional panorama field, and main.ts wiring.
- **Unchanged.** Destinations, route, anchors, distances, `ReachTimingDefaults.json`, resolver and checkpoint code.
- **Route identity.**
  - 250 stops; token 176 = `l-v14-herculesa` (Hercules A).
  - 498 directed legs.
  - Budgets identical to the accepted Timing 01 values.
- **Checkpoint contracts 1 and 2** (`test-reach-journey`, timing tests) and the separate screensaver and game namespaces (headless isolation assertions) pass. The headless run confirmed `the-reach:journey:v17` stays untouched.
- **Owner state.** No development run used an owner journey, the production WebView2 profile, the installed host or Windows settings. Every browser run used disposable profiles under `artifacts/`. The closeout read owner data only to fingerprint it (section 15).

## 13. Remaining Audit 04 dependencies

- **Stage 02 (renderer readiness and performance).** The existing scope is preserved:
  - BlackHolePass first-use stall and lensing preparation.
  - Cold irregular-mesh attachment, the Radcliffe Wave arrival hitch and Africa Nebula GPU headroom.
  - Primary and follower subject visibility.
  - Late Milky Way exterior readiness and the Radio Arc inbound recognizable-framing delay.
  - Red Rectangle duplicate-source verification at approach ranges.
  - Crab envelope draw-call optimization. A single-draw envelope is an optimization candidate; no improvement is claimed before it is measured.
  - Ambient blend-window performance.
  - Ephemeris buffer duplication and ordinary-workload memory measurements.
- **Stage 05 (ordinary encounter modernization).**
  - Vela's mild beam and surface-spin aliasing.
  - The `LandmarkSprites` ~1 Hz flash, which wraps every 1000 s of wall time (pre-existing, low severity).
  - Disk late-cycle speckle (pre-existing Keplerian wind-up).
  - The information-card text for averaged pulsars (section 9).
- **Visual review register.**
  - Owner acceptance of display gain 8.
  - The Stream reveal composition, including the inbound cruise start and the follower display.
  - The changed cloud, stellar-surface and band patterns, at subsequent visual consolidation.
- **Retained gates.**
  - Native host and reset, long-cruise lighting, point-anchor framing, long-hold performance, and physical display acceptance (native fullscreen and three monitors, with explicit owner authorization).
  - Historical recipe compatibility before any restoration-relevant recipe change.
  - The approved-endpoint registry stays empty.

## 14. Committed inventories (local only, not pushed)

Committed after the bounded closeout. Only the section 14 inventories were
used, plus the closeout documentation corrections.

**Universe** `9819c91e2d6d90ec42dfb97932d8fc9f163dc8ae` on `dev/2026-11-15-rendering-checkpoint` (parent `2f0a713`):
`feat(render): implement shared animation clocks and Audit 04 Stage 01 fixes`.
18 files, +368 / −77.

```
A src/render/AnimationClock.ts
M src/render/BodyRenderer.ts
M src/render/Belts.ts
M src/render/BlackHolePass.ts
M src/render/shaders/beam.frag
M src/render/shaders/belt.vert
M src/render/shaders/blackhole.frag
M src/render/shaders/clouds.frag
M src/render/shaders/common.glsl
M src/render/shaders/corona.frag
M src/render/shaders/gasgiant.frag
M src/render/shaders/star.frag
M src/render/shaders/terrestrial.frag
M src/reach/ReachPanorama.ts
M src/reach/ReachVoyageDirector.ts
M src/main.ts
M src/dev/stellar-seed-audit.ts
M src/dev/woh-g64-audit.ts
```

The closeout changed only comments in `BodyRenderer.ts` and `AnimationClock.ts`
(rotation-averaged wording). A rebuilt candidate D-H bundle matched the
evidence bundle in 542 of 542 files, so all candidate evidence corresponds to
this commit.

**Screensaver**, on `dev/2026-11-15-host-checkpoint` (parent `03e69af`):
`docs(reach): close Audit 04 Stage 01 and preserve validation evidence`

```
A development/REACH-V17-REMEDIATION-04-STAGE-01.md
M development/REACH-DEVELOPMENT-ROADMAP.md
A development/remediation04-stage01/** (README, receipt, protected-state summary, boards, numeric, performance, app, regression)
A DeveloperTools/remediation04-stage01/** (harness, capture, plans, clock-precision, app-evidence, protected-state, build scripts, board scripts)
```

`artifacts/v17-remediation04-stage01/` (bundles, browser profiles, bulk
captures, the full owner-data fingerprint) is gitignored and is not part of
either commit.

## 15. Closeout (REACH-V17-REMEDIATION-04-STAGE-01-CLOSEOUT)

**Acceptance.** Aster accepted Stage 01 at report-review level for isolated
development and retained these implementations:
- The stateless `AnimationClock`.
- Bounded shader clocks and belt epoch rebasing.
- The rotation-averaged pulsar beam envelope at display gain 8.
- Cruise-clock ownership of the Magellanic Stream reveal.
- Continuous BlackHolePass animation.
- Production-route duplicate-source suppression.

No additional artistic alternative was implemented.

**Outstanding owner visual acceptance.**
- Display gain 8.
- The Stream reveal composition.
- The changed procedural cloud, stellar-surface and band patterns, at later
  visual consolidation.

**Reporting corrections made at closeout.**
- The pulsar envelope is described as rotation-averaged with an illustrative
  gain, not as one 1/30 s exposure.
- Residual quantization is reported as measured (section 5); not every clock
  or particle advances on every frame.
- Surface-spin treatment is stated (section 9).
- The T01 board is the *outbound* cruise.
- The Stream phase matrix was added (section 5a).
- The information-card requirement is recorded.

**Evidence and protected-state verification (closeout, read-only).**

| Check | Result |
| --- | --- |
| Installed V17 payload manifest | 105 / 105 files match `PAYLOAD-SHA256.json` |
| Installed and rollback files vs the Audit 03 closeout fingerprint (`artifacts/v17-audit03-refinement/owner-after.json`) | 0 changed |
| Windows screensaver selection | Matches the baseline |
| Development markers in owner data | 0 |
| Owner-data paths changed since the baseline | 50, all in the production WebView2 profile and host logs. The host log shows the installed host started by Windows in ordinary `/s` screensaver mode (2026-12-10 05:07 local). No Stage 01 run launched the host or used that profile, so none of these changes is attributable to development testing. |
| Temporary directory junctions | None remain (0 reparse points under the Stage 01 artifacts, tooling and evidence folders); the junction targets are intact |
| Staged content | Only the section 14 inventories; no bundles, caches, browser profiles or bulk captures |
| Tracked evidence size | 3.2 MB in total; largest file 1.2 MB, far below GitHub's 50 MB warning and 100 MB limit |
| Evidence hashes | SHA-256 of every tracked evidence file in `remediation04-stage01/stage01-receipt.json` |
| Reproducibility | The README's PowerShell export and junction steps were dry-run and removed. The board scripts regenerate every tracked board. |

Summary: [`remediation04-stage01/protected-state.json`](remediation04-stage01/protected-state.json).
No full-route regression was rerun for the documentation closeout. No native
fullscreen ran, and Stage 02 has not started.
