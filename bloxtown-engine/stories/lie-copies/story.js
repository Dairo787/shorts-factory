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
const home = interior('home', '#cfe0f4', '#a8744a'); windowAt('home', -9, 7.4, '#2f9a7a'); windowAt('home', 9, 7.4, '#2f9a7a');
const dent = interior('dent', '#e8f6f4', '#b9c4cc');
table('home', 0, -3, 8);
const sofa = couch(home, 0, -8.4, '#c8583a', 8);
// dentist chair, lamp and a big tooth
{ const m = plastic('#4ab8c8'); box(dent, m, 1.6, 1.6, -4, 3.0, .6, 4.2); box(dent, m, 1.6, 3.0, -5.8, 3.0, 2.8, .6); box(dent, plastic('#8a9aa8'), 1.6, .7, -4, 1.2, 1.4, 1.2); box(dent, plastic('#8a9aa8'), 5.0, 4, -5, .3, 8, .3); box(dent, plastic('#8a9aa8'), 3.8, 8, -5, 2.6, .25, .25); sph(dent, plastic('#fff6c0', { emissive: '#fff0a0', ei: .8 }), 2.6, 7.7, -5, .7, { s: [1, .6, 1] });
  const t = group(dent, -5.4, 7.6, -11.2); sph(t, white, 0, .4, 0, 1.6, { s: [1.15, 1, .4] }); for (const s of [-1, 1]) cyl(t, white, s * .8, -1.2, 0, .15, 2.0, { r2: .7, seg: 14 }); }
// ------------------------------------------------------------ cast
const B = hero();
const finn = person('finn', { skin: 'light', shirt: '#d8262a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#24304e', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#e8a030', scale: .84 });
const mom = person('mom', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'dress', pants: '#3fae5a', shoes: '#6b4a2a', hair: 'bun', hairColor: '#c8642a' });
const gramps = person('gramps', { skin: 'tan', shirt: '#6a7f3a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#6b5a4a', shoes: '#3a2a20', hair: 'rim', hairColor: '#f0f0f0', glasses: true, scale: .98 });
const dentist = person('dentist', { skin: 'brown', shirt: '#f4f1ea', shirtStyle: 'cardigan', shirt2: '#7fd0e8', pants: '#5a5a66', shoes: '#f4f1ea', hair: 'bun', hairColor: '#1a120c', glasses: true });
// ------------------------------------------------------------ props
const broc = group(home, 0, 2.55, -2.6); { cyl(broc, white, 0, .15, 0, 1.3, .3, { r2: 1.5, seg: 24 }); for (const [x, y, z, r] of [[0, 1.3, 0, .6], [-.65, .85, .2, .45], [.65, .9, -.1, .48], [.2, .8, .6, .4]]) { cyl(broc, plastic('#a8d870'), x * .6, y * .55, z * .6, .18, y * .7, { seg: 8 }); sph(broc, plastic('#2f8a2a', { rough: 1 }), x, y, z, r, { seg: 9 }); } }
const fork = group(finn.armR.k, 0, -1.3, .45); { box(fork, plastic('#c8c8cc', { rough: .2 }), 0, .1, 0, .14, 1.3, .1); for (let i = -1; i < 2; i++) box(fork, plastic('#c8c8cc', { rough: .2 }), i * .14, .95, 0, .07, .5, .08); }
const jar = group(mom.root, 1.5, 2.9, 1.7); jar.scale.setScalar(.95); { cyl(jar, plastic('#bfe4ff', { transparent: true, opacity: .75, rough: .05 }), 0, 0, 0, .8, 1.7, { seg: 20, cast: false }); cyl(jar, plastic('#d8262a'), .5, 1.05, 0, .85, .22, { seg: 20 });
  const label = board(jar, 'COOKIES', 1.6, .7, { bg: '#ffffff', ink: '#d8262a' }); label.position.set(0, 0, .86); label.userData.board.userData.sign = undefined; }
const fish = group(gramps.armR.k, 0, -1.3, .6); { const m = plastic('#5f9fd8', { rough: .3 }); sph(fish, m, 0, 0, 0, .7, { s: [2.6, .8, .5] }); const t = box(fish, m, -2.1, 0, 0, .9, .9, .12); t.rotation.z = PI / 4; sph(fish, plastic('#ffffff'), 1.2, .2, .3, .16); sph(fish, plastic('#111116'), 1.25, .2, .44, .08); }
const poofs = [...Array(14)].map(() => glow(sets.home, 0, 0, 0, 3.4, '#ffffff'));
const puff = (i, t, x, y, z, tt) => { const p = poofs[i], q = tt - t; p.visible = q >= 0 && q < .5; p.material.opacity = p.visible ? (1 - q / .5) * .95 : 0; p.position.set(x, y, z); p.scale.setScalar(2.5 + q * 8); };
// crowds of copies (same face and clothes)
const grid = (n, x0, dx, per, z0, dz) => [...Array(n)].map((_, i) => [x0 + (i % per) * dx + (Math.floor(i / per) % 2) * dx * .5, z0 - Math.floor(i / per) * dz, ((i * 53) % 30) - 15]);
// two wings, so the real Finn on the couch stays in view between them
const twenty = clones('home', 'finn', [...Array(20)].map((_, i) => { const k = i >> 1; return [(i % 2 ? 1 : -1) * (3.6 + (k % 3) * 3.0), -1.5 - Math.floor(k / 3) * 2.2, ((i * 53) % 30) - 15]; }));
const hookC = clones('home', 'finn', [[-2.7, -1.4, 6], [-4.6, -3.6, 14], [-1.6, -4.4, 0], [1.6, -4.6, -8], [4.6, -3.8, -14]]);
const meeting = clones('home', 'finn', grid(14, -9, 3.0, 7, -5.4, 2.6));
const voting = clones('home', 'finn', grid(14, -9, 3.0, 7, -5.4, 2.6), true);
const forty = clones('home', 'finn', grid(40, -12, 3.0, 9, 1.0, 2.4));
const grandpas = clones('home', 'gramps', grid(44, -12.6, 3.2, 9, -.2, 2.3));
const realB = bubble('home', "I'M THE REAL ONE!", 0, 9.2, -3, 6.4, W(9, 'real', 1) - .2, W(9, 'me'));
const metoo = bubble('home', 'ME TOO!', 2.2, 8.2, -3, 3.8, W(9, 'me'), L(10));
const rules = bubble('home', 'BED AT 7!\nNO GAMES!', 0, 9.4, -6, 5.8, L(7), W(7, 'broccoli'));
const rules2 = bubble('home', 'BROCCOLI!', 0, 9.4, -6, 5.2, W(7, 'broccoli'), L(8));
const notme = bubble('home', 'NOT ME!', 0, 9.6, -5, 4.4, W(11, 'not'), L(12));
const itwas = bubble('home', 'IT WAS ME.', 0, 6.6, 1.6, 3.6, W(12, 'it'), L(13));
const fishB = bubble('home', 'IT WAS THIS BIG!', 3.4, 7.2, -3, 4.6, W(15, 'big') - .4, L(16));
for (const [w, l] of [['two', 1]]) flash(W(l, w));

// ------------------------------------------------------------ action
act(finn, [...hidden('home', [0, -1.0], 0, L(0)), { t: L(0), do: 'idle', face: 'smile' }, { t: W(0, 'lie'), do: 'talk', face: 'grin' },
  put('home', L(1), [-1.8, -.4], 10), { t: L(1), do: 'talk', face: 'grin' }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised', look: [1.8, 4, -.4] },
  { t: L(2), do: 'cheer', face: 'laugh' }, put('home', L(3), [-4.0, -1.2], 20), { t: L(3), do: 'talk', face: 'grin' }, { t: W(3, 'pop'), do: 'point', face: 'grin' },
  { t: L(4), do: 'talk', face: 'grin' }, { t: W(4, 'pop'), do: 'wave', face: 'grin' },
  put('home', L(5), [0, -8.0], 0), { t: L(5), do: 'sit', drop: .3, arms: 'stretch', face: 'grin' }, { t: L(6), do: 'sit', drop: .3, face: 'worried' }, { t: L(7), do: 'sit', drop: .3, face: 'surprised' }, { t: L(8), do: 'sit', drop: .3, face: 'worried' },
  put('home', L(9), [0, 2.4], 0), { t: L(9), do: 'cheer', face: 'worried' },
  put('home', L(12), [0, 2.4], 0), { t: L(12), do: 'idle', face: 'sad', lookDown: 20 }, { t: W(12, 'it'), do: 'idle', face: 'worried' }, { t: L(13), do: 'gasp', face: 'surprised' },
  put('home', L(14), [-2.0, -7.9], 0), { t: L(14), do: 'sit', drop: .3, face: 'smile' }, { t: L(16), do: 'sit', drop: .3, arms: 'gasp', face: 'worried' }, gone(L(17))]);
// the second Finn and the helpers are real actors so they can act
const twin = person('twin', { ...finn.L }); const helper = person('helper', { ...finn.L });
act(twin, [...hidden('home', [1.8, -.4], -10, W(1, 'two') - .05), { t: W(1, 'two') - .05, do: 'shrug', face: 'grin' }, gone(L(2)),
  put('home', W(3, 'copy'), [1.4, -4.9], -8), { t: W(3, 'copy'), ...sit({ face: 'sad' }) }, { t: W(3, 'eat'), do: 'eat', face: 'worried' }, gone(L(4))]);
act(helper, [...hidden('dent', [1.6, -3.4], 0, W(4, 'copy') - .2), { t: W(4, 'copy') - .2, do: 'sit', drop: -1.0, legsOut: true, face: 'worried' }, gone(L(5))]);
act(dentist, [...hidden('dent', [-2.4, -3.6], 60, L(4)), { t: L(4), do: 'reach', face: 'grin' }, gone(L(5))]);
act(mom, [...hidden('home', [-7.0, -1.6], 45, L(8)), { t: L(8), do: 'cheer', face: 'grin' }, { t: W(8, 'could'), do: 'shrug', face: 'worried' },
  put('home', L(10), [-3.4, 1.6], 30), { t: L(10), do: 'idle', face: 'determined' }, gone(L(12)), put('home', L(13), [-3.4, 1.6], 30), { t: L(13), do: 'idle', face: 'surprised' }, gone(L(14))]);
act(B, [...hidden('home', [3.2, -1.0], -15, L(0)), { t: L(0), do: 'gasp', face: 'surprised' }, gone(L(1)),
  put('home', L(14), [2.0, -7.9], 0), { t: L(14), do: 'sit', drop: .3, face: 'grin' }, { t: L(15), do: 'sit', drop: .3, face: 'neutral', look: [4.6, 5, -3] }, { t: L(16), do: 'sit', drop: .3, arms: 'gasp', face: 'surprised' },
  put('home', L(17), [0, 3.6], 0), { t: L(17), do: 'idle', face: 'smile' }, { t: W(17, 'your'), do: 'point', face: 'grin' }]);
act(gramps, [...hidden('home', [10, -3.4], -60, L(15)), { t: L(15), do: 'walk', path: [[4.6, -3.0]], speed: 5.5, face: 'grin', endYaw: -20 }, { t: W(15, 'big') - .4, do: 'hold', face: 'grin' },
  put('home', L(16), [1.6, 1.6], 0), { t: L(16), do: 'hold', face: 'laugh' }, gone(L(17))]);

// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt); tickFloats(tt, s);
  broc.visible = win(tt, L(3), L(4)); fork.visible = false;
  crowd(twenty, tt, L(5), L(6), .05);
  crowd(hookC.slice(0, 1), tt, -1, L(1), 0); crowd(hookC.slice(1), tt, W(0, 'lie'), L(1), .14);
  crowd(meeting, tt, L(6), L(7), .03); crowd(voting, tt, L(7), L(9), 0);
  // "I'm the real one" - twenty, then forty, then only the boy who told the truth
  crowd(forty.slice(0, 20), tt, L(9), W(13, 'vanished') + 9, .012); crowd(forty.slice(20), tt, W(9, 'forty') - .25, W(13, 'vanished') + 9, .012);
  forty.forEach((g, i) => { if (g.visible && tt >= W(13, 'every')) g.visible = tt < W(13, 'every') + i * .012; });
  jar.visible = win(tt, L(10), L(12));
  fish.visible = win(tt, W(15, 'big') - .4, L(17));
  crowd(grandpas, tt, L(16), L(17), .03);
  puff(0, W(1, 'two') - .05, 1.8, 3.4, -.4, tt); puff(1, W(3, 'pop'), 1.4, 3.6, -4.9, tt); puff(2, W(9, 'forty') - .25, 0, 5, -2, tt);
  puff(3, W(11, 'not'), -6, 4, -3, tt); puff(4, W(11, 'not') + .15, 5, 4, -4, tt);
  for (let i = 0; i < 9; i++) puff(5 + i, W(13, 'every') + i * .07, -10 + i * 2.5, 3.4, -2 - (i % 3) * 2, tt);
}
const S = shooter(tick);
S(0, 'home', { fit: ['finn', 'B', anchor('home', -2.7, 2.6, -1.4, 3, 5)], yaw: 0, height: 1.6, fov: 42, move: 'push' }, { tag: 'hook: two of the same boy' });
S(W(0, 'copy') - .05, 'home', { fit: ['finn', 'B', anchor('home', -.4, 3.0, -3.4, 10, 5.4)], yaw: -8, height: 2.6, fov: 44, move: 'push' }, { tag: 'a copy of you' });
S(L(1), 'home', { fit: ['finn', anchor('home', 1.8, 2.6, -.4, 2.6, 5)], yaw: 0, height: 1.2, fov: 42 }, { tag: 'did your homework' });
S(W(1, 'two') - .1, 'home', { fit: ['finn', 'twin'], yaw: 0, height: 1.0, fov: 40, move: 'push' }, { tag: 'now two of you' });
S(L(2), 'home', { on: 'finn', at: 'chest', size: 'medium', zoom: 1.3, side: 10, height: .5, move: 'push' }, { tag: 'best news ever' });
S(L(3), 'home', { fit: ['finn', anchor('home', 1.4, 4.4, -3.6, 3.4, 4.4)], yaw: 4, height: 2.6, fov: 44, move: 'push' }, { tag: 'I love broccoli' });
S(W(3, 'eat') - .25, 'home', { fit: ['twin', anchor('home', 0, 3.6, -2.6, 3, 2.6)], yaw: -8, height: 2.6, fov: 40, move: 'push' }, { tag: 'the copy eats it' });
S(L(4), 'home', { fit: ['finn'], yaw: -10, height: .8, fov: 40, move: 'push' }, { tag: 'I love the dentist' });
S(W(4, 'copy') - .2, 'dent', { fit: ['helper', 'dentist', anchor('dent', 1.6, 3.4, -4, 3.4, 4)], yaw: 0, height: 2.2, fov: 44, move: 'push' }, { tag: 'a copy at the dentist' });
S(L(5), 'home', { pos: [0, 11, 19], look: [0, 3, -5], pos2: [0, 10, 17], fov: 46 }, { ext: 34, tag: 'twenty copies' });
S(W(5, 'and') - .05, 'home', { fit: ['finn'], yaw: 0, height: 6, fov: 34, move: 'push' }, { tag: 'still on the couch' });
S(L(6), 'home', { pos: [-9, 10, 12], look: [0, 3, -7], pos2: [-7.6, 9.4, 11], fov: 48 }, { ext: 34, tag: 'meetings without him' });
S(L(7), 'home', { pos: [0, 8.4, 12], look: [0, 6, -7], pos2: [0, 8, 10.6], fov: 50 }, { ext: 34, tag: 'they vote' });
S(L(8), 'home', { fit: ['mom', 'finn', anchor('home', -4.4, 3.4, -5.4, 6, 5.4)], yaw: 14, height: 1.8, fov: 46, move: 'push' }, { tag: 'mom loves it' });
S(L(9), 'home', { fit: ['finn', realB], yaw: 0, height: 2.6, fov: 46, move: 'push' }, { tag: "I'm the real one" });
S(W(9, 'me') - .05, 'home', { pos: [0, 11, 20], look: [0, 4.2, -3], fov: 46 }, { ext: 36, tag: 'me too: forty' });
S(L(10), 'home', { fit: ['mom', jar], yaw: 22, height: 1.4, fov: 40, move: 'push' }, { tag: 'who ate the last cookie' });
S(L(11), 'home', { pos: [0, 12, 21], look: [0, 4.0, -4], pos2: [0, 11.4, 19], fov: 46 }, { ext: 36, tag: 'not me' });
S(L(12), 'home', { pos: [.8, 5.8, 14], look: [0, 4.2, 2.4], pos2: [.5, 5.6, 13], fov: 40 }, { tag: 'only one looks down' });
S(L(13), 'home', { pos: [0, 10, 19], look: [0, 3.6, -2], fov: 46 }, { ext: 36, tag: 'every copy vanishes' });
S(W(13, 'vanished'), 'home', { fit: ['finn', 'mom'], yaw: 4, height: 1.6, fov: 42, move: 'push' }, { tag: 'just Finn and mom' });
S(L(14), 'home', { fit: ['finn', 'B', sofa], yaw: 0, height: 2.4, fov: 44, move: 'push' }, { tag: 'the couch is back' });
S(L(15), 'home', { fit: ['gramps', fishB], yaw: -14, height: 1.6, fov: 44 }, { tag: 'grandpa and his fish' });
S(L(16), 'home', { pos: [0, 12, 21], look: [0, 3.6, -4], pos2: [0, 11, 18.6], fov: 46 }, { ext: 36, tag: 'ninety grandpas' });
S(L(17), 'home', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'B asks the viewer' });

// ------------------------------------------------------------ sound effects
const { cue } = window.BT;
const poof = (t, db = -7, rate = 1) => cue(t, 'poof', { db, rate });
[0, .14, .28, .42].forEach((d, i) => poof(W(0, 'lie') + d, -11, 1 + .08 * i));           // hook: copies appear
poof(W(1, 'two') - .05); poof(W(3, 'pop')); poof(W(4, 'copy') - .2);
[0, .18, .36, .54, .72].forEach((d, i) => poof(L(5) + d, -11, 1 + .07 * i));             // twenty copies
cue(W(10, 'jar'), 'clink', { db: -9 });
poof(W(9, 'forty') - .25, -6, .85);
poof(W(11, 'not'), -12); poof(W(11, 'not') + .15, -12, 1.15);
[0, .14, .28, .42, .56].forEach((d, i) => poof(W(13, 'every') + d, -10, 1.3 - .1 * i));  // every copy vanishes
cue(W(15, 'sat'), 'cloth', { db: -10 });
[0, .2, .4, .6].forEach((d, i) => poof(L(16) + d, -10, .9 + .08 * i));                   // ninety grandpas
