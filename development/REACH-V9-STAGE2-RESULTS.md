# REACH-V9-IMPLEMENTATION-02

## Stage 2 results - CONDITIONAL

November 16, 2026. The shared whole-galaxy encounter foundation and the isolated SMC, M31, M87 route are implemented. Functional verification, 12 fresh reconstructions, Stage 1/V8 regressions, typecheck and isolated build pass. All three galaxies are visibly present in captured browser frames. The condition is owner presentation review: existing procedural cloud boundaries and faint SMC contrast remain visible limitations. No functional blocker remains in the bounded fixture.

Stage 1 photograph attribution and its outstanding visual acceptance remain separate. They were not revisited and do not block these asset-free galaxy encounters. Stop here for owner review; no further whole-galaxy destinations or production V9 registration were added.

## Contract and identities

`ReachDestinationRef` now includes `{ kind: 'galaxy'; galaxyId: string }`. The galaxyId is the existing local GalaxyModel identifier, not a translated name or fuzzy search. Stable route identity is `galaxy:<galaxyId>`. `reachGalaxyIndex()` accepts canonical `gN` IDs only within the authored catalogue. Missing/procedural/out-of-range/malformed IDs throw. The director also rejects a mismatched route ID or profile.

| Destination | Route ID | Model / catalogue index | Existing type | Model radius | Model centre distance from Sun |
| --- | --- | --- | --- | --- | --- |
| Small Magellanic Cloud | `galaxy:g4` | `g4` / 4 | Irregular | 2,900 pc | 60,999.999 pc / about 199,000 LY |
| Andromeda / M31 | `galaxy:g1` | `g1` / 1 | Spiral | 23,000 pc | 779,999.999 pc / about 2.54 million LY |
| Virgo A / M87 | `galaxy:g25` | `g25` / 25 | Elliptical | 20,000 pc | 16,400,000.373 pc / about 53.49 million LY |

These are existing catalogue/model values, including Float32 position precision. No celestial records were added or moved. Existing indexed model IDs require preserving catalogue order, just as the established `star:l23` identity requires preserving landmark order. Tests pin the three model references, types and dimensions; Stage 1's identities remain unchanged.

`preview:v9-stage2`, fixture version 1, loops Earth -> SMC -> M31 -> M87 -> Earth. Earth is an existing departure/return source, not an additional V9 target. The final return exists to verify automatic departure from M87 and leg completion. This is not the final voyage ordering or a production V9 cycle.

## Camera, coordinates and lifecycle

Proven by code and deterministic checks:

- Galaxy centres are resolved from GalaxyIndex and converted from scene pc to km. Encounters use frame `c0`, with the existing Sun body as reference. Camera/anchor coordinates remain relative to the current frame origin.
- The existing point-flight path handles `gotoPoint`, observation anchors, departure, progression and odometer legs. No artificial stellar system or body is created for a galaxy.
- `reachGalaxyVantage()` reuses App.goToGalaxy()'s incoming direction blended 55 percent toward the same-side disc normal for disc/irregular models. Ellipticals retain the incoming direction. GalaxyModel supplies the physical radius, basis and morphology.
- Distance is radius divided by `sin(atan(fraction * tan(verticalFov / 2)))`. Fractions are 0.38 for irregulars, 0.42 for discs and 0.32 for ellipticals, leaving more room for an elliptical halo. This is a framing heuristic, not a physical change to any model.
- At a 50-degree vertical FOV, the resulting observation distances are 5.7314 radii for SMC, 5.2030 for M31 and 6.7758 for M87: about 16.62, 119.67 and 135.52 kpc from their centres. These lie outside the containing-galaxy radius and inside the fully enabled near-cloud range.
- Galaxy observation uses a fixed point anchor, radius 0.3 times physical model radius, without automatic orbit drift. The three different positions show the whole model without flying through its core. Departure uses the existing point-source path.
- Existing galaxy info cards are reused with the existing placement/fade machinery. No new product UI flow or unrelated explorer changes were introduced.

The new profile uses interstellar travel timing. Preview galaxy observation is 20 seconds, test observation 8 seconds, and the unused production profile range is 40-100 seconds. All pre-existing timing entries are unchanged. Adding a profile does not register or activate a production route.

Existing host/child approximations are retained: Stage 1's NGC 346 is at about 59.57 kpc while the SMC centre is about 61 kpc; V1's host-plane point is about 795.33 kpc while M31's centre is 780 kpc. Universe.galaxyPlanePoint() is not a precision depth catalogue. Historical positions and labels were not rewritten to make them agree.

## Visibility defect found and corrected

The initial browser run showed SMC and M31, but M87 had no near cloud. The existing allocator admitted nearby galaxies in catalogue order until its three slots were occupied. M87's close-range sprite had faded, so a valid anchor did not produce a useful visible target.

Original local Reach logic now gives the active named galaxy first claim on that same three-cloud budget, retains eligible live clouds next and fills remaining vacancies from the existing wanted set. It does not increase the slot limit, alter shaders or import later upstream rendering work. Without an active galaxy encounter, previous live-cloud ordering is retained.

The priority applies while the target is in the existing near-cloud range. A now-unselected cloud is disposed through the existing lifecycle. `ReachVoyageDirector.galaxyTargetIndex` exposes the current encounter, including departure, without serializing renderer state.

Tests cover full-slot eviction/selection, no duplicates, non-galaxy ordering and actual catalogue neighborhoods at the three observation positions. The repeated browser capture shows M87 with `cloudVisible=true`, 160,000 points and a clearly visible elliptical cloud. The first failed frame is retained separately as evidence of the issue, not as the final result.

## Checkpoint and odometer evidence

No new checkpoint fields or schema number were introduced. The parser recognizes galaxy IDs as point targets, expects the existing Sun/c0 reference convention, and uses the existing interstellar point-coordinate bounds. Existing body/star/landmark validation remains in place. Catalogue resolution is supplied through the existing destination-validity callback; unresolved identities do not fall back to a body.

For each galaxy, the fixture constructs a new Universe, camera, time system and director from captured JSON at four stages:

| Snapshot | State checked after reconstruction |
| --- | --- |
| Early travel | Same point autopilot, phase/flight state, reference, position and odometer leg |
| Late approach | Same direction, final distance and continued trajectory |
| Observation | Same centre anchor, scale, label, phase duration and completed distance |
| Departure | Same source ID, next ID, anchor/source and continued phase/odometer |

All 12 reconstructions pass, with continued phase and odometer equality. Initial camera positions match exactly; continued positions are compared with tolerance appropriate to extragalactic km magnitudes, alongside quaternion checks. Each arrival adds its geometric centre-to-centre leg once. The final M87-to-Earth leg completes and increases the total. Tests reject altered flight targets, malformed/missing galaxy references, mismatched route identities and invalid FOV. A galaxy-first isolated route is also supported.

As with existing encounters, the odometer measures destination separation rather than the detailed curved camera path or observer-to-centre standoff. No new distance-accounting convention was introduced.

## Exact changed files

Universe runtime:

| File | Reason |
| --- | --- |
| `C:\Storage\Universe\src\reach\ReachDestinations.ts` | Galaxy reference variant and Sun-frame destination resolution |
| `C:\Storage\Universe\src\reach\ReachGalaxyEncounter.ts` | New small helper module: strict catalogue resolution, framing geometry and bounded cloud priority |
| `C:\Storage\Universe\src\reach\ReachVoyageDirector.ts` | Three Stage 2 stops/preview route; galaxy point resolution, initial placement, anchors, framing, validation and current target index |
| `C:\Storage\Universe\src\reach\JourneyState.ts` | Validate galaxy point identities/reference using existing schema and bounds |
| `C:\Storage\Universe\src\reach\ReachTiming.ts` | Galaxy profile and timing entries; interstellar classification |
| `C:\Storage\Universe\src\main.ts` | Existing parser callback, cloud slot ownership, shared point-anchor consumer and galaxy info-card wiring |
| `C:\Storage\Universe\src\ui\UI.ts` | Optional galaxy target for existing Reach info-card rendering |

Other task files:

- `C:\Storage\Universe\scripts\test-reach-v9-stage2.mjs`: new bounded fixtures and regressions for the new contracts.
- `C:\Storage\Screensaver\development\REACH-V9-STAGE2-RESULTS.md`: this report.
- `C:\Storage\Screensaver\development\v9-stage2-evidence\`: pre-task source snapshots/hashes, final task-only diff, contract comparisons, fixture output, isolated build, development smoke server and JPEG captures. These are development evidence, not installation payloads to promote.

The task-only [source diff](C:/Storage/Screensaver/development/v9-stage2-evidence/stage2-source.diff) is against the dirty files as they existed before Stage 2. Pre-existing changes are preserved. No camera implementation, catalogue, galaxy model, shader, photograph, native host or reset-handler source was changed.

## Isolation and protected contracts

Source comparisons in [unchanged-contracts.json](C:/Storage/Screensaver/development/v9-stage2-evidence/unchanged-contracts.json) confirm unchanged historical V1-V8 inventory source, production presentation/route block, Stage 1 candidates, and main.ts production route/preview gates.

- Production remains `solar-system-41`, version 8, 86 unique stops and 170 round-trip legs. `reachStopIdsForVersion(9)` remains null.
- The ordered V8 ID checksum remains `610c3064f5faac9f788a1dc44234a84dca961559da9caec4a1fcd921242facfd` over JSON.stringify(V8_STOP_IDS).
- R136a1, Tarantula, SN 1987A and WOH G64 remain in place. Stage 1 remains `l-ngc346`, `star:l23`, `l-ngc604`.
- The Stage 2 URL uses the existing development preview gate. The ordinary production voyage and storage selection are unchanged. All galaxy fixture checkpoints are rejected against the production route.
- The preview has no journey store and starts independently of the owner's save. Reconstruction tests use in-memory JSON only.
- The existing shared-frame consumer recognizes galaxy point anchors by the same convention as landmarks. This is contract wiring, not a B1 synchronization/rendering investigation. New multi-display galaxy presentation was not visually certified.

No V9 migration, native reset recognition, full 112-stop route, remaining 13 galaxy registrations, installer, deployment, installed-binary change, Windows selection change, owner journey access/reset, commit or push occurred.

## Executed validation

| Command from Universe | Result | Relevant evidence / limit |
| --- | --- | --- |
| `node scripts/test-reach-v9-stage2.mjs` | PASS, exit 0 | IDs/types/dimensions; centres/orientation/framing; lifecycle; 12 fresh restarts; odometer; invalid references; bounded crowded-field cloud allocation |
| `node scripts/test-reach-v9-stage1.mjs` | PASS, exit 0 | All three earlier encounters, nine reconstructions, star:l23, asset hashes and V8 isolation |
| `node scripts/test-reach-landmark.mjs` | PASS, exit 0 | Existing photographic point lifecycle, framing and restores |
| `node scripts/test-reach-dev-path.mjs` | PASS, exit 0 | Existing single/ordered preview paths, invalid targets and transition contracts |
| `node scripts/test-reach-v4.mjs` | PASS, exit 0 | Current 86-stop/170-leg inventory, 90 V8 phase restarts, historical migration and legacy-save guards |
| `npm run typecheck` | PASS, exit 0 | Current source including pre-existing dirty work |
| `npm run build -- --outDir C:/Storage/Screensaver/development/v9-stage2-evidence/build` | PASS, exit 0 | Normal tsc/Vite build; final cloud-priority correction included; 152 modules |
| `git diff --check` | PASS, exit 0 | No whitespace errors; existing line-ending notices only |

The new fixture uses deterministic 0.1-second steps, 4-second simulated travel, 2-second observation and 1-second departure. Existing V8 regression scripts use deterministic accelerated fixtures, not a real-time full screensaver voyage. New fixture output is saved in [stage2-test-output.txt](C:/Storage/Screensaver/development/v9-stage2-evidence/stage2-test-output.txt).

The isolated build used `REACH_PACKAGE=1`, `BUILD_ID=reach-v9-stage2-development-20261116`. Universe/dist and installed V8 were not output targets. Vite issued its outDir-not-emptied and large-chunk advisories; the build succeeded. Because that output folder is outside the web project, obsolete hashed files from the earlier development build may remain; this is not a clean release package. No native build was required or performed.

## Captured browser verification

Observed at 1280 x 720 in the in-app browser on a separate loopback origin with explicit `reachPreview=v9-stage2`. The evidence-only server shortens served preview travel to 3 seconds, retains 20-second galaxy observations, and adds visible phase/cloud diagnostics. It does not write these transformations to source or the normal build. The server was stopped after the captures.

| Captured target | Visible representation | Target-cloud diagnostic |
| --- | --- | --- |
| SMC | Faint irregular point cloud, in frame | true; 57,400 points |
| M31 | Spiral structure and central bulge, in frame | true; 160,000 points |
| M87, after priority correction | Large elliptical point cloud and bright core, in frame | true; 160,000 points |

The final console-error query returned none. This establishes actual rendering in the smoke environment, not merely target resolution. It does not establish full GPU compatibility, motion quality, production-player performance or owner acceptance. The M31 capture is near the end of observation, so its card is fading; its galaxy remains visible.

![SMC observation](C:/Storage/Screensaver/development/v9-stage2-evidence/smc.jpg)

![M31 observation](C:/Storage/Screensaver/development/v9-stage2-evidence/m31.jpg)

![M87 after cloud priority correction](C:/Storage/Screensaver/development/v9-stage2-evidence/m87.jpg)

Initial missing-cloud evidence: [M87 before correction](C:/Storage/Screensaver/development/v9-stage2-evidence/m87-before-cloud-priority.jpg).

## Limitations and source restrictions

- These are existing procedural approximations, not photographic or scientifically reconstructed galaxy morphology. SMC has low contrast; all three can show conspicuous sampling boundaries/outer rings. M31's arms are stylized. No new jet, tidal structure, survey data or peculiar-galaxy renderer is implied.
- Observation is static apart from existing rendering/time behavior. Framing constants are deliberate starting points for owner review. No new orbit choreography was added.
- The three-cloud cap is unchanged, but that does not prove unchanged GPU/memory cost: replacing a smaller neighbor with a 160,000-point encounter changes the work within that budget. No performance benchmark was conducted; point counts are diagnostics, not frame-rate evidence.
- New galaxy multi-display presentation is not visually certified. Existing regression fixtures remain green; no B1, black-hole or unrelated performance investigation occurred.
- Catalogue/landmark indexed identities and historical positions must remain stable. Do not reorder records to harmonize distance labels.
- Only existing local MIT-era rendering and original Reach integration logic were used. No newer upstream source, shaders, assets or astronomical downloads were consulted/imported. Original Berk Comba / BigBrains MIT copyright/permission/disclaimer and applicable third-party notices remain unchanged.
- Stage 1's visual/photo-credit items remain separate outstanding review work.

## Recommended Stage 3 sequence, after owner authorization

1. Review SMC/M31/M87 framing, faintness and model-boundary limitations. Decide whether the existing representations satisfy the intended destination standard before multiplying them across the remaining galaxies.
2. Add the remaining 13 approved galaxy destinations in a separate curated registration batch using the tested contract. Preserve canonical model/route IDs; do not add more catalogue entries just to increase counts.
3. Integrate the remaining approved internal targets with target-specific checks. Retain the existing four LMC encounters and the Stage 1 trio. Resolve the separate NGC 604 attribution prerequisite before release packaging.
4. Only in the authorized route-integration stage, register the complete 26-addition V9 itinerary/history/migration and paired native reset recognition. Preserve V8 inbound cycles and old checkpoints using disposable fixtures.
5. Validate grouped host/child ordering, full outbound/reverse destination order and isolated restarts, then perform bounded normal presentation checks. Deployment/installer work remains a separate owner decision.

CONDITIONAL for owner presentation review; functional Stage 2 foundation is complete. No Stage 3 registration or production promotion has begun.
