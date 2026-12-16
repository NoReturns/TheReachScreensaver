# REACH-V18-INTEGRATION-STAGE-02C

Native persistence, migration recovery and integration readiness  
**Date:** 16 December 2026  
**Authorization:** Stage 02C only. No installation, live journey migration, or production catalogue activation.

## 1. Baseline repository identities

| Repository | Authorized checkpoints | HEAD at closeout (pre-commit) |
|------------|----------------------|------------------------------|
| Universe | `40f45d6` | `40f45d6` + Stage 02C working tree |
| Screensaver | `046b06f`, `7640753`, `910864e` | `910864e` + Stage 02C working tree |

Stage 02B baselines reproduced before changes (PREP 13 PASS + 2 EXPECTED FAIL-CLOSED; Stage 02A 15/15; journey regression; Batch 3 20/20; Universe typecheck PASS).

## 2. Native fixture architecture

| Component | Role |
|-----------|------|
| `Persistence/JourneyMigrationSelfTest.cs` | WinForms WebView2 fixture (`--reach-v18-migration-self-test`); isolated temp profile; virtual-host map to `artifacts/v18-integration/web/dist` |
| `Persistence/JourneyResetSelfTest.cs` | Pattern source for environment, navigation, checkpoint probes |
| `DeveloperTools/v18-integration/write-migration-fixtures.mjs` | Synthetic 250-stop checkpoints (never owner data) |
| `development/v18-integration/fixtures/*.json` | Halley dwell, Iapetus→Halley departure, stellar insertion departures |
| Production key | `the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1` (via `JourneyReset.TimingCheckpointKey("local171")`) |

**Isolation:** All native runs use `ReachV18MigrationFixture-*` under `%TEMP%`. Owner `WebView2Local171` was not opened or modified.

## 3. Pre-migration recovery protection

**Implementation:** `Universe/src/reach/JourneyState.ts` — `saveReachJourneyCheckpoint`, `capturePreExpansionRecovery`, `readPreExpansionRecovery`, `restorePreExpansionRecoveryCheckpoint`, `preserveRejectedReachCheckpoint`.

| Guarantee | Mechanism |
|-----------|-----------|
| Exact original bytes | Recovery record stores `checkpointBytes` verbatim before first migration-related write |
| Verify before replace | `capturePreExpansionRecovery` read-back equality on metadata + bytes |
| Backup failure blocks migration write | `saveReachJourneyCheckpoint` returns false without overwriting active key |
| Metadata | `itinerary` id/version, `metric`, `journeyKey`, `capturedAtMs` |
| No overwrite of valid original backup | `shouldCapturePreExpansionRecovery` skips when recovery record already exists |
| Bounded growth | Single `:pre-expansion-recovery:v1` slot per journey key |
| Corrupt sources | Optional `:rejected-checkpoint:v1` sample (diagnostic; not a rollback source) |
| Explicit recovery only | No automatic restore on parse failure; `restorePreExpansionRecoveryCheckpoint` is explicit |

**Host wiring:** `Universe/src/main.ts` — `checkpointReach()` uses guarded save on metric routes; rejected checkpoint preservation when `canWrite` is false.

### Explicit recovery procedure (owner / support)

1. Identify isolated or production journey key (`the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1` for local:v17-1 v10).
2. In WebView2 DevTools for the **same profile** (or programmatic `localStorage`), read `…:pre-expansion-recovery:v1`. Confirm `checkpointBytes` parses on an **older 250-stop build** if that is the rollback target.
3. To roll back: copy `checkpointBytes` from the recovery record onto the active journey key (or call `restorePreExpansionRecoveryCheckpoint` in a diagnostic build). **This is not lossless:** progress after the backup is abandoned.
4. Restart on the target build. Do not assume migrated `routeIndex` or `transitionFromRouteLength` fields are readable on older hosts.

## 4. Actual WebView2 certification evidence

**Executable:** `TheReachScreensaver.exe` (Release, `ReachLocal171=true`)  
**WebView2 runtime:** `159.0.4402.55`  
**Bundle:** `artifacts/v18-integration/web/dist` (257-stop successor build)  
**Evidence:** [REACH-V18-INTEGRATION-STAGE-02C-native-persistence.json](REACH-V18-INTEGRATION-STAGE-02C-native-persistence.json)

| Case | Classification | Notes |
|------|----------------|-------|
| Fixture halley baseline | **PASS** | SHA-256 `011B9370…` |
| Native load migrate halley | **FAIL** | Stored `routeIndex` remained 29; expected remapped 30 after 60s polling + visibility/pagehide triggers |
| Pre-migration recovery copy | **FAIL** | Depends on successful migrated persist |
| Native restart persists halley | **PASS** | In-memory/session restore at index 29 |
| Reject invalid checkpoint | **PASS** | Corrupt bytes preserved |
| Process termination after migration | **PASS** | Child process killed; isolated profile retained |

**Distinction:** WinForms WebView2 exercised (not Edge CDP). Migration **parse/restore in session** works; **persisted remapped bytes + recovery copy** not certified in this fixture — likely interaction between panorama-primary gating and checkpoint write timing (remaining technical work).

## 5. Process termination and recovery

| Scenario | Evidence type | Result |
|----------|---------------|--------|
| Kill during first-load migration worker | Native host | **PASS** — profile retained ([native evidence](REACH-V18-INTEGRATION-STAGE-02C-native-persistence.json)) |
| Injected backup write failure | Synthetic (`persistence-recovery.mjs`) | **PASS** |
| Injected storage write throw | Synthetic (Stage 02B) | **PASS** |

Not claimed: OS crash, power loss, or filesystem corruption certification.

## 6. Downgrade compatibility

| Case | Parser-only | Older-host binary |
|------|-------------|-------------------|
| Original unmigrated on expanded route | **PASS** | NOT RUN |
| Migrated at-rest | **PASS** | NOT RUN |
| Migrated transitional cruise | **PASS** (on expanded) / **FAIL closed** on 250-stop route object | NOT RUN |
| Explicit recovery restore | **PASS** | NOT RUN |

Record: [REACH-V18-INTEGRATION-STAGE-02C-downgrade.json](REACH-V18-INTEGRATION-STAGE-02C-downgrade.json)

Intentional gates unchanged: `itinerary_version_mismatch`, `unknown_recipe_revision` (PREP EXPECTED FAIL-CLOSED).

## 7. Transitional lifecycle (Batch 1 stellar)

Both previously **BLOCKED** stellar insertion departures now **PASS** via full-voyage `ReachVoyageDirector` capture (`seekDeparture`) with `hasTarget(departureRun)`.

| Suite | Result |
|-------|--------|
| Transitional lifecycle (13 cases) | **PASS** (0 BLOCKED) |

Record: [REACH-V18-INTEGRATION-STAGE-02C-transitional-lifecycle.json](REACH-V18-INTEGRATION-STAGE-02C-transitional-lifecycle.json)

## 8. Itinerary successor readiness

| Topic | Finding |
|-------|---------|
| Stop count | 257 with itinerary **version 10** (insertion-only subsequence) |
| Integration gate | `Universe/src/reach/ReachV18IntegrationGate.ts` — batches 1–3 required for successor flag; production remains locked at 250 unless all batch flags enabled in build |
| Validation | [REACH-V18-INTEGRATION-STAGE-02C-successor-readiness.json](REACH-V18-INTEGRATION-STAGE-02C-successor-readiness.json) |

Production catalogue activation **not** authorized.

## 9. Licensing and packaging exclusion inventory

| Asset / topic | Classification | Release posture |
|---------------|----------------|-----------------|
| Sloan legacy presentation | Distributable | Fallback if ARC/DR8 unresolved |
| Sloan DR8-derived population packs | Restricted development-only | OBL-002; exclude from installer |
| Coma DESI-only candidate | Attribution-dependent | OBL-003; owner approval pending |
| Coma blended literature tables | Private / excluded | Not in distributable paths |
| Boötes DESI implementation | Attribution-dependent | Packaging reconciliation pending |
| V18 batch meshes (isolated build) | Distributable when owner approves roster | Only via gated successor build |
| `check-restricted-packaging.mjs` on `packaging/` + release scripts | **PASS** | No forbidden DR8/blend strings in ordinary package paths |

Correspondence not sent (per authorization).

## 10. Regression summary

| Suite | Classification | Evidence |
|-------|----------------|----------|
| PREP migration | PASS + 2 EXPECTED FAIL-CLOSED | PREP-01 JSON |
| Stage 02A | PASS 15/15 | stage-tests JSON |
| Synthetic persistence recovery | PASS 7/7 | [02C-persistence-recovery.json](REACH-V18-INTEGRATION-STAGE-02C-persistence-recovery.json) |
| Native WinForms persistence | **PARTIAL** | [02C-native-persistence.json](REACH-V18-INTEGRATION-STAGE-02C-native-persistence.json) |
| Process termination (native) | PASS | native JSON |
| Downgrade (parser) | PASS | downgrade JSON |
| Transitional lifecycle | PASS 13/13 | transitional JSON |
| Journey regression | PASS | `test-reach-journey.mjs` |
| Stage 04A-R | PASS | stage04a-r-report.json |
| Batch 3 | PASS 20/20 | validate.mjs |
| Universe typecheck | PASS | `npm run typecheck` |
| Restricted packaging scan | PASS | check-restricted-packaging.mjs |

## 11. Changed-file inventory

| Path | Repo |
|------|------|
| `src/reach/JourneyState.ts` | Universe |
| `src/main.ts` | Universe |
| `src/reach/ReachV18IntegrationGate.ts` | Universe |
| `Persistence/JourneyMigrationSelfTest.cs` | Screensaver |
| `Program.cs` | Screensaver |
| `DeveloperTools/test-reach-v18-persistence-recovery.mjs` | Screensaver |
| `DeveloperTools/test-reach-v18-transitional-lifecycle.mjs` | Screensaver |
| `DeveloperTools/test-reach-v18-downgrade.mjs` | Screensaver |
| `DeveloperTools/v18-integration/write-migration-fixtures.mjs` | Screensaver |
| `DeveloperTools/v18-integration/verify-successor-readiness.mjs` | Screensaver |
| `DeveloperTools/v18-integration/check-restricted-packaging.mjs` | Screensaver |
| `development/v18-integration/fixtures/*.json` | Screensaver (fixtures) |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02C-*` | Screensaver |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | Screensaver |
| `development/v18-consolidation-audit01/obligation-register-01R.json` | Screensaver |
| `artifacts/v18-integration/web/` | Screensaver (gitignored rebuild) |

## 12. Obligation updates

- **OBL-005:** Pre-migration recovery implemented; stellar transitional BLOCKED cases cleared; WinForms certification **partial** (persisted migration + recovery copy still failing in fixture).
- **OBL-001:** Still blocked (no production activation).

## 13. Remaining technical blockers

1. Native fixture: persisted remapped checkpoint and recovery slot after first save (investigate `reachStore` / panorama primary / checkpoint timing in WinForms host).
2. Older-host binary downgrade tests (optional prior-build binary against isolated profile).
3. Sloan / Coma owner scope (OBL-002, OBL-003).

## 14. Outstanding owner decisions

Unchanged: Sloan ARC vs defer; Coma DESI-only vs defer; production timing; finale roster with/without Coma.

## 15. Recommended Stage 02D scope

1. Close native persisted-migration gap (fixture parity with browser `localStorage` remapped writes).
2. Broader native crash matrix (post-backup, mid-write) once persistence certifies.
3. Owner Sloan/Coma decisions before production successor wiring.
4. Optional: older-host downgrade binary rehearsal with archived local171 build.

**Stop:** No installation. No live journey migration. No production catalogue activation. No Git push.