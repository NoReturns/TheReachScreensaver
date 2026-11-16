# Stage B1-R28 - shared-source frozen-pose proof

2026-11-16. **GO for further developer evaluation. B1 remains NO-GO.** The candidate removed the established representation mismatch on all 400 R7 rays. At +6.815 degrees, left/primary native rows above 20 luma fell from 59 to 3, and the known y1034 step fell from 47.269 to 1.928. The galaxy passed the independent full-density reference check at all three R22 anchors. All frozen-pose controls passed.

## Implementation and execution

Verified Screensaver `dev/2026-11-15-host-checkpoint` at `f614d42b470f851e319c7617069cedfa2ed3e0c5` and Universe `dev/2026-11-15-rendering-checkpoint` at `291b9fa608efc727df8a24e42201fe749ca7fa0e`. Read R27, R7, R21, R22 and R26 before preparing the fixture. Existing working-tree changes and evidence were retained. The maintained additions are:

- `development/r28_browser.js` implements the copied-bundle S3 selector, capture, repeat controls and traces.
- `development/r28_prepare.py` verifies the R20 control-2x payload and prepares the copied R24 host and payload. Only the copied `Application/ReachDeveloperApplication.cs` gets a proof entry point.
- `development/r28_run.ps1` stages the isolated proof and the missing -12-degree rectilinear visual reference.
- `development/r28_analyze.py` reduces retained native PNGs, half-float frames and trace buffers. This report is the only documentation addition.

The candidate binds the stable +42.0064175-degree S3 identity separately from the legacy sector list. For deflected rays with circular offset `-25 < d <= 35` degrees, it samples S3 at R27's perspective UV when valid and uses the existing cube on invalid UV. Outside that interval it uses legacy lookup. The left allocates one separate S3 target for the candidate at the first pose and reuses it at the remaining poses. Primary and right bind their existing S3. The existing base lookup, no-hole warp, tile-camera list, source density, cube, lens calculation and native post pipeline are preserved by the candidate.

The proof used one isolated cylindrical host session with four frozen poses, +6.815, -12, -6 and 0. Contexts ran serially at each pose. The group checked matching fixture scene/camera keys. The ordinary renderer populated the legacy sources and captured control output. Each candidate reused those bindings, with exactly one additional S3 scene draw on the left per pose. The fixture guarded other source refreshes and checked source binding state and sampled texture patches. GPU readbacks completed synchronously. The -12 production-path rectilinear reference was captured as the planned reference leg of the same proof. The other three production-path frames came from R13. All four baseline scene-state keys matched R28. Both host legs exited 0. [Proof manifest](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/r28-run.json), [production-path reference manifest index](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/baseline-comparison.json).

JavaScript and PowerShell syntax checks and the isolated developer publish passed. The build emitted the existing WindowsBase reference and DPI manifest warnings. The preparation manifest records SHA-256 identities for the retained control, appended payload and copied host source. Production source, installed state and Git history were preserved. [Preparation manifest](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/r28-preparation.json).

## Controls and allocation

**PROVEN in this test.** Twelve pose/context records passed. Full native outputs and measured raw and padded OutputPass regions passed the existing repeat gates. Raw tolerance was `max(0.002, 1% of the larger channel magnitude)` and encoded tolerance was one unit. The maximum native repeat difference was one unit in the first left control. All candidate repeat peaks were zero. Ordinary and instrumented ON outputs matched exactly in the corresponding offscreen probes. The actual padded RenderPass and OutputPass captures were evaluated separately from those probes. Geometry, bind state, sampled source contents and WebGL checks passed. These controls concern the four frozen states, and do not resolve R24/R26 replay instability.

| Resource | Control | Candidate |
| --- | --- | --- |
| Perspective targets, left/primary/right | 3/3/2 | 4/3/2 |
| Added target contract | None | 3244x2675 linear RGBA16F, depth, 2x MSAA |
| Added source work | None | One sector render and 14 scene draw calls per tested left pose |
| Nominal incremental storage | None | About 99.31 MiB resolved color plus modeled depth, about 298 MiB including 2x backing |

Framebuffer completeness and source dimensions were verified on the recorded layout. The nine-target nominal sector subtotal is about 2681 MiB. R20's measured comparison with the same additional target was approximately +333 MiB PID-attributed dedicated usage, from 4384 to 4717 MiB median. R28 measured allocations and draw calls. Live process-attributed VRAM, GPU frame time and sustained performance remain unmeasured in this proof. [R20 resource evidence](R20_STATIC_SOURCE_PARITY_VALIDATION.md), [R28 allocation and metric records](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/summary.json).

## R7 physical join proof at +6.815 degrees

**PROVEN.** The control reproduced the 400-ray disagreement. Incoming and deflected values were identical between contexts at half-float readback precision. Primary selected S3, while left selected the cube when S2 failed the angle check. Same-ray source RGB differed by up to 0.722534 and lens RGB by up to 0.720398. All 400 exceeded the linear comparison gate.

All three candidate contexts selected valid S3 on all 400 rays. The primary/right comparison uses the R7 coordinates evaluated offscreen in those contexts. Incoming rays, deflected rays, S3 identity, UV, sampled linear source RGB and lens RGB agreed exactly across all three traces at the retained precision. UV ranged from (0.378662,0.181519) to (0.641602,0.467041). The first demonstrated disagreement in the control was source selection. Candidate selection resolved it throughout the R7 strip.

| +6.815 measurement | Control | Candidate |
| --- | ---: | ---: |
| Left/primary native rows above 20 luma | 59 | 3 |
| Left/primary y1034 adjacent native luma step | 47.269 | 1.928 |
| Left/primary mean adjacent native luma step | 2.917 | 0.967 |
| Left/primary peak adjacent native luma step | 59.269 at y1030 | 38.132 at y1945 |
| Same-coordinate padded raw peak RGB delta / failing pixels | 0.720398 / 1337 | 0.000977 / 0 |
| Same-coordinate padded OutputPass peak delta in encoded units / failing pixels | 67.1118 / 1303 | 0.2490 / 0 |
| Primary/right native rows above 20 luma | 0 | 0 |

Native steps compare neighboring pixels, while the same-coordinate metrics compare rays in both padded guards. The three remaining native rows coexist with passing same-ray gates across the measured join strip. They do not demonstrate another source mismatch. The +6.815 peak changed location and individual residual rows were not separately classified. The pre-existing -6 caustic peak remained 107.212 with 60 native rows above 20, identical in control and candidate. The primary/right physical join remained at zero across all four frozen states.

## R22 interior preservation

**PROVEN at the reference points.** The candidate used valid S3 with exact left/primary agreement in rays, UV, source and lens RGB at all three points. Deflected rays matched the retained R22 directions. Relative error is computed as the difference in mean RGB divided by the independent reference mean, with R27's 7% limit.

| Yaw and virtual pixel | Candidate linear source RGB | Independent 324x324 perspective reference RGB | Mean error | Native control to candidate RGB |
| --- | --- | --- | ---: | --- |
| -12 (3081,1019) | 0.17029, 0.15552, 0.13196 | 0.17407, 0.15857, 0.13391 | 1.88% | (229,228,226) to (186,187,190) |
| -6 (3322,1023) | 0.10742, 0.09955, 0.08618 | 0.11035, 0.10211, 0.08813 | 2.48% | (228,227,225) to (177,179,184) |
| 0 (3566,1016) | 0.07172, 0.06726, 0.05908 | 0.07623, 0.07135, 0.06250 | 5.72% | (227,225,223) to (168,170,178) |

The native crops retain the thinner secondary galaxy confirmed by R22. All three native point values exactly match R22's source-correct result. Comparing the entire candidate left RGB images against the retained R20/R22 full native S3 images produced no pixels differing by more than one unit at any pose. Primary and right were pixel-identical to the current cylindrical control at all four poses. The left changed at thousands of pixels relative to the cube-bright control, consistent with the retained S3 appearance. No new interior regression was found against that reference in these frames. Owner preference and appearance during rotation remain open. [R22 reference samples](r22-review/traces.json), [full-frame comparison metrics](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/baseline-comparison.json).

## Review evidence and next action

- [Full-resolution native control, candidate and repeats for all three displays](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/captures). All PNGs retain native dimensions. The filenames identify pose index, physical display and variant.
- [R7 seam crop](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/seam-native.png) and galaxy crops at [-12](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/interior--12.png), [-6](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/interior--6.png) and [0](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/interior-0.png). These 1:1 crops were visually inspected.
- [Retained raw, post and per-ray trace records](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/metrics) and [offline summary](r28-runs/run-03acd813ad7840a18dd447c323c37ad2/analysis/summary.json). The production-path stills serve as the native visual baseline. Cross-projection pixels were excluded from numerical parity comparisons because the projections map them to different rays.

**UNKNOWN:** Exact angular-boundary and invalid-UV transitions beyond the sampled rays, source parity outside the S3 domain, the existing -6 and 0 padded post differences, motion and scanout behavior, and sustained GPU cost. The test covers the recorded layout only. The frozen-state evidence supports advancement of the candidate and leaves B1 at NO-GO.

**One next action.** Review the full native frames with the owner, concentrating on the corrected +6.815 join and the three source-correct galaxy views, before deciding whether to authorize a short targeted motion test.
