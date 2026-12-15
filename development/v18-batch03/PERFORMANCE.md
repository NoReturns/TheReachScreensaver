# 3I/ATLAS: performance and memory, V18 Batch 3

**Closeout (REACH-V18-BATCH03-02):** the final single-treatment build (`artifacts/v18-batch03/host`) was measured again,
headless, with Comet 67P as the matched control on three displays. These are headless measurements on the owner's
ordinary desktop, not native-host certification.

| Final build, GPU ms per frame (median / 95th) | A one display | 67P three (control) | A three |
|---|---|---|---|
| Arrival | 9.9 / 11.9 | 2.1 / 3.1 | 7.1 / 7.7 |
| Demonstration | 12.5 / 12.7 | 3.4 / 3.7 | 7.0 / 7.8 |
| Observation | 12.3 / 12.6 | 2.5 / 3.3 | 6.5 / 7.0 |
| Departure | 12.4 / 13.5 | 2.7 / 3.3 | 6.7 / 9.2 |

| Final build, memory during observation | private | own GPU | page reads/s |
|---|---|---|---|
| A, one display | 1,188 MB | 384 MB | 0 |
| 67P, three displays (control, same run) | 2,746 MB | 984 MB | 0 |
| A, three displays | 2,908 MB | 1,094 MB | 0 |

Above the control on three displays: +162 MB private and +110 MB GPU, the same increment as at the review gate
(+170 and +100 MB). The absolute levels of both were higher than at the review gate, by the same amount, with the
desktop's state. The arrival long frame remains (59–77 ms in these runs), the first draw after preparation, which a real
voyage places in the cruise. Bounded overdraw holds: the inner-coma and nucleus views, where the camera is inside the dust, stay under 14 ms at
1080p (about 150 ms before the close-swarm fade).

Treatment B's figures below are history from the review gate; B is no longer in the code.

At the review gate: `node DeveloperTools/v18-batch03/perf.mjs [--displays] --build host-<treatment> comet67p atlas3i`, headless Edge on the
owner's ordinary desktop (62.9 GB RAM, about 48 GB free, other applications left running). The headless page runs at
its 30 fps cap, so frame intervals sit at 33.3 ms; GPU time per frame is the useful measure. Comet 67P, an accepted
comet, is the control in the same run. Reports: `artifacts/v18-batch03/performance-*.json`.

## Review gate, frame time, GPU ms per frame (median / 95th percentile)

| | 67P one display | A one display | B one display | 67P three | A three | B three |
|---|---|---|---|---|---|---|
| Arrival | — | 10.2 / 13.4 | 12.4 / 13.5 | — | 4.5 / 7.2 | 3.2 / 4.0 |
| Demonstration | — | 12.6 / 13.3 | 10.9 / 14.8 | — | 8.7 / 8.8 | 4.8 / 5.0 |
| Observation | 8.5 / 10.0 | 12.5 / 13.0 | 12.9 / 13.1 | 2.7 / 5.6 (A run), 1.2 / 2.6 (B run) | 7.5 / 8.2 | 4.4 / 4.6 |
| Departure | — | 12.7 / 13.8 | 12.7 / 13.1 | — | 8.3 / 10.2 | 4.3 / 4.6 |

One display is 1920×1080; three displays are 1280×720 each (the middle display is reported). After arrival no frame
of either treatment took over 50 ms, on one display or three. The GPU's power state differs between runs (the 67P
control itself ranged from 1.2 to 8.5 ms), so compare within a column group rather than across runs.

**One long frame at arrival**, in every run: A 45–62 ms, B 117–132 ms. It is the first draw after the encounter is
prepared (shader programs and, for B, the 5.3 MB of 3D textures). The test jumps straight to the arrival, so it lands
there; in a real voyage the comet is prepared and first drawn about 300 s before arrival, during the cruise, where
this one frame falls. Batch 2's bodies show the same kind of frame (35–54 ms).

**Treatment A was fixed during this work.** Its first version drew 672,000 swarms without a size limit and took
about 150 ms of GPU time per frame in the inner coma (7 fps), against 8–11 ms for 67P. It now draws 260,000 and fades
swarms that loom large near the camera (see [IMPLEMENTATION.md](IMPLEMENTATION.md)).

## Preparation

| | worker and files | programs | requested |
|---|---|---|---|
| A | 37–41 ms | 169 ms first visit, 30 ms second start | about 300 s before arrival, in the cruise |
| B | 33–84 ms | 178 ms first visit, 13 ms second start | same |

The 8.6 MB grain file and the 5 MB nucleus load in parallel. Treatment B builds its three grids from the grains on
the page's thread during preparation, in the cruise.

## Review gate, memory during observation (whole headless Edge tree)

| | private | working set | own GPU | system dedicated GPU |
|---|---|---|---|---|
| 67P, one display | 1,100–1,116 MB | 1,197–1,202 MB | 334–348 MB | 2,033–2,048 MB |
| A, one display | 1,181 MB | 1,223 MB | 383 MB | 2,083 MB |
| B, one display | 1,143 MB | 1,208 MB | 376 MB | 2,071 MB |
| 67P, three displays | 2,386–2,397 MB | 2,248–2,253 MB | 645–649 MB | 2,352–2,384 MB |
| A, three displays | 2,565 MB | 2,328 MB | 748 MB | 2,448 MB |
| B, three displays | 2,532 MB | 2,287 MB | 761 MB | 2,497 MB |

- Above the 67P control: A about +80 MB private and +50 MB GPU on one display, +170 MB and +100 MB on three;
  B about +30 MB and +30 MB on one display, +150 MB and +110 MB on three. Each display holds its own copy.
- GPU objects of the comet (disposal check): A 16.9 MB of buffers (23.8 MB before the reduction to 260,000 swarms);
  B 12.4 MB of buffers and three 1.77 MB grids. All are given back after departure.
- No paging during any run (0 page reads a second). Free memory and committed memory returned to their earlier levels
  after every run, within ordinary background drift (±200 MB).

## Not measured

The native Windows host, real fullscreen on the owner's monitors, shared pages counted once across processes, and
sessions longer than a few minutes. The ordinary-workload acceptance procedure in `AGENTS.md` (matched control and
candidate on the real host, shutdown and post-shutdown samples) needs the native host and so the owner's
authorization for a fullscreen session.
