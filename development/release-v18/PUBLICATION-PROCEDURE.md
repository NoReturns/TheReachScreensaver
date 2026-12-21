# Publishing 2.0.0: owner's procedure

For the owner. Agents never push, tag, merge or upload. **Do not start step 4 before every gate below is met.** Nothing here
rewrites history or needs a forced push. If a command reports something other than what is written, stop there.

## What is ready

| | Screensaver | Universe |
|---|---|---|
| Local branch | `release/2.0.0` | `release/2.0.0` |
| Based on | public `main`, `4596b71` | public `main`, `04897ea` |
| Tip | `c87752c`, two commits | `df0ebdf`, one commit |
| Checkout to look at | `artifacts/release-2.0.0/Screensaver` | `artifacts/release-2.0.0/Universe` |
| Tag to create | `v2.0.0` | `reach-v2.0.0` |

What was put in, left out and tested: [RELEASE-BRANCHES.md](RELEASE-BRANCHES.md).

## Gates

- [ ] **NAIF has cleared the ephemeris** (RIGHTS-02). This also covers the source: Universe holds a small table made from a NAIF file.
- [ ] VM test passed, NATIVE-01 passed, overnight soak passed, all on RC4 (`41718bea...` for Setup, `33c785e8...` for the ZIP).
- [ ] You have looked through both release branches.

**If NAIF asks for different wording, credit or data inside the package, RC4 cannot be published.** A new candidate with new
hashes is needed, and the tests that its changes touch must be repeated.

## 1. Back up

Copy both histories and the release files to another drive. Replace `E:\ReachBackup`:

```powershell
New-Item -ItemType Directory -Force E:\ReachBackup | Out-Null
git -C C:\Storage\Screensaver bundle create E:\ReachBackup\Screensaver.bundle --branches --tags --remotes
git -C C:\Storage\Universe bundle create E:\ReachBackup\Universe.bundle --branches --tags --remotes
git bundle verify E:\ReachBackup\Screensaver.bundle
git bundle verify E:\ReachBackup\Universe.bundle
Copy-Item C:\Storage\Screensaver\artifacts\v2.0.0-rc4 E:\ReachBackup\v2.0.0-rc4 -Recurse
```

## 2. Record the clearance

In `development/release-v18/rights-register.json`, on **both** the development branch and `release/2.0.0`, change the `ephemeris`
entry from `unresolved` to `cleared`, and put NAIF's answer and its date in the notes. An agent can prepare this as one more local commit.
The file is not packaged, so RC4 does not change. Then, in `artifacts/release-2.0.0/Screensaver`:

```powershell
python DeveloperTools\release\audit-package-rights.py C:\Storage\Screensaver\artifacts\v2.0.0-rc4\TheReachScreensaver-2.0.0-win-x64 --public
```

It must end with `PASS`. Until this is done it fails, on purpose. Never edit the script to get past it.

## 3. Prove the final commits

Use a new folder **without your name in its path**, because a program contains the path it was built in. This takes about
fifteen minutes, most of it tests.

```powershell
New-Item -ItemType Directory C:\ReachBuild | Out-Null
git clone --no-local --single-branch --branch release/2.0.0 C:\Storage\Screensaver C:\ReachBuild\Screensaver
git clone --no-local --single-branch --branch release/2.0.0 C:\Storage\Universe C:\ReachBuild\Universe
Set-Location C:\ReachBuild\Screensaver
$rc4 = 'C:\Storage\Screensaver\artifacts\v2.0.0-rc4\TheReachScreensaver-2.0.0-win-x64'
npm ci --prefix ..\Universe
node DeveloperTools\release\build-public-web.mjs --version 2.0.0 --data $rc4\dist --out artifacts\v2.0.0\web-dist
dotnet publish .\TheReachScreensaver.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o artifacts\v2.0.0\publish
python DeveloperTools\release\package-public.py artifacts\v2.0.0 --version 2.0.0
python DeveloperTools\release\compare-package.py artifacts\v2.0.0\TheReachScreensaver-2.0.0-win-x64 $rc4 --program
node DeveloperTools\release\test-release.mjs --package $rc4
```

Expect from the comparison: program `199850CE...`, manifest `20E10145...`, `PASS`. Expect from the tests: 0 unexpected failures.
**The package made here is only for comparison. Publish the RC4 files, not these.**

## 4. Push the source: Universe first

Check that the public `main` has not moved. Both `merge-base` lines must print `True`:

```powershell
git -C C:\Storage\Universe fetch origin
git -C C:\Storage\Screensaver fetch origin
git -C C:\Storage\Universe merge-base --is-ancestor origin/main release/2.0.0; $?
git -C C:\Storage\Screensaver merge-base --is-ancestor origin/main release/2.0.0; $?
```

Push each branch by name. This moves the public `main` forward by the release commits, without a merge. The dry run shows it first:

```powershell
git -C C:\Storage\Universe push --dry-run origin release/2.0.0:main
git -C C:\Storage\Universe push origin release/2.0.0:main
git -C C:\Storage\Screensaver push --dry-run origin release/2.0.0:main
git -C C:\Storage\Screensaver push origin release/2.0.0:main
```

- **Never** use `--force`, `--mirror`, `--all` or `--tags`. They would publish development branches, a private tag or hidden
  snapshots of other tools.
- Do not push from your local `main` branches. Universe's has gone a different way from the public one.
- Do not push the `dev/...` branches, unless you want the newer development records to be public.

On GitHub, wait until the **Actions** page shows a green build for both repositories. They need no ephemeris.

## 5. Tag

```powershell
git -C C:\Storage\Universe tag -a reach-v2.0.0 release/2.0.0 -m "The Reach v2.0.0"
git -C C:\Storage\Universe push origin reach-v2.0.0
git -C C:\Storage\Screensaver tag -a v2.0.0 release/2.0.0 -m "The Reach Screensaver v2.0.0"
git -C C:\Storage\Screensaver push origin v2.0.0
```

## 6. Create the release

1. Check the three files once more. Both lines must say `True`:

   ```powershell
   Set-Location C:\Storage\Screensaver\artifacts\v2.0.0-rc4
   (Get-FileHash TheReachScreensaver-2.0.0-Setup.exe).Hash -eq '41718bea5bf603acd1073a3df14a7d599f6fb94cbd4cf46b8424563dea7d4158'
   (Get-FileHash TheReachScreensaver-2.0.0-win-x64.zip).Hash -eq '33c785e8bb2feace8757a96f03f2c4c0460181355f4b7eea4deaf3e19f6cef13'
   ```

2. On GitHub, TheReachScreensaver, **Releases**, **Draft a new release**. Choose the existing tag `v2.0.0`. Title: *The Reach
   Screensaver v2.0.0*.
3. Text: `Docs/Releases/v2.0.0.md`. Links that start with `../../` do not work there; make them full GitHub links. Add:
   - what was tested, for example *Tested on Windows 11. Upgrade and playback tested on Windows 10 22H2; clean installation on
     Windows 10 not tested.* Write only what really was.
   - *The package names development commits. See Docs/Releases/v2.0.0-source.md for the matching public source.*
4. Upload Setup, the ZIP and `SHA256SUMS.txt`. Nothing else from that folder. **Save draft.**
5. Read the draft again, then **Publish release** and leave *Set as the latest release* ticked.

## 7. Check what the public sees

- Download Setup and the ZIP in a private browser window and compare their hashes with `SHA256SUMS.txt`.
- Look at both repositories' front pages: README, licence, no `development/` captures.
- Do step 3 once more from the two GitHub addresses and tags, using the downloaded ZIP as `$rc4`. That is the path other people will take.

## If something is wrong

| When | Do |
|---|---|
| Before step 4 | Nothing is public. Correct it locally |
| After pushing, before the release | Add a correcting commit and push it. Do not force |
| After the release | Edit the release and set it back to draft or pre-release; v1.2.0 becomes the latest again. Never replace a file under the same version: publish 2.0.1 |
| Something private was pushed | Remove or change it at once, then ask GitHub support to clear its cache. Assume it was copied |
