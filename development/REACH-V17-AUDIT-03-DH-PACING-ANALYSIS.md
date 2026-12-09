# Reach V17 Audit 03 - D-H individual voyage pacing

The accepted D-H itinerary is this audit's immutable input. Profile A
reproduces the current **133,591 / 290,084 / 446,577-second** round trip.
Profile B tests focused reductions of repeated travel. Profile C gives
each destination an explicit viewing goal and applies it to both directed
approaches with separate entry context. **Recommend C for owner and Aster
review**, with A as the unchanged reference and B as a lower-change
comparison. This recommendation concerns timing hypotheses. Actual viewer
engagement depends on first usable frames, framing, card readability and
scene rhythm, which have not been tested under B or C.

## Baseline and inventory

The model joins canonical `ReachTiming` and authored hold durations,
the accepted D-H frozen provider, the D-H camera replay, and the original
Audit 03 and 04 inventories by stable identity and token. All 250
destinations, 498 directed legs and ten exact zero-distance legs match.
Compared with the original V17 directed inventory, 262 edges matched by
ordered identity and 236 were recomputed for D-H. The frozen epoch is
JD 2461378 TDB. The split-coordinate provider reproduced the accepted
chords and gave 216 evaluated, 262 provisional and 20 compatibility legs.
The 2.838910461285725e24 km round trip is frozen scientific mileage. It
does not set the pace or represent viewer camera-path length.

The hold, flyby and departure are charged to the origin and the cruise
to the target. The arrival endpoint adds no extra phase time. Earth and
Hercules A each receive one charged hold. Cruise is attributed to the
arrival scale and other phases to the origin scale. The D-H directional
inventory retains both neighbors, the old leg reference wherever the
edge survives, sampled approach orientation and flags, both directions'
order, source cues, preparation paths, and restoration constraints.
For stops sampled during Audit 02, the destination records also include
card height, viewport, direction and phase. Card geometry does not
measure reading time. For every stop the review pairs cue and visibility
requirements with its individual rationale and existing hold.

[250 destination recommendations](../artifacts/v17-audit03-dh/destinations.json) /
[498 directed-leg recommendations](../artifacts/v17-audit03-dh/directed-legs.json) /
[Profiles, extrema and regional ranges](../artifacts/v17-audit03-dh/profiles.json) /
[Reproduction and evidence](audit03/README.md).

## Comparable profiles

All durations are playback-clock seconds. The three modeled totals are
the sums of configured minima, midpoint draws and maxima. They are not
elapsed desktop benchmarks or proposed duration targets.

| Profile | Minimum | Midpoint | Maximum | Minimum / midpoint / maximum change from A | Changed cruises / destination holds |
| --- | ---: | ---: | ---: | --- | ---: |
| A. Existing D-H | 133,591 | 290,084 | 446,577 | 0% / 0% / 0% | 0 / 0 |
| B. Engagement-focused | 133,591 | 276,914 | 420,237 | 0% / -4.54% / -5.90% | 152 / 17 |
| C. Curated individual | 134,437 | 255,798.5 | 377,160 | +0.63% / -11.82% / -15.54% | 387 / 106 |

| Phase (min / midpoint / max) | A | B | C |
| --- | ---: | ---: | ---: |
| Cruise | 109,860 / 259,935 / 410,010 | 109,860 / 247,000 / 384,140 | 109,860 / 226,977.5 / 344,095 |
| Observation | 18,373 / 24,413 / 30,453 | 18,373 / 24,248 / 30,123 | 19,103 / 23,105 / 27,107 |
| Flyby | 504 / 882 / 1,260 | 504 / 812 / 1,120 | 620 / 862 / 1,104 |
| Departure | 4,854 / 4,854 / 4,854 | 4,854 / 4,854 / 4,854 | 4,854 / 4,854 / 4,854 |

At midpoint A's cruise is 89.61% of modeled time, B's 89.20% and C's
88.73%. The longest uninterrupted run of cruises at least 570 seconds
falls from 419 in A to 113 in B and five in C. B trims upper draws for
selected moon and probe passes and within related or visually repetitive
interstellar families. C retains longer optional scale transitions,
uses shorter upper draws for close narrative handoffs and places more
minimum dwell on encounters with multiple viewing tasks. Both proposals
preserve all existing cruise floors, fixed authored holds, departure
timing and protected readiness cases. Even at the new midpoint interstellar
travel dominates, and reducing it can weaken the sense of scale between
encounters.

| Astronomical scale (midpoint hours) | A | B | C |
| --- | ---: | ---: | ---: |
| Solar System | 10.36 | 10.04 | 9.44 |
| Solar neighborhood | 5.03 | 4.64 | 3.98 |
| Milky Way | 18.05 | 17.65 | 16.06 |
| Satellite galaxies | 7.34 | 6.49 | 6.20 |
| Local Group | 5.28 | 4.71 | 4.22 |
| Nearby galaxy groups | 11.13 | 10.44 | 9.74 |
| Regional galaxy fields | 12.78 | 12.34 | 11.45 |
| Cosmological fields | 10.60 | 10.60 | 9.96 |

| Midpoint extrema (seconds, ties in data) | A | B | C |
| --- | --- | --- | --- |
| Shortest cruise | 100, near-Earth probe targets | 97.5, selected moon relays | 92.5, selected moon relays |
| Longest cruise | 600, long-range probe targets | 600, long-range probe targets | 600, selected long-range probe targets |
| Shortest observation | 24, including Hoag and M33 X-7 | 24 | 24 |
| Longest observation | 136, Sagittarius A* | 136 | 136 |
| Shortest / longest flyby | 21 / 21 | 18.5 / 21 | 17 / 26 |

The absolute shortest cruise is 45 seconds in all profiles. The longest
configured draw remains 900 seconds. A and B have 180-second generic
probe observation ceilings. C keeps the 136-second Sagittarius A* sequence
as its longest configured observation. Region ranges and all ties are in
the profile inventory. [Phase allocation chart](../artifacts/v17-audit03-dh/phase-allocation.svg) /
[Regional allocation chart](../artifacts/v17-audit03-dh/regional-allocation.svg).

## Directed pacing findings

- **Shorten repetitive upper draws first.** Phobos and Deimos follow
  Mars directly. Keep Phobos's irregular silhouette and make the related
  Deimos pass slightly briefer. Mimas's crater, Enceladus's ice, Titan's
  haze and Iapetus's contrast need distinct sweeps across the Saturn
  family. Earth-to-Moon clearance and recognizable spacecraft structures
  take precedence over a shorter clock. In the outer-probe sequence,
  C distinguishes Voyager 1's closing beat from the successive Pioneer
  views.
- **Reduce time before potential reveal where the source supports a test.**
  At A's midpoint, the D-H geometric gate first permits positive point
  opacity about 477 / 479 seconds into the Luhman 16 approaches,
  476 / 474 for WASP-121 b and 462 / 462 for Epsilon Aurigae
  (outbound/inbound). With C's midpoint, those times are about
  424 / 426, 424 / 422 and 411 / 411 seconds. These are log-radius
  and opacity estimates from the recorded approach, before independent
  texture, shader, data, screen-size and authored phase gates. The
  pre-reveal sky can still be visually informative. Radio Arc illustrates
  direction dependence. A first permits it at about 416 seconds outbound
  from the Fermi Bubbles and at once inbound from Sagittarius A*.
- **Treat the five coincident pairs as reframes.** B/C test upper-bound
  reductions on both Crab directions and on the transitions into the
  Milky Way, Andromeda, Centaurus A and Virgo host scenes. The incoming
  Sagittarius A*, M31*, Centaurus A* and M87* approaches keep the existing
  range while compact-renderer readiness remains unmeasured. The two
  encounters remain distinct, with their own arrival receipts.
- **Protect bends in the visual story.** C keeps an optional long
  Bootes-to-Sloan contrast, scale transitions at the Milky Way, LMC,
  Triangulum and deep excursion, and regular preparation margin for
  Einstein Zigzag, Dragon Arc and other staged lenses. It preserves the
  AT2022cmc-to-Hoag handoff and both Hoag/Hercules approaches. Alpha
  Centauri, Sagittarius A*, Fireworks, Hoag's Object and Hercules A
  keep their accepted hold and cut structure. A longer scientific chord
  alone does not determine any proposed duration.

## Review gate

Compare A/B/C on contiguous sequences in both directions before selecting
timings. Prioritize short flybys, the late stellar reveals, all zero-chord
reframes, lens preparation, cadence at the Galactic Centre and the Hoag
turnaround. Capture time to first legible subject, cold/warm preparation,
saved-phase continuity and actual useful card/scene time. Test in isolated
profiles under the ordinary workload. Physical three-monitor tests still
require separate authorization. [Compatibility and preparation register](REACH-V17-AUDIT-03-DH-COMPATIBILITY.md).

The roadmap proposes owner and Aster selection before any implementation.
The production control, route, scientific data, renderer and timing source
remain unchanged by Audit 03. The Audit 02 protected-state record includes
ordinary V17 playback before isolated testing. This analysis interval has
its own before/after verification. [Protected-state receipt](../artifacts/v17-audit03-dh/protected-state.json).
