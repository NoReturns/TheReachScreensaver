# REACH-V18-VISUAL-02: Pass 07, the remaining unmapped worlds

Status: technical approach accepted by the owner on December 20, 2026: keep the real imagery and the coverage disclosures, including the plain Uranian discs. Native checks remain (NATIVE-01). Nothing installed or pushed. Universe commit: `c1a04d0`.

| Body | Before | After |
|---|---|---|
| Miranda, Ariel, Umbriel, Titania, Oberon | One generated cratered surface, different seeds and greys | Voyager 2 maps (1986). The unseen north is one plain tone |
| Charon | Same generated surface | New Horizons map (2015). The unseen far south is one plain tone |
| Eris | Generated relief, bright blotches near the centre | One even bright tone. Centre 215 of 255, peak 220; before, peak 247 |

## The Uranian moons: an owner decision

Voyager 2 photographed only the southern halves of the Uranian moons, when their south poles faced the Sun. Uranus is now near
its northern solstice: in The Reach's own ephemeris the Sun is 74 degrees north of Titania's equator. The sunlit side is therefore almost all
the unseen north. Modelled over a whole orbit, observed terrain is on average only 6 to 13% of the lit disc, at best about a quarter.
It lies in a band along the terminator, at low sun.

So the five moons now look like plain, softly shaded discs, told apart mainly by brightness: Ariel brightest, Umbriel darkest, as
their albedos are. Only the band near the terminator shows real Voyager terrain. This is honest, and it follows the Triton precedent of
a plain tone for unseen areas. It is less interesting to look at than the invented craters it replaces. Options:

1. Keep it (current state).
2. Return the five to the generated surface. This is a one-line change in `ReachVisualAssets.ts`, but the surfaces would again be invented.

Not offered: placing Voyager terrain in today's sunlight would move or invent surface.

Framing, as for Triton: a flyby arrives as far toward the photographed south as 60% of a sunlit disc allows. That is the floor already used for every moon.
This roughly doubles the observed share against the 80% rule.

## Charon

- Arrives over the sharply imaged side facing Pluto, about 15 N 10 E, with at least 80% of the disc lit. Its sunlit north is fully
  observed. The low-resolution far side is real, as on Pluto.
- The map is greyscale. Mordor Macula is dark but not red, because the source has no colour.

## Eris

- No surface map exists. Eris is now one even tone with no generated relief, craters or noise, which caused the glints.
  Brightness is lowered slightly and stays the brightest of all bodies.
- Its card gains one line: "Surface: Not mapped; shown as one even tone", in all four languages.
- The card's sidereal day of 25.9 h was an older estimate. Corrected afterwards to 15.79 days, locked to Dysnomia (DATA-02).

## Map orientation

- Centres confirmed against Gazetteer of Planetary Nomenclature positions (planetocentric, east-positive): Arden, Elsinore and
  Inverness Coronae and Verona Rupes on Miranda, Kachina Chasmata on Ariel, Wunda on Umbriel, Gertrude and Ursula on Titania, and Hamlet and
  Othello on Oberon. Kubrick Mons and Dorothy on Charon. Charon's map is also georeferenced, -180 to 180 degrees.
- First I turned the Uranian maps over, as for Triton. That was wrong, and a probe of the running app showed it: in The Reach their pole
  is Uranus's catalogue pole, the IAU north of their maps, while Triton's follows its backward orbit. The captures show the corrected state.
- Noticed, not changed: in The Reach the Uranian moons and Charon orbit opposite to their planet's spin. Uranus and Pluto have negative
  rotation periods; their moons orbit prograde about the same pole. Correcting that would change navigation geometry, so it needs its own stage.

## Preparation and rights

`scripts/prepare-reach-body-maps.py` now reads several original folders. It reproduces the seven Pass 03 maps byte for byte. Changes:
resizing (2048 x 1024; Charon 3072 x 1536), the plain tone, blended over 14 degrees,
brightness (Miranda 1.45, Ariel 2.5, Umbriel 0.85, Titania 0.9, Oberon 1.0, Charon 1.0 times), and compressed highlights. Only black
areas joined to the unseen edge are filled. Dark crater floors such as Hamlet's are kept. No detail is added. The package grows by about 1.3 MB.

| Body | Original (SHA-256 checked) | Rights |
|---|---|---|
| Uranian moons | JPL/USGS Voyager mosaics, `maps.jpl.nasa.gov/tmaps/pix/ura1..5vuu2.jpg`, in `phase4ge` and `phase4gf` | NASA media guidelines: credit, no endorsement |
| Charon | USGS New Horizons 300 m mosaic (2017), `phase4ge/sources/charon-usgs-300m.tif` | New Horizons images under NASA media guidelines; USGS distribution, credit requested. The USGS product page itself was not read |

On-screen credit for each says "(plain area not observed)". Moon cards come in Pass 08.

## Validation

- Type check clean. The visual asset test passes with the new landmarks, hashes and pole checks. Framing, journey, navigation
  persistence, solar ephemeris and fallback credit tests pass. `i18n-check.mjs` still does not start on Windows.
- Headless captures at 2560 x 1440, Enhanced: `artifacts/v18-visual-02/passes/pass07-unmapped-worlds.jpg` (before above, after below;
  local, not in Git). Triton was recaptured and is unchanged.
- Not checked: native fullscreen, several displays, the owner's ordinary workload.

## Owner preview

    & .\DeveloperTools\Launch-DestinationJump.ps1 -StagedToken 33 -ImageryMode enhanced

Tokens: Miranda 30, Ariel 31, Umbriel 32, Titania 33, Oberon 34, Charon 38, Eris 42.
