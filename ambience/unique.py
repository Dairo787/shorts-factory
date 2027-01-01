"""Does any part of the long sound come back? python3 unique.py MIX OUT.json
Every 16 s piece is compared with every other moment (4 times a second). 1.0 = the same music, 0 = unrelated. Two controls show that the test can see a repeat."""
import sys, json, subprocess, numpy as np
SR, HZ, WIN, BANDS = 11025, 4, 64, 36
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
edges = np.round(4096 / SR * 110 * 2 ** (np.arange(BANDS + 1) / BANDS * 4.3)).astype(int)      # 110 to 2200 Hz: where the notes are
def feat(a):
    hop = SR / HZ; n = int((len(a) - 4096) / hop); w = np.hanning(4096).astype(np.float32); out = np.empty((n, BANDS), np.float32)
    for i in range(n): s = np.abs(np.fft.rfft(a[int(i * hop):int(i * hop) + 4096] * w)); out[i] = [s[a_:max(b_, a_ + 1)].max() for a_, b_ in zip(edges, edges[1:])]
    return np.log(out + 1e-3)
F = feat(x); MU, SD = F.mean(0), F.std(0) + 1e-6; F = (F - MU) / SD; N = len(F); nfft = 1 << int(np.ceil(np.log2(N + WIN)))
T = np.fft.rfft(F, nfft, axis=0); c1 = np.cumsum(np.vstack([np.zeros(BANDS), F]), 0); c2 = np.cumsum(np.r_[0, (F ** 2).sum(1)]); m = (c1[WIN:] - c1[:-WIN]).sum(1) / WIN / BANDS; e = np.sqrt(np.maximum(c2[WIN:] - c2[:-WIN] - WIN * BANDS * m ** 2, 1e-6))
def best(q, skip=None):
    q = q - q.mean(); r = np.fft.irfft((T * np.conj(np.fft.rfft(q, nfft, axis=0))).sum(1), nfft)[:N - WIN + 1] / e / np.sqrt((q ** 2).sum())
    if skip is None: return float(r.max())
    i = np.arange(len(r)); far = np.abs(i - skip) > 400 * HZ; near = (np.abs(i - skip) > 30 * HZ) & ~far      # another piece (they last 4 to 6 minutes) | a theme that returns inside the same piece
    return [(float(np.where(k, r, -1).max()), int(np.where(k, r, -1).argmax()) / HZ) if k.any() else (-1., 0.) for k in (far, near)]
R = [(best(F[i:i + WIN], i), i / HZ) for i in range(0, N - WIN, WIN)]; v, w = (np.array([r[0][k][0] for r in R]) for k in (0, 1)); top = sorted(((*r[0][0], r[1]) for r in R), reverse=True)[:5]
ctl = [best((feat(x[int((t + .11) * SR):int((t + 17.5) * SR)])[:WIN] - MU) / SD) for t in (60, 200)]      # the same music, started a little off the grid
res = dict(pieces_compared=len(R), other_piece_typical=round(float(np.median(v)), 3), other_piece_highest=round(float(v.max()), 3), theme_returns_inside_a_piece_highest=round(float(w.max()), 3), theme_returns_share=round(float((w > .8).mean()), 3), top=[dict(likeness=round(a, 3), at_s=c, like_s=b) for a, b, c in top], control_same_music=[round(c, 3) for c in ctl], ok=bool(v.max() < .8 and min(ctl) > .85))
print(json.dumps(res)); json.dump(res, open(sys.argv[2], 'w'), indent=1)
