// The whole review journey as one video: node video.mjs [fps=30]. Each frame is the candidate held at its own moment, so the video
// shows the intended motion, not the recorder's speed. Four browsers render a quarter each; a moment depends on its time alone.
// Output: artifacts/v18-integration/cosmic-journey/review (git-ignored; holds derived WMAP imagery, not for distribution).
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { R3, bench, root, single } from './bench.mjs';
const fps = Number(process.argv[2] ?? 30), T = 260, PARTS = 4, out = resolve(root, 'cosmic-journey/review');
const ffmpeg = resolve(homedir(), 'Downloads/ffmpeg/ffmpeg.exe');
mkdirSync(out, { recursive: true });
const N = T * fps, part = k => resolve(out, `part-${k}.mp4`);
await Promise.all(Array.from({ length: PARTS }, (_, k) => bench({ dist: R3, profile: 'cosmic-120-20-120-x1-s0', layout: single() }, async ({ lead, hold, errors }) => {
  const from = Math.round(N * k / PARTS), to = Math.round(N * (k + 1) / PARTS);
  const enc = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', ...(k ? [] : ['-vf', 'fade=in:st=0:d=1.5']),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-threads', '3', part(k)], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
  const done = once(enc, 'exit');
  await hold(from / fps, 40);
  for (let i = from; i < to; i++) {
    await hold(i / fps, 1);
    if (!enc.stdin.write(await lead.shot('jpeg', 96))) await once(enc.stdin, 'drain');
    if ((i - from) % 300 === 0) console.log(`part ${k}: ${i - from}/${to - from}`);
  }
  enc.stdin.end(); if ((await done)[0] !== 0) throw new Error('ffmpeg');
  if (errors.length) throw new Error(JSON.stringify(errors));
})));
writeFileSync(resolve(out, 'parts.txt'), Array.from({ length: PARTS }, (_, k) => `file 'part-${k}.mp4'`).join('\n'));
execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', resolve(out, 'parts.txt'), '-c', 'copy', '-movflags', '+faststart', resolve(out, 'r3-journey-120-20-120-1080p30.mp4')]);
for (let k = 0; k < PARTS; k++) rmSync(part(k)); rmSync(resolve(out, 'parts.txt'));
console.log('done');
