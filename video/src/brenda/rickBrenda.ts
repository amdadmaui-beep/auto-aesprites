// Brenda in the Rick's Clips character design, painted in code (canvas 600x1140), matched to their frames at full size:
// - outlines are BRUSH ink: thick on the shadow side (bottom-right), thin on the lit side (offset ink-shape trick)
// - head is a slightly lumpy hand-drawn blob, wider at the top, with a soft lower shade and a soft shine spot
// - face = bold tapered brush strokes: big solid oval eyes, crescent brows, tapered mouth; teeth grin for laughs
// - thin black stick limbs, small round hands, little black feet; clothes + hair as solid shapes with strand lines
// Brenda's markers: long straight strawberry hair with a centre part, gold drop earrings on a black stud,
// black jacket over red plaid, mic.
export type Arm = "mic" | "down" | "point" | "palm" | "hip" | "count" | "shrug" | "micdown" | "magic" | "wait" | "self";
export type Face = "neutral" | "talk" | "side" | "brows" | "laugh";
export type Mouth = "" | "AH" | "EH" | "EE" | "OH" | "OO" | "FV" | "MBP";
export const RB_W = 600, RB_H = 1140;

const INK = "#1d1720";
const HEAD = "#f7f1f2", HEAD_SH = "#d8cfdf";
const HAIR = "#de9150", HAIR_SH = "#bd6f3a", HAIR_LN = "#f2b47a";
const JACKET = "#2c2833", JACKET_HI = "#4a4556", PLAID = "#c62230", GOLD = "#f2b632", GOLD_SH = "#b9821c";
const CX = 300, HY = 236, HRX = 166, HRY = 176;
type P = [number, number];
type PathFn = (g: CanvasRenderingContext2D) => void;

// ink-shape: dark copy pushed down-right + grown, then the colour on top -> brush outline, heavy on the shadow side
const inkShape = (g: CanvasRenderingContext2D, path: PathFn, fill: string | CanvasGradient, cx: number, cy: number, heavy = 7, grow = 1.03) => {
  g.save(); g.translate(cx + heavy * 0.55, cy + heavy); g.scale(grow, grow); g.translate(-cx, -cy);
  g.fillStyle = INK; g.beginPath(); path(g); g.fill(); g.restore();
  g.save(); g.translate(cx - 1.5, cy - 1.5); g.scale(1.008, 1.008); g.translate(-cx, -cy);
  g.fillStyle = INK; g.beginPath(); path(g); g.fill(); g.restore();          // thin line on the lit side too
  g.fillStyle = fill; g.beginPath(); path(g); g.fill();
};

// tapered brush stroke along a smooth curve (thin ends, fat middle)
const brush = (g: CanvasRenderingContext2D, pts: P[], w: number, col = INK, taper = 0.7) => {
  const samp: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.1) {
      const t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      samp.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  samp.push(pts[pts.length - 1]);
  const left: P[] = [], right: P[] = [];
  samp.forEach((p, i) => {
    const a = samp[Math.max(0, i - 1)], b = samp[Math.min(samp.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const u = i / (samp.length - 1); const ww = (w / 2) * Math.pow(Math.sin(Math.PI * u), taper);
    left.push([p[0] + nx * ww, p[1] + ny * ww]); right.push([p[0] - nx * ww, p[1] - ny * ww]);
  });
  g.fillStyle = col; g.beginPath(); g.moveTo(...left[0]); left.forEach((p) => g.lineTo(...p)); right.reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fill();
};

const stick = (g: CanvasRenderingContext2D, pts: P[]) => {
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.stroke();
};
const hand = (g: CanvasRenderingContext2D, p: P) => { g.fillStyle = INK; g.beginPath(); g.arc(p[0], p[1], 14, 0, Math.PI * 2); g.fill(); };
const finger = (g: CanvasRenderingContext2D, from: P, to: P) => { g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(...from); g.lineTo(...to); g.stroke(); };
const mic = (g: CanvasRenderingContext2D, grip: P, tip: P) => {
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(...grip); g.lineTo(...tip); g.stroke();
  inkShape(g, (c) => c.arc(tip[0], tip[1], 17, 0, Math.PI * 2), "#a3a0b0", tip[0], tip[1], 4, 1.08);
  g.strokeStyle = "rgba(29,23,32,0.45)"; g.lineWidth = 2; for (let i = -9; i <= 9; i += 6) { g.beginPath(); g.moveTo(tip[0] + i, tip[1] - 13); g.lineTo(tip[0] + i, tip[1] + 13); g.stroke(); }
};

const SL: P = [232, 452], SR: P = [368, 452];
const MIC_ARM: P[] = [SL, [176, 560], [222, 452]];
const MG: P = [222, 452], MT: P = [234, 404];
const ARMS: Record<Arm, { l: P[]; r: P[]; micGrip?: P; micTip?: P; extra?: (g: CanvasRenderingContext2D) => void }> = {
  mic: { l: MIC_ARM, r: [SR, [400, 580], [398, 690]], micGrip: MG, micTip: MT },
  down: { l: [SL, [204, 580], [202, 690]], r: [SR, [400, 580], [398, 690]] },
  point: { l: MIC_ARM, r: [SR, [458, 480], [528, 452]], micGrip: MG, micTip: MT, extra: (g) => finger(g, [536, 448], [570, 438]) },
  palm: { l: MIC_ARM, r: [SR, [430, 570], [510, 552]], micGrip: MG, micTip: MT,
    extra: (g) => { g.fillStyle = INK; g.beginPath(); g.ellipse(518, 546, 22, 9, -0.15, 0, Math.PI * 2); g.fill(); } },
  hip: { l: MIC_ARM, r: [SR, [454, 580], [394, 660]], micGrip: MG, micTip: MT },
  count: { l: MIC_ARM, r: [SR, [440, 520], [458, 404]], micGrip: MG, micTip: MT, extra: (g) => finger(g, [458, 392], [458, 360]) },
  shrug: { l: [SL, [160, 520], [108, 476]], r: [SR, [440, 520], [492, 476]], micGrip: [108, 476], micTip: [92, 432] },
  micdown: { l: [SL, [206, 580], [206, 684]], r: [SR, [400, 580], [398, 690]], micGrip: [206, 684], micTip: [188, 734] },
  magic: { l: MIC_ARM, r: [SR, [462, 500], [500, 396]], micGrip: MG, micTip: MT,
    extra: (g) => { g.strokeStyle = GOLD; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.beginPath(); g.moveTo(500 + Math.cos(a) * 24, 372 + Math.sin(a) * 24); g.lineTo(500 + Math.cos(a) * 40, 372 + Math.sin(a) * 40); g.stroke(); } } },
  wait: { l: MIC_ARM, r: [SR, [446, 520], [494, 470]], micGrip: MG, micTip: MT,
    extra: (g) => { g.fillStyle = INK; g.beginPath(); g.ellipse(500, 460, 11, 20, 0.3, 0, Math.PI * 2); g.fill(); } },
  self: { l: MIC_ARM, r: [SR, [430, 590], [320, 530]], micGrip: MG, micTip: MT },
};

// ---------- shapes ----------
// lumpy egg head: wider forehead, slightly flattened cheeks, soft rounded jaw (not a perfect ellipse)
const headPath: PathFn = (g) => {
  g.moveTo(CX - 6, HY - HRY);
  g.bezierCurveTo(CX + HRX * 0.66, HY - HRY - 4, CX + HRX * 1.02, HY - HRY * 0.58, CX + HRX * 0.99, HY - HRY * 0.02);
  g.bezierCurveTo(CX + HRX * 0.97, HY + HRY * 0.52, CX + HRX * 0.6, HY + HRY * 0.98, CX + 4, HY + HRY);
  g.bezierCurveTo(CX - HRX * 0.58, HY + HRY * 1.0, CX - HRX * 0.98, HY + HRY * 0.56, CX - HRX * 1.0, HY + HRY * 0.0);
  g.bezierCurveTo(CX - HRX * 1.03, HY - HRY * 0.6, CX - HRX * 0.7, HY - HRY - 2, CX - 6, HY - HRY);
  g.closePath();
};
const hairBackPath: PathFn = (g) => {
  g.moveTo(CX - 150, 150);
  g.bezierCurveTo(CX - 214, 280, CX - 206, 500, CX - 186, 636);
  g.quadraticCurveTo(CX - 120, 652, CX - 60, 646); g.quadraticCurveTo(CX, 662, CX + 60, 646); g.quadraticCurveTo(CX + 120, 652, CX + 186, 636);
  g.bezierCurveTo(CX + 206, 500, CX + 214, 280, CX + 150, 150);
  g.quadraticCurveTo(CX, 20, CX - 150, 150); g.closePath();
};
const hairCapPath = (sd: number): PathFn => (g) => {
  g.moveTo(CX + sd * 2, HY - HRY - 8);
  g.bezierCurveTo(CX + sd * HRX * 0.72, HY - HRY - 10, CX + sd * (HRX + 10), HY - HRY * 0.6, CX + sd * (HRX + 12), HY - 4);
  // keep going down the side of the face, past the jaw, onto the shoulder (one connected curtain of hair)
  g.bezierCurveTo(CX + sd * (HRX + 16), HY + 100, CX + sd * (HRX + 12), HY + 190, CX + sd * (HRX + 2), HY + 250);
  g.quadraticCurveTo(CX + sd * (HRX - 16), HY + 262, CX + sd * (HRX - 30), HY + 246);
  g.bezierCurveTo(CX + sd * (HRX - 34), HY + 170, CX + sd * (HRX - 20), HY + 90, CX + sd * (HRX - 22), HY + 10);
  g.bezierCurveTo(CX + sd * (HRX - 24), HY - 56, CX + sd * 98, HY - 100, CX + sd * 2, HY - HRY + 54);
  g.closePath();
};
const jacketPath: PathFn = (g) => {
  g.moveTo(CX - 70, 420); g.quadraticCurveTo(CX - 106, 428, CX - 102, 484);
  g.quadraticCurveTo(CX - 92, 620, CX - 98, 756); g.lineTo(CX + 98, 756);
  g.quadraticCurveTo(CX + 92, 620, CX + 102, 484); g.quadraticCurveTo(CX + 106, 428, CX + 70, 420); g.closePath();
};

const drawHairBack = (g: CanvasRenderingContext2D) => {
  const grd = g.createLinearGradient(0, 120, 0, 660); grd.addColorStop(0, HAIR); grd.addColorStop(0.75, HAIR); grd.addColorStop(1, HAIR_SH);
  inkShape(g, hairBackPath, grd, CX, 400, 8, 1.02);
  for (const x of [-176, -158, 158, 176]) brush(g, [[CX + x * 0.96, 320], [CX + x, 460], [CX + x * 0.98, 620]], 5, HAIR_SH);
};

const drawHairFront = (g: CanvasRenderingContext2D) => {
  for (const sd of [-1, 1]) {
    inkShape(g, hairCapPath(sd), HAIR, CX + sd * 90, HY - 100, 6, 1.025);
    // light strands like their hair lines
    brush(g, [[CX + sd * 18, HY - HRY + 12], [CX + sd * 80, HY - HRY + 6], [CX + sd * 140, HY - 96], [CX + sd * (HRX - 2), HY - 30]], 6, HAIR_LN);
    brush(g, [[CX + sd * 30, HY - HRY + 34], [CX + sd * 96, HY - 118], [CX + sd * (HRX - 8), HY - 20], [CX + sd * (HRX - 6), HY + 120], [CX + sd * (HRX - 14), HY + 236]], 4, HAIR_SH);
    brush(g, [[CX + sd * (HRX + 4), HY + 20], [CX + sd * (HRX + 6), HY + 140], [CX + sd * (HRX - 4), HY + 240]], 5, HAIR_LN);
  }
};

// ear peeking out where her hair is tucked behind it, and the earring hanging from the lobe
const earAndRing = (g: CanvasRenderingContext2D, sd: number) => {
  const ex = CX + sd * (HRX - 6), ey = HY + 46;
  brush(g, [[ex - sd * 6, ey - 40], [ex + sd * 14, ey - 30], [ex + sd * 20, ey - 6]], 9, HAIR_SH);       // tuck shadow
  inkShape(g, (c) => c.ellipse(ex, ey, 15, 25, sd * 0.12, 0, Math.PI * 2), HEAD, ex, ey, 4, 1.07);
  brush(g, [[ex + sd * 4, ey - 14], [ex + sd * 8, ey], [ex + sd * 2, ey + 14]], 5, "#c9b9c8");       // inner ear
  const lx = ex + sd * 2, ly = ey + 24;                                                            // lobe
  g.fillStyle = INK; g.beginPath(); g.arc(lx, ly, 8, 0, Math.PI * 2); g.fill();                     // black stud
  g.fillStyle = GOLD; g.beginPath(); g.arc(lx, ly, 3.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(lx, ly + 7); g.lineTo(lx, ly + 16); g.stroke();
  const dy = ly + 40;
  inkShape(g, (c) => c.ellipse(lx, dy, 15, 21, 0, 0, Math.PI * 2), GOLD, lx, dy, 4, 1.1);
  g.fillStyle = GOLD_SH; g.beginPath(); g.ellipse(lx + 2, dy + 3, 7, 10, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(lx - 7, dy - 9, 3, 6, 0.4, 0, Math.PI * 2); g.fill();
};

export const FOOT_Y = 1094;   // bottom of the feet in the drawing = the floor
// walk: phase in cycles (undefined = standing). Each leg swings; the back leg lifts and passes, knee bends outward.
// shift: weight shift when standing (-1..1) moves the hips a little over one foot.
const drawLegs = (g: CanvasRenderingContext2D, walk?: number, shift = 0) => {
  for (const s of [-1, 1]) {
    const hip: P = [CX + s * 26 + shift * 6, 740];
    let fx = CX + s * 34, lift = 0;
    if (walk !== undefined) {
      const ph = 2 * Math.PI * (walk + (s > 0 ? 0.5 : 0));
      fx += Math.sin(ph) * 30;
      lift = Math.max(0, -Math.cos(ph)) * 26;
    }
    const foot: P = [fx, 1080 - lift];
    const knee: P = [(hip[0] + foot[0]) / 2 + s * lift * 0.9, (hip[1] + foot[1]) / 2 - lift * 0.3];
    stick(g, [hip, knee, [foot[0] - s * 6, foot[1] - 6]]);
    g.fillStyle = INK; g.beginPath(); g.ellipse(foot[0], foot[1], 27, 14, lift > 2 ? s * -0.25 : 0, 0, Math.PI * 2); g.fill();
  }
};
const drawBody = (g: CanvasRenderingContext2D) => {
  const grd = g.createLinearGradient(CX - 100, 0, CX + 100, 0); grd.addColorStop(0, JACKET_HI); grd.addColorStop(0.55, JACKET); grd.addColorStop(1, JACKET);
  inkShape(g, jacketPath, grd, CX, 590, 7, 1.02);
  g.save(); g.beginPath(); g.moveTo(CX - 30, 422); g.lineTo(CX + 30, 422); g.lineTo(CX + 22, 754); g.lineTo(CX - 22, 754); g.closePath(); g.clip();
  g.fillStyle = PLAID; g.fillRect(CX - 40, 410, 80, 360);
  g.fillStyle = "rgba(30,8,16,0.5)"; for (let y = 424; y < 760; y += 26) g.fillRect(CX - 40, y, 80, 8); for (let x = CX - 36; x < CX + 40; x += 26) g.fillRect(x, 410, 8, 360);
  g.restore();
  brush(g, [[CX - 30, 420], [CX - 27, 590], [CX - 22, 756]], 7); brush(g, [[CX + 30, 420], [CX + 27, 590], [CX + 22, 756]], 7);
  brush(g, [[CX - 60, 430], [CX - 44, 470], [CX - 40, 520]], 5, "#4f4a5c"); brush(g, [[CX + 60, 430], [CX + 44, 470], [CX + 40, 520]], 5, "#4f4a5c");
};

const drawHead = (g: CanvasRenderingContext2D, face: Face, mouth: Mouth, blink: boolean) => {
  inkShape(g, headPath, HEAD, CX, HY, 9, 1.025);
  // soft lower-right shade + soft shine spot (their heads pick up the room light)
  g.save(); g.beginPath(); headPath(g); g.clip();
  const sh = g.createRadialGradient(CX - 70, HY - 90, 60, CX - 30, HY - 40, HRY * 1.5); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(0.6, "rgba(0,0,0,0)"); sh.addColorStop(1, HEAD_SH);
  g.fillStyle = sh; g.fillRect(CX - HRX - 20, HY - HRY - 20, HRX * 2 + 40, HRY * 2 + 40);
  const sp = g.createRadialGradient(CX + 92, HY - 70, 2, CX + 92, HY - 70, 34); sp.addColorStop(0, "rgba(255,255,255,0.95)"); sp.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sp; g.fillRect(CX + 50, HY - 110, 90, 90);
  g.restore();

  const ey = HY + 14, ex = [CX - 44, CX + 44], my = HY + 92;
  const eye = (x: number, y: number, ry = 19) => { g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 13, ry, 0, 0, Math.PI * 2); g.fill(); };
  // crescent brow: fat in the middle, tapered ends, slight arch
  const brow = (x: number, o: number, dy: number, lift: number) => brush(g, [[x - o * 26, ey - 36 + dy + lift], [x - o * 2, ey - 50 + dy], [x + o * 26, ey - 42 + dy - lift]], 13);
  const lash = (x: number, o: number, y: number) => brush(g, [[x + o * 8, y - 14], [x + o * 18, y - 22], [x + o * 26, y - 24]], 6);
  g.fillStyle = "rgba(255,130,150,0.2)"; for (const x of [CX - 82, CX + 82]) { g.beginPath(); g.ellipse(x, HY + 62, 24, 13, 0, 0, Math.PI * 2); g.fill(); }

  // mouth for talking (lip sync shapes from her voice), drawn as one bold brush shape like theirs
  const talkMouth = (m: Mouth) => {
    const open = (w: number, h: number, teeth = false) => {
      g.fillStyle = INK; g.beginPath(); g.moveTo(CX - w, my - 6); g.quadraticCurveTo(CX, my - 6 - h * 0.25, CX + w, my - 6);
      g.quadraticCurveTo(CX + w * 0.85, my - 6 + h, CX, my - 6 + h); g.quadraticCurveTo(CX - w * 0.85, my - 6 + h, CX - w, my - 6); g.fill();
      if (teeth) { g.fillStyle = "#fff"; g.fillRect(CX - w * 0.7, my - 4, w * 1.4, Math.min(9, h * 0.3)); }
      if (h > 18) { g.fillStyle = "#e0697f"; g.beginPath(); g.ellipse(CX, my - 6 + h * 0.72, w * 0.5, h * 0.2, 0, 0, Math.PI * 2); g.fill(); }
    };
    if (m === "AH") open(28, 38, true);
    else if (m === "EH") open(26, 26, true);
    else if (m === "EE") open(32, 16, true);
    else if (m === "OH") { g.fillStyle = INK; g.beginPath(); g.ellipse(CX, my + 8, 15, 19, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e0697f"; g.beginPath(); g.ellipse(CX, my + 16, 8, 5, 0, 0, Math.PI * 2); g.fill(); }
    else if (m === "OO") { g.fillStyle = INK; g.beginPath(); g.ellipse(CX, my + 6, 10, 12, 0, 0, Math.PI * 2); g.fill(); }
    else if (m === "FV") { brush(g, [[CX - 24, my], [CX, my + 4], [CX + 24, my]], 10); g.fillStyle = "#fff"; g.fillRect(CX - 12, my - 5, 24, 6); }
    else if (m === "MBP") brush(g, [[CX - 22, my + 2], [CX, my + 3], [CX + 22, my + 2]], 10);
    else return false;
    return true;
  };
  const closedEyes = () => { for (const [i, x] of ex.entries()) { brush(g, [[x - 16, ey + 2], [x, ey + 8], [x + 16, ey + 2]], 9); lash(x, i ? 1 : -1, ey + 10); brow(x, i ? 1 : -1, 2, 0); } };

  if (face === "laugh") {
    for (const [i, x] of ex.entries()) { brush(g, [[x - 18, ey + 8], [x, ey - 10], [x + 18, ey + 8]], 11); brow(x, i ? 1 : -1, -8, 0); }
    g.fillStyle = INK; g.beginPath(); g.moveTo(CX - 62, my - 18); g.quadraticCurveTo(CX, my - 6, CX + 62, my - 18); g.quadraticCurveTo(CX + 40, my + 50, CX, my + 52); g.quadraticCurveTo(CX - 40, my + 50, CX - 62, my - 18); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(CX - 50, my - 12); g.quadraticCurveTo(CX, my - 2, CX + 50, my - 12); g.lineTo(CX + 44, my + 6); g.quadraticCurveTo(CX, my + 14, CX - 44, my + 6); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (const x of [-24, 0, 24]) { g.moveTo(CX + x, my - 8); g.lineTo(CX + x, my + 10); } g.stroke();
    g.fillStyle = "#e0697f"; g.beginPath(); g.ellipse(CX, my + 36, 22, 10, 0, 0, Math.PI * 2); g.fill();
    return;
  }
  if (face === "brows") {
    for (const [i, x] of ex.entries()) {
      inkShape(g, (c) => c.ellipse(x, ey, 18, 22, 0, 0, Math.PI * 2), "#fff", x, ey, 4, 1.06);
      g.fillStyle = INK; g.beginPath(); g.ellipse(x + 1, ey + 1, 8, 10, 0, 0, Math.PI * 2); g.fill(); lash(x, i ? 1 : -1, ey - 6); brow(x, i ? 1 : -1, -26, -3);
    }
    if (!talkMouth(mouth)) brush(g, [[CX - 16, my + 2], [CX, my - 2], [CX + 16, my + 2]], 9);
    return;
  }
  if (face === "side") {
    for (const [i, x] of ex.entries()) {
      g.save(); g.beginPath(); g.rect(x - 40, ey - 2, 80, 60); g.clip(); eye(x + 9, ey + 4); g.restore();
      brush(g, [[x - 20, ey], [x + 2, ey - 6], [x + 24, ey - 1]], 11);
      lash(x, i ? 1 : -1, ey + 6); brow(x, i ? 1 : -1, 6, i ? 3 : -3);
    }
    if (!talkMouth(mouth)) brush(g, [[CX - 26, my + 4], [CX + 2, my + 8], [CX + 22, my - 2], [CX + 32, my - 14]], 11);
    return;
  }
  if (blink) closedEyes(); else for (const [i, x] of ex.entries()) { eye(x, ey); lash(x, i ? 1 : -1, ey); brow(x, i ? 1 : -1, 0, 0); }
  const m: Mouth = face === "talk" && mouth === "" ? "EH" : mouth;
  if (!talkMouth(m)) brush(g, [[CX - 28, my - 2], [CX - 4, my + 8], [CX + 20, my + 2], [CX + 30, my - 8]], 11);
};

const lerpPts = (A: P[], B: P[], k: number): P[] => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k]);

export type DrawOpts = { armTo?: Arm; k?: number; mouth?: Mouth; blink?: boolean; walk?: number; shift?: number; breathe?: number; tilt?: number; nod?: number };
// arm = pose; armTo + k (0..1) = in-between towards the next pose (joints interpolated, so the arm swings smoothly)
export const drawRickBrenda = (g: CanvasRenderingContext2D, arm: Arm, face: Face, back = false, o: DrawOpts = {}) => {
  g.clearRect(0, 0, RB_W, RB_H);
  const A = ARMS[arm], B = ARMS[o.armTo ?? arm], k = o.k ?? 0;
  const l = lerpPts(A.l, B.l, k), r = lerpPts(A.r, B.r, k);
  // free arm swings a little while she walks (only when it is hanging down)
  if (o.walk !== undefined && (o.armTo ?? arm) !== "micdown" && r[2][1] > 600) {
    const sw = Math.sin(2 * Math.PI * o.walk);
    r[1] = [r[1][0] - sw * 8, r[1][1]]; r[2] = [r[2][0] - sw * 22, r[2][1] - Math.abs(sw) * 6];
  }
  const micA = A.micGrip ? [A.micGrip, A.micTip!] : null, micB = B.micGrip ? [B.micGrip, B.micTip!] : null;
  const up = o.breathe ?? 0;                    // upper body rises/falls (breathing, step bounce); feet stay planted
  const tilt = o.tilt ?? 0, nod = o.nod ?? 0;   // head tilt (radians) + nod (px) about the neck
  const neck: P = [CX, HY + HRY - 6 - up];
  const headT = (fn: () => void, amt = 1) => { g.save(); g.translate(neck[0], neck[1] + nod * amt); g.rotate(tilt * amt); g.translate(-neck[0], -neck[1]); fn(); g.restore(); };
  if (back) {
    drawLegs(g, o.walk, o.shift);
    g.save(); g.translate(0, -up); drawBody(g); stick(g, l); stick(g, r);
    headT(() => { inkShape(g, (c) => { headPath(c); }, HAIR, CX, HY, 8, 1.06); drawHairBack(g); });
    hand(g, l[2]); hand(g, r[2]); g.restore(); return;
  }
  g.save(); g.translate(0, -up); headT(() => drawHairBack(g), 0.6); g.restore();
  drawLegs(g, o.walk, o.shift);
  g.save(); g.translate(0, -up);
  drawBody(g);
  stick(g, l); stick(g, r);
  headT(() => { drawHead(g, face, o.mouth ?? "", !!o.blink); drawHairFront(g); earAndRing(g, -1); earAndRing(g, 1); });
  if (micA || micB) {
    const grip: P = l[2], ta = micA ? micA[1] : (micB as P[])[1], tb = micB ? micB[1] : ta;
    const ga = micA ? micA[0] : (micB as P[])[0], gb = micB ? micB[0] : ga;
    const off: P = [(ta[0] - ga[0]) + ((tb[0] - gb[0]) - (ta[0] - ga[0])) * k, (ta[1] - ga[1]) + ((tb[1] - gb[1]) - (ta[1] - ga[1])) * k];
    mic(g, grip, [grip[0] + off[0], grip[1] + off[1]]);
  }
  hand(g, l[2]); hand(g, r[2]);
  (k < 0.5 ? A : B).extra?.(g);
  g.restore();
};
