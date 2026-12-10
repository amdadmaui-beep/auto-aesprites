// Brenda pixel-art cartoon: everything drawn in code (sprite, stage, audience, text). See src/brenda/pixel/sprite.tsx.
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { GESTURES, PixelSprite, rasterize, type Eyes, type Frame } from "./brenda/pixel/sprite";

const base: Omit<Frame, "pose"> = { mouth: "rest", eyes: "open", hipShift: 0, bob: 0, headX: 0, headY: 0, kneeL: 0, kneeR: 0, stride: 0 };

// test sheet: every gesture, and the faces
const SHEET: [string, string, Eyes][] = [
  ["mic", "AH", "open"], ["palm", "EE", "lookR"], ["shrug", "smile", "brows"], ["point", "OH", "open"], ["hip", "smirk", "side"],
  ["wave", "smile", "open"], ["count", "L", "lookL"], ["wait", "FV", "brows"], ["magic", "AH", "brows"], ["chest", "OO", "open"],
  ["self", "MBP", "annoyed"], ["thumbs", "smile", "open"], ["across", "flat", "deadpan"], ["fist", "laugh", "laugh"], ["scratch", "rest", "blink"],
  ["secret", "smirk", "side"], ["micdown", "laugh", "laugh"], ["twohands", "open", "half"], ["mic", "frown", "annoyed"], ["mic", "rest", "open"],
];
export const PixelSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#3a2a3a", flexWrap: "wrap", flexDirection: "row", padding: 20, gap: 10 }}>
    {SHEET.map(([g, m, e], i) => (
      <div key={i} style={{ width: 200, height: 410, background: "#5a3e52", position: "relative" }}>
        <PixelSprite grid={rasterize({ ...base, pose: GESTURES[g], mouth: m, eyes: e })} scale={4} style={{ position: "absolute", left: 4, top: 30 }} />
        <div style={{ position: "absolute", left: 6, top: 4, color: "#fff", font: "bold 18px monospace" }}>{g} {m} {e}</div>
      </div>
    ))}
  </AbsoluteFill>
);

export const PixelBig: React.FC = () => (
  <AbsoluteFill style={{ background: "#5a3e52", flexDirection: "row" }}>
    <PixelSprite grid={rasterize({ ...base, pose: GESTURES.mic, mouth: "AH", eyes: "open" })} scale={11} />
    <PixelSprite grid={rasterize({ ...base, pose: GESTURES.shrug, mouth: "smile", eyes: "side" })} scale={11} />
  </AbsoluteFill>
);

export const BrendaPixelCompositions: React.FC = () => (
  <>
    <Composition id="BrendaPixelBig" component={PixelBig} durationInFrames={1} fps={30} width={1080} height={1000} />
    <Composition id="BrendaPixelSheet" component={PixelSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
