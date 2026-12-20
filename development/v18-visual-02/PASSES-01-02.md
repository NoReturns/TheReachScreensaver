# REACH-V18-VISUAL-02: Passes 01 and 02

Status: implemented. The owner previewed and accepted the Sun, Pluto and Rhea on 2026-12-20.
The other corrected destinations have not been individually reviewed. Nothing installed, no setting or journey changed, nothing pushed.

| Pass | Universe commit | Screensaver |
|---|---|---|
| Before | `64dcbd2` | |
| 01 Stellar recipes | `f4945ed` | `DeveloperTools/test-reach-pinned-production-recipes.mjs` |
| 02 Map orientation | `0801de0` | |

The two commits share no files. Either can be reverted alone.

Method: headless, Enhanced imagery from the installed asset folder (read only), the planner's build settings and jump
route, 2560 x 1440, 2026-12-20. Pass 01 was captured against `64dcbd2`, and Pass 02 against `f4945ed`. Native fullscreen
was not run. Images are in `artifacts/v18-visual-02/passes/` (git-ignored).

## Pass 01

Two faults, both needed fixing:

- Registration: an import cycle let the recipe registry run before the stellar build gate was set. The four stellar
  recipes were then skipped without an error.
- Selection: a recipe was ignored unless it had a demonstration duration. These four have none.

| Star | Before | After |
|---|---|---|
| Sun | Legacy shader, 40 radii, 39 px disc radius | Accepted photosphere r2, 7.22 radii, 214 px |
| Barnard's Star | Legacy shader | Accepted photosphere r2 |
| Epsilon Eridani, Sirius | Accepted photosphere r1 | Unchanged |

- Observation: one uninterrupted hold drawn from the configured range (Sun 300 to 600 s, the others 300 to 480 s).
- Sun framing: the disc fills about 30% of the frame height, clear of the card and at the same scale as the other three
  stars. No further change is recommended.
- Also fixed: a journey saved in the few seconds while leaving Epsilon Eridani or Sirius was rejected on restore. This
  fault predates the pass. Rollback note: builds before `f4945ed` also reject a save made while leaving the Sun or
  Barnard's Star.
- The planner now offers these four recipes for review.

## Pass 02

Confirmed from named features at published coordinates. Longitudes are east.

| Map | Evidence for centre 180 |
|---|---|
| Dione | Creusa, Dido, Aeneas and Antenor fall inside their predicted circles; nothing there at centre 0 |
| Enceladus | Dunyazad, Shahrazad and Al-Haddar match; Ali Baba and Aladdin are a few degrees off |
| Rhea | Tirawa and Powehiwehi fill their predicted circles |
| Europa, Tethys, Pluto | Pwyll, Odysseus, Sputnik Planitia |
| Iapetus, Titan | Cassini Regio, Xanadu (broad regions). Titan's haze hides the surface, so it looks the same |

Already correct: Mars, Io, Moon, Venus. Vesta is not reversed. Its map uses the other published longitude system.

Edges: the dark pixel columns at the left edge of the Rhea, Europa, Enceladus and Mars maps are no longer drawn. Rhea's
tone step across the join is evened out over 15 degrees. A faint trace can remain at extreme close range.

Left alone:

- Iapetus and Rhea have irregular internal boundaries between sharp and coarse source images. Pluto has one near
  longitude -32. These are real coverage limits, and blending them would invent or blur terrain.
- The Enhanced maps of Mercury and Ceres are not installed on this PC, so their orientation is unverified.

Europa was inside Jupiter's shadow on the capture date (Sun 4.0 degrees from Jupiter's centre, Jupiter's radius 6.0). It
renders black then, before and after. The shadow was switched off for its comparison shot only.

Earth keeps its own shader, which was not touched.

## Validation

- Type check passes for both commits.
- Pinned recipes: 14 recipes in 8 module orders, plus star visit length and restore. Fails on `64dcbd2`, passes now.
- Pass 01: 17 existing tests gave the same result on `64dcbd2` and with the change. 13 pass. Four already failed before
  it, with the same errors: recipes, timing, preparation and info card. They are tracked in the
  roadmap's production stabilization backlog as JOURNEY-01 and TEST-01 to TEST-03.
- Pass 02: the six related Universe tests pass, including new orientation checks for 12 maps.
- The production planner builds from this source and validates 259 destinations.

## Owner preview

Each command opens an isolated fullscreen jump from Earth, in its own profile:

    & .\DeveloperTools\Launch-DestinationJump.ps1 -StagedToken 6 -ImageryMode enhanced

Tokens: Sun 6, Barnard's Star 49, Epsilon Eridani 54, Sirius 52, Europa 17, Enceladus 22, Tethys 23, Dione 24, Rhea 25,
Iapetus 27, Pluto 37.
