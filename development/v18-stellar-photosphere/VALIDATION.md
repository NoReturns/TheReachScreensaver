# REACH-V18-STELLAR-PHOTOSPHERE-S1 validation

All measurements: `node DeveloperTools/v18-stellar-photosphere/measure.mjs --build host`, headless Edge (new profile per session,
deleted after), ANGLE D3D11 on an RTX 4080 SUPER, real renderer of the canonical build. Results: `artifacts\v18-stellar-photosphere\reports\measure-host.json`;
checksums of the build and evidence: `reports\host-manifest.json`. Pixel statistics use lossless PNG and linear luminance.

| Gate | Method | Criterion | Result |
|---|---|---|---|
| Determinism | Six poses rendered in two separate sessions; then the second session seeks other times (3, 400, 11, 2,900, 0.5, 66 s) and returns | SHA-256 identical | **Pass**: all identical, 0 LSB |
| Stable appearance at identical times | Same as above, including t = 1,800 s (bounded clocks) | Identical | **Pass** |
| Temporal coherence | 24 consecutive 30 fps frames per pose; ratio of mean temporal 2nd difference to 1st difference | Below white-noise level (√3 ≈ 1.73); smooth motion < 1 | **Pass**: observe 0.55, inspect 1.09, limb 1.03. Control 1.83–1.89 because its change is quantisation noise (step 10× smaller) |
| Extended observation | 265 frames at 0.5 s through 132 s (12 hand-overs); sine fit at the 11 s hand-over period | No visible pulsing or drift | **Pass**: mean CV 0.41%, contrast CV 1.0%, hand-over amplitude 0.06% / 0.36% |
| Spherical seam | Luminance step across the mesh's longitude seam and pole against the image's step distribution | Within P99 of the image | **Pass**: seam 0.0407 vs P99 0.0454; pole 0.0329 vs 0.0437 |
| Panorama continuity | Saturn S1 criteria: three 640×720 host-contract slices stitched vs one 1920×720 view; gradient cross-correlation shift at each seam | 0 px shift; difference at quantisation level | **Pass**: shift 0 px everywhere; mean ≤ 0.06 LSB, P99 ≤ 1 LSB. (Observation pose seam-1 relative jump 0.32 is the dark corona/background itself, identical in the single view: P99 0 LSB) |
| Approach (LOD) | Central luminance and contrast at 0.2 s steps from 60 R to 7.2 R | Largest step not an outlier against control | **Pass**: 7.1× median (control 16.4×) |
| Cold preparation | Fresh profile; `Engine.prepareScenePrograms` + first frame, twice per mode | Bounded; reported | +~350 ms (357 → 700 ms); 12 → 14 programs |
| GPU cost | `EXT_disjoint_timer_query_webgl2`, median of 40 full frames, 1080p and 4K, 4 poses | Fits 30 FPS with margin | +0.1–0.4 ms (1080p), +0.4–1.5 ms (4K) |
| Pacing | 60 s free-running at 1080p per mode | 0 frames over 50 ms | **Pass**: 0 / 10,800 both |
| Allocation and cleanup | 24 `rebuild()` cycles; `drop()` | Counts constant; drop equals control | **Pass**: 14/4/13 constant; drop 12 programs = control, image identical (0 LSB) |
| Regression to accepted stellar rendering | `git status`/`git diff` of Universe; control pixels after drop | No tracked source changed; control unchanged | **Pass** (only untracked new files; owner's pre-existing `AGENTS.md` edit untouched) |
| Production-build exclusion | Ordinary `vite build` to a scratch folder; search for candidate identifiers | None | **Pass** |
| Planner host path | `hostpath.mjs`: exact host query + Planner timing profile | Mode, tour, observation adopted | **Pass** for control, candidate, inspect |

Not established: native WebView2 host behaviour, three-monitor presentation at 14,054,400 pixels, ordinary-workload memory pressure,
and owner visual acceptance. No fullscreen session was launched.

Development note: an early fixture used `renderer.compileAsync(scene, camera)`, which compiles screen-target program variants; the
composer renders into a target, so the first frame recompiled (18 → 16 programs). The fixture now uses `Engine.prepareScenePrograms`,
as production does, and counts are constant from the first frame.
