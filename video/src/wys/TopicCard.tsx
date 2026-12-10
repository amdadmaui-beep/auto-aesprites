// Group Chat Ep 1001: topic lower-third (rendered with alpha, overlaid on the episode by ffmpeg at each chapter).
// Dark glass card, Group Chat green accent bar, "TOPIC" label + white title; slides in, holds, slides out.
import React from "react";
import { AbsoluteFill, Composition, Easing, interpolate, registerRoot, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

const { fontFamily: POP } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
const FPS = 24000 / 1001;
const DUR = 4.8;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Card: React.FC<{ text: string }> = ({ text }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: fr, fps, config: { damping: 18, stiffness: 160, mass: 0.7 } });
  const end = Math.round(DUR * fps);
  const ex = interpolate(fr, [end - 10, end - 1], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bar = interpolate(fr, [4, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, bottom: 110, transform: `translateX(${(1 - p) * -120 - ex * 140}px)`, opacity: Math.min(1, p * 1.6) * (1 - ex), filter: p < 0.6 || ex > 0.1 ? `blur(${(1 - Math.min(1, p)) * 10 + ex * 10}px)` : undefined }}>
        <div style={{ display: "flex", alignItems: "stretch", background: "linear-gradient(160deg, rgba(20,22,26,.9), rgba(10,11,14,.9))", borderRadius: 18, overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,.45)", border: "1.5px solid rgba(255,255,255,.12)" }}>
          <div style={{ width: 10, background: "linear-gradient(180deg,#5ED16A,#3A8FE0)", transform: `scaleY(${bar})`, transformOrigin: "top" }} />
          <div style={{ padding: "16px 30px 18px 24px", fontFamily: POP }}>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "0.22em", color: "#5ED16A" }}>GROUP CHAT · TOPIC</div>
            <div style={{ fontSize: 46, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.15 }}>{text}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="TopicCard" component={Card} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{ text: "The Masters & a $545M bet" }} />
);
registerRoot(Root);
