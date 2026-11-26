# Reach V11 integration and installation readiness

November 26, 2026. V11 integrates sixteen Aster-accepted spatial treatments into ordinary production playback. The route has 129 unique destinations, with Earth as the origin and M87* as the turnaround. All 119 V10 destinations retain their relative order. The 256-leg round trip comprises 128 outbound and 128 inbound legs. No candidates are deferred.

## Route and presentation

| Insertion point | New destinations | Relationship |
| --- | --- | --- |
| Cygnus X-1 | V838 Monocerotis | Galactic stellar and remnant encounters |
| Sagittarius A* | Sagittarius Dwarf and Tidal Stream | From the Galactic centre toward the Milky Way's disrupting satellite |
| NGC 346 | NGC 602 | Small Magellanic Cloud stellar nurseries |
| NGC 604 | M33 X-7 | M33 and its hosted encounters |
| Whirlpool Galaxy (M51) | Antennae Galaxies | A close interaction followed by extended tidal tails |
| NGC 1300 | Fornax A | Fornax-region galaxies with distinct optical and radio presentations |
| Needle Galaxy (NGC 4565) | NGC 4650A | Edge-on disc followed by two inclined structures |
| Cosmic Horseshoe | Tadpole Galaxy, Hoag's Object, Markarian's Chain | Extended tail and ring morphologies, then the Virgo galaxy field |

Halley's Comet, Eta Carinae, SN 1987A, M82, Centaurus A and Virgo A keep their existing production identities and gain the accepted treatments. The production itinerary selects the same geometry, phase-driven effects and 24-second observation timing as the review routes. The renderer uses the established 30 FPS schedule. The shared panorama projection and existing black hole code are unchanged. [Accepted Stage 1 and Stage 2 results](REACH-V11-STAGE2-RESULTS.md), [accepted Stage 3 results](REACH-V11-STAGE3-RESULTS.md)

The ordered-ID SHA-256 is `362f37531b721c488ef4a044036ac7dec37c9d2e3e1200ad9b90a0e6e21883ca`. Destination Jump displays the complete V11 route order, retains all 119 V10 numeric tokens and assigns 119 through 128 to the ten additions. Its 52 development aliases remain available. [Cycle evidence](v11-integration-evidence/cycle-result.json), [Destination Jump](../DeveloperTools/README.md)

## Expected journey timing

The estimates sum the production travel, departure and observation ranges for each scheduled leg. The round trip starts at the beginning of Earth's observation and ends on the next Earth arrival. The outbound estimate stops on arrival at M87*. The calculation retains the 88-second Alpha Centauri sequence, 136-second Sagittarius A* sequence and 24-second spatial encounters, and uses the midpoint of each randomized travel or observation draw for the expectation.

| Journey | Minimum | Expected | Maximum |
| --- | ---: | ---: | ---: |
| Earth to M87* arrival | 8 h 45 m 17 s | 19 h 24 m 31 s | 30 h 03 m 45 s |
| Full round trip | 17 h 28 m 44 s | 38 h 45 m 27 s | 60 h 02 m 10 s |

These are active playback times. The limits are the arithmetic endpoints of the configured randomized durations. The expected round trip includes 121,995 seconds of travel, 15,098 seconds of observation and 2,434 seconds of departure. [Timing calculation and totals](v11-integration-evidence/cycle-result.json)

## Validation

- The accelerated production director completed all 256 legs in exact order, including every adjacent transition into and out of an integrated encounter. It returned to Earth outbound with one completed trip and an odometer equal to the sum of the legs. All 872 checkpoint samples and their continuations matched the uninterrupted route. The total includes 200 samples at the sixteen integrated encounters in both directions. [Cycle evidence](v11-integration-evidence/cycle-result.json)
- V11 uses `the-reach:journey:v11` and `pending-journey-reset-v11.txt`. The parser rejects V10 data as V11 and the V10 parser rejects V11 data. A missing V11 key begins a fresh Earth voyage at zero distance. The WebView2 reset fixture preserves the earlier V10, V9 and V8 data and the two prior reset markers.
- The production browser lifecycle fixture passed all 32 encounter-and-direction cases on three synchronized views. Point attributes hashed identically across displays and after recreation. Each departure detached the layer and disposed its geometry and material. [Lifecycle evidence](v11-integration-evidence/production-lifecycle-panorama.json)
- Destination Jump inventory, queue UI and source tests passed. TypeScript, the flag-free offline Vite production build and self-contained native win-x64 Release publish passed. Native display, checkpoint validation and reset fixtures passed. Build warnings covered bundle size, WindowsBase versions, WinForms DPI declarations and the unavailable NuGet audit feed.

The initial production panorama clipped the upper arc of Hoag's Object in all sampled poses. A late pullback and higher aim now fit the ring inside the primary view while retaining the inclined camera sweep, geometry and 24-second hold. Every ring point was inside the physical-primary projection at the 78%, 83%, 90% and 96% samples in both directions. The close phase keeps its original framing. [Close primary frame](v11-integration-evidence/hoag-panorama-outbound-0.48.jpg), [full-ring primary frame](v11-integration-evidence/hoag-panorama-outbound-0.96.jpg)

The staged native EXE opened ordinary production fullscreen with a separate WebView2 profile. All three physical canvases rendered at 3840 x 2160, 2560 x 1440 and 1920 x 1080. The three displays sampled 29.99 panorama sequences per second during a steady cruise, and the eight sampled native scenes were within one sequence of each other. The information card stayed on the primary. The native late Hoag shot shows the whole ring. [Native results](v11-integration-evidence/native-production.json), [native Hoag primary](v11-integration-evidence/native-hoag-late-primary.jpg)

The native fixture started fresh at Earth with a synthetic V10 key present and retained that key byte-for-byte. It then restored a production cruise checkpoint, closed the actual stage process through the native window lifecycle, and restarted in the same isolated profile. Cruise elapsed advanced from 288.000 to 293.519 seconds on the same leg with the same odometer. WebView2 served all five retained V10 encounter assets locally with matching byte lengths and SHA-256 hashes. The two Reach resource origins resolve to the bundle and the local imagery cache. [Native persistence and asset results](v11-integration-evidence/native-production.json)

Every V10 stop outside the six enhanced destinations retains its exact route definition. Black hole renderer and treatment source were outside the integration changes. The focused Sagittarius A* cinematic and interstellar suites passed. Native production captures show the existing lensing and disc treatments for Sagittarius A*, Centaurus A* and M87*. [Sagittarius A*](v11-integration-evidence/native-sgra-primary.jpg), [Centaurus A*](v11-integration-evidence/native-cenastar-primary.jpg), [M87*](v11-integration-evidence/native-m87star-primary.jpg)

## Installation readiness

The final staged package contains the production web bundle, matching EXE and SCR, a SHA-256 payload manifest, and license, provenance and attribution records. The 100 manifest entries all passed SHA-256 verification. All sixteen treatments use original procedural geometry. The retained V10 imagery preserves the original bytes and attribution. The production candidate uses the established WebView2 runtime dependency. [Offline staging folder](../artifacts/v11-integration/stage-final-v2/), [Payload manifest](../artifacts/v11-integration/stage-final-v2/PAYLOAD-SHA256.json)

The V11 EXE and SCR SHA-256 is `D0FDF8CCBB967FE6149FDAF27C73F36AAF3E555286763B429CDDFEE15A7AFA91`. The V11 payload manifest SHA-256 is `A03927EBB502CCAE82DDB0842CCB2F395D99A2688D7B509FEEA1F1A33E3EED4B`.

The installed V10 tree was copied and verified against its approved manifest. The established upgrade scripts then verified the V11 payload, swapped it into a workspace-only stand-in for the Programs directory, and recovered the verified V10 copy. The rollback copy and its recovery manifest appear in the rehearsal receipt. For an approved upgrade, follow the same prepare, copy, verify and swap procedure against the actual install path. The real copy and recovery record are created by the authorized local upgrade at that time. [Upgrade and rollback receipt](v11-integration-evidence/install-rehearsal.json), [Local installation procedure](../packaging/INSTALL.md)

The Windows selection still resolves to the installed V10 SCR. The active flag is 1, the idle timeout is 300 seconds and resume security is 0. The post-fixture read verified those values and their types, Reach settings and the existing selection backup. The real V10 checkpoint hash and sequence were unchanged and the real profile has no V11 key. A private copy of the existing V10 checkpoint is retained in workspace artifacts outside the V11 package. Because Windows is using a short path for the selected SCR, verify file identity after the authorized swap. Automatic idle activation of the installed V11 build belongs to the post-install check. [Owner-state verification](v11-integration-evidence/owner-preservation.json)

## Source scope

- Universe route and journey changes are in `ReachVoyageDirector.ts`, `JourneyState.ts`, `ReachDestinations.ts` and `main.ts`. Hoag framing is in `ReachStage3.ts` and its visibility radius in `ReachStage1View.ts`.
- Screensaver changes are in `JourneyReset.cs`, `JourneyResetSelfTest.cs`, the Destination Jump inventory, launcher and tests, and the local documentation and validation runners. The native host's existing installation, Settings and embedded preview paths remain in use.

The candidate is staged for owner/Aster review. The real installation remains V10. No public installer was built, and no production deployment, owner journey reset, commit or push took place.
