# REACH-V18-INTEGRATION-STAGE-03C

Stellar photosphere and corona **production integration** (integration candidate only)  
**Date:** 16 December 2026  
**Outcome:** **Accepted** on 16 December 2026 by native owner visual review, after recovery. See [the recovery report](../v18-integration/REACH-V18-INTEGRATION-STAGE-03C-recovery-report.md). This was not automated native certification.  
**Authorization:** Integrate accepted S2 treatments on the 258-stop integration candidate. No installation, live journey migration, push, or Saturn/Boötes/Coma artwork changes.

## 1. Baseline repository identities

| Repository | Authorized baseline | HEAD at closeout |
|------------|---------------------|------------------|
| Universe | Stage 03B `366384e`, stellar S2 `944c7e9` (ancestor) | dirty working tree |
| Screensaver | Stage 03B `1331c7f`, stellar S2 `db6fafb` / `6de3338` (ancestors) | dirty working tree |

S1/S2 canonical isolated builds preserved: `artifacts/v18-stellar-photosphere/host`, `host-s2`, and all Git-tracked S2 closeout records untouched.

Stage 03B web bundle archived locally as `artifacts/v18-integration/web-stage03b-<timestamp>` before the 03C rebuild.

## 2. Accepted versus integrated stellar treatments

| Star | Destination | Accepted revision | Observation (R☉) | Integrated on candidate |
|------|-------------|-------------------|------------------|-------------------------|
| Barnard's Star | `star:c80155` | **2** | **7.218** (`REACH_NEARBY_OBSERVATION_RADII`) | Yes — measured Teff/radius override, S2 corona |
| Sol | `sun` | **2** | **7.218** | Yes — `effectiveStarPresentation` at rev 2 |
| Epsilon Eridani | `star:c15247` | **1** | **7.218** | Yes |
| Sirius A | `star:c29786` | **1** | **7.218** | Yes (STAR-09 artistic deferral unchanged) |

Revision **1** recipes remain executable for restoration. Barnard S1 host and `artifacts/v18-stellar-photosphere/host` unchanged.

Shared `corona.frag` **not** replaced catalogue-wide; candidate corona applies only to these four stars while `StellarPhotosphere` is attached (STAR-02/03 scoped integration).

## 3. Production recipe bindings

| Mechanism | Behaviour |
|-----------|-----------|
| `ReachRecipeRevisions` | Registers `star:c80155@2` and `sun@2` when `__REACH_V18_INTEGRATION_CANDIDATE__` |
| `selectRecipe` + `integrationStellarRecipeRevision` | `accepted` channel on integration build selects rev **2** for Barnard and Sol, rev **1** for Epsilon Eridani and Sirius |
| `ReachStellarPhotosphereIntegration` | Maps destination + revision → `PhotosphereProfile` and measured Barnard flag |
| `StellarPhotosphereHost` | `adopt` / `preparePrograms` / `attach` / `update` / `dispose` on production `BodyView` |
| `ReachVoyageDirector` | `stellarPresentationSeconds`, `integratedStellarPhotosphereVisit`, `effectiveStarPresentation` for Sol stand-off |
| `main.ts` | Cruise preparation, observation attach, presentation clock via `encounterSubject`, suppresses wall-clock drift while attached |
| `Universe.setStellarMeasuredOverride` | Barnard rev 2 catalogue corrections without mutating global catalogue files |

Production ordinary builds (no `__REACH_V18_INTEGRATION_CANDIDATE__`) do not import the host path; `StellarPhotosphere` modules ship in source but stay inactive.

## 4. STAR-01 through STAR-06 reconciliation

| ID | Stage 03C disposition |
|----|------------------------|
| **STAR-01** | **Integrated (candidate)** — Barnard `@2` measured path + body reload; revision 1 preserved |
| **STAR-02** | **Integrated (four stars)** — body-frame candidate corona; production `corona.frag` unchanged elsewhere |
| **STAR-03** | **Integrated (four stars)** — photospheric limb tint on candidate corona |
| **STAR-04** | **Integrated (candidate)** — `prepareEncounterProgram(probe())` during NEXT/CRUISE before attach |
| **STAR-05** | **Integrated (candidate)** — `STELLAR_PHOTOSPHERE_MOTION_ID` + dwell seconds; no `Date.now()` drift while attached |
| **STAR-06** | **Open** — native WebView2 / three-monitor / ordinary-workload memory not run |
| **STAR-07–10** | **Deferred** — not implemented |

## 5. Visual comparisons

| Evidence | Result |
|----------|--------|
| Isolated S2 authoritative | `artifacts/v18-stellar-photosphere/reports/measure-s2-host-s2.json`, `review/s2-board.jpg` |
| Integrated headless PNGs | **Not obtained** — `capture-stellar-integration.mjs` timed out on loader (LOCAL_171 bundle vs astronomical-pilot URL); see validation JSON |
| Owner review | **Required** via Destination Planner on 03C host (instructions below) |

Do not substitute isolated S2 captures for integrated acceptance.

## 6. Presentation-clock and lifecycle

- Dwell clock: `observeDuration - observeLeft` exported through `encounterSubject` while stationary (`odometerStationary`).
- Departure continues `sourceMotion` with `stellar-photosphere` motion id.
- `dispose()` on host restores production surface; measured override cleared when visit ends.
- Unaffected stars continue `star.frag` + production corona.

## 7. Unaffected stellar regression

Integration gate limits photosphere dispatch to the four destinations at accepted revisions. No shared `corona.frag` edit. Other nearby stars unchanged.

## 8. Candidate build identity

| Field | Value |
|-------|--------|
| `BUILD_ID` | `reach-v18-integration-stage-03c` |
| Bundle | `C:\Storage\Screensaver\artifacts\v18-integration\web\dist` |
| Prior 03B bundle | `artifacts/v18-integration/web-stage03b-*` (local rename; launchable if exe+dist packaged) |
| Defines | `__REACH_V18_BATCH1/2/3__`, `__REACH_V18_INTEGRATION_CANDIDATE__`, `__REACH_V18_INTEGRATION_COMA__: true` |
| Stops | **258** (Coma enabled) |

Batch 1–3, Boötes `@3`, Coma `@1`, Sloan legacy presentation, itinerary v10, and migration behaviour preserved from 03B wiring.

## 9. OBL-012 timing decision table (for Stage 03D)

| Topic | Current integrated behaviour | Owner preference | Recommended decision for 03D |
|-------|------------------------------|----------------|------------------------------|
| Stellar observation dwell | Timing roster + profile overrides (typical 40–100 s screensaver-power bands) | ~5–10 min observation | **Keep roster defaults for 03C**; use Planner `observationSeconds` override for stellar owner review (300–600 s) without changing global policy in this stage |
| Stellar cruise | Ordinary metric legs | ~10–45 min cruise | **No change** in 03C |
| Boötes survey | Demo bridge + 480 s choreography when review override used | Same tension as 03B | **Defer policy merge** to 03D Saturn/timing stage |
| Coma survey | 480 s observation in review scripts | Visual acceptance pending | **Defer** |
| Saturn rings (upcoming) | Not integrated | N/A | Scope choreography + timing in **03D** |

Do not alter voyage-wide timing policy in 03C.

## 10. Validation

See [REACH-V18-INTEGRATION-STAGE-03C-validation.json](REACH-V18-INTEGRATION-STAGE-03C-validation.json) and [REACH-V18-INTEGRATION-STAGE-03C-stellar-contract.json](REACH-V18-INTEGRATION-STAGE-03C-stellar-contract.json).

## 11. Changed-file inventory (principal)

### Universe

| Path | Role |
|------|------|
| `src/reach/ReachStellarPhotosphereIntegration.ts` | **new** — bindings, motion id, Sol stand-off |
| `src/render/stellar/StellarPhotosphereHost.ts` | **new** — lifecycle host |
| `src/core/Universe.ts` | Stellar measured override API |
| `src/reach/ReachRecipeRevisions.ts` | `@2` registrations; `selectRecipe` |
| `src/reach/ReachVoyageDirector.ts` | Presentation clock; Sol distance; departure motion |
| `src/main.ts` | Integration candidate wiring |
| `src/render/stellar/StellarPhotosphere.ts` | Comment only |

Pre-existing working-tree survey imports in `ReachV17.ts` / `V17SubjectMotion.ts` preserved (03B); not required for stellar integration.

### Screensaver

| Path | Role |
|------|------|
| `DeveloperTools/v18-integration/build-integration-candidate.mjs` | `BUILD_ID` 03c |
| `DeveloperTools/v18-integration/verify-stellar-integration-contract.mjs` | **new** |
| `DeveloperTools/v18-integration/capture-stellar-integration.mjs` | **new** (capture omitted — see §5) |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-03C-*` | Closeout evidence |

## 12. Exact owner review — Destination Planner (03C)

Prepare a windowed host folder that contains `TheReachScreensaver.exe`, `timing-defaults.json`, and the **03C** `dist` tree (for example copy `artifacts\v18-batch03\host` to `artifacts\v18-integration\host-stage03c` and replace its `dist` with `artifacts\v18-integration\web\dist`). Use a **new** profile directory for each review.

From `C:\Storage\Screensaver` in PowerShell:

**Barnard's Star (accepted r2)**

```powershell
$hostRoot = 'C:\Storage\Screensaver\artifacts\v18-integration\host-stage03c'
$profile = Join-Path $hostRoot ('sessions\' + [guid]::NewGuid().ToString('N'))
$start = New-Object Diagnostics.ProcessStartInfo (Join-Path $hostRoot 'TheReachScreensaver.exe')
$start.WorkingDirectory = $hostRoot
$start.UseShellExecute = $false
$start.Arguments = '--reach-dev-astronomy /w 49 outbound'
$start.EnvironmentVariables['REACH_STAGED_JUMP_ROOT'] = $profile
$start.EnvironmentVariables['REACH_DEV_TIMING_PROFILE'] = 'default'
$start.EnvironmentVariables['REACH_DEV_TIMING_ARRIVAL'] = '1'
$start.EnvironmentVariables['REACH_DEV_RECIPE_CHANNEL'] = 'accepted'
$start.EnvironmentVariables['REACH_DEV_RECIPE_REVIEW'] = 'star:c80155@2'
# Optional: extend dwell — write timing-profiles.json with observationSeconds 300–600 for star:c80155 (same pattern as -StellarPhotosphere launcher)
[Diagnostics.Process]::Start($start)
```

**Sol (accepted r2, 7.218 R☉)** — token **6**, `REACH_DEV_RECIPE_REVIEW=sun@2`

**Epsilon Eridani** — token **54**, `star:c15247@1`

**Sirius A** — token **52**, `star:c29786@1`

**Boötes / Coma (03B unchanged)** — use planner or:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot $hostRoot
```

with review keys `l-v14-bootes@3` and `l-v18-coma@1` and observation override **480** s per [Stage 03B report](REACH-V18-INTEGRATION-STAGE-03B-report.md).

Isolated S2 comparison (historical): `.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star barnard -RecipeRevision 2 -ObservationSeconds 300` (uses `artifacts\v18-stellar-photosphere\host-s2`, not the integration candidate).

## 13. Recommended Stage 03D scope

- Saturn ring **Treatment C** production integration on the same 258-stop candidate channel.
- OBL-012 timing policy merge (stellar, survey, Saturn) with owner-selected observation/cruise overrides.
- Optional catalogue-wide corona seam fix if authorized (separate regression).
- STAR-06 native certification batch when owner authorizes fullscreen.
- Deferred recipe golden full regeneration after timing/Saturn alignment.

## 14. Stop conditions

No stop triggered: accepted S2 tables used without shader edits; scoped corona; no unrelated encounter regression observed in contract checks.

**Stage 03C complete.** No installation. No live journey migration. No Git push. No automatic Stage 03D start.