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
const dark = plastic('#1b1c22'), cash = plastic('#4fbf5a'), brass = plastic('#e0a92a', { rough: .3 }), redB = plastic('#e0262a', { rough: .3 });
const notes = (set, n, m = cash) => [...Array(n)].map(() => box(sets[set], m, 0, 0, 0, 1.0, .08, .55, { cast: false }));
const spray = (list, tt, t0, dur, from, to, h, step = .07) => list.forEach((b, i) => { const u = (tt - t0 - i * step) / dur, on = u >= 0 && u < 1; b.visible = on; if (on) { b.position.set(...hopP(from, [to[0] + ((i % 5) - 2) * .3, to[1], to[2] + (i % 3) * .3], u, h)); b.rotation.set(u * 5 + i, i, u * 3); } });
// a sneaker: sole, low toe, high heel collar, laces; toes towards +z
function shoe(parent, col, x = 0, s = 1) {
  const g = group(parent, x, 0, 0); g.scale.setScalar(s); const m = plastic(col, { rough: .4 });
  box(g, white, 0, .08, 0, .62, .16, 1.34); box(g, m, 0, .34, .26, .58, .38, .78); box(g, m, 0, .5, -.34, .58, .7, .64);
  box(g, white, 0, .55, .3, .34, .06, .5, { cast: false }); box(g, white, 0, .3, .66, .5, .12, .04, { cast: false }); return g;
}
function pair(parent, col, s = 1) { const g = group(parent); g.userData.L = shoe(g, col, -.38 * s, s); g.userData.R = shoe(g, col, .38 * s, s); return g; }
// shoes worn on an actor's feet (3D, over the painted socks), hidden when they run away
function wear(a, col) { return [a.legR, a.legL].map((leg) => { const g = group(leg.k, 0, -1.03, .08); g.scale.set(1.8, .56, 1.08); shoe(g, col, 0, 1); return g; }); }
// a running pair: hops from `from` to `to` (set coords) in [t0, t1); each shoe bounces on its own beat
function hop(g, tt, t0, t1, from, to, n = 4, h = .9) {
  const u = clamp((tt - t0) / (t1 - t0), 0, 1); g.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u), lerp(from[2], to[2], u));
  g.rotation.y = u < 1 ? Math.atan2(to[0] - from[0], to[2] - from[2]) : 0;
  const k = u < 1 ? 1 : 0; g.userData.L.position.y = k * Math.abs(Math.sin(u * PI * n)) * h; g.userData.R.position.y = k * Math.abs(Math.sin(u * PI * n + 1.4)) * h;
}
function bell(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z); g.scale.setScalar(s); box(g, dark, 0, .9, -.3, .5, .5, .6); box(g, dark, 0, .9, -.05, 3.2, .3, .3);
  const b = group(g, 0, .7, .2); sph(b, brass, 0, -.25, 0, .72, { seg: 20 }); cyl(b, brass, 0, -.95, 0, .72, 1.3, { r2: 1.3, seg: 24 }); cyl(b, brass, 0, -1.65, 0, 1.3, .16, { r2: 1.38, seg: 24 });
  sph(b, dark, 0, -1.85, .1, .26, { seg: 10 }); g.userData.swing = b; return g;
}
const ringT = [];
const swingBell = (g, tt) => { let a = 0; for (const t0 of ringT) if (tt >= t0 && tt < t0 + 1.4) a = Math.sin((tt - t0) * 34) * .42 * (1 - (tt - t0) / 1.4); g.userData.swing.rotation.z = a; };
function remote(parent, x = 0, y = 0, z = 0, s = 1) { const g = group(parent, x, y, z); g.scale.setScalar(s); box(g, plastic('#d8dce4', { rough: .4 }), 0, 0, 0, .66, 1.3, .28); cyl(g, redB, 0, .2, .16, .25, .16, { seg: 18 }).rotation.x = PI / 2; for (const x2 of [-.15, .15]) box(g, dark, x2, -.32, .15, .18, .14, .04, { cast: false }); return g; }
const inHand = (a, s = 1.1) => { const g = group(a.armR.k, 0, -1.2, .5); remote(g, 0, 0, 0, s); g.rotation.x = PI / 2; return g; };
// ------------------------------------------------------------ school front
place('sch'); const SC = sets.sch;
{ const brick = plastic('#c9553f', { rough: .85 }), glass = plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 }), stone = plastic('#d8d2c4');
  box(SC, walkMat(), 0, .02, -8, 44, .04, 28, { cast: false, uvWorld: 4 });
  box(SC, brick, 0, 8.5, -28, 44, 17, 8); box(SC, white, 0, 17.2, -28, 45, .6, 8.6);
  for (const x of [-17, -11, 11, 17]) for (const y of [5.5, 12]) { box(SC, glass, x, y, -23.9, 3.4, 3.6, .2, { cast: false }); box(SC, white, x, y - 1.95, -23.7, 3.8, .3, .5, { cast: false }); }
  box(SC, stone, 0, .25, -18.75, 14, .5, 1.5); box(SC, stone, 0, .5, -20.25, 14, 1.0, 1.5); box(SC, stone, 0, .75, -22.5, 14, 1.5, 3.0);
  SC.userData.floors.push({ x0: -7, x1: 7, z0: -19.5, z1: -18, y: .5 }, { x0: -7, x1: 7, z0: -21, z1: -19.5, y: 1.0 }, { x0: -7, x1: 7, z0: -24, z1: -21, y: 1.5 });
  box(SC, white, 0, 5.1, -23.85, 7.4, 7.4, .3); box(SC, plastic('#2a2a30'), 0, 4.7, -23.95, 6.4, 6.4, .2, { cast: false });
  tree('sch', -27, -16); tree('sch', 27, -16); tree('sch', -30, -4); }
const doors = [-1, 1].map((sd) => { const p = group(SC, sd * 3.2, 1.5, -23.6); box(p, plastic('#2f6fd8', { rough: .5 }), -sd * 1.6, 3.1, 0, 3.1, 6.2, .3); box(p, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 }), -sd * 1.6, 4.4, .17, 1.6, 1.8, .05, { cast: false }); box(p, brass, -sd * 2.7, 3.0, .25, .2, .7, .2); p.userData.sd = sd; return p; });
const opens = [];   // [t0, t1] the doors stand open
const schoolBell = bell(SC, 0, 10.4, -23.6, 1.15);
const schoolSign = board(SC, 'SCHOOL', 9, 2.2, { bg: '#fff6e0', ink: '#b8322a' }); schoolSign.position.set(0, 14.6, -23.65);
// ------------------------------------------------------------ the principal's office
interior('off', '#cfe0c8', '#9a6b45'); const OF = sets.off;
windowAt('off', 16, 7.6, '#3a6a4a');
const shelfX = -4, rowsY = [1.15, 3.95, 6.75];
{ box(OF, wood, shelfX, 4.2, -11.5, 13.2, 8.4, .3); for (const s of [-1, 1]) box(OF, wood, shelfX + s * 6.5, 4.2, -10.7, .3, 8.4, 1.9); for (const y of rowsY) box(OF, plastic('#a8743e'), shelfX, y - .15, -10.7, 13.2, .3, 1.9, { cast: false }); box(OF, wood, shelfX, 8.4, -10.7, 13.4, .3, 2.0); }
const priceSign = board(OF, 'SHOES\n$10 A PAIR', 6.4, 2.6, { bg: '#ffd21e', ink: '#1b1c22' }); priceSign.position.set(shelfX, 10.2, -11.5);
const slot = (r, i) => [shelfX - 5.4 + i * 1.8, rowsY[r], -10.5];
const COLS = ['#2f6fd8', '#3fae5a', '#8a6ad0', '#e8782a', '#1b1c22', '#e86aa0', '#22a8b8', '#f4f1ea', '#9b2f2a', '#5a7a2a'];
const shelfPairs = [];
for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { if ((r === 1 && (i === 2 || i === 4)) || (r === 2 && i === 3)) continue; const p = pair(OF, COLS[(r * 7 + i * 3) % COLS.length], .8); p.position.set(...slot(r, i)); shelfPairs.push(p); }
// desk with a name namePlate, open underneath
{ box(OF, plastic('#7a4a2a'), 7, 4.2, -5.6, 7.4, .4, 3.2); for (const x of [3.6, 10.4]) for (const z of [-7, -4.2]) box(OF, wood, x, 2.0, z, .4, 4.0, .4); box(OF, wood, 7, 3.4, -7.0, 7.0, 1.2, .2); }
const namePlate = board(OF, 'PRINCIPAL MOSS', 4.0, 1.0, { bg: '#f7f4ee', ink: '#1b1c22', edge: '#8a5a34' }); namePlate.position.set(7, 4.95, -4.4); namePlate.rotation.x = -.15;
const clock = board(OF, '7:55', 4.4, 2.0, { bg: '#1b1c22', ink: '#ff3a2a', edge: '#5a5a66' }); clock.position.set(9.6, 9.4, -11.6);
const bell8 = board(OF, 'BELL AT 8:00', 4.4, 1.2, { bg: '#f7f4ee', ink: '#1b1c22' }); bell8.position.set(9.6, 7.4, -11.6);
const deskRemote = remote(OF, 8.6, 4.6, -5.0, 1.5); deskRemote.rotation.x = -PI / 2 + .2;
const tag10 = board(OF, '$10', 1.6, .8, { bg: '#ffd21e', ink: '#1b1c22' }); tag10.position.set(slot(2, 3)[0], rowsY[2] + 1.0, -9.45);
// ------------------------------------------------------------ cast
const B = hero();
const max = person('max', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'curly', hairColor: '#c8642a', glasses: true, scale: .84 });
const moss = person('moss', { skin: 'dark', shirt: '#6a3fa8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2a2a36', shoes: '#e4e4ea', shoeMark: '#e4e4ea', hair: 'bun', hairColor: '#d0d0d0', glasses: true, scale: 1.0 });
const kid = person('kid', { skin: 'light', shirt: '#2f6fd8', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e4e4ea', shoeMark: '#e4e4ea', hair: 'short', hairColor: '#e0b040', scale: .8 });
const kid2 = person('kid2', { skin: 'brown', shirt: '#e86aa0', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#e4e4ea', shoeMark: '#e4e4ea', hair: 'long', hairColor: '#1a120c', scale: .8 });
const crowdS = [...clones('sch', 'kid', [[-6, -13, 10], [-2.5, -12, -5], [5.5, -13, -10], [9, -14, -20]], true), ...clones('sch', 'kid2', [[-9, -14, 20], [2, -12.5, 0], [7.5, -11.5, -15]], true)];
const crowdO = [...clones('off', 'kid', [[-7.5, -7, 0], [-1, -7.2, -10]], true), ...clones('off', 'kid2', [[-4.5, -7.4, 5], [1.8, -6.8, -15]], true)];
const bShoes = wear(B, '#e0262a'), kidShoes = wear(kid, '#2f6fd8'), mossShoes = wear(moss, '#f2c230');
const mossRemote = inHand(moss, 1.6), maxRemote = inHand(max, 1.5);
// running pairs: [pair, set, t0, t1, from, to]
const runs = [];
const runner = (set, col, t0, t1, from, to, keep = 0, s = .8) => { const g = pair(sets[set], col, s); runs.push({ g, t0, t1, from, to, keep }); return g; };
const sch = (t0, t1, from, to, col) => runner('sch', col, t0, t1, from, to, 0, 1.0);
const DOOR = [-1.2, 1.5, -23.3];
// ------------------------------------------------------------ action
act(B, [...hidden('sch', [0, -15], 0, L(0)), { t: L(0), do: 'idle', face: 'worried', look: [0, 0, -12] }, gone(L(1)),
  put('off', L(3), [-2.6, -6.6], 55), { t: L(3), do: 'sad', face: 'sad' }, { t: W(3, 'money'), do: 'reach', face: 'sad' }, { t: W(3, 'buying'), do: 'shrug', face: 'worried' },
  put('sch', L(4), [1.5, -6], 180), { t: L(4), do: 'run', path: [[4.4, -19.6]], speed: 7.5 }, { t: L(5), do: 'point', face: 'surprised', yaw: -60, look: [1.2, 3, -23.4] },
  put('off', L(6), [1.6, -6.4], 40), { t: L(6), do: 'point', face: 'surprised', look: [9.6, 9.4, -11.6] }, { t: W(6, 'moss'), do: 'idle', face: 'determined', look: [9.6, 7.4, -11.6] },
  put('off', L(7), [5.4, -5.2], 0), sit({ t: L(7), drop: 1.7, face: 'worried' }), sit({ t: L(9), drop: 1.7, face: 'surprised' }), gone(L(11)),
  put('sch', L(13), [-5.2, -15], 15), { t: L(13), do: 'cheer', face: 'grin' },
  put('off', L(14), [-2.6, -6.6], 0), { t: L(14), do: 'reach', face: 'hopeful' }, { t: W(14, 'took'), do: 'cheer', face: 'laugh' },
  put('sch', L(15), [-1.2, -9], 180), { t: L(15), do: 'walk', path: [[-0.9, -22.6]], speed: 4.6 }, gone(W(15, 'door') + .45),
  put('sch', L(16), [0, -12.5], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'you'), do: 'point', face: 'grin' }]);
act(kid, [...hidden('sch', [-5, -11.6], 180, L(1)), { t: L(1), do: 'walk', path: [[-4.6, -19.6]], speed: 5 }, { t: W(1, 'boom'), do: 'point', face: 'surprised', yaw: 60, look: [-1.2, 3, -23.4] },
  put('off', L(2), [-3.0, -6.6], 50), { t: L(2), do: 'idle', face: 'worried' }, { t: W(2, 'sells'), do: 'reach', face: 'worried' }, { t: W(2, 'pair'), do: 'cheer', face: 'grin' }, gone(L(3))]);
act(kid2, [{ t: 0, do: 'place', set: 'off', at: [-30, 30], yaw: 0, hidden: true }]);
act(moss, [...hidden('off', [1.2, -8.4], -50, L(2)), { t: L(2), do: 'reach', face: 'grin' }, { t: W(2, 'sells'), do: 'talk', face: 'grin' },
  { t: L(3), do: 'idle', face: 'grin' }, { t: W(3, 'money'), do: 'reach', face: 'laugh' }, gone(L(4)),
  put('off', L(8), [16, -8.6], -90), { t: L(8), do: 'walk', path: [[8.4, -8.6]], speed: 7, endYaw: 0 }, { t: W(8, 'button') - .1, do: 'hold', face: 'grin' },
  { t: L(9), do: 'laugh', face: 'laugh' }, { t: L(10), do: 'walk', path: [[19, -8.6]], speed: 8, endYaw: -90 }, gone(L(11)),
  put('sch', L(11), [-4.4, -7], 180), { t: L(11), do: 'walk', path: [[-4.4, -19.4]], speed: 4.2 }, { t: W(12, 'shiny') - .05, do: 'point', face: 'surprised', yaw: 60, look: [-1.2, 3, -23.4] },
  put('sch', L(13), [-3.6, -19.6], 30), { t: L(13), do: 'sad', face: 'worried' },
  put('off', L(14), [10.4, -3.0], -50), { t: L(14), do: 'sad', face: 'cry' }, gone(L(15))]);
act(max, [...hidden('off', [8.6, -5.2], 0, L(7)), sit({ t: L(7), drop: 1.7, face: 'determined' }), sit({ t: L(9), drop: 1.7, face: 'surprised' }),
  put('off', L(10), [8.4, -2.6], 165), { t: L(10), do: 'reach', face: 'determined' }, { t: W(10, 'grabbed') + .1, do: 'hold', face: 'grin', yaw: 15 },
  put('sch', L(11), [4.8, -22.4], -30), { t: L(11), do: 'hold', face: 'determined' }, { t: L(12), do: 'laugh', face: 'laugh' },
  put('sch', L(13), [3.6, -22.4], -10), { t: L(13), do: 'cheer', face: 'grin' }, gone(L(14)),
  put('sch', L(15), [4.6, -22.4], -35), { t: L(15), do: 'hold', face: 'smile' }, { t: W(15, 'door'), do: 'cheer', face: 'grin' }, gone(L(16))]);
// shoes on the move
sch(W(1, 'boom'), W(1, 'run'), [-4.6, 1.0, -19.2], DOOR, '#2f6fd8');
const kidPair = runner('off', '#2f6fd8', W(1, 'run'), W(1, 'run') + 1.7, [0, 0, -6], slot(1, 2), W(2, 'pair'));
sch(L(5) + .05, W(5, 'hall'), [4.4, 1.0, -19.2], [1.2, 1.5, -23.3], '#e0262a');
const myPair = runner('off', '#e0262a', W(5, 'hall'), W(5, 'hall') + 1.7, [1, 0, -6], slot(1, 4), W(14, 'took'));
sch(W(12, 'shiny'), W(12, 'ran'), [-4.4, 1.0, -19.0], DOOR, '#f2c230');
runner('off', '#f2c230', W(12, 'ran'), W(12, 'ran') + 1.1, [0.5, 3.2, -8.5], slot(2, 3), 1e9);
for (const r of runs) for (const sh of [r.g.userData.L, r.g.userData.R]) sh.traverse((o) => { if (o.material?.color?.getHexString() === 'f2c230') o.material = plastic('#f2c230', { rough: .12, metal: .3 }); });
ringT.push(W(1, 'bell'), W(4, 'bell'), W(8, 'bell'), L(12), W(15, 'door'));
opens.push([W(15, 'door') - .4, L(16)]);
const kidCash = notes('off', 6), myCash = notes('off', 10);
const say9 = bubble('off', '5 MINUTES\nEARLY!', 10.4, 9.4, -8.6, 4.2, L(9), L(10));
const say13 = bubble('sch', 'SHE RANG\nIT EARLY!', 5.4, 9.6, -22.4, 4.6, W(13, 'told'), L(14));
// ------------------------------------------------------------ frame
const offSigns = [priceSign, namePlate, clock, bell8, tag10];
function tick(tt, s) {
  tickBubbles(tt);
  const show = s.show || [];
  for (const g of offSigns) g.visible = show.includes(g);
  bell8.visible = bell8.visible && tt >= W(6, 'eight') - .1; tag10.visible = tag10.visible && tt >= W(12, 'price') - .05;
  if (tag10.visible) tag10.scale.setScalar(Math.max(.05, backOut(clamp((tt - W(12, 'price') + .05) / .25, 0, 1))));
  schoolSign.visible = show.includes(schoolSign);
  swingBell(schoolBell, tt);
  const open = opens.some(([a, b]) => win(tt, a, b));
  for (const d of doors) d.rotation.y = d.userData.sd * (open ? 1.1 : 0);
  const on = (list, v) => list.forEach((g) => { g.visible = v; });
  on(bShoes, tt < L(3) || win(tt, W(3, 'buying'), L(5) + .05) || tt >= W(14, 'took'));
  on(kidShoes, tt < W(1, 'boom') || tt >= W(2, 'pair'));
  on(mossShoes, tt < W(12, 'shiny'));
  for (const r of runs) { const vis = tt >= r.t0 && (tt < r.t1 || tt < r.keep); r.g.visible = vis; if (vis) hop(r.g, tt, r.t0, r.t1, r.from, r.to); }
  shelfPairs.forEach((p, i) => { p.visible = tt < W(14, 'took') + i * .06; });
  mossRemote.visible = win(tt, L(8), L(10) + .2); deskRemote.visible = win(tt, L(10) + .2, W(10, 'grabbed') + .1); maxRemote.visible = tt >= W(10, 'grabbed') + .1;
  spray(kidCash, tt, W(2, 'sells'), .7, [-.6, 3.0, -6.6], [2.8, 3.2, -8.0], 1.6);
  spray(myCash, tt, W(3, 'money'), .7, [-.8, 3.2, -6.8], [2.8, 3.2, -8.0], 1.6);
  crowd(crowdS, tt, L(13), L(14)); crowd(crowdO, tt, L(14), L(15));
}
const S = shooter(tick);
const path = (x, z0, z1, h = 5) => anchor('sch', x, h / 2, (z0 + z1) / 2, 4, h, Math.abs(z1 - z0));
const floorRun = anchor('off', -2.6, 3, -8.4, 10, 5.6, 4);
S(0, 'sch', { fit: ['B', schoolBell, schoolSign], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { show: [schoolSign], tag: 'hook: B in sneakers at school' });
S(L(1), 'sch', { fit: ['kid', schoolBell, schoolSign, path(-4.8, -12, -20)], yaw: 8, height: 3, fov: 46, move: 'push' }, { show: [schoolSign], tag: 'after the bell' });
S(W(1, 'boom') - .05, 'sch', { fit: ['kid', anchor('sch', -2.8, 3.6, -21.4, 7, 5.6)], yaw: 0, height: 2.6, fov: 42, move: 'push' }, { tag: 'boom: shoes run off' });
S(W(1, 'run') - .03, 'off', { fit: [floorRun], yaw: -10, height: 1.6, fov: 44, move: 'push' }, { tag: "to the principal's office" });
S(L(2), 'off', { fit: ['moss', 'kid', priceSign], yaw: 0, height: 2.4, fov: 46, move: 'push' }, { show: [priceSign], tag: 'shelf, ten dollars' });
S(L(3), 'off', { fit: ['B', 'moss'], yaw: 10, height: 1.4, fov: 42, move: 'push' }, { tag: 'my money' });
S(L(4), 'sch', { fit: [schoolBell, schoolSign, path(4, -9, -20)], yaw: -10, height: 3.4, fov: 46, move: 'push' }, { show: [schoolSign], tag: 'running up the steps' });
S(L(5), 'sch', { fit: ['B', anchor('sch', 2.6, 3.6, -21.4, 7, 5.6)], yaw: 0, height: 2.6, fov: 42, move: 'push' }, { tag: 'my sneakers jump off' });
S(W(5, 'hall') - .03, 'off', { fit: [floorRun], yaw: 10, height: 1.6, fov: 44, move: 'push' }, { tag: 'down the hall to her office' });
S(L(6), 'off', { fit: ['B', clock, bell8], yaw: -20, height: 1.6, fov: 44, move: 'push' }, { show: [clock, bell8], tag: 'the clock 7:55' });
S(L(7), 'off', { fit: ['B', 'max', namePlate, anchor('off', 7, 2.2, -5.6, 7.6, 4.4)], yaw: 0, height: 2.8, fov: 44, move: 'push' }, { show: [namePlate], tag: 'hiding under her desk' });
S(L(8), 'off', { fit: ['moss', 'B', 'max', clock, anchor('off', 7, 2.2, -5.6, 7.6, 4.4)], yaw: -6, height: 2.2, fov: 50, move: 'push' }, { show: [clock], tag: 'Moss comes in' });
S(W(8, 'button') - .1, 'off', { fit: [anchor('off', 8.4, 5.2, -8.2, 3.6, 4.4)], yaw: 0, height: 3.0, fov: 40, move: 'push' }, { tag: 'the remote' });
S(W(8, 'school') - .05, 'sch', { fit: [schoolBell, schoolSign, anchor('sch', 0, 7, -23.4, 9, 2)], yaw: 0, height: -.6, fov: 42, move: 'push' }, { show: [schoolSign], tag: 'the school bell rings' });
S(L(9), 'off', { fit: ['moss', say9, anchor('off', 7, 2.2, -5.6, 7.6, 4.4)], yaw: -8, height: 2.4, fov: 46, move: 'push' }, { tag: 'five minutes early' });
S(L(10), 'off', { fit: ['max', anchor('off', 8.6, 3.4, -4.4, 6, 4)], yaw: 12, height: 2.4, fov: 44, move: 'push' }, { tag: 'Max grabs the remote' });
S(L(11), 'sch', { fit: ['max', anchor('sch', 4.6, 3.6, -22.2, 4, 5)], yaw: -12, height: 1.2, fov: 42, move: 'push' }, { tag: 'Max with the remote' });
S(W(11, 'while') - .05, 'sch', { fit: ['moss', 'max', schoolBell, schoolSign, path(-1, -9, -20)], yaw: 0, height: 3.4, fov: 48, move: 'push' }, { show: [schoolSign], tag: 'Moss on the steps' });
S(L(12), 'sch', { fit: [schoolBell, 'moss', 'max'], yaw: 0, height: 1.2, fov: 44, move: 'push' }, { tag: 'the bell rang' });
S(W(12, 'shiny') - .05, 'sch', { fit: ['moss', anchor('sch', -2.8, 3.6, -21.4, 7, 5.6)], yaw: 0, height: 2.6, fov: 42, move: 'push' }, { tag: 'gold shoes jump off' });
S(W(12, 'ran') - .03, 'off', { fit: [anchor('off', -0.4, 4, -8.4, 7, 8)], yaw: 10, height: 1.6, fov: 44, move: 'push' }, { tag: 'onto her own shelf' });
S(W(12, 'price') - .1, 'off', { fit: [tag10, anchor('off', slot(2, 3)[0], 7.0, -10.2, 4.4, 2.4)], yaw: 0, height: -.2, fov: 40, move: 'push' }, { show: [tag10], tag: 'ten dollar price tag' });
S(L(13), 'sch', { fit: ['max', 'moss', 'B', say13, anchor('sch', 0, 2, -13.5, 19, 3, 3)], yaw: 0, height: 3.2, fov: 50, move: 'push' }, { tag: 'Max tells the whole school' });
S(L(14), 'off', { fit: ['B', tag10, anchor('off', shelfX, 4.0, -8.4, 13.4, 8)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { show: [tag10], tag: 'kids take their shoes back' });
S(L(15), 'sch', { fit: ['max', 'B', schoolBell, schoolSign, path(-1, -9, -22)], yaw: 0, height: 3.4, fov: 48, move: 'push' }, { show: [schoolSign], tag: 'Max keeps the remote' });
S(W(15, 'until') - .05, 'sch', { fit: ['max', schoolBell, anchor('sch', 0, 3.6, -22, 10, 5)], yaw: -6, height: 1.6, fov: 44, move: 'push' }, { tag: 'when I walk in the door' });
S(L(16), 'sch', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
const bellCue = (t, db = -7) => cue(t, 'ding', { db, rate: .55 });
bellCue(W(1, 'bell')); cue(W(1, 'boom'), 'poof', { db: -8 }); cue(W(1, 'run') + .2, 'tap', { db: -13 });
cue(W(2, 'sells'), 'coins', { db: -9 }); cue(W(3, 'money'), 'coins', { db: -10 });
bellCue(W(4, 'bell'), -6); cue(L(5) + .05, 'poof', { db: -8 }); cue(W(5, 'hall') + .2, 'tap', { db: -13 });
cue(W(8, 'button'), 'tap', { db: -9 }); bellCue(W(8, 'bell'), -7);
cue(W(10, 'grabbed'), 'cloth', { db: -12 }); cue(W(11, 'pressed'), 'tap', { db: -10 });
bellCue(L(12), -6); cue(W(12, 'shiny'), 'poof', { db: -8 }); cue(W(12, 'price'), 'paper', { db: -10 });
cue(W(14, 'took'), 'cloth', { db: -11 }); cue(W(15, 'presses'), 'tap', { db: -11 }); bellCue(W(15, 'door'), -8);
