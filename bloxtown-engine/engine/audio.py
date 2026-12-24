#!/usr/bin/env python3
"""BloxTown sound: the narration, the mandatory soundtrack "Numbers" by TEMPOREX (owner rule, 2026-12-10 and
2026-12-20) and recorded sound effects (owner rule, 2026-12-24). No ambiences. Effects are only the ones story.js asks for
with BT.cue(); the files are in bloxtown-engine/sfx/ (CC0, see sfx.json). The voice stays the loudest thing.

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
SFX_DIR = MUSIC_DIR.parent / 'sfx'
SFX_DB = -9.0      # default effect level: its loudest 0.1 s against the speaking voice
SFX_MAX_DB = -4.0  # an effect is never louder than this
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


def effects(cues, n, v_rms, v_peak):
    """Lay the story's cues on a silent track. Returns (track, report rows). An unknown name stops the render."""
    out = np.zeros(n, np.float32); rows = []; lib = json.loads((SFX_DIR / 'sfx.json').read_text()) if cues else {}
    for c in cues:
        if c['name'] not in lib: raise SystemExit(f"unknown sound effect {c['name']!r} (have: {', '.join(sorted(lib))})")
        x = load(SFX_DIR / lib[c['name']]['file'])[:, 0]; rate = float(c.get('rate', 1))
        if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x).astype(np.float32)
        if c.get('dur'): x = x[:int(c['dur'] * SR)].copy()
        fade = min(len(x), int(.03 * SR)); x[len(x) - fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        w = min(len(x), int(.1 * SR))
        loud = max(np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, len(x) - w + 1, max(1, w // 4)))
        db = min(float(c.get('db', SFX_DB)), SFX_MAX_DB)
        g = v_rms * 10 ** (db / 20) / (loud + 1e-9)
        g = min(g, .8 * v_peak / (np.abs(x).max() + 1e-9))   # a sharp click must not out-peak the voice
        i0 = int(round(c['t'] * SR)); x = x[:n - i0] * g; out[i0:i0 + len(x)] += x
        rows.append(dict(t=c['t'], name=c['name'], db_vs_voice=round(float(20 * np.log10(loud * g / v_rms)), 1)))
    return out, rows


def main():
    work, voice_p, out_p = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
    ev = json.loads((work / 'events.json').read_text()); dur = float(ev['dur']); n = int(dur * SR)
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
    fx, fx_rows = effects(ev.get('cues') or [], n, v_rms, np.abs(voice).max())
    mix = voice[:, None] + mus + fx[:, None]
    pk = np.abs(mix).max(); mix = mix / pk * .89 if pk > .89 else mix
    with wave.open(out_p, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    # measured: voice-over-song margin while speaking (per 0.4 s window), and the song's quietest 0.5 s window
    W = int(.4 * SR); vd, md = win_db(voice[:, None], W), win_db(mus, W); sp = vd > vd.max() - 30
    margin = (vd - md)[sp]
    rep = dict(music=f"{cfg.get('title')} by {cfg.get('artist')} ({cfg['file']}, loop {cfg.get('start_s', 0)}-{cfg.get('end_s', 'end')} s)", sfx_events=len(fx_rows), sfx=fx_rows, ambience=[],
               margin_median_db=round(float(np.median(margin)), 1), margin_p10_db=round(float(np.percentile(margin, 10)), 1),
               music_min_window_db=round(float(win_db(mus[int(SR):n - int(2 * SR)], SR // 2).min()), 1))
    (work / 'audio_report.json').write_text(json.dumps(rep, indent=1)); print(json.dumps(rep))
    if rep['margin_median_db'] < MIN_MARGIN:
        raise SystemExit(f"check failed: voice only {rep['margin_median_db']} dB over the song while speaking (min {MIN_MARGIN})")


if __name__ == '__main__':
    main()
