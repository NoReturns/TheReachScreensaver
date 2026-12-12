# Reach V17 Remediation 04 Stage 04C-9

Aster technically accepted all three isolated revision 2 candidates on
`candidate-04c-9`. The [roster](remediation04-stage04c-9/numeric/roster.json)
now has 57 implemented, 57 technically accepted, zero awaiting technical
review and 53 remaining. Production endpoint approvals remain zero.

[Comparison boards, animated WebPs, ZIP and Planner instructions](remediation04-stage04c-9/README.md)

## Entry and scope

Aster accepted all four V12 views unchanged, including the one-time NGC 5253
radio close-up followed by the host. See the [04C-8 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-8.md).
The submitted source, tooling and media hashes and all eight ZIP members
matched. Both staged lists matched the retained inventory and passed cached
whitespace checks. Universe `f0cb8b9` (four paths) and Screensaver `82e8f24`
(23 paths) were clean before V13 work began. At that point 54 were implemented
and technically accepted, zero awaited review and 56 remained.

## Authored behavior and terminal choices

The evidence comes from the local ReachV13Stage1, Stage4 and Stage3 shot
tables, card descriptions, corresponding Samples functions and ReachStage1View.ts
shader. Gains below are shader multipliers, not measurements of brightness.
All views use procedural illustrations. No scientific data or imagery changed.

- **E0102** (34 s, effect 17, e0102). Amber optical filaments surround
  nested cyan X-ray layers in false color. X-ray emphasis rises from progress
  0.25 to 0.53 and falls from 0.76 to 0.97. At peak the optical gain is 0.22.
  The last shot pulls back to depth 3.65 and restores optical gain 1 with only
  0.035 X-ray gain. Holding the peak would erase this return. The board shows
  the cyan pass at 21.8 s. The observation clip shows the amber shell.
- **Fermi Bubbles** (39 s, effect 28, fermi). The violet illustrative
  gamma-ray lobes rise from 0.15 to 0.93 gain over 0.12 to 0.60 progress.
  The terminal shot at depth 4.32 keeps both lobes against the stellar plane.
  There is no fade back. The lobes remain subtle against the disc.
- **NGC 4631** (37 s, effect 24, whale). Seven staggered halo regions
  illustrate line-of-sight magnetic reversals above and below the edge-on
  disc. Gain rises from 0.24 to 1 over 0.08 to 0.58 progress. The terminal
  depth 4.20 preserves the full schematic radio halo and stellar context.
  The colors do not represent a measured field reconstruction.

Only E0102 has a temporary spectral emphasis. None of these gains uses a
distance gate. Historical camera paths, geometry, masks, shader logic, route,
distances, anchors and journey schema are unchanged.

## Implementation and cards

CameraObservation04C9.ts shares one frozen definition pattern. ReachRecipeRevisions.ts
inherits the historical demonstrations and cumulative 04C-8 selection.
V17SubjectMotion.subjectMotion resolves the pinned view. ReachVoyageDirector
already holds encounterProgress at one through dwell and departure.
updateObservationComposition uses the existing elapsed time and authored up
axis, without a reveal loop. E0102 allows 1.5 degrees at 0.011 degrees/s for
shell depth. The disc views allow 1 degree at 0.008 degrees/s to preserve
their orientation. All use the existing 18 s ramp setting.

At 1280 x 720 the original 340 px left card touched the outer X-ray shell
and covered parts of the two stellar discs. The candidate-only motion card
branch in src/main.ts keeps E0102 left at 256 px, moves Fermi right at
320 px and NGC 4631 right at 256 px. All three use 340 px at 3840 x 720.
The existing View row describes the false-color sequence, illustrative lobes
or schematic reversals. Sampled corrected views showed clearance. Native
readability and low-contrast detail remain open.

## Focused evidence

- TypeScript, offline package build (72 files) and isolated D-H build passed
  with the Vite chunk-size advisory. The existing development host was reused.
  Its Planner copy matched all 542 D-H files. No native code changed.
- The registry retained 139 identities and now contains 227 revisions.
  Historical goldens matched 137 spatial paths and two executable pilots.
  Six targeted director records matched Stage 04B-5 director-golden-current.json
  exactly, including behavior, sequence hashes and transit pins.
- The director passed 36 visits in both directions at the exact demonstration
  budget and 60, 360, 600, 1800 and 3600 total seconds. Checks included
  zero dwell, both joins, progress at each dwell step, arc bounds, cards,
  cumulative selection and pinned approach, dwell and departure restoration.
  Six one-hour departure frames matched through primary/follower transport.
  Planner self-test passed 176 plans, including six new directional plans.
  The Planner stop list equaled the 04C-8 list.
- Isolated headless Edge compared the hash-matched 04C-8 app-review/dist
  with 04C-9 app-cards/dist. Browser probes covered outbound chronology,
  inbound extended visits and wide outbound endpoints. Effects 17, 28 and
  24 retained 19450, 16200 and 23100 points respectively. Each sampled
  visit kept its vertex array through early departure and released it by
  the next cruise. Progress was one throughout sampled dwell and departure.
  No browser errors were recorded.
- Inspected boards, corrected single views, wide strips and clip frames
  0, 12 and 23. Each WebP decoded to 24 distinct frames and 24 distinct
  center crops without HUD or captions. All 72 HUD countdowns matched after
  deterministic seeks with 1100 ms settling. Each of six ZIP members matched
  its retained original byte for byte. Time compression cannot establish
  real-time smoothness.
- Protected entry and exit matched 11989 hashes, 105 of 105 installed
  manifest entries, rollback data and Windows selection. No unreadable files,
  changes or development marker hits. No installation, production activation,
  owner-profile writes, fullscreen, settings changes, full-route replay,
  performance matrix or push.

[Validation and visits](remediation04-stage04c-9/numeric/validation.json) /
[Renderer and HUD samples](remediation04-stage04c-9/numeric/browser-review.json) /
[Source, bundle, ZIP and media hashes](remediation04-stage04c-9/numeric/provenance.json) /
[Protected state](remediation04-stage04c-9/numeric/protected-state.json) /
[Exact unstaged inventory](remediation04-stage04c-9/numeric/inventory.json).
At submission both indexes were empty. Universe has four paths and Screensaver has 21.

## Technical closeout

Aster inspected all boards and independently decoded the ZIP with 24 distinct
frames and 24 distinct central crops per encounter. All submitted states, arcs,
compositions and card changes stand. Source, tooling, media and ZIP hashes
matched and all six archived originals were identical.

## Native review and next recommendation

Prioritize Fermi Bubbles contrast against the stellar disc on physical displays
in ordinary viewing conditions. Keep brightness and opacity unchanged until
native review. Check E0102 optical/X-ray separation, reveal pacing, terminal
shell prominence and whether late arrivals understand the card. Check NGC 4631
halo prominence alongside reversal color separation.

Retain every earlier Stage 06 obligation, including all 04C-8 checks,
panorama, physical seams, real-time smoothness and ordinary-workload
performance. Add E0102 cyan separation and optical return, Fermi lobe
contrast above and below the plane, NGC 4631 reversal colors and disc
clearance, and readability of all revised cards. Owner-native artistic
acceptance and Stage 06 certification remain pending.

Recommend the V14 galaxy morphology family UGC 3697, NGC 5291 and NGC 6240
for separate review of warped disc, debris field and dual-nucleus framing.
Mirach/NGC 404, the dated M31 nova, Cloud-9 and specialist V16 encounters
remain outside this batch. Stage 04C-10 has not begun.
