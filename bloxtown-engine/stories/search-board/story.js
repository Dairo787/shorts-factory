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
const { cue, house, room } = window.BT;
const dark = plastic('#1b1c22'), blue = plastic('#2f6fd8', { rough: .2 });
// the giant search board over a house: dark frame and posts stay, the lit text pops in [t0, t1)
function billboard(set, x, y, z, w, h) { const s = sets[set]; box(s, dark, x, y, z - .25, w + .7, h + .7, .3); for (const dx of [-w / 3, w / 3]) box(s, dark, x + dx, y - h / 2 - 1.6, z - .3, .45, 3.4, .45); }
const lit = [];
function screen(set, text, x, y, z, w, h, t0, t1) { const g = board(sets[set], text, w, h, { bg: '#123a7a', ink: '#ffffff', edge: '#7fd0ff' }); g.position.set(x, y, z); lit.push({ g, t0, t1 }); return g; }
function vase(parent, x, y, z) { const g = group(parent, x, y, z); cyl(g, blue, 0, .6, 0, .7, 1.2, { seg: 20 }); cyl(g, blue, 0, 1.45, 0, .34, .5, { seg: 16 }); cyl(g, white, 0, 1.78, 0, .5, .16, { seg: 16 }); cyl(g, white, 0, .7, 0, .72, .22, { seg: 20 }); return g; }
const shards = (parent, x, z) => [...Array(12)].map((_, i) => { const b = box(parent, i % 4 ? blue : white, x + Math.cos(i * 2.1) * (.5 + (i % 3) * .5), .12, z + Math.sin(i * 2.1) * (.4 + (i % 2) * .5), .5, .1, .34, { cast: false }); b.rotation.set(0, i, (i % 3) * .2); return b; });
const phoneIn = (a) => { const g = group(a.armR.k, 0, -1.15, .45); box(g, dark, 0, 0, 0, .6, 1.0, .1); box(g, flat('#bfe4ff'), 0, 0, .07, .48, .82, .02, { cast: false }); return g; };
function fishBowl(parent, x, y, z) { const g = group(parent, x, y, z); sph(g, plastic('#bfe8ff', { rough: .05, transparent: true, opacity: .45 }), 0, 1.0, 0, 1.1, { cast: false }); sph(g, flat('#ff8a1a'), .1, .9, .2, .34, { seg: 10, s: [1.4, 1, .8] }); box(g, flat('#ff8a1a'), -.45, .9, .2, .3, .45, .08, { cast: false }); box(g, wood, 0, -.9, 0, 2.2, 1.8, 1.8); return g; }
const glass = (parent, x, y, z) => { const g = group(parent, x, y, z); cyl(g, plastic('#7fd0ff', { rough: .1, transparent: true, opacity: .75 }), 0, .4, 0, .24, .8, { seg: 12 }); return g; };
function catAt(parent, x, z, ry = -.3) { const g = group(parent, x, 0, z); g.rotation.y = ry; const m = plastic('#8a8f9a'), k = plastic('#1a1a1a'); box(g, m, 0, .75, 0, .8, .8, 1.5); box(g, m, 0, 1.45, .75, .95, .85, .75); for (const s of [-1, 1]) { cyl(g, m, s * .3, 2.05, .75, .02, .4, { r2: .22, seg: 4 }); box(g, flat('#ffe45a'), s * .2, 1.55, 1.14, .14, .18, .03, { cast: false }); for (const z2 of [-.5, .5]) box(g, m, s * .28, .2, z2, .22, .45, .22); } box(g, k, 0, 1.32, 1.14, .14, .1, .03, { cast: false }); box(g, m, 0, 1.45, -.8, .18, 1.1, .18).rotation.x = -.5; return g; }
// ------------------------------------------------------------ sets
const homes = { rose: '#f2b8b0', leo: '#bfe0b2', me: '#a9d3e8', dad: '#f3d98b' };
for (const [n, c] of Object.entries(homes)) { place(n); house(n, 0, -26, -1, { color: c, roof: '#4b4f5c' }); tree(n, -15, -23); tree(n, 15, -23); billboard(n, 0, 20.2, -23, 12.4, 5.2); }
screen('rose', 'HOW TO STOP\nSNORING', 0, 20.2, -23, 12.4, 5.2, W(2, 'how') - .1, 1e9);
screen('leo', 'DO FISH GET\nTHIRSTY?', 0, 20.2, -23, 12.4, 5.2, W(3, 'do') - .1, W(3, 'kids') - .1);
screen('me', 'SEARCH\nHISTORY', 0, 20.2, -23, 12.4, 5.2, 0, W(1, 'boom') - .1);
screen('me', 'WHY IS MY\nSOCK WET?', 0, 20.2, -23, 12.4, 5.2, W(1, 'boom') - .1, L(2));
screen('me', 'HOW TO GLUE\nA VASE', 0, 20.2, -23, 12.4, 5.2, L(7), W(8, 'silly'));
const sillyT = [['DO DUCKS\nHAVE KNEES?', 0], ['WHY IS\nSOUP WET?', 1], ['CAN A CAT\nBE MAYOR?', 2]];
for (const [t, i] of sillyT) screen('me', t, 0, 20.2, -23, 12.4, 5.2, W(8, 'silly') + i * .55, i === 2 ? W(9, 'board') - .2 : W(8, 'silly') + (i + 1) * .55);
screen('me', 'WHERE TO BUY\nTHE SAME VASE', 0, 20.2, -23, 12.4, 5.2, W(9, 'board') - .2, 1e9);
screen('dad', 'IS IT WRONG TO\nBLAME THE DOG?', 0, 20.2, -23, 12.4, 5.2, L(13), 1e9);
// dog house with its own tiny board
place('yard'); house('yard', -16, -30, -1, { color: '#f3d98b' }); tree('yard', 11, -18);
{ const s = sets.yard, m = plastic('#c9553f'); box(s, m, 1.6, 1.7, -13, 4.4, 3.4, 3.6); for (const sx of [-1, 1]) { const r = box(s, plastic('#4b4f5c'), 1.6 + sx * 1.15, 4.0, -13, 2.9, .3, 4.0); r.rotation.z = -sx * .62; } box(s, dark, 1.6, 1.3, -11.18, 2.0, 2.4, .1, { cast: false }); box(s, dark, 1.6, 5.4, -12.4, 5.6, 2.7, .25); box(s, dark, 1.6, 4.5, -12.5, .3, 1.2, .3); }
screen('yard', 'HOW TO BLAME\nTHE CAT', 1.6, 5.5, -12.2, 5.2, 2.4, W(15, 'how') - .15, L(16));
dogAt(sets.yard, -2.2, -10.8, .5); const cat = catAt(sets.yard, 5.4, -10.6, -.5);
interior('bed', '#4a4f86', '#8a6a4a'); { const s = sets.bed; windowAt('bed', 7, 7.4, '#8a6ad0'); box(s, wood, -2, .8, -5, 8, 1.0, 4); box(s, plastic('#f4f1ea', { rough: 1 }), -2, 1.55, -5, 7.8, .6, 3.8); box(s, wood, -6.2, 2.2, -5, .4, 3.2, 4.2); box(s, white, -5, 2.1, -5, 1.6, .5, 2.6); table('bed', 5.4, -4.4, 3.4, 2.6); }
const blanket = group(sets.bed, -1.6, 2.1, -4.6); { const m = plastic('#d8567a', { rough: 1 }); box(blanket, m, 0, 1.7, -1.3, 4.6, 3.8, .5); box(blanket, m, 0, 3.7, -.2, 4.6, .45, 2.7); for (const s of [-1, 1]) box(blanket, m, s * 2.3, 1.7, -.2, .45, 3.8, 2.7); }
const bedVase = vase(sets.bed, 5.4, 2.55, -4.4), bedShards = shards(sets.bed, 4.6, -1.6);
interior('liv', '#cfe3ea', '#b9824e'); { windowAt('liv', -7, 7.6, '#d9b24a'); couch(sets.liv, 4.6, -7); table('liv', -1.6, -4.6, 3.6, 2.6); }
const livVase = vase(sets.liv, -1.6, 2.55, -4.6), livShards = shards(sets.liv, .2, -2.2);
const bowl = fishBowl(sets.leo, 3.6, 2.2, -12); const cups = [[-.2, -11], [.7, -10.4], [1.6, -10.9]].map(([x, z]) => glass(sets.leo, x, .1, z));
// ------------------------------------------------------------ cast
const B = hero();
const rose = person('rose', { skin: 'light', shirt: '#8a4fc0', shirtStyle: 'dress', pants: '#8a4fc0', shoes: '#6b4a2a', hair: 'bun', hairColor: '#d8d8d8', glasses: true, scale: .94 });
const leo = person('leo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1a120c', scale: .82 });
const kidA = person('kidA', { skin: 'tan', shirt: '#5ab0e8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'bun', hairColor: '#3a2418', scale: .76 });
const kidB = person('kidB', { skin: 'light', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e84a4a', hair: 'short', hairColor: '#c8642a', scale: .76 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#2a9a8a', shirtStyle: 'dress', pants: '#2a9a8a', shoes: '#6b4a2a', hair: 'long', hairColor: '#3a2418', scale: .98 });
const dad = person('dad', { skin: '#c68a5e', shirt: '#4a5a8a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2a2a36', shoes: '#111116', hair: 'short', hairColor: '#2a1a10', glasses: true, scale: 1.04 });
const bPhone = phoneIn(B); phoneIn(mom); phoneIn(dad);
[kidA, kidB].forEach((a) => glass(a.armR.k, 0, -1.6, .35));
// ------------------------------------------------------------ action
act(B, [...hidden('me', [-2.6, -11], 12, L(0)), { t: L(0), do: 'idle', face: 'surprised', lookUp: 14 },
  { t: L(1), do: 'hold', face: 'smile' }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised', lookUp: 12 }, gone(L(2)),
  put('liv', L(4), [-4.6, -4.2], 30), { t: L(4), do: 'shrug', face: 'smile' },
  put('liv', L(5), [1.0, -4.8], -55), { t: L(5), do: 'gasp', face: 'worried' },
  put('bed', L(6), [-1.6, -4.4], 0), { t: L(6), ...sit({ arms: 'hold', face: 'worried' }), lift: 2.1 },
  put('me', L(7), [-2.8, -11], 16), { t: L(7), do: 'gasp', face: 'surprised', lookUp: 12 }, { t: L(8), do: 'hold', face: 'determined' }, { t: L(9), do: 'cheer', face: 'grin' }, { t: W(9, 'board') - .2, do: 'gasp', face: 'surprised', lookUp: 14 },
  { t: L(10), do: 'idle', face: 'surprised', lookUp: 14 }, { t: L(11), do: 'point', face: 'surprised', yaw: 70 },
  put('dad', L(12), [-4.4, -11], 60), { t: L(12), do: 'cheer', face: 'laugh' }, { t: L(13), do: 'gasp', face: 'surprised', lookUp: 14 },
  put('yard', L(16), [-9, -8], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'your'), do: 'point', face: 'grin' }]);
act(rose, [...hidden('rose', [2.4, -11], -12, L(2)), { t: L(2), do: 'idle', face: 'sleep' }, { t: W(2, 'how'), do: 'gasp', face: 'surprised' }, { t: W(2, 'whole'), do: 'sad', face: 'cry' }]);
act(leo, [...hidden('leo', [-2.4, -11], 18, L(3)), { t: L(3), do: 'hold', face: 'hopeful' }, { t: W(3, 'kids'), do: 'shrug', face: 'worried' }]);
act(kidA, [...hidden('leo', [-7, -9], 90, W(3, 'kids') - .2), { t: W(3, 'kids') - .2, do: 'walk', path: [[-.4, -9.4]], speed: 7, endYaw: 40 }, { t: W(3, 'goldfish'), do: 'reach', face: 'grin' }, gone(L(4))]);
act(kidB, [...hidden('leo', [-9, -12], 90, W(3, 'kids')), { t: W(3, 'kids'), do: 'walk', path: [[-4.6, -12]], speed: 7, endYaw: 60 }, { t: W(3, 'glass'), do: 'reach', face: 'grin' }, gone(L(4))]);
act(mom, [...hidden('me', [3.0, -11], -18, W(9, 'mom\'s') - .1), { t: W(9, 'mom\'s') - .1, do: 'hold', face: 'worried' }, { t: L(10), do: 'hold', face: 'hopeful' }, { t: L(11), do: 'sad', face: 'cry' }, gone(L(12))]);
act(dad, [...hidden('dad', [2.6, -11], -20, L(12)), { t: L(12), do: 'hold', face: 'neutral' }, { t: L(13), do: 'gasp', face: 'worried' }]);
// ------------------------------------------------------------ frame
function tick(tt, s) {
  tickBubbles(tt);
  for (const b of lit) { const on = win(tt, b.t0, b.t1); b.g.visible = on; if (on) b.g.scale.setScalar(b.t0 ? Math.max(.05, backOut(clamp((tt - b.t0) / .25, 0, 1))) : 1); }
  bPhone.visible = win(tt, L(1), W(1, 'boom')) || win(tt, L(8), L(9));
  cups.forEach((c, i) => { c.visible = tt >= W(3, 'glass') + i * .15; });
  const br = W(5, 'broke');
  livVase.visible = tt < br; livShards.forEach((p) => { p.visible = tt >= br; });
  bedVase.visible = false; bedShards.forEach((p) => { p.visible = tt >= L(6); });
  blanket.visible = win(tt, L(6), L(7));
}
const S = shooter(tick);
const over = (n, who, extra = []) => ({ fit: [who, anchor(n, 0, 20.2, -23, 13, 5.8), ...extra], yaw: 0, height: -2, fov: 50, move: 'push' });
S(0, 'me', over('me', 'B'), { look: 'sunset', tag: 'hook: board over the house' });
S(L(1), 'me', { fit: ['B', anchor('me', -2.6, 4, -11, 5, 6)], yaw: 10, height: 1.0, fov: 42, move: 'push' }, { look: 'sunset', tag: 'type into the phone' });
S(W(1, 'boom') - .1, 'me', over('me', 'B'), { look: 'sunset', tag: 'it lights up' });
S(L(2), 'rose', over('rose', 'rose'), { look: 'sunset', tag: 'Rose snoring' });
S(W(2, 'whole') - .1, 'rose', { fit: ['rose', anchor('rose', 2.4, 4, -11, 4, 6)], yaw: -10, height: .8, fov: 40, move: 'push' }, { look: 'sunset', tag: 'the whole street knows' });
S(L(3), 'leo', over('leo', 'leo'), { tag: 'Leo and fish' });
S(W(3, 'kids') - .1, 'leo', { fit: ['leo', anchor('leo', -.8, 3.4, -10.4, 12, 5)], yaw: 0, height: 2.4, fov: 46, move: 'push' }, { tag: 'kids bring water' });
S(W(3, 'goldfish') - .1, 'leo', { fit: ['leo', anchor('leo', 2.2, 2.6, -11, 6, 4)], yaw: 14, height: 2.0, fov: 42, move: 'push' }, { tag: 'for his goldfish' });
S(L(4), 'liv', { fit: ['B', anchor('liv', -3, 4.4, -4.4, 6, 5)], yaw: 0, height: 1.6, fov: 42, move: 'push' }, { tag: 'never search anything' });
S(L(5), 'liv', { fit: ['B', anchor('liv', -.6, 3.4, -3.6, 6, 6)], yaw: 0, height: 3.6, fov: 44, move: 'push' }, { tag: 'broke the vase' });
S(W(5, 'vase') - .1, 'liv', { pos: [0, 7.5, 8], look: [-.2, 1.6, -3], pos2: [0, 7, 7], fov: 42 }, { tag: 'pieces' });
S(L(6), 'bed', { fit: ['B', anchor('bed', -1.6, 4.4, -4.6, 7, 6)], yaw: 0, height: 1.0, fov: 44, move: 'push' }, { tag: 'under the blanket' });
S(L(7), 'me', over('me', 'B'), { look: 'night', tag: 'the board lights up' });
S(L(8), 'me', { fit: ['B', anchor('me', -2.8, 4, -11, 5, 6)], yaw: -12, height: 1.0, fov: 42, move: 'push' }, { look: 'sunset', tag: 'typing fast' });
S(W(8, 'silly') + .7, 'me', over('me', 'B'), { look: 'sunset', tag: 'silly searches' });
S(L(9), 'me', over('me', 'B', ['mom']), { look: 'sunset', tag: "mom's board" });
S(L(10), 'me', { fit: [anchor('me', 0, 15, -23, 13, 16)], yaw: 0, height: -2, fov: 44, move: 'push' }, { look: 'sunset', tag: 'where to buy the same vase' });
S(L(11), 'me', { fit: ['B', 'mom', anchor('me', .2, 4, -11, 8, 6)], yaw: 0, height: 1.4, fov: 46, move: 'push' }, { look: 'sunset', tag: 'she broke the real one' });
S(L(12), 'dad', { fit: ['B', 'dad', anchor('dad', -.9, 4.4, -11, 9, 6)], yaw: 0, height: 1.4, fov: 46, move: 'push' }, { look: 'sunset', tag: 'find dad' });
S(L(13), 'dad', over('dad', 'dad', ['B']), { look: 'sunset', tag: 'blame the dog' });
S(L(14), 'yard', { fit: [anchor('yard', 1.6, 3.6, -12.4, 6.4, 7), anchor('yard', -2.2, 1.8, -10.8, 2.6, 3.6)], yaw: 0, height: 2.0, fov: 44, move: 'push' }, { look: 'sunset', tag: 'the dog house' });
S(W(15, 'how') - .15, 'yard', { fit: [anchor('yard', 1.6, 5.5, -12.2, 5.8, 3), anchor('yard', 5.4, 1.4, -10.6, 2, 2.6), anchor('yard', -2.2, 1.8, -10.8, 2.6, 3.6)], yaw: 0, height: .6, fov: 44, move: 'push' }, { look: 'sunset', tag: 'blame the cat' });
S(L(16), 'yard', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { look: 'sunset', tag: 'question' });
// ------------------------------------------------------------ sound effects
cue(L(1) + .2, 'tap', { db: -11 }); cue(W(1, 'boom'), 'ding', { db: -7 });
cue(W(2, 'how') - .1, 'ding', { db: -10 }); cue(W(3, 'do') - .1, 'ding', { db: -10 });
cue(W(3, 'glass'), 'clink', { db: -10 });
cue(W(5, 'broke'), 'glass_break', { db: -6 });
cue(L(6) + .2, 'cloth', { db: -12 }); cue(W(6, 'typed'), 'tap', { db: -9 });
cue(L(7), 'ding', { db: -6 });
[0, .55, 1.1].forEach((d, i) => cue(W(8, 'silly') + d, 'tap', { db: -10, rate: 1 + .1 * i }));
cue(W(9, 'board') - .2, 'ding', { db: -8 });
cue(L(13), 'ding', { db: -7 }); cue(L(14), 'dog_pant', { db: -12 });
cue(W(15, 'how') - .15, 'ding', { db: -9 });
