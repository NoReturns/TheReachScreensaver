# REACH-SOAK-03A | Graphics lifetime findings

**Accepted and closed by the owner on 2026-12-20. No optimization required.**

The bounded tests support first-use caching and reversible encounter allocations. They found no confirmed unbounded graphics allocation. Full-route endurance and exact driver retention remain unverified. No changes to visual fidelity, resource lifetime or the installed screensaver were needed.

See the [overnight audit](REACH-SOAK-03.md), [ownership inventory and measurement method](soak-audits/ownership.md), [leader control](soak-audits/leader.csv), [panorama](soak-audits/panorama.csv) and [shader control](soak-audits/shader-control.csv). Run IDs below refer to local directories under artifacts/reach-soak-03a/. Raw telemetry, diagnostic tools, browser profiles and build products stay outside Git.

## Single-view control

WebView2 159.0.4402.72. run-2f970545d9824693897e9da6fe672ca9, 45 five-sample windows, 6817 frames, 258 OS samples. Stages 1-24 repeated ISS, Hubble, JWST, Parker, Mars, Jupiter, Juno, Saturn three times without a system reload. Stages 25-44 made five exits to star:c64548 with different amounts of Solar System rewarming. Each selected stop reached dwell. All figures MiB, rounded. G and R are GPU process and renderer. These are separate counters.

|Stage|Dedicated|Shared|G commit|G private WS|R commit|R private WS|Geometries|Textures|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|1 ISS|607|103|796|181|593|506|75|35|
|8 Saturn|884|291|1418|541|602|468|1785|60|
|16 Saturn|886|291|1329|450|626|492|1785|60|
|24 Saturn|886|291|1329|437|628|495|1785|60|
|25 outside|627|113|889|256|640|507|1734|48|
|31 Saturn after partial return|878|295|1519|529|675|541|1784|59|
|38 same return|879|296|1410|512|696|563|1784|59|
|44 outside after hold|627|114|886|240|673|540|1734|48|

First visits increased the GPU working set. At JWST alone the scene gained 1657 geometries, matching its packaged primitive count. Each of the five spacecraft GLBs produced one resource timing entry. At all three first-loop endpoints 6949 buffers, 1798 VAOs, 40 programs and 16 framebuffers remained after explicit deletes. The five outside endpoints all had 6830 buffers, 1742 VAOs, 28 programs and 16 framebuffers. Only 45 geometries were in the main scene outside versus 1811 at stage 24, while renderer accounting retained 1734. This is consistent with detached, cache-owned resources. A geometry count does not give its byte cost.

Dedicated usage outside ranged 626.4-626.9. Re-entering ISS after each exit returned to 706.0-706.1. The last outside hold reduced GPU commit from 946 to 886 while dedicated stayed at 627. Renderer commit rose across some returns and fell from 695 to 673 in the last hold. There is no demonstrated permanent renderer plateau. No process-level allocation stacks identify the residual. A second GPU-labelled PID appeared for one sample at stage 22 with zero GPU bytes. PID 23440 remained active throughout and accounted for all GPU usage. Summary G private columns include all GPU-labelled processes.

Normal controller close left only the sampler by the next OS sample. System dedicated was 1820 before and 1892 after. The ordinary desktop was changing throughout. The residual cannot be assigned to the driver or the saver.
## Three-view panorama

run-dbe645f66ab342b49f56900badfd2c5a. 33 windows, 199 OS and 507 browser snapshots. GPU process 25580. Renderer PIDs 23264 centre 2560x1440, 21712 left 3840x2160 at 1.5 DPR, 20764 right 1920x1080. Final frame counts 5010, 4996 and 4994. Each obtained its own 85,339,512-byte positions.bin ArrayBuffer. Each recorded one fetch per spacecraft URL. Centre and left fetched 4K Mars, right 2K. The follower snapshot labels the camera target (Saturn for Rings), the leader supplies the visit ID.

|Stage|Dedicated|Shared|G commit|G private WS|R commit|R private WS|
|---|---:|---:|---:|---:|---:|---:|
|1 ISS|2084|303|2478|470|1507|1260|
|11 Rings|2725.5|725|3808|1179|1955|1558|
|12 ISS|2726|725|3761|1132|1902|1504|
|22 Rings|2726.5|725|3769|1141|1959|1565|
|23 ISS|2727|725|3761|1132|1948|1555|
|24 outside|2121|323|2723|700|1984|1587|
|25 ISS|2363|498|3280|1015|1998|1594|
|29 outside|2121|322|2737|665|1855|1463|
|30 ISS|2363|302|3381|982|2012|1611|
|32 outside hold|2122|127|2722|668|1916|1524|

The second traversal reproduced each view's Rings and subsequent ISS geometry, texture, program, buffer, VAO and framebuffer counts exactly. The same six counts matched per view at all three outside endpoints. The leader's scene geometry/material seen-minus-disposed counters were 1810/244 at both warm ISS endpoints. Didymos went from 16 to 19 framebuffers per view and comet 67P to 17. All returned to 16. On pass two Didymos reached 3182.4 dedicated, dropping to 2725 at Jupiter. Peak demand is a different capacity question from retained growth.

Available RAM stayed above 38,964 MiB. Peak system commit 30,957 of 72,069 MiB, page output zero, device-wide use peaked at 5433 MiB. All WebView2 children gone within 1.89 s of last active sample. System dedicated 1893 before and 1834 after, system commit 24,017 before and 23,777 after. This supports normal process release. It does not establish perfect byte-for-byte reclamation on a changing desktop.

## Control for retained assets and shader collection

run-abf3f148d62c4f96b7a49bd4dd9760a6 repeated six exits from ISS to the identical star without visiting any other spacecraft. All six outside endpoints returned to 47 geometries, 34 textures, 23 programs, 141 buffers and 16 framebuffers. Dedicated usage fell from 530.1 to 520.8 MiB. The broader single-view workload retained 1734 geometries at that star. The difference of 1687 exactly matches 5 + 1657 + 15 + 10 primitives for Hubble, JWST, Parker and Juno. The 14 additional textures are consistent with model reuse. The roughly 97-106 MiB dedicated difference includes other workload and allocator differences. It is not an exact model byte measurement.

The abbreviated return path increased creates minus explicit deletes for shaders. Three.js WebGLProgram.js onFirstUse:950 deletes shaders, whereas destroy:1011 deletes the program directly. A prepared program may never draw. The follow-up tracked shader wrappers with weak references without collecting by force. Of 44 shader wrappers pending explicit deletion when programs were deleted, six still resolved at the last snapshot. The raw shader balance of 48 overstated the ten surviving tracked wrappers. Wrapper collection does not prove the driver's release timestamp. GPU commit fell from 782 to 642 during the last outside hold while dedicated stayed level.

## Disposition

The strongest evidence favors first-use caching plus reversible system and encounter resources. Some private allocation remains variable after warm-up. Delayed release below the scene layer is plausible. These measurements cannot separate WebView2, ANGLE, allocator and driver pools. No confirmed unbounded growth or disposal defect in these paths. No basis for lowering resolution or adding eviction. If later matched cycles grow, compare same-system low points and distinct URL counts, then trace only the growing resource class. Consider explicit last-owner release for shared models only if repeated capacity pressure is demonstrated, with re-entry smoothness verified first.

check.py passed all three runs, 537 OS samples and 796 browser snapshots. It checks identities, phase endpoints including demonstration, system agreement, frame advancement, GPU PID counters and child exit. The first draft expected only dwell and assumed every GPU-labelled PID persisted. The raw demonstrations and one transient zero-usage PID are accounted for above. No production or owner-state writes.
