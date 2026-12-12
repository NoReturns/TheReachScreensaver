# Reach V17 Remediation 04 Stage 04C-6

Aster granted technical acceptance for all nine V13 encounters after reviewing
all nine comparison boards and representative frames from all three motion clips.
All nine compositions, four card adjustments and the M49 catalogue sprite mask
are preserved on `candidate-04c-6`. Stage 04C stands at **48 of 110 implemented**,
**48 technically accepted**, **0 awaiting technical review** and **62 remaining**.
Owner-native visual acceptance and Stage 06 certification remain pending.

## Technical closeout (2026-12-12)

The implementation checkpoints already existed at entry: Universe `bcfd8bf` (five
files) and Screensaver `ef379ee` (26 files). Both trees and indexes were clean.
Their committed path inventories match the retained five-file and 26-file review
inventories. This acceptance addendum closes the previous stale HUD finding as a
capture-harness issue: Aster's sampled visual review supports the corrected
countdown alongside the reported 72-frame validation. Production HUD behavior
was not changed. All existing Stage 06 obligations carry forward.

The fresh read-only closeout scan verified all 105 installed entries, unchanged
installed and rollback bytes, matching Windows selection and zero development
markers. Since the previous stage scan, 45 production profile or log paths had
changed before this task began; they were preserved. There were no unreadable
files. [Closeout evidence](remediation04-stage04c-6/numeric/acceptance-closeout.json)

## Stage 04C-5 checkpoints

| Repository | Local checkpoint | Verified file count |
| --- | --- | ---: |
| Universe | `5f8cc60fe11b2a45baedc5e430b19ba1c4d1277b` | 5 |
| Screensaver | `f8d3b0a92b8759fb9a719d9bc1e65dd05d7367b9` | 26 |

Both staged inventories matched the Stage 04C-5 inventory, staged whitespace checks
passed, and both working trees were clean at entry. Stage 04C-5 carries Aster's
acceptance, all eight compositions and pending owner-native acceptance. The N44
held-seek reproduction resolved the sampled countdown inconsistencies as capture
artifacts. [Stage 04C-5 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-5.md)

## Implementation and composition

| Revision 2 recipe | Landmark renderer treatment | Pose module | Planner token | Demo | Arc cap |
| --- | --- | --- | ---: | ---: | ---: |
| `l-v13-snr0540@2` | `snr0540-wind` | `ReachV13Stage1.ts` | 146 | 30 s | 2.5 degrees |
| `l-v13-hh1177@2` | `hh1177-disc` | `ReachV13Stage2.ts` | 147 | 36 s | 1.5 degrees |
| `l-v13-fornax5@2` | `fornax5-nested` | `ReachV13Stage1.ts` | 150 | 36 s | 1.5 degrees |
| `l-v13-ngc185@2` | `ngc185-dust` | `ReachV13Stage1.ts` | 151 | 32 s | 2.5 degrees |
| `l-v13-s26@2` | `s26-cocoon` | `ReachV13Stage3.ts` | 155 | 36 s | 2.5 degrees |
| `l-v13-ngc247@2` | `ngc247-void` | `ReachV13Stage1.ts` | 154 | 30 s | 3 degrees |
| `l-v13-ngc4522@2` | `ngc4522-stripping` | `ReachV13Stage3.ts` | 161 | 36 s | 2 degrees |
| `l-v13-m49@2` | `m49-shells` | `ReachV13Stage3.ts` | 162 | 38 s | 2 degrees |
| `l-v13-mrk71@2` | `mrk71-channel` | `ReachV13Stage2.ts` | 158 | 36 s | 1.5 degrees |

- `CameraObservation04C6.ts` adds fixed per-encounter arcs to the existing
  `encounter-motion` path. `ReachVoyageDirector.updateObservationComposition`
  starts from each direction's exact historical endpoint, rotates about the same
  scene up axis used by the demonstration and eases in and out over up to 18 seconds.
  Observation inherits the original endpoint at zero angle. Departure inherits
  the last pose, including direct departure at zero dwell. The revision remains pinned
  through restore and selects cumulatively after Stage 04C-5.
- The historical demonstrations, geometry, scientific anchors, visibility envelopes,
  route and renderer ownership stay with their source modules and `ReachDeveloperEncounterView`.
  Fornax 5 preserves its logarithmic depth change from 0.067 to 1.85 presentation radii
  and its resolved-to-unresolved cluster handoff. The authored host and offset cluster
  project inside the sampled wide views. The nearer named Fornax dwarf projects behind
  the camera in those same views.
- The historical close frames show left-card overlap on the SNR 0540 nebula, HH 1177
  disc edge and NGC 4522 disc and wake. Their candidate cards move to the right.
  NGC 247 keeps a left-side card capped at one fifth of viewport width to expose
  more of the diffuse disc while keeping the underdensity clear on the right.
- The inherited M49 catalogue entry `g26` is approximately 29.6 catalogue radii from
  the outbound endpoint camera. Its projected center at about (856, 360) falls inside
  the authored shell field near the modeled core at (749, 406) in the 1280 by 720
  preflight. The candidate reuses the existing single-sprite mask from approach
  through departure while the authored scene is visible. The motion identity shares
  the existing primary/follower transport. The cloud fade for that entry and the
  historical catalogue treatment remain as authored. In the matched before/after
  entry frames, the duplicate's 56 px square neighborhood darkened and the authored
  core neighborhood's mean RGB matched.

## Focused validation

TypeScript, the offline package-mode web build and the isolated D-H review build passed.
Vite reported its existing chunk-size advisory. The Planner uses a byte-identical copy
of the isolated web bundle beside the checkpoint's development host.

The retained recipe golden matched 139 historical identities and all 18 targeted
director hashes matched the Stage 04B-5 D-H golden. The focused fixture checked
108 deterministic visits in both directions at exact zero dwell and total visit
budgets of 60, 360, 600, 1800 and 3600 seconds. It covered both camera joins,
bounded movement, cards, pinned restoration and cumulative selection. All 18
extended-budget departure frames matched through primary/follower transport.
The Planner self-test passed 158 candidate launch plans, including 18 for this group.
The endpoint registry remained empty.

The GPU probe retained the same submitted point geometry from the sampled
demonstration and dwell through early departure and observed its release by the
next cruise. The three clips use held deterministic seeks and wait for the HUD's
ordinary wall-clock refresh before capture. The recorded HUD matched the director
countdown at all 72 clip samples. Clip playback compresses visit time. Physical
panorama appearance, live pacing and native handling are Stage 06 review items.

The read-only protected-state comparison matched all 11,986 file hashes at
entry and exit, verified all 105 installed manifest entries, and matched the
Windows screensaver selection. The scan found zero development markers or
owner-history changes during the measured interval.

[Review media and Planner instructions](remediation04-stage04c-6/README.md) /
[Focused validation](remediation04-stage04c-6/numeric/validation.json) /
[Browser, masking and projection evidence](remediation04-stage04c-6/numeric/browser-review.json) /
[Build and media provenance](remediation04-stage04c-6/numeric/provenance.json) /
[Protected-state comparison](remediation04-stage04c-6/numeric/protected-state.json) /
[Exact unstaged inventories](remediation04-stage04c-6/numeric/inventory.json)

## Stage 06 obligations

Owner-native visual acceptance and Stage 06 certification remain pending. Retain
physical panorama, camera smoothness, artistic framing, subject size, feature
prominence, contrast, card readability and ordinary-workload performance checks
across the roster. Carry forward all earlier encounter-specific checks, including
WLM and Fornax 5 native visibility, and M60-UCD1 and M49 sprite masking continuity.

| Encounter | Native review |
| --- | --- |
| SNR 0540 | Check the bright inner wind structure, asymmetric polar emission, older ejecta and card clearance. |
| HH 1177 | Keep both jets, the disc crossing and disc edge distinct from the background. |
| Fornax 5 | Preserve the offset cluster and sparse host context through the zoom and wide hold. The historical close pass resolves the cluster. |
| NGC 185 | Check the silhouette of the central dust against the host during the close pass and the wider hold. |
| S26 | Keep both terminal shocks distinct and the faint cocoon visible. |
| NGC 247 | Keep the underdensity legible in the extended stellar disc. Check narrow-card readability and the diffuse disc edge. |
| NGC 4522 | Check the compressed disc edge, one-sided gas wake and right-card clearance. |
| M49 | Check the faint nested shell arcs and catalogue masking through departure, including views across display seams. |
| Mrk 71 | Distinguish both bright knots and the illustrative escape channel against the faint gas. |

The 62 remaining recipes comprise V16 (6), V15 (4), V14 (17), V13 (8), V12 (6),
Stage 1-3 (13) and V17 (8). Cloud-9 stays with timed-band cues. The six specialist
V16 recipes remain pending. Stage 04C-6 is technically accepted; the next bounded
group is the two V14 camera-led survey encounters, Bootes Void and Sloan Great Wall.
