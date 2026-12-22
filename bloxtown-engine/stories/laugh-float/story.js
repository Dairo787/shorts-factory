// laugh-float: "In this town, every time you laugh, you float one foot into the air."
// An original BloxTown twist story (owner format 2026-12-20: hook, setup, development, twist, ending). Hero: B (yellow top).
// v2 (owner 2026-12-21: "each clip must clearly show what's going on"): every line is acted in frame, full bodies when
// something happens to the body, bright day light, contact shadows that stay on the ground when someone floats.
// Faces stay closed-mouthed (owner rule): the 'laugh' face is a big closed smile, the 'laugh' pose shakes with hands on the belly.
const { THREE, at, lineStart, place, sets, street, room, tree, person, act, door, shot, flash, box, cyl, sph, plastic, canvasTex, move } = window.BT;

const T = (w, n = 1) => at(w, n);
const L2W = (h, lx, ly, lz) => { const [x, z] = h.toSet(lx, lz); return [x, ly, z]; };
const doorStep = (h, lz) => { const [x, , z] = L2W(h, 2.6, 0, lz); return [x, z]; };
function sign(set, text, x, y, z, w, h, o = {}) {   // a painted board on a post (in-world exposition)
  const m = plastic('#ffffff', { map: canvasTex(512, 256, (c, W, H) => { c.fillStyle = o.bg || '#fff6e0'; c.fillRect(0, 0, W, H); c.strokeStyle = o.ink || '#b8322a'; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
    c.fillStyle = o.ink || '#b8322a'; c.font = `700 ${o.size || 96}px Poppins, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ls = text.split('\n'); ls.forEach((l, i) => c.fillText(l, W / 2, H / 2 + 4 + (i - (ls.length - 1) / 2) * (o.size || 96) * 1.05)); }, { scale: 2 }) });
  const g = new THREE.Group(); g.position.set(x, 0, z); sets[set].add(g);
  box(g, plastic('#7a5a3a'), 0, y / 2, 0, .4, y, .4); const b = box(g, m, 0, y + h / 2, .25, w, h, .25); b.userData.sign = text; g.userData.board = b; return g;
}

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const leo = person('leo', { skin: 'light', shirt: '#e8553f', shirtStyle: 'hoodie', pants: '#2f5a8f', shoes: '#6b4a2a', hair: 'curly', hairColor: '#e0902f', scale: .88 });
const crumb = person('crumb', { skin: 'light', shirt: '#7c8496', shirtStyle: 'cardigan', shirt2: '#e9e1d0', pants: '#5a5a66', shoes: '#4a3a2a', hair: 'rim', hairColor: '#e2e2e2', glasses: true });
const kidA = person('kidA', { skin: 'brown', shirt: '#ff7eb6', shirtStyle: 'tee', pants: '#5aa0e8', shoes: '#f4f1ea', hair: 'bun', hairColor: '#3a2418', scale: .8 });
const kidB = person('kidB', { skin: 'tan', shirt: '#8bc34a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'short', hairColor: '#4a2f1d', scale: .8 });

// Leo's heavy boots: worn on his legs, then left on the grass when he floats away
const bootM = plastic('#5a3a22', { rough: .8 }), soleM = plastic('#2e2a28', { rough: .9 }), buckle = plastic('#d9b24a', { rough: .3 });
const worn = [leo.legR.k, leo.legL.k].map((k) => { const g = new THREE.Group(); k.add(g); box(g, bootM, 0, -.76, .12, 1.32, .66, 1.6); box(g, soleM, 0, -1.08, .16, 1.42, .2, 1.72); box(g, buckle, 0, -.62, .93, .5, .22, .05); return g; });
// his sandwich, held in his right hand until the duck takes it
const sandwichAt = (g) => { box(g, plastic('#e8c48a'), 0, 0, 0, 1.2, .2, .9); box(g, plastic('#6ab04c'), 0, .15, 0, 1.28, .1, .96); box(g, plastic('#d8343a'), 0, .23, 0, 1.2, .08, .9); box(g, plastic('#e8c48a'), 0, .34, 0, 1.2, .2, .9); return g; };
const inHand = sandwichAt(new THREE.Group()); inHand.position.set(0, -1.1, .45); leo.armR.k.add(inHand);

// ------------------------------------------------------------ sets
place('town');   // our street: Mister Crumb's house (north side), the park with the clock tower across the road (south side)
const [hC] = street('town', { len: 300, houses: [{ x: 0, side: 1, id: 'C', color: '#d8cfc0', door: '#4a3a2a' }, { x: 24, side: 1, color: '#bfe0b2' }, { x: -24, side: 1, color: '#f2c7c0' },
  { x: 48, side: 1 }, { x: -48, side: 1 }, { x: 30, side: -1 }, { x: 54, side: -1 }], lamps: [-36, 12, { x: -12, side: -1 }],
  trees: [12, -12, { x: -18, side: -1 }, { x: -34, side: -1 }, { x: -44, side: -1 }, { x: -8, side: -1 }] });
const town = sets.town;
// the clock tower at the back of the park
{ const g = new THREE.Group(); g.position.set(-28, 0, -26); town.add(g);
  box(g, plastic('#d9b48a'), 0, 17, 0, 7, 34, 7); box(g, plastic('#a8503c'), 0, 35.5, 0, 8.4, 3, 8.4); box(g, plastic('#a8503c'), 0, 38.5, 0, 5, 3, 5);
  const face = cyl(g, plastic('#fff8e8', { emissive: '#fff2c8', ei: .25 }), 0, 29, 3.6, 2.6, .3, { seg: 40 }); face.rotation.x = Math.PI / 2;
  box(g, plastic('#2a2a2e'), 0, 29.8, 3.85, .25, 1.8, .1); box(g, plastic('#2a2a2e'), .6, 29, 3.85, 1.4, .25, .1); }
// Crumb's NO JOKES sign, his rose bush, his doormat; the JOKES WELCOME sign of the ending
const [cx, cz] = doorStep(hC, 1.6);
const noJokes = sign('town', 'NO JOKES', cx + 6, 3.2, 12.5, 5.2, 2.6);
const welcome = sign('town', 'JOKES\nWELCOME', .4, 5.6, 16.5, 5.2, 2.6, { size: 84, ink: '#2f8a4a', bg: '#f4fff0' });
const bushAt = [cx - 5, 13.2], bush = new THREE.Group(); town.add(bush); bush.position.set(bushAt[0], 0, bushAt[1]);
sph(bush, plastic('#3f8a33'), 0, 2.6, 0, 2.3); sph(bush, plastic('#4a9a3a'), 1.2, 1.9, .6, 1.5); sph(bush, plastic('#4a9a3a'), -1.3, 1.8, -.4, 1.5);
for (let i = 0; i < 12; i++) sph(bush, plastic('#e0283a'), Math.cos(i * 2.3) * 2.0, 2.4 + Math.sin(i * 1.7) * 1.4, Math.sin(i * 2.3) * 2.0, .42);
box(town, plastic('#8a5a3a'), cx, .56, cz - 1.6, 3, .1, 1.6, { cast: false });
// the boots left on the grass, the stolen sandwich, the duck (beak = its +z, so it walks along +x)
const leoAt = [-22, -13];
const boots = new THREE.Group(); boots.scale.setScalar(.88); town.add(boots);
for (const s of [-.5, .5]) { box(boots, bootM, s, .62, .12, 1.32, 1.0, 1.6); box(boots, soleM, s, .1, .16, 1.42, .2, 1.72); box(boots, buckle, s, .9, .93, .5, .22, .05); }
const stolen = sandwichAt(new THREE.Group()); town.add(stolen);
const duck = new THREE.Group(); duck.scale.setScalar(1.4); town.add(duck); duck.rotation.y = Math.PI / 2;
{ const wM = plastic('#f7f4ee'), oM = plastic('#f0a020'), kM = plastic('#1a1a1a');
  box(duck, wM, 0, .9, 0, 1.3, .9, 1.8); box(duck, wM, 0, 1.2, -.85, .9, .5, .4); box(duck, wM, 0, 1.75, .7, .8, .8, .8); box(duck, oM, 0, 1.6, 1.3, .5, .22, .5);
  box(duck, kM, .41, 1.9, .9, .05, .16, .16); box(duck, kM, -.41, 1.9, .9, .05, .16, .16); for (const s of [-.3, .3]) box(duck, oM, s, .22, .1, .3, .44, .5); }
place('room');   // a living room: the ceiling gag
room('room', { w: 22, d: 18, h: 11, wall: '#dbe8f4', curtain: '#3d5f8f', rug: '#e8b04a' });

// ------------------------------------------------------------ timing
const t = Array.from({ length: 15 }, (_, i) => lineStart(i));
const tBoom = T('boom'), tOff = T('off'), tWent = T('went'), tTree = T('trees'), tTower = T('tower'), tShot = T('shot'), tGrab = T('grabbed'), tBrought = T('brought');
const tStole = T('stole'), tTrip = T('tripped'), tMat = T('doormat'), tLand = T('landed'), tCrumbLaugh = T('laughed', 3);
flash(tBoom); flash(tShot);

// ------------------------------------------------------------ props over time
move(boots, [[tOff, leoAt[0], 0, leoAt[1]]]);
for (const g of worn) move(g, [[0, 0, 0, 0], [tOff, 0, 0, 0, false]]);
move(inHand, [[0, 0, -1.1, .45, false], [t[4] - .02, 0, -1.1, .45], [tStole - .25, 0, -1.1, .45, false]]);   // only at lunch
const dz = leoAt[1] + 1.4;   // the duck's lane, just in front of Leo
move(duck, [[t[4] - .02, -36, 0, dz], [T('duck') - .3, -27.5, 0, dz], [tStole - .25, -25, 1.5, dz], [T('sandwich'), -20, 0, dz], [t[5] - .05, -6, 0, dz], [t[5], 0, -20, 0, false]], .45);
move(stolen, [[tStole - .25, -23.2, 3.7, dz], [T('sandwich'), -18.2, 2.2, dz], [t[5] - .05, -4.2, 2.2, dz], [t[5], 0, -20, 0, false]], .45);
move(noJokes, [[0, cx + 6, 0, 12.5], [t[13] - .02, 0, -20, 0, false]]);
move(welcome, [[t[13] - .02, .4, 0, 16.5]]);

// ------------------------------------------------------------ action
// L0 hook: a girl laughs at her friend's joke and lifts off the sidewalk; L1 a better joke sticks her to the ceiling
act(kidA, [{ t: 0, do: 'place', set: 'town', at: [8, 8.6], yaw: 200 }, { t: 0, do: 'idle', face: 'smile', look: [5.6, 4, 8.6] },
  { t: T('laugh') - .05, do: 'laugh', face: 'laugh' }, { t: T('float') - .05, do: 'laugh', face: 'laugh', lift: 1.4, rise: .5 },
  { t: t[1] - .02, do: 'place', set: 'room', at: [1, -1], yaw: -50 }, { t: t[1], do: 'idle', face: 'smile', look: [-1.4, 4, .6] },
  { t: tBoom - .05, do: 'laugh', face: 'laugh', lift: 6.4, rise: .3 },
  { t: t[7] - .02, do: 'place', set: 'town', at: [-24.6, -9.4], yaw: 175 }, { t: t[7], do: 'reachup', face: 'worried' },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-4.6, 12.2], yaw: 180 }, { t: t[13], do: 'laugh', face: 'laugh', lift: 1.1, rise: .4 }]);
act(kidB, [{ t: 0, do: 'place', set: 'town', at: [5.6, 8.6], yaw: 120 }, { t: 0, do: 'talk', face: 'smile' }, { t: T('laugh'), do: 'idle', face: 'smile', look: [8, 5, 8.6] },
  { t: t[1] - .02, do: 'place', set: 'room', at: [-1.4, .6], yaw: 120 }, { t: t[1], do: 'talk', face: 'smile' }, { t: tBoom + .1, do: 'gasp', face: 'worried', look: [1.5, 10, -1] },
  { t: t[7] - .02, do: 'place', set: 'town', at: [-19.8, -9.2], yaw: 185 }, { t: t[7], do: 'reachup', face: 'worried' },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-2.6, 11.6], yaw: 180 }, { t: t[13], do: 'laugh', face: 'laugh', lift: .8, rise: .4 }]);

// Leo: boots on the sidewalk; lunch in the park; the duck; laughs, the boots stay, he goes up and up; Crumb brings him down
act(leo, [{ t: 0, do: 'place', set: 'town', at: [-14, 8.6], yaw: 90, hidden: true }, { t: t[2] - .02, do: 'place', set: 'town', at: [-14, 8.6], yaw: 90 },
  { t: t[2], do: 'walk', path: [[-9, 8.6]], speed: 4, face: 'smile', endYaw: 160 }, { t: T('laughs') + .05, do: 'laugh', face: 'laugh', yaw: 160 },
  { t: T('boots') - .1, do: 'idle', face: 'smile', yaw: 160, lookDown: 25 },
  { t: t[4] - .02, do: 'place', set: 'town', at: leoAt, yaw: 0 }, { t: t[4], do: 'eat', face: 'smile' },
  { t: tStole - .1, do: 'gasp', face: 'worried', look: [-20, 2, dz] },
  { t: t[5], do: 'laugh', face: 'laugh' }, { t: tOff, do: 'laugh', face: 'laugh', lift: 1.8, rise: .45 },
  { t: tWent - .1, do: 'flail', face: 'worried', lift: 14, rise: 1.3 }, { t: tTower - .35, do: 'flail', face: 'worried', lift: 28, rise: 1.0 },
  { t: tGrab - .02, do: 'place', set: 'town', at: leoAt, yaw: 90 }, { t: tGrab, do: 'hug', face: 'smile', lift: 28 },
  { t: tBrought, do: 'hug', face: 'smile', lift: 0, rise: 1.4 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [1.3, 12], yaw: 180 }, { t: t[13], do: 'laugh', face: 'laugh', lift: 1.3, rise: .4 }]);

// Mister Crumb: stern on his porch; points at his sign; no blink; laughs at last, shoots up, grabs Leo, floats him down
const [px, pz] = doorStep(hC, 3.4);
act(crumb, [{ t: 0, do: 'place', set: 'town', at: [px, pz], yaw: 180, hidden: true }, { t: t[3] - .02, do: 'place', set: 'town', at: [px, pz], yaw: 180 },
  { t: t[3], do: 'idle', face: 'determined' }, { t: T('banned') - .1, do: 'point', face: 'determined', yaw: 136 },
  { t: t[8] - .02, do: 'place', set: 'town', at: [px, pz], yaw: 180 }, { t: t[8], do: 'idle', face: 'determined' },
  { t: t[9], do: 'idle', face: 'determined', noBlink: true }, { t: tTrip, do: 'idle', face: 'determined', look: [bushAt[0], 3, bushAt[1]] },
  { t: t[11] - .02, do: 'place', set: 'town', at: [px - 1.5, 15.6], yaw: 200 }, { t: tCrumbLaugh - .05, do: 'laugh', face: 'laugh' },   // out from under the porch roof
  { t: T('first', 2), do: 'laugh', face: 'laugh', lift: 1.6, rise: .5 },
  { t: tShot - .05, do: 'fly', face: 'determined', lift: 34, rise: .8 },
  { t: tGrab - .02, do: 'place', set: 'town', at: [leoAt[0] + 2.2, leoAt[1]], yaw: -90 }, { t: tGrab, do: 'hug', face: 'smile', lift: 28 },
  { t: tBrought, do: 'hug', face: 'smile', lift: 0, rise: 1.4 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-.6, 13.6], yaw: 180 }, { t: t[13], do: 'laugh', face: 'laugh', lift: 1.6, rise: .4 }]);

// B (the narrator): watches from the park, runs to Crumb, tells a joke, trips into the rose bush, asks the viewer
const fall = [bushAt[0] + 2.83, bushAt[1] + 1.7];   // 3.3 from the bush centre, facing it: the head lands in the roses
act(B, [{ t: 0, do: 'place', set: 'town', at: [-22.2, -8.4], yaw: 180, hidden: true }, { t: t[7] - .02, do: 'place', set: 'town', at: [-22.2, -8.4], yaw: 180 },
  { t: t[7], do: 'reachup', face: 'worried' },
  { t: t[8] - .02, do: 'place', set: 'town', at: [px - 9, 4], yaw: 50 }, { t: t[8], do: 'run', path: [[px, 12], [px, pz - 2.4]], speed: 11, face: 'determined', endYaw: 0 },
  { t: T('told') - .05, do: 'talk', face: 'hopeful', yaw: 0 }, { t: t[9], do: 'idle', face: 'hopeful', yaw: 0 },
  { t: tTrip - .05, do: 'walk', path: [fall], speed: 4.5, face: 'worried' },
  { t: tMat, do: 'fall', face: 'worried', tilt: 1.0, yaw: -121 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [3, 11.8], yaw: 180 }, { t: t[13], do: 'laugh', face: 'laugh', lift: 1.0, rise: .4 },
  { t: t[14] - .02, do: 'place', set: 'town', at: [1, 9.2], yaw: 180 }, { t: t[14], do: 'idle', face: 'smile' },
  { t: T('float', 2) - .05, do: 'laugh', face: 'laugh', lift: 2.2, rise: .6 }]);

door(hC, [[0, 0]]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, ...o });
const roomL = [{ at: [0, 9.5, 1], i: 40, r: 22, color: '#fff1dc' }];
// L0 hook: two kids on the sidewalk; she laughs; she rises, her shadow stays on the ground
S(0, 'town', { pos: [6.8, 4.4, -3], look: [6.8, 3.4, 8.6], pos2: [6.8, 4.1, -1.2], fov: 42 }, { ext: 30, tag: 'hook: two kids on the sidewalk' });
S(T('laugh'), 'town', { on: 'kidA', at: 'chest', size: 'medium', side: -15, move: 'push', amt: .08 }, { tag: 'she laughs' });
S(T('float'), 'town', { pos: [9.6, 1.4, 1.6], look: [8, 3.1, 8.6], pos2: [9.4, 1.3, 2.2], fov: 52 }, { tag: 'her feet leave the sidewalk' });
// L1 a joke indoors; boom: stuck on the ceiling
S(t[1], 'room', { pos: [0, 4.6, 8.6], look: [-.2, 3.4, 0], pos2: [0, 4.5, 7.8], fov: 50 }, { ext: 24, lights: roomL, tag: 'joke in the living room' });
S(tBoom, 'room', { pos: [.4, 1.6, 7], look: [1, 7.6, -1], pos2: [.4, 1.6, 6.4], fov: 58 }, { ext: 24, lights: roomL, tag: 'stuck on the ceiling' });
// L2 Leo, who laughs at everything, in heavy boots
S(t[2], 'town', { on: 'leo', at: 'waist', size: 'full', side: 40, move: 'track' }, { tag: 'Leo walks in his boots' });
S(T('laughs'), 'town', { on: 'leo', at: 'chest', size: 'medium', side: 0, move: 'push', amt: .08 }, { tag: 'Leo laughs, the boots hold him down' });
S(T('boots'), 'town', { pos: [-9.8, 1.6, 2.4], look: [-9, 2.3, 8.6], pos2: [-9.7, 1.5, 3.2], fov: 50 }, { tag: 'the heavy boots' });
// L3 grumpy Mister Crumb; his NO JOKES sign
S(t[3], 'town', { on: 'crumb', at: 'chest', size: 'medium', side: 0, move: 'push', amt: .1 }, { tag: 'Crumb frowns' });
S(T('banned'), 'town', { fit: [noJokes, 'crumb'], yaw: 192, height: .6, fov: 50, move: 'push' }, { tag: 'Crumb points at NO JOKES' });
// L4 lunch in the park; the duck jumps and takes the sandwich
S(t[4], 'town', { pos: [-20.5, 4.4, -3.5], look: [-22.4, 3.2, -13], pos2: [-20.8, 4.3, -4.2], fov: 44 }, { ext: 24, tag: 'Leo eats his sandwich in the park' });
S(tStole - .35, 'town', { pos: [-21.6, 3.4, -1.5], look: [-23, 2.6, -12.4], fov: 54 }, { ext: 24, tag: 'the duck jumps and takes it' });
// L5 he laughs so hard the boots come off
S(t[5], 'town', { on: 'leo', at: 'chest', size: 'medium', side: 0, move: 'push', amt: .08 }, { tag: 'Leo laughs at the duck' });
S(T('boots', 2), 'town', { pos: [-20.6, 1.2, -6.4], look: [-22, 3.2, -13], fov: 56 }, { ext: 24, tag: 'he rises, the boots stay' });
// L6 up past the trees, past the clock tower
S(tWent, 'town', { pos: [-19.6, .9, -6], look: [-22, 3.5, -13], look2: [-22, 13, -13], pos2: [-19.6, .9, -6], fov: 56, ease: 'linear' }, { ext: 30, tag: 'up he went (boots in front)' });
S(tTree, 'town', { pos: [-12, 10, -3], look: [-21, 13, -13], pos2: [-12, 13, -3], look2: [-21, 16.5, -13], fov: 50 }, { ext: 30, tag: 'past the treetops' });
S(tTower, 'town', { pos: [-12, 29, 2], look: [-24, 28.5, -20], pos2: [-12.6, 29.2, 1], fov: 44 }, { ext: 40, tag: 'level with the clock' });
// L7 nobody can reach him
S(t[7], 'town', { pos: [-21.5, 1.2, 2], look: [-22, 10.9, -13], fov: 75 }, { ext: 30, tag: 'the kids jump, he is far above' });
// L8 B runs to Crumb and tells a joke
S(t[8], 'town', { on: 'B', at: 'waist', size: 'full', side: 80, move: 'track' }, { tag: 'B runs to the porch' });
S(T('told'), 'town', { on: 'B', at: 'head', size: 'medium', side: 150, move: 'push', amt: .06, height: .6 }, { tag: 'B tells his joke' });
// L9 not even a blink
S(t[9], 'town', { on: 'crumb', at: 'head', size: 'medium', side: 0, move: 'static' }, { tag: 'stone face' });
// L10 the doormat, face first into the roses
S(tTrip, 'town', { on: 'B', at: 'waist', size: 'full', side: 70, move: 'track' }, { tag: 'B trips off the porch' });
S(tLand, 'town', { pos: [-1.6, 3, 6.3], look: [-6.2, 2.2, 14.05], pos2: [-2.1, 3, 7.1], fov: 46 }, { tag: 'legs kicking out of the rose bush' });
// L11 the twist: Crumb laughs for the first time in forty years, his feet leave the porch
S(t[11], 'town', { on: 'crumb', at: 'chest', size: 'medium', side: 0, move: 'push', amt: .08 }, { tag: 'Crumb laughs' });
S(T('first', 2), 'town', { on: 'crumb', at: 'waist', size: 'full', side: -25, move: 'static', height: -.6 }, { tag: 'Crumb lifts off the porch' });
// L12 he shoots up, grabs Leo by the clock tower, floats him down
S(tShot, 'town', { on: 'crumb', at: 'chest', size: 'full', side: -20, move: 'track', height: -2 }, { ext: 30, tag: 'Crumb shoots into the sky' });
S(tGrab, 'town', { pos: [-20.4, 31, -2.5], look: [-20.9, 30.6, -13], pos2: [-20.4, 30.8, -3.6], fov: 44 }, { ext: 40, tag: 'Crumb grabs Leo in the sky' });
S(tBrought, 'town', { pos: [-21, 3.2, -1], look: [-21, 20, -13], look2: [-21, 3.6, -13], fov: 56 }, { ext: 30, tag: 'they float down together' });
// L13 jokes are welcome now: everyone laughs a little off the ground
S(t[13], 'town', { pos: [-1.2, 5.4, -4], look: [-1, 4.4, 14], pos2: [-1.2, 5.2, -2.6], fov: 50 }, { ext: 30, tag: 'JOKES WELCOME, everyone floats' });
// L14 the question to the viewer; B laughs and rises out of the shot
S(t[14], 'town', { on: 'B', at: 'chest', size: 'medium', side: 0, move: 'push', amt: .08 }, { tag: 'B asks the viewer' });
S(T('float', 2), 'town', { pos: [1, 3.6, .8], look: [1, 4.6, 9.2], fov: 50 }, { tag: 'B floats up' });
