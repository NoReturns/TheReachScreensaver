# REACH-V18-VISUAL-02: Pass 03, missing or poor maps

Status: Phobos, Deimos, Mimas and Triton implemented, awaiting owner acceptance. Callisto, Ganymede and Mercury wait for
downloads. Nothing installed or pushed. Universe commit: `ab7d12b`.

| Moon | Before | After |
|---|---|---|
| Phobos | 1440 Viking map on a ball | Stooke photomosaic on a 13.0 x 11.4 x 9.1 km ellipsoid |
| Deimos | Map with visible cuts and a flat patch, on a ball | Stooke photomosaic on a 7.8 x 6.0 x 5.1 km ellipsoid |
| Mimas | Voyager map, about 22% featureless, hard white edge | Cassini 2017 map, full coverage |
| Triton | Plain pale ball | Voyager 2 map; the unseen third is a plain tone |

- The maps are 3072 x 1536 and part of the web bundle. They work offline and in Basic and Enhanced, with no imagery
  download. The package grows by about 2.6 MB. The three replaced files stay in Git history.
- Shape is for drawing only. Navigation, framing and shadows still use the catalogue radius. Semi-axes are the published
  IAU values. The ellipsoid is a simplification: Stickney is in the map but does not dent the outline.
- Triton's pole in The Reach follows its backward orbit, so its map is turned half round about longitude 0. Mazomba and
  Akupara Maculae then fall on their published positions, and the southern cap faces the Sun, as it should in 2026.
- Changes to the originals, made by Universe `scripts/prepare-reach-moon-maps.py`: resizing; brightness (Mimas 1.5,
  Phobos and Deimos 0.5, Triton 1.1 times); on Triton also removal of the printed grid, colour reduced to a quarter of
  the exaggerated source colour, and the plain tone, blended in over 14 degrees. No detail was added.

## Limits

- The Triton flyby passes the side opposite Neptune, where Voyager's images are coarse and much is unseen.
- The sharpness of Deimos varies, and faint joins remain.
- Relief shading is part of all four source maps, so some crater shadows do not match the Sun.

## Validation

- Type check and the extended visual asset test pass: landmarks, shape, turn, and size and hash of every bundled map.
- Framing, solar ephemeris, journey, navigation persistence and fallback credit tests pass. Info card (TEST-03) and Mars
  surface (TEST-04) fail as they did before this pass.
- Globe geometry of the Moon, Mars and Rhea is numerically identical before and after.
- Matched captures at 2560 x 1440, headless: `artifacts/v18-visual-02/passes/pass03-moons.jpg` (git-ignored).

## Still to come: files to download

| Body | File | Size | Terms |
|---|---|---|---|
| Callisto | USGS `Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif` | 115 MB | Listed as public domain |
| Ganymede | USGS `Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif` | 199 MB | Not confirmed. Read the USGS page by hand first |
| Mercury | NASA [PIA15063](https://photojournal.jpl.nasa.gov/catalog/PIA15063), 6132 x 3066 JPEG | 3 MB | NASA guidelines, credit. Replaces the 4.2 GB USGS file |

## Owner preview

    & .\DeveloperTools\Launch-DestinationJump.ps1 -StagedToken 10 -ImageryMode enhanced

Tokens: Phobos 10, Deimos 11, Mimas 21, Triton 36.
