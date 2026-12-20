# AVE Studio — working notes for Claude

## House editing style (approved — always use)
For any reel, talking-head or kinetic-caption edit, follow the **ave-kinetic-style** skill
(`.claude/skills/ave-kinetic-style/SKILL.md`): per-word entries as they're spoken, ease-out-with-settle in,
ease-in out, directional motion blur with shape-keeping glyphs, hero punch, continuous float and parallax,
word-by-word exits, captions never over the face (0 frames by `kinetic-reel/face_check.py`).
The approved motion constants are in `kinetic-reel/index.html` as of commit `8216ca5` (marked "APPROVED HOUSE STYLE" in the file).
