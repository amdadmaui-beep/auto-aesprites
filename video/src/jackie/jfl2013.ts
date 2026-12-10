// Just For Laughs 2013 (YouTube 10rDVtPJ7kw): "New cat", ordered by Jackie on 2026-11-15 with the
// four Horcrux bits (hx2014.ts). Cut from public/jackie/jfl2013/span.mp4 (source 2:50-6:00) with
// tools/phrase_cut.py, reframed with tools/shot_faces.py + tools/smooth_crop.py.
//   span 13.69-25.56 ("I love animals" .. "I f---ing love the animals"; drops the iguana aside)
//   span 30.67-122.62 ("When I was a child" .. "a jackass about your pet"; turtle and eye-clinic
//   bits left out for length)
// Captions: jfl13_cat.spec.json aligned to Whisper medium.en word times by caps_align.py.
// "Fucking" is F!CKING in captions only.
import type { Bit } from "./alter";
import cat from "./jfl13_cat.json";

export const J13_BITS: Record<string, Bit> = {
  cat: {
    capStyle: "stack",
    fadeOut: 0.3,
    hookEnd: 3.8,
    censor: true,
    endLine: "JUST FOR LAUGHS · 2013",
    length: 103.75,
    accent: "#4FFFB0",
    kicker: "I LOVE ANIMALS. REALLY.",
    hook: [{ text: "THE $3,000", kind: "white" }, { text: "DIABETIC CAT", kind: "lime" }, { text: "IN LOS ANGELES...", kind: "white" }],
    ...cat,
    video: "jackie/jfl2013/v_cat.mp4",
  },
};
