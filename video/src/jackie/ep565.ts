// The Jackie and Laurie Show #565 ("Four Fig Newtons", YouTube f_GsPSlPg0w), two vertical clips.
// Cut with tools/podcast_cut.py --no-grade --swap (Jackie is on the right this episode; she stays
// the top panel). Captions from Whisper medium.en word timings of each cut, grouped by hand,
// checked with tools/caption_verify.py. Swears are starred in the captions only.
// Jackie asked for Laurie's podcasts page to be linked: it's on the end card.
import type { PodClip } from "./ep564";
import wifeCaps from "./ep565_wife.json";
import iceCaps from "./ep565_ice.json";
import launderCaps from "./ep565_launder.json";

const LINK = "LAURIEKILMARTIN.COM/PODCASTS";

// Source segments: 1629.80-1639.80 and 1650.24-1728.30 (drops "Very fun shows... late show").
const wife: PodClip = {
  id: "wife",
  ep: 565,
  link: LINK,
  length: 88.06,
  hook: [{ text: "ON HIS PHONE" }, { text: "MID-STORY", lime: true }, { text: "WITH AN EXCUSE..." }],
  hookEnd: 3.6,
  captions: wifeCaps.captions,
  spells: [],
  boxed: ["THE FLU"],
  punches: [],
  sfx: [],
};

// Replaced by "launder" below (the user's pick of the stronger clip); kept for reference.
// Source segments: 1026.20-1071.48, then 1992.56-2001.98 (16 minutes later, the same running gag).
const ice: PodClip = {
  id: "ice",
  ep: 565,
  link: LINK,
  length: 54.7,
  hook: [{ text: "LAURIE VS." }, { text: "JACKIE'S SNACKS", lime: true }],
  hookEnd: 3.4,
  captions: iceCaps.captions,
  spells: [],
  boxed: ["STORM OUT"],
  punches: [],
  sfx: [],
};

// Source segment: 697.90-758.58 ("But we were talking about..." to "Help us. Help us.").
const launder: PodClip = {
  id: "launder",
  ep: 565,
  link: LINK,
  length: 60.68,
  hook: [{ text: "WE MISS THE" }, { text: "MONEY LAUNDERING", lime: true }],
  hookEnd: 3.4,
  captions: launderCaps.captions,
  spells: [],
  boxed: ["WASHED"],
  punches: [],
  sfx: [],
};

export const EP565: Record<string, PodClip> = { wife, ice, launder };
