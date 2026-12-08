# Reach V17 Remediation 01, Stage 4B-R

December 8, 2026. Aster accepted the Stage 4B implementation, numerical validation, persistence, performance and production regression evidence. Aster also accepted the sampled contact sheets 04, 05, 10 and 12, covering 30 matched pairs at the supplied resolution. The 94 Stage 4B additions remain accepted for isolated development under their recorded classifications. Production adoption requires separate authorization.

## Baselines and recovery

Universe started clean at 85fde52eba1b26a8433d99d7183b4c3e1625671f. Screensaver started at 9afae1c863acd49147594d44a3348723b308c240 with the accepted Stage 4B launcher, roadmap and report already present as working-tree changes. Each commit differs from its accepted Stage 4A checkpoint only in AGENTS.md.

The original Stage 4B checkout matched all 13 recorded source hashes. Both copies of its exported patch matched SHA-256 ff9f08d7c26dacc28650f225afa3fd454d30d7dd8f9b38ed46f6bdfe0e54fd9c. Stage 4B-R used a separate copy. [Stage 4B report](REACH-V17-REMEDIATION-01-STAGE-4B.md) / [Audit 01 findings](REACH-V17-AUDIT-01-ASTRONOMICAL-INTEGRITY.md) / [Audit inventory](REACH-V17-AUDIT-01-DESTINATION-INVENTORY.md) / [Remediation plan](REACH-V17-AUDIT-01-REMEDIATION-PLAN.md).

## Waypoint decisions

The positions below use J2000 equatorial degrees. Redshift-derived anchors use present-epoch comoving radius in the Stage 1 flat cosmology with H0 = 70 km/s/Mpc and matter density 0.30. Nearby empirical values and nearby proxies use the local-distance convention. Redshift-derived cards show light-travel distance separately. Provisional depth choices are plausible but assumption-based. The numerical validation proves the implementation of the adopted inputs and conventions.

| Destination | Waypoint, position and radial input | Classification and uncertainty | Sources |
|---|---|---|---|
| Quipu | Abell 496 (RXCJ0433.6-1315), 68.4099, -13.2591, z = 0.0326. | Calibrated representative cluster. CLASSIX Fig. 6 places the member on the main filament near the branch complex immediately south of the equator, close to the authored field. The 428 Mpc survey extent is separate. | [CLASSIX](https://doi.org/10.26093/cds/vizier.36950059) / [Discovery Fig. 6](https://doi.org/10.1051/0004-6361/202453582) / [Identification](https://simbad.harvard.edu/simbad/sim-id?Ident=Abell+496) |
| Magellanic Stream | Inner trailing H I toward Fairall 9, 20.940667, -58.805778, about 49 kpc heliocentric. | Provisional model distance. The nearby Galactic (295, -58) model sample has a 47.6 kpc Galactocentric radius and a heliocentric radius of about 49 kpc. Other Stream models use different scales. | [Absorption and gas](https://arxiv.org/abs/1304.4242) / [Pointing](https://xmm-tools.cosmos.esa.int/external/xmm_mission_plan/odf_pps/catstrip_ra_00.shtml) / [Model Table 2](https://academic.oup.com/mnras/article/383/4/1686/1747439) / [Survey bracket](https://doi.org/10.1088/0004-637X/787/2/147) |
| Virgo H-alpha Bridge | Curved mid-bridge emission arc, about 186.744, +12.973, at 16.5 Mpc. | Provisional Virgo proxy. The pointing uses the documented mid-bridge arc, approximated at 11.5 arcmin and PA 82 degrees from M86. Filament depth is unmeasured. | [Kenney et al. Fig. 2](https://doi.org/10.1086/593300) / [Virgo SBF](https://arxiv.org/abs/astro-ph/0702510) |
| Cloud-9 | VLA H I field, 192.963875, +40.301517, at 4.4 Mpc. | Provisional assumed M94 association. Similar recession and radio morphology support association. Independent cloud depth remains unknown. A foreground high-velocity cloud is disfavored in the HST analysis. | [HST/VLA field](https://science.nasa.gov/asset/hubble/cloud-9-starless-gas-cloud/) / [Assumption](https://arxiv.org/abs/2508.20157) / [H I envelope](https://arxiv.org/abs/2607.06712) |
| RBH-1 | Hubble wake imaging field, 40.430917, -8.346183, z = 0.964. | Calibrated representative field with measured emission redshift. The published pointing identifies the wake field. The bow-shock apex has a different position within it and the shocked gas has a velocity gradient. | [HST field](https://science.nasa.gov/asset/hubble/runaway-black-hole-near-rcp28/) / [Spectroscopy](https://doi.org/10.3847/2041-8213/acba86) / [JWST follow-up](https://doi.org/10.3847/2041-8213/ae3d0e) |
| Circinus Water Masers | Nuclear field, 213.29146, -65.33922, at 4.2 +/- 0.8 Mpc. | Provisional empirical host estimate adopted by LVHIS. Competing Tully-Fisher estimates include 2.82 +/- 0.28 Mpc and 4.2 Mpc. The nuclear maser map identifies the disk and outflow. | [Nuclear field](https://simbad.harvard.edu/simbad/sim-id?Ident=NAME+CIRCINUS+galaxy) / [LVHIS estimates](https://academic.oup.com/mnras/article/478/2/1611/4898085) |
| NGC 4522 | Galaxy nucleus, 188.415458, +9.175028, at 16.5 Mpc. | Provisional Virgo mean with unresolved member depth. The Virgo SBF mean has a 1.1 Mpc common systematic. A published NED compilation gives 16.8 +/- 1.3 Mpc. | [HST centre](https://doi.org/10.1088/0004-6256/147/3/63) / [Virgo mean](https://arxiv.org/abs/astro-ph/0702510) / [Compilation](https://www.aanda.org/articles/aa/pdf/2017/09/aa30589-17.pdf) |
| Markarian's Chain | M86 at the western end, 186.5492, +12.9463, at 16.9 +/- 0.6 Mpc. | Calibrated representative galaxy with JWST TRGB distance. An earlier SBF-based estimate is 17.1 Mpc. The other chain galaxies have distinct depths. | [M86 astrometry](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=m86) / [JWST Table 2](https://doi.org/10.3847/1538-4357/adb399) / [Earlier value](https://doi.org/10.3847/1538-4357/abaab2) |
| NGC 4532 / DDO 137 | WALLABY H I centre of the pair, 188.600000, +6.419722, at 13.8 Mpc. | Provisional pair depth from the mean of 20 NGC 4532 Tully-Fisher results. The ALFALFA 500 kpc projected tail retains its original 16.7 Mpc scale in a separate extent row. | [WALLABY](https://doi.org/10.1093/mnras/staf1443) / [ALFALFA](https://doi.org/10.1086/591124) |
| Stephan's Quintet | NGC 7319 nucleus, 339.015008, +33.975883, z = 0.022507 +/- 0.000012. | Calibrated member of the interacting group. Foreground NGC 7320 (z = 0.002585) has a distinct card row. Group recession differences include member motions. | [Astrometry](https://simbad.idia.ac.za/simbad/sim-ref?bibcode=2014MNRAS.442..495R&simbo=on) / [Membership and recession](https://arxiv.org/abs/2601.15384) |
| AM 0644-741 | Off-centre nucleus, 100.775285, -74.236287, z = 0.02203 +/- 0.00009. | Calibrated spectroscopic input. The formal uncertainty and the adopted 300 km/s velocity sensitivity have different meanings. The MUSE paper's 98.6 Mpc value uses a different cosmology. | [Nucleus astrometry](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=AM+0644-741) / [MUSE Table 1](https://doi.org/10.1093/mnras/stae570) |
| NGC 4650A | Polar-ring host nucleus, 191.204313, -40.714359, about 38.9 Mpc. | Provisional POTENT flow estimate of 2725 +/- 71 km/s, scaled at H0 = 70. Formal radial spread is about 1 Mpc. A later adopted scale is 43.4 Mpc and flow model systematics remain. | [Nucleus astrometry](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=NGC+4650A) / [POTENT estimate](https://arxiv.org/abs/astro-ph/9406015) / [Later scale](https://www.aanda.org/articles/aa/pdf/2015/11/aa26446-15.pdf) |
| Arp 194 | Northern spiral Na of the N-S pair, 179.47854, +36.39272, z about 0.0350. | Provisional system proxy from approximately 10,500 km/s. Projected northern component Nb has a separate card row. Spectroscopy supports N-S interaction and leaves Nb's role less certain. | [Na identity](https://simbad.cds.unistra.fr/simbad/sim-id?Ident=SDSS+J115754.85%2B362333.8) / [Component analysis](https://doi.org/10.1093/mnras/stw1905) / [Earlier interpretation](https://www.research.unipd.it/handle/11577/1343597) |
| Taffy Galaxies | Chandra bridge field, 0.41708333, +23.49016667, using UGC 12914 z = 0.0146. | Provisional recession proxy. Chandra gives the approximate bridge extraction centre between the nuclei. A reference z = 0.0145 is also used for the system. | [Chandra Table 1](https://doi.org/10.1088/0004-637X/812/2/118) / [UGC 12914 recession](https://academic.oup.com/view-large/136507195) / [Herschel](https://doi.org/10.3847/1538-4357/aaac2c) |

All 14 destinations now have a scientific waypoint. Nine new records are provisional. The catalogue retains an explicit unresolved classification and the V17 fallback for future scope decisions.

## Review of the eight Stage 4B provisional records

All eight retained their classification, values and cards.

| Record | Basis for the provisional classification | Sources |
|---|---|---|
| M77 Ionization Cone | The 14.4 Mpc NGC 1068 host scale is an adopted proxy. The cone depth is unmeasured, and nearby recession distances are sensitive to peculiar motion. | [Adopted host scale](https://arxiv.org/abs/1811.05273) |
| NGC 1052-DF2 | The adopted TRGB value is 21.7 +/- 1.2 Mpc. A globular-cluster velocity-dispersion calibration gives 16.2 +/- 1.3 Mpc statistically and carries method dependence. | [TRGB context](https://arxiv.org/abs/2606.05144) / [Competing measurement](https://doi.org/10.1051/0004-6361/202452446) |
| LEDA 074886 | The 21 Mpc scale follows the NGC 1407 association. The roughly 50 kpc projected separation leaves the dwarf's individual depth open. | [Graham et al.](https://doi.org/10.1088/0004-637X/750/2/121) |
| M60-UCD1 | The 16.5 Mpc value comes from M60. The roughly 6.6 kpc projected separation leaves line-of-sight depth unconstrained. | [Discovery](https://doi.org/10.1088/2041-8205/775/1/L6) / [Dynamical model](https://arxiv.org/abs/1409.4769) |
| IC 3418 | The source supports the nucleus direction and a Virgo-based estimate of 17 Mpc. A study using the 16.5 Mpc Virgo mean illustrates the scale dependence. | [Kenney et al.](https://doi.org/10.1088/0004-637X/780/2/119) / [Jachym et al.](https://www.aanda.org/articles/aa/pdf/2013/08/aa20495-12.pdf) |
| Abell 1367 orphan cloud | The cluster z = 0.022 remains a depth proxy. The orphan field's published optical value z = 0.0217 supplies a spectroscopic comparison and leaves geometric depth open. | [Yagi et al.](https://doi.org/10.3847/1538-4357/aa68e3) / [Ge et al.](https://doi.org/10.1093/mnras/stab1569) |
| NGC 3314 | The foreground A nucleus represents the scene. The separate B recession supports the chance projection. Relative velocity and sky overlap leave the physical separation uncertain. | [Spectroscopy](https://doi.org/10.1086/131503) / [Hydra substructure](https://doi.org/10.1051/0004-6361/202243412) |
| Bootes Void | The survey-fit centre and historical 62 Mpc model radius are reproducible approximations. A different sample or underdensity threshold can move the fitted centre and boundary. | [Kirshner et al.](https://articles.adsabs.harvard.edu/pdf/1987ApJ...314..493K) |

## Deferred visual maintenance

Record the existing SDSS J1531+3414 crop and framing, card density in detailed black-hole encounters, and how Sloan Great Wall and Bootes Void communicate scale. The supplied Stage 4B comparison found no material regression in these samples. These observations remain for later review. The assignment preserves the authored composition, captions, attribution, card layout and animation.

## Validation and integration

The catalogue uses the existing typed distance and waypoint constructors. The
Stage 4B-R development journey uses version 4 of the isolated key. The paired
harness rejects version 3, version 2, version 1, a legacy metric and materially
wrong active chords. The Stage 4A fixture remains available under version 2.

The focused TypeScript, distance, navigation persistence, journey and card
suites passed. They cover 55 cosmology values, 49 unit pairs, 100,000 accumulated
shadow trips, 24 live persistence fixtures and 300 card refreshes per metric
for each migrated deep catalogue card. Card tests cover precedence over the old distance rows,
preservation of descriptions and unrelated metadata, immutable scientific rows,
the Stephan foreground label and the separately unitized ALFALFA extent.

The targeted paired run passed 165 V17 versus calibrated restorations with
zero rejected valid fixtures. It checked camera and presentation independence,
adjacent leg lengths, restore and continuation in both directions and exact
preservation of the 104 accepted scientific records and anchors. A second
numerical implementation independently reproduced the total below. Its maximum
relative errors were 1.94e-9 on transformed position vectors, 2.58e-14 on
light-travel distance and 3.04e-16 on affected leg chords.

### Frozen-epoch shadow voyage

All 498 directed legs were recomputed at JD 2461378.0 (December 3, 2026,
12:00 UTC). The edge classes use pairs of catalogue anchors, a catalogue
anchor plus a legacy anchor, or two legacy anchors. Catalogue anchors can
carry provisional classifications. In Stage 4B-R, 58 directed edges touch
at least one provisional anchor.

| Measure | V17 | Stage 4B | Stage 4B-R |
|---|---:|---:|---:|
| Catalogue anchors | 0 | 104 | 118 |
| Calibrated excluding provisional | 0 | 96 | 101 |
| Provisional catalogue anchors | 0 | 8 | 17 |
| Unresolved candidate destinations | 14 at Stage 4B review | 14 | 0 |
| Deferred legacy destinations | 132 under current scope | 132 | 132 |
| Fully calibrated / mixed / legacy directed edges | 0 / 0 / 498 | 164 / 86 / 248 | 214 / 42 / 242 |
| Round-trip mileage in km | 2.0363692228687987e24 | 2.911503870078808e24 | 2.9125105000415837e24 |

The Stage 4B-R shadow total is provisional. It increases by
8.76141277172785e23 km (+43.0247%) against V17 and 1.006629962775863e21 km
(+0.03457%) against Stage 4B. Outbound and inbound each total
1.4562552500207919e24 km. Earth remains first. Hercules A stays at the
turnaround and retains token 176. Both accepted route and jump hashes match.

| Adjacent pair | Stage 4B-R change from Stage 4B |
|---|---:|
| Quipu / AT2022tsd | +1.045662003264024e21 km |
| Arp 194 / Taffy Galaxies | -9.210832158281265e20 km |
| Hanny's Voorwerp / Arp 194 | +2.154958667784457e20 km |
| RBH-1 / J0313-1806 | +1.415995614028838e20 km |
| Stephan's Quintet / JO206 | -9.483238314179297e19 km |

The largest increase against V17 remains J0313-1806 / Bullet Cluster at
+1.4761257690503226e23 km. RBH-1 / J0313-1806 follows at
+1.4485523088881475e23 km. The largest decrease is AT2022cmc / 3C 279
at -5.314879193138315e21 km. Reciprocal directed edges have the same deltas
at the comparison epoch within the numerical tolerance.

### Windowed observations, native restoration and performance

The isolated native WebView2 host produced 14 matched observation pairs and
two RBH-1 transition pairs at 1280 by 720. Camera state, simulation JD and phase
elapsed time match exactly within each pair. I inspected all five contact
sheets and the recaptured Stephan's Quintet card at full resolution. The
review caught that the foreground row initially lost its approximate distance.
The calibrated card now retains the existing NGC 7320 estimate while the
NGC 7319 waypoint supplies the group navigation distance. The largest new
card measured about 401 px high, within the 608 px limit. The pairs show the
same scene framing and the intended card and odometer differences.
[Matched capture gallery](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/captures/index.md).

**Card review status.** Owner and Aster review of the Stage 4B-R information
cards is pending. The captures and automated checks are available for review.

The full isolated accelerated suite checked 716 paired restorations with no
rejected valid fixtures. Native version 4 profiles independently reopened an
inbound RBH-1 observation and an active outbound Cloud-9 cruise after host
restart. Both preserved sentinel values for the three earlier isolated keys.
The native inbound launch for Quipu token 166 entered the version 4 route.
[Native restart receipt](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/native-resume.json) /
[Quipu launcher receipt](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/native-jump-4br.json).

Immediate observation restores established presentation and card integrity.
In matched accelerated playback, V17 and Stage 4B-R each submitted 600 cruise
frames on the 20-second RBH-1 approach, averaging about 30 FPS. The p99/max
submission gaps were 35.3/42.0 ms for V17 and 39.3/40.2 ms for Stage 4B-R.
Asynchronous preparation completed 14.94 and 14.96 seconds before first
point-layer use, respectively. The ordinary full-duration Stage 4B evidence
remains the performance reference. This assignment ran one accelerated
comparison and kept the production scheduler and renderer unchanged. Physical
fullscreen and sustained panorama performance were outside this run.
[Accelerated playback receipt](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/native-accelerated-summary.json).

### Canonical source integration

The canonical Universe tree received 14 reviewed source and test files after
isolated validation. Each destination path was rechecked against the clean
85fde52 baseline and each integrated file was verified against the candidate
hash. The Screensaver tree already held the Stage 4B launcher and report. The
roadmap and this report record the combined checkpoint. The original Stage 4B
checkout and its exported patch remain recovery evidence. Builds, captures and
fixture data live in the isolated evidence directory.
[Source hash inventory](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/integration-inventory.json).

The canonical focused astronomy, navigation persistence, card, journey and
typecheck suites passed. The accepted Stage 4A control reproduced 113 paired
restorations. The production offline build passed with the existing Vite chunk
warning. Host validation passed the launcher parser and isolated dispatch
guards, all 250 production indices, 121 V12-V17 direct and return queues,
automated panorama checks and the installed V17 registry check.

The canonical calibrated suite passed 716 paired restorations with zero
rejected valid fixtures. The shadow totals, chords, restoration data and all
104 accepted catalogue records and card rows reproduced the isolated result.
[Calibrated shadow and leg receipt](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/canonical-calibrated/shadow.json).

### Complete V17 production replay

The complete replay from canonical source matched the entire accepted JSON
receipt. It restored 2,573 checkpoints, including 1,876 spatial restores,
tested 14 checkpoints above 1e25 km, and accumulated 10,000 round trips.
All 250 destination identities, all 498 directed legs and all jump tokens
match the baseline. Production storage checks passed and the expected
round-trip duration stayed at 290,084 seconds.
[Canonical V17 replay receipt](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/canonical-v17-replay/cycle-result.json).

## Protected state

All 105 installed V17 payload entries and the accepted manifest and native
executable hashes matched. Both V15 rollback copies matched their 102-file
manifest and both V16 copies matched their 105-file manifest. Both guidance files, app settings files
and the Windows selection, activation, 300-second timeout and secure-resume
values matched preflight. Both fingerprints examined 11,981 files with no
unreadable entries.

All nine pre-V17 journey values matched byte fingerprints and sequences.
The decoded and raw V16 checkpoint archive also matched the accepted hashes.
The V17 checkpoint sequence advanced from 36,125 to 36,142. The installed
host log records ordinary three-monitor production playback around 10:51
to 10:58 Toronto time, including its closing checkpoint. The observed
browser cache, profile and log deltas belong to the installed production
profile. Stage 4B-R validation used separate windowed profiles and the
development origin. The assignment applied no production history migration,
installation or promotion.
[Protected-state verification](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/protected-summary.json).

## Exact changed-file inventory

Universe combined Stage 4B and Stage 4B-R working-tree diff.

- scripts/test-reach-info-card.mjs
- scripts/test-reach-lens-pilot.mjs
- src/main.ts
- src/reach/ReachAstronomicalDistance.ts
- src/reach/ReachCosmicflowsGalaxies.ts
- src/reach/ReachDeepCatalogue.ts
- src/reach/ReachDeepRadioGalaxies.ts
- src/reach/ReachDeepStructures.ts
- src/reach/ReachDeepTransients.ts
- src/reach/ReachNearbyGalaxies.ts
- src/reach/ReachPilotAstronomy.ts
- src/reach/ReachPilotRoute.ts
- src/reach/ReachRepresentativeWaypoints.ts
- src/ui/UI.ts

Screensaver combined working-tree diff.

- DeveloperTools/Launch-DestinationJump.ps1 (accepted Stage 4B)
- development/REACH-V17-REMEDIATION-01-STAGE-4B.md (accepted Stage 4B)
- development/REACH-V17-REMEDIATION-01-STAGE-4B-R.md
- development/REACH-DEVELOPMENT-ROADMAP.md

[All 250 classified stops](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/scope-250-destinations.csv) /
[All 498 ordered shadow edges](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/shadow-498-edges.csv) /
[Independent numerical receipt](C:/Users/chaos/.codex/visualizations/2026/12/08/01a2564e-20e2-76e1-89c2-a2491da23deb/independent-numeric.json).

## Proposed Stage 4C

Measure individual stellar and binary distances, reference epochs and proper
motions where material. Begin with D03 R Aquarii's measured direction and
the discordant stellar distance cases in D08. Preserve competing methods,
identify each catalogue component and validate both directions of the affected
adjacent legs, the presentation camera and restore on the same itinerary.
Keep ordinary galaxy-member depth, North-through-East presentation, Solar
System ephemerides and production history policy in separate work packages.
Stage 4C begins after separate review.

Stage 4B-R is checkpointed locally in both repositories. This report is part
of the Screensaver checkpoint. The matching Universe commit is
`e6f5078a24ba818548b4fbbdcead44cecabf26ce`. Owner and Aster card review remains
pending.
