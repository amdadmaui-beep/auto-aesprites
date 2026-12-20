// Render a kinetic-reel timeline frame by frame (deterministic: the GSAP timeline is seeked, never played).
// usage: node render.mjs TIMELINE.json OUT.mp4 [--audio FILE] [--track TRACK.json] [--rects RECTS.json] [--from S --to S]
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const [tlPath, outPath] = args;
const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
if (tl.footage) {
  tl.footage = path.relative(here, path.resolve(path.dirname(tlPath), tl.footage));
  tl.footageFrames = fs.readdirSync(path.join(here, tl.footage)).filter(f => f.endsWith('.jpg')).length;
}
if (tl.assets) tl.assets = path.relative(here, path.resolve(path.dirname(tlPath), tl.assets));
if (tl.masks) tl.masks = path.relative(here, path.resolve(path.dirname(tlPath), tl.masks));
const fps = tl.fps, from = +(opt('--from') ?? 0), to = +(opt('--to') ?? tl.duration);
const n = Math.round((to - from) * fps);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: tl.w, height: tl.h }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto('file://' + path.join(here, 'index.html'));
// load every weight before building: layout (auto-fit, entry travel) is measured at build time
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())).then(() => document.fonts.ready));
console.log('built', await page.evaluate(t => window.build(t), tl));

const ffArgs = ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-'];
const audio = opt('--audio');
if (audio) ffArgs.push('-ss', String(from), '-t', String(to - from), '-i', audio, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-shortest');  // apad: a short voiceover must not end the video early
ffArgs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outPath);
const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise(r => ff.on('close', r));

const track = [], rects = [];
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  const t = from + i / fps;
  await page.evaluate(t => window.seek(t), t);
  if (opt('--track')) track.push([+t.toFixed(4), await page.evaluate(() => window.track())]);
  if (opt('--rects')) rects.push([+t.toFixed(4), await page.evaluate(() => window.rects())]);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
await done;
await browser.close();
if (opt('--track')) fs.writeFileSync(opt('--track'), JSON.stringify({ fps, from, frames: track }));
if (opt('--rects')) fs.writeFileSync(opt('--rects'), JSON.stringify({ fps, from, frames: rects }));
console.log('wrote', outPath, `${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
