# Reach V10 integration results

November 24, 2026. V10 is installed locally following owner approval. Ordinary fullscreen playback uses the accepted 119-destination route. The local package is at [stage-final](../artifacts/v10-integration/stage-final/). See the local installation results below.

## Information panel

The native V9 baseline reproduced the owner's Lich (PSR B1257+12) report. The left-side card started 16 CSS pixels from the primary display edge. The shared Reach CSS set that position, and the card used the primary WebView's local CSS viewport. The panorama offsets affected the projected subject position and thus the selected side. They did not enter the CSS card anchor. Render resolution and DPI were separate from the CSS placement calculation.

The capture also showed that the shared grid's automatic value column let Lich's list of orbiting bodies squeeze the labels to nearly one character per line. The resulting tall card scaled from 400 to about 140 CSS pixels wide. This compounded the edge placement problem. The measured inset, wrapping and scale are reproducible in the native baseline and follow from the shared CSS and card measurement code.

ReachInfoCard.reachInfoPlacement now budgets both the 32 CSS-pixel horizontal inset and the gap to the projected subject. It caps width and height to the local viewport and preserves the existing left/right hysteresis and top/bottom fallback. UI.updateReachInfo uses the available height and measures the untransformed border box with ResizeObserver, so width changes and reflow update scaling separately from the text refresh. The Reach-only info grid caps the value column at 55% on desktop, leaving room for labels to wrap normally. Lich's corrected native card remains on the left at a 32-pixel inset and renders at its full 400-pixel width. Vela and M87* still use the right side in the sampled panorama.

- [Lich before, native primary](v10-integration-evidence/before-l-lich-native.png) and [Lich after, native primary](v10-integration-evidence/after-l-lich-native.png).
- [Lich after, single viewport](v10-integration-evidence/lich-single-after.png) and [Cosmic Horseshoe, native primary](v10-integration-evidence/after-galaxy-g57-native.png).
- [Native before geometry](v10-integration-evidence/native-before.json), [native after geometry](v10-integration-evidence/native-after.json), and [all-destination browser bounds](v10-integration-evidence/panel-bounds.json).

## Production and journey

Production retains NGC 1300, Needle Galaxy, NGC 1850, M64, Cartwheel Galaxy, Stephan's Quintet and the Cosmic Horseshoe. Removing those seven IDs yields the exact V9 order. M87* remains the turnaround. The 236 legs comprise 118 outbound and 118 inbound. The ordered-ID SHA-256 matches the accepted Stage 3 route.

The primary writes the V10 checkpoint to the existing WebView2 origin under the separate key the-reach:journey:v10. A missing V10 key starts an Earth observation with zero odometer distance and round trips. Reset Trip uses pending-journey-reset-v10.txt and clears that marker after confirming a fresh V10 Earth checkpoint. V9 remains available for rollback under its original storage key and marker. V10 rejects V9 checkpoints and uses no V9-to-V10 migration.

Destination Jump lists 119 production stops and 36 stage aliases. The original 86 numeric selections resolve to their original IDs. The launcher preserves developer preview isolation and its existing unsupported photographic FROM rule. The production build keeps the accepted encounter rendering and texture lifecycle. Asset credits, terms and derivative details are included in the bundled Markdown notices and image records.

## Validation

| Check | Result |
| --- | --- |
| Route traversal and reconstruction | 119 unique destinations and all 236 legs in exact order. 708 parsed and reconstructed phase/direction samples, completed Earth return, odometer agreement and cross-version checkpoint rejection. [Cycle result](v10-integration-evidence/cycle-result.json) |
| Information panel sweep | All 119 destinations, 236 directional samples per layout. Each layout had 194 visible cards and 42 card-free flyby samples. Single 2560 x 1440, three-view mixed-DPI emulation with a 125% primary, and 320 x 240 preview-sized viewport. Minimum displayed edge clearance was 32 CSS pixels to measurement precision. No horizontal card overflow or panels on follower views in the sampled states. |
| Native mixed-DPI smoke | Three physical displays with 3840 x 2160 at 150%, 2560 x 1440 primary at 100%, and 1920 x 1080 at 100%. Production fullscreen started at Earth in a fresh profile. Seeded playback rendered Lich, Vela, Crab Pulsar, M87* and the Cosmic Horseshoe with one primary card and synchronized follower windows. |
| V9 isolation and Reset Trip | Native display, checkpoint-validation and WebView2 Reset Trip fixtures passed. Reset confirmed and persisted a fresh V10 Earth checkpoint, with byte-identical seeded V9 history and an unchanged V9 marker. The synthetic profile also retained settings and imagery. |
| Offline assets | Native WebView2 read all five V10 image records from the production virtual host. HTTP 200, byte length and SHA-256 matched the bundled provenance. [Asset verification](v10-integration-evidence/offline-assets.json) |
| 30 FPS and texture lifecycle | In 12 bounded single-view and panorama cases, software render returns measured 29.998 to 30.001 FPS under the accepted 30 FPS schedule. Cartwheel, Quintet and Horseshoe each added one texture per view and returned to baseline after departure. Quintet and Horseshoe repeated without accumulation. [Cadence and residency](v10-integration-evidence/texture-cadence.json) |
| Destination Jump | Launcher ValidateOnly and UI self-test passed. Tests checked production IDs, all post-V8 direct arrivals, Cosmic Horseshoe as a FROM location, stage aliases, return queues and input rejection. |
| Production web and native builds | TypeScript and packaged Vite build passed. Self-contained win-x64 Release publish produced identical EXE and SCR. Build notices covered external output directory, chunk size, unavailable NuGet audit feed, WindowsBase assembly versions and WinForms DPI declaration. |
| Offline staging | Package file inventory passed and all 100 manifest-listed files matched SHA-256. Attribution and provenance files are present in the stage. |

## Source and package

- Universe runtime changes for integration are in src/reach/ReachVoyageDirector.ts, src/reach/JourneyState.ts, src/reach/ReachInfoCard.ts, src/ui/UI.ts and src/style.css. README.md and NOTICE.md describe production V10 and its imagery. Route-dependent assertions in scripts/ were updated for V10 and explicit historical V9 fixtures.
- Screensaver changes are in Application/ReachWebApplication.cs, Persistence/JourneyReset.cs, Persistence/JourneyResetSelfTest.cs, DeveloperTools/Launch-DestinationJump.ps1, DeveloperTools/list-destination-jumps.mjs and DeveloperTools/test-destination-jumps.mjs. README.md, DeveloperTools/README.md and packaging/ATTRIBUTION.md were updated. Program.cs already carried the accepted stage-token allowlist.
- Build ID reach-v10-integration-20261124. Host base 6e32e74b45f13e5158b9f2e9f2f2dc44f1d970bd and Universe base 5ed84187c16930517ea3c07261cd4c330e2b41c5, including the existing accepted stage edits and this integration. Node 24.14.0 and .NET SDK 10.0.102.
- The staged EXE and SCR SHA-256 is 929244ECD9EB701DD63B07381C6FD8159D4EEB73AB695479334983EAF6A2CDD5. The stage manifest SHA-256 is 3EDD0D438CEC35E9A118D65C01DF7D704513371EE60BD9D9F928EE1D6CC9B499.

## Review limits

The route and all-destination card checks used bounded fixtures. The cadence measurement used a 30 FPS browser scheduler on the RTX 4080 SUPER and measured software render returns. Native confirmation used the actual mixed-DPI desktop and the production web bundle with isolated checkpoints. The 320 x 240 stress fixture establishes bounds. Dense cards such as Lich require substantial downscaling at that size. The scheduled Windows idle trigger remains for owner review. No commits, pushes or publication occurred.

## Local production installation

The owner accepted the integration and authorized the local deployment on November 24, 2026. V10 is installed in the per-user Programs directory. The existing Windows selection resolves by file identity to the installed V10 SCR, so the selection path did not need rewriting.

| Check | Installed result |
| --- | --- |
| Payload | All 100 manifest entries and the manifest itself matched the approved stage by SHA-256. |
| Windows settings | Active flag 1, idle timeout 300 seconds, resume security 0. Registry value types and the existing selection backup were preserved. |
| Reach settings | settings.json, reach.ini and the legacy state.json matched their preinstall hashes after playback. |
| Fresh journey and resume | The first production checkpoint was Earth, observe, elapsed 0, distance 0 and round trips 0. The first exit saved a Hubble cruise checkpoint at 64.358 seconds. On restart it advanced to 69.885 seconds on the same leg with the same odometer. The V9 checkpoint remained byte-identical. |
| Fullscreen playback | The configured SCR was launched directly with /s twice. All three physical displays rendered at 3840 x 2160, 2560 x 1440 and 1920 x 1080. Follower sequence numbers were within one frame of the primary at startup. The first run closed on mouse movement. The owner confirmed pressing Escape on the second run. The native log recorded keyboard dismissal, closure of all three windows and delivery of the final checkpoint. |
| Normal playback flags | Used the installed dist and production panorama URL. No REACH, VITE_REACH or WEBVIEW2 overrides were present in the launch environment or persisted user and machine environments. Developer projection was inactive. |
| Destination Jump | Launcher validation and UI self-test passed for 119 production entries and 36 stage aliases. The installed native executable reached the Cosmic Horseshoe on three displays with a separate developer web bundle and isolated profile. No voyage keys were written in that profile. The launcher remains a workspace tool. |

The installed runtime requested a missing favicon. The three views rendered normally. The Windows idle trigger itself was outside the direct fullscreen check.

The deployment retained a verified V9 copy and its original installed directory, each with 98 files. Replacing the installed payload with the verified V9 copy would use its original checkpoint in the existing WebView2 profile. The rollback source is:

C:\Users\chaos\AppData\Local\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261124T160142Z-325a497cfec24f158765bd863be04520

Use packaging/windows/Complete-ReachUpgrade.ps1 -Recover -BackupPath with that path and Reach closed if rollback is authorized. [Local installation evidence](../artifacts/v10-install/).
