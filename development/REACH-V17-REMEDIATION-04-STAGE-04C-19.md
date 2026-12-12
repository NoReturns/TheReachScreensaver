# Stage 04C-19 | V15 Stage 3

Aster technical acceptance. 88 implemented, 88 technically accepted, 0 awaiting
review and 22 remaining. Owner-native acceptance pending. Zero production
approvals. [Boards, animated WebPs and Planner](remediation04-stage04c-19/README.md)
and [roster](remediation04-stage04c-19/numeric/roster.json).

Aster independently verified all boards, five frames per animation, 24 distinct
frames per clip and all six archive members. Accepted intact, including card
placements, bounded settling, corrected short probe with unchanged tolerances,
finite decline, documented limitations and protected-state evidence.

## Checkpoint and implementation

04C-18 accepted intact. Verified exact inventories (4 Universe, 20 host)
and staged whitespace before local commits 8b6c38b and fcaf58e respectively.
Both status outputs empty before 04C-19. See the new unstaged
[inventory](remediation04-stage04c-19/numeric/inventory.json).

Proven by code. ReachRecipeRevisions.ts adds three revision 2 copies of
revision 1 with encounter-motion observations on cumulative candidate-04c-19.
V17SubjectMotion.ts resolves CameraObservation04C19.ts through subjectMotion.
ReachVoyageDirector uses the existing overview delta, camera axis and dwell
clock. A smooth settle takes up to 24 s, then leaves the bounded orbit
to continue. No change to card side, shot tables, physical state, bands,
navigation, timing, production selection, persistence or renderer.

ReachV15Stage3.ts supplies the shot paths, labels and approximate scene radii.
ReachV15Stage3Samples.ts and ReachStage1View.ts use fixed samples with finite
progress-based gains. None supplies evidence for ongoing subject animation.
Only the camera moves after the reveal. Rejected the first axial approach
because the subjects sat low near the HUD. Centered closer compositions
retained the spatial context in both directions.

## Measured browser evidence

[Measurements](remediation04-stage04c-19/numeric/browser-review.json).
Outbound 1280 x 720, projected point-center width in pixels at sampled close
approach, historical end just before dwell and settled mid-dwell, respectively.

- Holmberg II X-1 (39 s, 2.4 degrees), 544 / 327 / 512. holmberg builds
  6969 optical filament samples and 1816 radio and source cues. Effect 51
  reveals the three cyan components once against the optical field.
  Adjacent knot centers separate by 101 and 124 px. Central peak RGB
  235/242/243. The warm unresolved X-ray source cue lies within 0.8 px
  of the central radio knot and blends with it. Enlarged radio spacing is
  illustrative. The components do not depict resolved bodies.
- AT2022cmc (40 s, 1.2 degrees), 592 / 339 / 583. beamedTde retains the
  unresolved core and one-sided taper. Source to nominal jet tip spans
  522 px at 18 degrees up to the right, about 531 px on the long inbound
  sample. The bright base (202/206/212) merges with the jet. The distal
  signal is faint. Effect 50 ends at 0.32 for the compact channel and
  0.61 for the jet. Perspective and overlapping samples can change
  apparent brightness without a luminosity change. No precession or
  recurrent flare. Retain the historical redshift 1.193 schematic.
- AT2018cow (39 s, 2 degrees), 424 / 279 / 470. cow keeps 11560 host
  points and 162 transient cues. Effect 49 declines once to about 0.038
  of its initial gain. No restart. At 592 s the transient is 164 px
  down and right of the nucleus. Local RGB peaks 75/79/81 versus
  243/239/230 at the nucleus. The early transient reached 238/240/243.
  The terminal site is hard to identify unaided among field points.
  At five to ten minutes the inclined host and its knots sustain a
  meaningful environmental view, but the transient alone is a weak
  long-duration subject. Keep the finite historical ending. Prioritize
  native visibility with the card and check late-arriving viewers.
  Assess only whether existing annotations could locate the historical site
  without altering physical brightness. No locator implementation authorized.

Projected the original seeded float32 geometry through actual WebGL draw
matrices in single and 3840 x 720 wide views. Checked counts, shader IDs,
positive depth, viewport and card clearance. Sampled dwell gaps exceed
156 / 109 / 73 px respectively. The early cow close pass has only about
8 px clearance. Measurements exclude sprite footprints and bloom. RGB
figures are per-channel maxima in 7 x 7 neighborhoods, including background,
not isolated photometry. Star, galaxy and landmark hide indices all read
-1. No special hidePhoto applies. Navigation landmarks are black at absolute
magnitude 65. No HYG point within a scene radius of the reconstructed
centers. Projected alignments, procedural clutter and alternate catalogue
identities remain possible. Point VAOs released by next cruise.

## Focused checks

[Validation](remediation04-stage04c-19/numeric/validation.json) and
[provenance](remediation04-stage04c-19/numeric/provenance.json).

- Typecheck, offline build and isolated D-H build passed after correcting
  the intermediate channel constant. Vite warned about chunk size and
  external output. Revision 1 used the hash-matched 04C-18 review bundle.
  Final Planner and browser manifests match across 542 files.
- test-reach-recipes.mjs passed the 3b946ea golden, 137 spatial recipes,
  139 identities and 258 revisions. test-reach-stage04b-3.mjs passed
  cumulative selection, 36 visits across both directions, demonstration
  only, 60, 360, 600, 1800 and 3600 s, phase joins, settling restoration,
  departure and six follower frames. For this batch the settling probe
  uses the earlier of 12 s and quarter dwell. The original probe exceeded
  half of short dwells, comparing different times. Pose tolerances unchanged.
- Planner ReviewPlanSelfTest passed 237 candidate plans plus accepted and
  rejection checks. Reviewed all boards, animation crops at frames 0, 3,
  9, 16 and 23 and the ten-minute cow endpoint. Three clips each have 24
  distinct decoded frames, distinct center crops and verified countdowns.
  ZIP CRC and six source files match. These are deterministic samples.
- No interrupted jump test, full replay, performance matrix, native launch,
  deployment, owner edits, Windows settings changes or remote writes.

## Protected state

[Closing check](remediation04-stage04c-19/numeric/protected-state.json)
against 04C-18. Two sampled headless Edge roots used separate stage
profiles. No Reach host in that sample. No attribution of individual writes.
105/105 installed matches. Rollback files, configuration and Windows
selection unchanged. No unreadable files or development marker hits.
All 43 differences in mutable profile/log paths. One in-memory decode
of closing-hash-matched tables and journal matched installation hashes
for V1 and V9 through V16. V17 advanced from 40002 to 40041, Infinity
Galaxy to Sunburst cruise, completed km from 1.2939326958581106e24 to
1.5195908797780214e24, zero round trips. Consistent with progression.
Earlier semantic journey verification remains open before promotion.

## Carry-forward

Retain every inherited Stage 06 item, especially Fermi Bubbles, Hercules A
and Sagittarius stream contrast. For LL Pegasi and Pa 30 prioritize sustained
size versus close approaches, plus the detailed 04C-18 structure, card,
obstruction, panorama, motion and departure checks. For this batch check
both approaches, short settles, native contrast, physical panorama seams,
smoothness, card readability, sustained size, field confusion and departure
reframing. Check Holmberg central blending, outer knot prominence and optical
filaments, AT2022cmc base separation, orientation and faint jet extent,
and AT2018cow terminal visibility, host context, close-pass card margin
and five-to-ten-minute value. Carry all into the mandatory single deduplicated
04D checklist for Stage 06. Audit camera-bound floating-point assertions.
Keep navigation and presentation scales distinct on cards, including
LL Pegasi 1220/1040 pc and Pa 30 about 2460/2300 pc respectively.
Retain Stage 05 Halley irregular-body assessment.

Recommend the three remaining ReachV13Stage4.ts subjects together next.
Boomerang Nebula, Circinus Water Masers and FRB 20200120E share shot and
axis infrastructure. Preserve their different observing conventions.
Recommendation only. No 04C-20 work started.
