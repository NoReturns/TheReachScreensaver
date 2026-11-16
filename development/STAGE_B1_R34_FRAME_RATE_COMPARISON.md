# Stage B1-R34 - Shared 60 and 30 FPS comparison

2026-11-16. **Owner accepted R34 and approved shared 30 FPS for candidate B. B1 remains NO-GO.** Median GPU board power fell from 139.27 to 63.58 W, a reduction of 75.69 W (54.35%). All three contexts sustained 30.00 software render returns per second. Frozen output passed the R33 native repeatability gate. The owner noticed no distracting judder on the 75 Hz right display during the 30 FPS sweep. Acceptance covers the tested setup and trajectory. The 60 FPS arm is retained as the comparison reference. [Retained developer baseline](B1_DEVELOPER_BASELINE.md).

## Matched run

The completed comparison ran 60 then 30 FPS with fresh run-local profiles. Both arms used the same hash-verified developer host. The staged bundle bytes differed only in the FPS literal. The primary chose each pose from a shared wall-clock epoch, publishing at most once per target slot. Followers drew the latest unseen primary sequence. The 30 FPS schedule used every second 60 FPS pose on the same repeated +6 to +7 degree trajectory, including the +6.815 degree holds. The R33 fixture, framebuffer allocation check, WebView2 runtime, shader and scene parameters, and the 60/180/75 Hz display configuration were retained. [R33 baseline](STAGE_B1_R33_SUSTAINED_MOTION_RESULTS.md).

Each arm had three seconds of warmup and 330 seconds of motion. The 16-second DXGI recordings began 7.450 and 7.530 seconds into motion. Each sustained window covered motion seconds 30-330, excluding capture overhead. The desktop power reference was collected before the pair. The 30 FPS arm followed the first arm directly, so temperatures reflect the order and thermal carryover of this session.

The first attempt was invalidated when Windows launched the installed screensaver near the end of the 60 FPS window at 08:55:19 local time. It shared the GPU and caused DXGI access denial. The attempted 30 FPS preflight then stopped before rendering. The valid pair began after the owner restored the desktop. Its copied developer forms handled their own non-secure Windows screensaver command and passed secure commands through. The runner checked for the installed process before launch and during sampling. Both valid arms and captures exited 0. Windows settings and the installed screensaver were preserved. [Windows screensaver handling](https://learn.microsoft.com/en-us/windows/win32/lwef/screen-saver-library), [invalid first attempt](r34-runs/run-f28e870b68c840f7833c7786c30e44a1/r34-initial-60-analysis.json) and [process start evidence](r34-runs/run-f28e870b68c840f7833c7786c30e44a1/concurrent-installed-screensaver.json).

## Sustained GPU workload

| Metric, median / p95 / sampled peak | 60 FPS | 30 FPS |
| --- | ---: | ---: |
| GPU board power (W) | 139.27 / 140.11 / 140.85 | 63.58 / 72.19 / 76.42 |
| GPU utilization (%) | 54 / 56 / 60 | 40 / 43 / 49 |
| GPU temperature (C) | 48.24 / 49.68 / 50.39 | 36.63 / 39.54 / 40.79 |
| Adapter VRAM (MiB) | 6,133 / 6,135 / 6,188 | 6,319 / 6,327 / 6,327 |
| Host + WebView2 dedicated memory (MiB) | 4,599.28 / 4,603.77 / 4,669.32 | 4,598.76 / 4,606.75 / 4,606.75 |

The reference idle desktop measured 5.49 W median board power. Each measured arm contributed 150 NVIDIA samples and 30 Windows process-memory samples. The last-minute median GPU temperatures were 49.22 and 36.51 C, respectively. Fixture process memory stayed below the 5 GiB ceiling in both arms. The NVIDIA readings cover the adapter, while the Windows process counters cover only the developer host and WebView2 PIDs. [60 FPS load trace](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/60/run-ebb31a34d1ac448ca269d908edf3eb01/r34-gpu-load.png), [30 FPS load trace](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/30/run-1c1f63cb2b1b4f6586570e9b9e6b355f/r34-gpu-load.png) and [NVIDIA telemetry reference](https://docs.nvidia.com/deploy/nvidia-smi/index.html).

## Render and desktop cadence

| Context | Software returns/sec, 60 / 30 target | Software p95 return interval, 60 / 30 (ms) | Desktop update p95, 60 / 30 (ms) |
| --- | ---: | ---: | ---: |
| Left | 59.99 / 30.00 | 22.60 / 33.80 | 22.27 / 33.65 |
| Primary | 59.99 / 30.00 | 22.40 / 33.80 | 27.50 / 33.71 |
| Right | 59.99 / 30.00 | 22.50 / 33.80 | 27.67 / 33.62 |

At 30 FPS, each context returned exactly 9,000 frames during the five-minute window. No context skipped a scheduled pose slot or had a render-return gap of 50 ms or more. The p95 software pose gap across each join was one target interval in both arms (16.67 ms at 60, 33.33 ms at 30). The maximum was 33.33 ms in both. All contexts rendered the exact anchor and both runs reported zero GL errors and context losses.

The 30 FPS right crop changed at a median interval of 33.33 ms and p95 of 33.62 ms outside the deliberate anchor holds. Of 450 intervals, 9 were within 2 ms of two nominal 75 Hz refreshes (26.67 ms) and 10 within 2 ms of three (40.00 ms). There were 9 adjacent transitions between those bands. The desktop trace did not show a dominant alternating pattern. Windows DXGI timestamps describe desktop-image updates, so physical refresh holds and scanout were not measured. The owner's direct observation found no distracting right-display judder during this sweep. [Right-output timing distribution](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/right-crop-timing.png) and [Microsoft DXGI timestamp semantics](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_2/ns-dxgi1_2-dxgi_outdupl_frame_info).

## Join continuity and native parity

Both timed desktop captures retained the bright galaxy arc at the left/primary join. The matched crop review showed no new large discontinuity. The p95 count of rows differing by more than 20 encoded luma across that join was 22.3 at 60 FPS and 21.15 at 30 FPS. The primary/right join had zero rows over that threshold in either arm. It is mostly dark sky with sparse stars, so the crop offers limited evidence for motion at higher contrast. The supplied videos align the runs by trajectory time and preserve native crop dimensions. [Left/primary matched motion](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/lp-matched-motion.webm) and [primary/right matched motion](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/pr-matched-motion.webm).

All 18 frozen native images matched the corresponding R33 scene and pose keys and passed the existing one-unit encoded tolerance. Four pixels in the 60 FPS arm and ten in the 30 FPS arm differed from R33 by one unit. The cadence scheduler, preparation, runner and analysis are developer-only. Validation covered the staged .NET build, bundle syntax and byte comparison, target-slot math, pose keys, desktop captures and decoded comparison clips. [Full analysis](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/r34-analysis.json) and [run evidence](r34-runs/run-5ac3bcff775a42259b2211a8b0df5421/).
