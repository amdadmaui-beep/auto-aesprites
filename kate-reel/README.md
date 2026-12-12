# Kate Rubins reel — the "$10 vs $100" editing style on real, licensed footage

A 33.4 s reel (720×1280, 30 fps, −14 LUFS). It uses the editing style rebuilt in `../ten-vs-hundred`, applied to NASA astronaut Kate Rubins talking about doing science on the space station. Every animation is timed to her words.

## Build

```bash
python3 -I edl.py        # cuts her chosen lines out of the NASA video -> build/prog.mkv, beats.json
python3 words.py         # local faster-whisper word timestamps -> words.json
./plates.sh              # all footage plates (main_plate.py crops each shot inside its letterbox)
python3 -I mix.py        # her voice + ducked music + SFX -> plates/audio.wav
node render.mjs          # -> build/kate_reel.mp4
```

## How the content drives the edit

| program time | her line | beat in the style |
|---|---|---|
| 0–4.0 s | "So I'm gonna just lay my **nerd cards** out on the table." | on-camera hook, pop-in captions, punch-in, blur exit |
| 4.0–8.0 s | "…seeing all the new and different **experiments**." | tile ring made of six of her real experiments |
| 8.0–11.5 s | "There's about **200** experiments on any given mission." | flask counter lands on 200 as she says it; the label types her words |
| 11.5–14.9 s | "It's a **world-class laboratory** and it's an absolutely packed one." | typed line, then zoom cut, orange ellipse, "absolutely packed" |
| 14.9–21.4 s | "…give me **more experiments**… as **productive** as we possibly can." | big captions, fanned experiment cards, pulse on the repeat, arc + pill |
| 21.4–28.4 s | "…an entire **university campus**… shrinking it down to the size of the **space station**." | landscape card; "University campus" card flips up, shrinks on "shrinking it down"; "Space station" card flips up; expand |
| 28.4–33.4 s | "…you get to be all kinds of **scientists**." | closing big caption |

## Sources and licenses

- **NASA "Kate Rubins: Scientist in Space"** (jsc2021m000150, NASA Johnson Space Center). NASA media is not copyrighted. NASA's media guidelines still apply: don't use the NASA insignia or an astronaut's likeness to imply endorsement of a product. Use this reel as a demo.
- **Mixkit #4503** "Students walking on a university campus", **#33** "Motivating Mornings" by Ahjay Stelino, and SFX **#1489, #1490, #1492, #2357, #2364, #3005**. All are under the Mixkit free license: commercial use, no attribution required.
- Labels read "Before" (raw cut) and "After" (edited).
- Fonts: Inter Display (system), Anton (SIL Open Font License, via @fontsource/anton), Instrument Serif and JetBrains Mono (OFL, from the AVE brand kit).
