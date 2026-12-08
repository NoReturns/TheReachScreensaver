# Reach V17 Remediation 01, Stage 4D checkpoint review

December 8, 2026. Aster provisionally accepted Stage 4D for continued
development based on the reported implementation and validation summary.
Aster's review did not include the detailed report, sources, patch or
matched gallery. The checks below were performed separately for the
local development checkpoint.

## Scope and reproduced checks

The four-file Universe patch adds twelve observed sightlines. Eleven use
explicit host-distance proxies. Fornax 5 uses the cluster RR Lyrae
measurement of 141.9 kpc, with a 137.4 to 146.5 kpc interval conditional on
the adopted abundance. Greco et al. also report 135.5 kpc for an alternative
abundance. The proxy radii are host scales and leave member depth
unresolved. The source register was reconciled with the catalogue and
the independent reconstruction. Some live catalogue links did not return
records during this review. [Fornax 5 study](https://arxiv.org/abs/0906.1810)

All 161 preceding catalogue records, anchors, vectors and card rows carry
forward exactly. Version 6 has 129 calibrated anchors, 44 provisional
anchors and 77 compatibility endpoints across 250 destinations. The eight
deferred fields are Tarantula, N44, NGC 346, NGC 602, NGC 206, NGC 604,
NGC 5253 Radio Supernebula and Mrk 71. The compatibility vectors of the five
fields previously coupled to the rendered galaxy disc match Stage 4C.

Typecheck and focused astronomical, information-card, navigation and
journey tests passed. The fresh version 6 fixture run matched the archived
catalogue, shadow voyage, invariance, paired and rejection data byte for byte.
Five presentation mutations preserve all 250 route vectors and all 42 affected
directed chords. Twelve reverse checks alter scientific navigation while
preserving local framing. The archived complete V17 replay matches the accepted
receipt byte for byte and covers 250 IDs, 498 directed legs, the 290,084-second
modeled midpoint and 2,573 checkpoint restorations. The fresh version 6 run
restores 78 outbound and 77 inbound pairs.

The native evidence records isolated restarts into the inbound Mayall II
observation and the outbound LMC X-1 cruise, both retaining versions 1 through
5 test keys. All 18 matched capture pairs were inspected and the gallery
verifier matched camera, epoch and phase timing. Performance measurements for
full-duration and accelerated playback are inherited from Stage 4B-R.
The five installed and rollback payload manifests were rechecked against
the files on disk. The archived Stage 4D before and after receipts agree
for Windows activation settings, historical production journeys,
production sequence and earlier isolated fixture profiles.

## Deferred information-card consolidation

Owner and Aster review of Stage 4B-R and Stage 4C cards remains pending.
Carry forward scene obstruction, legacy distance copy, duplicate fields,
units, precision, terminology and uncertainty. Add Stage 4D navigation
distance shown alongside legacy Earth, model or catalogue values on
Mayall II, WOH G64 and NGC 1850. The NGC 1850 card grew about 94 px at
1280 by 720. The gallery also shows repeated orbital-period rows on
LMC X-1 and LMC X-3. Keep proxy and member depth wording distinct.

## Retained review evidence

- [Detailed report](../artifacts/v17-remediation-stage4d/REACH-V17-REMEDIATION-01-STAGE-4D.md)
- [Member sources](../artifacts/v17-remediation-stage4d/member-source-register.csv)
- [Host scales](../artifacts/v17-remediation-stage4d/host-distance-register.md)
- [Classification](../artifacts/v17-remediation-stage4d/destination-classification.csv)
- [Numerical reconstruction](../artifacts/v17-remediation-stage4d/independent-numeric.json)
- [Replay and paired restoration](../artifacts/v17-remediation-stage4d/replay-and-restoration.json)
- [Windowed restart](../artifacts/v17-remediation-stage4d/native-resume.json)
- [Gallery](../artifacts/v17-remediation-stage4d/captures/index.md)
- [Protected state](../artifacts/v17-remediation-stage4d/protected-state-verification.json)
- [Universe patch](../artifacts/v17-remediation-stage4d/stage-4d-universe.patch)
