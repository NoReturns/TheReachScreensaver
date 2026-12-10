# REACH-V17-TIMING-IMPLEMENTATION-01 - configurable voyage timing infrastructure

Isolated development implementation of the approved
[timing architecture](REACH-V17-AUDIT-03-TIMING-ARCHITECTURE.md). The bounded
power-law profile `screensaver-power` is the selected development default.
After the closeout it was committed locally: Universe `2f0a713`, then Screensaver.
Nothing was pushed, promoted or installed. Production adoption and Audit 04
remain unauthorized. [Configuration and developer usage](REACH-TIMING-CONFIGURATION.md) /
[Audit 04 handoff](REACH-V17-AUDIT-04-HANDOFF.md) /
[Evidence receipt](timing01/timing-implementation-receipt.json).

## 1. Baseline and ending repository states

| Repository | Branch | Expected | Found at start | Ending |
| --- | --- | --- | --- | --- |
| Universe | `dev/2026-11-15-rendering-checkpoint` | `77b1a92` | `77b1a92`, plus uncommitted timing work | `2f0a713` (local commit) |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `af96d04` | `af96d04`, plus uncommitted timing work | local commit on `af96d04` (this document) |

**Discrepancy.** Both checkouts already held uncommitted work for this
assignment, written between 17:41 and 17:58 on 2026-12-09, immediately before
this session: 3 modified and 5 new Universe files, 5 modified and 4 new
Screensaver files, and an `artifacts/v17-timing-implementation` folder. No
other agent process was running. That work was reviewed, kept, corrected
and completed rather than reset. Its origin is not recorded in either
repository; the owner should confirm it was an authorized earlier run of
this assignment.

## 2. Changed files and responsibilities

**Universe** (`src/reach`, all uncommitted):

| File | Responsibility |
| --- | --- |
| `ReachExpeditionTiming.ts` (new) | Resolver, bundle validation, three curves, rule precedence, fixed limits, recipe pinning, code-owned endpoint registry. |
| `ReachTimingDefaults.json` (new) | Packaged offline defaults: the Audit 03 example bundle plus `revision` and `selection`. |
| `ReachTimingCatalogue.json` (new) | Code-owned route data: 250 destination categories and A-D holds, 498 leg classifications and A-D cruise ranges, 137 spatial encounter recipes. Regenerated and verified from the hash-pinned inventories. |
| `ReachTimingSeed.ts` (new) | Synchronous SHA-256 for the versioned deterministic draw. |
| `ReachTimingDevelopment.ts` (new) | Primary-only external read, 2-second reload, last-known-valid cache, status. |
| `ReachVoyageDirector.ts` | Resolves at phase entry; demonstration and dwell clocks; contract 2 capture and restore; saved Sagittarius A* duration. |
| `JourneyState.ts` | Schema 2 envelope, per-kind limits, recipe validation, isolated-key write guard. |
| `main.ts` | URL selection on the isolated D-H bundle only, `__reachTiming` diagnostics and deterministic seek. |

**Screensaver:**

| File | Responsibility |
| --- | --- |
| `Persistence/JourneyReset.cs` | Mode-specific timing key, marker, probe and fresh-checkpoint predicate. Installed V17 contract unchanged. |
| `Persistence/JourneyResetSelfTest.cs` | Timing reset and probe fixtures, including a web-produced fresh checkpoint. |
| `Application/ReachWebApplication.cs` | Serves `<root>\timing-profiles.json` to the primary of the timing pilot; separate WebView2 profile; reset acknowledgment. |
| `Program.cs` | Development environment selection for the timing pilot. |
| `DeveloperTools/Launch-DestinationJump.ps1` | `-TimingProfile`, `-TimingMode`, `-TimingArrival`, `-ResetTimingJourney`. |
| `DeveloperTools/inspect-reach-timing.mjs` | Validate, inspect a leg, compare route budgets, without playback. |
| `DeveloperTools/build-reach-timing-bundle.mjs` (this session) | Uninstrumented isolated bundle build beside a development host. |
| `DeveloperTools/build-reach-timing-catalogue.mjs` (this session) | Regenerate or verify the catalogue from the accepted inventories. |
| `DeveloperTools/reach-timing-fixture.mjs`, `test-reach-timing.mjs`, `test-reach-timing-headless.mjs` | Fixtures, logical replay and headless browser test. |
| `development/*` | This report, the configuration guide, the Audit 04 handoff, roadmap entry and `timing01/` evidence. |

**Corrections made this session to the inherited work:**

- Post-demonstration dwell charged an Alpha shot clock overshoot, which the
  checkpoint validator then rejected. Dwell now charges the recipe duration.
- Saved recipe references no longer carry a stray `seconds` field.
- The endpoint registry is exported as a read-only set so fixtures can
  exercise dwell. It remains empty in code.
- Sequence-only resolutions now state why (`pending Audit 04`).
- The catalogue had no generator. One now verifies it value-for-value against
  the hash-pinned inventories.
- Tests added: approval path, game/screensaver independence, 9 further
  invalid configurations, authored-duration equality for all 137 spatial
  recipes, arrival framing on every body arrival, exact-boundary restores for
  four phase kinds, recoverability of rejected checkpoints, synthetic dwell
  fixtures for Comet 67P, Alpha Centauri and Sagittarius A*, and the
  web-to-host checkpoint contract.

## 3. Resolver architecture and configuration behavior

`ReachVoyageDirector.resolveTiming` calls `ReachExpeditionTiming.resolve` only
at phase entry with mode, profile, configuration revision, destination and
directed-leg identities, category, frozen scientific chord and basis from the
leg snapshot, authored encounter and recipe, direction, journey seed and
round-trip count. Renderers and follower displays never resolve timing.

- **Curves:** linear, logarithmic and bounded power law scale duration
  directly, clamped below and above the reference distances.
- **Precedence per field:** enabled finale, authored sequence, directed leg,
  destination, category, profile default.
- **Exceptions:** 10 local and 10 coincident directed legs carry explicit
  rules and rationale. The classification is code-owned: coincident only for
  an exact zero frozen chord, local only for the ten Audit 03 exceptions.
  Zero-distance legs keep zero mileage regardless of presentation duration.
- **Variation:** versioned SHA-256 draw over
  `[1, seed, cycle, identity, direction, phase]`; disabled in the selected
  profile but tested.
- **Configuration:** packaged defaults, optional external file, atomic
  validation and replacement, last-known-valid cache, revision diagnostics,
  2-second polling plus explicit reload, newly entered phases only.
- **Audit profiles:** A-D read the accepted tables and reproduce their
  modeled totals exactly. The game profile shares the resolver and is an
  architectural example only.

## 4. Persistence and host compatibility

Checkpoint **schema 2** carries `timing: { contract: 2, configSchemaVersion,
profileId, configRevision, seed, recipe? }` and the phase kinds
`demonstration` and `dwell` (with `completedDemonstration`). It is accepted
only on the isolated timing routes and never written to the installed V17 key.

| Rule | Behavior |
| --- | --- |
| Legacy schema 1 | Readable, durations unchanged, 1,000 s limit retained (1,001 s rejected). |
| Contract 2 limits | Cruise 86,400 s; observation dwell 3,600 s; other phases 1,000 s. No deviation from the proposed ceilings was needed. |
| Restore | Saved duration and elapsed are authoritative; configuration edits and tighter bounds never rescale an active phase. No offline catch-up or reroll. |
| Boundary | A checkpoint at elapsed = duration completes once on the next step. |
| Recipes | `recipeId` and `revision` are pinned. Unknown IDs or revisions are rejected and the original bytes are protected from overwrite. |
| Alpha Centauri | Restores only as a `binary` phase with recipe `alpha-binary@1` and the exact shot duration. A dwell after the cinematic needs an approved endpoint and exactly 88 s completed; restoring it does not recreate the cinematic. |
| Sagittarius A* | The demonstration saves `sagittarius-a@1` and its 136 s duration; restore uses the saved duration instead of current constants. On production and V17-presentation routes an observe phase must be exactly 136 s, which every V17-written checkpoint satisfies. |
| Host | `JourneyReset.TimingCheckpointKey(mode)`, mode-specific markers and a contract 2 fresh-checkpoint predicate. The production probe still accepts only the V17 schema 1 checkpoint. |

## 5. Automated validation

All runs used isolated fixtures, temporary roots and disposable profiles.

| Check | Command | Result |
| --- | --- | --- |
| Universe typecheck | `npx tsc --noEmit` | Pass |
| Catalogue provenance | `node DeveloperTools/build-reach-timing-catalogue.mjs --check` | Pass: 250 / 498 / 137, 478 ordinary, 10 local, 10 coincident |
| Resolver and configuration | `node DeveloperTools/test-reach-timing.mjs --resolver-only` | Pass: 3 curves, 2 SHA-256 vectors, 20 invalid bundles rejected with revision retained |
| Logical replay | `node DeveloperTools/test-reach-timing.mjs <model.json>` | Pass, see below |
| Host build | `dotnet build -o artifacts/v17-timing-implementation/host` | 0 errors, 2 existing warnings |
| Host checkpoint self-test | `TheReachScreensaver.exe --reach-journey-checkpoint-self-test` | Pass |
| Headless browser | `node DeveloperTools/test-reach-timing-headless.mjs` | Pass: startup, live reload, active-phase protection, invalid rejection, seek, follower sync, isolation, last-known-valid restart |
| Universe regressions | `node scripts/test-reach-journey.mjs`, `node scripts/test-reach-production-cycle.mjs` | Pass; production cycle: 250 destinations, 498 legs, 2,573 restorations, rejected-checkpoint protection |
| Launcher | parse and invalid-option checks | Pass, nothing launched |

**Logical replay (power profile, real director, accepted D-H route):** 498
arrivals in order, exact frozen mileage 2.838910461285725e24 km, 216
evaluated / 262 provisional / 20 compatibility bases, the 10 zero legs at
106, 113, 138, 177, 188, 311, 322, 361, 386 and 393, Hercules A reversal with
its 45 s hold, and outbound/inbound identity and jump-token hashes. Every
cruise equals the resolver and the offline model to 1e-9 s. Restores: 275
demonstration, 18 binary, 8 cruise, 8 departure, 3 dwell, 2 flyby, each with
camera position, orientation and odometer compared. Exact-boundary restores:
275 demonstration, 8 departure, 6 dwell (3 ordinary, 3 synthetic
post-demonstration), 2 flyby. Legacy 1,000 s, new 1,001
and 2,700 s cruises, 86,401 s rejection, a restore after bounds were reduced
to 600-650 s, and the next cruise using the new bounds. Arrival framing: 160
body and star arrivals with the subject within 18.1 degrees of the view axis;
337 point-anchor arrivals are not covered by this check. Synthetic endpoint
fixtures (approvals removed afterwards; windows are drawn from each run's
journey seed): in the final run Comet 67P 52 s + 344.6 s dwell, Alpha 88 s +
349.0 s, Sagittarius A* 136 s + 380.9 s, each equal to budget minus
demonstration and each restored mid-dwell and at its boundary.

## 6. Full-route budgets (one D-H round trip)

| Profile | Low | Midpoint | High |
| --- | ---: | ---: | ---: |
| `screensaver-power` (executable) | 666,007 s (7d 17h 00m) | 685,195 s (7d 22h 20m) | 704,383 s (8d 03h 40m) |
| `screensaver-log` (executable) | 967,370 s (11d 04h 43m) | 986,558 s (11d 10h 03m) | 1,005,746 s (11d 15h 22m) |
| A | 133,591 s | 290,084 s | 446,577 s |
| B | 133,591 s | 276,914 s | 420,237 s |
| C | 134,437 s | 255,798.5 s | 377,160 s |
| D | 105,149 s | 155,460 s | 205,771 s |

Power profile midpoint allocation: cruise 587,566 s (including the 20
exceptions), departure 4,854 s, authored demonstrations 11,343 s, dwell
80,550 s, flybys 882 s. Ordinary cruises: 40 at the 600 s floor, 12 at the
2,700 s ceiling, quartiles 812 / 1,000 / 1,575 s.

## 7. Comparison against the accepted offline model

Cruise, departure, authored demonstration and flyby totals match the model
exactly for both screensaver profiles, and every directed cruise matches to
1e-9 s. The model's totals are 749,284 / 804,142 / 859,000 s (power) and
1,050,647 / 1,105,505 / 1,160,363 s (logarithmic).

## 8. Modeled observation budgets versus executable dwell

The model assumes an approved hold after every authored demonstration. No
endpoint is approved, so the 139 authored recipes (277 visits per round
trip) are sequence-only. Dwell differs by 83,277 / 118,947 / 154,617 s per
round trip (low / midpoint / high), the entire difference between the model
and executable totals. Non-authored visits use their full 300-600 s
category windows as modeled. The per-recipe register is
[timing01/endpoint-approval-register.csv](timing01/endpoint-approval-register.csv).

## 9. Protected-state verification

Read-only check at completion: installed payload 105 / 105 manifest
matches; all 703 installed files unchanged since the Audit 03 closeout
fingerprint; Windows screensaver selection unchanged (`THEREA~1.SCR`, active,
300 s, not secure); no timing markers or `WebView2TimingPilot` profiles in
owner data. No owner journey was used as a fixture. The headless test
confirmed the installed V17 key stays empty in its isolated profile. No
native fullscreen, three-monitor or windowed host launch was performed.

## 10. Remaining limitations and production gates

- **Not run:** a windowed launch of the timing host, so the host's file
  serving and the native reset acknowledgment loop are verified by code
  review and self-test only. The windowed WebView2 reset fixture
  (`--reach-journey-reset-self-test`) was not rerun.
- **Visual:** no owner visual acceptance; no review of long-cruise lighting,
  point-anchor arrival framing or any dwell composition. Native fullscreen
  and physical three-monitor checks need authorization.
- **Endpoint approval:** none; Audit 04 owns it.
- **Performance:** ordinary-workload memory and performance acceptance is
  not measured for long holds.
- **Removing the external file** keeps the last accepted bundle rather than
  reverting to packaged defaults (documented).
- **Before production:** owner and Aster profile approval, a production
  checkpoint namespace and envelope migration plan, installed-host reset
  probe support for contract 2, rollback bytes, packaging and installation
  procedures, and Audit 04 acceptance.

## 11. Commit inventories

One local commit per repository, Universe first. Nothing is pushed.

**Universe** (commit `2f0a7136c02a6e7464210ff6ec209aa4e3ae2f1c`): `src/main.ts`,
`src/reach/JourneyState.ts`, `src/reach/ReachVoyageDirector.ts`,
`src/reach/ReachExpeditionTiming.ts`, `src/reach/ReachTimingCatalogue.json`,
`src/reach/ReachTimingDefaults.json`, `src/reach/ReachTimingDevelopment.ts`,
`src/reach/ReachTimingSeed.ts`.

**Screensaver:** `Application/ReachWebApplication.cs`,
`Persistence/JourneyReset.cs`, `Persistence/JourneyResetSelfTest.cs`,
`Program.cs`, `DeveloperTools/Launch-DestinationJump.ps1`,
`DeveloperTools/inspect-reach-timing.mjs`,
`DeveloperTools/reach-timing-fixture.mjs`,
`DeveloperTools/test-reach-timing.mjs`,
`DeveloperTools/test-reach-timing-boundaries.mjs`,
`DeveloperTools/test-reach-timing-headless.mjs`,
`DeveloperTools/build-reach-timing-bundle.mjs`,
`DeveloperTools/build-reach-timing-catalogue.mjs`,
`development/REACH-DEVELOPMENT-ROADMAP.md`,
`development/REACH-V17-TIMING-IMPLEMENTATION-01.md`,
`development/REACH-TIMING-CONFIGURATION.md`,
`development/REACH-V17-AUDIT-04-HANDOFF.md`,
`development/timing01/endpoint-approval-register.csv`,
`development/timing01/timing-implementation-receipt.json`.

`artifacts/` is ignored and stays local.

## 12. Closeout (REACH-V17-TIMING-IMPLEMENTATION-01-CLOSEOUT)

Aster accepted the infrastructure at report-review level for isolated
development. `screensaver-power` remains the development default.
Production adoption is not authorized.

**Inherited work provenance.** The owner confirmed on 2026-12-09 that the pre-existing uncommitted timing work came from an authorized earlier session of this assignment. It was preserved; neither repository was reset.

**Targeted verification.** The existing evidence was reviewed first. One
focused fixture, `DeveloperTools/test-reach-timing-boundaries.mjs`, covers
the two gaps. The full production cycle was not rerun.

| Requirement | Evidence | Result |
| --- | --- | --- |
| Exact-boundary restore of an ordinary 2,700 s cruise | New fixture. The earlier 2,700 s case forced the clock onto the local Earth-ISS leg. The fixture uses `l-v15-rbh1\|l-v14-j0313` (1.771e23 km), resolved by the power curve at the 2,700 s ceiling. | Pass |
| Exact-boundary restore of the Alpha binary cinematic, including internal shot transitions | New fixture. Covers all nine shot boundaries (establish through final-overview, 88 s), plus the final shot into departure. | Pass |
| Exactly-once advancement after those restores | New fixture. Each restore at elapsed = duration advances on a 1 ms step to the next phase with elapsed at most 1 ms. It then matches an uninterrupted twin run with the same seed, phase for phase. | Pass |
| No duplicate arrival, departure, observation allocation or odometer accounting | New fixture. The cruise has one arrival, one demonstration allocation, one departure and the next cruise, with the leg distance added once and no further mileage. Alpha adds no mileage. Allocations and odometers equal the twin run's (departure dates within the 1 ms step). The earlier replay also showed exact mileage over 498 arrivals. | Pass |
| Saved durations preserved when configuration changes | Existing. Every logical-replay restore runs under a resolver tightened to 600-650 s and asserts the exact saved clock, including "new 2700 after bound reduction". The headless run asserts the active phase duration and revision survive a live reload. | Established |
| Screensaver and game checkpoint namespaces separated | Existing. The development keys differ, each route rejects the other's checkpoint (logical replay), and the host self-test isolates markers and probes per mode. The web bundle and host share an exact key (headless capture and self-test). | Established |

**Historical recipe compatibility.**
- Persisting the recipe ID and revision is implemented.
- Rejecting unknown or unavailable recipe IDs or revisions is implemented, with the original checkpoint bytes protected from overwrite.
- Retaining executable historical recipe implementations is **not** implemented: only revision 1 of each recipe exists in code.

The [Audit 04 handoff](REACH-V17-AUDIT-04-HANDOFF.md#1a-historical-recipe-compatibility-mandatory-gate)
now states that a revision increment alone is insufficient. Revision-keyed
executable recipes, or an explicit owner and Aster decision, are a mandatory
gate before any existing recipe changes. No recipe-system redesign was
undertaken.

**Handoff clarifications.** All 139 recipes and 277 visits remain in the
register, and the endpoint registry remains empty. The handoff states that:
- synthetic approvals are not production or visual approvals;
- intentional stillness is acceptable, and extended observation must not
  require animating every encounter;
- validated ambient motion and gentle camera movement are permitted at
  stable endpoints;
- existing renderer and visibility defects stay open.

It also carries forward the native host, reset, three-monitor, long-cruise
lighting, point-anchor framing and long-hold performance checks.

**Final dispositions.** The infrastructure is accepted for isolated
development. Production, installation, native fullscreen, three-monitor
validation and Audit 04 remain unauthorized. The Audit 04 handoff is ready.
