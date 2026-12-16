# REACH-V18-STELLAR-PHOTOSPHERE-S2 validation

All measurements: `node DeveloperTools/v18-stellar-photosphere/measure-s2.mjs --build host-s2` (S1 reference build `host`), headless
Edge, a new profile per session (deleted after), ANGLE D3D11, RTX 4080 SUPER, real renderer of the canonical S2 build. Results:
`artifacts\v18-stellar-photosphere\reports\measure-s2-host-s2.json`. Configurations: Barnard r2, Sun r1 (40 R), Sun r2 (7.2 R),
Epsilon Eridani r1, Sirius A r1. Pixel statistics on lossless PNG in linear luminance.

| Gate | Method | Result |
|---|---|---|
| **S1 regression** | Barnard revision 1 in `host-s2` against the accepted S1 `host`, control and candidate, observe/inspect/limb at 60 s, approach at 20 s | **Pass: all 8 images identical (0 LSB).** The S2 shader additions compile the S1 program for the S1 profile |
| Determinism | Five poses per configuration (observe 0, 37.25 and 1,800 s; inspect 95.5 s; limb 12 s) in two sessions, the second after seeking other times | **Pass: 25/25 identical** |
| Temporal coherence (24 frames at 30 fps) | Flicker ratio (2nd/1st temporal difference; white noise ~1.73) | **Pass.** Observe 0.52-0.63, limb 1.00-1.03, inspect 1.08-1.26 (diagnostic pose). Sirius A: 1.98 with a frame step of 3e-5, i.e. its change per frame is below 8-bit quantisation (intentional near-stillness; the control's own quantisation flicker is 1.88-1.98) |
| Hand-over series (265 samples, 0.5 s, 132 s) | Disc mean and contrast; sine fit at each preset's hand-over period | **Pass**: amplitude at hand-over mean 0.01-0.47%, contrast 0.5-1.3%. Disc-mean CV 0.2-3.5% (slow region morph) |
| **Sustained observation (continuous playback)** | 240 s free-running per configuration at 1920x1080 on the fixture's own clock (not timestamp reconstruction); disc sampled every 5 s | **Pass**: ~13,650 frames each, p50 5.6 ms, p99 5.7 ms, 0 frames over 50 ms (worst single frame 16.7 ms, Epsilon Eridani); program count constant; 0 errors. Disc-mean CV: Barnard 1.6%, Sun 2.7/3.6%, Sirius 0.25%, Epsilon Eridani 6.4% (its 240 s region morph; first/second half 0.447/0.402); no monotonic drift beyond the morph period |
| **Corona seam (STAR-02)** | Vertical luminance step across the branch-cut row (centre row, left of the disc) relative to the row median; mirror segment on the right as reference | **Pass**: production 10.3-11.9x (Sun r1 at 40 R: 2.7x); candidate 0.17-0.90x (no seam) |
| Sphere seam and pole | Step across the mesh's longitude seam and pole against the image's P99 step | **Pass** for all: e.g. Sun 0.062 vs P99 0.092, Barnard 0.040 vs 0.045; Sirius 0.0006 vs 0.0059 |
| Panorama | Three 640x720 host-contract slices against one 1920x720 view, observe and limb | **Pass**: shift 0 px at every seam; mean <= 0.001 LSB, P99 0, except Epsilon Eridani limb mean 0.34 LSB, P99 4 LSB with 0 px shift (control at the same pose: 0.0006 / 0; a bloom-level difference of the bright candidate limb near a slice edge, below visibility; recorded) |
| Approach and departure | 0.2 s steps through approach (45 s) and departure (30 s); largest step against median step | **Pass**: candidate mean-step ratios 7.7-15.3 against control's 7.4-20.0, contrast ratios 7.7-18.0 against 10.0-18.8 (comparable; no pop); disc 19 -> 160 px (Sun r1 3.9 -> 29 px) |
| Outbound / inbound | Observation from the outbound and inbound sides | **Pass**: different hemisphere, same presentation statistics (mean within 1-8%), repeatable, 0 errors |
| **Shader preparation (STAR-04)** | Fresh profile; production programs, then candidate compiled during cruise via `prepareEncounterProgram(probe())`, then attach and reveal | **Pass**: production 340-360 ms / 12 programs; candidate preparation 470-625 ms off-screen; **reveal frame 2.0-2.7 ms and 0 programs added**; programs unchanged at observation and limb (15; Sirius 14, no fringe) |
| GPU frame time | `EXT_disjoint_timer_query_webgl2`, median of 40 full frames | 1080p: candidate 0.14-1.83 ms (control 0.42-2.68). 4K: candidate 0.94-3.96 ms; largest increase over control **+1.53 ms** (Epsilon Eridani close inspection, diagnostic). Observation pose at 4K: 1.12-1.77 ms. Under 12% of a 30 FPS frame everywhere. Control timings vary 2-5x between runs at the same pose (timer noise on this GPU), so small deltas, including negative ones, are not significant |
| Lifecycle | 24 rebuild/dispose cycles, then drop | **Pass**: counts constant (15/4/13; Sirius 14/4/13); drop returns to 12 programs. Drop image equals control at 0 LSB for Sun, Sirius and (same session) Epsilon Eridani; Barnard r2 differs by design (the dropped view is the corrected 3,195 K, 0.185 R_sun body, which control does not use). One cross-session Epsilon Eridani comparison showed 9 LSB max; a same-session repeat after 24 cycles was 0 LSB |
| GPU memory | Allocation report | No textures or buffers added; sphere and billboard geometry shared; 3 materials per star (2 for Sirius) |
| Planner host path | Exact host query with the Planner timing profile, 4 reviews x 5 configurations | **Pass**: star, revision, mode, tour, inbound and observation (300 s) adopted; 0 errors |
| Production exclusion | Ordinary `vite build` into a scratch folder; search for S1/S2 identifiers | **Pass**: `index.html` only, 0 hits; stellar modules imported only by the two dev fixtures (scratch build removed) |
| Saturn and Batch 1-3 isolation | No Saturn or Batch source changed (Universe `git status`); `-SaturnRings` and `-V18Batch3` launches validate unchanged; batch reviews refuse revision 2 | **Pass** |

Not established: native WebView2 host behaviour, three-monitor presentation at 14,054,400 pixels, ordinary-workload memory pressure,
native endurance, and owner visual acceptance (STAR-06). No fullscreen session was launched. The 30 FPS target is retained; the
headless numbers suggest ample margin but are not certification.
