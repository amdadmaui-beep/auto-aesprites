import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const ids = process.argv.slice(3); const outDir = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") , onProgress: () => {} , ignoreRegisterRootWarning: true});
for (const id of ids) { const c = await selectComposition({ serveUrl, id }); await renderStill({ composition: c, serveUrl, output: path.join(outDir, `${id}.png`) }); console.log(id); }
fs.rmSync(serveUrl, { recursive: true, force: true });
