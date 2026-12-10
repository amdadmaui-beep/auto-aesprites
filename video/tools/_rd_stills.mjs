import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
const root = process.cwd();
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const comp = await selectComposition({ serveUrl, id: "RedDoorWarehouse" });
const secs = process.argv.slice(2).map(Number);
for (const s of secs) {
  const frame = Math.round(s * 60);
  await renderStill({ serveUrl, composition: comp, frame, output: path.join(root, `out/samples/red-door/storyboards/frames/t${s.toFixed(2).replace(".", "_")}.png`) });
  console.log("still", s);
}
