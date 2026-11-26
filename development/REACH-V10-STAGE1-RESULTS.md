# Reach V10 Stage 1 results

November 24, 2026. **GO for Stage 1 owner review.** The isolated V10 route contains 114 destinations and 226 round-trip legs. The developer launcher can visit both new galaxies individually or in a queue. Ordinary playback still selects the 112-stop V9 route.

## Implementation

- Universe `src/reach/ReachVoyageDirector.ts` adds the two catalogue-backed stops and the isolated full route. The outbound sequence runs from Sombrero through NGC 1300, the Needle Galaxy and Virgo A to the M87* turnaround. Existing V9 objects retain their IDs and relative order. The preview uses itinerary version 10 with the existing full-voyage rules. Preview entry points disable the journey store.
- Universe `src/reach/ReachDestinations.ts` and `src/reach/ReachGalaxyEncounter.ts` add authored face-on and edge-on observation poses. The Needle looks along the disc at about 2 degrees above its plane. NGC 1300 looks along its pole with the bar horizontal. Their target-specific standoffs leave room for the disc tips, arms and information card. The normal flight preserves the authored up vector through checkpoint restore and holds the pose during observation. The existing galaxy catalogue, procedural clouds, shaders and panorama implementation supply the visuals.
- Screensaver `Program.cs`, `DeveloperTools/list-destination-jumps.mjs` and `Launch-DestinationJump.ps1` accept `v10-stage1:galaxy:g48` and `v10-stage1:galaxy:g49`. The launcher uses the existing test queue and supports departure from the selected target. The retained 86 indexed V8 entries and 29 V9 stage selections remain available. [Developer launcher instructions](../DeveloperTools/README.md)
- The development-only change retains the local MIT baseline and uses existing assets and notices. The installed V9 bundle, Windows selection, and owner journey were untouched. No deployment, installer publication, Git commit or push was performed.

## Visual review

| Encounter | Compared with | Observed |
| --- | --- | --- |
| Needle Galaxy / NGC 4565 | V9 Sombrero / M104 | The thin horizontal disc and compact core are readily distinguishable from Sombrero's dominant round bulge. Both tips clear the information card in the captured views. The procedural bulge boundary and blunt tips are visible. |
| NGC 1300 | V9 M106 and NGC 253 | The face-on view shows a horizontal bar with both arms winding around it. The two controls have a more open, oblique outline. After widening the standoff, the bright arms fit within the primary on the staggered native setup, with a small part of the faint outer halo still beyond the top edge. |

The single-view and mixed-DPI panorama comparisons used the same GPU, the same review build and the same 30 FPS schedule for the new targets and V9 controls. V9 controls used their existing encounter poses. The fixture played a short approach using the primary display's field of view, then held the normal arrival pose to take measurements and capture frames. The three panorama contexts received the same camera pose from the primary. The native check exercised the uninstrumented developer bundle on the connected 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays, with a separate WebView2 profile. Both destination cards were present in observation and no journey keys were created in those views.

[Single-view comparisons](v10-stage1-evidence/single-monitor-comparison.jpg) | [Native primary observations](v10-stage1-evidence/native-primary-comparison.jpg) | [Three-view panorama](v10-stage1-evidence/panorama-comparison.jpg) | [Native panorama status](v10-stage1-evidence/native-panorama-status.json)

## Performance and memory

RTX 4080 SUPER, Chromium/ANGLE D3D11. The single view was 2560 x 1440. The panorama used three contexts with the same canvas dimensions and offsets as the native host. Each steady sample lasted about 3.5 seconds after the scene settled. FPS is software render returns per second. The transition column shows the largest interval between render callbacks during the approach, across that layout's views. Adapter memory is a single board-wide sample including other desktop processes. JavaScript heap is browser-reported primary heap, subject to garbage collection.

| Target | Single FPS | Panorama FPS across views | Single / panorama max approach gap (ms) | Single / panorama primary JS heap (MiB) | Single / panorama adapter memory (MiB) | Near-cloud points per view |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Needle Galaxy | 30.0 | 30.0 | 33.4 / 38.9 | 170.7 / 172.7 | 2152 / 3326 | 160,000 |
| Sombrero (V9) | 30.0 | 30.0 | 233.3 / 122.2 | 165.0 / 166.8 | 2151 / 3289 | 127,000 |
| NGC 1300 | 30.0 | 30.0 | 33.7 / 38.9 | 140.1 / 127.9 | 2132 / 3315 | 139,000 |
| M106 (V9) | 30.0 | 30.0 | 33.5 / 38.9 | 170.7 / 180.7 | 2141 / 3325 | 160,000 |
| NGC 253 (V9) | 30.0 | 30.0 | 33.5 / 33.5 | 135.5 / 126.3 | 2142 / 3316 | 121,000 |

Each view averaged 30.0 FPS with a p95 steady frame interval of 33.4 ms. The new approaches peaked at 38.9 ms across the panorama views. Sombrero ran first and its longer intervals include cold initialization. The Needle allocates 33,000 more near-cloud points per view than Sombrero and uses the same allocation as M106. Its panorama board-memory sample was 37 MiB above Sombrero and 1 MiB above M106. NGC 1300's point allocation and sampled heap were within the range of the two barred controls. There were no WebGL context losses or uncaught browser exceptions. [Raw single-view and panorama samples](v10-stage1-evidence/browser-measurements-all.json) | [Capture runner](v10-stage1-evidence/capture-review.mjs)

## Regression results

- V10 full cycle passed. All 114 IDs were unique, all 226 legs matched the expected out-and-back order, the odometer accumulated those legs once, and Earth completed one round trip. The fixture reconstructed 171 phase/direction checkpoints and compared the next simulation step. Both new stops passed cruise, observation and departure reconstruction outbound and inbound. V9 and V10 rejected each other's checkpoints. Ordered V10 IDs SHA-256 `4e6fac9e7e906869c5c1de7d45942d38ebf2b6a5fc8d0b7d7fdbd973f60277c3`. [Cycle test](v10-stage1-evidence/test-cycle.mjs)
- V9 full cycle passed 112 stops, 222 legs and 159 reconstructions, with the original ordered ID checksum `8f7e34c137bd6d935894087b603b2a6d4d9a19f4ae0219e48941f20bb46238e0`. V9 Stage 1-4 and the existing V4, journey, interstellar, landmark, Sagittarius A* and developer-path checks passed.
- Destination Jump tests passed at 8-second and 2-second cruise settings, including both V10 destinations, existing V9 targets, phase flow, return and invalid tokens. Launcher ValidateOnly reported 86 indexed stops and 31 development selections. UiSelfTest passed selection identity and queue controls. The native display self-test exited 0.
- Universe TypeScript checks and the developer web build passed. The local native Debug build passed. The web build reported its existing large-chunk and external-output warnings. The native build reported package audit availability, WindowsBase and DPI manifest warnings. Both working-tree diffs passed `git diff --check`.

## Outstanding limitations

- The renderer gives a procedural depiction of both objects. The Needle's dark dust lane and more gradual halo are outside Stage 1. The arm shapes and filament details of NGC 1300 remain procedural. The fixed observation views keep the main features on the primary. The side views mostly show surrounding space in the native captures, which provide limited evidence about bright features crossing a monitor join.
- Performance sampling was short and paused at observation. It does not establish long-session memory behavior, display scanout timing or thresholds on other GPUs. The native observation check confirmed synchronized views and the correct content. The 30 FPS comparison was measured in the isolated Edge fixture. No B1 diagnostics were run.
- Owner visual acceptance is pending. Stage 2 is outside this implementation. The agreed 119-destination target remains subject to acceptance of each later batch.
