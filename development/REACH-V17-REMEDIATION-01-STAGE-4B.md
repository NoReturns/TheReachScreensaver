# Reach V17 Remediation 01, Stage 4B

December 8, 2026. Isolated development checkpoint for owner and Aster review. The catalogue contains 94 newly sourced waypoints, including eight provisional selections. Fourteen in-scope destinations have unresolved scientific placements and still use the V17 compatibility model for shadow mileage.

## Starting state and isolation

Both checkouts started clean. Each current revision differed from the accepted checkpoint only in its owner-authored `AGENTS.md`.

| Repository | Aster's accepted implementation | Starting HEAD including guidance |
|---|---|---|
| Universe | `f0146811ded2773eadb828eb5d8e052461ebbab4` | `85fde52eba1b26a8433d99d7183b4c3e1625671f` |
| Screensaver | `ab15830821352c1ceb2760b5a4d58daf881349b3` | `9afae1c863acd49147594d44a3348723b308c240` |

The Universe changes live in a disposable checkout copy based on the newer revision. The Screensaver repository contains the launcher compatibility change and this documentation. The isolated WebView2 host uses its own development origin and test profiles. A version 3 development journey key preserves the version 1 and 2 keys and rejects their active chords. The production route retains its V17 key and timeline. [Isolated changes](../artifacts/v17-remediation-stage4b/Universe-stage4b.patch).

## Complete scope and scientific data

The classification reviewed all 250 destinations in outbound order. Six dedicated lenses and Cygnus X-1, Slug Nebula, AT2022cmc and J0313-1806 carry their accepted records. The 108 Stage 4B candidates cover whole galaxies, extended sources and observed transients, including transients in nearby resolved galaxies. Ordinary host members, individual stars and binaries, Galactic structures, and Solar System navigation remain separate assignments. The complete register gives a reason and status for each stop. The scientific inventory gives before and after coordinates and distances, named waypoint, formal or adopted uncertainty, measurement class and source links for every newly implemented record. [All 250 stops](../artifacts/v17-remediation-stage4b/scope-register.md) / [Before-and-after scientific inventory](../artifacts/v17-remediation-stage4b/scientific-inventory.md).

Twenty-four V17 waypoints already fall within the selected formal radial interval and within 10 arcseconds of the selected direction, including the Large Magellanic Cloud, Pictor A and M87. The angular threshold is an audit comparison tolerance. The list uses only records with a reported radial interval, so entries with missing formal errors receive no conclusion from this check. All new records use the adopted source values even where V17 already agrees at that precision. [Per-record agreement](../artifacts/v17-remediation-stage4b/source-agreement.csv).

The Stage 1 flat Lambda-CDM model uses H0 = 70 km/s/Mpc and matter density 0.30. Redshift-derived radii are present-epoch comoving distances. Light travel remains a separate observational quantity. Empirical measurements enter at their published scale with the local-distance convention. The conventions keep the observed object at a fixed Earth-observation epoch while its encounter animation runs locally. Adopted coordinates use ICRS-oriented J2000 axes. Published redshifts retain the reported frame where available. Formal spectral uncertainty and an adopted peculiar-velocity sensitivity scale are stored separately. For nearby systems, the 300 km/s scale is a sensitivity assumption, equivalent to about 4.3 Mpc at small redshift. The 575 and 1,400 km/s cluster dispersion entries represent member dynamics. Neither is a formal error on the spectrum or distance to an individual member. CF4 intervals propagate reported modulus errors and omit common distance-scale systematics. [Hogg distance conventions](https://arxiv.org/abs/astro-ph/9905116) / [Cosmicflows-4 individual distance catalogue](https://edd.ifa.hawaii.edu/catalogs/).

| Planning batch | New waypoints | Result |
|---|--:|---|
| AGN, transients and compact sources | 22 | Optical, radio and event sightlines with explicit host proxies. SN 1987A and SN 1993J use published source-specific geometric estimates. AT2017gfo uses the more precise NGC 4993 SBF proxy while retaining its own optical position. |
| Radio galaxies, jets and interacting systems | 17 | Core or named galaxy member anchors. Associated cores, companion galaxies and radio features retain separate identity and unknown line-of-sight depth. Hercules A uses the 3C 348 core and z=0.1549 +/- 0.0001 while retaining its permanent turnaround at token 176. |
| Galaxies, groups and clusters | 50 | Source-vetted individual empirical distances where available, including the M106 maser and Magellanic Cloud eclipsing binaries. Cluster merger fields preserve the published whole-system or catalogue pointing. |
| Extended gas and cosmic structure | 5 | Survey-fit Boötes, Sloan's A1773 representative member, and ring or gas-field waypoints with explicit distance carriers. Quipu stays unresolved. |

### Representative decisions and residual uncertainty

- **Sloan Great Wall.** Abell 1773 is the most massive reported cluster in the high-density SCl 027 core. Its measured direction and redshift identify a reproducible member within the wall. This choice represents one rich core within a multi-supercluster complex. A1650 would represent a different core. A luminosity-weighted centroid would depend on the selected SDSS membership and reconstruction. The commonly quoted wall length is a selected comoving extent. [Core membership and alternatives](https://doi.org/10.1051/0004-6361/201628567) / [Abell coordinates and redshift](https://academic.oup.com/view-large/48666536).
- **Boötes Void.** The adopted ICRS direction is the catalogue conversion of the Kirshner survey-fit centre. The approximate survey recession coordinate is 15,500 km/s. The historical 62 Mpc fitted radius is stored as model extent with provenance. Changing the density threshold or model would produce a different boundary and potentially a different fitted centre. [Kirshner et al. survey](https://articles.adsabs.harvard.edu/pdf/1987ApJ...314..493K).
- **Quipu.** CLASSIX identifies 68 member clusters, a member-redshift span of 0.027 to 0.065 and an end-to-end extent of about 428 Mpc in the study reconstruction. The survey selection shell is 0.03 to 0.06. A named cluster near the junction of the branches, an unweighted member medoid, and a selection-corrected density centroid represent different visits. A single aperture or closest boundary has no support as the whole structure's centre. Selecting a member requires checking the intended view against the source reconstruction. [Discovery and reconstruction](https://doi.org/10.1051/0004-6361/202453582) / [CLASSIX cluster table](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/A%2BA/695/A59).
- **NGC 3314.** The overlapping foreground A galaxy is the waypoint. The background B nucleus and its independent spectroscopic recession remain distinct. Their velocity difference and projected sky overlap do not provide a precise line-of-sight physical separation, especially near Hydra. [Spectroscopy](https://doi.org/10.1086/131503) / [Hydra substructure](https://doi.org/10.1051/0004-6361/202243412).
- **NGC 1052-DF2.** The provisional TRGB estimate uses 21.7 +/- 1.2 Mpc. A globular-cluster velocity-dispersion calibration gives 16.2 +/- 1.3 Mpc statistical and depends on the cluster relation. Both inform the uncertainty assessment. [Recent TRGB summary](https://arxiv.org/abs/2606.05144) / [Competing measurement](https://doi.org/10.1051/0004-6361/202452446).
- **Other unresolved decisions.** The Magellanic Stream needs a measured sightline tied to the depicted trailing segment. The Virgo H-alpha Bridge needs the chosen filament field matched to the M86-NGC 4438 map. Cloud-9 needs an independently constrained radius or owner acceptance of the M94 proxy. RBH-1 needs a published pointing for the actual subject in the authored field. Circinus has conflicting nearby empirical estimates and the nuclear maser mapping alone cannot supply a geometric distance. NGC 4522 needs a decision on Virgo as a radial proxy. Markarian's Chain needs a named member or documented field. NGC 4532/DDO 137 needs a choice between the galaxy pair and the larger H I tail, with distances spanning multiple studies. Stephan's Quintet needs a named physical-group member and separate treatment of foreground NGC 7320. AM 0644-741 and NGC 4650A need a verified convention and empirical or flow-corrected radial evidence. Arp 194 needs physical-pair and interloper cross-identification. Taffy needs a selected galaxy nucleus or measured bridge field. These cases have no calibrated runtime record. [Scope register and decisions](../artifacts/v17-remediation-stage4b/scope-register.md).

## Catalogue and card integration

`ReachDeepTransients.ts`, `ReachDeepRadioGalaxies.ts`, `ReachNearbyGalaxies.ts`, `ReachCosmicflowsGalaxies.ts` and `ReachDeepStructures.ts` group the typed scientific records. `ReachDeepCatalogue.ts` validates the expected coverage and explicit unresolved set. A missing required waypoint throws before using the compatibility resolver. `ReachPilotAstronomy.ts` shares the typed anchor construction with Stage 4A. `ReachPilotRoute.ts` binds version 3 to the Stage 4B catalogue behind the existing development gate. `ReachAstronomicalDistance.ts` names reference orientation, survey-model observations, velocity sensitivity and associated objects. Scene geometry, shapes, camera and pacing tables receive no scientific radius inputs.

`main.ts` passes the new rows through the existing scientific information-card path. `UI.ts` removes the legacy Sun-distance row for a card with scientific distances, while preserving its other galaxy metadata. Cards distinguish navigation, light travel, measurement intervals, provisional values and the named host or field. Remaining discovery captions and attribution use their existing source. The native development launcher's fixed ten-token list was removed. The selected isolated bundle validates the requested token against its catalogue.

## Validation

- Stage 1 astronomy and units passed 55 independent cosmology values, 49 unit pairs and malformed inputs.
- Stage 2 passed precision and numerical horizon checks, 100,000-trip accumulation and 24 live restoration cases in both directions.
- Accepted Stage 4A regression passed 113 paired camera/restore cases. Stage 3 controls and all six lens encounters retained their component records and card output.
- The card suite passed 300 repeated updates per metric on every new record, all 250 original distance entries, authored metadata precedence and mutation checks.
- Automated journey and host destination-jump fixtures passed, including panorama publication for one through four views. The native display self-test also passed all four layouts and missing-registration rejection. The PowerShell launcher parsed successfully.
- Typecheck and the offline package build passed. Vite retained its large-chunk warning.
- Complete V17 replay matched the accepted receipt. It reproduced 250 unique destinations, 498 directed legs, 2,573 restored checkpoints, 14 high-mileage fixtures and 10,000 accumulated round trips. It preserved route order, token identities, original pacing, the 290,084-second midpoint and `2.0363692228687987e24 km` of original round-trip mileage. [Replay receipt](../artifacts/v17-remediation-stage4b/v17-replay/cycle-result.json).

### Frozen-epoch mileage

The ordered shadow comparison covers 498 edges at JD 2461378.0, December 3, 2026 at 12:00 UTC. Both legs between the same fixed endpoints are compared at the same epoch. Real replay checkpoints still record their own departure JDs.

| Measure | Stage 4B result |
|---|---:|
| Catalogue destinations, including accepted controls and provisional records | 104 |
| Verified numerically unchanged new waypoints at relative vector tolerance 1e-12 | 0 |
| Legacy destinations, including 14 unresolved | 146 |
| Fully calibrated, mixed, legacy directed edges | 164 / 86 / 248 |
| Outbound | 1.455751935039404e24 km |
| Inbound | 1.455751935039404e24 km |
| Provisional round trip | 2.911503870078808e24 km |
| Change from V17 | +8.751346472100092e23 km (+42.9752%) |
| Change from Stage 4A | +7.968885421959419e21 km (+0.27445%) |

The largest increase against V17 is J0313-1806 to Bullet Cluster at +1.4761257690503226e23 km. The largest decrease is AT2022cmc to 3C 279 at -5.314879193138315e21 km. Relative to Stage 4A, SDSS J1531+3414 to 3C 273 increases most at +4.6003320815043645e21 km. AT2022cmc to 3C 279 again decreases most, by -4.7085235776785775e21 km. The reciprocal directed edges have the same changes at this reference epoch. [All 498 edges in route order](../artifacts/v17-remediation-stage4b/shadow-498-edges.csv) / [Full-precision vectors and chords](../artifacts/v17-remediation-stage4b/shadow.json).

- Route SHA-256 `e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42`.
- Jump SHA-256 `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265`.
- Earth starts the trip. Hercules A remains the terminal outbound stop at token 176.

### Independent expectations and restoration

The comparison uses independent composite Simpson integration in log(1+z), a separate equatorial/ecliptic rotation and an independently checked Euclidean norm for every calibrated or mixed edge. Source-specific literals check the Hercules A, AT2022tsd, AT2017gfo, M106 and Boötes inputs. Coverage includes direct and host-proxy placements, ICRS range rejection, invalid velocity sensitivity, wrong lens plane, incorrect metric and checkpoint versions, and materially altered active chords. Missing required catalogue entries fail closed.

A separate Python check used midpoint integration with Richardson extrapolation. It reproduced the same total, with maximum relative errors of 1.94e-9 in the rotated vectors, 2.58e-14 in light-travel distance and 3.05e-16 on affected chords. [Independent numerical receipt](../artifacts/v17-remediation-stage4b/independent-numeric.json).

The accelerated harness passed 650 paired V17 and calibrated restorations with zero rejected valid fixtures. It covered cruise, observe and departure in both directions wherever the itinerary provides them, including cruise into the turnaround and outbound-from-turnaround continuation on the inbound itinerary. Restored poses matched V17, and calibrated checkpoints were reserialized, parsed and continued. The fixture body resolver uses the currently mounted world when reopening local stellar frames. It had initially missed the WOH G64 body after leaving N49. The production resolver already checks known route star systems by body ID. [Restoration fixtures](../artifacts/v17-remediation-stage4b/paired.json) / [Numerical and presentation state](../artifacts/v17-remediation-stage4b/precision.json).

## Visual and performance evidence

### Matched captures and native restoration

The windowed WebView2 gallery contains 94 principal observation pairs and 12 additional approach or departure pairs. All pairs share exact camera state, simulation JD and phase elapsed time. The observation cards fit the same 608 px maximum height on the 1280 by 720 viewport. Abell 1367's orphan cloud has the largest measured card height increase because its new rows separately describe two distance metrics, the representative field and its cluster proxy. Existing descriptions and authored scene frames remain visible in the captured examples. The isolates render the same historical appearance and geometry, including the foreground and background visual components of NGC 3314. The new scientific depth values change the cumulative mileage. [Native capture gallery](../artifacts/v17-remediation-stage4b/captures/index.md).

Two native WebView2 profiles reopened from disk after an isolated host restart. The first restored Hercules A's inbound observation after turnaround. The second restored an active outbound approach to the Abell 1367 cloud with the calibrated chord. Both verified that the previous v1 and v2 development storage keys persisted. The phase evidence and startup reads come from the native version 3 route. [Native restart receipt](../artifacts/v17-remediation-stage4b/native-resume.json).

### Performance and resource preparation

Direct observation restores supplied static composition and card evidence without preparation lead time. The accelerated performance fixture permitted a 20-second approach. Continuous samples used the 240-second lower bound of the production interstellar cruise range, with the same timing draw in each metric. Hercules A exercises an authored radio point layer and M106 exercises the modelled galaxy and its card. These are windowed submission intervals on the test machine.

| Continuous approach | V17 FPS | Stage 4B FPS | V17 p99 / max gap | Stage 4B p99 / max gap |
|---|---:|---:|---:|---:|
| Hercules A | 29.996 | 30.000 | 35.2 / 78.6 ms | 35.2 / 41.1 ms |
| M106 | 30.000 | 30.000 | 35.2 / 62.9 ms | 35.2 / 65.0 ms |

Hercules A's ordinary shader preparation completed in 255.4 ms in V17 and 254.0 ms in Stage 4B, approximately 239.7 seconds before observation. The more instrumented accelerated pair recorded actual first point-layer draw. Preparation preceded that draw by 16.33 seconds in both metrics. The ordinary trace compared completion with the observation handoff, and the accelerated trace verified completion against the first point-layer draw. The M106 fixture invoked no authored encounter-program preparation. The M106 peak gap occurred at about 136.4 seconds in both metrics. Both samples sustained the 30 FPS target by mean submission rate. Physical fullscreen and sustained panorama performance remain outside this checkpoint. [Raw native timings](../artifacts/v17-remediation-stage4b/native-performance.jsonl) / [Timing and preparation summary](../artifacts/v17-remediation-stage4b/native-performance-summary.json).

## Protected state

The before and after read-only fingerprints matched for all 11,981 files examined. All 105 installed V17 entries and both copies of the V15 and V16 rollback payloads matched their accepted manifests. The rollback counts were 102 entries per V15 copy and 105 entries per V16 copy.

All nine earlier journey keys retained the same content hashes and sequences. The populated V17 production journey stayed at sequence 36,125 throughout the recorded before/after checks, so no ordinary production advancement was observed during this interval. The Windows screensaver selection, activation, 300-second timeout and secure-resume values matched preflight. Both guidance files retained their starting hashes. The Universe production checkout stayed clean and both Git HEADs stayed at the newer guidance revisions. Tests ran in isolated development profiles. [Starting revisions and guidance fingerprints](../artifacts/v17-remediation-stage4b/repositories-before.json) / [Protected-state comparison](../artifacts/v17-remediation-stage4b/protected-state.json) / [Installed and rollback verification](../artifacts/v17-remediation-stage4b/manifests-after.json).

## Remaining Audit 01 work and proposed Stage 4C

S01, S07 and S08 are implemented for the migrated encounters in the development catalogue. The unresolved and provisional entries and legacy stops keep the route-wide result provisional. S02 retains the prior six-lens decision. S04 and S05 retain the development precision and versioned restore contract. A production lifecycle still requires its own authorization and history policy. S03 galaxy-member depth and S06 North-through-East presentation conventions remain separate. S09 wider unit/rounding cleanup, S11 nearby stellar astrometry, and S12 Solar System ephemerides remain open. S10 presentation separation is exercised by matched cameras and renderer-owned scene inputs. D02 remains covered by the accepted Cygnus X-1 control. D09 remains covered by the Dragon Arc lens and source records. D05 and D13 have isolated catalogue corrections here. D14 has scoped empirical-distance updates. D01, D03, D04, D06, D07, D08, D10, D11, D12, D15 and D16 require further work in their applicable packages. The shared `BlackHolePass` finding remains with the existing renderer maintenance follow-up. [Audit 01 findings and work packages](REACH-V17-AUDIT-01-ASTRONOMICAL-INTEGRITY.md).

Proposed Stage 4C covers measured individual stellar and binary distances and reference epochs, with proper-motion handling wherever it materially changes the observed direction. Keep ordinary galaxy-member depth, local structure anchors and Solar System ephemerides in their separately authorized assignments. Carry the Stage 4B waypoint alternatives into Aster review before expanding the catalogue or adopting a production lifecycle.
