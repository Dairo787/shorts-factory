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
interior('home', '#f6d9b0', '#a8744a');
table('home', 0, -3); for (const x of [-3.2, 0, 3.2]) plate('home', x, -2.4);
const win8 = windowAt('home', 8.5, 6.4);
windowAt('home', -8.5, 7.2);
phone('p0', '#e0574a', "MOM'S PHONE", 'LIE\nALERT!', 'Sam');
phone('p1', '#e0574a', "MOM'S PHONE", 'LIE!', '"I brushed!"');
phone('p2', '#3fae5a', "MOM'S PHONE", '0\nALERTS', '', '#2f8a4a');
phone('p3', '#e0574a', 'LIE ALERT', 'The window was\nalready broken');
phone('p4', '#e0574a', 'LIE ALERT', 'It was\nthe dog');
phone('p5', '#e0574a', 'LIE ALERT', 'I did not\ntouch the ball');
phone('p6', '#7c5bd8', "SAM'S PHONE", 'MOM\nLIED!', '"Not in trouble"');

// ------------------------------------------------------------ cast
const B = hero();
const sam = person('sam', { skin: 'brown', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#f4f1ea', hair: 'short', hairColor: '#1a120c', scale: .82 });
const mom = person('mom', { skin: 'tan', shirt: '#9a5fd0', shirtStyle: 'dress', pants: '#9a5fd0', shoes: '#e86a5a', hair: 'long', hairColor: '#3a2418' });
const dad = person('dad', { skin: 'brown', shirt: '#4a6ab8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#6b5a4a', shoes: '#3a2a20', hair: 'short', hairColor: '#1a120c', glasses: true, scale: 1.05 });
const handPhone = (a) => { const g = group(a.armR.k, 0, -1.15, .35); g.scale.setScalar(1.35); box(g, plastic('#1c1d24', { rough: .3 }), 0, 0, 0, .7, 1.15, .14); box(g, flat('#ffb0a8'), 0, 0, .08, .56, .95, .02, { cast: false }); box(g, flat('#ffb0a8'), 0, 0, -.09, .5, .85, .02, { cast: false }); return g; };
const momPhone = handPhone(mom);
// ------------------------------------------------------------ props
const brush = group(sam.armR.k, 0, -1.2, .5); brush.scale.setScalar(1.3); { box(brush, plastic('#2f9adf'), 0, .5, 0, .24, 2.2, .24); box(brush, white, 0, 1.75, 0, .4, .8, .3); for (let i = 0; i < 4; i++) box(brush, plastic('#bfe8ff'), 0, 1.45 + i * .2, .28, .3, .12, .3, { cast: false }); }
const tablet = group(sets.home, -3.6, 1.3, 1.2); { box(tablet, plastic('#1c1d24', { rough: .3 }), 0, 0, 0, 2.0, 2.6, .2); box(tablet, flat('#7fc3ff'), 0, 0, .12, 1.7, 2.2, .02, { cast: false }); tablet.rotation.x = -.1; }
const bike = group(sets.home, 0, 1.15, 1.4); { const k = plastic('#1b1b1f'), r = plastic('#e0262a', { rough: .4 });
  for (const x of [-1.25, 1.25]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.95, .15, 10, 28), k); w.position.set(x, 0, 0); w.castShadow = true; bike.add(w); sph(bike, r, x, 0, 0, .16); }
  const bar = (x0, y0, x1, y1) => { const b = box(bike, r, (x0 + x1) / 2, (y0 + y1) / 2, 0, Math.hypot(x1 - x0, y1 - y0), .18, .18); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); };
  bar(-1.25, 0, -.15, .1); bar(-.15, .1, -.55, 1.15); bar(-.55, 1.15, .85, 1.05); bar(.85, 1.05, -.15, .1); bar(1.25, 0, .75, 1.45); bar(-1.25, 0, -.55, 1.15);
  box(bike, k, -.6, 1.35, 0, .8, .2, .3); box(bike, k, .72, 1.55, 0, .18, .18, 1.0); }
const pillow = group(sets.home, 3.7, 1.1, 1.3); { const m = plastic('#cfe4ff', { rough: .95 }); box(pillow, m, 0, 0, 0, 2.4, 1.4, .6); for (const s of [-1, 1]) sph(pillow, m, s * 1.1, 0, 0, .5, { s: [1, 1.3, .7] }); }
const cross = (x) => { const g = group(sets.home, x, 1.3, 2.4); for (const s of [-1, 1]) { const b = box(g, flat('#e0262a'), 0, 0, 0, 2.6, .34, .12, { cast: false }); b.rotation.z = s * .75; } return g; };
const xs = [cross(-3.6), cross(0), cross(3.7)];
const cake = group(sets.home, -1.6, 2.55, -2.2); { cyl(cake, plastic('#6b3a20'), 0, .4, 0, 1.0, .8, { seg: 28 }); cyl(cake, plastic('#ff9ac0'), 0, .85, 0, 1.05, .14, { seg: 28 }); for (let i = 0; i < 5; i++) sph(cake, plastic('#e0262a'), Math.cos(i * 1.256) * .6, 1.02, Math.sin(i * 1.256) * .6, .16); }
const puppy = dogAt(sets.home, 1.6, .6, -.4);
const ball = soccer(sets.home, .85);
const hole = group(win8, 0, 0, .18); { box(hole, flat('#14182a'), 0, 0, 0, 2.2, 2.0, .04, { cast: false }); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, b = box(hole, flat('#14182a'), Math.cos(a) * 1.3, Math.sin(a) * 1.2, 0, 1.3, .34, .04, { cast: false }); b.rotation.z = a; } }
const shards = [...Array(10)].map(() => box(sets.home, plastic('#cfeaff', { rough: .1 }), 0, 0, 0, .55, .55, .08));
const ding = bubble('home', 'DING!', -3.2, 7.6, -4.6, 3.4, W(0, 'parents'), W(0, 'every') - .06);
const brushed = bubble('home', 'I BRUSHED!', -3.0, 6.9, -2.6, 4.6, L(1), W(1, 'boom'));
const ding1 = bubble('home', 'DING!', 2.6, 8.0, -3.0, 3.2, W(1, 'ding'), L(2));
const q1 = bubble('home', '?', 0, 7.0, -1.6, 2.4, W(3, 'question'), L(4));
const q2 = bubble('home', 'DID I BRUSH\nMY TEETH?', -2.9, 7.0, -3.4, 4.8, L(4), W(4, 'did', 2));
const q3 = bubble('home', 'DID I EAT\nTHE CAKE?', -2.9, 7.0, -3.4, 4.8, W(4, 'did', 2), L(5));
const ding2 = bubble('home', 'DING!', 1.8, 7.8, -4.6, 3.2, W(7, 'went'), W(7, 'sam') - .14);
const ding3 = bubble('home', 'DING!', -1.6, 7.6, -3.0, 2.8, L(14), W(14, 'that'));

// ------------------------------------------------------------ action
const SEAT = { sam: [-3.2, -4.9], mom: [0, -5.0], dad: [3.2, -4.9] };
act(sam, [...hidden('home', [-1.8, .2], 8, L(1)), { t: L(1), do: 'hold', face: 'grin' }, { t: W(1, 'boom'), do: 'gasp', face: 'worried' },
  put('home', L(2), [-.4, -2.0], 0), { t: L(2), do: 'idle', face: 'sad' }, { t: W(2, 'tablet'), do: 'gasp', face: 'surprised' }, { t: W(2, 'pillow'), do: 'sad', face: 'cry' },
  { t: L(3), do: 'idle', face: 'determined' }, { t: W(3, 'question'), do: 'point', face: 'grin' },
  put('home', L(4), [-2.9, -5.0], 14), { t: L(4), do: 'talk', face: 'smile' }, { t: W(4, 'cake'), do: 'shrug', face: 'smile' }, { t: L(5), do: 'idle', face: 'grin' },
  put('home', L(6), [0, -1.2], 0), { t: L(6), do: 'idle', face: 'smile' }, { t: W(6, 'puppy'), do: 'cheer', face: 'laugh' },
  put('home', L(7), SEAT.sam, 10), { t: L(7), ...sit({ face: 'smile' }) }, { t: W(7, 'sam'), do: 'eat', face: 'neutral' }, { t: L(8), ...sit({ face: 'worried' }) }, { t: L(10), ...sit({ face: 'surprised' }) },
  { t: L(11), do: 'sit', drop: .2, arms: 'gasp', face: 'worried' },
  put('home', L(12), [6.3, -4.6], 25), { t: L(12), do: 'hold', face: 'worried' }, { t: W(12, 'dropped'), do: 'gasp', face: 'surprised' },
  put('home', L(13), [-3.0, -3.0], 25), { t: L(13), do: 'sad', face: 'worried' }, { t: W(13, 'not'), do: 'idle', face: 'hopeful' },
  { t: L(14), do: 'gasp', face: 'surprised' }, { t: W(14, 'your'), do: 'point', face: 'grin' }, gone(L(15))]);
act(mom, [...hidden('home', [-1.6, -4.8], 8, L(0)), { t: L(0), do: 'hold', face: 'surprised', lookDown: 18 },
  put('home', L(1), [2.6, -2.6], -18), { t: L(1), do: 'idle', face: 'smile' }, { t: W(1, 'boom'), do: 'hold', face: 'determined', lookDown: 12 },
  gone(L(2)), put('home', L(5), [1.0, -3.2], -8), { t: L(5), do: 'hold', face: 'neutral', lookDown: 20 },
  put('home', L(6), [-3.4, -1.8], 20), { t: L(6), do: 'idle', face: 'smile' }, { t: W(6, 'honest'), do: 'cheer', face: 'grin' },
  put('home', L(7), SEAT.mom, 0), { t: L(7), ...sit({ face: 'smile' }) }, { t: W(7, 'went'), do: 'sit', drop: .2, arms: 'hold', face: 'surprised' }, { t: L(10), do: 'sit', drop: .2, arms: 'hold', face: 'determined' }, gone(L(12)),
  put('home', L(13), [2.8, -3.2], -28), { t: L(13), do: 'idle', face: 'determined' }, { t: W(13, 'just'), do: 'talk', face: 'smile' }, { t: W(14, 'lied'), do: 'gasp', face: 'worried' }, gone(L(15))]);
act(dad, [...hidden('home', [2.2, -5.2], -8, L(0)), { t: L(0), do: 'idle', face: 'worried', look: [-1.6, 4, -4] }, gone(L(1)),
  put('home', L(6), [3.4, -1.8], -20), { t: L(6), do: 'idle', face: 'smile' }, { t: W(6, 'honest'), do: 'cheer', face: 'grin' },
  put('home', L(7), SEAT.dad, -10), { t: L(7), do: 'eat', face: 'neutral' }, { t: W(7, 'went'), ...sit({ face: 'worried', look: [0, 4, -5] }) }, gone(L(12))]);
act(B, [...hidden('home', [3.4, -2.4], -25, L(2)), { t: L(2), do: 'sad', face: 'sad' }, gone(L(3)),
  put('home', L(7), [6.4, -3.6], -55), { t: L(7), ...sit({ face: 'smile' }) }, { t: L(8), ...sit({ face: 'surprised' }) }, gone(L(9)),
  put('home', L(15), [0, 2.6], 0), { t: L(15), do: 'idle', face: 'smile' }, { t: W(15, 'your', 1), do: 'point', face: 'grin' }]);

// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt); tickFloats(tt, s);
  momPhone.visible = win(tt, L(0), L(2)) || win(tt, L(5), L(6)) || win(tt, W(7, 'went'), L(12));
  brush.visible = win(tt, L(1), L(2));
  [tablet, bike, pillow].forEach((o, i) => { const w = [W(2, 'tablet'), W(2, 'bike'), W(2, 'pillow')][i]; o.visible = win(tt, w - .12, L(3)); pop(xs[i], tt, w, L(3)); });
  cake.visible = win(tt, L(4), L(5));
  puppy.visible = win(tt, W(6, 'puppy') - .05, L(7)); puppy.position.y = win(tt, W(6, 'puppy'), L(7)) ? Math.abs(Math.sin(tt * 9)) * .3 : 0;
  // the ball: in Sam's hands, down, bounce, through the window
  const t0 = W(12, 'dropped'), tc = W(12, 'crash'), u = prog(tt, t0, Math.max(.3, (tc - t0) * .5)), v = prog(tt, t0 + Math.max(.3, (tc - t0) * .5), Math.max(.25, (tc - t0) * .5));
  ball.visible = win(tt, L(12), tc + .1);
  ball.position.set(...(v > 0 ? hopP([7.2, .9, -2.6], [8.5, 6.4, -11.2], v, .8) : [lerp(6.7, 7.2, u), lerp(2.1, .9, u * u), lerp(-3.4, -2.6, u)])); ball.rotation.set(tt * 5, tt * 3, 0);
  hole.visible = win(tt, tc, L(15));
  shards.forEach((o, i) => { const q = tt - tc; o.visible = q >= 0 && tt < L(15); const a = i * 2.4, g = Math.min(q, .7); o.position.set(8.5 + Math.cos(a) * g * 3.4, Math.max(.2, 6.4 + Math.sin(a) * g * 3 - 14 * g * g), -11 + g * (2 + i % 3)); o.rotation.set(i + g * 7, i, g * 5); });
}
const S = shooter(tick);
S(0, 'p0', ins(), { tag: 'hook: LIE ALERT on the phone' });
S(W(0, 'parents') - .05, 'home', { fit: ['mom', 'dad', ding], yaw: 0, height: 1.6, fov: 44, margin: .16 }, { tag: 'parents get the ping' });
S(W(0, 'every') - .05, 'home', { fit: ['mom'], yaw: 18, height: .8, fov: 38, move: 'push' }, { tag: 'mom reads' });
S(L(1), 'home', { fit: ['sam', brushed], yaw: 4, height: 1.4, fov: 42, move: 'push' }, { tag: 'I brushed' });
S(W(1, 'boom') - .02, 'home', { fit: ['sam', 'mom', ding1], yaw: 0, height: 2.0, fov: 46 }, { tag: 'boom: ding' });
S(W(1, 'phone') - .1, 'p1', ins(), { tag: "mom's phone says LIE" });
S(L(2), 'home', { fit: ['sam', 'B'], yaw: -6, height: 1.6, fov: 42, move: 'push' }, { tag: 'forty alerts' });
S(W(2, 'lost') - .05, 'home', { fit: ['sam', anchor('home', 0, 1.3, 1.6, 10.2, 2.8)], yaw: 0, height: 4.6, fov: 46, move: 'push' }, { tag: 'tablet, bike, pillow gone' });
S(L(3), 'home', { on: 'sam', at: 'chest', size: 'medium', zoom: 1.25, side: 8, height: .4, move: 'push' }, { tag: 'he found a trick' });
S(W(3, 'question') - .1, 'home', { fit: ['sam', q1], yaw: -4, height: .6, fov: 40, move: 'push' }, { tag: 'a question is not a lie' });
S(L(4), 'home', { fit: ['sam', q2], yaw: 6, height: 1.8, fov: 44, move: 'push' }, { tag: 'did I brush' });
S(W(4, 'did', 2), 'home', { fit: ['sam', q3, anchor('home', -1.6, 3.2, -2.2, 2.2, 1.6)], yaw: -2, height: 2.4, fov: 44, move: 'push' }, { tag: 'did I eat the cake' });
S(L(5), 'home', { fit: ['mom'], yaw: -10, height: 1.4, fov: 40, move: 'push' }, { tag: 'no ding' });
S(W(5, 'not') - .05, 'p2', ins(), { tag: 'zero alerts' });
S(L(6), 'home', { fit: ['mom', 'sam', 'dad'], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'proud parents' });
S(W(6, 'puppy') - .2, 'home', { fit: ['mom', 'sam', 'dad', anchor('home', 1.6, 1.6, .8, 3, 3.2)], yaw: 0, height: 2.8, fov: 46, move: 'push' }, { tag: 'a puppy' });
S(L(7), 'home', { fit: ['sam', 'mom', 'dad'], yaw: 0, height: 4.4, fov: 46, move: 'push' }, { tag: 'dinner' });
S(W(7, 'went') - .05, 'home', { fit: ['mom', ding2], yaw: -6, height: 2.0, fov: 40, move: 'push' }, { tag: 'ding at dinner' });
S(W(7, 'sam') - .1, 'home', { fit: ['sam', 'mom'], yaw: -4, height: 3.6, fov: 44, move: 'push' }, { tag: 'Sam said nothing' });
S(L(8), 'p3', ins(), { tag: 'the window was already broken' });
S(L(9), 'home', { pos: [8.5, 9.4, 8.0], look: [8.5, 5.6, -11.6], pos2: [8.5, 9.2, 6.6], fov: 40 }, { tag: 'but the window is fine' });
S(L(10), 'p4', ins(), { tag: 'it was the dog' });
S(W(10, 'ding', 2) - .05, 'p5', ins(), { tag: 'I did not touch the ball' });
S(L(11), 'home', { on: 'sam', at: 'head', size: 'medium', zoom: 1.3, side: -28, height: 1.0, move: 'push' }, { tag: 'lies he had not told yet' });
S(L(12), 'home', { fit: ['sam', anchor('home', 6.9, 1.4, -3.0, 2, 2)], yaw: -12, height: 1.8, fov: 42, move: 'push' }, { tag: 'Sam holds the ball' });
S(W(12, 'crash') - .1, 'home', { pos: [2.4, 6.2, 8.0], look: [8.2, 5.6, -11.6], pos2: [2.8, 6.2, 7.0], fov: 42 }, { tag: 'crash, the window' });
S(L(13), 'home', { fit: ['mom', 'sam'], yaw: 0, height: 1.6, fov: 42, move: 'push' }, { tag: 'just tell me the truth' });
S(W(13, 'you') - .05, 'home', { fit: ['mom'], yaw: -30, height: .8, fov: 38, move: 'push' }, { tag: 'you will not be in trouble' });
S(L(14), 'home', { fit: ['sam', ding3], yaw: 22, height: .8, fov: 40, move: 'push' }, { tag: 'ding on Sam\'s phone' });
S(W(14, 'your') - .1, 'p6', ins(), { tag: 'MOM LIED' });
S(W(14, 'lied') - .02, 'home', { fit: ['sam', 'mom'], yaw: 4, height: 1.4, fov: 42, move: 'push' }, { tag: 'caught' });
S(L(15), 'home', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'B asks the viewer' });

// ------------------------------------------------------------ sound effects
const { cue } = window.BT;
const ping = (t, db = -6) => cue(t, 'ding', { db });
ping(.02); ping(W(0, 'parents')); ping(W(1, 'ding'));
[0, .16, .32].forEach((d) => cue(W(2, 'forty') + d, 'ding', { db: -14, rate: 1.12 }));   // forty alerts
['tablet', 'bike', 'pillow'].forEach((w) => cue(W(2, w), 'tap', { db: -9 }));            // the red crosses
cue(W(6, 'puppy'), 'dog_pant', { db: -12 });
ping(W(7, 'went'));
ping(W(10, 'ding')); ping(W(10, 'ding', 2));
cue(W(12, 'dropped') + Math.max(.3, (W(12, 'crash') - W(12, 'dropped')) * .5), 'thud', { db: -8 });   // the ball hits the floor
cue(W(12, 'crash'), 'glass_break', { db: -5 });
ping(L(14));
