# V18 RC4: The Reach Screensaver 2.0.0

**Superseded by [RC5](RC5.md) on December 21, 2026.** RC5 has the same program and web files and a repaired installer. This record is unchanged below.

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
- Setup, uninstall and recovery now notice a screensaver or preview that Windows started as `THEREA~1.SCR`. v1.2.0 did not. The
  [VM test](VM-CERTIFICATION.md) showed that the long name `TheReachScreensaver.scr` is still missed.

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
| Program self-test: journey reset | **Fails, on RC3 too.** The test inside the program is out of date (TEST-08, below) |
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

## Checks after the owner's review

December 21, 2026. RC4's files and hashes are unchanged. Only tests, tools and records were changed, so no new candidate was made.

**Journey reset (TEST-08).** Three checks, none in fullscreen and none on the owner's data:

1. The repaired self-test, compiled from the same reset code as RC4 (`JourneyReset.cs` is unchanged since `c6b7602`), on RC4's
   web files: **pass**. A real V18 save at Mars, 538,556,655 km out, is restored and continues. After the reset the voyage starts at
   Earth with zero distance, the request is cleared only then, and the new voyage survives a restart. Saves and requests of V9 to
   V17, the V8 save, settings, `reach.ini`, timing file, imagery, a v1.2.0 profile and other browser entries are byte-identical.
   The old test had also accepted a save that was merely still there. The new one waits until the program has moved it on.
2. RC4's own program, its real Settings window on a hidden desktop with a substitute user folder: **pass**. "No" leaves nothing
   behind; "Yes" writes the request; reopening shows it as scheduled. The six other files did not change.
3. RC4's own program with a page that cannot confirm a new voyage: it **keeps** the request and says so in the log.

Left for the VM guide, A7: the last step, a reset carried out by the installed screensaver in fullscreen.

**Destination Planner (PLANNER-01).** It knows RC4 by its manifest and no longer asks V18 packages for the private file. With the new
`-PackageRoot` it checked RC4 without an installation: 28,749 route pairs, 279 review plans and the window's self-test pass. A
changed file and an unknown manifest are refused. RC3, installed, still passes, as do all ten current-source checks. No preview was launched.

**Soak recorder.** `Soak.ps1` accepts RC4's build ID. In a new live test ([smoke.mjs](../../DeveloperTools/soak/smoke/smoke.mjs),
[result](rc4/soak-smoke.json)) RC4's web files played in an ordinary window, with the program's own telemetry source, into the real recorder:

| Ending | Client's own clock | Credited |
|---|---|---|
| Recording ended on schedule, playback continued | 60.2 s | 56.1 s, up to the last confirmed sample |
| Normal exit | 40.1 s | 40.1 s |

No failure, error or lost save; both existing recorder suites pass. The verdict is "inconclusive", as it must be for a minute in one
window. Arming the recorder on the installed RC4 and the three-display picture are still untested.

**Ephemeris letter.** Checked against the source files, coefficient by coefficient. The pack is right; the letter had errors and was
corrected. [Details](NAIF-REQUEST.md#checked-against-the-implementation-2026-12-21).

**Missing WebView2.** RC4 shows the message that names the Evergreen Runtime, and opens no blank window.

**Found on the way, PLANNER-02:** as on December 14 and 15, the planner's "Preview recipe" cannot read its own timing file, so an
observation time chosen there is probably ignored. Development only: ordinary playback reads its timing another way.

## Not verified

- Setup.exe and the screensaver were run later the same day in a [Windows 11 virtual machine](VM-CERTIFICATION.md): **not certified**, two
  blocking installer defects.
- Appearance, frame rate and memory on real displays are NATIVE-01 and the soak.
- Windows 10 installation.
- The image checks were made on RC3. RC4 changes which recipes play, not how they are drawn.

One side effect: the imagery self-test wrote its messages to today's Reach log in the owner's data folder at 08:55. It changed no
setting or journey.
