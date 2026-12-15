# Batch 2R2 closeout: Chariklo's rings

## Acceptance

On December 15, 2026 the owner accepted **treatment B, orbiting particles**, as Chariklo's final rings. The owner's
judgement: the ring still looks somewhat geometrically perfect, but its granular structure and irregular material
distribution are substantially more convincing than A and C.

With this, all three Batch 2 scenes have the owner's visual acceptance: Hyperion, Didymos and Dimorphos with the boulder
impact, and Chariklo. Nothing is installed or added to the production voyage.

## What was finalized

- `src/render/smallbody/rings.ts` draws the rings, as B only. The comparison switch and the sheet code are gone.
- The 02R ring shader (A) was removed from `material.ts`. Its measured layout (`RingLook`) stays, because B reads it.
- The orbit guide lines fade out while Chariklo is close. This applies only to the Batch 2 build.
- The build script and Planner launcher no longer take a ring treatment. The A, B and C builds were deleted.
- **Kept:** the review boards, clips and measurements in `artifacts/v18-batch02/review-02r2/`, with all captures.
- **Unchanged:** Saturn and every other ringed or accepted destination. There is no shared ring system.

## Final checks, December 15, 2026 (headless, owner's ordinary desktop)

| Check | Result |
|---|---|
| Final build against the accepted B | Same ring light at all 19 sampled moments (80 to 105% of A, as accepted), same shimmer. Pixel differences no larger than between two runs of one build |
| Geometry and other checks | 30 of 30 pass. Mean radii 385.9 and 399.8 km. Main ring 4.79 to 9.11 km wide. Eccentricity 0.0065. Gap 7.1 to 12.4 km |
| Shimmer not explained by motion | 8.1% at 50 s, 2.6% at 97 s, 2.9% at 150 s. A: 3.6, 2.0, 1.8% |
| Whole-ring brightness between frames | Changes 0.3% at most |
| Three-display seams, after the last width change | Ring position within 2.5 px across each seam. A: within 2.4 px |
| Speed, one display | Steady 33.3 ms. Longest frame 39 ms. None over 50 ms |
| Speed, three displays | Steady 33.3 ms, 95% of frames within 38.9 ms. Longest frame 50.1 ms, once |
| Preparation | 0.24 s first visit, 0.07 s second start |
| Memory, one and three displays | 1,125 and 2,722 MB private; 360 and 1,046 MB graphics. Same as A |
| Clock, restart, displays | No steps back. Restart mid-visit and during departure resumes within 0.21 s. Three displays show the same moment and view |
| Release after departure | All Chariklo resources returned. No errors |
| Hyperion, Didymos and Dimorphos | Back-to-back pictures match the 02R build within the variation between two runs of one build |
| Batch 1 | Recipes, cameras, shaders and cards are the same. Only the shared, inert info table changed, as since Batch 2 began |
| Installed V17.1 RC3 | 111 files match their manifest. The Windows screensaver selection is unchanged |
| Planner launcher | Opens all three Batch 2 scenes from the final build |

## Open limitations

- **Too perfect a shape:** the owner notes that the ring still looks somewhat geometrically perfect. No further change was authorized.
- **Grain far away:** the rings are 15 to 20% dimmer than A from far away, and grainier at middle distance.
- **Speculative parts:** clumps, particle sizes and occasional bright grains are illustrative. The eccentricity values were chosen within the measured limits.
- **Starlight:** close up, the rings hide about twice as much starlight as A did. This follows from the measured optical depth.
- **Card wording:** the card's "reconstructed" line still mentions soft edges, as in the accepted presentation.
- **Not checked:**
  - one validation check still computes ring brightness from the shared depth values, not from the particles;
  - a native fullscreen session, real monitors, and long live viewing by eye.
- **Sources:** the 2025 longitude study and the JWST paper in Science Advances could not be opened. Their summaries and the JWST preprint were used.
- **Saturn:** its rings are left for a separate future stage.

## Planner

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch2 chariklo -RecipeRevision 1 -ObservationSeconds 240
```
