// Quick local stills with the Mac's own graphics chip at half size (render.mjs uses slow software drawing; it stays the judge).
//   node bloxtown-engine/engine/preview.mjs <story>/work <out dir> shots|shots:K/N|t1,t2,...   (shots:0/2 and shots:1/2 side by side = half the wait)
import { createServer } from 'node:http'; import { readFile, mkdir, writeFile } from 'node:fs/promises'; import path from 'node:path'; import { chromium } from 'playwright';
const [dir, out, atArg = 'shots'] = process.argv.slice(2), DIR = path.resolve(dir), T = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const srv = createServer(async (q, r) => { try { let p = path.join(DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(DIR)) throw 0; if (p.endsWith('/')) p += 'index.html'; const b = await readFile(p); r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: .33 });
let bad = null; pg.on('pageerror', (e) => { bad ??= e.stack; }); pg.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) bad ??= m.text(); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.__timelines?.main || window.__btError, null, { timeout: 90000 }).catch(() => {});
if (bad) { console.error(bad.slice(0, 1500)); await b.close(); process.exit(1); }
console.log(JSON.stringify(await pg.evaluate(() => ({ ...window.__stats, cues: window.__cues.length, signCut: window.__signCut.length })))); await writeFile(path.join(DIR, 'events.json'), JSON.stringify(await pg.evaluate(() => ({ cues: window.__cues, sfx: window.__sfx, amb: window.__amb, shots: window.__shots, dur: window.DATA.dur }))));
const [pk, pn] = (atArg.split(':')[1] || '0/1').split('/').map(Number); const at = (atArg.startsWith('shots') ? await pg.evaluate(() => window.__shots.map((s, i, a) => s.t + ((a[i + 1]?.t ?? window.DATA.dur) - s.t) * .6)) : atArg.split(',').map(Number)).filter((_, i) => i % pn === pk || !atArg.startsWith('shots')); await mkdir(out, { recursive: true });
for (const t of at) { await pg.evaluate((t) => { window.__timelines.main.seek(t); return new Promise((r) => requestAnimationFrame(() => r())); }, t); await writeFile(path.join(out, `at-${t.toFixed(2).padStart(6, '0')}.jpg`), await pg.screenshot({ type: 'jpeg', quality: 80 })); }
if (bad) console.error(bad.slice(0, 800)); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
