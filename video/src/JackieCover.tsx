// Instagram cover for a Jackie-style bit: a close-up from the clip with the bit's hook title and
// one real caption line, laid out like the clip's own opening (see the "Dad advice" reel).
// All text sits inside the 3:4 grid crop (y 240-1680).
// Render with `npx remotion still <id>-cover out/<name>.png --frame=44`: the hook is fully typed
// and its blinking cursor is off.
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, staticFile } from "remotion";
import { Caption } from "./JackieDad";
import { ALL, Hook, f } from "./JackieBit";

// Composition id -> close-up time in the clip and the caption line shown (her words, from the clip).
const COVERS: Record<string, { at: number; line: string }> = {
  "Stay-goat": { at: 10.54, line: "THIS ONE IS A/*DOCUSERIES.*" }, // Jackie: docuseries line first, not "lutefisk is dumb"
  "Stay-wrap": { at: 24, line: "WHICH IS TURKISH FOR/*LIAR'S WRAP.*" },
  "JFL-brick": { at: 40.8, line: "\"WHAT AM I,/*SANTA?*\"" },
  "JFL-nine": { at: 36.2, line: "\"NOT NINE YEARS/*IN A ROW.*\"" },
  "JFL-stick": { at: 18.5, line: "WE'D GET YOU/A *STICK.*" },
  "Alter-speed2": { at: 40, line: "A *KNIFE*/FOR 10 YEARS." },
  "Alter-karen": { at: 23, line: "\"GET YOUR STUFF,/*KAREN.*\"" },
  "Alter-pepper": { at: 1.25, line: "I WHIPPED A/*BELL PEPPER* AT A KID" },
  "Alter-movie": { at: 50, line: "\"THAT'S A *MOVIE.*\"" },
};

const FRAME = 44;

const JackieCover: React.FC<{ id: string }> = ({ id }) => {
  const bit = ALL[id];
  const { at, line } = COVERS[id];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Starts early so the rendered frame (44) shows the clip at `at`. */}
      <OffthreadVideo src={staticFile(bit.video ?? `jackie/alter_${id.replace("Alter-", "")}.mp4`)} startFrom={f((bit.start ?? 0) + at) - FRAME} muted />
      <Hook bit={bit} />
      <Caption cap={{ t0: 0, t1: 100, text: line }} idx={0} rev={bit.censor} />
    </AbsoluteFill>
  );
};

export const JackieCoverStills: React.FC = () => (
  <>
    {Object.keys(COVERS).map((id) => (
      <Composition key={id} id={`${id}-cover`} component={JackieCover} durationInFrames={48} fps={24000 / 1001} width={1080} height={1920} defaultProps={{ id }} />
    ))}
  </>
);
