const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, walkMat, clamp, lerp, easeIO } = window.BT;
const PI = Math.PI;
const L = (i) => lineStart(i);
const N = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const W = (i, w, k = 1) => { let n = 0; for (const x of lineWords(i)) if (N(x.w) === N(w) && ++n === k) return x.s; throw new Error(`"${w}" #${k} not in line ${i}`); };
const win = (tt, a, b) => tt >= a && tt < b;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const pop = (o, tt, t0, t1 = 1e9, base = 1) => { const on = win(tt, t0, t1); o.visible = on; if (on) o.scale.setScalar(base * Math.max(.02, backOut(clamp((tt - t0) / .3, 0, 1)))); };
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0, do: 'place', set, at: pos, yaw }];
const put = (set, t0, pos, yaw) => ({ t: t0, do: 'place', set, at: pos, yaw });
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
// ------------------------------------------------------------ sets
const din = interior('din', '#f6d9b0', '#a8744a');
const wood = plastic('#8a5a34'), white = plastic('#f7f4ee');
// the dinner table, chairs, plates
box(din, plastic('#b07a44'), 0, 2.35, -3, 10, .35, 3.6); for (const x of [-4.5, 4.5]) for (const z of [-4.4, -1.6]) box(din, wood, x, 1.1, z, .4, 2.2, .4);
for (const x of [-3.2, 0, 3.2]) { cyl(din, white, x, 2.57, -2.4, .85, .09, { seg: 28 }); box(din, plastic('#c8c8cc', { rough: .3 }), x + 1.1, 2.56, -2.3, .12, .04, 1.2, { cast: false }); }
// the dark hallway on the back wall, a couch, a window with curtains, a piano
box(din, plastic('#3a2a30'), -10.5, 4.2, -11.7, 5.4, 8.4, .1, { cast: false }); for (const [x, y, w, h] of [[-13.4, 4.2, .5, 8.6], [-7.6, 4.2, .5, 8.6], [-10.5, 8.7, 6.3, .5]]) box(din, white, x, y, -11.6, w, h, .3);
const couch = group(din, 12, 0, -8.6); { const m = plastic('#4a7fd0', { rough: .95 }), d = plastic('#38649f', { rough: .95 }); box(couch, m, 0, 1.0, 0, 9, 1.2, 3); box(couch, d, 0, 2.8, -1.4, 9, 2.8, .7); for (const s of [-1, 1]) box(couch, d, s * 4.8, 1.9, 0, .8, 1.8, 3.2); }
const winG = group(din, 1.5, 7.4, -11.6); box(winG, plastic('#9fd0ff', { emissive: '#9fd0ff', ei: .35 }), 0, 0, 0, 5, 4.4, .1, { cast: false }); box(winG, white, 0, 0, .1, .2, 4.4, .1, { cast: false }); box(winG, white, 0, 0, .1, 5, .2, .1, { cast: false });
for (const s of [-1, 1]) box(din, plastic('#c83a4a', { rough: .95 }), 1.5 + s * 3.2, 6.6, -11.3, 1.5, 6.6, .4);
const piano = group(din, 23, 0, -9.6); { const k = plastic('#24222a', { rough: .25 }); box(piano, k, 0, 3, 0, 8, 6, 2.4); box(piano, k, 0, 2.7, 1.7, 8, .5, 1.2); box(piano, white, 0, 3.02, 1.75, 7.4, .14, 1.0, { cast: false }); for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) box(piano, plastic('#111116'), -3.45 + i * .52, 3.13, 1.5, .28, .14, .55, { cast: false }); }

// outside: two houses, a doghouse and a dog
place('yard');
const hs = street('yard', { len: 300, houses: [{ x: -30, side: -1, color: '#a9d3e8' }, { x: 0, side: -1, color: '#f2b8b0', chimney: false }, { x: 30, side: -1, color: '#f6efe0' }, { x: 56, side: -1 }], trees: [{ x: 44, side: -1 }], lamps: [-42, 40] });
const yd = sets.yard, mHouse = hs[1];
const dogh = group(yd, -16.5, 0, -14); { const r = plastic('#c0392b'), w = plastic('#d9a35a'); box(dogh, w, 0, 1.6, 0, 3.8, 3.2, 3.4); for (const s of [-1, 1]) { const p = box(dogh, r, s * 1.15, 3.9, 0, 2.9, .3, 4.0); p.rotation.z = -s * .62; } box(dogh, plastic('#2a1a10'), 0, 1.1, 1.72, 1.7, 2.2, .06, { cast: false }); box(dogh, white, 0, 2.7, 1.74, 1.9, .5, .05, { cast: false }); }
const dogG = group(yd, -13.2, 0, -12.2); dogG.rotation.y = .5; { const m = plastic('#c8883a'), d = plastic('#8a5a2a'), k = plastic('#1a1a1a'); box(dogG, m, 0, 1.1, 0, 1.2, 1.1, 2.1); box(dogG, m, 0, 2.1, 1.05, 1.3, 1.2, 1.1); box(dogG, m, 0, 1.85, 1.75, .8, .55, .5); box(dogG, k, 0, 2.05, 2.02, .32, .24, .08);
  for (const s of [-1, 1]) { box(dogG, d, s * .72, 2.15, 1.0, .22, .9, .55); box(dogG, k, s * .33, 2.4, 1.62, .16, .18, .04); for (const z of [-.75, .75]) box(dogG, m, s * .4, .35, z, .34, .75, .34); } const t = box(dogG, m, 0, 1.9, -1.15, .24, 1.1, .24); t.rotation.x = -.6; box(dogG, plastic('#e0262a'), 0, 1.55, .75, 1.32, .24, .7); }

// ------------------------------------------------------------ vegetables (big plain shapes, readable at once)
function broccoli(parent, s = 1) { const g = group(parent); g.scale.setScalar(s); const stem = plastic('#a8d870', { rough: .8 }), head = plastic('#2f7a2a', { rough: .95 }), head2 = plastic('#3c9236', { rough: .95 });
  cyl(g, stem, 0, 1.3, 0, .62, 2.6, { r2: .5, seg: 12 }); for (const a of [-1, 1]) { const b = cyl(g, stem, a * .55, 2.6, 0, .26, 1.4, { seg: 8 }); b.rotation.z = -a * .6; }
  let i = 0; for (const [x, y, z, r] of [[0, 3.9, 0, 1.25], [-1.25, 3.35, 0, 1.0], [1.25, 3.35, 0, 1.0], [0, 3.35, 1.0, .95], [0, 3.4, -1.0, .95], [-.75, 4.05, .5, .85], [.8, 4.05, -.4, .85]]) { sph(g, i % 2 ? head : head2, x, y, z, r, { seg: 12 }); for (let k = 0; k < 7; k++) sph(g, i % 2 ? head2 : head, x + Math.cos(k * 2.4) * r * .7, y + r * (.45 + .1 * (k % 3)), z + Math.sin(k * 2.4) * r * .7, r * .3, { seg: 7 }); i++; } return g; }
function sprout(parent, r = 1) { const g = group(parent); const cols = ['#a6d65c', '#7fb83c', '#94c94a'];
  sph(g, plastic('#6a9e30', { rough: .85 }), 0, 0, 0, r * .9, { seg: 20 });
  // overlapping round leaves hugging the ball, each with a pale midrib
  const leafAt = (lon, lat, k) => { const leaf = group(g); leaf.rotation.order = 'YXZ'; leaf.rotation.set(-lat, lon, 0);
    sph(leaf, plastic(cols[k % 3], { rough: .8 }), 0, 0, r * .72, r * .62, { seg: 16, s: [1, 1.08, .42] });
    box(leaf, plastic('#dcf0a8'), 0, -r * .08, r * .985, r * .055, r * .7, r * .03, { cast: false }); };
  for (let i = 0; i < 5; i++) leafAt(i / 5 * 2 * PI, -.35, i); for (let i = 0; i < 4; i++) leafAt(i / 4 * 2 * PI + .5, .55, i + 1); leafAt(0, 1.45, 2);
  cyl(g, plastic('#e4f2c0'), 0, -r * .96, 0, r * .3, r * .22, { seg: 10 }); return g; }
function pea(parent, r = 1) { const g = group(parent); sph(g, plastic('#5fc832', { rough: .3 }), 0, 0, 0, r, { seg: 28 }); sph(g, plastic('#d8ffb0', { emissive: '#b8ee88', ei: .4 }), -r * .35, r * .45, r * .78, r * .14, { seg: 8, cast: false }); return g; }
function carrot(parent) { const g = group(parent); const o = plastic('#ff7a14', { rough: .6 }), l = plastic('#3f9a2a', { rough: .9 }); cyl(g, o, 0, 7, 0, .25, 14, { r2: 2.2, seg: 16 }); for (const y of [4, 7, 10]) cyl(g, plastic('#d86008'), 0, y, 0, .28 + (y / 14) * 1.95, .14, { r2: .28 + (y / 14) * 1.95, seg: 16, cast: false });
  for (const [x, z, a] of [[0, 0, 0], [-1, 0, .5], [1, 0, -.5], [0, -.8, .2]]) { const s = box(g, l, x * 1.1, 16, z, .55, 4.2, .55); s.rotation.z = a; sph(g, l, x * 2.1, 18, z, .75, { seg: 10 }); } return g; }

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const leo = person('leo', { skin: 'brown', shirt: '#e8503a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'cap', hairColor: '#2fa85a', scale: .8 });
const mia = person('mia', { skin: 'light', shirt: '#5ab0e8', shirtStyle: 'dress', pants: '#5ab0e8', shoes: '#e84a6a', hair: 'long', hairColor: '#e8b43a', scale: .8 });
const dad = person('dad', { skin: 'warm', shirt: '#4a6ab8', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'short', hairColor: '#2a1c14', glasses: true, scale: 1.05 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#2fb5a8', shirtStyle: 'dress', pants: '#2fb5a8', shoes: '#e86a5a', hair: 'bun', hairColor: '#3a2418' });
for (const [x, c] of [[-.3, '#e8a0ff']]) { box(mom.armL.k, plastic('#8a3a5a'), x, -1.35, .15, 1.0, .9, .55); const h = new THREE.Mesh(new THREE.TorusGeometry(.36, .07, 8, 16, PI), plastic('#8a3a5a')); h.position.set(x, -.9, .15); mom.armL.k.add(h); }   // her purse

// ------------------------------------------------------------ the food that moves
const onPlate = [-3.2, 0, 3.2].map((x) => [[-.3, 0], [.25, .2], [.1, -.3]].map(([dx, dz]) => { const s = sprout(din, .26); s.position.set(x + dx, 2.85, -2.4 + dz); return s; })).flat();
const hookBroc = broccoli(din); hookBroc.position.set(2.6, 2.55, -3.6);
const tiny = pea(din, .22), chairPea = pea(din, 1.6); chairPea.position.set(6.6, 3.45, -1.0);
const napkin = group(din, 4.4, 2.56, -1.7); box(napkin, white, 0, 0, 0, 1.5, .08, 1.5); for (const i of [-1, 1]) { box(napkin, plastic('#e0262a'), i * .45, .05, 0, .22, .02, 1.5, { cast: false }); box(napkin, plastic('#e0262a'), 0, .06, i * .45, 1.5, .02, .22, { cast: false }); }
const chair = group(din, 6.6, 0, -1.2); chair.scale.setScalar(1.3); { box(chair, wood, 0, 1.2, 0, 2.2, .3, 2.2); box(chair, wood, 0, 2.9, -1.0, 2.2, 3.2, .3); for (const x of [-.9, .9]) for (const z of [-.9, .9]) box(chair, wood, x, .55, z, .28, 1.1, .28); }
const flyBroc = broccoli(yd, .28), bTree = broccoli(yd, 2.6); bTree.position.set(-16.5, 1.0, -14.6);
const carrotG = carrot(yd); carrotG.position.set(3.2, -10, -27);
const debris = [...Array(8)].map((_, i) => box(yd, plastic('#4b4f5c'), 0, 0, 0, 1.6, .35, 1.3));
const shoeG = group(yd, 3.6, .95, -13.4); shoeG.scale.setScalar(1.7); { box(shoeG, plastic('#e84a6a'), 0, 0, 0, .9, .6, 1.6); box(shoeG, white, 0, -.36, 0, 1.0, .18, 1.7); sph(shoeG, plastic('#e84a6a'), 0, -.05, .8, .45, { seg: 16, s: [1, .7, 1] }); box(shoeG, plastic('#3a1a20'), 0, .31, -.35, .6, .04, .7, { cast: false }); for (const z of [.15, .4, .65]) box(shoeG, white, 0, .33, z, .55, .05, .09, { cast: false }); } const miniCarrot = carrot(yd); miniCarrot.scale.setScalar(.14); miniCarrot.rotation.z = -.6;
// the pile that comes out of hiding
const rollers = [[-6.8, 2.3, -5.6], [-12.6, 1.5, -5.0], [-8.6, 1.3, -1.6], [-4.8, 1.2, -8.4], [-14.6, 2.0, -2.4], [8.4, 1.6, -6], [-11, 1.1, 1.2], [-16, 1.4, -7]].map(([x, r, z]) => { const s = sprout(din, r); return { s, x, r, z }; });
const underCouch = [[8.9, 1.3], [12, 1.6], [15.2, 1.3]].map(([x, r]) => { const s = sprout(din, r); s.position.set(x, r * .85, -7.4); return s; });
const behindCurtain = [.95, 2.7, 4.45, 6.2].flatMap((y) => [-1.7, 4.7].map((x) => { const s = sprout(din, .95); s.position.set(x, y, -10.3); return s; }));
const inPiano = [[-2.4, 6.6, 1.1], [0, 7.2, 1.5], [2.5, 6.7, 1.2], [1.2, 6.2, .9]].map(([x, y, r]) => { const s = sprout(piano, r); s.position.set(x, y, 0); return s; });
const lid = box(piano, plastic('#24222a', { rough: .25 }), -2.6, 8.4, -.6, 8, .3, 2.4); lid.rotation.z = .5;
const dadPile = [[6.4, .95, -3.6], [8.2, .95, -3.8], [10.0, .95, -3.4], [6.9, .95, -1.7], [8.8, .95, -1.6], [7.3, 2.55, -3.0], [9.1, 2.55, -2.9], [8.2, 4.1, -3.0]].map(([x, y, z]) => { const s = sprout(din, .95); s.position.set(x, y, z); return s; })
  .concat([[2.9, 2.85, -2.2], [3.5, 2.85, -2.5], [3.1, 3.2, -2.45]].map(([x, y, z]) => { const s = sprout(din, .3); s.position.set(x, y, z); return s; }));
const bigPea = pea(din, 2.1), dust = glow(din, -10.5, 2, -10, 7, '#c8e890'); dust.material.opacity = 0;

// ------------------------------------------------------------ timing
const tShake = W(9, 'shake') - .4, tRoll = L(10), tMore = L(11), tPile = L(12), tStand = L(16), tPop = W(16, 'popped') - .05;
flash(W(1, 'boom'));
const hop = (p0, p1, u, h) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 4 * h * u * (1 - u), lerp(p0[2], p1[2], u)];

// ------------------------------------------------------------ action
const SEAT = { B: [-3.2, -4.9], mom: [0, -5.0], dad: [3.2, -4.9] };
const sit = (o = {}) => ({ do: 'sit', drop: .2, ...o });
act(B, [{ t: 0, do: 'place', set: 'din', at: [-2.4, -5.2], yaw: 10 }, { t: 0, do: 'idle', face: 'smile', look: [2.6, 6, -3.6] }, { t: W(0, 'grows'), do: 'gasp', face: 'surprised', look: [2.6, 9, -3.6] },
  put('din', L(1), [3.6, -3.4], 25), { t: L(1), do: 'reach', face: 'smile', look: [3.6, 1, 0] }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised', look: [6.6, 3, -1] }, gone(L(2)),
  put('din', L(6), SEAT.B, 8), { t: L(6), ...sit({ face: 'worried' }) }, { t: W(6, 'worst'), ...sit({ face: 'sad' }) }, { t: L(7), do: 'eat', face: 'determined' }, { t: L(8), do: 'sit', drop: .2, face: 'neutral', look: [3.2, 4, -4] },
  { t: L(9), do: 'sit', drop: .2, face: 'worried', look: [-10, 2, -8] }, put('din', L(10), [-1.2, -6.6], -75), { t: L(10), do: 'gasp', face: 'surprised' }, { t: L(11), do: 'gasp', face: 'surprised' }, gone(L(12)),
  put('din', L(14), SEAT.B, 25), { t: L(14), ...sit({ face: 'surprised' }) }, gone(L(17)),
  put('din', L(17), [0, 3.2], 0), { t: L(17), do: 'idle', face: 'smile' }, { t: W(17, 'you'), do: 'point', face: 'grin' }]);
act(leo, [...hidden('yard', [-10.8, -12.6], -60, L(2)), { t: L(2), do: 'reach', face: 'grin', look: [-13.2, 2, -12] }, { t: W(2, 'and'), do: 'idle', face: 'smile', look: [-16.5, 6, -14] }, { t: W(2, 'tree') - .1, do: 'gasp', face: 'surprised', look: [-16.5, 11, -14] }, gone(L(3))]);
act(mia, [...hidden('yard', [2.2, -14.8], 0, L(3)), { t: L(3), do: 'reach', face: 'grin', lookDown: 25 }, { t: W(3, 'burst') - .15, do: 'gasp', face: 'surprised', look: [3.2, 18, -27], yaw: 165 }, gone(L(4))]);
act(dad, [...hidden('din', [2.6, -5.6], -5, L(4)), { t: L(4), do: 'idle', face: 'determined' }, { t: W(4, 'dad'), do: 'point', face: 'determined' },
  { t: L(5), do: 'talk', face: 'determined' }, { t: W(5, 'only'), do: 'point', face: 'determined' },
  { t: L(6), do: 'hold', face: 'grin' }, put('din', L(7), SEAT.dad, -8), { t: L(7), ...sit({ face: 'neutral', look: [-3.2, 4, -4] }) }, { t: L(8), do: 'eat', face: 'neutral' }, { t: W(8, 'smiled'), ...sit({ face: 'grin' }) },
  { t: L(9), do: 'sit', drop: .2, face: 'worried', look: [-10, 2, -8] }, put('din', L(10), [4.6, -6.6], -70), { t: L(10), do: 'gasp', face: 'worried' },
  { t: L(12), do: 'sad', face: 'worried', yaw: 0 }, { t: W(12, 'years'), do: 'shrug', face: 'hopeful', yaw: 0 }, gone(L(13)),
  put('din', L(14), SEAT.dad, -20), { t: L(14), ...sit({ face: 'sad', look: [0, 6, -5] }) }, { t: L(15), do: 'eat', face: 'sad' }, gone(L(17))]);
act(mom, [...hidden('din', SEAT.mom, 0, L(6)), { t: L(6), ...sit({ face: 'smile' }) }, { t: L(9), ...sit({ face: 'worried', look: [-10, 2, -8] }) }, put('din', L(10), [-3.8, -7.4], -70), { t: L(10), do: 'gasp', face: 'surprised' }, gone(L(12)),
  put('din', L(14), [-.4, -5.0], 8), { t: L(14), do: 'idle', face: 'determined', look: [3.2, 3, -3] }, { t: W(14, 'pointed'), do: 'point', face: 'determined', yaw: 45 }, { t: W(14, 'clean'), do: 'point', face: 'determined', yaw: 45 },
  { t: L(15), do: 'idle', face: 'determined', look: [3.2, 3, -3] }, { t: L(16), do: 'idle', face: 'smile', yaw: 0 }, { t: tPop, do: 'gasp', face: 'surprised' }, { t: tPop + .9, do: 'shrug', face: 'worried' }, gone(L(17))]);

// ------------------------------------------------------------ frame
function tick(tt, s) {
  const seen = (o, a, b) => { o.visible = win(tt, a, b); };
  onPlate.forEach((o) => seen(o, L(6), L(10)));
  hookBroc.visible = tt < L(1); hookBroc.scale.setScalar(.22 + .9 * clamp(backOut(clamp((tt - .35) / .8, 0, 1)), 0, 1.15));
  // one pea off the table into the napkin; boom: the beach ball sized pea on the chair
  const u = clamp((tt - W(1, 'slip')) / Math.max(.3, W(1, 'napkin') - W(1, 'slip')), 0, 1); tiny.position.set(...hop([3.2, 2.8, -2.2], [4.4, 2.6, -1.8], u, .9)); seen(tiny, L(1), W(1, 'boom'));
  seen(chairPea, W(1, 'boom') - .02, L(2)); chairPea.scale.setScalar(.2 + .8 * backOut(clamp((tt - W(1, 'boom')) / .35, 0, 1)));
  chair.visible = win(tt, W(1, 'boom') - .02, L(2)); napkin.visible = win(tt, L(1), W(1, 'boom'));
  // Leo tosses the broccoli to the dog; a broccoli tree bursts out of the doghouse
  const v = clamp((tt - W(2, 'fed')) / .6, 0, 1); flyBroc.position.set(...hop([-11.6, 3.0, -12.4], [-13.0, 1.7, -10.4], v, 1.6)); seen(flyBroc, L(2), W(2, 'and'));
  const g = clamp((tt - W(2, 'tree') + .35) / .5, 0, 1); bTree.visible = g > 0 && tt < L(4); bTree.scale.setScalar(2.6 * Math.max(.05, backOut(g)));
  // Mia's carrot: small in the shoe, then up through the roof
  const c = clamp((tt - W(3, 'burst') + .12) / .45, 0, 1); carrotG.position.y = lerp(-10, 9.5, backOut(c)); carrotG.visible = c > 0 && tt < L(4);
  miniCarrot.position.set(3.6, 3.6 - clamp((tt - W(3, 'shoe') + .5) / .5, 0, 1) * 2.2, -13.0); miniCarrot.visible = win(tt, L(3), W(3, 'burst') - .12);
  shoeG.visible = win(tt, L(3), L(4));
  debris.forEach((d, i) => { const q = tt - W(3, 'burst'), a = i / 8 * 2 * PI; d.visible = q >= 0 && q < 1.6; d.position.set(3.2 + Math.cos(a) * (2 + q * 6), 16 + q * 7 - q * q * 8, -27 + Math.sin(a) * (2 + q * 4)); d.rotation.set(q * 6 + i, q * 4, i); });
  // the floor shakes, the big sprout rolls out of the hallway, then the rest
  rollers.forEach((o, i) => { const t0 = i === 0 ? tRoll + .1 : tMore + (i - 1) * .18, k = easeIO(clamp((tt - t0) / (i === 0 ? 1.0 : .6), 0, 1));
    o.s.position.set(lerp(-10.5, o.x, k), o.r, lerp(-13 - o.r, o.z, k)); o.s.rotation.set(k * 6, 0, -k * 4 * Math.sign(o.x + 10.5 || 1)); o.s.visible = tt >= t0 && tt < L(17); });
  dust.material.opacity = win(tt, tShake, tRoll + .5) ? .5 + .2 * Math.sin(tt * 20) : 0;
  const hid = clamp((tt - W(13, 'under')) / .4, 0, 1); underCouch.forEach((o) => { o.visible = tt >= tPile && tt < L(17) && hid > 0; }); couch.rotation.z = -.09 * hid * (tt < L(17) ? 1 : 0); couch.position.y = 2.3 * hid * (tt < L(17) ? 1 : 0);
  behindCurtain.forEach((o, i) => { const k = clamp((tt - W(13, 'behind') - i * .08) / .3, 0, 1); o.visible = k > 0 && tt < L(17); o.scale.setScalar(Math.max(.02, backOut(k))); });
  const pk = clamp((tt - W(13, 'inside') + .05) / .35, 0, 1); inPiano.forEach((o) => { o.visible = pk > 0 && tt < L(17); o.scale.setScalar(Math.max(.02, backOut(pk))); }); lid.visible = pk > 0; lid.position.y = 6.6 + 2 * pk;
  dadPile.forEach((o) => seen(o, L(14), L(17)));
  // the pea from Mom's purse
  const p = clamp((tt - tPop) / .8, 0, 1); bigPea.visible = tt >= tPop && tt < L(17); bigPea.position.set(...hop([1.5, 2.6, -4.6], [3.4, 2.1, 1.6], p, 4)); bigPea.scale.setScalar(.15 + .85 * clamp(p * 2.2, 0, 1));
  s.roll = win(tt, tShake, tRoll + .6) ? Math.sin(tt * 34) * 1.6 : 0;
}
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, each: tick, ...o });
S(0, 'din', { fit: ['B', anchor('din', 2.6, 5.2, -3.6, 5, 5.6)], yaw: 6, height: 2.0, fov: 44, margin: .06, move: 'push' }, { tag: 'hook: the broccoli grows' });
S(W(0, 'grows') - .1, 'din', { fit: ['B', anchor('din', 2.6, 5.6, -3.6, 6, 7)], yaw: -6, height: 1.6, fov: 44 }, { tag: 'it grows ten times' });
S(L(1), 'din', { pos: [5.6, 6.4, 8.5], look: [4.2, 2.8, -2.6], pos2: [5.4, 6.2, 7.4], fov: 42 }, { tag: 'a pea into the napkin' });
S(W(1, 'boom') - .02, 'din', { fit: ['B', anchor('din', 6.6, 3.2, -1.2, 4.8, 4.8)], yaw: 2, height: 2.0, fov: 46, move: 'push' }, { tag: 'boom: a giant pea on the chair' });
S(L(2), 'yard', { fit: ['leo', anchor('yard', -13.2, 1.6, -12.0, 3, 3.2)], yaw: 0, height: 1.8, fov: 42, move: 'push' }, { tag: 'Leo feeds the dog' });
S(W(2, 'and') - .05, 'yard', { pos: [-9, 6, 12], look: [-15.6, 6.4, -14], pos2: [-9.4, 6, 10.6], fov: 50 }, { ext: 30, tag: 'a broccoli tree from the doghouse' });
S(L(3), 'yard', { fit: ['mia', shoeG], yaw: 8, height: 2.6, fov: 40, move: 'push' }, { tag: 'a carrot in her shoe' });
S(W(3, 'burst') - .12, 'yard', { pos: [-6, 9, 28], look: [2.6, 13.5, -26], fov: 52 }, { ext: 44, tag: 'the carrot bursts through the roof' });
S(L(4), 'din', { fit: ['dad'], yaw: 14, height: .8, fov: 40, move: 'push' }, { tag: 'strict dad' });
S(L(5), 'din', { on: 'dad', at: 'chest', size: 'medium', zoom: 1.2, side: -10, height: .4, move: 'push' }, { tag: 'clean your plate' });
S(W(5, 'only') - .05, 'din', { on: 'dad', at: 'head', size: 'medium', side: 14, height: .2, move: 'push' }, { tag: 'only sneaky people' });
S(L(6), 'din', { fit: ['B', 'mom', 'dad'], yaw: 0, height: 5, fov: 46, move: 'push' }, { tag: 'sprouts for dinner' });
S(W(6, 'worst') - .05, 'din', { pos: [-.6, 6.2, 7.5], look: [-2.8, 3.6, -3.4], pos2: [-.9, 6.0, 6.4], fov: 40 }, { tag: 'the worst food' });
S(L(7), 'din', { fit: ['B'], yaw: 18, height: 2.2, fov: 38, move: 'push' }, { tag: 'B eats every one' });
S(L(8), 'din', { fit: ['dad'], yaw: -16, height: 2.0, fov: 38, move: 'push' }, { tag: 'dad eats fast' });
S(W(8, 'smiled') - .1, 'din', { on: 'dad', at: 'head', size: 'medium', side: -8, height: .2, move: 'push' }, { tag: 'and smiles' });
S(L(9), 'din', { fit: ['B', 'mom', 'dad'], yaw: -12, height: 3.6, fov: 46 }, { tag: 'the floor shakes' });
S(L(10), 'din', { pos: [-1.6, 6.2, 13.4], look: [-9.6, 3.4, -7], pos2: [-1.9, 6, 12.4], fov: 40 }, { ext: 30, tag: 'a sprout as big as a car' });
S(L(11), 'din', { pos: [-1.4, 9, 18.4], look: [-10.5, 2.6, -5], fov: 44 }, { ext: 30, tag: 'then ten more' });
S(L(12), 'din', { fit: ['dad'], yaw: -14, height: 1.2, fov: 40, move: 'push' }, { tag: 'dad was hiding them' });
S(W(12, 'years') - .2, 'din', { on: 'dad', at: 'head', size: 'medium', side: 8, height: .2, move: 'push' }, { tag: 'for years' });
S(L(13), 'din', { pos: [10, 6, 12], look: [12, 2.4, -8], fov: 46 }, { ext: 30, tag: 'under the couch' });
S(W(13, 'behind') - .05, 'din', { pos: [1.8, 6.4, 12], look: [1.5, 6.4, -11], fov: 44 }, { ext: 30, tag: 'behind the curtains' });
S(W(13, 'inside') - .1, 'din', { pos: [19, 8, 9], look: [23, 4.8, -9.6], fov: 48 }, { ext: 30, tag: 'inside the piano' });
S(L(14), 'din', { fit: ['B', 'mom', 'dad'], yaw: 0, height: 2.8, fov: 46, move: 'push' }, { tag: 'mom points at the table' });
S(W(14, 'clean') - .05, 'din', { fit: ['mom'], yaw: 40, height: 3, fov: 34, margin: -.06, move: 'push' }, { tag: 'clean your plate' });
S(L(15), 'din', { fit: ['dad', anchor('din', 6.2, 3.6, -2.6, 7, 5)], yaw: -4, height: 3, fov: 42, move: 'push' }, { tag: 'dad is still eating' });
S(W(15, 'finish') - .15, 'din', { on: 'dad', at: 'head', size: 'medium', zoom: 1.5, side: 20, height: 1.4, move: 'push' }, { tag: 'by next summer' });
S(L(16), 'din', { fit: ['mom'], yaw: -2, height: 3.4, fov: 34, margin: -.08, move: 'push' }, { tag: 'mom stands up' });
S(tPop, 'din', { fit: ['mom', anchor('din', 3.4, 2.6, 1.6, 4.4, 4.6)], yaw: 0, height: 2.6, fov: 48, margin: .2 }, { tag: 'a giant pea from her purse' });
S(L(17), 'din', { on: 'B', at: 'chest', size: 'full', zoom: 1.15, side: 0, move: 'push', amt: .06, height: .8, lookY: .2 }, { tag: 'B asks the viewer' });
