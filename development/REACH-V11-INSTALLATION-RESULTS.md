# Reach V11 local installation

November 26, 2026. The Aster-accepted `stage-final-v2` offline bundle was installed in the per-user Programs directory. The existing Windows selection resolves to the installed V11 SCR by file identity. The selected path and its registry type stayed the same. [Installation receipt](v11-install-evidence/install.json)

## Installed payload and rollback

- The staged, pending and installed trees matched all 100 manifest entries. The manifest also matched its approved SHA-256. The installed EXE and SCR matched each other and the approved binary hash.
- The upgrade retained the verified V10 copy and the original V10 directory. Both match the recovery manifest for all 101 files, including the V10 payload manifest. The recovery paths and manifest are recorded in the installation receipt. Use the recorded backup path with the established `Complete-ReachUpgrade.ps1 -Recover -BackupPath` procedure if rollback is authorized. [Rollback procedure](../packaging/INSTALL.md), [Installation receipt](v11-install-evidence/install.json)
- The installed EXE and SCR SHA-256 is `D0FDF8CCBB967FE6149FDAF27C73F36AAF3E555286763B429CDDFEE15A7AFA91`. The installed manifest SHA-256 is `A03927EBB502CCAE82DDB0842CCB2F395D99A2688D7B509FEEA1F1A33E3EED4B`.
- The V10 checkpoint stayed byte-identical in the live WebView2 profile, with a separate private copy in the workspace. Reach settings, the selection backup and reset markers matched their pre-install state. Windows retained its active flag, five-minute idle timeout and resume-security value of 0.

## Production route and startup

The installed bundle matches the accelerated production candidate. The launcher and accepted traversal evidence agree on 129 unique destinations, 256 round-trip legs, Earth as origin and M87* as turnaround. The ordered-ID SHA-256 is `362f37531b721c488ef4a044036ac7dec37c9d2e3e1200ad9b90a0e6e21883ca`. [Route verification](v11-install-evidence/route.json), [Accelerated production traversal](v11-integration-evidence/cycle-result.json)

The first installed V11 checkpoint was Earth observation at 0 seconds, zero distance and zero completed trips. It was initialized under `the-reach:journey:v11` in the normal production profile. Production was launched from the Windows-selected SCR with `/s`, using the installed local bundle and ordinary panorama URLs.

## Installed playback and resume

| Check | Result |
| --- | --- |
| Ordinary fullscreen playback | Both launches used the installed bundle, with no developer, Reach or WebView2 environment overrides. All three native canvases rendered at 3840 x 2160, 2560 x 1440 and 1920 x 1080. The first startup samples matched at sequence 107. Restart samples taken at different times agreed within one frame after timestamp alignment. |
| Escape and resume | A Windows Escape key event closed all three native windows and flushed the ISS cruise checkpoint at 34.635 seconds. The next launch resumed that saved leg. A second Escape closed all three windows and persisted the same cruise at 88.230 seconds with the same odometer. |
| Destination Jump | The launcher inventory and queue UI passed. The installed EXE reached Hoag's Object from Earth using production token 127 in a separate developer bundle and WebView2 profile. All three views reported empty journey storage. The production checkpoint was byte-identical before and after the isolated jump. |
| Final integrity | All installed hashes and both V10 rollback copies verified again. The live V10 and V9 checkpoints, Reach settings and Windows values still matched their pre-install fingerprints. |

[First playback](v11-install-evidence/First-playback.json), [restart](v11-install-evidence/Restart-playback.json), [isolated Destination Jump](v11-install-evidence/installed-jump-smoke.json), [final verification](v11-install-evidence/final-verification.json)

WebView2 logged the same missing local favicon seen in V10. All displays continued to render. Automatic Windows idle activation is pending owner testing. V11 remains at the checkpoint saved by the restart smoke. The installation is ready for owner acceptance. No public installer was built, and no commit or push took place.
