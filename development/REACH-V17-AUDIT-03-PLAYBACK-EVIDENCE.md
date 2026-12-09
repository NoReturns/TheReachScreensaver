# Reach V17 Audit 03 - isolated playback evidence

## Matched Earth to ISS

A, C and D completed a native `/w` pass at 1280 x 720 with the same
departure fixture and matching scientific snapshot. The test ran the complete
cruise and ISS hold at their proposed midpoints. Each profile restored an
active cruise through an actual WebView2 reload. The reload kept the saved
flight duration and odometer, and the historical and peer fixture keys matched.

| Metric | A | C | D |
| --- | ---: | ---: | ---: |
| Cruise clock, seconds | 100 | 97.5 | 50 |
| First legible ISS structure, sampled cruise seconds | 79.02-84.95 | 78.36-84.29 | 36.28-42.22 |
| Observation begins, elapsed wall seconds from cruise start | 100.036 | 97.532 | 50.036 |
| Card first visible, elapsed wall seconds from cruise start | 100.210 | 97.634 | 50.144 |
| Departure begins, elapsed wall seconds from cruise start | 130.037 | 125.030 | 94.039 |
| Approximate card-visible time before departure, seconds | 29.83 | 27.40 | 43.90 |
| Frame-gap p99, milliseconds | 35.1 | 38.7 | 35.2 |
| Maximum recorded frame gap, milliseconds | 2,051 | 2,248 | 2,304 |

The visual bracket uses the first still with distinguishable solar wings
and a central structure. A bright dot or a small silhouette falls before
that bracket. Earth and its limb supply scene context well before the ISS
becomes recognizable. D brings that recognition forward and holds the ISS
and card longer. The D bracket still leaves only about 8-14 seconds of
legible approach before observation. The stills show readable structure
during all sampled holds. Continuous useful time and reading time remain
unmeasured, and CSS card visibility alone cannot establish either.

The r3 comparison recorded frame cadence, phase and card timing. It did
not instrument the spacecraft model's first draw or texture readiness.
The frame-gap statistic includes startup and capture overhead. It does not
assign the multisecond maxima to a renderer dependency. Use the phase
receipts and frames for timing review.
[ISS contact sheet](../artifacts/v17-audit03-refinement/iss-windowed-review.jpg) /
[Raw matched A/C/D results](../artifacts/v17-audit03-refinement/windowed-1796838069347/earth-iss/outbound).

## Contiguous Mars, Phobos and Deimos

All three profiles continued through both directed cruises, both flybys and
the intermediate departure without seeking. None showed a card on these
flybys. Reopening the active first cruise restored the fixture in each profile.

| Measurement | A | C | D |
| --- | ---: | ---: | ---: |
| Cruise to Phobos / Deimos, seconds | 112.5 / 112.5 | 92.5 / 92.5 | 60 / 55 |
| Geometry eligible at Phobos / Deimos, seconds from each cruise start | 26.77 / 15.53 | 22.03 / 12.74 | 14.30 / 7.57 |
| Phobos flyby / Deimos flyby, seconds | 21 / 21 | 20.5 / 17 | 26.5 / 21.5 |
| Frame-gap p99, milliseconds | 35.5 | 35.3 | 35.9 |
| Modeled elapsed from the saved first departure through the last flyby, seconds | 279 | 234.5 | 175 |

The D stills show Phobos's shape and visible relief between 30.37 and 39.63
seconds and Deimos's distinct outline between 30.73 and 36.67 seconds. A
and C spend longer on the Mars limb and on the resolved approach to each
moon. D keeps the parent-limb views and adds flyby time, while reducing
how long the viewer has to take in the approach geometry. Phobos has a
strong foreground silhouette against Mars in each trial. Deimos has a
bright area with limited visible detail in each trial, so a longer hold
alone may add little there. The mesh eligibility event precedes useful
detail. The irregular models' first surface draw and worker promotion time
were outside this instrumentation.
[A Mars moon stills](../artifacts/v17-audit03-refinement/mars-moons-profile-a.jpg) /
[C Mars moon stills](../artifacts/v17-audit03-refinement/mars-moons-profile-c.jpg) /
[D Mars moon stills](../artifacts/v17-audit03-refinement/mars-moons-windowed-review.jpg).

## Jupiter moon handoffs

D completed Juno to Io to Europa as a single sequence. Each cruise used
72.5 seconds. The Io and Europa flybys used 26.5 and 21.5 seconds. The
first cruise restored through WebView2. On the outgoing Juno departure,
model preparation took 1.41 seconds from request to readiness, followed
by its first instrumented mesh submission about 5 ms later. The Jupiter
limb establishes the parent system and the close views distinguish Io's
surface colours from Europa's markings. Europa entered mesh eligibility
at cruise start, while its surface detail appeared later in the stills.
The p99 frame gap was 35.3 ms for the sampled sequence.
[Jupiter moon stills](../artifacts/v17-audit03-refinement/jupiter-moons-windowed-review.jpg) /
[Jupiter fixture data](../artifacts/v17-audit03-refinement/windowed-1796854603124/jupiter-local/outbound/D/result.json).

## Coincident-anchor preparation sample

D completed the Andromeda to M31* reframe twice at 34 seconds, starting
from the same departure fixture. Both runs had exact zero scientific
mileage and a 108-second observation. The second pass reused the same
WebView2 renderer with the first pass's program state still resident.

| M31* milestone from cruise start | Cold | Warm |
| --- | ---: | ---: |
| Lensing eligible, seconds | 15.310 | 15.336 |
| First lensing pass submitted, seconds | 15.504 | 15.340 |
| CPU time in first pass submit, milliseconds | 193.5 | 0.1 |
| Observation starts, seconds | 34.100 | 34.000 |
| Card visible, seconds | 34.215 | 34.102 |
| Departure starts, seconds | 142.131 | 142.004 |
| Frame-gap p99 / maximum, milliseconds | 40.5 / 534.6 | 38.5 / 109.9 |

The cold stills first show a recognizable ring between 22.33 and 28.30
seconds. Earlier stills show a dense host star field. Program submission
therefore precedes recognizable M31* by several seconds. The known
dependency is first use of the lensing pass when `BlackHolePass.target`
enables it. There was no authored point-program preparation event for
M31*. The CPU submit cost makes a measurable cold hitch plausible even
though the scene had about 18.6 seconds from first submit to observation.
This test leaves the control cruise's preparation floor open. A lower bound
still needs matched control and candidate passes in both directions and a
check on stability of the visible reframe.
[M31* cold contact sheet](../artifacts/v17-audit03-refinement/m31star-windowed-review.jpg) /
[Cold and warm fixture data](../artifacts/v17-audit03-refinement/windowed-1796838569608/andromeda/outbound/D/result.json).

The inbound M31* to Andromeda D pass completed a 30-second cruise with
exact zero mileage and its separate Andromeda arrival. The spiral arms
became legible between 21.37 and 27.31 seconds, after the view pulled back
through the dense inner field. The 98-second hold then kept that resolved
composition visible in the sampled frames. It restored the active inbound
cruise through WebView2.
[Inbound Andromeda stills](../artifacts/v17-audit03-refinement/andromeda-inbound-windowed-review.jpg) /
[Inbound Andromeda fixture data](../artifacts/v17-audit03-refinement/windowed-1796852256698/andromeda/inbound/D/result.json).

The other compact targets show the same first-use dependency. Each row uses
the first cold pass submission for the target itself. Headroom is elapsed
time from first submit to observation, so it excludes time spent preparing
before the pass became eligible.

| Destination | D cruise clock (s) | Lensing eligible (s) | Pass submitted (s) | First submit CPU (ms) | Headroom (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Sagittarius A* | 39.5 | 19.600 | 19.827 | 227.1 | 19.806 |
| Centaurus A* | 37 | 17.066 | 17.249 | 179.6 | 19.851 |
| M87* | 38 | 13.732 | 13.958 | 225.3 | 24.169 |

The transitions brought lensing into view during cruise. The cold costs
remain visible in the timing record despite those remaining approach
windows. Extending the cruise would change the time between first use and
observation. Addressing the synchronous first-use work is a distinct
Audit 04 dependency. The Crab uses its pulsar-body renderer. Its 31-second
outbound reframe gives the beam the surrounding nebula as context, while
the 35-second return resolves the outer shell near the observation
boundary. The stills establish those compositions. Beam aliasing remains
an Audit 04 motion question.

Sagittarius A* to the Milky Way used 37.5 seconds. The existing background
read as a galactic field during the approach. The authored exterior layer
submitted about 7.8 seconds into observation, after the card had appeared.
Its 58-second nominal observation therefore supplied at most about 50
seconds with that layer, before considering framing and card readability.
[Crab outbound](../artifacts/v17-audit03-refinement/coanchor-1-crab-outbound.jpg) /
[Crab inbound](../artifacts/v17-audit03-refinement/coanchor-2-crab-inbound.jpg) /
[Milky Way exterior](../artifacts/v17-audit03-refinement/coanchor-3-galactic-core-outbound.jpg) /
[Sagittarius A*](../artifacts/v17-audit03-refinement/coanchor-4-galactic-core-inbound.jpg) /
[Centaurus A*](../artifacts/v17-audit03-refinement/coanchor-7-centaurus-outbound.jpg) /
[Centaurus A](../artifacts/v17-audit03-refinement/coanchor-8-centaurus-inbound.jpg) /
[M87*](../artifacts/v17-audit03-refinement/coanchor-9-virgo-outbound.jpg) /
[Virgo A](../artifacts/v17-audit03-refinement/coanchor-10-virgo-inbound.jpg).

All five D pairs completed in both directions. The ten separate windowed
arrivals recorded exact zero scientific mileage and passed active cruise
restore. The host returns show the surrounding structures again, including
the Centaurus dust lane and Virgo jet. The Control and C compact durations
have logical replay evidence. Matched windowed comparisons at those
longer durations and tests at D's lower bounds remain open.

## Named late reveals

The outbound D samples started from Alpha Centauri A/B, Orion Nebula,
Guitar Nebula and the Fermi Bubbles. Each active cruise restored through WebView2.
Times are in seconds from the cruise phase event. The program preparation
starts were in the same update as that event. The point draw timestamp
comes from the layer's render callback. Stills bracket feature legibility.

| Milestone | Luhman 16 | WASP-121 b | Epsilon Aurigae | Radio Arc |
| --- | ---: | ---: | ---: | ---: |
| Cruise clock | 130 | 130 | 130 | 120 |
| Reflected point program ready | 0.284 | 0.295 | 0.100 | 0.023 |
| Geometric eligibility | 108.734 | 108.661 | 105.336 | 87.528 |
| First point layer submitted | 108.736 | 108.663 | 105.338 | 87.535 |
| Readiness headroom before submission | 108.452 | 108.368 | 105.238 | 87.512 |
| Sampled first legible feature | 108.70-109.40 | 109.20-115.20 | 111.94-117.90 | 87.93-93.81 |
| Observation starts | 130.001 | 130.096 | 130.029 | 120.097 |
| Card visible | 130.174 | 130.198 | 130.137 | 120.194 |
| Departure starts | 174.003 | 178.163 | 182.030 | 170.133 |

- **Luhman 16.** The early stills mainly show a sparse background. A Milky
  Way band develops late, followed by two recognizable discs with roughly
  21 seconds of cruise left. Distinctive structure appears near first
  submission in this sample. [Luhman 16 stills](../artifacts/v17-audit03-refinement/luhman16-windowed-review.jpg).
- **WASP-121 b.** The view has a clear background star band before reveal.
  The first white point grows into a bright disc with a distinct violet
  feature. The point submit timestamp leads that composition by several
  seconds. [WASP-121 b stills](../artifacts/v17-audit03-refinement/wasp121-windowed-review.jpg).
- **Epsilon Aurigae.** A bright point emerges before the dark companion
  feature becomes distinct. The background field supplies orientation but
  little target-specific information during most of the cruise.
  [Epsilon Aurigae stills](../artifacts/v17-audit03-refinement/eps-aur-windowed-review.jpg).
- **Galactic Centre Radio Arc.** The approach shows the Milky Way disc from
  outside and then crosses its bright inner field. This lead-in gives the
  visible violet strands and bend a recognizable galactic setting. Review
  the outbound scale cue before cutting this leg further.
  [Radio Arc stills](../artifacts/v17-audit03-refinement/radio-arc-windowed-review.jpg).

The early resource readiness and much later layer submit isolate the range
gate as the major lead-in constraint on these directed approaches. The
first useful detail can lag even that submit. Keep the specified authored
observations while reviewing the legibility of a shorter experimental
approach.

The inbound D Radio Arc pass from Sagittarius A* confirms the directional
exception. Its 110-second cruise entered the geometric gate immediately
and submitted its first point layer about 0.008 seconds into cruise. The
compile promise settled at 0.252 seconds. The reflected readiness event
was absent. The existing `ReachDeveloperEncounterView.create` path can
consume the prepared material before the asynchronous reflection callback.
The early stills show a sparse field. The first distinctive strands enter
at the right edge between 30.72 and 45.86 seconds and the complete structure
is framed by the 60.98-second still. Observation, card and departure begin
at 110.165, 110.259 and 160.170 seconds. This case shows that a submitted
layer and immediate eligibility can precede a recognizable frame by tens
of seconds. The input also recorded a 176.2 ms first lensing submission
while cold-started in the outgoing Sagittarius A* departure.
[Inbound Radio Arc stills](../artifacts/v17-audit03-refinement/radio-arc-inbound-windowed-review.jpg) /
[Inbound Radio Arc fixture data](../artifacts/v17-audit03-refinement/windowed-1796853035433/late-radio-return/inbound/D/result.json).

## Ordinary desktop resource evidence

Each trial captured the ordinary desktop before launch, during startup and
playback, and after shutdown. The detected physical memory was 61.38 GiB.
System commit limit was 70.38 GiB. Private totals use the copied native host
and its WebView2 browser, renderer, GPU and supporting processes.

| Measurement | A | C | D |
| --- | ---: | ---: | ---: |
| Baseline physical memory available, GiB | 38.66 | 38.06 | 38.05 |
| Baseline system commit, GiB | 33.73 | 34.27 | 34.56 |
| Lowest active system memory available, GiB | 37.24 | 37.22 | 37.22 |
| Peak system pages input per second | 730 | 805 | 1,170 |
| Reach private commit median / max, MiB | 985 / 1,029 | 1,007 / 1,192 | 1,016 / 1,162 |
| Reach private working set median / max, MiB | 614 / 664 | 626 / 813 | 633 / 816 |
| Resource samples, total / with Reach processes | 18 / 14 | 18 / 14 | 15 / 11 |

Pre-launch system CPU samples were 4%, 10% and 15%. Pre-launch GPU dedicated
memory was approximately 2.19, 2.18 and 2.40 GiB, and shared GPU memory was
0.29, 0.30 and 0.31 GiB. These shifts and system-wide paging variation limit
attribution from one pass each. The windowed samples show available memory
and commit headroom. They do not establish a candidate performance advantage.
The compression counters were unavailable. Raw samples record total and
private working set per process. The Windows Memory Compression process
had a 1.56 GiB working set in each pre-launch sample. The samples listed
417, 410 and 410 processes respectively. Shared pages overlap across the tree, so
this comparison uses private sums and system-wide memory independently.
Exact per-display residency and any physical sharing require the existing
panorama acceptance work. The cached WebView2 resource timing entry reported
zero decoded transfer bytes after reload. That does not measure coefficient
buffer residency.

## Headless timing and restore contract

Each of A, C and D completed all 498 directed arrivals at its own defined
phase durations using logical two-second steps. Each parsed 1,510 checkpoints
(498 cruise, 498 departure, 454 observation, 42 flyby and 18 binary shots).
The checks covered all 250 stable identities and jump tokens, the exact ten
zero-distance directed legs, scientific basis classifications, the Hercules
A reversal and separate journey keys. The zero-leg and turnaround cases
also reconstructed directors from saved phases. All three runs reached the
same frozen round-trip odometer of 2.838910461285725e24 km and the same 282
estimated or compatibility legs. Headless replay provides
route and persistence evidence. Rendering and performance use the actual-
duration windowed receipts. B remains a modeled comparison.

[Windowed telemetry summary](../artifacts/v17-audit03-refinement/playback-summary.json) /
[Headless timing-contract receipt](../artifacts/v17-audit03-refinement/timing-contract.json) /
[Audit 03 analysis and constraints](REACH-V17-AUDIT-03-PACING-REFINEMENT.md).

## Protected state through the coincident-leg checkpoint

All 105 installed manifest files verified. Installed and rollback files
matched the before fingerprint, and the Windows selection matched. All
nine historical journey records matched their archived hashes. V17
advanced during the ordinary installed panorama session logged from
14:53 to 15:55 Toronto time between isolated batches. Forty-five raw
entries changed in the production browser profile and logs. The latest
surviving change was at 15:55:20, before the next isolated launch.
The final owner fingerprint matched this checkpoint after the stopped
batch's runner, copied host and WebView2 processes had exited.
[Protection receipt](../artifacts/v17-audit03-refinement/protected-state-coanchors.json).

## Playback coverage at the review stop

Twenty-two isolated windowed cases completed, covering 26 cold directed
legs and one additional warm reframe. The matched A/C/D groups were Earth
to ISS and Mars through Phobos and Deimos. D also ran the named outbound
late reveals, the inbound Radio Arc, all ten coincident legs and the Jupiter
moon handoffs. The owner ended the run during the Saturn sample. The
windowed outer-probe, Magellanic and satellite, deep-lens, deep-universe
and Hoag/Hercules sequences remain open. The headless reversal and
checkpoint checks cover the latter's timing and direction contract.
Final timing selection stays with the owner and Aster.
[Evidence hashes and coverage](audit03/pacing-refinement-receipt.json).
