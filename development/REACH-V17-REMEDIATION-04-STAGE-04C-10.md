# Reach V17 Remediation 04 Stage 04C-10

Aster technically accepted all three revision 2 candidates on candidate-04c-10.
60 implemented, 60 technically accepted, 0 awaiting review, 50 remaining.
Aster independently inspected the boards, verified the ZIP and decoded
24 distinct frames and central crops per clip. Retain the projections below
and every submitted composition, arc, geometry, effect and card unchanged.
Production endpoint approvals remain zero. Owner-native acceptance is open.

[Boards, original WebPs, ZIP and isolated Planner commands](remediation04-stage04c-10/README.md)

## Checkpoint and scope

Aster accepted all three V13 candidates intact. The [04C-9 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-9.md)
retains the submitted views and all native obligations. The 57/57/0/53
checkpoint matched source, tooling, media and all six archived originals.
Staged inventories matched exactly and passed cached whitespace checks.
Universe 1c4f750 (4 paths) and Screensaver 3d43bd4 (21 paths) were clean
before starting V14.

## Terminal compositions and camera assessment

Proven by code in Universe src/reach. ReachV14Stage4.ts supplies the cards,
shots and reachV14Stage4Pose. ReachV14Stage1.reachV14ShotPose mirrors the
lateral camera offset inbound and scales depth by field of view. The three
views use the ordinary shot path. ReachV14Stage4Samples.ts supplies the
procedural geometry. ReachStage1View.ts supplies the distance fade and
effect gains. Numbers below are local framing units and shader gains.

- **UGC 3697** (45 s, warp, effect 46, 14450 points). The cubic stellar
  midplane bends in opposite directions. The wider asymmetric hydrogen
  layer rises from 0.02 to 0.95 over progress 0.28-0.61. Keep the near-edge-on
  return at depth 6.62, inside visibility radius 7. A 1 degree arc at
  0.008 degrees/s gives slight gas parallax without flattening the bends.
  Projected stellar midplane samples at x = +/-1.45 span 342-344 px with
  70-75 px vertical separation and the center between them. Outer gas is
  faint in the original and remains so.
- **NGC 5291** (48 s, tidalDwarfs, effect 47, 8900 points). The closer
  northern view gives way to the host, Seashell companion and seven detached
  condensations at depth 5.74, visibility radius 6.2. Both groups finish at
  gain 1 while diffuse debris recedes from 0.75 to 0.39. Retain the gaps.
  A 1.5 degree arc at 0.011 degrees/s gives the clearest relative depth cue
  of the three without merging the groups. Principal north/south centers
  stayed 175.5-177.4 px apart, nearest knot centers at least 42.4 px and
  host/Seashell centers over 71 px apart. Diffuse material remains subtle.
- **NGC 6240** (48 s, merger, effect 43, 16496 points). Two fixed nuclei
  emerge over progress 0.16-0.44. Shocked gas rises over 0.51-0.73.
  Keep the pullback to depth 5.72, visibility radius 6.1, nuclei at gains
  1 and 0.95, diffuse gas at 1 and the dusty optical component attenuated.
  A 1 degree arc at 0.008 degrees/s adds modest depth to the surrounding
  merger. Nuclear separation stays 91.1-93.9 px. The historical close shot
  crowds the lower edge with the outer tail. The terminal view restores
  context. The existing representative waypoint and encounter distance
  remain separate from the descriptive distance.

These are visual judgments from headless Edge. package-review.py feature_metrics
projects authored positions with the actual draw matrices at seven dwell
samples per target across outbound, extended inbound and wide views.
Centers were on screen and clear of the card. This samples defining features,
without claiming every particle is visible. The motion is deliberately small.

## Implementation and review

CameraObservation04C10.ts uses the shared 18 s ramp and authored up axis.
ReachRecipeRevisions.ts inherits revision 1 demonstrations and cumulative
04C-9 selection. V17SubjectMotion.subjectMotion resolves pinned definitions.
The existing director holds progress at one through observation and departure.
Geometry, effects, masks, route, anchors, distance, save and host contracts
are unchanged. No additional animation clock or morphology system.

At 1280 x 720 the left card encroached on the UGC 3697 gas at 64 percent
and obscured part of the NGC 6240 merger. See the local chronology preflight
captures under artifacts/v17-remediation04-stage04c-10/review. Only these
two motion cards use the existing right layout in src/main.ts at 320 px.
NGC 5291 retains its 340 px left card. All wide cards are 340 px.
The View row identifies the illustration or false color.

## Focused validation

- TypeScript, offline package (72 files) and isolated D-H build passed.
  Vite advised on chunk size and external output. Reused the unchanged
  development host. All 542 Planner bundle files match the candidate.
  The historical bundle matches the 04C-9 candidate manifest.
- 139 identities, 230 revisions. Historical goldens matched 137 spatial
  paths and two executable pilots. director-golden-r matched six 04B-5
  records including transit pins and both sequence and behavior hashes.
- 36 visits covered both directions at demo-only, 60, 360, 600, 1800 and
  3600 total seconds. Both joins, direct departure, card and progress,
  arc limits, cumulative selection and pinned approach, dwell and departure
  restoration passed. Six one-hour departure frames matched on followers.
  Planner passed 182 plans including six new directional plans. Stop list
  unchanged from 04C-9.
- Outbound chronology, extended inbound and 3840 x 720 endpoints retained
  opacity 1 and catalogue hide index -1. Each visit kept one vertex array
  through departure entry and released it by the next cruise. No recorded
  browser errors. Inspected boards, single and wide views and frames 0,
  12 and 23. All retained dwell countdowns agreed, including 72 clip frames
  after 1100 ms settling. Each clip had 24 unique decoded frames, 24 unique
  HUD-free crops and 24 unique source crops. Six ZIP members matched the
  retained originals byte for byte.
- All 11989 protected hashes matched including rollback, installed manifest
  105/105, unchanged Windows selection, zero unreadable files or marker hits.
  No installation, activation, settings or profile edits, native fullscreen,
  full-route replay, performance matrix or remote writes.

[Validation](remediation04-stage04c-10/numeric/validation.json) /
[Browser samples](remediation04-stage04c-10/numeric/browser-review.json) /
[Provenance](remediation04-stage04c-10/numeric/provenance.json) /
[Protected state](remediation04-stage04c-10/numeric/protected-state.json) /
[Exact unstaged paths](remediation04-stage04c-10/numeric/inventory.json) /
[Roster](remediation04-stage04c-10/numeric/roster.json)

## Review boundary

All prior Stage 06 obligations remain, especially native Fermi contrast
under ordinary viewing conditions, E0102 pacing and late card comprehension,
NGC 4631 colors and halo, revised card readability, physical panorama seams,
real-time smoothness and ordinary-workload performance. Add native checks
for UGC 3697 warped disc recognition and faint outer hydrogen, NGC 5291
diffuse debris, detached condensation separation and host versus companion,
NGC 6240 dual nuclei, shocked gas prominence and merger clearance. Check
right card placement and readability and extended structures at physical
panorama seams. Defer any brightness, opacity or prominence changes until
native evidence warrants them. Compressed clips cannot certify native motion.

Recommend V14 extended gas structures (NGC 1275, Hanny's Voorwerp and
Abell 1367 orphan cloud) for separate assessment. Mirach/NGC 404, M31's
dated nova, Cloud-9 and specialist V16 remain excluded. Stage 04C-11 has
not begun. The inventory records the pre-checkpoint review state.
