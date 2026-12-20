# REACH-V18-VISUAL-02: Pass 06B, spacecraft materials

Status: visually accepted by the owner on December 20, 2026, from captures. Native checks remain (NATIVE-01 in the roadmap). Nothing installed or pushed. Universe commit: `039de20`, on top of 06A.

The five existing NASA models are kept, with no new assets.

- **Voyager:** gold foil, a dark blanket on the body, a gold record cover. The antenna no longer glows white late in the hold.
- **Pioneer, New Horizons:** off-white antenna with visible curvature, metal foil and fittings.
- **Juno:** dark blue-grey panels instead of brown, metallic foil.
- **JWST:** reflective gold mirror, silver-violet sunshield. The telescope side no longer receives direct sunlight.
- **Parker:** metal foil and darker wings. Sunlight no longer leaks onto the body behind the heat shield.

Illustrative: colours and shine were chosen by eye, and the crumpling is generic, not a map of the real blankets. The shadow
of the Voyager and Pioneer antennas on the body is not drawn; in reality the body would be much darker.

## Smoothness

The first version stalled for up to 470 ms on the way to JWST. Craft are now loaded and compiled during the flight and shown
when ready. Worst frame while flying there, at 2560 x 1440:

| Craft | Before the pass | Now |
| --- | --- | --- |
| Voyager 1 | 22 ms | 6 ms |
| Parker | 72 ms | 17 ms |
| Juno | 111 ms | 117 ms |
| JWST | 72 ms | 139 ms |

JWST's is the Moon coming into view, not the craft (PERF-01 in the roadmap). With an empty shader cache it is about 260 ms.
Startup takes about 0.3 seconds longer with an empty cache, behind the loading screen. Single headless runs, so treat
small differences as noise. Memory and the owner's ordinary desktop workload were not measured.

## Validation

Type check clean. The spacecraft, journey, framing, persistence, visual-asset and destination tests pass on the final code; the
full production cycle was repeated on it: 250 destinations, 498 legs, 2,573 restorations. Planner validation loads 259 destinations and passes all 28,749 routes. ISS and Hubble
were recaptured and their materials are untouched. Not checked: several displays together, and native fullscreen.
