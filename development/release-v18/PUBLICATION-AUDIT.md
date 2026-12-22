# GitHub publication audit

December 21, 2026. Read only. Nothing was deleted, rewritten, pushed, tagged or published. Scope: every commit, file version and commit
message reachable from the branches, remote branches and tags of both repositories, and what GitHub shows today
(`git ls-remote` and its public API).

## Result

**No credential, private key, token or private email address was found in any version of any file or commit message.** Nothing found
forces a rewrite of history. The recommendation is a clean release commit on `main`, with the development history kept as it is.

**What you may not expect: much of the development history is already public.** Both repositories are public, and both development
branches were pushed on December 16. They contain about 1,850 of the 2,030 development file versions now on the Screensaver branch.
Leaving those files out of the release keeps the release tidy. It does not make them private.

| | Screensaver (`TheReachScreensaver`) | Universe (`youreyesinspace`) |
|---|---|---|
| Public `main` | 101 files, 2 MB, no development files | 764 files, 180 MB |
| Public development branch | to `b3298de`, December 16 | to `47005ea`, December 16 |
| Not yet pushed, at `d30bb0a` and `9814929` | 61 commits, 9 MB | 28 commits, 23 MB |
| All file versions | 3,230, 342 MB | 2,707, 404 MB |
| Release | v1.2.0 with three files | none |

## Findings

| Looked for | Found | Assessment |
|---|---|---|
| Passwords, API keys, tokens, private keys | None | Clear |
| Owner's private email | None | Clear. Commits carry the public project address, as `PRIVACY.md` does |
| Personal paths (`C:\Users\<name>`) | 10 Screensaver files, 9 already public. Universe: none | Shows a Windows user name only. Leave the files out of the release |
| Computer identifiers | One already public report, `REACH-V15-COLD-ENTRY-AUDIT.md` | Harmless, but not release material |
| Saved journeys, settings, logs | No journey store, settings file or Windows log. Reports describe the owner's test runs: times, destinations, distances, hardware | Personal in a mild way. `development/soak-03/summary.json` records one night minute by minute and is **not yet public** |
| Restricted scientific data | No NAIF kernel, no `positions.bin`, no CMB or finale pack | Clear. These live only in ignored `artifacts/` |
| Data derived from a NAIF kernel | Universe `ReachV18Batch2Ephemeris.json`: 125 states of Hyperion from SAT441 | **Already public since December 16.** Named in the [NAIF letter](NAIF-REQUEST.md) |
| Mercury map, non-commercial terms | Universe `public/textures/reach-mercury-messenger.jpg` | Not yet public. Allowed for the free release, with its terms in `NOTICE.md` |
| "All Rights Reserved" inside three photographs | A colour-profile maker's line in `m1.jpg`, `m16.jpg`, `crab.jpg` | Not about the pictures. Clear |
| Files over GitHub's 100 MB limit | None. Largest: the 27 MB space station model, already public and used | Clear |
| Large bulk | Screensaver `development/`: 315 MB, mostly screenshots. Universe `development/`, `validation/`, `Preview/`: 136 MB, already public | Never needed to build. Keep out of the release |
| Unneeded at the top level | `Astra.md`, `Cursor.md` (licence reports by other assistants) in Screensaver; `ChatGPT Image Oct 11, 2026...png` in Universe | Move or omit. The picture is on public `main` today |
| Inherited automation | Removed on both `main` branches | Clear |

Two local things a careless command would publish:

- **`git push --mirror` would publish hidden snapshots** that another assistant stored under `refs/codex/`. The local
  Screensaver store is 939 MB, against 342 MB for all audited history. They were not audited in detail. Ordinary pushes ignore them.
- `git push --tags` would publish the private tag `v18-cmb-journey-r1-fallback`. Push the release tag by name.

The compiled program contains source paths under `C:\Storage\Screensaver` (visible in error logs). They hold no user name.

Limits: patterns can miss a secret in an unusual form. Pictures were not read one by one. Files above 6 MB were checked by name and
size only.

## Recommended publication

**One release commit per repository on top of public `main`, matching how v1.0 to v1.2.0 look today.** Development stays on its own
branch, unrewritten.

1. **Back up first.** Make a `git bundle` of all branches and tags of both repositories on another drive, and copy the parts of
   `artifacts/` named as canonical. Git holds none of those.
2. **Build a `release/2.0.0` branch from `origin/main`** in a separate worktree, with the files of the RC4 commits (Screensaver
   `c6b7602`, Universe `9814929`) minus the list below. Universe needs this in any case: its development branch does not contain the
   public `main` commit `04897ea`.
   - Screensaver, leave out: `development/`, `Astra.md`, `Cursor.md`, and `DeveloperTools/` except the public build and check scripts
     that `BUILD_FROM_SOURCE.md` names. Keep the five records that those scripts or `ATTRIBUTION.md` refer to:
     `release-v18/rights-register.json`, `v18-licensing/REACH-LICENSING-WMAP-03-CLOSEOUT.md` and the V9, V16 and V17 destination reports.
   - Universe, leave out: `development/`, `Preview/`, `validation/`, review pages used only in development, and the ChatGPT picture.
   - Write the source commits of RC4 into the release commit message, so that the package can be traced.
3. **Prove it:** build from a fresh clone of the two release branches and compare the web files with RC4's, byte for byte. RC4 was
   built from the development checkout, so this has not been shown yet.
4. **Scan the release branches again**, then the owner pushes `main` and the one tag of each repository by name, Universe first.
5. **Do not push the 61 and 28 newer development commits**, unless you want development to remain public.

**The development branches already on GitHub** are your choice. I recommend leaving them: they hold nothing dangerous, and
v1.2.0's history leads into them. If you would rather hide them, delete the two remote branches after step 1. That removes them from
view, but copies, forks and GitHub's own cache may keep them. Purging history for a Windows user name is not worth the damage to
your record.

**If you want new development to be private and still backed up:** push it to a new private repository, and keep the public ones for
releases.

| Rejected | Why |
|---|---|
| Merge the development branch into `main` | Adds 315 MB of evidence to every download, plus the personal paths and test records |
| Rewrite history to remove files | Breaks tags, commit numbers and every record that cites them, and does not recall what is already public |
| Start new repositories | Loses the public v1.x history and the attribution chain that the licence notices rely on |

Everything in steps 2 to 4 except the push can be prepared locally on your word. RIGHTS-02 no longer blocks publication
([cleared December 22](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md)); the other gates in [readiness](RELEASE-READINESS.md) do.
