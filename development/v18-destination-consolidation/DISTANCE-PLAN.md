# V18 expansion in distance order

The 54 planned, recommended and conditional destinations, nearest first. These are
proposals for review. The production route, itinerary, timing and catalogue are unchanged.
[Summary and accounting](README.md) · [Candidate register](REGISTER.md) · [Full data](insertions.csv)

## How to read this

- **Baseline:** the accepted Audit 01 frozen anchors in the live V17.1 order. The
  calculation reproduces the accepted fixed-clock round trip of 2.838910461285725 × 10^24 km.
- **Order:** distance from Earth, within each region. The proposed slot follows the existing
  journey, so slots are not in distance order.
- **Added distance:** extra outbound travel for that stop alone, against the current pair of
  neighbours. The return leg doubles it. Stops sharing a slot interact, so do not add the
  rows together. Combined figures are in the [route effect](#route-effect) section.
- **"Least":** shown only where another slot is at least 20% cheaper. The proposed slot was
  kept for the reason given in the [sequence notes](#suggested-sequences).
- **Moving bodies:** positions are for 3 December 2026 12:00 TDB (JD 2461378), the project
  reference epoch. Every Solar System distance and detour below changes with date.
- **Distant objects:** sorting and route geometry use comoving distance with H0 = 70 and
  matter density 0.30, the project convention. Light-travel distance is shown only as a label.

<!-- tables:start -->
## 1. Solar System

| Destination | What it is | Distance from Earth | km | Uncertainty | Status | Batch |
|---|---|---:|---:|---|---|---:|
| **Didymos and Dimorphos** (65803 Didymos) | Binary near-Earth asteroid | 1.27 au | 1.90 × 10^8 | Orbit well determined; range changes from under 0.1 to about 3.3 au | Recommended | 2 |
| **Bennu** (101955 Bennu) | Active rubble-pile asteroid | 2.25 au | 3.37 × 10^8 | Orbit very well determined; range changes from near zero to about 2.4 au | Conditional | 2 |
| **Kleopatra** (216 Kleopatra) | Dog-bone asteroid with two moons | 3.31 au | 4.95 × 10^8 | Orbit well determined; range about 1.1 to 4.5 au | Conditional | 2 |
| **Hyperion** (Saturn VII) | Porous, chaotically rotating moon | 8.93 au | 1.34 × 10^9 | Orbit well determined; range about 8 to 11 au | Recommended | 2 |
| **Daphnis** (Saturn XXXV) | Ring-gap moon | 8.93 au | 1.34 × 10^9 | Follows Saturn; orbit radius about 136,500 km | Conditional | 2 |
| **3I/ATLAS** (C/2025 N1) | Interstellar comet | 13.14 au | 1.97 × 10^9 | Path well determined; it recedes about 12 au each year | Recommended | 3 |
| **Chariklo** (10199 Chariklo) | Ringed Centaur | 18.06 au | 2.70 × 10^9 | Orbit well determined; range about 12 to 19.5 au | Recommended | 2 |
| **2I/Borisov** (C/2019 Q4) | Interstellar comet | 50.64 au | 7.57 × 10^9 | Path well determined; it recedes about 7 au each year | Conditional | 3 |

| Destination | Proposed slot | Added distance, outbound | Anchor | Coordinates | Confidence | Needs |
|---|---|---:|---|---|---|---|
| **Didymos and Dimorphos** | Deimos → **here** → Vesta | 1.30 au | System barycentre, live ephemeris | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Small-body kit; New ephemeris provider; Hera shape data and rights |
| **Bennu** | Deimos → **here** → Vesta | 3.36 au (least: 0.37 au, Callisto to Comet 67P) | Body centre, live ephemeris | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Small-body kit; Ballistic particles |
| **Kleopatra** | Ceres → **here** → Jupiter | 9.33 au (least: 0.50 au, Comet 67P to Saturn) | Body centre, live ephemeris | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Small-body kit |
| **Hyperion** | Titan → **here** → Iapetus | 0.01 au | Body centre, live ephemeris | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Small-body kit; New ephemeris provider; Shape data rights |
| **Daphnis** | Saturn → **here** → Mimas | About 270,000 km | Saturn-relative orbit with modeled phase | Saturn's frozen project vector. Horizons has no Daphnis ephemeris after 17 Jan 2018 | Medium | Vertical ring relief |
| **3I/ATLAS** | Iapetus → **here** → Halley's Comet | 0.71 au | Owner choice: live outbound position, or the labelled perihelion epoch of 29 Oct 2025 | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Hyperbolic ephemeris; Comet coma and tail |
| **Chariklo** | Halley's Comet → **here** → Uranus | 48.81 au (least: 3.60 au, Pioneer 11 to Pioneer 10) | Body centre, live ephemeris | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Small-body kit; Existing narrow rings |
| **2I/Borisov** | Pioneer 10 → **here** → Voyager 2 | 20.99 au | Owner choice: live outbound position, or the labelled perihelion epoch of 8 Dec 2019 | JPL Horizons vector at JD 2461378.0 TDB, barycentric ICRF km | High | Hyperbolic ephemeris; Comet coma and tail |

## 2. Nearby stellar neighbourhood (to 100 pc)

| Destination | What it is | Distance from Earth | km | Uncertainty | Status | Batch |
|---|---|---:|---:|---|---|---:|
| **Local Bubble** (Local Bubble) | Supernova-blown cavity around the Sun | 0 to its Sun-centred viewpoint; wall near 540 ly | - | Shell radius 165 ± 6 pc; the Sun lies near its centre | Conditional | 10 |
| **Altair** (HD 187642) | Oblate, gravity-darkened star | 16.7 ly | 1.58 × 10^14 | ± 0.02 pc | Recommended | 6 |
| **Fomalhaut** (Alpha Piscis Austrini) | Colliding debris belts | 25.1 ly | 2.38 × 10^14 | ± 0.03 pc | Recommended | 4 |
| **AU Microscopii** (HD 197481) | Flaring star with moving disc features | 31.7 ly | 3.00 × 10^14 | ± 0.002 pc (parallax 102.943 ± 0.023 mas) | Conditional | 6 |
| **TRAPPIST-1** (2MASS J23062928-0502285) | Seven-planet system | 40.7 ly | 3.85 × 10^14 | ± 0.011 pc | Owner-supported | 1 |
| **55 Cancri e** (Janssen) | Ultra-hot rocky planet | 41.1 ly | 3.88 × 10^14 | ± 0.007 pc | Conditional | 1 |
| **Beta Pictoris** (HD 39060) | Edge-on debris disc with two planets | 64.0 ly | 6.06 × 10^14 | ± 0.06 pc | Recommended | 4 |
| **WD 1856+534 b** (WD 1856+534) | Giant planet of a white dwarf | 80.7 ly | 7.64 × 10^14 | ± 0.03 pc | Recommended | 1 |
| **Algol** (Beta Persei) | Eclipsing triple with a magnetic loop | 89.9 ly | 8.51 × 10^14 | ± 1.1 pc | Recommended | 6 |
| **EK Draconis** (HD 129333) | Superflaring young Sun | 112.2 ly | 1.06 × 10^15 | ± 0.03 pc | Recommended | 6 |
| **Zeta Andromedae** (HD 4502) | Spotted, stretched giant star | 181.1 ly | 1.71 × 10^15 | ± 0.5 pc | Conditional | 6 |
| **Kepler-16 b** (Kepler-16) | Planet orbiting two stars | 245.6 ly | 2.32 × 10^15 | ± 0.2 pc | Recommended | 1 |

| Destination | Proposed slot | Added distance, outbound | Anchor | Coordinates | Confidence | Needs |
|---|---|---:|---|---|---|---|
| **Local Bubble** | Voyager 1 → **here** → Proxima Centauri | Under 400 au | Sun-centred viewpoint looking outward. The centre offset is still to be sourced | Literature geometry. No point coordinate applies | Low | Faint extended gas; 3D dust data and rights; Nested-viewpoint decision |
| **Altair** | Barnard's Star → **here** → Vega | 6.0 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Stellar overhaul; Oblate star geometry |
| **Fomalhaut** | Tau Ceti → **here** → Ross 248 | 30.1 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Debris-disc extensions; Timed dust clouds |
| **AU Microscopii** | Vega → **here** → HR 8799 | 34.8 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Debris-disc extensions; Stellar flares |
| **TRAPPIST-1** | Vega → **here** → HR 8799 | 18.1 ly | System barycentre, with an observation position near planet e | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Multi-planet orbit clock; Existing spheres and transits |
| **55 Cancri e** | Lalande 21185 → **here** → Sirius A | 59.8 ly | Host-star system, framed on the planet | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Molten surface |
| **Beta Pictoris** | Aldebaran → **here** → Mira and its ultraviolet wake | 101.4 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Debris-disc extensions; Comet transits |
| **WD 1856+534 b** | Vega → **here** → HR 8799 | 46.2 ly | System barycentre, framed on planet and star | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Existing planet, star and eclipse methods |
| **Algol** | HR 8799 → **here** → Aldebaran | 21.0 ly | Close-pair barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Stellar overhaul; Close-binary kit |
| **EK Draconis** | Vega → **here** → HR 8799 | 139.8 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Stellar overhaul with flares and filaments |
| **Zeta Andromedae** | Aldebaran → **here** → Mira and its ultraviolet wake | 84.6 ly | Close-pair barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Stellar overhaul; Observed spot map |
| **Kepler-16 b** | Polaris → **here** → Dumbbell Nebula (M27) | 188.5 ly | Stellar barycentre, with an observation position near the planet | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Multi-planet orbit clock; Two-star lighting |

## 3. Wider Milky Way

| Destination | What it is | Distance from Earth | km | Uncertainty | Status | Batch |
|---|---|---:|---:|---|---|---:|
| **SS Cygni** (SS Cyg) | Dwarf nova | 371.8 ly | 3.52 × 10^15 | ± 2 pc | Recommended | 7 |
| **HL Tauri** (HL Tau) | Grooved planet-forming disc | 456.6 ly | 4.32 × 10^15 | About 140 pc. SIMBAD holds no parallax | Conditional | 4 |
| **Cha 1107-7626** (Cha J11070768-7626326) | Feeding free-floating planet | 619.7 ly | 5.86 × 10^15 | About 190 pc (620 ly), interval not recorded | Recommended | 4 |
| **Dracula's Chivito** (IRAS 23077+6707) | Giant edge-on protoplanetary disc | 978.5 ly | 9.26 × 10^15 | 180 to 800 pc. 300 pc is only an adopted value | Conditional | 4 |
| **FU Orionis** (FU Ori) | Erupting young binary | 1,329 ly | 1.26 × 10^16 | ± 3 pc | Recommended | 4 |
| **Janus** (ZTF J203349.8+322901.1) | Two-faced white dwarf | 1,330 ly | 1.26 × 10^16 | ± 73 pc | Recommended | 8 |
| **Orion proplyd d203-506** ([BOM2000] d203-506, HH 520) | Planet-forming disc evaporated by nearby stars | 1,350 ly | 1.28 × 10^16 | Uses the project Orion Nebula distance; recent studies use 390 to 400 pc | Recommended | 4 |
| **V Hydrae** (V Hya) | Dying star that fires plasma bullets | 1,412 ly | 1.34 × 10^16 | ± 20 pc; the bullet study uses about 400 pc | Conditional | 7 |
| **Tabby's Star** (KIC 8462852) | Irregularly dimming star | 1,447 ly | 1.37 × 10^16 | ± 2 pc (formal parallax error) | Owner-supported | 6 |
| **Gaia BH1** (Gaia DR3 4373465352415301632) | Dormant black hole with a Sun-like star | 1,566 ly | 1.48 × 10^16 | 480 pc in the discovery paper; the SIMBAD parallax gives 483 ± 27 pc | Recommended | 8 |
| **GRB 221009A dust rings** (GRB 221009A) | Expanding X-ray light echoes | 1,806 ly | 1.71 × 10^16 | Dust layer 553.6 ± 0.3 pc (fit error); layers run from 0.3 to 18.6 kpc | Recommended | 5 |
| **Hubble's Variable Nebula** (NGC 2261, R Monocerotis) | Nebula with moving shadows | 2,500 ly | 2.37 × 10^16 | About 2,500 ly, interval not found | Recommended | 5 |
| **Cat's Eye Nebula** (NGC 6543) | Planetary nebula with nested shells | 4,455 ly | 4.22 × 10^16 | ± 54 pc | Conditional | 10 |
| **RS Puppis** (RS Pup) | Pulsating star with repeating light echoes | 6,230 ly | 5.89 × 10^16 | ± 80 pc from echoes; the Gaia parallax gives 1,757 ± 53 pc | Recommended | 6 |
| **Black Widow Pulsar** (PSR B1957+20) | Pulsar evaporating its companion | 6,523 ly | 6.17 × 10^16 | 1.5 to 2.5 kpc | Recommended | 7 |
| **ZTF J1539+5027** (ZTF J153932.16+502738.8) | Seven-minute white dwarf binary | 7,632 ly | 7.22 × 10^16 | 2.34 kpc from a paper citing the discovery; interval not checked | Recommended | 7 |
| **MAXI J1820+070** (MAXI J1820+070) | Black hole with two tracked ejections | 9,654 ly | 9.13 × 10^16 | About 3 kpc, interval not rechecked | Conditional | 7 |
| **Westerlund 1** (Westerlund 1) | Super star cluster | 12,720 ly | 1.20 × 10^17 | Project anchor 3.9 kpc; the SIMBAD parallax gives 3.97 ± 0.17 kpc | Recommended | 9 |
| **Apep** (2XMM J160050.7-514245) | Triple star with carved dust spirals | 15,003 ly | 1.42 × 10^17 | 2.8 to 5.1 kpc in the 2025 JWST study, best fit 4.6; older work used 2.4 | Conditional | 10 |
| **MSH 15-52** (PSR B1509-58) | Hand-shaped pulsar nebula | 16,960 ly | 1.60 × 10^17 | About 5 to 5.2 kpc, interval not checked | Conditional | 8 |
| **SGR 1935+2154** (SGR 1935+2154) | Magnetar that produced a fast radio burst | 21,526 ly | 2.04 × 10^17 | Disputed: published values run from about 3.1 to 12.5 kpc | Recommended | 8 |
| **Terzan 5** (Terzan 5) | Globular cluster full of pulsars | 21,592 ly | 2.04 × 10^17 | ± 150 pc | Recommended | 9 |
| **4U 1820-30** (4U 1820-30, NGC 6624) | Exploding neutron-star binary | 27,397 ly | 2.59 × 10^17 | About 8.4 kpc, interval not checked | Recommended | 7 |
| **Smith's Cloud** (Smith Cloud, l 38.67 b -13.41) | Infalling hydrogen cloud | 40,443 ly | 3.83 × 10^17 | ± 1.3 kpc | Conditional | 10 |
| **Palomar 5** (Pal 5) | Dissolving globular cluster | 67,188 ly | 6.36 × 10^17 | ± 200 pc | Recommended | 9 |

| Destination | Proposed slot | Added distance, outbound | Anchor | Coordinates | Confidence | Needs |
|---|---|---:|---|---|---|---|
| **SS Cygni** | Polaris → **here** → Dumbbell Nebula (M27) | 120.3 ly | Binary barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026; radio-parallax distance | High | Existing accretion disc; Brightness wave |
| **HL Tauri** | Pleiades (M45) → **here** → Betelgeuse | 6.4 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance | Medium | Existing discs |
| **Cha 1107-7626** | Vela Pulsar → **here** → PDS 70 | 164.8 ly | Object centre | Coordinates from the catalogue designation; ESO distance | Medium | Small infalling disc; Timed burst |
| **Dracula's Chivito** | Polaris → **here** → Dumbbell Nebula (M27) | 460.2 ly | Disc centre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance range | Low | Thick-disc scattering |
| **FU Orionis** | GW Orionis → **here** → Rigel | 94.7 ly | Binary centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Disc and gas streamer |
| **Janus** | Polaris → **here** → Dumbbell Nebula (M27) | 267.3 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | Medium | Two-region star surface |
| **Orion proplyd d203-506** | Orion Nebula (M42) → **here** → WASP-121 b | 0.3 ly | Disc centre, using the M42 host distance | SIMBAD via the Harvard mirror, 14 Dec 2026; project M42 distance as host proxy | Medium | Existing discs; Ultraviolet-lit outflow |
| **V Hydrae** | Double Pulsar → **here** → Lich (PSR B1257+12) | 94.7 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | Medium | Timed ejecta |
| **Tabby's Star** | Dumbbell Nebula (M27) → **here** → Ring Nebula (M57) | 402.8 ly | Star centre, with the viewpoint behind the inferred dust | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Stellar overhaul; Backlit dust scattering |
| **Gaia BH1** | Lich (PSR B1257+12) → **here** → Lagoon Nebula (M8) | 577.8 ly | Binary barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026; discovery-paper distance | High | Disc-free black hole pass |
| **GRB 221009A dust rings** | Dumbbell Nebula (M27) → **here** → Ring Nebula (M57) | 123.1 ly | Dust layer 4, inside the prominent 400 to 750 pc group. The burst itself lies far beyond, at z = 0.151 | SIMBAD via the Harvard mirror, 14 Dec 2026; XMM ring table | Medium | Light-echo system |
| **Hubble's Variable Nebula** | A0620-00 → **here** → Red Rectangle | 688.9 ly | R Monocerotis | SIMBAD via the Harvard mirror, 14 Dec 2026; ESA/Hubble distance | Medium | Shadow projection; Existing clouds |
| **Cat's Eye Nebula** | Cygnus X-1 → **here** → Pa 30 / SN 1181 | 2,900 ly | Central star | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Faint outer shells |
| **RS Puppis** | V838 Monocerotis Light Echo → **here** → Africa Nebula | 3,908 ly | Star centre | SIMBAD via the Harvard mirror, 14 Dec 2026; light-echo distance | Medium | Light-echo system; Pulsating photosphere |
| **Black Widow Pulsar** | Eagle Nebula (M16) → **here** → WR 140 | 1,293 ly | Binary barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance range | Medium | Close-binary kit; Existing beams and bow shock |
| **ZTF J1539+5027** | Cygnus X-1 → **here** → Pa 30 / SN 1181 | 6,988 ly | Binary barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026; secondary-source distance | Medium | Close-binary kit |
| **MAXI J1820+070** | Omega Centauri → **here** → SS 433 and W50 | 2,652 ly | Binary barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance | Medium | Existing black hole and jets |
| **Westerlund 1** | Omega Centauri → **here** → SS 433 and W50 | 606.6 ly | Cluster centre | Existing unused Universe anchor l-wd1 | Medium | Crowded star fields |
| **Apep** | Omega Centauri → **here** → SS 433 and W50 | 1,080 ly | Wolf-Rayet pair | SIMBAD via the Harvard mirror, 14 Dec 2026; JWST-study distance | Low | Layered dust shells |
| **MSH 15-52** | V838 Monocerotis Light Echo → **here** → Africa Nebula | 2,112 ly | Pulsar | SIMBAD via the Harvard mirror, 14 Dec 2026; Chandra distance | Medium | X-ray and polarization map registration |
| **SGR 1935+2154** | SS 433 and W50 → **here** → CK Vulpeculae | 8,867 ly | Magnetar, within SNR G57.2+0.8 | Coordinates from the designation; kinematic distance | Low | Magnetic field lines; Flare effects |
| **Terzan 5** | Omega Centauri → **here** → SS 433 and W50 | 5,905 ly | Cluster centre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance | High | Crowded star fields |
| **4U 1820-30** | Milky Way → **here** → Magellanic Stream | 1,424 ly | Binary barycentre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance | Medium | Close-binary kit; Expanding photosphere |
| **Smith's Cloud** | Sagittarius Dwarf and Tidal Stream → **here** → Fermi Bubbles | 22,483 ly | Brightest hydrogen emission, not the cloud tip | Published Galactic coordinates of the brightest H I, converted here | Medium | Faint extended gas |
| **Palomar 5** | Sagittarius Dwarf and Tidal Stream → **here** → Fermi Bubbles | 71,569 ly | Cluster centre | SIMBAD via the Harvard mirror, 14 Dec 2026; RR Lyrae distance | High | Crowded star fields; Stellar stream |

## 4. Local Group

No new destination is recommended here. The catalogue already holds 37 Local Group stops.

## 5. Nearby extragalactic universe (redshift below 0.03)

| Destination | What it is | Distance from Earth | km | Uncertainty | Status | Batch |
|---|---|---:|---:|---|---|---:|
| **NGC 474** (NGC 474, Arp 227) | Shell galaxy | 101 Mly | 9.53 × 10^20 | 28 to 31 Mpc across studies | Conditional | 10 |
| **HLX-1** (ESO 243-49 HLX-1) | Candidate intermediate-mass black hole | 310 Mly comoving; 0.31 Gly light-travel (z 0.0223) | 2.93 × 10^21 | Redshift distance; local motion adds roughly ± 4 Mpc | Conditional | 8 |
| **Coma Cluster - Inside the Crowd** (Abell 1656) | Rich galaxy cluster | 325 Mly comoving; 0.32 Gly light-travel (z 0.0233763) | 3.07 × 10^21 | Cluster redshift 0.0233763; member depths are reconstructed | Commitment | 9 |
| **Ansky** (SDSS J133519.91+072807.4) | Newly awakened black hole | 333 Mly comoving; 0.33 Gly light-travel (z 0.024) | 3.15 × 10^21 | Redshift distance; local motion adds roughly ± 4 Mpc | Conditional | 8 |

| Destination | Proposed slot | Added distance, outbound | Anchor | Coordinates | Confidence | Needs |
|---|---|---:|---|---|---|---|
| **NGC 474** | Integral Sign Galaxy (UGC 3697) → **here** → AM 0644-741 | 60 Mly | Galaxy centre | SIMBAD via the Harvard mirror, 14 Dec 2026; literature distance | Medium | Faint stellar haloes |
| **HLX-1** | Abell 3376 → **here** → Cartwheel Galaxy | 62 Mly | X-ray source, using the host redshift | SIMBAD via the Harvard mirror, 14 Dec 2026 | Medium | Existing disc and galaxy backdrop |
| **Coma Cluster - Inside the Crowd** | Mice Galaxies (NGC 4676) → **here** → Abell 1367 orphan cloud | 41 Mly (least: 23 Mly, NGC 6240 to Mice Galaxies (NGC 4676)) | Accepted Stage 05B-3B cluster centre and camera path | Rounded cluster position; Stage 05B-3A redshift | Medium | Accepted Coma pack; Live preparation; Rights clearance |
| **Ansky** | NGC 6240 → **here** → Mice Galaxies (NGC 4676) | 89 Mly | Galaxy nucleus | Coordinates from the designation; literature redshift | Medium | Existing disc; Timed flashes |

## 6. Distant extragalactic universe

| Destination | What it is | Distance from Earth | km | Uncertainty | Status | Batch |
|---|---|---:|---:|---|---|---:|
| **Abell 399-401 bridge** (ACO 399, ACO 401) | Gas bridge between clusters | 997 Mly comoving; 0.96 Gly light-travel (z 0.07255) | 9.43 × 10^21 | Clusters at z 0.072 and 0.0731. Their true separation exceeds the 3.2 Mpc seen on the sky | Conditional | 10 |
| **MS 0735.6+7421** (MS 0735.6+7421) | Cluster with giant X-ray cavities | 2.87 Gly comoving; 2.60 Gly light-travel (z 0.216) | 2.71 × 10^22 | Redshift distance; interval not recorded | Conditional | 10 |
| **SSA22 gas network** (SSA 22) | Forming cluster threaded by hydrogen | 21.01 Gly comoving; 11.42 Gly light-travel (z 3.09) | 1.99 × 10^23 | Redshift distance. The field centre should be rechecked | Conditional | 10 |
| **SPT2349-56** (SPT-S J234942-5638.2) | Forming galaxy cluster | 24.04 Gly comoving; 12.08 Gly light-travel (z 4.302) | 2.27 × 10^23 | Redshift distance; interval not recorded | Conditional | 9 |
| **JADES-GS-z14-0** (JADES-GS-53.08294-27.85563) | Very early galaxy | 33.08 Gly comoving; 13.18 Gly light-travel (z 14.1793) | 3.13 × 10^23 | z = 14.1793 ± 0.0007 | Conditional | 11 |

| Destination | Proposed slot | Added distance, outbound | Anchor | Coordinates | Confidence | Needs |
|---|---|---:|---|---|---|---|
| **Abell 399-401 bridge** | 3C 236 → **here** → Quipu | 999 Mly | Midpoint of the two cluster centres | SIMBAD via the Harvard mirror, 14 Dec 2026, midpoint of both clusters | Medium | Faint extended gas; Registered map layers |
| **MS 0735.6+7421** | 3C 273 → **here** → Einstein Zigzag | 1.05 Gly | Central galaxy | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Faint extended gas |
| **SSA22 gas network** | Slug Nebula → **here** → ORC-1 (ORC J2103-6200) | 14.48 Gly | MUSE mosaic centre | MUSE field centre from a later paper | Medium | Faint extended gas; Sky-plane filaments |
| **SPT2349-56** | Slug Nebula → **here** → ORC-1 (ORC J2103-6200) | 21.60 Gly | Core source centre | SIMBAD via the Harvard mirror, 14 Dec 2026 | High | Crowded galaxy fields; Deep-route checks |
| **JADES-GS-z14-0** | RBH-1 → **here** → J0313-1806 | 12.18 Gly | Galaxy centre | Coordinates from the designation; ALMA redshift | Medium | Deep-route checks; Spectrum-led presentation |
<!-- tables:end -->

## 7. Large-scale cosmic structures

No new destination is proposed. Boötes Void and the Sloan Great Wall have accepted
upgrade work, recorded in the [upgrade register](UPGRADES.md). The Local Sheet and the
Galactic Filament remain deferred.

## 8. Observable-universe finale

These landmarks are surfaces around the observer. They have no sky position, so a
point coordinate or a route detour would be meaningless.

| Landmark | Definition | Radius today | Observation anchor |
|---|---|---|---|
| **Cosmic microwave background** | Peak of last scattering | 13.86 Gpc, 45.22 billion ly comoving, about 4.28 × 10^23 km | An Earth-centred shell, viewed from inside |
| **Particle horizon** | Farthest place whose light could have reached us | 14.14 Gpc, 46.13 billion ly comoving, about 4.36 × 10^23 km | An Earth-centred distance scale, never a visible wall |

Both values come from the [finale feasibility study](../REACH-V17-AUDIT-05-THE-JOURNEY-HOME-FEASIBILITY.md).
They use a Planck-like model with H0 = 67.4 and radiation. The destination table uses H0 = 70
without radiation. **Do not subtract, sum or route between the two sets.** The
finale needs one approved convention first. A light-travel label for the microwave background is
about 13.79 billion years.

Hercules A is the current turnaround. Where the finale joins the voyage, and whether the
turnaround moves, belongs to the later route optimization. Earth remains the start and the final return.

## Route effect

| Scenario | New stops | Added outbound distance | Change |
|---|---:|---:|---:|
| Committed: owner-supported and Coma | 3 | 3.87 × 10^20 km | +0.03% |
| Committed and recommended | 30 | 3.88 × 10^20 km | +0.03% |
| All, including every conditional candidate | 54 | 4.78 × 10^23 km | +33.7% |

Round-trip percentages are the same. The finale is excluded.

- **The recommended set barely changes the voyage.** Coma supplies almost all of its added distance.
- **Three conditional stops cause nearly all the increase.** SSA22, SPT2349-56 and
  JADES-GS-z14-0 are the only significant disruptions. Each adds 12 to 22 billion
  light-years on its own. Without them, the other 51 stops add about 1.5%. They should be judged as one deep excursion, after route optimization.
- Distance is not screen time. Observation and travel time for 30 more stops was not modeled.

## Suggested sequences

Adjacent encounters that tell a story. Order within a shared slot is the shortest for the listed members.

| Slot | Sequence | Idea |
|---|---|---|
| Deimos to Vesta | Didymos | From captured-looking moons to an asteroid pair. Bennu joins only if accepted |
| Titan to Halley's Comet | Hyperion, Iapetus, 3I/ATLAS | Hyperion orbits in step with Titan. Then a visitor leads into a native comet |
| Halley's Comet to Uranus | Chariklo | Keeps it between Saturn and Uranus, where it orbits. The cheaper gap between the Pioneers is a coincidence of the date |
| Vega to HR 8799 | EK Draconis, WD 1856+534 b, TRAPPIST-1 | A young Sun, a dead star and a red dwarf, then four imaged planets |
| HR 8799 to Mira | Algol, Aldebaran, Beta Pictoris | Close binary, giant star, debris disc |
| Polaris to the Ring Nebula | Kepler-16 b, SS Cygni, Janus, Dumbbell, Tabby's Star, GRB rings | Dust and light around two familiar nebulae |
| GW Orionis to WASP-121 b | FU Orionis, Rigel, Orion Nebula, proplyd | Birth of stars and planets, ending inside Orion |
| Omega Centauri to SS 433 | Westerlund 1, Terzan 5 | Three contrasting clusters in a row |
| V838 Monocerotis to the Africa Nebula | RS Puppis | One light echo, then a repeating one |
| Sagittarius Stream to the Fermi Bubbles | Palomar 5 | A torn galaxy, then a torn cluster |
| Mice Galaxies to Abell 1367 | Coma | Coma and Abell 1367 are linked clusters. Placing Coma before the Mice saves 18 million ly |

Kleopatra stays in the asteroid belt after Ceres for the same reason as Chariklo.
