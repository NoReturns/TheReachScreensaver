# Performance, V18 Batch 2

Measured headless on the owner's normal desktop, other applications left running. 62.9 GB installed, 40 to 43 GB free.
Controls are the accepted irregular bodies Arrokoth and Comet 67P, in the same build.

**Chariklo's final rings were measured on December 15: see [CLOSEOUT-02R2.md](CLOSEOUT-02R2.md).**

**Revision 02R was measured again: see [REVISION-02R.md](REVISION-02R.md). The table below is from before it.**

**Result: a steady 30 frames a second, like the controls, on one and on three displays.**

| | Arrokoth | 67P | Didymos | Hyperion | Chariklo |
|---|---|---|---|---|---|
| One display, typical frame | 33.3 ms | 33.3 | 33.3 | 33.3 | 33.3 |
| One display, longest frame | 39 ms | 60 | 58 | 57 | 44 |
| Three displays, typical frame | 33.3 ms | 33.3 | 33.3 | 33.3 | 33.3 |
| Three displays, longest frame | 61 ms | 67 | 67 | 56 | 67 |
| Preparation, first visit | 2.2 s | 4.0 s | **0.24 s** | **0.40 s** | **0.24 s** |
| Preparation, second start | 2.2 s | 3.6 s | 0.09 s | 0.11 s | 0.10 s |
| Preparation, three displays, first visit | 2.4 s | 5.2 s | 0.25 s | 0.57 s | 0.24 s |
| Private memory, one display | 1,136 MB | 1,106 | 1,309 | 1,211 | 1,121 |
| Private memory, three displays | 2,920 MB | 2,741 | 3,239 | 2,979 | 2,724 |
| Graphics memory, one display | 293 MB | 340 | 468 | 398 | 369 |
| Graphics memory, three displays | 925 MB | 985 | 1,341 | 1,149 | 1,038 |

- Frames over 50 ms: one at most on a single display, during a second arrival, as at 67P. On three displays, one to two on
  each outer display during a first arrival. Arrokoth has three. None occurred during observation or departure.
- Prepared shapes make the new bodies about ten times quicker to prepare than the controls, which are built on the spot.
- **Didymos costs most memory:** about 175 MB of graphics memory above Arrokoth on one display and 420 MB on three, for
  two solids and two shadow maps. It is released after departure.
- "First visit" uses a new browser profile. "Second start" reuses it. Windows and driver caches were not cleared.
- GPU time per frame was near 1 ms with the graphics card at full clock and near 12 ms in its power-saving state. A matched
  run in the same state gave 8 to 12 ms for Arrokoth and 12 ms for Hyperion.
- The last shader change was measured for Hyperion on one display only: 35 ms longest frame on the first visit, 54 ms on the second start.
- No sustained paging. Memory returned to its earlier level after each run.

Not measured: the Windows program itself, shared memory per process, and sessions longer than a few minutes.
