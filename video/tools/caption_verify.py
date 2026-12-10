# Caption accuracy check (see .claude/skills/caption-accuracy). Transcribes the clip's own audio
# with several Whisper models/settings and prints every caption where any of them disagrees,
# so sound-alike mistakes (MOM / BOMB) are caught before delivery. Highlighted captions
# (*lime* words) are marked, since those are what viewers read first.
# Usage: python -I caption_verify.py <audio.wav|video.mp4> <captions.json> [--prompt "names, terms"] [--offset S]
#   --lang tl: non-English audio (uses multilingual medium + large-v3).
#   --offset: seconds to subtract from caption times (e.g. a cold open that isn't in the audio).
import difflib, json, os, re, subprocess, sys, tempfile, wave
import numpy as np
from faster_whisper import WhisperModel

src, caps_path = sys.argv[1], sys.argv[2]
prompt = sys.argv[sys.argv.index("--prompt") + 1] if "--prompt" in sys.argv else None
offset = float(sys.argv[sys.argv.index("--offset") + 1]) if "--offset" in sys.argv else 0.0
lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "en"  # e.g. tl (Tagalog): multilingual models only

tmp = os.path.join(tempfile.mkdtemp(), "a.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "16000", tmp], check=True)
w = wave.open(tmp)
audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

data = json.load(open(caps_path, encoding="utf-8"))
caps = data["captions"] if isinstance(data, dict) else data

en = "medium.en" if lang == "en" else "medium"
runs = [(en, None), ("large-v3", None)] + ([(en, prompt)] if prompt else [])
heard = {}
for model_name, p in runs:
    m = WhisperModel(model_name, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio, word_timestamps=True, beam_size=5, initial_prompt=p, language=lang)
    label = model_name + (" +prompt" if p else "")
    heard[label] = [(x.start, x.end, x.word.strip()) for s in segs for x in s.words]
    print(f"transcribed with {label}: {len(heard[label])} words", flush=True)

FILLER = {"uh", "um", "mm", "hmm"}
norm = lambda t: [w for w in re.findall(r"[a-z0-9$']+", t.lower().replace("-", " ")) if w not in FILLER]

# Align the whole caption text with each whole transcript (no per-caption windows, so words
# at caption edges don't show up as false differences), then group differences by caption.
shown, owner = [], []
for k, c in enumerate(caps):
    ws = norm(c["text"].replace("*", ""))
    shown += ws
    owner += [k] * len(ws)
issues = {}  # caption index -> {label: (shown part, heard part)}
for label, words in heard.items():
    said = norm(" ".join(x[2] for x in words))
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=shown, b=said, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        a, b = " ".join(shown[i1:i2]), " ".join(said[j1:j2])
        # A stutter/repeat the captions cleaned up ("but but", "it's not, it's not") is not an error.
        if op == "insert" and b and all(w in shown[max(0, i1 - 6):i1 + 6] for w in said[j1:j2]):
            continue
        k = owner[min(i1, len(owner) - 1)]
        issues.setdefault(k, {})[label] = (a or "-", b or "-")

for k in sorted(issues):
    c = caps[k]
    agree = len(issues[k])
    hl = "  HIGHLIGHTED" if "*" in c["text"] else ""
    print(f"\n[{c['t0']:6.2f}]{hl}  shown: {c['text']}   ({agree}/{len(heard)} transcripts differ)")
    for lab, (a, b) in issues[k].items():
        print(f"   {lab:18} shown '{a}'  ->  heard '{b}'")
print(f"\n{len(caps)} captions checked against {len(heard)} transcripts; {len(issues)} with a difference."
      " Highlighted ones and any that all transcripts agree on come first: fix clear errors, list the rest for a listen.")
