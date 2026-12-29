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
const { cue, move } = window.BT;
const dark = plastic('#1b1c22'), gold = plastic('#f2c230', { rough: .3 }), glassM = plastic('#bfe6ff', { transparent: true, opacity: .35, rough: .1 });
const shardM = plastic('#cfeeff', { rough: .1, emissive: '#9fd8ff', ei: .35 });
function chair(parent, x, z, col = '#2f6fd8') {
  const g = group(parent, x, 0, z), m = plastic(col, { rough: .6 });
  box(g, m, 0, 1.25, 0, 2.1, .25, 1.7); box(g, m, 0, 2.5, -.95, 2.1, 2.2, .2);
  for (const dx of [-.9, .9]) for (const dz of [-.7, .7]) box(g, dark, dx, .6, dz, .18, 1.2, .18); return g;
}
function desk(parent, x, z) {
  const g = group(parent, x, 0, z); box(g, plastic('#d9a35a'), 0, 2.2, 0, 4.2, .25, 2.0);
  box(g, plastic('#b07a44'), 0, 1.45, .9, 4.0, 1.3, .12); for (const dx of [-1.9, 1.9]) for (const dz of [-.8, .8]) box(g, dark, dx, 1.05, dz, .2, 2.1, .2);
  box(g, white, -.9, 2.36, 0, 1.0, .05, 1.3, { cast: false }); return g;
}
// a teddy bear: round brown body, head with round ears and a light muzzle, black eyes and nose, a red bow
function teddy(parent, col = '#a8682e', s = 1) {
  const g = group(parent); g.scale.setScalar(s); const m = plastic(col, { rough: .95 }), lt = plastic('#f0d2a8', { rough: .95 });
  sph(g, m, 0, .55, 0, .55, { s: [1, 1.1, .9] }); sph(g, lt, 0, .5, .38, .3, { s: [1, 1.1, .5] });
  sph(g, m, 0, 1.35, 0, .45); for (const sx of [-1, 1]) { sph(g, m, sx * .36, 1.72, 0, .17); sph(g, lt, sx * .36, 1.72, .08, .09);
    sph(g, m, sx * .55, .75, .12, .18, { s: [1, 1.6, 1] }); sph(g, m, sx * .3, .12, .25, .2, { s: [1, .8, 1.4] }); sph(g, dark, sx * .15, 1.45, .39, .06); }
  sph(g, lt, 0, 1.25, .38, .17, { s: [1.2, .9, .8] }); sph(g, dark, 0, 1.3, .52, .06);
  box(g, plastic('#e0262a'), 0, .98, .3, .5, .16, .12); return g;
}
const heldBear = (a, col) => { const g = group(a.waist, 0, -.4, 1.1); teddy(g, col, 1.0); g.visible = false; return g; };
function candy(parent, x, y, z, col) {
  const g = group(parent, x, y, z), m = plastic(col, { rough: .3 });
  sph(g, m, 0, 0, 0, .22, { s: [1.3, 1, 1] }); for (const sx of [-1, 1]) { const c = cyl(g, m, sx * .38, 0, 0, .2, .3, { r2: .02, seg: 8 }); c.rotation.z = sx * PI / 2; } return g;
}
function lolly(parent, x, y, z, col) { const g = group(parent, x, y, z); cyl(g, white, 0, .45, 0, .04, .9, { seg: 6 }); const d = cyl(g, plastic(col, { rough: .3 }), 0, 1.05, 0, .38, .14, { seg: 20 }); d.rotation.x = PI / 2; return g; }
function book(a, col) { const g = group(a.waist, 0, 2.05, 1.05); box(g, plastic(col), 0, 0, 0, 1.7, 1.4, .25); box(g, white, 0, 0, -.02, 1.6, 1.3, .24, { cast: false }); g.visible = false; return g; }
// ------------------------------------------------------------ town: the bell tower at sunrise
place('town'); street('town', { len: 300, houses: [{ x: -24, side: -1, color: '#a9d3e8' }, { x: 24, side: -1, color: '#f2b8b0' }, { x: -48, side: -1 }, { x: 48, side: -1 }], lamps: [-12, 12], trees: [{ x: -36, side: -1 }, { x: 36, side: -1 }] });
const stone = plastic('#d9c9a8', { map: noiseTex('#ffffff', 77, [2, 4], 12), rough: .85 });
{ const T = sets.town; box(T, stone, 0, 7, -22, 8, 14, 8); box(T, white, 0, 14.2, -22, 8.8, .5, 8.8);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(T, stone, sx * 3.5, 17.2, -22 + sz * 3.5, 1, 6, 1);
  box(T, white, 0, 20.4, -22, 8.8, .5, 8.8); const r = cyl(T, plastic('#8a3b32', { rough: .8 }), 0, 23, -22, 6.4, 4.6, { r2: .1, seg: 4 }); r.rotation.y = PI / 4;
  box(T, plastic('#7a4a2a'), 0, 3, -17.9, 3, 6, .3); box(T, dark, 0, 19.9, -22, .3, .6, .3); }
const truthSign = board(sets.town, 'TRUTH DAY', 6.4, 2.2, { bg: '#ffd21e', ink: '#1b1c22' }); truthSign.position.set(0, 11.6, -17.8);
const bellG = group(sets.town, 0, 19.7, -22);
{ sph(bellG, gold, 0, -1.0, 0, 1.35, { s: [1, .8, 1] }); cyl(bellG, gold, 0, -2.2, 0, 2.0, 2.4, { r2: 1.35, seg: 28 }); cyl(bellG, gold, 0, -3.45, 0, 2.15, .3, { seg: 28 }); sph(bellG, dark, 0, -3.7, 0, .38); }
const bellA = anchor('town', 0, 17.2, -22, 8.4, 7.6, 1), towerTopA = anchor('town', 0, 15, -20, 8.4, 12.4, 1);
// ------------------------------------------------------------ classroom
interior('cls', '#bfe0b2', '#a9774a'); const CL = sets.cls;
{ box(CL, plastic('#8a5a34'), -2, 8.4, -11.7, 12.4, 4.8, .2); box(CL, plastic('#1f5a3a'), -2, 8.4, -11.55, 11.8, 4.2, .1, { cast: false });
  for (const [x, y, w] of [[-5.6, 9.4, 3.2], [-4.8, 8.4, 4.4], [1.0, 9.6, 2.6], [1.6, 8.0, 3.6]]) box(CL, plastic('#f7f4ee'), x, y, -11.48, w, .14, .04, { cast: false }); }
windowAt('cls', 12.5, 7, '#3a6a4a');
const speaker = group(CL, 9.6, 10.2, -11.4); { box(speaker, plastic('#e8e4da'), 0, 0, 0, 2.4, 2.4, .9); const gr = cyl(speaker, dark, 0, 0, .46, .85, .06, { seg: 24 }); gr.rotation.x = PI / 2; sph(speaker, plastic('#555a66'), 0, 0, .5, .25); }
const SEATS = { B: [-7, -4], k1: [-1.5, -4], k2: [4, -4], k3: [-4.2, -9.5], k4: [1.2, -9.5], k5: [6.6, -9.5] };
const ccols = { B: '#2f6fd8', k1: '#3fae5a', k2: '#e8782a', k3: '#c83a4a', k4: '#6a3fa8', k5: '#2f6fd8' };
for (const k in SEATS) { const [x, z] = SEATS[k]; chair(CL, x, z, ccols[k]); desk(CL, x, z + 1.8); }
const candies = [[-.9, '#e0262a'], [-.3, '#2f8a4a'], [.3, '#f2c230'], [.9, '#6a3fa8'], [-.6, '#2f6fd8'], [.6, '#f47fb0']].map(([dx, col], i) => candy(CL, SEATS.B[0] + dx + .4, 2.55 + (i > 3 ? .3 : 0), -2.0 + (i % 2) * .5, col));
const lollies = [lolly(CL, SEATS.B[0] - 1.5, 2.33, -1.8, '#e0262a'), lolly(CL, SEATS.B[0] + 1.6, 2.33, -1.6, '#3fae5a')];
const candyAll = [...candies, ...lollies];
const clsA = anchor('cls', -1.4, 3.2, -6, 18, 6, 1), deskBA = anchor('cls', SEATS.B[0], 2.6, -2.2, 4.4, 1.6, 2);
// ------------------------------------------------------------ the school trip (a memory: night by the tent)
place('trip'); const TR = sets.trip;
{ const tent = plastic('#e8782a', { rough: .8 }), inner = plastic('#5a3018', { rough: 1 });
  for (const sx of [-1, 1]) { const p = box(TR, tent, sx * 1.9, 2.4, -7, .3, 5.6, 7); p.rotation.z = sx * .62; }
  box(TR, inner, 0, 1.6, -10.4, 4.4, 3, .2); box(TR, plastic('#3d5f8f', { rough: .9 }), 0, .5, -.4, 2.6, 1.0, 4.4);
  box(TR, plastic('#2f4f7f', { rough: .9 }), 0, .6, -2.5, 2.8, 1.2, .6);
  for (const [x, z] of [[-14, -14], [12, -16], [-20, -4], [18, -6]]) tree('trip', x, z, 1.2);
  const fire = group(TR, 6.5, 0, 1); for (let i = 0; i < 4; i++) { const l = box(fire, wood, 0, .3, 0, 2.2, .35, .35); l.rotation.y = i * PI / 4; } sph(fire, plastic('#ffb030', { emissive: '#ff8a20', ei: 1.6 }), 0, .9, 0, .5, { s: [1, 1.6, 1] }); glow(fire, 0, 1.2, 0, 5, '#ffa040'); }
// ------------------------------------------------------------ the principal's office
interior('off', '#cfe0c8', '#7a5a3a'); const OF = sets.off;
windowAt('off', -10, 7.4, '#3a6a4a');
{ const dw = plastic('#6e4428', { rough: .7 }); box(OF, dw, 0, 2.9, -4, 9, .3, 3.4); box(OF, plastic('#5a361e'), 0, 1.45, -2.35, 8.8, 2.6, .2);
  box(OF, plastic('#2a2a36'), 0, 3.0, -8.2, 3.4, 6, .6);
  box(OF, plastic('#5a361e'), 7.5, 4, -11.2, 5, 8, 1.2); for (const y of [2.4, 4.6, 6.8]) box(OF, wood, 7.5, y, -10.6, 4.8, .2, .2);
  for (const [x, y, c] of [[6.4, 2.9, '#c83a4a'], [7.1, 2.9, '#2f6fd8'], [8.2, 5.1, '#3fae5a'], [7.0, 5.1, '#f2c230'], [8.6, 7.3, '#6a3fa8']]) box(OF, plastic(c), x, y + .3, -10.9, .5, 1.1, .8); }
const club = group(OF, -6.5, 0, -11.2); { cyl(club, plastic('#b8bcc4', { rough: .3 }), 0, 2.4, 0, .07, 4.6, { seg: 8 }); box(club, plastic('#8a8e96', { rough: .3 }), .25, .15, 0, .7, .3, .3); box(club, dark, 0, 4.5, 0, .2, .9, .2); } club.rotation.z = -.15;
const mic = group(OF, -1.8, 3.05, -3.3); { cyl(mic, dark, 0, .08, 0, .55, .16, { seg: 20 }); const st = cyl(mic, plastic('#9aa0aa', { rough: .3 }), 0, .7, .12, .07, 1.2, { seg: 8 }); st.rotation.x = .2; sph(mic, plastic('#30333c', { rough: .5 }), 0, 1.4, .25, .34, { s: [1, 1.3, 1] }); }
const micLed = sph(OF, plastic('#ff2a2a', { emissive: '#ff2a2a', ei: 2 }), -1.8, 3.22, -2.78, .13, { cast: false }); const micGlow = glow(OF, -1.8, 3.25, -2.7, 1.2, '#ff3030');
const drawer = group(OF, 1.6, 2.1, -2.2); { box(drawer, plastic('#7a4c2c'), 0, 0, 0, 2.6, 1.0, .2); box(drawer, gold, 0, 0, .15, .8, .14, .14); box(drawer, plastic('#4a2e1a'), 0, -.35, -1.0, 2.4, .25, 2.0); box(drawer, plastic('#4a2e1a'), -1.2, 0, -1, .1, .9, 2); box(drawer, plastic('#4a2e1a'), 1.2, 0, -1, .1, .9, 2);
  for (let i = 0; i < 7; i++) { const s = box(drawer, shardM, -.9 + i * .3, -.12, -.5 - (i % 3) * .35, .45, .06, .3); s.rotation.y = i * .9; }
  const tb = teddy(drawer, '#8a8e96', .75); tb.position.set(.2, -.05, -.25); tb.rotation.x = -PI / 2; }
const drawerA = anchor('off', 1.6, 2.6, -1.3, 3.2, 2.4, 2.2);
// ------------------------------------------------------------ the hallway with the trophy case
interior('hall', '#f2e6c8', '#b9b6ae'); const HL = sets.hall;
const caseG = group(HL, 0, 0, -10.6);
{ const fr = plastic('#7a4c2c'); box(caseG, plastic('#3a2a20'), 0, 4, -.7, 8, 6.4, .2); box(caseG, fr, 0, .6, 0, 8.4, 1.2, 1.6); box(caseG, fr, 0, 7.3, 0, 8.4, .4, 1.6);
  for (const sx of [-1, 1]) box(caseG, fr, sx * 4.05, 4, 0, .3, 7, 1.6); box(caseG, fr, 0, 4.2, 0, 7.8, .15, 1.4);
  for (const [x, y, s] of [[-2.6, 1.2, 1], [0, 1.2, 1.3], [2.6, 1.2, 1], [-1.4, 4.3, .9], [1.6, 4.3, .9]]) { const t = group(caseG, x, y, 0); t.scale.setScalar(s);
    box(t, dark, 0, .25, 0, 1, .5, .8); cyl(t, gold, 0, .9, 0, .12, .8, { seg: 10 }); cyl(t, gold, 0, 1.75, 0, .55, 1.0, { r2: .3, seg: 20 }); for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.25, .07, 6, 12), gold); h.position.set(sx * .6, 1.85, 0); t.add(h); } } }
const pane = box(caseG, glassM, 0, 4, .75, 7.8, 6.2, .08, { cast: false });
const jag = group(caseG, 0, 0, .75); for (const [x, y, r] of [[-3.5, 6.6, .5], [3.4, 6.5, -.6], [-3.6, 1.6, -.4], [3.5, 1.9, .7], [-2.6, 6.9, .2]]) { const s = box(jag, shardM, x, y, 0, 1.0, .6, .06, { cast: false }); s.rotation.z = r; }
const floorShards = group(HL, 0, 0, -8.6); for (let i = 0; i < 14; i++) { const s = box(floorShards, shardM, -3.4 + (i * 1.37) % 6.8, .06, (i * .53) % 2.2, .5 + (i % 3) * .2, .06, .35, { cast: false }); s.rotation.y = i * 1.1; }
const golfBall = sph(HL, white, 0, 0, 0, .22, { seg: 12 });
const caseA = anchor('hall', 0, 4, -10, 8.6, 7.6, 1.6);
// ------------------------------------------------------------ lunch room
interior('lunch', '#f3d98b', '#9fb4c8'); const LU = sets.lunch;
table('lunch', 0, -3.2, 10, 3.6); windowAt('lunch', -9, 7.4, '#2f6fd8'); windowAt('lunch', 9, 7.4, '#2f6fd8');
for (const [x, c] of [[-2.3, '#3fae5a'], [2.3, '#e8782a']]) { box(LU, plastic(c), x, 2.6, -2.4, 2.4, .12, 1.6, { cast: false }); sph(LU, plastic('#f2c230'), x - .5, 2.8, -2.4, .3); box(LU, plastic('#c8742a'), x + .4, 2.85, -2.4, .9, .4, .6); }
box(LU, wood, 0, .75, -5.6, 10, 1.5, 1.6);
const lunchA = anchor('lunch', 0, 3.4, -4.4, 9, 4.6, 2);
// ------------------------------------------------------------ cast
const B = hero();
const max = person('max', { skin: 'light', shirt: '#d8262a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'cap', hairColor: '#1f3f8f', scale: .96 });
const grant = person('grant', { skin: 'brown', shirt: '#2f4f7f', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2a2a36', shoes: '#1b1b1f', hair: 'rim', hairColor: '#cfcfcf', glasses: true, scale: 1.04 });
const KIDS = {
  k1: person('k1', { skin: 'tan', shirt: '#3fae5a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'long', hairColor: '#e0b040', scale: .8 }),
  k2: person('k2', { skin: 'dark', shirt: '#e8782a', shirtStyle: 'stripes', shirt2: '#f4f1ea', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .82 }),
  k3: person('k3', { skin: 'light', shirt: '#6a3fa8', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e4e4ea', hair: 'bun', hairColor: '#8a3a1a', scale: .8 }),
  k4: person('k4', { skin: 'warm', shirt: '#22a8b8', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'short', hairColor: '#2a1a10', scale: .82 }),
  k5: person('k5', { skin: 'brown', shirt: '#f47fb0', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'long', hairColor: '#1a120c', scale: .8 }),
};
const maxBear = heldBear(max, '#a8682e'), grantBear = heldBear(grant, '#8a8e96');
const books = { k1: book(KIDS.k1, '#2f6fd8'), k2: book(KIDS.k2, '#c83a4a'), k3: book(KIDS.k3, '#3fae5a'), k4: book(KIDS.k4, '#f2c230'), k5: book(KIDS.k5, '#6a3fa8') };
const clubHeld = group(grant.armR.k, 0, -1.0, 0); { cyl(clubHeld, plastic('#b8bcc4', { rough: .3 }), 0, -2.2, 0, .07, 4.4, { seg: 8 }); box(clubHeld, plastic('#8a8e96', { rough: .3 }), 0, -4.4, .3, .3, .3, .8); } clubHeld.visible = false;
// ------------------------------------------------------------ action
const BS = SEATS.B, sitB = (t, face, o = {}) => sit({ t, face, ...o });
const t10w = W(10, 'walked') - .3, t10c = W(10, 'candy') - .1;
act(B, [...hidden('town', [-1.2, -7.2], 10, L(0)), { t: L(0), do: 'idle', face: 'smile', lookUp: 25 }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised' },
  put('cls', L(2), BS, 0), sitB(L(2), 'sad'), sitB(L(3), 'determined', { look: [-1.5, 3.4, -4] }), sitB(W(3, 'everything'), 'hopeful', { look: [4, 3.4, -4] }),
  sitB(L(4), 'worried', { look: [-3.4, 4, -.6] }), sitB(L(6), 'worried'), sitB(W(6, 'truth'), 'surprised'),
  sitB(L(7), 'surprised'), sitB(L(8), 'worried'), sitB(L(9), 'sad'),
  put('cls', t10w, [-9.5, 1.2], 90), { t: t10w, do: 'walk', path: [[7, 1.2]], speed: 6.5 },
  put('cls', t10c, BS, 0), sitB(t10c, 'surprised'), sitB(t10c + .8, 'grin'),
  put('off', L(11), [9, -1.2], -90), { t: L(11), do: 'walk', path: [[4.2, -1.2]], speed: 6.5, endYaw: -125 }, { t: L(12), do: 'idle', face: 'worried', yaw: -125 },
  { t: L(14), do: 'shrug', face: 'worried', yaw: -125 }, { t: W(14, 'truth'), do: 'idle', face: 'surprised', yaw: -125 },
  { t: L(15), do: 'point', face: 'determined', yaw: -125 }, { t: L(16), do: 'idle', face: 'surprised', yaw: -125 }, { t: L(17), do: 'gasp', face: 'surprised', yaw: -125 }, gone(L(18)),
  put('lunch', L(20), [0, 1.0], 0), { t: L(20), do: 'idle', face: 'smile' }, { t: W(20, 'secret'), do: 'point', face: 'grin' }]);
const MX = [-3.4, -.6];
act(max, [...hidden('cls', MX, -65, L(4)), { t: L(4), do: 'point', face: 'grin' }, { t: W(4, 'laughed'), do: 'laugh', face: 'laugh' },
  { t: L(5), do: 'talk', face: 'grin' }, { t: L(6), do: 'idle', face: 'smile' }, { t: L(7), do: 'idle', face: 'surprised' },
  put('trip', W(7, 'trip') - .1, [0, -2.2], 0), sit({ t: W(7, 'trip') - .1, face: 'sleep', legsOut: true, drop: 1.6, arms: 'hold' }),
  put('cls', L(8), MX, -65), { t: L(8), do: 'idle', face: 'worried' }, gone(L(9)),
  put('cls', L(18), [-.4, 1.4], 0), { t: L(18), do: 'idle', face: 'surprised' }, { t: W(18, 'nobody'), do: 'cheer', face: 'grin' }, gone(L(19)),
  put('lunch', L(19), [-2.3, -5.6], 0), sit({ t: L(19), face: 'grin', arms: 'hold' }), sit({ t: W(19, 'compare'), face: 'laugh', arms: 'hold' })]);
const golfT = W(15, 'golf') - .15, hitT = golfT + .55, breakT = hitT + .35;
act(grant, [...hidden('off', [0, -6.9], 0, L(11)), sit({ t: L(11), face: 'determined', drop: .3 }), { t: L(11) + .1, do: 'sit', drop: .3, face: 'determined', look: [8, 4, -1.2] },
  { t: L(12), do: 'sit', drop: .3, face: 'determined', look: [4.2, 4, -1.2] }, { t: W(12, 'blame'), do: 'sit', drop: .3, face: 'grin', look: [4.2, 4, -1.2] },
  { t: L(13), do: 'sit', drop: .3, face: 'smile', look: [4.2, 4, -1.2] }, { t: L(14), do: 'sit', drop: .3, face: 'determined', look: [4.2, 4, -1.2] },
  put('hall', golfT, [-3.8, -5.0], 100), { t: golfT, do: 'tug', face: 'determined' }, { t: hitT - .1, do: 'reach', face: 'determined' }, { t: breakT, do: 'gasp', face: 'surprised' },
  put('off', W(15, 'hid') - .1, [0, -6.9], 0), { t: W(15, 'hid') - .1, do: 'sit', drop: .3, face: 'surprised', arms: 'gasp' },
  { t: L(16), do: 'sit', drop: .3, face: 'worried' }, { t: W(16, 'truth'), do: 'sit', drop: .3, face: 'surprised', arms: 'gasp' },
  { t: L(17), do: 'sit', drop: .3, face: 'cry', look: [1.6, 2, -1] }, gone(L(18)),
  put('lunch', L(19), [2.3, -5.6], 0), sit({ t: L(19), face: 'smile', arms: 'hold' }), sit({ t: W(19, 'compare'), face: 'grin', arms: 'hold' })]);
const bookT = W(10, 'walked') - .1, bookEnd = t10c;
for (const k in KIDS) {
  const s = SEATS[k], talkTo = { k1: 60, k2: -60, k3: 50, k4: -50, k5: -40 }[k];
  act(KIDS[k], [...hidden('cls', s, 0, L(2)), sit({ t: L(2), face: 'grin', yaw: talkTo }), sit({ t: L(4), face: 'surprised', yaw: 0, look: [-3.4, 4, -.6] }),
    sit({ t: W(7, 'buttons') - .2, face: 'laugh', yaw: 0, arms: 'gasp' }), sit({ t: L(8), face: 'laugh', yaw: 0, arms: 'stretch' }),
    sit({ t: L(9), face: 'worried', yaw: 0, look: [-7, 3.5, -4] }), sit({ t: bookT, face: 'worried', yaw: 0, arms: 'gasp' }), sit({ t: bookEnd, face: 'neutral', yaw: 0 }),
    sit({ t: W(13, 'whole') - .1, face: 'surprised', yaw: 0, lookUp: 30 }), sit({ t: L(18), face: 'laugh', yaw: 0, arms: 'stretch' })]);
}
// ------------------------------------------------------------ frame
const ballFrom = [-3.0, .25, -4.4], ballTo = [0, 3.0, -9.9];
function tick(tt, s) {
  tickFloats(tt, s);
  truthSign.visible = !s.noSign;
  // the bell swings from "rings" to the end of the hook
  const sw = tt >= W(1, 'rings') - .1 ? Math.sin((tt - W(1, 'rings') + .1) * 5.5) * .45 * Math.max(0, 1 - (tt - W(1, 'rings')) / 7) : 0; bellG.rotation.z = sw;
  // Max goes red while the class laughs
  max.headMat.color.set(win(tt, L(8), L(10)) ? '#ff8a7a' : '#ffffff');
  maxBear.visible = s.set === 'trip' || s.set === 'lunch'; grantBear.visible = s.set === 'lunch';
  for (const k in books) books[k].visible = win(tt, bookT, bookEnd);
  candyAll.forEach((c, i) => pop(c, tt, t10c + .15 + i * .12));
  micLed.visible = micGlow.visible = (tt * 1.4) % 1 < .7;
  // golf memory: the case is whole until the ball hits it
  const whole = win(tt, golfT, breakT); pane.visible = whole; jag.visible = !whole; floorShards.visible = !whole;
  clubHeld.visible = win(tt, golfT, W(15, 'hid') - .1); club.visible = !clubHeld.visible;
  golfBall.visible = win(tt, hitT, breakT); if (golfBall.visible) golfBall.position.set(...hopP(ballFrom, ballTo, prog(tt, hitT, breakT - hitT), 1.2));
  drawer.position.z = -2.2 + 1.7 * easeIO(prog(tt, L(17), .5)) * (tt >= L(17) ? 1 : 0);
}
const S = shooter(tick);
const P = (pos, look, fov = 44, k = .07) => ({ pos, look, pos2: pos.map((v, i) => v + (look[i] - v) * k), fov });
// hook: the bell tower with its sign, me in front
S(0, 'town', { fit: ['B', truthSign, towerTopA], yaw: 6, height: -1.4, fov: 46, move: 'push' }, { look: 'morning', tag: 'hook: truth day bell tower' });
S(L(1), 'town', { fit: [bellA], yaw: -8, height: -2, fov: 40, move: 'push' }, { look: 'morning', noSign: true, tag: 'the big bell rings' });
S(W(1, 'boom') - .05, 'town', { fit: ['B', anchor('town', -1.2, 3.2, -7.2, 3.6, 5)], yaw: 0, height: .6, fov: 40, move: 'push' }, { look: 'morning', noSign: true, tag: 'lies come out true' });
S(L(2), 'cls', P([-14, 9, 8], [-2, 2.6, -6], 46), { tag: 'quietest kid, nobody talks' });
S(L(3), 'cls', { fit: ['B', deskBA], yaw: 10, height: .9, fov: 38, move: 'push' }, { tag: 'I notice everything' });
S(L(4), 'cls', { fit: ['B', 'max', deskBA], yaw: 10, height: 1.4, fov: 44, move: 'push' }, { tag: 'Max laughs at me' });
S(W(4, 'everyone') - .05, 'cls', P([-12, 10, 9], [-1, 2.6, -6], 46), { tag: 'in front of everyone' });
S(L(5), 'cls', { fit: ['max', anchor('cls', MX[0], 3.6, MX[1], 3, 4)], yaw: -40, height: .6, fov: 38, move: 'push' }, { tag: 'Max asks' });
S(L(6), 'cls', { fit: ['B', deskBA], yaw: -6, height: .9, fov: 38, move: 'push' }, { tag: 'I try to say none' });
S(L(7), 'cls', { fit: ['B', 'max', deskBA], yaw: 4, height: 1.2, fov: 42, move: 'push' }, { tag: 'I said' });
S(W(7, 'trip') - .12, 'trip', { fit: ['max', anchor('trip', 0, 2.6, -4, 6, 5.6, 4)], yaw: 0, height: 2.2, fov: 44, move: 'push' }, { look: 'night', grade: 'warm', tag: 'trip: Max asleep' });
S(W(7, 'teddy') - .1, 'trip', { fit: [anchor('trip', 0, 2.4, -1.4, 2.6, 2.6, 1)], yaw: 0, height: .6, fov: 36, move: 'push' }, { look: 'night', grade: 'warm', tag: 'teddy bear Mister Buttons' });
S(L(8), 'cls', P([10, 9, 8], [-1, 3, -6], 46), { tag: 'class laughs' });
S(W(8, 'max') - .05, 'cls', { fit: ['max', anchor('cls', MX[0], 4.3, MX[1], 2.4, 2.6)], yaw: -45, height: .3, fov: 36, move: 'push' }, { tag: 'Max bright red' });
S(L(9), 'cls', P([-12, 11, 10], [-1.5, 2.6, -6], 46), { tag: 'everyone scared of me' });
S(t10w + .02, 'cls', P([0, 8, 14], [-.5, 2.6, -4.5], 46), { tag: 'kids hide behind books' });
S(t10c + .02, 'cls', { fit: ['B', deskBA], yaw: 0, height: 1.8, fov: 40, move: 'push' }, { tag: 'candy on my desk' });
S(W(10, 'quiet') - .2, 'cls', { fit: [deskBA], yaw: 0, height: 2.4, fov: 36, move: 'push' }, { tag: 'candy close' });
S(L(11), 'off', P([3.5, 6.5, 8], [2, 3.6, -4.5], 42), { tag: 'office: Mister Grant' });
S(L(12), 'off', { fit: ['grant', anchor('off', 0, 4.4, -6.9, 3, 3.6)], yaw: 10, height: .8, fov: 38, move: 'push' }, { tag: 'he wants a kid to blame' });
S(W(12, 'glass') - .1, 'hall', { fit: [caseA, anchor('hall', 0, 1, -8, 8, 1, 3)], yaw: 0, height: 1.4, fov: 44, move: 'push' }, { tag: 'the broken trophy case' });
S(L(13), 'off', { fit: [anchor('off', -1.8, 3.9, -3.2, 2.2, 2.2, 1)], yaw: 15, height: .8, fov: 36, move: 'push' }, { tag: 'microphone is on' });
S(W(13, 'whole') - .1, 'cls', P([-8, 8, 10], [3, 5.5, -8], 46), { tag: 'the whole school hears' });
S(L(14), 'off', { fit: ['B', anchor('off', 4.2, 3.6, -1.2, 3, 4)], yaw: -60, height: .6, fov: 38, move: 'push' }, { tag: 'I try to say I do not know' });
S(L(15), 'off', { fit: [anchor('off', 0, 4.4, -6.9, 3, 3.6), anchor('off', 4.2, 3.4, -1.2, 2.6, 4)], yaw: -30, height: 3.4, fov: 40, move: 'push' }, { tag: 'you broke it yourself' });
S(golfT - .02, 'hall', { fit: ['grant', caseA], yaw: 35, height: 1.0, fov: 44, move: 'push' }, { grade: 'warm', tag: 'golf memory: the case breaks' });
S(W(15, 'hid') - .12, 'off', { fit: ['grant', anchor('off', 0, 4.4, -6.9, 3, 3.6)], yaw: 0, height: .8, fov: 38, move: 'push' }, { tag: 'hid the pieces' });
S(L(16), 'off', P([5, 7, 11], [1, 3.6, -4.5], 42), { tag: 'Grant tries to deny' });
S(W(16, 'truth') - .1, 'off', { fit: ['grant', anchor('off', 0, 4.4, -6.9, 3, 3.6)], yaw: -10, height: .6, fov: 38, move: 'push' }, { tag: 'the truth comes out of him' });
S(L(17), 'off', P([1.6, 9, 5], [1.2, 2.6, -3], 42), { tag: 'drawer opens' });
S(W(17, 'teddy') - .1, 'off', P([1.6, 6.5, 1.8], [1.6, 2.0, -1.4], 36), { tag: 'teddy bear and glass' });
S(L(18), 'cls', P([-6, 6, 12], [1.5, 4.5, -6], 46), { tag: 'school hears, nobody laughs at Max' });
S(W(18, 'nobody') - .05, 'cls', { fit: ['max', anchor('cls', -.4, 3, 1.4, 4, 5)], yaw: 0, height: 1.0, fov: 40, move: 'push' }, { tag: 'Max cheers' });
S(L(19), 'lunch', P([0, 6, 8], [0, 3.6, -5], 42), { tag: 'lunch with teddy bears' });
S(W(19, 'compare') - .1, 'lunch', { fit: [anchor('lunch', 0, 4.0, -5, 9, 3.8, 1)], yaw: 0, height: .6, fov: 38, move: 'push' }, { tag: 'compare teddy bears' });
S(L(20), 'lunch', { on: 'B', at: 'chest', size: 'full', zoom: 1.2, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'rings') - .1, 'ding', { db: -6, rate: .45 }); cue(W(1, 'rings') + 1.0, 'ding', { db: -9, rate: .45 });
cue(W(1, 'boom'), 'poof', { db: -10 });
cue(W(7, 'buttons'), 'cloth', { db: -12 });
cue(t10c + .15, 'tap', { db: -11 }); cue(t10c + .5, 'tap', { db: -12 }); cue(t10c + .85, 'tap', { db: -12 });
cue(W(13, 'microphone'), 'tap', { db: -10 });
cue(hitT, 'whoosh', { db: -10 }); cue(breakT, 'glass_break', { db: -6 });
cue(L(17) + .05, 'thud', { db: -10 });
cue(W(18, 'nobody'), 'whoosh', { db: -12 });
