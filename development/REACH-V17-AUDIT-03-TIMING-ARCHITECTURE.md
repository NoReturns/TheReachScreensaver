# Reach V17 Audit 03 closeout and configurable timing proposal

## Investigation closeout

Aster accepted the investigation, playback report and evidence receipt at
report-review level. The owner stopped the extended windowed batch during
the Saturn sample. Audit 03 is closed at investigation level. Profiles A-D
remain available as historical comparisons and final timing selection is open.
The 22 completed cold cases covered 26 directed legs. One additional warm
reframe completed. The Saturn sample and the unrun outer-probe, Magellanic
and satellite, deep-lens, deep-universe and Hoag/Hercules windowed sequences
remain coverage limits. The existing A/C/D logical replays cover all 498
directed arrivals and the Hercules reversal. B has modeled evidence.
All 31 file hashes listed in the refinement receipt, including the interrupted
result, matched the archived files during this closeout.
[Playback report](REACH-V17-AUDIT-03-PLAYBACK-EVIDENCE.md) /
[Evidence receipt](audit03/pacing-refinement-receipt.json).

The [Audit 04 follow-ups](REACH-DEVELOPMENT-ROADMAP.md#shared-timing-and-animation-follow-ups)
remain open. In particular, keep first-use lensing stalls, irregular mesh
readiness, usable subject and card visibility, late geometric and framing gates,
Milky Way exterior readiness, Magellanic Stream production clock, Crab beam
aliasing and authored cue joins and restore in the review. The Radio Arc
inbound sample shows that immediate eligibility and first draw can precede
recognizable framing by tens of seconds. Longer time budgets leave those
measurements and renderer dependencies open.

## Timing ownership and evidence

**Proven by code.** Universe's `ReachTiming.travel(destination)` currently
draws from a destination travel-kind range. `ReachVoyageDirector.beginDeparture`
already freezes a directed `ReachDistanceLeg` through `makeLeg`. The
director later draws cruise duration at cruise entry, before computing the
sunlit arrival direction and submitting the camera flight. The Audit 03
fixture injects a separately keyed directed timing table at that entry point
through `audit03/directed-timing.mjs`. Regular arrivals use
`ReachTiming.observe`, with custom branches for moon flybys, the Alpha
Centauri cinematic, Sagittarius A* and fixed spatial encounters.

**Proposed.** Keep one resolver in Universe beside `ReachTiming` and call
it at phase entry from `ReachVoyageDirector`. Supply the mode-selected
profile, phase kind, stable endpoints and visit direction, source and target
categories, frozen scientific leg distance and basis, and any explicit
authored event. Read the existing leg snapshot at cruise entry, including
when a departure was restored. The scientific metric and estimated-data
basis remain those of navigation, including zero mileage for coincident
anchors. Camera offsets, display projections and odometer accounting keep
their existing authority. Carry duration and pose from the authoritative
director to followers. Resolve previews independently in their existing
isolated lifecycle.

Validate the entire profile bundle before making it available. Use a packaged
offline default and permit a validated data-only replacement through a
future configuration entry point. Profile identifiers are selected by mode
settings. Each newly started phase reads one immutable configuration
snapshot. Reject invalid updates atomically, retaining the last valid
configuration. Report the profile, revision, matched rule and final duration
in development diagnostics. Keep configuration out of renderer layers.

## Configuration and rule precedence

The [example JSON bundle](audit03/timing-profiles.example.json) uses seconds
and kilometers. Each profile references a rule set so both screensaver
curves can share exactly the same encounters and exceptions. The game
example has independent values and uses the same resolver. No profile is
selected for production. An A-D adapter would read their full accepted
range tables by stable stop ID or ordered pair, preserving the original
phase breakdowns and midpoint convention. The fixture's playback table
contains only A/C/D midpoints. Use the full inventory for B and for all
original low/high values.

| Scope | Fields and behavior |
| --- | --- |
| Profile | Mode, stable profile ID, curve parameters, travel bounds, variation and a rule-set reference. A-D use the legacy table adapter. |
| Category | Observation window by astronomical category, falling back to the rule-set default. Category keys come from a maintained route catalogue mapping. |
| Destination | Stable ID with an observation window and optional incoming travel rule or fixed duration. Either can be edited independently. |
| Directed leg | Ordered `fromId\|toId` with an explicit local, coincident or ordinary exception, a fixed duration or replacement travel rule, and a rationale. The reverse is a separate entry. |
| Authored sequence | Stable destination or authored-event selector, recipe ID and revision, with a post-sequence dwell policy. Recipe data owns shot clocks and cue positions. |
| Finale | Explicit route, direction, event and destination selector with an enabled flag and named recipe. The disabled future-homecoming example has no effect on D-H. |

Resolve each field from the most specific matching rule. An enabled finale
event takes precedence over a matching authored sequence, then a directed
leg, destination, category and profile default. Ordinary travel falls back
to the curve. For an exact zero chord, require an explicit reframe or a
profile's declared coincident default and bypass distance scaling. A
positive-distance local exception requires an explicit tag and rationale.
Explicit duration exceptions can use their own validated bounds and bypass
ordinary jitter and clamping. An unmatched or ambiguous authored event,
an unknown selector, duplicate rule, non-finite value, invalid range or
unrecoverable legacy table reference fails validation. Check exceptions
against the actual route rather than promoting proximity alone into a
local classification.

### Direct duration scaling

Use a clamped scientific chord `d` between the positive reference distances
`lo` and `hi`. Map the interval to the configured duration bounds with
`minSeconds + (maxSeconds - minSeconds) * fraction`.

| Curve | Fraction |
| --- | --- |
| Linear | `(d - lo) / (hi - lo)` |
| Logarithmic | Normalize `log1p(d / knee)` between the values at `lo` and `hi`. The positive knee controls where compression begins. |
| Bounded power law | `((d / hi)^p - (lo / hi)^p) / (1 - (lo / hi)^p)` with `0 < p <= 1`. Smaller exponents raise intermediate durations. |

Below the lower reference the duration is the minimum. Above the upper
reference it is the maximum. Adjust either reference to change where
saturation starts, or raise the duration ceiling or add a named exception
for a longer justified crossing. The resulting phase duration directly
drives camera flight. The design needs no separately configured speed.
Because the current director uses flight duration in sunlit arrival
prediction, long transfers need a future camera, ephemeris and framing check.

Optional variation multiplies ordinary travel by `1 + amplitude * (2u - 1)`,
then clamps to the same bounds. A window duration can use a separate
uniform draw within its configured range. For deterministic draws, derive
`u` from the first 32 bits of SHA-256 in big-endian order divided by
`2^32`. Hash a versioned UTF-8 JSON tuple with journey seed, cycle number,
stable visit or leg ID, direction and phase kind. Use distinct phase IDs
for travel and dwell. Persist any journey seed and occurrence counters
required by this scheme. Persist the resolved duration as the clock
authority. With nonzero variation, nearby distances may exchange order
even though their base curve is monotonic. Both modeled configurations use
zero travel variation.

### Authored demonstrations and observation dwell

Play each authored demonstration once on its own cue clock and preserve
its sequence duration, speed and cue times. Start a separate observation
dwell after reaching a designated stable endpoint. Resolve the remaining
budget at dwell entry as the configured total observation window minus the
completed demonstration time, floored at zero. With an approved endpoint,
the camera can maintain that composition while approved ambient motion and
the card continue. Skip zero-length dwell. A longer authored demonstration
can exceed the target window. A recipe that lacks an approved endpoint may
use sequence-only policy until its handoff is evaluated. The model budgets
each fixed show at its accepted duration and assumes an approved post-show
hold for every such visit. Audit 04 still owns the cue and handoff checks.
The 42 moon visits keep their existing flyby windows because the flyby
clock drives exit geometry. A parked moon dwell would require its own
authored handoff.

## Checkpoint contract and versioning

**Proven by code.** `ReachVoyageDirector.capture` stores phase elapsed and
duration and duplicates those values in active flight state. Its `restore`
reuses them for regular observation, flyby, departure and autopilot.
`JourneyState.parseReachJourney` enforces a 1,000-second cap and requires
matching flight and phase clocks. Alpha restoration checks the exact shot
duration. Sagittarius restore calls `beginSagittariusObservation` with saved
elapsed time and rebuilds duration from current sequence constants.
`saveReachJourney` writes the captured state as JSON and
`inspectReachJourneyStore` protects rejected checkpoints from overwrite.
The Windows host's `JourneyReset.IsFreshCheckpoint` in
`Persistence/JourneyReset.cs` checks the installed V17 key's schema 1
Earth/outbound/observe checkpoint and original odometer shape.
`ReachWebApplication` uses that probe to acknowledge the pending reset.

**Proposed contract.** Keep profile ID and configuration revision as
provenance. Editing either must never change checkpoint identity or the
validity bound for an existing phase. On load, use the saved duration and
elapsed seconds verbatim within the saved phase contract, including when
elapsed equals duration. Complete the boundary once. Keep camera, leg
snapshot, odometer and direction intact. Capture a versioned authored
recipe reference with an immutable revision, current shot or stage,
elapsed within that stage, and saved phase clock. Keep historical recipes
available to resume active authored content. Preserve an unavailable or
invalid checkpoint for recovery. Record the dwell as its own clocked
state. Changes during a saved departure apply at the following cruise,
and changes during a demonstration apply at the next dwell. Neither
active phase gets rescaled, rerolled or caught up by offline wall time.

Version the JSON profile file independently from persisted timing
semantics, save envelope, itinerary and scientific metric. Profile edits
only change configuration provenance. Propose timing contract 2 for
long-duration phases and explicit demonstration/dwell representation.
Keep the 1,000-second rule for legacy payloads and use a fixed, versioned
ceiling per new phase kind independent of current profile bounds. An
illustrative absolute ceiling is 86,400 seconds for cruise and 3,600 for
dwell, with separate geometry limits where required. The final limits
need fixtures. A reader that cannot represent the new authored/dwell
shape or validate the longer clocks should reject the new save envelope.
Use a new envelope version for that incompatibility and update the host
reset probe before any authorized promotion.

Add a version-aware read path for legacy records, preserving their
durations without synthetic conversion or a route/key bump. Older binary
and Sagittarius saves use their pinned legacy recipes, including
validation against the recorded clock. Write the new envelope only after
both components support it, with recoverable original bytes for rollback.
Keep mode and development namespaces isolated. The current V17 writer,
host reset marker, itinerary and user data remain outside this proposal.
Future fixtures should cover saved 1,000, 1,001 and 2,700-second cruises,
a tightened profile after save, both authored examples, reload at the
dwell boundary, an unknown recipe/revision, key isolation and fresh-reset
acknowledgment with disposable state. Also cover the odometer, reversal,
continuity and follower synchronization at long clocks.

## Numerical comparison on all 498 accepted directed legs

Inputs come from the D-H inventory for Universe `77b1a92` at JD
2461378 TDB. Both models use all 250 identities and the accepted scientific
legs in order, including 216 evaluated, 262 provisional and 20
compatibility legs. The frozen total is 2.838910461285725e24 km.
Charge each outgoing leg its origin hold and departure, then cruise.
That counts the opening Earth hold once, includes one Hercules hold
before reversal and closes the cycle at Earth arrival.

Both profiles use 10-45 minutes for 478 ordinary legs, with shared
reference distances of 1e7 and 1e23 km. The logarithmic knee is 1e7 km and
the power exponent is 0.12. Both use the 20 directed exceptions and
observation ranges in the example bundle. The ten positive-distance local
legs sum to 725 seconds and each has its own contextual rationale. Five
use sampled D directions and five use modeled D directions. The ten
coincident reframes sum to 347 seconds and preserve exact zero mileage.
No other local or directed leg bypasses ordinary bounds. The exception
values are illustrative; the archived samples and the config record the
directional justification and the limits of the evidence.

| Metric | Logarithmic | Bounded power law |
| --- | ---: | ---: |
| Ordinary cruise p25 / median / p75, min | 27.33 / 32.02 / 38.92 | 13.54 / 16.67 / 26.25 |
| Ordinary cruises at 10 / 45 min | 40 / 12 | 40 / 12 |
| Total, low dwell/flyby | 12d 03h 50m 47s | 8d 16h 08m 04s |
| Total, midpoint dwell/flyby | 12d 19h 05m 05s | 9d 07h 22m 22s |
| Total, high dwell/flyby | 13d 10h 19m 23s | 9d 22h 36m 40s |

| Phase at midpoint | Logarithmic hours (%) | Bounded power-law hours (%) |
| --- | ---: | ---: |
| Cruise, including exceptions | 246.92 (80.41%) | 163.21 (73.07%) |
| Departure | 1.35 (0.44%) | 1.35 (0.60%) |
| Authored demonstrations, 277 visits | 3.15 (1.03%) | 3.15 (1.41%) |
| Regular and post-demonstration dwell | 55.42 (18.05%) | 55.42 (24.81%) |
| Flybys, 42 visits | 0.25 (0.08%) | 0.25 (0.11%) |

All 456 non-flyby visits get observation budgets within 5-10 minutes
including any fixed demonstration. The midpoint observation budget sums to
58.57 hours. The power curve puts middle-distance legs closer to the lower
bound with these parameters. The logarithmic example budgets roughly
83.71 more hours for travel while keeping the same observation allocation.
Historical A/B/C/D midpoint totals are 290,084 / 276,914 / 255,798.5 /
155,460 seconds. Voyage length here reflects the intended expedition scale.
These are elapsed playback budgets with no offline time, rendering stalls
or restart overhead. Neither is a pacing selection or a legibility result.

## Reproduction and review gate

From Screensaver, run the standard-library Python model using the existing
accepted refinement inventories. It verifies their hashes, the directed
route, basis counts, zero-leg identities, frozen distance total and A-D
totals. The model emits aggregates to stdout and can include all 498
direction-specific phase rows for each candidate. It does not launch a
host or renderer. The sample bundle describes the wider design. This
offline model exercises the comparison subset.

```powershell
python development/audit03/model-expedition-timing.py
python development/audit03/model-expedition-timing.py --legs
```

Stop at owner and Aster review. Reopening playback, approving any timing
profile, implementing a resolver or checkpoint format, integrating Audit 04
work and adopting any profile in production require separate direction.
