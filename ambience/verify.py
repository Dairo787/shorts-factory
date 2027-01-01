"""Check a finished long video against its parts.   python3 verify.py LONG.mp4 LOOP.mp4 MIX.wav
Length, every frame timestamp, every loop join (picture jump), sound clicks and gaps, sound and picture still together at the end, hidden repeats in the music."""
import sys, subprocess, json, math, numpy as np
F, L, A = sys.argv[1:4]; R = {}; SR = 48000
def pr(f, sel, ent): return subprocess.run(['ffprobe', '-v', 'error', '-select_streams', sel, '-show_entries', ent, '-of', 'csv=p=0', f], capture_output=True, text=True, check=True).stdout.split()
def grab(f, t, n, w=480, h=270): b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t):.6f}', '-i', f, '-frames:v', str(n), '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, np.uint8).reshape(-1, h, w).astype(np.float32)
def snd(f, t, d): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.6f}', '-i', f, '-t', f'{d}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
q = pr(F, 'v', 'stream=r_frame_rate,nb_frames,duration')[0].split(','); FPS = int(q[0].split('/')[0]); dv = float(q[1]); nf = int(q[2]); da = float(pr(F, 'a', 'stream=duration')[0]); nl = int(pr(L, 'v', 'stream=nb_frames')[0]); loop = nl / FPS; n = round(nf / nl)
R['video_s'], R['audio_s'], R['frames'], R['expected_frames'] = dv, da, nf, n * nl
p = np.sort(np.array([float(x.strip(',')) for x in pr(F, 'v', 'packet=pts_time')])); d = np.diff(p); R['timestamps'] = dict(count=len(p), first=p[0], last=round(p[-1], 4), step_min=round(float(d.min()), 5), step_max=round(float(d.max()), 5))
# picture: step between neighbouring frames at the joins, compared with the normal step inside the loop
norm = []
for t in np.linspace(loop * .1, loop * .9, 12): g = grab(L, t, 9); norm += [float(np.abs(g[i + 1] - g[i]).mean()) for i in range(len(g) - 1)]
js = list(range(1, n)); js = js if len(js) <= 24 else [js[int(i)] for i in np.linspace(0, len(js) - 1, 24)]; J = []; jm = []
for k in js:
    g = grab(F, k * loop - 4 / FPS + .001, 8); s = [float(np.abs(g[i + 1] - g[i]).mean()) for i in range(7)]; J.append(max(s[2:5])); m = np.abs(g[4] - g[3]); jm.append(float(np.percentile(m, 99.9)))
R['joins'] = dict(checked=len(js), normal_step_mean=round(np.mean(norm), 3), normal_step_max=round(max(norm), 3), join_step_mean=round(np.mean(J), 3), join_step_max=round(max(J), 3))
# the parts that were encoded again (first and last 8 s) and the copied parts show the same pictures as the loop
same = {}
for t in (5, 7.9, 8.1, loop - 1, T_ - 8.1 if (T_ := n * loop) else 0, T_ - 7.9): same[round(t, 1)] = round(float(np.abs(grab(F, t + .001, 1)[0] - grab(L, t % loop + .001, 1)[0]).mean()), 3)
R['difference_to_loop'] = same
# together at the end: the last part of the long file against loop picture and mix sound at the same clock time
T = n * loop; x, y = snd(F, T - 40, 20).mean(1), snd(A, T - 40, 20).mean(1); m = min(len(x), len(y)); c = np.fft.irfft(np.fft.rfft(x[:m], 2 * m) * np.conj(np.fft.rfft(y[:m], 2 * m))); k = int(np.argmax(c)); k = k - 2 * m if k > m else k; R['sound_offset_at_end_ms'] = round(k / SR * 1000, 3)
t = T - 30.5; a = grab(F, t + .001, 1)[0]; z = grab(L, t % loop - 5 / FPS + .001, 11); R['picture_offset_at_end_frames'] = int(np.argmin([np.abs(a - w).mean() for w in z])) - 5
# sound: gaps and clicks over the whole file
pop = []; gap = 0; lv = []; fe = []
P = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', F, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE); pos = 0; low = 1e9
while True:
    b = P.stdout.read(SR * 4 * 20)
    if len(b) < SR * 4: break
    w = np.frombuffer(b[:len(b) // 4 * 4], np.float32); r = np.sqrt((w[:len(w) // 2400 * 2400].reshape(-1, 2400) ** 2).mean(1)); lv.append(np.sqrt((w ** 2).mean()))
    if 12 < pos < T - 25: low = min(low, float(r.min()))
    e = np.abs(np.diff(w)); i = int(e.argmax()); pop.append((float(e[i]), round(pos + i / SR, 2)))
    for h in range(0, len(w) - SR + 1, SR // 2): s = np.abs(np.fft.rfft(w[h:h + SR] * np.hanning(SR)))[60:2100]; g = np.add.reduceat(s, np.unique(np.geomspace(1, 2030, 49).astype(int))); fe.append(np.log(g + 1e-3))
    pos += len(w) / SR
lv = 20 * np.log10(np.array(lv) + 1e-9); R['sound'] = dict(quietest_50ms_dB=round(20 * math.log10(low + 1e-9), 1), level_20s_min_dB=round(float(lv[1:-1].min()), 1), level_20s_max_dB=round(float(lv[1:-1].max()), 1), biggest_sample_steps=sorted(pop, reverse=True)[:5])
# hidden repeats: 20 s windows compared with every other moment
fe = np.array(fe, np.float32); fe -= fe.mean(1, keepdims=True); fe -= fe.mean(0); Wn = 40
if len(fe) > 400:
    st = np.arange(40, len(fe) - Wn - 40, max(20, len(fe) // 400)); M_ = np.stack([fe[s:s + Wn].ravel() for s in st]); M_ /= np.linalg.norm(M_, axis=1, keepdims=True); best = np.zeros(len(st)); at = np.zeros(len(st), int)
    for s in range(40, len(fe) - Wn): v = fe[s:s + Wn].ravel(); c = M_ @ (v / (np.linalg.norm(v) + 1e-9)); c[np.abs(st - s) < 80] = 0; u = c > best; best[u] = c[u]; at[u] = s
    i = int(best.argmax()); R['repeat_test'] = dict(note='1.0 = the same 20 seconds heard again', highest=round(float(best.max()), 3), typical=round(float(np.median(best)), 3), at_s=[float(st[i] / 2), float(at[i] / 2)])
R['ok'] = bool(nf == n * nl and len(p) == nf and abs(dv - da) < .05 and abs(d.max() - d.min()) < .0005 and max(J) < max(norm) * 1.5 and abs(R['sound_offset_at_end_ms']) < 30 and R['picture_offset_at_end_frames'] == 0 and max(same.values()) < 2 and R['sound']['quietest_50ms_dB'] > -60)
print(json.dumps(R, indent=1)); json.dump(R, open(F + '.check.json', 'w'), indent=1)
