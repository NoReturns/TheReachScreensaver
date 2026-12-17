# REACH-V18-INTEGRATION-STAGE-03D: Saturn ring integration

**Status (17 December 2026): CLOSED through Stage 03D-R1.**
- SAT-07 native system stability: provisionally accepted.
- Owner visual acceptance and Aster technical acceptance: granted on the R1 corrections, with limitations documented in the R1
  record.

Nothing was pushed.

**Corrected and accepted as Stage 03D-R1** (`REACH-V18-INTEGRATION-STAGE-03D-R1-saturn-corrections.md`): owner feedback on
particle motion, the end-of-sequence hold, Saturn's double halo and the Mimas stage. This 03D candidate is kept as the rollback
baseline under `artifacts/v18-integration/*-stage03d-candidate-261217`.

## Scope

The stage integrates the accepted S1 rings and the accepted S2 Treatment C ring-plane traversal (see
`development/v18-saturn-rings/`) into the 03C integration baseline, behind a new build flag, `__REACH_V18_INTEGRATION_SATURN__`.

- **Saturn keeps its encounter.** Token 20 still runs the existing observation sequence. It is now drawn with the S1 rings
  (L0 tables, L1 B-ring sector, globe shadow), as is every other Saturn view in the integration build (Mimas, Titan, Hyperion,
  Iapetus and others). The production rings remain until the S1 programs are compiled off the frame path.
- **A new, separate encounter: "Saturn — Through the A Ring"** (`saturn-rings`, planner token 258, journey index 23).
  - It sits between Saturn and Mimas.
  - It is a 240 s body encounter on the V18 director clock and plays the accepted Treatment C choreography: 40,000 km approach,
    glide through the 160 m layer at 14 m/s and 12°, emergence, and a retreat looking back up at the rings.
  - It shares Saturn's navigation anchor, so its leg is 0 km. Navigation geometry is unchanged.
  - The path is mirrored to the lit face: the Sun has been south of the ring plane since the 2025 equinox.
  - The camera holds its last pose beyond 240 s.
  - The card states what is observed, reconstructed, modelled and enlarged, with one motion entry: "Modelled; local orbital
    motion 60× faster".
- **Stop count:** 259. The tokens of all 258 earlier stops are unchanged. A journey saved on the 250-stop baseline migrates,
  including one saved in departure from Saturn to Mimas.

## SAT-01 to SAT-07

The accepted visual treatment is unchanged: same thickness, sizes, speed, glide, clearance, dynamics rate, wakes, lighting and
choreography. The fixes are corrections inside it.

| Item | Change | Evidence |
|---|---|---|
| SAT-01 moiré / repeated interference | (1) The layer integration now filters wakes and clumping over each sample's full span, the larger of its pixel footprint and its step along the ray. Sparse samples can no longer alias the 640 m wakes. (2) Thin-sheet footprints are filtered down to grazing views (floor 1e-4 instead of 0.02). (3) The fragment surface-noise lattice now uses an integer hash. The old `fract`-of-products hash was quasi-periodic and stamped the same block pattern on every fragment. | Matched 10 s field-entry clips, accepted S2 build against 03D: the temporal fine-detail change fell 3.5% (mean) and 5.6% (p95), within a particle-dominated signal. Stills: `captures/sat01-hash-compare.jpg`. Owner motion review is the acceptance test. |
| SAT-02 elliptical trajectories of large fragments | Epicycle and vertical amplitudes scale as min(1, √(2 m / a)): about 0.26× at the 29 m maximum. Larger particles are dynamically cooler. The wake pull on the largest fragments is softened to 0.4–1×. Particle identities are unchanged: same random draws. | Shader change; motion review by the owner. |
| SAT-03 L1 corridor perimeter | No change. The 1.24× excess occurs only when looking straight down. The encounter's steepest view is 30° elevation. | On the production path (t = 40–118 s), the mean image ratio between L1 on and off is 0.989–1.033. Cells fill the foreground and no perimeter is visible (`captures/s3d-l1-compare.jpg`). |
| SAT-04 resolved/unresolved transmission | Particle shapes are triaxial, and their mean projected area is 1.0415 times the equal-volume sphere's (Cauchy's formula). Slot occupancy is divided by this factor and particle light multiplied by it, so radiance is conserved. | Treatment C transmission ratios are 0.933–0.982 (accepted S2: 0.935–0.990). Radiance ratios are 0.970–1.043. The de-clumping in SAT-02 costs about 2%, which the shape correction recovers. The peak frame-to-frame step along the path is 0.0147 (accepted: 0.0145). Residual: up to −6.7% transmission in the shallowest view, with no visible step. |
| SAT-05 heap growth per rebuild | No application leak. | Heap-snapshot diff (`heapdiff.mjs`): each rebuild creates 3 GL programs and deletes 3. The retained `WebGLProgram` wrappers sit in a Blink vector on the WebGL context and stop growing at saturation: 0 extra over 40 rebuilds after 60. The rest (about 4 KB per rebuild) is V8 compiled code. Production rebuilds the corridor once per traversal visit. |
| SAT-06 continuous clearance | The clearance remap is analytic in every frame, so clearance holds continuously as long as the camera stays on the clearance line. | Node test at 10 ms resolution: the production camera stays within 4e-11 km of the line wherever a particle can reach it. Headless production replay: within 1e-7 km. The L3 displacement factor of 1.28 lies within the 1.3 bounding radius. Fixture probe minimum is 7.11 m against the 6 m radius (accepted: 7.24 m). |
| SAT-07 native three-display validation | Owner-authorized native session, 17 December. | See [SAT-07 native session](#sat-07-native-session). |

Another defect was found and fixed in this stage. The corridor placement had quantized the Sun azimuth to 1°. An encounter
crossing a quantization step would have moved the camera about 2,200 km. The placement is now continuous. The azimuth drifts
about 1e-9 rad/s, so panorama displays still agree.

## Validation (headless; not native WebView2)

| Check | Result |
|---|---|
| `npx tsc --noEmit` (Universe) | clean |
| `list-destination-jumps.mjs --planner --integration --validate` | 259 stops; saturn (20) → saturn-rings (258) → mimas (21) |
| `Launch-DestinationJump.ps1 -V18Integration -ValidateOnly` | PASS: 259 destinations classified, 28,749 routes |
| `test-integration-planner.mjs`, `test-integration-planner-deliverable.mjs` | pass |
| `test-integration-stage03c-corrections.mjs`, `test-integration-stage03c-recovery.mjs` (Saturn flag off: 03C regression) | pass |
| `v18-integration/test-reach-v18-coma-insertion-boundary.mjs --coma` | pass |
| `v18-integration/test-reach-v18-saturn-insertion-boundary.mjs` (new) | pass, 7 cases: `REACH-V18-INTEGRATION-STAGE-03D-saturn-insertion-boundary.json` |
| `v18-saturn-rings/measure-s2.mjs` on fixture `host-s3d2` (determinism, continuity, levels, slab, steps, clearance, lifecycle) | as in the table above. Determinism differences (1 LSB, at most 4 pixels) also occur on the accepted build. |
| Owner-layout replay of the traversal (`replay-panorama.mjs --from 20 --to 258`, final candidate) | 30 samples on 3 displays, no exceptions, no console errors. The near plane lowers only inside the layer. All displays agree to 1e-7 km while holding; while moving, differences match the 0.1–0.4 s gaps between sequential reads. |
| Departure from the traversal to Mimas | clean flow into the Mimas encounter, no errors |
| Neighbours, 03C accepted against 03D: Saturn, Titan, Hyperion, Iapetus | no errors. Compositions match until each run's randomly drawn observation duration changes the sweep. Saturn views show the accepted S1 ring structure and globe shadow. |

Not run: native WebView2 playback, ordinary-workload memory/performance acceptance and endurance. All of these belong to the
SAT-07 session.

## Builds and evidence

- **03D candidate (canonical):** `artifacts/v18-integration/web` and `artifacts/v18-integration/planner-host`, build id
  `reach-v18-integration-stage-03d`.
  - Candidate digest: `067a6847bbc1c9dc2db0115aebf5ed4e0bf93656637b26fb3f56c8101404f3b3`
  - Planner digest: `75c8d3052026c45546b62c619cdfeba19597459c30f43ef96a575283d6a828c3`
- **03C accepted (preserved by rename):** `artifacts/v18-integration/web-stage03c-accepted-261217` and
  `artifacts/v18-integration/planner-host-stage03c-accepted-261217`.
- **S2 fixture of the 03D shader code:** `artifacts/v18-saturn-rings/host-s3d3`, built with the same near-field code as the final
  candidate.
- **Evidence kept:**
  - `artifacts/v18-integration/stage03d/`: `f-rings/` (final replay), `d2-leave/`, `c-*`/`d2-*` neighbour pairs, comparison
    sheets and `run-d2.sh`.
  - `artifacts/v18-saturn-rings/reports/`: `measure-s2-host-s3d*.json` and `heapdiff-host-s3d.json`.
  - `artifacts/v18-saturn-rings/captures/`: `sat01-s2/sat01-s2.mp4` and `sat01-s3d/sat01-s3d.mp4`.
- **Superseded or disposable.** Cleanup needs owner authorization with exact paths:
  - `artifacts/v18-saturn-rings/host-s3d` and `artifacts/v18-saturn-rings/host-s3d2`: intermediate fixtures, 124 MB each.
    Each holds a copy of the installed host executable.
  - `artifacts/v18-integration/stage03d/d1-rings` and `artifacts/v18-integration/stage03d/d2-rings`: replays of superseded
    candidates.
  - The JPEG frame ladders in `artifacts/v18-saturn-rings/captures/sat01-s2` and `artifacts/v18-saturn-rings/captures/sat01-s3d`
    (about 60 MB each). Keep the `.mp4` files.

## Owner review (Destination Planner)

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration
```

1. **Traversal:**
   - Set FROM **Saturn** and TO **Saturn — Through the A Ring**.
   - Set the cruise to 12 s. Then either jump (fullscreen on all displays) or preview the recipe `saturn-rings@1` with
     observation set to 240 s. The choreography spans 240 s, and any longer observation holds the final pose.
2. **Departure:**
   - Set FROM **Saturn — Through the A Ring** and TO **Mimas**.
3. **Saturn with the S1 rings:**
   - Set FROM **Mimas** and TO **Saturn**.
   - Optionally also check **Titan** and **Iapetus**, where Saturn is in view.

**SAT-07** is one consolidated owner-authorized native session on the three-display host. It covers the three reviews above,
watching for:
- moiré in the glide;
- the orbits of large fragments;
- the seam across mixed DPI;
- the sheet-to-field hand-over at 50,000 km;
- frame pacing in the layer.

Do not retry an interrupted run.

## Remaining risks and assumptions

- Native WebView2 behaviour, pacing and memory on the 14.05-megapixel panorama are unverified.
- SAT-01 and SAT-02 are motion defects. Stills and metrics cannot accept them; owner motion review is required.
- The value-noise relief on very near large fragments can still read slightly blocky on lit faces. This belongs to the accepted
  S2 shading and was not redesigned.
- A Saturn equinox (the Sun crossing the ring plane, next in 2039) during an encounter would flip the mirrored side mid-glide.
  This cannot happen before then.
- The traversal reuses Saturn's anchor and is filed with Saturn under planets in the planner classification. There is no ring
  subcategory.

## SAT-07 native session

**Run:** 17 December 2026, 22:10–22:22 UTC, owner present. The owner's ordinary background workload was left running. This
was native WebView2 fullscreen of `artifacts/v18-integration/planner-host` (the 03D candidate, unchanged) on the three owner
displays.
- **Launch:** `--reach-dev-queue 20 258,21,20 12 /s` with a disposable staged profile, as the Destination Planner launches it.
- **Tooling:** `DeveloperTools/v18-integration/native-sat07.mjs`, with sampler `DeveloperTools/native/sample-memory.ps1`.
- **Captures:** taken by `native-sat07-captures.mjs`, because the driver matched `OBSERVE:` while body encounters show
  `OBSERVING:`. The driver now matches both.
- **End:** the owner ended the session on purpose by moving the mouse, about 60 s into the final Saturn observation. The host
  exited gracefully (code 0) and no WebView2 profile processes remained. No retry.
- **Evidence:** `artifacts/v18-integration/stage03d/native-sat07/`, holding `results.json`, `memory.jsonl`, `analysis.json`,
  `captures/` and `captures.jsonl`.

| Measure | Result |
|---|---|
| Frame pacing (app render timestamps, all three displays) | 30.0–30.2 fps in every stage. Outside the layer, p95 is 34–40 ms with no frame over 50 ms (apart from one frame at encounter start). **Inside the particle field (about 100–141 s of the traversal),** p95 reaches 61–69 ms and the worst frame is 92.5 ms. Frames over 50 ms number 104, 53 and 33 of about 12,800 per display (1920×1080, 3840×2160, 2560×1440). No frame exceeded 100 ms. |
| Panorama synchronization | Frame-sequence spread across displays: at most 1 in every stage except the traversal, where it is at most 2 (p95 1). |
| Mixed-DPI seams | In captures where all displays were on the same frame (75 s and 175 s), the best vertical alignment is 0 px. Correlation across the edge is 0.96–0.997, and the step across the edge equals the step between neighbouring columns inside each display. At 105 s and 140 s, one display was a frame ahead (33 ms); near fragments, a few metres from the camera, then jump by tens of pixels at the seam. This follows from the one-frame synchronization tolerance, not from misprojection. |
| Rendering errors | None: no exceptions, no console errors, no WebGL context loss, no corridor errors. The near plane was lowered in 80 of 223 traversal polls (inside the layer only). The only console output was the known X4000 shader-compiler warning. |
| Memory: Reach process tree | Startup transient: 4.51 GB private. Steady state: 3.86–3.98 GB private. GPU process 2.30 GB private and 0.53 GB private working set; three renderers 0.62–0.76 GB each; host 18 MB. Dedicated GPU memory 1.80–1.86 GB. Leaving the traversal freed only about 100 MB of private memory. |
| Memory: system | Commit went from 19.4 GB (baseline) to a 23.9 GB peak (limit 75.6 GB), then back to 19.8 GB after shutdown. Available memory never fell below 41.3 GB. Memory compression stayed negligible (0.5 MB). GPU used 1.7 → 3.6 → 1.7 GB of 16 GB. |
| Paging | One burst of hard page reads, up to 2,368/s (49,000 pages/s), from 22:19:18 to 22:19:48, at arrival at and departure from Mimas. This is file-backed reads, not memory pressure: commit was flat and available memory above 41 GB. Pacing in that window had a maximum frame of 40 ms. |

**Observed behaviour, reported without correction:**
- The traversal stop stayed in OBSERVING for 429 s. The 240 s sequence ended and the final pose (the retreat, looking back at
  the rings) then held for about 189 s, until the drawn observation time ran out.
- In the queue, Mimas went from NEXT to DEPART with no OBSERVE stage. It has not been established whether this happens for
  every intermediate moon in a queue.
- The corridor's particle programs compiled about 45 s into the observation (X4000 lines at 22:12:19 and 22:12:31). They were
  not compiled during the preceding cruise, but no slow frames coincided with the compile.
- The capture companion's DevTools call timed out once during the cruise to Mimas. The driver's polls continued without a gap
  and the pacing was normal, so this was a tooling fault.

**Not determined:** whether the 83.7 MB coefficient buffer is shared or allocated per display. The renderers differ by
0.14 GB, which does not settle it.
