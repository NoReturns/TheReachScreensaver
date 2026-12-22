# Public V18 release preparation

December 22, 2026. **RC5** (public version 2.0.0) is certified on Windows 11 and installed on the owner's computer, ready for the overnight soak. RC4 failed
on two installer defects and is kept as history. Nothing was published.

| Document | Question it answers |
|---|---|
| [RC5.md](RC5.md) | **The candidate:** files, changes, installation on the owner's computer, soak commands |
| [RC5-CERTIFICATION.md](RC5-CERTIFICATION.md) | Results of the Windows 11 test on RC5, and its limits |
| [RC4.md](RC4.md) | What RC4 was, and the checks of the program and web files that RC5 shares |
| [VM-TEST-GUIDE.md](VM-TEST-GUIDE.md) | Owner: how to test the installer |
| [VM-CERTIFICATION.md](VM-CERTIFICATION.md) | History: results of that test on RC4, defects and verdict |
| [NAIF-REQUEST.md](NAIF-REQUEST.md) | Technical draft of the question to NAIF. [Answered December 22: cleared](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md) |
| [RELEASE-BRANCHES.md](RELEASE-BRANCHES.md) | What the two local release branches hold, and the proof that they give RC4. Not yet updated to RC5 |
| [PUBLICATION-PROCEDURE.md](PUBLICATION-PROCEDURE.md) | Owner: every step of publishing, with commands |
| [PUBLICATION-AUDIT.md](PUBLICATION-AUDIT.md) | What GitHub shows, what both histories contain, how to publish safely |
| [RIGHTS-AUDIT.md](RIGHTS-AUDIT.md) | May every packaged file be given to the public? |
| [PUBLIC-PACKAGE.md](PUBLIC-PACKAGE.md) | Must anything private be removed, and what happens to the voyage if it is? |
| [RELEASE-READINESS.md](RELEASE-READINESS.md) | What blocks the release, the NATIVE-01 plan and the checklist |
| [rights-register.json](rights-register.json) | One entry for each group of files: status, licence, evidence, credit |
| [public-package-journeys.json](public-package-journeys.json) | Results of the saved-journey tests |

Checks (read only, or in sandbox folders):

- `python DeveloperTools/release/audit-package-rights.py [package] [--public]`
- `node DeveloperTools/release/audit-public-package-journeys.mjs [--out <file>]`
- `node DeveloperTools/release/test-public-offline.mjs --package <dir> --saves <file> --work <new dir>`
- `python development/release-v18/verify-ephemeris-pack.py <package>/dist/reach-kernel` (needs the JPL source files)
- `node DeveloperTools/soak/smoke/smoke.mjs <package> <new dir>` (opens two ordinary windows for a minute)
- `DeveloperTools/Launch-DestinationJump.ps1 -ValidateOnly -PackageRoot <package>`
- `pwsh development/release-v18/rehearse-package.ps1 ... -Case clean|upgrade|failed|private|running`
