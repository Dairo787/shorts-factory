#!/usr/bin/env python3
"""Synthesised sound effects (no downloads) mixed under the finished mp4. Times come from story.js via the render log.
    python3 sfx.py <render log> <video.mp4>   (rewrites the mp4; video stream copied)"""
import json, math, random, struct, subprocess, sys, wave
log, mp4 = sys.argv[1], sys.argv[2]
page = next(l for l in open(log) if l.startswith('page: '))
events = json.loads(page[6:])['sfx']
SR = 48000; random.seed(5)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]))
buf = [0.0] * int(dur * SR)

def noise(sec, k, smooth, amp):
    y = 0.0
    for i in range(int(sec * SR)):
        y += (random.uniform(-1, 1) - y) * smooth
        yield amp * y * math.exp(-i / SR * k)

def tone(sec, f, k, amp, slide=0.0):
    ph = 0.0
    for i in range(int(sec * SR)):
        t = i / SR; ph += 2 * math.pi * (f - slide * t) / SR
        yield amp * math.sin(ph) * math.exp(-t * k)

MAKE = {'clack': lambda: [noise(.05, 90, .5, .11), tone(.07, 320 + random.uniform(-60, 90), 60, .06)],
        'crack': lambda: [noise(.6, 7, .6, .5), tone(.7, 110, 5, .4, 90)],
        'splash': lambda: [noise(.9, 4.5, .22, .5)],
        'ding': lambda: [tone(.6, 880, 7, .12), tone(.6, 1320, 8, .08)],
        'boom': lambda: [tone(.6, 70, 6, .45, 30)]}
for t, kind in events:
    i0 = int(t * SR)
    for layer in MAKE[kind]():
        for i, v in enumerate(layer):
            if 0 <= i0 + i < len(buf): buf[i0 + i] += v
with wave.open(mp4 + '.sfx.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32767)) for v in buf))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-i', mp4 + '.sfx.wav', '-filter_complex',
                '[0:a][1:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false,aresample=48000[a]', '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', mp4 + '.tmp.mp4'], check=True)
import os
os.replace(mp4 + '.tmp.mp4', mp4); os.remove(mp4 + '.sfx.wav')
print(f'sfx: {len(events)} effects mixed')
