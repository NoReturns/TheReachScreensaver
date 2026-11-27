# Reach V12 Stage 4 results

27 November 2026. Cumulative, isolated developer review for owner/Aster.

## Destination Jump

Run one visit at a time. The default eight-second cruise starts at Earth. The queue plays the encounter and then returns toward Earth. Escape closes the review. The launcher uses its own bundle, profile and state directory. It also accepts the twelve prior V12 targets. [Stage 4 jump launcher](../artifacts/v12-stage4/Jump-V12Stage4.ps1)

```powershell
$jump = (Resolve-Path '.\artifacts\v12-stage4\Jump-V12Stage4.ps1').Path
& $jump NGC404
& $jump NGC6946
& $jump NGC4449
```

| Destination | Developer token | Authored hold |
| --- | --- | ---: |
| NGC 404, Mirach's Ghost | `v12-stage4:l-v12-ngc404` | 34 s |
| NGC 6946, Fireworks Galaxy | `v12-stage4:l-v12-ngc6946` | 50 s |
| NGC 4449 | `v12-stage4:l-v12-ngc4449` | 32 s |

## Treatments

| Encounter | Approach, observation and departure | Comparison and limitations |
| --- | --- | --- |
| **NGC 404** | Open at an explicitly magnified, Earth-side sightline. Start the camera 0.5 pc from the Solar origin. The nearby red giant moves against the background galaxy before fading as the camera crosses millions of parsecs. The local pass resolves a soft bulge and inclined, arm-free disc with a slight dust lane. Widen and depart from the galaxy's locality. | M32 and M64 provide compact or dusty profiles. NGC 404's defining event is the change of spatial scale from the apparent pair to the resolved galaxy. The stellar glare, lens scale and apparent travel speed are illustrative. The star is anchored 61.3 pc from the Solar origin and the galaxy at 3.37 Mpc. [NASA GALEX image and distances](https://science.nasa.gov/photojournal/ghost-of-mirach-rears-its-spooky-head/) |
| **NGC 6946** | Establish an inclined spiral before the first event. Four localized warm points brighten and fade in sequence on the moving disc. The primary card labels compressed historical time and identifies the current supernova. The spiral remains visible when the events end and the camera pulls out. | M101 supplies the V11 spiral comparison. The Stage 1 recurrent nova revisits a single fixed source inside a remnant. Fireworks presents separate sources over three decades. The arms and line-of-sight depths are authored. The supernova positions in the Earth view derive from J2000 astrometry. The pulse is illustrative and the time scale varies across the sequence. [Hubble spiral and distance](https://esahubble.org/images/potw2101a/), [SITELLE source table](https://academic.oup.com/mnras/article/497/3/3297/5870701) |
| **NGC 4449** | Approach the dwarf as a whole. Pass obliquely across a broad stellar field while seven uneven filament paths connect distinct sites of star formation. Warmer ridges, blue associations and more diffuse stars supply visible layers. Widen on departure to read the whole irregular shape again. | Barnard's dusty associations read as separate concentrations, WLM supplies the sparse contrast, and NGC 5253 dives into an embedded source. NGC 4449 retains its whole galaxy network through the hold. The filaments and interpreted warm/cool colors are schematic. [Webb gas, dust and star-forming structure](https://esawebb.org/images/potm2405a/), [Hubble optical view](https://science.nasa.gov/asset/hubble/dwarf-galaxy-ngc-4449/) |

Fireworks adopts the absolute coordinates compiled by Richards et al. The four sources were cross-checked against catalogue references or independently published measurements. The host tangent projection uses a common angular scale. The two point samples per transient share the same projected location. Depth placement is illustrative.

| Event | J2000 RA | J2000 Dec | Observation window |
| --- | --- | --- | --- |
| SN 1980K | 20:35:30.07 | +60:06:23.7 | 6-13 s |
| SN 2002hh | 20:34:44.29 | +60:07:19.0 | 16-23 s |
| SN 2004et | 20:35:25.33 | +60:07:17.7 | 26-33 s |
| SN 2017eaw | 20:34:44.238 | +60:11:36.00 | 37-44 s |

[Source table](https://academic.oup.com/mnras/article/497/3/3297/5870701), [CDS SIMBAD crossmatch](https://simbad.idia.ac.za/simbad/sim-ref?bibcode=2020MNRAS.497.3297R&simbo=on), [SN 1980K astrometry](https://simbad.harvard.edu/simbad/sim-id?Ident=SN+1980K), [SN 2002hh astrometry](https://adsabs.harvard.edu/pdf/2006MNRAS.368.1169P), [SN 2004et discovery astrometry](https://simbad.harvard.edu/simbad/sim-id?Ident=SN+2004et), [SN 2017eaw precision position](https://www.utupub.fi/bitstream/handle/10024/161476/Szalai_2019_ApJ_876_19.pdf?isAllowed=y&sequence=1)

## Implementation and provenance

- `reachV12Stage4Pose` defines the three camera paths. Mirach uses a separate absolute position in the existing relative-coordinate renderer. Its angular magnification falls away before the local galaxy view. The screen-space exaggeration leaves the catalogue star and both physical anchors in place.
- `fireworksCue` derives the current event and brightness from observation progress. The shared timeline drives the point shader and the card. Each visit starts its own historical sequence. Restoring a checkpoint supplies the same cue without replaying elapsed events or relying on an event timer.
- `reachV12Stage4Samples` builds the three original point layers with the existing seeded random generator. The shared view retains the existing panorama projection and point disposal path. The isolated route, landmark registry, parser and native whitelist register only the new review destinations. [Stage 4 camera and events](../artifacts/v12-stage4/Universe/src/reach/ReachV12Stage4.ts), [point geometry](../artifacts/v12-stage4/Universe/src/reach/ReachV12Stage4Samples.ts), [shared point view](../artifacts/v12-stage4/Universe/src/reach/ReachStage1View.ts), [native launch guard](../artifacts/v12-stage4/Screensaver/Program.cs)
- The new shape and effect code is original. The linked archive imagery is reference material only. Stage 4 adds no redistributed imagery, external shader, new dependency or post-MIT upstream code. The isolated host retains the existing MIT and third-party notices. [Licensing cutoff](REACH-UPSTREAM-MIT-CUTOFF-01.md), [packaging attribution](../packaging/ATTRIBUTION.md)

## Visual evidence and acceptance recommendations

- [Single-display review board](../artifacts/v12-stage4/evidence/single-review-board.jpg)
- [Outbound and inbound transitions](../artifacts/v12-stage4/evidence/directional-transitions.jpg)
- [Native physical three-display review board](../artifacts/v12-stage4/evidence/native-review-board.jpg)
- [V11 and accepted V12 comparisons](../artifacts/v12-stage4/evidence/encounter-comparisons.jpg)
- [Fireworks before, during and after each transient](../artifacts/v12-stage4/evidence/fireworks-checkpoints.jpg)

| Encounter | Review recommendation |
| --- | --- |
| NGC 404 | **Accept.** The foreground separation and later resolved lenticular disc make the visit distinct from the compact-galaxy encounters. The Earth-side pair is small by design and the local dust lane has low contrast. The longest observed cold interval was 60.9 ms on the three-view fixture. |
| NGC 6946 | **Accept.** All four warm points are distinguishable on the primary and the underlying spiral remains readable. SN 1980K and SN 2004et are close in the projection and occur in separate time windows. The restrained flashes can look subtle in reduced screenshots. |
| NGC 4449 | **Accept.** The revised diffuse body and uneven filament emphasis retain a single galaxy shape through the pass. The dust is stylized and some outer filaments are subdued. The comparison board distinguishes the near-continuous body from Barnard's separated clumps, WLM's sparse stellar field and NGC 5253's compact centre. |

## Technical validation

- The isolated route completed 32 directed legs and returned to Earth via M87*. All fifteen isolated jump queues advanced through approach, observation and departure. The fixture reconstructed and advanced **270** checkpoints across both directions and all three phases. The production parser rejected review saves and the V11 ordered-ID SHA-256 stayed at `362f37531b721c488ef4a044036ac7dec37c9d2e3e1200ad9b90a0e6e21883ca`. The Mirach test verified the opening camera within 1 pc of the Solar origin, the two catalogue sights about 6.8 arcminutes apart and the local camera more than 3 Mpc from the foreground star. [Route and checkpoint fixture](../artifacts/v12-stage4/evidence/checkpoints.json)
- For Fireworks, **24** checkpoints cover before, during and after each event in each direction. The reconstructed CPU cue matched uninterrupted playback. Continuing from each checkpoint played only the remaining events in order, including the residual portion of a pulse saved in progress. The Edge fixture also matched the GPU cue and the on-screen label at all 24 saved times. The image board shows the outbound snapshots. [Fireworks GPU checks](../artifacts/v12-stage4/evidence/fireworks-gpu-checkpoints.json), [test source](../artifacts/v12-stage4/tools/test-stage1.mjs)
- The six accepted camera and geometry source files from Stages 1-3 matched their review copies byte for byte. Their independent replays regenerated the accepted 72, 144 and 216 checkpoint records respectively. All twelve accepted point counts and buffer hashes matched on the GPU fixture. [Source and replay hashes](../artifacts/v12-stage4/evidence/accepted-regression.json), [renderer regression](../artifacts/v12-stage4/evidence/accepted-point-regression.json)
- For each new encounter and both directions, Edge ran three release/rebuild cycles in single and synthetic three-view layouts. Every scoped layer emitted geometry and material disposal and detached from the scene. Encounter attribute bytes returned to zero, texture counts stayed stable, and rebuilt point hashes matched across visits and views. The fixture checked pose, progress, live WebGL and empty journey storage. [Single-view metrics](../artifacts/v12-stage4/evidence/browser-single-metrics.json), [three-view metrics](../artifacts/v12-stage4/evidence/browser-panorama-metrics.json)
- Focused developer path, information card, journey and interstellar tests passed. Typecheck and the offline web build passed with the existing chunk-size warning. The isolated native Debug build passed with the existing WindowsBase and WinForms DPI warnings. All 48 inspected image, model and structured-data files matched the installed V11 asset inventory, with no extras or omissions by those extensions. Installed V11 still matched all 100 payload entries and its manifest SHA-256. The Windows selection, active flag, idle timeout and resume security matched the installation receipt. The review used empty, isolated profiles without opening the live journey. [Focused test and build logs](../artifacts/v12-stage4/evidence/), [offline assets](../artifacts/v12-stage4/evidence/offline-assets.json), [V11 integrity](../artifacts/v12-stage4/evidence/v11-integrity.json)

## Cadence and GPU memory

Edge used one 2560 x 1440 viewport and a separate synthetic three-view layout matching the tested physical display sizes. ANGLE D3D11 ran on an RTX 4080 SUPER (16,376 MiB). Observation FPS comes from short moving samples. The three-view interval columns use the worst view. Cold samples cover late cruise into observation after releasing the preceding encounter geometry. GPU memory samples include all adapter users. Attribute sizes measure the actual position, color and parameter buffers per view. [Single-view measurements](../artifacts/v12-stage4/evidence/browser-single-metrics.json), [three-view measurements](../artifacts/v12-stage4/evidence/browser-panorama-metrics.json)

| Encounter | Single / mean three-view FPS | Three-view p95 / max interval | Cold max single / three-view | Points / bytes per view | GPU MiB active / departure, single | GPU MiB active / departure, three views |
| --- | --- | --- | --- | --- | --- | --- |
| NGC 404 | 30.00 / 30.00 | 33.4 / 33.5 ms | 44.5 / 60.9 ms | 15,802 / 568,872 | 2426 / 2426 | 3573 / 3573 |
| NGC 6946 | 30.00 / 30.00 | 33.5 / 38.8 ms | 33.5 / 33.5 ms | 19,308 / 695,088 | 2726 / 2726 | 3607 / 3606 |
| NGC 4449 | 30.00 / 30.00 | 33.4 / 38.8 ms | 33.5 / 33.5 ms | 20,780 / 748,080 | 2421 / 2421 | 3558 / 3557 |

The largest scoped upload was about 2.14 MiB across three views before driver overhead. Three-view CPU render-return p95 was 0.30 ms for each encounter. These short samples verify the developer cadence and resource release path on this machine. Long-session driver residency remains an integration test.

### Native physical three-display playback

Each isolated jump advanced through approach, observation and departure on the 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. The physical views shared the same sequence at each saved phase. The primary contains the Mirach sightline and resolved disc, the Fireworks spiral and SN 2004et, and the full NGC 4449 stellar body. Peripheral views show surrounding sky and faint extensions. WebGL remained live. The isolated views reported empty journey storage and no external resource requests. [Native review board](../artifacts/v12-stage4/evidence/native-review-board.jpg)

| Jump | Shared sequence rate across views | Whole-adapter GPU MiB before launch / observing / departing | Evidence |
| --- | --- | --- | --- |
| NGC 404 | 29.91 Hz | 2203 / 4030 / 3982 | [Native phase and GPU samples](../artifacts/v12-stage4/evidence/native-ngc404-status.json) |
| NGC 6946 | 29.85-30.18 Hz | 2309 / 3814 / 3797 | [Native phase and GPU samples](../artifacts/v12-stage4/evidence/native-ngc6946-status.json) |
| NGC 4449 | 29.87 Hz | 1964 / 3727 / 3709 | [Native phase and GPU samples](../artifacts/v12-stage4/evidence/native-ngc4449-status.json) |

The native GPU snapshots include desktop and WebView2 surface residency. The departure sample is early in the departing camera move. The repeated late-departure buffer release check used the browser fixtures.

## Proposed production route and timing

Apply these insertions to the accepted V11 order. The left and right columns are stable V11 IDs. IDs and holds in the middle column are the authored V12 definitions. The result preserves the V11 ordered subsequence, begins at Earth and turns at M87*. The proposal has 144 unique destinations, 143 legs each way and 286 round-trip legs. [Accepted audit and V11 inventory](REACH-V12-DESTINATION-AUDIT.md#proposed-route-and-timing)

| Insert after V11 stop | V12 insertions in order | Before V11 stop |
| --- | --- | --- |
| SN 1987A `l-sn1987a` | N49 `l-v12-n49` (28 s) | WOH G64 `star:l17` |
| LMC `galaxy:g3` | N44 `l-v12-n44` (26 s) | LMC X-1 `lmcx1` |
| NGC 602 `l-ngc602` | Barnard's Galaxy `l-v12-ngc6822` (28 s) | M32 `galaxy:g5` |
| NGC 206 `l-ngc206` | M31N 2008-12a `l-v12-m31nova` (28 s) | Hubble's V1 `star:l23` |
| M33 X-7 `m33x7` | WLM `l-v12-wlm` (28 s) | NGC 300 `galaxy:g16` |
| NGC 300 `galaxy:g16` | IC 342 `l-v12-ic342` (34 s) | NGC 253 `galaxy:g14` |
| NGC 253 `galaxy:g14` | NGC 404 `l-v12-ngc404` (34 s) | M82 `galaxy:g20` |
| M81 `galaxy:g19` | NGC 4449 `l-v12-ngc4449` (32 s) | Centaurus A `galaxy:g17` |
| Centaurus A* `cenastar` | NGC 5253 `l-v12-ngc5253` (38 s) | M64 `galaxy:g33` |
| M101 `galaxy:g22` | NGC 5474 `l-v12-ngc5474` (30 s), then NGC 6946 `l-v12-ngc6946` (50 s) | M106 `galaxy:g36` |
| M106 `galaxy:g36` | NGC 4625 `l-v12-ngc4625` (32 s) | M51 `galaxy:g23` |
| NGC 4565 `galaxy:g48` | M77 `l-v12-m77` (28 s) | NGC 4650A `l-ngc4650a` |
| Hoag's Object `l-hoag` | NGC 4532 / DDO 137 `l-v12-ngc4532` (38 s) | Markarian's Chain `l-markarian-chain` |
| Markarian's Chain `l-markarian-chain` | M60-UCD1 `l-v12-m60ucd1` (36 s) | Virgo A `galaxy:g25` |

The fifteen authored holds total **490 seconds each way**. Under the V11 timing rules each insertion adds one 240-900 second interstellar cruise and one 10-second departure per direction. At the expected 570-second cruise the round trip grows by 5 h 06 m 20 s. These are active playback times. [V11 timing basis](REACH-V11-INTEGRATION-RESULTS.md#expected-journey-timing)

| Playback | Minimum | Expected | Maximum |
| --- | ---: | ---: | ---: |
| Earth observation to M87* arrival | 9 h 55 m 57 s | 21 h 57 m 41 s | 33 h 59 m 25 s |
| Earth observation to next Earth arrival | 19 h 50 m 04 s | **43 h 51 m 47 s** | 67 h 53 m 30 s |

The projection verified each listed gap and matched every proposed addition to its authored hold. Its ordered-ID SHA-256 is `19f3144586285edb5b5b13d81a5add7707dfc22ad14f78a8a70346e488691e20`. [Projected order and timing check](../artifacts/v12-stage4/evidence/timing-projection.json)

## Final integration and deployment plan

1. After owner/Aster review, integrate the approved procedural treatments and exact hold values into an isolated production candidate. Freeze the proposed ordered list and verify unique IDs, 286 directed legs, Earth/M87* endpoints and the V11 ordered subsequence against the 129-stop production receipt. Re-run the accelerated traversal through both directions, same-version restores at the effect boundaries and production jump inventory. Preserve the existing V11 camera and rendering treatments.
2. Set the itinerary version to 12 and pair the web journey writer with native Reset Trip using `the-reach:journey:v12` and a V12-specific pending-reset marker. Seed a missing V12 key from Earth observation at zero elapsed, distance and trips. Exercise same-version resume, reset confirmation and cancellation, interruption/retry handling, and acknowledgement before clearing the marker. Use fixtures carrying V11 and older keys to verify they survive a V12 reset. Keep V11 rollback state with its original key. The owner approved a clean deployment journey, so there is no cross-version migration. [Current web persistence](../../Universe/src/reach/JourneyState.ts), [native reset contract](../Persistence/JourneyReset.cs)
3. Run a matched sustained GPU residency test on one display and the three physical displays. Compare a V11 cruise/control segment with V12 on the same adapter and settings. For V12, use at least 60 minutes or 20 repeated heavy transitions, whichever is longer. Sample whole-adapter and process memory where available, context resource counts, frame intervals and cold-entry maxima. Look for return to a warm post-release range, stable geometry/texture counts across reloads, transient entry spikes and context loss. Retain the warm-up and departure samples with the receipt. Short Stage 4 captures cannot establish long-session driver residency.
4. Build and hash a staged offline payload and rehearse installation and rollback in isolated profiles and directories. Before an authorized live install, stop V11 playback and archive the exact V11 checkpoint value privately. Record its length and SHA-256, verify a byte-for-byte readback, and preserve the V11 payload and original key. Record Windows selection and registry value type, idle activation, timeout, resume security and Reach settings before any install step. [Install and rollback procedure](../packaging/INSTALL.md)
5. After authorized installation, verify the payload against its manifest, the existing Windows settings, fresh Earth startup, native single and three-display playback, Escape, restart/resume, System Settings preview, ordinary idle activation and native Reset Trip. Rehearse restoring the verified V11 payload and exact archival checkpoint, then verify V11 selects and resumes its previous leg with matching settings and its original persistence key. Preserve the separate V12 history during rollback.

Production integration, live checkpoint archival and installation remain gated on review and separate authorization.

**Stop for owner/Aster review.**
