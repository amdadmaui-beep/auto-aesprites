"""Cut dead air out of a talking-head source: every pause longer than --min is shortened to --keep seconds.

usage: python tighten.py SOURCE OUT.mp4 MAP.json [--noise -30] [--min 0.2] [--keep 0.09]

Writes OUT.mp4 (video + audio, same fps) and MAP.json: {"keep": [[a, b], ...], "joins": [new times of each join]}.
`remap(t)` (below, also importable) maps an old source time to the tightened timeline; a time inside a removed
pause maps to the join. Joins are where the edit should hide the jump (alternate punch-in, B-roll, transition).
"""
import argparse, json, re, subprocess


def silences(src, noise, dmin):
    out = subprocess.run(["ffmpeg", "-nostats", "-i", src, "-vn", "-af", f"silencedetect=noise={noise}dB:d={dmin}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    return list(zip(st, en))


def remap(t, keep):
    acc = 0.0
    for a, b in keep:
        if t < a:
            return round(acc, 3)
        if t <= b:
            return round(acc + t - a, 3)
        acc += b - a
    return round(acc, 3)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out"); ap.add_argument("map")
    ap.add_argument("--noise", type=float, default=-30); ap.add_argument("--min", type=float, default=0.2)
    ap.add_argument("--keep", type=float, default=0.09)
    a = ap.parse_args()
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.src],
                               capture_output=True, text=True).stdout)
    keep, cur = [], 0.0
    for s, e in silences(a.src, a.noise, a.min):
        if s <= 0.01:  # leading silence: start just before the first word
            cur = max(0.0, e - a.keep / 2); continue
        keep.append([cur, s + a.keep / 2]); cur = e - a.keep / 2
    keep.append([cur, dur])
    keep = [[round(x, 3), round(y, 3)] for x, y in keep if y - x > 0.05]
    joins, acc = [], 0.0
    for x, y in keep[:-1]:
        acc += y - x; joins.append(round(acc, 3))
    parts = "".join(f"[0:v]trim={x}:{y},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={x}:{y},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={y - x - 0.012:.3f}:d=0.012[a{i}];"
                    for i, (x, y) in enumerate(keep))
    cat = "".join(f"[v{i}][a{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=1[v][a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.src, "-filter_complex", parts + cat, "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "pcm_s16le" if a.out.endswith(".mov") else "aac", "-b:a", "256k", a.out], check=True)
    json.dump({"keep": keep, "joins": joins, "old_duration": dur, "new_duration": round(acc + keep[-1][1] - keep[-1][0], 3)}, open(a.map, "w"), indent=1)
    print(f"{len(keep)} segments, {len(joins)} joins, {dur:.2f}s -> {acc + keep[-1][1] - keep[-1][0]:.2f}s")
