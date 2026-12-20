// green-hair: "In this town, every time you break a promise, your hair turns bright green."
// An original BloxTown twist story (owner format 2026-12-20). Hero: B (yellow top). Green hair = a second actor with the same
// clothes swapped in on the word (hidden flags), the wig = a prop that moves from the principal's head to B's hand.
const { THREE, at, lineStart, place, sets, street, shop, room, armchair, person, act, shot, box, cyl, plastic, canvasTex, move, flash } = window.BT;

const T = (w, n = 1) => at(w, n);
const GREEN = '#3fd14a';
function sign(set, text, x, y, z, w, h, ry = 0, color = '#2f6fb8') {
  const m = plastic('#ffffff', { map: canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, W, H); c.strokeStyle = color; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
    c.fillStyle = color; c.font = `700 ${text.length > 9 ? 64 : 92}px Poppins, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); }) });
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sets[set].add(g);
  for (const s of [-1, 1]) box(g, plastic('#7a5a3a'), s * (w / 2 - .3), y / 2, 0, .35, y, .35);
  box(g, m, 0, y + h / 2, .25, w, h, .25); return g;
}
const hidden = (id, set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];

// ------------------------------------------------------------ cast (each green-haired twin = same clothes, green hair)
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const kidL = { skin: 'light', shirt: '#e86a5a', shirtStyle: 'tee', pants: '#3d5f8f', hair: 'long', hairColor: '#6a4428', scale: .8 };
const kid = person('kid', kidL), kidG = person('kidG', { ...kidL, hairColor: GREEN });
const ava = person('ava', { skin: 'brown', shirt: '#b07ad8', shirtStyle: 'dress', pants: '#b07ad8', hair: 'bun', hairColor: GREEN, scale: .85 });
const samL = { skin: '#c68a5e', shirt: '#3d7cc9', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'short', hairColor: '#5a3a22', scale: .95 };
const sam = person('sam', samL), samG = person('samG', { ...samL, hairColor: GREEN }), samCap = person('samCap', { ...samL, hair: 'cap', hairColor: '#d8343a' });
const stoneL = { skin: 'light', shirt: '#2f3a52', shirtStyle: 'cardigan', shirt2: '#f7f4ee', pants: '#2f3a52', shoes: '#1a1a1a', hair: 'swoop', hairColor: '#6a4428', glasses: true };
const stone = person('stone', stoneL), stoneG = person('stoneG', { ...stoneL, hair: 'short', hairColor: GREEN });
const kidA = person('kidA', { skin: 'tan', shirt: '#8bc34a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', hair: 'curly', hairColor: '#2b1d14', scale: .8 });
const kidB = person('kidB', { skin: 'dark', shirt: '#f08a3a', shirtStyle: 'tee', pants: '#3a3a44', hair: 'short', hairColor: '#1d1a1a', scale: .8 });

// ------------------------------------------------------------ sets
place('street');   // our street (Ava, Sam's windy walk)
street('street', { len: 260, houses: [{ x: 0, side: 1, color: '#bfe0b2' }, { x: 24, side: 1 }, { x: -24, side: 1, color: '#e8c3c3' }, { x: 48, side: 1 }, { x: -48, side: 1 },
  { x: -12, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }], lamps: [-30, 30], trees: [12, -12, { x: 24, side: -1 }] });
place('school');   // the school, its stage for the assembly, the "pool" behind the gym
street('school', { len: 260, houses: [{ x: -40, side: -1 }, { x: 40, side: -1 }, { x: -24, side: 1 }, { x: 24, side: 1 }], lamps: [-16, 16], trees: [-30, 30, { x: 24, side: -1 }] });
shop('school', 0, -22, -1, { sign: 'SCHOOL', color: '#c9a03f', awning: '#3d5f8f', w: 22 });
const sc = sets.school;
box(sc, plastic('#8a5a3a'), 0, .75, -12.5, 14, 1.5, 6); sc.userData.floors.push({ x0: -7, x1: 7, z0: -15.5, z1: -9.5, y: 1.5 });   // the stage
for (const s of [-1, 1]) box(sc, plastic('#8a5a3a'), s * 2, .4, -8.9, 2.2, .8, 1.2);   // steps
const poolSign = sign('school', 'POOL SOON!', 9, 2.4, -12, 6, 3);
const gymX = 70; box(sc, plastic('#b8b0a4'), gymX, 6, -34, 24, 12, 14);   // the gym, far down the road
const puddle = cyl(sc, plastic('#4f8fd8', { rough: .2 }), gymX, .08, -22, 2.4, .08, { seg: 28 }); puddle.scale.set(1.4, 1, .8);
sign('school', 'POOL', gymX + 5, 1.8, -21.5, 3.6, 1.8, -.3);
place('home');   // the living room: video games, the grandma phone call
room('home', { w: 22, d: 18, h: 11, wall: '#e9d8c0', curtain: '#4f7a4a' });
armchair('home', 0, 1.5, 0);
const tvM = plastic('#20242c', { emissive: '#7fb8ff', ei: 1.2 }); box(sets.home, plastic('#2a2a2e'), 0, 1.2, 7.4, 6, 2.4, 1.6); box(sets.home, tvM, 0, 4.6, 7.6, 6, 3.4, .3);
const phone = new THREE.Group(); sets.home.add(phone); box(phone, plastic('#e8553f'), 0, 0, 0, 1.2, .5, .7); box(phone, plastic('#e8553f'), 0, .45, 0, .9, .3, .9);
const dog = new THREE.Group(); sets.home.add(dog);   // the dog waiting with its leash
{ const m = plastic('#a8743f'); box(dog, m, 0, 1.2, 0, 1.2, 1.1, 2.2); box(dog, m, 0, 2.1, 1.1, 1, 1, 1); box(dog, plastic('#7a5230'), 0, 1.95, 1.75, .6, .5, .5);
  for (const [a, b] of [[-.4, -.8], [.4, -.8], [-.4, .8], [.4, .8]]) box(dog, m, a, .35, b, .3, .7, .3); box(dog, plastic('#d8343a'), 0, 1.7, .9, 1.05, .25, .25); }
dog.position.set(-6, 0, 4); dog.rotation.y = .6;
// props over time
const cap = new THREE.Group(); sets.street.add(cap); box(cap, plastic('#d8343a'), 0, 0, 0, 1.36, .4, 1.34); box(cap, plastic('#d8343a'), 0, -.12, .75, 1.2, .1, .7);
const wig = new THREE.Group(); sc.add(wig); box(wig, plastic('#6a4428'), 0, 0, 0, 1.4, .36, 1.36); box(wig, plastic('#6a4428'), 0, -.5, -.55, 1.38, 1, .36);

// ------------------------------------------------------------ timing
// the narrator reads script line 10 as two sentences, so the later lines are found by their first words
const t = [...Array.from({ length: 11 }, (_, i) => lineStart(i)), T('walked'), T('came'), T('Underneath'), T('tell')];
const tBoom = T('boom'), tBlew = T('blew'), tTug = T('tug'), tOff = T('off', 2);
flash(tBoom); flash(T('green', 4));

// ------------------------------------------------------------ action
// L0 hook: a man on our street breaks a promise to his kid and turns green on the word
const manL = { skin: 'dark', shirt: '#4f7a4a', shirtStyle: 'tee', pants: '#3a3a44', hair: 'short', hairColor: '#1d1a1a' };
const man = person('man', manL), manG = person('manG', { ...manL, hairColor: GREEN });
act(man, [{ t: 0, do: 'place', set: 'street', at: [2, 8], yaw: 160 }, { t: 0, do: 'shrug', face: 'worried' }, { t: T('green') - .02, do: 'idle', hidden: true }]);
act(manG, [...hidden('manG', 'street', [2, 8], 160, T('green')), { t: T('green'), do: 'idle', face: 'worried', lookDown: 10 }, { t: t[1], do: 'idle', hidden: true }]);
act(kidA, [{ t: 0, do: 'place', set: 'street', at: [-.4, 9.5], yaw: 122 }, { t: 0, do: 'point', face: 'sad' }, { t: T('green') + .1, do: 'point', face: 'smile' },
  { t: t[8] - .02, do: 'place', set: 'school', at: [-3, -4], yaw: 180 }, { t: t[8], do: 'idle', face: 'neutral' }, { t: T('Sam', 2), do: 'look', face: 'smile', look: [3, 4, -2] },
  { t: t[12] + .1, do: 'point', face: 'smile', yaw: 180 }]);
// L1 forgot grandma: the kid by the phone, green on boom
act(kid, [...hidden('kid', 'home', [-3, 1], 20, t[1]), { t: t[1], do: 'idle', face: 'neutral', look: [3, 3, 7] }, { t: tBoom - .02, do: 'idle', hidden: true }]);
act(kidG, [...hidden('kidG', 'home', [-3, 1], 20, tBoom), { t: tBoom, do: 'idle', face: 'worried' }, { t: T('breakfast') - .1, do: 'shrug', face: 'worried' }, { t: t[2], do: 'idle', hidden: true }]);
move(phone, [[t[1] - .02, -1.2, 3.3, 3.5]]);
box(sets.home, plastic('#8a5a3a'), -1.2, 1.5, 3.5, 2, 3, 1.6);   // the phone table
// L2 Ava
act(ava, [...hidden('ava', 'street', [-6, 8.5], 20, t[2]), { t: t[2], do: 'wave', face: 'smile' },
  { t: t[8] - .02, do: 'place', set: 'school', at: [-1, -3.6], yaw: 180 }, { t: t[8], do: 'idle', face: 'neutral' }, { t: T('Sam', 2), do: 'look', face: 'smile', look: [3, 4, -2] },
  { t: t[12] + .1, do: 'point', face: 'smile', yaw: 180 }]);
// L3-L4 Principal Stone and his promised pool; L8 points at Sam on the stage; L12 the wig comes off
act(stone, [...hidden('stone', 'school', [0, -12.5], 0, t[3]), { t: t[3], do: 'idle', face: 'smile' }, { t: t[4], do: 'point', face: 'smile', yaw: 50 },
  { t: t[8] - .02, do: 'place', set: 'school', at: [0, -12.5], yaw: 0 }, { t: t[8], do: 'point', face: 'determined', yaw: 20 }, { t: t[9], do: 'idle', face: 'smile' },
  { t: tTug + .1, do: 'idle', face: 'worried' }, { t: tOff - .02, do: 'idle', hidden: true }]);
act(stoneG, [...hidden('stoneG', 'school', [0, -12.5], 0, tOff), { t: tOff, do: 'idle', face: 'worried' }, { t: t[13] + .4, do: 'shrug', face: 'worried' }]);
// Sam: promises, plays games instead, wakes up green, the cap blows off, at the assembly
act(sam, [...hidden('sam', 'home', [1.6, -1], -60, t[5]), { t: t[5], do: 'talk', face: 'smile' },
  { t: T('played') - .02, do: 'place', set: 'home', at: [0, 1.6], yaw: 0 }, { t: T('played'), do: 'sit', drop: .2, face: 'smile' }, { t: t[6] - .02, do: 'idle', hidden: true }]);
act(samG, [...hidden('samG', 'home', [0, 1], 0, t[6]), { t: t[6], do: 'idle', face: 'worried', lookDown: 10 }, { t: T('pickle') + .1, do: 'shrug', face: 'worried' },
  { t: t[7] - .02, do: 'idle', hidden: true },
  { t: tBlew - .02, do: 'place', set: 'street', at: [-4, 8], yaw: 90 }, { t: tBlew, do: 'idle', face: 'worried', lookUp: 30 },
  { t: t[8] - .02, do: 'place', set: 'school', at: [3, -2], yaw: 180 }, { t: t[8], do: 'sad', face: 'worried' }]);
act(samCap, [...hidden('samCap', 'street', [-14, 8], 90, t[7]), { t: t[7], do: 'walk', path: [[-4, 8]], speed: 4.5, face: 'worried' }, { t: tBlew - .02, do: 'idle', hidden: true }]);
move(cap, [[tBlew - .02, -4, 5.0, 8], [tBlew + .05, 4, 9, 4], [tBlew + .7, 14, 13, -2], [t[8], 0, -20, 0, false]], .7);
// the kid with the dog at the door: B, watching
act(B, [...hidden('B', 'home', [-4, -2], 30, t[5]), { t: t[5], do: 'idle', face: 'neutral', look: [1.6, 4, -1] }, { t: T('played'), do: 'idle', face: 'worried', look: [0, 3, 1.6] },
  { t: t[6] - .02, do: 'place', set: 'home', at: [-3.5, -3], yaw: 30 }, { t: t[6], do: 'idle', face: 'worried', look: [0, 4, 1] },
  { t: t[8] - .02, do: 'place', set: 'school', at: [1, -4.2], yaw: 180 }, { t: t[8], do: 'idle', face: 'worried' },
  { t: t[10], do: 'idle', face: 'determined' },
  { t: t[11], do: 'walk', path: [[2.2, -7.5], [2.2, -12.4]], speed: 5, face: 'determined', endYaw: -90 },
  { t: tTug - .05, do: 'reach', face: 'determined', yaw: -90 }, { t: tOff + .1, do: 'reach', face: 'smile', yaw: -90 },
  { t: t[14] - .02, do: 'place', set: 'school', at: [2.4, -11.6], yaw: 0 }, { t: t[14], do: 'idle', face: 'smile' }]);
act(kidB, [...hidden('kidB', 'school', [-4.6, -2.6], 180, t[8]), { t: t[8], do: 'idle', face: 'neutral' }, { t: T('Sam', 2), do: 'look', face: 'smile', look: [3, 4, -2] },
  { t: t[12] + .1, do: 'point', face: 'smile', yaw: 180 }]);
move(wig, [[t[3] - .02, 0, 6.75, -12.45, false], [tOff - .02, 0, 6.75, -12.45, false], [tOff, .7, 6.9, -12.4], [tOff + .5, 1.1, 5.2, -12.4], [t[14] - .02, 3.4, 4.8, -11.6]], .45);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, look, cam, o = {}) => shot({ t: time, set, look, cam, ...o });
const home = [{ at: [0, 9, 0], i: 30, r: 20 }], tv = { at: [0, 4.6, 6.4], i: 16, r: 10, color: '#9cc8ff' };
// L0 hook: the man turns green on "green"
S(0, 'street', 'morning', { pos: [3, 5, -2], look: [1, 4, 8.6], pos2: [2.6, 5, -.5], fov: 42 }, { tag: 'hook: man and his kid' });
S(T('promise'), 'street', 'morning', { on: 'man', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { lights: [{ at: [2, 6, 4], i: 22, r: 12 }], tag: 'broken promise' });
S(T('green'), 'street', 'morning', { on: 'manG', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { lights: [{ at: [2, 6, 4], i: 22, r: 12 }], tag: 'bright green' });
// L1 forgot grandma
S(t[1], 'home', 'morning', { pos: [-.5, 4.6, 7], look: [-2.5, 3.4, 1], pos2: [-.8, 4.6, 6.2], fov: 42 }, { lights: home, tag: 'kid by the phone' });
S(tBoom, 'home', 'morning', { pos: [-2.2, 3.9, 4.6], look: [-3, 3.4, 1], pos2: [-2.3, 3.9, 4.2], fov: 34 }, { lights: home, tag: 'green by breakfast' });
// L2 Ava
S(t[2], 'street', 'morning', { on: 'ava', at: 'head', size: 'medium', side: 15, move: 'push', amt: .1 }, { tag: 'Ava, green since kindergarten' });
// L3-L4 Principal Stone and the pool sign
S(t[3], 'school', 'morning', { pos: [0, 6.5, 2], look: [0, 5.5, -13], pos2: [0, 6.3, 0], fov: 44 }, { tag: 'school, principal on the stage' });
S(T('perfect'), 'school', 'morning', { on: 'stone', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { tag: 'perfect brown hair' });
S(t[4], 'school', 'morning', { pos: [3, 4.5, 0], look: [8, 4.2, -12], pos2: [3.3, 4.5, -1], fov: 44 }, { tag: 'POOL SOON sign' });
// L5 Sam promises, then plays games
S(t[5], 'home', 'morning', { on: 'sam', at: 'head', size: 'medium', side: -30, move: 'push', amt: .08 }, { lights: home, tag: 'Sam promises, dog waits' });
S(T('dog'), 'home', 'morning', { pos: [-1, 4.5, 8.4], look: [-6, 1.4, 3.6], pos2: [-1.3, 4.4, 8], fov: 34 }, { lights: home, tag: 'the dog with its leash' });
S(T('played'), 'home', 'night', { pos: [4, 4.8, 6.4], look: [0, 3, 1.6], pos2: [3.6, 4.8, 5.8], fov: 40 }, { lights: [tv], tag: 'Sam lit by the TV' });
// L6 green as a pickle
S(t[6], 'home', 'morning', { on: 'samG', at: 'head', size: 'close', side: 0, move: 'push', amt: .12 }, { lights: home, tag: 'Sam is green' });
S(T('pickle'), 'home', 'morning', { pos: [-1, 4.6, 7], look: [-2, 3.8, -1], pos2: [-1.2, 4.6, 6.4], fov: 44 }, { lights: home, tag: 'B sees him' });
// L7 the cap blows off
S(t[7], 'street', 'morning', { on: 'samCap', at: 'chest', size: 'full', side: 30, move: 'track' }, { tag: 'Sam under a cap' });
S(tBlew, 'street', 'morning', { on: 'samG', at: 'head', size: 'medium', side: 20, move: 'push', amt: .1 }, { tag: 'the wind takes the cap' });
// L8 the assembly
S(t[8], 'school', 'morning', { pos: [6, 5, -3], look: [0, 5.5, -12.5], pos2: [5.6, 5, -3.6], fov: 40 }, { tag: 'Stone points at Sam (reverse)' });
S(T('promises'), 'school', 'morning', { on: 'stone', at: 'head', size: 'close', side: 5, move: 'push', amt: .1 }, { tag: 'promises matter' });
S(T('Sam', 2), 'school', 'morning', { on: 'samG', at: 'head', size: 'close', side: 0, move: 'push', amt: .1 }, { tag: 'Sam on the spot' });
// L9 everybody stared
S(t[9], 'school', 'morning', { pos: [7, 6, -11], look: [0, 3.6, -3], pos2: [6.6, 6, -10.4], fov: 44 }, { tag: 'everybody stares' });
// L10 the puddle (memory, warm)
S(t[10], 'school', 'morning', { on: 'B', at: 'head', size: 'close', side: 0, move: 'push', amt: .1 }, { tag: 'B remembers' });
S(T('puddle'), 'school', 'golden', { pos: [gymX - 6, 5, -8], look: [gymX, 1, -22], pos2: [gymX - 5, 4.6, -10], fov: 42 }, { grade: 'warm', tag: 'the pool is a puddle' });
// L11 up on stage
S(t[11], 'school', 'morning', { on: 'B', at: 'chest', size: 'full', side: 200, height: 1, move: 'track' }, { tag: 'B walks up' });
S(tTug, 'school', 'morning', { pos: [.6, 6.8, -5], look: [1, 6, -12.4], pos2: [.7, 6.8, -5.8], fov: 38 }, { tag: 'the tug' });
// L12 it came right off
S(tOff, 'school', 'morning', { pos: [.8, 6.8, -6.5], look: [.9, 6.2, -12.4], pos2: [.8, 6.8, -7], fov: 34 }, { flash: true, tag: 'the wig comes off' });
// L13 the greenest man in town
S(t[13], 'school', 'morning', { on: 'stoneG', at: 'head', size: 'close', side: 0, move: 'push', amt: .12 }, { tag: 'the greenest man' });
S(T('town', 2), 'school', 'morning', { pos: [0, 5.5, 1], look: [0, 5, -12], pos2: [0, 5.3, -1], fov: 44 }, { tag: 'everyone points' });
// L14 the question
S(t[14], 'school', 'morning', { on: 'B', at: 'head', size: 'close', side: 0, move: 'push', amt: .1 }, { tag: 'B holds the wig, asks the viewer' });
