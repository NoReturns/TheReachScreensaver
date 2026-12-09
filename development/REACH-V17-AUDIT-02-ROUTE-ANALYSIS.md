# Reach V17 Audit 02 - route analysis and selection

December 9, 2026. **Aster accepts Audit 02 at the report and route-data
level and prefers the Curated Exploration architecture.** The owner will
select D or D-H for isolated integration. D's frozen round trip is
**2.801 x 10^24 km**, 3.83% below
control A. It progresses through eight scale bands without returning to
an earlier band, preserves meaningful companion sequences and has the most
category changes. B remains the mileage reference. C is the stricter
geographical progression proposal and illustrates the cost of placing the
deepest quasar immediately before the fixed turnaround.

## Baseline and evidence scope

The immutable [Audit 01 scientific shadow](../artifacts/v17-audit01-consolidation/audit02-frozen-route.json)
matched the accepted SHA-256
`ef678e77e918a5365c65615a26ce450547a2273d522df859f5415ab29591fee7`.
The check verified the route and jump-table digests, 250 unique identities
and tokens, exact continuity, 498 directed legs and their reciprocal order,
Earth at token 0, Hercules A at token 176, all coincident groups, and
2.91249301120355 x 10^24 km by compensated sum. There are 175 calibrated,
70 provisional and five compatibility destinations. The frozen directional
legs are 212 evaluated, 266 provisional and 20 compatibility.

The JSON's exact decimal field reproduces when parsed as the original Python
mix of integers and floats. Converting every numeric distance to binary64
before the exact sum changes it by 80,728 km, about 2.8 x 10^-20 of the
round trip. Both interpretations give the same compensated binary64 total.
The frozen artifact and its reported total are retained. This representation
detail has no effect on the proposal metrics. [Verification receipt](../artifacts/v17-audit02-route-analysis/verification.json)

The frozen distances are development scientific chords at JD 2461378 TDB,
December 3, 2026. They are separate from installed V17's displayed mileage and
from a future live voyage's sum of departure-time snapshots. Chords use the
split km frame and compensated axis differences. Heliocentric radius is
used to compare scale. Angles are between consecutive chord vectors, so
180 degrees means reversal. A zero chord has undefined heading. The forced
Hercules A reversal is excluded from angle summaries and remains visible
in the directed evidence. Inward radial mileage is sum of outbound decreases.
Inbound mirrors outbound at the same sampled epoch. Apparent angle or large
scientific displacement alone does not predict camera motion.

## Candidate comparison

Distance columns use 10^24 km. Counts and the distance distribution use the
249 outbound chords unless labeled round trip.

| Candidate | Outbound | Round trip | vs A | Median km | 95th percentile km | Longest chord Gpc | Top 10 share |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A V17 control | 1.45625 | 2.91249 | 0.00% | 1.484e17 | 2.984e22 | 8.24 | 78.17% |
| B Distance reference | 1.21258 | 2.42516 | -16.73% | 6.344e16 | 2.984e22 | 5.78 | 78.40% |
| C Geographical progression | 1.53003 | 3.06007 | +5.07% | 1.008e17 | 3.008e22 | 9.41 | 81.68% |
| D Curated exploration | 1.40043 | 2.80086 | -3.83% | 1.039e17 | 3.325e22 | 5.78 | 78.86% |

| Candidate | Inward legs / at least 100 Mpc | Total inward Gpc | Median turn / above 120 deg | Region runs | Scale runs / step-downs | Related adjacencies | Same category / render profile |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 96 / 12 | 15.88 | 105.3 / 97 | 46 | 18 / 5 | 22 | 67 / 142 |
| B | 81 / 11 | 12.85 | 67.9 / 32 | 45 | 16 / 4 | 20 | 61 / 143 |
| C | 88 / 7 | 11.53 | 97.3 / 82 | 33 | 8 / 0 | 24 | 70 / 146 |
| D | 81 / 8 | 11.71 | 98.7 / 77 | 32 | 8 / 0 | 23 | 59 / 137 |

- **A** is the accepted sequence, with every scientific chord unmodified.
- **B** uses fixed-endpoint best-improvement 2-opt from V17, radial and
  nearest-neighbor seeds, with stable order and token tie-breaking. It is
  the shortest result of that search. A minimum spanning tree provides a
  lower bound of 8.200 x 10^23 km for this graph. Global optimality is unproven. B trims sharp
  turns and local mileage, but reaches J0313 at stop 168 and then returns to
  nearby galaxies. It reverses the inherited Proxima/Alpha Centauri sequence
  and has fewer related adjacencies.
- **C** preserves Solar neighborhoods and uses fine radial sub-bands and
  explicit host groups outside the Solar System. Chord and inward penalties
  choose among each sub-band's remaining blocks. This improves the scale
  story and places all five coincident pairs consecutively. The largest
  penalty is J0313 to Hercules A, 9.41 Gpc of chord and 8.20 Gpc inward.
- **D** uses broader sub-bands, explicitly authored relationship blocks,
  and a penalty for adjacent encounters in the same broad category. A late
  dedicated excursion pairs the Dragon Arc and RBH-1 with J0313, the Slug
  and ORC-1, keeping the deepest excursion at stop 245. Hercules A follows
  Infinity Galaxy and AT2022cmc. D travels 15.49% farther
  than B and retains eight inward steps of at least 100 Mpc. Its
  longest same-category run is eight, compared with seven in A, eight in B
  and nine in C. Moon-system tours intentionally include similar profiles.

The 15 analysis categories use frozen physical classes with existing
render profile and explicit IDs where a generic class would hide relevant
variety. The two counts measure scientific/presentation proxies. Actual
perceived similarity and narrative impact remain owner review. Regional runs
count contiguous visits to defined host groups and their wider scale
buckets. Changes within the same cluster can be beneficial and the run
count should not be used as a universal quality score.

[Full comparison](../artifacts/v17-audit02-route-analysis/comparison.csv) /
[Detailed metrics](../artifacts/v17-audit02-route-analysis/comparison.json) /
[Regional and related groups](../artifacts/v17-audit02-route-analysis/neighborhood-breakdown.csv)

## V17 inefficiencies and worthwhile detours

| Outbound leg(s) | Evidence from A | Interpretation |
| --- | --- | --- |
| 5-12 | JWST to Mars, then Sun/Parker/Mercury/Venus before Phobos and Deimos. Mars system spans seven stops. | The scale interruption is conspicuous even though it has negligible cosmic mileage impact. C and D reunite Mars and its moons. |
| 102-103 | Bipolar nebula through V404 Cygni to Carina turns about 179.91 degrees in scientific space. | A local geometric reversal. Viewing impact depends on the actual camera pose and stellar scene. |
| 108-114 | Sgr A* opens an intervening sequence before the Milky Way establishing encounter at the same anchor. | The radio arc and extended fields reward contextual grouping. C and D pair the nucleus and overview directly, with D approaching through Galactic context. |
| 178-180 | The treated Virgo segment hands off through galaxy:g48 to NGC 4622 with a roughly 178.88-degree turn at NGC 4622. | The regional handoff needs framing review. Nearby catalogue order alone cannot model perspective or make a member physically adjacent to its host. |
| 192-194 | FRB 20200120E and SN 1993J lead into M81; the turn at SN 1993J is about 176.41 degrees. | A justifiable member-to-host reveal. D rearranges the group for source and host variety while retaining the group in five stops. |
| 217-220 | Dragon Arc, Slug, RBH-1, J0313 and Bullet Cluster. J0313 to Bullet is 8.24 Gpc, including 7.66 Gpc inward. The triangle excess through J0313 is 10.98 Gpc. | The early-universe visit is intentional. Repeated outward and inward jumps around it magnify the cost. D places Slug after J0313 and returns through ORC-1. |
| 223-230 | Zigzag to Infinity and Infinity to AT2022cmc are 3.69 and 3.63 Gpc. J1531 to 3C 273 changes radius by about -0.67 Gpc. | Lenses, cluster events and transients offer contrast. Their physical redshifts and viewing directions still warrant distinct scale cues. |
| 231-249 | Sloan Great Wall hands off to Hanny's Voorwerp and mostly nearer collisions, transients and ring systems. | V17 uses a deliberate closing sequence, including Hoag's Object directly before Hercules A. D exchanges that specific pairing for a late cosmological chapter and a different final camera handoff. |

The register ranks the 20 largest chords, radial decreases, two-leg triangle
excesses and turns. Triangle excess is the distance through a stop minus
its direct neighbor-to-neighbor chord. It diagnoses detours without implying
that any destination can be skipped. The complete directed CSV carries
angles and geography for all 1,992 legs across the four candidates.
[Control inefficiency register](../artifacts/v17-audit02-route-analysis/control-inefficiency-register.csv) /
[All directed legs](../artifacts/v17-audit02-route-analysis/all-directed-legs.csv)

## Neighborhood and scale progression

The 49 Solar System stops remain a single opening chapter in each proposal.
D retains the Earth/ISS/Moon opening and the principal planet/moon families.
Mars and its moons follow the inner planets, while the belt, Jupiter,
Saturn, Uranus, Neptune, Kuiper Belt and departing probes build outward
scale. Galactic populations then alternate stars, clusters, remnants and
compact objects. The Magellanic targets expand out from the Milky Way,
Andromeda and Triangulum give extended host and member encounters, and
Sculptor, M81, Centaurus A and Virgo carry the tour into galaxy-group and
cluster scales. Nearby member depths remain proxies where documented.

| Scale band | Destinations | D outbound mileage share |
| --- | ---: | ---: |
| Solar System | 49 | <0.001% |
| Solar neighborhood | 14 | <0.001% |
| Milky Way | 51 | <0.001% |
| Satellite galaxies | 21 | <0.001% |
| Local Group | 15 | 0.006% |
| Nearby galaxy groups | 32 | 0.130% |
| Regional galaxy fields | 37 | 2.381% |
| Cosmological fields | 31 | 97.482% |

Solar identities use provider membership. Extra-Solar bands use radius
thresholds of 100 pc, 45 kpc, 300 kpc, 1.5 Mpc, 10 Mpc and 100 Mpc, with
the Magellanic group/Stream host assignments documented in the script.
A band's mileage is credited on arrival. A band can host mixed distance
types and physically overlapping structures. The route map shows an
ecliptic-plane projection with compressed radius. Projected crossings are
not 3D encounter coincidences. [Scale breakdown](../artifacts/v17-audit02-route-analysis/scale-breakdown.csv)

| Shared scientific anchor | Tokens | A outbound zero leg | B/C/D |
| --- | --- | --- | --- |
| Crab Nebula and Crab Pulsar | 73, 74 | 94 | Adjacent |
| Sagittarius A* and Milky Way | 81, 217 | Nonadjacent | Adjacent |
| Andromeda and M31* | 93, 97 | Nonadjacent | Adjacent |
| Centaurus A* and Centaurus A | 106, 105 | 163 | Adjacent |
| Virgo A and M87* | 117, 118 | 172 | Adjacent |

A has six zero-distance directed legs including inbound 405, 336 and 327.
B/C/D each have ten. A scientific zero is a distinct visual arrival and
checkpoint operation. The animation and receipt for each member remain
part of the contract. D gives the viewer the host and core as consecutive
encounters, with potentially repeated framing that needs bidirectional
review.

## Epoch and uncertainty sensitivity

The committed Stage 4G evaluator and locally rebuilt pack sampled five
epochs. The route comparison consumes only moving-endpoint samples from
that evaluator plus the frozen extra-Solar points. All 1,245 outbound
control endpoint pairs were checked against the runtime snapshots, and
747 accepted frozen/2040/expiry distances and bases were checked against
the immutable file. Short-coverage spacecraft expired naturally in these
calculations. If either endpoint is unavailable, the model uses both
Stage 4F reference points and tags the chord compatibility. Displayed
figures below sum only Solar-to-Solar outbound chords in AU.

| Sample | Evaluated positions of 49 Solar endpoints | A | B | C | D |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen December 3, 2026 | 48 | 1349.93 | 872.97 | 1340.55 | 1348.14 |
| December 14, 2026 UTC | 46 | 1350.31 | 873.10 | 1341.37 | 1348.62 |
| June 1, 2027 UTC | 39 | 1348.63 | 874.05 | 1338.71 | 1346.85 |
| February 29, 2040 UTC | 39 | 1338.29 | 900.86 | 1330.30 | 1336.49 |
| After natural expiry, 2050 | 0 | 1349.93 | 872.97 | 1340.55 | 1348.14 |

At the frozen epoch, two moving-endpoint chords per option fall back.
At the 2040 sample, A/C/D have 16 such outbound chords and B has 15.
After expiry all 49 moving-touching outbound chords use the documented
reference fallback. The equality between some epoch totals to the shown
precision reflects the fallback and the comparatively small parent/body
motion changes. B is shorter locally among these fixed proposals in the
sampled conditions. Dates between samples, alternate spacecraft products
and differing departure dates on real voyages can alter local tradeoffs.
[Epoch metrics](../artifacts/v17-audit02-route-analysis/epoch-comparison.csv)

A's 113 outbound chords touching provisional or compatibility destinations
represent 2.66% of frozen mileage. D has 116, representing 2.17%. All four
include ten outbound chords touching compatibility-class endpoints.
Parker is a compatibility route waypoint with separate dated card evidence.
Epsilon Aurigae, Boomerang, CK Vul and the Fermi structures retain
compatibility geometry. Juno, LL Pegasi and host-supplied depths remain
provisional. Strong-lens foregrounds, extended components and redshift
distances retain the adopted subject and convention. The largest mileage
contributors dominate ranking even where a source is calibrated. An
adopted measurement is still subject to uncertainty and model choice.

Two deterministic sensitivity stresses move provisional and compatibility
extra-Solar anchors by alternating +/-10% radial factors based on token
parity. Both stresses preserve the five coincident groups and fixed
directions. No rank changes among A-D and no total moves more than 0.13%.
This is an illustrative perturbation, independent of the available published
intervals. It supplies no statistical bound on route mileage, local
adjacency, or correlated depth and direction errors. The source modernization
and distance review remain open. [Audit 01 accuracy](REACH-V17-AUDIT-01-ACCURACY.md)

## Recommendation and decision gate

D's orbital detours
keep parent bodies and moons understandable. Its concentrated neighborhoods
allow nucleus, gas, stellar association, remnant and host-scale framing in
context. The late J0313-to-Slug sweep and step toward Hercules A are
intentional scale contrasts. D retains the required fixed ending even
though Hercules A sits much nearer than the deepest quasar. The tradeoff
includes leaving A's Hoag/Hercules pairing and accepting a slightly higher
95th percentile chord than A or B.

The production timing table still chooses durations by destination
class/profile. Scientific mileage changes cannot establish shorter playback
or a smoother arrival. Observe repeated moon profiles, potential zero-chord
reframing fatigue, late cosmological visual transitions and preparation
coverage in future pacing and renderer work. The accepted V17 290,084-second
modeled midpoint belongs to A. Candidate timings and encounter durations
were not assigned. The static compatibility findings require a later
authorized isolated test for any selected ordering.

## D-H final variation

D-H moves Hoag's Object (token 127) from D's outbound stop 226 to stop
249, directly before Hercules A. The other 249 destinations retain their
relative order. A separate calculation accumulated each split-coordinate
chord with 70-digit decimal arithmetic and matched the established
binary64 round-trip totals for both candidates.

| Established metric | D | D-H |
| --- | ---: | ---: |
| Frozen outbound km | 1.4004315574818513e24 | 1.4194552306428624e24 |
| Frozen round trip km | 2.8008631149637026e24 | 2.838910461285725e24 |
| Round-trip change from A | -3.832795% | -2.526446% |
| Round-trip change from D | 0% | +1.358415% |
| Median / 90th / 95th percentile chord km | 1.039e17 / 3.742e21 / 3.325e22 | 1.039e17 / 4.115e21 / 3.325e22 |
| Longest chord / ten longest share | 5.78 Gpc / 78.86% | 5.78 Gpc / 78.19% |
| Inward legs / at least 100 Mpc | 81 / 8 | 80 / 8 |
| Total inward Gpc | 11.71 | 12.13 |
| Median turn / turns above 120 degrees | 98.7 / 77 | 98.7 / 78 |
| Region runs / scale runs / scale step-downs | 32 / 8 / 0 | 32 / 8 / 0 |
| Related adjacencies / adjacent coincident pairs | 23 / 5 | 23 / 5 |
| Category changes / same category / same render profile | 190 / 59 / 137 | 189 / 60 / 137 |
| Longest same-category run | 8 | 8 |
| Provisional or compatibility endpoint chords / mileage share | 116 / 2.17% | 116 / 2.44% |
| Compatibility endpoint chords | 10 | 10 |
| Two radial stresses | +0.0933%, -0.0297% | +0.0621%, -0.0022% |

All five epoch sensitivity rows and all ten directed zero-distance leg
indices match between D and D-H. The final outbound chord drops from 3.41
Gpc to 0.49 Gpc. The preceding AT2022cmc-to-Hoag chord is 3.59 Gpc.
The complete altered approach and reverse handoff are in the
[transition register](REACH-V17-AUDIT-02-TRANSITION-COMPATIBILITY.md).

Aster independently checked A through D against the accepted frozen
coordinates, including identities, jump mappings, exact reverse sequences,
directed-leg continuity and recomputed distances. The D-H receipt verifies
the relocation and both candidates' frozen geometry. Runtime timing,
checkpoint replay, camera compatibility, visual quality and performance
remain open for the selected route.

## Deliverables

- [A control JSON](../artifacts/v17-audit02-route-analysis/route-A.json),
  [B distance JSON](../artifacts/v17-audit02-route-analysis/route-B.json),
  [C geographical JSON](../artifacts/v17-audit02-route-analysis/route-C.json),
  [D curated JSON](../artifacts/v17-audit02-route-analysis/route-D.json).
  [D-H variation JSON](../artifacts/v17-audit02-route-analysis/route-D-H.json).
  Each carries the full outbound and exact reverse inbound sequences,
  original jump tokens and 498 leg rows.
- [All destination sequences](../artifacts/v17-audit02-route-analysis/destination-sequences.csv)
  and [Reproduction instructions and tooling](audit02/README.md).
- [D versus D-H detailed metrics](../artifacts/v17-audit02-route-analysis/comparison-dh.json),
  [directed leg comparison](../artifacts/v17-audit02-route-analysis/directed-legs-dh.csv)
  and [D-H verification receipt](audit02/dh-verification.json).
- [Projected route maps](../artifacts/v17-audit02-route-analysis/route-map.svg),
  [Radial progression](../artifacts/v17-audit02-route-analysis/radial-progression.svg),
  and [Cumulative distance](../artifacts/v17-audit02-route-analysis/cumulative-distance.svg).
- [Special transition compatibility register](REACH-V17-AUDIT-02-TRANSITION-COMPATIBILITY.md),
  [Roadmap proposal](REACH-V17-AUDIT-01-ROADMAP-PROPOSAL.md),
  and [Protected-state receipt](../artifacts/v17-audit02-route-analysis/protected-state-verification.json).

See the [acceptance and checkpoint report](REACH-V17-AUDIT-02-CHECKPOINT.md).
