# REACH V15 Destination Discovery Audit

**ASTER-REACH-V15-DESTINATION-AUDIT-01A** · December 1, 2026 · For owner and Aster review. Read-only.

## Recommendation

Recommend **22 additions from 48 reviewed**, **all extragalactic**, consistent with the prioritize-outside-Milky-Way objective. Hercules A remains the **permanent turnaround** (jump token 176). Do **not** add superclusters, cosmic walls, large-scale voids, or cosmic-web survey volumes in V15; reserve that family for the post-curated architecture described in the development roadmap.

Lead candidates: **ORC-1**, **Infinity Galaxy (Cosmic Owl)**, **JO206**, **AT2022cmc**, **Arp 194**, **Cloud-9**, and **IC 3418**. They add radio-only edge-brightened rings, twin collisional rings with a merging front, cluster jellyfish tails, a Doppler-boosted relativistic TDE jet, a tidal splash-bridge with star-forming knots (see science corrections below), a starless dark-matter gas halo, and a ram-pressure “fireball” tail in Virgo—experiences not duplicated by the accepted V14 roster.

**V14 production baseline (verified 01A):** **185** unique destinations, **368** directed round-trip legs, jump tokens **0–184** allocated, **`l-v14-herculesa` at token 176** as the outbound terminus before inbound reversal. Confirmed against live `C:\Storage\Universe\src\reach\ReachVoyageDirector.ts` (`REACH_PRODUCTION_ROUTE`, `REACH_V14_EXTRAGALACTIC_ORDER`, `REACH_V14_TURNAROUND_REVIEWS`), `C:\Storage\Universe\src\reach\ReachV14Route.ts`, and packaged export `C:\Storage\Screensaver\artifacts\v14-integration\evidence\registry.json` (185 stops; token 176 = `l-v14-herculesa`). [REACH-V14-INTEGRATION-RESULTS.md](REACH-V14-INTEGRATION-RESULTS.md) matches. None of the 22 proposed names or provisional `l-v15-*` IDs appear in production; **tokens 185–206** remain unallocated. Turnaround logic and token **176** need not change for V15 interior insertions. Installed V14 and live journey remain untouched.

Production source integration now contains 207 stops and 412 directed legs. The integrated midpoint model is 65.61 h per round trip, including 210,915 s of cruise, 21,295 s of observation, and 3,994 s of departure. The 22 accepted holds total 906 s in each direction and add 1,812 s per round trip. The integration report records the model endpoints and each insertion. [V15 integration results](REACH-V15-INTEGRATION-RESULTS.md#route-distance-and-duration)

### 01A production cross-check (22 candidates)

| Proposed encounter | Registry / route | Aliases & hosts | Rendering on V14 stack |
| --- | --- | --- | --- |
| ORC-1 | Absent | — | Abell 3376 relic sheets; new closed radio rim |
| Infinity Galaxy | Absent | Same object as Cosmic Owl (COSMOS) | Cartwheel + NGC 6240 dual nuclei patterns |
| AT2022cmc | Absent | — | AT2022tsd; 3C 273 glare |
| JO206 | Absent | IIZw108 / PGC 1228197 | `ngc4522-stripping` family |
| IC 3418 | Absent | VCC 1217 (host is IC 3418) | Sagittarius stream; jellyfish differs from gas strip |
| Arp 194 | Absent | UGC 06945 / VV 126 | `virgo-hydrogen` / NGC 4532 bridge framing |
| Cloud-9 | Absent | RELHIC near M94 | Boötes sparse field; orphan cloud |
| NGC 3314 | Absent | Chance overlap pair | NGC 4550 depth; transparent disc pair (new) |
| NGC 3079 | Absent | V13 reserve | M82 cone; N44 cavity |
| NGC 4651 Umbrella | Absent | — | Tadpole tail; M49 shells |
| Mice NGC 4676 | Absent | — | `antennae-tails` (must diverge in choreography) |
| NGC 4485/4490 | Absent | Cocoon | NGC 4532; Mrk 71 knots |
| Pictor A | Absent | — | Virgo A jet; Hercules lobe scale |
| AT2018cow | Absent | Host CGCG 137-068 not a stop | GW170817 decay; distinct from AT2022tsd |
| Holmberg II X-1 | Absent | In Ho II | S26; NGC 300 ULX |
| NGC 1569 | Absent | — | NGC 4449; NGC 1850 clusters |
| NGC 4214 | Absent | — | N44 shells |
| LEDA 074886 | Absent | Not the “hidden IC 342” object | IC 342 foreground mask pattern |
| **AM 0644-741** | Absent | Ring galaxy (replaces M90 in 01A roster) | Cartwheel staging; satellite ring silhouette |
| NGC 55 | Absent | In `galaxies.ts` survey only | N44 superbubble height |
| RBH-1 | Absent | Contested wake | Sunburst filaments; dual card required |
| N6946-BH1 | Absent | Near token 139 Fireworks host | Fireworks cadence; band-toggle |

---

## Method and V14 cross-reference

- Compared each candidate against **all 185 production IDs**, display names, stable jump tokens, host-galaxy encounters, and developer aliases in the V14 registry export. A host galaxy on the route does not block a **distinct localized subject** at a different scale (precedent: HH 1177 in the LMC, orphan cloud beside Abell 1367).
- V14 already saturates several families: strong lensing (Horseshoe, Refsdal, Einstein Cross, Sunburst Arc), cluster tracers (Bullet, orphan cloud, relics, Quipu **network**), radio lobes and jets (Fornax A, Centaurus A, Hercules A, 3C 273, Abell 3376), merger nuclei (NGC 6240), transients (AT2022tsd, GW170817, Fireworks host), polar or warped discs (NGC 4650A, Integral Sign), ionized gas echoes (Hanny's Voorwerp, V838), and **one** large underdensity plus **one** redshift wall (Boötes Void, Sloan Great Wall). V15 must not add siblings to those large-scale structures.
- Distances are approximate light-travel or catalogue values, rounded. **False-colour**, **reconstructed**, and **model-dependent** appearances are flagged per row. Primary science and institutional image pages are cited for design research; **no third-party pixels, figure traces, or upstream assets** are proposed for bundling.
- Upstream MIT-cutoff policy and independent-development rule from [REACH-DEVELOPMENT-ROADMAP.md](REACH-DEVELOPMENT-ROADMAP.md) and [REACH-UPSTREAM-MIT-CUTOFF-01.md](REACH-UPSTREAM-MIT-CUTOFF-01.md) apply: astronomy from literature and archives; implementation remains original.

### Owner seed list — identity check (20 names)

| Seed | V14 / alias status | Audit disposition |
| --- | --- | --- |
| ORC-1 (ORC J2103-6200) | Not on route | **Promote** — rank 1 |
| RBH-1 (runaway SMBH wake) | Not on route | **Conditional promote** — rank 21; card must state interpretation dispute |
| NGC 474 | Not on route | **Reserve** — rank 40; overlaps M49 shells |
| NGC 4650A | Token 125 | **Duplicate — exclude** |
| JO206 (PGC 1228197) | Not on route | **Promote** — rank 4 |
| WOH G64 | Token 85 / `star:l17` | **Duplicate — exclude** |
| NGC 3079 | Not on route (V13 reserve) | **Promote** — rank 12 |
| Arp 194 | Not on route | **Promote** — rank 6 |
| SN 2014J | M82 host token 103 | **Reject** — V838 echo duplicate (V14 audit) |
| Infinity Galaxy (∞ / Cosmic Owl, z≈1.14) | Not on route; not NGC 2207 | **Promote** — rank 2 |
| Cloud-9 (RELHIC near M94) | Not on route | **Promote** — rank 7 |
| IC 3418 | Not on route | **Promote** — rank 5 |
| LEDA 074886 | Not on route | **Promote** — rank 18 |
| NGC 1850 | Token 89 | **Duplicate — exclude** |
| Holmberg II X-1 | Not on route | **Promote** — rank 15 |
| AT2022cmc | Not on route | **Promote** — rank 3 |
| NGC 3314 | Not on route | **Promote** — rank 8 |
| NGC 660 | Not on route | **Reserve** — rank 38; overlaps NGC 4650A |
| GLIMPSE-17775 | JWST LRD behind Abell S1063 (not Galactic) | **Reject for V15** — extragalactic AGN/cocoon; overlaps lensed deep-field family; rank 45 |
| Abell 2744-QSO1 | Abell 2744 screened in V14 | **Reserve** — rank 34; cluster deep-field overlap |

---

## Recommended V15 encounters (22 — 01A roster)

**01A change:** **M90** demoted to reserve; **AM 0644-741** promoted at rank 19 to avoid a third Virgo stripping encounter after live **NGC 4522** and proposed **JO206**.

Effort in the renderer column is an audit estimate. **Approach · hold · departure** summarize intended choreography on the primary display unless noted.

| Rk | Destination | Distance / class | Visual signature | Approach · observation · departure | Reuse / new work | Closest V14 comparison | Science & rights notes |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | **ORC-1** (ORC J2103-6200) | z≈0.55; odd radio circle | Edge-brightened **radio ring** ~520 kpc across, faint optical host at centre; **no optical ring** | Glide along ring limb; register **radio-only** rim then widen to host elliptical | **Moderate.** Reuse Abell 3376 relic sheets and S26 bounded shells; use a projected, edge-brightened radio shell with azimuthal structure | Abell 3376 relics; Hercules A lobes lack closed ring | False-colour 1.3 GHz radio. Original geometry from [MeerKAT ORC1](https://doi.org/10.1093/mnras/stac701) / [discovery](https://doi.org/10.1017/pasa.2020.52) |
| 2 | **Infinity Galaxy** (**= Cosmic Owl**, COSMOS) | z=1.14; ~8–8.3 Gly light travel | Twin **collisional ring** galaxies, ∞ / owl silhouette, **starburst merging front**; **dual AGN** confirmed; disputed **third SMBH** in shocked gas (van Dokkum et al. vs Li et al. emphasis) | Establish rings on approach; traverse merging front early; labelled **NIR** palette on hold | **High.** Reuse Cartwheel ring staging and NGC 6240 dual compact points; add paired ring kinematics and front shock | Cartwheel + Hoag; Sunburst repetition risk if arcs dominate | **One physical system**, two media names. Card must cite both programmes. [ApJL ∞](https://arxiv.org/abs/2506.10058) / [ApJ Owl](https://doi.org/10.3847/1538-4357/ae3c10) / [NASA ∞](https://science.nasa.gov/blogs/webb/2025/07/15/nasas-webb-finds-possible-direct-collapse-black-hole/) |
| 3 | **AT2022cmc** | z≈1.19; ~9 Gly | **Doppler-boosted** jetted TDE; single blazing knot after host fade | Wide field → pinned nucleus → **beamed jet** axis with attenuated afterglow cues | **Moderate.** Reuse AT2022tsd pulse envelope and 3C 273 glare handling; one-axis jet streak | AT2022tsd flares; 3C 273 jet | Light curve compressed. Original point + jet. [Nature](https://www.nature.com/articles/s41586-023-05716-8) |
| 4 | **JO206** (jellyfish, IIZw108) | z≈0.051; ~700 Mly | Ram-pressure **tail** ≥90 kpc with star-forming tendrils off disc plane | Side-on disc → dive along **one tentacle** → pull back exposing H I extent (labelled) | **Moderate.** Reuse NGC 4522 stripping and Tadpole tail points | NGC 4522 one-sided strip; Tadpole tidal tail | Hα + continuum refs; HI from literature not bundled. [Hubble POTW](https://esahubble.org/images/potw2323a/) / [MNRAS GASP](https://doi.org/10.1093/mnras/stz1609) |
| 5 | **IC 3418** (VCC 1217) | ~54 Mly (16.7 Mpc Virgo); dIrr host | **UV-bright ram-pressure tail** with **“fireball”** knots (stellar stream decoupled from gas); host is **IC 3418 itself**, not ESO 375-7 | Side-on host → dive **fireball** head-tail chains; hold on knotty trail; depart along infall | **Moderate.** Reuse Sagittarius stream points; choreography must differ from NGC 4522 **gas** strip | NGC 4522; JO206 jellyfish | Misidentified host in 01 draft. [ApJ RPS](https://doi.org/10.1088/0004-637X/780/2/119) / [HST tail](https://www.jpl.nasa.gov/news/astronomers-discover-star-studded-galaxy-tail/) |
| 6 | **Arp 194** (splash bridge) | ~600 Mly | **Tidal / splash bridge** of **Hα star-forming knots** and ionized gas (cross-fueling); NASA “water fountain” is **informal outreach**, not detected H₂O maser bridge | Separate nuclei → **knot chain** with velocity gradient toward intruder → widen to pair | **Moderate.** Reuse NGC 4532 bridge and Quintet group framing | NGC 4532 HI bridge; label bridge as **optical/Hα** unless mm added later | Do **not** label hold as molecular H₂O without new science. [Hubble asset](https://science.nasa.gov/asset/hubble/the-galactic-water-fountain-arp-194/) / [cross-fueling](https://doi.org/10.1086/368142) |
| 7 | **Cloud-9** (RELHIC) | ~4.4 Mpc; ~14 Mly near M94 | **Starless** compact H I cloud; radio glow without stellar counterpart | Empty deep field → **VLA radio** envelope (false-colour) → negative search for stars on hold | **Moderate.** Reuse Boötes sparse field and orphan-cloud opacity; **absence** is the beat | NGC 1052-DF2 transparency; Bootes underdensity is wrong tracer | Interpretation RELHIC; card notes dark-matter inference not shown as mass map. [ApJL](https://doi.org/10.3847/2041-8213/ae1584) / [NASA](https://science.nasa.gov/missions/hubble/nasas-hubble-examines-cloud-9-first-of-new-type-of-object/) |
| 8 | **NGC 3314** (overlap pair) | ~117 Mly (front) / ~140 Mly (back) | **Chance superposition** of two spiral discs, dust silhouettes interleaved | Oblique stack → **parallax slide** separates dust lanes → restore superposition on departure | **Moderate.** Reuse NGC 4550 dual-population depth; new transparent disc pairing | Needle edge-on only one disc | Line-of-sight pair, not interacting. [HST](https://esahubble.org/images/potw2218a/) |
| 9 | **NGC 3079** | ~67 Mly | Edge-on AGN with **bilateral nuclear superbubbles** | Enter lobe → cross waist → opposing lobe with **X-ray band** label | **Moderate.** Reuse M82 cone and N44 cavity; cap overdraw | M77 cone; Fermi Bubbles scale differ | Chandra composite reference only. [Chandra](https://www.chandra.cfa.harvard.edu/photo/2019/ngc3079/) |
| 10 | **Umbrella Galaxy** (NGC 4651) | ~62 Mly | Spiral with **umbrella** stellar stream on stem | Glide stem → fan at top → pullback | **Moderate.** Reuse Tadpole tail and M49 shell arcs | Tadpole one-sided tail | [Subaru](https://subarutelescope.org/en/results/2014/07/01/2384.html) |
| 11 | **Mice Galaxies** (NGC 4676) | ~290 Mly | Twin **comet-like** tails, nearly symmetric | Between cores along bridge → tails sweep past cameras | **Moderate.** Reuse Antennae pair choreography | Antennae; Tadpole | Drop if tails merge visually with Antennae replay. [Hubble](https://science.nasa.gov/asset/hubble/the-mice-ngc-4676-colliding-galaxies-with-tails-of-stars-and-gas/) |
| 12 | **NGC 4485 / 4490** (Cocoon) | ~25 Mly | Star-forming **bridge** between unequal dwarfs | Lateral pass along bridge knots → host context | **Moderate.** Reuse NGC 4532 and Mrk 71 knots | NGC 4532 pair | Archive Hubble composite—verify record before any crop. [ESA](https://esahubble.org/images/heic1910b/) |
| 13 | **Pictor A** | ~610 Mly | **Megaparsec jet** to bright **hotspot** | Anchor core → accelerate along jet → hotspot bloom (radio false-colour) | **Moderate.** Reuse Virgo A jet and Hercules lobe scale handoff | 3C 273 optical jet; Virgo A | Radio+X-ray refs. [Chandra](https://chandra.si.edu/photo/2000/pictor/index.html) |
| 14 | **AT2018cow** | **z≈0.01404**; **~63 Mpc (~205 Mly)**; host CGCG 137-068 | **Fast blue optical transient (FBOT)** with radio rise | Sudden blue point → fast fade → optional radio late phase | **Low–mod.** Reuse GW170817 colour decay; distinct from AT2022tsd repeats | Fireworks; AT2022tsd | **01A: distance corrected** (was ~750 Mly). [Nature](https://www.nature.com/articles/s41586-018-0588-8) / [NED host](https://ned.ipac.caltech.edu/cgi-bin/objsearch?objname=CGCG+137-068) |
| 15 | **Holmberg II X-1** | ~11 Mly in Ho II | ULX with **resolved radio knots** | Nebula → offset **radio knots** along axis | **Moderate.** Reuse S26 engine-to-shock and NGC 300 ULX funnel | S26; Circinus masers differ | [MNRAS Letters](https://academic.oup.com/mnrasl/article/439/1/L1/1028330) |
| 16 | **NGC 1569** | ~11 Mly | Starburst dwarf with **super star clusters** | Cluster hop across disturbed body | **Low–mod.** Reuse NGC 4449 and NGC 1850 points | NGC 4449 web; 1850 double cluster | [Hubble](https://science.nasa.gov/missions/hubble/hubble-resolves-puzzle-about-loner-starburst-galaxy/) |
| 17 | **NGC 4214** | ~10 Mly | Metal-poor dwarf with **feedback cavities** | Skim cavities beside bright complexes | **Low.** Reuse N44 shells | Mrk 71 escape channel | [Hubble](https://esahubble.org/images/heic1109a/) |
| 18 | **LEDA 074886** | **~70 Mly (~25 Mpc)**; **NGC 1407 group**, Eridanus | **Emerald-cut rectangular dwarf**; **edge-on inner disc** + boxy envelope (not a hidden-plane compact elliptical) | Oblique reveal of **diamond silhouette** → resolve **inner disc** → NGC 1407 context | **Moderate.** New rectangular envelope mesh; optional faint disc precession | M32 compact; IC 342 dust beat is wrong analogy | **01A: classification/location corrected.** [Subaru](https://subarutelescope.org/en/results/2012/03/19/2314.html) / [kinematics](https://doi.org/10.1093/mnras/sts162) |
| 19 | **AM 0644-741** (ring) | ~300 Mly | **Collisional ring + off-centre nucleus** with faint outer plumes (distinct **satellite-ring** silhouette) | Approach outer plumes → ring limb → core offset | **Moderate.** Cartwheel ring reuse with **smaller ring + companion** staging | Cartwheel + Hoag; gate early silhouette vs token 115 | **Replaces M90** in 01A roster (visual dedup). M90 → reserve. Ring collision literature standard; verify asset links before art pass. |
| 20 | **NGC 55** | ~6.5 Mly | Magellanic-type; **extraplanar H II** blobs | Disc climb to detached clouds | **Low–mod.** Reuse N44 superbubble height | NGC 4522 vertical gas | [Messenger](https://www.eso.org/sci/publications/messenger/archive/no.114-dec03/messenger-no114-39-42.pdf) |
| 21 | **RBH-1** (candidate runaway SMBH wake) | z≈0.96; wake ~62 kpc | Linear **emission streak** with tip knot; **contested** bow shock | Glide along streak → tip **velocity discontinuity** (labelled IFU) → card lists alternate galaxy hypothesis | **High.** Reuse Sunburst filament points; velocity schematic like Circinus masers | Sagittarius stream linear; Quipu network ≠ single streak | **Speculative appearance** at tip. Must present both interpretations. [ApJL JWST](https://doi.org/10.3847/2041-8213/ae3d0e) / [edge-on rebuttal](https://arxiv.org/abs/2602.10682) |
| 22 | **N6946-BH1** (disappearing candidate) | in Fireworks host | Optical fade with **infrared residual** | Hold Fireworks field → dim point → **IR-only** persistence | **Low.** Reuse Fireworks sequence slots; band-toggle | Fireworks SN cadence | Fate disputed; no definitive BH imaging. [ApJ](https://doi.org/10.3847/1538-4357/ad5a98) |

---

## Additional candidates screened (48 total reviewed)

| Candidate | Decision | Rationale / nearest V14 experience |
| --- | --- | --- |
| SDSS J1004+4112 (five-image lens) | Reserve | Fifth image; competes with Einstein Cross + Refsdal |
| J1721+8842 (six images) | Reject | Second multi-plane quasar array without new choreography |
| Dragon Arc / Abell 370 magnified stars | Reserve | Time-varying star field; Sunburst/Refsdal first |
| Earendel / Sunrise Arc | Reserve | Near-caustic unresolved point; Horseshoe family |
| El Gordo fishhook arc | Reserve | Arc merger redundant with Sunburst internal knots |
| Abell 1689 / 2218 arc fields | Reject | Generic deep lens fields |
| Abell 2744 QSO / deep field | Reserve | Pandora diffuse; QSO1 point not distinct enough alone |
| Shapley / Perseus-Pisces / South Pole Wall / Laniakea | **Reject V15** | Large-scale structure ban |
| New void / wall / supercluster survey | **Reject V15** | Quipu, Bootes, Sloan already live |
| Green Bean J2240-0927 | Reject | Hanny's Voorwerp substitute |
| OJ 287 binary flare series | Reserve | Time-domain only; AT2022tsd covers repeats |
| J0529-4351 luminous quasar | Reserve | Unresolved disc fly-through speculative |
| Cygnus A cavities | Reject | Fornax A / Hercules A overlap |
| NGC 1052 twin jets | Reserve | Circinus / Virgo A nuclear competition |
| NGC 5195 X-ray arcs | Reject | M51 system already at token 110 |
| NGC 474 shells | Reserve | M49 faint shells; V14 rejected readability |
| NGC 660 polar ring | Reserve | NGC 4650A polar ring live |
| NGC 7252 loops | Reject | Antennae / M49 |
| Arp 147 ring | Reserve | Collision ring queue crowded |
| Penguin and Egg (NGC 2936/67) | Reserve | Arp 194 if bridge fails |
| NGC 2207 / IC 2163 (near Cosmic Owl name) | Reject | Confusable with Infinity Galaxy; Antennae-like |
| Integral Sign (UGC 3697) | **Duplicate** | V14 token 181 |
| M31 Giant Stellar Stream | Reserve | Sagittarius stream |
| NGC 121 (SMC globular) | Reserve | Fornax 5 |
| IC 10 X-1 WR binary | Reserve | SMC X-1 eclipse family |
| M83 ULX transient | Reject | Fireworks / ULX crowded |
| M51-ULS-1 dip | Reject | Conditional science |
| SN 2014J echo | **Reject** | V838 on M82 visited |
| GLIMPSE-17775 | Reject V15 | z=3.501 LRD/AGN cocoon behind Abell S1063 (JWST GLIMPSE survey ID); not Spitzer Milky Way YSO |
| M90 (NGC 4569) | **Reserve (01A)** | Third Virgo **Hα stripping** encounter after live NGC 4522 + proposed JO206 |
| *All V14 additions (21)* | **Duplicate** | Tokens 164–184 |

---

## Rendering, route, and performance notes

### Reusable systems (from accepted V14 stack)

| System | V15 use |
| --- | --- |
| `ReachVoyageDirector` authored poses, jump tokens 185+ | Insertions without reordering 0–184 identities |
| `ReachStage1View` scoped points, disposal after departure | Rings, tails, jets, bridges, voids-of-gas |
| Cluster/group framing (Bullet, Markarian, Quintet) | JO206, IC 3418, LEDA 074886 context |
| Ram-pressure stripping (NGC 4522) | JO206, IC 3418 fireballs (not a third Hα stripper) |
| Transient timing (AT2022tsd, GW170817, Fireworks) | AT2022cmc, AT2018cow, N6946-BH1 |
| Corona / glare suppression (3C 273) | AT2022cmc nucleus approach |
| Dual-nucleus merger (NGC 6240) | Infinity Galaxy binary AGN staging |
| Foreground extinction reveal (IC 342) | Cloud-9 starless beat |
| Rectangular / edge-on dwarf envelope (new) | LEDA 074886 emerald-cut silhouette |
| Radio false-colour palettes (Fornax A, Abell 3376, Hercules A) | ORC-1, Pictor A, Holmberg II X-1 |

### Genuinely new treatments (budget items)

1. **Closed radio ring ORC** — edge-brightened radio shell, weak central optical host.
2. **Twin collisional rings + merging front** — paired warped discs with shared shock (Infinity Galaxy).
3. **Relativistic beamed TDE axis** — single moving hotspot with Doppler brightness law (AT2022cmc).
4. **Starless RELHIC negative** — emphasized absence of stellar points inside radio contour (Cloud-9).
5. **Superposed disc parallax pair** — two transparent galaxies, no tidal bridge (NGC 3314).
6. **Contested linear wake IFU** — optional velocity step at tip with dual interpretation card (RBH-1).

### Three-monitor and early-approach checklist

- Keep defining geometry **legible on primary** at 2560×1440; side displays carry wide context (precedent: Bullet offset mass, Refsdal cluster field).
- Cap simultaneous translucent layers on **4K left** during ORC-1, Infinity front, and NGC 3079 bubbles; follow V14 soak discipline (29.99–30.02 FPS target, watch entry spikes like AT2022tsd 202 ms).
- Deep anchors (Infinity, AT2022cmc, RBH-1): verify HUD distance precision and early approach **silhouette recognition** before 240 s cruise ends.
- Hercules A **outbound arrival** remains direction reversal; new stops are interior only—no endpoint replacement.

### Licensing

Original artwork for all promoted encounters. Archive pages (ESA/Hubble, NASA, ESO, Chandra, Subaru) for scouting; cite teams in package documentation per [ATTRIBUTION.md](../packaging/ATTRIBUTION.md). Survey cubes, IFU cubes, and ALMA/VLA maps stay **out of bundle**.

---

## Development stages (01A roster)

| Stage | Encounters | Count | Gate / status |
| --- | --- | ---: | --- |
| **1. New morphologies** | ORC-1, NGC 3314, Cloud-9, Umbrella (NGC 4651), NGC 55, AM 0644-741 | 6 | ORC-1 in the restart review. The other five are in the [separate native batch](REACH-V15-STAGE1-BATCH2-RESULTS.md). |
| **2. Gas bridges and stripping** | Arp 194, JO206, IC 3418, NGC 4485/4490, **Mice Galaxies (NGC 4676)** | 5 | [Isolated Stage 2 native batch](REACH-V15-STAGE2-RESULTS.md). M90 remains in reserve. |
| **3. Jets, bubbles, transients** | AT2022cmc, NGC 3079, Pictor A, Holmberg II X-1, AT2018cow | 5 | [Isolated Stage 3 native batch](REACH-V15-STAGE3-RESULTS.md) |
| **4. Deep and disputed** | Infinity Galaxy, LEDA 074886, RBH-1, N6946-BH1, **NGC 4214**, **NGC 1569** | 6 | NGC 4214 and NGC 1569 are **separate** Stage 4 stops (not a paired beat) |

**Roster total:** 6 + 5 + 5 + 6 = **22** provisional destinations.

Stages are independent of route-insertion geography. Final **anchor tokens**, cruise timing, and insertion order between tokens 164–175 and interior Virgo/M81 regions require a follow-on route audit once the owner trims the 22 to 20–25.

---

## Integrated route and duration

| Metric | V14 | V15 |
| --- | ---: | ---: |
| Unique destinations | 185 | 207 |
| Directed legs | 368 | 412 |
| Turnaround | Hercules A (176) | Hercules A (176) |
| New jump tokens | 0-184 retained | 185-206 assigned |
| Midpoint round trip | 208,872 s (58.02 h) | 236,204 s (65.61 h) |
| Midpoint observation | 19,483 s | 21,295 s |
| Midpoint cruise | 185,835 s | 210,915 s |
| Departure | 3,554 s | 3,994 s |

[Calculated route distances, timing endpoints, and all 22 placements](REACH-V15-INTEGRATION-RESULTS.md#route-distance-and-duration)

---

## Visual repetition reassessment (01A)

| Family | On-roster V14 anchors | V15 picks | 01A decision |
| --- | --- | --- | --- |
| Ram-pressure stripping | `l-v13-ngc4522` | JO206, IC 3418, (was M90) | **Keep JO206 + IC 3418** (jellyfish H I tail vs **stellar fireball** tail). **Demote M90**—third Hα filament stripper is visually redundant. |
| Gas bridges | `l-v12-ngc4532`, Stephan's Quintet | Arp 194, NGC 4485/4490 | **Keep both** if Arp 194 choreographs **knot chain + velocity gradient** (not a second HI slab) and Cocoon keeps **unequal-mass star-forming bridge**. |
| Merger tails | Antennae, Tadpole | Mice NGC 4676 | **Keep with gate:** symmetric comet tails must read unlike Antennae within 240 s approach; otherwise revert to reserve. |
| Radio jets / hotspots | 3C 273, Virgo A, Hercules A | Pictor A, AT2022cmc, Holmberg II X-1 | **Keep**—megaparsec hotspot, beamed TDE axis, and ULX knot chain are distinct silhouettes. |
| Collision rings | Cartwheel, Hoag | Infinity, AM 0644-741 | **Keep both** with early ring-limb recognition; AM 0644-741 replaces stripping overlap from M90. |

---

## Scientific identity corrections (01A)

| Subject | 01 draft issue | Corrected identity & treatment |
| --- | --- | --- |
| **Infinity Galaxy vs Cosmic Owl** | Treated as informal synonym only | **Same z≈1.14 COSMOS merger**; independent JWST teams. Card: dual names, dual AGN, merging front; note **disputed tertiary SMBH** in inter-ring gas. |
| **LEDA 074886** | Hidden-plane compact elliptical; Hydra I | **~25 Mpc dwarf in NGC 1407 group**; **emerald-cut / rectangular** light distribution + **rotating inner disc**; foreground dust beat **not** applicable. |
| **Arp 194 “water fountain”** | H₂O molecular bridge | **Ionized tidal/splash bridge** with **UV/Hα knots**; outreach “fountain” **not** maser H₂O science. |
| **IC 3418 host** | ESO 375-7 | **IC 3418 / VCC 1217** dIrr; tail is **RPS + fireball** stellar features. |
| **AT2018cow** | z≈0.14, ~750 Mly | **z≈0.014**, **D≈63 Mpc**; nearby FBOT—not a deep-field transient. |
| **GLIMPSE-17775** | Milky Way protostar | **Extragalactic LRD** at **z=3.501** behind **Abell S1063**; reject as lensed high-z cocoon, not Galactic YSO. |

---

## Presentation and performance (unchanged intent, 01A affirmed)

- **Early approach:** deep anchors (Infinity, AT2022cmc, RBH-1, ORC-1, AM 0644-741 ring limb) require silhouette legibility **before** the 240 s cruise budget ends on primary 2560×1440.
- **Observation framing:** hold poses must favour **close, readable structure** (ring limb, fireball chain, knot bridge, RELHIC empty field)—not wide-field-only arrivals.
- **Choreography:** stripping/bridge stops use **axis-specific** fly-ins (JO206 tentacle dive, IC 3418 head-tail, Arp 194 knot spine) to avoid NGC 4532 replay.
- **Art & architecture:** original procedural scoped points only; reuse `ReachStage1View` / existing encounter generators; **no** new renderer subsystem required for 01A roster.
- **Three-monitor:** cap translucent layers on 4K left during ORC-1, Infinity merging front, NGC 3079 bubbles; maintain V14 **~30 FPS** soak discipline.

---

## Evidence limits

This pass updated **one Markdown document** only (`REACH-V15-DESTINATION-AUDIT.md`). No registry exports were regenerated; no Universe or Screensaver production source changed. Candidate geometry, GPU cost, exact coordinates, and visual acceptance remain **estimates**. Cross-checks used live Universe route modules and packaged `registry.json`. Web/literature sources informed scientific corrections listed above. The upstream live-history gap documented in V13–V14 still limits enumerating post-cutoff third-party catalogue imports; no upstream assets are proposed.

---

**STOP for owner and Aster review.**