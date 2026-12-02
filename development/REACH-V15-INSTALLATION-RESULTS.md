# Reach V15 installation results

December 2, 2026. The owner and Aster authorized the V14-to-V15 upgrade
and a fresh V15 voyage. Windows now selects the verified V15 screensaver.
The owner and Aster accepted the installation on December 2, 2026.

## Canonical source synchronization

The V14 baselines were Screensaver
`1bbf406e5aa179b9d3482df4a9394aeca70f494a` and Universe
`91c5d372ff7cc8b1cc002eec8719535f5613d3d1`.
The reviewed 17-path patch overlapped the existing V15 integration in
`src/main.ts` and five untracked V15 encounter files. Every hunk applied
at its exact recorded context. The applicability check compared the
proposed contents to the accepted integration source and verified the
preimage hashes again before writing. Existing work outside the patch
was preserved. The canonical build reproduced all 68 staged web files
byte-for-byte. TypeScript and the 207-destination card validation passed.
[Source applicability receipt](../artifacts/v15-install/evidence/source-patch-check.json).
[Canonical bundle hashes](../artifacts/v15-install/evidence/canonical-bundle-parity.json).

## Installation and rollback

The V14 checkpoint at sequence 33380 was copied from a verified read-only
LevelDB snapshot. The exact browser value and its UTF-8 JSON equivalent
passed readback. The V15 slot was empty before installation. The installed
V15 manifest SHA-256 is
`6007DFEE321F88DFDBB64BD07EEBD5EA01C687C34B78C978BFD936454C382810`.
All 101 payload entries verified. The selected Windows path resolves to
the installed V15 SCR. Windows remained enabled with a 300-second timeout
and the existing resume-security setting of 0. The Reach settings,
previous-selection receipt and older journey keys were preserved.

The two V14 deployment copies and the separate integration-time V14
payload were verified. The copy and moved original share the rollback
manifest recorded in the installation receipt. The pending upgrade
record cleared. To recover V14, use the documented
`Complete-ReachUpgrade.ps1 -Recover -BackupPath` procedure with a verified
V14 copy from the receipt, after closing Reach. V14 can resume its retained
checkpoint. No live rollback was needed during this installation.
[Installation and rollback receipt](../artifacts/v15-install/evidence/install.json).
[Checkpoint archive verification](../artifacts/v15-install/evidence/archive.jsonl).
[Post-playback integrity](../artifacts/v15-install/evidence/final-integrity.json).
[Rollback procedure](../artifacts/v15-integration/INSTALLATION-REVIEW.md#rollback).

Closeout reverified all 101 installed V15 payload hashes, the selected SCR,
both V14 rollback copies and the integration-time V14 snapshot. The archived
V14 checkpoint still matches the live V14 record at sequence 33380.

## Installed production validation

The earliest V15 production checkpoint was sequence 33382, Earth
observation at 0 seconds, with 0 km and 0 completed round trips.
The installed SCR ran through its ordinary `/s` entry point and used the
production WebView2 profile. It rendered the Earth card with
`Distance from Earth` of `0 km`. Playback on the 3840x2160, 2560x1440 and
1920x1080 displays measured 29.93-30.14 rendered FPS in two short Earth
observation samples. All three views shared one panorama session per
launch and matched at the sampled sequence boundaries.

Native mouse click and Escape each dismissed the SCR cleanly. Both runs
delivered pagehide, saved the checkpoint, closed all three windows and
exited with code 0. The corresponding WebView2 processes exited.
The next launch read the exact checkpoint saved by the preceding
dismissal. The final saved Earth observation advanced to 32.02 seconds
and still showed zero distance and zero round trips. An earlier synthetic
cursor reposition did not dismiss the first run. Escape closed that run,
and the separate native click test established mouse dismissal.
[First checkpoint](../artifacts/v15-install/evidence/first-checkpoint.json).
[Mouse and resume](../artifacts/v15-install/evidence/mouse-resume.json).
[Keyboard and resume](../artifacts/v15-install/evidence/keyboard-resume.json).

The installed native jump path rendered token 204, N6946-BH1, with about
25 million light-years, and token 196, AT2022cmc, with about 8.7 billion
light-years of light travel. Neither installed jump wrote a journey key.
All 207 numeric tokens resolved through the canonical production registry
and passed the route-level jump validation, including the preserved
0-184 identities and the additions at 185-206. The launcher retained
all 22 isolated preview choices. A separate native run reached NGC 1569
and wrote only the existing preview checkpoint in its isolated profile.
[Installed jump 204](../artifacts/v15-install/evidence/installed-jump-204.json).
[Installed jump 196](../artifacts/v15-install/evidence/installed-jump-196.json).
[All numeric jumps and earlier queues](../artifacts/v15-install/evidence/destination-jumps.log).
[Isolated developer preview](../artifacts/v15-install/evidence/isolated-preview.json).

## Production contract and performance

The production itinerary has 207 unique destinations and 412 directed
legs. Hercules A remains the permanent turnaround at token 176. The
modeled midpoint is 236,204 seconds, or 65 h 36 min 44 s. The canonical
replay completed the full round trip and reconstructed 2,031 checkpoints.
Its outbound order hash and timing totals matched the accepted integration
replay. [Canonical route replay](../artifacts/v15-install/evidence/cycle-result.json).
[Route and integration evidence](REACH-V15-INTEGRATION-RESULTS.md).

The accepted point preparation improvement concerns cold activation with
enough approach time. The full-approach integration p95 was 38.7 ms, and
the ordinary-duration desktop activation gap was 39.1 ms. The owner
accepted the isolated 56.1 ms desktop preparation gap and the 189 ms
near-entry checkpoint p95 when the preparation window was insufficient.
The installation cadence sample covered Earth, while the deep approach
numbers come from the accepted integration runs. Automatic activation
after five minutes of idle and dismissal by physical mouse movement
remain pending owner checks.
