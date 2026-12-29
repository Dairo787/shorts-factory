// BloxTown renderer: copy of minecraft/engine/render.mjs (three.js through SwiftShader in headless Chrome, frame by frame, piped
// into ffmpeg). Also writes <work>/events.json (SFX events, ambience spans, shot list) for audio.py.
// CPU only: runs on the GitHub Linux runner.
//   node render.mjs <work dir> <out.mp4> <duration s> [fps=30]
//   node render.mjs <work dir> <stills dir> 0 --at 1,5,9       (JPEG stills; exits 1 on any page error)
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';
const argv = process.argv.slice(2);
let AT = argv.includes('--at') ? argv.splice(argv.indexOf('--at'), 2)[1] : null;   // '1,5,9' or 'shots' (one still per shot, at 60 % of it)
const [dirArg, out, durS, fpsS] = argv;
if (!dirArg || !out || (!durS && !AT)) { console.error('usage: node render.mjs <dir> <out.mp4> <dur s> [fps] [--at t1,t2]'); process.exit(2); }
const DIR = path.resolve(dirArg), FPS = Number(fpsS || 30), N = Math.round(Number(durS || 0) * FPS);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    let p = path.join(DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(DIR)) throw new Error('outside');
    if (p.endsWith('/')) p += 'index.html';
    const body = await readFile(p);
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(body);
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--hide-scrollbars', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SS = Number(process.env.BT_SS || 1.5);   // supersampling: the page renders at 1.5x and ffmpeg scales down (smooth edges, sharp faces)
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SS });
let pageErr = null;
page.on('pageerror', e => { pageErr = e; console.error('page error:', e.message); });
page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) { pageErr ??= new Error(m.text()); console.error('console:', m.text().slice(0, 300)); } });
page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) { pageErr ??= new Error(`HTTP ${r.status()} ${r.url()}`); console.error('missing file:', r.url()); } });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
await page.evaluate(() => document.fonts.ready.then(() => true));
await page.waitForTimeout(300);
await page.waitForFunction(() => window.__timelines?.main || window.__btError, null, { timeout: 180000 }).catch(() => {});   // story.js may take a few seconds to build
if (!pageErr && !(await page.evaluate(() => !!window.__timelines?.main))) pageErr = new Error('no timeline (story.js failed?)');
if (!pageErr) await writeFile(path.join(DIR, 'events.json'), JSON.stringify(await page.evaluate(() => ({ cues: window.__cues, sfx: window.__sfx, amb: window.__amb, shots: window.__shots, dur: window.DATA.dur })), null, 0));
if (!pageErr) console.log('page:', JSON.stringify(await page.evaluate(() => ({ ...window.__stats, gl: (() => { const g = document.getElementById('c').getContext('webgl2'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; })() }))));
if (pageErr) { console.error('page failed to build:', pageErr.message); process.exit(1); }
const signCut = await page.evaluate(() => window.__signCut || []);
for (const c of signCut) console.log(`SIGN CUT: "${c.sign.replace(/\n/g, ' ')}" is ${c.why} in the shot at ${c.shot} s (${c.tag}), first at ${c.at} s`);
if (signCut.length && !AT) { console.error(`${signCut.length} sign(s) cut or hidden: fix those shots (cam.fit) or mark them allowCut; no full render`); process.exit(1); }
const seek = t => page.evaluate(t => { window.__timelines.main.seek(t); return new Promise(r => requestAnimationFrame(() => r())); }, t);
if (AT) {
  AT = AT === 'shots' ? await page.evaluate(() => window.__shots.map((s, i, a) => s.t + ((a[i + 1]?.t ?? window.DATA.dur) - s.t) * .6)) : AT.split(',').map(Number);
  await mkdir(out, { recursive: true });
  for (const t of AT) { await seek(t); await writeFile(path.join(out, `at-${t.toFixed(2).padStart(6, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 90 })); }
  await browser.close(); server.close(); console.log(`wrote ${AT.length} stills to ${out}`); process.exit(pageErr ? 1 : 0);
}
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await seek(i / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
  if (pageErr) { ff.kill(); throw pageErr; }
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`frame ${i}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end();
await new Promise((r, j) => ff.on('close', c => (c === 0 ? r() : j(new Error('ffmpeg exit ' + c)))));
await browser.close(); server.close();
console.log(`rendered ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`);
