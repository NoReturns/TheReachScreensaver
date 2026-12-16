# REACH-V18-INTEGRATION-STAGE-02B

Native persistence certification and itinerary integration preparation  
**Date:** 16 December 2026  
**Authorization:** Stage 02B only. Not production integration, installation, or live journey migration.

## 1. Baseline repository identities

| Repository | Stage 02A checkpoint | HEAD at closeout |
|------------|---------------------|------------------|
| Universe | `40f45d6` | Unchanged (`40f45d6`) |
| Screensaver | `e9e8aa6`, `d931c91` | `046b06f`, `7640753` (Stage 02B) |

Stage 02A baselines reproduced before changes:

| Suite | Classification |
|-------|----------------|
| PREP migration (`test-reach-v18-migration-prep.mjs`) | **PASS** 13 + **EXPECTED FAIL-CLOSED** 2 |
| Stage 02A (`test-reach-v18-migration-stage02a.mjs`) | **PASS** 15/15 |
| `Universe/scripts/test-reach-journey.mjs` | **PASS** |
| `DeveloperTools/v18-batch03/validate.mjs` | **PASS** 20/20 |
| `npm run typecheck` (Universe) | **PASS** |

## 2. Host persistence architecture (observed)

| Layer | Role |
|-------|------|
| **Universe** | `parseReachJourney` / `inspectReachJourneyStore` / `saveReachJourney` (`JourneyState.ts`); journey key `the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1` |
| **WebView2 / browser** | `localStorage` in isolated profile (`LocalStorageReachJourneyStore`) |
| **Screensaver native** | `ReachWebApplication` probes/resets via `JourneyReset.CheckpointKey`; **no** separate native JSON for Reach voyage checkpoints (`JourneyStateStore` remains legacy seed/seconds only) |
| **Write gating** | `inspectReachJourneyStore`: `canWrite` false when stored bytes fail parse — `checkpointReach()` skips write (main.ts) |
| **Reset path** | `Persistence/JourneyReset.cs` + `JourneyResetSelfTest.cs` (WinForms WebView2 fixture) |

Production owner journey uses profile `WebView2Local171`; certification fixtures **must not** target that profile.

## 3. Migration persistence and restart results

| Test | Classification | Evidence |
|------|----------------|----------|
| Synthetic memory-store migration save/reload | **PASS** | `test-reach-v18-persistence-recovery.mjs` → `REACH-V18-INTEGRATION-STAGE-02B-persistence-recovery.json` |
| Reject corrupt input preserves bytes | **PASS** | same |
| Simulated write failure preserves read | **PASS** | same |
| Downgrade: transitional checkpoint on 250-stop route object | **PASS** (fail-closed null) | same |
| Isolated Edge CDP + localStorage (expanded `local:v17-1` bundle) | **NOT RUN** | `REACH-V18-INTEGRATION-STAGE-02B-native-persistence.json` — headless session raised uncaught runtime error before checkpoint poll completed |

**Distinguishing evidence:** Synthetic tests are **simulated storage** only. **Process termination** of the host was **not** exercised (would require authorized WebView2 WinForms fixture against `artifacts/v18-integration/web`, not run this stage).

## 4. Crash-recovery and compatibility

| Scenario | Finding |
|----------|---------|
| Before migration (invalid JSON) | Parser null; `canWrite` false; bytes preserved |
| After successful parse, before write | In-memory migrated state; storage unchanged until `saveReachJourney` |
| During persistence | `saveReachJourney` try/catch; host `checkpointReach` swallow errors — prior `localStorage` entry remains |
| After persistence | Remapped `routeIndex` / optional `transitionFromRouteLength` in stored JSON |
| First restart on expanded bundle | Supported in synthetic and director suites; native CDP **NOT RUN** |
| Downgrade to pre-02A parser/build | Checkpoints with `transitionFromRouteLength` **fail closed** on parse; **not** stripped automatically. Rollback is **lossy** for in-flight transitional legs (must restore pre-migration bytes from backup; not implemented as automatic dual-slot) |
| Downgrade at-rest after migration | Remapped `routeIndex` on expanded route still valid if stop count matches; 250-stop build rejects expansion fields on active legs |

No new persistence framework added. Dual-copy pre-migration archive would be an owner policy decision if required beyond fail-closed reject.

## 5. Transitional metadata lifecycle

| Check | Result |
|-------|--------|
| Creation on cross-insertion departure | **PASS** (solar insertions) |
| Parse/remap at rest after insertions | **PASS** all six placement `after` stops |
| `transitional_lifecycle_halley_arrival` | **PASS** — metadata cleared after arrival |
| Batch 1 stellar insertions — departure leg capture via `startAstronomicalApproach` | **BLOCKED** (fixture only supports adjacent solar development legs) |
| Insertion-boundary coverage (solar batch 2+3) | **PASS** didymos, hyperion, chariklo, atlas3i |

Record: `REACH-V18-INTEGRATION-STAGE-02B-transitional-lifecycle.json`

## 6. Itinerary successor preparation (read-only audit)

| Topic | Finding |
|-------|---------|
| Fixture | Isolated **257-stop** successor = `ReachAudit02Order` + `V18_PLACEMENTS` (6 placement records, 7 new IDs) |
| Identities | Stable IDs; subsequence expansion at `local:v17-1` **v10** |
| Recipe bindings | Batch candidates at `@1`; production registry unchanged in ordinary build |
| Versioning recommendation | **Keep `itinerary.version` / `cycleItineraryVersion` at 10** for insertion-only expansion; **do not** weaken version-mismatch gate. Reserve a **future version bump** for non-subsequence reorder, removals, or owner-approved catalogue merge (requires owner authorization) |
| Production activation | Expanded successor remains **isolated** (`artifacts/v18-integration/web`, batch03-style defines); **not** wired to installed `WebView2Local171` bundle |

## 7. Stage 04A-R reconciliation

**Root cause:** `comet-67p@3` is approved only on `local:v17-1` (`localEndpoints` in `ReachExpeditionTiming.ts`). Fixture used `development:v17-timing` route id, so dwell-after-demo resolved to **sequence-only** (0 s) → `finishDemonstration` → **departure**, not dwell.

**Fix:** `DeveloperTools/test-reach-stage04a-r.mjs` selects route id `local:v17-1` (contract preserved; not a tolerance change).

**Result:** **PASS** — `artifacts/v17-remediation04-stage04a-r/stage04a-r-report.json`

## 8. Catalogue decision table (read-only)

| Topic | Options | Stop-count effect | Owner decision |
|-------|---------|-------------------|----------------|
| Sloan Great Wall | Defer vs ARC redistribution inquiry | Upgrade vs legacy Sloan presentation | **Pending** (OBL-002) |
| Coma Cluster | DESI-only vs defer vs mixed (blocked) | +0 vs +1 vs blocked | **Pending** (OBL-003) |
| Boötes Void | DESI-only pack prepared; wiring not done | Packaging only | Evidence in PREP-01 archive |
| Closed Batches 1–3 | Isolated successor only | 250 → **257** | Integration separate from membership |
| Coma as new destination | Not merged | 257 → **258** | **Pending** |
| Finale / timing | Unchanged this stage | — | OBL-012 |

## 9. Validation summary

| Suite | Classification |
|-------|----------------|
| PREP migration | PASS + 2 EXPECTED FAIL-CLOSED |
| Stage 02A | PASS |
| Persistence recovery (synthetic) | PASS |
| Transitional lifecycle | PASS (2 BLOCKED stellar departure captures) |
| Native Edge CDP persistence | **NOT RUN** |
| Stage 04A-R | **PASS** (after fixture route id) |
| test-reach-journey | PASS |
| Batch 3 validate | PASS 20/20 |
| Universe typecheck | PASS |

Intentional fail-closed gates unchanged: `itinerary_version_mismatch`, `unknown_recipe_revision`.

## 10. Changed-file inventory

| Path | Repo |
|------|------|
| `DeveloperTools/test-reach-stage04a-r.mjs` | Screensaver |
| `DeveloperTools/test-reach-v18-persistence-recovery.mjs` | Screensaver |
| `DeveloperTools/test-reach-v18-transitional-lifecycle.mjs` | Screensaver |
| `DeveloperTools/test-reach-v18-migration-native.mjs` | Screensaver |
| `DeveloperTools/v18-integration/build-local171-expanded.mjs` | Screensaver |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02B-*` | Screensaver |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | Screensaver |
| `development/v18-consolidation-audit01/obligation-register-01R.json` | Screensaver |

Generated: `artifacts/v18-integration/web/` (gitignored). Unrelated working tree preserved.

## 11. Obligation updates

- **OBL-005:** Migration logic validated through persistence-recovery + transitional lifecycle; native WebView2 profile certification **remaining**.
- **OBL-001:** Production integration still blocked.

## 12. Remaining blockers

1. Native WebView2 certification on isolated expanded bundle (CDP harness error; recommend extending `JourneyResetSelfTest` pattern with `artifacts/v18-integration/web`).
2. Owner Sloan / Coma scope (OBL-002, OBL-003).
3. Production successor wiring and version policy at merge time.

## 13. Recommended Stage 02C scope

1. WinForms WebView2 fixture for migration save/restart/crash on isolated profile (owner-authorized, non-production path).
2. Optional dual-slot or explicit pre-migration backup policy if owner requires lossless rollback beyond fail-closed reject.
3. Production itinerary merge mechanics (still not live journey) after Sloan/Coma decisions.
4. Batch 1 insertion transitional legs via full-voyage capture fixtures (not `startAstronomicalApproach`).

**Stop:** No installation. No live journey migration. No production catalogue activation. No Git push. No Stage 02C without authorization.