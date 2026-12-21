# Scientific specification, V18 Batch 1

Every value below was read from the cited source. "Measured" means published from data. "Adopted" means chosen here,
for a reason given. "Artistic" means invented for the picture and said so on the card.

Implementation: `src/reach/ReachV18Batch1.ts` (values, orbits), `ReachV18Systems.ts` (geometry) in the Universe repository.

## Conventions

| Item | Choice |
|---|---|
| Earth radius | 6371 km |
| Jupiter radius | 71492 km, the equatorial radius published planet sizes refer to |
| Solar radius, astronomical unit | 695700 km; 149597870.7 km |
| Orientation on the sky | Not measured for any of the three. Each orbital pole is placed at celestial north. Adopted |
| Navigation anchors | The catalogue position and parallax distance. Nothing in the local scene moves them |
| Dates | Barycentric Julian dates of the published transits |

## WD 1856+534 b

Sources: [Limbach et al. 2025](https://arxiv.org/abs/2504.16982) (JWST) and [Vanderburg et al. 2020](https://arxiv.org/abs/2009.07282) (discovery; inclination).

| Quantity | Value | Standing |
|---|---|---|
| Position, distance | RA 284.414, Dec +53.509; 24.757 ± 0.03 pc | Measured |
| White dwarf | 0.605 ± 0.013 solar masses, 0.0121 ± 0.0002 solar radii, 4920 ± 50 K | Measured, with a white dwarf model |
| Planet radius | 0.946 ± 0.017 Jupiter radii | Measured |
| Planet mass | 5.2 (+0.7, −0.8) Jupiter masses, at most 6 | Inferred from its heat. Not used in the picture |
| Planet heat | 186 (+6, −7) K, about −87 °C | Measured |
| Orbit | 1.407939217 days, 0.02085 ± 0.0014 au, inclination 88.778 ± 0.059° | Measured. Circular orbit adopted |
| Transit | 8.0 minutes, 56% of the light hidden, grazing | Measured. The model gives 7.6 minutes and 57% |
| One side facing the star | Assumed from the tight orbit | Adopted |
| Cloud bands, haze, colours | No image or cloud map exists | Artistic |

- The published ratio of radii is 7.86. The two published radii separately give 8.03, a difference of 2%. The scene uses
  the radii and the card says "about eight times".
- The white dwarf shines with a plain hot disc: no spots, flares or active surface.
- **Left out:** the pair of red dwarfs (G 229-20) that shares the star's motion far away. Their direction from the star
  could not be read because the catalogue services were down. Drawing them at a guessed place would have been an invention.

## TRAPPIST-1

Source: [Agol et al. 2021](https://arxiv.org/abs/2010.01074), compared row by row with the NASA Exoplanet Archive.

Star: RA 346.622, Dec −5.041, 12.467 ± 0.011 pc; 0.0898 ± 0.0023 solar masses; 0.1192 ± 0.0013 solar radii; 2566 ± 26 K; turns in about 3.3 days.

| Planet | Period, days | Distance, au | Radius, Earths | Mass, Earths | Inclination | Sunlight, Earth = 1 |
|---|---|---|---|---|---|---|
| b | 1.510826 | 0.01154 | 1.116 | 1.374 | 89.728° | 4.153 |
| c | 2.421937 | 0.01580 | 1.097 | 1.308 | 89.778° | 2.214 |
| d | 4.049219 | 0.02227 | 0.788 | 0.388 | 89.896° | 1.115 |
| e | 6.101013 | 0.02925 | 0.920 | 0.692 | 89.793° | 0.646 |
| f | 9.207540 | 0.03849 | 1.045 | 1.039 | 89.740° | 0.373 |
| g | 12.352446 | 0.04683 | 1.129 | 1.321 | 89.742° | 0.252 |
| h | 18.772866 | 0.06189 | 0.755 | 0.326 | 89.805° | 0.144 |

- **Measured:** sizes, periods, transit times, orbit shapes, and the near-resonant period ratios 1.60, 1.67, 1.51, 1.51, 1.34 and 1.52 ([Luger et al. 2017](https://arxiv.org/abs/1703.04166) for the three-planet resonances).
- **Adopted:** all seven orbits share one node, because the nodes are unmeasured. The planes are known to agree within a few hundredths of a degree. Each planet keeps one face to the star. Orbits are fixed ellipses: the small shifts of minutes that the planets cause each other are left out.
- **Uncertain:** masses differ a little between papers. The picture does not use them.
- **Air:** b has little or none ([2303.14849](https://arxiv.org/abs/2303.14849)); c has no thick carbon dioxide ([2306.10150](https://arxiv.org/abs/2306.10150)); d probably has none or little ([2508.08416](https://arxiv.org/abs/2508.08416)); e is undecided ([2509.05407](https://arxiv.org/abs/2509.05407), [2509.05414](https://arxiv.org/abs/2509.05414)); f, g and h are open. The scene draws no air on any of them.

Surfaces are artistic, and each follows a constraint instead of a recolouring:

| Planet | What the surface is built from |
|---|---|
| b | Hottest. Very dark rock, few craters |
| c | Dark, bare rock with the most craters |
| d | Pale worn rock with craters and ridges |
| e | Rolling ground and mixed ridges. No water, cloud or green |
| f | Low density allows ice. Few craters, long cracks, frost on the cold side |
| g | As f, colder and rougher |
| h | Smallest and coldest. Grey ice and craters |

## Kepler-16 b

Sources: [Doyle et al. 2011](https://doi.org/10.1126/science.1210923), table 1, read through the NASA Exoplanet Archive and [Bender et al. 2012](https://arxiv.org/abs/1205.0259).

| Quantity | Value | Standing |
|---|---|---|
| Position, distance | RA 289.0758, Dec +51.7572; 75.3 ± 0.2 pc | Measured |
| Star A | 0.6897 solar masses, 0.6489 solar radii, 4450 K | Measured |
| Star B | 0.20255 solar masses, 0.22623 solar radii | Measured |
| Temperature of star B | 3200 K | **Adopted** from its mass. Not measured |
| Light of star B | 1.55% of star A | Measured in Kepler's band |
| Pair of stars | 41.07758 days, 0.22431 au, eccentricity 0.15944, inclination 90.3401° | Measured |
| Planet radius | 0.7538 ± 0.0025 Jupiter radii | Measured |
| Planet mass | 0.333 ± 0.016 Jupiter masses | Measured. Not used in the picture |
| Planet orbit | 228.776 days, 0.7048 au, eccentricity 0.0069, inclination 90.0322° | Measured |
| Cloud bands, 2.2 turns a day, colours | Nothing is known | Artistic |
| Faint trails along the three orbits | The paths are the measured orbits. The light is invented | Artistic |

- [Triaud et al. 2022](https://arxiv.org/abs/2112.06584) later measured the planet from the star's motion alone: 226.0 ± 1.7 days, 0.688 ± 0.006 au, 0.313 ± 0.039 Jupiter masses, and an eccentricity below 0.21 (an upper limit). The scene keeps the 2011 orbit, because it comes with the transit times and radii used here.
- The planet circles the balance point of both stars. The stars never eclipse exactly alike from the planet, because its orbit is tilted 0.3° from theirs.

## Speed of time

| Scene | Rate | Why |
|---|---|---|
| WD 1856+534 b | One 34-hour orbit in 8 minutes | One full turn of the sky in a normal visit |
| TRAPPIST-1 | One day in 72 seconds | From planet d, b crosses the star every 173 s and c every 434 s |
| Kepler-16 b | One 41-day turn of the stars in 2 minutes | The stars swap places every minute |

All bodies in a scene share one clock. Nothing is sped up or slowed separately.

## Brightness

Real light levels do not fit one screen. Each scene compresses them with a single curve. The curve changes brightness
only. Sizes, distances, directions and shadows stay true. Star discs are drawn slightly more coloured than the eye would
see them. Planets too small to resolve appear as points of light, as planets do in our sky.
