# Validation, V18 Batch 1

> These are the 01R results. WD 1856 was corrected afterwards. On the final accepted source all **27** checks of `validate.mjs` pass, see [CLOSEOUT-01R-FINAL.md](CLOSEOUT-01R-FINAL.md).

All runs were headless, on the final build in `artifacts/v18-batch01/host`. No native window or fullscreen session was started.

| Check | Result |
|---|---|
| Type check | Pass |
| `validate.mjs`, 26 checks | Pass |
| `behave.mjs`, all three destinations | Pass, no page errors |
| Planner addresses: outbound, inbound and fullscreen jump, for each destination | All nine open the right destination, no errors |
| Normal Planner, `-ValidateOnly` | 62,500 route pairs, 250 destinations, pass |
| Saved journeys of existing destinations, against the committed code | Identical: 497 visits, 5,263 saves, and 1,400 saves of the older route |
| Installed package | All 111 files match its manifest |

## Geometry and light

- WD 1856: the model transit lasts 7.6 minutes and hides 57%. Observed: 8.0 minutes, 56%.
- TRAPPIST-1: all seven planets cross the star as seen from Earth. Period ratios are 1.603, 1.672, 1.507, 1.509, 1.342 and 1.520.
- Kepler-16: star B hides 12.2% of star A's disc. Seen from the planet, the stars stand up to 21.0° apart. In eclipses, A's light
  falls to 74% and B's to zero.
- The camera never comes closer than 3 radii to any body.
- No star already in the catalogue is drawn twice. The nearest on the sky is 0.35° away.

## Views

- Each candidate stands between its planned neighbours in the order actually flown, and the accepted 250 stops keep their order.
- At TRAPPIST-1 d the camera always turns against the orbit, as seen against the stars.
- WD 1856: the camera arrives behind the star with the planet beyond it, then they stand in opposite corners.
- Kepler-16: the planet stands between its suns for 25 s in the first circle and 14 s in the second.

## Continuity

- The clock never steps back and has no gaps across arrival, observation and departure.
- The camera's fastest turn is 2.8° a second in departure and 1.5° a second at the start of observation. Travel
  inside the guided sequence reaches 10.0° a second (TRAPPIST-1), 8.7 (WD 1856) and 6.3 (Kepler-16).
- In the long hold no planet moves faster than 18 pixels a second.
- A departure started at any moment of the hold passes no body closely. The largest is TRAPPIST-1's star, at 56 pixels radius.
- In the guided sequence the fastest motion is a small dot leaving the view (692 pixels a second, planet f as the camera moves on).
  The white dwarf leaves the view at 495 pixels a second, 16 pixels in radius.
- Reloading during observation or departure resumes within about 0.2 seconds of the same moment.
- Three displays reported identical clock, direction and offset.
- Each scene is prepared during the cruise and removed after departure.

## Existing destinations

- Recipe output for 137 spatial recipes and 6 director runs is identical with and without these changes. All 280 existing revisions are unchanged.
- Pass: `test-destination-jumps`, `test-reach-timing`, `test-reach-timing-boundaries`, `test-reach-fallback-credit`.
- **Fail, and fail the same way on the committed code:** `test-reach-recipes`, `test-reach-stage04a`, `04a-r`, `04b-1`, `04b-2`, `04b-3`.
  These failures are older than this batch.
- Not run, because they need inputs that were not supplied: `test-local-171`, `test-near-earth-placement`, `test-reach-alignment`, `test-reach-binary-departure`.
- Running the older tests rewrote one report outside Git, `artifacts/v17-remediation04-stage03/golden-accepted.json`. Other report folders of those tests may also have been touched.

## Not tested

- The recipe comparison and the older tests ran before revision 01R. 01R changed the three new-scene files and one condition for saved journeys.
  That condition was tested separately ([REVISION-01R.md](REVISION-01R.md)).
- The Windows program itself: no window, fullscreen or real three-monitor run.
- A full voyage through all 253 stops, and an existing saved journey opened in the new build.
- Sustained viewing for 5 to 10 minutes in real time.
- Whether the owner likes how it looks.
