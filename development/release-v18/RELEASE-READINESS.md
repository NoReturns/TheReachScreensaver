# V18 public release readiness

December 21, 2026. Candidate: **V18 RC4, public version 2.0.0**, in `artifacts/v2.0.0-rc4`. **Not certified: the
Windows 11 test found two blocking installer defects, so a new candidate is needed** ([record](VM-CERTIFICATION.md)). The program itself
passed. What was checked before: [RC4.md](RC4.md). The RC4 files and hashes are unchanged since they were built.

## What still blocks publication

| ID | Why it blocks | Who | Next step |
|---|---|---|---|
| **RIGHTS-02**, ephemeris | Redistribution is not cleared | Owner | Send the [NAIF request](NAIF-REQUEST.md). `audit-package-rights.py --public` fails until this is settled |
| **INSTALL-03** | After a cancelled upgrade, Setup refuses to run again | Agent, once approved | Repair in a new candidate, then repeat the [VM test](VM-CERTIFICATION.md#next) |
| **INSTALL-01**, reopened | Setup can install over a running Reach | Agent, once approved | Same candidate |
| **NATIVE-01** | V18 has never been checked by eye in fullscreen on the owner's displays | Owner session | Plan below, on RC4 |
| **Endurance of RC4** | SOAK-03 measured RC3. RC4 draws moving scenes where RC3 drew still ones | Owner overnight | One soak on the same package |
| **Source publication** | Local branches `release/2.0.0` are ready and [reproduce RC4](RELEASE-BRANCHES.md). Not pushed | Owner | Inspect them. Publish only by the [procedure](PUBLICATION-PROCEDURE.md), after NAIF's answer |

NATIVE-01 and the soak should use the new candidate. They need it installed on the main computer, which needs its own approval.

## Failed tests: one decision each

| Test | Why it fails | Decision | Blocks the release? |
|---|---|---|---|
| **TEST-08**, `--reach-journey-reset-self-test` in the program | It looked for the V17 request file and a V17 journey. The reset itself is right | **Repaired** in source and passing against RC4's web files. RC4's own program still contains the old test. It is a developer command with no button, so RC4 stays the candidate | No |
| **TEST-07**, `test-reach-cinematic` (Universe) | In a 900 s cruise to Neptune the sky turns 0.26 degrees in one 30 s window; the test wants 0.5. Caused by the camera alignment the owner accepted | **Keep it failing, on purpose.** It describes a real change. After the release: either restore some drift, or accept the figure in writing and change the test | No, accepted limitation |
| `test-reach-cosmic-scale-lifecycle` (Universe) | Runs the older finale flow, which production never enters | **Retire it together with that flow**, after the release. The shipped finale has its own test, which passes | No |
| `test-reach-lens-pilot` (Universe) | Needs recordings from a finished V17 stage that no longer exist | **Retire after the release.** It cannot run, so it says nothing about RC4 | No |
| `audit-package-rights.py --public` | Three ephemeris files are not cleared | **Must pass.** RIGHTS-02 | **Yes** |

The three Universe tests were run again after the review and fail for exactly these reasons.

## Windows 10

The owner's main computer runs **Windows 10 Home 22H2 (build 19045)**; the virtual machine runs Windows 11.

- **Already shown on Windows 10:** RC3 installed with the package scripts, activated by Windows, on three displays, and the
  ten-hour soak. The RC4 program and web files also passed their automatic checks there.
- **Will be shown by RC4 on that computer:** Setup as an upgrade, selection, idle activation, NATIVE-01 and the soak.
- **Not covered:** a first installation and an uninstall on a clean Windows 10, and Windows 10 without WebView2.

**Decision for 2.0.0:** list Windows 11 as supported once the VM test passes. Keep the README's present wording for Windows 10,
"intended", which is true and is already inside RC4. After NATIVE-01 and the soak, the release notes on GitHub may add "upgrade and
playback tested on Windows 10 22H2; clean installation not tested". Full Windows 10 certification needs a clean Windows 10 virtual
machine and parts A, C and D of the [VM guide](VM-TEST-GUIDE.md). It is not required for this release unless the owner wants to
claim it.

One detail for the main computer: it holds RC3's files while Windows still lists version 1.2.0, because RC3 was put in place by
script. RC4's Setup corrects the entry to 2.0.0. A rollback to RC3 would leave it at 2.0.0. The files, not that entry, say what is
installed.

## Known and not blocking

- **INSTALL-02:** after a rollback Windows still shows the newer version number. In the [backlog](../REACH-DEVELOPMENT-ROADMAP.md).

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

- **TEST-08, PLANNER-01**, and the recorder check: see [RC4.md](RC4.md#checks-after-the-owners-review).
- **RECIPE-01:** repaired in Universe `98678d3`. All 139 encounters use the accepted revisions; saved RC3 journeys continue.
- **RIGHTS-01, Mercury:** owner confirmed the free, non-commercial use.
- **PUBLIC-BUILD-01:** the v1.2.0 process, extended. See `BUILD_FROM_SOURCE.md`.
- **INSTALL-01:** Setup did not notice a running screensaver, because Windows starts it as `THEREA~1.SCR`. Fixed for that name only (`c6b7602`); reopened by the VM test.
- **SOAK-03:** PASS. Limits: 39 of 259 stops, no finale, no exit observed.
- **TEST-02:** all six tests pass on V18, with nothing loosened (`4ae24e0`).
- **STAR-11:** audit only. No defect; nothing was changed.
- **RIGHTS-01:** policy found and read. Missing photograph credits found and corrected for the next package.
- **LIC-WMAP:** the "outstanding" wording in the RC2 and RC3 records was out of date.

## Order of work

1. Send the NAIF request, and build the repaired candidate. They do not depend on each other.
2. If its VM test passes and the owner approves: install it on the main computer, with RC3 kept as the way back.
3. NATIVE-01, then an overnight soak, on that same package.
4. When the ephemeris is cleared, record it and rerun the rights check. The package does not change.
5. The owner publishes. Agents never push, tag or upload.

## NATIVE-01: one consolidated session

**Not started. It needs the owner's authorization for that session, given in words on the day.** An idle desktop is not
authorization. One attempt; no automatic retry; stop at the owner's first input. Nothing is launched over a game or another
fullscreen program, no Windows setting is changed and no owner program is closed.

**Preparation, without fullscreen:** verify the RC4 manifest; run `fullscreen-check.ps1 -SelfTest` and `-Preflight`; prepare
synthetic journeys just before each scene in isolated profiles. The planner cannot show the integrated finale, so
`launch-finale-04-owner-demo.mjs` must first be pointed at the RC4 package, which it cannot yet do.

| Part | Minutes | What runs | What is judged |
|---|---|---|---|
| 0. Baseline | 5 | Nothing. System and process inventory | Starting point for memory |
| 1. RC3, all displays | 10 | Start, playback, one arrival, exit | Control for part 2 |
| 2. RC4, all displays | 30 | The same scenes, then JWST, Juno, Parker, the first Moon flyby with an empty shader cache, Hyperion, a Uranian moon with its card, Pluto from behind if reached | Framing and size of the craft, brightness of Juno, same camera on every display, card position, long frames |
| 3. Encounter motion | 25 | Alpha Centauri, Sagittarius A*, SS 433, Comet 67P | Only if RECIPE-01 is repaired: motion continues to departure |
| 4. RC4, one display | 10 | Start, one arrival, card, exit by key | The owner chooses how to use one display |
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

- [ ] `audit-package-rights.py --public` passes on the staged package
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
- [ ] Clean install, selection, preview, idle activation, restart, uninstall on Windows 11: passed on RC4 except A4; repeat on the new candidate
- [ ] Setup can be repeated after a cancelled or interrupted run: failed on RC4 (INSTALL-03, INSTALL-04)
- [x] Portable install and uninstall; missing WebView2 (RC4)
- [ ] Windows 10: upgrade and playback on the owner's computer (clean installation is not claimed)
- [x] Upgrade from v1.2.0 (RC4): old journey files untouched, new voyage starts at Earth
- [x] Upgrade from RC3 and rollback, in a sandbox
- [x] Failed-upgrade recovery and backup clean-up scripts

**Owner**

- [ ] NATIVE-01 passed on RC4
- [ ] Overnight soak passed on the same package, byte for byte
- [x] Installer and portable ZIP hashed, `SHA256SUMS.txt` written
- [x] Source guide tested from fresh clones of both release branches; same payload as RC4
- [ ] Both repositories published with matching tags
- [ ] Release created by the owner

## Owner decisions, December 21, 2026

1. **RECIPE-01:** repair all affected encounters; no further artistic change.
2. **Ephemeris:** keep it provisionally, relabelled; ask NAIF; do not publish while clearance is unresolved.
3. **Mercury:** keep the map for the free release, under its non-commercial terms.
4. **Finale:** included in full.
5. **Version:** 2.0.0 in public, V18 for development.
6. **v1.2.0 users:** a fresh expedition; their old data are preserved and this is documented.
