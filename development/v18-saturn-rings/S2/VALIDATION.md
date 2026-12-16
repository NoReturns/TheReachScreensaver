# REACH-V18-SATURN-RINGS-S2: validation

Every measurement below:
- uses candidate build `artifacts/v18-saturn-rings/host-s2`, unless a section names another;
- runs in headless Edge (ANGLE D3D11, RTX 4080 SUPER) on the owner's ordinary desktop;
- comes from `DeveloperTools/v18-saturn-rings/measure-s2.mjs`, unless stated;
- is stored in `artifacts/v18-saturn-rings/reports/measure-s2-host-s2.json`.

These are headless results, not native-host certification.

## 1. Determinism and reconstruction

Six poses (A t = 125, B t = 40/75/125/150, C t = 110) were taken in two sessions, with and without the starfield. The second session first visited t = 200, 10, 133.3 and 90, then rebuilt the corridor, then took the same poses.

- Identical: 6 of 12 pose captures.
- The rest differ by **1 LSB at most, on at most 53 of 921,600 pixels** (A t = 125: 13 px; B t = 75: 2 px; B t = 150: 53 px).
- The accepted S1 build compared with itself shows the same kind of 1-LSB noise, on different poses in each run (§7).

Particle identity is a hash of the sheared cell, layer, bin and slot. Positions and phases are functions of time only. Nothing is reseeded.

## 2. L0–L3 continuity

**Resolved against unresolved** (`linear=1`: no tone mapping or bloom, so values compose linearly). The resolved page draws particles and fragments. The unresolved page draws the same optical depth as haze only. Camera heights scale with the treatment: A ×0.3, B ×1, C ×3.2, at t = 60.

Each cell gives radiance ratio / transmission ratio.

| View (B heights) | A | B | C |
|---|---|---|---|
| down 0.3 km | 1.042 / 0.896 | 0.941 / 1.015 | 0.920 / 0.990 |
| down 1 km | 0.980 / 0.995 | 1.001 / 0.978 | 0.994 / 0.980 |
| down 3 km | 1.003 / 0.981 | 0.997 / 0.992 | 1.000 / 1.000 |
| oblique inward 0.3 km | 0.990 / 1.011 | 0.993 / 0.978 | 0.987 / 0.973 |
| oblique outward 0.3 km | 0.987 / 0.973 | 1.019 / 0.948 | 1.015 / 0.968 |
| shallow 0.15 km | 1.002 / 1.022 | 1.019 / 0.932 | 1.004 / 0.935 |

- At tested views, radiance ratios stay within about **8%** of unity; transmission ratios are **mostly** within **10%**, except Treatment **A** straight down 0.3 km: transmission ratio **0.896** (**10.4%** below unity). B and C at the same scaled view are closer (see table).
- The largest deviations are at 0.3 km straight down (open issue 2 in the README) and at shallow views, where the haze's transmission is lowest.
- Optical depth is not duplicated in normal views; the A down 0.3 km case is the documented worst transmission reconciliation point.

**Thin sheet against slab** (the L0 hand-over), unresolved, along the descent. The slab/thin ratio was 0.992–1.005 for all three treatments at t = 30, 45, 55, 62 and 68, which are 93 km to 34 m above the layer in A, and 193 km to 363 m in C.

**Frame-to-frame change along the whole path.** Every 5 s, four consecutive 24 fps frames at 640×360. The figure is the mean absolute luminance change per frame, in % of full scale:
- approach: 0.09–0.26;
- descent to the layer: under 0.3 until t = 45, then rising smoothly to about 2 as parallax grows;
- within: 0.5–2.3;
- emergence: peaks of 2.3 (A, B) and 1.5 (C) as the camera leaves the layer;
- retreat: 0.15–0.6.

The envelope is smooth. No isolated spike marks a representation hand-over. Peaks: A 2.35 at t = 190, B 2.31 at t = 180, C 1.50 at t = 70. All are where the camera is fastest relative to nearby particles.

## 3. L0–L1 reconciliation and cell boundaries

**Along the path** (B; whole-frame luminance with the corridor swarms divided by without them, linear output). Each entry is t, then altitude, then ratio:

- 8 s, 5,354 km: 1.0000
- 12 s, 2,770 km: 1.0000
- 16 s, 1,433 km: 1.0000
- 20 s, 738 km: 1.0008
- 24 s, 373 km: 1.0139
- 28 s, 183 km: 1.0280
- 32 s, 86 km: 1.0386

**Cell boundaries.** Swarms on divided by swarms off, in 32 column bands across the view:

| View | Range | Largest step between adjacent bands |
|---|---|---|
| shared x boundary, 900 km straight down | 1.00–1.24 | 0.099 |
| shared y boundary, 900 km straight down | 1.11–1.28 | 0.073 |
| shared x boundary, 1,500 km oblique | 1.00–1.05 | 0.024 |
| outer edge, 900 km straight down | 1.00–1.04 | 0.015 |

- The shared internal boundaries (x = 0, y = 0) do not appear in the profiles: the partition of unity holds.
- The range reflects the swarms' own texture and an overall brightness excess. Seen straight down, the S1-calibrated swarms are 10–27% brighter than the sheet's surrogate. Where the cells end (y ≈ −1,200 km) this shows as a visible brightness and texture edge.
- This is open issue 1 in the README. It is not on the fixture path, whose sightlines are oblique. In the path's own descent frames, the swarms hand over softly into the distance.

## 4. Panorama seams

Three 1280×720 slices with the host's panorama contract were compared with one 3840×720 view of the same pose.

| Pose | Seam offset (px) | Mean difference (LSB) | Luminance jump across the seams, against the single view's at the same columns |
|---|---|---|---|
| B t = 40 | 0, 0 | 0.00 | 0.0024 / 0.0013, against 0.0024 / 0.0010 |
| B t = 75 | 0, 0 | 0.01 | 0.0248 / 0.0626, against 0.0249 / 0.0634 |
| B t = 125 | 0, 0 | 0.00 | 0.1367 / 0.0423, against 0.1365 / 0.0421 |
| C t = 110 | 0, 0 | 0.02 | 0.0323 / 0.0304, against 0.0322 / 0.0189 |
| A t = 150 | 0, 0 | 0.00 | 0.0041 / 0.1672, against 0.0041 / 0.1660 |

- The ≤2.5 px gate is met.
- Brightness and density across the seams equal the scene's own at those columns. Large values are particles that happen to straddle a seam column, and they are present in the single view too.
- Particle visibility does not depend on window size: draw distances are set for a fixed 1080-pixel, 50° reference view.

## 5. Camera clearance

The smallest distance from the camera to any particle's bounding surface was taken every 0.25 s from 20 s before the glide to 20 s after it: 476–491 samples per treatment. The glide lasts 81, 83 and 79 s.

| Treatment | Target | Minimum | At | Samples below target |
|---|---|---|---|---|
| A | 1.5 m | 1.70 m | t = 150.9 | 0 |
| B | 3 m | 3.56 m | t = 150.5 | 0 |
| C | 6 m | 7.24 m | t = 132.1 | 0 |

At sampled times, no measurement fell below the clearance target. The clearance tube is disclosed in SCIENCE.md as an illustrative deviation.

**Limits (not proven here):** samples every **0.25 s** only — not continuous clearance between samples. The probe evaluates **L2** instances with a **bounding sphere** (`particleAt`); **displaced L3 mesh vertices** can extend beyond that bound. See SAT-06 in [CLOSEOUT-01](CLOSEOUT-01.md).

## 6. Lifecycle

The corridor was rebuilt 24 times at a held pose, with the clock moved between rebuilds and garbage collected every sixth.

| After | Geometries | Textures | Programs | JS heap |
|---|---|---|---|---|
| start | 8 | 19 | 27 | 10.6 MB (includes first-load garbage) |
| 6 rebuilds | 8 | 19 | 21 | 4.69 MB |
| 12 rebuilds | 8 | 19 | 21 | 4.79 MB |
| 18 rebuilds | 8 | 19 | 21 | 4.85 MB |
| 24 rebuilds | 8 | 19 | 21 | 4.92 MB |

- Geometry, texture and program counts are flat.
- The heap grows about 12 kB per rebuild. That is small but nonzero. It is not identified as a leak: a few interned strings or cached closures would account for it. It is noted for review.

## 7. Regression

- **S1 output.** `node DeveloperTools/v18-saturn-rings/s1regress.mjs` builds the S1 page from the current tree (`host-s1check`) and compares it with the accepted build `host`: control and candidate, 9 poses each (18 captures).
  - Run 1: 16 identical. Two differ by 1 LSB, on 2 px and on 300 px.
  - Run 2: 14 identical. Four differ by 1 LSB, on 11 to 11,350 px.
  - The accepted build against itself: 17 identical. One differs by 1 LSB on 1 px.
  - The differing poses change from run to run and never exceed 1 LSB. They are headless noise, not a change in S1.
  - The source difference is export keywords and one `readonly` field (IMPLEMENTATION.md). The S1 source snapshot and its SHA-256 sums are in `artifacts/v18-saturn-rings/baseline-s1-source/` and verify. (The sums file lists its own hash, which cannot match.)
- **Batches 1–3 and S1 Planner modes.** `-ValidateOnly` resolves unchanged recipes and builds for wd1856, trappist1, kepler16, hyperion, didymos, chariklo, atlas3i, and S1 control, candidate and transition (all on their existing builds).
- **S2 Planner modes.** `traverse-a/b/c` resolve to `host-s2` with recipes `saturn-rings-traverse-<x>@1`. `node DeveloperTools/v18-saturn-rings/hostpath.mjs --build host-s2 --modes traverse-a,traverse-b,traverse-c` loaded each with the windowed host's exact query and timing profile. Each adopted its treatment and the 240 s observation, and ran with no errors.
- **Production exclusion.** An ordinary production `vite build` of Universe, to a scratch folder, contains none of `RingTraversal`, `saturn-traverse`, `hazeMarch`, `particleAt`, `CORRIDOR`, `SaturnRings` or `L1_CALIBRATION`.
- **TypeScript.** `npx tsc --noEmit` in Universe is clean.
- **Chariklo** files and the production Saturn files are untouched. Universe changes are all untracked new files under `src/render/saturn/`, `src/dev/` and the two fixture pages.

## 8. Not done

- 120k swarms: not evaluated. S2 keeps 60,000.
- Native host or fullscreen runs: none (not authorized).
- **5760×1080:** GPU timer medians only. **Live frame pacing at 5760 px width recorded zero frames** (`perf5760x1080.pacing`); timer results must not be read as established pacing at that resolution (PERFORMANCE.md).
