# Reach V17 Remediation 04 Stage 04C-15

76 implemented, 76 technically accepted, 0 awaiting review, 34 remaining.
Owner-native artistic acceptance pending. Zero production endpoint approvals.

[Six comparison boards, original animated WebPs, ZIP and isolated Planner commands](remediation04-stage04c-15/README.md)

## Accepted checkpoint

Aster accepted [04C-14](REACH-V17-REMEDIATION-04-STAGE-04C-14.md) at
70/70/0/40. All submitted source, tooling, media and ZIP hashes matched.
The four archive members matched the retained originals. Exact inventories
and staged whitespace checks passed. Universe a28c8d5 (4 paths) and
Screensaver 7808496 (20 paths) were clean before 04C-15. Both terminal
bands, Radio Arc placement and the batch-specific assertion remain intact.

## Candidate and evidence

ReachRecipeRevisions.ts adds six revision 2 observations to cumulative
candidate-04c-15. V17SubjectMotion.subjectMotion resolves the new
CameraObservation04C15.ts definitions. Every demonstration still uses
ReachStage3.reachStage3Axes and reachStage3Pose for 24 seconds. Progress
stays at one in observation. The bounded local-up arcs use the existing
18-second maximum ramps. No renderer, sample, brightness, jet, band cycle,
scientific anchor, route, save schema or production approval change.

The two extended tails needed more framing than an orbit alone could
provide. The new optional overview in ReachVoyageDirector.updateObservationComposition
applies the difference between two camera-local displacements before the
existing orbit. It runs only for the assigned motion definitions. A cubic
ease starts at zero and ends at rest after 24 dwell seconds or the available
dwell if shorter. Restoring a saved pose does not reapply prior displacement.
Immediate departure uses the unmodified historical endpoint.

Measurements use headless Edge at 1280 x 720 in both directions and
3840 x 720 outbound. The ranges below cover nine settled samples per
galaxy. package-review.py projects ReachStage3Samples reference curves
and every generated point center using the captured draw matrices and
the same Rng seed as ReachStage1View.create. Point clearance excludes
sprite radius. RGB values are image samples, not calibrated photometry.
Wide captures are single viewports. They do not establish physical seams.

| Encounter | Token | Max degrees | Max degrees/s | Settled feature measurements |
| --- | --- | --- | --- | --- |
| Centaurus A | 105 | 0.70 | 0.005 | Lane horizontal span 398.9-400.6 px |
| M87 | 117 | 0.50 | 0.004 | Jet chord 306.7-371.0 px, minimum knot spacing 19.2 px |
| Fornax A | 124 | 0.80 | 0.006 | Lobe centers 493.0-514.8 px apart |
| Antennae | 123 | 0.60 | 0.004 | Nuclei 138.0-161.3 px apart, tail tips 818.2-888.6 px apart |
| Tadpole | 126 | 0.45 | 0.003 | Host to tail tip 563.2-765.4 px |
| Hoag's Object | 127 | 1.00 | 0.007 | Ring radii 141.8-173.6 px |

### Card evidence and morphology

The outbound preflight at 24.1 s placed 241 M87, 722 Fornax, 967
Antennae and 5724 Tadpole point centers under the card. Inbound Fornax
also had 81 at 3592 s. Only these four motion cards use revised placements
in src/main.ts. M87, Fornax and Antennae use the narrow right placement.
Tadpole preserves the historical demonstration placement and switches to
narrow left at terminal progress. The first trial used left throughout and
obscured the spiral at 15.36 s. The final recapture shows the spiral clear.
Narrow cards are 256 px at 1280 and 340 px at 3840. Centaurus and Hoag
retain automatic placement. No generated point center fell under any
settled card. Close demonstration views still crop or overlay some points.

- Centaurus A retains 15500 warm host points, 3300 lane-edge points and
  5800 outflow points. Effect 8 keeps the ray crossing and midplane
  suppression. The central lane sampled 40.4-66.0 percent darker than
  the mean of two flanks at local offsets +/-0.12. Three outer outflow
  centers extend above the inherited outbound frame by up to about 7 px.
  The lane and host are clear. No inferred dust or light changes.
- M87 retains 10400 spheroid and 9900 jet points. Effect 5 retains the
  historical gain during demonstration and holds its terminal progress.
  The g25 galaxy and jet are separate from the m87star system body.
  Planner token 117 is the galaxy. Its outbound departure names M87*.
  No compact source was added to this scene.
- Fornax A retains the optical host and two 6800-point false-colour
  shells. Effect 6 starts lobe samples at progress 0.28-0.43 and takes
  0.36 to reveal each. The optical opening gives way to both lobes.
  Nominal inner space 145.0-179.3 px, with the host between them.
- Antennae preserves two spirals, the overlap and both streams.
  Inbound preflight lost 349 point centers beyond the frame. Local
  camera shifts in presentation radii are (0,-.18,.29) outbound and
  (-.1,-.5,.29) inbound. All 21800 centers fit after settling.
- Tadpole preserves its 8900-point host and 11600-point tail. The inbound
  endpoint is the outbound opening, close to the host. Preflight clipped
  5495 inbound point centers. At final outbound observation entry 773
  centers still lie past the edge. Shifts (.57,0,0) outbound and
  (.72,0,2.4) inbound bring the entire trail into the settled samples.
  The larger return pullback and the visible card switch need native review.
- Hoag retains the inclined detached ring, including the historical
  0.56-0.80 reveal. Across 24 outbound clip frames, fixed apertures
  measured nucleus 234.3-235.1, gap 2.6-4.7 and ring 26.8-29.3 on
  the 0-255 mean RGB scale. The gap stayed darker than both regions.

### Independent masking checks

The new masks.js distinguishes galaxy points from instanced landmark
quads using their shader uniforms. Galaxy hide indices were 17 or -1,
25, 51 or -1 and 54 or -1 respectively. All four hosts remained below
six model radii, where galaxy.vert gives the ordinary sprite zero gain.
The authored draw opacity was one. In main.ts the matching Stage 3
GalaxyCloud opacity is multiplied by one minus that value. Thus no
duplicate catalogue host is expected at these samples. This cloud check
combines code and measured opacity, not an independent GPU cloud counter.

Tadpole and Hoag use black landmark definitions. LandmarkSprites.ts
maps those to kind -1 and landmark.vert suppresses negative kinds.
Their galaxy and landmark hide indices both read -1. The anchor is
nonluminous without hiding unrelated environmental landmarks.
Each candidate visit retained one point VAO and released it by next cruise.

## Focused validation

- TypeScript and offline build passed (72 files), with Vite chunk advisory.
  The isolated D-H bundle and Planner web manifests match across 542 files.
  The historical capture bundle matches 04C-14. After the Tadpole-only
  card guard, rebuilt both outputs and recaptured Tadpole. The other five
  retain their prior captures. Both build hashes are in provenance.
- 139 identities and 246 revisions. All prior Planner entries retained.
  Six additions only, 250 unchanged stops, 213 review plans passed.
  Historical 137 spatial paths and two executable pilots matched.
  All 12 accepted directional records including both hashes and transit
  pins match the 04B-5 director reference.
- test-reach-stage04b-3.mjs passed 72 visits at 24, 60, 360, 600,
  1800 and 3600 total seconds in both directions. Tested both joins,
  zero dwell, card, arc, selection and saved approach, dwell and departure.
  Twelve one-hour departure payloads matched followers. The new end-angle
  check uses relative Number.EPSILON against ramp-limited travel only
  for this batch. Existing camera bounds and tolerances remain unchanged.
- Tadpole inbound offset, aim and orientation exactly matched outbound
  at complementary progress for 41 samples. Restored both directions at
  10, 40, 75 and 95 percent and advanced 0.1 s. Both tidal recipes also
  restored at 12 dwell seconds and matched separately stepped poses.
- A focused 360 s Hoag visit continued into Hercules A and back. Both
  departures and restored cruises pinned the incoming revision 2 even
  under accepted-channel restoration. Checked source, next stop, leg,
  indices 249 then 248, direction, cruise pose after one second,
  arrival and restored demonstration pose. Direction reverses at
  Hercules A and remains inbound on return to Hoag.
- Reviewed six boards and decoded frames 0, 6, 12, 18 and 23 of each
  original WebP. Each has 24 distinct frames, distinct source and decoded
  center crops and matched countdowns. The 12 ZIP members passed CRC
  and matched retained originals byte for byte.
- A final repeat with the generator exports produced byte-identical
  72-visit timing evidence. Exact unstaged paths and whitespace checked
  across 5 Universe and 28 Screensaver files. Both indexes are empty.
- Protected-state exception. The baseline matched 04C-14. The later
  scan matched 11927 hashes, all 105 installed manifest entries,
  rollback files and Windows selection. No unreadable files or development
  markers. Across the interruption, 82 production WebView2/profile and
  log paths differed (40 modified, 20 added, 22 removed), including
  Local Storage. Latest recorded write for added or modified files was
  14:21:03 UTC, before the resumed Tadpole captures. Removed paths have
  no final timestamp. The cause and semantic journey state are unverified.
  No test used the production profile and no attempt was made to restore,
  edit or clear it. Do not claim full protected-state identity.
- No interrupted destination-jump rerun, full-route replay, performance
  matrix, native fullscreen, installation, Windows changes, owner-profile
  writes, production activation or remote writes.

[Validation](remediation04-stage04c-15/numeric/validation.json) /
[Browser evidence](remediation04-stage04c-15/numeric/browser-review.json) /
[Provenance](remediation04-stage04c-15/numeric/provenance.json) /
[Protected state](remediation04-stage04c-15/numeric/protected-state.json) /
[Inventories](remediation04-stage04c-15/numeric/inventory.json) /
[Roster](remediation04-stage04c-15/numeric/roster.json)

## Carry-forward and review boundary

Retain all prior Stage 06 obligations through 04C-14, including priority
Fermi Bubbles and Hercules A contrast and ring detail in ordinary lighting.
During 04D produce one consolidated, deduplicated Stage 06 acceptance
checklist. Also audit all accumulated camera-bound floating-point assertions
for consistency and meaningful coverage. No refactor is authorized.

- Barnard 68 needs native checks of silhouette, faint companion, inbound
  edge, reddening, infrared recovery and relative motion. Sampled catalogue
  clearance does not establish general foreground-depth correctness.
  Retain the historical multiplicative screen limitation.
- Radio Arc needs individual strands, faint ends, Sickle and Pistol,
  background contrast and right-card clearance. Inspect the magnified
  obstruction in contiguous native playback before considering changes.
  Check both encounters' transitions, label timing and sustained continuity.
- Add native Centaurus lane contrast and upper edge, M87 knot definition
  and compact-source handoff, Fornax shell and host contrast, Antennae
  overlap and faint ends, Tadpole reversed framing, both settling moves,
  close-pass obstructions, narrow card readability and Tadpole side change.
  Check Hoag ring, gap and nucleus and both legs across the turnaround.
  Retain physical panorama, masking, continuous playback and ordinary
  workload checks. Headless evidence does not certify these.

Recommend the remaining Stage 3 subjects together for planning. Halley,
Eta Carinae and NGC 602 share the pose and sample machinery. Separate
the two body-scale checks from NGC 602's landmark suppression and verify
Halley's moving anti-solar basis and reversed return independently.
No 04C-16 work begun. Review closed below.

## Gate A disposition and technical acceptance

Ordinary production playback explains the exception. Preserve the
[original scan](remediation04-stage04c-15/numeric/protected-state.json).
No full hash identity. The owner confirmed normal screensaver activation.
The production reach-20261212.log prefix matched the 04C-15 final hash.
Local /s launches at 08:17:44, 08:22:51 and 09:11:46 used installed
assets and closed by mouse at 08:17:45, 09:04:19 and 09:21:03, each
with pagehide delivery. Browser errors were missing favicon requests.
A later 09:32 session falls outside this comparison. No independent
parent-process trace was available. The owner account, arguments and
timing support ordinary activation, not provenance for each file write.

Of 82 profile/log deltas, 41 added or modified timestamps fall in
playback minutes. Nineteen older timestamps and 22 removed paths cannot
be individually timed. Component rules, cache and Local Storage turnover
are consistent with this activity. Development review.mjs used fresh
edge-review-profile directories under artifacts and explicit user-data-dir.
No development markers were found. Settings.json, Windows selection,
installed manifest and rollbacks matched.

Used the read-only table and journal decoders from artifacts/v17-install/
read-journey.py in memory. Table 001064.ldb matched the post-run hash.
The first 15917 bytes of 001063.log exactly matched the post-run journal
hash, excluding subsequent playback. All nine older values (v1 and
v9-v16) matched checkpoints-before.jsonl by raw SHA-256. Thirteen V17
records, sequences 39920-39945, progressed inbound on Refsdal at index
227 from 360.07 to 787.24 of 851.50 cruise seconds, then observation,
then 3C 279 at index 226 from zero to 39.43 of 630.13 cruise seconds.
Completed km rose from 1.1740709612932314e24 to 1.181297157177178e24.
Round trips stayed zero. No deletion, reset or replacement evident.
This supports continuity in the retained records. Compaction prevents
reconstructing every earlier save. No repair or profile write performed.

Aster accepted all six compositions, revised cards, bounded settling,
Tadpole reversal and Hoag turnaround checks intact. Six boards and
sampled clips reviewed independently, with ZIP integrity, 12 members
and 24 distinct frames per animation confirmed. Keep masking limitations
and all native obligations above. Fresh baseline follows this checkpoint.
