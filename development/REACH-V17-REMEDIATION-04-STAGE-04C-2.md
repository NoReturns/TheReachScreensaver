# Reach V17 Remediation 04 Stage 04C-2 - V16 five-shot spatial encounters

Aster granted Stage 04C-2 technical acceptance for all ten revision 2 candidates after reviewing
this report, all ten comparison boards and all 48 frames across both motion clips. Owner-native
visual acceptance remains pending. The cumulative `candidate-04c-2` channel retains all ten
revisions and the four revised card placements. The accepted channel still selects revision 1,
and the approved-endpoint registry is empty.

| Stage 04C-1 local checkpoint | Commit |
| --- | --- |
| Universe | `f87c21cf14a0fdd9b896914b45025af1bc9b7e96` |
| Screensaver | `ac0741707db0fa8b94365908d3c7a44a24359e73` |

The five Universe and 22 Screensaver files matched the 04C-1 inventories. Staged whitespace checks
passed and both trees were clean before this batch. The accepted 04C-1 candidates retain their tested
compositions. [Stage 04C-1 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-1.md)

## Selection and implementation

These are the ten remaining V16 camera-led point scenes whose demonstration delegates to
`reachV14ShotPose` with a five-shot table. They share the Stage 04C-1 observation pattern and have
fixed reconstructed morphology. The group covers the matching entries in three source modules.
The Milky Way exterior, Dragon Arc, AR Scorpii, 3C 236, 3C 279 and Einstein Zigzag have custom camera,
timed-light, multiscale, or lens-alignment requirements and stay in the remaining roster.
[Stage 04A inventory](remediation04-stage04a/inventory/AUTHORED-INVENTORY.md) /
[Stage 04C assessment](REACH-V17-REMEDIATION-04-STAGE-04B-5.md#4-stage-04c-planning-only)

| Candidate | Source recipe | Demonstration | Dwell at 360 / 3600 s | Arc cap | Subject and framing |
| --- | --- | ---: | ---: | ---: | --- |
| `l-v16-penguin-egg@2` | `ReachV16Stage2.ts` | 44 s | 316 / 3556 s | 6 degrees | Keep the hooked spiral and compact elliptical separated by the visible gap. |
| `l-v16-snr0509@2` | `ReachV16Stage2.ts` | 45 s | 315 / 3555 s | 4 degrees | Keep the shock rim and false-color inner calcium layers clear of the card. |
| `l-v16-r-aquarii@2` | `ReachV16Stage2.ts` | 44 s | 316 / 3556 s | 4 degrees | Keep the curved outflows and unresolved central light together, retaining the HIP mask. |
| `l-v16-magellanic-stream@2` | `ReachV16Stage2.ts` | 46 s | 314 / 3554 s | 4 degrees | Preserve the branching neutral-hydrogen footprint and existing cruise reveal. |
| `l-v16-spaghetti@2` | `ReachV16Stage3.ts` | 43 s | 317 / 3557 s | 5 degrees | Use modest parallax on the fixed, low-contrast shock filaments. |
| `l-v16-fleming1@2` | `ReachV16Stage3.ts` | 43 s | 317 / 3557 s | 5 degrees | Hold the opposite knot chains and unresolved central emission. |
| `l-v16-sn1006@2` | `ReachV16Stage3.ts` | 43 s | 317 / 3557 s | 4 degrees | Keep both X-ray limbs visible against the faint shell. |
| `l-v16-ngc4622@2` | `ReachV16Stage3.ts` | 45 s | 315 / 3555 s | 4 degrees | Preserve the sightline to the oppositely winding arms and inner ring. |
| `l-v16-virgo-bridge@2` | `ReachV16Stage4.ts` | 34 s | 326 / 3566 s | 4 degrees | Keep both endpoints and the projected line-emission bridge visible, with the existing M86 mask. |
| `l-v16-ck-vul@2` | `ReachV16Stage4.ts` | 34 s | 326 / 3566 s | 5 degrees | Keep the optical hourglass, asymmetric molecular structure and dim waist together. |

`CameraObservation04C2.ts` supplies the frozen compositions. The existing subject resolver and
director keep the original demonstration and apply a bounded camera arc using post-demonstration
dwell time. The camera eases at both ends and departure inherits the resulting pose. A zero-dwell
visit departs directly from the authored demonstration endpoint. The renderer uses the same point
samples, appearance cues, anchor positions and resource paths as before. Checkpoint schema 2 and
panorama transport use the existing fields. After inspecting the first headless frames, the four
new candidate cards for SNR 0509, Magellanic Stream, NGC 4622 and the Virgo Bridge moved to the
right side to clear defining structure. Their cameras and the historical card placement stayed as authored.

## Catalogue and composition checks

- **R Aquarii.** The live catalogue draw identified HIP 117054 as index 106572. For each direction
  and revision, the existing mask set zero opacity at all 12 sampled points from late cruise
  through the first departure beat. At the later departure sample the zero-opacity override was
  released and the point still failed the probe's projected-visibility test. The local authored
  point remains unresolved, and the candidate reuses the existing layer-opacity gate.
- **Virgo Bridge.** `main.ts` already masks the inherited M86 sprite and cloud while the bridge
  layer is visible. The candidate uses the same branch. The sampled views show the pair and the
  bridge together. The rendered depth remains schematic. The R Aquarii HIP probe covers the stellar
  draw only, while the M86 masking conclusion follows the code path and rendered context.
- **Magellanic Stream.** Its existing cruise fade uses authoritative elapsed cruise time while the
  view is eligible, with the development presentation driven from the same clock on a follower.
  The added camera movement starts after the authored demonstration. The wide context and extent
  of the bright local H I segment remain appropriate owner-native review items.

[Catalogue probe](remediation04-stage04c-2/numeric/catalogue-probe.json) /
[Browser captures and restore](remediation04-stage04c-2/numeric/browser-review.json)

## Focused validation and provenance

- TypeScript checking passed in the final production-mode and isolated web builds. Vite emitted its
  existing large-chunk advisory. The isolated Planner bundle matches the final review web files.
- All 139 authored identities matched the historical recipe golden. All 20 focused director records
  for the ten affected recipes matched the retained 04B-5 full hashes, with zero errors in the subset.
- The fixture passed 120 visits at 60, 360, 600, 1800 and 3600 s plus exact zero dwell, in both
  directions. It verifies cumulative selection, incoming pinning, cross-channel restoration, malformed
  state rejection, authored poses, both camera joins, arc limits and card timing. All 20 maximum-budget
  departure frames matched through the existing primary/follower panorama transport.
- The Planner verified 92 candidate plans, including 20 new direction/recipe combinations, plus
  historical selection, profile isolation and invalid request rejection.
- Headless captures cover all ten historical/candidate pairs, the outbound transition boundaries,
  and the inbound one-hour endpoints. Two accelerated clips sample the shared camera movement.
  The inbound Stream cold reload retained the pinned `@2` dwell and visible card. The subject clock
  advanced from 157.00 to 157.23 s between the held frames. The resource attached about 1.19 s after
  navigation, with zero slow link/query calls after the first completed frame in this headless sample.
  Native startup, sustained rendering and ordinary-workload performance remain Stage 06 items.
- The four card-adjusted candidate comparisons, clips, Stream cold reload and Planner use the
  final bundle. Historical comparisons and unaffected first-pass candidate frames and catalogue probes
  retain their original build. The visual-only refinement did not alter simulation or camera code.
  Board captions use director seek times because a held screenshot can retain an older countdown label.

[Validation and Planner](remediation04-stage04c-2/numeric/validation.json) /
[Timing and panorama](remediation04-stage04c-2/numeric/timing.json) /
[Source and bundle fingerprints](remediation04-stage04c-2/numeric/provenance.json) /
[Review media and instructions](remediation04-stage04c-2/README.md)

## Stage 06 and roster accounting

Owner-native visual acceptance, actual camera smoothness, physical panorama and ordinary-workload
performance remain pending. The deferred candidate-roster review covers framing, apparent subject size
and information-card clearance. Check the following on the owner's displays.

- SNR 0509-67.5 and Spaghetti Nebula. Check low-contrast filament and shell visibility.
- SN 1006. Check both limbs against the competing galactic background.
- Magellanic Stream. Check visible extent and wide-context composition. Retain the 1.19 s headless
  cold resource attachment measurement for comparison with native behavior.
- NGC 4622. Check apparent subject size and inner-arm visibility.
- Virgo H-alpha Bridge. Check both endpoints, bridge contrast and the existing M86 masking.
- R Aquarii. Retain the direct HIP 117054 suppression probe. The M86 masking evidence comes from
  the existing code path and rendered context.

Earlier Mira and Red Rectangle obligations also carry forward.

All 105 installed payload entries matched. The rollback files and Windows selection matched preflight,
and the scan found no development markers in owner data. It recorded 44 changed paths, all in the
production WebView2 profile and native log, including LevelDB churn. The installed host logged a `/s`
session using its production panorama URL from 12:52 to 14:57 Toronto time on December 11. It logged
a pagehide checkpoint when mouse movement closed the session. File equality is therefore established
for the installed payload and rollback, while the production profile advanced during the interval.
All review runs used disposable headless profiles and a loopback-only origin.
Aster accepted this explanation of the 44 changed paths at closeout. The recorded production
session and the associated profile and log history are retained.
[Protected-state comparison](remediation04-stage04c-2/numeric/protected-state.json)

At Stage 04C-2 closeout, **15 of 110 candidates are implemented and technically accepted by Aster**.
Owner-native review remains pending. The 95 remaining are V16 (6), V15 (20), V14 (17), V13 (17),
V12 (14), Stage 1-3 (13) and V17 (8).

Recommended next group for a separately authorized stage: the nine V15 camera-led scenes in
`ReachV15Stage1Batch.ts` and `ReachV15Stage2.ts`. Their fixed morphology and common shot paths form a
single implementation group. Preflight the NGC 55 catalogue distance mask and NGC 3314 foreground
overlap before choosing their observation arcs. Cloud-9 belongs with the timed-band cues.

## Exact changed-file inventory

- Universe modified `src/main.ts`, `src/reach/ReachRecipeRevisions.ts` and
  `src/reach/recipes/V17SubjectMotion.ts`. Added `src/reach/recipes/CameraObservation04C2.ts`.
- Screensaver modified `DeveloperTools/reach-timing-fixture.mjs`,
  `DeveloperTools/remediation04-stage04b-2/review.mjs`, `DeveloperTools/test-reach-recipes.mjs`,
  `DeveloperTools/test-reach-stage04b-3.mjs` and `development/REACH-DEVELOPMENT-ROADMAP.md`.
  Added `DeveloperTools/remediation04-stage04c-2/package-review.py`, this report and
  `development/remediation04-stage04c-2/README.md`.
- In `development/remediation04-stage04c-2/`, added `numeric/browser-review.json`,
  `numeric/catalogue-probe.json`, `numeric/protected-state.json`, `numeric/provenance.json`,
  `numeric/timing.json` and `numeric/validation.json`. The ten `visual-review/*-board.jpg` files
  have basenames `penguin-egg`, `snr0509`, `r-aquarii`, `magellanic-stream`, `spaghetti`, `fleming1`,
  `sn1006`, `ngc4622`, `virgo-bridge` and `ck-vul` before the `-board.jpg` suffix. The two clips are
  `visual-review/penguin-egg-motion.webp` and `visual-review/spaghetti-motion.webp`.
  Totals are four Universe and 26 Screensaver files. The duplicate convenience archive was
  moved intact to the ignored `artifacts/v17-remediation04-stage04c-2/visual-review.zip`.
