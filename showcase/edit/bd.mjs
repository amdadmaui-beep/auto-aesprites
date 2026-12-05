import { createRequire } from 'module'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file://' + path.resolve('backdrop.html')); await p.screenshot({ path: 'backdrop.png' }); await b.close();
