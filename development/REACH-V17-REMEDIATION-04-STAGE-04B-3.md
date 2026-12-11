# Reach V17 Remediation 04 Stage 04B-3 - dated transient observations

**Status: accepted by Aster as technically complete for isolated development.** Six revision 2 candidates
are available on `candidate-04b-3`. Owner visual acceptance and production endpoint approval remain pending
for all six.

| Stage 04B-2 checkpoint | Local commit |
| --- | --- |
| Universe | `fb6fb7b988c8173873b59d6c4334274f1961e847` |
| Screensaver | `4feffe51507d3c29e168d07c65877457cc13573f` |

Both trees matched the independent closeout inventory and were clean at the checkpoint gate. Staged whitespace
checks passed after removing one trailing space from a retained Vite warning line. Earlier validation was reused.
Aster's dispositions are recorded in the 04B-2 report and roadmap.
[Stage 04B-2 closeout](REACH-V17-REMEDIATION-04-STAGE-04B-2.md#14-aster-acceptance-and-local-checkpoint)

## 1. Encounter compositions

All six retain the original authored demonstration and finite subject endpoint. The table gives playback seconds.
Physical dates identify the observations used to interpret each sequence. Observations acquired on different
dates have no new in-between measurement inferred by the renderer.

| Recipe | Demo / longest dwell | Dwell and departure |
| --- | ---: | --- |
| `l-v838-echo@2` | 24 / 3576 s | Hold the last illuminated dust state. A slow turn of up to 12 degrees reveals the layers around the star. Departure keeps the illumination endpoint. |
| `l-sn1987a@2` | 24 / 3576 s | Hold the brightened ring and fainter outer rings. Turn up to 16 degrees to reveal relative depth. Departure keeps the reconstructed illumination. |
| `l-v13-sn1993j@2` | 40 / 3560 s | Hold the February 2001 shell and earlier comparison radii in the same viewing geometry and scale. Its card identifies the 5 GHz epoch and stays clear at the right. The held shell follows into departure. |
| `l-v12-ngc6946@2` | 50 / 3550 s | After the last flash fades, a slow turn up to 10 degrees reveals the host spiral. The card retains the historical context and no supernova cue starts in dwell or departure. |
| `l-v14-refsdal@2` | 52 / 3548 s | Hold the final field with the four early images faded and SX faint on its decline. Keep fixed viewing geometry so the two apparent host images remain legible. The field and held transient state persist into departure. |
| `l-v16-at2019qiz@2` | 36 / 3564 s | Hold the declining unresolved source against the host, with a steady view that preserves the nuclear association. Departure retains the faint endpoint. |

### Historical and scientific evidence

- **V838 Monocerotis.** The early 2002 outburst progressively lights fixed dust along surfaces of equal excess
  light-travel path. The original shader uses normalized delay and seeded dust geometry, with no calibrated
  calendar date attached to the last frame. Hubble imagery through September 2006 anchors the interpretation.
  The supported endpoint here is the existing final reconstructed illumination state. No dust is moved or
  new outburst triggered. [Bond et al.](https://www.nature.com/articles/nature01508) /
  [Hubble observations through 2006](https://esahubble.org/news/heic0617/)
- **SN 1987A.** Hubble detected the first equatorial hotspot in 1995 and further spots emerged around the ring
  in 1999-2001. The existing renderer seeds local brightening times and leaves ring and ejecta sample coordinates
  fixed. The presentation shows that historical brightening phase in compressed form, without assigning
  an exact year to the fully lit frame. Later fading seen in observations is outside this demonstration.
  [Early hotspot observations](https://ntrs.nasa.gov/citations/19990109644) /
  [Fransson et al.](https://iopscience.iop.org/article/10.1088/2041-8205/806/1/L19)
- **SN 1993J.** The source uses the 22 Nov 1993, 19 Dec 1995, 7 Dec 1998 and 14 Feb 2001 VLBI epochs and
  common-point outer radii of 0.67, 2.11, 3.74 and 4.94 mas. The first three are 8.4 GHz, and the last is
  5 GHz. The card labels the frequency of the displayed radius. The original procedural azimuthal structure,
  false color and crossfade between these radii illustrate the measured sequence. The 2001 state and
  comparison outlines remain unchanged after the last blend. [Marti-Vidal et al., Table 1](https://arxiv.org/html/1007.2552)
- **NGC 6946.** The observed positions and discovery order of SN 1980K, 2002hh, 2004et and 2017eaw are retained.
  The authored flashes run at 6-13, 16-23, 26-33 and 37-44 playback seconds. Shapes, exposure, gaps and
  durations are illustrative. By 50 s their gains are zero. This is a selected history of the host.
  [Richards et al., Table 1](https://arxiv.org/pdf/2007.02778) /
  [Original stage report](REACH-V12-STAGE4-RESULTS.md)
- **Supernova Refsdal.** The source uses existing tangent-plane positions and a shared pulse with S1, S3, S2,
  S4, then SX. The four early images are visibly separate. SX appears at a different image of the host,
  after the first four have faded in the demonstration. Kelly et al. measured the SX-S1 delay at roughly
  376 days, principally using HST near-infrared light curves. The screen spacing between detections is
  illustrative. One fixed false-color palette is used. The D-H card and navigation distinguish the cluster
  lens plane (z=0.544) from the background source (z=1.4888). The late residual is held at the authored
  endpoint. The analytic black-hole lens renderer is outside this scene.
  [Kelly et al.](https://arxiv.org/abs/2305.06377) /
  [Original stage report](REACH-V14-STAGE2-RESULTS.md)
- **AT 2019qiz.** Nicholl et al. report a roughly quadratic optical rise starting 29 +/- 2 days before
  maximum in October 2019, then cooling and decline. The observations extend beyond 100 days after peak.
  The renderer uses an approximate exposure curve with its peak at 0.34 of the demonstration, about
  12.2 playback seconds, and an unresolved nuclear source. Its terminal exposure has no exact calendar
  assignment. The host and the faint terminal source remain visible without extending the light curve.
  [Nicholl et al.](https://arxiv.org/html/2006.02454) /
  [Original stage report](REACH-V16-STAGE4-RESULTS.md)

## 2. Implementation and compatibility

`TransientObservation04B3.ts` defines the six independent candidates. The registry copies each accepted
demonstration and appends the batch to the previous cumulative channel. The existing resolver returns the
transient definition and reuses the established camera functions for the three turning compositions. The
legacy point-layer renderer still consumes progress 1 through dwell and departure. No additional
clock, panorama field, checkpoint field, asset, geometry, shader or resource allocation was required.
The candidate's one card row follows the pinned revision. SN 1993J alone uses the existing fixed card
on the right with a viewport-relative width to clear the complete radio shell. This was confirmed in
outbound 1280x720 and inbound 1024x576 captures. Historical placement, timings and wording keep their
previous paths.

The deterministic 72-visit fixture exercises both travel directions at 60, 360, 600, 1800 and 3600 s,
and at each encounter's exact demonstration budget for zero dwell. It verifies historical pose and clock
parity, incoming pinning across channels, dwell entry and exit, card opacity and endpoint, mid-dwell and
departure restore, panorama payload validation, selected historical cues and the empty production approval
registry. It restores under earlier channels to verify saved revision ownership. The standard recipe golden
passes. The 278-record historical director behavior golden matches the retained baseline, including the one
previously recorded identical error. These are behavioral comparisons, without hardware pixel claims.
[Timing evidence](remediation04-stage04b-3/numeric/timing.json) /
[Director golden comparison](remediation04-stage04b-3/numeric/director-golden.json)

## 3. Readiness, validation and review scope

- Typecheck, a production-mode web build into artifacts, and the rebuilt isolated Planner bundle passed.
  Vite emitted the existing chunk-size advisory. Planner discovery exposes all six revision pairs and
  retained candidates. Its self-test passed 44 candidate plans, plus accepted, isolation and rejection cases.
- The headless Refsdal check sampled the early quad, the state before SX and the delayed SX. Cold page
  restoration reused the inbound dwell checkpoint in a disposable Edge profile. It restored the candidate
  and frozen subject state while recompiling and reattaching the point layer. In held cruise the layer
  compiled before arrival and attached as prepared. On page reload the program was ready at 1365.8 ms,
  before the first draw-bearing callback started at 1366.5 ms. The first recorded Refsdal layer submission
  was at 1408.7 ms, with zero slow shader-link calls after the first callback. This establishes cold program
  preparation and early submission. First-frame pixel identity and a cold browser-driver cache were outside
  this check. [Browser evidence](remediation04-stage04b-3/numeric/browser-review.json)
- One headless board per encounter compares revisions at 360 s and includes a candidate endpoint at 3600 s.
  The boards are deterministic seeks, so tile labels and recorded phase data govern playback time. The
  on-screen countdown can briefly retain a prior label after a seek. No additional motion clips were needed.
- The initial frozen evidence build and the final SN 1993J placement build each have a 542-file manifest.
  The final source change after the first captures was guarded by the SN 1993J candidate card. The
  historical SN 1993J row and other comparison boards retain the first frozen build. The SN 1993J
  candidate retakes and the focused Refsdal preparation check use the final build. Typecheck, builds and those affected captures were repeated after
  the placement correction. The director and recipe paths remain covered by the earlier final checks.
  [Source and bundle SHA-256 values](remediation04-stage04b-3/numeric/provenance.json)
- Renderer work and resource preparation are unchanged. The bounded diagnostics targeted Refsdal's existing
  resource path. There was no full performance matrix, full regression campaign, real-time traversal,
  lens-pilot fixture rerun or native fullscreen session.

## 4. Protected state and review gate

The working bundle lives under the development Planner host. All browser checks used disposable profiles.
Production default selection remains revision 1 and the approved-endpoint registry remains empty.
The final read-only comparison verified 105/105 installed manifest entries, the installed and rollback trees,
and Windows selection. There were zero unreadable files and zero development marker hits. The only
differences were 47 paths in the production WebView2 profile or logs. The secondary Universe worktree was
outside this work. See the final
[read-only protected-state result](remediation04-stage04b-3/numeric/protected-state.json).

Pending owner review includes V838's late echo contrast, the SN 1987A ring composition, SN 1993J card clearance
on owner displays, NGC 6946 pulse visibility and host framing, both Refsdal sites, and AT 2019qiz's terminal
flare and host balance. Stage 06 retains physical panorama and startup, native rollback and recovery,
ordinary-workload memory/performance, the lens-pilot fixture and unattributed Radcliffe arrival spikes.
No material lens-renderer change or issue requiring Claude or Cursor was found.

[Owner preview and review boards](remediation04-stage04b-3/README.md) /
[Roadmap](REACH-DEVELOPMENT-ROADMAP.md)

## 5. Changed-file inventory

- Universe modified `src/main.ts`, `src/reach/ReachRecipeRevisions.ts`, `src/reach/ReachStage1View.ts`,
  `src/reach/ReachVoyageDirector.ts`, `src/reach/recipes/V17SubjectMotion.ts` and `src/ui/UI.ts`.
  Added `src/reach/recipes/TransientObservation04B3.ts`.
- Screensaver modified the timing fixture, recipe golden wrapper, the earlier batch tests' registry counts,
  the shared browser review and protected-state tools, and the roadmap. Added the 04B-3 timing fixture,
  board generator, this report, and the review package. The exact Git inventory is in the local
  `artifacts/v17-remediation04-stage04b-3/working-tree-inventory.txt`.

## 6. Aster acceptance and local checkpoint

Aster reviewed the full report and all six comparison boards.

| Encounter | Aster board disposition |
| --- | --- |
| V838 Monocerotis | Provisionally accepted. Terminal light-echo contrast remains for owner review. |
| SN 1987A | Accepted at board-review level. |
| SN 1993J | Accepted at board-review level, including revised card placement. |
| NGC 6946 | Provisionally accepted. Historical flash visibility remains for owner review. |
| Supernova Refsdal | Accepted at board-review level. |
| AT 2019qiz | Accepted at board-review level. |

The two working-tree inventories matched the closeout record before the acceptance edits. The local
checkpoint reuses the stage validation above and excludes disposable artifacts, builds and profiles.
The Universe checkpoint is `ffe18000ef429926c10e1a31a1b828f8d458f642`. This report is in the matching
Screensaver checkpoint.
