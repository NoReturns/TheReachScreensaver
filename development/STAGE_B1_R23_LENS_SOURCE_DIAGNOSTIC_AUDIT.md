# Stage B1-R23 - multi-monitor lensing and source consistency audit

Date: 2026-11-16. Audit only. Recommendation: GO for the single bounded diagnostic described below. No experiment was implemented or executed. B1 remains NO-GO; A2 remains open under the owner's stated acceptance boundary.

The useful next question is where matched physical rays first disagree during a short camera replay. A plain black-hole pass toggle cannot answer it reliably. R22 explains the interior galaxy brightness change at three audited directions, not every B1 discontinuity. Keep the accepted simulation and source policy unchanged while measuring the distinction.

## Verified repository state and evidence boundary

Read both local AGENTS.md files, Screensaver/BUILD_FROM_SOURCE.md and Universe/README.md before preparing this report. Read-only Git inspection found:

| Repository | Current branch | HEAD | Initial working tree |
| --- | --- | --- | --- |
| Screensaver | dev/2026-11-15-host-checkpoint | f614d42b470f851e319c7617069cedfa2ed3e0c5 | Clean |
| Universe | dev/2026-11-15-rendering-checkpoint | 291b9fa608efc727df8a24e42201fe749ca7fa0e | Existing deletion and untracked evidence, below |

Universe's existing changes were a deleted `ChatGPT Image Oct 11, 2026, 08_23_09 AM.png`, untracked `Preview/Spacecraft-Model-Pilot/live-captures/`, and untracked `development/cylindrical-panorama-phase2e/evidence/FILES.txt`, `phase2f/evidence/FILES.txt`, and `phase2g/evidence/FILES.txt`. They were preserved. No branch switching, Git writes, remote Git operations, builds, launches, installation, deployment or owner-data access was performed.

These are development checkpoints, not evidence of the installed screensaver's payload. The installed executable and selected dist were not inspected. `ReachWebApplication.FindDist()` can select an explicit REACH_WEB_DIST or packaged/sibling dist; source HEAD alone does not identify a deployed bundle.

Primary evidence examined:

- [R7 sector-source verification](STAGE_B1_R7_SECTOR_SOURCE_VERIFICATION.md), its runner, and the fixture's source-probe code.
- [R21 static-source visual gate](R21_STATIC_SOURCE_VISUAL_GATE.md), `r21_prepare.py`, review analysis and preserved bundle manifest.
- [R22 interior source truth](R22_INTERIOR_LENS_SOURCE_TRUTH.md), `r22_prepare.py`, `r22_browser.js`, `r22_run.ps1`, `r22-review/traces.json` and bundle manifest.
- [R10 motion coverage](STAGE_B1_R10_MOTION_SECTOR_COVERAGE.md), [R11 negative-yaw isolation](STAGE_B1_R11_NEGATIVE_YAW_ROOT_CAUSE.md), [R20 static-source validation](R20_STATIC_SOURCE_PARITY_VALIDATION.md), and [A2 historical gate](STAGE_A2_FINAL_ACCEPTANCE.md).

All four R21 copied-bundle hashes and both R22 hashes match their retained manifests. Recalculation from R22's condensed trace gives cube/sector mean RGB ratios 5.1264, 7.5786 and 10.5639, and same-density reference differences 1.92%, 2.54% and 6.07%, at yaw -12, -6 and 0 respectively. State-key equality is true for all three pairs. This checks retained evidence consistency; it is not a fresh GPU reproduction or a revalidation of every raw capture. Inspected the existing R22 yaw -6 source diagnostic image and R21 +5.750 full join image. No new motion video or physical presentation was observed.

The older A2 document allows controlled Stage B evaluation with limitations. It does not supersede the owner's current instruction that A2 remains open. Earlier report dates and earlier main/release HEADs are historical, not current checkout state.

## Rendering ownership and places equivalent rays can diverge

Paths below are relative to Universe unless prefixed Screensaver.

| Stage | Owning source and member | Relevant contract or divergence |
| --- | --- | --- |
| Physical windows and pose | Screensaver `Application/ReachWebApplication.cs`, `ReachWebMultiContext`, `ReachWebWindow`; `src/reach/ReachPanorama.ts`, `applyPanoramaView`, `ReachPanoramaSync`; `src/main.ts` frame update | Native physical rectangles become panorama offsets. Production perspective views use `setViewOffset`, sharing pose through sequenced messages. A follower takes the latest sequence; simultaneous scanout is not guaranteed. |
| Production output | `src/core/Engine.ts`, constructor and `render`; `src/render/BlackHolePass.ts`, `target`; `src/render/shaders/blackhole.frag`, `rayDir`, `background` | Default is rectilinear: scene RenderPass, BlackHolePass, bloom, OutputPass. Inverse/full projection matrices preserve asymmetric rays. Deflected background lookup is limited to that viewport's tDiffuse and returns black outside it. This is a different source-coverage contract from the developer cube path. |
| Developer selection | `src/reach/ReachDeveloperProjection.ts`, `readReachDeveloperProjection`; Screensaver `Program.cs`, `ReachDeveloperApplication.cs` | Cylindrical rendering needs developer build/bootstrap opt-in. R20/R21/R22 candidate modifications live in copied developer bundles, not the current production source policy. Ordinary application behavior is not promoted by these results. |
| Scene radiance | `src/render/GalaxySprites.ts`, `update`; `src/render/shaders/galaxy-cylindrical.vert`, `main`; `galaxy.frag`, `main` | Position, LOD, magnitude, projection differential, pixel ratio, point-size limits and raster footprint affect sprite output. The same scene does not imply resolution-invariant radiance. |
| Perspective sources | `src/reach/CylindricalGeometry.ts`, `sectorCenters`, `displaySectorCenters`; `CylindricalRenderer.ts:210`, `ensureSectors` | Global centers have 50-degree spacing and 35-degree horizontal half-width; each context selects only its padded direct-output set. It does not derive a conservative envelope of all lens-deflected directions. At the recorded layout sources are 3244x2675. Current source requests up to 4x MSAA; preserved R20-R22 bundles use 2x. |
| Cube fallback | `CylindricalRenderer.ts`, constructor and `renderFrame` at line 251 | Each context renders a 512-pixel-per-face half-float cube when blackHole.enabled. Perspective and cube scene renders use NoToneMapping and linear targets. Their angular rasters differ substantially while sprite uniforms are reused. Filtering, source raster phase and footprint can therefore change RGB even for one world direction. |
| Cylindrical rays and lookup | `src/reach/CylindricalLens.ts:7`, `rayDir`; line 28, `lookupDirection`; line 56, `cylindricalFragment` | Absolute desktop pixel centers reconstruct the output ray. Deflected lookup chooses nearest local sector with circular angle distance; invalid angle/UV falls back to cube after camera-to-world rotation. Two contexts can select different representations for the same deflected ray. Equal branch labels alone do not establish equal sector identity, UV or RGB. |
| Lens and post output | `blackhole.frag`, `main`; `CylindricalRenderer.renderFrame`, composer and crop | Geodesic/disc output is `col + trans * bg`, including higher-order-image dimming and strong/weak direction handoff. Then local padded bloom, OutputPass tone mapping/encoding and physical crop run. Local bloom sampling grids, finite guards and missing source coverage may disagree downstream even when selected center rays agree. |

The code default bloom guard is 128 physical pixels (`CylindricalGeometry.ts`). The audited native fixtures explicitly use 512 and native bloom. Neither a wider guard nor aligned bloom grids guarantees coverage of an arbitrarily deflected background ray. An offscreen source direction can lie beyond the whole visible desktop or behind the camera.

## Findings and confidence

**Proven within retained code/readback evidence:** R7's +6.815 probe gives identical deflected directions and cube values across contexts, but primary chooses +42.006-degree perspective data while left falls back to cube. Adding -107.994 to primary changes none of the 400 probed lens pixels. This rules out that proposed missing sector for that region, not all missing coverage.

**Proven within the three R22 samples:** the disappearing curved interior feature is the scene's spiral galaxy sprite. Sector and independent same-density source renders agree closely; cube greatly exaggerates the sampled brightness. Matched forced-cube and forced-sector results agree between contexts. Reported disc emission is zero and transmittance one there. This excludes disc emission or a different geodesic between contexts as the explanation at those samples. Higher-order-image dimming still accounts for the small source-to-lens reduction.

**Likely, supported by code and density sweeps:** reuse of raster-sized point footprints across incompatible angular densities drives the cube exaggeration. The independent reference itself dims when rendered at higher density. R22 establishes fidelity to the current full-density scene representation, not absolute astronomical radiance or universal sector/cube equivalence.

**Proven counterexample to a single brightness root cause:** R11's yaw -6 peak has identical same-coordinate lens output between contexts, black background on both adjacent rays, and a large disc/geodesic contribution change between x3839 and x3840. The unwrapped source direction changes steeply but continuously across the signed-angle wrap. A source-brightness correction cannot remove this peak. The exact disc crossing responsible was not instrumented; numerical and subpixel quality remain separate questions.

**Proven limits from R21:** the static source strongly reduces the positive-yaw failure, but +5.75 gradients persist and some residual source identities differ. The candidate already has its extra source at initialization. It does not allocate it when the feature enters the join. R22 resolves only part of R21's interior correctness question; it does not close motion, post-processing, other layouts or owner visual acceptance.

**Unknown:** how much of the owner's currently perceived motion discontinuity belongs to source selection, steep legitimate caustics, post-processing, or presentation timing. No new root cause is declared for that aggregate observation.

## Lensing on/off diagnostic assessment

Useful, with controls. In `CylindricalRenderer.renderFrame`, setting `blackHole.enabled=false` both skips cube refresh (line 269) and selects a different warp material (line 294). Skipping the ordinary production BlackHolePass likewise avoids the very off-viewport samples that can fail. A clean OFF frame cannot establish that ON has adequate background sources.

The generated cylindrical shader already supports `uBHEnabled<0.5`, returning `baseBackground(d)` before the lens calculation (`CylindricalLens.ts:74`). A disposable live-source material clone can use this path while renderer-level blackHole.enabled stays true. OFF bypasses deflection, disc emission and shadow together; it is a black-hole-effect bypass, not a gravity-only physical model retaining the same disc. Separate emission/transmittance/source traces are necessary to attribute ON-only differences.

Preserve the existing base contract: `baseBackground` uses min(uCount,4) and noncircular lookup; deflected `background` uses full count and circular lookup. Current control counts 3/3/2 fit the cap. Do not silently replace either lookup or assume this equivalence for larger source sets.

Render source targets once per replay state, then compare ON/OFF/ON-repeat using those same live textures and unchanged camera, matrices, scene, clocks, exposure, source dimensions, MSAA, physical rectangles, bloom, OutputPass and crop. R22 demonstrates why ordinary material cloning is insufficient: cloned texture objects initially yielded black. Share live source bindings and independently replace the clone's bypass uniform object. Renderer.renderFrame overwrites the live uBHEnabled to one, so a future fixture must evaluate the clone after source population rather than blindly setting that uniform before Engine.render.

Also probe ON's deflected directions directly in the frozen source textures, including directions absent from OFF's viewport. That companion measurement is essential: OFF checks direct panorama continuity; the probe checks the additional source domain ON actually consumes.

## Upstream November 11 comparison

Reviewed the [exact change](https://github.com/berkcomba/youreyesinspace/commit/87e57f74afba96c978d74305bae30a76d0ea0c27). Its changelog identifies v0.9.3 as November 11, 2026; the exact Git timestamp was not independently established. The supplied [Reddit reference](https://old.reddit.com/r/codex/comments/1xn0la7/i_built_a_black_hole_simulation_with_codex_uses/) was inaccessible and supplies no verified technical evidence here.

The [exact shader](https://raw.githubusercontent.com/berkcomba/youreyesinspace/87e57f74afba96c978d74305bae30a76d0ea0c27/src/render/shaders/blackhole.frag) solves disc-plane crossing angles analytically, evaluates the radial RK4 state there, and uses a crossing tangent for Doppler treatment. Local `blackhole.frag` instead detects height sign changes, refines the crossing, and uses an endpoint chord. Exact crossings are a useful later numerical candidate. Revised emission, filtering and opacity alter disc appearance and aliasing; they do not reconcile sector/cube radiance. Upstream's centered FOV/aspect rays and viewport-only background cannot replace our asymmetric matrices or cylindrical lookup. Its direct outgoing-direction sample also omits our accepted strong/weak direction handoff. None explains R22's emission-free sampled feature.

The [exact BlackHolePass](https://raw.githubusercontent.com/berkcomba/youreyesinspace/87e57f74afba96c978d74305bae30a76d0ea0c27/src/render/BlackHolePass.ts) anchors a disc reference in world space before camera transformation. Our reference is derived from camera-space axes, making world anchoring relevant to possible motion-dependent pattern rotation. Upstream also advances private flow state using frame delta and simulation rate. Independent display histories could diverge; adaptation would need shared authoritative phase. Its viewport/FOV pixel-angle estimate needs a physical cylindrical-ray footprint equivalent. Local target signatures and shader text-replacement anchors differ, so wholesale replacement risks silent contract loss as well as compilation failure. Defer flow, emission, gain and stellar changes during this diagnostic.

The [license at that revision](https://raw.githubusercontent.com/berkcomba/youreyesinspace/87e57f74afba96c978d74305bae30a76d0ea0c27/LICENSE) is AGPL-3.0-or-later; that license was not introduced by this commit. Copying newer code therefore also requires a separate integration decision. No upstream code is needed for the proposed diagnostic.

## Why motion can differ from a frozen match

At fixed focal, desktop and composition shift, yaw does not change `sectorCenters` or per-display allocations. It changes the deflected direction's selected sector, fallback branch, UV and raster phase. R21's stable target counts contradict allocation toggling as its observed cause. Actual composition-shift, FOV or resolution changes can alter those allocation inputs and remain outside its test.

Perspective sectors can disagree near overlapping projections because point sprites are raster approximations; the low-density cube can amplify the difference. A moving ray can cross those representation boundaries even with static allocations. Angular wrap, rounded source dimensions and filtering also require measured coordinates rather than visual inference.

There is no temporal accumulation pass in the inspected composer chain. Nonetheless material time, moving bodies, procedural phase, asynchronously prepared resources and follower sequence timing can differ between live frames. Production `main.ts:1455-1467` consumes the latest shared pose; it does not enforce simultaneous physical presentation. R21 matches virtual ticks with fixed material time 1234 and black-hole time 0, so it controls those variables but cannot clear live timing or animated-state failures. Bloom support also changes as a bright moving feature enters a finite guard; the first divergent intermediate must be measured.

## One recommended experiment: matched-source short yaw replay

GO for this diagnostic design only. Use the preserved R20 control-2x developer bundle as the sole source policy, R21's four-second -12 to +12 to -12 degree virtual-time trajectory, and R22's live-source tracing approach. Do not add the static sector candidate, alter source density, change lens equations, or import upstream code. This avoids another candidate-comparison campaign before identifying the failing stage.

Use at most 241 quantized 60 Hz virtual ticks, replayed deterministically rather than treating callback time as camera state. Add exact frozen anchors at -12, -6, 0, +5.75 and +6.815 where not already on that trajectory. At each tick, update the authoritative pose once, populate the existing sources once, then evaluate ON, bypass OFF and ON-repeat from those sources. Finish each state before advancing. This is a short motion-path diagnostic, not a real-time performance or scanout test. If full-cadence tracing exceeds a bounded capture budget, retain the output crops and restrict detailed traces to the named anchors and discrepant ticks; do not extend run duration.

Keep the recorded layout: left (0,0,3840,2160), primary (3840,720,2560,1440), right (6400,1080,1920,1080); virtual 8320x2160, shift 1216, focal approximately 2316.067, native bloom, guard 512, existing fixture seeds and clocks. Reuse the developer host's isolated payload/profile/temp/log/capture roots. No production journey is a fixture. Existing scripts require bounded developer-only adaptation for the bypass and right-join capture; no ready-made R23 flag is claimed.

Measure these together:

1. Native final join strips at x3839/3840 over y720..2159 and x6399/6400 over y1080..2159, with neighboring columns. Capture corresponding same-absolute-coordinate samples in both contexts' guards before bloom and after OutputPass. Adjacent pixels and identical rays are different comparisons.
2. The moving interior galaxy region, using a left ROI covering x3040..3839, y900..1179 and R22's three exact representative pixels. Record feature peak/area/trajectory in ON and its source identity/RGB. OFF need not contain a lensed feature at those locations. Reuse the same-density narrow reference only at the three anchors; do not launch another resolution sweep.
3. At anchors and first discrepant ticks, original/deflected rays, sector center/UV/validity, cube direction/RGB, selected source RGB, emission, transmittance, higher-order attenuation and raw lens RGB. Include unmodified ON probe parity before trusting diagnostic traces. Do not assume the strong-field R22 final-output hook covers weak-field early returns; mark untraced paths or cover them explicitly in a future trace clone.
4. Per-state pose, matrices, shader clocks, source binding identities and relevant source-patch hashes, dimensions/MSAA/counts, exposure and post settings. Confirm source targets are not refreshed between ON/OFF/ON-repeat. Retain lossless output and stage data, not video alone. Restore state and verify baseline after probing.

### Objective gates and interpretation

These are proposed diagnostic gates, not production image-quality tolerances. Require identical serialized state and source bindings within a triplet, no GL errors/context loss/readback overflow, ON-clone parity, and an unchanged-source ON-repeat. Proposed repeat bounds: linear per-channel delta no greater than max(0.002, 1% of the larger channel magnitude), final encoded per-channel delta no greater than 1. Calibrate against the unmodified repeat first; if it fails, reject the comparison as uncontrolled rather than relaxing thresholds to fit the hypothesis.

Flag same-coordinate cross-context linear differences above that bound. Retain R21's adjacent join alarm of more than 20 encoded Rec.709 luma units, recording count, peak and location. An adjacent alarm alone is not a discontinuity verdict. Track matching gradients inside each context and the same ray evaluated in both contexts.

| Result | What it establishes | What it does not establish |
| --- | --- | --- |
| OFF already differs before bloom at matched coordinates | A direct-source/projection/raster issue exists in that state; inspect identity/UV/RGB. | That lensing caused it, or that every ON error shares it. |
| OFF agrees, ON differs, and deflected source RGB differs | Lensing exposes inconsistent source coverage/representation outside the direct comparison domain. | An incorrect geodesic, a need to redesign the hole, or universal cube overbrightness. |
| Rays and selected source agree but ON raw lens differs | Source selection alone is insufficient; emission, attenuation and numerical path need isolation. | That upstream disc changes would repair it. If all traced terms agree, reject trace completeness first. |
| Raw same-ray output agrees but post output differs | The first divergence lies in bloom/output/crop coverage or sampling. | A source or lens-equation root cause. |
| Adjacent join is steep but same-ray context outputs agree | The gradient does not require a context boundary, as in R11's caustic control. | Acceptable motion aliasing or owner visual acceptance. |
| All measured stages agree | The bounded replay does not reproduce a context inconsistency. | Absence of live sequence lag, animated-state issues, translation defects, other-layout failures or scanout artifacts. |

Accept the experiment as informative only if the unmodified ON anchors reproduce the known positive-yaw source mismatch and R22's interior source relationship, controls pass, and each claimed cause is tied to a first divergent stage. If not, REVISE the fixture/evidence mapping before interpreting a clean OFF result. Unexpected interior suppression, source mutation, missing matched ticks or an untraced path makes the relevant conclusion unknown; it is not a renderer improvement.

The experiment has no repair acceptance gate and cannot make B1 GO. It deliberately excludes long certification, upstream changes, alternative layouts, allocation-policy repairs and performance claims. A genuine single-monitor and broader panoramic acceptance campaign remains future work if implementation is later proposed. Stop after this report for owner review.

## Audit validation and changes

Created only this report. Performed source/report inspection, retained R21/R22 bundle SHA-256 verification, R22 trace arithmetic and limited existing-image inspection. No fixture execution, native build, shader validation, GPU measurement or fresh visual acceptance is claimed. Final checks verify ASCII content, whitespace, repository state and that the report is the only new Screensaver path. Remaining risks are live timing, unmeasured source directions, finite post support, projection-dependent sprite radiance and the distinction between a legitimate caustic and an implementation discontinuity.
