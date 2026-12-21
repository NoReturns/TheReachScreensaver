# Reach V17 destination candidate audit

**ASTER-REACH-V17-DESTINATION-AUDIT-01 | December 4, 2026 | For owner and Aster review**

Recommend **20 of 60 non-roster candidates**, with 16 reserves and 24 not selected. The proposed roster completes the initial milestone at **250 unique destinations and 498 directed legs**, in four stages of five. Hercules A remains the final outbound stop and permanent turnaround, still entered from Hoag's Object. The projected midpoint round trip is **289,860 s (80 h 31 min 00 s)**.

The V16 voyage has many galaxies, spiral discs, remnants and accreting black holes. It has no directly imaged planetary system, planet-forming disc, brown dwarf, dark cloud, spacecraft-mapped contact binary, periodic dust shell, precessing jet, Galactic Centre magnetic filament or quasar-lit intergalactic gas. The recommendations were chosen mainly to fill those gaps. The weakest choices are ranks 18-20, and this report names substitutes for each.

Selection here means a recommendation for preview development after review. No destination has been implemented.

## Foundation checkpoint

| Repository | Commit | Subject |
| --- | --- | --- |
| Universe | `98af9e6867244a8721dff1bb9bb42cc27d27b69d` | Lay the V17 foundation for journey saves, replay and stage previews |
| Screensaver | `897b866294444e16f6e4430dcdc951b2453d83fd` | Lay the V17 foundation for host previews and release tooling |

Both are local commits. Nothing was pushed. [Foundation results](REACH-V17-FOUNDATION-RESULTS.md)

## Scope and evidence

- Reviewed the 230-stop production roster, the [development roadmap](REACH-DEVELOPMENT-ROADMAP.md), and the [V10](REACH-V10-DESTINATION-AUDIT.md), [V11](REACH-V11-DESTINATION-DIVERSITY-AUDIT.md), [V12](REACH-V12-DESTINATION-AUDIT.md), [V13](REACH-V13-DESTINATION-AUDIT.md), [V14](REACH-V14-DESTINATION-AUDIT.md), [V15](REACH-V15-DESTINATION-AUDIT.md) and [V16](REACH-V16-DESTINATION-AUDIT.md) audits. All 20 recommendations and all 16 reserves were checked against the 230 names and principal aliases. None is already a stop.
- **Evidence labels.** **O** is a direct observation: an image, spectrum, time series or measured position. **I** is a scientific reconstruction: a mechanism, orbit, depth or mass that depends on a model. **R** is presentation: a Reach camera move, colour or invented detail. R content must never be described as observed.
- **Depth of reading.** Published abstracts were read for every arXiv reference below. Full text was searched for specific values in WR 140, HH 211, Pa 30, LL Pegasi, J1531+3414 and GD-1. Most other papers were not read in full. Each selected target needs a figure and table pass before its scene is fitted.
- **Coordinates and parallaxes** come from SIMBAD (CfA mirror) or NED, queried on December 4, 2026. A Gaia distance written as 1/parallax has no zero-point or prior correction. Solar System positions come from JPL Horizons for the same date.
- **Distance convention.** Nearby objects use physical distance in AU, pc or kpc. Deep objects give **LT**, the light-travel distance, from a flat model with H0 = 70 km/s/Mpc and Omega_m = 0.30, and also the comoving distance. Redshift is recorded as the measurement behind the value, not as a distance. For these rows the formal redshift error is far smaller than the dependence on the cosmological model, so treat the figures as good to a few percent. This matches the V16 audit's card convention. Production radial anchors mix conventions, and that existing mixture was left alone.
- **Renderer codes**, as in V16: **P** deterministic points and custom camera paths, **G** galaxy context, **B** existing stellar or compact body, **E** deterministic time sequencing, **L** lens framing. **M** is new here and means an opaque fitted mesh. Complexity is **Low** for existing primitives, **Medium** for a new fitted layer, and **High** for a new representation or a hard scale change.

## Candidate investigation summary

| Outcome | Count | Notes |
| --- | ---: | --- |
| Recommended | 20 | 18 interstellar, 2 Solar System |
| Reserve | 16 | 14 new, plus NGC 474 and Porphyrion from the V16 deferrals |
| Not selected | 24 | 10 new, plus the other 14 V16 deferrals |
| **Total** | **60** | |

Large-scale structures are outside this count. They are listed under [Post-250 candidates](#post-250-candidates).

## Recommended roster, in rank order

| Rank | Destination | Class | Earth distance | Complexity | Performance risk | Stage |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | Arrokoth | Kuiper Belt contact binary | 43.05 AU from the Sun, Dec 2026 | Medium | Low | 3 |
| 2 | Pa 30 / SN 1181 | Remnant with a surviving star | 2.30 ± 0.14 kpc | Medium | Medium | 1 |
| 3 | SS 433 / W50 | Precessing relativistic jets | 5.5 ± 0.2 kpc | High | Medium | 3 |
| 4 | WR 140 | Periodic dust shells | 1.518 ± 0.021 kpc | Medium | Medium | 1 |
| 5 | GW Orionis | Torn disc around a triple star | 388 ± 5 pc | Medium | Medium | 2 |
| 6 | Slug Nebula / UM 287 | Quasar-lit intergalactic gas | 10.63 Gly LT | High | High | 4 |
| 7 | HR 8799 | Directly imaged planetary system | 40.88 ± 0.08 pc | Medium | Low | 2 |
| 8 | Galactic Centre Radio Arc | Magnetic filaments | 8.18 kpc, adopted | Medium | Medium | 1 |
| 9 | HH 211 | Protostellar jet | 321 ± 10 pc | Medium | Medium | 3 |
| 10 | Comet 67P | Layered comet nucleus | 4.24 AU from the Sun, Dec 2026 | Medium | Low | 3 |
| 11 | LL Pegasi | Binary-wound spiral shell | About 1.04 kpc | Medium | Medium | 1 |
| 12 | Barnard 68 | Starless dark cloud | 125-150 pc | Medium | Low | 1 |
| 13 | WASP-121 b | Planet losing its atmosphere | 263.2 ± 0.7 pc | Medium | Low | 2 |
| 14 | Radcliffe Wave | Kiloparsec gas wave | About 0.3 kpc at nearest | Medium | Medium | 4 |
| 15 | 3C 75 | Two interacting radio jet pairs | 0.318 Gly LT | Medium | Medium | 4 |
| 16 | Epsilon Aurigae | Star eclipsed by a dark disc | About 1.0 kpc, disputed | Medium | Low | 3 |
| 17 | PDS 70 | Planets forming in a disc gap | 112.4 ± 0.2 pc | Medium | Low | 2 |
| 18 | SDSS J1531+3414 | Star-cluster chain in a merger | 3.73 Gly LT | Medium | Medium | 4 |
| 19 | Luhman 16 | Nearest brown dwarfs | 1.9938 ± 0.0003 pc | Low | Low | 2 |
| 20 | Bullseye Galaxy | Nine-ring collisional galaxy | 0.535 Gly LT | Medium | Medium | 4 |

Every insertion below sits between two stops that are adjacent in V16. "Detour" is the added outbound distance, `AX + XB - AB`, from centre to centre in the production frame.

### 1. Arrokoth

- **Identity:** (486958) Arrokoth, 2014 MU69. Cold classical Kuiper Belt object.
- **Distance:** 43.05 AU from the Sun on December 4, 2026 (JPL Horizons). Semimajor axis 44.1 AU, eccentricity 0.036. Orbit uncertainty does not matter at presentation scale.
- **Evidence:** **O** New Horizons images of a 36 km, two-lobed body with a smooth, lightly cratered surface, no detected rings, and closely aligned lobe poles. **I** Gentle accretion of two bodies. A 2026 shape model is notably thicker than the 2020 one: the smaller lobe, Weeyo, is nearly spherical and the larger, Wenu, is flatter.
- **Treatment:** **R** Arrive face-on to two joined discs, then bank 90 degrees so the thickness is revealed. That turn repeats the actual history of the shape.
- **Overlap:** Low. VFTS 352 is two touching stars. Phobos and Deimos are single lumps.
- **Insertion:** New Horizons to Eris. Detour 8.8e8 km. The craft comes first, then the body it mapped.
- **Renderer:** M. The body renderer distorts and flattens a sphere, which cannot make a neck. Fit two lobes from the published shape. `ReachV14ContactSurface` shows how a shared opaque contact surface is built, though its Roche shape does not apply.
- **Compatibility:** Within the 1e15 km body limit by five orders of magnitude. Needs a body record, and an entry in `DISTANT_STOPS` so its cruise uses the 240-900 s range.
- **References:** [Geology and shape, 2020](https://arxiv.org/abs/2004.00727) / [Updated shape, 2026](https://arxiv.org/abs/2605.30069) / [JPL small-body record](https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=486958)

### 2. Pa 30 / SN 1181

- **Identity:** Pa 30, IRAS 00500+6713, G123.1+4.6. Probable remnant of the guest star of 1181.
- **Distance:** 2.30 ± 0.14 kpc (Gaia-based). A direct inversion gives 2.46 ± 0.16 kpc.
- **Evidence:** **O** Dozens of long radial filaments of shocked sulphur pointing back at a hot star with a wind near 16,000 km/s. Filament speeds are near 1,100 km/s, and 3D spectroscopy finds nearly free expansion and an inner cavity. **I** A failed Type Iax explosion that left a star behind. The cause of the filaments is unsettled.
- **Treatment:** **R** Enter between two filaments, cross the cavity, and turn at the star so the spokes converge behind it.
- **Overlap:** Low to medium. Cassiopeia A, the Crab, SN 1006 and Spaghetti are shells, knots or webs. This one is a hollow burst of straight spokes around a surviving star.
- **Insertion:** CK Vulpeculae to V838 Monocerotis. Detour 1.38e16 km. This keeps it away from Cassiopeia A.
- **Renderer:** P+B. Fitted radial filaments with a true cavity. Medium complexity. The thin lines could shimmer at distance.
- **Compatibility:** No limit changes.
- **References:** [3D expansion](https://arxiv.org/abs/2410.10940) / [Filaments and wind](https://arxiv.org/abs/2301.04809) / [Identification with 1181](https://arxiv.org/abs/2105.12384)

### 3. SS 433 / W50

- **Identity:** SS 433, V1343 Aquilae, in the W50 "Manatee" nebula.
- **Distance:** 5.5 ± 0.2 kpc, from jet light-travel asymmetry. An independent bound for W50 is 5.5-6.5 kpc.
- **Evidence:** **O** A radio corkscrew covering over two precession cycles of about 163 days, with jet speeds of 0.24c-0.28c. The jets fade, then reappear far out, and gamma rays locate shocks 25-30 pc either side. **I** A disc fed faster than the Eddington rate tips and swings the jets.
- **Treatment:** **R** Follow one corkscrew outward as it unwinds, cross the dark gap, and re-emerge at the distant shock. The time scale must be labelled.
- **Overlap:** Low to medium. Cygnus X-1, V404 Cygni and M87 have straight or no visible jets. Fleming 1 also precesses, but as a slow nebula.
- **Insertion:** Cassiopeia A to Omega Centauri. Detour 1.44e17 km, the largest inside the Galaxy and small against the route.
- **Renderer:** P+B+E, with a handoff from about 0.1 pc to tens of parsecs. High complexity. Only one scale should be dense at a time.
- **Compatibility:** No limit changes.
- **References:** [Jet geometry and distance](https://arxiv.org/abs/astro-ph/0410456) / [H.E.S.S. jet shocks](https://arxiv.org/abs/2401.16019) / [W50 shape and jet collimation](https://arxiv.org/abs/1805.10094)

### 4. WR 140

- **Identity:** WR 140, HD 193793. A WC7 and O5.5 binary.
- **Distance:** 1.518 ± 0.021 kpc from the measured orbit. Gaia-based values run from 1.64 (+0.08/-0.07) to 1.86 ± 0.08 kpc, and the orbit paper reports that tension.
- **Evidence:** **O** Webb images more than 17 nested dust shells made over about 130 years. The orbital period is 7.93 years. **I** Dust forms where the winds collide near closest approach. Shell depth comes from a wind model.
- **Treatment:** **R** Count outward through the shells, one per orbit, and pause on a single periastron at the centre.
- **Overlap:** Medium with LL Pegasi (rank 11). WR 140 is a stack of broken, repeated arcs on a clock. LL Pegasi is one continuous winding. Six existing stops separate them.
- **Insertion:** Cygnus X-1 to CK Vulpeculae. Detour 4.30e15 km.
- **Renderer:** P+B+E, with one shell shape reused at measured scales. Broad translucent layers are the performance risk, so cap the number of shells on screen.
- **Compatibility:** No limit changes.
- **References:** [Webb shells](https://arxiv.org/abs/2210.06452) / [Orbit, masses and distance](https://arxiv.org/abs/2101.10563)

### 5. GW Orionis

- **Identity:** GW Ori. Young hierarchical triple with a torn disc.
- **Distance:** 388 ± 5 pc adopted. Direct Gaia DR3 inversion gives 408 ± 10 pc.
- **Evidence:** **O** Separate dust rings, with an inner ring strongly tilted against the outer disc and shadows falling on the outer material. **I** The stars tore the disc. Whether an unseen planet helps is debated.
- **Treatment:** **R** Slide edge-on through the outer disc so the inner ring stands up out of it, then watch its shadow cross the far wall.
- **Overlap:** Low. No other stop has nested rings in different planes. Galaxy rings are flat.
- **Insertion:** Red Rectangle to the Pleiades. Detour 1.20e15 km.
- **Renderer:** P+B, with opaque dust sheets and a computed shadow. Medium complexity. Sorting tilted sheets is the main risk.
- **Compatibility:** No limit changes.
- **References:** [Disc tearing](https://arxiv.org/abs/2004.01204) / [ESO release](https://www.eso.org/public/news/eso2014/)

### 6. Slug Nebula / UM 287

- **Identity:** The Lyman-alpha nebula around the quasar UM 287 (PHL 868).
- **Distance:** z = 2.28. **10.63 Gly LT** (3,260 Mpc). Comoving distance about 5,560 Mpc.
- **Evidence:** **O** Lyman-alpha emission spanning about 460 projected kpc, well beyond the quasar's halo. Hydrogen-alpha and helium lines were detected in parts of it. **I** A cosmic web filament lit by the quasar. Line ratios suggest the structure could stretch for megaparsecs along the line of sight. Gas density and clumping are debated.
- **Treatment:** **R** Emerge from darkness inside the filament, with the quasar as a distant lamp and brightness that falls off unevenly. No galaxy should dominate the frame.
- **Overlap:** Low. Hanny's Voorwerp is quasar-lit gas beside one galaxy, on a much smaller scale. Quipu and Sloan are maps of galaxies.
- **Insertion:** Dragon Arc to RBH-1. Detour 5.90e22 km, the largest of the 20.
- **Renderer:** P+E. Soft three-dimensional gas with a light-travel illumination model. High complexity, because faint gas must be readable in a lit room without filling the panorama with blended points.
- **Compatibility:** Fits production either way: the largest coordinate is 9.8e22 km at LT and 1.67e23 km at comoving distance, against a 2e23 km limit. An isolated preview allows 1e23 km, leaving about 2% at LT. Add its id to the deep-route preview list. Use the LT anchor, as J0313-1806 does.
- **References:** [Discovery](https://arxiv.org/abs/1401.4469) / [MUSE helium emission](https://arxiv.org/abs/1811.11783) / [Hydrogen-alpha detection](https://arxiv.org/abs/1807.00054)

### 7. HR 8799

- **Identity:** HR 8799, HD 218396. Planets b, c, d and e.
- **Distance:** 40.88 ± 0.08 pc, from Gaia DR3 parallax.
- **Evidence:** **O** Direct images of four giant planets moving around one star, and carbon dioxide detected by Webb. Warm and cold dust belts bracket them. **I** Stable orbits close to an 8:4:2:1 resonance. The 2026 preprints on a possible fifth companion are not settled, so leave it out.
- **Treatment:** **R** Follow the four planets with an orbital clock, so that they return to repeating alignments. Keep planet surfaces plain, since none is resolved.
- **Overlap:** Low. It would be the first imaged planetary system. Lich has planets found by timing.
- **Insertion:** Aldebaran to Mira. Detour 1.17e15 km.
- **Renderer:** B+P+E. Medium complexity, low performance risk. Planet sizes must be enlarged and the card should say so.
- **Compatibility:** No limit changes.
- **References:** [Resonant orbits](https://arxiv.org/abs/2009.07006) / [Belts and architecture](https://arxiv.org/abs/1807.05898) / [Webb carbon dioxide](https://arxiv.org/abs/2503.13608)

### 8. Galactic Centre Radio Arc

- **Identity:** The Radio Arc, or GCRA, near G0.2-0.0. Beside the Sickle, the Pistol and the Quintuplet cluster.
- **Distance:** About 8.18 kpc, adopted from the geometric distance to Sgr A* (8,178 ± 13 ± 22 pc). Membership of the Galactic Centre region is the assumption. Depth relative to Sgr A* is not measured.
- **Evidence:** **O** More than ten narrow, nearly parallel radio filaments about 45 pc long, strongly polarised, with the thermal Sickle beside them. **I** Electrons trapped along ordered magnetic field. The origin of the strands is debated, and ALMA finds the field rotated against the filaments.
- **Treatment:** **R** Glide along the bundle like the strings of a harp, then pass through one gap. Radio is shown in labelled false colour.
- **Overlap:** Low. Sgr A* is compact and the Fermi Bubbles are smooth lobes.
- **Insertion:** Sagittarius A* to the Fermi Bubbles. Detour 1.81e15 km. It makes a clean change of scale: black hole, filaments, bubbles.
- **Renderer:** P. Straight thin curves with a separate thermal layer. Medium complexity. Aliasing is the main risk.
- **Compatibility:** No limit changes.
- **References:** [VLA polarisation](https://arxiv.org/abs/1909.08268) / [ALMA 100 GHz field](https://arxiv.org/abs/2601.02297) / [MeerKAT filament population](https://arxiv.org/abs/2201.10552) / [Galactic Centre distance](https://arxiv.org/abs/1904.05721)

### 9. HH 211

- **Identity:** HH 211 and its Class 0 protostar HH 211-mm, in Perseus.
- **Distance:** 321 ± 10 pc.
- **Evidence:** **O** Webb shows a narrow, mostly molecular jet, large bow shocks and a mirror-symmetric wiggle. Inner knots move near 100 km/s. The driving source is not seen even in the mid-infrared. **I** The wiggle may indicate an unresolved close binary.
- **Treatment:** **R** Start at a bow shock and fly up the jet to a dark, opaque core. The scene ends on something hidden.
- **Overlap:** Medium with HH 1177 in the Large Magellanic Cloud, which shows a disc and jet from a massive young star. HH 211 supplies resolved shock structure and an invisible source.
- **Insertion:** Orion Nebula to Deneb. Detour 1.05e15 km.
- **Renderer:** P, with nested bow surfaces and an occluding core. Medium complexity.
- **Compatibility:** No limit changes.
- **References:** [Webb imaging](https://www.nature.com/articles/s41586-023-06551-1) / [Mid-infrared study](https://arxiv.org/abs/2409.16061)

### 10. Comet 67P

- **Identity:** 67P/Churyumov-Gerasimenko. Jupiter-family comet mapped by Rosetta.
- **Distance:** 4.24 AU from the Sun on December 4, 2026 (JPL Horizons). The orbit spans about 1.2 to 5.7 AU, so the value must follow the simulation date.
- **Evidence:** **O** Lobes of 4.10 × 3.52 × 1.63 km and 2.50 × 2.14 × 1.64 km, with terraces, cliffs and layers around each lobe. Bulk density 532 ± 7 kg/m³. **I** Two separately layered bodies merged gently. A collapsed binary and later collisional origins are also published.
- **Treatment:** **R** Fly low along the layers through the neck, with a narrow dust jet lit from the side.
- **Overlap:** Medium. Halley is a coma-and-tail encounter, so 67P should be a landscape. Compare it directly with Arrokoth: cliffs and layers against a smooth, pale surface.
- **Insertion:** Callisto to Saturn. Detour 1.01e9 km. It keeps three small bodies from appearing in a row after Vesta and Ceres, and breaks up two systems of moons.
- **Renderer:** M, sharing the mesh path built for Arrokoth. Build an original fitted mesh, or clear the licence of any Rosetta-derived data first.
- **Compatibility:** Same body limit, body record and `DISTANT_STOPS` needs as Arrokoth. Use the current JPL orbit solution, not the 2015 elements.
- **References:** [Shape and density](https://hal-insu.archives-ouvertes.fr/insu-01322943) / [Layering](https://www.nature.com/articles/nature15511) / [Collapsed-binary alternative](https://arxiv.org/abs/1804.08735)

### 11. LL Pegasi

- **Identity:** LL Peg, AFGL 3068. Carbon star with a hidden companion.
- **Distance:** About 3,400 light-years (1.04 kpc), as adopted in the ALMA paper. SIMBAD lists no parallax and no formal error was found.
- **Evidence:** **O** A spiral traced to 10 arcsec, or about 10,000 au, with arms that split in two. Two central sources 109 au apart in projection. **I** An eccentric orbit of about 800 years winds the wind. Depth comes from gas velocities.
- **Treatment:** **R** Sink through the spiral as though down a stairwell, with one forked arm as the landmark.
- **Overlap:** Medium with WR 140, described above. Low with spiral galaxies, because the arms are shells in depth.
- **Insertion:** Carina Nebula to Cassiopeia A. Detour 4.76e15 km.
- **Renderer:** P with a fitted spiral shell. Medium complexity.
- **Compatibility:** No limit changes.
- **References:** [ALMA spiral shell](https://arxiv.org/abs/1704.00449) / [ALMA release](https://www.almaobservatory.org/en/press-releases/alma-adds-a-new-dimension-to-a-hubble-space-telescope-result/)

### 12. Barnard 68

- **Identity:** B68, LDN 57. Starless Bok globule.
- **Distance:** 125 pc commonly adopted, 150 pc in other work. No direct measurement was found. Use 125 pc and say it is uncertain.
- **Evidence:** **O** Background stars redden and vanish toward the centre, giving a measured column-density profile. **I** A cloud close to balance between pressure and gravity. Whether it will collapse is debated.
- **Treatment:** **R** Show no glow at all. The star field goes out as the cloud slides across it, then an infrared pass lets the stars back in.
- **Overlap:** Low. Every other nebula on the route emits light.
- **Insertion:** Betelgeuse to Antares. Detour 4.89e14 km. It separates two red supergiants with darkness.
- **Renderer:** P with an extinction mask over deterministic background stars. Medium complexity, low fill. Its stars should be scene-owned, so the effect is identical on one or three displays.
- **Compatibility:** No limit changes.
- **References:** [Internal structure](https://www.nature.com/articles/35051509) / [Herschel density and temperature](https://arxiv.org/abs/1208.4512)

### 13. WASP-121 b

- **Identity:** WASP-121 b, orbiting CD-38 3220.
- **Distance:** 263.2 ± 0.7 pc, from Gaia DR3 parallax.
- **Evidence:** **O** Webb found helium absorption through nearly 60% of an orbit. **I** An outflow split into leading and trailing tails. Their spatial shape is a model, and current models do not fully reproduce the data.
- **Treatment:** **R** Ride round the planet so one tail leads and the other follows. The inferred tail volume needs a clear label.
- **Overlap:** Low. Mira's tail is a stellar wake and Halley's is dust and ions. Here the gas runs ahead as well as behind.
- **Insertion:** Double Pulsar to the Helix Nebula. Detour 2.74e14 km.
- **Renderer:** B+P+E. Medium complexity.
- **Compatibility:** No limit changes.
- **References:** [Full-orbit helium observation](https://arxiv.org/abs/2510.09809) / [Journal version](https://doi.org/10.1038/s41467-025-66628-5)

### 14. Radcliffe Wave

- **Identity:** The Radcliffe Wave. It includes many clouds once assigned to the Gould Belt.
- **Distance:** The nearest part is about 0.3 kpc from the Sun (0.25 kpc in later work). Length 2.7 ± 0.2 kpc. A single distance is not meaningful, so the card should give nearest distance and length.
- **Evidence:** **O** Measured 3D distances to clouds along a narrow, undulating chain. **I** A damped wave about 160 pc high and an oscillation through the Galactic plane, from young-cluster motions. Its origin is unknown.
- **Treatment:** **R** Begin among separate clouds, then rise until they line up as one wave. Animate the oscillation slowly and state the time scale.
- **Overlap:** Low to medium. Quipu and Sloan also reveal structure from points, at a scale about a hundred thousand times larger. This one is gas, with the Sun beside it.
- **Insertion:** Deneb to the Spaghetti Nebula. Detour 1.73e14 km.
- **Renderer:** P using catalogue cloud positions. Medium complexity.
- **Compatibility:** Scene offsets near 1e17 km are far inside the limit. The detour uses an estimated midpoint 413 pc away at RA 46.5, Dec +58.5. Derive the final anchor from the published model.
- **References:** [Discovery and geometry](https://arxiv.org/abs/2001.08748) / [Oscillation](https://arxiv.org/abs/2402.12596)

### 15. 3C 75

- **Identity:** 3C 75, NGC 1128, in Abell 400.
- **Distance:** z = 0.0232. **0.318 Gly LT** (97.5 Mpc). Comoving distance 98.6 Mpc. Peculiar motion in the cluster adds some uncertainty.
- **Evidence:** **O** Two radio cores about 7 projected kpc apart, each with a jet pair, all bent the same way. X-ray gas surrounds them. **I** The galaxies are bound and moving together through cluster gas. The depth of the braiding is not known.
- **Treatment:** **R** Fly down between two neighbouring jets and look back at two separate sources.
- **Overlap:** Medium with Hercules A, 3C 321, Pictor A and 3C 236, which are single-source jets. NGC 6240 has two nuclei but no paired jets.
- **Insertion:** NGC 1275 to Stephan's Quintet. Detour 2.60e21 km.
- **Renderer:** P+G. Four curved jets around two opaque hosts. Medium complexity. Identity must survive where the jets cross.
- **Compatibility:** No limit changes.
- **References:** [Chandra release](https://chandra.si.edu/photo/2006/a400/) / [NED record](https://ned.ipac.caltech.edu/byname?objname=3C+75)

### 16. Epsilon Aurigae

- **Identity:** Epsilon Aurigae, Almaaz.
- **Distance:** About 1.01 kpc by inverting the Gaia DR3 parallax (0.988 ± 0.179 mas), or roughly 0.86-1.24 kpc. Other published values run from about 0.4 to 1.5 kpc, including 737 pc ± 10%. Use about 1.0 kpc and state the dispute.
- **Evidence:** **O** Interferometric images of a dark, tilted, elongated disc crossing a bright star during the 2009-2011 eclipse. Period 27.1 years. **I** A B-type star hidden in the disc. The bright star's mass and stage are unsettled.
- **Treatment:** **R** Let the disc take most of the star's light over the hold, then move off-axis and expose how thin it is.
- **Overlap:** Low to medium. The Double Pulsar eclipse is a fast magnetic signal. This one is a slow, solid silhouette.
- **Insertion:** Spaghetti Nebula to Lich. Detour 5.39e15 km.
- **Renderer:** B+P+E with an opaque tilted disc. Medium complexity. Luminance must change smoothly.
- **Compatibility:** No limit changes.
- **References:** [Eclipse images](https://www.nature.com/articles/nature08968) / [14 years of interferometry](https://arxiv.org/abs/1508.01909) / [Evolution models](https://arxiv.org/abs/1803.06392)

### 17. PDS 70

- **Identity:** PDS 70, CD-40 8434. Planets b and c.
- **Distance:** 112.4 ± 0.2 pc, from Gaia DR3 parallax.
- **Evidence:** **O** Two accreting protoplanets imaged inside a cleared disc, about 22 and 34 au out, and compact dust at planet c less than 1.2 au in radius. **I** The compact dust is a disc that could form moons.
- **Treatment:** **R** Cross the bright outer ring into the empty gap and settle beside the small disc at planet c.
- **Overlap:** Medium with HR 8799 and GW Orionis. HR 8799 is finished planets on clocks, GW Orionis is warped dust, and PDS 70 is a planet with its own disc. They are not adjacent.
- **Insertion:** Antares to the Double Pulsar. Detour 2.91e14 km.
- **Renderer:** P+B, sharing the dust layer from GW Orionis. Medium complexity.
- **Compatibility:** No limit changes.
- **References:** [Circumplanetary disc](https://arxiv.org/abs/2108.07123)

### 18. SDSS J1531+3414

- **Identity:** SDSS J1531+3414. The "beads on a string" cluster core.
- **Distance:** z = 0.335. **3.73 Gly LT** (1,145 Mpc). Comoving distance 1,322 Mpc.
- **Evidence:** **O** Nineteen young star clusters along a twisted chain about 27 kpc long around two merging elliptical galaxies. X-ray "wings" line up with old radio emission. **I** A past black hole outburst helped the gas cool and form stars. The chain's depth is unknown.
- **Treatment:** **R** Follow the blue beads around two old yellow galaxies. This cluster also lenses background galaxies, but the scene should leave that out.
- **Overlap:** Medium with the Antennae, Arp 194 and Stephan's Quintet. The evenly spaced chain between two old galaxies is the new element.
- **Insertion:** Cosmic Horseshoe to 3C 273. Detour 3.69e22 km.
- **Renderer:** G+P. Medium complexity.
- **Compatibility:** Inside the preview and production limits.
- **Gate:** If the chain does not read before the galaxies do, replace it with PKS 2014-55 or the Teacup.
- **References:** [Star-cluster chain](https://arxiv.org/abs/1407.2251) / [Outburst and cavity](https://arxiv.org/abs/2312.06762)

### 19. Luhman 16

- **Identity:** Luhman 16 AB, WISE 1049-5319. Nearest known brown dwarfs.
- **Distance:** 1.9938 ± 0.0003 pc, from the astrometric parallax in SIMBAD.
- **Evidence:** **O** Doppler imaging of large bright and dark regions on component B, and later maps of persistent features on both. **I** Patchy clouds, with bands supported by brightness variations. Maps are coarse and the fine structure is unresolved.
- **Treatment:** **R** Two dim, dull-red globes that differ from each other and turn visibly. Any fine cloud detail is artistic.
- **Overlap:** Medium. This is the weakest silhouette in the list, and the early route is already full of spheres. It earns its place as the only class between stars and planets.
- **Insertion:** Barnard's Star to Wolf 359. Detour 5.82e13 km.
- **Renderer:** B with a cloud shader. Low complexity.
- **Compatibility:** No limit changes.
- **Gate:** If it reads as two recoloured planets, replace it with TRAPPIST-1.
- **References:** [First cloud map](https://arxiv.org/abs/1401.8145) / [2024 weather maps](https://arxiv.org/abs/2408.09606)

### 20. Bullseye Galaxy

- **Identity:** LEDA 1313424.
- **Distance:** z = 0.0394. **0.535 Gly LT** (164 Mpc). Comoving distance 167 Mpc. The discovery release quotes 567 million light-years.
- **Evidence:** **O** Nine measured rings, faint outer emission near 70 kpc, and a gas link toward a likely intruder. **I** A small galaxy passed through the centre about 50 million years ago. This is disputed: a 2025 paper argues that the outer ring would have needed an implausible speed.
- **Treatment:** **R** Drop along the intruder's path and cross ring after ring, with spacing that widens outward. Avoid a wide face-on hold.
- **Overlap:** High. The Cartwheel, AM 0644-741, Hoag's Object and the Infinity Galaxy are rings. The justification is a repeated, radially spaced series rather than one ring, and a path through it.
- **Insertion:** GW170817 to AT 2019qiz. Detour 8.23e21 km. A cheaper slot exists beside the Cartwheel (1.59e21 km), but it would put three ring galaxies in a row.
- **Renderer:** G+P. Medium complexity.
- **Compatibility:** No limit changes.
- **Gate:** Show it next to the Cartwheel and Hoag's Object. If it looks like either, replace it with GD-1 or PKS 2014-55.
- **References:** [Discovery](https://arxiv.org/abs/2502.09722) / [Competing interpretation](https://arxiv.org/abs/2508.19421) / [Hubble release](https://science.nasa.gov/missions/hubble/hubble-investigates-galaxy-with-nine-rings/)

## Reserves, in order

| Rank | Candidate | Distance | Why it is viable | Why it is not in the 20 | Best substitute for |
| ---: | --- | --- | --- | --- | --- |
| R1 | PKS 2014-55, X-shaped radio galaxy | 0.813 Gly LT (z = 0.0608) | **O** A clear double boomerang, 1.57 Mpc long. **I** Backflow deflected by the host's hot gas. [Paper](https://arxiv.org/abs/2005.02723) | Fifth radio-lobe scene if 3C 75 is accepted | 3C 75, J1531, Bullseye |
| R2 | GD-1 stellar stream | About 8 kpc | **O** A thin stream with a gap and a spur. **I** Possibly struck by a dark object. [Paper](https://arxiv.org/abs/1811.03631) | Sagittarius is already a stream, and this one is sparse | Bullseye, Radcliffe Wave |
| R3 | TRAPPIST-1 | 12.47 ± 0.01 pc | **O** Seven transiting rocky planets. **I** One resonant chain. [Dynamics](https://arxiv.org/abs/2110.03340) | Planet surfaces are unknown, and HR 8799 already has a resonance clock | Luhman 16, HR 8799 |
| R4 | MSH 15-52 / PSR B1509-58 | About 5.2 kpc, widely adopted, source still to be confirmed | **O** Hand-shaped X-ray nebula with mapped polarisation. [Paper](https://arxiv.org/abs/2309.16067) | Pulsar nebulae are well covered, and the shape invites a novelty treatment | Pa 30, Radio Arc |
| R5 | Firefly Sparkle | 12.87 Gly LT (z = 8.296) | **O** Ten star clusters in one lensed early galaxy. [Paper](https://arxiv.org/abs/2402.08696) | Similar beads to J1531. Fits only at LT: comoving distance is 2.8e23 km, over the 2e23 km limit | J1531, Slug |
| R6 | Apep | About 2.4 kpc | **O** Four nested spiral shells with repeated cuts. **I** A third star carves them. [Paper](https://arxiv.org/abs/2507.14498) | Repeats WR 140 | WR 140, LL Pegasi |
| R7 | HH 212 | About 400 pc | **O** Very symmetric jet with measured rotation. [Paper](https://arxiv.org/abs/1706.06343) | HH 211 has better distance and Webb imaging | HH 211 |
| R8 | Circinus X-1 dust rings | 9.4 (+0.8/-1.0) kpc | **O** Four X-ray echo rings that grew over weeks. [Paper](https://arxiv.org/abs/1506.06142) | The rings are an Earth-view effect, and V838 Monocerotis is already an echo | SS 433 |
| R9 | Teacup | 1.118 Gly LT (z = 0.0851) | **O** Ionised loop and 10-12 kpc radio bubbles. [Paper](https://arxiv.org/abs/1410.4198) | Close to Hanny's Voorwerp and NGC 3079 | J1531, 3C 75 |
| R10 | Beta Lyrae | 278 ± 14 pc | **O** Resolved images of a stretched star and a thick disc. [Paper](https://arxiv.org/abs/0808.0932) | Similar staging to Epsilon Aurigae, and distorted stars already appear | Epsilon Aurigae |
| R11 | BD+05 4868 Ab | 43.61 ± 0.03 pc | **O** Transits with leading and trailing dust. **I** A rocky planet breaking up. [Paper](https://arxiv.org/abs/2501.05431) | Same shape as WASP-121 b, with no resolved image | WASP-121 b |
| R12 | NGC 474 | About 30-31 Mpc | **O** Sharp stellar shells. **I** One merger with two passes. [Paper](https://arxiv.org/abs/2111.14886) | Very faint, so readability is unproven. Held from V16 | Bullseye |
| R13 | Porphyrion | 7.28 Gly LT (z = 0.896) | **O** Jets 6.4 Mpc long in projection. [Paper](https://arxiv.org/abs/2411.08630) | Mostly a question of scale, with little shape. Held from V16 | 3C 75 |
| R14 | Perseus-Taurus shell | Centre about 0.22 kpc | **O** A 156 pc dust cavity in a 3D map. **I** Cleared by supernovae. [Paper](https://arxiv.org/abs/2109.09763) | Too close in method to the Radcliffe Wave | Radcliffe Wave |
| R15 | Minkowski's Object | 0.260 Gly LT (z = 0.0189) | **O** Young stars in the path of a jet. [Paper](https://arxiv.org/abs/2010.03139) | Near-repeat of 3C 321's jet striking a neighbour | 3C 75 |
| R16 | Daphnis | Saturn system | **O** An 8 km moon raising 0.5-1.5 km waves in the rings. [NASA](https://photojournal.jpl.nasa.gov/catalog/PIA11655) | Saturn already has several stops, and the rings need vertical relief | Comet 67P |

A reserve must pass the same placement check before use. The largest coordinate of every reserve fits production limits at the stated distance. R5 also needs the deep-route preview list.

## Not selected

### New candidates

| Candidate | Decision | Reason |
| --- | --- | --- |
| [SGR 1806-20](https://arxiv.org/abs/0802.0815) magnetar, 8.7 (+1.8/-1.5) kpc | Not selected | The flare is real, but a starquake surface would be almost entirely invented |
| [Fomalhaut](https://science.nasa.gov/missions/webb/webb-looks-for-fomalhauts-asteroid-belt-and-finds-much-more/) debris belts, 7.7 pc | Not selected | Good evidence, but a fourth disc system beside GW Orionis, PDS 70 and HR 8799 |
| [Egg Nebula](https://science.nasa.gov/asset/hubble/egg-nebula) | Not selected | Overlaps the Red Rectangle and Boomerang. Published distances differ by about three times |
| [J1407b](https://arxiv.org/abs/1912.03314) rings | Rejected | One eclipse, no repeat and an ambiguous ALMA source. The famous ring picture is a reconstruction |
| [SDSO-1](https://arxiv.org/abs/2507.15834), the arc near M31 | Rejected | Recent work places it in the Milky Way, in front of M31. Its nature and distance are disputed |
| [The Cliff](https://arxiv.org/abs/2503.16600), a little red dot | Rejected | Unresolved, and the physical model is still being tested |
| [ASKAP J1832-0911](https://arxiv.org/abs/2411.16606), 4.5 (+1.2/-0.5) kpc | Rejected | The pulses are secure, but the object is unidentified. Another blinking point |
| [Big Wheel](https://arxiv.org/abs/2409.17956), z = 3.25 | Rejected | Important as science, conventional spiral as a scene |
| [Carousel Lens](https://arxiv.org/abs/2408.10320) | Rejected | The voyage has five lens scenes. Seven sources would read as scattered arcs |
| [NGC 6505](https://arxiv.org/abs/2502.06505) Einstein ring | Rejected | Repeats the Cosmic Horseshoe and Einstein Cross |

### V16 deferrals, reconsidered

| Candidate | V17 decision |
| --- | --- |
| [Southern Crab](https://arxiv.org/abs/0803.0448) | Not selected. R Aquarii and the Red Rectangle cover its type and shape, and distance is uncertain by 27% |
| [RCW 86](https://arxiv.org/abs/1108.1207) | Not selected. SN 1006 and SNR 0509-67.5 already show Type Ia shells |
| [SDSS J1004+4112](https://arxiv.org/abs/2206.08597) | Not selected. The 2,458-day image delay is excellent evidence, but Refsdal already tells that story |
| Earendel | Not selected. Unresolved, and the Dragon Arc covers magnified stars |
| El Anzuelo | Not selected. Another lensed arc |
| Arp 147 | Not selected. The Bullseye is the stronger ring case, and even that is marginal |
| Arp 107 | Not selected. Interacting pairs are already dense |
| NGC 660 | Not selected. NGC 4650A fills the polar-ring role |
| NGC 1052-DF4 | Not selected. NGC 1052-DF2 is already present |
| Mouse Nebula | Not selected. Guitar is a stronger pulsar wake |
| PSR J2030+4415 | Not selected. Guitar already has a crossing X-ray filament |
| J1912-4410 | Not selected. AR Scorpii is the same class |
| AT 2020neh | Not selected. AT 2019qiz is already present |
| HD 101584 | Not selected. Its distance is ambiguous by a factor of three |

These 14 were reconsidered for overlap with the current roster. Fresh literature was read only for the first three. The V16 entries remain the evidence record for the rest. Older V10-V15 leads, including M90, NGC 1365, Arp 273, NGC 2207, NGC 7252, Cygnus A, SMACS 0723 and Abell 2744-QSO1, were reviewed by name. None displaced a recommendation: they are conventional spirals, interacting pairs, radio lobes, lens fields or unresolved nuclei.

## Visual diversity assessment

This uses the V16 audit's family scheme, with the 23 V16 additions and the 20 proposals assigned once each. It is a judgement about dominant appearance.

| Primary family | V16 | V17 adds | 250 total | Assessment |
| --- | ---: | ---: | ---: | --- |
| Solar System bodies | 35 | 2 | 37 | Two irregular landscapes, no more spheres |
| Spacecraft | 10 | 0 | 10 | |
| Stars, systems and clusters | 32 | 1 | 33 | Luhman 16 only |
| **Planetary systems and planet-forming discs** | 0 | 4 | 4 | New: HR 8799, WASP-121 b, PDS 70, GW Orionis |
| **Dark clouds, protostars and mapped interstellar gas** | 0 | 3 | 3 | New: Barnard 68, HH 211, Radcliffe Wave |
| Nebulae, cavities and outflows | 23 | 2 | 25 | WR 140 and LL Pegasi, both timed by orbits |
| Compact objects and close binaries | 19 | 1 | 20 | Epsilon Aurigae, an eclipse by a disc |
| Transients and remnants | 22 | 1 | 23 | Pa 30 |
| Galaxies | 51 | 2 | 53 | J1531 and Bullseye, the two most marginal |
| Gas, shocks, filaments and jets | 29 | 4 | 33 | SS 433, Radio Arc, 3C 75, Slug |
| Gravitational lenses | 5 | 0 | 5 | None added on purpose |
| Stellar streams | 1 | 0 | 1 | GD-1 in reserve |
| Large-scale structure | 3 | 0 | 3 | Saved for the next phase |
| **Total** | **230** | **20** | **250** | |

**What improves.** No conventional spiral, plain star, lens or ordinary black hole and disc is added. Two families that did not exist gain seven stops. Barnard 68 is the route's first scene defined by blocked light. The added stops also break runs of similar subjects: the two red supergiants, and the long Callisto-to-Saturn change of moon systems.

**Known repetitions, and the rule for each**

- **Four disc or planet scenes.** They must differ in action: clock, escaping gas, tilted rings with shadows, small disc in a gap. They are never adjacent.
- **WR 140 and LL Pegasi** must be reviewed side by side. If stills cannot be told apart, keep WR 140 and use a reserve.
- **Arrokoth and 67P** both have two lobes. One is smooth and turns to show thickness, and the other is a rugged low pass.
- **Five ring galaxies** would exist with the Bullseye. This is its main weakness.
- **Distribution.** Fourteen of 20 are inside the Galaxy, two are in the Solar System and four are beyond it. Extragalactic space already holds well over half the voyage, so this is intended.

## Proposed voyage insertion order

Existing stops keep their order and tokens **0-229**. New tokens **230-249** would be assigned at integration. No two new stops are adjacent. "Position" is the zero-based outbound index in the 250-stop route.

| Position | New destination | Between | Incoming / outgoing leg, km | Detour, km |
| ---: | --- | --- | --- | ---: |
| 20 | Comet 67P | Callisto and Saturn | 1.34e9 / 1.63e9 | 1.01e9 |
| 43 | Arrokoth | New Horizons and Eris | 3.63e9 / 1.56e10 | 8.84e8 |
| 52 | Luhman 16 | Barnard's Star and Wolf 359 | 9.28e13 / 6.88e13 | 5.82e13 |
| 62 | HR 8799 | Aldebaran and Mira | 1.28e15 / 2.73e15 | 1.17e15 |
| 66 | GW Orionis | Red Rectangle and Pleiades | 1.23e16 / 8.46e15 | 1.20e15 |
| 69 | Barnard 68 | Betelgeuse and Antares | 8.46e15 / 1.69e15 | 4.89e14 |
| 71 | PDS 70 | Antares and Double Pulsar | 2.98e15 / 2.21e16 | 2.91e14 |
| 73 | WASP-121 b | Double Pulsar and Helix Nebula | 1.48e16 / 1.13e16 | 2.74e14 |
| 80 | HH 211 | Orion Nebula and Deneb | 9.18e15 / 1.48e16 | 1.05e15 |
| 82 | Radcliffe Wave | Deneb and Spaghetti Nebula | 1.22e16 / 3.66e16 | 1.73e14 |
| 84 | Epsilon Aurigae | Spaghetti Nebula and Lich | 1.83e16 / 3.93e16 | 5.39e15 |
| 97 | WR 140 | Cygnus X-1 and CK Vulpeculae | 2.89e16 / 5.60e16 | 4.30e15 |
| 99 | Pa 30 | CK Vulpeculae and V838 Monocerotis | 8.79e16 / 2.07e17 | 1.38e16 |
| 104 | LL Pegasi | Carina Nebula and Cassiopeia A | 1.06e17 / 8.37e16 | 4.76e15 |
| 106 | SS 433 | Cassiopeia A and Omega Centauri | 1.70e17 / 2.37e17 | 1.44e17 |
| 109 | Radio Arc | Sagittarius A* and Fermi Bubbles | 1.10e15 / 2.37e15 | 1.81e15 |
| 204 | 3C 75 | NGC 1275 and Stephan's Quintet | 1.78e21 / 3.17e21 | 2.60e21 |
| 216 | Slug Nebula | Dragon Arc and RBH-1 | 6.38e22 / 4.99e22 | 5.90e22 |
| 228 | SDSS J1531+3414 | Cosmic Horseshoe and 3C 273 | 3.50e22 / 2.83e22 | 3.69e22 |
| 239 | Bullseye Galaxy | GW170817 and AT 2019qiz | 6.23e21 / 4.80e21 | 8.23e21 |
| 248 | *Hoag's Object, unchanged* | | | |
| 249 | *Hercules A, unchanged turnaround* | | | |

The interstellar outbound path grows by about 1.07e23 km, or 11.6%, nearly all from the Slug and J1531. The longest new leg is 6.4e22 km, below the existing longest of 1.13e23 km and far below the 1e25 km leg limit. Solar System values hold for December 4, 2026 only. Inbound travel reverses this order.

## Proposed four-stage roster

Stages group shared techniques, so each one settles a risk before the next depends on it.

| Stage | Destinations | What it must prove |
| --- | --- | --- |
| **1. Shells, strands and silhouettes** | Barnard 68, LL Pegasi, WR 140, Pa 30, Galactic Centre Radio Arc | Mostly existing techniques, in new shapes. Settles the LL Pegasi and WR 140 comparison, fine-line stability, and the extinction mask. Exercises the V17 preview registry with low risk |
| **2. Planetary systems and discs** | Luhman 16, HR 8799, WASP-121 b, PDS 70, GW Orionis | Opaque dust sheets and shadows, labelled size exaggeration, orbital clocks. The three disc scenes are judged together |
| **3. Irregular bodies, jets and eclipses** | Arrokoth, Comet 67P, HH 211, SS 433, Epsilon Aurigae | One new fitted mesh path used twice, the SS 433 scale handoff, and Solar System route and timing changes |
| **4. Large scales and the deep route** | Radcliffe Wave, 3C 75, SDSS J1531+3414, Bullseye Galaxy, Slug Nebula | The most marginal scenes and the hardest one. Includes the ring comparison and the deep-route preview entry for the Slug |

Stage 4 has the greatest chance of a substitution, so R1 and R2 should be kept ready for it.

## Projected round-trip duration

Each insertion adds two cruises, two 10 s departures and two holds. The 18 interstellar stops use the 240-900 s range. Arrokoth and 67P use the same range if added to `DISTANT_STOPS`. Holds are assumed to be authored at 45 s.

| | V16 | Added | V17 projection |
| --- | ---: | ---: | --- |
| Minimum | 121,567 s | 20 × 590 s | **133,367 s** (37 h 02 min 47 s) |
| Midpoint | 264,860 s | 20 × 1,250 s | **289,860 s** (80 h 31 min 00 s) |
| Maximum | 408,153 s | 20 × 1,910 s | **446,353 s** (123 h 59 min 13 s) |

The midpoint is 3 days 8 h 31 min, about 9.4% longer than V16. Mean holds of 35-55 s would move it to 80 h 24 min 20 s or 80 h 37 min 40 s. If the two small bodies were left on the default planet range, the midpoint would fall by 840 s. This is arithmetic from the configured ranges, not a measured replay.

| Count check | Value |
| --- | ---: |
| Existing unique destinations | 230 |
| New unique destinations | 20 |
| Total | **250** |
| Directed legs, 2 × (250 - 1) | **498** |

## Technical and scientific risks

| Risk | Where | Proposed control |
| --- | --- | --- |
| Faint extended gas is unreadable or fills the panorama | Slug, WR 140, LL Pegasi | Prototype at three-display width first. Set a budget for blended coverage, and reject any scene that needs a dark room |
| Thin lines shimmer or bloom | Radio Arc, Pa 30, 3C 75 | Minimum projected width, stable distance fading, side-by-side seam checks |
| New mesh path for irregular bodies | Arrokoth, 67P | Build one fitted, opaque path. Check the silhouette, shadowed neck and close approach depth |
| Scale handoff | SS 433, Radcliffe Wave | One dense layer resident at a time, with transition gaps measured |
| Preview rejects a deep checkpoint | Slug, R5 | Add ids to the deep-route list. No limit needs to be raised |
| New ids missing from journey validation | All | Add every new landmark and preview registry to `JourneyState` in the same change, with migration and replay tests |
| Bodies move with the date | Arrokoth, 67P | Use current orbits and recompute legs at the simulation date. 67P next comes near the Sun in 2028 |
| Disputed distance | Epsilon Aurigae, WR 140, Barnard 68, LL Pegasi | Put the range on the card. Re-check for new measurements at implementation |
| Disputed interpretation | Bullseye, Radio Arc, Pa 30, Slug | State what is observed. Do not narrate one mechanism as settled |
| Depth is invented | 3C 75, J1531, Radio Arc, WASP-121 b | Mark as reconstruction and limit off-axis camera moves |
| Data rights | 67P, Arrokoth, Radcliffe Wave | Prefer original fits to published numbers. Record source and licence before bundling anything |
| Marginal distinctness | J1531, Luhman 16, Bullseye | Use the gates and substitutes named in their entries |

The 20 recommendations need **no change** to the coordinate, leg or encounter-offset limits. The largest scene is the Slug at about 460 projected kpc (1.4e19 km), against a default offset limit of 1e21 km. If its line-of-sight extent were drawn at several megaparsecs, it would still fit. Rendering cost has not been measured for any candidate.

## Post-250 candidates

These belong to later versions about larger cosmological structure. None is proposed for V17, and nothing here changes the turnaround.

| Candidate | Why it is promising | Caution |
| --- | --- | --- |
| [Laniakea and its neighbouring basins](https://arxiv.org/abs/2409.17261) | Galaxy flows show which region gathers us in | The latest reconstruction slightly prefers that Laniakea belongs to the larger Shapley basin |
| Shapley concentration | Possible shared destination for local flows | Define as a mass concentration or as a basin, not both |
| [South Pole Wall](https://arxiv.org/abs/2007.04414) | Vast, at about 12,000 km/s recession, and hidden partly behind the Milky Way | From a reconstruction, so the edges are model-dependent |
| [Ho'oleilana](https://arxiv.org/abs/2309.00677) | A possible single shell from sound waves in the early universe, about 155 Mpc in radius | Contains the existing Boötes and Sloan stops, so the voyage would need nesting |
| Perseus-Pisces, Dipole Repeller, Local Void | Complementary filament, outflow and emptiness | Not researched in this audit |
| Cosmic Vine, SSA22 and other protoclusters | Structure still assembling, a natural sequel to the Slug | Not researched in this audit |
| Cosmic microwave background | The natural outer boundary | A surface around every observer, not a place. Needs a new distance and destination concept |
| [Giant Arc](https://arxiv.org/abs/2201.06875) and [Big Ring](https://arxiv.org/abs/2402.07591) | Striking claimed patterns | [Simulations find similar patterns by chance](https://arxiv.org/abs/2505.11072). Present only as a disputed claim |

Several of these overlap existing stops or are volumes with no single centre. The microwave background lies beyond the current 2e23 km camera limit at comoving distance. Distance conventions and limits should be settled before that roster is chosen.

## Validation and review boundary

- **Checked:** candidate identities against all 230 production names, family totals (230, 20 and 250), outbound bracket adjacency, route geometry in the production frame, projected counts and durations, and abstracts for the cited arXiv papers.
- **Geometry check:** production anchors were reconstructed and agree with recorded V16 legs to within 2%. Candidate legs are centre to centre, without authored camera offsets.
- **Not checked:** rendering cost, native readability, data licences, exact fitted shapes, most full papers, and owner visual acceptance.
- **Unchanged:** installed V16, production checkpoints, settings, rollback archives, rendering code, distance conventions and the turnaround.

This report is the only workspace change from the audit itself. **Stop here for owner and Aster review of the proposed roster.**

Decisions requested:

1. Accept, or amend, the ranked 20.
2. Confirm PKS 2014-55 and GD-1 as the first two substitutes.
3. Accept two Solar System additions, or ask for interstellar replacements.
4. Accept the four-stage grouping.
