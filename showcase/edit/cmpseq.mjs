// cmpseq.mjs T0 N TAG : ref | ours (live page, no motion blur) at 30fps
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const [T0, N, tag] = [+process.argv[2], +process.argv[3], process.argv[4]];
const d = 'build/sq'; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 666, height: 374 }, deviceScaleFactor: .5 });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.ready);
execSync(`ffmpeg -v error -y -ss ${T0} -i ../../.reanimate/ref7/ref.mp4 -frames:v ${N} -vf "crop=666:374:27:331,scale=333:187" ${d}/r_%03d.png`);
for (let i = 1; i <= N; i++) { const t = T0 + (i - 1) / 30; await p.evaluate(t => window.seek(t), t); await p.screenshot({ path: `${d}/o_${String(i).padStart(3, '0')}.png` });
  const k = String(i).padStart(3, '0'); execSync(`ffmpeg -v error -y -i ${d}/r_${k}.png -i ${d}/o_${k}.png -filter_complex "[0][1]hstack,drawtext=text='${t.toFixed(3)}':fontcolor=red:fontsize=14:x=3:y=3" ${d}/p_${k}.png`); }
await b.close();
execSync(`ffmpeg -v error -y -i ${d}/p_%03d.png -vf "tile=3x${Math.ceil(N / 3)}" -frames:v 1 build/${tag}.jpg`);
