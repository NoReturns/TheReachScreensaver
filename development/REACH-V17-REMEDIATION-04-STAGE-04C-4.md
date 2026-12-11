# Reach V17 Remediation 04 Stage 04C-4 - V15 camera-led encounters

Aster granted technical acceptance for all seven revision 2 candidates on
`candidate-04c-4` after independently reviewing all seven boards, all 48 frames in the
two motion clips, and the reported technical validation. Owner-native visual acceptance
remains pending. At closeout, Stage 04C stood at **31 of 110 implemented**,
**31 technically accepted**, and **79 remaining to implement**. All seven compositions
carry forward, including the right-side cards for RBH-1, NGC 4214 and Infinity Galaxy,
and the narrower Infinity Galaxy card.

## Entry checkpoints

| Repository | Stage 04C-3 local checkpoint | Files |
| --- | --- | ---: |
| Universe | `d35d6178ebf0b04c9e2e09ec257bf3335f8f6d93` | 3 |
| Screensaver | `d2589f41a0f02a6cdaa7d988a06a25fd316d7e26` | 26 |

Both staged inventories and whitespace checks passed. Both trees were clean at entry.
The Stage 04C-3 checkpoint carries Aster's acceptance, the card timing reconciliation, and
all nine compositions and Stage 06 review obligations.
The Stage 04C-3 card-timing distinction was resolved against the existing contract.
Positive candidate dwell holds the card through the demonstration join, the historical
card follows the demonstration fade, and zero candidate dwell uses the departure fade.
[Stage 04C-3 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-3.md)

## Candidates and preflight

Both V15 stage modules delegate their direction-specific five-shot paths to
`reachV14ShotPose`. `CameraObservation04C4.ts` adds an 18-second eased observation arc
from each historical endpoint using the existing encounter axis and dwell clock.
`ReachRecipeRevisions.ts` derives the recipes from revision 1 and appends them to the
cumulative candidate channel. The historical catalogue, assets, route, special transitions,
checkpoints and subject renderers retain their existing implementations.

| Candidate | Encounter key | Pose module | Planner token | Demo | Cap |
| --- | --- | --- | ---: | ---: | ---: |
| `l-v15-ngc3079@2` | `ngc3079-bubbles` | `ReachV15Stage3.ts` | 197 | 40 s | 3 degrees |
| `l-v15-pictora@2` | `pictora-hotspot` | `ReachV15Stage3.ts` | 198 | 44 s | 2 degrees |
| `l-v15-leda074886@2` | `leda074886-box` | `ReachV15Stage4.ts` | 202 | 42 s | 2 degrees |
| `l-v15-rbh1@2` | `rbh1-wake` | `ReachV15Stage4.ts` | 203 | 46 s | 1.5 degrees |
| `l-v15-ngc4214@2` | `ngc4214-cavities` | `ReachV15Stage4.ts` | 205 | 45 s | 3 degrees |
| `l-v15-ngc1569@2` | `ngc1569-clusters` | `ReachV15Stage4.ts` | 206 | 45 s | 2.5 degrees |
| `l-v15-infinity@2` | `infinity-rings` | `ReachV15Stage4.ts` | 201 | 48 s | 2 degrees |

- The named galaxy sprite catalogue had zero identity matches. Its nearest sightline was
  at least 5.03 degrees from each authored anchor. This check covers the local and appended
  named sprite rows. The separate scientific anchors and route-neighbor identities stay in
  place. The existing NGC 55 and M86 suppression branches have no new match in this group.
- Preflight frames showed the left card obscuring RBH-1's host end, NGC 4214's outer rim
  during the closer demonstration, and the left Infinity ring during the demonstration.
  `main.ts` applies the existing right-side card rule when the candidate motion row is
  active for those three encounters. Infinity Galaxy caps the card at one fifth of the
  viewport width so the right ring clears it at the sampled close beat. Historical cards
  keep their original placement.
- The renderer supplies the projected jet and terminal shock, wake and tip, and twin
  rings and merging front as fixed reconstructed geometry in `ReachV15Stage3Samples.ts`
  and `ReachV15Stage4Samples.ts`. The small camera arcs retain these connections through
  the sampled observation compositions. The review evaluates projected morphology in the
  headless images and clips. Physical panorama alignment remains a native review item.
- Pictor A retains its legacy role as the V16 insertion anchor for 3C 321. RBH-1 and
  Infinity Galaxy retain their legacy deep-preview checkpoint coordinate allowance in
  `JourneyState.ts`. The targeted director golden used the D-H route in both directions.
  The finite sequences for AT2018cow, AT2022cmc and N6946-BH1 and the Holmberg II X-1 band
  cue stay on their existing paths.

## Focused validation

- TypeScript, offline package-mode build and isolated D-H review build passed. Vite emitted
  its existing large-chunk advisory. The isolated Planner web bundle matches the review
  bundle byte for byte.
- The retained `3b946ea` golden matched all 139 historical identities. All 14 targeted
  director records matched the full Stage 04B-5 golden with zero errors.
- Passed 84 deterministic visits across inbound and outbound at exact zero dwell and
  total visit budgets of 60, 360, 600, 1800 and 3600 seconds. The fixture covers departure
  pose inheritance, both camera joins, bounded arcs, card timing, pinned and cross-channel
  restoration, and cumulative selection. All 14 maximum-budget departure frames matched
  through primary/follower panorama transport. The production endpoint registry remains empty.
- The Destination Planner self-test verified 124 candidate plans, including 14 new plans,
  with profile isolation, historical selection and invalid request rejection.
- Seven comparison boards and two 24-frame clips use the final isolated review bundle.
  The browser records also check the three right-side cards at the demonstration join and
  in ordinary and extended dwell. Clip playback accelerates deterministic seeks.
- The protected-state snapshots matched all 11,986 file hashes and the Windows screensaver
  selection, including all 105 installed manifest entries. The preflight snapshot also matched
  the Stage 04C-3 closeout. The scan found zero development markers and no owner-history
  changes in the measured interval. Development playback used isolated headless profiles.

[Review package and Planner instructions](remediation04-stage04c-4/README.md) /
[Validation summary](remediation04-stage04c-4/numeric/validation.json) /
[Timing and panorama](remediation04-stage04c-4/numeric/timing.json) /
[Provenance](remediation04-stage04c-4/numeric/provenance.json) /
[Protected state](remediation04-stage04c-4/numeric/protected-state.json)

## Stage 06 and next group

All seven retain owner-native visual acceptance, camera smoothness, physical panorama,
ordinary-workload performance, and roster-wide framing, apparent size, card clearance,
subject-to-background contrast and feature prominence. Inspect these features on the
owner's displays.

| Encounter | Remaining visual check |
| --- | --- |
| NGC 3079 | Distinguish both superbubble rims across the edge-on disc. The lower bubble is intentionally fainter. |
| Pictor A | Inspect faint lobe visibility, jet continuity and terminal hotspot prominence. |
| LEDA 074886 | Check the prominence of the defining rectangular stellar envelope and the inner disc's relative tilt. |
| RBH-1 | Keep the full host-to-tip extent in frame and verify gas-knot visibility. The tip represents line emission and the interpretation remains uncertain. |
| NGC 4214 | Check outer cavity-rim visibility and card clearance in the close views. |
| NGC 1569 | Check central cluster prominence and the surrounding faint structures against the disturbed galaxy. |
| Infinity Galaxy | Check both rings, the contact region and narrower-card readability at native resolution and across the physical panorama. |

The remaining roster is V16 (6), V15 (4), V14 (17), V13 (17), V12 (14), Stage 1-3
(13) and V17 (8). Cloud-9 and Holmberg II X-1 belong with timed-band cues. AT2018cow
and AT2022cmc belong with finite transients. The six specialist V16 recipes remain pending.

Recommend grouping the eight V12 camera-led encounters with authored endpoint holds and
the shared landmark renderer. N44, M77, WLM, M60-UCD1, N49, Barnard's Galaxy, NGC 5474
and NGC 4449 can reuse the same camera and restoration checks while keeping the timed-band
and projected-pair cases for their own groups. Inspect the unusually wide M60-UCD1
endpoint and the relationship of M77 and Barnard's Galaxy to their named catalogue sources
during that group's preflight.
[Stage 04A authored inventory](remediation04-stage04a/inventory/AUTHORED-INVENTORY.md)

## Changed files

[Exact pre-checkpoint inventory](remediation04-stage04c-4/numeric/inventory.json)
