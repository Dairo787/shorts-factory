// midnight-bread: "In this town, if you skip a meal, you turn invisible until you eat."
// An original BloxTown twist story (owner format 2026-12-20). Hero: B (yellow top). Invisible = hidden actor; the things an
// invisible person holds (pencil, popcorn, the loaf) move by themselves with move().
const { THREE, at, lineStart, place, sets, street, shop, room, person, act, shot, box, cyl, sph, plastic, canvasTex, move, flash } = window.BT;

const T = (w, n = 1) => at(w, n);
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
const loaf = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  box(g, plastic('#c8893f'), 0, 0, 0, 1.6, .7, .8); box(g, plastic('#e0a85a'), 0, .3, 0, 1.4, .25, .7); return g; };

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const nora = person('nora', { skin: 'light', shirt: '#7a4fb8', shirtStyle: 'hoodie', pants: '#2f3a52', hair: 'long', hairColor: '#1d1a1a', scale: .88 });
const plum = person('plum', { skin: 'tan', shirt: '#e8a0b8', shirtStyle: 'apron', shirt2: '#ffffff', pants: '#5a4a62', hair: 'bun', hairColor: '#9a9a9a', glasses: true });
const mayor = person('mayor', { skin: 'light', shirt: '#5aa0e8', shirtStyle: 'stripes', shirt2: '#f7f4ee', pants: '#5aa0e8', shoes: '#c9a03f', hair: 'rim', hairColor: '#8a8a8a' });
const kidA = person('kidA', { skin: 'brown', shirt: '#8bc34a', shirtStyle: 'tee', pants: '#3d5f8f', hair: 'curly', hairColor: '#1d1a1a', scale: .8 });
const kidB = person('kidB', { skin: 'light', shirt: '#f08a3a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3a3a44', hair: 'short', hairColor: '#c9862f', scale: .8 });
const teacher = person('teacher', { skin: 'dark', shirt: '#4f7a4a', shirtStyle: 'cardigan', shirt2: '#f7f4ee', pants: '#3a3a44', hair: 'short', hairColor: '#1d1a1a', glasses: true });
const man = person('man', { skin: 'tan', shirt: '#b8574a', shirtStyle: 'tee', pants: '#2f3a52', hair: 'cap', hairColor: '#3d5f8f' });

// ------------------------------------------------------------ sets
place('town');   // Main Street: the bakery and the movie theatre
street('town', { len: 280, houses: [{ x: -26, side: 1 }, { x: 26, side: 1 }, { x: 50, side: 1 }, { x: -12, side: -1 }, { x: 14, side: -1 }], lamps: [-14, 14, { x: 2, side: -1 }], trees: [-40, 40] });
shop('town', 0, 22, 1, { sign: 'BAKERY', color: '#e8c3c3', awning: '#d8343a' });
shop('town', 36, -22, -1, { sign: 'MOVIES', color: '#3d3f6a', awning: '#c9a03f' });
const popcorn = new THREE.Group(); sets.town.add(popcorn);
box(popcorn, plastic('#d8343a'), 0, 0, 0, .9, 1.2, .9); for (let i = 0; i < 6; i++) sph(popcorn, plastic('#fff4d0'), (i % 3 - 1) * .28, .7 + (i > 2 ? .2 : 0), (i % 2 - .5) * .3, .22);
const sandwich = new THREE.Group(); sets.town.add(sandwich);
box(sandwich, plastic('#e8c48a'), 0, 0, 0, 1, .16, .7); box(sandwich, plastic('#6ab04c'), 0, .12, 0, 1.05, .08, .75); box(sandwich, plastic('#e8c48a'), 0, .24, 0, 1, .16, .7);
const handLoaf = loaf(sets.town, 0, -20, 0);
place('school');   // the classroom: the empty desk
room('school', { w: 24, d: 18, h: 11, wall: '#f0e6c8', curtain: '#3d5f8f', rug: '#c9a03f' });
for (const [x, z] of [[-5, 0], [0, 0], [5, 0], [-5, 4], [0, 4], [5, 4]]) { box(sets.school, plastic('#c8a070'), x, 2.2, z, 3.4, .25, 2.2); for (const s of [-1, 1]) box(sets.school, plastic('#5a4a3a'), x + s * 1.4, 1.05, z, .25, 2.1, 1.8); }
box(sets.school, plastic('#2f4a3a'), 0, 6, -8.6, 12, 4, .2);   // chalkboard
const pencil = new THREE.Group(); sets.school.add(pencil); box(pencil, plastic('#f2c230'), 0, 0, 0, .14, .14, 1.4); box(pencil, plastic('#e8a0b8'), 0, 0, .75, .15, .15, .15);
place('bakery');   // inside the bakery: shelves of bread, the counter
room('bakery', { w: 24, d: 18, h: 11, wall: '#f4e2d0', floor: '#b07a4a', curtain: '#d8343a', rug: '#d8343a' });
const bk = sets.bakery;
for (const s of [-1, 1]) { box(bk, plastic('#8a5a3a'), s * 8, 4.5, -8, 6, 9, 1.4); for (const y of [2.5, 5, 7.5]) box(bk, plastic('#a8743f'), s * 8, y, -7.4, 6.2, .25, 1.6); }
const full = new THREE.Group(); bk.add(full);
for (const s of [-1, 1]) for (const y of [2.5, 5, 7.5]) for (const k of [-1.9, 0, 1.9]) loaf(full, s * 8 + k, y + .5, -7.3);
const counterM = plastic('#c99a6a'); box(bk, counterM, 0, 1.6, -1.5, 14, 3.2, 2.2); box(bk, plastic('#f7f4ee'), 0, 3.3, -1.5, 14.4, .25, 2.5);
const shelfLoaf = loaf(bk, 0, -20, 0);   // the loaf that floats at midnight
const salad = new THREE.Group(); bk.add(salad);
cyl(salad, plastic('#f7f4ee'), 0, 0, 0, 1, .5, { r2: 1.3, seg: 24 }); for (let i = 0; i < 7; i++) sph(salad, plastic(i % 3 ? '#5fb84a' : '#d8343a'), Math.cos(i) * .6, .4, Math.sin(i * 1.3) * .6, .32);

// ------------------------------------------------------------ timing
const t = Array.from({ length: 15 }, (_, i) => lineStart(i));
const tMid = T('midnight'), tFloat = T('floated'), tGrab = T('grabbed'), tBack = T('back'), tGone = T('gone', 2), tStood = T('stood');
flash(T('invisible')); flash(tStood);

// ------------------------------------------------------------ props over time
full.visible = true;
move(full, [[0, 0, 0, 0], [t[3] - .02, 0, 0, 0, false], [t[7] - .02, 0, 0, 0], [tMid + .02, 0, 0, 0]]);   // gone in the mornings; full again at night
move(pencil, [[t[1] - .02, 0, 2.45, 0], [T('teacher') - .02, .2, 2.9, -.2], [T('teacher') + .5, -.3, 2.5, .3], [T('marks') + .1, .2, 2.9, -.2], [t[2], 0, -9, 0, false]], .4);
move(popcorn, [[T('movies') - .02, 30, 3.2, -11], [T('movies') + .3, 32, 3.6, -13.5], [T('movies') + .9, 34, 3.2, -15.5], [t[6], 0, -9, 0, false]], .5);
move(sandwich, [[t[6] - .02, -1.2, 3.1, 9.6], [t[7], 0, -9, 0, false]]);
move(handLoaf, [[t[2] - .02, 1, 3.4, 13.4], [T('bread') + .2, 1.4, 3.0, 12], [T('kid') - .1, 2.6, 2.8, 10.8], [t[3], 0, -9, 0, false]], .5);
move(shelfLoaf, [[tFloat - .02, -8, 3.0, -7.3], [tFloat + .1, -7, 4.6, -5.6], [T('itself') + .1, -4.6, 4.8, -4.8], [tGrab, -2.8, 4.6, -4.4], [tBack, -2.4, 4.6, -4.4], [tBack + .35, -3.6, 4.7, -4.5],
  [tBack + .7, -2.6, 4.6, -4.4], [tGone - .1, -3.6, 4.6, -4.6, false]], .3);
move(salad, [[t[13] - .02, .5, 3.65, -1.5]]);

// ------------------------------------------------------------ action
// L0 hook: a kid skips a meal and vanishes
act(kidA, [{ t: 0, do: 'place', set: 'town', at: [-6, 8.5], yaw: 30 }, { t: 0, do: 'shrug', face: 'neutral' }, { t: T('invisible') - .02, do: 'idle', hidden: true },
  { t: T('eat') + .05, do: 'place', set: 'town', at: [-6, 8.5], yaw: 30 }, { t: T('eat') + .05, do: 'cheer', face: 'smile' },
  { t: t[5] - .02, do: 'place', set: 'town', at: [-5, 7], yaw: 30 }, { t: t[5], do: 'point', face: 'determined', yaw: 60 }, { t: t[7] - .02, do: 'idle', hidden: true }]);
// L1 the teacher marks an empty desk absent; a pencil writes by itself
act(teacher, [...hidden('school', [7.5, -5], -60, t[1]), { t: t[1], do: 'point', face: 'neutral' }, { t: T('marks'), do: 'talk', face: 'worried' }]);
// L2-L4 Missus Plum: free bread; empty shelves two mornings in a row
act(plum, [...hidden('town', [0, 13.6], 180, t[2]), { t: t[2], do: 'reach', face: 'smile' },
  { t: t[3] - .02, do: 'place', set: 'bakery', at: [0, -4.4], yaw: 0 }, { t: t[3], do: 'idle', face: 'worried', yaw: 140 }, { t: t[3] + .4, do: 'shrug', face: 'worried', yaw: 0 },
  { t: t[4], do: 'sad', face: 'sad', yaw: 0 },
  { t: t[5] - .02, do: 'place', set: 'town', at: [1, 13.6], yaw: 180 }, { t: t[5], do: 'point', face: 'determined', yaw: 200 }, { t: t[7] - .02, do: 'idle', hidden: true },
  { t: t[13] - .02, do: 'place', set: 'bakery', at: [2, -4.4], yaw: 0 }, { t: t[13], do: 'reach', face: 'smile', yaw: -20 }]);
act(kidB, [...hidden('town', [3.2, 10.6], -120, t[2]), { t: t[2], do: 'reach', face: 'smile' }, { t: T('kid') + .1, do: 'cheer', face: 'smile' },
  { t: t[5] - .02, do: 'place', set: 'town', at: [5, 7.4], yaw: -30 }, { t: t[5], do: 'point', face: 'determined', yaw: -60 }, { t: t[7] - .02, do: 'idle', hidden: true }]);
act(man, [...hidden('town', [4, 7.4], -40, t[5]), { t: t[5], do: 'point', face: 'determined', yaw: -40 }, { t: t[7] - .02, do: 'idle', hidden: true }]);
// Nora: blamed, eating a sandwich next to B; the night behind the counter; she grabs the loaf
act(nora, [...hidden('town', [-1.6, 11], 180, t[5]), { t: t[5], do: 'shrug', face: 'worried' }, { t: T('movies') - .02, do: 'idle', hidden: true },
  { t: t[6] - .02, do: 'place', set: 'town', at: [-1.6, 11], yaw: 180 }, { t: t[6], do: 'reach', face: 'smile' },
  { t: t[7] - .02, do: 'place', set: 'bakery', at: [-1.4, -4.4], yaw: 120 }, { t: t[7], do: 'sit', drop: 1.6, face: 'worried' },
  { t: tFloat + .1, do: 'stand', face: 'worried', look: [-6, 4.5, -5], yaw: -90 },
  { t: tGrab - .15, do: 'reach', face: 'determined', yaw: -90 }, { t: tGone, do: 'idle', face: 'worried', yaw: -90 },
  { t: t[13] - .02, do: 'place', set: 'bakery', at: [-4, 3], yaw: 160 }, { t: t[13], do: 'idle', face: 'smile' }]);
act(B, [...hidden('town', [.4, 11.3], 180, t[6]), { t: t[6], do: 'idle', face: 'neutral', look: [-1.6, 4, 11] },
  { t: t[7] - .02, do: 'place', set: 'bakery', at: [.8, -4.4], yaw: 120 }, { t: t[7], do: 'sit', drop: 1.6, face: 'determined' },
  { t: tFloat + .1, do: 'stand', face: 'worried', look: [-6, 4.5, -5], yaw: -90 },
  { t: tStood, do: 'idle', face: 'worried', yaw: -90, look: [-4.6, 4.5, -4.8] },
  { t: t[13] - .02, do: 'place', set: 'bakery', at: [-1.8, 3.6], yaw: 170 }, { t: t[13], do: 'idle', face: 'smile' },
  { t: t[14] - .02, do: 'place', set: 'town', at: [0, 8], yaw: 0 }, { t: t[14], do: 'idle', face: 'smile' }, { t: T('invisible', 3) + .15, do: 'idle', hidden: true }]);
// the mayor appears in his pajamas; a salad every morning
act(mayor, [...hidden('bakery', [-4.6, -4.8], 90, tStood), { t: tStood, do: 'idle', face: 'worried' }, { t: t[11], do: 'shrug', face: 'worried' },
  { t: t[12], do: 'sad', face: 'sad' },
  { t: t[13] - .02, do: 'place', set: 'bakery', at: [.5, 1.2], yaw: 180 }, { t: t[13], do: 'idle', face: 'smile' }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, look, cam, o = {}) => shot({ t: time, set, look, cam, ...o });
const inside = [{ at: [0, 9, 0], i: 30, r: 22 }], night = [{ at: [-6, 7, -4], i: 14, r: 14, color: '#9cb8ff' }, { at: [2, 6, -6.5], i: 22, r: 14, color: '#9cb8ff' }];
// L0 hook
S(0, 'town', 'morning', { on: 'kidA', at: 'chest', size: 'full', side: 20, move: 'push', amt: .08 }, { tag: 'hook: a kid on Main Street' });
S(T('skip'), 'town', 'morning', { on: 'kidA', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { tag: 'skips a meal' });
S(T('invisible'), 'town', 'morning', { on: [-6, 3, 8.5], size: 'full', side: 20, move: 'static' }, { tag: 'gone: empty pavement' });
// L1 the classroom
S(t[1], 'school', 'morning', { pos: [0, 8, 8], look: [0, 2, -3], pos2: [0, 7.6, 7.2], fov: 48 }, { lights: inside, tag: 'classroom' });
S(T('teacher'), 'school', 'morning', { pos: [2.4, 3.6, 3], look: [0, 2.4, 0], pos2: [2, 3.4, 2.4], fov: 38 }, { lights: inside, tag: 'the pencil writes by itself' });
S(T('marks'), 'school', 'morning', { on: 'teacher', at: 'head', size: 'close', side: 20, move: 'push', amt: .1 }, { lights: inside, tag: 'marked absent' });
// L2 the bakery and Missus Plum
S(t[2], 'town', 'morning', { pos: [4, 7, -2], look: [0, 6, 18], pos2: [3.6, 6.6, -.5], fov: 44 }, { tag: 'BAKERY' });
S(T('free'), 'town', 'morning', { pos: [-5, 4.6, 5], look: [1.5, 3.8, 12], pos2: [-4.6, 4.6, 5.6], fov: 40 }, { tag: 'free bread to a kid' });
// L3-L4 empty shelves
S(t[3], 'bakery', 'morning', { pos: [3, 5.6, 7], look: [-3, 4.6, -7], pos2: [2.6, 5.6, 6], fov: 46 }, { lights: inside, tag: 'shelves empty' });
S(T('gone'), 'bakery', 'morning', { on: 'plum', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { lights: inside, tag: 'Plum shocked' });
S(t[4], 'bakery', 'morning', { pos: [0, 7, 7.5], look: [0, 3.5, -5], pos2: [0, 6.6, 6.5], fov: 48 }, { lights: inside, tag: 'again' });
// L5 everyone blames Nora; the movies
S(t[5], 'town', 'morning', { pos: [-6, 5, 3], look: [-1, 4, 10.5], pos2: [-5.6, 5, 3.6], fov: 44 }, { tag: 'everyone points at Nora' });
S(T('Nora'), 'town', 'morning', { on: 'nora', at: 'head', size: 'close', side: -10, move: 'push', amt: .1 }, { tag: 'Nora' });
S(T('movies'), 'town', 'night', { pos: [28, 5, -2], look: [34, 4.6, -16], pos2: [28.6, 5, -3], fov: 44 }, { tag: 'popcorn walks into the movies by itself' });
// L6 but Nora was right here
S(t[6], 'town', 'morning', { pos: [-.6, 4.4, 4.8], look: [-.6, 3.8, 11], pos2: [-.6, 4.4, 5.6], fov: 40 }, { tag: 'Nora next to B, sandwich' });
// L7 the night watch
S(t[7], 'town', 'night', { pos: [3, 6, -4], look: [0, 6, 18], pos2: [2.6, 6.2, -2], fov: 44 }, { tag: 'bakery at night' });
S(T('counter'), 'bakery', 'night', { pos: [4, 4.2, -7], look: [-1, 2.2, -4.4], pos2: [3.6, 4.2, -6.8], fov: 44 }, { lights: night, tag: 'hiding behind the counter' });
// L8 midnight: the loaf floats
S(tMid, 'town', 'night', { pos: [0, 12, -10], look: [0, 8, 20], pos2: [0, 13, -12], fov: 46 }, { tag: 'midnight' });
S(tFloat, 'bakery', 'night', { pos: [3.5, 4.8, -7.6], look: [-2.4, 3.9, -4.6], pos2: [3.2, 4.8, -7.4], fov: 42 }, { lights: night, tag: 'a loaf floats off the shelf' });
// L9 the tug of war
S(t[9], 'bakery', 'night', { pos: [2, 5, -7.2], look: [-3, 4.4, -4.4], pos2: [1.6, 5, -7], fov: 38 }, { lights: night, tag: 'Nora grabs it' });
S(tBack, 'bakery', 'night', { pos: [-1.2, 5.4, -7.4], look: [-3, 4.6, -4.4], pos2: [-1.3, 5.4, -7.2], fov: 34 }, { lights: night, tag: 'something grabs it back' });
// L10 the mayor in his pajamas
S(t[10], 'bakery', 'night', { pos: [3.5, 4.8, -7.6], look: [-2.4, 3.9, -4.6], pos2: [3.2, 4.8, -7.4], fov: 42 }, { lights: night, tag: 'the bread is gone' });
S(tStood, 'bakery', 'night', { pos: [-1, 5, -1], look: [-4.6, 4.4, -4.8], pos2: [-1.3, 5, -1.4], fov: 38 }, { lights: night, flash: true, tag: 'Mayor Bloom in pajamas' });
S(T('pajamas'), 'bakery', 'night', { pos: [-3.2, 5, -2.2], look: [-4.6, 4.6, -4.8], pos2: [-3.3, 5, -2.5], fov: 30 }, { lights: night, tag: 'the mayor caught' });
// L11-L12 the secret diet
S(t[11], 'bakery', 'night', { pos: [3.5, 4.8, -7.6], look: [-2.4, 3.9, -4.6], pos2: [3.2, 4.8, -7.4], fov: 42 }, { lights: night, tag: 'B and Nora face the mayor' });
S(t[12], 'bakery', 'night', { pos: [-2.8, 5, -2.4], look: [-4.6, 4.6, -4.8], pos2: [-3, 5, -2.7], fov: 32 }, { lights: night, tag: 'so hungry' });
// L13 a salad every morning
S(t[13], 'bakery', 'morning', { pos: [6, 5, 3], look: [0, 4, -.5], pos2: [5.5, 5, 2.6], fov: 44 }, { lights: inside, tag: 'the mayor gets a salad' });
S(T('salad'), 'bakery', 'morning', { pos: [4, 6, 3], look: [.5, 3.8, -1.5], pos2: [3.7, 5.8, 2.6], fov: 40 }, { lights: inside, tag: 'the salad' });
// L14 the question; B vanishes on "invisible"
S(t[14], 'town', 'morning', { on: 'B', at: 'head', size: 'close', side: 0, move: 'push', amt: .1 }, { tag: 'B asks the viewer, then vanishes' });
