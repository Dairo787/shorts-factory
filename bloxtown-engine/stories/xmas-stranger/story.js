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
function turkey(set, x, y, z, s = 1) {
  const g = group(sets[set], x, y, z); g.scale.setScalar(s); const m = plastic('#b06a26', { rough: .35 }), d = plastic('#8e4f1a', { rough: .4 });
  cyl(g, white, 0, .08, 0, 1.8, .16, { seg: 28 }); sph(g, m, 0, .8, 0, 1.0, { seg: 22, s: [1.35, .8, 1.0] });
  for (const k of [-1, 1]) { const leg = group(g, k * 1.0, .85, .5); leg.rotation.set(.5, 0, -k * .75); cyl(leg, d, 0, .35, 0, .34, .8, { r2: .16, seg: 12 }); cyl(leg, white, 0, .92, 0, .1, .4, { seg: 8 }); sph(leg, white, 0, 1.14, 0, .17, { seg: 8 }); }
  for (let i = 0; i < 6; i++) sph(g, plastic('#3f8a3a'), Math.sin(i * 1.05) * 1.55, .24, Math.cos(i * 1.05) * 1.3, .22, { seg: 7 });
  return g;
}
function iceOn(set, x, y, z) {
  const g = group(sets[set], x, y, z); const m = plastic('#8fd4ff', { transparent: true, opacity: .55, rough: .08, emissive: '#4aa8e8', ei: .35 });
  box(g, m, 0, 1.1, 0, 3.9, 2.2, 3.0, { cast: false });
  for (let i = 0; i < 9; i++) cyl(g, m, (hash(i, 21) - .5) * 3.4, 2.5 + hash(i, 22) * .3, (hash(i, 23) - .5) * 2.4, .26, .7 + hash(i, 24) * .6, { r2: .02, seg: 6, cast: false });
  for (let i = 0; i < 7; i++) { const c = cyl(g, m, -1.7 + i * .57, -.05, 1.55, .12, .5 + hash(i, 25) * .4, { r2: .02, seg: 6, cast: false }); c.rotation.x = PI; }
  return g;
}
function dinnerTable(set, x, z, w = 9.4) {
  const s = sets[set]; box(s, plastic('#b23a3a', { rough: .9 }), x, 2.38, z, w, .3, 3.6); box(s, white, x, 2.55, z, w * .55, .06, 3.62, { cast: false });
  for (const dx of [-w / 2 + .5, w / 2 - .5]) for (const dz of [-1.4, 1.4]) box(s, wood, x + dx, 1.12, z + dz, .4, 2.25, .4);
}
const plateAt = (set, x, z) => { cyl(sets[set], white, x, 2.62, z, .62, .1, { seg: 24 }); box(sets[set], plastic('#c8ccd4', { rough: .25 }), x + .85, 2.6, z, .12, .08, 1.0); };
function candle(set, x, z) { const s = sets[set]; cyl(s, white, x, 3.05, z, .13, .9, { seg: 10 }); const f = sph(s, plastic('#ffb02a', { emissive: '#ffb02a', ei: 1.6 }), x, 3.66, z, .14, { seg: 8, s: [.8, 1.5, .8], cast: false }); glow(s, x, 3.66, z, 1.5, '#ffc866'); return f; }
function chair(set, x, z, col = '#8a5a34') { const g = group(sets[set], x, 0, z), m = plastic(col, { rough: .7 }); box(g, m, 0, 1.0, .1, 2.5, .3, 1.8); box(g, m, 0, 2.7, -.85, 2.7, 5.2, .3); for (const d of [-1, 1]) { sph(g, gold, d * 1.2, 5.45, -.85, .24); box(g, m, d * 1.05, .45, .7, .3, .9, .3); } return g; }
function cat(parent, x, y, z) {
  const g = group(parent, x, y, z), m = plastic('#d98a3a', { rough: .8 }), d = plastic('#a86224'), e = plastic('#2a5a2a', { rough: .2 });
  sph(g, m, 0, .75, 0, .62, { s: [1, 1.15, 1.1] }); sph(g, m, 0, 1.75, .2, .52); sph(g, white, 0, 1.6, .62, .2, { s: [1.3, .8, .8] });
  for (const k of [-1, 1]) { cyl(g, m, k * .3, 2.26, .2, .2, .42, { r2: .01, seg: 8 }); sph(g, e, k * .2, 1.85, .66, .09); box(g, white, k * .28, .14, .6, .3, .28, .4); }
  const t = cyl(g, d, .62, .7, -.45, .14, 1.4, { r2: .1, seg: 8 }); t.rotation.z = -.7;
  return g;
}
function smoke(set, x, y, z) { const m = plastic('#5a5a60', { transparent: true, opacity: .6 }); const p = [...Array(9)].map(() => sph(sets[set], m, x, y, z, .35, { seg: 8, cast: false })); return (t) => p.forEach((o, i) => { const u = (t * .7 + i / 9) % 1; o.position.set(x + Math.sin(u * 7 + i) * .4, y + u * 2.6, z); o.scale.setScalar(.4 + u * 1.3); }); }
function bed(set, x, z, col = '#3f6fb0') { const g = group(sets[set], x, 0, z); box(g, wood, 0, .55, 0, 3.0, .5, 5.4); box(g, white, 0, .98, 0, 2.8, .4, 5.2); box(g, plastic(col, { rough: .95 }), 0, 1.25, .8, 2.9, .22, 3.6); box(g, white, 0, 1.4, -2.0, 2.0, .45, .9); box(g, wood, 0, 1.6, -2.85, 3.0, 2.4, .3); box(g, wood, 0, 1.0, 2.8, 3.0, 1.2, .3); return g; }
function ladder(set, x, z, h = 11) { const g = group(sets[set], x, 0, z), m = plastic('#c99a5a', { rough: .6 }); for (const d of [-1, 1]) box(g, m, d * 1.05, h / 2, 0, .3, h, .4); for (let y = .9; y < h - .3; y += 1.05) box(g, m, 0, y, 0, 2.0, .22, .34); return g; }
function frontDoor(set, x, z) {
  const s = sets[set]; box(s, white, x, 3.9, z, 4.4, 7.8, .2); box(s, flat('#22346a'), x, 3.6, z + .12, 3.6, 7.0, .06, { cast: false });
  box(s, flat('#eef4ff'), x, .5, z + .17, 3.6, .9, .04, { cast: false }); for (let i = 0; i < 40; i++) sph(s, flat('#ffffff'), x + (hash(i, 31) - .5) * 3.4, 1 + hash(i, 32) * 6, z + .18, .07, { seg: 6, cast: false });
  const hinge = group(s, x - 1.8, 0, z + .3); box(hinge, plastic('#9b2f2a', { rough: .5 }), 1.8, 3.6, 0, 3.6, 7.0, .2); sph(hinge, gold, 3.1, 3.4, .2, .2);
  for (let i = 0; i < 10; i++) { const u = i / 10 * 2 * PI; sph(hinge, plastic(i % 3 ? '#2f7a3c' : '#e0453a'), 1.8 + Math.sin(u) * .75, 5.2 + Math.cos(u) * .75, .2, .28, { seg: 8 }); }
  return hinge;
}
// ---------------------------------------------------------------- dining room
const DIN = interior('din', '#d9c3a0', '#8a5a38');
snowWindow('din', -8.6, 7.6); snowWindow('din', 8.6, 7.6); garland('din', -6, 6, 11.6); xtree(DIN, -7.6, -8.6, 1.05);
dinnerTable('din', 0, -3.6);
const chairC = chair('din', 0, -6.6); chair('din', -3.2, -6.6); chair('din', 3.2, -6.6);
for (const x of [-3.2, 0, 3.2]) plateAt('din', x, -4.6);
candle('din', -1.65, -2.3); candle('din', 1.65, -2.3);
const bird = turkey('din', 0, 2.55, -2.9, .9);
const ice = iceOn('din', 0, 2.55, -2.9);
const rule = board(DIN, 'CHRISTMAS DINNER:\nINVITE A STRANGER', 8.4, 2.7, 0, 9.3, -11.55, { bg: '#fff6e0', ink: '#b8322a' });
const strangerTag = board(DIN, 'STRANGER', 2.6, .9, 0, 5.5, -7.1, { bg: '#ffd21e', ink: '#1b1c22' });
const dadTag = board(DIN, 'DAD', 1.8, .9, 0, 6.3, -7.1, { bg: '#f7f4ee', ink: '#1b1c22', edge: '#8a5a34' });
const lastXmas = board(DIN, 'LAST\nCHRISTMAS', 5.4, 2.9, 0, 9.1, -11.5, { bg: '#1b1c22', ink: '#ffd21e', edge: '#5a5a66' });
// ---------------------------------------------------------------- kitchen
const KIT = interior('kit', '#bfd8c8', '#9a6b45');
snowWindow('kit', -9, 8);
{ box(KIT, plastic('#f0ece2'), 0, 1.7, -10.6, 20, 3.4, 2.2); box(KIT, wood, 0, 3.55, -10.6, 20.2, .3, 2.4); box(KIT, wood, -1.4, 6.0, -11.0, 7.6, .3, 1.6); box(KIT, wood, -1.4, 8.6, -11.0, 7.6, .3, 1.6);
  for (const x of [-4.4, -3.2, 1.2]) cyl(KIT, plastic(x < 0 ? '#c8553f' : '#3f6fb0'), x, 6.75, -11.0, .45, 1.2, { seg: 14 }); for (const x of [-4, -2.6, -1.2, .2, 1.6]) box(KIT, plastic(['#e0a92a', '#c8553f', '#3fae5a'][Math.abs(Math.round(x)) % 3]), x, 9.3, -11.0, .9, 1.1, .8); }
// the cookie jar stands behind the flour bag on the shelf
const jar = group(KIT, -.6, 6.15, -10.95); { cyl(jar, plastic('#cfe8ff', { transparent: true, opacity: .45, rough: .05 }), 0, .8, 0, .75, 1.6, { seg: 20, cast: false }); cyl(jar, plastic('#c83a4a'), 0, 1.72, 0, .8, .25, { seg: 20 }); for (let i = 0; i < 7; i++) { const c = cyl(jar, plastic('#c98a44'), (hash(i, 41) - .5) * .5, .25 + i * .2, (hash(i, 42) - .5) * .4, .44, .16, { seg: 14 }); c.rotation.set(hash(i, 43) * .6, 0, hash(i, 44) * .6); sph(c, plastic('#4a2a18'), .1, .09, .2, .07, { seg: 6 }); sph(c, plastic('#4a2a18'), -.2, .09, -.05, .07, { seg: 6 }); } }
const flour = group(KIT, -.6, 6.15, -10.1); { const tex = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f5a8f'; c.fillRect(0, 90, w, 130); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 72px Poppins'; c.fillText('FLOUR', w / 2, 157); }, { scale: 2 });
  box(flour, plastic('#efe6d2', { rough: .95 }), 0, 1.0, 0, 1.9, 2.0, .9); box(flour, new THREE.MeshBasicMaterial({ map: tex, fog: false }), 0, 1.0, .47, 1.85, 1.95, .02, { cast: false }); box(flour, plastic('#e0d6bc'), 0, 2.12, 0, 1.6, .25, .6); }
// stove and the burnt potatoes
const stove = group(KIT, 6.4, 0, -6.0); { box(stove, plastic('#d8dce4', { rough: .35 }), 0, 1.7, 0, 3.4, 3.4, 2.4); box(stove, dark, 0, 3.46, 0, 3.3, .1, 2.3); box(stove, dark, 0, 1.6, 1.22, 2.4, 1.5, .06); cyl(stove, dark, 0, 3.75, 0, 1.15, .5, { seg: 24 }); box(stove, dark, -1.75, 3.85, 0, 1.3, .18, .3);
  for (let i = 0; i < 8; i++) sph(stove, plastic(i % 3 ? '#17120e' : '#3a2414', { rough: .9 }), Math.sin(i * 2.4) * .6, 4.1 + (i % 2) * .16, Math.cos(i * 2.4) * .55, .36, { seg: 9 }); }
const burnt = smoke('kit', 6.4, 4.5, -6.0);
const tuesday = board(KIT, 'TUESDAY', 4.6, 1.5, 6.4, 9.2, -11.5, { bg: '#f7f4ee', ink: '#b8322a' });
// ---------------------------------------------------------------- living room (the vase)
const LIV = interior('liv', '#c9b6e4', '#8a5a38');
snowWindow('liv', -8.4, 8); garland('liv', -5, 5, 11.4);
{ box(LIV, wood, 2.2, 1.6, -7, 2.6, .25, 2.0); for (const d of [-1, 1]) box(LIV, wood, 2.2 + d * 1.05, .75, -7, .25, 1.5, 1.6); }
const vaseM = plastic('#2f6fd8', { rough: .2 });
const vase = group(LIV, 2.2, 1.75, -7); { sph(vase, vaseM, 0, .8, 0, .85, { s: [1, 1.1, 1] }); cyl(vase, vaseM, 0, 1.95, 0, .34, .8, { r2: .55, seg: 18 }); cyl(vase, vaseM, 0, .06, 0, .45, .14, { seg: 16 }); sph(vase, white, .34, 1.05, .74, .14, { seg: 8 }); }
const shards = group(LIV, 2.2, 0, -5.2); for (let i = 0; i < 16; i++) { const p = box(shards, vaseM, (hash(i, 51) - .5) * 3.4, .12 + hash(i, 52) * .2, (hash(i, 53) - .5) * 1.8, .35 + hash(i, 54) * .5, .12, .3 + hash(i, 55) * .4); p.rotation.set(hash(i, 56), hash(i, 57) * 6, hash(i, 58)); }
const kitty = cat(LIV, 5.0, 0, -5.4); kitty.rotation.y = -.5; kitty.scale.setScalar(1.25);
// ---------------------------------------------------------------- hallway: front door, bathroom door, ladder
const HALL = interior('hall', '#e3d2b4', '#7a4e30');
const hinge = frontDoor('hall', -7.4, -11.6);
{ box(HALL, white, -.6, 3.9, -11.6, 4.0, 7.8, .2); box(HALL, plastic('#6f8fb8', { rough: .6 }), -.6, 3.6, -11.45, 3.4, 7.0, .2); sph(HALL, gold, .6, 3.4, -11.2, .2); }
const bath = board(HALL, 'BATHROOM', 3.0, .9, -.6, 8.5, -11.3, { bg: '#f7f4ee', ink: '#1b1c22' });
ladder('hall', 6.0, -10.2, 11.2);
box(HALL, dark, 6.0, 11.6, -10.6, 3.6, 1.0, 1.6); for (const d of [-1, 1]) box(HALL, wood, 6.0 + d * 1.95, 11.4, -10.6, .35, 1.4, 1.8); box(HALL, wood, 6.0, 10.95, -9.8, 4.2, .3, .3);
garland('hall', -5.4, -2.8, 10.4); xtree(HALL, -11.4, -8, .9);
// ---------------------------------------------------------------- attic
const ATT = interior('att', '#7a5636', '#a8784a');
snowWindow('att', -5.2, 6.6, 3.4, 3.0);
for (const d of [-1, 1]) { const beam = box(ATT, plastic('#5a3a24'), d * 8.6, 8.4, -11, .8, 13, .8); beam.rotation.z = d * .72; } box(ATT, plastic('#5a3a24'), 0, 12.6, -11, 16, .8, .8);
const myBed = bed('att', 4.6, -7.2); const bed2 = bed('att', -4.6, -7.2, '#c83a4a');
const socks = group(ATT, -.2, 6.4, -10.8); { box(socks, plastic('#d8d2c4'), 0, 1.5, 0, 6.0, .08, .08); for (const [x, c] of [[-1.9, '#d8262a'], [-.7, '#d8262a'], [.7, '#2f8a4a'], [1.9, '#2f8a4a']]) { const m = plastic(c, { rough: .95 }); box(socks, m, x, .55, 0, .66, 1.7, .25); box(socks, m, x + .3, -.3, 0, 1.1, .55, .28); box(socks, white, x, 1.2, .02, .7, .36, .3); box(socks, white, x, .45, .02, .68, .24, .28); } }
const holeTex = canvasTex(384, 384, (c, w, h) => { c.fillStyle = '#e8b870'; c.fillRect(0, 0, w, h); c.fillStyle = '#b23a3a'; c.fillRect(60, 110, 264, 170); c.fillStyle = '#fff'; c.fillRect(150, 110, 84, 170);
  c.fillStyle = '#b06a26'; c.beginPath(); c.ellipse(192, 196, 62, 44, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; for (const [x, y] of [[96, 150], [288, 150], [96, 240], [288, 240]]) { c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); }
  c.fillStyle = '#5a3a22'; for (const x of [96, 288]) { c.beginPath(); c.arc(x, 66, 34, 0, 7); c.fill(); } c.fillStyle = '#d0a040'; c.beginPath(); c.arc(192, 330, 34, 0, 7); c.fill(); });
const hole = group(ATT, 0, .02, -3.4); { box(hole, new THREE.MeshBasicMaterial({ map: holeTex, fog: false }), 0, .02, 0, 3.0, .04, 3.0, { cast: false }); for (const d of [-1, 1]) { box(hole, dark, d * 1.65, .1, 0, .34, .2, 3.6); box(hole, dark, 0, .1, d * 1.65, 3.0, .2, .34); } glow(hole, 0, .5, 0, 5, '#ffd08a'); }
// ---------------------------------------------------------------- cast
const B = hero();
const mom = person('mom', { skin: '#d9a072', shirt: '#c8424a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2f3a52', shoes: '#7a3a2a', hair: 'bun', hairColor: '#4a2a18', scale: 1.0 });
const dad = person('dad', { skin: '#c68a5e', shirt: '#3f6a9a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'short', hairColor: '#2a1a10', scale: 1.06 });
box(dad.waist, plastic('#2f8a4a', { rough: .95 }), 0, 1.36, 0, 2.2, .34, 1.2); box(dad.waist, plastic('#2f8a4a', { rough: .95 }), .55, .72, .6, .42, 1.2, .14);
const old = oldMan('old', {});
const old2 = oldMan('old2', { shirt: '#6a4a9a', shirt2: '#f2c230', pants: '#3a3a44', prop: 'suitcase', scale: .96 }, { hair: '#8f8a84' });
const sit = (t, face = 'smile', o = {}) => ({ t, do: 'sit', drop: .15, face, ...o });
const lie = (t, face = 'sleep') => ({ t, do: 'fall', tilt: -1.52, lift: 1.75, face });
const bubHi = bubble('din', 'HI, LEO!', 2.6, 7.3, -5.6, 4.0, W(4, 'Hi'), W(4, 'before') - .1);
const bubNot = bubble('din', "HE'S NOT A\nSTRANGER!", 0, 8.4, -5.0, 5.4, W(14, 'man'), L(15));
const bubRelax = bubble('din', 'I INVITED\nONE TOO!', 0, 7.4, -5.6, 4.6, W(16, 'so'), L(17));
const bubBed = bubble('hall', 'WHICH BED\nIS MINE?', 0, 8.4, -4.0, 4.8, W(18, 'So'), L(19));
// ---------------------------------------------------------------- action
act(B, [...start('din', [3.2, -6.4], 0),
  sit(0, 'smile'), sit(W(1, 'boom'), 'surprised'),
  sit(L(2), 'neutral'), sit(L(4), 'surprised', { look: [0, 4.2, -6.4] }), sit(W(4, 'before'), 'surprised', { arms: 'gasp' }),
  put('liv', L(7), [-1.0, -5.2], 30), { t: L(7), do: 'idle', face: 'worried' }, { t: W(7, 'blamed'), do: 'point', face: 'determined', yaw: 90 },
  put('din', L(8), [3.2, -6.4], 0), sit(L(8), 'determined', { look: [0, 4.2, -6.4] }),
  put('hall', L(9), [-7.6, -4.4], 90), { t: L(9), do: 'idle', face: 'determined' }, { t: W(9, 'followed'), do: 'walk', path: [[-3.6, -4.4]], speed: 3.2, face: 'determined' },
  { t: L(10), do: 'walk', path: [[1.6, -4.8]], speed: 2.6, face: 'worried' }, { t: W(10, 'climbed'), do: 'gasp', face: 'surprised', yaw: 130, look: [6, 9, -10] },
  put('att', L(11), [-1.0, -7.6], 0), { t: L(11), do: 'idle', face: 'surprised', look: [4.6, 3, -7] }, { t: W(11, 'socks'), do: 'point', face: 'surprised', yaw: 190 }, { t: W(11, 'hole'), do: 'gasp', face: 'surprised', yaw: 0, look: [0, 0, -3.4] },
  { t: L(13), do: 'idle', face: 'worried', yaw: 35, look: [1.5, 1, -3.4] },
  put('din', L(14), [2.2, -1.0], -90), { t: L(14), do: 'point', face: 'worried', yaw: -90 }, { t: W(14, 'said'), do: 'idle', face: 'worried', yaw: -60 },
  put('din', L(15), [3.2, -6.4], 0), sit(L(15), 'surprised', { arms: 'gasp' }), sit(L(16), 'worried'), sit(W(17, 'ice'), 'grin'),
  put('hall', L(18), [3.4, -4.6], -40), { t: L(18), do: 'idle', face: 'surprised', look: [0, 4.5, -4] }, { t: W(18, 'mine'), do: 'gasp', face: 'surprised' },
  put('att', L(19), [0, -2.6], 0), { t: L(19), do: 'shrug', face: 'worried' }, { t: W(19, 'stay'), do: 'idle', face: 'hopeful' }]);
act(mom, [...start('din', [-3.2, -6.4], 0),
  sit(0, 'smile'), sit(W(1, 'boom'), 'surprised', { arms: 'gasp' }), sit(L(2), 'smile'),
  put('kit', L(5), [-4.6, -7.4], 75), { t: L(5), do: 'idle', face: 'worried' }, { t: W(5, 'behind'), do: 'reach', face: 'surprised', yaw: 120 }, { t: W(5, 'were'), do: 'gasp', face: 'surprised', yaw: 20 },
  put('din', L(14), [-2.6, -1.0], 90), { t: L(14), do: 'idle', face: 'worried' }, { t: W(14, 'said'), do: 'gasp', face: 'surprised', yaw: 50 },
  put('din', L(15), [-3.2, -6.4], 0), sit(L(15), 'surprised', { arms: 'gasp' }), sit(L(16), 'worried'), { t: W(17, 'ice'), do: 'cheer', face: 'laugh' }]);
act(dad, [...start('din', [6.0, -5.2], -20),
  { t: 0, do: 'idle', face: 'smile' }, { t: W(1, 'eating'), do: 'reach', face: 'grin', yaw: -55 }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised', yaw: -30 },
  put('hall', L(2), [-2.0, -5.6], -130), { t: L(2), do: 'walk', path: [[-4.8, -7.6]], speed: 3.4, face: 'determined', endYaw: 15 },
  put('din', W(2, 'old'), [6.0, -5.2], -50), { t: W(2, 'old'), do: 'shrug', face: 'surprised', look: [0, 4, -6.4] },
  { t: L(3), do: 'idle', face: 'smile', yaw: -15 }, { t: W(3, 'skip'), do: 'cheer', face: 'laugh' }, { t: W(3, 'asked'), do: 'idle', face: 'grin' },
  put('kit', L(6), [4.0, -5.4], 75), { t: L(6), do: 'hold', face: 'worried' }, { t: W(6, 'Tuesday') - .1, do: 'gasp', face: 'surprised', yaw: 10 },
  put('din', L(15), [6.0, -5.2], -40), { t: L(15), do: 'gasp', face: 'surprised' }, { t: L(16), do: 'idle', face: 'worried' }, { t: W(17, 'ice'), do: 'cheer', face: 'grin' }]);
act(old, [{ t: 0, do: 'place', set: 'din', at: [0, -6.4], yaw: 0, hidden: true },
  put('din', W(2, 'old'), [0, -6.4], 0), sit(W(2, 'old'), 'grin'), sit(L(3), 'smile', { arms: 'stretch' }), sit(L(4), 'grin'),
  put('kit', L(5), [2.8, -6.6], -40), { t: L(5), do: 'point', face: 'grin', yaw: -110 }, { t: W(5, 'were'), do: 'idle', face: 'grin', yaw: -20 },
  put('kit', L(6), [-1.2, -5.0], 60), { t: L(6), do: 'point', face: 'smile', yaw: 80 },
  put('din', L(8), [0, -6.4], 0), sit(L(8), 'grin'),
  put('hall', L(9), [-2.4, -7.4], 90), { t: L(9), do: 'walk', path: [[.6, -8.2]], speed: 2.0, face: 'smile' },
  { t: L(10), do: 'walk', path: [[6.0, -9.0]], speed: 5.4, endYaw: 180 }, { t: W(10, 'climbed'), do: 'tug', face: 'grin', yaw: 180, lift: 7.5, rise: 1.6 }, gone(L(11)),
  put('att', L(11), [4.6, -6.6], -25), sit(L(11), 'grin', { drop: .2 }), sit(W(12, 'said'), 'smile', { drop: .2 }),
  put('din', W(12, 'invited') - .1, [0, -6.4], 0), sit(W(12, 'invited') - .1, 'grin'),
  put('att', W(12, 'came'), [4.6, -4.8], 0, { }), lie(W(12, 'came')),
  put('att', W(12, 'nobody'), [4.6, -5.6], -20), sit(W(12, 'nobody'), 'smile', { drop: .2 }),
  put('att', L(13), [5.6, -3.4], -90), { t: L(13), do: 'fall', tilt: 1.45, face: 'grin' },
  put('din', L(16), [0, -6.4], 0), sit(L(16), 'grin'), sit(W(16, 'so'), 'laugh'),
  put('att', L(19), [4.6, -6.4], -20), sit(L(19), 'grin', { drop: .2 })]);
act(old2, [{ t: 0, do: 'place', set: 'hall', at: [-7.4, -13], yaw: 0, hidden: true },
  put('hall', W(17, 'another') - .1, [-7.4, -10.4], 30), { t: W(17, 'another'), do: 'walk', path: [[-4.0, -6.2]], speed: 4.6, endYaw: 20, face: 'grin' },
  put('hall', L(18), [-.4, -4.8], 10), { t: L(18), do: 'idle', face: 'grin' }, { t: W(18, 'asked'), do: 'wave', face: 'hopeful' },
  put('att', L(19), [-4.6, -6.4], 20), sit(L(19), 'smile', { drop: .2 }), { t: W(19, 'stay') - .2, do: 'wave', face: 'grin' }]);
// ---------------------------------------------------------------- frame
const boards = [rule, strangerTag, dadTag, lastXmas, tuesday, bath];
const icePop = (tt, t0, t1, k0, k1) => k0 + (k1 - k0) * clamp((tt - t0) / Math.max(.05, t1 - t0), 0, 1);
function tick(tt, s) {
  tickBubbles(tt);
  const show = s.show || []; for (const g of boards) g.visible = show.includes(g);
  chairC.visible = true;
  // the ice on the turkey: at the rule's "boom", again when the old man stops being a stranger, gone when the second one walks in
  let k = 0;
  if (win(tt, W(1, 'boom'), L(2))) k = icePop(tt, W(1, 'boom'), W(1, 'boom') + .5, .05, 1);
  if (win(tt, W(15, 'started'), W(17, 'ice'))) k = icePop(tt, W(15, 'started'), W(15, 'started') + 1.6, .05, 1);
  if (tt >= W(17, 'ice') && tt < W(17, 'ice') + .8) k = 1 - (tt - W(17, 'ice')) / .8;
  ice.visible = k > 0; ice.scale.set(Math.max(.05, k) * .95, Math.max(.05, k) * .72, Math.max(.05, k));
  // cookie jar: the bag slides away
  flour.position.x = -.6 - 2.4 * clamp((tt - W(5, 'flour')) / .6, 0, 1);
  burnt(tt);
  // the vase falls on "broke"
  const tb = W(7, 'broke'), u = clamp((tt - tb) / .35, 0, 1);
  vase.visible = tt < tb + .35; vase.position.set(2.2, 1.75 - u * u * 1.6, -7 + u * 1.6); vase.rotation.z = u * 2.2; shards.visible = tt >= tb + .35;
  // attic: each thing appears with its word
  pop(myBed, tt, W(11, 'bed') - .05); pop(socks, tt, W(11, 'socks') - .05); pop(hole, tt, W(11, 'hole') - .05); pop(bed2, tt, L(19));
  hinge.rotation.y = -1.9 * clamp((tt - W(17, 'doorbell') - .2) / .5, 0, 1) * (tt < L(18) ? 1 : 0);
}
const S = shooter(tick);
const BX = (set, x, y, z, w, h) => anchor(set, x, y, z, w, h);
const table = BX('din', 0, 3.6, -4.8, 9.6, 3.4);
S(0, 'din', { fit: [rule, table], yaw: 0, height: 2.0, fov: 44, lookY: -1.8 }, { show: [rule, strangerTag], tag: 'hook: invite a stranger' });
S(W(1, 'eating') - .05, 'din', { fit: [table, 'dad', strangerTag], yaw: 6, height: 2.6, fov: 46 }, { show: [strangerTag], tag: 'eating without one' });
S(W(1, 'boom') - .05, 'din', { fit: [BX('din', 0, 3.9, -3.4, 6.6, 4.4)], yaw: 0, height: 3.0, fov: 42 }, { tag: 'boom: ice' });
S(L(2), 'hall', { fit: ['dad', BX('hall', -6.4, 4, -10, 5, 8)], yaw: 28, height: 2.0, fov: 44 }, { tag: 'Dad goes to find one' });
S(W(2, 'old') - .05, 'din', { fit: ['old', dadTag, BX('din', 0, 3.2, -4, 6.4, 2)], yaw: 0, height: 2.4, fov: 42 }, { show: [dadTag], tag: "old man in Dad's chair" });
S(L(3), 'din', { fit: ['dad', 'old'], yaw: -8, height: 2.6, fov: 42 }, { tag: 'Dad is happy to skip the walk' });
S(L(4), 'din', { fit: ['old', bubHi, 'B'], yaw: 4, height: 2.0, fov: 42 }, { tag: 'Hi, Leo' });
S(W(4, 'before') - .05, 'din', { fit: ['B', BX('din', 3.2, 4.4, -6.4, 3.0, 2.6)], yaw: 0, height: 2.6, fov: 34 }, { tag: 'how does he know my name' });
S(L(5), 'kit', { fit: ['mom', 'old', BX('kit', -.6, 7.4, -10.4, 6.4, 3.6)], yaw: 0, height: 2.0, fov: 46 }, { tag: "Mom's hidden cookies" });
S(W(5, 'flour') - .05, 'kit', { fit: [BX('kit', -1.8, 7.4, -10.4, 6.2, 3.4)], yaw: 0, height: 1.0, fov: 38 }, { tag: 'cookies behind the flour' });
S(L(6), 'kit', { fit: ['dad', 'old', BX('kit', 6.4, 4, -6, 3.8, 3)], yaw: 0, height: 2.6, fov: 46 }, { grade: 'warm', tag: 'do not burn the potatoes' });
S(W(6, 'like') - .05, 'kit', { fit: [tuesday, 'dad', BX('kit', 6.4, 4.4, -6, 3.8, 3.4)], yaw: -8, height: 5.0, fov: 46 }, { grade: 'warm', show: [tuesday], tag: 'Tuesday' });
S(L(7), 'liv', { fit: ['B', BX('liv', 2.2, 2.6, -6.4, 3.8, 4.4)], yaw: 0, height: 2.6, fov: 44 }, { grade: 'warm', tag: 'the blue vase' });
S(W(7, 'blamed') - .05, 'liv', { fit: ['B', BX('liv', 5.0, 1.8, -5.4, 3.2, 3.8), BX('liv', 2.2, .6, -5.2, 3.6, 1.2)], yaw: 0, height: 2.8, fov: 42 }, { grade: 'warm', tag: 'blamed the cat' });
S(L(8), 'din', { fit: ['B', 'old'], yaw: 14, height: 4.2, fov: 40 }, { tag: 'only family could know' });
S(L(9), 'hall', { fit: ['old', 'B', bath], yaw: -6, height: 2.2, fov: 46 }, { show: [bath], tag: 'I followed him' });
S(L(10), 'hall', { fit: ['old', bath, BX('hall', 6.0, 5, -10, 3.4, 9.6)], yaw: -10, height: 1.6, fov: 46 }, { show: [bath], tag: 'past the bathroom' });
S(W(10, 'climbed') - .05, 'hall', { fit: ['B', BX('hall', 6.0, 7.0, -10, 4.2, 10)], yaw: -18, height: -1.0, fov: 46 }, { tag: 'up the ladder' });
S(L(11), 'att', { fit: ['old', 'B', BX('att', 4.6, 2, -7, 3.4, 4)], yaw: 0, height: 3.6, fov: 48 }, { look: 'sunset', tag: 'a bed' });
S(W(11, 'socks') - .08, 'att', { fit: ['B', BX('att', -.2, 6.6, -10.8, 6.4, 3.4)], yaw: 0, height: .8, fov: 42 }, { look: 'sunset', tag: 'my missing socks' });
S(W(11, 'hole') - .08, 'att', { fit: ['B', BX('att', 0, .4, -3.4, 4.2, .4)], yaw: 0, height: 7.0, fov: 44 }, { look: 'sunset', tag: 'a hole over the kitchen' });
S(L(12), 'att', { fit: ['old', 'B'], yaw: 8, height: 2.4, fov: 44 }, { look: 'sunset', tag: 'he explains' });
S(W(12, 'invited') - .1, 'din', { fit: ['old', lastXmas, BX('din', 0, 3.4, -4, 5, 2)], yaw: 0, height: 3.2, fov: 42, lookY: -1.2 }, { grade: 'warm', show: [lastXmas], tag: 'last Christmas' });
S(W(12, 'came') - .02, 'att', { fit: [BX('att', 4.6, 2.0, -6.6, 4.4, 4.2)], yaw: -28, height: 4.4, fov: 40 }, { look: 'sunset', tag: 'a nap' });
S(W(12, 'nobody') - .02, 'att', { fit: ['old', BX('att', 4.6, 2, -6, 4, 3)], yaw: -10, height: 2.0, fov: 40 }, { look: 'sunset', tag: 'nobody asked me to leave' });
S(L(13), 'att', { fit: ['B', BX('att', 2.0, .8, -3.4, 8.4, 2.4)], yaw: 0, height: 6.4, fov: 44 }, { look: 'sunset', tag: 'listening through the hole' });
S(L(14), 'din', { fit: ['B', 'mom', bubNot], yaw: 0, height: 1.8, fov: 42 }, { tag: 'not a stranger' });
S(L(15), 'din', { fit: [table], yaw: 0, height: 3.4, fov: 42 }, { tag: 'on the table' });
S(W(15, 'turkey') - .08, 'din', { fit: [BX('din', 0, 3.9, -3.2, 5.4, 4.2)], yaw: -8, height: 2.6, fov: 40 }, { tag: 'turkey turns to ice' });
S(L(16), 'din', { fit: ['old', bubRelax, BX('din', 0, 3.4, -3.2, 5, 3)], yaw: 0, height: 4.4, fov: 42 }, { tag: 'relax' });
S(L(17), 'hall', { fit: [BX('hall', -6.0, 4.0, -9, 6.6, 8)], yaw: 10, height: 1.4, fov: 44 }, { tag: 'the doorbell' });
S(W(17, 'ice') - .08, 'din', { fit: ['mom', 'dad', 'B', BX('din', 0, 3.6, -3.4, 6, 3)], yaw: 0, height: 2.8, fov: 46 }, { tag: 'the ice melts' });
S(L(18), 'hall', { fit: ['old2', 'B', bubBed, BX('hall', 4.0, 5, -10, 3, 8)], yaw: -6, height: 1.8, fov: 46 }, { tag: 'which bed is mine' });
S(L(19), 'att', { fit: ['old', 'old2', 'B'], yaw: 0, height: 3.6, fov: 44, margin: .03 }, { look: 'sunset', tag: 'question' });
// ---------------------------------------------------------------- sound effects
const ding = (t, db = -7, rate = .55) => cue(t, 'ding', { db, rate });
cue(W(1, 'boom'), 'poof', { db: -8 }); cue(W(1, 'ice') - .1, 'glass_break', { db: -14, rate: 1.6 });
cue(L(2) + .2, 'wind', { db: -15, dur: 1.6 }); cue(W(2, 'old'), 'poof', { db: -10 });
ding(W(4, 'Hi'), -12, 1.0);
cue(W(5, 'flour'), 'cloth', { db: -12 }); cue(W(5, 'were'), 'clink', { db: -11 });
cue(W(6, 'burn'), 'wind', { db: -16, rate: 2, dur: .9 });
cue(W(7, 'broke') + .33, 'glass_break', { db: -6 });
cue(W(10, 'climbed'), 'tap', { db: -9 }); cue(W(10, 'ladder'), 'tap', { db: -9, rate: 1.15 }); cue(W(10, 'attic'), 'tap', { db: -10, rate: 1.3 });
cue(W(11, 'bed'), 'poof', { db: -12 }); cue(W(11, 'socks'), 'cloth', { db: -12 }); cue(W(11, 'hole'), 'thud', { db: -12 });
cue(W(12, 'came') + .1, 'cloth', { db: -12 });
cue(W(15, 'started'), 'glass_break', { db: -13, rate: 1.5 }); cue(W(15, 'ice') - .05, 'poof', { db: -10 });
ding(W(17, 'doorbell'), -6, .8); ding(W(17, 'doorbell') + .28, -8, .62); cue(W(17, 'walked'), 'thud', { db: -13 }); cue(W(17, 'ice'), 'wind', { db: -15, rate: 1.8, dur: .8 });
cue(W(18, 'mine'), 'ding', { db: -13, rate: 1.0 });
