# Public and private packages

December 21, 2026. The installed private RC3 build is untouched and stays as it is.

**Update, same day:** the owner chose option A, provisionally. The build work at the end is done; see [RC4.md](RC4.md). The text below is the
analysis that led there.

## Conclusion

**Licensing does not appear to require removing any accepted feature.** The finale assets are cleared. The ephemeris needs one
owner decision. Removing either would cost far more than keeping it.

What does stand in the way is the build: **no script today can produce a public V18 package.** `vite.config.ts` refuses the
ephemeris in any release build, and without the ephemeris the 259-stop route does not start.

## Private assets

| Asset | Size | Rights | Redistributable equivalent |
|---|---|---|---|
| `dist/cmb-journey/cmb-512.f16`, sky | 3 MB | Cleared | The same file |
| `dist/cmb-journey/web.bin`, `web.json`, cosmic web | 67 MB | Our own work | The same files |
| `dist/reach-kernel/`, ephemeris 2020 to 2050 | 85 MB | Owner decision | See the options below |
| `docs/` private records | 0.1 MB | Not for the public | None needed; the program does not read them |

## Effect of removal

Tested with synthetic journeys ([results](public-package-journeys.json)) and, for missing finale assets, a real browser run
(`test-reach-cosmic-scale-asset-recovery.mjs`, passes).

| | Without the finale assets | Without the ephemeris |
|---|---|---|
| **Voyage** | Unchanged: 259 stops, one direct leg home | **Does not start.** The program stops with a loading error |
| **Finale** | The 90-minute finale is skipped and the next expedition begins. The expedition still counts as complete | Not reached |
| **Saved journey** | Opens. One saved inside the finale goes on to the next expedition | **Cannot be opened** by the route without the ephemeris |
| **Offline use** | Unaffected | Not applicable: there is no online source to fall back on |

**Do not turn the finale off in the timing settings instead.** That also ends the one-way expedition, so the voyage would fly home
through all 259 stops again. A journey saved inside the finale would then try to play it without permission to skip, and could sit
on a black screen until its time ran out. (From the code; the test confirms such a save still opens in the finale.)

**Falling back to the older route without the ephemeris is not equivalent.** It loses the current distances, the calibrated
geometry, the expedition timing and the finale, and it cannot read V18 journeys.

## Ephemeris options

| Option | What it means | Cost |
|---|---|---|
| **A. Keep the pack, relabelled** (recommended) | Accept the NAIF rules as covering it. Rename the track labels, state in the notices what was changed | Small. A courtesy question to NAIF can go out at the same time |
| **B. Rebuild from JPL's own site** | The Solar System Dynamics server, whose data are declared public domain, publishes DE440s, JUP365, NEP097 and PLU060 under the same names, and close relatives of the other three (MAR099, SAT441l, URA111) | About 6.4 GB of downloads, a rebuild, and full numerical comparison |
| **C. Wait for written confirmation from NAIF** | Certainty | Unknown delay |
| **D. Remove it** | Not recommended: the voyage does not start | A different product |

DE440s on both servers has the same size and nearly the same date. The other files differ in size, so B gives a new pack, not a
copy.

**A and B are both safe for saved journeys.** Tested: a relabelled pack, and a pack with every position moved by 5 km, both reopen
saves from cruise, observation, the return home and the finale, and continue them.

## Public build: work needed

This is engineering, not a feature change. It needs the owner's go-ahead because it relaxes a guard that was put there on purpose.

1. A public V18 build path: the RC3 switches plus an explicit, checked permission for the approved ephemeris only.
2. Public identity. RC3 calls itself `18.0.0-local.3`, stores its journey in `WebView2Local171` under a "local" route name, and
   reads `timing-v17.1.json`. The names are invisible to users, but changing them later would strand journeys, so choose once.
3. **Upgrade from v1.2.0, the last public version.** It keeps its journey in another place (`WebView2Prototype`, route version 1).
   V18 does not read it, so a v1.2.0 user starts a new voyage at Earth; the old data stay on disk. Inferred from the code, not
   rehearsed. Say so in the release notes, or ask for a migration.
4. A public packaging script, since the three existing ones label everything private. It should leave out the three private
   documents and run `audit-package-rights.py --public`.
5. Installer version (still 1.2.0) and a source guide that explains how to obtain the ephemeris and finale assets. Git does not
   hold them, so a public clone cannot build V18 as it stands.
