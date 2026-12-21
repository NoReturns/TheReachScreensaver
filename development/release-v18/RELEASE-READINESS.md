# V18 public release readiness

December 21, 2026. Baseline: V18 Local RC3, manifest `F1D4E9A2...`, installed and accepted for endurance (SOAK-03, 9.96 h).

**Not ready.** RC3 itself should not be published: it is a private build. The public release needs a new candidate, called RC4
here, that carries the decisions below.

## Genuine blockers

| ID | Why it blocks | Who | Next step |
|---|---|---|---|
| **RECIPE-01** | In 138 of 139 encounters V18 shows the older, still version: after the opening, nothing moves for a median of 7.3 minutes. V17.1 kept moving. It contradicts the recorded policy ([TEST-02](../test-02/README.md#recipe-01-v18-shows-the-older-recipe-revisions)) | Owner | Repair (recommended), or accept the still version in writing |
| **RIGHTS-02**, ephemeris | The pack cannot ship until someone accepts a reading of NAIF's rules or it is rebuilt ([options](PUBLIC-PACKAGE.md#ephemeris-options)) | Owner | Option A recommended |
| **PUBLIC-BUILD-01** | No script can build a public V18 package ([work needed](PUBLIC-PACKAGE.md#public-build-work-needed)) | Agent, after approval | Build path, identity, packaging script, documents |
| **NATIVE-01** | V18 production has never been checked by eye in fullscreen on the owner's displays | Owner session | Run once, on RC4 (plan below) |
| **Endurance of RC4** | SOAK-03 measured RC3. If RECIPE-01 is repaired, RC4 draws moving scenes where RC3 drew still ones | Owner overnight | One soak on the final package |
| **Clean install and v1.2.0 upgrade** | Rehearsed only for private builds, in sandbox folders | Owner, on a second computer or virtual machine | After RC4 |

RIGHTS-01 (Mercury) is **answered**: the map may ship in a free release with its credit. It needs only the owner's confirmation. It
would block a paid or commercial edition.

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
- A v1.2.0 journey is not carried over, unless the owner asks for a migration.

## After the release

Star surfaces (STAR-11A and B), New Horizons model, label translations, preparing the Moon ahead of time, launcher without
self-extraction, removal of the older finale flow, cruise camera drift (TEST-07), finale refinement and pacing. Also retiring the
obsolete tests named in [TEST-02](../test-02/README.md).

## Closed since RC3

- **SOAK-03:** PASS. Limits: 39 of 259 stops, no finale, no exit observed.
- **TEST-02:** all six tests pass on V18, with nothing loosened (`4ae24e0`).
- **STAR-11:** audit only. No defect; nothing was changed.
- **RIGHTS-01:** policy found and read. Missing photograph credits found and corrected for the next package.
- **LIC-WMAP:** the "outstanding" wording in the RC2 and RC3 records was out of date.

## Order of work

1. Owner decisions (below).
2. RECIPE-01 repair, if approved, with its audit turned into a passing test.
3. Public build path and identity; public documents. Build RC4.
4. Automated checks: the first two sections of the checklist.
5. NATIVE-01 on RC4, one session.
6. Overnight soak on RC4.
7. Clean install and upgrade on another computer.
8. Owner publishes. Agents never push, tag or upload.

Running NATIVE-01 on RC3 first would mean doing it twice.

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

- [ ] Owner decisions recorded
- [ ] RECIPE-01 repaired and its audit passes, or accepted in writing
- [ ] Both repositories clean; exact commits written in the metadata
- [ ] Public build path uses only the approved ephemeris; the guard still refuses any other
- [ ] Public version, build ID, profile name and route name chosen once
- [ ] Ephemeris relabelled or rebuilt; hash recorded

**Rights and contents**

- [ ] `audit-package-rights.py --public` passes on the staged package
- [ ] All licence texts and `provenance.json` present; GLFW notice added
- [ ] Universe `NOTICE.md`: Mercury and ephemeris paragraphs updated; 13 photographs added
- [ ] Map manifest: Mercury terms name the usage statement
- [ ] Private `docs/` files left out; no personal path, name or journey in any file
- [ ] README, INSTALL, BUILD_FROM_SOURCE, PRIVACY and release notes describe V18 (they describe v1.2.0)
- [ ] Limitations above in the release notes
- [ ] No upstream name, logo or content beyond the licence notice

**Automated**

- [ ] 259-stop production cycle on the RC4 package
- [ ] The six TEST-02 tests, timing, migration, persistence, finale lifecycle and asset recovery
- [ ] `audit-public-package-journeys.mjs --package <RC4>`
- [ ] Universe suite; only the documented failures remain
- [ ] Destination Planner validation
- [ ] Offline run: no network request during playback
- [ ] Package manifest written and checked; EXE and SCR identical

**Installer**

- [ ] Installer version, file name and package folder updated from 1.2.0
- [ ] Clean install, selection, preview, uninstall on Windows 11 and Windows 10
- [ ] Upgrade from v1.2.0: old journey files untouched, new voyage starts at Earth
- [ ] Upgrade from RC3 and rollback, in a sandbox
- [ ] Failed-upgrade recovery and backup clean-up scripts

**Owner**

- [ ] NATIVE-01 passed on RC4
- [ ] Overnight soak passed on the same package, byte for byte
- [ ] Installer and portable ZIP hashed, `SHA256SUMS.txt` written
- [ ] Both repositories published with matching tags, and the source guide tested from a fresh clone
- [ ] Release created by the owner

## Decisions for the owner

1. **RECIPE-01:** repair before release? Recommended: yes.
2. **Ephemeris:** accept the rules as covering it and relabel (recommended), or rebuild from JPL's public-domain copies?
3. **Mercury:** keep the accepted map for a free release (recommended), or replace it with the USGS public-domain mosaic?
4. **Finale:** include it in the public package? Recommended: yes. Its rights are clear.
5. **Public build:** approve the work and choose the version number. Earlier records call this release 2.0.
6. **v1.2.0 users:** start a new voyage with a note in the release notes (recommended), or build a migration?

Decisions 1 to 6 allow RC4 to be built. They do not authorize a fullscreen session, an installation or a publication.
