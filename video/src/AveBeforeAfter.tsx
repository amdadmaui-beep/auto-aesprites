// Before / after comparison for the AVE realtor reel: the untouched source on top, our edit below (its audio plays).
// before_169.mp4 = the same two source parts with nothing done to them; after.mp4 = the rendered AveTalkReel.
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

const { fontFamily: POP } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
const FPS = 30;
const CUT = Math.round(27.13 * FPS);
const DUR = CUT;
const ACC = "#DDFB6A";

const Pill: React.FC<{ text: string; lime?: boolean; top: number }> = ({ text, lime, top }) => (
  <div
    style={{
      position: "absolute", left: 40, top, padding: "10px 30px", borderRadius: 99, fontFamily: POP, fontWeight: 800, fontSize: 40, letterSpacing: "0.08em",
      color: lime ? "#0a0a0a" : "#fff", background: lime ? ACC : "rgba(255,255,255,0.14)", border: lime ? "none" : "2px solid rgba(255,255,255,0.35)",
    }}
  >
    {text}
  </div>
);

const BeforeAfter: React.FC = () => {
  const fr = useCurrentFrame();
  const fade = interpolate(fr, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#070707" }}>
      <div style={{ opacity: fade }}>
        <Pill text="BEFORE" top={44} />
        <Sequence durationInFrames={CUT} layout="none">
          <OffthreadVideo muted src={staticFile("ave/reel/before_169.mp4")} style={{ position: "absolute", left: 0, top: 136, width: 1080, height: 608 }} />
        </Sequence>
      </div>
      <Pill text="AFTER" lime top={784} />
      <OffthreadVideo src={staticFile("ave/reel/after.mp4")} style={{ position: "absolute", left: 270, top: 772, width: 640, height: 1138, borderRadius: 28 }} />
    </AbsoluteFill>
  );
};

export const AveBeforeAfterComposition: React.FC = () => (
  <Composition id="AveBeforeAfter" component={BeforeAfter} durationInFrames={DUR} fps={FPS} width={1080} height={1920} />
);
