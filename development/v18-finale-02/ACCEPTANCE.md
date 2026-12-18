# Continuous cosmic scale journey, revision 3: owner acceptance

Date: 18 December 2026. Local checkpoint. Not pushed, installed, released or integrated into production. Technical record: [README.md](README.md).

## Accepted

**Owner visual acceptance granted** for FINALE-02 R3 as built: one continuous zoom from Earth to the particle horizon, the finite stay
there and the way back. It covers the presentation choices listed in the README. It is visual only: the certification and licensing
items below stay open.

R3 is now the accepted finale direction. It resolves the sequencing refinement deferred at
[R2's acceptance](../v18-batch11-stage04/finale/ACCEPTANCE.md). R2 stays preserved as the earlier accepted reference.

## Accepted build

| Item | Value |
|-|-|
| **Preserved host** | `artifacts/v18-integration/planner-host-cmb-r3-candidate-261218` (git-ignored, 93 files with its manifest). Do not modify or rebuild in place |
| File checksums | [accepted-host.sha256](accepted-host.sha256), one SHA-256 per file; run `sha256sum -c` on it from the preserved folder |
| `FINALE-R3-MANIFEST.json` SHA-256 | `2c9cdcc0470a7c02437d9eab35c6b900394145c745f2d77a56dbe301075c5399` |
| Build id | `reach-v18-finale-02-r3`; Universe `327cbb2` (unchanged); sources in this folder match the manifest |
| Review video SHA-256 | `a074a44dd8efafc6f3b64b3fbfc8159124fa2803d9e7782ec9e0e5a6d03dd5d2` (local only) |
| R2 reference | `artifacts/v18-integration/planner-host-cmb-r2-accepted-261218`, verified against its checksum list on this date |

The folder keeps "candidate" in its name because the launcher and the records use that path. `node build.mjs --replace` would overwrite
it: change the output folder in `build.mjs` before any later build.

## Deferred until after the public 2.0 release

By owner decision, all further artistic refinement and pacing adjustment of the finale. The 120 + 20 + 120 s timing is the accepted
review timing, not a production decision. Do not change the accepted journey without a new authorized stage.

## Native certification outstanding

1. **Fullscreen on the owner's three displays.** Not run; needs the owner's authorization for that session. Native evidence so far is one
   1280x720 window at 5x speed. Pacing, display alignment and clock results are from headless Edge.
2. **Mouse and key exit** in fullscreen, and a launch by clicking in the planner window.
3. **Native memory and endurance**, including a long stay at the horizon and at Earth after completion. Headless: 4.0-5.1 GB private on three displays.
4. **One 72 ms frame** on the two side displays in the first seconds. Cause not investigated.
5. **Production integration** is separate, unauthorized work: route position, checkpoints, preview isolation, timing and offline packaging.

Also known: R2 draws its web 1.5 times too large on a display at 150% scaling. R3 does not. R2 is left as accepted.

## Licensing outstanding, blocks any release of the finale

1. **WMAP map:** written confirmation from NASA LAMBDA, or the SMD contact, that the nine-year ILC map and maps derived from it may be
   redistributed. Details and contacts: [REPORT.md](../v18-batch11-stage04/REPORT.md).
2. Until then the `.f16` maps, the planner hosts, and all stills, sheets and video that show the map stay out of Git and out of packages.
3. A release must carry the LAMBDA acknowledgement and the Bennett et al. 2013 citation, describe the resampling, smoothing and recolouring,
   and imply no NASA endorsement.
