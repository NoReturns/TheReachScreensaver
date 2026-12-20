# REACH-V18-VISUAL-02: Pass 03, missing or poor maps

Status: all seven bodies implemented, awaiting the consolidated owner review. Nothing installed or pushed.

Universe commits: `ab7d12b` (Phobos, Deimos, Mimas, Triton) and `b94a490` (Mercury, Callisto, Ganymede).

| Body | Before | After |
|---|---|---|
| Phobos | 1440 Viking map on a ball | Stooke photomosaic on a 13.0 x 11.4 x 9.1 km ellipsoid |
| Deimos | Map with visible cuts and a flat patch, on a ball | Stooke photomosaic on a 7.8 x 6.0 x 5.1 km ellipsoid |
| Mimas | Voyager map, about 22% featureless, hard white edge | Cassini 2017 map, full coverage |
| Mercury | Generated surface, almost no craters | MESSENGER grayscale map, over 99.9% coverage |
| Callisto | Blurred band between sharp regions | USGS Voyager and Galileo mosaic |
| Ganymede | Sharp and smeared terrain side by side, no colour | USGS Voyager and Galileo mosaic with restrained colour |
| Triton | Plain pale ball | Voyager 2 map; the unseen third is a plain tone |

- The maps are 3072 x 1536, and 4096 x 2048 for Mercury, which is held on screen for minutes. They are part of the web bundle. They work offline and in Basic and Enhanced, with no imagery
  download. The package grows by about 7.7 MB. The five replaced files stay in Git history.
- Shape is for drawing only. Navigation, framing and shadows still use the catalogue radius. Semi-axes are the published
  IAU values. The ellipsoid is a simplification: Stickney is in the map but does not dent the outline.
- Triton's pole in The Reach follows its backward orbit, so its map is turned half round about longitude 0. Mazomba and
  Akupara Maculae then fall on their published positions, and the southern cap faces the Sun, as it should in 2026.
- Changes to the originals, made by Universe `scripts/prepare-reach-body-maps.py`: resizing; brightness (Mimas 1.5,
  Phobos and Deimos 0.5, Triton 1.1, Mercury and
  Callisto 4, Ganymede 1.5 times); on Triton also removal of the printed grid, colour reduced to a quarter of
  the exaggerated source colour, and the plain tone, blended in over 14 degrees. No detail was added.
- Mercury, Callisto and Ganymede: areas without data near the poles are a plain tone (0.2%, 0.9% and 0.4% of the surface),
  and the brightest spots are compressed instead of clipped. Ganymede's source has colour in only some of its images, with
  hard edges, so the colour is smoothed and reduced to about a third.

## Limits

- The Triton flyby first passed the side opposite Neptune, where much is unseen. Universe `4201bd3` moved it to the
  photographed side at the owner's request; see [PASS-04.md](PASS-04.md).
- The sharpness of Deimos varies, and faint joins remain.
- Relief shading is part of all four source maps, so some crater shadows do not match the Sun.

- Callisto and Ganymede keep visible joins between sharp and coarse images. These are real coverage differences.
- Mercury's map is gray because the source is. Its rotation in The Reach is not tied to the real date, which predates this
  pass, so the face shown to the Sun is not the true one for that day.

## Provenance and rights

Originals and labels are kept in `C:\Storage\ReachImageryStaging` (`phase4ge`, `phase4gf`, `visual02-pass03`). The preparation
script refuses any original whose SHA-256 differs. Credit, terms and changes for each map are in the bundled manifest.

| Body | Original | Rights |
|---|---|---|
| Mercury | NASA PIA15063, 3.1 MB | [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/): credit, no endorsement. The page also points to the MESSENGER image use policy; see below |
| Callisto | USGS 1 km mosaic, 115 MB | Public domain, credit requested |
| Ganymede | USGS 1.4 km colour mosaic, 199 MB | Public domain, credit requested. Evidence below |
| Others | See `REPORT.md` | NASA media guidelines, or PDS public domain with citation |

Ganymede evidence, read on 2026-12-20:

1. The label published beside the file names the USGS Astrogeology Science Center as producer.
2. [USGS policy](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits): USGS-produced data is in the
   U.S. public domain; credit is requested.
3. USGS marks [its Ganymede mosaic from the same Voyager and Galileo data](https://www.usgs.gov/media/images/ganymede-image-mosaic-based-galileo-and-voyager)
   "Public Domain".

Not seen: the use constraints field on the product page itself. That site refuses automated reading.

MESSENGER: a search summary of the mission's usage statement describes free use with credit for non-commercial educational
and public information purposes. The page itself did not respond. This suits a free screensaver. Check it before any
commercial distribution.

## Validation

- Type check and the extended visual asset test pass: landmarks, shape, turn, and size and hash of every bundled map.
- Framing, solar ephemeris, journey, navigation persistence and fallback credit tests pass. Info card (TEST-03) and Mars
  surface (TEST-04) fail as they did before this pass. The fallback credit test now expects Mercury to have a bundled map.
- Map centres confirmed from named features: Caloris, Debussy, Kuiper and Rembrandt; Valhalla, Asgard, Burr and Lofn;
  Osiris, Tros, Cisti and Galileo Regio.
- Globe geometry of the Moon, Mars and Rhea is numerically identical before and after.
- Matched captures at 2560 x 1440, headless: `pass03-moons.jpg` and
  `pass03-mercury-callisto-ganymede.jpg` in `artifacts/v18-visual-02/passes/` (git-ignored).

## Owner preview

    & .\DeveloperTools\Launch-DestinationJump.ps1 -StagedToken 10 -ImageryMode enhanced

Tokens: Mercury 8, Phobos 10, Deimos 11, Ganymede 18, Callisto 19, Mimas 21, Triton 36.
