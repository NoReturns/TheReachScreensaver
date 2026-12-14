# Performance, V18 Batch 1, after revision 01R

> WD 1856 was measured again after its transit was corrected, see [CLOSEOUT-01R-FINAL.md](CLOSEOUT-01R-FINAL.md).

Measured headless on the owner's normal desktop, with other applications left running. 62.9 GB of memory installed,
42 to 44 GB free before each run, no page reads from disk. The control is the existing HR 8799 stop, in the same build.

**Result: the new scenes run like the control, at a steady 30 frames a second, on one and on three displays.**
The control also runs at 30, so the rate is not caused by the new scenes. Why it is 30 was not examined.

## Frames

| Display setup | Control | WD 1856 | TRAPPIST-1 | Kepler-16 |
|---|---|---|---|---|
| One, typical frame | 33.3 ms | 33.3 ms | 33.3 ms | 33.3 ms |
| One, longest frame | 39.0 ms | 52.3 ms | 34.8 ms | 39.0 ms |
| Three, typical frame | 33.3 ms | 33.3 ms | 33.3 ms | 33.3 ms |
| Three, longest frame | 61.1 ms | 50.0 ms | 61.0 ms | 61.2 ms |

Frames over 50 ms occurred only during arrival: one at WD 1856 on one display (second start), and two to four on each outer
display during a first arrival at the control, TRAPPIST-1 and Kepler-16. The middle display had none. None occurred during
the guided sequence, observation or departure.

## Preparation

Time from request until the scene's shader is ready. It happens during the cruise.

| | Control | WD 1856 | TRAPPIST-1 | Kepler-16 |
|---|---|---|---|---|
| One display, first visit | 130 ms | 312 ms | 336 ms | 482 ms |
| One display, second start | 12 ms | 14 ms | 24 ms | 45 ms |
| Three displays, first visit | 165 ms | 294 ms | 463 ms | 476 ms |
| Three displays, second start | 56 ms | 18 ms | 27 ms | 27 ms |

"First visit" uses a new browser profile. "Second start" reuses that browser with its caches. Windows and driver caches were not cleared.

## Memory

| | Control | New scenes |
|---|---|---|
| One display: private memory of all browser processes | 1024 MB | 1032 to 1041 MB |
| One display: graphics memory | 300 MB | 301 to 308 MB |
| Three displays: private memory | 2539 MB | 2514 to 2527 MB |
| Three displays: graphics memory | 877 MB | 860 to 875 MB |

Memory returned to its earlier level after each run, within normal drift.

## Limits

- The browser was headless. The Windows program was not measured.
- Shared and private memory per process, and long sessions, were not measured separately.
