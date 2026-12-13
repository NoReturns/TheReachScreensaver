# REACH-V18 Stage 02 - Panorama continuity and resource readiness

2026-12-13 | Isolated synthetic experiment | Owner/Aster review pending

**Recommendation.** Stage 03 population scalability testing is justified for pre-prepared representations, subject to review. The same 10,000 members crossed both joins without a detectable missing or doubled footprint at the tested resolution. A shared decision held the lower level until the last context had warmed its replacement. The delayed run also exposed a real limitation. Constructing and warming the replacement on the playback thread stretched one three-view frame interval to 44.3 ms. Keep preparation and steady rendering as separate measurements in any subsequent scaling test. Do not promote this scheduler to production.

## Local checkpoint and scope

- Starting host `2f4fe7ce5adcc7a473ecec03f5099a36ef214b9a`. Local checkpoint `2eeb0076944885e1430d0bea0ff3f62ffdbea1a6` records AUDIT-01, Aster technical acceptance of the audit and Stage 01 in the [roadmap](../REACH-DEVELOPMENT-ROADMAP.md), the accepted source, report, JSON verification records, media manifest and local exclusions. The staged inventory contained 21 files. The sole whitespace warning was an existing blank line with spaces in the accepted run.mjs at line 105, preserved verbatim.
- Rechecked Stage 01 assertions before checkpointing. The original 68-file inventory comprised six source/report files, 11 JSON records, 49 PNGs and two MP4s. All 51 local media files matched [media.sha256](../v18-stage01/media.sha256) after Stage 02. The audit SHA-256 remains `2D8E9575BFB97EFCEF21E2D7211BF3A305CC26B50CFA9BF3E367C2A0C1E52C01`.
- Universe `2ce7d86678619ae245ac5cf554a254aa6d0232ab` is clean. Installed metadata identifies V17.1 Local RC2. No native session, installation, journey access, production edit, route or timing change, broad suite or remote operation. The Planner captures remain untracked, nine files totaling 228,359 bytes.
- Stage 02 remains untracked under `development/v18-stage02/`. No staged changes. Review files are `panorama.js`, `run.mjs`, `baseline.ps1`, `encode.ps1`, `verify.py`, `verification.json`, `.gitignore` and this report. Generated media remain local under `media/`. Raw frames, diagnostics and private system inventories are under ignored `development/runs/v18-stage02-*`. Unique temporary Edge profiles were used. No Stage 02 commit.

## Visual review

[Continuous motion](media/panorama.mp4) shows pre-prepared playback above and deliberately delayed playback below. Cyan ticks outside the scene bracket both slice boundaries. Each panorama is 1536 x 384. Review the left junction at 1.73 s, right spiral at 6.70 s and left cloud crossing at 9.10 s. The path reverses at 10 s. The clip contains 601 frames at 30 fps. It exports fixed poses and does not convey measured callback stalls.

- Matched wide reference over stitched output for the [aggregate handoff](media/matched52.png), [sprite/cloud handoff](media/matched201.png) and [large cloud](media/matched273.png).
- [Both physical camera crossings](media/crossings.png), [normal versus delayed](media/handoffs.png), [forward versus reverse](media/reversal.png) and [restored transitions](media/restoration.png).
- [Deliberate failure control](media/negative.png) shows what happens when the right slice suppresses the selected sprite without a cloud. This failure was injected into the experiment only.

Sampled stills and decoded movie frames showed continuous boundaries, a softer delayed junction and the inclined spiral retained while its cloud was unavailable. The cloud remains granular. Owner visual approval is outstanding.

## Architecture

`run.mjs` serves a loopback-only test page to headless Edge with a private debugging pipe. It extracts the accepted Stage 01 population, grid, sprite batch and cloud functions into an in-memory module. This depends on the checkpoint's source boundaries. It also loads the current Universe TypeScript implementations of parseReachPanorama and applyPanoramaView from `src/reach/ReachPanorama.ts`. No production protocol or app bootstrap runs.

`panorama.js` View constructs separate WebGL contexts. The centre slice is primary. Three adjacent 512 x 384 rectangles share a 1536 x 384 virtual desktop, 45 degree vertical FOV and unit pixel ratio. Each context receives the same eye, camera axes, full-height focal length, projection shift, exposure, decision and sequence step. The renderer extends each horizontal viewport by 192 px on both sides and crops once by exact texel lookup. Each displayed pixel belongs to one slice. The reference uses a fourth wide context for comparisons only. Benchmarks render either one or three contexts.

- **Identity.** Each independent generation reproduced fingerprint 1237305066 over IDs, positions, bases, shape and light. The Stage 01 checks enforce one cell per member, 4,717 occupied cells and half-open ownership. All contexts retain the same 10,000-member population. No local view chooses its own population.
- **Spatial weights.** pose supplies camera translation and a common off-axis shift. decision derives the ID 0 projected radius from 18,000 pc times the full focal length divided by camera-space depth. A 0.56-1.85 px smooth transition controls aggregate versus individual light. Each member's projected radius drives the inherited Gaussian-to-analytic profile over 1.5-5 px. Both use one shader and buffer, so there is no separate sprite loading event. ID 0 hands off over 36-88 px to the 150,000-sample cloud. Weights are complementary. The selected galaxy is a regional scale proxy. This does not demonstrate independent cell streaming.
- **Readiness.** Gate.advance postpones actual per-context batch construction, compilation, upload and first draw until scheduled ticks. The last ready tick starts a shared 22-step smooth cap on the pose weight. The cloud cap cannot exceed the member weight. The schedule and ramp are diagnostic simulation steps, independent of slice framing. At the same pose after readiness settles, weights depend only on projected size. In a pending transition exact restoration also requires readiness state.
- **Synchronization boundary.** All contexts run sequentially on one JS thread. The gate awaits preparation before submitting that step. This tests a common decision and unavailable resources, without simulating independent event loops, lost messages, GPU presentation barriers or native window transport. Production BroadcastChannel synchronization is unchanged.

## Focused validation

[Verification records](verification.json) include measured series summaries, resource timings, injected failures, disposal counts and media hashes. `verify.py` independently checks the saved raw traces, stills and decoded movie against the JPEG inputs.

| Check | Result |
|---|---|
| Full-path comparisons | 601 normal and 601 delayed stitched frames versus equivalent wide frames, identical readiness and pose per comparison. Maximum absolute channel error 1/255 over the full image and both 32 px seam bands. Worst mean maximum-channel error 0.000757 code levels globally and 0.003012 at seams. No error above 8. |
| Projection and weights | Maximum target projection residual below 5e-13 px. No measured eye, member or detail weight divergence. Same exposure and fragment response in every view. No seam loss or double contribution detected above rounding error. |
| Spatial checks | 40 positive probes including six stationary repeats, a mirrored transverse bearing with intermediate reversal, and fixed-depth translations at x 490, 510, 512, 514, 538, 1000, 1022, 1024, 1026 and 1048. All within one code level. Camera movement alone crossed both seams with the same cloud weight. |
| Reversal | All 300 pre-prepared symmetric RGB fingerprint pairs matched. During the delayed run, 187 pairs with identical effective state matched. The other 113 pairs had different readiness and different images. On return, resources had become available. All 488 equal-state normal/delayed frames matched. |
| Active restoration | Recreated all three slice contexts and reconstructed pose and elapsed gate steps for ticks 72 and 210. Both decoded images matched the original delayed exports exactly, including the wide reference. No journey checkpoint or process restart was exercised. |
| Cancellation | Reversed while the right follower was waiting at both handoffs. The epoch check rejected the unstarted late job. Releasing the two prepared copies reduced each early context from three to two geometries for members and four to three for cloud. Fallback rendering remained aligned. Already running GPU compilation was not interrupted. |
| Cleanup | All tracked geometry, texture and program counts fell to zero after disposal in the six benchmarks, exports and focused runs. Contexts were then released. This does not prove driver reclamation or exclude long-run leaks. |

Members became ready at primary tick 9, right tick 13 and left tick 61. The gate held the entire aggregate field through 61. At tick 72 the delayed member weight was 0.50 versus 0.692 pre-prepared. Clouds became ready at primary 139, left 144 and right 199. At tick 198 the normal cloud weight was 0.582 and the delayed one was zero. The delayed target remained a sprite. At tick 210 the delayed cloud weight was 0.50 versus 0.865. The maximum adjacent change of the background-subtracted green sum was 3.30% in either sequence. This quantity includes camera motion and does not measure individual photometry.

## Abrupt appearance investigation

The owner's accelerated-journey observation remains **unconfirmed in production**.

1. The intentionally broken right follower applied the requested fade before its cloud existed. Against the held-sprite reference, 11,506 pixels differed by more than eight levels, with a peak channel error of 195 and seam peak of 153. This reproduces a credible mechanism for disappearance and subsequent reappearance. Guarded delayed playback did not reproduce it.
2. Even with zero overscan, isolated offsets x 507 and 1029 retained the overlapping large sprite on this ANGLE/D3D11 setup. Peak error was one level. Centre clipping was not demonstrated here. Other devices, point limits and aspect ratios remain open.
3. Sampling every eighth pose instead of every pose matched all 38 common green-channel fingerprints. The 95th percentile of mean adjacent absolute green change increased from 8.21 to 11.39 levels. Peak counts of pixels changing by more than 64 levels increased from 22,835 to 36,762. Skipping intermediate views makes changes more abrupt even with correct detail selection. This is a spatial stride experiment, not a replay of an installed accelerated journey.

## Measured performance

NVIDIA GeForce RTX 4080 SUPER via Edge ANGLE D3D11. Ordinary desktop retained. Immediately before benchmarking, 265 processes, 64 GiB installed RAM, 43,185 MiB available, 21.85 GiB committed of 70.38 GiB, 17.45 MiB compression working set, CPU 3.6%, one page input and one page read per second, zero page outputs. Afterward 43,200 MiB available and 21.76 GiB committed. Per-adapter dedicated/shared memory and engine counters are in private snapshots. These spot readings cannot isolate application pressure or background drift.

Each pass used 601 requestAnimationFrame steps without capture, on a fresh page. All tuples are p50/p95/p99/max in ms. CPU submission sums draw calls across views and excludes the preparation wait. GPU elapsed queries are pooled per context with no reported disjoint. They cannot be summed into physical presentation time.

| Pass | Callback interval | CPU submission | GPU per context |
|---|---|---|---|
| Wide A | 5.6/5.6/5.7/5.7 | 0.1/0.2/0.2/0.3 | 0.087/2.80/6.01/22.48 |
| Three A | 5.6/5.7/5.7/6.1 | 0.1/0.2/0.3/0.5 | 0.070/2.06/3.26/6.48 |
| Three B | 5.6/5.7/5.7/6.0 | 0.1/0.2/0.3/0.5 | 0.172/1.39/2.74/3.68 |
| Wide B | 5.6/5.6/5.7/5.8 | 0.1/0.2/0.2/0.6 | 0.496/7.29/10.59/11.94 |
| Wide delayed | 5.6/5.7/5.7/61.2 | 0.1/0.2/0.2/0.7 | 0.089/6.99/11.73/39.75 |
| Three delayed | 5.6/5.6/11.7/44.3 | 0.1/0.3/0.4/0.6 | 0.079/1.18/2.76/4.04 |

Actual callback-entry wall gaps peaked at 7.5 ms pre-prepared, 64.9 ms wide delayed and 45.6 ms three delayed. The last case follows tick 139, when primary cloud preparation took 27.6 ms construction, 11.3 ms compile and 6.3 ms first use. The wide case follows tick 199 with 27.1, 12.1 and 25.5 ms respectively. First use deliberately includes a synchronization readback. The ordered three-view submission start spread peaked at 0.4 ms pre-prepared and 0.5 ms delayed. Pose skew was zero by construction. Driver variance, sequential submissions and two ready passes plus one delayed pass per configuration preclude a throughput ranking or native certification.

Across 12 benchmark contexts, population plus grid generation took 9.7-17.3 ms. Median construction/compile/first-use times were 2.45/23.1/3.9 ms for aggregate, 3.4/11.55/3.15 ms for members and 25.55/11.2/6.6 ms for cloud. Compilation covers the current scene and initial output pass as applicable. Each context submits two draws including output for a single active batch, three during overlap or cloud playback. Together three contexts submit six or nine.

**Allocation estimates.** Measured CPU attribute lengths per complete context were 396,228 aggregate, 720,000 members and 4,200,000 cloud bytes. Assuming a separate GPU copy, geometry totals 5,316,228 bytes wide or 15,948,684 across three contexts. One RGBA16F target costs an estimated 5,898,240 bytes wide or 2,752,512 per slice including horizontal padding. Combined geometry plus target estimates are 11,214,468 bytes wide or 24,206,220 across three. Excludes JS structures, browser canvases, driver overhead, staging and programs. No direct VRAM residency or native WebView2 tree measurements.

## Reproduction and decision

Use Node 24 and the sibling Universe dependencies. From this folder run `./baseline.ps1 -Label beforeBench`, `node run.mjs bench`, `./baseline.ps1 -Label afterBench`, `node run.mjs tests` and `node run.mjs motion` serially. The runner writes fixed names in ignored run folders. Preserve existing evidence before a repeat. `./encode.ps1 -Encoder <FFmpeg executable>` refuses to overwrite the movie. `python verify.py` requires NumPy and OpenCV and regenerates the review sheets and verification summary. The evidence used the temporary Stage 01 encoder. All 601 encoded frame pairs decoded, maximum mean absolute error 1.315 levels rounded up against the source JPEGs.

A future scaling experiment should hold the panorama path and visual scale fixed, vary resident and submitted counts separately and retain the late-preparation case as a stress control. The evidence supports investigating population cost. It does not justify a new spatial framework, production synchronization change, installed playback fix or artistic acceptance. **Stop for owner/Aster review before Stage 02 commit or Stage 03 work.**
