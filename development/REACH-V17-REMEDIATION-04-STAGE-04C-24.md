# Stage 04C-24 | Lensing and changes of scale

**107 implemented / 107 technically accepted / 0 awaiting review / 3 remaining.**
Aster accepted all four intact. No production approvals. Semantic journey
verification open. Owner-native artistic acceptance pending.

[Review boards, WebPs and Planner](remediation04-stage04c-24/README.md)
| [Roster](remediation04-stage04c-24/numeric/roster.json)
| [Inventory](remediation04-stage04c-24/numeric/inventory.json)

Aster accepted [04C-23](REACH-V17-REMEDIATION-04-STAGE-04C-23.md)
intact at 103/103/0/7. Exact staged path comparisons against its
inventory, cached whitespace checks and acceptance count checks passed.
Universe 1c49ddb (3 paths) and Screensaver 85acff5 (26 paths) were
clean together before 04C-24. No corrective work or reruns for 04C-23.

## Implementation

Proven by code. ReachRecipeRevisions.ts adds four spatial @2 candidates
on candidate-04c-24 over candidate-04c-23. V17SubjectMotion.subjectMotion
resolves CameraObservation04C24.ts. Each preserves the @1 demonstration
and uses the existing ReachVoyageDirector dwell clock. Camera-local
smoothstep displacement finishes within min(24 s, dwell). Turns ramp
for up to 18 s and stop at their caps. No subject animation added.
No changes to renderer, anchors, imagery, navigation, saved journeys,
migration, reset, native code, physical dimensions or production selection.

Subject | Demo s | Turn cap degrees | Range at 180 s of dwell
--- | --- | --- | ---
Dragon Arc | 42 | 1.2 | 4.404
Einstein Zigzag | 30 | 0.6 | 3.835
3C 236 | 58 | 1.8 | 3.749
3C 279 | 42 | 1.2 | 3.387

## Specialist evidence

[Live WebGL measurements](remediation04-stage04c-24/numeric/browser-review.json)
| [Seeded geometry](remediation04-stage04c-24/numeric/geometry.json)

Observed in headless Edge at 1280 x 720 with separate 3840 x 720 wide
checks. Ranges are draw-center lengths in presentation radii. scale.js
reads bound position and sampleParams buffers. geometry.mjs independently
regenerates ReachV16Stage2/3/4Samples using the ReachStage1View seed.
All four float32 position fingerprints matched. Gains below are computed
from the shader equations and measured uniforms. They are not isolated
photometry. All sampled dwell draws retained terminal progress and full
opacity. The original timeline determines the reveal.

### Dragon Arc

ReachV16Stage2Samples.dragon and effect 55 use 14 and 12 groups of 22
samples, with opposite gains from 18 to 77 percent of the demonstration.
The second epoch persists at gains .52 and 1. Mean RGB bytes in 9 px
squares at the two groups of projected centroids were 41.9/40.1 at
12 percent, 43.9/45.5 at 47.5 percent, 38.3/51.0 at 82 percent and
39.5/52.2 at 180 s into dwell. Field light and card overlap contribute.
The initial candidate placed the leftmost site 14 px under the card.
Moving the settling camera left .48 radii cleared it by 69 px in the
revised outbound terminal sample. The historical close still overlaps.
Check faint sites, arc ends, epoch comprehension and late arrivals.

### Einstein Zigzag

ReachV16Stage4Samples.zigzag pairs six cores with halos at the authored
east-left coordinates. The card identifies one quasar behind two lenses.
ReachEncounterImageView uses the nearer deflector continuum. Projecting
the six positions through its 3.2-radius plane and the point draw agreed
within .001 px at 10, 50, 95 percent and terminal. The farther deflector
arc and counter-image contribute 1122 and 411 points. Terminal peak bytes
near the six centers were 228, 224, 224, 199, 188 and 139. Check the
faint sixth image and counter-image in the crowded field. This measures
registration against authored geometry, not a new lens solution.

### 3C 236

ReachV16Stage3Pose and effect 56 separate 9710 outer, 3125 inner and
900 host points. At 57 percent the range was .002219 radii, about
5 kpc at 2.25 Mpc per radius. Only the inner layer had positive gain.
At terminal only host and giant lobes remained. The two inner side
centroids were 213 px apart at close range and the two outer centroids
278 px apart at terminal. These are sample centroids, not full extents.
Check the host-only transition, recognition of the same nucleus and
distinction between giant lobes and the restarted inner double.

### 3C 279

ReachV16Stage4Pose and effect 59 retain the 43 GHz context and historical
April 11, 2017 EHT projection. At 57 percent the range was .068 radii
(1.7 pc). Only the 6720 projected 230 GHz samples had positive gain.
All six component centroids were in frame, at most .804 microarcseconds
from the authored model centers at .0064 pc per microarcsecond. Depth
was zero for those samples. At terminal the 3224 context points and host
were enabled, with EHT and transition core disabled. Check lower-edge
clearance of downstream emission, the change of frequency and the
smaller sustained jet in wide views. No extrapolation beyond the epoch.

## Validation

[Tests and exact plans](remediation04-stage04c-24/numeric/validation.json)
| [Provenance](remediation04-stage04c-24/numeric/provenance.json)
| [Protection](remediation04-stage04c-24/numeric/protected-state.json)

- Typecheck, isolated D-H and offline package-mode builds passed with
  Vite chunk warnings. Reused isolated host assembly. Checkpoint manifest
  matched 542 files. Candidate 542 and offline 72. Planner self-test
  passed 275 plans including isolation and rejection paths.
- test-reach-recipes.mjs passed after correcting a missing else in its
  new channel test. 139 identities, 277 revisions, 137 historical spatial
  checks. All eight focused director behavior hashes matched 3b946ea.
  Raw hashes differ with transit pinning from null to revision 1.
- test-reach-stage04b-3.mjs passed 48 visits, both ways at demo only,
  60, 360, 600, 1800 and 3600 s. Includes prior-channel isolation,
  eight historical shot samples per direction at max budget, restore,
  partitioning, terminal progress, cards and eight departure followers.
  Retained global pose checks and added 560 local comparisons. The
  largest non-join delta was 4.43e-8 radii (limit 1e-7). The largest
  join delta was .00013123 (limit .0002), consistent with the last
  10 ms of the two-second 3C 236 settle. Include that short settle in
  native checks and the 04D camera-bound assertion audit.
- Inspected headless compositions including late inbound and wide views.
  Four boards and four decoded 24-frame WebPs passed countdown, distinct
  center and ZIP byte checks. Ten-second seeks cannot establish real-time
  smoothness, physical seams or owner acceptance.
- Opening and closing matched all 11990 protected files and Windows
  selection. Installed 105/105, no unreadable files or marker hits.
  Two sampled headless Edge roots used distinct stage-local profiles.
  Zero remaining stage processes. No native fullscreen, performance
  matrix, route replay, retrospective encounter run, install or push.

## Carry-forward and stop

Retain all [04C-23 and inherited obligations](REACH-V17-REMEDIATION-04-STAGE-04C-23.md#aster-disposition),
including both Milky Way joins, mandatory 04D audit and deduplicated
Stage 06 checklist, Stage 05 Halley assessment, priority sustained SN
1885A absorption and Milky Way composition checks. Retain the four
specialist checks above, historical clipping, card clearance, quiet
long holds, distance clarity, late-arrival comprehension, short settling,
departure continuity and physical seams in both directions. No unsupported
motion or body enlargement. Arrokoth, AR Scorpii and NGC 300 ULX-1 remain.
## Aster disposition

Accepted revised sustained Dragon Arc card clearance and 3C 236 scale
transition and sustained composition. Retain faint sites, endpoints,
historical clipping, two-epoch comprehension, nuclear identity, host-only
transition and short-settle continuity. Stage 06 priorities include all
six Zigzag images, faint counter-image and field separation, sustained
3C 279 jet prominence, downstream clearance and frequency comprehension.
Preserve the historical EHT projection. Local precision results accepted.
Mandatory 04D camera-bound assertion audit includes the two-second 3C 236
settle alongside both Milky Way exceptions. After final 04C acceptance,
04D must produce one actionable deduplicated Stage 06 register with source
traceability and priorities, separating mandatory technical checks, owner
native art, performance and restoration certification, and optional work.
