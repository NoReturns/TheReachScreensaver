# Kepler-16 b — route neighbour correction (V18 integration)

Batch 01 closeout and `DeveloperTools/v18-batch01/validate.mjs` recorded neighbours from the **250-stop D–H planning order** at integration time:

| Direction | Planning-time neighbour (250-stop) | Role |
|-----------|-----------------------------------|------|
| Outbound | `star:c10818` (Polaris gateway) | Arrival approach tested in Batch 01 |
| Inbound | `l-m27` (Dumbbell) | Arrival approach tested in Batch 01 |

## Authoritative V18 integration neighbours (259-stop)

Measured on the distance-ordered integration catalogue (`list-destination-jumps.mjs --integration`, 2026-12-18):

| Direction | Stop id | Display |
|-----------|---------|---------|
| Outbound | `star:c10818` | Stellar gateway (unchanged) |
| Inbound | `l-v16-red-rectangle` | Red Rectangle Nebula |

Index **72** on the 259-stop route: `… → star:c10818 → l-v18-kepler16 → l-v16-red-rectangle → …`

Later approved insertions (`l-v16-mira` outbound of `star:c10818`, batch landmarks, coma, Saturn traversal, etc.) shifted indices and replaced the inbound leg from Dumbbell to Red Rectangle. **Batch 01 scene acceptance is unchanged**; only navigation copy and neighbour documentation are corrected.

## Validation reference

`DeveloperTools/v18-integration/test-reach-v18-stabilization-foundations.mjs` asserts outbound `star:c10818` and inbound `l-v16-red-rectangle` on the integration route.

For arrival kinematics on the **current** neighbours, repeat `DeveloperTools/v18-batch01/arrival.mjs kepler16` against the integration planner when owner authorizes visual regression.