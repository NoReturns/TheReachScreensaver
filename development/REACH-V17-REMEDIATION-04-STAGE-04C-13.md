# Reach V17 Remediation 04 Stage 04C-13

68 implemented, 68 technically accepted, 0 awaiting review, 42 remaining.
Owner-native artistic acceptance pending. Zero production endpoint approvals.

[Comparison boards, original WebPs, ZIP and Planner commands](remediation04-stage04c-13/README.md)

## Accepted checkpoint

Aster technically accepted [04C-12](REACH-V17-REMEDIATION-04-STAGE-04C-12.md)
intact, including cards, turnaround verification and Planner correction.
Five valid approaches passed. The impossible inbound Hercules A approach
was an expected rejection. The missing local ZIP was reconstructed from
the six retained originals and matched the submitted SHA-256 exactly.
Verified source, tooling, media, ZIP members, staged paths and whitespace.
Universe 8dffed7 (3 files) and Screensaver 1f7b95f (23 files) were both
clean before this work. The roster at that checkpoint was 66/66/0/44.

## Selected family

The canonical remaining roster contains two V14 Stage 2 gravitational
lens fields. Both use ReachV14Stage2.reachV14Stage2Pose, the shared
reachV14ShotPose interpolator, ReachV14Stage2Samples and the point
effects in ReachStage1View. Both navigate to the foreground lens while
presenting more distant source images. This permits one focused check
of lens versus source identity, projected spacing and terminal framing.
Later V16 lenses use different presentation code and are outside this batch.

ReachRecipeRevisions.ts adds two revision 2 entries to the cumulative
candidate-04c-13 channel. The revision 1 demonstration definitions are
inherited unchanged. V17SubjectMotion.subjectMotion resolves the pinned
CameraObservation04C13.ts definition. V17SubjectMotionR2.v17CameraDegrees
spreads a limited local-up arc across the dwell with ramps of at most
18 seconds. Progress stays at one through observation and departure entry.
No animated lens motion, added brightness cycles or source evolution.
No change to shaders, point sets, navigation geometry, route, timing
defaults, saves, production approvals, previous candidates or native host.

## Composition and measurements

The coordinates below are the authored outbound terminal offset and aim
at reference FOV. Inbound reverses the lateral offset. In package-review.py,
feature_metrics projects the generator's nominal positions using actual
draw matrices for seven dwell samples per target at 1280 x 720 and
3840 x 720. Projected points cleared viewport edges and the cards.
Both retain the existing left 340 px layout. No obstruction was evident
in the reviewed captures. These are screen distances, not physical sizes
or proof of individual feature contrast on a monitor.

### Einstein Cross

Token 169, 40 seconds. ReachLensAstronomy records lens and source
redshifts 0.0394 and 1.695. ReachV14Stage2Samples.einstein builds the
foreground spiral and soft nucleus separately from the four quasar images
at the existing measured offsets. Effect 35 retains its historical
channel-dependent cosine through demonstration, then holds its final
values. The close pass at progress 0.55 uses depth 3.68. Keep the return
to (0.24, 0.13, 5.24), aim (0.02, 0.37), visibility radius 6.6.
The tighter 0.4 degree limit at up to 0.003 degrees/s minimizes projection
changes across the measured arrangement while retaining the galaxy field.

10012 points. Each sampled frame retains one quasar image in each
quadrant around the nucleus. Minimum image spacing is 151.25-151.86 px,
maximum span 271.31-272.33 px, nearest image to nucleus 112.16-112.71 px.
The diffuse foreground spiral remains faint around its warmer center.

### Sunburst Arc

Token 172, 48 seconds. The lens and source redshifts in ReachLensAstronomy
are 0.443 and 2.3703. The cluster X-ray centroid represents the navigation
plane. ReachV14Stage2Samples.sunburst keeps three arc groups and the
southwestern counterarc around the cluster. The 6/4/1/1 principal knots
retain their two weaker companions and alternating parity. Effect 36 raises
the main knot gain from 0.72 to 1 over progress 0.08-0.36, then counterarc
gain from 0.14 to 1 over 0.40-0.68. Keep the wider return to (0.37, 0.21,
6.40), aim (-0.04, 0.55), visibility radius 6.9. A 0.7 degree limit at up
to 0.005 degrees/s retains the separated counterimage and cluster context.

16499 points. Main chord 167.50-167.66 px, counterarc chord 48.20-49.25 px,
principal knot spacing at least 19.46 px. The counterarc knot remains
158.92-160.14 px from the central reference galaxy. Minimum companion
spacing is only 4.75-4.85 px. Check fine definition on native displays.

## Focused checks

- TypeScript, offline build (72 files) and isolated D-H build passed.
  Vite warned about chunk size and external output. Reused the existing
  development host. All 542 Planner files match the review web bundle.
  Historical capture bundle matches the 04C-12 candidate manifest.
- 139 identities, 238 revisions, two changed channel selections.
  Historical goldens matched 137 spatial paths and two executable pilots.
  All four valid directional records matched the 04B-5 director baseline
  including both hashes and transit pins. Planner ReviewPlanSelfTest
  passed 197 plans. All 250 stops match 04C-12.
- test-reach-stage04b-3.mjs checks foreground plane and both redshifts,
  24 visits in both directions at demonstration-only, 60, 360, 600,
  1800 and 3600 total seconds. Both joins, immediate departure, terminal
  progress, card, arc and applicable approach, dwell and departure
  restores passed. Four one-hour departure frames matched on followers.
  The initial strict upper-bound check saw 0.4000000000000001 degrees
  at 3600 s. The final multiply and divide round up by one representable
  step. The lens test now compares the computed end angle to the expected
  ramp-limited travel within relative Number.EPSILON. Camera code unchanged.
- Isolated headless Edge. No recorded errors. One vertex array per
  candidate visit through departure entry, released by next cruise.
  Opacity 1, catalogue hide index -1. Dwell HUD countdowns matched,
  including 48 clip frames. Reviewed both boards and decoded frames
  0, 6, 12, 18 and 23 per WebP. Each animation has 24 distinct decoded
  frames, HUD-free center crops and source center crops. ZIP integrity
  passed and all four members matched retained originals byte for byte.
- All 11989 protected hashes matched. Installed manifest 105/105.
  No unreadable files, development marker hits, profile, rollback or
  Windows selection changes. Exact unstaged inventories cover three
  Universe and 19 Screensaver paths. Both indexes are empty.
- The previously interrupted destination-jump test remains excluded.
  No full-route replay, broad performance matrix, native fullscreen,
  push, installation, production activation or Windows settings changes.

[Validation](remediation04-stage04c-13/numeric/validation.json) /
[Browser projections](remediation04-stage04c-13/numeric/browser-review.json) /
[Provenance](remediation04-stage04c-13/numeric/provenance.json) /
[Protected state](remediation04-stage04c-13/numeric/protected-state.json) /
[Exact inventories](remediation04-stage04c-13/numeric/inventory.json) /
[Roster](remediation04-stage04c-13/numeric/roster.json)

## Review boundary

Retain every Stage 06 obligation through 04C-12. Priority native Fermi
Bubbles contrast and Hercules A contrast and internal ring definition
remain open. Inspect under ordinary room lighting before considering
changes. Check Hercules A turnaround and departure continuity, Abell 3376
curvature, separation and cluster context, 3C 273 sustained glare suppression,
optical jet and knot definition. Retain NGC 1275 outer filaments, Voorwerp
cavity, IC 2497 separation and right card, Abell 1367 gas phases and cluster,
all prior morphology, masking, framing, physical panorama, motion and
ordinary-workload performance checks. Add Cross nucleus and image separation,
faint spiral visibility, Sunburst companion detail, counterarc and cluster
contrast. Compressed headless samples cannot establish native acceptance.
During 04D consolidation produce a single deduplicated Stage 06 acceptance
checklist containing all inherited encounter-specific obligations.

Recommend the V17 Stage 1 band comparisons, Barnard 68 and the Radio Arc.
Both use reachV17BandMix and reachV17ViewLabel with a temporary alternate
band and a return to their original view. Review the visible and radio
endpoints together. At submission, 04C-14 had not begun.

## Aster technical acceptance

Aster accepted both encounters as submitted, including card placement,
bounded arcs and the lens-only floating-point assertion correction.
Aster reviewed both boards and five frames per clip and confirmed ZIP
integrity and 24 distinct decoded frames per animation. No camera changes.
Carry all native checks above into the consolidated 04D checklist.
