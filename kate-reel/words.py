# Word timestamps for build/prog16k.wav with faster-whisper (local, CPU) -> words.json [{w, s, e}] in program seconds.
import json, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','build/prog16k.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,np.float32), word_timestamps=True, beam_size=5, vad_filter=False)
W = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
json.dump(W, open('words.json', 'w'), indent=0)
print(' '.join(f"{x['w']}@{x['s']:.2f}" for x in W))
