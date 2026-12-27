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
const { cue, house } = window.BT;
const dark = plastic('#1b1c22', { rough: .4 }), red = plastic('#e0262a', { rough: .35 });
function bar(g, a, b, r, m) { const A0 = new THREE.Vector3(...a), B0 = new THREE.Vector3(...b), d = B0.clone().sub(A0); const c = cyl(g, m, 0, 0, 0, r, d.length(), { seg: 8 }); c.position.copy(A0).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; }
function bike(set, x, z) {
  const g = group(sets[set], x, .4, z);
  for (const wx of [-1.7, 1.7]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.2, .17, 10, 32), dark); t.position.set(wx, 1.35, 0); t.castShadow = true; g.add(t); for (let i = 0; i < 4; i++) bar(g, [wx + Math.cos(i * PI / 4) * 1.1, 1.35 + Math.sin(i * PI / 4) * 1.1, 0], [wx - Math.cos(i * PI / 4) * 1.1, 1.35 - Math.sin(i * PI / 4) * 1.1, 0], .03, white); }
  const P = { rear: [-1.7, 1.35, 0], crank: [-.1, 1.2, 0], seat: [-.7, 2.8, 0], head: [1.1, 2.75, 0], front: [1.7, 1.35, 0] };
  for (const [a, b] of [['rear', 'crank'], ['crank', 'seat'], ['seat', 'head'], ['head', 'crank'], ['rear', 'seat'], ['head', 'front']]) bar(g, P[a], P[b], .14, red);
  box(g, dark, -.75, 3.02, 0, .9, .22, .4); bar(g, P.head, [1.0, 3.4, 0], .1, red); box(g, dark, 1.0, 3.45, 0, .25, .2, 1.3);
  return g;
}
function school(set) {
  const s = sets[set], brick = plastic('#c9553f', { rough: .85 });
  box(s, brick, 0, 7, -30, 36, 14, 4); box(s, white, 0, 14.3, -30, 37, .6, 4.6);
  for (const x of [-13, -7, 7, 13]) for (const y of [4, 10]) box(s, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 }), x, y, -27.9, 3, 3, .2, { cast: false });
  box(s, plastic('#3a2a20'), 0, 3, -27.9, 3.6, 6, .3);
  const g = board(s, 'SCHOOL', 8, 2.2, { bg: '#fff6e0', ink: '#b8322a' }); g.position.set(0, 10.6, -27.7); return g;
}
// a pond: stone rim, water, reeds, a lily pad
const PX = 9, PZ = -12, PR = 5.5;
function pond(set) {
  const s = sets[set]; cyl(s, plastic('#8d877f', { rough: .9 }), PX, .15, PZ, PR + .6, .3, { seg: 40, cast: false });
  cyl(s, plastic('#3aa0d8', { rough: .1, emissive: '#1a70a0', ei: .25 }), PX, .32, PZ, PR, .06, { seg: 40, cast: false });
  for (let i = 0; i < 9; i++) { const a = i * .7 + 2.2; cyl(s, plastic('#3f8a3a'), PX + Math.cos(a) * (PR - .3), 1.0, PZ + Math.sin(a) * (PR - .3) - 1.5 * (Math.sin(a) > 0 ? 0 : 0), .08, 1.6 + (i % 3) * .3, { seg: 6 }); }
  cyl(s, plastic('#4fae4a'), PX - 2.6, .37, PZ - 2, .9, .04, { seg: 16, cast: false });
}
function duckOn(parent, x, y, z, k = 1) { const g = group(parent, x, y, z); g.scale.setScalar(k); const yel = plastic('#ffd21e', { rough: .4 });
  sph(g, yel, 0, 0, 0, .45, { seg: 14, s: [1.3, .8, 1] }); sph(g, yel, .35, .45, 0, .28, { seg: 12 }); box(g, plastic('#f28a1a'), .68, .42, 0, .28, .1, .22);
  for (const s of [-1, 1]) sph(g, plastic('#111'), .5, .55, s * .16, .05, { seg: 6, cast: false }); return g; }
// memory pictures for the thought clouds (drawn in 2D, blocky like the people)
const SK = { me: '#c68a5e', max: '#f1c6a0', sam: '#d9a072' };
function kid(c, x, y, s, skin, shirt, hair, o = {}) {
  c.fillStyle = shirt; c.fillRect(x - s * .5, y + s * .55, s, s * .9);
  c.fillStyle = skin; c.beginPath(); c.roundRect(x - s * .36, y - s * .2, s * .72, s * .72, s * .14); c.fill();
  c.fillStyle = hair; c.fillRect(x - s * .4, y - s * .28, s * .8, s * .2);
  c.fillStyle = '#1f1a17'; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * .14, y + s * .1, s * .045, 0, 2 * PI); c.fill(); }
  c.strokeStyle = '#1f1a17'; c.lineWidth = s * .04; c.beginPath();
  if (o.mouth === 'o') { c.ellipse(x, y + s * .3, s * .07, s * .09, 0, 0, 2 * PI); c.fillStyle = '#1f1a17'; c.fill(); } else { c.arc(x, y + s * .22, s * .1, .2, PI - .2); c.stroke(); }
  if (o.glasses) { c.lineWidth = s * .03; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * .14, y + s * .1, s * .09, 0, 2 * PI); c.stroke(); } }
}
const water = (c, w, h) => { c.fillStyle = '#3aa0d8'; c.beginPath(); c.ellipse(w / 2, h * .72, w * .38, h * .14, 0, 0, 2 * PI); c.fill(); c.fillStyle = '#ffffff';
  for (const [x, y, r] of [[.25, .52, 12], [.75, .5, 14], [.2, .62, 8], [.82, .62, 9], [.33, .42, 7], [.68, .4, 8]]) { c.beginPath(); c.arc(w * x, h * y, r, 0, 2 * PI); c.fill(); } };
const PICS = {
  pond: (c, w, h) => { water(c, w, h); kid(c, w / 2, h * .4, 70, SK.me, '#f2c230', '#5a3a22', { mouth: 'o' }); c.fillStyle = '#3aa0d8'; c.beginPath(); c.ellipse(w / 2, h * .74, w * .3, h * .07, 0, 0, 2 * PI); c.fill(); },
  mom: (c, w, h) => { kid(c, w * .32, h * .46, 56, SK.max, '#3fae5a', '#c8642a', { glasses: true, mouth: 'o' });
    c.fillStyle = '#2a7a8a'; c.fillRect(w * .62 - 30, h * .3 + 50, 60, 60); kid(c, w * .62, h * .3, 60, '#5e3a26', '#2a7a8a', '#1a120c');
    c.fillStyle = '#d8262a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 44px Poppins'; c.fillText('MOM?', w * .32, h * .2); },
  none: (c, w, h) => { c.fillStyle = '#9aa0ac'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 120px Poppins'; c.fillText('?', w / 2, h * .52); },
  duck: (c, w, h) => { water(c, w, h); kid(c, w / 2, h * .42, 64, SK.sam, '#2f8ad8', '#1a120c', { mouth: 'o' });
    c.fillStyle = '#ffd21e'; c.beginPath(); c.ellipse(w / 2, h * .2, 30, 18, 0, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(w / 2 + 22, h * .12, 13, 0, 2 * PI); c.fill(); c.fillStyle = '#f28a1a'; c.fillRect(w / 2 + 32, h * .11, 14, 7);
    c.fillStyle = '#3aa0d8'; c.beginPath(); c.ellipse(w / 2, h * .76, w * .3, h * .07, 0, 0, 2 * PI); c.fill(); },
  sing: (c, w, h) => { kid(c, w * .45, h * .42, 64, SK.sam, '#2f8ad8', '#1a120c', { mouth: 'o' }); c.fillStyle = '#22232b'; c.fillRect(w * .45 + 34, h * .52, 10, 40); c.beginPath(); c.arc(w * .45 + 39, h * .5, 12, 0, 2 * PI); c.fill();
    c.strokeStyle = '#d8262a'; c.lineWidth = 6; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(w * .66 + i * 12, h * (.3 + k * .14) + (i % 2 ? -12 : 12)); c.stroke(); } },
};
// a thought cloud with a memory picture, popping in over a head in [t0, t1); a sign for the engine's check (kept whole)
const mems = [];
function mem(set, kind, x, y, z, w, t0, t1, ry = 0) {
  const h = w * .8, CW = 400, CH = 320;
  const tex = canvasTex(CW, CH, (c) => {
    c.fillStyle = '#ffffff'; c.strokeStyle = '#22232b'; c.lineWidth = 9;
    const blobs = [[200, 130, 120, 95], [90, 140, 70, 65], [310, 140, 70, 65], [140, 70, 70, 55], [260, 70, 70, 55]];
    for (const p of blobs) { c.beginPath(); c.ellipse(p[0], p[1], p[2], p[3], 0, 0, 2 * PI); c.stroke(); } for (const p of blobs) { c.beginPath(); c.ellipse(p[0], p[1], p[2], p[3], 0, 0, 2 * PI); c.fill(); }
    for (const [x2, y2, r] of [[120, 262, 20], [92, 298, 12]]) { c.beginPath(); c.arc(x2, y2, r, 0, 2 * PI); c.fill(); c.stroke(); }
    c.save(); c.translate(70, 25); PICS[kind](c, 260, 220); c.restore();
  }, { scale: 2 });
  const g = group(sets[set], x, y, z); g.rotation.y = ry;
  const b = box(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4, fog: false }), 0, 0, 0, w, h, .06, { cast: false });
  b.userData.sign = 'memory ' + kind; g.userData.board = b; mems.push({ g, t0, t1 }); const a = anchor(set, x, y, z, w, h); a.rotation.y = ry; return a;
}
// a speech bubble without anchor return (bubble() is above)
// ------------------------------------------------------------ sets
street1(['#f3d98b', '#a9d3e8', '#f2b8b0']);
place('sch'); const schoolSign = school('sch'); pond('sch'); for (const x of [-26, 26]) tree('sch', x, -22);
const HX = -18, HR = 9, HH = 2.6; sph(sets.sch, plastic('#5aa846', { rough: .9 }), HX, 0, PZ, HR, { seg: 32, s: [1, HH / HR, 1] });
const hillY = (x) => HH * Math.sqrt(Math.max(0, 1 - ((x - HX) / HR) ** 2));
interior('cl', '#bfe0b2', '#a07a50'); { const s = sets.cl; box(s, plastic('#2f5a3a'), 0, 8.6, -11.6, 13, 5.2, .2); table('cl', -3.6, -5, 4.6, 2.6); table('cl', 3.6, -5, 4.6, 2.6); windowAt('cl', -10, 7.4, '#d9b24a'); }
place('home'); const samH = house('home', 0, -22, -1, { color: '#bfe0b2', door: '#2f5f8f' }); tree('home', -16, -18); tree('home', 16, -18); fence('home', -40, -9, -10.8); fence('home', 9, 40, -10.8);
interior('room', '#a9c8e8', '#9a6b45'); windowAt('room', 0, 7.4, '#3d5f8f');
function crate(set, x, z, label, w = 4.2, h = 3.4, d = 3) {
  const g = group(sets[set], x, 0, z); box(g, plastic('#c8a070', { rough: .9 }), 0, h / 2, 0, w, h, d); box(g, plastic('#a88050'), 0, h - .1, d / 2 + .02, w, .25, .04, { cast: false });
  const b = board(g, label, w * .82, 1.2, { bg: '#ffffff', ink: '#22232b' }); b.position.set(0, h * .5, d / 2 + .06); return g; }
const boxes = [crate('room', -6, -7, 'BIKE'), crate('room', -.6, -7.6, 'SKATEBOARD', 5, 2.4), crate('room', 4.2, -8, 'GUITAR', 3.4, 5)];
{ const s = sets.room; box(s, plastic('#3d5f8f'), 7.5, .9, -2, 5, 1.2, 8); box(s, white, 7.5, 1.7, -5.2, 4.6, .5, 1.6); }
interior('stage', '#5a2a4a', '#6e4a2e'); const showSign = board(sets.stage, 'SCHOOL SHOW', 9, 2.0, { bg: '#ffd21e', ink: '#6a1f3a' }); showSign.position.set(0, 13.2, -11.5);
{ const s = sets.stage; box(s, plastic('#b07a44'), 0, .75, -7, 22, 1.5, 9); for (const d of [-1, 1]) box(s, plastic('#c81e3a', { rough: .95 }), d * 10, 8, -10.6, 4, 16, 1); box(s, plastic('#c81e3a', { rough: .95 }), 0, 15.2, -10.6, 24, 2.4, 1);
  s.userData.floors.push({ x0: -11, x1: 11, z0: -11.5, z1: -2.5, y: 1.5 }); box(s, plastic('#5a2a4a', { rough: .85 }), 0, 12, 14, 80, 24, .5); for (const x of [-12, 12]) box(s, plastic('#fff0c0', { emissive: '#fff0c0', ei: .5 }), x, 10, 13.6, 2.4, 1.2, .2, { cast: false }); glow(s, 0, 11, -6, 14, '#fff0c0'); }
// ------------------------------------------------------------ props in the story
const myBike = bike('sch', 0, 0); myBike.visible = false;
const board2 = group(sets.st); box(board2, plastic('#e0262a'), 0, .35, 0, 3.2, .16, 1.1); for (const x of [-1.1, 1.1]) for (const z of [-.4, .4]) { const w = cyl(board2, dark, x, .14, z, .16, .14, { seg: 10 }); w.rotation.x = PI / 2; }
const splash = [...Array(12)].map((_, i) => { const g = sph(sets.sch, flat('#ffffff'), 0, 0, 0, .35 + (i % 3) * .12, { seg: 8, cast: false }); g.visible = false; return g; });
// ------------------------------------------------------------ cast
const B = hero();
const max = person('max', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'curly', hairColor: '#c8642a', glasses: true, scale: .84 });
const sam = person('sam', { skin: 'tan', shirt: '#2f8ad8', shirtStyle: 'stripes', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#f4f1ea', hair: 'short', hairColor: '#1a120c', scale: .88 });
const teacher = person('teacher', { skin: 'dark', shirt: '#2a7a8a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2a2a36', shoes: '#111116', hair: 'bun', hairColor: '#1a120c', glasses: true });
const nb1 = person('nb1', { skin: 'light', shirt: '#8a6ad0', shirtStyle: 'dress', pants: '#8a6ad0', hair: 'long', hairColor: '#d9a52a', shoes: '#6b4a2a' });
const nb2 = person('nb2', { skin: 'brown', shirt: '#e8782a', shirtStyle: 'apron', pants: '#2f3a52', hair: 'rim', hairColor: '#8a8a8a', shoes: '#2a2a2e', glasses: true });
const extras = [['ex1', { skin: 'tan', shirt: '#3fae5a', shirtStyle: 'hoodie', hair: 'short', hairColor: '#3a2418', scale: .82 }], ['ex2', { skin: 'light', shirt: '#f47fb0', shirtStyle: 'dress', pants: '#f47fb0', hair: 'long', hairColor: '#5a3a22', scale: .8 }],
  ['ex3', { skin: 'dark', shirt: '#f28a2a', shirtStyle: 'stripes', shirt2: '#fff', hair: 'cap', hairColor: '#2f6fd8', scale: .78 }], ['ex4', { skin: 'warm', shirt: '#d8262a', shirtStyle: 'tee', hair: 'curly', hairColor: '#1a120c', scale: .84 }]]
  .map(([id, l]) => { const a = person(id, { pants: '#2f3a52', shoes: '#f4f1ea', ...l }); act(a, [{ t: 0, do: 'place', set: 'room', at: [0, 60], hidden: true }]); return a; });
const mk = (set, list, raise = false) => list.map((p, i) => clones(set, ['ex1', 'ex2', 'ex3', 'ex4'][i % 4], [p], raise)[0]);
const flashKids = mk('sch', [[2, -6, 30], [5, -4.6, 10], [13, -5, -20], [16, -7.5, -50], [3.2, -8.8, 60]]);           // my class at the pond (memory)
const clKids = mk('cl', [[-7, -2.4, 60], [-7.4, .6, 80], [5.6, -1.6, -70], [6.2, 1.2, -100]]);
const yardKids = mk('sch', [[-8, -4, 20], [-4.6, -2.6, 10], [-1.4, -3.4, 0], [2, -2.4, -10], [-10.6, -6.4, 40], [4.6, -3.6, -20]]);   // kids around Sam (popular)
const pondKids = mk('sch', [[1.6, -14, 80], [4, -18.4, 30], [9, -19.4, 0], [14, -18.4, -30], [16.6, -14, -80], [2, -9, 100]]);
const showKids = mk('stage', [[-8, 1, 180], [-4.8, 1.4, 180], [-1.6, 1, 180], [1.6, 1.4, 180], [4.8, 1, 180], [8, 1.4, 180], [-6.4, 4.4, 180], [-3.2, 4.8, 180], [0, 4.4, 180], [3.2, 4.8, 180], [6.4, 4.4, 180]]);
duckOn(sam.head, 0, .95, 0, .9).visible = false; const samDuck = sam.head.children[sam.head.children.length - 1];
const mic = group(sam.armR.k, 0, -1.05, .1); cyl(mic, dark, 0, 0, 0, .1, .7, { seg: 8 }); sph(mic, plastic('#9aa0ac'), 0, -.45, 0, .22, { seg: 10 }); mic.rotation.x = PI;
// ------------------------------------------------------------ memory clouds
const mPond1 = mem('st', 'pond', -4, 10, -13.6, 5.4, W(1, 'boom') - .05, L(3)), mPond2 = mem('st', 'pond', 6, 10, -13.6, 5.4, W(1, 'boom') + .1, L(3));
const mMom = bubble('cl', 'THANKS, MOM!', -2.6, 7.0, 1.4, 4.6, W(3, 'calling') - .1, L(4));
const mNone = [mem('sch', 'none', -4.6, 7.4, -2.6, 3.0, W(5, 'nothing') - .1, L(6)), mem('sch', 'none', 2, 7.4, -2.4, 3.0, W(5, 'nothing'), L(6)), mem('sch', 'none', -8, 7.4, -4, 3.0, W(5, 'nothing') + .1, L(6))];
const mDuck = [mem('sch', 'duck', 4, 9.4, -18.4, 5.0, W(12, 'remember') - .05, L(13)), mem('sch', 'duck', 14, 9.4, -18.4, 5.0, W(12, 'remember') + .1, L(13))];
const mSing = [mem('stage', 'sing', -1.7, 9.4, 4.8, 3.0, W(14, 'remember') - .05, L(15), PI), mem('stage', 'sing', 1.7, 9.4, 4.8, 3.0, W(14, 'remember') + .1, L(15), PI)];
const laaa = bubble('stage', 'LAAAA!', 3.2, 9.4, -6.4, 4.0, W(14, 'sang'), W(14, 'remember') - .1);
// ------------------------------------------------------------ action
act(B, [...hidden('st', [-12, -8.6], 90, L(0)), { t: L(0), do: 'walk', path: [[12, -8.6]], speed: 4.2 }, { t: W(1, 'boom'), do: 'sad', face: 'worried' },
  put('sch', L(2), [PX, PZ], 0), { t: L(2), do: 'sit', drop: 2.3, face: 'cry', grade: true },
  put('home', L(7), [-8, -12], 60), { t: L(7), do: 'walk', path: [[-4.8, -18.2]], speed: 4, endYaw: 180 },
  put('home', L(9), [-6.2, -16.6], 70), { t: L(9), do: 'gasp', face: 'surprised' }, { t: W(9, 'told'), do: 'idle', face: 'sad' },
  put('sch', L(10), [-7, -8.4], 90), { t: L(10), do: 'walk', path: [[2, -8.4]], speed: 3.2 }, { t: L(11), do: 'idle', face: 'hopeful', yaw: 120 }, { t: W(11, 'straight'), do: 'gasp', face: 'surprised' },
  put('sch', L(12), [0, -5.6], 60), { t: L(12), do: 'laugh', face: 'laugh' },
  put('st', L(16), [0, -8.6], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'you'), do: 'point', face: 'grin' }]);
act(max, [...hidden('cl', [-1.4, 1.4], 160, L(3)), { t: L(3), do: 'talk', face: 'smile' }, { t: W(3, 'mom'), do: 'gasp', face: 'surprised', yaw: 20 }, gone(L(4)),
  put('home', L(7), [-10.4, -12.4], 60), { t: L(7), do: 'walk', path: [[-7.2, -18.6]], speed: 4, endYaw: 180 },
  put('home', L(9), [-8.4, -15.4], 80), { t: L(9), do: 'gasp', face: 'surprised' }, { t: W(9, 'told'), do: 'idle', face: 'sad' },
  put('sch', L(10), [-9.4, -9.4], 90), { t: L(10), do: 'walk', path: [[-2, -9.4]], speed: 3.2 }, { t: L(11), do: 'cheer', face: 'grin', yaw: 60 }, { t: W(11, 'straight'), do: 'gasp', face: 'surprised' },
  put('sch', L(12), [-2.4, -6.8], 70), { t: L(12), do: 'laugh', face: 'laugh' }, gone(L(13))]);
act(teacher, [...hidden('cl', [1.6, -8.2], 0, L(3)), { t: L(3), do: 'idle', face: 'smile' }, { t: W(3, 'mom'), do: 'idle', face: 'surprised' }, gone(L(4))]);
act(nb1, [...hidden('st', [-4, -13.6], 20, L(0)), { t: L(0), do: 'wave', face: 'smile' }, { t: W(1, 'boom'), do: 'laugh', face: 'laugh' }, gone(L(2))]);
act(nb2, [...hidden('st', [6, -13.4], -20, L(0)), { t: L(0), do: 'idle', face: 'smile' }, { t: W(1, 'boom') + .15, do: 'laugh', face: 'laugh' }, gone(L(2))]);
act(sam, [...hidden('sch', [-1, -10], 0, L(4)), { t: L(4), do: 'wave', face: 'hopeful' }, { t: L(5), do: 'idle', face: 'smile' }, { t: L(6), do: 'cheer', face: 'grin' },
  { t: L(7), do: 'walk', path: [[-14, -10]], speed: 6 }, gone(L(7) + 1.6),
  put('room', L(8), [7.5, -2], -60), { t: L(8), do: 'sit', drop: .9, face: 'sad' },
  put('home', L(9), [-2.2, -16.4], -100), { t: L(9), do: 'point', face: 'surprised' }, { t: W(9, 'told'), do: 'talk', face: 'sad' },
  put('sch', L(10), [-6, -6], 90), { t: L(10), do: 'sit', drop: 0, face: 'worried' }, { t: L(11), do: 'sit', drop: 0, face: 'surprised' },
  { t: W(11, 'straight') + .7, do: 'place', at: [PX, PZ], yaw: 0 }, { t: W(11, 'straight') + .7, do: 'sit', drop: 2.3, face: 'surprised' }, { t: L(13), do: 'sit', drop: 2.3, face: 'laugh' },
  put('st', W(13, 'tries') - .1, [-5, -8.6], 50), { t: W(13, 'tries') - .1, do: 'float', face: 'grin' },
  put('stage', L(14), [0, -6.4], 0), { t: L(14), do: 'talk', face: 'grin' }, { t: L(15), do: 'idle', face: 'grin' }, gone(L(16))]);
// ------------------------------------------------------------ frame
const rideT = (tt) => {   // bike position on lines 10-11: [x, y, z, roll]
  if (tt < L(11)) { const u = clamp((tt - L(10)) / (L(11) - L(10)), 0, 1); return [lerp(-6, 3, u), .0, -6, Math.sin(tt * 7) * .18]; }
  const t1 = W(11, 'straight') - .1, u = clamp((tt - L(11)) / (t1 - L(11)), 0, 1), x = lerp(HX, PX - PR - 1, u * u);
  if (tt < t1) return [x, hillY(x), PZ, 0];
  const v = clamp((tt - t1) / .7, 0, 1); return [lerp(PX - PR - 1, PX, v), 4 * 2.4 * v * (1 - v) + lerp(0, -1.4, v), PZ, 0];
};
function tick(tt, s) {
  tickBubbles(tt); for (const m of mems) pop(m.g, tt, m.t0, m.t1);
  crowd(flashKids, tt, L(2), L(3)); crowd(clKids, tt, L(3), L(4)); crowd(yardKids, tt, W(5, 'looked') - .1, L(7)); crowd(pondKids, tt, L(12), L(13)); crowd(showKids, tt, L(14), L(16));
  if (win(tt, L(6), L(7))) yardKids.forEach((g, i) => { g.position.y = Math.max(0, Math.sin(tt * 9 + i)) * .5; });
  samDuck.visible = win(tt, W(11, 'straight') + .7, W(13, 'tries') - .1);
  // the bike ride
  const ride = s.set === 'sch' && win(tt, L(10), W(11, 'straight') + .7);
  myBike.visible = s.set === 'sch' && tt >= L(10) && tt < L(13);
  if (myBike.visible) { const o = sets.sch.position;
    if (ride) { const [x, y, z, roll] = rideT(tt); myBike.position.set(x, y + .4, z); myBike.rotation.set(roll, 0, 0);
      A.sam.root.position.set(o.x + x - .6, y + .4 + 3.0 - 2 * .88 * 1.0 - .1, o.z + z); A.sam.blob.position.set(o.x + x, .03, o.z + z); A.sam.root.rotation.y = PI / 2; }
    else { myBike.position.set(PX + 2.6, -.2, PZ + 1); myBike.rotation.set(.9, .4, .5); } }
  splash.forEach((p, i) => { const t0 = W(11, 'straight') + .55, u = (tt - t0) / .8; p.visible = s.set === 'sch' && u >= 0 && u < 1;
    if (p.visible) { const a = i / 12 * 2 * PI; p.position.set(PX + Math.cos(a) * (1 + u * 3), .5 + 4 * 3 * u * (1 - u), PZ + Math.sin(a) * (1 + u * 3)); } });
  // skateboard
  board2.visible = s.set === 'st' && win(tt, W(13, 'tries') - .1, L(14));
  if (board2.visible) { const o = sets.st.position, x = lerp(-5, 3, easeIO((tt - W(13, 'tries') + .1) / (L(14) - W(13, 'tries') + .1))); board2.position.set(x, .4, -8.6); A.sam.root.position.x = o.x + x; A.sam.root.position.y += .55; A.sam.blob.position.x = o.x + x; }
  // the bow
  if (s.set === 'stage' && tt >= W(15, 'big') - .1) { const k = smooth(0, .35, tt - W(15, 'big') + .1); A.sam.waist.rotation.x = 1.0 * k; A.sam.neck.rotation.x = .3 * k; }
  mic.visible = s.set === 'stage' && tt < W(15, 'big') - .1;
  showSign.visible = s.tag !== 'everyone laughs, Sam bows';
  schoolSign.visible = win(tt, L(4), L(7)) || win(tt, L(2), W(2, 'whole') - .1) || win(tt, L(10), L(11));
  tickFloats(tt, s);
}
const { smooth } = window.BT;
const S = shooter(tick);
const a3 = anchor;
S(0, 'st', { fit: ['B', 'nb1', 'nb2'], yaw: 0, height: 1.4, fov: 40, move: 'push' }, { tag: 'hook: walking past neighbours' });
S(W(1, 'boom') - .05, 'st', { fit: ['B', 'nb1', 'nb2', mPond1, mPond2], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'they remember and laugh' });
S(L(2), 'sch', { fit: ['B', a3('sch', PX, 2, PZ, 12, 3), a3('sch', 9, 2, -6, 16, 3)], yaw: 0, height: 4, fov: 46, move: 'push' }, { grade: 'warm', tag: 'memory: I fell in the pond' });
S(W(2, 'whole') - .1, 'sch', { fit: ['B', a3('sch', PX, 2.6, PZ, 5, 2)], yaw: 0, height: 1.6, fov: 40, move: 'push' }, { grade: 'warm', tag: 'me in the pond' });
S(L(3), 'cl', { fit: ['max', 'teacher', mMom], yaw: 50, height: 1.6, fov: 44, move: 'push' }, { grade: 'warm', tag: 'Max calls the teacher Mom' });
S(L(4), 'sch', { fit: ['sam', schoolSign], yaw: 0, height: 3, fov: 46, move: 'push' }, { tag: 'the new kid Sam' });
S(L(5), 'sch', { fit: ['sam', ...mNone, a3('sch', -4, 2, -3, 12, 3)], yaw: 0, height: 2, fov: 46, move: 'push' }, { tag: 'nothing to remember' });
S(L(6), 'sch', { fit: ['sam', a3('sch', -3, 3, -4, 16, 5)], yaw: 0, height: 4, fov: 46, move: 'push' }, { tag: 'most popular' });
S(L(7), 'home', { fit: ['B', 'max', a3('home', -4.4, 4, -19, 6, 6)], yaw: 25, height: 2, fov: 44, move: 'track' }, { tag: 'following Sam home' });
S(L(8), 'room', { fit: [...boxes, 'sam'], yaw: 0, height: 2, fov: 34, margin: .04, move: 'push' }, { tag: 'boxes never opened' });
S(L(9), 'home', { fit: ['B', 'max', 'sam'], yaw: -5, height: 1.6, fov: 44, move: 'push' }, { tag: 'Sam catches us' });
S(W(9, 'scared') - .1, 'home', { fit: [a3('home', -2.2, 4.4, -16.4, 2.6, 2.6)], yaw: -45, height: .3, fov: 40, move: 'push' }, { tag: 'scared of laughing' });
S(L(10), 'sch', { fit: ['B', 'max', a3('sch', -1.5, 2.6, -6, 12, 5)], yaw: 0, height: 2, fov: 46, move: 'track' }, { tag: 'teaching the bike' });
S(L(11), 'sch', { fit: [a3('sch', -7, 3, PZ, 22, 6)], yaw: 0, height: 2, fov: 44, move: 'push' }, { tag: 'down the hill into the pond' });
S(W(11, 'straight') + .45, 'sch', { fit: [a3('sch', PX, 3, PZ, 12, 6)], yaw: 0, height: 2.4, fov: 44, move: 'push' }, { tag: 'splash' });
S(L(12), 'sch', { fit: ['sam', ...mDuck, a3('sch', 9, 2, -15, 16, 3)], yaw: 0, height: 3, fov: 46, move: 'push' }, { tag: 'they remember the duck' });
S(L(13), 'sch', { on: 'sam', at: 'head', size: 'medium', side: 0, move: 'push', amt: .08, height: .6 }, { tag: 'Sam laughs' });
S(W(13, 'tries') - .1, 'st', { pos: [-5, 4.4, 5], look: [-5, 3.2, -8.6], pos2: [3, 4.4, 5], look2: [3, 3.2, -8.6], fov: 50 }, { tag: 'tries everything: skateboard' });
S(L(14), 'stage', { pos: [0, 8, 12], look: [1, 7, -8], pos2: [0, 8, 11.5], fov: 55 }, { tag: 'singing badly' });
S(W(14, 'remember') - .1, 'stage', { pos: [0, 7.5, -9], look: [0, 6.4, 6], pos2: [0, 7.5, -8], fov: 50 }, { tag: 'they remember the singing' });
S(L(15), 'stage', { pos: [0, 12.5, 13.2], look: [0, 3.2, -6], pos2: [0, 12.2, 12.4], fov: 58 }, { tag: 'everyone laughs, Sam bows' });
S(L(16), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'poof', { db: -9 });
cue(W(2, 'pond') , 'whoosh', { db: -11 });
cue(W(3, 'mom'), 'tap', { db: -12 });
cue(W(5, 'nothing'), 'poof', { db: -12 });
cue(W(9, 'caught'), 'tap', { db: -9 });
cue(W(11, 'straight') + .55, 'whoosh', { db: -7 }); cue(W(11, 'straight') + .65, 'thud', { db: -9 });
cue(W(12, 'remember'), 'poof', { db: -11 });
cue(W(13, 'tries'), 'whoosh', { db: -11 });
cue(W(15, 'bow'), 'cloth', { db: -10 });
