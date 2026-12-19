// Fast renderer for Canvas 2D video folders (night-parable / Glow of Wealth, glow-figure / WireFocus). 2026-12-15.
// Same page contract as ~/claude-animation-skills/kit/render.mjs (a <canvas id="c"> redrawn on the 'hf-seek' event),
// but Chrome runs with --disable-gpu so Canvas 2D uses Skia's CPU raster, and frames are read with toDataURL.
// Measured on the MacBook: 2.2 s per frame with the kit flags, about 0.11 s here. No GPU, so it also runs on Linux.
// The kit renderer stays as it is: its three.js templates need SwiftShader WebGL.
//   node render2d.mjs <dir with index.html> <out.mp4> <duration s> [fps=30] [--from s] [--at t1,t2 (JPEG stills into out dir)]
//     [--page 'index.html?s=slug' (page and query to open; default index.html)]
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';   // repo copy: playwright from ./node_modules (browser = CHROME_PATH)
const argv = process.argv.slice(2);
const opt = k => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : null);
const FROM = Number(opt('--from') || 0), AT = opt('--at')?.split(',').map(Number), PAGE = opt('--page') || 'index.html';
const [dirArg, out, durS, fpsS] = argv;
if (!dirArg || !out || (!durS && !AT)) { console.error('usage: node render2d.mjs <dir> <out.mp4> <dur s> [fps] [--from s] [--at t1,t2]'); process.exit(2); }
const DIR = path.resolve(dirArg), FPS = Number(fpsS || 30), N = Math.round(Number(durS || 0) * FPS);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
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
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--disable-gpu', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
let pageErr = null;
page.on('pageerror', e => { pageErr = e; console.error('page error:', e.message); });
await page.goto(`http://127.0.0.1:${server.address().port}/${PAGE}`);
await page.evaluate(() => document.fonts.ready.then(() => true));
await page.waitForTimeout(500);
await page.waitForFunction(() => window.__ready || !document.querySelector('script[type=module]'), null, { timeout: 30000 });   // module pages set __ready after init
const grab = t => page.evaluate(t => {
  window.dispatchEvent(new CustomEvent('hf-seek', { detail: { time: t } }));
  return document.getElementById('c').toDataURL('image/jpeg', 0.93);
}, t);
const jpeg = url => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
if (AT) {
  await mkdir(out, { recursive: true });
  for (const t of AT) await writeFile(path.join(out, `at-${t.toFixed(2).padStart(6, '0')}.jpg`), jpeg(await grab(t)));
  if (pageErr) process.exit(1);
  await browser.close(); server.close(); console.log(`wrote ${AT.length} stills to ${out}`); process.exit(0);
}
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const buf = jpeg(await grab(FROM + i / FPS));
  if (pageErr) { ff.kill(); throw pageErr; }
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`frame ${i}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end();
await new Promise((r, j) => ff.on('close', c => (c === 0 ? r() : j(new Error('ffmpeg exit ' + c)))));
await browser.close(); server.close();
console.log(`rendered ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`);
