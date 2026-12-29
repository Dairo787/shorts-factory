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
// ------------------------------------------------------------ cant-say-no: props
const { cue } = window.BT;
const dark = plastic('#1b1c22');
const packCols = ['#d8262a', '#2f6fd8', '#3fae5a', '#f2a01a', '#8a4fc0', '#e8503a', '#2a9a8a', '#f47fb0', '#4b4f5c', '#d9b24a', '#5ab0e8', '#7a4a2a'];
// a backpack: body, front pocket, straps; local origin at the wearer's back
function pack(parent, col, x = 0, y = 0, z = 0) { const g = group(parent, x, y, z); const m = plastic(col), d = plastic(window.BT.shade(col, .72));
  box(g, m, 0, 0, 0, 1.5, 1.6, .8); box(g, d, 0, -.3, -.48, 1.1, .7, .24); box(g, d, 0, .82, 0, 1.2, .14, .7); for (const s of [-1, 1]) box(g, dark, s * .45, .1, .44, .16, 1.4, .06, { cast: false }); return g; }
// a tower of backpacks on the wearer's back (waist group, so it moves with the body); show(n) shows the first n
function tower(a) { const list = packCols.map((c, i) => { const p = pack(a.waist, c, (i % 2 ? .12 : -.12), .7 + i * .62, -1.0 - (i % 3) * .05); p.scale.set(1, .4, 1); return p; });
  list.show = (n) => list.forEach((p, i) => { p.visible = i < n; }); list.show(0); return list; }
// a red lunchbox with a handle, in a hand
function lunchbox(a) { const g = group(a.armR.k, 0, -1.25, .55); box(g, plastic('#d8262a'), 0, 0, 0, 1.2, .9, .6); box(g, plastic('#f7f4ee'), 0, .1, .31, .9, .3, .02, { cast: false });
  box(g, dark, 0, .62, 0, .7, .12, .12); for (const s of [-1, 1]) box(g, dark, s * .35, .52, 0, .1, .22, .1); g.visible = false; return g; }
// the town rule sign: a crossed-out NO
const ruleSign = (set, x, z) => sign(set, 'NO', x, 3.4, z, 5, 2.5, { posts: 2, ink: '#d8262a', draw: (c, w, h) => {
  c.strokeStyle = '#d8262a'; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, h / 2, 96, 0, 2 * PI); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 68, h / 2 - 68); c.lineTo(w / 2 + 68, h / 2 + 68); c.stroke(); } });
function schoolHouse(set) {
  const s = sets[set], brick = plastic('#c9553f', { rough: .85 });
  box(s, brick, 0, 7, -32, 40, 14, 6); box(s, white, 0, 14.3, -32, 41, .6, 6.6);
  for (const x of [-15, -9, 9, 15]) for (const y of [4, 10]) box(s, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 }), x, y, -28.9, 3, 3, .2, { cast: false });
  box(s, plastic('#3a2a20'), 0, 3.2, -28.9, 4, 6.4, .3); box(s, white, 0, 10.5, -28.85, 3.4, 3.4, .2); box(s, plastic('#2f3a52'), 0, 10.5, -28.7, .2, 1.4, .1, { cast: false }); box(s, plastic('#2f3a52'), .4, 10.6, -28.7, .9, .2, .1, { cast: false });
  box(s, walkMat(), 0, .06, -16, 10, .12, 26, { cast: false });
  cyl(s, plastic('#c0c4cc'), -8, 8, -24, .18, 16, { seg: 8 }); box(s, plastic('#d8262a'), -6.6, 14.6, -24, 2.6, 1.6, .08);
}
function bus(set, x, z) { const g = group(sets[set], x, 0, z); const y = plastic('#f2c230'), k = plastic('#1b1c22'), gl = plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 });
  box(g, y, 0, 3.2, 0, 4.6, 4.4, 16); box(g, y, 0, 2.2, 9.2, 4.4, 2.4, 2.6); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) box(g, gl, s * 2.32, 4.2, -6 + i * 2.8, .08, 1.6, 2.2, { cast: false });
  box(g, k, 0, 1.6, 0, 4.66, .3, 16.1, { cast: false }); for (const [a, b] of [[-2.3, 5.6], [2.3, 5.6], [-2.3, -5], [2.3, -5]]) { const w = cyl(g, k, a, 1.0, b, 1.0, .6, { seg: 14 }); w.rotation.z = PI / 2; } return g; }
function bench(set, x, z) { const g = group(sets[set], x, 0, z); const w = plastic('#8a5a34'); box(g, w, 0, 1.0, 0, 7, .3, 1.6); box(g, w, 0, 2.3, -.75, 7, 1.4, .2); for (const s of [-1, 1]) box(g, dark, s * 3, .5, 0, .3, 1.0, 1.4); return g; }
// ------------------------------------------------------------ sets
street1(['#a9d3e8', '#f3d98b', '#f2b8b0']);
const noSign = ruleSign('st', -10, -10.2);
place('sch'); schoolHouse('sch'); bus('sch', -19, -16); bench('sch', 9, -13.4); tree('sch', 22, -20); tree('sch', -30, -22); tree('sch', 16, -24, .9);
// ------------------------------------------------------------ cast
const B = hero();
const leo = person('leo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .82 });
const max = person('max', { skin: 'light', shirt: '#3a3f4c', shirtStyle: 'hoodie', pants: '#2a2a36', shoes: '#e84a4a', hair: 'cap', hairColor: '#d8262a', scale: 1.0 });
const kidA = person('kidA', { skin: 'tan', shirt: '#5ab0e8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'bun', hairColor: '#3a2418', scale: .76 });
const kidB = person('kidB', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e84a4a', hair: 'short', hairColor: '#c8642a', scale: .76 });
const leoPack = pack(leo.waist, packCols[0], 0, .7, -1.0); leoPack.scale.set(1, .6, 1);
pack(kidA.waist, packCols[1], 0, .7, -1.0).scale.set(1, .6, 1); pack(kidB.waist, packCols[2], 0, .7, -1.0).scale.set(1, .6, 1);
const myTower = tower(B), maxTower = tower(max);
const myLunch = lunchbox(B), maxLunch = lunchbox(max);
// eleven kids with backpacks (cloned stand-ins), lining up behind me
const line = clones('st', 'kidA', [[-15, -7.6, 80], [-13, -9.4, 80], [-11, -7.8, 80], [-9.2, -9.6, 80], [-7.4, -7.6, 80]])
  .concat(clones('st', 'kidB', [[-16.6, -9.6, 80], [-14.2, -8.4, 80], [-12, -9.8, 80], [-10, -8.6, 80], [-8.2, -8.6, 80], [-6.4, -9.8, 80]]));
const lineBox = anchor('st', -11, 2.4, -8.6, 12, 4);
// ------------------------------------------------------------ bubbles
const bLeoNo = bubble('st', 'NO!', 1.4, 7.4, -8.6, 3.0, W(1, 'no'), W(1, 'boom'));
const bLeoYes = bubble('st', 'YES!', 1.4, 7.4, -8.6, 3.4, W(1, 'boom'), L(2));
const bCarry = bubble('st', 'CARRY MY\nBACKPACK?', 1.6, 7.6, -8.6, 4.2, W(3, 'asked'), W(3, 'yes') - .05);
const bMeYes = bubble('st', 'YES!', -3.6, 7.4, -7.2, 3.2, W(3, 'yes') - .05, L(4));
const bLunch = bubble('sch', 'GIVE ME\nYOUR LUNCH!', 4.2, 9.4, -9, 4.6, W(7, 'asked'), W(7, 'yes') - .05);
const bMeYes2 = bubble('sch', 'YES!', -5.2, 8.0, -9, 3.2, W(7, 'yes') - .05, L(8));
const bTip = bubble('sch', "MAX CAN'T\nSAY NO EITHER!", -5.4, 7.8, -9, 4.6, W(9, 'max'), L(10));
const bAsk = bubble('sch', 'CARRY THEM\nALL FOR ME!', -4.6, 8.2, -9, 4.4, W(10, 'asked'), L(11));
const bMaxNo = bubble('sch', 'NO!', 3.6, 9.4, -9, 3.0, W(11, 'no'), W(11, 'yes') - .05);
const bMaxYes = bubble('sch', 'YES!', 3.6, 9.4, -9, 3.4, W(11, 'yes') - .05, L(12));
const bWeek = bubble('sch', 'AND BUY ME\nLUNCH ALL WEEK!', -4.6, 8.2, -9, 4.6, W(12, 'asked'), W(12, 'yes') - .05);
const bMaxYes2 = bubble('sch', 'YES!', 4.6, 9.4, -9, 3.4, W(12, 'yes') - .05, L(13));
const bFriend = bubble('sch', 'WILL YOU BE\nMY FRIEND?', 1.4, 9.4, -9, 4.6, L(14), L(15));
const bMeYes3 = bubble('sch', 'YES!', -4.2, 8.2, -9, 3.2, L(16) + .4, L(17));
// ------------------------------------------------------------ times
const handT = W(3, 'yes'), takeT = W(11, 'yes');
const packs = (tt) => tt < handT ? 0 : tt < L(4) ? 1 : tt < L(5) ? 1 + Math.floor(11 * clamp((tt - L(4) - .3) / Math.max(.5, L(5) - L(4) - .6), 0, 1)) : 12;
// ------------------------------------------------------------ action
act(B, [put('st', 0, [-4, -8.4], 15), { t: 0, do: 'idle', face: 'smile', look: [-10, 4, -10] }, { t: L(1), do: 'idle', face: 'smile', yaw: 60, look: [1.4, 4, -8.4] },
  { t: L(2), do: 'wave', face: 'grin', yaw: 10 }, { t: L(3), do: 'idle', face: 'smile', yaw: 50, look: [1.6, 4, -8.4] }, { t: handT, do: 'shrug', face: 'worried' },
  { t: L(4), do: 'idle', face: 'worried', yaw: 0 }, { t: L(4) + 1.2, do: 'gasp', face: 'surprised' },
  put('st', L(5), [-6, -8.4], 90), { t: L(5), do: 'walk', path: [[5, -8.4]], speed: 2.4 }, { t: W(5, 'barely'), do: 'idle', face: 'worried', yaw: 20 },
  put('sch', L(6), [-2, -11], 30), { t: L(6), do: 'sad', face: 'worried', look: [3, 5, -12] }, { t: L(7), do: 'hold', face: 'worried', look: [3, 5, -12] }, { t: W(7, 'yes'), do: 'reach', face: 'sad', yaw: 60 },
  { t: L(8), do: 'idle', face: 'neutral', yaw: -60, look: [-4.6, 4, -11] }, { t: W(9, 'max'), do: 'idle', face: 'surprised', yaw: -60, look: [-4.6, 4, -11] },
  { t: L(10), do: 'walk', path: [[-.6, -11.4]], speed: 4, endYaw: 70 }, { t: W(10, 'asked'), do: 'point', face: 'determined', yaw: 70 },
  { t: L(11), do: 'idle', face: 'determined', yaw: 60 }, { t: takeT, do: 'cheer', face: 'grin', yaw: 40 },
  { t: L(12), do: 'point', face: 'grin', yaw: 60 }, { t: W(12, 'yes'), do: 'hold', face: 'grin', yaw: 60 },
  { t: L(13), do: 'idle', face: 'surprised', yaw: 60, look: [2.6, 5, -12] }, { t: L(16), do: 'idle', face: 'grin', yaw: 60 }, { t: W(16, 'meant') - .2, do: 'hug', face: 'grin', yaw: 70 },
  put('sch', L(17), [7.2, -13.2], 0), { t: L(17), do: 'sit', face: 'grin', look: [10.8, 4, -13] }, { t: W(17, 'share'), do: 'sit', arms: 'hold', face: 'grin', look: [10.8, 4, -13] },
  put('sch', L(18), [0, -9], 0), { t: L(18), do: 'idle', face: 'smile' }, { t: W(18, 'you'), do: 'point', face: 'grin' }]);
act(leo, [put('st', 0, [1.4, -8.6], -20), { t: 0, do: 'idle', face: 'smile' }, { t: W(1, 'no'), do: 'shrug', face: 'determined' }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised' },
  { t: L(2), do: 'wave', face: 'smile', yaw: -40 }, { t: L(3), do: 'talk', face: 'hopeful', yaw: -60 }, { t: handT, do: 'cheer', face: 'grin', yaw: -40 }, { t: L(4), do: 'idle', face: 'smile', yaw: -40 }, gone(L(5)),
  put('sch', L(8), [-4.6, -11], 90), { t: L(8), do: 'talk', face: 'neutral' }, { t: W(9, 'max'), do: 'point', face: 'grin', yaw: 80 }, gone(L(10))]);
act(kidA, [...hidden('st', [-3, -10.2], 20, L(2)), { t: L(2), do: 'wave', face: 'smile' }, gone(L(3))]);
act(kidB, [...hidden('st', [-6.6, -9.6], 20, L(2)), { t: L(2), do: 'wave', face: 'grin' }, gone(L(3))]);
act(max, [...hidden('sch', [3, -12], -30, L(6)), { t: L(6), do: 'idle', face: 'determined' }, { t: L(7), do: 'reach', face: 'determined' }, { t: W(7, 'yes'), do: 'hold', face: 'grin' },
  { t: L(8), do: 'idle', face: 'grin', yaw: -40 }, { t: L(10), do: 'idle', face: 'neutral', yaw: -70 },
  { t: W(11, 'no'), do: 'shrug', face: 'determined', yaw: -70 }, { t: takeT, do: 'gasp', face: 'surprised' }, { t: L(12), do: 'idle', face: 'worried' }, { t: W(12, 'yes'), do: 'reach', face: 'sad' },
  { t: L(13), do: 'idle', face: 'worried', yaw: -60 }, { t: L(14), do: 'idle', face: 'hopeful', yaw: -60 }, { t: L(15), do: 'shrug', face: 'worried', yaw: -60 }, { t: L(16) + .4, do: 'cheer', face: 'grin', yaw: -60 }, { t: W(16, 'meant') - .2, do: 'hug', face: 'grin', yaw: -110 },
  put('sch', L(17), [10.8, -13.2], 0), { t: L(17), do: 'sit', face: 'grin', look: [7.2, 4, -13] }, { t: W(17, 'share'), do: 'eat', face: 'laugh' }, gone(L(18))]);
// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  noSign.visible = tt < L(1);
  crowd(line, tt, L(4) + .2, L(5), .12);
  leoPack.visible = tt < handT;
  myTower.show(tt < takeT ? packs(tt) : 0);
  maxTower.show(tt >= takeT && tt < L(18) ? 12 : 0);
  // my lunch goes to Max on line 7; Max buys me one on line 12; on the bench I hold it out to share
  myLunch.visible = win(tt, L(7), W(7, 'yes')) || tt >= W(12, 'yes') && tt < L(13) || win(tt, W(17, 'share'), L(18));
  maxLunch.visible = win(tt, W(7, 'yes'), L(8)) || win(tt, L(12) + .3, W(12, 'yes'));
  max.headMat.color.set(win(tt, L(13), L(16) + .4) ? '#ffb4a8' : '#ffffff');
}
const S = shooter(tick);
// 0-5: street
S(0, 'st', { fit: [noSign, 'B', 'leo'], yaw: 0, height: 1.2, fov: 44, move: 'push' }, { tag: 'hook: no saying no' });
S(L(1), 'st', { fit: ['leo', bLeoNo, bLeoYes], yaw: -8, height: .6, fov: 42, move: 'push' }, { tag: 'no turns into yes' });
S(L(2), 'st', { fit: ['B', 'kidA', 'kidB', anchor('st', -4, 3, -9, 6, 4)], yaw: 0, height: 1.0, fov: 42, move: 'push' }, { tag: 'nicest kid' });
S(L(3), 'st', { fit: ['B', 'leo', bCarry, bMeYes], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'carry my backpack' });
S(L(4), 'st', { fit: ['B', lineBox, anchor('st', -4, 9, -8.4, 3, 2)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'eleven more kids' });
S(L(5), 'st', { fit: ['B', anchor('st', -.5, 8, -8.4, 10, 1)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'twelve backpacks' });
S(W(5, 'barely') - .1, 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.6, side: -70, move: 'push', amt: .08, height: 2.4, lookY: 1.6 }, { tag: 'barely walk' });
// 6-17: school
S(L(6), 'sch', { fit: ['max', 'B', anchor('sch', 0, 9, -11, 3, 1)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'Max, the biggest kid' });
S(L(7), 'sch', { fit: ['max', 'B', bLunch, bMeYes2], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'give me your lunch' });
S(L(8), 'sch', { fit: ['leo', 'B', anchor('sch', -3.3, 9, -11, 3, 1)], yaw: 0, height: 1.2, fov: 42, move: 'push' }, { tag: 'Leo tells me' });
S(W(9, 'max') - .1, 'sch', { fit: ['leo', 'B', bTip], yaw: 0, height: .8, fov: 42, move: 'push' }, { tag: "max can't say no either" });
S(L(10), 'sch', { fit: ['B', 'max', bAsk, anchor('sch', -.6, 9.4, -11.4, 3, 1)], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'carry them for me' });
S(L(11), 'sch', { fit: ['max', 'B', bMaxNo, bMaxYes, anchor('sch', 2.4, 9.4, -12.6, 3, 1)], yaw: -10, height: .8, fov: 42, move: 'push' }, { tag: 'Max says yes' });
S(L(12), 'sch', { fit: ['B', 'max', bWeek, bMaxYes2], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'lunch all week' });
S(L(13), 'sch', { on: 'max', at: 'head', size: 'medium', side: 45, move: 'push', amt: .1, height: .2 }, { tag: 'Max nervous' });
S(L(14), 'sch', { fit: ['max', bFriend], yaw: -12, height: .6, fov: 40, move: 'push' }, { tag: 'will you be my friend' });
S(L(15), 'sch', { on: 'max', at: 'head', size: 'medium', side: 45, move: 'push', amt: .1, height: .1 }, { tag: 'too shy' });
S(L(16), 'sch', { fit: ['B', 'max', bMeYes3, anchor('sch', 1, 9.6, -12, 3, 1)], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'yes, and meant it' });
S(L(17), 'sch', { fit: ['B', 'max', anchor('sch', 9, 9, -13.4, 8, 1)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'bench: share my lunch' });
S(L(18), 'sch', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'poof', { db: -7 });
cue(handT, 'cloth', { db: -10 });
for (let i = 0; i < 4; i++) cue(L(4) + .5 + i * .45, 'cloth', { db: -13, rate: 1 + i * .08 });
cue(W(5, 'barely'), 'thud', { db: -12 });
cue(W(7, 'yes'), 'tap', { db: -11 });
cue(W(11, 'yes'), 'poof', { db: -6 });
cue(W(12, 'yes'), 'tap', { db: -11 });
cue(W(17, 'share'), 'paper', { db: -12 });
