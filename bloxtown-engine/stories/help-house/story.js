const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, lamp, walkMat, clamp, lerp, easeIO } = window.BT;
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
const gold = plastic('#f2c230', { rough: .3 }), dark = plastic('#1b1c22'), steel = plastic('#9aa3b0', { rough: .35 });
const pops = [];   // things that pop in at t0 (rooms growing on houses)
const popAt = (g, t0) => { pops.push({ g, t0 }); return g; };
// a new room: walls, a lit window and a flat roof, growing from its base
function annex(set, x, y, z, w, h, d, col, t0, roof = '#4b4f5c') {
  const g = group(sets[set], x, y, z);
  box(g, plastic(col, { map: noiseTex('#ffffff', 23, [1, 1], 12), rough: .7 }), 0, h / 2, 0, w, h, d);
  box(g, plastic(roof, { rough: .8 }), 0, h + .2, 0, w + .6, .4, d + .6);
  box(g, white, 0, h * .55, d / 2 + .05, w * .42, h * .38, .1, { cast: false });
  box(g, plastic('#2c3346', { emissive: '#ffcf7e', ei: .5 }), 0, h * .55, d / 2 + .11, w * .34, h * .3, .05, { cast: false });
  return popAt(g, t0);
}
function bar(g, a, b, r, m) { const A0 = new THREE.Vector3(...a), B0 = new THREE.Vector3(...b), d = B0.clone().sub(A0); const c = cyl(g, m, 0, 0, 0, r, d.length(), { seg: 8 }); c.position.copy(A0).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; }
// a bike seen from the side; its tyres can go flat (air 1 = full, 0 = flat)
function bike(set, x, z, col) {
  const g = group(sets[set], x, 0, z), m = plastic(col, { rough: .35 }), wheels = [];
  for (const wx of [-1.7, 1.7]) { const w = group(g, wx, 1.35, 0); const t = new THREE.Mesh(new THREE.TorusGeometry(1.2, .2, 10, 32), dark); t.castShadow = true; w.add(t);
    for (let i = 0; i < 4; i++) bar(w, [Math.cos(i * PI / 4) * 1.05, Math.sin(i * PI / 4) * 1.05, 0], [-Math.cos(i * PI / 4) * 1.05, -Math.sin(i * PI / 4) * 1.05, 0], .04, white); wheels.push(w); }
  const P = { rear: [-1.7, 1.35, 0], crank: [-.1, 1.2, 0], seat: [-.7, 2.8, 0], head: [1.1, 2.75, 0], front: [1.7, 1.35, 0] };
  for (const [a, b] of [['rear', 'crank'], ['crank', 'seat'], ['seat', 'head'], ['head', 'crank'], ['rear', 'seat'], ['head', 'front']]) bar(g, P[a], P[b], .14, m);
  box(g, dark, -.75, 3.02, 0, .9, .22, .4); bar(g, P.head, [1.0, 3.4, 0], .1, m); box(g, dark, 1.0, 3.45, 0, .25, .2, 1.3);
  return { g, wheels, air: (k) => { const s = lerp(.45, 1, k); for (const w of wheels) { w.scale.y = s; w.position.y = 1.35 - 1.4 * (1 - s); } } };
}
function bush(set, x, z, s = 1) { const g = group(sets[set], x, 0, z); const m = [plastic('#3f8a3a', { rough: .9 }), plastic('#4f9a3a', { rough: .9 })];
  for (const [dx, dy, dz, r] of [[0, 1.3, 0, 1.6], [1.4, 1.0, .2, 1.2], [-1.4, 1.0, -.1, 1.25], [.4, 2.2, -.2, 1.1], [-.6, 2.0, .3, 1.0]]) sph(g, m[(dx > 0) | 0], dx * s, dy * s, dz * s, r * s, { seg: 12 }); return g; }
function cloud(set, x, y, z, s = 1) { const g = group(sets[set], x, y, z), m = plastic('#ffffff', { rough: 1, emissive: '#ffffff', ei: .35 });
  for (const [dx, dy, r] of [[0, 0, 4], [4.5, -.8, 3], [-4.5, -.6, 3.2], [2, 2.2, 2.8], [-2, 1.8, 2.6]]) sph(g, m, dx * s, dy * s, 0, r * s, { seg: 14, cast: false }); return g; }
function mansion(set, x, z, k = 1.15, t = 12.5) {
  const h = window.BT.house(set, x, z, -1, { w: 18, color: '#f6efe0', roof: '#d9a52a', door: '#6a3fa8' }); h.g.scale.setScalar(k);
  for (const s of [-1, 1]) { cyl(sets[set], white, x + s * t, 9, z - 6, 3.0, 18, { seg: 20 }); cyl(sets[set], gold, x + s * t, 21, z - 6, .05, 6, { r2: 3.6, seg: 20 }); }
  return h;
}
function pool(set, x, z) { box(sets[set], white, x, .2, z, 8.6, .4, 5.2, { cast: false }); box(sets[set], plastic('#35c3ee', { rough: .1, emissive: '#1a8fc0', ei: .3 }), x, .42, z, 7.6, .06, 4.4, { cast: false }); }
function slide(set, x, z) {   // a yellow slide from the upstairs window down to the lawn
  const g = group(sets[set], x, 0, z), ln = Math.hypot(11, 10), a = Math.atan2(11, 10), m = plastic('#f2c230', { rough: .3 });
  const ch = group(g, 0, 5.8, 5); ch.rotation.x = a; box(ch, m, 0, 0, 0, 2.6, .3, ln); for (const s of [-1, 1]) box(ch, plastic('#e0262a', { rough: .3 }), s * 1.25, .45, 0, .25, .9, ln);
  box(g, plastic('#e0262a'), 0, 5.6, -.4, 3, .4, 1.4); for (const s of [-1, 1]) cyl(g, white, s * 1.2, 2.8, -.4, .2, 5.6, { seg: 8 });
  return g;
}
// my tiny one-room box, a second room beside it, a third on top
function tinyBox(set, x, z) {
  const g = group(sets[set], x, 0, z), wall = plastic('#7fb2e8', { map: noiseTex('#ffffff', 27, [1, 1], 10), rough: .7 });
  box(g, wall, 0, 3, -3.5, 7, 6, 7); box(g, plastic('#4b4f5c', { rough: .8 }), 0, 6.2, -3.5, 7.6, .4, 7.6);
  box(g, plastic('#d8262a'), 1.7, 1.95, .06, 1.9, 3.9, .12); box(g, gold, 2.35, 1.95, .16, .2, .2, .1);
  box(g, white, -1.7, 3.7, .05, 2.2, 2.0, .1, { cast: false }); box(g, plastic('#2c3346', { emissive: '#ffcf7e', ei: .5 }), -1.7, 3.7, .11, 1.8, 1.6, .05, { cast: false });
  return g;
}
function tv(set, x, z, ry) {
  const g = group(sets[set], x, 0, z); g.rotation.y = ry;
  box(g, wood, 0, .8, 0, 2.2, 1.6, 1.6); box(g, dark, 0, 2.7, 0, 3.0, 2.0, .4);
  box(g, plastic('#3fa0ff', { emissive: '#3fa0ff', ei: .9 }), 0, 2.7, .21, 2.6, 1.6, .02, { cast: false });
  box(g, plastic('#f2c230', { emissive: '#f2c230', ei: .8 }), -.4, 2.5, .23, .5, .5, .02, { cast: false }); box(g, plastic('#e0262a', { emissive: '#e0262a', ei: .8 }), .6, 2.9, .23, .4, .4, .02, { cast: false });
  return g;
}
// ------------------------------------------------------------ sets
// grow: one house that gets rooms (the rule)
place('grow'); const growH = window.BT.house('grow', 0, -22, -1, { color: '#bfe0b2', roof: '#9b2f2a' }); tree('grow', -19, -20); tree('grow', 19, -20);
const growR1 = annex('grow', 9.6, 0, -27.5, 5.2, 7, 9, '#bfe0b2', W(0, 'bigger') - .05, '#9b2f2a');
// cross: a crossing on a street
place('cross'); street('cross', { len: 300, houses: [{ x: -16, side: 1, color: '#f2b8b0' }, { x: 16, side: 1, color: '#a9d3e8' }], lamps: [-30, 30] });
for (let i = -2; i <= 2; i++) box(sets.cross, white, i * 2.2, .08, 0, 1.2, .04, 11, { cast: false });
const growR2 = annex('grow', -9.6, 0, -27.5, 5.2, 7, 9, '#bfe0b2', W(1, 'boom') - .05, '#9b2f2a');
// st: our street. Leo's mansion, my tiny box, Mister Gold's house (later the tower)
place('st'); street('st', { len: 320, houses: [{ x: -58, side: -1, color: '#f2b8b0' }, { x: 56, side: -1, color: '#c9b6e4' }], lamps: [], trees: [{ x: -42, side: -1 }, { x: 40, side: -1 }] });
mansion('st', -26, -30); slide('st', -34, -27); pool('st', -14.5, -18);
const myBox = tinyBox('st', 0, -15);
const tvSet = tv('st', 1.4, -10, -PI / 2);
const goldH = window.BT.house('st', 26, -22, -1, { color: '#f3d98b', roof: '#d9a52a', door: '#2f2f3a' });
const floors = [], NF = 17;
for (let i = 0; i < NF; i++) { const g = group(sets.st, 26, 12 + i * 5, -27.5);
  box(g, plastic(i % 2 ? '#f3d98b' : '#ead07e', { rough: .7 }), 0, 2.5, 0, 15.6, 5, 12.4); box(g, gold, 0, .1, 0, 16, .3, 12.8);
  for (const wx of [-4.6, 0, 4.6]) box(g, plastic('#2c3346', { emissive: '#ffcf7e', ei: .4 }), wx, 2.6, 6.22, 2.6, 2.6, .1, { cast: false });
  floors.push(g); }
const crown = group(sets.st, 26, 12 + NF * 5, -27.5); box(crown, gold, 0, .6, 0, 16.4, 1.2, 13.2); cyl(crown, gold, 0, 3.4, 0, .3, 5, { seg: 8 });
const clouds = [[10, 58, -40, 1.3], [40, 62, -34, 1.5], [24, 54, -12, 1.1], [-4, 64, -50, 1.6], [52, 56, -50, 1.4]].map(([x, y, z, s]) => cloud('st', x, y, z, s));
const box2 = annex('st', 6.6, 0, -18.5, 6, 5.4, 7, '#7fb2e8', W(15, 'two') - .05);
const box3 = annex('st', 0, 6.4, -18.5, 6, 5, 6.4, '#7fb2e8', W(17, 'grow') - .05);
const manR1 = annex('st', -42, 0, -34, 7, 9, 10, '#f6efe0', W(15, 'helper') + .1, '#d9a52a');
const nbR1 = annex('st', -67.5, 0, -27.5, 5, 7, 9, '#f2b8b0', W(15, 'helper') + .35);
const nbR2 = annex('st', 65.5, 0, -27.5, 5, 7, 9, '#c9b6e4', W(15, 'helper') + .6);
const manR2 = annex('st', -10, 0, -34, 7, 9, 10, '#f6efe0', W(17, 'grow') + .15, '#d9a52a');
const nbR3 = annex('st', -58, 12.6, -27.5, 12, 5, 9, '#f2b8b0', W(17, 'grow') + .3);
const groceries = [[19.6, -8.2], [20.8, -7.6]].map(([x, z]) => { const g = group(sets.st, x, 0, z); box(g, plastic('#c9a46a', { rough: 1 }), 0, .8, 0, 1.2, 1.6, .9); sph(g, plastic('#4f9a3a'), 0, 1.8, 0, .45, { seg: 8 }); sph(g, plastic('#e0453a'), .3, 1.7, .2, .3, { seg: 8 }); return g; });
// bk: a front lawn with three bikes; a bush to hide behind
place('bk'); { const s = sets.bk; box(s, walkMat(), 0, .1, -2, 120, .2, 5, { cast: false }); fence('bk', -30, 30, -18); }
window.BT.house('bk', -16, -32, -1, { color: '#f2b8b0' }); window.BT.house('bk', 16, -32, -1, { color: '#a9d3e8' });
const bikes = [bike('bk', -5, -12, '#e0262a'), bike('bk', 0, -12, '#2f6fd8'), bike('bk', 5, -12, '#f2c230')];
const hideBush = bush('bk', -2.4, -9.2, 1.05); lamp('bk', 9, -7.2, 1);
const pump = group(sets.bk, 0, 0, -13.2); { cyl(pump, dark, 0, .1, 0, .9, .2, { seg: 16 }); cyl(pump, plastic('#e0262a', { rough: .3 }), 0, 1.6, 0, .28, 3.0, { seg: 12 }); }
const pumpRod = group(pump, 0, 3.1, 0); { cyl(pumpRod, steel, 0, .4, 0, .08, 1.0, { seg: 8 }); const hb = cyl(pumpRod, dark, 0, .95, 0, .16, 2.0, { seg: 8 }); hb.rotation.z = PI / 2; }
// top: the top floor of the tower (elevator, window)
interior('top', '#d9cfe8', '#6e4a2e'); windowAt('top', 6.4, 7.4, '#d9b24a');
{ const s = sets.top; box(s, steel, -3.4, 4.5, -11.6, 7, 9, .4); box(s, plastic('#c3cad4', { rough: .25 }), -4.85, 4, -11.3, 2.8, 7.6, .2); box(s, plastic('#c3cad4', { rough: .25 }), -1.95, 4, -11.3, 2.8, 7.6, .2);
  box(s, dark, -3.4, 4, -11.25, .08, 7.6, .22, { cast: false }); box(s, dark, .9, 4.2, -11.4, .7, 1.4, .1); sph(s, plastic('#e0262a', { emissive: '#e0262a', ei: .4 }), .9, 4.5, -11.3, .18, { seg: 8 }); }
const brokenSign = board(sets.top, 'BROKEN', 4.4, 1.7, { bg: '#e0262a', ink: '#ffffff', edge: '#ffffff' }); brokenSign.position.set(-3.4, 7.0, -11.05);
// stairs: a long staircase going up away from the camera, a landing at the top
place('stairs', { ground: false }); const NS = 20, RISE = .75, RUN = 1.5;
{ const s = sets.stairs, step = plastic('#c9b6a0', { map: noiseTex('#ffffff', 44, [1, 1], 0), rough: .8 }), wallM = plastic('#a9d3e8', { rough: .85 });
  box(s, step, 0, -.25, 10, 30, .5, 30, { cast: false });
  for (let i = 0; i < NS; i++) { const y = (i + 1) * RISE, z = -(i + .5) * RUN; box(s, step, 0, y / 2, z, 9, y, RUN); box(s, white, 0, y - .04, z + RUN / 2 - .1, 9.02, .1, .2, { cast: false });
    s.userData.floors.push({ x0: -4.5, x1: 4.5, z0: -(i + 1) * RUN, z1: -i * RUN, y }); }
  const top = NS * RISE; box(s, step, 0, top / 2, -NS * RUN - 3, 9, top, 6); s.userData.floors.push({ x0: -4.5, x1: 4.5, z0: -NS * RUN - 6, z1: -NS * RUN, y: top });
  for (const sx of [-1, 1]) box(s, wallM, sx * 4.8, 13, -15, .4, 30, 52);
  box(s, wallM, 0, 20, -NS * RUN - 6.2, 10, 40, .4); for (const sx of [-1, 1]) box(s, wood, sx * 4.3, 0, 0, .25, .25, .25);
  const rail = plastic('#8a5a34'); for (const sx of [-1, 1]) { const r = box(s, rail, sx * 4.2, 0, 0, .3, .3, Math.hypot(NS * RUN, top)); r.position.set(sx * 4.2, top / 2 + 3.2, -NS * RUN / 2); r.rotation.x = Math.atan2(top, NS * RUN); } }
const stepY = (i) => (i + 1) * RISE, stepZ = (i) => -(i + .5) * RUN;
// ------------------------------------------------------------ cast
const B = hero();
const leo = person('leo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .84 });
const goldMan = person('gold', { skin: 'light', shirt: '#3a2a6a', shirtStyle: 'cardigan', shirt2: '#f2c230', pants: '#1c1d24', shoes: '#111116', hair: 'short', hairColor: '#8a8a8a', scale: 1.04 });
const lady = person('lady', { skin: '#8d5a3c', shirt: '#c9a0e0', shirtStyle: 'dress', pants: '#c9a0e0', shoes: '#6b4a2a', hair: 'bun', hairColor: '#e8e8e8', glasses: true, scale: .9 });
const man = person('man', { skin: 'tan', shirt: '#3fae5a', shirtStyle: 'stripes', shirt2: '#f4f1ea', pants: '#3a3a46', shoes: '#2a2a2e', hair: 'short', hairColor: '#2a1a10', scale: 1.0 });
{ const k = plastic('#15161c'); cyl(goldMan.head, k, 0, .66, 0, .9, .12, { seg: 24 }); cyl(goldMan.head, k, 0, 1.3, 0, .55, 1.3, { seg: 24 }); cyl(goldMan.head, gold, 0, .82, 0, .565, .2, { seg: 24 }); }
const cane = group(lady.armR.k, 0, -1.0, .2); cyl(cane, wood, 0, -1.0, 0, .1, 2.4, { seg: 8 }); box(cane, wood, 0, .2, .2, .18, .18, .55);
const suitcase = group(goldMan.armR.k, 0, -1.6, 0); box(suitcase, plastic('#8a5a3a'), 0, 0, 0, .7, 2, 2.6); box(suitcase, gold, 0, 1.15, 0, .2, .3, .9);
const pin = group(goldMan.armR.k, 0, -1.05, .3); { const p = cyl(pin, steel, 0, 0, .7, .06, 1.4, { seg: 6 }); p.rotation.x = PI / 2; sph(pin, gold, 0, 0, 0, .2, { seg: 8 }); }
const pad = group(B.armR.k, .75, -1.0, .45); box(pad, plastic('#3a3d48'), 0, 0, 0, 1.5, .35, .7); sph(pad, plastic('#e0262a'), .45, .2, 0, .1, { seg: 6 }); sph(pad, plastic('#2f9a4a'), .25, .2, .15, .1, { seg: 6 });
const bulb = group(leo.head, 0, 2.0, 0); { sph(bulb, plastic('#fff3a0', { emissive: '#ffe45a', ei: 1.4 }), 0, .2, 0, .5, { seg: 14 }); cyl(bulb, steel, 0, -.45, 0, .25, .4, { seg: 10 }); glow(bulb, 0, .2, 0, 3.4, '#ffe45a'); }
const crowdS = clones('stairs', 'man', [[2.4, stepZ(3), 0], [-2.4, stepZ(1), 0]]).concat(clones('stairs', 'lady', [[-2.4, stepZ(5), 0]]));
const crowdY = [stepY(3), stepY(1), stepY(5)];
// ------------------------------------------------------------ action
const T = NS * RUN + 1.4, topY = NS * RISE;   // the landing (z = -T)
act(leo, [...hidden('grow', [-3.4, -3], 15, L(0)), { t: L(0), do: 'cheer', face: 'grin' },
  put('cross', L(1), [-1.4, 7.2], 180), { t: L(1), do: 'walk', path: [[-1.4, -1]], speed: 3.4 },
  put('grow', W(1, 'boom') - .05, [-3.4, -3], 15), { t: W(1, 'boom') - .05, do: 'cheer', face: 'laugh' },
  put('st', L(2), [-30.2, -14.6], 20), { t: L(2), do: 'wave', face: 'grin' }, gone(L(3)),
  put('bk', L(7), [-4.0, -8.6], 30), { t: L(7), do: 'idle', face: 'smile' }, { t: W(7, 'happy') - .1, do: 'cheer', face: 'grin' }, gone(L(8)),
  put('bk', L(9), [-5.4, -9.8], 90), { t: L(9), do: 'idle', face: 'surprised', look: [3, 3, -14] }, { t: W(9, 'caught'), do: 'gasp', face: 'surprised' },
  put('bk', L(10), [-5.4, -9.4], 55), { t: L(10), do: 'point', face: 'determined' },
  put('st', W(12, 'leo') - .1, [20.4, -9.2], -20), { t: W(12, 'leo') - .1, do: 'shrug', face: 'determined' },
  put('st', L(13), [20.4, -9.2], -10), { t: L(13), do: 'idle', face: 'surprised' }, { t: W(13, 'idea'), do: 'point', face: 'grin' },
  put('stairs', L(14), [2.4, stepZ(9)], 0), { t: L(14), do: 'wave', face: 'grin' },
  put('st', L(15), [-20.2, -11.6], 20), { t: L(15), do: 'cheer', face: 'laugh' }, gone(W(15, 'my') - .05),
  put('stairs', L(17), [2.2, stepZ(12)], 0), { t: L(17), do: 'cheer', face: 'laugh' }, gone(W(17, 'grow') - .05)]);
act(lady, [...hidden('cross', [.2, 6.0], 180, L(1)), { t: L(1), do: 'walk', path: [[.2, -2.2]], speed: 3.4 }, gone(W(1, 'boom') - .05),
  put('st', L(5), [18.6, -9.4], 40), { t: L(5), do: 'sad', face: 'worried' }, gone(L(6)),
  put('bk', L(7), [4.2, -8.6], -30), { t: L(7), do: 'idle', face: 'smile' }, { t: W(7, 'happy') - .1, do: 'wave', face: 'grin' }, gone(L(8)),
  put('bk', L(10), [5.0, -8.4], -40), { t: L(10), do: 'shrug', face: 'worried' },
  put('stairs', L(14), [-2.4, stepZ(7)], 0), { t: L(14), do: 'wave', face: 'smile' },
  put('stairs', L(17), [-2.4, stepZ(9)], 0), { t: L(17), do: 'cheer', face: 'grin' }, gone(W(17, 'grow') - .05)]);
act(man, [...hidden('bk', [7.2, -9.4], -50, L(10)), { t: L(10), do: 'point', face: 'determined' },
  put('stairs', L(14), [-2.4, stepZ(11)], 0), { t: L(14), do: 'wave', face: 'grin' },
  put('stairs', L(17), [2.4, stepZ(7)], 0), { t: L(17), do: 'cheer', face: 'laugh' }, gone(W(17, 'grow') - .05)]);
act(B, [...hidden('st', [-2.6, -10.2], 90, L(3)), { t: L(3), do: 'sit', drop: 1.5, arms: 'hold', face: 'grin' }, gone(L(4)),
  put('bk', L(9), [-7.0, -9.2], 90), { t: L(9), do: 'idle', face: 'worried', look: [3, 3, -14] }, { t: W(9, 'caught'), do: 'gasp', face: 'surprised' },
  put('bk', L(10), [-3.4, -8.6], 50), { t: L(10), do: 'point', face: 'determined' },
  put('st', W(12, 'leo') - .1, [17.0, -9.6], 15), { t: W(12, 'leo') - .1, do: 'idle', face: 'worried' },
  put('st', L(13), [17.0, -9.6], 30), { t: L(13), do: 'idle', face: 'hopeful' },
  put('stairs', L(14), [1.0, -T], 0), { t: L(14) + .3, do: 'walk', path: [[1.0, stepZ(15)]], speed: 1.6 },
  put('st', W(15, 'my') - .05, [-3.2, -9.4], 15), { t: W(15, 'my') - .05, do: 'idle', face: 'hopeful' }, { t: W(15, 'two') - .05, do: 'cheer', face: 'laugh' },
  put('stairs', L(17), [1.0, stepZ(17)], 0), { t: L(17), do: 'walk', path: [[1.0, stepZ(13)]], speed: 1.8 },
  put('st', W(17, 'grow') - .05, [-3.2, -9.4], 15), { t: W(17, 'grow') - .05, do: 'cheer', face: 'grin' },
  put('st', L(18), [-1.6, -8.2], 0), { t: L(18), do: 'idle', face: 'smile' }, { t: W(18, 'cheater'), do: 'point', face: 'grin' }]);
act(goldMan, [...hidden('st', [10, -8.6], 90, L(4)), { t: L(4), do: 'walk', path: [[28.6, -8.6], [28.6, -11]], speed: 6, endYaw: 0 }, { t: W(4, 'himself') - .1, do: 'idle', face: 'neutral' },
  put('st', L(5), [25.2, -11.4], -10), { t: L(5), do: 'idle', face: 'determined' }, { t: W(5, 'hated'), do: 'shrug', face: 'determined', yaw: 40 },
  put('bk', L(6), [-6.7, -14.2], 0), { t: L(6), do: 'reach', face: 'grin', lookDown: 20 },
  { t: L(6) + .9, do: 'walk', path: [[-1.7, -14.2]], speed: 9, endYaw: 0 }, { t: L(6) + 1.5, do: 'reach', face: 'grin', lookDown: 20 },
  { t: L(6) + 2.3, do: 'walk', path: [[3.3, -14.2]], speed: 9, endYaw: 0 }, { t: L(6) + 2.9, do: 'reach', face: 'grin', lookDown: 20 },
  put('bk', L(7), [0, -14.4], 0), { t: L(7), do: 'hold', face: 'grin' },
  put('st', L(8), [28.6, -11], 0), { t: L(8), do: 'cheer', face: 'laugh' }, gone(L(9)),
  put('bk', L(9), [3.3, -14.2], 0), { t: L(9), do: 'reach', face: 'grin', lookDown: 20 },
  put('bk', L(10), [1.8, -14.2], 0), { t: L(10), do: 'sad', face: 'sad' },
  put('top', L(11), [1.8, -7.0], -25), { t: L(11), do: 'idle', face: 'surprised' }, { t: W(11, 'broke') - .1, do: 'gasp', face: 'worried' },
  put('stairs', W(11, 'scared') - .1, [0, -T], 0), { t: W(11, 'scared') - .1, do: 'gasp', face: 'worried', lookDown: 25 },
  put('top', L(12), [5.4, -8.4], -10), { t: L(12), do: 'wave', face: 'surprised' }, gone(W(12, 'leo') - .1),
  put('stairs', L(14), [-1.0, -T], 0), { t: L(14) + .3, do: 'walk', path: [[-1.0, stepZ(15)]], speed: 1.6 }, { t: L(14) + 3.6, do: 'idle', face: 'smile' },
  put('top', L(16), [2.2, -8.2], -130), { t: L(16), do: 'reach', face: 'grin' }, { t: W(16, 'breaks') + .2, do: 'cheer', face: 'laugh', yaw: -10 },
  put('stairs', L(17), [-1.0, stepZ(17)], 0), { t: L(17), do: 'walk', path: [[-1.0, stepZ(13)]], speed: 1.8 }, { t: L(17) + 2.4, do: 'laugh', face: 'laugh' }, gone(W(17, 'grow') - .05)]);
// ------------------------------------------------------------ frame
const air = (i, tt) => {
  const fall = (t0) => 1 - clamp((tt - t0) / .5, 0, 1), rise = (t0) => clamp((tt - t0) / .6, 0, 1);
  if (tt < L(7)) return fall(L(6) + .3 + i * 1.4);
  if (tt < L(9) || i !== 2) return rise(W(7, 'pumped') + i * .6);
  return fall(W(9, 'air') - .1);
};
function tick(tt, s) {
  tickBubbles(tt);
  for (const p of pops) pop(p.g, tt, p.t0);
  bikes.forEach((b, i) => b.air(air(i, tt)));
  pump.visible = win(tt, L(7), L(8)); hideBush.visible = win(tt, L(9), L(10)); pumpRod.position.y = 3.1 - .6 * Math.abs(Math.sin((tt - L(7)) * 6));
  const g0 = L(8) + .15, gd = (W(8, 'clouds') - g0) / NF;
  floors.forEach((f, i) => pop(f, tt, g0 + i * gd)); pop(crown, tt, g0 + NF * gd);
  clouds.forEach((c) => { c.position.x += 0; });
  suitcase.visible = tt < L(6); pin.visible = win(tt, L(6), L(7)) || win(tt, L(9), L(10));
  pad.visible = win(tt, L(3), L(4)); bulb.visible = win(tt, W(13, 'idea') - .1, L(14));
  groceries.forEach((g) => { g.visible = win(tt, L(5), L(6)); });
  brokenSign.visible = win(tt, L(11), L(16)) || tt >= W(16, 'breaks');
  if (brokenSign.visible && tt >= L(16)) brokenSign.scale.setScalar(Math.max(.05, backOut(clamp((tt - W(16, 'breaks')) / .3, 0, 1))));
  crowdS.forEach((g, i) => { const on = win(tt, L(14), L(15)); g.visible = on; if (on) g.position.y = crowdY[i] + Math.max(0, Math.sin(tt * 6 + i * 1.7)) * .15; });
  tickFloats(tt, s);
}
const happy = bubble('bk', 'HAPPY TO HELP!', 0, 8.8, -14.4, 7.6, W(7, 'said'), L(8));
const S = shooter(tick);
const A3 = (set, x, y, z, w, h) => anchor(set, x, y, z, w, h);
S(0, 'grow', { pos: [0, 5, 19], look: [0, 7.4, -22], pos2: [0, 5, 17.5], fov: 56 }, { tag: 'hook: a house grows a room' });
S(L(1), 'cross', { fit: [anchor('cross', -.6, 3.0, 2.6, 2, 6.4, 11)], yaw: 70, height: 2.2, fov: 46 }, { tag: 'Leo helps the old lady cross' });
S(W(1, 'boom') - .05, 'grow', { pos: [0, 5.4, 18], look: [0, 7.4, -22], pos2: [0, 5.4, 16.5], fov: 56 }, { tag: 'boom: a new room' });
S(L(2), 'st', { fit: ['leo', A3('st', -26, 12, -27, 30, 22)], yaw: 0, height: 3, fov: 50, move: 'push' }, { tag: "Leo's mansion and slide" });
S(L(3), 'st', { fit: ['B', A3('st', 0, 3.4, -13, 8, 6.4), tvSet], yaw: 12, height: 2.4, fov: 46, move: 'push' }, { tag: 'my tiny box, video games' });
S(L(4), 'st', { fit: ['gold', A3('st', 22, 5, -14, 18, 10)], yaw: -8, height: 2, fov: 46, move: 'push' }, { tag: 'Mister Gold moves in alone' });
S(L(5), 'st', { fit: ['gold', 'lady', A3('st', 22, 3, -9, 8, 5)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'he hates helping' });
S(L(6), 'bk', { fit: ['gold', A3('bk', -1, 2.4, -12, 12, 4.8)], yaw: 0, height: 3.2, fov: 42, move: 'push' }, { look: 'night', tag: 'letting the air out at night' });
S(L(7), 'bk', { fit: ['gold', 'leo', 'lady', happy], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { look: 'morning', tag: 'pumping: happy to help' });
S(L(8), 'st', { pos: [8, 3.2, 16], look: [26, 12, -24], look2: [26, 64, -27], fov: 62 }, { tag: 'the tower grows past the clouds' });
S(L(9), 'bk', { fit: ['B', 'leo', 'gold', hideBush], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { look: 'night', tag: 'caught behind the bush' });
S(L(10), 'bk', { fit: ['B', 'leo', 'gold', 'lady', 'man'], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'we told the street' });
S(L(11), 'top', { fit: ['gold', brokenSign, A3('top', -3.4, 4.5, -11.6, 7, 9)], yaw: 8, height: 1.6, fov: 44, move: 'push' }, { tag: 'the elevator broke' });
S(W(11, 'scared') - .1, 'stairs', { pos: [2.6, topY + 3.5, -T + 13], look: [0, topY + 1.6, -T], pos2: [2.4, topY + 3.3, -T + 11.5], fov: 50 }, { tag: 'too scared of the stairs' });
S(L(12), 'top', { fit: ['gold', A3('top', 6.4, 7.4, -11.6, 6, 5)], yaw: -6, height: 1.4, fov: 44, move: 'push' }, { tag: 'he yells for help' });
S(W(12, 'leo') - .1, 'st', { fit: ['leo', 'B', A3('st', 19, 3, -10, 6, 5)], yaw: 0, height: 1.4, fov: 42, move: 'push' }, { tag: 'not even Leo' });
S(L(13), 'st', { fit: ['leo', 'B', A3('st', 19, 6.4, -10, 6, 4)], yaw: 0, height: 1.4, fov: 42, move: 'push' }, { tag: "Leo's idea" });
S(L(14), 'stairs', { pos: [0, 7, 12], look: [0, 9.6, -16], pos2: [0, 7.6, 9], fov: 54 }, { tag: 'one person for each floor' });
S(L(15), 'st', { pos: [-8, 12, 30], look: [-28, 7, -24], pos2: [-8, 12.5, 27], fov: 58 }, { tag: 'every helper gets a room' });
S(W(15, 'my') - .05, 'st', { fit: ['B', A3('st', 3, 3.5, -16, 14, 7)], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { tag: 'my box gets a second room' });
S(L(16), 'top', { fit: ['gold', brokenSign, A3('top', -3.4, 4.5, -11.6, 7, 9)], yaw: 8, height: 1.6, fov: 44, move: 'push' }, { tag: 'he breaks his own elevator' });
S(L(17), 'stairs', { pos: [0, 13, 7], look: [0, 10, -20], pos2: [0, 13, 5], fov: 50 }, { tag: 'every Sunday they walk him down' });
S(W(17, 'grow') - .05, 'st', { fit: ['B', A3('st', 3, 6, -16, 14, 12)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'all our houses grow' });
S(L(18), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(0, 'bigger') - .05, 'poof', { db: -9 });
cue(W(1, 'boom') - .05, 'poof', { db: -7 });
cue(L(3) + .4, 'tap', { db: -13 });
cue(W(5, 'hated'), 'cloth', { db: -12 });
for (let i = 0; i < 3; i++) cue(L(6) + .3 + i * 1.4, 'whoosh', { db: -13, dur: .5 });
for (let i = 0; i < 3; i++) cue(W(7, 'pumped') + i * .6, 'tap', { db: -11 });
cue(W(7, 'happy'), 'ding', { db: -12 });
cue(L(8) + .15, 'poof', { db: -9 }); cue(W(8, 'clouds') - .2, 'wind', { db: -12 });
cue(W(9, 'air') - .1, 'whoosh', { db: -10, dur: .5 });
cue(W(11, 'broke'), 'thud', { db: -9 });
cue(W(13, 'idea'), 'ding', { db: -8 });
cue(W(15, 'helper') + .1, 'poof', { db: -10 }); cue(W(15, 'two') - .05, 'poof', { db: -7 });
cue(W(16, 'breaks'), 'tap', { db: -8 });
cue(W(17, 'grow') - .05, 'poof', { db: -8 });
