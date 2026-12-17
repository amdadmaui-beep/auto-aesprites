// Renders many stills from one bundle (much faster than `npx remotion still` per frame).
// Usage: node tools/stills.mjs <outDir> <CompId> <seconds,seconds,...> [<CompId> <secs> ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [outDir, ...pairs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: process.env.PUBLIC_DIR ? path.resolve(process.env.PUBLIC_DIR) : undefined });
for (let i = 0; i < pairs.length; i += 2) {
  const comp = await selectComposition({ serveUrl, id: pairs[i] });
  for (const t of pairs[i + 1].split(",")) {
    const frame = Math.round(Number(t) * comp.fps);
    await renderStill({ composition: comp, serveUrl, frame, output: path.join(outDir, `${pairs[i]}_${t}.png`) });
    console.log("still", pairs[i], t);
  }
}
// The bundle copies all of public/ (about 20 GB): delete it.
fs.rmSync(serveUrl, { recursive: true, force: true });
