const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, walkMat, clamp, lerp, easeIO } = window.BT;
const PI = Math.PI;
const L = (i) => lineStart(i);
const N = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const W = (i, w, k = 1) => { let n = 0; for (const x of lineWords(i)) if (N(x.w) === N(w) && ++n === k) return x.s; throw new Error(`"${w}" #${k} not in line ${i}`); };
const win = (tt, a, b) => tt >= a && tt < b;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const pop = (o, tt, t0, t1 = 1e9, base = 1) => { const on = win(tt, t0, t1); o.visible = on; if (on) o.scale.setScalar(base * Math.max(.02, backOut(clamp((tt - t0) / .3, 0, 1)))); };
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
const put = (set, t0, pos, yaw) => ({ t: t0 - .02, do: 'place', set, at: pos, yaw });
const gone = (t0) => ({ t: t0 - .02, do: 'idle', hidden: true });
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
place('st');
const hs = street('st', { len: 300, houses: [{ x: -22, side: -1, color: '#a9d3e8' }, { x: 0, side: -1, color: '#c9b6e4', door: '#3a2a20', mailbox: false }, { x: 34, side: -1, color: '#bfe0b2' }, { x: -46, side: -1 }, { x: 56, side: -1 }], lamps: [-34, 26], trees: [{ x: -34, side: -1 }, { x: -11, side: -1 }, { x: 44, side: -1 }] });
const st = sets.st, gHouse = hs[1];
fence('st', 3.4, 9.0, -12.6); fence('st', -9, -.6, -12.6);
// Gary's open garage beside the house
const gar = group(st, 16.5, 0, -22);
{ const w = plastic('#d9d2c4'), dk = plastic('#5a5560'); box(gar, dk, 0, 5, -.2, 12.6, 10, .4); for (const s of [-1, 1]) box(gar, w, s * 6.4, 5, 2.4, .5, 10, 5.4); box(gar, plastic('#4b4f5c'), 0, 10.4, 2.6, 14, .7, 6.4); box(gar, plastic('#8a8a90'), 0, .06, 3, 12.4, .1, 6, { cast: false }); }
const cls = interior('class', '#dfeedd', '#b98a5a');
{ const tex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#2f5a45'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b98a5a'; c.lineWidth = 20; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, ['MATH TEST'], w - 70, 110, 88); c.fillText('MATH TEST', w / 2, 92); c.font = '700 56px Poppins'; c.fillText('7 + 8 = ?', w / 2, 180); });
  box(cls, plastic('#ffffff', { map: tex }), 0, 10.6, -11.5, 9, 4.5, .2).userData.sign = 'MATH TEST';
  const wood = plastic('#c89058'); for (const x of [-4.6, 0, 4.6]) { box(cls, wood, x, 2.45, -2.6, 3.2, .25, 1.8); for (const sx of [-1.4, 1.4]) box(cls, plastic('#4a4a52'), x + sx, 1.2, -2.6, .2, 2.4, .2); box(cls, plastic('#ffffff'), x + .2, 2.62, -2.4, 1.1, .05, 1.3, { cast: false }); } }

const cls2 = interior('class2', '#dfeedd', '#b98a5a');
{ const wood = plastic('#c89058'); for (const x of [-4.6, 0, 4.6]) { box(cls2, wood, x, 2.45, -2.6, 3.2, .25, 1.8); for (const sx of [-1.4, 1.4]) box(cls2, plastic('#4a4a52'), x + sx, 1.2, -2.6, .2, 2.4, .2); box(cls2, plastic('#ffffff'), x + .2, 2.62, -2.4, 1.1, .05, 1.3, { cast: false }); } }

// ------------------------------------------------------------ things (every one a plain, known shape)
function pencil(parent, s = 1) { const g = group(parent); g.scale.setScalar(s); cyl(g, plastic('#ffc81e'), 0, 0, 0, .3, 2.6, { seg: 6 }); cyl(g, plastic('#c8c8cc'), 0, 1.45, 0, .32, .3, { seg: 12 }); cyl(g, plastic('#ff7e9a'), 0, 1.8, 0, .3, .42, { seg: 12 });
  cyl(g, plastic('#e8b878'), 0, -1.65, 0, .02, .7, { r2: .3, seg: 6 }); cyl(g, plastic('#22232b'), 0, -2.05, 0, .01, .18, { r2: .09, seg: 6 }); return g; }
function comic(parent, s = 1) { const g = group(parent); g.scale.setScalar(s); const tex = canvasTex(256, 340, (c, w, h) => { c.fillStyle = '#e0262a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21e'; c.fillRect(0, 0, w, 100); c.fillStyle = '#22232b'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, ['COMICS'], w - 20, 80, 70, 800); c.fillText('COMICS', w / 2, 54);
    c.fillStyle = '#2f6fd8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = i % 2 ? 60 : 110; c.lineTo(w / 2 + Math.cos(a) * r, 220 + Math.sin(a) * r); } c.fill(); c.fillStyle = '#fff'; c.font = '800 70px Poppins'; c.fillText('POW', w / 2, 224); });
  box(g, plastic('#ffffff', { map: tex }), 0, 0, 0, 1.6, 2.1, .16); return g; }
function ball(parent) { const g = group(parent); sph(g, plastic('#ffffff', { map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e1e22'; for (const [x, y] of [[30, 30], [100, 70], [170, 30], [230, 80], [60, 100], [140, 110], [200, 10]]) { c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; c.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } c.fill(); } }) }), 0, 0, 0, .9); return g; }
function ladder(parent) { const g = group(parent); const m = plastic('#e8b43a'); for (const x of [-1, 1]) box(g, m, x, 3.6, 0, .28, 7.2, .28); for (let y = .8; y < 7; y += .95) box(g, m, 0, y, 0, 2.1, .22, .22); return g; }
function mower(parent) { const g = group(parent); const r = plastic('#d8262a', { rough: .35 }), k = plastic('#1b1b1f'), m = plastic('#c8c8cc', { rough: .3 });
  box(g, r, 0, 1.0, 0, 2.8, .8, 2.0); box(g, k, -.2, 1.8, 0, 1.2, .9, 1.2); for (const x of [-1.3, 1.3]) for (const z of [-1.1, 1.1]) { const w = cyl(g, k, x, .5, z, .52, .3, { seg: 16 }); w.rotation.x = PI / 2; }
  for (const z of [-.8, .8]) { const h = box(g, m, -2.1, 2.3, z, .18, 3.0, .18); h.rotation.z = .65; } box(g, k, -3.0, 3.5, 0, .25, .25, 1.9); return g; }
function umbrella(parent, color) { const g = group(parent); const dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 8, 8, 0, 2 * PI, 0, PI * .36), plastic(color, { rough: .5 })); dome.position.y = 2.6; dome.castShadow = true; dome.material.side = THREE.DoubleSide; g.add(dome);
  cyl(g, plastic('#c8c8cc'), 0, 2.2, 0, .09, 4.4, { seg: 8 }); const hook = new THREE.Mesh(new THREE.TorusGeometry(.35, .11, 8, 16, PI), plastic('#6b4a2a')); hook.position.set(.35, 0, 0); hook.rotation.z = PI; g.add(hook); return g; }
function canoe(parent) { const g = group(parent); const r = plastic('#1f9a6a', { rough: .4 }), ins = plastic('#d9a35a');
  const hull = cyl(g, r, 0, .8, 0, .8, 5.4, { seg: 16 }); hull.rotation.z = PI / 2; hull.scale.set(1, 1, 1.15); for (const s of [-1, 1]) { const tip = cyl(g, r, s * 3.5, .95, 0, .01, 1.6, { r2: .8, seg: 16 }); tip.rotation.z = s * PI / 2; }
  box(g, ins, 0, 1.56, 0, 4.8, .12, 1.35); for (const x of [-1.2, 1.2]) box(g, plastic('#6b4a2a'), x, 1.66, 0, .4, .14, 1.4);
  const pad = group(g, .2, 2.0, .3); pad.rotation.z = .12; box(pad, plastic('#e8c49a'), 0, 0, 0, 4.4, .16, .16); for (const s of [-1, 1]) box(pad, plastic('#e8c49a'), s * 2.5, 0, 0, .9, .55, .12); return g; }
// little "shouting" strokes round a thing while it yells
function shout(set, x, y, z, r, t0, t1) { const g = group(sets[set], x, y, z); const m = new THREE.MeshBasicMaterial({ color: '#ff3a30', fog: false });
  for (const a of [.35, .9, 2.25, 2.8]) { const b = box(g, m, Math.cos(a) * r, Math.sin(a) * r, 0, .9, .2, .1, { cast: false }); b.rotation.z = a; } shouts.push({ g, t0, t1 }); return g; }
const shouts = [], shakers = [];
const shake = (o, t0, t1, k = .12) => shakers.push({ o, t0, t1, k, z: o.rotation.z });

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const max = person('max', { skin: 'light', shirt: '#2f9a7a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#e84a4a', hair: 'curly', hairColor: '#c8642a', scale: .82 });
const zoe = person('zoe', { skin: 'dark', shirt: '#9a4fd0', shirtStyle: 'hoodie', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'bun', hairColor: '#1a120c', scale: .82 });
const gary = person('gary', { skin: 'tan', shirt: '#6a9a3a', shirtStyle: 'cardigan', shirt2: '#e8e0cc', pants: '#5a5a66', shoes: '#2a2a2e', hair: 'rim', hairColor: '#8a8a8a', glasses: true, scale: 1.05 });
const grandpa = person('grandpa', { skin: '#c68a5e', shirt: '#5aa0e8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#6b5a4a', shoes: '#3a2a20', hair: 'none', glasses: true, scale: .96 });
const lady = person('lady', { skin: 'brown', shirt: '#e86a9a', shirtStyle: 'dress', pants: '#e86a9a', shoes: '#6b4a2a', hair: 'curly', hairColor: '#d8d8d8', glasses: true });
const chef = person('chef', { skin: 'light', shirt: '#f4f1ea', shirtStyle: 'apron', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'cap', hairColor: '#f4f1ea' });
const jog = person('jog', { skin: 'warm', shirt: '#ff7a1e', shirtStyle: 'tee', pants: '#24304e', shoes: '#f4f1ea', hair: 'long', hairColor: '#e8c070' });
// Gary's toupee: a thick brown swoop; one copy on Gary, one that hops, one that lands on grandpa
function toupee(parent) { // a lumpy wig of rounded locks, so it reads as hair even while flying
  const g = group(parent), m = plastic('#6a3a1a', { rough: .75 }), m2 = plastic('#8a5228', { rough: .7 });
  const lock = (mat, r, len, x, y, z, rx = PI / 2, rz = 0) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), mat); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; g.add(o); };
  for (let k = 0; k < 6; k++) { const x = -.62 + k * .25, h = .72 + Math.sin((k + .5) / 6 * PI) * .2; lock(k % 2 ? m2 : m, .17, .9, x, h, -.05); lock(k % 2 ? m2 : m, .16, .35, x + .1, h - .22, .62, .5, -.5); lock(m, .17, .5, x, h - .33, -.66, 0); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) lock(k % 2 ? m2 : m, .13, .34, s * .72, .38, .3 - k * .38, 0, s * .12);
  return g; }
const wigG = toupee(gary.head), wigP = toupee(grandpa.head), wigFly = group(st); { const w = toupee(wigFly); w.position.y = -.66; wigFly.scale.setScalar(1.7); }
// Max's backpack with the comic sticking out; the hoodie yells from Zoe
box(max.waist, plastic('#e8a01e'), 0, .75, -.8, 1.6, 1.45, .6); box(max.waist, plastic('#22232b'), 0, .5, -1.12, 1.0, .5, .08, { cast: false });
{ const c = comic(max.waist, .8); c.position.set(.55, 2.0, -.8); c.rotation.z = -.3; }
const hookComic = comic(max.armR.k, 1.25); hookComic.position.set(.1, -1.4, .7); hookComic.rotation.x = 1.0;
// the pencil in B's hand, the comic B waves, the ball
const bPencil = pencil(B.armR.k, 1.25); bPencil.position.set(0, -1.1, .7); bPencil.rotation.x = 1.5;
const bBall = ball(st), umbA = umbrella(st, '#2f6fd8'), umbB = umbrella(st, '#d8262a'), lad = ladder(st), mow = mower(st), can = canoe(st);
// the garage load, then the neighbours carry it off
const things = [[lad, [11.6, 0, -19.6], lady], [mow, [15.6, .1, -17.4], chef], [umbA, [20.6, .2, -18], jog], [umbB, [22.4, .2, -16.6], grandpa], [can, [17.4, 3.2, -21], null]];
for (const [o, p] of things) o.position.set(...p);
box(gar, plastic('#8a5a34'), .9, 3.0, .9, 7.6, .3, 1.8);   // the shelf under the canoe
umbA.rotation.z = .12; umbB.rotation.z = -.14;

// ------------------------------------------------------------ sounds you see
const tGar = W(10, 'ladder'), tHand = L(12);
const bMax = bubble('st', 'MAX!', -1.4, 7.8, -9.6, 3.2, .5, L(1));
const bClass = bubble('class2', 'HEY!!', 1.8, 7.4, -2.2, 3.0, W(1, 'screams') - .05, L(2));
const bPack = bubble('st', 'MAX!', -26.4, 7.3, -13.4, 3.0, W(2, 'backpack'), L(3));
const bZoe = bubble('class', 'ZOE!', 1.7, 7.2, -4.2, 3.0, W(3, 'yelled') - .05, L(4));
const bBallY = bubble('st', 'GARY!', 1.0, 4.0, -14.6, 3.2, W(8, 'gary') - .05, L(9));
const bGar = bubble('st', 'GARY!', 16.5, 9.0, -15.6, 4.6, W(10, 'canoe') - .3, L(11));
const bWig = bubble('st', 'GARY!', 3.6, 8.4, -15.4, 3.0, W(14, 'gary') - .05, L(15));
shout('st', 1.0, 1.6, -14.6, 1.5, W(8, 'ball'), L(9));
for (const [x, y, z, r] of [[11.6, 6.4, -19, 1.9], [15.6, 3.2, -16.6, 2.2], [21.4, 5.2, -17, 2.2], [17.4, 5.6, -20, 3.4]]) shout('st', x, y, z, r, tGar, L(11));
for (const o of [lad, mow, umbA, umbB, can]) shake(o, tGar, L(11), .05);
const tHop = W(15, 'jumped') - .05, tLand = W(15, 'landed') + .1;

// ------------------------------------------------------------ action
const G = [2.6, -16.4];   // Gary's porch spot
act(max, [{ t: 0, do: 'place', set: 'st', at: [-2.6, -10.4], yaw: 20 }, { t: 0, do: 'hold', face: 'smile' }, { t: .5, do: 'hold', face: 'surprised', lookDown: 10 }, gone(L(1)),
  put('st', L(2), [-27.6, -13.6], 25), { t: L(2), do: 'idle', face: 'worried' }, { t: W(2, 'backpack'), do: 'gasp', face: 'worried' }, gone(L(3)),
  put('st', L(7), [-1.8, -9.4], 140), { t: L(7), do: 'reach', face: 'determined' }, { t: W(7, 'over'), do: 'gasp', face: 'surprised', look: [1.2, 4, -17] }, gone(W(7, 'kept') - .2)]);
act(B, [{ t: 0, do: 'place', set: 'st', at: [2.4, -10.2], yaw: -20 }, { t: 0, do: 'idle', face: 'smile' }, { t: .5, do: 'gasp', face: 'surprised', look: [-2.6, 5, -10] },
  put('class2', L(1), [0, -5.0], 8), { t: L(1), do: 'hold', face: 'smile' }, { t: W(1, 'boom'), do: 'gasp', face: 'surprised' }, gone(L(2)),
  put('st', L(2), [-24.2, -13.4], -30), { t: L(2), do: 'idle', face: 'smile', look: [-27.6, 4, -13.6] }, { t: W(2, 'will'), do: 'point', face: 'laugh', yaw: -80 }, gone(L(3)),
  put('st', L(7), [1.6, -8.8], 180), { t: L(7), do: 'cheer', face: 'grin' }, { t: W(7, 'over'), do: 'gasp', face: 'surprised' }, gone(W(7, 'kept') - .2),
  put('st', L(16), [0, -10], 0), { t: L(16), do: 'idle', face: 'smile' }, { t: W(16, 'you'), do: 'point', face: 'grin' }]);
act(zoe, [...hidden('class', [0, -5.2], -8, L(3)), { t: L(3), do: 'hold', face: 'smile', lookDown: 15 }, { t: W(3, 'yelled') - .05, do: 'gasp', face: 'worried' }, gone(L(4))]);
act(gary, [...hidden('st', G, 10, L(4)), { t: L(4), do: 'idle', face: 'determined' }, { t: W(4, 'grumpy'), do: 'shrug', face: 'grin' },
  { t: L(5), do: 'sit', drop: .4, face: 'smile' }, { t: W(5, 'laughs'), do: 'laugh', face: 'laugh' }, { t: L(6), do: 'talk', face: 'determined' }, { t: W(6, 'hard') - .3, do: 'shrug', face: 'grin' },
  { t: L(7), do: 'idle', face: 'neutral', look: [1, 8, -10] }, { t: W(7, 'kept') - .2, do: 'hold', face: 'grin' }, { t: L(8), do: 'gasp', face: 'worried', look: [1.2, 1, -16.6] }, { t: L(9), do: 'gasp', face: 'worried' },
  put('st', L(10), [8.6, -15.4], 45), { t: L(10), do: 'idle', face: 'worried', look: [16, 4, -19] }, { t: tGar, do: 'gasp', face: 'surprised' }, { t: L(11), do: 'idle', face: 'worried' },
  put('st', L(12), [13.2, -13.6], -20), { t: L(12), do: 'reach', face: 'sad' }, { t: W(12, 'empty'), do: 'sad', face: 'sad' },
  put('st', L(13), G, 6), { t: L(13), do: 'idle', face: 'neutral' }, { t: W(13, 'smiled'), do: 'idle', face: 'grin' }, { t: W(13, 'not'), do: 'shrug', face: 'grin' },
  { t: W(14, 'gary') - .05, do: 'gasp', face: 'surprised', lookUp: 20 }, { t: tHop + .3, do: 'gasp', face: 'worried' }, gone(L(16))]);
act(grandpa, [...hidden('st', [22.6, -13.6], -90, L(12)), { t: L(12), do: 'walk', path: [[19.5, -15]], speed: 3, face: 'smile', endYaw: -60 }, { t: W(12, 'handed') + .6, do: 'hold', face: 'grin' }, gone(L(13)),
  put('st', W(15, 'hopped'), [8.6, -10.8], -25), { t: W(15, 'hopped'), do: 'idle', face: 'neutral' }, { t: tLand, do: 'idle', face: 'surprised', lookUp: 14 }, { t: tLand + .7, do: 'idle', face: 'grin' }, gone(L(16))]);
act(lady, [...hidden('st', [6, -12], 90, L(12)), { t: L(12), do: 'walk', path: [[10.4, -15.4]], speed: 6, face: 'smile', endYaw: 0 }, { t: W(12, 'everything'), do: 'cheer', face: 'grin' }, { t: W(12, 'one'), do: 'walk', path: [[2, -11]], speed: 5, face: 'grin' }, gone(L(13))]);
act(chef, [...hidden('st', [9, -9], 120, L(12)), { t: L(12), do: 'walk', path: [[14.6, -14.6]], speed: 6, face: 'smile', endYaw: 0 }, { t: W(12, 'one', 2), do: 'walk', path: [[6, -9]], speed: 5, face: 'grin' }, gone(L(13))]);
act(jog, [...hidden('st', [27, -11], -90, L(12)), { t: L(12), do: 'walk', path: [[21.2, -15.6]], speed: 5, face: 'smile', endYaw: 0 }, { t: W(12, 'until'), do: 'walk', path: [[28, -10]], speed: 6, face: 'grin' }, gone(L(13))]);

// ------------------------------------------------------------ frame
const carry = [[lad, W(12, 'everything'), lady], [mow, W(12, 'one', 2), chef], [umbA, W(12, 'until'), jog]];
function tick(tt) {
  tickBubbles(tt);
  for (const s of shouts) { s.g.visible = win(tt, s.t0, s.t1); s.g.scale.setScalar(1 + Math.sin(tt * 22) * .08); }
  for (const s of shakers) s.o.rotation.z = s.z + (win(tt, s.t0, s.t1) ? Math.sin(tt * 40 + s.o.position.x) * s.k : 0);
  // the garage empties: each thing leaves with its owner
  for (const [o, p] of things) o.position.set(...p);
  for (const [o, t0, who] of carry) if (tt >= t0 && who.track) { const r = who.root.position; o.position.set(r.x - st.userData.ox + 1.2, 0, r.z - st.userData.oz); o.visible = tt < L(13); } else o.visible = tt < L(13);
  umbB.visible = tt < W(12, 'handed') + .6; can.visible = tt < W(12, 'until') + .3;
  bPencil.visible = win(tt, L(1), L(2)); hookComic.visible = tt < L(1); hookComic.rotation.z = win(tt, .5, L(1)) ? Math.sin(tt * 34) * .18 : 0;
  // the ball: kicked over the fence, then Gary holds it, then it shouts from the porch floor
  bBall.visible = win(tt, L(7), L(10));
  const k0 = W(7, 'kicked'), k1 = W(7, 'fence') + .2, u = clamp((tt - k0) / (k1 - k0), 0, 1);
  if (tt < W(7, 'kept') - .2) bBall.position.set(lerp(-1.0, 1.4, u), lerp(1.0, 3.6, u) + 9 * u * (1 - u), lerp(-9.8, -15.2, u));
  else if (tt < L(8)) bBall.position.set(2.7, 3.6, -15.2);
  else bBall.position.set(1.0, 1.1 + Math.abs(Math.sin(tt * 9)) * .5, -14.6);
  // the toupee
  wigG.visible = tt < tHop; wigG.rotation.z = win(tt, W(14, 'gary') - .05, tHop) ? Math.sin(tt * 30) * .12 : 0; wigG.position.y = win(tt, W(14, 'gary') - .05, tHop) ? Math.abs(Math.sin(tt * 15)) * .18 : 0;
  wigP.visible = tt >= tLand; wigFly.visible = win(tt, tHop, tLand);
  const v = clamp((tt - tHop) / (tLand - tHop), 0, 1), hops = Math.abs(Math.sin(v * PI * 3));
  wigFly.position.set(lerp(G[0], 8.6, v), lerp(5.6, 5.0, v) + hops * 2.2 - Math.sin(v * PI) * 2.2, lerp(G[1], -10.8, v)); wigFly.rotation.z = Math.sin(v * PI * 6) * .3;
}
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, each: tick, ...o });
S(0, 'st', { fit: ['max', 'B', bMax], yaw: -6, height: 1.6, fov: 44, move: 'push', margin: .08 }, { tag: 'hook: a comic book yells MAX!' });
S(W(0, 'yelling') - .1, 'st', { fit: ['max', bMax], yaw: 14, height: .6, fov: 42, move: 'push' }, { tag: 'MAX! something yells' });
S(L(1), 'class2', { fit: ['B'], yaw: 16, height: 1.6, fov: 40, move: 'push', margin: .35 }, { tag: 'a pencil in class' });
S(W(1, 'boom'), 'class2', { fit: ['B', bClass], yaw: -8, height: 1.0, fov: 44 }, { tag: 'boom: it screams' });
S(L(2), 'st', { fit: ['max', 'B'], yaw: 10, height: 1.0, fov: 42, move: 'push' }, { tag: 'Max borrowed the comic' });
S(W(2, 'and'), 'st', { fit: ['max', 'B', bPack], yaw: -10, height: .6, fov: 44 }, { tag: 'the backpack will not shut up' });
S(L(3), 'class', { fit: ['zoe'], yaw: -14, height: 1.4, fov: 40, move: 'push' }, { tag: 'Zoe in the hoodie' });
S(W(3, 'yelled') - .05, 'class', { pos: [0, 7.6, 11.8], look: [0, 6.5, -8], pos2: [0, 7.5, 11], fov: 50 }, { tag: 'ZOE! in a math test' });
S(L(4), 'st', { pos: [-7, 5.5, 2], look: [1.5, 4.0, -19], pos2: [-6, 5.2, .5], fov: 46 }, { tag: 'the neighbour on his porch' });
S(W(4, 'grumpy') - .05, 'st', { on: 'gary', at: 'head', size: 'medium', side: -12, height: -.2, move: 'push' }, { tag: 'Grumpy Gary' });
S(L(5), 'st', { fit: ['gary'], yaw: -18, height: .4, fov: 40, move: 'push' }, { tag: 'Gary sits' });
S(W(5, 'laughs') - .05, 'st', { on: 'gary', at: 'head', size: 'medium', side: -20, height: -.3, move: 'push' }, { tag: 'he laughs' });
S(L(6), 'st', { on: 'gary', at: 'chest', size: 'medium', zoom: 1.2, side: 8, height: .2, move: 'push' }, { tag: 'just give it back' });
S(W(6, 'not'), 'st', { fit: ['gary'], yaw: -8, height: 0, fov: 38, move: 'push' }, { tag: 'not that hard' });
S(L(7), 'st', { pos: [-10, 6, -1], look: [0, 3.6, -13], fov: 50 }, { tag: 'we kick the ball' });
S(W(7, 'over'), 'st', { pos: [-9, 5, -6], look: [1.2, 5.0, -15], fov: 54 }, { tag: 'over his fence' });
S(W(7, 'kept') - .2, 'st', { fit: ['gary'], yaw: 0, height: .5, fov: 40, move: 'push' }, { tag: 'he keeps it' });
S(L(8), 'st', { fit: ['gary', bBallY, bBall], yaw: -14, height: .8, fov: 44 }, { tag: 'the ball yells GARY' });
S(L(9), 'st', { on: 'gary', at: 'head', size: 'close', zoom: 1.6, side: 8, move: 'push' }, { tag: 'it did not stop there' });
S(L(10), 'st', { pos: [3, 8, 0], look: [15, 3.4, -19], pos2: [5, 7.4, -1.5], fov: 48 }, { ext: 30, tag: 'his garage wakes up' });
S(W(10, 'ladder') - .02, 'st', { pos: [8, 5.4, -4], look: [13, 4.0, -19], fov: 46 }, { ext: 30, tag: 'a ladder' });
S(W(10, 'lawn'), 'st', { pos: [13.4, 5.2, -7], look: [15.2, 1.8, -17.6], fov: 44 }, { ext: 30, tag: 'a lawn mower' });
S(W(10, 'two'), 'st', { pos: [21, 5.4, -4], look: [21.4, 3.0, -17.4], fov: 44 }, { ext: 30, tag: 'two umbrellas' });
S(W(10, 'canoe') - .3, 'st', { fit: [bGar, things[4][0], things[0][0]], yaw: 0, height: 1.2, fov: 46 }, { ext: 30, tag: 'and a canoe: all yelling GARY' });
S(L(11), 'st', { pos: [12, 6.4, 3], look: [15, 3.6, -19], pos2: [12.4, 6.2, 1.4], fov: 46 }, { ext: 30, tag: 'twenty years of borrowing' });
S(W(11, 'twenty') - .1, 'st', { on: 'gary', at: 'head', size: 'medium', side: -10, height: .3, move: 'push' }, { tag: 'Gary caught' });
S(L(12), 'st', { pos: [8, 9, 6], look: [16, 2.6, -17], fov: 48 }, { ext: 34, tag: 'the street collects its stuff' });
S(W(12, 'one'), 'st', { pos: [20, 8, 4], look: [14, 2.6, -15], fov: 50 }, { ext: 34, tag: 'one by one' });
S(W(12, 'until'), 'st', { fit: ['gary', anchor('st', 16.5, 4, -20, 11, 7)], yaw: -8, height: 1.4, fov: 44, move: 'push' }, { ext: 30, tag: 'the garage is empty' });
S(L(13), 'st', { pos: [-4, 5.4, -3], look: [2.2, 4.4, -18.6], pos2: [-3.6, 5.2, -4.4], fov: 42 }, { tag: 'finally quiet' });
S(W(13, 'smiled') - .1, 'st', { on: 'gary', at: 'head', size: 'medium', side: -10, height: -.1, move: 'push' }, { tag: 'see? not that hard' });
S(L(14), 'st', { on: 'gary', at: 'head', size: 'close', zoom: 1.7, side: 0, move: 'push', amt: .06 }, { tag: 'the hair on his head' });
S(W(14, 'gary') - .05, 'st', { fit: ['gary', bWig], yaw: -8, height: .2, fov: 40 }, { tag: 'the hair yells GARY' });
S(L(15), 'st', { pos: [-1, 7, 1], look: [3.4, 4.2, -17], fov: 46 }, { tag: 'his hair jumps off' });
S(W(15, 'hopped'), 'st', { pos: [1, 7.4, 5], look: [4.6, 3, -13.6], fov: 54 }, { tag: 'it hops across the lawn' });
S(W(15, 'landed') - .12, 'st', { on: 'grandpa', at: 'head', size: 'medium', side: 8, height: .3, move: 'push' }, { tag: 'and lands on grandpa' });
S(L(16), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.2, side: 0, move: 'push', amt: .06, height: .5, lookY: .3 }, { tag: 'B asks the viewer' });
