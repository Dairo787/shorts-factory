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
const dark = plastic('#1b1c22'), red = plastic('#e0262a', { rough: .35 });
const tags = new Set();
// the free time clock over a head: one board per value, each pops in when the clock changes; keys [[t, hours], ...]
const label = (v) => `FREE TIME\n${v} ${v === 1 ? 'HOUR' : 'HOURS'}`;
const inkOf = (v) => v >= 6 ? '#4fdc6a' : v >= 1 ? '#ffd21e' : '#ff4a4a';
function clock(set, who, keys) {
  keys.forEach(([t0, v], i) => { const t1 = keys[i + 1]?.[0] ?? 1e9;
    float(set, who, label(v), t0, t1, { w: 3.4, h: 1.7, bg: '#1b1c22', ink: inkOf(v), edge: inkOf(v), dy: 7.2 }); });
}
// counting down: values from-1 .. to+1 spread over [t0, t1), then `to` at t1
const steps = (t0, t1, from, to) => { const out = [], n = from - to; for (let k = 1; k < n; k++) out.push([t0 + (t1 - t0) * (k - 1) / (n - 1), from - k]); out.push([t1, to]); return out; };
// a phone in the right hand, screen drawn in code
function phoneProp(a, caseCol, draw) {
  const g = group(a.armR.k, 0, -1.05, .62); g.rotation.x = -1.1;
  box(g, plastic(caseCol, { rough: .35 }), 0, 0, 0, .95, 1.7, .14);
  const sm = new THREE.MeshBasicMaterial({ map: canvasTex(128, 224, draw), fog: false });
  for (const z of [.08, -.08]) box(g, sm, 0, 0, z, .8, 1.5, .02, { cast: false });   // the screen shows from either side
  g.visible = false; return g;
}
const scrRace = (c, w, h) => { c.fillStyle = '#6fc04a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b3d44'; c.fillRect(28, 0, 72, h); c.fillStyle = '#ffffff'; for (let y = 6; y < h; y += 34) c.fillRect(61, y, 6, 18);
  c.fillStyle = '#e0262a'; c.fillRect(40, 130, 22, 40); c.fillStyle = '#2f6fd8'; c.fillRect(68, 60, 22, 40); };
const scrHome = (c, w, h) => { c.fillStyle = '#7fb0ff'; c.fillRect(0, 0, w, h); const cols = ['#ffd21e', '#e0262a', '#4fdc6a', '#ffffff']; for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 4]; c.fillRect(14 + (i % 3) * 38, 20 + Math.floor(i / 3) * 46, 26, 26); } };
const scrPuzzle = (c, w, h) => { c.fillStyle = '#5a2f8a'; c.fillRect(0, 0, w, h); const cols = ['#ff4a8a', '#ffd21e', '#4fdc6a', '#4fb0ff']; for (let i = 0; i < 24; i++) { c.fillStyle = cols[(i * 7) % 4]; c.beginPath(); c.arc(22 + (i % 4) * 28, 30 + Math.floor(i / 4) * 32, 11, 0, 2 * PI); c.fill(); } };
const scrBall = (c, w, h) => { c.fillStyle = '#3fae5a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, w - 20, h - 20); c.beginPath(); c.moveTo(10, h / 2); c.lineTo(w - 10, h / 2); c.stroke();
  c.beginPath(); c.arc(w / 2, h / 2, 22, 0, 2 * PI); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(80, 70, 9, 0, 2 * PI); c.fill(); };
const showIn = (g, tt, spans) => { g.visible = spans.some(([a, b]) => win(tt, a, b)); };
function mowerAt(set) {
  const g = group(sets[set]); box(g, red, 0, .9, 0, 2.4, 1.0, 1.8); box(g, dark, 0, 1.5, 0, 1.2, .4, 1.0);
  for (const [x, z] of [[-.9, -1], [.9, -1], [-.9, 1], [.9, 1]]) { const w = cyl(g, dark, x, .45, z, .45, .3, { seg: 14 }); w.rotation.x = PI / 2; }
  bar(g, [-1.1, 1.2, -.7], [-2.6, 3.1, -.7], .09, dark); bar(g, [-1.1, 1.2, .7], [-2.6, 3.1, .7], .09, dark); bar(g, [-2.6, 3.1, -.8], [-2.6, 3.1, .8], .1, dark);
  g.visible = false; return g;
}
function bar(g, a, b, r, m) { const A0 = new THREE.Vector3(...a), B0 = new THREE.Vector3(...b), d = B0.clone().sub(A0); const c = cyl(g, m, 0, 0, 0, r, d.length(), { seg: 8 }); c.position.copy(A0).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; }
const brush = (a) => { const g = group(a.armR.k, 0, -1.1, .3); box(g, wood, 0, 0, .3, .2, .2, 1.0); box(g, plastic('#2f6fd8'), 0, 0, 1.0, .6, .25, .5); g.visible = false; return g; };
const sponge = (a) => { const g = group(a.armR.k, 0, -1.15, .3); box(g, plastic('#ffd21e'), 0, 0, 0, .8, .45, .6); g.visible = false; return g; };
const broom = (a) => { const g = group(a.armR.k, 0, -1.0, .3); cyl(g, wood, 0, -1.0, 0, .1, 4.2, { seg: 8 }); box(g, plastic('#d9a35a', { rough: 1 }), 0, -3.2, 0, 1.4, .9, .4); g.visible = false; return g; };
// ------------------------------------------------------------ sets
const homes = street1(['#a9d3e8', '#f3d98b', '#f6efe0']);
car('st', 11, -15, '#2f6fd8', 0);
for (const c of sets.st.children) if (c.isGroup && Math.abs(c.position.x - 12) < .01 && Math.abs(c.position.z + 13.5) < .01) c.visible = false;
fence('st', -13, -5.4, -11.6);
const paint = []; for (let x = -13, i = 0; x <= -5.4; x += .9, i++) paint.push(box(sets.st, plastic('#2f6fd8'), x, 1.0, -11.45, .5, 2.05, .1, { cast: false }));
const bucket = group(sets.st, 7.2, 0, -11.2); cyl(bucket, plastic('#e0262a'), 0, .7, 0, .7, 1.4, { r2: .85, seg: 16 }); sph(bucket, plastic('#ffffff'), 0, 1.45, 0, .65, { seg: 12 });
const suds = [[8.9, 2.2, -13], [8.9, 1.6, -14], [8.9, 2.6, -14.8], [8.9, 1.8, -12.2]].map(([x, y, z]) => sph(sets.st, plastic('#ffffff', { rough: .3 }), x, y, z, .45, { seg: 12 }));
const paintCan = group(sets.st, -9, 0, -13.6); cyl(paintCan, plastic('#c9c9cf'), 0, .55, 0, .55, 1.1, { seg: 16 }); cyl(paintCan, plastic('#2f6fd8'), 0, 1.12, 0, .5, .05, { seg: 16 });
const mower = mowerAt('st');
const monday = float('st', [0, 11.4, -13.6], 'MONDAY', L(2), L(3), { w: 4.6, h: 1.6, bg: '#ffffff', ink: '#2f6fd8' });
interior('home', '#f2e3c6', '#a8774a'); windowAt('home', 9.5, 7.4, '#3f8ad8');
couch(sets.home, 2.5, -8, '#c8503a');
{ const s = sets.home; box(s, plastic('#8a5a34'), 2.5, 1.15, -4.4, 4.4, .3, 2.4); for (const dx of [-1.9, 1.9]) for (const dz of [-.9, .9]) box(s, wood, 2.5 + dx, .5, -4.4 + dz, .3, 1.0, .3); }
const tableMine = group(sets.home, 2.0, 1.38, -4.2); tableMine.rotation.y = .3; box(tableMine, plastic('#2f6fd8', { rough: .35 }), 0, 0, 0, .95, .14, 1.7); box(tableMine, new THREE.MeshBasicMaterial({ map: canvasTex(128, 224, scrHome), fog: false }), 0, .08, 0, .8, .02, 1.5, { cast: false }).rotation.x = 0;
// TV on a stand by the back wall, turned a little towards the couch
const tv = group(sets.home, -5.4, 0, -9.6); tv.rotation.y = .45;
box(tv, wood, 0, 1.0, 0, 5.4, 2.0, 2.0); box(tv, dark, 0, 4.4, 0, 6.2, 3.8, .4);
const tvOff = box(tv, plastic('#22262e', { rough: .2 }), 0, 4.4, .22, 5.6, 3.2, .05, { cast: false });
const tvAd = board(tv, 'NEW!\nRACING GAME', 5.6, 3.2, { bg: '#ffd21e', ink: '#d8262a' }); tvAd.position.set(0, 4.4, .26);
const tvToon = box(tv, new THREE.MeshBasicMaterial({ map: canvasTex(280, 160, (c, w, h) => { c.fillStyle = '#7fd0ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#4fdc6a'; c.fillRect(0, 118, w, 42);
  c.fillStyle = '#ffd21e'; c.beginPath(); c.arc(140, 78, 44, 0, 2 * PI); c.fill(); c.fillStyle = '#1b1c22'; for (const x of [124, 156]) { c.beginPath(); c.arc(x, 68, 7, 0, 2 * PI); c.fill(); }
  c.strokeStyle = '#1b1c22'; c.lineWidth = 5; c.beginPath(); c.arc(140, 84, 22, .2, PI - .2); c.stroke(); }), fog: false }), 0, 4.4, .26, 5.6, 3.2, .05, { cast: false });
// a wall clock whose hands spin while hours go by
const wc = group(sets.home, 2.5, 9.4, -11.6);
{ const f = cyl(wc, plastic('#ffffff'), 0, 0, 0, 1.5, .2, { seg: 32 }); f.rotation.x = PI / 2; const r = cyl(wc, dark, 0, 0, -.05, 1.65, .15, { seg: 32 }); r.rotation.x = PI / 2;
  for (let i = 0; i < 12; i++) box(wc, dark, Math.sin(i * PI / 6) * 1.25, Math.cos(i * PI / 6) * 1.25, .12, .12, .3, .04, { cast: false }); }
const hm = group(wc, 0, 0, .16), hh = group(wc, 0, 0, .18); box(hm, dark, 0, .55, 0, .1, 1.1, .04, { cast: false }); box(hh, dark, 0, .38, 0, .16, .76, .04, { cast: false });
phone('scr', '#2f6fd8', 'SCREEN TIME', 'RACING GAME\n10 HOURS', "DAD'S PHONE");
// ------------------------------------------------------------ cast
const me = hero();
const dad = person('dad', { skin: 'tan', shirt: '#2f8a4a', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'short', hairColor: '#3b2a20', scale: 1.0 });
const mom = person('mom', { skin: 'tan', shirt: '#8a4ad0', shirtStyle: 'cardigan', shirt2: '#f7f4ee', pants: '#3d3f52', shoes: '#2a2a2e', hair: 'long', hairColor: '#6a3a22', scale: .95 });
const kid = person('kid', { skin: 'light', shirt: '#e8503a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'cap', hairColor: '#2f6fd8', scale: .78 });
const pKid = phoneProp(kid, '#1b1c22', scrHome), broomKid = broom(kid);
const pDadB = phoneProp(me, '#1b1c22', scrRace), pMineB = phoneProp(me, '#2f6fd8', scrHome);
const pDadD = phoneProp(dad, '#1b1c22', scrHome), pMomD = phoneProp(dad, '#ff6fae', scrBall);
const pDadM = phoneProp(mom, '#1b1c22', scrRace), pMineM = phoneProp(mom, '#2f6fd8', scrPuzzle);
const brushB = brush(me), brushD = brush(dad), spongeD = sponge(dad);
// ------------------------------------------------------------ action
const mowEnd = W(9, 'wash') - .1, momMowEnd = L(18) - .1;
act(kid, [...hidden('st', [-14, -8.8], 0, L(0)), { t: L(0), do: 'hold', face: 'smile' }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised' },
  put('st', L(3), [-14, -8.8], 10), { t: L(3), do: 'sad', face: 'cry' }, gone(L(4))]);
act(me, [...hidden('st', [-4.2, -13], 10, L(2)), { t: L(2), do: 'idle', face: 'smile' }, { t: W(2, 'ten'), do: 'cheer', face: 'grin' }, gone(L(3)),
  put('home', L(4), [.4, -8.2], 0), { t: L(4), ...sit({ face: 'hopeful', look: [-5.4, 4.4, -9.6] }) },
  { t: L(5), ...sit({ face: 'determined', look: [4.6, 4.2, -8.2] }) },
  { t: L(6), ...sit({ arms: 'hold', face: 'grin' }) }, { t: L(7), ...sit({ arms: 'hold', face: 'laugh' }) }, gone(L(8)),
  put('home', W(9, 'while') - .05, [.4, -8.2], 0), { t: W(9, 'while') - .05, ...sit({ face: 'laugh', look: [-5.4, 4.4, -9.6] }) }, gone(L(10)),
  put('home', L(12), [0, -6.4], -70), { t: L(12), do: 'hold', face: 'smile' }, { t: W(12, 'took'), do: 'gasp', face: 'surprised' }, { t: W(12, 'said'), do: 'sad', face: 'sad' },
  put('home', L(13), [-.9, -5.6], 40), { t: L(13), do: 'idle', face: 'worried', look: [4.6, 3.4, -8.2] }, { t: L(14), do: 'gasp', face: 'cry' },
  put('st', W(14, 'sunday') - .05, [-11, -13], 0), { t: W(14, 'sunday') - .05, do: 'reach', face: 'sad' }, gone(L(15)),
  put('st', L(18), [-1, -8.8], 0), { t: L(18), do: 'idle', face: 'smile' }, { t: W(18, 'own'), do: 'shrug', face: 'grin' }, { t: W(18, 'elses'), do: 'point', face: 'grin' }]);
act(dad, [...hidden('st', [0, -13.4], 0, L(2)), { t: L(2), do: 'idle', face: 'neutral' }, { t: W(2, 'ten'), do: 'cheer', face: 'smile' }, gone(L(3)),
  put('home', L(5), [4.6, -8.2], 0), { t: L(5), ...sit({ arms: 'hold', face: 'smile' }) }, gone(L(6)),
  put('home', L(8), [-4, -5], 20), { t: L(8), do: 'idle', face: 'neutral' }, { t: W(8, 'dropped'), do: 'gasp', face: 'surprised' }, { t: W(8, 'zero'), do: 'sad', face: 'cry' }, gone(L(9)),
  put('st', L(9), [-10, -14.2], 90), { t: L(9), do: 'walk', path: [[-2, -14.2]], speed: 8 / (mowEnd - L(9)), face: 'sad' },
  put('st', W(9, 'wash') - .05, [7.9, -13.4], 90), { t: W(9, 'wash') - .05, do: 'reach', face: 'sad' }, gone(W(9, 'while') - .05),
  put('st', L(10), [6.4, -12.4], -10), { t: L(10), do: 'talk', face: 'worried' }, { t: W(10, 'phone'), do: 'shrug', face: 'worried' }, gone(L(11)),
  put('st', W(14, 'sunday') - .05, [-7.2, -13], 0), { t: W(14, 'sunday') - .05, do: 'reach', face: 'sad' }, gone(L(15)),
  put('home', L(16), [.4, -8.2], 0), { t: L(16), ...sit({ arms: 'hold', face: 'grin' }) }, { t: W(16, 'football'), ...sit({ arms: 'stretch', face: 'laugh' }) }, gone(L(17)),
]);
act(mom, [...hidden('st', [4.2, -13], -10, L(2)), { t: L(2), do: 'idle', face: 'smile' }, { t: W(2, 'ten'), do: 'cheer', face: 'grin' }, gone(L(3)),
  put('home', L(11), [-3.2, -5.2], 15), { t: L(11), do: 'hold', face: 'neutral' }, { t: W(11, 'found'), do: 'gasp', face: 'surprised' },
  put('home', L(12), [-4.2, -5.8], 70), { t: L(12), do: 'reach', face: 'determined' }, { t: W(12, 'said'), do: 'talk', face: 'determined' },
  put('home', L(13), [4.6, -8.2], 0), { t: L(13), ...sit({ arms: 'hold', face: 'grin' }) }, { t: L(14), ...sit({ arms: 'hold', face: 'laugh' }) }, gone(W(14, 'sunday') - .05),
  put('home', L(15), [2.5, -8.2], 0), { t: L(15), ...sit({ arms: 'hold', legsOut: true, face: 'smile' }) },
  put('home', L(16), [-3.6, -5.4], 35), { t: L(16), do: 'idle', face: 'neutral' }, { t: W(16, 'phone'), do: 'gasp', face: 'surprised' }, { t: W(16, 'hours'), do: 'sad', face: 'cry' },
  put('st', L(17), [-8, -14.6], 90), { t: L(17), do: 'walk', path: [[-1.5, -14.6]], speed: 6.5 / (momMowEnd - L(17)), face: 'cry' }, gone(L(18))]);
// clocks over heads
clock('st', 'kid', [[0, 3], [W(1, 'boom'), 2], [L(3), 0]]);
clock('st', 'B', [[0, 4], [W(2, 'ten'), 10], [W(14, 'sunday') - .05, 0], [L(18), 10]]);
clock('st', 'dad', [[0, 1], [W(2, 'ten'), 10], [L(9), 0], [L(17), 10]]);
clock('st', 'mom', [[0, 6], [W(2, 'ten'), 10], [L(17), 0]]);
clock('home', 'B', [[0, 10], ...steps(L(13) + .4, W(14, 'zero'), 10, 0)]);
clock('home', 'dad', [[0, 10], ...steps(W(8, 'dropped'), W(8, 'zero'), 10, 0), [L(16), 10]]);
clock('home', 'mom', [[0, 10], ...steps(W(16, 'watched'), W(16, 'hours'), 10, 0)]);
const said = bubble('st', 'I BARELY TOUCHED\nMY PHONE!', 1.6, 8.4, -12.4, 5.2, L(10) + .2, L(11));
// ------------------------------------------------------------ frame
const spinning = [[L(7), L(8)], [L(13), W(14, 'zero')]];
function tick(tt, s) {
  tickBubbles(tt);
  showIn(pKid, tt, [[0, L(3)]]); showIn(broomKid, tt, [[L(3), L(4)]]);
  showIn(pDadB, tt, [[L(6), L(8)]]); showIn(pMineB, tt, [[L(12), W(12, 'took')]]); showIn(tableMine, tt, [[L(6), L(8)]]);
  showIn(pDadD, tt, [[L(5), L(6)]]); showIn(pMomD, tt, [[L(16), L(17)]]);
  showIn(pDadM, tt, [[L(11), L(12)]]); showIn(pMineM, tt, [[W(12, 'took'), L(16)]]);
  showIn(brushB, tt, [[W(14, 'sunday') - .05, L(15)]]); showIn(brushD, tt, [[W(14, 'sunday') - .05, L(15)]]); showIn(spongeD, tt, [[W(9, 'wash') - .05, W(9, 'while')]]);
  showIn(paintCan, tt, [[W(14, 'sunday') - .1, L(15)]]);
  suds.forEach((b) => { b.visible = win(tt, W(9, 'wash') + .2, L(11)); });
  const pu = prog(tt, W(14, 'sunday'), L(15) - W(14, 'sunday') - .3); paint.forEach((p, i) => { p.visible = tt >= L(14) && tt < L(15) + 99 && pu * paint.length > i && tt >= W(14, 'sunday'); });
  // the mower follows whoever pushes it
  const pusher = win(tt, L(9), mowEnd + .1) ? dad : win(tt, L(17), L(18)) ? mom : null; mower.visible = !!pusher;
  if (pusher) { const o = sets.st.position; mower.position.set(pusher.root.position.x - o.x + 3.0, 0, pusher.root.position.z - o.z); }
  tvAd.visible = win(tt, W(4, 'racing') - .06, L(5)); tvToon.visible = win(tt, W(9, 'while') - .1, L(10)); tvOff.visible = !tvAd.visible && !tvToon.visible;
  let ang = 0; for (const [a, b] of spinning) ang += clamp(tt - a, 0, b - a) * 9; hm.rotation.z = -ang; hh.rotation.z = -PI / 2 - ang / 12;
  tickFloats(tt, s);
}
const S = shooter(tick);
const hb = (set, x, z, sc, floor = 0) => anchor(set, x, floor + 7.2 * sc, z, 3.6, 1.9);
const head = (set, x, z, sc, floor = 0) => anchor(set, x, floor + 4.6 * sc, z, 2.4, 2.4);
// hook and rule: a neighbor kid on the sidewalk
S(0, 'st', { fit: ['kid', hb('st', -14, -8.8, .78, .4)], yaw: 0, height: 1.2, fov: 44, move: 'push' }, { tag: 'hook: kid, phone, clock' });
S(W(0, 'takes') - .05, 'st', { fit: [hb('st', -14, -8.8, .78, .4), head('st', -14, -8.8, .78, .4)], yaw: 14, height: .6, fov: 40, move: 'push' }, { tag: 'takes free time' });
S(L(1), 'st', { fit: ['kid', hb('st', -14, -8.8, .78, .4)], yaw: -14, height: 1.6, fov: 44, move: 'push' }, { tag: 'play one hour' });
S(W(1, 'boom') - .02, 'st', { fit: [hb('st', -14, -8.8, .78, .4), head('st', -14, -8.8, .78, .4)], yaw: 0, height: .4, fov: 40, move: 'push' }, { tag: 'drops by one' });
S(L(2), 'st', { fit: ['B', 'dad', 'mom', monday, hb('st', -4.2, -13, .9), hb('st', 4.2, -13, .95)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: 'every monday' });
S(W(2, 'ten') - .05, 'st', { fit: [hb('st', -4.2, -13, .9), hb('st', 0, -13.4, 1), hb('st', 4.2, -13, .95), head('st', -4.2, -13, .9), head('st', 4.2, -13, .95)], yaw: 6, height: 1.0, fov: 42, move: 'push' }, { tag: 'back to ten' });
S(L(3), 'st', { fit: ['kid', hb('st', -14, -8.8, .78, .4)], yaw: 18, height: 1.4, fov: 44, move: 'push' }, { tag: 'zero means chores' });
S(W(3, 'chores') - .1, 'st', { fit: ['kid', hb('st', -14, -8.8, .78, .4)], yaw: -16, height: 2.6, fov: 40, move: 'push' }, { tag: 'all weekend' });
// friday: the racing game
S(L(4), 'home', { fit: ['B', hb('home', .4, -8.2, .9)], yaw: 10, height: 1.6, fov: 42, move: 'push' }, { tag: 'friday, ten hours' });
S(W(4, 'racing') - .05, 'home', { fit: [anchor('home', -5.4, 4.4, -9.4, 6.6, 4.2)], yaw: 0, lookY: -2.6, height: .6, fov: 40, move: 'push' }, { tag: 'racing game on tv' });
S(L(5), 'home', { fit: ['dad', 'B', hb('home', 4.6, -8.2, 1), hb('home', .4, -8.2, .9)], yaw: 0, height: 2.4, fov: 44, move: 'push' }, { tag: 'the owner of the phone' });
S(W(5, 'owns') - .05, 'home', { fit: ['dad', hb('home', 4.6, -8.2, 1), hb('home', .4, -8.2, .9)], yaw: -8, height: 2.4, fov: 40, move: 'push' }, { tag: 'dad and his phone' });
S(L(6), 'home', { fit: ['B', hb('home', .4, -8.2, .9), anchor('home', 2.0, 1.4, -4.2, 2.4, 1)], yaw: 14, height: 3.0, fov: 44, move: 'push' }, { tag: "dad's phone" });
S(W(6, 'instead') - .05, 'home', { fit: [anchor('home', 2.0, 1.4, -4.2, 3.4, 1.6, 2.4), head('home', .4, -8.2, .9)], yaw: -10, height: 5.0, fov: 40, move: 'push' }, { tag: 'my phone stays on the table' });
S(L(7), 'home', { fit: ['B', hb('home', .4, -8.2, .9), anchor('home', 2.5, 9.4, -11.6, 3.4, 3.4)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'ten hours pass' });
S(W(7, 'clock') - .05, 'home', { fit: [hb('home', .4, -8.2, .9), head('home', .4, -8.2, .9)], yaw: 10, height: .4, fov: 40, move: 'push' }, { tag: 'my clock stays at ten' });
S(L(8), 'home', { fit: ['dad', hb('home', -4, -5, 1)], yaw: 14, height: 1.4, fov: 42, move: 'push' }, { tag: "dad's clock drops" });
S(W(8, 'all') - .05, 'home', { fit: [hb('home', -4, -5, 1), head('home', -4, -5, 1)], yaw: 0, height: .4, fov: 40, move: 'push' }, { tag: 'to zero' });
// saturday chores
S(L(9), 'st', { fit: ['dad', anchor('st', -4, 4.3, -14.2, 9, 8.6)], yaw: 28, height: 1.6, fov: 42, move: 'push' }, { tag: 'dad mows' });
S(W(9, 'wash') - .05, 'st', { fit: ['dad', hb('st', 7.9, -13.4, 1), anchor('st', 10.4, 2.4, -13.6, 4, 4.4, 6)], yaw: 22, height: 2.0, fov: 44, move: 'push' }, { tag: 'dad washes the car' });
S(W(9, 'while') - .05, 'home', { fit: ['B', hb('home', .4, -8.2, .9), anchor('home', -5.4, 4.4, -9.4, 5.6, 3.4)], yaw: 14, height: 1.2, fov: 42, move: 'push' }, { tag: 'I watch cartoons' });
S(L(10), 'st', { fit: ['dad', said, hb('st', 6.4, -12.4, 1)], yaw: 0, height: 1.6, fov: 44, move: 'push' }, { tag: 'barely touched my phone' });
// mom finds out
S(L(11), 'home', { fit: ['mom', hb('home', -3.2, -5.2, .95)], yaw: 10, height: 1.6, fov: 42, move: 'push' }, { tag: "mom checks dad's phone" });
S(W(11, 'found') - .05, 'scr', ins(), { tag: 'ten hours of racing game' });
S(L(12), 'home', { fit: ['mom', 'B', hb('home', -4.2, -5.8, .95), hb('home', 0, -6.4, .9)], yaw: 0, height: 1.8, fov: 44, move: 'push' }, { tag: 'mom takes my phone' });
S(W(12, 'said') - .05, 'home', { fit: ['mom', hb('home', -4.2, -5.8, .95), hb('home', 0, -6.4, .9)], yaw: 24, height: 1.4, fov: 40, move: 'push' }, { tag: 'I will spend yours' });
S(L(13), 'home', { fit: ['mom', 'B', hb('home', 4.6, -8.2, .95), hb('home', -.9, -5.6, .9)], yaw: 0, height: 2.0, fov: 44, move: 'push' }, { tag: 'mom plays all day' });
S(W(13, 'phone') - .05, 'home', { fit: ['B', hb('home', -.9, -5.6, .9)], yaw: 20, height: 1.0, fov: 40, move: 'push' }, { tag: 'my clock drops' });
S(L(14), 'home', { fit: [hb('home', -.9, -5.6, .9), head('home', -.9, -5.6, .9)], yaw: 10, height: .4, fov: 40, move: 'push' }, { tag: 'zero by dinner' });
S(W(14, 'sunday') - .05, 'st', { fit: ['B', 'dad', hb('st', -11, -13, .9), hb('st', -7.2, -13, 1), anchor('st', -9.2, 1.0, -11.6, 8, 2)], yaw: 0, height: 2.2, fov: 44, move: 'push' }, { tag: 'painting the fence' });
S(W(14, 'together') - .3, 'st', { fit: ['B', 'dad', hb('st', -11, -13, .9), hb('st', -7.2, -13, 1)], yaw: 22, height: 1.6, fov: 42, move: 'push' }, { tag: 'together' });
// mom relaxes, then dad's turn
S(L(15), 'home', { fit: ['mom', hb('home', 2.5, -8.2, .95), anchor('home', 2.5, 1.6, -7.4, 5, 3)], yaw: 0, height: 2.0, fov: 44, move: 'push' }, { tag: "mom's clock stays at ten" });
S(W(15, 'relaxed') - .05, 'home', { fit: ['mom', hb('home', 2.5, -8.2, .95)], yaw: -18, height: 2.4, fov: 40, move: 'push' }, { tag: 'relaxes on the couch' });
S(L(16), 'home', { fit: ['dad', 'mom', hb('home', .4, -8.2, 1), hb('home', -3.6, -5.4, .95)], yaw: 0, height: 2.0, fov: 46, move: 'push' }, { tag: "dad uses mom's phone" });
S(W(16, 'football') - .05, 'home', { fit: ['dad', hb('home', .4, -8.2, 1)], yaw: 14, height: 2.6, fov: 40, move: 'push' }, { tag: 'football' });
S(W(16, 'for') - .05, 'home', { fit: ['mom', hb('home', -3.6, -5.4, .95), hb('home', .4, -8.2, 1)], yaw: 20, height: 1.2, fov: 40, move: 'push' }, { tag: "mom's clock drops" });
S(L(17), 'st', { fit: ['mom', anchor('st', -5, 4.2, -14.6, 7, 8.4)], yaw: 30, height: 1.6, fov: 42, move: 'push' }, { tag: 'mom at zero, mowing' });
S(W(17, 'saturday') - .05, 'st', { fit: ['mom', anchor('st', -2.4, 4.2, -14.6, 6.4, 8.4)], yaw: 50, height: 1.4, fov: 42, move: 'push' }, { tag: 'she is the one mowing' });
S(L(18), 'st', { fit: ['B', hb('st', -1, -8.8, .9, .4)], yaw: 0, height: 1.0, fov: 40, move: 'push' }, { tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'ding', { db: -6 });
cue(W(2, 'ten'), 'ding', { db: -8 });
cue(L(3) + .2, 'cloth', { db: -13 });
cue(W(4, 'racing'), 'whoosh', { db: -11 });
cue(L(6) + .4, 'tap', { db: -12 }); cue(L(7) + .3, 'tap', { db: -12 });
cue(W(8, 'dropped'), 'tap', { db: -12 }); cue(W(8, 'zero'), 'ding', { db: -6 });
cue(W(9, 'wash'), 'cloth', { db: -12 });
cue(L(10) + .2, 'poof', { db: -13 });
cue(W(11, 'found'), 'ding', { db: -9 });
cue(W(12, 'took'), 'cloth', { db: -12 });
cue(L(13) + .4, 'tap', { db: -12 });
cue(W(14, 'zero'), 'ding', { db: -6 });
cue(W(14, 'painted'), 'cloth', { db: -13 });
cue(W(16, 'football'), 'whoosh', { db: -12 }); cue(W(16, 'hours'), 'ding', { db: -7 });
