# Reach V12 Stage 3 results

27 November 2026. Cumulative isolated developer review for owner/Aster.

Stage 3 adds Barnard's Galaxy, NGC 5474, the NGC 5253 radio supernebula and N49. The isolated review loop now visits twelve V12 encounters and turns at M87*. The eight accepted treatments retain their existing geometry, camera paths and holds.

## Owner Destination Jump

Run one PowerShell command per visit. The default eight-second cruise starts at Earth. Each queue plays the encounter and departure before returning to Earth. Escape closes the review. The launcher uses the isolated Stage 3 bundle, profile and state directory. [Cumulative jump launcher](../artifacts/v12-stage3/Jump-V12Stage3.ps1)

```powershell
$jump = (Resolve-Path '.\artifacts\v12-stage3\Jump-V12Stage3.ps1').Path
& $jump NGC6822
& $jump NGC5474
& $jump NGC5253
& $jump N49
```

| Target | Developer token | Authored hold |
| --- | --- | ---: |
| Barnard's Galaxy | `v12-stage3:l-v12-ngc6822` | 28 s |
| NGC 5474 | `v12-stage3:l-v12-ngc5474` | 30 s |
| NGC 5253 radio supernebula | `v12-stage3:l-v12-ngc5253` | 38 s |
| N49 | `v12-stage3:l-v12-n49` | 28 s |

The launcher also accepts the Stage 1 names `M77`, `NGC4532`, `M31Nova` and `N44`, and the Stage 2 names `NGC4625`, `M60UCD1`, `WLM` and `IC342`.

## Treatments and individual recommendations

| Encounter | Approach, observation and departure | Comparison and recommendation |
| --- | --- | --- |
| **Barnard's Galaxy (NGC 6822)** | Approach the irregular outline, then move obliquely across five unequal stellar and gas concentrations. Dust mottling breaks up the older stellar field, and the associations separate in depth as the camera crosses. The departure gives a wider view of the whole dwarf. | **Recommend acceptance.** The patchy dust and discrete bright knots give a different profile from WLM's sparse inclined field and the broader Magellanic Clouds. The gas colors and association positions are schematic. [Close observation](../artifacts/v12-stage3/evidence/single-ngc6822-outbound-0.48-primary.jpg), [Webb dust and stars](https://esawebb.org/images/potm2307a/), [Hubble-X](https://esahubble.org/images/opo0101a/) |
| **NGC 5474** | Establish the warped disc and its displaced warm concentration, with M101 in a separate background position. An oblique pass keeps the stronger blue arm and displaced light visible as the viewpoint changes. The departing frame restores wider host context. | **Recommend acceptance.** The optical offset and uneven arm distinguish this from M101's centred spiral and the Whirlpool's two-body outline. The component's nature remains uncertain. Its projected offset and the separation to the schematic M101 context are chosen for readability. [Wide context](../artifacts/v12-stage3/evidence/single-ngc5474-outbound-0.12-primary.jpg), [close observation](../artifacts/v12-stage3/evidence/single-ngc5474-outbound-0.48-primary.jpg), [Hubble image](https://esahubble.org/images/potw1424a/), [structural study](https://doi.org/10.1051/0004-6361/201937284) |
| **NGC 5253 radio supernebula** | Start beside the compact dwarf and its internal dust lane. The camera crosses from galaxy scale to a compact false-color radio source with a dense centre and surrounding gas. A logarithmic pullback restores the dwarf's wider outline. | **Recommend acceptance.** The source is embedded in its own host and revealed through a scale change. IC 342 keeps its distant disc visible through a separate Milky Way foreground. NGC 1850 shows exposed cluster populations. The radio envelope is enlarged and the dust reduction is an interpretive transition. [Optical host](../artifacts/v12-stage3/evidence/single-ngc5253-outbound-0.12-primary.jpg), [radio core](../artifacts/v12-stage3/evidence/single-ngc5253-outbound-0.48-primary.jpg), [Hubble optical context](https://esahubble.org/images/potw2426a/), [radio observations](https://pubmed.ncbi.nlm.nih.gov/10715236/) |
| **N49 shock front** | Approach from the dim concave side, slide along the knotted bright interface with the surrounding material and peel away along the same open boundary. Blue and warm folds shift across the darker fragments in the interior. | **Recommend acceptance.** A single lopsided interaction front drives the scene. N44 presents a hollow cavity, SN 1987A presents equatorial rings, and Cassiopeia A presents distributed ejecta. N49's fainter filaments and nearby gas remain a stylized interpretation. [Shock front](../artifacts/v12-stage3/evidence/single-n49-outbound-0.48-primary.jpg), [Hubble optical sheets](https://science.nasa.gov/asset/hubble/celestial-fireworks-sheets-of-debris-from-a-stellar-explosion-n-49-dem-l-190/), [Chandra interaction context](https://chandra.harvard.edu/photo/2010/n49/index.html) |

- [Single-display observations and return views](../artifacts/v12-stage3/evidence/single-review-board.jpg)
- [Outbound and return approaches and departures](../artifacts/v12-stage3/evidence/directional-transitions.jpg)
- [Physical three-display review board](../artifacts/v12-stage3/evidence/native-review-board.jpg)
- [V11 and accepted V12 encounter comparisons](../artifacts/v12-stage3/evidence/encounter-comparisons.jpg)

## Implementation and provenance

- [ReachV12Stage3.ts](../artifacts/v12-stage3/Universe/src/reach/ReachV12Stage3.ts) adds four isolated anchors, encounter cards and direction-dependent camera keyframes. Barnard's Galaxy uses the local galaxy catalogue. NGC 5474 uses an approximate 6.98 Mpc distance and an authored backdrop for M101. NGC 5253 uses a compact radio anchor within its host at about 3.37 Mpc. N49 uses the catalogue remnant centre and an LMC distance of 50 kpc. Scene depths and the cluster magnification are artistic. [NGC 5474 research](https://arxiv.org/abs/2001.02413), [NGC 5253 compact gas study](https://www.nature.com/articles/nature01689), [N49 catalogue reference](https://simbad.idia.ac.za/simbad/sim-ref?bibcode=1985MNRAS.212..799S&simbo=on)
- [ReachV12Stage3Samples.ts](../artifacts/v12-stage3/Universe/src/reach/ReachV12Stage3Samples.ts) builds original seeded positions, colors and point weights. The existing renderer supplies relative geometry and parallax. A Stage 3 channel fades the optical host and raises the radio layer as NGC 5253 moves to close scale. Barnard's Galaxy and NGC 5474 apply local cloud attenuation to avoid duplicating the generic host or parent model. The existing display projection and shared 30 FPS schedule supply the views. [Point renderer](../artifacts/v12-stage3/Universe/src/reach/ReachStage1View.ts), [scene binding](../artifacts/v12-stage3/Universe/src/main.ts)
- [ReachVoyageDirector.ts](../artifacts/v12-stage3/Universe/src/reach/ReachVoyageDirector.ts) registers four new scoped tokens and the cumulative preview. [JourneyState.ts](../artifacts/v12-stage3/Universe/src/reach/JourneyState.ts) recognizes the isolated anchors and coordinate bounds. The review executable accepts the twelve V12 jumps and keeps profiles, settings and logging under the Stage 3 host. [Native guard](../artifacts/v12-stage3/Screensaver/Program.cs)
- The astronomical imagery and publications informed original geometry. The offline build uses the inherited MIT and third-party notices, including both decoder licenses. All 45 inspected image, model and catalogue assets match the V11 reference payload. [MIT/AGPL cutoff](REACH-UPSTREAM-MIT-CUTOFF-01.md), [offline asset check](../artifacts/v12-stage3/evidence/offline-assets.json)

## Restoration, cleanup and accepted regressions

- The cumulative route completed 26 legs and returned to Earth. All **216** cruise, observation and departure checkpoints across both directions reconstructed and continued within the fixture tolerances. The production parser rejected the Stage 3 states. All twelve isolated queues advanced through cruise, observation and departure. The production ID checksum still matched the accepted 129-stop receipt. [Route and checkpoint evidence](../artifacts/v12-stage3/evidence/checkpoints.json)
- The camera and geometry source files for all eight accepted encounters match their accepted copies byte for byte. The standalone Stage 1 and cumulative Stage 2 replays reproduced their accepted checkpoint files, from 72 and 144 samples respectively. The cumulative renderer reproduced the eight accepted point counts and point-buffer hashes. [Accepted source and checkpoint hashes](../artifacts/v12-stage3/evidence/accepted-regression.json), [Accepted renderer hashes](../artifacts/v12-stage3/evidence/accepted-point-regression.json)
- Single-display and three-view Edge fixtures captured both travel directions. For each new encounter, each direction and layout performed three release and rebuild cycles. Geometry and material disposal and detach events were observed, the encounter-buffer byte count returned to zero, texture counts stayed stable and rebuilt geometry hashes matched. Three browser views agreed on the resumed poses and effect progress. The test profiles reported empty journey storage and live WebGL contexts. [Single-view metrics](../artifacts/v12-stage3/evidence/browser-single-metrics.json), [three-view metrics](../artifacts/v12-stage3/evidence/browser-panorama-metrics.json)
- Developer path, information card, journey and interstellar tests passed. The offline web build passed typecheck and bundling. The native Debug build passed with existing WindowsBase and WinForms DPI warnings. Vite reported its existing large-chunk warning. [Build and focused-test outputs](../artifacts/v12-stage3/evidence/)
- All 100 installed V11 payload files and the manifest hash matched the accepted receipt. Windows screensaver selection, idle timeout and resume security matched the same receipt. [Installed integrity](../artifacts/v12-stage3/evidence/v11-integrity.json)

## Cadence and GPU memory

### Browser measurements

Edge used the 2560 x 1440 single view and a synthetic three-view layout matching the physical displays. ANGLE D3D11 used the RTX 4080 SUPER. Observation estimates cover short moving samples. Cold samples run from late cruise into observation after the preceding geometry was released. Interval p95 and maximum use the worst of the three views. Memory snapshots are whole-adapter readings, including display surfaces and other GPU users. Attribute bytes are the actual float point buffers uploaded per view.

| Encounter | Single / mean three-view FPS | Three-view p95 / max interval | Cold max single / three-view | Points / bytes per view | Three-view GPU MiB active / departure |
| --- | --- | --- | --- | --- | --- |
| Barnard's Galaxy | 30.00 / 30.00 | 33.4 / 33.5 ms | 33.8 / 33.4 ms | 16,094 / 579,384 | 3731 / 3731 |
| NGC 5474 | 30.00 / 29.98 | 33.5 / 38.9 ms | 33.4 / 33.5 ms | 17,400 / 626,400 | 3737 / 3741 |
| NGC 5253 | 30.00 / 30.00 | 33.4 / 33.5 ms | 33.5 / 38.9 ms | 17,722 / 637,992 | 3712 / 3712 |
| N49 | 30.00 / 30.00 | 33.4 / 33.6 ms | 33.5 / 33.5 ms | 17,265 / 621,540 | 3761 / 3761 |

NGC 5253 used the largest encounter attribute allocation at about 1.83 MiB across three views before driver overhead and had the longest measured cold interval at 38.9 ms. Three-view CPU render-return p95 was 0.30-0.40 ms. Scoped buffer disposal and re-entry were tested repeatedly. Sustained driver residency remains unmeasured. [Browser measurements](../artifacts/v12-stage3/evidence/browser-panorama-metrics.json), [accepted developer baseline](B1_DEVELOPER_BASELINE.md)

### Native three-display playback

The four jumps completed on the physical 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. Captures cover approach, early observation, peak observation and departure. All views stayed within one sequence at the sampled phases, with live WebGL contexts and empty journey storage. Earlier attempts interrupted by mouse movement confirmed normal fullscreen dismissal. The native results below use the complete runs. [Physical review board](../artifacts/v12-stage3/evidence/native-review-board.jpg)

| Jump | Sequence rate across views | Whole-adapter GPU MiB before launch / observing / departing | Raw evidence |
| --- | --- | --- | --- |
| Barnard's Galaxy | 29.97-30.30 Hz | 2217 / 4015 / 3996 | [Barnard native](../artifacts/v12-stage3/evidence/native-ngc6822-status.json) |
| NGC 5474 | 29.86-30.19 Hz | 2286 / 3781 / 3758 | [NGC 5474 native](../artifacts/v12-stage3/evidence/native-ngc5474-status.json) |
| NGC 5253 | 29.92 Hz | 2232 / 3946 / 3927 | [Supernebula native](../artifacts/v12-stage3/evidence/native-ngc5253-status.json) |
| N49 | 29.95 Hz | 2235 / 4038 / 4077 | [N49 native](../artifacts/v12-stage3/evidence/native-n49-status.json) |

In the primary captures, Barnard's outer field extends onto the right display, the schematic M101 remains visible beside NGC 5474, the radio core fills the close view and N49's uppermost wisps reach the top edge. The compact radio frame reads most clearly in sequence with the optical host. N49's early-departure whole-adapter snapshot was 39 MiB above observation. Repeated late-departure buffer disposal is independently covered by the browser fixtures.

## Projected production timing

Active playback projections use the V11 timing rules. Each insertion adds a 240-900 second interstellar cruise and a 10-second departure per direction. The twelve authored holds contribute 374 seconds each way. The full projection retains a 40-100 second hold for the remaining Group A candidate and 24 seconds each for the remaining Group B and C candidates. Both projections preserve existing V11 order and M87* as turnaround. [Stage 3 timing inputs](../artifacts/v12-stage3/evidence/timing-projection.json), [V11 baseline](REACH-V11-INTEGRATION-RESULTS.md#expected-journey-timing)

| Future route | Stops / round-trip legs | Earth to M87* min / expected / max | Round trip min / expected / max |
| --- | --- | --- | --- |
| Twelve authored additions | 141 / 280 | 9h 41m 31s / 21h 26m 45s / 33h 11m 59s | 19h 21m 12s / 42h 49m 55s / 66h 18m 38s |
| Full conditional V12 roster | 144 / 286 | 9h 55m 29s / 21h 57m 43s / 33h 59m 57s | 19h 49m 08s / 43h 51m 51s / 67h 54m 34s |

The expected full trip is 2 minutes 8 seconds shorter than the Stage 2 projection. Barnard's Galaxy and NGC 5474 now use authored holds in place of the provisional standard galaxy holds. The longer NGC 5253 and N49 observation times partially offset that reduction. [Stage 2 timing](REACH-V12-STAGE2-RESULTS.md#projected-production-timing)

## Owner journey decision for final integration

The owner authorizes a production journey reset at V12 installation if required and prefers a clean Earth start. At final integration, use a separate V12 checkpoint key with a fresh Earth baseline and pair the web writer with the native Reset Trip key and confirmation logic. Preserve an archival copy of the exact V11 checkpoint for rollback before any deployment action. Verify fresh start, same-version restore, Reset Trip and preservation of Windows screensaver settings and resume security in the deployment gate. The development pass used isolated fixtures and profiles. The production journey archive and deployment steps remain pending. [Current V11 writer and version gate](../../Universe/src/reach/JourneyState.ts), [current native reset contract](../Persistence/JourneyReset.cs)

**Stop for owner/Aster review.**
