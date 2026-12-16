# REACH-V18-SATURN-RINGS-S2: isolated ring-plane traversal and progressive particulate refinement

Status: **closed for S2-CLOSEOUT-01** (2026-12-16). **Treatment C** is the selected artistic direction for continued **isolated** development. Aster accepted isolated-development evidence ([VERIFICATION-01](VERIFICATION-01.md)); production and native-host certification remain outstanding ([CLOSEOUT-01](CLOSEOUT-01.md)).

Isolated only: not integrated, installed, or production-routed; Chariklo unchanged; no shared ring framework.

Records in this folder:
- [SCIENCE.md](SCIENCE.md): scientific qualifications and disclosures.
- [IMPLEMENTATION.md](IMPLEMENTATION.md): design and files.
- [VALIDATION.md](VALIDATION.md): measurements and regression.
- [PERFORMANCE.md](PERFORMANCE.md): GPU, pacing, preparation and memory.
- [VERIFICATION-01](VERIFICATION-01.md): independent technical review.
- [CLOSEOUT-01](CLOSEOUT-01.md): acceptance, deferred register SAT-01–07, evidence policy.

All evidence comes from the built candidate `artifacts/v18-saturn-rings/host-s2` running in headless Edge (ANGLE D3D11, RTX 4080 SUPER). None of it is native-host certification.

## 1. What the traversal does

One continuous 240 s camera path in a corridor of the A ring at 128,500 km. The path is fixture-only choreography.

| Time | Phase | What is seen |
|---|---|---|
| 0–20 s | approach | From 20,000 km above, the S1 rings exactly as accepted |
| 20–60 s | descent | The S1 swarms and the clumping take over from the sheet. The self-gravity wakes appear as fine trailing stripes. Individual particles resolve out of the haze from about 50 layer-thicknesses up |
| 60–190 s | within | A straight glide through the layer, 5–12° to the ring plane. Particles pass in the foreground, the middle distance and the background. Saturn is first seen above the layer, then through it, then below it |
| 190–215 s | emergence | The camera leaves the underside, turns to look back up, and the particles merge back into a continuous lit layer with Saturn's globe showing through it |
| 215–240 s | retreat | Out to 9,000 km below, where the distant rings and the globe are continuous again |

Each level hands over to the next by distance:
- L0, the field: the S1 sheet, then a slab integrated through the layer's thickness.
- L1, the corridor swarms: S1 swarms in four cells.
- L2, the particles: individually ray-cast ellipsoids.
- L3, the fragments: displaced 3D meshes.

Particles keep their identity and phase whatever the camera does. They are deterministic for a given time.

## 2. The three treatments

Same renderer, same corridor, same optical depth and same distant rings. Only the close-range material and the path's speed and angle differ.

| | A · restrained | B · enhanced | C · immersive cinematic |
|---|---|---|---|
| Layer | 15 m (as measured) | 50 m (3.3×) | 160 m (11×) |
| Drawn particles | 0.3–10 m (as measured) | 0.5–16 m (1.6×) | 0.9–29 m (3×), more large ones |
| Glide | 3 m/s at 5° | 7 m/s at 7° | 14 m/s at 12° |
| Look inside | foggy, close: the centimetre material hides everything past about 50 m | clearer, deeper rows of fragments | deepest view, large tumbling foreground fragments |
| Card disclosure | "Particles 0.3–10 m and a 15 m thick layer, as measured; local motion 60× faster." | "Particles enlarged 1.6× and the layer thickened 3.3× (50 m) for separation; local motion 60× faster." | "Fragments enlarged 3× (to 29 m), more large ones, and the layer thickened 11× (160 m); local motion 60× faster." |

Each card also reads "Radial structure reconstructed; particles, wakes and clumps modeled." The franchise of the benchmark is not named anywhere on screen.

## 3. Evidence for review

Under `artifacts/v18-saturn-rings/`:

| File | Content |
|---|---|
| `captures/s2-clip-a/s2-clip-a.mp4`, `-b`, `-c` | The full 240 s traversal, 1280×720 at 24 fps, real renderer frames |
| `review/s2-clip-a-every5s.jpg`, `-b`, `-c` | One frame every 5 s from each clip |
| `review/s2-matched-stills.jpg` | The S1 renderer and A, B and C at the same nine times, 1920×1080 frames (S1 column: the same path with the S1 renderer alone) |
| `review/s2-backlit.jpg`, `review/s2-below.jpg` | Close-range lighting: inside the layer looking toward the Sun, and below it looking up through it |
| `captures/s2-still-*`, `captures/s2-backlit-*`, `captures/s2-below-*` | The full-resolution frames behind the boards, each with a `record.json` of pose and query |
| `reports/measure-s2-host-s2.json`, `reports/memprobe-host-s2.json`, `reports/s1regress-host-s1check.json` | Measurements |

## 4. Destination Planner commands

Run from `C:\Storage\Screensaver` in PowerShell. Each opens the development host **windowed** on a new disposable profile under `artifacts\v18-saturn-rings\sessions\`. None uses the journey, settings, installed payload or Windows screensaver selection. Close the window to end.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings traverse-a -ObservationSeconds 240
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings traverse-b -ObservationSeconds 240
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings traverse-c -ObservationSeconds 240
```

- The traversal is stretched to the observation time (240–3600 s) and loops. A longer time slows the approach and retreat. The constant-speed glide through the layer keeps its length, about 80 s in every treatment (A 81 s, B 83 s, C 79 s).
- `traverse-*` launch build `host-s2`. The S1 modes (`control`, `candidate`, `transition`) still launch the accepted S1 build `host`, unchanged.
- Add `-ValidateOnly` to print the executable, arguments, environment and timing without launching.

To rebuild after a source change, delete or rename `artifacts\v18-saturn-rings\host-s2` first, then:

```powershell
node DeveloperTools/v18-saturn-rings/build.mjs host-s2 saturn-traverse
```

## 5. Results against the brief

| Requirement | Result |
|---|---|
| Approach, resolve, descend, travel among particles, emerge, recover distant rings | Done as one continuous path (clips) |
| Discrete icy matter with depth, opacity and parallax | Opaque ray-cast particles and lit 3D fragments with true depth. Haze between them is the unresolved share only |
| Real sizes, enlargement, thickening and acceleration disclosed | On the card, and in SCIENCE.md |
| Stable identity, deterministic phase, no reseeding | Measured: identical frames after a different history and a rebuild, except 1 LSB on at most 53 of 921,600 pixels (headless noise; the S1 build shows the same) |
| No abrupt representation changes | Measured: per-frame change follows a smooth envelope through every hand-over (VALIDATION.md §2) |
| No duplicated optical depth | Resolved vs unresolved (linear): radiance within ~8% at tested views; transmission mostly within 10%; **A** down 0.3 km transmission ratio **0.896** (10.4%). Worst cases at 0.3 km straight down (§2) |
| Camera clearance | Sampled minima over glide (0.25 s): A 1.70 m, B 3.56 m, C 7.24 m vs targets 1.5, 3, 6 m. **Sampled only**; see SAT-06 |
| Panorama seams ≤2.5 px | 0 px measured at five poses |
| 30 FPS | 1080p: GPU ≤7.0 ms (C ≤6.1 ms within). 5760×1080: GPU timers only (C ≤16.4 ms within); **not** live pacing at 5760. Live **1080p** pacing: p99 11.2 ms, no frame over 50 ms |
| S1 and Batches 1–3 | S1 output unchanged within headless noise. Planner resolution of Batches 1–3 unchanged. Production build excludes S1 and S2 |
| 120k swarms | Not evaluated. S2 keeps the 60,000-swarm baseline |

## 6. Open issues and deferred register

Tracked as **SAT-01–SAT-07** in [CLOSEOUT-01](CLOSEOUT-01.md) (owner-observed or measurement limits). Summary:

1. **Corridor cell outer edge, face-on.**
   - Seen straight down from 900 km, the S1 swarms in the corridor cells are 10–27% brighter than the sheet's surrogate beyond the cells. The corridor's outer edge (y ≈ ±1,200 km) is then visible as a brightness and texture boundary.
   - The S1 swarm calibration was fitted at oblique views. Seen obliquely the step is ≤5%. Along the fixture path it adds at most +3.9% to the whole frame (VALIDATION.md §3).
   - The path never looks straight down at that edge. A production camera that did would show it.
   - Fixing it means a view-dependent L1 calibration. That is S1-level work, and I did not undertake it in S2.
2. **Close-range radiance straight down.** At 0.3 km above the layer looking straight down, the resolved view is 6–8% darker than the haze it replaces in B and C, and 4% brighter in A. It lies in the smallest drawn bin's fade zone. It is not visible as a step in motion, but it is a measured deviation.
3. **Close-range backlighting.** Backlit particles read as dark bodies with bright sunlit crescents, and the forward-scattering glow of the fine material is faint. This follows the modeled physics. It is not compared with any observation, because none exists at this scale.
4. **Native host.** Pacing, GPU cost, memory and seams are headless measurements. The Planner windowed host was checked only for its query and recipe path, not run.
5. **Full annulus, production choreography and integration** are out of scope, as directed.

## 7. Acceptance (CLOSEOUT-01)

**Owner:** Treatment **C** selected (A and B retained for comparison).  
**Aster:** Technical acceptance for isolated continuation; deferred items SAT-01–07 in [CLOSEOUT-01](CLOSEOUT-01.md).  
**Not granted:** production integration, native-host certification, consolidation removing A/B.
