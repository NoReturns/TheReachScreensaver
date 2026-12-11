# Reach V17 Remediation 04 Stage 04C-3 - V15 camera-led encounters

Aster granted technical acceptance to all nine revision 2 candidates after independently
reviewing all nine comparison boards, all 48 frames across both motion clips and the reported
validation. Owner-native visual acceptance remains pending. All nine compositions are preserved
on cumulative `candidate-04c-3`. The accepted channel selects the historical revisions and the
production endpoint registry is empty.

## Entry checkpoints

| Repository | Stage 04C-2 local commit | Files |
| --- | --- | ---: |
| Universe | `fe454f55389a9c750e83ccfbbdbc2318387bab9d` | 4 |
| Screensaver | `d96c679cc3ecae53c505d06e6a6576be6f284622` | 26 |

The exact staged inventories and whitespace checks passed. Both trees were clean before the
Stage 04C-3 work began. Aster technically accepted all ten Stage 04C-2 candidates. Their four
card placements, capture provenance and Stage 06 obligations carry forward.
[Stage 04C-2 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-2.md)

## Selection and implementation

The nine scenes use fixed reconstructed geometry and five-shot demonstrations.
`reachV15BatchPose` and `reachV15Stage2Pose` both delegate to `reachV14ShotPose`.
`CameraObservation04C3.ts` registers an encounter-specific, eased sky-north arc at the
historical demonstration endpoint. The existing director resolves it from the pinned revision
and dwell clock, with zero dwell departing directly from the demonstration and positive dwell
departing from its final observation pose. The authored shots, historical revisions, subject
assets and catalogue treatment are reused. The nine boards showed sufficient card clearance
for the defining structures in the sampled views, so the existing placements carry forward.

| Candidate | Source module | Demo | Max arc | Owner-native check |
| --- | --- | ---: | ---: | --- |
| `l-v15-ngc3314@2` | `ReachV15Stage1Batch.ts` | 38 s | 1.25 degrees | Foreground dust silhouette and both spiral cores through observation. Compressed reconstruction depth is inherited. |
| `l-v15-ngc4651@2` | `ReachV15Stage1Batch.ts` | 40 s | 3 degrees | Faint stem and full canopy separated from the disc. |
| `l-v15-ngc55@2` | `ReachV15Stage1Batch.ts` | 38 s | 2.5 degrees | Both extraplanar H II regions over the disc and clean catalogue handoff. |
| `l-v15-am0644@2` | `ReachV15Stage1Batch.ts` | 40 s | 4 degrees | Faint inner ring and offset nucleus inside the bright asymmetric rim. |
| `l-v15-arp194@2` | `ReachV15Stage2.ts` | 39 s | 3.5 degrees | Compact outer systems and the bridge's faint knot chain. |
| `l-v15-jo206@2` | `ReachV15Stage2.ts` | 41 s | 3 degrees | Low-contrast tendrils and compact disc near the card. |
| `l-v15-ic3418@2` | `ReachV15Stage2.ts` | 36 s | 3 degrees | Short wakes along the faint knots against the crowded background. |
| `l-v15-ngc4490@2` | `ReachV15Stage2.ts` | 38 s | 4 degrees | Patchy bridge between the unequal dwarfs and clearance at the left edge. |
| `l-v15-ngc4676@2` | `ReachV15Stage2.ts` | 40 s | 3.5 degrees | Full straight tail and the fainter fan, especially their apparent height. |

## NGC 55 and NGC 3314

- NGC 55 uses a 1.91 Mpc authored anchor. The inherited `g15` entry is at 2.10 Mpc.
  The live catalogue point draw selected `uHideIndex = 15` in all 48 late-cruise through
  first-departure samples across both directions and revisions. It released the override at
  the later departure sample in all four visits. Both inbound one-hour samples retained it.
  The existing `main.ts` cloud branch attenuates that same galaxy by the authored layer opacity.
  The cloud conclusion comes from the code path and the rendered views, while the sprite mask
  was directly probed.
- NGC 3314's effect 53 already traces background points through the compressed foreground dust
  plane. The candidate keeps that renderer and the original demonstration ends for each direction.
  Reconstructing the background nucleus ray from submitted observer uniforms yielded foreground
  ellipse radii of 0.646-0.667 outbound and 0.539-0.558 inbound for the candidate, including the
  extended inbound samples. All fall inside the shader's 0.36-0.76 dust band. This tests the
  nucleus ray at sampled views. The comparison boards and clip show the projected pair in context.

[Targeted draw records](remediation04-stage04c-3/numeric/projection-probe.json) /
[Review package and Planner instructions](remediation04-stage04c-3/README.md)

## Focused validation

- TypeScript and both web builds passed. Vite reported its existing large-chunk advisory. The
  Planner host's web files match the isolated review bundle.
- All 139 authored identities matched the retained `3b946ea` recipe golden.
  All 18 targeted director records matched the full Stage 04B-5 records with
  zero errors.
- Passed 108 deterministic visits in both directions at 60, 360, 600, 1800 and 3600 seconds
  and at exact zero dwell. The fixture checks pinned and cross-channel restoration, cumulative
  selection, both camera joins, bounded arcs and cards. All 18 maximum-budget departure frames
  matched via the existing primary/follower panorama transport.
- Planner self-test passed 110 candidate launch plans, including 18 new direction/recipe plans,
  plus historical selection, profile isolation and invalid-request rejection.
- Nine comparison boards and two 24-frame clips use the same final headless review bundle.
  The clip playback accelerates deterministic seeks. Native camera smoothness remains a
  Stage 06 gate.
- The Stage 04C-3 preflight and closeout matched all 11,986 protected file hashes and the
  Windows screensaver selection settings. All 105 installed manifest entries matched, and
  the owner-data scan found zero development markers. This comparison starts after the
  ordinary production history documented at Stage 04C-2 closeout.

[Validation summary](remediation04-stage04c-3/numeric/validation.json) /
[Timing and panorama](remediation04-stage04c-3/numeric/timing.json) /
[Bundle fingerprints](remediation04-stage04c-3/numeric/provenance.json) /
[Protected-state comparison](remediation04-stage04c-3/numeric/protected-state.json)

## Stage 06 and next group

Owner-native visual acceptance, roster-wide framing, apparent subject size and card clearance,
subject-to-background contrast, prominence of defining astronomical features, native camera
smoothness, physical panorama and ordinary-workload performance remain open for all nine.
Preserve NGC 3314's defining projected overlap and 1.25-degree cap and confirm alignment in
native and physical-panorama playback. Retain NGC 55 sprite-suppression evidence and inspect
emission regions against the background. Inspect JO206's trailing structure and background
contrast. Keep both Mice Galaxies tidal tails inside the observation composition.

The browser records show opacity 0.02 at the last sampled historical demonstration frame and
1.00 in the corresponding candidate frames for all nine. Both revisions reach full opacity
in the sampled observation holds. This matches `ReachVoyageDirector.observation`: a candidate
with positive dwell holds its card across the join, while the historical card follows the
demonstration fade. At zero dwell the candidate still uses the departure fade. The captured
distinction is consistent with the existing contract.

Stage 04C has **24 of 110 implemented**, with **24 technically accepted**, **zero awaiting
technical review** and **86 remaining**. The remaining inventory is V16 (6), V15 (11), V14 (17),
V13 (17), V12 (14), Stage 1-3 (13) and V17 (8). Cloud-9 stays in the timed-band cue group.
The Milky Way exterior, Dragon Arc, AR Scorpii, 3C 236, 3C 279 and Einstein Zigzag remain pending.

Recommend the seven persistent-morphology camera-led V15 scenes in `ReachV15Stage3.ts` and
`ReachV15Stage4.ts` for the next separately authorized group. These are NGC 3079, Pictor A,
LEDA 074886, RBH-1, NGC 4214, NGC 1569 and the Infinity Galaxy. Keep AT2018cow and AT2022cmc
with finite transients and Holmberg II X-1 with timed-band cues.
[Stage 04C selection audit](REACH-V17-REMEDIATION-04-STAGE-04B-5.md#4-stage-04c-planning-only)

## Exact changed-file inventory

- Universe (3). Modified `src/reach/ReachRecipeRevisions.ts` and
  `src/reach/recipes/V17SubjectMotion.ts`. Added `src/reach/recipes/CameraObservation04C3.ts`.
- Screensaver (26). Modified `DeveloperTools/reach-timing-fixture.mjs`,
  `DeveloperTools/remediation04-stage04b-2/review.mjs`, `DeveloperTools/test-reach-recipes.mjs`,
  `DeveloperTools/test-reach-stage04b-3.mjs` and `development/REACH-DEVELOPMENT-ROADMAP.md`.
  Added `DeveloperTools/remediation04-stage04c-3/package-review.py`,
  `DeveloperTools/remediation04-stage04c-3/projection-probe.js`, this report and
  `development/remediation04-stage04c-3/README.md`.
- In `development/remediation04-stage04c-3/numeric/`, added `browser-review.json`,
  `projection-probe.json`, `protected-state.json`, `provenance.json`, `timing.json` and
  `validation.json`. In its `visual-review/` folder, added boards with the `-board.jpg` suffix
  for `ngc3314`, `ngc4651`, `ngc55`, `am0644`, `arp194`, `jo206`, `ic3418`, `ngc4490` and
  `ngc4676`, plus `ngc3314-motion.webp` and `ngc4676-motion.webp`.
