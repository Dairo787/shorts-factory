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
const dark = plastic('#1b1c22'), gold = '#f2c230';
// a star rating board: n gold stars out of five (counts as a sign, so the engine keeps it whole)
function starBoard(parent, n, w = 3.8, h = 1.3) {
  const CW = 640, CH = Math.round(640 * h / w);
  const tex = canvasTex(CW, CH, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, CW, CH); c.strokeStyle = '#22232b'; c.lineWidth = 20; c.strokeRect(10, 10, CW - 20, CH - 20);
    const r = Math.min((CW - 80) / 10, CH * .36);
    for (let i = 0; i < 5; i++) {
      const cx = CW / 2 + (i - 2) * r * 2.05, cy = CH / 2 + 4;
      c.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, rr = k % 2 ? r * .45 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath();
      c.fillStyle = i < n ? gold : '#d4d6dc'; c.fill(); c.lineWidth = 6; c.strokeStyle = i < n ? '#b8860b' : '#9a9ca4'; c.stroke();
    }
  }, { scale: 2 });
  const g = group(parent); const b = box(g, new THREE.MeshBasicMaterial({ map: tex, fog: false }), 0, 0, 0, w, h, .08, { cast: false });
  b.userData.sign = `${n} STARS`; g.userData.board = b; return g;
}
function starFloat(set, who, n, t0, t1, o = {}) { const g = starBoard(sets[set], n, o.w, o.h); floats.push({ g, set, who, t0, t1, dy: o.dy ?? 6.9, dx: o.dx || 0 }); return g; }
// a stack of homework sheets
function pile(parent, x, y, z, n = 14) {
  const g = group(parent, x, y, z), paper = plastic('#f7f4ee', { rough: .9 }), line = plastic('#9ab8e8');
  for (let i = 0; i < n; i++) { const b = box(g, paper, Math.sin(i * 2.3) * .12, .09 + i * .17, Math.cos(i * 1.7) * .1, 1.7, .15, 2.1); b.rotation.y = Math.sin(i * 1.3) * .12; }
  box(g, plastic('#e0262a'), 0, .09 + n * .17, 0, 1.1, .05, .12, { cast: false });
  return g;
}
// a plate of chocolate chip cookies
function cookies(parent, x = 0, y = 0, z = 0) {
  const g = group(parent, x, y, z); cyl(g, white, 0, 0, 0, .95, .08, { seg: 28 });
  const dough = plastic('#c98a3e'), chip = plastic('#3a2214');
  for (const [cx, cz, cy] of [[-.4, -.2, .12], [.4, -.15, .12], [0, .38, .12], [0, -.05, .3]]) { cyl(g, dough, cx, cy, cz, .36, .12, { seg: 16 }); for (let k = 0; k < 4; k++) box(g, chip, cx + Math.cos(k * 1.7) * .18, cy + .07, cz + Math.sin(k * 1.7) * .18, .09, .05, .09, { cast: false }); }
  return g;
}
function pizza(parent, x, y, z) {
  const g = group(parent, x, y, z); box(g, plastic('#c9a26a'), 0, .06, 0, 2.7, .12, 2.7);
  cyl(g, plastic('#e0a24a'), 0, .2, 0, 1.15, .16, { seg: 28 }); cyl(g, plastic('#d23a2a'), 0, .3, 0, 1.0, .05, { seg: 28 }); cyl(g, plastic('#ffd35a'), 0, .34, 0, .92, .04, { seg: 28 });
  for (let k = 0; k < 7; k++) cyl(g, plastic('#a8231a'), Math.cos(k * 2.4) * (.25 + (k % 3) * .22), .38, Math.sin(k * 2.4) * (.25 + (k % 3) * .22), .14, .04, { seg: 10, cast: false });
  return g;
}
function balloon(parent, x, z, col, hgt = 7.5) { const g = group(parent, x, 0, z); sph(g, plastic(col, { rough: .25 }), 0, hgt, 0, .8, { s: [1, 1.2, 1] }); box(g, plastic('#f7f4ee'), 0, hgt / 2, 0, .04, hgt - .9, .04, { cast: false }); return g; }
const controller = (a) => { const g = group(a.armR.k, -.3, -1.15, .5); box(g, dark, 0, 0, 0, 1.0, .22, .55); box(g, plastic('#e0262a'), .28, .13, 0, .14, .06, .14, { cast: false }); box(g, plastic('#3fae5a'), -.28, .13, 0, .2, .06, .06, { cast: false }); return g; };
const phoneIn = (a) => { const g = group(a.armR.k, 0, -1.15, .45); box(g, dark, 0, 0, 0, .6, 1.0, .1); box(g, flat('#bfe4ff'), 0, 0, .07, .48, .82, .02, { cast: false }); return g; };
const plateIn = (a) => { const g = group(a.armR.k, .3, -1.5, .6); g.rotation.x = 1.55; cookies(g); g.scale.setScalar(.9); return g; };
// a big phone with a star rating app; screens[k] has k stars lit
function app(name, head, sub) {
  place(name, { ground: false }); const s = sets[name];
  box(s, flat('#9fd0ff'), 0, 8, -5, 90, 90, .2, { cast: false, recv: false });
  box(s, plastic('#1c1d24', { rough: .3 }), 0, 8, 0, 6.6, 13, .5);
  box(s, flat('#eef2f8'), 0, 8, .28, 6.0, 12.2, .04, { cast: false });
  box(s, flat('#1c1d24'), 0, 13.9, .33, 1.8, .3, .04, { cast: false });
  return [0, 1, 2, 3, 4, 5].map((n) => {
    const tex = canvasTex(560, 500, (c, w, h) => {
      c.fillStyle = '#eef2f8'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#22232b'; fitText(c, [head], w - 40, 90, 70, 800); c.fillText(head, w / 2, 70);
      c.fillStyle = '#5a5c66'; fitText(c, [sub], w - 60, 60, 46, 700); c.fillText(sub, w / 2, 150);
      const r = 46; for (let i = 0; i < 5; i++) { const cx = w / 2 + (i - 2) * r * 2.1, cy = 300; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, rr = k % 2 ? r * .45 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); c.fillStyle = i < n ? gold : '#c9ccd4'; c.fill(); }
      c.fillStyle = '#2f6fd8'; c.beginPath(); c.roundRect(130, 390, w - 260, 80, 36); c.fill(); c.fillStyle = '#fff'; c.font = '800 44px Poppins'; c.fillText('SEND', w / 2, 432);
    }, { scale: 2 });
    const m = box(s, new THREE.MeshBasicMaterial({ map: tex }), 0, 11.0, .36 + n * .001, 5.6, 5.0, .04, { cast: false }); m.userData.sign = `${head} ${sub}`; m.visible = false; return m;
  });
}
// ------------------------------------------------------------ sets
interior('cls', '#bfe0b2', '#a07a50');
{ const s = sets.cls; box(s, plastic('#2f5a3a'), 1, 7.6, -11.6, 13, 4.8, .2); box(s, plastic('#8a5a34'), 1, 5.1, -11.4, 13.4, .3, .5); windowAt('cls', -10, 7.4, '#2f6fd8'); table('cls', 5.4, -7.6, 4.2, 2.4); }
const noHw = board(sets.cls, 'NO\nHOMEWORK!', 6, 2.6, { bg: '#2f5a3a', ink: '#ffffff', edge: '#2f5a3a' }); noHw.position.set(-2.4, 7.6, -11.4);
const test = board(sets.cls, 'MATH TEST\n7 x 8 = ?', 6, 2.6, { bg: '#2f5a3a', ink: '#ffffff', edge: '#2f5a3a' }); test.position.set(-2.4, 7.6, -11.4);
const hwDesk = pile(sets.cls, 5.4, 2.52, -7.6), hwEnd = pile(sets.cls, 6.7, 2.52, -7.4, 22);
const cDesk = cookies(sets.cls, 4.6, 2.6, -7.4); cDesk.visible = false;
const pizzas = [pizza(sets.cls, 4.2, 2.52, -7.6), pizza(sets.cls, 6.6, 2.52, -7.4)];
const balloons = [balloon(sets.cls, 8.6, -9, '#e0262a'), balloon(sets.cls, 9.6, -8, '#2f6fd8', 8.2), balloon(sets.cls, -8.4, -9, '#f2c230')];
const tv = group(sets.cls, -1.2, 0, -10.4);
{ box(tv, dark, 0, 1.2, 0, 3.6, 2.4, 1.6); box(tv, dark, 0, 4.5, 0, 5.4, 3.3, .35);
  box(tv, new THREE.MeshBasicMaterial({ map: canvasTex(320, 200, (c, w, h) => { c.fillStyle = '#6fc8ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#4fbf5a'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#8a5a34'; c.fillRect(w * .55, h * .45, w * .2, h * .08); c.fillStyle = '#e0262a'; c.fillRect(w * .2, h * .5, w * .1, h * .2); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(w * .65, h * .3, 12, 0, 7); c.fill(); }) }), 0, 4.5, .19, 5.0, 2.9, .02, { cast: false }); }
const party = group(sets.cls, 0, 0, 0); // confetti
const conf = [...Array(40)].map((_, i) => box(party, plastic(['#e0262a', '#2f6fd8', '#f2c230', '#3fae5a', '#8a6ad0'][i % 5]), 0, 0, 0, .25, .25, .05, { cast: false }));
// home: dinner table
interior('din', '#f3d98b', '#9a6b45');
{ windowAt('din', -7, 7.4, '#c83a4a'); table('din', 0, -6.6, 7, 3); plate('din', -2, -6.4); plate('din', 2, -6.4); }
sets.din.children.filter((m) => m.material?.color?.getHexString?.() === '9fd0ff').forEach((m) => { m.material = plastic('#1d2f60', { emissive: '#1d2f60', ei: .4 }); });
const hwHome = pile(sets.din, 0, 2.52, -6.8, 16);
// the street at night (other kids' houses)
place('st'); street('st', { len: 300, houses: [{ x: -9, side: -1, color: '#c9b6e4', door: '#9b2f2a' }, { x: 9, side: -1, color: '#bfe0b2', door: '#2f5a3a' }, { x: -34, side: -1 }, { x: 34, side: -1 }], lamps: [-21, 21], trees: [] });
const appT = app('appT', 'RATE YOUR TEACHER', 'MISTER STONE'), appK = app('appK', 'NEW: RATE YOUR KID', 'YOUR KID FAILED A TEST');
// ------------------------------------------------------------ cast
const B = hero();
const stone = person('stone', { skin: 'light', shirt: '#6a7a4a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#3a2418', hair: 'short', hairColor: '#9a9a9a', glasses: true, scale: 1.04 });
const kidA = person('kidA', { skin: 'tan', shirt: '#5ab0e8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'bun', hairColor: '#3a2418', scale: .8 });
const kidB = person('kidB', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .8 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#2a9a8a', shirtStyle: 'dress', pants: '#2a9a8a', shoes: '#6b4a2a', hair: 'long', hairColor: '#3a2418', scale: .98 });
const bPhone = phoneIn(B), mPhone = phoneIn(mom), sPlate = plateIn(stone), bPlate = plateIn(B);
const pads = [B, kidA, kidB].map(controller);
// ------------------------------------------------------------ times
const T = { boom: W(1, 'boom'), pile: W(2, 'pile'), one: W(3, 'one'), cook: W(4, 'cookies'), two: W(4, 'two'), canc: W(5, 'canceled'), three: W(5, 'three'),
  games: W(6, 'video'), four: W(6, 'four'), pz: W(7, 'pizza'), five: W(7, 'five'), test: W(8, 'math'), fail: W(9, 'failed'), rate: W(10, 'rate'),
  kOne: W(11, 'one'), mine: W(11, 'mine'), mCook: W(12, 'cookies'), did: W(12, 'did'), hw: W(13, 'homework'), beg: W(14, 'begs'), end5: W(14, 'five') };
// ratings over heads
const P0 = [3, -6.2], PB = [-3.2, -5.0], PA = [-6.0, -6.8], PK = [-.8, -7.8];
[[3, 0, L(1)], [3, T.boom, T.one], [1, T.one, T.two], [2, T.two, T.three], [3, T.three, T.four], [4, T.four, T.five], [5, T.five, L(10)], [5, T.end5, 1e9]]
  .forEach(([n, a, b]) => starFloat('cls', 'stone', n, a, b));
starFloat('st', 'kidA', 1, T.kOne, 1e9); starFloat('st', 'kidB', 1, T.kOne + .25, 1e9);
starFloat('din', 'B', 1, T.mine, 1e9);
const papers = [['B', 0], ['kidA', .2], ['kidB', .4]].map(([w, d]) => float('cls', w, 'F', T.fail + d, L(10), { w: 2.0, h: 2.0, ink: '#e0262a', edge: '#22232b', stick: 1.6, dy: 7.4 }));
// ------------------------------------------------------------ action
act(B, [...hidden('cls', PB, 60, L(0)), { t: L(0), do: 'point', face: 'smile', yaw: 40 },
  { t: L(1), do: 'hold', face: 'smile', yaw: 30 }, { t: T.boom, do: 'point', face: 'grin', yaw: 50 },
  { t: L(2), do: 'idle', face: 'neutral', yaw: 60 }, { t: T.pile, do: 'gasp', face: 'worried' },
  { t: L(3), do: 'hold', face: 'determined', yaw: 40 }, { t: T.one, do: 'cheer', face: 'grin' },
  { t: L(4), do: 'idle', face: 'surprised', yaw: 60 }, { t: T.two, do: 'eat', face: 'grin' },
  { t: L(5), do: 'cheer', face: 'laugh' }, { t: L(6), do: 'hold', face: 'grin', yaw: 20 }, { t: L(7), do: 'cheer', face: 'laugh', yaw: 50 },
  { t: L(8), do: 'gasp', face: 'worried', yaw: 30 }, { t: L(9), do: 'sad', face: 'cry', yaw: 20 }, gone(L(10)),
  put('din', T.mine - .02, [-2.6, -4.2], 30), { t: T.mine, do: 'sad', face: 'sad' },
  { t: L(12), do: 'hold', face: 'hopeful', yaw: 55 }, { t: T.did, do: 'sad', face: 'worried' },
  { t: L(13), do: 'sad', face: 'sad', yaw: 40 }, gone(L(14)),
  put('cls', L(14), PB, 60), { t: L(14), do: 'reachup', face: 'hopeful' }, { t: T.end5, do: 'cheer', face: 'grin' },
  { t: L(15), do: 'idle', face: 'smile', yaw: 15 }, { t: W(15, 'you'), do: 'point', face: 'grin' }]);
act(stone, [...hidden('cls', P0, -60, L(0)), { t: L(0), do: 'talk', face: 'neutral' },
  { t: L(1), do: 'idle', face: 'neutral', yaw: -40 }, { t: T.boom, do: 'gasp', face: 'surprised' },
  { t: L(2), do: 'point', face: 'determined', yaw: -60 }, { t: L(3), do: 'idle', face: 'neutral' }, { t: T.one, do: 'sad', face: 'cry' },
  { t: L(4), do: 'hold', face: 'hopeful', yaw: -55 }, { t: T.two, do: 'hold', face: 'smile' },
  { t: L(5), do: 'cheer', face: 'grin', yaw: -40 }, { t: L(6), do: 'shrug', face: 'smile', yaw: -60 }, { t: L(7), do: 'cheer', face: 'laugh', yaw: -50 },
  { t: L(8), do: 'talk', face: 'determined', yaw: -60 }, { t: L(9), do: 'gasp', face: 'surprised' }, gone(L(10)),
  put('cls', L(14), P0, -60), { t: L(14), do: 'idle', face: 'surprised' }, { t: W(14, 'homework'), do: 'point', face: 'grin' }, { t: T.end5, do: 'cheer', face: 'laugh' }]);
const kid = (a, pos, yaw) => [...hidden('cls', pos, yaw, L(0)), { t: L(0), do: 'idle', face: 'smile' }, { t: T.pile, do: 'gasp', face: 'worried' },
  { t: L(3), do: 'hold', face: 'determined' }, { t: T.one, do: 'cheer', face: 'grin' }, { t: T.two, do: 'eat', face: 'grin' }, { t: L(5), do: 'cheer', face: 'laugh' },
  { t: L(6), do: 'hold', face: 'grin' }, { t: L(7), do: 'cheer', face: 'laugh' }, { t: L(8), do: 'gasp', face: 'worried' }, { t: L(9), do: 'sad', face: 'cry' }, gone(L(10))];
act(kidA, [...kid(kidA, PA, 55), put('st', L(11), [-4.2, -9.6], 15), { t: L(11), do: 'sad', face: 'sad' }, { t: T.kOne, do: 'sad', face: 'cry' }, gone(T.mine - .02),
  put('cls', L(14), PA, 55), { t: L(14), do: 'reachup', face: 'hopeful' }, gone(T.end5 - .06)]);
act(kidB, [...kid(kidB, PK, 40), put('st', L(11), [4.2, -9.6], -15), { t: L(11), do: 'sad', face: 'sad' }, { t: T.kOne + .25, do: 'sad', face: 'cry' }, gone(T.mine - .02),
  put('cls', L(14), PK, 40), { t: L(14), do: 'reachup', face: 'hopeful' }, gone(T.end5 - .06)]);
act(mom, [...hidden('din', [2.8, -4.4], -40, L(10)), { t: L(10), do: 'hold', face: 'surprised' }, { t: T.rate, do: 'hold', face: 'determined' },
  { t: L(11), do: 'idle', face: 'determined', yaw: -50 }, { t: L(12), do: 'shrug', face: 'neutral', yaw: -55 }, { t: T.did, do: 'idle', face: 'determined' },
  { t: L(13), do: 'point', face: 'determined', yaw: -80 }, gone(L(14))]);
// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  bPhone.visible = win(tt, L(1), T.boom) || win(tt, L(3), T.one + .4);
  mPhone.visible = win(tt, L(10), L(11));
  sPlate.visible = win(tt, T.cook - .1, L(5)); bPlate.visible = win(tt, L(12), L(13));
  pads.forEach((p) => { p.visible = win(tt, L(6), L(7)); }); tv.visible = win(tt, T.games - .1, L(7));
  pop(hwDesk, tt, T.pile, L(5)); pop(hwEnd, tt, W(14, 'homework'), 1e9); pop(hwHome, tt, T.hw, 1e9);
  pop(noHw, tt, T.canc, L(6)); pop(test, tt, T.test, L(9));
  pizzas.forEach((p) => pop(p, tt, T.pz, L(8))); balloons.forEach((b) => pop(b, tt, T.pz, L(8)));
  conf.forEach((c, i) => { const u = (tt - T.five - (i % 8) * .05) / 1.6; c.visible = u >= 0 && u < 1 && tt < L(8) - .05; if (c.visible) { c.position.set(-6 + (i * 1.37) % 14, 12 - u * 11 + (i % 5) * .6, -9 + (i * .71) % 6); c.rotation.set(u * 9 + i, i, u * 5); } });
  appT.forEach((m, n) => { m.visible = n === clamp(Math.floor((tt - L(1) - .3) / .3), 0, 3); });
  appK.forEach((m, n) => { m.visible = n === (tt < T.rate + .2 ? 0 : 1); });
  tickFloats(tt, s);
}
const S = shooter(tick);
const sA = (n = 5) => anchor('cls', P0[0], 6.9 * 1.04, P0[1], 4, 1.4);   // Mister Stone's rating board
const kidsA = anchor('cls', -3.4, 2.2, -6.4, 7, 4);
S(0, 'cls', { fit: ['B', 'kidA', 'kidB', 'stone', sA()], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { tag: 'hook: stars over the teacher' });
S(L(1), 'appT', { ...ins(20) }, { tag: 'tap the stars' });
S(T.boom - .05, 'cls', { fit: ['stone', sA()], yaw: -20, height: 1.0, fov: 40, move: 'push' }, { tag: 'it floats over his head' });
S(L(2), 'cls', { fit: ['stone', sA(), anchor('cls', 5.4, 3, -7.6, 4.4, 3)], yaw: -10, height: 1.6, fov: 42, move: 'push' }, { tag: 'Mister Stone' });
S(T.pile - .05, 'cls', { fit: [anchor('cls', 5.4, 3.8, -7.6, 4.4, 4), 'B', 'kidA', 'kidB', 'stone', sA()], yaw: 0, height: 2.4, fov: 44, move: 'push' }, { tag: 'a huge pile of homework' });
S(L(3), 'cls', { fit: ['B', 'kidA', 'kidB', 'stone', sA()], yaw: 0, height: 1.4, fov: 42, move: 'push' }, { tag: 'the class taps one star' });
S(T.one - .05, 'cls', { fit: ['stone', sA()], yaw: -15, height: 1.0, fov: 40, move: 'push' }, { tag: 'one star' });
S(L(4), 'cls', { fit: ['stone', sA(), 'B', 'kidA', 'kidB'], yaw: -8, height: 1.4, fov: 44, move: 'push' }, { tag: 'cookies' });
S(T.two - .05, 'cls', { fit: ['stone', sA()], yaw: -20, height: 1.0, fov: 40, move: 'push' }, { tag: 'two stars' });
S(L(5), 'cls', { fit: ['stone', sA(), noHw], yaw: 0, height: 1.4, fov: 44, move: 'push' }, { tag: 'no homework' });
S(L(6), 'cls', { fit: ['B', 'kidA', 'kidB', tv, 'stone', sA()], yaw: 0, height: 2.0, fov: 44, move: 'push' }, { tag: 'video games' });
S(T.four - .05, 'cls', { fit: ['stone', sA()], yaw: -15, height: 1.0, fov: 40, move: 'push' }, { tag: 'four stars' });
S(L(7), 'cls', { fit: ['stone', sA(), 'B', 'kidA', 'kidB', anchor('cls', 5.4, 3, -7.6, 5, 3)], yaw: -5, height: 2.2, fov: 46, move: 'push' }, { tag: 'pizza party' });
S(T.five - .05, 'cls', { fit: ['stone', sA()], yaw: -20, height: 1.0, fov: 42, move: 'push' }, { tag: 'five stars' });
S(L(8), 'cls', { fit: ['B', 'kidA', 'kidB', test, 'stone', sA()], yaw: 0, height: 1.6, fov: 46, move: 'push' }, { tag: 'math test' });
S(L(9), 'cls', { fit: ['B', 'kidA', 'kidB', 'stone', sA(), anchor('cls', -3.4, 7.2, -6.4, 9, 2.6)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'we all failed' });
S(L(10), 'din', { fit: ['mom', anchor('din', 2.8, 3, -5.4, 4, 3)], yaw: -15, height: 1.0, fov: 40, move: 'push' }, { tag: 'mom finds the app' });
S(T.rate - .05, 'appK', { ...ins(20) }, { tag: 'rate your kid' });
S(L(11), 'st', { fit: ['kidA', 'kidB', anchor('st', 0, 6.4, -9.6, 12, 2)], yaw: 0, height: 2, fov: 46, move: 'push' }, { look: 'dusk', tag: 'every kid one star' });
S(T.mine - .02, 'din', { fit: ['B', anchor('din', -2.6, 5.8, -4.2, 4, 1.4)], yaw: 15, height: 1.0, fov: 40, move: 'push' }, { tag: 'one star at dinner' });
S(L(12), 'din', { fit: ['B', 'mom', anchor('din', -2.6, 5.8, -4.2, 4, 1.4)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'cookies for mom' });
S(L(13), 'din', { fit: ['B', 'mom', anchor('din', 0, 3.6, -6.8, 3, 3)], yaw: 0, height: 2.0, fov: 44, move: 'push' }, { tag: 'do your homework' });
S(L(14), 'cls', { fit: ['B', 'kidA', 'kidB', 'stone'], yaw: 0, height: 1.8, fov: 46, move: 'push' }, { tag: 'the class begs for homework' });
S(T.end5 - .05, 'cls', { fit: ['stone', sA(), anchor('cls', 6.7, 4.6, -7.4, 2.4, 5)], yaw: -28, height: 1.2, fov: 42, move: 'push' }, { tag: 'five stars for homework' });
S(L(15), 'cls', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
[0, 1, 2].forEach((k) => cue(L(1) + .3 + k * .3, 'tap', { db: -12 }));
cue(T.boom, 'ding', { db: -6 });
cue(T.pile, 'thud', { db: -9 });
cue(T.one, 'ding', { db: -7 });
cue(T.cook, 'plate', { db: -11 });
cue(T.two, 'ding', { db: -9 });
cue(T.canc, 'paper', { db: -10 });
cue(T.three, 'ding', { db: -9 });
cue(T.four, 'ding', { db: -9 });
cue(T.pz, 'poof', { db: -10 });
cue(T.five, 'ding', { db: -6 });
cue(T.fail, 'paper', { db: -9 });
cue(T.rate, 'ding', { db: -8 });
cue(T.kOne, 'ding', { db: -9 });
cue(T.mine, 'ding', { db: -7 });
cue(T.mCook, 'plate', { db: -11 });
cue(T.hw, 'thud', { db: -9 });
cue(W(14, 'homework'), 'thud', { db: -10 });
cue(T.end5, 'ding', { db: -6 });
