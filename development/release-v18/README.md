# Public V18 release preparation

December 21, 2026. RC4 (public version 2.0.0) is built and waits for the owner's tests. RC3 stays installed. Nothing was published.

| Document | Question it answers |
|---|---|
| [RC4.md](RC4.md) | What RC4 is, and every check with its result |
| [VM-TEST-GUIDE.md](VM-TEST-GUIDE.md) | Owner: how to test the installer |
| [NAIF-REQUEST.md](NAIF-REQUEST.md) | Owner: the letter to send |
| [RIGHTS-AUDIT.md](RIGHTS-AUDIT.md) | May every packaged file be given to the public? |
| [PUBLIC-PACKAGE.md](PUBLIC-PACKAGE.md) | Must anything private be removed, and what happens to the voyage if it is? |
| [RELEASE-READINESS.md](RELEASE-READINESS.md) | What blocks the release, the NATIVE-01 plan and the checklist |
| [rights-register.json](rights-register.json) | One entry for each group of files: status, licence, evidence, credit |
| [public-package-journeys.json](public-package-journeys.json) | Results of the saved-journey tests |

Checks (read only, or in sandbox folders):

- `python DeveloperTools/release/audit-package-rights.py [package] [--public]`
- `node DeveloperTools/release/audit-public-package-journeys.mjs [--out <file>]`
- `node DeveloperTools/release/test-public-offline.mjs --package <dir> --saves <file> --work <new dir>`
- `pwsh development/release-v18/rehearse-package.ps1 ... -Case clean|upgrade|failed|private|running`
