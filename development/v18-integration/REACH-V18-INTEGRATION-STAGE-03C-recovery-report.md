# REACH-V18 Integration Stage 03C — Independent Integration Recovery

**Build:** `reach-v18-integration-stage-03c`
**Baselines:** Universe `ab5ae31`, Screensaver `9a15660`
**Recovery commits (local, not pushed):** Universe `a12cf8c`, Screensaver `14ee3ec`
**Closeout commits (local, not pushed):** Universe `47005ea` (Stage 03B registration completing `366384e`), Screensaver: the commit that adds this closeout
**Status:** **ACCEPTED, 16 December 2026: native owner visual acceptance PASS.** See [Owner acceptance](#owner-acceptance).

## Owner acceptance

| Item | Result |
|---|---|
| Native owner visual acceptance, owner's three-monitor, mixed-resolution, mixed-DPI configuration | **PASS** |
| Boötes Void, Coma Cluster — Inside the Crowd, 3I/ATLAS, Sol, Sirius A, Barnard's Star, Epsilon Eridani | All seven **accepted** |
| Mixed-resolution and mixed-DPI native playback | Verified by the owner |
| Survey brightness | Accepted as presented; no exposure or artistic changes requested |
| Corrective recovery (REC-01 … REC-05) | Complete |
| Sloan survey clearance restriction | Retained (written clearance still pending) |
| TRAPPIST-1 orbital guides | Deferred as a separate refinement |
| Native endurance, memory and performance certification | **Not performed** |
| Next stage | Stage 03D — Saturn ring integration |

The owner singled out Barnard's Star and Epsilon Eridani for praise.

This is owner visual acceptance of native playback. It is not automated native certification. No automated native run, endurance
run or ordinary-workload memory/performance measurement was performed for Stage 03C.

## Root causes (confirmed)

| Finding | Root cause | Evidence |
|---|---|---|
| REC-03 Coma shows nothing / REC-04 Boötes freezes after ~1 s | `SurveyMemberSprites` applied the Stage 04B layer edits to a stock `GalaxySprites` shader. The Stage 01 batch edits were never ported, and the layer's anchor `col = mix(col, vColor, small);` comes from Stage 01. The layer threw `Survey fragment boundary` on every frame inside the survey `update()`. That runs after panorama publication and HUD updates but before `eng.render()`, so the canvas held its last frame while the timer kept running. | Native logs: Coma `87d736e6` 1588 exceptions, Boötes `971ee57f` 1005 exceptions on all three displays. In the earlier round `fecabd5`, only the primary threw because followers lacked `activeRecipeKey`, hence "centre frozen, sides moving". Reproduced headlessly at about 1028 exceptions per display (`recovery/before-bootes-174`). |
| REC-03, found after the shader fix | 1. Coma's camera sat on the cluster centre for the whole demonstration and dwell. `reachDeveloperPose` has no non-choreography Coma pose (zero offset), and the dwell branch only applied a 0° composition turn, so the 05B-3B path ran only during departure. 2. The survey distance fade divided by the Coma landmark's `radiusPc` (`1_500_000 / PC_KM`, about 5×10⁻⁸ pc, a marker size). Members were visible only while the camera sat exactly on the centre. | Runs `recovery/after-coma-257` (members visible, camera static) and `after-coma-257-motion` (camera moving, survey `visible:false`). These superseded runs were deleted after acceptance at the owner's request. |
| REC-05 3I/ATLAS partial screen | The gas-march shader used the built-in `asinh`. ANGLE/D3D evaluates it as `log(x + sqrt(x*x+1))`, which cancels to `log(0) = -Inf` for large negative ray-entry arguments. Single pixels then sampled NaN positions. A full-frame HDR scan found 6 NaN values on 2 pixels (x=1638, y=1079–1080, DISPLAY1), all from the gas box. UnrealBloomPass blurs and composites its mips back into the scene buffer, spreading the NaN into the block from x≈495. The transparent canvas shows the page background `#090b0f`. | `recovery/diag-atlas-full2` (per-object bisection) and `diag-atlas-asinh` (0 NaN/Inf on all displays, t=0–60 s) |
| REC-01 Sol legacy during approach, S2 at observation | S2 attached only when the odometer was stationary (observe). | `recovery/after-star-6`: S2 attached at NEXT on all displays |
| REC-02 Sirius legacy | The upcoming binding was adopted onto the *departing* system's star view during the cruise countdown. `adopt()` then treated later calls as "same" because it ignored the view. | `recovery/after-star-52`: S2 attached at NEXT on all displays, legacy surface hidden |
| Barnard (found during recovery) | The measured override was applied every frame, regenerating the system and all views each frame. The clear deleted the current system cache on every non-stellar frame. | Code finding. Fixed: apply once per system, clear after leaving. |
| Packaging (found during recovery) | The stale check hashed only six `src/reach` files plus HEAD. Uncommitted edits elsewhere in `src/` (renderers, survey view, `main.ts`) produced no rebuild. | `ensure-integration-planner.mjs` reported "current" after a `ReachSurveyEncounterView.ts` edit |

Earlier hypotheses for REC-05 were tested and rejected:
- Per-pixel swarm floor at 2160 lines.
- Grain colour/alpha ratio overflow.
- Per-fragment NaN guard in the grains.

The scene scan disproved them. Those changes were reverted, so the delivered fix is the two-line `asinhStable` change.

## Why the earlier tests missed these

- `test-integration-planner-deliverable.mjs` launches jump 0→1 and checks startup only. No test rendered a survey encounter, a comet encounter or a stellar approach.
- The Stage 03B `capture-survey` record had empty captures, and nothing checked page exceptions after startup.
- Stage 03B/03C validation was not run on the owner's three-display geometry. The NaN pixels need the 1440-line centre view.
- The accepted isolated Batch 3 was validated at 1920×1080 and 3×1280×720 (`development/v18-batch03/VALIDATION.md`).

## Comparison with the accepted isolated implementations

- **Survey sprites:** Now Stage 01 batch → Stage 04B layer → stage style, as in `development/v18-stage01/fixture.js` and `development/v18-stage04b/scenic.js`. The core term now matches 04B (`uDot*uDot/(pxDraw*pxDraw)`), and sprites are seeded from the pack fingerprint.
- **Remaining survey divergence (needs owner judgement):**
  - 04B used its own exposure pass (`1-exp(-expo*max)`, ratio-preserving, background `.007/.010/.020`). The integration renders through the production composer (ACES, bloom), so members look dimmer than in `development/v18-stage05b-2b/media/panorama-*.png`. Porting that pass would change the production composer and was left out of scope.
  - Coma uses the DESI-only pack. The 05B-3B Sersic `look.json` / SGA display data stays excluded by policy (`REACH-V18-INTEGRATION-PREP-01-coma-desi-only-proposal.md`).
- **Coma camera:** Now runs the accepted 05B-3B 480 s path from t=0 through the 46 s demonstration into the dwell, then departure.
- **3I/ATLAS:** The accepted Batch 3 algorithm is unchanged. Only the numerical form of `asinh` differs.
- **Stellar S2:** Same `StellarPhotosphereHost` and profiles as the S2 closeout. Sirius S2 is documented as nearly uniform blue-white (S2-README), with Sirius contrast deferred by the owner. Its integrated look is therefore close to the legacy disc by design.

## Changed files

**Universe** (`a12cf8c`):
- `src/render/survey/SurveyMemberSprites.ts`: Stage 01 batch, 04B core term, member seeds.
- `src/reach/survey/ReachSurveyEncounterView.ts`:
  - compile during cruise;
  - report a failure once and withdraw (no per-frame throw);
  - Coma fade radius;
  - status.
- `src/reach/ReachVoyageDirector.ts`:
  - survey choreography through demonstration and dwell;
  - stellar visit across cruise/observe/departure;
  - departure revision;
  - lead clock.
- `src/render/comet/Coma.ts`: stable `asinh` in the gas march.
- `src/render/stellar/StellarPhotosphereHost.ts`: readiness, error recording, view-aware adopt.
- `src/main.ts`:
  - stellar attach gating;
  - once-per-system measured override;
  - panorama `attached` flag;
  - integration-only `__reachIntegrationStatus`.

The pre-existing uncommitted `src/reach/ReachV17.ts` and `src/reach/recipes/V17SubjectMotion.ts` changes are preserved and still uncommitted. The candidate is built from the working tree, so it includes them. They register the Coma landmark and the survey motions.

**Screensaver** (this commit):
- `DeveloperTools/integration-planner-provenance.mjs`: the stale digest covers every file under Universe `src/`.
- `DeveloperTools/native/cdp.mjs`: listeners also receive the CDP `sessionId`. Backward compatible.
- `DeveloperTools/test-integration-stage03c-recovery.mjs` (new): focused regression.
- `DeveloperTools/v18-integration/replay-panorama.mjs` (new): headless owner-layout replay.
- `DeveloperTools/v18-integration/replay-board.py` (new): panorama boards.
- This report.

## Validation

All rendering evidence is headless Edge (`--use-angle=d3d11`) on the owner geometry: DISPLAY2 3840×2160 @150%, DISPLAY1 2560×1440 primary, DISPLAY3 1920×1080. It is browser simulation of the packaged planner bundle, not native WebView2.

| Check | Result |
|---|---|
| `test-integration-stage03c-recovery.mjs` unit/package (survey material builds with accepted layers; Coma choreography moves; stable asinh; stellar gates; provenance covers `src/`; packaged planner current) | PASS |
| `test-integration-stage03c-recovery.mjs --replay`: Boötes 174 and Coma 257 | PASS: 0 exceptions, frames advance, survey visible on all displays, camera moves during observation |
| `--replay`: 3I/ATLAS 256 | PASS: DISPLAY1 page-background fraction 0.005 (was the right ~80%) |
| `--replay`: Sol 6, Barnard 49, Sirius 52, Epsilon Eridani 54 | PASS: S2 attached on approach (NEXT) on all three displays, legacy surface hidden |
| Full-frame HDR NaN/Inf scan, 3I/ATLAS t=0–60 s, all displays (diagnostic build) | PASS: 0 |
| `test-integration-planner.mjs`, `test-integration-stage03c-corrections.mjs`, `test-integration-planner-deliverable.mjs` | PASS |
| `Launch-DestinationJump.ps1 -V18Integration -ValidateOnly` | PASS (258 destinations, 28,380 routes) |
| `Launch-DestinationJump.ps1 -ValidateOnly` (production planner) | PASS (installed V17.1 RC3 verified, 26,500 routes) |
| Universe `tsc --noEmit` | PASS |
| Native WebView2 fullscreen playback on the owner panorama | Owner visual acceptance **PASS** (owner-run; no automated native run) |
| Ordinary-workload memory/performance and endurance certification | NOT RUN |

### Evidence (`artifacts/v18-integration/recovery/`, local, git-ignored)

- **Before:**
  - `before-bootes-174/board.jpg`: freezes from about 20 s; 1028 exceptions per display.
  - `before-atlas-256/`: DISPLAY1 block.
  - `before-planner-manifest.json`: old bundle `index-Bz91uGwH.js`.
- **After:**
  - `after-bootes-174/board.jpg`: sequential 5 s board.
  - `after-bootes-full/`: full-resolution observation frames.
  - `after-coma-257-motion3/board.jpg`: the camera crosses into the crowd.
  - `after-atlas-256-final/board.jpg`: full-width comet, tail and coma.
  - `after-star-{6,49,52,54}/`: Sol and Sirius boards `board-3-5-7.jpg`.
- **Regression:** `regress-*`, written by `--replay`.
- **Diagnostics behind the REC-05 conclusion:** `diag-atlas-full2`, `diag-atlas-asinh`, `diag-atlas-comp`.

## Packaged provenance (final, owner-accepted payload)

The accepted package was rebuilt after the closeout commit to Universe `47005ea`. The rendered payload is byte-identical to the
one the owner accepted. Only the manifest digests changed, because they include the Universe HEAD.

`node DeveloperTools/ensure-integration-planner.mjs --check` exits 0. `-V18Integration` rebuilds automatically when any file
under Universe `src/` changes.

| Item | Value |
|---|---|
| Universe HEAD in both manifests | `47005ea731a7ba7b32236421cac3499dba14fbb9` |
| `universeReachDigest` (whole `src/`) | `29d15b45c92328420c60c87d5636e8d451afa74c8058e4a195d46156a41c0cec` (unchanged from the accepted package) |
| Candidate package digest | `b8e42e10bb8af2e1b0613a3d6121ff89d000f9802f9b355e78cf3264f4f6725c` |
| Planner package digest | `bc8c01fa3f274e9ca2d6520038802e7f92606e905eefdf6be8945007ecd914f4` |
| Planner `dist/assets/index-CSySUmH_.js` SHA-256 | `3eb622bab840e617307d73063c4b2399d0f09551d68702408236a528b8d95014` (identical to the accepted package) |
| Planner `dist/index.html` SHA-256 | `714f182c66938d00e671083ce60d0399c9b88deacf2145922d5c2d30853abe55` (identical) |
| Installed host exe (V17.1 RC3, unchanged) | `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF` |

The source is fully committed, so the package is reproducible from Universe `47005ea`. The working tree is clean, and the
documented build inputs are the Boötes 05B-2A field, the Coma DESI pack, the Batch 3 kernel and the installed V17.1 RC3 host.
Building requires `node DeveloperTools/ensure-integration-planner.mjs`.

Focused closeout validation passed:
- `test-integration-stage03c-recovery.mjs` (unit and package);
- `test-integration-stage03c-corrections.mjs`;
- `test-integration-planner.mjs`;
- `Launch-DestinationJump.ps1 -V18Integration -ValidateOnly` (258 destinations, 28,380 routes);
- Universe typecheck.

No visual capture suites were repeated.

No production installation, V17.1 RC3 file, Windows setting, journey or owner profile was modified.

## Known limitations carried forward

1. **Native certification:** owner visual acceptance covers appearance only. Endurance, memory and performance certification, and
   STAR-06, remain unperformed.
2. **Coma DESI-only population:** no Sersic/SGA display data, by policy. The Sloan survey clearance restriction is retained.
3. **TRAPPIST-1 orbital guides:** deferred as a separate refinement.
4. **Restored visit inside Barnard's system:** after the one-time measured reload, `universe.current` can remain the previous
   object. This is pre-existing and was not observed by the owner.
5. **Follower attach:** followers attach from the primary's synced `attached` flag, so the first S2 frame can lag the primary by one
   sync interval. This was not observed by the owner.

## Artifact retention

- **Kept as acceptance evidence** (`artifacts/v18-integration/recovery/`):
  - `before-*`, `before-planner-manifest.json`;
  - `after-bootes-174`, `after-bootes-full`, `after-coma-257-motion3`, `after-atlas-256-final`, `after-star-{6,49,52,54}`;
  - `regress-*`;
  - `diag-atlas-full2`, `diag-atlas-asinh`, `diag-atlas-comp` (the REC-05 root-cause chain).
- **Canonical accepted build:** `artifacts/v18-integration/web` and `artifacts/v18-integration/planner-host`.
- **Deleted after acceptance, at the owner's request (16 December 2026):**
  - `artifacts/v18-integration/diag/` (185 MB diagnostic build);
  - `recovery/after-coma-257`, `recovery/after-coma-257-motion`, `recovery/after-coma-257-motion2`;
  - `recovery/after-atlas-256`, `recovery/after-atlas-256-cap`.
- **Cleanup candidates for later review (not deleted):**
  - the remaining `recovery/diag-atlas*` (rejected REC-05 hypotheses);
  - `artifacts/v18-integration/planner-startup-*`, `building-planner-*`, `edge-profile-*`, `edge-stellar-*`;
  - the earlier `web-prior-*` / `web-stage*` / `web-prev-*` trees;
  - `development/v18-integration/native-run-*`, `development/v18-consolidation-audit01/diag-profile-*`, `probe-*` (browser profiles);
  - `development/v18-integration/deliverable-last.json`.

## Retained working-tree items (not committed)

- **Four `development/v18-integration/fixtures/*-250.json` files:** regenerated with only a new random timing `seed`; there is no
  content change. The committed versions remain authoritative.
- **`REACH-HOUSEKEEPING-01/02` records, `_REACH-HOUSEKEEPING-02-inventory.ps1` and `development/v17.1-planner-sort/`:** a separate
  housekeeping workstream, outside this closeout.
- **Browser profiles, probe directories, `native-run-*` and `deliverable-last.json`:** disposable test output.
