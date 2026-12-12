# Stage 04C-21 | Shared V14 shots

Aster technical acceptance recorded. **96 implemented, 96 technically accepted,
0 awaiting review, 14 remaining.** Owner-native artistic acceptance pending.
Zero production approvals. [Boards, animations and Planner](remediation04-stage04c-21/README.md)
and [roster](remediation04-stage04c-21/numeric/roster.json).

## Checkpoint and scope

04C-20 technically accepted intact at 91/91/0/19. Staged paths matched
the previous manifest (4 Universe, 21 Screensaver). Cached whitespace
checks passed. Local commits 777dd9c and e43f9e7 respectively. A text
decoding error left the roadmap label pending in the latter. Corrected
in a checked one-file follow-up ad630b5. Both trees clean before 04C-21.

Proven by code. ReachRecipeRevisions.ts adds five spatial revision 2
copies to candidate-04c-21 over candidate-04c-20. V17SubjectMotion.ts
resolves CameraObservation04C21.ts. The historical reachV14ShotPose
paths in ReachV14Stage1, ReachV14Stage4, ReachV14Stage3 and
ReachV15Stage1Batch remain intact, including inbound framing.
ReachVoyageDirector applies the camera-local overview delta over the
shorter of dwell and 24 s. An 18 s ramp bounds the existing turn.
The same local shifts apply in each direction from its own endpoint.
Only the camera changes after the demonstration. The final pose holds
once the turn is complete. No simulated evolution, advancing collision,
repeated emission, new physical model, renderer, clock or save changes.
No card moved. Historical descriptions, uncertainty, anchors, environmental
treatment, sample builders, observing cues and previous channels retained.

## Browser evidence and interpretation

[Measurements](remediation04-stage04c-21/numeric/browser-review.json).
Outbound 1280 x 720 projected sample-center extents in pixels. Columns
compare the moment before the demonstration join, mid-dwell in a 360 s
visit and 592 s into a 600 s visit. Bounds include faint samples and
exclude sprite radii. They overstate some visible structures.

Subject | Demo s | Turn cap (degrees) | Join | Mid | Late
--- | --- | --- | --- | --- | ---
Quipu | 47 | 1.8 | 490 x 274 | 582 x 325 | 583 x 326
Bullet Cluster | 45 | 1.2 | 485 x 222 | 570 x 261 | 570 x 262
NGC 1052-DF2 | 45 | 2.4 | 405 x 280 | 600 x 413 | 600 x 413
J0313-1806 | 49 | 1.5 | 443 x 280 | 545 x 340 | 545 x 341
Cloud-9 | 35 | 2.0 | 341 x 230 | 485 x 329 | 484 x 329

Measured WebGL draw counts, effects, progress, matrices and opacity.
Replayed the corresponding TypeScript sample builders with the original
Rng seed and Float32 positions. Feature projections and gains are derived
from that geometry and ReachStage1View.ts shader formulas. Peak RGB
samples include unrelated background light. These checks establish
presentation consistency, not independent astronomical identifications.

- Quipu. Effect 31 reveals the four branches from .27 gain to full by
  58%. Nine spine concentrations span 538 x 207 at mid-dwell. Four
  projected root-to-tip chords measure 135, 190, 98 and 90 px. The
  184 samples per segment connect the schematic nodes. The backbone
  remains readable against the surrounding survey field. The weakest
  links can resemble field gaps. The survey informs the network, while
  the nodes and linking populations are illustrative. At 10.81 s three
  centers cross the left card and nine fall outside the viewport.
  Retain the historical close pass and check it natively. No sustained
  obstruction to justify moving the card across the network.
- Bullet Cluster. Effect 30 brings in rose X-ray gas at 23-39% and
  cyan lensing contours at 51-68%. Terminal optical, gas and contour
  gains .56, .8 and 1. Warm galaxy peaks lie within 10 and 4 px of
  the respective projected contour centroids. The analytic shock nose
  is 22 px from the first optical peak. The 1670-point curved shock
  spans 87 x 144 px. The trailing gas is distinct from the two mass
  groups. Check faint ring edges and local shock overlap. The contours
  represent inferred mass, with no luminous matter added.
- DF2. Effect 48 raises the globulars from .62 to 1 before the diffuse
  body rises from .90 to 1. The 12400-point host surrounds ten bright
  clusters spanning 377 x 197 with 65 px minimum center separation.
  The sparse body remains visible through the busy field. The original
  dark matter uncertainty remains. Check field confusion and bright cores.
- J0313. Effect 41 reveals the offset H-beta shell from .05 to 1 at
  22-51%. At redshift 7.642 the historical unresolved source is still
  the bright knot on the left, 136 px from the shell model center.
  Its local peak is 253/253/252 against 6/3/2 at that center. Check
  near-white nucleus blending into the shell. Preserve the accepted
  anchor, demonstration and contrast reduction. No jet or flare.
- Cloud-9. Effect 54 is a single false-colour 21 cm reveal over the
  environmental field. The 12600 gas samples share one channel. Gain
  rises from .20 through .224 at 8% and .585 at 23% to 1 by 43%,
  remaining there into departure. The center patch peaks at 94/101/116.
  The asymmetry is visible but the faint outer extension can disappear
  against the field. Observed H I, reconstructed morphology, assumed
  M94 distance and uncertain halo interpretation remain separate.
  Neighboring lights are context. No stellar population was added.

Late-arrival assessment from deterministic samples. The network, dual
contours, globular pattern and offset shell remain identifiable without
seeing the reveal. Cloud-9 depends most on contrast and the persistent
radio label. The quiet terminal hold leaves time to read the card but
adds no new event for a five-to-ten-minute viewer. Continuous viewing
value, smoothness and physical display readability require owner review.

## Identity, depth and validation

The older catalogue and galaxyHide probes both read galaxy passes.
The dedicated identity.js probe separately recorded the 109401-point
star pass using both target uniforms and catalogue count, excluding
zero-count draws. Hide index 0 and both targets -1 in all ten outbound
transition and terminal samples. Galaxy and landmark hide indices -1.
The nearest HYG entry is outside one presentation radius for every
subject. This cannot rule out projected overlaps or identify every
background object. No retrospective star-hide claim for prior batches.

main.ts applies far-field multipliers .54 for DF2 and .28 for J0313 at
full opacity. J0313 terminal tier fades measured .24548 and .28. DF2's
measured 110058-point pass has fade 1. Its far-field multiplier is a
source finding only. All sampled dwell centers were in front, inside
the viewport and clear of the card. Also checked inbound hour and
outbound 3840 x 720. Sampled visit VAOs released by cruise.

[Validation](remediation04-stage04c-21/numeric/validation.json) /
[provenance](remediation04-stage04c-21/numeric/provenance.json) /
[exact unstaged inventory](remediation04-stage04c-21/numeric/inventory.json).

- TypeScript, isolated D-H and offline package-mode Vite builds passed.
  Vite chunk-size warning. Sandbox blocked Vite and git child processes
  on first attempt. Authorized rerun passed. Historical 542-file review
  manifest matches 04C-20. Reused isolated host assembly with the new
  542-file Planner bundle used directly for candidate captures.
  ReviewPlanSelfTest passed 253 candidate plans and accepted/rejection paths.
- test-reach-recipes.mjs passed 3b946ea historical checks, 137 spatial
  recipes, 139 identities and 266 revisions. Ten focused director-golden-r
  behavior hashes match 3b946ea. Raw hashes differ with the established
  transit recipe field (cruise pinned to 1, departure 1 or null,
  previously both null).
- test-reach-stage04b-3.mjs passed cumulative isolation, 60 visits in
  both directions across demo only, 60, 360, 600, 1800 and 3600 s,
  phase joins, settling restores, departure and ten matched follower frames.
- Reviewed five boards and decoded frames 0, 3, 9, 16 and 23 per clip.
  Each WebP has 24 distinct decoded frames and center crops. Source
  countdowns matched. Ten ZIP members passed CRC and byte comparison.
- [Protected state](remediation04-stage04c-21/numeric/protected-state.json).
  11988/11988 paths and hashes matched 04C-20. Installed manifest 105/105,
  Windows selection and owner settings unchanged. No unreadable files
  or marker hits. Two sampled headless Edge roots had distinct local stage
  profiles. No Reach host in that sample. Earlier semantic production
  journey verification remains open before promotion.
- No interrupted destination-jump test, full replay, performance matrix,
  native session, installation, owner-profile writes or remote actions.

## Carry-forward

At 04D consolidate every inherited obligation into one deduplicated Stage
06 checklist. Include roster-wide sustained apparent size and late-arrival
comprehension, camera-bound floating-point assertion consistency audit
and information-card consolidation distinguishing navigation from
presentation distances. No refactor. Keep Stage 05 Halley irregular-body
modernization assessment.

Retain priority Fermi Bubbles, Hercules A and Sagittarius stream contrast,
LL Pegasi and Pa 30 sustained size, priority AT2018cow terminal visibility
and late-arrival assessment. FRB 20200120E's existing persistent locator
is a reference only for assessing a historical-site cue. No cow changes.
Retain [all 04C-20 obligations](REACH-V17-REMEDIATION-04-STAGE-04C-20.md),
including Boomerang waist, lobes, blue CO against the Milky Way and right
card, Circinus warp, red/blue groups, muted outflow and spot blending,
both close-pass clipping checks and FRB locator, cluster saturation,
residual rings and host clarity.

For all eight recent subjects check short budgets, settling, departure
reframing, sustained prominence, native contrast, card readability and
physical seams both ways. Add all five subject-specific risks above,
especially Quipu branch continuity and close overlap, Bullet component
distinction, DF2 background competition, shell contrast and Cloud-9's
terminal radio readability. Retain semantic journey verification.

Recommend PDS 70, Slug Nebula and SDSS J1531+3414 together. These three
remaining A1 subjects share one-sided reachV17ShotPose paths. Preserve
PDS 70's special handling. Other remaining encounters include dedicated
camera or image paths. Recommendation only. 04C-22 has not begun.

## Technical acceptance

Aster accepted all five compositions, settling, cards, the independent
star probe for this batch only, historical transit metadata disposition
and 11988/11988 comparison intact. Aster inspected five boards, five
frames per animation and ten archive members, confirming integrity and
24 distinct frames per animation. Retain every limitation above, including
source-only DF2 attenuation. Prioritize Cloud-9 terminal contrast and radio
readability. Use J0313 localized suppression as an assessment reference only.
At 04D separate measured masking, source inference and unverified behavior.
