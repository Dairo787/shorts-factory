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
const dark = plastic('#1b1c22'), red = plastic('#e0262a', { rough: .3 });
// a yellow fine ticket ("$10") stuck on a head: list of { m, t0 } so each pops in at its own time
const ticketTex = canvasTex(160, 100, (c, w, h) => { c.fillStyle = '#ffd21e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8322a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  c.fillStyle = '#b8322a'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, ['$10'], w - 30, h - 24, 70, 800); c.fillText('$10', w / 2, h / 2 + 3); }, { scale: 2 });
const ticketMat = new THREE.MeshStandardMaterial({ map: ticketTex, roughness: .7 });
const tickets = [];
function ticket(a, ang, y, t0, t1 = 1e9, s = 1, rz = 0) {
  const r = .645, m = new THREE.Mesh(new THREE.BoxGeometry(.36 * s, .22 * s, .02), ticketMat);
  m.position.set(Math.sin(ang * PI / 180) * r, y, Math.cos(ang * PI / 180) * r); m.rotation.set(0, ang * PI / 180, rz); m.visible = false;
  a.head.add(m); tickets.push({ m, t0, t1, s }); return m;
}
const tickTickets = (tt) => { for (const k of tickets) { const on = win(tt, k.t0, k.t1); k.m.visible = on; if (on) k.m.scale.setScalar(Math.max(.05, backOut(clamp((tt - k.t0) / .2, 0, 1)))); } };
// tall mayor hat, pulled down over the forehead (it hides the tickets)
function tallHat(parent) {
  const g = group(parent, 0, 0, 0), k = plastic('#15161c', { rough: .5 });
  cyl(g, k, 0, .2, 0, 1.0, .1, { seg: 28 }); cyl(g, k, 0, .95, 0, .72, 1.5, { seg: 28 }); cyl(g, red, 0, .4, 0, .735, .22, { seg: 28 });
  return g;
}
// paper note (white with lines)
const noteTex = canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a7fd0'; for (let y = 22; y < h - 10; y += 16) c.fillRect(12, y, w - 24, 4); });
const noteMat = new THREE.MeshStandardMaterial({ map: noteTex, roughness: .8 });
// ------------------------------------------------------------ sets
street1(['#f6efe0', '#c9b6e4', '#bfe0b2']);
const hookSign = sign('st', 'NO GOSSIP\n$10 FINE', -7.2, 3.0, -13.6, 5.4, 2.8, { posts: 2 });
const notesSign = sign('st', 'GOSSIP NOTES\n$50', -7.2, 3.0, -13.6, 5.4, 2.8, { posts: 2, ink: '#1b1c22', bg: '#ffd21e' });
const handSign = sign('st', 'NO HAND SIGNALS\n$50', -7.2, 3.0, -13.6, 5.4, 2.8, { posts: 2, ink: '#1b1c22', bg: '#ffd21e' });
// picnic table on the lawn
{ const s = sets.st; box(s, plastic('#b07a44'), 0, 2.35, -13, 6, .3, 3); for (const dx of [-2.6, 2.6]) box(s, wood, dx, 1.1, -13, .35, 2.2, 2.6); }
const note = box(sets.st, noteMat, 0, 0, 0, .8, .04, .6, { cast: false });
// mayor's office: floor, back wall with a window (Mia's friend peeks in from outside), desk, money-free, a flag
place('off', { ground: false });
{ const s = sets.off, wm = plastic('#7a5a8a', { rough: .85 });
  box(s, plastic('#8a6040', { map: noiseTex('#ffffff', 52, [6, 6], 14), rough: .7 }), 0, -.25, 0, 60, .5, 60, { cast: false });
  // back wall z -12 with a hole at x 3.5 (w 5), y 4.6..9
  box(s, wm, -16.5, 11, -12, 30, 22, .5); box(s, wm, 23.5, 11, -12, 30, 22, .5); box(s, wm, 3.5, 2.3, -12, 10, 4.6, .5); box(s, wm, 3.5, 15.5, -12, 10, 13, .5);
  box(s, white, 3.5, 4.5, -11.6, 5.8, .3, 1.0); box(s, white, 3.5, 9.1, -11.8, 5.8, .3, .4); for (const x of [.65, 6.35]) box(s, white, x, 6.8, -11.8, .3, 4.6, .4);
  box(s, plastic('#64a844', { rough: .9 }), 0, -.3, -40, 120, .5, 50, { cast: false });
  for (const x of [-6, 14]) tree('off', x, -26, 1.3);
  box(s, plastic('#f7f4ee'), 0, .4, -11.6, 60, .8, .2, { cast: false });
  // desk
  box(s, plastic('#6b3f22'), -2.2, 2.4, -4.2, 6.4, .35, 3); box(s, plastic('#5a3420'), -2.2, 1.2, -3.0, 6.2, 2.3, .3);
  for (const dx of [-5.1, .7]) box(s, plastic('#5a3420'), dx, 1.2, -4.2, .3, 2.3, 2.8);
  for (let i = 0; i < 3; i++) box(s, noteMat, -4.2 + i * .9, 2.6, -4.0 + (i % 2) * .4, .8, .04, .6, { cast: false });
  // flag on a pole
  cyl(s, plastic('#c9a43a'), -9, 4.5, -10, .12, 9, { seg: 8 }); box(s, plastic('#2f6fd8'), -7.8, 7.8, -10, 2.2, 1.4, .08);
}
const deskHat = tallHat(sets.off); deskHat.position.set(-4.6, 2.55, -4.6); deskHat.visible = false;
// town fair: stage with bunting, podium, crowd
place('fair');
{ const s = sets.fair;
  box(s, plastic('#b07a44', { map: noiseTex('#ffffff', 41, [4, 1], 0) }), 0, .75, -10, 16, 1.5, 7); s.userData.floors.push({ x0: -8, x1: 8, z0: -13.5, z1: -6.5, y: 1.5 });
  box(s, plastic('#c83a4a'), 0, 6, -13.8, 16, 9, .4);
  for (const x of [-7.8, 7.8]) box(s, white, x, 5.5, -13.4, .5, 11, .5);
  const cols = ['#e0262a', '#f2c230', '#2f6fd8', '#3fae5a'];
  for (let i = 0; i < 14; i++) { const f = box(s, plastic(cols[i % 4]), -7.2 + i * 1.1, 10.4 - Math.sin((i / 13) * PI) * .8, -13.2, .7, .9, .1, { cast: false }); f.rotation.z = PI / 4; }
  box(s, plastic('#3a2a20'), 0, 2.6, -7.6, 2.2, 2.2, 1.4); box(s, plastic('#f2c230'), 0, 3.0, -6.88, 1.6, .5, .05, { cast: false });
  for (const x of [-16, 16]) tree('fair', x, -16, 1.2);
}
const balloon = group(sets.fair); sph(balloon, plastic('#e8261e', { rough: .25 }), 0, 0, 0, 1.1, { seg: 22 }); box(balloon, plastic('#e8261e'), 0, -1.15, 0, .25, .25, .25);
const stringM = box(sets.fair, plastic('#f4f1ea'), 0, 0, 0, .05, 1, .05, { cast: false });
// ------------------------------------------------------------ cast
const me = hero();
const mia = person('mia', { skin: 'light', shirt: '#e85a9a', shirtStyle: 'tee', pants: '#6a3fa8', shoes: '#f4f1ea', hair: 'long', hairColor: '#2a1a12', scale: .86 });
const mayor = person('mayor', { skin: 'tan', shirt: '#2c3a5a', shirtStyle: 'cardigan', shirt2: '#f7f4ee', pants: '#1c1d24', shoes: '#111116', hair: 'none', hairColor: '#8a8a8a', scale: 1.0 });
const tA = person('tA', { skin: 'brown', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'curly', hairColor: '#1a120c', scale: .95 });
const tB = person('tB', { skin: 'light', shirt: '#8a6ad0', shirtStyle: 'dress', pants: '#8a6ad0', shoes: '#2a2a2e', hair: 'bun', hairColor: '#c8642a', scale: .95 });
const tC = person('tC', { skin: 'warm', shirt: '#e8782a', shirtStyle: 'stripes', shirt2: '#f7f4ee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'short', hairColor: '#3b2a20', scale: .75 });
const hat = tallHat(mayor.head);
// crowds: before (listening at the fair) and after (everyone with a ticket, on the street)
const spotsFair = [[-9, -1, 160], [-5.5, .5, 175], [-1.8, 1.6, 180], [2, 1.4, 185], [5.6, .4, 190], [9, -1, 200], [-11, -3.5, 150], [11, -3.5, 210]];
const ids = ['tA', 'tB', 'tC'];
const fairCrowd = spotsFair.map((p, i) => clones('fair', ids[i % 3], [p])[0]);
for (const a of [tA, tB, tC]) for (const [ang, y] of [[-14, .36], [16, .3]]) { const m = ticket(a, ang, y, 0, 1e9, 1.15); m.visible = true; tickets.pop(); }
const spotsSt = [[-5.6, -11.6, 40], [-8.4, -12.8, 50], [5.6, -11.6, -40], [8.4, -12.8, -40], [-11, -14, 30], [11, -14, -30]];
const lateCrowd = spotsSt.map((p, i) => clones('st', ids[i % 3], [p])[0]);
// tickets
ticket(mia, 0, .36, W(1, 'boom'), 1e9, 1.1);
const miaT = [[-28, .28], [26, .4], [-12, .5], [40, .2], [-44, .42], [14, .2], [52, .5], [-56, .25]];
miaT.forEach(([a, y], i) => ticket(mia, a, y, L(2) + .15 + i * .09, 1e9, 1, (i % 3 - 1) * .2));
for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) ticket(mayor, -82 + c * 15 + (r % 2) * 7, .2 + r * .13, W(8, 'hat') - .2, 1e9, 1, ((r * 12 + c) % 5 - 2) * .06);
ticket(me, -6, .36, L(14) + .5, 1e9, 1.1);
// ------------------------------------------------------------ action
const MP = [-1.6, -10.4], MIA = [1.6, -10.4];
act(me, [put('st', 0, MP, 30), { t: 0, do: 'idle', face: 'smile' }, { t: L(1), do: 'look', face: 'surprised', yaw: 60 }, { t: L(2), do: 'shrug', face: 'grin', yaw: 40 },
  { t: L(3), do: 'talk', face: 'determined', yaw: 50 },
  put('st', L(4), [-1.8, -11.0], 70), { t: L(4), do: 'reach', face: 'grin' }, { t: W(4, 'no'), do: 'cheer', face: 'laugh' },
  { t: L(5), do: 'gasp', face: 'worried', yaw: 20 },
  put('st', L(6), MP, 50), { t: L(6), do: 'wave', face: 'grin' }, { t: L(6) + .8, do: 'point', face: 'grin' }, { t: W(6, 'caught'), do: 'gasp', face: 'worried', yaw: 0 },
  put('off', L(8), [3.5, -13.4], 0), { t: L(8), do: 'idle', face: 'surprised', lift: 2.4 }, { t: W(8, 'hat'), do: 'gasp', face: 'surprised', lift: 2.4 },
  put('st', L(11), MP, 40), { t: L(11), do: 'talk', face: 'determined' }, { t: W(11, 'hat'), do: 'point', face: 'grin', yaw: 20 },
  put('fair', L(12), [-6, 3.5], 170), { t: L(12), do: 'idle', face: 'hopeful' }, { t: L(13), do: 'cheer', face: 'laugh' },
  put('st', L(14), MP, 30), { t: L(14), do: 'talk', face: 'laugh' },
  put('st', L(15), [0, -9.4], 0), { t: L(15), do: 'idle', face: 'smile' }, { t: W(15, 'you'), do: 'point', face: 'grin' }]);
act(mia, [put('st', 0, MIA, -30), { t: 0, do: 'idle', face: 'grin' }, { t: L(1), do: 'talk', face: 'grin', yaw: -60 }, { t: W(1, 'boom'), do: 'shrug', face: 'surprised', yaw: -20 },
  { t: L(2), do: 'laugh', face: 'laugh', yaw: 0 }, { t: L(3), do: 'idle', face: 'hopeful', yaw: -50 },
  put('st', L(4), [1.8, -11.0], -70), { t: L(4), do: 'hold', face: 'grin' }, { t: W(4, 'no'), do: 'laugh', face: 'laugh' },
  { t: L(5), do: 'gasp', face: 'worried', yaw: -20 },
  put('st', L(6), MIA, -50), { t: L(6), do: 'point', face: 'grin' }, { t: L(6) + .8, do: 'wave', face: 'laugh' }, { t: W(6, 'caught'), do: 'gasp', face: 'worried', yaw: 0 }, gone(L(7)),
  put('st', L(11), MIA, -40), { t: L(11), do: 'talk', face: 'determined' },
  put('fair', L(12), [3.6, -12.4], -30), { t: L(12), do: 'idle', face: 'determined', yaw: -60 }, { t: W(12, 'sneaked') - .1, do: 'walk', path: [[3.6, -12.4], [1.9, -11.2]], speed: 4 },
  { t: W(12, 'tied') - .1, do: 'reachup', face: 'grin', yaw: -20 }, { t: L(13), do: 'cheer', face: 'laugh', yaw: 0 },
  put('st', L(14), MIA, -30), { t: L(14), do: 'laugh', face: 'laugh' }, gone(L(15))]);
act(mayor, [...hidden('st', [7, -9.6], -90, W(5, 'caught') - .2), { t: W(5, 'caught') - .2, do: 'point', face: 'determined', yaw: -70 }, gone(L(6)),
  put('st', W(6, 'caught') - .2, [6.6, -9.6], -80), { t: W(6, 'caught') - .2, do: 'point', face: 'determined' },
  put('off', L(7), [-1.4, -6.4], 0), { t: L(7), do: 'talk', face: 'smile' }, { t: W(8, 'off') - .3, do: 'tug', face: 'smile' }, { t: W(8, 'hat') + .2, do: 'idle', face: 'grin' },
  { t: L(10), do: 'laugh', face: 'laugh' },
  put('fair', L(12), [0, -9.2], 0), { t: L(12), do: 'talk', face: 'smile' }, { t: L(13) + .5, do: 'idle', face: 'surprised' }, { t: W(13, 'whole') + .3, do: 'shrug', face: 'worried' }, gone(L(14))]);
for (const a of [tA, tB, tC]) act(a, [{ t: 0, do: 'place', set: 'fair', at: [40, 40], yaw: 0, hidden: true }]);
// ------------------------------------------------------------ frame
const signShots = { hook: hookSign, notes: notesSign, hands: handSign };
function tick(tt, s) {
  tickTickets(tt);
  hookSign.visible = s.tag === 'hook'; notesSign.visible = s.tag === 'notes'; handSign.visible = s.tag === 'hands' && tt >= W(6, 'banned');
  if (s.tag === 'hands') handSign.scale.setScalar(Math.max(.05, backOut(clamp((tt - W(6, 'banned')) / .3, 0, 1))));
  // a note passes from hand to hand under the hook of line 4
  const n0 = L(4) + .3, u = ((tt - n0) % 1.4) / 1.0; note.visible = win(tt, n0, L(5)) && u < 1;
  if (note.visible) { const back = Math.floor((tt - n0) / 1.4) % 2; const a = [-1.2, 2.9, -12.2], b = [1.2, 2.9, -12.2]; note.position.set(...hopP(back ? b : a, back ? a : b, u, 1.2)); note.rotation.set(0, u * 4, 0); }
  // the hat: on the head, then on the desk in the office, then lifted by the balloon at the fair
  hat.visible = tt < W(8, 'off') || win(tt, L(12), 1e9); deskHat.visible = win(tt, W(8, 'off'), L(11));
  const tie = W(12, 'tied'), lift = W(13, 'lifted') - .2;
  const up = clamp((tt - lift) / 1.6, 0, 1); hat.position.set(up * .6, easeIO(up) * 7 + up * up * 4, 0);
  if (tt >= L(14)) hat.visible = false;
  balloon.visible = stringM.visible = win(tt, tie, L(14));
  if (balloon.visible) { mayor.head.updateWorldMatrix(true, false); const top = new THREE.Vector3(0, 1.7, 0); hat.localToWorld(top); const o = sets.fair.position; top.x -= o.x; top.z -= o.z;
    const rise = clamp((tt - tie) / .5, 0, 1), bob = Math.sin(tt * 3) * .15; const bp = [top.x + .3, top.y + 1.2 + 2.0 * rise + bob, top.z - .2];
    balloon.position.set(...bp); stringM.position.set((top.x + bp[0]) / 2, (top.y + bp[1] - 1.1) / 2, (top.z + bp[2]) / 2); stringM.scale.y = Math.max(.1, bp[1] - 1.1 - top.y); }
  crowd(fairCrowd, tt, s.set === 'fair' && !/sneaks|balloon/.test(s.tag) ? L(12) - .01 : 1e9, L(14), 0);
  crowd(lateCrowd, tt, s.set === 'st' ? L(14) : 1e9, L(15), .12);
  tickFloats(tt, s);
}
const S = shooter(tick);
const head = (set, x, y, z, w = 3.2, h = 3.2) => anchor(set, x, y, z, w, h);
S(0, 'st', { fit: ['B', 'mia', hookSign], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { tag: 'hook' });
S(L(1), 'st', { fit: ['B', 'mia'], yaw: 0, height: 1.0, fov: 40, move: 'push' }, { tag: 'Mia gossips' });
S(W(1, 'boom') - .1, 'st', { fit: [head('st', MIA[0], 4.4, MIA[1], 3.2, 3.6)], yaw: 0, height: .2, fov: 40, move: 'push' }, { tag: 'ticket on Mia' });
S(L(2), 'st', { fit: ['mia', head('st', MIA[0], 4.2, MIA[1], 4, 5)], yaw: -8, height: .4, fov: 40, move: 'push' }, { tag: 'covered in tickets' });
S(L(3), 'st', { fit: ['B', 'mia'], yaw: 10, height: 1.2, fov: 42, move: 'push' }, { tag: 'a plan' });
S(L(4), 'st', { fit: ['B', 'mia', anchor('st', 0, 2.4, -13, 6, 1)], yaw: 0, height: 3.0, fov: 44, move: 'push' }, { tag: 'paper notes' });
S(W(4, 'no') - .1, 'st', { fit: ['B', 'mia'], yaw: -10, height: 1.0, fov: 40, move: 'push' }, { tag: 'no tickets' });
S(L(5), 'st', { fit: ['B', 'mia', 'mayor'], yaw: -6, height: 1.6, fov: 46, move: 'push' }, { tag: 'the mayor caught us' });
S(W(5, 'sign') - .1, 'st', { fit: [notesSign, 'mayor'], yaw: -10, height: 1.0, fov: 42, move: 'push' }, { tag: 'notes' });
S(L(6), 'st', { fit: ['B', 'mia'], yaw: 0, height: 1.0, fov: 40, move: 'push' }, { tag: 'hand signals' });
S(W(6, 'caught') - .2, 'st', { fit: ['B', 'mia', 'mayor', handSign], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'hands' });
S(L(7), 'off', { fit: ['mayor', anchor('off', -2.2, 2.4, -4.2, 6.4, 1)], yaw: 0, height: 1.4, fov: 42, move: 'push' }, { tag: 'hat even inside' });
S(L(8), 'off', { fit: [anchor('off', -1.4, 4, -6.4, 4, 7.5), anchor('off', 3.5, 6.8, -12, 5.8, 4.8)], yaw: 0, height: 1.2, fov: 44, move: 'push' }, { tag: 'peeking; hat off' });
S(W(9, 'forehead') - .2, 'off', { fit: [head('off', -1.4, 5.0, -6.4, 2.6, 2.6)], yaw: 0, height: .2, fov: 38, move: 'push' }, { tag: 'hundreds of tickets' });
S(L(10), 'off', { fit: ['mayor', head('off', -1.4, 4.9, -6.4, 3.6, 5.4)], yaw: 10, height: .6, fov: 40, move: 'push' }, { tag: 'biggest gossip' });
S(L(11), 'st', { fit: ['B', 'mia'], yaw: 0, height: 1.2, fov: 40, move: 'push' }, { tag: 'decide' });
S(L(12), 'fair', { fit: ['mayor', anchor('fair', 0, 6, -11, 16, 10), anchor('fair', 0, 2.4, 1, 20, 4)], yaw: 0, height: 4, fov: 48, move: 'push' }, { tag: 'town fair speech' });
S(W(12, 'sneaked') - .1, 'fair', { fit: ['mayor', 'mia'], yaw: 30, height: 1.6, fov: 42, move: 'push' }, { tag: 'Mia sneaks' });
S(W(12, 'balloon') - .3, 'fair', { fit: ['mayor', 'mia', anchor('fair', .4, 10.6, -9.6, 3, 4)], yaw: 20, height: 1.4, fov: 44, move: 'push' }, { tag: 'tied a balloon' });
S(L(13), 'fair', { fit: ['mayor', anchor('fair', .4, 14, -9.4, 4, 9)], yaw: 0, height: 1.0, fov: 46, move: 'push' }, { tag: 'hat lifted' });
S(W(13, 'whole') - .1, 'fair', { fit: ['mayor', anchor('fair', 0, 2.4, 1, 20, 4)], yaw: 0, height: 3.2, fov: 46, move: 'push' }, { tag: 'whole town saw' });
S(L(14), 'st', { fit: ['B', 'mia', anchor('st', 0, 2.5, -12.4, 22, 3)], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'everyone has a ticket' });
S(W(14, 'nobody') - .1, 'st', { fit: ['B', 'mia'], yaw: 0, height: .8, fov: 38, move: 'push' }, { tag: 'talking about the forehead' });
S(L(15), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'paper', { db: -6 });
cue(L(2) + .15, 'paper', { db: -11 });
cue(L(4) + .3, 'paper', { db: -12 });
cue(W(5, 'sign'), 'thud', { db: -10 });
cue(W(6, 'banned'), 'thud', { db: -10 });
cue(W(8, 'off'), 'cloth', { db: -10 });
cue(W(12, 'tied'), 'cloth', { db: -11 });
cue(W(13, 'lifted') - .2, 'whoosh', { db: -8 });
cue(L(14) + .2, 'paper', { db: -9 }); cue(L(14) + .5, 'paper', { db: -10 });
