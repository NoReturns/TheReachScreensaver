# Science, V18 Batch 2

Labels: **measured**, **reconstructed** (worked out from measurements), **illustrative** (invented to fit what is known).

## Hyperion

| Quantity | Value used | Status and source |
|---|---|---|
| Size | 362 × 211 × 269 km drawn; mean diameter 266 km. Published mean radius 135 ± 4 km, about 360 × 266 × 205 km | Measured. Thomas and others, Cassini |
| Density, porosity | About 0.55 g/cm³, more than 40% empty | Measured, Cassini |
| Giant basin | About 250 × 200 km wide, 35 km deep, with a broad central rise and bright landslides | Size from Cassini images. Detailed form sculpted |
| Pits | 12,500 bowls, 1.5 to 9.5 km in radius, deep for their width. 46 older, shallower craters | The look is measured. **The place of every pit is illustrative** |
| Dark floors | Reddish dark dust in the pits, strongest in the basin | Measured pattern, illustrative placement |
| Brightness | Geometric albedo near 0.4. Drawn at natural exposure | Measured (Verbiscer and others) |
| Rotation | Starts at 4.255 times the orbital rate, close to the long axis, as Cassini found on 25 Sept 2005 | Measured (Harbison 2011; Goldberg and Batygin 2024) |
| Tumble after that | Solved from three unequal moments (0.314, 0.542, 0.474) and Saturn's pull | **Reconstructed example.** The motion is chaotic, so the real orientation today cannot be calculated |
| Orbit | NAIF `sat441.bsp`, 2020 to 2050 | Measured |

**Main limitation:** the archive with the measured shape model (Thomas, 30,000 plates) refused the download. As agreed, it was
tried once. The body was sculpted from the published dimensions and Cassini images, so it is recognizable but is not a map.
The real model can replace it: save `Hyperion_30k_plt.tab` by hand and change the first step of `meshes.py`.

## Didymos and Dimorphos

**Epoch shown: after the DART impact, as Hera saw the pair in November and December 2026.**

| Quantity | Value used | Status and source |
|---|---|---|
| Didymos | 729 m mean diameter (published 730 ± 17 m), equatorial ridge, landslides | Measured. DART shape model, PDS |
| Dimorphos | 146 m mean diameter without its boulders (published 151 ± 5 m). One face flattened into a crater nearly as wide as the body | Size measured. Flattening seen by Hera. **Its depth and rim height are illustrative** |
| Where the crater is | DART's impact point, 264.3° E, 8.84° S | Measured |
| Separation | 1,152 m mean, eccentricity 0.027 | Measured after the impact (Scheirich and others 2024) |
| Orbit | 11.3675 h, retrograde to the ecliptic, pole RA 65.0°, Dec −73.1° | Measured |
| Didymos's day | 2.26 h, same direction as the orbit | Measured |
| Dimorphos's tumble | One plausible tumble | Hera reports tumbling. Axes and periods are not published, so **the motion is illustrative** |
| Boulders | 3,054 on Didymos and 4,721 on Dimorphos, true solids | Sizes follow the images. Single boulders are illustrative |
| Path around the Sun | JPL Horizons, 2020 to 2050 | Measured |

**The boulder impact is an artistic addition.** It is not DART and not an observed event. See [REVISION-02R.md](REVISION-02R.md).

Deliberately absent: the 2022 DART impact itself, an explosion, a lasting debris cloud and the 2022 tail.

**Expect change.** Hera surveys the pair until about mid-2027. A new shape needs new files from `meshes.py`; the camera, orbit
and code stay. Hera's pictures were used for comparison only. Their reuse terms were not confirmed, so they are not shipped.

## Chariklo

| Quantity | Value used | Status and source |
|---|---|---|
| Body | 143.8 × 135.2 × 99.1 km semi-axes | Measured by star occultations (Morgado and others 2021) |
| Brightness | Albedo 3.7% | Measured |
| Day | 7.004 h | Measured |
| Inner ring C1R | 385.9 km mean radius, 4.8 to 9.1 km wide around the ring, denser where narrow, crowded edges in some places | Measured, see [RINGS-02R2.md](RINGS-02R2.md). Mean depth 0.44 |
| Outer ring C2R | 399.8 km mean radius. Blocks as much light as a solid band 0.117 km wide | Measured. Drawn about 1 km wide with that blocking power, because its real width is not resolved |
| Eccentricity | 0.0065, ±2.5 km. The outer ring's long axis lies 49° from the inner one's | Within the measured limits (under 0.022, circle fit within 3.3 km). The values chosen are illustrative |
| Orbital motion | Each particle on its own orbit. Inner material overtakes outer | Kepler's law |
| Particles | 390,000 swarms, 35 to 450 m, each standing for many metre-sized particles. Clumps from 1 to 60 km | **Illustrative.** Single particles cannot be seen at this scale |
| Gap | 7.1 to 12.4 km edge to edge | Follows from the above. Observed separation varies by 2 to 4 km |
| Ring plane | Pole RA 151.03°, Dec +41.81° | Measured |
| Ring brightness | 2.6 times the body, seen as in 2013 | Follows the 2013 measurement: the ring reflects about 7 to 9% (± 4%), the body 3.7%. Body and ring are brightened alike |
| Surface and craters | All of it | **Illustrative.** No telescope has seen Chariklo as more than a dot |

**Rings not shown:** no third ring and no shepherd moon is confirmed, so none is drawn. C2R itself may vary with time.

**Nothing is widened or magnified.** Closer framing and exact pixel coverage make the rings visible.

**Body and rings do not shade each other now.** The Sun stands 51° above the ring plane, so both shadows miss. The body's
shadow reaches the rings from about 2037, and the renderer supports that. A ring shadow on the body is not implemented.

## Positions and dates

- Voyage distances use the offline ephemeris, 2020 to 2050. Outside these years there is no position, and nothing is substituted.
- The drawn place of each body is taken from the same ephemeris for the current day. This matters for Hyperion: Titan bends
  its orbit, and one fixed ellipse would be 55° wrong after a year. Saturn is therefore where it belongs, within 0.002°.
- Rotation and the mutual orbit are sped up by the visit clock. They never move a body through the Solar System.

## Sources

- Hyperion: [Goldberg and Batygin 2024](https://arxiv.org/abs/2410.19518); NASA Photojournal
  [PIA07740](https://photojournal.jpl.nasa.gov/catalog/PIA07740), [PIA07761](https://photojournal.jpl.nasa.gov/catalog/PIA07761),
  [PIA07768](https://photojournal.jpl.nasa.gov/catalog/PIA07768), [PIA06243](https://photojournal.jpl.nasa.gov/catalog/PIA06243)
- Didymos: DART shape models, [NASA Planetary Data System](https://pds-smallbodies.astro.umd.edu/); Hera reports of
  3 and 14 December 2026, [ESA](https://www.esa.int/Space_Safety/Hera); Naidu and others 2024; Scheirich and others 2024
- Chariklo: [Morgado and others 2021](https://arxiv.org/abs/2107.07904); [JWST ring study, 2510.06366](https://arxiv.org/abs/2510.06366);
  [discovery of the rings, 1409.7259](https://arxiv.org/abs/1409.7259); [ring structure, 1706.00207](https://arxiv.org/abs/1706.00207);
  [longitude variation, Gomes-Júnior and others 2025](https://royalsocietypublishing.org/doi/10.1098/rsta.2024.0199) (summary only read)
- Boulders near Dimorphos: [Hubble, 2307.12506](https://arxiv.org/abs/2307.12506); [fate of slow boulders, 2402.04145](https://arxiv.org/abs/2402.04145)
- Orbits: [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [NAIF](https://naif.jpl.nasa.gov/)
