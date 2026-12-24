// lie-shrink: "In this town, every lie you tell makes you one inch shorter."
// The owner's own script (2026-12-23, read word for word). Hero: B = me, the narrator, in a yellow hoodie.
// Approved v2 look (owner 2026-12-22): bright day, contact shadows, every line acted in frame by the character it names,
// signs shown whole (cam.fit + the engine's sign check). Faces stay closed-mouthed (no lip sync to the narrator).
// The rule is SEEN: a lie shrinks the liar on the spot (a quick shrink with a little bounce and a puff of dust). Sizes read
// at a glance: Max next to a real cereal box, Mr. Hale beside his shoebox and a pair of sneakers, Grandma Rosa taller than
// a door, everyone on the measuring wall (foot and inch lines; me exactly on the 5 FT line). Mayor Grant is a costume: a
// big upper body on stilts hidden in very long pants; the tiny real mayor stands on the stilts' plank inside it.
// Scales: 1 inch = IN studs, with my head (swoop hair) exactly 5 ft. Max wears a red cap so he reads even when tiny.
const { THREE, scene, at, lineStart, place, sets, street, house, room, person, act, shot, flash, box, cyl, sph, glow, plastic, move, sign, tree, canvasTex, fitText, clamp, lerp, smooth, easeIO, DEG } = window.BT;

const T = (w, n = 1) => at(w, n);
const t = Array.from({ length: 27 }, (_, i) => lineStart(i));
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
const gone = (set, pos, yaw, t1) => ({ t: t1 - .02, do: 'place', set, at: pos, yaw, hidden: true });
const win = (tt, a, b) => tt >= a && tt < b;
const pop = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;   // eases past the target and back: a shrink bounces
const v3 = new THREE.Vector3(), v4 = new THREE.Vector3();

// ------------------------------------------------------------ sizes over time (a lie = a quick shrink)
const FT = 5.59 * .82 / 5, IN = FT / 12;   // B: swoop hair top 5.59 at scale .82 = exactly 5 ft
const SIZE = [], PUFF = [];
function size(a, keys) { SIZE.push({ a, keys }); for (const k of keys.slice(1)) if (k[2]) PUFF.push({ a, t: k[0] }); }
function sizeAt(K, tt) { let s = K[0][1]; for (let i = 1; i < K.length; i++) { const [t0, v, d] = K[i]; if (tt < t0) break; s = d ? lerp(K[i - 1][1], v, pop(clamp((tt - t0) / d, 0, 1))) : v; } return s; }
const puffs = [0, 1, 2].map(() => { const s = glow(scene, 0, 0, 0, 1, '#ffffff'); s.material.opacity = 0; return s; });
function pin(a, y) { a.root.position.y = y; a.blob.visible = false; for (const L of [a.legR, a.legL]) { L.j.rotation.x = 0; L.k.rotation.x = 0; } }

// ------------------------------------------------------------ cast (new faces)
const B = person('B', { skin: 'light', shirt: '#f2c230', shirtStyle: 'hoodie', pants: '#5a4fb0', shoes: '#ff6a4a', hair: 'swoop', hairColor: '#b8742e', scale: .82 });
const max = person('max', { skin: 'tan', shirt: '#6fd06a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'cap', hairColor: '#e8343a', scale: .76 });
const kidH = person('kidH', { skin: 'dark', shirt: '#ff8a3d', shirtStyle: 'stripes', shirt2: '#fff4e0', pants: '#2f6f5a', shoes: '#2a2a2e', hair: 'short', hairColor: '#1a120c', scale: .78 });
const teacher = person('teacher', { skin: 'warm', shirt: '#b05a8a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3a3550', shoes: '#2a2a2e', hair: 'bun', hairColor: '#6a3a22', glasses: true });
const fisher = person('fisher', { skin: 'tan', shirt: '#4a8a5a', shirtStyle: 'stripes', shirt2: '#e8e0cc', pants: '#6b5a4a', shoes: '#3a2a20', hair: 'cap', hairColor: '#e8a23a' });
const hale = person('hale', { skin: 'light', shirt: '#9a7a5a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#5a5a62', shoes: '#2a2a2e', hair: 'rim', hairColor: '#ececec', glasses: true });
const rosa = person('rosa', { skin: 'brown', shirt: '#5aa0e8', shirtStyle: 'dress', pants: '#5aa0e8', shoes: '#f4f1ea', hair: 'bun', hairColor: '#f2f2f2', glasses: true, scale: 1.45 });
const mayorLook = { skin: 'light', shirt: '#24305a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#24305a', shoes: '#1e1e22', hair: 'rim', hairColor: '#9a9aa0', glasses: true };
const mayor = person('mayor', mayorLook);                          // the costume: a big upper body on stilts
const tiny = person('tiny', { ...mayorLook, scale: .0358 });       // the real mayor, 2.5 inches
const man1 = person('man1', { skin: 'warm', shirt: '#e8a23a', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#2a1c14' });
const woman1 = person('woman1', { skin: 'light', shirt: '#2fb8a8', shirtStyle: 'dress', pants: '#2fb8a8', shoes: '#ffffff', hair: 'long', hairColor: '#c8642a' });
const kidC = person('kidC', { skin: 'dark', shirt: '#a77be8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'bun', hairColor: '#1a120c', scale: .76 });
const shorty = person('shorty', { skin: 'tan', shirt: '#d84a4a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#4a4a52', shoes: '#2a2a2e', hair: 'short', hairColor: '#5a3a22', scale: .42 });
const man2 = person('man2', { skin: 'brown', shirt: '#f2f2f2', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#2a2a2e', hair: 'cap', hairColor: '#3d5f8f' });
const pocket = person('pocket', { skin: 'light', shirt: '#4fb3e8', shirtStyle: 'hoodie', pants: '#e8c04a', shoes: '#2a2a2e', hair: 'curly', hairColor: '#3b2a20', scale: .2 });

// the mayor's look: top hat (costume only), red tie, gold chain of office (both)
for (const a of [mayor, tiny]) {
  const gold = plastic('#e8c04a', { rough: .3 });
  box(a.waist, plastic('#d8343a'), 0, .92, .52, .3, .75, .05, { cast: false });
  const med = cyl(a.waist, gold, 0, .62, .54, .26, .07, { seg: 18, cast: false }); med.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const c = box(a.waist, gold, s * .4, 1.05, .52, .1, .9, .05, { cast: false }); c.rotation.z = s * .5; }
}
{ const hatM = plastic('#1e1e24'); cyl(mayor.head, hatM, 0, .7, 0, .98, .08, { seg: 24 }); cyl(mayor.head, hatM, 0, 1.25, 0, .64, 1.05, { seg: 24 }); cyl(mayor.head, plastic('#c8323a'), 0, .86, 0, .66, .2, { seg: 24 }); }
mayor.legR.j.visible = false; mayor.legL.j.visible = false;   // the costume has no legs: the long pants hide stilts
// megaphone (Monday's announcement), in front of his mouth
const meg = new THREE.Group(); meg.position.set(0, -.3, .75); meg.rotation.x = Math.PI / 2; mayor.head.add(meg);
cyl(meg, plastic('#f4f1ea', { rough: .4 }), 0, .55, 0, .16, 1.1, { r2: .55, seg: 20 }); cyl(meg, plastic('#d8343a'), 0, 1.08, 0, .57, .1, { seg: 20, cast: false });
box(meg, plastic('#2a2a2e'), 0, .3, -.35, .14, .14, .5);
// my hood (yellow hoodie): Max hides in it on Saturday
sph(B.waist, plastic('#dcac22', { rough: .7 }), 0, 1.15, -.66, .62, { s: [1.2, .85, .55], seg: 16 });
// the fisherman's little fish
{ const f = new THREE.Group(); f.position.set(0, -1.15, .25); fisher.armR.k.add(f); const m = plastic('#8ab8d8', { rough: .3 });
  sph(f, m, 0, 0, 0, .28, { s: [.5, 1, .5], seg: 12 }); const tl = box(f, m, 0, -.38, 0, .05, .25, .3); tl.rotation.x = .2; sph(f, plastic('#1a1a1a'), .1, .16, .08, .04, { seg: 6 }); }
// Mr. Hale's tax form (counts as a sign: shown whole)
const taxTex = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d5f8f'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = '#1f3f8a'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, ['TAXES'], w - 40, 80, 76); c.fillText('TAXES', w / 2, 62);
  c.fillStyle = '#9ab0cc'; for (let y = 130; y < h - 30; y += 30) c.fillRect(30, y, w - 60, 5); c.fillStyle = '#d8343a'; c.fillRect(w - 80, h - 60, 50, 30); }, { scale: 2 });
const taxPaper = box(hale.waist, new THREE.MeshStandardMaterial({ map: taxTex, roughness: .8 }), 0, .55, 1.35, 1.1, 1.38, .04, { cast: false }); taxPaper.userData.sign = 'TAXES';
// platform shoes for Max (stacked rainbow soles)
const plats = [max.legR, max.legL].map((L) => { const g = new THREE.Group(); L.k.add(g); g.visible = false;
  ['#ff5f9e', '#ffd24a', '#4fb3e8'].forEach((c, i) => box(g, plastic(c), 0, -1.2 - i * .47, .12, 1.15, .47, 1.4)); return g; });
// the tiny mayor's suitcase
const suit = new THREE.Group(); suit.position.set(0, -1.6, 0); tiny.armR.k.add(suit); box(suit, plastic('#8a5a3a'), 0, 0, 0, .7, 2, 2.6); box(suit, plastic('#2b2b2b'), 0, 1.15, 0, .2, .3, .9); suit.visible = false;
const canTip = new THREE.Object3D();
{ const g = new THREE.Group(); g.position.set(0, -1.05, 0); g.rotation.x = Math.PI / 2 + .45; B.armR.k.add(g); const m = plastic('#3fae5a', { rough: .4 });
  cyl(g, m, 0, -.6, 0, .42, .75, { seg: 18 }); box(g, m, 0, -.05, -.1, .12, .5, .7); const sp = cyl(g, m, 0, -.42, .78, .07, .95, { r2: .09, seg: 8 }); sp.rotation.x = 1.05;
  cyl(g, plastic('#2f8a4a'), 0, -.2, 1.2, .16, .1, { seg: 10 }).rotation.x = 1.05; canTip.position.set(0, -.15, 1.28); g.add(canTip); }
B.armR.k.children[B.armR.k.children.length - 1].visible = false;   // the can shows only while watering (see tick)
const can = B.armR.k.children[B.armR.k.children.length - 1];

// ------------------------------------------------------------ words on boards (counted as signs: kept whole)
function bubble(parent, text, x, y, z, w, ry, ink = '#1f5fa8', edge = '#4aa8ec') {
  const tex = canvasTex(512, 300, (c, W) => {
    c.fillStyle = edge; c.beginPath(); c.moveTo(120, 230); c.lineTo(80, 296); c.lineTo(190, 230); c.fill();
    c.fillStyle = '#ffffff'; c.strokeStyle = edge; c.lineWidth = 12; c.beginPath(); c.roundRect(8, 8, W - 16, 230, 46); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(128, 226); c.lineTo(98, 276); c.lineTo(176, 226); c.fill();
    const ls = text.split('\n'), fs = fitText(c, ls, W - 90, 190, 84); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, W / 2, 124 + (i - (ls.length - 1) / 2) * fs * 1.05));
  }, { scale: 2 });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry * DEG; parent.add(g);
  const b = box(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4 }), 0, 0, 0, w, w * 300 / 512, .03, { cast: false });
  b.userData.sign = text.replace(/\n/g, ' '); g.userData.board = b; return g;
}
const WIN = [];   // [object, t0, t1]: shown only in that window

// ------------------------------------------------------------ props
function dog(parent, x, z, yaw, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw * DEG; g.scale.setScalar(s); parent.add(g);
  const fur = plastic('#c8894a'), dark = plastic('#7a4a24'), lite = plastic('#f0d8b0'), ink = plastic('#1a1a1a');
  const body = box(g, fur, 0, 1.0, -.25, 1.0, .9, 1.4); body.rotation.x = -.55;
  for (const sx of [-1, 1]) { box(g, fur, sx * .3, .5, .35, .26, 1.0, .26); box(g, fur, sx * .42, .32, -.6, .42, .6, .9); }
  const head = new THREE.Group(); head.position.set(0, 1.8, .45); g.add(head);
  box(head, fur, 0, .1, 0, .9, .8, .85); box(head, lite, 0, -.12, .55, .5, .38, .45); box(head, ink, 0, -.02, .79, .18, .14, .06);
  for (const sx of [-1, 1]) { box(head, ink, sx * .22, .25, .43, .13, .13, .04); box(head, dark, sx * .5, .1, -.05, .14, .62, .4); }
  // the homework in its mouth: ruled paper with a bite out of it
  const pt = canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#9ac0e8'; for (let y = 14; y < h; y += 12) c.fillRect(0, y, w, 2);
    c.fillStyle = '#e86a6a'; c.fillRect(18, 0, 2, h); c.fillStyle = '#ffffff00'; c.clearRect(96, 0, 32, 30); c.beginPath(); });
  const p = box(head, new THREE.MeshStandardMaterial({ map: pt, transparent: true, roughness: .8 }), .35, -.28, .78, 1.0, .03, .72, { cast: false }); p.rotation.set(.15, .35, .1);
  const tail = new THREE.Group(); tail.position.set(0, .55, -.95); g.add(tail); box(tail, fur, 0, .1, -.25, .16, .16, .6);
  return { g, tail };
}
function sneaker(parent, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry * DEG; parent.add(g);
  const w = plastic('#f4f1ea'), r = plastic('#d8343a');
  box(g, w, 0, .07, 0, 1.0, .14, .4); box(g, r, -.12, .3, 0, .72, .34, .36); box(g, r, .3, .2, 0, .32, .16, .36); box(g, w, .36, .1, 0, .3, .1, .38);
  for (const lx of [-.05, .08, .21]) box(g, w, lx, .48, 0, .05, .02, .26, { cast: false }); box(g, w, -.42, .38, 0, .08, .3, .3);
  return g;
}

// ------------------------------------------------------------ sets
// town: the street (hook, Mr. Hale, Grandma Rosa, the mayor's long pants)
place('town');
street('town', { len: 320, houses: [{ x: -34, side: 1, color: '#c9b6e4' }, { x: -6, side: 1, color: '#a9d3e8', door: '#3d5f8f' }, { x: 20, side: 1, color: '#f2b8b0' }, { x: 44, side: 1, color: '#f3d98b' },
  { x: 116, side: 1 }, { x: -20, side: -1, color: '#bfe0b2' }, { x: 8, side: -1, color: '#f6efe0' }, { x: 36, side: -1 }, { x: 70, side: -1, color: '#e8c49a' }, { x: 98, side: -1, color: '#c9b6e4' }],
  lamps: [-48, 60, { x: 24, side: -1 }], trees: [{ x: 32, z: 14 }, { x: 64, z: 14 }, { x: -14, z: 14 }] });
const town = sets.town;
// Grandma Rosa's cottage: a front door 7 studs high (a normal adult fits; she does not)
const CX = 84, CZ = 16;
{ const wall = plastic('#f6d6a8', { rough: .75 }), trim = plastic('#f7f4ee'), Wd = 11, Hh = 9.5, Dp = 8, dh = 7, dw = 1.4;
  box(town, wall, CX - (dw + Wd / 2) / 2, Hh / 2, CZ + Dp / 2, Wd / 2 - dw, Hh, Dp); box(town, wall, CX + (dw + Wd / 2) / 2, Hh / 2, CZ + Dp / 2, Wd / 2 - dw, Hh, Dp);
  box(town, wall, CX, (dh + Hh) / 2, CZ + Dp / 2, 2 * dw, Hh - dh, Dp);
  box(town, plastic('#3a2a20'), CX, dh / 2, CZ + 1.4, 2 * dw, dh, .2, { cast: false });   // the dark hall behind the open door
  const leaf = box(town, plastic('#2f8a6a'), CX + dw + .05, dh / 2, CZ + .75, .2, dh - .1, 1.3); leaf.rotation.y = .15;
  box(town, trim, CX - dw - .15, (dh + .4) / 2, CZ - .02, .3, dh + .4, .4); box(town, trim, CX + dw + .15, (dh + .4) / 2, CZ - .02, .3, dh + .4, .4); box(town, trim, CX, dh + .2, CZ - .02, 2 * dw + .6, .4, .4);
  const rise = 3.6, half = Wd / 2 + .8, len = Math.hypot(half, rise), ang = Math.atan2(rise, half), roofM = plastic('#a5523c', { rough: .8 });
  for (const s of [1, -1]) { const r = box(town, roofM, CX + s * half / 2, Hh + rise / 2, CZ + Dp / 2, len, .5, Dp + 1.2); r.rotation.z = -s * ang; }
  for (const s of [-1, 1]) { box(town, trim, CX + s * 3.3, 4.6, CZ - .05, 2.4, 2.8, .3); box(town, plastic('#7fb4e8', { rough: .2 }), CX + s * 3.3, 4.6, CZ - .22, 2.0, 2.4, .05, { cast: false });
    box(town, plastic('#c98a4a'), CX + s * 3.3, 3.05, CZ - .4, 2.4, .5, .6); for (let k = 0; k < 4; k++) sph(town, plastic(['#ff5f9e', '#ffd24a', '#ff8a3d', '#b88af0'][k]), CX + s * 3.3 - .9 + k * .6, 3.45, CZ - .4, .22, { seg: 8 }); }
  box(town, plastic('#b8322a', { rough: .95 }), CX, .03, CZ - 1.1, 2.6, .06, 1.4, { cast: false });
  box(town, plastic('#b9b6ae'), CX, .03, CZ - 3.6, 2.4, .06, 3.6, { cast: false }); }
// Mr. Hale's shoebox home on the lawn, a pair of sneakers beside it
const SBX = 47, SBZ = 12.6;
{ const card = plastic('#d9773a', { rough: .8 }), lid = plastic('#f2efe6', { rough: .7 });
  box(town, card, SBX, .34, SBZ, 1.4, .68, .85); box(town, lid, SBX, .72, SBZ, 1.48, .14, .93);
  box(town, plastic('#5a3a22'), SBX - .25, .23, SBZ - .43, .26, .44, .02, { cast: false }); sph(town, plastic('#e8c04a'), SBX - .17, .22, SBZ - .45, .02, { seg: 6, cast: false });
  box(town, plastic('#fff0b0', { emissive: '#ffd27a', ei: .4 }), SBX + .3, .4, SBZ - .43, .26, .2, .02, { cast: false }); box(town, plastic('#f4f1ea'), SBX + .3, .4, SBZ - .44, .3, .03, .02, { cast: false });
  box(town, plastic('#3d5f8f'), SBX - .25, .006, SBZ - .58, .36, .012, .22, { cast: false });
  sneaker(town, SBX + 1.45, SBZ - .1, -12); sneaker(town, SBX + 1.6, SBZ + .45, -4); }

// class: the classroom (the dog ate my homework)
place('class');
room('class', { w: 22, d: 18, h: 11, winX: -6, wall: '#f4e8c8', floor: '#b88a5a', rug: '#6a9ad0', curtain: '#4a7ad0' });
const cls = sets.class;
const chalk = (() => {
  const tex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#a0703a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f5a3e'; c.fillRect(16, 16, w - 32, h - 32);
    const ls = ['HOMEWORK', 'DUE TODAY'], fs = fitText(c, ls, w - 90, h - 70, 84); c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, w / 2, h / 2 + 4 + (i - .5) * fs * 1.05)); }, { scale: 2 });
  const b = box(cls, plastic('#ffffff', { map: tex, rough: .9 }), 3, 8.0, -8.65, 5.2, 2.6, .1, { cast: false }); b.userData.sign = 'HOMEWORK DUE TODAY'; return b;
})();
{ const wood = plastic('#c98a4a'); box(cls, wood, 3.2, 2.6, -3, 1.8, .25, 3.6); for (const [x, z] of [[2.5, -4.6], [3.9, -4.6], [2.5, -1.4], [3.9, -1.4]]) box(cls, wood, x, 1.25, z, .22, 2.5, .22);
  box(cls, plastic('#e8343a'), 3.2, 2.95, -2.2, .45, .45, .45); box(cls, plastic('#f4f1ea'), 3.0, 2.78, -3.6, .9, .1, .7);
  for (const [x, z] of [[-3, 2], [-3, 5.5], [-7, 2], [-7, 5.5]]) { box(cls, wood, x, 1.6, z, 2.6, .2, 1.8); box(cls, plastic('#3d5f8f'), x, .8, z, .2, 1.6, .2); } }
const homeDog = dog(cls, 1.25, -1.35, 95, .95);

// park: the picnic table (cereal box, platform shoes), the grass (watering Max, the sky and the grass)
place('park');
const park = sets.park;
for (const [x, z, s] of [[-16, -12, 1.4], [-6, -16, 1.2], [8, -15, 1.3], [18, -10, 1.2], [-20, 4, 1.1], [22, 6, 1.3], [-12, 22, 1.2], [14, 24, 1.1]]) tree('park', x, z, s);
{ const wood = plastic('#b07a44', { rough: .8 }); box(park, plastic('#d84a4a', { map: canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#e84a4a'; c.fillRect(i * 16, j * 16, 16, 16); } }) }), 0, 2.4, 0, 6, .2, 2.6);
  for (const [x, z] of [[-2.6, -1], [2.6, -1], [-2.6, 1], [2.6, 1]]) box(park, wood, x, 1.15, z, .25, 2.3, .25);
  for (const z of [-2.1, 2.1]) { box(park, wood, 0, 1.3, z, 6, .2, .9); for (const x of [-2.4, 2.4]) box(park, wood, x, .6, z, .2, 1.2, .2); }
  park.userData.floors.push({ x0: -3, x1: 3, z0: -1.3, z1: 1.3, y: 2.5 }); }
// a real cereal box (1 ft), a bowl of rings, a milk carton
const cerealTex = canvasTex(160, 240, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8343a'; c.fillRect(0, 0, w, 64);
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w / 2, 32, 56, 20, 0, 0, 7); c.fill(); c.fillStyle = '#e8343a'; c.beginPath(); c.ellipse(w / 2, 32, 40, 10, 0, 0, 7); c.fill();
  c.fillStyle = '#4fb3e8'; c.beginPath(); c.ellipse(w / 2, 168, 66, 44, 0, 0, Math.PI); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w / 2, 168, 66, 16, 0, 0, 7); c.fill();
  c.strokeStyle = '#c87a2a'; c.lineWidth = 7; for (const [x, y] of [[54, 160], [78, 152], [102, 162], [66, 172], [92, 174], [116, 170], [44, 172]]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.stroke(); }
  c.fillStyle = '#c0c8d0'; c.save(); c.translate(118, 120); c.rotate(.5); c.fillRect(-4, -40, 8, 52); c.beginPath(); c.ellipse(0, -44, 10, 14, 0, 0, 7); c.fill(); c.restore(); });
const cereal = box(park, [plastic('#ffd23a'), plastic('#ffd23a'), plastic('#e8343a'), plastic('#ffd23a'), new THREE.MeshStandardMaterial({ map: cerealTex, roughness: .6 }), plastic('#ffd23a')], -.2, 2.5 + .918 / 2, 0, .62, .918, .24);
cyl(park, plastic('#f4f1ea'), -1.05, 2.58, .25, .3, .16, { r2: .36, seg: 18 }); cyl(park, plastic('#fff6e6'), -1.05, 2.66, .25, .32, .02, { seg: 18, cast: false });
box(park, plastic('#f4f1ea'), -1.75, 2.5 + .3, -.15, .3, .6, .3); box(park, plastic('#4fb3e8'), -1.75, 2.85, -.15, .32, .12, .32);
// the flower pot Max stands in while I water him
const POT = [3.6, 4.5];
cyl(park, plastic('#c8643a', { rough: .8 }), POT[0], .28, POT[1], .4, .56, { r2: .52, seg: 20 }); cyl(park, plastic('#4a3020', { rough: 1 }), POT[0], .55, POT[1], .48, .04, { seg: 20, cast: false });
park.userData.floors.push({ x0: POT[0] - .35, x1: POT[0] + .35, z0: POT[1] - .35, z1: POT[1] + .35, y: .56 });
const drops = Array.from({ length: 14 }, (_, i) => { const d = box(scene, new THREE.MeshStandardMaterial({ color: '#bfe4ff', transparent: true, opacity: .85, roughness: .1, emissive: '#5aa8e8', emissiveIntensity: .3 }), 0, 0, 0, .05, .2, .05, { cast: false, recv: false }); d.userData.ph = i / 14; d.visible = false; return d; });
// the hamster: it keeps its size while Max shrinks
const ham = new THREE.Group(); scene.add(ham); ham.scale.setScalar(.8);
{ const fur = plastic('#e8a04a'), pink = plastic('#ff9aa8'), ink = plastic('#1a1a1a');
  sph(ham, fur, 0, .22, 0, .3, { s: [1, .85, 1.15], seg: 14 }); sph(ham, plastic('#fff0d8'), 0, .19, .14, .22, { s: [1, .8, 1], seg: 12 });
  for (const s of [-1, 1]) { sph(ham, pink, s * .17, .45, .02, .08, { seg: 8 }); sph(ham, ink, s * .1, .3, .3, .04, { seg: 6 }); } sph(ham, pink, 0, .24, .36, .035, { seg: 6 }); }

// plaza: the measuring wall, the line, the banner (Monday), the crowd
place('plaza', { ground: false });
const plaza = sets.plaza;
box(plaza, plastic('#64a844', { rough: .9 }), 0, -.52, 0, 600, 1, 600, { cast: false });
box(plaza, plastic('#cfc8bc', { map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h); }, { repeat: [1, 1] }), rough: .9 }), 0, -.5, 0, 80, 1, 70, { cast: false, uvWorld: 3 });
const WX = 3, WZ = -2.2, WW = 4.4, WH = 9.6;
const wallTex = canvasTex(440, 960, (c, w, h) => {
  const Y = (yy) => h - yy * 100;
  c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe4c8'; for (let k = 0; k < 11; k += 2) c.fillRect(0, Y((k + 1) * FT), w, FT * 100);
  c.fillStyle = '#2a3346';
  for (let i = 1; i <= 125; i++) { const y = Y(i * IN), ft = i % 12 === 0, half = i % 6 === 0, lw = ft ? 3 : half ? 1.6 : .7;
    if (ft || i < 12) c.fillRect(0, y - lw / 2, w, lw); else { const L = half ? 46 : 20; c.fillRect(0, y - lw / 2, L, lw); c.fillRect(w - L, y - lw / 2, L, lw); } }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let f = 1; f <= 10; f++) { c.font = '700 30px Poppins, sans-serif'; const y = Y(f * FT) - 22, s = f + ' FT', mw = c.measureText(s).width + 16;
    c.fillStyle = '#fbf7ec'; c.fillRect(w / 2 - mw / 2, y - 18, mw, 36); c.fillStyle = '#b8322a'; c.fillText(s, w / 2, y); }
  c.font = '700 5.4px Poppins, sans-serif'; c.fillStyle = '#b8322a'; for (let i = 1; i < 12; i++) c.fillText(String(i), w / 2, Y(i * IN) - 3.7);
}, { scale: 3 });
box(plaza, plastic('#ffffff', { map: wallTex, rough: .8 }), WX, WH / 2, WZ, WW, WH, .2);
{ const wood = plastic('#7a5a3a'); for (const s of [-1, 1]) box(plaza, wood, WX + s * (WW / 2 + .18), (WH + .4) / 2, WZ, .36, WH + .4, .36); box(plaza, wood, WX, WH + .3, WZ, WW + .72, .3, .4); }
box(plaza, plastic('#ffffff', { rough: .5 }), WX, .004, -1.85, WW, .008, .14, { cast: false });   // the measuring line
// bunting and the town behind
{ const cols = ['#e8343a', '#ffd24a', '#4fb3e8', '#3fae5a', '#ff8a3d']; const tri = new THREE.Shape([new THREE.Vector2(-.45, 0), new THREE.Vector2(.45, 0), new THREE.Vector2(0, -.9)]);
  for (const [x0, x1, z, y] of [[-14, -2, -7, 8], [8, 18, -7, 8]]) { box(plaza, plastic('#7a5a3a'), x0, y / 2, z, .3, y, .3); box(plaza, plastic('#7a5a3a'), x1, y / 2, z, .3, y, .3);
    for (let x = x0 + .8, i = 0; x < x1 - .4; x += 1.2, i++) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: cols[i % 5], side: THREE.DoubleSide, roughness: .7 })); m.position.set(x, y - .1 - Math.sin((x - x0) / (x1 - x0) * Math.PI) * .6, z); plaza.add(m); } } }
for (const [x, c] of [[-22, '#c9b6e4'], [-2, '#f3d98b'], [18, '#a9d3e8'], [38, '#f2b8b0']]) house('plaza', x, -28, -1, { color: c });
for (const [x, z, s] of [[-30, -8, 1.3], [-24, 14, 1.2], [26, -6, 1.2], [30, 12, 1.3], [-12, 20, 1.1], [14, 22, 1.2]]) tree('plaza', x, z, s);
const banner = sign('plaza', 'HEIGHT PARADE\nTHIS SATURDAY', -13, 3.0, -4.5, 6.4, 3.4, { posts: 2, ry: 20 * DEG, size: 80, ink: '#1f3f8a', bg: '#fff6e0' });

// ------------------------------------------------------------ the mayor's rig: stilts, a plank, very long pants, big shoes
const H = 4.6, ST = H + 2;   // the costume's hips sit on the stilt tops
const rig = new THREE.Group(); scene.add(rig); const rigR = new THREE.Group(); rig.add(rigR);
{ const wood = plastic('#b07a44', { rough: .7 }); for (const s of [-1, 1]) cyl(rigR, wood, s * .5, ST / 2, 0, .17, ST, { seg: 10 }); box(rigR, wood, 0, ST - .06, 0, 1.7, .12, .9); }
const pantsTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#2c3a66'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.2)'; for (let x = 6; x < w; x += 14) g.fillRect(x, 0, 2, h); });
const pantLegs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * .5, 0, 0); rigR.add(g); box(g, plastic('#ffffff', { map: pantsTex }), 0, (ST + .15) / 2, 0, 1.04, ST + .15, 1.04); return g; });
for (const s of [-1, 1]) box(rigR, plastic('#1e1e22', { rough: .3 }), s * .5, .28, .22, 1.08, .56, 1.5);

// ------------------------------------------------------------ timing
const tBoom = T('boom'), tTold = T('told'), tEnd2 = lineStart(3) - .15, tShrank = T('shrank'), tBump = T('bumps') + .12, tFall1 = T('fell'), tFall2 = T('fell', 2), tLand = tFall2 + .45,
  tDrop = T('dropped') + .05, tTrip = T('tripped'), tSlid = T('slid'), tFall = T('under') + .1, tTumble = T('about', 2) - .05, tLeave = T('had');
flash(tBoom); flash(tShrank); flash(tDrop);

// ------------------------------------------------------------ sizes
const sMax = .76, sBox = .918 / 5.64, s11 = (.918 - IN) / 5.64, s3 = 3 * IN / 5.64;   // cap top 5.64: 1 ft (a cereal box), 11 in, 3 in
size(max, [[0, sMax], ...Array.from({ length: 9 }, (_, k) => [tTold + k * (tEnd2 - tTold) / 9, sMax * (sBox / sMax) ** ((k + 1) / 9), .2]), [tShrank, s11, .3], [t[16] - .02, s3, 0]]);
size(B, [[0, .82], [tDrop, .82 - 1.5 * IN / 5.59, .3]]);
size(kidH, [[0, .78], [tBoom, .73, .3]]);
size(fisher, [[0, 1], [T('shorter') - .05, .94, .3]]);
size(hale, [[0, 1], [T('taxes') + .05, .32, .7], [T('now', 2) - .02, .07, 0]]);

// ------------------------------------------------------------ boards over time
WIN.push([chalk, t[1] - .05, tBoom - .05], [banner, t[9] - .05, T('shortest') - .1], [taxPaper, t[4] - .05, T('now', 2) - .05]);
WIN.push([bubble(park, 'MY HAMSTER\nCAN FLY!', .3, 4.95, 5.3, 1.6, 0), tTold, T('hamster') - .15]);
WIN.push([bubble(park, 'THE SKY\nIS BLUE.', -3.5, 2.05, 4.9, .72, 8), T('sky') - .1, T('grass') - .1]);
WIN.push([bubble(park, 'GRASS IS\nGREEN.', -3.3, 1.15, 5.0, .66, 0, '#2f7a3a', '#5ac05a'), T('grass') - .05, t[14] - .02]);

// ------------------------------------------------------------ stars round Grandma Rosa's head after the bump
const starTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ffe14a'; g.strokeStyle = '#c88a10'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 28, a = i / 10 * 2 * Math.PI - Math.PI / 2; g.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); });
const stars = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false })); s.scale.setScalar(.75); s.visible = false; scene.add(s); return s; });

// ------------------------------------------------------------ every frame
function tick(tt, s) {
  for (const S of SIZE) { const k = sizeAt(S.keys, tt); S.a.L.scale = k; S.a.root.scale.setScalar(k); S.a.blob.scale.setScalar(1.35 * k); }
  // the mayor: costume on the rig; wobble, the pants slide, the costume falls off
  const mr = mayor.root; rig.visible = mr.visible;
  if (mr.visible) {
    rig.position.set(mr.position.x, 0, mr.position.z); rig.rotation.y = mr.rotation.y;
    const u = tt - tTrip, a = u > 0 && u < 1.3 ? Math.sin(u * 10) * .07 * (1 - u / 1.3) : 0; rigR.rotation.z = a;
    const k = smooth(tSlid, tSlid + .45, tt); for (const p of pantLegs) p.scale.y = 1 - .9 * k;
    rig.updateMatrixWorld(true); const top = rigR.localToWorld(v3.set(0, H, 0));
    const y = tt > tFall + .3 ? lerp(top.y, .55, clamp((tt - tFall - .3) / .35, 0, 1) ** 2) : top.y;
    mr.position.set(top.x, y, top.z); mr.rotation.z = a; mayor.blob.visible = false;
  }
  meg.visible = win(tt, t[8] - .05, t[10]);
  if (tt < tTumble) { tiny.root.visible = mr.visible; if (mr.visible) { const p = rigR.localToWorld(v3.set(0, ST + .06, 0)); tiny.root.position.copy(p); tiny.root.rotation.y = tt > tFall ? 62 * DEG : mr.rotation.y; pin(tiny, p.y); } }
  suit.visible = tt >= tLeave - .05;
  if (tt >= tLeave && tiny.root.visible) { const w = Math.sin((tt - tLeave) * 14); tiny.legR.j.rotation.x = w * .6; tiny.legL.j.rotation.x = -w * .6; tiny.armL.j.rotation.x = -w * .5; tiny.armR.j.rotation.x = 0; tiny.armR.k.rotation.x = 0; }
  // Max: in my hood, then falling out in front of the mayor
  if (win(tt, t[16] - .02, tLand) && max.root.visible) {
    B.root.updateMatrixWorld(true); const hood = B.waist.localToWorld(v4.set(0, 1.52, -.7));
    if (tt < tFall2) { max.root.position.copy(hood); max.root.rotation.y = B.root.rotation.y + Math.PI; pin(max, hood.y); }
    else { const uu = clamp((tt - tFall2) / (tLand - tFall2), 0, 1), lx = plaza.userData.ox + 7.0, lz = plaza.userData.oz - .7;
      max.root.position.set(lerp(hood.x, lx, uu), lerp(hood.y, 0, uu * uu), lerp(hood.z, lz, uu)); max.root.rotation.x = Math.sin(uu * Math.PI) * 1.4; max.blob.visible = false; }
  }
  for (const g of plats) g.visible = win(tt, t[15] - .05, t[16] - .02);
  // the hamster in Max's hands
  ham.visible = max.root.visible && win(tt, t[2] - .02, t[3] - .02);
  if (ham.visible) { max.root.updateMatrixWorld(true); const a = max.armR.k.localToWorld(v3.set(0, -1, 0)), b = max.armL.k.localToWorld(v4.set(0, -1, 0)); ham.position.copy(a).add(b).multiplyScalar(.5); ham.position.y -= .05; ham.rotation.y = max.root.rotation.y; }
  // watering Max
  const pour = B.root.visible && win(tt, t[12] + .3, t[13] - .02); can.visible = B.root.visible && win(tt, t[12] - .02, t[13] - .02);
  if (pour) { B.root.updateMatrixWorld(true); max.root.updateMatrixWorld(true); const tip = canTip.getWorldPosition(v3).clone(), hd = max.head.getWorldPosition(v4);
    for (const d of drops) { const ph = (tt * 2.2 + d.userData.ph) % 1, j = Math.sin(d.userData.ph * 40) * .12; d.visible = true;
      d.position.set(lerp(tip.x, hd.x + j, ph), lerp(tip.y, hd.y + .1, ph * ph), lerp(tip.z, hd.z + j * .7, ph)); } }
  else for (const d of drops) d.visible = false;
  for (const [o, a, b] of WIN) o.visible = win(tt, a, b);
  homeDog.tail.rotation.y = Math.sin(tt * 14) * .5;
  // stars round Grandma Rosa's head
  const st = rosa.root.visible && win(tt, tBump, tBump + 1.8);
  if (st) { rosa.root.updateMatrixWorld(true); const hd = rosa.head.getWorldPosition(v3); stars.forEach((sp, i) => { const a = (tt - tBump) * 6 + i * Math.PI / 2; sp.visible = true; sp.position.set(hd.x + Math.cos(a) * 1.15, hd.y + 1.3 + Math.sin(a * 2) * .1, hd.z + Math.sin(a) * 1.15); }); }
  else for (const sp of stars) sp.visible = false;
  // a puff of dust at each shrink
  let pi = 0;
  for (const p of PUFF) { const u = tt - p.t; if (u < 0 || u > .45 || pi > 2 || !p.a.root.visible) continue; const sp = puffs[pi++], h = 5.5 * p.a.L.scale;
    sp.position.copy(p.a.root.position); sp.position.y += h * .25; sp.scale.setScalar(h * (1.1 + u * 2.4)); sp.material.opacity = .5 * (1 - u / .45); }
  for (; pi < 3; pi++) puffs[pi].material.opacity = 0;
}

// ------------------------------------------------------------ places
const MM = [-6, -3], MS = [6.6, -3.2];          // the mayor on Monday (megaphone) and on Saturday (by the measuring wall)
const BW = [1.8, -1.55], MX = [3.32, -1.85], TY = [3.52, -1.85];   // me, Max and the tiny mayor on the measuring line
const lookM = [-6, 9.6, -3], lookMS = [6.6, 9.9, -3.2];
const ml = (list) => list.map((x) => ({ ...x, lift: H }));   // the costume always stands on the stilts

// ------------------------------------------------------------ action
// L0 hook: people of every height walk the street; a fisherman lies about his fish and shrinks
act(man1, [{ t: 0, do: 'place', set: 'town', at: [2.6, 8.2], yaw: 90 }, { t: 0, do: 'walk', path: [[14, 8.2]], speed: 3.4, face: 'smile' },
  gone('town', [14, 8.2], 90, t[1]),
  { t: t[7] - .02, do: 'place', set: 'town', at: [-27.4, 3.4], yaw: 240 }, { t: t[7], do: 'idle', face: 'surprised', look: [-30, 9.5, 2] },
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-6.4, 4.2], yaw: 195 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'surprised', look: [-4.3, .3, 1.4] },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [-1.6, 3.6], yaw: 165 }, { t: t[16], do: 'idle', face: 'smile', look: [5, 5, -2.5] },
  { t: T('gasped'), do: 'gasp', face: 'surprised' }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tSlid, do: 'gasp', face: 'surprised' }, { t: t[24], do: 'laugh', face: 'laugh' }, { t: t[25], do: 'cheer', face: 'grin' }, gone('plaza', [-1.6, 3.6], 165, t[26])]);
act(woman1, [{ t: 0, do: 'place', set: 'town', at: [5.6, 9.6], yaw: 90 }, { t: 0, do: 'walk', path: [[17, 9.6]], speed: 3.2, face: 'smile' }, gone('town', [17, 9.6], 90, t[1]),
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-2.8, 3.8], yaw: 215 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'surprised', look: [-4.3, .3, 1.4] },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [.6, 4.4], yaw: 175 }, { t: t[16], do: 'idle', face: 'smile', look: [5, 5, -2.5] },
  { t: T('gasped'), do: 'gasp', face: 'surprised' }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tSlid, do: 'gasp', face: 'surprised' }, { t: t[24], do: 'laugh', face: 'laugh' }, { t: t[25], do: 'cheer', face: 'grin' }, gone('plaza', [.6, 4.4], 175, t[26])]);
act(shorty, [{ t: 0, do: 'place', set: 'town', at: [7.2, 9.4], yaw: 90 }, { t: 0, do: 'walk', path: [[18, 9.4]], speed: 3.2, face: 'smile' }, gone('town', [18, 9.4], 90, t[1]),
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-2.1, 4.6], yaw: 215 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'worried', look: [-4.3, .3, 1.4] },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [4.4, 3.6], yaw: 195 }, { t: t[16], do: 'idle', face: 'worried', look: [5, 3, -2.5] },
  { t: T('gasped'), do: 'gasp', face: 'surprised' }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tSlid, do: 'gasp', face: 'surprised' }, { t: t[24], do: 'laugh', face: 'laugh' }, { t: t[25], do: 'cheer', face: 'grin' }, gone('plaza', [4.4, 3.6], 195, t[26])]);
act(kidC, [{ t: 0, do: 'place', set: 'town', at: [.8, 9.0], yaw: 90 }, { t: 0, do: 'walk', path: [[12, 9.0]], speed: 3.4, face: 'grin' }, gone('town', [12, 9], 90, t[1]),
  { t: t[7] - .02, do: 'place', set: 'town', at: [-32.8, 3.2], yaw: 130 }, { t: t[7], do: 'idle', face: 'surprised', look: [-30, 9.5, 2] },
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-7.6, 3.4], yaw: 175 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'surprised', look: [-4.3, .3, 1.4] },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [2.6, 4.1], yaw: 185 }, { t: t[16], do: 'idle', face: 'smile', look: [5, 4, -2.5] },
  { t: T('gasped'), do: 'gasp', face: 'surprised' }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tSlid, do: 'gasp', face: 'surprised' }, { t: t[24], do: 'laugh', face: 'laugh' }, { t: t[25], do: 'cheer', face: 'grin' }, gone('plaza', [2.6, 4.1], 185, t[26])]);
act(pocket, [{ t: 0, do: 'place', set: 'town', at: [8.4, 8.4], yaw: 90 }, { t: 0, do: 'walk', path: [[19, 8.4]], speed: 3.4, face: 'smile' }, gone('town', [19, 8.4], 90, t[1])]);
act(fisher, [{ t: 0, do: 'place', set: 'town', at: [24, 8.6], yaw: 180 }, { t: 0, do: 'float', face: 'grin' }, { t: T('shorter') - .05, do: 'float', face: 'surprised' }, gone('town', [24, 8.6], 180, t[1])]);
// L1 the dog ate my homework: boom, one inch gone
act(kidH, [...hidden('class', [1.0, -3], 90, t[1]), { t: t[1], do: 'shrug', face: 'worried', look: [4.8, 4.6, -3] }, { t: tBoom - .3, do: 'idle', face: 'worried', look: [4.8, 4.6, -3] },
  { t: tBoom + .05, do: 'gasp', face: 'surprised' }, gone('class', [1.0, -3], 90, t[2])]);
act(teacher, [...hidden('class', [4.9, -3], 270, t[1]), { t: t[1], do: 'idle', face: 'determined', look: [1, 3.4, -3] }, { t: tBoom + .05, do: 'gasp', face: 'surprised' }, gone('class', [4.9, -3], 270, t[2])]);
// L2-3, 10-17, 20-25 Max
act(max, [...hidden('park', [.9, 5], 0, t[2]), { t: t[2], do: 'hold', face: 'grin' }, { t: T('hamster') - .2, do: 'hold', face: 'worried' },
  { t: t[3] - .02, do: 'place', set: 'park', at: [.45, 0], yaw: 12 }, { t: t[3], do: 'idle', face: 'sad' },
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-4.3, 1.4], yaw: 195 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'gasp', face: 'worried' },
  { t: t[10] - .02, do: 'place', set: 'plaza', at: [-4.3, 1.4], yaw: 40 }, { t: t[10], do: 'shrug', face: 'grin', look: [-3.2, 3.2, 2.8] }, { t: t[10] + .8, do: 'idle', face: 'grin', look: [-3.2, 3.2, 2.8] }, { t: tShrank, do: 'gasp', face: 'surprised' },
  { t: t[12] - .02, do: 'place', set: 'park', at: POT, yaw: 30 }, { t: t[12], do: 'idle', face: 'hopeful', look: [5.6, 3.2, 4.6] },
  { t: t[13] - .02, do: 'place', set: 'park', at: [-3.5, 5], yaw: 10 }, { t: t[13], do: 'wave', face: 'smile', lookUp: 30 }, { t: T('grass') - .05, do: 'point', face: 'smile', lookDown: 30 },
  { t: t[14] - .02, do: 'place', set: 'park', at: [.45, 0], yaw: 8 }, { t: t[14], do: 'sad', face: 'sad' },
  { t: t[15] - .02, do: 'place', set: 'park', at: [.65, .1], yaw: 0, lift: 1.38 * s11 }, { t: t[15], do: 'float', face: 'worried', lift: 1.38 * s11 }, { t: tFall1, do: 'fall', face: 'surprised', lift: 0, rise: .3 },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [7.0, -.7], yaw: 160 }, { t: tFall2, do: 'flail', face: 'surprised' }, { t: tLand, do: 'idle', face: 'worried', look: lookMS },
  { t: t[17] - .02, do: 'place', set: 'plaza', at: MX, yaw: 0 }, { t: t[17], do: 'idle', face: 'worried' }, { t: t[18], do: 'idle', face: 'worried', look: lookMS },
  { t: t[20], do: 'idle', face: 'surprised', look: [1.8, 4.4, -1.55] }, { t: t[22], do: 'idle', face: 'smile', look: lookMS },
  { t: t[24], do: 'gasp', face: 'surprised', look: [6.6, 6.6, -3.2] }, { t: tTumble + .4, do: 'idle', face: 'surprised', look: [TY[0], .1, TY[1]] },
  { t: t[25], do: 'laugh', face: 'laugh' }, { t: tLeave, do: 'wave', face: 'grin' }]);
// L4 Mr. Hale: the tax lie, then his shoebox
act(hale, [...hidden('town', [43, 9.4], 180, t[4]), { t: t[4], do: 'hold', face: 'grin' }, { t: T('taxes'), do: 'hold', face: 'surprised' },
  { t: T('now', 2) - .02, do: 'place', set: 'town', at: [SBX - .25, SBZ - .62], yaw: 180 }, { t: T('now', 2), do: 'wave', face: 'smile' }, gone('town', [SBX, SBZ - .6], 180, t[5])]);
// L5 Grandma Rosa: taller than everyone; bonk on her own door
const rz0 = 11.4, rz1 = CZ - .2 - .62 * 1.45 - .02, tRw = T('bumps') - .75;
act(rosa, [...hidden('town', [66, 9.2], 90, t[5]), { t: t[5], do: 'walk', path: [[76, 9.2]], speed: 3.4, face: 'smile' },
  { t: tRw - .02, do: 'place', set: 'town', at: [CX + .2, rz0], yaw: 0 }, { t: tRw, do: 'walk', path: [[CX + .2, rz1]], speed: (rz1 - rz0) / (tBump - tRw), face: 'smile' },
  { t: tBump, do: 'gasp', face: 'worried' },
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [.4, 5.0], yaw: 220 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'surprised', look: [-4.3, .3, 1.4] },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [-3.8, 3.2], yaw: 145 }, { t: t[16], do: 'idle', face: 'smile', look: [5, 5, -2.5] },
  { t: T('gasped'), do: 'gasp', face: 'surprised' }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tSlid, do: 'gasp', face: 'surprised' }, { t: t[24], do: 'laugh', face: 'laugh' }, { t: t[25], do: 'cheer', face: 'grin' }, gone('plaza', [-3.8, 3.2], 145, t[26])]);
act(man2, [...hidden('town', [68.6, 7.8], 90, t[5]), { t: t[5], do: 'walk', path: [[78.6, 7.8]], speed: 3.4, face: 'smile', look: [72, 8, 9] }, gone('town', [78, 7.8], 90, tRw),
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-.8, 6.2], yaw: 215 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'surprised', look: [-4.3, .3, 1.4] },
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [8.0, 5.2], yaw: 215 }, { t: t[16], do: 'idle', face: 'smile', look: [5, 5, -2.5] },
  { t: T('gasped'), do: 'gasp', face: 'surprised' }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tSlid, do: 'gasp', face: 'surprised' }, { t: t[24], do: 'laugh', face: 'laugh' }, { t: t[25], do: 'cheer', face: 'grin' }, gone('plaza', [8.0, 5.2], 215, t[26])]);
// me (B)
act(B, [...hidden('plaza', BW, 0, t[6]), { t: t[6], do: 'idle', face: 'smile' }, { t: T('not') - .05, do: 'cheer', face: 'grin' },
  { t: t[8] - .02, do: 'place', set: 'plaza', at: [-6.2, 2.6], yaw: 165 }, { t: t[8], do: 'idle', face: 'neutral', look: lookM }, { t: T('shortest') - .1, do: 'idle', face: 'worried', look: [-4.3, .3, 1.4] },
  { t: t[12] - .02, do: 'place', set: 'park', at: [5.75, 4.55], yaw: 270 }, { t: t[12], do: 'reach', face: 'hopeful' }, gone('park', [5.75, 4.55], 270, t[13]),
  { t: t[16] - .02, do: 'place', set: 'plaza', at: [10.6, -.6], yaw: 270 }, { t: t[16], do: 'walk', path: [[6.0, -.6]], speed: 4.6 / Math.max(.8, tFall2 - .25 - t[16]), face: 'determined' },
  { t: tFall2, do: 'gasp', face: 'surprised', look: [7, 0, -.7] },
  { t: t[17] - .02, do: 'place', set: 'plaza', at: BW, yaw: 30 }, { t: t[17], do: 'idle', face: 'worried', look: [MX[0], 0, MX[1]] },
  { t: t[19], do: 'idle', face: 'determined', look: lookMS }, { t: t[20], do: 'point', face: 'determined', look: lookMS },
  { t: t[21], do: 'idle', yaw: 0, face: 'surprised' }, { t: T('gasped'), do: 'gasp', face: 'worried' },
  { t: t[22], do: 'idle', face: 'surprised', look: lookMS }, { t: tSlid + .2, do: 'laugh', face: 'laugh' }, { t: t[24], do: 'gasp', face: 'surprised', look: [6.6, 6.6, -3.2] },
  { t: t[25], do: 'laugh', face: 'laugh' }, { t: t[26], do: 'idle', yaw: 0, face: 'smile' }, { t: T('tall', 4) - .1, do: 'shrug', face: 'grin' }]);
// the mayor (costume) and the tiny real mayor
act(mayor, ml([...hidden('town', [-30, 2], 15, t[7]), { t: t[7], do: 'idle', face: 'smile', lookDown: 18 },
  { t: t[8] - .02, do: 'place', set: 'plaza', at: MM, yaw: 15 }, { t: t[8], do: 'talk', face: 'smile' }, { t: t[9], do: 'talk', face: 'determined' }, { t: T('shortest') - .1, do: 'idle', face: 'grin', look: [-4.3, .3, 1.4] },
  gone('plaza', MM, 15, t[12]),
  { t: t[16] - .02, do: 'place', set: 'plaza', at: MS, yaw: -20 }, { t: t[16], do: 'idle', face: 'smile', look: [6, 3, -.6] },
  { t: t[17], do: 'idle', face: 'smile', look: [MX[0], 0, MX[1]] }, { t: t[18], do: 'idle', face: 'grin', look: [MX[0], 0, MX[1]] },
  { t: t[20], do: 'idle', face: 'surprised', look: [1.8, 4, -1.55] }, { t: t[22], do: 'laugh', face: 'laugh' }, { t: tTrip, do: 'flail', face: 'surprised' }, { t: tSlid + .35, do: 'gasp', face: 'worried' },
  { t: tFall, do: 'fall', tilt: 1.5, face: 'surprised' }]));
act(tiny, [{ t: 0, do: 'place', set: 'plaza', at: MS, yaw: -20 }, { t: t[24], do: 'gasp', face: 'worried' },
  { t: tTumble, do: 'place', set: 'plaza', at: TY, yaw: -15, lift: .9 }, { t: tTumble + .01, do: 'flail', face: 'surprised', lift: 0, rise: .4 }, { t: tTumble + .45, do: 'idle', face: 'worried', look: [MX[0], .2, MX[1]] },
  { t: t[25], do: 'sad', face: 'sad' }, { t: tLeave, do: 'walk', path: [[4.0, -1.35], [6.5, 2.5]], speed: .3, face: 'sad' }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, each: tick, ext: 30, ...o });
// L0 hook
S(0, 'town', { pos: [19, 3.6, 5.5], look: [5, 2.4, 9.2], pos2: [18, 3.4, 5.6], look2: [8, 2.4, 9.2], fov: 46 }, { tag: 'hook: a street of people of every height' });
S(T('lie'), 'town', { on: 'fisher', at: 'chest', size: 'full', zoom: 1.25, side: 0, height: .4, move: 'push', amt: .05 }, { tag: 'a fisherman lies about his fish and shrinks' });
// L1 the dog ate my homework
S(t[1], 'class', { pos: [3, 5.0, 8.6], look: [3, 4.8, -3], fov: 46 }, { tag: 'class: the dog with the homework' });
S(tBoom - .05, 'class', { pos: [4.8, 4.5, -.4], look: [1.0, 3.4, -3], pos2: [4.4, 4.3, -.7], fov: 44 }, { tag: 'boom: one inch gone' });
// L2-3 Max and the hamster; the cereal box
S(t[2], 'park', { pos: [.3, 3.0, 14], look: [.3, 2.9, 5], fov: 36 }, { tag: 'Max lies about his hamster' });
S(T('hamster') - .15, 'park', { pos: [.9, 2.2, 8.6], look: [.9, 1.6, 5], pos2: [.9, .95, 8.4], look2: [.9, .5, 5], fov: 36 }, { tag: 'he shrinks with every lie', ext: 12 });
S(t[3], 'park', { pos: [.15, 3.05, 3.7], look: [.15, 2.95, 0], fov: 40 }, { tag: 'the size of a cereal box', ext: 8 });
// L4 Mr. Hale
S(t[4], 'town', { pos: [43, 4.4, 1.8], look: [43, 3.8, 9.4], pos2: [43, 1.6, 5.6], look2: [43, 1.0, 9.4], fov: 40 }, { tag: 'Mr. Hale lies on his taxes' });
S(T('now', 2) - .05, 'town', { pos: [46.3, .8, 10.2], look: [46.95, .36, 12.4], fov: 46 }, { tag: 'he lives in a shoebox', ext: 8 });
// L5 Grandma Rosa
S(t[5], 'town', { on: 'rosa', at: 'feet', size: 'full', zoom: 1.55, side: 40, height: 1.5, move: 'track', lookY: 3.8 }, { tag: 'Grandma Rosa, taller than everyone' });
S(tRw, 'town', { pos: [72.5, 5.2, 9.5], look: [83.8, 5.6, 15.0], fov: 52 }, { tag: 'she bumps her head on her door' });
// L6 me on the measuring wall
S(t[6], 'plaza', { pos: [2.35, 3.6, 5.6], look: [2.35, 3.2, -1.8], fov: 38 }, { tag: 'me on the measuring wall' });
S(T('five') - .1, 'plaza', { pos: [2.4, 4.45, 4.4], look: [2.4, 4.4, -1.6], fov: 36 }, { tag: 'my head right on the 5 FT line' });
// L7 the mayor's long pants
S(t[7], 'town', { pos: [-25.4, 1.4, 15], look: [-29.6, 6.8, 2], fov: 52 }, { tag: 'Mayor Grant, the tallest man in town' });
S(T('always'), 'town', { pos: [-27.4, 8, 9], look: [-30, 7.4, 2], pos2: [-27.4, 2, 9], look2: [-30, 1.2, 2], fov: 44, ease: 'linear' }, { tag: 'his really long pants' });
// L8-9 Monday: the announcement; the banner; everyone looks down at Max
S(t[8], 'plaza', { pos: [-4.5, 3.4, 11.5], look: [-6, 7.2, -3], pos2: [-4.6, 3.6, 10.3], fov: 52 }, { tag: 'Monday: the mayor with a megaphone' });
S(t[9], 'plaza', { pos: [-8.2, 3.0, 8.7], look: [-12.4, 2.6, -2.9], fov: 50 }, { tag: 'HEIGHT PARADE THIS SATURDAY' });
S(T('shortest') - .1, 'plaza', { pos: [-2.6, 8.5, -4.0], look: [-4.3, .8, 2.8], fov: 50 }, { tag: 'the shortest has to leave: all eyes on Max' });
// L10-11 trust me, I'm fine; another inch
S(t[10], 'plaza', { pos: [-3.2, 3.2, 2.8], look: [-4.3, .55, 1.4], fov: 40 }, { tag: 'Max looks up: trust me, I am fine', ext: 10 });
S(t[11], 'plaza', { pos: [-4.0, .7, 3.2], look: [-4.3, .45, 1.4], fov: 40 }, { tag: 'he shrank another inch', ext: 8 });
// L12-15 trying to make him grow
S(t[12], 'park', { pos: [4.6, 3.2, 11.5], look: [4.6, 2.0, 4.5], fov: 46 }, { tag: 'we water Max like a plant', ext: 10 });
S(t[13], 'park', { pos: [-3.4, .45, 7.4], look: [-3.5, 1.3, 4.8], fov: 50 }, { tag: 'the sky is blue', ext: 10 });
S(T('grass') - .1, 'park', { pos: [-3.3, 2.2, 7.6], look: [-3.3, .45, 5], fov: 44 }, { tag: 'grass is green', ext: 10 });
S(t[14], 'park', { pos: [.2, 3.0, 2.9], look: [.15, 2.92, 0], fov: 40 }, { tag: 'nothing: now shorter than the cereal box', ext: 8 });
S(t[15], 'park', { pos: [.95, 3.1, 3.1], look: [.65, 2.85, .1], fov: 40 }, { tag: 'platform shoes', ext: 8 });
S(tFall1 - .1, 'park', { pos: [2.0, 2.85, 1.7], look: [.65, 2.62, .3], fov: 40 }, { tag: 'flat on his face', ext: 8 });
// L16 Saturday: in my hood; he falls out in front of the mayor
S(t[16], 'plaza', { on: 'B', at: 'chest', size: 'xclose', zoom: .85, side: 160, height: .8, move: 'track', lookY: .72 }, { tag: 'Saturday: Max hides in my hood', ext: 12 });
S(tFall2 - .12, 'plaza', { pos: [7.5, .55, 1.9], look: [6.9, 1.0, -1.4], fov: 50 }, { tag: 'he falls out in front of the mayor', ext: 12 });
// L17-18 three inches on the line; any last words?
S(t[17], 'plaza', { pos: [3.17, .229, -.65], look: [3.17, .2, -1.85], fov: 46 }, { tag: 'three inches on the measuring line', ext: 4 });
S(t[18], 'plaza', { pos: [4.4, .5, .2], look: [6.6, 8.4, -3.2], fov: 46 }, { tag: 'the mayor smiles: any last words?' });
// L19-21 my first lie; I drop an inch; the town gasps
S(t[19], 'plaza', { on: 'B', at: 'chest', size: 'medium', zoom: 1.1, side: 10, height: .4, move: 'push', amt: .06 }, { tag: 'for the first time, I lie' });
S(t[20], 'plaza', { pos: [3.4, 1.6, 3.6], look: [2.6, 2.3, -1.7], fov: 60 }, { tag: 'Max is the tallest boy in our school' });
S(t[21], 'plaza', { pos: [2.4, 4.45, 4.4], look: [2.4, 4.4, -1.6], fov: 36 }, { tag: 'I drop below the 5 FT line', ext: 10 });
S(T('whole') - .05, 'plaza', { pos: [4, 3.8, -.6], look: [1.6, 3.2, 4.4], fov: 60 }, { tag: 'the whole town gasps' });
// L22-23 the mayor laughs, trips, his pants slide down: stilts
S(t[22], 'plaza', { pos: [4.4, 3.4, 4.2], look: [6.4, 8.4, -3.2], fov: 46 }, { tag: 'the mayor laughs' });
S(tTrip - .05, 'plaza', { pos: [2.4, 5.4, 11.5], look: [6.4, 5.2, -3.2], fov: 52 }, { tag: 'he trips; his long pants slide down' });
S(t[23], 'plaza', { pos: [12.4, 3.2, 8.6], look: [6.6, 5.4, -3.2], fov: 52 }, { tag: 'the tallest man was on stilts' });
// L24 the tiny real mayor; about as tall as Max
S(t[24], 'plaza', { pos: [8.9, 7.05, -2.0], look: [6.6, 6.72, -3.2], pos2: [7.8, 6.9, -2.55], look2: [6.6, 6.7, -3.2], fov: 32 }, { tag: 'under them: the tiny mayor', ext: 10 });
S(tTumble, 'plaza', { pos: [3.32, .3, -.2], look: [3.32, .22, -1.85], fov: 46 }, { tag: 'about as tall as Max', ext: 4 });
// L25 by his own rule he has to leave
S(t[25], 'plaza', { pos: [3.36, .24, -.55], look: [3.36, .2, -1.85], fov: 46 }, { tag: 'the shortest person in town', ext: 4 });
S(tLeave - .05, 'plaza', { pos: [4.3, .3, -.6], look: [3.7, .12, -1.6], fov: 40 }, { tag: 'the tiny mayor leaves with his suitcase', ext: 4 });
// L26 the question
// the crowd leaves the plaza before this shot: the camera stands where they were, and their cheering arms flashed
// across the top edge of the frame for single frames (owner: no glitches, 2026-12-24)
S(t[26], 'plaza', { pos: [2.35, 3.9, 4.8], look: [2.35, 3.5, -1.6], fov: 38 }, { tag: 'so tell me, how tall would you be?' });

// captions: the aligner gave some first words after a pause 0-20 ms, right against the next word, so their one-word
// caption never showed ("Say", "My", "Hale" ...). Give each such word a short slot before the next word. Captions only:
// every shot and action time above is already set.
{ const W = window.BT.words; for (let i = 1; i < W.length - 1; i++) { const w = W[i], n = W[i + 1];
  if (Math.min(n.s, w.e + .35) - w.s < .12) w.s = Math.max(W[i - 1].e, Math.min(w.s, n.s - .12)); } }
