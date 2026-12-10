// Brenda in Chibi 3D, all built in code with three.js (src/brenda/chibi/ChibiBrenda.tsx) on a 3D comedy-club stage.
// BrendaChibiBoard: one frame per storyboard beat of "I dated a magician".
import React, { useMemo } from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { ARMS, ChibiBrenda, MIC_ARM, MIC_DOWN, MOUTH, type BodyState, type FaceState } from "./brenda/chibi/ChibiBrenda";
import { ANTON, INTER, LIME, OFF, INK } from "./brenda/holiday/kit";

const W = 1080, H = 1920;

function brickTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#3c1e1a"; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) {
    const x = k * 64 + (r % 2) * 32, y = r * 32;
    const v = ((r * 7 + k * 13) % 5) * 6;
    g.fillStyle = `rgb(${120 + v},${52 + v / 2},${42 + v / 3})`;
    g.fillRect(x + 3, y + 3, 58, 26);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
  return t;
}
function neonTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(20,8,30,0.9)"; g.beginPath(); g.roundRect(8, 8, 496, 240, 50); g.fill();
  g.shadowColor = "#ff4fb0"; g.shadowBlur = 30; g.fillStyle = "#ffe1f2";
  g.font = "italic bold 110px Georgia"; g.textAlign = "center"; g.fillText("Comedy", 256, 130);
  g.shadowColor = LIME; g.fillStyle = "#efffd0"; g.font = "bold 64px Arial"; g.fillText("N I G H T", 256, 215);
  return new THREE.CanvasTexture(c);
}

const AUD = [
  [-1.9, "#2b1b12"], [-1.3, "#e0b04a"], [-0.7, "#1a1a1a"], [-0.1, "#9a9a9a"], [0.5, "#6b3a1e"], [1.1, "#2b1b12"], [1.7, "#c26b2e"],
] as const;

const Stage: React.FC<{ laugh: number; t: number }> = ({ laugh, t }) => {
  const tex = useMemo(() => ({ brick: brickTexture(), neon: neonTexture() }), []);
  return (
    <group>
      {/* back wall */}
      <mesh position={[0, 2.2, -1.6]}><planeGeometry args={[9, 7]} /><meshStandardMaterial map={tex.brick} roughness={0.9} /></mesh>
      {/* neon sign */}
      <mesh position={[-1.35, 2.75, -1.55]}><planeGeometry args={[1.2, 0.6]} /><meshBasicMaterial map={tex.neon} transparent toneMapped={false} /></mesh>
      {/* curtains */}
      {[-1, 1].map((s) => (
        <group key={s} position={[2.25 * s, 2.2, -1.2]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0.17 * i * s, 0, 0.05 * (i % 2)]}><cylinderGeometry args={[0.13, 0.15, 7, 16]} /><meshStandardMaterial color={i % 2 ? "#8e1620" : "#b02430"} roughness={0.8} /></mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 4.6, -1.1]}><boxGeometry args={[9, 1, 0.3]} /><meshStandardMaterial color="#8e1620" roughness={0.8} /></mesh>
      {/* stage floor */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9, 4]} /><meshStandardMaterial color="#8a5632" roughness={0.6} /></mesh>
      <mesh position={[0, -0.25, 1.95]}><boxGeometry args={[9, 0.5, 0.1]} /><meshStandardMaterial color="#5c3418" roughness={0.7} /></mesh>
      {/* spotlight pool */}
      <mesh position={[0, 0.005, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.1, 48]} /><meshBasicMaterial color="#ffe2a8" transparent opacity={0.28} /></mesh>
      {/* audience heads in the foreground */}
      {AUD.map(([x, hair], i) => {
        const b = laugh * Math.abs(Math.sin(t * 9 + i * 1.3)) * 0.08 + Math.sin(t * 1.4 + i) * 0.01;
        return (
          <group key={i} position={[x, -0.55 + b, 2.6 + (i % 2) * 0.25]}>
            <mesh><sphereGeometry args={[0.28, 20, 16]} /><meshStandardMaterial color={hair} roughness={0.8} /></mesh>
            <mesh position={[0, -0.42, 0]}><capsuleGeometry args={[0.3, 0.3, 6, 12]} /><meshStandardMaterial color="#26222e" roughness={0.9} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

const Scene: React.FC<{ body: BodyState; face: FaceState; x?: number; laugh?: number; t?: number }> = ({ body, face, x = 0, laugh = 0, t = 0 }) => (
  <ThreeCanvas width={W} height={H} camera={{ fov: 30, position: [0, 1.6, 9] }} gl={{ antialias: true }} onCreated={({ camera }) => camera.lookAt(0, 1.45, 0)}>
    <color attach="background" args={["#1a0d0b"]} />
    <hemisphereLight args={["#ffe9d0", "#3a1c18", 0.9]} />
    <directionalLight position={[1.5, 4, 4]} intensity={2.2} color="#fff1dc" />
    <directionalLight position={[-3, 2, -2]} intensity={1.4} color="#ff8fc8" />
    <spotLight position={[0, 5, 3]} angle={0.45} penumbra={0.6} intensity={30} color="#ffe2b0" />
    <Stage laugh={laugh} t={t} />
    <group position={[x, 0, 0]}>
      <ChibiBrenda body={body} face={face} />
    </group>
  </ThreeCanvas>
);

const BASE_BODY: BodyState = { free: ARMS.rest, mic: MIC_ARM, micDown: 0, headTilt: 0, headTurn: 0, headNod: 0, lean: 0, hip: 0, bob: 0, legL: 0, legR: 0, shrug: 0 };
const BASE_FACE: FaceState = { mouth: MOUTH.rest, blink: 0, look: 0, brows: 0, lids: 0, laughEyes: 0 };

type Beat = { t: string; cap: string; hi?: string; card?: string; body?: Partial<BodyState>; arm?: keyof typeof ARMS; face?: Partial<FaceState>; mouth?: keyof typeof MOUTH; x?: number; laugh?: number; hook?: boolean };
export const BEATS: Beat[] = [
  { t: "0:00", hook: true, cap: "I DATED A MAGICIAN", hi: "MAGICIAN", mouth: "AH", arm: "rest" },
  { t: "0:04", cap: "THAT WAS WEIRD.", hi: "WEIRD.", card: "THE MAGICIAN", arm: "palm", mouth: "rest", face: { look: 0.8, brows: 0.6 }, body: { headTilt: -0.12 } },
  { t: "0:13", cap: "STARVING ARTIST LIFESTYLE", hi: "STARVING ARTIST", card: "THE MAGICIAN", arm: "shrug", mouth: "EE", body: { shrug: 1, headTilt: 0.1 } },
  { t: "0:14", cap: "(audience laughs)", card: "THE MAGICIAN", arm: "rest", body: { micDown: 1, mic: MIC_DOWN, bob: 0.03 }, mouth: "laugh", face: { laughEyes: 1 }, laugh: 1 },
  { t: "0:15", cap: "WE WOULD GO TO DINNER", card: "DINNER DATES", arm: "point", mouth: "OO", x: 0.6, body: { headTurn: 0.25 } },
  { t: "0:21", cap: "HE WOULD BERATE ME", hi: "BERATE", card: "DINNER DATES", arm: "self", mouth: "EE", face: { brows: -1 }, x: 0.6, body: { headNod: 0.08 } },
  { t: "0:40", cap: "MAKE IT DISAPPEAR", hi: "DISAPPEAR", card: "THE REAL MAGIC TRICK", arm: "magic", mouth: "AH", face: { brows: 0.8 }, x: -0.5 },
  { t: "0:47", cap: "I KNOW! I KNOW.", hi: "I KNOW!", card: "THE REAL MAGIC TRICK", arm: "wait", mouth: "OH", face: { brows: 1 }, x: -0.5, body: { headTilt: 0.1 } },
  { t: "0:57", cap: "I DON'T LIKE POOR PEOPLE", hi: "POOR PEOPLE", card: "MY TYPE", arm: "rest", mouth: "flat", face: { lids: 0.6 }, body: { headTilt: -0.06 } },
];

const BoardFrame: React.FC = () => {
  const i = useCurrentFrame();
  const b = BEATS[Math.min(i, BEATS.length - 1)];
  const body: BodyState = { ...BASE_BODY, ...(b.body ?? {}), free: ARMS[b.arm ?? "rest"] };
  const face: FaceState = { ...BASE_FACE, ...(b.face ?? {}), mouth: MOUTH[b.mouth ?? "rest"] };
  return (
    <AbsoluteFill style={{ background: "#120806" }}>
      <Scene body={body} face={face} x={b.x} laugh={b.laugh} t={i} />
      {b.hook && (
        <div style={{ position: "absolute", left: 40, top: 150 }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 27, letterSpacing: 7, color: LIME }}>BRENDA PONTIFF</div>
          <div style={{ fontFamily: ANTON, fontSize: 120, lineHeight: 1, color: OFF, WebkitTextStroke: `4px ${INK}` }}>I DATED A</div>
          <div style={{ fontFamily: ANTON, fontSize: 120, lineHeight: 1, color: LIME, WebkitTextStroke: `4px ${INK}` }}>MAGICIAN</div>
        </div>
      )}
      {b.card && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 130, background: "#FBF7F0", borderRadius: 18, border: `5px solid #4A2A1A`, padding: "26px 30px", fontFamily: ANTON, fontSize: 64, color: "#2a1a12", boxShadow: "0 12px 0 rgba(0,0,0,0.35)" }}>{b.card}</div>
      )}
      {!b.hook && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1120, textAlign: "center", fontFamily: ANTON, fontSize: 70, lineHeight: 1.05, color: OFF, WebkitTextStroke: `3px ${INK}`, textShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>
          {b.cap.split(" ").map((w, k) => <span key={k} style={{ color: b.hi?.split(" ").includes(w) ? LIME : OFF }}>{w} </span>)}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const BrendaChibiCompositions: React.FC = () => (
  <Composition id="BrendaChibiBoard" component={BoardFrame} durationInFrames={BEATS.length} fps={30} width={W} height={H} />
);
