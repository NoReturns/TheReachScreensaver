# Release branches for 2.0.0

**Matches RC5 since December 22, 2026.** Local commits only; nothing was pushed.

| | Screensaver | Universe |
|---|---|---|
| Tip | `c269e89`, four commits | `2a2aa9a`, two commits |
| Added | `426bc49`: RC5's installer repair (`21c0bc0`, `291689e`). `c269e89`: [NAIF's clearance](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md) | `2a2aa9a`: NAIF's clearance |
| Public `main` is an ancestor, no merges | Yes, checked against GitHub | Yes, checked against GitHub |

Checked in fresh clones of both tips, **without building anything**:

- All 24 packaged files that come straight from Screensaver, among them every installer script, and the 4 from Universe are identical to
  RC5's, byte for byte.
- No source of the program or the web files changed since the commits below, which were shown to reproduce RC4. RC5 has the same program
  and web files as RC4. So the full rebuild was not repeated; step 3 of the [procedure](PUBLICATION-PROCEDURE.md) does it before publication.
- `audit-package-rights.py --public` passes on RC5, and all 4 installer script tests pass. The Universe tests were not repeated.
- The NAIF email and the owner's private name and address are in neither branch.

**The rest of this page describes the RC4 state of December 21**, before those commits.

December 21, 2026. `release/2.0.0` exists in both repositories, **locally only**: directly on the public `main` of each. Nothing was
pushed, merged, tagged or published. The development branches, their history and the RC4 files are unchanged. How to
publish: [PUBLICATION-PROCEDURE.md](PUBLICATION-PROCEDURE.md).

| | Screensaver | Universe |
|---|---|---|
| Tip | `c87752c`, two commits | `df0ebdf`, one commit |
| Parent, public `main` | `4596b71` | `04897ea` |
| Files | 159, 3 MB | 945, 201 MB |
| Taken from | RC4's `c6b7602`; tools from `79bdd6b` | RC4's `9814929` |
| Checkout | `artifacts/release-2.0.0/Screensaver` | `artifacts/release-2.0.0/Universe` |

## A fresh checkout reproduces RC4

New clones of the two commits were built and packaged with the published instructions, using only the generated data from the RC4 package.

| Compared with RC4 | Result |
|---|---|
| 133 of 137 files | Identical, byte for byte, including every web file |
| Program (EXE and its SCR copy) | Differs only in the commit ID and source folder written into it. Compiled again with RC4's: **`199850CE...`, identical** |
| `RELEASE-METADATA.txt` | Differs only in the two commit IDs |
| `PAYLOAD-SHA256.json` | With those three stamped as RC4: **`20E10145...`, identical** |

`compare-package.py --program` does this check, and is part of the release branch. Setup and the ZIP were not built again: they hold
exactly the payload that was compared, and RC4's own files are the ones to publish.

**A plain checkout did not reproduce RC4.** The development folders hold a mixture of Windows and Unix line endings that Git does not
record, and shaders carry theirs into the web files. Both release branches now fix them in `.gitattributes`. Three
Screensaver files have mixed endings and are stored exactly as they were compiled.

## What the branches hold

Every file is identical to its development version, apart from these: `.gitattributes`, `.gitignore`, two short READMEs, the three
files above, the new `compare-package.py` and `test-release.mjs`, `Docs/Releases/v2.0.0-source.md`,
`test-reach-v18-production-cycle.mjs` (it no longer also reads the private RC3 build script),
`test-reach-recipes.mjs` and `test-reach-stage04b-2.mjs` (they read three earlier source files from `development/test-02/baseline`
instead of from development commits), and `AGENTS.md`, which stays as it is on
public `main`.

| Left out | Why |
|---|---|
| Screensaver `development/`, except fourteen files | Private working records. The fourteen are a short README, the rights register, licence evidence, scientific sources and test references that the release needs |
| Screensaver planner, soak, native and stage tools; `Astra.md`, `Cursor.md` | Depend on private builds, or are working reports. **`Launch-DestinationJump.ps1` is on public `main` today and is removed**: the current one knows only private packages |
| Universe `development/`, `validation/`, model screenshots | Generated captures, 136 MB with the rest of `Preview/`. Parts of `validation/` are on public `main` today |
| Universe review pages, one camera audit, one pilot launcher | Development only |
| Universe `ChatGPT Image Oct 11...png` | Not used |
| Universe tests `lens-pilot`, `cosmic-scale-lifecycle`, `v9-stage3`, `v9-stage4` | The first two are obsolete; the others write to a fixed folder on your computer |
| Program self-test repair (TEST-08) | It is compiled into the program, so including it would no longer be RC4 |

The packaged `ATTRIBUTION.md` still points to one record that is not published (V9 results), and source comments name others. The
branch says so in `development/README.md`. Links to left-out records and screenshots do not work in the older documents.

## Checks

| Check | Result |
|---|---|
| Regression tests from the fresh clone, `test-release.mjs` | 51 of 52 pass. `test-reach-cinematic` fails as documented (TEST-07). The first full run also failed `test-reach-recipes` and `test-reach-stage04b-2`, which looked for development commits. That was corrected, and both passed in a new clone |
| Installer script tests | 3 of 3 pass |
| Type check and ordinary build, as GitHub will run them for Universe | Pass |
| Redistribution guards | All still refuse: `audit-package-rights.py --public` fails on the three ephemeris files; the build refuses a changed ephemeris, and an ephemeris without the release switch |
| Passwords, keys, tokens, Windows user name, computer IDs, private email | None. The only address is the project's, in `PRIVACY.md` |
| Ephemeris pack, NAIF kernels, finale data, programs | None in either branch |

## For the owner to know

- **RC4 names two commits the public will not have.** The program and its metadata say `c6b7602` and `9814929`. I recommend publishing
  RC4 as tested, with [v2.0.0-source.md](../../artifacts/release-2.0.0/Screensaver/Docs/Releases/v2.0.0-source.md) explaining it. The
  alternative, a new build from the release commits, changes the hashes and needs the tests again.
- **Pushing Universe publishes the Hyperion table** made from a NAIF file. It is public already on the development branch, and NAIF
  [cleared it on December 22](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md).
- **DEPS-01:** `npm audit` reports known faults in Vite 8.3 and one helper. They concern Vite's development server and build machine, not the
  screensaver, which contains neither. Updating may change the web files, so it belongs after 2.0.0. GitHub may show an alert.
