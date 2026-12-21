# Public V18 release preparation

December 21, 2026. RC4 (public version 2.0.0) failed its Windows 11 certification on two installer defects; a new candidate is needed. RC3 stays installed. Nothing was published.

| Document | Question it answers |
|---|---|
| [RC4.md](RC4.md) | What RC4 is, and every check with its result |
| [VM-TEST-GUIDE.md](VM-TEST-GUIDE.md) | Owner: how to test the installer |
| [VM-CERTIFICATION.md](VM-CERTIFICATION.md) | Results of that test on RC4, defects and verdict |
| [NAIF-REQUEST.md](NAIF-REQUEST.md) | Owner: the letter to send |
| [RELEASE-BRANCHES.md](RELEASE-BRANCHES.md) | What the two local release branches hold, and the proof that they give RC4 |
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
