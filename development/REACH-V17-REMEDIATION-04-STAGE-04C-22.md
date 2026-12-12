# Stage 04C-22 | One-sided V17 shots

**99 implemented / 99 technically accepted / 0 awaiting review / 11 remaining.**
Aster accepted PDS 70, Slug Nebula and SDSS J1531+3414 intact. Owner-native artistic acceptance pending. Zero
production endpoint approvals. Stage 04C-23 has not begun.

[Boards, original WebPs and isolated Planner commands](remediation04-stage04c-22/README.md)
| [Roster](remediation04-stage04c-22/numeric/roster.json)
| [Inventory](remediation04-stage04c-22/numeric/inventory.json)

## Checkpoint and implementation

Aster accepted [04C-21](REACH-V17-REMEDIATION-04-STAGE-04C-21.md)
intact at 96/96/0/14. Local checkpoints Universe e4062c4 and Screensaver
bba94d6 matched the submitted inventories of 3 and 26 paths. Cached
whitespace passed and decoded staged roadmap text confirmed acceptance
and counts. Both trees were clean before starting 04C-22.
Final inherited-row comparison caught an encoding error in the Bootes Void
label. One-line 04C-21 roster follow-up db9dc29 used the decoded Planner
name. The review inventory uses this updated host base. Both indexes
are empty. Review changes comprise 4 Universe and 23 Screensaver paths.

Proven by code. ReachRecipeRevisions.ts registers spatial revision 2
from each historical revision 1, selectable together over candidate-04c-21
on candidate-04c-22. V17SubjectMotion.ts resolves CameraObservation04C22.ts.
reachV17Stage2Pose in ReachV17Stage2.ts excludes PDS 70
from inbound mirroring and sets aroundTarget for the close zoom.
ReachV17Stage4.ts passes false to reachV17ShotPose for both other scenes.
ReachV17Stage1.ts retains the authored interpolation, roll and FOV scaling.
Actual approach legs differ, with the same one-sided demonstration on return.
No path reversal or forced mirror.

After the original endpoint, ReachVoyageDirector applies the existing local
displacement over min(24 s, dwell), easing at both ends. Its bounded turn
ramps over 18 s and holds at the cap. There is no new animation clock.
ReachStage1View.update and updateReachV17Layers retain the historical
material paths. The shared clock is assigned, but none of these three
linked trace programs has an active clock uniform, including during
departure. No existing orbital or flow animation was found to continue.
No renderer, model, evolution, anchor, save, migration, reset or host
runtime changes. No previous candidate recipe changed.

## Captured framing and card decision

[WebGL measurements](remediation04-stage04c-22/numeric/browser-review.json)
| [Before and after card comparison](remediation04-stage04c-22/numeric/card-comparison.json)

Outbound projected spans at 1280 x 720, in pixels. Entry is 0.1 s after
the demonstration, mid is halfway through dwell in a 360 s visit, late
is 592 s into a 600 s visit. Measurements use actual trace matrices with
authored positions. They bound selected geometry, excluding diffuse edges.

Encounter | Demo | Turn cap | Entry | Mid | Late
--- | --- | --- | --- | --- | ---
PDS 70 | 50 s | 2.4 deg | 250 x 162 | 434 x 227 | 435 x 220
Slug Nebula | 54 s | 1.5 deg | 358 x 230 | 611 x 341 | 605 x 341
SDSS J1531+3414 | 52 s | 1.6 deg | 270 x 236 | 436 x 364 | 436 x 364

Captured evidence justified the existing one-fifth-width left card limit
in main.ts for these candidate motion cards only. Before narrowing, PDS b
projected at x 364 behind the card ending at 372 at 36 s. Its new edge
is 283. The Slug had four path samples covered at entry, the deepest by
49 px. All clear by at least 59 px now. J1531 had one bead covered at
both 40% and 64% of the demonstration. Both samples now clear by at
least 54 px. Full text fits the three inspected 720p cards, with tight
wrapping and little bottom clearance. During the historical close passes,
parts of the PDS annuli and Slug gas still cross the card and viewport,
and J1531 has offscreen beads. Near-plane crossings make close-pass
bounding boxes poor size measures. No changes to historical zooms.

All sampled dwell features clear the viewport and card, including 24
samples per clip, late outbound, inbound hour and outbound 3840 x 720.
The bounded move helps viewers joining late. After the turn the view
stays quiet. Five-to-ten-minute value depends on morphology and the
persistent explanation. These are time samples, not continuous viewing
or evidence of native smoothness.

### PDS 70

ReachV17Stage2Discs.ts fixes b and c at deprojected July 2019 offsets.
The illustrative bodies are enlarged. The dust scale is 100 au per unit.
The measured bounds use the 73.7 au ridge, 60 au shoulder, star and both
planets. The shoulder spans 350 x 182 mid-dwell. The asymmetric ridge,
dark gap and inner component remain clear in false-colour millimetre light.
The shoulder blends with the ridge. Planet c's flat dust reconstruction is
most legible at 36 s, with a roughly 262 px outer diameter and a 25 px
planet. During dwell the dust spans about 8 px and the star, b and c
about 2.28, 0.70 and 0.73 px. The planets cannot be read as resolved
discs in the sustained view. A late viewer needs the card for that context.

ReachV17Trace.ball and cover composite the physical proxies in depth order
within a traced sphere. The nursery integrates dust around c. At 36 s the
camera depths of c, star and b are .072, .434 and .563 presentation units.
The live draw tests depth, writes no depth and uses ONE / ONE_MINUS_SRC_ALPHA.
In separate diagnostic frames trace.js clears to white and suppresses source
RGB to measure transmitted background before tone mapping. The first byte
read was invalid on this half-float target and discarded. Corrected HDR
reads had zero GL errors. Center transmission at 36 s was zero for all
three. At 230 s it was 0, .508 and .165 for star, b and c, consistent with
partial pixel coverage and surrounding dust. This measures the combined
ray, not individual material opacity or a general occlusion guarantee.

### Slug Nebula

ReachV17Stage4Layers.SLUG preserves the UM 287 lamp, companion, knot,
main thread and spur. The mid-dwell projected paths measure 693 and 279 px.
The quasar patch peaks at RGB 250/251/251. The main cyan ridge remains
connected through the violet waist. The narrower branch is faint against
the galaxy field. The emitter is an unresolved glare source. The UV
false-colour reconstruction shows hydrogen emission, with no propagation.
ReachPilotAstronomy.ts uses a quasar redshift proxy for navigation and
about 460 kpc projected span. The shader uses 160 kpc per unit and one
assumed depth arrangement. The navigation and light-travel distances on
the card are separate from that geometry.

### SDSS J1531+3414

All 19 ordered vec4 uniforms including size matched J1531.beads and size
within 1e-7 across measured frames. Four gas paths connect authored groups,
with shared nodes. The two dimmed older galaxies remain warm behind the
blue-white UV/visible chain. Depth is invented. Minimum center separation
grows from 17.4 to 27.7 px. Mid-dwell blue peaks near all 19 centers range
from 228 to 245. Galaxy peaks are 180/152/116 and 197/177/150. The curved
threads are visible with uneven contrast. The chord between 9 and 16
samples a weak 46/38/60 patch. Chord midpoints approximate connections,
and local peaks include field light. Dense crossings and nearby field
groups complicate a visual count. No star formation or merger advancement.

## Identity and focused validation

Separate transition and terminal samples in each outbound visit used the
04C-21 identity.js star probe and 04C-15 masks.js. HYG count 109401,
hide 0, target and second -1 in all six. PDS also drew 7384 and 47329
star points with hide -1. Galaxy hide 0 for PDS and -1 for both distant
fields. Landmark hide -1 throughout those samples. Galaxy counts were
110058 for PDS, 260000 plus 160000 for Slug and 260000 for J1531.
No HYG entry within one presentation unit of any anchor. This spatial
check cannot exclude projected confusion. No general suppression inferred
from a hide index. No retrospective star verification or field changes.

[Validation](remediation04-stage04c-22/numeric/validation.json)
| [Provenance](remediation04-stage04c-22/numeric/provenance.json)
| [Protected state](remediation04-stage04c-22/numeric/protected-state.json)

- Typecheck, isolated D-H and offline package-mode builds passed with
  Vite size warnings. Reused isolated host assembly. Checkpoint manifest
  matched all 542 files. Candidate Planner bundle 542 files. Rebuilt the
  offline output in a fresh directory to exclude two stale development
  build chunks from the initial output directory. Final inventory 72 files.
  Planner self-test passed 259 candidate plans and accepted/rejection paths.
- test-reach-recipes.mjs passed 137 spatial historical checks, 139 identities,
  269 revisions. Six director-golden-r behavior hashes matched 3b946ea.
  Raw hashes differ under the existing transit pinning contract. Previously
  both null, now cruise revision 1, departure revision 1 or null.
- test-reach-stage04b-3.mjs passed cumulative isolation and 36 visits in
  both directions at demonstration only, 60, 360, 600, 1800 and 3600 s.
  Checked phase joins, restored approaches, settling, departure and six
  matched follower frames. At 3600 s compared historical and candidate
  poses plus restores at 2, 22, 40, 63, 72, 83.5, 95 and 99.9 percent,
  including outbound versus inbound. No trace draw sampled after departure
  in cruise. No resource disposal or performance certification inferred.
- Inspected three boards and frames 0, 3, 9, 16 and 23 per original WebP.
  Each has 24 distinct decoded frames, distinct center crops and matching
  source countdowns. All six ZIP members passed CRC and byte comparison.
- Compared 11988 previous and 11990 current paths. 11948 matched hashes,
  38 changed, 4 added and 2 removed in production WebView2 and log data.
  Installed 105/105, rollback, historical records, owner settings and
  Windows selection unchanged. No unreadable files or development markers.
  Two sampled headless Edge roots used separate stage-local profiles.
  The production log records a panorama at 13:38 and mouse exit with
  pagehide checkpoint delivery at 14:29 local. Changes are consistent
  with playback. Semantic journey continuity remains unresolved.
- No interrupted destination-jump test, full replay, performance matrix,
  native fullscreen testing, installation, production activation, owner
  writes, Windows changes or remote operations.

## Remaining 11 and recommended review sequence

Three batches group common risks while keeping specialist tests separate.
Aster endorsed the four-four-three sequence.

1. Field transitions and host identity (4). **M31N 2008-12a** and
   **SN 1885A** need separate nova and absorption checks against M31.
   **NGC 404 (Mirach's Ghost)** needs foreground separation and its custom
   depth transition. **Milky Way** needs the exterior pose, replacement
   fade, catalogue landmarks and Earth locator. Use independent star,
   galaxy and landmark probes for each.
2. Lensing and changes of scale (4). **Dragon Arc** needs the two-epoch
   near-IR cue. **Einstein Zigzag** needs two-plane image registration
   and source identity. **3C 236** needs giant lobes versus inner double.
   **3C 279** needs 43 versus 230 GHz framing and the historical EHT
   projection. Check each terminal reveal and scale-specific precision.
3. Body and phase specialists (3). **Arrokoth** needs irregular-body
   geometry, lighting and pole checks. **AR Scorpii** needs binary depth,
   masks and beat continuity. **NGC 300 ULX-1** needs effect 23 phase,
   compact-scale precision and funnel visibility. Establish which motion
   may continue before choosing any hold. Keep body tests independent of
   unresolved emission tests.

## Carry-forward

Retain every [04C-21 and inherited obligation](REACH-V17-REMEDIATION-04-STAGE-04C-21.md).
At 04D produce one mandatory deduplicated Stage 06 checklist, audit camera
bound floating-point assertions, consolidate navigation versus presentation
distances on cards, and apply sustained apparent size and late-arrival
criteria roster-wide. Separate measured masking, source inference and
unverified behavior. No refactor. Retain Stage 05 Halley irregular-body
modernization assessment.

Stage 06 priorities include Fermi Bubbles, Hercules A and Sagittarius
stream contrast, LL Pegasi and Pa 30 sustained size, AT2018cow terminal
visibility, and priority Cloud-9 terminal contrast and radio readability.
Check Quipu thin branches, continuity, survey-field separation and close
clipping/card overlap. Check Bullet gas, galaxies, inferred mass, shock
and contour edges. Check DF2 diffuse host, globulars, field confusion
and actual far-field attenuation, still source-only. Check J0313 nucleus
and shell distinction, contrast and local suppression. Use its background
treatment as an assessment reference only. No global change.

For all eight recent subjects retain short budgets, settling continuity,
departure reframing, sustained prominence, native contrast, card readability
and physical panorama seams both ways. Add PDS ridge/shoulder and gap,
planet and compact dust visibility, partial coverage and foreground overlap,
Slug faint spur, filament continuity, lamp and assumed depth comprehension,
J1531 individual count, thread crossings, host distinction and catalogue
confusion. Check historical close clipping, residual gas and disc overlap,
narrow card text size, quiet long holds and late-arriving comprehension.
Keep semantic journey verification open before promotion.

Assess sustained PDS planet and compact dust visibility under partial
coverage for late arrivals, Slug secondary branch contrast and background
separation, and individual J1531 cluster readability and thread contrast.
Check narrowed cards natively. Assess quiet holds across the roster
against five-to-ten-minute observations. No unsupported motion or
arbitrary physical-body enlargement.
