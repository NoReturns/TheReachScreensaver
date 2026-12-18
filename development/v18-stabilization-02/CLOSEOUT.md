# REACH-V18-STABILIZATION-02 — Pre-integration foundations closeout

**Date:** 2026-12-18  
**Authorization:** Foundations only — **no production entry promotion**, no install, no journey mutation, no pushes.

## 1. Baseline reconciliation

| Item | Result |
|---|---|
| Screensaver HEAD | `d8f3a74` (ahead 13 of remote) |
| Universe HEAD | `a892e27` (ahead 2 of remote) |
| Installed production | V17.1 Local RC3, **250** stops (`RELEASE-METADATA.txt`) |
| Integration candidate | `artifacts/v18-integration/web` + `planner-host`, build id `reach-v18-integration-stage-03d` |
| Modified fixtures (pre-hygiene) | Four `*-250.json` files had **seed-only** drift vs committed; **reverted** to committed authoritative copies per 03C recovery report |
| `deliverable-last.json` (untracked) | **Superseded** by fresh [deliverable-validation.json](deliverable-validation.json) — **PASS** |
| Documentation drift | [DeveloperTools/README.md](../../DeveloperTools/README.md) updated **258 → 259** stops |
| Rollback hosts | Preserved trees under `artifacts/v18-integration/planner-host-stage03d-r1-accepted-261217`, `planner-host-cmb-r2-accepted-261218`, etc. (unchanged) |

**Local rebuild:** Integration web + planner host rebuilt to sync provenance after tooling edits (`packageDigest` `85d0e287…` / planner `69e16955…`). Working `planner-host` may differ from CMB R2 **accepted** preserved copy until owner re-runs Batch 11 integrate — not modified in this stage.

## 2. Production recipe mapping

- Policy: [PRODUCTION-RECIPE-POLICY.md](PRODUCTION-RECIPE-POLICY.md) (**OBL-004** adoption).
- Machine-readable: [production-recipe-mapping.json](production-recipe-mapping.json) (259 rows).
- Generator: `node DeveloperTools/v18-integration/build-production-recipe-mapping.mjs`.

## 3. Route and migration validation

Evidence: [route-migration-validation.json](route-migration-validation.json), [migration-prep-results.json](migration-prep-results.json).

| Check | Result |
|---|---|
| 259 stops, unique ids/tokens | PASS |
| Saturn between `saturn` / `mimas` | PASS |
| Kepler-16 neighbours | PASS (`star:c10818` → `l-v18-kepler16` → `l-v16-red-rectangle`) |
| All 250 baseline ids present + 9 extras | PASS |
| Strict subsequence of baseline order | **Documented gap:** prefix 9 only; **mars/sun leg swap** and batch insertions reorder D-H legs |
| Halley / Iapetus fixtures on 250 control | PASS |
| Stellar gateway departure fixtures | **Documented gap:** fail-closed restore on 250-stop control (reproduced with fresh generator) |
| Coma transitional fixture (258) | PASS |
| `test-reach-v18-migration-prep.mjs` | **pass_with_documented_gaps** (2 expect-fail gates unchanged) |
| `test-reach-v18-saturn-insertion-boundary.mjs` | PASS |
| `test-reach-v18-coma-insertion-boundary.mjs --coma` | PASS |

## 4. Asset inventory and validation

Evidence: [asset-pack-validation.json](asset-pack-validation.json).

| Check | Result |
|---|---|
| DESI Boötes/Coma runtime packs in candidate + planner dist | PASS (hashes match 03B reference) |
| V18 batch03 kernel source present | PASS |
| Sloan DR8 / Sloan packs in dist | PASS (absent) |
| WMAP CMB in **candidate** dist | PASS (absent) |
| WMAP in **planner** `cmb-journey/` | Expected (**DEV-only** planner patch; not for route distributable) |
| Finale assets in candidate dist | PASS (absent) |

Validator: `node DeveloperTools/v18-integration/validate-integration-asset-packs.mjs`

## 5. Timing compatibility

See [TIMING-COMPATIBILITY.md](TIMING-COMPATIBILITY.md). No timing behaviour changed.

## 6. Automated tests (this stage)

| Script | Result |
|---|---|
| `test-reach-v18-stabilization-foundations.mjs` | PASS (with documented gaps recorded in JSON) |
| `validate-integration-asset-packs.mjs` | PASS |
| `build-production-recipe-mapping.mjs` | PASS |
| `test-integration-planner-deliverable.mjs` | **PASS** (all cases) |
| `test-integration-planner.mjs` | **PASS** |
| `test-reach-v18-migration-native.mjs` | **Not run** (native host; requires separate authorization) |
| WinForms `JourneyMigrationSelfTest` | **Not run** (requires native build invocation) |
| V17.1 full regression / packaging install | **Not run** (out of scope) |

## 7. Remaining owner decisions

1. **DESI-only Coma** vs blended 05B-3B acceptance for release wording and cards.
2. **Route leg reorder** (mars/sun swap): accept for V18 promotion or authorize route repair before production.
3. **Stellar departure checkpoint restore** gap: accept fail-closed or authorize parser/fixture follow-up.
4. **OBL-012:** production adoption of `timing-v17.1.json` and cruise/observation overrides.
5. **Finale work package** authorization (separate from route); WMAP permission before any distributable CMB assets.
6. **Sloan upgrade** remains deferred until OBL-002 clearance (policy retains legacy `l-v14-sloan@2`).

## 8. Readiness recommendation

**Ready for owner/Aster review to authorize the next stage: production route promotion** (flip production entry / `accepted` channel extensions per policy), **conditional on:**

- Explicit acceptance of route reorder behaviour and Kepler-16 neighbour legs at integration time.
- Coma DESI-only confirmation.
- Understanding that stellar **departure** fixtures do not restore on 250-stop control today (dwell/departure among small bodies do).

**Not ready** to ship public RC: OBL-002, WMAP finale licensing, production packaging, and native ordinary-workload certification remain open from STABILIZATION-01.

## 9. Local commit identities

**No new commits** created in this stage (per owner git policy). Working-tree changes are listed below; stage when authorized.