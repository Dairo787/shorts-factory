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
const gold = plastic('#f2c230', { rough: .3 }), dark = plastic('#1b1c22'), leather = plastic('#7a4a26', { rough: .7 });
const coinFace = new THREE.MeshStandardMaterial({ roughness: .3, map: canvasTex(128, 128, (c, w, h) => {
  c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9961a'; c.lineWidth = 12; c.beginPath(); c.arc(64, 64, 52, 0, 2 * PI); c.stroke();
  c.fillStyle = '#b8860b'; c.font = '800 78px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 68); }) });
coinFace.map.center.set(.5, .5);
function coin(parent, r = .45) {
  const g = group(parent); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .26, 28), [plastic('#d9a520', { rough: .3 }), coinFace, coinFace]);
  c.rotation.x = PI / 2; c.castShadow = true; g.add(c); const gl = glow(g, 0, 0, 0, r * 4, '#ffe066'); gl.material.opacity = .55; return g;
}
// coins in flight: streams of coins, one every `every` s from t0 to t1, each flying `dur` s from from(t) to to(t) in an arc
const pools = {}, streams = [];
function pool(set, n = 26, r = .45) { pools[set] = [...Array(n)].map(() => { const g = coin(sets[set], r); g.visible = false; return g; }); }
const stream = (set, t0, t1, every, dur, from, to, h = 2.2) => { streams.push({ set, t0, t1, every, dur, from, to, h }); return t0; };
const pos = (v) => (typeof v === 'function' ? v() : v);
function tickCoins(tt, s) {
  const list = pools[s.set]; if (!list) return; let k = 0; for (const g of list) g.visible = false;
  for (const st of streams) {
    if (st.set !== s.set) continue;
    for (let ti = st.t0; ti < st.t1 - 1e-6; ti += st.every) {
      const u = (tt - ti) / st.dur; if (u < 0 || u >= 1 || k >= list.length) continue;
      const g = list[k++]; g.visible = true; g.position.set(...hopP(pos(st.from), pos(st.to), easeIO(u), st.h)); g.rotation.set(0, u * 9, 0);
      g.scale.setScalar(u > .85 ? Math.max(.05, (1 - u) / .15) : 1);
    }
  }
}
// set coordinates of an actor's pocket / hand / a group in an actor's hand
const at3 = (o) => { const v = o.getWorldPosition(new THREE.Vector3()); const sp = sets[S0()].position; return [v.x - sp.x, v.y, v.z - sp.z]; };
let curSet = 'st'; const S0 = () => curSet;
const pocket = (id) => () => { const a = A[id]; const sp = sets[curSet].position; return [a.root.position.x - sp.x, a.root.position.y + 2.3 * a.L.scale, a.root.position.z - sp.z + .4 * a.L.scale]; };
const above = (id, dy = 7) => () => { const p = pocket(id)(); return [p[0], p[1] + dy, p[2]]; };
function jar(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z); g.scale.setScalar(s);
  cyl(g, plastic('#cfe8f5', { transparent: true, opacity: .35, rough: .1 }), 0, 1.2, 0, 1.0, 2.4, { seg: 28, cast: false });
  const fill = group(g); const heap = cyl(fill, gold, 0, 0, 0, .92, 1, { seg: 28 }); heap.position.y = .5;
  for (let i = 0; i < 7; i++) { const c = coin(fill, .3); c.position.set(Math.sin(i * 2.3) * .5, 1.02, Math.cos(i * 2.3) * .5); c.rotation.set(PI / 2 + .3 * Math.sin(i), 0, 0); c.children[1].visible = false; }
  cyl(g, plastic('#c9302a', { rough: .5 }), 0, 2.5, 0, 1.08, .3, { seg: 28 });
  g.userData.fill = fill; return g;
}
const setFill = (j, k) => { const f = j.userData.fill; f.visible = k > .02; f.scale.set(1, Math.max(.02, k * 2.1), 1); f.children.slice(1).forEach((c) => { c.scale.set(1, 1 / Math.max(.02, k * 2.1), 1); }); };
function wallet(parent) {
  const g = group(parent); box(g, leather, 0, 0, 0, 2.0, .16, 1.3);
  const lid = group(g, 0, .08, -.65); box(lid, leather, 0, 0, .65, 2.0, .16, 1.3); box(lid, plastic('#5a3418'), 0, .09, .65, 1.7, .02, 1.0, { cast: false });
  const c = coin(g, .38); c.position.set(0, .5, .1); g.userData = { lid, coin: c }; return g;
}
function purse(parent) {
  const g = group(parent); box(g, plastic('#d8336a', { rough: .5 }), 0, 0, 0, 1.6, 1.2, .7); box(g, plastic('#a8244f'), 0, .55, .36, 1.6, .2, .04, { cast: false });
  const hd = new THREE.Mesh(new THREE.TorusGeometry(.55, .09, 8, 24, PI), plastic('#a8244f')); hd.position.y = .6; g.add(hd);
  const heap = group(g, 0, .7, 0); for (let i = 0; i < 6; i++) { const c = coin(heap, .32); c.position.set(-.5 + i * .2, .05 + (i % 2) * .15, 0); c.rotation.z = .3 * Math.sin(i * 3); c.children[1].visible = false; }
  g.userData.heap = heap; return g;
}
function chair(set, x, z, ry = 0) { const g = group(sets[set], x, 0, z); g.rotation.y = ry; box(g, wood, 0, 1.1, 0, 2.0, .25, 2.0); box(g, wood, 0, 2.6, -.9, 2.0, 3.0, .25); for (const a of [-.8, .8]) for (const b of [-.8, .8]) box(g, wood, a, .5, b, .25, 1.0, .25); return g; }
// ------------------------------------------------------------ sets
const houses = street1(['#a9d3e8', '#f3d98b', '#f6efe0']);   // my house: x 0, porch at z -19
const town = sign('st', '1 STEP = 1 COIN', 6.6, 5.0, -12.2, 5.0, 2.4, { posts: 2, bg: '#ffd21e', ink: '#1b1c22' });
pool('st', 30);
const crate = box(sets.st, wood, 4.4, .9, -11.8, 2.2, 1.8, 2.2); const porchJar = jar(sets.st, 4.4, 1.8, -11.8, .9);   // my jar on a crate by the front path
// school
place('school'); tree('school', -16, -14); tree('school', 16, -14);
{ const s = sets.school; box(s, plastic('#b8503a', { map: noiseTex('#ffffff', 61, [3, 2], 12) }), 0, 6, -20, 26, 12, 6); box(s, white, 0, 12.3, -20, 27, .6, 6.6);
  box(s, plastic('#2c3346'), 0, 3, -16.9, 4, 6, .2, { cast: false }); for (const x of [-8, 8]) box(s, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .3 }), x, 6, -16.9, 4, 3, .2, { cast: false });
  box(s, walkMat(), 0, .07, -6, 60, .1, 4, { cast: false }); }
const schoolSign = board(sets.school, 'SCHOOL', 8, 2.2, { bg: '#fff6e0', ink: '#1f4f9a' }); schoolSign.position.set(0, 9.9, -16.7);
pool('school', 24, .4);
// bank
place('bank'); tree('bank', -14, -12); tree('bank', 14, -12);
{ const s = sets.bank; box(s, plastic('#e8e2d2'), 0, 6, -18, 22, 12, 6); box(s, plastic('#cfc6b2'), 0, 12.8, -15.5, 23, 1.6, 2);
  for (const x of [-7.5, -2.5, 2.5, 7.5]) cyl(s, white, x, 5.8, -14.4, .6, 11.6, { seg: 16 }); box(s, plastic('#bdb5a2'), 0, .4, -13.6, 22, .8, 3);
  box(s, plastic('#2c3346'), 0, 3.4, -14.95, 3.6, 6, .2, { cast: false }); box(s, walkMat(), 0, .07, -6, 60, .1, 8, { cast: false }); }
const bankSign = board(sets.bank, 'BANK', 7, 2.2, { bg: '#1f4f9a', ink: '#ffffff', edge: '#f2c230' }); bankSign.position.set(0, 12.8, -14.4);
// dining room
interior('home', '#e9d8c0', '#9a6b45'); windowAt('home', -6); windowAt('home', 6);
table('home', 0, -4, 10, 3.6); for (const x of [-3.2, 3.2]) plate('home', x, -4.8);
chair('home', -3.2, -7.0); chair('home', 3.2, -7.0); chair('home', 6.4, -4, -PI / 2);
pool('home', 6, .38);
const tableJar = jar(sets.home, 1.0, 2.52, -3.6, .7);
const dadWallet = wallet(sets.home); dadWallet.position.set(-3.2, 2.72, -3.4); dadWallet.rotation.x = .25;
// ------------------------------------------------------------ cast
const me = hero();
const dad = person('dad', { skin: '#c68a5e', shirt: '#2f8a5a', shirtStyle: 'tee', pants: '#3a3f4f', shoes: '#f4f1ea', hair: 'short', hairColor: '#3b2a20', scale: 1 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#d8506a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'long', hairColor: '#4a2a18', scale: .97 });
const kids = [['k1', '#4a90d8', 'curly', 'brown', '#1a120c'], ['k2', '#8a5ad0', 'bun', 'light', '#c8642a'], ['k3', '#e8503a', 'cap', 'tan', '#2f3a52']]
  .map(([id, sh, hair, skin, hc]) => person(id, { skin, shirt: sh, shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#f4f1ea', hair, hairColor: hc, scale: .82 }));
const bag = purse(mom.armR.k); bag.position.set(0, -1.6, .3);
const cone = group(kids[0].armR.k, 0, -1.2, .45); cyl(cone, plastic('#d9a35a'), 0, 0, 0, .3, .9, { r2: .05, seg: 12 }).rotation.x = PI; sph(cone, plastic('#f4a6c0'), 0, .5, 0, .38, { seg: 14 });
// ------------------------------------------------------------ action
const sidewalk = -8.8;
act(me, [put('st', 0, [-1.2, sidewalk], 90), { t: 0, do: 'walk', path: [[2.4, sidewalk]], speed: 1.4 }, { t: L(0) + 2.6, do: 'idle', face: 'smile', yaw: 20 },
  put('st', L(1), [-2, sidewalk], 90), { t: L(1) + .2, do: 'walk', path: [[.2, sidewalk]], speed: 2.4, face: 'hopeful' }, { t: W(1, 'boom') + .05, do: 'cheer', face: 'grin', yaw: 20 },
  put('st', L(3), [-16, sidewalk], 90), { t: L(3), do: 'walk', path: [[16, sidewalk]], speed: 4.2, face: 'grin' },
  put('st', W(3, 'dropped') - .05, [2.0, -11.4], 90), { t: W(3, 'dropped') - .05, do: 'reach', face: 'grin' },
  put('st', L(4), [1.6, -11.0], 30), { t: L(4), do: 'cheer', face: 'laugh' },
  put('home', L(5), [6.4, -4], -90), { t: L(5), ...sit({ face: 'smile' }) }, { t: L(6), ...sit({ face: 'surprised' }) },
  put('home', L(7), [6.4, -2.6], -90), { t: L(7), do: 'walk', path: [[4.6, -2.6]], speed: 2.2, face: 'worried' }, { t: W(7, 'flew') + .3, do: 'gasp', face: 'surprised' },
  put('st', L(8), [0, sidewalk], 90), { t: L(8), do: 'walk', path: [[9, sidewalk]], speed: 1.5, face: 'grin' },
  put('home', W(9, 'so') - .05, [3.8, -1.4], -30), { t: W(9, 'so') - .05, do: 'idle', face: 'worried' },
    put('st', L(12), [-15, sidewalk], 90), { t: L(12), do: 'run', path: [[20, sidewalk]], speed: 8.5, face: 'determined' },
  put('st', L(13), [-1.6, -12.6], 15), { t: L(13), do: 'sit', drop: 1.15, slump: true, face: 'sleep' },
  { t: L(14), do: 'sit', drop: 1.15, slump: true, face: 'worried' }, { t: L(15), do: 'sit', drop: 1.15, slump: true, face: 'cry' },
  put('st', L(16), [0, -12.6], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'walk'), do: 'shrug', face: 'grin' }]);
act(dad, [...hidden('home', [-3.2, -6.8], 0, L(5)), { t: L(5), ...sit({ face: 'smile' }) }, { t: L(6), ...sit({ face: 'surprised' }) },
  { t: L(7), ...sit({ face: 'surprised' }) }, { t: W(7, 'flew') + .2, ...sit({ face: 'cry', arms: 'gasp' }) },
  put('st', L(8), [-2.6, -13.2], 30), { t: L(8), do: 'idle', face: 'worried' }, { t: L(8) + 1.4, do: 'gasp', face: 'surprised' },
  put('home', W(9, 'so') - .05, [-3.4, -1.4], 25), { t: W(9, 'so') - .05, do: 'sad', face: 'cry' },
  put('st', L(10), [-18, sidewalk], 90), { t: L(10), do: 'run', path: [[20, sidewalk]], speed: 7, face: 'determined' },
  put('st', L(11), [-10, sidewalk], 90), { t: L(11), do: 'run', path: [[14, sidewalk]], speed: 3.6, face: 'grin' },
  put('st', L(12), [-8, sidewalk], 90), { t: L(12), do: 'run', path: [[24, sidewalk]], speed: 8.5, face: 'worried' },
  put('st', L(13), [1.8, -12.8], -15), { t: L(13), do: 'sit', drop: 1.15, slump: true, face: 'sleep' },
  { t: L(14), do: 'sit', drop: 1.15, slump: true, face: 'worried' }, { t: L(15), do: 'sit', drop: 1.15, slump: true, face: 'cry' }, gone(L(16))]);
act(mom, [...hidden('home', [3.2, -6.8], 0, L(5)), { t: L(5), ...sit({ face: 'smile' }) }, { t: L(7), ...sit({ face: 'surprised' }) },
  put('bank', L(9), [1.2, -9.4], -10), { t: L(9), do: 'wave', face: 'grin' }, { t: W(9, 'bank') + .3, do: 'point', face: 'smile', yaw: -40 }, gone(W(9, 'so') - .05),
  put('st', L(14), [-10, sidewalk], 90), { t: L(14), do: 'walk', path: [[12, sidewalk]], speed: 3.2, face: 'grin' },
  put('st', L(15), [5.6, -13.4], -30), { t: L(15), do: 'laugh', face: 'laugh' }, gone(L(16))]);
kids.forEach((k, i) => act(k, [...hidden('school', [-14 + i * 4.2, -5.4 + (i % 2) * 1.2], 90, L(2)), { t: L(2), do: 'walk', path: [[2 + i * 4.2, -5.4 + (i % 2) * 1.2]], speed: 4.2, face: 'smile' },
  ...(i === 0 ? [{ t: W(2, 'snack') - .1, do: 'eat', face: 'grin', yaw: 20 }] : [{ t: W(2, 'snack') - .1, do: 'idle', face: 'grin', yaw: 10 }]), gone(L(3))]));
// ------------------------------------------------------------ coin streams (every step: walk 3.6 studs a stride -> a coin every half stride)
const pk = pocket, ab = above;
stream('st', .5, L(0) + 2.6, .55, .5, ab('B'), pk('B'), .5);
const boomT = stream('st', W(1, 'boom'), W(1, 'boom') + .1, 1, .55, ab('B'), pk('B'), .6);
stream('school', L(2) + .2, W(2, 'snack') - .3, .45, .5, ab('k1', 6), pk('k1'), .5);
stream('school', L(2) + .4, W(2, 'snack') - .3, .45, .5, ab('k2', 6), pk('k2'), .5);
stream('school', L(2) + .3, W(2, 'snack') - .3, .45, .5, ab('k3', 6), pk('k3'), .5);
stream('st', L(3) + .2, W(3, 'dropped') - .2, .42, .5, ab('B'), pk('B'), .5);
stream('st', W(3, 'dropped') + .1, L(4) - .2, .3, .6, [2.8, 3.0, -11.2], [4.4, 4.4, -11.8], 1.0);
const walletC = [-3.2, 3.2, -3.3];
stream('home', W(7, 'flew') - .1, W(7, 'flew'), 1, .7, walletC, pk('B'), 2.5);
stream('st', L(8) + .4, lineEnd8(), .42, .8, [-2.4, 3.0, -12.8], pk('B'), 2.5);
function lineEnd8() { return L(9) - .3; }
stream('st', L(11) + .4, L(12) - .3, .33, .8, [4.4, 4.2, -11.8], pk('dad'), 3);
stream('st', L(12) + .3, L(13) - .3, .3, .5, pk('dad'), pk('B'), 2);
stream('st', L(14) + .4, L(15) - .3, .45, .9, [-1.6, 2.2, -12.4], () => at3(bag), 3);
stream('st', L(14) + .62, L(15) - .3, .45, .9, [1.8, 2.4, -12.6], () => at3(bag), 3);
// ------------------------------------------------------------ frame
const prog2 = (tt, a, b) => clamp((tt - a) / (b - a), 0, 1);
function tick(tt, s) {
  curSet = s.set;
  // the jar fills on the weekend, is full on Sunday, is on the dinner table, empties when Dad jogs, and has a little back when I chase him
  let k = 0;
  if (tt < W(3, 'dropped')) k = .05; else if (tt < L(4)) k = lerp(.1, .85, prog2(tt, W(3, 'dropped'), L(4) - .2)); else if (tt < L(11)) k = .9;
  else if (tt < L(12)) k = lerp(.9, .05, prog2(tt, L(11) + .4, L(12) - .3)); else k = 0.0;
  setFill(porchJar, k); setFill(tableJar, .9);
  porchJar.visible = tt >= W(3, 'dropped') - .1 && tt < L(13); crate.visible = tt < L(13);
  // the wallet opens on line 6; its last coin leaves on 'flew'
  const open = prog2(tt, L(6) + .2, L(6) + .8); dadWallet.userData.lid.rotation.x = -open * 1.9; dadWallet.visible = tt >= L(5) && tt < L(8);
  dadWallet.userData.coin.visible = open > .3 && tt < W(7, 'flew') - .1;
  // Mom's purse: empty at the bank, filling on her walk, full at home
  bag.visible = tt >= L(9); bag.userData.heap.visible = tt >= L(14) + 1; bag.userData.heap.scale.setScalar(tt >= L(15) ? 1.6 : lerp(.5, 1.2, prog2(tt, L(14) + 1, L(15))));
  cone.visible = tt >= W(2, 'snack') - .1;
  town.visible = s.set === 'st' && s.tag.startsWith('hook');
  tickCoins(tt, s);
}
const SH = shooter(tick);
const an = anchor;
SH(0, 'st', { fit: ['B', town], yaw: 0, height: 2.2, fov: 46, move: 'track' }, { tag: 'hook: paid per step' });
SH(L(1), 'st', { fit: ['B', an('st', -1, 2.6, sidewalk, 5, 4)], yaw: 10, height: 1.4, fov: 40, move: 'push' }, { tag: 'one step' });
SH(W(1, 'boom') - .1, 'st', { fit: ['B', an('st', .2, 6, sidewalk, 3, 6)], yaw: -10, height: .6, fov: 40, move: 'push' }, { tag: 'boom coin' });
SH(L(2), 'school', { fit: ['k1', 'k2', 'k3', schoolSign], yaw: 0, height: 2.4, fov: 46, move: 'track' }, { tag: 'kids walk to school' });
SH(W(2, 'snack') - .15, 'school', { fit: ['k1', an('school', 2, 3, -5.4, 4, 4)], yaw: 10, height: .6, fov: 40, move: 'push' }, { tag: 'a snack' });
SH(L(3), 'st', { on: 'B', at: 'chest', size: 'full', side: -60, move: 'track', height: 1.4 }, { tag: 'around the block' });
SH(W(3, 'dropped') - .1, 'st', { fit: ['B', porchJar], yaw: 10, height: 1.8, fov: 40, move: 'push' }, { tag: 'coins into the jar' });
SH(L(4), 'st', { fit: ['B', porchJar], yaw: -10, height: 1.6, fov: 42, move: 'push' }, { tag: 'jar full', look: 'sunset' });
SH(L(5), 'home', { fit: ['dad', 'mom', 'B', tableJar], yaw: 0, height: 2.6, fov: 40, margin: .04, move: 'push' }, { tag: 'dinner' });
SH(L(6), 'home', { fit: ['dad', dadWallet], yaw: 8, height: 2.6, fov: 40, move: 'push' }, { tag: 'wallet, one coin' });
SH(L(7), 'home', { fit: ['dad', 'B', dadWallet], yaw: 20, height: 2.0, fov: 44, move: 'push' }, { tag: 'my one step' });
SH(L(8), 'st', { fit: ['dad', 'B'], yaw: 0, height: 2.4, fov: 44, margin: .25, move: 'track' }, { tag: 'family money flashback', grade: 'warm' });
SH(L(9), 'bank', { fit: ['mom', bankSign], yaw: 0, height: 2.0, fov: 46, margin: .25, move: 'push' }, { tag: 'Mom at the bank' });
SH(W(9, 'so') - .1, 'home', { fit: ['dad', 'B', tableJar], yaw: 0, height: 3.0, fov: 38, margin: .06, move: 'push' }, { tag: 'all from Dad' });
SH(L(10), 'st', { fit: ['dad'], yaw: 25, height: 1.2, fov: 40, margin: .3, move: 'track' }, { tag: 'Dad jogs', look: 'morning' });
SH(L(11), 'st', { fit: ['dad', porchJar], yaw: 60, height: 3.0, fov: 42, margin: .2, move: 'track' }, { tag: 'jar to Dad', look: 'morning' });
SH(L(12), 'st', { fit: ['B', 'dad'], yaw: 25, height: 2.0, fov: 44, move: 'track' }, { tag: 'I chase', look: 'morning' });
SH(L(13), 'st', { fit: ['dad', 'B'], yaw: 0, height: 3.0, fov: 42, move: 'push' }, { tag: 'too tired', look: 'golden' });
SH(L(14), 'st', { fit: ['dad', 'B', 'mom'], yaw: 0, height: 3.4, fov: 48, margin: .2, move: 'track' }, { tag: 'Mom walks', look: 'golden' });
SH(L(15), 'st', { fit: ['mom', 'dad', 'B'], yaw: 0, height: 3.0, fov: 46, move: 'push' }, { tag: 'Mom has it all', look: 'golden' });
SH(L(16), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'question', look: 'golden' });
// ------------------------------------------------------------ sound effects
cue(W(1, 'boom'), 'coins', { db: -7 });
cue(L(2) + .6, 'coins', { db: -12 });
cue(W(3, 'dropped') + .2, 'coins', { db: -9 });
cue(L(6) + .25, 'cloth', { db: -10 });
cue(W(7, 'flew'), 'ding', { db: -7 });
cue(L(8) + .9, 'coins', { db: -11 });
cue(L(11) + .7, 'coins', { db: -9 });
cue(L(12) + .6, 'coins', { db: -10 });
cue(L(13) + .1, 'thud', { db: -10 });
cue(L(14) + 1.2, 'coins', { db: -9 });
cue(L(15) + .2, 'coins', { db: -8 });
