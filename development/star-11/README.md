# STAR-11: stellar renderer coverage audit

December 21, 2026. Audit only; no renderer, recipe or route was changed. Universe `5573361`, whose `src` equals the RC3
source `bd1f020` (only a test script differs). Build switches: the RC3 production set.

## Answer

**Vega on the legacy shader is the recorded V18 decision, not a fault.** V18 gave the new photosphere to four stars and
recorded "keep every other star on `star.frag`"
([S2-README](../v18-stellar-photosphere/S2-README.md), section 10), then froze stellar work. Vega was never registered, in source or in
the installed bundle. No integration defect is open. Two did exist, for the Sun and Barnard's Star, and were repaired in Universe `f4945ed`
before RC3.

## How the renderer is chosen

One shader, `star.frag`, draws every star and pulsar body (`BodyRenderer.ts`). The photosphere replaces it only while a
star is being approached, observed or left, and only if all of these hold:

1. a V18 build switch is on (`ReachStellarRevisions.ts`);
2. the stop is in the table of four, at the exact accepted revision;
3. the selected production recipe has that revision;
4. its shader program has finished preparing. Otherwise the legacy star stays, and the failure is logged.

A missing star therefore falls back silently by design. `audit-stellar-coverage.mjs` asks the production functions for all 259 stops and
flies the production director to the 33 Sun and star-profile stops; results are in `coverage.json`.

## Coverage

| Group | Stops | Renderer in RC3 | Class |
|---|---|---|---|
| Accepted photospheres (4) | Sun @2, Barnard's Star @2, Epsilon Eridani @1, Sirius A @1 | Photosphere, on approach and observation | Correct |
| Single stars (14) | Proxima Centauri, Wolf 359, Lalande 21185, Ross 248, Tau Ceti, **Vega**, Aldebaran, Polaris, Antares, Rigel, Deneb, Eta Carinae, R136a1, Hubble's V1 | Legacy `star.frag`. No recipe, except Eta Carinae's encounter `@1` | **Deferred** |
| Double star (1) | Alpha Centauri A/B | Legacy, both stars; `alpha-binary@1` | Intentional: S1 kept binaries out |
| Supergiants (2) | Betelgeuse, WOH G64 | `star.frag` with their own convection variant | Intentional: S1 kept both out |
| Pulsars (3) | Vela, Lich, Crab | `star.frag` as a hot blue-white body | Intentional: S1 kept neutron stars out |
| Black holes with a visible star (6) | A0620-00, Cygnus X-1, V404 Cygni, LMC X-1, LMC X-3, Sagittarius A* (three S-stars) | Legacy `star.frag` on the companion | Intentional: the star is secondary |
| Black holes alone (3) | M31*, Centaurus A*, M87* | No star body | Not applicable |

That is 33 stops. The other 226 have no star body as their subject. Stellar encounters among them (such as Luhman 16, TRAPPIST-1,
WD 1856, Kepler-16, HR 8799, AR Scorpii, Mira, GW Orionis, Epsilon Aurigae, WR 140, VFTS 352, SMC X-1, M33 X-7) draw their
stars in their own encounter layers and never use `star.frag`. The photosphere does not apply to them.

The Sun seen from another stop, for example from Parker or Mercury, is also legacy. The photosphere belongs to the Sun's own visit.

"Intentional" follows section 10 of the [S1 README](../v18-stellar-photosphere/README.md), which excludes white dwarfs, neutron stars,
binaries, Betelgeuse and WOH G64. It does not name the black-hole companions; I place them with binaries.

## The four accepted photospheres are unchanged

- Profile tables, evaluated: identical at the S2 checkpoint `944c7e9`, RC3 `bd1f020`, current `5573361` and in the installed bundle.
- Surface, limb and corona shader text: the S2 text is in the installed bundle verbatim. The clock module is unchanged in source.
- `StellarPhotosphere.ts` differs from S2 by one comment. `star.frag`, `corona.frag` and the convection variants are unchanged.
- Installed bundle SHA-256 equals the RC3 package's (`d8aedd5a...`).
- In flight, all four bind the right revision on approach and observation. `test-reach-pinned-production-recipes.mjs` (14 pins, 8 module
  orders, save and restore) and `test-reach-v18-stellar-departure-restore.mjs` pass.

This is code and data evidence. No new images were rendered, so it does not add to the owner's visual acceptance.

## Findings to carry

1. **Stale checker.** `verify-stellar-integration-contract.mjs` would now report two failures. It searches for text that
   `f4945ed` moved to `ReachStellarRevisions.ts`. The behaviour it guards passes. It was evaluated without writing its tracked result.
2. **Catalogue radii.** Barnard's Star needed a corrected radius (STAR-01). Other nearby red dwarfs come from the same estimate and look
   small too: Proxima 0.058, Wolf 359 0.050, Ross 248 0.094 solar radii. Published values, as I recall them and not checked
   here, are about 0.15, 0.14 and 0.16 to 0.19. Observation distance is set in stellar radii, so the view is not
   affected, but the kilometre distance is.

## Recommendation

Three separate steps, each needing the owner's approval. None is started.

1. **STAR-11A, Vega only (recommended first).** One new profile at revision 1, using the existing renderer and its `radiative` style as for
   Sirius A. Touches the profile table, the revision and binding tables, the production pin and the pin test. No shader, timing, navigation
   or save-format change. Repair the stale checker in the same step. Two cautions: do not copy Sirius A, whose surface the owner
   already found too white and too plain (STAR-09); and Vega spins fast and is seen nearly pole-on, so its true equator is darker
   than its pole (recalled, to be sourced). The present renderer has no such gradient. Either accept a plain first version or
   approve that addition explicitly.
2. **STAR-11B, nearby dwarfs.** Tau Ceti, which S1 named as a next candidate, then Proxima, Wolf 359, Lalande 21185 and Ross 248.
   Profiles only, reviewed as a group. Decide the radii first.
3. **Leave to the stellar overhaul** ([STELLAR-DIRECTION](../v18-destination-consolidation/STELLAR-DIRECTION.md)): Aldebaran, Polaris,
   Antares, Rigel, Deneb, Eta Carinae, R136a1 and Hubble's V1. Giants, supergiants and very hot stars need different surfaces, not
   a recoloured dwarf.

Leave Alpha Centauri, Betelgeuse, WOH G64, the pulsars and the black-hole companions as they are.
