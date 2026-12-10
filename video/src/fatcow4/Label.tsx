// Hand-drawn markup on the real ingredient label, tracked to the box.
import React from "react";
import { Easing, interpolate } from "remotion";
import { BUTTER } from "../fatcow2/theme";
import { LABEL_T, LABEL_X, LABEL_Y } from "../fatcow4_track";
import { INK, pop } from "./Cards";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);

// ---------- 20.30-22.20  marker loop around "Adeps Bovis (Beef Tallow)" + arrow + chip ----------
// Drawn in the video's own pixel space (inside the same transform as the footage), so it rides with the box.
export const LabelMarkup: React.FC<{ t: number; fileT: number }> = ({ t, fileT }) => {
  const x = interpolate(fileT, LABEL_T, LABEL_X, clamp);
  const y = interpolate(fileT, LABEL_T, LABEL_Y, clamp);
  const loop = interpolate(t, [20.5, 20.95], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1) });
  const arrow = interpolate(t, [20.9, 21.2], [0, 1], { ...clamp, easing: eo });
  const chip = interpolate(t, [21.12, 21.45], [0, 1], { ...clamp, easing: eo });
  if (loop <= 0) return null;
  // loose double loop (hand-drawn): an ellipse that overshoots its start
  const rx = 212, ry = 36, rot = -6;
  const pts: string[] = [];
  const turns = 1.12 * loop;
  for (let i = 0; i <= 64 * turns; i++) {
    const a = (i / 64) * Math.PI * 2 - 2.6;
    const wob = 1 + Math.sin(i * 0.37) * 0.035 + (i / 64) * 0.05;
    pts.push(`${Math.cos(a) * rx * wob} ${Math.sin(a) * ry * wob}`);
  }
  const ax0 = x + 200, ay0 = y + 40, ax1 = x + 265, ay1 = y + 230;
  const alen = 260;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`translate(${x} ${y - 8}) rotate(${rot})`}>
          {pts.length > 1 && <path d={`M ${pts.join(" L ")}`} fill="none" stroke={BUTTER} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,.35))" }} />}
        </g>
        {arrow > 0 && <g style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,.35))" }}>
          <path d={`M ${ax0} ${ay0} Q ${ax0 + 110} ${ay0 + 60} ${ax1} ${ay1}`} fill="none" stroke={BUTTER} strokeWidth={8} strokeLinecap="round"
            strokeDasharray={alen} strokeDashoffset={alen * (1 - arrow)} />
          {arrow > 0.9 && <path d={`M ${ax1 - 28} ${ay1 - 16} L ${ax1} ${ay1} L ${ax1 + 18} ${ay1 - 30}`} fill="none" stroke={BUTTER} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
        </g>}
      </svg>
      {chip > 0 && (
        <div style={{
          position: "absolute", left: ax1 - 170, top: ay1 + 20, padding: "16px 30px", borderRadius: 999, background: BUTTER,
          fontFamily: pop, fontWeight: 800, fontSize: 40, color: INK, letterSpacing: 1, whiteSpace: "nowrap",
          opacity: chip, transform: `scale(${0.82 + 0.18 * chip})`, transformOrigin: "50% 0%", boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        }}>Beef tallow</div>
      )}
    </>
  );
};
