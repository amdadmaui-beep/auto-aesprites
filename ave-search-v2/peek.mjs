// node peek.mjs f0,f1,... TAG : reference | ours stills (no motion blur) -> build/TAG.jpg
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
let fr = process.argv[2]; const tag = process.argv[3] || 'peek';
fr = fr.includes(':') ? (([a, n]) => Array.from({ length: n }, (_, i) => a + i))(fr.split(':').map(Number)) : fr.split(',').map(Number);
const d = 'build/pk'; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 / 3 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.ready);
let i = 0; for (const x of fr) { i++; const k = String(i).padStart(3, '0'); await p.evaluate(t => window.seek(t), x / 30); await p.screenshot({ path: `${d}/o_${k}.png` });
  execSync(`ffmpeg -v error -y -i ../.reanimate/ref8/ref.mp4 -vf "select=eq(n\\,${x}),scale=360:360" -frames:v 1 ${d}/r_${k}.png`);
  execSync(`ffmpeg -v error -y -i ${d}/r_${k}.png -i ${d}/o_${k}.png -filter_complex "[0][1]hstack,drawtext=text='f${x}':fontcolor=red:fontsize=20:x=4:y=4" ${d}/p_${k}.png`); }
await b.close();
execSync(`ffmpeg -v error -y -i ${d}/p_%03d.png -vf "scale=480:240,tile=3x${Math.ceil(fr.length / 3)}" -frames:v 1 build/${tag}.jpg`);
