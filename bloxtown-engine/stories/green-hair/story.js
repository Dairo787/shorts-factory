// green-hair: "In this town, every time you break a promise, your hair turns bright green."
// An original BloxTown twist story (owner format 2026-12-20). Hero: B (yellow top), the narrator.
// v2 (owner 2026-12-21: "each clip must clearly show what's going on"): the hair turns green ON the actor, on the word, with a
// puff of green; every line is acted in frame (the ringing phone, the dog with its leash, the bed and the pickle, the cap in
// the wind, the wig in B's hands). Bright day light; faces stay closed-mouthed (owner rule).
const { fitText, THREE, at, lineStart, place, sets, street, shop, room, armchair, person, act, shot, box, cyl, sph, glow, plastic, canvasTex, move, flash, hash } = window.BT;

const T = (w, n = 1) => at(w, n);
const GREEN = '#3fe04a';
function sign(set, text, x, y, z, w, h, o = {}) {   // a painted board on two posts
  const m = plastic('#ffffff', { map: canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, W, H); c.strokeStyle = o.ink || '#2f6fb8'; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
    fitText(c, [text], W - 80, H - 60, o.size || 92); c.fillStyle = o.ink || '#2f6fb8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4);
    if (o.pool) { c.fillStyle = '#7fc8ff'; c.fillRect(60, 178, 392, 40); c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) c.fillRect(80 + i * 64, 190, 30, 6); } }, { scale: 2 }) });
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; sets[set].add(g);
  for (const s of [-1, 1]) box(g, plastic('#7a5a3a'), s * (w / 2 - .3), y / 2, 0, .35, y, .35);
  const b = box(g, m, 0, y + h / 2, .25, w, h, .25); b.userData.sign = text; g.userData.board = b; return g;
}
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const dad = person('dad', { skin: 'warm', shirt: '#4f9a5a', shirtStyle: 'tee', pants: '#4a5a7a', shoes: '#6b4a2a', hair: 'short', hairColor: '#3a2418' });
const kidA = person('kidA', { skin: 'tan', shirt: '#ff7eb6', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'bun', hairColor: '#4a2f1d', scale: .75 });
const girl = person('girl', { skin: 'light', shirt: '#e86a5a', shirtStyle: 'tee', pants: '#5aa0e8', shoes: '#f4f1ea', hair: 'long', hairColor: '#8a5a30', scale: .8 });
const ava = person('ava', { skin: 'brown', shirt: '#b07ad8', shirtStyle: 'dress', pants: '#b07ad8', shoes: '#f4f1ea', hair: 'bun', hairColor: GREEN, scale: .85 });
const sam = person('sam', { skin: '#c68a5e', shirt: '#3d7cc9', shirtStyle: 'hoodie', pants: '#4a5a7a', shoes: '#f4f1ea', hair: 'short', hairColor: '#5a3a22', scale: .95 });
const stone = person('stone', { skin: 'light', shirt: '#5a6a8a', shirtStyle: 'cardigan', shirt2: '#f7f4ee', pants: '#4a5468', shoes: '#4a3a2a', hair: 'swoop', hairColor: '#7a4a28', glasses: true });
const kidB = person('kidB', { skin: 'warm', shirt: '#f08a3a', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'curly', hairColor: '#3a2418', scale: .8 });

// Sam's red cap, worn on his head until the wind takes it
const capM = plastic('#d8343a');
const capOn = new THREE.Group(); sam.head.add(capOn); box(capOn, capM, 0, .72, -.02, 1.38, .42, 1.36); box(capOn, capM, 0, .6, .75, 1.22, .1, .72);

// ------------------------------------------------------------ sets
place('street');   // our street: the dad's promise, Ava, Sam's windy walk
street('street', { len: 260, houses: [{ x: 0, side: 1, color: '#bfe0b2' }, { x: 24, side: 1 }, { x: -24, side: 1, color: '#f2c7c0' }, { x: 48, side: 1 }, { x: -48, side: 1 },
  { x: -12, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }], lamps: [-30, 30], trees: [12, -12, { x: 24, side: -1 }] });
const capFly = new THREE.Group(); sets.street.add(capFly); box(capFly, capM, 0, 0, 0, 1.31, .4, 1.29); box(capFly, capM, 0, -.12, .71, 1.16, .1, .68); capFly.scale.setScalar(.95);
const leaves = [...Array(10)].map((_, i) => { const g = new THREE.Group(); sets.street.add(g); box(g, plastic(['#6ab04c', '#e8a33a', '#d8643a'][i % 3]), 0, 0, 0, .5, .08, .35, { cast: false }); g.rotation.set(hash(i, 1) * 3, hash(i, 2) * 3, 0); return g; });

place('school');   // the school with its stage for the assembly; the "pool" behind the gym, far down the road
street('school', { len: 260, houses: [{ x: -40, side: -1 }, { x: 40, side: -1 }, { x: -24, side: 1 }, { x: 24, side: 1 }], lamps: [-16, 16], trees: [-30, 30, { x: 24, side: -1 }] });
shop('school', 0, -25, -1, { sign: 'SCHOOL', color: '#e0b84a', awning: '#3d5f8f', w: 22, bannerW: 7 });
const sc = sets.school;
box(sc, plastic('#a8703f'), 0, .75, -12.5, 14, 1.5, 6); sc.userData.floors.push({ x0: -7, x1: 7, z0: -15.5, z1: -9.5, y: 1.5 });   // the stage
box(sc, plastic('#a8703f'), 2, .375, -8.9, 2.4, .75, 1.2); sc.userData.floors.push({ x0: .8, x1: 3.2, z0: -9.5, z1: -8.3, y: .75 });   // a step
const poolSoon = sign('school', 'POOL SOON!', 7.4, 3.6, -14.8, 6, 3, { pool: true });   // on the stage, beside the principal
const gymX = 70; box(sc, plastic('#c8b8a4'), gymX, 6, -34, 24, 12, 14); box(sc, plastic('#ffffff', { map: canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#3d5f8f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 48px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GYM', w / 2, h / 2 + 3); }) }), gymX, 5.5, -26.9, 6, 1.6, .2); const gymSign = sc.children[sc.children.length - 1]; gymSign.userData.sign = 'GYM';
const puddle = cyl(sc, plastic('#5aa8f0', { rough: .15 }), gymX, .05, -22, 2.4, .06, { seg: 32, cast: false }); puddle.scale.set(1.3, 1, .8);
const poolSign = sign('school', 'POOL', gymX + 2.4, 2.6, -23.6, 3.2, 1.6, { ry: -.3 });
let schoolSign; sets.school.traverse((o) => { if (o.userData.sign === 'SCHOOL') schoolSign = o; });
{ const dk = new THREE.Group(); dk.position.set(gymX - .6, .1, -22); sc.add(dk); box(dk, plastic('#f4d03f'), 0, .3, 0, .6, .45, .8); box(dk, plastic('#f4d03f'), 0, .7, .3, .4, .4, .4); box(dk, plastic('#f0a020'), 0, .66, .6, .22, .1, .25); }
const shine = glow(sc, .5, 7.3, -12, 2.4, '#ffffff'); shine.material.opacity = .9;
const wig = new THREE.Group(); sc.add(wig); { const m = plastic('#7a4a28'); box(wig, m, 0, 0, 0, 1.4, .36, 1.36); box(wig, m, 0, -.5, -.55, 1.38, 1, .36); box(wig, m, .2, -.12, .5, 1.0, .36, .34); }

place('home');   // Sam's house: armchair + TV, the phone, the breakfast table, Sam's bed and the pickle
room('home', { w: 22, d: 18, h: 11, wall: '#efe0c8', curtain: '#4f7a4a', rug: '#5f7fa8' });
const H = sets.home;
armchair('home', 0, 1.5, 0, '#c0504a');
box(H, plastic('#3a3a44'), 0, 1.2, 7.6, 6, 2.4, 1.4); const tvM = plastic('#20242c', { emissive: '#7fb8ff', ei: 1.4 }); box(H, tvM, 0, 4.6, 7.7, 6, 3.4, .3, { cast: false });
box(H, plastic('#8a5a3a'), -3.4, 1.5, 2.4, 1.8, 3, 1.6);   // phone table
const phone = new THREE.Group(); H.add(phone); box(phone, plastic('#e8553f'), 0, 0, 0, 1.2, .5, .7); box(phone, plastic('#e8553f'), 0, .42, 0, 1.3, .28, .4); box(phone, plastic('#2a2a2e'), .2, .27, .36, .5, .1, .02, { cast: false });
box(H, plastic('#e8d8b8'), 5, 1.3, -3.2, 4.4, 2.6, 2.6); box(H, plastic('#ffffff'), 5, 2.72, -3.2, .9, .3, .9); box(H, plastic('#f4d03f'), 5, 2.9, -3.2, .7, .1, .7, { cast: false });   // breakfast table, bowl of cereal
box(H, plastic('#6b4a2a'), -6, .7, -5, 4.6, 1.4, 7.2); box(H, plastic('#f7f4ee'), -6, 1.5, -5, 4.4, .2, 7.0); box(H, plastic('#7fb0e0'), -6, 1.68, -3.8, 4.5, .18, 4.6); box(H, plastic('#ffffff'), -6, 1.85, -7.6, 3.2, .4, 1.4);   // bed
H.userData.floors.push({ x0: -8.3, x1: -3.7, z0: -8.6, z1: -1.4, y: 1.6 });
box(H, plastic('#8a5a3a'), -3.0, 1.5, -6.8, 1.6, 3.0, 1.6);   // nightstand + the pickle
{ const p = new THREE.Group(); p.position.set(-3.0, 3.0, -6.8); H.add(p); const pm = plastic('#5aa83a'); cyl(p, pm, 0, .9, 0, .45, 1.2, { seg: 14 }); sph(p, pm, 0, 1.5, 0, .45); sph(p, pm, 0, .3, 0, .45);
  for (let i = 0; i < 8; i++) sph(p, plastic('#3f8a2a'), Math.cos(i * 2.4) * .44, .4 + (i % 4) * .33, Math.sin(i * 2.4) * .44, .1, { seg: 6 }); }
const dog = new THREE.Group(); H.add(dog);   // the dog with its leash in its mouth
{ const m = plastic('#c08a4f'); box(dog, m, 0, 1.2, 0, 1.2, 1.1, 2.2); box(dog, m, 0, 2.1, 1.1, 1, 1, 1); box(dog, plastic('#7a5230'), 0, 1.95, 1.75, .6, .5, .5); box(dog, plastic('#1a1a1a'), 0, 2.08, 2.02, .22, .16, .05);
  for (const s of [-.51, .51]) box(dog, plastic('#1a1a1a'), s, 2.35, 1.5, .05, .14, .14);
  for (const s of [-.55, .55]) box(dog, plastic('#7a5230'), s, 2.5, .8, .2, .55, .35);
  for (const [a, b] of [[-.4, -.8], [.4, -.8], [-.4, .8], [.4, .8]]) box(dog, m, a, .35, b, .3, .7, .3); box(dog, plastic('#d8343a'), 0, 1.7, .9, 1.05, .25, .25);
  box(dog, plastic('#d8343a'), 0, 1.0, 2.0, .12, 1.6, .12); box(dog, m, 0, 1.7, -1.3, .25, .25, .8); }

// ------------------------------------------------------------ timing
// the narrator reads script line 10 as two sentences, so the later lines are found by their first words
const t = [...Array.from({ length: 11 }, (_, i) => lineStart(i)), T('walked'), T('came'), T('Underneath'), T('tell')];
const tGreen = T('green'), tBoom = T('boom'), tBlew = T('blew'), tTug = T('tug'), tOff = T('off', 2), tPlayed = T('played'), tStared = t[9];
flash(tBoom); flash(tOff);

// ------------------------------------------------------------ props over time
const ring = []; for (let k = t[1]; k < tBoom - .05; k += .07) ring.push([k, -3.4 + ((ring.length % 2) ? .07 : -.07), 3.25, 2.4]);   // the phone rings (shakes)
move(phone, [...ring, [tBoom - .02, -3.4, 3.25, 2.4]], .03);
move(dog, [[0, -1.2, 0, 3.6], [tPlayed - .02, 3.2, 0, .6]], .01);
dog.rotation.y = 0;
const sx = -14 + 4.5 * (tBlew - t[7]);   // where Sam is when the wind comes
move(capOn, [[0, 0, 0, 0, false], [t[7] - .02, 0, 0, 0], [tBlew, 0, 0, 0, false]]);   // only on the windy walk
move(capFly, [[tBlew, sx, 5.7, 8.6], [tBlew + .25, sx + 2.5, 8, 7.5], [tBlew + .8, sx + 9, 12, 4], [t[8] - .05, sx + 22, 16, 0], [t[8], 0, -30, 0, false]], .5);
leaves.forEach((g, i) => { const y = 1 + hash(i, 3) * 6, z = 6 + hash(i, 4) * 6, d = hash(i, 5) * .6;
  move(g, [[tBlew - .7 + d, sx - 12, y, z], [tBlew + .9 + d, sx + 14, y + 3, z - 2], [tBlew + 1 + d, 0, -30, 0, false]], 1.5); });
move(shine, [[T('perfect') + .15, .55, 7.25, -12.0], [T('perfect') + .55, 0, -30, 0, false]]);
move(wig, [[tOff - .02, 0, -30, 0, false], [tOff, 0, 6.95, -12.5], [tOff + .35, 1.2, 8.1, -12.5], [t[14] - .02, 1.45, 4.35, -10.75]], .35);

// ------------------------------------------------------------ action
// L0 hook: a dad shrugs at his kid (a broken promise); his hair turns green on "green"
act(dad, [{ t: 0, do: 'place', set: 'street', at: [2, 8.6], yaw: 205 }, { t: 0, do: 'shrug', face: 'worried' }, { t: T('promise'), do: 'shrug', face: 'worried' },
  { t: tGreen, do: 'gasp', face: 'worried', hair: GREEN }]);
act(kidA, [{ t: 0, do: 'place', set: 'street', at: [-.4, 8.9], yaw: 110 }, { t: 0, do: 'point', face: 'sad' }, { t: tGreen + .15, do: 'point', face: 'smile' },
  { t: t[4] - .02, do: 'place', set: 'school', at: [1.2, -4.2], yaw: 180 }, { t: t[4], do: 'cheer', face: 'smile' }, { t: t[5], do: 'idle', face: 'smile' },
  { t: t[8] - .02, do: 'place', set: 'school', at: [-3.6, -3.8], yaw: 180 }, { t: t[8], do: 'idle', face: 'neutral' }, { t: tStared, do: 'look', face: 'surprised' === 0 ? 0 : 'neutral', look: [3, 4, -2.6], yaw: 100 },
  { t: t[11], do: 'idle', face: 'neutral', yaw: 180 }, { t: tOff + .2, do: 'point', face: 'smile', yaw: 180 }]);
// L1 the girl ignores grandma's call (the phone shakes); boom: green at breakfast
act(girl, [...hidden('home', [0, 1.5], 0, t[1]), { t: t[1], do: 'sit', drop: .2, face: 'smile', arms: 'hold' },
  { t: tBoom - .02, do: 'place', set: 'home', at: [5, -5.2], yaw: 0 }, { t: tBoom, do: 'gasp', face: 'worried', hair: GREEN }, { t: t[2] - .02, do: 'idle', hidden: true }]);
// L2 Ava waves from her lawn
act(ava, [...hidden('street', [-6, 9], 180, t[2]), { t: t[2], do: 'wave', face: 'smile' },
  { t: t[8] - .02, do: 'place', set: 'school', at: [-1.4, -3.4], yaw: 180 }, { t: t[8], do: 'idle', face: 'neutral' }, { t: tStared, do: 'look', face: 'neutral', look: [3, 4, -2.6], yaw: 95 },
  { t: t[11], do: 'idle', face: 'neutral', yaw: 180 }, { t: tOff + .2, do: 'point', face: 'smile', yaw: 180 }]);
// L3-L4 Principal Stone, his shiny brown hair, the pool he promised; L8 he points at Sam; L11-L13 the wig
act(stone, [...hidden('school', [0, -12.5], 0, t[3]), { t: t[3], do: 'idle', face: 'smile' }, { t: t[4], do: 'point', face: 'smile', yaw: 115 },
  { t: t[5], do: 'idle', face: 'smile', yaw: 0 },
  { t: t[8], do: 'point', face: 'determined', yaw: 17 }, { t: tStared, do: 'idle', face: 'determined', yaw: 17 }, { t: t[10], do: 'idle', face: 'smile', yaw: 0 },
  { t: tTug - .05, do: 'idle', face: 'worried', yaw: 0 }, { t: tOff, do: 'gasp', face: 'worried', hair: GREEN }, { t: t[13] + .5, do: 'shrug', face: 'worried' }]);
// Sam: promises to walk the dog, plays games instead, wakes up green, the cap in the wind, the assembly
act(sam, [...hidden('home', [2.2, -1.6], -20, t[5]), { t: t[5], do: 'talk', face: 'smile' },
  { t: tPlayed - .02, do: 'place', set: 'home', at: [0, 1.5], yaw: 0 }, { t: tPlayed, do: 'sit', drop: .2, face: 'smile', arms: 'hold' },
  { t: t[6] - .02, do: 'place', set: 'home', at: [-6, -5.4], yaw: 0, hair: GREEN, poof: false }, { t: t[6], do: 'sit', legsOut: true, face: 'sleep', arms: 'stretch' },
  { t: T('green', 4) - .1, do: 'sit', legsOut: true, face: 'worried', arms: 'gasp' },
  { t: t[7] - .02, do: 'place', set: 'street', at: [-14, 8.6], yaw: 90 }, { t: t[7], do: 'walk', path: [[-2, 8.6]], speed: 4.5, face: 'worried' },
  { t: tBlew, do: 'gasp', face: 'worried', yaw: 90 },
  { t: t[8] - .02, do: 'place', set: 'school', at: [3, -2.6], yaw: 180 }, { t: t[8], do: 'sad', face: 'worried' }, { t: t[11], do: 'idle', face: 'worried' },
  { t: tOff + .2, do: 'cheer', face: 'smile' }]);
// B, the narrator: watches Sam promise; at the assembly; walks up on stage, tugs, holds the wig, asks the viewer
act(B, [...hidden('home', [-1.6, 4.2], 160, t[5]), { t: t[5], do: 'idle', face: 'neutral', look: [2.2, 4, -1.6] },
  { t: t[8] - .02, do: 'place', set: 'school', at: [1, -4.2], yaw: 180 }, { t: t[8], do: 'idle', face: 'worried' }, { t: tStared, do: 'look', face: 'worried', look: [3, 4, -2.6], yaw: 120 },
  { t: t[10], do: 'idle', face: 'determined', yaw: 180 },
  { t: t[11], do: 'walk', path: [[2, -7.8], [2, -10.2], [1.35, -12.5]], speed: 4.6, face: 'determined', endYaw: -90 },
  { t: tTug - .05, do: 'tug', face: 'determined', yaw: -90 }, { t: tOff + .05, do: 'cheer', face: 'smile', yaw: -90 },
  { t: t[14] - .02, do: 'place', set: 'school', at: [1.6, -11.8], yaw: 0 }, { t: t[14], do: 'hold', face: 'smile' }]);
act(kidB, [...hidden('school', [3.0, -4.8], 180, t[4]), { t: t[4], do: 'cheer', face: 'smile' }, { t: t[5], do: 'idle', face: 'smile' },
  { t: t[8] - .02, do: 'place', set: 'school', at: [-5.4, -2.6], yaw: 180 }, { t: t[8], do: 'idle', face: 'neutral' }, { t: tStared, do: 'look', face: 'neutral', look: [3, 4, -2.6], yaw: 95 },
  { t: t[11], do: 'idle', face: 'neutral', yaw: 180 }, { t: tOff + .2, do: 'point', face: 'smile', yaw: 180 }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, ...o });
const homeL = [{ at: [0, 9.5, 0], i: 40, r: 22, color: '#fff1dc' }], tvL = { at: [0, 4.6, 6.6], i: 22, r: 10, color: '#9cc8ff' };
// L0 hook: the kid points, the dad shrugs; his hair turns green
S(0, 'street', { pos: [1.4, 4.6, -3], look: [.8, 3.6, 8.7], pos2: [1.2, 4.4, -1.6], fov: 42 }, { ext: 26, tag: 'hook: a kid and her dad' });
S(T('promise'), 'street', { on: 'dad', at: 'chest', size: 'medium', side: 0, move: 'push', amt: .08 }, { tag: 'he shrugs: promise broken' });
S(tGreen - .25, 'street', { on: 'dad', at: 'head', size: 'close', side: 0, move: 'push', amt: .06 }, { tag: 'his hair turns green' });
// L1 the phone rings, she keeps playing; boom, green at breakfast
S(t[1], 'home', { pos: [3.6, 4.6, 6.4], look: [-1.4, 2.8, 1.8], pos2: [3.3, 4.5, 6], fov: 52 }, { ext: 22, lights: homeL, tag: 'grandma calls, she ignores it' });
S(tBoom - .15, 'home', { pos: [5, 4.4, 3.6], look: [5, 3.6, -5.2], pos2: [5, 4.3, 3], fov: 40 }, { ext: 22, lights: homeL, tag: 'green at breakfast' });
// L2 Ava, green since kindergarten
S(t[2], 'street', { on: 'ava', at: 'head', size: 'medium', side: 0, move: 'push', amt: .08 }, { tag: 'Ava waves' });
// L3 Principal Stone and his perfect brown hair
S(t[3], 'school', { fit: ['stone', poolSoon, schoolSign], yaw: 0, height: 1.2, lookY: -1.6, fov: 44, move: 'push' }, { ext: 30, tag: 'the principal on the stage' });
S(T('perfect'), 'school', { on: 'stone', at: 'head', size: 'close', side: 45, move: 'push', amt: .08 }, { tag: 'perfect hair, a shine' });
// L4 he promised a giant swimming pool
S(t[4], 'school', { fit: ['stone', poolSoon, 'kidA', 'kidB'], yaw: 18, height: 5.5, fov: 46, move: 'push' }, { ext: 30, tag: 'POOL SOON, the kids cheer' });
// L5 Sam promises; the dog waits; video games instead
S(t[5], 'home', { pos: [3.4, 4.6, 5.4], look: [2, 3.6, -1.4], pos2: [3.3, 4.5, 4.8], fov: 46 }, { ext: 22, lights: homeL, tag: 'Sam promises (B listens)' });
S(T('dog'), 'home', { pos: [4, 3.6, 7.6], look: [-1.2, 1.8, 3.8], pos2: [3.6, 3.4, 7.2], fov: 46 }, { ext: 22, lights: homeL, tag: 'the dog with its leash' });
S(tPlayed, 'home', { pos: [3, 4.8, 6.6], look: [0, 3, 1.5], pos2: [2.7, 4.7, 6.1], fov: 44 }, { ext: 22, lights: [{ ...homeL[0], i: 14 }, tvL], tag: 'video games, the dog waits' });
// L6 the next morning he wakes up green as a pickle
S(t[6], 'home', { pos: [-3.6, 5.2, 3.2], look: [-6, 3.4, -5.4], pos2: [-3.8, 5, 2.4], fov: 44 }, { ext: 22, lights: homeL, tag: 'Sam wakes up green' });
S(T('pickle'), 'home', { pos: [3, 5, -2], look: [-4.5, 4, -6.2], pos2: [2.4, 4.9, -2.4], fov: 46 }, { ext: 22, lights: homeL, tag: 'green as the pickle' });
// L7 the cap, the wind
S(t[7], 'street', { on: 'sam', at: 'waist', size: 'full', side: 30, move: 'track' }, { tag: 'Sam hides under a cap' });
S(tBlew - .3, 'street', { pos: [sx + 5.5, 5.4, 4.2], look: [sx + .6, 5.6, 8.6], pos2: [sx + 5.5, 6.2, 4.6], look2: [sx + 2, 7.6, 8.2], fov: 50 }, { ext: 26, tag: 'the wind takes the cap' });
// L8 the assembly: Stone points at Sam
S(t[8], 'school', { fit: ['stone', 'sam', poolSoon], yaw: 6, height: 4, fov: 46, move: 'push' }, { ext: 30, tag: 'assembly: Stone points at Sam' });
S(T('promises'), 'school', { on: 'stone', at: 'head', size: 'close', side: 45, move: 'push', amt: .08 }, { tag: 'promises matter' });
S(T('Sam', 2), 'school', { on: 'sam', at: 'head', size: 'close', side: 0, move: 'push', amt: .08 }, { tag: 'Sam on the spot' });
// L9 everybody stared (from behind Sam)
S(tStared, 'school', { pos: [8, 5.2, -6.5], look: [-1.1, 4, -2.4], pos2: [7.6, 5.1, -6.3], fov: 58 }, { ext: 26, tag: 'everybody stares at Sam' });
// L10 B remembers the puddle behind the gym
S(t[10], 'school', { on: 'B', at: 'head', size: 'close', side: 0, move: 'push', amt: .08 }, { tag: 'B knows' });
S(T('puddle'), 'school', { fit: [puddle, poolSign, gymSign], yaw: 4, height: 1, fov: 50, move: 'push' }, { look: 'sunset', grade: 'warm', ext: 26, tag: 'the pool is a puddle' });
// L11 B walks up on stage and tugs the perfect hair
S(t[11], 'school', { pos: [7.5, 4.6, -8.5], look: [1.2, 3.6, -10.4], fov: 56 }, { ext: 26, tag: 'B walks up on stage' });
S(tTug, 'school', { pos: [1.0, 9.8, -4.2], look: [1.0, 5.2, -12.5], pos2: [1.0, 9.5, -4.8], fov: 46 }, { ext: 22, tag: 'the tug' });
// L12 it came right off
S(tOff - .1, 'school', { pos: [.8, 9.4, -5.0], look: [.8, 5.4, -12.5], pos2: [.8, 9.2, -5.5], fov: 44 }, { ext: 22, tag: 'the wig comes off, green underneath' });
// L13 the greenest man in town; everyone points
S(t[13], 'school', { on: 'stone', at: 'head', size: 'close', side: 45, move: 'push', amt: .08 }, { tag: 'the greenest man' });
S(T('town', 2), 'school', { fit: ['stone', 'B', poolSoon], yaw: 18, height: 6.5, fov: 46, move: 'push' }, { ext: 30, tag: 'everyone points and laughs' });
// L14 the question; B holds up the wig
S(t[14], 'school', { pos: [.9, 9.2, -3.6], look: [.9, 4.8, -11.8], pos2: [.9, 8.9, -4.3], fov: 44 }, { tag: 'B with the wig asks the viewer' });
