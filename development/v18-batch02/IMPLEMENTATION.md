# Implementation, V18 Batch 2

Times are seconds after arrival.

## What each visit shows

| | Hyperion | Didymos and Dimorphos | Chariklo |
|---|---|---|---|
| Opening | The moon in half light, with Saturn and its rings beside it | Both bodies, small and far apart | High above both complete rings |
| First view | 46–68 s: the giant basin turns into slanting light | 36–80 s: Dimorphos crosses in front and draws its shadow over Didymos | 42–58 s: lower, rings as an ellipse |
| Close view | 88–114 s: low light across the pits | 103–138 s: the flattened face of Dimorphos, Didymos behind it. **Boulder impact at 113 s**, dust until 153 s | 82–112 s: near edge of the rings, gap up to 89 pixels wide, from slightly higher than before |
| Last guided view | Until 146 s | Until 172 s: wider, both bodies | 136–154 s: almost level with the rings |
| Long observation | Swings between day side and low light, 460 s a round | 480 s a round, one mutual orbit | 480 s a round, from 3° to 34° above the rings |
| Speed of time | One day in 30 s | 11.4-hour orbit in 8 min | 7-hour day in 160 s |

Departure takes 24 seconds. The camera pulls straight back and passes nothing.

## Structure

| Part | Where |
|---|---|
| Solid shapes, made once offline | `DeveloperTools/v18-batch02/meshes.py`, files under `artifacts/v18-batch02/meshes` (23 MB) |
| Scenes, cards, camera | Universe `src/reach/ReachV18Batch2.ts` |
| Tumbling | `ReachV18Tumble.ts`, fixed steps from one stated moment, so every display and restart agrees |
| Drawing, shadows, rings | `src/render/smallbody/` |
| One list for both batches | `ReachV18Registry.ts` |
| Ephemeris | `ephemeris.py`, which appends three tracks to the installed pack and leaves the old ones byte for byte |

- **Shapes** are closed solids with up to a million triangles. Pits, basin and boulders are real geometry. Only the finest
  grain is added while shading, and it fades out before it could flicker.
- **Shadows:** each body has its own 2560-pixel shadow map that also holds the other body.
- **Rings** (`rings.ts`, treatment B): 390,000 particle swarms in one draw call, each on its own orbit. Their place, size and
  depth follow from their number and the clock, so nothing is stored. Far away, fewer swarms each carry more material. While
  Chariklo is close, the guide lines of other orbits fade out (`OrbitLines.ts`, Batch 2 build only).
- **Dust** (`dust.ts`): 16,000 grains and wisps in one draw call. Each path depends only on the time since the impact.
- **Loading** runs in the background during the cruise. Everything is given back after departure.
- **If a file is missing**, the body falls back to a plain catalogue spheroid and the voyage goes on.
- **Reuse:** Batch 1's camera path and clock. A noise function was copied from the accepted irregular-body shader so that
  shader did not have to be edited. Arrokoth and 67P are untouched.
- **Clock:** the existing visit clock is the only one. Followers receive it.

## Build switch and voyage

| Build | Stops |
|---|---|
| Ordinary | 250, unchanged |
| Batch 1 | 253, unchanged |
| Batch 1 and 2 | **256** |

New tokens: 253 Didymos, 254 Hyperion, 255 Chariklo. Flown order (D-H): Deimos → **Didymos** → Vesta; Titan → **Hyperion** →
Iapetus; Halley → **Chariklo** → Uranus, as in the accepted plan.

Seventeen existing Universe files have small additions. Two shared functions gained optional settings that Batch 1 does not use.

## Points to look at

- **Chariklo is a long detour now.** Halley to Uranus is 31 au direct and 80 au through Chariklo. The accepted plan chose this
  order on purpose and listed 49 au extra.
- **Hyperion's basin** is in view for about a quarter of a long stay. The tumble decides this.
- **Hyperion's opening** changes over its 21-day orbit. Saturn always stands where it really is, so it can be partly hidden or a thin crescent.
- **Chariklo's body is dim on purpose.** Body and rings share one exposure.
- **The right-hand position** (14% off centre) keeps each subject clear of the information card.
- **Production integration** would need the ephemeris pack and the four mesh files added to the package and its attribution list.
