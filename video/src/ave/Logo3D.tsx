import {ThreeCanvas} from '@remotion/three';
import {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Composition,
  Easing,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

// 3D AVE logo built with the Sculta skill (public/ave3d/ave_logo.glb), spun in three.js.
const BG = '#0B0B0A';

const useGlb = (src: string) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender('load glb'));
  useEffect(() => {
    new GLTFLoader().load(
      src,
      (g) => {
        setScene(g.scene);
        continueRender(handle);
      },
      undefined,
      (e) => {
        throw e;
      },
    );
  }, [src, handle]);
  return scene;
};

export const AveLogo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames, fps} = useVideoConfig();
  const scene = useGlb(staticFile('ave3d/ave_logo.glb'));

  // One full turn, slow at the start and end so the logo rests facing camera.
  const spin = interpolate(frame, [fps * 0.6, durationInFrames - fps * 0.8], [0, Math.PI * 2], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const intro = interpolate(frame, [0, fps * 0.6], [0.85, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  });
  const fade = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: BG, opacity: fade}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0.15, 5.2], fov: 35}}>
        <ambientLight intensity={0.45} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <directionalLight position={[-4, 1, -3]} intensity={1.2} color="#C8FF2E" />
        <pointLight position={[0, -2, 3]} intensity={6} color="#F2F0EC" />
        {scene ? (
          <group rotation={[0, spin, 0]} scale={intro}>
            <primitive object={scene} />
          </group>
        ) : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const AveLogo3DComposition = () => (
  <Composition
    id="AveLogo3D"
    component={AveLogo3D}
    durationInFrames={180}
    fps={30}
    width={1080}
    height={1080}
  />
);
