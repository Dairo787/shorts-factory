// InfoMotion Daily renderer (2026-12-19): the kit renderer (~/claude-animation-skills/kit/render.mjs) for SVG + GSAP pages,
// with the repo's playwright and no GPU flags, so it runs headless on the GitHub Linux runner. Seeks window.__timelines.main
// frame by frame and pipes JPEG screenshots into ffmpeg. Exits non-zero on any page error (e.g. a word not in the script).
//   node motion-graphics/engine/render.mjs <work dir> <out.mp4> <duration s> [fps=30]
//   node motion-graphics/engine/render.mjs <work dir> <out dir> 0 --at 1,5.5,9      (JPEG stills)
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';
const argv = process.argv.slice(2);
const AT = argv.includes('--at') ? argv.splice(argv.indexOf('--at'), 2)[1].split(',').map(Number) : null;
const [dirArg, out, durS, fpsS] = argv;
if (!dirArg || !out || (!durS && !AT)) { console.error('usage: node render.mjs <work dir> <out.mp4|out dir> <dur s> [fps] [--at t1,t2]'); process.exit(2); }
const DIR = path.resolve(dirArg), FPS = Number(fpsS || 30), N = Math.round(Number(durS) * FPS);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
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
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--hide-scrollbars', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
let pageErr = null;
page.on('pageerror', e => { pageErr = e; console.error('page error:', e.message); });
page.on('requestfailed', r => console.error('request failed:', r.url()));
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
await page.evaluate(() => document.fonts.ready.then(() => true));
await page.waitForTimeout(300);
const fail = async (msg) => { console.error(msg); await browser.close(); server.close(); process.exit(1); };
if (pageErr) await fail('page failed to load: ' + pageErr.message);
if (!(await page.evaluate(() => !!window.__timelines?.main))) await fail('no window.__timelines.main (story.js or M.finish failed)');
const seek = t => page.evaluate(t => { window.__timelines.main.seek(t, false); return new Promise(r => requestAnimationFrame(() => r())); }, t);
if (AT) {
  await mkdir(out, { recursive: true });
  for (const t of AT) { await seek(t); await page.screenshot({ path: path.join(out, `at-${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 90 }); }
  if (pageErr) await fail('page error while seeking');
  await browser.close(); server.close(); console.log(`wrote ${AT.length} stills to ${out}`); process.exit(0);
}
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await seek(i / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
  if (pageErr) { ff.kill(); await fail('page error at frame ' + i); }
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`frame ${i}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end();
await new Promise((r, j) => ff.on('close', c => (c === 0 ? r() : j(new Error('ffmpeg exit ' + c)))));
await browser.close(); server.close();
console.log(`rendered ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`);
