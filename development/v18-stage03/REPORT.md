# REACH V18 Stage 03 | Scenic galaxy budgets

13 December 2026. Isolated synthetic filament. Owner and Aster review pending.

## Decision

Use 10,000 resident members per context as the starting scenic budget for both one wide and three virtual views. Allow a regional source of up to 100,000 where coarse views and selected subsets justify it. Keep one detailed galaxy. Stop here. A full 100,000 was playable once prepared in this test, but constructing its population and grid blocked for 94 to 133 ms per context and its central filament lost contrast at the accepted exposure. Those limits arrive well before a need to test a million. No memory emergency triggered this stop.

Proceed to a bounded Stage 04 scientific data and structure pilot after review. Require stable source identifiers, membership and flux accounting, offline spatial grouping, an HDD-friendly sequential load trial and a matched visual test at the same exposure. Resolve live preparation stalls before production integration. No evidence here requires an octree, workers or a general streaming engine.

## Provenance and method

Local checkpoint de4acb66c49e3e88e519ec8c204af36864bc82ad records the roadmap acceptance and eight Stage 02 files including its verification record. Checked Stage 02 evidence including nine media hashes before checkpoint. Stage 01 parent 2eeb0076944885e1430d0bea0ff3f62ffdbea1a6. Universe 2ce7d86678619ae245ac5cf554a254aa6d0232ab. Media remain local, private diagnostic files stay under ignored development/runs. No changes to either accepted fixture, deployment, owner settings, route, scheduler or production rendering.

run.mjs serves only local dependencies to a temporary headless Edge profile. It adapts Stage 01 fixture.js and Stage 02 panorama.js in memory and imports the same Universe models, shaders and panorama math. These source slices depend on the checkpoint. Recheck boundaries if those files change.

- population.js keeps sourceId for the sprite seed and a dense index for cell ownership. The 100 and 1,000 sets sample nested strata of the original 10,000 with deterministic offsets to avoid aliasing the ten-member junction cycle. Their build time includes generating the parent. Superseded regular-stride trials are excluded. The accepted 10,000 hash is 1237305066 with 4,717 cells. For 100,000 the first block stays intact and nine more seeds through 1810 use the same region, omitting their extra target. Hash 3358974702 and 18,731 cells. Only ID 0 receives the fixed 150,000-sample cloud.
- Each context owns the full catalogue and batches. Same 45 degree vertical field, common pose and projected-size weights across 1536 x 384 wide or three sequential 512 x 384 slices with 192 px horizontal guards per edge. Aggregate/member and selected sprite/cloud ramps use projected radii 0.56 to 1.85 and 36 to 88 pixels. Individual points and sprites share a shader with a 1.5 to 5 pixel blend. Shared readiness retains complementary weights.
- budget.js prepareGrid and selection use the existing rotated 210 kpc cells. The plane test includes actual member offsets, near/far depth, maximum member radius or 1.65 times aggregate radius, a 1.07 factor and four extra pixels. Reusable 32-bit indices submit whole intersecting cells per view. There is no count cutoff. Full submission bypasses indices. Both pay the same residency cost in this comparison. The separate compact test replaces member geometry at one pose only.
- measure runs four prepared passes in full/grid/grid/full order, second half in reverse, sampling every fourth tick through 600. Each method has 302 path callbacks plus 26 per fixed case. Each fixed case also has 12 alternating blocking draws per method including one-pixel readback per context. There are 1,020 timed callbacks per size and view configuration. Image export is separate.
- Fixed poses are overview 0, aggregate blend 52, approach 146, cloud blend 201 and detail 273. At 146 the point control sets radii to zero. Sparse, original and dense use 0.45, 1 and 2.6 times radius with target unchanged. This isolates footprint changes at constant population and centres, though shader mix changes too. Varying population alone at fixed region also changes density.

[Complete 144-row comparisons](comparisons.csv) and [verification, builds, stress and memory](verification.json) report p50, p95, p99 and maximum in ms for repeated timings. Small fixed-case tails are descriptive only. Interval uses animation timestamps, wall uses actual callback entry gaps, work includes JS instrumentation and selection, cpu times view draws, sync includes blocking completion. GPU elapsed queries pool individual contexts and can include scheduling noise. They cannot establish display latency or be added across percentiles. Draws, vertices and submitted counts sum duplicate context work including cloud vertices where enabled. Path coverage fields are empty because the pose varies.

Centres count underlying projected centres. Visible estimates count intersecting member squares, with points and sprites at either end of the blend and the rest intermediate. Aggregates and cloud samples are separate. metrics clips estimated squares to the final output, counts their union as coverage and divides summed area by union for overdraw. These proxies omit guard pixels, fragment discard, taper and actual brightness. They are not measured shaded fragments.

## Prepared results

Each pair is full then grid. Times in ms. Private is sampled peak Edge tree private MB for the shared run. Ready includes validation, renderer creation, compilation, first use and index priming.

| Members | Views | Median submitted members on path | JS work p95 | GPU per context p95 | Max wall | Ready ms | Private MB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 1 | 100 / 11 | .2 / .2 | 5.17 / 4.77 | 7.3 / 7.4 | 260 | 629 |
| 100 | 3 | 300 / 13 | .3 / .3 | 1.56 / 2.36 | 7.2 / 7.4 | 299 | 693 |
| 1,000 | 1 | 1000 / 125 | .2 / .2 | 5.13 / 3.49 | 7 / 5.7 | 280 | 630 |
| 1,000 | 3 | 3000 / 171 | .4 / .4 | 1.29 / 2.20 | 5.9 / 7.4 | 302 | 699 |
| 10,000 | 1 | 10000 / 1470 | .2 / .3 | 5.62 / 3.57 | 7.8 / 6.6 | 254 | 633 |
| 10,000 | 3 | 30000 / 2300 | .4 / .7 | 2.38 / .48 | 7.3 / 5.8 | 421 | 751 |
| 100,000 | 1 | 100000 / 16204 | .2 / .6 | 5.32 / 3.55 | 7.5 / 6.4 | 553 | 838 |
| 100,000 | 3 | 300000 / 27299 | .4 / 1.4 | 1.61 / .31 | 7 / 6 | 1229 | 1135 |

All path wall medians were 5.6 ms and p95 values 5.7 ms. Callback pacing masks much of the cost. No prepared sample exceeded the 33.3 ms reference. This is a short virtual test at modest resolution with sequential contexts, without native presentation or the rest of the voyage.

The grid materially cuts submissions. At 100,000 in three views it spends 1.2 ms p95 selecting. At original approach size, 300,000 submissions fall to 26,224 but synchronized medians change only from 2.00 to 1.95 ms. Dense stays 2.15, overview increases 1.30 to 1.95, blend increases 2.40 to 2.75 and cloud handoff decreases 3.20 to 2.70. No general frame speedup is established. Keep full submission available for small populations and broad views.

At 100,000 wide, full submission rises from 0.95 ms synchronized at original size to 1.80 dense, grid from 1.10 to 1.65. The same 14,110 centres yield estimated coverage/overdraw of 20.7%/1.65 for points, 32.3%/1.81 sparse, 60.4%/2.54 original and 97.8%/8.62 dense. Original includes 14,272 visible footprints and 1,684 resolved. Aggregate blend reaches 15.57 times overlap. Coverage and shader work matter even when vertex count is fixed. A unique GPU bottleneck cannot be isolated. Preparation is the clearest playback risk.

At 10,000 the original approach shows 1,403 footprints including 336 points and 165 resolved at 12.9% coverage and 1.22 overlap. Compacting the wide approach to 1,733 records takes 124,776 attribute bytes. At 100,000 it takes 18,523 records and 1,333,656 bytes versus 7,200,000 full, with an 8.2 ms pack. Both exactly match full pixels. This supports bounded regional batches at a known pose. Moving-window residency, turnover and I/O remain open.

## Preparation and resource bounds

View.prepare separates construction, compileAsync elapsed and first draw through readback including upload. At 10,000 wide, generation/grid took 9.3/8.2 ms. Member pack/compile/first took 3.2/44.7/3.7 ms and cloud 26.5/22.9/6.3 ms. At 100,000 wide, generation/grid took 60.4/72.5 ms. Across its three slices generation took 30.7 to 58 ms and grid 62.6 to 63.3 ms per view. Member pack took 25.7 to 31.6 ms, compile 11.1 to 44.9 and first 9.7 to 11.2. First indexed draw including selection and flush took 2.7 wide and 6.2 ms for all slices. Async elapsed includes waiting.

Two delayed full-batch controls at 10,000 ran 601 steps each per configuration. Shared gate checks held members through tick 61 and cloud through 199 with matching poses and weights. Wide callback gaps reached 1080.4 and 1086.9 ms around member compilation (1072.6 and 1079 ms elapsed). The reason for this wait is unresolved. Three-view gaps reached 48.1 and 44 ms around cloud preparation. The fallback prevents premature suppression but cannot hide a stalled callback.

A separate warm wide trial retained the live 10,000 and prepared nine additional 10,000-member batches one per ten steps across 101 callbacks. Generation through first completion took 9.2 ms median, 11.2 max, with 11.5 ms maximum callback gap. Instrumented buffer calls enqueued 6.48 MB over 90 calls in 0.5 ms cumulative JS time. This excludes transfer completion, which is included in the blocking trial total. No live grid merge, cold shader, file read or three-view proof.

Universe src/main.ts prepareUpcoming offers departure/cruise lead time. ReachStage1View.ts uses shader probes before real creation. The elapsed lead could cover these short warm batches, but synchronous work can still break a frame. Precompute cell membership offline, warm actual programs before reveal, stagger uploads across contexts, gate on all displays and defer promotion when late. Start with blocks smaller than 10,000 and measure available frame headroom before scheduling. Do not rely on cruise duration alone.

### Memory

Baseline snapshot on the ordinary desktop recorded 266 processes, 64 GiB installed, 42,945 MiB available and 23.87 GB committed against 75.57 GB limit. The later snapshot recorded 42,817 MiB available. Private snapshots include CPU, compression and GPU counters. The small nested sample reruns have their own process monitoring. monitor.ps1 samples the temporary browser descendants and system every 350 ms plus query overhead. Working sets are kept separate to avoid double counting shared pages. Tree private includes browser overhead. Samples can miss peaks and system drift includes unrelated activity.

At 100,000 wide/three, available minima were 41,911/41,483 MiB, peak page input 215/183 pages per second and sampled page output zero. Peak marked JS heaps were 136/362 MB versus about 30/56 MB at 10,000. Three-view 100,000 reached 361.6 MB during final member preparation, 351.6 ready, 205.5 end, 205.6 immediately after disposal. Includes fingerprints and transient JS objects. Renderer counters returned to zero and contexts were explicitly released. Immediate physical or driver reclamation was not established.

Measured typed array payloads per context in bytes follow. Similar GPU geometry payload is an estimate. CPU bounds and a separate four-byte radius copy per member stay on CPU. Estimated eight-byte color target payload is 5,898,240 bytes wide or 2,752,512 per slice. Driver overhead, backbuffers, JS catalogue and temporary allocations are additional. No production coefficient allocation or native WebView2 host is involved.

| Members | Aggregate | Member | Cloud | Indices | CPU bounds |
| --- | --- | --- | --- | --- | --- |
| 10,000 | 396228 | 720000 | 4200000 | 58868 | 301888 |
| 100,000 | 1573404 | 7200000 | 4200000 | 474924 | 1198784 |

## Evidence and spending priorities

[Scale board](media/scales.png) shows the full fork and approach. [Coverage crops](media/coverage.png) show point and radius controls. [Seam pairs](media/continuity.png) compare full wide and selected slices at the left, right and left joins. The 10,000 branch structure stays legible. At 100,000 the brightest regions merge and enlarged footprints overlap heavily.

All four scales passed 20 wide/full versus stitched/grid comparisons each including delayed weights. Peak channel difference was at most one level out of 255 including the seam strips. Eight reverse hashes and three fresh-context restoration hashes per scale matched, and all compact views matched exactly. These are sampled poses. Rare between-frame events, larger footprints than tested and native monitor continuity remain unverified.

Suggested starting budgets below are design estimates across the panorama, independent of duplicated slice work. Keep a single selected cloud and initially aim for roughly 10 to 30 percent member footprint coverage outside close encounters. Reduce simultaneous resolution through complementary aggregate transitions when overlap obscures structure. Never discard a visible member just to enforce a quota.

| Scenic use | Initial allocation |
| --- | --- |
| Group | 100 to 1,000 members, tens of resolved sprites |
| Cluster | 1,000 to 10,000 members, roughly 100 to 300 resolved on approach |
| Supercluster | Up to 100,000 source rows, about 5,000 coarse cells and one 10,000-member focus |
| Filament | Start at the accepted 10,000 with about 4,700 aggregate cells |
| Wall | Start near 5,000 aggregate cells, resolve one patch of up to 10,000 members |
| Void | 100 to 1,000 sparse members plus aggregate boundary structure |

## Inventory and reproduction

Stage 03 adds only this REPORT.md, .gitignore, baseline.ps1, monitor.ps1, run.mjs, population.js, budget.js, verify.py, comparisons.csv and verification.json under development/v18-stage03. Three local boards are ignored. Diagnostic JSON, process inventories and raw captures remain local. The runner leaves temporary disposable profiles outside the repository. No Stage 03 staging or commit. Nine unrelated Planner captures remain untouched. Both prior media manifests rechecked successfully (51 and 9 files).

Use Node 24, local Universe dependencies, Edge, PowerShell 7, Python with NumPy and OpenCV. From this directory, python verify.py regenerates the tables and boards from retained runs. For independent reproduction use a separate copy with the same sibling layout to preserve diagnostic records. Run baseline.ps1 with label before, then node run.mjs with one mode at a time in ascending order. Use 100, 1000, 10000, 100000-wide and 100000-tiles, checking system pressure between passes. For each size also use the numeric size followed by -visual. Additional modes are 10000-stress, 10000-repeat-stress and 10000-chunks. Capture baseline.ps1 with label after and rerun python verify.py. Never escalate on signs of pressure. Timings vary with background load and shader state.
