# Reach V17 Remediation 04 Stage 04B-2 - V17 encounters: sustained observation compositions (second batch)

[Roadmap](REACH-DEVELOPMENT-ROADMAP.md) / [Stage 04B-1](REACH-V17-REMEDIATION-04-STAGE-04B-1.md) /
[Review package](remediation04-stage04b-2/README.md) / [Destination Planner](remediation04-stage04b-2/README.md#destination-planner)

Isolated development, December 11, 2026. **Status: accepted by Aster and checkpointed locally for isolated development (section 14).**
Production endpoint approval and owner visual acceptance remain pending.

Starting checkpoints (both trees clean, verified at start):

| Repository | Branch | Start |
| --- | --- | --- |
| Universe | `dev/2026-11-15-rendering-checkpoint` | `f6963b2d7e4c6161d8a8aa8f7e38708603409459` |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `5130c7ce523dae888606e90320d2370c2623e6a8` |

## 1. Executive disposition

- **Five candidate revisions (implemented).** `l-v17-hr8799@2`, `l-v17-wr140@2`, `l-v17-radcliffe@2`,
  `l-v17-threec75@2` and `l-v17-africa@2`. They are on the new cumulative review channel `candidate-04b-2`, which
  also carries every earlier candidate (`comet-67p@3`, `alpha-binary@3`, `sagittarius-a@2` and the six 04B-1
  revisions). The `accepted` channel is unchanged, and the approved-endpoint registry is still empty.
- **Each encounter has its own composition.** No orbit or motion was applied to all five mechanically:

| Encounter | Subject during dwell | Camera | Card motion entry | Class |
| --- | --- | --- | --- | --- |
| HR 8799 | Orbits keep running on the fitted resonant model (bounded, periodic) | Still | "Modeled orbits sped up about 150 million times" | Modeled |
| WR 140 | Orbit and dust-shell cycle repeats with no reset (wrapped clock) | 12° reframe, then still | "Orbit and dust cycle sped up about 5 million times" | Modeled |
| Radcliffe Wave | Holds the 40 Myr model horizon reached by the demonstration | 6° reframe, slow turn about Galactic north (36° max) | Accepted row kept: "Time shown: 40 million years from now (model)" | Modeled |
| 3C 75 | Illustrative jet flow continues; jet geometry fixed | Slow turn (24° max) | "Illustrative jet flow, about 1,900 years each second" | Illustrative |
| Africa Nebula | Holds the reconstruction at the 2025 observing epoch | 6° reframe, slow turn (30° max) | Accepted row kept: "Year shown: 2025 (observed)" | Observation-constrained reconstruction |

- **Demonstration motion and camera match revision 1.** Revision 2 changes the sustained observation
  and WR 140's Artistic wording. Joins are continuous (camera change at most 3.3e-9° demonstration to dwell and 4.5e-8° dwell to departure;
  the card stays at full opacity across the join in all 40 walks).
- **No unbounded growth.** Every candidate is bounded to the maximum 3600 s budget and beyond:
  periodic (HR 8799, WR 140), blended-periodic (3C 75) or held at a scientific endpoint (Radcliffe, Africa).
- **Navigation is unchanged.** No anchor, token, route order, catalogue entry or timing default changed. The
  subject clock is presentation only and runs from the voyage clock.
- **Shared changes are small and reuse 04B-1 architecture** (section 5). One accepted-layer edit, 3C 75's guarded
  second flow phase, is proven behaviour-preserving for revision 1 by source reversion.
- **Validation passes** (section 7): typecheck, production build, recipe golden, real-director golden (278/278 identical to
  `3b946ea`), 04A-R, 04B-1 and 04B-2 focused tests, planner plans and discovery, and the 04B-1 rollback fixture.
- **Open for review.** Owner visual acceptance of all five candidates remains pending.

## 2. Starting and ending states

| Repository | Start | End (uncommitted working tree) |
| --- | --- | --- |
| Universe | `f6963b2`, clean | `f6963b2` + 4 modified, 3 new files (section 11) |
| Screensaver | `5130c7c`, clean | `5130c7c` + 5 modified, 7 new tool files, review package and this report (section 11) |

Frozen source:
- Universe source digest `be695fba2721b5dd0b719189bf95a9723e8c77ddcf5c3735b5e4a5e5e838f553`. It is the SHA-256 of
  `git diff HEAD` followed by `V17SubjectMotion04B2.ts`, `V17SubjectMotion04B2Layers.ts` and `V17SubjectMotion.ts`.
  It was recorded before the final bundle was built and rechecked after the regression run and after the planner
  bundle rebuild.
- The final review bundle, `artifacts/v17-remediation04-stage04b-2/app-candidate/dist` (build id `stage04b-2-final`),
  was built from that source. All captures, clips and performance runs used it. Its per-file SHA-256 list is
  `artifacts/v17-remediation04-stage04b-2/app-candidate-sha256.txt` (main script `index-BsTlLtbG.js`, `fa7289ab…79f8`).

## 3. Audit findings and M08

- **M08 (model projections).** Under the owner's ruling, model-based projections are permissible in principle. This
  stage uses that ruling only within each model's stated validity:
  - Radcliffe Wave: the demonstration already reaches the 40 Myr display cutoff of the Konietzka et al. 2024-based oscillation
    model, and revision 2 holds that state. Nothing is extended beyond it.
  - HR 8799: continuing the fitted resonant model repeats its cycle in a uniformly turning frame. No date is shown,
    and the card presents the motion as modeled orbits, not a forecast.
  - No other encounter shows a projected future. M08 is therefore **addressed for this batch** without
    authorizing any new projection. Further projections still need their own authorized stage.
- **M10 (restoration).** The subject state is a pure function of the saved phase and the encounter-motion
  seconds. Cruise, mid-dwell and departure restores reproduce it exactly in every walk (section 7).
- **M01 (perceptible sustained motion).** Addressed at headless level for all five: captures and clips show
  continuing subject motion (HR 8799, WR 140, 3C 75) or deliberate held state with slow camera motion
  (Radcliffe, Africa). Native appearance is a Stage 06 item.
- **M12 (performance headroom).** Matched revision 1 / revision 2 measurements for the Radcliffe Wave, the
  Africa Nebula and 3C 75 (section 8).

## 4. Per-encounter records

### HR 8799 (`l-v17-hr8799`)

- **Original behaviour.** Demonstration: 230 years of the four planets' resonant orbits in 48 s, then a still
  frame for the dwell.
- **Candidate.** The same orbits keep running at the demonstration rate through dwell and departure.
  Camera still.
- **Classification.** Modeled. Model: the 1:2:4:8 resonant fit of Gozdziewski and Migaszewski 2020, with the fitted
  apsidal turn of −0.125° a year.
- **Timescale.** 4.79 years per second, about 1.51 × 10⁸ times faster. Outer orbit 87.4 s, inner 10.9 s.
- **Horizon.** None needed: the model is a periodic configuration. Over 86,400 s every planet stays on its fitted
  ellipse in the fitted plane (radius deviation 0, plane deviation 1.8e-16). Float32 resolution of the shader's
  turn argument at 86,400 s is 0.031 years. The longest dwell (3552 s) represents about 17,000 years of the model;
  the card states a speed-up, not a date.
- **Composition.** All four planets and trails are visible and clear of the card at every captured point, with no
  reframe. The system is small in frame. A push-in would need a camera capability the shared composition does not
  have, so it is left as an owner decision (section 12).
- **Historical preservation.** Revision 1 is unchanged. The candidate calls the accepted Stage 2 material update
  with the continued clock.
- **Limitations.** The model is fitted to about two decades of astrometry. Its long-run cycle illustrates the
  configuration, not a prediction of actual positions.

### WR 140 (`l-v17-wr140`)

- **Original behaviour.** One 7.93-year orbit in 48 s builds the dust-shell pattern (orbit from Thomas et al. 2021,
  shells from Lau et al. 2022), then a still frame.
- **Problem found.** Simply continuing the accepted clock would empty the centre: the scene uses a fixed set of
  instanced shells that run out.
- **Candidate.** The visible shell state matches across the wrap: one orbit moves every shell out by one spacing.
  The candidate wraps the clock, so the orbit-and-dust cycle repeats with no visible reset. A 12° reframe over 14 s
  moves the shells clear of the card.
- **Classification.** Modeled (periodic).
- **Timescale.** 48 s per 7.93-year orbit, about 5.2 × 10⁶ times faster.
- **Horizon.** None needed. The wrap is invisible: at the wrap the radius difference is at most 5.9e-11 scene units,
  and 17 to 18 shells stay visible per vertex at every phase.
- **Historical preservation.** Revision 1 is unchanged. The candidate calls the accepted Stage 1 material update with
  the wrapped clock.
- **Closeout correction.** Revision 2 shows "Repeating orbital and dust-shell cycle" in the Artistic row.
  Revision 1 retains "Colour, brightness and one orbit shown during this visit".

### Radcliffe Wave (`l-v17-radcliffe`)

- **Original behaviour.** The clouds (Zucker et al. 2020; Alves et al. 2020) move along the damped-oscillation model
  for 40 million years during the demonstration (Konietzka et al. 2024), then a still frame.
- **Candidate.** The clouds hold the 40 Myr model state. A 6° reframe over 12 s moves the western tip clear of the
  card, and a slow turn about Galactic north (0.06°/s, eased in over 20 s, at most 36°) shows the wave's depth.
- **Classification.** Modeled, held at the model horizon.
- **Timescale.** The accepted card row stays: "Time shown: 40 million years from now (model)". The motion during the
  dwell is camera only.
- **Horizon.** The demonstration reaches 40 Myr at 97 % of its progress, and the accepted easing clamps there.
  Revision 2 does not extend it.
- **Arrival hitch.** See section 8: arrival and preparation are identical code in both revisions, and the matched
  measurement is reported there.
- **Historical preservation.** The demonstration and its anchor are unchanged.

### 3C 75 (`l-v17-threec75`)

- **Original behaviour.** Gas flows out along the two jet pairs traced from the VLA map (Owen et al. 1985) for
  100,000 years at an assumed 0.1 c in 54 s, then a still frame.
- **Problem found.** Simply continuing the accepted clock drives the texture lookup to its clamp, which would make
  the jet texture degrade cumulatively.
- **Candidate.** Two flow phases, each in the accepted clock range, are blended with weights that preserve the
  texture's contrast. Each phase wraps only while its weight is zero, so the outflow never steps or resets.
  A slow turn (0.05°/s, at most 24°) gives the two jet systems parallax. No reframe was needed.
- **Classification.** Illustrative flow. Jet lengths, bends and the meeting point are fixed and constrained by the
  radio map.
- **Timescale.** About 1,900 years each second; the blend period is 108 s.
- **Horizon.** Each phase drifts at most 0.153 texture units, inside the 0.16 clamp, so the texture cannot degrade.
- **Historical preservation.** One accepted-layer edit: a second flow phase, used only when `flowMix > 0`. Revision 1
  sets `flowMix = 0`. Removing the edit's lines from the current file reproduces the `f6963b2` source exactly (test
  section C).
- **Limitation.** Where the two phases overlap, fine texture morphs slightly instead of translating. It is
  illustrative and visible only on close inspection of the clips.

### Africa Nebula / Circinus X-1 (`l-v17-africa`)

- **Original behaviour.** The remnant's shock fronts move from the 2001 to the 2025 radio images in 58 s (outline,
  ring and bubbles from MeerKAT: Cowie et al. 2026; Gasealahwe et al. 2025), then a still frame.
- **Candidate.** The reconstruction holds at the 2025 observing epoch. A 6° reframe keeps the
  south-eastern bubble clear of the card, and a slow turn (0.06°/s, at most 30°) shows the shell and fronts.
- **Classification.** Observation-constrained reconstruction at the 2025 epoch.
- **Timescale.** The accepted card row stays: "Year shown: 2025 (observed)".
- **Horizon.** The demonstration reaches 2025 at 80 % of its progress, and the accepted easing clamps there.
- **Performance.** See section 8.

### End of finite sequences

- Radcliffe and Africa end their finite demonstrations at the scientific endpoint (40 Myr model; 2025 observed) and
  hold it for any dwell length. Camera turns ease to rest at their maximum angle and stay there.
- WR 140, HR 8799 and 3C 75 have no end: they are periodic or blended-periodic, so any dwell up to the 3600 s maximum
  (and the 86,400 s checkpoint bound) shows the same bounded scene.

## 5. Shared changes

All reuse the 04A-R/04B-1 architecture: incoming recipe pinning, revision-specific definitions, `encounter-motion`,
the voyage clock, departure `encounterMotion`, checkpoint schema 2, panorama sync and shared preparation. No new
timing authority, checkpoint field, panorama field or card section was added.

| File | Change | Why |
| --- | --- | --- |
| `src/reach/recipes/V17SubjectMotion04B2.ts` (new) | Frozen 04B-2 motion definitions and pure clock helpers (`v17CycleClock`, `v17FlowPhases`, camera axis). | Revision-specific executable definitions, as in 04B-1. |
| `src/reach/recipes/V17SubjectMotion04B2Layers.ts` (new) | Per-frame dispatch to the accepted layer updates with the continued, wrapped, blended or held clock. | Same pattern as `V17SubjectMotionR2Layers.ts`. |
| `src/reach/recipes/V17SubjectMotion.ts` (new) | Resolver: one lookup over the frozen 04B-1 and 04B-2 definitions. | Keeps both frozen modules unchanged. |
| `src/reach/ReachVoyageDirector.ts` | The motion lookup and camera/reframe helpers now go through the resolver (7 lines). | The director serves both batches. |
| `src/reach/ReachStage1View.ts` | The layer dispatch now goes through the resolver (4 lines). | Same. |
| `src/reach/ReachRecipeRevisions.ts` | Registers the five revision 2 entries (with self-checks) and the `candidate-04b-2` channel. | Recipe registry. |
| `src/reach/ReachV17Stage4Layers.ts` | 3C 75: second flow phase behind `flowMix`, set to 0 by the accepted update. | Accepted-layer edit, justified in section 4 and proven behaviour-preserving. |

None of these is a material shared-architecture change: they add entries and one lookup indirection. The frozen
04B-1 modules (`V17SubjectMotionR2.ts`, `V17SubjectMotionR2Layers.ts`) are byte-identical to `f6963b2`.

## 6. Historical compatibility and restoration

- Recipe golden: bit-identical to `3b946ea` (`test-reach-recipes`).
- Real-director golden: 278 of 278 records behave identically to `3b946ea` (`director-golden-r-comparison.json`).
- The 04B-1 focused test passes unchanged through the resolver (48 walks).
- 3C 75 shader: removing the 04B-2 edit lines reproduces the accepted source exactly; revision 1 sets `flowMix = 0`.
- Rollback to the 04B-1 build (`rollback-04b1.mjs`, built from `f6963b2` objects): for each of the five encounters,
  a 04B-2 departure checkpoint and a 04B-2 pinned cruise are refused by the 04B-1 reader without writing (bytes
  intact, `canWrite` false, 0 writes). An HH 211 revision 2 departure written by 04B-2 still opens in 04B-1. The
  older build therefore cannot destroy 04B-2 state.
- Restores inside 04B-2: cruise restores across `candidate-04b-2`, `candidate-04b-1` and `accepted` keep the pinned
  revision; mid-dwell and departure restores reproduce the subject clock and camera exactly; a channel change during
  a pinned visit keeps the pinned revision; checkpoint forgeries (negative, too long, string, NaN, revision 1 or 99,
  extra field, not a record, unavailable) are rejected.

## 7. Validation

Bounded regression set (`DeveloperTools/remediation04-stage04b-2/regression.sh`) on the frozen source. Logs are in
`remediation04-stage04b-2/regression/`.

| Check | Result |
| --- | --- |
| Universe typecheck (`tsc --noEmit`) | pass |
| Universe production build | pass |
| `test-reach-timing`, `test-reach-timing-boundaries` | pass |
| `test-reach-recipes` against the `3b946ea` golden | pass, identical |
| `test-reach-stage04a-r` | pass |
| `test-reach-stage04b-1` (48 walks, through the resolver) | pass |
| `test-reach-stage04b-2` | pass (details below) |
| Real-director golden, current against `3b946ea` | 278/278 behaviour-identical |
| Planner review plans (`Launch-DestinationJump.ps1 -ReviewPlanSelfTest`) | pass, 28 candidate plans, accepted revision, isolation and rejection paths |
| Planner discovery (`list-destination-jumps`) | all five revision 2 on `candidate-04b-2`, revision 1 accepted; maximum observation 3600 |
| Route budgets, `screensaver-power` and `screensaver-log` | unchanged |
| 04B-1 rollback fixture | pass |

`test-reach-stage04b-2` covers:
- A. Registry and channels: 155 revisions, cumulative candidate channel, accepted channel and empty endpoint registry.
- B. Layer equivalence at the join, horizon and accumulation bounds (section 4), and camera profiles.
- C. Historical 3C 75 shader equivalence by source reversion.
- D. 40 walks: five encounters, both directions, budgets 60, 360, 600 and 1800 s. Each checks demonstration identity
  with revision 1, both joins, card opacity across the join, peak and final camera rates, and restores.
- E. Checkpoint forgeries. F. Channel change during a pinned visit. G. Panorama motion ids. H. Zero dwell, 2 s and
  30 s dwells (card behaviour) and the 3600 s maximum budget (dwell 3542 to 3552 s) with restore.

Not rerun, by design: the full 90-minute campaign, journey, navigation-persistence, production-cycle, landmark,
cinematic, info-card and framing tests (no file they cover changed; the goldens pin their outputs), and the known
`test-reach-lens-pilot` fixture gap (a Stage 06 obligation). No real-time itinerary traversal was performed.

## 8. Performance (M12)

Method:
- Matched headless runs of revision 1 and revision 2 at the 360 s budget, back to back, then a repeat of each pair
  (`evidence.sh perf`, 12 runs from 06:34 local, nothing else running). A read-only process check before the runs
  found no screensaver session active.
- Frame intervals come from `requestAnimationFrame`. GPU time per frame comes from the WebGL2 disjoint timer query.
- The `screensaver-power` profile caps rendering at 30 fps, so p50 is 33.3 ms in every window. Headroom shows in the
  tail and in GPU time. GPU time under the cap is not an uncapped headroom figure, and none is claimed.
- These runs used the owner's ordinary desktop under its normal background load. They are not the ordinary-workload
  memory acceptance, which remains a Stage 06 item.

Frame interval p95 / maximum in ms (frames over 50 ms), then GPU p50 / p95 in ms. No frame exceeded 100 ms in any run.

| Run | Arrival | Demonstration | Observation early | Observation late | Departure |
| --- | --- | --- | --- | --- | --- |
| Radcliffe r1 | 33.5 / 35.4 (0); 6.3 / 10.5 | 33.4 / 34.3 (0); 6.6 / 8.3 | 33.5 / 35.3 (0); 6.6 / 8.4 | 33.5 / 35.4 (0); 3.1 / 8.1 | 33.4 / 35.2 (0); 6.7 / 8.6 |
| Radcliffe r2 | 33.4 / 52.2 (1); 6.9 / 11.1 | 38.7 / 39.1 (0); 6.5 / 8.1 | 33.5 / 39.0 (0); 6.6 / 8.3 | 33.4 / 34.5 (0); 6.3 / 8.4 | 33.4 / 34.1 (0); 4.9 / 8.8 |
| Radcliffe r1-rep | 33.7 / 90.5 (1); 10.1 / 12.3 | 34.0 / 35.3 (0); 5.2 / 7.1 | 33.8 / 34.9 (0); 5.2 / 7.2 | 33.5 / 35.3 (0); 6.3 / 7.6 | 33.4 / 34.4 (0); 5.9 / 8.0 |
| Radcliffe r2-rep | 33.6 / 57.9 (1); 9.9 / 11.7 | 33.8 / 35.3 (0); 5.2 / 6.9 | 33.7 / 34.7 (0); 3.7 / 5.6 | 33.9 / 35.3 (0); 6.5 / 7.8 | 34.1 / 35.1 (0); 6.0 / 8.0 |
| Africa r1 | 33.4 / 35.2 (0); 6.1 / 10.5 | 33.5 / 34.4 (0); 6.3 / 10.2 | 33.4 / 34.7 (0); 7.3 / 9.6 | 33.5 / 73.0 (1); 5.1 / 6.1 | 33.4 / 39.7 (0); 5.1 / 7.4 |
| Africa r2 | 33.5 / 65.6 (1); 7.2 / 8.5 | 33.4 / 34.3 (0); 7.4 / 8.8 | 33.5 / 35.4 (0); 7.3 / 9.2 | 33.8 / 44.8 (0); 5.1 / 5.4 | 33.7 / 36.0 (0); 5.1 / 7.1 |
| Africa r1-rep | 33.5 / 35.2 (0); 7.1 / 8.6 | 33.5 / 35.0 (0); 7.2 / 9.3 | 33.5 / 40.0 (0); 7.2 / 8.8 | 33.4 / 72.6 (1); 1.1 / 5.5 | 38.9 / 40.8 (0); 3.5 / 10.5 |
| Africa r2-rep | 33.4 / 34.2 (0); 5.4 / 11.3 | 33.4 / 39.6 (0); 6.9 / 9.9 | 33.5 / 35.2 (0); 4.7 / 10.0 | 33.5 / 48.8 (0); 3.2 / 11.3 | 33.8 / 42.6 (0); 5.4 / 12.3 |
| 3C 75 r1 | 33.5 / 35.3 (0); 10.4 / 13.5 | 34.0 / 35.4 (0); 10.8 / 13.9 | 33.8 / 35.4 (0); 10.2 / 13.7 | 34.2 / 35.4 (0); 2.8 / 3.1 | 34.0 / 35.5 (0); 2.8 / 3.1 |
| 3C 75 r2 | 33.9 / 35.3 (0); 9.5 / 12.9 | 33.9 / 35.4 (0); 10.9 / 14.3 | 34.1 / 35.2 (0); 10.0 / 14.0 | 34.0 / 35.2 (0); 2.8 / 3.1 | 34.0 / 35.5 (0); 2.9 / 3.2 |
| 3C 75 r1-rep | 33.4 / 34.3 (0); 7.8 / 10.9 | 33.4 / 33.5 (0); 7.0 / 11.6 | 33.4 / 34.8 (0); 7.2 / 12.2 | 33.4 / 33.8 (0); 3.2 / 7.8 | 33.4 / 33.8 (0); 1.8 / 7.8 |
| 3C 75 r2-rep | 33.4 / 35.7 (0); 6.7 / 9.6 | 33.6 / 35.2 (0); 8.0 / 11.2 | 33.5 / 34.7 (0); 8.6 / 12.8 | 33.5 / 35.2 (0); 1.9 / 7.6 | 33.9 / 35.5 (0); 3.9 / 8.6 |

Preparation of the destination layer (readiness instrumentation, ms from the request during cruise; every run
reported the material as `prepared` before arrival):

| Encounter | Program ready (r1, r1-rep, r2, r2-rep) | First visible |
| --- | --- | --- |
| Radcliffe Wave | 125, 119, 121, 131 | 120 to 154; recognizable 1156 to 1287 |
| Africa Nebula | 201, 193, 182, 204 | 200 to 234 |
| 3C 75 | 1028, 1027, 1020, 996 | 1026 to 1035 |

Reading:
- **Sustained observation and departure:** no measurable cost from revision 2. Camera turns, the held endpoints and
  3C 75's second flow phase leave the observation windows at the 30 fps cap with p95 at most 34.1 ms. GPU time
  is matched within run-to-run variation. 3C 75's blended flow shows no GPU increase over revision 1.
- **Preparation:** identical in both revisions and complete during cruise. 3C 75's layer program takes about 1 s
  to become ready, asynchronously during cruise. Revision 1 uses the same edited shader, so this stage has no
  pre-edit measurement for comparison.
- **Radcliffe isolated arrival spikes.** Three of four runs had one arrival frame
  of 52 to 91 ms, in both revisions (r1-rep 90.5 ms, r2 52.2 ms, r2-rep 57.9 ms). Arrival is identical code in both
  revisions, and the layer is prepared before it. The hitch needs a separate investigation of arrival work (it was
  outside this stage's composition scope).
- **Africa:** both revision 1 runs had one 73 ms frame late in the observation; revision 2 had none over 50 ms there
  (maxima 44.8 and 48.8 ms). One 65.6 ms arrival frame occurred in revision 2 only. The single spikes are in
  identical or still-frame code. Their cause is unresolved, and the runs show no material candidate regression.
- **GPU headroom under the cap:** GPU p95 stays at or below 14.3 ms in every window, against the 33.3 ms
  interval. That is evidence of margin at the cap on this machine, not an uncapped measurement.

## 9. Review package and planner

- Package: [remediation04-stage04b-2/README.md](remediation04-stage04b-2/README.md), with one board per
  encounter, a maximum-budget board, an inbound board, nine short clips, the numeric reports and regression logs.
- Planner: the five candidates appear in the existing PowerShell Destination Planner as `l-v17-<encounter>@2` on
  `candidate-04b-2`, with no planner redesign. Review plans and isolation were verified noninteractively.
  The planner's isolated review bundle (`artifacts/destination-jump/recipe-host/dist`) was rebuilt from the frozen
  source. The host binary was not rebuilt; its source is unchanged since 04B-1.
  It remains cumulative, so the 04A-R and 04B-1 candidates are still available.
- Agent inspection of the captures informed the reframes (section 4). It is not owner acceptance.

## 10. Protected state

Tool: `DeveloperTools/remediation04-stage04b-2/protected-state.py`. It is the 04B-1 method, with the 04B-2 markers
added to the owner-data content scan: `remediation04-stage04b-2`, `candidate-04b-2`, `v17-motion-04b2` and
`r04s04b-2`. The check is read-only and ran at 11:50 UTC on December 11 against the Audit 03 closeout fingerprint.
Summary: `remediation04-stage04b-2/protected-state.json`.

- Installed manifest 105/105. Installed and rollback trees unchanged (0 paths).
- Windows screensaver selection matches.
- 0 development markers in owner data; 0 unreadable files.
- 52 changed paths, all in the production WebView2 profile and production logs (ordinary production use; the latest
  write was at 10:50 UTC). Every development run used in-memory stores or disposable profiles under `artifacts/`.
- No production screensaver session was running when checked before the performance runs. No owner application or
  session was terminated.
- Contracts: no route, timing-default, catalogue, anchor or token file is in the Universe diff.
  `REACH_TIMING_APPROVED_ENDPOINTS` is empty and `selectRecipe` defaults to `accepted` (asserted by the focused
  tests); all five recipes select revision 1 by default.
- The secondary Universe worktree under `.codex` is at `77b1a92` with a clean status and no file newer than this
  stage's freeze. It was only read.
- No package, install, Windows setting change, native fullscreen session, staging, commit or push.

## 11. Changed files

Universe (uncommitted, nothing staged):
- Modified: `src/reach/ReachRecipeRevisions.ts`, `src/reach/ReachStage1View.ts`, `src/reach/ReachV17Stage4Layers.ts`,
  `src/reach/ReachVoyageDirector.ts` (51 insertions, 15 deletions).
- New: `src/reach/recipes/V17SubjectMotion.ts`, `src/reach/recipes/V17SubjectMotion04B2.ts`,
  `src/reach/recipes/V17SubjectMotion04B2Layers.ts`.

Screensaver (uncommitted, nothing staged):
- Modified: `DeveloperTools/Launch-DestinationJump.ps1` (self-test expects the five new plans),
  `DeveloperTools/reach-timing-fixture.mjs` (optional 04B-2 module exports), `DeveloperTools/test-reach-recipes.mjs`
  (04B-2 inventory), `DeveloperTools/test-reach-stage04b-1.mjs` (registry count includes 04B-2 when present).
- New tools: `DeveloperTools/test-reach-stage04b-2.mjs`; `DeveloperTools/remediation04-stage04b-2/` (`review.mjs`,
  `boards.py`, `evidence.sh`, `regression.sh`, `rollback-04b1.mjs`, `protected-state.py`).
- New documentation and evidence: this report; `development/remediation04-stage04b-2/` (README, `visual-review/`,
  `numeric/`, `regression/`, `protected-state.json`).
- Updated: `development/REACH-DEVELOPMENT-ROADMAP.md` (04B-2 status).
- Local artifacts (ignored, not for commit): `artifacts/v17-remediation04-stage04b-2/`.

## 12. Remaining risks and owner decisions

Owner visual review remains open for all five candidates. Review HR 8799 planet scale, WR 140 shell
continuity and framing, both held endpoint compositions and 3C 75 fine-texture morphing.

Risks and unverified assumptions:
- Native appearance, panorama followers and physical-display frame pacing are unverified (no native fullscreen
  session was authorized). Stage 06 items.
- Camera turns reveal reconstructed depth in Radcliffe, 3C 75 and Africa. The cards already label depth as
  reconstructed.
- At the 60 s budget, reframes complete within 2 to 12 s of dwell and are quicker than at longer budgets, still rest
  to rest.
- Performance was measured on one machine at the 30 fps cap. Uncapped GPU headroom is not claimed.
- Earlier obligations stand: owner visual acceptance of 04A-R (`alpha-binary@3`, `comet-67p@3`) and the six 04B-1
  candidates; the `test-reach-lens-pilot` fixtures; the Stage 06 native, rollback and memory gates.

## 13. Independent closeout

**Technically closed for isolated development.** Both heads match the stated starting commits. The initial
Universe inventory matched section 11. The Screensaver headline count omitted the roadmap, which was already
listed in section 11 and made five tracked modifications. Owner visual acceptance and promotion remain pending.

### Executable contracts and historical evidence

- `ReachRecipeRevisions` derives each candidate from its accepted demonstration. `V17SubjectMotion` dispatches
  frozen IDs to their own layer updates and camera axes. The 04B-1 executable modules are byte-identical to the
  baseline. The cumulative channel carries earlier preferred candidates. Production selects accepted revision 1
  and its approved-endpoint registry is empty.
- `ReachVoyageDirector.encounterSubject` uses authoritative dwell and departure seconds. The incoming cruise
  selection is pinned independently of the outgoing `encounterMotion` stored for departure. Saved revisions
  survive channel changes. The retained rollback fixture rejects unrecognized departure and pinned-cruise
  records without writes and still reads the earlier HH 211 departure.
- Retained tests cover zero dwell, the 3600 s maximum, forgery rejection, both channel families and panorama
  validation. Motion ID and seconds travel with the shared pose. The 278/278 golden comparison covers behavior
  fields and preserves one identical error record. Native followers remain a Stage 06 gate.
- Both construction and accepted updates of the 3C 75 material set `flowMix = 0`. The original samples and
  shading arithmetic run at zero weight, including after resetting a candidate material. Source reversion
  corroborates the code review. Hardware pixel identity against the pre-edit shader was not measured.

### Scientific dispositions

- **HR 8799:** Keep the held overview. The fitted 1998.829 elements and 1:2:4:8 anomalistic periods are represented
  by fixed-shape ellipses and constant retrograde precession. This approximates the paper's periodic N-body
  fit in a nonuniform rotating frame. The geometry remains bounded. 230 years in 48 s is about 151 million
  times real time. Long-run positions illustrate the configuration. Planet scale remains an owner check.
  [Gozdziewski and Migaszewski](https://gozdziewski.prac.umk.pl/lib/exe/fetch.php?media=main%3Aapjl_902_l40.pdf)
- **WR 140:** Keep the repeating orbit and shell cycle. In `shellVertex`, shifting the shell index by one offsets
  the clock wrap. The index and clock enter only through their radius sum. Positions, normals, column, tint
  and fade then follow that radius and shared shape. The retained test measures a 5.9e-11 scene-unit worst
  mismatch across the visible sets and 17 to 18 visible shells per sampled vertex. The modeled orbit is
  encoded in the shell directions and formation times. This is subject-state evidence independent of the camera.
- **Radcliffe Wave:** The explicit model label is retained. `radcliffeMyr` clamps at progress 0.97 and the
  candidate keeps that state. The paper estimates that deviations from its time-independent horizontal
  damping approximation reach the noise level around 40 Myr. Cloud destruction and phase mixing also limit
  interpretation. Reach caps the display there. [Konietzka et al., Figure 1 and Methods](https://arxiv.org/pdf/2402.12596)
- **Africa Nebula:** Keep the reconstruction at the 2025 radio epoch. The five cap-edge observing years are
  2001, 2011, 2018, 2023 and 2025. The year row distinguishes these from years between images and the
  Reconstructed row identifies depth, intervening evolution and early jet direction. The endpoint uses measured
  morphology and modeled front positions. [Cowie et al.](https://arxiv.org/html/2601.15400) /
  [Gasealahwe et al.](https://academic.oup.com/mnras/article/541/4/4011/8211002)
- **3C 75:** Sampled frames from the join, early blend and 53-minute clips preserve the defining bends and meeting
  point. Each flow phase wraps at zero contribution and remains inside the clamp. Keep the illustrative flow and
  its slight fine-texture morphing for owner review.

### Radcliffe arrival

Stage 02 attributed repeated cell-crossing CPU stalls to `ProcStars.generateTier` (26 to 49 ms work).
Its matched approach trace improved from 37/49 ms p99/max to 15.5/25 ms, with zero intervals over 40 ms.
`ProcStars.ts` is unchanged since the Stage 02 checkpoint. The 04B-2 samples record isolated 52.2, 57.9
and 90.5 ms gaps, with the worst in revision 1. The layer was prepared and attached during cruise. Arrival GPU
p95 was 10.5 to 12.3 ms, GPU maxima were below 25 ms, and no slow shader-link calls were recorded. The
retained summaries lack per-gap CPU, GPU and workload attribution.

One nine-second headless revision 1 profile of the frozen build returned 33.4 ms p95, 44.5 ms maximum and no
interval over 50 ms. The callback before the longest gap took 4.8 ms. No long-task entry occurred in the sampled
frames. The run overlapped some isolated Planner card checks, so it is a diagnostic sample without matched
workload control. It did not reproduce the old cache fault or the reported spikes. Their cause remains
unattributed, with no material candidate regression demonstrated. Track timestamp-correlated arrival CPU, GPU
and workload evidence at Stage 06 if the spikes recur. No renderer patch is justified.

### Corrections and focused checks

- Added optional `artistic` metadata to WR 140's candidate motion. The director reads it from the pinned visit
  and passes it through `main.ts` to `UI.updateReachInfo`. Both exact Artistic strings passed a headless DOM
  check at the same demonstration position. The original motion row and historical fallback remain in place.
- Capture names encode encounter, revision, direction, budget and phase. Atomic directory reservation and
  exclusive WebP creation reject duplicates. The batch wrapper stops on error and protects redirected logs.
  Seven naming combinations, duplicate rejection with identical record bytes, and two synthetic WebP exports
  with collision rejection passed. The original two overwritten join clips remain unavailable. The retained
  boards, departure clips and numeric held-endpoint and transition checks cover the closeout questions.
- The Planner self-test now exercises every candidate emitted by its existing discovery, including channel
  and revision selection. It passed 32 candidate plans and the accepted, isolation and rejection cases.
  Discovery confirmed five new revision pairs, earlier revisions and the 3600 s maximum.
- Universe typecheck, production-mode Vite build and the isolated Planner bundle rebuild passed, with the Vite
  chunk-size advisory. Retained historical recipe/director goldens and rollback evidence were inspected.
  The historical card DOM check covers the changed UI path. No broad regression or capture suite reran.
- The final read-only protected-state check matched the original 04B-2 tree fingerprint on all 11,987 files,
  with 105/105 installed manifest entries, unchanged Windows selection, zero unreadable files and zero markers.
  The secondary Universe worktree remains clean at `77b1a92`. The native host binary was not rebuilt or launched.

### Provenance and inventory

Original source SHA-256 `be695fba2721b5dd0b719189bf95a9723e8c77ddcf5c3735b5e4a5e5e838f553` matched before edits,
as did all 542 manifest entries in the frozen bundle. Original captures, regressions and performance evidence
remain tied to that bundle. The final source fingerprint, using the same ordered inputs, is
`b482164ccaa1bdb077519e2e96c476c070dbd51e9a9fd2809447e47b08b7664c`. The rebuilt Planner entry
`index-O0W5OuVL.js` hashes to `8c42454bd7c244f657cbe9bddd71c9d61233f5eb8cf11873bdf8fb9ba2a6b19f`.
The focused card records are in the ignored `review/motion-wr140-*-tag-closeout-card-text/` directories.
The arrival profile and record are in `review/perf-radcliffe-outbound-r1-b360-tag-closeout-profile/`.
The final protected-state result and full Git path inventory are in the stage's ignored `closeout/` folder.

Universe has six modified and three new source files, the section 11 inventory plus `src/main.ts` and
`src/ui/UI.ts`. Screensaver retains the section 11 paths. Closeout changed `Launch-DestinationJump.ps1`,
`review.mjs`, `boards.py`, `evidence.sh`, the roadmap, this report and the review package README.

### Stage 04B-3 readiness

Reuse pinned revisions, voyage timing, held endpoints, camera composition, card metadata, isolated discovery
and restoration tests. V838 Monocerotis and SN 1987A use legacy point samples and bounded illumination
histories. SN 1993J uses four discrete radio epochs and ghost radii. NGC 6946 uses ordered recorded events
with illustrative timing. AT 2019qiz has finite flare samples and a host image. Refsdal fits the same
infrastructure with targeted checks of four early images and the delayed fifth, lens-plane and source distance
semantics, and cold lens preparation. Specialist review is useful if the lens rendering itself changes.
No encounter requires a Claude-specific implementation. Stage 04B-3 has not begun.

## 14. Aster acceptance and local checkpoint

Aster inspected the review boards, maximum-duration board and sampled motion frames and accepted 04B-2
for isolated development. Owner visual acceptance remains pending.

- HR 8799 retains its held composition. Planet visibility remains an owner check.
- WR 140 retains its repeating cycle and revised Artistic row.
- Radcliffe and Africa retain their bounded modeled and reconstructed 2025 endpoints, respectively.
- 3C 75 retains illustrative blended flow. Historical hardware pixel identity remains unmeasured.
- The missing Radcliffe and Africa join clips need no regeneration. Unexplained Radcliffe arrival spikes
  remain a Stage 06 performance obligation.

Universe checkpoint `fb6fb7b988c8173873b59d6c4334274f1961e847`. The companion local Screensaver checkpoint
contains this acceptance record. The checkpoint procedure compared exact inventories and checked staged
whitespace. It reused the closeout validation.
