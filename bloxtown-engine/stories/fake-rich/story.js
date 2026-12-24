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
street1(['#f6efe0', '#c9b6e4', '#bfe0b2']);
interior('din', '#7a2f3f', '#6e4a2e'); table('din', 0, -3, 11, 4); windowAt('din', -8, 7.4, '#d9b24a'); windowAt('din', 8, 7.4, '#d9b24a');
interior('wash', '#cfe3ea', '#b9b6ae');
interior('bed', '#4a4f86', '#8a6a4a');
// sink counter with plates and suds
{ const s = sets.wash; box(s, plastic('#8a9aa8'), 0, 1.4, -3, 12, 2.8, 3); box(s, plastic('#dfe6ee', { rough: .2 }), 0, 2.9, -3, 12.4, .25, 3.2); box(s, plastic('#7fc3ff', { rough: .1 }), 0, 3.0, -2.8, 7, .14, 2.2, { cast: false });
  for (const x of [-4.8, 4.8]) for (let i = 0; i < 11; i++) cyl(s, white, x + (i % 2 ? .12 : -.1), 3.15 + i * .2, -3, .9, .14, { seg: 22 });
  for (let i = 0; i < 22; i++) sph(s, plastic('#ffffff', { rough: 1 }), -3 + (i * 1.7) % 6, 3.1 + (i % 3) * .1, -3.4 + (i * .77) % 1.6, .22 + (i % 4) * .07, { seg: 8, cast: false }); }
// grandma's bed
{ const s = sets.bed; box(s, wood, 0, .8, -5, 9, 1.0, 4); box(s, plastic('#f4f1ea', { rough: 1 }), 0, 1.55, -5, 8.8, .6, 3.8); box(s, plastic('#d8567a', { rough: 1 }), 1.3, 2.05, -5, 6, .5, 3.95); box(s, wood, -4.7, 2.2, -5, .4, 3.2, 4.2); box(s, white, -3.3, 2.1, -5, 1.6, .5, 2.6);
  for (let i = 0; i < 12; i++) box(s, plastic('#7fc36a'), -3 + (i % 6) * 1.2, 1.55 + (i > 5 ? .12 : 0), -3.0, .9, .3, .12, { cast: false }); windowAt('bed', 7, 7.4, '#8a6ad0'); }

// ------------------------------------------------------------ cast
const B = hero();
const leo = person('leo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .82 });
const victor = person('victor', { skin: 'light', shirt: '#6a3fa8', shirtStyle: 'cardigan', shirt2: '#ffd21e', pants: '#2a2a36', shoes: '#111116', hair: 'rim', hairColor: '#8a8a8a', glasses: true, scale: 1.04 });
const kidA = person('kidA', { skin: 'tan', shirt: '#5ab0e8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'bun', hairColor: '#3a2418', scale: .78 });
const kidB = person('kidB', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e84a4a', hair: 'short', hairColor: '#c8642a', scale: .76 });
const ice = person('ice', { skin: 'warm', shirt: '#ff9ac0', shirtStyle: 'apron', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'cap', hairColor: '#f4f1ea' });
const waiter = person('waiter', { skin: 'dark', shirt: '#f4f1ea', shirtStyle: 'apron', pants: '#1c1d24', shoes: '#111116', hair: 'short', hairColor: '#1a120c' });
const gran = person('gran', { skin: '#8d5a3c', shirt: '#f2a0c0', shirtStyle: 'dress', pants: '#f2a0c0', shoes: '#6b4a2a', hair: 'bun', hairColor: '#e0e0e0', glasses: true, scale: .9 });
// Victor's very tall gold hat
const gm = plastic('#f2c230', { rough: .25 });
const hat = group(victor.head, 0, .62, 0); { cyl(hat, gm, 0, .08, 0, .98, .16, { seg: 24 }); cyl(hat, gm, 0, 1.15, 0, .62, 2.1, { seg: 24 }); cyl(hat, plastic('#d8262a'), 0, .34, 0, .645, .3, { seg: 24 }); }
const gcar = car('st', 9.5, -3.2, '#f2c230', 90);
// ice cream cart and cone
const cart = group(sets.st, -10.5, 0, -12.5); { box(cart, plastic('#7fd0e8'), 0, 1.7, 0, 3.4, 1.9, 1.8); box(cart, white, 0, 2.75, 0, 3.6, .25, 2.0); for (const x of [-1.2, 1.2]) { const w = cyl(cart, plastic('#1b1b1f'), x, .6, .95, .6, .3, { seg: 18 }); w.rotation.x = PI / 2; }
  cyl(cart, plastic('#d9a35a'), 0, 3.9, 0, .0, 2.0, { r2: .75, seg: 16 }); sph(cart, plastic('#ff9ac0'), 0, 5.2, 0, .85); sph(cart, plastic('#fff2dc'), 0, 6.1, 0, .65); }
const cone = group(leo.armL.k, 0, -1.2, .4); { cyl(cone, plastic('#d9a35a'), 0, -.2, 0, .0, 1.2, { r2: .4, seg: 12 }); sph(cone, plastic('#ff9ac0'), 0, .6, 0, .5); for (let i = 0; i < 16; i++) box(cone, plastic(['#e0262a', '#ffd21e', '#2f9adf', '#3fae5a'][i % 4]), Math.cos(i * 2.4) * .4, .72 + (i % 4) * .08, Math.sin(i * 2.4) * .4, .08, .2, .08, { cast: false }); }
const packs = [kidA, kidB].map((a, i) => { const g = group(a.armR.k, -.1, -1.2, .7); box(g, plastic(i ? '#d8262a' : '#2f6fd8'), 0, 0, 0, 1.5, 1.8, .8); box(g, plastic('#22232b'), 0, -.3, .45, 1.1, .7, .12); box(g, plastic('#22232b'), 0, 1.05, 0, .7, .3, .2); return g; });
const bill = box(B.armR.k, plastic('#5fbf5a'), 0, -1.35, .4, 1.3, .7, .08);
const floorBill = group(sets.st, 1.6, .5, -10.4); { box(floorBill, plastic('#5fbf5a'), 0, 0, 0, 1.6, .12, .85); cyl(floorBill, plastic('#e6ffd8'), 0, .07, 0, .26, .04, { seg: 16 }); }
const coin = box(leo.armR.k, plastic('#5fbf5a'), 0, -1.35, .5, 1.2, .65, .08);
// twenty lobsters
function lobster(parent) { const g = group(parent); const r = plastic('#e0362a', { rough: .5 }), k = plastic('#1a1a1a'); sph(g, r, 0, .3, 0, .42, { seg: 12, s: [.8, .7, 1.5] }); box(g, r, 0, .25, -.8, .5, .2, .4);
  for (const s of [-1, 1]) { const a = box(g, r, s * .42, .3, .55, .14, .14, .7); a.rotation.y = s * .5; sph(g, r, s * .68, .32, .95, .27, { seg: 10, s: [.8, .6, 1.2] }); sph(g, k, s * .14, .55, .55, .07, { seg: 6 }); } return g; }
const lobs = [...Array(20)].map((_, i) => { const g = lobster(sets.din); const col = i % 7, row = Math.floor(i / 7); g.position.set(-4.4 + col * 1.45 + row * .5, 2.55 + row * .55, -3.8 + row * .7 + (i % 2) * .5); g.rotation.y = Math.sin(i * 7) * .7; return g; });
const sweat = [leo, victor].flatMap((a) => [-1, 1].map((s) => sph(a.head, plastic('#7fc3ff', { rough: .1 }), s * .66, .35, .4, .14, { seg: 10, s: [1, 1.5, 1] })));
const leaves = [...Array(26)].map((_, i) => box(sets.st, plastic(['#5aa846', '#d9a33a', '#8fbf4a'][i % 3]), 0, 0, 0, .45, .08, .32, { cast: false }));
const gust = bubble('st', 'WHOOSH!', .2, 12.0, -13, 4.6, W(9, 'wind'), L(10));

const tag = { bg: '#2f9a4a', ink: '#ffffff', edge: '#ffffff' }, red = { bg: '#e0262a', ink: '#ffffff', edge: '#ffffff' }, card = { bg: '#c8a060', ink: '#3a2410', edge: '#8a6a3a', stick: 1.7 };
// hook
float('st', 'kidA', '$5', 0, L(1), { ...tag, w: 2.4, h: 1.3 , dy: 7.3 }); float('st', 'victor', '$10,000,000', 0, L(1), { ...tag, w: 4.2, h: 1.2 , dy: 8.9 }); float('st', 'B', '$4', 0, L(1), { ...tag, w: 2.6, h: 1.3 , dy: 7.3 });
float('st', 'B', '$4', L(1), W(1, 'boom'), { ...tag, w: 2.4, h: 1.4 , dy: 7.3 }); float('st', 'B', '$5', W(1, 'boom'), L(2), { ...tag, w: 3, h: 1.7 , dy: 7.3 });
float('st', 'leo', '$3', L(2), W(3, 'held'), { ...red, w: 2.6, h: 1.5 , dy: 7.3 });
float('st', 'leo', '$1,000,000', W(3, 'held'), W(10, 'flew'), { ...card, w: 4.4, h: 1.5 , dy: 7.3 });
float('st', 'victor', '$10,000,000', L(5), W(10, 'so'), { ...card, w: 4.8, h: 1.5, stick: 2.2 , dy: 8.9 });
float('din', 'leo', '$1,000,000', L(7), W(7, 'ordered') - .1, { ...card, w: 4.2, h: 1.4 , dy: 7.3 }); float('din', 'victor', '$10,000,000', L(7), W(7, 'ordered') - .1, { ...card, w: 4.4, h: 1.4 , dy: 8.9 });
float('din', 'leo', '$1,000,000', L(8), L(9), { ...card, w: 4.2, h: 1.4, dy: 7.3 }); float('din', 'victor', '$10,000,000', L(8), L(9), { ...card, w: 4.4, h: 1.4, dy: 8.9 });
// the two cardboard signs blow away and the real numbers show
const fly = [['$1,000,000', 4.4, -2.6], ['$10,000,000', 4.8, 2.8]].map(([t, w, x]) => { const g = board(sets.st, t, w, 1.5, card); box(g, wood, 0, -1.6, -.05, .22, 1.7, .12); g.userData.x = x; g.userData.board.userData.sign = undefined; return g; });
float('st', 'leo', '$3', W(10, 'flew'), W(11, 'spent') - .1, { ...red, w: 2.6, h: 1.5 , dy: 7.3 }); float('st', 'victor', '$0', W(10, 'so'), L(12), { ...red, w: 2.8, h: 1.7 , dy: 8.9 });
float('wash', 'victor', '$0', L(12), W(13, 'real'), { ...red, w: 2.6, h: 1.5 , dy: 8.9 }); float('wash', 'leo', '$3', L(12), W(13, 'gave'), { ...tag, w: 2.4, h: 1.4 , dy: 7.3 }); float('wash', 'leo', '$2', W(13, 'gave'), W(13, 'victor') - .05, { ...tag, w: 2.4, h: 1.4 , dy: 7.3 }); float('wash', 'victor', '$1', W(13, 'real'), L(14), { ...tag, w: 3, h: 1.8 , dy: 8.9 });
float('bed', [0, 6.0, -4.6], '$9,000,000', W(14, 'number'), L(16), { ...tag, w: 6.4, h: 2.0 });

// ------------------------------------------------------------ action
act(B, [...hidden('st', [0, -13], 0, L(0)), { t: L(0), do: 'idle', face: 'smile' },
  put('st', L(1), [.2, -11], 0), { t: L(1), do: 'idle', face: 'surprised', lookDown: 25 }, { t: W(1, 'boom'), do: 'hold', face: 'grin' }, gone(L(2)),
  put('bed', L(14), [4.4, -1.8], -60), { t: L(14), do: 'idle', face: 'neutral' }, { t: W(14, 'number'), do: 'gasp', face: 'surprised' }, { t: L(15), do: 'gasp', face: 'surprised' },
  put('bed', L(16), [0, 1.0], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'your'), do: 'point', face: 'grin' }]);
act(leo, [...hidden('st', [-1.6, -12], 8, L(2)), { t: L(2), do: 'sad', face: 'sad' }, { t: W(2, 'tired'), do: 'shrug', face: 'worried' },
  { t: L(3), do: 'idle', face: 'determined' }, { t: W(3, 'held'), do: 'reach', face: 'grin' }, { t: L(4), do: 'idle', face: 'grin' }, { t: W(4, 'ice'), do: 'idle', face: 'laugh' },
  put('st', L(5), [-3.6, -12], 20), { t: L(5), do: 'idle', face: 'surprised', look: [4, 6, -12] }, { t: L(6), do: 'idle', face: 'worried', look: [4, 6, -12] },
  put('din', L(7), [-3.6, -5.6], 15), { t: L(7), ...sit({ face: 'worried' }) }, { t: L(8), do: 'sit', drop: .2, arms: 'gasp', face: 'worried' },
  put('st', L(9), [-2.6, -12], 10), { t: L(9), do: 'gasp', face: 'worried' }, { t: L(10), do: 'reachup', face: 'surprised' }, { t: W(10, 'so'), do: 'gasp', face: 'worried' }, { t: L(11), do: 'idle', face: 'surprised', look: [4, 6, -12] },
  put('wash', L(12), [-2.2, -5.2], 8), { t: L(12), do: 'eat', face: 'sad' }, put('wash', L(13), [-1.6, -.6], 60), { t: L(13), do: 'idle', face: 'smile' }, { t: W(13, 'gave'), do: 'reach', face: 'smile' }, gone(L(14))]);
act(victor, [...hidden('st', [3.8, -12.4], -10, L(0)), { t: L(0), do: 'idle', face: 'grin' }, gone(L(1)),
  put('st', L(5), [3.4, -12], -15), { t: L(5), do: 'wave', face: 'grin' }, { t: W(5, 'ten'), do: 'idle', face: 'smile' }, { t: L(6), do: 'talk', face: 'grin' }, { t: W(6, 'paying'), do: 'point', face: 'grin', yaw: -70 },
  put('din', L(7), [3.6, -5.6], -15), { t: L(7), ...sit({ face: 'laugh' }) }, { t: W(7, 'ordered'), do: 'sit', drop: .2, arms: 'hold', face: 'grin' }, { t: L(8), do: 'sit', drop: .2, arms: 'gasp', face: 'worried' },
  put('st', L(9), [2.6, -12], -10), { t: L(9), do: 'gasp', face: 'worried' }, { t: L(10), do: 'reachup', face: 'surprised' }, { t: W(10, 'so'), do: 'gasp', face: 'worried' }, { t: L(11), do: 'sad', face: 'cry' },
  put('wash', L(12), [2.2, -5.2], -8), { t: L(12), do: 'eat', face: 'sad' }, put('wash', L(13), [1.6, -.6], -60), { t: L(13), do: 'idle', face: 'surprised' }, { t: W(13, 'gave'), do: 'reach', face: 'hopeful' }, { t: W(13, 'real'), do: 'hold', face: 'grin' }, gone(L(14))]);
act(kidA, [...hidden('st', [-4.0, -12.6], 10, L(0)), { t: L(0), do: 'idle', face: 'smile' }, gone(L(1)), put('st', L(4), [-4.4, -11.4], 45), { t: L(4), do: 'hold', face: 'grin' }, gone(L(5))]);
act(kidB, [...hidden('st', [1.4, -10.6], -50, L(4)), { t: L(4), do: 'hold', face: 'grin' }, gone(L(5))]);
act(ice, [...hidden('st', [-10.5, -14.6], 10, L(4)), { t: L(4), do: 'wave', face: 'grin' }, { t: W(4, 'gave') - .1, do: 'reach', face: 'grin' }, gone(L(5))]);
act(waiter, [...hidden('din', [-.2, -6.8], 0, L(8)), { t: L(8), do: 'reach', face: 'neutral' }, gone(L(9))]);
act(gran, [...hidden('bed', [1.6, -5], 90, L(14) - 1), { t: L(14) - 1, do: 'fall', face: 'sleep', tilt: -1.45, lift: 2.1 }, gone(L(16))]);
const billSign = group(sets.din, -.2, 6.6, -4.2); const bs = board(billSign, 'BILL', 2.6, 1.6, { bg: '#ffffff' });

// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  [gran.armR, gran.armL].forEach((m) => { m.j.rotation.set(0, 0, 0); m.k.rotation.x = -.1; });   // asleep: arms by her sides, not over her face
  billSign.visible = win(tt, L(8), L(9));
  bill.visible = win(tt, W(1, 'boom'), L(2)); floorBill.visible = win(tt, L(1), W(1, 'boom'));
  packs.forEach((p) => { p.visible = win(tt, L(4), L(5)); }); cone.visible = win(tt, W(4, 'gave'), L(5));
  gcar.visible = win(tt, L(5), L(7));
  cart.visible = win(tt, L(4), L(5));
  coin.visible = win(tt, W(13, 'gave') - .1, L(14));
  lobs.forEach((g, i) => { const k = prog(tt, W(7, 'ordered') - .1 + i * .045, .2); g.visible = k > 0 && tt < L(9); g.scale.setScalar(Math.max(.05, backOut(k)) * 1.15); });
  sweat.forEach((d, i) => { d.visible = win(tt, L(8), L(9)); d.position.y = .4 - ((tt * 1.4 + i * .3) % .7); });
  const gusty = win(tt, W(9, 'wind'), L(11));
  leaves.forEach((l, i) => { l.visible = gusty; const u = (tt * .9 + i * .137) % 1; l.position.set(-14 + u * 30, 1.2 + (i % 9) * .85 + Math.sin(tt * 6 + i) * .4, -13.4 - (i % 5) * .25); l.rotation.set(tt * 7 + i, tt * 5, i); });
  fly.forEach((g, i) => { const t0 = i ? W(10, 'so') : W(10, 'flew'), q = tt - t0; g.visible = q >= 0 && q < 1.1; g.position.set(g.userData.x + q * 6 * (i ? 1.2 : .8), (i ? 9.2 : 6.0) + q * 5, -12); g.rotation.z = -q * 4; });
  tickFloats(tt, s);
}
const S = shooter(tick);
S(0, 'st', { fit: ['kidA', 'B', 'victor', anchor('st', .5, 7.6, -12.4, 10.6, 4.4)], yaw: 0, height: .8, fov: 46, margin: .06, move: 'push' }, { tag: 'hook: money over heads' });
S(L(1), 'st', { fit: ['B', floorBill, anchor('st', .2, 6.8, -11, 3, 1.6)], yaw: 6, height: 4.0, fov: 44, move: 'push' }, { tag: 'find a dollar' });
S(W(1, 'boom') - .02, 'st', { fit: ['B', anchor('st', .2, 6.3, -11, 3.4, 2)], yaw: -4, height: .8, fov: 40, move: 'push' }, { tag: 'number goes up' });
S(L(2), 'st', { fit: ['leo', anchor('st', -1.6, 6.0, -12, 3, 1.8)], yaw: 5, height: .8, fov: 40, move: 'push' }, { tag: 'Leo has three dollars' });
S(L(3), 'st', { fit: ['leo', anchor('st', -1.6, 6.6, -12, 4.8, 2)], yaw: -6, height: .6, fov: 40, move: 'push' }, { tag: 'a cardboard million' });
S(L(4), 'st', { fit: ['kidA', 'leo', 'kidB', anchor('st', -1.6, 6.6, -12, 4.8, 2)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'kids carry his bags' });
S(W(4, 'ice') - .1, 'st', { fit: ['leo', 'ice', cart], yaw: 12, height: 2.0, fov: 46 }, { tag: 'free sprinkles' });
S(L(5), 'st', { pos: [-2, 7, 19], look: [.6, 5.8, -12], pos2: [-1.6, 6.8, 17.4], fov: 46 }, { ext: 34, tag: 'Victor and his gold car' });
S(W(5, 'victor', 2) - .1, 'st', { fit: ['victor', anchor('st', 3.4, 9.3, -12, 5.2, 2)], yaw: -10, height: .8, fov: 40, move: 'push' }, { tag: 'ten million and a tall hat' });
S(L(6), 'st', { fit: ['leo', 'victor', anchor('st', -.1, 7.6, -12, 12.4, 4.6)], yaw: 0, height: 1.0, fov: 46, move: 'push' }, { tag: 'you are paying' });
S(L(7), 'din', { fit: ['leo', 'victor', anchor('din', 0, 7.6, -5.6, 11, 1.8)], yaw: 0, height: 3.0, fov: 46, move: 'push' }, { tag: 'lunch' });
S(W(7, 'ordered') - .1, 'din', { pos: [0, 10.6, 17.6], look: [0, 3.4, -3.4], pos2: [0, 10, 16], fov: 44 }, { tag: 'twenty lobsters' });
S(L(8), 'din', { fit: ['leo', 'victor', bs, anchor('din', 0, 7.4, -5.6, 12, 3.6)], yaw: 0, height: 3.4, fov: 46, move: 'push' }, { tag: 'the bill' });
S(L(9), 'st', { pos: [0, 5.2, 14], look: [0, 4.4, -12], pos2: [0, 5.2, 13], fov: 48 }, { tag: 'the wind picks up' });
S(L(10), 'st', { fit: ['leo', 'victor', anchor('st', 0, 8.6, -12, 11, 3)], yaw: 0, height: .8, fov: 46 }, { tag: 'both signs fly away' });
S(L(11), 'st', { fit: ['victor', anchor('st', 2.6, 8.2, -12, 3.4, 2.2)], yaw: -8, height: .6, fov: 40, move: 'push' }, { tag: 'Victor has zero' });
S(W(11, 'spent') - .05, 'st', { fit: ['victor', anchor('st', 2.6, 8.6, -12, 3.4, 4)], yaw: 18, height: 2.6, fov: 40, move: 'push' }, { tag: 'all on the hat' });
S(L(12), 'wash', { fit: ['leo', 'victor', anchor('wash', 0, 7.6, -5.2, 9, 2)], yaw: 0, height: 3.0, fov: 46, move: 'push' }, { tag: 'washing dishes all night' });
S(L(13), 'wash', { fit: ['leo', 'victor', anchor('wash', 0, 7.6, -.6, 7, 3.6)], yaw: 0, height: 1.2, fov: 44, move: 'push' }, { tag: 'Leo gives a dollar' });
S(W(13, 'victor') - .05, 'wash', { fit: ['victor', 'leo', anchor('wash', 1.6, 9.0, -.6, 3.4, 2)], yaw: -10, height: .8, fov: 40, move: 'push' }, { tag: 'a real number' });
S(L(14), 'bed', { fit: ['B', anchor('bed', -.8, 2.6, -5, 11, 3)], yaw: 0, height: 3.2, fov: 46 }, { tag: "that night, grandma's room" });
S(W(14, 'number') - .05, 'bed', { pos: [0, 7.4, 13], look: [0, 4.2, -4.8], pos2: [0, 7, 11.4], fov: 44 }, { tag: 'a number over the mattress' });
S(L(15), 'bed', { pos: [0, 6.6, 13], look: [0, 4.8, -4.8], pos2: [0, 6.4, 12], fov: 44 }, { tag: 'nine million' });
S(L(16), 'bed', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'B asks the viewer' });

// ------------------------------------------------------------ sound effects
const { cue } = window.BT;
cue(W(1, 'boom'), 'coins', { db: -8 });                                                  // found a dollar, number goes up
cue(W(3, 'held'), 'whoosh', { db: -12 });                                                // the cardboard sign goes up
[0, .22, .45, .7].forEach((d, i) => cue(W(7, 'ordered') - .1 + d, 'plate', { db: -12, rate: 1 + .08 * i }));   // lobsters land
cue(W(8, 'came'), 'paper', { db: -9 });                                                  // the bill
cue(W(9, 'wind'), 'wind', { db: -10 });
cue(W(10, 'flew'), 'whoosh', { db: -8 }); cue(W(10, 'so'), 'whoosh', { db: -8, rate: .9 });
[0, .5, 1.3].forEach((d, i) => cue(L(12) + .1 + d, i % 2 ? 'clink' : 'plate', { db: -13 }));   // washing dishes
cue(W(13, 'gave'), 'coins', { db: -12 });
cue(W(14, 'number'), 'ding', { db: -11 });                                               // the number over the mattress
