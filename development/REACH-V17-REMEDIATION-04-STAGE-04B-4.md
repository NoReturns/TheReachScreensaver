# Reach V17 Remediation 04 Stage 04B-4 - periodic and interacting systems

Aster accepted Stage 04B-4 as technically complete for isolated development at report-review
level. The five independently executable revision 2 candidates on `candidate-04b-4` sustain
their periodic observation compositions and preserve historical executable revisions and
mid-cycle departure state. The resolved stellar opacity and depth probes, 60 deterministic
visits, 54 Destination Planner launch plans and protected-state verification support this
checkpoint. The channel also selects all preferred candidates from earlier stages. Owner visual
acceptance, production endpoint approval and the Stage 06 obligations in section 4 remain open.

| Stage 04B-3 local checkpoint | Commit |
| --- | --- |
| Universe | `ffe18000ef429926c10e1a31a1b828f8d458f642` |
| Screensaver | `0bca9b8e5e5beed5e2f1bfecf69ec2e34c528fe6` |

The Stage 04B-3 inventories matched the closeout, staged whitespace checks passed, and both trees
were clean before Stage 04B-4 began. Aster's four board acceptances and two provisional dispositions
are in the [Stage 04B-3 report](REACH-V17-REMEDIATION-04-STAGE-04B-3.md#6-aster-acceptance-and-local-checkpoint).

## 1. Encounter decisions

| Candidate | Demonstration | Full playback cycle | Dwell at 360 / 3600 s |
| --- | ---: | ---: | ---: |
| `l-v16-double-pulsar@2` | 36 s | 36 s | 324 / 3564 s |
| `l-v14-vfts352@2` | 42 s | 100.34 s | 318 / 3558 s |
| `l-v13-smcx1@2` | 38 s | 55.53 s | 322 / 3562 s |
| `m33x7@2` | 24 s | 37.70 s | 336 / 3576 s |
| `l-v13-ngc4550@2` | 40 s | Radius-dependent | 320 / 3560 s |

- **Double Pulsar.** Revision 1 executes one near-edge-on eccentric orbit, using e=0.08778 and
  opposite barycentric displacements. Revision 2 continues that same orbit at about 245 times physical
  rate, with one broadened decrement of radio source A per revolution from B's magnetosphere. Both
  centroids stay in the scene. At conjunction their projections overlap and A dims. The historical
  rotation-averaged radio profiles are appropriate for an unresolved binary; literal beam cones would
  add unsupported spatial detail to this scene. A rotates at about 44 Hz, above the 15 Hz Nyquist
  limit at 30 FPS. B's roughly 2.77 s spin would also become under-sampled if coupled to the orbital
  compression. The renderer displays orbital phase and time-averaged signal strength. The 2.45 h
  orbital period is on the card. [Kramer et al.](https://journals.aps.org/prx/abstract/10.1103/PhysRevX.11.041050) /
  [Original implementation](REACH-V16-STAGE4-RESULTS.md#a22-double-pulsar)
- **VFTS 352.** Revision 1 rotates its single opaque Roche surface by 2.63 radians in 42 s.
  Revision 2 continues the same rigid co-rotation of the contact surface, normals and wind samples
  at a fixed observation view. Side-on frames show the waist and grazing frames show relative depth.
  Both lobes share one period and one transform. The adopted near-equal masses, separation and
  inclination come from the VLT-FLAMES fit. The approximately 1.124 d period is shown about 970 times
  faster. Color, mottling and wind emission are illustrative. The candidate card moves to the right
  so the side-on lobe clears the text. [Almeida et al.](https://arxiv.org/html/1509.08940v1) /
  [Original implementation](REACH-V14-STAGE1-RESULTS.md)
- **SMC X-1.** The original 4.3-radian path passes a warped accretion disc around the massive
  opaque donor. Each point's line of sight is tested against the donor, with existing local depth
  ordering at the limb. That path continues at the demonstration rate. The original finite
  attenuation cue finishes during the demonstration. A fixed reconstruction of the bent disc follows
  the modeled eclipse through dwell. Its variable 40-65 d superorbital modulation has its own
  physical origin and time scale. The 3.89 d orbital period is modeled in 55.53 s, about 6,100 times
  faster. The sky-layer sizes and eclipse envelope are illustrative. [Observed orbit and modulation](https://arxiv.org/abs/1306.5819) /
  [Warped-disc model](https://arxiv.org/abs/2601.13978) /
  [Opaque donor correction](REACH-V13-STAGE4-RESULTS.md#smc-x-1-photosphere)
- **M33 X-7.** The accepted apparent orbit sweeps 4 radians in 24 s. The candidate continues that
  orbit with the prior silhouette, compact-source offset, eclipse ray test and opaque donor.
  The renderer shows the black hole through its accretion emission. The 3.45 d orbit is compressed
  to a 37.70 s cycle, roughly 7,900 times faster. Eclipse duration is set by the modeled sizes
  and line of sight. The geometry and apparent scale are illustrative. [Orosz et al.](https://pubmed.ncbi.nlm.nih.gov/17943124/) /
  [Original implementation](REACH-V11-STAGE3-RESULTS.md) /
  [Opacity correction](REACH-V16-VISUAL-INTEGRITY-02-RESULTS.md#native-three-display-verification)
- **NGC 4550.** The historical shot reveals both co-spatial populations and then freezes the
  phase. Revision 2 keeps the two opposite signs and the radius-dependent rate while the bulge
  and the completed reveal hold. Angular phase is recalculated from fixed samples and elapsed
  time. The shader wraps angles per radius without changing radius, thickness or seed positions.
  The marker radii of 0.71 and 0.83 in scene units have playback periods of approximately 138 and
  146 s. These are illustrative rates and colors. An eased opening of up to 18 degrees around the
  disc's horizontal axis reveals the counterstreaming markers, then the camera holds. [Rix et al. spectroscopy](https://ntrs.nasa.gov/citations/19930032141) /
  [Original implementation](REACH-V13-STAGE4-RESULTS.md)

## 2. Implementation and compatibility

`PeriodicObservation04B4.ts` defines the five recipes' motion and card rows. `ReachRecipeRevisions.ts`
registers each revision beside its accepted definition. The shared resolver supplies the existing
dwell and departure clock, and the legacy point layer uses one separate phase uniform for these
five effects. Historical revisions receive the original authored progress value. The VFTS 352
mesh and wind points read the same phase uniform. Finite reveals continue reading authored progress.
The existing camera composition code applies the NGC 4550 dwell arc.

In dwell, phase starts at the endpoint of the demonstration. The four orbital cycles wrap at their
own full revolution, and the partial phase at the end of dwell follows the existing departure clock.
The checkpoint and panorama field layouts retain their existing formats. All 60 deterministic
visits covered incoming pinning, cross-channel restore, steady phase through demonstration-to-dwell
and dwell-to-departure joins, malformed state rejection, and exact zero-dwell visits. Visit budgets
were 60, 360, 600, 1800, 3600 and the exact demonstration duration in both directions.

## 3. Validation and evidence provenance

- Typecheck, production-mode web build, isolated headless build and Planner bundle passed. Vite emitted
  its existing large-chunk advisory. The historical recipe golden and 278 historical director records
  matched the retained baselines, including the previously recorded identical director error.
- Planner discovery found five new revision pairs. The PowerShell self-test verified 54 candidate
  plans plus accepted revision, isolation and rejection paths. The Planner can preview `@1` and `@2`
  at the same budget using disposable review journeys.
- Five boards and five deterministic clips show the historic and candidate compositions and the
  extended endpoints. The candidate card stays at full opacity across the demonstration/dwell join
  and fades at visit end. The phase and opacity fixture establishes the transition independently
  of the HUD countdown's stale text on a paused seek.
- A headless pixel probe injected a single synthetic point into the actual point-layer depth path
  at fixed VFTS 352, SMC X-1 and M33 X-7 dwell views. Background points behind each opaque surface
  were suppressed. Matched foreground and off-limb placements remained visible. Earlier native
  integrity measurements cover the historical binary layers.
- The inbound VFTS 352 cold reload restored `@2` in dwell, with visible card and continuing phase.
  The subject clock advanced 0.20 s between the last held capture and the next hold after reload.
  The restored observation resource attached at about 1.64 s from navigation. The bounded startup
  probe recorded zero slow link/query calls after the first frame. Resource counts are unchanged
  by code inspection. The matched four-second NGC 4550 headless dwell samples both measured 33.5 ms
  p95 between draw-bearing frames and zero intervals over 50 ms. Mean GPU query time was 2.1 ms
  in revision 1 and 2.4 ms in revision 2. This single sample bounds the observed cost of the
  changed view. Ordinary-workload native cadence and performance remain unverified.
  [Focused dwell sample](remediation04-stage04b-4/numeric/performance.json)
- The final visual refinement moved the VFTS candidate card and opened the NGC 4550 candidate view.
  Their candidate boards, endpoints and clips use the final bundle, as do the depth probes and cold
  restore. The unchanged historical rows and the other three candidate comparisons retain the
  first frozen bundle. Final typecheck, builds, Planner plans and the 60-visit timing fixture cover
  both refinements. Bundle manifests and exact source file hashes are linked below.

[Review package](remediation04-stage04b-4/README.md) /
[Timing](remediation04-stage04b-4/numeric/timing.json) /
[Historical director comparison](remediation04-stage04b-4/numeric/director-golden.json) /
[Browser and readiness](remediation04-stage04b-4/numeric/browser-review.json) /
[Depth probes](remediation04-stage04b-4/numeric/depth-probes.json) /
[Provenance](remediation04-stage04b-4/numeric/provenance.json)

## 4. Protected state and review gate

The production selection remains revision 1 and the production approved-endpoint registry is empty.
All playback evidence used disposable headless Edge profiles. Installed V17, rollback data and
Windows selection were checked read-only. See the [protected-state comparison](remediation04-stage04b-4/numeric/protected-state.json).
Stage 06 retains native panorama, startup, rollback and recovery, ordinary-workload performance, the
missing lens-pilot fixture and the Radcliffe arrival spikes. The lens-pilot fixture was outside this run.

Owner review should inspect radio-source separation outside conjunction, both contact lobes and
card clearance, eclipse visibility at the donor limbs, and the legibility of both galaxy streams
in motion. Aster's 04B-3 dispositions and all earlier owner review items remain open as recorded
in their reports. There is no specialist renderer issue requiring Claude or Cursor.

## 5. Changed-file inventory

- Universe modified `src/main.ts`, `src/reach/ReachRecipeRevisions.ts`, `src/reach/ReachStage1View.ts`,
  `src/reach/ReachV14ContactSurface.ts` and `src/reach/recipes/V17SubjectMotion.ts`.
  Added `src/reach/recipes/PeriodicObservation04B4.ts`.
- Screensaver modified `DeveloperTools/reach-timing-fixture.mjs`, `DeveloperTools/test-reach-recipes.mjs`,
  `DeveloperTools/test-reach-stage04b-3.mjs`, `DeveloperTools/remediation04-stage04b-2/review.mjs`
  and the development roadmap. Added the stage report, review README,
  `DeveloperTools/remediation04-stage04b-4/depth-probe.js`,
  `DeveloperTools/remediation04-stage04b-4/package-review.py`, five boards, five clips and
  the linked numerical evidence. The exact path lists are retained in
  `artifacts/v17-remediation04-stage04b-4/working-tree-inventory.txt`.
