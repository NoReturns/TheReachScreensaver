# REACH-V18-INTEGRATION-STAGE-02A

JourneyState metric-route expansion migration and persistence compatibility  
**Date:** 16 December 2026  
**Authorization:** Stage 02A only (migration/persistence). Not production integration, installation, or catalogue merge.

## 1. Baseline repository identities

| Repository | Checkpoint | HEAD at closeout |
|------------|------------|------------------|
| Universe | Stellar S2 `944c7e9` (intact) | `40f45d6` (Stage 02A) |
| Screensaver | S2 closeout amend `6de3338` (intact) | `e9e8aa6` (Stage 02A) |

Stellar photosphere S2 closeout hashes remain valid on the parent commits cited above.

## 2. Root cause of the PREP-01 migration limitation

For `local:v17-1` at itinerary version **10**, V18 batch insertions expand the flown stop list (250 → 257) **without** bumping `itinerary.version` or `cycleItineraryVersion`. Legacy `parseReachJourney` treated `routeIndex` as authoritative against the **current** stop array and required `phase.nextId` to match the **expanded** successor. That rejected:

- **At-rest** saves whose `routeIndex` still reflected the 250-stop order while `destinationId` remained valid on the 257-stop route.
- **In-flight** departures/cruises whose pinned leg targeted a baseline successor (e.g. Iapetus → Halley) across a new stop (`atlas3i`).

The two other PREP-01 **expected fail-closed** cases are **intentional gates outside this slice**: `cycleItineraryVersion` mismatch (no silent version bump) and unknown recipe revision (Gate A).

## 3. Implemented migration contract

**Location:** `Universe/src/reach/JourneyState.ts`, `Universe/src/reach/ReachVoyageDirector.ts`

- **Baseline order:** `REACH_METRIC_ROUTE_BASELINE_STOP_IDS` (`ReachAudit02Order.json`, 250 stops).
- **Expansion detection:** Metric route `local:v17-1` v10, current stops strictly contain baseline as a subsequence, count grows.
- **At-rest / completed phases:** Accept saves when `destinationId` is on the expanded route and `routeIndex` matches either baseline or expanded placement; **remap** `routeIndex` to expanded `findIndex(destinationId)` on output.
- **Active departure/cruise across insertions:** When `nextId` (or cruise leg) matches baseline adjacency but not expanded adjacency, emit/consume `transitionFromRouteLength: 250` and validate legs against baseline IDs until arrival (mirrors solar `transitionFromVersion` pattern).
- **Odometer:** `2 * (n - 1)` cycle bounds use **expanded** `route.length` with **remapped** index.
- **Idempotence:** Re-parsing migrated output or remapped indices is stable.
- **Fail-closed:** Missing/unknown destinations, corrupt JSON, schema mismatch, duplicate stop lists, invalid transitions, recipe revision gates unchanged.

No production itinerary merge, catalogue change, or owner journey touch.

## 4. Persistence and recovery guarantees

- Parser **does not write** storage; rejected input leaves prior bytes (existing `inspectReachJourneyStore` behaviour).
- Failed parse returns `null`; host must not overwrite recoverable state.
- `transitionFromRouteLength` clears on arrival (director) like `transitionFromVersion`.
- Schema addition is **backward-compatible**: field omitted on ordinary 250-stop reloads.

## 5. Validation results

### PREP-01 harness (`DeveloperTools/test-reach-v18-migration-prep.mjs`)

| Case | PREP-01 | Stage 02A |
|------|---------|-----------|
| 11 passing functional checks | PASS | PASS (unchanged) |
| `expanded_rest_halley` | EXPECT FAIL | **PASS** |
| `expanded_inflight_iapetus_halley` | EXPECT FAIL | **PASS** |
| `itinerary_version_mismatch` | EXPECT FAIL | EXPECT FAIL (retained) |
| `unknown_recipe_revision` | EXPECT FAIL | EXPECT FAIL (retained) |
| **Summary** | 11 pass / 4 expect-fail | **13 pass / 2 expect-fail** |

Record: [REACH-V18-INTEGRATION-STAGE-02A-migration-results.json](REACH-V18-INTEGRATION-STAGE-02A-migration-results.json)

### Stage 02A focused suite (`DeveloperTools/test-reach-v18-migration-stage02a.mjs`)

15/15 **PASS** — [REACH-V18-INTEGRATION-STAGE-02A-stage-tests.json](REACH-V18-INTEGRATION-STAGE-02A-stage-tests.json)

### Regressions

| Check | Result |
|-------|--------|
| `Universe/scripts/test-reach-journey.mjs` | PASS |
| `DeveloperTools/v18-batch03/validate.mjs` | 20/20 PASS |
| `npm run typecheck` (Universe) | PASS |

Not run: native fullscreen, production recipe golden refresh, `test-reach-stage04a-r.mjs` dwell fixture (PREP-01 documented drift; future stage).

## 6. Remaining expected fail-closed checks

| Check | Attribution |
|-------|-------------|
| `itinerary_version_mismatch` | Permanent gate — not a defect |
| `unknown_recipe_revision` | Gate A — not route-expansion scope |

## 7. Changed-file inventory

| Path | Repository |
|------|------------|
| `src/reach/JourneyState.ts` | Universe |
| `src/reach/ReachVoyageDirector.ts` | Universe |
| `DeveloperTools/test-reach-v18-migration-stage02a.mjs` | Screensaver |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02A-report.md` | Screensaver |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02A-migration-results.json` | Screensaver |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02A-stage-tests.json` | Screensaver |
| `development/v18-consolidation-audit01/obligation-register-01R.json` | Screensaver |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | Screensaver |

Unrelated working tree preserved.

## 8. Compatibility and rollback implications

- **Forward:** 250-stop saves load on 257-stop candidate routes without reset when expansion matches approved subsequence insertions.
- **Rollback:** Older hosts reject unknown `transitionFromRouteLength`; owners remain on previous build until upgraded. No migration writes occur without successful parse + explicit save.
- **Shared contract:** Screensaver native store uses same JSON schema; no C# changes required for this slice (WebView bundle carries parser).

## 9. Obligation updates

- **OBL-005:** Metric route-expansion migration **implemented and validated** for isolated 257-stop successor; production merge still gated (OBL-001). Remaining: merge authorization, production itinerary wiring, live-journey promotion policy.
- **OBL-004** remainder (pinned legs on expanded roster): addressed for metric expansion transitional legs.

## 10. Outstanding owner decisions

Unchanged from PREP-01: Sloan defer vs ARC; Coma DESI-only vs defer; production timing adoption; finale stop count with/without Coma.

## 11. Recommended scope for Stage 02B

1. Host persistence integration tests (isolated WebView2 profile), including write-after-migrate and crash-safety fixtures.
2. Production itinerary successor wiring (still not owner live journey) with Batch 1–3 flags.
3. Reconcile `test-reach-stage04a-r.mjs` dwell/departure fixture drift.
4. Regenerate recipe spatial goldens when integration candidate roster is frozen.
5. Owner Sloan/Coma scope decisions before catalogue merge.

## 12. Limitations and unverified behavior

- Reordering destinations (non-subsequence expansion) is not supported; fails closed.
- Renamed IDs without alias map fail closed.
- Inserted stops **before** the current position are not auto-visited retroactively; forward travel follows expanded order after remap.
- Native host and owner ordinary-workload memory acceptance not run this stage.
- Batch 3 only placement exercised heavily (`iapetus > atlas3i > halley`); other six insertions rely on the same generic contract without per-stop visual sign-off.

**Stop:** No installation. No live journey migration. No production catalogue merge. No Git push. No Stage 02B without authorization.