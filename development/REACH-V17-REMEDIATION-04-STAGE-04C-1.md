# Reach V17 Remediation 04 Stage 04C-1 - V16 Stage 1 camera-led encounters

Aster granted technical acceptance for all five revision 2 candidates on `candidate-04c-1` after
reviewing the five comparison boards and all 47 encoded frames across the two motion clips.
The channel retains all earlier preferred development candidates. Production selects revision 1 and
the approved-endpoint registry is empty. Owner-native visual acceptance remains pending.

| Stage 04B-5 local checkpoint | Commit |
| --- | --- |
| Universe | `88c3ab3cc22705a364c6ae584255d9c7700aca13` |
| Screensaver | `a0a1e6106589ee773ae686c2a8c6ed1c8b400343` |

The five Universe and 21 Screensaver paths matched the accepted inventory. Stage 04B-5 staged
whitespace checks passed, and both working trees were clean before this batch. The four candidates
retain their accepted visual compositions. [Stage 04B-5 closeout](REACH-V17-REMEDIATION-04-STAGE-04B-5.md)

## 1. Candidate compositions

All five were A1 camera-led spatial recipes in the Stage 04A inventory. Revision 1 calls
`ReachV16Stage1.reachV16Pose`, which uses `reachV14ShotPose` to interpolate five authored shots,
with direction-specific entry and exit viewpoints. The candidate uses the same authored sequence and
adds a bounded change of observation viewpoint about the destination. The point geometry stays fixed.
Zero dwell goes straight from the authored endpoint to departure. The camera eases to rest at the end
of a nonzero dwell, and departure takes that pose. The approximate reconstruction and its viewing band
remain on each card. [Original encounter descriptions and limitations](REACH-V16-STAGE1-RESULTS.md)

| Recipe | Demonstration | Dwell at 360 / 3600 s | Observation arc cap | Visual intent |
| --- | ---: | ---: | ---: | --- |
| `l-v16-guitar-nebula@2` | 42 s | 318 / 3558 s | 5 degrees | Keep the uneven bow structure and oblique X-ray filament together. |
| `l-v16-red-rectangle@2` | 44 s | 316 / 3556 s | 3 degrees | Keep the view near the reconstructed X and retain the obscured waist. |
| `l-v16-mira@2` | 46 s | 314 / 3554 s | 5 degrees | Keep the wake, bow and authored amber head in context. The right-side card clears the tail. |
| `l-v16-taffy@2` | 44 s | 316 / 3556 s | 7 degrees | Preserve the projected bridge between the discs. The right-side card clears the nearer disc. |
| `l-v16-3c321@2` | 45 s | 315 / 3555 s | 5 degrees | Keep the jet bend and companion together in the schematic view. |

`CameraObservation04C1.ts` supplies the five frozen definitions. The existing subject resolver and
director apply the observation arcs with the voyage clock. The save and panorama field layouts are
the existing layouts. Mira's motion ID is available at zero subject seconds before its dwell, which
lets the primary and followers choose the same source presentation. Its departure uses the existing
source motion record. `ReachV16Stage1.ts`, the authored point samples and the shared camera pose
implementation retain their historical code.

## 2. Targeted duplicate-source checks

The preflight used the frozen 04B-5 bundle, revision 1, and the current route and star catalogue.
The headless probe read the live catalogue draw's HIP identity, camera projection, magnitude
threshold, target selection and opacity. For each stop it sampled 13 points per direction from late
incoming cruise through demonstration, dwell, and departure. The point's draw eligibility is stronger
evidence than a source-code guess and has a narrower scope than measured native pixel visibility.

| Source | Historical preflight | Candidate disposition |
| --- | --- | --- |
| Mira, HIP 10826 (index 9945) | Eligible and inside the viewport in all 13 outbound samples, around apparent magnitude 6.5 during the demonstration. Eight inbound positions were inside the viewport, with the point fainter than the 8.5 shader magnitude limit. The authored amber head is a separate local sample group. | Reuse the existing target-scoped zero-opacity slot for the pinned candidate from incoming targeting through outgoing targeting. Both tested directions reported zero opacity in all 13 candidate samples. The final-bundle historical outbound control kept the old eligibility in all 13 samples. Sampled pixels did not establish a separately perceptible native duplicate. |
| Red Rectangle, HD 44179 / HIP 30089 (index 27752) | The existing target mask already set zero opacity at all 26 samples. The historical M13 audit predates the route-wide `duplicateCatalogueStars` registration in `9819c91`. The scene deliberately models scattering at a dark waist. | Retain the existing mask for both revisions. All 26 candidate samples also had zero opacity. No Red Rectangle-specific suppression change was required. |

Mira and Red Rectangle share the existing render mask. Their authored policies remain distinct:
Mira selects its single authored wake-head source in the candidate; Red Rectangle retains an
obscured central source in both revisions. The probe did not change shaders, catalogue data, or live
render uniforms. [Duplicate-source records](remediation04-stage04c-1/numeric/duplicate-source.json) /
[Earlier integrity review](REACH-V16-VISUAL-INTEGRITY-02-RESULTS.md#potential-duplicate-stellar-sources) /
[Red Rectangle historical review](REACH-V16-STAGE1R-RESULTS.md#red-rectangle)

## 3. Focused validation and evidence

- The production-mode and isolated D-H builds passed with TypeScript checking and the existing Vite
  chunk-size advisory. The 139-identity historical recipe golden passed. All ten focused director
  records for the five recipes and two directions matched the retained 04B-5 hashes.
- The fixture passed 60 deterministic visits across both directions at budgets of 60, 360, 600, 1800,
  3600 s and each exact demonstration time. It verified cumulative channel selection, incoming
  pinning, historical demonstration poses, card continuity, both transition joins, measured camera
  arcs, cross-channel restore, Mira's demonstration-phase identity restoration and malformed state
  rejection. All ten maximum-budget departure frames crossed the existing panorama transport with
  their camera pose, authored progress and subject state intact.
- The final Planner bundle matched the isolated web bundle byte for byte. PowerShell generated 72
  candidate launch plans, including ten for this batch, and checked isolation and rejection paths.
- Headless Edge captured all five comparisons and inbound one-hour endpoints, plus accelerated
  deterministic camera clips for Mira and Taffy. The focused evidence verifies full card opacity
  across the demonstration/dwell boundary and card hiding on departure. Cold reload restored Mira
  `@2` in dwell at the same 157.0 s subject time with its candidate card visible. The observation
  resource attached about 1.83 s after navigation, with zero slow shader link/query calls after the
  first completed frame in this bounded headless sample.
- Mira and Taffy candidate evidence affected by the right-side card refinement uses `app-final/dist`.
  Historical comparison tiles, the other three boards and the unaffected inbound duplicate probes use
  the earlier frozen bundle or the 04B-5 baseline as identified in the records. The final builds and
  Planner plans cover the card refinement. Simulation code and point workloads were identical across
  the two 04C-1 bundles. A held seek can leave the previous countdown text on screen.

[Review package and Planner command](remediation04-stage04c-1/README.md) /
[Timing and panorama](remediation04-stage04c-1/numeric/timing.json) /
[Builds, goldens and Planner](remediation04-stage04c-1/numeric/validation.json) /
[Browser and cold restore](remediation04-stage04c-1/numeric/browser-review.json) /
[Fingerprints](remediation04-stage04c-1/numeric/provenance.json)

## 4. Owner review and Stage 06

The read-only preflight and closeout checked installed files, rollback data, owner profiles and
Windows screensaver selection. The review used disposable headless profiles and deterministic seeks.
Stage 06 retains native observation camera smoothness, physical panorama, owner-native visual
acceptance and ordinary-workload performance for all five. Verify Mira's HIP 10826 suppression
natively and inspect visibility of the amber wake head and full tail extent, particularly during the
closer demonstration. Retain the existing Red Rectangle HIP 30089 suppression evidence. Inspect the
faint Guitar filament, Red Rectangle waist, Taffy molecular bridge and 3C 321 jet bend on the owner's
display. A deferred artistic review covers observation framing, apparent subject size and card
clearance across the candidate roster. These items are non-blocking for isolated development.
Stage 06 also retains all earlier obligations, including N6946-BH1's optical-to-infrared transition,
ORC 1 inner-arc visibility and camera smoothness, the ORC 1 1.17 s cold attachment sample, and
owner-native visual and ordinary-workload performance review for all four Stage 04B-5 encounters.
[Protected-state comparison](remediation04-stage04c-1/numeric/protected-state.json)

## 5. Changed-file inventory

- Universe modified `src/main.ts`, `src/reach/ReachRecipeRevisions.ts`,
  `src/reach/ReachVoyageDirector.ts` and `src/reach/recipes/V17SubjectMotion.ts`. Added
  `src/reach/recipes/CameraObservation04C1.ts`.
- Screensaver modified `DeveloperTools/reach-timing-fixture.mjs`,
  `DeveloperTools/remediation04-stage04b-2/review.mjs`, `DeveloperTools/test-reach-recipes.mjs`,
  `DeveloperTools/test-reach-stage04b-3.mjs` and `development/REACH-DEVELOPMENT-ROADMAP.md`.
  Added this report, `DeveloperTools/remediation04-stage04c-1/catalogue-probe.js` and
  `DeveloperTools/remediation04-stage04c-1/package-review.py`.
- The `development/remediation04-stage04c-1/` package adds `README.md`, `numeric/browser-review.json`,
  `numeric/duplicate-source.json`, `numeric/protected-state.json`, `numeric/provenance.json`,
  `numeric/timing.json`, `numeric/validation.json`, the five `visual-review/*-board.jpg` files for
  `guitar`, `red-rectangle`, `mira`, `taffy` and `3c321`, and `visual-review/mira-motion.webp` and
  `visual-review/taffy-motion.webp`.
