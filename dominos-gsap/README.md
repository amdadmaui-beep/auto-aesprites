# Domino's spec ad (AVE Studio), rebuilt on the reference's timeline

1280×720, 30 fps, 612 frames (20.4 s), −14 LUFS. An HTML composition (`index.html`, GSAP eases, `window.seek(t)` paints one frame), rendered with 4 motion-blur sub-frames per frame by `render.mjs`.

## Build
```bash
python3 -I align.py     # places each phrase of the Fish Audio voiceover at the reference's phrase start -> build/vo.wav, words.js
python3 -I mix.py       # voice + ducked Mixkit music + Mixkit SFX -> build/mix.wav
node render.mjs         # -> build/dominos.mp4   (node render.mjs --frames 30,90 --png dir for stills)
python3 cmp.py DIR OUT.png 0.3 0.9 ...   # reference | rebuild pairs (needs ../.reanimate/dominos/all frames)
```
`src/` (reference, voiceover, downloaded media) and `plates/` (cut images) are not committed.

## Timeline (from the reference)
| s | scene |
|---|---|
| 0–1.9 | dark teal light; "Craving to satisfy your taste buds?" — each new word streaks in raised and tinted, drops onto the line; camera pulls back; line streaks out |
| 1.9–2.4 | drooling emoji, typed "Crave no more with..", frame tilts away |
| 2.4–3.7 | white logo page: tile spins in, wordmark wipes, "PIZZA" |
| 3.7–6.1 | two pizzas spin in with the search bar, push-in, "World's largest & best pizza in Kenya" typed as the camera tracks the caret, whip |
| 6.1–8.6 | blue pill opens into the website card, zoom to nav, pan the hero, pull back |
| 8.6–12.9 | menu grid builds, camera pans the rows, whip, hand clicks ORDER NOW, diagonal wipe |
| 12.9–15.0 | "Tasty toppings that hit just right." in the same kinetic style, red tints |
| 15.0–16.45 | sides panel rises and zooms, list scrolls, flash to white |
| 16.45–19.75 | "Satisfaction is assured." written with a pen sparkle; "You can't say [tile] without saying…."; collapse to a line |
| 19.75–20.4 | AVE wordmark, grey flash |

## Sources and licenses
- Voiceover: Fish Audio "Sarah" (s3-pro), generated for this ad.
- Pizza photos: "Pepperoni Pizza" by Happy Tummy (Flickr, CC BY 2.0) and "pepperoni pizza" by Joelk75 (Flickr, CC BY 2.0), via Openverse.
- Mixkit (free license): food clips #10371, #18329, #30818, #1666, #29311 (side thumbnails); music #33 "Motivating Mornings" by Ahjay Stelino; SFX #1489, #1490, #1492, #2357, #2364, #3005.
- Domino's tile and website are drawn mockups for a spec ad, not affiliated with Domino's.
