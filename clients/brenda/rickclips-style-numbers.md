# Rick's Clips style: measured numbers (Nov 23)

Source: tutorial "How to Make Viral Animated Shorts Using Claude" (Mr omi, youtube OtbLL6OBNE4) +
8 top Rick's Clips shorts measured frame by frame at 30 fps (`video/out/_ref/ricksclips/`, script `measure.py`,
contact sheets `*_sheet.jpg`, per-frame data `*_frames.json`, totals `summary.json`).
Shorts: VS1Z_Q-Klt8 (35M), 7xS87iActkU (31M), 0m6G8pDtzNs (19M), Mz72MuPgnGY (16M), eQR3pgMiUF0 (16M),
PL-Yro2meY4 (16M), GM9UKnZ6JFw (14M), QlDPMzGmYac (13M).

## Format
- 1080x1920, 30 fps, 39-65 s (6 of 8 are 59-65 s).
- Loudness -14 LUFS (all 8). Zero silences over 0.3 s. Voice + light music.

## Script
- First word at 0.1-0.5 s. Line 1 is a paradox/hook ("They buried a man alive with a bell tied to his finger").
- Build-up -> "You see," (7 of 8 use it) -> real reason -> one-line twist ending.
- ~3.5-4 words/s (subtitles show 3.1-3.4, they drop words).

## Camera (the main look)
- Hard cuts: median 2 per short (1-3; one has 9). Scenes change by camera travel or a dissolve, not cuts.
- Camera moving in ~93% of frames (still only 3-10%).
- Push-in in ~56% of moving frames, pull-out ~30%.
- One move lasts ~28 frames (0.9 s) median; long glides 3-7 s (86-223 frames). Slow in, slow out.

## Colour / light
- Saturation high: avg 126/255 (one at 162). Contrast (luma std) 46-56.
- No pure black: darkest 1% sits at luma ~20. No blown white: top 1% at ~228.
- Shadows purple/blue, avg shadow RGB ~ (39, 26, 47). Warm highlights.
- Lighting follows the story: warm day for set-up, deep night blue around the "you see" turn (about half the shorts).
- Background blurred (lens blur), character sharp.

## Look
- Flat 2D characters (simple round white heads, thin stick limbs, ~3.5 heads tall) lit and shadowed inside a
  3D world with black ink outlines on the geometry.
- Captions: ONE word at a time (sometimes 2), white heavy rounded sans, thin black outline + soft shadow,
  ~65 px tall at 1080 wide, centred at ~70% down the frame (y ~1350).
- Close-ups of objects (clock, cup, frog) to illustrate the noun being said.

## Brenda fit (open questions)
- Brenda is stand-up: her real pauses and audience laughs break "zero dead air". Keep her audio uncut (no-trims rule).
- Needs a 3D world (three.js in Remotion) = new build, not the current 2D Flow-drawing pipeline.

## Frame-by-frame watch (all 1,945 frames of VS1Z_Q-Klt8, 35M views; sheets in `out/_ref/ricksclips/sheets30/`)
- ~28 setups in 65 s = one every ~2.3 s. Each setup: slow push/drift 1.5-4 s, then a FAST move 8-12 frames
  (whip-pan, push into a close-up, crane up to a vista) or a 5-6 frame cross-dissolve (16 dissolves, 1 hard cut at f92).
- Pull-back reveals ~30 frames (cup in close-up -> emperor holding it). Long orbits 4-5 s around the main object.
- Characters barely move: expressions swap as single-frame cuts every 5-15 frames; small arm gestures; gags as
  extras (speed lines + sweat drop for shock, Zs for sleep, someone falls off a bench laughing).
- A noun gets its own object close-up (dragon head on "dragon's mouth", cup on "wine", pendulum).
- Light: warm day -> sunset pink -> deep night blue on "Then one night" -> orange morning -> warm explainer -> pink end.
- Caption changes on the exact word onset, stays until the next word; never blank between words.

Storyboard for Brenda: `video/out/brenda/storyboards/Brenda - Magician - Rick style storyboard.jpg`
(script `video/out/brenda/_work/rick_storyboard.py`), 25 shots, her audio uncut.
