---
name: brenda-edit-style
description: The "Brenda" editing style for animated vertical stand-up clips, taken from the paid Brenda Pontiff "My Joke, My Choice" clip (Asheville Comedy Festival). Use whenever the user says "Brenda style", "Brenda editing style", "edit it like Brenda", or asks for an animated 9:16 stand-up clip with cartoon characters and motion cards, not just captions. For a captions-only clip in this style, use the "Bonus" variant below.
---

# Brenda editing style

The reference is the paid $50 clip for Brenda Pontiff (first animated client clip), built in code:
- `video/src/BrendaJoke.tsx` (composition `BrendaJoke`): the full animated style.
- `video/src/BrendaBonus.tsx` (composition `BrendaBonus`, `captions="stack"`): the captions-only variant.
- Exports: `video/out/brenda/final/Brenda - Asheville - My Joke My Choice.mp4` and
  `video/out/brenda/final/Brenda - Asheville - Colonoscopist (bonus).mp4`.

Start from those files ("don't start from scratch"): `BrendaKit` exports the caption, title and
colour pieces so a new clip can reuse them.

In one line: **the joke comes first. Big Tyrrell-style stacked captions with a lime accent, one
unique hand-drawn treatment per punchline, cartoon characters drawn in code that act out the bit,
and small motion cards for the setup, all in a purple and lime palette.**

It mixes the Debi, Jackie, Evan and Tyrrell styles but must not copy Debi's lime box or a straight underline.

## Format

- 1080x1920, 30 fps, H.264. One complete bit, from the first setup line to the laugh after the final tag
  (about 100 s for Brenda). Never cut dialogue (follow `ave-qa`).
- After rendering, master with a two-pass loudnorm (-14 LUFS, TP -1.5, LRA 11), AAC 320k with faststart.
  Also make a phone preview under 30 MB.
- **No colour grade.** Keep the source colours and keep the picture sharp.
- Fade the audio out before the next bit starts (`AUDIO_OUT`, then an ffmpeg afade).

## Framing

- Use a locked wide festival camera, cropped in CSS (no reframing tool, no face chasing). There are
  two fixed crops, a wide one (W) and a punch-in medium (M), and both keep the festival logo above her.
- Make hard cuts only in pauses or on laughs. There are no zoom transitions.
- End card: a blurred freeze of the plate, re-cropped so she's **centred** behind the text.

## Captions

- Tyrrell-style stack: **ALL CAPS Anton**, off-white (`OFF`), soft shadow, centred over the chest.
  Words land as they are said.
- The captions come from a blocks file (`src/brenda/blocks.txt`) aligned to Whisper words by
  `src/brenda/build_blocks.py`:
  - `# ` marks a big line.
  - `* ` marks a lime key line.
  - `! ` marks a punch line.
  - `##` marks a comment.
  - Add any word Whisper missed as an EXTRA. Use a lead of about 0.3 s if captions start late after pauses.
- **Key lines**: lime text with a hand-drawn lime **squiggle** that wipes on left to right, with a
  second faint stroke under it. Never use a box or a straight underline.
- **Punch lines get one treatment each, never repeated in a clip:**
  - Marker circle drawn around the line ("KILL TWO BIRDS.").
  - Rough lime rubber stamp ("ABSORPTION.").
  - Glitter type: title-case CaveatBrush with a shimmer ("Absorptions.").
  - Rally placard in PermanentMarker ("MY CHOICE.").
- **Censoring**: replace one vowel with a **lime asterisk** (`B*TTHOLE`) and mark it INTENTIONAL in the blocks file.
- The client's wording rules win: Brenda had every "abortion" captioned "ABSORPTION" with the audio
  unchanged. Follow `caption-accuracy` and list open words before delivery.

## Hook (first ~3 s)

- Use the typed hook, made **big**: a small letter-spaced kicker (NAME / FESTIVAL), then a two-line title
  at about 140 px with the first line off-white and the payoff line lime (`AUNT OF` / `THE YEAR`), plus a lime
  two-stroke swoosh. Place it top-left.
- No icons, emoji, trophies or purple brush swashes (the user dislikes the "blue line").

## Cartoon characters (drawn in SVG, no Fish credits, no copyrighted characters)

Each one acts out an exact line, arrives on the setup and leaves after the laugh. Characters never cover
her face on a punchline: move them to her waist or legs (the fairy flies a figure-8 in front of her body).
Brenda's set had:
- Two angry crows glaring down, with grawlix, on "kill two birds". These are original crows, not Angry Birds.
- A fairy auntie (an original design, not Disney) who orbits and blesses her with sparkles.
- A row of cartoon protesters at the bottom. Their signs carry the client's exact wording, and they arrive after the final tag.

## Motion cards (setup illustrations, one every 10–20 s)

Use one shared `Card` shell: dark purple gradient, a lime pill tag, a tape strip, a spring in, a gentle
float, and a tuck out. There's no offset shadow. Each card illustrates the line being said:
- A route map with a dotted trail and a car.
- A receipt feeding out of a till, with a "WORTH IT?" stamp.
- A salt shaker seasoning a mic.
- An advice bubble with an x1→x2 counter.
- A sprout growing into a flower ("FULL-BLOWN BIT").

## Sound effects

Use library SFX (`video/public/sfx`), placed quietly (0.04–0.16) on the animation's own beats:
- Whooshes when cards and characters enter.
- Pops and clicks for items.
- A bass hit on a stamp.
- Sparkles for the fairy.
- A whoosh into the end card.

**Never put an SFX on a lime or punch word.** Check the cue times against the word timings in code
before rendering. There's no music bed under the talking.

## End card (~2.4 s)

Use the blurred freeze with her centred, a marker-font tagline (the clip's title line, e.g. "My Joke My
Choice"), the performer's NAME slammed at about 158 px with a lime wave underline, and a small
"LIVE AT THE <FESTIVAL>" line. **No AVE watermark or credit.**

## Variant: Bonus (captions only)

This is for a free or complimentary clip. Use the same stack captions, squiggles, punch treatments, typed hook
and end card, with **no** characters or motion cards. Use SFX only on the hook and the end card.
The user rejected an "editorial" serif caption style for this; keep the stack.

## Before delivery

- Joke first: check that no animation, card or SFX steps on a setup or punchline. If one does, cut it back.
- Run `ave-qa` on the exported file, `caption_verify.py`, and `qa_check.py`.
- Check the client's email criteria item by item.
