# Reach V10 Stage 2 results

November 24, 2026. **CONDITIONAL for Stage 2 owner review.** NGC 1850, M64 and the Cartwheel Galaxy are available in Destination Jump and on the isolated V10 route. The route has **117 destinations and 232 round-trip legs** with M87* as the turnaround. Steady presentation held 30.0 FPS per view. The condition is the brief NGC 1850 approach hitch, which reached 100 ms on one panorama view during the repeat.

## Route and implementation

| Stop | Outbound placement | Implementation |
| --- | --- | --- |
| NGC 1850 (`l-ngc1850`) | LMC X-3 > NGC 1850 > Small Magellanic Cloud | Enabled the existing LMC cluster for Stage 2, with the sixteenth image in the 4 x 4 landmark atlas. The existing image-derived cloud uses a shallower depth for this one source. Its approach starts with an Earth-facing view. |
| Black Eye Galaxy (`galaxy:g33`) | Centaurus A* > M64 > M101 | Reused the existing M64 catalogue position and procedural approach. The observation shows the Hubble central field and dark dust band. |
| Cartwheel Galaxy (`galaxy:g55`) | Needle Galaxy > Cartwheel > Virgo A > M87* | Appended a developer-only catalogue anchor at about 150 Mpc. The encounter presents the unannotated Webb field with both companions and a short detour before the Virgo pair. [NASA distance reference](https://science.nasa.gov/asset/webb/cartwheel-galaxy-nircam-and-miri-composite-compass-image/) |

Universe `ReachVoyageDirector.ts` inserts the three stops into the Stage 1 sequence. `ReachEncounterImages.ts` defines the authored views. `ReachEncounterImageView.ts` owns one feathered, aspect-preserving world-space plane and at most one encounter texture per WebGL view. Distance and sightline determine opacity from the authoritative camera pose. A short readiness fade covers decode, and the procedural target cloud fades as the image resolves. On departure the image recedes at the same anchor. The view aborts stale loads, closes decoded bitmaps and disposes the GPU texture when the target recedes or changes. The only cloud change is the targeted opacity multiplier.

The Stage 2 preview uses the shared checkpoint format with a larger V10 coordinate bound to represent the Cartwheel distance. V9 retains its coordinate bound, route and storage key. The Stage 2 developer route and jumps keep their journey store disabled. Screensaver `Program.cs`, the destination list and queue tests register the three new tokens alongside the existing 86 indexed stops and 31 stage selections. The Stage 1 galaxy framing and assets were retained. [Developer launcher instructions](../DeveloperTools/README.md)

## Visual evidence

| Encounter | Observed |
| --- | --- |
| NGC 1850 | The compact companion remains separable from the main cluster, with blue filaments around the field. Some diffuse material is cropped on the staggered native desktop. |
| M64 | The central dust band remains visible against the bright nucleus. The edge feather blends the surrounding haze into the scene. |
| Cartwheel | Both rings, the spokes and both bright neighboring galaxies are readable. The infrared color makes this encounter distinct from M64 and the procedural galaxy stops. |

[Single-view observations](v10-stage2-evidence/single-observations.jpg) | [Approach, observation and departure](v10-stage2-evidence/photo-transitions.jpg) | [Three-view observations](v10-stage2-evidence/panorama-observations.jpg) | [Native primary observations](v10-stage2-evidence/native-observations.jpg)

M64 and Cartwheel each faded through 16-19 intermediate approach frames and 12 departure frames during the accelerated 30 FPS browser flight. The M64 handoff visibly changes from the analytic spiral to the closer central field. The feathered boundaries do not form a visible rectangle in the captured phases.

The native tests used the uninstrumented developer build with a separate WebView2 profile. They verified the same active destination across the 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. Each view fetched and verified its image through the host's local `reach.example` mapping. No journey keys were created. The browser comparison checked matching camera coordinates and orientation in all three views. The new attribution overlay was removed as requested and its absence was verified in both viewers. [NGC 1850 native status](v10-stage2-evidence/native-ngc1850-status.json) | [M64 native status](v10-stage2-evidence/native-m64-status.json) | [Cartwheel native status](v10-stage2-evidence/native-cartwheel-status.json)

## Performance and residency

RTX 4080 SUPER with Edge/ANGLE D3D11. The browser fixture scheduled one primary pose per 30 FPS slot. Followers consumed the latest published pose. The single view ran at 2560 x 1440, and panorama canvases matched the physical mixed-DPI monitor sizes. Controls were V9 encounters in the same developer build. Each steady sample ran about 3.5 seconds, with 2.3-second repeat samples. The FPS figures represent software render returns. Adapter memory is a sampled board-wide value. Primary JavaScript heap includes other scene resources and varies with collection.

| Encounter | Single / panoramic FPS | Maximum approach gap, single / panoramic (ms) | Primary heap, single / panoramic (MiB) | Board memory, single / panoramic (MiB) |
| --- | ---: | ---: | ---: | ---: |
| NGC 1850 | 30.0 / 30.0 | 72.2 / 72.3 | 176.9 / 155.6 | 2308 / 3527 |
| M64 | 30.0 / 30.0 | 33.5 / 39.0 | 187.2 / 157.2 | 2294 / 3470 |
| Cartwheel | 30.0 / 30.0 | 33.4 / 38.9 | 141.7 / 162.0 | 2314 / 3541 |
| NGC 1850 repeat | 30.0 / 30.0 | 66.6 / 100.0 | 147.8 / 171.1 | 2309 / 3601 |
| M64 repeat | 30.0 / 30.0 | 33.4 / 33.5 | 166.5 / 179.4 | 2295 / 3532 |
| Cartwheel repeat | 30.0 / 30.0 | 33.5 / 38.9 | 184.6 / 189.5 | 2304 / 3547 |
| NGC 346 (V9 control, first) | 30.0 / 30.0 | 216.6 / 133.4 | 160.6 / 181.2 | 2316 / 3495 |
| M106 (V9 control) | 30.0 / 30.0 | 38.9 / 44.5 | 160.9 / 181.6 | 2295 / 3476 |

All views held 30.0 FPS during the steady windows, with p95 frame intervals of 33.4-33.5 ms. M64 and Cartwheel stayed below 40 ms for approach and departure across the measured cases. NGC 1850 reached 100.0 ms on repeat approach and 61.1 ms on repeat departure in the three-view test. The first NGC 346 control includes cold scene initialization. The cause of the NGC 1850 stalls was not isolated.

Each scoped image raised the per-view texture count from 15 to 16 and returned it to 15 after departure, on the first and repeat visit in both layouts. The decoded bitmap was released each time. A fresh single-view session fetched each full file, while the repeat requests revalidated the local encoded cache. The NGC 1850 image loads once into the existing atlas and used 15 textures through both visits. At RGBA8 with mipmaps the upper image allocations are approximately 4.5 MiB for M64 and 4.9 MiB for Cartwheel per view. Board-memory and heap samples fluctuated across controls and repeats. The tracked texture count showed no accumulating residency over the two visits per target and layout.

[Raw cadence, memory and lifecycle measurements](v10-stage2-evidence/browser-measurements-all.json) and [review fixture](v10-stage2-evidence/review-fixture.txt).

## Asset provenance and offline loading

All three archive images are distributed under CC BY 4.0. The developer bundle contains local copies and the exact archive links, publisher terms, unaltered credits, transformation descriptions, original and derivative sizes, and SHA-256 records in `reach-encounters/provenance.json`. The built image hashes matched the inventory. Runtime texture fetches use the bundle-relative paths. [ESA/Hubble terms](https://esahubble.org/copyright/) | [ESA/Webb terms](https://esawebb.org/copyright/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Offline provenance](../../Universe/public/reach-encounters/provenance.json)

| Asset | Source and exact credit | Shipped derivative |
| --- | --- | --- |
| NGC 1850 | ESA, NASA and Martino Romaniello (European Southern Observatory, Germany). [heic0108a](https://esahubble.org/images/heic0108a/) | 2210 x 1546 to a 512 x 512 padded JPEG. Aspect-preserving resize, black padding and JPEG encoding. The renderer uses a shallow image-derived cloud. |
| M64 | NASA/ESA and The Hubble Heritage Team (AURA/STScI). [opo0404a](https://esahubble.org/images/opo0404a/) | 897 x 1065 to 862 x 1024 PNG. Aspect-preserving resize and 16% transparent perimeter feather. |
| Cartwheel | NASA, ESA, CSA, STScI. [weic2211a](https://esawebb.org/images/weic2211a/) | 4685 x 4312 to 1024 x 942 PNG. Embedded color profile converted to sRGB, aspect-preserving resize and 15% transparent perimeter feather. Original Webb infrared mapping retained. |

## Validation and remaining limits

- Stage 2 cycle passed 117 unique destinations and 232 ordered outbound and inbound legs, one Earth return, the geometric odometer, and 189 reconstructions. Each new stop passed cruise, observation and departure restoration in both directions. The Stage 2 ordered-ID checksum is `c6d6ade70b630ba78425a5eea517077211765d9708568a34e47654eb6c702e24`. [Cycle test](v10-stage2-evidence/test-cycle.mjs)
- Stage 1 passed 114 destinations, 226 legs and 171 reconstructions. V9 passed 112 destinations, 222 legs and 159 reconstructions with its original route checksum. The V9 Stage 1-4 suites passed. Developer jump tests passed all 34 selections at 2- and 8-second cruise settings. Launcher ValidateOnly and UiSelfTest passed.
- TypeScript and the developer web and native Debug builds passed. Existing warnings covered large web chunks, the external output directory, package vulnerability metadata availability, WindowsBase and DPI manifest configuration.
- The two galaxy portraits are fixed observational fields in world space. The staged flight and fading provide depth cues, while the uploaded images retain their observational projection. NGC 1850 remains a sampled landmark cloud. The tests cover bounded runs on one GPU, with limited evidence for long-session memory or physical display scanout. Some brighter foreground stars sit in front of the authored fields. The native check verifies presentation and local asset loading. Cadence was measured with the 30 FPS browser fixture.
- Installed V9, Windows selection and owner journey progress were untouched. No deployment, installer publication, commit or push occurred. Stage 3 awaits owner review.
