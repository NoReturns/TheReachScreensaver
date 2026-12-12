# Stage 04C-20 | Remaining V13 Stage 4

Aster technically accepted all three intact. 91 implemented, 91 technically accepted, 0 awaiting
review, 19 remaining. Owner-native artistic acceptance pending. Zero
production approvals. [Boards, WebPs and Planner](remediation04-stage04c-20/README.md)
and [roster](remediation04-stage04c-20/numeric/roster.json).

Aster inspected all three boards and five frames per clip, verified the
six-member archive and 24 distinct frames per animation, and accepted
11988/11988 matches. Preserve all settles, right card, schematic velocities,
two finite cues and persistent locator with all limitations below. Use that
locator as a reference only for the AT2018cow assessment. Include sustained
apparent size and late arrival comprehension across the entire roster.

## Scope and evidence

04C-19 accepted intact at 88/88/0/22. Both staged inventories matched the
previous manifest (3 Universe and 21 Screensaver). Cached whitespace checks
passed. Local commits f2c11ac and 6878ffa respectively. Both trees clean
before this stage. [Current inventory](remediation04-stage04c-20/numeric/inventory.json).

Proven by code. ReachRecipeRevisions.ts registers only three new spatial
revision 2 copies on cumulative candidate-04c-20. V17SubjectMotion.ts
resolves CameraObservation04C20.ts. ReachVoyageDirector applies the existing
camera-local overview delta over min(24 s, dwell) and a bounded turn with
18 s ramp on the dwell clock. No new subject motion. ReachV13Stage4.ts
retains the historical shots, approach signs, scales and descriptions.
ReachV13Stage4Samples.ts and ReachStage1View.ts retain all sample builders,
observing cues and terminal gains. No changes to route, scientific anchors,
persistence, timing, rendering or accepted selection. In main.ts only
Boomerang joins the existing right-side motion card condition.

## Browser measurements

[Numeric evidence](remediation04-stage04c-20/numeric/browser-review.json).
Pixel extents below are projected sample centers, outbound at 1280 x 720.
Compared close approach, demonstration end and mid-observation. Checked
the ten-minute visit at 592 s, inbound hour and outbound 3840 x 720 as well.

- Boomerang (37 s, 2.4 degrees). Height 625 / 502 / 595. The two warm
  optical lobes span 456 px vertically and the central 490-point waist
  spans 80 x 14. The wider 11000-point blue CO interpretation spans
  388 x 595. Effect 27 raises the envelope gain from .12 to 1 by 56%.
  The description retains gas colder than the microwave background.
  False colour conveys band structure, without gas expansion. The initial
  left card covered 480 points at mid-dwell. Right placement clears by
  220 px. The lower lobe competes with the Milky Way band. Historical
  close framing clips 60 outer samples at the sampled approach.
- Circinus (39 s, 1.4 degrees). Width 705 / 475 / 598. The 6200 warped
  disc and 1300 outflow context points remain. Effect 26 reduces context
  to .36, bringing disc then outflow spots to full gain by 44% and 63%.
  The schematic microwave velocity map shows approaching blue on the
  left and receding red on the right. The 28 disc spot centers span
  242 x 24, group means 157 px apart with 66 px horizontal gap. The
  24 outflow centers span 417 x 523. Some spots blend (minimum center
  spacing 1.06 px). These are velocity cues with 52 samples per spot,
  not individually resolved objects. One historical close-pass sample
  falls outside the viewport. Settled card gap 99 px.
- FRB (38 s, 1.6 degrees). Width 769 / 401 / 626. The warm 13900-point
  globular cluster fills 626 x 491. The open 310-point marker spans
  74 x 76. Its center is 98 px from the bright core at mid-dwell and
  592 s, consistent with the authored .286 times 7 pc projected offset.
  Effect 25 presents two finite radio localization cues at progress
  .29-.56 and .64-.93, sampled near both maxima. The three 540-point
  rings return to gain .04 and original size. Open marks remain at gain 1.
  The repeater description provides no cadence. No further pulses.
  The brightest core pixels saturate. Card gap 84 px. M81 is host context
  on the card, not a resolved full-galaxy view.

The historical approach clipping remains unchanged. All sampled settled
point centers are in front, on screen and clear of the cards. Checks use
seeded float32 positions, WebGL draw matrices and recorded progress with
shader-equivalent gains and FRB ring scaling. They exclude sprite radii
and bloom. RGB samples include the background. The first two mask entries
both sample the local galaxy pass (uBoostMag and uTierFade), with current
galaxy indices 0, -1 and 19 respectively for Milky Way, none and M81.
Landmark hide is -1 throughout. No special hidePhoto or duplicate-star
cue applies in main.ts. The Milky Way cloud retains its .29 attenuation
for Boomerang. Navigation landmarks are black at absolute magnitude 65.
No HYG point within an authored radius of each reconstructed anchor.
No independent GPU star-hide reading. Catalogue ambiguity, projected
field alignments and float precision at distant anchors remain limitations.

## Focused validation

[Results](remediation04-stage04c-20/numeric/validation.json) and
[provenance](remediation04-stage04c-20/numeric/provenance.json).

- Typecheck, offline package build and isolated D-H build passed. Vite
  warned on chunk size and external output. Historical captures use the
  hash-matched 04C-19 bundle. Reused the isolated 04C-19 host with a fresh
  542-file web bundle matching the final review build. ReviewPlanSelfTest
  passed 243 candidate plans plus accepted and rejection paths.
- test-reach-recipes.mjs passed the 3b946ea golden, 137 spatial recipes,
  139 identities and 261 revisions. test-reach-stage04b-3.mjs passed
  cumulative isolation, 36 directional visits (demo only, 60, 360, 600,
  1800 and 3600 s), joins, restored settling, departure and six matched
  follower frames. These checks preceded the card-only adjustment.
- Final headless runs checked both directions, card placement, draw
  counts, effects, depth and VAO release by cruise. Reviewed three boards
  and sampled animation frames 0, 3, 9, 16 and 23. Each clip has 24 distinct
  decoded images, center crops and matching countdowns. Six ZIP members
  passed CRC and byte comparison. Deterministic time samples cannot
  establish native smoothness or continuous viewing value.
- No interrupted jump test, full replay, performance matrix, native launch,
  installation, production activation, settings changes or remote writes.

## Protected state

[Single closing check](remediation04-stage04c-20/numeric/protected-state.json).
11988 of 11988 paths and hashes match 04C-19, including owner settings,
rollback and profile files. Installed manifest 105/105. Windows selection
unchanged. No locks, unreadable files or development marker hits.
Two sampled headless Edge roots used separate stage profiles. No Reach
host in that sample. Earlier semantic production journey verification
remains open before promotion.

## Carry-forward

Retain every inherited obligation in the single deduplicated Stage 06
checklist required at 04D. Keep the camera-bound floating-point assertion
audit and information-card consolidation, separating navigation and
presentation distances. No refactor. Keep Stage 05 Halley irregular-body
modernization assessment.

Prioritize Fermi Bubbles, Hercules A and Sagittarius stream contrast,
LL Pegasi and Pa 30 sustained size, and AT2018cow after its decline.
Assess 5-10 minute value for late arrivals and whether an existing
annotation could mark the historical site without increasing brightness.
Assessment only. Check cow host prominence and close card clearance,
Holmberg II X-1 central blending, radio knots and optical filaments,
AT2022cmc jet base, orientation, distal extent and background contrast.

For both batches check short budgets, settling continuity, departure
reframing, native contrast, card readability, 5-10 minute prominence and
panorama seams in both directions. Add Boomerang waist and lobe distinction,
outer CO visibility against the plane and right card, Circinus warp,
group separation, muted outflow and spot blending, and FRB late locator
visibility, core saturation, host clarity and residual ring contrast.
Review historical close edge clipping and field confusion.

Recommend five shared reachV14ShotPose subjects together next. Quipu,
Bullet Cluster, NGC 1052-DF2, J0313-1806 and Cloud-9 use the V14 Stage 1,
4, 3 and V15 Stage 1 batch pose paths. Preserve their separate survey,
band and environmental conventions. Recommendation only. No 04C-21 work.
