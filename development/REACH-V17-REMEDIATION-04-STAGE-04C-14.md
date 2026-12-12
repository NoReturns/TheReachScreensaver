# Reach V17 Remediation 04 Stage 04C-14

70 implemented, 70 technically accepted, 0 awaiting review, 40 remaining.
Owner-native artistic acceptance pending. Zero production endpoint approvals.

[Boards, original animated WebPs, ZIP and Destination Planner commands](remediation04-stage04c-14/README.md)

## Checkpoint and scope

Aster accepted [04C-13](REACH-V17-REMEDIATION-04-STAGE-04C-13.md)
at 68/68/0/42. Source, tooling and four media hashes matched the submission.
Exact staged paths and whitespace passed for Universe 5ed489c (3 files)
and Screensaver 9b43b30 (19 files). Both were clean before starting 04C-14.
The lens cards, arcs and lens-only assertion were preserved.
Hercules A remains the current V17 and D-H turnaround. The roadmap
distinguishes the eventual CMB last-scattering region from the particle
horizon and retains The Journey Home as future direction only.

ReachRecipeRevisions.ts adds two revision 2 entries to candidate-04c-14,
inheriting revision 1 demonstrations and all previous channel choices.
V17SubjectMotion.subjectMotion resolves CameraObservation04C14.ts.
Both use the existing bounded local-up camera, ramps of at most 18 s
and historicalEndpoint. The card calls ReachV17Stage1.reachV17ViewLabel
because UI.ts gives motion rows precedence. A static caption would lose
the live band. ReachStage1View keeps its historical layer path and effects
61 and 62. No new clocks, loops, emission, evolution, route, navigation,
save, camera arithmetic, production activation or host changes.

## Barnard 68

Token 235. The 46 s demonstration starts in visible light.
reachV17BandMix fades to false-colour near-infrared at 20.24-24.84 s,
holds through 36.80 s and returns at 36.80-41.40 s. Keep visible light
for sustained observation. It preserves the dark silhouette and reddened
boundary. The infrared comparison returns many background stars and
weakens the defining contrast. No alternate endpoint recommended.

Keep the authored outbound terminal offset (1.9, .34, 7), aim input
(-.20, -.10) before vertical framing, with lateral mirroring inbound.
The .8 degree arc at up to .006 degrees/s allows differential motion
against the distant field. At 1280 x 720 a fixed reference on the
background plane moved 10.65 px horizontally during the outbound dwell
while the central clump stayed at x 532.53 px. This is a projected
reference, not tracking an identified star.

ReachV17Stage1Samples.backgroundStars puts all 49240 generated points
at local z -420. Infrared-only stars have zero visible gain.
ReachV17Stage1Layers.cloudFragment multiplies previously drawn light,
attenuating blue more than red. The nine-clump screen adds no light.
At the outbound join the central core averaged black. Mean captured
RGB in the sampled rim was 3.52/2.49/1.64 against 8.56/7.85/7.27 in
the outer field. These are display values, not calibrated photometry.
The nearest stars.bin position across sampled candidate frames was
2.20 pc from the viewer, beyond even the far side of the 4.2-radius
screen. No foreground catalogue star required masking exemption.
The historical screen has no per-star depth exemption for a hypothetical
closer source. This check covers the shipped catalogue and authored
field at sampled poses, not every possible procedural foreground.

Across seven dwell samples the projected main core diameter was
72.16-72.70 px and companion separation 131.05-142.27 px. All clump
centers cleared the existing 340 px left card. Closest inbound margin
15.57 px warrants native inspection of the faint outer edge.

## Galactic Centre Radio Arc

Token 245. The 50 s demonstration opens in false-colour radio, fades
to visible light at 7.5-10.5 s, holds through 16.5 s and restores radio
at 16.5-20.5 s. Keep radio for observation. Visible light hides the
strands and thermal features while restoring the Milky Way background.
The radio return reveals the filaments against the subdued field and
retains the orange Sickle and Pistol region. No alternate endpoint
recommended.

Keep the historical roll, close examination and wider return to
(.55, .42, 4.2), aim input (.05, 0) outbound. Limit the arc to .5 degree
at up to .004 degrees/s to preserve the narrow projected bundles.
The left card visibly clipped strand ends at 1280 x 720, including
at mid-dwell. See the historical hold beside candidate views on the
[board](remediation04-stage04c-14/visual-review/radioarc-board.jpg).
Only the Radio Arc motion card joins the existing right group in
src/main.ts. Width is 320 px at 1280 and 340 px at 3840.
During the magnified return at 18.5 s the strands span the frame
and continue behind the card. The Sickle and central bend remain in
the open region. Full strand clearance applies to sustained views.

ReachV17Stage1Layers.radioArcStrands supplies 8/6/7 strands plus
the bent strand. The measurement uses all 21 x 97 and 65 generated
vertices, ten Sickle anchors and the Pistol center. All cleared the
viewport edges and right card in seven dwell samples. Minimum card
margin 143.0 px. Strand chords 162.46-518.31 px, Sickle span
79.30-82.73 px and Pistol to nearest Sickle anchor 34.25-35.50 px.
The median local blue-minus-red signals at entry were 73, 44, 66 and
82 for the three bundles and bend. Sampling the peak in a 3 x 3
neighborhood along the middle half of each path detects blue ridges
but cannot establish individual strand resolution. 5820 context points.

## Focused evidence

- TypeScript, offline build (72 files), isolated D-H and Planner build
  passed with Vite chunk-size advisory. Reused the development host.
  The 542-file review and Planner manifests match. Historical capture
  bundle matches the 04C-13 candidate manifest.
- 139 identities, 240 revisions. Historical 137 spatial paths and two
  executable pilots passed. Four accepted director records match 04B-5
  exactly including both hashes and transit pins. Barnard outbound
  retains departure:null. All 250 Planner stops and previous review
  entries preserved. Only two revisions appended. 201 launch plans passed.
- test-reach-stage04b-3.mjs passed 24 visits across both directions,
  demo-only, 60, 360, 600, 1800 and 3600 s budgets. Verified joins,
  immediate departure, progress, labels, restoration and bounded arcs.
  Follower transport matched 32 demonstration frames and four departure
  frames at the one-hour budget. Barnard at 1800 s yields
  0.8000000000000002 degrees after the final multiply and divide.
  Only this batch checks exact ramp arithmetic with pinned rates and
  limits. No existing tolerance changed.
- Isolated headless Edge at 1280 x 720 and wide 3840 x 720. Point
  uniform mix sampled at 0, 1, .5 and 0 through the outbound sequence,
  then 0 through observation and departure entry. One point VAO per
  candidate visit, released by next cruise. Reviewed both boards and
  decoded frames 0, 6, 12, 18 and 23 per clip. Each has 24 distinct
  frames and distinct center crops. Countdown checks passed. ZIP CRC
  and all four members match the originals.
- All 11989 protected hashes and 105 installed manifest entries matched.
  No unreadable files, owner-data markers, rollback or Windows selection
  changes. No interrupted destination-jump rerun, full-route replay,
  performance matrix, native fullscreen, installation, push or profile edits.
  Four Universe and 20 Screensaver paths remain unstaged for review.

[Validation](remediation04-stage04c-14/numeric/validation.json) /
[Browser measurements](remediation04-stage04c-14/numeric/browser-review.json) /
[Provenance](remediation04-stage04c-14/numeric/provenance.json) /
[Protected state](remediation04-stage04c-14/numeric/protected-state.json) /
[Inventories](remediation04-stage04c-14/numeric/inventory.json) /
[Roster](remediation04-stage04c-14/numeric/roster.json)

## Stage 06 and review boundary

Retain every inherited Stage 06 obligation through 04C-13. Stage 04D
must produce one consolidated, deduplicated Stage 06 acceptance checklist.
Prioritize Fermi Bubbles and Hercules A contrast under ordinary room
lighting, Hercules A rings, turnaround and departure. Include Einstein
Cross foreground spiral, distinct nucleus and four separated images,
Sunburst companion knots, counterarc and cluster contrast. Retain all
earlier morphology, masking, motion, physical panorama and ordinary
workload checks. Add Barnard silhouette, faint companion and inbound
edge, reddening, infrared recovery, star depth and smooth relative motion.
Check all three radio bundles and kink, faint ends, Sickle and Pistol,
close-pass occlusion, right card and background contrast. Verify both
band transitions, label timing, sustained holds and seams on native displays.

Recommend six Stage 3 galaxies together for review planning. Centaurus A,
M87, Fornax A, Antennae, Tadpole and Hoag's Object share reachStage3Axes
and reachStage3Pose. Check galaxy versus landmark masking separately
and account for the reversed inbound Tadpole path. No 04C-15 work begun.
## Aster technical acceptance

Aster accepted both candidates unchanged, including visible light for
Barnard 68, false-colour radio and the right card for the Radio Arc, and
the batch-specific assertion. Both boards and five frames per clip were
reviewed. ZIP integrity, four members and 24 distinct frames per clip
were independently confirmed. Retain the depth and close-pass limitations
above. At 04D audit camera-bound assertions without refactoring.
