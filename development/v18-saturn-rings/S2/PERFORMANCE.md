# REACH-V18-SATURN-RINGS-S2: performance

Headless Edge (ANGLE D3D11) on the owner's RTX 4080 SUPER, with the ordinary desktop workload running. Nothing was closed. This is indicative, not native-host certification. The target is 30 FPS (33 ms).

## GPU time per frame

The median of WebGL2 timer queries over 20 frames, at held poses on the path. This is the whole frame: globe, field, swarms, particles, fragments, bloom and output.

| t (s) | Phase | A at 1080p | B at 1080p | C at 1080p | A at 5760×1080 | B at 5760×1080 | C at 5760×1080 |
|---|---|---|---|---|---|---|---|
| 0 | approach | 2.85 | 0.50 | 2.45 | 1.52 | 2.36 | 2.41 |
| 20 | descent | 2.37 | 1.02 | 2.70 | 1.90 | 2.19 | 2.74 |
| 40 | descent | 2.56 | 1.61 | 2.19 | 4.27 | 4.77 | 5.45 |
| 60 | descent | 4.77 | 4.39 | 4.23 | 11.47 | 10.69 | 9.83 |
| 75 | descent / within | 5.08 | 4.97 | 4.62 | 12.92 | 12.53 | 11.64 |
| 100 | within | 6.95 | 6.52 | 5.91 | 18.35 | 17.42 | 15.43 |
| 125 | within | 6.73 | 6.61 | 6.05 | **18.70** | 18.07 | 16.35 |
| 150 | within | 6.72 | 6.59 | 6.05 | 18.46 | 17.50 | 15.20 |
| 175 | emergence | 4.69 | 4.63 | 4.23 | 11.98 | 11.54 | 9.50 |
| 230 | retreat | 2.00 | 2.82 | 2.01 | 2.70 | 1.46 | 1.06 |

Times are in milliseconds.
- **5760×1080 = 6,220,800 pixels** (this benchmark only). The owner's three native displays total **14,054,400** pixels (3840×2160 + 2560×1440 + 1920×1080). The benchmark does **not** match combined native resolution.
- The host draws a panorama as **three separate views**. One 5760×1080 timer query approximates **combined fragment fill** at the tested width only, not per-view CPU/submit cost, not WebView2, and not native pixel count. **Do not** scale these milliseconds linearly to certify owner-display performance.
- Low-cost poses jitter by ±1 ms between runs. That is noise in the timer queries on a shared desktop.
- The cost is dominated by fill inside the layer: particles and fragments plus the 36-step slab integration.

## Real-time pacing at 1080p

70 s of live rendering from t = 85, through the glide.

| Treatment | Frames | p50 | p99 | Max | Over 50 ms |
|---|---|---|---|---|---|
| A | 10,316 | 5.6 ms | 11.2 ms | 16.7 ms | 0 |
| B | 10,641 | 5.6 ms | 11.2 ms | 16.7 ms | 0 |
| C | 11,550 | 5.6 ms | 11.2 ms | 16.6 ms | 0 |

Headless frames are not tied to a display refresh, so these are frame intervals of an uncapped loop. **GPU timer rows at 5760×1080 are not live frame pacing** at that resolution (`perf5760x1080.pacing` recorded zero frames; VALIDATION.md §8).

## Preparation

**Cold.** A fresh browser profile, from navigation to the first revealed frame at 1920×1080. All programs, including the fragment mesh and the clearance probe, are compiled before the reveal.

| Treatment | Run 1 | Run 2 |
|---|---|---|
| A | 4.61 s | 4.62 s |
| B | 4.68 s | 4.56 s |
| C | 4.64 s | 4.58 s |

This is within the owner's loading policy: several seconds of preparation are acceptable to avoid stalls.

**Warm traversal.**
- The corridor allocates everything at build time. Instance buffers are fixed per treatment (allocated slots, not simultaneously visible objects). **Treatment C** (selected): **248,880** L1 corridor swarms, **358,912** L2 particle instances, **11,520** L3 fragment instances, plus one 642-vertex fragment mesh. Treatments A and B use smaller L2/L3 buffers (PERFORMANCE.md pacing `allocation` in `measure-s2-host-s2.json`).
- Nothing is created or compiled during the traversal. Per frame, the CPU writes only uniforms and the small lane-phase texture of the corridor swarms (4 rows).
- The 240 s captures of all three treatments ran without a hitch. Frame-to-frame change (VALIDATION.md §2) shows no stall-shaped events.

A seek that first shows material never drawn before (a jump straight into the layer) can block once for program upload in a fresh session. The measurement tools wait for it. Normal playback from the start does not meet it, because everything is compiled before reveal.

## Memory

From `node DeveloperTools/v18-saturn-rings/memprobe.mjs --build host-s2 --budgets s1sheet,a,b,c --pose traverse@125`, stored in `reports/memprobe-host-s2.json`.
- The whole headless process tree was measured at the in-layer pose (t = 125), 1920×1080.
- `s1sheet` is the same page drawing the S1 renderer alone.

| Case | Private, whole tree | Working set | GPU dedicated | GPU process private |
|---|---|---|---|---|
| S1 renderer alone | 651 MB | 918 MB | 217 MB | 297 MB |
| A | 758 MB | 924 MB | 234 MB | 411 MB |
| B | 719 MB | 918 MB | 234 MB | 373 MB |
| C | 687 MB | 925 MB | 216 MB | 337 MB |

- Compared with S1 alone, the traversal adds 36–107 MB private and 0–17 MB dedicated GPU memory. Most of it is in the GPU process: instance buffers and compiled programs.
- System context: 48.2 GB available before each launch, 47.7 GB during, and back to 48.2–48.3 GB after close. Commit was 17.0 GB of 72.1 GB. No paging pressure.
- This is headless Edge, not the host's WebView2. It shows the page's incremental cost only.
