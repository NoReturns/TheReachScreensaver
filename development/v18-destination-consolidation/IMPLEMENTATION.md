# V18 implementation roadmap

Batches are grouped by reusable rendering work, not by journey order. Each batch needs
separate owner authorization. **Bold** names are owner-supported or recommended. Names in
the conditional column must pass their own test first.

| Batch | Capability | Planned | Conditional | Complexity | Depends on |
|---:|---|---|---|---|---|
| 1 | Planets and multi-planet systems | **TRAPPIST-1, WD 1856+534 b, Kepler-16 b** | 55 Cancri e | Low to medium | Existing spheres, eclipses and lighting |
| 2 | Irregular small bodies | **Hyperion, Didymos, Chariklo** | Bennu, Kleopatra, Daphnis | Medium | Shape-data rights, new ephemeris entries |
| 3 | Interstellar visitors | **3I/ATLAS** | 2I/Borisov | Medium | Open-ended orbits, comet tails |
| 4 | Discs and circumstellar dust | **Beta Pictoris, Fomalhaut, Orion proplyd, Cha 1107-7626, FU Orionis** | HL Tauri, Dracula's Chivito | Medium | Existing V17 discs |
| 5 | Light echoes and moving shadows | **Hubble's Variable Nebula, GRB 221009A rings** | - | Medium | General echo timing, without a second clock authority |
| 6 | Stellar overhaul and living stars | **Tabby's Star, Altair, Algol, RS Puppis, EK Draconis** | Zeta Andromedae, AU Microscopii | High | [Stellar direction](STELLAR-DIRECTION.md), dust from batch 4, echoes from batch 5 |
| 7 | Close binaries and mass transfer | **Black Widow, SS Cygni, ZTF J1539+5027, 4U 1820-30** | MAXI J1820+070, V Hydrae | Medium to high | Stretched stars from batch 6 |
| 8 | Compact objects | **Gaia BH1, Janus, SGR 1935+2154** | HLX-1, Ansky, MSH 15-52 | Low to high | Existing black hole pass, flare effects |
| 9 | Clusters and crowded fields | **Coma integration, Westerlund 1, Palomar 5, Terzan 5** | SPT2349-56 | Medium to high | Live preparation and data rights |
| 10 | Extended gas and unusual galaxies | - | Smith's Cloud, NGC 474, Abell 399-401, MS 0735, SSA22, Apep, Cat's Eye, Local Bubble | High | One faint-gas readability proof |
| 11 | Remaining deep scenes and finale | **CMB, particle horizon** | JADES-GS-z14-0 | High | Settled roster, route and cosmology |

The table holds 2 owner-supported, 27 recommended, 24 conditional, 1 existing commitment and
2 finale landmarks.

**Order may change where it helps.** Gaia BH1 and Janus need little new technology, so
either could follow batch 1. Coma integration can proceed whenever its open preparation and rights items are settled.

## Status

| Batch | Status |
|---:|---|
| 1 | **Accepted as isolated scenes, December 14, 2026.** Not in production. 55 Cancri e was not started. [Closeout](../v18-batch01/CLOSEOUT-01R-FINAL.md) |
| 2 | **Accepted as isolated scenes, December 15, 2026** (owner visual; Aster technical). Not in production. [Closeout](../v18-batch02/CLOSEOUT-02R2.md) |
| 3 | **Accepted as an isolated scene, December 15, 2026** (owner visual, treatment A "grains"; headless technical validation). Checkpointed locally. Not in production. [Record](../v18-batch03/README.md) |
| 4 to 11 | Not started. Each needs its own authorization |

**For final route integration:** repeat the Kepler-16 arrival check, because later insertions may change its neighbours
(now Polaris and the Dumbbell Nebula).

## First batch, as proposed

The section below is the original proposal. In the accepted scene, TRAPPIST-1 is watched from planet d, not e.

**TRAPPIST-1, WD 1856+534 b and Kepler-16 b.** Accepting all three would bring
production to 253.

- **It starts with your choice.** TRAPPIST-1 leads the batch.
- **One system serves all three:** accurate relative orbits, transits and planet lighting.
- **Little is wasted later.** The stars can receive the new surface without rebuilding the planets.
- **The scenes differ:** a crowded planet family, a giant hiding a tiny sun, and a world with two suns.
- **Placement is easy.** Together they add about 303 light-years outbound.

Suggested order is WD 1856+534 b as the small proof, TRAPPIST-1 as the main encounter, then Kepler-16 b.

### TRAPPIST-1 design limits

- Use published orbits, relative sizes and resonances. Choose one current parameter set during design.
- Watch from near planet e, so neighbouring worlds appear as discs. Any enlargement must be stated.
- Planet surfaces are unknown. Use restrained rocky looks. Planet b is probably bare rock, and planet
  e's atmosphere is unresolved.
- No oceans, vegetation, life or claim of confirmed habitability.

### Review questions for batch 1

1. Can each system be understood within seconds on one display and on three?
2. Is the motion clearly labelled when accelerated?
3. Does TRAPPIST-1 look like one family of planets, not seven decorated balls?

## Tabby's Star plan

It belongs to batch 6, and its dust study can begin in batch 4.

- **Observed:** irregular dips up to about 22%, longer dimming, and deeper dimming in blue light than red.
- **Inferred:** fine dust crossing the star. Its shape, source and distance from the star are unknown.
- **Artistic:** the dust veils themselves. Say so on the card.
- **Encounter:** approach from the dark side of the dust. Light scatters around torn edges, then the
  star flickers and reddens as denser strands cross it.
- **Excluded:** alien structures and a Dyson swarm.
- **Verification gap:** I found no checked source for newer TESS or Webb results. Recheck before design.

## Rules across batches

- Prove each shared system on one destination before expanding it.
- Settle the known preparation stalls of roughly 88 to 126 ms before adding heavy scenes.
- Confirm rights for shape models, survey data and maps before using them.
- Test conditional candidates with still images beside their nearest existing stop.
- New Solar System bodies need their own ephemeris provider. Daphnis needs a modeled orbital phase.
- Changes to roster or route affect both repositories, saved journeys and timing. Validate them with isolated fixtures.
- Native three-monitor performance remains uncertified.
