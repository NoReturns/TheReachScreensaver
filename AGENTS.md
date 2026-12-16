# The Reach Screensaver - agent guidance

This repository owns the Windows host, WebView2 integration, screensaver
modes, settings, reset handling, installation, and packaging. The sibling
Universe repository supplies the Reach web bundle and its voyage state.
Read the relevant code and BUILD_FROM_SOURCE.md before editing.

Reach development is independent. Use independent astronomical research and original
implementations. Do not audit, compare against, or synchronize with the historical
upstream project. Do not import upstream code, shaders, assets, catalogue entries,
designs, or other content. Preserve historical licensing obligations, attribution,
and repository ancestry. Existing historical references document provenance.

**Permanent design principle**

> The Reach presents an observational reconstruction of the universe as known from Earth. Destinations outside the Solar System retain fixed astronomical navigation anchors and their observed historical appearance. Local encounter animations are permitted, but speculative evolutionary advancement, cosmological drift and distance-dependent aging are prohibited. Scientific navigation geometry must remain independent of artistic presentation.

Keep changes focused and maintainable. Inspect Git status first, preserve
unrelated work, and make sensible decisions within the requested scope.
Use existing utilities where they fit; justify a different approach when it
improves the result. Investigate problems, challenge weak approaches, and
make routine decisions within the approved scope without unnecessary
permission requests.

Treat saved journeys, WebView2 profiles, settings, imagery caches, Windows
screensaver selection, and deployment backups as owner data. For changes to
contracts shared with Universe, check both repositories, including the
current checkpoint writer, migration behavior, and host reset confirmation
when relevant. If Universe is unavailable, report that limitation rather
than claiming compatibility. Test such changes with isolated fixtures; do
not use the owner's production journey as a test fixture.

Preserve fullscreen, Settings, and embedded preview behavior, including
native input exit and the isolation of preview from fullscreen progress.
For display changes, check one monitor and panoramic displays. Keep the
packaged web bundle usable offline and preserve required licenses and
attribution. Use packaging/INSTALL.md and packaging/ATTRIBUTION.md for
procedures and inventory.

Run focused validation suited to the change. Native build, reset/display
fixtures, and packaging script tests cover different risks; use only the
relevant ones unless broader validation is justified. Inspect Windows or
browser presentation when appearance is an acceptance criterion. Automated
checks do not establish owner visual acceptance.

Fullscreen testing policy. Native fullscreen sessions take over the owner's
computer, so headless rendering and automated validation are the default.
Native fullscreen validation needs the owner's explicit authorization for that
testing session. Desktop inactivity alone is not authorization. Plan native
validation as one consolidated batch wherever practical. Do not automatically
retry an interrupted or unsuccessful fullscreen run. Do not launch over games,
fullscreen applications or other owner activity. Do not terminate applications
or ordinary production screensaver sessions to obtain desktop access. Do not
change Windows screensaver settings to make testing easier. Use targeted
regression checks while iterating, and complete regression runs at meaningful
acceptance milestones. This policy governs development tools and agents; it does
not change ordinary Windows screensaver activation or production behavior.

## Ordinary-workload memory and performance acceptance

Use the owner's ordinary application-heavy desktop as the primary acceptance
environment. Capture a system-wide baseline and application/process inventory,
including relevant resource use, before launching any candidate. Record installed
and available physical RAM, committed memory and commit limit, memory compression,
paging activity and pressure, CPU utilization, dedicated and shared GPU memory,
and GPU utilization.

Identify the complete Reach process tree, including WebView2 browser, renderer and
associated GPU processes. Record private committed memory, private working sets,
shared working sets and system-wide memory separately. Account for physically
shared pages once. Establish whether initialization allocates the 83.7 MB
coefficient buffer per display or shares it across views. Measure transient
loading and validation allocations separately from steady-state residency.

Capture matched pre-launch, startup, steady playback, encounter preparation,
arrival, shutdown and post-shutdown samples for control and candidate. Match
workloads, measure background drift and repeat samples where needed. Report
absolute system consumption separately from incremental Reach consumption and
judge acceptance using measured memory pressure and paging behavior.

Do not close owner applications, terminate background processes, clear caches,
force system-wide memory reclamation, reboot or modify Windows settings for this
testing. A clean-desktop benchmark requires separate owner authorization and
cannot replace the ordinary-workload acceptance case.

## Loading and preparation policy

The owner prefers smooth ongoing rendering to fast initial startup (recorded at
the Remediation 04 Stage 03 closeout, 2026-12-10):

- Initial startup latency is secondary to smooth ongoing rendering. A loading
  screen or a blank screensaver start of several seconds is acceptable, as
  Your Eyes in Space already does with its initial loading screen.
- The Reach may prepare required resources before revealing its initial
  scene. Prefer that to visible rendering stalls, incomplete initial
  encounters or repeated synchronous loading during operation.
- Use departure and cruise for asynchronous preparation. Keep normal arrival,
  observation and departure smooth.
- Do not sacrifice ongoing rendering continuity merely to reduce initial
  startup latency.
- Loading and preparation must not corrupt journey state or introduce another
  timing authority. Any initial preparation wait must be bounded and
  recoverable.

## Dynamic encounter presentation principle

**Permanent design principle** (owner clarification recorded at Remediation 04
Stage 04B-1, 2026-12-10):

- The Reach is dynamic. Scientifically grounded motion, accelerated cycles,
  reconstructions, illustrative processes and supported projections are
  acceptable encounter presentation.
- Distinguish observed, reconstructed, modeled and illustrative motion, and
  say which on the card.
- Keep navigation geometry independent of presentation clocks. Prefer subject
  animation to arbitrary camera motion. Intentional stillness is allowed.
- Keep cards brief: one concise motion or timescale entry, reusing existing
  card fields. Do not add a HUD subsystem for it.
- Fixed navigation anchors and observed historical appearance still apply;
  speculative evolutionary advancement, cosmological drift and
  distance-dependent aging remain prohibited. Model-based projections are
  permissible in principle but need their own authorized stage.
- For visual acceptance the owner prefers the PowerShell Destination Planner.
  Provide exact isolated candidate-preview commands with revision selection
  and observation-duration overrides, and avoid excessive captures.

## Artifact retention and housekeeping

Git-ignored development and artifact trees are not recoverable from the remote.
Treat local evidence as authoritative only while it still exists on disk.

At every substantial implementation closeout, complete an artifact-retention
check before considering cleanup:

- Record one canonical accepted build per meaningful acceptance checkpoint
  (`artifacts/<stage>/host` or a documented successor), with checksum when the
  closeout requires it. Additional host trees need a documented purpose.
- Keep a purposeful, limited set of acceptance images and, where animation
  matters, one representative motion clip at canonical settings.
- Retain machine-readable measurements, validation receipts, and scientific
  provenance in Git or in explicitly named local evidence paths cited by the
  closeout.
- Name superseded builds and disposable intermediates. Verify script, manifest,
  JSON, and closeout dependencies before any path becomes cleanup-eligible.
- Do not duplicate native host payloads without a documented reason.
- Do not let disposable development profiles, raw frame ladders, or scratch
  `runs/run-*` trees accumulate without documented purpose.

Minimize generated evidence at creation time; do not rely on later bulk
cleanup as the primary control.

Never delete protected owner state, rollback archives, installed payloads,
scientific inputs, or unique acceptance evidence. Permanent deletion of
existing development artifacts requires explicit owner authorization and exact
literal paths (no wildcards).

Only the human owner may write to a remote. Agents must never run `git push`,
`git push --tags`, remote merges, `gh release create` or upload, cloud deployment
commands, or any other remote-write action. This rule has no implied exceptions.

Agents may stage files and create local commits for authorized work in this
repository. This permission overrides any global manual-only rule for local
staging and commits. Verify the staged inventory and preserve unrelated changes.

Do not install, change Windows selection, remove backups, or reset owner data
without explicit authorization. A rehearsal or isolated fixture may proceed
within an authorized development task if it cannot affect owner state.

Report changed files, executed validation and results, remaining risks, and
unverified assumptions. Distinguish observed behavior from code findings
and inference. README.md, BUILD_FROM_SOURCE.md, and packaging/INSTALL.md
carry the detailed procedures.

## Protected state during isolated development

Treat installed assets, rollback archives and historical journey records
as immutable. Protect owner configuration and Windows settings separately.
Unauthorized changes to either group block checkpoints. Ordinary production
playback may change active checkpoints, WebView2 databases, caches, journals
and logs without blocking isolated work. Check process provenance, profile
isolation, protected paths and development markers. Use available safe
read-only evidence for journey progression. Record locks and unresolved
continuity for consolidated acceptance before promotion. Never claim
identity from incomplete evidence. Do not repeatedly scan, poll or interfere
with production to obtain matching hashes. Stop on suspected contamination,
unexpected reset, corruption, unauthorized writes or isolation failure.
