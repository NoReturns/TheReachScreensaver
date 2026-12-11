# Reach V17 Remediation 04 Stage 04C-5

Aster granted technical acceptance for all eight V12 landmark candidates after
reviewing all eight comparison boards and sampled frames from the three motion clips.
All eight compositions carry forward on cumulative `candidate-04c-5`, including
N44's right-side card, NGC 5474's narrower left-side card and M60-UCD1's catalogue
sprite mask. Owner-native visual acceptance remains pending. Stage 04C closed this
batch at **39 of 110 implemented**, **39 technically accepted** and **71 remaining**.

## Stage 04C-4 checkpoints

| Repository | Local checkpoint | Exact file count |
| --- | --- | ---: |
| Universe | `18d41330eac9fef0a7213c2c5757e0e79ef20182` | 4 |
| Screensaver | `28fd69e30a18916218e5251fff9b50fec4bc367b` | 23 |

Both staged inventories matched the Stage 04C-4 record. Whitespace checks passed and
both working trees were clean at Stage 04C-5 entry. The Stage 04C-4 report records Aster's
technical acceptance, all seven retained compositions and their Stage 06 obligations, and
the resolution of the Stage 04C-3 card timing distinction against the existing contract.
Checkpointing reused the existing validation evidence.
[Stage 04C-4 closeout](REACH-V17-REMEDIATION-04-STAGE-04C-4.md)

## Preflight and implementation

Each revision 2 uses its revision 1 demonstration and original direction-specific final
pose. `ReachV12Stage1.ts` through `ReachV12Stage4.ts` define the paths and landmarks,
with fixed geometry in their corresponding `Samples.ts` modules. Stage 1 uses equally
spaced, smooth-stepped poses. Stages 2 through 4 use explicit beat fractions. M60-UCD1
uses logarithmic depth interpolation and returns from its close pass to a wide endpoint
17.6 presentation radii deep at the reference field of view.

| Revision 2 recipe | Encounter | Pose module | Planner token | Demo | Arc cap |
| --- | --- | --- | ---: | ---: | ---: |
| `l-v12-n44@2` | `n44-superbubble` | `ReachV12Stage1.ts` | 130 | 26 s | 3 degrees |
| `l-v12-m77@2` | `m77-cone` | `ReachV12Stage1.ts` | 141 | 28 s | 2 degrees |
| `l-v12-wlm@2` | `wlm-sparse` | `ReachV12Stage2.ts` | 133 | 28 s | 3 degrees |
| `l-v12-m60ucd1@2` | `m60-ucd1` | `ReachV12Stage2.ts` | 143 | 36 s | 1.25 degrees |
| `l-v12-n49@2` | `n49-shock` | `ReachV12Stage3.ts` | 129 | 28 s | 2.5 degrees |
| `l-v12-ngc6822@2` | `barnard-dust` | `ReachV12Stage3.ts` | 131 | 28 s | 2.5 degrees |
| `l-v12-ngc5474@2` | `ngc5474-offset` | `ReachV12Stage3.ts` | 138 | 30 s | 1.5 degrees |
| `l-v12-ngc4449@2` | `ngc4449-starburst` | `ReachV12Stage4.ts` | 136 | 32 s | 3 degrees |

- `CameraObservation04C5.ts` adds frozen observation rows. The same
  `ReachVoyageDirector.updateObservationComposition` used for V15 and V16 applies the
  angle delta around each landmark's authored up axis. The shared camera function eases
  the arc in and out over up to 18 seconds. It uses only dwell time, rotates at constant
  landmark distance and hands the final pose to departure. Zero dwell starts departure
  from the demonstration endpoint.
- The V12 scenes use the same `ReachDeveloperEncounterView.update` lifecycle as the
  other authored point scenes, with a landmark center and radius, per-encounter
  distance envelopes, and V12's existing dynamic card placement. M60-UCD1 also keeps
  its shader's resolved-to-unresolved handoff. At the wide endpoint UCD1 is a small
  light beside the larger modeled host. The close demonstration carries the resolved
  morphology.
- The M77, WLM and NGC 6822 named catalogue rows match their authored anchors. Their
  existing cloud fades and sprite distance suppression cover the sampled visits.
  M77 used the current-galaxy mask throughout the sampled phases. WLM and NGC 6822
  used the current-galaxy mask or stayed below the sprite fade-in distance. The
  NGC 5474 renderer already fades the M101 cloud. The actual catalogue M101 was
  behind the observer at the sampled dwell positions, while the authored spiral,
  distorted disc and offset component stayed separated in the image.
- The wide M60-UCD1 preflight placed the catalogue M60 sprite about 41 px from
  UCD1 at 1280 by 720, creating a third bright source beside the authored pair.
  `main.ts` applies the existing single-sprite suppression slot to `g27` while the
  revision 2 scene is visible. The director sends the pinned motion identity over the
  existing panorama frame, including the demonstration and departure. The historical
  composition retains its catalogue treatment. No shared renderer defect required a fix.
- N44's card moves right to clear the overlapping shell rim. NGC 5474 keeps its
  left-side card with a quarter-width cap to clear the modeled M101 spiral on the
  inbound view. The other six use their existing placement.

## Focused validation

[Validation and exact timing records](remediation04-stage04c-5/numeric/validation.json) /
[Browser lifecycle and projection evidence](remediation04-stage04c-5/numeric/browser-review.json) /
[Build and media provenance](remediation04-stage04c-5/numeric/provenance.json) /
[Protected-state comparison](remediation04-stage04c-5/numeric/protected-state.json) /
[Exact unstaged inventory](remediation04-stage04c-5/numeric/inventory.json)

TypeScript, the offline package-mode build, and the isolated D-H review build passed.
Vite reported its existing chunk-size advisory. The Planner uses a byte-identical copy
of the review web bundle beside the checkpoint's development host.

The retained `3b946ea` recipe golden matched the 139 historical authored identities.
The 16 targeted accepted-channel D-H director hashes matched the Stage 04B-5 golden.
The focused fixture passed 96 deterministic visits in both directions at exact zero
dwell and total visit budgets of 60, 360, 600, 1800 and 3600 seconds. It checked both camera
joins, angular bounds, information-card timing, pinned restoration under earlier and
accepted channels, and cumulative recipe selection. All 16 maximum-budget departure
frames matched through primary/follower panorama transport. The endpoint registry was
empty. The Planner self-test passed 140 candidate launch plans, including 16 for this group.

The review contains eight boards and three 24-frame clips. Historical stills use the
Stage 04C-4 checkpoint bundle. Candidate stills and clips use the identified final
review bundle. The WebGL probe tracked the same submitted point VAO through each
sampled visit in both directions, with the same point count, opacity above .95 and
progress held at one from dwell entry through early departure. It observed deletion
by the following cruise. Headless captures and transport evidence cover sampled
projection and pose continuity. Native pacing, visual acceptance and physical
panorama remain Stage 06 work.

### Countdown in the comparison media

The deterministic clip harness holds playback, jumps ahead ten visit seconds per
sample and waits for a render before taking the frame. `stepReachTiming` advances
the director during the seek. `ReachCountdownOverlay.update` refreshes ordinary
countdown text on a one-second wall-clock throttle, independent of those jumps.
The next rendered scene can therefore show a HUD label from an earlier seek. This
explains the sampled inconsistencies. In an isolated N44 recheck against the same
bundle, allowing 1.25 seconds for repaint while holding the director produced
`SEQUENCE ENDS IN 00:01` at the end of the demonstration, `DEPARTS IN 05:34` at
dwell entry, `DEPARTS IN 02:47` midway through dwell, and the LMC X-1 cruise
label at departure. The investigation found a capture artifact. Runtime timing
needs no remediation for this finding.

The read-only protected-state comparisons matched all 11,986 file hashes at entry
and exit, including all 105 installed manifest entries. Windows screensaver settings
matched the checkpoint, and the owner data scan found zero development markers
and zero owner-history changes during the measured interval.

## Stage 06 review

Retain roster-wide artistic framing, apparent size, contrast, feature prominence and
card clearance, plus owner-native visual acceptance, camera smoothness, physical
panorama and ordinary-workload performance. Carry forward the seven Stage 04C-4
checks and all earlier obligations.

| Encounter | Native visual check |
| --- | --- |
| N44 | Check near and far shell rims, especially clearance at the right card in both directions. |
| M77 | Read the illuminated wedge separately from the nucleus and faint surrounding material. |
| WLM | Confirm the sparse tilted stellar field and young associations stay visible against the dark sky at native resolution. |
| M60-UCD1 | Check host-to-UCD scale, both sources at the wide endpoint, and continuous catalogue masking through approach, dwell and departure until the authored scene fades. |
| N49 | Keep the bright broken shock filaments and faint opposite material distinct. |
| Barnard's Galaxy | Check the blue gas knots, dust lanes and faint underlying stellar population. |
| NGC 5474 | Keep the offset component distinct from the disc and verify M101 context and narrower-card readability. The modeled M101 separation is compressed. |
| NGC 4449 | Check the connected gas and dust filaments and star-forming regions against the crowded background. |

## Remaining roster and recommendation

The 71 remaining recipes comprise V16 (6), V15 (4), V14 (17), V13 (17), V12 (6),
Stage 1-3 (13) and V17 (8). Cloud-9 stays with timed-band cues, and the six specialist
V16 recipes stay pending.

Recommend nine fixed-geometry V13 landmark holds as the next implementation group
because they reuse the renderer, direction-specific endpoint and dwell fixture exercised
here. Start preflight with SNR 0540, HH 1177, Fornax 5, NGC 185, S26, NGC 247, NGC 4522,
M49 and Mrk 71. Check Fornax 5's wide endpoint and catalogue substitutes early.
Treat any wider set based on the same contracts as a recommendation for owner review.
[Authored roster](remediation04-stage04a/inventory/AUTHORED-INVENTORY.md)
