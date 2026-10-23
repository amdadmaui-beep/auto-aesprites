---
name: caption-accuracy
description: AVE Studio's mandatory caption accuracy check. Use for EVERY video with captions, subtitles or on-screen quotes (stand-up, podcast, reels, any client), before rendering finals and before delivering. A wrong word in a caption is a delivery failure, never "close enough".
---

# Caption accuracy: every word must be right

Background: a delivered Jackie & Laurie clip captioned "such a **BOMB** thing to say" in big
lime type; Jackie said "such a **MOM** thing to say". The transcript misheard a similar-sounding
word and nobody checked whether it made sense. The client caught it. That must not happen again.

## Rules

1. **Never trust one transcript.** Run `video/tools/caption_verify.py` (below): it transcribes
   the clip's own audio with several models/settings and lists every place they disagree with
   each other or with the captions.
2. **Highlighted words get checked first and hardest.** Anything in lime, enlarged, boxed, in the
   hook/title, or a punchline is what viewers read; it must be confirmed, not assumed.
3. **Check that it makes sense.** For each caption ask: does this phrase make sense *in this
   joke, from this person*? Watch for sound-alikes: mom/bomb, cub/cube, can/can't, could/can,
   cause/because, patties/pateys, names, numbers, slang. If a word is odd for the context,
   treat it as wrong until proven right.
4. **Proper nouns from real sources.** Names of people, places, shows, products: check the
   episode description, show notes, the speaker's own posts or the web. Never guess a spelling.
5. **Disagreement = unresolved.** If the transcripts disagree on a word and context doesn't
   settle it, it goes on the "needs a listen" list with its timestamp. Never pick one silently.
6. **Unresolved words block delivery.** Before sending anything to the client, list every
   unresolved word (timestamp, the options heard) and get the user to listen and decide.
   A highlighted word that is still uncertain must be resolved or un-highlighted.
7. Intentional changes (e.g. RUMMIKUB after it is spelled out) are recorded in the clip's
   data file comments so the checker's flags can be told apart from real errors.

## How to run it

```
uv run --with faster-whisper --with "numpy<2.1" python -I video/tools/caption_verify.py \
    <clip_audio.wav|export.mp4> <captions.json> [--prompt "names, terms"] [--offset SECONDS]
```

- Transcribes with `medium.en`, `large-v3`, and `medium.en` prompted with the names/terms
  you pass (people, show, products, the clip's own key words). Takes ~1-3 min per minute of
  audio on CPU; run it on the clip, not the whole episode.
- Prints every caption where any transcript disagrees, with the alternatives, and marks
  **HIGHLIGHTED** captions (lime/boxed) so those are checked first.
- Then apply rule 3 (does it make sense?) to every flagged line, fix what's clearly wrong,
  and list the rest for the user.

## Report to the user

State: how many captions were verified, what was corrected, and the exact list of words that
still need a human listen (or "none"). Never say captions are "verified" or "correct" if
the tool wasn't run or if open items remain.
