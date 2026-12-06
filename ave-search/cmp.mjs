// cmp.mjs t1,t2,... TAG : ref | ours (live page) -> build/TAG.jpg (3 pairs per row)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
let times = process.argv[2]; const tag = process.argv[3] || 'c';
if (times.includes(':')) { const [a, n] = times.split(':').map(Number); times = Array.from({ length: n }, (_, i) => +(a + i / 30).toFixed(3)); } else times = times.split(',').map(Number);
const d = 'build/sq'; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 720 }, deviceScaleFactor: .5 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.ready);
let i = 0; for (const t of times) { i++; const k = String(i).padStart(3, '0'); await p.evaluate(t => window.seek(t), t); await p.screenshot({ path: `${d}/o_${k}.png` });
  execSync(`ffmpeg -v error -y -ss ${t} -i ../.reanimate/ref8/ref.mp4 -frames:v 1 -vf scale=360:360 ${d}/r_${k}.png`);
  execSync(`ffmpeg -v error -y -i ${d}/r_${k}.png -i ${d}/o_${k}.png -filter_complex "[0][1]hstack,drawtext=text='${t.toFixed(3)}':fontcolor=red:fontsize=18:x=4:y=4" ${d}/p_${k}.png`); }
await b.close();
execSync(`ffmpeg -v error -y -i ${d}/p_%03d.png -vf "scale=480:240,tile=3x${Math.ceil(times.length / 3)}" -frames:v 1 build/${tag}.jpg`);
