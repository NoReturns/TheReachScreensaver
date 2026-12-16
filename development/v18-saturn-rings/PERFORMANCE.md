# Saturn rings S1: performance, memory and budgets

**Back end:** ANGLE (NVIDIA GeForce RTX 4080 SUPER, Direct3D11 vs_5_0 ps_5_0), headless Microsoft Edge `--headless=new`, at
1920×1080 unless noted. The owner's ordinary desktop was left running: nothing was closed and no caches were cleared.

**Limits:**
- Headless frame intervals are paced by the browser at about 5.6 ms, not by a display.
- Three-slice runs are three views in one browser on one GPU.

None of this is native fullscreen or physical three-monitor certification.

Raw data in `artifacts/v18-saturn-rings/reports/`:
- `perf-host-final.json` (final build)
- `perf-host-budgets.json` and `perf-host-selected.json` (pre-fix build `host-s1a`; same geometry, so the cost is
  representative)
- `gpuprobe-host.json`
- `memprobe-host.json`

## Pacing (gate: 30 FPS; at most 2 frames over 50 ms in 120 s)

The transition fixture runs on the running clock for 120 s (approach, hold, retreat; repeated threshold crossings),
after 3 s of warm-up.

| Run (final build) | Frames | p99 interval | Max interval | Frames > 50 ms | CPU per frame |
|---|---|---|---|---|---|
| Control (production rings) | 11,601 | 5.7 ms | 6.2 ms | 0 | 0.27 ms |
| Candidate, 60,000 swarms | 11,601 | 5.7 ms | 6.2 ms | 0 | 0.30 ms |
| Candidate, 120,000 swarms | 11,601 | 5.7 ms | 6.0 ms | 0 | 0.29 ms |
| Candidate 60,000, three panorama slices | 11,602 / 11,602 / 11,601 | 5.7 ms | 6.2 ms | 0 / 0 / 0 | 0.27 ms each |

The pre-fix budget runs (60 s each) were the same: 15k, 30k, 60k and 120k all gave a p50 of 5.6 ms, a maximum of
5.9-6.1 ms and no frames over 50 ms. **Headless pacing gate: pass.**

"CPU per frame" is the fixture's own update and submission time (lane phases in double precision, uniforms, render
call), measured in the page. The L1 lane update adds about 0.03 ms.

## GPU time and draw calls

GPU time comes from `EXT_disjoint_timer_query_webgl2`, as the median of 40 single-frame queries, at held poses
(`gpuprobe.mjs`). Draw calls are counted per frame by wrapping the WebGL2 draw entry points over 30 frames, covering all
composer passes.

| Pose | Control | 15k | 30k | 60k | 120k |
|---|---|---|---|---|---|
| GPU ms, range across five poses (default, division, graze, transition at full weight, transition outside L1) | 2.6-2.8 | 2.5-3.0 | 2.5-2.9 | 2.5-2.9 | 2.3-2.9 |
| Draw calls per frame | 18 | 19 | 19 | 19 | 19 |
| Instanced calls (instances) | 0 | 1 (15,054) | 1 (29,970) | 1 (59,974) | 1 (119,880) |

- Whole-frame GPU time is about 2.5-3.0 ms at every budget. It is dominated by the bloom and tone-mapping chain. On
  this GPU the swarm draw is below the variation between queries (about ±0.3 ms).
- The pre-fix probe had two low outliers at 120k (0.33 and 0.63 ms); they did not recur and are treated as timer
  anomalies.
- The candidate's sheet replaces the production ring mesh, and **one instanced call** draws every swarm: **one extra
  batch** (ceiling 8).
- All instances are submitted at every distance. A swarm with zero weight is culled in the vertex shader, so vertex
  work is constant. Skipping the instanced draw when the sector's weight is zero is an easy saving for integration.
- The in-run `calls 1` in `perf.mjs` logs is the final composer pass only (three.js resets `renderer.info` per render
  call). The table above supersedes it.

## Memory

### GPU resources allocated by the candidate, per view (from the code, reported by `allocation()`)

| Resource | Bytes |
|---|---|
| Transmission tables (2 × RGBA half float, 16,384 wide, CPU-built mips), colour and dust | 786,408 |
| Sheet geometry (720 × 32 annulus) | 838,080 |
| Lane table (RG32F, one texel per lane) | 1,256 at 60k |
| Swarm quad | 72 |
| Per-instance buffers | none |
| **Total** | **about 1.6 MB** (ceiling 150 MB) |

The tables could be shared across views. In S1 each view owns its own; the cost is under 1 MB per view.

### Process tree (headless browser, `memprobe.mjs`, graze pose held 15 s)

| Run | Private bytes, whole tree | Working set, whole tree | GPU process private | GPU dedicated | GPU shared |
|---|---|---|---|---|---|
| Control | 619 MB | 885 MB | 287 MB | 211.8 MB | 2.9 MB |
| 15,000 | 651 MB | 896 MB | 304 MB | 216.9 MB | 3.4 MB |
| 60,000 | 657 MB | 902 MB | 300 MB | 216.7 MB | 3.2 MB |
| 120,000 | 643 MB | 901 MB | 296 MB | 216.7 MB | 3.5 MB |

- **The incremental cost of the candidate** is about **+5 MB dedicated GPU memory**, the same at every budget, and
  **+24-37 MB private memory** across the tree. That is within the run-to-run variation of a browser tree (it does not
  scale with budget). Working sets are summed per process, so shared pages are counted more than once; they are not a
  physical total.
- **System context** (the owner's ordinary workload, unchanged): 61.4 GB visible to Windows, about 47.3 GB available
  before each run, about 46.8 GB while running, and back to 47.3 GB within 5 s of closing. Committed memory rose from
  19.3-19.5 GB to 20.0-20.1 GB during a run, against a 70.4 GB limit (control and candidate alike). Paging
  was 0 pages per second at every sample (Pages/sec counter). These samples show no memory pressure.

### JS heap and lifecycle

The JS heap after 120 s is 5.5-6.5 MB for both control and candidate. The 24-cycle rebuild test shows constant
GPU-object counts (VALIDATION.md).

### Cold start

From loading the page to the first presented frame, with shaders compiled before reveal (`compileAsync`):
- control 1.76 s;
- candidate 60k 1.74 s;
- 120k 1.96 s;
- three slices 2.0 s.

These include building the 16,384-texel tables on the CPU, and there is no stall after reveal.

**Not measured:** the 83.7 MB coefficient buffer and the WebView2 host tree. S1 does not run inside the host;
per-display allocation in the host belongs to the integration stage.

## Budget comparison

| Budget | Instances | Spacing | GPU | Visual (final boards) |
|---|---|---|---|---|
| 15,000 | 15,054 | 15.4 km | same as control | Soft, blobby; reads as haze at 220 km |
| 30,000 | 29,970 | 10.9 km | same | Softer clumps; little sense of particulate structure |
| **60,000** | 59,974 | 7.7 km | same | Clumped, with B-ring bands through the field; acceptable at graze and at 220 km |
| 120,000 | 119,880 | 5.4 km | same | **Visibly crisper**, more particulate clumps at 220 km and at graze |

**Selection: 60,000**, the lowest budget that meets the quality bar in the automated and visual checks, as the brief
asks.
- 120,000 is visibly better at the closest approach.
- On this GPU it costs nothing measurable, and it is the brief's ceiling.
- It passed the same pacing run (0 frames over 50 ms), but the continuity and seam gates were run only at 60,000.

If the owner prefers the 120,000 look, it should be adopted with those two gates re-run.
