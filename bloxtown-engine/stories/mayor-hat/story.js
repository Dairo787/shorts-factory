const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, walkMat, clamp, lerp, easeIO } = window.BT;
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
const { cue } = window.BT;
const gold = plastic('#f2c230', { rough: .3 }), dark = plastic('#1b1c22'), cash = plastic('#4fbf5a'), red = plastic('#d8262a', { rough: .4 });
const waffle = plastic('#d9a35a', { rough: .8 }), pinkS = plastic('#f7a6c8', { rough: .7 }), mintS = plastic('#9fe3c2', { rough: .7 }), choc = plastic('#7a4a2a', { rough: .7 });
// the golden mayor hat (top hat, red band); origin = centre of the wearer's head
function hatParts(g) { cyl(g, gold, 0, .66, 0, .9, .12, { seg: 24 }); cyl(g, gold, 0, 1.3, 0, .55, 1.3, { seg: 24 }); cyl(g, red, 0, .82, 0, .565, .22, { seg: 24 }); cyl(g, gold, 0, 1.97, 0, .58, .06, { seg: 24 }); return g; }
// an ice cream cone with one or two scoops (origin at the tip)
function cone(parent, x, y, z, k = 1, two = true) {
  const g = group(parent, x, y, z); g.scale.setScalar(k);
  cyl(g, waffle, 0, .65, 0, .06, 1.3, { r2: .46, seg: 16 }); sph(g, pinkS, 0, 1.4, 0, .5, { seg: 16 });
  if (two) sph(g, mintS, 0, 2.05, 0, .46, { seg: 16 }); return g;
}
const coinsN = (set, n) => [...Array(n)].map(() => { const c = cyl(sets[set], gold, 0, 0, 0, .32, .09, { seg: 16, cast: false }); c.visible = false; return c; });
// ------------------------------------------------------------ town: Mister Grant's ice cream shop, my stand across the street
place('town');
street('town', { len: 300, houses: [{ x: -30, side: -1, color: '#a9d3e8' }, { x: 30, side: -1, color: '#bfe0b2' }, { x: -54, side: -1 }, { x: 54, side: -1 },
  { x: -26, side: 1, color: '#f3d98b' }, { x: 26, side: 1, color: '#c9b6e4' }], lamps: [-17, 17], trees: [{ x: -17, side: -1 }, { x: 17, side: -1 }] });
const T = sets.town;
const shopG = group(T, 0, 0, -19);
{ const wall = plastic('#f7b8cf', { map: noiseTex('#ffffff', 61, [2, 2], 0), rough: .8 });
  box(shopG, wall, 0, 5.5, 0, 20, 11, 9); box(shopG, white, 0, 11.3, 0, 20.6, .6, 9.6);
  box(shopG, plastic('#dff2ff', { emissive: '#bfe4ff', ei: .3 }), -3.6, 4.2, 4.55, 8, 4.6, .15, { cast: false });
  box(shopG, white, -3.6, 1.7, 4.7, 8.6, .45, .5); box(shopG, plastic('#8a3b5a'), 5.2, 3.2, 4.55, 2.8, 6.2, .2, { cast: false });
  const aw = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e0407a'; c.fillRect(i * w / 8, 0, w / 8, h); } });
  const a = box(shopG, plastic('#ffffff', { map: aw }), -3.6, 7.0, 5.8, 10, .3, 2.8); a.rotation.x = .35;
  cone(shopG, 0, 11.6, -1, 3.2); }
const shopAnchor = anchor('town', 0, 9, -16, 20, 18);
const shopBoard = board(T, 'ICE CREAM', 8.4, 2.0, { bg: '#fff6e0', ink: '#d8326a' }); shopBoard.position.set(0, 9.4, -14.25);
const closedBoard = board(T, 'CLOSED', 8.4, 2.0, { bg: '#d8262a', ink: '#ffffff', edge: '#ffffff' }); closedBoard.position.set(0, 9.4, -14.15);
// the outdoor counter with the cash register
const ctr = group(T); box(ctr, plastic('#ffffff'), 1.5, 1.6, -10.6, 6.4, 3.2, 1.8); box(ctr, plastic('#e0407a'), 1.5, 1.6, -9.68, 6.4, 2.4, .05, { cast: false });
const reg = group(T, 3.2, 3.2, -10.6);
{ const gm = plastic('#5a6070', { rough: .4 }); box(reg, gm, 0, .5, 0, 2.6, 1.0, 1.8); box(reg, gm, 0, 1.45, -.4, 2.4, .9, 1.0);
  const kp = box(reg, plastic('#3a3f4c'), 0, 1.12, .45, 2.2, .14, 1.0); kp.rotation.x = .45;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const k = box(reg, white, -.75 + j * .5, 1.2 + i * .18, .25 + i * .22, .3, .1, .16, { cast: false }); k.rotation.x = .45; }
  const disp = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#123a1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#7dff8f'; c.font = 'bold 54px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', w / 2, h / 2 + 3); });
  box(reg, plastic('#ffffff', { map: disp, emissive: '#ffffff', ei: .4 }).clone(), 0, 2.35, -.4, 1.4, .7, .2); box(reg, gm, 0, 2.0, -.4, .3, .2, .2);
  box(reg, plastic('#3a3f4c'), 0, .3, 1.05, 2.3, .5, .4); }
const regPile = box(T, gold, 3.2, 3.55, -9.55, 2.1, .3, .5, { cast: false });
const regAnchor = anchor('town', 3.2, 4.4, -10.4, 3.2, 3.2);
// money next to Grant (line 2)
const moneyG = group(T, 1.4, .4, -9.2);
for (let i = 0; i < 4; i++) for (let j = 0; j <= i % 2; j++) box(moneyG, cash, (i - 1.5) * .6, .25 + j * .5, (i % 2) * .5, .55, .45, .9);
for (let i = 0; i < 5; i++) cyl(moneyG, gold, -.7 + i * .35, .15 + (i % 3) * .1, .9, .3, .25 + (i % 3) * .2, { seg: 14 });
// my stand across the street (faces the shop)
const stand = group(T, 0, 0, 9); stand.rotation.y = PI;
{ const st = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#2f9fd8'; c.fillRect(i * w / 8, 0, w / 8, h); } });
  box(stand, plastic('#8fd0f0'), 0, 1.3, 0, 7, 2.6, 2); box(stand, white, 0, 2.7, 0, 7.4, .2, 2.4);
  for (const x of [-3.4, 3.4]) box(stand, wood, x, 4.4, -.6, .3, 3.6, .3);
  box(stand, plastic('#ffffff', { map: st }), 0, 6.3, -.2, 7.8, .3, 3.2);
  cone(stand, 1.8, 2.8, .4, 1.0); cone(stand, .9, 2.8, .5, .9); }
const jarG = group(T, 2.2, 2.8, 8.6);
{ cyl(jarG, plastic('#cfeaff', { transparent: true, opacity: .35, rough: .1 }), 0, .9, 0, .75, 1.8, { seg: 20, cast: false }); cyl(jarG, plastic('#c9c9c9'), 0, 1.9, 0, .78, .2, { seg: 20 }); }
const jarFill = cyl(T, gold, 2.2, 0, 8.6, .66, 1, { seg: 20, cast: false });
const jarAnchor = anchor('town', 2.2, 4.0, 8.6, 2.0, 2.6);
const standAnchor = anchor('town', 0, 3.6, 9, 8, 7.4);
const standBoard = board(T, 'ICE CREAM\n2 SCOOPS!', 6.2, 2.4, { bg: '#fff6e0', ink: '#2f6fd8' }); standBoard.position.set(0, 8.1, 8.2);
const bigCone = anchor('town', -1.8, 4.2, 8.4, 1.6, 2.8);
// ------------------------------------------------------------ backyard
place('yard'); const { house } = window.BT;
house('yard', 0, -26, -1, { color: '#a9d3e8' }); fence('yard', -26, 26, -15); tree('yard', -14, -18); tree('yard', 15, -19, 1.1);
const Y = sets.yard;
box(Y, plastic('#8a5a34', { rough: .9 }), -1.6, 1.0, -7, 1.8, 2.0, 1.8);
const pig = group(Y, -1.6, 2.0, -7);
{ const pk = plastic('#f59ac0', { rough: .45 }); sph(pig, pk, 0, .8, 0, .8, { s: [1.3, 1, 1] }); const sn = cyl(pig, plastic('#f27aa8'), 0, .85, .82, .28, .3, { seg: 16 }); sn.rotation.x = PI / 2;
  for (const s of [-1, 1]) { box(pig, dark, s * .1, .88, .98, .07, .12, .02, { cast: false }); box(pig, pk, s * .4, 1.55, .3, .3, .35, .12); box(pig, dark, s * .3, 1.05, .7, .1, .14, .04, { cast: false }); for (const z of [-.4, .4]) cyl(pig, pk, s * .55, .15, z, .16, .4, { seg: 10 }); }
  box(pig, dark, 0, 1.6, -.1, .5, .04, .12, { cast: false }); }
const pigAnchor = anchor('yard', -1.6, 3.0, -7, 2.6, 2.4);
const hole = cyl(Y, plastic('#3a2616', { rough: 1 }), -2.4, .03, -5.8, 1.4, .06, { seg: 24, cast: false });
const mound = sph(Y, plastic('#6e4a2e', { rough: 1 }), -4.6, 0, -6.4, 1.1, { s: [1.2, .55, 1] });
function chest(parent, x, z) {
  const g = group(parent, x, 0, z), br = plastic('#8a5a34', { rough: .7 });
  box(g, br, 0, .7, 0, 2.6, 1.4, 1.6); for (const s of [-1, 1]) box(g, gold, s * .9, .7, 0, .2, 1.45, 1.65);
  const lid = group(g, 0, 1.4, -.8); lid.rotation.x = -1.2; box(lid, br, 0, .25, .8, 2.6, .5, 1.6); for (const s of [-1, 1]) box(lid, gold, s * .9, .25, .8, .2, .55, 1.65);
  box(g, gold, 0, .95, .82, .35, .4, .1);
  for (let i = 0; i < 14; i++) sph(g, gold, -1 + (i % 7) * .33, 1.45 + Math.floor(i / 7) * .15, -.4 + Math.floor(i / 7) * .5, .26, { seg: 10, s: [1, .45, 1] });
  glow(g, 0, 1.6, 0, 3.6, '#ffd21e'); return g;
}
const yardChest = chest(Y, -2.4, -5.8); const chestAnchor = anchor('yard', -2.4, 1.2, -5.8, 3, 2.4);
const townChest = chest(T, 5.8, -9.2); const townChestA = anchor('town', 5.8, 1.6, -9.2, 3, 2.6);
// ------------------------------------------------------------ cast
const me = hero();
const grant = person('grant', { skin: 'light', shirt: '#5a3a8a', shirtStyle: 'cardigan', shirt2: '#f2c230', pants: '#1c1d24', shoes: '#111116', hair: 'short', hairColor: '#8a8a8a', glasses: true, scale: 1.0 });
const grantA = person('grantA', { skin: 'light', shirt: '#e0407a', shirtStyle: 'apron', pants: '#1c1d24', shoes: '#111116', hair: 'short', hairColor: '#8a8a8a', glasses: true, scale: 1.0 });
for (const a of [grant, grantA]) for (const x of [-.22, .22]) { const m = box(a.head, plastic('#6a6a6a'), x, -.17, .63, .34, .09, .06); m.rotation.z = x < 0 ? .22 : -.22; }
const max = person('max', { skin: 'brown', shirt: '#3aa860', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'short', hairColor: '#1a120c', scale: .82 });
const kids = [
  person('k1', { skin: 'light', shirt: '#e8503a', pants: '#2f3a52', hair: 'long', hairColor: '#c8642a', scale: .78 }),
  person('k2', { skin: 'dark', shirt: '#8a6ad0', pants: '#3d5f8f', hair: 'curly', hairColor: '#1a120c', scale: .74 }),
  person('k3', { skin: 'tan', shirt: '#2fb0a0', shirtStyle: 'stripes', shirt2: '#f4f1ea', pants: '#2f3a52', hair: 'cap', hairColor: '#d8262a', scale: .8 })];
for (const k of kids) act(k, [{ t: 0, do: 'place', set: 'town', at: [-60, 40], hidden: true }]);
const meHat = hatParts(group(me.head)), grantHat = hatParts(group(grant.head));
const flyHat = hatParts(group(T));
const shovel = group(me.armR.k, 0, -1.0, .3); cyl(shovel, wood, 0, -.3, 0, .1, 3.2, { seg: 8 }); box(shovel, plastic('#9aa0aa', { rough: .3 }), 0, -2.1, .1, 1.0, 1.3, .1);
const hammer = group(max.armR.k, 0, -1.0, .2); cyl(hammer, wood, 0, -.2, 0, .09, 1.6, { seg: 8 }); box(hammer, plastic('#6a6f7a'), 0, -1.0, .25, .35, .35, .9);
const handCone = cone(grantA.armR.k, 0, -1.2, .4, .8);
// line one: kids queue at the shop; line two: kids queue at my stand, holding double cones
const lineA = [[-4.2, -9.4, 90], [-6.4, -9.2, 90], [-8.6, -9.4, 90], [-10.8, -9.2, 90], [-13, -9.4, 90], [-15.2, -9.2, 90]];
const lineB = [[-4.4, 7.6, 90], [-6.4, 7.9, 90], [-8.4, 7.6, 90], [-10.4, 7.9, 90]];
const crowdA = lineA.map(([x, z, y], i) => clones('town', kids[i % 3].id, [[x, z, y]])[0]);
for (const k of kids) cone(k.armR.k, 0, -1.2, .4, .7);
const crowdB = lineB.map(([x, z, y], i) => clones('town', kids[(i + 1) % 3].id, [[x, z, y]])[0]);
const showCrowd = (list, tt, t0, t1) => list.forEach((g, i) => { const t = t0 + i * .06, on = win(tt, t, t1); g.visible = on; if (!on) return;
  g.scale.setScalar(g.userData.s0 * Math.max(.05, backOut(clamp((tt - t) / .25, 0, 1)))); g.position.y = .4 + Math.max(0, Math.sin(tt * 6 + i * 1.7)) * .12; });
// ------------------------------------------------------------ timing
const boom = W(1, 'boom'), F5 = W(5, 'flew'), F9 = W(9, 'flew'), F14 = W(14, 'flew'), FD = .8;
const tPaid = W(7, 'paid'), tPay13 = W(13, 'pay'), tClosed = W(16, 'closed'), tNow = W(16, 'now');
// head centres (set coords) where the hat sits
const HG0 = [-2.5, .4 + 4.72, -9.6], HG5 = [-3, .4 + 4.72, -9.6], HB5 = [3.4, .4 + 4.25, -9.6], HB9 = [-1.6, .4 + 4.25, -9.4], HG9 = [1.5, 4.72, -12.4], HG14 = [4.8, .4 + 4.72, 7.4], HB14 = [0, 4.25, 11];
const flights = [[F5, HG5, HB5, 1, .9], [F9, HB9, HG9, .9, 1], [F14, HG14, HB14, 1, .9]];
// ------------------------------------------------------------ boards
const rule1 = float('town', [0, 8.6, -9.2], 'NEW RULE:\nTHE MAYOR PAYS\nFOR ICE CREAM', W(6, 'rule') - .1, L(7), { w: 5.6, h: 3.0, bg: '#fff6e0', ink: '#b8322a' });
const rule2 = float('town', [0, 9.4, -9.8], 'NEW RULE:\nTHE MAYOR PAYS\nFOR ICE CREAM', L(10), L(11), { w: 5.6, h: 3.0, bg: '#fff6e0', ink: '#b8322a' });
const fourB = float('yard', [-1.6, 5.0, -7], '$4', W(3, 'four') - .1, L(4), { w: 2.2, h: 1.3, bg: '#ffd21e' });
const wageB = float('town', 'grantA', '$4 AN HOUR', W(16, 'four') - .2, L(17), { w: 3.8, h: 1.4, dy: 8.4, bg: '#ffd21e' });
// ------------------------------------------------------------ action
act(me, [...hidden('yard', [1.6, -7], -15, L(3)), { t: L(3), do: 'sad', face: 'sad' }, { t: W(3, 'piggy'), do: 'point', face: 'worried', yaw: -40 },
  put('yard', L(4), [.6, -6.2], -60), { t: L(4), do: 'reach', face: 'determined' }, { t: W(4, 'gold'), do: 'cheer', face: 'grin', yaw: -20 },
  put('town', L(5), [3.4, -9.6], -40), { t: L(5), do: 'idle', face: 'hopeful' }, { t: F5 + FD, do: 'cheer', face: 'grin' },
  put('town', L(6), [0, -8.8], 0), { t: L(6), do: 'talk', face: 'determined' }, { t: W(6, 'pays'), do: 'point', face: 'grin' },
  put('town', L(7), [-1.6, -9.4], 90), { t: L(7), do: 'idle', face: 'smile' }, { t: tPaid, do: 'reach', face: 'grin' },
  { t: L(8), do: 'idle', face: 'worried', yaw: 40 }, { t: F9, do: 'sad', face: 'sad' }, { t: W(9, 'broke'), do: 'sad', face: 'cry', yaw: 20 },
  put('town', L(10), [-2.4, -9.2], 30), { t: L(10), do: 'point', face: 'grin' },
  put('town', L(11), [1.8, 11], 180), { t: L(11), do: 'cheer', face: 'grin' },
  put('town', L(12), [0, 11], 180), { t: L(12), do: 'talk', face: 'grin' },
  { t: L(13), do: 'cheer', face: 'laugh', yaw: 160 }, { t: F14 + FD, do: 'cheer', face: 'grin', yaw: 180 },
  { t: L(15), do: 'reach', face: 'grin', yaw: 180 }, { t: W(15, 'myself') - .3, do: 'shrug', face: 'grin' }, gone(L(16)),
  put('town', tNow, [1.4, 11], 180), { t: tNow, do: 'laugh', face: 'laugh' },
  put('town', L(17), [1.5, 7.6], 180), { t: L(17), do: 'idle', face: 'smile' }, { t: W(17, 'your'), do: 'point', face: 'grin' }]);
act(grant, [...hidden('town', [-2.5, -9.6], 15, 0), { t: 0, do: 'idle', face: 'smile' }, { t: W(1, 'money'), do: 'reach', face: 'grin' }, { t: boom, do: 'cheer', face: 'grin' },
  { t: L(2), do: 'wave', face: 'smile' },
  put('town', L(5), [-3, -9.6], 40), { t: L(5), do: 'idle', face: 'smile' }, { t: F5, do: 'gasp', face: 'surprised' }, gone(L(6)),
  put('town', L(7), [1.5, -12.4], 0), { t: L(7), do: 'idle', face: 'grin' }, { t: L(8), do: 'laugh', face: 'laugh' }, { t: F9 + FD, do: 'cheer', face: 'grin' },
  put('town', L(10), [2.6, -9.6], -35), { t: L(10), do: 'idle', face: 'grin' }, { t: W(10, 'mayor') - .1, do: 'gasp', face: 'surprised' }, gone(L(11)),
  put('town', L(13), [4.8, 7.4], -75), { t: L(13), do: 'idle', face: 'worried' }, { t: tPay13 - .1, do: 'reach', face: 'sad' }, { t: F14, do: 'gasp', face: 'surprised' }, { t: F14 + FD, do: 'sad', face: 'cry' }, gone(L(15)),
  put('town', L(16), [-2.5, -9.6], 10), { t: L(16), do: 'sad', face: 'sad' }, gone(tNow)]);
act(grantA, [...hidden('town', [-4.8, 9.4], 165, tNow), { t: tNow, do: 'hold', face: 'sad' }, gone(L(17))]);
act(max, [...hidden('town', [-4.6, 9.8], 190, L(11)), { t: L(11), do: 'reach', face: 'determined' }, { t: W(11, 'stand'), do: 'cheer', face: 'grin' }, gone(L(12))]);
// ------------------------------------------------------------ frame
const pt = (p, q, u, h) => hopP(p, q, u, h);
const spray = (list, tt, t0, dur, from, to, h, step = .07) => list.forEach((b, i) => { const u = (tt - t0 - i * step) / dur, on = u >= 0 && u < 1; b.visible = on; if (on) { b.position.set(...hopP(from, [to[0] + ((i % 3) - 1) * .3, to[1], to[2]], u, h)); b.rotation.set(u * 5 + i, i, u * 3); } });
const coinsPay = coinsN('town', 8), coinsStand = coinsN('town', 8), coinMe = coinsN('town', 1);
function tick(tt, s) {
  const o = s.o || {};
  shopG.visible = ctr.visible = reg.visible = !o.noShop; if (o.noShop) { regPile.visible = moneyG.visible = false; }
  shopBoard.visible = !!o.shopB && tt < tClosed; closedBoard.visible = !!o.shopB && tt >= tClosed;
  stand.visible = jarG.visible = jarFill.visible = !o.noStand && tt >= W(11, 'stand');
  if (stand.visible) { const k = Math.max(.02, backOut(clamp((tt - W(11, 'stand')) / .3, 0, 1))); stand.scale.setScalar(k); jarG.scale.setScalar(k); }
  standBoard.visible = stand.visible && !!o.standB;
  const shopOff = !!o.noShop;
  const fill = tt < L(13) ? 0 : tt < L(14) ? .15 + .35 * clamp((tt - tPay13) / 2, 0, 1) : tt < L(15) ? .5 + .45 * clamp((tt - L(14)) / 2, 0, 1) : .97;
  jarFill.visible = jarFill.visible && fill > 0; jarFill.scale.y = Math.max(.01, fill * 1.6); jarFill.position.y = 2.8 + fill * .8;
  moneyG.visible = !shopOff && tt >= W(1, 'money') && tt < L(3); if (moneyG.visible) moneyG.scale.setScalar(Math.max(.02, backOut(clamp((tt - W(1, 'money')) / .3, 0, 1))));
  const rf = tt < L(7) ? 0 : tt < L(8) ? .3 * clamp((tt - tPaid) / 1.5, 0, 1) : tt < L(9) ? .3 + .7 * clamp((tt - L(8)) / 2.5, 0, 1) : tt < L(16) ? 1 : 0;
  regPile.visible = rf > 0 && !shopOff; regPile.scale.y = Math.max(.02, rf * 2.4); regPile.position.y = 3.4 + rf * .36;
  townChest.visible = win(tt, L(5), L(7));
  yardChest.visible = tt >= W(4, 'box') - .15; if (yardChest.visible) yardChest.position.y = lerp(-1.6, .05, easeIO((tt - W(4, 'box') + .15) / .5));
  hole.visible = mound.visible = tt >= W(4, 'dug') - .2;
  pig.rotation.z = win(tt, W(3, 'four'), W(3, 'four') + .6) ? Math.sin((tt - W(3, 'four')) * 30) * .12 : 0;
  shovel.visible = win(tt, L(4), L(5)); hammer.visible = win(tt, L(11), W(11, 'stand'));
  showCrowd(crowdA, tt, L(7), L(10)); showCrowd(crowdB, tt, L(12), L(15));
  spray(coinsPay, tt, tPaid, .7, [-.4, 3.2, -9.4], [3.2, 4.0, -9.9], 1.6, .12);
  spray(coinsStand, tt, tPay13, .7, [4.0, 3.6, 7.8], [2.2, 4.2, 8.6], 1.4, .14);
  spray(coinMe, tt, L(15) + .3, .7, [.6, 3.4, 10.2], [2.2, 4.4, 8.6], 1.2);
  // the golden hat: on a head, or flying between heads
  const gOn = tt < L(1) || win(tt, boom, F5) || win(tt, F9 + FD, F14), mOn = win(tt, F5 + FD, F9) || tt >= F14 + FD;
  grantHat.visible = gOn; meHat.visible = mOn;
  let fh = null;
  if (win(tt, L(1), boom)) { const d = clamp((tt - (boom - .45)) / .45, 0, 1); fh = { p: [HG0[0], HG0[1] + 2.4 * (1 - d * d), HG0[2]], s: 1, r: tt * 3 }; }
  for (const [t0, a, b, s0, s1] of flights) if (win(tt, t0, t0 + FD)) { const u = easeIO((tt - t0) / FD); fh = { p: pt(a, b, u, 3.2), s: lerp(s0, s1, u), r: u * 2 * PI }; }
  flyHat.visible = !!fh; if (fh) { flyHat.position.set(...fh.p); flyHat.scale.setScalar(fh.s); flyHat.rotation.y = fh.r; }
  tickFloats(tt, s);
}
const S = shooter(tick);
const SH = (t, set, cam, tag, o = {}) => S(t, set, cam, { tag, o, ...(o.shot || {}) });
const hatAir = (p, q) => anchor('town', (p[0] + q[0]) / 2, Math.max(p[1], q[1]) + 2.2, (p[2] + q[2]) / 2, Math.abs(p[0] - q[0]) + 2, 2.4);
SH(0, 'town', { fit: ['grant', shopBoard], yaw: 0, height: 2.0, fov: 46, move: 'push' }, 'hook: the mayor in the golden hat', { shopB: true });
SH(L(1), 'town', { fit: ['grant', moneyG, anchor('town', -2.5, 7.6, -9.6, 2, 2)], yaw: 10, height: 1.2, fov: 44, move: 'push' }, 'most money');
SH(boom - .5, 'town', { fit: ['grant', anchor('town', -2.5, 7.4, -9.6, 2, 1.6)], yaw: -8, height: .6, fov: 40, move: 'push' }, 'boom, the hat lands');
SH(L(2), 'town', { fit: ['grant', shopBoard], yaw: -12, height: 1.6, fov: 44, move: 'push' }, 'Mister Grant', { shopB: true });
SH(W(2, 'only') - .05, 'town', { fit: [shopAnchor, shopBoard], yaw: 10, height: 2.0, fov: 46, move: 'push' }, 'the only ice cream shop', { shopB: true });
SH(L(3), 'yard', { fit: ['B', pigAnchor, anchor('yard', -1.6, 5.0, -7, 2.4, 1.4)], yaw: 0, height: 1.4, fov: 44, move: 'push' }, 'poorest kid');
SH(W(3, 'piggy') - .1, 'yard', { fit: [pigAnchor, anchor('yard', -1.6, 5.0, -7, 2.4, 1.4)], yaw: 8, height: .6, fov: 40, move: 'push' }, 'piggy bank');
SH(L(4), 'yard', { fit: ['B', chestAnchor], yaw: 20, height: 2.4, fov: 44, move: 'push' }, 'digging');
SH(W(4, 'box') - .1, 'yard', { fit: [chestAnchor, 'B'], yaw: -10, height: 1.4, fov: 42, move: 'push' }, 'gold coins');
SH(L(5), 'town', { fit: ['grant', 'B', townChestA], yaw: 0, height: 1.6, fov: 44, move: 'push' }, 'worth more');
SH(F5 - .1, 'town', { fit: ['grant', 'B', hatAir(HG5, HB5)], yaw: 6, height: 1.2, fov: 46, move: 'push' }, 'the hat flies to me');
SH(L(6), 'town', { fit: ['B', rule1], yaw: 0, height: 1.0, fov: 42, move: 'push' }, 'first rule');
SH(L(7), 'town', { fit: ['B', 'grant', anchor('town', -9.5, 2.2, -9.3, 13, 4)], yaw: 28, height: 3.0, fov: 46, move: 'push' }, 'kids line up');
SH(tPaid - .1, 'town', { fit: ['B', 'grant', regAnchor], yaw: 12, height: 1.2, fov: 42, move: 'push' }, 'I pay');
SH(L(8), 'town', { fit: [regAnchor, 'grant'], yaw: -6, height: .8, fov: 40, move: 'push' }, 'cash register');
SH(L(9), 'town', { fit: ['B', 'grant', hatAir(HB9, HG9)], yaw: 6, height: 1.4, fov: 46, move: 'push' }, 'hat flies back');
SH(W(9, 'broke') - .1, 'town', { fit: ['B'], yaw: 20, height: .8, fov: 40, move: 'push' }, 'broke again');
SH(L(10), 'town', { fit: ['B', 'grant', rule2], yaw: 0, height: 1.6, fov: 44, move: 'push' }, 'the rule lasts a year');
SH(W(10, 'mayor') - .1, 'town', { fit: ['grant', rule2], yaw: -10, height: .8, fov: 40, move: 'push' }, 'the mayor pays');
SH(L(11), 'town', { fit: ['max', 'B', standAnchor], yaw: 180, height: 1.6, fov: 50, move: 'push' }, 'Max builds the stand', { standB: true, noShop: true });
SH(W(11, 'across') - .05, 'town', { pos: [12, 30, 34], look: [0, 3, -6], pos2: [11, 28, 31], fov: 50 }, 'across the street', { shopB: true });
SH(L(12), 'town', { fit: [standAnchor, anchor('town', -7.4, 2.2, 7.8, 7, 4)], yaw: 190, height: 2.2, fov: 52, move: 'push' }, 'kids at my stand', { standB: true, noShop: true });
SH(W(12, 'two') - .1, 'town', { fit: [bigCone, 'B'], yaw: 180, height: .6, fov: 40, move: 'push' }, 'two scoops', { noShop: true });
SH(L(13), 'town', { fit: ['grant', 'B', jarAnchor], yaw: 200, height: 1.4, fov: 44, move: 'push' }, 'Grant pays', { noShop: true });
SH(tPay13 - .1, 'town', { fit: ['grant', jarAnchor], yaw: 215, height: .8, fov: 40, move: 'push' }, 'every cone', { noShop: true });
SH(L(14), 'town', { fit: [jarAnchor, 'B'], yaw: 180, height: .6, fov: 40, move: 'push' }, 'the jar fills', { noShop: true });
SH(F14 - .1, 'town', { fit: ['grant', 'B', hatAir(HG14, HB14)], yaw: 195, height: 1.2, fov: 46, move: 'push' }, 'hat back to me', { noShop: true });
SH(L(15), 'town', { fit: ['B', jarAnchor], yaw: 185, height: .8, fov: 40, move: 'push' }, 'I pay myself', { noShop: true });
SH(L(16), 'town', { fit: ['grant', shopBoard], yaw: 0, height: 1.6, fov: 44, move: 'push' }, 'Grant closes the shop', { shopB: true, noStand: true });
SH(tNow - .05, 'town', { fit: ['grantA', 'B', anchor('town', -4.8, 9.1, 9.4, 4, 1.6), standAnchor], yaw: 180, height: 1.4, fov: 50, move: 'push' }, 'Grant scoops at my stand', { noShop: true });
SH(L(17), 'town', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, 'question', { noShop: true });
// ------------------------------------------------------------ sound effects
cue(W(1, 'money'), 'coins', { db: -10 });
cue(boom, 'ding', { db: -7 });
cue(W(3, 'four'), 'clink', { db: -10 });
cue(W(4, 'dug'), 'thud', { db: -10 });
cue(W(4, 'gold'), 'coins', { db: -7 });
cue(F5, 'whoosh', { db: -8 }); cue(F5 + FD, 'ding', { db: -7 });
cue(W(6, 'rule') - .1, 'paper', { db: -11 });
cue(tPaid, 'coins', { db: -9 });
cue(W(8, 'cash'), 'ding', { db: -8 });
cue(F9, 'whoosh', { db: -8 }); cue(F9 + FD, 'ding', { db: -8 });
cue(L(10), 'paper', { db: -12 });
cue(L(11) + .3, 'tap', { db: -10 }); cue(L(11) + .75, 'tap', { db: -10 }); cue(W(11, 'stand'), 'poof', { db: -10 });
cue(tPay13, 'coins', { db: -9 });
cue(F14, 'whoosh', { db: -8 }); cue(F14 + FD, 'ding', { db: -7 });
cue(L(15) + 1.0, 'clink', { db: -10 });
cue(tClosed, 'thud', { db: -10 });
