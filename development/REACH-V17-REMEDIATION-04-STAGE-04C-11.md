# Reach V17 Remediation 04 Stage 04C-11

Aster technically accepted all three revision 2 compositions intact, including
Hanny's revised right card. Independent review confirmed ZIP integrity and
24 distinct decoded frames per animation.
63 implemented, 63 technically accepted, 0 awaiting review, 47 remaining.
Zero production endpoint approvals. Owner-native artistic acceptance pending.

[Comparison boards, original animations, ZIP and Planner commands](remediation04-stage04c-11/README.md)

## Accepted checkpoint

Aster accepted UGC 3697, NGC 5291 and NGC 6240 intact. The
[04C-10 report](REACH-V17-REMEDIATION-04-STAGE-04C-10.md) retains the
projection measurements and native obligations. Verified source, tooling,
bundle manifests and contents, media and all six archived originals.
The 60/60/0/50 checkpoint passed exact staged inventory and whitespace
checks in Universe a53b254 (4 paths) and Screensaver 14be2d4 (21 paths).
Both trees were clean before 04C-11.

## Authored compositions and evidence

Proven by code in Universe src/reach. ReachV14Stage1.reachV14ShotPose
interpolates the authored shots, reverses lateral camera offset inbound
and scales depth with field of view. The numbers below give outbound
terminal offsets and aim in local units at reference FOV. ReachStage1View
applies channel gains and distance fades. All three reveals persist.
Only their transitions and close camera passes are temporary.

- **NGC 1275**. ReachV14Stage3.ts and ReachV14Stage3Samples.perseus,
  44 s, effect 42, 15080 points. Twelve bundles surround the galaxy
  with two smaller galaxies in context. Warm threads rise from gain
  0.40 to 1 over progress 0.08-0.35. After the 4.12 close pass retain
  (0.65, 0.34, 5.78), aim (0.01, 0.35), visibility radius 6.1.
  The 1.5 degree arc at 0.011 degrees/s gives parallax between bowed
  bundles while keeping the host in frame. Opposing threads at 90 percent
  of their length span 410.4-412.4 px and the upper/lower pair 347.8-351.2 px.
  Individually tapered tips remain faint against the field.

- **Hanny's Voorwerp**. ReachV14Stage1.ts and ReachV14Stage1Samples.voorwerp,
  43 s, effect 33, 14931 points. Over 0.16-0.42 the green oxygen field
  rises from 0.055 to 1 and IC 2497 recedes from 1 to 0.56. Keep the
  paired view (0.50, 0.24, 4.09), aim (-0.08, 0.07), visibility radius
  4.55. A 1 degree arc at 0.008 degrees/s protects the negative space
  between the inclined disc and cloud. Host to cavity center spans
  241.9-243.4 px, nominal cavity width 53.6-56.7 px and host to northern
  knot center 170.5-179.5 px. Depth is illustrative. The card describes
  past ionization by the now-faint nucleus. No beam or active quasar added.

- **Abell 1367 orphan cloud**. ReachV14Stage2.ts and ReachV14Stage2Samples.orphan,
  42 s, effect 38, 14272 points. Progress 0.31-0.57 brings the wider
  soft X-ray cloud from 0.05 to 1 and H-alpha from 1 to 0.76. The
  3.50 close pass resolves the offset. Keep the return to (0.64, 0.28,
  4.90), aim (0.06, 0.32), visibility radius 5.3. A 1.25 degree arc at
  0.009 degrees/s keeps both phases legible against the scattered cluster
  galaxies. X-ray axis endpoints span 324.1-329.7 px and H-alpha branch
  zero 169.6-170.3 px. Midpoint separation stays 40.1-40.8 px. The
  colors are false, the environment procedural and the donor unknown.

Visual assessment uses headless Edge. The existing package-review.py
feature_metrics projects nominal generator positions through actual
draw matrices at seven dwell samples per target across outbound, extended
inbound and wide views. All tested points cleared the viewport edges
and card. These are screen distances between reference positions, not
photometry, measurements of every particle or physical sizes.

## Implementation and placement

CameraObservation04C11.ts uses the shared 18 s ramp about local up.
ReachRecipeRevisions.ts inherits revision 1 demonstrations and the full
candidate-04c-10 selection. V17SubjectMotion.subjectMotion resolves the
pinned motion. Progress remains at one through observation and departure.
No changes to shaders, geometry, anchors, navigation distances, route,
timing defaults, save contracts or native host.

The 1280 x 720 preflight left card covered part of IC 2497 at 42 and
64 percent of the demonstration. See the historical gas reveal and
the local chronology preflight in artifacts/v17-remediation04-stage04c-11/review.
Only the Voorwerp motion card uses the existing right layout in src/main.ts,
320 px single and 340 px wide. The new captures show the disc clear.
The other two keep 340 px left cards. NGC 1275 outer threads approach
the card on the close pass. No brightness or opacity adjustments.

## Focused checks

- TypeScript, offline build (72 files) and isolated D-H build passed
  after correcting the candidate type to cover V14 stages 1-3.
  Vite warned about chunk size and external output. Reused the unchanged
  development host. All 542 Planner bundle files match the candidate.
  The historical capture bundle matches the 04C-10 candidate manifest.
- 139 identities and 233 revisions. Historical recipe goldens matched
  137 spatial paths and both executable pilots. Six targeted director
  records matched the 04B-5 baseline including both hashes and transit
  pins. Across all 139 selections only the three requested IDs changed
  from channel 04C-10 to 04C-11.
- 36 director visits, both directions at demonstration-only, 60, 360,
  600, 1800 and 3600 total seconds. Both joins, direct departure,
  terminal progress, arc limits, card behavior and pinned approach,
  dwell and departure restoration passed. Six one-hour departure frames
  matched on followers. Planner ReviewPlanSelfTest passed 188 plans,
  including six new directional plans. All 250 stops match 04C-10.
  A broader destination-jump test was interrupted after unrelated preview
  cases began and is excluded from these results.
- Single and 3840 x 720 captures retained opacity 1, catalogue hide
  index -1 and one vertex array per candidate visit until departure
  entry. Released by the next cruise. No recorded browser errors.
  Reviewed boards and decoded frames 0, 12 and 23. Retained dwell HUD
  countdowns matched after 1100 ms settling, including all 72 clip frames.
  Each WebP has 24 distinct decoded frames, 24 distinct HUD-free crops
  and 24 distinct original center crops. ZIP integrity passed and all
  six members matched their retained originals byte for byte.
- All 11989 protected hashes matched. Installed manifest 105/105,
  rollback and Windows selection unchanged. No unreadable files or
  development marker hits. No installation, activation, owner profile
  edits, native fullscreen, full-route replay, performance matrix or push.

[Validation](remediation04-stage04c-11/numeric/validation.json) /
[Browser samples](remediation04-stage04c-11/numeric/browser-review.json) /
[Provenance](remediation04-stage04c-11/numeric/provenance.json) /
[Protected state](remediation04-stage04c-11/numeric/protected-state.json) /
[Exact unstaged paths](remediation04-stage04c-11/numeric/inventory.json) /
[Roster](remediation04-stage04c-11/numeric/roster.json)

## Review boundary

Retain every Stage 06 obligation through 04C-10, including priority Fermi
contrast, E0102 pacing and card comprehension, NGC 4631 halo and colors,
all morphology checks, physical seams, card readability, smooth motion
and ordinary-workload performance. Add native checks for the faintest
Perseus threads, cloud cavity and IC 2497 separation, right card, both
Abell gas phases and surrounding cluster visibility. Compressed time
samples cannot establish real-time smoothness or native artistic acceptance.

Recommend Abell 3376, Hercules A and 3C 273 for a separate extended
relics and jets review. Mirach/NGC 404, M31's dated nova, Cloud-9 and
specialist V16 remain excluded. Stage 04C-12 has not begun. Both indexes
are empty.
