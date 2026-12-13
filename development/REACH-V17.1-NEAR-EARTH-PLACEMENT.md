# REACH V17.1 near-Earth orbital placement

Accepted 2026-12-13: owner visual acceptance, Aster technical acceptance. Local checkpoint only;
the installed package is still V17.1 Local RC1.

## Behaviour

Each incoming leg to ISS or Hubble fixes the spacecraft once, at departure, at its own orbital
radius. `nearEarthDirection` in Universe `src/reach/ReachNearEarthPlacement.ts` scores directions up
to 85 degrees from the incoming radius. It requires camera . position >= |position|^2 at cruise
start, keeps the next stop from lying behind Earth, and prefers a sunlit limb that is clear of the
spacecraft and below it. The offset is presentation only. Orbits, navigation, distances and timing
do not read it. It is stored in checkpoints and in the panorama frame.

## Evidence

`v17.1-near-earth-placement/` holds the accepted results against Universe 65128e6:

- `clearance.csv`: 56 incoming runs. RC1 hit the surface clamp in 20, the candidate in none.
- `crossings.csv`: 192 matched departures. RC1 flew through Earth in 26, the candidate in none.
- `composition.json`: limb, coverage and sunlight for fixed tilts and the accepted policy.
- `report.json`: the full report, including planner, transition and restoration results.

Reproduce with `DeveloperTools/test-near-earth-placement.mjs`. Review images stay local in the ignored
`artifacts/near-earth-placement/limb-visual` folder.

## Limits

- JWST to Hubble begins on Hubble's unlit side, because the camera arrives from opposite the Sun.
- A single planner jump has no next stop, so its placement can differ from production.
- Headless rendering only. Native fullscreen and physical displays were not exercised.

## Atmospheric occlusion, corrected separately

Below about 650 km altitude the atmosphere was drawn over ISS and Hubble even where it lay behind
them, because `BodyRenderer.ts` turned off the shell's depth test there. RC1 has the same defect.
Universe 48f328a keeps the test on and gives each haze pixel the depth of the middle of its air
column. Four headless before/after pairs, three with procedural Earth, changed only the spacecraft.
