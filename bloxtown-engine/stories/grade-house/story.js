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
const gold = plastic('#f2c230', { rough: .3 });
function mansion(set, x, z, k = 1.15, t = 12.5) {
  const h = window.BT.house(set, x, z, -1, { w: 18, color: '#f6efe0', roof: '#d9a52a', door: '#6a3fa8' }); h.g.scale.setScalar(k);
  for (const s of [-1, 1]) { cyl(sets[set], white, x + s * t, 9, z - 6, 3.0, 18, { seg: 20 }); cyl(sets[set], gold, x + s * t, 21, z - 6, .05, 6, { r2: 3.6, seg: 20 });
    for (const y of [6, 12]) box(sets[set], plastic('#7fc3ff', { emissive: '#7fc3ff', ei: .25 }), x + s * t, y, z - 2.9, 1.8, 2.4, .2, { cast: false }); }
  return h;
}
function pool(set, x, z) { box(sets[set], white, x, .2, z, 8.6, .4, 5.2, { cast: false }); box(sets[set], plastic('#35c3ee', { rough: .1, emissive: '#1a8fc0', ei: .3 }), x, .42, z, 7.6, .06, 4.4, { cast: false }); }
function tent(set, x, z, w = 7, hh = 5, d = 6, col = '#e8782a') {
  const g = group(sets[set], x, 0, z), m = plastic(col, { rough: .8 }), len = Math.hypot(w / 2, hh), a = Math.atan2(hh, w / 2);
  for (const s of [-1, 1]) { const p = box(g, m, s * w / 4, hh / 2, 0, len, .22, d); p.rotation.z = -s * a; }
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 + .2, 0), new THREE.Vector2(w / 2 - .2, 0), new THREE.Vector2(0, hh - .2)]);
  const back = new THREE.Mesh(new THREE.ShapeGeometry(sh), plastic(window.BT.shade(col, .45), { rough: 1 })); back.position.z = -d / 2 + .2; back.receiveShadow = true; g.add(back);
  box(g, wood, 0, hh + .35, d / 2 - .2, .18, .9, .18);
  return g;
}
function school(set) {
  const s = sets[set], brick = plastic('#c9553f', { rough: .85 });
  box(s, brick, 0, 7, -30, 36, 14, 4); box(s, white, 0, 14.3, -30, 37, .6, 4.6);
  for (const x of [-13, -7, 7, 13]) for (const y of [4, 10]) box(s, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .2 }), x, y, -27.9, 3, 3, .2, { cast: false });
  box(s, plastic('#3a2a20'), 0, 3, -27.9, 3.6, 6, .3);
  const g = board(s, 'SCHOOL', 8, 2.2, { bg: '#fff6e0', ink: '#b8322a' }); g.position.set(0, 10.6, -27.7); return g;
}
function cardOn(arm) { const g = group(arm, 0, -1.3, .5); box(g, white, 0, 0, 0, 1.0, 1.3, .08); for (let i = 0; i < 4; i++) box(g, flat(i ? '#8a8f9a' : '#d8262a'), 0, .4 - i * .25, .06, .7, .09, .01, { cast: false }); return g; }
// ------------------------------------------------------------ sets
place('hk'); mansion('hk', -8, -28, .75, 8); const smallH = window.BT.house('hk', 9, -24, -1, { w: 12, color: '#7fb2e8', roof: '#4b4f5c' }); smallH.g.scale.setScalar(.6);
for (const x of [-34, 32]) tree('hk', x, -20);
place('grow'); const growH = window.BT.house('grow', 0, -24, -1, { color: '#f3d98b', roof: '#9b2f2a' }); tree('grow', -17, -22); tree('grow', 17, -22);
place('man'); mansion('man', 0, -28); pool('man', 4.6, -11); for (const x of [-26, 26]) tree('man', x, -22);
place('blue'); const blueH = window.BT.house('blue', 0, -22, -1, { w: 12, color: '#7fb2e8' }); blueH.g.scale.setScalar(.7); tree('blue', -12, -20); tree('blue', 12, -20);
interior('cl', '#bfe0b2', '#a07a50'); { const s = sets.cl; box(s, plastic('#2f5a3a'), 0, 9.6, -11.6, 13, 5.2, .2); const g = board(s, 'SPELLING TEST', 6, 1.8, { bg: '#f7f4ee' }); g.position.set(0, 10.6, -11.4); table('cl', -3.6, -5, 4.6, 2.6); table('cl', 3.6, -5, 4.6, 2.6); }
place('camp'); const schoolSign = school('camp'); const campTent = tent('camp', 0, -15, 8, 5.6, 6); const campHouse = window.BT.house('camp', 0, -19, -1, { w: 12, color: '#7fb2e8' }); campHouse.g.scale.setScalar(.7); campHouse.g.visible = false;
place('may'); mansion('may', 0, -30); const gate = group(sets.may, 0, 0, -11.6); { const g = board(gate, 'MAYOR BELL', 7, 1.9, { bg: '#fff6e0', ink: '#6a3fa8' }); g.position.set(0, 11.4, .1); box(gate, wood, 0, 10.2, 0, 12.4, .4, .3); for (const s of [-1, 1]) box(gate, wood, s * 6, 5.1, 0, .4, 10.2, .4); }
interior('lib', '#8a6a4a', '#5a4030'); { const s = sets.lib; const cols = ['#d8262a', '#2f6fd8', '#3fae5a', '#d9b24a', '#8a6ad0', '#e8782a'];
  for (const y of [2.4, 5.2, 8, 10.8]) { box(s, wood, 0, y - 1.2, -10.9, 24, .3, 1.4); for (let i = 0; i < 40; i++) { const hh = 1.5 + (i * 7 % 5) * .12; box(s, plastic(cols[(i * 5 + Math.round(y)) % 6]), -11.4 + i * .585, y - 1.05 + hh / 2, -10.9, .46, hh, 1.0, { cast: false }); } }
  table('lib', 0, -3, 8, 2.8); }
interior('hall', '#7a2f3f', '#6e4a2e'); const flames = [];
{ const s = sets.hall; box(s, plastic('#b9b6ae'), -5.4, 3.4, -11.2, 7, 6.8, 1.4); box(s, plastic('#1b1b1f'), -5.4, 2.4, -10.4, 4.2, 3.8, .3); box(s, plastic('#d9d6ce'), -5.4, 7.0, -10.8, 8, .5, 2);
  for (let i = 0; i < 7; i++) flames.push(cyl(s, flat(['#ffb02a', '#ff6a1a', '#ffd84a'][i % 3]), -6.8 + i * .47, 1.5, -10.0, .02, 1.6, { r2: .28, seg: 8, cast: false }));
  windowAt('hall', 7.2, 8, '#d9b24a'); table('hall', 2.6, -2.6, 5.4, 2.8);
  cyl(s, white, 3.4, 2.95, -2.6, 1.0, .7, { seg: 24 }); cyl(s, plastic('#ff9ac0'), 3.4, 3.38, -2.6, 1.02, .18, { seg: 24 }); cyl(s, plastic('#d8262a'), 3.4, 3.8, -2.6, .08, .7, { seg: 8 }); sph(s, flat('#ffd84a'), 3.4, 4.25, -2.6, .14, { seg: 8 }); }
place('nt'); const bigTent = tent('nt', 0, -13, 15, 9, 10); school('nt').visible = false;
// ------------------------------------------------------------ cast
const B = hero();
const max = person('max', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'curly', hairColor: '#c8642a', glasses: true, scale: .84 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#8a4fc0', shirtStyle: 'dress', pants: '#8a4fc0', shoes: '#6b4a2a', hair: 'long', hairColor: '#3a2418', scale: .98 });
const teacher = person('teacher', { skin: 'dark', shirt: '#2a7a8a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2a2a36', shoes: '#111116', hair: 'bun', hairColor: '#1a120c', glasses: true });
const mayor = person('mayor', { skin: 'light', shirt: '#1f2a44', shirtStyle: 'cardigan', shirt2: '#d8262a', pants: '#1c1d24', shoes: '#111116', hair: 'rim', hairColor: '#8a8a8a', scale: 1.06 });
const gran = person('gran', { skin: '#8d5a3c', shirt: '#f2a0c0', shirtStyle: 'dress', pants: '#f2a0c0', shoes: '#6b4a2a', hair: 'bun', hairColor: '#e0e0e0', glasses: true, scale: .92 });
{ const k = plastic('#15161c'); cyl(mayor.head, k, 0, .66, 0, .92, .12, { seg: 24 }); cyl(mayor.head, k, 0, 1.3, 0, .56, 1.3, { seg: 24 }); cyl(mayor.head, plastic('#d8262a'), 0, .82, 0, .575, .22, { seg: 24 }); }
const maxCard = cardOn(max.armR.k), granCard = cardOn(gran.armR.k), teachCard = cardOn(teacher.armR.k);
const books = [0, 1].map((i) => { const g = group(sets.camp, i ? 1.3 : -1.3, .2, -10.4); box(g, plastic(i ? '#2f6fd8' : '#d8262a'), 0, 0, 0, 1.5, .18, 1.1); box(g, white, 0, .12, 0, 1.4, .06, 1.0, { cast: false }); return g; });
const torch = group(sets.camp, 0, .3, -10.8); { cyl(torch, plastic('#2a2a2e'), 0, .3, 0, .22, .9, { seg: 10 }); glow(torch, 0, 1.2, 0, 5.5, '#ffe6a0'); }
// ------------------------------------------------------------ cards over heads
const good = { bg: '#2f9a4a', ink: '#ffffff', edge: '#ffffff' }, bad = { bg: '#e0262a', ink: '#ffffff', edge: '#ffffff' }, paper = { bg: '#ffffff', ink: '#d8262a', edge: '#22232b' };
float('hk', 'max', 'A+', 0, L(1), { ...good, w: 4.2, h: 3.0, dy: 11 }); float('hk', 'B', 'C', 0, L(1), { ...paper, w: 3.6, h: 3.0, dy: 11 });
float('grow', 'max', 'A+', W(1, 'test'), L(2), { ...good, w: 3.0, h: 2.1, dy: 10.6 });
float('man', 'max', 'A+', L(2), L(3), { ...good, w: 2.8, h: 2.0, dy: 10.6 }); float('blue', 'B', 'C', L(3), L(4), { ...paper, w: 2.4, h: 2.0, dy: 7.5 });
float('cl', 'B', 'F', W(4, 'failed'), L(5), { ...bad, w: 2.6, h: 2.4, dy: 7.6 });
float('camp', 'B', 'A+', W(7, 'perfect'), L(8), { ...good, w: 3.0, h: 2.1, dy: 7.5 });
float('lib', 'max', 'REPORT CARD\nMAYOR BELL', L(9), L(10), { ...paper, w: 5.2, h: 2.4, dy: 7.9 });
float('lib', 'max', 'MATH F\nART F\nGYM F', L(10), L(11), { ...paper, w: 4.6, h: 3.6, dy: 8.6 });
float('camp', 'mayor', 'F', L(11), W(11, 'my') - .05, { ...bad, w: 2.6, h: 2.4, dy: 7.8 });
float('hall', 'gran', "MOM'S CARD\nF F F F F", W(12, 'waving'), L(14), { ...paper, w: 5.0, h: 2.6, dy: 8.2 });
const zzz = bubble('nt', 'Zzz', 2.7, 7.4, -7.2, 3.4, W(14, 'snored'), L(15));
// ------------------------------------------------------------ action
act(max, [...hidden('hk', [-4.2, -11], 8, L(0)), { t: L(0), do: 'cheer', face: 'grin' },
  put('grow', L(1), [-3.4, -12], 10), { t: L(1), do: 'idle', face: 'hopeful' }, { t: W(1, 'boom') - .05, do: 'cheer', face: 'laugh' },
  put('man', L(2), [-3.4, -10], 14), { t: L(2), do: 'wave', face: 'grin' }, gone(L(3)),
  put('camp', L(6), [2.3, -10.2], -35), { t: L(6), do: 'sit', drop: .6, face: 'determined' }, gone(L(7)),
  put('camp', W(7, 'tent'), [5.4, -10.6], -15), { t: W(7, 'tent'), do: 'cheer', face: 'grin' },
  put('lib', L(9), [2.2, -6], -8), { t: L(9), do: 'hold', face: 'surprised' }, { t: L(10), do: 'hold', face: 'surprised' },
  put('may', W(11, 'my'), [4.6, -12.6], -20), { t: W(11, 'my'), do: 'cheer', face: 'grin' }, gone(L(12))]);
act(B, [...hidden('hk', [4.6, -11], -8, L(0)), { t: L(0), do: 'shrug', face: 'worried' },
  put('blue', L(3), [2.8, -10.5], -10), { t: L(3), do: 'shrug', face: 'smile' },
  put('cl', L(4), [-1.2, -1.6], 10), { t: L(4), do: 'idle', face: 'neutral' }, { t: W(4, 'failed'), do: 'gasp', face: 'worried' },
  put('camp', L(5), [-2.6, -10.2], 15), { t: L(5), do: 'sad', face: 'sad' },
  put('camp', L(6), [-2.3, -10.2], 35), { t: L(6), do: 'sit', drop: .6, face: 'determined' },
  put('camp', L(7), [-3.2, -10.2], 12), { t: L(7), do: 'hold', face: 'hopeful' }, { t: W(7, 'perfect'), do: 'cheer', face: 'laugh' },
  put('may', L(8), [-3.6, -10.5], 25), { t: L(8), do: 'point', face: 'determined', yaw: 165 },
  put('lib', L(9), [-2.4, -6], 14), { t: L(9), do: 'idle', face: 'surprised' }, { t: L(10), do: 'gasp', face: 'surprised' },
  put('may', W(11, 'my'), [-1.0, -11.4], 8), { t: W(11, 'my'), do: 'cheer', face: 'laugh' },
  put('hall', L(12), [1.8, -5.0], 4), { t: L(12), do: 'eat', face: 'grin' }, { t: W(12, 'grandma'), do: 'idle', face: 'surprised' }, { t: L(13), do: 'gasp', face: 'worried' },
  put('nt', L(14), [0, -11.2], 0), { t: L(14), do: 'fall', face: 'neutral', tilt: -1.45, lift: .9 },
  put('nt', L(15), [0, -5.4], 0), { t: L(15), do: 'idle', face: 'smile' }, { t: W(15, 'your'), do: 'point', face: 'grin' }]);
act(teacher, [...hidden('cl', [3.0, -3.4], -25, L(4)), { t: L(4), do: 'reach', face: 'neutral' }, gone(L(5))]);
act(mom, [...hidden('camp', [2.8, -10.4], -15, L(5)), { t: L(5), do: 'sad', face: 'worried' }, gone(L(6)),
  put('may', W(11, 'my'), [-5.2, -12], 18), { t: W(11, 'my'), do: 'wave', face: 'grin' },
  put('hall', W(13, 'worse') - .2, [-3.2, -3.4], 28), { t: W(13, 'worse') - .2, do: 'gasp', face: 'worried' },
  put('nt', L(14), [-3.6, -11.2], 0), { t: L(14), do: 'fall', face: 'sad', tilt: -1.45, lift: .9 }, gone(L(15))]);
act(mayor, [...hidden('may', [1.4, -12.4], -8, L(8)), { t: L(8), do: 'wave', face: 'grin' }, gone(L(9)),
  put('camp', L(11), [0, -10.6], 0), { t: L(11), do: 'sit', drop: 1.0, face: 'cry' }, gone(W(11, 'my') - .05),
  put('nt', L(14), [3.6, -11.2], 0), { t: L(14), do: 'fall', face: 'sleep', tilt: -1.45, lift: .9 }, gone(L(15))]);
act(gran, [...hidden('hall', [-9, -4], 70, L(12)), { t: W(12, 'grandma') - .1, do: 'walk', path: [[-2.6, -5.6]], speed: 8, endYaw: 20 }, { t: W(12, 'waving'), do: 'reach', face: 'surprised' }, gone(L(14))]);
// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  growH.g.scale.setScalar(tt < W(1, 'boom') ? .55 : lerp(.55, 1.15, backOut(clamp((tt - W(1, 'boom')) / .45, 0, 1))));
  campTent.visible = tt < W(7, 'tent') || tt >= L(9); campHouse.g.visible = win(tt, W(7, 'tent'), L(9));
  if (campHouse.g.visible) campHouse.g.scale.setScalar(.7 * Math.max(.1, backOut(clamp((tt - W(7, 'tent')) / .4, 0, 1))));
  books.forEach((b) => { b.visible = win(tt, L(6), L(7)); }); torch.visible = win(tt, L(6), L(7));
  maxCard.visible = win(tt, L(9), L(11)); granCard.visible = win(tt, W(12, 'waving'), L(14)); teachCard.visible = win(tt, L(4), L(5));
  flames.forEach((f, i) => { f.scale.y = .7 + .5 * Math.abs(Math.sin(tt * 9 + i * 2)); });
  schoolSign.visible = win(tt, L(5), L(7)); gate.visible = tt < W(11, 'my') - .05;
  tickFloats(tt, s);
}
const S = shooter(tick);
S(0, 'hk', { pos: [-1, 9, 27], look: [-1, 8.4, -20], pos2: [-1, 8.8, 25], fov: 54 }, { tag: 'hook: A+ and C, big and small house' });
S(L(1), 'grow', { pos: [0, 9, 17], look: [0, 6.6, -18], pos2: [0, 9, 15.5], fov: 50 }, { tag: 'ace a test' });
S(W(1, 'boom') - .05, 'grow', { pos: [0, 10, 25], look: [0, 8, -20], pos2: [0, 10.4, 23], fov: 52 }, { tag: 'the house grows' });
S(L(2), 'man', { pos: [0, 9, 22], look: [0, 8, -20], pos2: [0, 8.6, 19], fov: 52 }, { tag: 'Max, mansion and pool' });
S(L(3), 'blue', { fit: ['B', anchor('blue', .2, 7.0, -14, 11, 6)], yaw: -6, height: 2.2, fov: 46, move: 'push' }, { tag: 'the little blue house' });
S(L(4), 'cl', { fit: ['B', 'teacher', anchor('cl', .9, 6.8, -2.4, 7, 2)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'spelling test' });
S(W(4, 'failed'), 'cl', { fit: ['B', anchor('cl', -1.2, 7.4, -1.6, 3.6, 3.0)], yaw: 0, height: .8, fov: 40, move: 'push' }, { tag: 'F' });
S(L(5), 'camp', { fit: ['B', 'mom', schoolSign, anchor('camp', 0, 3, -15, 9, 6)], yaw: 0, height: 3.4, fov: 50, move: 'push' }, { tag: 'a tent behind the school' });
S(L(6), 'camp', { fit: ['B', 'max', anchor('camp', 0, 3.6, -13, 8, 4)], yaw: 0, height: 3.4, fov: 44, move: 'push' }, { look: 'sunset', tag: 'studying by flashlight' });
S(L(7), 'camp', { fit: ['B', anchor('camp', -3.2, 7.2, -10.2, 4, 2.6)], yaw: 8, height: 1.0, fov: 42, move: 'push' }, { tag: 'perfect score' });
S(W(7, 'tent') - .05, 'camp', { fit: ['B', 'max', anchor('camp', 0, 7, -18, 12, 8)], yaw: 0, height: 2.4, fov: 50, move: 'push' }, { tag: 'the tent grows into a house' });
S(L(8), 'may', { pos: [0, 8, 22], look: [0, 8.6, -20], pos2: [0, 8, 18], fov: 54 }, { tag: 'the biggest one: the mayor' });
S(L(9), 'lib', { fit: ['B', 'max', anchor('lib', .6, 7.6, -6, 9.6, 3)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'the report card' });
S(L(10), 'lib', { fit: ['max', anchor('lib', 2.2, 8.4, -6, 5, 4)], yaw: -6, height: .8, fov: 40, move: 'push' }, { tag: 'failed every class' });
S(L(11), 'camp', { fit: ['mayor', anchor('camp', 0, 4.8, -11, 8.4, 7)], yaw: 0, height: 2.6, fov: 46, move: 'push' }, { tag: 'the mayor in the tent' });
S(W(11, 'my') - .05, 'may', { fit: ['B', 'mom', 'max', anchor('may', -.4, 9, -20, 14, 9)], yaw: 0, height: 2.6, fov: 52, move: 'push' }, { tag: 'my family in his mansion' });
S(L(12), 'hall', { fit: ['B', anchor('hall', -1.4, 4.2, -6, 11, 5)], yaw: 0, height: 2.6, fov: 46, move: 'push' }, { tag: 'cake by the fireplace' });
S(W(12, 'waving') - .1, 'hall', { fit: ['gran', 'B', anchor('hall', -2.6, 8.4, -5.6, 5.4, 3)], yaw: 4, height: 1.4, fov: 44, move: 'push' }, { tag: "grandma with mom's card" });
S(L(13), 'hall', { fit: ['gran', 'mom', anchor('hall', -2.6, 8.4, -5.6, 5.4, 3)], yaw: -4, height: 1.2, fov: 44, move: 'push' }, { tag: 'even worse' });
S(L(14), 'nt', { pos: [0, 12.5, 7], look: [0, 1.6, -13], pos2: [0, 11.6, 5.4], fov: 46 }, { look: 'sunset', tag: 'three in the tent' });
S(W(14, 'snored') - .05, 'nt', { fit: [zzz, anchor('nt', 1.8, 2.6, -11.6, 7, 3)], yaw: 0, height: 5, fov: 44, move: 'push' }, { look: 'sunset', tag: 'the mayor snores' });
S(L(15), 'nt', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { look: 'sunset', tag: 'B asks the viewer' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'poof', { db: -7 });
cue(W(4, 'failed'), 'paper', { db: -9 });
cue(L(5), 'whoosh', { db: -10 });
cue(L(6) + .2, 'paper', { db: -13 }); cue(W(6, 'flashlight'), 'tap', { db: -12 });
cue(W(7, 'perfect'), 'ding', { db: -8 }); cue(W(7, 'tent'), 'poof', { db: -8 });
cue(W(9, 'report'), 'paper', { db: -10 });
cue(L(11), 'thud', { db: -10 }); cue(W(11, 'my'), 'whoosh', { db: -10 });
cue(W(12, 'waving'), 'paper', { db: -8 });
