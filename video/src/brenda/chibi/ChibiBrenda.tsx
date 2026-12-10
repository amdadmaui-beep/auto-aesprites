// Chibi 3D Brenda, built from shapes in three.js (no generated art). Looks taken from her photo: long straight
// strawberry-blonde hair with a centre part, blue eyes with winged liner, pink lips, round friendly face, gold oval drop
// earrings with black studs. Stage outfit as in the earlier cartoon: black jacket, red plaid shirt, jeans, black boots.
import React, { useMemo } from "react";
import * as THREE from "three";

const C = {
  skin: "#f4c6a5", skinShade: "#e9aa88", cheek: "#f59a9a",
  hair: "#e2a062", hairLight: "#f3c58a", hairDark: "#c07a3e",
  iris: "#5f93c9", pupil: "#1c2230", white: "#fffaf5", liner: "#231a1a", brow: "#b5763f",
  lip: "#e0708a", mouth: "#5b1d26", tongue: "#e2747a", teeth: "#ffffff",
  jacket: "#1f1e24", jacketHi: "#3a3944", denim: "#4b7cb6", denimDark: "#3a6597", boot: "#17151a",
  gold: "#e8b84a", stud: "#151515", mic: "#2b2b30", micHead: "#77777f",
};

export type ArmPose = { sz: number; sx: number; ez: number; ex: number; hand: "rest" | "open" | "point" | "fist" | "thumb" | "palmUp" };
export type MouthShape = { w: number; h: number; teeth: number; smile: number };
export type FaceState = {
  mouth: MouthShape;
  blink: number; // 0 open .. 1 shut
  look: number; // -1 left .. 1 right
  brows: number; // -1 annoyed .. 0 .. 1 raised
  lids: number; // 0 .. 1 heavy lids (deadpan)
  laughEyes: number; // 0..1 happy arcs
};
export type BodyState = {
  free: ArmPose; mic: ArmPose; micDown: number; // 0 at chin, 1 lowered
  headTilt: number; headTurn: number; headNod: number; // radians
  lean: number; hip: number; bob: number; // body
  legL: number; legR: number; // knee lift 0..1
  shrug: number;
};

const d2r = (d: number) => (d * Math.PI) / 180;

const mat = (color: string, rough = 0.55, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });

function plaidTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b8262e"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(40,6,10,0.55)";
  for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 12, 128); g.fillRect(0, i, 128, 12); }
  g.fillStyle = "rgba(255,255,255,0.12)";
  for (let i = 20; i < 128; i += 32) { g.fillRect(i, 0, 2, 128); g.fillRect(0, i, 128, 2); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
}

const Hand: React.FC<{ kind: ArmPose["hand"]; m: THREE.Material }> = ({ kind, m }) => (
  <group>
    <mesh material={m} scale={[1, 1.1, 0.8]}><sphereGeometry args={[0.085, 20, 16]} /></mesh>
    {(kind === "open" || kind === "palmUp") && [-0.05, -0.017, 0.017, 0.05].map((x, i) => (
      <mesh key={i} material={m} position={[x, -0.1, 0]} rotation={[0, 0, x * 3]}><capsuleGeometry args={[0.018, 0.06, 4, 8]} /></mesh>
    ))}
    {kind === "point" && <mesh material={m} position={[0, -0.12, 0.02]}><capsuleGeometry args={[0.02, 0.08, 4, 8]} /></mesh>}
    {(kind === "thumb" || kind === "open" || kind === "palmUp") && (
      <mesh material={m} position={[kind === "thumb" ? 0 : 0.075, kind === "thumb" ? 0.1 : -0.04, 0.02]} rotation={[0, 0, kind === "thumb" ? 0 : -0.8]}>
        <capsuleGeometry args={[0.022, 0.05, 4, 8]} />
      </mesh>
    )}
  </group>
);

// an arm hanging from the shoulder along -y; sz raises it sideways (towards its own side), sx forward, elbow likewise
const Arm: React.FC<{ side: 1 | -1; p: ArmPose; sleeve: THREE.Material; skin: THREE.Material; children?: React.ReactNode }> = ({ side, p, sleeve, skin, children }) => (
  <group rotation={[d2r(p.sx), 0, d2r(p.sz) * side]}>
    <mesh material={sleeve} position={[0, -0.17, 0]}><capsuleGeometry args={[0.09, 0.22, 6, 12]} /></mesh>
    <group position={[0, -0.34, 0]} rotation={[d2r(p.ex), 0, d2r(p.ez) * side]}>
      <mesh material={sleeve} position={[0, -0.14, 0]}><capsuleGeometry args={[0.08, 0.18, 6, 12]} /></mesh>
      <group position={[0, -0.33, 0]} rotation={[p.hand === "palmUp" ? d2r(-70) : 0, 0, 0]}>
        <Hand kind={p.hand} m={skin} />
        {children}
      </group>
    </group>
  </group>
);

export const ChibiBrenda: React.FC<{ body: BodyState; face: FaceState }> = ({ body, face }) => {
  const M = useMemo(() => ({
    skin: mat(C.skin, 0.6), cheek: mat(C.cheek, 0.8, { transparent: true, opacity: 0.55 }),
    hair: mat(C.hair, 0.45), hairLight: mat(C.hairLight, 0.4), hairDark: mat(C.hairDark, 0.5),
    white: mat(C.white, 0.3), iris: mat(C.iris, 0.25), pupil: mat(C.pupil, 0.2), liner: mat(C.liner, 0.5), brow: mat(C.brow, 0.6),
    lip: mat(C.lip, 0.35), mouth: mat(C.mouth, 0.7), tongue: mat(C.tongue, 0.5), teeth: mat(C.teeth, 0.3),
    jacket: mat(C.jacket, 0.32, { metalness: 0.1 }), jacketHi: mat(C.jacketHi, 0.35), plaid: new THREE.MeshStandardMaterial({ map: plaidTexture(), roughness: 0.7 }),
    denim: mat(C.denim, 0.75), boot: mat(C.boot, 0.3), gold: mat(C.gold, 0.25, { metalness: 0.7 }), stud: mat(C.stud, 0.3),
    mic: mat(C.mic, 0.35, { metalness: 0.3 }), micHead: mat(C.micHead, 0.4, { metalness: 0.6 }),
  }), []);
  const f = face;
  const eyeOpen = Math.max(0.06, 1 - f.blink) * (1 - f.laughEyes);
  const mw = f.mouth.w, mh = f.mouth.h;
  return (
    <group position={[0, body.bob, 0]} rotation={[0, 0, body.lean]}>
      {/* legs */}
      {([[-0.15, body.legL], [0.15, body.legR]] as const).map(([x, lift], i) => (
        <group key={i} position={[x + body.hip * 0.3, 0.52 + lift * 0.08, 0]} rotation={[d2r(-lift * 25), 0, 0]}>
          <mesh material={M.denim} position={[0, -0.2, 0]}><capsuleGeometry args={[0.12, 0.3, 6, 12]} /></mesh>
          <mesh material={M.boot} position={[0, -0.42, 0.05]} scale={[1, 0.7, 1.4]}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
        </group>
      ))}
      {/* torso: plaid shirt under an open black jacket */}
      <group position={[body.hip * 0.2, 0.86, 0]}>
        <mesh material={M.plaid} scale={[1, 1, 0.85]}><capsuleGeometry args={[0.27, 0.3, 8, 20]} /></mesh>
        <mesh material={M.jacket} scale={[1.05, 1.02, 0.9]}>
          <cylinderGeometry args={[0.3, 0.33, 0.62, 28, 1, true, d2r(25), d2r(310)]} />
        </mesh>
        <mesh material={M.jacket} position={[0, 0.3, 0]} scale={[1.05, 0.5, 0.9]}><sphereGeometry args={[0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        {/* lapels */}
        {[-1, 1].map((s) => (
          <mesh key={s} material={M.jacketHi} position={[0.09 * s, 0.12, 0.24]} rotation={[0.1, 0, d2r(18) * s]}><boxGeometry args={[0.06, 0.34, 0.03]} /></mesh>
        ))}
        {/* shoulders + arms */}
        <group position={[-0.34, 0.24 + body.shrug * 0.04, 0]}>
          <Arm side={-1} p={body.mic} sleeve={M.jacket} skin={M.skin}>
            {/* mic in her right hand */}
            <group position={[0, 0.02, 0.06]} rotation={[d2r(-90 + body.micDown * 120), 0, 0]}>
              <mesh material={M.mic} position={[0, 0.1, 0]}><cylinderGeometry args={[0.03, 0.022, 0.24, 12]} /></mesh>
              <mesh material={M.micHead} position={[0, 0.25, 0]}><sphereGeometry args={[0.065, 16, 12]} /></mesh>
            </group>
          </Arm>
        </group>
        <group position={[0.34, 0.24 + body.shrug * 0.04, 0]}>
          <Arm side={1} p={body.free} sleeve={M.jacket} skin={M.skin} />
        </group>
      </group>
      {/* neck */}
      <mesh material={M.skin} position={[0, 1.2, 0]}><cylinderGeometry args={[0.08, 0.1, 0.16, 16]} /></mesh>
      {/* back hair: long and straight, down to mid back */}
      <mesh material={M.hair} position={[0, 1.18, -0.2]} scale={[1, 1, 0.45]}><capsuleGeometry args={[0.5, 0.55, 8, 24]} /></mesh>
      {/* head */}
      <group position={[0, 1.62, 0]} rotation={[body.headNod, body.headTurn, body.headTilt]}>
        <mesh material={M.skin} scale={[1, 0.96, 0.92]}><sphereGeometry args={[0.55, 40, 32]} /></mesh>
        {/* hair cap with a centre part */}
        {[-1, 1].map((s) => (
          <group key={s} rotation={[d2r(-38), 0, d2r(-3) * s]}>
            <mesh material={M.hair} position={[0.01 * s, 0.02, 0]}>
              <sphereGeometry args={[0.59, 32, 24, s > 0 ? 0 : Math.PI, Math.PI, 0, Math.PI * 0.55]} />
            </mesh>
          </group>
        ))}
        {/* hair falling down each side of the face, from the part to past the shoulders */}
        {[-1, 1].map((s) => (
          <mesh key={`side${s}`} material={M.hair} position={[0.47 * s, -0.12, -0.02]} rotation={[0, 0, d2r(5) * s]} scale={[0.42, 1, 0.75]}>
            <capsuleGeometry args={[0.28, 0.55, 8, 16]} />
          </mesh>
        ))}
        {/* side curtains framing the face, falling past the shoulders */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.5 * s, -0.62, 0.02]} rotation={[0.08, 0, d2r(3) * s]}>
            <mesh material={M.hair} scale={[0.5, 1, 0.55]}><capsuleGeometry args={[0.22, 0.55, 8, 16]} /></mesh>
            <mesh material={M.hairLight} position={[0.02 * s, 0.1, 0.09]} scale={[0.14, 0.8, 0.25]}><capsuleGeometry args={[0.2, 0.5, 6, 10]} /></mesh>
          </group>
        ))}
        {/* earrings: black stud + gold oval drop */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.53 * s, -0.08, 0.16]}>
            <mesh material={M.stud}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
            <mesh material={M.gold} position={[0, -0.12, 0]} scale={[1, 1.3, 1]} rotation={[0, d2r(90), 0]}><torusGeometry args={[0.06, 0.018, 10, 24]} /></mesh>
          </group>
        ))}
        {/* eyes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.2 * s, 0.02, 0.47]}>
            <group scale={[1, eyeOpen, 1]}>
              <mesh material={M.white} scale={[1, 1.15, 0.3]}><sphereGeometry args={[0.11, 24, 18]} /></mesh>
              <group position={[0.03 * f.look, -0.01, 0.025]}>
                <mesh material={M.iris} scale={[1, 1.12, 0.3]}><sphereGeometry args={[0.082, 20, 16]} /></mesh>
                <mesh material={M.pupil} position={[0, 0, 0.016]} scale={[1, 1.1, 0.3]}><sphereGeometry args={[0.04, 16, 12]} /></mesh>
                <mesh material={M.white} position={[-0.028, 0.035, 0.03]}><sphereGeometry args={[0.018, 10, 8]} /></mesh>
              </group>
              {/* heavy lids for deadpan */}
              {f.lids > 0 && <mesh material={M.skin} position={[0, 0.13 - f.lids * 0.11, 0.02]} scale={[1.05, 0.9, 0.5]}><sphereGeometry args={[0.115, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>}
            </group>
            {/* winged liner + lashes along the top of the eye */}
            <mesh material={M.liner} position={[0, 0.118 * eyeOpen, 0.025]} rotation={[0, 0, 0]}><torusGeometry args={[0.112, 0.012, 6, 24, Math.PI]} /></mesh>
            <mesh material={M.liner} position={[0.115 * s, 0.03 + 0.06 * eyeOpen, 0.02]} rotation={[0, 0, d2r(35) * s]}><boxGeometry args={[0.07, 0.016, 0.02]} /></mesh>
            {/* happy closed eyes when she laughs */}
            {f.laughEyes > 0.5 && <mesh material={M.liner} position={[0, 0, 0.04]} rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.013, 8, 20, Math.PI]} /></mesh>}
            {/* brow */}
            <mesh material={M.brow} position={[0.01 * s, 0.2 + f.brows * 0.05, 0.0]} rotation={[0, 0, Math.PI / 2 + (d2r(-8) + (f.brows < 0 ? d2r(-20) * f.brows : 0)) * s]}>
              <capsuleGeometry args={[0.014, 0.15, 4, 8]} />
            </mesh>
          </group>
        ))}
        {/* nose + cheeks */}
        <mesh material={M.skin} position={[0, -0.08, 0.53]} scale={[1, 0.8, 0.8]}><sphereGeometry args={[0.035, 12, 10]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} material={M.cheek} position={[0.3 * s, -0.12, 0.43]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.07, 14, 10]} /></mesh>)}
        {/* mouth: dark opening + teeth, pink lips; a closed mouth is a soft smile curve */}
        <group position={[0, -0.25, 0.5]} scale={0.72}>
          {mh > 0.01 ? (
            <>
              <mesh material={M.mouth} scale={[mw, mh, 0.3]}><sphereGeometry args={[1, 20, 14]} /></mesh>
              {f.mouth.teeth > 0 && <mesh material={M.teeth} position={[0, mh * 0.55, 0.05]} scale={[mw * 0.8, mh * 0.35 * f.mouth.teeth, 0.2]}><sphereGeometry args={[1, 16, 10]} /></mesh>}
              {mh > 0.05 && <mesh material={M.tongue} position={[0, -mh * 0.45, 0.06]} scale={[mw * 0.55, mh * 0.35, 0.2]}><sphereGeometry args={[1, 14, 10]} /></mesh>}
              <mesh material={M.lip} scale={[mw + 0.006, mh + 0.006, 1]}><torusGeometry args={[1, 0.011 / Math.max(mw, 0.04), 8, 32]} /></mesh>
            </>
          ) : (
            <mesh material={M.lip} position={[0, 0.02, 0]} rotation={[0, 0, Math.PI + (1 - f.mouth.smile) * 0.3 - 0.15]}>
              <torusGeometry args={[0.07 + (1 - f.mouth.smile) * 0.03, 0.018, 8, 20, Math.PI * (0.4 + f.mouth.smile * 0.6)]} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

// viseme -> mouth shape (sizes in head units)
export const MOUTH: Record<string, MouthShape> = {
  rest: { w: 0, h: 0, teeth: 0, smile: 0.8 },
  smile: { w: 0, h: 0, teeth: 0, smile: 1 },
  flat: { w: 0, h: 0, teeth: 0, smile: 0.1 },
  frown: { w: 0, h: 0, teeth: 0, smile: -0.4 },
  MBP: { w: 0, h: 0, teeth: 0, smile: 0.4 },
  AH: { w: 0.11, h: 0.1, teeth: 1, smile: 0 },
  open: { w: 0.09, h: 0.065, teeth: 1, smile: 0 },
  EE: { w: 0.12, h: 0.04, teeth: 1, smile: 0 },
  OH: { w: 0.065, h: 0.08, teeth: 0.4, smile: 0 },
  OO: { w: 0.045, h: 0.05, teeth: 0, smile: 0 },
  FV: { w: 0.1, h: 0.025, teeth: 1, smile: 0 },
  L: { w: 0.09, h: 0.06, teeth: 0.8, smile: 0 },
  laugh: { w: 0.13, h: 0.11, teeth: 1, smile: 0 },
};

// gestures for her free (left) arm; the mic arm holds the mic by her chin unless lowered
export const ARMS: Record<string, ArmPose> = {
  rest: { sz: 10, sx: 0, ez: 0, ex: -15, hand: "rest" },
  palm: { sz: 35, sx: -35, ez: 0, ex: -55, hand: "palmUp" },
  shrug: { sz: 45, sx: -15, ez: 20, ex: -45, hand: "palmUp" },
  point: { sz: 55, sx: -55, ez: 0, ex: -15, hand: "point" },
  hip: { sz: 40, sx: 10, ez: -100, ex: 0, hand: "fist" },
  wave: { sz: 95, sx: -10, ez: 75, ex: 0, hand: "open" },
  count: { sz: 30, sx: -40, ez: 20, ex: -110, hand: "open" },
  wait: { sz: 20, sx: -75, ez: 0, ex: -45, hand: "open" },
  magic: { sz: 110, sx: -30, ez: 30, ex: -10, hand: "open" },
  chest: { sz: 5, sx: -35, ez: -60, ex: -95, hand: "rest" },
  self: { sz: 10, sx: -30, ez: -55, ex: -100, hand: "thumb" },
  thumbs: { sz: 15, sx: -55, ez: 0, ex: -75, hand: "thumb" },
  across: { sz: 0, sx: -20, ez: -90, ex: -30, hand: "rest" },
  fist: { sz: 50, sx: -20, ez: 40, ex: -100, hand: "fist" },
  secret: { sz: 15, sx: -50, ez: -30, ex: -125, hand: "open" },
};
export const MIC_ARM: ArmPose = { sz: 18, sx: -60, ez: -55, ex: -115, hand: "fist" };
export const MIC_DOWN: ArmPose = { sz: 8, sx: -10, ez: 0, ex: -20, hand: "fist" };
