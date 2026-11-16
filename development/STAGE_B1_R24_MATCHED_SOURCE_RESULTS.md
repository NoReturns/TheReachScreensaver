# Stage B1-R24 - matched-source lensing diagnostic results

Date: 2026-11-16. Result: UNCONTROLLED; replay stopped on its second state as required. REVISE the diagnostic before another experiment. B1 remains NO-GO. No production repair or visual acceptance is implied.

The left interior ROI failed ON-repeat at yaw -11.2 degrees. The first failed repeatability measurement is the actual pre-bloom lens output. This is an internal control failure, not a demonstrated first cross-monitor divergence. No tolerance was changed and no second run was attempted.

## 1. Environment and checkpoint verification

The controlling specification was [R23](STAGE_B1_R23_LENS_SOURCE_DIAGNOSTIC_AUDIT.md), with the current authorization's limit of 241 total states including anchors. Read both repository-local AGENTS.md files and Screensaver/BUILD_FROM_SOURCE.md. Read-only preflight verified:

| Repository | Branch | HEAD |
| --- | --- | --- |
| Screensaver | dev/2026-11-15-host-checkpoint | f614d42b470f851e319c7617069cedfa2ed3e0c5 |
| Universe | dev/2026-11-15-rendering-checkpoint | 291b9fa608efc727df8a24e42201fe749ca7fa0e |

Screensaver already had the untracked R23 report. Universe already had the deleted `ChatGPT Image Oct 11, 2026, 08_23_09 AM.png`, untracked `Preview/Spacecraft-Model-Pilot/live-captures/`, and the phase2e/phase2f/phase2g `development/cylindrical-panorama-*/evidence/FILES.txt` sidecars. These were preserved. The current installed executable, selected screensaver and production journey were not used.

Observed environment: Windows 10 build 19045; .NET SDK 10.0.102; Node 24.14.0; Python 3.14.3; WebView2 144.0.3719.93. GPU query reported NVIDIA GeForce RTX 4080 SUPER, driver 621.01, 16376 MiB. Actual WebGL renderer reported ANGLE/NVIDIA Direct3D11, WebGL2, MAX_TEXTURE_SIZE 16384.

The host enumerated virtual desktop (-3840,-720,8320,2160), with the following normalized physical rectangles:

| Context | Windows display | Normalized rectangle | DPI |
| --- | --- | --- | --- |
| Left | DISPLAY1 | (0,0,3840,2160) | 144 |
| Primary | DISPLAY3 | (3840,720,2560,1440) | 96 |
| Right | DISPLAY2 | (6400,1080,1920,1080) | 96 |

Drawing buffers matched native physical dimensions. Source policy was retained R20 control-2x: 3/3/2 perspective targets, each 3244x2675 with 2x MSAA, plus the existing 512-face cube. No perspective source was added. Composition shift 1216, fixture clocks/seeds, native bloom, 512-pixel guard and output settings were preserved. The initial scene-state key and per-window status are retained in the environment manifest.

## 2. Developer-only implementation

New maintained developer files:

- [r24_browser.js](r24_browser.js): live-source ON/OFF/ON-repeat, actual pre-bloom capture, padded OutputPass/native capture, state checks and frozen-source trace entry points.
- [r24_prepare.py](r24_prepare.py): verifies the retained R20 control bundle, copies application sources into an isolated ignored artifacts directory, modifies only the copied developer host, and appends the diagnostic to a copied payload.
- [r24_run.ps1](r24_run.ps1): stages a fresh run root and launches that copied host with a fixed 600-second upper bound.
- [r24_analyze.py](r24_analyze.py): offline lossless-readback analysis and native comparison image generation.
- This results report.

The owning application source, project, Universe renderer and shader files were not edited. The copied host replaces its ordinary capture campaigns with the R24 loop; it does not invoke a sector candidate or another motion campaign. Its source, project and build products are retained under `C:\Storage\Screensaver\artifacts\r24-build-89d1eb04cce94fe5a9fe21b4ca38327e`.

Each state calls the ordinary renderer once to populate sources and obtain original ON. The renderer-level black-hole flag stays enabled. Diagnostic clones share live source bindings, with independent uBHEnabled uniform objects. OFF uses the existing bypass. ON, OFF and ON-repeat then evaluate without scene-source refresh or camera/time changes. An observer rejects attempts to render the source scene during these evaluations. Actual RenderPass output is read before bloom, rather than inferred from a tiny reconstructed render. Traces use full padded viewport interpolation and physical target scissor coordinates, including mixed-DPI handling.

Source identities, complete recorded lens/source-material state and 4x4 patches from each sector/cube face are checked. Those patches are sampled fingerprints, not exhaustive texture hashes. The no-source-render guard and stable bindings provide additional freeze evidence. Point traces are compared with unmodified ON and actual full pre-bloom samples where the physical point is covered. Primary's offscreen interior source probe lies outside its own padded output and uses the left padded rectangle only for the matched-ray probe.

Static checks: JavaScript syntax, Python syntax/schedule and PowerShell parser checks passed. The isolated developer host publish succeeded. Build warnings were NU1900 because vulnerability metadata could not be retrieved, MSB3277 concerning WindowsBase versions, and WFO0003 concerning inherited manifest DPI configuration. No build failure occurred. Before launch, static review corrected the diagnostic's pre-bloom tap and scratch-target DPI handling; the executed payload contains those corrections.

Executed diagnostic SHA-256: `be73093d1839161c8de9c8e4c2ee415459fa2d067647fc3a062e70c7d9095f5c`.

Executed appended payload SHA-256: `3c532992117ec33c466b803b1cc9d40f18fec852acb1406a66f7dec83924e330`.

Retained control bundle SHA-256: `3e31a8ab820eb46273476bad216ff79419e68f0c8e0634236a79b63c971130b0`.

## 3. Execution and controls

One launch only: [run-3543bce2b0964910b0e0b88fff78ff7e](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e). Session b9cb6aa869614480a75cfd51ab8d4a6a. Execution began at 2026-11-16 06:56:54 EST and ended at 06:56:59 EST, exit code 1, without timeout. The log's generic 'Group startup failed' label wraps the explicit R24 control exception after readiness and two captured states; it was not a WebView initialization failure.

The plan has 64 deterministic states on R21's four-second -12/+12/-12 trajectory: every fourth original 60 Hz tick, with missing required anchors inserted. This is a sampled virtual replay, not a real-time cadence claim. Exact -12, -6, 0, +5.75 and +6.815 anchors are in the retained plan, within the 241-state cap.

| State | Virtual time | Yaw | Outcome |
| --- | --- | --- | --- |
| 0 | 0 ms | -12 | All three contexts controlled. Original/clone and ON-repeat deltas were zero in all measured raw, post and native regions. Anchor tracing passed. |
| 1 | 66.666667 ms | -11.2 | Left interior repeat failed. Other measured control groups passed. Host stopped before state 2. |

Applied unchanged gates: raw per-channel delta <= max(0.002, 1% of the larger channel magnitude); encoded OutputPass/native differences <= one encoded unit. No nonfinite samples were reported. The failed interior controls were:

| Left interior ON versus ON-repeat | Peak difference | Channels outside gate |
| --- | --- | --- |
| Actual pre-bloom raw lens | 0.00390625 linear | 10 |
| Encoded padded OutputPass | 2.085571289 encoded units | 11 |
| Native final RGBA8 RGB channels | 2 encoded units | 6 |

Original ON versus diagnostic ON still passed at state 1; its interior raw delta was zero and native delta zero. State identities and sampled source patches were unchanged, no source render was attempted inside the frozen comparisons, GL error was zero and context loss was false in all six records. These facts do not explain the repeat failure. Detailed tracing of the failed triplet was skipped. There was no rerun, tolerance relaxation or post-failure fixture modification.

The -6, 0, +5.75 and +6.815 anchors were not reached. Thus R7 and the full R22 anchor set were not validated. The replay cannot pass R23's reproducibility gate.

## 4. Quantitative observations and first divergent stages

### Controlled initial state only: yaw -12

Same-coordinate comparisons use all eight columns x3836..3843 or x6396..6403 in both contexts' overlapping guards. Native adjacent comparisons use physical x3839/3840 or x6399/6400 over the full requested row ranges. They are separate measurements.

| Initial join / mode | Peak same-coordinate raw RGB delta | Peak same-coordinate OutputPass delta, encoded units | Native adjacent rows >20 Rec.709 luma | Native adjacent peak luma |
| --- | --- | --- | --- | --- |
| Left/primary ON | 0.00048828125 | 0.124512 | 1 | 21.2086 |
| Left/primary OFF | 0 | 0 | 0 | 0 |
| Primary/right ON | 0 | 0 | 0 | 0 |
| Primary/right OFF | 0.000000953674 | 0 | 0 | 0 |

PROVEN: no sampled same-coordinate join difference exceeded its gate at state 0. The one adjacent left/primary alarm occurred at virtual y1833. That neighboring-pixel gradient is not evidence of a context discontinuity. No above-tolerance first divergent join stage was identified at this pose. This does not clear joins elsewhere in the aborted path.

PROVEN, bounded R22 corroboration: at the interior physical ray (3081,1019), incoming and deflected F16 traces agree between contexts. Deflected direction is approximately (0.464111,-0.212280,-0.859375). Left selects cube fallback because its nearest sector is angle-invalid; primary's offscreen probe selects its +42.006-degree sector, UV approximately (0.326660,0.306152).

| Interior -12 source probe | Left cube | Primary perspective sector |
| --- | --- | --- |
| Selected linear RGB | (0.879883,0.797363,0.670410) | (0.170532,0.155640,0.132080) |
| Raw lens RGB | (0.870605,0.789063,0.663086) | (0.168701,0.153931,0.130615) |
| Emission / transmittance | (0,0,0) / 1 | (0,0,0) / 1 |

Both contexts return the same cube sample. Cube/sector mean RGB ratio is 5.12307. Higher-order background attenuation is 0.989258. Left's trace agrees exactly with its actual full pre-bloom pixel. Its native final RGB is (229,228,226), matching the retained R22 control value. Primary has no actual output pixel at this offscreen location; do not present its probe as a displayed primary image.

For this initial interior ray, the first differing sampled value is source lookup, before lens compositing and bloom. This corroborates the existing source-representation problem at one anchor. It does not establish resolution-invariant radiance, complete R22 reproduction or motion consistency. The whole x3040..3839/y900..1179 interior ROI was captured and measured; its broad luminance/area summaries include disc and background content and are not galaxy-only feature-area estimates.

### Failed state: yaw -11.2

PROVEN: the first internal repeatability gate failure is pre-bloom raw output in the left interior ROI. Post/native differences follow. This is not proof of a production black-hole defect, a GPU defect or a source change.

UNKNOWN: the first cross-context divergence during the requested replay, behavior at the unvisited anchors, interior-feature motion stability, and whether a clean OFF panorama would isolate the observed moving failure. State-1 join numbers remain in the offline summary as unaccepted observations; they are not used for causal conclusions because the triplet is uncontrolled.

## 5. Evidence and limitations

All run evidence is preserved under the single run root:

- [Environment and initial state](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/metrics/r24-environment.json).
- [Execution manifest](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/r24-run.json), [planned states](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/r24-plan.json), and [progress/stop record](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/metrics/r24-progress.json).
- `metrics/r24-000-____DISPLAY1.json`, DISPLAY2 and DISPLAY3: controlled -12 captures and traces.
- [Failed left state](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/metrics/r24-001-____DISPLAY1.json), with corresponding primary/right files.
- [Offline numeric summary and file hashes](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/analysis/summary.json).
- [Native initial interior ON/OFF comparison](r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e/analysis/interior-000.png), inspected after capture.
- `logs` contains the readiness and explicit control-stop exception. Run-local dist, executable, WebView profile, temp and preparation hashes remain intact.

Lossless ON/OFF join readbacks survive for both captured states. Anchor interior ON/OFF buffers survive; nonanchor interior buffers were measured but serialized only as summaries. ON-repeat buffers were compared in memory and only their control aggregates serialized. Consequently the failed interior repeat's exact pixel coordinates, channel signs and independent delta recomputation are unavailable. The recorded failure is sufficient to enforce stopping, but not to localize its mechanism. Source fingerprints likewise do not certify every texel.

No B1 motion acceptance, scanout synchronization, performance, other-layout, single-monitor or owner visual acceptance was established. No production source, shader, installed state, owner data, Git history, branch or remote was changed. Final read-only state checks preserve both checkpoint HEADs and the unrelated work listed above.

## 6. One next action

Run a separately authorized developer-only repeatability isolation at the single failed pose, yaw -11.2, retaining original ON, diagnostic ON and ON-repeat full pre-bloom buffers plus lossless failed final pixels and state/source records. Establish why the unchanged-source repeat violates the existing gate before resuming a motion replay. Keep the same tolerances and production behavior. This action is recommended only; it was not executed.
