# Stage 04C-25 | Final spatial candidates

**110 implemented / 110 technically accepted / 0 awaiting review / 0 remaining.**
Aster accepted all three intact. Stage 04C complete. No production approvals. Owner-native artistic
acceptance pending. Semantic journey verification open. Next gate is 04D consolidation.

[Boards, clips and Planner](remediation04-stage04c-25/README.md) /
[Roster](remediation04-stage04c-25/numeric/roster.json) /
[Inventory](remediation04-stage04c-25/numeric/inventory.json)

Aster accepted [04C-24](REACH-V17-REMEDIATION-04-STAGE-04C-24.md#aster-disposition)
intact at 107/107/0/3. Both cached inventories matched the prior manifest
exactly and passed whitespace checks. Local checkpoints Universe 4c99463
(3 paths) and Screensaver b2ab474 (26) were clean together before 04C-25.
No corrective work or additional 04C-24 regression run.

## Scope and evidence

ReachRecipeRevisions.ts adds three spatial @2 candidates only on
candidate-04c-25. ReachVoyageDirector keeps the body card continuous and
supplies its Motion row. PeriodicObservation04B4.ts has a separate
PERIODIC_04C25 inventory. ReachStage1View uses the existing motionProgress
uniform in effects 57 and 23. Demonstration, duration, anchors, geometry,
masks, arrival, production selection, migration, reset and save format
remain unchanged. JourneyState already validates bodyTurn for irregular
bodies and encounterMotion for pinned motion revisions. No new clock.

[Geometry](remediation04-stage04c-25/numeric/geometry.json) /
[WebGL observations](remediation04-stage04c-25/numeric/browser-review.json)

### Arrokoth

ReachV17Stage3.turned eases to zero at the end of eight modeled hours.
The existing body-spin path ramps back up over min(6.72 s, half dwell)
to the demonstration's middle rate, then eases down symmetrically.
turnReachV17Body applies the extra angle around local +Y. The camera
retains the historical -Y convention. Departure holds the final turn.
No change to the inherited mesh, pole, shadow pass or surface material.

meshIrregularShape yielded one connected component, 160736 vertices and
964452 indices. Positive Z half widths at Wenu, neck and Weeyo were
9.31, 2.90 and 7.27 km on the sampled equator. No open boundary edges.
Eight edges have four incident triangles each, so the inherited mesh is
not strictly manifold. Keep close inspection of the neck and relief.
Prepared draws matched the index count, wrote depth with blending off,
and retained right-handed orthonormal axes and a stable pole. Unit local
sun vectors and changing light transforms accompanied the 2560 shadow map.
IrregularBody and material.ts implement depth comparison and nine taps.
Both lobes and rotating relief were visible. Shadow accuracy was not
independently measured pixel by pixel.

The first ungated accelerated seeks missed the mesh in some initial
samples, including the opening and the first two 600 s endpoint samples.
The separate prepared capture holds late cruise until program readiness
with a 20 s timeout. All six prepared runs reached CPU and program ready.
Outbound @2 took about 2.15 s from request to program ready. Five cruise
snapshots included first submit. The identity snapshot ended at program
ready and its first sampled draw showed the mesh. Sampled prepared views
retained the body through departure. Confirm ordinary cruise preparation,
direct restore, no emergence gap, lobe separation, historical card contact,
lighting and continuity natively. No runtime loading policy change.

### AR Scorpii

ReachV16Stage3Samples.arSco fixes the white dwarf light near (-.61,-.06,0)
and the companion at (.38,.08,0). Only the latter has a resolved opaque
photosphere. makeDonorPhotosphere uses radius .245 and binaryDepth shared
with effect 57. The 20304-index sphere tested and wrote depth without
blending. The separate 8467 points tested depth with blending and no depth
writes. The 6100 surface samples retain their facing mask. The white dwarf
remains unresolved. Projected beat and surface centroids were about 144 px
apart at 180 s dwell. Front and back depths were ordered. Existing landmark
and galaxy hide values stayed -1 and 0 in dwell. No forced eclipse.

Only the illustrative local brightness beat continues. Five cycles per
44 s give 8.8 s playback per observed 118 s beat. Both channel offsets
persist through departure. No new orbital solution, surface spin or
beam path inferred. Review subtle variation, companion rim, faint white
dwarf against the stellar field and depth during withdrawal.

### NGC 300 ULX-1

ReachV13Stage3Samples.ulx supplies 5900 disc, 450 core and two groups
of 5200 funnel samples. These are emission only. Effect 23 changes gain
on the funnel channels. Its original phase 38p + 12p squared reaches
50 radians with slope 62 at normalized demonstration end. Continue
at 62/36 rad/s modulo a cycle on the same elapsed subject clock through
departure. This preserves phase and velocity without extrapolating
spin-up. The disc and core remain steady. The card identifies the
illustration. The same historical host mask (galaxy 16) remains active.

At 180 s dwell the range was 3.865 presentation radii. Projected upper,
core and lower centroids were near (740,320), (756,412), (773,503) px.
The blue funnel and bright disc were distinct in the inspected views.
Core and disc overlap. Check central glare, faint edges against the
background spiral, pulse comprehension and departure in native playback.
Centroids are seeded model estimates projected with live draw matrices.

## Focused validation

[Validation](remediation04-stage04c-25/numeric/validation.json) /
[Provenance](remediation04-stage04c-25/numeric/provenance.json) /
[Protection](remediation04-stage04c-25/numeric/protected-state.json)

- Typecheck, isolated D-H and offline package builds passed with chunk
  warnings. Reused isolated host. Checkpoint manifest matched 542 files.
  Candidate 542, offline 72. Planner passed 281 plans and isolation checks.
- Recipe suite passed 139 identities, 280 revisions and 137 historical
  spatial checks. Six focused director behavior hashes matched 3b946ea.
  Raw transit pins differ. No full-route replay.
- timing.mjs passed 36 visits, both directions at demo only, 60, 360,
  600, 1800 and 3600 s. Tested cumulative selection, eight historical
  samples, joins, partitioning, restore, card continuity and departure
  panorama frame validity. 738 pose comparisons. Initial global-only
  interpretation of Arrokoth travel exceeded the local join threshold.
  Across 1.1 ms the camera moved up to .000502 radii with its orbiting
  target. Subtracting measured anchor travel left at most 3.0e-9 radii.
  Original global checks retained. Both fixed targets returned zero
  sampled positional deltas including the compact ULX. Local limits
  .0002 at joins and 1e-7 otherwise. Retain moving-frame audit in 04D.
- Headless Edge 1280 x 720 and 3840 x 720. Sampled motion uniforms
  agreed with expected phase within 1e-5 rad. Three boards and three
  decoded 24-frame WebPs passed countdown, distinct center and ZIP checks.
  Deterministic seeks do not certify real-time pacing or physical seams.
- Opening changes since 04C-24 were 39 production profile or log paths.
  The owner log recorded normal input exit and pagehide checkpoint event.
  During this stage 11990/11990 files matched, installed 105/105, Windows
  selection unchanged, no locks or marker hits. No semantic identity claim.

## Carry-forward and stop

Retain every 04C-24 disposition and inherited obligation including both
Milky Way exceptions, the two-second 3C 236 settle, priority SN 1885A,
Milky Way, Zigzag and 3C 279 checks, historical EHT, Stage 05 Halley,
all subject checks above, late arrival, cards, distance clarity, both
directions, physical seams, long holds and departure. After acceptance,
04D must audit camera assertions and produce one deduplicated actionable
Stage 06 register retaining sources and priorities, separating mandatory
technical checks, owner-native art, performance and restoration
certification, and optional work. No native fullscreen testing,
performance certification, install, promotion or remote writes.

## Aster disposition

Accepted intact without corrective work or additional regression runs.
- Arrokoth accelerated rotation, departure orientation and moving-anchor
  comparison accepted. Audit the latter in 04D. Eight non-manifold edges
  are a confirmed defect requiring Stage 05 disposition with Halley and
  shared 67P infrastructure. No automatic mesher rewrite. Aster saw a very
  dark first animation frame versus an illuminated prepared board entry.
  Cause unknown. Prioritize ordinary arrival preparation, cold restore,
  emergence gaps, opacity, neck geometry, lighting and shadows.
- AR Scorpii beat, binary geometry and departure phase accepted. Prioritize
  beat visibility, identification of the unresolved white dwarf, background
  separation and sustained size. Preserve scale and avoid invented orbits.
- NGC 300 ULX-1 terminal velocity accepted without extending spin-up.
  Retain funnel contrast, glare, pulse comprehension, host separation and
  departure continuity.
