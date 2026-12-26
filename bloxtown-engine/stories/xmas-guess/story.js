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
// ------------------------------------------------------------ christmas props (shared xmas-props.js)
// decorated tree with a yellow star; h = height in studs (kid B is about 4.7)
function xmasTree(parent, x, z, h = 8) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const s = h / 8;
  cyl(g, plastic('#6e4a2e'), 0, .5 * s, 0, .5 * s, 1.0 * s, { seg: 10 });
  const green = plastic('#1f7a3a', { rough: .85 });
  [[2.6, 2.0], [2.0, 3.8], [1.4, 5.6]].forEach(([r, y]) => cyl(g, green, 0, y * s + .3 * s, 0, r * s, 2.4 * s, { r2: .25 * s, seg: 14 }));
  const balls = ['#e0262a', '#ffd21e', '#2f6fd8', '#f4f1ea'];
  for (let i = 0; i < 22; i++) { const u = i / 22, a = i * 2.4, y = 1.4 + u * 4.9, r = (2.5 - u * 1.9) * .86; sph(g, plastic(balls[i % 4], { emissive: balls[i % 4], ei: .35, rough: .3 }), Math.sin(a) * r * s, y * s, Math.cos(a) * r * s, .24 * s, { seg: 10 }); }
  const gold = plastic('#ffd21e', { emissive: '#ffc400', ei: .6 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const ray = box(g, gold, Math.sin(a) * .38 * s, 7.6 * s + Math.cos(a) * .38 * s, 0, .26 * s, .8 * s, .26 * s); ray.rotation.z = -a; }
  sph(g, gold, 0, 7.6 * s, 0, .32 * s, { seg: 10 }); glow(g, 0, 7.6 * s, .2, 2.4 * s, '#ffe08a');
  return g;
}

// wrapped present with ribbon and bow; w/h/d in studs. g.userData.lid = lid group (move/rotate it to open).
function present(parent, x, y, z, w = 1.6, h = w * .8, d = w, col = '#d8262a', ribbon = '#ffd21e') {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const m = plastic(col, { rough: .5 }), r = plastic(ribbon, { rough: .35 });
  box(g, m, 0, h * .41, 0, w, h * .82, d);
  box(g, r, 0, h * .41, 0, w * .18, h * .83, d * 1.02, { cast: false }); box(g, r, 0, h * .41, 0, w * 1.02, h * .83, d * .18, { cast: false });
  const lid = new THREE.Group(); lid.position.y = h * .91; g.add(lid);
  box(lid, m, 0, 0, 0, w * 1.08, h * .2, d * 1.08); box(lid, r, 0, .01, 0, w * .2, h * .21, d * 1.1, { cast: false }); box(lid, r, 0, .01, 0, w * 1.1, h * .21, d * .2, { cast: false });
  for (const s of [-1, 1]) { const b = sph(lid, r, s * w * .17, h * .2, 0, w * .16, { seg: 12, s: [1.3, .65, .8] }); b.rotation.z = s * .5; }
  sph(lid, r, 0, h * .16, 0, w * .09, { seg: 10 });
  g.userData.lid = lid; return g;
}

// falling snow. Returns tick(t): call it from the shot's each().
function snowfall(parent, n = 260, w = 50, h = 26, d = 40, y0 = 0) {
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), geo = new THREE.SphereGeometry(.09, 6, 4);
  const fl = [...Array(n)].map((_, i) => { const f = new THREE.Mesh(geo, m); const r = (k) => { const v = Math.sin((i + 1) * (k * 12.9898 + 4.1)) * 43758.5453; return v - Math.floor(v); };
    f.userData = { x: (r(1) - .5) * w, y: r(2) * h, z: (r(3) - .5) * d, v: 1.4 + r(4) * 1.4, p: r(5) * 6.3 }; parent.add(f); return f; });
  return (t) => { for (const f of fl) { const u = f.userData; f.position.set(u.x + Math.sin(t * .9 + u.p) * .35, y0 + (((u.y - t * u.v) % h) + h) % h, u.z); } };
}

// ------------------------------------------------------------ story props
const COLS = [['#d8262a', '#ffd21e'], ['#1f7a3a', '#f4f1ea'], ['#2f6fd8', '#f4f1ea'], ['#8a3fc0', '#ffd21e'], ['#f4f1ea', '#d8262a'], ['#e8782a', '#1f7a3a']];
const snowGround = (set) => box(sets[set], plastic('#f4f7fb', { rough: .9 }), 0, -.3, 0, 500, .66, 500, { cast: false });
// a present that can grow two legs and walk: g.userData = { box, legs, legH }
function walker(set, x, z, w, h, col, ribbon) {
  const g = group(sets[set], x, 0, z); const legH = Math.max(1.6, h * .5);
  const b = present(g, 0, 0, 0, w, h, w * .8, col, ribbon);
  const legs = [-1, 1].map((s) => { const leg = group(g, s * w * .22, legH, 0); box(leg, plastic('#f0b878'), 0, -legH / 2, 0, w * .2, legH, w * .2); box(leg, plastic('#1b1c22', { rough: .3 }), 0, -legH + legH * .11, w * .1, w * .3, legH * .22, w * .44); return leg; });
  g.userData = { box: b, legs, legH, w, h }; return g;
}
// legs pop out at tLegs; from tGo it walks towards `to` for `dur` seconds
function walk(g, tt, tLegs, tGo, from, to, dur) {
  const u = g.userData, k = clamp((tt - tLegs) / .3, 0, 1), k2 = k < 1 ? Math.max(0, backOut(k)) : 1, p = clamp((tt - tGo) / dur, 0, 1);
  u.box.position.y = u.legH * k2; u.legs.forEach((l, i) => { l.visible = k > 0; l.scale.y = Math.max(.02, k2); l.position.y = u.legH * k2; l.rotation.x = p > 0 && p < 1 ? Math.sin(tt * 12 + i * PI) * .6 : 0; });
  g.position.set(lerp(from[0], to[0], p), p > 0 && p < 1 ? Math.abs(Math.sin(tt * 12)) * .15 : 0, lerp(from[1], to[1], p));
  g.rotation.y = p > 0 && p < 1 ? Math.atan2(to[0] - from[0], to[1] - from[1]) * .35 : 0;
}
// a big friendly dog (blocky), head towards +z, with a tongue that licks; g.userData.tongue
function bigDog(parent, x, z, s, ry) {
  const g = dogAt(parent, x, z, ry); g.scale.setScalar(s);
  const t = group(g, 0, 1.68, 2.02); box(t, plastic('#f0607a'), 0, -.28, 0, .34, .56, .1); g.userData.tongue = t;
  for (const e of [-1, 1]) sph(g, plastic('#ffffff'), e * .33 + .04, 2.45, 1.66, .045, { seg: 8 });
  return g;
}
const lick = (g, tt) => { g.userData.tongue.scale.y = 1 + Math.max(0, Math.sin(tt * 9)) * .9; };
function socks(parent) { const g = group(parent); for (const s of [-1, 1]) { const so = group(g, s * .7, 0, 0); box(so, plastic('#f4f1ea'), 0, .6, 0, .6, 1.5, .5); box(so, plastic('#f4f1ea'), .3, -.2, 0, 1.2, .55, .5); for (const y of [1.15, .85]) box(so, plastic('#d8262a'), 0, y, 0, .64, .16, .54); so.rotation.z = s * .12; } return g; }
function football(parent) { const g = group(parent); sph(g, plastic('#8a4a22', { rough: .6 }), 0, 0, 0, 1.0, { seg: 24, s: [1.6, 1, 1] }); box(g, white, 0, .98, 0, 1.1, .12, .14); for (let i = -2; i <= 2; i++) box(g, white, i * .22, 1.02, 0, .09, .1, .5); return g; }
// ------------------------------------------------------------ sets
interior('liv', '#8a2f35', '#9a6b45'); const LV = sets.liv;
windowAt('liv', -9, 7.6, '#2f6a3a'); xmasTree(LV, -5.6, -8.2, 10);
const under = [[-8.2, -6], [-6.6, -5.2], [-4.2, -5.6], [-3.0, -6.8], [-7.8, -7.6]].map(([x, z], i) => present(LV, x, 0, z, 1.2 + (i % 3) * .3, undefined, undefined, ...COLS[(i + 2) % 6]));
const ruleBoard = board(LV, 'GUESS IT\nTO OPEN IT', 6.4, 2.8, { bg: '#c8202a', ink: '#ffffff', edge: '#ffd21e' }); ruleBoard.position.set(.8, 9.6, -11.4);
const hookBox = present(LV, 1.4, 0, -3.4, 3.0, 2.6, 2.6, '#2f6fd8', '#ffd21e');
const runBox = walker('liv', 1.4, -3.4, 2.6, 2.2, '#2f6fd8', '#ffd21e');
const shakeBox = present(LV, 0, 2.6, -3, 1.6, 1.4, 1.4, '#8a3fc0', '#ffd21e');
const stack = [[3.6, 0, -5.6], [5.4, 0, -5.2], [4.5, 1.45, -5.4], [-1.0, 0, -6.4], [2.0, 0, -7.0]].map(([x, y, z], i) => present(LV, x, y, z, 1.8, 1.55, 1.6, ...COLS[i % 6]));
const sockBox = present(LV, .8, 0, -3.2, 2.4, 1.8, 2.0, '#1f7a3a', '#f4f1ea'); const sockP = socks(LV);
const ballBox = present(LV, .8, 0, -3.2, 2.4, 1.8, 2.0, '#e8782a', '#1f7a3a'); const ballP = football(LV);
const giant = present(LV, 2.4, 0, -5.4, 5.4, 4.6, 4.4, '#d8262a', '#ffd21e');
const noName = board(LV, 'TO: ???', 3.0, 1.3, { bg: '#fff6e0', ink: '#1b1c22', edge: '#8a5a34' });
const dogBig = bigDog(LV, 3.4, -5.4, 2.3, -.7);
const flyLid = group(LV); box(flyLid, plastic('#d8262a'), 0, 0, 0, 5.8, .9, 4.8); box(flyLid, plastic('#ffd21e'), 0, .02, 0, 1.1, .94, 4.9, { cast: false });
// the front door on the back wall
const hole = box(LV, plastic('#dfe9f7', { emissive: '#bcd4f5', ei: .35 }), 10.4, 4.9, -11.55, 6.4, 9.8, .1, { cast: false });
const doorHinge = group(LV, 7.2, 0, -11.3); box(doorHinge, plastic('#5a3a22'), 3.2, 4.9, 0, 6.4, 9.8, .3); sph(doorHinge, plastic('#ffc928', { rough: .25 }), 5.6, 4.6, .35, .28, { seg: 12 });
box(LV, white, 10.4, 10.1, -11.3, 7.2, .5, .4); for (const s of [-1, 1]) box(LV, white, 10.4 + s * 3.45, 4.9, -11.3, .5, 10, .4);
const second = walker('liv', 8.6, -8.6, 6.4, 5.6, '#1f7a3a', '#f4f1ea');

place('st'); snowGround('st');
window.BT.house('st', -14, -20, -1, { color: '#a9d3e8' }); window.BT.house('st', 6, -22, -1, { color: '#f3d98b', door: '#9b2f2a' }); window.BT.house('st', 26, -20, -1, { color: '#f2b8b0' });
tree('st', -26, -14); xmasTree(sets.st, -7, -8, 8);
const little = [-1, 1].map((s, i) => walker('st', s * 1.9, -3.4, 2.6, 2.2, ...COLS[i ? 1 : 0]));
const huge = bigDog(sets.st, 16, -18, 6.6, -.55);
const askBox = walker('st', 3.0, -3.2, 3.8, 3.4, '#1f7a3a', '#f4f1ea');
const snowSt = snowfall(sets.st, 300, 60, 30, 46);
// ------------------------------------------------------------ cast
const B = hero();
const mom = person('mom', { skin: '#c68a5e', shirt: '#e86aa0', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'long', hairColor: '#2a1a10', scale: 1.0 });
const dad = person('dad', { skin: '#c68a5e', shirt: '#2f6fd8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#5a3a22', hair: 'short', hairColor: '#3b2416', scale: 1.04 });
const gramps = person('gramps', { skin: '#c68a5e', shirt: '#8a5a34', shirtStyle: 'cardigan', shirt2: '#e8dcc0', pants: '#4a4a56', shoes: '#2a2a2e', hair: 'rim', hairColor: '#8f877c', glasses: true, scale: .98 });
// ------------------------------------------------------------ action
const yearBubble = bubble('st', 'LAST\nYEAR', -.2, 8.6, -5, 3.6, L(2), W(2, 'barked') - .1);
const woofs = [bubble('st', 'WOOF!', -3.2, 5.6, -2.4, 2.6, W(2, 'barked') - .1, L(3)), bubble('st', 'WOOF!', 2.8, 6.6, -2.4, 2.6, W(2, 'barked') + .1, L(3))];
const guessA = bubble('liv', 'A BIKE?', -2.6, 7.2, -3, 3.4, W(1, 'guess'), W(1, 'boom') - .1);
const sayS = bubble('liv', 'SOCKS!', -1.8, 7.0, -3, 3.2, W(4, 'socks') - .1, L(5));
const sayF = bubble('liv', 'FOOTBALL!', -1.6, 7.0, -3, 4.0, W(5, 'football') - .1, L(6));
const notUs = [bubble('liv', 'NOT ME!', -4.8, 7.2, -3.2, 2.5, W(7, 'mom'), L(8)), bubble('liv', 'NOT ME!', -2.0, 8.8, -3.4, 2.5, W(7, 'dad'), L(8)), bubble('liv', 'NOT ME?', .9, 7.2, -3.2, 2.5, W(7, 'grandpa'), L(8))];
const woofBig = bubble('liv', 'WOOF!', 2.4, 7.4, -2.6, 4.4, W(8, 'barked') - .1, L(9));
const yearSign = bubble('liv', 'ONE YEAR\nLATER', .2, 8.8, -3, 4.2, W(9, 'year', 2) - .15, L(10));
const sayP = bubble('liv', 'GIANT\nPUPPY!', -3.6, 8.0, -2, 3.6, W(10, 'guessed'), W(10, 'lid') + .2);
const sayG = bubble('liv', 'FROM\nME!', -4.4, 8.4, -3.4, 3.2, W(11, 'those') - .2, L(12));
const knockB = bubble('liv', 'KNOCK\nKNOCK', 5.4, 9.6, -7, 3.6, W(12, 'knocked') - .1, L(13));
const sayGold = bubble('liv', 'A GOLDFISH!', .8, 8.2, -1.6, 4.4, W(14, 'shouted') - .1, L(15));
act(B, [...hidden('liv', [-1.8, -2.4], 15, L(0)), { t: L(0), do: 'point', face: 'smile', yaw: 50 },
  { t: L(1), do: 'shrug', face: 'hopeful', yaw: 30 }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised', yaw: 70 },
  put('st', L(2), [-4.6, -1.6], 115), { t: L(2), do: 'reach', face: 'sad' },
  put('liv', L(3), [0, -3.6], 0), { t: L(3), do: 'hold', face: 'determined' },
  put('liv', L(4), [-2.2, -2.6], 25), { t: L(4), do: 'idle', face: 'determined' }, { t: W(4, 'popped'), do: 'cheer', face: 'grin' },
  { t: L(5), do: 'idle', face: 'determined' }, { t: W(5, 'popped'), do: 'cheer', face: 'laugh' },
  put('liv', L(6), [-2.6, -2.8], 40), { t: L(6), do: 'cheer', face: 'grin' }, { t: W(6, 'giant') - .2, do: 'gasp', face: 'surprised', yaw: 70 },
  { t: L(7), do: 'look', face: 'worried', yaw: -30 },
  put('liv', L(8), [-1.4, -3.4], 70), { t: L(8), do: 'reach', face: 'determined' }, { t: W(8, 'barked'), do: 'gasp', face: 'surprised' },
  { t: L(9), do: 'idle', face: 'hopeful', yaw: 20 }, { t: W(10, 'guessed'), do: 'point', face: 'determined', yaw: 60 }, { t: W(10, 'lid'), do: 'gasp', face: 'surprised', yaw: 70 },
  put('liv', W(10, 'licked') - .15, [-3.0, -2.4], 40), { t: W(10, 'licked') - .1, do: 'laugh', face: 'laugh' },
  put('liv', L(12), [-1.6, -3.4], 40), { t: L(12), do: 'hug', face: 'grin', yaw: 80 }, { t: W(12, 'knocked'), do: 'look', face: 'surprised', yaw: 130 },
  put('liv', L(13), [-.6, -3], 100), { t: L(13), do: 'gasp', face: 'surprised' }, put('liv', L(14), [-2.6, -2.8], 60), { t: L(14), do: 'gasp', face: 'worried' }, { t: L(15), do: 'sad', face: 'worried', yaw: 110 },
  put('st', L(16), [-3.4, -3], 40), { t: L(16), do: 'point', face: 'surprised', yaw: 120, look: [14, 16, -18] },
  put('st', L(17), [-.4, -1], 0), { t: L(17), do: 'idle', face: 'smile' }, { t: W(17, 'open'), do: 'shrug', face: 'grin' }]);
act(mom, [...hidden('liv', [3.6, -3.4], -40, L(4)), { t: L(4), do: 'idle', face: 'smile' }, { t: W(4, 'popped'), do: 'cheer', face: 'grin' }, gone(L(5)),
  put('liv', L(7), [-4.6, -3.2], 10), { t: L(7), do: 'shrug', face: 'surprised' }, gone(L(8))]);
act(dad, [...hidden('liv', [4.4, -3.6], -40, L(5)), { t: L(5), do: 'idle', face: 'smile' }, { t: W(5, 'popped'), do: 'cheer', face: 'grin' }, gone(L(6)),
  put('liv', L(7), [-1.9, -3.4], 0), { t: L(7), do: 'shrug', face: 'surprised' }, gone(L(8))]);
act(gramps, [...hidden('liv', [.8, -3.2], -10, L(7)), { t: L(7), do: 'shrug', face: 'neutral' }, gone(L(8)),
  put('liv', L(11), [-4.4, -3.6], 30), { t: L(11), do: 'gasp', face: 'surprised' }, { t: W(11, 'said') - .1, do: 'cheer', face: 'grin' }, gone(L(12)),
  put('liv', L(14), [.8, -1.6], -10), { t: L(14), do: 'reach', face: 'worried' }, { t: W(14, 'shouted'), do: 'cheer', face: 'laugh' }, { t: L(15), do: 'idle', face: 'surprised' }, gone(L(16))]);
// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt); tickFloats(tt, s); snowSt(tt);
  const show = s.show || [];
  ruleBoard.visible = show.includes(ruleBoard);
  hookBox.visible = tt < L(1); hookBox.position.y = Math.abs(Math.sin(tt * 3)) * .25;
  runBox.visible = win(tt, L(1), L(2)); walk(runBox, tt, W(1, 'boom'), W(1, 'walks') - .1, [1.4, -3.4], [10.4, -9.5], 2.6);
  under.forEach((g) => { g.visible = true; });
  // last year: two little boxes walk off
  little.forEach((g, i) => { g.visible = tt >= L(2) && tt < L(3); walk(g, tt, L(2) - 1, W(2, 'both') - .5, [(i ? 1 : -1) * 1.9, -3.4], [(i ? 1 : -1) * 6, -12], 2.4); });
  // practice: a box shaken hard
  shakeBox.visible = win(tt, L(3), L(4)); shakeBox.position.set(Math.sin(tt * 24) * .25, 2.5 + Math.sin(tt * 19) * .2, -2.3); shakeBox.rotation.z = Math.sin(tt * 22) * .22;
  stack.forEach((g) => { g.visible = win(tt, L(3), L(4)); });
  { const pop1 = W(4, 'popped'); sockBox.visible = win(tt, L(4), L(5)); const u = clamp((tt - pop1) / .4, 0, 1); sockBox.userData.lid.position.set(u * 2.2, 1.65 + u * 2.6, 0); sockBox.userData.lid.rotation.z = -u * 1.4; sockP.visible = win(tt, pop1, L(5)); sockP.position.set(.8, 1.4 + backOut(u) * 1.8, -3.0); }
  { const pop2 = W(5, 'popped'); ballBox.visible = win(tt, L(5), L(6)); const u = clamp((tt - pop2) / .4, 0, 1); ballBox.userData.lid.position.set(u * 2.2, 1.65 + u * 2.6, 0); ballBox.userData.lid.rotation.z = -u * 1.4; ballP.visible = win(tt, pop2, L(6)); ballP.position.set(.8, 1.6 + backOut(u) * 2.2, -3.0); ballP.rotation.z = tt * 3; }
  // the giant box
  const lidT = W(10, 'lid'), jump = W(10, 'dog') - .15;
  giant.visible = tt >= W(6, 'giant') - .2 && tt < jump; { const sh = win(tt, W(8, 'shook'), L(9)) || win(tt, W(8, 'barked'), L(9)); giant.rotation.z = sh ? Math.sin(tt * 26) * .06 : 0; giant.position.y = win(tt, W(8, 'barked'), L(9)) ? Math.abs(Math.sin(tt * 14)) * .4 : 0; }
  giant.userData.lid.visible = tt < lidT;
  noName.visible = win(tt, W(6, 'name') - .3, L(7)); noName.position.set(2.4, 6.1, -3.6);
  flyLid.visible = win(tt, lidT, lidT + .9); { const u = clamp((tt - lidT) / .9, 0, 1); flyLid.position.set(2.4 + u * 7, 4.6 + u * 9, -5.4); flyLid.rotation.z = -u * 4; }
  dogBig.visible = tt >= jump && tt < L(16); { const u = clamp((tt - jump) / .35, 0, 1); dogBig.scale.setScalar(2.3 * Math.max(.05, backOut(u))); }
  { const near = win(tt, W(10, 'licked') - .2, L(11)); if (near) { dogBig.position.set(2.2, 1.0 + Math.abs(Math.sin(tt * 9)) * .3, -2.4); dogBig.rotation.y = -1.45; } else if (win(tt, L(12), W(12, 'knocked') - .15)) { dogBig.position.set(3.6, 0, -3.8); dogBig.rotation.y = -1.45; }
    else if (tt >= W(12, 'knocked') - .15) { dogBig.position.set(-5.4, 0, -4.6); dogBig.rotation.y = .9; } else { dogBig.position.set(3.4, 0, -5.4); dogBig.rotation.y = -.7; } lick(dogBig, tt); }
  // the second box
  second.visible = tt >= W(13, 'box') - .25 && tt < L(16);
  if (tt < L(15)) walk(second, tt, 0, W(13, 'box') - .25, [10.4, -10], [5.4, -5.6], 1.5); else walk(second, tt, 0, W(15, 'walked') - .1, [5.4, -5.6], [11, -12], 1.5);
  { const open = tt >= W(13, 'box') - .4 ? clamp((tt - W(13, 'box') + .4) / .3, 0, 1) : 0; doorHinge.rotation.y = -open * 1.75; hole.visible = true;
    if (win(tt, W(12, 'knocked'), W(12, 'knocked') + .7)) doorHinge.rotation.y = Math.abs(Math.sin(tt * 30)) * -.04; }
  askBox.visible = tt >= L(17); walk(askBox, tt, 0, 1e9, [2.6, -2.8], [2.6, -2.8], 1); askBox.userData.box.rotation.z = Math.sin(tt * 9) * .04;
  huge.visible = tt >= L(16); huge.scale.setScalar(6.6 * Math.max(.05, backOut(clamp((tt - L(16)) / .8, 0, 1)))); lick(huge, tt);
}
const S = shooter(tick);
const at3 = (set, x, y, z, w, h) => anchor(set, x, y, z, w, h);
S(0, 'liv', { fit: ['B', ruleBoard, at3('liv', 1.4, 1.6, -3.4, 3.4, 3.2)], yaw: 0, height: 1.0, fov: 46, lookY: -.8, move: 'push' }, { show: [ruleBoard], tag: 'hook: guess to open' });
S(L(1), 'liv', { fit: ['B', guessA, at3('liv', 1.4, 1.8, -3.4, 3.4, 3.8)], yaw: 0, height: 1.4, fov: 44, lookY: -.8, move: 'push' }, { tag: 'a wrong guess' });
S(W(1, 'boom') - .05, 'liv', { fit: ['B', at3('liv', 2.6, 2.4, -4.4, 4.2, 4.6)], yaw: -4, height: 1.8, fov: 44, lookY: -.8, move: 'push' }, { tag: 'legs, walks away' });
S(L(2), 'st', { fit: ['B', at3('st', .6, 2.4, -4, 6.6, 4.8), yearBubble], yaw: 0, height: 2.6, fov: 40, lookY: -.6, move: 'push' }, { grade: 'warm', tag: 'last year' });
S(W(2, 'barked') - .1, 'st', { fit: [woofs[0], woofs[1], at3('st', 0, 2.4, -5, 8, 4.8)], yaw: 0, height: 3.4, fov: 42, lookY: -.6, move: 'push' }, { grade: 'warm', tag: 'two boxes bark and leave' });
S(L(3), 'liv', { fit: ['B', at3('liv', 2.4, 1.8, -5, 6, 3.6)], yaw: 0, height: 1.2, fov: 40, lookY: -.8, move: 'push' }, { tag: 'shaking boxes' });
S(L(4), 'liv', { fit: ['B', 'mom', sayS], yaw: 0, height: 1.2, fov: 42, lookY: -.8, move: 'push' }, { tag: "Mom's socks" });
S(W(4, 'popped') - .05, 'liv', { fit: ['B', at3('liv', .8, 3.0, -3.1, 3.6, 4.2)], yaw: 0, height: 1.0, fov: 40, lookY: -.8, move: 'push' }, { tag: 'socks pop out' });
S(L(5), 'liv', { fit: ['B', 'dad', sayF], yaw: 0, height: 1.2, fov: 42, lookY: -.8, move: 'push' }, { tag: "Dad's football" });
S(W(5, 'popped') - .05, 'liv', { fit: ['B', at3('liv', .8, 3.2, -3.1, 3.8, 4.4)], yaw: 0, height: 1.0, fov: 40, lookY: -.8, move: 'push' }, { tag: 'football pops out' });
S(L(6), 'liv', { fit: ['B', at3('liv', 2.4, 2.8, -5.4, 6, 5.4), noName], yaw: -6, height: 1.6, fov: 44, lookY: -.8, move: 'push' }, { tag: 'a giant box, no name' });
S(L(7), 'liv', { fit: ['mom', 'dad', 'gramps', notUs[0], notUs[1], notUs[2]], yaw: 0, height: 1.2, fov: 40, margin: .04, lookY: -.8, move: 'push' }, { tag: 'nobody bought it' });
S(L(8), 'liv', { fit: ['B', woofBig, at3('liv', 2.4, 2.6, -5.4, 5.6, 5.2)], yaw: 0, height: 1.6, fov: 44, lookY: -.8, move: 'push' }, { tag: 'it barks' });
S(L(9), 'liv', { fit: ['B', at3('liv', 2.4, 2.6, -5.4, 5.6, 5.2)], yaw: -10, height: 1.6, fov: 42, lookY: -.8, move: 'push' }, { tag: 'one of the little boxes' });
S(W(9, 'year', 2) - .15, 'liv', { fit: ['B', yearSign, at3('liv', 2.4, 2.6, -5.4, 5.6, 5.2)], yaw: 4, height: 1.6, fov: 44, lookY: -.8, move: 'push' }, { tag: 'one year later' });
S(L(10), 'liv', { fit: ['B', sayP, at3('liv', 2.4, 2.8, -5.4, 5.6, 5.6)], yaw: 0, height: 1.4, fov: 44, lookY: -.8, move: 'push' }, { tag: 'giant puppy!' });
S(W(10, 'dog') - .2, 'liv', { fit: ['B', at3('liv', 2.6, 4.4, -5.6, 7, 9)], yaw: -10, height: 2.0, fov: 44, lookY: -.8, move: 'push' }, { tag: 'a dog as big as a car' });
S(W(10, 'licked') - .1, 'liv', { fit: ['B', at3('liv', 1.2, 3.8, -2.8, 4.6, 4.4)], yaw: 8, height: 1.0, fov: 40, lookY: -.8, move: 'push' }, { tag: 'licked my face' });
S(L(11), 'liv', { fit: ['gramps', sayG, at3('liv', 2.6, 4.4, -5.6, 5, 8)], yaw: 0, height: 1.4, fov: 44, lookY: -.8, move: 'push' }, { tag: 'Grandpa remembers' });
S(L(12), 'liv', { fit: ['B', at3('liv', 1.8, 3.6, -3.8, 6, 6)], yaw: 8, height: 1.8, fov: 42, lookY: -.8, move: 'push' }, { tag: 'hugging my dog' });
S(W(12, 'knocked') - .15, 'liv', { fit: [knockB, at3('liv', 10.4, 5, -11.3, 7.4, 10.4)], yaw: -10, height: .6, fov: 40, lookY: -.6, move: 'push' }, { tag: 'a knock' });
S(L(13), 'liv', { fit: ['B', at3('liv', 5.6, 4.6, -5.8, 6.8, 9.4)], yaw: -12, height: 1.6, fov: 42, lookY: -.8, move: 'push' }, { tag: 'the second box, bigger' });
S(L(14), 'liv', { fit: ['gramps', sayGold], yaw: 6, height: 1.2, fov: 40, margin: .26, lookY: -.8, move: 'push' }, { tag: 'a goldfish!' });
S(L(15), 'liv', { fit: ['B', at3('liv', 6.8, 4.6, -7.4, 7, 9.4)], yaw: -14, height: 1.8, fov: 42, lookY: -.8, move: 'push' }, { tag: 'it walks away' });
S(L(16), 'st', { fit: ['B', at3('st', 8, 11, -20, 30, 22)], yaw: -6, height: 3, fov: 50, lookY: -2, move: 'push' }, { tag: 'as big as our house' });
S(L(17), 'st', { fit: ['B', at3('st', 1.6, 3.2, -3, 6.4, 6.2)], yaw: -8, height: .6, fov: 40, lookY: -.4, move: 'push' }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'poof', { db: -7 }); cue(W(1, 'walks'), 'tap', { db: -11 }); cue(W(1, 'walks') + .35, 'tap', { db: -12 });
cue(W(2, 'barked'), 'dog_pant', { db: -8 }); cue(W(2, 'walked'), 'tap', { db: -12 });
cue(W(3, 'shaking'), 'clink', { db: -12 }); cue(W(3, 'box'), 'thud', { db: -13 });
cue(W(4, 'popped'), 'poof', { db: -8 }); cue(W(5, 'popped'), 'poof', { db: -8 });
cue(W(6, 'giant'), 'thud', { db: -7 });
cue(W(8, 'shook'), 'thud', { db: -11 }); cue(W(8, 'barked'), 'thud', { db: -7 });
cue(W(10, 'lid'), 'whoosh', { db: -7 }); cue(W(10, 'dog') - .1, 'poof', { db: -7 }); cue(W(10, 'licked'), 'dog_pant', { db: -8 });
cue(W(12, 'knocked'), 'thud', { db: -6 }); cue(W(12, 'knocked') + .3, 'thud', { db: -7 });
cue(W(13, 'box') - .3, 'whoosh', { db: -10 }); cue(W(13, 'box'), 'thud', { db: -9 });
cue(W(15, 'walked'), 'tap', { db: -9 }); cue(W(15, 'walked') + .4, 'thud', { db: -12 });
cue(W(16, 'big'), 'thud', { db: -8 });
