// Pixel Brenda: a 16-bit style sprite drawn in code every frame (no generated images).
// The head is hand-placed pixels; the body is built from shapes and jointed limbs, so arms and legs can take any
// angle and tween between gestures while staying on the pixel grid. Rendered as SVG rects (crisp, run-length merged).
import React from "react";

export const PW = 48; // sprite canvas (pixels)
export const PH = 90;

const PAL: Record<string, string> = {
  K: "#2b1810", // outline
  H: "#d8752c", L: "#f2a052", h: "#a9531b", // hair
  S: "#f6c7a1", s: "#e0a27c", c: "#f19a87", // skin, shade, cheek
  W: "#fff8f0", E: "#2a1f2e", B: "#8f461a", // eye white, eye, brow
  G: "#f0c040", g: "#b8862a", // gold hoops
  M: "#c4544c", D: "#5a1a1e", R: "#e07368", T: "#ffffff", // lips, mouth dark, tongue, teeth
  J: "#1d1c21", j: "#3b3a44", z: "#5b5a66", // jacket, light, zip/stitch
  P: "#b3252c", p: "#6e1218", // plaid
  N: "#3f6fa3", n: "#2c5380", // denim
  O: "#151316", o: "#3a3438", // boots
  m: "#2f2f33", q: "#6b6b74", Q: "#9a9aa4", // mic
};

// Head, 20 x 20, placed at (HX, HY). Eyes, brows and mouth are drawn on top per frame.
const HX = 14, HY = 2;
const HEAD = [
  "......KKKKKKKK......",
  "....KKHHHHLLHHKK....",
  "...KHHHHLLLLHHHHK...",
  "..KHHHHLLHHHHHHHHK..",
  "..KHHHHHHHHHHHhhHK..",
  ".KHHHHhhhHHHSSSShHK.",
  ".KHHHhSSSSSSSSSSShK.",
  ".KHHhSSSSSSSSSSSSHK.",
  ".KHHSSSSSSSSSSSSSHK.",
  ".KHHSSSSSSSSSSSSSHK.",
  ".KHHSSSSSSSSSSSSSHK.",
  ".KHHSSSSSSsSSSSSSHK.",
  "KHHHSccSSSSSSSccSHHK",
  "KHHHSSSSSSSSSSSSSHHK",
  "KHHHSSSSSSSSSSSSSHHK",
  "KHHHHSSSSSSSSSSSHHHK",
  "KHHHHKsSSSSSSSsKHHHK",
  "KHHHHHKKsSSSSsKKHHHK",
  "KHHHHHHHKSSSSKHHHHHK",
  "KHHHHHHHKsSSsKHHHHHK",
];

// mouth shapes, 6 x 3 at head cols 7-12, rows 12-14 ("." keeps the face)
export const MOUTHS: Record<string, string[]> = {
  rest: ["......", ".M..M.", "..MM.."],
  smile: ["M....M", ".MMMM.", "......"],
  MBP: ["......", ".MMMM.", "......"],
  EE: ["......", "MTTTTM", ".MMMM."],
  AH: [".MMMM.", "MDDDDM", ".MRRM."],
  open: ["......", ".MDDM.", "..MM.."],
  OH: ["..MM..", ".MDDM.", "..MM.."],
  OO: ["......", "..MM..", "..MM.."],
  FV: ["......", "MTTTTM", "......"],
  L: [".MMMM.", "MDRRDM", ".MMMM."],
  laugh: ["MMMMMM", "MTTTTM", ".MDDM."],
  flat: ["......", ".MMMM.", "......"],
  frown: ["......", "..MM..", ".M..M."],
  smirk: ["......", "...MMM", "..M..."],
};

export type Eyes = "open" | "blink" | "half" | "lookL" | "lookR" | "laugh" | "brows" | "annoyed" | "side" | "deadpan";

class Grid {
  px: (string | null)[];
  constructor(public w: number, public h: number) {
    this.px = new Array(w * h).fill(null);
  }
  set(x: number, y: number, c: string) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
  }
  get(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : null;
  }
  disc(cx: number, cy: number, r: number, c: string) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++)
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++)
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.set(x, y, c);
  }
  seg(x0: number, y0: number, x1: number, y1: number, r: number, c: string) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) this.disc(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r, c);
  }
  rect(x0: number, y0: number, x1: number, y1: number, c: string) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c);
  }
  stamp(rows: string[], ox: number, oy: number) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== "." && this.set(ox + x, oy + y, PAL[ch] ?? ch)));
  }
}

// ---- pose description: angles in degrees (0 = screen right, 90 = down), lengths in pixels
export type Hand = "open" | "point" | "fist" | "thumb" | "rest" | "palmUp";
export type ArmPose = { up: number; fore: number; hand: Hand };
export type Pose = {
  free: ArmPose; // her left arm (screen right)
  mic: "chin" | "down" | "two"; // mic arm
  shrug?: number; // shoulders up (px)
};

export const GESTURES: Record<string, Pose> = {
  mic: { free: { up: 95, fore: 92, hand: "rest" }, mic: "chin" },
  palm: { free: { up: 55, fore: -5, hand: "palmUp" }, mic: "chin" },
  shrug: { free: { up: 70, fore: 10, hand: "palmUp" }, mic: "chin", shrug: 1 },
  point: { free: { up: 25, fore: -10, hand: "point" }, mic: "chin" },
  hip: { free: { up: 50, fore: 125, hand: "fist" }, mic: "chin" },
  wave: { free: { up: 10, fore: -95, hand: "open" }, mic: "chin" },
  count: { free: { up: 45, fore: -85, hand: "open" }, mic: "chin" },
  wait: { free: { up: 60, fore: -35, hand: "open" }, mic: "chin" },
  magic: { free: { up: 5, fore: -55, hand: "open" }, mic: "chin" },
  chest: { free: { up: 75, fore: -150, hand: "rest" }, mic: "chin" },
  self: { free: { up: 70, fore: -160, hand: "thumb" }, mic: "chin" },
  thumbs: { free: { up: 75, fore: -70, hand: "thumb" }, mic: "chin" },
  across: { free: { up: 95, fore: 175, hand: "rest" }, mic: "chin" },
  fist: { free: { up: 35, fore: -80, hand: "fist" }, mic: "chin" },
  scratch: { free: { up: -40, fore: -160, hand: "rest" }, mic: "chin" },
  secret: { free: { up: 70, fore: -125, hand: "open" }, mic: "chin" },
  micdown: { free: { up: 92, fore: 90, hand: "rest" }, mic: "down" },
  twohands: { free: { up: 100, fore: -150, hand: "fist" }, mic: "two" },
};

export type Frame = {
  pose: Pose;
  mouth: string;
  eyes: Eyes;
  hipShift: number; // px, weight shift
  bob: number; // px, body up/down
  headX: number; // px, head lean
  headY: number; // px, head nod
  kneeL: number; // 0..1 bend / lift for left leg (screen left)
  kneeR: number;
  stride: number; // -1..1 walking leg swing
};

const rad = (d: number) => (d * Math.PI) / 180;

function drawLeg(g: Grid, hipX: number, hipY: number, footX: number, bend: number, swing: number, pass: "out" | "in") {
  // thigh to knee to ankle; bend lifts the foot and pushes the knee out; swing moves the foot forward/back
  const lift = bend * 5;
  const ankleY = 82 - lift;
  const ankleX = footX + swing * 4;
  const kneeX = (hipX + ankleX) / 2 + bend * 2 * Math.sign(footX - 24 || 1);
  const kneeY = (hipY + ankleY) / 2 - bend * 1;
  if (pass === "out") {
    g.seg(hipX, hipY, kneeX, kneeY, 3.6, PAL.K);
    g.seg(kneeX, kneeY, ankleX, ankleY, 3.1, PAL.K);
    // boot outline
    g.rect(Math.round(ankleX) - 4, Math.round(ankleY) + 1, Math.round(ankleX) + 3, Math.round(ankleY) + 6, PAL.K);
    return;
  }
  g.seg(hipX, hipY, kneeX, kneeY, 2.7, PAL.N);
  g.seg(kneeX, kneeY, ankleX, ankleY, 2.2, PAL.N);
  g.seg(kneeX + 1.2, kneeY, ankleX + 1, ankleY - 1, 0.6, PAL.n); // seam shade
  const bx = Math.round(ankleX), by = Math.round(ankleY);
  g.rect(bx - 3, by + 1, bx + 2, by + 5, PAL.O);
  g.rect(bx - 3, by + 1, bx + 2, by + 1, PAL.o);
  g.rect(bx - 3, by + 4, bx + 2, by + 4, PAL.o); // heel line
}

function armPoints(sx: number, sy: number, a: ArmPose) {
  const ex = sx + Math.cos(rad(a.up)) * 11, ey = sy + Math.sin(rad(a.up)) * 11;
  const hx = ex + Math.cos(rad(a.fore)) * 10, hy = ey + Math.sin(rad(a.fore)) * 10;
  return { ex, ey, hx, hy };
}

function drawHand(g: Grid, hx: number, hy: number, dirDeg: number, hand: Hand) {
  const dx = Math.cos(rad(dirDeg)), dy = Math.sin(rad(dirDeg));
  g.disc(hx, hy, 2.9, PAL.K);
  if (hand === "point") { g.seg(hx, hy, hx + dx * 5, hy + dy * 5, 1.5, PAL.K); }
  if (hand === "open" || hand === "palmUp") {
    for (const off of [-1.6, 0, 1.6]) g.seg(hx - dy * off, hy + dx * off, hx - dy * off + dx * 3.5, hy + dx * off + dy * 3.5, 1.2, PAL.K);
  }
  if (hand === "thumb") g.seg(hx, hy, hx, hy - 4.5, 1.4, PAL.K);
  g.disc(hx, hy, 2.0, PAL.S);
  if (hand === "point") g.seg(hx, hy, hx + dx * 5, hy + dy * 5, 0.7, PAL.S);
  if (hand === "open" || hand === "palmUp") {
    for (const off of [-1.6, 0, 1.6]) g.seg(hx - dy * off, hy + dx * off, hx - dy * off + dx * 3.5, hy + dx * off + dy * 3.5, 0.5, PAL.S);
  }
  if (hand === "thumb") g.seg(hx, hy, hx, hy - 4.5, 0.6, PAL.S);
  g.set(hx + 1, hy + 1, PAL.s);
}

function drawArm(g: Grid, sx: number, sy: number, ex: number, ey: number, hx: number, hy: number, pass: "out" | "in") {
  if (pass === "out") {
    g.seg(sx, sy, ex, ey, 3.3, PAL.K);
    g.seg(ex, ey, hx, hy, 3.0, PAL.K);
    return;
  }
  g.seg(sx, sy, ex, ey, 2.4, PAL.J);
  g.seg(ex, ey, hx, hy, 2.1, PAL.J);
  g.seg(sx + 0.8, sy, ex + 0.8, ey, 0.5, PAL.j); // sleeve highlight
  // cuff
  const fx = hx - (hx - ex) * 0.22, fy = hy - (hy - ey) * 0.22;
  g.disc(fx, fy, 1.6, PAL.j);
}

export function rasterize(fr: Frame): Grid {
  const g = new Grid(PW, PH);
  const P = fr.pose;
  const by = fr.bob;
  const sh = P.shrug ?? 0;
  const hs = fr.hipShift;
  // hair behind the body
  for (let y = 12; y <= 46; y++) {
    const taper = y > 38 ? (y - 38) * 0.6 : 0;
    const x0 = Math.round(12 + taper + hs * 0.3), x1 = Math.round(35 - taper + hs * 0.3);
    for (let x = x0; x <= x1; x++) g.set(x, y + by, x === x0 || x === x1 ? PAL.K : (x + Math.floor(y / 3)) % 5 === 0 ? PAL.h : PAL.H);
  }
  for (let x = 14; x <= 33; x++) g.set(x, 47 + by, PAL.K);
  // legs
  const hipY = 50 + by;
  const legL = { hx: 20 + hs, fx: 19 + hs * 0.2, b: fr.kneeL, s: fr.stride };
  const legR = { hx: 28 + hs, fx: 29 + hs * 0.2, b: fr.kneeR, s: -fr.stride };
  for (const pass of ["out", "in"] as const) {
    drawLeg(g, legL.hx, hipY, legL.fx, legL.b, legL.s, pass);
    drawLeg(g, legR.hx, hipY, legR.fx, legR.b, legR.s, pass);
  }
  // torso (jacket) with open front showing the plaid shirt
  const top = 24 + by - sh, bot = 50 + by;
  for (let y = top - 1; y <= bot + 1; y++) {
    const t = (y - top) / (bot - top);
    const half = 9 - Math.max(0, t - 0.15) * 2.2;
    const cx = 24 + hs * (0.4 + 0.6 * t);
    const x0 = Math.round(cx - half), x1 = Math.round(cx + half - 1);
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      const edge = x < x0 || x > x1 || y < top || y > bot;
      g.set(x, y, edge ? PAL.K : PAL.J);
    }
    // shirt V
    if (y >= top && y <= top + 18) {
      const w = Math.max(0, 3.2 - (y - top) * 0.17);
      for (let x = Math.round(cx - w - 0.5); x <= Math.round(cx + w - 0.5); x++) {
        const plaid = (x + 100) % 3 === 0 || (y + 100) % 3 === 0;
        g.set(x, y, plaid ? PAL.p : PAL.P);
      }
      g.set(Math.round(cx - w - 1.5), y, PAL.j); // lapels
      g.set(Math.round(cx + w + 0.5), y, PAL.j);
    }
    if (y > top + 18 && y < bot) g.set(Math.round(cx - 0.5), y, PAL.z); // zip line
    if (y === bot - 1) for (let x = x0; x <= x1; x++) g.set(x, y, PAL.j); // hem
  }
  // neck
  g.rect(22 + Math.round(hs * 0.4 + fr.headX * 0.5), 21 + by - sh, 25 + Math.round(hs * 0.4 + fr.headX * 0.5), 24 + by - sh, PAL.S);
  // arms behind/in front: free arm (screen right), mic arm (screen left)
  const sR = { x: 31 + hs * 0.4, y: 26 + by - sh };
  const sL = { x: 17 + hs * 0.4, y: 26 + by - sh };
  const fa = armPoints(sR.x, sR.y, P.free);
  const headOX = HX + Math.round(hs * 0.4 + fr.headX), headOY = HY + by - sh + Math.round(fr.headY);
  const mouthX = headOX + 9, mouthY = headOY + 13;
  let micArm: { ex: number; ey: number; hx: number; hy: number; mx: number; my: number };
  if (P.mic === "down") micArm = { ex: sL.x - 3, ey: sL.y + 10, hx: sL.x - 1, hy: sL.y + 20, mx: sL.x + 2, my: sL.y + 25 };
  else micArm = { ex: sL.x - 4, ey: sL.y + 10, hx: mouthX - 6, hy: mouthY + 10, mx: mouthX - 4, my: mouthY + 4 };
  // the free hand goes to the mic too when she holds it with both hands
  const free = P.mic === "two" ? { ex: sR.x + 2, ey: sR.y + 10, hx: micArm.hx + 3, hy: micArm.hy + 1 } : fa;
  const freeBehind = P.free.fore > 140 || P.free.fore < -140; // hand across the body: draw over torso, under head
  // head (drawn before arms so hands can come in front of the face)
  g.stamp(HEAD, headOX, headOY);
  // hair strands in front of the shoulders
  for (let y = headOY + 18; y <= headOY + 31; y++) {
    const k = (y - headOY - 18) / 13;
    const w = Math.round(3.5 - k * 2.5);
    for (let i = 0; i <= w; i++) g.set(headOX + 1 + i, y, i === 0 ? PAL.K : i === w ? PAL.h : PAL.H);
    for (let i = 0; i <= w; i++) g.set(headOX + 18 - i, y, i === 0 ? PAL.K : i === w ? PAL.h : PAL.H);
    if (w >= 1) { g.set(headOX + 2 + w, y, PAL.K); g.set(headOX + 17 - w, y, PAL.K); }
  }
  // hoops
  const hoop = (x: number) => { g.set(x, headOY + 14, PAL.G); g.set(x - 1, headOY + 15, PAL.G); g.set(x + 1, headOY + 15, PAL.G); g.set(x, headOY + 16, PAL.g); };
  hoop(headOX + 3); hoop(headOX + 16);
  // face: brows, eyes, mouth
  drawEyes(g, headOX, headOY, fr.eyes);
  const m = MOUTHS[fr.mouth] ?? MOUTHS.rest;
  g.stamp(m, headOX + 7, headOY + 12);
  // mic arm + mic
  for (const pass of ["out", "in"] as const) drawArm(g, sL.x, sL.y, micArm.ex, micArm.ey, micArm.hx, micArm.hy, pass);
  g.seg(micArm.hx, micArm.hy, micArm.mx, micArm.my, 1.6, PAL.K);
  g.seg(micArm.hx, micArm.hy, micArm.mx, micArm.my, 0.8, PAL.m);
  g.disc(micArm.mx, micArm.my, 2.6, PAL.K);
  g.disc(micArm.mx, micArm.my, 1.8, PAL.q);
  g.set(micArm.mx - 1, micArm.my - 1, PAL.Q);
  drawHand(g, micArm.hx, micArm.hy, 0, "fist");
  // free arm
  for (const pass of ["out", "in"] as const) drawArm(g, sR.x, sR.y, free.ex, free.ey, free.hx, free.hy, pass);
  const dir = (Math.atan2(free.hy - free.ey, free.hx - free.ex) * 180) / Math.PI;
  drawHand(g, free.hx, free.hy, P.free.hand === "palmUp" ? -60 : dir, P.mic === "two" ? "fist" : P.free.hand);
  void freeBehind;
  return g;
}

function drawEyes(g: Grid, ox: number, oy: number, eyes: Eyes) {
  const L = ox + 6, R = ox + 12, ey = oy + 9;
  const S = PAL.S, E = PAL.E, W = PAL.W, K = PAL.K, B = PAL.B;
  // clear the eye area
  for (const x of [L - 1, L, L + 1, L + 2, R - 1, R, R + 1, R + 2]) for (let y = oy + 6; y <= oy + 10; y++) g.set(x, y, S);
  const brow = (x: number, y: number, slant = 0) => { g.set(x, y + (slant > 0 ? 1 : 0), B); g.set(x + 1, y + (slant < 0 ? 1 : 0), B); };
  const eye = (x: number, shift = 0) => { g.set(x + shift, ey, W); g.set(x + 1 + shift, ey, E); g.set(x + shift, ey + 1, E); g.set(x + 1 + shift, ey + 1, E); };
  switch (eyes) {
    case "blink": brow(L, oy + 7); brow(R, oy + 7); for (const x of [L, L + 1, R, R + 1]) g.set(x, ey + 1, K); break;
    case "half": brow(L, oy + 7); brow(R, oy + 7); for (const x of [L, L + 1, R, R + 1]) { g.set(x, ey, K); g.set(x, ey + 1, E); } break;
    case "laugh": brow(L, oy + 6); brow(R, oy + 6); for (const [x, y] of [[L - 1, ey + 1], [L, ey], [L + 1, ey], [L + 2, ey + 1], [R - 1, ey + 1], [R, ey], [R + 1, ey], [R + 2, ey + 1]]) g.set(x, y, K); break;
    case "brows": brow(L, oy + 6); brow(R, oy + 6); eye(L); eye(R); g.set(L, ey - 1, W); g.set(R + 1, ey - 1, W); break;
    case "annoyed": brow(L, oy + 7, -1); brow(R, oy + 7, 1); for (const x of [L, L + 1, R, R + 1]) { g.set(x, ey, K); g.set(x, ey + 1, E); } break;
    case "deadpan": brow(L, oy + 7); brow(R, oy + 7); for (const x of [L, L + 1, R, R + 1]) { g.set(x, ey, K); g.set(x, ey + 1, E); } g.set(L, ey + 1, W); g.set(R, ey + 1, W); break;
    case "side": brow(L, oy + 6); brow(R, oy + 7, 1); eye(L, 1); eye(R, 1); g.set(L + 1, ey, K); g.set(R + 2, ey, K); break;
    case "lookL": brow(L, oy + 7); brow(R, oy + 7); eye(L, -1); eye(R, -1); break;
    case "lookR": brow(L, oy + 7); brow(R, oy + 7); eye(L, 1); eye(R, 1); break;
    default: brow(L, oy + 7); brow(R, oy + 7); eye(L); eye(R);
  }
}

// SVG renderer: merge runs of the same colour per row
export const PixelSprite: React.FC<{ grid: Grid; scale: number; style?: React.CSSProperties }> = ({ grid, scale, style }) => {
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < grid.h; y++) {
    let x = 0;
    while (x < grid.w) {
      const c = grid.px[y * grid.w + x];
      let x2 = x + 1;
      while (x2 < grid.w && grid.px[y * grid.w + x2] === c) x2++;
      if (c) rects.push(<rect key={`${y}-${x}`} x={x} y={y} width={x2 - x} height={1} fill={c} />);
      x = x2;
    }
  }
  return (
    <svg width={grid.w * scale} height={grid.h * scale} viewBox={`0 0 ${grid.w} ${grid.h}`} shapeRendering="crispEdges" style={style}>
      {rects}
    </svg>
  );
};

export const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const ang = (x: number, y: number) => x + (((y - x + 540) % 360) - 180) * k;
  return {
    free: { up: ang(a.free.up, b.free.up), fore: ang(a.free.fore, b.free.fore), hand: k < 0.5 ? a.free.hand : b.free.hand },
    mic: k < 0.5 ? a.mic : b.mic,
    shrug: (a.shrug ?? 0) + ((b.shrug ?? 0) - (a.shrug ?? 0)) * k,
  };
};
