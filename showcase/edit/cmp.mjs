// side-by-side: reference FINAL window | ours, for given times -> build/<tag>.jpg
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const times = process.argv[2].split(',').map(Number), tag = process.argv[3] || 'c';
const d = `build/${tag}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 666, height: 374 } });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.ready);
for (const t of times) { await p.evaluate(t => window.seek(t), t); await p.screenshot({ path: `${d}/o_${t.toFixed(3)}.png` });
  execSync(`ffmpeg -v error -y -ss ${t} -i ../../.reanimate/ref7/ref.mp4 -frames:v 1 -vf crop=666:374:27:331 ${d}/r_${t.toFixed(3)}.png`);
  execSync(`ffmpeg -v error -y -i ${d}/r_${t.toFixed(3)}.png -i ${d}/o_${t.toFixed(3)}.png -filter_complex "[0][1]hstack,drawtext=text='${t.toFixed(2)}':fontcolor=red:fontsize=22:x=6:y=6" ${d}/s_${t.toFixed(3)}.png`); }
await b.close();
const cols = Math.min(2, times.length);
execSync(`ffmpeg -v error -y -pattern_type glob -i '${d}/s_*.png' -vf "scale=666:187,tile=${cols}x${Math.ceil(times.length / cols)}" build/${tag}.jpg`);
