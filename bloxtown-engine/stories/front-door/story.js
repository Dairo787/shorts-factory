// front-door: "In this town, your front door won't let you in if you come home angry."
// An original BloxTown story for the bloxtown-engine test. Hero: B (yellow top). Every shot starts on a word.
const { at, lineStart, DUR, place, street, house, shop, tree, lamp, car, fence, person, act, porchLight, door, shot } = window.BT;

// ------------------------------------------------------------ helpers (as in porch-light)
const L2W = (h, lx, ly, lz) => { const [x, z] = h.toSet(lx, lz); return [x, ly, z]; };
const bulb = (h, out = 0) => L2W(h, .4, 5, .55 + out);
const doorStep = (h, lz) => { const [x, , z] = L2W(h, 2.6, 0, lz); return [x, z]; };
const porchLamp = (h, i = 26, r = 15) => ({ at: bulb(h, 1.2), i, r, house: h, color: '#ffc982' });
const T = (w, n = 1) => at(w, n);

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const jayLook = { skin: 'tan', shirt: '#3d7cc9', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'short', hairColor: '#2b1d14', scale: .9 };
const jay = person('jay', jayLook);
const jayPizza = person('jayPizza', { ...jayLook, prop: 'pizza' });
const lee = person('lee', { skin: 'light', shirt: '#4f7a4a', shirtStyle: 'cardigan', shirt2: '#e9e1d0', pants: '#4a4a52', hair: 'short', hairColor: '#9a9a9a', glasses: true });
const ross = person('ross', { skin: 'dark', shirt: '#b8574a', shirtStyle: 'tee', pants: '#3a3a44', hair: 'rim', hairColor: '#d9d9d9' });
const kidA = person('kidA', { skin: 'light', shirt: '#e86a5a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', hair: 'long', hairColor: '#c9862f', scale: .85 });
const kidB = person('kidB', { skin: 'brown', shirt: '#5aa0e8', shirtStyle: 'tee', pants: '#2f3a52', hair: 'curly', hairColor: '#1d1a1a', scale: .85 });

// ------------------------------------------------------------ sets
place('lee');   // Mister Lee's street: the hook, the night on the porch, the morning after
const [hL] = street('lee', { len: 260, houses: [{ x: 0, side: 1, id: 'L', color: '#d8c3e8', door: '#2f5f8f' }, { x: 24, side: 1 }, { x: -24, side: 1 }, { x: 48, side: 1 }, { x: -48, side: 1 },
  { x: -12, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }], lamps: [-30, 30, { x: 0, side: -1 }], trees: [12, -12, { x: 24, side: -1 }] });
place('school');   // in front of the school
street('school', { len: 220, houses: [{ x: -26, side: -1 }, { x: 26, side: -1 }, { x: -12, side: 1 }, { x: 12, side: 1 }, { x: 36, side: 1 }],
  lamps: [-16, 16, { x: 14, side: -1 }], trees: [0, 24, { x: -14, side: -1 }] });
shop('school', 0, -22, -1, { sign: 'SCHOOL', color: '#c9a03f', awning: '#3d5f8f' });
place('home');   // B's house
const [hB] = street('home', { len: 260, houses: [{ x: 0, side: 1, id: 'B', color: '#bfe0b2', door: '#9b2f2a' }, { x: 24, side: 1 }, { x: -24, side: 1 }, { x: 48, side: 1 }, { x: -48, side: 1 },
  { x: -12, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }], lamps: [-30, 30, { x: 0, side: -1 }], trees: [12, -12, { x: 24, side: -1 }] });
car('home', -10, -3.6, '#6f8fb8', 90);

// ------------------------------------------------------------ timing
const t1 = lineStart(1), t2 = lineStart(2), t3 = lineStart(3), t4 = lineStart(4), t5 = lineStart(5), t6 = lineStart(6);
const t7 = lineStart(7), t8 = lineStart(8), t9 = lineStart(9), t10 = lineStart(10);
const tSwung = T('swung');

// ------------------------------------------------------------ lights and doors
porchLight(hL, [[0, 1]]); porchLight(hB, [[0, 1]]);
door(hL, [[0, 0]]);
door(hB, [[0, 0], [t5, 4], [t5 + .3, 0], [t5 + .6, 4], [t5 + .9, 0], [T('pulled'), 4], [T('pulled') + .3, 0], [tSwung, 85]].sort((a, b) => a[0] - b[0]));   // rattles, never opens, until the end

// ------------------------------------------------------------ action
// Mister Lee: stomps to his door (it won't open), a night on the porch, the morning hug with his chess friend
{ const [lx, lz] = doorStep(hL, 1.6), arr = .3 + (lz - 10.5) / 7;
  act(lee, [{ t: 0, do: 'place', set: 'lee', at: [lx, 10.5], yaw: 0 }, { t: .3, do: 'walk', path: [[lx, lz]], speed: 7, face: 'determined' },
    { t: Math.max(arr, T('let') - .1), do: 'reach', face: 'determined' },
    { t: t1 - .02, do: 'place', set: 'lee', at: doorStep(hL, 4.25), yaw: 180 }, { t: t1, do: 'sit', drop: 1.5, slump: true, face: 'sad' },
    { t: t2 - .02, do: 'place', set: 'lee', at: [-.85, 8.6], yaw: 90 }, { t: t2, do: 'hug', face: 'smile' }]); }
act(ross, [{ t: 0, do: 'place', set: 'lee', at: [.85, 8.6], yaw: -90, hidden: true }, { t: t2 - .02, do: 'place', set: 'lee', at: [.85, 8.6], yaw: -90 }, { t: t2, do: 'hug', face: 'smile' }]);

// school: Jay tells the others; they point at B
act(jay, [{ t: 0, do: 'place', set: 'school', at: [-4, -8.6], yaw: 90, hidden: true }, { t: t3 - .02, do: 'place', set: 'school', at: [-4, -8.6], yaw: 90 },
  { t: t3, do: 'talk', face: 'smile' }, { t: T('class') + .1, do: 'idle', face: 'smile', yaw: 120 }]);
act(kidA, [{ t: 0, do: 'place', set: 'school', at: [-1.9, -7.8], yaw: -90, hidden: true }, { t: t3 - .02, do: 'place', set: 'school', at: [-1.9, -7.8], yaw: -90 },
  { t: t3, do: 'idle', face: 'neutral' }, { t: T('class') + .05, do: 'point', yaw: 90, face: 'smile' }]);
act(kidB, [{ t: 0, do: 'place', set: 'school', at: [-1.9, -9.6], yaw: -90, hidden: true }, { t: t3 - .02, do: 'place', set: 'school', at: [-1.9, -9.6], yaw: -90 },
  { t: t3, do: 'idle', face: 'neutral' }, { t: T('class') + .15, do: 'point', yaw: 80, face: 'smile' }]);

// B: school, stomps home, the door won't open, sits on the steps, Jay comes, the hug, the door opens
const [dx, dz] = doorStep(hB, 1.6), sitB = doorStep(hB, 4.25), hugB = doorStep(hB, 6.1);
const arrB = t4 + (dz - 10.5) / 8;
act(B, [{ t: 0, do: 'place', set: 'school', at: [5, -8.6], yaw: -90, hidden: true }, { t: t3 - .02, do: 'place', set: 'school', at: [5, -8.6], yaw: -90 },
  { t: t3, do: 'idle', face: 'neutral' }, { t: T('class') + .1, do: 'idle', face: 'worried' }, { t: T('secret'), do: 'sad', face: 'sad' },
  { t: t4 - .02, do: 'place', set: 'home', at: [dx, 10.5], yaw: 0 }, { t: t4, do: 'walk', path: [[dx, dz]], speed: 8, face: 'determined' },
  { t: Math.max(arrB, T('grabbed') - .05), do: 'reach', face: 'determined' }, { t: t5, do: 'reach', face: 'worried' },
  { t: t6, do: 'reach', face: 'determined' },
  { t: T('sat') - .02, do: 'place', set: 'home', at: sitB, yaw: 180 }, { t: T('sat'), do: 'sit', drop: 1.5, slump: true, face: 'sad' },
  { t: T('pizza'), do: 'sit', drop: 1.5, face: 'worried', look: [dx, 4, 12] },
  { t: T('meant'), do: 'sit', drop: 1.5, face: 'hopeful', look: [dx, 4.4, 12.5] },
  { t: t9 - .02, do: 'place', set: 'home', at: hugB, yaw: 180 }, { t: t9, do: 'stand', face: 'smile' }, { t: T('meant', 2) - .2, do: 'hug', face: 'smile' },
  { t: tSwung + .25, do: 'look', yaw: 0, look: [dx, 4.5, 22], face: 'hopeful' }, { t: T('itself') + .15, do: 'cheer', face: 'smile' }]);
act(jayPizza, [{ t: 0, do: 'place', set: 'home', at: [-9, 8.6], yaw: 90, hidden: true }, { t: t7 - .02, do: 'place', set: 'home', at: [-9, 8.6], yaw: 90 },
  { t: t7 + .2, do: 'walk', path: [[dx, 8.6], [dx, hugB[1] - 1.7]], speed: 5.5, face: 'sad', endYaw: 0 },
  { t: t8, do: 'idle', face: 'sad', yaw: 0 },
  { t: T('meant', 2) - .2, do: 'hug', face: 'smile', yaw: 0 },
  { t: tSwung + .35, do: 'look', look: [dx, 4.5, 22], face: 'hopeful' }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (t, set, look, cam, o = {}) => shot({ t, set, look, cam, ...o });
const hall = (h) => ({ at: L2W(h, 2.6, 4, 1.8), i: 22, r: 10 });
// L0 hook: Mister Lee stomps up to his own door and it will not open
S(0, 'lee', 'dusk', { pos: [-1.4, 3.8, 4.5], look: [-2.6, 4.2, 21], pos2: [-1.6, 3.9, 7.5], fov: 40 }, { ext: 40, lights: [porchLamp(hL)], tag: 'hook: lee stomps to his door' });
S(T('let'), 'lee', 'dusk', { pos: [2.2, 4.6, 16.4], look: [-2.6, 3.8, 21.4], pos2: [1.8, 4.6, 17], fov: 40 }, { lights: [porchLamp(hL)], tag: 'handle will not turn' });
S(T('angry'), 'lee', 'dusk', { pos: [1.6, 4.8, 19.4], look: [-2.6, 4.6, 20.4], pos2: [1.2, 4.8, 19.6], fov: 30 }, { lights: [porchLamp(hL)], tag: 'lee angry' });
// L1 a whole night on his porch
S(t1, 'lee', 'night', { pos: [6, 5, 3], look: [-2.6, 3, 17], pos2: [5, 5, 5], fov: 40 }, { ext: 34, lights: [porchLamp(hL)], tag: 'lee on the steps' });
S(T('chess'), 'lee', 'night', { on: 'lee', at: 'head', size: 'close', side: 10, move: 'push', amt: .1 }, { lights: [porchLamp(hL)], tag: 'lee sulks' });
S(T('night'), 'lee', 'night', { pos: [-14, 20, -18], look: [-2, 2, 18], pos2: [-14, 23, -21], look2: [-2, 4, 18], fov: 44 }, { ext: 60, lights: [porchLamp(hL)], tag: 'night high wide' });
// L2 nobody stays mad: the morning hug with his chess friend
S(t2, 'lee', 'morning', { pos: [0, 5, -3], look: [0, 3.6, 8.6], pos2: [0, 5, -1], fov: 44 }, { ext: 30, tag: 'morning hug' });
S(T('mad'), 'lee', 'morning', { pos: [0, 4.8, 14], look: [0, 4.3, 8.6], pos2: [0, 4.8, 13], fov: 36 }, { tag: 'lee smiles' });
// L3 Jay tells the class
S(t3, 'school', 'morning', { pos: [.5, 6, 7], look: [0, 4.5, -14], pos2: [.5, 5.8, 5], fov: 48 }, { ext: 40, tag: 'school wide' });
S(T('jay'), 'school', 'morning', { pos: [-.5, 4.6, -3.5], look: [-3, 4.3, -8.6], pos2: [-.9, 4.6, -4.2], fov: 36 }, { tag: 'jay talks' });
S(T('class'), 'school', 'morning', { pos: [-4, 4.4, -5], look: [5, 3.6, -8.6], pos2: [-3.4, 4.4, -5.4], fov: 38 }, { tag: 'they point at B' });
S(T('secret'), 'school', 'morning', { on: 'B', at: 'head', size: 'close', side: -15, move: 'push', amt: .12 }, { tag: 'B hurt' });
// L4-L6 home angry: the door will not open
S(t4, 'home', 'dusk', { on: 'B', at: 'chest', size: 'full', side: 200, height: 1, move: 'track' }, { lights: [porchLamp(hB)], tag: 'B stomps home' });
S(T('grabbed'), 'home', 'dusk', { pos: [2.2, 4.6, 16.4], look: [-2.6, 3.8, 21.4], pos2: [1.8, 4.6, 17], fov: 40 }, { lights: [porchLamp(hB)], tag: 'B grabs the handle' });
S(t5, 'home', 'dusk', { pos: [1.4, 4.6, 19.4], look: [-2.6, 4.2, 20.4], pos2: [1, 4.6, 19.6], fov: 30 }, { lights: [porchLamp(hB)], tag: 'it will not move' });
S(t6, 'home', 'dusk', { pos: [3.5, 5, 11.5], look: [-2.6, 3.5, 20.4], pos2: [3, 5, 13], fov: 40 }, { ext: 34, lights: [porchLamp(hB)], tag: 'B pulls' });
S(T('sat'), 'home', 'dusk', { on: 'B', at: 'head', size: 'medium', side: 15, move: 'push', amt: .1 }, { lights: [porchLamp(hB)], tag: 'B sits on the steps' });
// L7 an hour later: Jay with a pizza
S(t7, 'home', 'night', { pos: [6, 8, 2], look: [-3, 2.5, 15], pos2: [5, 7, 4], fov: 42 }, { ext: 34, lights: [porchLamp(hB)], tag: 'night wide, Jay arrives' });
S(T('walked'), 'home', 'night', { pos: [-12, 4.5, 4.5], look: [-6, 3.6, 9], pos2: [-7, 4.5, 6.5], look2: [-2.6, 3.6, 13], fov: 40 }, { lights: [porchLamp(hB)], tag: 'Jay walks up' });
S(T('pizza'), 'home', 'night', { pos: [2.5, 4.2, 13], look: [-2.6, 3.4, 14.3], pos2: [2, 4.2, 13.4], fov: 36 }, { lights: [porchLamp(hB), { at: [-2.6, 5, 12], i: 18, r: 10 }], tag: 'the pizza' });
// L8 sorry; L9 forgiven
S(t8, 'home', 'night', { pos: [-1.3, 4.6, 19.6], look: [-2.6, 4.2, 14.2], pos2: [-1.5, 4.5, 19], fov: 36 }, { lights: [porchLamp(hB), { at: [-2.6, 5, 12], i: 18, r: 10 }], tag: 'Jay says sorry (over B)' });
S(T('meant'), 'home', 'night', { pos: [1.2, 3.8, 17.2], look: [-2.6, 3.4, 17.75], pos2: [.9, 3.8, 17.4], fov: 30 }, { lights: [porchLamp(hB)], tag: 'B softens' });
S(t9, 'home', 'night', { pos: [-9.5, 4.6, 14.6], look: [-2.6, 3.8, 15], pos2: [-8.8, 4.6, 15.2], fov: 38 }, { lights: [porchLamp(hB), { at: [-6, 5.5, 15], i: 20, r: 12 }], tag: 'B stands, hug side' });
S(T('meant', 2), 'home', 'night', { pos: [-6, 4.8, 16.8], look: [-2.6, 4.2, 15.6], pos2: [-5.6, 4.8, 16.6], fov: 34 }, { lights: [porchLamp(hB), { at: [-5, 5.5, 14], i: 24, r: 12 }], tag: 'hug close' });
// L10 the door swings open by itself
S(t10, 'home', 'night', { pos: [.5, 7.5, 5], look: [-2.6, 4.2, 21], pos2: [.3, 7, 7.5], fov: 38 }, { ext: 34, lights: [porchLamp(hB), hall(hB)], tag: 'door swings open behind them' });
S(T('itself'), 'home', 'night', { on: 'B', at: 'head', size: 'close', side: 8, move: 'push', amt: .1 }, { lights: [porchLamp(hB), { at: L2W(hB, 2.6, 4.5, 3), i: 30, r: 12 }], tag: 'B lit by the hallway' });
