# V17.1 → V18 metric route migration semantics

**Stage:** REACH-V18-STABILIZATION-02R2  
**Authority:** `Universe/src/reach/JourneyState.ts` (`parseReachJourney`), exercised by isolated fixtures only.

## When migration applies

Migration runs at parse/restore time when all of the following hold:

- Route is the metric expedition (`reach-comoving-chord-v1`), itinerary `local:v17-1`, version `10`.
- Active stop list is a **metric successor** of the 250-stop baseline: strict subsequence insertions (integration D–H) **or** baseline multiset with reordered production catalogue (STABILIZATION-03 — see `development/v18-stabilization-03/MIGRATION-SEMANTICS.md`).
- Saved checkpoint `cycleItineraryVersion` equals route version `10` (no silent version bump).
- Saved `schema` is `2` with valid timing, simulation, camera, and odometer fields.

No separate migration file or host reset is performed. Invalid checkpoints return `null` (fail-closed); the host may retain pre-expansion recovery bytes per Stage 02C.

## Index remapping

- `routeIndex` on save may reference the **250-stop** index while `destinationId` remains authoritative.
- On restore against an expanded route, validation accepts either the saved index on the baseline list **or** a matching `destinationId` on the expanded list.
- Parsed output always sets `routeIndex` to the expanded route index of `destinationId`.

### Halley at-rest

A dwell (or other non-active leg) at `halley` with a V17.1 index remaps to the V18 index (33 after atlas3i/hyperion/Saturn insertions in the 259-stop integration route). No transitional pin is added.

### Iapetus → Halley in-flight

When `phase.kind` is `departure` or `cruise`, `phase.nextId` (or odometer leg endpoints) still names the **baseline successor** but the expanded route inserts stops between source and target (e.g. `iapetus` → `atlas3i` → `halley`):

- Parser sets `transitionFromRouteLength: 250`.
- Successor/predecessor resolution for the active leg uses baseline ids until the leg completes.
- After departure completes, travel continues on the expanded route order without discarding completed progress.

The same mechanism covers stellar gateway departures pinned to pre-insertion successors, Saturn `mimas` after `saturn-rings` insertion, and Coma after `l-v18-coma` insertion.

## Invariants

| Invariant | Behaviour |
|-----------|-----------|
| Destination identities authoritative | Remap by `destinationId`; never substitute ids. |
| Completed progress | Odometer and `completedDistanceParts` preserved; leg validation may refresh modeled km within tolerance. |
| Active cruise legs | Pinned endpoints until leg completes when `transitionFromRouteLength` or `transitionFromVersion` is set. |
| Recipe revisions | Pinned `timing.recipe` must name an executable revision for the target stop; unknown revisions reject. |
| Subsequent travel | Follows expanded metric order after transitional leg ends. |
| Invalid checkpoints | `parseReachJourney` returns `null`; no silent reset. |
| Determinism / idempotency | Re-parsing an already-remapped checkpoint against the same route yields the same indices and transition flags. |
| Insertions ahead of cursor | Unvisited stops inserted **behind** the current position are not replayed retroactively; the voyage resumes at the saved destination and follows expanded order forward (owner-approved implicit policy for 02R2). |
| Insertions requiring new policy | Retroactive visitation of skipped insertions behind the cursor is **not** implemented; changing that would need owner approval. |

## Intentional fail-closed cases (not migration defects)

- `cycleItineraryVersion !== route.version`
- Unknown or non-executable `timing.recipe.revision`
- Checkpoints with invalid `transitionFromRouteLength` when the route is not an expansion

## Related evidence

- Synthetic regression: `DeveloperTools/test-reach-v18-migration-prep.mjs`, `development/v18-stabilization-02/migration-prep-results.json`
- Route migration fixtures: `development/v18-integration/fixtures/{halley-dwell-250,iapetus-departure-halley-250}.json`
- Transitional lifecycle: `DeveloperTools/test-reach-v18-transitional-lifecycle.mjs`
- Route order context: `development/v18-stabilization-02R/ROUTE-ORDER-REPORT.md`