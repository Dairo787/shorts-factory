// StickFolkFacts: open a built page (stick-figure/build.py) and write <work>/scenes.json for mix.cjs:
// video length, shot spans and transitions, sound cues, ambience beds and the music's tension window. 2026-12-19.
//   node stick-figure/cues.mjs stick-figure/<slug>/work
// Fails on any page error (a word missing from the script, a caption that does not match the words) and when the
// shots do not run back to back from 0 to the end of the narration.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const work = path.resolve(process.argv[2] || '');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--disable-gpu', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(pathToFileURL(path.join(work, 'index.html')).href);
if (errors.length) { console.error('FAILED (page error):\n  ' + errors.join('\n  ')); process.exit(1); }
const info = await page.evaluate(() => ({
  dur: DUR, frames: TOTAL_FRAMES, voice: VOICE_END,
  shots: SHOTS.map((s, i) => ({ start: s.start, end: s.end, tr: s.tr || 'cut' })),
  cues: CUES, beds: BEDS, music: MUSIC,
}));
await browser.close();
const bad = [...errors];
info.shots.forEach((s, i) => {
  if (!(s.end > s.start)) bad.push(`shot ${i + 1} ends before it starts (${s.start}-${s.end})`);
  const want = i ? info.shots[i - 1].end : 0;
  if (Math.abs(s.start - want) > 1e-6) bad.push(`shot ${i + 1} starts at ${s.start}, not where the one before ends (${want})`);
});
if (info.dur < info.voice - 0.05 || info.dur > info.voice + 1) bad.push(`video ends at ${info.dur.toFixed(2)} s; the narration is ${info.voice.toFixed(2)} s (end the last shot at END = VOICE_END)`);
for (const c of info.cues) if (!(c.t >= 0 && c.t < info.dur)) bad.push(`sfx ${c.name} at ${c.t} is outside the video`);
for (const b of info.beds) if (!(b.t0 >= 0 && b.t1 > b.t0 && b.t1 <= info.dur + 1e-6)) bad.push(`bed ${b.name} ${b.t0}-${b.t1} is outside the video`);
if (bad.length) { console.error('FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
writeFileSync(path.join(work, 'scenes.json'), JSON.stringify(info, null, 1));
console.log(`ok: ${info.shots.length} shots, ${info.dur.toFixed(2)} s, ${info.cues.length} sfx, ${info.beds.length} beds, tension ${info.music.tense ? info.music.tense.map(t => t.toFixed(2)).join('-') : 'none'}`);
