// Scene side of precheck.py: load the story page that made a video (today's engine + the video's story.js and words),
// measure framing in every shot and save a few stills to prove the video came from this code. No video render.
//   node bloxtown-engine/precheck.mjs <work dir> <out dir> [stills=10]
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const [dirArg, outArg, stillsArg] = process.argv.slice(2);
const DIR = path.resolve(dirArg), OUT = path.resolve(outArg), STILLS = Number(stillsArg || 10);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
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
const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// the runner has no GPU (SwiftShader, as render.mjs); the Mac uses its own GPU, where SwiftShader takes minutes per frame
const gl = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === 'darwin' ? mac : undefined), args: ['--hide-scrollbars', '--force-color-profile=srgb', ...gl, '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
let pageErr = null;
page.on('pageerror', e => { pageErr ??= e.message; });
page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) pageErr ??= m.text(); });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
await page.waitForFunction(() => window.__timelines?.main || window.__btError, null, { timeout: 180000 }).catch(() => {});
if (!pageErr && !(await page.evaluate(() => !!window.__bt))) pageErr = 'story page did not build (story.js failed?)';
if (pageErr) { console.error('page error: ' + pageErr.slice(0, 300)); process.exit(1); }

const scene = await page.evaluate(() => {
  const B = window.BT, I = window.__bt, T = B.THREE;
  const cam = new T.PerspectiveCamera(40, 1080 / 1920, .3, 1500), ray = new T.Raycaster(), v = new T.Vector3();
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible && !o.userData.ox) return false; return true; };
  const solid = (o) => o.isMesh && !(Array.isArray(o.material) ? o.material : [o.material]).some((m) => m.transparent);
  const samples = [];
  for (const s of I.shots) {
    const set = B.sets[s.set], subjects = [s.cam.on, ...(s.cam.fit || [])].filter((x) => typeof x === 'string');
    for (let t = s.t + .02; t < s.t + s.dur - .02; t += .2) {
      for (const n in B.actors) I.updateActor(B.actors[n], t, s.set);
      I.updateProps(t); if (s.each) s.each(t, s);
      for (const n in B.sets) B.sets[n].visible = n === s.set;
      B.scene.updateMatrixWorld(true);
      const c = I.camFor(s, t); cam.position.copy(c.pos); cam.lookAt(c.look); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const L = []; set.traverse((o) => { if (solid(o) && shown(o)) L.push(o); });
      for (const k in B.actors) if (B.actors[k].root.visible) B.actors[k].root.traverse((o) => { if (solid(o) && shown(o)) L.push(o); });
      // a view filled by something right in front of the lens (camera inside a hedge, a wall, a person)
      let near = 0, total = 0;
      for (const x of [-.8, -.4, 0, .4, .8]) for (const y of [-.75, -.45, -.15, .15, .45, .75]) {
        ray.setFromCamera(new T.Vector2(x, y), cam); total++;
        // closer than the near plane is not drawn; relative to the look point, so a macro shot of a tiny figure is not 'blocked'
        ray.near = .3; ray.far = Math.max(.3, Math.min(1.6, .5 * c.pos.distanceTo(c.look)));
        if (ray.intersectObjects(L, false).length) near++;
      }
      // every head that reaches into the frame: how much of it is outside, how tall it is, is it hidden anyway
      const heads = [];
      for (const n in B.actors) {
        const a = B.actors[n]; if (!a.root.visible) continue;
        const h = a.head.getWorldPosition(new T.Vector3()), r = .62 * a.L.scale;
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, front = true;
        for (const dx of [-r, r]) for (const dy of [-r, r]) for (const dz of [-r, r]) {
          v.set(h.x + dx * .8, h.y + dy, h.z + dz * .8);
          if (v.clone().applyMatrix4(cam.matrixWorldInverse).z >= -.3) front = false;
          v.project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
        if (!front || x1 <= -1 || x0 >= 1 || y1 <= -1 || y0 >= 1) continue;
        const inX = (Math.min(x1, 1) - Math.max(x0, -1)) / (x1 - x0), inY = (Math.min(y1, 1) - Math.max(y0, -1)) / (y1 - y0);
        // occlusion: rays at five points of the visible part of the head
        const cx = (Math.max(x0, -1) + Math.min(x1, 1)) / 2, cy = (Math.max(y0, -1) + Math.min(y1, 1)) / 2;
        const w = (Math.min(x1, 1) - Math.max(x0, -1)) / 4, hh = (Math.min(y1, 1) - Math.max(y0, -1)) / 4;
        const own = new Set(); a.root.traverse((o) => own.add(o));
        let hid = 0;
        for (const [px, py] of [[cx, cy], [cx - w, cy], [cx + w, cy], [cx, cy - hh], [cx, cy + hh]]) {
          ray.setFromCamera(new T.Vector2(px, py), cam); ray.near = 0; ray.far = cam.position.distanceTo(h) - r;
          if (ray.intersectObjects(L, false).some((q) => !own.has(q.object))) hid++;
        }
        heads.push({ who: n, subject: subjects.includes(n), outX: +(1 - inX).toFixed(2), outY: +(1 - inY).toFixed(2), px: Math.round((y1 - y0) / 2 * 1920), hidden: hid / 5 });
      }
      samples.push({ shot: +s.t.toFixed(2), t: +t.toFixed(2), tag: s.tag || '', near: +(near / total).toFixed(2), heads });
    }
  }
  return { signCut: window.__signCut || [], placement: window.__placementCheck?.() || [], samples, shots: I.shots.map((s) => ({ t: s.t, dur: s.dur, set: s.set, look: s.look })), cues: (window.__cues || []).filter((c) => c.name !== 'bed' && c.name !== 'echo').map((c) => c.name), dur: B.DUR };
});

// stills spread over the shots, each at 60 % of its shot (same moment render.mjs uses for its stills)
await mkdir(OUT, { recursive: true });
const pick = scene.shots.filter((s) => s.dur > .3);
const times = Array.from({ length: Math.min(STILLS, pick.length) }, (_, i) => { const s = pick[Math.floor(i * pick.length / Math.min(STILLS, pick.length))]; return Math.round((s.t + s.dur * .6) * 30) / 30; });
for (let i = 0; i < times.length; i++) {
  await page.evaluate(t => { window.__timelines.main.seek(t); return new Promise(r => requestAnimationFrame(() => r())); }, times[i]);
  await writeFile(path.join(OUT, `still_${i}.png`), await page.screenshot({ type: 'png', timeout: 180000 }));
}
await writeFile(path.join(OUT, 'scene.json'), JSON.stringify({ ...scene, times }));
await browser.close(); server.close();
if (pageErr) { console.error('page error: ' + pageErr.slice(0, 300)); process.exit(1); }
