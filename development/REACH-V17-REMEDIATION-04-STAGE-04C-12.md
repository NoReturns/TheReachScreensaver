# Reach V17 Remediation 04 Stage 04C-12

66 implemented, 66 technically accepted, 0 awaiting review, 44 remaining.
Zero production endpoint approvals. Owner-native artistic acceptance pending.

[Boards, original WebPs, ZIP and isolated Planner commands](remediation04-stage04c-12/README.md)

## Accepted checkpoint

Aster accepted all three [04C-11 compositions](REACH-V17-REMEDIATION-04-STAGE-04C-11.md)
intact, including the revised right card for Hanny's Voorwerp. Verified
source, tooling, retained media, archive digest and six archived originals.
The 63/63/0/47 checkpoint passed exact staged inventories and whitespace
checks in Universe 342910e (4 paths) and Screensaver 2dd572f (21 paths).
Both trees were clean before this batch. The interrupted destination-jump
test remains excluded and was not rerun.

## Observation evidence

Universe ReachRecipeRevisions.ts inherits the executable revision 1
demonstrations and adds three revision 2 observations to candidate-04c-11
under candidate-04c-12. CameraObservation04C12.ts and
V17SubjectMotion.subjectMotion use the existing local up axis and
V17SubjectMotionR2.v17CameraDegrees ramp, at most 18 seconds at each end.
The rate limits below are maxima. Longer budgets spread the bounded arc
across the dwell. ReachV14Stage1.reachV14ShotPose supplies the historical
shot. Offsets and aim below are outbound reference-FOV local coordinates.
Progress remains one throughout observation and at departure entry.
No physical evolution, jet animation, shader changes or new timing source.

- **Abell 3376**. ReachV14Stage2.ts, ReachV14Stage2Samples.radioRelics
  and ReachStage1View effect 37. The 43 s demonstration raises radio
  gain from 0.36 to 1 over progress 0.08-0.40. Retain the paired view
  (0.72, 0.34, 5.32), aim (0.03, 0.34), after the depth 4 close pass.
  The 1.5 degree arc at up to 0.011 degrees/s retains both curved fronts
  around the quieter galaxy field. Across 13133 points the nominal outer
  crests stay 396.7-399.8 px apart. Crest displacement from the midpoint
  of each end chord measures 117.1-130.0 and 118.9-132.3 px. The nearer
  crest stays at least 175.6 px from the reference galaxy. The left rim
  approaches the card during the close pass. No demonstrated obstruction.

- **Hercules A**. ReachV14Stage3.ts, ReachV14Stage3Samples.hercules and
  effect 39. The 45 s demonstration raises rings from 0.24 to 1 and
  other radio detail from 0.42 to 0.90 over progress 0.12-0.43.
  Keep (0.58, 0.34, 6.32), aim (0.03, 0.43). Limit the arc to 1.15
  degrees at up to 0.009 degrees/s to preserve the nested ridges on
  both sides of the optical host. 12525 points. Nominal lobe tips span
  462.4-463.3 px. Sampled all four and five rings. The smallest projected
  diameter is 62.1-62.3 px and minimum center pitch 20.2-20.4 px.
  The nearest ring center remains at least 101.2 px from the host.

- **3C 273**. ReachV14Stage3.ts, ReachV14Stage3Samples.quasar273 and
  effect 40. The 47 s demonstration suppresses simulated glare from 1
  to 0.014, nucleus to 0.32 and brings the host and optical jet to
  0.92 and 1 over progress 0.20-0.42. The brief close pass gives way
  to (0.56, 0.32, 5.08), aim (0.11, 0.29). Use the shallowest arc,
  0.8 degrees at up to 0.006 degrees/s, to retain the exposed jet
  without rotating it away from the sky plane. 10796 points. The first
  bright knot remains 189.6-191.0 px from the nucleus, the eight knot
  centers span 140.1-154.1 px and minimum pitch is 17.5-18.8 px.
  The jet stays visible in sampled views and the mask remains applied.

package-review.py feature_metrics projects nominal generator points
through actual draw matrices at seven dwell samples per encounter.
All sampled points clear the viewport and card. Projection distances
exclude random scatter and are neither photometry nor proof that each
individual knot or ring is visually resolved. All cards retain the
existing 340 px left layout. No changes to navigation, route, save
format, native host, demonstration assets or prior candidate layouts.

## Hercules A turnaround

ReachVoyageDirector.startAstronomicalApproach requires an adjacent
source. Token 176 is the final stop at index 249. The director changes
direction on arrival before the demonstration. The initial test assumed
outbound through demonstration entry. Corrected that assertion after
tracing the cruise completion branch. Production logic is unchanged.

test-reach-stage04b-3.mjs verifies outbound cruise from Hoag's Object,
Hercules A revision 2 through arrival under a restored older channel,
and inbound direction on entry. During departure the outgoing motion
retains revision 2 while timing pins l-hoag revision 1. The reverse
cruise establishes index 248. Compared leg data and camera pose after
one further second from the live, departure-restored and cruise-restored
paths for all six budgets. No synthetic arrival from beyond the route.

list-destination-jumps.mjs previously excluded the last stop.
Launch-DestinationJump.ps1 now lists only available review approaches
and New-RecipeReviewPlan rejects impossible directions. ReviewPlanSelfTest
passed 193 candidate plans including five new plans. All 250 stops
match 04C-11. No native preview launched.

## Focused validation

- TypeScript, offline package (72 files) and isolated D-H build passed.
  Vite reported external output and chunk-size advisories. Reused the
  development host. All 542 Planner bundle files match the candidate.
  Historical captures used the verified 04C-11 bundle.
- 139 identities, 236 revisions. Only these three selections changed.
  Historical recipe goldens matched 137 spatial paths and two executable
  pilots. The first recipe run hit a sandbox Git read denial. The rerun
  passed. Against 04B-5 both hashes and transit pins matched on all five
  valid approaches. The sixth record is the identical expected rejection
  for inbound Hercules A and is excluded from the successful visit count.
- 30 director visits at demonstration-only, 60, 360, 600, 1800 and
  3600 total seconds. Both joins, direct departure, progress, card,
  arc and applicable approach, observation and departure restores passed.
  Five one-hour departure frames matched through primary/follower sync.
- Headless Edge single and 3840 x 720. One vertex array per candidate
  visit, opacity 1 and catalogue hide index -1 through departure entry.
  Released by next cruise. No recorded browser errors. Reviewed boards
  and decoded frames 0, 12 and 23. Dwell HUD checks passed including
  all 72 clip frames. Each clip has 24 distinct decoded frames, center
  crops and original center crops. All six ZIP members matched originals.
- All 11989 protected hashes matched before and after. Installed manifest
  105/105. Windows selection and rollback unchanged. Zero unreadable
  files or marker hits. No installation, activation, owner profile edits,
  native fullscreen, full-route replay, performance matrix or push.

[Validation and turnaround](remediation04-stage04c-12/numeric/validation.json) /
[Browser projections](remediation04-stage04c-12/numeric/browser-review.json) /
[Provenance](remediation04-stage04c-12/numeric/provenance.json) /
[Protected state](remediation04-stage04c-12/numeric/protected-state.json) /
[Exact inventories](remediation04-stage04c-12/numeric/inventory.json) /
[Roster](remediation04-stage04c-12/numeric/roster.json)

## Review boundary

Retain every Stage 06 obligation through 04C-11, especially priority
native Fermi Bubbles contrast, NGC 1275 faint outer threads in ordinary
room lighting, the Voorwerp cavity, IC 2497 separation and right card,
Abell 1367 phase differentiation and cluster visibility. Keep prior
morphology, masking, framing, timing, physical panorama and performance
checks. Aster technically accepted all three compositions and cards intact,
including the turnaround validation and Planner correction. Five valid
directions and one expected rejection remain distinct. Aster reviewed
all boards and five frames per clip and confirmed ZIP integrity and
24 distinct decoded frames per animation.

Check Abell 3376 curvature, separation and cluster context. Prioritize
Hercules A contrast and ring definition against background galaxies
in ordinary room lighting before deciding on adjustments. Verify native
turnaround and departure continuity. Check 3C 273 sustained glare
suppression, optical jet visibility and knot definition. During 04D
consolidation produce one deduplicated Stage 06 acceptance checklist
covering all inherited encounter-specific obligations.
