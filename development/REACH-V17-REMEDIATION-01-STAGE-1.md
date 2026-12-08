# Reach V17 Stage 1 - cosmological foundation

Directive ASTER-REACH-V17-REMEDIATION-01. December 8, 2026.
Status: implemented in development and awaiting owner and Aster review.

Local evidence is identified by its filename or relative path within the retained stage evidence folders. These artifacts are held outside Git.

## Baseline and production protection

| Check | Result |
| --- | --- |
| Universe | HEAD `17e46162ed85c23447ac59ea3ffe9a57dc7692b2`. Initially only the owner's unstaged `AGENTS.md` change. |
| Screensaver | HEAD `0e854fc103cddd8e667457f534af3b863c5d030a`. Initially only the owner's unstaged `AGENTS.md` change. |
| Owner changes | Both `AGENTS.md` hashes still match the initial read and the Audit 03 record. Both Git indexes are empty. |
| Route | 250 unique destinations and tokens with identical ID sets. Earth starts the voyage and Hoag's Object precedes the permanent turnaround, Hercules A at token 176. There are 249 outbound and 249 reverse legs. |
| Route and jump SHA-256 | `e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42` and `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265`. Input is each ordered ID array serialized as UTF-8 JSON. |
| Audited mileage | Before the edit, the V17 director's frozen-epoch chord sum at JD 2461378 (2026-12-03 12:00 UTC) reproduced **2.0363692228687987e24 km**, about 215.245 billion ly. The after-edit frozen-epoch replay returned the same value. The accepted accelerated replay's accurate sum matches it and its final saved-value calculation is `2.036369222868799e24 km`. |
| Installed V17 | All 105 payload entries verified against the installed manifest, whose SHA-256 remains `254D92D7C824E0B4E07ACFCFA6D112F83BE4FA1902BC1E2C6EA9EA6DE4F37BD9`. The EXE and SCR both match the accepted binary hash `161C5D689BC795CDDE6DBD0A99BCDBB1A77730D6C6066BC0DC5D922437239EB5`. The Windows selection and activation settings matched the closeout receipt. No pending upgrade record or staging folder was present. |
| Recovery | Both V16 rollback folders verified all 105 recovery-manifest entries each. Both V15 rollback folders also verified all 102 entries each. The recovery helper and receipt are present. The archived V16 sequence 34295 JSON and raw value match the installation report's two SHA-256 values. |
| Checkpoint safety | Reviewed `ReachVoyageDirector.capture`, `main.ts` store creation and save path, `JourneyState.parseReachJourney` and `inspectReachJourneyStore`, and the host's `JourneyReset.IsFreshCheckpoint` and primary-display confirmation. V17 still uses its versioned key and separate history. Invalid existing state disables writes through the inspection gate. Live journey storage was outside the verification scope. |

The owner accepted V17's staged scenes and Aster accepted the installation on December 5. The roadmap records Audit 01 acceptance and Audit 03 and 04 documentation closeout. The Stage 1 directive supplies the approved navigation convention and observational policy. Public labels, final plane and proxy choices, and saved-mileage policy still need review. [Roadmap](REACH-DEVELOPMENT-ROADMAP.md) / [V17 installation](REACH-V17-INSTALLATION-RESULTS.md) / [Remediation plan](REACH-V17-AUDIT-01-REMEDIATION-PLAN.md).

## Implementation

| File | Responsibility |
| --- | --- |
| Universe `src/reach/ReachDistanceUnits.ts` | A typed value and unit for km, AU, ly, pc, kpc, Mpc and Gpc. One checked converter for the new records. It reuses the core physical constants and derives the nominal parsec and Julian light-year. The existing rounded rendering constants continue to serve V17's catalogue and HUD paths. |
| Universe `src/reach/ReachCosmology.ts` | One versioned flat Lambda-CDM model and one quadrature routine for present-epoch radial comoving distance, lookback time, light-travel distance, luminosity distance and angular-diameter distance. |
| Universe `src/reach/ReachAstronomicalDistance.ts` | Discriminated measured-distance and redshift records with method, reference, measured subject, frame, optional uncertainty and explicit direct/proxy status. An encounter can choose a named lens or source plane, or a named representative waypoint with independent physical extent, projected separation and radial range metadata. `resolveReachDistance` exposes the applicable measures. `reachNavigationAnchor` applies the existing ICRF direction transform and returns an origin-labelled, double-precision km point with no camera or scene inputs. |
| Universe `scripts/test-reach-astronomical-distance.mjs` | Frozen numerical reference table, unit coverage, invalid/boundary cases and five isolated destination fixtures. |
| Screensaver `development/REACH-V17-REMEDIATION-01-STAGE-1.md` | This implementation and validation record. |
| Screensaver `development/REACH-DEVELOPMENT-ROADMAP.md` | Stage 1 progress and next review gate. |

Stage 1 keeps the typed model out of the live route, renderer, UI and checkpoint schema. Today the route's `ReachVoyageDirector.destinationPosition` and `makeLeg` use the Catalogue, Universe and Solar ephemeris inputs that feed existing encounters. `ReachEarthDistance` and the UI provide display strings independently. The new API supplies a science-side boundary for later consumers. Its position axes match scene orientation, while its labelled geocentric, heliocentric or barycentric origin requires explicit reconciliation with the voyage's Sun-relative frame. Solar System positions still resolve dynamically through their ephemerides. The record has no playback clock, image, scene scale, or camera fields. Earth-observed imagery and authored local animation continue through their existing paths.

### Scientific conventions

The model uses H0 = 70 km/s/Mpc, matter density 0.30, cosmological constant density 0.70, spatial flatness, and a0 = 1. It omits radiation as specified by Audit 01. Radial comoving distance is the present-epoch navigation radius. The observation measures are separately labelled. Light-travel distance is c times lookback time. Luminosity and angular-diameter distances are available to photometry and angular-scale consumers. Measured nearby distances retain their stated frame, source and bounds and skip cosmology. A background-source redshift or host distance can enter a waypoint only through an explicitly selected component or a named proxy. [Hogg, Distance measures in cosmology](https://arxiv.org/abs/astro-ph/9905116) / [IAU 2015 resolutions and parsec definition](https://www.iau.org/static/resolutions/IAU2015_English.pdf).

The integrals use adaptive Simpson quadrature in the square root of the scale factor, with an absolute integral tolerance of 1e-13 in normalized coordinates and a bounded recursion depth. This smooths the large-redshift integrands and avoids cancellation for small positive redshifts. There is no radiation-era accuracy claim. Numerical checks at z = 1,100 and 1,000,000 stress the specified matter-plus-Lambda model. Published redshifts used in the fixtures retain their stated provenance and any reference-frame ambiguity.

### Numerical validation

Expected values were generated independently in Python using composite 8-point Gauss-Legendre quadrature over 128 panels in `w = log(1+z)` and compensated summation. Doubling the reference panel count changed the measures by at most 2.22e-16 relative. A separate closed-form lookback calculation agreed within 5.55e-16 relative at the tabulated positive redshifts above 1e-12. The TypeScript integration uses a different variable and quadrature method. The fixtures require exact zero at z = 0 and relative error at most **2e-12** for nonzero measures. The maximum error across 55 checks was **1.11e-15**. The rounding below is for reporting. The fixture retains the reference digits. Independent fixture generator (`reference-cosmology-fixtures.py`).

| Redshift | Lookback Gyr | Light travel Mpc | Comoving Mpc | Luminosity Mpc | Angular diameter Mpc |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 0 | 0 |
| 0.1549 | 1.941360 | 595.223822 | 639.641316 | 738.721756 | 553.849958 |
| 0.375 | 4.076453 | 1249.846276 | 1464.163764 | 2013.225175 | 1064.846374 |
| 0.444 | 4.627687 | 1418.855339 | 1702.295546 | 2458.114768 | 1178.875032 |
| 1.19325 | 8.408553 | 2578.074141 | 3748.754723 | 8221.956297 | 1709.223628 |
| 2.2824 | 10.638555 | 3261.795898 | 5562.746877 | 18259.160349 | 1694.719375 |
| 7.6423 | 12.798192 | 3923.943361 | 8836.602833 | 76368.572662 | 1022.482769 |

Additional redshift fixtures cover 1e-12, the Horseshoe source z = 2.379, z = 1,100 and z = 1,000,000. Tests also cover all 49 unit pairs, negative and non-finite inputs, unsupported units, numeric overflow and conversion underflow, small positive and very large finite redshifts, invalid sightlines, and invalid uncertainty or measurement bounds.

### Isolated destination results

V17 values below are audited model radii. Stage 1 values are development fixtures only. [Destination inventory](REACH-V17-AUDIT-01-DESTINATION-INVENTORY.md).

| Destination | V17 model radius | Stage 1 fixture |
| --- | ---: | --- |
| Slug Nebula | 10.633 Gly | 18.143 Gly navigates to the representative UM 287 field using its CO redshift as an explicit proxy. Light travel is 10.639 Gly. Synthetic extent, projected separation and radial range leave the waypoint fixed. Nebular line-of-sight depth remains unresolved. [CO measurements](https://openaccess.inaf.it/server/api/core/bitstreams/5649a212-950c-413c-bf5b-5394f7c9a798/content) |
| AT2022cmc | 12.296 Gly | 12.227 Gly comoving and 8.409 Gly light travel. The measured transient sightline and the observed event remain the fixture's subjects. [Andreoni et al.](https://arxiv.org/abs/2211.16530) |
| Cosmic Horseshoe | 4.628 Gly | 5.552 Gly foreground and 18.536 Gly background comoving on a shared fixture sightline. Light travel is 4.628 and 10.757 Gly, respectively. The fixture selects the foreground lens by default, preserving encounter identity. Explicit source-plane selection changes the radius under the same destination ID. [Belokurov et al.](https://arxiv.org/abs/0706.2326) |
| Cygnus X-1 | 1,941 ly | 2.22 kpc (about 7,241 ly), with asymmetric measurement bounds of 2.05 to 2.40 kpc. The test verifies the measured-distance path and labels its astrometric fixture barycentric. The production binary origin and local orbital motion were outside the fixture. [Miller-Jones et al.](https://arxiv.org/abs/2102.09091) |
| J0313-1806 | 12.799 Gly | 28.821 Gly comoving and 12.798 Gly light travel, using the host [C II] redshift as provenance for the quasar's distance. The record contains no evolution of the observed source. [Wang et al.](https://arxiv.org/abs/2101.03179) |

### Regression results

- TypeScript typecheck passed before and after the additions.
- The existing journey, info card, and HUD unit scripts passed before and after the additions. The journey script emits its existing Rolldown `EMPTY_IMPORT_META` warning in the CJS harness.
- A frozen-epoch run against current source matched the audited distance and both route hashes before and after the additions. The before-edit full replay was started before source changes, and the after-edit replay was run against the accepted V17 integration receipt. Both full runs passed 498 directed legs, 2,573 checkpoint restorations (1,876 spatial), the 14 high-total cases, the 10,000-trip check, and versioned storage protections. The after-edit run exactly matched the receipt fields checked by the existing harness, including every leg, the final odometer, and the 290,084 s midpoint timing. After-edit replay receipt (`post-stage1-replay/cycle-result.json`).
- A parser probe used both directions of the archived test replay's J0313 observation, cruise and departure states, with synthetic pose substitutions. Both directions passed the expected accept/reject assertions. Frozen-epoch diagnostic (`v17-frozen-baseline.mjs`) / Checkpoint envelope probe (`v17-checkpoint-envelope-probe.mjs`).

## Coordinate and checkpoint risks

**Proven by code and the parser probe.** V17 selects strict per-component camera and cruise-start limits of 1e21, 1e23 or 2e23 km by itinerary and selected IDs. The J0313-1806 fixture radius is **2.727e23 km**, with components approximately **(+1.720, -1.549, -1.442)e23 km**. They fit the current V17 maximum individually. The same radius on one axis and an opposite-side offset were rejected. A synthetic opposite-side **5.453e23 km** chord still passes the scalar leg test. The per-leg cap is 1e25 km. The cumulative cap scales with round trips and stop count. A positive scalar cap check therefore cannot certify pose restoration.

**Proven by code and the parser probe.** Point-target departure offsets and end radii, and cruise end distances, also have a separate, stricter envelope. The default is 1e21 km, with selected exceptions of 3e21, 3e22 and 4e22 km. The J0313 probe confirmed that values immediately below its default pass, while equality fails. The probe tests parser acceptance using valid V17 states with selected fields substituted. It does not establish live camera reconstruction or rendering over the recalibrated route.

**Proven by code and numeric format.** Legacy catalogue `Float32Array` coordinates lose precision at Gpc scales. Double-precision absolute km offsets also lose small increments at large origins, and the cumulative V17 scalar has an ULP of approximately 2.68e8 km at the first round trip. A subsequent Earth-Moon-sized increment can round away. Future route adoption needs a common origin and a relative-offset strategy. Persistence changes require owner approval and write/read/rebuild/continue tests in both directions, including isolated host reset confirmation if the storage contract changes.

## Open findings and Stage 2 proposal

S01's foundation is implemented in isolation. Mixed distance conventions in the live V17 route remain open. S02 and S07 have representational support, with production plane selections, proxy evidence and extent/card semantics still open. S03 through S06 and S08 through S12 retain their system follow-ups. D01 through D16 remain open as applicable, including the Cygnus X-1 anchor, disputed stellar estimates, cross-identifications, Solar epoch accuracy and unresolved component depths. Timing and animation findings from Audits 03 and 04 are outside this stage. [Audit 01 findings](REACH-V17-AUDIT-01-ASTRONOMICAL-INTEGRITY.md#findings-by-severity).

1. Agree the card labels, uncertainty and proxy wording, and which observed component each lensed or extended encounter visits. Review the fixture choices of a foreground Horseshoe anchor and a representative UM 287 field before adopting them.
2. Prototype a small isolated navigation/catalogue adapter for the five audited cases. Resolve common origins and local offsets independently of composed shots. Compare both-direction adjacent chords, camera approach, subject identity, and preservation of accepted appearances. Confirm that changing only presentation or extent leaves route geometry fixed.
3. Define and validate the Stage 2 pose and phase envelope before broader migration. Decide whether to retain V17 mileage beside a distinct metric revision, and when any new history starts. Prove restoration and compatible host handling before using recalibrated mileage with a production journey.
4. After the owner and Aster approve wider migration, recompute the same 498 edges in the fixed order. Record Solar epoch sensitivity, accepted proxies and remaining uncertainty before Audit 02 or travel timing uses the new mileage.

### Deviations and review gate

The reference model matches the approved parameters. No scientific deviation required owner review during Stage 1. The plan's production wiring, same-order recalibrated benchmark, and release acceptance depend on Stage 2 decisions. Stage 1 used a separate science conversion at the typed boundary so legacy rounded coefficients keep producing the audited V17 baseline. The test fixtures record a lens-plane and a field-proxy choice for review. Native appearance, installed playback, and restoration with a fully migrated route were outside this stage's validation. No Git write, deployment, reset, or production journey migration was performed. Broader migration, installation, and commits wait for owner and Aster review.
