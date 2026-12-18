// Focused checks of finale R3 that need no browser: node --test test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync as read, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { CARDS, DEFAULTS, cardAt, createPath, endLog, layers, parseProfile } from './path.js';
import { bootstrap, integrate } from './integrate.mjs';
const at = f => resolve(import.meta.dirname, f), repo = at('../..'), web = resolve(repo, '../Universe');
const END = endLog(14.14, Math.tan(25 * Math.PI / 180)), path = createPath(DEFAULTS, END);

test('one distance for every moment: always outward, a finite rest, always homeward', () => {
  let last = path.at(0).log, fastest = 0, slowest = 1, jump = 0, speed = 0;
  for (let i = 1; i <= path.total * 60; i++) {
    const t = i / 60, s = path.at(t), v = (s.log - last) * 60;
    if (t <= 120) assert.ok(v >= 0, 'outward at ' + t); else if (t <= 140) assert.ok(Math.abs(v) < 1e-9); else if (t < 260) assert.ok(v <= 0, 'return at ' + t);
    if (t > 4 && t < 116) { slowest = Math.min(slowest, v); fastest = Math.max(fastest, v); }
    jump = Math.max(jump, Math.abs(v - speed)); speed = v; last = s.log;
  }
  assert.ok(slowest > .04, 'no pause on the way: at least 4% of a factor of ten each second, got ' + slowest);
  assert.ok(fastest < .9, 'fastest ' + fastest); assert.ok(jump < .02, 'no velocity jump between frames: ' + jump);
});
test('the return retraces the way out, and the journey ends where it began', () => {
  for (let t = 0; t <= 120; t += 1.7) assert.ok(Math.abs(path.at(t).log - path.at(260 - t).log) < 1e-9);
  assert.deepEqual([path.at(260).log, path.at(260).angle, path.at(9999).phase], [path.at(0).log, 0, 'complete']);
  assert.equal(path.at(130).phase, 'observation');
});
test('three independent durations and any profile id the launcher can make', () => {
  const p = createPath({ outward: 60, observation: 45, back: 200 }, END);
  assert.equal(p.total, 305); assert.equal(p.at(60).x, 1); assert.equal(p.at(105).x, 1); assert.ok(p.at(106).x < 1);
  assert.deepEqual(parseProfile('cosmic-120-20-90-x4-s30'), { outward: 120, observation: 20, back: 90, speed: 4, start: 30 });
  assert.equal(parseProfile('cmb-journey-45-100'), null);
  for (const bad of ['cosmic-10-20-120-x1-s0', 'cosmic-120-4-120-x1-s0', 'cosmic-120-20-120-x21-s0', 'cosmic-120-20-120-x1-s900']) assert.throws(() => parseProfile(bad));
});
test('layers hand over without gaps or steps, and only a full web or sky hides the application', () => {
  for (let l = -15; l < 4.8; l += .001) { const a = layers(l), b = layers(l + .001);
    for (const k in a) if (k !== 'keep') assert.ok(Math.abs(a[k] - b[k]) < .0075, k + ' at ' + l);
    assert.ok(a.keep > 0 || a.web === 1 || a.cmb > 0, 'covered at ' + l); }
  assert.equal(layers(-.4).galaxies, 0); assert.deepEqual([layers(4.6).cmb, layers(4.6).fog, layers(4.6).horizon], [1, 1, .95]);
  for (let i = 1; i < CARDS.length; i++) assert.ok(CARDS[i][0] > CARDS[i - 1][1]);
  assert.equal(cardAt(END).opacity, 1);
});
test('the accepted R2 shader, web and preserved host are unchanged', () => {
  const shader = f => { const s = read(f, 'utf8'); return s.slice(s.indexOf('fragmentShader:`'), s.indexOf('gl_FragColor=vec4(x,1.-stay);')).replace(/^\s+/gm, ''); };
  assert.ok(shader(at('sky.js')).length > 3000); assert.equal(shader(at('sky.js')), shader(at('../v18-batch11-stage04/finale/finale.js')));
  assert.equal(execFileSync('git', ['status', '--porcelain', '--', 'development/v18-batch11-stage04/finale', 'development/v18-batch11-stage04/journey'], { cwd: repo, encoding: 'utf8' }), '');
  const host = resolve(repo, 'artifacts/v18-integration/planner-host-cmb-r2-accepted-261218');
  for (const line of read(at('../v18-batch11-stage04/finale/accepted-host.sha256'), 'utf8').trim().split(/\r?\n/)) { const [, sum, file] = /^([0-9a-f]{64}) [ *](.+)$/.exec(line);
    assert.equal(createHash('sha256').update(read(resolve(host, file))).digest('hex'), sum, file); }
});
test('no destination is flown to: J0313-1806 plays no part, and stays in the 259-stop route', () => {
  const code = integrate(read(resolve(web, 'src/main.ts'), 'utf8'));
  assert.match(code, /else if \(this\.finale\) \{\n\s+this\.finale\.move\(this\);/);
  assert.match(bootstrap(1), /reachTestTo=?:?1/); assert.doesNotMatch(bootstrap(1) + read(at('path.js'), 'utf8'), /j0313/i);
  const roster = JSON.parse(execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'], { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));
  assert.equal(roster.stops.length, 259); assert.equal(roster.stops.filter(s => s.id === 'l-v14-j0313').length, 1);
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: web, encoding: 'utf8' }), '', 'Universe is untouched');
});
test('uncleared WMAP assets, web data and candidate media stay out of Git', () => {
  for (const f of ['development/v18-batch11-stage04/assets/cmb-512.f16', 'development/v18-batch11-stage04/assets/web.bin', 'artifacts/v18-integration/planner-host-cmb-r3-candidate-261218/dist/cmb-journey/cmb-512.f16', 'artifacts/v18-integration/cosmic-journey/journey.mp4'])
    assert.ok(execFileSync('git', ['check-ignore', f], { cwd: repo, encoding: 'utf8' }).trim(), f);
  assert.equal(execFileSync('git', ['ls-files', '*.f16', '*web.bin'], { cwd: repo, encoding: 'utf8' }).trim(), '');
  assert.ok(!existsSync(resolve(web, 'public/cmb-journey')));
});
