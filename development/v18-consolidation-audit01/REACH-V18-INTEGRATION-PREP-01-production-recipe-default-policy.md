# Production recipe-default policy (V18 integration)

**Task:** REACH-V18-INTEGRATION-PREP-01  
**Scope:** Policy only. No candidate is promoted to production in this stage.

## Principles

1. **Pinned checkpoints win.** Any saved `timing.recipe` of `{ recipeId, revision }` on a dwell, demonstration, binary, departure or cruise leg must restore through `recipeRevision()` only. Unknown or unavailable revisions **fail closed**; the newest revision is never substituted.
2. **Historical revisions stay executable.** Every `recipeId@revision` accepted in Remediation 04 Gate A and subsequent stage closeouts remains registered in `ReachRecipeRevisions.ts` for the life of that revision key.
3. **New visits use explicit defaults.** `selectRecipe(destinationId)` (production channel) continues to return revision **1** with `status: 'accepted'` for all 250 installed destinations until owner and Aster record endpoint approval for a newer default.
4. **V18 batch recipes stay on the candidate channel** until a separate integration stage promotes them (see below). `selectRecipe(id, 'candidate-v18-batchN')` or packaging-time configuration selects `recipeId@1` with `status: 'candidate'`.
5. **Endpoint approval is unchanged.** `REACH_TIMING_APPROVED_ENDPOINTS` in shipped code remains owner-populated; `canHoldTimingEndpoint` gates dwell on timed routes. Local V17.1 test approvals do not imply public redistribution or production promotion.
6. **Jump tokens are stable.** Numeric tokens 0–249 and `REACH_DESTINATION_JUMP_STOPS` are not renumbered until an authorized itinerary merge. New destinations receive new tokens only in that merge.

## Promoting an accepted candidate recipe to production default

| Step | Owner / agent action |
|------|----------------------|
| 1 | Record Aster technical acceptance and owner visual acceptance for the isolated candidate build (Batch closeout). |
| 2 | Add the destination to the authoritative D-H order (`ReachAudit02Order.json` successor) and timing catalogue in a dedicated integration commit (not in PREP-01). |
| 3 | Register endpoint approval for the chosen `recipeId@revision` in owner timing configuration (or documented production approval set), matching `canHoldTimingEndpoint`. |
| 4 | Set production `selectRecipe` default for that `recipeId` to the approved revision (typically `@1` for first ship, or a later revision if intentionally promoted). |
| 5 | Mark the revision `status: 'accepted'` in `ReachRecipeRevisions.ts` with provenance citing the integration closeout. |
| 6 | Run journey migration tests (OBL-005) on expanded roster fixtures before shipping. |

Saved journeys that pinned an earlier revision **continue to use that revision** after promotion; promotion only affects **new** visits without a pin.

## Registry dependencies remaining

- **OBL-004 (residual):** sync narrative docs with Gate A source truth (`REACH-V17-TIMING-IMPLEMENTATION-01.md`).
- **Endpoint registry:** 139 local V17.1 preferred revisions are test-only; production merge needs an explicit approved-endpoint list per promoted revision.
- **V18 candidates (7 recipes):** `l-v18-trappist1`, `l-v18-wd1856`, `l-v18-kepler16`, `hyperion`, `didymos`, `chariklo`, `atlas3i` — all `@1` candidate until promotion steps 1–6.
- **`test-reach-recipes.mjs` golden:** spatial pose golden predates recent executable-channel pins (e.g. `comet-67p@3` on restored checkpoints); refresh golden at integration commit, not during PREP-01.

## What PREP-01 did not do

- No change to production `selectRecipe` defaults.
- No writes to owner timing approval files.
- No merge of `atlas3i@1` or other batch recipes into live production behaviour.