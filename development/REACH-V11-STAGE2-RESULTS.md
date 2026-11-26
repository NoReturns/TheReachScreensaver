# Reach V11 Stage 2 developer review

November 26, 2026. The two Stage 2 encounters and the bounded Stage 1 polish pass are ready for owner and Aster review.

## Stage 2 encounters

[Both early-to-late observation sequences](v11-stage2-evidence/stage2-observation-sequences.jpg)

| Encounter | What to look for | Observation sequence |
| --- | --- | --- |
| Sagittarius Dwarf and Tidal Stream | The camera begins near the dwarf, travels beside a bright ribbon of stripped stars, then pulls back. In the wide view, the blue stream curves around the brighter Milky Way disc. The return pass follows the opposite arm before pulling back. | [Near the dwarf](v11-stage2-evidence/single-sgr-stream-0.12-0.jpg), [alongside the stream](v11-stage2-evidence/single-sgr-stream-0.48-0.jpg), [Milky Way reveal](v11-stage2-evidence/single-sgr-stream-0.83-0.jpg), [return pass](v11-stage2-evidence/sgr-stream-return.jpg) |
| NGC 4650A | An oblique orbit distinguishes the shorter amber host disc and central bulge from the tall, warped blue polar structure. As one plane foreshortens, the other changes its apparent width. The return reverses the azimuth of the move. | [Entry view](v11-stage2-evidence/single-ngc4650a-0.12-0.jpg), [crossing planes](v11-stage2-evidence/single-ngc4650a-0.48-0.jpg), [exit angle](v11-stage2-evidence/single-ngc4650a-0.83-0.jpg), [return view](v11-stage2-evidence/ngc4650a-return.jpg) |

The Sagittarius arc is an original, density-enhanced illustration anchored to the dwarf and oriented around the local Milky Way model. The core anchor is about 86,000 light-years away. The extended stream has no single Earth distance, and the preview radius is an artistic scale. The NGC 4650A anchor uses about 130 million light-years, following the Hubble release text. The components are independently sampled in two near-perpendicular planes. They use distinct density profiles and colors so each remains recognizable through the orbit. The Hubble image informed the morphology and is a reference only. [Sagittarius core distance](https://doi.org/10.1051/0004-6361/201730707), [Sagittarius stream model](https://arxiv.org/abs/1003.1132), [NGC 4650A Hubble observation](https://esahubble.org/images/opo9916a/)

## Bounded Stage 1 polish

| Encounter | Change | Before and after |
| --- | --- | --- |
| M82 | The close view fades out the stock galaxy cloud and uses a tapered exponential disc under the existing plumes. The camera rotates around the disc pole to separate the launch region from the background galaxy. A slightly wider shot and an upward aim bias give the plume more headroom on the physical primary. | [Before](v11-stage1-evidence/single-m82-0.48-0.jpg), [after](v11-stage2-evidence/polish/single-m82-0.48-0.jpg) |
| SN 1987A | Brighter outer-ring filaments and modestly wider, biased framing. The central hotspot sequence retains its timing. | [Before](v11-stage1-evidence/single-sn1987a-0.48-0.jpg), [after](v11-stage2-evidence/polish/single-sn1987a-0.48-0.jpg) |
| Markarian's Chain | The approved member geometry, offsets and directional camera path are carried forward. | [Original](v11-stage1-evidence/single-markarian-0.48-0.jpg), [current](v11-stage2-evidence/polish/single-markarian-0.48-0.jpg) |
| V838 Monocerotis | A slower light front and lingering illumination keep more of the echo visible near the end of the hold. A small framing change gives the outer arc room. | [Before at late observation](v11-stage1-evidence/single-v838-0.83-0.jpg), [after at late observation](v11-stage2-evidence/polish/single-v838-0.83-0.jpg) |

## Developer playback and scope

Use [Destination Jump](../DeveloperTools/README.md) with Earth as FROM and choose `v11-stage2:l-sgr-stream` or `v11-stage2:l-ngc4650a`. The Vite development URL `?reach=1&reachPreview=v11-stage2` runs Earth, Sagittarius Dwarf and Tidal Stream, NGC 4650A and M87*, followed by the return. The Stage 1 preview and its four existing selections remain available. The short development routes run without a journey store.

- Universe `ReachStage2.ts` contains the route anchors, screen text, shared stream track and camera poses. `ReachStage1.ts` dispatches Stage 1 and Stage 2 poses. `ReachStage1View.ts` owns the reused scoped point geometry, including the two new sample generators and the three polish treatments.
- `ReachVoyageDirector.ts`, `JourneyState.ts`, `ReachDestinations.ts`, `ReachPanorama.ts`, `main.ts` and `UI.ts` generalize the existing developer encounter selection, checkpoint validation, clock and cards. The same normalized phase and authoritative pose feed each display. Framing uses encounter camera poses with the existing panorama projection.
- Screensaver `Program.cs` and the Destination Jump listing, test and instructions recognize the two new developer tokens. The review runners support both stages. Every new visual is original generated geometry. Offline playback needs no additional textures, images or remote catalogues. The existing MIT boundary and asset notices apply. [Upstream license boundary](REACH-UPSTREAM-MIT-CUTOFF-01.md)

## Reconstruction

The Stage 2 developer route completed all six legs. It passed 28 reconstruction samples across cruise, observation and departure in both directions. The polished Stage 1 route completed all ten legs and its 56 reconstruction samples. Camera pose, normalized effect time, phase and odometer agreed with the continuously running director after reconstruction. Sagittarius moved about 12.8 kpc across the sampled near-stream segment and 38.2 kpc during the sampled pullback segment at the presentation scale. NGC 4650A's early-to-late sampled camera orientations differ by about 63 degrees. [Stage 2 checkpoints](v11-stage2-evidence/checkpoints.json), [polish checkpoints](v11-stage2-evidence/polish/checkpoints.json)

Markarian's six observation poses and four departure poses matched the accepted Stage 1 samples exactly. The outbound cruise begins at the new M82 exit pose and reaches the same authored Markarian framing. [Accepted Stage 1 checkpoints](v11-stage1-evidence/checkpoints.json)

Destination Jump's source test passed both new tokens at 2 and 8 seconds of cruise and exercised the return. Launcher validation loaded 119 production destinations and 42 developer selections. The V10 ordered-ID checksum remained `6f1bbb345b7c7659792e78e41b1b225edad1239f799fd49ba7a38e683a8b334b`. Stage 2 checkpoints were rejected by production parsing. The Universe typecheck, offline developer bundle and native host build passed. Build warnings covered bundle size, WindowsBase, WinForms DPI declaration and unavailable NuGet audit service.

## Browser performance

The Edge fixture used the Stage 1 30 FPS schedule on the RTX 4080 SUPER via ANGLE D3D11, with 3840 x 2160, 2560 x 1440 and 1920 x 1080 views. The figures cover approximately three seconds of moving observation and a separate cold-entry sample. Return time is CPU time around the render call. It does not measure GPU completion.

| Encounter | Mean single / three-view cadence | Three-view observation interval p95 | Three-view render-return p95 | Maximum cold-entry interval | Points per view |
| --- | --- | --- | --- | --- | ---: |
| Sagittarius stream | 30.00 / 30.00 FPS | 33.4 ms | 0.5-0.6 ms | 66.7 ms | 23,000 |
| NGC 4650A | 30.00 / 30.00 FPS | 33.4 ms | 0.4-0.5 ms | 33.5 ms | 21,000 |
| Stage 1 Markarian reference | 30.00 / 30.00 FPS | 33.4 ms | 0.5 ms | 39.0 ms | 19,250 |

Sagittarius had a longer cold-entry gap than the Stage 1 reference. Its steady cadence matched the scheduler. Both effects released their point layers by late departure and recreated the same counts on cold re-entry. The largest attribute allocation is 828,000 bytes per view before renderer overhead. The encounter layer allocates no textures. The primary and both followers matched checkpoint positions, orientations and effect progress once the pause propagated. No context losses, external resource requests or journey keys appeared in the browser fixture. [Stage 2 benchmark](v11-stage2-evidence/browser-single-panorama.json), [polished Stage 1 benchmark](v11-stage2-evidence/polish/browser-single-panorama.json), [Stage 1 baseline](v11-stage1-evidence/browser-single-panorama.json)

The polished Stage 1 encounters measured 29.998-30.055 FPS across three views. Polished M82 adds 6,000 disc points, for 20,820 scoped points total, and keeps its three-view CPU render-return p95 at 0.4-0.6 ms, the same range as the earlier M82 trial. The replacement disc also suppresses the catalogue cloud under the close shot. SN 1987A and V838 retain their previous point counts. A browser teardown exposed a queued frame trying to publish to the closed panorama channel. A focused guard and regression check cover the close race. This guard runs only on channel shutdown.

## Native three-display review

[Stage 2 physical primary sequences](v11-stage2-evidence/stage2-native-sequences.jpg)

The final offline developer host showed both Stage 2 encounters on the physical 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. All three views reported sequence 358 for Sagittarius and 356 for NGC 4650A at their sampled observation. Their short sequence-rate samples measured 29.91 and 29.87 Hz respectively. These rates measure panorama frame publication and consumption, with browser render returns measured separately above. Each view reported empty journey storage.

| Encounter | Physical primary | Three-view record |
| --- | --- | --- |
| Sagittarius stream | [Alongside the stream](v11-stage2-evidence/native-sgr-stream-primary.jpg), [late Milky Way reveal](v11-stage2-evidence/native-sgr-stream-late-primary.jpg) | [Panorama status](v11-stage2-evidence/native-sgr-stream-status.json) |
| NGC 4650A | [Host and polar structure](v11-stage2-evidence/native-ngc4650a-primary.jpg), [late angle](v11-stage2-evidence/native-ngc4650a-late-primary.jpg) | [Panorama status](v11-stage2-evidence/native-ngc4650a-status.json) |

The native primary cuts across the outer stream during the close fly-along. The late Sagittarius shot reveals the Milky Way disc beside the stream, with part of the wide arc outside the primary crop. The polar structure approaches the primary's upper edge early, while both components are visible during the orbit. The single-monitor sequences show the overall shapes for comparison.

The polished M82, SN 1987A and V838 also reached all three physical displays with matching sequence numbers and empty journey storage. Their short sequence-rate samples measured 29.85-29.98 Hz. M82's background galaxy is separated from the wind origin and the disc's rectangular edges are gone in the close shot. Upper tips of the wind and the upper rim of SN 1987A still extend past the primary at the captured angle. V838's diffuse outer field also extends beyond the top edge while the bright echo remains legible. These are the results of the single polish pass. [Native before and after](v11-stage2-evidence/polish/native-polish-comparison.jpg), [M82 status](v11-stage2-evidence/polish/native-m82-status.json), [SN 1987A status](v11-stage2-evidence/polish/native-sn1987a-status.json), [V838 status](v11-stage2-evidence/polish/native-v838-status.json)
