const { THREE, at, lineStart, lineWords, place, sets, person, act, shot, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText, clamp, lerp, hash, cue } = window.BT;
const PI = Math.PI;
// every caption word gets at least 0.1 s on screen (display only: the narration files are not touched)
{ const w = window.DATA.words; for (let i = 1; i < w.length; i++) if (w[i].s - w[i - 1].s < .1) { w[i].s = w[i - 1].s + .1; w[i].e = Math.max(w[i].e, w[i].s); } }
const L = (i) => lineStart(i);
const N = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const W = (i, w, k = 1) => { let n = 0; for (const x of lineWords(i)) if (N(x.w) === N(w) && ++n === k) return x.s; throw new Error(`"${w}" #${k} not in line ${i}`); };
const win = (tt, a, b) => tt >= a && tt < b;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const pop = (o, tt, t0, t1 = 1e9, base = 1) => { const on = win(tt, t0, t1); o.visible = on; if (on) o.scale.setScalar(base * Math.max(.02, backOut(clamp((tt - t0) / .3, 0, 1)))); };
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// an invisible box to frame with cam.fit
const anchor = (set, x, y, z, w, h, d = .2) => { const a = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); a.visible = false; a.position.set(x, y, z); sets[set].add(a); return a; };
const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
const wood = plastic('#8a5a34'), white = plastic('#f7f4ee'), dark = plastic('#1d1e24'), gold = plastic('#e8b830', { rough: .3 });
// an open room: floor and back wall only, so no camera ever ends up behind a wall
function interior(name, wall, floor) {
  place(name, { ground: false }); const s = sets[name];
  box(s, plastic(floor, { map: noiseTex('#ffffff', 52, [6, 6], 14), rough: .7 }), 0, -.25, 0, 80, .5, 80, { cast: false });
  box(s, plastic(wall, { rough: .85 }), 0, 12, -12, 80, 24, .5);
  box(s, white, 0, .4, -11.6, 80, .8, .2, { cast: false });
  return s;
}
// ---------------------------------------------------------------- Christmas helpers (shared in xmas-props.js)
const xred = plastic('#d8262a', { rough: .6 }), fur = plastic('#e9e5dc', { rough: .95 });
// Santa: red suit, white trim, white beard, red hat. look: person() options (scale etc.)
function santa(id, o = {}) {
  const a = person(id, { skin: 'light', shirt: '#d8262a', shirtStyle: 'cardigan', shirt2: '#e9e5dc', pants: '#c81f24', shoes: '#1d1e24', shoeMark: '#1d1e24', hair: 'none', hairColor: '#e9e5dc', scale: 1.05, ...o });
  const h = a.head;
  cyl(h, fur, 0, .62, 0, .72, .3, { seg: 24 }); cyl(h, xred, 0, 1.12, -.05, .66, .8, { r2: .2, seg: 24 });
  const tip = cyl(h, xred, .3, 1.55, -.08, .2, .55, { r2: .08, seg: 12 }); tip.rotation.z = -1.0; sph(h, fur, .6, 1.62, -.08, .2);
  for (const [y, r, n, sp] of [[-.46, .2, 7, 1.15], [-.68, .22, 6, .95], [-.9, .21, 4, .62], [-1.08, .17, 2, .28]])
    for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 2 * sp; sph(h, fur, Math.sin(u) * .55, y + Math.abs(u) * .08, Math.cos(u) * .52, r, { seg: 10 }); }
  for (const s of [-1, 1]) { sph(h, fur, s * .2, -.16, .63, .13, { seg: 10, s: [1.6, .75, .7] }); sph(h, fur, s * .26, .25, .6, .08, { seg: 8, s: [1.8, .7, .6] }); }
  for (let i = 0; i < 9; i++) { const u = PI * (.55 + i / 8 * .9); sph(h, fur, Math.sin(u) * .6, -.15 - (i % 2) * .15, Math.cos(u) * .6, .2, { seg: 8 }); }
  box(a.hips, dark, 0, .52, 0, 2.08, .28, 1.08); box(a.hips, gold, 0, .52, .56, .46, .36, .06); box(a.hips, white, 0, .5, .59, .2, .16, .02, { cast: false }).material = dark;
  box(a.hips, fur, 0, .08, 0, 2.1, .2, 1.1);
  for (const arm of [a.armR, a.armL]) { box(arm.k, fur, 0, -.72, 0, 1.08, .24, 1.08); box(arm.k, dark, 0, -.94, 0, 1.02, .22, 1.02); }
  for (const leg of [a.legR, a.legL]) { box(leg.k, dark, 0, -.8, 0, 1.04, .42, 1.04); box(leg.k, fur, 0, -.55, 0, 1.08, .14, 1.08); }
  return a;
}
// an old man: bushy grey brows and moustache, curls on the sides of a bald head (no white box hair)
function oldMan(id, o = {}, { hair = '#b4b0a8', tache = true } = {}) {
  const a = person(id, { skin: 'light', shirt: '#3f7a52', shirtStyle: 'cardigan', shirt2: '#d9b24a', pants: '#5a4636', shoes: '#3a2a20', shoeMark: '#3a2a20', hair: 'none', glasses: true, scale: .98, ...o });
  const m = plastic(hair, { rough: .9 }), h = a.head;
  for (let i = 0; i < 11; i++) { const u = PI * (.4 + i / 10 * 1.2); for (const y of [.02, .28]) sph(h, m, Math.sin(u) * .6, y - (i % 2) * .1, Math.cos(u) * .6, .17, { seg: 8 }); }
  for (const s of [-1, 1]) { sph(h, m, s * .27, .3, .6, .08, { seg: 8, s: [2, .8, .6] }); if (tache) sph(h, m, s * .19, -.14, .62, .11, { seg: 8, s: [1.8, .8, .7] }); }
  return a;
}
const BALLS = ['#e0453a', '#f2c230', '#3f8ae0', '#f47fb0', '#8a6ad0'];
function xtree(parent, x, z, s = 1) {
  const g = group(parent, x, 0, z); g.scale.setScalar(s); const leaf = [plastic('#2f7a3c', { rough: .85 }), plastic('#379046', { rough: .85 })];
  cyl(g, plastic('#6e4a2e'), 0, .5, 0, .4, 1.0, { seg: 10 });
  [[1, 2.6, 2.6], [2.5, 2.1, 2.4], [3.9, 1.55, 2.2]].forEach(([y, r, h], i) => {
    cyl(g, leaf[i % 2], 0, y + h / 2, 0, r, h, { r2: .08, seg: 18 });
    for (let k = 0; k < 9 - i * 2; k++) { const u = k / (9 - i * 2) * 2 * PI + i, f = .2 + (k % 3) * .2; const m = plastic(BALLS[(k + i) % BALLS.length], { emissive: BALLS[(k + i) % BALLS.length], ei: .35, rough: .2 }); sph(g, m, Math.sin(u) * r * (1 - f), y + h * f, Math.cos(u) * r * (1 - f), .2, { seg: 8, cast: false }); }
  });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.5), plastic('#ffd21e', { emissive: '#ffd21e', ei: .9 })); star.position.y = 6.4; g.add(star); glow(g, 0, 6.4, .2, 2.6, '#ffd96a');
  return g;
}
// a gift with an open-topped box and a hinged lid: g.userData.lid.rotation.x = -a opens it
function present(parent, x, y, z, s = 1, col = '#d8262a', rib = '#f2c230') {
  const g = group(parent, x, y, z); g.scale.setScalar(s); const m = plastic(col, { rough: .5 }), r = plastic(rib, { rough: .35 });
  box(g, m, 0, .06, 0, 1.6, .12, 1.6); for (const d of [-1, 1]) { box(g, m, d * .76, .65, 0, .1, 1.2, 1.6); box(g, m, 0, .65, d * .76, 1.6, 1.2, .1); }
  box(g, r, 0, .65, .82, .26, 1.2, .04, { cast: false }); for (const d of [-1, 1]) box(g, r, d * .82, .65, 0, .04, 1.2, .26, { cast: false });
  const lid = group(g, 0, 1.3, -.8); box(lid, m, 0, .1, .8, 1.76, .24, 1.76); box(lid, r, 0, .235, .8, .28, .04, 1.78, { cast: false }); box(lid, r, 0, .235, .8, 1.78, .04, .28, { cast: false });
  for (const d of [-1, 1]) sph(lid, r, d * .26, .42, .8, .2, { seg: 8, s: [1.5, .8, .9] }); sph(lid, r, 0, .4, .8, .14, { seg: 8 });
  g.userData.lid = lid; return g;
}
function coal(parent, x, y, z, n = 7, s = 1) {
  const g = group(parent, x, y, z); g.scale.setScalar(s); const m = plastic('#232228', { rough: .35 });
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(.32 + hash(i, 5) * .16, 0), m); c.position.set((hash(i, 1) - .5) * 1.0, (i % 3) * .24, (hash(i, 2) - .5) * .9); c.rotation.set(i, i * 2, i * 3); c.castShadow = true; g.add(c); }
  return g;
}
// falling snow in a box around (cx, cz): call .tick(t) every frame
function snow(set, cx, cz, w, d, h = 22, n = 260, r = .09) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 6, 5), flat('#ffffff'), n); m.raycast = () => {}; m.frustumCulled = false; sets[set].add(m);
  const o = new THREE.Object3D();
  return { tick(t) { for (let i = 0; i < n; i++) { const y = h - ((t * (1.4 + hash(i, 3)) + hash(i, 4) * h) % h); o.position.set(cx + (hash(i, 1) - .5) * w + Math.sin(t + i) * .25, y, cz + (hash(i, 2) - .5) * d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
// a window on an interior back wall with a snowy night outside and curtains
function snowWindow(set, x, y = 8.2, w = 5, h = 4.6, z = -11.6) {
  const g = group(sets[set], x, y, z);
  const tex = canvasTex(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1c2f6a'); gr.addColorStop(1, '#4a6ab0'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.fillStyle = '#eef4ff'; c.fillRect(0, 214, 256, 42); for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(hash(i, 11) * 256, hash(i, 12) * 214, 2 + hash(i, 13) * 3, 0, 7); c.fill(); } });
  box(g, new THREE.MeshBasicMaterial({ map: tex }), 0, 0, 0, w, h, .1, { cast: false });
  box(g, white, 0, 0, .1, .2, h, .1, { cast: false }); box(g, white, 0, 0, .1, w, .2, .1, { cast: false });
  for (const d of [-1, 1]) { box(g, white, d * w / 2, 0, .12, .28, h + .3, .14, { cast: false }); box(g, white, 0, d * h / 2, .12, w + .3, .28, .14, { cast: false }); box(g, plastic('#a8303c', { rough: .95 }), d * (w / 2 + .8), -.3, .25, 1.2, h + 1.6, .3); }
  return g;
}
// a green garland with bulbs hanging between x0 and x1
function garland(set, x0, x1, y, z = -11.5) {
  const s = sets[set], leaf = plastic('#2f7a3c', { rough: .9 }), n = Math.round((x1 - x0) / .55);
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), yy = y - Math.abs(Math.sin(u * PI * 3)) * .8; sph(s, leaf, x, yy, z, .38, { seg: 7, cast: false }); if (i % 3 === 1) sph(s, plastic(BALLS[i % BALLS.length], { emissive: BALLS[i % BALLS.length], ei: .9 }), x, yy - .25, z + .35, .18, { seg: 8, cast: false }); }
}
// ---------------------------------------------------------------- shared story plumbing
const placed = [];
const put = (set, t0, pos, yaw, extra = {}) => (placed.push(t0), { t: t0, do: 'place', set, at: pos, yaw, ...extra });
const gone = (t0) => ({ t: t0, do: 'idle', hidden: true });
const start = (set, pos, yaw, t0 = 0) => t0 <= L(0) ? [put(set, 0, pos, yaw)] : [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, put(set, t0, pos, yaw)];
const bubbles = [];
function bubble(set, text, x, y, z, w, t0, t1, ry = 0) {
  const ls = text.split('\n'), h = w * (ls.length > 1 ? .62 : .46), CH = Math.round(512 * h / w);
  const tex = canvasTex(512, CH, (c, cw, ch) => {
    c.fillStyle = '#ffffff'; c.strokeStyle = '#22232b'; c.lineWidth = 12; c.beginPath(); c.roundRect(8, 8, cw - 16, ch - 52, 44); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(150, ch - 48); c.lineTo(120, ch - 6); c.lineTo(214, ch - 48); c.fill(); c.stroke(); c.fillRect(147, ch - 60, 70, 12);
    const fs = fitText(c, ls, cw - 80, ch - 90, 130, 700); c.fillStyle = '#d8262a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, cw / 2, (ch - 44) / 2 + 6 + (i - (ls.length - 1) / 2) * fs * 1.05));
  }, { scale: 2 });
  const g = group(sets[set], x, y, z); g.rotation.y = ry;
  const b = box(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4, fog: false }), 0, 0, 0, w, h, .06, { cast: false });
  b.userData.sign = text.replace(/\n/g, ' '); g.userData.board = b; bubbles.push({ g, t0, t1 });
  const a = anchor(set, x, y, z, w, h); a.rotation.y = ry; return a;
}
// a painted board that counts as a sign (the engine keeps it whole and clear of the caption)
function board(parent, text, w, h, x, y, z, { bg = '#ffffff', ink = '#22232b', edge = ink } = {}) {
  const ls = text.split('\n'), CW = 640, CH = Math.round(640 * h / w);
  const tex = canvasTex(CW, CH, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, CW, CH); c.strokeStyle = edge; c.lineWidth = 24; c.strokeRect(12, 12, CW - 24, CH - 24);
    const fs = fitText(c, ls, CW - 80, CH - 56, 210, 800); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, CW / 2, CH / 2 + 4 + (i - (ls.length - 1) / 2) * fs * 1.05));
  }, { scale: 2 });
  const g = group(parent, x, y, z); const b = box(g, new THREE.MeshBasicMaterial({ map: tex, fog: false }), 0, 0, 0, w, h, .08, { cast: false });
  b.userData.sign = text.replace(/\n/g, ' '); g.userData.board = b; return g;
}
const hero = () => person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
// a shot; it starts on the frame where its actors were just placed
const shooter = (each) => (time, set, cam, o = {}) => shot({ t: placed.find((p) => p > time && p - time < .2) ?? time, set, look: 'day', cam: { height: 1.6, fov: 44, move: 'push', ...cam }, each, ...o });
const tickBubbles = (tt) => { for (const b of bubbles) pop(b.g, tt, b.t0, b.t1); };
// ---------------------------------------------------------------- props of this story
// a closed notebook; with `name` the cover is a sign
function notebook(parent, x, y, z, col = '#c81f24', name) {
  const g = group(parent, x, y, z); box(g, plastic(col, { rough: .5 }), 0, 0, 0, 1.5, 1.9, .28); box(g, white, .08, 0, 0, 1.46, 1.76, .2, { cast: false }); box(g, plastic(col, { rough: .5 }), 0, 0, .15, 1.5, 1.9, .05, { cast: false });
  if (name) board(g, name, 1.2, .62, 0, .25, .2, { bg: '#fff6e0', ink: '#1b1c22', edge: '#e8b830' });
  else { box(g, gold, 0, .35, .2, .9, .5, .02, { cast: false }); box(g, gold, 0, -.35, .2, .6, .1, .02, { cast: false }); }
  return g;
}
// the notebook in an actor's hand (seen when the arms are held forward), with a pencil
function carry(a, col, name, s = 1) { const g = group(a.armL.k, .1, -1.15, .35); g.rotation.x = 1.25; notebook(g, 0, 0, 0, col, name).scale.setScalar(s); const p = group(a.armR.k, 0, -1.2, .35); const pen = cyl(p, plastic('#f2c230'), 0, 0, 0, .09, 1.0, { seg: 8 }); pen.rotation.x = .9; g.userData.pen = p; return g; }
// a big open page: the sign the viewer reads
function page(set, text, x, y, z, w = 6, h = 4.2) {
  const g = group(sets[set], x, y, z); box(g, plastic('#c81f24', { rough: .5 }), 0, 0, -.2, w + .9, h + .9, .25); box(g, white, -.12, -.12, -.05, w + .3, h + .3, .12, { cast: false });
  board(g, text, w, h, 0, 0, .08, { bg: '#fffdf4', ink: '#22232b', edge: '#c81f24' }); return g;
}
function dogAt(parent, x, y, z, ry = .4) {
  const g = group(parent, x, y, z); g.rotation.y = ry; const m = plastic('#c8883a'), d = plastic('#8a5a2a'), k = plastic('#1a1a1a');
  box(g, m, 0, 1.1, 0, 1.2, 1.1, 2.1); box(g, m, 0, 2.1, 1.05, 1.3, 1.2, 1.1); box(g, m, 0, 1.85, 1.75, .8, .55, .5); box(g, k, 0, 2.05, 2.02, .32, .24, .08);
  for (const s of [-1, 1]) { box(g, d, s * .72, 2.15, 1.0, .22, .9, .55); box(g, k, s * .33, 2.4, 1.62, .16, .18, .04); for (const z2 of [-.75, .75]) box(g, m, s * .4, .35, z2, .34, .75, .34); }
  return g;
}
function broccoli(parent, x, y, z, s = 1) { const g = group(parent, x, y, z); g.scale.setScalar(s); const st = plastic('#9fc86a'), top = plastic('#2f7a34', { rough: .95 }); cyl(g, st, 0, .35, 0, .22, .7, { r2: .3, seg: 10 }); for (const [a, b, c, r] of [[0, 1.0, 0, .42], [-.4, .82, .1, .32], [.4, .84, 0, .32], [0, .8, .38, .3], [0, .84, -.36, .3]]) sph(g, top, a, b, c, r, { seg: 8 }); return g; }
function couch(parent, x, z, col = '#4a7fd0', w = 9) { const g = group(parent, x, 0, z), m = plastic(col, { rough: .95 }), d = plastic(window.BT.shade(col, .75), { rough: .95 }); box(g, m, 0, 1.0, 0, w, 1.2, 3); box(g, d, 0, 2.8, -1.4, w, 2.8, .7); for (const s of [-1, 1]) box(g, d, s * (w / 2 + .3), 1.9, 0, .8, 1.8, 3.2); return g; }
// ---------------------------------------------------------------- the street, night
place('st'); window.BT.street('st', { len: 200, houses: [{ x: -16, side: -1, color: '#a9d3e8', door: '#9b2f2a' }, { x: 0, side: -1, color: '#f3d98b', door: '#2f5a3a' }, { x: 16, side: -1, color: '#f2b8b0', door: '#2f6fd8' }], lamps: [-24, 24], trees: [] });
const stSnow = snow('st', 0, 2, 44, 24, 22, 420);
const watching = board(sets.st, 'SANTA IS\nWATCHING', 4.2, 2.1, -2.3, 4.6, -1.4, { bg: '#fff6e0', ink: '#c81f24' }); box(watching, wood, 0, -2.6, -.1, .4, 3.0, .2);
// ---------------------------------------------------------------- living room with a real window Santa can stand behind
place('liv', { ground: false }); const LIV = sets.liv;
box(LIV, plastic('#8a5a38', { map: noiseTex('#ffffff', 52, [6, 6], 14), rough: .7 }), 0, -.25, 0, 80, .5, 80, { cast: false });
{ const w = plastic('#cfe0c8', { rough: .85 }); // wall with a hole x 1.4..8.6, y 2.8..9.6
  box(LIV, w, -19.3, 12, -12, 41.4, 24, .5); box(LIV, w, 24.3, 12, -12, 31.4, 24, .5); box(LIV, w, 5, 1.4, -12, 7.2, 2.8, .5); box(LIV, w, 5, 16.8, -12, 7.2, 14.4, .5);
  for (const x of [1.4, 8.6]) box(LIV, white, x, 6.2, -11.7, .35, 7.2, .35); for (const y of [2.8, 9.6]) box(LIV, white, 5, y, -11.7, 7.6, .35, .5);
  for (const x of [.3, 9.7]) box(LIV, plastic('#a8303c', { rough: .95 }), x, 6.0, -11.4, 1.4, 8.0, .35);
  const sky = canvasTex(256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#101f52'); g.addColorStop(1, '#3a589c'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = '#eef4ff'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(hash(i, 61) * 256, hash(i, 62) * 256, .8 + hash(i, 63), 0, 7); c.fill(); } });
  box(LIV, new THREE.MeshBasicMaterial({ map: sky }), 5, 8, -20, 24, 22, .1, { cast: false, recv: false }); }
const winSnow = snow('liv', 5, -14.5, 12, 4, 16, 160);
xtree(LIV, -7.4, -8.4, 1.15); garland('liv', -5.5, -.2, 11.4);
const gifts = [present(LIV, -3.6, 0, -5.4, 1.25, '#d8262a', '#f2c230'), present(LIV, -1.2, 0, -5.0, 1.0, '#2f8a4a', '#f4f1ea'), present(LIV, 1.4, 0, -5.4, 1.25, '#2f6fd8', '#f4f1ea')];
const coals = [-3.6, -1.2, 1.4].map((x, i) => coal(LIV, x, .4, [-5.4, -5.0, -5.4][i], 8, 1.1));
// ---------------------------------------------------------------- bedroom to clean
const RM = interior('rm', '#bcd6ee', '#9a6b45'); snowWindow('rm', 6.4, 7.8);
{ const g = group(RM, -4.6, 0, -8.4); box(g, wood, 0, .7, 0, 4.0, .6, 5.0); box(g, white, 0, 1.2, 0, 3.8, .45, 4.8); box(g, plastic('#3fae5a', { rough: .95 }), 0, 1.5, .7, 3.9, .25, 3.4); box(g, white, 0, 1.65, -1.8, 2.4, .45, .9); box(g, wood, 0, 2.0, -2.6, 4.0, 2.6, .3); }
const mess = [...Array(14)].map((_, i) => box(RM, plastic(['#e0453a', '#f2c230', '#2f6fd8', '#f4f1ea', '#8a6ad0'][i % 5], { rough: .9 }), -.6 + (hash(i, 71) - .5) * 7, .12 + (i % 3) * .08, -5 + (hash(i, 72) - .5) * 3.4, .5 + hash(i, 73) * .7, .14, .4 + hash(i, 74) * .5, { ry: i }));
const broom = group(RM, 0, 0, 0); { cyl(broom, plastic('#c99a5a'), 0, 2.4, 0, .12, 3.6, { seg: 8 }); box(broom, plastic('#d9b24a', { rough: .95 }), 0, .55, 0, 1.3, .7, .45); box(broom, plastic('#c83a4a'), 0, .98, 0, 1.36, .2, .5); }
// ---------------------------------------------------------------- kitchen: broccoli, sink, cookie, soup
const KIT = interior('kit', '#f2e0b8', '#9a6b45'); snowWindow('kit', -9, 8);
const snack = group(KIT); box(snack, plastic('#b07a44'), -4, 2.38, -5, 4.6, .3, 2.8); for (const d of [-1, 1]) box(snack, wood, -4 + d * 1.9, 1.12, -5, .35, 2.25, 2.2);
cyl(snack, white, -4, 2.62, -4.4, 1.0, .12, { seg: 28 }); const brocs = [broccoli(snack, -4.45, 2.65, -4.4, .8), broccoli(snack, -3.6, 2.65, -4.2, .7)];
box(KIT, plastic('#f0ece2'), 4.4, 1.5, -10.4, 7.4, 3.0, 2.0); box(KIT, plastic('#8a9098', { rough: .25 }), 4.4, 3.1, -10.4, 7.6, .22, 2.2); box(KIT, plastic('#5a626c', { rough: .25 }), 4.4, 3.2, -10.2, 3.2, .12, 1.4);
{ const tap = plastic('#c8ccd4', { rough: .15 }); cyl(KIT, tap, 4.4, 3.9, -10.9, .14, 1.4, { seg: 10 }); box(KIT, tap, 4.4, 4.6, -10.5, .28, .22, 1.0); }
const washPlate = group(KIT, 4.4, 4.2, -8.9); { const d = cyl(washPlate, white, 0, 0, 0, .9, .14, { seg: 28 }); d.rotation.x = PI / 2; const r = cyl(washPlate, plastic('#5a9ad0'), 0, 0, .08, .62, .03, { seg: 28 }); r.rotation.x = PI / 2; cyl(washPlate, white, 0, 0, .1, .52, .03, { seg: 28 }).rotation.x = PI / 2; glow(washPlate, .5, .5, .3, .7, '#ffffff'); }
const suds = [...Array(12)].map((_, i) => sph(KIT, plastic('#eaf6ff', { transparent: true, opacity: .8, rough: .1 }), 4.4 + (hash(i, 81) - .5) * 2.6, 3.4, -9.4, .14 + hash(i, 82) * .2, { seg: 8, cast: false }));
const times = [1, 2, 3].map((n) => board(KIT, `WASH ${n}`, 3.2, 1.2, 4.4, 8.8, -11.5, { bg: '#f7f4ee', ink: '#2f6fd8' }));
const cookie = group(KIT, 0, 0, 0); { const c = cyl(cookie, plastic('#c98a44'), 0, 0, 0, .5, .18, { seg: 16 }); c.rotation.x = PI / 2; for (const [x, y] of [[.15, .12], [-.2, -.05], [.05, -.22]]) sph(cookie, plastic('#4a2a18'), x, y, .11, .08, { seg: 6 }); }
const plantG = group(KIT, -6.4, 0, -6.4); { cyl(plantG, plastic('#b5623a', { rough: .9 }), 0, .8, 0, .8, 1.6, { r2: 1.1, seg: 18 }); for (let i = 0; i < 11; i++) { const l = sph(plantG, plastic('#3f8a3a', { rough: .8 }), Math.sin(i * 2.3) * .7, 2.0 + (i % 4) * .45, Math.cos(i * 2.3) * .5, .5, { seg: 8, s: [.7, 1.3, .35] }); l.rotation.z = Math.sin(i * 2.3) * -.7; } }
const soupM = plastic('#8fae3a', { rough: .3, emissive: '#4a6a10', ei: .25 });
const bowl = group(KIT, 0, 0, 0); { cyl(bowl, plastic('#e0453a'), 0, 0, 0, .5, .55, { r2: .85, seg: 22 }); cyl(bowl, soupM, 0, .26, 0, .76, .06, { seg: 22 }); }
const stream = [...Array(10)].map(() => sph(KIT, soupM, 0, 0, 0, .2, { seg: 8, cast: false }));
const pot = group(KIT, 2.8, 0, -5.4); { box(pot, plastic('#b07a44'), 0, 2.38, 0, 3.0, .3, 2.2); box(pot, wood, 0, 1.12, 0, .4, 2.25, 1.6); cyl(pot, plastic('#5a6270', { rough: .3 }), 0, 3.15, 0, .95, 1.2, { seg: 24 }); cyl(pot, soupM, 0, 3.77, 0, .88, .06, { seg: 24 }); }
const day2 = board(KIT, 'DAY 2', 3.6, 1.4, 0, 9.6, -11.5, { bg: '#c81f24', ink: '#ffffff', edge: '#8a1418' });
const day9 = board(KIT, 'DAY 9', 3.6, 1.4, -1.6, 9.6, -11.5, { bg: '#c81f24', ink: '#ffffff', edge: '#8a1418' });
// ---------------------------------------------------------------- bathroom: the dog's bath
const BTH = interior('bth', '#cfe8ee', '#8aa0a8'); snowWindow('bth', 6.6, 8);
{ const t = group(BTH, 0, 0, -5.6), m = plastic('#f7f7fa', { rough: .2 }); box(t, m, 0, .5, 0, 5.0, .4, 2.8); for (const d of [-1, 1]) { box(t, m, d * 2.4, 1.45, 0, .3, 1.7, 2.8); box(t, m, 0, 1.45, d * 1.3, 5.0, 1.7, .25); for (const e of [-1, 1]) sph(t, gold, d * 2.1, .2, e * 1.0, .28); } box(t, plastic('#8fd4ff', { transparent: true, opacity: .7, rough: .05 }), 0, 1.75, 0, 4.6, .1, 2.4, { cast: false }); }
const dog = dogAt(BTH, -.2, 1.15, -5.6, .5);
const foam = [...Array(26)].map((_, i) => sph(BTH, plastic('#ffffff', { rough: .3 }), (hash(i, 91) - .5) * 4.2, 2.0 + hash(i, 92) * .4, -5.0 + (hash(i, 93) - .5) * 1.6, .18 + hash(i, 94) * .3, { seg: 8, cast: false }));
// ---------------------------------------------------------------- our porch at night
place('por'); window.BT.house('por', 0, 0, -1, { color: '#f3d98b', door: '#9b2f2a', roof: '#8a3b32', mailbox: false, chimney: true });
const porSnow = snow('por', 0, 8, 26, 10, 18, 300);
box(sets.por, wood, -.7, 1.15, 1.6, 2.6, .25, 1.4); box(sets.por, wood, -.7, 2.2, .85, 2.6, 2.0, .2); for (const d of [-1, 1]) box(sets.por, wood, -.7 + d * 1.1, .8, 1.6, .25, .7, 1.2);
const porGarland = group(sets.por); for (let i = 0; i < 22; i++) { const x = -2.4 + i * .36; sph(porGarland, plastic('#2f7a3c'), x, 6.85 - Math.abs(Math.sin(i * .45)) * .3, 5.35, .24, { seg: 7, cast: false }); if (i % 3 === 0) sph(porGarland, plastic(BALLS[i % 5], { emissive: BALLS[i % 5], ei: 1 }), x, 6.6, 5.5, .13, { seg: 8, cast: false }); }
// ---------------------------------------------------------------- the couch room (Mom's "traffic")
const CCH = interior('cch', '#c9b6e4', '#8a5a38'); snowWindow('cch', 7, 8);
couch(CCH, -1, -7.4, '#3f8a8a', 8.4);
{ box(CCH, dark, 6.6, 3.2, -8, .3, 2.6, 4.0); box(CCH, flat('#7ac8ff'), 6.43, 3.2, -8, .05, 2.2, 3.6, { cast: false }); box(CCH, wood, 6.6, 1.0, -8, 1.6, 2.0, 4.4); }
const day15 = board(CCH, 'DAY 15', 3.9, 1.4, -1, 9.4, -11.5, { bg: '#c81f24', ink: '#ffffff', edge: '#8a1418' });
// ---------------------------------------------------------------- the two pages
const momPage = page('por', 'MOM\nMOM\nMOM', .2, 5.0, 8.6, 4.6, 4.6);
const leoPage = page('liv', 'LEO, DAY 1\nLAUGHED AT\nHIS MOTHER', 0, 6.6, -.9, 5.6, 4.2);
// ---------------------------------------------------------------- cast
const B = hero();
const S0 = santa('santa');
const mom = person('mom', { skin: '#d9a072', shirt: '#c8424a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2f3a52', shoes: '#7a3a2a', hair: 'bun', hairColor: '#4a2a18', scale: 1.0 });
const dad = person('dad', { skin: '#c68a5e', shirt: '#3f6a9a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'short', hairColor: '#2a1a10', scale: 1.06 });
const gran = person('gran', { skin: '#d9a072', shirt: '#7a5aa8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#5a4a6a', shoes: '#3a2a20', hair: 'none', glasses: true, scale: .94 });
{ const m = plastic('#b4b0a8', { rough: .9 }); for (let i = 0; i < 20; i++) { const u = i / 20 * 2 * PI; sph(gran.head, m, Math.sin(u) * .5, .55 + (i % 2) * .08, Math.cos(u) * .45 - .1, .2, { seg: 8 }); } sph(gran.head, m, 0, .72, -.1, .46); sph(gran.head, m, 0, 1.1, -.35, .3); for (const u of [-1.9, -2.5, 3.14, 2.5, 1.9]) sph(gran.head, m, Math.sin(u) * .58, .1, Math.cos(u) * .58, .26, { seg: 8 }); }
const kid = person('kid', { skin: 'light', shirt: '#2f8a8a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e4e4ea', shoeMark: '#e4e4ea', hair: 'curly', hairColor: '#c8642a', scale: .84 });
const redBook = carry(S0, '#c81f24', undefined, .85), newBook = carry(S0, '#2f8a4a', 'LEO', 1.25);
const phone = group(mom.armR.k, 0, -1.2, .15); box(phone, dark, 0, 0, 0, .42, .8, .16); box(phone, flat('#7ac8ff'), 0, 0, .09, .32, .6, .02, { cast: false });
const halo = new THREE.Mesh(new THREE.TorusGeometry(.6, .11, 10, 32), plastic('#ffd21e', { emissive: '#ffd21e', ei: 1.2 })); halo.rotation.x = PI / 2; halo.position.y = 1.2; B.head.add(halo);
const sit = (t, face = 'smile', o = {}) => ({ t, do: 'sit', drop: .55, face, ...o });
const bubLove = bubble('kit', 'I LOVE IT!', 1.0, 7.8, -6.0, 3.8, W(9, 'loved') - .2, W(9, 'poured') - .15);
const bubTraffic = bubble('cch', "I'M STUCK\nIN TRAFFIC!", 1.6, 7.0, -4.6, 4.6, W(10, 'stuck') - .2, L(11));
const bubPick = bubble('liv', 'NOW I PICK\nYOU!', .6, 8.4, -5.0, 4.6, W(15, 'so'), L(16));
const zzz = bubble('por', 'Z Z Z', -1.6, 5.9, 4.9, 1.9, W(6, 'asleep') - .1, W(6, 'so') - .1);
// ---------------------------------------------------------------- action
act(B, [...start('st', [-30, 30], 0),
  put('rm', L(2), [0, -6.5], 0), put('liv', L(2), [-1.6, -5.6], 45), { t: L(2), do: 'idle', face: 'surprised', look: [5, 6, -13.6] }, { t: W(2, 'decided'), do: 'idle', face: 'determined', yaw: 0 }, { t: W(2, 'perfect'), do: 'idle', face: 'grin' },
  put('rm', L(3), [1.0, -5.6], 0), { t: L(3), do: 'hold', face: 'determined' },
  put('kit', W(3, 'ate') - .15, [-4, -6.6], 0), { t: W(3, 'ate') - .15, do: 'eat', face: 'worried' }, { t: W(3, 'broccoli') + .2, do: 'eat', face: 'grin' },
  put('bth', W(3, 'gave') - .1, [3.6, -5.0], -70), { t: W(3, 'gave') - .1, do: 'reach', face: 'grin' },
  put('liv', L(4), [-2.6, -6.0], 70), { t: L(4), do: 'wave', face: 'hopeful', look: [5, 6, -13.6] },
  put('kit', L(5), [2.6, -8.2], 60), { t: L(5), do: 'hold', face: 'smile' }, { t: W(5, 'washed'), do: 'hold', face: 'determined' }, { t: W(5, 'three'), do: 'hold', face: 'worried' },
  put('por', L(6), [6.6, 7.0], -130), { t: L(6), do: 'walk', path: [[2.8, 3.2]], speed: 3.6, face: 'surprised', endYaw: -80 }, { t: W(6, 'opened') - .2, do: 'reach', face: 'determined', yaw: -80 },
  put('por', L(7), [3.6, 6.4], -30), { t: L(7), do: 'gasp', face: 'surprised', look: [.2, 5, 8.6] },
  put('liv', L(11), [-30, 30], 0),
  put('liv', L(13), [-1.0, -2.4], 0), { t: L(13), do: 'laugh', face: 'laugh' }, { t: W(13, 'tapped') + .15, do: 'idle', face: 'surprised', yaw: 120 },
  { t: L(14), do: 'gasp', face: 'surprised', yaw: 100 }, { t: L(15), do: 'idle', face: 'worried', yaw: 100 },
  put('liv', L(17), [-1.0, -3.0], 0), { t: L(17), do: 'shrug', face: 'worried' }, { t: W(17, 'notebook'), do: 'idle', face: 'hopeful' }]);
act(S0, [...start('st', [2.2, -.4], -8), { t: 0, do: 'hold', face: 'grin' }, { t: W(0, 'watches'), do: 'hold', face: 'determined', yaw: 14 },
  put('liv', L(1), [30, 30], 0), put('liv', L(2), [5.4, -13.6], -10), { t: L(2), do: 'hold', face: 'smile' },
  put('liv', L(4), [4.6, -13.6], -15), { t: L(4), do: 'hold', face: 'determined' },
  put('liv', L(5), [5.4, -13.6], 60), { t: L(5), do: 'hold', face: 'determined' },
  put('por', L(6), [-.7, 2.1], 0), sit(L(6), 'sleep', { drop: .6, arms: 'hold' }),
  put('liv', L(11), [3.2, -5.2], -40), { t: L(11), do: 'hold', face: 'determined' },
  put('liv', L(13), [4.6, -5.6], -60), { t: L(13), do: 'idle', face: 'determined' }, { t: W(13, 'Santa') - .1, do: 'walk', path: [[1.0, -3.0]], speed: 6, endYaw: -70, face: 'determined' }, { t: W(13, 'tapped'), do: 'reach', face: 'determined' },
  put('liv', L(14), [2.4, -2.8], -15), { t: L(14), do: 'hold', face: 'determined' }, { t: L(15), do: 'point', face: 'determined', yaw: -35 }, { t: W(15, 'so'), do: 'point', face: 'grin', yaw: -30 },
  put('liv', L(16), [4.4, -2.4], -30), { t: L(16), do: 'hold', face: 'grin' },
  put('liv', L(17), [2.8, -5.4], -10), { t: L(17), do: 'hold', face: 'grin' }]);
act(mom, [...start('st', [-30, 40], 0),
  put('liv', L(5), [-30, 30], 0),
  put('kit', L(8), [-1.4, -5.6], 20), { t: L(8), do: 'eat', face: 'grin' }, { t: W(8, 'blamed') - .1, do: 'point', face: 'surprised', yaw: 80 },
  put('kit', L(9), [-1.0, -6.2], 50), { t: L(9), do: 'hold', face: 'grin' }, { t: W(9, 'poured') - .1, do: 'idle', face: 'determined', yaw: -90 }, { t: W(9, 'poured'), do: 'reach', face: 'determined', yaw: -90 },
  put('cch', L(10), [-1.6, -7.0], 25), sit(L(10), 'grin', { drop: .35, legsOut: true }), sit(W(10, 'stuck'), 'worried', { drop: .35, legsOut: true }), put('cch', W(10, 'while'), [2.2, -6.6], 90), { t: W(10, 'while'), do: 'fall', tilt: -1.45, lift: 2.1, face: 'laugh' },
  put('liv', L(11), [-2.4, -4.6], 45), { t: L(11), do: 'idle', face: 'surprised' }, { t: W(11, 'bad'), do: 'gasp', face: 'worried' },
  put('liv', L(12), [-1.0, -8.0], 0), { t: L(12), do: 'cheer', face: 'grin' }, { t: W(12, 'opened'), do: 'reach', face: 'hopeful' }, { t: W(12, 'full'), do: 'gasp', face: 'surprised' }, { t: W(12, 'coal'), do: 'sad', face: 'cry' },
  put('liv', L(13), [-4.4, -8.0], 30), { t: L(13), do: 'sad', face: 'cry' }, gone(L(14))]);
act(dad, [...start('st', [-34, 40], 0), put('kit', L(8), [3.0, -5.8], -40), { t: L(8), do: 'idle', face: 'neutral' }, { t: W(8, 'blamed'), do: 'shrug', face: 'surprised' }, put('st', L(9), [-34, 40], 0)]);
act(gran, [...start('st', [-38, 40], 0), put('kit', L(9), [3.0, -7.2], -30), { t: L(9), do: 'talk', face: 'grin' }, { t: W(9, 'loved'), do: 'cheer', face: 'grin' }, { t: W(9, 'poured'), do: 'idle', face: 'smile', yaw: 40 }, put('st', L(10), [-38, 40], 0)]);
act(kid, [...start('st', [-42, 40], 0), put('liv', L(1), [-1.0, -7.8], 0), { t: L(1), do: 'cheer', face: 'grin' }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised' }, { t: W(1, 'coal'), do: 'sad', face: 'cry' }, put('st', L(2), [-42, 40], 0)]);
// ---------------------------------------------------------------- frame
const boards = [watching, ...times, day2, day9, day15];
function tick(tt, s) {
  tickBubbles(tt);
  const show = s.show || []; for (const g of boards) g.visible = show.includes(g);
  stSnow.tick(tt); winSnow.tick(tt); porSnow.tick(tt);
  redBook.visible = tt < L(14); redBook.userData.pen.visible = win(tt, L(4), L(6)); newBook.visible = tt >= L(14); newBook.userData.pen.visible = win(tt, L(16), L(17));
  if (win(tt, L(6), L(7))) redBook.userData.pen.visible = false;
  halo.visible = win(tt, W(2, 'perfect'), L(6));
  phone.visible = win(tt, L(10), L(11));
  // presents and coal: the neighbour's box at the rule, Mom's boxes on Christmas morning
  const open1 = clamp((tt - W(1, 'boom')) / .25, 0, 1), open2 = clamp((tt - W(12, 'opened') - .15) / .3, 0, 1);
  gifts.forEach((g, i) => { g.visible = win(tt, L(1), L(2)) ? i === 1 : win(tt, L(12), L(14)); g.userData.lid.rotation.x = -2.2 * (win(tt, L(1), L(2)) ? open1 : tt >= L(12) ? open2 : 0); });
  coals.forEach((c, i) => { const t0 = win(tt, L(1), L(2)) ? W(1, 'coal') - .2 : W(12, 'full') + i * .12; const on = (win(tt, L(1), L(2)) ? i === 1 : win(tt, L(12), L(14))) && tt >= t0; c.visible = on; if (on) c.position.y = .2 + 1.6 * backOut(clamp((tt - t0) / .3, 0, 1)); });
  // chores
  const sweep = Math.sin(tt * 9); broom.position.set(1.0 + sweep * .7, 0, -4.4); broom.rotation.z = -sweep * .25;
  mess.forEach((m, i) => { m.visible = tt < W(3, 'cleaned') + .12 + i * .045; });
  snack.visible = win(tt, L(3), L(4)); pot.visible = win(tt, L(9), W(9, 'poured') - .1); plantG.visible = win(tt, L(9), L(10));
  brocs[0].visible = tt < W(3, 'broccoli') + .25;
  foam.forEach((f, i) => { f.position.y = 2.0 + hash(i, 92) * .4 + Math.sin(tt * 4 + i) * .12; }); dog.rotation.y = .5 + Math.sin(tt * 7) * .08;
  washPlate.position.x = 4.4 + Math.sin(tt * 11) * .25; washPlate.rotation.z = tt * 3;
  suds.forEach((b, i) => { const u = (tt * .8 + hash(i, 83)) % 1; b.position.y = 3.35 + u * 1.3; b.visible = win(tt, L(5), L(6)); });
  const n = tt < W(5, 'washed') ? 0 : tt < W(5, 'three') ? 1 : 2; times.forEach((b, i) => { b.visible = show.includes(b) && i === n; });
  washPlate.visible = win(tt, L(5), L(6));
  // Mom's month
  cookie.visible = win(tt, L(8), L(9)) && tt < W(8, 'blamed') - .1; cookie.position.set(-1.1, 4.3, -4.7); cookie.scale.setScalar(1.3 - .5 * clamp((tt - L(8) - .5) / 1.2, 0, 1));
  const pour = clamp((tt - W(9, 'poured')) / .3, 0, 1); bowl.visible = win(tt, L(9), L(10)); bowl.position.set(lerp(.4, -4.9, pour), 4.4, -6.0); bowl.rotation.z = pour * 1.9;
  stream.forEach((d, i) => { const u = (tt * 2.2 + i / 10) % 1, on = win(tt, W(9, 'poured') + .25, L(10)); d.visible = on; d.position.set(-5.5 - u * .8, 4.2 - u * u * 2.4, -6.1); });
  momPage.visible = win(tt, L(7), L(8)); leoPage.visible = win(tt, L(16), L(17));
}
const S = shooter(tick);
const BX = (set, x, y, z, w, h) => anchor(set, x, y, z, w, h);
S(0, 'st', { fit: ['santa', watching], yaw: 0, height: 1.0, fov: 38, margin: .06 }, { look: 'sunset', show: [watching], tag: 'hook: Santa is watching' });
S(W(0, 'watches') - .05, 'st', { fit: ['santa', BX('st', 2.2, 5.6, -1, 5, 3)], yaw: 16, height: .8, fov: 38 }, { look: 'sunset', tag: 'every single day' });
S(L(1), 'liv', { fit: ['kid', BX('liv', -1.2, 2, -5, 5, 4)], yaw: 0, height: 2.6, fov: 42 }, { tag: 'bad: presents' });
S(W(1, 'boom') - .05, 'liv', { fit: [BX('liv', -1.2, 2.2, -5.0, 3.4, 3.6)], yaw: 8, height: 3.4, fov: 40 }, { tag: 'boom: coal' });
S(L(2), 'liv', { fit: ['B', BX('liv', 4.4, 6.0, -13, 4.6, 4.4)], yaw: -18, height: .8, fov: 38 }, { tag: 'he picked me' });
S(W(2, 'decided') - .05, 'liv', { fit: ['B', BX('liv', -1.6, 6.0, -5.6, 2.6, 1.4)], yaw: 0, height: .8, fov: 36 }, { tag: 'most perfect kid' });
S(L(3), 'rm', { fit: ['B', BX('rm', .4, 1.4, -5, 6.6, 3)], yaw: 0, height: 3.0, fov: 44 }, { tag: 'cleaned my room' });
S(W(3, 'ate') - .1, 'kit', { fit: ['B', BX('kit', -4, 3.0, -4.6, 3.4, 2)], yaw: 0, height: 1.8, fov: 40 }, { tag: 'ate my broccoli' });
S(W(3, 'gave') - .05, 'bth', { fit: ['B', BX('bth', 0, 2.6, -5.6, 5.4, 4)], yaw: 0, height: 2.4, fov: 44 }, { tag: 'bath for the dog' });
S(L(4), 'liv', { fit: ['santa', BX('liv', 5, 6.2, -12, 7.4, 7.2)], yaw: -6, height: .2, fov: 40 }, { tag: 'Santa at the window, writing' });
S(W(4, 'writing') - .05, 'liv', { fit: ['B', 'santa', BX('liv', 5, 6, -12, 7, 6)], yaw: 12, height: 1.4, fov: 42 }, { tag: 'big red notebook' });
S(L(5), 'liv', { fit: ['santa', BX('liv', 5, 6.2, -12, 7.4, 7.2)], yaw: 8, height: .2, fov: 40 }, { tag: 'never looked at me' });
S(W(5, 'not') - .05, 'kit', { fit: ['B', BX('kit', 4.4, 4.2, -9.4, 4.6, 3), times[2]], yaw: -16, height: 2.0, fov: 44 }, { show: times, tag: 'same plate three times' });
S(L(6), 'por', { fit: ['santa', zzz, BX('por', 2.8, 3, 3, 2, 5)], yaw: 6, height: 1.6, fov: 44 }, { look: 'sunset', tag: 'asleep on our porch' });
S(W(6, 'so') - .05, 'por', { fit: ['santa', 'B', BX('por', .4, 3, 2.4, 5, 4)], yaw: 4, height: 1.8, fov: 40 }, { look: 'sunset', tag: 'I open the notebook' });
S(L(7), 'por', { fit: [momPage], yaw: 0, height: .4, fov: 40, margin: .2, lookY: -1.9 }, { look: 'sunset', tag: 'every page is Mom' });
S(L(8), 'kit', { fit: ['mom', 'dad', day2], yaw: 0, height: 1.4, fov: 44 }, { grade: 'warm', show: [day2], tag: 'day two: the cookie' });
S(L(9), 'kit', { fit: ['mom', 'gran', day9, bubLove], yaw: 0, height: 1.8, fov: 46 }, { grade: 'warm', show: [day9], tag: 'day nine: soup' });
S(W(9, 'poured') - .08, 'kit', { fit: ['mom', BX('kit', -5.8, 3, -6.2, 3, 5)], yaw: 6, height: 2.0, fov: 42 }, { grade: 'warm', tag: 'into the plant' });
S(L(10), 'cch', { fit: ['mom', day15, bubTraffic, BX('cch', -1, 2, -7, 8, 3)], yaw: 0, height: 2.0, fov: 46 }, { grade: 'warm', show: [day15], tag: 'day fifteen: traffic' });
S(W(10, 'while') - .05, 'cch', { fit: [BX('cch', -1, 3.0, -7, 8.4, 4), bubTraffic], yaw: 6, height: 2.6, fov: 42 }, { grade: 'warm', tag: 'lying on the couch' });
S(L(11), 'liv', { fit: ['mom', 'santa', BX('liv', .4, 3, -5, 5, 4)], yaw: 0, height: 1.8, fov: 42 }, { tag: 'Santa had picked Mom' });
S(L(12), 'liv', { fit: ['mom', BX('liv', -1.1, 2, -5.2, 7.6, 3.6)], yaw: 0, height: 2.8, fov: 44 }, { tag: 'Christmas morning' });
S(W(12, 'full') - .08, 'liv', { fit: [BX('liv', -1.1, 1.8, -5.2, 7.0, 3.2)], yaw: 0, height: 4.6, fov: 42 }, { tag: 'full of coal' });
S(L(13), 'liv', { fit: ['B', BX('liv', 1.6, 3, -3.6, 6.6, 4.4)], yaw: 0, height: 1.6, fov: 42 }, { tag: 'still laughing' });
S(L(14), 'liv', { fit: ['santa', 'B'], yaw: 6, height: 1.0, fov: 40 }, { tag: 'a new notebook' });
S(W(14, 'name') - .1, 'liv', { fit: [BX('liv', 2.6, 3.6, -2.2, 2.6, 3.0)], yaw: -4, height: .8, fov: 34 }, { tag: 'my name on it' });
S(L(15), 'liv', { fit: ['santa', 'B', bubPick], yaw: 0, height: 1.2, fov: 42 }, { tag: 'you read my notes' });
S(L(16), 'liv', { fit: [leoPage], yaw: 0, height: .2, fov: 40, margin: .2, lookY: -2.0 }, { tag: 'day one: laughed at his mother' });
S(L(17), 'liv', { fit: ['B', 'santa'], yaw: 0, height: 1.4, fov: 42 }, { tag: 'question' });
// ---------------------------------------------------------------- sound effects
const ding = (t, db = -7, rate = 1) => cue(t, 'ding', { db, rate });
ding(W(0, 'Santa'), -12, 1.5); cue(.05, 'wind', { db: -16, dur: 2.0 });
cue(W(1, 'boom'), 'poof', { db: -8 }); cue(W(1, 'coal'), 'thud', { db: -8 });
ding(W(2, 'perfect'), -10, 1.6); cue(W(3, 'cleaned'), 'whoosh', { db: -13 }); cue(W(3, 'broccoli'), 'tap', { db: -11, rate: .8 }); cue(W(3, 'bath'), 'poof', { db: -13, rate: 1.5 });
cue(W(4, 'writing'), 'paper', { db: -10 }); cue(W(5, 'washed'), 'plate', { db: -12 }); cue(W(5, 'three'), 'plate', { db: -11, rate: 1.2 });
cue(W(6, 'opened'), 'paper', { db: -9 }); cue(L(7), 'paper', { db: -10, rate: .9 });
cue(L(8) + .5, 'tap', { db: -12, rate: 1.5 }); cue(W(8, 'blamed'), 'whoosh', { db: -14 });
ding(W(9, 'loved'), -13, 1.3); cue(W(9, 'poured') + .25, 'cloth', { db: -12, rate: 1.4 });
ding(L(10), -12, 1.0); cue(W(11, 'bad'), 'thud', { db: -10 });
cue(W(12, 'opened') + .15, 'cloth', { db: -10 }); cue(W(12, 'full') + .1, 'thud', { db: -9 }); cue(W(12, 'coal'), 'thud', { db: -8, rate: 1.2 });
cue(W(13, 'tapped'), 'tap', { db: -8 }); cue(W(14, 'holding'), 'paper', { db: -10 }); cue(W(15, 'so'), 'poof', { db: -12 });
cue(W(16, 'wrote'), 'paper', { db: -9 }); ding(W(16, 'mother'), -10, .7);
