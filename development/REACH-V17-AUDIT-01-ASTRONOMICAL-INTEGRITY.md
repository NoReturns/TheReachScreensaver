# ASTER-REACH-V17-AUDIT-01 - Astronomical Distance and Coordinate Integrity

Audit date 2026-12-07. [Destination inventory and all 498 directed legs](REACH-V17-AUDIT-01-DESTINATION-INVENTORY.md) / [Remediation plan](REACH-V17-AUDIT-01-REMEDIATION-PLAN.md).

## Executive summary

V17 has the expected 250 unique destinations, 498 directed legs, and Hercules A turnaround. The full source route uses centre-to-centre 3D chords. The audit reproduced a modeled round trip of **2.0363692228687987e24 km (215.245 billion ly)**. That number is internally consistent, but inherits incompatible cosmological radii, foreground and background plane choices, and a few incorrect local anchors. It is a repeatable V17 model result. Route efficiency and travel timing decisions should use a fresh benchmark after the distance policy and route-consuming corrections are accepted.

The largest systemic problem is the separation between the card, the scene position and the route. The Slug Nebula uses approximately its photon-travel distance as a Cartesian radius. AT2022cmc uses approximately present-epoch comoving radius while its card reports light-travel distance. The Cosmic Horseshoe combines the foreground lens radius with a background source distance on its card. These three cases each require a different correction. Cygnus X-1 is the clearest local distance defect. Its card says 7,200 ly, but the geometric route visits a HYG-based system about 1,941 ly away; the modern radio-astrometric estimate is about 7,240 ly. [Miller-Jones et al. 2021](https://arxiv.org/abs/2102.09091).

The V17 cumulative-checkpoint improvement is effective at current scales. For deep expansion the tighter bottleneck is the parser's position and phase envelope. A coherent comoving map places the already included J0313-1806 at about 28.8 billion ly (2.73e23 km). Its centre components still pass the current bound, but some directions at that radius would fail. Validate flight offsets and restoration alongside the distance policy.

## Verified production baseline

| Check | Result |
|---|---|
| Universe | HEAD and V17 closeout are 17e46162ed85c23447ac59ea3ffe9a57dc7692b2 |
| Screensaver | V17 closeout 0c617a215dd0c9f9813a3df5c8f15cdea2ac8c28 exists directly below HEAD 7c303b02936c3d9076716a12c0adee38a0d37b60. The later commit changes four lines in the roadmap only. |
| Source route | Version 17, Earth first, Hoag's Object penultimate, Hercules A last at outbound position 250 / numeric token 176 |
| Registry | 250 distinct stop IDs and 250 distinct token IDs, identical ID sets. Recomputed route SHA-256 e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42. Recomputed token SHA-256 f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265. Hash input was the UTF-8 JSON array of stable IDs in each order. |
| Directed edges | 249 outbound and 249 inbound, each reverse edge observed, one completed trip and return to Earth in the in-memory director |
| Deployment evidence | V17 production installation and acceptance are documented in the existing installation results. This audit verified production source and release configuration. Installed files and live journey state were outside its validation scope. |

See [roadmap](REACH-DEVELOPMENT-ROADMAP.md), [installation results](REACH-V17-INSTALLATION-RESULTS.md), and [Universe release manifest](/C:/Storage/Universe/scripts/reach-production-release.json).

## Method and coverage

1. Read both repository guides, the development roadmap, Universe README and host source-build guide. Recorded read-only Git status and commit IDs.
2. Evaluated the production route, jump registry, catalogue and actual director's position resolver using the release replay's in-memory bundling path. Loaded bundled HYG positions and production landmark additions. Extracted actual world centres, true model Earth-relative magnitudes, observation-card sources and celestial reference IDs. A fixed ephemeris sample at 2026-12-03 12:00 UTC provides a reproducible moving-body comparison. World state lived in the audit process only.
3. Replayed a complete cycle using three-second test cruises, midpoint bias, and 0.5-second steps. Captured every directed odometer leg and separately summed static epoch vectors with compensated Python summation. The test uses production route and coordinate code with accelerated cruise timing. Production timing and checkpoint reconstruction tests were a separate layer where run.
4. Independently compared each Solar System position to JPL Horizons at matching numeric JD. Beyond the Solar System, resolved external catalogue IDs against SIMBAD, OpenNGC, NED-D and Cosmicflows-4. Used primary literature to resolve high-impact cases, compound identities, lens planes, and competing distance methods. Listed proxy and missing evidence rather than copying a source-data number into the verified column. Reference measurements are retained per row with a link, release or bibcode where available.
5. Recomputed FLRW distances from selected redshifts and compared against V17 component radii, card text and chord lengths. Analytically checked the equatorial/ecliptic transform, Galactic basis and distance units. Inspected checkpoint parser and writer limits without reading the owner's storage. Findings describe code evidence and measured differences independently of rendering quality.

| Coverage | Verified | Partial | Unverified | Total |
|---|---:|---:|---:|---:|
| Solar System (incl. Earth as reference origin) | 49 | 0 | 0 | 49 |
| Beyond the Solar System | 105 | 96 | 0 | 201 |
| All destinations | 154 | 96 | 0 | 250 |

Verified means both dimensions have a defensible independent comparison for the intended target, including a model-dependent redshift conversion where appropriate. It does not mean agreement with V17. Partial covers method conflicts, missing components or dimensions, or distance inferred from host/context without established object-specific depth. Every row has some independent evidence. The partial rows identify which quantities remain independently unverified.

## Distance and coordinate model

| Quantity | Meaning | Proposed Reach use |
|---|---|---|
| Local physical distance | Measured geocentric or barycentric range at a specified epoch, or a nearby static radial distance | Geocentric range for moving objects with epoch or explicit simulated/reference label. For static local objects prefer geometric parallax, masers, eclipsing binaries, standard candles or other appropriate measured distances. A heliocentric static approximation differs from Earth by at most about 1 AU. |
| Redshift z | Observed wavelength ratio minus one, with spectroscopic/photometric provenance and rest-frame metadata | Supplemental observation. Resolve peculiar velocities, source redshift and foreground plane separately. |
| Lookback time | Time elapsed between photon emission and reception in an adopted cosmology | History on cards, in years. |
| Light-travel distance | c times lookback time | Optional labelled Earth-facing card field in light-years. It is useful context when accompanied by its definition and by a present-epoch modeled distance where applicable. |
| Radial comoving distance | Integral of c/H(z) along the line of sight | Adopt as the single redshift-derived radial variable for distant 3D placement in a flat cosmology. Present-epoch proper distance equals it with a0=1. Proper distance at emission is smaller by 1+z. |
| Luminosity distance | Distance inferred from bolometric flux and luminosity, D_L=(1+z)D_C for a flat model | Photometry only. |
| Angular-diameter distance | Projected physical transverse scale per radian, D_A=D_C/(1+z) in a flat model | Angular-size/encounter research. The renderer may apply an explicit visual scale independently. |
| Modeled travel distance | Euclidean chord in the agreed shared flat spatial coordinate model | Compute from typed endpoints. Sum the same chord metric for cumulative distance. Label it modeled. |

For comparison the audit uses flat Lambda-CDM, H0=70 km/s/Mpc, Omega_m=0.30, Omega_Lambda=0.70, Omega_k=0, a0=1, c=299792.458 km/s, with radiation omitted. This is reproducible and matches the parameters in the Horseshoe code comment. Integrate 1/E(z) for comoving length and 1/[(1+z)E(z)] for lookback, where E(z)=sqrt(Omega_m(1+z)^3+Omega_Lambda). A Planck-like alternative changes the numerical answers, including by a few percent for the oldest sources. At low redshift, motion relative to smooth Hubble flow and choice of rest frame may dominate the statistical redshift error. At much higher redshift radiation becomes relevant. Adopt a versioned parameter set and cite a published model before approval. [Hogg](https://arxiv.org/abs/astro-ph/9905116), [Planck 2018 cosmological parameters, published 2020](https://doi.org/10.1051/0004-6361/201833910).

Cards should carry a unitized Earth distance even when redshift or a host name is known. Label the distance metric, physical subject and epoch. For remote local-group members with known host and little independent depth, a host-distance estimate with a stated projected offset is defensible. For cosmological targets lead with present-epoch modeled distance or give two explicitly labelled distances. For a lens stack give both planes, with the selected navigation anchor identifiable. For extended structures show a measured extent or range and the named representative waypoint. Preserve uncertainty without selecting a spurious decimal-heavy point estimate.

### Frames, scales and directional effects

- In Universe, **src/math/frames.ts** converts RA and Dec degrees to an equatorial unit vector, rotates by -23.439291 degrees about X to the J2000 ecliptic frame, and maps (x,y,z) to (x,z,-y). Both transforms have determinant +1. RA 0 degrees, Dec 0 degrees maps to +X. Increasing RA at that point initially moves in the negative scene Z direction, with an ecliptic tilt component. No systemic degree/radian or RA-hours mistake was found. A source RA in hours still must be multiplied by 15 at ingestion.
- **src/galaxy/frames.ts** uses Galactic l/b in radians with an orthonormalized rounded beam towards Galactic zero and approximate Galactic north. Sgr A* and the modeled Milky Way centre share the latter rendering proxy; see D06. **ReachV17Stage4.ts** separately implements a higher-precision basis for the Radcliffe Wave. The V17 derived Galactic columns use the shared approximate basis. The exact official ICRS Galactic rotation should have a single implementation and separate science and rendering inputs.
- **Universe.galaxyPlanePoint** intersects an angular sightline with a rendered disc normal, falls back when the dot product is under 0.12, and clamps depth to 0.8-1.2 times the host-centre distance. Host disc model, position angle, inclination and clamps all influence the actual radial route coordinate. Camera poses, artistic recolouring, scale joins, light enhancement and focus offsets generally only influence the scene and what is seen. The disc projection is an exception because its output is used as a physical world centre. A second exception in meaning is the Milky Way exterior scene, where the navigation landmark is a central proxy and the observation camera is exterior.
- **GalaxyIndex.positions** and **StarCatalog.positions** store float32 parsec coordinates. Procedural encounter rendering uses local zoom, orientation and materials separate from the chord calculation, but the catalogue origin and stored angular surrogates feed rendering, approach heading and odometer together. Host grouping and endpoint offsets can be meaningful even when a global radial estimate is approximate. The route order is authored and fixed, so correcting positions changes inferred leg lengths and headings without autonomously reordering stops.
- Numeric conversions are not a route-wide powers-of-ten problem. AU is 149,597,870.7 km exactly in code. Light-year 9.4607e12 km and parsec 3.0857e13 km differ from standard exact-definition calculations by only a few parts per million. The important mismatches are quantity and epoch semantics. [JPL AU definition](https://ssd.jpl.nasa.gov/faq.html).

## Odometer and voyage assessment

**ReachVoyageDirector.makeLeg** computes at departure from resolved system-local body positions or static parsec vectors, adjusted into the source-system frame. **ReachOdometer.geometricLegKm** shifts both into one Sun-relative frame and takes Euclidean distance. **distanceTravelledKm** credits a fraction of the active chord and the cruise-completion branch of **ReachVoyageDirector.update** adds the whole leg to completedKm. Camera detours, orbiting during a hold, lens light paths and physical flight time are outside the chord. **ReachTiming.travel** chooses bands from the destination's profile and overrides. The published midpoint round trip is 290,084 s of experience (3 days, 8 hours, 34 minutes, 44 seconds), separate from geometric distance.

| Independently checked instrument | Result |
|---|---:|
| Frozen-epoch sum, doubled | 2.0363692228687987e24 km |
| Accelerated director replay, accurate sum | 2.0363692228687987e24 km |
| Director's persisted-value calculation in memory at trip completion | 2.0363692228687990e24 km |
| Sum of absolute radial changes, both directions, for contrast with 3D chords | 118.955 billion ly |
| Longest directed leg | Einstein Zigzag to Infinity Galaxy, about 11.985 billion ly |
| Shortest | Crab Nebula and Crab Pulsar, zero by shared catalogue position |
| Largest absolute outbound/inbound numerical difference | SN 1006 / Cygnus X-1, 2,804,870 km, tiny compared with its 7,765 ly chord |

Frozen and time-varying totals agree at the printed precision because deep legs dominate. Static pairs reverse mathematically. Moving endpoints sample different epochs, and inbound and outbound need not agree; Sun/Parker differed by about 1.73 million km in the accelerated replay. Those diagnostics describe the 0.5 s replay timebase. The inventory contains all leg values and departure JDs. The apparent speed is a rate of credited modeled distance, and a superluminal value is expected from its compression of travel time.

### Capacity and persistence

- **JourneyState.maxCompletedKm** bounds a saved total by (roundTrips+1) x 2 x route stop count x 1e25 km. This removes the old fixed cumulative cut-off. V17 retains a per-leg 1e25 km bound, a 1,000,000-trip limit, finite nonnegative values, exact active endpoint identity checks and a JD range [2,000,000, 3,000,000]. Its active-leg bound is about 88 times the longest current chord. The bound uses a generous envelope, so passing the check does not certify astronomical correctness.
- **parseReachJourney** has per-component camera/cruise offset limits of 1e21, 1e23 or 2e23 km, selected partly by the presence of named IDs. Observation end radii and end distances have separate per-stop rules (default point limit 1e21 km, exceptions to 4e22 km). The comoving J0313-1806 centre's largest component would be about 1.72e23 km, inside the 2e23 km bound. A same-distance axis-aligned waypoint would exceed it, and flight offsets are endpoint differences rather than individual radii. Exact phase acceptance depends on origin and reconstruction. A future route must prove restore for its full envelope in host and renderer.
- The ULP of double-precision completedKm near the first current round trip is about 268 million km (1.79 AU). A subsequent Earth-Moon chord is too small to change that total by direct floating addition. An accumulated total around ten trips has an ULP near 4.29 billion km (28.7 AU). Relative deep-route error in the measured first cycle is negligible. Absolute local increments or progress can disappear from the stored scalar. Float32 coordinate steps near a 4 Gpc catalogue component are about 256 pc (835 ly); a double global kilometre component near 1e23 km has spacing about 16.8 million km (0.112 AU). Reconstructing global endpoints before subtraction loses local precision at remote systems. This is a precision limit, with no evidence of realistic arithmetic overflow on the current route.
- The HUD formatter uses km below 0.01 AU, AU below 1,000 AU, then ly, million ly and billion ly. It formats numerically, with no implicit multiplier problem. Switching units after comparison and rounding can display "1,000,000 LY" or "1,000 million LY" just below a threshold. The formatter returns "0 km" for non-finite or nonpositive input. Out-of-range state should be distinguishable from Earth at zero if new metrics are introduced. The star/galaxy/card helpers separately format ly/kly/Mly and sometimes show stronger precision or inconsistent unit labels.



## Findings by severity

Severity measures consequence. Confidence describes supporting evidence. Confirmed means the stated defect was demonstrated, even if the replacement scientific policy still needs approval. Probable findings retain a specific verification dependency. No Critical issue was demonstrated for the shipped V17 baseline.

**28 distinct findings.** Inventory rows may reference more than one finding.

| Severity | Count |
|---|---:|
| Critical | 0 |
| High | 6 |
| Medium | 18 |
| Low | 2 |
| Informational | 2 |

| Classification | Count |
|---|---:|
| Confirmed defect | 10 |
| Probable defect | 1 |
| Scientific uncertainty | 2 |
| Convention inconsistency | 7 |
| Accepted artistic liberty | 1 |
| Improvement opportunity | 6 |
| Unverified | 1 |

### High

#### S01

**Convention inconsistency / High confidence. Mixed cosmological radial measures.** The stage arrays feed untyped parsec-equivalent values into one Cartesian map. The audit cosmology reproduces the model light-travel radii of Slug and J0313, the comoving radii of RBH-1, ORC-1, Infinity Galaxy and AT2022cmc, and a mix at other stops. Agreement identifies the effective numerical convention in these examples. V17 has no uniform distance-type field or one enforcing cosmology. The far-field effect dominates the cumulative total.

| Stop or plane | z | V17 model radius (Gly) | V17 card (Gly, approximate) | c x lookback (Gly) | Comoving (Gly) | Luminosity (Gly) | Angular diameter (Gly) |
|---|---:|---:|---|---:|---:|---:|---:|
| Einstein Cross foreground | .0394 | .538 | 10, source | .535 | .545 | .567 | .525 |
| Einstein Cross quasar | 1.695 | same sightline | 10 | 9.697 | 15.350 | 41.368 | 5.696 |
| Dragon Arc cluster | .375 | 4.775 | 4.1, foreground | 4.076 | 4.776 | 6.566 | 3.473 |
| Slug / UM 287 | 2.2824 | 10.633 | 10.6 | 10.639 | 18.143 | 59.554 | 5.527 |
| RBH-1 | .96 | 10.502 | 7.8 | 7.553 | 10.455 | 20.491 | 5.334 |
| J0313-1806 | 7.6423 | 12.799 | 13.1 | 12.798 | 28.821 | 249.084 | 3.335 |
| ORC-1 host | .551 | 6.686 | 5.6 | 5.392 | 6.696 | 10.386 | 4.317 |
| Sunburst foreground | .443 | 4.618 | 11, source | 4.620 | 5.541 | 7.996 | 3.840 |
| Sunburst source | 2.3686 | same sightline | 11 | 10.744 | 18.495 | 62.302 | 5.490 |
| Einstein Zigzag, nearest lens | .184 | 2.264 | 2.3, foreground | 2.261 | 2.460 | 2.913 | 2.078 |
| Infinity Galaxy | 1.14 | 11.840 | 8.5 | 8.231 | 11.843 | 25.344 | 5.534 |
| AT2022cmc | 1.19325 | 12.296 | 8.7 | 8.409 | 12.227 | 26.817 | 5.575 |
| Refsdal cluster | .544 | 5.349 | 9.5, source | 5.345 | 6.624 | 10.227 | 4.290 |
| Refsdal source | 1.491 | same sightline | 9.5 | 9.245 | 14.179 | 35.320 | 5.692 |
| Horseshoe foreground | .444 | 4.628 | 11, source | 4.628 | 5.552 | 8.017 | 3.845 |
| Horseshoe source | 2.379 | same sightline | 11 | 10.757 | 18.537 | 62.635 | 5.486 |
| SDSS J1531+3414 | .335 | 3.735 | 3.7 | 3.734 | 4.311 | 5.755 | 3.229 |
| Hercules A | .1549 | 2.006 | 2 | 1.941 | 2.086 | 2.409 | 1.806 |

Decimal digits in this table distinguish measures. They do not represent published distance precision. The inventory carries source links, redshift uncertainties and proxy status. A one-stop fixed-order sensitivity test replacing J0313's radius alone with 28.821 Gly changes the two neighboring outbound chords from about 3.41 and 11.28 Gly to 18.70 and 27.09 Gly. The round-trip sum rises to 277.46 Gly. Replacing nine selected radii alone yields about 303.59 Gly. These are audit comparisons, with one or nine radial substitutions respectively, and are not a corrected production total. [Slug CO measurement](https://doi.org/10.1051/0004-6361/202039814), [J0313 discovery spectroscopy](https://arxiv.org/abs/2101.03179), [AT2022cmc discovery](https://doi.org/10.1038/s41550-022-01820-x), [Horseshoe spectroscopy](https://arxiv.org/abs/0706.2326).

#### S02

**Convention inconsistency / High confidence. Lensed subject differs from navigation anchor.** Einstein Cross, Refsdal, Sunburst and Horseshoe emphasize a background subject in the card while their 3D anchors correspond to a foreground lens. Dragon Arc and Einstein Zigzag identify the foreground explicitly. This is physically appropriate if the stop models an encounter at the lens. The stack still needs both labelled planes and an explicit navigation choice. Mixing identities would propagate to the chord even with the correct cosmology. [Horseshoe spectroscopy](https://arxiv.org/abs/0706.2326), [Sunburst SIMBAD](https://simbad.harvard.edu/simbad/sim-id?Ident=NAME+Sunburst+Arc), [Refsdal SIMBAD](https://simbad.harvard.edu/simbad/sim-id?Ident=NAME+SN+Refsdal), [Einstein Zigzag](https://doi.org/10.1051/0004-6361/202452970).

#### S03

**Confirmed defect / High confidence. Disc presentation geometry controls physical waypoint depth.** A host-plane fallback is intentional. Using a mutable visual orientation and a generic clamp as authoritative spatial data is the defect. NGC 206 is implemented at 2.68 Mly versus M31 at 2.54 Mly, roughly 45 kpc of line-of-sight displacement in the model. The nominal M31 model diameter is 46 kpc. 30 Dor and LMC members similarly inherit arbitrary depth sensitivity. Preserve sky angles and host membership, and use explicit adopted depth and uncertainty. The visual fit can continue separately. [NGC 206 field reference](https://simbad.idia.ac.za/simbad/sim-ref?bibcode=1994A%26AS..108..395A&simbo=on), [LMC geometric distance](https://doi.org/10.1038/s41586-019-0999-4).

#### S04

**Improvement opportunity / High confidence. Route expansion can exceed the restore envelope.** The per-trip cumulative improvement leaves named exceptions, per-axis bounds, phase-specific maximum offsets, a trip count ceiling and absolute JD range. Use versioned, physically meaningful envelopes and exercise extreme legal states before expansion. Current test results and the quantitative limits appear above and in validation.

#### D02

**Confirmed defect / High confidence. Cygnus X-1 spatial radius is too small by a factor of about 3.73.** ReachVoyageDirector references system c89466; the black-hole companion comes from the HIP 98298 host override in **data/blackholes.ts**. **Universe.starPositionPc** uses the catalogue origin. The card and descriptive facts already use the 2021 radio astrometry, which gives 2.22 +0.18/-0.17 kpc, yet the implemented position is about 0.595 kpc. The direction aligns with HDE 226868. Adopt the binary distance while preserving the resolved stellar and compact-object offsets. A radial-only sensitivity test increases the SN 1006 leg from 7,765 to 11,192 ly, and decreases the WR 140 leg from 3,054 to 2,501 ly. [Miller-Jones et al. 2021](https://arxiv.org/abs/2102.09091).

#### D10

**Confirmed defect / High confidence. Several outer-body directions are far from the accepted ephemeris at the audit epoch.** The fixed-epoch simulator puts Vesta at 1.59 versus 1.85 AU and Ceres at 3.04 versus 1.81 AU geocentric. Their vector discrepancies are 1.52 and 3.39 AU. Haumea, Makemake and Eris differ by about 17.6, 16.1 and 10.3 AU in 3D even when scalar range looks close. Their source uses simple orbits, so a wrong direction can persist while distance looks plausible. Audit element epochs and phase before selecting new values. Arrokoth and 67P use a dated JPL solution and agree to about 5,500 km, close to the Earth model residual at this epoch. Confirm the same behavior at a second epoch before choosing a replacement archive span. [NASA/JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html).

### Medium

#### S05

**Improvement opportunity / High confidence. Avoid global kilometre subtraction and single-scalar accumulation for close local legs.** Store system origin and local offsets separately and compute their differences before addition. Preserve a conservative floating-point error budget across scales. Use compensated, split, or explicitly quantized accumulation with a versioned checkpoint if the product requires AU-scale mileage after cosmological legs. See the ULPs in the odometer assessment.

#### S06

**Confirmed defect / High confidence. The disc basis's east vector has the wrong sign for its declared convention.** In a right-handed equatorial frame at RA 0, Dec 0, d=(1,0,0), north=(0,0,1), and east from increasing RA is (0,1,0). The current function uses d cross north, which gives (0,-1,0). The sign survives the right-handed scene transform. Therefore the declared north-through-east position angle is effectively reflected. The origin of a galaxy itself is unchanged, while disc normals, projected member positions, and potentially encounter orientation are affected. Capture model orientation on both sides of the migration rather than blindly reversing a sign.

#### S07

**Convention inconsistency / High confidence. The route needs explicit representative points for extended or composite systems.** Radcliffe nearest distance is about 800 ly, while its midpoint waypoint is 1,343 ly. Fermi Bubbles and Milky Way use central/base proxies. Magellanic and Sagittarius stream depths vary over their actual spans. Quipu, Sloan Great Wall and Boötes Void are survey-dependent volumes. Markarian's Chain, Stephan's Quintet, NGC 3314, Arp 194 and some cluster scenes combine multiple physical objects or planes. Adopt a documented waypoint, component or footprint plus a separate extent/range. A radius or arbitrary centroid from encounter geometry should not become a measured distance. [Radcliffe Wave](https://doi.org/10.1038/s41586-019-1874-z), [Quipu](https://doi.org/10.1051/0004-6361/202453582), [Virgo pair NGC 3314](https://science.nasa.gov/asset/hubble/compass-and-scale-image-of-ngc-3314/), [Boötes survey](https://articles.adsabs.harvard.edu/pdf/1987ApJ...314..493K).

#### S08

**Improvement opportunity / High confidence. Handwritten card strings bypass the canonical radius.** **UI.updateReachInfo** first chooses a spatial-encounter string, except for the dynamic 67P and Arrokoth cards. The normal branch chooses **REACH_CATALOG_EARTH_DISTANCES** or a geocentric formatter. Additional strings can come from object facts. **ReachVoyageDirector.destinationPosition** ignores all of these strings, so a human-edited card and its geometric value can diverge with both remaining unit-valid. Current syntax checks catch missing unit words, and do not verify object, epoch, or metric. Adopt shared typed values and source/uncertainty metadata. Keep sanctioned presentation-only overrides typed and validated.

#### S12

**Convention inconsistency / High confidence. The simulated epoch is often more precise than the orbit model.** Closest distances, mean radii and live geometric positions are distinct. The Moon's model scalar range agrees to 0.034%, but its same-epoch vector differs by 742,700 km. Simulation uses a simple orbit with precession and a fixed J2000 phase. Several satellite nodes and periapses are formula-derived. Good host-system ranges can conceal inaccurate moon positions. LEO proxies also require a time-standard and uncertainty audit. Label approximate ephemerides or reference epochs. A live service call is unnecessary. [NASA/JPL satellite solutions](https://ssd.jpl.nasa.gov/sats/elem/), [Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html).

#### D01

**Confirmed defect / High confidence. Halley's card and voyage describe different epochs.** The hardcoded 0.42 AU refers to the April 1986 passage in the descriptive text. The destination centre uses a propagated orbit and is about 34.38 AU at the audit epoch; Horizons gives about 34.46 AU. Keep the 1986 apparition description and label its historical reference separately from the simulated Earth range. [NASA 1986 close-approach summary](https://solarsystem.nasa.gov/asteroids-comets-and-meteors/comets/1p-halley/in-depth.amp), [Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html).

#### D03

**Confirmed defect / High confidence. R Aquarii waypoint is displaced.** Authored RA 356.6063 degrees versus SIMBAD/Gaia 355.956098 degrees at nearly the same declination, a 37.6 arcmin offset. The 218 pc VLBI distance and Gaia-based estimates disagree legitimately. Correct the point direction independently and keep the radial choice explicit. [R Aquarii astrometry](https://simbad.harvard.edu/simbad/sim-id?Ident=V%2A%20R%20Aqr), [Min et al. 2014](https://doi.org/10.1093/pasj/psu003), [nebular study](https://doi.org/10.1051/0004-6361/202141002).

#### D04

**Confirmed defect / High confidence. Mayall II has the wrong RA.** Implemented 10.0942, +39.5742 degrees versus 8.193885, +39.577918 degrees, about 87.9 arcmin. At 0.765 Mpc the equal-radius displacement is about 19.6 kpc. The M31 host-distance proxy remains defensible. Fix the anchor before interpreting either adjoining leg. [SIMBAD Mayall II](https://simbad.harvard.edu/simbad/sim-id?Ident=NAME%20Mayall%20II).

#### D05

**Confirmed defect / High confidence. IC 3418 has a half-degree RA displacement.** 187.9329, +11.4022 degrees implemented versus about 187.4330, +11.4047 degrees in the external J2000 field (29.4 arcmin). At 16.7 Mpc that is about 143 kpc transversely. The card distance remains a reasonable Virgo proxy. Confirm the centre versus fireball field convention, then correct the base astrometry. [Kenney et al. 2013](https://doi.org/10.1088/0004-637X/780/2/119), [CDS Virgo field catalogue](https://simbad.idia.ac.za/simbad/sim-ref?bibcode=1986AJ.....92.1007B&simbo=on).

#### D06

**Confirmed defect / High confidence. Sgr A* inherits displaced render coordinates.** Its projected position is 266.5413, -29.0087 degrees versus roughly 266.4168, -29.0078 degrees. The difference is about 6.5 arcmin or 15.5 pc transversely at 8.18 kpc. **milkyWayCenterPc** constructs the plane origin with a solar-height offset. This is defensible for a rendering disc centre and unsuitable as a replacement for measured Sgr A* coordinates. Radial agreement at the percent level does not validate direction. [SIMBAD Sgr A*](https://simbad.harvard.edu/simbad/sim-id?Ident=NAME%20Sgr%20A%2A), [GRAVITY 2019](https://doi.org/10.1051/0004-6361/201935656).

#### D07

**Convention inconsistency / High confidence. Crab remnant and pulsar have a shared route centre.** Both entries use exactly (83.633,22.0145) degrees at 2 kpc. The director correctly produces a zero chord. The external centre reference for the diffuse remnant differs from the compact object's census position, and the remnant has many possible meaningful centres. Decide whether the two represent a local transition with a named measured offset or two views of a shared waypoint. Avoid inventing line-of-sight depth. [SIMBAD Crab remnant](https://simbad.harvard.edu/simbad/sim-id?Ident=M%20%20%201), [SIMBAD Crab pulsar](https://simbad.harvard.edu/simbad/sim-id?Ident=PSR%20B0531%2B21).

#### D08

**Scientific uncertainty / Medium confidence. Stellar and remnant distance estimates can disagree by more than rounding.** Deneb's revised Hipparcos nominal value is about 433 pc and the cited spectroscopic/association analysis adopts 802 +/- 66 pc. Epsilon Aurigae has incompatible Hipparcos/Gaia/indirect solutions. Betelgeuse, Mira, R Aquarii, Boomerang, CK Vul and WR 140 need method-aware handling. Preferred actionable values include R Aqr 218 pc with the VLBI route choice labelled, HH 211 321 +/- 10 pc, and a provisional DF2 22.1 +/- 1.2 Mpc from deep HST TRGB. In each case retain alternative measurements and extent where appropriate. [Deneb spectroscopy](https://doi.org/10.1051/0004-6361:20078597), [Epsilon Aurigae study](https://academic.oup.com/mnras/article/479/2/2161/5038379), [HH 211 JOYS](https://www.aanda.org/articles/aa/pdf/2024/11/aa51350-24.pdf), [DF2 distance comparison](https://doi.org/10.1051/0004-6361/202452454).

#### D09

**Convention inconsistency / High confidence. Dragon Arc demonstrates a coherent but implicit choice.** Its 4.1 Gly card is compatible with light travel to the z=0.375 lens, and its modeled 4.775 Gly is compatible with comoving placement of the same lens. Preserve these values under the current audit cosmology if the owner selects the lens anchor. Add the z=0.725 background arc as a separately labelled component. This is distinct from a confirmed numeric error. [Richard et al. 2010](https://arxiv.org/abs/0910.5553).

#### D11

**Probable defect / Medium confidence. Spacecraft proxies can misplace physical encounter centres.** Several nominal Earth distances are credible but the directions are date-dependent or simplified. JWST uses fixed nominal L2 distance and is 11.7% closer in the sim than Horizons at the test epoch. Parker uses a simplified orbit with about 0.164 AU vector residual, New Horizons linear propagation about 4.44 AU. Some discrepancy is intentional in approximate mission playback. Establish a declared offline reference and assess representative local inter-object chords before interpreting these as precise. [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html).

#### D12

**Unverified / Low confidence. Specific reference distances, centres or components remain unverified.** Every destination has some independent evidence after the catalogue and literature passes. Partial rows carry their scope gaps, which include catalogue range/astrometry disagreements, a missing dimension, unmeasured individual depth, ambiguous aperture, and adopted host/dynamical distances without formal uncertainty. For example, the Slug has a secure field and redshift interval but its full depth is not measured; the Africa Nebula has a well-supported host distance but an extended, uncertain 3D shell. Evidence gaps alone warrant no coordinate or distance substitution. [Destination-specific evidence](REACH-V17-AUDIT-01-DESTINATION-INVENTORY.md).

#### D13

**Convention inconsistency / High confidence. Slug and SDSS J1531 omit a distance definition.** V17 hardcodes 3.26 Gpc and 1.145 Gpc equivalents. Each matches c times lookback to its source/cluster under the sample model (about 10.64 and 3.73 Gly). Their cards state only the unit and the voyage uses these radii as spatial length. Label light travel immediately in any future approved implementation and derive a separate comoving radius through S01. [Slug CO spectroscopy](https://doi.org/10.1051/0004-6361/202039814), [NASA/STScI SDSS J1531 field](https://science.nasa.gov/asset/hubble/compass-and-scale-image-for-sdss-j15313414/).

#### D14

**Scientific uncertainty / Medium confidence. Historic galaxy radii and empirical distance scales disagree in places.** CF4 and NED-D combine distances with distinct calibrations and quality, and apparent conflicts can derive from peculiar velocity, subgroup membership and method. For M106 the maser geometry 7.576 +/- 0.082 (stat) +/- 0.076 (sys) Mpc is preferred to the 7.2 Mpc model radius. The Cartwheel's 150 Mpc source radius and 125 Mpc SIMBAD entry differ and require primary-source method verification before adoption. For nearby galaxies retain method and component-level context. SIMBAD redshifts were rejected where the cited field contradicted them, including the redshift candidate for IC 3418. [Reid et al. M106](https://doi.org/10.3847/2041-8213/ab552d), [NED-D release](https://ned.ipac.caltech.edu/Library/Distances/index.html), [Cosmicflows-4](https://doi.org/10.26093/cds/vizier.19440094).


#### D16

**Confirmed defect / High confidence. WOH G64 right ascension is displaced.** The `l-wohg64` landmark (production ID `star:l17`, jump token 85) uses 73.294, -68.3417 degrees. The independently identified infrared target at 04h55m10.48s, -68d20m29.8s is 73.793667, -68.341611 degrees. The 11.1 arcmin offset corresponds to about 160 pc in projection at the LMC. ESO's 2024 VLTI work supports the LMC scale, while the star's individual line-of-sight depth remains a proxy. Correct the direction separately from the visual portrait and distance-depth policy. [CDS target astrometry](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=WOH+G64), [ESO VLTI observation](https://doi.org/10.1051/0004-6361/202451820).

### Low

#### S09

**Improvement opportunity / High confidence. Match significant figures, thresholds and units to uncertainty.** Keep the same unit factors through the entire range but prefer standard ly and consistent prefixes on Reach surfaces. Promote units after rounding close to boundaries and avoid extra precision in parsec or kpc conversions of rounded observational values. Some neighbouring planetary moons naturally show the same rounded Earth range even though their positions differ; show relative distance only when useful and label the parent.

#### D15

**Improvement opportunity / High confidence. Catalogue rendering categories need independent physical classifications.** Examples include Helix and Ring as planetary nebulae, NGC 206 as a stellar association, Stephan's Quintet as a projected foreground plus interacting background members, and SDSS J1531 as merging central galaxies and star-forming knots in a cluster. Keep simulation/renderer profile semantics independent of card taxonomy. [Helix study](https://doi.org/10.1038/s41586-026-10724-z), [NASA Stephan's Quintet](https://science.nasa.gov/asset/webb/stephans-quintet-nircam-and-miri-composite-image/).

### Informational

#### S10

**Accepted artistic liberty / High confidence. Encounter scale can differ from physical scale.** The detector band, colour treatments, camera orientation/offset, apparent-size targets, historical animations and reconstructed layer depths generally affect what the observer sees. The observed/illustrative notes in recent stage cards provide useful context. Keep the science-to-navigation separation except where a visual parameter today enters physical centre selection, as S03 documents.

#### S11

**Improvement opportunity / High confidence. Preserve astrometric frame and source epoch.** HYG Cartesian positions are static, and comparisons against SIMBAD/Gaia can differ by arcseconds from catalogue generation, proper motion and reference epoch. This is valuable for nearby stars but small next to deep-route uncertainties. Record the astrometric reference and use proper motions only at the accuracy and date range the product supports. [Gaia EDR3 astrometry](https://doi.org/10.1051/0004-6361/202039709).



## Research limitations and gates for the next assignment

- Astronomy coverage is broader than precision certification. Nine non-Solar waypoint rows still lacked an accepted quantitative independent coordinate for the selected centre or component. Examples include Radcliffe's adopted middle, Magellanic Stream segment, Quipu, Sloan Great Wall and RBH-1. Several other entries compare valid catalogue member coordinates with a wider composite field. Host proxy precision is not a component-depth measurement.
- JPL generated a fixed-epoch trajectory comparison, often using predicted spacecraft orbits. The simulation UTC-as-TT approximation and catalogue ephemeris differences matter for position residuals, especially in low orbit. Formal covariance was not returned in the vector output. No orbit elements were fitted. Positions differ with dates. A subsequent change must use another reference epoch before selecting an operating interval.
- SIMBAD is a heterogeneous cross-identification and measurement service. Individual Gaia/Hipparcos solutions have quality and reference-epoch distinctions. OpenNGC is a coordinate cross-check assembled from other catalogues. NED-D version 17.1.2 is an April 2020 release and is not an exhaustive search of studies published after it. Cosmicflows-4 gives a 2023 distance compilation. Quoted examples from these catalogues distinguish conflicting observations rather than assert a pooled confidence interval. Case-specific papers take priority for the confirmed corrections. [SIMBAD documentation](https://simbad.cds.unistra.fr/guide/), [NED-D](https://ned.ipac.caltech.edu/Library/Distances/index.html), [Cosmicflows-4](https://doi.org/10.26093/cds/vizier.19440094).
- Earth versus Sun distinction is essential for the Solar System. Beyond it, the heliocentric-to-geocentric correction is tiny compared with the catalogue error for this audit. Planets and moons share distances at the display precision while their positions remain distinct. Compact objects may have a host radial distance and measurable component offsets.
- Before optimizing order or transit timing, approve S01/S02/S07, correct confirmed navigation anchors (S03, D02, D03–D06, D10, D16), resolve high-impact missing geometry (D12), and produce a same-IDs, same-order benchmark with documented uncertainties. Before deep-universe expansion, test S04/S05 under the chosen convention. Keep visual acceptance as a separate review for changed placements when authorized.

## Validation and repository status

- Source extraction confirmed 250 distinct IDs, 250 stable jump mappings, both reference hashes and Hercules A at token 176. The independent in-memory geometry replay captured all 498 directed departures in 63,286 half-second steps, returned to Earth and closed one trip. A separate frozen-epoch 3D sum and radial-only calculation checked the model total.
- The unchanged Universe script **scripts/test-reach-production-cycle.mjs** passed with 250 stops, 498 legs and 2,573 state restorations, including the configured 1,876 spatial reconstructions. It passed 14 checkpoints above the former 1e25 km ceiling and at 10,000 accumulated trips, versioned storage compatibility, retained histories and malformed checkpoint rejection. Tests used in-memory stores.
- **scripts/test-reach-hud-units.mjs** passed adaptive voyage/speed units. **scripts/test-reach-info-card.mjs** passed 250 Earth-distance entries, malformed-string rejection, cards and Explorer control checks. The checks establish rendering-independent code behavior and format coverage.
- The research pass compared all 49 local reference points and 201 farther destinations. Publication and datum limits are stated in each inventory row. A final Markdown check reconciled canon order, 498 edge directions, coverage counts and all findings-to-plan links.

Initial statuses on December 7 were clean.

- Universe branch line was "dev/2026-11-15-rendering-checkpoint...origin/dev/2026-11-15-rendering-checkpoint". HEAD 17e46162ed85c23447ac59ea3ffe9a57dc7692b2.
- Screensaver branch line was "dev/2026-11-15-host-checkpoint...origin/dev/2026-11-15-host-checkpoint". HEAD 7c303b02936c3d9076716a12c0adee38a0d37b60.

Final statuses were checked locally. Universe remained clean at the same HEAD. Screensaver had exactly the following three new untracked files at the same HEAD.

- development/REACH-V17-AUDIT-01-ASTRONOMICAL-INTEGRITY.md
- development/REACH-V17-AUDIT-01-DESTINATION-INVENTORY.md
- development/REACH-V17-AUDIT-01-REMEDIATION-PLAN.md

All work used source inspection, temporary audit data and isolated in-memory replay. The production install, live checkpoints, settings, rollback archives and Windows selection were untouched. There were no Git writes, builds, native launches or route changes during the audit.

## Overall assessment

V17 is a functioning, internally consistent 3D voyage over its authored data. Most assessed source directions are usable at presentation scale, and the audit reproduces the complete trip and its modeled distance. Its route lacks one shared interpretation of cosmological depth and has localized placement defects, so it is unsuitable as a calibrated mileage or route-efficiency reference until the high-impact fixes and distance decisions are reviewed. The inventory provides the evidence and unresolved fields needed for that review.
