# Patricia Yeazell

Stand-up comic in NYC (Laughter Party regular), IG @patriciayeazell. Was in Yunnan, China in early
November. Updated 2026-11-17.

## Money

- **$25 per clip, flat.** Her deal (she said "Sure!" on 2026-11-17): we pull 4 bits from the sets
  already online, and **she only pays for the clips she posts**. No payment up front for this first batch.
- **2026-12-10: she paid for 1 clip (Pandemic Breakup, no changes).** The other 3 are in revision; she pays for each once done.
- **Revision 1 (2026-12-10), her notes, all applied:** neutral titles ("HE SENT ME FLOWERS", "GRANDPA'S GIFT"), neutral
  credits end card (name, handle, Laughter Party NYC) instead of the themed cards, sex-ed: "CUNNILINCTUS" (first one),
  CH.2 banner removed (it was in the glossary), "RIBBETING", "That's my TIME". Catcall: kept as much of "street" as exists;
  its end is under her own Zoom voice in the review video, so we asked her for the raw Laughter Party file.
- Renders now use `--public-dir=public_pat` (hard links to only her files) so the bundle is ~1 GB, not 15 GB.
- Free sample: "Christmas gifts" clip (2026-11-06, the caption fixed to "ninety"). She hadn't posted it yet on 2026-11-17.

## Order: 4 clips (sent on IG Wed 2026-11-18, nudged Sat 11-21, seen/active but no reply yet; she pays only for clips she posts)

1. **Breakup Bouquet**, one UNCUT take (~111 s) ending on "fumbled this breakup". Part 2 was dropped (user: too weak).
2. **Pandemic Breakup** (~89 s, new): "tainted love" + the mime class, one continuous take.
3. **My Ideal Catcall** (~60 s) from set 2 (Standup Analysis 15, `vzXcopPi96M`): only the coach's commentary removed (2 dissolves),
   one continuous camera that counters the coach's zoom frame by frame (`panel_map.json`, `panel_anim.json`).
4. **Grandpa's 1950s S*x-Ed Book**, one UNCUT take (~158 s, `sexed_full_src.mp4`).

Rules from the user's review: NO internal trims; captions/cards land on the exact word; captions under her face; smooth camera (hard cuts in the catcall); vulgar words starred
on screen (S*X, SL*T, T*TTIES, D*MN, P*SSES, ORG*SM, T*INT); a different ending per clip; storyboard before rendering.

## Style

Same look as the free gifts clip: Figtree captions (sentence case plain, FULL CAPS punchlines), yellow
`#FFD60A`, typed kicker + Anton hook, thin yellow line-art tags under the captions (3 s each), swinging
paper-tag end card with @PATRICIAYEAZELL. Locked crops, no colour grade, few SFX.

## Files

- Sources: `video/public/patricia/` (Laughter Party set in `laughter_party/`, set 2 audio in `analysis15/`,
  cut sources `gifts_src.mp4`, `breakup_src.mp4` = set 1:18-3:52).
- Code: `video/src/PatriciaGifts.tsx`, `video/src/PatriciaBreakup.tsx` (compositions `PatriciaBreakup`, `PatriciaTainted`,
  `PatriciaCatcall`, `PatriciaSexEd`; camera tracks from `src/patricia/make_track.py` -> `tracks.json`; stitched sources `catcall_src.mp4` / `sexed_src.mp4` with `*_edl.json` cut lists);
  captions in `video/src/patricia/` (`*_blocks.txt` -> `build_blocks.py` -> `*_captions.json`).
- Finished clips: `video/out/patricia/final/` ("Patricia Yeazell - Laughter Party - Breakup Bouquet Part 1/2", "Catcall",
  "Grandpa's Sex-Ed Book", each with a (phone) copy), gifts sample in `video/out/samples/patricia-yeazell/`.
- Research notes: her only clean set online is Laughter Party `S0Q-izOgYyY`; set 3 (`H9ySVSYwQfE`) had a silent crowd.

## Open words (for a listen)

- Breakup: "So I ask him why" (one model hears "asked").
- Catcall: "Damn, slut!" (YouTube censors the word; all models hear "slut"); "you've got THEM fat titties" ("them" vs "some").
- Sex-ed: "a woman's urine" (one model hears "women's").
- Sex-ed: she may say "that's my song" walking off (medium.en only); not captioned.
