# REACH-V18 - Stage 01 - Regional galaxy population

2026-12-13 | Single view | Synthetic fixture | Owner/Aster review pending

**Recommendation: proceed to Stage 02 after visual review.** The experiment demonstrates reversible descent from one forked structure into one inclined spiral. Member identity, cell accounting, reversal and pose restoration passed the focused checks. The simple grid is adequate for this demonstration. It does not establish a performance advantage over one unpartitioned batch. Do not add an octree or change production on this evidence.

## Review material

- [Complete approach and reversal](evidence/candidate.mp4) - 1152 x 648, 721 frames, 30 fps, 24.03 s. Turnaround at 12 s.
- [Matched motion, control left and candidate right](evidence/control-left-candidate-right.mp4) - two independently captured views of the same path, joined after rendering. No simultaneous multi-view test.
- [Matched stills](evidence/comparison.png) and [inward/outward pairs](evidence/reversal.png). [Decoded motion samples](evidence/review.png) include frames immediately around the largest brightness change.
- Full resolution [overview](evidence/final-motion/candidate0.png), [filament](evidence/final-motion/candidate1.png), [points](evidence/final-motion/candidate2.png), [population](evidence/final-motion/candidate3.png), [approach](evidence/final-motion/candidate4.png), [handoff](evidence/final-motion/candidate5.png) and [detail](evidence/final-motion/candidate6.png). Corresponding control files use the same suffixes.

Look particularly at the central knot in the first four seconds, the selected spiral at 7-9 s and the reverse transition at 15-17 s. The MP4s are deterministic frame exports from WebGL with JPEG intermediates and H.264 encoding. Wall-clock stalls are assessed separately. No astronomical identification or photometric claim is intended.

## Baseline and isolation

Screensaver HEAD `2f4fe7ce5adcc7a473ecec03f5099a36ef214b9a`. Universe HEAD `2ce7d86678619ae245ac5cf554a254aa6d0232ab`. Installed release metadata identifies V17.1 Local RC2. Windows selection resolved to the existing per-user TheReachScreensaver.scr. No installed execution or payload write. AUDIT-01 SHA-256 remained `2D8E9575BFB97EFCEF21E2D7211BF3A305CC26B50CFA9BF3E367C2A0C1E52C01`. The existing Planner folder retained nine captures totaling 228,359 bytes. Its contents were not used.

The only new review tree is `development/v18-stage01/`. The host has no tracked edits. The audit, Planner folder and Stage 01 tree remain untracked. Universe is clean. Private process inventories and exploratory outputs are under ignored `development/runs/v18-stage01-20261213-private/`. Disposable Edge profiles, intermediate frames and the temporary encoder are outside the repositories under Windows TEMP with reach-v18 prefixes. No profile or journey from the installed application was opened. No deployment, broad suite, fullscreen, commit or remote operation.

## Implementation and files

- `run.mjs` serves an explicit loopback-only module list, starts headless Edge with a unique temporary profile and drives one page via a debugging pipe. Node 24 transforms the sibling TypeScript modules in memory. It extracts Rng, binds the four required shader strings and supplies the unused procedural highlight tint. No Universe application bootstrap, route or WebView2 host.
- `fixture.js` contains population, grid, pose, batch, draw, probes, bench and dispose. It uses the sibling Three.js installation, Universe `src/gen/SystemGenerator.ts` Rng, `src/galaxy/GalaxyModel.ts`, `src/render/GalaxySprites.ts`, `GalaxyCloud.ts`, galaxy.vert/frag, galaxycloud.vert and points.frag. All experimental shader substitutions and exposure changes are confined to fixture materials.
- `baseline.ps1` records local system counters and application inventory. `encode.ps1` joins or encodes captures with FFmpeg. `verify.py` checks traces, reads PNGs, decodes both MP4s and builds the paired sheets. `REPORT.md` is this report.
- [Benchmark records](evidence/final-bench/), [capture records and PNGs](evidence/final-motion/), [verification summary](evidence/verification.json) and linked media make up the evidence. The folder includes about 61 MB of review files.

### Population and representation

Seed 1801 generates a fixed region in parsecs. ID 0 is a two-arm spiral of radius 18 kpc, pitch 17 degrees, sky-plane major axis 0.43 radians and inclination about 57.3 degrees. There are 5,600 members along three curved arms of the fork, 3,500 in concentrations and 899 in the sparse field. A deliberately clear approach corridor reduces foreground obstruction. This is a composed synthetic scene.

The reference submits the entire array without a grid. The candidate rotates a 210 kpc uniform grid relative to the view to avoid a square imprint at the junction. The 4,717 occupied cells contain up to 115 members. Each stores IDs, summed light, light-weighted centroid and colour, and an RMS spread. Each member belongs to one half-open cell. Aggregates replace unresolved members with a Gaussian footprint, retaining the detailed records. They encode no resolved internal morphologies.

The distance path runs from 18 Mpc to 54 kpc, with sinusoidal transverse offsets and a fixed 45 degree vertical field. The render camera stays at zero. The member shader subtracts the regional eye in floats and the cloud uses a relative centre and model basis. Regional precision suffices here. This does not test absolute cosmological coordinates. At path fraction 0.25 two diagnostic depths of +/-1 Mpc yield lateral shifts of -81.03 and -49.94 pixels, a 31.09 pixel differential.

1. Coarse and member batches use complementary smooth weights over path fractions 0.02-0.23. Both remain resident. Global blending is sufficient for this single known approach. No per-cell streaming or selection by residency.
2. Individual points resolve through the analytic sprite shader between 1.5 and 5 projected radius pixels. The fixture adapts footprint scale, exposure, colour and projected radius. Both variants share these changes. The control isolates aggregation only.
3. ID 0 alone hands off from sprite to 150,000 GalaxyCloud samples over 36-88 projected radius pixels. Its cloud and sprite use the same seed, basis, arm count and pitch. Detailed weights complement the sprite. The cloud draws first to reduce half-float accumulation loss. A 96-pixel overscan margin protects peripheral point centres. An RGBA16F pass combines light before the common display curve.
4. Early inspection exposed a ring at the sampler's 1.3-radius cap, about 40% excess cloud light in an isolated probe and excessive coarse-field display gain. A radial taper, cloud gain 0.424 and a near-linear low-light display response address those findings here. The calibration is specific to this subject. No production shader or sampler changed.

## Validation results

[Candidate light and geometry probes](evidence/final-motion/candidate-light.json) and [frame trace](evidence/final-motion/candidate-frames.json) contain the underlying data. The reference has equivalent files.

- All 10,000 IDs unique. Cell checks validated each ID once, centroid ownership and exact/adjacent signed grid planes. Total scalar weight 5431.417431416975 versus 5431.417431416992 after grouping. The deterministic fingerprint over IDs, positions, bases, type, radius, arms, pitch and weight was 1237305066 in both variants, all timing passes and fresh-page restores. The fingerprint is a regression check, not a cryptographic guarantee.
- The sampled camera occupied 105 distinct cells. No member footprint crossing the visible rectangle had its centre beyond the overscan margin in 361 forward samples. Static ownership never changes when the camera changes cells. This does not exercise tile eviction.
- Projected target radius grew monotonically from 0.782 to 260.735 pixels, maximum step 2.254 pixels rounded up. Centre remained within x 514.2-637.8 and y 324-350.6. The target stayed framed. At seven equal-pose probes from 36 to 88 pixels the cloud and sprite light-weighted principal axes differed by at most 0.79 degrees and RMS radii by 1.38%. A projected inclined 3D cloud has a small light-centroid offset from the model centre.
- Across six early poses the maximum pre-output green-channel sum difference against forced members was 0.060%. Across the seven handoff probes the isolated blend differed from its same-pose sprite by at most 0.57%. These are linear green-channel proxies, not total spectral flux. After display mapping the background-subtracted green sum differed from the control by up to **7.69%** in the coarse region. Spatial smoothing and output nonlinearity matter. The coarse view looks softer and its junction brighter.
- Maximum adjacent change in that displayed sum was 2.46% for both variants, between frames 151 and 152 on approach, after the regional blend. Every candidate frame retained at least 4,577 pixels above green 80. Maximum mean absolute adjacent green difference was 5.425 levels on an 8-bit scale. Sampled visuals and traces showed no obvious flash, opening hole or abrupt target loss. Integrated checks cannot exclude all local shimmer or prove perceptual continuity. The selected galaxy becomes individually recognizable late in the approach. The final cloud is visibly granular.
- All 360 symmetric pairs per variant matched full-frame RGB fingerprints before encoding. Six lossless pairs per variant matched exactly. All 491 frames with full individual weighting matched the control fingerprints. Fresh page, scene and population reconstruction at fractions 0.12, 0.51 and 0.74 matched decoded PNGs exactly for both variants. This tests deterministic pose reconstruction, not a browser process restart or saved journeys.
- Both videos decoded through all 721 frames. Maximum sampled mean absolute differences against source PNGs were 1.73 and 2.80 code levels respectively, including scaling for comparison. The visual assessment used sampled frames and numerical analysis of the complete sequences. Owner motion review is pending.

| Frame | Member centres in view | Point-sized | Resolved-size | Candidate points submitted | Draws including output |
|---:|---:|---:|---:|---:|---:|
| 0 | 9951 | 9951 | 0 | 4717 | 2 |
| 60 | 8533 | 8533 | 0 | 14717 | 3 |
| 120 | 4168 | 3604 | 0 | 10000 | 2 |
| 180 | 1731 | 238 | 284 | 10000 | 2 |
| 240 | 871 | 22 | 488 | 160000 | 3 |
| 360 | 644 | 14 | 472 | 160000 | 3 |

Centres and size classes describe underlying members even while aggregated. Intermediate-size members fall between the two classes. The cloud adds samples, not galaxy identities. The suppressed selected sprite still occupies a vertex slot. Control submits 10,000 points and two draws before cloud activation. The candidate reduces distant submissions by 52.83% but raises them during overlap.

## Performance and disposal

Windows headless Edge, NVIDIA GeForce RTX 4080 SUPER through ANGLE D3D11, 1024 point-size limit, parallel compile and disjoint timer extensions available. Ordinary desktop untouched. The final pre-benchmark snapshot recorded 267 processes, 64 GiB installed, 42,942 MiB available, 22.12 GiB committed against 70.38 GiB limit, compression process working set 17.39 MiB, CPU 1.14% and zero page input/output and read rates in that sample. GPU engine and per-adapter memory counters are in the private baseline. This single snapshot cannot establish background drift or pressure over time.

Four sequential fresh-page passes, 361 animation callbacks each, same path sampled every second export frame. Timings in ms. No screenshots during the timing loops. Program preparation uses compileAsync. First batch and cloud include forced pixel readback to wait for completion. The first pass may pay shared driver startup costs.

| Run | Population | Grid | Sprite setup | Cloud setup | Compile | First batch | First cloud |
|---|---:|---:|---:|---:|---:|---:|---:|
| Control 0 | 8.6 | 0 | 5.1 | 27.2 | 73.9 | 8.0 | 7.4 |
| Candidate 1 | 5.9 | 8.7 | 6.6 | 24.3 | 58.8 | 6.6 | 7.2 |
| Candidate 2 | 6.6 | 9.8 | 7.4 | 30.3 | 24.1 | 6.9 | 7.4 |
| Control 3 | 5.7 | 0 | 7.0 | 27.0 | 23.7 | 3.8 | 6.1 |

| Run | Callback p50/p95/p99/max | CPU submit p50/p95/max | GPU query p50/p95/p99/max |
|---|---|---|---|
| Control 0 | 5.6/5.6/5.7/5.8 | 0.1/0.2/0.3 | 0.025/5.19/10.08/22.22 |
| Candidate 1 | 5.6/5.6/5.7/5.7 | 0.1/0.2/0.4 | 0.196/5.15/7.68/10.94 |
| Candidate 2 | 5.6/5.6/5.7/11.9 | 0.1/0.1/0.3 | 0.610/7.40/11.14/18.04 |
| Control 3 | 5.6/5.6/5.7/6.1 | 0.1/0.2/0.3 | 0.074/3.68/7.97/9.11 |

GPU queries returned without a reported disjoint. The very low medians and long tails warrant caution. Callback cadence does not measure physical presentation or completion. Two runs per variant do not establish a speedup or regression. The candidate's worst callback was 11.9 ms and longest GPU result 18.04 ms.

**Allocation evidence.** Measured typed attribute lengths were 720,000 bytes for members, 396,228 extra for aggregates and 4,200,000 for the cloud. Estimated GPU vertex payloads are 4,920,000 control and 5,316,228 candidate bytes. Both also use an estimated 9,031,680 bytes for one 1344 x 840 RGBA16F colour target. Excludes canvas buffers, driver residency, programs, model arrays, JS objects, temporary arrays and capture overhead. The grid adds memory. Candidate browser heap estimates after first use were 63.66 and 78.42 decimal MB, including other page allocations. No attribution to physical VRAM or exact JS object residency is possible here.

Three.js counters after warmup showed four geometries, four programs and one texture for the candidate, versus three, three and one for control. All returned to zero after disposal on all four passes. Heap estimates did not consistently fall. No forced GC, leak certification or WebView2 process-tree acceptance. The first exploratory runner stalled during shutdown after screenshots. Its verified disposable process pair alone was closed. The corrected runner exited normally on final runs.

## Reproduction and gate

From this folder, use PowerShell with Node 24, the existing sibling Universe dependencies and Edge. Run `./baseline.ps1 -Label fresh` then `node run.mjs bench` and `node run.mjs motion` serially for a fresh local comparison. New runs default to timestamped output folders. The runner prints the temporary JPEG directory. `encode.ps1 -Frames <directory> -Encoder <ffmpeg.exe>` writes the two fixed evidence filenames and refuses overwrite. Use a separate copy for new media. The recorded run used imageio-ffmpeg 0.8.2 in the disposable frame folder. `python verify.py` uses NumPy and OpenCV to validate the saved final-bench and final-motion evidence and regenerate summary and paired sheets.

Review the remaining coarse brightness difference, granularity and ability to follow ID 0. If accepted, the next question is whether the same promotion and light budget remain coherent across slices and late preparation. Those tests, scaling, new destinations and production work remain outside this authorization. Stop for owner/Aster review.
