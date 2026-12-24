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
// ------------------------------------------------------------ sets
const hs = street1(['#f2b8b0', '#a9d3e8', '#f3d98b']); const [, nHouse] = hs;
const liv = interior('liv', '#e9d8c0', '#9a6b45'); windowAt('liv', -9, 7.4);
const sofa = couch(liv, -7.5, -6, '#4a8a6a', 8);
// the baby video on a big TV: baby Nina in a duck costume, sitting in a bowl of spaghetti
const tvTex = canvasTex(640, 480, (c, w, h) => {
  c.fillStyle = '#bfe4ff'; c.fillRect(0, 0, w, h);
  const el = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * PI); c.fill(); };
  el(320, 235, 135, 125, '#ffd21e');                 // duck hood
  el(320, 345, 120, 90, '#ffd21e');                  // duck body
  el(320, 250, 85, 80, '#8d5a3c');                   // baby face
  el(292, 238, 10, 14, '#1a1a1a'); el(348, 238, 10, 14, '#1a1a1a'); el(320, 282, 22, 14, '#d65a5a');
  el(320, 140, 55, 24, '#ff8a1e'); el(285, 112, 12, 16, '#1a1a1a'); el(355, 112, 12, 16, '#1a1a1a');   // beak and duck eyes
  c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(110, 340); c.lineTo(530, 340); c.quadraticCurveTo(500, 470, 320, 470); c.quadraticCurveTo(140, 470, 110, 340); c.fill();   // bowl
  c.strokeStyle = '#f2c95a'; c.lineWidth = 11; c.lineCap = 'round';
  for (let i = 0; i < 30; i++) { const x = 140 + (i * 67) % 340; c.beginPath(); c.moveTo(x, 345 - (i % 5) * 8); c.bezierCurveTo(x + 40, 300, x - 20, 390, x + 30 - (i % 3) * 30, 395); c.stroke(); }
  for (let i = 0; i < 9; i++) el(160 + (i * 83) % 320, 345 + (i * 17) % 34, 17, 13, '#d8262a');
  c.strokeStyle = '#f2c95a'; c.lineWidth = 9; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(265 + i * 35, 180); c.quadraticCurveTo(250 + i * 45, 205, 275 + i * 30, 215); c.stroke(); }   // spaghetti on the head
}, { scale: 2 });
const tv = group(liv, 2.4, 6.2, -8.4); box(tv, plastic('#1c1d24', { rough: .3 }), 0, 0, -.15, 8.6, 6.6, .25); box(tv, new THREE.MeshBasicMaterial({ map: tvTex, fog: false }), 0, 0, 0, 8.0, 6.0, .06, { cast: false }); box(tv, plastic('#3a2a20'), 0, -4.4, -.3, 2, 2.4, .8);

// ------------------------------------------------------------ cast
const B = hero();
const nina = person('nina', { skin: 'brown', shirt: '#2fb5a8', shirtStyle: 'tee', pants: '#7a4fd0', shoes: '#f4f1ea', hair: 'bun', hairColor: '#1a120c', scale: .84 });
const girl = person('girl', { skin: 'light', shirt: '#ff5fa8', shirtStyle: 'dress', pants: '#ff5fa8', shoes: '#f4f1ea', hair: 'long', hairColor: '#c8642a', scale: .82 });
const guy = person('guy', { skin: 'tan', shirt: '#3d9be8', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e84a4a', hair: 'curly', hairColor: '#3a2418', scale: .86 });
const waiter = person('waiter', { skin: 'warm', shirt: '#f4f1ea', shirtStyle: 'apron', pants: '#1c1d24', shoes: '#111116', hair: 'short', hairColor: '#2a1c14' });
const teacher = person('teacher', { skin: 'light', shirt: '#2f5a7a', shirtStyle: 'cardigan', shirt2: '#ffffff', pants: '#5a5a66', shoes: '#2a2a2e', hair: 'bun', hairColor: '#8a8a8a', glasses: true });
const nmom = person('nmom', { skin: 'brown', shirt: '#f08a3a', shirtStyle: 'dress', pants: '#f08a3a', shoes: '#6b4a2a', hair: 'curly', hairColor: '#1a120c' });
const bmom = person('bmom', { skin: '#c68a5e', shirt: '#9a5fd0', shirtStyle: 'dress', pants: '#9a5fd0', shoes: '#e86a5a', hair: 'long', hairColor: '#5a3a22' });
const kidB = person('kidB', { skin: 'dark', shirt: '#3fae5a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'short', hairColor: '#1a120c', scale: .8 });
const kidC = person('kidC', { skin: 'light', shirt: '#d8262a', shirtStyle: 'tee', pants: '#24262e', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#f2d060', scale: .8 });
// ------------------------------------------------------------ props
// outdoor cafe table for the waiter
const caft = group(sets.st, 2.6, .4, -10.4); { cyl(caft, white, 0, 2.2, 0, 1.3, .2, { seg: 24 }); cyl(caft, plastic('#5a5a66'), 0, 1.1, 0, .16, 2.2, { seg: 8 }); }
const tray = group(waiter.armR.k, 0, -1.3, .7); cyl(tray, plastic('#c8c8cc', { rough: .2 }), 0, 0, 0, 1.0, .1, { seg: 24 }); sph(tray, plastic('#e8b05a'), 0, .35, 0, .5, { s: [1, .7, 1] });
const tp = group(nina.legR.k, 0, -.95, -.2); { box(tp, white, 0, 0, -.2, .95, .08, .8, { cast: false }); for (let i = 0; i < 7; i++) box(tp, white, Math.sin(i * 1.3) * .18, -.02, -.95 - i * .75, .75, .06, .8, { cast: false }); }
const tape = group(bmom.armR.k, 0, -1.2, .7); { box(tape, plastic('#1c1d24'), 0, 0, 0, 1.7, 1.1, .35); for (const x of [-.4, .4]) cyl(tape, white, x, 0, .2, .26, .06, { seg: 14 }).rotation.x = PI / 2; }
const boxSign = group(sets.st, 0, 0, 0); const vids = board(boxSign, 'BABY\nVIDEOS', 2.6, 1.7, { bg: '#c8a060', ink: '#3a2410' });
door(nHouse, [[0, 0], [W(10, 'opened') - .1, 100], [L(11) + .5, 0]]);
const imfine = bubble('st', 'I DO NOT CARE!', -1.6, 7.8, -12, 5.4, W(4, 'nothing'), W(4, 'ignored') - .15);
const himom = bubble('st', 'HI, MOM!', 2.0, 7.2, -12, 3.8, W(5, 'called'), L(6));
const haha = bubble('st', 'HA HA HA!', -23.4, 8.6, -12, 4.6, L(14), W(14, 'until'));

const warn = { bg: '#ffd21e', ink: '#111116', edge: '#111116', warn: true };
const wf = (set, who, text, t0, t1, o = {}) => float(set, who, text, t0, t1, { ...warn, w: 4.8, h: 1.9, dy: 7.2, ...o });
wf('st', 'B', 'WARNING!', W(0, 'warning'), L(1));
wf('st', 'B', 'DO NOT\nWAVE BACK', W(1, 'do'), L(2));
wf('st', 'nina', 'DO NOT\nTRIP', L(2), L(3), { w: 4.2 });
wf('st', 'nina', 'DO NOT SAY\nYOU TOO', L(3), W(3, 'do', 2) - .05);
wf('st', 'nina', 'DO NOT CALL\nHER MOM', W(3, 'do', 2) - .05, L(4));
wf('st', 'nina', 'STOP!', W(4, 'ignored'), L(5), { w: 3.4 });
wf('st', 'nina', 'DO NOT ENTER\nYOUR HOUSE', W(7, 'warning'), L(10), { w: 8.6, h: 3.2, dy: 8.4 });
wf('st', 'B', 'DO NOT\nGO HOME', W(14, 'warning'), W(15, 'your') - .05, { w: 5.0, h: 2.2, dy: 7.4 });

// ------------------------------------------------------------ action
act(B, [...hidden('st', [0, -12], 0, L(0)), { t: L(0), do: 'idle', face: 'smile' }, { t: W(0, 'warning'), do: 'gasp', face: 'surprised' },
  { t: L(1), do: 'idle', face: 'smile' }, { t: W(1, 'waves'), do: 'wave', face: 'grin' }, { t: W(1, 'boom'), do: 'gasp', face: 'worried' }, gone(L(2)),
  put('st', L(9), [-3.6, -12.6], 40), { t: L(9), do: 'reach', face: 'worried' }, gone(L(11)),
  put('st', L(14), [-24, -11.4], 0), { t: L(14), do: 'laugh', face: 'laugh' }, { t: W(14, 'warning'), do: 'idle', face: 'surprised' }, { t: L(15), do: 'gasp', face: 'worried' },
  { t: W(15, 'videos') + .1, do: 'run', path: [[-38, -9]], speed: 13, face: 'worried' },
  put('st', L(16), [0, -9], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'you'), do: 'point', face: 'grin' }]);
act(guy, [...hidden('st', [-4.6, -12], 70, W(1, 'waves') - .2), { t: W(1, 'waves') - .2, do: 'wave', face: 'grin' }, gone(L(2))]);
act(girl, [...hidden('st', [4.2, -13.4], -70, W(1, 'girl') - .35), { t: W(1, 'girl') - .35, do: 'wave', face: 'grin' }, gone(L(2))]);
act(nina, [...hidden('st', [-1.2, -12], 5, L(2)), { t: L(2), do: 'idle', face: 'smile' }, { t: W(2, 'obey'), do: 'idle', face: 'determined' },
  { t: L(3), do: 'idle', face: 'worried' }, { t: L(4), do: 'shrug', face: 'grin' }, { t: W(4, 'ignored'), do: 'idle', face: 'determined' },
  { t: L(5), do: 'wave', face: 'grin' }, { t: W(5, 'called'), do: 'wave', face: 'laugh' },
  put('st', L(6), [-4.8, -9], 90), { t: L(6), do: 'walk', path: [[1.0, -9]], speed: 3.2, face: 'grin', endYaw: 30 }, { t: W(6, 'care'), do: 'shrug', face: 'grin' },
  put('st', L(7), [2.6, -10], 180), { t: L(7), do: 'idle', face: 'smile', yaw: 10 }, { t: W(7, 'warning'), do: 'idle', face: 'surprised', lookUp: 18 },
  { t: L(9), do: 'idle', face: 'determined' }, { t: L(10), do: 'walk', path: [[2.6, -16.9]], speed: 5, face: 'determined' }, gone(W(10, 'anyway') + .35),
  put('liv', L(13), [-7.4, -4.0], 0), { t: L(13), do: 'fall', face: 'cry', tilt: -1.5 }, gone(L(14))]);
act(waiter, [...hidden('st', [4.6, -11], -60, L(3)), { t: L(3), do: 'hold', face: 'smile' }, gone(W(3, 'do', 2) - .05)]);
act(teacher, [...hidden('st', [2.6, -11.4], -45, W(3, 'do', 2) - .05), { t: W(3, 'do', 2) - .05, do: 'talk', face: 'neutral' }, gone(L(4)),
  put('st', W(5, 'called'), [3.4, -11.6], -40), { t: W(5, 'called'), do: 'gasp', face: 'surprised' }, gone(L(6))]);
act(kidB, [...hidden('st', [5.4, -12.4], -55, L(5)), { t: L(5), do: 'laugh', face: 'laugh' }, gone(W(5, 'called') - .1),
  put('st', L(9), [8.2, -13.2], -60), { t: L(9), do: 'reach', face: 'worried' }, gone(L(11)),
  put('liv', L(11), [-1.4, -5.6], 20), { t: L(11), do: 'laugh', face: 'laugh' }, gone(L(12))]);
act(kidC, [...hidden('st', [-6.6, -9.5], 40, L(9)), { t: L(9), do: 'gasp', face: 'worried' }, gone(L(10)),
  put('liv', L(11), [4.4, -3.8], -20), { t: L(11), do: 'laugh', face: 'laugh' }, gone(L(12))]);
act(nmom, [...hidden('liv', [8.0, -5.2], -35, L(11)), { t: L(11), do: 'point', face: 'grin' }, gone(L(12))]);
act(bmom, [...hidden('st', [-19.6, -11], -60, L(15)), { t: L(15), do: 'hold', face: 'grin' }, { t: W(15, 'found'), do: 'reach', face: 'laugh' }, gone(L(16))]);

// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  caft.visible = win(tt, L(3), W(3, 'do', 2)); tray.visible = caft.visible;
  tp.visible = win(tt, L(6), L(9));
  tape.visible = win(tt, W(15, 'your') - .05, L(16));
  boxSign.visible = tape.visible; boxSign.position.set(-19.4, 6.6, -10.6);
  sofa.position.y = win(tt, L(13), L(14)) ? 1.5 : 0;
  tickFloats(tt, s);
}
const S = shooter(tick);
S(0, 'st', { fit: ['B', anchor('st', 0, 6.6, -12, 5.2, 2.4)], yaw: 0, height: .8, fov: 42, margin: .06, move: 'push' }, { tag: 'hook: a warning pops up' });
S(L(1), 'st', { fit: ['B', 'guy', anchor('st', 0, 6.6, -12, 5.2, 2.4)], yaw: 0, height: 1.4, fov: 46, move: 'push' }, { tag: 'someone waves' });
S(W(1, 'girl') - .3, 'st', { fit: ['guy', 'B', 'girl'], yaw: 0, height: 2.0, fov: 46, margin: .05 }, { tag: 'it was for the girl behind' });
S(L(2), 'st', { fit: ['nina', anchor('st', -1.2, 6.6, -12, 4.6, 2.4)], yaw: 6, height: .8, fov: 42, move: 'push' }, { tag: 'Nina obeys' });
S(L(3), 'st', { fit: ['nina', 'waiter', anchor('st', -1.2, 6.6, -12, 5.2, 2.4)], yaw: -4, height: 1.4, fov: 46, move: 'push' }, { tag: 'the waiter' });
S(W(3, 'do', 2) - .05, 'st', { fit: ['nina', 'teacher', anchor('st', -1.2, 6.6, -12, 5.2, 2.4)], yaw: 4, height: 1.2, fov: 46, move: 'push' }, { tag: 'the teacher' });
S(L(4), 'st', { fit: ['nina', imfine], yaw: -5, height: .6, fov: 42, margin: .18 }, { tag: 'nothing embarrasses me' });
S(W(4, 'ignored') - .15, 'st', { on: 'nina', at: 'head', size: 'medium', zoom: 1.5, side: 0, height: .2, lookY: .9, move: 'push' }, { tag: 'she ignores them' });
S(L(5), 'st', { fit: ['nina', 'kidB'], yaw: -8, height: 1.4, fov: 42, move: 'push' }, { tag: 'she waves back' });
S(W(5, 'called') - .1, 'st', { fit: ['nina', 'teacher', himom], yaw: 0, height: 1.2, fov: 46, move: 'push' }, { tag: 'hi mom' });
S(L(6), 'st', { pos: [-6, 7, 4.5], look: [-2.6, 1.8, -9.4], pos2: [-4, 6.6, 4], look2: [-.6, 1.8, -9.4], fov: 46 }, { tag: 'toilet paper on her shoe' });
S(W(6, 'care') - .4, 'st', { fit: ['nina'], yaw: 15, height: .8, fov: 40, move: 'push' }, { tag: 'she does not care' });
S(L(7), 'st', { fit: ['nina', nHouse.win[2]], yaw: 0, height: 1.4, fov: 46 }, { tag: 'after school' });
S(W(7, 'warning') - .1, 'st', { fit: ['nina', anchor('st', 2.6, 4.8, -10, 9, 4)], yaw: 0, height: .6, fov: 46, margin: .08, move: 'push' }, { tag: 'the biggest warning' });
S(L(8), 'st', { fit: [anchor('st', 2.6, 4.8, -10, 9, 4.8)], yaw: 0, height: .6, fov: 44, margin: .04, move: 'push' }, { tag: 'do not enter your house' });
S(L(9), 'st', { fit: ['B', 'kidB', 'kidC', 'nina', anchor('st', 2.6, 8.4, -10, 9, 3.4)], yaw: 0, height: 2.6, fov: 48 }, { tag: 'the street begs' });
S(L(10), 'st', { pos: [-.4, 6, 2.6], look: [2.6, 4.2, -18], pos2: [0, 5.8, 1], fov: 46 }, { ext: 30, tag: 'she opens the door' });
S(L(11), 'liv', { fit: ['kidB', 'kidC', 'nmom', tv], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'the whole class inside' });
S(L(12), 'liv', { fit: [tv], yaw: 0, height: 0, fov: 40, margin: .06, move: 'push' }, { tag: 'baby Nina in a duck costume' });
S(L(13), 'liv', { fit: [sofa, anchor('liv', -7.4, 1.4, -1.6, 4, 2.4)], yaw: 10, height: 3.6, fov: 44, move: 'push' }, { tag: 'under the couch' });
S(L(14), 'st', { fit: ['B', haha], yaw: 6, height: .8, fov: 44, move: 'push' }, { tag: 'B laughs' });
S(W(14, 'until') - .05, 'st', { fit: ['B', anchor('st', -24, 6.8, -11.4, 5.4, 3)], yaw: 0, height: .4, fov: 42, move: 'push' }, { tag: 'my own warning' });
S(L(15), 'st', { fit: ['B', anchor('st', -24, 6.8, -11.4, 5.4, 3)], yaw: -14, height: .8, fov: 42, move: 'push' }, { tag: 'do not go home' });
S(W(15, 'your') - .05, 'st', { fit: ['bmom', vids], yaw: -20, height: 1.4, fov: 42, move: 'push' }, { tag: 'mom found the videos' });
S(L(16), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'B asks the viewer' });
