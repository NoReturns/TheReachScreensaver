# REACH-V18-INTEGRATION-STAGE-02D

Native migration persistence remediation and certification  
**Date:** 16 December 2026  
**Authorization:** Stage 02D only. No installation, live journey migration, or production catalogue activation.

## 1. Baseline repository identities

| Repository | Authorized checkpoint | HEAD at closeout |
|------------|----------------------|------------------|
| Universe | Stage 02C `31edde7`, AGENTS `0904257` | `0904257` |
| Screensaver | Stage 02C `c18afc9`, AGENTS `bdb843d` | `bdb843d` + Stage 02D working tree |

Stage 02C native evidence reproduced before remediation ([REACH-V18-INTEGRATION-STAGE-02C-native-persistence.json](REACH-V18-INTEGRATION-STAGE-02C-native-persistence.json)): `routeIndex` and recovery slot **FAIL** with unchanged seed SHA-256.

## 2. Stage 02C failure reproduction

| Observation | Evidence |
|---------------|----------|
| Seeded 250-stop halley bytes unchanged after 60s polling | `native_load_migrate_halley` SHA-256 matched seed `011B9370…` |
| No `:pre-expansion-recovery:v1` record | `pre_migration_recovery_copy` FAIL |
| In-profile session restore still showed halley at legacy token 29 | Misleading PASS when app never booted |

## 3. Root cause (evidence-supported)

**Primary — fixture configuration (not production persistence logic):**

1. **`panorama=1` without `window.__reachPanorama` injection**  
   Production hosts inject a panorama contract before the bundle loads (`ReachWebApplication.cs`). The migration fixture navigated to `?reach=1&panorama=1` only. `readReachPanorama()` throws when the query flag is present without injection; boot fails, but `WaitForReady` previously treated seeded `localStorage` as readiness. The Reach application never reached `checkpointReach`.

2. **Expanded integration bundle shipped with the wrong kernel tree**  
   `build-local171-expanded.mjs` pointed `REACH_KERNEL_INPUT` at `final-rebuilt-kernel` (250-stop coefficients only) while batch 1–3 compile flags require V18 NAIF tracks. After panorama was fixed, boot failed with **Incomplete Reach kernel** until the bundle was rebuilt with `artifacts/v18-batch03/kernel`.

3. **Test harness observability defects**  
   - Expected remapped index used `baselineIndex + 1` (30) instead of halley's **257-stop index 32** (seven V18 insertions before halley).  
   - Recovery verification used substring search on JSON instead of parsing `checkpointBytes`.  
   - Synthetic `visibilitychange` does not checkpoint unless `document.hidden` is true; added `ForcePersistenceCheckpoint` (hidden getter + events).  
   - `WaitForReady` no longer accepts raw seeded bytes without a running Reach session.

**Production pathway:** No change required to `saveReachJourneyCheckpoint`, migration parse, or recovery slot logic for halley-at-observation migration; failures were fixture and bundle-input issues.

## 4. Implemented correction

| Area | Change |
|------|--------|
| `Persistence/JourneyMigrationSelfTest.cs` | Inject primary panorama contract; stricter readiness; forced checkpoint trigger; expanded-index expectation (32); JSON recovery parse |
| `DeveloperTools/v18-integration/build-local171-expanded.mjs` | `REACH_KERNEL_INPUT` → `artifacts/v18-batch03/kernel` |
| `DeveloperTools/test-reach-v18-migration-native.mjs` | Panorama injection for CDP parity |
| Rebuilt bundle | `artifacts/v18-integration/web/dist` (257-stop successor, V18 kernel) |

## 5. Native before-and-after persistence

**Evidence:** [REACH-V18-INTEGRATION-STAGE-02D-native-persistence.json](REACH-V18-INTEGRATION-STAGE-02D-native-persistence.json)

| Field | Value |
|-------|--------|
| Executable | `TheReachScreensaver.exe` Release `ReachLocal171=true` |
| WebView2 | `159.0.4402.55` |
| Bundle | `artifacts/v18-integration/web/dist` |
| Checkpoint key | `the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1` |

| Case | Stage 02C | Stage 02D |
|------|-----------|-----------|
| `native_load_migrate_halley` | FAIL (index 29, seed hash) | **PASS** (index **32**, migrated SHA-256 `E6DF63B5…`) |
| `pre_migration_recovery_copy` | FAIL | **PASS** (recovery SHA-256 `011B9370…` = seed) |
| `native_restart_persists_migrated` | PASS (misleading) | **PASS** (index 32) |
| `reject_invalid_checkpoint` | PASS | PASS |
| `process_termination_after_migration` | PASS | PASS |

**Verdict:** `pass` (all cases PASS).

## 6. Recovery verification

- Single slot `:pre-expansion-recovery:v1` created on first guarded write.
- `checkpointBytes` in recovery record **byte-identical** to original 250-stop seed (`011B9370…`).
- Active key after migration differs from seed (`E6DF63B5…`).

Synthetic backup-failure / verify-failure / repeated-save preservation remain covered in [REACH-V18-INTEGRATION-STAGE-02C-persistence-recovery.json](REACH-V18-INTEGRATION-STAGE-02C-persistence-recovery.json) (7/7 PASS); not re-documented here.

## 7. Downgrade compatibility

Parser-only downgrade suite: **PASS** ([REACH-V18-INTEGRATION-STAGE-02C-downgrade.json](REACH-V18-INTEGRATION-STAGE-02C-downgrade.json), re-run Stage 02D).

Older-host binary rehearsal against an archived local171 build: **NOT RUN** (no authentic prior build exercised in this session). Explicit restoration of pre-expansion bytes is **not** lossless recovery of post-migration progress.

## 8. Regression matrix

| Suite | Result | Notes |
|-------|--------|-------|
| PREP migration | **PASS** 13 + 2 EXPECTED FAIL-CLOSED | `REACH-V18-INTEGRATION-PREP-01-migration-results.json` |
| Stage 02A | **PASS** 15/15 | stage-tests JSON |
| Synthetic persistence recovery | **PASS** 7/7 | 02C JSON (unchanged) |
| Transitional lifecycle | **PASS** 13/13, 0 BLOCKED | re-run |
| Native WinForms persistence | **PASS** | 02D native JSON |
| Process termination (native) | **PASS** | 02D native JSON |
| Downgrade (parser) | **PASS** | re-run |
| Journey regression | **PASS** | `Universe/scripts/test-reach-journey.mjs` |
| Stage 04A-R | **PASS** | `artifacts/v17-remediation04-stage04a-r/stage04a-r-report.json` |
| Batch 3 validate | **PASS** 20/20 | `DeveloperTools/v18-batch03/validate.mjs` |
| Successor readiness | **PASS** 257 stops | verify-successor-readiness.mjs |
| Restricted packaging scan | **PASS** | check-restricted-packaging.mjs |
| Universe typecheck | **PASS** | `npm run typecheck` |
| Supplemental Edge CDP migration (`test-reach-v18-migration-native.mjs`) | **ABORTED** — excessive runtime | Not required for acceptance; [supplemental record](REACH-V18-INTEGRATION-STAGE-02D-supplemental-edge-cdp.json) |

Intentional fail-closed gates unchanged: `itinerary_version_mismatch`, `unknown_recipe_revision`.

**Supplemental stop (16 December 2026):** Outstanding Edge CDP harness terminated (node **44120**, Edge root **41504** and owned children only). No orphaned test processes observed. Authoritative evidence unchanged: [REACH-V18-INTEGRATION-STAGE-02D-native-persistence.json](REACH-V18-INTEGRATION-STAGE-02D-native-persistence.json) (`verdict: pass`). Future supplemental tooling should enforce **bounded execution timeouts**; CDP harness optimization is out of scope for Stage 02D.

## 9. Changed-file inventory

| Path | Repo |
|------|------|
| `Persistence/JourneyMigrationSelfTest.cs` | Screensaver |
| `DeveloperTools/v18-integration/build-local171-expanded.mjs` | Screensaver |
| `DeveloperTools/test-reach-v18-migration-native.mjs` | Screensaver |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02D-report.md` | Screensaver |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02D-native-persistence.json` | Screensaver |
| `development/v18-consolidation-audit01/obligation-register-01R.json` | Screensaver |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | Screensaver |
| `artifacts/v18-integration/web/dist/` | Screensaver (gitignored rebuild) |

## 10. Acceptance and obligation updates

**Stage 02D:** Accepted (owner supplemental stop, 16 December 2026).

- **OBL-005:** **Technical implementation closure approved** — WinForms native certification **PASS**; recovery bytes verified; regressions retained. Production merge remains blocked on **OBL-001** and owner Sloan/Coma scope.
- **OBL-001:** Unchanged (no production activation).

## 11. Remaining limitations

1. Older-host binary downgrade on isolated profile: **NOT RUN**.
2. Extended native crash matrix (mid-backup, mid-write termination) beyond Stage 02C smoke: not expanded this stage.
3. Transitional-cruise `transitionFromRouteLength` on halley demonstration dwell: not applicable at this fixture stop; covered by transitional lifecycle suite for departure scenarios.

## 12. Recommended next integration stage

**Stage 02E (proposed):** Broader native termination matrix; optional archived-host downgrade if owner supplies binary; owner Sloan/Coma decisions before production successor wiring. No production activation without separate authorization.

**Stop:** No installation. No live journey migration. No Git push.