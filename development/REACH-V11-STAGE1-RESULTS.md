# Reach V11 Stage 1 developer review

November 26, 2026. Four isolated encounters are available for owner and Aster review.

The V11 review itinerary runs Earth, V838 Monocerotis, SN 1987A, M82, Markarian's Chain and M87*, then reverses to Earth. V10's 119 destinations, ordered-ID checksum and M87* turnaround remain the production source baseline. The abbreviated route and individual jumps use no journey store. The only new destination anchors live in developer routes.

## Visual comparisons

[Four encounters at three observation phases](v11-stage1-evidence/observation-sequences.jpg)

| Encounter | What to review | Evidence |
| --- | --- | --- |
| M82 | Two spatial filament plumes rise from the disc as the camera climbs slightly. Compare the plume silhouette to V10's broad stellar cloud. The bright background galaxy near the disc can read as a second core in the early shot. | [V10](v11-stage1-evidence/v10-m82.jpg), [V11 early](v11-stage1-evidence/single-m82-0.12-0.jpg), [V11 late](v11-stage1-evidence/single-m82-0.83-0.jpg), [panorama primary](v11-stage1-evidence/panorama-m82-0.48-1.jpg) |
| SN 1987A | The center begins with few bright knots. More sites illuminate over the hold as the shock reaches dense gas in the equatorial ring. The fainter outer rings provide depth. Site timing and intensity are illustrative. | [V10](v11-stage1-evidence/v10-sn1987a.jpg), [V11 early](v11-stage1-evidence/single-sn1987a-0.12-0.jpg), [V11 late](v11-stage1-evidence/single-sn1987a-0.83-0.jpg), [panorama primary](v11-stage1-evidence/panorama-sn1987a-0.48-1.jpg) |
| Markarian's Chain | Seven illustrative members share a world-space field. Relative gaps change as the camera glides, especially between the two foreground galaxies and the middle group. The return pass reverses the glide. Member footprints and depths are exaggerated. | [Outbound early](v11-stage1-evidence/single-markarian-0.12-0.jpg), [outbound late](v11-stage1-evidence/single-markarian-0.83-0.jpg), [return](v11-stage1-evidence/markarian-return.jpg), [panorama primary](v11-stage1-evidence/panorama-markarian-0.48-1.jpg) |
| V838 Monocerotis | A compact inner glow opens into a wider blue light front, then fades. The dust remains in place. The light-travel delay is based on excess path length through decorative dust sheets. The camera holds position while the illumination moves. The late stage is deliberately faint. | [Early](v11-stage1-evidence/single-v838-0.12-0.jpg), [midpoint](v11-stage1-evidence/single-v838-0.48-0.jpg), [late](v11-stage1-evidence/single-v838-0.83-0.jpg), [panorama primary](v11-stage1-evidence/panorama-v838-0.48-1.jpg) |

The web case measurements and screenshots were captured from the current source using a local Edge fixture. Each panorama uses a 3840 x 2160 view at 150% DPI, a 2560 x 1440 primary at 100%, and a 1920 x 1080 view at 100%. The V10 comparison shots use the accepted baseline treatment and camera checkpoint with the Stage 1 layer disabled. They are screen comparisons of the two presentations at their intended sizes.

## Developer playback

Launch Destination Jump and choose Earth as FROM to compare the numbered V10 entries and the V11 Stage 1 selections. Each developer single jump queues its return to FROM. The full short route is available on Universe's Vite development server with `?reach=1&reachPreview=v11-stage1`. [Developer launcher instructions](../DeveloperTools/README.md)

| Destination | Queue selection |
| --- | --- |
| M82 | `v11-stage1:galaxy:g20` |
| SN 1987A | `v11-stage1:l-sn1987a` |
| Markarian's Chain | `v11-stage1:l-markarian-chain` |
| V838 Monocerotis | `v11-stage1:l-v838-echo` |

## Implementation and provenance

- `ReachStage1.ts` registers the developer anchors, card text and authored camera poses. `ReachStage1View.ts` shares one seeded, position-relative point renderer and scene lifetime across all four effects. Each encounter allocates a single geometry and material with three float attributes, no new textures and at most 19,250 points per view. The largest attribute payload is 693,000 bytes per view before driver overhead. The geometry and material are disposed on withdrawal or target change.
- `ReachVoyageDirector.ts` uses the current flight, observe and departure phases with a 24-second Stage 1 hold. Its camera samples derive from normalized phase time and the voyage direction. `JourneyState.ts` recognizes the new route-scoped anchors. `ReachPanorama.ts` carries normalized progress alongside the primary pose. `main.ts` gates the effects and 30 FPS schedule on a Stage 1 route and updates the shared progress on every published frame.
- `Universe.ts` accepts the extra landmark definitions for the selected developer route. `LandmarkSprites.ts`, `landmark.vert` and `NebulaClouds.ts` hand SN 1987A from the existing photographic treatment to the effect at close range. The switch uses a threshold. `UI.ts` gives the developer encounters concise cards that label their interpretation. `ReachDestinations.ts` adds the optional developer route and encounter fields.
- Screensaver changes cover developer token validation in `Program.cs`, the Destination Jump launcher and list, and the focused jump test. The Phase 1 evidence contains captures, timing data, the reconstruction runner and isolated browser and native capture harnesses.
- Every new displayed effect uses original local geometry. No external image, survey data product, model, narration or post-MIT upstream implementation is bundled. The existing SN 1987A baseline photo retains its existing ESA/Hubble and NASA credit. The observed morphologies and approximate distances are based on independent references. [M82 wind](https://science.nasa.gov/missions/xrism/nasa-jaxas-xrism-telescope-clocks-hot-wind-of-galaxy-m82/), [SN 1987A rings](https://science.nasa.gov/missions/webb/webb-reveals-new-structures-within-iconic-supernova/), [Markarian's Chain field and distance](https://science.nasa.gov/image-article/apod-2026-may-1-markarian-s-chain/), [V838 light echo](https://science.nasa.gov/missions/hubble/light-echoes-from-v838-mon/), [MIT cutoff](REACH-UPSTREAM-MIT-CUTOFF-01.md)

## Reconstruction and build verification

- The shortened voyage completed 10 ordered legs and returned through M87* to Earth. A fixture parsed and reconstructed 56 samples covering cruise, observation and departure for all four encounters in both directions. It compared the restored and continuously running camera pose, phase progress and odometer after a further simulation step. Markarian's outbound path moved laterally more than 300 kpc at the deliberately enhanced presentation scale. Stage 1 checkpoints were rejected by production parsing. The V10 SHA-256 still matches the accepted 119-stop route. [Fixture](v11-stage1-evidence/test-cycle.mjs), [checkpoint and leg data](v11-stage1-evidence/checkpoints.json)
- Destination Jump accepted four new tokens and rejected unknown and turnaround-only tokens. All four ran at both 2-second and 8-second cruise settings and returned to the starting stop. Existing routes and direct post-V8 jumps passed. Launcher validation loaded 119 production stops and 40 developer selections. The launcher UI self-test passed.
- Universe typecheck and offline developer bundle build passed. The local native host build completed with the existing WindowsBase conflict and WinForms DPI declaration warnings, and could not reach the NuGet audit feed. The web build reported the existing bundle chunk-size advisory.

## Browser performance and residency

The fixture used the accepted 30 FPS scheduler on an RTX 4080 SUPER with ANGLE D3D11. It sampled approximately three seconds of moving observation per case and separately measured a cold late-cruise entry after releasing the encounter geometry. Render-return time measures CPU time around the render call. Cadence measures completed software render returns.

| Encounter | Single / three-view cadence | Three-view observation interval p95 range | Three-view render-return p95 range | Maximum cold interval | Scoped points per view |
| --- | --- | --- | --- | --- | ---: |
| M82 | 30.00 / 30.00 FPS | 33.4-38.9 ms | 0.4-0.6 ms | 39.0 ms | 14,820 |
| SN 1987A | 30.00 / 30.00 FPS | 33.4-33.5 ms | 0.5 ms | 39.0 ms | 9,658 |
| Markarian's Chain | 30.00 / 30.00 FPS | 33.4 ms | 0.5 ms | 39.0 ms | 19,250 |
| V838 Monocerotis | 30.00 / 30.00 FPS | 33.4 ms | 0.5 ms | 39.0 ms | 19,165 |

The V10 M82 and SN 1987A baselines each measured 0.5 ms render-return p95 in the three views on the same schedule. All four V11 effects released their point geometry by late departure, then recreated it at the expected count on cold re-entry. Per-case texture counts matched between observation and departure. The browser fixture blocked HTTPS requests and recorded no external resource loads, context losses or journey keys. The primary and followers agreed on paused checkpoint pose and effect progress. The measurements cover bounded windows of playback. GPU completion time and long-run behavior were outside the fixture. [Timing and renderer data](v11-stage1-evidence/browser-single-panorama.json)

## Native three-display playback

Each Stage 1 Destination Jump reached observation in the uninstrumented developer bundle on all three physical monitors. The three views had matching sequence numbers at each capture and empty journey storage. Across the roughly 2.5-second observation samples, panorama sequence rates ranged from 29.88 to 30.33 Hz. Sequence rates measure pose publication and consumption. They do not measure GPU completion or monitor presentation. The first trial was dismissed by mouse movement during startup. A fresh profile and retry completed it.

| Encounter | Physical primary | Display and cadence record |
| --- | --- | --- |
| M82 | [Capture](v11-stage1-evidence/native-m82-primary.jpg) | [Three views](v11-stage1-evidence/native-m82-status.json) |
| SN 1987A | [Capture](v11-stage1-evidence/native-sn1987a-primary.jpg) | [Three views](v11-stage1-evidence/native-sn1987a-status.json) |
| Markarian's Chain | [Capture](v11-stage1-evidence/native-markarian-primary.jpg) | [Three views](v11-stage1-evidence/native-markarian-status.json) |
| V838 Monocerotis | [Capture](v11-stage1-evidence/native-v838-primary.jpg) | [Three views](v11-stage1-evidence/native-v838-status.json) |

The physical primary sits below the panorama center. The native captures crop some upper filaments, the far part of SN 1987A's upper outer ring and the outer edge of the V838 echo. The core effects remain visible. Use the single-view sequences for the full outline and review the native framing before approving production integration.
