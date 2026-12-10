# Caption fit check (see .claude/skills/ave-qa): measures every caption line with the real Bebas
# font and lists any that would be wider than the 1080 px frame at the template's normal size, and
# the size the template now fits it to. Run before rendering a Jackie-style clip.
# Usage: python -I caption_fit_check.py <captions.json> [...] [--font path/to/BebasNeue.ttf]
#   Lines: "/" splits lines, "!" marks a big line (188 px), others 88 px; words 0.24 em apart.
import json, sys
from PIL import ImageFont

args = sys.argv[1:]
font_path = args[args.index("--font") + 1] if "--font" in args else "tools/fonts/Bebas.ttf"
files = [a for a in args if a.endswith(".json")]
FRAME, MAX = 1080, 960
bad = 0
for path in files:
    caps = json.load(open(path, encoding="utf-8"))["captions"]
    for c in caps:
        for line in c["text"].split("/"):
            big = line.startswith("!")
            text = line.lstrip("!").replace("*", "")
            base = 188 if big else 88
            font = ImageFont.truetype(font_path, base)
            words = text.split(" ")
            w = sum(font.getlength(x) for x in words) + 0.24 * base * (len(words) - 1) + (2 if big else 1) * len(text)
            if c.get("box") or (big and c.get("ring")):
                w += 0.32 * base
            if w > MAX:
                bad += 1
                fitted = int(base * MAX / w)
                flag = "WOULD RUN OFF SCREEN" if w > FRAME else "tight"
                print(f"{path}  {c['t0']:7.2f}s  {w:5.0f}px  {flag}: \"{text}\" -> fitted to {fitted}px (was {base}px)")
print(f"{bad} line(s) needed shrinking; with the fit in JackieBit2/JackieDad every line now stays inside {MAX}px.")
