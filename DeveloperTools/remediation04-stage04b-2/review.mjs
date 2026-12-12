// Stage 04B-2 review: headless captures, motion clips and matched performance windows of the five Stage 04B-2
// V17 layer encounters (revision 1 accepted, revision 2 candidate on channel candidate-04b-2), and an owner
// preview window (the only visible mode). Derived from remediation04-stage04b-1/review.mjs, which is unchanged;
// the performance windows here also report GPU time per frame (EXT_disjoint_timer_query_webgl2, Stage 02 probe).
//
//   node review.mjs capture <subject> [--set tour] [--direction outbound|inbound] [--revision 1|2]
//                   [--observation 360] [--size 1280x720] [--tag name]
//   node review.mjs motion <subject> --at <point> [--seconds 12] [--fps 4] [...]   (real time from a held seek)
//   node review.mjs perf <subject> [--revision 1|2] [--observation 360] [--tag name]
//                   (frame pacing in matched windows: arrival, demonstration, early and late observation, departure,
//                    plus the layer's own preparation milestones)
//   node review.mjs preview <subject> [--revision 2] [--observation 360] [--at start|<tour point>] [--direction inbound]
//                   (visible Edge window; owner invocation only)
//
// <subject>: hr8799, wr140, radcliffe, threec75, africa.
// Revisions: 1 accepted (historical, channel accepted); 2 Stage 04B-2 candidate (channel candidate-04b-2). Every run
// uses the isolated D-H timing bundle on http://reach-astronomy.example in a disposable Edge profile deleted on exit:
// nothing touches the installed screensaver, owner WebView2 data or the owner journey. A dwell needs an approved
// endpoint, so runs use the separate review route with a synthetic approval for the selected revision only.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from '../native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const edge = process.env.STAGE04A_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const probe = readFileSync(resolve(root, 'DeveloperTools/remediation04-stage02/probe.js'), 'utf8');
const defaults = JSON.parse(readFileSync(resolve(root, '../Universe/src/reach/ReachTimingDefaults.json'), 'utf8'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.ktx2': 'image/ktx2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.bin': 'application/octet-stream' };

const SUBJECTS = {
  hr8799: { id: 'l-v17-hr8799', token: 233, recipeId: 'l-v17-hr8799', demo: 48, shot: 24 },
  radcliffe: { id: 'l-v17-radcliffe', token: 239, recipeId: 'l-v17-radcliffe', demo: 56, shot: 28 },
  wr140: { id: 'l-v17-wr140', token: 241, recipeId: 'l-v17-wr140', demo: 48, shot: 24 },
  africa: { id: 'l-v17-africa', token: 246, recipeId: 'l-v17-africa', demo: 58, shot: 29 },
  threec75: { id: 'l-v17-threec75', token: 247, recipeId: 'l-v17-threec75', demo: 54, shot: 27 },
};
const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const batch = option('batch', '04b-2');
if (!['04b-2', '04b-3', '04b-4', '04b-5', '04c-1', '04c-2', '04c-3', '04c-4', '04c-5', '04c-6', '04c-7', '04c-8', '04c-9', '04c-10', '04c-11', '04c-12', '04c-13', '04c-14', '04c-15', '04c-16', '04c-17', '04c-18', '04c-19', '04c-20', '04c-21', '04c-22', '04c-23', '04c-24', '04c-25'].includes(batch)) throw new Error('Unknown --batch');
const dated = batch === '04b-3';
const periodic = batch === '04b-4';
const specialized = batch === '04b-5';
const secondCameraBatch = batch === '04c-2';
const thirdCameraBatch = batch === '04c-3';
const fourthCameraBatch = batch === '04c-4';
const v13LandmarkBatch = batch === '04c-6';
const finalBatch = batch === '04c-25';
const scaleBatch = batch === '04c-24';
const fieldBatch = batch === '04c-23';
const oneSided = batch === '04c-22';
const sharedShots = batch === '04c-21' || oneSided || fieldBatch || scaleBatch || finalBatch;
const v13Stage4Batch = batch === '04c-20';
const v15Batch = batch === '04c-19';
const fineBatch = batch === '04c-18';
const legacyBatch = batch === '04c-17';
const stage3Batch = batch === '04c-16';
const galaxyBatch = batch === '04c-15';
const observingBatch = batch === '04c-14';
const lensBatch = batch === '04c-13';
const radioBatch = batch === '04c-12';
const gasBatch = batch === '04c-11';
const morphologyBatch = batch === '04c-10';
const spectralBatch = batch === '04c-9';
const bandBatch = batch === '04c-8' || spectralBatch || morphologyBatch || gasBatch || radioBatch || lensBatch || observingBatch || galaxyBatch || stage3Batch || legacyBatch || sharedShots || v13Stage4Batch || v15Batch || fineBatch;
const surveyBatch = batch === '04c-7';
const landmarkBatch = batch === '04c-5' || v13LandmarkBatch || surveyBatch || bandBatch;
const cameraLed = batch.startsWith('04c-');
const artifacts = resolve(root, 'artifacts/v17-remediation04-stage' + batch);
const mode = args[0];
const subjectName = args[1];
const datedSubjects = {
  v838: { id: 'l-v838-echo', beats: { 'echo-early': .20, 'echo-mid': .56 } },
  sn1987a: { id: 'l-sn1987a', beats: { 'early-ring': .13, 'ring-brightening': .56 } },
  sn1993j: { id: 'l-v13-sn1993j', beats: { 'epoch-1993': .14, 'epoch-1995': .38, 'epoch-1998': .60, 'epoch-2001': .82 } },
  ngc6946: { id: 'l-v12-ngc6946', beats: { 'sn-1980k': 8 / 50, 'sn-2002hh': 18 / 50, 'sn-2004et': 28 / 50, 'sn-2017eaw': 39 / 50 } },
  refsdal: { id: 'l-v14-refsdal', beats: { 'before-quad': .08, quad: .27, 'before-sx': .63, sx: .77 } },
  at2019qiz: { id: 'l-v16-at2019qiz', beats: { rise: .18, peak: .34, fading: .66 } },
};
const periodicSubjects = {
  'double-pulsar': { id: 'l-v16-double-pulsar', beat: .58, cycle: 36 },
  vfts352: { id: 'l-v14-vfts352', beat: (Math.PI / 2 + .4) / 2.63, cycle: 42 * 2 * Math.PI / 2.63 },
  smcx1: { id: 'l-v13-smcx1', beat: .4, cycle: 38 * 2 * Math.PI / 4.3 },
  m33x7: { id: 'm33x7', beat: .5, cycle: 24 * 2 * Math.PI / 4 },
  ngc4550: { id: 'l-v13-ngc4550', beat: .76, cycle: null },
};
const specializedSubjects = {
  at2022tsd: { id: 'l-v14-at2022tsd', beats: { discovery: .05, 'day-27': .29, quiet: .45, 'day-100': .586, 'day-104': .805 }, clip: .23 },
  gw170817: { id: 'l-v14-gw170817', beats: { blue: .19, red: .48, fading: .79 }, clip: .20 },
  n6946bh1: { id: 'l-v15-n6946bh1', beats: { optical: .20, crossfade: .47, infrared: .71 }, clip: .22 },
  orc1: { id: 'l-v15-orc1', beats: { ring: .51 } },
};
const cameraLedSubjects = {
  guitar: { id: 'l-v16-guitar-nebula', beat: .54 },
  'red-rectangle': { id: 'l-v16-red-rectangle', beat: .50, hip: 30089 },
  mira: { id: 'l-v16-mira', beat: .79, hip: 10826 },
  taffy: { id: 'l-v16-taffy', beat: .50 },
  '3c321': { id: 'l-v16-3c321', beat: .51 },
};
const secondCameraSubjects = {
  'penguin-egg': { id: 'l-v16-penguin-egg', beat: .50 },
  snr0509: { id: 'l-v16-snr0509', beat: .49 },
  'r-aquarii': { id: 'l-v16-r-aquarii', beat: .52, hip: 117054 },
  'magellanic-stream': { id: 'l-v16-magellanic-stream', beat: .48 },
  spaghetti: { id: 'l-v16-spaghetti', beat: .49 },
  fleming1: { id: 'l-v16-fleming1', beat: .49 },
  sn1006: { id: 'l-v16-sn1006', beat: .49 },
  ngc4622: { id: 'l-v16-ngc4622', beat: .50 },
  'virgo-bridge': { id: 'l-v16-virgo-bridge', beat: .50 },
  'ck-vul': { id: 'l-v16-ck-vul', beat: .52 },
};
const thirdCameraSubjects = {
  ngc3314: { id: 'l-v15-ngc3314', beat: .55 },
  ngc4651: { id: 'l-v15-ngc4651', beat: .58 },
  ngc55: { id: 'l-v15-ngc55', beat: .52 },
  am0644: { id: 'l-v15-am0644', beat: .55 },
  arp194: { id: 'l-v15-arp194', beat: .50 },
  jo206: { id: 'l-v15-jo206', beat: .50 },
  ic3418: { id: 'l-v15-ic3418', beat: .50 },
  ngc4490: { id: 'l-v15-ngc4490', beat: .50 },
  ngc4676: { id: 'l-v15-ngc4676', beat: .50 },
};
const fourthCameraSubjects = {
  ngc3079: { id: 'l-v15-ngc3079', beat: .49 },
  pictora: { id: 'l-v15-pictora', beat: .77 },
  leda074886: { id: 'l-v15-leda074886', beat: .53 },
  rbh1: { id: 'l-v15-rbh1', beat: .51 },
  ngc4214: { id: 'l-v15-ngc4214', beat: .47 },
  ngc1569: { id: 'l-v15-ngc1569', beat: .76 },
  infinity: { id: 'l-v15-infinity', beat: .52 },
};
const landmarkSubjects = {
  n44: { id: 'l-v12-n44', beat: .5 },
  m77: { id: 'l-v12-m77', beat: .52 },
  wlm: { id: 'l-v12-wlm', beat: .55 },
  m60ucd1: { id: 'l-v12-m60ucd1', beat: .56 },
  n49: { id: 'l-v12-n49', beat: .57 },
  ngc6822: { id: 'l-v12-ngc6822', beat: .53 },
  ngc5474: { id: 'l-v12-ngc5474', beat: .6 },
  ngc4449: { id: 'l-v12-ngc4449', beat: .54 },
};
const v13LandmarkSubjects = {
  snr0540: { id: 'l-v13-snr0540', beat: .55 },
  hh1177: { id: 'l-v13-hh1177', beat: .52 },
  fornax5: { id: 'l-v13-fornax5', beat: .48 },
  ngc185: { id: 'l-v13-ngc185', beat: .53 },
  s26: { id: 'l-v13-s26', beat: .56 },
  ngc247: { id: 'l-v13-ngc247', beat: .52 },
  ngc4522: { id: 'l-v13-ngc4522', beat: .56 },
  m49: { id: 'l-v13-m49', beat: .52 },
  mrk71: { id: 'l-v13-mrk71', beat: .54 },
};
const legacySubjects = {
  stream: { id: 'l-sgr-stream', beat: .5 },
  chain: { id: 'l-markarian-chain', beat: .5 },
  m82: { id: 'galaxy:g20', beat: .5 },
  polar: { id: 'l-ngc4650a', beat: .5 },
};
const stage3Subjects = {
  halley: { id: 'halley', beat: .5 },
  eta: { id: 'star:l3', beat: .5 },
  ngc602: { id: 'l-ngc602', beat: .5 },
};
const galaxySubjects = {
  centaurus: { id: 'galaxy:g17', beat: .5 },
  m87: { id: 'galaxy:g25', beat: .5 },
  fornax: { id: 'galaxy:g51', beat: .5 },
  antennae: { id: 'galaxy:g54', beat: .5 },
  tadpole: { id: 'l-tadpole', beat: .5 },
  hoag: { id: 'l-hoag', beat: .5 },
};
const observingSubjects = {
  barnard68: { id: 'l-v17-barnard68', beat: .65 },
  radioarc: { id: 'l-v17-radioarc', beat: .27 },
};
const lensSubjects = {
  einsteincross: { id: 'l-v14-einsteincross', beat: .55 },
  sunburst: { id: 'l-v14-sunburst', beat: .68 },
};
const radioSubjects = {
  abell3376: { id: 'l-v14-abell3376', beat: .40 },
  herculesa: { id: 'l-v14-herculesa', beat: .43 },
  '3c273': { id: 'l-v14-3c273', beat: .42 },
};
const gasSubjects = {
  ngc1275: { id: 'l-v14-ngc1275', beat: .35 },
  hannysvoorwerp: { id: 'l-v14-hannysvoorwerp', beat: .42 },
  abell1367: { id: 'l-v14-abell1367', beat: .57 },
};
const morphologySubjects = {
  ugc3697: { id: 'l-v14-ugc3697', beat: .58 },
  ngc5291: { id: 'l-v14-ngc5291', beat: .25 },
  ngc6240: { id: 'l-v14-ngc6240', beat: .53 },
};
const spectralSubjects = {
  e0102: { id: 'l-v13-e0102', beat: .60 },
  fermi: { id: 'l-v13-fermi', beat: .08 },
  ngc4631: { id: 'l-v13-ngc4631', beat: .06 },
};
const bandSubjects = {
  ngc4625: { id: 'l-v12-ngc4625', beat: .18 },
  ic342: { id: 'l-v12-ic342', beat: .20 },
  ngc5253: { id: 'l-v12-ngc5253', beat: .56 },
  ngc4532: { id: 'l-v12-ngc4532', beat: .16 },
};
const surveySubjects = {
  bootes: { id: 'l-v14-bootes', beat: .50 },
  sloan: { id: 'l-v14-sloan', beat: .54 },
};
const catalogueProbe = args.includes('--catalogue-probe');
const projectionProbe = args.includes('--projection-probe');
if (projectionProbe && (!thirdCameraBatch || !['ngc55', 'ngc3314'].includes(subjectName)))
  throw new Error('Projection probe requires Stage 04C-3 NGC 55 or NGC 3314');
const subjects = dated ? datedSubjects : periodic ? periodicSubjects : specialized ? specializedSubjects
  : finalBatch ? { arrokoth: { id: 'arrokoth', beat: .5 }, arsco: { id: 'l-v16-ar-scorpii', beat: .5 },
      ulx: { id: 'l-v13-ngc300ulx1', beat: .5 } }
  : scaleBatch ? { dragon: { id: 'l-v16-dragon-arc', beat: .48 }, zigzag: { id: 'l-v16-zigzag', beat: .53 },
      '3c236': { id: 'l-v16-3c236', beat: .57 }, '3c279': { id: 'l-v16-3c279', beat: .57 } }
  : fieldBatch ? { nova: { id: 'l-v12-m31nova', beat: .465 }, sn1885a: { id: 'l-v13-sn1885a', beat: .45 },
      ngc404: { id: 'l-v12-ngc404', beat: .22 }, milkyway: { id: 'galaxy:g0', beat: .36 } }
  : oneSided ? { pds70: { id: 'l-v17-pds70', beat: .72 }, slug: { id: 'l-v17-slug', beat: .45 },
      j1531: { id: 'l-v17-j1531', beat: .40 } }
  : sharedShots ? { quipu: { id: 'l-v14-quipu', beat: .23 }, bullet: { id: 'l-v14-bullet', beat: .55 },
      df2: { id: 'l-v14-df2', beat: .55 }, j0313: { id: 'l-v14-j0313', beat: .53 },
      cloud9: { id: 'l-v15-cloud9', beat: .55 } }
  : v13Stage4Batch ? { boomerang: { id: 'l-v13-boomerang', beat: .34 },
      circinusmasers: { id: 'l-v13-circinusmasers', beat: .69 }, frb20200120e: { id: 'l-v13-frb20200120e', beat: .74 } }
  : v15Batch ? { holmberg2x1: { id: 'l-v15-holmberg2x1', beat: .74 },
      at2022cmc: { id: 'l-v15-at2022cmc', beat: .49 }, at2018cow: { id: 'l-v15-at2018cow', beat: .15 } }
  : fineBatch ? { llpegasi: { id: 'l-v17-llpegasi', beat: .48 }, pa30: { id: 'l-v17-pa30', beat: .46 } }
  : legacyBatch ? legacySubjects : stage3Batch ? stage3Subjects : galaxyBatch ? galaxySubjects : observingBatch ? observingSubjects : lensBatch ? lensSubjects : radioBatch ? radioSubjects : gasBatch ? gasSubjects : morphologyBatch ? morphologySubjects : spectralBatch ? spectralSubjects : bandBatch ? bandSubjects : surveyBatch ? surveySubjects : v13LandmarkBatch ? v13LandmarkSubjects : landmarkBatch ? landmarkSubjects
  : fourthCameraBatch ? fourthCameraSubjects
  : thirdCameraBatch ? thirdCameraSubjects : secondCameraBatch ? secondCameraSubjects : cameraLed ? cameraLedSubjects : SUBJECTS;
const selected = Object.hasOwn(subjects, subjectName) ? subjects[subjectName] : undefined;
if (!['capture', 'motion', 'perf', 'preview', 'coldrestore'].includes(mode) || !selected)
  throw new Error('usage: review.mjs capture|motion|perf|preview|coldrestore ' + Object.keys(subjects).join('|') + ' [options]');
let subject = selected;
if (dated || periodic || specialized || cameraLed) {
  const planner = JSON.parse(execFileSync(process.execPath, [
    resolve(root, 'DeveloperTools/list-destination-jumps.mjs'), resolve(root, '../Universe'),
  ], { encoding: 'utf8', maxBuffer: 8 << 20 }));
  const stop = planner.review.find(row => row.id === selected.id);
  const variant = stop?.revisions.find(row => (catalogueProbe || thirdCameraBatch || fourthCameraBatch || landmarkBatch) && option('revision', '2') === '1' ? row.revision === 1
    : row.revision === 2 && row.channel === 'candidate-' + batch);
  if (!variant) throw new Error('Requested recipe missing from Planner discovery: ' + selected.id);
  subject = { ...selected, token: stop.token, recipeId: selected.id, demo: variant.demonstrationSeconds,
    shot: variant.demonstrationSeconds / 2 };
}
const direction = option('direction', 'outbound');
if (subjectName === 'herculesa' && direction === 'inbound') throw new Error('Hercules A has only an outbound approach');
const revision = Number(option('revision', '2'));
const build = 'stage' + batch;
const observationSeconds = Number(option('observation', '360'));
const [WIDTH, HEIGHT] = (mode === 'embedded' ? '152x112' : option('size', '1280x720')).split('x').map(Number);
const settle = Number(option('settle', '3000'));
const set = option('set', 'tour');
const at = option('at', 'join-after');
const dwellOnly = args.includes('--dwell-only');
if (dwellOnly && (!periodic || mode !== 'perf')) throw new Error('Dwell-only sampling requires Stage 04B-4 perf mode');
const tag = option('tag', '');
const readinessGate = mode === 'coldrestore', worker = null;
const panorama = option('panorama', null);
const channel = revision === 2 ? 'candidate-' + batch : null;
if (!['outbound', 'inbound'].includes(direction) || ![1, 2].includes(revision)
  || !Number.isFinite(observationSeconds) || !(observationSeconds > 0)
  || (panorama !== null && !['primary', 'follower'].includes(panorama)))
  throw new Error('bad options: --revision 1|2; --direction outbound|inbound; --observation <seconds>; --panorama primary|follower');
const recipeKey = subject.recipeId && subject.recipeId + '@' + revision;
const dwell = subject.recipeId !== null;
if (!/^[a-z0-9-]*$/.test(tag)) throw new Error('Use an optional lowercase slug for --tag');

// Observation points, in seconds from the start of the visit (demonstration start).
const D = subject.demo, W = observationSeconds - D;
const POINTS = {
  tour: { 'demo-middle': subject.shot, 'demo-final': D - 0.1, 'join-after': D + 0.5, early: D + 0.1 * W, middle: D + 0.5 * W,
    late: D + 0.9 * W, 'dwell-final': observationSeconds - 0.1, 'departure-0s': observationSeconds + 0.05,
    'departure-2s': observationSeconds + 2, 'departure-6s': observationSeconds + 6 },
};
if (dated) {
  POINTS.chronology = { ...Object.fromEntries(Object.entries(subject.beats).map(([key, value]) => [key, value * D])),
    'demo-final': D - .1, 'join-after': D + .5, 'dwell-final': observationSeconds - .1, departure: observationSeconds + 2 };
  POINTS.endpoint = { 'dwell-final': observationSeconds - .1 };
}
if (periodic) {
  const demonstrationBeat = D * subject.beat;
  const observationBeat = subject.cycle ? demonstrationBeat + subject.cycle : D + 42;
  const side = subject.cycle ? subject.cycle / 5 : 9;
  POINTS.baseline = { 'demo-beat': demonstrationBeat, 'demo-final': D - .1, 'dwell-late': 140 };
  POINTS.chronology = { 'demo-beat': demonstrationBeat, 'demo-final': D - .1, 'join-after': D + .1,
    'before-beat': observationBeat - side, 'clip-start': observationBeat - 6, 'observation-beat': observationBeat,
    'after-beat': observationBeat + side,
    'dwell-final': observationSeconds - .1, 'departure-0s': observationSeconds + .1 };
  POINTS.endpoint = { 'dwell-final': observationSeconds - .1 };
}
if (specialized) {
  const beats = Object.fromEntries(Object.entries(subject.beats).map(([key, value]) => [key, value * D]));
  POINTS.baseline = { ...beats, 'demo-final': D - .1 };
  POINTS.chronology = { ...beats, 'demo-final': D - .1, 'join-after': D + .1,
    'dwell-final': observationSeconds - .1, 'departure-0s': observationSeconds + .1,
    'clip-start': (subject.clip ?? .5) * D };
  POINTS.endpoint = { 'dwell-final': observationSeconds - .1 };
}
if (cameraLed) {
  const beats = { 'demo-view': D * subject.beat, 'demo-final': D - .1 };
  if (spectralBatch || morphologyBatch || gasBatch || radioBatch || lensBatch || galaxyBatch || stage3Batch || legacyBatch || sharedShots || v13Stage4Batch || v15Batch || fineBatch) Object.assign(beats, { 'demo-early': D * .08, 'demo-reveal': D * .64 });
  if (v13Stage4Batch && subjectName === 'frb20200120e') beats['demo-reveal'] = D * .40;
  if (observingBatch) Object.assign(beats, { 'demo-early': D * .08,
    'demo-reveal': D * (subjectName === 'barnard68' ? .85 : .37) });
  POINTS.baseline = { ...beats, 'dwell-view': D + W / 2 };
  POINTS.chronology = { ...beats, 'join-after': D + .1, 'clip-start': D + .1, 'dwell-view': D + W / 2,
    'dwell-final': observationSeconds - .1, 'departure-0s': observationSeconds + .1 };
  POINTS.endpoint = { 'dwell-final': observationSeconds - .1 };
  if ((secondCameraBatch || thirdCameraBatch || fourthCameraBatch || landmarkBatch) && observationSeconds > D + 8) POINTS.endpoint['card-clearance'] = observationSeconds - 8;
  if ((galaxyBatch || stage3Batch || legacyBatch || v15Batch || sharedShots || v13Stage4Batch) && observationSeconds > D + 26) {
    Object.assign(POINTS.chronology, { 'overview': D + 25 });
    Object.assign(POINTS.endpoint, { 'overview': D + 25 });
  }
  if (landmarkBatch) Object.assign(POINTS.endpoint, { 'departure-0s': observationSeconds + .1 });
  POINTS.catalogue = { ...Object.fromEntries([.01, .20, .40, .60, .80].map(value => ['demo-' + value, D * value])),
    ...POINTS.chronology, 'departure-5s': observationSeconds + 5 };
}
if (oneSided || fieldBatch || scaleBatch || finalBatch) {
  POINTS.chronology['departure-5s'] = observationSeconds + 5;
  POINTS.chronology['settling'] = D + 12;
  if (subjectName === 'pds70') POINTS.coverage = { close: D * .72, terminal: D + 180 };
}
if (sharedShots) POINTS.identity = { transition: D * (subjectName === 'cloud9' ? .23 : .32), terminal: D + 30 };
if (finalBatch) {
  const period = subjectName === 'arsco' ? 8.8 : subjectName === 'ulx' ? 36 * Math.PI / 31 : 15.4453 * 6 * .86;
  POINTS.identity = { early: D * .08, middle: D * .5, before: D - .01, after: D + .01,
    quarter: D + period / 4, half: D + period / 2, cycle: D + period, terminal: D + 180 };
}
if (scaleBatch) {
  const sequence = { dragon: [.12, .475, .82], zigzag: [.1, .5, .95],
    '3c236': [.1, .3, .41, .57, .78, .88, .99], '3c279': [.1, .3, .4, .57, .78, .88, .99] };
  POINTS.identity = { ...Object.fromEntries(sequence[subjectName].map(t => ['demo-' + t, D * t])), terminal: D + 180 };
}
if (fieldBatch) {
  const sequence = { nova: [.34, .465, .66], sn1885a: [.45, .53, .62],
    ngc404: [.08, .22, .26, .42, .64], milkyway: [.08, .25, .36, .46, .60] };
  POINTS.identity = { ...Object.fromEntries(sequence[subjectName].map(t => ['demo-' + t, D * t])), terminal: D + 180 };
}
if (!Object.hasOwn(POINTS, set)) throw new Error('Unknown capture set: ' + set);
const pointAt = name => {
  const all = { start: 0.2, ...POINTS.tour, ...POINTS.chronology };
  if (!Object.hasOwn(all, name)) throw new Error('--at must be one of: ' + Object.keys(all).join(', '));
  return all[name];
};

const timedCapture = ['motion', 'preview', 'coldrestore'].includes(mode);
if (timedCapture) pointAt(at);
const seekFrames = args.includes('--seek-frames');
if (seekFrames && (!(periodic || specialized || cameraLed) || mode !== 'motion')) throw new Error('Deterministic clips require a supported motion batch');
if (catalogueProbe && (!cameraLed || mode !== 'capture' || set !== 'catalogue' || !subject.hip))
  throw new Error('Catalogue probe requires a supported subject and the catalogue capture set');
const depthProbe = args.includes('--depth-probe');
if (depthProbe && (!periodic || mode !== 'capture' || !['vfts352', 'smcx1', 'm33x7'].includes(subjectName)))
  throw new Error('Depth probe requires a Stage 04B-4 resolved binary capture');
const label = [mode === 'capture' ? set : mode, subjectName, direction, 'r' + revision, 'b' + observationSeconds,
  panorama, depthProbe && 'depth', catalogueProbe && 'hip-' + subject.hip, projectionProbe && 'projection',
  seekFrames && 'seek', dwellOnly && 'dwell-only',
  (timedCapture || depthProbe) && `at-${at}`,
  tag && `tag-${tag}`].filter(Boolean).join('-');
const reviewRoot = resolve(artifacts, 'review');
const output = resolve(reviewRoot, label);
if (args.includes('--print-output')) {
  console.log(output);
  process.exit(0);
}
await mkdir(reviewRoot, { recursive: true });
try {
  await mkdir(output);
} catch (error) {
  if (error.code === 'EEXIST') throw new Error(`Capture output already exists: ${output}. Choose a unique --tag.`);
  throw error;
}

const config = structuredClone(defaults);
config.revision = 'r04s' + batch + '-review-' + subjectName + '-' + observationSeconds;
for (const ruleSet of Object.values(config.ruleSets))
  (ruleSet.destinationOverrides ??= {})[subject.id] = { observationSeconds: [observationSeconds, observationSeconds] };
const configText = JSON.stringify(config);
const dist = resolve(root, process.env[finalBatch ? 'STAGE04C25_DIST' : scaleBatch ? 'STAGE04C24_DIST' : fieldBatch ? 'STAGE04C23_DIST' : oneSided ? 'STAGE04C22_DIST' : sharedShots ? 'STAGE04C21_DIST' : v13Stage4Batch ? 'STAGE04C20_DIST' : v15Batch ? 'STAGE04C19_DIST' : fineBatch ? 'STAGE04C18_DIST' : legacyBatch ? 'STAGE04C17_DIST' : stage3Batch ? 'STAGE04C16_DIST' : galaxyBatch ? 'STAGE04C15_DIST' : observingBatch ? 'STAGE04C14_DIST' : lensBatch ? 'STAGE04C13_DIST' : radioBatch ? 'STAGE04C12_DIST' : gasBatch ? 'STAGE04C11_DIST' : morphologyBatch ? 'STAGE04C10_DIST' : spectralBatch ? 'STAGE04C9_DIST' : bandBatch ? 'STAGE04C8_DIST' : surveyBatch ? 'STAGE04C7_DIST' : v13LandmarkBatch ? 'STAGE04C6_DIST' : landmarkBatch ? 'STAGE04C5_DIST' : fourthCameraBatch ? 'STAGE04C4_DIST' : thirdCameraBatch ? 'STAGE04C3_DIST' : secondCameraBatch ? 'STAGE04C2_DIST' : cameraLed ? 'STAGE04C1_DIST' : specialized ? 'STAGE04B5_DIST'
  : periodic ? 'STAGE04B4_DIST' : dated ? 'STAGE04B3_DIST' : 'STAGE04B2_DIST']
  ?? resolve(artifacts, sharedShots ? 'recipe-host/dist' : v13Stage4Batch ? 'app-right/dist' : v15Batch ? 'app-centered/dist' : fineBatch ? 'app-right/dist' : legacyBatch || stage3Batch || galaxyBatch || observingBatch || lensBatch || radioBatch || gasBatch || morphologyBatch || spectralBatch ? 'app-cards/dist' : bandBatch ? 'app-review/dist' : landmarkBatch ? 'app-final/dist'
    : specialized || cameraLed ? 'app/dist' : dated ? 'app-review-final/dist' : 'app-candidate/dist'));
// Fault injection for the readiness candidate: delay or withhold the irregular-shape worker script.
let workerRequests = 0;
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/__reach_timing/config.json') {
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(configText);
    return;
  }
  if (worker && /\/assets\/worker-[^/]+\.js$/.test(path)) {
    workerRequests++;
    if (worker === 'missing') { response.writeHead(404).end(); return; }
    await delay(Number(worker.slice(6)));
  }
  const file = resolve(dist, '.' + decodeURIComponent(path));
  if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size,
    'Cache-Control': 'no-store' });
  createReadStream(file).pipe(response);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://reach-astronomy.example:' + server.address().port;
const query = 'reach=1&reachReadiness=1&reachAstronomicalPilot=1&reachTimingProfile=screensaver-power'
    + `&reachAstronomicalToken=${subject.via?.[direction] ?? subject.token}&reachAstronomicalDirection=${direction}`
    + (dwell ? `&reachEndpointReview=${recipeKey}` : '') + (channel ? '&reachRecipeChannel=' + channel : '')
    + (readinessGate ? '&reachInitialReadiness=1' : '');
const url = `${origin}/index.html?${query}`;
// A simulated two-display panorama contract (this display is the left one), injected as the host does.
const panoramaScript = panorama && `window.__reachPanorama = ${JSON.stringify({ schema: 1, sessionId: '0123456789abcdef0123456789abcdef',
  isPrimaryDisplay: panorama === 'primary', monitorBounds: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
  virtualDesktopBounds: { x: 0, y: 0, width: 2 * WIDTH, height: HEIGHT }, viewportOffsetX: 0, viewportOffsetY: 0,
  viewportWidth: WIDTH, viewportHeight: HEIGHT, totalPanoramaWidth: 2 * WIDTH, totalPanoramaHeight: HEIGHT, devicePixelRatio: 1 })};`;

const profile = await mkdtemp(resolve(artifacts, 'edge-review-profile-'));
const visible = mode === 'preview';
const browser = spawn(edge, [...(visible ? [`--window-size=${WIDTH},${HEIGHT + 90}`, '--new-window'] : ['--headless=new']),
  '--no-first-run', '--no-proxy-server', '--no-default-browser-check', '--disable-background-networking',
  '--disable-component-update', '--disable-extensions', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP reach-astronomy.example 127.0.0.1', '--unsafely-treat-insecure-origin-as-secure=' + origin,
  '--user-data-dir=' + profile, 'about:blank'], { windowsHide: !visible, stdio: 'ignore' });
let cdp;
const record = { label, url, subject: subject.id, direction, revision, build, dist, observationSeconds, readinessGate, worker,
  panorama, captures: [], errors: [] };
try {
  const endpoint = await poll(() => readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch(() => null), 'Edge', 25000);
  const [port, wsPath] = endpoint.trim().split(/\r?\n/);
  cdp = await connect('ws://127.0.0.1:' + port + wsPath);
  const targets = await cdp.call('Target.getTargets');
  const page = targets.targetInfos.find(t => t.type === 'page');
  const { sessionId } = await cdp.call('Target.attachToTarget', { targetId: page.targetId, flatten: true });
  cdp.on('Runtime.exceptionThrown', p => record.errors.push(p.exceptionDetails?.exception?.description ?? 'exception'));
  await cdp.call('Runtime.enable', {}, sessionId);
  await cdp.call('Page.enable', {}, sessionId);
  await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: probe }, sessionId);
  if (catalogueProbe) {
    const binary = readFileSync(resolve(dist, 'data/stars.bin'));
    if (binary.toString('ascii', 0, 4) !== 'YEST') throw new Error('Unexpected star catalogue header');
    const count = binary.readUInt32LE(8);
    const indices = Array.from({ length: count }, (_, i) => i)
      .filter(i => binary.readUInt32LE(12 + i * 24 + 16) === subject.hip);
    if (indices.length !== 1) throw new Error('Expected one HIP source for ' + subject.hip);
    const index = indices[0], offset = 12 + 24 * index;
    const source = { index, hip: subject.hip, position: [0, 4, 8].map(field => binary.readFloatLE(offset + field)),
      earthMagnitude: binary.readInt16LE(offset + 12) / 100 };
    record.catalogueSource = source;
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__catalogueSource = ${JSON.stringify(source)};\n`
        + readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-1/catalogue-probe.js'), 'utf8'),
    }, sessionId);
  }
  if (depthProbe) await cdp.call('Page.addScriptToEvaluateOnNewDocument', {
    source: readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04b-4/depth-probe.js'), 'utf8'),
  }, sessionId);
  if (projectionProbe) await cdp.call('Page.addScriptToEvaluateOnNewDocument', {
    source: readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-3/projection-probe.js'), 'utf8'),
  }, sessionId);
  const landmarkProbe = landmarkBatch && revision === 2 && (mode === 'capture'
    || ((sharedShots || v13Stage4Batch || v15Batch || fineBatch) && mode === 'motion')
    || (legacyBatch && subjectName === 'polar' && mode === 'motion'));
  if (landmarkProbe) await cdp.call('Page.addScriptToEvaluateOnNewDocument', {
    source: readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'), 'utf8')
      + (sharedShots || v13Stage4Batch || v15Batch || fineBatch || legacyBatch || stage3Batch || galaxyBatch ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-15/masks.js'), 'utf8') : '')
      + (sharedShots && set === 'identity' ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-21/identity.js'), 'utf8') : '')
      + (finalBatch ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-25/probe.js'), 'utf8') : '')
      + (scaleBatch && set === 'identity' ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-24/scale.js'), 'utf8') : '')
      + (fieldBatch && set === 'identity' ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-23/field.js'), 'utf8') : '')
      + (oneSided && set === 'coverage' ? 'window.__coverageTest = true;' : '')
      + (oneSided ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-22/trace.js'), 'utf8') : '')
      + (legacyBatch || fieldBatch ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-17/catalogue.js'), 'utf8') : '')
      + (fineBatch ? readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-18/layers.js'), 'utf8') : ''),
  }, sessionId);
  if (panoramaScript) await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: panoramaScript }, sessionId);
  if (!visible) await cdp.call('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
  const js = expression => evaluate(cdp, expression, sessionId);
  const loadError = () => js('document.documentElement?.classList.contains("reach-load-error")').catch(() => false);
  async function started(timing = true) {
    await poll(async () => {
      if (await loadError()) throw new Error('Reach load error ' + record.errors.join('\n'));
      return js(`Boolean(${timing ? 'window.__reachTiming &&' : ''} window.__reachReadiness && document.getElementById('loader')?.classList.contains('done'))`).catch(() => false);
    }, label + ' startup', 120000);
  }
  const state = () => js(`(() => { const s = __reachTiming.inspect(); return { phase: s.phase, recipe: s.recipe ?? null,
    subjectSeconds: s.encounterSubject?.seconds ?? null, card: document.querySelector('#info')?.innerText ?? null,
    cardOpacity: Number(document.querySelector('#info')?.style.opacity),
    cardHidden: document.querySelector('#info')?.hidden ?? null,
    ${fourthCameraBatch || landmarkBatch ? "cardSide: document.querySelector('#info')?.dataset.side ?? null," : ''}
    ${landmarkBatch ? "cardRect: document.querySelector('#info')?.getBoundingClientRect().toJSON() ?? null," : ''}
    hud: document.getElementById('reach-countdown')?.textContent ?? null }; })()`);
  let index = 0;
  async function sampleLandmark() {
    return js(`new Promise(resolve => {
      __landmarkProbe.draws = [];
      ${finalBatch ? 'delete __landmarkProbe.surface; delete __landmarkProbe.emission;' : ''}
      if (__landmarkProbe.traces) __landmarkProbe.traces = [];
      delete __landmarkProbe.catalogue;
      ${sharedShots && set === 'identity' ? '__landmarkProbe.fields = []; delete __landmarkProbe.subject; delete __landmarkProbe.planes;' : ''}
      ${sharedShots || v13Stage4Batch || v15Batch || fineBatch ? '__landmarkProbe.layers = []; delete __landmarkProbe.landmarkHide; delete __landmarkProbe.galaxyHide;' : ''}
      ${legacyBatch || fieldBatch ? '__landmarkProbe.clouds = []; delete __landmarkProbe.local;' : ''}
      const end = performance.now() + 1500;
      function afterDraw() {
        if (__landmarkProbe.catalogue || performance.now() >= end) resolve(__landmarkProbe);
        else requestAnimationFrame(afterDraw);
      }
      requestAnimationFrame(afterDraw);
    })`);
  }
  async function shot(name, extra = {}, wait = settle, withState = true) {
    if (wait > 0) await delay(wait);
    if (projectionProbe) await js('window.__projectionProbe = {}');
    await js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))');
    const landmark = landmarkProbe ? await sampleLandmark() : undefined;
    if (fieldBatch && landmark) landmark.earth = await js(`(() => {
      const node = document.getElementById('reach-earth-locator');
      return node && !node.hidden ? { label: node.textContent, left: node.style.left,
        top: node.style.top, opacity: node.style.opacity, bounds: node.getBoundingClientRect().toJSON() } : null;
    })()`);
    const { data } = await cdp.call('Page.captureScreenshot', { format: mode === 'capture' ? 'png' : 'jpeg', quality: 90 }, sessionId);
    const file = `${String(index++).padStart(2, '0')}-${name}.${mode === 'capture' ? 'png' : 'jpg'}`;
    await writeFile(resolve(output, file), Buffer.from(data, 'base64'));
    const catalogue = catalogueProbe ? await js('window.__catalogueProbe') : undefined;
    if (catalogueProbe && !catalogue) throw new Error('Catalogue star draw not observed');
    const projection = projectionProbe ? await js('window.__projectionProbe') : undefined;
    record.captures.push({ name, file, state: withState ? await state().catch(() => null) : null, ...extra, catalogue, projection, landmark });
    const s = record.captures.at(-1).state;
    console.log(label, name, s?.phase?.kind ?? '', JSON.stringify(s?.hud ?? ''));
  }
  // Startup metrics of the current document, all on its own performance clock (0 = navigation start).
  const startupMetrics = () => js(`(() => {
    const snap = window.__reachReadiness.snapshot();
    const get = (s, m) => snap.find(x => x.subject === s)?.milestones[m] ?? null;
    const notes = s => snap.find(x => x.subject === s)?.notes ?? null;
    const frames = window.__s2probe.frames;
    const starts = []; for (let i = 0; i < frames.length; i += 3) starts.push(frames[i]);
    const first = starts[0] ?? null;
    const begin = get('startup-programs', 'program-ready');
    const irregular = snap.filter(x => x.subject.startsWith('irregular:'));
    const observation = snap.filter(x => x.subject.startsWith('observation:'));
    const lensing = snap.filter(x => x.subject.startsWith('lensing:'));
    const after = first === null ? [] : starts.filter(t => t >= first + 1000);
    const gaps = after.slice(1).map((t, i) => t - after[i]).sort((a, b) => a - b);
    const q = p => gaps.length ? +gaps[Math.min(gaps.length - 1, Math.floor(p * gaps.length))].toFixed(1) : null;
    const slow = window.__s2probe.slow.filter(c => /link|getProgramParameter/.test(c.name));
    return {
      initialLoadingMs: begin, startupReason: notes('startup-programs')?.reason ?? null,
      startupWaitMs: notes('startup-programs')?.waitMs ?? null,
      initialScene: snap.find(x => x.subject === 'initial-scene') ?? null,
      firstCompletedFrameMs: first,
      essentialReadyMs: Math.max(...[...irregular.map(x => x.milestones['program-ready'] ?? Infinity),
        ...(snap.some(x => x.subject === 'lensing-program') ? [get('lensing-program', 'program-ready') ?? Infinity] : [])], -Infinity),
      irregular: irregular.map(x => ({ subject: x.subject, milestones: x.milestones, notes: x.notes })),
      lensing: lensing.map(x => ({ subject: x.subject, milestones: x.milestones })),
      lensingProgram: snap.find(x => x.subject === 'lensing-program')?.milestones ?? null,
      observation: observation.map(x => ({ subject: x.subject, milestones: x.milestones })),
      firstCompleteVisibleEncounterMs: observation.map(x => x.milestones.visible).find(v => v !== undefined)
        ?? lensing.map(x => x.milestones['first-visible']).find(v => v !== undefined) ?? null,
      inSession: { frames: after.length, p50IntervalMs: q(0.5), p95IntervalMs: q(0.95), maxIntervalMs: q(1),
        over50ms: gaps.filter(g => g > 50).length },
      slowLinkCallsAfterFirstFrame: first === null ? null : slow.filter(c => c.at >= first).length,
      slowLinkCallsTotal: slow.length,
    };
  })()`);
  const encounterReadiness = () => js(`window.__reachReadiness.snapshot().filter(x =>
    x.subject.startsWith('layer:') || x.subject.startsWith('observation:') || x.subject === 'initial-scene')`);

  await cdp.call('Page.navigate', { url }, sessionId);
  await started();
  await js('__reachTiming.hold(true)');
  record.startup = await startupMetrics();
  // Seek, boundary by boundary, to the cruise toward the subject (its incoming recipe is pinned there).
  for (let k = 0; ; k++) {
    const s = await js('__reachTiming.inspect()');
    if (s.phase.kind === 'cruise' && s.savedTiming?.recipe?.recipeId === subject.recipeId) break;
    if (k > 12) throw new Error('cruise toward the subject not reached');
    await js('__reachTiming.seekNext()');
  }
  const cruise = (await js('__reachTiming.inspect().phase'));
  if (catalogueProbe || (projectionProbe && set === 'catalogue')) {
    await js(`__reachTiming.seek(${Math.max(0, cruise.duration - cruise.elapsed - .1)})`);
    await shot('incoming-cruise');
  }
  if (finalBatch && subjectName === 'arrokoth' && tag.startsWith('prepared')) {
    await js(`__reachTiming.seek(${Math.max(0, cruise.duration - cruise.elapsed - .1)})`);
    const ready = () => js("window.__reachReadiness.snapshot().find(row => row.subject === 'irregular:arrokoth') ?? null");
    await poll(async () => (await ready())?.milestones['program-ready'] !== undefined, 'Arrokoth preparation', 20000);
    record.cruiseReadiness = await ready();
  }
  if (mode === 'coldrestore' && subjectName === 'refsdal') {
    // Render the held cruise long enough to exercise the same asynchronous prewarm as a live approach.
    await poll(async () => (await encounterReadiness()).some(row =>
      row.subject === 'layer:refsdal-delay' && row.milestones['program-ready'] !== undefined), 'Refsdal cruise preparation', 3000);
    record.cruiseReadiness = await encounterReadiness();
  }
  let clock = 0;
  const seekTo = async seconds => { if (seconds > clock) await js(`__reachTiming.seek(${seconds - clock})`); clock = Math.max(clock, seconds); };
  if (mode === 'perf') {
    // Matched real-time windows. Each window is entered by a deterministic seek with the clocks held, then
    // played in real time; frame intervals come from the probe's rAF record inside the window only.
    const windowStats = async (name, seconds) => {
      const t0 = await js('performance.now()');
      await js('__reachTiming.hold(false)');
      await delay(seconds * 1000);
      await js('__reachTiming.hold(true)');
      const s = await js(`(() => { const f = window.__s2probe.frames, starts = [];
        for (let i = 0; i < f.length; i += 3) if (f[i] >= ${t0}) starts.push(f[i]);
        const g = starts.slice(1).map((t, i) => t - starts[i]).sort((a, b) => a - b);
        const q = p => g.length ? +g[Math.min(g.length - 1, Math.floor(p * g.length))].toFixed(1) : null;
        const slow = window.__s2probe.slow.filter(c => c.at >= ${t0} && /link|getProgramParameter/.test(c.name)).length;
        const gpu = []; const G = window.__s2probe.gpu ?? [];
        for (let i = 0; i < G.length; i += 2) if (G[i] >= ${t0}) gpu.push(G[i + 1]);
        gpu.sort((a, b) => a - b);
        const gq = p => gpu.length ? +gpu[Math.min(gpu.length - 1, Math.floor(p * gpu.length))].toFixed(2) : null;
        return { frames: starts.length, p50: q(.5), p95: q(.95), p99: q(.99), max: q(1), over50: g.filter(x => x > 50).length,
          over100: g.filter(x => x > 100).length, slowLinkCalls: slow,
          gpu: { samples: gpu.length, mean: gpu.length ? +(gpu.reduce((a, b) => a + b, 0) / gpu.length).toFixed(2) : null,
            p50: gq(.5), p95: gq(.95), max: gq(1) } }; })()`);
      record.windows = [...(record.windows ?? []), { name, seconds, ...s, state: await state().catch(() => null) }];
      console.log(label, name, JSON.stringify(s));
    };
    const seconds = Number(option('seconds', '12'));
    if (dwellOnly) {
      await js('__reachTiming.seekNext()');
      await seekTo(D + W / 2);
      await delay(settle);
      await windowStats('observation-middle', seconds);
    } else {
      // Arrival: the last seconds of the cruise into the demonstration start (layer preparation and attachment).
      await js(`__reachTiming.seek(${Math.max(0, cruise.duration - cruise.elapsed - 6)})`);
      await windowStats('arrival', seconds);
      await js('__reachTiming.seekNext()');
      clock = 0;
      await seekTo(D * 0.25); await windowStats('demonstration', seconds);
      await seekTo(D + Math.min(20, W * 0.2)); await windowStats('observation-early', seconds);
      await seekTo(D + Math.max(W * 0.85, Math.min(W - seconds - 2, D + 40))); await windowStats('observation-late', seconds);
      await seekTo(observationSeconds - 1); await windowStats('departure', Math.min(seconds, 9));
    }
    const snap = await js('window.__reachReadiness.snapshot()');
    record.layerReadiness = snap.filter(x => x.subject.startsWith('layer:') || x.subject.startsWith('observation:'));
  } else {
    await js('__reachTiming.seekNext()');
    if (mode === 'preview') {
      await seekTo(pointAt(at));
      await js('__reachTiming.hold(false)');
      console.log(`Preview ${label} at ${at}. Close the window to finish.`);
      await new Promise(done => browser.once('exit', done));
    } else if (mode === 'motion') {
      const seconds = Number(option('seconds', '12')), fps = Number(option('fps', '4'));
      await seekTo(pointAt(at));
      await delay(settle);
      if (!seekFrames) await js('__reachTiming.hold(false)');
      const t0 = Date.now();
      for (let k = 0; k < seconds * fps; k++) {
        const visitSeconds = pointAt(at) + k / fps;
        if (seekFrames) await seekTo(visitSeconds);
        else await delay(Math.max(0, t0 + k * 1000 / fps - Date.now()));
        // A deterministic seek does not advance the HUD's wall-clock throttle.
        const waitForHud = (v13LandmarkBatch || surveyBatch || bandBatch) && seekFrames;
        await shot(at + '-' + String(k).padStart(3, '0'),
          seekFrames ? { visitSeconds } : { realSeconds: (Date.now() - t0) / 1000 },
          waitForHud ? 1100 : 0, waitForHud || !seekFrames);
      }
      record.clip = { at, seconds, fps, ...(seekFrames ? { deterministic: true } : {}) };
    } else if (mode === 'coldrestore') {
      await seekTo(pointAt(at));
      await shot('before-reload');
      record.initialVisitReadiness = await encounterReadiness();
      await cdp.call('Page.reload', {}, sessionId);
      await started();
      await js('__reachTiming.hold(true)');
      await shot('restored');
      record.restoreStartup = await startupMetrics();
    } else if (depthProbe) {
      await seekTo(pointAt(at));
      for (const [mode, name] of ['control', 'background', 'foreground', 'off-limb'].entries()) {
        await js(`window.__binaryDepthProbe.mode = ${mode}`);
        await shot(name, { probeMode: mode });
      }
      record.depthProbeDraws = await js('window.__binaryDepthProbe.draws');
      if (!record.depthProbeDraws) throw new Error('Binary depth probe did not draw');
    } else {
      for (const [name, t] of Object.entries(POINTS[set]).filter(([name]) => name !== 'clip-start').sort((a, b) => a[1] - b[1])) {
        await seekTo(t);
        await shot(name, { visitSeconds: t });
      }
      if (landmarkProbe && ['chronology', 'endpoint'].includes(set)) {
        await js('__reachTiming.seekNext()');
        record.landmarkAfterDeparture = { state: await state(), probe: await sampleLandmark() };
      }
    }
  }
  if (dated || periodic || specialized || cameraLed) record.encounterReadiness = await encounterReadiness();
  record.links = await js('window.__s2probe.links').catch(() => null);
} finally {
  await writeFile(resolve(output, 'record.json'), JSON.stringify(record, null, 1));
  if (cdp) { await cdp.call('Browser.close').catch(() => {}); cdp.close(); }
  await delay(500);
  if (browser.exitCode === null) browser.kill();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
