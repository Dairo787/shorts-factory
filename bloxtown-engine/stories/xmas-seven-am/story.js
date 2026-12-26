const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, walkMat, clamp, lerp, easeIO } = window.BT;
// a word the voice gave almost no time would never show: start it a little early (display only, words.json unchanged)
window.DATA.words.forEach((w, i, ws) => { const nx = ws[i + 1], end = nx ? Math.min(nx.s, w.e + .35) : w.e + .4;
  if (end - w.s < .07) w.s = Math.min(w.s, Math.max(i ? ws[i - 1].s + .1 : 0, end - .12)); });   // only ever earlier
const PI = Math.PI;
const L = (i) => lineStart(i);
const N = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const W = (i, w, k = 1) => { let n = 0; for (const x of lineWords(i)) if (N(x.w) === N(w) && ++n === k) return x.s; throw new Error(`"${w}" #${k} not in line ${i}`); };
const win = (tt, a, b) => tt >= a && tt < b;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const pop = (o, tt, t0, t1 = 1e9, base = 1) => { const on = win(tt, t0, t1); o.visible = on; if (on) o.scale.setScalar(base * Math.max(.02, backOut(clamp((tt - t0) / .3, 0, 1)))); };
const placed = [];
const hidden = (set, pos, yaw, t0) => placed.push(t0) && t0 <= L(0) ? [{ t: 0, do: 'place', set, at: pos, yaw }] : [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0, do: 'place', set, at: pos, yaw }];
const put = (set, t0, pos, yaw) => placed.push(t0) && ({ t: t0, do: 'place', set, at: pos, yaw });
const gone = (t0) => ({ t: t0, do: 'idle', hidden: true });
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// an invisible box to frame with cam.fit (it does not move when its subject pops or shakes)
const anchor = (set, x, y, z, w, h, d = .2) => { const a = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); a.visible = false; a.position.set(x, y, z); sets[set].add(a); return a; };
// speech bubble: a sign (engine check keeps it whole and clear of the caption), shown in [t0, t1); returns its fit anchor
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
const tickBubbles = (tt) => { for (const b of bubbles) pop(b.g, tt, b.t0, b.t1); };
// an open room: floor and back wall only, so no camera ever ends up behind a wall
function interior(name, wall, floor) {
  place(name, { ground: false }); const s = sets[name];
  box(s, plastic(floor, { map: noiseTex('#ffffff', 52, [6, 6], 14), rough: .7 }), 0, -.25, 0, 80, .5, 80, { cast: false });
  box(s, plastic(wall, { rough: .85 }), 0, 12, -12, 80, 24, .5);
  box(s, plastic('#f7f4ee'), 0, .4, -11.6, 80, .8, .2, { cast: false });
  return s;
}
// ------------------------------------------------------------ shared props
const A = window.BT.actors;
const wood = plastic('#8a5a34'), white = plastic('#f7f4ee');
const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
// a painted board that counts as a sign (the engine keeps it whole and clear of the caption)
function board(parent, text, w, h, { bg = '#ffffff', ink = '#22232b', edge = ink, warn = false } = {}) {
  const ls = text.split('\n'), CW = 640, CH = Math.round(640 * h / w);
  const tex = canvasTex(CW, CH, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, CW, CH); c.strokeStyle = edge; c.lineWidth = 24; c.strokeRect(12, 12, CW - 24, CH - 24);
    let x0 = 40;
    if (warn) { const s = Math.min(CH - 90, 150), x = 40, y = (CH - s * .9) / 2;
      c.fillStyle = '#111116'; c.beginPath(); c.moveTo(x + s / 2, y); c.lineTo(x + s, y + s * .9); c.lineTo(x, y + s * .9); c.closePath(); c.fill();
      c.fillStyle = bg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${s * .55}px Poppins`; c.fillText('!', x + s / 2, y + s * .6); x0 = x + s + 24; }
    const fs = fitText(c, ls, CW - x0 - 40, CH - 56, 210, 800); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, (x0 + CW - 40) / 2, CH / 2 + 4 + (i - (ls.length - 1) / 2) * fs * 1.05));
  }, { scale: 2 });
  const g = group(parent); const b = box(g, new THREE.MeshBasicMaterial({ map: tex, fog: false }), 0, 0, 0, w, h, .08, { cast: false });
  b.userData.sign = text.replace(/\n/g, ' '); g.userData.board = b; return g;
}
// a board over an actor's head, over an object, or at a fixed point, shown in [t0, t1); stick: a cardboard sign held up
const floats = [];
function float(set, who, text, t0, t1, o = {}) {
  const w = o.w || 3, h = o.h || 1.5, g = board(sets[set], text, w, h, o);
  if (o.stick) box(g, wood, 0, -h / 2 - o.stick / 2, -.05, .22, o.stick, .12);
  floats.push({ g, set, who, t0, t1, dy: o.dy ?? 6.6, dx: o.dx || 0 }); return g;
}
function tickFloats(tt, s) {
  for (const f of floats) {
    if (f.set !== s.set) continue;
    let vis = win(tt, f.t0, f.t1); const o = sets[f.set].position;
    if (Array.isArray(f.who)) f.g.position.set(...f.who);
    else if (f.who.isObject3D) f.g.position.set(f.who.position.x + f.dx, f.who.position.y + f.dy, f.who.position.z);
    else { const a = A[f.who]; vis = vis && a.root.visible; f.g.position.set(a.root.position.x - o.x + f.dx, a.root.position.y + f.dy * a.L.scale, a.root.position.z - o.z); }
    f.g.visible = vis; if (vis) f.g.scale.setScalar(f.t0 ? Math.max(.05, backOut(clamp((tt - f.t0) / .22, 0, 1))) : 1);
  }
}
// a big phone, the message on the upper half of the screen (above the caption)
function phone(name, bg, head, msg, foot = '', col = '#d8262a') {
  place(name, { ground: false }); const s = sets[name];
  box(s, flat(bg), 0, 8, -5, 90, 90, .2, { cast: false, recv: false });
  box(s, plastic('#1c1d24', { rough: .3 }), 0, 8, 0, 6.6, 13, .5);
  box(s, flat('#eef2f8'), 0, 8, .28, 6.0, 12.2, .04, { cast: false });
  box(s, flat('#1c1d24'), 0, 13.9, .33, 1.8, .3, .04, { cast: false });
  const ls = msg.split('\n');
  const tex = canvasTex(560, 500, (c, w, h) => {
    c.fillStyle = '#eef2f8'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#22232b'; fitText(c, [head], w - 40, 80, 62); c.fillText(head, w / 2, 58);
    c.fillStyle = col; c.beginPath(); c.roundRect(20, 125, w - 40, 250, 46); c.fill();
    const fs = fitText(c, ls, w - 90, 210, 130, 800); c.fillStyle = '#fff';
    ls.forEach((l, i) => c.fillText(l, w / 2, 254 + (i - (ls.length - 1) / 2) * fs * 1.05));
    if (foot) { c.fillStyle = '#22232b'; fitText(c, [foot], w - 40, 90, 62); c.fillText(foot, w / 2, 436); }
  }, { scale: 2 });
  box(s, new THREE.MeshBasicMaterial({ map: tex }), 0, 11.0, .36, 5.6, 5.0, .04, { cast: false }).userData.sign = msg.replace(/\n/g, ' ');
}
const ins = (z = 20) => ({ pos: [0, 8, z], look: [0, 8, 0], pos2: [0, 8, z - 1.2], fov: 40 });
function table(set, x, z, w = 10, d = 3.6) {
  const s = sets[set]; box(s, plastic('#b07a44'), x, 2.35, z, w, .35, d);
  for (const dx of [-w / 2 + .5, w / 2 - .5]) for (const dz of [-d / 2 + .4, d / 2 - .4]) box(s, wood, x + dx, 1.1, z + dz, .4, 2.2, .4);
}
const plate = (set, x, z) => cyl(sets[set], white, x, 2.57, z, .8, .09, { seg: 28 });
function windowAt(set, x, y = 7.4, curtain = '#c83a4a') {
  const g = group(sets[set], x, y, -11.6);
  box(g, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .35 }), 0, 0, 0, 5, 4.4, .1, { cast: false });
  box(g, white, 0, 0, .1, .2, 4.4, .1, { cast: false }); box(g, white, 0, 0, .1, 5, .2, .1, { cast: false });
  for (const s of [-1, 1]) box(g, plastic(curtain, { rough: .95 }), s * 3.2, -.8, .3, 1.5, 6.6, .4);
  return g;
}
function couch(parent, x, z, col = '#4a7fd0', w = 9) {
  const g = group(parent, x, 0, z); const m = plastic(col, { rough: .95 }), d = plastic(window.BT.shade(col, .75), { rough: .95 });
  box(g, m, 0, 1.0, 0, w, 1.2, 3); box(g, d, 0, 2.8, -1.4, w, 2.8, .7); for (const s of [-1, 1]) box(g, d, s * (w / 2 + .3), 1.9, 0, .8, 1.8, 3.2); return g;
}
function dogAt(parent, x, z, ry = .4) {
  const g = group(parent, x, 0, z); g.rotation.y = ry; const m = plastic('#c8883a'), d = plastic('#8a5a2a'), k = plastic('#1a1a1a');
  box(g, m, 0, 1.1, 0, 1.2, 1.1, 2.1); box(g, m, 0, 2.1, 1.05, 1.3, 1.2, 1.1); box(g, m, 0, 1.85, 1.75, .8, .55, .5); box(g, k, 0, 2.05, 2.02, .32, .24, .08);
  for (const s of [-1, 1]) { box(g, d, s * .72, 2.15, 1.0, .22, .9, .55); box(g, k, s * .33, 2.4, 1.62, .16, .18, .04); for (const z2 of [-.75, .75]) box(g, m, s * .4, .35, z2, .34, .75, .34); }
  const t = box(g, m, 0, 1.9, -1.15, .24, 1.1, .24); t.rotation.x = -.6; box(g, plastic('#e0262a'), 0, 1.55, .75, 1.32, .24, .7); return g;
}
function soccer(parent, r = .9) {
  const g = group(parent); sph(g, plastic('#f4f4f4', { rough: .4 }), 0, 0, 0, r, { seg: 24 });
  for (const [x, y, z] of [[0, 0, 1], [.8, .55, .25], [-.8, .55, .25], [.55, -.75, .35], [-.55, -.75, .35], [0, .95, .3]]) { const n = new THREE.Vector3(x, y, z).normalize(); sph(g, plastic('#1b1b1f'), n.x * r * .9, n.y * r * .9, n.z * r * .9, r * .24, { seg: 6 }); }
  return g;
}
// cloned stand-ins of an actor (same face and clothes): cheap crowds; raise = one arm up
function clones(set, id, spots, raise = false) {
  const a = A[id], keep = a.armR.j.rotation.z; if (raise) a.armR.j.rotation.z = -2.9;
  const out = spots.map(([x, z, yaw = 0]) => { const g = a.root.clone(true); g.visible = false; g.position.set(x, 0, z); g.rotation.set(0, yaw * PI / 180, 0); g.userData = { s0: a.root.scale.x }; sets[set].add(g); return g; });
  a.armR.j.rotation.z = keep; return out;
}
// show clones from t0 (one after another, popping) until t1, bobbing a little
function crowd(list, tt, t0, t1, step = .06) {
  list.forEach((g, i) => { const t = t0 + i * step, on = win(tt, t, t1); g.visible = on; if (!on) return;
    g.scale.setScalar(g.userData.s0 * Math.max(.05, backOut(clamp((tt - t) / .25, 0, 1)))); g.position.y = Math.max(0, Math.sin(tt * 6 + i * 1.7)) * .12; });
}
const hopP = (p0, p1, u, h) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 4 * h * u * (1 - u), lerp(p0[2], p1[2], u)];
const prog = (tt, t0, d) => clamp((tt - t0) / d, 0, 1);
const hero = () => person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
function street1(colors = ['#a9d3e8', '#f3d98b', '#f6efe0']) {
  place('st');
  return street('st', { len: 300, houses: [{ x: -24, side: -1, color: colors[0], door: '#9b2f2a' }, { x: 0, side: -1, color: colors[1], door: '#2f6fd8' },
    { x: 24, side: -1, color: colors[2], door: '#2f5a3a' }, { x: -48, side: -1 }, { x: 48, side: -1 }], lamps: [-36, 36], trees: [{ x: -36, side: -1 }, { x: 12, side: -1 }, { x: 38, side: -1 }] });
}
const sit = (o = {}) => ({ do: 'sit', drop: .2, ...o });
const shooter = (each) => (time, set, cam, o = {}) => shot({ t: placed.find((p) => p > time && p - time < .2) ?? time, set, look: 'day', cam, each, ...o });
// ------------------------------------------------------------ props
const { cue, windowLight } = window.BT;
const dark = plastic('#1b1c22'), snowM = plastic('#eef4fb', { rough: .9 }), redB = plastic('#d8262a', { rough: .5 }), gold = plastic('#ffd21e', { emissive: '#ffb000', ei: .9 });
// ---- shared Christmas helpers
// a Christmas tree: trunk, three cones, coloured balls, a gold star; base at y 0, about 7.5 * s tall
function xtree(parent, x, z, s = 1) {
  const g = group(parent, x, 0, z); g.scale.setScalar(s); const m = plastic('#1f7a3a', { rough: .8 });
  cyl(g, wood, 0, .6, 0, .55, 1.2, { seg: 10 });
  for (const [y, r, h] of [[2.3, 2.6, 2.6], [3.9, 2.0, 2.4], [5.4, 1.4, 2.2]]) cyl(g, m, 0, y, 0, r, h, { r2: .05, seg: 20 });
  const balls = ['#d8262a', '#ffd21e', '#2f8fe0', '#f4f1ea'];
  [[1.8, 1.5], [2.8, 1.05], [3.4, 1.55], [4.4, 1.0], [5.0, 1.05], [5.9, .6]].forEach(([y, r], i) => { for (let k = 0; k < 3; k++) { const a = k * 2.1 + i * .9 - .6; sph(g, plastic(balls[(i + k) % 4], { emissive: balls[(i + k) % 4], ei: .55 }), Math.sin(a) * r, y, Math.cos(a) * r, .22, { seg: 10, cast: false }); } });
  const star = group(g, 0, 6.85, 0); for (const rz of [0, PI / 4, PI / 2, -PI / 4]) box(star, gold, 0, 0, 0, .18, 1.1, .18, { cast: false }).rotation.z = rz; glow(g, 0, 6.85, .4, 2.6, '#ffd860');
  return g;
}
// a wrapped present with ribbon and bow; open = lid off and leaning beside it
function present(parent, x, y, z, col = '#d8262a', rib = '#ffd21e', s = 1, open = false) {
  const g = group(parent, x, y, z); g.scale.setScalar(s); const m = plastic(col, { rough: .5 }), r = plastic(rib, { rough: .4 });
  box(g, m, 0, .7, 0, 1.6, 1.4, 1.6); box(g, r, 0, .7, .81, .3, 1.4, .04, { cast: false }); box(g, r, .81, .7, 0, .04, 1.4, .3, { cast: false });
  if (open) { box(g, dark, 0, 1.41, 0, 1.4, .04, 1.4, { cast: false }); const l = box(g, m, 1.35, .55, .5, 1.75, .3, 1.75); l.rotation.z = 1.15; }
  else { box(g, m, 0, 1.52, 0, 1.75, .3, 1.75); box(g, r, 0, 1.68, 0, .3, .04, 1.77, { cast: false }); box(g, r, 0, 1.68, 0, 1.77, .04, .3, { cast: false }); for (const sd of [-1, 1]) sph(g, r, sd * .3, 1.9, 0, .26, { s: [1.3, .7, .7], seg: 10 }); }
  return g;
}
const BULBS = ['#ff3b30', '#ffd21e', '#35c759', '#38a1ff'];
// a string of bulbs from x0 to x1: `on` glows in colour, `off` is the same bulbs grey (swap visibility)
function lightString(parent, x0, x1, y, z, step = 1.1) {
  const on = group(parent), off = group(parent);
  box(parent, dark, (x0 + x1) / 2, y + .28, z, x1 - x0, .07, .07, { cast: false });
  let i = 0; for (let x = x0; x <= x1 + .01; x += step, i++) { const c = BULBS[i % 4];
    sph(on, plastic(c, { emissive: c, ei: 1.6 }), x, y, z, .4, { seg: 8, cast: false }); if (i % 2 === 0) glow(on, x, y, z + .2, 2.6, c).material.opacity = .7;
    sph(off, plastic('#4a4f5c'), x, y, z, .34, { seg: 8, cast: false }); }
  return { on, off };
}
function snow(parent, n = 150, w = 70, h = 22, d = 34, z = 0) {
  const g = group(parent, 0, 0, z); const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  const f = [...Array(n)].map((_, i) => { const s = box(g, m, 0, 0, 0, .13, .13, .13, { cast: false, recv: false }); s.userData.p = [((i * 37.7) % w) - w / 2, (i * 7.31) % h, ((i * 13.9) % d) - d / 2]; return s; });
  return (tt) => f.forEach((s, i) => { const [x, y, z2] = s.userData.p; s.position.set(x + Math.sin(tt * .8 + i) * .5, ((y - tt * 1.6) % h + h) % h + .4, z2); });
}
// ------------------------------------------------------------ the street: my house, Mr. Frost next door, four more
place('st'); const ST = sets.st;
const XS = [24, 8, -8, -24, -40, -56], COLS = ['#a9d3e8', '#8d8f9c', '#f3d98b', '#f2b8b0', '#bfe0b2', '#c9b6e4'];
const houses = street('st', { len: 300, houses: XS.map((x, i) => ({ x, side: -1, color: COLS[i], door: i === 1 ? '#4b4f5c' : '#9b2f2a', mailbox: false })), lamps: [], trees: [] });
box(ST, snowM, 0, .01, -26, 200, .06, 36, { cast: false }); box(ST, snowM, 0, .01, 24, 200, .06, 34, { cast: false });
const strings = XS.map((x, i) => {
  if (i === 1) return null;   // Mr. Frost hates Christmas: no lights, no tree
  const a = lightString(ST, x - 6.8, x + 6.8, 12.1, -20.9), b = lightString(ST, x - 3.2, x + 6.2, 6.5, -16.7);
  const tr = xtree(ST, x - 5.2, -13.5, .85), c = lightString(tr, -1.7, 1.7, 2.0, 2.0, .85), e = lightString(tr, -1.0, 1.0, 3.9, 1.5, .8);
  return { on: [a.on, b.on, c.on, e.on], off: [a.off, b.off, c.off, e.off] };
});
const flakes = snow(ST, 120, 80, 20, 24, -17); const flakeG = ST.children[ST.children.length - 1];
const sign7 = board(ST, '7:00 AM', 7, 2.4, { bg: '#1b1c22', ink: '#35c759', edge: '#5a5a66' }); sign7.position.set(17, 17.5, -19);
// ------------------------------------------------------------ rooms
function room2(name, wall, floor) {
  interior(name, wall, floor); const s = sets[name];
  // a night window: dark sky, a few coloured lights far away
  const g = group(s, -8.5, 7.2, -11.6); box(g, plastic('#0d1b40', { emissive: '#0d1b40', ei: .6 }), 0, 0, 0, 5, 4.4, .1, { cast: false });
  box(g, white, 0, 0, .12, .2, 4.4, .1, { cast: false }); box(g, white, 0, 0, .12, 5, .2, .1, { cast: false }); box(g, white, 0, -2.35, .3, 5.8, .3, .7);
  for (let i = 0; i < 7; i++) sph(g, plastic(BULBS[i % 4], { emissive: BULBS[i % 4], ei: 1.4 }), -2.1 + i * .7, -1.2 + (i % 3) * .2, .14, .14, { seg: 8, cast: false });
  return s;
}
// my bedroom
const BR = room2('bed', '#bcd4ef', '#a9774a');
{ box(BR, plastic('#7a4a2a'), 0, 2.4, -8.4, 5.4, 4.4, .4); box(BR, wood, 0, .8, -4.6, 5.0, .9, 8.0); box(BR, white, 0, 1.3, -4.6, 4.8, .5, 7.8); box(BR, white, 0, 1.75, -7.5, 3.4, .5, 1.4);
  box(BR, plastic('#7a4a2a'), 4.8, 1.3, -7.2, 2.2, 2.6, 2.0); }
const blanket = box(BR, redB, 0, 1.95, -3.0, 4.95, .8, 4.6);
const clk6 = board(BR, '6:00 AM', 4.2, 1.8, { bg: '#1b1c22', ink: '#ff3a2a', edge: '#5a5a66' }); clk6.position.set(5.4, 4.8, -6.8);
xtree(BR, 9.5, -8, .8);
// Mr. Frost's kitchen
const FK = room2('fk', '#9aaca2', '#8a6a4a');
const noXmas = board(FK, 'NO\nCHRISTMAS', 5.6, 3.0, { bg: '#f7f4ee', ink: '#b8322a', edge: '#1b1c22' }); noXmas.position.set(.5, 9.0, -11.55);
const clk5 = board(FK, '5:00 AM', 3.8, 1.5, { bg: '#1b1c22', ink: '#ff3a2a', edge: '#5a5a66' }); clk5.position.set(7.4, 8.6, -11.55);
const clk6pm = board(FK, '6:00 PM\nDINNER TIME', 5.2, 2.6, { bg: '#1b1c22', ink: '#ffd21e', edge: '#5a5a66' }); clk6pm.position.set(7, 8.6, -11.5);
table('fk', 4.6, -6, 5.4, 3);
function mug(parent, s = 1) { const g = group(parent); g.scale.setScalar(s); cyl(g, white, 0, .7, 0, .7, 1.4, { seg: 20 }); cyl(g, plastic('#4a2a18'), 0, 1.42, 0, .6, .04, { seg: 20 }); box(g, white, .85, 1.0, 0, .4, .14, .14); box(g, white, .85, .45, 0, .4, .14, .14); box(g, white, 1.03, .72, 0, .14, .7, .14);
  const steam = [0, 1, 2].map((i) => sph(g, plastic('#ffffff', { transparent: true, opacity: .65 }), -.25 + i * .25, 1.9, 0, .16, { seg: 8, cast: false })); g.userData.steam = steam; return g; }
const tableMug = mug(FK, 1.1); tableMug.position.set(4.0, 2.52, -5.6);
const milk = group(FK, 6.0, 2.52, -5.8); box(milk, white, 0, .9, 0, 1.1, 1.8, 1.1); box(milk, new THREE.MeshBasicMaterial({ map: canvasTex(128, 80, (c, w, h) => { c.fillStyle = '#2f6fd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 46px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MILK', w / 2, h / 2 + 3); }) }), 0, .7, .57, 1.12, .7, .04, { cast: false }); { const t = box(milk, white, 0, 1.95, 0, 1.1, .6, .6); t.rotation.x = PI / 4; }
{ const m = plastic('#6a4a7a', { rough: .9 }); box(FK, m, -2.6, .7, -6.8, 3.4, 1.0, 2.6); box(FK, m, -2.6, 2.6, -8.1, 3.4, 3.4, .6); for (const s of [-1, 1]) box(FK, m, -2.6 + s * 1.9, 1.5, -6.9, .5, 1.6, 2.8); }
box(FK, plastic('#b8574a', { rough: .95 }), 3.4, .06, -2.6, 8, .08, 5, { cast: false });   // the rug
// my living room on Christmas Day
const LR = room2('lr', '#e9d3b0', '#9a6b45');
xtree(LR, 0, -9, 1.25);
const openP = [present(LR, -4.6, 0, -6.4, '#2f6fd8', '#f4f1ea', 1.1, true), present(LR, -2.2, 0, -4.6, '#35c759', '#d8262a', 1.0, true), present(LR, 4.6, 0, -6.2, '#d8262a', '#ffd21e', 1.2, true), present(LR, 6.2, 0, -3.6, '#8a6ad0', '#ffd21e', .9, true), present(LR, 2.6, 0, -4.0, '#e86aa0', '#f4f1ea', .8, true)];
for (let i = 0; i < 26; i++) { const s = box(LR, plastic(BULBS[i % 4]), -6 + (i * 2.9) % 12, .08 + (i % 3) * .03, -6.5 + (i * 1.7) % 5.5, .8, .05, .45, { cast: false }); s.rotation.y = i; }
const mine = board(LR, 'MY PRESENTS', 5.6, 1.4, { bg: '#fff6e0', ink: '#b8322a' }); mine.position.set(5.6, 7.8, -11.55);
// ------------------------------------------------------------ cast
const B = hero();
const frost = person('frost', { skin: 'light', shirt: '#6a2f3a', shirtStyle: 'cardigan', shirt2: '#d8d2c4', pants: '#4b4f5c', shoes: '#3a2a20', hair: 'short', hairColor: '#6f6963', glasses: true, scale: 1.04 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#d8262a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'long', hairColor: '#4a2a1a', scale: 1.0 });
const dad = person('dad', { skin: '#c68a5e', shirt: '#2f5a3a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'short', hairColor: '#3b2a20', scale: 1.06 });
const kid = person('kid', { skin: 'light', shirt: '#2f6fd8', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e4e4ea', hair: 'long', hairColor: '#e0b040', scale: .8 });
const kid2 = person('kid2', { skin: 'brown', shirt: '#e8782a', shirtStyle: 'stripes', shirt2: '#f4f1ea', pants: '#3d5f8f', shoes: '#e4e4ea', hair: 'curly', hairColor: '#1a120c', scale: .8 });
const held = group(frost.armR.k, -.7, -1.2, .6); held.rotation.x = 1.6; { const m = mug(held, .75); m.position.y = -.5; held.userData.mug = m; }
const bMug = group(B.armR.k, 0, -1.3, .6); bMug.rotation.x = 1.6; { const m = mug(bMug, .8); m.position.y = -.5; }
const glass = group(frost.armR.k, -.7, -1.5, .65); glass.rotation.x = 1.6; glass.scale.setScalar(.65); { const g = group(glass, 0, -.5, 0); cyl(g, plastic('#ffffff'), 0, .55, 0, .42, 1.1, { seg: 18 }); cyl(g, plastic('#bfe4ff', { transparent: true, opacity: .55 }), 0, 1.22, 0, .46, .24, { seg: 18 }); }
const toy = group(frost.armR.k, 0, -1.4, .6); toy.rotation.x = 1.3; { box(toy, plastic('#d8262a'), 0, 0, 0, 1.4, .5, .7); box(toy, plastic('#2f6fd8'), -.2, .4, 0, .7, .4, .6); for (const x of [-.45, .45]) for (const z of [-.4, .4]) cyl(toy, dark, x, -.3, z, .24, .16, { seg: 10 }).rotation.x = PI / 2; }
// ------------------------------------------------------------ action
const lie = (o) => ({ do: 'fall', face: 'sleep', ...o });
act(B, [...hidden('bed', [0, -6.2], 0, L(1)), sit({ t: L(1), legsOut: true, face: 'sleep' }), sit({ t: W(1, 'open') + .1, legsOut: true, face: 'surprised' }),
  put('bed', L(3), [0, -6.2], 0), sit({ t: L(3), legsOut: true, face: 'sleep' }), sit({ t: W(3, 'woke'), legsOut: true, face: 'grin', arms: 'stretch' }),
  put('bed', L(4), [-6.4, -9], 180), { t: L(4), do: 'idle', face: 'surprised' },
  put('bed', L(5), [-2.2, -3.0], 0), { t: L(5), do: 'gasp', face: 'worried' },
  put('fk', W(9, 'door') - .1, [1.2, -3.4], 100), { t: W(9, 'door') - .1, do: 'point', face: 'determined' }, { t: W(9, 'took'), do: 'hold', face: 'determined', yaw: 0 },
  { t: W(9, 'gave'), do: 'reach', face: 'smile', yaw: -130 }, { t: W(9, 'sang'), do: 'talk', face: 'laugh', yaw: -110 },
  put('fk', L(10), [3.4, -2.6], 90), lie({ t: L(10) }),
  put('st', L(11), [20, -6], 10), { t: L(11), do: 'idle', hidden: true },
  put('fk', L(12), [3.4, -2.6], 90), lie({ t: L(12) }),
  put('bed', L(13), [0, -6.2], 0), sit({ t: L(13), legsOut: true, face: 'worried' }), sit({ t: W(13, 'asleep'), legsOut: true, face: 'sleep' }), sit({ t: W(13, 'christmas'), legsOut: true, face: 'surprised' })]);
act(frost, [...hidden('st', [8, -13], 0, L(6)), { t: L(6), do: 'idle', hidden: true },
  put('fk', L(6) + .05, [-2.6, -6.4], 15), { t: L(6) + .05, do: 'hold', face: 'determined' }, { t: L(7), do: 'idle', face: 'determined' }, { t: W(7, 'drank'), do: 'hold', face: 'grin' }, { t: W(7, 'cancel'), do: 'laugh', face: 'laugh' },
  put('fk', L(9), [-2.6, -6.4], 30), { t: L(9), do: 'hold', face: 'surprised' }, sit({ t: W(9, 'gave'), face: 'neutral', arms: 'hold', drop: .3 }), sit({ t: W(9, 'snoring') - .2, face: 'sleep', drop: .3 }),
  put('lr', W(12, 'frost') - .1, [2.6, -6.2], -10), { t: W(12, 'frost') - .1, do: 'hold', face: 'grin' }, { t: W(12, 'opened'), do: 'hold', face: 'laugh' }, gone(L(13))]);
const town = (a, pos, yaw, face = 'laugh') => act(a, [...hidden('st', pos, yaw, L(11)), { t: L(11), do: 'cheer', face }, gone(L(12))]);
town(mom, [19, -8], 30); town(dad, [15, -6], 45, 'grin'); town(kid, [22, -4], 10); town(kid2, [12, -9], 60);
// ------------------------------------------------------------ lights: when is each house dark?
const boom = W(1, 'boom'), woke = W(3, 'woke'), seven = W(11, 'seven'), mineOut = W(10, 'dark');
const darkNow = (i, tt) => {
  if (tt >= seven) return false;
  if (tt >= boom && tt < L(3)) return i !== 0 && tt >= boom + .2 + Math.max(0, 3 - i) * .7;
  if (tt < woke) return false;
  if (tt < L(8)) return i >= 2;
  return i !== 0 || tt >= mineOut + .15;
};
const times = [0, boom, ...[0, 1, 2].map((k) => boom + .2 + k * .7), L(3), woke, L(8), mineOut + .15, seven].sort((a, b) => a - b);
houses.forEach((h, i) => windowLight(h, i === 1 ? [[0, 0], [L(3), 1], [W(9, 'snoring'), 0], [seven, 1]] : times.map((t) => [t, darkNow(i, t + .001) ? 0 : 1])));
const lalala = bubble('fk', 'LA LA LA', 1.2, 7.4, -3.8, 3.4, W(9, 'sang'), W(9, 'snoring') - .1);
const zzz = bubble('fk', 'Z Z Z', -.9, 7.2, -5.6, 2.6, W(9, 'snoring'), L(11));
// ------------------------------------------------------------ frame
const stSigns = [sign7], fkSigns = [noXmas, clk5, clk6pm];
function tick(tt, s) {
  tickBubbles(tt);
  const show = s.show || [];
  for (const g of [...stSigns, ...fkSigns]) g.visible = show.includes(g);
  clk6.visible = show.includes(clk6); mine.visible = show.includes(mine);
  sign7.visible = sign7.visible && tt >= seven - .05;
  strings.forEach((h, i) => { if (!h) return; let d = darkNow(i, tt); if (i === 0 && tt >= L(10) && tt < mineOut + .15) d = Math.floor(tt * 7) % 3 === 0; for (const g of h.on) g.visible = !d; for (const g of h.off) g.visible = d; });
  flakes(tt); flakeG.visible = !show.includes(sign7);
  const awake = tt >= W(7, 'drank') && tt < W(9, 'took');
  held.visible = awake || (tt >= L(6) && tt < L(7)); tableMug.visible = !held.visible && !(tt >= W(9, 'took') && tt < L(12));
  bMug.visible = win(tt, W(9, 'took'), W(9, 'gave'));
  glass.visible = win(tt, W(9, 'gave'), W(9, 'snoring') - .2);
  toy.visible = tt >= W(12, 'frost') - .1;
  for (const m of [held.userData.mug, tableMug]) m.userData.steam.forEach((b, i) => { b.position.y = 1.7 + ((tt * .9 + i * .33) % 1) * .9; });
  blanket.visible = !(tt >= L(4) && tt < L(9));
}
const S = shooter(tick);
const N_ = { look: 'night' }, IN = { look: 'day' };
const street3 = { pos: [56, 16, 14], look: [16, 7, -20], pos2: [52, 15, 11], look2: [16, 7, -20], fov: 50 };
const bedA = anchor('bed', .4, 3.6, -5, 8.6, 5.6, 2), tableA = anchor('fk', 1, 3.8, -5.6, 9, 6.6, 1);
S(0, 'st', street3, { ...N_, tag: 'hook: the lit street' });
S(W(0, 'wakes') - .1, 'bed', { fit: [clk6, anchor('bed', 0, 3.4, -5.4, 5.6, 5)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { ...IN, show: [clk6], tag: 'awake before seven' });
S(L(1), 'bed', { fit: ['B', bedA], yaw: 8, height: 2.4, fov: 44, move: 'push' }, { ...IN, tag: 'eyes open' });
S(boom - .05, 'st', street3, { ...N_, tag: 'boom: houses go dark' });
S(L(2), 'st', { pos: [30, 12, 8], look: [8, 7, -20], pos2: [28, 11, 6], look2: [8, 7, -20], fov: 46 }, { ...N_, tag: 'the last house' });
S(L(3), 'bed', { fit: ['B', clk6, bedA], yaw: -8, height: 2.6, fov: 46, move: 'push' }, { ...IN, show: [clk6], tag: 'woke at six' });
S(L(4), 'bed', { fit: ['B', anchor('bed', -8.5, 7.2, -11.4, 6, 5.2)], yaw: 6, height: 1.4, fov: 42, move: 'push' }, { ...IN, tag: 'at my window' });
S(W(4, 'half') - .1, 'st', street3, { ...N_, tag: 'half the street dark' });
S(L(5), 'bed', { fit: ['B', clk6], yaw: -10, height: 1.2, fov: 44, move: 'push' }, { ...IN, show: [clk6], tag: 'someone else was awake' });
S(L(6), 'st', { fit: [anchor('st', 8, 6, -21.6, 15, 12, 1)], yaw: 10, height: 1.5, fov: 40, move: 'push' }, { ...N_, tag: 'the lit window next door' });
S(W(6, 'frost') - .1, 'fk', { fit: ['frost', noXmas], yaw: 6, height: 1.2, fov: 42, move: 'push' }, { ...IN, show: [noXmas], tag: 'Mr Frost wide awake' });
S(L(7), 'fk', { fit: ['frost', noXmas, tableA], yaw: -6, height: 2.0, fov: 46, move: 'push' }, { ...IN, show: [noXmas], tag: 'hates Christmas' });
S(W(7, 'got') - .05, 'fk', { fit: ['frost', clk5], yaw: 4, height: 1.0, fov: 44, move: 'push' }, { ...IN, show: [clk5], tag: 'up early, coffee' });
S(L(8), 'st', street3, { ...N_, tag: 'only my house lit' });
S(L(9), 'fk', { fit: ['B', 'frost', tableA], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { ...IN, tag: 'I run next door' });
S(W(9, 'took') - .05, 'fk', { fit: ['B', 'frost'], yaw: 8, height: 1.0, fov: 42, move: 'push' }, { ...IN, tag: 'take his coffee' });
S(W(9, 'gave') - .05, 'fk', { fit: ['frost', anchor('fk', -1.2, 3.4, -5.2, 2.6, 3)], yaw: -22, height: 3.2, fov: 38, move: 'push' }, { ...IN, tag: 'warm milk' });
S(W(9, 'sang') - .05, 'fk', { fit: ['B', 'frost', lalala], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { ...IN, tag: 'singing' });
S(W(9, 'snoring') - .05, 'fk', { fit: ['frost', zzz], yaw: -8, height: .6, fov: 38, move: 'push' }, { ...IN, tag: 'snoring' });
S(L(10), 'fk', { fit: [anchor('fk', 3.4, 1.4, -2.6, 8, 3.4, 4), zzz], yaw: 0, height: 6, fov: 44, move: 'push' }, { ...IN, tag: 'asleep on his rug' });
S(W(10, 'before') - .1, 'st', { fit: [anchor('st', 24, 7, -20, 17, 13, 2)], yaw: -14, height: 2, fov: 40, move: 'push' }, { ...N_, tag: 'my house flickers out' });
S(L(11), 'st', { fit: [sign7, anchor('st', 20, 6, -18, 20, 12, 2)], yaw: 0, height: 2, fov: 46, move: 'push' }, { look: 'sunset', show: [sign7], tag: 'seven: lights back' });
S(W(11, 'whole') - .05, 'st', { fit: ['mom', 'dad', 'kid', 'kid2', anchor('st', 17, 5, -13, 10, 8, 2)], yaw: 18, height: 2.6, fov: 46, move: 'push' }, { look: 'morning', tag: 'perfect Christmas' });
S(L(12), 'fk', { fit: [anchor('fk', 3.4, 1.4, -2.6, 8, 3.4, 4), clk6pm], yaw: 0, height: 4.5, fov: 46, move: 'push' }, { ...IN, show: [clk6pm], tag: 'slept until dinner' });
S(W(12, 'frost') - .1, 'lr', { fit: ['frost', mine, anchor('lr', 0, 3.2, -6, 12, 6, 2)], yaw: 0, height: 2.4, fov: 46, move: 'push' }, { ...IN, show: [mine], tag: 'Frost opened my presents' });
S(W(12, 'opened') + .5, 'lr', { fit: ['frost', anchor('lr', 4.2, 2, -5, 5, 4, 2)], yaw: -10, height: 1.4, fov: 40, move: 'push' }, { ...IN, tag: 'Frost enjoys them' });
S(L(13), 'bed', { on: 'B', at: 'chest', size: 'full', zoom: 1.0, side: 0, move: 'push', amt: .08, height: 1.6, lookY: .4 }, { ...IN, tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(0, 'wind', { db: -14, dur: 4 });
cue(W(1, 'open'), 'cloth', { db: -12 });
for (let k = 0; k < 3; k++) cue(boom + .2 + k * .7, 'tap', { db: -8, rate: .7 });
cue(woke, 'ding', { db: -9, rate: 1.4 }); cue(W(4, 'dark'), 'wind', { db: -12, dur: 2 });
cue(W(7, 'coffee'), 'clink', { db: -10 }); cue(W(9, 'took'), 'clink', { db: -9 }); cue(W(9, 'gave'), 'plate', { db: -12 });
cue(W(9, 'snoring'), 'dog_pant', { db: -14, rate: .6, dur: 1.2 }); cue(W(10, 'lay'), 'cloth', { db: -11 }); cue(mineOut + .15, 'tap', { db: -7, rate: .6 });
cue(seven, 'ding', { db: -6 }); cue(W(12, 'opened'), 'paper', { db: -6 }); cue(W(12, 'presents'), 'paper', { db: -9 });
