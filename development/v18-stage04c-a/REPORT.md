# REACH V18 Stage 04C-A | Observed context and prepared rendering

13 December 2026. Aster granted technical acceptance for isolated artistic development. Independent review confirmed all 30 media hashes, 13 benchmark records, 91 panorama comparisons and the sampled brightness deviations.

## Decision

The accepted preference is **individual galaxies for the entire 21,104-source region and for the conservatively selected surroundings** on the fixed B path. Use the existing 6 Mpc grid to select whole cells before playback. Use one photometric rule across the union. This gives real positions, visibly richer peripheral groups and two draws per slice including the composite. It exceeds the Stage 03 starting budget, particularly in the middle view.

Retain selected aggregates for lower-cost comparison and the density-off treatment for artistic comparison. The selected populations depend on the existing Concept B camera path. Recalculate the per-slice selections and their union for any revised path before using them.

[Switch between treatments](compare.html) at 10, 200 and 470 s. Open locally, switch with Space and use 1:1 for detail. The [approach](media/board-10.png), [drift](media/board-200.png) and [late](media/board-470.png) boards show identical pixel crops. The original panoramas are lossless. Start with the [04B proposal](media/proposal-200.png), [selected cells](media/grid-200.png), [selected individuals](media/all-200.png) and [density gain off](media/neutral-200.png).

**Local research and review only.** SDSS-III DR8 via astroML. [04A provenance and restrictions](../v18-stage04a/REPORT.md) apply. No distribution or release approval. Keep tables, row records, generated packs, imagery and private measurements out of Git. The local checkpoint 3fa75e3 records the provisional B selection, source and documentation. All five 04A and fifteen 04B review hashes matched. At assessment time 04A acceptance was recorded but its files were untracked. Separate local checkpoint 0c3d940 now preserves the permitted 04A files. No production changes.

## What the images show

The flanks in B contain little of the original regional cut. At 200 s the proposal fills some gaps but suppresses surrounding groups. The coarse cells often read as solitary soft points. Resolving only the nearest cells leaves much of this effect. Individual sources reveal distinct small groups and gaps, particularly on the left. The centre stays visibly denser even with density gain off. The latter treatment also lifts many faint points and crowds the centre. These are visual judgments for owner review.

Mean green levels above the measured background of 2, by 1920-pixel slice at 200 s, in 8-bit display units. This measures presentation, not physical flux or wall membership.

| Treatment | Left | Centre | Right |
| --- | ---: | ---: | ---: |
| Existing B | 0.42 | 6.44 | 0.63 |
| Region members | 0.46 | 6.84 | 0.74 |
| Existing B plus proposed context | 1.48 | 9.58 | 1.24 |
| Region members plus proposed context | 1.52 | 9.97 | 1.35 |
| Joint treatment, cells | 1.93 | 11.61 | 1.67 |
| Joint treatment, near members | 1.94 | 11.82 | 1.67 |
| Joint treatment, selected members | 3.27 | 14.14 | 2.24 |
| Selected members, density gain off | 5.53 | 22.54 | 3.42 |

The proposal uses constant environment 0.55, tier fade 0.4 and tightness 0.004 for all surrounding aggregates. Fade acts after peak compression. It cannot be interpreted as a physical luminosity ratio. The joint variant uses weight 1 and recomputes B's 5 Mpc neighbours and radial trend on all 153,806 unique objects. This also changes regional environment values. The comparison changes both fade and environment together. Cell colours and environments are separately luminosity weighted, so even equal settings approximate member light.

Keep Concept B's shared illustrative response for comparison, including its density dependence. Use the density-off variant as the scientific contrast check. Avoid a wall-specific boost, a box-dependent dimmer or invented structure at survey limits. The selection box and survey footprint still truncate the field. No inference of real voids or physical wall contrast follows from these images. The existing clipped luminosity, softened distance response, colour mapping, procedural morphology and enlarged discs remain illustrative.

## Geometry and residency

Proven by code and focused checks in [prepare.py](prepare.py), [trial.js](trial.js) and the original [04B renderer](../v18-stage04b/scenic.js).

- The original load retains 9,998 members, 3,799 coarse counterparts and 9,726 permanent outer cells for 11,106 sources. Of the latter cells 8,655 are singletons. B uses full member weight throughout sampled playback. Replacing both aggregate layers adds 1,380 submitted points per view but removes 2,419 resident records. The local region payload drops from 1,317,304 to 1,181,824 bytes. The full position hash and all 9,998 shared member records match.
- The same pinned tables and 04B selection yield 132,702 distinct additional observations after excluding regional IDs. There are 52,056 occupied cells, 27,126 with multiple sources. The proposal pack is 2,915,152 bytes including header. No individual is moved. Aggregates stand at luminosity centroids. They are display proxies.
- For each 2 s interval use the midpoint pose, a cell sphere of 5.197 Mpc, a spline speed bound of 0.3 Mpc/s per curve plus the exact maximum approach offset change. Bound changes of view direction and horizontal right by their tangent cone chords. Their sum bounds up-vector change. Inflate frustum planes by translation, sphere radius and angular error times range. Include 192 px overscan on each horizontal side. Retain every intersecting cell for the entire path. No per-frame swaps or count truncation. These bounds depend on the specific B control points, path duration, projection and slice geometry.
- Left, centre and right retain 14,848, 32,805 and 9,885 cells respectively. Their union is 35,741 cells covering 96,592 sources. The selected member lists contain 48,986, 89,669 and 21,740 context records. Overlap across slices is intentional. The three separate context files total 8.98 MB versus 7.43 MB for the unfiltered member file. Selection saves per-view residency, with duplicated storage in this fixture. A shared source plus slice indices is an option if package size later matters.
- Lower-cost fallback uses the same selection with whole cells resolved when their conservative path distance is under 100 Mpc. This illustrative cutoff resolves 21,666 distinct context galaxies. It still loses much distant grouping. The fully aggregated selected variant is the smallest tested context option. No new spatial framework is justified.

## Measurements

Ordinary desktop, separate temporary headless Edge profiles, NVIDIA RTX 4080 SUPER via ANGLE D3D11. Each run uses three sequential WebGL contexts, 1920 x 1080 visible per slice. Each has a 2304 x 1080 half-float target, 59.72 MB total before other buffers. The shared JS region is decoded once per trial and geometry is allocated per view. No native host, WebView2 or coefficient buffer is involved.

Rows give total submissions over the three views, geometry attribute bytes in decimal MB, wall ms through fetch, SHA verification, decode, construction, compilation and first synchronized draw, then synchronized three-view p50 and p95 ms. Last columns are sampled playback peaks for Edge tree private commit and private working set in MB. Ranges span separate runs. They are descriptive.

| Case | Points | Attributes | Ready | p50 | p95 | Private | Private WS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Control | 59,172 | 6.98 | 218-220 | 1.50-2.05 | 2.10-2.90 | 791 | 376 |
| Region only | 63,312 | 5.82 | 196-197 | 1.40 | 1.81-1.90 | 755-790 | 344-374 |
| 04B proposal | 215,340 | 23.22 | 348 | 1.80 | 2.40 | 912 | 480 |
| Members plus subdued cells | 219,480 | 22.07 | 334 | 1.70 | 1.91 | 920 | 485 |
| Equal cells | 219,480 | 22.07 | 312 | 2.05 | 2.50 | 919 | 484 |
| Selected cells | 120,850 | 11.81 | 271-286 | 1.60-2.60 | 2.00-3.60 | 854-859 | 443-444 |
| Near members | 146,321 | 14.01 | 291 | 1.70 | 2.10 | 893 | 465 |
| Selected members | 223,707 | 20.58 | 392-482 | 1.80-2.00 | 2.11-3.00 | 970-991 | 539-552 |
| Density gain off | 223,707 | 20.58 | 360 | 2.80 | 3.70 | 969 | 542 |

[Results and media checksums](results.json) record each run. Timing arrays are p50, p95, p99 and max. Each trial used 180 prepared animation callbacks and 120 separate timed submissions with one blocking pixel read per view after all draws. Poses span 480 s on an accelerated sample schedule. Callback gaps had p95 at most 5.71 ms and maximum 7.5 ms. No 33.3 ms crossing in these short prepared samples. Timings include scheduling and synchronization. Run variation prevents a general speedup claim. These samples cannot establish GPU-only duration, native cadence, full-length motion or presentation latency.

Offline derivation took about 1.2 s plus 0.5 s for selection and writing variants. The all-member case added about 179-200 MB sampled private commit over the measured control. Marked JS heap reached about 151 MB during preparation and 161 MB at play end versus 34 and 38 MB for control. These are snapshots, not allocation maxima. The central slice reaches 110,773 records. This is a meaningful preparation cost even though prepared drawing fits. Avoid building these objects on a live frame. Existing preparation blockers remain open.

Private counters cover the browser, GPU, renderer and helper processes. Shared working sets were recorded per process and never added together. Before and after snapshots span 287-299 processes, 68.72 GB installed, 65.91 GB usable, 38,394-39,156 MiB available, 27.51-29.92 GB committed against 75.57 GB, compression working set about 20 MB, CPU 0.45-25.04%, dedicated GPU 2.24-3.51 GB and shared GPU 0.15-0.27 GB. System drift exceeds the incremental costs. Playback samples had at least 37,926 MiB available, at most 433 pages in/s and no sampled page output. A post-control snapshot reached 94,660 pages in/s, cause unknown. The first control missed playback process sampling and was repeated. Sampling is sparse and does not rule out transient pressure. Capture and wide reference construction occur after playback. Close-phase private peaks up to 1.85 GB include that work and delayed reclamation. All renderer resource counters returned to zero on disposal.

## Continuity and brightness

Across 13 runs and seven poses each (0, 10, 30, 90, 200, 470, 480 s), wide versus three slices differed by at most one 8-bit level globally and within 32 px of either join. The renderer checked identical pose and member weight. Grid used the complete 52,056-cell wide reference. The repeated selected-member test used all 153,806 individual sources in the wide reference. The initial member, neutral and hybrid checks used the selected union. Comparing selected and complete tiled cells directly at the three saved poses changed 456, 447 and 158 colour components respectively by at most one level. This is representative virtual continuity.

[Handoff probes](handoff.json) reproduce the separate 04B extended approach using its original 3840 x 720 for A and C and 5760 x 1080 for B. The reference forces resident members while permanent outer cells stay unchanged. The metric is mean encoded green including background. It is neither integrated physical luminosity nor a pixel error bound.

At sample 12, about 460 Mpc, A's member weight is 0.42045. Mean green rises from 4.06732 to 4.32964 (+6.4496%). B reaches +3.9915% and C +3.5098%. In A, pixels above green 3 rise from 83,422 to 103,726 while those above 200 fall from 2,541 to 2,265. The broader coarse footprint distributes light over more pixels. In scenic.js layer, squared draw radius adds 2.7 times squared projected RMS spread times tightness. Core intensity divides by that area before nonlinear peak compression. View then applies nonlinear exposure to the summed field. Preserving source light and complementary fade cannot preserve the displayed mean. Blending at separate centroid and member locations also changes overlap.

Holding the same pose, fade, source light and exposure, setting just coarse tightness to 0.12 changes A's error to -1.1979%, and zero gives -3.2897%. This isolates the spread response as a driver of the positive excess. The residual includes grouping and nonlinear response, whose individual shares are unresolved. A universal exposure or radius adjustment is unjustified.

For B use regional members throughout. This removes the transition. If both tiers are already prepared on an extended comparison, limiting coarse weight to 0.1 times its original value kept absolute mean deviation under 0.91% across 27 sampled cases. This diagnostic requires both tiers and cannot solve a coarse-only start. No change to 04B or live handoff is proposed.

## Reproduction and boundary

From this folder with the local 04A and 04B inputs, sibling Universe dependencies, Node 24, Python with NumPy and OpenCV, PowerShell and Edge, run `python prepare.py`, `./measure.ps1`, then `python review.py`. The harness reuses checkpoint source sections in memory. It depends on their current boundaries. Raw measurements stay in ignored local folders and 04ca-prefixed baseline files under development/runs/v18-stage03-private. The first selected-member comparison used the union before the complete wide reference was added. Reproduction uses the stronger reference.

Live preparation blockers, native performance certification, redistribution clearance and the general aggregate-to-member handoff remain open. The checkpoint closes the isolated assessment only. No camera redesign, destination selection, production edits, installation, native fullscreen, broad regression or remote write.
