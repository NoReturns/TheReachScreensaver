# Reach V17 Remediation 04 Stage 04B-1 - V17 layer encounters: sustained subject motion

[Roadmap](REACH-DEVELOPMENT-ROADMAP.md) / [Stage 04A-R](REACH-V17-REMEDIATION-04-STAGE-04A-R.md) /
[Review package](remediation04-stage04b-1/README.md)

Isolated development, December 10, 2026.
- **Stopped at the owner/Aster review gate. Nothing is committed** in either repository.
- Nothing was pushed, packaged, installed or promoted. No native fullscreen session ran.
- No endpoint approval and no default recipe promotion: the approved-endpoint registry is empty, and revision 1
  remains the default for all six recipes.
- Stage 04B-2 has not begun.

Baseline: Universe `88f6971b11e25faefead4f46bf5e95f9a318c5d9`, Screensaver `6c87d08a06e48b0b7ca34d174e526cc36fc2605e`.
Owner visual acceptance of `alpha-binary@3` and `comet-67p@3` is still pending and does not block this batch.

## 1. Executive disposition

Stage 04B-1 is complete at isolated-development level and awaits review.

- **Six candidate revisions (implemented).** `l-v17-luhman16@2`, `l-v17-gworionis@2`, `l-v17-wasp121@2`,
  `l-v17-hh211@2`, `l-v17-epsaur@2` and `l-v17-ss433@2`. They are on the new review channel `candidate-04b-1`, which
  also carries the preferred 04A and 04A-R candidates (`comet-67p@3`, `alpha-binary@3`, `sagittarius-a@2`).
- **What changes.** Revision 1 ends each demonstration and then holds a still frame for the rest of the observation.
  Revision 2 keeps the subject moving at the demonstration's own rate through the dwell and the departure. The
  demonstration itself is identical to revision 1.
- **Composition per encounter.** Each recipe has its own sustained composition (section 4); no motion was applied
  mechanically to all six:
  - Luhman 16: subject motion only, camera still. The illustrative cloud shear eases to rest after 40 s.
  - GW Orionis: subject motion, a slow 50° turn about the disc pole, and a 4° reframe.
  - WASP-121 b: subject motion and a 5° reframe.
  - HH 211: illustrative jet flow and a 10° reframe. The bow shocks ease to rest after 12 s.
  - Epsilon Aurigae: the disc comes to rest beside the star, then a 36° turn.
  - SS 433: deliberate near-stillness of the subject, with a slow 60° turn.
- **Joins are continuous.**
  - Demonstration to dwell: the subject clock is C1-continuous; the camera changes by at most 4.4e-9°; the card
    stays up.
  - Dwell to departure: the subject clock carries on, held in the checkpoint as `encounterMotion`; camera change
    at most 4.7e-9°.
- **Scientific anchors and navigation are unchanged.** No anchor, token, route order, catalogue entry or timing
  default changed. The subject clocks are presentation only. Every motion is labelled as modeled or illustrative
  on the card's single existing motion row.
- **Audit 04 findings.**
  - M10 is addressed for these six: the subject state is a pure function of the saved phase, so every restore
    reproduces it.
  - M01 is addressed at headless level: motion perceptibility, direction continuity and first-frame restoration
    are evidenced by captures, clips and tests. Native appearance remains a Stage 06 item.
  - M12 is measured with matched revision 1 and revision 2 runs for WASP-121 b, HH 211 and SS 433 (section 8).
- **Historical protection holds.**
  - The recipe golden is bit-identical to `3b946ea`.
  - The real-director golden matches `3b946ea` for 278 of 278 records.
  - Revision 1 of all six recipes is unchanged in definition and output, and still dispatches. The one accepted-layer
    edit (HH 211's `shock` uniform) is behaviour preserving (section 3).
- **Validation.** `test-reach-stage04b-1` passes across 48 walks (six encounters, both directions, budgets of 60,
  360, 600 and 1800 s). The bounded regression campaign passes, except the known lens-pilot fixture gap (section 7).
- **Open.**
  - Owner visual acceptance of the six candidates.
  - Whether to extend the Destination Planner for candidate revisions (section 12).
  - The card-fade join defect, which affects the 04A-R candidates in the same way but was not changed (section 11).

## 2. Starting and ending states

| Repository | Start | End (working tree, uncommitted) |
| --- | --- | --- |
| Universe | `88f6971` on `dev/2026-11-15-rendering-checkpoint` | 9 modified files, 2 new files (section 13) |
| Screensaver | `6c87d08` on `dev/2026-11-15-host-checkpoint` | 4 modified files, new test, tooling and package (section 13) |

The 04A-R infrastructure was reused unchanged:
- recipe pinning at departure commitment;
- revision-specific executable definitions;
- the voyage clock;
- checkpoint schema 2;
- shared preparation;
- the readiness instrumentation (`layer:<encounter>` subjects were already declared);
- the panorama sync frame.

Two contracts gained an optional field each (sections 3 and 5). No new shared infrastructure was added.

## 3. Recipe revisions and the `encounter-motion` composition

`ReachRecipeRevisions.ts` gains one observation composition kind, `{ kind: 'encounter-motion'; motion: string }`.
It names a frozen definition in `recipes/V17SubjectMotionR2.ts`.

How each revision 2 is built:
- It is a clone of revision 1 with `status: 'candidate'`, a provenance string and the new composition.
- Registration throws if the definition's encounter or demonstration length disagrees with the revision 1
  demonstration, so the demonstration cannot drift.
- `observationDegrees` returns 0 for the new kind. It has no Stage 03 observation orbit.

Each definition holds:
- `subjectRate`: the demonstration's own rate (1 / demonstration seconds). It never depends on the budget.
- Optional `rest` and `restSeconds`: one component eases to rest while the rest of the subject keeps moving.
- Optional `camera`: a slow orbit about the scene centre around a scene-fixed axis. It is eased in from rest at the
  join and out to rest at the end of the dwell, and capped at `maxDegrees`.
- Optional `reframe`: a small in-place pan, from rest to rest over `seconds`, then held. A dwell shorter than
  `seconds` completes it proportionally faster.
- The card entry and the motion class (`modeled` or `illustrative`).

Channel `candidate-04b-1`:

| Recipe | Revision |
| --- | --- |
| `comet-67p` | 3 |
| `alpha-binary` | 3 |
| `sagittarius-a` | 2 |
| the six `l-v17-*` recipes | 2 |

Everything else on the channel resolves to revision 1. The production channel is unchanged.

Rendering:
- `recipes/V17SubjectMotionR2Layers.ts` calls the **accepted** Stage 2 or Stage 3 layer update with the continued
  clock (`1 + rate × seconds`). The accepted code already defines every orbit, spin and flow linearly past
  progress 1, and clamps the staged cues (SS 433's widening view) at their final value.
- At 0 s it equals the accepted progress-1 state exactly (tested).
- Three components use eased-to-rest clocks instead (section 4):
  - Epsilon Aurigae's disc translation;
  - Luhman 16's zonal cloud drift;
  - HH 211's bow shocks.
- **One accepted-layer edit, behaviour preserving.** The HH 211 shader drove its bow shocks from the shared
  `clock`. It now reads a separate `shock` uniform, and the accepted update sets `shock = progress`, equal to
  `clock`, so revision 1 renders identically (tested: the accepted timeline has `shock` equal to `clock` at every
  progress). This was the only way to bring the shocks to rest without freezing the knots. No other accepted layer
  code changed.
- `ReachStage1View.update` takes an optional subject argument and uses this path only when the motion's encounter
  matches the drawn encounter.

Director:
- During an `encounter-motion` dwell the director publishes `encounterSubject = { motion, seconds }`, where
  `seconds` is the dwell's elapsed time.
- In departure it publishes the held dwell length plus the departure clock. In cruise the layer is not drawn.
- Camera orbit and reframe share one scene axis, so they commute. The pose is therefore a function of the dwell
  clock, and every restore agrees.

## 4. Per-encounter compositions and scientific rationale

Card entries replace the accepted "Time shown" row with one "Motion shown" row. No new card field or HUD element was
added.

| Recipe | Motion class | Card entry | Subject | Camera |
| --- | --- | --- | --- | --- |
| Luhman 16 | modeled | Rotation sped up about 740 times | Spins continue (7.0 h and 5.28 h periods); illustrative zonal shear eases to rest over 40 s | Still |
| GW Orionis | modeled | Star orbits sped up about 2.5 million times | Inner (241.6 d) and outer (4,217 d) orbits continue | 0.12°/s about the disc pole, 20 s ramps, 50° cap; 4° reframe over 10 s |
| WASP-121 b | modeled | Orbit sped up about 500 times | Planet and helium streams circle on the 30.6 h orbit, one orbit every 216 s; transits recur | 5° reframe over 10 s |
| HH 211 | illustrative | Illustrative jet flow, about two years each second | Knots flow outward along the fixed-length jets and the wiggle continues; the bow shocks ease to rest over 12 s | 10° reframe over 12 s |
| Epsilon Aurigae | modeled | Eclipse of 2009-11 sped up about 2 million times | Disc translation eases to rest over 16 s; disc and star texture keep moving | 0.08°/s about the vertical, 20 s ramps, 36° cap; 6° reframe over 10 s |
| SS 433 | modeled | Jet precession sped up about 750,000 times | Precession continues (162 d period), clamped whole-remnant scale | 0.1°/s about the scene x axis, 20 s ramps, 60° cap |

Rationale:
- **Luhman 16.** Rotation is observed (photometric periods). The cloud bands' zonal drift is an illustrative shader
  term that is linear in the clock. Extended to a 29-minute dwell it would wind the clouds into ever finer stripes
  (observed in the first long captures), and no observation supports that. Easing only the shear to rest keeps the
  rotation honest and the texture stable. The camera holds the accepted two-globe overview.
- **GW Orionis.** The fitted orbits are real but tiny at ring scale. A slow turn about the outer disc's pole shows the
  tilted inner ring and its shadows from changing directions. The 4° reframe keeps the disc clear of the card.
- **WASP-121 b.** The orbit is the subject. One orbit every 216 s gives several transits in a long observation.
  Revision 1 froze the planet mid-orbit.
- **HH 211.** The jet flow is illustrative, and the card says so.
  - The knots flow outward along fixed jet geometry. That is a presentation clock, not an age.
  - The large bow shocks advance during the demonstration, as observed proper motions support. In the first
    long captures they kept advancing linearly, ran off the ends of the jets, and vanished by mid-observation:
    in effect, the jets growing over thousands of years. Revision 2 brings them to rest over 12 s instead.
  - The 10° reframe moves the western lobe clear of the persistent card.
- **Epsilon Aurigae.** The demonstration shows the 2009-11 eclipse geometry. Extending the disc's linear translation
  would carry it past the reconstructed geometry (a future that was not observed), so it comes to rest beside the
  star. The slow turn then carries the observation.
- **SS 433.** At the whole-remnant scale the 162-day precession is invisible, and the accepted timeline already
  clamps the scale. Intentional stillness, with a slow camera turn, is the honest composition. It is not forced
  subject motion.

None of these adds speculative future evolution. Every component either repeats an observed or fitted cycle (spins,
orbits, precession), comes to rest (the Epsilon Aurigae disc, Luhman shear, HH 211's bow shocks), or is an explicitly illustrative,
non-cumulative flow (the HH 211 knots).

## 5. Checkpoints, restore and panorama

- **Departure phase.** The departure phase gains optional `encounterMotion: { revision, seconds }`: the source
  revision and the held dwell length.
  - It is validated strictly in `JourneyState.ts`:
    - schema 2 only;
    - a record with exactly these two keys;
    - a safe-integer revision;
    - finite seconds from 0 to 86,400;
    - a revision of the source stop that is executable and has an `encounter-motion` composition.
  - On restore the director rebuilds the held clock from that revision. A revision that is not executable throws
    `Unavailable recipe revision` (fail closed). Absent means historical behaviour.
- **Dwell restore** needs no new field: the subject clock is the saved dwell's elapsed time.
- **Mid-cruise restore** is unchanged. The leg's incoming pin (04A-R) selects the next stop's revision, and the
  departing layer is not drawn.
- **Panorama.** The sync frame gains optional `encounterMotion` (an id) and `encounterSeconds`.
  - Both or neither must be present; the id must match `^[a-z0-9:-]{1,64}$`; seconds must lie in 0 to 1e6.
  - Followers draw the subject from the shared frame, so displays agree.
  - `validFrame` in `ReachPanorama.ts` is now exported so the contract test can call it directly.

## 6. Card join correction (scoped)

Once the dwell held a moving subject, the accepted card behaviour became visible as a defect. The observation card
faded out over the last 5 s of the demonstration and faded in again at the join, an artificial re-reveal in
the middle of one continuous observation.

For `encounter-motion` visits only, the director's `observation` view now does two things:
- During a demonstration whose endpoint is held, it reports `departing: false`, so the card does not fade at the
  demonstration's end.
- During the dwell, it counts elapsed time from the start of the demonstration, so the card does not fade in again.

Revision 1 and every other recipe are unaffected; the director golden confirms this (section 7). The same defect
exists for the 04A-R candidates (`alpha-binary@3`, `comet-67p@3`). They were not changed (section 11).

## 7. Validation

Focused test: `DeveloperTools/test-reach-stage04b-1.mjs`. Report: `numeric/stage04b-1-report.json`.

| Section | Coverage | Result |
| --- | --- | --- |
| A. Registry and channels | Revision 1 immutable and default, revision 2 candidate and executable, channel dispatch, missing revision rejected, registry empty | pass |
| B. Profiles and layers | Subject clock rate, rest clocks, camera and reframe from rest to rest, peak rates; the join equals accepted progress 1; later states equal the accepted timeline extended (rest components excepted) | pass |
| C. Walks | 6 encounters × 2 directions × budgets 60, 360, 600 and 1800 s (48 walks). Pin at departure commitment; mid-cruise restore under both channels; demonstration identical to revision 1 (maximum pose difference 0); joins in both directions; dwell restores at 10, 50 and 90 %; departure hold and restore; panorama frame valid | pass |
| D. Checkpoint forgeries | 12 forged `encounterMotion` records rejected (negative, too long, string, NaN, revision 1, revision 99, string revision, extra field, not a record, other source, schema 1, unavailable); absence parses | pass |
| E. Channel change | A pinned visit is kept when the channel changes mid-visit; revision 1 dwell is a still frame | pass |
| F. Panorama | Frame field validation, both or neither | pass |

Measured across the 48 walks:
- Demonstration-to-dwell camera join: at most 4.4e-9°.
- Dwell-to-departure camera join: at most 4.7e-9°.
- Peak camera turn rate: 1.87°/s, from HH 211's 10° reframe compressed into its 8 s dwell at the 60 s budget.
  - At 360 s and longer the peak is 1.24°/s, again HH 211's reframe, which lasts 12 s.
  - The slow orbits peak at 0.12°/s or less; their pans add the rest.
  - Where an orbit's cap would be exceeded (SS 433 at 1800 s), it turns more slowly instead: 0.035°/s.

Allocated budget against actual dwell (outbound, same inbound):

| Budget | Luhman 16 | GW Ori | WASP-121 b | HH 211 | Eps Aur | SS 433 |
| --- | --- | --- | --- | --- | --- | --- |
| 60 s | 16 | 10 | 12 | 8 | 8 | 4 |
| 360 s | 316 | 310 | 312 | 308 | 308 | 304 |
| 600 s | 556 | 550 | 552 | 548 | 548 | 544 |
| 1800 s | 1756 | 1750 | 1752 | 1748 | 1748 | 1744 |

A budget below the demonstration length gives no dwell. The departure then continues the clock from progress 1,
so it stays continuous.

Bounded regression campaign (`DeveloperTools/remediation04-stage04b-1/regression.sh`, logs in `regression/`):

Run once on the final source, after the HH 211 bow-shock change and the rebuilt candidate bundle:

| Command | Result |
| --- | --- |
| `universe-tsc` (`tsc --noEmit`) | pass |
| `universe-production-build` (`vite build`) | pass |
| Universe `test-reach-journey`, `-navigation-persistence`, `-production-cycle`, `-sgra`, `-interstellar`, `-landmark`, `-cinematic`, `-info-card`, `-framing-orbits` | all pass |
| `test-reach-lens-pilot` | **fails as expected: "Supply the accepted V17 replay and gallery fixtures"**. The same result as Stage 04A-R. It is a Stage 06 certification obligation and is not counted as passed. |
| `test-reach-timing`, `test-reach-timing-boundaries` | pass |
| `test-reach-recipes` | pass. Historical revision 1 golden bit-identical to `3b946ea`. The candidate inventory assertion was extended with the six new revision 2 entries and their channel (section 13). |
| `test-reach-stage04a`, `test-reach-stage04a-r` | pass |
| `test-reach-stage04b-1` (full, 48 walks) | pass |
| Director golden, working tree against `3b946ea` | 278/278 behaviour hashes identical; error records identical. `numeric/director-golden-r-comparison.json`. |
| Route budgets | `screensaver-power` 666,007 / 685,195 / 704,383 s; `screensaver-log` 967,370 / 986,558 / 1,005,746 s. Identical to Stage 04A-R. |

An earlier run of the campaign, before the final source, found two tooling faults, both fixed before the final run:
- `test-reach-recipes` asserted the candidate list without the new revisions.
- The golden comparison script read its output path as an input.

## 8. M12 performance headroom

Method:
- Matched headless runs of revision 1 and revision 2 at the 360 s budget, same machine, same build, back to back
  (`review.mjs perf`).
- Windows: arrival, demonstration, early observation, late observation and departure. Preparation is reported
  separately from the readiness instrumentation (`layer:<encounter>` milestones).
- Frame intervals come from `requestAnimationFrame`. The `screensaver-power` profile caps rendering at 30 fps, so the
  median sits at 33.3 ms in both revisions. Headroom therefore shows in the tail (p95, p99, max) and in frames over
  50 and 100 ms.
- The runs took place on the owner's ordinary desktop under its normal background load. They are not the
  ordinary-workload memory acceptance, which remains a Stage 06 item.

Frame timing per window, in milliseconds: p95 / maximum (frames over 50 ms). p50 is 33.3 ms in every cell, and
no window in any run had a frame over 100 ms except the two noted below. `-rep` rows are the matched repeats.
HH 211 rows are from the final source (after the bow-shock change); the SS 433 and WASP-121 b first pair predate
it, and that change does not affect their shaders.

| Run | Arrival | Demonstration | Observation early | Observation late | Departure |
| --- | --- | --- | --- | --- | --- |
| WASP-121 b r1 | 33.4 / 47.7 (0) | 33.4 / 35.3 (0) | 33.4 / 34.2 (0) | 33.4 / 39.0 (0) | 38.9 / 39.0 (0) |
| WASP-121 b r2 | 33.5 / 125.7 (1) | 33.4 / 180.5 (1) | 33.4 / 33.6 (0) | 33.4 / 35.0 (0) | 33.4 / 35.2 (0) |
| WASP-121 b r1-rep | 33.4 / 35.1 (0) | 33.4 / 34.9 (0) | 33.5 / 35.1 (0) | 33.6 / 35.4 (0) | 33.5 / 35.3 (0) |
| WASP-121 b r2-rep | 33.5 / 34.1 (0) | 33.4 / 33.9 (0) | 33.4 / 39.2 (0) | 33.5 / 35.4 (0) | 33.4 / 34.2 (0) |
| HH 211 r1 | 33.7 / 34.6 (0) | 33.7 / 35.1 (0) | 33.5 / 35.3 (0) | 33.5 / 34.6 (0) | 33.5 / 35.2 (0) |
| HH 211 r2 | 33.7 / 35.5 (0) | 33.6 / 35.0 (0) | 33.5 / 34.7 (0) | 33.9 / 35.2 (0) | 33.4 / 34.4 (0) |
| HH 211 r1-rep | 33.8 / 52.0 (1) | 34.0 / 35.1 (0) | 34.1 / 37.0 (0) | 33.8 / 35.4 (0) | 33.5 / 35.2 (0) |
| HH 211 r2-rep | 33.5 / 48.9 (0) | 33.4 / 35.1 (0) | 33.4 / 34.5 (0) | 33.4 / 34.5 (0) | 33.5 / 33.9 (0) |
| SS 433 r1 | 33.5 / 71.4 (1) | 33.4 / 34.7 (0) | 33.5 / 35.1 (0) | 33.5 / 34.8 (0) | 33.5 / 47.2 (0) |
| SS 433 r2 | 38.9 / 39.0 (0) | 33.5 / 35.2 (0) | 34.0 / 35.3 (0) | 33.5 / 34.7 (0) | 33.5 / 41.6 (0) |

Preparation (readiness instrumentation, ms from the layer's request):

| Encounter | Revision 1: program ready / first visible | Revision 2 | Material |
| --- | --- | --- | --- |
| WASP-121 b | 325 / 356; repeat 258 / 282 | 247 / 270; repeat 264 / 267 | prepared |
| HH 211 | 160 / 166; repeat 184 / 218 | 159 / 178; repeat 179 / 190 | prepared |
| SS 433 | 263 / 277 | 251 / 264 | prepared |

Reading:
- **Sustained observation and departure:** no measurable cost. Revision 2's continued clock, camera
  composition and per-frame layer update stay at the 30 fps cap with p95 at most 33.9 ms in both observation windows.
- **Preparation and arrival:** identical code paths in both revisions. The layer program is prepared during cruise
  in every run.
- **Isolated spikes:** the 126 ms and 181 ms frames in the first WASP-121 b revision 2 run fell in the arrival and
  demonstration, which run identical code in both revisions. The matched repeat had none. The 71 ms (SS 433 r1)
  and 52 ms (HH 211 r1 repeat) frames are of the same kind and fell in revision 1. They are attributed to background
  activity on the shared desktop, not to either revision.
- **Overlap with an owner screensaver session:** an ordinary Windows screensaver session started at 20:30:38 local
  (section 10). It overlapped the last 3 s of the HH 211 r1 repeat and all of the r2 repeat. Those two rows are
  therefore not a clean match; the first HH 211 pair (20:26 to 20:27) and all other runs predate the session.
- **Headroom at the cap:** the measurements show the candidate adds no frame-time pressure under this profile.
  Uncapped GPU time per frame was not measured (Audit 04's per-uniform GPU breakdown remains unproven).

## 9. Visual review

Package: [remediation04-stage04b-1/README.md](remediation04-stage04b-1/README.md).
- One board per encounter: revision 1 against revision 2 at 360 s, plus 60 s and 1800 s candidate rows.
- An inbound HH 211 board.
- Join clips for all six, and dwell-to-departure clips for the two camera-composed encounters.
- Exact PowerShell preview commands per encounter, with revision and observation-duration overrides.

Agent inspection of the headless captures:
- Subjects are visible throughout all four budgets.
- After the reframes, the card no longer overlaps HH 211's lobe or GW Orionis's disc. Epsilon Aurigae's stellar halo
  comes near the card's edge late in the turn.
- Band and false-colour presentation is unchanged from revision 1.
- Luhman's clouds keep their texture at 29 minutes.
- SS 433's motion is deliberately subtle.

This is not owner acceptance.

## 10. Protected state

Tool: `DeveloperTools/remediation04-stage04b-1/protected-state.py`. It is the Stage 04A method, with the 04B-1
markers added to the owner-data content scan: `remediation04-stage04b-1`, `candidate-04b-1`, `v17-motion-r2` and
`r04s04b-1`. The check is read-only. Summary: `remediation04-stage04b-1/protected-state.json`, against the Audit 03
closeout fingerprint.

- Installed manifest 105/105.
- Installed and rollback trees unchanged (0 paths).
- Windows screensaver selection matches.
- 0 development markers in owner data.
- 79 changed paths, all in the production WebView2 profile and production logs.
- 31 unreadable files, all in the production WebView2 profile's graphics caches.
  - **Cause:** an ordinary Windows screensaver session (the installed screensaver, process `THEREA~1.SCR`, started 20:30:38 local by Windows idle
    activation) was running during the check and holds those files open. The latest owner-data write was at the
    time of the check.
  - Development tools did not launch it, and it was not touched or terminated. Per the policy, the files were not
    forced. A recheck after that session ends would close the gap, as at Stage 04A.
- Contracts:
  - No route, timing-default, catalogue, landmark or anchor file is in the Universe diff.
  - `REACH_TIMING_APPROVED_ENDPOINTS` is empty, asserted by every focused test.
  - `selectRecipe` defaults to `accepted`, and all six recipes select revision 1 by default.
- Owner journey and profile isolation: every run used in-memory stores or disposable profiles under `artifacts/`.
- No package, install, Windows setting or native fullscreen session was used.

## 11. Remaining risks and unverified assumptions

- **Native appearance unverified.** No native fullscreen session ran. Motion perceptibility on physical displays,
  panorama followers drawing the subject from the shared frame, and frame pacing outside headless Edge are Stage 06
  items.
- **Card join defect in the 04A-R candidates.** `alpha-binary@3` and `comet-67p@3` still fade the card out and in
  again at the join. The fix in section 6 is scoped to `encounter-motion`. Extending it to `binary-tour` and
  `body-spin` is a one-line change, but it touches accepted candidates, so it was left for a decision.
- **Short-budget reframes.** At the 60 s budget, HH 211's 10° reframe and Epsilon Aurigae's 6° reframe complete
  within an 8 s dwell. They stay from rest to rest but are noticeably quicker: peak 1.87°/s, against 1.24°/s at
  360 s and longer.
- **Epsilon Aurigae's token.** Token 240 is not calibrated, so reviews start one stop earlier. This does not affect
  production routing.
- **Long-dwell numerics.** The longest exercised dwell is 1756 s. The timing contract caps dwells at 3600 s, and the
  `encounterMotion` validator accepts up to 86,400 s. The clocks are double precision in the director and float32 in
  the shaders: about 41 progress units at 29 minutes, well inside float32 resolution for these terms.
- **M12 on other hardware.** Headroom was measured at the 30 fps cap on one machine. GPU-time breakdowns per uniform
  remain unproven, as in Audit 04.

## 12. Decisions

Made within scope:
- Revision 2 per recipe rather than a shared generic motion. The compositions differ per encounter.
- Subject clock at the demonstration's own rate, for C1 continuity at the join.
- The subject clock continues through the departure. No whole-cycle rounding.
- Three components come to rest rather than extrapolate: the Epsilon Aurigae disc, Luhman shear and HH 211's bow
  shocks. HH 211's needed the behaviour-preserving `shock` uniform (section 3).
- The card fade at the join was corrected for `encounter-motion` only.
- `validFrame` exported for testing.

Open for the owner or Aster:
1. Owner visual acceptance of each of the six candidates.
2. Destination Planner: a development-only host pass-through of the recipe channel and review endpoint, so the
   Planner can show candidate revisions. This would be shared native-host infrastructure, so it was not made.
3. Whether to apply the card-join correction to `alpha-binary@3` and `comet-67p@3`.
4. Authorization to commit Stage 04B-1 locally after review, and then for Stage 04B-2. The owner has ruled that
   model-based projections are permissible in principle for 04B-2; that does not authorize it.

## 13. Change inventories (uncommitted)

Universe (base `88f6971`):

```text
M  AGENTS.md                                      dynamic encounter presentation principle (+22)
M  src/main.ts                                    subject to the view, card motion row, panorama frame, inspect (+13 -3)
M  src/reach/JourneyState.ts                      departure encounterMotion type and validator (+20 -1)
M  src/reach/ReachPanorama.ts                     frame encounterMotion/encounterSeconds; validFrame exported (+9 -2)
M  src/reach/ReachRecipeRevisions.ts              encounter-motion kind, six revision 2 entries, candidate-04b-1 (+29 -3)
M  src/reach/ReachStage1View.ts                   optional subject argument (+7 -2)
M  src/reach/ReachV17Stage3Layers.ts              HH 211 `shock` uniform, equal to clock on the accepted timeline (+6 -2)
M  src/reach/ReachVoyageDirector.ts               subject clock, composition, card join, capture/restore (+79 -3)
M  src/ui/UI.ts                                   optional motion row (+3 -2)
A  src/reach/recipes/V17SubjectMotionR2.ts        frozen per-encounter definitions (138 lines)
A  src/reach/recipes/V17SubjectMotionR2Layers.ts  continued-clock layer update (30 lines)
```

Screensaver (base `6c87d08`):

```text
M  AGENTS.md                                           dynamic encounter presentation principle (+22)
M  DeveloperTools/reach-timing-fixture.mjs             optional exports of the 04B-1 modules (+6 -1)
M  DeveloperTools/test-reach-recipes.mjs               candidate inventory and channel for the six revision 2 entries (+5 -2)
M  development/REACH-DEVELOPMENT-ROADMAP.md            principle, 04B-1 status, Stage 06 reconciliation (+36 -4)
A  DeveloperTools/test-reach-stage04b-1.mjs            focused test
A  DeveloperTools/remediation04-stage04b-1/review.mjs  headless capture, motion, perf and owner preview
A  DeveloperTools/remediation04-stage04b-1/boards.py   review package boards, clips and perf summary
A  DeveloperTools/remediation04-stage04b-1/regression.sh, golden-compare.mjs, protected-state.py
A  development/REACH-V17-REMEDIATION-04-STAGE-04B-1.md
A  development/remediation04-stage04b-1/               README, visual-review, numeric, regression, protected-state.json
```

Not for commit: `artifacts/v17-remediation04-stage04b-1/` (candidate bundle, raw captures, disposable profiles,
production-build check and run logs). `artifacts/` is ignored by Git.

## 14. Roadmap and AGENTS.md

- `REACH-DEVELOPMENT-ROADMAP.md`:
  - The new permanent "Dynamic encounter presentation principle".
  - Stage 04B-1 status.
  - The 04B-2 policy note.
  - The Stage 06 reconciliation: initial-scene readiness is implemented in isolated development, pending native
    acceptance. Still outstanding: physical follower readiness, native rollback and recovery, native observation of
    the `bodyTurn` release, the Sagittarius A* departure cold-restore limitation, ordinary-workload memory
    acceptance, and lens-pilot fixture certification.
- Both repositories' `AGENTS.md` files carry the same principle as a "Dynamic encounter presentation principle"
  section.
