# 7. Saturn integration recommendation

Sources: [REACH-V18-SATURN-RINGS-AUDIT-01.md](../REACH-V18-SATURN-RINGS-AUDIT-01.md), [v18-saturn-rings/S2/CLOSEOUT-01.md](../v18-saturn-rings/S2/CLOSEOUT-01.md), [VERIFICATION-01.md](../v18-saturn-rings/S2/VERIFICATION-01.md).

## Assessment: Treatment C vs guided screensaver experience

**Supported with adaptation.** The owner-selected **Treatment C** immersive cinematic glide is aligned with Reach’s **authored encounter** model: a bounded presentation clock, subject-relative shaders, and explicit card labeling (SCIENCE.md). It is **not** a free-navigation ring simulation.

The existing **bounded traversal corridor** (L0 slab/field + L1 cells + L2 particles + L3 fragments at 128,500 km) can satisfy **release requirements for a single spectacular Saturn visit** without building a **generalized full-annulus particulate system** traversable at arbitrary plane crossings — provided integration limits choreography to the **planned path** (`near/choreography.ts`, `planPath`) and retains **S1 distant appearance** outside the corridor.

Treatments **A and B** remain historical comparisons only; do not merge into production as alternates unless owner reopens artistic review.

## Minimum necessary corrections and dependencies

| Priority | Item | Type |
|---|---|---|
| 1 | **BodyRenderer / production routing** — wire S1 always; enable S2 only during authored traversal segment | Integration |
| 2 | **Itinerary choreography** — map guided screensaver phases to Treatment C clock (240 s+ observation per VALIDATION) | Integration |
| 3 | **SAT-07** — native WebView2 on 3840×2160 + 2560×1440 + 1920×1080, ordinary workload, 14,054,400 px | Validation |
| 4 | **Production build policy** — ensure ordinary entry imports only production path; dev fixtures remain excluded (already verified for traverse symbols) | Integration |
| 5 | **Journey Home parity** | **Defer** (future game — OBL-024) |
| 6 | **SAT-01–05** visual refinements | **Post-release or documented limitation** per owner acceptance at closeout |
| 7 | **SAT-06** continuous clearance | Targeted validation during native session or headless supplement — not proven at closeout |

## Renderer scope discipline

- **Retain** accepted S1 distant ring look (`SaturnRings.ts` + L1 swarms).  
- **Retain** S2 Treatment C instance budgets as design reference (248,880 L1 corridor swarms — allocation not simultaneous visibility).  
- **Do not** reconstruct full Cassini ring particle simulation or arbitrary corridor editor without new authorization.  
- **Do not** share implementation with Chariklo `rings.ts` (explicitly separate in all stage records).

## Deferred findings (must remain on register)

All **SAT-01 through SAT-07** stay open in documentation; integration must not silently close them. SAT-07 is the only deferred item that is **mandatory pre-release** if the Saturn upgrade ships.

## Integration readiness verdict

| Dimension | Ready? |
|---|---|
| Isolated technical acceptance | **Yes** |
| Artistic direction (Treatment C) | **Yes**, with deferred visuals |
| Production wiring | **No** |
| Native-host certification | **No** (SAT-07) |
| Full-annulus generalization | **Not required** for recommended integration scope |

**Recommendation:** Integrate **S1 + bounded Treatment C** as a **single-encounter upgrade** to the existing Saturn stop in a **dedicated integration stage** after batch route work and before or in parallel with cosmic population packs, gated on SAT-07 owner-authorized native sessions.