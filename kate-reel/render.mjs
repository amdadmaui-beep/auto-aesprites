// node render.mjs [--out build/kate_reel.mp4] [--sub 4] [--frames 0,30 --png dir]
// Frame n = average of SUB sub-frames spread over a 180-degree shutter ending at n (motion blur),
// piped into ffmpeg and muxed with plates/audio.wav.
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FPS = 30, SUB = +arg('sub', 4), OUT = arg('out', 'build/kate_reel.mp4');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.ready);
const N = await p.evaluate(() => Math.round(window.DUR * 30));
const shot = async f => { await p.evaluate(t => window.seek(t), f / FPS); return p.screenshot({ type: 'png' }); };
if (arg('frames')) {
  const dir = arg('png', 'build/stills'); fs.mkdirSync(dir, { recursive: true });
  for (const n of arg('frames').split(',').map(Number)) fs.writeFileSync(`${dir}/f${String(n).padStart(4, '0')}.png`, await shot(n));
  await b.close(); process.exit(0);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const audio = fs.existsSync('plates/audio.wav') ? ['-i', 'plates/audio.wav'] : [];
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS * SUB), '-i', '-', ...audio,
  '-vf', `tmix=frames=${SUB}:weights=${Array(SUB).fill(1).join(' ')},select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/${FPS}/TB`,
  '-r', String(FPS), '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p',
  ...(audio.length ? ['-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', String(N / FPS)] : []), OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let n = 0; n < N; n++) {
  for (let s = SUB - 1; s >= 0; s--) {
    const buf = await shot(Math.max(0, n - s * 0.5 / SUB));
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  if (n % 100 === 0) console.log(`frame ${n}/${N}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
