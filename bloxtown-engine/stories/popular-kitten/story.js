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
// ------------------------------------------------------------ sets
street1(['#c9b6e4', '#f3d98b', '#a9d3e8']);
const caf = interior('caf', '#bfe0d8', '#b9a283');
table('caf', -8, -5, 8); table('caf', 0, -3, 8); table('caf', 9, -5, 8);
windowAt('caf', -7, 7.6, '#2f6fd8'); windowAt('caf', 7, 7.6, '#2f6fd8');
for (const x of [-10, -8, -6, -2, 0, 2, 7, 9, 11]) plate('caf', x, x > -3 && x < 3 ? -2.6 : -4.6);

// ------------------------------------------------------------ cast
const B = hero();
const gus = person('gus', { skin: 'light', shirt: '#8a6a4a', shirtStyle: 'stripes', shirt2: '#d9c7a0', pants: '#5a5a66', shoes: '#3a2a20', hair: 'cap', hairColor: '#3f8a3a', glasses: true, scale: .84 });
const brooke = person('brooke', { skin: 'light', shirt: '#ff5fa8', shirtStyle: 'dress', pants: '#ff5fa8', shoes: '#f4f1ea', hair: 'long', hairColor: '#f2d060', scale: .86 });
const kidA = person('kidA', { skin: 'dark', shirt: '#3d9be8', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#e84a4a', hair: 'short', hairColor: '#1a120c', scale: .82 });
const kidB = person('kidB', { skin: 'tan', shirt: '#f08a3a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#f4f1ea', hair: 'curly', hairColor: '#3a2418', scale: .8 });
const teacher = person('teacher', { skin: 'brown', shirt: '#2f5a7a', shirtStyle: 'cardigan', shirt2: '#ffffff', pants: '#5a5a66', shoes: '#2a2a2e', hair: 'bun', hairColor: '#8a8a8a', glasses: true });
const mom = person('mom', { skin: '#c68a5e', shirt: '#2fb5a8', shirtStyle: 'dress', pants: '#2fb5a8', shoes: '#e86a5a', hair: 'bun', hairColor: '#5a3a22' });

// ------------------------------------------------------------ props
function cat(parent, s = 1) { const g = group(parent); g.scale.setScalar(s); const m = plastic('#f59a2a', { rough: .9 }), k = plastic('#1a1a1a'), w = plastic('#fff2dc');
  box(g, m, 0, .55, -.1, .9, .8, 1.3); box(g, m, 0, 1.3, .55, 1.15, .95, .9); box(g, w, 0, 1.1, 1.02, .6, .4, .1); box(g, plastic('#e85a7a'), 0, 1.22, 1.09, .18, .12, .06);
  for (const x of [-.4, .4]) { const e = cyl(g, m, x, 1.95, .55, .0, .55, { r2: .28, seg: 4 }); e.rotation.y = PI / 4; box(g, k, x * .62, 1.45, 1.02, .16, .22, .06); box(g, m, x * .8, .15, .45, .28, .4, .32); box(g, m, x * .8, .15, -.6, .28, .4, .32); }
  const t = box(g, m, 0, 1.2, -.95, .22, 1.1, .22); t.rotation.x = -.5; return g; }
function skunk(parent, s = 1) { const g = group(parent); g.scale.setScalar(s); const k = plastic('#17161c', { rough: .9 }), w = plastic('#ffffff', { rough: .9 });
  box(g, k, 0, .55, -.1, .95, .85, 1.3); box(g, k, 0, 1.25, .55, 1.0, .85, .8); box(g, w, 0, 1.7, .55, .28, .1, .82); box(g, w, 0, 1.0, -.1, .34, .1, 1.32); box(g, w, 0, 1.3, .97, .18, .7, .06);
  for (const x of [-.26, .26]) { box(g, w, x, 1.38, .97, .2, .24, .05); box(g, k, x, 1.36, 1.0, .1, .14, .04); box(g, k, x * 1.4, 1.75, .55, .24, .28, .2); }
  const t = box(g, k, 0, 1.7, -1.0, .8, 2.0, .7); t.rotation.x = .25; box(t, w, 0, .1, -.36, .26, 1.8, .06); return g; }
const kitten = cat(sets.caf, 1.0), kittenSt = cat(sets.st, 1.0);
const stink = skunk(sets.caf, 1.0);
const puffs = [...Array(7)].map((_, i) => sph(sets.caf, plastic('#9fcf3a', { transparent: true, opacity: .75, rough: 1 }), 0, 0, 0, .55 + (i % 3) * .2, { seg: 10, cast: false }));
const rocks = [[-.8, 0, .55], [.3, .1, .7], [1.3, -.1, .45], [-.1, .6, .4]].map(([x, z, r], i) => sph(sets.caf, plastic(['#8a8a94', '#a09a90', '#6f7078', '#b4ada2'][i], { rough: 1 }), x, 2.55 + r * .6 + (i === 3 ? .55 : 0), z, r, { seg: 7, s: [1, .75, 1] }));
const rockH = sph(gus.armR.k, plastic('#4fd0c8', { rough: .15 }), 0, -1.35, .3, .55, { seg: 7, s: [1, .8, 1] });
const chairs = [[-9.6, -6.6], [-6.4, -6.6], [2.2, -5.2]].map(([x, z]) => { const g = group(sets.caf, x, 0, z); box(g, wood, 0, 1.2, 0, 2.0, .3, 2.0); box(g, wood, 0, 2.8, -.9, 2.0, 3.0, .3); return g; });
const ball = soccer(sets.caf, .7);
const paper = box(teacher.armR.k, white, 0, -1.3, .45, 1.0, 1.3, .08);
flash(W(1, 'boom')); flash(W(5, 'one'));
const meow = bubble('caf', 'MEOW!', 3.0, 5.0, -.4, 2.8, W(10, 'meow'), L(11));

const red = { bg: '#e0262a', ink: '#ffffff', edge: '#ffffff' }, green = { bg: '#2f9a4a', ink: '#ffffff', edge: '#ffffff' }, gold = { bg: '#ffd21e', ink: '#22232b', edge: '#ffffff' };
const nf = { w: 2.4, h: 1.4 };
// hook: a street full of numbers
float('st', 'kidA', '40', 0, L(1), { ...green, ...nf }); float('st', 'B', '2', 0, L(1), { ...red, ...nf }); float('st', 'brooke', '90', 0, L(1), { ...gold, ...nf });
float('st', 'kidA', '40', L(1), W(1, 'boom'), { ...green, ...nf }); float('st', 'kidA', '45', W(1, 'boom'), L(2), { ...green, ...nf, w: 2.8, h: 1.7 });
float('caf', 'kidB', '45', L(2), W(2, 'watches'), { ...green, ...nf, dy: 7.5 }); float('caf', 'kidB', '30', W(2, 'watches'), L(3), { ...red, ...nf, dy: 7.5 });
float('caf', 'brooke', '90', L(3), W(3, 'i'), { ...gold, ...nf }); float('caf', 'brooke', '90', W(3, 'i'), L(4), { ...gold, ...nf, dy: 6.4 }); float('caf', 'B', '2', W(3, 'two'), L(4), { ...red, ...nf });
float('caf', 'gus', '1', L(4), L(5), { ...red, ...nf });
float('caf', 'B', '2', L(5), W(5, 'one'), { ...red, ...nf }); float('caf', 'B', '100', W(5, 'one'), W(12, 'jumped'), { ...gold, w: 3.4, h: 1.8, dy: 8.3 });
float('caf', 'gus', '1', L(8), L(12), { ...red, ...nf }); float('caf', 'gus', '1', L(14), L(16), { ...red, ...nf });
float('caf', kitten, '100', W(12, 'number'), L(14), { ...gold, w: 2.8, h: 1.5, dy: 5.4 });
float('caf', 'B', '2', L(13), W(15, 'three'), { ...red, ...nf }); float('caf', 'B', '3', W(15, 'three'), L(16), { ...green, ...nf });
float('caf', 'brooke', '100', L(16), W(16, 'skunk'), { ...gold, w: 3, h: 1.6, dy: 8.3 }); float('caf', 'brooke', '0', W(16, 'skunk'), L(17), { ...red, ...nf, w: 2.6, h: 1.7, dy: 8.3 });
float('caf', 'B', '3', L(17), 1e9, { ...green, ...nf }); float('caf', 'gus', '1', L(17), 1e9, { ...red, ...nf });

// ------------------------------------------------------------ action
act(B, [...hidden('st', [0, -13], 0, L(0)), { t: L(0), do: 'sad', face: 'worried' }, gone(L(1)),
  put('caf', L(3), [2.2, -1.4], -10), { t: L(3), do: 'idle', face: 'sad' }, { t: W(3, 'mom'), do: 'idle', face: 'worried' }, gone(L(4)),
  put('caf', L(5), [-3.4, .5], 40), { t: L(5), do: 'walk', path: [[-.6, .5]], speed: 6, face: 'neutral', endYaw: 0 }, { t: W(5, 'one'), do: 'gasp', face: 'surprised' },
  { t: L(6), do: 'idle', face: 'grin' }, put('caf', L(7), [-3.2, -.8], -35), { t: L(7), do: 'idle', face: 'grin' }, put('caf', W(7, 'team'), [-.4, -1.6], 0), { t: W(7, 'team'), do: 'cheer', face: 'laugh' }, put('caf', W(7, 'teacher'), [1.0, -.6], -55), { t: W(7, 'teacher'), do: 'idle', face: 'grin' }, put('caf', L(8), [-1.6, -.6], 30), { t: L(8), do: 'shrug', face: 'smile' },
  put('caf', L(9), [0, -5.0], 0), { t: L(9), ...sit({ face: 'grin' }) },
  put('caf', L(10), [0, -.4], 0), { t: L(10), do: 'idle', face: 'smile' }, { t: W(10, 'meow'), do: 'gasp', face: 'surprised' },
  put('caf', L(11), [0, -.4], 180), { t: L(11), do: 'idle', face: 'surprised' },
  put('caf', L(12), [-1.2, -.4], 25), { t: L(12), do: 'gasp', face: 'surprised' }, { t: L(13), do: 'sad', face: 'sad' }, { t: L(14), do: 'idle', face: 'hopeful' }, { t: W(14, 'rock'), do: 'hold', face: 'smile' },
  { t: L(15), do: 'hold', face: 'grin' }, gone(L(16)),
  put('caf', L(17), [-.9, .6], 6), { t: L(17), do: 'idle', face: 'smile' }, { t: W(17, 'you'), do: 'point', face: 'grin' }]);
act(gus, [...hidden('caf', [.2, -1.6], 0, L(4)), { t: L(4), do: 'idle', face: 'smile' }, { t: W(4, 'rocks'), do: 'point', face: 'grin' }, gone(L(5)),
  put('caf', L(8), [2.4, -1.4], -35), { t: L(8), do: 'idle', face: 'hopeful' }, { t: W(8, 'told'), do: 'sad', face: 'sad' },
  put('caf', L(9), [9, -7.2], -10), { t: L(9), ...sit({ face: 'sad', slump: true }) }, gone(L(10)),
  put('caf', L(14), [5.4, -.6], -80), { t: L(14), do: 'walk', path: [[1.3, -.5]], speed: 4.5, face: 'smile', endYaw: -40 }, { t: W(14, 'gave'), do: 'reach', face: 'grin' },
  { t: L(15), do: 'reach', face: 'grin' }, gone(L(16)), put('caf', L(17), [1.6, .2], -8), { t: L(17), do: 'idle', face: 'grin' }]);
act(brooke, [...hidden('st', [3.4, -13], -8, L(0)), { t: L(0), do: 'wave', face: 'grin' }, gone(L(1)),
  put('caf', L(3), [-2.4, -1.4], 10), { t: L(3), do: 'wave', face: 'grin' }, { t: W(3, 'two'), do: 'idle', face: 'smile' }, gone(L(4)),
  put('caf', L(6), [-4.2, -.6], 70), { t: L(6), do: 'wave', face: 'grin' },
  put('caf', L(7), [-7.6, -1.6], 20), { t: L(7), do: 'point', face: 'grin', yaw: 40 }, gone(W(7, 'team')),
  put('caf', L(9), [-3.4, -5.0], 25), { t: L(9), ...sit({ face: 'laugh' }) }, gone(L(10)),
  put('caf', L(16), [-7, -.6], 90), { t: L(16), do: 'walk', path: [[-1.0, -.6]], speed: 5, face: 'grin', endYaw: 10 }, { t: W(16, 'skunk'), do: 'shrug', face: 'worried' }, gone(L(17))]);
act(kidA, [...hidden('st', [-3.2, -12.3], 8, L(0)), { t: L(0), do: 'idle', face: 'smile' }, { t: L(1), do: 'talk', face: 'grin' }, { t: W(1, 'boom'), do: 'cheer', face: 'laugh' }, gone(L(2)),
  put('caf', L(6), [3.6, -.6], -70), { t: L(6), do: 'cheer', face: 'grin' }, gone(L(7)),
  put('caf', W(7, 'team'), [-3.4, -.6], 45), { t: W(7, 'team'), do: 'point', face: 'grin' }, gone(W(7, 'teacher')),
  put('caf', L(9), [3.4, -5.0], -25), { t: L(9), ...sit({ face: 'laugh' }) }, gone(L(10)),
  put('caf', L(13), [6.4, -1.0], -90), { t: L(13), do: 'run', path: [[3.6, .2]], speed: 5, face: 'grin', endYaw: -50 }, { t: W(13, 'followed'), do: 'cheer', face: 'grin' }, gone(L(14)),
  put('caf', L(16), [2.4, -1.0], -60), { t: L(16), do: 'wave', face: 'grin' }, { t: W(16, 'skunk'), do: 'run', path: [[7.6, -.8]], speed: 9, face: 'worried' }, gone(L(17))]);
act(kidB, [...hidden('st', [-7.8, -13], 25, L(1)), { t: L(1), do: 'laugh', face: 'laugh' },
  put('caf', L(2), [-1.0, -1.0], 0), { t: L(2), do: 'walk', path: [[.2, -.2]], speed: 3, face: 'smile' }, { t: W(2, 'trip'), do: 'fall', face: 'surprised', tilt: 1.35 }, gone(L(3)),
  put('caf', W(7, 'team'), [2.8, -.6], -30), { t: W(7, 'team'), do: 'cheer', face: 'grin' }, gone(W(7, 'teacher')),
  put('caf', L(13), [8.4, -2.2], -90), { t: L(13), do: 'run', path: [[6.8, -.8]], speed: 5, face: 'laugh', endYaw: -60 }, gone(L(14))]);
act(teacher, [...hidden('caf', [-2.4, -.8], 55, W(7, 'teacher')), { t: W(7, 'teacher'), do: 'reach', face: 'grin' }, gone(L(8))]);
act(mom, [...hidden('caf', [4.2, -1.4], -55, W(3, 'mom') - .15), { t: W(3, 'mom') - .15, do: 'wave', face: 'grin' }, gone(L(4))]);

// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  rocks.forEach((r) => { r.visible = win(tt, L(4), L(5)) || win(tt, L(9), L(10)); });
  const rx = win(tt, L(9), L(10)) ? 11.3 : 2.2; rocks.forEach((r, i) => { r.position.x = rx + [-.8, .3, 1.3, -.1][i]; r.position.z = (win(tt, L(9), L(10)) ? -4.4 : -1.2) + [0, .1, -.1, .6][i]; r.position.y = (win(tt, L(9), L(10)) ? 2.55 : 0) + [.33, .42, .27, .24][i]; });
  rockH.visible = win(tt, L(14), L(16));
  chairs.forEach((c) => { c.visible = win(tt, L(7), W(7, 'team')); });
  ball.visible = win(tt, W(7, 'team'), W(7, 'teacher')); ball.position.set(-.4, 3.4 + Math.abs(Math.sin(tt * 7)) * 1.2, -.8);
  paper.visible = win(tt, W(7, 'teacher'), L(8));
  // the kitten: on B's back, peeking over his shoulder, then down to the floor
  const tj = W(12, 'jumped') - .1, u = prog(tt, tj, .6);
  kitten.visible = win(tt, W(10, 'meow') - .1, L(16)); kitten.rotation.y = 0;
  if (tt < L(11)) kitten.position.set(1.05, 4.0 + backOut(prog(tt, W(10, 'meow') - .1, .3)) * .35, -.7);
  else if (tt < L(12)) { kitten.position.set(0, 3.5, .45); kitten.rotation.y = .5 * Math.sin(tt * 2); }
  else if (tt < L(13)) kitten.position.set(...hopP([-1.0, 3.8, -.6], [1.9, 0, 1.0], u, 1.4));
  else if (tt < L(14)) kitten.position.set(2.4 + prog(tt, L(13), 1.2) * 1.6, Math.abs(Math.sin(tt * 9)) * .3, 2.4);
  else kitten.position.set(5.0, 0, -1.0);
  if (win(tt, L(14), L(16))) kitten.visible = false;
  kittenSt.visible = false;
  const sk = win(tt, L(16), L(17)), b = A.brooke.root.position, ox = sets.caf.position.x;
  stink.visible = sk; stink.position.set(b.x - ox + 1.7, 3.6, b.z + .5); stink.scale.setScalar(1.1); stink.rotation.y = -.5;
  puffs.forEach((p, i) => { const q = tt - W(16, 'skunk') - i * .08; p.visible = sk && q > 0; const a = i * .9; p.position.set(b.x - ox + Math.cos(a) * (2.4 + q * 2), 3.6 + Math.sin(i * 2) * 1.2 + q * .6, b.z - 1.2 + Math.sin(a)); });
  tickFloats(tt, s);
}
const S = shooter(tick);
S(0, 'st', { fit: ['kidA', 'B', 'brooke', anchor('st', 0, 6.6, -13, 9, 1.6)], yaw: 0, height: 1.0, fov: 44, margin: .08, move: 'push' }, { tag: 'hook: numbers over heads' });
S(L(1), 'st', { fit: ['kidA', 'kidB', anchor('st', -2.4, 6.4, -12, 3, 2)], yaw: 4, height: 1.2, fov: 42, move: 'push' }, { tag: 'a good joke' });
S(W(1, 'boom') - .02, 'st', { fit: ['kidA', anchor('st', -2.4, 6.4, -12, 3, 2.2)], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'plus five' });
S(L(2), 'caf', { fit: [anchor('caf', .2, 3.0, -.4, 6, 6)], yaw: 26, height: 2.4, fov: 44, move: 'push' }, { tag: 'trip in the lunch line' });
S(L(3), 'caf', { fit: ['brooke', anchor('caf', -2.4, 6.0, -1.4, 3, 1.8)], yaw: -6, height: .8, fov: 40, move: 'push' }, { tag: 'Brooke: ninety' });
S(W(3, 'i') - .05, 'caf', { fit: ['B', anchor('caf', 2.2, 6.0, -1.4, 3, 1.8)], yaw: 8, height: .8, fov: 40, move: 'push' }, { tag: 'me: two' });
S(W(3, 'mom') - .2, 'caf', { fit: ['B', 'mom', anchor('caf', 2.2, 6.0, -1.4, 3, 1.8)], yaw: 0, height: 1.2, fov: 42 }, { tag: 'one point was mom' });
S(L(4), 'caf', { fit: ['gus', anchor('caf', 2.2, 1.0, -.9, 3.4, 2)], yaw: -4, height: 2.6, fov: 42, move: 'push' }, { tag: 'Gus and his rocks' });
S(L(5), 'caf', { fit: ['B', anchor('caf', -1.9, 5.8, .5, 5.6, 3)], yaw: 6, height: 1.2, fov: 44 }, { tag: 'Monday, I walk in' });
S(W(5, 'number') - .05, 'caf', { fit: ['B', anchor('caf', -.6, 7.5, .5, 4, 2.2)], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'one hundred' });
S(L(6), 'caf', { fit: ['brooke', 'B', 'kidA', anchor('caf', -.6, 7.4, .5, 4, 2)], yaw: 0, height: 2.6, fov: 46, move: 'push' }, { tag: 'everyone wants me' });
S(L(7), 'caf', { fit: ['brooke', 'B', chairs[0]], yaw: 6, height: 2.2, fov: 42, move: 'push' }, { tag: 'saved me a seat' });
S(W(7, 'team') - .05, 'caf', { fit: ['kidA', 'kidB', 'B', anchor('caf', -.4, 6.0, -1.6, 3.4, 2)], yaw: 0, height: 2.0, fov: 46 }, { tag: 'picked first' });
S(W(7, 'teacher') - .05, 'caf', { fit: ['teacher', 'B', anchor('caf', 1.0, 6.0, -.6, 3.4, 2)], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'teacher wants an autograph' });
S(L(8), 'caf', { fit: ['B', 'gus', anchor('caf', -1.6, 7.4, -.6, 3.6, 2)], yaw: 0, height: 1.8, fov: 42, move: 'push' }, { tag: 'told Gus I was busy' });
S(L(9), 'caf', { fit: ['brooke', 'B', 'kidA', anchor('caf', 0, 7.2, -5, 4, 2)], yaw: -4, height: 5, fov: 46, move: 'push' }, { tag: 'my own table' });
S(W(9, 'gus') - .1, 'caf', { fit: ['gus', anchor('caf', 10, 5.0, -5.4, 4.6, 4)], yaw: -8, height: 3.4, fov: 44, move: 'push' }, { tag: 'Gus alone' });
S(L(10), 'caf', { fit: ['B', meow, anchor('caf', 0, 7.4, -.4, 3.8, 2)], yaw: 14, height: .4, fov: 40, move: 'push' }, { tag: 'my hood says meow' });
S(L(11), 'caf', { fit: [anchor('caf', 0, 5.4, 0, 3.8, 6.2)], yaw: 14, height: 1.0, fov: 36, move: 'push' }, { tag: 'a kitten in the hood' });
S(L(12), 'caf', { fit: ['B', anchor('caf', 1.9, 3.3, 1.0, 3.2, 6.6)], yaw: 0, height: 1.8, fov: 46 }, { tag: 'the number jumps out' });
S(W(12, 'it', 2) - .05, 'caf', { fit: [anchor('caf', 1.9, 3.3, 1.0, 3.8, 6.2)], yaw: 0, height: 1.4, fov: 40, move: 'push' }, { tag: "the kitten's score" });
S(L(13), 'caf', { fit: ['B', anchor('caf', -1.2, 6.0, -.4, 3, 2)], yaw: -8, height: .8, fov: 40, move: 'push' }, { tag: 'back to two' });
S(W(13, 'everybody') - .05, 'caf', { fit: ['kidA', 'kidB', anchor('caf', 3.4, 3.3, 1.0, 3, 6.4)], yaw: 0, height: 2.0, fov: 46 }, { tag: 'everyone follows the cat' });
S(L(14), 'caf', { fit: ['B', 'gus', anchor('caf', -.2, 6.0, -.4, 4, 1.8)], yaw: 6, height: 1.4, fov: 44, move: 'push' }, { tag: 'except Gus' });
S(W(14, 'gave') - .05, 'caf', { fit: ['B', 'gus'], yaw: -4, height: .8, fov: 38, move: 'push' }, { tag: 'his best rock' });
S(L(15), 'caf', { fit: ['B', 'gus', anchor('caf', -1.2, 6.0, -.4, 3, 2)], yaw: 4, height: 1.0, fov: 42, move: 'push' }, { tag: 'up to three' });
S(L(16), 'caf', { fit: ['brooke', 'kidA', anchor('caf', -1.0, 7.2, -.6, 3.4, 2)], yaw: 0, height: 1.6, fov: 46 }, { tag: 'Brooke wants a hundred too' });
S(W(16, 'skunk') - .1, 'caf', { fit: ['brooke', anchor('caf', -.4, 5.8, -1.0, 5, 4.8)], yaw: -10, height: 1.0, fov: 42, move: 'push' }, { tag: 'a skunk in her hood' });
S(L(17), 'caf', { fit: ['B', 'gus', anchor('caf', .4, 6.2, .4, 5, 1.8)], yaw: 0, height: 1.6, fov: 42, move: 'push' }, { tag: 'B asks the viewer' });
