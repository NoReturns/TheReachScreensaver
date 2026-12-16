# Permanent evidence-retention policy (01R)

Prevents recurrence of ~315 GiB Screensaver development+artifacts growth without compromising validation.

## Principles

1. **One canonical accepted build** per meaningful acceptance checkpoint (`artifacts/<stage>/host` or documented successor), with checksum manifest where closeouts require it.
2. **Small purposeful still set** — images/video cited in CLOSEOUT/REPORT review order only; hash-listed in validation JSON.
3. **Representative motion** where animation matters — one encoded clip per treatment at canonical settings, not every frame variant.
4. **Reproducible capture scripts** in Git (`development/v18-*/`, DeveloperTools) — regeneration path documented.
5. **Machine-readable measurements** (JSON lifecycle, timing, GPU timers) retained in Git or a single pinned run folder per stage.
6. **Concise technical + artistic records** in Git markdown closeouts.
7. **Explicit supersession** (SUPERSESSION.md pattern) when packs or treatments are retired.
8. **Rejected-treatment evidence** — keep enough to explain artistic decisions (e.g. one comparison board), not every intermediate capture.

## Cleanup eligibility (future authorized housekeeping)

| Artifact class | Eligibility point |
|---|---|
| Raw frame sequences (`runs/*/stills`, JPEG ladders) | After canonical MP4 + verify.py pass archived in stage `media/` or validation JSON references run summary only |
| Disposable browser/WebView2 profiles under `runs/run-*` | After stage closeout committed; no closeout reference to profile path |
| Duplicate `*-final2` review captures | After CLOSEOUT lists canonical filenames/hashes |
| Superseded `host` trees | After supersession record + newer host checksum accepted |
| Historical `r*-runs` scratch | After equivalent stage re-validation or owner waives forensics |

## Protected (never routine cleanup)

- Installed payloads, rollback archives, owner journeys, production browser profiles.
- `artifacts/v17.1-local-rc*`, accepted V18 `host` / `host-s2`, `baseline-s1-source`.
- Scientific input caches/manifests referenced in RIGHTS or PACK-VALIDATION until redistribution resolved or legal disposition.
- Unique acceptance evidence referenced in verification closeouts.
- `development/runs/v18-science` and pinned DESI parents until packs superseded with new manifest.

## No arbitrary media caps

Limits are **by role** (canonical vs scratch), not fixed megabyte quotas, so native and visual acceptance are not compromised.

## Per-stage closeout checklist (add to future stages)

- [ ] Canonical host path and SHA recorded
- [ ] Canonical media list with hashes
- [ ] Run folder path(s) cited OR marked disposable
- [ ] Superseded artifacts named
- [ ] Git-tracked docs sufficient to reproduce without unique owner machine state