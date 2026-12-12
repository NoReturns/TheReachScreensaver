# Stage 04C-23 | Field transitions and host identity

**103 implemented / 103 technically accepted / 0 awaiting review / 7 remaining.**
Aster accepted all four intact. Owner-native artistic acceptance pending.
Semantic journey verification open. Zero production endpoint approvals.

[Review boards, WebPs and Planner commands](remediation04-stage04c-23/README.md)
| [Roster](remediation04-stage04c-23/numeric/roster.json)
| [Inventory](remediation04-stage04c-23/numeric/inventory.json)

Aster accepted [04C-22](REACH-V17-REMEDIATION-04-STAGE-04C-22.md)
intact at 99/99/0/11. Universe 31d4005 and Screensaver 8725d7e
matched the submitted 4 and 23 paths. Cached whitespace and staged
roadmap counts passed. Both trees were clean before implementation.
No corrective work or rerun for 04C-22. Both indexes remain empty.

## Implementation

Proven by code. ReachRecipeRevisions.ts registers four spatial @2
candidates over candidate-04c-22. V17SubjectMotion.subjectMotion
resolves CameraObservation04C23.ts. Each retains the @1 demonstration
and settles once in camera-local presentation radii during the first
min(24 s, dwell) on the existing ReachVoyageDirector clock. The bounded
turn ramps for up to 18 s. No new motion of the subjects, physical
rescaling, renderer, card layout, navigation, migration, save, reset or
native runtime changes. No additional clock or repeating transient.

Subject | Demo seconds | Turn cap degrees | Entry range | Settled range
--- | --- | --- | --- | ---
M31N 2008-12a | 28 | 1.8 | 3.806 | 2.813
SN 1885A | 34 | 1.2 | 3.978 | 2.371
NGC 404 | 34 | 1.8 | 4.285 | 2.847
Milky Way | 58 | 1.2 | 3.930 | 3.881

Ranges are measured outbound WebGL center lengths in presentation radii
at 0.1 s into dwell and mid-dwell in a 360 s visit. All four use fixed
historical navigation anchors. The Milky Way shift changes height and
range slightly while retaining the exterior view.

## Independent field evidence

[Browser frames and measurements](remediation04-stage04c-23/numeric/browser-review.json)
| [Milky Way catalogue geometry](remediation04-stage04c-23/numeric/regions.json)

Headless Edge, 1280 x 720 and a 3840 x 720 wide viewport. Inspected
the demonstration, sustained view, late inbound and wide compositions.
All identity samples include a 109401-point HYG pass with hide 0 and
target -1. Star, galaxy, cloud and landmark uniforms come from separate
draws. Hide indices establish draw settings only. RGB values are mean
display bytes across channels, including field light.

### M31N 2008-12a

ReachV12Stage1.reachV12Pose and ReachStage1View effect 10 retain the
single illustrated flash. The 9361 positions from recurrentNova include
7400 shell samples and 160 flash samples. At 34, 46.5 and 66 percent
of the demonstration the 12 px square at the projected flash averaged
2.9, 208.4 and 2.9. At 180 s into dwell it averaged 3.6. The red shell
remained visible. Layer opacity at entry was .971 from the 3.5-radius
distance fade and reached 1. M31 sprite hide 1, nearest cloud fade 1,
landmark hide -1 and second star -1. The field remains prominent
inbound. Assess the faint rim near the card and whether a late viewer
understands the absent flash.

### SN 1885A

ReachV13Stage2.reachV13Stage2Pose retains the bulge view. Effect 20
mixes schematic calcium and iron over 49 to 57 percent.
reachSn1885Band switches the card at 53 percent. The shader attenuates
background rays at the ejecta plane. The 24900-point sn1885 field
includes 1100 foreground points. At 45, 53 and 62 percent a 100 px
square at the projected silhouette averaged 5.7, 9.7 and 13.4.
At 180 s into dwell the iron view averaged 13.8 against two flanks of
14.1 and 26.1. The left flank is close in brightness. Check contrast
and confusion with field stars. M31 sprite hide 1, nearest cloud fade
.03, second star -1 and landmark hide 24. main.ts selects l-sandr
for suppression. No inference of total masking.

### NGC 404 (Mirach's Ghost)

ReachV12Stage4.reachV12Stage4Pose retains the near-Solar opening,
logarithmic flight and final orbit. Effect 15 uses the separate
MIRACH_PC foreground vector and initial 48x angular magnification.
At 8 and 22 percent the foreground was 60.8 pc away and the projected
separation was 80 and 100 px. HYG second index 5012 was selected
for the duplicate while the source cue faded. At 26 percent it was
-1 and the foreground exceeded 309000 pc. Galaxy hide changed from
0 to -1. Landmark hide stayed -1. The 15802-position buffer remained
stable. Check the brief separation beside the left card and the
resolved galaxy against the crowded return field.

### Milky Way

ReachV16Stage2.milkyWayPose rises with opposite azimuth signs.
The outbound camera height measured 56126 pc on entry and 52578 pc
after settling, distinct from the central navigation distance.
ReachStage1View.update eases the exterior in over .94 to 2.36 radii.
At 8 percent no exterior draw was present. At 25, 36 and 46 percent
the measured exterior and matching local cloud pairs were .145/.855,
.575/.425 and .955/.045. Their sums matched 1 within 1e-6. At 60
percent the exterior was fully opaque. Sprite hide 0 during sampled
rise changed to -1 at the terminal sample. Landmark and second star
indices stayed -1. Check residual catalogue confusion in the wide view.

regions.mjs regenerated the seeded ReachV16Stage2Samples.milkyWay
geometry with the fixture galaxy model. The FNV-1a fingerprint of
96823 float32 positions matched the bound WebGL buffer. All 30 region
centers were in frame in sampled dwell views. The first 67 points
of each 92-point patch averaged within .00253 radii of its catalogue
position in model coordinates. This tests registration, not individual
visibility or the physical extent of the illustrative knots.

main.ts projects the unresolved Solar origin. UI.updateReachInfo
places the Earth locator and fades it near the edge. Reprojection
from the catalogue camera and live draw matrices matched its DOM
anchor within .01 px on sampled exterior frames with the locator,
including inbound and wide dwell. The label was absent at outbound
departure. Check native label clearance and arm contrast.

## Validation and protection

[Validation](remediation04-stage04c-23/numeric/validation.json)
| [Provenance](remediation04-stage04c-23/numeric/provenance.json)
| [Protection](remediation04-stage04c-23/numeric/protected-state.json)

- Typecheck, isolated D-H build and fresh offline package-mode build
  passed with Vite chunk warnings. Reused isolated host assembly.
  Checkpoint manifest matched 542 files. Candidate 542, offline 72.
  Planner self-test passed 267 candidate plans and rejection checks.
- test-reach-recipes.mjs passed 137 historical spatial checks, 139
  identities and 273 revisions. All eight director-golden-r behavior
  hashes matched 3b946ea. Raw hashes differ under transit pinning.
  Cruise is now 1 and departure 1 or null, previously both null.
- test-reach-stage04b-3.mjs passed 48 visits in both directions at
  demo only, 60, 360, 600, 1800 and 3600 s. Checked cumulative isolation,
  eight historical pose samples per direction at maximum budget, restore,
  partitioning, phase transitions and eight matched departure followers.
  Two initial Milky Way joins exceeded the generic relative threshold.
  At 100 microseconds before demo end the rise still moved 2.24e-6
  relative to the endpoint. Compared that sample to @1 and checked
  the join at 10 microseconds. In the two-second dwell the final 10 ms
  carried 1.05e-5 relative travel. Checked the predicted smoothstep
  residual within 1e-7 radii and the join from 1 ms. Unchanged pose
  tolerances. No runtime correction. Assess this short settle natively.
- Four boards and four 24-frame WebPs. Deterministic seeks at 10 s
  intervals, countdown and distinct center checks, decoded frames and
  ZIP byte comparison passed. These compress the observation and do
  not establish real-time smoothness or physical panorama seams.
- Opening and closing checks matched all 11990 files and Windows
  selection. Installed 105/105, no unreadable files or marker hits.
  Two sampled headless roots used separate stage-local profiles.
  No remaining stage processes observed. No native fullscreen run,
  performance matrix, full replay, install, production promotion or push.

## Aster disposition

Retain all checks below. Preserve the persistent M31N shell contrast
and late-arrival comprehension without replaying the historical flash.
Prioritize sustained SN 1885A silhouette contrast and field confusion
in Stage 06. Absorption defines this view. Retain NGC 404 foreground
separation, catalogue duplication, crowded-field distinction and late
arrival comprehension. Prioritize sustained Milky Way apparent size
and exterior composition in Stage 06. The historical demonstration is
visually stronger than the hold. Retain spiral-arm contrast, Earth
locator clearance, catalogue registration and replacement fades.
Aster accepted both timing-join treatments above. Include both cases
in the mandatory 04D camera-bound assertion audit and verify the short
settle natively. No corrective implementation or additional runs.

## Carry-forward

Retain every [04C-22 and inherited obligation](REACH-V17-REMEDIATION-04-STAGE-04C-22.md#carry-forward),
including the mandatory deduplicated 04D checklist for 06, camera
bound audit, distance clarity and Stage 05 Halley assessment. Preserve
PDS 70 sustained planet and compact dust visibility, partial coverage
and late-arrival comprehension. Check Slug secondary branch contrast,
filament continuity and background separation. Check individual J1531
clusters, thread contrast and catalogue confusion. Check narrowed cards
natively and quiet holds roster-wide over five-to-ten-minute observations.
No unsupported motion or arbitrary physical-body enlargement.

Add the four subject checks above, settling and departure continuity,
short budgets, long-hold prominence, field transitions, card overlap
and physical seams both ways. Keep semantic journey verification open.
The endorsed next four are Dragon Arc, Einstein Zigzag, 3C 236 and
3C 279. Then Arrokoth, AR Scorpii and NGC 300 ULX-1. Preserve the
independent specialist checks in the 04C-22 sequence. 04C-24 follows checkpointing.
