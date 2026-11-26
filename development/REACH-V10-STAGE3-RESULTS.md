# Reach V10 Stage 3 results

November 24, 2026. **GO for Stage 3 owner review.** The isolated V10 route passes with **119 destinations, 236 round-trip legs and 201 checkpoint reconstructions**. Stephan's Quintet and the Cosmic Horseshoe are available through Destination Jump. Production integration remains pending owner review.

## Route and presentation

The outbound detour runs from the Needle Galaxy through Stephan's Quintet, Cartwheel and the Cosmic Horseshoe to Virgo A. M87* remains the turnaround. Removing the two new stops reproduces the exact Stage 2 route. The developer preview is `?reach=1&reachPreview=v10-stage3-route`. Destination Jump uses `v10-stage3:galaxy:g56` and `v10-stage3:galaxy:g57`. [Developer launcher instructions](../DeveloperTools/README.md)

| Destination | Presentation and route anchor |
| --- | --- |
| Stephan's Quintet (HCG 92, `galaxy:g56`) | The Webb composite shows all five visible galaxies, including the two overlapping central galaxies. The card identifies NGC 7320 as the foreground galaxy. The route anchor represents the four interacting galaxies at approximately 90 Mpc. [NASA distance and group reference](https://science.nasa.gov/asset/webb/stephans-quintet-nircam-and-miri-composite-image/) |
| Cosmic Horseshoe (LRG 3-757, `galaxy:g57`) | The Hubble field preserves the full observed blue arc and its natural gap. The card separates the golden foreground lens at redshift 0.444 from the background source at 2.379. The odometer uses the foreground lens light-travel distance, approximately 1,419 Mpc or 4.63 billion light-years at H0 = 70 km/s/Mpc in a flat 0.3/0.7 cosmology. The route connects these anchors with geometric legs. [Discovery paper](https://arxiv.org/abs/0706.2326) |

Universe changes are in `src/galaxy/galaxies.ts`, `src/core/Universe.ts`, `src/main.ts`, `src/reach/ReachVoyageDirector.ts`, `src/reach/ReachEncounterImages.ts` and `src/ui/UI.ts`. The two anchors activate only on routes that use Stage 3. The end-to-end phase, storage and world-space image contracts reuse Stage 2. Each context projects the same world-space image anchor with the shared camera pose. Distance and viewing angle control the procedural-to-photo handoff and departure. The same bitmap cancellation, release and texture disposal apply. The info cards describe observational fields. The Horseshoe uses the observed image.

Screensaver changes are in `Program.cs`, `DeveloperTools/list-destination-jumps.mjs`, `DeveloperTools/test-destination-jumps.mjs` and the launcher instructions. Earlier selections remain available.

## Visual and offline checks

All five Quintet cores and the complete visible Horseshoe arc fit on the primary in the single and native three-monitor observations. The redshift rows and short distance row read clearly after the final card adjustment. In the approach and departure stills the image fades into surrounding space. The outgoing photo is released before an adjacent photo preloads.

[Single-view observations](v10-stage3-evidence/single-observations.jpg) | [Approach, observation and departure](v10-stage3-evidence/photo-transitions.jpg) | [Three-view observations](v10-stage3-evidence/panorama-observations.jpg) | [Native primary observations](v10-stage3-evidence/native-observations.jpg)

The uninstrumented native developer build used two fresh WebView2 profiles with no journey keys. Both three-monitor captures used one primary and two follower views, with the recorded sequences within one frame. Each native view retrieved the expected bytes and SHA-256 from its local `reach.example` asset. The capture checks confirmed the two distinct Horseshoe redshifts on the primary and verified playback without added attribution text. All five staged images also matched their hashes in the developer bundle. [Quintet native capture status](v10-stage3-evidence/native-quintet-status.json) | [Horseshoe native capture status](v10-stage3-evidence/native-horseshoe-status.json)

## Frame timing and texture residency

RTX 4080 SUPER, Edge/ANGLE D3D11. The isolated browser fixture scheduled 30 FPS using one primary pose and followers on the mixed-DPI three-view layout. Single view was 2560 x 1440. The panorama used 3840 x 2160, 2560 x 1440 and 1920 x 1080 canvases. Steady samples were about 3.5 seconds for first entry and 2.3 seconds for repeats. FPS measures software render returns. Approach and departure gaps include scheduled waits. Adapter memory is sampled board-wide, and JavaScript heap varies with garbage collection.

| Encounter | Steady FPS, single / panorama | Maximum approach gap, single / panorama (ms) | Maximum departure gap, single / panorama (ms) | Primary heap, single / panorama (MiB) | Adapter memory, single / panorama (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stephan's Quintet | 30.00 / 30.00 | 33.5 / 33.6 | 33.5 / 39.0 | 129.6 / 126.0 | 2423 / 3690 |
| Cosmic Horseshoe | 30.05 / 30.00 | 38.9 / 33.6 | 33.4 / 38.8 | 133.3 / 134.3 | 2411 / 3656 |
| Quintet repeat | 30.00 / 30.00 | 33.5 / 33.5 | 33.4 / 33.5 | 139.1 / 131.5 | 2390 / 3570 |
| Horseshoe repeat | 30.00 / 30.00 | 33.5 / 33.5 | 33.5 / 33.5 | 131.5 / 132.6 | 2387 / 3558 |
| Cartwheel (Stage 2 control) | 30.00 / 30.00 | 33.5 / 33.5 | 33.4 / 33.5 | 176.9 / 176.7 | 2424 / 3643 |
| M106 (V9 control, first) | 30.00 / 30.00 | 238.9 / 138.9 | -- / -- | 169.7 / 169.1 | 2400 / 3567 |

Both new scenes held about 30 FPS in every steady sample, with p95 intervals of 33.4-38.9 ms. The largest Stage 3 approach or departure interval was 39.0 ms. The first M106 control includes cold scene initialization.

Both new images added one texture per view, taking the count from 15 to 16. The count and bitmap residency returned to baseline during departure on both visits in both layouts. The browser harness samples release before starting the next target, so the first visit tests a cold image request and the repeats use the encoded cache. The two observed fades used 17 and 13 intermediate approach frames for the Quintet and Horseshoe respectively, and 12 departure frames each, in the accelerated fixture. The image allocations are approximately 4.5 and 2.1 MiB per view at RGBA8 with mipmaps, before driver overhead. Board and heap samples varied across visits. The renderer's tracked texture count showed no accumulation over the bounded repeats.

[Raw cadence, memory and lifecycle samples](v10-stage3-evidence/browser-measurements-all.json) | [Browser capture runner](v10-stage3-evidence/capture-review.mjs)

## Asset records

| Destination | Official source and complete credit | Local derivative |
| --- | --- | --- |
| Stephan's Quintet | NASA, ESA, CSA, and STScI. [ESA/Webb weic2208a](https://esawebb.org/images/weic2208a/) | 864 x 1024 PNG. Crop of the 12654 x 12132 mosaic, profile conversion to sRGB, aspect-preserving downscale and 12% transparent perimeter feather. |
| Cosmic Horseshoe | ESA/Hubble & NASA. [ESA/Hubble potw1151a](https://esahubble.org/images/potw1151a/) | 640 x 640 PNG. Square crop of the 3235 x 2572 field, profile conversion to sRGB and 16% transparent perimeter feather. |

The bundled inventory records the exact source and download URLs, publisher terms, pixel crop bounds, changes, complete credits, dimensions and SHA-256 hashes. Both assets are CC BY 4.0. Neither asset page specifies an additional playback credit or watermark requirement. Public-release attribution accessibility remains deferred to packaging. Stage 3 playback adds no attribution or licensing text. [Bundled inventory](../../Universe/public/reach-encounters/provenance.json) | [ESA/Webb terms](https://esawebb.org/copyright/) | [ESA/Hubble terms](https://esahubble.org/copyright/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Regression and remaining limits

- Stage 3 full cycle passed all 119 unique stops and 236 ordered legs, exactly one Earth return, the odometer and 201 checkpoint reconstructions. Both new stops restored cruise, observation and departure outbound and inbound. The ordered-ID SHA-256 is `6f1bbb345b7c7659792e78e41b1b225edad1239f799fd49ba7a38e683a8b334b`. [Full route fixture](v10-stage3-evidence/test-cycle.mjs)
- Stage 2, Stage 1 and V9 retained their ordered-ID checksums and passed their full cycles at 117/232, 114/226 and 112/222. The V9 stage suites passed.
- The native launcher checks passed with 86 indexed V8 stops and 36 development selections. The jump suite exercised both new targets at 2- and 8-second cruise lengths and verified return and invalid-token handling. Universe TypeScript and developer bundle builds and the Screensaver Debug build passed. Existing warnings were external output directory and web chunk size, NuGet vulnerability metadata, WindowsBase and DPI configuration.
- The Quintet still shows a brief bright procedural core at the handoff, and the Horseshoe shows a faint procedural halo while the observation resolves. The observations frame both targets on the primary, so the captures provide limited evidence for bright features crossing a monitor join. The native check establishes visual presentation and local asset loading. The measured cadence and residency come from brief browser runs on one GPU.
- The installed V9 bundle, Windows selection and owner journey were untouched. No deployment, installer publication, commits or pushes occurred.
