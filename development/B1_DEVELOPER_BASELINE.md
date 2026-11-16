# B1 developer baseline

The owner accepted R34 on 2026-11-16. **Candidate B at a shared 30 FPS is the retained developer baseline. B1 remains NO-GO.** The 60 FPS arm is the comparison reference.

| Role | Staged artifact | Browser bundle SHA-256 |
| --- | --- | --- |
| Developer baseline, 30 FPS | [Retained R34 payload](../artifacts/b1-developer-baseline/r34-30/) | `d9e60e2cde68001c68986b954816c2d223fc3d36fca29db2d2f356b415ebff25` |
| Comparison reference, 60 FPS | [R34 comparison payload](../artifacts/r34-build-47fc69aaac3f44138693a95f51bff41c/60/) | `ba2f4fecabc46205c18f24f9099dc921e379704593b433cf8c6049aae9087ab0` |

Both use the measured `TheReachDeveloper.exe` with SHA-256 `3dc6349552951c7d4397572b842c1c9c58f9e11d5bbb3ee95add3fcead10f4ff`. The retained directory contains the verified browser bundle, developer host, capture helper and isolated runner. Its preparation manifest identifies the retained location. The measured payloads and run evidence remain available. [R34 results](STAGE_B1_R34_FRAME_RATE_COMPARISON.md) and [source preparation](r34_prepare.py).

The primary publishes one authoritative pose per 30 FPS slot. Followers draw the newest unseen primary pose. The left S3 framebuffer is checked on first bind after allocation and before clearing or drawing. Target disposal or context restoration invalidates the result so the next bind revalidates. [Shared cadence](r34_cadence.js) and [S3 validation](r32_s3.js).

R34 acceptance covers the tested three-monitor layout and the +6 to +7 degree sweep. Further frame-rate optimization is deferred. Release promotion requires separate owner authorization.

## Diagnostic closeout

The owner closed the diagnostic investigation after R37 on 2026-11-16. Candidate B at shared 30 FPS remains the accepted developer baseline. **B1 remains technically NO-GO pending formal acceptance of the remaining visual defects.** The investigation ends at R37.

- R35 covered -90 to +84 degrees in one yaw-only fixture on the recorded three-monitor layout. Each context sustained 30 FPS without skipped pose slots. The broader sweeps exposed moving steps at both joins and brief brightness excursions as the galaxy core crossed them. [R35 evidence](../../../Users/chaos/.codex/visualizations/2026/11/16/01a1e4fe-1d25-76f1-a229-2756806eeaa0/R35.md).
- R36 reproduced the two large right-join steps at +50 and +57 degrees with a one-slot pose offset. At identical poses, the reconstructed sector and lensing coordinates agreed and the sampled texture values nearly matched. A smaller same-pose discrepancy near +57 degrees grew after bloom. The persistent -6 degree left/primary caustic is a separate known defect. [R36 evidence](../../../Users/chaos/.codex/visualizations/2026/11/16/01a1e4fe-1d25-76f1-a229-2756806eeaa0/R36/R36.md).
- R37 measured 11.06 ms median right-side desktop delivery lag across 72 matching poses. The right callback began 5.70 ms later at the median. A further 5.36 ms accrued after JavaScript returned despite a shorter measured right-side GPU draw. The split among GPU queueing, browser composition, and Windows delivery remains unresolved. Physical scanout was outside the measurement. [R37 evidence](../../../Users/chaos/.codex/visualizations/2026/11/16/01a1e4fe-1d25-76f1-a229-2756806eeaa0/R37/R37.md).
