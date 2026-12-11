# Reach V17 Remediation 04 Stage 04B-5 - specialized encounters

Aster granted technical acceptance for all four revision 2 candidates on cumulative `candidate-04b-5`
after reviewing the four comparison boards and 69 encoded frames across the three motion clips.
The production selection is revision 1. The approved-endpoint registry is empty. This closes the
implementation of the 26 specialized Stage 04B recipes. Owner visual acceptance, production endpoint
approval and Stage 06 certification remain open.

| Stage 04B-4 local checkpoint | Commit |
| --- | --- |
| Universe | `e59bf44e9bdfdfa1edd0b889d11ee1b8d0e38575` |
| Screensaver | `b145ccb2c9127416cc305330e63e5dd9d9b9ca17` |

The 6 Universe and 26 Screensaver paths matched the recorded 04B-4 inventory. The staged whitespace
checks passed and both working trees were clean at the checkpoint. Checkpointing reused the accepted
report evidence. [Stage 04B-4 technical acceptance](REACH-V17-REMEDIATION-04-STAGE-04B-4.md)

## 1. Historical sequence and observation composition

| Recipe | Demonstration | Dwell at 360 / 3600 s | Candidate observation |
| --- | ---: | ---: | --- |
| `l-v14-at2022tsd@2` | 54 s | 306 / 3546 s | Fixed host view with a quiet optical endpoint |
| `l-v14-gw170817@2` | 49 s | 311 / 3551 s | Fixed host view with the faint reconstructed red endpoint |
| `l-v15-n6946bh1@2` | 49 s | 311 / 3551 s | Fixed spiral-arm context with false-color infrared residual |
| `l-v15-orc1@2` | 44 s | 316 / 3556 s | Ease in and out of a camera arc of up to 8 degrees around the fixed radio scene |

**AT2022tsd.** `reachV14FlareCue` shows the discovery light, then three representative episodes at
about observer days 27, 100 and 104. The day 100 episode is the strongest reconstructed recurrence.
Ho et al. report tens-of-minutes flares and no clear periodicity. The time between events, gain,
and smooth pulse envelope are authored for visibility. The three onset-to-zero intervals occupy about
5.2, 6.9 and 6.0 s of the 54 s demonstration. The original and pulse gains reach zero at the endpoint;
the host and the existing low-level source-context rendering remain in view. The candidate optical
epoch row identifies the reconstructed beats and labels the post-sequence frame as a quiet interval
after the selected flares. Sampled quiet intervals represent the chosen playback sequence. Observations
were intermittent, with additional flares reported outside the three displayed episodes. [Ho et al., including Extended Data Table 2](https://doi.org/10.1038/s41586-023-06673-6) / [V14 chronology](REACH-V14-STAGE4-RESULTS.md) / [Close framing](REACH-V14-STAGE4R2-RESULTS.md)

**AT2017gfo.** `reachV14KilonovaCue` shows the electromagnetic counterpart of GW170817 off-center in
NGC 4993, from first-night blue light through approximately one week. It interpolates six display
gain pairs, with a near-monotonic color progression and strictly declining blue gain at each knot.
Red reaches peak normalized gain 0.80 before fading to 0.09. Those are exposure-compressed rendering
gains. The card labels the optical epochs as reconstructed. The last historical frame holds through
dwell and departure, without replaying the merger or adding subsequent ejecta or remnant evolution.
[Optical photometry](https://www.nature.com/articles/nature24291) / [Rapid reddening spectra](https://iopscience.iop.org/article/10.3847/2041-8213/aa9111) / [V14 framing](REACH-V14-STAGE4R2-RESULTS.md)

**N6946-BH1.** The 2009 outburst and subsequent optical disappearance motivate the existing
time-compressed transition. `ReachStage1View` effect 52 fades the optical display gain to 0.007 and
crossfades into the enlarged false-color infrared source against NGC 6946. The amber gain is the
visibility of a different observing band in this reconstruction. Near-infrared fading and a later,
luminous mid-infrared source are both documented. JWST resolves a likely blend at the earlier angular
resolution. The existing description keeps both a failed supernova and a dust-obscured merger open.
The candidate labels the reconstruction and holds the endpoint without extra source structures or
future events. [Optical disappearance](https://academic.oup.com/mnras/article/508/1/1156/6372931) / [JWST observations](https://www.ipac.caltech.edu/publication/2024ApJ...964..171B) / [Original encounter](REACH-V15-STAGE4-RESULTS.md)

**ORC 1.** MeerKAT's 1.284 GHz data show an edge-brightened ring, faint interior structure and a
central radio source coincident with the optical host. The seeded rim and inner arcs and the compact
host remain on the existing rendering path. The dedicated `ReachV15Orc1.ts` module keeps its five
approach/observation camera shots and defines the candidate's bounded dwell arc. The orbit offers a
gentle change of sightline while preserving the ring and host association. The model's modest depth
supports illustrative parallax. The radio image constrains projected morphology, and formation
remains uncertain. The existing band and false-color label stays on the card alongside a concise
schematic-view row. [MeerKAT study](https://academic.oup.com/mnras/article/513/1/1300/6553851) / [Original reconstruction](REACH-V15-STAGE1-RESTART-RESULTS.md)

## 2. Architecture and validation

`SpecializedObservation04B5.ts` defines four pinned compositions. `ReachRecipeRevisions.ts`
registers revision 2 beside the corresponding historical executable. `V17SubjectMotion.ts` resolves
the new IDs through the existing finite-endpoint path. The existing director holds authored
progress at 1 after the demonstration, so the layers read the terminal exposure through dwell and
departure. The ORC 1 arc uses the existing observation camera math and departure pose. Checkpoint
schema 2 and the panorama payload retain their existing fields. `UI.updateReachInfo` lets the pinned
candidate's optical row replace the old optical row for the two V14 transients.

- Both web builds passed with TypeScript checking, with Vite's existing large-chunk advisory. The
  isolated Planner bundle is file-for-file identical to the review bundle. It uses the existing
  development host binary in a new stage-specific folder.
- The historical recipe golden passed for all 139 authored identities. The historical director
  comparison matched all 278 direction records and the one previously recorded fixture error.
- The focused fixture passed 48 visits across 60, 360, 600, 1800 and 3600 s budgets plus the exact
  demonstration duration, in both directions. It checks cumulative selection, incoming pinning across
  channels, historical demonstration poses, continuation through both boundaries, malformed checkpoint
  rejection, authored clock clamping, bounded camera motion, card fade and departure restore.
  All eight maximum-budget departure poses and subject fields matched across the existing
  primary/follower panorama transport. The native display gate remains open.
- Headless Edge rendered the four comparisons and the inbound one-hour endpoints. The cards were
  fully visible on both sides of the demonstration/dwell boundary and hidden at departure. Agent
  frame inspection found the defining subjects and host context clear of the card in sampled frames.
  The final transient points and ORC interior structure are subtle in the wide view. The countdown
  overlay could retain the prior phase text in a held capture. Board captions use the director clock.
- The isolated inbound ORC 1 cold reload restored `@2` in dwell with the card visible. The subject
  clock advanced from 158.00 to 158.26 s between the two held samples. The observation resource
  attached at about 1.17 s from navigation, with zero slow link/query calls recorded after the first
  completed frame. Resource definitions, shader paths and point counts are shared with revision 1.
  This stage did not require a new performance matrix. Ordinary-workload performance remains a Stage 06 gate.
- PowerShell verified 62 candidate launch plans (including eight for the four new recipes), historical
  selection and rejection paths. The owner Planner can point directly to this stage's isolated host.

[Review package and Planner commands](remediation04-stage04b-5/README.md) /
[Timing and panorama](remediation04-stage04b-5/numeric/timing.json) /
[Validation and Planner](remediation04-stage04b-5/numeric/validation.json) /
[Browser and readiness](remediation04-stage04b-5/numeric/browser-review.json) /
[Source and bundle fingerprints](remediation04-stage04b-5/numeric/provenance.json)

## 3. Protected state and review gate

The protected-state scan found identical hashes across 11,986 readable files, including all 105
installed payload entries, with no Stage 04B-5 markers in owner data. The Windows screensaver selection
matched preflight. Headless Edge handled all playback evidence. All earlier owner review obligations
and the Stage 06 gates carry forward,
including physical panorama and cold startup, rollback and recovery, ordinary-workload performance,
the missing lens-pilot fixture and the Radcliffe arrival spikes. The lens-pilot failure was not rerun.

Stage 06 retains owner-native visual acceptance and ordinary-workload performance for all four
encounters. Check visibility of the weaker AT2022tsd pulses, the terminal kilonova color against
NGC 4993, the N6946-BH1 optical-to-infrared transition against the spiral arm, and the ORC 1 inner
arcs and camera smoothness. Retain the 1.17 s ORC 1 cold resource attachment sample for performance
assessment. These items are non-blocking for isolated development.
[Protected-state evidence](remediation04-stage04b-5/numeric/protected-state.json)

## 4. Stage 04C planning only

Counts were recomputed from the Stage 04A inventory's 110 rows marked `04C`, grouped by the named
pose module. Eleven V17 layered, fourteen legacy-layer and one ORC 1 recipe belong to Stage 04B.
The table uses the Audit 04 classes A1 for camera-led, A2 for rigid rotation and A3 for timed cues.
[Stage 04A inventory](remediation04-stage04a/inventory/AUTHORED-INVENTORY.md) / [Audit 04](REACH-V17-AUDIT-04-ANIMATION-INTEGRITY.md)

| Actual module family | Recipes | Shared approach and exceptions |
| --- | ---: | --- |
| `ReachStage1.ts`, `ReachStage3.ts` | 13 (10 A1, 3 A3) | Use bounded endpoint framing or a deliberate hold for common landmark and galaxy views. Tailor Halley's historical apparition and unresolved nucleus, Fornax radio-lobe cues and Virgo's jet treatment. This family has the oldest restore and framing dependencies. |
| `ReachV12Stage1-4` | 14 (8 A1, 6 A3) | Reuse stand-off cues and stage-specific view axes. The common terminal-band treatment fits UV, IR and hydrogen reveals. Review Mirach/NGC 404's sightline and duplicate-source risk, and tailor the dated M31 recurrent-nova cue. |
| `ReachV13Stage1-4` | 17 (9 A1, 8 A3) | Reuse fixed geometry with completed band or viewing cues, and bounded camera holds where helpful. Tailor SN 1885's absorption at the host, the FRB timing, ULX display gains and the distinction between visible structure and false-color outflow tracers. |
| `ReachV14Stage1-4` | 17 (2 A1, 15 A3) | Most use authored comparisons on fixed points. Hold completed reveals for common cases. Group strong lenses for evidence of foreground/source plane framing, and handle Hanny's Voorwerp and other time-sensitive illumination on their own scientific merits. |
| `ReachV15Stage1Batch`, `ReachV15Stage2-4` | 20 (16 A1, 4 A3) | The four five-recipe modules share authored camera frames and persistent morphology. Use small observation arcs or static holds when the projected shape is the subject. Keep AT2018cow and AT2022cmc finite and handle Cloud-9 H I and Holmberg II X-1 observing cues as band/exposure cases. |
| `ReachV16Stage1-4` | 21 (19 A1, 2 A3) | Most use shot-based views on fixed or observer-dependent morphology. A bounded arc/card-clearance pattern covers the majority. Isolate Mira, Red Rectangle and R Aquarii for M13 duplicate-source checks, Dragon Arc for lens framing, and AR Scorpii for timed emission and scientific labeling. |
| `ReachV17Stage1-4` | 8 (5 A1, 2 A3, 1 A2) | Use existing layer preparation and pinned motion or camera definitions. PDS 70, Slug and J1531 are fixed-subject cases. Examine Barnard 68 and Radio Arc as observing cues. Arrokoth needs an irregular-body and historical illumination review using the 67P precedent. |
| **Total** | **110 (69 A1, 40 A3, 1 A2)** | Seven families, with common execution paths across families. |

**Recommended first batch.** Use the five `ReachV16Stage1.ts` camera-led entries as the first
family slice, with the same bounded existing orbit/reframe machinery. Validate the common pattern
on the stable morphology entries first, then resolve the targeted M13 preflight for Mira and Red
Rectangle before their candidates enter review. Expand to the other V16 and V15 static camera-led
groups. Batch the common V12-V14 band reveals by terminal cue semantics, and keep lenses, finite
transients, observer-dependent sources and irregular bodies in small tailored review groups. Review
V17 layered readiness as one group, separating the Arrokoth spin case from fixed-subject views.

For each batch, generate family-wide historical golden and pinned-restore checks for both directions.
Compute endpoint framing and card clearance at representative viewport/FOV sizes and probe paths
flagged by M13 explicitly. Check camera bounds and rest at joins, zero dwell, the one-hour budget,
subject clocks and readiness milestones. Capture representative boards per composition and additional
visuals when an exception warrants them. Audit 04 M01 and M10 bound these claims to the measured
paths. M12 headroom requires focused measurements when resources or actual draw work change.

The existing `SpatialCameraDefinition`, observation compositions, subject resolver and readiness
instrumentation cover the proposed work. Keep historical `reachDeveloperPose` executable. There is
no demonstrated architectural blocker. Codex or Cursor can implement and validate the common
families. A reproducible lens/renderer or native preparation defect that exceeds those existing
contracts is the threshold for specialist escalation. This assessment did not change any Stage 04C
recipe or shared camera implementation.

## 5. Stage 04B-5 changed-file inventory

- Universe modified `src/reach/ReachRecipeRevisions.ts`, `src/reach/ReachV15Orc1.ts`,
  `src/reach/recipes/V17SubjectMotion.ts` and `src/ui/UI.ts`. Added
  `src/reach/recipes/SpecializedObservation04B5.ts`.
- Screensaver modified `DeveloperTools/Launch-DestinationJump.ps1`, `DeveloperTools/reach-timing-fixture.mjs`,
  `DeveloperTools/remediation04-stage04b-2/review.mjs`, `DeveloperTools/test-reach-recipes.mjs`,
  `DeveloperTools/test-reach-stage04b-3.mjs` and `development/REACH-DEVELOPMENT-ROADMAP.md`.
  Added `DeveloperTools/remediation04-stage04b-5/package-review.py`, this report and
  `development/remediation04-stage04b-5/README.md`. Its `numeric/` evidence comprises
  `browser-review.json`, `protected-state.json`, `provenance.json`, `timing.json` and `validation.json`.
  Its `visual-review/` contains the `at2022tsd`, `gw170817`, `n6946bh1` and `orc1` boards (`-board.jpg`)
  plus the first three subjects' clips (`-motion.webp`).
