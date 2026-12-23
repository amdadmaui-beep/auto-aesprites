# Project context for Claude

This repo has two independent parts:

1. **Aseprite auto-build** (repo root): `download.py` and `.github/workflows/auto-build.yml`
   build Aseprite for Windows x64 via GitHub Actions on every push to `main`.
   The root `.gitignore` ignores `src/`, `build/` and `*.txt` for that build.
2. **Video work** (`video/`): a Remotion project for making videos in code.

## New device or account

If the user says they're on a new device or account and asks to "set everything up",
follow `MIGRATION.md`: walk them through reinstalling the listed plugins, skills and
connectors, then the local setup steps. Check what's already installed before suggesting installs.

## Video setup

- Remotion lives in `video/`. Install with `npm i` in `video/` (a cloud SessionStart hook does this automatically).
- Preview: `npm run dev` in `video/`, then open http://localhost:3000.
  In a cloud session the user can't open localhost: render the video or screenshot Studio
  and send the file instead.
- Render: `npx remotion render <CompositionId> "out/<client>/final/<Client> - <set> - <title>.mp4"` (`video/out/` is git-ignored;
  layout and naming in `FOLDERS.md`: one folder per client/sample with final, older-versions, covers, storyboards, _work).
- `video/remotion.config.ts` points Remotion at the pre-installed Chromium when it exists
  (`/opt/pw-browsers/...`), because cloud sessions can't download Remotion's own browser.
  On a normal computer that path doesn't exist and Remotion downloads its browser as usual.
- `video/.gitignore` has `!src/` to undo the root `src/` ignore. Keep it.
- `ffmpeg`/`ffprobe` are available in cloud sessions for plain cuts, trims, joins and captions.
  Prefer them over Remotion for simple edits of real footage (cheaper, faster).

## Project map (read first, saves tokens)

- Where everything lives: `FOLDERS.md`.
- Client work: `clients/<name>/README.md` maps each client's price, open orders, rules, style skill, code and clips.
- Code: `graphify-out/GRAPH_REPORT.md` (built by the `graphify` skill, code only, local, no API cost).
  Ask it before opening many files: `graphify query "<question>"` or `graphify explain "<File.tsx>"`.
  After code changes run `graphify update .`. To see it: start the `graph` preview (`.claude/launch.json`,
  http://localhost:8765/graph.html); `graphify watch .` rebuilds it on every code save (needs
  `uv tool install graphifyy --with watchdog`). `.graphifyignore` keeps media, renders and third-party skills out.
  `graphify-out/` is git-ignored, so in a cloud session run `uv tool install graphifyy` then
  `graphify extract . --code-only && graphify cluster-only .` (about 10 s).

## Skills in this repo

`.claude/skills/` holds all the user's skills (64), so they load in any session on this repo.
See `.claude/skills/README.md` for sources and licenses. The repo is private; keep it private.
Plugins that need a service sign-in are listed in `MIGRATION.md`.
"Jackie style" / "Jackie editing style" means the `jackie-edit-style` skill: the user's signature
style for vertical stand-up clips.
"AVE brand" / anything about AVE Studio itself (promos, website, social posts, decks) follows the `ave-brand` skill:
Near Black #0B0B0A, Warm Off-White #F2F0EC, Acid Lime #C8FF2E (55/40/5), Satoshi + Geist Mono. Client clips keep their own styles.
"Brenda style" means the `brenda-edit-style` skill: animated stand-up clips with cartoon characters and motion cards.
"Spec ad style" / "Gemini style" means the `spec-ad-style` skill: 16:9 tech product spec ads built in code
(3D brand mark, chat UI, camera whips with motion blur, music-cut SFX), from the Gemini spec ad.
Every motion piece (promos, spec ads, intros, logo reveals, UI animation) follows the `smooth-motion` skill for easing and flow.

## Sound effects

`video/public/sfx/` has 62 named SFX in 8 packs, listed in `sfx-index.json`
(use with `staticFile("sfx/<pack>/<file>.wav")`). They're third-party sounds: avoid the
Mario/Sonic/Metal Gear ones in monetized work. `cine-sfx`, `ui-saas-sfx-2` and `motion-sfx`
were cut from free SFX-giveaway reels; `motion-sfx` entries with a `note` run into the next
sound, so prefer the other packs. Dork Forest clips use `typography-sfx` (their own sound).

## Music by content type

Pick the music from what the video is, never one default track (sources and licences: `real-sound` skill):
- Promo / ad / hype: punchy beat (115-130 BPM), the drop on the key line.
- Storytelling: soft and cinematic (piano, strings), builds slowly, lifts at the turn.
- Educational / explainer: light, steady groove that stays out of the voice's way.
- Emotional: sparse piano or strings, slow, room to breathe; no drums under the key line.
- Comedy / sass: playful and bouncy (plucks, claps); stop it dead for punchlines.
- Podcast clips: little or no music under talk; stings at the start and end only.

Promos and ads get a voiceover unless the user says otherwise (Fish TTS: quote with `dry_run` and get approval first).
Music sits under any voice and stops or dips on the line that matters.

## Working preferences

- The user works from the Claude app (desktop/web) and mostly in cloud sessions.
- They are cost-conscious (cloud usage, a $100 credit): keep edits to few round trips,
  ask for all changes in one brief, render locally for heavy jobs.
- Fish Audio (AI image/video/voice generation) bills separately: always estimate and get
  approval before generating.
- Keep explanations short and plain; the user isn't a developer by trade.
- Every captioned video follows the `caption-accuracy` skill: run `video/tools/caption_verify.py`, check
  highlighted words first and that every line makes sense (MOM, not BOMB), and list open words before delivery.
- Every edit follows the `ave-qa` skill: never cut off dialogue, captions or animations, and QA the
  exported file (not the timeline) before delivering. Say plainly which checks were not possible.
- Run long jobs (downloads, transcription, renders, encodes) through `video/tools/track.py --label "..." [--total SECONDS] -- <cmd>`
  so the user's progress-bar mod shows a live bar. Pass `--total` for ffmpeg and Whisper output.
- When something is blocked and you can't do it yourself (a missing file, font, login, network
  access, a setting), stop and tell the user exactly what to set up and how. Don't guess or fake it.

## Past projects (each on its own branch)

| Project | Branch | What's there |
|---|---|---|
| AVE Studio mascot promo (V1–V3) | `claude/practical-faraday-7a7049` | `ave-promo/`: film source, renders, VO; source footage is in the "AVE Studio Showcase" Google Drive folder (`ave-promo/tools/extract_clips.sh`) |
| Motion graphics showreel (25 s) | `claude/elegant-keller-nekcgv` | `showreel/`: code-driven film, synth score, `reel.mp4` |
| Shot Social reels | `claude/tender-clarke-32xjjk` | `video/src/ShotSocial.tsx`, `video/tools/shotsocial/` caption/cut tools |

To continue one, check out its branch. Don't merge these into `main` without asking.
