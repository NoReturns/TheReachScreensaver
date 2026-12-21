# 3I/ATLAS: science record, V18 Batch 3

What the scene shows, where each value comes from, and how sure it is. **M** measured, **D** derived from measurements
by this project, **E** estimated by the cited authors from a model, **R** reconstruction chosen here, **I** illustrative.

**Two times, kept apart.** The comet's *position* in the voyage is today's, from the ephemeris (it is beyond 13 au and
leaving). Its *appearance* is a reconstruction of how it looked in December 2025. Neither is presented as the other.

The rendering is the owner's accepted treatment A, "grains" (V18 Batch 3, owner visual acceptance on December 15, 2026).
The rejected treatment B is no longer in the code. Its brightness and composition values appear below only as history.

## Epoch

**12 December 2025, 00:00 TDB**, six weeks after perihelion. Hubble imaged the comet on 30 November and on 4, 12 and
27 December 2025, and three jets and the sunward anti-tail are documented across that run. 12 December is Hubble visit 2
of Hui et al. (2026), the first visit with full published geometry. The comet was then 2.08 au from the Sun, 1.82 au
from Earth, at a phase angle of 28° (D, from the SPK below).

Its position in the voyage is today's, from the ephemeris. Its appearance is that of the epoch, turned about the pole of
its orbit so that sunlight falls as it does today. This is the same rule the accepted Halley encounter follows
(appearance of the 1986 apparition, present-day geometry). The comet is now beyond 13 au and inactive enough that a
present-day appearance would show almost nothing; the accepted plan recommended a dated view for that reason.

## Orbit and ephemeris

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Eccentricity | 6.1235 | M | JPL SBDB solution JPL#55, 2026-10-21, 117 observations, arc 2025-10-03 to 2026-10-16 |
| Perihelion | 1.3520 au, 29 Oct 2025 10:36 TDB | M | same |
| Inclination | 175.24° (retrograde, 5° from the ecliptic) | M | same |
| Hyperbolic excess speed | 58.0 km/s | D | from a = −0.26388 au |
| Speed at perihelion | 68.4 km/s (42 miles a second) | D | vis-viva |
| Non-gravitational A1, A2, A3 | 4.6e−8, −9.6e−9, −8.3e−9 au/d² | M | same solution (included in the SPK) |
| Orbit pole | RA 98.88°, Dec −70.20° | D | scene axes |

- **Ephemeris:** a JPL Horizons SPK (SPK-ID 1004083, 2020–2050) fitted into a copy of the Batch 2 pack by the accepted
  Batch 2 method (16-day Chebyshev records). Worst fit error 2.4 m. Existing coefficients are byte-identical.
- **Independent check:** the SPK reproduces Horizons vectors on 12 Dec 2025, 3 Dec 2026 and 15 Dec 2029 to 0.0 km.
- **Cross-check with the literature:** on 12 Dec 2025 the SPK gives position angles of 293.0° for the anti-solar
  direction and 109.5° for −V. Hui et al. list 293.0° and 109.4° for that visit.
- **In the voyage** the comet moves on a straight line through today's position and velocity, renewed from the pack on
  the day the voyage starts. At 14 au the Sun bends the true path about 110 km a day (387 km after a day and a half,
  measured by `validate.mjs`), under a ten-millionth of a radian as seen from Earth.
- **Reference track** (the fallback when no pack is loaded) is barycentric, as its `centre: null` means. A first version
  was heliocentric by mistake, 755,000 km off; the validation caught it and it was regenerated.

## Nucleus

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Effective radius | 1.3 ± 0.2 km (radius of a sphere with the measured cross-section, 0.22 ± 0.07 km²), for an assumed geometric albedo 0.04 | M (albedo assumed) | Hui et al. 2026, HST Nov 2025–Jan 2026 |
| Earlier limits | < 2.8 km (HST, July 2025); ≲ 4 km (aperture photometry) | M | Jewitt et al. 2025; Hui et al. 2026 |
| Radius from non-gravitational acceleration | 1.5 ± 0.1 km (≤ 1.9 km for κ = 1) | E | Hui et al. 2026 |
| Conflicting estimates | 0.26–0.53 km and > 2.5 km from short-arc models | E | listed by Hui et al., who attribute them to short arcs |
| Lightcurve range | ≥ 0.8 mag in one epoch | M | Hui et al. 2026 |
| Axis ratio | ≈ 2:1 if the range is rotational; less if dust contributes | E | same |
| Rotation period after perihelion | Not determined; likely ≳ 1 h (a lower bound only) | M | same |
| Pre-perihelion lightcurve period | 16.16 ± 0.01 h (amplitude ~0.3 mag, 2–29 July 2025); 16.79 h in another study | M | Santana-Ros et al. 2025; de la Fuente Marcos et al. 2025 |
| **Shape used** | 1.96 × 1.12 × 1.03 km semi-axes, geometric mean 1.31 km, ratio 1.9; radius of equal volume of the mesh 1.25 km | R | chosen so the effective radius matches the measured 1.3 km |
| **Surface used** | rimmed pits, terraces, smooth dusty plains, dark slightly red | R | by analogy with 1P, 9P, 67P, 81P, 103P; nothing on 3I is resolved |
| **Spin used** | 16.2 h about the short axis (after the pre-perihelion 16.16 h); the axis circles 20° from the Sun line every 7.2 h | R | see jets |

## Dust

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Dust production | ~180 kg/s at 2 au inbound; 405 kg/s extrapolated to perihelion | E | Jewitt & Luu 2025 (assume 100 µm grains, 1000 kg/m³) |
| Heliocentric dependence | r^−1.8 inbound | M | Jewitt & Luu 2025 |
| Activity index outbound | 4.5 ± 0.3 (so production about r^−2.5) | M / D | Hui et al. 2026 |
| Dominant grain size | effective radius ~100 µm | E | Jewitt & Luu 2025 |
| Ejection speed | ~5 m/s for those grains | E | same |
| Activity onset | ~6.3 au (TESS photometry); 5.7 au or ~9.8 au, two rough estimates for nucleus radii of 2.8 km and 1 km | M / E | Jewitt & Luu 2025 |
| Early morphology | sunward fan, no tail in early July 2025 ground images (a very faint tail in Hubble images of 21 July); obvious tail from about 29 July | M | Jewitt & Luu 2025 |
| Tail direction | near −S and −V, slight preference for −V | M | same |
| Opposition surge | 0.2 mag, 3° wide | M | Hui et al. 2026 |

**The large-scale dust is a Finson–Probstein model computed for this project** (`DeveloperTools/v18-batch03/dust.py`, D):
360,000 grains released from 2 May 2025 (6.3 au) to the epoch, at times weighted by the production history above, with
radii from 1 µm to 1 cm, speeds of 5 m/s × (s/100 µm)^−0.5 × (r/2 au)^−0.5, over the sunward hemisphere. Each moves under
(1 − β) times the Sun's gravity, β = 0.57 / s[µm], integrated relative to the nucleus's SPK path.

Assumptions in the model (R): the size distribution (cross-section per logarithmic interval rising as s^0.5 below 100 µm
and falling as s^−0.7 above, so 100 µm grains dominate the light, as observed); the speed law; the ±40% spread of speeds;
release over the sunward hemisphere only; and no fragmentation or sublimation of grains.

**Check against the measurement.** Seen from Earth on the epoch, the model's cross-section within 10,000 km of the
nucleus is 5,596 km². Jewitt & Luu measured 4,340 km² inside a 10⁴ km radius on 30 September 2025, inbound at
1.71 au (their Table 2, albedo 0.04 assumed; the aperture is in their text, the table value was read through a
summary of the page and should be checked once more against the typeset table). The model's day is 2.08 au outbound, after the production peak, so agreement within a factor 1.3 is as close
as the inputs allow (D).

**What it shows.** Seen from Earth on the epoch, the model's dust beyond 20,000 km lies mostly at position angles 98–112°,
around −V (109°), the side of the sky toward the Sun. That is where observers recorded the sunward "anti-tail". In the
model it is not a jet toward the Sun: it is dust left behind along the path, seen from almost in the orbit's plane (Earth
is within a few degrees of it). In three dimensions 94% of the model's grains lie on the side away from the Sun. The
scene shows this by starting from the telescopes' viewpoint and then rising above the orbit plane.

**Unresolved.** Several authors describe a collimated sunward jet reaching 400,000–500,000 km (amateur images of 14–15
December 2025, reported by Loeb). Those lengths are from blog-level sources and differ between them. The model does not
rule out a real sunward jet; it shows that the projected trail alone produces a sunward-looking feature at the
observed position angle.

## Jets and their wobble

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Jets | three, about 120° apart on the sky, plus the anti-tail | M | Scarmato & Loeb 2026, HST 30 Nov – 27 Dec 2025 (4 epochs, 21 frames) |
| Mean position angles | jet 1: 55°; jet 2: 290°, near anti-sunward; jet 3: 170° | M | same, Fig. 3 caption |
| Wobble | jet 2: ±20° every 7.20 ± 0.05 h; jet 1: ±12.8° every 2.911 h; jet 3: ±12.6° every 4.299 h | M (periods E) | same; the ±0.05 h is for jet 2 only; the authors call the jet 1 and 3 periods likely aliases or harmonics; reduced χ² ≈ 3.0 (jet 1) and 1.5 (jet 3) |
| Interpretation | precession or nutation, axis within ~20° of the Sun line | E | same authors' reading |
| Independent confirmation | none found | — | sparse sampling: 4 epochs, 21 frames, manual PAs |

**Used:** the three mean directions on the sky at the published angles, each tilted toward Earth (R), which leaves the
measured position angles unchanged: 35° for jets 1 and 3, and 55° for jet 2. Jet 2 lies near the terminator; 55° is
the least tilt that keeps its whole ±20° wobble at least 5° on the sunlit side (at the 28° phase angle Earth and Sun
were on the same side). Each jet circles its mean direction
with the published amplitude and period (M). How much dust each carries (jet 2 dominant) and their widths of 7–9° are R.
18% of the young dust leaves the whole sunlit side (R).

## Gas

| Quantity | Value | Kind | Source |
|---|---|---|---|
| CO2/H2O | 7.6 ± 0.3, among the highest of any comet | M | Cordiner et al. 2025, JWST NIRSpec, 6 Aug 2025 |
| CO/H2O | 1.65 ± 0.09 | M | same |
| SPHEREx | CO2 coma to ≥ 420,000 km; H2O slightly extended | M | Lisse et al. 2026, 1–15 Aug 2025 ("no jets" is in their conclusions, read only through a summary) |
| Water production | (3.2 ± 1.0) × 10^29 /s at 1.40 au | M | Combi et al., as cited by Hui et al. 2026; another study is 10× lower |
| Colour | distinctly bluer than the Sun (LASCO); gas emission consistent with a substantial share of the light near perihelion | M | Zhang & Battams 2025, PASP 138, 014403 (2026) |
| Green coma, blue-tinted ion tail | amateur imaging, late Nov – Dec 2025 | M (qualitative) | APOD 2025 December 1 |
| CO+ ion tail | near the anti-solar direction, 30 Nov and 2 Dec 2025 | M | WEAVE spectroscopy, as reported |

**Used:** a soft green C2 glow (Haser-like, 60,000 km scale) and a blue CO+ tail within a few degrees of anti-solar,
with streaming rays. Their brightness and structure are I. CO2 itself does not glow in visible light and is not drawn.

## Brightness

- Dust brightness follows its cross-section: a column with optical depth τ returns τ times the light of a lit face of the
  nucleus at the same albedo (0.04), shaped by a comet-dust phase function (strong forward and back scattering).
- **Brightened** beside the nucleus 24 times. The camera keeps the Sun behind it, where dust scatters least. The card
  states the number. (Rejected treatment B, looking toward the Sun, used 12.)
- **Exposure follows the view** as a telescope's would. It rises smoothly with the camera's distance (a fixed table in
  `Coma.ts`, at most 3% per 1% of distance), about in proportion to distance, and somewhat more for the views of the
  inner coma, where the nucleus no longer fills the frame.
- **Faint outer dust is enhanced** as in processed telescope images (the 1/ρ normalisation): light from dust farther than
  3,000 km from the nucleus is raised as (r / 3,000 km)^0.8, but never beyond the camera's own distance, so a view from
  inside the cloud is not enhanced. Without it the tail would be about 50 times fainter than the coma core and invisible
  at any exposure that leaves the core unsaturated. The card says "faint outer dust more, as in processed telescope
  images".
- Starlight behind the dust is dimmed by the true optical depth, without the brightening. It is tiny everywhere
  (τ ≈ 0.02 grazing the nucleus).
- The nucleus is drawn with the accepted Batch 2 surface shader and shadow maps. Dust in its shadow is dark.

## Distinguishing characteristics shown

1. An open, hyperbolic path: the comet will never return; it is shown where it is now, leaving.
2. The sunward-looking anti-tail and its origin as trailing dust seen from the orbit plane.
3. Three wobbling jets whose periods were measured.
4. A CO2-rich, comparatively dust-poor coma (stated on the card; CO2 is invisible).
5. A small, dark nucleus inside a coma far larger than itself.

## Excluded

Artificial or technological interpretations, alleged course changes, unverified fragments, the claimed exact relation
between jet periods, and any present-day activity.

## Sources

- Hui, Jewitt, Mutchler, Agarwal, Kim 2026, *Nucleus and Postperihelion Activity of Interstellar Object 3I/ATLAS Observed by Hubble Space Telescope*, accepted to ApJL. [arXiv:2601.21569](https://arxiv.org/abs/2601.21569) (v2). Publisher link, not checked: [IOP](https://iopscience.iop.org/article/10.3847/2041-8213/ae471c)
- Jewitt & Luu 2025, *Pre-perihelion Development of Interstellar Comet 3I/ATLAS*, ApJL. [arXiv:2510.18769](https://arxiv.org/abs/2510.18769) (v3). Publisher link, not checked: [IOP](https://iopscience.iop.org/article/10.3847/2041-8213/ae1832)
- Scarmato & Loeb 2026, *Periodic Wobble of the Post-Perihelion Jet Structure Around 3I/ATLAS*. [arXiv:2602.18512](https://arxiv.org/abs/2602.18512) (v2); the arXiv record gives no journal reference, and the publisher link used earlier was not confirmed: [IOP](https://iopscience.iop.org/article/10.3847/1538-4357/ae8a4a). Earlier version, with a window from 20 November: [arXiv:2601.10860](https://arxiv.org/abs/2601.10860)
- Santana-Ros et al. 2025, *Temporal Evolution of the Third Interstellar Comet 3I/ATLAS: Spin, Color, Spectra and Dust Activity*, A&A 702, L3. [arXiv:2508.00808](https://arxiv.org/abs/2508.00808)
- de la Fuente Marcos et al. 2025, *Assessing interstellar comet 3I/ATLAS with the 10.4 m Gran Telescopio Canarias and the Two-meter Twin Telescope*, A&A 700, L9. [arXiv:2507.12922](https://arxiv.org/abs/2507.12922)
- Cordiner et al. 2025, *JWST detection of a carbon dioxide dominated gas coma surrounding interstellar object 3I/ATLAS*. [arXiv:2508.18209](https://arxiv.org/abs/2508.18209)
- Lisse et al. 2026, *SPHEREx Pre-Perihelion Mapping of H2O, CO2 and CO in Interstellar Object 3I/ATLAS*. [arXiv:2512.07318](https://arxiv.org/abs/2512.07318)
- Zhang & Battams 2025, *Rapid Brightening of 3I/ATLAS Ahead of Perihelion*, PASP 138, 014403 (2026). [arXiv:2510.25035](https://arxiv.org/abs/2510.25035)
- Lisse et al. 2026, *SPHEREx Re-Observation of Interstellar Object 3I/ATLAS in December 2025*, RNAAS: pear-shaped, solar-pointing dust of large icy grains (the abstract does not mention an anti-tail). [arXiv:2601.06759](https://arxiv.org/abs/2601.06759)
- NASA APOD, 2025 December 1. [apod.nasa.gov/apod/ap251201.html](https://apod.nasa.gov/apod/ap251201.html)
- JPL Small-Body Database and Horizons, solution JPL#55. [ssd.jpl.nasa.gov](https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=3I)
- Secondary only, for the reported anti-tail length: [Loeb, Medium](https://avi-loeb.medium.com/the-anti-tail-of-3i-atlas-is-larger-than-the-distance-to-the-moon-0862b138bf62)

## Verification of the citations (closeout, December 15, 2026)

Each quantitative claim above was checked against the arXiv text of its source (latest version). Results:

- **Confirmed word for word:** Hui et al.: effective radius 1.3 ± 0.2 km at p_V = 0.04, cross-section, 1.5 ± 0.1 km
  and ≤ 1.9 km from the non-gravitational acceleration, < 2.8 km and ≲ 4 km limits, ≳ 0.8 mag and ≳ 2:1, rotation
  ≳ 1 h, activity index 4.5 ± 0.3, opposition surge ~0.2 mag over 3° ± 1°, visit 2 on 12 December 2025 with position
  angles 293.0° and 109.4°, water (3.2 ± 1.0) × 10²⁹ /s at 1.401 au after Combi et al. Jewitt & Luu: 180 kg/s at 2 au,
  405 ± 10 kg/s at perihelion, r^−1.8, 100 µm and 1000 kg/m³ (assumed), 5 m/s, 6.3 au, the tail's direction, 10⁴ km
  apertures. Scarmato & Loeb: three jets, four epochs, 21 frames, angles, amplitudes and periods, the axis within about
  20° of the Sun line. Cordiner et al.: 7.6 ± 0.3, 1.65 ± 0.09, NIRSpec on 6 August 2025 at 3.32 au. Lisse et al.:
  ≥ 4.2 × 10⁵ km, slightly extended water, 1–15 August 2025. Santana-Ros et al.: 16.16 ± 0.01 h.
- **Corrected here:** the radius is an *effective* radius; the ±0.05 h applies to jet 2 only; the pre-perihelion
  16 h period comes from Santana-Ros et al. and de la Fuente Marcos et al., not from Scarmato & Loeb; the 5.7–9.8 au
  onset is two radius-dependent estimates, not a model range; "no tail in July" holds for ground images only; the
  SPHEREx re-observation abstract does not mention an anti-tail; Scarmato & Loeb's journal is not confirmed; Zhang &
  Battams is published (PASP); the jet angles are in a figure caption, not Table 1.
- **Read only through a summary of the page:** the 4,340 km² of Jewitt & Luu's Table 2 and "no jets in the gas" of
  Lisse et al. Neither changes the scene. Check both against the typeset papers before production integration.
- **Not re-checked in this pass:** APOD 2025 December 1, WEAVE, the Loeb blog, the JPL solution (the SPK itself was
  checked against Horizons).
- **No material discrepancy** affects the accepted appearance or the physical model: every value the renderer uses is
  unchanged by these corrections.
