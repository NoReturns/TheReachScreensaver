# V17.1 → V18 production successor migration semantics

**Stage:** REACH-V18-STABILIZATION-03  
**Authority:** `Universe/src/reach/JourneyState.ts` (`parseReachJourney`), exercised against **exact** `REACH_PRODUCTION_ROUTE` stop order (259 stops).

## Successor route shape (reordered catalogue)

The installed metric itinerary (`local:v17-1`, version `10`) after production promotion is **not** a strict subsequence of `ReachAudit02Order.json`. V18 retains every baseline destination id once (multiset successor) but **reorders** legs to the distance-ordered production catalogue while preserving V16-style insertion placement in `REACH_PRODUCTION_ROUTE`.

Parser gate (`metricRouteSuccessorMode`):

| Mode | Condition |
|------|-----------|
| `subsequence` | Legacy pilot D–H order with insertions only (integration planner / development D–H). |
| `reordered` | Production successor: all 250 baseline ids present, 9 additional stops, order may differ from audit file. |

`isMetricRouteExpanding` accepts either mode. Index remapping and transitional legs use the **250-stop baseline id list** for pinned successors, not the visible production order index alone.

## When migration applies

Same as STABILIZATION-02R2, except the active stop list must be a **baseline multiset successor** (typically 259 stops with navigation metric `reach-comoving-chord-v1`), not a strict subsequence expansion only.

## Transitional legs

Unchanged mechanism: `transitionFromRouteLength: 250` when saved `phase.nextId` (or cruise odometer endpoints) names the baseline successor but the expanded/production route inserts stops between source and target (Halley, Iapetus→Halley, stellar gateways, Saturn traversal, Coma, etc.).

## Static fixture scope

`ngc4676-departure-coma-258.json` targets the **258-stop** coma-enabled successor (pre-Saturn traversal). It is **not** required to restore on the full **259-stop** production bundle; live transitional departures on the production metric route are validated in `test-reach-v18-production-route-migration.mjs`.

## Evidence

- Production-route migration: `development/v18-stabilization-03/production-route-migration.json`
- General prep: `development/v18-stabilization-03/migration-prep-results.json`
- Integration D–H fixtures (planner order): `DeveloperTools/v18-integration/test-reach-v18-stabilization-foundations.mjs`