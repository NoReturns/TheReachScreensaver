# Batch 1 closeout

**Closed December 14, 2026.** Owner visual acceptance and Aster technical acceptance are granted for all three final candidates.

## Acceptance record

| Destination | Owner, visual | Aster, technical |
|---|---|---|
| TRAPPIST-1 | Accepted | Accepted |
| WD 1856+534 b, with its magnified transit | Accepted | Accepted |
| Kepler-16 b, with its orbit trails and observation composition | Accepted | Accepted |

Findings B01-01 (route neighbours), B01-02 (saved journeys) and B01-03 (WD 1856 transit) are closed.

**Scope.** This accepts the isolated scenes. It does not authorize production integration, installation or a route change. Production stays
at 250 destinations, and an ordinary build leaves the batch out. In the code the three recipes keep the status `candidate` and
the note "Pending owner and Aster review", so that the committed source is exactly the accepted one. Update both at integration.

**Source:** Universe commit `b54d14f6119cb32e6c1809f4a05e506be2f89d96`. Tools and documents are in the matching Screensaver commit. Pictures, clips,
builds and review ZIPs stay local in `artifacts/v18-batch01/`.

**Keep as accepted:** camera paths, scientific values, rendering, orbit trails and the magnified transit.

## Carried forward

- **At final route integration:** repeat the Kepler-16 arrival check, because later insertions may change its neighbours.
- **Historical test failures,** older than this batch and not fixed: `test-reach-recipes`, `test-reach-stage04a`, `04a-r`, `04b-1`, `04b-2` and
  `04b-3`. Four more tests were not run, see [VALIDATION.md](VALIDATION.md).
- **Native performance is not certified.** All measurements are headless. The Windows program, fullscreen and real monitors were not tested.

## The last correction

TRAPPIST-1 and Kepler-16 were not touched by it. Their camera poses (10,000 moments over 1,000 seconds), shader text, cards and bodies
are identical to the 01R package.

## B01-03: WD 1856 transit

**The report was right. The visit never showed a partial transit.** The geometry test only checked the view from Earth, which the visit did not show.

What the 01R visit contained:

| Moment | What happened | Star covered |
|---|---|---|
| 14 s and 23 s | The discs overlap, but the **star** is the nearer body and passes in front of the planet | 0% |
| 426 to 442 s | The planet hides its star, seen from close by. The star is a dot under 6 pixels wide | 100% |

- **Not the cause:** depth order and drawing were correct. The planet is solid and the star's drawn glow stops at its edge.
- **The cause is the viewpoint.** The star is small and 46 planet radii away. Even from right beside the planet it is about 3 pixels in radius,
  so no nearby view can show its disc being cut.

**The correction** is one new stretch in the guided sequence:

- The camera goes far behind the planet, 150 planet radii, and the view is magnified 39 times. Planet and star grow by the same factor, so
  proportions stay true. The background sky is not magnified.
- The planet's edge covers the star from 102 to 112 s, **57% at most, at 107 s**. Counted in the rendered pictures: 58%.
- Exposure falls as magnification rises. At the normal exposure the star's bloom washed over the planet's edge and hid the event.
- The transit is always shown. It ends before the guided sequence does (155 s), so every visit length includes it.
- Radii, orbital distance, inclination and speed are unchanged.

**Observed and reconstructed.** From Earth the transit hides 56% of the star and lasts 8 minutes. The scene has the same depth, seen
from a nearer point slightly above the orbit (1.6° instead of 1.2°). The camera moves along with the planet, so the event takes about 10 seconds.
At the scene's orbital speed, a view fixed in Earth's direction would last about 2 seconds. The card now says "To scale. The transit is magnified" and
lists "The transit as seen from here" as reconstructed.

**Effects on the rest of the visit.** Everything up to 76 s is unchanged. The long observation starts at 155 s instead of 104 s, with the same views in
the same order. The camera is one degree higher at its start, to keep the star clear of the card. The close view in which the planet hides
the whole star now falls near 480 s, at the very end of the longest ordinary visit.

## Kepler-16 arrival

**Both arrivals work. Nothing was changed.** Played in the real application from each neighbour in the flown order.

| | From Polaris (outbound) | From the Dumbbell (inbound) |
|---|---|---|
| Fastest turn in the last 60 s of travel | 0.31° a second | 0.45° a second |
| Fastest turn in the last 5 s | 0.02° a second | 0.02° a second |
| Fastest turn during the overview, 0 to 20 s | 0.96° a second | 0.96° a second |
| Orientation flips or jumps | None | None |
| Closing speed | Falls steadily to rest | Falls steadily to rest |

- The only quick turns come when the ship swings round to leave its previous stop, about 14 minutes earlier: 17° a second at Polaris and
  4° at the Dumbbell. The accepted HR 8799 stop has 13° and 21° in the same place.
- **Carry forward:** repeat this at final route integration, because later insertions may change the neighbours:
  `node DeveloperTools/v18-batch01/arrival.mjs kepler16`

**V18 integration neighbour correction (STABILIZATION-02R2, 2026-12-18).** The table above records acceptance against the 250-stop planning order (inbound neighbour `l-m27` / Dumbbell). On the approved **259-stop** distance-ordered integration route, inbound neighbour is **`l-v16-red-rectangle`** (outbound remains `star:c10818`). Scene acceptance is unchanged; see [Kepler-16 route neighbours](../v18-stabilization-02R2/KEPLER16-ROUTE-NEIGHBOURS.md).

## Checks repeated

- Type check, and `validate.mjs`: 27 checks pass. One is new and tests the transit as the visit shows it.
- WD 1856 behaviour, run again at closeout on the exact final source: no errors, no backward clock, reload resumes within 0.2 s,
  three displays agree, normal return to cruise.
- WD 1856 frame times: steady 33.3 ms. During the transit the longest frame was 35 ms on one display and 39 ms on three.
  Arrivals had a few longer frames, up to 86 ms on one display and 72 ms on three. Memory is as before.
- The camera's fastest turn in the visit is 9.3° a second, on the way to and from the transit.

Not done: the Windows program, native fullscreen and real monitors.

## See it

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch1 wd1856 -RecipeRevision 1 -ObservationSeconds 300
```
The transit starts 1 minute 42 seconds after arrival.
