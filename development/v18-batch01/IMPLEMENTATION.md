# Implementation, V18 Batch 1

Times are seconds after arrival. Planet radii are those of the planet being viewed.

## What each visit shows

| | WD 1856+534 b | TRAPPIST-1 | Kepler-16 b |
|---|---|---|---|
| Approach | From behind the white dwarf, which passes in front of the planet near 14 s and 23 s. Then the planet stands clear | Whole system from 3000 to 2300 radii of planet d | From high above, with faint trails along the three orbits until 34 s |
| Close views | Both bodies from the side (66–76 s), the magnified transit (102–112 s), then the planet from 5.3 radii (155 s) | Planet f (48–62 s), planet c (106–118 s), then planet d from 4.2 radii (178 s). The camera draws back before each journey | Planet from 7 to 5.2 radii (62–76 s) |
| Long observation | Star upper left and planet lower right, then the day side, then the star sinks behind the planet near 480 s | Circles d against its orbit. c crosses the star near 190 s and 622 s, b near 232 s and 405 s | Half lit, then between its two suns (167–192 s), then the day side |
| One full circle | 480 s | 217 s | 438 s |
| Speed of time | 34-hour orbit in 8 minutes | One day in 72 seconds | 41-day turn in 2 minutes |
| Guided sequence ends | 155 s | 178 s | 76 s |

After the guided sequence the camera circles the planet slowly and without end. Departure takes 16 seconds and is continuous.

## Why planet d for TRAPPIST-1

Widths on a 1080-line monitor, with the star held in view, so that the sky turns as fast as the planet circles:

| Viewed from | Star radius | Result |
|---|---|---|
| b | 111 px | Large star, but the sky turns 5° a second at 48 s a day. Too fast |
| c | 81 px | Good star, only b crosses it |
| **d** | **58 px** | **Chosen. b (10 px) and c (17 px) cross the star. e (13 px) is the nearest outer world** |
| e | 44 px | Calm, but smaller star and neighbours (about 11 px) |
| f, g, h | 33, 27, 21 px | The star is too small to carry a long visit |

Neighbouring planets stay small because they are small at true scale. None is enlarged. The visits to f and c on the way
in show more than one world up close.

## Shared code

| File (Universe, `src/reach/`) | Purpose |
|---|---|
| `ReachV18Systems.ts` | Orbits, eclipses, camera path |
| `ReachV18Batch1.ts` | The three systems, cards, positions in the voyage |
| `ReachV18Batch1Layers.ts` | One shader for all three: true spheres, depth order, light from each star, shadows |
| `ReachV18Batch1Flag.ts`, `ReachTimingRoster.ts` | Build switch; timing list |

Eleven existing files have small additions that let the voyage, timing, card and layer code accept the new stops.

- **Build switch:** off, the bundle has the same 250 stops. On, it has 253. The new stops take tokens 250 (WD 1856),
  251 (TRAPPIST-1) and 252 (Kepler-16 b). Existing tokens keep their numbers.
- **Clock:** orbits read the existing visit clock. There is no second clock. Followers receive the same value.
- **Navigation:** anchors are catalogue coordinates. The local scene cannot move them.
- **Proposed order:** Vega, TRAPPIST-1, WD 1856+534 b, HR 8799; and Polaris, Kepler-16 b, Dumbbell. This is the order flown (D-H) and follows distance from Earth.
  The older stop registry has other neighbours. See [REVISION-01R.md](REVISION-01R.md).

## Points to look at

- **Stretched stars on the outer monitors.** The screensaver projects one flat picture across three monitors, so a round
  star near the edge looks oval. Every existing destination has this. It shows more here because the star is a clear disc.
- **The left monitor is often only stars.** Nothing real belongs there at true scale, so nothing was added.
- **Star and bright planet cannot share one monitor.** With the star in the picture, at most about a third of a nearby planet is lit.
  The visits alternate between views toward the star and views of the day side.
- **Short dark passages remain.** Transits and the two-suns view need the camera on the night side. They last about a minute in each circle.
- **The WD 1856 transit** is shown from 150 planet radii through a magnified view (`lens` on the camera path). Only this scene's shader has it. Depth matches the view from Earth, but the place and duration are the scene's own.
