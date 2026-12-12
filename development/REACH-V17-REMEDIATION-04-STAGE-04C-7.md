# Reach V17 Remediation 04 Stage 04C-7

Aster technically accepted Bootes Void and Sloan Great Wall on
`candidate-04c-7`. The submitted compositions, arcs and cards are unchanged.
Of 110 recipes, 50 are implemented and technically accepted, zero await
technical review and 60 remain. Owner-native acceptance is pending.

Pillow decoded 24 distinct frames in each retained WebP. Sloan's original
and archived ZIP member share SHA-256
`d6f14392772885ac0b6f3cf4d78ce5a40057fa448fcac0c2ce3aca9660c01138`.
The single frame received externally is a delivery discrepancy. The conversion
step is unknown. Neither animation required regeneration.

## Entry and scope

The Stage 04C-6 implementation checkpoints already existed: Universe `bcfd8bf`
(five files) and Screensaver `ef379ee` (26 files). Their committed inventories
matched the retained review inventories exactly. Screensaver `41a397f` records
Aster's acceptance of all nine encounters, preserves the compositions, four card
adjustments and M49 mask, and closes the stale HUD finding as a capture-harness
issue. Both trees were clean after that acceptance checkpoint. Universe required
no duplicate or empty checkpoint commit.

The roadmap's Stage 04B-5 family plan prioritizes fixed camera-led groups before
timed-band cues and tailored lens cases. The Stage 04A inventory identifies these
two as V14's only A1 entries; the other 15 V14 Stage 04C entries are A3. Keeping
this batch to the shared survey module avoids mixing observation semantics.

## Implementation and evidence

| Candidate | Existing encounter | Planner token | Demonstration | Observation arc |
| --- | --- | ---: | ---: | --- |
| `l-v14-bootes@2` | `bootes-void` | 174 | 46 s | 0.014 degrees/s, capped at 2 degrees |
| `l-v14-sloan@2` | `sloan-wall` | 175 | 46 s | 0.014 degrees/s, capped at 2 degrees |

Proven by code: `CameraObservation04C7.ts` contains only frozen camera and brief
existing-field card definitions. `ReachRecipeRevisions.ts` registers separate
revision 2 candidates and cumulatively selects them after `candidate-04c-6`.
`V17SubjectMotion.subjectMotion` resolves the new definitions through the existing
`ReachVoyageDirector.updateObservationComposition` path. The observation begins
at each direction's exact historical endpoint, turns about the authored up axis
and eases over up to 18 seconds. Departure inherits the last observation pose;
restoration keeps the pinned recipe even when the selected channel changes.

`ReachV14Stage3.reachV14Stage3Pose`, `reachV14ShotPose`, the Bootes and Sloan point
generators in `ReachV14Stage3Samples.ts`, visibility envelopes and renderer
ownership are unchanged. Scientific endpoints, navigation anchors, landmark
geometry, recipe identities, itinerary order, checkpoint shape and route contracts
are unchanged. Historical executables and all previously accepted candidates,
including the Stage 04C-6 card treatments and M49 masking, remain available.
The production endpoint registry remains empty.

Observed in headless browser captures: Bootes retains its sparse interior, rim
population and depth context; Sloan retains the long ridge and survey sheet.
The default left-side 340 px cards leave the central defining structures exposed
in the sampled 1280 by 720 outbound and inbound views. The 3840 by 720 outbound
views retain those structures and keep the cards clear. The modest arcs preserve
these compositions. No visual evidence justified changing the existing card
placement or geometry. Artistic acceptance, physical seams and live smoothness
remain owner-native review items.

## Focused validation

- TypeScript passed. Offline package-mode and isolated D-H web builds passed.
  Vite retained its existing chunk-size advisory. The Planner bundle is a
  byte-identical copy beside the unchanged development host assembly.
- The recipe fixture matched all 139 historical identities, including 137
  spatial outputs and the two executable pilot definitions. It checked 220
  registered revisions with no approved production endpoints.
- All four targeted historical director records (two encounters, both directions)
  matched the Stage 04B-5 D-H golden exactly.
- The real-director fixture passed 24 visits: both directions, exact zero dwell
  and total visit budgets of 60, 360, 600, 1800 and 3600 seconds. Demonstrations,
  joins, cards, bounded movement, pinned restores and cumulative selection passed.
  Four extended-budget departure frames matched primary/follower transport.
- Planner self-test passed 162 candidate plans, including four for this group.
- Browser probes retained each submitted point VAO and point count from the
  demonstration through observation and early departure, then observed resource
  release by the next cruise. Single and wide viewport captures had no recorded
  browser errors. This is bounded resource continuity evidence, not a new
  performance or native-display certification.
- Both clips use 24 held deterministic samples at ten seconds of visit time
  per frame. A 1100 ms wall-clock wait permits the normal HUD refresh after each
  seek. The recorded countdown matched the director at all 48 clip samples.
  Boards, wide frames and representative clip frames 0, 12 and 23 were inspected.
  Clips compress time and do not establish real-time pacing or native smoothness.

Initial restricted build and historical Git subprocess attempts encountered
`EPERM`; the focused build and recipe checks passed on authorized reruns outside
the sandbox. No full-route replay or extended performance matrix was run.

[Review package and Planner instructions](remediation04-stage04c-7/README.md) /
[Focused validation](remediation04-stage04c-7/numeric/validation.json) /
[Browser evidence](remediation04-stage04c-7/numeric/browser-review.json) /
[Source and bundle fingerprints](remediation04-stage04c-7/numeric/provenance.json) /
[Protected state](remediation04-stage04c-7/numeric/protected-state.json) /
[Exact unstaged inventory](remediation04-stage04c-7/numeric/inventory.json) /
[Full Stage 04C roster](remediation04-stage04c-7/numeric/roster.json)

## Protected state and remaining gates

The read-only entry scan verified all 105 installed manifest entries, unchanged
installed and rollback bytes, matching Windows selection, no unreadable files and
zero development markers. It found 45 production profile/log paths changed since
Stage 04C-6, with their latest write before this task. They were preserved.
The exit comparison matched all 11,989 entry hashes, all 105 installed manifest
entries and Windows selection, with zero changed paths, unreadable files or
development markers. The linked evidence retains both comparisons.

The exact unstaged inventory contains three Universe files: the recipe registry,
subject resolver and new `CameraObservation04C7.ts` module. Screensaver has 19
files: four modified fixture/review scripts and the roadmap, two new capture and
packaging scripts, this report, the package README, six numeric evidence files,
two comparison boards and two clips. Whitespace checks passed for tracked diffs
and all new text files; both indexes are empty. No unrelated files were changed.

Owner-native visual acceptance and Stage 06 certification remain pending. All
existing Stage 06 obligations carry forward, including WLM and Fornax 5 native
visibility, M60-UCD1 and M49 masking continuity, physical panorama, card readability,
camera smoothness, feature prominence, contrast and ordinary-workload performance
and memory acceptance. Add Bootes rim/interior contrast and depth, Sloan sheet
extent and prominence, and both views' framing across display seams to native
review. No installed screensaver, production endpoint or Windows setting was
changed. No remote operation was performed.

## Remaining roster and recommendation

The 60 remaining recipes comprise V16 (6), V15 (4), V14 (15), V13 (8), V12 (6),
Stage 1-3 (13) and V17 (8). Cloud-9 stays with timed-band cues; the six specialist
V16 recipes remain pending.

Recommended next group, after this review gate: the four V12 fixed-geometry band
reveals NGC 4625 UV disc, IC 342 infrared, NGC 5253 radio supernebula and
NGC 4532 / DDO 137 hydrogen. Review their terminal observing cues together.
Keep Mirach/NGC 404 duplicate-source and sightline checks and M31's dated recurrent
nova treatment for tailored review. This recommendation does not begin Stage 04C-8.
