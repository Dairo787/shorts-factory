#!/usr/bin/env python3
"""BloxTown sound: the narration and the mandatory soundtrack "Numbers" by TEMPOREX (owner rule, 2026-12-10 and
2026-12-20). There are no sound effects and no ambiences: only the voice and the song.

    python3 bloxtown-engine/engine/audio.py <work dir> <voice.wav> <out.wav>

The song file is named in bloxtown-engine/music/music.json (supplied by the owner, never downloaded). Without it the
render stops with MISSING SOUNDTRACK. The mix follows roblox-town/tools/music.py: only the melody stretch start_s..end_s of the song
plays, looped (xfade_s crossfade) from the first to the last frame, sits BED_DB under the speech level and ducks DUCK_DB
more while the voice speaks. No fade in or out: the video is a whole number of bars (build.py) and its last bar blends
into the loop's own last bar, so a replay continues the melody from the start without a jump. make.sh normalises the loudness.
Writes <out.wav> (48 kHz stereo) and <work>/audio_report.json with measured levels.
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
MUSIC_DIR = Path(__file__).resolve().parents[1] / 'music'
BED_DB = -11.0   # song level relative to the speech level between sentences (owner 2026-12-20: "a tiny bit louder", was -14)
DUCK_DB = 6.0    # extra cut while the voice speaks
MIN_MARGIN = 12.0  # check: median voice-over-song margin while speaking (dB)


def load(path, ss=0.0, ch=1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{ss:.3f}', '-i', str(path), '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()


def song(dur):
    cfg = json.loads((MUSIC_DIR / 'music.json').read_text()); f = MUSIC_DIR / cfg['file']
    if not f.exists():
        raise SystemExit(f'MISSING SOUNDTRACK: {f} (mandatory for every BloxTown video; see bloxtown-engine/music/music.json)')
    # loop only the melody: start_s..end_s is a melody-only stretch (no singing, no whistling), cut on the beat
    ss = float(cfg.get('start_s', 0)); track = load(f, ss, ch=2)
    if cfg.get('end_s'): track = track[:int((float(cfg['end_s']) - ss) * SR)]
    out = track; xf = int(float(cfg.get('xfade_s', 2)) * SR)
    while len(out) < dur * SR:
        assert len(track) > 2 * xf + SR, 'music loop too short'
        ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
        out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + track[:xf] * ramp, track[xf:]])
    out = out[:int(dur * SR)].copy()
    # seam for the replay: the video's last bar blends into the loop's last bar, which flows straight into the loop's start
    bar = len(track) // int(cfg.get('bars', 8)); n = len(out)
    if (n % len(track)) and n > bar:
        ramp = np.linspace(0, 1, bar, dtype=np.float32)[:, None]
        out[-bar:] = out[-bar:] * (1 - ramp) + track[-bar:] * ramp
    return out, cfg


def win_db(x, w):
    n = len(x) // w
    return 10 * np.log10((x[:n * w].reshape(n, w, -1) ** 2).mean(axis=(1, 2)) + 1e-12)


def main():
    work, voice_p, out_p = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
    dur = float(json.loads((work / 'events.json').read_text())['dur']); n = int(dur * SR)
    voice = load(voice_p)[:n, 0]; voice = np.pad(voice, (0, n - len(voice)))
    mus, cfg = song(dur)
    # speaking mask: 20 ms energy above -40 dB of the voice peak, held 150 ms, ramped 60 ms so the duck never clicks
    w = int(.02 * SR); e = win_db(voice[:, None], w); talk = e > e.max() - 40
    hold = int(.15 / .02); talk = np.convolve(talk.astype(float), np.ones(2 * hold + 1), 'same') > 0
    g_win = np.where(talk, 10 ** (-DUCK_DB / 20), 1.0); g_win = np.convolve(g_win, np.ones(3) / 3, 'same')
    gain = np.interp(np.arange(n), np.arange(len(g_win)) * w + w / 2, g_win).astype(np.float32)
    tm = np.repeat(talk, w); v_rms = np.sqrt(np.mean(voice[:len(tm)][tm] ** 2)) + 1e-9
    m_rms = np.sqrt(np.mean(mus[int(2 * SR):int((dur - 2) * SR)] ** 2)) + 1e-9
    mus *= (v_rms * 10 ** (BED_DB / 20) / m_rms) * gain[:, None]
    mix = voice[:, None] + mus
    pk = np.abs(mix).max(); mix = mix / pk * .89 if pk > .89 else mix
    with wave.open(out_p, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    # measured: voice-over-song margin while speaking (per 0.4 s window), and the song's quietest 0.5 s window
    W = int(.4 * SR); vd, md = win_db(voice[:, None], W), win_db(mus, W); sp = vd > vd.max() - 30
    margin = (vd - md)[sp]
    rep = dict(music=f"{cfg.get('title')} by {cfg.get('artist')} ({cfg['file']}, loop {cfg.get('start_s', 0)}-{cfg.get('end_s', 'end')} s)", sfx_events=0, ambience=[],
               margin_median_db=round(float(np.median(margin)), 1), margin_p10_db=round(float(np.percentile(margin, 10)), 1),
               music_min_window_db=round(float(win_db(mus[int(SR):n - int(2 * SR)], SR // 2).min()), 1))
    (work / 'audio_report.json').write_text(json.dumps(rep, indent=1)); print(json.dumps(rep))
    if rep['margin_median_db'] < MIN_MARGIN:
        raise SystemExit(f"check failed: voice only {rep['margin_median_db']} dB over the song while speaking (min {MIN_MARGIN})")


if __name__ == '__main__':
    main()
