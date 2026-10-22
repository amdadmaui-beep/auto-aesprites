# Runs a command and reports its progress to ~/.claude/progress/<id>.json, which the
# progress-bar mod draws as a live bar above the Claude prompt. Output passes through.
# Usage: python -I track.py --label "Render clip 1" [--total SECONDS] -- <command ...>
# Understands: "45.3%" (yt-dlp, Remotion), "123/2118" (frame counters),
# ffmpeg "time=00:01:23.45" and Whisper "[ 12.34- 15.67]" lines (both need --total).
import argparse, json, os, re, subprocess, sys, time

DIR = os.path.join(os.path.expanduser("~"), ".claude", "progress")
PCT = re.compile(r"(\d{1,3}(?:\.\d+)?)%")
FRAC = re.compile(r"\b(\d+)\s*/\s*(\d+)\b")
FFTIME = re.compile(r"time=(\d+):(\d+):(\d+(?:\.\d+)?)")
SEGMENT = re.compile(r"^\[\s*[\d.]+-\s*([\d.]+)\]")

ap = argparse.ArgumentParser()
ap.add_argument("--label", required=True)
ap.add_argument("--id")
ap.add_argument("--total", type=float, help="media length in seconds, for time-based output")
ap.add_argument("cmd", nargs=argparse.REMAINDER)
a = ap.parse_args()
cmd = a.cmd[1:] if a.cmd[:1] == ["--"] else a.cmd
job_id = a.id or re.sub(r"[^a-z0-9]+", "-", a.label.lower()).strip("-")
os.makedirs(DIR, exist_ok=True)
path = os.path.join(DIR, f"{job_id}.json")
started = int(time.time() * 1000)
state = {"id": job_id, "label": a.label, "pct": None, "detail": "", "startedAt": started, "updatedAt": started, "state": "running"}
last_write = 0.0


def write(force=False):
    global last_write
    if not force and time.time() - last_write < 0.5:
        return
    state["updatedAt"] = int(time.time() * 1000)
    tmp = path + ".tmp"
    # Whole file or nothing, so the mod never reads half. On Windows the swap fails while
    # the mod has the file open, so retry briefly; a missed update never stops the job.
    for _ in range(5):
        try:
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(state, f)
            os.replace(tmp, path)
            last_write = time.time()
            return
        except OSError:
            time.sleep(0.05)


def read_progress(line):
    if a.total:
        m = FFTIME.search(line) or None
        if m:
            secs = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
            return 100 * secs / a.total, ""
        m = SEGMENT.match(line)
        if m:
            return 100 * float(m[1]) / a.total, ""
    m = PCT.search(line)
    if m and float(m[1]) <= 100:
        return float(m[1]), ""
    m = FRAC.search(line)
    if m and 0 < int(m[2]) and int(m[1]) <= int(m[2]):
        return 100 * int(m[1]) / int(m[2]), f"{m[1]}/{m[2]}"
    return None


write(force=True)
proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
buf = b""
while True:
    chunk = proc.stdout.read1(4096) if hasattr(proc.stdout, "read1") else proc.stdout.read(1)
    if not chunk:
        break
    sys.stdout.buffer.write(chunk)
    sys.stdout.flush()
    buf += chunk
    *lines, buf = re.split(rb"[\r\n]", buf)  # \r too: progress lines redraw in place
    for raw in lines:
        got = read_progress(raw.decode("utf-8", "replace"))
        if got:
            pct, detail = got
            state["pct"] = round(min(pct, 100.0), 1)
            state["detail"] = detail
            write()
code = proc.wait()
state["state"] = "done" if code == 0 else "failed"
if code == 0:
    state["pct"] = 100.0
write(force=True)
sys.exit(code)
