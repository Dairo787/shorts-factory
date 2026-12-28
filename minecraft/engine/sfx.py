#!/usr/bin/env python3
"""Synthesised sound effects (no downloads) mixed under the finished mp4. Times come from story.js (sfx(), verdict()) via the
render log. A video with no effects is left untouched.   python3 sfx.py <render log> <video.mp4>"""
import json, math, os, random, struct, subprocess, sys, wave
log, mp4 = sys.argv[1], sys.argv[2]
page = next(l for l in open(log) if l.startswith('page: '))
events = json.loads(page[6:]).get('sfx') or []
if not events:
    sys.exit(print('sfx: none'))
SR = 48000; random.seed(5)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]))
buf = [0.0] * int(dur * SR)

def noise(sec, k, smooth, amp):
    y = 0.0
    for i in range(int(sec * SR)):
        y += (random.uniform(-1, 1) - y) * smooth
        yield amp * y * math.exp(-i / SR * k)

def tone(sec, f, k, amp, slide=0.0, delay=0.0):
    yield from [0.0] * int(delay * SR)
    ph = 0.0
    for i in range(int(sec * SR)):
        t = i / SR; ph += 2 * math.pi * (f - slide * t) / SR
        yield amp * math.sin(ph) * math.exp(-t * k)

MAKE = {'clack': lambda: [noise(.05, 90, .5, .11), tone(.07, 320 + random.uniform(-60, 90), 60, .06)],
        'crack': lambda: [noise(.6, 7, .6, .5), tone(.7, 110, 5, .4, 90)],
        'splash': lambda: [noise(.9, 4.5, .22, .5)],
        'win': lambda: [tone(.5, f, 6, .16, delay=i * .08) for i, f in enumerate((523, 659, 784, 1047))] + [tone(.5, 70, 8, .35, 30), noise(.4, 9, .7, .12)],
        'boom': lambda: [tone(.6, 70, 6, .45, 30), noise(.3, 14, .3, .3)]}
for t, kind in events:
    for layer in MAKE[kind]():                       # an unknown kind fails the render: better than silence nobody notices
        for i, v in enumerate(layer, int(t * SR)):
            if 0 <= i < len(buf): buf[i] += v
with wave.open(mp4 + '.sfx.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32767)) for v in buf))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-i', mp4 + '.sfx.wav', '-filter_complex',
                '[0:a][1:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false,aresample=48000[a]', '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', mp4 + '.tmp.mp4'], check=True)
os.replace(mp4 + '.tmp.mp4', mp4); os.remove(mp4 + '.sfx.wav')
print(f'sfx: {len(events)} effects mixed')
