# Reach V17 Remediation 04 Stage 04A-R - recipe pinning, 67P constant rate and initial-scene readiness

[Roadmap](REACH-DEVELOPMENT-ROADMAP.md) / [Stage 04A](REACH-V17-REMEDIATION-04-STAGE-04A.md) /
[Review package](remediation04-stage04a-r/README.md)

Isolated development, December 10, 2026.
- Nothing was pushed, packaged, installed or promoted. No native fullscreen session ran.
- **Gate B is accepted by Aster at the isolated-development architectural level**, subject to the bounded closeout in
  section 14. After that closeout it is committed locally in both repositories (section 13). Nothing was pushed.
- No production endpoint approval and no default recipe promotion is granted.
- Stage 04B has not begun. Its proposed batch order is in section 14.7.

## 1. Executive disposition

Stage 04A-R is complete at development level. Aster accepted Gate B (section 14). Owner visual acceptance of
`alpha-binary@3` and `comet-67p@3` is still pending.

- **Incoming recipe pinning (implemented).**
  - The journey fixes the destination's recipe revision when it commits to the incoming leg, which is at the start of
    the departure toward that destination.
  - The pin is checkpointed through departure and cruise, and the same revision then drives the demonstration and the
    observation.
  - A channel change in the middle of a leg affects only the next leg.
  - This replaces the Stage 04A progress-0 invariant as the long-term rule (section 9).
- **`bodyTurn` and `comet-67p@3` (implemented, candidate).**
  - The 67P observation turns at a constant nominal 2.2715°/s, eased in from rest and out to rest, with no whole-turn
    rounding.
  - The final angle is held through the departure and early cruise. It is released only once the nucleus is far below
    a pixel.
  - `comet-67p@2` is unchanged.
- **Initial-scene readiness candidate (implemented, isolated).**
  - On a cold start, the primary display may wait up to 8 s for the restored scene's essential resources (an irregular
    nucleus, or a pending lensing program) before its first frame.
  - Measured on 67P: the incomplete-encounter interval of about 4 s is replaced by a later first frame that is already
    complete.
  - It is active only with an explicit development parameter on the isolated timing host. It is not a production
    behaviour.
- **Historical protection holds.** The recipe golden is bit-identical. The real-director behaviour golden is identical
  to `3b946ea` for 278 of 278 records. No historical camera, route, catalogue, anchor or timing default was changed.

## 2. Starting and ending states

| | Universe | Screensaver |
| --- | --- | --- |
| Branch | `dev/2026-11-15-rendering-checkpoint` | `dev/2026-11-15-host-checkpoint` |
| Start (Gate A commits) | `ed3f4b1` | `21b19c1` |
| End (closeout, local commits) | `88f6971` | the commit containing this report (section 14.6) |

Gate A, the Stage 04A closeout, is recorded in section 18 of the Stage 04A report.

## 3. Checkpoint contract extensions (schema 2, backward compatible in reading)

| Field | Where | Written | Absent means |
| --- | --- | --- | --- |
| `timing.recipe` | departure phase (target `phase.nextId`), cruise (target the destination) | when the next stop is an authored recipe | legacy leg: the revision is selected at arrival on the current channel (historical behaviour) |
| `bodyTurn` (degrees) | departure phase | only after a `body-spin` observation of a V17 body | no presentation turn (historical) |
| `flight.bodyTurn` (degrees) | cruise flight record | while the held angle is still visible | no presentation turn (historical) |

Validation (`JourneyState.ts`):
- **Pin.**
  - The pin must be a record with exactly `recipeId` and `revision`.
  - The target must be an authored stop, and `recipeId` must match the target's recipe.
  - The revision must be executable in this build.
  - A pin on a non-authored target is rejected.
- **`bodyTurn`.**
  - Degrees in (-180, 180], non-zero.
  - Only when the source stop's encounter is a V17 body.
- **Older builds.** The closeout fixture measured this against the Gate A parser (`ed3f4b1`); see section 14.1.
  - It refuses a departure or cruise that pins an incoming recipe. This holds on every channel, including `accepted`,
    because this build pins revision 1 there too. It also refuses any visit pinned to a revision it does not contain
    (revision 3).
  - The refused checkpoint is left byte-for-byte in place. The older build runs a fresh voyage in memory and does not
    save over it.
  - It **restores** a departure or early cruise that carries only `bodyTurn`. It ignores the field, so the journey
    continues and only the held presentation angle is lost.
  - Correction: an earlier draft of this section said older builds reject unknown fields. That was wrong for `bodyTurn`.
- **Unavailable pinned revision.** A checkpoint that pins a revision this build does not contain is rejected by the
  parser. If one reaches the director, the director refuses it with `Unavailable recipe revision`. Nothing is silently
  substituted.

The Stage 04A design proposed a separate `timing.targetRecipe` field. The implementation reuses `timing.recipe`, with
its existing `{recipeId, revision}` shape and revision parser:
- On departure and cruise, the field's target is the incoming stop.
- On demonstration and dwell it keeps its existing meaning.
- A visit therefore carries one continuous recipe identity from the departure that commits to it through its own
  observation. No second field can disagree with the first.

## 4. Incoming recipe pinning

**Behaviour.**
- `beginDeparture` resolves the departure timing, then pins
  `activeRecipe = selectRecipe(nextStop)` under the channel in force at that moment.
- `recipeFor(stop)` returns the pinned revision for its own stop. It is used by:
  - `resolveTiming`;
  - `beginDemonstration`;
  - the Sagittarius arrival path;
  - the cruise aim `spatialCamera`.
- The demonstration therefore keeps the revision that the cruise aimed at, even if the channel changed in between.
- On restore, the pin is applied and validated before the autopilot is rebuilt. Fix found during this stage: an
  earlier ordering rebuilt the cruise aim under the channel selection, leaving a 0.3° offset after a mid-cruise
  reload.
- A Moon flyby arrival clears the pin; flybys carry no recipe.

**Synthetic regression (section C of `test-reach-stage04a-r.mjs`).**
- Synthetic revisions 901 of three adjacent spatial recipes, `l-v13-boomerang`, `l-v16-sn1006` and
  `l-v17-llpegasi`, each with its own executable camera whose progress-0 pose differs from revision 1. The difference
  is about 29° of orientation outbound and about 33° inbound. The historical camera code is not touched, and the
  registry is restored afterwards.
- Both directions:
  - each channel pins its own revision at departure;
  - the cruise keeps the pin;
  - arrival opens at the pinned revision's own pose (to within 1e-6°).
- A mid-cruise reload under either channel continues identically: relative position error under 1e-9, orientation
  under 1e-6°.
- A reload under the *other* channel arrives exactly as the pinned revision.
- **Channel change mid-leg:**
  - the active, pinned visit is unaffected and opens exactly as revision 1;
  - the next departure pins the new channel's revision.
- **Legacy unpinned leg:**
  - it parses;
  - no provenance is fabricated;
  - the revision is selected at arrival on the current channel;
  - the accepted-channel arrival is the historical one.
- Seven malformed pins are rejected in each direction:
  - another destination's recipe;
  - an unknown revision;
  - a string revision;
  - an extra field;
  - a non-record;
  - a departure pin naming the source;
  - an unknown departure revision.
- An unavailable pin is refused by both the parser and the director.
- Cruises toward unauthored stops carry no pin, and a forged pin on one is rejected.

**Golden effect.** The director golden records the pin on departure and cruise samples. With that field excluded from
the behaviour hash, all 278 records are identical to `3b946ea`. Pins seen across the walks:
- `cruise:1, departure:null` in 75 walks;
- `cruise:1, departure:1` in 202 walks.

## 5. `bodyTurn` and `comet-67p@3`

**Composition (`body-spin`).**
- Total angle = rate × (duration − ramp), with ramp = min(7.28 s, duration / 2).
- It eases in from rest at the join and eases out to rest at the end of the dwell.
- The rate is the nominal 2.2715°/s: the `@2` average, without whole-turn rounding.
- The card, jets and lighting follow the nucleus as in `@2`.

**Persistence.**
- At departure, the final angle, normalized to (-180, 180], is written as `bodyTurn` on the departure phase. It
  continues on `flight.bodyTurn` during cruise.
- It is released when the nucleus's apparent radius falls below `REACH_BODY_TURN_RESET_RADIANS` (2e-5 rad, about
  0.02 px at 1080p). That is about 22 s into the cruise. The release is geometric and deterministic, so a reload on
  either side of it agrees.
- The panorama publishes `observationTurn` with `observationTurnBodyId`, so followers turn the same body by the same
  angle.

**Measured (real director, section D).**

| Budget | Dwell | Total turn | Held at departure | Peak rate |
| --- | --- | --- | --- | --- |
| 60 s | 8 s | 9.09° | 9.09° | 2.2147°/s (ramp-limited) |
| 360 s | 308 s | 683.09° | -36.92° | 2.2715°/s |
| 1800 s | 1748 s | 3954.05° | -5.95° | 2.2715°/s |

- Both directions were measured. The measured peak stays within 2e-6°/s of nominal; the excess is numerical
  differencing.
- Demonstration-to-dwell join: 0°. Dwell-to-departure: 0°. Departure-to-cruise: 0°.
- The departure's own frame drift is 5e-6°.
- `@2` comparison:
  - `@2` makes no turn in dwells under 86.5 s;
  - at longer dwells its held rate varies from 2.39 to 2.24°/s;
  - `@3` holds a single rate.
- `comet-67p@2` writes no `bodyTurn`, and its departure behaviour is unchanged.

**Visual (agent inspection, not owner acceptance).**
- `67p-r3-dwell-final.jpg` and `67p-r3-departure-2s.jpg` show the same nucleus orientation across the boundary.
- `motion-67p-r3-dwell-to-departure.webp` shows the spin come to rest and hold while the camera pulls away.

## 6. Initial-scene readiness candidate

**Activation.**
- URL parameter `reachInitialReadiness=1`.
- It is accepted only with the isolated D-H timing host in screensaver mode. The page throws otherwise, so the host's
  Settings preview and production start URLs can never activate it. The embedded-preview run confirms the refusal.

**Gate.**
- At application startup only, on the primary display only, and only when the restored countdown is not already on
  the next stop.
- The existing bounded startup wait also waits for the restored scene's essentials:
  - the camera target's irregular body `whenReady`:
    - it settles `true` once the shape is drawable: after worker adoption and program settle, or after the synchronous
      `finish` fallback (missing worker, worker error, overdue worker);
    - it settles `false` if the body is disposed first;
  - the engine's pending `lensingReady`, which settles `true` when the current generation's program compiles and `false`
    when it fails or is superseded.
  - Closeout correction (section 14.2): the first version settled both promises without a value, so a disposed shape or a
    failed lensing compile would have been reported as `resource-ready`.
- The bound is `REACH_INITIAL_READINESS_MS` = 8000 ms. It is released on `ready`, `timeout` or `error`, exactly like
  the existing startup wait.
- The first-frame `dt` is clamped to 0.1 s, so the journey clock does not advance during the wait. There is no new
  timing authority and no persistence change.
- The 8 s bound replaces the 6 s suggested in Stage 04A. Measured essential readiness reached 6.0 s on a control run
  and 7.0 s with explicit primary-display emulation, so 6 s would have timed out on an ordinary machine.

**Instrumentation.**
- Readiness subject `initial-scene`:
  - milestone `requested`;
  - milestone `resource-ready`, only when every essential settled `true`;
  - notes `essentials`, `boundMs`, `reason` (`ready`, `unavailable`, `timeout` or `error`) and `waitMs`.
- No initial-scene record appears at in-session arrivals. Measured as `null` in every run.

**Measured (ms from navigation, headless; full table in the review package README).**
- 67P:
  - control first frame at 1425 to 1575 ms, nucleus complete at 5600 to 6236 ms;
  - gate first frame, already complete, at 5046 to 5840 ms (7050 ms with explicit primary-display emulation).
- 12 s worker delay: released by the bound, with the first frame at 9038 ms (`timeout`) and no errors. The nucleus
  followed later.
- Missing worker: the synchronous fallback completes inside the wait.
- Sagittarius A\*: lensing is ready at about 1.1 s, so the gate costs about 130 ms.
- Ordinary star: no essentials, so no wait.
- Follower: the gate is not applied.
- Frame pacing in session: p95 33.4 to 34.4 ms; no frames over 50 ms; no slow link calls after the first frame.

**Limitations.**
- Followers do not wait for their own resources. Doing so needs host coordination of the panorama start, which is not
  implemented.
- A cold restore during the departure from Sagittarius A\* does not wait for lensing, because the countdown is already
  on the next stop. The existing bounded lensing deferral still applies.
- Corrected at closeout: the missing-worker path did not reach the observation `visible` milestone. `finish()` never
  marked `program-ready`. It now does, with `programReason: finish`, and the closeout rerun reaches `resource-ready`,
  `resource-attached` and `visible` (section 14.2).
- Native presentation of the wait is untested. The loading policy's native acceptance remains a Stage 06 gate.

## 7. Validation

All commands are in `DeveloperTools/remediation04-stage04a-r/regression.sh`. The logs are in
`remediation04-stage04a-r/regression/`, and the last line of each log is its exit code.

| Check | Result |
| --- | --- |
| Universe `tsc --noEmit` | pass |
| Universe production build | pass |
| `test-reach-journey`, `-navigation-persistence`, `-production-cycle` | pass (production cycle: 250 destinations, 498 directed legs, 2573 restorations) |
| `test-reach-sgra`, `-interstellar`, `-landmark`, `-cinematic`, `-info-card`, `-framing-orbits` | pass |
| `test-reach-lens-pilot` | **fail, unchanged:** "Supply the accepted V17 replay and gallery fixtures". The same failure as Stage 04A; the obligation is retained. |
| `test-reach-timing`, `test-reach-timing-boundaries` | pass |
| `test-reach-recipes` | pass. Historical revision 1 golden bit-identical to `3b946ea`. |
| `test-reach-stage04a` | pass |
| `test-reach-stage04a-r` (new) | pass. Report: `numeric/stage04a-r-report.json`. |
| Director golden, working tree and `3b946ea` | 278/278 behaviour hashes identical, error records identical. Report: `numeric/director-golden-r-comparison.json`. |
| Route budgets (power, log) | identical to Stage 04A |

Notes on the run:
- **Interruption.** The run was stopped once at the owner's request, after the production-cycle test had printed PASS
  but before its exit code was written. It was resumed with `REGRESSION_SKIP`. The journey and navigation-persistence
  logs were kept from the first pass, because both had completed with exit 0. Everything else, including `tsc`, the
  build and the production cycle, reran from the current tree.
- **Test changes, required by the new behaviour.**
  - `test-reach-recipes` lists `comet-67p@3`, checks the `candidate-04a-r` channel, and excludes departure samples from
    the "candidate visits save revision 2" check, because departures now carry the incoming visit's pin.
  - `test-reach-stage04a` asserts that revision 2 is retained instead of asserting the registry size.
- **Post-evidence fix.**
  - The fix: a timeout or error of the initial-scene wait no longer marks a milestone. It previously marked
    `program-ready`, which was misleading. `resource-ready` is marked only when the essentials settle.
  - Re-verification: the bundle was rebuilt and the 12 s worker-delay case rerun. It shows `requested` only, with
    `reason: timeout`, a first frame at 9038 ms and no errors. The `tsc`, build and Universe test results above are from
    the fixed tree.
  - Not rerun: the other cold-start cases still come from the earlier bundle. Their ready path is unchanged.

**Provenance.** Section 14.4 states which source and which bundle each result above came from. In short:
- The cold-start rows came from an earlier bundle, built before the timeout-label fix.
- The `tsc`, build and later tests came from the label-fixed tree.
- None of these runs saw the closeout's readiness corrections. Those were validated separately (section 14.4).

**Not run, by scope:**
- native fullscreen, physical followers, native host reset;
- the Stage 02 performance matrix;
- ordinary-workload memory acceptance;
- real-time route traversal.

## 8. Visual review

[`remediation04-stage04a-r/README.md`](remediation04-stage04a-r/README.md) lists every board, still and clip. It also
gives the exact PowerShell preview commands:
- Alpha `@3` at the 178 s, 300 s and 600 s budgets;
- 67P `@3` join, late dwell and departure;
- 67P `@2` for comparison;
- a gated and an ungated cold start (`--reload`).

The `--reload` preview option was added in this stage. It reuses the reload-in-place path of the headless
`coldrestore` runs. The visible window itself was not opened by the agent.

## 9. Owner opinion on pinning (response)

**The opinion:** relying indefinitely on every new revision sharing an identical opening pose is fragile. Pinning the
destination recipe when the journey commits to the incoming leg would preserve that visit's intended executable
behaviour through departure, cruise, demonstration and observation.

**Agreement.** I agree, and Stage 04A-R implements it. The invariant was a reasonable stopgap while all revisions
shared their opening, but it had three defects:
- It constrained authoring. A 04B or 04C revision that needs a different approach or opening would have to be split
  awkwardly or abandoned.
- It made correctness depend on a review rule that no test enforced for future revisions.
- It left a real, if latent, inconsistency: a channel change mid-cruise could produce a cruise aimed at one revision
  and a visit executing another.

**What pinning provides.**
- A single recipe identity per visit, fixed at the commitment point.
- Checkpointed, so reloads and channel changes cannot split a visit.
- Fail-closed against older builds.
- Explicitly unpinned for legacy checkpoints, rather than fabricating provenance.

**The rule for 04B and 04C.** New revisions may change their opening pose. Each such revision needs:
- its own executable camera module;
- recipe and director golden coverage;
- a cruise restore check under both channels, like section C.

The progress-0 invariant is retired as a requirement.

## 10. Protected state

- The installed screensaver was not running during this stage. No owner process was touched.
- The Gate A recheck is `development/remediation04-stage04a/protected-state-recheck.json`, read-only:
  - 0 unreadable files;
  - installed manifest 105/105;
  - installed and rollback trees unchanged;
  - Windows selection unchanged.
- Stage 04A-R work used only disposable Edge profiles under `artifacts/`, the isolated D-H timing host and in-process
  synthetic approvals. The production approved-endpoint registry is empty, and `selectRecipe` defaults to `accepted`.

## 11. Remaining risks and unverified assumptions

- **Owner visual acceptance** of `alpha-binary@3` and `comet-67p@3` is pending. The agent's inspection is not
  acceptance.
- **The `bodyTurn` release** happens at about 0.02 px. It is inferred invisible from geometry and has not been
  observed natively.
- **Pinning and the host reset confirmation.** Code finding: the host's reset confirmation
  (`JourneyReset.IsFreshCheckpoint`) inspects only the fresh initial state. That state is an observation at the first
  stop, with no departure or cruise phase, so it carries no pin and no `bodyTurn`. The host is unchanged and was not
  re-exercised natively.
- **Rollback (section 14.1).**
  - An older build refuses a pinned checkpoint and leaves its bytes untouched. It runs a fresh voyage in memory, unsaved,
    so progress made under the older build is not persisted.
  - A newer build restores the preserved checkpoint unchanged.
  - Native rollback and recovery confirmation is carried into Stage 06.
- **Followers** receive the turn through the existing `BroadcastChannel` contract. Physical panorama followers remain
  a Stage 06 gate.
- **`test-reach-lens-pilot`** remains uncertified because its fixtures are missing. The obligation is retained in the
  roadmap.

## 12. Decisions

Decided by Aster at the Gate B closeout (section 14):
- incoming recipe pinning, applied at the departure commitment;
- reuse of the existing `timing.recipe` field;
- retirement of the progress-0 camera invariant;
- backward-compatible reading of legacy unpinned checkpoints;
- the optional `bodyTurn` persistence extension;
- `comet-67p@3` as the preferred development candidate;
- retention of historical executable revisions;
- the isolated initial-scene readiness gate and its 8 s bound;
- that initial loading latency is secondary to uninterrupted ongoing rendering;
- that Gate B is committed locally after the closeout.

Still open for the owner:
1. Visual acceptance of `comet-67p@3` and of `alpha-binary@3`.
2. Authorization of the first Stage 04B batch (section 14.7).

Production inclusion of the readiness gate is intended but depends on Stage 06 native acceptance. No endpoint approval
or default promotion is granted.

## 13. Commit inventories (committed locally at the closeout)

These are the inventories as committed after the closeout. Section 14.6 lists the files the closeout added and gives the
commit hashes.

**Universe** (`dev/2026-11-15-rendering-checkpoint`):

```text
M  src/core/Engine.ts
M  src/main.ts
M  src/reach/JourneyState.ts
M  src/reach/ReachPanorama.ts
M  src/reach/ReachRecipeRevisions.ts
M  src/reach/ReachV17Stage3.ts
M  src/reach/ReachVoyageDirector.ts
M  src/render/BodyRenderer.ts
M  src/render/irregular/IrregularBody.ts
```

Message: `feat(reach): Stage 04A-R incoming recipe pinning, 67P constant-rate candidate and isolated initial-scene readiness`

**Screensaver** (`dev/2026-11-15-host-checkpoint`):

```text
M  DeveloperTools/test-reach-recipes.mjs
M  DeveloperTools/test-reach-stage04a.mjs
A  DeveloperTools/test-reach-stage04a-r.mjs
A  DeveloperTools/test-reach-stage04a-r-readiness.mjs              (closeout)
A  DeveloperTools/remediation04-stage04a-r/boards.py
A  DeveloperTools/remediation04-stage04a-r/director-golden-r.mjs
A  DeveloperTools/remediation04-stage04a-r/evidence.sh
A  DeveloperTools/remediation04-stage04a-r/protected-state.py      (closeout)
A  DeveloperTools/remediation04-stage04a-r/regression.sh
A  DeveloperTools/remediation04-stage04a-r/review.mjs
A  DeveloperTools/remediation04-stage04a-r/rollback-fixture.mjs    (closeout)
A  development/REACH-V17-REMEDIATION-04-STAGE-04A-R.md
M  development/REACH-DEVELOPMENT-ROADMAP.md
A  development/remediation04-stage04a-r/   (README, numeric/, regression/, regression/closeout/, visual-review/,
                                             protected-state-closeout.json, closeout-universe-source-fingerprint.txt)
```

Message: `docs(reach): Remediation 04 Stage 04A-R report, review package, tests and tooling`

Nothing under `artifacts/` is proposed for commit. The two test modifications are needed because the registry gained a
revision and departure samples now carry the incoming pin (section 7).

## 14. Gate B closeout (Aster disposition, December 10, 2026)

**Disposition.**
- Gate B is accepted at the isolated-development architectural level, subject to this bounded closeout.
- Gate A remains accepted and closed: Universe `ed3f4b19f34244decc21ea9ae0a240388ffe0af8`, Screensaver
  `21b19c1dc4866e5078df3953244b4547f4382e53`.
- The accepted decisions are listed in section 12.

Recorded explicitly:
- Historical executable revision protection remains mandatory.
- The progress-0 invariant is retired.
- `comet-67p@3` is the preferred 67P development candidate. It is not production approved.
- `alpha-binary@3` remains pending owner visual review.
- Initial-scene readiness is intended for production, subject to Stage 06 native acceptance.
- Physical follower readiness remains unresolved.
- The Sagittarius A\* departure cold-restore limitation remains tracked (section 6).
- The missing `test-reach-lens-pilot` fixtures remain an outstanding certification obligation.

### 14.1 Rollback and checkpoint preservation

**Code evidence.** It is identical in Gate A (`ed3f4b1`) and in this build.
- `inspectReachJourneyStore` (`JourneyState.ts`) returns `canWrite: false` whenever stored bytes exist but do not
  parse.
- `main.ts` copies that result into `reachCheckpointWritable`. `checkpointReach()` returns early when it is false.
- Every journey write goes through `checkpointReach()`: the 30 s cadence, `pagehide`, `visibilitychange`, the director
  callback and the arrival paths. The pilot start and arrival-seek paths are also skipped when the flag is false. No
  other `localStorage` write touches a journey key.
- Production key: `LocalStorageReachJourneyStore.write` refuses a schema 2 checkpoint on `the-reach:journey:v17`.
- A pin (`timing.recipe`) is written only inside the schema 2 `timing` record. The `body-spin` observation that produces
  `bodyTurn` exists only in revision 3, which only a development channel selects.
- So production checkpoints carry neither field. Pins and `bodyTurn` exist only under the isolated timing journey keys.

**Four cases.**

| Case | Behaviour | Evidence |
| --- | --- | --- |
| Older executable refuses an incompatible checkpoint | Gate A refuses a pinned departure or cruise (any channel) and any revision 3 visit. `canWrite` is false. | fixture |
| Fresh journey in memory | Gate A starts the voyage from its route origin in memory. It never saves it. Progress made under the older build is lost when it closes. | code; fixture emulation |
| Writing over the incompatible checkpoint | Does not happen. 0 write attempts, and the bytes are unchanged (SHA-256). The current build then restores the same bytes. | fixture |
| Explicit owner-authorized reset | Only through the host. Settings shows a confirmation whose default button is No. `JourneyReset.Schedule` writes a marker. At the next start the host removes the key at document creation, then probes for a fresh checkpoint before `Complete` clears the marker. The timing keys have their own marker, scheduled from the timing pilot command line. | code (`JourneyReset.cs`, `ConfigurationDialog.cs`, `ReachWebApplication.cs`); unchanged since Gate A |

**Fixture.**
- Tool: `DeveloperTools/remediation04-stage04a-r/rollback-fixture.mjs`; result: `numeric/closeout-rollback-fixture.json`.
- Method:
  - Checkpoints were written by the current director at 67P with a 360 s budget, on the `accepted` and
    `candidate-04a-r` channels.
  - The Gate A parser was bundled from Git objects (`git show ed3f4b1:…`). Nothing was checked out and no junction was
    made.
  - In-memory stores only. No `localStorage`, profile or owner journey was touched.
- Results:
  - Pinned departures and cruises toward 67P (`@1` and `@3`), and the `@3` dwell: refused, `canWrite` false, 0 writes,
    bytes preserved.
  - The current build restores all ten checkpoints.
  - Restored by Gate A: the `accepted` dwell (legacy shape), the departure from 67P and the early cruise. On the candidate
    channel these carry `bodyTurn` -36.92°, which Gate A ignores.
  - Consequence: rolling back across a `bodyTurn` departure snaps the departing nucleus by the held angle once. When
    Gate A next saves, the field is dropped, and a newer build then reads the leg as an absent `bodyTurn` (no turn).
  - That is a presentation loss, not a journey loss. It is not a destructive recovery behaviour.
- Outcome deterministic; bytes vary with each timing instance's random seed.

**Finding.** No destructive recovery behaviour was found. A rollback cannot silently destroy a journey that a newer
executable could restore. No correction was needed, and the closeout did not stop.

**Carried into Stage 06.** Native confirmation with an isolated fixture profile: an older installed build against a
pinned timing checkpoint, a return to the newer build, and the reset confirmation.

### 14.2 Initial-scene readiness semantics

**Finding.** The first version reported settlement, not readiness.
- `IrregularBody.whenReady` resolved on disposal.
- `Engine.lensingReady` resolved on compile failure and on a superseded generation.
- Either case would have marked `initial-scene` `resource-ready` with `reason: ready`.
- Neither case was exercised by the measured runs.

**Corrections (smallest change, no new lifecycle).**
- `IrregularBody.whenReady` is `Promise<boolean>`:
  - `true` from the program settle (`compiled`, `synchronous` or `timeout`) and from a `finish()` that leaves a drawable
    shape;
  - `false` from `dispose()`, and from a `finish()` after disposal.
- `Engine.lensingReady` is `Promise<boolean>`: `true` only when the current generation's compile succeeds.
- `main.ts` marks `resource-ready` only when every essential settled `true`. Otherwise the gate is released with reason
  `unavailable`. `timeout` and `error` are unchanged: they release the gate and mark nothing.
- `IrregularBody.finish()` now marks `program-ready` (note `programReason: finish`) on the synchronous fallback. The
  observation chain (`resource-ready`, then `resource-attached`, then `visible`) is therefore established on the
  missing-worker path. This instrumentation gap is corrected, not retained.

**Confirmed.**

| Requirement | Evidence |
| --- | --- |
| Worker adoption marks ready | `test-reach-stage04a-r-readiness` 1 and 2; closeout cold start `gate`, `resource-ready` at 5243 ms |
| Synchronous fallback marks ready | test 3 (missing worker) and 4 (worker error); closeout cold start `missing`, `resource-ready` at 7680 ms, observation `visible` at 7874 ms (previously never reached) |
| Error or disposal never falsely marks ready | tests 5 and 6 (disposal before adoption and during compile settle `false`, no `program-ready`); test 7 (failed and superseded lensing settle `false`). Mutation check: restoring the old dispose behaviour fails the test. |
| Timeout releases without reporting readiness | closeout cold start, worker delayed 12 s: `requested` only, `reason: timeout`, wait 8002 ms, first frame 9013 ms |
| The journey clock is unaffected | code: the first frame's `dt` is clamped to 0.1 s (`main.ts` frame), and the director starts with the first frame. No timing or persistence code changed at the closeout. |

Pre-existing, unchanged: `startup-programs` marks its own `program-ready` when its wait ends for any reason. Its `reason`
note records why. That subject predates Stage 04A-R and is not an initial-scene readiness claim.

### 14.3 Persistence verification

Requirements and where they are covered:
- **Invalid, malformed and out-of-range `bodyTurn`.** Departure: `0`, `181`, `'12'` and `null` are rejected. Cruise:
  `-180`, `0`, `'12'`, `null`, `180.5` and `-200` are rejected. Closeout additions: the cruise cases other than `-180`.
- **Zero and absent `bodyTurn`.**
  - Zero is rejected on both records.
  - An absent field parses on a departure and on a cruise, and a departure restored without it applies no turn.
  - Closeout additions: the absent cases.
- **Forged `bodyTurn` from an incompatible source.** It is rejected on a departure from the non-turning
  `l-v13-boomerang`, and on its cruise. Closeout addition: the cruise case.
- **Exact restoration before and after the release threshold.**
  - The last held cruise sample (22.20 s) saves the turn, and the first released sample (22.25 s) does not.
  - Restored before the threshold: same angle (<1e-6°), and it releases at the same step.
  - Restored after the threshold: no turn, same angle.
  - Closeout addition: the whole case.
- **Revision 1 and revision 2 unchanged.**
  - `@1` writes no `bodyTurn` on departure or cruise, and its visit runs revision 1. Closeout addition.
  - `@2` writes no `bodyTurn`.
  - The recipe golden is bit-identical.
- **Incoming pin restored under a different channel.** Section C reloads under the other channel and arrives exactly as
  the pinned revision. Already covered.

Defect found in the test itself:
- `startAstronomicalApproach('comet-67p')` begins on the departure *toward* 67P.
- The original validation block therefore forged its range values on a departure whose source was not 67P. They were
  rejected for the wrong reason.
- The block now departs from 67P after its revision 3 visit, and asserts that the unforged checkpoint parses before
  forging. The forged values are now rejected by the range checks themselves.

Result: `test-reach-stage04a-r` passes. All earlier keys of `numeric/stage04a-r-report.json` are identical; the closeout
adds `closeoutThreshold` and `closeoutPersistence`.

### 14.4 Evidence provenance

All times are local (UTC-5) on December 10. Universe source mtimes:
- `ReachRecipeRevisions.ts`: 16:12:55;
- `JourneyState.ts`: 16:14:31;
- `ReachPanorama.ts` and `ReachV17Stage3.ts`: 16:14:49;
- `ReachVoyageDirector.ts`: 16:23:48.

| Evidence | Source and build | Valid for |
| --- | --- | --- |
| Cold-start, embedded, tour, HUD and motion batch (`evidence.sh`, 16:26-16:38) | Candidate bundle built about 16:26 from the final director, journey and recipe source. `main.ts` was *before* the timeout-label fix. That bundle was later overwritten and no longer exists. | Visual and timing evidence of the director and the ready path. Not the timeout label. |
| Regression, first pass (journey, navigation persistence: 16:42) | Final director and journey source | Kept on resume (both exit 0) |
| Timeout-label fix (between 16:38 and 16:59) | `main.ts`: `resource-ready` only when the wait ended `ready` | Inferred from bundle contents: the 16:59 production build already contains it |
| Regression, resumed (`tsc` and production build 16:59; tests to 17:15) | Label-fixed tree. The production bundle `index-B7q7octa.js` contains the fixed condition. | The full regression table in section 7 |
| Rebuilt candidate and 12 s timeout rerun (17:16) | Label-fixed tree; candidate bundle `index-DhdjzRcU.js` (SHA-256 `ed815e7b…`) | The `requested`-only timeout record |
| **Closeout** (this section) | Final source. Universe `ed3f4b1` plus the diff with SHA-256 `4693becf…` (`closeout-universe-source-fingerprint.txt` lists each file's blob). `tsc` and production build pass. A new candidate `r04s04a-r-closeout` was rebuilt and three cold starts rerun. `test-reach-stage04a-r`, `test-reach-stage04a-r-readiness`, the rollback fixture, `test-reach-recipes` and `test-reach-stage04a` were run. | Final-source validity (`regression/closeout/`) |

Not rerun on the final source, by design:
- the full regression campaign;
- the director golden;
- the performance and capture matrices.

The closeout changed only `main.ts`, `Engine.ts`, `BodyRenderer.ts` and `IrregularBody.ts`. None of these is imported by
the director, journey or recipe tests, and the director and journey sources are unchanged since 16:23. The section 7
results for those tests therefore still describe the final director and journey source.

### 14.5 Protected state (read-only, after Gate B)

Tool: `DeveloperTools/remediation04-stage04a-r/protected-state.py`. It is the Stage 04A method, with the 04A-R markers
added to the content scan. Summary: `remediation04-stage04a-r/protected-state-closeout.json`, against the Gate A
recheck.
- 0 unreadable files.
- Installed manifest 105/105.
- Installed and rollback trees unchanged (0 paths).
- Windows screensaver selection matches.
- 0 development markers in owner data, now also scanning `candidate-04a-r`, `reachInitialReadiness` and `r04s04a-r`.
- 42 changed paths, all in the production WebView2 profile and the production log.
  - The log shows an **ordinary Windows screensaver session** from 17:33:17 to 17:34:03 local, closed by mouse
    movement.
  - That was owner activity. No development tool launched it, and it was not touched.
- Contracts:
  - No route, timing-default, catalogue, landmark or anchor file is in the Universe diff.
  - `REACH_TIMING_APPROVED_ENDPOINTS` is an empty set, asserted empty by every closeout test.
  - `selectRecipe` defaults to `accepted`, and 67P selects revision 1 by default.
- Owner journey and profile isolation: every run used in-memory stores or disposable profiles under `artifacts/`.
- Processes: no Reach, screensaver, headless Edge or development node process remained. The WebView2 and node
  processes present belong to other owner applications and were not touched.
- Junctions: none created in Stage 04A-R or its closeout. The newest is Stage 03's `universe-3b946ea/node_modules`,
  created at 11:04.

### 14.6 Local commits

Two local commits, one per repository. Nothing was pushed.
- **Universe:** `88f6971b11e25faefead4f46bf5e95f9a318c5d9` on `dev/2026-11-15-rendering-checkpoint`. It contains the nine files in section 13,
  including the closeout readiness corrections.
- **Screensaver:** the commit that contains this report, on `dev/2026-11-15-host-checkpoint`. Its hash is in the return
  report.

Files the closeout added to the Screensaver inventory:
- `test-reach-stage04a-r-readiness.mjs`;
- `remediation04-stage04a-r/rollback-fixture.mjs` and `protected-state.py`;
- `regression/closeout/`, the `numeric/closeout-*.json` files, `protected-state-closeout.json` and the source
  fingerprint.

Excluded:
- everything under `artifacts/`, including both candidate bundles, the cold-start records and the full protected-state
  fingerprint.

### 14.7 Proposed Stage 04B batch order (planning only)

The 26 authored encounters fall into three executable architectures:
- the V17 layer modules (11);
- the shared `ReachStage1View` developer encounter view (14);
- ORC 1's own module (1).

The batches below keep each architecture together, then split by observation composition and by the Audit 04 findings
they carry.

| Batch | Recipe IDs | Shared architecture and composition | Dependencies and risk |
| --- | --- | --- | --- |
| **04B-1** (6) | `l-v17-luhman16`, `l-v17-gworionis`, `l-v17-wasp121`, `l-v17-hh211`, `l-v17-epsaur`, `l-v17-ss433` | V17 Stage 2 and Stage 3 layer modules. Resolved systems and jets seen at a fixed standoff, with local orbital or outflow motion. | M01 and M10; M12 headroom on WASP-121, HH 211 and SS 433. No epoch-language question. Low historical risk (V17 only). |
| **04B-2** (5) | `l-v17-hr8799`, `l-v17-wr140`, `l-v17-radcliffe`, `l-v17-threec75`, `l-v17-africa` | V17 Stage 1, 2 and 4 layer modules. Extended structures and long-period systems. | **M08 epoch and future-state presentation** (Radcliffe maps progress to 0-40 Myr ahead; HR 8799 +230 yr; 3C 75 100 kyr; WR 140 one cycle). This needs a scientific-policy ruling under the permanent design principle before implementation. Also the M12 Radcliffe hitch and Africa headroom. |
| **04B-3** (6) | `l-v838-echo`, `l-sn1987a`, `l-v13-sn1993j`, `l-v12-ngc6946`, `l-v14-refsdal`, `l-v16-at2019qiz` | `ReachStage1View`. Dated transient reconstructions that already separate timing and appearance from navigation (M16). | Chronology validation per object. Highest historical compatibility risk (Stage 1 stops date from the earliest routes). |
| **04B-4** (5) | `l-v16-double-pulsar`, `l-v14-vfts352`, `l-v13-smcx1`, `m33x7`, `l-v13-ngc4550` | `ReachStage1View`. Periodic binaries, eclipses and counter-rotation, with direction-specific approaches. | Orbital phase visibility over long dwells. Opening poses are mostly direction-specific, so the pinned-revision cruise checks matter. |
| **04B-5** (4) | `l-v14-at2022tsd`, `l-v14-gw170817`, `l-v15-n6946bh1`, `l-v15-orc1` | Flares, kilonova and fade on `ReachStage1View`, plus ORC 1 on its own camera-led module (A1) | Transient visibility envelopes; ORC 1 needs an observation composition rather than an animation. |

Total: 6 + 5 + 6 + 5 + 4 = 26.

**Proposed first batch: 04B-1.** It exercises the V17 layer architecture without waiting for the M08 policy question.

Scope, per recipe:
- a new revision with its own versioned observation module (revision 1 untouched);
- the observation composition, the demonstration-to-dwell and dwell-to-departure joins, and the card placement;
- readiness resources declared in `ReachObservationReadiness.ts`;
- recipe-golden and director-golden coverage of the new revision;
- the pinned cruise-restore check under both channels (section 9);
- headless review evidence on a new development channel.

Out of scope: 04B-2 to 04B-5, endpoint approval, promotion, native fullscreen.

This is planning only. No Stage 04B encounter was modified.

### 14.8 Remaining owner decisions and Stage 06 gates

Owner decisions:
- visual acceptance of `comet-67p@3` and `alpha-binary@3`;
- authorization of 04B-1;
- a scientific-policy ruling for 04B-2 (M08).

Stage 06 gates:
- native presentation of the initial-scene wait and its production inclusion;
- physical panorama followers, including follower readiness;
- native rollback and recovery confirmation (section 14.1);
- the `bodyTurn` release observed natively;
- ordinary-workload memory acceptance;
- the `test-reach-lens-pilot` fixtures;
- the Sagittarius A\* departure cold-restore limitation.
