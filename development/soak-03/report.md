# Reach overnight soak - PASS

d6634f09c7de4edb9ed08c445b3ebba7
2026-12-20T23:22:20.071Z to 2026-12-21T09:22:23.279Z
V18 Local RC3 for private owner use only. No public distribution.
Build ID reach-v18-local-rc3. Production successor digest c1a209b0908101ee719c8eea24549e3648b8a7899442e9f52afb75955472bb20.
Screensaver 5d33c322675ed227f016c4c2b494fc3a0e4924c3. Universe bd1f0205d0c61054d542f3df2fe854e5174e2cb2. Both built from committed source.
win-x64 self-contained ReachLocal171 host 18.0.0-local.3+5d33c322675ed227f016c4c2b494fc3a0e4924c3. 259-stop REACH_PRODUCTION_ROUTE with V18 batches, Bootes, DESI Coma, Saturn rings, legacy Sloan Great Wall.
FINALE-04 expedition lifecycle enabled: terminal stop, direct Earth return, integrated R3 cosmic-scale finale (2700/20/2700 s), next expedition.
Adds over RC2 SOAK-02: VISUAL-01 Earth, VISUAL-02 Passes 01-08, JOURNEY-01 repair, DATA-01 moon orbit direction, DATA-02 Eris rotation.
Private-local dist/cmb-journey (cmb-512.f16, web.bin, web.json) matches accepted FINALE-03 candidate SHA-256. Not for publication.

Manifest F1D4E9A21AF884619B1AC9C22A01F766F72BE573D35BDB0FB649605D5920A4B4
SCR B4FD784DD7921C2C407C44CFB3B2A69D1E175E583CEB994CB92BCF55E6700B4C
35865.168 confirmed active seconds, 1 activations, 1 segments, 25745279 bytes
39 destinations, 38 completed legs, 131 phase changes
1254 checkpoint successes, 0 failures, 0 regressions
0 process failures, 0 renderer replacements, 0 context losses, 0 sync observations
0 native and 0 JavaScript diagnostics (channels may overlap)
## Findings
- failures - none
- missing - none
- warnings - Windows secure-resume flag was not set at activation
- unavailable - Physical pixel output, compositor delivery, unique shared-page residency, per-tree GPU busy time, durable storage flush
Renderer callbacks measure completed render iterations, not compositor delivery. Draw calls and triangles describe only the last render pass. Owner inspection is required for black screens, corruption and alignment. Checkpoint acknowledgement is not a disk flush. Growth alone does not establish a leak.
## Monitor status
stopped at session end

## Activations
Start | verified until | seconds | PID | ending | exit time | exit code
---|---|---|---|---|---|---
2026-12-20T23:24:34.851Z | 2026-12-21T09:22:20.019Z | 35865.168 | 11412 | observation ended on schedule, screensaver still running | none recorded | none recorded
## Displays
Display | PID | seconds | sync | FPS min / mean / p05 | mean window p95 ms | long frames
---|---|---|---|---|---|---
\\.\DISPLAY1 follower | 7964 | 35861.514 | 0 | 28.599 / 29.999 / 29.993 | 35.1 | 14
\\.\DISPLAY3 leader | 11884 | 35861.513 | 0 | 29.389 / 30 / 29.993 | 34.712 | 7
\\.\DISPLAY2 follower | 17252 | 35861.514 | 0 | 29.396 / 30 / 29.995 | 34.245 | 6
## Resources
Memory and disk in MiB, CPU and GPU in percent, temperatures in C. NA means unavailable.
Metric | initial | mean | peak | final | missing
---|---|---|---|---|---
privateRAM | 164.094 | 2452.549 | 3049.875 | 2130.477 | 0
privateCommit | 260.168 | 5258.316 | 6436.855 | 4459.461 | 0
reachDedicated | 9.891 | 2502.54 | 3170.852 | 1938.227 | 0
reachShared | 1.969 | 11.976 | 237.371 | 7.277 | 0
systemDedicated | 900.973 | 3393.574 | 4061.824 | 2829.277 | 0
systemShared | 128.145 | 98.162 | 332.73 | 102.762 | 0
deviceUsed | 1217.793 | 3709.404 | 4377.422 | 3145.172 | 0
availableRAM | 53800.828 | 51442.845 | 53800.828 | 51671.785 | 0
systemCommit | 10305.621 | 15527.064 | 17182.156 | 14918.926 | 0
pages | 35106.5 | 45.658 | 35106.5 | 0 | 0
hostCPU | 0.41 | 0.002 | 0.41 | 0 | 1
rendererCPU | 13.301 | 1.017 | 13.301 | 0.547 | 1
systemCPU | 17.12 | 2.383 | 40.74 | 1.7 | 0
gpuPct | 5 | 35.684 | 73 | 36 | 0
gpuC | 36 | 37.791 | 48 | 37 | 0
samplerMs | 1 | 0.319 | 10 | 0 | 0
recorderRAM | 53.527 | 52.6 | 60.141 | 52.727 | 0
freeDisk | 292121.707 | 293389.265 | 294681.918 | 294483.918 | 0
## Hourly medians and mean hourly change
- privateRAM 2325.258, 2505.668, 2493.363, 2498.68, 2658.652, 2771.656, 2786.75, 2148.344, 2131.664, 2127.586 / -21.964 MiB/h
- privateCommit 4927.867, 5453.617, 5303.133, 5366.406, 5748.027, 6146.504, 6170.633, 4472.723, 4454.465, 4454.742 / -52.569 MiB/h
- reachDedicated 2391.945, 2721.129, 2599.176, 2658.656, 2878.906, 2966.41, 2969.035, 1933.281, 1930.156, 1938.223 / -50.414 MiB/h
- reachShared 5.621, 6.504, 6.754, 6.637, 6.762, 6.934, 6.902, 6.746, 7.402, 7.73 / 0.234 MiB/h
- availableRAM 51739.934, 51436.723, 51469.184, 51438.305, 51209.871, 51086.457, 51079.922, 51686.633, 51688.918, 51680.203 / -6.637 MiB/h
## Largest changes
- 2026-12-20T23:24:40.601Z privateRAM 2387.91 saturn-rings dwell
- 2026-12-21T06:37:47.853Z privateRAM -643.043 star:c64548 cruise
- 2026-12-21T04:51:44.778Z privateRAM 256.18 arrokoth cruise
- 2026-12-20T23:24:40.601Z privateCommit 4522.391 saturn-rings dwell
- 2026-12-21T06:37:47.853Z privateCommit -1683.125 star:c64548 cruise
- 2026-12-21T00:59:29.390Z privateCommit 424.215 atlas3i cruise
- 2026-12-20T23:24:40.601Z reachDedicated 1878.863 saturn-rings dwell
- 2026-12-21T06:37:47.853Z reachDedicated -1045.5 star:c64548 cruise
- 2026-12-21T00:59:29.390Z reachDedicated 213.293 atlas3i cruise
- 2026-12-20T23:32:21.347Z reachShared -231.687 mimas cruise
- 2026-12-20T23:24:40.601Z reachShared 166.383 saturn-rings dwell
- 2026-12-20T23:27:50.915Z reachShared -145.781 saturn-rings dwell
- 2026-12-20T23:24:40.601Z availableRAM -2517.82 saturn-rings dwell
- 2026-12-20T23:30:01.118Z availableRAM -647.719 mimas cruise
- 2026-12-21T06:37:47.853Z availableRAM 627.867 star:c64548 cruise
## Diagnostic examples
## Incidents (first 50, full list in summary.json)
- {"utc":"2026-12-20T23:24:35.594Z","reason":"Windows secure-resume flag was not set at activation"}
## Journey UTC
Time | destination | index | direction | phase | duration s
---|---|---|---|---|---
2026-12-20T23:24:36.561Z | Saturn — Through the A Ring (saturn-rings) | 23 | outbound | dwell  | 303.15172985661775
2026-12-20T23:29:11.796Z | Saturn — Through the A Ring (saturn-rings) | 23 | outbound | departure  | 24
2026-12-20T23:29:35.824Z | Mimas (mimas) | 24 | outbound | cruise  | 600
2026-12-20T23:39:35.925Z | Mimas (mimas) | 24 | outbound | arrival / flyby  | 29.244905008468777
2026-12-20T23:40:05.192Z | Mimas (mimas) | 24 | outbound | departure  | 7
2026-12-20T23:40:12.260Z | Enceladus (enceladus) | 25 | outbound | cruise  | 600
2026-12-20T23:50:12.328Z | Enceladus (enceladus) | 25 | outbound | arrival / flyby  | 26.381304647773504
2026-12-20T23:50:38.728Z | Enceladus (enceladus) | 25 | outbound | departure  | 7
2026-12-20T23:50:45.728Z | Tethys (tethys) | 26 | outbound | cruise  | 600
2026-12-21T00:00:45.757Z | Tethys (tethys) | 26 | outbound | arrival / flyby  | 27.173007714562118
2026-12-21T00:01:12.958Z | Tethys (tethys) | 26 | outbound | departure  | 7
2026-12-21T00:01:19.958Z | Dione (dione) | 27 | outbound | cruise  | 600
2026-12-21T00:11:19.959Z | Dione (dione) | 27 | outbound | arrival / flyby  | 14.982147415168583
2026-12-21T00:11:34.959Z | Dione (dione) | 27 | outbound | departure  | 7
2026-12-21T00:11:41.960Z | Rhea (rhea) | 28 | outbound | cruise  | 600
2026-12-21T00:21:41.961Z | Rhea (rhea) | 28 | outbound | arrival / flyby  | 25.478997951373458
2026-12-21T00:22:07.462Z | Rhea (rhea) | 28 | outbound | departure  | 7
2026-12-21T00:22:14.463Z | Titan (titan) | 29 | outbound | cruise  | 600
2026-12-21T00:32:14.491Z | Titan (titan) | 29 | outbound | arrival / flyby  | 14.300237062387168
2026-12-21T00:32:28.792Z | Titan (titan) | 29 | outbound | departure  | 7
2026-12-21T00:32:35.792Z | Hyperion (hyperion) | 30 | outbound | cruise  | 600
2026-12-21T00:42:35.793Z | Hyperion (hyperion) | 30 | outbound | arrival / demonstration  | 146
2026-12-21T00:45:01.825Z | Hyperion (hyperion) | 30 | outbound | dwell  | 206.01684420462698
2026-12-21T00:48:27.859Z | Hyperion (hyperion) | 30 | outbound | departure  | 24
2026-12-21T00:48:51.860Z | Iapetus (iapetus) | 31 | outbound | cruise  | 600
2026-12-21T00:58:51.861Z | Iapetus (iapetus) | 31 | outbound | arrival / flyby  | 26.73225642554462
2026-12-21T00:59:18.595Z | Iapetus (iapetus) | 31 | outbound | departure  | 7
2026-12-21T00:59:25.595Z | 3I/ATLAS (atlas3i) | 32 | outbound | cruise  | 624.121804218289
2026-12-21T01:09:49.725Z | 3I/ATLAS (atlas3i) | 32 | outbound | arrival / demonstration  | 172
2026-12-21T01:12:41.758Z | 3I/ATLAS (atlas3i) | 32 | outbound | dwell  | 176.36812345311046
2026-12-21T01:15:38.159Z | 3I/ATLAS (atlas3i) | 32 | outbound | departure  | 24
2026-12-21T01:16:02.159Z | Halley (halley) | 33 | outbound | cruise  | 625.9466065187215
2026-12-21T01:26:28.128Z | Halley (halley) | 33 | outbound | arrival / demonstration  | 24
2026-12-21T01:26:52.128Z | Halley (halley) | 33 | outbound | dwell  | 313.1580751379952
2026-12-21T01:32:05.293Z | Halley (halley) | 33 | outbound | departure  | 10
2026-12-21T01:32:15.294Z | Chariklo (chariklo) | 34 | outbound | cruise  | 631.25277600577
2026-12-21T01:42:46.557Z | Chariklo (chariklo) | 34 | outbound | arrival / demonstration  | 154
2026-12-21T01:45:20.561Z | Chariklo (chariklo) | 34 | outbound | dwell  | 269.60919669736177
2026-12-21T01:49:50.192Z | Chariklo (chariklo) | 34 | outbound | departure  | 24
2026-12-21T01:50:14.193Z | Uranus (uranus) | 35 | outbound | cruise  | 627.2148744935834
2026-12-21T02:00:41.428Z | Uranus (uranus) | 35 | outbound | arrival / dwell  | 398.29753840807825
2026-12-21T02:07:19.729Z | Uranus (uranus) | 35 | outbound | departure  | 10
2026-12-21T02:07:29.757Z | Miranda (miranda) | 36 | outbound | cruise  | 600
2026-12-21T02:17:29.758Z | Miranda (miranda) | 36 | outbound | arrival / flyby  | 18.783680523745716
2026-12-21T02:17:48.558Z | Miranda (miranda) | 36 | outbound | departure  | 7
2026-12-21T02:17:55.559Z | Ariel (ariel) | 37 | outbound | cruise  | 600
2026-12-21T02:27:55.559Z | Ariel (ariel) | 37 | outbound | arrival / flyby  | 23.192640339955688
2026-12-21T02:28:18.760Z | Ariel (ariel) | 37 | outbound | departure  | 7
2026-12-21T02:28:25.761Z | Umbriel (umbriel) | 38 | outbound | cruise  | 600
2026-12-21T02:38:25.761Z | Umbriel (umbriel) | 38 | outbound | arrival / flyby  | 22.52213824354112
2026-12-21T02:38:48.290Z | Umbriel (umbriel) | 38 | outbound | departure  | 7
2026-12-21T02:38:55.291Z | Titania (titania) | 39 | outbound | cruise  | 600
2026-12-21T02:48:55.291Z | Titania (titania) | 39 | outbound | arrival / flyby  | 15.933940721210092
2026-12-21T02:49:11.259Z | Titania (titania) | 39 | outbound | departure  | 7
2026-12-21T02:49:18.260Z | Oberon (oberon) | 40 | outbound | cruise  | 600
2026-12-21T02:59:18.260Z | Oberon (oberon) | 40 | outbound | arrival / flyby  | 18.91537635354325
2026-12-21T02:59:37.194Z | Oberon (oberon) | 40 | outbound | departure  | 7
2026-12-21T02:59:44.194Z | Neptune (neptune) | 41 | outbound | cruise  | 626.8135938035547
2026-12-21T03:10:11.023Z | Neptune (neptune) | 41 | outbound | arrival / dwell  | 522.8385972836986
2026-12-21T03:18:53.895Z | Neptune (neptune) | 41 | outbound | departure  | 10
2026-12-21T03:19:03.896Z | Triton (triton) | 42 | outbound | cruise  | 600
2026-12-21T03:29:03.924Z | Triton (triton) | 42 | outbound | arrival / flyby  | 27.032196125015616
2026-12-21T03:29:30.958Z | Triton (triton) | 42 | outbound | departure  | 7
2026-12-21T03:29:37.958Z | Pluto (pluto) | 43 | outbound | cruise  | 628.1248554709412
2026-12-21T03:40:06.093Z | Pluto (pluto) | 43 | outbound | arrival / dwell  | 382.4576345924288
2026-12-21T03:46:28.561Z | Pluto (pluto) | 43 | outbound | departure  | 10
2026-12-21T03:46:38.562Z | Charon (charon) | 44 | outbound | cruise  | 600
2026-12-21T03:56:38.562Z | Charon (charon) | 44 | outbound | arrival / flyby  | 24.50217265728861
2026-12-21T03:57:03.090Z | Charon (charon) | 44 | outbound | departure  | 7
2026-12-21T03:57:10.091Z | Haumea (haumea) | 45 | outbound | cruise  | 632.536905960838
2026-12-21T04:07:42.659Z | Haumea (haumea) | 45 | outbound | arrival / dwell  | 488.8799973623827
2026-12-21T04:15:51.558Z | Haumea (haumea) | 45 | outbound | departure  | 10
2026-12-21T04:16:01.557Z | Makemake (makemake) | 46 | outbound | cruise  | 624.1912694801679
2026-12-21T04:26:25.759Z | Makemake (makemake) | 46 | outbound | arrival / dwell  | 388.87941118329763
2026-12-21T04:32:54.660Z | Makemake (makemake) | 46 | outbound | departure  | 10
2026-12-21T04:33:04.661Z | Newhorizons (newhorizons) | 47 | outbound | cruise  | 634.966632061821
2026-12-21T04:43:39.657Z | Newhorizons (newhorizons) | 47 | outbound | arrival / dwell  | 472.38213567528874
2026-12-21T04:51:32.060Z | Newhorizons (newhorizons) | 47 | outbound | departure  | 10
2026-12-21T04:51:42.061Z | Arrokoth (arrokoth) | 48 | outbound | cruise  | 626.3270979635544
2026-12-21T05:02:08.390Z | Arrokoth (arrokoth) | 48 | outbound | arrival / demonstration  | 48
2026-12-21T05:02:56.392Z | Arrokoth (arrokoth) | 48 | outbound | dwell  | 448.6527367243543
2026-12-21T05:10:25.061Z | Arrokoth (arrokoth) | 48 | outbound | departure  | 10
2026-12-21T05:10:35.061Z | Eris (eris) | 49 | outbound | cruise  | 636.1754901876433
2026-12-21T05:21:10.118Z | Eris (eris) | 49 | outbound | arrival / dwell  | 409.6164308208972
2026-12-21T05:27:59.753Z | Eris (eris) | 49 | outbound | departure  | 10
2026-12-21T05:28:09.753Z | Pioneer11 (pioneer11) | 50 | outbound | cruise  | 639.8001511742822
2026-12-21T05:38:49.555Z | Pioneer11 (pioneer11) | 50 | outbound | arrival / dwell  | 352.1971940388903
2026-12-21T05:44:41.755Z | Pioneer11 (pioneer11) | 50 | outbound | departure  | 10
2026-12-21T05:44:51.755Z | Pioneer10 (pioneer10) | 51 | outbound | cruise  | 643.106602997871
2026-12-21T05:55:34.885Z | Pioneer10 (pioneer10) | 51 | outbound | arrival / dwell  | 421.7537900386378
2026-12-21T06:02:36.653Z | Pioneer10 (pioneer10) | 51 | outbound | departure  | 10
2026-12-21T06:02:46.654Z | Voyager2 (voyager2) | 52 | outbound | cruise  | 643.5180682973879
2026-12-21T06:13:30.189Z | Voyager2 (voyager2) | 52 | outbound | arrival / dwell  | 415.6202623201534
2026-12-21T06:20:25.819Z | Voyager2 (voyager2) | 52 | outbound | departure  | 10
2026-12-21T06:20:35.819Z | Voyager1 (voyager1) | 53 | outbound | cruise  | 641.4321472359388
2026-12-21T06:31:17.254Z | Voyager1 (voyager1) | 53 | outbound | arrival / dwell  | 375.8456450281665
2026-12-21T06:37:33.122Z | Voyager1 (voyager1) | 53 | outbound | departure  | 10
2026-12-21T06:37:43.126Z | Proxima Centauri (star:c64548) | 54 | outbound | cruise  | 732.9132132748341
2026-12-21T06:49:56.054Z | Proxima Centauri (star:c64548) | 54 | outbound | arrival / dwell  | 471.95588836446404
2026-12-21T06:57:48.019Z | Proxima Centauri (star:c64548) | 54 | outbound | departure  | 10
2026-12-21T06:57:58.020Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | cruise  | 683.6406250813263
2026-12-21T07:09:21.690Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | arrival / binary establish | 9
2026-12-21T07:09:30.717Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary approach-a | 10
2026-12-21T07:09:40.717Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary observe-a | 8
2026-12-21T07:09:48.718Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary retract-a | 9
2026-12-21T07:09:57.718Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary cross-to-b | 14
2026-12-21T07:10:11.718Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary approach-b | 10
2026-12-21T07:10:21.719Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary observe-b | 8
2026-12-21T07:10:29.719Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary retract-b | 10
2026-12-21T07:10:39.719Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | binary final-overview | 10
2026-12-21T07:10:49.719Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | dwell  | 344.145523680374
2026-12-21T07:16:33.886Z | Alpha Centauri A/B (alpha-centauri-ab) | 55 | outbound | departure  | 10
2026-12-21T07:16:43.908Z | Luhman 16 (l-v17-luhman16) | 56 | outbound | cruise  | 729.6676633584331
2026-12-21T07:28:53.585Z | Luhman 16 (l-v17-luhman16) | 56 | outbound | arrival / demonstration  | 44
2026-12-21T07:29:37.586Z | Luhman 16 (l-v17-luhman16) | 56 | outbound | dwell  | 325.59977343212813
2026-12-21T07:35:03.219Z | Luhman 16 (l-v17-luhman16) | 56 | outbound | departure  | 10
2026-12-21T07:35:13.222Z | Wolf 359 (star:c108500) | 57 | outbound | cruise  | 743.5861940302316
2026-12-21T07:47:36.818Z | Wolf 359 (star:c108500) | 57 | outbound | arrival / dwell  | 421.3564480142668
2026-12-21T07:54:38.187Z | Wolf 359 (star:c108500) | 57 | outbound | departure  | 10
2026-12-21T07:54:48.189Z | Lalande 21185 (star:c49269) | 58 | outbound | cruise  | 732.0967530123346
2026-12-21T08:07:00.285Z | Lalande 21185 (star:c49269) | 58 | outbound | arrival / dwell  | 459.825330208987
2026-12-21T08:14:40.122Z | Lalande 21185 (star:c49269) | 58 | outbound | departure  | 10
2026-12-21T08:14:50.122Z | Sirius A (star:c29786) | 59 | outbound | cruise  | 751.9523052971629
2026-12-21T08:27:22.088Z | Sirius A (star:c29786) | 59 | outbound | arrival / dwell  | 375.4636774677783
2026-12-21T08:33:37.556Z | Sirius A (star:c29786) | 59 | outbound | departure  | 10
2026-12-21T08:33:47.556Z | Epsilon Eridani (star:c15247) | 60 | outbound | cruise  | 745.0461752748188
2026-12-21T08:46:12.622Z | Epsilon Eridani (star:c15247) | 60 | outbound | arrival / dwell  | 462.59071012493223
2026-12-21T08:53:55.220Z | Epsilon Eridani (star:c15247) | 60 | outbound | departure  | 10
2026-12-21T08:54:05.222Z | Tau Ceti (star:c7458) | 61 | outbound | cruise  | 737.785967936842
2026-12-21T09:06:23.019Z | Tau Ceti (star:c7458) | 61 | outbound | arrival / dwell  | 381.87690254766494
2026-12-21T09:12:44.919Z | Tau Ceti (star:c7458) | 61 | outbound | departure  | 10
2026-12-21T09:12:54.920Z | Ross 248 (star:c109365) | 62 | outbound | cruise  | 754.3337392775447
