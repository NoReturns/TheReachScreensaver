// Regression tests of a release checkout. Synthetic journeys only; one test opens headless Edge with its own profile.
// Usage: node DeveloperTools/release/test-release.mjs --package <package folder> [--only <text>]
// Several tests look for the ephemeris under artifacts/, so it is copied there from the package first.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { package: { type: 'string' }, only: { type: 'string' } } });
if (!values.package) throw Error('Use --package <package folder>');
const host = resolve(import.meta.dirname, '../..'), web = resolve(host, '../Universe');
const kernel = resolve(values.package, 'dist/reach-kernel'), out = join(host, 'artifacts/test-release');
mkdirSync(out, { recursive: true });
for (const place of ['v17-audit01-consolidation/final-rebuilt-kernel', 'v18-batch03/kernel', 'v18-batch03/host/dist/reach-kernel',
  'reach-soak-01/package/dist/reach-kernel']) {
  if (!existsSync(join(host, 'artifacts', place))) cpSync(kernel, join(host, 'artifacts', place), { recursive: true });
}
const batches = ['04b-3', '04c-12', '04c-15'];
const args = {
  'test-reach-alignment': [kernel], 'test-reach-binary-departure': [kernel],
  'test-reach-expedition-finale-lifecycle': ['--out', join(out, 'finale')],
  'test-reach-v18-migration-stage02a': [join(out, 'migration.json')],
  'test-reach-v18-persistence-recovery': [join(out, 'persistence.json')],
  'test-reach-v18-production-cycle': ['--package', resolve(values.package), '--out', join(out, 'cycle')],
  'test-reach-v18-transitional-lifecycle': [join(out, 'transitional.json')],
};
const known = new Map([['Universe/test-reach-cinematic', 'less sky movement in long cruises (accepted)']]);
const scripts = folder => readdirSync(folder).filter(name => /^test-.*\.mjs$/.test(name)).map(name => name.slice(0, -4));
const jobs = [
  ...scripts(join(host, 'DeveloperTools')).filter(name => name !== 'test-reach-stage04b-3')
    .map(name => ({ name: 'Screensaver/' + name, cwd: host, command: [join(host, 'DeveloperTools', name + '.mjs'), ...(args[name] ?? [])] })),
  ...batches.map(batch => ({ name: 'Screensaver/test-reach-stage04b-3 ' + batch, cwd: host,
    command: [join(host, 'DeveloperTools/test-reach-stage04b-3.mjs'), join(out, batch + '.json'), batch] })),
  ...scripts(join(web, 'scripts')).map(name => ({ name: 'Universe/' + name, cwd: web, command: [join(web, 'scripts', name + '.mjs')] })),
].filter(job => !values.only || job.name.includes(values.only));

let failed = 0;
const run = job => new Promise(done => {
  const started = Date.now(), text = [];
  const child = spawn(process.execPath, job.command, { cwd: job.cwd, windowsHide: true });
  child.stdout.on('data', data => text.push(data));
  child.stderr.on('data', data => text.push(data));
  child.on('close', code => {
    const log = Buffer.concat(text).toString();
    writeFileSync(join(out, job.name.replace(/[^\w.-]+/g, '_') + '.log'), log);
    const reason = known.get(job.name);
    if (code && !reason) failed++;
    console.log(`${code ? (reason ? 'KNOWN' : 'FAIL ') : 'pass '} ${job.name} (${Math.round((Date.now() - started) / 1000)} s)`
      + (code ? ': ' + (reason ?? (/^.*Error.*$/m.exec(log)?.[0] ?? 'exit ' + code)) : reason ? ': expected to fail, now passes' : ''));
    done();
  });
});
const queue = [...jobs];
await Promise.all(Array.from({ length: Math.min(6, Math.max(1, availableParallelism() >> 1)) }, async () => {
  while (queue.length) await run(queue.shift());
}));
console.log(`${jobs.length} tests, ${failed} unexpected failures. Logs: ${out}`);
process.exitCode = failed ? 1 : 0;
