# Reach V17 Remediation 04, Stage 03 closeout

Status: **Stage 03 provisionally accepted by Aster at the architectural and
isolated-development level, subject to this bounded closeout. The historical
spatial compatibility gate is resolved with a small correction (section 2).**
Committed locally in both repositories (section 9). Nothing is pushed, promoted,
packaged or installed. Native fullscreen did not run. Stage 04 has not started.

Authorization: assignment REACH-V17-REMEDIATION-04-STAGE-03-CLOSEOUT. The full
validation campaign was not repeated. Starting points: Universe `3b946ea` and
Screensaver `cdbd96b`, plus the uncommitted Stage 03 work described in the
[Stage 03 report](REACH-V17-REMEDIATION-04-STAGE-03.md).

Evidence: [`remediation04-stage03/closeout/`](remediation04-stage03/closeout/).

Labels: **Observed** (a test or measurement), **Code finding** (read from the
source), **Inference** (reasoned, not measured), **Pending owner acceptance**
(every visual question).

## 1. Owner loading and performance policy

The owner clarified the preferred loading behavior. It is now recorded in both
repositories' `AGENTS.md` ("Loading and preparation policy"), in the
[roadmap](REACH-DEVELOPMENT-ROADMAP.md#loading-and-preparation-policy) and here:

- Initial startup latency is secondary to smooth ongoing rendering.
- A loading screen or blank screensaver start of several seconds is acceptable.
  Your Eyes in Space already uses an initial loading screen.
- The Reach may prepare required resources before revealing its initial scene.
  Prefer that to visible stalls, incomplete initial encounters or repeated
  synchronous loading during operation.
- Departure and cruise provide asynchronous preparation opportunities. Normal
  arrival, observation and departure should stay smooth.
- Do not sacrifice ongoing rendering continuity merely to reduce startup latency.
- Loading and preparation must not corrupt journey state or introduce another
  timing authority. Any initial preparation wait must be bounded and recoverable.

Dispositions:
- The additional Stage 02 startup latency (0.5–0.9 s to the first completed frame)
  is **accepted as a design trade-off**. Native presentation of the initial loading
  behavior stays a Stage 06 validation item.
- The inherited 67P cold-restore worker latency (nucleus absent 8.0–8.8 s after a
  cold restore during the visit) stays tracked. A bounded initial-scene readiness
  gate, rather than revealing an incomplete encounter, is a **future candidate**. It
  is not implemented in this closeout.

## 2. Historical spatial recipe isolation (gate)

### Findings (code finding)

**What the spatial registry freezes.** A spatial `RecipeRevision`
(`src/reach/ReachRecipeRevisions.ts`) froze only data:
- `recipeId`, `revision`, `destinationId`, `demonstrationSeconds`;
- `observation` (the composition after the demonstration);
- `encounterId`, a string such as `comet67p`.

It held no executable camera. The encounter id is a key into shared code.

**Where the camera constants and pose functions live.** At Stage 03 the director's
`developerPose(stop, progress)` (`ReachVoyageDirector.ts`) always called
`reachDeveloperPose(encounter, …)` (`ReachStage1.ts`). That dispatches on the
encounter id across the per-release modules: V12–V17 stage modules, ORC 1 and the
Whirlpool companion. For example, 67P runs:
- the module-level, mutable shot table `shots.comet67p` in `ReachV17Stage3.ts`
  (exported as `reachV17Stage3Shots`);
- the body frame `bodyAxes(…)` and its ease `turned(…)`, also in `ReachV17Stage3.ts`;
- the shared Hermite interpolator `reachV17ShotPose(…)` in `ReachV17Stage1.ts`, used
  by the V17 encounters;
- the director's own centre, radius, pole and inbound mirroring in `developerPose`.

Alpha Centauri and Sagittarius A* freeze more, but not everything:
- Their tables (`ALPHA_BINARY_SHOTS_R1`, `SAGITTARIUS_SEQUENCE_R1`) are frozen
  per revision.
- The code that interprets the tables is shared, version-unaware class code:
  - `ReachAlphaCentauri.update`: stage positions `aClose`, `aFar`, `wide` and the
    lerps;
  - `ReachSagittariusPreview.pose`: log-radius and angle interpolation.

**Could revision 1 and a future spatial revision have independent cameras?** Not at
Stage 03. The director ignored the revision when posing a spatial encounter, so
every spatial revision of a recipe flew the same camera. A Stage 04 camera change
had two options, and both were unsafe:
- edit the shared code, which also changes revision 1;
- add an id branch inside shared code, which leaves revision 1 dependent on code
  that serves both.

**Could editing a shared spatial pose function change historical restoration?**
Yes. Revision 1 restores by running today's shared code at the saved progress.
- Observed in the probe below: a +1.2 change to one distance in the shared 67P
  table moves the restored revision 1 camera by 51 % of its distance at
  progress 0.39.
- The golden fixture detects such a change:
  - the 137 spatial pose hashes, from `reachDeveloperPose` directly;
  - the director walks for the three pilots;
  - `test-reach-recipes` section B.

  The architecture did not prevent it. Protection was by detection, not by
  construction.

### Correction (implemented; small)

- **`ReachRecipeRevisions.ts`**:
  - A spatial revision may carry its own executable camera,
    `camera?: SpatialCameraDefinition` (`{ id, pose(input) }`).
  - `SpatialCameraInput` holds scene geometry only:
    - encounter id, centre, radius, field of view;
    - progress from the voyage clock;
    - direction and pole.

    It carries no clock or route state, so a camera cannot become a timing
    authority.
  - Revision 1 of every recipe has no camera, so it runs the accepted pose code.
- **`ReachVoyageDirector.ts`**:
  - `developerPose` asks `spatialCamera(stop)` for the camera:
    - during a visit, it uses the saved or active revision;
    - otherwise, it uses the revision that a new visit would select. The approach
      aims at that revision's first pose.
  - The director calls `camera.pose(…)` when a camera is present.
  - Otherwise it calls `reachDeveloperPose(…)` with exactly the same arguments as
    before.
- **Behaviour change: none for any registered revision** (code finding; observed).
  - No registered revision has a camera, which section D2 asserts for all 139
    recipes.
  - The golden comparison stays bit-identical.

### Targeted regression (observed: `test-reach-recipes` section D2)

A synthetic `comet-67p@90` is registered inside the test process and removed in
`finally`. It flies a deliberately different demonstration with its own constants
and no shared pose code: a 150° arc at 7 nucleus radii and 25° elevation.

| Check | Result |
| --- | --- |
| Same mid-demonstration checkpoint (20 s) restored as @1 and as @90 | Each restores as itself. @1 equals the uninterrupted run (≤1e-6). @90 equals its own camera at the restored progress (≤1e-6). |
| Different spatial behaviour | Distance 2.19–2.72 radii (@1) against 7.00 (@90). Orientation differs by 148–157° at progress 0.39, 0.49 and 0.68. |
| Independent re-restore | Both revisions re-restored mid-demonstration and matched continuous playback at +0.5 s and +3 s |
| Shared pose-code edit probe | Revision 1 moves by 51 % of its distance. Revision 90 is unchanged (≤1e-9). The table is restored, then rechecked. |
| Completion | @90 departs at its revision's 52 s. Join step: 4.6e-5 relative position and 0.003° over a 2 ms window. |
| Golden after the probe | All 137 spatial hashes rechecked bit-identical |

Report: `remediation04-stage03/closeout/recipes-report.json` (`spatialCoexistence`).

### How Stage 04 must make spatial recipe changes

1. **Never edit shared encounter pose code or shot tables.** That covers
   `reachDeveloperPose` and every per-release `*Pose`, `shots`, `scenes`,
   `bodyAxes` and `turned` that a revision 1 recipe reaches, plus
   `reachV17ShotPose`. Any edit changes revision 1. The golden fixture fails, and
   it is the release gate.
2. Add a revision with `camera` set to a definition in a **new module of its own**
   (for example `ReachRecipeCameras/comet-67p-r3.ts`). Copy the constants it needs
   instead of importing mutable shared tables. Freeze its data.
3. Keep `demonstrationSeconds` and the observation composition in the revision as
   now. The checkpoint validator already checks durations per revision.
4. **Approach vantage.** The cruise toward a stop aims at the selected revision's
   first pose. Cruise checkpoints do not record a recipe. A new revision should
   therefore start from the same progress-0 pose as the revision it replaces.
   Otherwise a cruise saved before promotion could arrive with a step.
   Alternatively, Stage 04 extends the cruise checkpoint to record the target
   recipe. That is a contract change, so check it in both repositories.
5. **Body presentation.** The demonstration's body orientation
   (`turnReachV17Body`, `bodyAxes`, `turned`) is still shared and keyed only by
   progress. A revision that needs a different body turn needs its own
   body-orientation definition on the same pattern. That is not implemented here.
6. **Alpha and Sgr A* interpreters.** A change to how shots or segments are flown
   (not only to the table values) needs a versioned interpreter. It cannot be an
   edit to `ReachAlphaCentauri.update` or `ReachSagittariusPreview.pose`.
7. Extend the golden fixture for every new revision. Rerun section B on every
   change to shared encounter code.

## 3. Comet 67P

**Jets stay attached (code finding).**
- The dust jets are a child mesh of the nucleus mesh: `mesh.add(makeDustJets(…))`
  in `IrregularBody.adopt`.
- Their origins and headings are attributes in body axes, so the jets inherit the
  body's world transform every frame, including the observation turn.
- There is no second transform path that could drift.
- The Stage 03 captures show the jets on the nucleus through 720° of observation
  turn in both directions (`boards/67p-*-observation.jpg`).

**Lighting and shadows stay coherent (code finding).**
- `turnReachV17Body` writes the turned orientation into `body.rotation` before
  `bodies.update` runs (`main.ts`). The observation turn is a rotation about the
  pole, and the basis stays orthonormal: `across = long × pole`.
- `BodyRenderer` uses that same quaternion for the group (`group.quaternion.copy(b.rotation)`).
- It passes the quaternion to `IrregularBody.castShadows(sun, body.rotation)`, which
  transforms the Sun into body axes.
- The shadow map, the surface shading and the jets' `sunLocal` (jet strength and
  flow phase) all derive from that one quaternion in the same frame.
- Inference: a turned nucleus cannot show a shadow or a jet illumination that
  belongs to another orientation.

**Information card (corrected).** The "Time shown" row now reads "About three and
a half hours during the demonstration", formerly "during this visit".
- The interval is the demonstration's turn: 3.5 of 12.4041 h.
- No observation interval is hard-coded, because dwell lengths vary.
- The text is shared by revision 1 and the candidate. It is appearance-only and
  needs no revision.
- `test-reach-info-card` passes.

**Effective rotation rate after whole-turn rounding** (observed,
`rotation-rate.mjs` on the executable `observationDegrees`):
- The demonstration's held rate is 2.2715°/s, about 282 times the real rotation.
- The observation composition eases in and out over 7.28 s. Its total is
  `360 × round(2.2715 × (dwell − 7.28) / 360)`.

| Visit budget (s) | Dwell (s) | Turns | Held rate (°/s) | × demonstration rate |
| --- | --- | --- | --- | --- |
| 60 (`game-example` upper) | 8 | 0 | 0 | 0 |
| 120 | 68 | 0 | 0 | 0 |
| 138 | 86 | 0 | 0 | 0 |
| 140 | 88 | 1 | 4.46 | **1.96** |
| 180 | 128 | 1 | 2.98 | 1.31 |
| 240 | 188 | 1 | 1.99 | 0.88 |
| 300 (expedition lower) | 248 | 2 | 2.99 | 1.32 |
| 360 (review budget) | 308 | 2 | 2.39 | 1.05 |
| 420 | 368 | 2 | 2.00 | 0.88 |
| 459 / 554 (D-H fixture) | 407 / 502 | 3 / 3 | 2.70 / 2.18 | 1.19 / 0.96 |
| 600 (expedition upper) | 548 | 3 | 2.00 | 0.88 |
| 1800 | 1748 | 11 | 2.27 | 1.00 |
| 3600 | 3548 | 22 | 2.24 | 0.99 |

- **Short dwells** (under 86.5 s): zero turns. The nucleus stops after the
  demonstration while the camera holds. No dwell is ever "fast".
- **Just above 86.5 s**: one forced turn at up to 1.96 times the demonstration
  rate. This is the worst case.
- **Ordinary dwells** (expedition budgets of 300–600 s): 0.88–1.32 times the
  demonstration rate, so the speed differs from visit to visit by up to about a
  third.
- **Long dwells**: within 2 % of the demonstration rate.
- **Join**: the revision 1 demonstration eases to rest at its end, and the
  composition eases up again. The nucleus slows to a stop and restarts over about
  15 s (7.28 s each side). The rate is never discontinuous.

**Could departure inherit the final observation orientation instead?** Yes, but
not as a small change (code finding; not implemented).
- The body's presented orientation has no memory. It is a pure function of
  `(progress, observationTurn)`.
  - During departure, progress is 1 and the observation turn is 0, so the
    departure shows the demonstration's final angle.
  - When the stop is not the camera target, the body sits at progress 1.
  - Whole turns are what make the departure continuous.
- A constant-rate turn (`rate × travel`, unrounded) would need:
  - a departure-phase value for the final turn, saved in the departure checkpoint,
    or recomputed from a saved dwell length. That is a checkpoint contract change
    in both repositories (`JourneyState` parsing, panorama `observationTurn`
    publishing during departure).
  - a rule for when the body returns to its canonical orientation after the
    camera leaves. It should be once the body is far below one pixel, to avoid a
    visible snap.
  - a new recipe revision (for example `comet-67p@3`), because restored departure
    behaviour changes.
- Aster prefers a consistent rate. The trade-off is one more checkpoint field and
  a new revision, against the rate variation shown above. This is recorded for
  Stage 04. The existing `comet-67p@2` stays checkpointed as a candidate with this
  limitation tracked.

## 4. Alpha Centauri

Disposition (Aster):
- **Accepted** as the architectural multi-shot and observation pilot. The historical
  demonstration and its close-ups are retained.
- `alpha-binary@2` is **retained as an unapproved candidate**. Its observation
  composition is not visually approved for production:
  - A and B read as two small labelled points;
  - the 24° capped arc lacks interest for an extended observation;
  - the information card crowds a stellar label in some captures.
- **Stage 04 carries** the sustained composition and the card and label placement.
  - No stellar size, distance or system geometry may be falsified.
  - No artistic pass was made in this closeout.

## 5. Sagittarius A*

Disposition (Aster): the polar-orbit observation composition is **provisionally
accepted**. Retained:
- the demonstration;
- the 0.2°/s observation orbit, uncapped;
- the shared BlackHolePass and lensing preparation;
- continuous astronomical animation.

About 690° in a one-hour budget is acceptable. No artistic or shader change was
made.

**Wording correction (code finding).**
- The orbit is a rigid rotation of the camera position and orientation about the
  black hole's pole, through the black hole (`updateObservationComposition`).
- The disc normal is that same pole (`BlackHolePass`: `uDiskNormal` from
  `body.pole`).
- The camera therefore keeps the establishing latitude, 42° above the disc plane,
  at a constant 80 r_s.
- **The viewing inclination does not change.** The projected disc shape, the
  shadow and the geometry of the beaming asymmetry stay fixed (inference from
  axisymmetry).
- What changes is the azimuthal vantage:
  - the disc's procedural streak pattern, defined in the disc frame, turns through
    the view;
  - the lensed background sky sweeps behind the hole.
- The Stage 03 report's "presents the disc's changing inclination" is corrected
  there.

## 6. Observation HUD and readiness

**HUD contract (code finding).** `ReachVoyageDirector.countdown.phase` names the
**next event being counted down to**, not the current activity:
- `NEXT` during cruise counts to arrival;
- `DEPART` during any observe or flyby stage counts to departure;
- `CRUISE` during the departure stage counts to cruise start, and names the next
  destination.

`ReachCountdownOverlay` renders `${phase}: NAME mm:ss`. The phase is shared beyond
display:
- the panorama sync frame (`'NEXT' | 'DEPART' | 'CRUISE'`, validated);
- the composition target;
- the preparation look-ahead;
- `markLensingReadiness` (`phase === 'DEPART'`).

So "DEPART: COMET 67P 05:12" during a dwell is **inherited, intentional countdown
terminology**. It means "departs in 05:12". It reads like an active departure,
however, and the dwell makes that visible for minutes.

Recommendation for Stage 04 (presentation only; no new clock):
- Keep the `countdown.phase` enum and the sync contract unchanged.
- Derive a separate display label from the existing director stage:
  - `OBSERVING COMET 67P · DEPARTS IN 05:12` (demonstration and dwell alike);
  - `LEAVING COMET 67P · NEXT: X IN 00:08` (departure stage);
  - `EN ROUTE TO X · ARRIVAL IN …` (cruise).
- Followers receive the label through the existing primary frame, or derive it from
  the same synced phase and stage. They never compute their own.
- The Alpha shot labels and the terminal `OBSERVE` / `ARRIVED` forms stay.

**Readiness instrumentation (code finding; limitations documented, not changed).**
`markObservationReadiness` (`main.ts`, development instrumentation only):
- `recognizable` is geometric framing only: the target within 30° of the view
  axis and an expected extent of at least 12 px. It does not check that the
  subject's resources are drawn:
  - after a cold restore in the 67P dwell, the subject can be marked recognizable
    while `irregular:comet67p` has not attached (about 8 s);
  - for Alpha, the stellar programs are not consulted;
  - for Sgr A*, the lensing program is not consulted.
- `stable` is an elapsed milestone: dwell clock at least 50 % and already
  recognizable. It is not a measure of renderer stability. Likewise,
  `markLensingReadiness` marks `stable` merely while `phase === 'DEPART'`.
- Resource readiness is recorded separately and correctly, on the
  `irregular:<shape>` subject (`cpu-ready`, `program-ready`, `attached`,
  `first-visible`, `recognizable` with `light01 ≥ 1`), on `lensing:<id>` and on the
  stellar program subjects.
- Stage 03 evidence that reports `observation:*` as "recognizable" and "stable"
  therefore establishes framing and elapsed-time milestones, not drawn content.
  Drawn content is established by the resource subjects and the frames.

Recommendation for Stage 04:
- Rename the observation milestones to `framed` (geometry) and `midpoint`
  (elapsed).
- Add `resource-ready`, marked only when the subject's own resource subjects have
  reached their drawn milestones.
- All of these only record. None may move voyage time.

## 7. Evidence and regression reconciliation

**Candidate runs (observed, from the 24 `record.json` files).**
- The capture archive holds 230 JPEGs and 24 JSON records:
  - 6 `baseline-r1` phase walks;
  - 12 candidate capture runs (r1 and r2, 3 pilots × 2 directions);
  - 6 candidate `reveal` runs.
- Across the 18 candidate runs: **0 slow-link calls and 0 page errors**.
- The baseline-build runs have no link probe (`slowLinkCalls: null`).

Clarifications, also added to the Stage 03 report:
- **Reveal runs.** The six `reveal` runs establish early preparation readiness
  (worker, program and attach timings from cruise start). They were stopped once
  readiness was recorded, so they are **not complete real-time approach-to-arrival
  traversals**. Arrival and dwell frames come from the held-seek capture runs.
- **Historical visual comparisons.** These use **revision 1 in the candidate
  build**, not the archived `3b946ea` build. The archived baseline lacks the held
  capture facility, so its frames precede cold preparation. Revision 1 is
  numerically identical to `3b946ea` (golden).
- **Browser restore comparisons.** These allow the documented **≈0.2 s** of
  elapsed voyage time between the pre-reload still and the restored hold. Exact
  restore equality is established numerically (`test-reach-recipes`, ≤1e-6).
- **Follower synchronization.** The Node `BroadcastChannel` test validates the
  sync contract: publish, validation and identical body orientation from the
  primary's `observationTurn`. It is **not a physical panorama renderer test**.
  Physical three-monitor validation remains a Stage 06 item.
- **`test-reach-lens-pilot`** still lacks its accepted V17 replay and gallery
  fixtures. It remains an **outstanding certification obligation** (Stage 06).
  No fixtures were fabricated.

**Source fingerprints and inventories** (observed;
`closeout/fingerprints.json`):
- The capture archive was produced from the Stage 03 candidate bundle
  (`artifacts/v17-remediation04-stage03/app-candidate/dist`).
- That bundle predates this closeout. It contains the old card text and none of
  the closeout edits.
- The closeout changes to executed code are:
  - the spatial camera dispatch, which is inactive for every registered revision;
  - the card string.
- So the archive remains valid evidence for every recipe and composition. Only the
  67P card text in those frames is superseded.
- The manifest lists sha256 for every committed Universe source file, the
  candidate bundle, and the review archive counts.

**Regressions run for this closeout** (observed;
`closeout/regression/`):

| Check | Result |
| --- | --- |
| Universe `tsc --noEmit` | pass |
| `test-reach-recipes` (with new section D2) | pass (golden bit-identical; D2 passes) |
| `test-reach-info-card` | pass |
| `test-reach-production-cycle`, `-journey`, `-navigation-persistence` | pass (250 destinations, 498 legs; restorations and persistence) |
| `test-reach-cinematic`, `-sgra`, `-landmark` | pass |
| `test-reach-timing`, `-timing-boundaries` | pass |
| `rotation-rate.mjs` | pass (`closeout/rotation-rate.json`) |

The full capture matrix, the browser regressions and real-time journeys were not
repeated. The executed-path changes are covered by the golden comparison and the
deterministic suites.

## 8. Protected state

Observed: `DeveloperTools/remediation04-stage03/protected-state.py` (read-only), run at
17:18 UTC after all closeout runs, against the Stage 03 fingerprint
(`artifacts/v17-remediation04-stage03/protected/owner-stage03.json`). Result:
[`closeout/protected-state.json`](remediation04-stage03/closeout/protected-state.json).

| Check | Result |
| --- | --- |
| Installed V17 manifest | **105 / 105** files match |
| Installed or rollback files changed | **0** |
| Windows screensaver selection | **Matches the baseline** (installed V17 `.scr`) |
| Owner files compared | 11,988 baseline, 11,988 now; **0** changed paths |
| Development markers in owner data | **0** (path and content scan) |
| Approved-endpoint registry | Empty, asserted at the start and exit of `test-reach-recipes` |
| Default recipe channel | `accepted` selects revision 1 for all 139 recipes (asserted) |
| Route, timing, anchor and checkpoint contracts | 250 destinations, 498 legs, Hercules A turnaround; packaged timing defaults and catalogue byte-identical to `3b946ea`; checkpoint parsing, fail-closed revisions and review-route isolation (`test-reach-recipes` A, E, G, I; production-cycle, journey, navigation-persistence, timing, boundaries) |

- **Development browser processes:** none. The only WebView2 processes running belong
  to an unrelated owner application, and they were not touched.
- **Profiles:** one disposable headless profile, left by Stage 03's
  `test-reach-timing-headless` (that tool does not delete its profile), was removed
  from the gitignored `artifacts/v17-remediation04-stage03/timing-headless/`. No
  other development profile remains.
- **Junctions:** none from Stage 03 or this closeout. Two pre-existing V15 audit
  junctions remain, untouched (`artifacts/v15-cold-entry-*/Universe/public` →
  `artifacts/v15-stage4/Universe/public`).
- **Evidence tooling** is headless by default. `review.mjs` `capture` and `reveal`
  use `--headless=new`. Only the explicit `preview` mode opens a visible window. The
  Stage 01/02 tools and `test-reach-timing-headless` are headless.
- **Not done:** no push, promotion, packaging, installation, Windows selection
  change, backup change or native fullscreen run.

## 9. Commits and working trees

**Universe** `dev/2026-11-15-rendering-checkpoint`: commit
`33ff71c3844e97312280d06c4bc751137a0eb4c2` (parent `3b946ea`).

| File | Change |
| --- | --- |
| `AGENTS.md` | Loading and preparation policy |
| `src/reach/ReachRecipeRevisions.ts` | new: executable registry, revision 1 definitions, three candidates, channels, `observationDegrees`; closeout: `SpatialCameraDefinition` |
| `src/reach/ReachVoyageDirector.ts` | active revision, fail-closed restore, observation composition; closeout: `spatialCamera` dispatch in `developerPose` |
| `src/reach/ReachV17Stage3.ts` | observation turn about the pole; closeout: 67P card "during the demonstration" |
| `src/reach/ReachExpeditionTiming.ts` | revision dispatch, review route, synthetic review approvals (review route only), channel |
| `src/reach/JourneyState.ts` | restore by saved revision; fail closed; per-revision duration checks |
| `src/reach/ReachAlphaCentauri.ts` | shot table from the registry |
| `src/reach/ReachSagittariusPreview.ts` | segment table from the registry |
| `src/reach/ReachPanorama.ts` | optional `observationTurn` sync field |
| `src/reach/ReachTimingDevelopment.ts` | channel pass-through |
| `src/main.ts` | development-only review parameters and guards, sync publish and apply, `__reachTiming` seek, hold and inspect, observation readiness |

Working tree after the commit: clean.

**Screensaver** `dev/2026-11-15-host-checkpoint`: the commit that contains this
report (parent `cdbd96b`). Its hash is in the return report and `git log`.
68 paths:

| Path | Change |
| --- | --- |
| `AGENTS.md` | Loading and preparation policy |
| `development/REACH-V17-REMEDIATION-04-STAGE-03-CLOSEOUT.md` | new: this report |
| `development/REACH-V17-REMEDIATION-04-STAGE-03.md` | new: Stage 03 report, with closeout corrections |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | loading policy; Stage 03 closeout; Stage 04 and 06 carry-forward |
| `development/REACH-V17-REMEDIATION-04-STAGE-02.md` | Aster clarifications (Stage 03) |
| `development/remediation04-stage03/` | `README.md`, `numeric/` (3), `boards/` (12), `regression/` (20), `protected-state.json`, `closeout/` (fingerprints, protected state, recipes report, rotation rate, 12 regression logs) |
| `DeveloperTools/test-reach-recipes.mjs` | new: Gate A/B regression with closeout section D2 |
| `DeveloperTools/remediation04-stage03/` | `recipe-golden.mjs`, `review.mjs`, `boards.py`, `regression.sh`, `protected-state.py`; closeout: `rotation-rate.mjs`, `fingerprints.py` |
| `DeveloperTools/reach-timing-fixture.mjs` | `REACH_WEB_ROOT` override; registry, Alpha and Sagittarius modules |
| `DeveloperTools/test-reach-timing.mjs` | unknown-revision case uses 999 |

Not committed: `artifacts/` (gitignored), including the capture archive and
bundles.

## 10. Accepted and unapproved pilot dispositions; remaining owner decisions

| Item | Disposition |
| --- | --- |
| Revision-keyed recipe architecture (Gates A and B) | Provisionally accepted (Aster), with the spatial gate resolved here |
| `comet-67p@2` continued rotation, fixed camera | Provisionally accepted candidate. Tracked: per-visit rate variation from whole-turn rounding (0.88–1.96×), zero turns under 86.5 s dwell, and the stop-and-restart at the join. A constant-rate variant needs a departure checkpoint field and a new revision. |
| `alpha-binary@2` | Architectural pilot accepted. Observation composition **unapproved** for production. Sustained composition and card and label placement go to Stage 04. |
| `sagittarius-a@2` polar orbit at 0.2°/s, uncapped | Provisionally accepted |
| Accepted default recipe channel | Preserved: `accepted` selects revision 1 everywhere |
| Production approved-endpoint registry | Preserved empty |

Remaining owner visual decisions:
- the final acceptance of each composition for production endpoints (Stage 04);
- the 67P rate behaviour: keep whole turns, or adopt a constant-rate revision with
  a departure checkpoint field;
- the Alpha sustained composition and the card and label layout;
- the HUD wording;
- native presentation of the initial loading behaviour (Stage 06);
- the outstanding Settings embedded-preview picture.

STOP: awaiting the Stage 04 assignment.
