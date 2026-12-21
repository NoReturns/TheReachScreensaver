# V18 RC4: The Reach Screensaver 2.0.0

December 21, 2026. Built for the owner's tests. **Do not publish:** the ephemeris is not cleared for redistribution. Nothing was
installed, pushed, tagged or launched in fullscreen. The installed RC3 matched its manifest after the work.

## Files

In `artifacts/v2.0.0-rc4` (ignored by Git; this is the canonical build):

| File | SHA-256 |
|---|---|
| `TheReachScreensaver-2.0.0-Setup.exe`, 304 MB | `41718bea5bf603acd1073a3df14a7d599f6fb94cbd4cf46b8424563dea7d4158` |
| `TheReachScreensaver-2.0.0-win-x64.zip`, 349 MB | `33c785e8bb2feace8757a96f03f2c4c0460181355f4b7eea4deaf3e19f6cef13` |
| `PAYLOAD-SHA256.json`, 136 files | `20E10145BDAA10B10DB1E187C0A87F7689598C77BB5FF1D8C694A0A8A210E787` |
| Program, EXE and SCR | `199850CE8055543340332F2D834509B0E61F0DF990F0AF554CB4472DB4A6D61E` |

Sources: Screensaver `c6b7602`, Universe `9814929`. Later commits change only development tools and records. The release adds nothing
to the package that says "candidate", so the bytes that pass the tests can be the bytes that are published.

## Changes from RC3

- RECIPE-01: accepted encounter motion restored.
- Ephemeris: same coefficients, now labelled as made by The Reach, with `PROVENANCE.txt`. Credits for 13 photographs, the ephemeris and
  WMAP added; GLFW notice added.
- Version, build ID and documents for the public; three private documents left out.
- Setup, uninstall and recovery now notice a screensaver or preview that Windows started (`THEREA~1.SCR`). v1.2.0 did not.

The journey store is the one RC3 uses, so an RC3 journey continues.

## The release process

The v1.2.0 process, extended: the same package layout, file names, installer identity and three release files. New are the checked web
build (`build-public-web.mjs`), a script in place of the hand-run assembly commands (`package-public.py`), and hashes for the data
that Git does not hold. A build that took those data from the finished package gave the same web files, byte for byte. It ran in
the existing checkout, not a fresh clone.

## Checks

| Check | Result |
|---|---|
| 259-stop voyage with finale and next expedition, on the RC4 data | Pass: 260 legs, 937 journey restorations, 6 of them in the finale |
| Recipe audit, 139 encounters | Pass |
| Six TEST-02 tests, recipes, timing, migration, persistence, insertion boundaries, spacecraft (24 scripts) | Pass |
| Finale lifecycle; missing finale assets | Pass. The missing-assets test runs on an older bundle |
| Saved journeys with a relabelled or rebuilt ephemeris | Pass |
| Universe suite, 35 scripts | 32 pass. Three documented failures: `cinematic` (TEST-07), `cosmic-scale-lifecycle` and `lens-pilot` (obsolete). |
| Offline playback in headless Edge, other hosts blocked | Pass: fresh start, restart, save in an encounter, save in the finale, Reset Trip. No request to another host. A v1.2.0 journey entry was left untouched |
| Program self-tests: checkpoint, display layouts, imagery, migration | Pass |
| Program self-test: journey reset | **Fails, on RC3 too.** The test expects an old marker name (TEST-08) |
| Installer and ZIP contents against the manifest | Pass, 137 files each |
| Installer script tests, 32-bit and 64-bit PowerShell | Pass |
| Rights inventory | 133 files cleared, Mercury on its condition, **3 ephemeris files unresolved** |

**Sandbox rehearsal** (`rehearse-package.ps1`, synthetic user data, the scripts exactly as packaged):

| Case | Result |
|---|---|
| Clean installation | Pass |
| Upgrade from the real v1.2.0 package, then rollback | Pass. Old journey, settings, imagery and selection history unchanged; every old file restored |
| Damaged upgrade | Pass. Refused, old version kept, recovery works |
| RC3 to 2.0.0, then rollback | Pass |
| Reach running under its short name | Pass. Setup, swap and uninstall refuse |

## Not verified

- **Setup.exe itself has never been run.** Its wizard, shortcut, registry entries, screensaver selection and uninstall need the
  [VM test](VM-TEST-GUIDE.md).
- The program was not run as a screensaver. Appearance, frame rate and memory on real displays are NATIVE-01 and the soak.
- Windows 10 installation.
- The image checks were made on RC3. RC4 changes which recipes play, not how they are drawn.

One side effect: the imagery self-test wrote its messages to today's Reach log in the owner's data folder at 08:55. It changed no
setting or journey.
