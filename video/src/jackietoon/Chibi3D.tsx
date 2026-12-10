// Chibi Jackie built as a real 3D model (three.js via @remotion/three): stays on-model in every frame.
// Units: feet at y=0, total height ~2.3, head centre y=1.55 (head is about half her height).
import React, { useMemo } from "react";
import { AbsoluteFill, Still } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type ChibiPose = {
  turn: number; // body yaw (rad)
  headTilt: number; // head roll (rad)
  headTurn: number; // head yaw (rad)
  lid: number; // 0 eyes open .. 1 closed (0.5 = smug half-lid)
  look: number; // pupils left/right -1..1
  mouth: number; // 0 closed .. 1 wide open
  smile: number; // -1 frown .. 1 smile
  brow: number; // -1 angry/flat .. 1 raised
  armL: [number, number, number]; // viewer-right arm (her left): [raiseSide, forward, elbow]
  armR: [number, number, number]; // viewer-left arm (her right, holds nothing)
};

export const POSES: Record<string, ChibiPose> = {
  idle: { turn: 0, headTilt: 0, headTurn: 0, lid: 0.1, look: 0, mouth: 0, smile: 0.4, brow: 0, armL: [0.15, 0, 0.2], armR: [0.15, 0, 0.2] },
  talk: { turn: 0.25, headTilt: 0.08, headTurn: 0.1, lid: 0.05, look: 0, mouth: 0.6, smile: 0.5, brow: 0.6, armL: [0.2, 0.1, 0.3], armR: [0.9, 0.7, 1.3] },
  smug: { turn: -0.2, headTilt: -0.12, headTurn: -0.2, lid: 0.55, look: 0.8, mouth: 0, smile: -0.4, brow: -0.6, armL: [0.25, 1.2, 1.9], armR: [0.25, 1.2, 1.9] },
  shock: { turn: 0, headTilt: 0, headTurn: 0, lid: 0, look: 0, mouth: 1, smile: 0, brow: 1, armL: [2.2, 0.2, 0.6], armR: [2.2, 0.2, 0.6] },
};

const C = {
  skin: "#f6d3b8", blush: "#f2a0a0", hair: "#d4532a", hairDark: "#b4421f", glass: "#6e3b1d",
  shirt: "#3fb24a", shirtDark: "#2f9a3b", jeans: "#26324f", cuff: "#3a4a70", shoe: "#f38bb4", sole: "#ffffff",
  eye: "#2b1a12", white: "#ffffff", mouth: "#7a2a2a", chrome: "#c9ccd2", mic: "#1c1c1c",
};

const mat = (color: string, rough = 0.75) => <meshStandardMaterial color={color} roughness={rough} metalness={0} />;

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const Logo: React.FC = () => {
  const tex = useMemo(() => canvasTex(512, 360, (g) => {
    g.clearRect(0, 0, 512, 360);
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.font = "italic 900 118px Georgia, serif";
    g.fillText("Dork", 256, 150);
    g.fillText("Forest", 256, 280);
    g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(70, 318); g.bezierCurveTo(180, 350, 330, 290, 450, 320); g.stroke();
  }), []);
  return (
    <mesh position={[0, 0.8, 0.305]}>
      <planeGeometry args={[0.46, 0.33]} />
      <meshStandardMaterial map={tex} transparent roughness={0.9} />
    </mesh>
  );
};

const Arm: React.FC<{ side: 1 | -1; a: [number, number, number]; mic?: boolean }> = ({ side, a, mic }) => {
  const [raise, fwd, elbow] = a;
  return (
    <group position={[side * 0.36, 1.0, 0]} rotation={[-fwd, 0, side * raise]}>
      {/* sleeve */}
      <mesh position={[0, -0.05, 0]} castShadow>
        <capsuleGeometry args={[0.115, 0.08, 8, 16]} />
        {mat(C.shirt)}
      </mesh>
      <mesh position={[0, -0.17, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.12, 8, 16]} />
        {mat(C.skin, 0.6)}
      </mesh>
      <group position={[0, -0.27, 0]} rotation={[-elbow, 0, 0]}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.07, 0.12, 8, 16]} />
          {mat(C.skin, 0.6)}
        </mesh>
        <mesh position={[0, -0.25, 0]} castShadow scale={[1, 1.05, 0.85]}>
          <sphereGeometry args={[0.095, 24, 24]} />
          {mat(C.skin, 0.6)}
        </mesh>
        {mic ? (
          <group position={[0, -0.27, 0.06]} rotation={[0.9, 0, 0]}>
            <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.03, 0.024, 0.26, 16]} />{mat(C.mic, 0.4)}</mesh>
            <mesh position={[0, 0.26, 0]}><sphereGeometry args={[0.055, 20, 20]} />{mat("#3a3a3a", 0.3)}</mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
};

const Eye: React.FC<{ x: number; p: ChibiPose }> = ({ x, p }) => {
  const y = 1.52;
  return (
    <group position={[x, y, 0.5]}>
      <mesh scale={[1, 1.15, 0.45]}><sphereGeometry args={[0.105, 32, 32]} />{mat(C.white, 0.3)}</mesh>
      <mesh position={[p.look * 0.035, -0.005, 0.04]} scale={[1, 1.15, 0.5]}>
        <sphereGeometry args={[0.062, 32, 32]} />{mat(C.eye, 0.25)}
      </mesh>
      <mesh position={[p.look * 0.035 + 0.02, 0.03, 0.075]}><sphereGeometry args={[0.016, 12, 12]} />{mat(C.white, 0.1)}</mesh>
      {/* upper lid: skin cap sliding down */}
      {p.lid > 0.02 ? (
        <mesh position={[0, 0.125 - p.lid * 0.125, 0.03]} scale={[1.08, 0.62 * Math.min(1, p.lid * 2 + 0.3), 0.55]}>
          <sphereGeometry args={[0.11, 32, 32]} />{mat(C.skin, 0.6)}
        </mesh>
      ) : null}
      {/* brow */}
      <mesh position={[0, 0.2 + p.brow * 0.04, 0.03]} rotation={[0, 0, Math.PI / 2 + (x > 0 ? 1 : -1) * p.brow * -0.25]}>
        <capsuleGeometry args={[0.02, 0.1, 6, 12]} />{mat(C.hairDark, 0.7)}
      </mesh>
    </group>
  );
};

const Glasses: React.FC = () => (
  <group position={[0, 1.52, 0.6]}>
    {[-0.2, 0.2].map((x) => (
      <mesh key={x} position={[x, 0, 0]}>
        <torusGeometry args={[0.15, 0.026, 16, 48]} />
        <meshStandardMaterial color={C.glass} roughness={0.25} metalness={0.1} />
      </mesh>
    ))}
    <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.1, 10]} />{mat(C.glass, 0.25)}</mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.37, 0.02, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.42, 8]} />{mat(C.glass, 0.25)}
      </mesh>
    ))}
  </group>
);

const Head: React.FC<{ p: ChibiPose }> = ({ p }) => (
  <group position={[0, 1.18, 0]} rotation={[0, p.headTurn, p.headTilt]}>
    <group position={[0, -1.18, 0]}>
      <mesh position={[0, 1.55, 0]} scale={[1.05, 0.98, 0.95]} castShadow>
        <sphereGeometry args={[0.6, 48, 48]} />{mat(C.skin, 0.6)}
      </mesh>
      {/* bob: shell set back so the face shows, side drapes to the chin, heavy side-swept fringe */}
      <mesh position={[0, 1.62, -0.2]} scale={[1.1, 1.0, 1.0]} castShadow>
        <sphereGeometry args={[0.64, 48, 48]} />{mat(C.hair, 0.55)}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.6, 1.3, -0.04]} rotation={[0, 0, s * 0.12]} castShadow>
          <capsuleGeometry args={[0.2, 0.42, 12, 24]} />{mat(C.hair, 0.55)}
        </mesh>
      ))}
      <mesh position={[0, 1.24, -0.28]} scale={[1.25, 0.8, 0.75]} castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />{mat(C.hair, 0.55)}
      </mesh>
      <mesh position={[0.06, 1.95, 0.3]} rotation={[0.7, 0, -0.28]} scale={[1.5, 0.38, 0.85]} castShadow>
        <sphereGeometry args={[0.36, 32, 32]} />{mat(C.hair, 0.55)}
      </mesh>
      <Eye x={-0.2} p={p} />
      <Eye x={0.2} p={p} />
      <Glasses />
      <mesh position={[0, 1.4, 0.6]}><sphereGeometry args={[0.04, 16, 16]} />{mat("#efb99a", 0.6)}</mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.33, 1.36, 0.47]} scale={[1, 0.6, 0.3]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color={C.blush} transparent opacity={0.55} roughness={0.8} />
        </mesh>
      ))}
      {/* mouth: dark oval that opens, plus a curved lip for smile/frown */}
      <mesh position={[0, 1.27, 0.555]} scale={[0.1 + p.mouth * 0.02, 0.012 + p.mouth * 0.07, 0.04]}>
        <sphereGeometry args={[1, 24, 24]} />{mat(C.mouth, 0.5)}
      </mesh>
      {p.mouth < 0.2 ? (
        <mesh position={[0, 1.28 + p.smile * 0.012, 0.56]} rotation={[0, 0, Math.PI]} >
          <torusGeometry args={[0.07, 0.012, 8, 24, Math.PI * (0.6 + 0.2 * Math.abs(p.smile))]} />
          {mat(C.mouth, 0.5)}
        </mesh>
      ) : null}
    </group>
  </group>
);

export const ChibiJackie: React.FC<{ p: ChibiPose; mic?: boolean }> = ({ p, mic = false }) => (
  <group rotation={[0, p.turn, 0]}>
    {/* legs + shoes */}
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.15, 0, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow><capsuleGeometry args={[0.13, 0.2, 8, 16]} />{mat(C.jeans, 0.8)}</mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.125, 0.035, 10, 24]} />{mat(C.cuff, 0.8)}</mesh>
        <mesh position={[0, 0.07, 0.05]} scale={[0.16, 0.085, 0.25]} castShadow><sphereGeometry args={[1, 24, 24]} />{mat(C.shoe, 0.5)}</mesh>
        <mesh position={[0, 0.02, 0.05]} scale={[0.165, 0.03, 0.255]}><sphereGeometry args={[1, 24, 12]} />{mat(C.sole, 0.6)}</mesh>
      </group>
    ))}
    {/* torso: T-shirt */}
    <mesh position={[0, 0.78, 0]} scale={[1.12, 1, 0.9]} castShadow>
      <capsuleGeometry args={[0.33, 0.28, 12, 24]} />{mat(C.shirt, 0.85)}
    </mesh>
    <mesh position={[0, 0.5, 0]} scale={[1.14, 0.35, 0.92]}><sphereGeometry args={[0.33, 24, 24]} />{mat(C.shirtDark, 0.85)}</mesh>
    <Logo />
    <mesh position={[0, 1.08, 0]}><cylinderGeometry args={[0.1, 0.12, 0.12, 16]} />{mat(C.skin, 0.6)}</mesh>
    <Arm side={1} a={p.armL} />
    <Arm side={-1} a={p.armR} mic={mic} />
    <Head p={p} />
  </group>
);

const LookAt: React.FC<{ to: [number, number, number] }> = ({ to }) => {
  const { camera } = useThree();
  camera.lookAt(...to);
  return null;
};

const Lights: React.FC = () => (
  <>
    <hemisphereLight args={["#fff4e6", "#5a2a2a", 0.9]} />
    <directionalLight position={[2.5, 5, 4]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-1} />
    <directionalLight position={[-3, 2.5, -2]} intensity={0.9} color="#ffd9b0" />
    <directionalLight position={[0, 1.6, 6]} intensity={1.1} color="#fff1e4" />
  </>
);

// ---------- club set ----------
const Club: React.FC = () => {
  const brick = useMemo(() => canvasTex(1024, 1024, (g) => {
    g.fillStyle = "#6a3326"; g.fillRect(0, 0, 1024, 1024);
    const bw = 128, bh = 56;
    for (let r = 0; r < 1024 / bh + 1; r++) for (let c = -1; c < 1024 / bw + 1; c++) {
      const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh;
      const v = 0.85 + ((r * 7 + c * 13) % 9) / 40;
      g.fillStyle = `rgb(${Math.round(160 * v)},${Math.round(78 * v)},${Math.round(58 * v)})`;
      g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
    }
  }), []);
  const carpet = useMemo(() => canvasTex(512, 512, (g) => {
    g.fillStyle = "#c8323a"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#e05a63";
    for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
      g.beginPath(); g.ellipse(x + ((y / 64) % 2 ? 32 : 0), y, 9, 6, 0, 0, Math.PI * 2); g.fill();
    }
  }), []);
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 2);
  carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set(5, 5);
  return (
    <group>
      <mesh position={[0, 2.5, -2.2]} receiveShadow><planeGeometry args={[12, 6]} /><meshStandardMaterial map={brick} roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[12, 8]} /><meshStandardMaterial map={carpet} roughness={0.95} /></mesh>
      {/* red curtain doorway */}
      <mesh position={[1.7, 1.6, -2.15]}><boxGeometry args={[1.5, 3.2, 0.05]} /><meshStandardMaterial color="#e4c79a" roughness={0.8} /></mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[1.12 + i * 0.145, 1.55, -2.1]} castShadow receiveShadow>
          <cylinderGeometry args={[0.08, 0.085, 2.95, 16]} /><meshStandardMaterial color="#b3161e" roughness={0.7} />
        </mesh>
      ))}
      {/* mic stand */}
      <group position={[0.45, 0, 0.45]}>
        {[0, 2.1, 4.2].map((r) => (
          <mesh key={r} position={[Math.cos(r) * 0.22, 0.06, Math.sin(r) * 0.22]} rotation={[0, -r, Math.PI / 2 - 0.25]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.48, 8]} />{mat(C.chrome, 0.3)}
          </mesh>
        ))}
        <mesh position={[0, 0.66, 0]} castShadow><cylinderGeometry args={[0.018, 0.018, 1.3, 12]} />{mat(C.chrome, 0.3)}</mesh>
        <group position={[-0.04, 1.3, 0.05]} rotation={[0.2, 0, 1.0]}>
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.028, 0.022, 0.25, 16]} />{mat(C.mic, 0.4)}</mesh>
          <mesh position={[0, 0.27, 0]}><sphereGeometry args={[0.05, 20, 20]} />{mat("#3a3a3a", 0.3)}</mesh>
        </group>
      </group>
      {/* stool */}
      <group position={[-1.2, 0, -1.2]}>
        <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.28, 0.28, 0.1, 24]} /><meshStandardMaterial color="#c2185b" roughness={0.6} /></mesh>
        {[0, 1.57, 3.14, 4.71].map((r) => (
          <mesh key={r} position={[Math.cos(r) * 0.18, 0.3, Math.sin(r) * 0.18]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.6, 8]} /><meshStandardMaterial color="#5a3a22" /></mesh>
        ))}
      </group>
      {/* audience heads, foreground */}
      {[[-1.3, 0.35, 3.6, "#3b2a22"], [1.5, 0.4, 3.4, "#e1c27a"], [0.25, 0.2, 4.2, "#20160f"]].map(([x, y, z, c], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} scale={[1, 1.15, 1]}>
          <sphereGeometry args={[0.34, 32, 32]} /><meshStandardMaterial color={c as string} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- stills ----------
const Turnaround: React.FC = () => {
  const views: [string, number, ChibiPose][] = [
    ["front", 0, POSES.idle], ["3/4", -0.7, POSES.talk], ["back", Math.PI, POSES.idle], ["smug", -0.3, POSES.smug], ["shock", 0, POSES.shock],
  ];
  return (
    <AbsoluteFill style={{ background: "#efe6da", flexDirection: "row" }}>
      {views.map(([label, yaw, pose]) => (
        <div key={label} style={{ width: 384, height: 1080, position: "relative" }}>
          <ThreeCanvas width={384} height={1080} shadows camera={{ fov: 24, position: [0, 1.25, 13] }} gl={{ preserveDrawingBuffer: true }}>
            <LookAt to={[0, 1.15, 0]} />
            <color attach="background" args={["#efe6da"]} />
            <Lights />
            <group rotation={[0, yaw, 0]}><ChibiJackie p={pose} mic={label !== "back"} /></group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.2, 48]} /><shadowMaterial opacity={0.25} /></mesh>
          </ThreeCanvas>
          <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", font: "700 34px Arial", color: "#3a2a20" }}>{label}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Stage: React.FC = () => (
  <AbsoluteFill style={{ background: "#1a0f0c" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, position: [0.2, 1.7, 9.5] }} gl={{ preserveDrawingBuffer: true }}>
      <LookAt to={[0.2, 1.3, 0]} />
      <color attach="background" args={["#1a0f0c"]} />
      <Lights />
      <spotLight position={[0, 6, 3]} angle={0.45} penumbra={0.6} intensity={30} castShadow />
      <Club />
      <group position={[-0.45, 0, 0.3]}><ChibiJackie p={POSES.talk} /></group>
    </ThreeCanvas>
  </AbsoluteFill>
);

export const Chibi3DStills: React.FC = () => (
  <>
    <Still id="Chibi3DTurn" component={Turnaround} width={1920} height={1080} />
    <Still id="Chibi3DStage" component={Stage} width={1080} height={1920} />
  </>
);
