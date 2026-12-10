// "that oil is something we should strip away": a glossy serif "oil" appears, then a soft cream wipe strips it off.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BUTTER, rand, sans, serif } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const eio = Easing.bezier(0.65, 0, 0.35, 1);

export const OilCard: React.FC<{ t0: number; display?: string }> = ({ t0, display }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = t0 + frame / fps;
  const inP = interpolate(t, [4.72, 5.15], [0, 1], { ...clamp, easing: eo });
  const wipe = interpolate(t, [5.95, 6.5], [0, 1], { ...clamp, easing: eio }); // "strip away"
  const sheen = interpolate(t, [4.9, 5.9], [-30, 130], clamp);
  const wx = -300 + wipe * 1700; // wipe edge x

  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, #4A2C1F 0%, #24150F 55%, #0E0806 100%)", overflow: "hidden" }}>
      {/* drifting oil droplets in the background */}
      <svg width={1080} height={1920} style={{ position: "absolute", filter: "blur(6px)" }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const y = (rand(i * 7 + 1) * 1920 - frame * (0.6 + rand(i * 7 + 2))) % 1920;
          return <circle key={i} cx={rand(i * 7 + 3) * 1080} cy={(y + 1920) % 1920} r={10 + rand(i * 7 + 4) * 30} fill={BUTTER} opacity={0.08 + rand(i * 7 + 5) * 0.08} />;
        })}
      </svg>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ position: "relative", transform: `translateY(${-140 + (1 - inP) * 60}px) scale(${0.9 + 0.1 * inP})`, opacity: inP, filter: `blur(${(1 - inP) * 18}px)` }}>
          <div style={{
            fontFamily: display ?? serif, fontStyle: display ? "normal" : "italic", fontSize: display ? 520 : 470, lineHeight: 1, letterSpacing: display ? 4 : -8,
            backgroundImage: `linear-gradient(105deg, #C98E2C 0%, ${BUTTER} ${sheen - 18}%, #FFF6D2 ${sheen}%, ${BUTTER} ${sheen + 18}%, #C98E2C 100%)`,
            WebkitBackgroundClip: "text", color: "transparent",
            filter: "drop-shadow(0 18px 40px rgba(0,0,0,.55))",
            // the wipe: everything left of the cloth edge is gone (soft edge)
            WebkitMaskImage: `linear-gradient(100deg, transparent ${wx - 120}px, black ${wx + 60}px)`,
            maskImage: `linear-gradient(100deg, transparent ${wx - 120}px, black ${wx + 60}px)`,
          }}>{display ? "OIL" : "oil"}</div>
          {/* faint smear left behind */}
          <div style={{
            position: "absolute", inset: 0, fontFamily: display ?? serif, fontStyle: display ? "normal" : "italic", fontSize: display ? 520 : 470, lineHeight: 1, letterSpacing: display ? 4 : -8,
            color: BUTTER, opacity: 0.12 * wipe, filter: "blur(14px)", transform: `translateX(${wipe * 40}px) scaleX(${1 + wipe * 0.15})`,
          }}>{display ? "OIL" : "oil"}</div>
        </div>
      </AbsoluteFill>

      {/* the cloth: a soft cream band that sweeps across */}
      {wipe > 0 && wipe < 1 && (
        <div style={{
          position: "absolute", top: 420, left: wx - 180, width: 260, height: 760, borderRadius: 130,
          background: "linear-gradient(90deg, rgba(245,239,227,0) 0%, rgba(245,239,227,.22) 50%, rgba(245,239,227,0) 100%)",
          filter: "blur(16px)", transform: "rotate(10deg)",
        }} />
      )}

      <div style={{
        position: "absolute", top: 1170, width: 1080, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 42,
        letterSpacing: 8, color: "rgba(245,239,227,.85)", opacity: interpolate(t, [5.2, 5.5], [0, 1], clamp) * (1 - wipe),
      }}>SOMETHING TO STRIP AWAY?</div>
    </AbsoluteFill>
  );
};
