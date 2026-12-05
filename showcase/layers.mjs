// render chrome layers at 1080x1920 (and a 720 'all' preview with the reference's labels for measuring)
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
fs.mkdirSync('build', { recursive: true });
const b = await chromium.launch();
for (const [layer, dpr, text, out] of [['bg', 1.5, null, 'bg'], ['fg', 1.5, null, 'fg'], ['maskTop', 1.5, null, 'maskTop'], ['maskBot', 1.5, null, 'maskBot'], ['maskPills', 1.5, null, 'maskPills'],
  ['all', 1, { tag: 'PRODUCT, POSITIONED', studio: 'BENI MEDIA' }, 'check']]) {
  const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: dpr });
  if (text) await p.addInitScript(t => { window.TEXT = t; }, text);
  await p.goto('file://' + path.resolve('chrome.html') + '?layer=' + layer); await p.evaluate(() => window.ready);
  await p.screenshot({ path: `build/${out}.png`, omitBackground: layer === 'fg' }); await p.close(); }
await b.close();
