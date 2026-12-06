// node bright.mjs 255:50  -> per-frame mean luma (90x90, no motion blur) of ours vs reference
import { createRequire } from 'module'; import path from 'path'; import { execSync } from 'child_process'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const [a, n] = process.argv[2].split(':').map(Number);
const ref = JSON.parse(fs.readFileSync('compare/baseline_v1/curves.json')).ref_bright;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 / 12 });
await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.ready);
const out = [];
for (let fr = a; fr < a + n; fr++) { await p.evaluate(t => window.seek(t), fr / 30); const png = await p.screenshot({ type: 'png' });
  fs.writeFileSync('build/_b.png', png);
  const v = execSync(`python3 -c "import cv2;im=cv2.imread('build/_b.png');print(round(float((im[...,2]*.299+im[...,1]*.587+im[...,0]*.114).mean()),1))"`).toString().trim();
  out.push(`${fr}:${v}/${ref[fr]}`); }
await b.close(); console.log(out.join('  '));
