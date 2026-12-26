const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, walkMat, clamp, lerp, easeIO } = window.BT;
// a word the voice gave almost no time would never show: start it a little early (display only, words.json unchanged)
window.DATA.words.forEach((w, i, ws) => { const nx = ws[i + 1], end = nx ? Math.min(nx.s, w.e + .35) : w.e + .4;
  if (end - w.s < .07) w.s = Math.min(w.s, Math.max(i ? ws[i - 1].s + .1 : 0, end - .12)); });   // only ever earlier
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
const dark = plastic('#1b1c22'), redB = plastic('#e0262a', { rough: .3 }), card = plastic('#c08f52', { rough: .95 });
// wall CCTV camera: arm, white body, black lens looking down into the room, red recording light
function cctv(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z); g.scale.setScalar(s); box(g, dark, 0, .6, .2, .35, 1.0, .35);
  const h = group(g, 0, 0, .9); h.rotation.x = .35; box(h, white, 0, 0, 0, 1.3, 1.1, 2.0); box(h, dark, 0, .62, .2, 1.45, .14, 2.3);
  cyl(h, dark, 0, 0, 1.15, .48, .4, { seg: 24 }).rotation.x = PI / 2; sph(h, plastic('#4aa8ff', { rough: .1 }), 0, 0, 1.34, .2);
  const led = sph(h, plastic('#ff2a2a', { emissive: '#ff2a2a', ei: 1.4 }), .46, .34, 1.02, .14, { cast: false }); g.userData.led = led; return g;
}
// a cardboard copy of an actor: the same figure pressed flat on a brown cut-out, with a painted face that never blinks
function standee(set, id, face = 'smile') {
  const a = A[id], w = group(sets[set]), k = a.root.scale.x;
  const f = a.root.clone(true), m = new THREE.MeshStandardMaterial({ map: a.faceTex(face, false), roughness: .8 });
  f.traverse((o) => { if (o.geometry?.type === 'LatheGeometry') o.material = m; });
  f.visible = true; f.position.set(0, 0, 0); f.rotation.set(0, 0, 0); f.scale.set(k, k, k * .12); w.add(f);
  const b = group(w, 0, 0, -.2); b.scale.setScalar(k);
  box(b, card, 0, 1.0, 0, 2.5, 2.2, .14); box(b, card, 0, 3.05, 0, 4.5, 2.4, .14); box(b, card, 0, 4.9, 0, 2.0, 1.9, .14);
  const leg = box(b, card, 0, 1.3, -.8, .7, 2.8, .12); leg.rotation.x = .5; w.visible = false; return w;
}
function chair(parent, x, z, col = '#2f6fd8') {
  const g = group(parent, x, 0, z), m = plastic(col, { rough: .6 });
  box(g, m, 0, 1.25, 0, 2.1, .25, 1.7); box(g, m, 0, 2.5, -.95, 2.1, 2.2, .2);
  for (const dx of [-.9, .9]) for (const dz of [-.7, .7]) box(g, dark, dx, .6, dz, .18, 1.2, .18); return g;
}
function desk(parent, x, z) {
  const g = group(parent, x, 0, z); box(g, plastic('#d9a35a'), 0, 2.2, 0, 4.2, .25, 2.0);
  box(g, plastic('#b07a44'), 0, 1.45, .9, 4.0, 1.3, .12); for (const dx of [-1.9, 1.9]) for (const dz of [-.8, .8]) box(g, dark, dx, 1.05, dz, .2, 2.1, .2);
  box(g, white, -.9, 2.36, 0, 1.0, .05, 1.3, { cast: false }); box(g, redB, .9, 2.45, 0, 1.0, .25, .7); return g;
}
function goal(parent, x, z) {
  const g = group(parent, x, 0, z), m = plastic('#f7f4ee');
  for (const s of [-1, 1]) { box(g, m, s * 5, 2.6, 0, .35, 5.2, .35); box(g, m, s * 5, 2.6, -2, .2, 5.2, .2); box(g, m, s * 5, 5.1, -1, .2, .2, 2); }
  box(g, m, 0, 5.2, 0, 10.35, .35, .35);
  const net = plastic('#cfd6de', { transparent: true, opacity: .8 });
  for (let i = -4.5; i <= 4.5; i += .9) box(g, net, i, 2.6, -2, .07, 5.2, .07, { cast: false });
  for (let j = .7; j < 5.2; j += .8) box(g, net, 0, j, -2, 10, .07, .07, { cast: false });
  return g;
}
function handPhone(a) { const g = group(a.armR.k, 0, -1.15, .45); box(g, dark, 0, 0, 0, .8, 1.4, .16); box(g, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .9 }), 0, 0, -.1, .66, 1.2, .04, { cast: false }); g.rotation.x = PI / 2 - .5; return g; }
// ------------------------------------------------------------ classroom
interior('cls', '#f3d98b', '#a9774a'); const CL = sets.cls;
const chalk = board(CL, 'MATH\n2 + 2 = 4', 9, 4.2, { bg: '#1f5a3a', ink: '#f7f4ee', edge: '#8a5a34' }); chalk.position.set(-4.6, 8.6, -11.55);
const camC = cctv(CL, 5.4, 8.6, -11.6, 1.25);
const liveC = board(CL, 'LIVE', 2.6, 1.1, { bg: '#d8262a', ink: '#ffffff' }); liveC.position.set(5.4, 11.4, -11.55);
chair(CL, 1.2, -4); desk(CL, 1.2, -2.2);
chair(CL, -5.2, -5.4, '#3fae5a'); desk(CL, -5.2, -3.6); chair(CL, 7.4, -5.4, '#e8782a'); desk(CL, 7.4, -3.6);
windowAt('cls', 13.5, 6.6, '#3a6a4a');
// ------------------------------------------------------------ home: Mom's living room
interior('home', '#c9b6e4', '#9a6b45'); const HM = sets.home;
windowAt('home', -12, 7.2, '#c83a4a'); couch(HM, 0, -6, '#4a7fd0', 11);
{ box(HM, wood, 10.5, 1.6, -9, 4, 3.2, 2); cyl(HM, plastic('#c8742a'), 10.5, 3.7, -9, .5, 1.0); sph(HM, plastic('#3fae5a'), 10.5, 5.0, -9, 1.0); }
const famPhoto = board(HM, 'WE LOVE\nOUR KID', 4.4, 2.4, { bg: '#fff6e0', ink: '#6a3fa8', edge: '#8a5a34' }); famPhoto.position.set(0, 9.0, -11.55);
// ------------------------------------------------------------ playground
place('fld'); const FD = sets.fld;
{ const brick = plastic('#c9553f', { rough: .85 }), glass = plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 });
  box(FD, brick, 0, 6.5, -20, 60, 13, 3); box(FD, white, 0, 13.2, -20, 61, .5, 3.4);
  for (const x of [-22, -14, 14, 22]) { box(FD, glass, x, 6, -18.4, 4, 4.4, .2, { cast: false }); box(FD, white, x, 3.6, -18.2, 4.4, .3, .5, { cast: false }); }
  box(FD, walkMat(), 0, .03, 0, 30, .05, 26, { cast: false, uvWorld: 4 });
  goal(FD, 0, -10); tree('fld', -20, -6); tree('fld', 20, -6); }
const day2 = board(FD, 'DAY 2', 5, 2, { bg: '#ffd21e', ink: '#1b1c22' }); day2.position.set(-5, 9.2, -18.3);
const day3 = board(FD, 'DAY 3', 5, 2, { bg: '#ffd21e', ink: '#1b1c22' }); day3.position.set(5, 9.2, -18.3);
const ball = soccer(FD, .9);
// ------------------------------------------------------------ the principal's office
interior('off', '#cfe0c8', '#9a6b45'); const OF = sets.off;
windowAt('off', -13, 7.4, '#3a6a4a');
const nameP = board(OF, 'PRINCIPAL', 4.4, 1.1, { bg: '#f7f4ee', ink: '#1b1c22', edge: '#8a5a34' }); nameP.position.set(-4.5, 9.4, -11.4);
{ box(OF, plastic('#7a4a2a'), -3, 2.5, -3.8, 7, .3, 2.6); box(OF, wood, -3, 1.2, -2.75, 6.8, 2.3, .2);
  box(OF, dark, 5, 7, -11.4, 9.4, 6, .4); box(OF, plastic('#3a4a66', { emissive: '#2a3a56', ei: .5 }), 5, 7, -11.15, 8.8, 5.4, .1, { cast: false });
  for (const [dx, dy] of [[-2.2, 1.3], [2.2, 1.3], [-2.2, -1.3], [2.2, -1.3]]) { box(OF, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .5 }), 5 + dx, 7 + dy, -11.05, 3.8, 2.2, .06, { cast: false }); sph(OF, plastic('#c68a5e'), 5 + dx, 7 + dy - .1, -11.0, .42); box(OF, plastic('#3d7cc9'), 5 + dx, 7 + dy - .75, -11.0, 1.1, .5, .1, { cast: false }); } }
const tcam = board(OF, 'TEACHER CAMERAS', 8, 1.3, { bg: '#d8262a', ink: '#ffffff' }); tcam.position.set(5, 11.0, -11.3);
// ------------------------------------------------------------ the street (Mom drives over)
street1(); const momCar = car('st', -30, -2.6, '#6a3fa8', 90);
const schoolAhead = board(sets.st, 'SCHOOL', 6, 2, { bg: '#fff6e0', ink: '#b8322a' }); schoolAhead.position.set(3, 9.5, -12);
{ for (const dx of [-2.6, 2.6]) box(sets.st, wood, 3 + dx, 4.3, -12.1, .35, 8.8, .3); }
// ------------------------------------------------------------ cast
const B = hero();
const mom = person('mom', { skin: '#c68a5e', shirt: '#e86aa0', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'long', hairColor: '#4a2a1a', scale: 1.0 });
const gran = person('gran', { skin: '#c68a5e', shirt: '#22a8b8', shirtStyle: 'dress', pants: '#22a8b8', shoes: '#6a4a3a', hair: 'curly', hairColor: '#a9a49c', glasses: true, scale: .94 });
const bell = person('bell', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'stripes', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'short', hairColor: '#8a3a1a', glasses: true, scale: 1.05 });
const princ = person('princ', { skin: 'dark', shirt: '#b8323a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2a2a36', shoes: '#1b1b1f', hair: 'rim', hairColor: '#3b2a20', glasses: true, scale: 1.02 });
const kid = person('kid', { skin: 'light', shirt: '#2f6fd8', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e4e4ea', hair: 'long', hairColor: '#e0b040', scale: .8 });
const kid2 = person('kid2', { skin: 'brown', shirt: '#e8782a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#e4e4ea', hair: 'curly', hairColor: '#1a120c', scale: .8 });
const momPhone = handPhone(mom), granPhone = handPhone(gran), princPhone = handPhone(princ);
const myCard = standee('cls', 'B'), bellCard = standee('cls', 'bell');
// ------------------------------------------------------------ action
const SEAT = [1.2, -4], blinkFrom = (t0, t1, face = 'smile') => { const out = []; for (let t = t0; t < t1 - .25; t += .9) out.push(sit({ t, face }), sit({ t: t + .55, face: 'sleep' })); return out; };
act(B, [...hidden('cls', SEAT, 0, L(0)), sit({ t: L(0), face: 'smile' }), sit({ t: L(1), face: 'surprised', arms: 'stretch' }), sit({ t: W(1, 'texts') + .5, face: 'worried' }),
  put('cls', L(2), [-4.2, .6], 15), { t: L(2), do: 'sad', face: 'sad' }, { t: W(2, 'cardboard'), do: 'point', face: 'grin', yaw: 55 },
  { t: L(3), do: 'reach', face: 'determined', yaw: 70 }, { t: W(3, 'sneaked') - .1, do: 'walk', path: [[-10, 1]], speed: 8 },
  put('fld', W(3, 'outside'), [-3, -2], 20), { t: W(3, 'outside'), do: 'cheer', face: 'grin' }, gone(L(4)),
  put('fld', L(5), [-2.6, -3], 30), { t: L(5), do: 'reachup', face: 'laugh' }, { t: W(5, 'after'), do: 'cheer', face: 'grin' },
  put('fld', L(6), [-4.2, -2], 70), { t: L(6), do: 'idle', face: 'smile' }, { t: W(6, 'bell'), do: 'gasp', face: 'surprised' }, gone(L(7)),
  put('fld', L(9), [-1.9, -2], 90), { t: L(9), do: 'reach', face: 'grin' }, gone(L(10)),
  put('fld', W(12, 'caught') - .1, [-2.6, -3], 25), { t: W(12, 'caught') - .1, do: 'gasp', face: 'surprised' },
  put('cls', L(13), SEAT, 0), ...blinkFrom(L(13), L(14), 'worried'), put('cls', L(14), SEAT, 0), ...blinkFrom(L(14), window.BT.DUR, 'smile')]);
act(mom, [...hidden('home', [-2.6, -5.6], 15, W(1, 'boom')), sit({ t: W(1, 'boom'), face: 'surprised', arms: 'hold' }), sit({ t: W(1, 'texts'), face: 'determined', arms: 'hold' }),
  sit({ t: L(4), face: 'hopeful', arms: 'hold' }), sit({ t: W(4, 'texted'), face: 'grin', arms: 'hold' }), gone(L(5)),
  put('home', L(10), [-2.6, -5.6], 25), sit({ t: L(10), face: 'grin', arms: 'hold' }), sit({ t: W(11, 'said'), face: 'surprised', arms: 'hold' }),
  put('st', L(12), [8.6, .6], -35), { t: L(12), do: 'point', face: 'determined' },
  put('cls', W(12, 'found') - .1, [-.6, -6.2], 0), { t: W(12, 'found') - .1, do: 'gasp', face: 'surprised' },
  put('fld', W(12, 'caught') - .1, [4.4, -1], -60), { t: W(12, 'caught') - .1, do: 'point', face: 'determined' }, gone(L(13))]);
act(gran, [...hidden('home', [9, -5.4], -80, W(10, 'grandma') - .2), { t: W(10, 'grandma') - .2, do: 'walk', path: [[4.2, -5.6]], speed: 6, endYaw: -15 },
  sit({ t: L(11), face: 'determined', arms: 'hold' }), sit({ t: W(11, 'boy'), face: 'surprised', arms: 'hold' }), gone(L(12)),
  put('home', L(13), [2.4, -5.6], -10), sit({ t: L(13), face: 'determined', arms: 'hold' }), sit({ t: W(13, 'blink'), face: 'smile', arms: 'hold' })]);
act(bell, [...hidden('fld', [2.8, -3], -40, L(6)), { t: L(6), do: 'cheer', face: 'laugh' }, { t: W(6, 'bell') + .2, do: 'gasp', face: 'surprised' }, gone(L(7)),
  put('cls', W(7, 'made') - .1, [-10, -6], 60), { t: W(7, 'made') - .1, do: 'point', face: 'grin' }, gone(L(8)),
  put('fld', L(9), [1.9, -2], -90), { t: L(9), do: 'reach', face: 'grin' }, gone(L(10)),
  put('fld', W(12, 'caught') - .1, [0, -4.4], 15), { t: W(12, 'caught') - .1, do: 'gasp', face: 'worried' }]);
act(princ, [...hidden('off', [-3, -5.6], 25, L(7)), { t: L(7), do: 'point', face: 'determined', yaw: -5 }, gone(L(8))]);
const class2 = (a, x) => act(a, [...hidden('cls', [x, -5.4], 0, L(0)), sit({ t: L(0), face: 'neutral' })]);
class2(kid, -5.2); class2(kid2, 7.4);
// the cardboard copies: [object, from, to, x, y, z, yaw]
const cards = [
  [myCard, W(2, 'cardboard'), L(3), -.8, 0, .6, -.45],
  [myCard, W(3, 'put') + .45, L(5), 1.2, -.15, -3.7, 0], [myCard, W(7, 'principal'), L(9), 1.2, -.15, -3.7, 0],
  [myCard, W(10, 'proud'), W(12, 'found') - .1, 1.2, -.15, -3.7, 0], [myCard, W(12, 'found') - .1, W(12, 'caught') - .1, 2.0, 0, -4.6, -.25],
  [bellCard, W(7, 'cardboard'), L(9), -6.8, 0, -8.6, .2], [bellCard, W(12, 'found') - .1, W(12, 'caught') - .1, -4.6, 0, -5, .3],
];
const slideT = W(3, 'put');
momCar.position.set(-30, 0, -2.6);
window.BT.move(momCar, [[W(12, 'mom') - .3, -22, 0, -2.6], [W(12, 'mom') - .2, 6, 0, -2.6]], Math.max(.8, W(12, 'found') - W(12, 'mom')));
ball.position.set(0, .9, 0);
const kicks = [W(3, 'outside'), W(3, 'ball'), L(5), W(5, 'day'), W(5, 'after'), L(6), W(6, 'playing')];
const say11 = bubble('home', 'HE NEVER\nBLINKS!', 6.6, 9.6, -5.6, 4.6, W(11, 'boy') - .05, L(12));
const shh = bubble('fld', 'DEAL!', 0, 8.6, -2, 3.4, W(9, 'promised'), L(10));
// ------------------------------------------------------------ frame
const clsSigns = [chalk, liveC];
function tick(tt, s) {
  tickBubbles(tt);
  const show = s.show || [];
  for (const g of clsSigns) g.visible = show.includes(g);
  day2.visible = tt >= W(5, 'next') && tt < L(6); day3.visible = tt >= W(5, 'after') && tt < L(6);
  famPhoto.visible = show.includes(famPhoto); nameP.visible = show.includes(nameP); tcam.visible = show.includes(tcam); schoolAhead.visible = show.includes(schoolAhead);
  camC.userData.led.visible = (tt * 1.6) % 1 < .6;
  for (const g of [myCard, bellCard]) g.visible = false;
  for (const [g, a, b, x, y, z, yaw] of cards) { if (!win(tt, a, b)) continue; g.visible = true; g.position.set(x, y, z); g.rotation.set(0, yaw, 0);
    g.scale.setScalar(Math.max(.05, backOut(clamp((tt - a) / .3, 0, 1)))); }
  // carried to the chair while he says "put it in my chair"
  if (win(tt, L(3), slideT + .45)) { const u = easeIO(clamp((tt - slideT) / .45, 0, 1)); myCard.visible = true; myCard.scale.setScalar(1); myCard.position.set(lerp(-.8, 1.2, u), 1.8 * Math.sin(PI * u), lerp(.6, -3.7, u)); myCard.rotation.set(0, lerp(-.45, 0, u), 0); }
  momPhone.visible = !(tt >= W(12, 'found') - .1 && tt < L(13));
  granPhone.visible = tt >= L(11); princPhone.visible = true;
  let k = -1; for (let i = 0; i < kicks.length; i++) if (tt >= kicks[i]) k = i;
  const u = k < 0 ? 1 : clamp((tt - kicks[k]) / .8, 0, 1), from = k % 2 ? [2.4, .9, .6] : [-2.4, .9, .6], to = k % 2 ? [-2.4, .9, .6] : [2.4, .9, .6];
  ball.position.set(...hopP(from, to, u, 4.2)); ball.rotation.set(u * 7, 0, u * 5);
}
const S = shooter(tick);
const deskA = anchor('cls', 1.2, 2.8, -3.2, 5.4, 5.6, 1), camA = anchor('cls', 5.4, 9.4, -10.4, 3.4, 3.6, 1);
const wall = anchor('cls', 0, 4.5, -8, 17, 8.6, 1), court = anchor('fld', 0, 3.6, -5, 10, 7, 3), couchA = anchor('home', 0, 3.6, -5.6, 9, 6, 1);
S(0, 'cls', { fit: ['B', liveC, camA, deskA], yaw: -6, height: 1.4, fov: 46, move: 'push' }, { show: [liveC], tag: 'hook: camera watches B' });
S(W(0, 'live') - .1, 'cls', { fit: [camA, liveC], yaw: -16, height: -1.0, fov: 40, move: 'push' }, { show: [liveC], tag: 'the live camera' });
S(L(1), 'cls', { fit: ['B', deskA], yaw: 4, height: 1.2, fov: 42, move: 'push' }, { tag: 'B yawns' });
S(W(1, 'boom') - .05, 'home', { fit: ['mom', famPhoto, couchA], yaw: 8, height: 1.8, fov: 46, move: 'push' }, { show: [famPhoto], tag: 'Mom sees it' });
phone('p1', '#e86aa0', 'Mom', 'SIT UP!', 'I can see you');
S(W(1, 'texts') - .05, 'p1', ins(27), { tag: 'text: sit up' });
S(L(2), 'cls', { fit: ['B', chalk], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { show: [chalk], tag: 'skip math' });
S(W(2, 'cardboard') - .05, 'cls', { fit: ['B', anchor('cls', -.8, 2.9, .6, 4.4, 5.6)], yaw: 0, height: 1.6, fov: 42, move: 'push' }, { tag: 'cardboard copy' });
S(L(3), 'cls', { fit: ['B', deskA, anchor('cls', -.4, 3.2, -1.4, 6, 6)], yaw: -10, height: 1.8, fov: 44, move: 'push' }, { tag: 'into my chair' });
S(W(3, 'outside') - .03, 'fld', { fit: ['B', court], yaw: 6, height: 1.8, fov: 46, move: 'push' }, { tag: 'playing ball' });
S(L(4), 'home', { fit: ['mom', couchA, famPhoto], yaw: -8, height: 1.8, fov: 46, move: 'push' }, { show: [famPhoto], tag: 'Mom watches' });
S(W(4, 'cardboard') - .1, 'cls', { fit: [deskA, anchor('cls', 1.2, 4.4, -3.7, 3.6, 3.2)], yaw: 0, height: 2.4, fov: 40, move: 'push' }, { tag: 'camera view: cardboard' });
phone('p2', '#e86aa0', 'Mom', 'YOU SIT\nSO STILL!', 'so proud of you');
S(W(4, 'texted') - .05, 'p2', ins(27), { tag: 'text: so still' });
S(L(5), 'fld', { fit: ['B', court, day2, day3], yaw: 0, height: 2.0, fov: 48, move: 'push' }, { tag: 'day two, day three' });
S(L(6), 'fld', { fit: ['B', 'bell', court], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { tag: 'Mr Bell plays ball' });
S(L(7), 'off', { fit: ['princ', tcam, nameP], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { show: [tcam, nameP], tag: 'principal watches teachers' });
S(W(7, 'bell') - .1, 'cls', { fit: [anchor('cls', -7.4, 3.6, -7.8, 7.6, 6.8), chalk], yaw: 8, height: 1.4, fov: 46, move: 'push' }, { show: [chalk], tag: 'Bell makes a copy' });
S(L(8), 'cls', { fit: [chalk, deskA, anchor('cls', -6.8, 3.4, -8.6, 4.6, 6.4)], yaw: 0, height: 2.0, fov: 48, move: 'push' }, { show: [chalk], tag: 'cardboard teaches cardboard' });
S(W(8, 'teaching') + .5, 'cls', { fit: [anchor('cls', -6.8, 4.0, -8.6, 3.6, 4.2)], yaw: 14, height: .6, fov: 36, move: 'push' }, { tag: 'cardboard teacher close' });
S(L(9), 'fld', { fit: ['B', 'bell', shh], yaw: 0, height: 1.0, fov: 42, move: 'push' }, { tag: 'keep the secret' });
S(L(10), 'home', { fit: ['mom', couchA, famPhoto], yaw: 6, height: 1.8, fov: 46, move: 'push' }, { show: [famPhoto], tag: 'Mom so proud' });
S(W(10, 'grandma') - .1, 'home', { fit: ['mom', couchA, anchor('home', 6, 3.4, -5.6, 5, 6)], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'Grandma comes in' });
S(L(11), 'home', { fit: ['gran', anchor('home', 4.2, 3.6, -5.6, 4.4, 4.6)], yaw: -10, height: .8, fov: 38, move: 'push' }, { tag: 'Grandma watches' });
S(W(11, 'said') - .05, 'home', { fit: ['gran', 'mom', say11], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { tag: 'never blinks' });
S(W(11, 'blinked') + .25, 'cls', { fit: [anchor('cls', 1.2, 4.0, -3.7, 2.8, 2.8)], yaw: 0, height: .6, fov: 34, move: 'push' }, { tag: 'cardboard face, no blink' });
S(L(12), 'st', { fit: [schoolAhead, 'mom', anchor('st', 4, 2.6, -2.6, 13, 5, 3)], yaw: 0, height: 2.4, fov: 46, move: 'push' }, { show: [schoolAhead], tag: 'Mom drives to school' });
S(W(12, 'found') - .1, 'cls', { fit: ['mom', anchor('cls', -4.6, 3.4, -5, 4.6, 6.4), anchor('cls', 2.0, 3.4, -4.6, 4.4, 6)], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'two cardboard copies' });
S(W(12, 'caught') - .1, 'fld', { fit: ['B', 'bell', 'mom', court], yaw: 0, height: 2.0, fov: 48, move: 'push' }, { tag: 'caught playing ball' });
S(L(13), 'home', { fit: ['gran', anchor('home', 2.4, 3.6, -5.6, 5, 4.8)], yaw: 8, height: .8, fov: 38, move: 'push' }, { tag: 'Grandma watches all day' });
S(W(13, 'blink') - .1, 'cls', { fit: [anchor('cls', 1.2, 3.9, -3.6, 3.4, 3.6)], yaw: 0, height: .8, fov: 36, move: 'push' }, { tag: 'B has to blink' });
S(W(13, 'so') - .05, 'cls', { fit: ['B', camA, liveC, deskA], yaw: 10, height: 1.4, fov: 46, move: 'push' }, { show: [liveC], tag: 'so she knows it is me' });
S(L(14), 'cls', { on: 'B', at: 'chest', size: 'full', zoom: 1.0, side: 0, move: 'push', amt: .08, height: 1.0, lookY: .3 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(0, 'live'), 'ding', { db: -10, rate: 1.6 });
cue(W(1, 'boom'), 'poof', { db: -10 }); cue(W(1, 'texts'), 'ding', { db: -6 });
cue(W(2, 'cardboard'), 'paper', { db: -7 }); cue(slideT, 'paper', { db: -10 }); cue(slideT + .45, 'thud', { db: -12 });
cue(W(3, 'ball'), 'thud', { db: -9 }); cue(W(4, 'texted'), 'ding', { db: -7 });
cue(L(5), 'thud', { db: -11 }); cue(W(5, 'after'), 'thud', { db: -11 }); cue(W(6, 'playing'), 'thud', { db: -10 });
cue(W(7, 'cardboard'), 'paper', { db: -9 }); cue(W(9, 'promised'), 'tap', { db: -9 });
cue(W(10, 'grandma'), 'tap', { db: -12 }); cue(W(12, 'mom') - .2, 'whoosh', { db: -10 }); cue(W(12, 'found'), 'paper', { db: -8 });
cue(W(12, 'caught'), 'poof', { db: -9 }); cue(W(13, 'blink'), 'tap', { db: -12 });
