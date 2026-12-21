# Public V18 release preparation

December 21, 2026. RC3 is the accepted local endurance baseline. Visual work is frozen. Nothing here was installed, published
or removed, and no asset was replaced.

| Document | Question it answers |
|---|---|
| [RIGHTS-AUDIT.md](RIGHTS-AUDIT.md) | May every packaged file be given to the public? |
| [PUBLIC-PACKAGE.md](PUBLIC-PACKAGE.md) | Must anything private be removed, and what happens to the voyage if it is? |
| [RELEASE-READINESS.md](RELEASE-READINESS.md) | What blocks the release, the NATIVE-01 plan and the checklist |
| [rights-register.json](rights-register.json) | One entry for each group of files: status, licence, evidence, credit |
| [public-package-journeys.json](public-package-journeys.json) | Results of the saved-journey tests |

Checks (both read only):

- `python DeveloperTools/release/audit-package-rights.py [package] [--public]`
- `node DeveloperTools/release/audit-public-package-journeys.mjs [--out <file>]`
