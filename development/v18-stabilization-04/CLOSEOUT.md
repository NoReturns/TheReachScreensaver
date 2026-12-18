# REACH-V18-STABILIZATION-04 — Native production candidate validation

**Status:** STABILIZATION-04 closeout — staged candidate, owner acceptance of corrected production planner startup, local commits ready (no installation, no remote push)  
**Date:** 2026-12-18

## 1. Staged candidate identity and locations

| Item | Value |
|------|--------|
| Build id | `reach-v18-production-candidate-stabilization-04` |
| Web bundle | `artifacts/v18-production-candidate/web/dist` |
| Web manifest | `artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json` |
| Native staged host | `artifacts/v18-production-candidate/native-host` |
| Native manifest | `artifacts/v18-production-candidate/native-host/PRODUCTION-NATIVE-MANIFEST.json` |
| Payload integrity | `artifacts/v18-production-candidate/native-host/PAYLOAD-SHA256.json` (101 files, `--check` verified) |
| Production planner host | `artifacts/v18-production-candidate/planner-host` |
| Planner manifest | `artifacts/v18-production-candidate/planner-host/PRODUCTION-PLANNER-MANIFEST.json` |
| Screensaver HEAD | `9b01e4b723ee7669e138ca5213d288b0a85deb58` |
| Universe HEAD | `19541c2b8cc4cadbd4e1b3a63a20c8fa3888b2d6` |
| Stops | 259 |

Builders: `DeveloperTools/v18-integration/build-production-candidate.mjs`, `stage-production-native.mjs`, `build-production-planner.mjs`

**STABILIZATION-04 correction:** REACH_PACKAGE web builds now copy the V18 expanded kernel into `dist/reach-kernel/` post-build (required for native runtime; absent in STABILIZATION-03 web-only tree).

## 2. STABILIZATION-03 technical acceptance (recorded)

| Obligation | Verdict | Evidence |
|------------|---------|----------|
| Production route promotion | **pass** | [v18-stabilization-03/route-recipe-promotion-inventory.json](../v18-stabilization-03/route-recipe-promotion-inventory.json), rebuilt bundle at stabilization-04 digest |
| Production recipe-channel promotion | **pass** | Same inventory; planner `--production-successor` inventory |
| Exact-route synthetic migration | **pass** | [v18-stabilization-03/production-route-migration.json](../v18-stabilization-03/production-route-migration.json), re-run OK in STABILIZATION-04 |
| Approved V18 runtime feature integration | **pass** | Survey packs, small bodies, Saturn traversal, successor compile flags in production manifest |
| Licensing exclusions | **pass** | [planner-validation.json](planner-validation.json) (`licensing_payload_scan`), no `cmb-journey/`, no DR8 markers |

**Native certification:** partial at STABILIZATION-04 — windowed WebView2 startup, loader completion, fresh Earth checkpoint, persistence across restart on staged native host. Full panorama fullscreen certification remains outstanding.

## 3. Source and payload checksums

| Artifact | SHA-256 |
|----------|---------|
| Web package digest | `9646708437db91462ac7a7d389bd2cc22ea68b89c5387f526f9329f802fdec8e` |
| Native host package digest | `3ca3a82af3255745ef187519179f1647a9474bd3fd005473f8096308b2965beb` |
| Planner host package digest | `0175a14228202d210ac6142e57f13af47b048bb8521d88e31dd5ac1ede284923` |
| Installed host EXE (copied, not modified) | `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF` |
| V18 kernel `positions.bin` (packaged) | `6ee0ad65fcf49edd5f45f0751d62983bf7c45f9f18e3c03b324c78945fe7b108` |

Verify staged payload: `python DeveloperTools/release/package-manifest.py artifacts/v18-production-candidate/native-host --check`

## 4. Owner launch commands (isolated; do not install)

**Production successor Destination Planner (259 stops, isolated profiles):**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -V18ProductionSuccessor
```

Validate only:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -V18ProductionSuccessor -ValidateOnly
```

**Staged native production entry (windowed WebView2, disposable profile):**

```powershell
cd C:\Storage\Screensaver\artifacts\v18-production-candidate\native-host
$env:WEBVIEW2_USER_DATA_FOLDER = "C:\Storage\Screensaver\development\v18-stabilization-04\owner-native-profile"
.\TheReachScreensaver.exe --reach-web
```

Rebuild or refresh staged trees:

```powershell
node C:\Storage\Screensaver\DeveloperTools\v18-integration\build-production-candidate.mjs web
node C:\Storage\Screensaver\DeveloperTools\build-production-planner.mjs
node C:\Storage\Screensaver\DeveloperTools\v18-integration\stage-production-native.mjs
```

**Preserved (unchanged):** V17.1 installation, `artifacts/v18-integration/planner-host` (+ CMB R2 accepted host), integration candidate web bundle, rollback packages.

## 5. Native runtime validation (STABILIZATION-04)

| Check | Verdict | Evidence |
|-------|---------|----------|
| Windowed startup (`--reach-web`) | **pass** | [native-production-receipt.json](native-production-receipt.json) |
| Loader completion (production contract) | **pass** | `loader` class `done`, no `reach-load-error` |
| Fresh Earth checkpoint | **pass** | `the-reach:journey:v17` |
| Persistence across profile restart | **pass** | elapsed 0.42s → 28.87s on same leg |
| 259-stop route inventory | **pass** (planner + list-destination-jumps) | [planner-validation.json](planner-validation.json) |
| Bounded harness policy | **observed** | Single corrective launch after readiness contract fix; no repeat failure loop |

Harness: `node DeveloperTools/test-reach-v18-production-native.mjs`

## 6. Production planner validation

**Owner acceptance (corrected startup):** [owner-planner-acceptance.json](owner-planner-acceptance.json) — production successor planner no longer fails with “Local V17.1 recipe inventory mismatch”; Universe `productionSuccessorPlannerTiming()` channels accepted recipes for the 259-stop roster.

**Provenance reconcile:** [provenance-reconciliation.json](provenance-reconciliation.json) — shared `webPackageDigest` across web, planner-host, and native-host manifests after rebuild order above.

**Regression rollup:** [regression-results.json](regression-results.json). Suite detail: [planner-validation.json](planner-validation.json), [planner-production-successor.json](planner-production-successor.json).

- 259 destinations, unique jump tokens, Saturn ring neighbours (`saturn` → `saturn-rings` → `mimas`)
- Production revision selections via successor planner channel
- FROM/TO and timing overrides unchanged from V17.1 planner UX
- Isolated from installed journey (planner route id / profile isolation)

## 7. Licensing, attribution, exclusions

| Check | Result |
|-------|--------|
| DR8 / uncleared Sloan markers in dist | **absent** (payload scan PASS) |
| `cmb-journey/` in production packages | **absent** |
| WMAP distributable packs | **not staged** |
| DESI Coma provenance | `dist/reach-survey/coma-cluster/manifest.json` + `native-host/reach-survey-acknowledgements.json` |
| Bundled attribution | `native-host/ATTRIBUTION.md`, `LICENSE`, `licenses/` copied from installed V17.1 (unchanged text) |

## 8. Outstanding native certification (not blocking staged handoff)

- Owner-authorized **fullscreen / panorama** session on staged `native-host` (policy: explicit session authorization)
- Headless Edge migration harness on production bundle (STABILIZATION-03 receipt still `incomplete`)
- Visual acceptance via production planner at production timing defaults
- Installer packaging and promotion (out of scope)
- Batch 11 CMB / cosmic finale integration (separate work package; integration planner CMB build preserved)
- Sloan `l-v14-sloan` legacy retention until licensing clearance (OBL-002)

## 9. Changed files (local, uncommitted)

Screensaver (modified): `DeveloperTools/Launch-DestinationJump.ps1`, `integration-planner-provenance.mjs`, `list-destination-jumps.mjs`, `v18-integration/build-production-candidate.mjs`

Screensaver (added): `production-candidate-provenance.mjs`, `build-production-planner.mjs`, `ensure-production-planner.mjs`, `test-production-planner.mjs`, `test-reach-v18-production-native.mjs`, `v18-integration/stage-production-native.mjs`, `development/v18-stabilization-04/*`

Universe (modified): `src/reach/ReachExpeditionTiming.ts` — production successor planner timing branch.

**Local commit identity:** Screensaver tooling + evidence committed on `dev/2026-11-15-host-checkpoint`; Universe timing fix on `dev/2026-11-15-rendering-checkpoint`. Pre-commit build HEADs recorded in manifests; post-commit HEADs may advance.

## Restrictions observed

No installation, live journey mutation, remote push, unauthorized fullscreen, artifact deletion, or V17.1 replacement.