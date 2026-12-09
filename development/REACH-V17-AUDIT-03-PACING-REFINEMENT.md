# Reach V17 Audit 03 - immersive encounter pacing

Aster accepted the Audit 02 development closeout and the Audit 03 pacing
analysis at report-review level on December 9, 2026. Aster prefers C to A
and B for experimental playback. Final timing selection remains open. The
review leaves the accepted D-H route at Universe `77b1a92`, the scientific
anchors and classifications, jump identities and production gates in force.

Keep C selectable as the conservative candidate. Use D to test whether shorter transitions and more deliberately
allocated observation improve the voyage. The modeled timings support that
comparison. Acceptance depends on legibility, camera continuity, cold and
warm preparation, and resource pressure during actual-duration playback.

## Modeled timing

The columns use configured minima, midpoint draws and maxima in seconds.
Each directed row charges the origin hold and departure and the target
cruise. Earth and Hercules A each contribute one hold per round trip.
Midpoints are the deterministic draw used by the windowed comparison.

| Profile | Minimum | Midpoint | Maximum | Midpoint change from A | Cruise / hold changes |
| --- | ---: | ---: | ---: | ---: | ---: |
| A - control | 133,591 | 290,084 | 446,577 | 0% | 0 / 0 |
| B - engagement-focused | 133,591 | 276,914 | 420,237 | -4.54% | 152 / 17 |
| C - curated individual | 134,437 | 255,798.5 | 377,160 | -11.82% | 387 / 106 |
| D - immersive encounter pacing | 105,149 | 155,460 | 205,771 | -46.41% | 456 / 78 |

| Midpoint phase | A seconds (%) | B seconds (%) | C seconds (%) | D seconds (%) |
| --- | ---: | ---: | ---: | ---: |
| Cruise | 259,935 (89.61) | 247,000 (89.20) | 226,977.5 (88.73) | 122,057 (78.51) |
| Observation | 24,413 (8.42) | 24,248 (8.76) | 23,105 (9.03) | 27,596 (17.75) |
| Flyby | 882 (0.30) | 812 (0.29) | 862 (0.34) | 953 (0.61) |
| Departure | 4,854 (1.67) | 4,854 (1.75) | 4,854 (1.90) | 4,854 (3.12) |

| Astronomical scale, midpoint hours | A | B | C | D |
| --- | ---: | ---: | ---: | ---: |
| Solar System | 10.36 | 10.04 | 9.44 | 6.31 |
| Solar neighborhood | 5.03 | 4.64 | 3.98 | 1.90 |
| Milky Way | 18.05 | 17.65 | 16.06 | 8.73 |
| Satellite galaxies | 7.34 | 6.49 | 6.20 | 4.35 |
| Local Group | 5.28 | 4.71 | 4.22 | 2.66 |
| Nearby galaxy groups | 11.13 | 10.44 | 9.74 | 5.93 |
| Regional galaxy fields | 12.78 | 12.34 | 11.45 | 6.61 |
| Cosmological fields | 10.60 | 10.60 | 9.96 | 6.70 |

D adds 3,183 nominal observation seconds and 71 nominal flyby seconds to
A. In the 456 charged observation visits, the midpoint median stays 48
seconds while the upper quartile rises from 70 in A and B and 66 in C to
86.375 in D. Across 42 flybys, the midpoint median is 21 / 18.5 / 20 /
21.5 seconds in A / B / C / D. D's five consecutive cruises at or above
570 seconds surround the Hercules A reversal (legs 247-251). That same
threshold gives longest runs of 419 legs in A, 113 in B and five in C.
D's retained run includes AT2022cmc, both Hoag approaches and Hercules A.

[Per-destination D recommendations](../artifacts/v17-audit03-refinement/profile-d-destinations.csv) /
[Per-leg D recommendations](../artifacts/v17-audit03-refinement/profile-d-directed-legs.csv) /
[A-D phase and regional ranges, distributions and every long run](../artifacts/v17-audit03-refinement/summary.json) /
[Complete A-D leg inventory](../artifacts/v17-audit03-refinement/directed-legs.json).

## D hypotheses

- Local cadence uses the incoming view. Earth to ISS tests 35-65 seconds.
  The return tests 50-95 for the Earth framing. Mars to Phobos tests 45-75,
  while Phobos to Deimos tests 45-65. This reduces repetition without
  treating spacecraft illumination and moon clearance as interchangeable.
- The outer probes retain their handoff to interstellar space. Voyager 1
  to Proxima tests 300-540 seconds, with 270-490 on return. Ordinary stellar
  and intergalactic ranges are assigned by scene context and scale. Losing
  too much establishing sky can flatten the progression between scales.
- Longer generic holds test multiple viewing tasks. D gives ISS, Hubble and
  JWST 32-56 seconds. It extends generic accretion and complex field views
  where the disc, orbit, host, or explanatory card compete for attention.
  Fixed authored holds stay exact, including Alpha Centauri A/B (88 s),
  Sagittarius A* (136 s), Fireworks (50 s), Hoag (24 s), Hercules A (45 s)
  and the staged transient and lens encounters. Their useful visible time
  must be measured within the existing animation, even where a longer hold
  might be desirable later.
- D preserves the Stream's directional timing, the signature lens preparation
  cases, Cygnus X-1, both Hoag/Hercules legs and other high-risk approaches.
  The 120-second cinematic sway branch can change when a cruise passes below
  its threshold. This is a composition and camera-speed question even when
  every source camera definition is identical.

### Late reveal estimates

These values are midpoint seconds to geometric range eligibility, based on
the accepted replay path and its log-distance ease. Slash pairs are outbound
and inbound. Live resource, phase and screen-size gates can delay a draw or a
recognizable subject. Direction changes the starting composition.

| Destination | A | B | C | D |
| --- | ---: | ---: | ---: | ---: |
| Luhman 16 | 476.77 / 478.69 | 476.77 / 478.69 | 424.49 / 426.20 | 108.74 / 117.57 |
| WASP-121 b | 476.03 / 474.06 | 476.03 / 474.06 | 423.84 / 422.08 | 108.57 / 116.43 |
| Epsilon Aurigae | 461.79 / 461.92 | 461.79 / 461.92 | 411.15 / 411.28 | 105.32 / 113.46 |
| Galactic Centre Radio Arc | 415.75 / 0 | 335.52 / 0 | 342.81 / 0 | 87.53 / 0 |

Advance these approaches experimentally without assuming that the before-
reveal sky is empty. Review the frame sequence for meaningful context such
as an Earth limb, host disc or neighboring structure. The generated leg
inventory preserves the analogous estimates for other qualifying subjects.
The next longest modeled examples include Vela Pulsar to PDS 70 (A 447.48
s, D 133.46 s), Radcliffe Wave to HH 211 (441.77 / 131.76), Betelgeuse to
GW Orionis (439.29 / 131.02), Omega Centauri to SS 433/W50 (435.23 / 129.80),
Aldebaran to HR 8799 (433.93 / 129.42) and Cosmic Horseshoe to SDSS
J1531+3414 (433.28 / 178.63). Review the directed lead-in and the recognizable
components of each scene before accepting a shorter floor.

### Coincident-anchor experiments

All rows keep distinct directed arrivals and exact zero scientific mileage.
The four incoming compact-object ranges require separate first-use evidence.

| Directed handoff | D range (seconds) | Primary evaluation |
| --- | ---: | --- |
| Crab Nebula to Crab Pulsar | 24-38 | Preserve the nebula-to-core relationship |
| Crab Pulsar to Crab Nebula | 28-42 | Recover the outer structure and orientation |
| Sagittarius A* to Milky Way | 30-45 | Keep the nucleus-to-galaxy scale cue |
| Milky Way to Sagittarius A* | 34-45 | Separate lensing eligibility, cold submit and visible disc |
| Andromeda to M31* | 26-42 | Track cold lensing submit and nucleus orientation |
| M31* to Andromeda | 23-37 | Re-establish host disc scale |
| Centaurus A to Centaurus A* | 30-44 | Check the change from host dust to lensing |
| Centaurus A* to Centaurus A | 24-40 | Show the surrounding dust lane after the reframe |
| Virgo A to M87* | 32-44 | Retain nuclear buildup and cold render headroom |
| M87* to Virgo A | 25-41 | Restore the host and jet context |

## Technical constraints

| Dependency | Consequence for pacing review |
| --- | --- |
| Authored point preparation | `ReachDeveloperEncounterView.prepareUpcoming` attempts rectilinear async compilation only when `KHR_parallel_shader_compile` is available. The two-second timer cancels preparation. Record start, reflected program readiness, range eligibility and first layer submission independently. A promise settling alone can include a cancelled attempt. |
| Compact-object path | `App.updateLensing` selects the strongest nearby black hole. `BlackHolePass.target` enables the pass at its projection and standoff thresholds. The authored point preparation does not prepare this pass. Log the target-specific eligibility and actual pass submission, and check cold first use and warm reuse before setting a lower bound. |
| Body and spacecraft assets | A mesh submit can precede recognizable texture, silhouette or detail. Worker builds for 67P and Arrokoth have independent promotion and fallback behavior. Record their preparation dependencies when observed. |
| Story timing and Audit 04 | Judge Luhman 16's pair, WASP-121 b's atmospheric feature, Epsilon Aurigae's occulting disc and the Radio Arc's strands in recognizable frames. Their final lower bounds depend on the current reveal and legibility limits. Carry the Stream preview-clock fade, Radcliffe's fixed fade, Crab aliasing, compact-object cold first use, Pioneer model reuse, cue readability and shader wrap issues into Audit 04 review. |
| Save contract | Each variant gets a different development itinerary ID and checkpoint key. The active flight keeps its saved duration, elapsed and odometer snapshot. Candidate timings apply to newly started phases. The harness loads the accepted seed into a disposable key and verifies the historical and peer keys with isolated sentinels. |
| Ordinary workload | Use the copied windowed WebView2 host, separate browser profiles, ordinary desktop conditions and matching phase schedules. Reserve physical panorama and shared-page residency for the existing production gate. The source loads the 83,733,696-byte coefficient file per long-ephemeris page. A single window cannot establish the physical cost across displays. |

### Timings dependent on Audit 04

- Keep the final Luhman 16, WASP-121 b, Epsilon Aurigae and Radio Arc
  approach floors open. The current gates constrain when their distinctive
  details can be seen. An earlier reveal would change the tradeoff between
  cruise and observation.
- Review first-use stalls at Cygnus X-1 and the four compact co-anchor
  targets before setting their final floors. Review Crab pulsar aliasing
  before judging whether the short reframe provides a readable core.
- Keep the Stream and Radcliffe timing revisions tied to their phase fades.
  For 67P and Arrokoth, tie any lower bound to the first usable worker-built
  shape. Pioneer 10/11 cadence depends in part on how distinctly the current
  craft presentations read.
- Keep the lower bounds for staged lenses, Fireworks and the Hoag/Hercules
  reversal tied to the visible cue windows and the camera handoff. Longer
  observation of generic fields may help identification. A change to a
  fixed authored hold needs its own cue and restore check.

[Isolated playback results](REACH-V17-AUDIT-03-PLAYBACK-EVIDENCE.md) /
[Playback reproduction and evidence rules](audit03/README.md#isolated-pacing-refinement).
