# Reach V17 Stage 2 - navigation precision and persistence

Directive ASTER-REACH-V17-REMEDIATION-01. December 8, 2026.
Stage 1 is accepted by Aster. Stage 2 is implemented in development for owner and Aster review. Production adoption is deferred.

Local evidence is identified by its filename or relative path within the retained stage evidence folders. These artifacts are held outside Git.

## Baseline and protected state

| Check | Result |
| --- | --- |
| Universe | HEAD `17e46162ed85c23447ac59ea3ffe9a57dc7692b2`. Initial inventory was the owner's modified `AGENTS.md` and the four accepted untracked Stage 1 files. |
| Screensaver | HEAD `0e854fc103cddd8e667457f534af3b863c5d030a`. Initial inventory was the owner's modified `AGENTS.md`, the Stage 1 roadmap edit, and the untracked Stage 1 report. |
| Owner and Stage 1 files | Both guidance files and all five accepted Stage 1 files were fingerprinted before work. The roadmap received a bounded Stage 2 update preserving the Stage 1 record. The remaining protected source hashes match. Both Git indexes are empty. |
| V17 and rollback payloads | All 105 installed entries, both 105-entry V16 rollback copies, and both 102-entry V15 rollback copies matched their manifests. The accepted V17 manifest SHA-256 is `254D92D7C824E0B4E07ACFCFA6D112F83BE4FA1902BC1E2C6EA9EA6DE4F37BD9`. |
| Settings and history | Four Windows screensaver values match the closeout receipt. No pending upgrade record or staging folder. Both V16 checkpoint archive hashes match Stage 1. Live journey storage was outside the verification scope. Native tests used separate temporary profiles and archived or synthetic data. |

Protected-state before (`stage2-protection-before.json`) / Protected-state after (`stage2-protection-after.json`) / [Stage 1 report](REACH-V17-REMEDIATION-01-STAGE-1.md).

## Accepted astronomical policy

- Preserve Earth-observed appearance, fixed extragalactic scientific anchors, and the distinction between those anchors and artistic scene composition. The Solar System continues to evolve through its ephemerides.
- Use present-epoch comoving distance for redshift-derived cosmological navigation and reliable measured geometric distances for nearby destinations. Report distances in physical units and distinguish observational from navigation distance where they materially differ.
- Preserve intended lens-plane encounter identities while supporting a separately labelled background source. Use measured host-member distance where available, otherwise carry an explicit host-distance approximation. Extended objects use documented representative waypoints and retain separate extent and range metadata.

Stage 2 leaves information-card and production catalogue data on their V17 paths. [Audit 01](REACH-V17-AUDIT-01-ASTRONOMICAL-INTEGRITY.md) / [Remediation plan](REACH-V17-AUDIT-01-REMEDIATION-PLAN.md).

## S04 - separate numeric and persistence envelopes

The Stage 1 flat H0 = 70, Omega matter = 0.30 and Omega Lambda = 0.70 model gives 14.154811 Gpc at z = 1e16, the numerical proxy for its asymptotic particle horizon. The independent 512-panel Gauss-Legendre result is 14,154.811364884545 Mpc. In the same model z = 1,100 is 13.683511 Gpc. The 15 Gpc navigation capacity rounds up from the reference horizon and also contains the roughly 14.2 to 14.3 Gpc present horizon in published radiation-inclusive models. The latter models matter for a future CMB or horizon encounter. These envelopes provide capacity for those scales. Their scientific placement will require the appropriate radiation-inclusive model and a distinct definition for each surface. [Hogg distance definitions](https://arxiv.org/abs/astro-ph/9905116) / [Cambridge cosmology notes](https://www.damtp.cam.ac.uk/user/ep551/cosmology_2025_notes.pdf).

| Quantity | Recalibrated envelope and reason |
| --- | --- |
| Scientific centre | 15 Gpc radial magnitude, approximately 4.629e23 km. Norm-based acceptance is independent of orientation. |
| Scientific local / host-member displacement | Up to 1 Mpc relative to its explicitly supplied origin, allowing stellar, galaxy and compact group scales. Larger structures can publish a separately sourced centre with their extent as metadata. |
| Target-relative presentation | One combined offset capped at 1 Mpc for bodies and 3 Gpc for point encounters. The point allowance covers existing wide field offsets of up to about 1.30 Gpc, with room for large survey visual treatments. Locations and direction remain owned by the presentation path. |
| Non-cruise camera position | Point centres can use 15 Gpc plus twice the point presentation limit. System-local cameras use twice the local cap. A bounded radial-speed term during departure leaves room for the Hermite interpolation's temporary radial extension. |
| Cruise target-relative start and approach | 33.002 Gpc start offset permits the maximum physical endpoint separation plus up to 3 Gpc source standoff. Approach end distance uses the target's presentation cap. Absolute camera position during cruise can add the target origin and local displacement, up to 48.003 Gpc. |
| Modeled leg | 30.002 Gpc, about 9.258e23 km, from two 15 Gpc centres plus two 1 Mpc local offsets. Validation checks endpoint identity and recomputes a saved active chord from the selected metric at its recorded departure JD. |
| Cumulative distance | Maximum leg length multiplied by the number of completed legs implied by route index, direction, phase and round-trip count, with binary floating-point headroom. For a 250-stop route and a million trips the capacity is about 4.61e32 km. An active cruise is only credited when arrival completes. |
| Phase and restoration | Retains finite JD and duration ranges, exact itinerary/stop/frame linkage, unit orientation and direction tests, cruise/phase timing agreement, and active leg/phase checks. Recalibrated repeat routes require an Earth start, a unique stop list and an isolated versioned identity. V17 retains its original numeric envelope. |

Offsets are validated in the frame that owns them. The Stage 2 camera continues to use global or system-local double vectors as before. It accepts the new phase sizes in development. It can still lose visual detail if a remote point's centre and a very small camera offset are collapsed into one global coordinate. A later hierarchical camera/renderer adapter and its acceptance tests are needed before such a use case is shipped.

## S05 - coordinate and distance precision

The V17 path in `ReachVoyageDirector.makeLeg` continues to use the audited `geometricLegKm` code. Existing `StarCatalog.positions` and `GalaxyIndex.positions` are Float32 rendering/catalogue buffers. In V17, system origins can trace back to those buffers or to `Universe.galaxyPlanePoint`, with local `CelestialBody` positions added during leg calculation. The recalibrated director consults only the route's explicit scientific resolver. It requires a double-precision origin and separate local displacement for each endpoint in the same agreed frame. It computes the differences first, recovers subtraction residuals and uses a stable vector norm. It never derives its mileage from catalogue render positions, scene orbit offsets or camera vantage.

Mileage uses three base-2^36 kilometre fields. Two integer fields hold the coarse and middle distance. A bounded residual holds the remaining kilometres. The worst magnitude-dependent step of the residual is about 7.6 mm, sufficient to keep a 1 km leg at the validated cumulative ceiling. Resolution within already quantized catalogue origins or a single very large chord remains bounded by the source doubles. A kilometre may be invisible in the display scalar at cosmological totals, while the saved authoritative parts still increase. There is no arbitrary-precision arithmetic in the runtime or its per-frame path.

## Test results

| Check | Result |
| --- | --- |
| Independent numeric fixtures | Coincident and shared/split origins, exact 1 km next to 1e23 km, AU displacement, J0313-1806 actual sightline and that radius on all Cartesian axes, and the full opposite-side 30 Gpc centre-to-centre distance passed. Nonzero references use relative tolerance 2e-12. |
| Long histories | A test-only BigInt oracle verified 100,000 repeated voyages with extreme legs and local increments, including the exact 1 km addition after a very large total. Split totals were finite, monotone and JSON-stable. The director also credited its 384,400 km Earth-to-Moon fixture after a complete deep round trip. |
| Development restore and continuation | 24 real director write/read/reconstruct/continue checks across arrival, observe, flyby, departure and cruise in both directions. Arrival is the first saved observation/flyby state and clears the active leg. Opposite-side flights and near-envelope target-relative approach and departure offsets passed. |
| Incompatible and invalid state | Missing, malformed, non-finite and structurally invalid fields, version/direction/metric mismatches, a mismatched active chord, out-of-range pose or total and legacy contamination were rejected. The inspector blocked overwrites of rejected records. |
| Process restart | An isolated Node writer saved a 100,000-trip opposite-side active cruise to a temporary file, atomically moved it into its fixture path and was terminated after confirming the write. A new process reconstructed the cruise and continued through Earth, with the input checkpoint hash unchanged. |
| Host and browser | The Release host build passed. Both accepted and Stage 2 bundles restored archived V17 state in separate windowed WebView2 fixtures, passed explicit Reset Trip cancellation and confirmation, and restored the fresh Earth state after restarting the view. V9-V16 snapshots and the actual recalibrated fixture key remained byte-identical across V17 reset. The native fresh V17 check rejects metric tags and split-distance fields just as the V17 web reader does. The recalibrated director was exercised in Node and its record was stored in WebView2. That metric is not selected by the Windows production host. |
| Existing tests | Universe typecheck, offline Vite build, Stage 1 cosmology, journey, info-card and HUD unit fixtures passed. Build warnings were the large Vite chunk, CJS import-meta warning in the existing journey harness, and native WindowsBase and DPI project warnings. |

The full before-edit V17 replay exactly matched the accepted receipt. The final Stage 2 replay also matched the accepted receipt exactly. It covered 250 unique destinations, 498 directed legs, 2,573 reconstructions (1,876 spatial), 14 high-total cases and the 10,000-trip check. Earth is first and Hercules A remains the turnaround at token 176. Route and jump IDs, the 290,084 s midpoint timing, and final checkpoint match the accepted reference. The accurate sum of the original V17 legs is **2.0363692228687987e24 km**. Final V17 replay receipt (`stage2-final-replay/cycle-result.json`).

### Performance

Checkpoint measurements use the accepted parser source, Stage 2 in V17 mode, and the recalibrated parser on three identical small replay routes. Deep points use the same presentation centres. Median times are from five measured batches of 3,000 operations after two warmup batches. These process-local microbenchmarks exclude disk and browser storage.

| Checkpoint | Parse us, accepted / Stage 2 V17 / recalibrated | JSON us, accepted / Stage 2 V17 / recalibrated | Bytes |
| --- | --- | --- | --- |
| Earth | 2.75 / 2.51 / 2.96 | 0.94 / 0.92 / 1.25 | 600 / 600 / 663 |
| Moon cruise | 3.73 / 3.95 / 4.58 | 1.80 / 1.77 / 2.12 | 1,089 / 1,089 / 1,141 |
| J0313-1806 cruise | 5.50 / 5.86 / 4.42 | 1.89 / 1.93 / 1.97 | 1,157 / 1,157 / 1,215 |

The recalibrated route uses its explicit fixture registry instead of the legacy landmark lookup. The numbers measure each complete parser path and do not isolate every individual check. Raw checkpoint benchmark (`stage2-checkpoint-benchmark.json`).

For the windowed WebView2 comparison, each bundle restored the same archived V17 observation at each destination in a fresh profile. After 3 s of warmup, the fixture recorded 240 animation callbacks and grouped callbacks with one or more WebGL2 draw submissions. This produced 39-40 submitted-frame intervals per case and a single JavaScript heap sample. It measures submission cadence and JS heap, with no claim about GPU duration, total process memory or panorama headroom.

| Encounter | Submitted-frame p95, accepted / Stage 2 | JS heap MiB, accepted / Stage 2 |
| --- | --- | --- |
| Arrokoth | 33.4 / 33.4 ms | 136.49 / 136.46 |
| Luhman 16 | 33.4 / 33.4 ms | 128.48 / 128.33 |
| J0313-1806 | 33.4 / 33.4 ms | 117.42 / 117.57 |

All medians were 33.3 ms, and the worst recorded gap was 33.5 ms. Side-by-side capture inspection found matching framing and card composition in the three samples. The measured sessions use the V17 route and do not establish rendering performance for a future calibrated app. Native frame benchmark (`stage2-native-rendered-benchmark.json`) / Windowed comparison (`stage2-windowed-comparison.png`).

## Lifecycle and Stage 3

The original V17 metric is implicit in its existing key `the-reach:journey:v17`. The development key embeds its route ID and version and the explicit `reach-comoving-chord-v1` metric. A new isolated route starts at zero with its own history, while a mismatch blocks restoration and the writer's inspection gate. Native Reset Trip remains scoped to the V17 marker and key. The recalibrated metric has no production lifecycle selector. Authorizing a new production itinerary, key, reset contract and start event remains an owner decision.

Proposed Stage 3 begins with a source-vetted pilot for the five Stage 1 destinations. Reconcile epochs and origins, connect approved scientific positions to route chords, and validate local systems, both lens distances, host proxies and representative extent semantics. Check approaches and calibrated checkpoint restoration with isolated host playback before considering any production lifecycle change. Recompute the same 498 directed edges with no order or timing change. S01/S02/S07 adoption, S03 host-member geometry, S04/S05 host/panorama validation with calibrated scenes, and the remaining Audit 01 destination findings stay open. Rendering at the observable horizon, panorama continuity, weak-GPU performance and a full production migration are outside these results.

## Exact Stage 2 file inventory

| Repository | Files |
| --- | --- |
| Universe, added | `src/reach/ReachNavigation.ts`, `src/reach/ReachDistanceAccumulator.ts`, `scripts/test-reach-navigation-persistence.mjs` |
| Universe, modified | `src/reach/ReachDestinations.ts`, `src/reach/ReachOdometer.ts`, `src/reach/ReachVoyageDirector.ts`, `src/reach/JourneyState.ts` |
| Screensaver, modified | `Persistence/JourneyReset.cs`, `Persistence/JourneyResetSelfTest.cs`, `development/REACH-DEVELOPMENT-ROADMAP.md` |
| Screensaver, added | `development/REACH-V17-REMEDIATION-01-STAGE-2.md` |

The route source, scene data and durations retain the accepted V17 definitions. No installation, reset of production history, or Git write was performed. Stage 3 and any production transition wait for owner and Aster review.
