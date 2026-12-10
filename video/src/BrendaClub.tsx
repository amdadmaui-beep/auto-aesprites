// Brenda on stage in a Rick's Clips-style 3D comedy club. Everything is built in code (like the tutorial):
// Brenda is the new code-drawn Rick-style character (src/brenda/rickBrenda.ts), a flat 2D cutout lit inside a
// 3D room with ink outlines, warm key light, purple-blue shadows, saturated colours, no pure black, blurred background.
// Storyboard stills: one per shot (props.shot). The old Gemini Brenda (BrendaCartoon) is kept, untouched.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import capData from "./brenda/cartoon/magician_captions.json";
import { Arm, Face, Mouth, drawRickBrenda, RB_W, RB_H, FOOT_Y } from "./brenda/rickBrenda";
import faceData from "./brenda/cartoon/magician_face.json";

type Light = "day" | "night" | "dawn";
type V3 = [number, number, number];
export type Shot = {
  n: number; t: number; arm: Arm; face: Face; blur: number; light: Light; cam: V3; look: V3; fov?: number; crowdLaugh?: boolean; caption: string;
};

// Stage: front edge z=0.6, stage top y=0.9. Brenda stands at x=0, z=-1.2, 1.85 tall.
const BRENDA_POS: V3 = [0, 0.9, -1.2];
const B_H = 1.85; const B_W = B_H * (RB_W / RB_H);
const FOOT_GAP = ((RB_H - FOOT_Y) / RB_H) * B_H;

export const SHOTS: Shot[] = [
  { n: 1, t: 2.95, arm: "mic", face: "talk", blur: 1.5, light: "day", cam: [0, 2.5, 4.2], look: [0, 1.85, -1.4], fov: 44, caption: "dated" },
  { n: 2, t: 3.6, arm: "magic", face: "talk", blur: 3, light: "day", cam: [0.6, 2.2, 3.0], look: [0, 1.95, -1.2], fov: 40, caption: "magician" },
  { n: 3, t: 5.5, arm: "mic", face: "side", blur: 7, light: "day", cam: [0.15, 2.45, 0.7], look: [0, 2.18, -1.2], fov: 34, caption: "weird." },
  { n: 4, t: 8.4, arm: "point", face: "talk", blur: 2, light: "day", cam: [-0.4, 1.35, 4.0], look: [0, 2.1, -1.2], fov: 42, caption: "magician." },
  { n: 5, t: 9.7, arm: "palm", face: "talk", blur: 3, light: "day", cam: [-2.4, 2.1, 2.4], look: [0, 1.9, -1.2], fov: 40, caption: "talented," },
  { n: 6, t: 13.6, arm: "shrug", face: "talk", blur: 4, light: "day", cam: [0.3, 2.3, 1.9], look: [0, 2.0, -1.2], fov: 40, caption: "starving" },
  { n: 7, t: 17.9, arm: "hip", face: "talk", blur: 2, light: "day", cam: [4.0, 1.9, 0.6], look: [0, 1.8, -1.4], fov: 40, caption: "dinner," },
  { n: 8, t: 21.0, arm: "wait", face: "brows", blur: 6, light: "day", cam: [-0.2, 2.4, 1.0], look: [0, 2.08, -1.2], fov: 36, caption: "loud," },
  { n: 9, t: 27.0, arm: "count", face: "talk", blur: 3, light: "day", cam: [1.2, 2.4, 3.4], look: [0, 1.95, -1.2], fov: 40, caption: "money." },
  { n: 10, t: 28.9, arm: "mic", face: "neutral", blur: 4, light: "day", cam: [0, 2.2, 2.3], look: [0, 2.05, -1.2], fov: 38, caption: "And," },
  { n: 11, t: 32.6, arm: "palm", face: "talk", blur: 3, light: "day", cam: [2.3, 2.2, 2.3], look: [0, 1.95, -1.2], fov: 40, caption: "plumbing." },
  { n: 12, t: 34.2, arm: "micdown", face: "laugh", blur: 4, light: "day", cam: [-0.6, 2.2, 2.6], look: [0, 1.95, -1.2], fov: 40, caption: "did." },
  { n: 13, t: 36.4, arm: "self", face: "talk", blur: 3, light: "night", cam: [0, 2.3, 2.8], look: [0, 2.0, -1.2], fov: 40, caption: "weird" },
  { n: 14, t: 41.3, arm: "magic", face: "talk", blur: 3, light: "night", cam: [-1.3, 2.1, 2.4], look: [0, 1.95, -1.2], fov: 40, caption: "disappear" },
  { n: 15, t: 43.8, arm: "wait", face: "talk", blur: 5, light: "night", cam: [0.4, 2.35, 1.4], look: [0, 2.15, -1.2], fov: 38, caption: "sleeves" },
  { n: 16, t: 44.7, arm: "micdown", face: "laugh", blur: 6, light: "night", cam: [0.3, 2.35, 1.3], look: [0, 2.2, -1.2], fov: 38, caption: "cash." },
  { n: 17, t: 47.4, arm: "mic", face: "brows", blur: 7, light: "night", cam: [-0.15, 2.45, 0.8], look: [0, 2.18, -1.2], fov: 34, caption: "know!" },
  { n: 18, t: 52.9, arm: "mic", face: "talk", blur: 1, light: "night", cam: [0.5, 2.6, 8.5], look: [0, 2.0, -1.2], fov: 30, caption: "men." },
  { n: 19, t: 54.8, arm: "count", face: "talk", blur: 3, light: "night", cam: [0.9, 2.3, 2.2], look: [0, 2.05, -1.2], fov: 40, caption: "rebellious" },
  { n: 20, t: 58.2, arm: "point", face: "side", blur: 7, light: "night", cam: [0.1, 2.45, 0.65], look: [0, 2.18, -1.2], fov: 34, caption: "poor" },
  { n: 21, t: 61, arm: "micdown", face: "laugh", blur: 1, light: "dawn", cam: [1.6, 3.6, 6.5], look: [0, 1.7, -1.2], fov: 44, caption: "" },
];

const PAL = {
  day: { bg: "#3b2a5c", key: "#ffd9a0", keyI: 52, hemiSky: "#8a7bff", hemiGround: "#ff9a5c", hemiI: 1.1, fog: "#4a3570", neon: "#ff4fa3", amb: 0.25 },
  night: { bg: "#18214f", key: "#cfe0ff", keyI: 45, hemiSky: "#3b5bff", hemiGround: "#5a2a7a", hemiI: 0.9, fog: "#1c2a66", neon: "#46d7ff", amb: 0.18 },
  dawn: { bg: "#7a3f7a", key: "#ffc0d8", keyI: 60, hemiSky: "#ff8ac8", hemiGround: "#ffb36b", hemiI: 1.2, fog: "#9a5a8f", neon: "#ffd36b", amb: 0.3 },
};

const lerpS = (a: number, b: number, k: number) => a + (b - a) * k;
// ---------- painted textures ----------
const canvasTex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const brickTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = "#5b2430"; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) {
    const x = c * 64 + (r % 2) * 32, y = r * 32;
    const v = 150 + rnd() * 50; g.fillStyle = `rgb(${v},${60 + rnd() * 25},${55 + rnd() * 20})`;
    g.fillRect(x + 3, y + 3, 58, 26);
    g.fillStyle = "rgba(255,210,180,0.18)"; g.fillRect(x + 3, y + 3, 58, 4);
  }
  g.strokeStyle = "rgba(40,10,30,0.9)"; g.lineWidth = 2;
  for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) g.strokeRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26);
}, [3, 2]);

const plankTex = () => canvasTex(512, 512, (g) => {
  for (let i = 0; i < 8; i++) {
    const v = 120 + rnd() * 40; g.fillStyle = `rgb(${v + 50},${v - 5},${v - 55})`; g.fillRect(0, i * 64, 512, 64);
    g.strokeStyle = "rgba(90,40,20,0.35)"; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) { g.beginPath(); const y = i * 64 + 8 + rnd() * 48; g.moveTo(0, y); g.bezierCurveTo(170, y + rnd() * 10 - 5, 340, y + rnd() * 10 - 5, 512, y); g.stroke(); }
    g.fillStyle = "#3a1a20"; g.fillRect(0, i * 64, 512, 4);
    g.fillRect(((i * 197) % 400) + 40, i * 64, 4, 64);
  }
}, [3, 1]);

const floorTex = () => canvasTex(512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#5b3b7e" : "#43295f"; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(25,10,40,0.8)"; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
}, [6, 6]);

const curtainTex = () => canvasTex(256, 256, (g) => {
  const grd = g.createLinearGradient(0, 0, 256, 0);
  for (let i = 0; i <= 8; i++) grd.addColorStop(i / 8, i % 2 ? "#e0283c" : "#8a0f2a");
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(40,0,20,0.6)"; g.lineWidth = 3; for (let i = 1; i < 8; i += 2) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); }
}, [2, 1]);

const neonTex = (color: string) => canvasTex(1024, 256, (g) => {
  g.font = "900 170px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = color; g.shadowBlur = 40; g.fillStyle = color; g.fillText("COMEDY", 512, 135);
  g.shadowBlur = 0; g.fillStyle = "#fff6fb"; g.fillText("COMEDY", 512, 135);
  g.lineWidth = 6; g.strokeStyle = "#2a1030"; g.strokeText("COMEDY", 512, 135);
});

// Rick-style audience member: round white head, ink outline, simple face, coloured body
// Rick-style audience member, FULL seated figure down to the floor (never cut off): white egg head, ink outline,
// coloured top, stick legs + feet, on a chair (or a tall bar stool for the front row). back = seen from behind.
const GUEST_W = 256;
const guestTex = (body: string, hair: string, laugh: boolean, back: boolean, tall = false) => {
  const H = tall ? 640 : 512;           // tall = bar stool: longer chair legs, same person
  const seatY = H - (tall ? 250 : 130); // top of the seat
  return canvasTex(GUEST_W, H, (g) => {
    const INKC = "#1d1720"; g.lineJoin = "round"; g.lineCap = "round";
    const wood = "#7a3b2a", woodD = "#55261b";
    // chair legs to the floor
    g.strokeStyle = INKC; g.lineWidth = 9;
    for (const x of [62, 194]) { g.beginPath(); g.moveTo(x, seatY + 10); g.lineTo(x + (x < 128 ? -6 : 6), H - 6); g.stroke(); }
    if (tall) { g.lineWidth = 7; g.beginPath(); g.moveTo(58, seatY + 150); g.lineTo(198, seatY + 150); g.stroke(); }
    if (!back) {
      // front: stick legs hanging from the seat to the floor (or the stool rung), little black feet
      g.lineWidth = 10;
      for (const x of [104, 152]) { g.beginPath(); g.moveTo(x, seatY); g.lineTo(x + (x < 128 ? -4 : 4), H - (tall ? 100 : 14)); g.stroke(); }
      g.fillStyle = INKC; for (const x of [96, 160]) { g.beginPath(); g.ellipse(x, H - (tall ? 96 : 10), 20, 9, 0, 0, Math.PI * 2); g.fill(); }
    }
    // seat
    g.fillStyle = wood; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.roundRect(46, seatY - 6, 164, 22, 6); g.fill(); g.stroke();
    // body (rounded top, sits on the seat)
    const bodyTop = seatY - 150;
    g.fillStyle = body; g.beginPath(); g.moveTo(62, seatY); g.quadraticCurveTo(56, bodyTop + 10, 128, bodyTop); g.quadraticCurveTo(200, bodyTop + 10, 194, seatY); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(20,10,40,0.18)"; g.beginPath(); g.moveTo(150, seatY); g.quadraticCurveTo(196, bodyTop + 30, 194, seatY); g.closePath(); g.fill();
    if (back) {
      // chair back in front of their lower back
      g.fillStyle = wood; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.roundRect(54, seatY - 96, 148, 70, 10); g.fill(); g.stroke();
      g.strokeStyle = woodD; g.lineWidth = 4; g.beginPath(); g.moveTo(70, seatY - 62); g.lineTo(186, seatY - 62); g.stroke();
      g.strokeStyle = INKC; g.lineWidth = 9; for (const x of [62, 194]) { g.beginPath(); g.moveTo(x, seatY - 30); g.lineTo(x, seatY + 8); g.stroke(); }
    } else {
      // stick arms resting on the lap
      g.strokeStyle = INKC; g.lineWidth = 9;
      g.beginPath(); g.moveTo(74, bodyTop + 40); g.lineTo(70, seatY - 40); g.lineTo(108, seatY - 16); g.stroke();
      g.beginPath(); g.moveTo(182, bodyTop + 40); g.lineTo(186, seatY - 40); g.lineTo(148, seatY - 16); g.stroke();
    }
    // head
    const hy = bodyTop - 70;
    g.fillStyle = "#f6f2f4"; g.strokeStyle = INKC; g.lineWidth = 7; g.beginPath(); g.ellipse(128, hy, 76, 80, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = hair;
    if (back) { g.beginPath(); g.ellipse(128, hy - 6, 78, 76, 0, Math.PI * 0.9, Math.PI * 2.1); g.closePath(); g.fill(); g.stroke(); return; }
    g.beginPath(); g.ellipse(128, hy - 46, 68, 34, 0, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = INKC; g.lineWidth = 6;
    if (laugh) {
      for (const ex of [100, 156]) { g.beginPath(); g.arc(ex, hy + 2, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.fillStyle = "#4a1426"; g.beginPath(); g.ellipse(128, hy + 38, 30, 22, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#fff"; g.fillRect(104, hy + 38, 48, 7);
    } else {
      g.fillStyle = INKC; for (const ex of [102, 154]) { g.beginPath(); g.ellipse(ex, hy, 7, 9, 0, 0, Math.PI * 2); g.fill(); }
      g.beginPath(); g.arc(128, hy + 26, 16, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    }
  });
};

// ---------- helpers ----------
const Ink: React.FC<{ geo: THREE.BufferGeometry; color?: string }> = ({ geo, color = "#2a1838" }) => {
  const e = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return <lineSegments geometry={e}><lineBasicMaterial color={color} /></lineSegments>;
};
const InkBox: React.FC<{ size: V3; pos: V3; mat: THREE.Material }> = ({ size, pos, mat }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(...size), [size[0], size[1], size[2]]);
  return <group position={pos}><mesh geometry={geo} material={mat} castShadow receiveShadow /><Ink geo={geo} /></group>;
};
const RoundTable: React.FC<{ pos: V3; mat: THREE.Material }> = ({ pos, mat }) => {
  const top = useMemo(() => new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28), []);
  const leg = useMemo(() => new THREE.CylinderGeometry(0.04, 0.04, 0.55, 10), []);
  return (
    <group position={pos}>
      <group position={[0, 0.57, 0]}><mesh geometry={top} material={mat} castShadow receiveShadow /><Ink geo={top} /></group>
      <mesh geometry={leg} material={mat} position={[0, 0.28, 0]} castShadow />
    </group>
  );
};

// flat cutout with a proper silhouette shadow; shadowOnly = invisible but still casts its shadow (for the blurred layer)
const Cutout: React.FC<{ tex: THREE.Texture; w: number; h: number; pos: V3; rotY?: number; rotZ?: number; shadowOnly?: boolean }> = ({ tex, w, h, pos, rotY = 0, rotZ = 0, shadowOnly }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, colorWrite: !shadowOnly, depthWrite: !shadowOnly }), [tex, shadowOnly]);
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }), [tex]);
  return (
    <mesh position={[pos[0], pos[1] + h / 2, pos[2]]} rotation={[0, rotY, rotZ]} material={mat} customDepthMaterial={depth} castShadow receiveShadow={!shadowOnly}>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
};

const CameraRig: React.FC<{ cam: V3; look: V3; fov: number }> = ({ cam, look, fov }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(...look);
  return null;
};

type Pal = typeof PAL.day;
export type FrameState = {
  cam: V3; look: V3; fov: number; pal: Pal; blur: number; arm: Arm; armTo: Arm; k: number; face: Face; mouth: Mouth;
  blink: boolean; crowdLaugh: boolean; spot: number;
  bx: number; walk: number | null; shift: number; breathe: number; headTilt: number; nod: number; heads: number;
};

// ---------- sight gags (Rick style props drawn in code, popping in the 3D world next to her) ----------
const INKG = "#1d1720";
const hatTex = () => canvasTex(256, 256, (g) => {
  g.lineJoin = "round"; g.strokeStyle = INKG; g.lineWidth = 9;
  g.fillStyle = "#231c2b"; g.beginPath(); g.ellipse(128, 214, 112, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();      // brim
  g.beginPath(); g.moveTo(58, 210); g.lineTo(66, 52); g.quadraticCurveTo(128, 34, 190, 52); g.lineTo(198, 210); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#c62230"; g.fillRect(62, 160, 132, 30); g.strokeRect(62, 160, 132, 30);                              // red band
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(80, 60); g.lineTo(92, 58); g.lineTo(88, 150); g.lineTo(76, 152); g.closePath(); g.fill();
  g.fillStyle = "#130e18"; g.beginPath(); g.ellipse(128, 52, 60, 14, 0, 0, Math.PI * 2); g.fill();                     // opening
});
const rabbitTex = () => canvasTex(256, 320, (g) => {
  g.lineJoin = "round"; g.strokeStyle = INKG; g.lineWidth = 8; g.fillStyle = "#fbf7f9";
  for (const x of [92, 164]) { g.beginPath(); g.ellipse(x, 90, 24, 78, x < 128 ? -0.15 : 0.15, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.fillStyle = "#f3a6b8"; for (const x of [92, 164]) { g.beginPath(); g.ellipse(x, 96, 10, 52, x < 128 ? -0.15 : 0.15, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#fbf7f9"; g.beginPath(); g.ellipse(128, 220, 82, 76, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INKG; for (const x of [100, 156]) { g.beginPath(); g.ellipse(x, 208, 9, 12, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#f07a95"; g.beginPath(); g.ellipse(128, 236, 12, 8, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = 5; g.beginPath(); g.moveTo(128, 244); g.quadraticCurveTo(116, 262, 104, 254); g.moveTo(128, 244); g.quadraticCurveTo(140, 262, 152, 254); g.stroke();
});
const checkTex = () => canvasTex(256, 200, (g) => {
  g.lineJoin = "round"; g.strokeStyle = INKG; g.lineWidth = 8;
  g.fillStyle = "#f7f3ea"; g.beginPath(); g.rect(78, 14, 104, 120); g.fill(); g.stroke();                             // receipt
  g.strokeStyle = "#9a93a6"; g.lineWidth = 5; for (let y = 38; y < 110; y += 18) { g.beginPath(); g.moveTo(92, y); g.lineTo(168, y); g.stroke(); }
  g.fillStyle = "#c62230"; g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.fillText("$$$", 130, 128);
  g.fillStyle = "#231c2b"; g.strokeStyle = INKG; g.lineWidth = 8; g.beginPath(); g.roundRect(20, 92, 216, 96, 14); g.fill(); g.stroke(); // folder
  g.strokeStyle = "#f2b632"; g.lineWidth = 4; g.beginPath(); g.roundRect(34, 106, 188, 68, 8); g.stroke();
});
const poofTex = () => canvasTex(320, 256, (g) => {
  g.lineJoin = "round"; g.strokeStyle = "#5c5470"; g.lineWidth = 8; g.fillStyle = "#f4f1f7";
  const puffs: [number, number, number][] = [[90, 150, 62], [160, 120, 78], [236, 150, 60], [128, 186, 56], [200, 190, 54], [160, 70, 46]];
  g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fill(); g.stroke();
  g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r - 6, y); g.arc(x, y, r - 6, 0, Math.PI * 2); } g.fill();
  g.fillStyle = "#f2b632"; for (const [x, y] of [[40, 60], [282, 70], [60, 230], [290, 220]]) { g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 6, y - 6); g.lineTo(x + 18, y); g.lineTo(x + 6, y + 6); g.lineTo(x, y + 18); g.lineTo(x - 6, y + 6); g.lineTo(x - 18, y); g.lineTo(x - 6, y - 6); g.closePath(); g.fill(); }
});
const billTex = () => canvasTex(200, 100, (g) => {
  g.lineJoin = "round"; g.strokeStyle = INKG; g.lineWidth = 7; g.fillStyle = "#7cc96a";
  g.beginPath(); g.roundRect(6, 6, 188, 88, 8); g.fill(); g.stroke();
  g.strokeStyle = "#3f8a3a"; g.lineWidth = 4; g.beginPath(); g.roundRect(18, 18, 164, 64, 6); g.stroke();
  g.fillStyle = "#e9f6df"; g.beginPath(); g.ellipse(100, 50, 26, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#2f6a2c"; g.font = "900 38px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 100, 52);
});
const backOut = (u: number) => { const x = Math.max(0, Math.min(1, u)), c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
// a point of her drawing (canvas px) -> world, for props held in or flying from her hands
const handWorld = (st: FrameState, cx: number, cy: number): V3 => [
  st.bx + (cx / RB_W - 0.5) * B_W, BRENDA_POS[1] - FOOT_GAP + (1 - cy / RB_H) * B_H, BRENDA_POS[2] + 0.06];
const Prop: React.FC<{ tex: THREE.Texture; w: number; h: number; at: V3; st: FrameState; rotZ?: number; opacity?: number }> = ({ tex, w, h, at, st, rotZ = 0, opacity = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, roughness: 0.8 }), [tex]);
  mat.opacity = opacity;
  if (w <= 0.001 || opacity <= 0.01) return null;
  return <mesh position={at} rotation={[0, Math.atan2(st.cam[0] - at[0], st.cam[2] - at[2]), rotZ]} material={mat}><planeGeometry args={[w, h]} /></mesh>;
};
const BILLS = Array.from({ length: 16 }, (_, i) => ({
  side: i % 3 === 0 ? 0 : 1, delay: i * 0.045, vx: ((i * 37) % 11) / 11 - 0.5, vy: 0.9 + ((i * 53) % 7) / 10, spin: (i % 2 ? 1 : -1) * (2 + (i % 4)),
}));
const Gags: React.FC<{ st: FrameState; t: number }> = ({ st, t }) => {
  const tx = useMemo(() => ({ hat: hatTex(), rabbit: rabbitTex(), check: checkTex(), poof: poofTex(), bill: billTex() }), []);
  const out: React.ReactNode[] = [];
  // 1) "I dated a MAGICIAN": top hat pops up by her raised hand, a rabbit pops out of it, both shrink away
  if (t >= 3.0 && t < 4.7) {
    const at = handWorld(st, 520, 250);
    const sIn = backOut((t - 3.05) / 0.28), sOut = 1 - clamp01((t - 4.42) / 0.2);
    const sc = sIn * sOut;
    const rab = backOut((t - 3.32) / 0.3) * sOut;
    out.push(<Prop key="rab" tex={tx.rabbit} st={st} w={0.36 * sc} h={0.45 * sc} at={[at[0] + 0.04, at[1] + 0.1 + 0.2 * rab, at[2] - 0.01]} rotZ={Math.sin(t * 9) * 0.06 * rab} />);
    out.push(<Prop key="hat" tex={tx.hat} st={st} w={0.45 * sc} h={0.45 * sc} at={[at[0] + 0.04, at[1] - 0.04, at[2]]} rotZ={-0.12 + Math.sin(t * 5) * 0.03} />);
  }
  // 2) "when the check would come ... make it DISAPPEAR": check folder lands on the stool, vanishes in a poof on 41.1
  if (t >= 39.15 && t < 42.0) {
    const at: V3 = [1.3, 1.82, -1.86];
    const drop = clamp01((t - 39.15) / 0.3);
    if (t < 41.12) out.push(<Prop key="chk" tex={tx.check} st={st} w={0.5 * backOut(drop)} h={0.39 * backOut(drop)} at={[at[0], at[1] + (1 - drop) * 0.5, at[2]]} rotZ={0.08} />);
    if (t >= 41.08) {
      const u = clamp01((t - 41.08) / 0.3), fade = 1 - clamp01((t - 41.45) / 0.45);
      out.push(<Prop key="poof" tex={tx.poof} st={st} w={0.66 * backOut(u)} h={0.53 * backOut(u)} at={[at[0], at[1] + 0.05 + u * 0.05, at[2] + 0.02]} opacity={fade} />);
    }
  }
  // 3) "nothing up my sleeves but hard-earned CASH": bills flutter out of both sleeves and drift down to the stage
  if (t >= 43.4 && t < 46.2) {
    const hands: V3[] = [handWorld(st, 190, 540), handWorld(st, 500, 570)];
    BILLS.forEach((b, i) => {
      const u = t - 43.4 - b.delay; if (u < 0) return;
      const h0 = hands[b.side];
      const dir = b.side === 0 ? -1 : 1;
      const x = h0[0] + dir * (0.35 + Math.abs(b.vx) * 0.5) * u + Math.sin(u * 5 + i) * 0.05 * Math.min(1, u * 2);
      const y = Math.max(BRENDA_POS[1] + 0.03, h0[1] + b.vy * 0.18 * u - 0.6 * u * u);
      const z = h0[2] + 0.12 + (i % 4) * 0.03;
      const landed = y <= BRENDA_POS[1] + 0.031;
      const fade = landed ? 1 - clamp01((t - 45.4) / 0.6) : 1;
      const sc = backOut(u / 0.18);
      out.push(<Prop key={`b${i}`} tex={tx.bill} st={st} w={0.16 * sc} h={0.08 * sc} at={[x, y, z]} rotZ={landed ? 0 : Math.sin(u * b.spin) * 0.9} opacity={fade} />);
    });
  }
  return <>{out}</>;
};

// front row: real 3D audience members between the camera and the stage (backs of their heads), so they move
// with true perspective when the camera pushes, slides or follows her. Rendered on their own layer in FRONT of Brenda.
const FRONT_ROW: { x: number; z: number; y: number; body: string; hair: string }[] = [
  { x: -1.45, z: 1.45, y: 0.78, body: "#4a90e2", hair: "#3a2418" },
  { x: -0.62, z: 1.3, y: 0.7, body: "#bd10e0", hair: "#d9a441" },
  { x: 0.7, z: 1.38, y: 0.74, body: "#f5a623", hair: "#2a2a2a" },
  { x: 1.5, z: 1.5, y: 0.8, body: "#50e3c2", hair: "#a33" },
];
const FrontRow: React.FC<{ st: FrameState; t: number }> = ({ st, t }) => {
  const texs = useMemo(() => FRONT_ROW.map((g) => guestTex(g.body, g.hair, false, true, true)), []);
  return (
    <>
      {FRONT_ROW.map((g, i) => {
        const bounce = st.crowdLaugh ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 0.05 : Math.sin(t * 0.9 + i) * 0.006;
        const rot = Math.atan2(st.cam[0] - g.x, st.cam[2] - g.z);
        return <Cutout key={i} tex={texs[i]} w={0.7} h={1.75} pos={[g.x, bounce, g.z]} rotY={rot} />;
      })}
    </>
  );
};

const Club: React.FC<{ st: FrameState; layer: "all" | "bg" | "fg" | "front"; time?: number }> = ({ st, layer, time = 0 }) => {
  const P = st.pal;
  const back = st.cam[2] < BRENDA_POS[2];
  // one canvas + texture, redrawn every frame (pose, in-between, mouth, blink)
  const brenda = useMemo(() => canvasTex(RB_W, RB_H, () => {}), []);
  drawRickBrenda((brenda.image as HTMLCanvasElement).getContext("2d")!, st.arm, st.face, back, {
    armTo: st.armTo, k: st.k, mouth: st.mouth, blink: st.blink, walk: st.walk ?? undefined, shift: st.shift, breathe: st.breathe, tilt: st.headTilt, nod: st.nod });
  brenda.needsUpdate = true;
  const t = useMemo(() => { seed = 7; return { brick: brickTex(), plank: plankTex(), floor: floorTex(), curtain: curtainTex() }; }, []);
  const neon = useMemo(() => neonTex(P.neon), [P.neon]);
  const m = useMemo(() => ({
    brick: new THREE.MeshStandardMaterial({ map: t.brick, roughness: 0.9 }),
    plank: new THREE.MeshStandardMaterial({ map: t.plank, roughness: 0.7 }),
    floor: new THREE.MeshStandardMaterial({ map: t.floor, roughness: 0.8 }),
    curtain: new THREE.MeshStandardMaterial({ map: t.curtain, roughness: 0.8 }),
    trim: new THREE.MeshStandardMaterial({ color: "#d8a23a", roughness: 0.4, metalness: 0.5 }),
    black: new THREE.MeshStandardMaterial({ color: "#2c2438", roughness: 0.5, metalness: 0.4 }),
    table: new THREE.MeshStandardMaterial({ color: "#7a3b2a", roughness: 0.6 }),
    stool: new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.6 }),
  }), [t]);
  const guests = useMemo(() => {
    seed = 11; const cols = ["#3fa9f5", "#f5a623", "#7ed321", "#bd10e0", "#f8e71c", "#50e3c2", "#ff6b6b", "#4a90e2"];
    const hairs = ["#3a2418", "#d9a441", "#6b3a1e", "#2a2a2a", "#a33", "#999"];
    const out: { x: number; z: number; tex: THREE.Texture; facingAway: boolean }[] = [];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
      const x = -4.2 + i * 1.7 + (row % 2) * 0.8 + (rnd() - 0.5) * 0.3; const z = 1.9 + row * 1.6 + (rnd() - 0.5) * 0.3;
      const facingAway = st.cam[2] > z; // camera behind them: we see the backs of their heads
      out.push({ x, z, facingAway, tex: guestTex(cols[Math.floor(rnd() * cols.length)], hairs[Math.floor(rnd() * hairs.length)], st.crowdLaugh, facingAway) });
    }
    return out;
  }, [st.crowdLaugh, Math.floor(st.cam[2] * 2)]);

  const keyLight = (
    <spotLight position={[-2.2, 6.5, 3.5]} angle={0.42} penumbra={0.55} intensity={P.keyI * (0.45 + 0.55 * st.spot)} decay={1.2} color={P.key}
      castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} target-position={[lerpS(-2.6, st.bx, st.spot), 1.6, -1.2]} />
  );
  const brendaRot = Math.atan2(st.cam[0] - st.bx, st.cam[2] - BRENDA_POS[2]);

  return (
    <>
      <CameraRig cam={st.cam} look={st.look} fov={st.fov} />
      {layer === "front" || layer === "all" ? <FrontRow st={st} t={time} /> : null}
      <hemisphereLight args={[P.hemiSky, P.hemiGround, P.hemiI]} />
      <ambientLight intensity={P.amb} color={P.hemiSky} />
      {keyLight}
      {layer === "fg" || layer === "all" ? <Gags st={st} t={time} /> : null}
      {layer !== "front" ? <Cutout tex={brenda} w={B_W} h={B_H} pos={[st.bx, BRENDA_POS[1] - FOOT_GAP, BRENDA_POS[2]]} rotY={brendaRot} shadowOnly={layer === "bg"} /> : null}
      {layer !== "fg" && layer !== "front" ? (
        // soft contact shadow under her feet so she sits on the stage
        <mesh position={[st.bx, BRENDA_POS[1] + 0.004, BRENDA_POS[2] - 0.04]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.85, 0.4, 1]}>
          <circleGeometry args={[0.3, 32]} /><meshBasicMaterial color="#120a1c" transparent opacity={0.38} depthWrite={false} />
        </mesh>
      ) : null}
      {layer === "fg" || layer === "front" ? null : (
        <>
          <color attach="background" args={[P.bg]} />
          <fog attach="fog" args={[P.fog, 9, 26]} />
          <pointLight position={[0, 3.2, -3.4]} intensity={2.5} color={P.neon} distance={5} />
          <InkBox size={[14, 7, 0.3]} pos={[0, 3.5, -3.8]} mat={m.brick} />
          <InkBox size={[0.3, 7, 16]} pos={[-7, 3.5, 4]} mat={m.brick} />
          <InkBox size={[0.3, 7, 16]} pos={[7, 3.5, 4]} mat={m.brick} />
          <mesh position={[0, 4.4, -3.6]}><planeGeometry args={[3.6, 0.9]} /><meshBasicMaterial map={neon} transparent toneMapped={false} /></mesh>
          <InkBox size={[2.2, 5.6, 0.25]} pos={[-4.6, 3.7, -3.4]} mat={m.curtain} />
          <InkBox size={[2.2, 5.6, 0.25]} pos={[4.6, 3.7, -3.4]} mat={m.curtain} />
          <InkBox size={[11.5, 0.9, 0.3]} pos={[0, 6.1, -3.3]} mat={m.curtain} />
          <InkBox size={[10, 0.9, 4.4]} pos={[0, 0.45, -1.6]} mat={m.plank} />
          <InkBox size={[10.1, 0.12, 0.12]} pos={[0, 0.9, 0.6]} mat={m.trim} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5]} receiveShadow material={m.floor}><planeGeometry args={[14, 18]} /></mesh>
          {/* stool + water glass, empty mic stand */}
          <InkBox size={[0.45, 0.06, 0.45]} pos={[1.3, 1.65, -1.9]} mat={m.stool} />
          <InkBox size={[0.06, 0.75, 0.06]} pos={[1.3, 1.27, -1.9]} mat={m.black} />
          <InkBox size={[0.5, 0.05, 0.5]} pos={[1.3, 0.93, -1.9]} mat={m.black} />
          <mesh position={[1.3, 1.76, -1.9]}><cylinderGeometry args={[0.05, 0.045, 0.16, 16]} /><meshStandardMaterial color="#bfe8ff" transparent opacity={0.7} /></mesh>
          <InkBox size={[0.04, 1.35, 0.04]} pos={[-0.75, 1.58, -1.7]} mat={m.black} />
          <InkBox size={[0.4, 0.03, 0.4]} pos={[-0.75, 0.92, -1.7]} mat={m.black} />
          {/* audience */}
          {guests.map((g, i) => (
            <group key={i}>
              <Cutout tex={g.tex} w={0.62} h={1.24} pos={[g.x, 0, g.z]} rotY={Math.atan2(st.cam[0] - g.x, st.cam[2] - g.z)} />
              <RoundTable pos={[g.x + 0.55, 0, g.z - 0.25]} mat={m.table} />
              <mesh position={[g.x + 0.55, 0.64, g.z - 0.25]}><sphereGeometry args={[0.05, 12, 12]} /><meshBasicMaterial color="#ffcf6b" toneMapped={false} /></mesh>
              <pointLight position={[g.x + 0.55, 0.78, g.z - 0.25]} intensity={0.6} distance={1.6} color="#ffb85c" />
            </group>
          ))}
          {/* back of the room: bar + lit sign + door, for the reverse shots over the crowd */}
          <InkBox size={[14, 7, 0.3]} pos={[0, 3.5, 12.5]} mat={m.brick} />
          <InkBox size={[6, 1.1, 0.9]} pos={[-3, 0.55, 11.8]} mat={m.table} />
          <mesh position={[-3, 2.6, 12.3]} rotation={[0, Math.PI, 0]}><planeGeometry args={[3.4, 0.85]} /><meshBasicMaterial map={neon} transparent toneMapped={false} /></mesh>
          <InkBox size={[1.4, 2.4, 0.2]} pos={[3.5, 1.2, 12.3]} mat={m.black} />
        </>
      )}
    </>
  );
};

// Brenda editing style captions (stacked ALL CAPS: Anton big lines, Montserrat small lines, off-white, soft shadow,
// lime on key/punch lines), words land as they are said. No squiggles, stamps or underlines. Always under her face.
type CWord = { w: string; t: number; e: number };
type CLine = { kind: "small" | "big" | "lime" | "punch"; text: string; t: number; words: CWord[] };
type CCap = { t0: number; t1: number; lines: CLine[] };
const CAPS = (capData as { captions: CCap[] }).captions;
const { fontFamily: MONT } = loadMontserrat("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const OFF = "#F4F1EA", LIME = "#C8FF2E";
const SHADOW = "0 3px 6px rgba(0,0,0,0.5), 0 6px 22px rgba(0,0,0,0.6)";
const TEXT_W = 900;
const StackCaption: React.FC<{ t: number }> = ({ t }) => {
  const cap = CAPS.find((c) => t >= c.t0 && t < c.t1);
  if (!cap) return null;
  return (
    <div style={{ position: "absolute", top: 1210, height: 470, width: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-start", alignItems: "center", textAlign: "center" }}>
      {cap.lines.map((l, i) => {
        const n = l.text.length;
        const small = l.kind === "small";
        const size = small ? Math.min(58, Math.floor(TEXT_W / (0.7 * n))) : Math.min(124, Math.floor(TEXT_W / (0.48 * n)));
        const col = l.kind === "lime" || l.kind === "punch" ? LIME : OFF;
        return (
          <div key={i} style={{ fontFamily: small ? MONT : ANTON, fontWeight: small ? 800 : 400, fontSize: size, lineHeight: `${Math.round(size * (small ? 1.3 : 1.04))}px`, letterSpacing: small ? 0.5 : 1, textShadow: SHADOW, whiteSpace: "nowrap", color: col }}>
            {l.words.map((w, j) => <span key={j} style={{ opacity: w.t <= t ? 1 : 0 }}>{w.w}{j < l.words.length - 1 ? " " : ""}</span>)}
          </div>
        );
      })}
    </div>
  );
};

const GL = { toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 };

const shotState = (s: Shot): FrameState => ({ cam: s.cam, look: s.look, fov: s.fov ?? 40, pal: PAL[s.light], blur: s.blur, arm: s.arm, armTo: s.arm, k: 0,
  face: s.face, mouth: "", blink: false, crowdLaugh: !!s.crowdLaugh, spot: 1, bx: 0, walk: null, shift: 0, breathe: 0, headTilt: 0, nod: 0, heads: 0 });

const Scene: React.FC<{ st: FrameState; t?: number }> = ({ st, t = 0 }) => {
  const { width, height } = useVideoConfig();
  return st.blur > 0 ? (
    <>
      {/* background layer blurred (lens blur), Brenda on her own sharp layer, same camera + lights */}
      <AbsoluteFill style={{ filter: `blur(${st.blur}px)`, transform: "scale(1.03)" }}>
        <ThreeCanvas width={width} height={height} shadows gl={GL}><Club st={st} layer="bg" time={t} /></ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} shadows gl={{ ...GL, alpha: true }}><Club st={st} layer="fg" time={t} /></ThreeCanvas>
      </AbsoluteFill>
      {st.heads > 0 ? (
        <AbsoluteFill style={{ filter: `blur(${Math.max(3, st.blur * 0.9)}px)`, opacity: st.heads }}>
          <ThreeCanvas width={width} height={height} gl={{ ...GL, alpha: true }}><Club st={st} layer="front" time={t} /></ThreeCanvas>
        </AbsoluteFill>
      ) : null}
    </>
  ) : (
    <ThreeCanvas width={width} height={height} shadows gl={GL}><Club st={st} layer="all" time={t} /></ThreeCanvas>
  );
};

export const BrendaClub: React.FC<{ shot: number }> = ({ shot }) => {
  const s = SHOTS.find((x) => x.n === shot) ?? SHOTS[0];
  const st = shotState(s);
  return (
    <AbsoluteFill>
      <Scene st={st} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,20,70,0.45) 100%)" }} />
      <StackCaption t={s.t} />
    </AbsoluteFill>
  );
};


// ======================= FILM: 67.75 s, her audio uncut =======================
// Camera: each shot drifts/pushes slowly (eased), and arrives with a quick 10-frame glide from the previous shot's
// end (Rick's camera travel). One hard cut on "poor people". Light: day -> night blue at "But the weird thing is"
// (0.6 s blend) -> dawn pink for the final laugh. Brenda: arm poses with 5-frame in-betweens, lip sync per frame
// (magician_face.json, 30 fps), blinks, expressions as cuts (laughs only on the real audience laughs).
const FILM_FPS = 30;
const DUR = 67.75;
type Move = "push" | "pull" | "orbitL" | "orbitR" | "drift" | "hold" | "crane";
type FShot = { from: number; to: number; light: Light; blur: number; cam: V3; look: V3; fov: number; move: Move; cut?: boolean; start?: V3 };
const FS: FShot[] = [
  { from: 0.0, to: 3.6, light: "day", blur: 1.5, cam: [0, 2.5, 4.2], look: [0, 1.85, -1.4], fov: 44, move: "push", start: [0, 2.9, 7.2] },
  { from: 3.6, to: 4.6, light: "day", blur: 3, cam: [0.6, 2.2, 3.0], look: [0, 1.95, -1.2], fov: 40, move: "push" },
  { from: 4.6, to: 6.0, light: "day", blur: 7, cam: [0.15, 2.45, 0.7], look: [0, 2.18, -1.2], fov: 34, move: "hold" },
  { from: 6.0, to: 8.6, light: "day", blur: 2, cam: [-0.4, 1.35, 4.0], look: [0, 2.1, -1.2], fov: 42, move: "push" },
  { from: 8.6, to: 11.4, light: "day", blur: 3, cam: [-0.5, 2.1, 3.0], look: [0, 1.9, -1.2], fov: 40, move: "push" },
  { from: 11.4, to: 15.2, light: "day", blur: 4, cam: [0.3, 2.3, 1.9], look: [0, 2.0, -1.2], fov: 40, move: "push" },
  { from: 15.2, to: 18.2, light: "day", blur: 2, cam: [0.45, 1.9, 3.4], look: [0, 1.8, -1.3], fov: 40, move: "drift" },
  { from: 18.2, to: 21.3, light: "day", blur: 6, cam: [-0.2, 2.4, 1.0], look: [0, 2.08, -1.2], fov: 36, move: "push" },
  { from: 21.3, to: 26.5, light: "day", blur: 3, cam: [0.6, 2.4, 3.4], look: [0, 1.95, -1.2], fov: 40, move: "push" },
  { from: 26.5, to: 28.6, light: "day", blur: 4, cam: [0, 2.2, 2.3], look: [0, 2.05, -1.2], fov: 38, move: "hold" },
  { from: 28.6, to: 33.6, light: "day", blur: 3, cam: [0.5, 2.2, 2.9], look: [0, 1.95, -1.2], fov: 40, move: "push" },
  { from: 33.6, to: 35.4, light: "day", blur: 4, cam: [-0.35, 2.2, 2.6], look: [0, 1.95, -1.2], fov: 40, move: "pull" },
  { from: 35.4, to: 38.6, light: "night", blur: 3, cam: [0, 2.3, 2.8], look: [0, 2.0, -1.2], fov: 40, move: "push" },
  { from: 38.6, to: 41.5, light: "night", blur: 3, cam: [0.05, 2.1, 2.9], look: [0.4, 1.95, -1.2], fov: 40, move: "push" },
  { from: 41.5, to: 44.6, light: "night", blur: 5, cam: [0.4, 2.35, 1.4], look: [0, 2.15, -1.2], fov: 38, move: "push" },
  { from: 44.6, to: 45.8, light: "night", blur: 5, cam: [0.3, 2.35, 1.7], look: [0, 2.1, -1.2], fov: 38, move: "pull" },
  { from: 45.8, to: 49.5, light: "night", blur: 7, cam: [-0.15, 2.45, 0.8], look: [0, 2.18, -1.2], fov: 34, move: "push" },
  { from: 49.5, to: 53.1, light: "night", blur: 1, cam: [0.5, 2.6, 7.6], look: [0, 2.0, -1.2], fov: 30, move: "push", start: [0.5, 2.7, 9.6] },
  { from: 53.1, to: 57.6, light: "night", blur: 3, cam: [0.5, 2.3, 2.3], look: [0, 2.05, -1.2], fov: 40, move: "push" },
  { from: 57.6, to: 58.6, light: "night", blur: 7, cam: [0.1, 2.45, 0.65], look: [0, 2.18, -1.2], fov: 34, move: "hold", cut: true },
  { from: 58.6, to: DUR, light: "dawn", blur: 1, cam: [0.6, 3.6, 6.5], look: [0, 1.7, -1.2], fov: 44, move: "crane", start: [0.3, 2.45, 1.4] },
];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const inOut = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const rotY = (p: V3, c: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dz = p[2] - c[2]; return [c[0] + dx * Math.cos(a) - dz * Math.sin(a), p[1], c[2] + dx * Math.sin(a) + dz * Math.cos(a)]; };
const startOf = (s: FShot): V3 => {
  if (s.start) return s.start;
  const away: V3 = [s.cam[0] - s.look[0], s.cam[1] - s.look[1], s.cam[2] - s.look[2]];
  if (s.move === "push") return [s.cam[0] + away[0] * 0.16, s.cam[1] + away[1] * 0.16, s.cam[2] + away[2] * 0.16];
  if (s.move === "pull") return [s.cam[0] - away[0] * 0.1, s.cam[1] - away[1] * 0.1, s.cam[2] - away[2] * 0.1];
  if (s.move === "orbitL") return rotY(s.cam, s.look, 9);
  if (s.move === "orbitR") return rotY(s.cam, s.look, -9);
  if (s.move === "drift") return [s.cam[0], s.cam[1], s.cam[2] + 0.35];
  return [s.cam[0] - 0.03, s.cam[1], s.cam[2] + 0.06];
};
const camAt = (s: FShot, t: number): V3 => lerp3(startOf(s), s.cam, smooth((t - s.from) / (s.to - s.from)));
const lerpPal = (a: Pal, b: Pal, k: number): Pal => {
  const out: Record<string, string | number> = {};
  (Object.keys(a) as (keyof Pal)[]).forEach((key) => {
    const va = a[key], vb = b[key];
    out[key] = typeof va === "number" ? lerp(va, vb as number, k) : "#" + new THREE.Color(va as string).lerp(new THREE.Color(vb as string), k).getHexString();
  });
  return out as unknown as Pal;
};

// arm choreography [time, pose] (word times from words_magician.json); 5-frame in-between into each pose
const ARM_TL: [number, Arm][] = [
  [0, "mic"], [3.0, "magic"], [4.4, "mic"], [7.3, "point"], [8.6, "palm"], [10.5, "mic"], [12.3, "shrug"], [15.2, "mic"],
  [16.6, "hip"], [18.3, "mic"], [19.3, "wait"], [21.4, "point"], [23.5, "self"], [25.0, "mic"], [26.2, "palm"], [27.3, "mic"],
  [30.3, "count"], [31.0, "palm"], [32.6, "count"], [33.2, "self"], [33.8, "micdown"], [35.5, "mic"], [36.2, "wait"], [37.4, "self"],
  [38.6, "mic"], [39.1, "point"], [40.2, "mic"], [40.9, "magic"], [41.7, "shrug"], [43.3, "palm"], [44.6, "micdown"], [45.9, "mic"],
  [46.4, "point"], [46.9, "wait"], [47.3, "micdown"], [47.9, "wait"], [49.6, "mic"], [51.6, "self"], [53.1, "mic"], [53.6, "count"],
  [55.7, "palm"], [56.4, "mic"], [57.6, "point"], [58.6, "micdown"],
];
// audience laughs: the CROWD laughs, Brenda does not (she holds her smirk and nods)
const LAUGHS: [number, number][] = [[14.4, 15.0], [33.8, 35.4], [44.6, 45.8], [47.3, 47.9], [58.6, DUR]];
// short walks across the stage [t0, t1, fromX, toX] (none in the close-ups)
const WALKS: [number, number, number, number][] = [
  [0.3, 1.9, -0.9, 0], [28.7, 30.4, 0, 0.5],
];
const STEPS_PER_S = 1.9;
const brendaX = (t: number): { x: number; walk: number | null } => {
  let x = WALKS[0][2];
  for (const [a, b, x0, x1] of WALKS) {
    if (t >= b) x = x1;
    else if (t >= a) return { x: lerp(x0, x1, smooth((t - a) / (b - a))), walk: (t - a) * STEPS_PER_S };
  }
  return { x, walk: null };
};
const SIDE: [number, number][] = [[4.9, 5.9], [57.6, 58.6]];
const BROWS: [number, number][] = [[20.0, 21.3], [46.9, 47.3], [47.9, 49.4]];
const inAny = (t: number, r: [number, number][]) => r.some(([a, b]) => t >= a && t < b);
const MOUTH_MAP: Record<string, Mouth> = { "": "", MBP: "MBP", AH: "AH", open: "AH", EH: "EH", K: "EH", TH: "EH", L: "EH", CH: "EE", EE: "EE", OH: "OH", OO: "OO", FV: "FV" };
const FD = faceData as { mouth: string[]; blink: number[]; energy: number[] };

export const filmState = (t: number): FrameState => {
  let i = FS.findIndex((s) => t >= s.from && t < s.to); if (i < 0) i = FS.length - 1;
  const s = FS[i], prev = FS[i - 1];
  let cam = camAt(s, t), look = s.look, fov = s.fov, blur = s.blur;
  const GLIDE = 10 / FILM_FPS;
  if (prev && !s.cut && t - s.from < GLIDE) {
    const k = inOut((t - s.from) / GLIDE);
    if (!s.start) cam = lerp3(prev.cam, cam, k);
    look = lerp3(prev.look, s.look, k); fov = lerp(prev.fov, s.fov, k); blur = lerp(prev.blur, s.blur, k);
  }
  let pal = PAL[s.light];
  if (prev && prev.light !== s.light) pal = lerpPal(PAL[prev.light], PAL[s.light], smooth((t - s.from) / (s.light === "dawn" ? 1.5 : 0.6)));
  // arms
  let j = 0; for (let n = 0; n < ARM_TL.length; n++) if (ARM_TL[n][0] <= t) j = n;
  const [tA, poseA] = ARM_TL[j]; const before = j > 0 ? ARM_TL[j - 1][1] : poseA;
  const kk = inOut((t - tA) / (5 / FILM_FPS));
  const arm = kk < 1 ? before : poseA, armTo = poseA, k = kk < 1 ? kk : 0;
  // face: lip sync, blinks, side-eye / raised brows as cuts. No laugh face (the laughs are the audience's).
  const fi = Math.round(t * FILM_FPS);
  const crowd = inAny(t, LAUGHS);
  const mouth = crowd ? "" : (MOUTH_MAP[FD.mouth[fi] ?? ""] ?? "");
  const face: Face = inAny(t, SIDE) ? "side" : inAny(t, BROWS) ? "brows" : "neutral";
  const blink = face === "neutral" && (FD.blink[fi] ?? 0) > 0.5;
  const energy = FD.energy[fi] ?? 0, ePrev = FD.energy[Math.max(0, fi - 3)] ?? 0;
  // stage position + walk; camera follows her across the stage
  const { x: bx, walk } = brendaX(t);
  cam = [cam[0] + bx * 0.85, cam[1], cam[2]]; look = [look[0] + bx, look[1], look[2]];
  // alive: breathing + step bounce, head tilt that drifts and leans into gestures, nods on stressed words,
  // weight shift while standing, a pleased little nod while the crowd laughs
  const breathe = Math.sin(t * 2.1) * 3 + (walk !== null ? Math.abs(Math.sin(Math.PI * 2 * walk)) * 7 : 0);
  const lean = armTo === "point" ? 0.05 : armTo === "palm" || armTo === "shrug" ? -0.04 : armTo === "self" ? 0.03 : 0;
  const headTilt = Math.sin(t * 0.8) * 0.035 + Math.sin(t * 2.3) * 0.012 + lean * (k > 0 ? k : 1) + (face === "side" ? -0.06 : 0);
  const nod = Math.max(0, energy - ePrev) * 22 + (crowd ? Math.max(0, Math.sin(t * 6)) * 6 : 0);
  const shift = walk !== null ? 0 : Math.sin(t * 0.55);
  // foreground audience heads: on for every medium/wide shot, off for close-ups (decided per shot, quick fade at the cut)
  const on = (x?: FShot) => (x && x.cam[2] >= 2.2 ? 1 : 0);
  const heads = prev && !s.cut && on(prev) !== on(s) ? lerp(on(prev), on(s), smooth((t - s.from) / (6 / FILM_FPS))) : on(s);
  const spot = inOut(t / 0.9);
  return { cam, look, fov, pal, blur, arm, armTo, k, face, mouth, blink, crowdLaugh: crowd, spot, bx, walk, shift, breathe, headTilt, nod, heads };
};

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < 64.0) return null;
  const k = smooth((t - 64.0) / 0.5);
  const slam = smooth((t - 64.25) / 0.25);
  return (
    <AbsoluteFill style={{ background: `rgba(18,12,30,${0.55 * k})`, justifyContent: "center", alignItems: "center", flexDirection: "column", opacity: k }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: OFF, textShadow: SHADOW }}>I DATED A MAGICIAN</div>
      <div style={{ fontFamily: ANTON, fontSize: 158, lineHeight: "170px", color: OFF, textShadow: SHADOW, transform: `scale(${1.25 - 0.25 * slam})`, opacity: slam }}>
        BRENDA <span style={{ color: LIME }}>PONTIFF</span>
      </div>
      <div style={{ marginTop: 30, fontFamily: MONT, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: "#120c1e", background: LIME, padding: "14px 34px", borderRadius: 999, opacity: slam }}>FOLLOW @BRENDAPONTIFF</div>
    </AbsoluteFill>
  );
};


export const BrendaClubFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FILM_FPS;
  const st = filmState(t);
  return (
    <AbsoluteFill style={{ background: "#18122a" }}>
      <AbsoluteFill style={{ filter: t >= 64 ? `blur(${smooth((t - 64) / 0.5) * 10}px)` : undefined }}>
        <Scene st={st} t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,20,70,0.45) 100%)" }} />
      {t < 64 ? <StackCaption t={t} /> : null}
      <EndCard t={t} />
      <Audio src={staticFile("brenda/cartoon/magician.wav")} />
    </AbsoluteFill>
  );
};

const SHEET: [Arm, Face][] = [["mic", "neutral"], ["mic", "talk"], ["mic", "side"], ["mic", "brows"], ["micdown", "laugh"], ["point", "talk"], ["palm", "talk"], ["shrug", "talk"], ["count", "talk"], ["magic", "talk"]];
export const RickBrendaSheet: React.FC = () => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#cfc6e0"; g.fillRect(0, 0, 3000, 2280);
    const c = document.createElement("canvas"); c.width = RB_W; c.height = RB_H; const cg = c.getContext("2d")!;
    SHEET.forEach(([a, f], i) => { drawRickBrenda(cg, a, f); g.drawImage(c, (i % 5) * 600, Math.floor(i / 5) * 1140); });
  }, []);
  return <canvas ref={ref} width={3000} height={2280} />;
};

export const BrendaClubCompositions: React.FC = () => (
  <>
    <Composition id="BrendaClubShot" component={BrendaClub} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ shot: 1 }} />
    <Composition id="RickBrendaSheet" component={RickBrendaSheet} width={3000} height={2280} fps={30} durationInFrames={1} />
    <Composition id="BrendaClubFilm" component={BrendaClubFilm} width={1080} height={1920} fps={FILM_FPS} durationInFrames={Math.round(DUR * FILM_FPS)} />
  </>
);
