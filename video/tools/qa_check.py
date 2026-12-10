# AVE QA checks (see .claude/skills/ave-qa). Two modes:
#
#   Cut points, before rendering (source timeline):
#     python -I qa_check.py --cuts <source16k.wav> <words.json> <in-out> [<in-out> ...]
#   Each segment start must sit after the previous word has ended, each end before the next
#   word starts, in quiet audio. Prints PASS/FAIL per boundary and a safer suggested time.
#
#   Exported file, before delivering:
#     python -I qa_check.py <export.mp4> <captions.json> [--content-end SECONDS]
#   Re-transcribes the export's own audio (Whisper medium.en) and checks caption coverage,
#   caption wording, the ending, and loudness. Needs faster-whisper (run under `uv run --with`).
import json, re, subprocess, sys, tempfile, os, difflib, wave
import numpy as np

SR = 16000


def load_wav(path):
    w = wave.open(path)
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def rms(a, t0, t1):
    seg = a[max(0, int(t0 * SR)):max(0, int(t1 * SR))]
    return float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0


def check_cuts(wav, words_path, segs):
    a = load_wav(wav)
    words = json.load(open(words_path))
    speech = np.median([rms(a, w["s"], w["e"]) for w in words[:400]]) or 1e-6
    ok = True
    for a0, b0 in segs:
        for kind, t in (("start", a0), ("end", b0)):
            inside = [w for w in words if w["s"] - 0.02 < t < w["e"] + 0.02]
            before = max((w["e"] for w in words if w["e"] <= t + 0.02), default=None)
            after = min((w["s"] for w in words if w["s"] >= t - 0.02), default=None)
            level = rms(a, t - 0.04, t + 0.04) / speech
            if kind == "start":  # a clip that starts before the first word has nothing to clip
                margin = (t - before) if before is not None else 9.9
            else:
                margin = (after - t) if after is not None else 9.9
            bad = bool(inside) or margin < 0.12 or level > 0.35
            ok &= not bad
            if kind == "start":
                suggest = round((before + after) / 2, 2) if before and after and after - before > 0.3 else round((before or t) + 0.12, 2)
            else:
                suggest = round(min(after - 0.15, (before or t) + 0.35) if after else t, 2)
            print(f"{'FAIL' if bad else 'PASS'} {kind:5} {t:9.2f}  margin {margin:5.2f}s  level {level:4.2f}"
                  f"{'  inside: ' + ' '.join(w['w'] for w in inside) if inside else ''}"
                  f"{'  -> try ' + str(suggest) if bad else ''}")
    print("CUTS OK" if ok else "CUTS NEED FIXING")
    return ok


def norm_words(text):
    return re.findall(r"[a-z0-9$']+", text.lower().replace("-", " "))


def check_export(video, caps_path, content_end=None, model="medium.en"):
    from faster_whisper import WhisperModel
    caps = json.load(open(caps_path, encoding="utf-8"))
    if isinstance(caps, dict):  # make_captions.py output: {"captions": [...], "spells": [...]}
        caps = caps["captions"]
    tmp = os.path.join(tempfile.mkdtemp(), "a.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-ac", "1", "-ar", str(SR), tmp], check=True)
    a = load_wav(tmp)
    dur = len(a) / SR
    segs, _ = WhisperModel(model, device="cpu", compute_type="int8").transcribe(a, word_timestamps=True, beam_size=5)
    words = [{"w": w.word.strip(), "s": w.start, "e": w.end} for s in segs for w in s.words]
    problems = []
    # 1. every spoken word is on screen until it has been said
    for w in words:
        cap = next((c for c in caps if c["t0"] - 0.15 <= w["s"] < c["t1"]), None)
        if cap is None:
            problems.append(f"{w['s']:6.2f}s  '{w['w']}' is spoken with no caption up")
        elif w["e"] > cap["t1"] + 0.12 and not any(c["t0"] <= w["e"] <= c["t1"] + 0.12 for c in caps):
            problems.append(f"{w['s']:6.2f}s  caption leaves at {cap['t1']:.2f}s before '{w['w']}' ends ({w['e']:.2f}s)")
    # 2. caption wording vs what is actually said
    said = norm_words(" ".join(w["w"] for w in words))
    shown = norm_words(" ".join(c["text"].replace("*", "") for c in caps))
    sm = difflib.SequenceMatcher(a=said, b=shown, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op != "equal":
            problems.append(f"wording: said '{' '.join(said[i1:i2])}' / shown '{' '.join(shown[j1:j2])}'")
    # 3. ending
    last = words[-1] if words else None
    end_note = "no speech found"
    if last:
        tail = (content_end or dur) - last["e"]
        end_note = f"last word '{last['w']}' ends {last['e']:.2f}s; {tail:.2f}s of room before {'the outro' if content_end else 'the end'}"
        if tail < 0.5:
            problems.append(f"ending: only {tail:.2f}s after the last word")
    tail_level = rms(a, dur - 0.05, dur)
    # 4. loudness
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", video, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)
    P = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)
    print(f"file {video}  {dur:.2f}s")
    print(f"first word '{words[0]['w']}' at {words[0]['s']:.2f}s" if words else "no words")
    print(end_note)
    print(f"final 50 ms level {tail_level:.4f} ({'clean' if tail_level < 0.01 else 'NOT SILENT: check the ending'})")
    print(f"loudness {I[-1] if I else '?'} LUFS, true peak {P[-1] if P else '?'} dBFS")
    print(f"caption/speech word match {sm.ratio() * 100:.1f}%")
    for p in problems:
        print("  ISSUE", p)
    print("EXPORT OK" if not problems and tail_level < 0.01 else f"EXPORT HAS {len(problems)} ISSUE(S)")


if __name__ == "__main__":
    if sys.argv[1] == "--cuts":
        segs = [tuple(float(x) for x in s.split("-")) for s in sys.argv[4:]]
        sys.exit(0 if check_cuts(sys.argv[2], sys.argv[3], segs) else 1)
    ce = float(sys.argv[sys.argv.index("--content-end") + 1]) if "--content-end" in sys.argv else None
    # --model small.en: about 3x faster, for re-checks where only visuals or SFX changed.
    model = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "medium.en"
    check_export(sys.argv[1], sys.argv[2], ce, model)
