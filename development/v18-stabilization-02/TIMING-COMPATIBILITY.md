# Timing configuration compatibility (259-stop scope)

**Task:** REACH-V18-STABILIZATION-02  
**Production default:** `localProductionTiming()` → profile `screensaver-power` from `ReachTimingDefaults.json` (unchanged).

## Findings

1. **Recipe channel is independent of timing profile.** Integration planner injects `recipeChannel: 'integration-candidate-planner'` for new visits only; saved checkpoints still resolve pinned `timing.recipe` revisions (04A-R).
2. **259-stop route.** `ReachExpeditionTiming` leg tables remain keyed by destination pairs; V18 insertions add stops but do not change timing profile schema. No code change required for foundations stage.
3. **Configurable timing file (`timing-v17.1.json`).** Planner reads optional owner override at startup; production screensaver uses installed defaults unless owner copies example JSON. **Production adoption of editable timing remains an owner decision (OBL-012)** — not authorized in this stage.
4. **Separate cruise vs observation overrides.** Destination Planner already supports cruise duration via launch parameters; observation duration via preview/recipe flows. Wiring the same into installed screensaver production defaults is **not** implemented and requires explicit authorization.
5. **Survey motion durations.** Boötes/Coma integration may use catalogue demonstration bridges vs full choreography holds (OBL-012 / Stage 03B notes); card copy and timing rules must stay aligned at promotion.

## Decisions required before production adoption

| Decision | Owner? | Notes |
|---|---|---|
| Ship `screensaver-power` only vs allow `timing-v17.1.json` in production | Yes | Infrastructure exists; adoption unauthorized |
| Expose cruise/observation overrides in Settings | Yes | Planner proves pattern; not in install path |
| FinCatalogue timing for finale medium | Yes | Finale work package; no route stops |

No timing behaviour was changed in STABILIZATION-02.