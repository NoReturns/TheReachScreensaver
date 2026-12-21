# Build and test tools

| Tool | Purpose |
|---|---|
| `release/build-public-web.mjs`, `release/package-public.py`, `release/package-manifest.py` | Build and package a release. See [BUILD_FROM_SOURCE.md](../BUILD_FROM_SOURCE.md) |
| `release/audit-package-rights.py <package> --public` | Fails while any packaged file is not cleared for redistribution |
| `release/compare-package.py <package> <reference>` | Compares a rebuilt package with a published one |
| `release/test-release.mjs --package <package>` | Regression tests, about ten minutes. Needs `npm ci` in Universe, Microsoft Edge and the ephemeris in the package |
| `release/test-public-offline.mjs` | Plays the packaged web files in headless Edge with the network blocked |

The tests use synthetic journeys in memory. They never read your own journey or settings.

One Universe test is expected to fail: `test-reach-cinematic.mjs` finds less sky movement in long cruises than it asks for.
That is a known, accepted change of the camera.
