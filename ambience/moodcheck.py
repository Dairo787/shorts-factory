"""Do two pieces of music sound different? Numbers for one: python3 moodcheck.py MUSIC OUT.json NAME
notes a minute, pulse (strength and speed of the beat), brightness, minor or major, low / middle / high share, steadiness"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import stft, find_peaks, resample_poly
x, sr = sf.read(sys.argv[1], dtype='float32', always_2d=True); x = resample_poly(x.mean(1), 1, 3); sr //= 3; f, t, Z = stft(x, sr, nperseg=4096, noverlap=4096 - 320); A = np.abs(Z); P = A ** 2; L = np.log1p(200 * A); fl = np.maximum(np.diff(L, axis=1), 0)[(f > 60) & (f < 4000)].mean(0); fl -= np.convolve(fl, np.ones(101) / 101, 'same'); hop = 320 / sr
pk, _ = find_peaks(fl, height=fl.std() * 1.1, distance=int(.11 / hop)); ac = np.correlate(fl, fl, 'full')[len(fl) - 1:] if len(fl) < 40000 else np.fft.irfft(np.abs(np.fft.rfft(fl, 1 << 17)) ** 2); ac = ac / ac[0]; lo, hi = int(60 / 110 / hop), int(60 / 42 / hop); b = lo + int(np.argmax(ac[lo:hi])); tot = P.sum(); s = lambda a, c: round(float(P[(f >= a) & (f < c)].sum() / tot), 3)
ch = np.zeros(12); m = (f > 110) & (f < 2000); pc = np.round(69 + 12 * np.log2(f[m] / 440)).astype(int) % 12
maj, mn = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]), np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]); mi = []; k = int(60 / hop)
for i in range(0, A.shape[1] - k, k):
    c = np.bincount(pc, A[m][:, i:i + k].sum(1), 12); r = [max(np.corrcoef(c, np.roll(q, j))[0, 1] for j in range(12)) for q in (maj, mn)]; mi.append(r[1] > r[0])
r = dict(name=sys.argv[3], notes_a_minute=round(len(pk) / (len(x) / sr / 60), 1), beat_bpm=round(60 / (b * hop), 1), beat_strength=round(float(ac[b]), 3), brightness_hz=round(float((f[:, None] * P).sum() / tot)), minor_share=round(float(np.mean(mi)), 2), low_60_150=s(60, 150), mid_150_600=s(150, 600), high_600up=s(600, 8000)); print(json.dumps(r)); json.dump(r, open(sys.argv[2], 'w'))
