# Stage 04C-16 | Remaining Stage 3 subjects

Aster technical acceptance. 79 implemented, 79 technically accepted, 0 awaiting
review and 31 remaining. Owner-native artistic acceptance pending. Zero
production endpoint approvals. No work started on the next batch.

[Boards, original animations and isolated Destination Planner commands](remediation04-stage04c-16/README.md)
include tokens 28, 76 and 121, both FROM choices and revision and duration
controls. [Roster](remediation04-stage04c-16/numeric/roster.json) and
[exact inventories](remediation04-stage04c-16/numeric/inventory.json)
identify the complete change set. Both indexes remain empty of changes.

## Scope and implementation

Universe ReachRecipeRevisions.ts extends candidate-04c-15 by exactly three
revision 2 selections on candidate-04c-16. V17SubjectMotion.ts resolves
CameraObservation04C16.ts. Each keeps its revision 1 demonstration, 24 s
duration, terminal reveal and environmental rendering. The existing dwell
clock drives a bounded sky-north orbit with an 18 s ramp and no new subject
cycle. Halley and NGC 602 also settle once over at most 24 s using the
04C-15 displacement convention. Zero dwell leaves the historical pose.
No anchor, itinerary, band, renderer, particle generator or default selection
changed. The V17 and D-H turnaround stays at Hercules A.

ReachVoyageDirector.updateObservationComposition takes the live destination
center for the two body-based views without catalogue points and uses the
600,000 km presentation radius for Halley's settling move. The first
departure restoration test exposed an unavailable revision. Eta's departure
body is l-etacar but its source recipe belongs to star:l3. restore now resolves
the outgoing motion by current stop ID, consistent with JourneyState's
destination check. The physical source ID and incoming pin stay separate.
The 04C-17 regression corrected the physical ID example in this report.
No checkpoint field or migration changed. main.ts narrows only the new
Halley and NGC 602 motion cards. Eta retains its historical placement.

## Visual evidence

[Browser measurements](remediation04-stage04c-16/numeric/browser-review.json)
use the seeded ReachStage3Samples positions, recorded WebGL basis, view
and projection, and actual card rectangles. All settled samples had positive
camera depth, zero covered and zero offscreen point centers. Numbers below
are minimum settled margins in pixels at 1280 x 720. Each encounter also
passed a 3840 x 720 outbound check. Sprite fringes can exceed center bounds.
RGB means sample the composited scene, including environmental light.

| Encounter | Cap and rate in degrees and degrees/s | Edge out / back | Card out / back |
| --- | --- | --- | --- |
| Halley | 0.7 / 0.005 | 40.85 / 96.20 | 19.98 / 71.01 |
| Eta Carinae | 1 / 0.007 | 86.77 / 96.09 | 22.74 / 17.42 |
| NGC 602 | 0.8 / 0.006 | 28.49 / 46.76 | 105.99 / 91.44 |

- Halley preflight covered 2,182 outbound and 4,756 inbound points.
  A trial left card covered the core under the shifted projection. The
  submitted right card stays on one side. Settling retains the 4,100-point
  coma and all 27 tail strands. At late dwell, core to farthest local-x
  ion and dust samples span about 859 and 510 px outbound, 626 and 485
  inbound. Historical effect 4 stops advancing at progress 1. The active
  1986 reconstruction is distinct from live ephemeris geometry. The 5.5 km
  radius body in solarSystem.ts remains subpixel at these ranges. The
  bright coma does not prove a resolved physical nucleus. Outbound layer
  opacity settles at 0.867 under the historical distance fade.
- Halley's reference is independent of the camera. reachStage3Axes passed
  three non-collinear Sun-relative inputs and 123 reversed reachStage3Pose
  pairs including aim and orientation. Live positions changed and the axis
  agreed with the Sun-to-body vector at ten dwell samples. Reconstructing
  the body from the catalogue camera uniform plus the relative layer center
  gave a maximum unit-vector residual below 7e-8 against rendered +x.
  All generated tail centers are on the positive-x side. Four intermediate
  demonstration restores per visit and mid-settle continuations passed.
- Eta retains the historical Homunculus reconstruction, waist and central
  source with two 7,600-point shells. Late projected shell centroids
  bracket the source, 235 and 256 px apart outbound and inbound respectively.
  The 380 central samples averaged above 236 in each RGB channel. The
  surrounding star field overlaps the upper lobe outbound. No added aging,
  band transition or lobe expansion.
- NGC 602 preflight covered 600 and 1,587 points and cropped gas. The
  submitted narrower left card and settling move expose the 15,600 gas
  samples, 3,300 blue field samples and 240 young stars. Late outbound
  mean RGB at gas and young-star centers was 58/40/32 and 43/54/64.
  The oblique return retains the background field and foreground ridges.

The landmark and galaxy uniforms were checked separately. NGC 602 hid
landmark 20 (l-ngc602) with galaxy index 4. Halley had no hidden landmark
and galaxy index 0. Eta had galaxy index 0 and hidden landmark 3 (l-etacar).
main.ts also requests suppression of l-carina (2), but LandmarkSprites.update
has one hide uniform and the later current-system match wins. This does
not establish simultaneous sprite suppression or prove every background
layer is absent. All nine candidate visits released their encounter VAO
and returned to landmark index -1 at the next cruise. No renderer changes.

## Focused validation

[Numeric results](remediation04-stage04c-16/numeric/validation.json) and
[build and media hashes](remediation04-stage04c-16/numeric/provenance.json)
record the tested scope.

- TypeScript and offline Vite build passed with the chunk-size advisory.
  Isolated development and Planner bundles matched. The reference bundle
  matched the 04C-15 review manifest. Eta and NGC 602 were captured before
  the Halley-only clearance adjustment. Both build fingerprints are recorded.
- test-reach-recipes.mjs passed with 139 identities, 249 revisions and
  historical output matching the 3b946ea fixture. Six focused historical
  director walks matched the 04B-5 hashes with zero errors. Planner retained
  all 250 stops and all prior review entries. Only three @2 choices were
  appended. ReviewPlanSelfTest passed 219 plans and isolation checks.
- test-reach-stage04b-3.mjs passed 36 directional visits at 24, 60, 360,
  600, 1800 and 3600 seconds. Checked joins, revisions across restoration,
  split settling, departure transport, card timing and bounded angles.
  Six follower departure frames matched. The 04C-15 relative epsilon
  assertion is reused unchanged. No broader tolerance or framework change.
- Three boards and three original animated WebPs passed ZIP CRC and byte
  comparison. Each contains 24 distinct decoded frames, distinct decoded
  and source center crops and 24 verified countdowns. Inspected all boards
  and frames 0, 3, 9, 16 and 23 of each animation. These deterministic
  seeks are time-compressed samples. Continuous native playback is pending.
- No interrupted destination-jump test, full-route replay, performance
  matrix, native fullscreen session, push, installation, production
  activation, Windows change or owner-profile write by this workflow.

## Protected state

The [04C-15 disposition](REACH-V17-REMEDIATION-04-STAGE-04C-15.md)
retains the 82-path ordinary-playback exception and decoded journey
evidence. No claim of full 04C-15 hash identity. Separate local checkpoints
Universe 0494462 and Screensaver 29d7603 were clean before this stage.
The [fresh baseline](remediation04-stage04c-16/numeric/baseline.json)
recorded 11,987 files after disposition. Relative to the previous scan,
39 profile/log paths differed, with last write at 14:37:58 UTC before
the 14:46:33 UTC baseline. No installed or rollback change, selection
difference, unreadable file or development marker was reported.
The [closing scan](remediation04-stage04c-16/numeric/protected-state.json)
at 14:58:18 UTC found 105/105 installed matches, no rollback or Windows
selection difference, unchanged settings.json and no detected development
marker in readable data. Protected-state equality is **unverified**.
There were 62 production profile/log differences (61 WebView2, one log).
29 readable hashes changed and two were added. Of 31 baseline paths absent
from the closing hashes, 30 were unreadable and one was a BrowserMetrics
file. There were 31 unreadable paths in total. Absence is not evidence of
deletion. The production log write at 14:46:24 UTC overlaps baseline
collection and a Local Storage journal timestamp reached 14:54:18 UTC.
These findings are consistent with concurrent activity. Attribution and
semantic journey continuity for this new interval remain unverified.
The previous Gate A disposition applies only to 04C-15. No second
reconciliation, retry, repair or production interaction was attempted.
The owner accepts this verification exception for isolated development.
Carry semantic journey verification into consolidated pre-promotion acceptance.

## Stage 06 and next recommendation

Retain every prior obligation, especially Fermi Bubbles and Hercules A
native contrast. At Stage 04D produce one consolidated, deduplicated Stage
06 acceptance checklist and audit camera-bound floating-point assertions
for consistency and meaningful coverage. No refactor authorized.

- Preserve Centaurus A dust-lane contrast and upper outflow clipping,
  M87 optical knot definition and compact-source handoff, Fornax A shell
  and host contrast, Antennae overlap, faint tidal ends and settling,
  Tadpole reversed framing, settling and visible card-side change,
  narrow-card readability, close-pass obstruction and masking limitations,
  Hoag ring contrast, nucleus and gap and both native Hoag-Hercules legs.
- Inspect Halley's ion and dust contrast, distance fade, moving anti-solar
  alignment, subpixel body, inbound reversal and both settling moves.
  Check Eta's waist, source, lobes against the star field and overlapping
  Carina masks. Check NGC 602 stars, faint gas relief, depth, host context
  and suppression on entry and release. Verify follower and native joins.
- Check contiguous demonstrations and settling before deciding on any
  further card change. Outbound midpoint rectangles include 1,210 Halley,
  68 Eta and 1,748 NGC 602 point centers. Halley's far tail and NGC 602's
  outer gas still cross the frame or card at observation entry. Verify
  short visits, narrow text and panorama continuity.

Recommend the remaining four legacy Stage 1 presentations together for
their shared 24 s camera and environmental masking checks. These are
Sagittarius Dwarf and Tidal Stream, Markarian's Chain, M82 Galactic Wind
and NGC 4650A Polar-ring Galaxy. Recommendation only.

## Aster checkpoint disposition

All three compositions accepted intact after independent review of each
board, five frames per clip, six ZIP members and 24 distinct frames per
animation. Retain both settling moves and narrower cards, Eta's unchanged
card, the single-hide-uniform limitation and the outgoing stop identity
correction. Physical source, outgoing recipe and incoming pin remain distinct.
The 62 differences and 31 unreadable paths establish neither full identity
nor semantic continuity. See the protected-state policy in both AGENTS.md
files and the roadmap. The review inventory predates these policy additions.
