# Stage B1-R26 - controlled multi-monitor source replay

2026-11-16. The single run stopped at its first state, yaw -12 degrees, when the left interior ON comparison failed. One of 64 planned states was captured and zero states cleared the full gate. The run did not reproduce the visible discontinuity during movement. Its first cross-context cause remains UNKNOWN. B1 remains NO-GO.

## Execution and controls

Read R23, R24 and R25. Verified Screensaver `dev/2026-11-15-host-checkpoint` at `f614d42b470f851e319c7617069cedfa2ed3e0c5` and Universe `dev/2026-11-15-rendering-checkpoint` at `291b9fa608efc727df8a24e42201fe749ca7fa0e`. Existing reports, scripts and Universe working-tree changes were preserved. The only new maintained code is developer instrumentation in `r26_browser.js`, `r26_prepare.py` and `r26_run.ps1`. No production, shader, installation or Git writes occurred.

The run used the hash-verified R24 executable and byte-identical 64-state plan, with sequential context reuse and planned anchors at -12, -6, 0, +5.75 and +6.815. The first step completed on all three contexts before the gate stopped it. The -12 to -11.2 transition and all later states were unvisited. The runner launched once at 07:21:55 EST and exited with code 1 at 07:21:59 EST without timing out. The retained host labels its metrics `r24-*` and reports its control exception through the group startup handler. Readiness had already passed.

The run used the 8320x2160 virtual desktop, normalized left (0,0,3840,2160), primary (3840,720,2560,1440), and right (6400,1080,1920,1080). It retained control-2x source counts 3/3/2, 3244x2675 perspective targets, the 512-pixel cube faces, native bloom, and the 512-pixel guard. The WebGL renderer reported RTX 4080 SUPER through ANGLE Direct3D11. The preparation manifest records executable, bundle, addon and plan SHA-256 values. The staged JavaScript and PowerShell syntax checks passed.

R26 adds GPU completion before and after each readback, full lossless original ON, diagnostic ON, OFF and ON-repeat buffers for each ROI, and per-evaluation raster and program snapshots. It retains the R24 host's tick barrier, whose context calls can execute concurrently. R25's serialization here applies to the reads inside each context. The tested tolerances were unchanged at max(0.002, 1% of the larger channel magnitude) for raw RGB and one encoded unit for post/native RGB. See [preparation](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/r26-preparation.json) and [environment](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/metrics/r24-environment.json).

## First failed comparison

PROVEN within the retained buffers. At -12 degrees, the left interior diagnostic ON differs from both original ON and ON-repeat. Original ON and ON-repeat agree exactly in RGB at all three stages. This failure differs from R24's repeat failure at -11.2. The first measured difference in R26 is already present in the actual pre-bloom left interior buffer.

| Left interior comparison | Raw peak and failures | Padded OutputPass peak and failures | Native peak and failures |
| --- | --- | --- | --- |
| Original ON vs diagnostic ON | 0.02856445 linear, 17 channels across 7 pixels | 8.09326 encoded units, 11 channels across 4 pixels | 8 encoded units, 7 channels across 3 pixels |
| Diagnostic ON vs ON-repeat | Same magnitudes, opposite signs | Same magnitudes, opposite signs | Same magnitudes, opposite signs |
| Original ON vs ON-repeat | 0 | 0 | 0 |

The largest difference is blue at virtual (3577,1145). Original ON, diagnostic ON and ON-repeat read 0.224609375, 0.253173828125 and 0.224609375 in raw linear RGB. The same blue channel reads 144, 152 and 144 in native output. All three native failures are at (3128,1028), (3577,1145) and (3584,1113), inside the 224,000-pixel ROI. All failed pixel coordinates, signed channel deltas, raw bit patterns and thresholds are recorded in the [failure CSV](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/analysis/failed-channels.csv) and [failure summary](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/analysis/failure-summary.json).

PROVEN from the diagnostic records. The three contexts agreed on pose. Within each context the recorded state and sampled source fingerprints held across evaluations, source redraw attempts were zero, GL error was zero, and context loss was false. Left diagnostic ON and repeat used the same recorded pre-bloom framebuffer, viewport, program and queried uniforms. The fingerprints cover sampled patches. These observations leave the mechanism of the failed left evaluation UNKNOWN. Its outputs cannot establish a lens, source, GPU or cross-monitor cause. The existing gate skipped left detail tracing and stopped the run.

## Both joins and the interior galaxy

The join-local repeat checks passed at the captured pose. The table records the sampled strips for context, with the left-side trajectory comparison still uncontrolled. The same-coordinate measurements compare eight columns in both contexts' guards. The adjacent measurement compares the final native edge pixels at each physical join.

| Join and mode | Peak same-coordinate raw RGB delta | Peak same-coordinate OutputPass delta in encoded units | Native adjacent rows above 20 Rec.709 luma / peak |
| --- | --- | --- | --- |
| Left/primary ON | 0.00097656 | 0.12451 | 1 / 21.2086 at y1833 |
| Left/primary OFF | 0 | 0 | 0 / 0 |
| Primary/right ON | 0 | 0 | 0 / 0 |
| Primary/right OFF | 0.0000009537 | 0 | 0 / 0 |

No sampled join ray exceeded the comparison threshold at this single pose. The one adjacent alarm compares different physical rays. The run captured no movement through the joins and no +6.815 positive-yaw failure. Stage attribution across physical ray, source lookup, lens calculation, bloom and crop therefore remains UNKNOWN for the moving defect. See the [join measurements](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/analysis/summary.json).

At the known -12 interior galaxy pixel (3081,1019), all three left ON outputs agree at linear RGB (0.870605,0.789063,0.663086) and native RGB (229,228,226). Left OFF is black at that location. It is outside the failed pixels listed above. The gate prevented a valid paired source attribution in R26. R24's controlled -12 trace remains the evidence for a cube versus sector source mismatch there, with a 5.123 mean RGB ratio. The earlier R7 trace remains the evidence for an inconsistent source choice at the +6.815 join. R26 adds neither a moving reproduction nor a repair validation. See [R24](STAGE_B1_R24_MATCHED_SOURCE_RESULTS.md) and [R7](STAGE_B1_R7_SECTOR_SOURCE_VERIFICATION.md).

The complete original ON, diagnostic ON, OFF and ON-repeat ROI buffers and recorded state are in the [left record](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/metrics/r24-000-____DISPLAY1.json), with matching primary and right records in the same metrics directory. The [execution manifest](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/r26-run.json) and [stop record](r26-runs/run-c767df80f4a64f50a1759e6a59df3fd3/metrics/r24-progress.json) record the bounded outcome.

## Recommended next action

Use the existing R7 and R22 matched-ray evidence to specify one developer-only shared-source selection candidate for the known +6.815 left/primary mismatch, with preservation of the full-density interior galaxy as a review gate. The retained R26 failure has no demonstrated link to the visible join and does not warrant another dedicated repeatability investigation. Keep the existing control tolerances for any future owner-authorized candidate test.
