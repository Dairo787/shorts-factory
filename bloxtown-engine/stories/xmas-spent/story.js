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
const gold = plastic('#ffc928', { rough: .25, emissive: '#c98f00', ei: .35 }), steel = plastic('#c9ced8', { rough: .3 });
const bar = (g, a, b, r, m) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va); const c = cyl(g, m, 0, 0, 0, r, d.length(), { seg: 10 }); c.position.copy(va.add(vb).multiplyScalar(.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; };
function bike(set, x, z) {
  const g = group(sets[set], x, 0, z), red = redB;
  for (const wx of [-1.7, 1.7]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.2, .17, 10, 32), dark); t.position.set(wx, 1.35, 0); t.castShadow = true; g.add(t); for (let i = 0; i < 4; i++) bar(g, [wx + Math.cos(i * PI / 4) * 1.1, 1.35 + Math.sin(i * PI / 4) * 1.1, 0], [wx - Math.cos(i * PI / 4) * 1.1, 1.35 - Math.sin(i * PI / 4) * 1.1, 0], .03, white); }
  const P = { rear: [-1.7, 1.35, 0], crank: [-.1, 1.2, 0], seat: [-.7, 2.8, 0], head: [1.1, 2.75, 0], front: [1.7, 1.35, 0] };
  for (const [a, b] of [['rear', 'crank'], ['crank', 'seat'], ['seat', 'head'], ['head', 'crank'], ['rear', 'seat'], ['head', 'front']]) bar(g, P[a], P[b], .14, red);
  box(g, dark, -.75, 3.02, 0, .9, .22, .4); bar(g, P.head, [1.0, 3.4, 0], .1, red); box(g, dark, 1.0, 3.45, 0, .25, .2, 1.3);
  const bow = present(g, -.1, 3.0, 0, .8, .4, .8, '#2f6fd8'); bow.userData.lid.position.y = .3;
  return g;
}
const COLS = [['#d8262a', '#ffd21e'], ['#1f7a3a', '#f4f1ea'], ['#2f6fd8', '#f4f1ea'], ['#8a3fc0', '#ffd21e'], ['#f4f1ea', '#d8262a'], ['#e8782a', '#1f7a3a']];
const snowGround = (set) => box(sets[set], plastic('#f4f7fb', { rough: .9 }), 0, -.3, 0, 500, .66, 500, { cast: false });
// a sponge: yellow with holes and a green scrub side
function sponge(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z); g.scale.setScalar(s); box(g, plastic('#ffd83a', { rough: .95 }), 0, 0, 0, 1.6, .9, 1.0); box(g, plastic('#2f8a3a', { rough: .95 }), 0, -.55, 0, 1.6, .22, 1.0);
  for (const [a, b, r] of [[-.5, .15, .13], [.1, -.1, .16], [.55, .2, .11], [-.15, .25, .09], [.45, -.22, .1], [-.55, -.2, .09]]) sph(g, plastic('#c99a10'), a, b, .48, r, { seg: 8, s: [1, 1, .35] });
  return g;
}
// ------------------------------------------------------------ sets
place('sq'); snowGround('sq');
for (const [x, c] of [[-20, '#a9d3e8'], [0, '#f3d98b'], [20, '#f2b8b0']]) window.BT.house('sq', x, -30, -1, { color: c });
xmasTree(sets.sq, 0, -12, 15);
const rule = board(sets.sq, 'GIVE MORE\nGET MORE', 7.4, 3.0, { bg: '#c8202a', ink: '#ffffff', edge: '#ffd21e' }); rule.position.set(0, 7.4, -5);
box(sets.sq, wood, -3.0, 2.9, -5.1, .35, 6.0, .35); box(sets.sq, wood, 3.0, 2.9, -5.1, .35, 6.0, .35);
const sqGifts = [[-5.6, -3.6], [-4.0, -4.6], [4.2, -4.4], [5.8, -3.4], [-7.2, -5], [7.4, -5.2], [-2.4, -3.2], [2.6, -3.0]].map(([x, z], i) => present(sets.sq, x, 0, z, 1.5 + (i % 3) * .3, undefined, undefined, ...COLS[i % 6]));
const snowSq = snowfall(sets.sq, 300, 60, 30, 46);

interior('liv', '#8a2f35', '#9a6b45'); const LV = sets.liv;
windowAt('liv', -8, 7.6, '#2f6a3a'); xmasTree(LV, 4.2, -7.5, 11);
const couchG = couch(LV, -7, -7.4, '#2f5a8a', 9);
const table1 = box(LV, wood, 1.0, 1.0, -5.0, 2.4, 2.0, 1.8);
const myGift = present(LV, 2.6, 0, -4.0, 1.9, 1.5, 1.9, '#2f6fd8', '#f4f1ea');
const giveGift = present(LV, -1.0, 2.6, -3.6, 1.0, .85, 1.0, '#8a3fc0', '#ffd21e');
const card = board(LV, "DAD'S\nCARD", 2.4, 1.5, { bg: '#1f4fbf', ink: '#ffffff', edge: '#ffd21e' });
const doorway = box(LV, plastic('#3a1a14'), 11.5, 4.6, -11.6, 5, 9.2, .2, { cast: false });
const helpB = bubble('liv', 'HELP!', 3.4, 7.8, -2.6, 3.6, W(8, 'dad') + .1, L(9));
const roofB = bubble('liv', 'TO THE\nROOF!', .6, 9.6, -5, 4.4, W(6, 'pile') - .2, L(7));
const zzzB = bubble('liv', 'Zzz', -5.6, 7.0, -6.0, 2.2, L(3), L(4));
const bigB = bubble('liv', 'BIGGEST\nPILE!', -.4, 8.8, -5, 4.2, W(2, 'biggest'), L(3));

interior('shop', '#2f6a55', '#b98a5a'); const SH = sets.shop;
{ const shelfW = plastic('#a8743e'); for (const y of [6.4, 9.6]) { box(SH, shelfW, 0, y, -11, 30, .4, 1.6, { cast: false }); for (let i = 0; i < 12; i++) present(SH, -13 + i * 2.35, y + .2, -11, 1.1, .9, 1.0, ...COLS[(i + y * 5 | 0) % 6]); } }
const shopSign = board(SH, 'GIFT SHOP', 7, 1.6, { bg: '#fff6e0', ink: '#c8202a' }); shopSign.position.set(0, 13, -11.5);
const myBike = bike('shop', .6, -4.6); myBike.scale.setScalar(1.15);
const tv = group(SH, 4.4, 0, -5.4);
box(tv, wood, 0, 1.0, 0, 5.6, 2.0, 2.0); box(tv, dark, 0, 4.7, 0, 7.0, 4.4, .5); box(tv, plastic('#6fc0ff', { emissive: '#3f9ae8', ei: .7 }), 0, 4.7, .28, 6.5, 3.9, .05, { cast: false });
sph(tv, gold, 1.8, 5.8, .32, .6, { s: [1, 1, .1] }); box(tv, plastic('#2f9a4a'), 0, 3.4, .32, 6.5, 1.3, .03, { cast: false });
present(tv, 0, 6.9, 0, 1.0, .5, .5, '#d8262a').userData.lid.position.y = .4;
const necklace = group(SH, -1.2, 0, -3.6);
{ const velvet = plastic('#3a1230', { rough: .95 });
  box(necklace, wood, 0, 1.1, 0, 1.8, 2.2, 1.4); box(necklace, velvet, 0, 4.0, -.1, 2.4, 2.6, .5); box(necklace, velvet, 0, 5.8, -.1, 1.0, 1.0, .5);
  for (let i = 0; i <= 26; i++) { const u = i / 26 * 2 - 1; sph(necklace, gold, u * .95, 3.6 + u * u * 1.75, .22, .13, { seg: 8 }); }
  const dia = new THREE.Mesh(new THREE.OctahedronGeometry(.55), plastic('#bfefff', { emissive: '#6fd0ff', ei: .8, rough: .1 })); dia.position.set(0, 3.0, .35); dia.scale.y = 1.2; necklace.add(dia); glow(necklace, .2, 3.3, .9, 1.5, '#ffffff'); }

interior('den', '#5a3f7a', '#9a6b45'); const DN = sets.den;
windowAt('den', -15, 7.6, '#c8202a'); xmasTree(DN, 12.5, -8, 11);
const pile = []; // the mountain: rows from the floor to the ceiling, a hollow at the front where Dad sits
for (let r = 0; r < 9; r++) { const y = r * 1.45, half = 9.2 - r * .95, n = Math.max(1, Math.round(half * 2 / 1.75));
  for (let i = 0; i <= n; i++) { const x = -half + (i * 2 * half) / n + (r % 2) * .3, k = r * 13 + i;
    pile.push(present(DN, x, y, -8.6 + (k % 3) * .5 - r * .08, 1.7 + (k % 3) * .25, 1.55, 1.6, ...COLS[k % 6])); } }
const front = [[-4.4, 0, -4.6], [-2.9, 0, -3.9], [-1.0, 0, -3.5], [.9, 0, -3.4], [2.8, 0, -3.9], [4.5, 0, -4.7], [-4.0, 1.3, -5.0], [-2.3, 1.2, -4.6], [2.3, 1.2, -4.6], [4.1, 1.3, -5.0], [-5.8, 0, -5.4], [5.9, 0, -5.4]]
  .map(([x, y, z], i) => present(DN, x, y, z, 1.5, 1.35, 1.4, ...COLS[(i * 5 + 1) % 6]));
const card2 = board(DN, "DAD'S\nCARD", 3.6, 2.2, { bg: '#1f4fbf', ink: '#ffffff', edge: '#ffd21e' });
// the bill: a long paper strip from the hand, over the floor, towards the camera
const bill = group(DN);
const paper = canvasTex(256, 1024, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#22232b'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); for (let y = 40; y < h - 30; y += 46) { c.fillStyle = '#8a8d98'; c.fillRect(24, y, 130, 14); c.fillStyle = '#d8262a'; c.fillRect(180, y, 52, 14); } });
const strip = new THREE.MeshBasicMaterial({ map: paper, fog: false });
const billDown = box(bill, strip, 0, 3.2, 0, 2.2, 6.4, .08, { cast: false }), billFloor = box(bill, strip, 0, .12, 3.6, 2.2, .06, 7.2, { cast: false });
const billHead = board(bill, 'BILL', 3.0, 1.5, { bg: '#ffffff', ink: '#d8262a', edge: '#22232b' }); billHead.position.set(0, 7.3, .05);

place('drive'); snowGround('drive');
window.BT.house('drive', -12, -22, -1, { color: '#a9d3e8' }); window.BT.house('drive', 12, -22, -1, { color: '#f3d98b' });
tree('drive', -22, -16); xmasTree(sets.drive, 13, -9, 9);
const theCar = car(sets.drive ? 'drive' : 'drive', .5, -6.5, '#d8262a', 90); theCar.scale.setScalar(1.15);
const bubblesSoap = [...Array(70)].map((_, i) => sph(sets.drive, plastic('#ffffff', { emissive: '#cfeaff', ei: .5, rough: .2 }), -4.6 + (i * 37 % 92) / 10, .7 + (i * 53 % 30) / 10, -3.8 - (i % 4) * .2, .14 + (i % 5) * .06, { seg: 10, cast: false }));
const bucket = group(sets.drive, -4.6, 0, -1.6); cyl(bucket, plastic('#2f6fd8'), 0, .7, 0, .75, 1.4, { r2: .95, seg: 18 }); for (const [a, b] of [[-.4, 0], [.1, .2], [.45, -.1], [-.1, -.3]]) sph(bucket, plastic('#ffffff'), a, 1.45, b, .4, { seg: 10 });
const snowDr = snowfall(sets.drive, 260, 56, 28, 40);
// ------------------------------------------------------------ cast
const B = hero();
const dad = person('dad', { skin: '#c68a5e', shirt: '#2f6fd8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#5a3a22', hair: 'short', hairColor: '#3b2416', scale: 1.04 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#e86aa0', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'long', hairColor: '#2a1a10', scale: 1.0 });
const max = person('max', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'curly', hairColor: '#c8642a', glasses: true, scale: .84 });
const rose = person('rose', { skin: 'light', shirt: '#7a3fa8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#4a4a56', shoes: '#2a2a2e', hair: 'bun', hairColor: '#7a4a3a', glasses: true, scale: .96 });
// things held in the hands
const held = (a, make, side = 'armR', y = -1.2) => { const g = group(a[side].k, 0, y, .45); make(g); return g; };
const cardHand = held(B, (g) => box(g, plastic('#1f4fbf'), 0, 0, .1, 1.1, .08, .7));
const tinyHand = held(dad, (g) => present(g, 0, -.3, .2, .85, .75, .85, '#e8782a', '#1f7a3a'));
const tinyMine = held(B, (g) => present(g, .6, -.3, .2, .9, .8, .9, '#e8782a', '#1f7a3a'));
const watch = group(DN, -.9, 4.2, -.5);
{ const strap = plastic('#a8780a', { rough: .35 }); box(watch, strap, 0, 1.05, -.05, .8, 1.1, .2); box(watch, strap, 0, -1.05, -.05, .8, 1.1, .2);
  const f = cyl(watch, gold, 0, 0, 0, .85, .3, { seg: 36 }); f.rotation.x = PI / 2; const d = cyl(watch, white, 0, 0, .17, .66, .05, { seg: 36 }); d.rotation.x = PI / 2;
  box(watch, dark, 0, .2, .22, .09, .44, .03); box(watch, dark, .16, 0, .22, .38, .09, .03); box(watch, gold, .95, 0, 0, .22, .3, .2); }
const watchGlow = glow(watch, .4, .4, .5, 1.3, '#ffe58a');
// the sponge, big, held out in front of me
const bigSponge = sponge(DN, -.4, 2.9, .5, 1.25), carSponge = sponge(sets.drive, -.6, 3.0, -3.6, 1.35);
// ------------------------------------------------------------ action
act(B, [...hidden('sq', [-2.2, -1.2], 8, L(0)), { t: L(0), do: 'idle', face: 'smile' }, { t: W(0, 'presents') - .1, do: 'cheer', face: 'grin' },
  put('liv', L(1), [-2.2, -3.4], 30), { t: L(1), do: 'reach', face: 'smile' }, { t: W(1, 'boom'), do: 'point', face: 'surprised', yaw: 70, look: [3.2, 1, -4.6] },
  put('liv', L(2), [-.4, -4], 0), { t: L(2), do: 'idle', face: 'determined' }, { t: W(2, 'biggest'), do: 'cheer', face: 'grin' },
  put('liv', L(3), [-1.9, -3.2], -40), { t: L(3), do: 'shrug', face: 'worried', yaw: 0 }, { t: W(3, 'took') - .15, do: 'reach', face: 'determined', yaw: 80 }, { t: W(3, 'took') + .35, do: 'hold', face: 'grin', yaw: 0 },
  gone(L(4)),
  put('liv', L(6), [-1.4, -3.4], 15), { t: L(6), do: 'cheer', face: 'laugh' }, { t: W(6, 'sure'), do: 'point', face: 'grin', look: [.6, 12, -5] },
  put('liv', L(7), [-6, -2], 90), { t: L(7), do: 'run', path: [[.6, -4.2]], speed: 9, face: 'grin' }, { t: W(7, 'but'), do: 'stand', face: 'surprised', yaw: 70, look: [3.6, .5, -5] }, { t: W(7, 'nothing'), do: 'sad', face: 'sad', yaw: 40 },
  { t: L(8), do: 'look', face: 'surprised', yaw: 100, look: [11, 6, -10] },
  gone(L(9)),
  put('den', L(12) + .02, [-3.6, -1.4], 60), { t: L(12), do: 'gasp', face: 'surprised' }, { t: W(12, 'said'), do: 'sad', face: 'worried' },
  put('den', L(13), [-2.4, -1.8], 75), { t: L(13), do: 'idle', face: 'hopeful' }, { t: W(13, 'handed') + .3, do: 'hold', face: 'surprised', yaw: 40 },
  put('den', L(14), [-.4, -.4], 0), { t: L(14), do: 'hold', face: 'sad', yaw: 0 },
  put('drive', W(14, 'so') - .05, [-2.0, -2.0], 165), { t: W(14, 'so'), do: 'reach', face: 'determined', yaw: 180 },
  put('drive', L(15), [-1.6, -.6], 0), { t: L(15), do: 'idle', face: 'smile' }, { t: W(15, 'who'), do: 'wave', face: 'grin' }]);
act(dad, [...hidden('liv', [-7.6, -6.2], 20, L(3)), sit({ t: L(3), drop: .5, face: 'sleep' }), gone(L(4)),
  put('den', L(9), [0, -5.4], 0), { t: L(9), do: 'flail', face: 'surprised' }, { t: L(10), do: 'flail', face: 'worried' },
  put('den', L(11), [.2, -1.6], 0), { t: L(11), do: 'reach', face: 'grin' }, { t: W(11, 'put'), do: 'idle', face: 'laugh' }, { t: W(11, 'danced') - .1, do: 'cheer', face: 'laugh' },
  put('den', L(12), [.6, -2.4], -15), { t: L(12), do: 'idle', face: 'grin' }, { t: W(12, 'longest'), do: 'gasp', face: 'surprised' }, { t: W(12, 'said'), do: 'point', face: 'determined', yaw: -80, look: [-3.6, 3, -1.4] },
  { t: L(13), do: 'reach', face: 'sad', yaw: 180 }, { t: W(13, 'handed') - .25, do: 'reach', face: 'determined', yaw: -80 }, { t: W(13, 'handed') + .3, do: 'idle', face: 'neutral', yaw: -70 },
  gone(L(14))]);
act(max, [...hidden('liv', [1.0, -3.4], -40, L(1)), { t: L(1), do: 'idle', face: 'hopeful' }, { t: W(1, 'gift'), do: 'cheer', face: 'grin' }, gone(L(2)),
  put('shop', L(4), [-3.6, -3.6], 25), { t: L(4), do: 'idle', face: 'surprised' }, { t: W(4, 'bike') - .2, do: 'cheer', face: 'laugh' }, gone(L(5))]);
act(mom, [...hidden('shop', [-4.0, -3.0], 30, L(5)), { t: L(5), do: 'gasp', face: 'surprised' }, { t: W(5, 'necklace'), do: 'cheer', face: 'grin' }, gone(W(5, 'grumpy') - .1)]);
act(rose, [...hidden('shop', [-1.6, -3.4], 20, W(5, 'grumpy') - .1), { t: W(5, 'grumpy') - .1, do: 'idle', face: 'determined' }, { t: W(5, 'television'), do: 'point', face: 'surprised', yaw: 70, look: [4.4, 4.5, -5] }, gone(L(6))]);
// ------------------------------------------------------------ frame
const liftCard = (tt) => { const took = W(3, 'took') + .35; card.visible = tt >= L(3) && tt < L(4);
  if (tt < took) card.position.set(1.4, 3.7, -4.4); else card.position.set(-1.9, 6.2, -3.0); };
function tick(tt, s) {
  tickBubbles(tt); tickFloats(tt, s); snowSq(tt); snowDr(tt);
  const show = s.show || [];
  liftCard(tt);
  shopSign.visible = show.includes(shopSign);
  rule.visible = true;
  sqGifts.forEach((g, i) => pop(g, tt, W(0, 'christmas') - .2 + i * .09));
  { const boom = W(1, 'boom'); const u = clamp((tt - boom) / .35, 0, 1); myGift.visible = tt >= boom && tt < L(3); myGift.position.y = (1 - u * u) * 7; }
  giveGift.visible = tt >= L(1) && tt < W(1, 'gift') + .1; giveGift.position.set(-.7, 3.0, -3.4);
  myBike.visible = tt < L(5); necklace.visible = tt >= L(5) && tt < W(5, 'grumpy') - .1; tv.visible = tt >= W(5, 'grumpy') - .1 && tt < L(6);
  // pile: it lands row by row on line 9, stays afterwards
  pile.forEach((g, i) => pop(g, tt, L(9) - .15 + i * .006));
  front.forEach((g, i) => { g.visible = tt >= L(9) && tt < L(11); });
  card2.visible = win(tt, W(10, 'money') - .1, L(11)); card2.position.set(0, 9.0 + Math.sin(tt * 3) * .12, -3.6);
  watch.visible = win(tt, W(11, 'golden') - .1, W(11, 'danced') - .1);
  const billT = W(12, 'bill') - .5; bill.visible = tt >= billT && tt < L(13); bill.position.set(3.4, 0, -2.2);
  billHead.visible = tt < W(12, 'said') - .05;
  { const u = clamp((tt - billT) / .8, 0, 1); billDown.scale.y = Math.max(.02, u); billDown.position.y = 6.4 - 3.2 * u; billFloor.scale.z = Math.max(.02, u); billFloor.position.z = 3.6 * u; }
  cardHand.visible = win(tt, W(3, 'took') + .35, L(4));
  tinyHand.visible = win(tt, W(13, 'handed') - .25, W(13, 'handed') + .3); tinyMine.visible = win(tt, W(13, 'handed') + .3, L(14));
  bigSponge.visible = win(tt, L(14), W(14, 'so') - .05); bigSponge.rotation.z = Math.sin(tt * 3) * .06;
  carSponge.visible = tt >= W(14, 'so') - .05; carSponge.position.x = (tt < L(15) ? -.6 : .2) + Math.sin(tt * 7) * .7; carSponge.position.y = 3.0 + Math.cos(tt * 7) * .35;
  const washing = win(tt, W(14, 'so') - .05, 1e9);
  bubblesSoap.forEach((b, i) => { b.visible = washing && tt >= W(14, 'so') + i * .035; if (b.visible) b.scale.setScalar(.85 + Math.sin(tt * 4 + i) * .2); });
}
const S = shooter(tick);
const at3 = (set, x, y, z, w, h) => anchor(set, x, y, z, w, h);
S(0, 'sq', { fit: ['B', rule], yaw: 0, height: 1.2, fov: 44, lookY: -.8, move: 'push' }, { tag: 'hook: the rule board' });
S(W(0, 'christmas') - .2, 'sq', { fit: [rule, at3('sq', 0, 2.5, -4, 15, 5)], yaw: -8, height: 3, fov: 48, lookY: -.6, move: 'push' }, { tag: 'presents pop' });
S(L(1), 'liv', { fit: ['B', 'max'], yaw: 0, height: 1.2, fov: 40, lookY: -.8, move: 'push' }, { tag: 'tiny gift for Max' });
S(W(1, 'boom') - .05, 'liv', { fit: ['B', at3('liv', 2.6, 1.4, -4.0, 2.6, 2.8)], yaw: 6, height: 2.0, fov: 40, lookY: -.6, move: 'push' }, { tag: 'boom: tiny present under my tree' });
S(L(2), 'liv', { fit: ['B', bigB, at3('liv', 3.6, 5, -7.5, 4, 8)], yaw: 0, height: 1.0, fov: 44, lookY: -.6, move: 'push' }, { tag: 'biggest pile' });
S(L(3), 'liv', { fit: ['dad', 'B', card, zzzB], yaw: 8, height: 2.6, fov: 44, lookY: -.6, move: 'push' }, { tag: 'no money, Dad asleep' });
S(W(3, 'dads') - .05, 'liv', { fit: ['B', card, at3('liv', -.6, 2.6, -4, 4, 4)], yaw: 0, height: 1.0, fov: 40, lookY: -.6, move: 'push' }, { tag: "Dad's card" });
S(L(4), 'shop', { fit: ['max', at3('shop', .6, 2.4, -4.6, 6.4, 4.4), shopSign], yaw: 0, height: 2.0, fov: 44, move: 'push' }, { show: [shopSign], tag: 'bike for Max' });
S(L(5), 'shop', { fit: ['mom', at3('shop', -1.2, 4.0, -3.4, 3, 4)], yaw: 0, height: 1.2, fov: 40, lookY: -1, move: 'push' }, { tag: 'necklace for Mom' });
S(W(5, 'grumpy') - .08, 'shop', { fit: ['rose', at3('shop', 4.4, 4.2, -5.4, 7.2, 5.6)], yaw: 0, height: 1.2, fov: 44, lookY: -1, move: 'push' }, { tag: 'television for Rose' });
S(L(6), 'liv', { fit: ['B', roofB], yaw: 0, height: .2, fov: 42, lookY: -.8, move: 'push' }, { tag: 'it all cost a fortune' });
S(L(7), 'liv', { fit: [at3('liv', -.4, 2.6, -4.0, 4, 5), at3('liv', 3.6, 3, -6.5, 4, 6)], yaw: 0, height: 2.0, fov: 40, lookY: -.6, move: 'push' }, { tag: 'run downstairs' });
S(W(7, 'but') - .05, 'liv', { fit: ['B', at3('liv', 3.6, 2.2, -5.6, 4.6, 4.4)], yaw: -6, height: 2.2, fov: 40, lookY: -.6, move: 'push' }, { tag: 'nothing under the tree' });
S(L(8), 'liv', { fit: ['B', helpB], yaw: -8, height: 1.4, fov: 44, lookY: -.6, move: 'push' }, { tag: 'Dad yells for help' });
S(L(9), 'den', { fit: [at3('den', 0, 6.2, -6, 16, 12.4)], yaw: 0, height: 1.6, fov: 46, lookY: -.6, move: 'push' }, { tag: 'the mountain of presents' });
S(W(9, 'presents') - .05, 'den', { fit: ['dad', at3('den', 0, 4, -5, 7, 6)], yaw: 0, height: 2.2, fov: 40, lookY: -.8, move: 'push' }, { tag: 'Dad buried' });
S(L(10), 'den', { fit: ['dad', card2, at3('den', 0, 3, -5, 8, 6)], yaw: 0, height: 1.6, fov: 42, lookY: -.6, move: 'push' }, { tag: "Dad's card" });
S(L(11), 'den', { fit: ['dad'], yaw: 16, height: .8, fov: 38, lookY: -.8, margin: .3, move: 'push' }, { tag: 'Dad is happy, golden watch' });
S(W(11, 'golden') - .1, 'den', { fit: ['dad', at3('den', -.9, 4.2, -.5, 2.2, 3.4)], yaw: 0, height: .8, fov: 36, lookY: -.6, margin: .08, move: 'push' }, { tag: 'golden watch' });
S(W(11, 'danced') - .1, 'den', { fit: ['dad', at3('den', 0, 4, -6, 6, 6)], yaw: -10, height: 1.4, fov: 40, lookY: -.8, move: 'push' }, { tag: 'Dad dances' });
S(L(12), 'den', { fit: ['dad', billHead, at3('den', 2.4, 1, -1.4, 2.4, 2)], yaw: 0, height: 2.6, fov: 40, margin: .06, lookY: -.8, move: 'push' }, { tag: 'the longest bill' });
S(W(12, 'said') - .05, 'den', { fit: ['dad', 'B'], yaw: -10, height: 1.4, fov: 40, margin: .05, lookY: -.8, move: 'push' }, { tag: 'pay me back' });
S(L(13), 'den', { fit: ['dad', 'B', at3('den', 0, 3, -6, 5, 5)], yaw: -10, height: 2.0, fov: 44, lookY: -.8, move: 'push' }, { tag: 'digs through the pile' });
S(W(13, 'handed') - .25, 'den', { fit: ['dad', 'B'], yaw: 4, height: 1.2, fov: 34, margin: .02, lookY: -.6, move: 'push' }, { tag: 'one tiny present' });
S(L(14), 'den', { fit: ['B', at3('den', -.4, 2.9, .5, 2.6, 1.4)], yaw: 0, height: .6, fov: 36, lookY: -.6, margin: .12, move: 'push' }, { tag: 'a sponge' });
S(W(14, 'so') - .05, 'drive', { fit: ['B', at3('drive', -.6, 3, -4.5, 5, 4)], yaw: -18, height: 2.4, fov: 40, lookY: -.6, move: 'push' }, { tag: "washing Dad's car" });
S(L(15), 'drive', { fit: ['B', at3('drive', -.6, 3, -3.8, 5, 3)], yaw: 0, height: 1.6, fov: 40, lookY: -.8, move: 'push' }, { tag: 'question' });
S(W(15, 'biggest') - .05, 'drive', { fit: ['B', at3('drive', -.6, 3, -3.8, 3.6, 2)], yaw: 4, height: .6, fov: 36, lookY: -.8, margin: .14, move: 'push' }, { tag: 'question close' });
// ------------------------------------------------------------ sound effects
cue(W(0, 'christmas') - .2, 'poof', { db: -9 });
cue(W(1, 'boom'), 'poof', { db: -7 }); cue(W(1, 'boom') + .35, 'thud', { db: -12 });
cue(W(3, 'took') + .3, 'cloth', { db: -12 });
cue(W(4, 'bike'), 'ding', { db: -11 }); cue(W(5, 'necklace'), 'clink', { db: -10 }); cue(W(5, 'television'), 'thud', { db: -11 });
cue(L(7) + .1, 'whoosh', { db: -12 });
cue(W(8, 'yelling'), 'thud', { db: -9 });
cue(L(9), 'poof', { db: -7 }); cue(L(9) + .25, 'thud', { db: -9 });
cue(W(11, 'golden') - .1, 'clink', { db: -8 });
cue(W(12, 'bill') - .5, 'paper', { db: -6 });
cue(W(13, 'dug'), 'cloth', { db: -10 }); cue(W(13, 'handed') + .3, 'tap', { db: -12 });
cue(W(14, 'so') + .2, 'poof', { db: -12 });
