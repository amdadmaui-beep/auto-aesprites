// node render.mjs [--out build/ten_vs_hundred.mp4] [--frames 0,30,60 --png dir] [--pngall dir] [--baked 0]
// Paints frame n with window.seek(n/30), screenshots it, pipes PNGs into ffmpeg and muxes plates/audio.wav.
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FPS = 30, OUT = arg('out', 'build/ten_vs_hundred.mp4');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + path.resolve('index.html') + '?baked=' + arg('baked', '0')); await p.evaluate(() => window.ready);
const N = await p.evaluate(() => Math.round(window.DUR * 30));
const shot = async n => { await p.evaluate(t => window.seek(t), n / FPS); return p.screenshot({ type: 'png' }); };
if (arg('frames') || arg('pngall')) {
  const dir = arg('png', arg('pngall', 'build/stills')); fs.mkdirSync(dir, { recursive: true });
  const list = arg('frames') ? arg('frames').split(',').map(Number) : [...Array(N).keys()];
  for (const n of list) fs.writeFileSync(`${dir}/f${String(n).padStart(4, '0')}.png`, await shot(n));
  await b.close(); process.exit(0);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const audio = fs.existsSync('plates/audio.wav') ? ['-i', 'plates/audio.wav'] : [];
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', ...audio,
  '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', ...(audio.length ? ['-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', String(N / FPS)] : []), OUT],
  { stdio: ['pipe', 'inherit', 'inherit'] });
for (let n = 0; n < N; n++) {
  const buf = await shot(n); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (n % 60 === 0) console.log(`frame ${n}/${N}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
