# Folder map (AVE Studio)

Where everything lives. Start here.

| I want... | Go to |
|---|---|
| A client's price, orders, rules and files | [clients/](clients/README.md): `jackie/`, `brenda/`, `patricia/` |
| Finished edits (videos) | `video/out/` (on this computer only, not in git) |
| Business plans, prospects, outreach posts | [business/](business/) |
| AVE Studio's own marketing context (sales skills read it) | [.claude/product-marketing.md](.claude/product-marketing.md) |
| Skills, grouped by job | [.claude/skills/README.md](.claude/skills/README.md) |
| Claude's rules for this project | [CLAUDE.md](CLAUDE.md) |
| Setting up a new computer or account | [MIGRATION.md](MIGRATION.md) |
| A map of the code | `graphify-out/GRAPH_REPORT.md` (see the `graphify` skill) |

## Finished edits: `video/out/`

```
video/out/
  jackie/        brenda/        debi/          <- clients
    final/            delivered versions
    older-versions/   earlier cuts and drafts
    covers/           cover images
    storyboards/      storyboards and colour tests
    _work/            stills, checks, render logs (safe to delete)
  samples/       free samples for prospects
    amish-patel/  battles/  evan-hull/  fat-cow/  patricia-yeazell/
  ave/           AVE Studio's own ads and reels (desk, line, screen, realtor, Fiverr gig, brand card)
  other/         non-AVE jobs (MasterRemit)
  _work/         shared scratch (hook mockups, spare SFX)
  _moves.csv     old name -> new name for the 2026-11-16 clean-up
```

File names: `<Client> - <set or show> - <title>.mp4`, plus `(phone)` for the small phone
version, `(cover)` for covers, and `(draft)` / `v1` for older cuts.
Example: `Jackie - JFL 2003 - Brick House.mp4`.

## Sources and code: `video/`

- `video/public/<client>/`: source footage, audio and transcripts. **Don't rename or move**: the
  code loads them by path.
- `video/src/`: one file per edit (`JackieBit2.tsx`, `BrendaJoke.tsx`, ...), client data in `video/src/<client>/`.
- `video/tools/`: the Python helpers (captions, reframing, QA). `video/tools/fonts/` holds Bebas for the caption fit check.
- `video/public/sfx/`: sound effects, listed in `sfx-index.json`.

## Context and memory

- `clients/<name>/README.md` is the repo copy of each client's context (works in cloud sessions too).
- Claude's private memory is on this computer at
  `C:\Users\Administrator\.claude\projects\C--Users-Administrator-auto-aesprites\memory\`
  (one fact per file, index in `MEMORY.md`). Claude reads and updates it itself; keep it there.

## Leave alone

- Repo root `download.py`, `requirements.txt`, `.github/`, `images/`, `README.md`, `LICENSE`: the Aseprite auto-build.
- `ave-outreach/`: an older separate copy of this project with its own git history. Out of date; not used.
- `.agents/`, `skills-lock.json`: written by the skills installer.
