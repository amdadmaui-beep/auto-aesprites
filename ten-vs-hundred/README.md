# "$10 vs $100 editor" reel — frame-by-frame rebuild

A rebuild of the reference reel (720×1280, 30 fps, 567 frames, 18.9 s). Every frame is a pure function of the frame number, `window.seek(t)` in `index.html`. All numbers below were measured from the reference. Frame indices are 0-based (t = n/30).

## Run

```bash
./stock_plates.sh && python3 mix.py     # licensed Mixkit footage + soundtrack into plates/ (gitignored)
node render.mjs                          # writes build/ten_vs_hundred.mp4 with plates/audio.wav
node render.mjs --pngall build/c         # writes PNG frames for compare.py
python3 compare.py build/c build/cmp 34 103 168 426   # mismatch per beat + ref|clone|diff sheets
```

`land_plate.py` reads the reference frames that were extracted to `../.reanimate/clip/ref/all/`.

## Footage and sound (licensed)

`./stock_plates.sh` downloads everything from Mixkit and cuts the plates, then `python3 mix.py` builds the soundtrack. Everything here is under the [Mixkit license](https://mixkit.co/license/): free for commercial use, no attribution required.

| slot | Mixkit clip |
|---|---|
| talking head, $100 card (A, E, landscape card, G) | #41272 "YouTuber vlogging in his studio", one continuous take: n0-29 = 0-1 s, n195-566 = 1-13.4 s |
| raw take, $10 card | #41289 "YouTuber recording himself" (vertical, mic in shot, flat grade) |
| UGC tiles | #42323 (opening 9:16 card), #42316, #50422, #42310, #42308, #49141 |
| fanned cards under VIDEOS | #42305, #42308, #42283 |
| "Scriptwriters" card | #41271 "Video blogger working on a script" (B&W) |
| "Video Editor" card | #41273 "YouTuber editing a video" (B&W) |
| music | #33 "Motivating Mornings" by Ahjay Stelino, starting 5.4 s in so its drop lands on the cut at 6.5 s |
| SFX | #1490, #1492, #1489 (whooshes), #3005, #2357, #2364 (pops) |

The mix is -14 LUFS. The stock clips have no speech, so the reel plays as captions over music; a voiceover can be dropped into `mix.py`.
The names are placeholders: "Alex" on the $100 label and "I'm Sam" in the captions.

`make_plates.sh` still cuts stand-in plates from the original reference, which was used to measure the timing (`render.mjs --baked 1`).

## Layout (static the whole time)

| element | box (x, y, w, h) | notes |
|---|---|---|
| page | 720×1280 | #E8E8E8 |
| "$10" pill | 121, 380, 81×34 | black, Inter 600 22 px |
| "Daniel" + "$100" pill | text ends at 444; pill 451, 256, 91×35 | Inter 600 25 px |
| $10 card | 72, 422, 260×450, r 18 | raw footage; only 161 px are visible |
| $100 card | 233, 300, 411×722, r 30 | #FAFAFA; all motion happens in here |

## Timeline

| frames | beat | what moves (measured) |
|---|---|---|
| 0–29 | talking head, "If you're / LOOKING FOR" | words pop in at n2, n4, n4, n7. Blur and shrink-to-white exit at n26–29 |
| 30–40 | the girl's 9:16 card (257×458) shrinks into its 106×110 tile | left edge anchored, keyframed per frame |
| 31–62 | 5 more tiles fan out clockwise around a ring | ring centre (214, 316) in card space, radius 113, slots ~60° apart, ease-out cubic over 31 frames |
| 45–95 | drift | scale 1 → 0.97 |
| 93–105 | collapse | the ring flattens (x 0.78, y 0.42) and rises 16 px; tiles scale to 0.8; ease-in cubic |
| 105–149 | eye + counter, 0M → 35M | enters at scale 1.5, grey and blurred, then snaps at n108. Values are keyframed. Slides left 28 px at n144–149 |
| 152–166 | "then you came to right place" types in | soft wipe edge; line slides left 44 px |
| 167–195 | zoomed line: grey "…you came to", black **right place**, orange ellipse | ellipse draws n167–172 from top, clockwise. Right edge pans 373 → 291 (decelerating). Rises 38 px at n185–195 |
| 195–338 | talking head + captions | "I'm Tristan" with corner marks, "and I take / PRIDE", "in producing / VIDEOS" with 3 fanned cards, "an astounding / RETURN" with the arc drawn at n283–297, "On investment" pill at n310–319 |
| 338–349 | full card → 323×152 landscape card | linear |
| 349–369 | height squash and stretch | 152 → 114 → 160 → 151, centre fixed |
| 420–435 | landscape card moves up; "Scriptwriters" card flips up from below | starts squashed in Y and wider in X, with overshoot |
| 451–466 | stack moves up; "Video Editor" card flips up the same way | |
| 476–493 | top card expands back to the full card | ease-in cubic |
| 493–566 | talking head, "to ensure / TOP QUALITY", "on time / DELIVERY" | |

## Result (last compare round, `evidence/`)

Mismatch is the share of pixels that differ from the reference by more than 40 grey levels, averaged over each beat.

| beat | mismatch |
|---|---|
| A intro caption | 0.88 % |
| B tile cluster | 3.35 % |
| C counter | 0.67 % |
| D right place | 0.78 % |
| E captions | 1.34 % |
| F landscape + stack | 2.30 % |
| G captions | 0.81 % |
| **all frames** | **1.67 %** |

Residuals:

- **B:** the tiles are stills, but in the reference each tile is a playing video that cuts between shots. The collapse at n100–104 also ends a little more to the left in the reference.
- **E/G:** the captions are drawn twice, once baked into the stand-in plate and once by the clone. They line up within a few px.
- **F:** while the card morphs (n338–349), the content is a frozen frame, because the reference shows a wider shot there that no plate holds.
- **A:** the small white swoosh doodle next to "FOR" (n10–27) is not rebuilt.
