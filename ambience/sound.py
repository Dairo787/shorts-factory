"""Mix the music with the real fire and wind recordings, for any length, in small blocks (never the whole file in memory).
python3 sound.py MUSIC.wav OUT.wav [SEED] [SCENE]   recordings: CC0 from freesound.org, listed below."""
import sys, os, io, subprocess, urllib.request as u, math
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
# name: (freesound preview file, page). Every one is CC0. USE: the seconds of a recording that are free of voices and bangs (bedcheck.py finds them); no entry = all of it.
SRC = {'fire1': ('501/501417_10869493', 'https://freesound.org/people/visionear/sounds/501417/ (CC0)'), 'fire2': ('444/444127_1744434', 'https://freesound.org/people/lurpsis/sounds/444127/ (CC0)'), 'wind': ('797/797666_10938187', 'https://freesound.org/people/HenKonen/sounds/797666/ (CC0)'),
       'train1': ('788/788565_16902384', 'https://freesound.org/people/HT4891/sounds/788565/ (CC0)'), 'train2': ('467/467904_6492282', 'https://freesound.org/people/triadtravelogues/sounds/467904/ (CC0)'), 'train3': ('881/881068_14469752', 'https://freesound.org/people/kevinklang/sounds/881068/ (CC0)'),
       'rainglass1': ('845/845591_1118942', 'https://freesound.org/people/AderuMoro/sounds/845591/ (CC0)'), 'rainglass2': ('752/752101_2911101', 'https://freesound.org/people/fluctuating_frequency/sounds/752101/ (CC0)'), 'rainroof': ('845/845519_14079354', 'https://freesound.org/people/TSP-Talk/sounds/845519/ (CC0)')}
USE = {'train2': (0, 286)}      # train2 ends with a passing train
def rec(k, f0, f1, whole=False):
    p = os.path.expanduser(f'~/amb/{k}.mp3')
    if not os.path.exists(p): open(p, 'wb').write(u.urlopen(u.Request(f'https://cdn.freesound.org/previews/{SRC[k][0]}-hq.mp3', headers={'User-Agent': 'ambience-fetch/1.0'}), timeout=120).read())
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-t', '900', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()[int(1.5 * SR):-int(1.5 * SR)]
    if k in USE and not whole: x = x[int(USE[k][0] * SR):int(USE[k][1] * SR)]
    return sosfilt(butter(2, (f0, f1), 'band', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def level(x):       # the steady level, not the pops
    n = len(x) // (SR // 2); r = np.sqrt((x[:n * (SR // 2)].reshape(n, -1) ** 2).mean(1)); return float(np.median(r))
class bed:
    """Endless background sound: random parts of a long recording, each 25 to 70 s, cross-faded for 4 s."""
    def __init__(s, xs, db, seed): s.xs = [x / (level(x) + 1e-9) * 10 ** (db / 20) for x in xs]; s.r = np.random.default_rng(seed); s.F = 4 * SR; s.tail = np.zeros((s.F, 2), np.float32); s.buf = np.zeros((0, 2), np.float32); s.last = None
    def more(s):
        x = s.xs[s.r.integers(len(s.xs))]; n = int(s.r.uniform(25, 70) * SR); n = min(n, len(x) - 1)
        for _ in range(20):
            i = int(s.r.integers(0, len(x) - n))
            if s.last is None or abs(i - s.last) > 20 * SR: break
        s.last = i; c = x[i:i + n].copy(); w = np.sin(np.linspace(0, math.pi / 2, s.F, dtype=np.float32))[:, None]; c[:s.F] = c[:s.F] * w + s.tail; s.tail = c[-s.F:] * w[::-1]; s.buf = np.concatenate([s.buf, c[:-s.F]])
    def take(s, n):
        while len(s.buf) < n: s.more()
        o, s.buf = s.buf[:n], s.buf[n:]; return o
# the sounds of each place: (recordings, lowest and highest frequency, steady level in dB, how hard loud moments are held down)
SCENES = {'room': [(('fire1', 'fire2'), 80, 11000, -38, 22), (('wind',), 60, 2200, -44, 0)],
          'train': [(('train1', 'train2'), 45, 2600, -35, 16), (('rainglass1', 'rainglass2'), 250, 9000, -40, 20)]}
if __name__ == '__main__':
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1; B = [(bed([rec(k, lo, hi) for k in ks], db, seed + i), hold, butter(2, 5500, 'low', fs=SR, output='sos'), np.zeros((1, 2, 2))) for i, (ks, lo, hi, db, hold) in enumerate(SCENES[sys.argv[4] if len(sys.argv) > 4 else 'room'])]; pk = 0; n = 0
    with sf.SoundFile(sys.argv[1]) as m, sf.SoundFile(sys.argv[2], 'w', SR, 2, 'PCM_24') as o:
        T = len(m)
        while True:
            a = m.read(SR * 20, dtype='float32', always_2d=True)
            if not len(a): break
            b = np.zeros_like(a)
            for j, (src, hold, lp, zi) in enumerate(B):
                x = src.take(len(a))
                if hold: x, zi = sosfilt(lp, np.tanh(x * hold) / hold, axis=0, zi=zi); B[j] = (src, hold, lp, zi)      # snaps and bangs stay under about -27 dB: this is for sleeping
                b += x.astype(np.float32)
            t = (n + np.arange(len(a))) / SR; e = np.clip(t / 3, 0, 1) * np.clip((T / SR - t) / 6, 0, 1); x = a + b * e[:, None].astype(np.float32); o.write(x); pk = max(pk, float(np.abs(x).max())); n += len(a)
    print('mix', n / SR, 's, peak', round(20 * math.log10(pk), 1), 'dB')
