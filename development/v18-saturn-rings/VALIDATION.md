# Saturn rings S1: validation and regression

Environment: headless Microsoft Edge (`--headless=new`), WebGL2 through ANGLE Direct3D 11, NVIDIA GeForce RTX 4080 SUPER,
on the owner's ordinary desktop. The candidate build is `artifacts/v18-saturn-rings/host` (built by
`DeveloperTools/v18-saturn-rings/build.mjs`), served from loopback into a disposable profile. All results come from that
renderer. None of them is native fullscreen or three-monitor certification. Raw data:
`artifacts/v18-saturn-rings/reports/measure-host.json`. Script: `DeveloperTools/v18-saturn-rings/measure.mjs`.

## Gates

| Gate | Requirement | Result | |
|---|---|---|---|
| Determinism | Same time gives the same image; otherwise report LSB error (tolerance 1 LSB) | Five poses (default@30, division@12, graze@30, transition@30, transition@44) are **hash-identical** across two sessions, and again after a different history (ten other transition times visited first). An earlier build showed one hash difference with max error 0 LSB. | **Pass** |
| Continuity: luminance | No flash, dimming trough or duplicated optical depth | L0+L1 / L0-only luminance, sampled every 0.5 s through approach and retreat (t 4-86 s): **max deviation 0.59%, mean 0.18%**. The ratio stays within 0.995-1.006, symmetric between approach and retreat, with no trough. (Before the texture fix: 2.0% max, a steady 0.980 at full weight.) | **Pass** |
| Continuity: background transmission | Same coverage | Grey minus black background, L0+L1 against L0: at full weight **0.0038-0.0040 against 0.0037**; worst point 0.0045 against 0.0039 (t 35 s, during the handover). The first calibration let through 3× as much. | **Pass** |
| Continuity: popping and reseeding | None | By construction (identity hashed from lane and particle index; zero weight at window entry and exit) and in the clips: no swarm appears or disappears at full weight. The largest frame-to-frame luminance step is 0.031, the same as L0 alone. | **Pass** |
| Sector perimeter | Not visible | **Failed in the first final run:** at the graze pose the sector showed as an oval patch of coarser clumps, with the radial bands washed out (`captures/budget-*-s1a`, `review/*-s1a.jpg`). Fixed with a wake-shaped surrogate texture and the swarm tone spread reduced to ±0.2 (IMPLEMENTATION.md). After the fix the patch is not visible at the graze or closest poses in the final stills and clips. Owner judgement is still needed. | Pass after fix, pending owner |
| Panorama seam | 2.5 px or less; brightness and density continuous | Three 1280×720 slices with the host view-offset contract against one 3840×720 view: **0 px shift** at both seams for wide, graze and transition. Mean difference 0.00 / 0.00 / 0.01 LSB. Luminance steps across the seams for graze and transition are at most 0.005. The wide view's 0.21 luminance step across one seam is the ring's own edge: the stitched pixels equal the single view. | **Pass** |
| Lifecycle | No leak; clean release | 24 rebuild cycles: geometries 5, textures 18 and programs 18, all constant. JS heap 3.83 to 4.17 MB (about 14 KB per cycle, flattening). After dropping the candidate: geometries 3, textures 17. The four shared tables stay alive because the globe's patched material refers to them; this is intended. | **Pass** (slight heap growth noted) |
| Pacing | 30 FPS; at most 2 frames over 50 ms in 120 s | See PERFORMANCE.md | |
| Production Saturn unchanged | | No existing Universe file modified (`git status`: three untracked new paths only). Control mode renders the production `BodyView`. | **Pass** |
| Chariklo unchanged | | `render/smallbody/` untouched; no shared code. | **Pass** |
| Batch 1-3 focused checks | | `-ValidateOnly` gives the expected recipes: wd1856 → `l-v18-wd1856@1`, trappist1, kepler16, hyperion, didymos, chariklo → `chariklo@1`, atlas3i (with and without `-Treatment grains`) → `atlas3i@1`. | **Pass** |
| Production build excludes the candidate | | `tsc --noEmit` clean. `vite build` of the ordinary entry into a scratch folder; grep for `satRingShadow`, `saturn-rings`, `SaturnRings`, `satLogT`, `L1_CALIBRATION` finds **no hits**. No production module imports `render/saturn`. | **Pass** |

### Notes

- **Calibration** (`L1_CALIBRATION`: content 2.0, light 1.2 with weight) was measured at 60,000 swarms on the lit face.
  The graze calibration measured 0.1-0.4%. The unlit face (backlit) was not calibrated separately: `backlit` and
  `shadow` are distant views where `scaleWeight` is zero, so L1 never carries material there.
- **The frame-step ratio p95 is large** (64×) because L0 alone is static while the camera holds, and the swarms keep
  moving (40× shear). Its maximum equals L0's, so this is motion, not flicker. The clips show it.
- **Determinism** depends on the GPU and driver. Identity was shown on one machine and back end (ANGLE D3D11).

## Planner path

`hostpath.mjs` loads the exact page the host would load: the build's `dist/index.html`, the recipe key and the served
timing configuration. Control, candidate and transition all load without errors. They select the review, review and
transition tours, and adopt the Planner's observation override (tested with 240 and 600 s).

`Launch-DestinationJump.ps1 -SaturnRings <mode> -ValidateOnly` resolves all three modes to:
- executable `artifacts\v18-saturn-rings\host\TheReachScreensaver.exe`
- arguments `--reach-dev-astronomy /w 1 outbound`
- `REACH_DEV_RECIPE_REVIEW=saturn-rings-<mode>@1`
- timing profile `default` with arrival
- `destinationOverrides.saturn.observationSeconds = [240, 240]`

It refuses any other Planner parameter with `-SaturnRings` (for example `-Inbound`), and observation times below 240 s.
`-ValidateOnly` creates no files.

The windowed host was **not** launched. The brief does not allow an automatic interactive session, and native
fullscreen needs separate owner authorization.

## Not established

- Owner visual acceptance (required; automated checks do not establish it).
- Native windowed and fullscreen presentation in the host's WebView2 (the same Chromium engine, but not observed).
- Three physical monitors: the seam test uses virtual views on one GPU.
- Other GPUs and drivers, the software renderer, and memory pressure under the owner's ordinary workload (see PERFORMANCE.md).
