// Non-fullscreen check that the recorder understands a release package and counts its time correctly.
//   node DeveloperTools/soak/smoke/smoke.mjs <package folder> <new output folder>
// Two recordings of about a minute run together: one ends on schedule while playback goes on, one ends by a normal exit.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [pack, out] = process.argv.slice(2).map(x => resolve(x));
assert.ok(!existsSync(out), 'choose a new output folder');
const soak = resolve(import.meta.dirname, '..');
const recorder = join(soak, 'bin/Release/net10.0-windows/SoakWatch.exe');
const client = join(import.meta.dirname, 'bin/Release/net10.0-windows/SoakSmoke.exe');
const hash = f => createHash('sha256').update(readFileSync(f)).digest('hex').toUpperCase();
const release = readFileSync(join(pack, 'RELEASE-METADATA.txt'), 'utf8');
// The same test that Soak.ps1 Arm applies to an installed package.
const accepted = [...readFileSync(join(soak, 'Soak.ps1'), 'utf8').matchAll(/\$meta -notmatch '([^']+)'/g)].map(m => new RegExp(m[1], 'i'));
assert.ok(accepted.length && accepted.some(r => r.test(release)), 'Soak.ps1 would refuse this package');

async function record(name, seconds, exitAfter) {
  const dir = join(out, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'metadata.json'), JSON.stringify({ release, hours: seconds / 3600,
    executable: hash(join(pack, 'TheReachScreensaver.scr')), manifest: hash(join(pack, 'PAYLOAD-SHA256.json')),
    smoke: { dist: join(pack, 'dist'), exitAfter } }));
  const p = spawn(recorder, [dir, '1000000000', 'fixture', client], { windowsHide: true, stdio: 'ignore' });
  const code = await new Promise(done => p.on('exit', done));
  const ended = Date.now();
  writeFileSync(join(dir, 'end'), '');
  for (let i = 0; i < 100 && !existsSync(join(dir, 'client.json')); i++) await new Promise(done => setTimeout(done, 100));
  assert.equal(code, 0, readFileSync(join(dir, 'status.json'), 'utf8'));
  execFileSync(process.execPath, [join(soak, 'report.mjs'), dir], { stdio: 'pipe' });
  const summary = JSON.parse(readFileSync(join(dir, 'summary.json')));
  const own = JSON.parse(readFileSync(join(dir, 'client.json')));
  const [run] = summary.runs, [display] = summary.displays;
  // What the program itself knows: its start, and the earlier of its own exit and the end of the recording.
  const truth = (Math.min(own.end, exitAfter ? own.end : ended) - own.start) / 1000;
  return { name, clientSeconds: truth, creditedSeconds: run.verifiedSeconds, runs: summary.runs.length, ending: run.ending, exitCode: run.code ?? null,
    build: summary.build.match(/BUILD_ID: .*/)?.[0], beats: display?.beats, frames: display?.frames, fps: display?.fps?.mean, saves: summary.writes, failedSaves: summary.failedWrites,
    destination: summary.history[0]?.id, stops: summary.history[0]?.total, errors: summary.errors, renderers: summary.processes.filter(p => p.role === 'renderer' && p.kind === 'created').length,
    failures: summary.failures, missing: summary.missing, warnings: summary.warnings, verdict: summary.verdict };
}
const [scheduled, normal] = await Promise.all([record('scheduled-end', 60, 0), record('normal-exit', 60, 40)]);
const results = { package: { build: release.match(/BUILD_ID: (.*)/)?.[1].trim(), manifest: hash(join(pack, 'PAYLOAD-SHA256.json')) }, scheduled, normal };
writeFileSync(join(out, 'result.json'), JSON.stringify(results, null, 1) + '\n');
console.log(JSON.stringify(results, null, 1));
for (const r of [scheduled, normal]) {
  assert.equal(r.runs, 1);
  assert.equal(r.stops, 259);
  assert.ok(r.beats >= 5 && r.frames > 0 && r.saves > 0 && r.renderers > 0, r.name + ': telemetry from the package');
  assert.deepEqual([r.failures, r.failedSaves, r.errors], [[], 0, 0], r.name);
}
// A scheduled end credits time only up to the last sample and beat, so never more than the truth and at most two 5 s intervals less.
assert.equal(scheduled.ending, 'observation ended on schedule, screensaver still running');
assert.equal(scheduled.exitCode, null);
assert.ok(scheduled.creditedSeconds <= scheduled.clientSeconds && scheduled.clientSeconds - scheduled.creditedSeconds < 10, 'scheduled end: credited time');
assert.equal(normal.ending, 'screensaver exited on input');
assert.equal(normal.exitCode, 0);
assert.ok(Math.abs(normal.creditedSeconds - normal.clientSeconds) < 1, 'normal exit: credited time');
console.log('PASS');
