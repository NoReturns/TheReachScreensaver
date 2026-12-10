# Reach V17 Remediation 04 Stage 04A - authored encounter foundation, inventory and pilot refinement

[Roadmap](REACH-DEVELOPMENT-ROADMAP.md) / [Stage 03](REACH-V17-REMEDIATION-04-STAGE-03.md) /
[Stage 03 closeout](REACH-V17-REMEDIATION-04-STAGE-03-CLOSEOUT.md) /
[Evidence package](remediation04-stage04a/README.md) /
[Authored inventory](remediation04-stage04a/inventory/AUTHORED-INVENTORY.md)

Isolated development, December 10, 2026. Nothing was pushed, packaged, installed or promoted. No native fullscreen session
ran. **Closeout:** Aster provisionally accepted Stage 04A at isolated-development level (section 18). Each repository
received one local Stage 04A commit.

## 1. Executive disposition

Stage 04A is complete at development level and ready for owner review.

- **Inventory.**
  - All 139 authored recipes are inventoried: 137 spatial, 1 Alpha binary, 1 Sagittarius.
  - Every recipe resolves to its implementing module, production token, demonstration, endpoint, observation composition
    and Audit 04 class.
  - Proposed batches: 04A (3 pilots), 04B (26 complex and specialized) and 04C (110 spatial, in 7 module families).
    04D is consolidation.
- **Historical protection is verified, not assumed.**
  - All 139 revision 1 definitions are unchanged. The recipe golden is bit-identical to `3b946ea`.
  - The new real-director golden walks every authored recipe in both directions: 278 of 278 records are identical
    between the working tree and `3b946ea`.
  - Revisions 2 and 3 are dispatched per visit. Unknown revisions fail closed.
- **Alpha Centauri `alpha-binary@3` is the preferred new candidate.**
  - The 88 s demonstration and its shots are unchanged. It is followed by a binary tour:
    - a slow approach to 8 stellar radii of Alpha A, with Alpha B as a labelled companion 26° off-axis;
    - a 72 s cross to Alpha B at the same scientific distance ratio;
    - a 2.2-separation overview.
  - The rig rotates continuously at 0.2°/s, and the peak camera rate is 5.3°/s.
  - The camera pose recovers the rig exactly, so mid-observation restore needs no new checkpoint field.
  - Revisions 1 and 2 are retained.
- **HUD.**
  - Authored observations read `OBSERVING: NAME · DEPARTS IN mm:ss`. The label is derived from the director state.
  - Countdown values, the `countdown.phase` enum, the panorama sync, placement, and ordinary stops are unchanged
    (verified before and after).
- **Readiness.**
  - Observation subjects record explicit milestones: eligibility, resource requested, ready, attached, framed, visible
    and midpoint.
  - On a cold 67P restore the old vocabulary declared the observation `stable` at 1.18 s. The 67P nucleus actually
    became ready at 4.90 s and visible at 5.07 s.
  - The new vocabulary separates `framed` (1.20 s) from `resource-ready` (4.90 s). There is no false resource-ready.
- **Returned as designs, not implemented:**
  - the 67P constant-rate revision (needs a small optional checkpoint field);
  - cruise target-recipe pinning (a checkpoint contract);
  - the initial-scene readiness gate (it changes production first-frame timing, which belongs to the native Stage 06
    gate).
- **Sagittarius A\* `@2` is unchanged.** Only the HUD and readiness corrections apply.
- **Production state.**
  - The production approved-endpoint registry is empty.
  - The accepted channel remains revision 1 everywhere.
  - Installed V17 is intact (105/105), the Windows selection is unchanged, and readable owner data has no development markers (31 profile files were locked by a running production session; see section 14).

## 2. Starting and ending states

| Repository | Branch | Start (verified clean) | End |
| --- | --- | --- | --- |
| Universe | `dev/2026-11-15-rendering-checkpoint` | `33ff71c3844e97312280d06c4bc751137a0eb4c2` | Same HEAD; 5 modified, 3 new files (section 17) |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `3f02b6032a247d50a69170c914acbb776ab63c22` | Same HEAD; 2 modified files; new tooling, test and evidence (section 17) |

- No commit, stage, push, package, install or promotion was performed.
- Bulk material lives under the ignored `artifacts/v17-remediation04-stage04a/` (builds, disposable profiles, raw
  captures).
- The review package is `development/remediation04-stage04a/` (11 MB).

## 3. Inventory and batches

The full table is [AUTHORED-INVENTORY.md](remediation04-stage04a/inventory/AUTHORED-INVENTORY.md), with machine-readable
data in `authored-inventory.json`. `DeveloperTools/remediation04-stage04a/inventory.mjs` generates both read-only from:

- the executable registry;
- `ReachTimingCatalogue.json`;
- the production jump tokens;
- the encounter source modules;
- the accepted Audit 04 destination inventory.

Each row records:

- route position and token;
- destination;
- recipe identity with every revision and its status;
- kind and encounter id;
- implementing pose module plus layer modules;
- demonstration seconds (24-136 s);
- endpoint definition;
- observation composition per revision;
- Audit 04 class, hold camera and findings;
- shared infrastructure;
- historical dependencies;
- candidate existence;
- proposed disposition and batch;
- review and approval state.

The six statuses are kept separate:

| Status | Count |
| --- | --- |
| Implemented recipe | 139 |
| Historical executable (`@1`, accepted) | 139 |
| Candidate observation composition | 4 revisions over 3 recipes (67P `@2`, Alpha `@2` and `@3`, Sgr A\* `@2`) |
| Visually accepted composition | 67P `@2` and Sgr A\* `@2` provisionally; Alpha `@2` architecture only; Alpha `@3` pending |
| Approved observation endpoint | 0 |
| Promoted default revision | 0 |

Audit 04 classes: 70 A1 (camera-led), 41 A3 (timed cues), 26 A5 (cinematic), 1 A2 and 1 A4. No authored recipe is A0.

**Proposed batches** (organizational, adjustable):

| Batch | Count | Rule | Contents |
| --- | ---: | --- | --- |
| 04A | 3 | Pilots | 67P, Alpha Centauri, Sgr A\* |
| 04B | 26 | Complex and specialized: A5 cinematic and A4 structured motion, plus the ORC 1 executable class | V17 stages 11 (Luhman 16, HR 8799, GW Orionis, WASP-121, HH 211, Radcliffe Wave, ε Aur, WR 140, SS 433, Africa, 3C 75); V14 4; V13 3; Stage 1-3 3; V16 2; V15 2; V12 1 |
| 04C | 110 | Remaining spatial, by pose-module family, so each group shares one observation pattern and one review pass | V16 21 (19 A1); V15 20 (16 A1); V13 17; V14 17 (15 A3); V12 14; Stage 1-3 13; V17 8 (includes Arrokoth, A2 irregular body) |
| 04D | - | Consolidation | Endpoint approvals in groups, promotion decision inputs, shared-infrastructure clean-ups, regression goldens |

Dispositions follow the Audit 04 class:

- A1 recipes "likely need an observation composition".
- A2 and A3 recipes keep visible subject motion, so "hold may be retainable".
- A4 and A5 recipes need "join and dwell composition".

Each disposition is a proposal for owner triage, not a finding of defect.

## 4. Historical protection

- **Definitions.**
  - All 139 `@1` definitions are untouched.
  - `test-reach-recipes` compares every pose, shot table and timing field against the `3b946ea` golden: bit-identical.
  - `alpha-binary@3` reuses `ALPHA_BINARY_SHOTS_R1` by reference and adds only an observation composition.
- **New behaviour is isolated.**
  - The tour lives in a new versioned module, `src/reach/recipes/AlphaBinaryTourR3.ts`.
  - The director dispatches it only for `observation.kind === 'binary-tour'`.
  - No shared pose code, shot table or encounter module was edited.
- **Real-director dispatch coverage (new).**
  - `director-golden.mjs` drives the real director, resolver and parser through all 139 recipes in both directions on
    the accepted channel. It samples:
    - cruise at 0.9 and 0.999;
    - the demonstration every 2 s;
    - three departure samples.
  - Working tree against `3b946ea`: **278/278 records identical**.
  - One record in both trees is the designed Hercules A inbound turnaround at token 176, where the approach is
    unavailable.
- **Revision selection.**
  - Channels select revisions for new visits only.
  - A restored visit keeps its recorded revision: `@2` restores as `@2` under `candidate-04a`.
  - A sequence-only `@1` checkpoint is valid. An unapproved dwell checkpoint is rejected.
  - Unknown `alpha-binary@4` and `@99` fail closed (test D).
  - There is no silent substitution.

## 5. Cruise target-recipe pinning

**Existing behaviour (code finding).**
- Cruise aims at `developerPose(stop, 0)` through `spatialCamera(stop)`. That uses the revision a new visit would select
  under the current channel.
- Cruise checkpoints carry no recipe. A cruise restored under a different channel aims at that channel's progress-0
  pose.

**Compatibility today.**
- Every revision so far shares the progress-0 pose: 67P `@2` and Sgr A\* `@2` change only the observation, and Alpha
  `@3` shares the demonstration.
- So cruise, arrival and followers are identical across channels. Measured: the cruise samples in the director golden
  are identical.

**Possible contract (not implemented).**
- Add an optional `timing.targetRecipe: {id, revision}` on cruise and departure phases. It is written when a cruise
  begins and validated with the existing revision parser. If absent, the cruise uses the current channel (historical).
- Effects:
  - Departure: the source recipe pins only the source visual.
  - Cruise and arrival: aim at and open the pinned revision.
  - Followers: they already receive the target; a pinned revision would join the published panorama state.
  - Older builds reject a pinned checkpoint, failing closed on the protected path.
- **Recommendation:** keep the progress-0 pose invariant as a review rule for 04B and 04C. Adopt the field only when a
  revision must change its opening pose.

## 6. Initial loading readiness proposal (returned as design)

**Measured (cold reload in the 67P dwell, headless, Stage 04A build).**

| Event | Time |
| --- | --- |
| Irregular worker requested | 1.03 s |
| Startup programs ready (`reason: ready`, about 160 ms wait) | 1.20 s |
| Observation framed | 1.20 s |
| Nucleus CPU geometry ready | 4.69 s |
| Program ready | 4.88 s |
| Attached | 4.90 s |
| First visible | 5.07 s |

For about 3.7 s the restored scene shows sky and card without the nucleus (board `readiness-67p-cold-restore.jpg`).
Stage 03 behaves the same.

**Smallest gate.**
- Extend the existing bounded startup wait (`REACH_STARTUP_PREPARATION_MS`, `main.ts`). When the restored camera target
  has an irregular shape, the `startup` promise also awaits that body's mesh readiness.
- The `IrregularBody` already settles on worker `adopt`, error or `finish`; it needs a one-line `ready` promise.
- The gate has its own bound (about 6 s) and resolves on `timeout` or `error` exactly as today.
- Primary display only. Followers keep showing the sky until their own worker delivers, because they share no
  resources.
- No persistence and no sync change. The journey clock is untouched, because the loader covers the first frame and the
  restored clock starts when the frame loop starts.

**Not implemented.**
- The gate is small, but it moves the production first frame of every irregular-body restore by about 3.7 s.
- The Stage 02 startup trade and native first-frame behaviour are owner-acceptance gates in Stage 06, with physical
  followers.
- It needs native confirmation and a follower decision, so it belongs with those.

## 7. HUD

**Implementation.**
- The director exposes `hudPresentation` (`activity`, `subjectId`, `until`), a pure function of the director state.
  `OBSERVING` applies only in the observe stage of an authored, non-terminal stop.
- `reachCountdownText()` formats:
  - `OBSERVING: NAME · DEPARTS IN mm:ss`;
  - `OBSERVING: NAME · SEQUENCE ENDS IN mm:ss` (development only: an approved endpoint whose demonstration has not
    completed);
  - otherwise the unchanged `PHASE: NAME mm:ss`.
- The `countdown` getter, its `phase` enum (used by the sync, lensing readiness and look-ahead) and its seconds are
  unchanged.
- No second clock. The HUD is primary-only, so followers are unaffected.

Captured before (Stage 03 bundle) and after (Stage 04A bundle). The seconds are identical in every phase:

| Subject / phase | Before | After |
| --- | --- | --- |
| 67P cruise | `NEXT: COMET 67P 05:21` | unchanged |
| 67P demonstration | `DEPART: COMET 67P 00:31` | `OBSERVING: COMET 67P · SEQUENCE ENDS IN 00:31`\* |
| 67P observation | `DEPART: COMET 67P 04:12` | `OBSERVING: COMET 67P · DEPARTS IN 04:12` |
| 67P observation ending | `DEPART: COMET 67P 00:05` | `OBSERVING: COMET 67P · DEPARTS IN 00:05` |
| 67P departure | `CRUISE: SATURN 00:09` | unchanged |
| Alpha demonstration | `OBSERVE ALPHA A 00:08` (shot label) | unchanged |
| Alpha observation | `DEPART: ALPHA CENTAURI A/B 03:53` | `OBSERVING: ALPHA CENTAURI A/B · DEPARTS IN 03:53` |
| Sgr A\* observation | `DEPART: SAGITTARIUS A* 03:29` | `OBSERVING: SAGITTARIUS A* · DEPARTS IN 03:29` |
| Ordinary (Sirius A) | `DEPART: SIRIUS A 04:37`; `NEXT`/`CRUISE` | all unchanged |

\* This is the review route with synthetic approval. In production there is no approved endpoint and no expedition
timing. The real-director walk in production shape gives `OBSERVING: COMET 67P · DEPARTS IN 00:52` during the
demonstration.

The longer label stays on its single right-aligned line. In all captures it clears the information card (left or right)
and the distance block.

## 8. Readiness

- `src/reach/ReachObservationReadiness.ts` (new) declares each observation subject's resources:

  | Subject | Resources |
  | --- | --- |
  | Spatial | `irregular:<shape>` and/or `layer:<encounter>` |
  | Sgr A\* | `lensing-program` plus `lensing:<destination>` |
  | Alpha | stellar or startup programs |

- It derives milestones: `eligible`, `resource-requested`, `resource-ready` (CPU and program), `resource-attached`,
  `framed`, `visible` (framed and attached and first-visible) and `midpoint` (elapsed only).
- Milestones that cannot be established are recorded as `unestablished`. For Alpha these are `resource-attached` and
  `visible`; nothing is guessed.
- `main.ts` marks these first-only, once per second, in development builds with `reachReadiness=1`.
- Observation subjects no longer receive `recognizable` or `stable`. Stage 02 lensing `stable` and all other Stage 02
  subjects are unchanged (Stage 02 contract), and `stable` is documented as a lensing phase mark.

**No false resource-ready (unit and observed).**
- Unit cases: a 67P mesh that is absent, CPU-ready only, or ready but unattached never yields `resource-ready` or
  `visible` early.
- Observed: in the cold restore, `resource-ready` (4.90 s) follows irregular `cpu-ready` (4.69 s) and `program-ready`
  (4.88 s). `visible` (5.10 s) follows irregular `first-visible` (5.07 s).

## 9. 67P constant rate (proposal; revision 2 retained)

**Can the final orientation be derived from existing state?** No (code finding):
- The departure checkpoint holds only the camera pose, and the camera is fixed during a body turn.
- `activeRecipe` is cleared at `beginDeparture`.
- `JourneyState` rejects `timing.recipe` on non-recipe phases.
- Re-resolving the dwell from the seed is fragile when the timing configuration is replaced.
- Absorbing the remainder into ramps reintroduces rate variation: a 360° remainder needs up to about 317 s of
  deceleration.

The body is still about 35 px at departure end (end radius about 55 km). Any reset must happen in cruise, so the cruise
checkpoint needs the value too.

**Smallest backward-compatible contract.**
- An optional `bodyTurn` (degrees) on the departure phase and on the early cruise flight record. It is parsed as
  optional: absent = 0 = historical.
- The panorama publishes `observationTurn` during departure and cruise.
- The reset is geometric: when the body falls far below 1 px, at a deterministic distance threshold.
- New revision `comet-67p@3` with constant rate and departure inheriting the final orientation.
- Older builds reject newer checkpoints (fail closed).
- Applies to future rotating bodies: the same field, keyed by body.
- Files: Universe `JourneyState.ts`, `ReachVoyageDirector.ts`, `ReachPanorama.ts`, `main.ts`,
  `ReachRecipeRevisions.ts`, `ReachV17Stage3.ts`; Screensaver timing and recipe tests.

**Not implemented** (an unapproved checkpoint schema change). `comet-67p@2` (whole turns) remains the candidate.

## 10. Alpha Centauri `alpha-binary@3`

**Design.**
- `AlphaBinaryTourR3.ts` defines a rig frame:
  - u is the A→B axis;
  - s is a side vector;
  - ψ is the rotation about u at 0.2°/s, with 12 s ramps.
- The tilt φ = 64° places the companion 26° off-axis.
- Camera up is σ(s × u), and the inherited roll is eased out over 42 s.
- Pose is a function of dwell time only. The rig is recovered exactly from the camera orientation at any t (worst
  relative 6e-16), so restore and sync need no new field.

**Plan.**
- Each cycle: to Alpha A (42 s), hold, cross to Alpha B (72 s), hold, to overview (42 s), overview (16 s). The nominal
  cycle is 380 s.
- The number of cycles is floor(dwell / 380), at least 1. The holds share the rest equally.
- Dwells under 302 s use a single-star or overview-only plan.

**Measured** (real director, budget 554 s, dwell 466 s):

| View | Primary | Companion |
| --- | --- | --- |
| Alpha A | at 8 R_A, centred, 7.18° radius | Alpha B 25.9° off-axis on the opposite side |
| Alpha B | at 8 R_A, centred, 5.06° radius; ratio 0.705 = the catalogue radius ratio | Alpha A 25.9° |
| Cross midpoint | both stars 12.8° off-axis at 2.2 separations | |
| Overview | 11.8° and 13.8° | |

**Joins and rates.**
- Demonstration-to-tour join: 6e-6° outbound, 2e-5° inbound.
- Departure join: 2e-10°. End rate 1.7e-3°/s.
- Peak camera rate 5.34°/s, down from 8°/s with the faster 36/48/36 s pacing.
- Restores: 112 across 8 runs (both directions × budgets 178/360/554/1800). The continuation is step-size independent
  to 1e-9 inside the dwell.
- Headless captures: 0 page errors and 0 slow link calls.

**Card and label crowding.**
- At the stars, the companion lies on the side opposite the card.
- At 2.2-separation overviews the labels clear the card. At 1.6 separations Alpha B's label sat under the card edge.
- The join still starts from the inherited `@1` final pose.

Rejected alternatives:

| Alternative | Why rejected |
| --- | --- |
| `@2` 24° capped arc (retained candidate) | Two small points for the whole dwell; little to look at |
| Absolute rig with a persisted orientation | Needs a checkpoint field |
| A centred, B offset in a fixed overview | The information card covered Alpha A at common card widths |
| Faster 36/48/36 s pacing | Peak 8°/s, about twice the `@1` cinematic |

The scientific radii, separation, eccentric orbit geometry and the navigation anchor are untouched. Distances are stated
in A radii and in separations of the real ephemeris.

## 11. Sagittarius A\*

`sagittarius-a@2` is unchanged: same definition, observation and lensing path. It is captured in both directions
(`sgra-r2-*-confirmation.jpg`, motion clip).

- The HUD now reads `OBSERVING: SAGITTARIUS A* · DEPARTS IN`.
- Its readiness subject uses `lensing-program` and `lensing:<destination>` milestones.
- The Stage 02 `lensing:` marks, including `stable`, are untouched.
- `test-reach-sgra` passes.

## 12. Validation

Logs are in `remediation04-stage04a/regression/`.

| Check | Result |
| --- | --- |
| Universe `tsc --noEmit`; production `vite build` | pass; pass |
| `test-reach-journey`, `-navigation-persistence`, `-production-cycle`, `-sgra`, `-interstellar`, `-landmark`, `-cinematic`, `-info-card`, `-framing-orbits` | all pass |
| `test-reach-timing`, `test-reach-timing-boundaries` | pass |
| `test-reach-recipes`: 143 revisions; `@1` golden bit-identical; Alpha `@3` registered | pass |
| `test-reach-stage04a` (A registry and channels; B rig recovery; C Alpha `@3` real director; D revision restore and fail-closed; E HUD; F readiness) | pass |
| Director golden, working tree against `3b946ea` | 278/278 identical |
| Route budget `screensaver-power` / `screensaver-log` | 666,006.79 / 685,194.79 / 704,382.79 s and 967,370.29 / 986,558.29 / 1,005,746.29 s: identical to Stage 03; 250 destinations, 498 legs |
| Headless review captures (20 runs) | 0 page errors, 0 slow link calls |
| `test-reach-lens-pilot` | **Not certified.** Fails as before: "Supply the accepted V17 replay and gallery fixtures"; output identical to Stage 03. No fixtures were fabricated. |

**Pilot presentation coverage:**
- short (178), ordinary (360 and 554) and extended (1800) budgets, plus plan checks to 3512 s;
- mid-observation restores;
- both directions;
- departure join;
- no synchronous shader linking.

**Not run, by scope:** the Stage 02 performance matrix, the Stage 03 full capture matrix, real-time route traversal,
native fullscreen and `test-reach-timing-headless`. Route order and anchors, the Hercules A turnaround, timing profiles,
namespace isolation and the empty registry are covered by the tests above.

## 13. Visual evidence and preview instructions

The [evidence package README](remediation04-stage04a/README.md) lists every board, still and clip, with the exact Windows
PowerShell preview commands. For example:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview alpha --revision 3 --at alpha-a
```

Review in this order:

1. `alpha-r3-outbound-tour.jpg` and the three Alpha motion clips.
2. `hud-67p-before-after.jpg`.
3. `readiness-67p-cold-restore.jpg`.
4. The Sgr A\* confirmation boards.

All evidence is headless and uses development timing with synthetic approval. It does not establish owner visual
acceptance.

## 14. Protected state

Read-only comparison (`protected-state.py`) against the Stage 03 closeout fingerprint:

- Installed V17 manifest: 105/105.
- Installed and rollback files changed: 0.
- Windows screensaver selection: unchanged.
- Development markers in owner data (including `candidate-04a`, `remediation04-stage04a`, `reachReadiness`): 0.
- 72 changed paths, all in the production WebView2 profile (71) and the production log (1). The marker scan of their
  contents found no development content.
- Observed: an ordinary production screensaver session (`THEREA~1.SCR` with its WebView2 processes) was running during
  both checks, and it accounts for the profile writes. It was not interrupted.
- 31 profile files were unreadable because that session held them locked (cache, `Default/` databases, `lockfile`).
  The Stage 03 checks had 0 unreadable files.
  - These 31 were not fingerprinted.
  - They are inside the production profile, not the installed package or rollback archives, both of which were fully
    read.
  - A recheck when no production session is running would close this gap.
  - **Closed at closeout.** No production session was running at closeout, so the single permitted recheck ran
    (2026-12-10 21:09 UTC, `protected-state-recheck.json`):
    - unreadable files: 0, 11,988 files read;
    - installed manifest 105/105;
    - installed and rollback changes: 0;
    - Windows selection unchanged;
    - development markers: 0;
    - 50 changed paths, all in the production profile and logs.
  - No production session was terminated, waited for or polled to obtain this.
- Disposable review profiles were deleted on exit.
- The production approved-endpoint registry is empty, and the default channel remains `accepted` (`@1`).

## 15. Outstanding decisions (owner)

1. Accept, revise or reject `alpha-binary@3` as the preferred Alpha observation (preview commands in section 13).
2. 67P: accept the `bodyTurn` contract for a constant-rate `@3`, or keep whole turns (`@2`).
3. Cruise pinning: keep the progress-0 invariant as a rule, or adopt `timing.targetRecipe`.
4. Initial-scene readiness gate: schedule it with the Stage 06 native gates, or earlier as an isolated candidate.
5. Batch proposal: confirm the 04B and 04C split and the review order.
6. Endpoint approvals remain one by one. None are requested yet.

## 16. Proposed Stage 04B scope

- The 26 complex and specialized recipes, in module groups:
  - V17 Stage 1-4 cinematic encounters (11);
  - the V14 transients and lensing set (4);
  - V13 (3), Stage 1-3 (V838 Mon, SN 1987A, M33 X-7), V16 (2), V15 (2, including ORC 1) and V12 NGC 6946.
- Each change is a new revision with its own versioned observation module, keeping the progress-0 pose.
- For each recipe:
  - observation composition, joins and card placement;
  - readiness resources declared in `ReachObservationReadiness.ts`;
  - director-golden and recipe-golden coverage extended to the new revisions.
- Plus whichever 67P, pinning and gate decisions the owner takes from section 15.
- Out of scope: 04C, promotion, native fullscreen, and endpoint approval beyond those the owner reviews.

## 17. Exact proposed commit inventories

**Universe** (`dev/2026-11-15-rendering-checkpoint`):

```text
M  src/main.ts
M  src/reach/ReachCountdownOverlay.ts
M  src/reach/ReachRecipeRevisions.ts
M  src/reach/ReachVoyageDirector.ts
M  src/render/RenderReadiness.ts
A  src/reach/ReachObservationReadiness.ts
A  src/reach/recipes/AlphaBinaryTourR3.ts
```

Proposed message: `feat(reach): Stage 04A Alpha binary tour candidate, observing HUD and observation readiness milestones`

**Screensaver** (`dev/2026-11-15-host-checkpoint`):

```text
M  DeveloperTools/reach-timing-fixture.mjs
M  DeveloperTools/test-reach-recipes.mjs
A  DeveloperTools/test-reach-stage04a.mjs
A  DeveloperTools/remediation04-stage04a/boards.py
A  DeveloperTools/remediation04-stage04a/director-golden.mjs
A  DeveloperTools/remediation04-stage04a/evidence.sh
A  DeveloperTools/remediation04-stage04a/inventory.mjs
A  DeveloperTools/remediation04-stage04a/protected-state.py
A  DeveloperTools/remediation04-stage04a/regression.sh
A  DeveloperTools/remediation04-stage04a/review.mjs
A  development/REACH-V17-REMEDIATION-04-STAGE-04A.md
M  development/REACH-DEVELOPMENT-ROADMAP.md
A  development/remediation04-stage04a/   (README, inventory/, numeric/, regression/, visual-review/, protected-state.json)
```

Proposed message: `docs(reach): Remediation 04 Stage 04A report, inventory, evidence and tooling`

Nothing under `artifacts/` is proposed for commit.

## 18. Closeout disposition (Aster, December 10, 2026)

Stage 04A is provisionally accepted at isolated-development level. No production endpoint approval or recipe
promotion is granted.

**Accepted:**
- the expanded real-director golden (278/278 records identical);
- the authored inventory and the batch organization;
- the observation HUD clarification;
- the separation of framing, resource readiness and observation midpoint diagnostics;
- Sagittarius A\* `@2` retained unchanged.

**Alpha Centauri.**
- `alpha-binary@1`, `@2` and `@3` stay independent executable definitions.
- `@3` has passed numerical and restoration validation. It is an unapproved development candidate, pending owner visual
  acceptance.

**Batch organization accepted:**

| Batch | Scope |
| --- | --- |
| 04A | Three pilots and common foundations |
| 04B | 26 complex and specialized authored encounters. To be divided into review batches by implementation dependency |
| 04C | 110 spatial encounters in seven implementation groups |
| 04D | Consolidation and endpoint approval reconciliation |

**Section 15 decisions taken.**
- The 67P `bodyTurn` contract, cruise recipe pinning and an isolated initial-scene readiness candidate are authorized
  as Stage 04A-R foundation work.
- Pinning replaces the progress-0 invariant as the long-term rule, because later revisions will need to improve approach
  composition.
- See [Stage 04A-R](REACH-V17-REMEDIATION-04-STAGE-04A-R.md).

**Closeout checkpoint verification:**
- Source fingerprints predate the regression logs, so the recorded results apply to the committed sources.
- Commit inventories match section 17. The only addition is `protected-state-recheck.json`.
- `git diff --check` is clean, staged and unstaged, for all source and tooling. Two raw regression logs
  (`test-reach-journey.txt`, `universe-production-build.txt`) contain trailing spaces from captured tool output. They
  are kept verbatim.
- The production approved-endpoint registry is empty, and `selectRecipe` defaults to the `accepted` channel (`@1`).
- Route, timing and checkpoint identities: route budgets and the timing tests are identical to Stage 03.
- No Reach development processes, profiles or new junctions remain.
