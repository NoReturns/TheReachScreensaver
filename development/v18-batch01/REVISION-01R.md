# Revision 01R: what changed and why

> Later: the WD 1856 visit described here was corrected, and all three candidates were accepted. See [CLOSEOUT-01R-FINAL.md](CLOSEOUT-01R-FINAL.md).

Correction pass on the three Batch 1 candidates. Nothing is committed, installed, deployed or pushed.
Scientific values, the Planner's isolation and the build switch are unchanged. The recipes are still candidates at revision 1.

## Visual changes

The main complaint was dark crescents. Measured from the end of the guided sequence to 480 seconds:

| | Average share of the planet lit, before | Now | Time at least 30% lit, before | Now |
|---|---|---|---|---|
| WD 1856+534 b | 9% | 46% | none | 69% |
| TRAPPIST-1 d | 13% | 41% | none | 54% |
| Kepler-16 b | 9% | 52% | none | 67% |

**Shared.** The long hold used to rock back and forth over the night side. It is now one slow, continuous circle around the
planet, still a function of the visit clock alone.

**WD 1856+534 b**
- Arrival is behind the white dwarf, almost in line with the planet. The star passes in front of the planet near 14 s and again near 23 s, then the planet stands clear.
- A side view follows with the star in one corner and the planet in the other, both at true size and similar distance.
- The hold starts with the star at upper left and the planet at lower right, then goes round by the day side.
- The planet hides the star near 430 s, late in an ordinary visit.
- The white dwarf is still a plain hot disc with no activity.

**TRAPPIST-1**
- The observation planet is still d. The journey to f, c and d is kept.
- The orbit around d is reversed. Before, the view turned with the planet's own orbit at 0.7 to 1.5° a second against the stars. It now
  turns the other way at 0.25 to 0.86° a second, which is also calmer.
- Each circle takes 217 seconds, half of the time planet c needs to return to the star. The crossings by c (190 s) and b (232 s, 405 s) stay in view.
- Planets f and c are also approached from a better-lit side. Distant planets shine a little brighter as points in the opening view.

**Kepler-16 b**
- The visit opens high above the system. Faint trails mark the paths of both stars and of the planet around them. They are part of the
  scene, not a display overlay, and fade by 34 s. The card lists them as artistic.
- The camera then descends to a half-lit planet.
- About 100 seconds into the hold the planet stands between its two suns, one on each side, for 25 seconds. It happens again in the next circle, for 14 seconds.
- The hold then moves to the day side. Both stars still light the planet separately, with eclipses.

**One geometric limit.** On a single monitor, a star in the same picture as a nearby planet means at most about a third of the planet can be lit.
Brighter views need the star outside the picture. The visits therefore alternate between the two. No light was faked.

## B01-01: neighbours in the route

**There is no mismatch. The candidates are placed as the accepted plan says. The earlier check read the wrong list.**

The application holds two lists of the same 250 stops:

| List | Used for | TRAPPIST-1 and WD 1856+534 b | Kepler-16 b |
|---|---|---|---|
| `ReachAudit02Order.json` (D-H) | The order actually flown | Vega > **both** > HR 8799 | Polaris > **here** > Dumbbell (M27) |
| `REACH_PRODUCTION_ROUTE` | Older registry that supplies stop definitions | Vega > **both** > AR Scorpii | Polaris > **here** > Red Rectangle |

Only 73 of the 250 stops have the same position in both. The first validation printed neighbours from the older registry, so its output
disagreed with the documents. The accepted plan (DISTANCE-PLAN.md) names the D-H neighbours.

- The check now reads the flown order and fails if a candidate leaves its planned place. It also confirms that the accepted 250 stops keep their order.
- The build itself already stopped with an error if the planned neighbours were not adjacent.
- TRAPPIST-1 and WD 1856+534 b share one gap. They are in order of distance, 40.7 and 80.7 light-years.
- The production route was not changed. `placement.mjs` prints both lists.

## B01-02: saved journeys

**The change was written more broadly than needed. It had no effect on existing destinations, and it is now limited to the V18 scenes.**

- *What it does:* while leaving a destination, a saved journey can include the time of the moving scene. The saved-journey reader accepts
  that only in journeys that also hold a timing record.
- *Why it was touched:* the V18 scenes are the first that can be opened by a direct jump with no timing record. Without a guard, that save would be rejected.
- *The problem:* the first guard, `sourceMotion && timingCheckpoint`, applied to every destination.
- *Now:* the extra condition applies only when the scene is a V18 one. For every other destination the expression is the committed one
  (`ReachVoyageDirector.ts`, line 1304).

Evidence, from `checkpoints.mjs`, with the V18 switch off. Three code versions were compared: committed, first guard, narrowed guard.

| | Result |
|---|---|
| Every existing destination, outbound and inbound, on the ordinary timed route | 497 visits, 5,263 saves, identical in all three |
| Saves that include a moving-scene time | 269 departures at 135 destinations. All restore to the same state |
| Older untimed route | 1,400 saves, identical. None includes a moving-scene time |
| Stop order | Identical, 250 stops |

This supports "existing saved journeys are written the same way". It does not compare every picture the normal build draws, and
the normal Windows program was not run. The three V18 files were still edited after this comparison. With the switch off no stop uses them.

## For the review (both answered by the owner's acceptance)

- Is the reversed orbit at TRAPPIST-1 the direction you meant? "Opposite" was taken as opposite against the background stars, the motion that is easiest to see.
- Are Kepler-16's orbit trails welcome, or too much?
