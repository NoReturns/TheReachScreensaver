# Reach V17 Audit 04 handoff - animation and encounter remediation

Prepared at the close of
[REACH-V17-TIMING-IMPLEMENTATION-01](REACH-V17-TIMING-IMPLEMENTATION-01.md)
for Claude's Audit 04 remediation. Audit 04 work has not started and needs
separate authorization. This register consolidates open items from the
[Audit 04 findings](REACH-V17-AUDIT-04-ANIMATION-INTEGRITY.md),
[technical opportunity register](REACH-V17-AUDIT-04-IMPROVEMENT-REGISTER.md),
[Solar System assessment](REACH-V17-AUDIT-04-SOLAR-SYSTEM.md) and the
[shared timing and animation follow-ups](REACH-DEVELOPMENT-ROADMAP.md#shared-timing-and-animation-follow-ups),
plus what the timing implementation added or exposed. It does not repeat
work accepted under Audits 01-03.

Status labels: **Confirmed** (proven by code or measurement), **Provisional**
(probable, needs evidence), **Unverified** (no evidence either way yet) and
**Optional** (improvement, not a defect). Longer travel and observation
windows do not resolve any item here.

## What the timing foundation now provides

- One resolver in Universe, `ReachExpeditionTiming.resolve`, called at phase
  entry by `ReachVoyageDirector`. Durations, matched rule and rationale
  appear in `__reachTiming.inspect()`.
- Separate clocks for departure, cruise, authored demonstration, observation
  dwell and moon flyby, each saved in checkpoint contract 2.
- Authored demonstrations keep their recipe duration, cue positions and speed.
  Dwell after a demonstration is `max(0, window - demonstration)`.
- A code-owned approved-endpoint registry,
  `REACH_TIMING_APPROVED_ENDPOINTS` in
  `Universe/src/reach/ReachExpeditionTiming.ts`. **It is empty.** Every
  authored visit is currently sequence-only and departs when its sequence
  ends. Configuration cannot approve an endpoint.
- Deterministic seek, `__reachTiming.seekNext()`, and arrival preview
  (`Launch-DestinationJump.ps1 -TimingArrival`) for reaching demonstration
  and dwell boundaries without real-time waiting.

## 1. Encounters requiring approved stable observation endpoints

**Confirmed: approval missing for all 139 authored recipes (277 visits per
round trip).** Full list with categories, recipe IDs, demonstration seconds,
modeled windows and dwell:
[timing01/endpoint-approval-register.csv](timing01/endpoint-approval-register.csv).

| Group | Recipes | Notes |
| --- | ---: | --- |
| Alpha Centauri binary cinematic (`alpha-binary@1`, 88 s) | 1 | Final framing targets the A-B barycenter. Fixture dwell validated logically. |
| Sagittarius A* sequence (`sagittarius-a@1`, 136 s) | 1 | The sequence object is released at dwell entry; see section 2. |
| Spatial encounters, 24-58 s each | 137 | Recipe ID is the destination ID, revision 1. |

The model's assumption of a post-demonstration hold for every authored visit
accounts for the whole midpoint gap between the modeled and executable power
profile: 118,947 s per round trip (about 33 h).

The register keeps all 139 recipes and 277 visits. The approved-endpoint
registry is empty and must stay empty until Audit 04 approves an endpoint
with evidence. To approve one after owner and Aster review, add its
`recipeId@revision` to the registry with the evidence reference beside it.

- **Synthetic approvals are not approvals.** The Comet 67P, Alpha Centauri
  and Sagittarius A* dwell fixtures add temporary entries inside automated
  tests and remove them afterwards. They prove the dwell infrastructure only.
  They are neither production nor visual approvals.
- **An existing final frame is not an approved endpoint.**
- **Intentional stillness is acceptable.** Extended observation must not
  require animating every encounter. A stable endpoint may support
  appropriate ambient motion and gentle camera movement only where each is
  separately validated.
- **Existing defects stay open.** Longer windows do not resolve any
  renderer, readiness or visibility defect in sections 3-6.

## 1a. Historical recipe compatibility (mandatory gate)

| Capability | Status |
| --- | --- |
| Persisting the recipe identifier and revision in contract 2 checkpoints | **Implemented.** `timing.recipe` is saved for binary, demonstration and post-demonstration dwell phases. |
| Rejecting unknown or unavailable recipe IDs or revisions | **Implemented.** Such a checkpoint fails validation and its original bytes are protected from overwrite (`inspectReachJourneyStore` returns `canWrite: false`). |
| Retaining executable historical recipe implementations after an authored encounter changes | **Not implemented.** `timingRecipe` knows only revision 1 of each recipe, and the code contains only the current implementation of each sequence. Legacy schema 1 Alpha and Sagittarius A* checkpoints restore against that current implementation, which is revision 1 today. |

**Requirement.** Any change to an authored recipe's timings, cue positions,
phase or shot semantics, or a restoration-relevant camera pose must keep the
previous executable recipe available wherever a saved checkpoint may still
reference it. Incrementing the revision alone is insufficient: it only makes
older checkpoints unrestorable, which rejects them rather than preserving
them.

**Gate.** Multiple executable recipe revisions are not yet supported. Before
Claude replaces or changes the behavior of any existing recipe, implement
and test revision-keyed recipe dispatch for that recipe, or obtain an
explicit owner and Aster decision on how affected checkpoints are handled.
Appearance-only changes that do not alter clocks, cues, phase semantics or
restored poses do not need a new revision.

## 2. Authored demonstration and dwell joins

| Item | Status | Detail |
| --- | --- | --- |
| Camera at dwell entry | Confirmed behavior, visual acceptance missing | `finishDemonstration` sets `autoOrbit = 0` and stops `updateObservationPose`; the camera holds the last authored pose. Encounter layers receive progress 1 (final state). Whether that composition is stable and attractive for 5-10 minutes is unreviewed for every recipe. |
| Sagittarius A* dwell | Provisional | `ReachSagittariusPreview` is released when its sequence ends, so any presentation driven by `sagittariusPreviewStatus` stops at dwell entry. Verify lensing, disc and card continuity before approving `sagittarius-a@1`. |
| Alpha Centauri dwell | Provisional | The `ReachAlphaCinematic` is released and the camera keeps the barycenter target. Validate that the binary remains framed and lit. Restore of a dwell resumes without the cinematic (by design). |
| Ambient motion during dwell | Unverified | Which wall-clock and simulation-time effects continue after progress reaches 1 differs per layer. Review per recipe (Audit 04 M09, M10, M14). |
| Dwell to departure | Provisional | Departure from dwell inherits zero orbit rate, as authored exits already do (M17). Check the first departure frame. |
| Cue alignment and restore | Confirmed infrastructure, visual missing | Restore during demonstration and at its boundary is exact in logical tests for all 275 demonstration and 18 binary samples. Pixel identity of first restored frames is not established (M10). |

## 3. Animation clock defects

| ID | Status | Item | Timing interaction |
| --- | --- | --- | --- |
| M03 / T02 | Confirmed | float32 shader clocks step at 56.25 s (bodies) and 64 s (belts) at the audit epoch. | Dwells of 5-10 minutes expose several steps per hold. |
| M04 / T03 | Confirmed (alias), severity unmeasured | Crab pulsar beam aliases against the 30 FPS cadence. | `l-m1` and `l-crabpsr` coincident reframes are 31 s and 35 s. |
| T01 | Confirmed | Magellanic Stream production fade uses a preview clock reference. | Out of scope for timing; remediation stays open. |
| M11 | Technical limitation | BlackHolePass wraps simulation hours at 500; possible azimuth seam. | Longer holds make crossing the wrap more likely. |
| M13 | Provisional | Duplicate-source suppression acts only on preview routes. | None. |

## 4. Readiness and subject visibility

| Item | Status | Reference |
| --- | --- | --- |
| BlackHolePass first-use stall (200.1 and 211.2 ms gaps on Cygnus approaches) | Confirmed | Stage 3B; roadmap shared follow-ups |
| Cold irregular-mesh attachment, Radcliffe arrival hitch, Africa GPU headroom | Confirmed measurements, cause unproven | M07, M12 |
| First-frame subject visibility on primary and followers | Unverified | M10, M15 |
| Late Milky Way exterior and compact-target submission hitches | Confirmed in windowed samples | Audit 03 playback evidence |
| Radio Arc inbound: eligibility and first draw precede recognizable framing by tens of seconds | Confirmed sample | Audit 03 architecture closeout |
| Track readiness, submission, geometric eligibility and recognizable framing as separate milestones | Optional infrastructure | Roadmap shared follow-ups |

## 5. Camera and framing

| Item | Status | Detail |
| --- | --- | --- |
| Arrival framing at long durations | Confirmed logically for bodies only | In the full logical replay with the power profile (cruises to 2,700 s), all 160 body and star arrivals had the subject in view, at most 18.1 degrees off axis. The 337 landmark and galaxy point-anchor arrivals were not geometrically checked. |
| Sunlit arrival prediction uses the cruise duration | Confirmed dependency | Longer cruises move the predicted arrival lighting. Visual check needed for representative Solar System legs. |
| Cross-phase continuity (aim ownership, exit derivatives) | Unverified | M17, I05 |
| Coincident reframe durations (10 legs, 30-39.5 s) | Illustrative values | Taken from Audit 03 samples. Review with the lensing first-use items. |
| Late-reveal directions | Open | Audit 03 R01-R04 |

## 6. Renderer and performance dependencies

- Ordinary-workload memory and performance acceptance
  ([plan](REACH-V17-AUDIT-01-PERFORMANCE.md)), including whether the 83.7 MB
  coefficient buffer is per display. Longer holds increase steady-state
  residency time; measure before any adoption.
- Asynchronous preparation for BlackHolePass and lensing first use (I08).
- Shader clock precision and phase ownership (I02).
- Per-display render budget and follower cadence (M15, I07, I08).

## 7. Visual review still required

Pending checks carried forward from timing implementation 01, each needing
the authorization noted:

| Check | Authorization |
| --- | --- |
| Windowed launch of the native timing host: external file serving and reset acknowledgment loop | Development session |
| Windowed WebView2 reset fixture (`--reach-journey-reset-self-test`) | Development session |
| Native fullscreen and physical three-monitor sessions | Explicit owner authorization |
| Long-cruise sunlit arrival lighting on representative Solar System legs | Visual review |
| Framing of the 337 landmark and galaxy point-anchor arrivals | Visual review |
| Long-hold memory and performance under the ordinary workload | Performance acceptance plan |

- Owner visual acceptance of every approved endpoint and dwell composition.
- Per-display motion visibility and first-frame restoration (M01, M10).
- Native fullscreen and physical three-monitor sessions, which need explicit
  owner authorization.
- Observational timeline policy items (Radcliffe, HR 8799, 3C 75, WR 140;
  M08, I01) remain owner and Aster decisions.

## 8. Suggested sequencing

0. Before changing any existing recipe, satisfy the historical recipe
   gate in section 1a.
1. Pick a small pilot set: one spatial encounter, Alpha and Sagittarius A*.
   Review the final pose using `-StagedToken <n> -TimingArrival` and
   `__reachTiming.seekNext()`, then hold for the dwell budget.
2. Resolve the Sagittarius A* and Alpha joins (section 2) before approving
   their recipes. Approve endpoints one by one with evidence.
3. Fix the shader clock precision (M03) and Crab aliasing (M04) before
   long holds are judged visually.
4. Address first-use and readiness stalls (section 4) in renderer
   maintenance, measured against the ordinary-workload plan.
5. Review the point-anchor arrivals and coincident reframes for framing.
6. Batch native and multi-monitor checks into one authorized session.

## 9. Source files, tests and evidence

| Area | Files |
| --- | --- |
| Resolver, registry, recipes | `Universe/src/reach/ReachExpeditionTiming.ts`, `ReachTimingCatalogue.json`, `ReachTimingDefaults.json`, `ReachTimingSeed.ts` |
| Director phases and joins | `Universe/src/reach/ReachVoyageDirector.ts` (`beginDemonstration`, `finishDemonstration`, `resolveTiming`, `capture`, `restore`) |
| Checkpoint contract | `Universe/src/reach/JourneyState.ts` |
| Development reload | `Universe/src/reach/ReachTimingDevelopment.ts`, `Universe/src/main.ts` |
| Host | `Persistence/JourneyReset.cs`, `Application/ReachWebApplication.cs`, `Program.cs` |
| Tests | `DeveloperTools/test-reach-timing.mjs` (logical replay, synthetic endpoint fixtures), `test-reach-timing-boundaries.mjs` (exact-boundary 2,700 s cruise and Alpha shots), `test-reach-timing-headless.mjs`, `--reach-journey-checkpoint-self-test` |
| Tools | `DeveloperTools/inspect-reach-timing.mjs`, `Launch-DestinationJump.ps1`, [configuration guide](REACH-TIMING-CONFIGURATION.md) |
| Evidence | [timing01](timing01/) receipt and register |
