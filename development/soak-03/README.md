# SOAK-03: duration of a run that outlives the recorder

December 21, 2026. Session `d6634f09c7de4edb9ed08c445b3ebba7`, installed V18 Local RC3 (manifest `F1D4E9A2...`).

## Result

**PASS under the soak rules: 35,865.168 s (9.96 h) of verified continuous activity**, above the 9.5 h requirement. The
first report said INCONCLUSIVE with 0 seconds. That was a reporting fault, not a screensaver fault.

| Check, recomputed from the raw JSONL | Value |
|---|---|
| Records | 30,236, sequence unbroken, clock never backwards |
| Process | One activation, PID 11412, started 23:24:34.851 UTC |
| Resource samples | 7,164, all with the process alive, largest gap 5.0 s, last 09:22:22.276 UTC |
| Heartbeats | 7,175 / 7,175 / 7,178 on the three displays, largest gap 5.0 s, last 09:22:20.019 to 20.025 UTC |
| Frames | 1.076 million per display, counter always advancing, 30.00 FPS mean, 28.6 lowest 5 s window |
| Renderers | Same three process IDs throughout; no context loss, no hidden page |
| Checkpoints | 1,254 written, none failed, serials unbroken, largest gap 30.0 s |
| Journey | Stop 23 (Saturn Rings) to 62, 38 arrivals, never backwards |
| End | Recorder `stop` record, `active: true, timedOut: true`. **No exit record exists** |

`verify-raw.py` shares no code with the reporter; its output is `raw-verification.json`. `report.md` and `summary.json`
here are the corrected report. In `summary.json` only the verdict, `missing`, `activeSeconds`, `runs` and `incidents`
differ from the first report. All six files in the session folder are unchanged (hashes compared before and after).

## Cause

`report.mjs` took a run's length only from its `exit` record. With `-Hours`, the recorder stops while the screensaver is
still running, so there is correctly no exit and the run counted as nothing. Commit `3b26c06` had made such a stop count
as clean, but had not changed the duration. The end-of-run coverage checks also compared against the missing exit time,
so they could never fail for such a run.

## Correction

- **With an exit record:** unchanged, start to exit.
- **Without one:** credited up to the earlier of the last sample that contains the process and the last heartbeat of the
  display that went quiet first. Here that is 3.3 s before the recorder stopped.
- **Endings are named separately:** screensaver exited (on input, unconfirmed, or abnormally); observation ended on schedule
  or by the owner with the screensaver still running; telemetry interrupted, outcome unknown. No exit time or code is
  filled in; the report prints "none recorded".
- **Coverage checks now work without an exit:** late heartbeats, samples or checkpoints before the end of observation are
  reported.
- `node report.mjs <session> <folder>` writes elsewhere and only reads the session. `Soak.ps1 Report` still writes into the
  session folder and would replace the first report there.

## Tests

`DeveloperTools/soak/test-report-duration.mjs`, synthetic sessions, under a second: timed stop during a run, one display or
the process disappearing early, owner stop, normal exit, crash, truncated telemetry, a 30-minute hole, and 9.4 h of runtime.
All nine pass; eight of them fail on the previous reporter. The recorder's own fixture test (`test.mjs`) also passes.

## Limitations

- What the screensaver did after 09:22:20 UTC is not recorded. This session says nothing about exit on input.
- One activation, 39 of 259 stops visited (a 40th, Ross 248, was being approached), no finale and no return to Earth.
- `Windows secure-resume flag was not set at activation` remains as a warning; it is a Windows setting, not a fault.
- Private memory's hourly median rose from 2,325 to 2,787 MiB over seven hours, then fell to about 2,130 MiB after a drop at
  06:37 UTC and stayed flat. No sustained growth, but one night does not rule out a slow leak.
- 27 long frames over all displays; the longest frame interval was 186 ms.
- The recorder counts completed render iterations, not displayed pixels. Black screens, corruption and alignment need the
  owner's eyes. NATIVE-01 is still pending.
