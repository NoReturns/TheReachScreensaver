# REACH-V18-BATCH11-STAGE-04 R1: one journey from Sol to the microwave sky

The owner rejected treatments A, B and C. Their CMB read as a brown noise texture fading over an
existing starfield, not as the end of a journey through the observable universe. R1 is one
different approach, shown as a single continuous round trip from Sol out to the cosmic microwave
background (CMB) and back. A, B and C remain in `../` as a record and are not changed.

Revised brief: no brown camouflage, no moving tracer lines, no artificial iris openings, and no
hard bubble at the edge of the universe. Galaxies, the cosmic web and the CMB each get a distinct
visual identity. The sense of scale comes from progression, not from adding another texture.

## What to watch

`evidence/journey.mp4`: 1280×720, 30 fps, 3,601 frames (2 min). The first minute goes outward;
the second retraces the same path frame for frame.

| Time | Camera from Sol | What is on screen | Identity |
|-|-|-|-|
| 0:00 | 100 AU | The Sun and the catalogue starfield | sharp coloured points, haloes on bright stars |
| 0:10 | 1–200 pc | Nearby stars stream past; the disc's own stars take over | same point identity, so there is no handover |
| 0:15 | 2–30 kpc | The Milky Way: the camera rises out of the disc and sees the spiral, with Sol near the frame centre | resolved star light, smooth once distant |
| 0:21 | 0.1–10 Mpc | The Milky Way shrinks to one of a few galaxies (Local Group) | oriented discs: production sizes, inclinations, types |
| 0:27 | 10–300 Mpc | Galaxies, then the local cosmic web | violet filaments, blue-white knots, black voids |
| 0:33 | 0.3–1.3 Gpc | The web at Gpc scale, galaxy groups as fine sparks along it | as above |
| 0:37 | held at 1.3 Gpc | Lookback deepens: structure further away dims to indigo and ends at the first galaxies (z ≈ 14) | indigo, receding |
| 0:51 | held | Darkness of the dark ages, then the microwave sky kindles behind everything, hottest regions first | incandescent: crimson, orange, gold |
| 0:57–1:00 | held | Turn: the camera settles, the web stays as a faint veil in front of the CMB | |

## How it differs from A, B and C

- **One renderer and one camera path.** The camera actually travels, and the scale comes from that
  travel. Nothing is projected or opened, and nothing is drawn as an iris, a ring or a shell.
- **The CMB is a place, not an overlay.** It is the last-scattering sphere, 13.86 Gpc around Sol.
  It is drawn by intersecting each pixel's ray from the camera's true position with that sphere,
  so it has real parallax: it moves more slowly than the web in front of it. It only appears
  once the observed volume has deepened past the last galaxies and the dark ages.
- **No bubble.** The camera never goes further than 1.32 Gpc from Sol (under 10% of the
  last-scattering radius), so the observable universe always surrounds it. Visible structure
  extends to a soft, Sol-centred depth of at least 3.5 times the camera distance. The camera
  always sits deep inside that volume, so the depth reads as distance, not as an edge.
- **Distinct identities.** Stars are sharp, colour-correct points. Galaxies are oriented discs
  with bulges. The cosmic web is a violet column-density glow in its own buffer, never mixed into
  starlight, with voids clipped to black. The CMB is luminous radiation in an incandescent palette
  that is unlike any other layer. No layer is a dim warm grey: the inner-disc veil that produced
  the brown look is removed and nearby galactic light resolves into points instead.
- **No tracer lines, waves or pulses.** All motion is the camera's. The only presentation
  animation is the kindling of the microwave sky.

## Particle horizon

R1 draws no particle horizon, by design. Nothing beyond the CMB is visible, and the particle
horizon (14.14 Gpc) lies 280 Mpc behind the last-scattering surface, so it cannot be seen.
Drawing it would mean drawing exactly the bubble the brief rules out. The journey's turn plays
the horizon's role: the camera stops inside the observable universe, with the earliest light on
every side, and goes home. If a statement is needed, it belongs on the card (see below).

## Implementation

Files in this folder; nothing outside `development/v18-batch11-stage04/` changed.

- `timeline.js`: frame → state. Camera distance is a monotone cubic (PCHIP) in log distance
  through ten keys. Azimuth and elevation are smooth, the observed depth deepens, and the CMB
  glow kindles. `j = min(n, LAST − n)`, so frame n and frame 3600 − n are the same state.
- `journey.js`: the fixture. One point-sprite material family with four kinds:
  - STAR: the catalogue, compressive point exposure.
  - CLOUD: resolved star light and galaxy groups, with physical flux.
  - SPRITE: galaxy discs, using the projected 3D covariance of each disc's axes.
  - SURFACE: web column density, at constant surface brightness.

  It also has the ray-traced microwave sky and a tone pass. Positions are Sol-centred parsecs,
  with the camera subtracted in float32 at each layer's own scale.
- Production data is read, never changed:
  - `stars.bin` (109,401 catalogue stars).
  - The `GalaxyModel` analytic models of the Milky Way, M31 and M33, sampled to 1.2 M, 450 k and
    140 k points.
  - `GalaxyIndex` (110,057 galaxies: catalogue plus the procedural local web to 250 Mpc).
  - `FarUniverse` web tier (260 k points to 2.6 Gpc) and deep tier (160 k to 13.8 Gpc).
  - The roster assertion (259 stops, Hercules A last) is unchanged.
- Web filaments: each web point's neighbourhood (grid search, power iteration) gives a principal
  axis. Its splat stretches along the filament up to three times and narrows across it. Splats
  near the camera keep a fixed angular width, so filaments pass by as threads, not blobs.
- Web contrast is normalised by the mean column of one reduced overview render of the whole
  view, so all panorama slices share the same normalisation.
- The CMB uses the existing Stage 04 bake (`../assets/cmb-512.f16`, WMAP nine-year ILC, monopole
  and dipole removed). No new data was downloaded.

## Science and presentation

| Element | Status | Basis |
|-|-|-|
| Star positions, colours, luminosities | observed | production catalogue (B−V colour, absolute magnitude) |
| Milky Way, M31, M33 structure | modelled | production analytic models |
| Galaxy positions, sizes, orientations | observed (catalogue) and modelled (procedural) | production `GalaxyIndex` |
| Cosmic web points | modelled | production `FarUniverse` |
| Web glow and filament elongation | illustrative | column density of the production points; elongation from local principal axes |
| Lookback colour and the first-galaxy limit | illustrative, scientifically placed | deep structure fades between 9.6 and 10.4 Gpc comoving (z ≈ 10 to 14.5); nothing is drawn between there and last scattering (dark ages) |
| CMB pattern | observed | WMAP 9-year ILC, Galactic orientation preserved, resampling error 1.45 µK rms |
| CMB geometry | modelled | sphere of comoving radius 13.86 Gpc (H0 67.4, Ωm 0.315, Ωr 9.2e-5, z* 1089.92) around Sol, seen from the camera's true position |
| CMB colours | symbolic | incandescent palette after the roughly 3,000 K emission; anisotropy contrast is enhanced (±210 µK spans the palette) |
| CMB kindling order | illustrative | regions light in order of measured temperature, hottest first |
| Exposure | presentation | rises with camera scale (about D^1.5 for galaxies), as a long exposure would; galaxy light dims by 72% and the web by 85% once the CMB is up |

Navigation geometry, the roster, anchors and distance calculations are not touched. The journey
is a finale presentation phase, not a destination.

### Suggested card entry (one line)

> Motion: illustrative scale journey from Sol to the microwave sky. Observed CMB (WMAP), shown
> in symbolic colour; nothing beyond it is observable.

## Results

All figures are from `evidence/verification.json` and `evidence/checks.json`. Headless Edge,
ANGLE/D3D11 on an RTX 4080 SUPER, 1280×720.

| Check | Result |
|-|-|
| Reversibility | 1800 of 1800 frame pairs (n and 3600 − n) identical in pixel hash and camera position |
| Cold restore | 9 addresses rendered in a fresh process, in arbitrary order (3001, 90, 1800, 2450, 333, 1700, 3600, 1222, 0): all identical to the clip |
| Luminance continuity | largest frame-to-frame change 8.3% wherever the frame is brighter than Y 0.005 (web emerging, about 0:29). In the near-black Local Group stretch it is 14% of a Y 0.0002 frame. Lookback phase 0.7%, microwave sky 5.3%, hold 0 |
| Decoded clip | 3,601 frames, 120.0 s, 98.5 MB, decodes without error; largest luminance spike 4.4 times its local median |
| GPU time (warm) | 4.0–7.8 ms per frame. Cost was 6.6 ms at the Local Group before distant clouds drew a proportional subset of points; 4.0 ms after |
| Setup | 2.9 s: production data 0.55 s, sky 0.27 s; the rest is filament analysis, cloud sampling and upload. Bounded, before the first visible frame |
| Panorama (3 × 1280 slices against one 3840 render) | at 0:10, 0:23 and 1:00: at most 2 code values, no pixel over 2. At 0:37 (frame 1100): at most 9 codes, 12 pixels over 2, from web splats centred beyond the 64 px slice padding |
| Disposal | 0 geometries and 0 textures left |
| Roster | 259 stops, Hercules A last, asserted at load |

Memory: the fixture's own process tree, with Windows counters before launch, at five journey
frames and after shutdown. No owner process was touched.

| Sample | Fixture private commit | Fixture private working set | Available RAM | Commit | Dedicated / shared GPU |
|-|-|-|-|-|-|
| before | – | – | 44,334 MiB | 19.6 GiB | 1,408 / 70 MiB |
| frames 0 to 3600 | 1,241–1,271 MiB | 788–811 MiB | 43,055–43,295 MiB | 21.2–21.3 GiB | 1,669–1,674 / 261 MiB |
| after | – | – | 44,316 MiB | 19.7 GiB | 1,408 / 70 MiB |

There was no page output in any sample, and commit limit was 70.4 GiB. The journey holds about
twice the private memory of treatments A to C (654–690 MiB): it keeps 4.3 M points (201 MB of
vertex attributes) plus the production source arrays they were built from.

## Outstanding and limitations

- **WMAP licence:** written confirmation of WMAP redistribution is still open, as recorded in
  `../REPORT.md`. The map and every rendered clip stay out of Git until it is resolved.
- **Production model artefacts stay visible:**
  - The Milky Way model's bar shows as a cross at the bulge from above.
  - The disc model has a hard outer edge.
  - The web tier's spacing (about 66 Mpc) limits filament detail at 0.3 Gpc.
- **Dark stretch:** the Local Group (about 0:22 to 0:27) is dark and sparse by nature. It reads
  as empty space between galaxies, not as a fault, but it is the quietest part of the clip.
- **Sun and stars:** the Sun has no special treatment beyond the catalogue. The opening frame has
  the Sun, the starfield and a soft LMC sprite.
- **Cost:**
  - The web is drawn twice per frame (once for the overview normalisation).
  - About 4.3 M points are resident.
  - GPU cost is 4–8 ms per frame at 1280×720 on the development GPU, which is not yet a measured
    budget for three displays.
  - Private memory is about double that of A to C (see Results).
  - Panorama slices need padding at least as wide as the largest web splat (220 px), or slice
    seams can differ by a few code values.
- **Not tested:**
  - Native fullscreen.
  - Three-display hardware (only offset slices of one view were checked).
  - Ordinary-workload acceptance.
  - Integration with the production finale director.

## Reproduction

```powershell
cd development\v18-batch11-stage04\journey
node run.mjs still 0,450,560,1000,1300,1800   # stills to ..\private\journey\
node run.mjs motion                           # evidence\journey.mp4 and evidence\motion.json
node run.mjs checks                           # evidence\checks.json, panorama slices
node run.mjs memory                           # ..\private\J-*.json via ..\baseline.ps1
python -I verify.py                           # evidence\verification.json
```

## Artifact inventory

Committed (local only, never pushed):

- `journey/REPORT.md`, `journey/timeline.js`, `journey/journey.js`, `journey/run.mjs`,
  `journey/verify.py`, `journey/sheet.py`.
- `journey/evidence/checks.json`, `journey/evidence/verification.json`.
- `../.gitignore` (journey clip, sheet and trace are ignored), and a pointer in `../REPORT.md`.

Local evidence, git-ignored. It is derived from the WMAP map, so it stays local until the licence
is confirmed:

| Path | Bytes | SHA-256 |
|-|-|-|
| `journey/evidence/journey.mp4` | 98,471,110 | 2082fb122c5586d7de9c62f8ed304076c1f532d9df6152df68e008ac2bf1e4ca |
| `journey/evidence/journey-sheet.jpg` | 735,022 | 75d3191159fb6ef0a8a53ad4704550aeb8c5f011d32978e6a11df41a13b73881 |
| `journey/evidence/motion.json` | 1,338,217 | per-frame trace, input to `verify.py` |
| `journey/evidence/disposed.json` | 29 | disposal receipt |
| `private/J-before.json`, `J-0`, `J-560`, `J-1100`, `J-1800`, `J-3600`, `J-after` | small | memory samples, input to `verify.py` |

Cleanup candidates. Each needs the owner's authorisation before deletion; nothing has been deleted:

- `development/v18-batch11-stage04/private/journey/`: 46 development stills, tuning sheets,
  panorama slices and logs, 32 MB. `verify.py` reads `pano-300*.png`, `pano-700*.png`,
  `pano-1100*.png` and `pano-1800*.png` from here, so keep those until the review closes.
- `development/v18-batch11-stage04/private/sheetj.py`: tuning helper, superseded by
  `journey/sheet.py`.
