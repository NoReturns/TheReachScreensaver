# V17.1 journey camera alignment closeout

On December 13, 2026, Aster granted technical acceptance for Option B.
The owner confirmed visual acceptance after reviewing the Mercury to Venus
and Sagittarius A* to Milky Way comparisons. The implementation is closed
locally. The installed screensaver and owner journey remain unchanged.

Universe commit `a02384db116a9cf88de6a80dc470175997e77c25` follows
`970076d`. The Screensaver baseline is `3d88795`.

## Accepted behavior

- In Universe `src/reach/ReachVoyageDirector.ts`, `updateDeparture()`
  starts the pivot immediately. Cubic smoothstep retains the star endpoint
  of 100% and other endpoints of 30%. The latter remains shared with
  `arrivalUp()` for spacecraft composition.
- In `src/camera/CameraController.ts`, `update()` uses the existing flight
  clock for opted-in body and point flights. NEXT completes its primary
  turn within 20% of cruise duration, capped at 12 seconds, then continues
  tracking the live aim. Explorer navigation retains its original easing.
  Route, positional interpolation, durations, odometer, yaw, pitch, roll,
  observation choreography and panorama authority are unchanged.
- In `src/reach/JourneyState.ts`, `parseReachJourney()` accepts the optional
  `camera.alignmentVersion` marker. The director writes version 1 for new
  active legs. Unmarked departures and cruises retain original easing
  through arrival, including subsequent saves and restores. The next
  departure uses Option B. No checkpoint key or schema change was needed.

## Focused candidate evidence

Typecheck and the private review build passed. Screensaver
`DeveloperTools/test-reach-alignment.mjs` covered five paired legs and
48 synthetic rotation and explorer cases. Comparisons against the original
source covered ten directed legs and 100 restores. Sampled positions,
odometers, phase clocks, arrival and observation entry poses matched.
Three headless views matched camera pose, composition and sequence across
240 synchronized samples. Physical fullscreen playback was outside scope.

The two 25-second, 25 fps comparisons used the headless WebGL renderer
at 1x playback speed. Both eased through a brief slowdown at handoff.
Peak speeds were 10.83 and 24.24 degrees per second respectively.
One second after primary alignment, the Milky Way pullback still showed
80.8 degrees between the view and movement directions with zero aim error.
The accepted change leaves that trajectory intact.

Local review evidence remains in `artifacts/AlignmentReview/OptionB.zip`.
The pre-acceptance report in that archive records the candidate stage.
The original alignment review excluded two failing cases. Their subsequent
resolution is recorded separately below.

## Validation backlog closeout

On December 13, 2026, Aster granted technical acceptance for both
[roadmap items](REACH-DEVELOPMENT-ROADMAP.md#resolved-validation-backlog).
Both are resolved locally. Camera alignment acceptance and the installed
package remain unchanged.

1. Journey fixture - Universe `49308aa73629b76f14dcf218074a5e52fa2ced0a`.
   In `scripts/test-reach-journey.mjs`, the mock in `makeRun()` now asserts
   the `c0` system ID and returns the existing Solar System for near-Earth
   checkpoint capture. All 30 checks passed with existing assertions intact.
2. Synthetic departure - Universe `2ce7d86678619ae245ac5cf554a254aa6d0232ab`.
   The zero-radius Alpha Centauri AB barycenter produced a zero offset and
   end radius when used as a synthetic source. In `ReachVoyageDirector.ts`,
   `placeInitialObservation()` and ordinary arrival now share
   `binaryOverviewVantage()`. The barycenter, parser and migration rules
   remain unchanged.

Screensaver `087c4b8` adds [permanent regression coverage](../DeveloperTools/test-reach-binary-departure.mjs).
Synthetic and ordinary departures toward Luhman 16 and Proxima Centauri
passed capture, parsing, restoration and camera continuity checks into
cruise. Zero offsets and zero end radii remained independently rejected.
Across both directions, 28 ordinary journey captures matched the original
director exactly. These were isolated, focused checks.
