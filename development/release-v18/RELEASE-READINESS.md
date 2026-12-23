# V18 public release readiness

December 22, 2026. Candidate: **V18 RC5, public version 2.0.0**, in `artifacts/v2.0.0-rc5` ([record](RC5.md)). **Its installer is certified on
Windows 11** ([results and limits](RC5-CERTIFICATION.md)), and it is installed on the owner's computer. Its program and web files are those of
RC4, so the checks in [RC4.md](RC4.md) still apply.

**December 23 update.** The owner [accepted RC5 operational stability](RC5.md#overnight-soak).
Memory and performance remediation remain closed. No engineering action is required.

## What still blocks publication

| ID | Why it blocks | Who | Next step |
|---|---|---|---|
| **NATIVE-01** | V18 has never been checked by eye in fullscreen on the owner's displays | Owner session | Plan below, on RC5 |
| **Endurance of RC5** | The 6h 42m 23s run fell short of the 9.5 uninterrupted hours required for certification | Owner overnight | [Repeat on RC5](RC5.md#overnight-soak) when convenient |
| **Source publication** | Local branches `release/2.0.0` [match RC5](RELEASE-BRANCHES.md). Not pushed | Owner | After the two tests: the [procedure](PUBLICATION-PROCEDURE.md), whose step 3 rebuilds and compares once more |

NATIVE-01 and the soak use the installed RC5.

## Failed tests: one decision each

| Test | Why it fails | Decision | Blocks the release? |
|---|---|---|---|
| **TEST-08**, `--reach-journey-reset-self-test` in the program | It looked for the V17 request file and a V17 journey. The reset itself is right | **Repaired** in source and passing against RC4's web files. RC4's own program still contains the old test. It is a developer command with no button, so RC4 stays the candidate | No |
| **TEST-07**, `test-reach-cinematic` (Universe) | In a 900 s cruise to Neptune the sky turns 0.26 degrees in one 30 s window; the test wants 0.5. Caused by the camera alignment the owner accepted | **Keep it failing, on purpose.** It describes a real change. After the release: either restore some drift, or accept the figure in writing and change the test | No, accepted limitation |
| `test-reach-cosmic-scale-lifecycle` (Universe) | Runs the older finale flow, which production never enters | **Retire it together with that flow**, after the release. The shipped finale has its own test, which passes | No |
| `test-reach-lens-pilot` (Universe) | Needs recordings from a finished V17 stage that no longer exist | **Retire after the release.** It cannot run, so it says nothing about RC4 | No |
| `audit-package-rights.py --public` | It failed while three ephemeris files were not cleared | **Passes** on RC5 since December 22 (RIGHTS-02 closed) | No |

The three Universe tests were run again after the review and fail for exactly these reasons.

## Windows 10

The owner's main computer runs **Windows 10 Home 22H2 (build 19045)**; the virtual machine runs Windows 11.

- **Already shown on Windows 10:** RC3 installed with the package scripts, activated by Windows, on three displays, and the
  ten-hour soak. The RC4 program and web files also passed their automatic checks there.
- **Shown by RC5 on that computer:** Setup as an upgrade over RC3, with data, selection and waiting time unchanged.
- **Still to be shown there:** idle activation, NATIVE-01 and the soak.
- **Not covered:** a first installation and an uninstall on a clean Windows 10, and Windows 10 without WebView2.

**Decision for 2.0.0:** list Windows 11 as supported; the VM test has passed. Keep the README's present wording for Windows 10,
"intended", which is true and is already inside RC5. After NATIVE-01 and the soak, the release notes on GitHub may add "upgrade and
playback tested on Windows 10 22H2; clean installation not tested". Full Windows 10 certification needs a clean Windows 10 virtual
machine and parts A, C and D of the [VM guide](VM-TEST-GUIDE.md). It is not required for this release unless the owner wants to
claim it.

One detail for the main computer: Windows listed 1.2.0 while RC3 was installed, because RC3 was put in place by script. RC5's Setup
corrected the entry to 2.0.0, and a rollback would set it to RC3's own version.

## Known and not blocking

- **INSTALL-06:** Setup started from a PowerShell 7 window refuses with "'Get-FileHash' is not recognized" and changes nothing. Starting it from
  Explorer works. [Details](RC5-CERTIFICATION.md#limitations). For the release notes; whether to repair it is the owner's decision.

## Accepted or documented limitations (release notes)

- **JOURNEY-01:** one kind of private RC2 save cannot be resumed. Accepted. No public user can have one.
- New Horizons is drawn with the Pioneer model. The card says so.
- 28 card labels appear in English in every language (TEST-05).
- **PERF-01:** one long frame, about 140 ms (260 ms the first time ever), when the Moon first comes into view. NATIVE-01 measures it.
- **HOST-01:** the .NET launcher crashes if a user has set `DOTNET_BUNDLE_EXTRACT_BASE_DIR` with forward slashes. Rare; not Reach
  code.
- Information cards appear on the primary display only.
- Fourteen single stars, Vega among them, keep the earlier star surface (STAR-11, deferred by the owner).
- The ephemeris covers 2020 to 2050.
- The installer is not digitally signed, so Windows may warn about it.
- A v1.2.0 journey is not carried over. The old data stay in place (owner decision).

## After the release

Star surfaces (STAR-11A and B), New Horizons model, label translations, preparing the Moon ahead of time, launcher without
self-extraction, removal of the older finale flow, cruise camera drift (TEST-07), finale refinement and pacing. Also retiring the
obsolete tests named above and in [TEST-02](../test-02/README.md), and PLANNER-02.

## Closed since RC3

- **RIGHTS-02, ephemeris:** cleared in writing by NAIF on December 22, 2026, for the described use. [Record](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md).
- **INSTALL-01 to INSTALL-05:** repaired in RC5 (`21c0bc0`, `291689e`) and tested on Windows 11. [Record](RC5-CERTIFICATION.md).
- **TEST-08, PLANNER-01**, and the recorder check: see [RC4.md](RC4.md#checks-after-the-owners-review).
- **RECIPE-01:** repaired in Universe `98678d3`. All 139 encounters use the accepted revisions; saved RC3 journeys continue.
- **RIGHTS-01, Mercury:** owner confirmed the free, non-commercial use.
- **PUBLIC-BUILD-01:** the v1.2.0 process, extended. See `BUILD_FROM_SOURCE.md`.
- **SOAK-03:** PASS. Limits: 39 of 259 stops, no finale, no exit observed.
- **TEST-02:** all six tests pass on V18, with nothing loosened (`4ae24e0`).
- **STAR-11:** audit only. No defect; nothing was changed.
- **RIGHTS-01:** policy found and read. Missing photograph credits found and corrected for the next package.
- **LIC-WMAP:** the "outstanding" wording in the RC2 and RC3 records was out of date.

## Order of work

1. Done December 22: NAIF cleared the ephemeris.
2. Done December 22: RC5 certified and installed on the main computer, with RC3 kept as the way back.
3. The overnight soak and NATIVE-01, on that same package. The release branches were brought up to RC5 on December 22.
4. Done December 22 on the development and release branches: clearance recorded, rights check passes, package unchanged.
5. The owner publishes. Agents never push, tag or upload.

## NATIVE-01: one consolidated session

**Not started. It needs the owner's authorization for that session, given in words on the day.** An idle desktop is not
authorization. One attempt; no automatic retry; stop at the owner's first input. Nothing is launched over a game or another
fullscreen program, no Windows setting is changed and no owner program is closed.

**Preparation, without fullscreen:** verify the RC5 manifest; run `fullscreen-check.ps1 -SelfTest` and `-Preflight`; prepare
synthetic journeys just before each scene in isolated profiles. The planner cannot show the integrated finale, so
`launch-finale-04-owner-demo.mjs` must first be pointed at the RC5 package, which it cannot yet do.

| Part | Minutes | What runs | What is judged |
|---|---|---|---|
| 0. Baseline | 5 | Nothing. System and process inventory | Starting point for memory |
| 1. RC3, all displays | 10 | Start, playback, one arrival, exit | Control for part 2 |
| 2. RC5, all displays | 30 | The same scenes, then JWST, Juno, Parker, the first Moon flyby with an empty shader cache, Hyperion, a Uranian moon with its card, Pluto from behind if reached | Framing and size of the craft, brightness of Juno, same camera on every display, card position, long frames |
| 3. Encounter motion | 25 | Alpha Centauri, Sagittarius A*, SS 433, Comet 67P | Only if RECIPE-01 is repaired: motion continues to departure |
| 4. RC5, one display | 10 | Start, one arrival, card, exit by key | The owner chooses how to use one display |
| 5. Finale at full length | 95 | From just before the last stop, through the finale, to the next departure. May run unattended | Never yet seen in production at its real length: blank screens, displays in step, the return to Earth |
| 6. Windows itself | 10 | Real activation, preview in Settings, exit by mouse, sign-in after exit | Uses the owner's own journey, by the owner's hand |
| 7. After closing | 5 | Nothing | Memory given back, no process left |

About three hours, half of it unattended.

**Measured throughout** with `DeveloperTools/native/sample-memory.ps1` and the frame counters, at the points AGENTS.md names: before
launch, startup, steady playback, encounter preparation, arrival, shutdown, after shutdown. Installed and free memory, commit,
compression, paging, CPU and GPU memory are recorded for the system. Private, private-working and shared memory are recorded
for the Reach processes, with shared pages counted once.

**Proposed pass marks** (for the owner to confirm; the first three follow SOAK-03):

- 30 frames per second on every display outside the finale's known heavy stretch.
- No failed checkpoint, renderer replacement, lost graphics context or Reach error in the log.
- No repeated long frames. The Moon's first view may show one, up to 260 ms.
- Displays within 100 ms of each other through the finale.
- Exit on the first real input; no Reach process left after 10 seconds.
- No paging caused by Reach, and committed memory back within 0.2 GB of the baseline.
- Appearance: the owner's judgement. A measurement cannot pass it.

Images: at most one per scene, and one short clip of the finale's turn-around.

## Packaging and validation checklist

**Source and build**

- [x] Owner decisions recorded
- [x] RECIPE-01 repaired and its audit passes, or accepted in writing
- [x] Both repositories clean; exact commits written in the metadata
- [x] Public build path uses only the approved ephemeris; the guard still refuses any other
- [x] Public version, build ID, profile name and route name chosen once
- [x] Ephemeris relabelled or rebuilt; hash recorded

**Rights and contents**

- [x] `audit-package-rights.py --public` passes on the staged package
- [x] All licence texts and `provenance.json` present; GLFW notice added
- [x] Universe `NOTICE.md`: Mercury and ephemeris paragraphs updated; 13 photographs added
- [x] Map manifest: Mercury terms name the usage statement
- [x] Private `docs/` files left out; no journey or personal data in any file
- [x] README, INSTALL, BUILD_FROM_SOURCE, PRIVACY and release notes describe 2.0.0
- [x] Limitations above in the release notes
- [ ] No upstream name, logo or content beyond the licence notice

**Automated**

- [x] 259-stop production cycle on the RC4 package
- [x] The six TEST-02 tests, timing, migration, persistence, finale lifecycle and asset recovery
- [x] `audit-public-package-journeys.mjs --package <RC4>`
- [x] Universe suite; only the documented failures remain
- [x] Destination Planner accepts RC4 and the public package layout
- [x] Soak recorder: live test with RC4's web files, not fullscreen; credited time matches an independent clock
- [x] Offline run: no network request during playback
- [x] Package manifest written and checked; EXE and SCR identical

**Installer**

- [x] Installer version, file name and package folder updated from 1.2.0
- [x] Clean install, selection, preview, idle activation, restart, uninstall on Windows 11: installer steps passed on RC5; idle activation and restart on RC4 with the same program
- [x] Setup can be repeated after a cancelled or interrupted run (RC5; a cancelled first installation was tested on RC4 only)
- [x] Portable install and uninstall (RC5); missing WebView2 (RC4)
- [x] Windows 10: upgrade on the owner's computer (RC5)
- [ ] Windows 10: playback of RC5 there (clean installation is not claimed)
- [x] Upgrade from v1.2.0 (RC4): old journey files untouched, new voyage starts at Earth
- [x] Upgrade from RC3 and rollback, in a sandbox
- [x] Failed-upgrade recovery and backup clean-up scripts

**Owner**

- [ ] NATIVE-01 passed on RC5
- [ ] Overnight soak passed on the same package, byte for byte
- [x] Installer and portable ZIP hashed, `SHA256SUMS.txt` written
- [ ] Source guide tested from fresh clones of both release branches; same payload as RC4. To be repeated for RC5
- [ ] Both repositories published with matching tags
- [ ] Release created by the owner

## Owner decisions, December 21, 2026

1. **RECIPE-01:** repair all affected encounters; no further artistic change.
2. **Ephemeris:** keep it provisionally, relabelled; ask NAIF; do not publish while clearance is unresolved. (Cleared December 22.)
3. **Mercury:** keep the map for the free release, under its non-commercial terms.
4. **Finale:** included in full.
5. **Version:** 2.0.0 in public, V18 for development.
6. **v1.2.0 users:** a fresh expedition; their old data are preserved and this is documented.
