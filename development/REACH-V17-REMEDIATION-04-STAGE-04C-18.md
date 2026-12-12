# Stage 04C-18 | V17 fine circumstellar structures

Aster technical acceptance. 85 implemented, 85 technically accepted, 0 awaiting
review and 25 remaining. Owner-native artistic acceptance pending. Zero
production endpoint approvals. Both compositions accepted intact, including the
reported protected-state evidence and limitations. Aster checked both boards,
five samples per animation, all four archive members and 24 distinct frames
per WebP. Prioritize sustained size against close approaches at 5-10 minutes
in Stage 06. Keep spiral continuity and departure continuity on the checklist.

[Comparison boards, original WebPs and Planner commands](remediation04-stage04c-18/README.md)
and [roster](remediation04-stage04c-18/numeric/roster.json).
The [inventory](remediation04-stage04c-18/numeric/inventory.json) covers both
unstaged working trees.

## Checkpoint and implementation

Aster accepted 04C-17 intact, including the Chain card and both settles,
eight real Milky Way legs, Eta physical and recipe identity correction,
catalogue and projection limits and bounded production evidence. The
checkpoint roster was 83 accepted, none awaiting review and 27 remaining.
Matched staged paths to inventories, passed staged whitespace checks and
confirmed clean trees after local Universe 8c18641 (5 paths) and Screensaver
6d9f087 (25 paths), before starting this batch.

ReachRecipeRevisions.ts extends candidate-04c-17 on candidate-04c-18
with exactly l-v17-llpegasi@2 and l-v17-pa30@2. Each retains its @1
demonstration and terminal pose. V17SubjectMotion.subjectMotion resolves
CameraObservation04C18.ts. The existing scene-up orbit and 18 s ramp use
the dwell clock with no translation, new settle, persistence or time model.
No route, scientific anchor, checkpoint, shader, layer or host runtime edit.

## LL Pegasi

ReachV17Stage1.reachV17ShotPose moves the viewer over 46 s.
ReachV17Stage1Layers.llPegasiShell and llPegasiStrands generate a finite
tilted shell and sky slice. updateReachV17Materials applies the Earthward
gain to that slice. Only WR 140 gets the shell clock in this path.
ReachStage1View retains this historical layer update during observation.
There is no continuing winding phase or gas propagation. Retain the
historical endpoint. Any future motion needs separate review of a wind
and binary model, fork formation and replenishment at the outer boundary.
Do not rotate the reconstruction or advance its epoch.

The 0.8 degree cap at up to 0.006 degree/s limits changes in angle-sensitive
visibility while revealing shell depth. Molecular gas false colour, tilted
eccentric reconstruction, two north-east forks and the dust envelope remain.
The three concentric source samples mark the obscured system. Neither
stellar surface nor the pair is resolved. ReachExtendedCatalogue identifies
the carbon star as a proxy at 1220 pc. The historical scene uses 1040 pc
and a 10 arcsec unit. Both contracts are unchanged.

- The 521 main samples increase continuously in angle and radius over
  4.12 turns from 1.56 to 10.19 arcsec. Successive turn spacing ranges
  from 1.84 to 2.23 arcsec. Both 41-sample forks meet the interpolated
  main arm within 0.001 arcsec. The fixed tilt remains 50 degrees.
- End views retain about 27 to 39 px projected spacing and fork offsets
  of 8.8 and 10.3 to 10.4 px at 30 percent along each fork. Slice gain
  ends at 0.696 outbound and 0.769 inbound. Last-turn median local green
  peaks are only 45 and 44.5 on an 8-bit scale. The left card clears both
  endpoints by over 253 px. Keep its historical placement.

## Pa 30 / SN 1181

The 48 s cavity pass ends at the historical ionised sulphur view.
The 2.4 degree cap at up to 0.018 degree/s separates projected filaments
by parallax. ReachV17Stage1Layers.pa30Strands preserves seeded geometry,
velocity-informed depth from partial coverage, illustrative placement and
faint tips. The observed reconstruction stays fixed. No expansion,
elapsed-year calculation or new calendar epoch was introduced.
ReachStellarWaypoints identifies IRAS 00500+6713 at about 2460 pc.
The scene still uses 2300 pc and an 85 arcsec scale.

- 813 filament pieces each have nine increasing radial samples from
  the collective inner limit of 52.72 to 90.95 arcsec in model units.
  Median projected radial cosine exceeds 0.999 in both end views.
  Longest pieces approach 38 px. For projected lengths at least 10 px,
  627 outbound and 611 inbound midpoints have local peak red minus blue
  of at least 25. The outer 15 percent by projected radius has median
  excess 27 in both views. These samples can overlap.
- ReachV17Stage1Samples.source supplies three coincident point samples
  plus 60 separate knots in pa30. The central 3 x 3 peak RGB is about
  128,136,145 outbound. Nearest filament samples end 3.22 and 5.01 px
  from center. The outbound sequence approaches 1.32 px. The central
  source is visible but unresolved. Blending remains possible.
- The initial left card covered 61 filament samples at outbound entry
  and 73 plus one point at inbound clearance. The motionCard branch in
  main.ts now uses the existing right placement for Pa 30 only in the
  candidate. Final gaps exceed 250 px in both directions.

## Validation and limits

[Focused results](remediation04-stage04c-18/numeric/validation.json),
[per-frame data](remediation04-stage04c-18/numeric/browser-review.json)
and [hashes](remediation04-stage04c-18/numeric/provenance.json).

- Typecheck, offline package build and isolated D-H builds passed.
  Vite warned about chunk size and the separate output directory.
  test-reach-recipes.mjs checked the historical 3b946ea golden, 137
  spatial recipes, 139 identities and 255 executable revisions.
  test-reach-stage04b-3.mjs checked cumulative selection across the
  timing catalogue and 24 directional visits at demonstration-only,
  60, 360, 600, 1800 and 3600 s, phase joins, restoration, departure
  and four matched follower frames. Planner ReviewPlanSelfTest passed
  231 candidate plans plus accepted and rejection checks. The final
  isolated Planner copy matches all 542 candidate bundle files.
- Revision 1 used the hash-matched 04C-17 review bundle. LL Pegasi
  used the initial candidate. The only subsequent Universe edit was
  Pa 30 card placement. Recaptured Pa 30 against that final build.
  The browser runner defaults to the final build for preview.
- Projected original geometry through captured point-pass matrices at
  1280 x 720 and 3840 x 720. Checked actual indexed draws, layer gains,
  source counts, positive observation depth and point VAO release at
  next cruise. The shell uses four jitter instances. Metrics cover
  base vertices and centerlines, excluding jitter, widths, bloom and
  full pixel footprints. Foreground clipping is expected in close passes.
- Star, galaxy and landmark mask uniforms independently read 0, 0
  and -1 across the sampled candidate draws. StarCatalog index 0 is
  the Sun. The current Milky Way sprite is hidden and reachV17Quiet
  retains 86 percent glow suppression at full effect. Neither target
  activates a special duplicate-star or hidePhoto rule. The navigation
  landmarks have black colour and absolute magnitude 65. Nearest HYG
  positions to reconstructed scene centers are about 130 and 1316 pc
  away respectively. This excludes a colocated HYG source within either
  scene radius. It cannot exclude line-of-sight coincidence, procedural
  stars or ambiguous catalogue matches at other distances.
- ZIP CRC and source bytes checked for four members. Both 24-frame
  animations have 24 distinct decoded frames, source and output center
  crops and matching countdowns. Reviewed both boards and center crops
  at frames 0, 3, 9, 16 and 23. These are deterministic samples.

## Protected state

[Closing comparison](remediation04-stage04c-18/numeric/protected-state.json)
against 04C-17. Two sampled headless Edge roots belonged to the review
runners with separate stage-local profiles. No installed host appeared
in that sample. No claim about unsampled processes or individual writes.

- Immutable assets and history. 105/105 installed matches, zero installed
  or rollback changes. One in-memory decode of closing-hash-matched tables
  and journal using the installation reader matched V1 and V9 through V16
  against the raw installation value hashes.
- Owner settings and Windows selection matched. No development marker
  hits or unreadable files. All 40 differences were mutable profile/log
  paths. Latest sampled V17 sequence 40002 retained Infinity Galaxy cruise,
  1.2939326958581106e24 completed km and zero round trips, consistent with
  the prior sequence 39997. Earlier semantic verification remains open
  for consolidated acceptance. No complete historical continuity claim.
- No interrupted jump test, full replay, broad performance run, remote
  write, installation, production launch, fullscreen or owner-state edit.

## Carry-forward

Keep all inherited Stage 06 obligations, especially Fermi Bubbles and
Hercules A contrast. Prioritize sustained Sagittarius stream visibility
under ordinary room lighting, faint ends, remnant prominence, Milky Way
context, transition sequences and demonstration cards. Check individual
Chain galaxies, compressed inbound framing, catalogue ambiguity, settling
and narrow-card legibility. Check M82 tips, launch contrast, nearby galaxy
and settling. Check NGC 4650A ring contrast, host distinction and projected
arm separation in both directions. Retain the earlier journey exception.

Check both fine structures at native size in both directions, including
panorama joins, short budgets, terminal reveal, slow camera continuity,
card readability, catalogue confusion, central cues and ordinary-light
contrast. Inspect LL Pegasi fork distinction, slice fade, spacing, faint
outer winding and dust context. Check Pa 30 radial definition, cavity,
outer tips, central blending and right card. During close passes 197 LL
shell vertices and 382 and 390 Pa 30 samples project under cards at
selected beats. The Pa 30 reveal also puts one sample behind the eye.
Review close-pass crops and departure composition changes in motion.

Stage 04D must deliver a single deduplicated Stage 06 acceptance checklist
and audit camera-bound floating-point assertions without refactoring.
Retain Stage 05 Halley irregular-body assessment against 67P and Arrokoth.

Recommend Holmberg II X-1, AT2022cmc and AT2018cow together next. They
share ReachV15Stage3.ts and authored camera paths. Check radio knots,
beaming and finite decay separately. Recommendation only.
