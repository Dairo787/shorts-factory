"""Is a recording usable as a background? python3 bedcheck.py OUT NAME...   voices (speech finder), bangs, steadiness, a picture of the sound."""
import sys, json, subprocess, numpy as np, sound
from faster_whisper import WhisperModel
import os
O = sys.argv[1]; M = WhisperModel('base', device='cpu', compute_type='int8'); R = {}
for k in sys.argv[2:]:
    x = sound.rec(k, 40, 15000, whole=True); p = os.path.expanduser(f'~/amb/{k}.mp3'); n = len(x) // sound.SR; r = 20 * np.log10(np.sqrt((x[:n * sound.SR].reshape(n, -1) ** 2).mean(1)) + 1e-9); m = float(np.median(r)); X = np.abs(np.fft.rfft(x[:sound.SR * 120].mean(1))) ** 2; f = np.fft.rfftfreq(min(len(x), sound.SR * 120), 1 / sound.SR); tot = X.sum()
    w16 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '1.5', '-t', '900', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout, np.float32); sg, _ = M.transcribe(w16, vad_filter=True, vad_parameters=dict(threshold=.35)); said = [[round(s.start), round(s.end), round(s.no_speech_prob, 2), s.text.strip()[:60]] for s in sg]
    R[k] = dict(seconds=n, median_dB=round(m, 1), p5_p95=[round(float(v - m), 1) for v in np.percentile(r, [5, 95])], loud_moments=[[int(i), round(float(r[i] - m), 1)] for i in np.argsort(-r)[:10]], bands={n_: round(float(X[(f >= a) & (f < b)].sum() / tot), 3) for n_, a, b in (('<100', 0, 100), ('100-400', 100, 400), ('400-2k', 400, 2000), ('2k+', 2000, 24000))}, speech=said, level_10s=[round(float(r[i:i + 10].mean() - m), 1) for i in range(0, n - 9, 10)])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-t', '900', '-i', p, '-lavfi', 'showspectrumpic=s=1700x260:legend=0:fscale=log:stop=12000', f'{O}/{k}.jpg'])
json.dump(R, open(O + '/beds.json', 'w'), indent=0); print(json.dumps(R))
