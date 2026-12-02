# Reach V15 production integration results

**December 2, 2026.** Source baselines were Universe `91c5d37` and Screensaver
`1bbf406`. The integration uses the owner-accepted
[consolidation candidate](REACH-V15-CONSOLIDATION-RESULTS.md). The
[staged package](../artifacts/v15-integration/stage/) is isolated. Installed
playback remains V14.

## Route distance and duration

There are **207 unique destinations and 412 directed legs**. Earth starts
and ends the round trip. Hercules A turns the voyage around at token 176.
The V14 stops retain their relative order, including the Virgo A / M87*
pair, and tokens 0-184 retain their exact IDs. The new tokens follow the
accepted encounter registry order. The [full route and jump registry](../artifacts/v15-integration/evidence/registry.json)
lists the outbound order with each numeric token. The
[full cycle record](../artifacts/v15-integration/evidence/cycle-result.json)
adds inbound legs, checkpoints summary, and an outbound-order SHA-256.

Placement used fixed-order geometric insertion and individual relocation over
the 22 new anchors at the same reference epoch as the V14 route-placement
exercise. RA and Dec are the accepted equatorial degrees. Nearby distances
use the accepted source distances. The four deep entries use approximate
comoving distances. The production odometer computes model-space
center-to-center distances, including time-dependent Solar System positions
where applicable. The measured extragalactic distance does not determine the
production cruise timer. The timer draws from the existing destination
profile. The code and timing ranges are unchanged.

### Production model

| Itinerary and model draw | Distance (km) | Cruise | Observation | Departure | Round trip |
| --- | ---: | ---: | ---: | ---: | ---: |
| V14 min | 8.846320e+23 | 78,660 s | 13,065 s | 3,554 s | 95,279 s (26.47 h) |
| V14 expected | 8.846320e+23 | 185,835 s | 19,483 s | 3,554 s | 208,872 s (58.02 h) |
| V14 max | 8.846320e+23 | 293,010 s | 25,901 s | 3,554 s | 322,465 s (89.57 h) |
| V15 min | 1.503310e+24 | 89,220 s | 14,877 s | 3,994 s | 108,091 s (30.03 h) |
| V15 expected | 1.503310e+24 | 210,915 s | 21,295 s | 3,994 s | 236,204 s (65.61 h) |
| V15 max | 1.503310e+24 | 332,610 s | 27,713 s | 3,994 s | 364,317 s (101.20 h) |

The midpoint increases by **27,332 s (7 h 35 min 32 s)**. Cruise contributes
25,080 s, the new observation holds contribute 1,812 s, and departure adds
440 s. All 22 new stops are visited in both directions, so the accepted 906 s
of holds per traversal contributes 30 min 12 s per round trip. The production
model passes its minimum, midpoint and maximum draws through the retained
timer and uses exact authored holds and special sequences.

The longest physical V14 leg was J0313-1806 / Bullet Cluster at 1.067157e23 km
in each direction. V15's longest legs are Sunburst Arc / Infinity Galaxy
(1.214016e23 km), Infinity Galaxy / AT2022cmc (1.122696e23 km), and
J0313-1806 / Bullet Cluster (1.067157e23 km). Each pair uses the unchanged
240-900 s interstellar cruise range in both directions. Moving AM 0644-741
between Sunburst and Infinity would reduce the longest leg to 1.122696e23 km
and add about 3.85% to the overall modeled distance while moving the ring
galaxy away from its adopted placement. The selected order keeps the routes
shorter overall. All of these astronomical separations are modeled, and
approximate comoving anchors materially affect the deep distances.

### Insertions

The four distance and time figures in each row follow the same order.
Outbound arrival, outbound departure, inbound arrival, inbound departure.
The [machine-readable table](../artifacts/v15-integration/evidence/insertion-table.csv)
records increased precision.

| Token | Destination | Previous / following outbound | RA deg / Dec deg / radial pc | Radial convention | Four directed distances (km) | Hold (s) | Four cruise ranges (s) | Placement |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 185 | ORC-1 (ORC J2103-6200) | Bullet Cluster / Sunburst Arc | 315.74292 / -62.00444 / 2,050,000,000 | comoving approx. | 5.453e+22 / 3.201e+22 / 3.201e+22 / 5.453e+22 | 44 | 240-900 / 240-900 / 240-900 / 240-900 | A wide radio shell transitions from the Bullet Cluster to the lensed Sunburst Arc. |
| 186 | NGC 3314 | Abell 1367 orphan cloud / AT2017gfo / GW170817 | 159.30246 / -27.67015 / 35,900,000 | nearby | 2.300e+21 / 7.060e+20 / 7.060e+20 / 2.300e+21 | 38 | 240-900 / 240-900 / 240-900 / 240-900 | Fits the cluster-to-local approach after the orphan cloud. The line-of-sight alignment precedes the kilonova. |
| 187 | Cloud-9 | Black Eye Galaxy (M64) / NGC 4449 | 192.9639 / 40.3015 / 4,400,000 | nearby | 5.570e+19 / 2.176e+19 / 2.176e+19 / 5.570e+19 | 35 | 240-900 / 240-900 / 240-900 / 240-900 | Stays near the M94/Canes Venatici field. The gas cloud separates the black-eye spiral and a starburst. |
| 188 | Umbrella Galaxy (NGC 4651) | NGC 4522 / M60-UCD1 | 190.9277 / 16.3933 / 19,000,000 | nearby | 7.890e+19 / 8.998e+19 / 8.998e+19 / 7.890e+19 | 40 | 240-900 / 240-900 / 240-900 / 240-900 | Fits the Virgo-area crossing, with the umbrella stream between stripped and compact targets. |
| 189 | NGC 55 | NGC 300 / S26 | 3.7233 / -39.1966 / 1,910,000 | nearby | 8.179e+18 / 5.626e+19 / 5.626e+19 / 8.179e+18 | 38 | 240-900 / 240-900 / 240-900 / 240-900 | Nearby Sculptor-field galaxy between NGC 300 and the NGC 7793 microquasar. |
| 190 | AM 0644-741 | Cartwheel Galaxy / Pictor A | 100.7754 / -74.2264 / 98,600,000 | nearby | 3.973e+21 / 2.503e+21 / 2.503e+21 / 3.973e+21 | 40 | 240-900 / 240-900 / 240-900 / 240-900 | A ring follows the Cartwheel. An intervening Pictor A would add about 2.48e21 km per direction through this corridor. |
| 191 | Arp 194 | Hanny's Voorwerp / Mice Galaxies (NGC 4676) | 179.4884 / 36.3797 / 180,000,000 | nearby | 2.861e+21 / 2.830e+21 / 2.830e+21 / 2.861e+21 | 39 | 240-900 / 240-900 / 240-900 / 240-900 | The tidal bridge fits the Hanny-to-Abell 1367 group crossing. Adjacent Mice have a distinct two-tail silhouette. |
| 192 | JO206 | Stephan's Quintet / Einstein Cross | 318.4475 / 2.4765 / 215,000,000 | nearby | 4.716e+21 / 2.675e+21 / 2.675e+21 / 4.716e+21 | 41 | 240-900 / 240-900 / 240-900 / 240-900 | Fits the outward group-to-cluster segment, separating the compact group from a lensed quasar. |
| 193 | IC 3418 | Markarian's Chain / M49 | 187.9329 / 11.4022 / 16,700,000 | nearby | 2.407e+19 / 3.132e+19 / 3.132e+19 / 2.407e+19 | 36 | 240-900 / 240-900 / 240-900 / 240-900 | Stays in the Virgo field after the Chain, before M49. |
| 194 | NGC 4485 / 4490 (Cocoon) | M106 / NGC 4631 | 187.6391 / 41.6621 / 7,360,000 | nearby | 2.406e+19 / 3.856e+19 / 3.856e+19 / 2.406e+19 | 38 | 240-900 / 240-900 / 240-900 / 240-900 | Fits the nearby Canes Venatici crossing from M106 toward NGC 4631. |
| 195 | Mice Galaxies (NGC 4676) | Arp 194 / Abell 1367 orphan cloud | 191.5424 / 30.7316 / 92,000,000 | nearby | 2.830e+21 / 8.603e+20 / 8.603e+20 / 2.830e+21 | 40 | 240-900 / 240-900 / 240-900 / 240-900 | Both interacting systems fit the approach to the Abell 1367 cloud. Reversing them adds about 3.53e21 km per direction through this corridor. |
| 196 | AT2022cmc | Infinity Galaxy (Cosmic Owl) / Supernova Refsdal | 203.68 / 33.21685 / 3,770,000,000 | comoving approx. | 1.123e+23 / 7.396e+22 / 7.396e+22 / 1.123e+23 | 40 | 240-900 / 240-900 / 240-900 / 240-900 | The deep anchor continues the Sunburst-to-Refsdal segment. The beamed jet follows paired rings and precedes lensing. |
| 197 | NGC 3079 | NGC 6946 (Fireworks Galaxy) / Integral Sign Galaxy (UGC 3697) | 150.4908 / 55.6798 / 20,600,000 | nearby | 5.681e+20 / 8.772e+20 / 8.772e+20 / 5.681e+20 | 40 | 240-900 / 240-900 / 240-900 / 240-900 | Uses the exit from the nearby Fireworks field toward more distant edge-on targets. The superbubbles differ from the warped disc. |
| 198 | Pictor A | AM 0644-741 / Abell 3376 | 79.9572 / -45.77885 / 150,000,000 | nearby | 2.503e+21 / 1.646e+21 / 1.646e+21 / 2.503e+21 | 44 | 240-900 / 240-900 / 240-900 / 240-900 | Its radio lobes separate the collision ring and cluster relics along the southern return toward Abell 3376. |
| 199 | Holmberg II X-1 | Cigar Galaxy (M82) / Mrk 71 | 124.8708 / 70.70539 / 3,390,000 | nearby | 1.553e+19 / 8.411e+18 / 8.411e+18 / 1.553e+19 | 39 | 240-900 / 240-900 / 240-900 / 240-900 | Uses the M81-group segment. The compact X-ray source follows the M82 wind. |
| 200 | AT2018cow | NGC 5291 / NGC 6240 | 244.00092 / 22.26803 / 63,000,000 | nearby | 2.017e+21 / 2.031e+21 / 2.031e+21 / 2.017e+21 | 39 | 240-900 / 240-900 / 240-900 / 240-900 | The compact transient separates the NGC 5291 tidal ring and the NGC 6240 merger. |
| 201 | Infinity Galaxy (Cosmic Owl) | Sunburst Arc / AT2022cmc | 150.05912 / 2.21992 / 3,630,000,000 | comoving approx. | 1.214e+23 / 1.123e+23 / 1.123e+23 / 1.214e+23 | 48 | 240-900 / 240-900 / 240-900 / 240-900 | The paired rings fit the deep anchor between Sunburst and the distant transient group. |
| 202 | LEDA 074886 | NGC 1052-DF2 / NGC 1300 | 55.1801 / -18.6453 / 21,000,000 | nearby | 2.061e+20 / 8.898e+19 / 8.898e+19 / 2.061e+20 | 42 | 240-900 / 240-900 / 240-900 / 240-900 | Joins the Eridanus dwarf segment before the barred spiral. |
| 203 | RBH-1 | AT2022tsd (Tasmanian Devil) / J0313-1806 | 40.44039 / -8.35045 / 3,220,000,000 | comoving approx. | 7.241e+22 / 3.225e+22 / 3.225e+22 / 7.241e+22 | 46 | 240-900 / 240-900 / 240-900 / 240-900 | The approximate deep anchor lies on the radial scale of the Tasmanian Devil to J0313 crossing. The wake separates the transient and quasar. |
| 204 | N6946-BH1 | NGC 404 (Mirach's Ghost) / NGC 6946 (Fireworks Galaxy) | 308.86483 / 60.13564 / 7,700,000 | nearby | 1.869e+20 / 6.918e+17 / 6.918e+17 / 1.869e+20 | 49 | 240-900 / 240-900 / 240-900 / 240-900 | Places the transient next to its Fireworks Galaxy host. The fading source and historical supernova sequence have separate holds. |
| 205 | NGC 4214 | NGC 4449 / FRB 20200120E | 183.9133 / 36.3269 / 3,000,000 | nearby | 2.959e+19 / 6.790e+19 / 6.790e+19 / 2.959e+19 | 45 | 240-900 / 240-900 / 240-900 / 240-900 | Links two nearby dwarf fields before the compact M81-group radio source. |
| 206 | NGC 1569 | Mrk 71 / IC 342 Hidden Galaxy | 67.7045 / 64.8479 / 3,400,000 | nearby | 3.186e+19 / 1.328e+19 / 1.328e+19 / 3.186e+19 | 45 | 240-900 / 240-900 / 240-900 / 240-900 | Places the dwarf starburst beside the IC 342 neighbourhood. |

## Source and regression evidence

- Universe adds `ReachV15Route.ts` for ordered insertions and retains
  `REACH_V14_ROUTE` as the prior itinerary. The registry supplies production
  landmarks, stops, tokens, deterministic point generators, camera curves,
  encounter cards, artwork, and existing observation durations. The stage
  files were taken from the consolidation candidate.
- `Engine.prepareEncounterProgram`, `ReachDeveloperEncounterView.prepareUpcoming`
  and `main.ts` retain accepted rectilinear render-pass matching, the
  two-second deadline, explicit reflection, one upcoming material per
  context, cancellation, geometry timing, normal fallback and live shader
  diagnostics. The ordinary bundle carries no profiling probe. The isolated
  V15 queue checkpoint namespace is absent from ordinary runtime.
- Screensaver uses the existing host with the V15 checkpoint key and reset
  marker. The isolated reset fixture also checks retention of the V14 key and
  marker. Scientific sources and licenses accompany the staged bundle.
  The launcher shows the new numeric production tokens and keeps the accepted
  isolated preview entries available for comparison.
- The accelerated director replay completed 412 legs through the Hercules A
  reversal and final Earth checkpoint. It reconstructed 2,031 checkpoints,
  including 1,340 authored spatial samples, checked the next update, and
  exercised 24 historical Fireworks sequence checkpoints.
- All 22 content checks matched point attributes, cards and observation
  durations. All 528 inbound/outbound camera-pose comparisons matched.
  There were 170 arrival and 170 departure boundary checks across accelerated and
  production clocks, including 82 V14 controls. All 207 numeric jumps and 78
  V12-V15 direct/return development queues passed. The retained V13
  integration fixture completed all 326 legs with 1,518 checkpoint
  reconstructions. Its continuity fixture passed all 80 arrival boundaries
  after its test stub adopted the accepted renderer constructor.
- TypeScript typecheck and the offline production bundle build passed.
  Rebuilding the package reproduced all 68 web files byte-for-byte.
  Staged native checkpoint validation and one- through four-display
  layout and projection fixtures passed. The host builds reported
  WindowsBase assembly resolution and WinForms DPI manifest warnings.
- Offline single-display playback with external requests blocked passed
  85 encounter checkpoints (44 V15, 41 V14) and four startup cases.
  The preserved V14 key stayed byte-identical during the tests.
  [Offline playback evidence](../artifacts/v15-integration/evidence/single-display.json).

## Native playback

The integrated package's ordinary offline bundle ran on the 3840x2160,
2560x1440 and 1920x1080 physical displays. A development copy of the
production native host used an isolated state directory, WebView2 profile
and mutex. This copy avoids taking foreground focus on startup. The initial
run verified real mouse dismissal and the native pagehide checkpoint flush.
A fresh process resumed NGC 55 observation at 2.73 s from the flushed
2.20 s checkpoint, with the same 38 s duration, odometer and trip count.
The restarted soak used a test-only mouse-movement override. A separate
native jump through token 206 reached NGC 1569 with no journey keys.
The isolated Settings and Reset Trip fixture passed on the staged binary.

The continuous soak took 891.7 s and completed 26 visits in one native
process. It covered all 22 new stops, NGC 1052-DF2, GW170817, and inbound
repeats of RBH-1 and Infinity Galaxy. It restored ordinary production
checkpoints, shortened most cruise tails and accelerated most holds.
The separate cold RBH-1 run completed a 240 s cruise at normal speed and
played the entire 46 s authored hold. These runs did not cover a full
real-time voyage.

| Native measurement | Checkpoint soak | Cold 240 s RBH-1 |
| --- | ---: | ---: |
| First visits, point-activation interval p50 / p95 / max | 38.1 / 189.0 / 191.9 ms across 72 display visits | 38.5 / 40.1 / 40.1 ms across 3 displays |
| First-visit activation intervals over 50 ms | 8 of 72 | 0 of 3 |
| Warm inbound repeat activation p95 / max | 43.4 / 43.4 ms across 6 display visits | No repeat in this process |
| Preparation completion p50 / max | 10.9 / 195.8 ms | 207.9 / 208.1 ms |
| Renderer frame interval during preparation, p95 / max | Measured separately in the RBH-1 run | 40.9 / 44.5 ms |
| Desktop present gap around activation, maximum | Measured separately in the RBH-1 run | 39.1 ms |
| Desktop present gap during preparation, maximum | Measured separately in the RBH-1 run | 56.1 ms |
| Observation cadence | Approximately 30.00 FPS on each display | Approximately 30.00 FPS on each display |

The soak missed the 40 ms first-visit p95 target. NGC 55 and AT2018cow
restored close enough to activate their points on the same update that
submitted preparation. Both reached about 179-192 ms across displays.
NGC 4651 and IC 3418 had individual 50.5 and 94.0 ms activation-adjacent
intervals, respectively. The soak also recorded two observation intervals
over 50 ms, reaching 58.6 ms. The cold 240 s approach's 40.1 ms renderer
maximum was 0.1 ms above the p95 target, with only three samples.
The RBH-1 desktop capture observed 50.9-56.1 ms presentation gaps during the
preparation window. A small desktop crop had longer intervals between pixel
changes, up to 144.7 ms. Crop changes also depend on local scene motion.
GPU execution p95 was 3.02-5.04 ms. Point submission and individual
reflection calls took at most 0.5 ms and 0.4 ms in that run. The capture
shows bounded renderer work and a smooth RBH-1 activation. It leaves
the no-visible-stall criterion open because desktop gaps exceeded 50 ms
during preparation. In the next five seconds of the same cruise the largest
desktop gap on any display was 39.0 ms. The preparation-window result has
one independent 240 s sample and does not isolate compilation from the
other work performed when the restored target first enters cruise.

The 26-visit soak observed exact prepared and drawn program key equality
on 69 of 78 display visits, covering the common and close-transient
point configurations. Pictor A, AT2022cmc and NGC 4676 took the normal
fallback in the near-entry checkpoint fixture. Their warm activation gaps
were below 38 ms. Across each completed visit, the three displays agreed on
the sampled point attributes. The renderer detached and disposed the prior
point geometry and material across all visits. Asynchronous preparation
held at most one material per context. Sampled upper bounds were 45
geometries, 15 textures and 24 programs per display. The process tree
started at 3,581 MiB private and 2,148 MiB working set, dropped to 2,784 /
1,532 MiB after startup, and ended at 3,300 / 1,892 MiB. Memory increased
from the post-startup low while renderer counts remained bounded. Longer
plateau behavior remains unmeasured. Panorama sequence skew stayed within
one frame at sample times across both runs. All completed native test hosts exited gracefully. Their isolated WebView2
processes also exited.

The correction covers the point program. SMC X-1's donor photosphere,
VFTS 352's contact surface, photographic layers and other secondary mesh
programs retain their normal shader paths. The previously accepted
limitations still apply to direct cold entry into an active encounter,
missing parallel compilation support and insufficient time before
activation.

A fresh-process, seven-stop control replay gave each selected encounter a
complete 22 s approach from its production flight start. All 21 display
visits reused their exact prepared program, including the three soak
fallbacks. The control reproduced neither the near-entry NGC 55 / AT2018cow
stalls nor the NGC 4651 / IC 3418 activation outliers. Its activation
interval p95 was 38.7 ms and its maximum was 39.6 ms. The preparation-window
renderer maximum was 49.2 ms, with reflection and GPU samples in the raw
evidence. Three observation intervals exceeded 50 ms, with a 52.4 ms
maximum. The run ended with zero prepared materials on all three displays
and a clean native and WebView2 exit. This control measured renderer
intervals. Desktop capture was limited to the RBH-1 run.

[Native soak, program keys, frame timing and desktop summary](../artifacts/v15-integration/evidence/native-summary.json).
[Native resume and panorama evidence](../artifacts/v15-integration/evidence/native-resume.json).

## Staging and rollback

The stage contains the Release, self-contained win-x64 EXE and SCR and the
locally packaged web bundle. The identical EXE/SCR and payload manifest are
recorded in the [package manifest](../artifacts/v15-integration/stage/PAYLOAD-SHA256.json)
and the [package receipt](../artifacts/v15-integration/evidence/package.log).
The [rollback receipt](../artifacts/v15-integration/evidence/v14-archive-receipt.json)
records the copied V14 checkpoint at sequence 33380 and confirms exact
cross-encoding readback. The separate V14 payload copy passed all 100 file
hashes and the installed manifest hash. The read-only LevelDB snapshot
contained seven retained journey records and no V15 key. An authorized install should archive
the then-current V14 checkpoint again.

[Installation and rollback review](../artifacts/v15-integration/INSTALLATION-REVIEW.md).
Route, checkpoint, and staging checks support owner and Aster review.
After the integration fixtures, the installed V14 manifest, owner settings,
live LevelDB fingerprints, Windows selection and earlier rollback manifests
matched preflight. All 3,001 inventoried accepted candidate files matched.

## December 2 preinstallation closeout

### Distance from Earth cards

The [207-destination audit](REACH-V15-DISTANCE-CARD-AUDIT.md) lists each
prior value, final field, convention and correction source. Information
cards now show distances with units. Redshift, host context and foreground
lens context appear in other card information. Cosmological conversions
label light-travel distance explicitly. The body card computes the
geocentric separation at the simulation epoch and labels it as a simulated
position. Route coordinates and the odometer use their existing model.

### Checkpoint performance

The 189.0 ms near-entry p95 is the accepted insufficient-preparation-window
case. In the checkpoint soak, NGC 55 and AT2018cow began preparation and
activated on the same update. Their six display visits produced the top
six activation intervals, 178.8-191.9 ms. Those draws eventually matched
their program keys, which shows why a key match alone cannot establish
that preparation had enough lead time. With a complete approach, all six
of those visits measured 35.8-37.4 ms and reused their prepared key. The
near-entry 50.5 ms and 94.0 ms single-display outliers at NGC 4651 and
IC 3418 also did not recur under the full approach. All 21 display visits
in that control reused their key, with a 38.7 ms p95 and 39.6 ms maximum.
The cold ordinary-duration RBH-1 desktop activation gap was 39.1 ms and
sustained observation cadence was about 30 FPS. The isolated 56.1 ms
preparation gap was accepted. This closes the focused investigation
without shader or timing changes.
[Native timing and key evidence](../artifacts/v15-integration/evidence/native-summary.json).

### Final itinerary duration and gaps

The final 412-leg itinerary yields 236,204 seconds
(65 h 36 min 44 s, or 65.61 h at the midpoint draw). Cruise accounts
for 210,915 s, observation for 21,295 s and departure for 3,994 s.
V15 adds 82 directed edges and replaces 38 V14 edges. Each added edge
uses the existing 240-900 s cruise range, with a 570 s midpoint.
The longest physical legs are the Sunburst Arc to Infinity Galaxy,
Infinity Galaxy to AT2022cmc, and J0313-1806 to Bullet Cluster, in either
direction. Their distances are approximately 1.214e23, 1.123e23 and
1.067e23 km respectively under the route model.

The longest cruise by midpoint duration is the inherited 600 s deep
spacecraft profile (14 directed legs, bounded at 300-900 s). It is used
on legs arriving at Parker Solar Probe, Juno, New Horizons, Pioneer 11,
Pioneer 10, Voyager 2 and Voyager 1. The 15-minute maximum cruise already
existed in V14 and bounds all V15 additions. The route therefore adds
more cruise intervals under the existing bounds. Individual new
intervals do not exceed the previous maximum. This check uses cruise
duration as the bound and does not measure the first or last visible
frame of every encounter in a real-time voyage.
[Final itinerary and timing replay](../artifacts/v15-integration/evidence/cycle-result.json).

### Stage and launch validation

The manifest covers 101 payload files, including the staged numeric jump
registry. The offline web bundle retains 66 identical files. The updated
HTML selects the rebuilt JavaScript, which carries the card changes and
the staged numeric test entry point. Both native binaries have identical
SHA-256 hashes. [Payload receipt](../artifacts/v15-integration/evidence/package-preinstall.log).

The launcher matched all 207 production tokens and retained 74 developer
selections, including the 22 isolated V15 entries. The focused route tests
passed all production jumps and 78 V12-V15 direct/return queues. Native
fullscreen runs checked tokens 204, 196 and 206 from the staged EXE on
the three physical displays with shared panorama sequencing. The primary
display rendered each expected card, including the corrected Fireworks host
distance and AT2022cmc light-travel distance. The staged test profiles had
zero journey keys. The retained isolated V15 host also rendered NGC 1569
and wrote only its existing preview-specific queue checkpoint.
[Native fullscreen evidence](../artifacts/v15-integration/evidence/native-preinstall-jumps.json).

The distance test validated all 207 fields and rejected redshift-only,
host-only, time-only and mixed prose values. TypeScript, all 80 retained
continuity boundaries and the staged native checkpoint fixture passed.
The staged bundle also passed 12 ordinary offline observation restores on
one display and four fresh or rejected checkpoint cases.
[Offline playback evidence](../artifacts/v15-integration/evidence/single-display-preinstall.json).
Identity, observation time, 528 camera pose samples, deterministic point
data and point shader parity passed for the 22 accepted V15 encounters.
The cycle reconstructed 2,031 checkpoints and confirmed Hercules A
as the permanent turnaround at token 176.
[Content parity](../artifacts/v15-integration/evidence/content-parity-preinstall.json).
The installed V14 payload, owner settings and LevelDB fingerprints, Windows
selection, both rollback copies and the checkpoint archive matched preflight.
The accepted candidate and shader proof inventory matched all 3,001 hashes.

The scoped source patch was initially retained in the staging workspace.
After owner authorization, a strict applicability check passed and the
canonical Universe build reproduced the staged bundle byte-for-byte.
The owner and Aster accepted the subsequent installation.
[Installation results](REACH-V15-INSTALLATION-RESULTS.md).
