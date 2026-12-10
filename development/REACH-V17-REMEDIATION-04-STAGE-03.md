# Reach V17 Remediation 04, Stage 03: authored sequence pilot and historical recipe compatibility

Status: **provisionally accepted by Aster at the architectural and
isolated-development level, and closed out by
[the Stage 03 closeout](REACH-V17-REMEDIATION-04-STAGE-03-CLOSEOUT.md)**, which
resolved the historical spatial compatibility gate and corrected the 67P card. The
closeout committed both repositories locally. Nothing is pushed, promoted, packaged or
installed. Native fullscreen did not run. Stage 04 has not started. Sections 1–16
below are the original Stage 03 report; corrections from the closeout are marked
**Closeout**.

Authorization: assignment REACH-V17-REMEDIATION-04-STAGE-03 (isolated development).
Aster accepted Stage 02 at the isolated-development level. Accepted starting
checkpoints: Universe `3b946ea`, Screensaver `cdbd96b`.

Evidence: [`remediation04-stage03/`](remediation04-stage03/README.md). Bulk frames,
disposable builds and logs are in `artifacts/v17-remediation04-stage03/`, which is
gitignored.

Labels:
- **Observed**: a measurement, a harness run or a test.
- **Automated comparison**: a hash or numeric equality against the accepted tree.
- **Code finding**: established by reading the source.
- **Inference**: reasoned but not measured.
- **Artistic judgment**: a reading of the frames. It is not acceptance.
- **Pending owner acceptance**: every visual question in this report.

Browser evidence is headless Edge with ANGLE D3D11 on the RTX 4080 SUPER, at
1280×720, in disposable profiles on the isolated `reach-astronomy.example` origin.

## 1. Executive disposition

- **Gate A passed (automated comparison).**
  - Every saved authored visit now restores through a revision-keyed executable
    registry (`recipeId@revision`).
  - Revision 1 of all 139 recipes reproduces Universe `3b946ea` bit for bit: all
    137 spatial pose paths, the Alpha Centauri and Sagittarius A* executable classes,
    and real-director walks for the three pilots in both directions.
  - Unknown revisions fail closed with the existing protected recovery path. The
    newest revision is never substituted.
  - Two distinct executable revisions coexist and restore without inheritance (revision 1
    and a synthetic revision 90, for Alpha and Sagittarius A*).
- **Gate B passed (observed, numerical).**
  - The authored sequence and observation contract is implemented on the existing
    resolver and the single voyage clock.
  - Each demonstration keeps its own duration and speed. The observation dwell is
    separate and never stretches it.
  - The joins from demonstration to observation and from observation to departure
    are continuous: 0 position and 0° orientation step.
  - Observation compositions start and end at rest and depend only on the dwell
    clock, so restores at any point are exact.
- **Pilots.** Each pilot has a revision 2 candidate: its revision 1 demonstration
  unchanged, plus a living observation.
  - **Comet 67P**: the nucleus keeps turning at the demonstration's own rate, in
    whole rotations; the camera holds.
  - **Alpha Centauri**: a slow capped arc about the barycenter (24° maximum).
  - **Sagittarius A***: a slow turn about the black hole's pole through the
    existing BlackHolePass.
- **Production behavior is unchanged (code finding, automated comparison).**
  - New visits use revision 1 unless the development-only `candidate` channel is
    selected.
  - The approved-endpoint registry stays empty, so no production encounter dwells.
    Unapproved encounters, including candidates, depart exactly as before.
- **Pending:**
  - owner and Aster visual acceptance of all three candidate compositions;
  - the endpoint approvals themselves (Stage 04);
  - the inherited Stage 02 limitations (section 14).

## 2. Starting and ending repository states

| Repository | Branch | Start | End |
| --- | --- | --- | --- |
| Universe | `dev/2026-11-15-rendering-checkpoint` | `3b946ea` (3b946ea7a46aa66de1baa7989ac0648892319637), clean | Uncommitted: 9 modified files, 1 new file (section 16) |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `cdbd96b` (cdbd96ba96dcc89345bccba1d8a93fdc2244dba6), clean | Uncommitted: this report, roadmap, Stage 02 report clarifications, tools, tests and evidence (section 16) |

- The installed V17 was not a development target and was not touched.
- No Windows selection, WebView2 profile, owner journey, imagery cache, backup,
  packaging, route, order, catalogue or timing default was changed.
- Stage 02 report clarifications (assignment section 2) are recorded at the top of
  [the Stage 02 report](REACH-V17-REMEDIATION-04-STAGE-02.md).
  - Stage 02 is closed.
  - The 0.5–0.9 s cold-restore startup latency is provisionally acceptable, with
    final acceptance at Stage 06.
  - Disposed-engine late readiness completion is minor debt.
  - Simultaneous physical startup is unverified.
  - Seven direct fingerprint matches; `Engine.ts` has provenance only.
  - The stale "uncommitted" text in Sections 1 and 5 is corrected to the committed
    `3b946ea` / `cdbd96b` checkpoints.
  - The Stage 02 renderer is unchanged.

## 3. Recipe architecture before and after

**Before (code finding, `3b946ea`).**
- A checkpoint recorded `timing.recipe {recipeId, revision}`.
- Restore accepted only `revision === 1` (`timingRecipe()` always returned revision 1).
- Executable behavior was implicit in code:
  - the Alpha shot table was a module constant (`ALPHA_SHOTS`);
  - the Sagittarius A* segments were preview-class constants;
  - spatial encounters ran the encounter pose code directly.
- Any change to these would have silently changed how every saved visit restores.

**After (code finding).**
- **`src/reach/ReachRecipeRevisions.ts`** (new) is the executable registry.
  - Each `RecipeRevision` carries its kind and its frozen definition:
    - `spatial` with its encounter id;
    - `alpha-binary` with its shot table;
    - `sagittarius` with its segment table.
  - Each also carries its demonstration seconds, its observation composition, its
    status (`accepted` | `candidate`) and its provenance.
  - Revision 1 of every recipe is registered from `ReachTimingCatalogue.json`. Its
    definitions are moved verbatim:
    - `ALPHA_BINARY_SHOTS_R1` (9, 10, 8, 9, 14, 10, 8, 10, 10 s);
    - `SAGITTARIUS_SEQUENCE_R1` (five shots, 5 s hold + 12 s move, eight legs, 136 s).
  - `recipeRevision(recipe, destinationId)` returns the exact revision or
    `undefined`, never a fallback.
  - `selectRecipe(destination, channel)` chooses the revision for **new** visits
    only.
    - `accepted` (the default and production) selects revision 1 everywhere.
    - `candidate` (development only) selects revision 2 for the three pilots.
  - Revision identity is independent of the timing profile. Profiles choose
    durations; channels choose recipes; saved visits keep their saved revision.
- **`ReachExpeditionTiming.ts`.**
  - The resolver dispatches on the active recipe (saved or selected) and takes its
    demonstration seconds from that revision.
  - `canHoldTimingEndpoint(recipe, routeId)` gates dwell approval.
- **`JourneyState.ts`.**
  - Schema 2 checkpoints resolve their saved revision and validate durations against
    that revision's own definition (Alpha shot durations against its own shot table).
  - Unknown → `null`, which is the existing protected path.
  - Schema 1 checkpoints keep revision 1.
- **`ReachVoyageDirector.ts`.**
  - New visits record the selected revision. Restored visits record the saved one.
  - The Alpha cinematic and Sagittarius A* sequence are constructed from the active
    revision's definition.
  - A restore with an unregistered revision throws `Unavailable recipe revision`
    (fail closed) instead of running a different definition.
- **`ReachAlphaCentauri.ts` and `ReachSagittariusPreview.ts`.** Each now takes its
  definition as a constructor argument, defaulting to revision 1. The output is
  bit-identical (section 4).

Rule recorded in the registry: a change to restoration-relevant behavior adds a new
revision. That covers clocks, cues, shot or segment semantics, restored poses and the
observation composition. Earlier revisions stay executable. Appearance-only changes
need no revision.

## 4. Gate results

### Gate A: revision-keyed executable dispatch (mandatory before any recipe change)

| Requirement | Result | Evidence |
| --- | --- | --- |
| Historical camera paths, shots, segments, cues, durations, restore semantics preserved | **Bit-identical to `3b946ea`** | Automated comparison. `recipe-golden.mjs` on the git-archived `3b946ea` tree against the candidate tree. Covers 137 spatial pose paths (41 samples × 2 directions, sha256), the Alpha class (176 samples) and the Sagittarius A* class (273 samples, 136 s), and real-director walks for 67P, Alpha and Sgr A* × 2 directions (camera, target and 67P body quaternion every ≤2 s, plus 3 departure samples). Alpha shot seconds equal. `numeric/recipe-golden-3b946ea.json` |
| Unknown or unsupported revisions fail closed | **Pass** | Observed (`test-reach-recipes` E). Revisions 90, 999 and 0 and a recipe-id mismatch are rejected by the parser. The store refuses writes (`canWrite` false) and the saved bytes are preserved. The director throws on an unregistered saved recipe. `test-reach-timing` keeps its unknown-revision case (now 999, since 2 is registered). |
| Never substitute the latest | **Pass** | Observed (C). 148 boundary and mid-sequence restores (3 pilots × 2 directions × 2 channels) restore their saved revision. Revision 1 visits restored under the `candidate` channel stay revision 1. |
| No fabricated historical definitions | **Pass** | Code finding. Revision 1 is the accepted code and data moved verbatim. No earlier "historical" revisions were invented; synthetic revision 90 exists only inside the test process and is removed in `finally`. |
| Two executable revisions coexist without inheritance | **Pass** | Observed (D). With alpha-binary@1 and a synthetic @90 (different shot durations), each mid-sequence restore keeps its own durations. With sagittarius-a@1 and @90 (different radii and duration, 136 s vs 96 s), each keeps its own radius (44.57 vs 100.92 r_s at the sampled point) and duration. |

### Gate B: authored sequence and observation contract

| Requirement | Result |
| --- | --- |
| Existing resolver authoritative; no second clock | Code finding. Dwell duration = max(0, budget − demonstration), from the resolver, only when the endpoint is approved. Observation angles are pure functions of the dwell phase clock (`observationDegrees`). Followers receive the angle from the primary (`observationTurn` sync field). |
| Demonstration keeps its speed; observation does not stretch it | Observed. Candidate demonstrations equal revision 1 (golden comparison under the candidate channel; saved revision 2). Demonstration seconds 52 / 88 / 136 in all dwell scenarios. |
| Phases | Departure, cruise, demonstration (spatial, or Alpha shots, or Sgr A* segments), join, observation dwell, departure from observation. Flyby is unchanged (unapproved endpoints, and every production encounter, depart after the demonstration). |
| Continuous joins | Observed. Demonstration → observation: 0 position, 0° orientation, 0° body step. Observation → departure: 0° orientation. The position step (relative 0.00036) is identical to revision 1, because it comes from the existing departure motion. Observation compositions start and end at rate ≈0. |
| Power-law parameters unchanged | Observed. Packaged defaults and catalogue byte-identical to `3b946ea`; `screensaver-power` exponent 0.12, bounds 600–2700 s; route total 666,006.79 s, the same as Stage 02. |
| Living scene, not a frozen frame | Observed. The ephemeris, the jets and the procedural presentation keep running in every dwell, and revision 2 adds composed motion (sections 6–8). Revision 1 keeps the accepted static camera hold. |

## 5. Contract

`ObservationComposition` defines what follows a completed demonstration when its
endpoint is approved (code finding).

- **`hold`** (revision 1, accepted). The camera keeps the final authored pose.
- **`orbit {center, axis, degreesPerSecond, rampSeconds, maxDegrees?}`.**
  - The camera turns incrementally about `axis` (camera-up or destination pole)
    through `center` (camera target or destination).
  - The turn eases in and out with quadratic ramps.
  - The total turn is capped by `maxDegrees`.
- **`body-turn {degreesPerSecond, rampSeconds}`.**
  - The camera holds while the visited body keeps turning about its pole, on top of
    its presentation orientation.
  - The total is rounded to a whole number of rotations, so the body reaches
    departure in the orientation the demonstration ended with.

Properties:
- **Restore exactness.** A restore anywhere in a dwell recomputes the angle from the
  dwell clock. The orbit is applied as the delta between frames, from the restored
  pose (code finding; observed restores in section 9).
- **Ramps.** The rate is 0 at both ends, so the joins inherit no motion.
- **Endpoint approval.** Approval is per `recipeId@revision`.
  - The production registry `REACH_TIMING_APPROVED_ENDPOINTS` is empty.
  - Synthetic approvals (`enableSyntheticEndpointReview`) are honored only on the
    separate review route `development:v17-timing-review`, which has its own
    checkpoint key.
  - The URL parameters that enable them are refused outside the isolated D-H timing
    host in screensaver mode.
- **Panorama.** `observationTurn` is published with each primary frame and validated
  on receipt. Followers apply the primary's value; they never compute their own.

## 6. Pilot A: Comet 67P (spatial)

Candidate `comet-67p@2`: `body-turn` at 2.2715°/s with a 7.28 s ramp.
- The demonstration turns the nucleus 3.5/12.4041 of a rotation in 52 s, with a 0.14
  ease at each end. That is a held rate of 2.2715°/s, eased over 7.28 s.
- The observation continues at that held rate, eased up from the demonstration's own
  rest.
- The camera stays at the final authored pose: 9.17 km, 5.56 nucleus radii.

| Measurement | Outbound | Inbound | Source |
| --- | --- | --- | --- |
| Dwell (D-H fixture budget) | 406.9 s | 501.8 s | observed, `test-reach-recipes` F |
| Body turn at 10 / 50 / 90 % | 100.1° / 540.0° / 979.9° | 101.6° / 540.0° / 978.4° | observed |
| Whole rotations | 3 | 3 | observed |
| Join steps (position, orientation, body) | 0, 0°, 0° | 0, 0°, 0° | observed |
| Departure: body vs final demonstration | 0.0005° | 0.0007° | observed |
| Long dwell (3,548 s) | 7,920° (22 turns); departure 0.0047° | — | observed |
| Review captures (360 s budget, 308 s dwell) | 0.03° at the join, 65° early, 360° middle, 655° late, 720° final, departure 0° | identical | observed, headless |

- **Mesh, lighting and shadows.** Code finding: the existing irregular-body pipeline,
  `BodyRenderer` lighting and shadowing are used unchanged. The turn is an extra
  rotation about the pole in `turnReachV17Body`, applied only while observing that
  body. Observed: every capture has the shaded mesh and jets (boards).
- **Readiness before reveal** (observed, real-time `reveal` runs, no seeks).
  - The nucleus worker is requested at cruise start.
  - Timings from request:

    | Step | Outbound | Inbound |
    | --- | --- | --- |
    | CPU build ready | 3.46 s | 3.57 s |
    | Program ready (compiled asynchronously) | 3.63 s | 3.77 s |
    | Attached | 3.63 s | 3.80 s |

  - The cruise is about 620 s, so the mesh is resident more than 600 s before the
    reveal.
- **Cold-restore worker latency, recorded separately** (observed, 4 headless
  capture runs whose seeks cross the cruise in one task, including 2 page reloads in
  the 67P dwell).
  - Request to CPU-ready: 3.9–5.7 s.
  - Program: 0.01–0.21 s (asynchronous; no slow link).
  - Recognizable: 8.0–8.8 s after navigation.

  So after a cold restore during the 67P visit, the nucleus is absent for about 8 s.
  This is the inherited irregular-body worker latency (Stage 02 deferral; precomputed
  meshes are the recorded candidate). The latency is outside Stage 03 scope and is
  unchanged. Stills wait 3 s with the voyage held, so authoritative time stands still
  (section 11).
- **Both directions plus mid-sequence, join and observation restores**: section 9.
- **Information card** (open item at Stage 03). The card's "About three and a half
  hours during this visit" describes the demonstration. With revision 2 the nucleus
  keeps turning, so the shown interval grows with the dwell (three rotations, for
  example, show about 37 h). **Closeout:** the row now reads "About three and a half
  hours during the demonstration". No observation interval is hard-coded, because
  dwell lengths vary.

## 7. Pilot B: Alpha Centauri (multi-shot)

Candidate `alpha-binary@2`: revision 1's nine shots (the same frozen table, 88 s),
followed by an `orbit` about the camera target (the barycenter) around camera-up.
- Rate 0.06°/s with a 12 s ramp, capped at 24°.
- The capped arc keeps A and B separated in the final overview's plane.

| Measurement | Outbound | Inbound |
| --- | --- | --- |
| Shot boundaries | 9 shots at 0, 9, 19, 27, 36, 50, 60, 68, 78 s, ending at 88 s; each boundary restored (12 restores per direction and channel) | same |
| Dwell | 355.1 s | 337.2 s |
| Camera arc at 10 / 50 / 90 % | 1.8° / 10.3° / 18.8° (total 20.6°) | 1.7° / 9.8° / 17.9° (total 19.5°) |
| Start and end rate | 0.0003 / 0.0005 °/s | same |
| Joins | 0 position, 0° orientation (demonstration → dwell and dwell → departure) | same |
| Long dwell (3,512 s) | capped at exactly 24° | — |

- **No cuts in the join** (observed). The dwell starts from the final-overview pose
  with no step, and the departure starts from the arc's end pose with no step.
  Revision 1 and revision 2 departures differ only by that arc (the departure
  inherits the current camera).
- **Shot definitions and exact durations** (automated comparison): identical, from
  the same frozen table.
- **Artistic judgment.**
  - At 1280×720 the final overview shows A and B as small discs with their labels.
    The close-ups (`approach-a/b`, `observe-a/b`) show the full star discs.
  - The 24° arc is a subtle change of the binary's projected separation over several
    minutes.
  - Whether it reads as "sustained composition" is pending owner acceptance.

## 8. Pilot C: Sagittarius A*

Candidate `sagittarius-a@2`: revision 1's eight legs (the same frozen segment table,
136 s), followed by an `orbit` about the black hole around its pole.
- Rate −0.2°/s with a 12 s ramp.
- The orbit continues the final leg's direction of travel (decreasing azimuth) at the
  establishing radius (80 r_s) and latitude, so the disc and lensing keep their
  accepted geometry.

| Measurement | Outbound | Inbound |
| --- | --- | --- |
| Segment boundaries | 9 points (0, 17, 34, 51, 68, 85, 102, 119, 136 s), each with 2 mid-leg restores (18 restores per direction and channel) | same |
| Dwell | 437.7 s | 461.1 s |
| Azimuth turned at 10 / 50 / 90 % | 7.6° / 42.6° / 77.6° (total 85.1°) | 8.0° / 44.9° / 81.8° (total 89.8°) |
| Distance | 80 r_s throughout | same |
| Joins | 0 position, 0° orientation | same |
| Long dwell (3,464 s) | 690° (uncapped; continues around the pole) | — |

- **Segment constants and saved-duration semantics** (automated comparison and
  observed):
  - `SAGITTARIUS_SEQUENCE_R1` is identical, with 136 s saved demonstration duration.
  - A checkpoint whose saved demonstration duration differs from its revision's own
    duration is rejected (existing rule, now per revision).
- **Lensing** (code finding; observed). The candidate reuses the existing
  BlackHolePass and `prepareLensing`. No second lensing program exists. The link
  count is constant from startup through every observation capture
  (section 10).
- **Stage 01 decisions** are not reopened: no disc, lensing, shader, clock or framing
  change.
- **Observation readiness** (observed). `observation:sagittarius-a@1/@2` is
  recognizable in all four runs (0° off axis, shadow extent 133.75 px).
  - The lensing program is ready about 9.7 s before the Sgr A* cruise begins,
    because it is requested from the predecessor's departure (real-time `reveal`
    runs).
  - In the first pass the measure used the bare horizon radius (9.65 px) and never
    reported recognizable. The black hole is now measured by its disc or shadow, the
    same rule as the lensing subject.
- **Artistic judgment.** The slow turn keeps the disc and shadow framed. Whether
  0.2°/s is the right pace is pending owner acceptance.
- **Closeout correction.** An earlier version of this bullet said the turn
  "presents the disc's changing inclination". That is wrong. The orbit is a rigid
  turn about the disc's own normal (the black hole's pole), so the viewing
  inclination stays constant at the establishing latitude. What changes is the
  azimuthal vantage: the disc's streak pattern and the lensed background sky turn
  through the view (closeout section 5).

## 9. Timing and boundaries

- **Profiles** (observed, `test-reach-timing`, `test-reach-recipes` I). Historical
  (A–D audit), `screensaver-power`, `screensaver-log` and `game-example` resolve as
  before.
  - Revision selection is independent of the profile.
  - A saved revision wins over any channel and profile.
  - Route totals:
    - `screensaver-power`: 666,006.79 / 685,194.79 / 704,382.79 s;
    - `screensaver-log`: 967,370.29 / 986,558.29 / 1,005,746.29 s.

    Both are unchanged from Stage 02.
  - `game-example` is refused for the screensaver route by design; it is covered by
    `test-reach-timing`.
- **Saved durations.** Demonstration and dwell `completedDemonstration` are checked
  against the saved revision's seconds. An Alpha shot's saved duration is checked
  against that revision's shot table.
- **Independent clocks.** Observation angles use only the dwell phase clock.
  Presentation clocks (ephemeris, jets, Stage 01 shared clocks) are untouched.
  Followers apply the primary's angle; the BroadcastChannel test received 143.05°.
  **Closeout:** this Node `BroadcastChannel` test validates the sync contract only.
  It is not a physical panorama renderer test.
- **Long dwell.** 1-hour budgets for each pilot:
  - 67P stays in whole rotations;
  - Alpha stays capped;
  - Sgr A* keeps turning;
  - every one ends at rest with a continuous departure.
- **Exact boundaries.**
  - 148 deterministic restores at and between sequence boundaries.
  - Dwell restores at 10, 50 and 90 %, and at the departure join, match continuous
    playback.
  - `test-reach-timing-boundaries` passes.
- **Browser restores** (observed, headless `--restore`). A page reload in the same
  disposable profile restored:
  - `shot-2` (67P);
  - `cross-to-b` (Alpha);
  - `strong-lensing` (Sgr A*);
  - the dwell `middle` (all).

  Each resumed its saved revision and phase. The visible pose matches the
  pre-reload still to within the ~0.2 s that elapses before the hold (boards,
  `middle-restored`). **Closeout:** these browser comparisons therefore allow that
  ≈0.2 s difference. Exact restore equality is established numerically, not by the
  browser frames.

## 10. Renderer readiness and lifecycle

Stage 02 rules (inherited) and how Stage 03 follows them:
- **Programs** (code finding). No new program, shader or material is introduced.
  - The 67P turn is a rotation.
  - The Alpha and Sgr A* orbits move the camera.
  - The existing preparation paths stay authoritative:
    - `compileProgramsAsync` / `prepareEncounterProgram`;
    - point-layer preparation from departure;
    - the irregular worker request at cruise start.
- **No first-draw or synchronous linking** (observed). Across 12 capture runs, 6
  reveal runs and 3 restores:
  - link calls slower than the probe threshold: **0**;
  - page exceptions: 0;
  - program links are constant from startup through every observation and
    departure capture of a page: 26–28 per page, 20 after a mid-run reload.
- **Lensing.** One shared program, reused (code finding and the link counts).
- **`renderReadiness`.** A new subject `observation:<recipe@revision>` marks:
  - `eligible` when the dwell starts;
  - `recognizable` from screen geometry: target within 30° of the view axis and
    extent ≥ 12 px;
  - `stable` at half the dwell.

  Extent is measured as follows:
  - the body radius;
  - for the Alpha barycenter, half the A–B separation;
  - for a black hole, its disc or shadow, as in `markLensingReadiness`.

  Results (observed, headless):
  - `observation:comet-67p@1/@2`: 7.4° off axis, 137 px.
  - `observation:alpha-binary@1/@2`: 0°, 234 px.
  - `observation:sagittarius-a@1/@2`: 0°, 134 px.

  All twelve runs reached `eligible`, `recognizable` and `stable`. **Closeout:**
  `recognizable` here is geometric framing only, and `stable` is the dwell midpoint.
  Neither verifies drawn resources or renderer stability. Resource readiness is on
  the `irregular:`, `lensing:` and program subjects (closeout section 6). Real-time
  reveal runs show preparation completing well before arrival. They were stopped once
  readiness was recorded, so they are not complete approach-to-arrival traversals:
  - 67P nucleus attached 3.6–3.8 s into a ~620 s cruise;
  - Alpha stellar programs ready about 9.8 s before cruise start;
  - Sgr A* lensing program ready about 9.7 s before cruise start.
- **Preparation is not a timing authority.** Readiness only records; it never moves
  voyage time (code finding).
- **Primary/follower sync.** `observationTurn` is published and validated. Followers
  use it, so they need no new sync shader linking (code finding; Node BroadcastChannel
  test).
- **Disposal.** Observation state lives in the director's phase. Nothing is
  allocated per frame beyond existing scratch vectors. Nothing needs disposal (code
  finding).
- **Inherited and not resolved:**
  - ephemeris residency;
  - irregular-body worker latency (measured in section 6);
  - the Milky Way bulge hitch;
  - Radio Arc and Milky Way framing;
  - simultaneous physical cold startup;
  - the native WebView2 lifecycle.

## 11. Visual evidence and preview instructions

Boards are in [`remediation04-stage03/boards/`](remediation04-stage03/boards/):
- `<pilot>-<direction>-sequence.jpg` shows the authored sequence.
- `<pilot>-<direction>-observation.jpg` shows revision 1 (top) against revision 2
  (bottom):
  - final demonstration frame;
  - join;
  - early, middle, middle-restored, late and final dwell;
  - departure +2 s.

All 12 full runs (19 frames at most per run) and their `record.json` files are in
`artifacts/v17-remediation04-stage03/review/`.

| Kind | Content |
| --- | --- |
| Numerical | Golden hashes, restores and dwell measurements (`numeric/`) |
| Automated comparison | Revision 1 bit-identical to `3b946ea`; candidate demonstration bit-identical to revision 1 |
| Code findings | Architecture, guards and the no-new-program finding |
| Artistic judgment | Section 6–8 notes |
| Pending owner acceptance | All three compositions, their pace and the 67P card text |

Capture method (observed, corrected during this stage):
- The first capture pass took each still two animation frames after an instant seek.
- The 67P nucleus and Alpha's star views had not been prepared yet, so those frames
  showed an empty sky. This was a harness artifact, not a sequence defect: the
  numerical state was correct.
- Stills now wait 3 s with the voyage held. Authoritative time does not advance while
  held, so each still remains at its exact phase time.
- The baseline-build (`3b946ea`) pass has no hold facility. It records only the phase
  walk at each boundary, and its frames precede cold preparation. It is not used for
  visual comparison; revision 1 in the candidate build is the historical visual
  reference, and it is numerically identical to `3b946ea`.

Preview: exact PowerShell commands, point names and options are in the
[evidence README](remediation04-stage03/README.md#preview-commands-windows-powershell).
A preview:
- opens an ordinary Edge window in a disposable profile;
- waits for startup readiness;
- seeks to the named point with the voyage held;
- then plays in real time until you close it.

For historical versus revised, use `--revision 1` or `--revision 2`; for both
directions, `--direction outbound` or `--direction inbound`.

## 12. Regressions

Logs are in [`remediation04-stage03/regression/`](remediation04-stage03/regression/), from
`DeveloperTools/remediation04-stage03/regression.sh`.

| Check | Result |
| --- | --- |
| Universe `tsc --noEmit` | pass |
| Universe production build (vite) | pass |
| `test-reach-journey`, `-navigation-persistence`, `-production-cycle` | pass |
| `test-reach-sgra`, `-interstellar`, `-cinematic`, `-landmark` | pass |
| `test-blackhole-panorama-projection`, `test-stellar-seeds`, `test-woh-g64`, `test-reach-solar-ephemeris`, `-info-card`, `-framing-orbits` | pass |
| `test-reach-lens-pilot` | **Not certified (outstanding, unchanged).** It needs the accepted V17 replay and gallery fixtures, which are not in either repository; exit 1 at that assertion. No fixtures were fabricated. |
| Screensaver `test-reach-timing` | pass (unknown-revision case now uses 999) |
| `test-reach-timing-boundaries` | pass |
| `test-reach-timing-headless` (candidate bundle) | pass: startup, live reload, seek, follower, isolation and last-known-valid restart |
| `test-reach-recipes` (Gates A/B, new) | pass |
| Route budget (`inspect-reach-timing`) | unchanged (section 9) |

Protected contracts (observed in the tests above, plus code finding):
- 250 destinations and 498 legs.
- Hercules A turnaround at token 176.
- Route, identity hashes and anchors unchanged.
- Timing budgets unchanged.
- Namespace isolation: the review route has a separate checkpoint key, and the
  ordinary timing route ignores synthetic approvals (`test-reach-recipes` G).
- Empty approved-endpoint registry, asserted at the start and end of
  `test-reach-recipes`.

No complete real-time route traversal was run.

## 13. Protected state

`DeveloperTools/remediation04-stage03/protected-state.py` is read-only. It is the
Stage 01/02 method plus a byte scan of every owner file for the Stage 03 markers:
- `v17-timing-review`;
- `reachEndpointReview`;
- `reachRecipeChannel`;
- `remediation04-stage03` (UTF-8 and UTF-16).

It was run at 16:43 UTC, after all browser runs, against the Stage 02 closeout
fingerprint (`artifacts/v17-remediation04-stage02/protected/owner-closeout-stage02.json`).
Result: [`remediation04-stage03/protected-state.json`](remediation04-stage03/protected-state.json).

| Check | Result |
| --- | --- |
| Installed V17 manifest | **105 / 105** files match |
| Installed or rollback files changed | **0** |
| Windows screensaver selection | **Matches the baseline** |
| Owner files compared | 11,988 baseline, 11,988 now |
| Changed paths since the Stage 02 closeout | **0** |
| Development markers in owner data (path and content) | **0** |
| Unreadable files | 0 |

- **Approved-endpoint registry.** Empty: asserted at the start and the exit of
  `test-reach-recipes`, and no endpoint file was changed.
- **Browser runs.** Every run used a disposable `--user-data-dir` under
  `artifacts/v17-remediation04-stage03/`, deleted on exit, on the
  `reach-astronomy.example` origin. All were headless except the four early `reveal`
  runs (section 14).
- **Remote actions.** None: no push, commit, install, packaging, Windows selection
  change, backup removal or native fullscreen run.
- **Owner workload.** No owner application, process or cache was touched, closed or
  cleared.

## 14. Remaining issues and limitations

- **Owner and Aster visual acceptance** is pending for:
  - the 67P continued rotation;
  - the Alpha 24° arc;
  - the Sgr A* polar turn and its pace;
  - whether each reads as a living observation.

  The candidates are not approvals.
- **67P information card.** "About three and a half hours during this visit" is
  accurate for the demonstration but not for a long revision 2 observation.
  **Closeout:** corrected to "during the demonstration".
- **Dwell only with approval.** Every dwell in this report uses a synthetic review
  approval. Production stays sequence-only until Stage 04 approves endpoints.
- **Sgr A* long dwell** keeps turning without a cap: 690° in one hour. This is
  deliberate, but should be confirmed.
- **Cold-restore irregular worker latency.** After a cold restore during the 67P
  visit, the nucleus appears 8.0–8.8 s after navigation (section 6). Ordinary
  playback is covered, because preparation starts at cruise start. This is an
  inherited Stage 02 deferral, unchanged here.
- **Harness defect corrected during the stage.**
  - `review.mjs reveal` first ran in a visible (windowed, not fullscreen) Edge window
    for the 67P and Alpha runs, about 2 minutes each, on the owner's desktop.
  - It was made headless before the Sgr A* runs.
  - No owner application was affected and no fullscreen session ran.
- **Inherited:**
  - ephemeris residency;
  - Milky Way bulge hitch;
  - Radio Arc and Milky Way framing;
  - simultaneous physical cold startup;
  - native WebView2 lifecycle;
  - `test-reach-lens-pilot` fixtures;
  - native and three-monitor validation.
- **Unverified:**
  - panorama followers in a real three-monitor run (Node BroadcastChannel only);
  - native fullscreen;
  - ordinary-workload memory.

## 15. Stage 04 handoff

- Use the registry for every recipe change. A restoration-relevant change means a
  new revision with a frozen definition; never edit an accepted revision.
- Endpoint approvals belong in the production registry per `recipe@revision`, one at
  a time, with evidence and owner visual acceptance. The review route and
  `reachEndpointReview` are the evidence path. They are not an approval mechanism.
- Promoting a candidate means changing `selectRecipe`'s `accepted` map. That needs
  explicit authorization. Saved revision 1 visits keep restoring as revision 1.
- Reuse the `observation:<key>` readiness subject and the `review.mjs` capture method
  (held settle) for new compositions.
- Remaining encounter work for Stage 04 and 05 stays as listed in the roadmap.

## 16. Exact proposed commit inventories

Both repositories are uncommitted. Committing requires review authorization.
**Closeout:** the commits were authorized by the closeout assignment. The exact
committed inventories, including the closeout additions, are in
[closeout section 9](REACH-V17-REMEDIATION-04-STAGE-03-CLOSEOUT.md#9-commits-and-working-trees).

**Universe** (`dev/2026-11-15-rendering-checkpoint`), proposed message
`feat(reach): revision-keyed authored recipes and pilot observation candidates (Remediation 04 Stage 03)`:

| File | Change |
| --- | --- |
| `src/reach/ReachRecipeRevisions.ts` | new: executable registry, revision 1 definitions, three candidates, channels, `observationDegrees` |
| `src/reach/ReachExpeditionTiming.ts` | revision dispatch, review route id, synthetic review approvals (review route only), channel |
| `src/reach/JourneyState.ts` | restore by saved revision; fail closed; per-revision duration checks |
| `src/reach/ReachVoyageDirector.ts` | active revision, fail-closed restore, observation composition, observation getters |
| `src/reach/ReachAlphaCentauri.ts` | shot table from the registry (constructor argument) |
| `src/reach/ReachSagittariusPreview.ts` | segment table from the registry (constructor argument) |
| `src/reach/ReachV17Stage3.ts` | optional observation turn about the pole |
| `src/reach/ReachPanorama.ts` | optional `observationTurn` sync field |
| `src/reach/ReachTimingDevelopment.ts` | channel pass-through |
| `src/main.ts` | development-only review parameters and guards, sync publish and apply, `__reachTiming` seek, hold and inspect, observation readiness |

**Screensaver** (`dev/2026-11-15-host-checkpoint`), proposed message
`docs(reach): Remediation 04 Stage 03 report, recipe tests, evidence and tooling`:

| File | Change |
| --- | --- |
| `development/REACH-V17-REMEDIATION-04-STAGE-03.md` | new: this report |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | Stage 03 status and review requirements |
| `development/REACH-V17-REMEDIATION-04-STAGE-02.md` | Aster clarifications; Sections 1 and 5 state corrected |
| `development/remediation04-stage03/` | new: `README.md`, `numeric/` (golden, recipes report, captures), `boards/` (12), `regression/`, `protected-state.json` |
| `DeveloperTools/test-reach-recipes.mjs` | new: Gate A/B regression |
| `DeveloperTools/remediation04-stage03/` | new: `recipe-golden.mjs`, `review.mjs`, `boards.py`, `regression.sh`, `protected-state.py` |
| `DeveloperTools/reach-timing-fixture.mjs` | `REACH_WEB_ROOT` override; registry, Alpha and Sagittarius modules exported |
| `DeveloperTools/test-reach-timing.mjs` | unknown-revision case uses 999 |

Not for commit: everything under `artifacts/v17-remediation04-stage03/` (gitignored).
