# Audit 01 consolidated performance and physical acceptance plan

The accepted comparison baseline for the ephemeris is Stage 4F (v8).
V17 is the installed route and renderer regression control. Headless replay
tests logic and full coverage. Native comparisons use isolated
1280 x 720 WebView2 windows with matched controls and the ordinary
production duration ranges. Timing below is from render submissions on
one machine. GPU completion, actual scanout and panorama residency require
the owner-authorized batch.

## Measured costs

| Metric | Stage 4F | Stage 4G | Interpretation |
| --- | ---: | ---: | --- |
| Coefficient/decoded natural-body storage | 1.35 MB decoded across 48 short tracks | 83.73 MB resident coefficient buffer plus short tracks | Major permanent allocation per initialized provider. |
| Fresh provider throughput, 39,000 calls | 11.74 ms, 0.30 us/call | 26.80 ms, 0.69 us/call | About 2.3x slower in the matched repeat. Includes lookup, centre chain and vector construction. |
| SHA-256 and track-index validation | Short-track lazy decoding | 54.7 ms natural pack | Node receipt excludes native transfer and OS file caching. Stage 4G views the coefficient bytes in place. |
| Cold native startup, earlier matched pairs | 4,761 / 3,618 ms | 3,684 / 5,069 ms | Opposite ordering across the two older pairs indicates substantial startup variance. |
| Hoag to Hercules A native startup | 3,355 ms cold, 1,231 ms reload | 4,807 ms cold, 1,144 ms reload | Reload uses the already running process and same profile. CDP cache was disabled, so this measures same-process warm startup. |
| Hoag to Hercules A working sets | 670 MiB startup, 814 MiB arrival | 1,195 MiB startup, 1,015 MiB arrival | Sum of sampled process-tree working sets. Can count shared pages more than once. |
| Hoag to Hercules A process high-water sum | 1,194 MiB | 1,663 MiB | Sum of individual peak working sets through arrival. Upper bound on a simultaneous aggregate, excludes GPU memory. |
| Moon ordinary cruise (ISS to Moon) | 45 s, 1,350 submissions, 35.2 ms p99, 37.7 ms max | 45 s, 1,351 submissions, 39.0 ms p99, 40.1 ms max | Both near 30 FPS. Stage 4G increases the measured tail in this sample. |
| Hercules A ordinary cruise (Hoag to Hercules A) | 240 s, 7,200 submissions, 35.5 ms p99, 40.6 ms max | 240 s, 7,200 submissions, 35.4 ms p99, 40.4 ms max | Target 30 submissions/s met. First point use came about 198.4 s after preparation finished in both versions. |

The warm v9 Hercules sample recorded about 91.7 ms for the virtual-host
coefficient request, with 1.0 ms for the index request. WebView2 reported
zero resource body sizes at this origin. The local file and browser
integrity checks verified the actual buffer length and SHA-256 separately.
Compared with the unflagged Stage 4G build, the local ephemeris bundle
added about 85.6 MB including code and metadata. This is a footprint
regression that requires an owner budget decision. A one-window high-water
sample does not isolate transient ArrayBuffer copies from graphics/process
cache allocations.

For current card work a single lookup takes less than 1 us in the Node
microbenchmark. That benchmark measures repeated access and a short centre
chain. It does not give a per-frame browser budget by itself. Native cruise
and warm repaint tests measure that behavior in the application.

[Fresh provider benchmark](../artifacts/v17-audit01-consolidation/numerical/provider-performance.json) /
[Matched native raw timing and memory](../artifacts/v17-audit01-consolidation/native-consolidated-validation.json) /
[Stage 4G native baseline samples](../artifacts/v17-remediation-stage4g/performance-comparison.md)

## Additional native cruise and repeated encounter results

The Juno-to-Io ordinary cruise ran 45 seconds at 1,350 submissions in
each version. Stage 4F measured p99/max gaps of 35.0/40.7 ms and Stage 4G
34.9/40.8 ms. Cold startup measured 3,288 vs 3,620 ms and same-process
reload 929 vs 1,162 ms. Estimated renderer task time per submitted frame
was 2.42 vs 2.40 ms and script time 1.15 vs 1.16 ms over this cruise.
These are sampled CDP totals divided by frame count and include the
measurement hook. They leave the steady render cadence near the existing
30 FPS submission target.

The full SN 1006-to-Cygnus X-1 comparison also ran for 240 seconds,
with 7,199 submissions in each version. Stage 4F measured 39.2 ms p99 and
215.9 ms maximum frame gap. Stage 4G measured 39.5 ms p99 and 218.7 ms
maximum. Cold startup was 3,533 vs 3,669 ms and same-process reload
981 vs 1,220 ms. The evidence hook recorded no scheduled encounter
preparation for Cygnus. Both runs retained the first-use-scale hitch seen
in the earlier BlackHolePass investigation. The fresh batch measured
the gap and arrival without new shader-level attribution. A diagnostic
poll that read an incomplete transition and a Solar seed without its
active leg were corrected before this matched run. Only completed matched
samples are included here.
[Stage 3B BlackHolePass investigation](REACH-V17-REMEDIATION-01-STAGE-3B.md)

Four same-process cycles each revisited Hoag's Object, Hercules A and the
Moon, with matched paused frames and controlled garbage collection between
cycles. Both versions kept one document and 1,785 DOM nodes throughout the
samples. Stage 4F JS heap used changed from 18.02 to 18.27 MB and Stage
4G from 17.77 to 18.08 MB. Backing storage stayed near 122.2 MB in the
control and 206.5 MB in Stage 4G, consistent with the persistent 83.7 MB
buffer. Working-set sums across the four samples were 966-980 MiB and
1,144-1,165 MiB. There was no observed context loss or monotonic growth
in these short-cycle DOM, backing-storage and process-memory samples.
They cover repeated allocations in one view. Sustained GPU disposal and
long-session stability remain acceptance tests.

[Additional cruise and stability receipts](../artifacts/v17-audit01-consolidation/native-solar-and-stability.json)

## Restoration, expiration and refresh

The v9 windowed restart seeded a saved cruise in December and reopened it
after natural-data expiration in an isolated profile. It preserved the
active scientific chord, accumulated mileage and a v8 sentinel, and
continued within five seconds of the recorded elapsed phase. Numeric
fixtures cover backward and forward date changes, midnight, leap day,
strict TDB bounds, a refreshed ephemeris, malformed history and completed
mileage. Provider expiration requires no runtime download. Future chords
use the common compatibility reference when a moving endpoint is
unavailable. Previously recorded chords retain their own revision.

[Native restart](../artifacts/v17-remediation-stage4g/native-validation.json) /
[Fresh clock/restoration receipt](../artifacts/v17-audit01-consolidation/numerical/clock-and-restoration.json)

## Consolidated physical three-monitor acceptance plan

Run this batch later with explicit owner authorization for the session.
Use three physical outputs at native resolutions, refresh rates and DPI
with the owner-approved arrangement. Verify the V17 rollback manifest and
capture Windows selection, timeout, secure-resume, activation and owner
profile checksums read-only before and after. Prepare separate controls and
candidate profiles. Record monitor arrangement, WebView2/GPU versions,
frame-cap settings and exact bundle hashes.

The owner's ordinary application-heavy desktop is the primary acceptance
environment. Leave its existing workload in place. Do not close owner
applications, terminate background processes, clear caches, force system-wide
memory reclamation, reboot or modify Windows settings. A clean-desktop run
requires separate authorization and cannot replace this primary case.

### Memory measurement protocol

- Before any candidate launch, record installed and available physical RAM,
  committed memory and commit limit, compressed memory, paging activity
  (including reads/writes and hard-fault rates), CPU utilization, dedicated and
  shared GPU memory, and GPU utilization. Record the existing application and
  process inventory with relevant memory, CPU and GPU consumption. Document
  counter source, units, sampling interval and unavailable counters.
- Identify the host and all WebView2 browser, renderer and associated GPU and
  utility processes by parent PID, creation time, command-line role and
  profile/renderer association. Correlate each display's view with its
  renderer; capture processes that start or exit during the run. Account for
  shared GPU processes and record attribution limits.
- Track private committed bytes, private working sets, shared working sets
  and OS-wide resident and commit deltas as distinct measurements. A sum of
  working sets can count the same shared pages repeatedly. Use deduplicated
  accounting where available, and explicitly label shared totals that cannot
  be attributed or deduplicated. Keep shared GPU allocation distinct from
  system RAM totals and record allocation versus residency where observable.
- Instrument coefficient fetch/transfer, validation/index creation, ready
  state and shutdown. Compare the number and byte size of live buffers by
  view and renderer in one- and three-display runs. Show whether the 83.7 MB
  backing buffer is independently allocated per display, shared, or still
  indeterminate. Log transient peak commit and residency separately from
  steady state. Include any browser-side transfer copies and cached pages.
- Capture matched windows for pre-launch, startup, steady playback, encounter
  preparation, arrival, shutdown and post-shutdown. Compare control and
  candidate with matched owner workloads and monitor settings. Use a
  no-candidate background sample and repeated or interleaved controls to
  estimate natural workload drift. Repeat samples when that drift is large
  relative to the observed difference.
- Report absolute system RAM, commit, GPU and CPU separately from incremental
  Reach use and state the attribution method. Include post-exit recovery and
  remaining background caches. Assess acceptability using available headroom,
  compression and paging with frame-time behavior under load.

### Physical run sequence

1. Compare one-display and physical three-display startup with cold and
   same-process warm starts. Record transfer, validation, process-tree
   resident and peak memory, browser GPU memory, process/driver peaks,
   first visible frame and per-view submission cadence.
2. Run matched ordinary Moon and Io legs, a Cygnus X-1 first encounter,
   and a full prepared Hercules A approach. Capture preparation start and
   ready, first program or point-layer use, p99/max frame gaps, camera pose,
   seam continuity and arrival on each display. Keep the 30 FPS submission
   target and compare tails and stalls with the isolated V17 controls.
3. Repeat representative deep and local encounters in a single session.
   Collect per-view buffers, renderer/GPU resource deltas and context-loss
   events. Include repeated native resume, expired-date continuation and
   a data refresh fixture. Confirm the primary checkpoint writer remains
   authoritative and followers do not extend mileage.
4. Review matched owner card samples, including worst-case height and
   obstruction. Exercise input exit, native Settings, embedded preview and
   resume in isolated profiles. Keep the production rollback and historical
   journeys available. Stop if owner activity begins or a fullscreen run is
   interrupted. Reauthorization is required for a later physical session.

Absolute resident, GPU peak and native tail acceptance thresholds for this
larger buffer need owner review with the measured controls. Do not infer
physical panorama memory or a long-run GPU bound from the one-window tests.
The Cygnus X-1 BlackHolePass first-use hitch is open Audit 04 renderer
maintenance. Preserve the cold first-use and ordinary prepared approaches
as separate validation cases.
