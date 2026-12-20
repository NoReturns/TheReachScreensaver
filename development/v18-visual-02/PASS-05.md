# REACH-V18-VISUAL-02: Pass 05, Uranus and Neptune

Status: implemented, awaiting owner review. Nothing installed or pushed. Universe commit: `5d336bb`.

- **Uranus:** brush strokes gone. Near-smooth pale greenish blue, slightly paler toward the poles.
- **Neptune:** natural pale blue, slightly bluer than Uranus, with faint bands and a few thin bright clouds. The dark spot is
  soft-edged, at the place and size Voyager 2 saw in 1989, and the card now says it has since gone. The planet's rotation
  decides whether it is in view.
- The artificial halos of both are removed. Real haze would be too thin to see at this distance, and the round halo left
  a gap against the flattened disc.
- Cause: noise was sampled by longitude, so it pinched at the poles and broke at 180 degrees. The new code samples it on
  the sphere. It is a separate branch used only by these two.
- Colour direction: [Irwin et al. 2024](https://ora.ox.ac.uk/objects/uuid:bd2a8681-ef1a-4e90-a13f-8d4a69f6b8a6). The exact
  values, the bands and the small clouds are illustrative.

**Saturn:** unchanged. Mean pixel difference on a 0 to 255 scale: 0.05 between old and new builds, against 0.24 between two
captures of the old build. Jupiter: 1.55 against 1.67. Saturn still has the longitude noise.

## Validation of Triton, Pass 04 and Pass 05

Type check clean. Journey, framing orbits, solar ephemeris, visual assets, fallback credit and older-journey tests pass.
Planner validation loads 259 destinations and passes all 28,749 routes. `i18n-check.mjs` does not start on Windows
(it builds a wrong path), so it did not check the new card text in four languages; the English card was read in the
app. Captures were headless at 2560 x 1440 in Enhanced. Native fullscreen was not run.

Evidence: `artifacts/v18-visual-02/passes/pass05-uranus-neptune-saturn.jpg` (local, not in Git).
Tokens: Saturn 20, Uranus 29, Neptune 35.
