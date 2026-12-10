// Shot wrapper with buttery in/out transitions. Pure function of frame.
//   zoom : incoming eases from 1.22x + blur to sharp; outgoing pushes in and blurs (zoom-blur)
//   whip : horizontal whip pan with directional (x-only) motion blur
//   dive : outgoing pushes deep into a point (into the skin) — incoming arrives from far zoom
//   iris : incoming revealed through an expanding soft circle
//   cut  : hard cut
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export type TType = "cut" | "zoom" | "whip" | "dive" | "iris" | "diag";
const eio = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const TR = 28; // transition length in frames (60 fps -> ~0.47 s; view transitions read best at 300-500 ms)

type Props = {
  id: string;
  dur: number; // frames the shot owns (cut to cut)
  tin: TType; // how it enters
  tout: TType; // how it leaves (= next shot's tin)
  origin?: string; // for dive / push
  children: React.ReactNode;
};

// The Sequence for a shot starts TR/2 before its cut point and ends TR/2 after its out point.
export const Transitioned: React.FC<Props> = ({ id, dur, tin, tout, origin = "50% 50%", children }) => {
  const frame = useCurrentFrame();
  const h = TR / 2;
  const total = dur + TR;
  const pin = tin === "cut" ? 1 : interpolate(frame, [0, TR], [0, 1], { ...clamp, easing: eio });
  const pout = tout === "cut" ? 0 : interpolate(frame, [total - TR, total], [0, 1], { ...clamp, easing: eio });
  if (tin === "cut" && frame < h) return null;
  if (tout === "cut" && frame >= total - h) return null;

  let scale = 1, tx = 0, blur = 0, xblur = 0, opacity = 1, clip: string | undefined;

  // entering
  if (tin === "zoom") { scale *= 1.22 - 0.22 * pin; blur += (1 - pin) * 14; opacity *= interpolate(pin, [0, 0.5], [0, 1], clamp); }
  if (tin === "whip") { tx += (1 - pin) * 1080; xblur += Math.sin(pin * Math.PI) * 60 + (1 - pin) * 20; }
  if (tin === "dive") { scale *= 2.6 - 1.6 * pin; blur += (1 - pin) * 22; opacity *= interpolate(pin, [0, 0.45], [0, 1], clamp); }
  if (tin === "iris") { clip = `circle(${interpolate(pin, [0, 1], [0, 120])}% at 50% 50%)`; scale *= 1.12 - 0.12 * pin; }
  // diag: incoming revealed by a straight diagonal edge sweeping from the bottom-right corner
  if (tin === "diag") { const k = pin * 280; clip = pin >= 1 ? undefined : `polygon(100% 100%, 100% ${100 - k}%, ${100 - k * 0.6}% 100%)`; scale *= 1.06 - 0.06 * pin; }

  // leaving
  if (tout === "zoom") { scale *= 1 + 0.18 * pout; blur += pout * 12; }
  if (tout === "whip") { tx -= pout * 1080; xblur += Math.sin(pout * Math.PI) * 60 + pout * 20; }
  if (tout === "dive") { scale *= 1 + 3.2 * pout * pout; blur += pout * 26; }
  if (tout === "iris" || tout === "diag") { scale *= 1 - 0.06 * pout; }

  const fid = `xb-${id}`;
  return (
    <AbsoluteFill style={{ opacity, clipPath: clip }}>
      {xblur > 0.5 && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={fid} x="-20%" y="0" width="140%" height="100%">
            <feGaussianBlur stdDeviation={`${xblur} 0`} />
          </filter>
        </svg>
      )}
      <AbsoluteFill style={{
        transform: `translateX(${tx}px) scale(${scale})`, transformOrigin: origin,
        filter: [blur > 0.3 ? `blur(${blur}px)` : "", xblur > 0.5 ? `url(#${fid})` : ""].join(" ").trim() || undefined,
      }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
