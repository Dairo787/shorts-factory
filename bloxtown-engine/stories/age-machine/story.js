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
const steel = plastic('#4a6fb0', { rough: .35 }), dark = plastic('#1b1c22'), cash = plastic('#4fbf5a'), red = plastic('#e0262a', { rough: .35 });
function machine(set, x, z) {
  const g = group(sets[set], x, 0, z);
  box(g, steel, 0, 3.6, 0, 5.2, 7.2, 2.4); box(g, plastic('#8fd8ff', { emissive: '#6fc8ff', ei: .5 }), 0, 4.9, 1.24, 3.6, 1.9, .1, { cast: false });
  box(g, dark, 0, 2.7, 1.25, 3.0, .35, .1, { cast: false }); box(g, plastic('#f2c230', { rough: .3 }), 1.7, 3.5, 1.3, .7, .9, .15);
  const top = board(g, 'AGE MACHINE', 6.2, 1.7, { bg: '#ffd21e', ink: '#1b1c22' }); top.position.set(0, 8.2, .1);
  return g;
}
function price(set, text, x, z, o) { const g = board(sets[set], text, 5.6, 2.6, o); g.position.set(x, 3.6, z); box(g, wood, 0, -2.4, -.06, .3, 2.4, .2); return g; }
function bar(g, a, b, r, m) { const A0 = new THREE.Vector3(...a), B0 = new THREE.Vector3(...b), d = B0.clone().sub(A0); const c = cyl(g, m, 0, 0, 0, r, d.length(), { seg: 8 }); c.position.copy(A0).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; }
function bike(set, x, z) {
  const g = group(sets[set], x, .4, z);
  for (const wx of [-1.7, 1.7]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.2, .17, 10, 32), dark); t.position.set(wx, 1.35, 0); t.castShadow = true; g.add(t); for (let i = 0; i < 4; i++) bar(g, [wx + Math.cos(i * PI / 4) * 1.1, 1.35 + Math.sin(i * PI / 4) * 1.1, 0], [wx - Math.cos(i * PI / 4) * 1.1, 1.35 - Math.sin(i * PI / 4) * 1.1, 0], .03, white); }
  const P = { rear: [-1.7, 1.35, 0], crank: [-.1, 1.2, 0], seat: [-.7, 2.8, 0], head: [1.1, 2.75, 0], front: [1.7, 1.35, 0] };
  for (const [a, b] of [['rear', 'crank'], ['crank', 'seat'], ['seat', 'head'], ['head', 'crank'], ['rear', 'seat'], ['head', 'front']]) bar(g, P[a], P[b], .14, red);
  box(g, dark, -.75, 3.02, 0, .9, .22, .4); bar(g, P.head, [1.0, 3.4, 0], .1, red); box(g, dark, 1.0, 3.45, 0, .25, .2, 1.3);
  return g;
}
function racer(set, x, z) {
  const g = group(sets[set], x, 0, z), body = plastic('#e8261e', { rough: .25 }), glass = plastic('#1f2a3c', { rough: .1 });
  box(g, body, 0, 1.3, 0, 9.4, 1.1, 4.2); box(g, body, -.6, 2.2, 0, 4.4, .8, 3.8); box(g, glass, -.5, 2.45, 0, 3.6, .55, 3.9); box(g, body, -4.5, 2.5, 0, .9, .2, 4.4);
  for (const s of [-1, 1]) box(g, body, -4.4, 2.1, s * 1.6, .3, .7, .3);
  for (const [a, b] of [[-3, 2.1], [3, 2.1], [-3, -2.1], [3, -2.1]]) { const w = cyl(g, dark, a, .95, b, .95, .6, { seg: 18 }); w.rotation.x = PI / 2; const h = cyl(g, white, a, .95, b + Math.sign(b) * .32, .4, .06, { seg: 12 }); h.rotation.x = PI / 2; }
  return g;
}
const gold = plastic('#f2c230', { rough: .3 });
const notes = (set, n, m = cash) => [...Array(n)].map(() => box(sets[set], m, 0, 0, 0, 1.0, .08, .55, { cast: false }));
const spray = (list, tt, t0, dur, from, to, h, step = .07) => list.forEach((b, i) => { const u = (tt - t0 - i * step) / dur, on = u >= 0 && u < 1; b.visible = on; if (on) { b.position.set(...hopP(from, [to[0] + ((i % 5) - 2) * .7, to[1], to[2] + (i % 3) * .4], u, h)); b.rotation.set(u * 5 + i, i, u * 3); } });
// ------------------------------------------------------------ sets
street1(['#f6efe0', '#c9b6e4', '#bfe0b2']);
const atm = machine('st', 0, -14);
const rate = price('st', '1 YEAR = $100', -6.2, -11.6, { bg: '#ffffff', ink: '#1f7a3a' });
const buy = price('st', 'BUY A YEAR\n$1,000', -6.2, -11.6, { bg: '#e0262a', ink: '#ffffff', edge: '#ffffff' });
place('shop'); tree('shop', -13, -16); tree('shop', 13, -16);
{ const s = sets.shop; box(s, plastic('#2f6fd8', { rough: .8 }), 0, 6, -17, 18, 12, 2); box(s, plastic('#dff2ff', { emissive: '#bfe4ff', ei: .35 }), 0, 4, -15.9, 13, 7, .15, { cast: false }); box(s, white, 0, .5, -14.6, 13.4, 1, 3); for (const x of [-6.6, 0, 6.6]) box(s, white, x, 4, -15.7, .35, 7.2, .2, { cast: false }); }
const shopSign = board(sets.shop, 'BIKES', 7, 2.0, { bg: '#fff6e0', ink: '#b8322a' }); shopSign.position.set(0, 9.3, -15.8);
const shopBike = bike('shop', 0, -14.2); shopBike.position.y = 1.0;
const tag = board(sets.shop, '$500', 3.0, 1.5, { bg: '#ffd21e' }); tag.position.set(3.6, 1.9, -12.9);
const myBike = bike('st', 6.4, -11.4);
const sports = racer('st', 8.2, -11.0);
// ------------------------------------------------------------ cast
const kid = hero();
const teen = person('teen', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: 1.08 });
const elder = person('elder', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'rim', hairColor: '#d8d8d8', glasses: true, scale: 1.0 });
const leo = person('leo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .82 });
const oldLeo = person('oldLeo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'curly', hairColor: '#e4e4e4', glasses: true, scale: .96 });
const boss = person('boss', { skin: 'light', shirt: '#3a2a6a', shirtStyle: 'cardigan', shirt2: '#ffd21e', pants: '#1c1d24', shoes: '#111116', hair: 'short', hairColor: '#c8642a', scale: .6 });
const oldBoss = person('oldBoss', { skin: 'light', shirt: '#3a2a6a', shirtStyle: 'cardigan', shirt2: '#ffd21e', pants: '#1c1d24', shoes: '#111116', hair: 'rim', hairColor: '#d0d0d0', glasses: true, scale: 1.0 });
{ const k = plastic('#15161c'); for (const a of [boss, oldBoss]) { cyl(a.head, k, 0, .66, 0, .9, .12, { seg: 24 }); cyl(a.head, k, 0, 1.3, 0, .55, 1.3, { seg: 24 }); cyl(a.head, gold, 0, .82, 0, .565, .2, { seg: 24 }); } }
for (const x of [-.22, .22]) { const m = box(teen.head, plastic('#3a2418'), x, -.17, .63, .34, .09, .06); m.rotation.z = x < 0 ? .22 : -.22; }
for (const a of [elder, oldLeo, oldBoss]) { const g = group(a.armR.k, 0, -1.0, .2); cyl(g, wood, 0, -1.0, 0, .1, 2.4, { seg: 8 }); box(g, wood, 0, .2, .2, .18, .18, .55); }
const money = notes('st', 10), bossMoney = notes('st', 6);
const years = [...Array(16)].map(() => { const g = group(sets.st); sph(g, flat('#ffe45a'), 0, 0, 0, .28, { seg: 10, cast: false }); glow(g, 0, 0, 0, 2.0, '#ffd21e'); return g; });
const puff = glow(sets.st, 0, 4, -10.6, 9, '#ffffff'); puff.visible = false;
const plugG = group(sets.st, 3.6, .7, -11.8); box(plugG, dark, 0, 0, 0, 1.0, .7, .7); for (const s of [-1, 1]) box(plugG, gold, -.7, s * .17, 0, .5, .12, .1); const cable = box(sets.st, dark, 3.2, .55, -12.9, .18, .18, 2.6);
// ------------------------------------------------------------ action
act(kid, [...hidden('st', [-3.4, -11], 25, L(0)), { t: L(0), do: 'idle', face: 'smile' },
  put('st', L(1), [.4, -10.8], 165), { t: L(1), do: 'reach', face: 'hopeful' }, { t: W(1, 'boom'), do: 'cheer', face: 'grin', yaw: 0 },
  put('shop', L(2), [-4.2, -11.2], 150), { t: L(2), do: 'point', face: 'hopeful' },
  put('st', L(3), [.4, -10.8], 165), { t: L(3), do: 'reach', face: 'determined' }, gone(W(4, 'fifteen') - .1),
  put('st', L(15), [-2.6, -10.6], 10), { t: W(15, 'turned', 2), do: 'cheer', face: 'laugh' }, { t: L(16), do: 'gasp', face: 'worried' }, { t: L(17), do: 'idle', face: 'surprised', look: [2, 4, -10.6] },
  put('st', L(18), [0, -8.4], 0), { t: L(18), do: 'idle', face: 'smile' }, { t: W(18, 'you'), do: 'point', face: 'grin' }]);
act(teen, [...hidden('st', [.4, -10.8], 0, W(4, 'fifteen') - .1), { t: W(4, 'fifteen') - .1, do: 'gasp', face: 'surprised' },
  put('st', L(5), [3.4, -10.4], -20), { t: L(5), do: 'cheer', face: 'laugh' }, { t: W(5, 'uncle') - .2, do: 'shrug', face: 'worried' },
  put('st', L(6), [-1.2, -10.6], 55), { t: L(6), do: 'gasp', face: 'hopeful' },
  put('st', L(7), [.4, -10.8], 165), { t: L(7), do: 'reach', face: 'determined' }, gone(W(7, 'drove') - .1)]);
act(elder, [...hidden('st', [1.0, -9.6], 8, L(8)), { t: L(8), do: 'sad', face: 'surprised' }, { t: W(8, 'back'), do: 'sad', face: 'cry' },
  put('st', L(9), [-1.4, -9.8], 60), { t: L(9), do: 'idle', face: 'worried' }, { t: W(9, 'sit') - .1, do: 'sit', drop: 1.6, face: 'cry' },
  put('st', L(10), [-1.0, -10.6], -125), { t: L(10), do: 'idle', face: 'determined' }, { t: W(10, 'price'), do: 'gasp', face: 'surprised' }, { t: L(11), do: 'sad', face: 'sad' },
  put('st', L(12), [-3.0, -9.8], 55), { t: L(12), do: 'idle', face: 'surprised' }, { t: L(13), do: 'gasp', face: 'surprised' }, gone(L(15))]);
act(leo, [...hidden('st', [-3.4, -10.6], 30, L(5)), { t: L(5), do: 'point', face: 'laugh' }, gone(L(6)),
  put('st', L(9), [3.2, -9.8], -60), { t: L(9), do: 'wave', face: 'grin' }, { t: W(9, 'sit'), do: 'shrug', face: 'worried' }, gone(L(10)),
  put('st', L(14), [4.4, -10.6], -75), { t: L(14), do: 'reach', face: 'determined' }, { t: W(14, 'flying'), do: 'gasp', face: 'surprised' },
  put('st', L(15), [2.4, -10.6], -15), { t: L(15), do: 'gasp', face: 'surprised' }, gone(W(16, 'landed'))]);
act(oldLeo, [...hidden('st', [2.4, -10.6], -15, W(16, 'landed')), { t: W(16, 'landed'), do: 'gasp', face: 'surprised' },
  { t: L(17), do: 'sad', face: 'grin' }, { t: W(17, 'guess'), do: 'wave', face: 'grin' }, gone(L(18))]);
act(boss, [...hidden('st', [3.6, -10.6], -20, L(12)), { t: L(12), do: 'hold', face: 'grin' }, { t: L(13), do: 'laugh', face: 'laugh' }, { t: L(14), do: 'gasp', face: 'worried' }, gone(W(15, 'ninety') - .1)]);
act(oldBoss, [...hidden('st', [3.6, -12.4], -20, W(15, 'ninety') - .1), { t: W(15, 'ninety') - .1, do: 'sad', face: 'cry' }, gone(L(16))]);
// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  rate.visible = tt < W(10, 'price'); buy.visible = tt >= W(10, 'price');
  myBike.visible = win(tt, L(5), L(7));
  sports.visible = tt >= L(6) && tt < L(10);
  spray(money, tt, W(1, 'boom'), .8, [0, 2.8, -12.6], [.6, .5, -9.6], 3);
  spray(bossMoney, tt, L(12) + .3, .9, [0, 2.8, -12.6], [3.4, 2.6, -10.4], 2.5, .12);
  const fly = W(14, 'flying') - .1;
  years.forEach((g, i) => { const toLeo = tt >= L(16), t0 = (toLeo ? L(16) : fly) + i * .08, u = (tt - t0) / .9; g.visible = u >= 0 && u < 1 && tt < L(17);
    if (g.visible) g.position.set(...hopP([0, 4.6, -12.6], toLeo ? [2.4, 3.4, -10.6] : [-6 + (i % 8) * 1.8, 9 + (i % 3), -9], u, 3 + (i % 4))); });
  const bursts = [[W(4, 'fifteen') - .1, .4], [L(8), 1.0], [W(15, 'ninety') - .1, 3.6], [W(15, 'turned', 2), -2.6], [W(16, 'landed'), 2.4]];
  const b = bursts.find(([t0]) => tt >= t0 && tt < t0 + .45); puff.visible = !!b;
  if (b) { const u = (tt - b[0]) / .45; puff.position.x = b[1]; puff.scale.setScalar(5 + u * 9); puff.material.opacity = 1 - u; }
  plugG.visible = cable.visible = win(tt, L(14), L(15)); if (plugG.visible) plugG.position.x = lerp(1.4, 3.6, clamp((tt - L(14)) / .5, 0, 1));
  tickFloats(tt, s);
}
const S = shooter(tick);
S(0, 'st', { fit: ['kid', atm, rate], yaw: 0, height: 1.6, fov: 48, move: 'push' }, { tag: 'hook: age machine' });
S(L(1), 'st', { fit: ['kid', atm, rate], yaw: 14, height: 3.4, fov: 46, move: 'push' }, { tag: 'give it one year' });
S(W(1, 'boom') - .02, 'st', { fit: ['kid', anchor('st', .2, 3.6, -11, 6, 5)], yaw: -10, height: 1.4, fov: 46, move: 'push' }, { tag: 'a hundred dollars' });
S(L(2), 'shop', { fit: ['kid', shopSign, anchor('shop', 0, 3.4, -13.6, 11, 4)], yaw: 0, height: 2.2, fov: 48, move: 'push' }, { tag: 'the red bike' });
S(W(2, 'costs') - .05, 'shop', { fit: [tag, anchor('shop', 1.2, 3.2, -13.6, 7, 3.6)], yaw: 6, height: .8, fov: 40, move: 'push' }, { tag: 'five hundred' });
S(L(3), 'st', { fit: ['kid', atm], yaw: 18, height: 2.6, fov: 44, move: 'push' }, { tag: 'five years' });
S(W(4, 'fifteen') - .12, 'st', { fit: ['teen', anchor('st', .4, 4.2, -10.8, 4, 6)], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'fifteen' });
S(W(4, 'mustache') - .3, 'st', { on: 'teen', at: 'head', size: 'close', side: 0, height: .2, move: 'push', amt: .06 }, { tag: 'mustache' });
S(L(5), 'st', { fit: ['teen', 'leo', anchor('st', 4.8, 3.0, -11.4, 6, 5)], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'the bike; like his uncle' });
S(L(6), 'st', { fit: ['teen', anchor('st', 6.6, 2.2, -11, 10, 3.6)], yaw: -12, height: 2.8, fov: 46, move: 'push' }, { tag: 'a sports car' });
S(L(7), 'st', { fit: ['teen', atm], yaw: 18, height: 2.6, fov: 44, move: 'push' }, { tag: 'sixty more years' });
S(W(7, 'drove') - .15, 'st', { fit: [anchor('st', 8.2, 2.2, -11, 11, 5)], yaw: -18, height: 3.2, fov: 44, move: 'push' }, { tag: 'drove it home' });
S(L(8), 'st', { fit: ['elder', anchor('st', 1.0, 4.4, -9.6, 4.4, 6)], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'seventy five' });
S(L(9), 'st', { fit: ['elder', 'leo', anchor('st', .8, 3.4, -9.8, 7, 4)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'play tag' });
S(W(9, 'sit') - .1, 'st', { fit: ['elder', anchor('st', -1.4, 2.0, -9.8, 4, 3.6)], yaw: -14, height: 1.0, fov: 40, move: 'push' }, { tag: 'three steps' });
S(L(10), 'st', { fit: ['elder', atm, rate], yaw: 0, height: 2.4, fov: 48, move: 'push' }, { tag: 'buy them back' });
S(W(10, 'price') - .02, 'st', { fit: [buy, anchor('st', -6.2, 3.0, -11.6, 6.4, 3.6)], yaw: 4, height: .8, fov: 40, move: 'push' }, { tag: 'the price changed' });
S(L(11), 'st', { fit: ['elder', buy, anchor('st', -3.6, 3.2, -11, 9, 5)], yaw: 0, height: 1.4, fov: 44, move: 'push' }, { tag: 'a thousand' });
S(L(12), 'st', { fit: ['boss', 'elder', anchor('st', .4, 4.0, -11, 9, 5)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'the owner' });
S(W(12, 'six') - .25, 'st', { fit: ['boss', anchor('st', 3.6, 3.4, -10.6, 3.6, 4)], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'six years old' });
S(L(13), 'st', { fit: ['boss', 'elder', anchor('st', .4, 4.0, -11, 9, 5)], yaw: 8, height: 1.6, fov: 46, move: 'push' }, { tag: 'really ninety' });
S(L(14), 'st', { fit: ['leo', 'boss', atm], yaw: -8, height: 3.0, fov: 48, move: 'push' }, { tag: 'Leo pulls the plug' });
S(W(14, 'flying') - .15, 'st', { fit: [atm, anchor('st', 0, 8, -10, 14, 9)], yaw: 0, height: 1.0, fov: 50, move: 'push' }, { tag: 'years fly out' });
S(L(15), 'st', { fit: ['kid', 'oldBoss', anchor('st', .4, 4.2, -11, 9, 5)], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'ninety and ten' });
S(L(16), 'st', { fit: ['kid', 'leo', anchor('st', 0, 4.8, -10.8, 8, 6)], yaw: 0, height: 1.6, fov: 48, move: 'push' }, { tag: 'the extra years land on Leo' });
S(W(16, 'landed') - .02, 'st', { fit: ['oldLeo', anchor('st', 2.4, 4.0, -10.6, 4.4, 6)], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'old Leo' });
S(L(17), 'st', { fit: ['oldLeo', 'kid', anchor('st', 0, 3.8, -10.6, 8, 5)], yaw: -6, height: 1.6, fov: 46, move: 'push' }, { tag: 'who wants to play tag' });
S(L(18), 'st', { on: 'kid', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'coins', { db: -7 });
cue(W(4, 'fifteen') - .1, 'poof', { db: -8 });
cue(W(7, 'drove') - .1, 'whoosh', { db: -9 });
cue(L(8), 'poof', { db: -8 });
cue(W(9, 'sit'), 'thud', { db: -10 });
cue(W(10, 'price'), 'ding', { db: -9 });
cue(L(12) + .3, 'coins', { db: -10 });
cue(L(14) + .3, 'tap', { db: -9 });
cue(W(14, 'flying') - .1, 'whoosh', { db: -7 });
cue(W(15, 'turned', 2), 'poof', { db: -9 }); cue(W(16, 'landed'), 'poof', { db: -7 });
