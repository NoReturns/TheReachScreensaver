# Stage B1-R25 - single-pose repeatability isolation

Date: 2026-11-16. Result: R24's repeatability failure was NOT REPRODUCED. The bounded R25 sequence completed with valid source/state controls and bit-identical ON buffers. B1 remains NO-GO.

This run provides no evidence that tiny repeat variation currently prevents measuring the larger source-consistency defect. It supports using the serialized ON/OFF/ON diagnostic with its existing gates. It does not identify why R24 failed, retroactively validate that replay, or establish repeatability during motion. Further dedicated microvariation experiments are not justified by this result alone.

## Execution state and scope

Read [R23](STAGE_B1_R23_LENS_SOURCE_DIAGNOSTIC_AUDIT.md), [R24](STAGE_B1_R24_MATCHED_SOURCE_RESULTS.md), both local AGENTS.md files and BUILD_FROM_SOURCE.md. Verified the checkpoints before work:

| Repository | Branch | HEAD |
| --- | --- | --- |
| Screensaver | dev/2026-11-15-host-checkpoint | f614d42b470f851e319c7617069cedfa2ed3e0c5 |
| Universe | dev/2026-11-15-rendering-checkpoint | 291b9fa608efc727df8a24e42201fe749ca7fa0e |

The existing untracked R23/R24 reports and R24 scripts were preserved. Universe's existing image deletion, live-captures directory and phase2e/phase2f/phase2g evidence sidecars were preserved. No production file, shader, branch, commit, remote, installed state or owner data was changed.

One launch only: [run-e7c16cd467b4429f9185c941af1d6e1a](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a). Started 2026-11-16 07:11:20 EST; ended 07:11:29 EST, exit 0, no timeout. The measured browser sequence took approximately 4.381 seconds. No camera replay or further experiment followed.

Windows build 19045 and WebView2 144.0.3719.93 were recorded. The retained R24 environment used the same RTX 4080 SUPER/ANGLE Direct3D11 path; no driver change was performed here. The copied host was built with .NET SDK 10.0.102. Publish succeeded, with inherited WindowsBase and DPI-manifest warnings. JavaScript, Python and PowerShell syntax checks passed.

All three native contexts initialized to preserve the recorded physical arrangement; only left executed R25. Normalized rectangles remain left (0,0,3840,2160), primary (3840,720,2560,1440), right (6400,1080,1920,1080), with left DPI 144 and the others 96. The inspected ROI is exactly x3040..3839, y900..1179: 224,000 pixels, 672,000 RGB channels per buffer.

Yaw is -11.2 degrees, position (0,0,0), quaternion approximately (0,-0.09758289975914947,0,0.9952273999818312). The source policy is unchanged R20 control-2x: left has three 3244x2675 2x-MSAA sectors and a 512-face cube. Composition shift is 1216, material clock 1234, black-hole clock 0, native bloom/OutputPass/crop and guard 512.

PROVEN by retained state comparison: pose, position, projection matrix, sector centers and all recorded nontexture lens uniforms match R24 state 1 exactly. Scene visibility, transforms and material uniforms also match the recorded logical fixture state. Fresh process/texture identities differ. The initial pose was directly -11.2; R24 had previously evaluated -12. Its historical scheduling, driver/cache state and discarded full source textures cannot be reconstructed from the retained evidence. The existing forensic bootstrap option was preserved; its setup renders are separate from the nine measured evaluations below.

## Instrumentation and fixed ordering

New developer-only files:

- [r25_browser.js](r25_browser.js): fixed evaluation sequence, full lossless buffers, source fingerprints, CPU/GPU state and repeated-read controls.
- [r25_prepare.py](r25_prepare.py): copies the R24 developer host project and appends R25 only to a fresh R20 control payload.
- [r25_run.ps1](r25_run.ps1): one isolated launch with a 120-second maximum.
- [r25_analyze.py](r25_analyze.py): independent buffer extraction, signed-delta analysis, spatial failure lists and comparison images.
- This report.

The native host copy/build is under `C:\Storage\Screensaver\artifacts\r25-build-32ff676abf0c47cb8a5947783e35ccc3`. The original application project and all R20-R24 evidence remain unchanged.

| Order | Measured evaluation | Purpose |
| --- | --- | --- |
| 1 | Original ON | Ordinary renderer populates sources once and produces the unmodified baseline. |
| 2 | Diagnostic ON | Live-source clone, existing uBHEnabled=1. |
| 3 | OFF | Same live sources, existing uBHEnabled=0 bypass. |
| 4 | ON-repeat | Same ON material after OFF. |
| 5-6 | Consecutive ON 1 and 2 | Repeat without intervening OFF. |
| 7 | Original-material ON-repeat | Return to unmodified material without source refresh. |
| 8-9 | Fixed-target raw ON 1 and 2 | Same padded raster and independent target, without composer ping-pong. |

The first evaluation issued nine source-scene draws: three sectors and six cube faces. There were no source-scene draws after the freeze. A guard rejects such attempts. Every readback completes synchronously, with gl.finish and error checking before advancing. Output comparison failures would have been retained while the fixed isolation continued; invalid sources/state/readbacks would stop it.

Actual RenderPass output was captured before bloom. Complete raw RGBA16F, encoded OutputPass RGBA16F and native final RGBA8 ROI buffers survive for all seven composer evaluations, including OFF and ON-repeat. The two additional raw-only controls retain their raw buffers and correctly have no post/native output. Every composer post target was reread after native readback; every fixed raw target was reread without rendering. These complete rereads are retained too.

Before/after each evaluation, the evidence records live source/target identities, uniforms, scene state, actual GPU viewport/scissor/framebuffer/program and uploaded key uniforms. Every byte of all three sector targets and six cube faces was fingerprinted before and after the frozen sequence: 220,847,712 bytes per complete readback set, using two recorded 32-bit hash streams. These are full-coverage noncryptographic fingerprints, not saved source textures or a cryptographic identity proof. Smaller source patches were checked per evaluation.

Executed diagnostic SHA-256: `d516f4c474f77500145092cc138fc22f3727c429f4bda427d3715649a639e0bb`.

Executed appended payload SHA-256: `59234f38dd3d3e81aa4b79cac0e6cc4dda410a09c6cdf1899214fc69985c4f8d`.

## Comparisons and locations

The gates stayed unchanged: raw per-channel absolute delta <= max(0.002, 1% of the larger channel magnitude); encoded output <= one unit. Independent analysis also checked complete RGBA byte hashes, beyond the RGB tolerance comparisons.

| Comparison | Raw peak | Encoded post peak | Native peak | Failed RGB channels |
| --- | --- | --- | --- | --- |
| Original ON / diagnostic ON | 0 | 0 | 0 | 0 |
| Diagnostic ON / ON-repeat across OFF | 0 | 0 | 0 | 0 |
| ON-repeat / consecutive ON 1 | 0 | 0 | 0 | 0 |
| Consecutive ON 1 / consecutive ON 2 | 0 | 0 | 0 | 0 |
| Original ON / original-material repeat | 0 | 0 | 0 | 0 |
| Consecutive ON 2 / original-material repeat | 0 | 0 | 0 | 0 |
| Fixed-target ON 1 / fixed-target ON 2 | 0 | Not evaluated | Not evaluated | 0 |
| Composer ON / fixed-target raw ON | 0 | Not evaluated | Not evaluated | 0 |

PROVEN for this run: all eight ON raw buffers have identical complete RGBA SHA-256 hashes. All six ON encoded post buffers match, and all six ON native buffers match. OFF intentionally differs from ON; ON returns exactly after OFF. All nine no-render reread controls are byte-identical.

There are no differing ON pixel coordinates, signed deltas, failure clusters or bounding boxes to report: every tested ON delta is zero throughout the ROI. [failed-channels.csv](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/analysis/failed-channels.csv) therefore contains its schema header and no failure rows. It specifies virtual coordinates, channel, both values, signed delta and tolerance for any failure. The native comparison and amplified difference image were generated from the lossless buffers; the native comparison was inspected.

## Sources, mutable state and causality

PROVEN within this sequence:

- All nine evaluations have stable frozen source state, matching complete-source fingerprints, GL error 0 and no context loss or nonfinite captured values.
- All lens draws use the same recorded GPU program. Key uploaded ON uniforms agree; OFF switches uBHEnabled from 1 to 0 and back as intended.
- Pre-bloom raster viewport is (0,0,4352,2160), with scissor disabled. No unexpected viewport/scissor change was observed.
- Composer raw targets alternate between two identities. Diagnostic ON and ON-repeat draw into the same one; the independent raw pair uses a third fixed identity. Their ON results still match exactly.
- Re-reading post after the native read, and reading raw twice without rendering, changes no bytes. The observed readback order did not corrupt retained output.

Thus OFF, target reuse, material switching and the measured mutable GPU state are not sufficient to produce R24's difference in this serialized run. This does not eliminate history-dependent effects in the earlier process. Additional synchronization, full-source readbacks and direct single-pose initialization change timing/history. No claim of GPU nondeterminism, source mutation or lens-physics error is supported.

UNKNOWN: R24's original failure mechanism. Its discarded repeated interior buffers prevent locating that historical two-unit change. Historical raw/native FNV fingerprints agree with R25's baseline, while the historical padded OutputPass fingerprint differs. Hash-only R24 evidence cannot locate or independently quantify that cross-run post difference; it must not be presented as cross-run byte equivalence.

No first divergent ON value or stage was measured in R25. R24's first failed measurement remains its pre-bloom repeat comparison, not a diagnosed physical monitor discontinuity.

## Does this compromise measuring the visible defect?

PROVEN: this synchronized single-pose ON/OFF/ON methodology can preserve exact ON output across OFF and target reuse. The failed R24 run remains uncontrolled; this result does not repair its missing anchors or validate its original timing path.

The historical failure was six native RGB channels exceeding the gate by reaching a two-unit difference inside the interior ROI; its join repeat controls passed. There is no evidence linking that sparse failure to the persistent physical-join problem. Conversely, unknown historical pixel locations mean it cannot be declared irrelevant to every fine source measurement.

Practical assessment: there is no demonstrated repeatability obstacle here that warrants a continuing microvariation campaign. Use per-measurement controls and complete failure retention to protect the real source-consistency investigation. Keep the existing thresholds: a future failure still invalidates its affected comparison and requires honest reporting. Do not use this passing pose to waive controls, relax gates or declare multi-monitor acceptance.

## Evidence and one next action

The [run root](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a) preserves payload, copied host, profile, logs, [execution manifest](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/r25-run.json), [environment/state](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/metrics/r25-environment.json), and the complete [68.7 MB browser record](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/metrics/r25-left.json).

Independent artifacts include [comparison/spatial summary and buffer hashes](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/analysis/summary.json), [state/reread verification](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/analysis/state-and-reread-checks.json), extracted lossless files in `analysis/buffers`, [native ON/repeat comparison](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/analysis/on-vs-repeat-native.png), and [difference map](r25-runs/run-e7c16cd467b4429f9185c941af1d6e1a/analysis/difference-map.png). No repeatability evidence was discarded.

One recommended next action: after owner review, authorize returning to the bounded source-consistency diagnostic using serialized readbacks and complete failure-buffer retention, with the unchanged gates. Do not commission another dedicated tiny-variation experiment unless a retained failure actually blocks interpreting that diagnostic. R24 was not resumed in R25. B1 remains NO-GO.
