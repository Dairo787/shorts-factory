// laugh-float: "In this town, every time you laugh, you float one foot into the air."
// An original BloxTown twist story (owner format 2026-12-20: hook, setup, development, twist, ending). Hero: B (yellow top).
// Faces stay closed-mouthed (owner rule): laughing is shown with 'smile' + 'cheer' and floating, never an open mouth.
const { THREE, at, lineStart, place, sets, street, room, tree, person, act, door, shot, box, cyl, sph, plastic, canvasTex, move } = window.BT;

const T = (w, n = 1) => at(w, n);
const L2W = (h, lx, ly, lz) => { const [x, z] = h.toSet(lx, lz); return [x, ly, z]; };
const doorStep = (h, lz) => { const [x, , z] = L2W(h, 2.6, 0, lz); return [x, z]; };
function sign(set, text, x, y, z, w, h, ry = 0) {   // a painted board on a post (in-world exposition)
  const m = plastic('#ffffff', { map: canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b8322a'; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
    c.fillStyle = '#b8322a'; c.font = '700 96px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); }) });
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sets[set].add(g);
  box(g, plastic('#7a5a3a'), 0, y / 2, 0, .4, y, .4); box(g, m, 0, y + h / 2, .25, w, h, .25); return g;
}

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const leo = person('leo', { skin: 'light', shirt: '#e8553f', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#4a3020', hair: 'curly', hairColor: '#c9862f', scale: .88 });
const crumb = person('crumb', { skin: 'light', shirt: '#6b6f78', shirtStyle: 'cardigan', shirt2: '#e9e1d0', pants: '#4a4a52', hair: 'rim', hairColor: '#d9d9d9', glasses: true });
const kidA = person('kidA', { skin: 'brown', shirt: '#5aa0e8', shirtStyle: 'tee', pants: '#2f3a52', hair: 'bun', hairColor: '#1d1a1a', scale: .8 });
const kidB = person('kidB', { skin: 'tan', shirt: '#8bc34a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', hair: 'short', hairColor: '#2b1d14', scale: .8 });

// ------------------------------------------------------------ sets
place('town');   // our street: Mister Crumb's house (north side), the park with the clock tower across the road (south side)
const [hC] = street('town', { len: 300, houses: [{ x: 0, side: 1, id: 'C', color: '#c9c3b8', door: '#4a3a2a' }, { x: 24, side: 1, color: '#bfe0b2' }, { x: -24, side: 1, color: '#e8c3c3' },
  { x: 48, side: 1 }, { x: -48, side: 1 }, { x: 30, side: -1 }, { x: 54, side: -1 }], lamps: [-36, 12, { x: -12, side: -1 }],
  trees: [12, -12, { x: -18, side: -1 }, { x: -34, side: -1 }, { x: -44, side: -1 }, { x: -8, side: -1 }] });
const town = sets.town;
// clock tower behind the park
{ const g = new THREE.Group(); g.position.set(-30, 0, -46); town.add(g);
  box(g, plastic('#c9a27a'), 0, 17, 0, 7, 34, 7); box(g, plastic('#7a4a3a'), 0, 35.5, 0, 8.4, 3, 8.4);
  const face = cyl(g, plastic('#fff8e8', { emissive: '#fff2c8', ei: .3 }), 0, 29, 3.6, 2.6, .3, { seg: 32 }); face.rotation.x = Math.PI / 2;
  box(g, plastic('#2a2a2e'), 0, 29.8, 3.85, .25, 1.8, .1); box(g, plastic('#2a2a2e'), .6, 29, 3.85, 1.4, .25, .1); }
// the NO JOKES sign on Crumb's lawn, his rose bush, the doormat
const [cx, cz] = doorStep(hC, 1.6);
const noJokes = sign('town', 'NO JOKES', cx + 6, 3.2, 12.5, 5.2, 2.6);
const bushY = 3.1, bush = new THREE.Group(); town.add(bush); bush.position.set(cx - 5, 0, 13.2);
sph(bush, plastic('#3f7a33'), 0, bushY, 0, 2.1); for (let i = 0; i < 9; i++) sph(bush, plastic('#d8343a'), Math.cos(i * 2.3) * 1.7, bushY + Math.sin(i * 1.7) * 1.3, Math.sin(i * 2.3) * 1.7, .38);
box(town, plastic('#8a5a3a'), cx, .62, cz - 1.6, 3, .08, 1.6, { cast: false });
// Leo's boots (left on the grass when he floats), his sandwich, the duck
const leoAt = [-22, -13];
const boots = new THREE.Group(); town.add(boots); for (const s of [-.6, .6]) { box(boots, plastic('#4a3020'), s, .45, 0, .8, .9, 1.4); box(boots, plastic('#4a3020'), s, 1.2, -.3, .8, 1, .8); }
const sandwich = new THREE.Group(); town.add(sandwich);
box(sandwich, plastic('#e8c48a'), 0, 0, 0, 1.1, .18, .8); box(sandwich, plastic('#6ab04c'), 0, .14, 0, 1.15, .1, .85); box(sandwich, plastic('#e8c48a'), 0, .28, 0, 1.1, .18, .8);
const duck = new THREE.Group(); town.add(duck);
box(duck, plastic('#f7f4ee'), 0, .9, 0, 1.3, .9, 1.8); box(duck, plastic('#f7f4ee'), 0, 1.75, .7, .8, .8, .8); box(duck, plastic('#f0a020'), 0, 1.6, 1.3, .5, .22, .5);
box(duck, plastic('#1a1a1a'), .41, 1.9, .9, .05, .14, .14); box(duck, plastic('#1a1a1a'), -.41, 1.9, .9, .05, .14, .14); box(duck, plastic('#f0a020'), 0, .2, .1, .8, .4, .6);
place('room');   // a living room: the ceiling gag
room('room', { w: 22, d: 18, h: 11, wall: '#d9e6f2', curtain: '#3d5f8f' });

// ------------------------------------------------------------ timing
const t = Array.from({ length: 15 }, (_, i) => lineStart(i));
const tBoom = T('boom'), tHard = T('hard'), tWent = T('went'), tTower = T('tower'), tShot = T('shot'), tGrab = T('grabbed'), tDown = T('down');

// ------------------------------------------------------------ props over time
move(boots, [[tHard + .5, leoAt[0], 0, leoAt[1] + .4]]);
move(sandwich, [[t[4] - .02, leoAt[0] + 1.3, 2.7, leoAt[1] + .9], [T('stole'), leoAt[0] + .2, 1.5, leoAt[1] + 2.6], [T('sandwich') + .3, leoAt[0] - 6, 1.5, leoAt[1] + 5], [t[5], 0, -9, 0, false]], .5);
move(duck, [[t[4] - .02, leoAt[0] + 1.5, 0, leoAt[1] + 4.5], [T('stole') - .1, leoAt[0] + .2, 0, leoAt[1] + 2.6], [T('sandwich') + .3, leoAt[0] - 6, 0, leoAt[1] + 5], [t[5], 0, -9, 0, false]], .5);
duck.rotation.y = -1.2;
move(noJokes, [[0, cx + 6, 0, 12.5], [t[13] - .02, 0, -20, 0, false]]);

// ------------------------------------------------------------ action
// L0 hook: a girl laughs and lifts one foot off the street; L1 a joke pins her to the ceiling
act(kidA, [{ t: 0, do: 'place', set: 'town', at: [8, 7.5], yaw: -20 }, { t: 0, do: 'idle', face: 'smile' },
  { t: T('laugh') - .1, do: 'cheer', face: 'smile' }, { t: T('float'), do: 'cheer', face: 'smile', lift: 1, rise: .6 },
  { t: t[1] - .02, do: 'place', set: 'room', at: [2, 1], yaw: -30 }, { t: t[1], do: 'idle', face: 'neutral' },
  { t: tBoom - .05, do: 'cheer', face: 'smile', lift: 6.2, rise: .35 },
  { t: t[7] - .02, do: 'place', set: 'town', at: [-25, -6], yaw: 160 }, { t: t[7], do: 'reach', face: 'worried', lookUp: 40 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [3, 7], yaw: -10 }, { t: t[13], do: 'cheer', face: 'smile', lift: 1, rise: .5 }]);
act(kidB, [{ t: 0, do: 'place', set: 'room', at: [-2.5, 1.5], yaw: 50, hidden: true }, { t: t[1] - .02, do: 'place', set: 'room', at: [-2.5, 1.5], yaw: 50 },
  { t: t[1], do: 'talk', face: 'smile' }, { t: tBoom + .2, do: 'idle', face: 'smile', look: [2, 9, 1] },
  { t: t[7] - .02, do: 'place', set: 'town', at: [-19, -5.5], yaw: 200 }, { t: t[7], do: 'reach', face: 'worried', lookUp: 40 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-3, 7.5], yaw: 15 }, { t: t[13], do: 'cheer', face: 'smile', lift: .8, rise: .5 }]);

// Leo: heavy boots on our street; the park; the duck; up and up; Crumb brings him down
act(leo, [{ t: 0, do: 'place', set: 'town', at: [-6, 7.5], yaw: 90, hidden: true }, { t: t[2] - .02, do: 'place', set: 'town', at: [-14, 7.5], yaw: 90 },
  { t: t[2], do: 'walk', path: [[-4, 7.5]], speed: 4, face: 'smile' }, { t: T('everything'), do: 'cheer', face: 'smile', yaw: 30 }, { t: T('boots') - .1, do: 'idle', face: 'smile', yaw: 30 },
  { t: t[4] - .02, do: 'place', set: 'town', at: leoAt, yaw: 0 }, { t: t[4], do: 'reach', face: 'smile' }, { t: T('stole'), do: 'point', face: 'worried', yaw: -40 },
  { t: t[5], do: 'cheer', face: 'smile', yaw: -20 }, { t: tHard + .3, do: 'cheer', face: 'smile', lift: 2.5, rise: .6 },
  { t: tWent - .1, do: 'cheer', face: 'smile', lift: 15, rise: 1.4 }, { t: tTower - .5, do: 'cheer', face: 'smile', lift: 27, rise: 1.2 },
  { t: t[7], do: 'wave', face: 'worried', lift: 27 }, { t: t[8], do: 'cheer', face: 'smile', lift: 29, rise: 3 },
  { t: tGrab - .02, do: 'place', set: 'town', at: [-24, -16], yaw: 90 }, { t: tGrab, do: 'hug', face: 'smile', lift: 29 },
  { t: tDown - .2, do: 'hug', face: 'smile', lift: 0, rise: 1.6 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [0, 6.5], yaw: 0 }, { t: t[13], do: 'cheer', face: 'smile', lift: 1.2, rise: .5 }]);

// Mister Crumb: stern on his porch; does not blink; laughs, shoots up, grabs Leo, floats him down
const [px, pz] = doorStep(hC, 3.4);
act(crumb, [{ t: 0, do: 'place', set: 'town', at: [px, pz], yaw: 180, hidden: true }, { t: t[3] - .02, do: 'place', set: 'town', at: [px, pz], yaw: 180 },
  { t: t[3], do: 'idle', face: 'determined' }, { t: T('banned') - .1, do: 'point', face: 'determined', yaw: 230 },
  { t: t[8] - .02, do: 'place', set: 'town', at: [px, pz], yaw: 180 }, { t: t[8], do: 'idle', face: 'determined' },
  { t: T('laughed', 2) - .1, do: 'cheer', face: 'smile' }, { t: T('first', 1) + .1, do: 'cheer', face: 'smile', lift: 2, rise: .6 },
  { t: tShot - .1, do: 'cheer', face: 'smile', lift: 34, rise: .9 },
  { t: tGrab - .02, do: 'place', set: 'town', at: [-22.3, -16], yaw: -90 }, { t: tGrab, do: 'hug', face: 'smile', lift: 29 },
  { t: tDown - .2, do: 'hug', face: 'smile', lift: 0, rise: 1.6 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [px, 10.5], yaw: 180 }, { t: t[13], do: 'cheer', face: 'smile', lift: 1.5, rise: .5 }]);

// B: watches Leo rise, runs to Crumb, tells a joke, trips into the rose bush, the ending to camera
act(B, [{ t: 0, do: 'place', set: 'town', at: [-21, -7], yaw: 180, hidden: true }, { t: t[6] - .02, do: 'place', set: 'town', at: [-21, -6.5], yaw: 180 },
  { t: t[6], do: 'look', face: 'worried', lookUp: 35, look: [-22, 20, -13] }, { t: t[7], do: 'reach', face: 'worried', lookUp: 40 },
  { t: t[8] - .02, do: 'place', set: 'town', at: [px - 8, 4], yaw: 60 }, { t: t[8], do: 'run', path: [[px, 8.5], [px, pz - 2.4]], speed: 13, face: 'determined', endYaw: 0 },
  { t: T('told') + .05, do: 'talk', face: 'hopeful', yaw: 0 }, { t: t[9], do: 'idle', face: 'worried', yaw: 0 },
  { t: T('tripped') - .02, do: 'run', path: [[px - 2, pz - 3.4], [cx - 5, 13.4]], speed: 9, face: 'worried' },
  { t: T('landed') + .2, do: 'place', set: 'town', at: [cx - 5, 13.2], yaw: 0 }, { t: T('landed') + .2, do: 'stand', face: 'neutral', lift: -2.2 },
  { t: t[11] - .02, do: 'place', set: 'town', at: [cx - 5, 13.2], yaw: 0 }, { t: t[11], do: 'stand', face: 'neutral', lift: -2.2 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [1.6, 4.8], yaw: 0 }, { t: t[13], do: 'cheer', face: 'smile', lift: 1, rise: .5 },
  { t: t[14] - .02, do: 'place', set: 'town', at: [1.6, 4.8], yaw: 0 }, { t: t[14], do: 'idle', face: 'smile' }, { t: T('float', 2) - .1, do: 'cheer', face: 'smile', lift: 1.4, rise: .5 }]);

door(hC, [[0, 0]]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, look, cam, o = {}) => shot({ t: time, set, look, cam, ...o });
// L0 hook
S(0, 'town', 'golden', { pos: [14, 4.2, -1], look: [8, 3, 7.5], pos2: [13, 4.2, .5], fov: 40 }, { ext: 40, tag: 'hook: girl on the street' });
S(T('laugh'), 'town', 'golden', { on: 'kidA', at: 'head', size: 'close', side: -15, move: 'push', amt: .1 }, { tag: 'she laughs' });
S(T('float'), 'town', 'golden', { pos: [11, 1.6, 2], look: [8, 2.5, 7.5], pos2: [10.5, 1.6, 3], fov: 38 }, { tag: 'feet off the ground' });
// L1 the ceiling
S(t[1], 'room', 'golden', { pos: [0, 5, -7], look: [0, 4, 1.5], pos2: [0, 5, -5.8], fov: 46 }, { ext: 30, lights: [{ at: [0, 9, 0], i: 30, r: 20 }], tag: 'living room joke' });
S(tBoom, 'room', 'golden', { pos: [1, 2.2, -5], look: [2, 9.8, 1], pos2: [1, 2.4, -4.4], fov: 50 }, { lights: [{ at: [0, 9, 0], i: 30, r: 20 }], tag: 'stuck on the ceiling' });
// L2 Leo and his heavy boots
S(t[2], 'town', 'golden', { on: 'leo', at: 'chest', size: 'full', side: 20, move: 'track' }, { tag: 'Leo walks' });
S(T('everything'), 'town', 'golden', { on: 'leo', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { tag: 'Leo smiles' });
S(T('boots'), 'town', 'golden', { on: 'leo', at: 'feet', size: 'close', side: 30, move: 'push', amt: .1 }, { tag: 'heavy boots' });
// L3 Mister Crumb
S(t[3], 'town', 'golden', { on: 'crumb', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { tag: 'Crumb stern' });
S(T('banned'), 'town', 'golden', { pos: [cx + 3, 4.4, 4], look: [cx + 3, 4.2, 15], pos2: [cx + 3, 4.4, 5.5], fov: 44 }, { tag: 'NO JOKES sign' });
// L4 the duck
S(t[4], 'town', 'golden', { pos: [-16, 4, -4], look: [-21.5, 2.6, -11], pos2: [-16.6, 4, -4.8], fov: 40 }, { ext: 30, tag: 'park, sandwich' });
S(T('stole'), 'town', 'golden', { pos: [-19, 1.8, -6], look: [-22, 1.3, -10.5], pos2: [-19.4, 1.8, -6.5], fov: 36 }, { tag: 'the duck grabs it' });
// L5 laughs so hard the boots fall off
S(t[5], 'town', 'golden', { on: 'leo', at: 'head', size: 'medium', side: 15, move: 'push', amt: .1 }, { tag: 'Leo laughs' });
S(T('boots', 2), 'town', 'golden', { pos: [-19.5, 2, -7.5], look: [-22, 2, -12.6], pos2: [-19.5, 1.8, -8.2], fov: 42 }, { tag: 'boots left behind' });
// L6 up he went
S(tWent, 'town', 'golden', { pos: [-18, 1.5, -4], look: [-22, 12, -13], pos2: [-18, 1.5, -4], look2: [-22, 20, -13], fov: 50 }, { tag: 'looking up at Leo' });
S(T('trees'), 'town', 'golden', { on: 'leo', at: 'chest', size: 'wide', side: 30, move: 'track', zoom: .8 }, { tag: 'past the trees' });
S(tTower, 'town', 'golden', { pos: [-8, 30, -8], look: [-25, 30, -30], pos2: [-9, 31, -9], fov: 44 }, { tag: 'level with the clock' });
// L7 nobody could reach him
S(t[7], 'town', 'golden', { pos: [-22.5, 31.5, -14], look: [-22, 0, -6], pos2: [-22.5, 31.2, -13.6], fov: 48 }, { tag: 'looking down at the kids' });
// L8 B runs to Crumb
S(t[8], 'town', 'golden', { on: 'B', at: 'chest', size: 'full', side: 200, height: 1, move: 'track' }, { tag: 'B runs' });
S(T('joke', 2), 'town', 'golden', { pos: [px + 4, 4.6, pz - 6], look: [px, 4.4, pz - 1], pos2: [px + 3.5, 4.6, pz - 5.4], fov: 40 }, { tag: 'B tells the joke' });
// L9 not a blink
S(t[9], 'town', 'golden', { on: 'crumb', at: 'head', size: 'xclose', side: 0, move: 'push', amt: .06 }, { tag: 'Crumb unmoved' });
// L10 the doormat and the rose bush
S(T('tripped'), 'town', 'golden', { on: 'B', at: 'chest', size: 'full', side: 120, move: 'track' }, { tag: 'B trips' });
S(T('landed'), 'town', 'golden', { pos: [cx - 5, 3, 6], look: [cx - 5, 2.4, 13.2], pos2: [cx - 5, 3, 7], fov: 40 }, { tag: 'face first in the rose bush' });
// L11-L12 the twist: Crumb laughs and shoots up
S(t[11], 'town', 'golden', { on: 'crumb', at: 'head', size: 'close', side: -10, move: 'push', amt: .1 }, { tag: 'Crumb laughs' });
S(T('forty', 2), 'town', 'golden', { on: 'crumb', at: 'chest', size: 'full', side: 20, move: 'static' }, { tag: 'his feet leave the porch' });
S(tShot, 'town', 'golden', { pos: [px + 2, 1.5, pz - 7], look: [px, 14, pz], pos2: [px + 2, 1.5, pz - 7], look2: [px, 30, pz], fov: 52 }, { tag: 'Crumb shoots up' });
S(tGrab, 'town', 'golden', { pos: [-14, 33, -10], look: [-23, 33, -16], pos2: [-15, 33.5, -10.5], fov: 40 }, { tag: 'Crumb grabs Leo in the sky' });
S(tDown, 'town', 'golden', { pos: [-14, 6, -4], look: [-23, 10, -16], pos2: [-14, 4.5, -4], look2: [-23, 3.5, -16], fov: 46 }, { tag: 'floating down' });
// L13 the ending: jokes are back
S(t[13], 'town', 'golden', { pos: [1, 6, -6], look: [0, 4, 7], pos2: [1, 5.6, -4.5], fov: 46 }, { ext: 30, tag: 'everyone floats a little' });
// L14 the question to the viewer
S(t[14], 'town', 'golden', { on: 'B', at: 'head', size: 'close', side: 0, move: 'push', amt: .1 }, { tag: 'B asks the viewer' });
S(T('float', 2), 'town', 'golden', { on: 'B', at: 'chest', size: 'medium', side: 0, move: 'static' }, { tag: 'B floats' });
