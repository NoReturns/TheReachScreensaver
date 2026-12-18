# CMB journey, revision 2: owner acceptance

Date: 18 December 2026. Local checkpoint. Not pushed, installed or released. Technical record: [README.md](README.md).

## Accepted

**Owner visual acceptance granted** for the revised cosmic web, the CMB, the particle horizon and the illustrative fog outside it.

For posterity: the owner clapped at his monitor.

The acceptance covers the journey as built, despite the sequencing discrepancy below. It is visual only: the technical and
licensing requirements below stay open.

## Accepted build

| Item | Value |
|-|-|
| Source | Screensaver `6ed2461`, Universe `a892e27` (unchanged) |
| **Preserved host** | `artifacts/v18-integration/planner-host-cmb-r2-accepted-261218` (git-ignored, 93 files, 372 MB). Do not modify |
| File checksums | [accepted-host.sha256](accepted-host.sha256), one SHA-256 per file |
| Working host | `artifacts/v18-integration/planner-host`, identical on 18 December 2026. The launcher uses it, and the next planner build replaces it |
| Package digest | `a00245bb888011c087b7541c15600e3152229128a00248dd96e439a7a02ce330` |
| Journey digest | `63341ae81f2a789929e91a2bf39801f54c10e69644def5be2dcf4ea65eb2012d` |
| `INTEGRATION-PLANNER-MANIFEST.json` SHA-256 | `a106ece328db8256c05b3cb7d1ba2369c5eada985fdece47cf578d28d76ca2f1` |
| Fallback | tag `v18-cmb-journey-r1-fallback` and its host, see README |

The preserved host is a deliberate second copy, kept so that a later build cannot replace the accepted one. It was copied without a
rebuild and verified on 18 December 2026: all 93 files are identical to the working host; the package and journey digests,
recomputed, match this table; the executable, survey packs and kernel match the manifest. The package digest covers the build's
inputs, not every packaged file, so use the checksum list to check the files: from the preserved folder, run `sha256sum -c` on it.

## Deferred refinement: one continuous zoom-out

**Intended finale:** one continuous zoom-out from Sol through progressively larger astronomical scales to the CMB and the
particle horizon, without a dedicated J0313-1806 observation stop.

**Current journey:** flies from Earth to J0313-1806, plays that encounter (about 49 s), then pulls back.

Deferred by the owner. Do not change the accepted journey for it without a new authorized stage. That stage should keep the
accepted web, CMB, horizon and fog, and use the application's own Solar System departure, not a separate one.

## Technical validation still required

1. **Native fullscreen run of the accepted build** on the owner's three displays. The one fullscreen run predates the fog and the
   slowdown fix. The 60 frames/s result for the accepted build is from headless Edge. Needs the owner's authorization.
2. **Memory of the accepted build.** The earlier build used 4.6-5.0 GB private on three displays, against 2.2-2.7 GB for
   revision 1. Remeasure, and decide whether it is acceptable or should be reduced. Each display holds its own web data.
3. **Exit by mouse and key** from the journey in fullscreen, and a launch by clicking in the planner window.
4. **Long sessions:** the final view has been run for only about 9 s in real time. It is meant to run until exit.
5. **Single-frame hitches** in the flight (up to 172 ms) and at the quasar (56 ms). Cause not investigated.
6. **Production integration**, if wanted, is separate work: the journey exists only as a change to the planner's build. Route
   position, checkpoints, preview isolation, timing and offline packaging would each need validation.

## Licensing required before any push of the assets, installation package or release

1. **WMAP map:** obtain written confirmation from NASA LAMBDA, or the SMD contact, that the nine-year ILC map and maps derived
   from it may be redistributed. Their pages state no licence. Details and contacts: [REPORT.md](../REPORT.md).
2. Until then `cmb-512.f16`, `cmb-coarse-96.f16`, the planner hosts, and stills and clips that show the map stay out of Git.
3. Any release must carry the LAMBDA acknowledgement and the Bennett et al. 2013 citation, say that the map was resampled,
   smoothed and recoloured, and imply no NASA endorsement. Add them to `packaging/ATTRIBUTION.md` at that time.
4. The cosmic web is original work with no third-party data. `web.bin` is left out of Git for its size, not its licence.
