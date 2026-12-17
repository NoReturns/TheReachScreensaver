# REACH-V18 Integration Stage 03C — Corrective Implementation

**Build:** `reach-v18-integration-stage-03c`  
**Baselines:** Universe `296c56b`, Screensaver `79e34b6` (ancestors)  
**Corrective commits (local):** Universe `ab5ae31`, Screensaver `9a15660`  
**Status:** Superseded by the recovery: after two failed native reviews, [REACH-V18-INTEGRATION-STAGE-03C-recovery-report.md](REACH-V18-INTEGRATION-STAGE-03C-recovery-report.md) corrected REC-01…05. Stage 03C **accepted** on 16 December 2026 by native owner visual review (not automated native certification).

## Root causes (confirmed)

| ID | Defect | Root cause |
|----|--------|------------|
| COR-01 | Planner timing `replace()` rejected config | Integration planner embed passed the full `list-destination-jumps` document (including `mode`) instead of the `timing` sub-object. |
| COR-02 | Sol / stellar recipe identity at runtime | Observation-only stars (`sun`, S2 roster) have `0` authored demonstration seconds, so they never received revision-1 registry rows. Stage 03C’s “clone rev 1 → rev 2” registration was a no-op; `integration-candidate-planner` `selectRecipe()` returned `undefined` for Sol, breaking `activeRecipeKey` and stellar binding (revision fell back to 1, which fails S2 binding). |
| COR-04 | S2 photosphere primary-only on panorama | `activeRecipeKey` and `stellarPhotosphere` were not published on panorama frames; followers ignored primary survey/stellar state. |
| COR-05 (partial) | Coma / Boötes survey desync | Same panorama gap: followers did not use primary `activeRecipeKey` for survey encounter choreography. Centre-monitor freeze **not reproduced** in automated runs. |
| COR-03 | Mixed DPI partial screen (3I/ATLAS) | Investigation over-attributed canvas vs logical size at DPR 1.5 without WebGL evidence. Added `drawingBuffer` / VIEWPORT / SCISSOR diagnostics; **no Engine resize change** (headless contract PASS). |

## Investigation reconciliations

- **Boötes jump token:** `174` (`l-v14-bootes`). Token `251` is TRAPPIST-1.
- **Deliverable discrepancy:** `development/v18-integration/last-deliverable-report.json` FAIL reflected **stale planner timing embed** and `reach-load-error`. Current packaged host PASS after COR-01 rebuild (prior report retained below).
- **DPI:** 3840×2160 backing vs 2560×1440 logical at DPR 1.5 is valid; acceptance uses effective WebGL viewport/scissor vs drawing buffer.

## Fixes applied

- **Screensaver:** `build-integration-planner.mjs` embeds `JSON.stringify(plannerDocument.timing)` only.
- **Universe:** Panorama frame fields + follower sync (`ReachPanorama.ts`, `main.ts`); integration timing throws on bad `replace()`; `__reachPlannerTimingStatus` / `__reachPanoramaStatus`; stellar prep logging (`StellarPhotosphereHost.ts`); integration stellar recipe registration + `integrationPreferredTimingRecipe` (`ReachRecipeRevisions.ts`).
- **Tests:** `DeveloperTools/test-integration-stage03c-corrections.mjs`; deliverable timing channel + WebGL viewport contract.

## Artifact provenance (post-rebuild)

| Artifact | Package digest |
|----------|----------------|
| Web bundle `artifacts/v18-integration/web/dist` | `2ec4aeb89c07fc104431c43e0c0146bb0d09fdac18bd3fd7844fe101b1b23db0` |
| Planner host `artifacts/v18-integration/planner-host` | `892c7a9be4497a4d76f8ad39b6a8819f24060e16e8735a491a70bf64f4fe8f6e` |

**Owner launch (unchanged):**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration
```

## Focused validation

| Check | Result |
|-------|--------|
| `test-integration-planner.mjs` | **PASS** |
| `test-integration-stage03c-corrections.mjs` | **PASS** |
| `test-integration-planner-deliverable.mjs` | **PASS** (incl. timing channel + WebGL viewport contract) |
| Universe `npm run typecheck` | **PASS** |
| Native multi-monitor visual (owner) | **NOT RUN** (policy) |
| Centre-monitor Coma/Boötes freeze reproduction | **NOT RUN** — use `__reachPanoramaStatus` on primary vs followers during owner jump 174 / 257 |
| 3I/ATLAS partial-screen native | **NOT RUN** — compare `drawingBuffer` / scissor after encounter on DISPLAY2 |

## Open / unresolved

- **COR-05 centre freeze:** No causal fix without native reproduction; panorama recipe/stellar sync should reduce follower drift. If centre still stalls, capture primary `__reachPanoramaStatus().sequence` and whether `legacyMaintenance` throttles animation (do not change throttle without evidence).
- **COR-03 native mixed-DPI:** Headless contract only; owner geometry (8320×2160, vertical offsets) needs native confirmation for 3I/ATLAS and left monitor.

## Owner visual checklist (focused)

1. Launch `-V18Integration`; confirm no timing console errors; `integration-candidate-planner` active.
2. Jump **6** (Sol), **174** (Boötes), **257** (Coma): all three monitors show matching survey/stellar content at encounter; centre animates.
3. Stellar jumps: Barnard, Sol, Sirius, Epsilon Eridani — S2 photosphere continuous across panorama seams.
4. Jump **256** (3I/ATLAS): full-width render on left (150% DPI) and centre after encounter; no persistent half-screen scissor.
5. TRAPPIST-1 (**251**): Batch 1 behavior unchanged (outside S2 migration).

## Prior deliverable evidence (preserved)

See `last-deliverable-report.json` → `priorFailure` for the pre-COR-01 planner startup FAIL (`reach-load-error`, stale digests).