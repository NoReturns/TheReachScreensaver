# Reach V17 Audit 02 isolated D-H integration

December 9, 2026. The owner selected D-H for isolated integration. Aster
and owner review is required before canonical promotion. Installed V17
remains the production control. Hercules A at token 176 is the turnaround
for the 250-destination route and current remediation. The future CMB
last-scattering and observable particle horizon sequence and The Journey
Home are separate work packages.

## Candidate and compatibility

The Universe candidate is commit `77b1a92` on
`codex/reach-v17-audit02-dh`, based on canonical `41475b9`. The Screensaver
host uses the existing astronomical development launch path.

| Contract | Result |
| --- | --- |
| Isolated itinerary ID and version | `development:v17-audit02-dh`, version 10 |
| Local storage key | `the-reach:journey:development:v17-audit02-dh:v10:reach-comoving-chord-v1` |
| Outbound identity SHA-256 | `52576eb9d10697d9278da13126e0a522282e7064c3e28856f157a70292c23cd0` |
| Jump identity SHA-256 | `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265` |
| Frozen route reference | 250 destinations, 498 legs, 10 exact zeros, exact reverse inbound |
| Frozen round trip | 2.838910461285725e24 km, 2.526446% below Audit 01 control |

The [route inventory](../artifacts/v17-audit02-route-analysis/route-D-H.json)
carries both orders and all directed legs. The audited order references
existing V17 stop objects. The isolated selector reuses Stage 4G navigation
and the existing primary writer. The Stage 4G v9 and installed V17 keys
still resolve to their own contracts. The native production Reset Trip
continues to address the V17 key under the normal profile. The D-H fixture
uses the development origin and its own WebView2 profile. Current parser
rules reject different itinerary IDs or versions, including a v9
development checkpoint against this route.

The isolated build requires the astronomical pilot, long ephemerides, and
the D-H build flag. The existing native development launch selects the
isolated host origin. Standard build, production packaging, jump IDs,
scientific providers, and historical formats continue through their
existing paths. No encounter-specific route compatibility correction was
made. Timing tables, scientific anchors, classifications, assets, geometry
and animation are inherited.

## Deterministic replay and timing

The candidate advanced all 498 directed legs through the stage transitions,
restored 2,573 checkpoints and compared their subsequent camera pose, phase
and odometer against uninterrupted playback. The restored samples include
1,230 observations, 773 departures, 510 cruises, 42 flybys and 18 binary
shots. Every directed edge has both a departure and a cruise restore. The
ten exact zero chords retained distinct arrivals. The
accumulated scientific distance matched the once-per-arrival sum.
The replay reversed at Hercules A, reached Earth with one completed round
trip and opened the next Earth-to-ISS leg. A shortened refreshed provider
retained the active snapshot and its distance on restore. Expired new
snapshots used the compatibility reference. The separate historical V17
replay matched its accepted receipt, including 2,573 restorations, 14
above-limit fixtures and a 10,000-round-trip odometer test.

| Unchanged timing profile (seconds) | Minimum | Midpoint | Maximum |
| --- | ---: | ---: | ---: |
| Outbound through Hercules A arrival | 66,848 | 145,162 | 223,476 |
| Round-trip travel | 109,860 | 259,935 | 410,010 |
| Round-trip observation | 18,877 | 25,295 | 31,713 |
| Round-trip departure | 4,854 | 4,854 | 4,854 |
| Complete modeled round trip | 133,591 | 290,084 | 446,577 |

These totals were recomputed from D-H's directed order using the existing
timing rules and special encounter durations. The D-H midpoint is
3 days, 8 hours, 34 minutes and 44 seconds. The per-edge replay used bounded
cruise durations to exercise restoration and continuity. It does not
substitute for full-duration windowed performance measurements.

[Deterministic receipt and evidence hashes](audit02/dh-integration-receipt.json) /
[D-H replay](../artifacts/v17-audit02-integration/replay-dh.json) /
[D-H checkpoint samples](../artifacts/v17-audit02-integration/checkpoints-dh.json) /
[Historical V17 receipt](../artifacts/v17-audit02-integration/replay-v17/cycle-result.json).

## Windowed comparison

The matched control uses the V17 order with the same Stage 4G ephemeris
provider as D-H. Each ran in a separate 1280 x 720 WebView2 window and
profile. Both ran the uninterrupted 240-second Hoag-to-Hercules A cruise
and reversed on the Hercules A itinerary endpoint. The camera retains
the Hercules A radio galaxy composition in the paired late-cruise and
arrival frames. One control arrival capture still shows the prior HUD
countdown because the screenshot and overlay refresh did not land on the
same frame. Compare the settled encounter frames for presentation.

| Matched full-duration approach | Stage 4G control | D-H |
| --- | ---: | ---: |
| Time to windowed evidence hook | 3.73 s | 3.95 s |
| Submitted cruise frames | 7,200 | 7,200 |
| p99 / maximum frame gap | 35.3 / 41.3 ms | 36.1 / 41.5 ms |
| Prepare start to ready | 13.0 ms | 11.3 ms |
| Pre-launch available physical RAM | 35.87 GiB | 35.58 GiB |
| Pre-launch system commit | 36.87 GiB | 37.31 GiB |
| Cruise process-tree private commit, median | 932.5 MiB | 934.2 MiB |
| Cruise process-tree private resident set, median | 595.3 MiB | 594.3 MiB |
| Cruise page inputs per second, median | 0 | 0 |

The system had 61.38 GiB installed RAM and a 70.38 GiB commit limit. Late
in the D-H cruise, system-wide commit fell by about 4 GiB while Reach
private commit stayed near 933 MiB. The aggregate desktop change is
background drift. The matched measurements show similar Reach use on
this workload. The reverse-order startup repeat measured 3.90 s for
D-H and 3.94 s for the control, with 1,084.4 MiB and 1,079.5 MiB of
private commit in the early steady sample, respectively. System-wide
memory and GPU counters are separate from the
PID-attributed process tree. Process shared working sets can overlap.
Windows compression counters were unavailable, so the receipt records the
Memory Compression process working set as a proxy. The nearest memory
sample to the arrival frame is separately timestamped.

Each page loads the 83,733,696-byte coefficient file into its own
`ArrayBuffer`, as shown by `ReachKernelEphemeris.load`. The windowed
test captures startup and steady-state process memory separately. The
sampling interval cannot resolve all sub-second validation allocations,
and this batch does not measure the physical residency or page sharing
of simultaneous display views.

### Transition register results

Each variant produced 104 representative frames and seven contiguous
transition samples. The numerical replay covered all 498 edges. The
paired frames showed the expected changes in incoming star fields and HUD
placement with settled authored views retained in the reviewed samples.
There were no recorded shader errors or lost rendering contexts in the
windowed batch.

| Register area | Windowed evidence |
| --- | --- |
| Earth, ISS, Moon, probes and inner Solar System | Both variants completed the ISS-to-Moon snippet. The same dark lunar crescent appears in both. The Mars family retained its models and flyby framing. |
| Planetary moons and rings | The Europa-to-Io return ran in both variants. Saturn's dark ring sector was present in both comparison frames. Haumea's ring was visible in both. |
| Proxima and Alpha Centauri | The paired samples retained the separated barycenter view and the binary sequence restored across all shots. |
| Coincident anchors | Both members of all five pairs are in the gallery. The D-H numeric run exercised ten distinct zero-distance arrival receipts. |
| Galactic Centre and satellites | Radio Arc to Sagittarius A* and Milky Way to Magellanic Stream change the incoming fields from the control. Settled core, Galactic disc and Stream framing remain recognizable. The Audit 03 preview-clock issue remains separate. |
| LMC/M33 and authored galaxy poses | LMC X-1, LMC X-3, M33 X-7 and host samples retained their authored framing. Sombrero, Hoag's Object and Sloan remain distinct at their holds. |
| Lenses and deep transitions | Dragon Arc, Einstein Zigzag, J0313 and AT2022cmc were sampled. The Bootes-to-Sloan and AT2022cmc-to-Hoag snippets reached the expected authored views. The ordinary Hercules A approach prepared before first point use and reversed through Hoag. |

These captures establish sampled presentation and handoff behavior.
The Cygnus X-1 cold first-use hitch and the broader renderer review remain
open Audit 04 work. All six short snippets used an eight-second test
cruise. Renderer performance claims above use only the ordinary cruise.

The primary window wrote its own key and left V17 and other development
sentinels intact. Both versions reloaded an active leg after provider
expiration with identical odometer state. New expired chords selected the
compatibility reference. A synthetic follower had no checkpoint store
and could not write the primary's key. This is a one-window authority
fixture. Physical panoramic geometry and per-display memory residency
remain for a separately authorized session.

[Windowed comparison gallery](../artifacts/v17-audit02-integration/windowed-1796834048914/gallery.html) /
[Performance summary](../artifacts/v17-audit02-integration/windowed-1796834048914/performance-summary.json) /
[Reverse-order startup repeat](../artifacts/v17-audit02-integration/windowed-1796834977289/performance-summary.json) /
[Stage 4G raw receipt](../artifacts/v17-audit02-integration/windowed-1796834048914/4g/windowed-result.json) /
[D-H raw receipt](../artifacts/v17-audit02-integration/windowed-1796834048914/dh/windowed-result.json).

## Roadmap and protection

The [roadmap](REACH-DEVELOPMENT-ROADMAP.md) records owner selection,
the current Hercules A scope and the separate future expansion. Audit 01
production gates remain open. Owner and Aster review precedes any
canonical promotion.

All 515 manifest entries in installed V17 and the reviewed rollback
copies match their recorded digests. Windows selection, activation,
timeout and secure-resume settings also match. Canonical Universe is
still at `41475b9`. The candidate timing source matches the frozen
Audit 01 digest.

The raw byte comparison found 42 changed entries, all in the production
WebView2 profile or production logs. The live V17 slot is the only
decoded journey whose digest differs from the ten archived records.
The production log recorded ordinary native-input shutdown and a
pagehide checkpoint at 9:09 a.m. Toronto time. The latest surviving
changed file has that same minute, more than two hours before the
first isolated window's 11:29 a.m. baseline. This accounts for the
ordinary V17 progression and profile turnover. The raw machine-wide
comparison is therefore not a byte-identical receipt. All older
decoded journey records and the installed and rollback payloads match.

[Protected-state receipt](../artifacts/v17-audit02-integration/protected-state-verification.json).
