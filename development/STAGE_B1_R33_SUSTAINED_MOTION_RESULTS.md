# Stage B1-R33 - Sustained three-monitor motion

2026-11-16. **Retain candidate B as the developer baseline. REVISE sustained GPU workload before advancing. B1 remains NO-GO.** Candidate B sustained roughly 60 software render returns per second per context. Windows desktop updates on the left held close to 16.67 ms in the captured window. Primary and right averaged near 60 updates per second with less even spacing. Frozen native output passed the existing tolerance. Board power held near 141 W for five minutes on the RTX 4080 SUPER. Panel scanout and physical tearing remain unverified.

## Configuration

One run used the hash-verified R32 B bundle and the same R31-derived developer host. The only fixture changes extended motion to 330 seconds after the existing three-second warmup and repeated the same eight-second +6 to +7 degree out-and-back trajectory with exact +6.815 degree holds. Browser frame scheduling, the common primary pose timeline, the S3 draw and allocation-time check, the frozen scene, and rendering settings came from R32 B. The fixture ran in a new sandbox with a run-local WebView2 profile. The desktop preflight and host verified the R32 physical layout and display modes. The capture helper sampled only the strips adjacent to the two joins. [R32 configuration](STAGE_B1_R32_FRAMEBUFFER_CHECK_RESULTS.md).

| Context | Physical size | Panorama origin | Active mode |
| --- | ---: | ---: | ---: |
| Left | 3840x2160 | (0,0) | 60 Hz |
| Primary | 2560x1440 | (3840,720) | 180 Hz |
| Right | 1920x1080 | (6400,1080) | 75 Hz |

The first 300 seconds of motion are the sustained measurement window. The 16-second desktop capture began at 311.614 seconds. It is reported separately because desktop duplication adds work and can influence composition and scheduling. WebView2 was 144.0.3719.93 and NVIDIA driver was 621.01.

## Sustained software render delivery

| Context | Callbacks | Returns / sec | Return interval median / p95 / p99 / max (ms) | Return gaps >=25 ms | Skipped primary poses |
| --- | ---: | ---: | ---: | ---: | ---: |
| Left | 18,618 | 17,998 / 59.99 | 16.70 / 17.40 / 22.20 / 35.50 | 121 | 308 |
| Primary | 18,307 | 18,307 / 61.02 | 16.60 / 17.30 / 20.90 / 29.80 | 2 | 0 |
| Right | 18,688 | 18,156 / 60.52 | 16.70 / 17.30 / 21.60 / 37.90 | 54 | 150 |

Left gaps of at least 25 ms occurred on 0.67% of intervals. Left minute-by-minute p95 was 20.90, 17.10, 19.91, 20.82 and 17.10 ms. Left skipped 1.7% of primary poses in its observed sequence span, while its render rate held near 60. Left/primary and primary/right p95 pose-time gaps were 16.67 ms, with a 33.33 ms maximum for each, sampled from the latest returned poses on a common 120 Hz virtual grid. All contexts rendered the exact anchor, with left/primary/right counts of 486/489/486.

Left browser draw wall time was 0.40 ms median and 0.80 ms p95. Sampled GPU draw p95 was 3.91 ms left, 3.39 ms primary and 1.93 ms right. The browser reported one S3 completeness check on the left and zero on the other outputs, with zero observed GL errors, context losses, GPU disjoints, skipped timing queries or unresolved queries. These are software and GPU observations.

## Desktop delivery and joins

DXGI Desktop Duplication provided `LastPresentTime` on a shared QPC clock. This timestamp describes updates to each output's desktop image. All acquisitions reported one accumulated update, so the capture reported no coalesced desktop updates. These data extend the browser measurements to the Windows desktop, while panel scanout, display-side frame repeats and tearing remain unmeasured. [Microsoft DXGI frame information](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_2/ns-dxgi1_2-dxgi_outdupl_frame_info).

| Output | Updates / sec | Desktop update median / p95 / max (ms) | Desktop gaps >=25 ms | Browser return p95 during capture (ms) |
| --- | ---: | ---: | ---: | ---: |
| Left | 960 / 60.00 | 16.66 / 17.20 / 17.86 | 0 | 21.30 |
| Primary | 997 / 62.31 | 16.66 / 27.93 / 33.47 | 65 | 19.58 |
| Right | 976 / 61.00 | 16.66 / 27.84 / 33.51 | 131 | 21.00 |

The left desktop update stream was consistently spaced during the captured motion. The mixed-refresh primary and right outputs had many more 25-34 ms intervals, even though each averaged about 60 updates per second. The 25 ms cutoff describes a long update interval relative to the common observed cadence. It does not count physical drops.

The left/primary crop spans 512x360 physical pixels around the galaxy and lens feature. The primary/right crop spans 256x1080 pixels across the full common height. The review aligned the latest captured images on a common 60 Hz grid. Inspection around the longest update gaps, largest successive crop changes and largest measured left join mismatch showed the galaxy arc persisting without an obvious flash or large break. The left join retained a local brightness step. Adjacent columns differed by over 20 encoded luma in a median of 2 rows, p95 of 19 and maximum of 55. The primary/right crop had zero such rows and contained mostly dark sky with sparse stars, so it provides weak evidence for visible stutter. Both motion clips preserve the native crop sizes. Timestamp CSVs and raw BGRA crops retain the original output updates. [Left/primary motion](r33-runs/run-aafef88826134465aa2a125f78f6e68a/lp-desktop-motion.webm), [primary/right motion](r33-runs/run-aafef88826134465aa2a125f78f6e68a/pr-desktop-motion.webm) and [largest sampled left join mismatch](r33-runs/run-aafef88826134465aa2a125f78f6e68a/lp-largest-seam-sample.png).

Nine post-run frozen native images at +6.78, +6.815 and +6.86 degrees matched R32 B's pose and scene keys and passed the one-unit encoded tolerance. Eight images were pixel-identical. At +6.815 one primary pixel differed by one encoded unit. The resulting stills preserve the R28 seam correction and retained galaxy appearance in these sampled poses.

## Sustained GPU load

`nvidia-smi` sampled the RTX 4080 SUPER about every two seconds. GPU busy, power, temperature and total VRAM are adapter-level readings. Windows dedicated process memory was independently sampled for the host and recorded WebView2 PIDs. [NVIDIA SMI telemetry reference](https://docs.nvidia.com/deploy/nvidia-smi/index.html).

| Metric | Samples | Minimum | Median | p95 | Sampled peak |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPU busy (%) | 149 | 51 | 54 | 58 | 62 |
| GPU board power (W) | 149 | 139.55 | 141.10 | 144.49 | 147.91 |
| GPU temperature (C) | 149 | 40.96 | 48.05 | 50.22 | 50.70 |
| Adapter VRAM (MiB) | 149 | 6,096 | 6,204 | 6,269 | 6,271 |
| Host + WebView2 dedicated GPU memory (MiB) | 30 | 4,588.36 | 4,654.96 | 4,720.22 | 4,721.59 |

Minute median board power stayed within 140.71-141.36 W. Minute median temperature rose from 45.37 to 49.38 C. The fixture's peak process memory was 4.61 GiB, about 398 MiB below the 5 GiB developer ceiling. During desktop capture, median utilization was 58% and board power was 144.21 W. The sustained result establishes a substantial board load even at roughly 60 returns per second. One B run cannot quantify savings versus A or a deliberate 30 FPS target. The board sensor excludes whole-system consumption, and this session does not establish long-term thermal equilibrium. [GPU load over time](r33-runs/run-aafef88826134465aa2a125f78f6e68a/r33-gpu-load.png).

## Validation and owner decision

Developer files are [r33_prepare.py](r33_prepare.py), [r33_run.ps1](r33_run.ps1), [r33_desktop.cpp](r33_desktop.cpp), [r33_analyze.py](r33_analyze.py) and this report. The staged JavaScript syntax check, isolated .NET build, MSVC build and WebM decode checks passed. The .NET publish retained its WindowsBase and DPI manifest warnings. Desktop preflight initially encountered restricted DXGI access, then DPI-virtualized left bounds. Both stopped before host launch. The physical-pixel-aware preflight passed in the local desktop session. The single measured render and capture exited 0. Production and installed state were preserved. [Run evidence](r33-runs/run-aafef88826134465aa2a125f78f6e68a/) and [analysis JSON](r33-runs/run-aafef88826134465aa2a125f78f6e68a/r33-analysis.json).

**One proposed next action after owner review.** Compare B with a deliberate shared 30 FPS target in an isolated test, using the same sustained power and join measurements and direct panel observation where available.
