# Reference 2e5882a2 — measured analysis (inner reel, 25 fps, 424x754 crop at 224,256)

Measured from frame strips and pixel measurements (yellow-mask bbox, sharpness, phase correlation, luma). Frame = 40 ms.

## Text design
- Hero: rounded geometric extra-bold, vertical gradient lemon (#fff35a) at top to deep gold (#f0b000) at bottom,
  darker gold 3D bottom edge (hard ~3 px offset) plus a soft warm glow. Width up to ~80 % of the frame.
- Small words: heavy white rounded bold (not light), about 1/3 of the hero's cap height, pinned to the hero's top corners
  (left word on the hero's left edge, right word on its right edge), tight leading.
- Titles on B-roll: condensed grotesque caps, white with a light top-to-bottom grey falloff; corner words in
  condensed semi-bold white; a short yellow marker dash next to the first corner word.

## Text motion
- Hero entry (11 entries measured, e.g. frames 389, 413, 470): frame 0 = faint ghost; frame 1 = horizontally
  motion-blurred word at ~1.07x scale; frame 2 = sharp. Scale settles 1.075 -> 1.0 over ~8 frames (ease-out).
  The plate does NOT move (phase correlation 0,0), so the movement is the text's own.
- Group settle: when the hero lands the whole group (small words too) dips ~2.5 % H over 2 frames, then floats up
  ~4 % H over ~6 frames (ease-out) and keeps drifting slowly.
- Small words: arrive just before the hero; quick fade/drop.
- Exit: hard cut (text gone in one frame), never an animated exit. The next frame is often a jump-zoom of the
  talking head (~1.2x) and there is a short beat with no text before the next group.
- Title letters (WORKING, frames 323-345): orb first, corner words drop in, then letters one by one ~2 frames apart,
  each dropping from above while fading 50 % -> 100 %; the title block slowly scales up while it builds.

## B-roll and cuts (luma / sharpness per frame)
- Into B-roll: hard cut (frames 61, 317). Some B-roll starts defocused and racks into focus over ~10 frames (352).
- Into a graphic cutaway: 1 bright blurred frame at the cut, then the new shot sharpens over ~4 frames (93).
- Back to the talking head: white flash peaking on the cut frame (luma 64 -> 185) and decaying over 3 frames (157).
- Bar cutaway: camera starts pushed in on the bar and pulls back over ~16 frames, ease-out.
- Graphic overlays on B-roll come 8-10 frames after the cut (swoosh first, then title).

## What we do differently (improvised for the watch clip)
- B-roll shows the real watches he names (Timex Weekender, Rolex Datejust / Submariner, Patek Philippe Nautilus 5711),
  as photo B-roll with slow push-in, instead of generic stock.
- Transitions follow the reference's grammar per cut type instead of one blur-punch everywhere.
- Jump-zooms only where a phrase ends on a long talking-head shot.
