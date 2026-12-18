# Kepler-16 b — explicit route neighbours (V18)

Documentation uses **destination ids** only (no outbound/inbound ambiguity).

## Integration planner catalogue (distance-ordered D–H, 259 stops)

Measured with `list-destination-jumps.mjs --integration` (2026-12-18).

| Field | Destination id |
|-------|------------------|
| `previousDestinationId` | `star:c10818` |
| `nextDestinationId` | `l-v16-red-rectangle` |

Index 72: `… → star:c10818 → l-v18-kepler16 → l-v16-red-rectangle → …`

Batch 01 scene acceptance used earlier 250-stop planning neighbours (`star:c10818` / `l-m27`); later insertions moved the inbound leg to Red Rectangle. Kinematics acceptance is unchanged.

## Production successor catalogue (`REACH_PRODUCTION_ROUTE`, 259 stops)

Use `list-destination-jumps.mjs --production-successor` for authoritative production-order neighbours (differs from D–H planner order). Regression assertion for the integration planner remains in `test-reach-v18-stabilization-foundations.mjs`.