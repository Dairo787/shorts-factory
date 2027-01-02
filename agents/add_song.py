#!/usr/bin/env python3
"""Put the owner's song into a finished Glow of Wealth / WireFocus video (owner 2026-12-26). Standard library + ffmpeg.

    python3 agents/add_song.py <style> <slug> <video.mp4> <songs dir>    # rewrites the video in place
    python3 agents/add_song.py selftest

Songs: the private Dairo787/shorts-factory-assets, songs/<wirefocus|glow-of-wealth>/<id>.m4a. A channel uses only its own.
The writer chooses in <video folder>/song.txt: line 1 the song id. For two-faced, where the beat drop lands:
WireFocus "line: N" (the script line, spoken 3 to 10 s in), Glow of Wealth "drop: S" (seconds, when the figure gets serious).
Without song.txt the song is picked from the slug.
A song is never looped (owner 2027-01-02): if it ends before the video does, no song is added, exit code 3, and render.yml
leaves that video out and tells the owner, who finds a longer version.
Glow songs with a beat drop: two-faced and solitude (solitude: drop 3 to 7.5 s only).
WireFocus: the song plays under the voice (2 LU below it after the drop, otherwise 3). Glow of Wealth (no voice): the song
replaces the sound at -14 LUFS. Songs play from their start, except two-faced, which starts so that the drop hits on time.
A Glow story that names two-faced without a usable drop time gets another song and a warning.
"""
from __future__ import annotations
import hashlib, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# style -> (video folder, songs folder)
CHANNELS = {'dan-koe': ('night-parable/stories', 'glow-of-wealth'), 'minimalistic-graphics': ('wirefocus', 'wirefocus')}
DROP = {'two-faced': 51.87, 'solitude': 16.81}   # seconds into the song
MIN_START = {'solitude': 9.3}        # before this the intro is too quiet to open a video (owner 2027-01-02)
STORY_DROP_MAX = 25                  # latest beat drop in a Glow video (owner 2026-12-26)
NEEDS_A_REASON = {'discipline'}      # only when the writer asks: it is for physical discipline scenes (owner)


def pick(choice_text, slug, songs):
    """-> (song id, wanted script line or None, wanted drop second or None)."""
    lines = [l.strip() for l in (choice_text or '').splitlines() if l.strip()]
    if lines:
        if lines[0] not in songs: sys.exit(f'song.txt names {lines[0]!r}; this channel has: {", ".join(songs)}')
        get = lambda key: next((float(m.group(1)) for l in lines[1:] if (m := re.fullmatch(key + r':\s*([\d.]+)', l))), None)
        n = get('line')
        return lines[0], int(n) if n else None, get('drop')
    pool = [s for s in songs if s not in NEEDS_A_REASON]
    return pool[int(hashlib.sha1(slug.encode()).hexdigest(), 16) % len(pool)], None, None


def drop_moment(starts, wanted=None):
    """When the beat drop should hit: the wanted line if it is 3-10 s in, else the line starting nearest 7 s."""
    if wanted and 1 <= wanted <= len(starts) and 3 <= starts[wanted - 1] <= 10: return starts[wanted - 1]
    near = [s for s in starts if 3 <= s <= 10]
    return min(near, key=lambda s: abs(s - 7)) if near else 6.0


def latest_drop(name):
    """Latest second a Glow video may place this song's drop without starting in its quiet intro."""
    return min(STORY_DROP_MAX, DROP[name] - MIN_START.get(name, 0))


def story_drop_ok(drop, dur, name='two-faced'):
    """A Glow story's beat drop: 3 s to latest_drop(), and at least 4 s before the end."""
    return drop is not None and 3 <= drop <= min(dur - 4, latest_drop(name))


def ff(*a):
    r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-y', *map(str, a)], capture_output=True, text=True)
    if r.returncode: sys.exit(f'ffmpeg failed: {r.stderr[-600:]}')
    return r.stderr


def lufs(path, start=0, length=None):
    args = ['-ss', start] + (['-t', length] if length else [])
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', ff(*args, '-i', path, '-vn', '-af', 'ebur128', '-f', 'null', '-'))[-1])


def duration(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)]))


def covers(song_s, start, video_s):
    """Does the song, played from start, last as long as the video?"""
    return song_s - start >= video_s - 0.05


def need(name, song, start, dur):
    have = duration(song) - start
    if covers(duration(song), start, dur): return
    print(f'::error::song too short: {name} gives {have:.1f} s, the video is {dur:.1f} s. The owner has to find a longer version.')
    sys.exit(3)


def add(style, slug, video, songs_dir):
    if style not in CHANNELS: sys.exit(f'no songs for style {style}')
    folder, library = CHANNELS[style]
    story, lib, video = ROOT / folder / slug, Path(songs_dir) / library, Path(video)
    songs = sorted(p.stem for p in lib.glob('*.m4a'))
    if not songs: sys.exit(f'no songs in {lib}')
    choice = story / 'song.txt'
    name, wanted, drop = pick(choice.read_text() if choice.exists() else '', slug, songs)
    dur, out = duration(video), video.with_suffix('.song.mp4')
    if style == 'dan-koe' and name in DROP and not story_drop_ok(drop, dur, name):
        print(f'::warning::{slug}: {name} needs "drop: S" from 3 to {min(dur - 4, latest_drop(name)):.1f} s, got {drop}: another song used')
        name = pick('', slug, [s for s in songs if s not in DROP])[0]
    elif style == 'dan-koe' and not choice.exists() and name in DROP:
        name = pick('', slug, [s for s in songs if s not in DROP])[0]
    song = lib / f'{name}.m4a'
    start = 0
    if style == 'minimalistic-graphics':
        voice = lufs(video)
        if name in DROP:
            words = json.loads((story / 'narration' / 'words.json').read_text())
            moment = drop_moment([l['s'] for l in words['lines']], wanted)
            start, gain = round(DROP[name] - moment, 2), voice - 2 - lufs(song, DROP[name], 20)
            print(f'{slug}: {name}, beat drop at {moment:.1f} s')
        else:
            gain = voice - 3 - lufs(song, 0, dur)
        graph = (f'[1:a]volume={gain:.1f}dB,afade=t=in:d=0.3,afade=t=out:st={dur - 1.5:.2f}:d=1.5[m];'
                 '[0:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]')
    else:
        if name in DROP:
            start, gain = round(DROP[name] - drop, 2), -14 - lufs(song, DROP[name], 20)
            print(f'{slug}: {name}, beat drop at {drop:.1f} s')
        else:
            gain = -14 - lufs(song, 0, dur)
        graph = f'[1:a]volume={gain:.1f}dB,alimiter=limit=0.89:level=0,afade=t=out:st={dur - 0.8:.2f}:d=0.8[a]'
    need(name, song, start, dur)
    ff('-i', video, '-ss', start, '-i', song, '-filter_complex', graph, '-map', '0:v', '-map', '[a]',
       '-map_metadata', '-1', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', f'{dur:.3f}',
       '-movflags', '+faststart', out)
    os.replace(out, video)
    print(f'{slug}: song {name} added, {gain:.1f} dB, now {lufs(video)} LUFS')


def selftest():
    songs = ['discipline', 'ominous', 'solace']
    assert pick('solace\n', 'x', songs) == ('solace', None, None)
    assert pick('discipline\nline: 3', 'x', songs) == ('discipline', 3, None)
    assert pick('solace\ndrop: 14.5', 'x', songs) == ('solace', None, 14.5)
    assert story_drop_ok(14.5, 40) and not story_drop_ok(38, 40) and not story_drop_ok(2, 40) and not story_drop_ok(None, 40)
    assert story_drop_ok(25, 90) and not story_drop_ok(26, 90)
    assert all(pick('', f's{i}', songs)[0] != 'discipline' for i in range(50))
    assert drop_moment([0, 3.9, 7.9, 10.2]) == 7.9 and drop_moment([0, 3.9, 7.9], 2) == 3.9
    assert drop_moment([0, 3.9, 7.9], 1) == 7.9 and drop_moment([0, 12]) == 6.0
    try: pick('nope', 'x', songs); raise AssertionError('unknown song must fail')
    except SystemExit: pass
    assert covers(69.2, 0, 59.3) and not covers(34.0, 0, 45.4) and not covers(356.8, 320, 45)
    assert story_drop_ok(7, 40, 'solitude') and not story_drop_ok(8, 40, 'solitude') and story_drop_ok(20, 40)
    print('selftest ok')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['selftest']: selftest()
    elif len(a) == 4: add(*a)
    else: sys.exit(__doc__)
