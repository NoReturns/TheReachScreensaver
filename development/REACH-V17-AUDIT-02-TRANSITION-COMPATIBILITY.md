# Audit 02 special transition compatibility register

Static source review and data invariants, December 9, 2026. The candidate
JSON and directed CSV record both neighbors, all tokens, phases of the route
and chord geometry. Camera, appearance, native lifecycle and checkpoint
replay of the alternatives require later isolated validation.

| Contract / source | A and candidate effects | Validation following selection |
| --- | --- | --- |
| Earth start, Hercules A reversal and Earth cycle completion. Universe `src/reach/ReachVoyageDirector.ts`, `nextDestinationId`, `beginDeparture`, arrival at last stop, Earth inbound and `developerPose`. | All keep Earth first, Hercules A last and exact reversal. Final approach is Hoag (A), 3C 321 (B), J0313 (C), AT2022cmc (D). D's 3.41 Gpc final chord replaces A's Hoag approach, while C's 9.41 Gpc chord is the longest of the proposals. | Evaluate final approach, arrival and turnaround pose, preparation, reopened inbound first leg, Earth hold and new cycle. The direction-specific point pose uses turnaround position. |
| Jump identity and isolation. `REACH_DESTINATION_JUMP_STOPS`, `reachDestinationTestRoute` in the director, staged jump in Universe `src/main.ts`. | All preserve exact V17 token mapping. Sequence position and jump token differ and remain independently documented. The Earth/Moon maintenance shortcut uses a dedicated preview path. | Recheck tokens 0, 2, 176, 230 and 249 and isolate preview destination jumps from production persistence. |
| Moon approach and departure momentum. Director `updateDeparture`, `sunlitArrivalDirection`, `moonArrivalClear`, `updateFlyby`. | Arrival frame uses the parent-relative direction, predicted positions and prior orientation. A/C/D retain a recognizable Earth-vicinity chapter; B compresses local chords and enters Hubble before the Moon. Mars-family grouping changes in B/C/D. All have a complete reciprocal return. | Include Earth/ISS/Moon, Mars moons, Jupiter/Juno/Io, ring-system moons and Pluto/Charon. Inspect sunlit/occlusion clearance, signed flyby, next target and post-restore camera pose in both directions. |
| Planetary rings, Sun and probes. Director `updateDeparture`, Haumea ring opening and destination-type standoff. | Probe and parent-body assets are unchanged. C changes the inner-system approach, B can approach a parent/moon family in reverse order, and D puts the Sun/Parker/Mercury/Venus before the Mars tour. | Check ring clearance on Haumea and Saturn, Sun-relative exposures, rapid spacecraft geometry and Parker compatibility without inferring render position from scientific reference. |
| Alpha Centauri combination. Director `binaryOverviewDirection`, `updateDeparture`, `createAlphaCentauriPreviewSystem`. | A/C/D place Proxima immediately before the binary; B reverses their order. The binary presentation has a specific primary/companion frame and separation. | Exercise both predecessor directions and distinguish the isolated preview sequence from the normal binary overview. |
| Host cores and zero scientific chords. Director `pointVantage`, `makeLeg`, `updateDeparture`, `ReachNavigation.recalibratedLegKm`. | B/C/D add adjacent Milky Way/Sgr A* and M31/M31* pairings. All preserve Crab, Cen A and M87 identities; all their members use unchanged authored frames. Visual origin and scientific anchor can differ. | Test finite camera framing, switch between position and host-frame references, return symmetry, receipt once per arrival, and save/reopen at departure, cruise and observation for all five pairs. |
| Sgr A* presentation and LMC/M33 close poses. Director `isSagittariusEncounter`, `lmcClosePose`, `pointVantage`, legacy maintenance and camera restore branches. | D uses Radio Arc to Sgr A* to Milky Way, with a different incoming direction from A. D separates LMC X-1 and X-3 with NGC 1850 while keeping both in the host chapter. The M33 member encounters remain in the local group. | Check core visibility, foreground/companion alignment, standoff, phase continuity and panorama framing. Exercise LMC and M33 both ways. |
| Fixed photographic/galaxy poses, Sombrero and custom arrivals. Director `pointVantage`, `usesAuthoredPointAim`, `updateLegacyGalaxyObservation` and `ReachV17Layers`. | Camera branches are selected by destination ID, profile or encounter flags. Generic approach and roll also depend on the incoming pose. Proposals change galaxy and special-field neighbors. | Check Sombrero (galaxy:g24), galaxy:g48, dense LMC and Milky Way fields, Hoag's Object, lens planes including Dragon Arc/Zigzag, and SDSS J1531. Review incoming and outgoing frames in each direction. |
| Prepare versus first renderer use. Audit 01 performance evidence and the existing authored arrival paths. | D changes predecessor for many prepared deep encounters. The Cygnus X-1 BlackHolePass first-use hitch is open Audit 04 work. A geometric score cannot establish prep lead time or frame cadence. | Use full-duration approaches, record preparation readiness and first draw, then compare cold and warm presentations with matched owner workload when authorized. |
| Magellanic Stream fade. Universe `src/main.ts` developer encounter phase branch; Audit 03 T01. | D places the Stream directly after the Milky Way context instead of late in the LMC chapter. Existing clock risk carries forward. | Check production phase cues in both directions. Address timing or visual modernization independently. |
| Checkpoint and mileage versioning. Universe `JourneyState.ts` `parseReachJourney` and predecessor/successor checks, director `restore`, `nextDestinationId`, `makeLeg`, and pilot `snapshotLeg`. | Existing V17/v9 checkpoints encode version/order adjacency, active leg/snapshot, direction and state. Reusing an existing itinerary identifier for B/C/D would invalidate or reinterpret some adjacency relationships. Control uses current order. | Obtain version/migration decision. Replay old journeys, active chords, zero-leg receipt, Earth completion and fallback dates with isolated storage before any adoption. Preserve persisted active and completed contributions. |
| Native reset, embedded preview and panorama. Screensaver `Persistence/JourneyReset.cs`, `Application/ReachWebApplication.cs`, `Application/PreviewHost.cs`; Universe `ReachPanorama.ts` and `main.ts`. | Proposal files are offline records. Host reset, preview isolation and authoritative primary/follower role remain existing contracts. | Match the selected journey key with the host reset probe and fresh-checkpoint confirmation; verify jump preview isolation. Use isolated reset fixtures and separately authorized physical panorama checks. |

## D-H changed transitions

D-H inherits the register above, with these replacements. Leg numbers
are outbound/inbound, and the inbound edge runs in the opposite direction.
Retain the same encounter scenes and timing rules in the comparison.

| Route | Leg numbers | Outbound transition (tokens) | Frozen chord Gpc |
| --- | --- | --- | ---: |
| D | 225 / 274 | Bootes Void (174) to Hoag (127) | 0.094 |
| D | 226 / 273 | Hoag (127) to Sloan Great Wall (175) | 0.189 |
| D | 249 / 250 | AT2022cmc (196) to Hercules A (176) | 3.408 |
| D-H | 225 / 274 | Bootes Void (174) to Sloan Great Wall (175) | 0.232 |
| D-H | 248 / 251 | AT2022cmc (196) to Hoag (127) | 3.587 |
| D-H | 249 / 250 | Hoag (127) to Hercules A (176) | 0.488 |

If D-H is selected, capture Bootes/Sloan in both directions and the
contiguous AT2022cmc/Hoag/Hercules A approach, hold, reversal and return
through Hoag. Check authored Hoag framing, prep lead time, incoming roll,
restored poses and exactly-once receipts. Installed V17 supplies the
Hoag/Hercules turnaround control. D-H gives Hoag a different predecessor
and a different next stop on the inbound sequence, so the V17 turnaround
alone cannot cover the D-H handoff. If D is selected, exercise its original
Hoag neighborhood and the AT2022cmc/Hercules turnaround.

Both routes retain zero-distance directed legs 106, 113, 138, 177, 188,
311, 322, 361, 386 and 393. [D-H directed leg evidence](../artifacts/v17-audit02-route-analysis/directed-legs-dh.csv)

[Complete candidate leg register](../artifacts/v17-audit02-route-analysis/all-directed-legs.csv) /
[Physical run plan](REACH-V17-AUDIT-01-PERFORMANCE.md)
