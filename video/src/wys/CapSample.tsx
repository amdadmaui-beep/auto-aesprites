// Group Chat vertical clip: caption sample in the "Hera" reference style, in gold.
//  - real footage, no blur; words sit over the body/chair, never the face
//  - big word: Inter Tight 900 italic, tight tracking, gold gradient (light top -> deep gold base), thin dark edge
//  - small italic lead line above-left; small gold pill tag; tiny word caption at the bottom
import React from "react";
import { AbsoluteFill, Img, staticFile, Composition, registerRoot } from "remotion";
import { loadFont } from "@remotion/google-fonts/InterTight";
import { loadFont as loadRC } from "@remotion/google-fonts/RobotoCondensed";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });

const { fontFamily: IT } = loadFont("italic", { weights: ["500", "700", "900"], subsets: ["latin"] });
loadFont("normal", { weights: ["500", "600"], subsets: ["latin"] });
const GOLD = "linear-gradient(180deg, #FFF1B8 0%, #FFD24A 38%, #E9A90C 70%, #A86A00 100%)";
const SHADOW = "0 2px 4px rgba(0,0,0,.45), 0 6px 24px rgba(0,0,0,.35)";

const Big: React.FC<{ text: string; lead?: string; tag?: string; trail?: string; y: number; size: number }> = ({ text, lead, tag, trail, y, size }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", fontFamily: IT, fontStyle: "italic", lineHeight: 0.92 }}>
    <span style={{ position: "relative", display: "inline-block" }}>
      {lead && (
        <div style={{ textAlign: "left", paddingLeft: size * 0.12, fontSize: Math.max(50, size * 0.2), fontWeight: 500, color: "#FFF6DA", letterSpacing: "-0.03em", textShadow: SHADOW, marginBottom: size * 0.02 }}>{lead}</div>
      )}
      <span style={{
        display: "inline-block", fontSize: size, fontWeight: 900, letterSpacing: "-0.06em", padding: "0 0.08em",
        backgroundImage: GOLD, WebkitBackgroundClip: "text", color: "transparent",
        WebkitTextStroke: `${Math.max(2, size * 0.008)}px rgba(90,52,0,.55)`,
        filter: "drop-shadow(0 3px 0 rgba(122,75,0,.9)) drop-shadow(0 10px 26px rgba(0,0,0,.45))", whiteSpace: "nowrap",
      }}>{text}</span>
      {tag && (
        <span style={{ position: "absolute", left: -size * 0.02, bottom: -size * 0.12, background: "linear-gradient(180deg,#FFD24A,#E3A10A)", color: "#2A1A00", fontWeight: 700, fontSize: size * 0.13, padding: "4px 18px", borderRadius: 999, boxShadow: "0 4px 14px rgba(0,0,0,.35)" }}>{tag}</span>
      )}
      {trail && (
        <span style={{ position: "absolute", right: size * 0.02, bottom: -size * 0.16, fontSize: size * 0.17, fontWeight: 700, color: "#FFF6DA", letterSpacing: "-0.02em", textShadow: SHADOW }}>{trail}</span>
      )}
    </span>
  </div>
);

// Ava-style title (v6, approved look): Anton uppercase, gold gradient, dark 3D drop, soft gold glow, glowing pixel squares
const PIX = [[-300,-150,46,.9],[-250,-60,30,.6],[-330,40,38,.7],[-200,120,26,.5],[270,-170,40,.8],[320,-70,28,.55],[250,30,50,.75],[340,110,30,.6],[-120,-210,24,.5],[160,-220,32,.6],[-60,170,22,.45],[110,160,36,.6],[-380,-20,20,.4],[390,0,24,.45]];
const Title: React.FC<{ top: string; bottom?: string; y: number; size: number }> = ({ top, bottom, y, size }) => {
  const word = (t: string, sz: number): React.CSSProperties => ({ display: "block", fontFamily: ANTON, fontSize: sz, lineHeight: 0.98, letterSpacing: "0.01em", textTransform: "uppercase",
    backgroundImage: "linear-gradient(180deg, #FFF3B0 0%, #FFD640 45%, #F0A90A 100%)", WebkitBackgroundClip: "text", color: "transparent",
    filter: `drop-shadow(0 ${sz*0.035}px 0 #5A3600) drop-shadow(0 ${sz*0.06}px 0 rgba(40,22,0,.85)) drop-shadow(0 0 ${sz*0.12}px rgba(255,196,40,.55)) drop-shadow(0 0 ${sz*0.35}px rgba(255,170,0,.30))` });
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", textAlign: "center" }}>
        {PIX.map(([x, yy, w, o], i) => (
          <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: w, marginLeft: x, marginTop: yy, background: "#FFCF3A", opacity: o * 0.85, boxShadow: "0 0 18px rgba(255,190,40,.8)", filter: i % 3 === 0 ? "blur(2px)" : undefined }} />
        ))}
        <span style={word(top, size)}>{top}</span>
        {bottom && <span style={word(bottom, size * 0.5)}>{bottom}</span>}
      </div>
    </div>
  );
};

const Small: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: 1700, textAlign: "center", fontFamily: IT, fontStyle: "normal", fontWeight: 600, fontSize: 56, color: "#fff", letterSpacing: "-0.01em", textShadow: SHADOW }}>{text}</div>
);

const Frame: React.FC<{ img: string; children: React.ReactNode; small: string }> = ({ img, children, small }) => (
  <AbsoluteFill style={{ background: "black" }}>
    <Img src={staticFile(`wys/work/thumb/${img}.png`)} style={{ width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)" }} />
    {children}
    <Small text={small} />
  </AbsoluteFill>
);

const Hook = () => (
  <Frame img="vert_src" small="seven">
    <Title top="7X" bottom="in one day" y={960} size={300} />
  </Frame>
);
const Line = () => (
  <Frame img="vert_src2" small="brand">
    <Title top="SOLD" bottom="the whole brand" y={980} size={250} />
  </Frame>
);

const Grid: React.FC = () => (
  <AbsoluteFill style={{ background: "#111" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}><Hook /></div>
    <div style={{ position: "absolute", left: 1120, top: 0, width: 1080, height: 1920, overflow: "hidden" }}><Line /></div>
  </AbsoluteFill>
);
const Root: React.FC = () => <Composition id="CapGrid" component={Grid} width={2200} height={1920} fps={30} durationInFrames={1} />;
registerRoot(Root);
