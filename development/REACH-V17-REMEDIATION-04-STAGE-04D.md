# Stage 04D | Consolidation for owner and Aster review

Stage 04C is complete at 110 implemented / 110 technically accepted / 0 awaiting review / 0 remaining. Stage 05 has not begun. No new implementation, regression run, replay, retrospective captures, native launch, performance matrix, installation, promotion or remote operation.

## Decision and checkpoint

Aster accepted Arrokoth, AR Scorpii and NGC 300 ULX-1 intact. See [04C-25 disposition](REACH-V17-REMEDIATION-04-STAGE-04C-25.md#aster-disposition), [final roster](remediation04-stage04c-25/numeric/roster.json) and [exact checkpoint paths](remediation04-stage04c-25/numeric/inventory.json). The path sets matched the staged indexes and both trees were clean together immediately after the local commits.

- Universe 28fa0b4754bf5bea58a46157796fa4aadc38fc89, four paths. Cached whitespace check clean.
- Screensaver 82a09acc1d651e43b3e195f1191949f7826adb37, 24 paths. Cached whitespace check flagged a blank line at EOF in DeveloperTools/remediation04-stage04c-25/geometry.mjs:44. Preserved the accepted file because SHA-256 da0ffd554ec45d03672359de7db5fcab76ea5c79e1a75908df5d3a1140e5e081 matches numeric/provenance.json.

## Reconciliation

[Authored recipes](remediation04-stage04d/recipes.csv) records stable token, destination and recipe separately. A read-only in-memory Rolldown import of Universe src/reach/ReachRecipeRevisions.ts enumerated REACH_RECIPE_REVISIONS and selectRecipe for default and candidate-04c-25. Matched [04A inventory](remediation04-stage04a/inventory/authored-inventory.json), C25 roster and [timing endpoint inventory](timing01/endpoint-approval-register.csv). The firstChannel field locates the earliest channel carrying that preferred revision. The report field identifies its technical review. Sagittarius predates 04A in Stage 03.

- 04A pilots, three identities and eight revisions. Alpha and 67P keep @1 and superseded @2, prefer @3. Sagittarius A* prefers @2. Preserve provisional and architectural limits on acceptance.
- 04B specialized, 26 identities in groups of 6, 5, 6, 5 and 4. 52 revisions. Technical acceptance includes provisional board dispositions for V838 and NGC 6946.
- 04C spatial, 110 identities and 220 revisions across 25 batches. B and C each preserve @1 and prefer @2. The 137 spatial definitions counted by runtime kind also include 67P and the specialized spatial encounters.
- Total 139 identities, 280 executable revisions, 277 directed visits. Hercules A turns around. All defaults @1. ReachExpeditionTiming.ts REACH_TIMING_APPROVED_ENDPOINTS is empty. Review-only dwell does not confer approval. All owner-native decisions pending, zero production approvals. Keep the timing model with assumed dwell distinct from executable sequence-only timing.

## One Stage 06 register

[Acceptance register](remediation04-stage04d/acceptance.csv) is the controlling work list. 33 shared entries plus 139 feature entries keyed V plus token. Join recipes.review to ID. Use each observation for all applicable rows. Record build, channel, token, direction, budget, source, setup, expected and observed result, evidence path, reviewer and disposition. For a failure retain the exact phase and earliest symptom. Close each finding independently. Missing evidence stays open.

P1 includes explicitly prioritized subjects and proposed first-pass integrity and certification gates. P2 remains mandatory. P3 is optional. Sequencing and blocker designations are recommendations for this review. A yes blocks the affected promotion until passed or explicitly disposed of by the owner and Aster. Shared gates apply to the release, subject gates to that endpoint. Distribution rights remain a separate hard publication condition. An artistic concern identifies a review question. The confirmed topology finding requires disposition even if visual inspection passes.

Sources use development/REACH-V17- prefixes. A01-A04 in the source column denote AUDIT-01 through AUDIT-04. R01 denotes REMEDIATION-01. Bare stage codes denote REMEDIATION-04-STAGE reports including Aster dispositions and roadmap closeouts. Timing 01 denotes TIMING-IMPLEMENTATION-01. Category IDs in the first column are independent of those references.

- I01-I03, I10-I12 retain the [28 science findings](REACH-V17-AUDIT-01-FINDINGS.md), [numerical limits](REACH-V17-AUDIT-01-ACCURACY.md), [production gates](REACH-V17-AUDIT-01-FINAL-CONSOLIDATION.md), [D-H closeout](REACH-V17-AUDIT-02-DH-CLOSEOUT.md) and [timing contract](REACH-V17-TIMING-IMPLEMENTATION-01.md). Existing per-destination reference rows and provider exceptions remain applicable. No independent astronomical remeasurement here. Audit 05 expansion and finale research is outside this roster.
- [Timing findings](REACH-V17-AUDIT-03-PACING-REVIEW-REGISTER.md), [animation findings](REACH-V17-AUDIT-04-ANIMATION-INTEGRITY.md), [improvements](REACH-V17-AUDIT-04-IMPROVEMENT-REGISTER.md) and [handoff](REACH-V17-AUDIT-04-HANDOFF.md) are reconciled by current disposition. Earlier clock, fade, alias and duplicate findings have development remedies. Keep A02, I06 and native coverage open. Historical Cygnus stalls and Radcliffe cache evidence inform P03/P05 without declaring a current regression.
- [Camera audit](remediation04-stage04d/CAMERA.md) finds uneven comparator coverage and scale sensitivity. No blanket tolerance change. [Card assessment](remediation04-stage04d/CARDS.md) separates scientific quantities and actual visual clearance. [Stage 05 proposal](remediation04-stage04d/STAGE05.md) limits mandatory work to defined assessments and dispositions.

### ART protocol

Use isolated Destination Planner selections with verified bundle identity and explicit revision and observation override. Compare historical controls where needed. Record owner judgment on framing, recognizable constituents, size versus close demonstration, contrast, depth, correct card meaning and legibility. Include both legal directions, short and zero dwell joins, contiguous arrival, settle, 5-10 minute sustained or quiet observation, entry by a late viewer and departure. Test maximum-budget continuity separately. Include camera smoothness, clipping, transition and first restored frame, card side or width changes, motion versus intentional stillness, foreground competition and physical seams. Use normal room lighting especially on priority contrast cases. Capture only decision-relevant examples. Never substitute deterministic seeks for real-time viewing.

### Performance and native protocol

Plan one consolidated session only with explicit owner authorization, including single and three physical outputs. Stop on owner activity or interruption. No automatic retry. Follow [physical sequence](REACH-V17-AUDIT-01-PERFORMANCE.md) with disposable profiles, native resolutions, arrangement, refresh, DPI, frame cap, WebView2, driver and payload hashes. Record protection before and after. Keep applications, caches and Windows settings intact.

Before launch inventory processes and resource use, installed and available RAM, commit and limit, compression, paging reads/writes and hard faults, CPU, dedicated/shared GPU memory and utilization. Trace host, browser, utilities, GPU and per-view renderers by parent, creation time, role and profile. Record counter provenance, cadence, units and attribution gaps. Separate private commit, private and shared working sets, absolute system use and incremental deltas. Count physically shared pages once. Measure buffer validation, transient copies, steady residency and pressure. No inference of physical copies from allocation code.

Match V17 control and candidate against the Stage 4F reference. Sample prelaunch, cold and warm startup, steady playback, preparation, arrival, long holds, shutdown and recovery. Measure background drift, repeat where justified. Include Moon, Io, Cygnus first use and full prepared Hercules A. Record p99 and maximum frame gaps versus 30 FPS, per-view stalls, repeated deep/local visits, native resumes, expired dates and refresh. Confirm primary-only writing and no follower mileage. Owner to judge headroom and tails against matched evidence. Keep cold jumps, accelerated correctness and ordinary cruise separate.

### Protected state and review inventory

[Read-only comparisons](remediation04-stage04d/protected-state.json) use DeveloperTools/remediation04-stage04b-2/protected-state.py with additional batch markers. Full local fingerprints stay under artifacts/v17-remediation04-stage04d. Opening versus C25 final showed 39 production profile/log differences. Installed log records mouse exit and pagehide checkpoint delivery at 16:20 Toronto. No Reach host observed at process checks. No candidate process or profile created. Event delivery does not establish saved content. Preserve R01, including the C15 partial decode and C16 locked-file exception. JourneyState.ts parseReachJourney validates executable pins, bodyTurn and encounterMotion. Persistence/JourneyReset.cs Schedule, Complete and IsFreshCheckpoint are separate host controls. No reset or owner fixture used.

Both checks matched 105/105 installed entries, rollback and Windows selection with no detected development markers or separate configuration changes. Closing recorded 62 differences limited to the production WebView2 profile and log, including 31 unreadable paths. The production log records /s at 16:27:32 Toronto with three panorama navigations from installed dist. This supports ordinary playback. No matching live PID was established. Permission failures limit hash and marker coverage. No deletion inferred, no retry, no full identity claim. Semantic continuity remains open before promotion.

Exact 04D tracked and review paths in Screensaver, accepted for local checkpoint. Universe has no 04D edits.

- development/REACH-DEVELOPMENT-ROADMAP.md
- development/REACH-V17-REMEDIATION-04-STAGE-04D.md
- development/remediation04-stage04d/recipes.csv
- development/remediation04-stage04d/acceptance.csv
- development/remediation04-stage04d/CAMERA.md
- development/remediation04-stage04d/CARDS.md
- development/remediation04-stage04d/STAGE05.md
- development/remediation04-stage04d/protected-state.json

Local ignored evidence in artifacts/v17-remediation04-stage04d consists of registry.json, start.json, start-full.json, final.json and final-full.json. Consolidation review complete.

## Aster disposition

Accepted intact at document and register level. Aster inspected the four Markdown documents and both CSVs and reported independent checks of 139 unique recipes, tokens and references (3/26/110), 33 shared and 139 encounter entries (37 P1, 131 P2, four P3), complete fields and matching names and references. This records Aster's findings without claiming independent certification here. The provisional qualifications, revision 1 defaults, pending owner decisions and zero approvals stand.

Shared blockers apply to the release and individual blockers to affected endpoints. P2 remains mandatory and P3 optional. Acceptance closes no runtime findings. Preserve all 31 unreadable paths and the semantic journey obligation. Only 05A assessment is authorized. The subsequent assessment order is 05B ordinary Solar views, 05C framing and 05D pacing and cards. No implementation follows automatically.
