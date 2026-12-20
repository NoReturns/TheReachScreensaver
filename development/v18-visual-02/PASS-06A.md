# REACH-V18-VISUAL-02: Pass 06A, spacecraft pointing, lighting and framing

Status: visually accepted by the owner on December 20, 2026, from captures. Native checks remain (NATIVE-01 in the roadmap). Nothing installed or pushed. Universe commit: `5057f4c`.

| Craft | Pointing | View |
| --- | --- | --- |
| Voyager 1, 2; Pioneer 10, 11; New Horizons | Antenna to Earth | Sun 41 to 59 degrees to one side for the whole hold |
| Juno | Antenna to Earth, turning twice a minute | Jupiter to the right |
| JWST | Sunshield to the Sun, mirror 122 degrees from it | Gold mirror, with Earth below right |
| Parker | Heat shield to the Sun | Seen from behind, Sun to the right |

New Horizons is included because it is drawn with the Pioneer model.

- **Backgrounds are real.** Jupiter, Earth and the Sun keep their true size and direction. A longer lens from farther away
  enlarges them: 3 times for Juno, 8 for JWST, 1.3 for Parker.
- **Correction to the audit.** It said JWST's attitude was correct. It was not: the mirror faced the Sun.
- **JWST's position changed.** It sat exactly on the Sun-Earth line. It now follows a path fitted to JPL Horizons for March 2022
  to December 2031, within 54,000 km on average and 101,000 km at worst. This also changes the explorer and the
  Destination Planner's JWST distances. Voyage distances are unchanged: they already used JWST's real position.
- **Earth is a thin crescent now**, because it is about 14 degrees from the Sun as seen from JWST. This ranges from 12 to 31 degrees.
- **Drift repaired.** Rounding at 170 AU had moved Voyager 1 about 58 degrees off centre by 200 seconds. It now stays within 0.01.
- **Model repair.** One JWST sunshield flap floated free of the craft. A copy of its neighbour now fills its place.
- **Illustrative:** a weak fill light follows the camera. JWST's mirror is really in shade.
- **Older journeys:** a save made beside JWST follows it to the new position. Other saves are not moved.

Sources: [Juno spin, JPL](https://www.jpl.nasa.gov/news/press_kits/juno/spacecraft);
[JWST pointing limits, STScI](https://jwst-docs.stsci.edu/jwst-observatory-characteristics/jwst-target-viewing-constraints/jwst-field-of-regard-for);
[JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), target -170.

## Validation

- New `DeveloperTools/test-reach-spacecraft.mjs` passes: pointing and framing on 400 dates over ten years, JWST against
  Horizons, lens continuity, and saves in flight and during the hold.
- The production cycle passes: 250 destinations, 498 legs, 2,573 restorations. Journey, framing, persistence, distance,
  older-journey, recipe and timing tests pass. The journey test's JWST distance check was updated for the new framing.
- `test-near-earth-placement.mjs` passes against its control, Universe `65128e6`. It now states JWST's expected new distance,
  framing and camera sweep, checks planner legs against Horizons, and requires voyage distances to stay identical. Every other
  comparison is still exact. It fails on the build before this pass, as it should. No flight crosses Earth.
- It caught one fault, fixed before the commit: saves in flight to JWST were moved on reopening.
- Not checked: several displays together, and native fullscreen. Captures were headless at 2560 x 1440 in Enhanced.

Evidence for 06A and 06B (local, not in Git), in `artifacts/v18-visual-02/passes/`: `pass06-full-frames.jpg`, `pass06-close-up.jpg`.
Tokens: JWST 4, Parker 7, Juno 15, New Horizons 41, Pioneer 11 43, Pioneer 10 44, Voyager 2 45, Voyager 1 46.
