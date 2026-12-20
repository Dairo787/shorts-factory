// porch-light: "In this town, your porch light turns on by itself when someone is coming to see you."
// An original BloxTown story for the bloxtown-engine test. Hero: B (yellow top, roblox-town/my_cast.json). Every shot
// starts on a word of the narration (hard cuts on clause starts, median ~1.2 s, as measured on the reference).
const { at, lineStart, lineEnd, DUR, place, street, house, shop, room, armchair, tableLamp, tree, lamp, car, fence,
  person, act, porchLight, door, shot, flash, sfx } = window.BT;

// ------------------------------------------------------------ helpers
const L2W = (h, lx, ly, lz) => { const [x, z] = h.toSet(lx, lz); return [x, ly, z]; };   // house-local -> set coords
const bulb = (h, out = 0) => L2W(h, .4, 5, .55 + out);
const doorStep = (h, lz) => { const [x, , z] = L2W(h, 2.6, 0, lz); return [x, z]; };   // a spot in front of the door
const yawToStreet = (h) => h.side === 1 ? 180 : 0, yawToDoor = (h) => h.side === 1 ? 0 : 180;
const porchLamp = (h, i = 26, r = 15) => ({ at: bulb(h, 1.2), i, r, house: h, color: '#ffc982' });

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const gpLook = { skin: 'light', shirt: '#7a5c8a', shirtStyle: 'cardigan', shirt2: '#e9e1d0', pants: '#5a5048', shoes: '#3a2a20', hair: 'rim', hairColor: '#d9d9d9', glasses: true };
const gpBag = person('gpBag', { ...gpLook, prop: 'suitcase' });   // the day he moved (memory)
const gp = person('gp', gpLook);                                 // the night of the visit
const gpPie = person('gpPie', { ...gpLook, prop: 'pie' });       // the next morning
const pizza = person('pizza', { skin: 'tan', shirt: '#c0392b', shirtStyle: 'tee', pants: '#2f3a52', hair: 'cap', hairColor: '#c0392b', prop: 'pizza' });
const patel = person('patel', { skin: 'brown', shirt: '#2f8a7a', shirtStyle: 'cardigan', shirt2: '#f3e6c8', pants: '#4a3a5a', hair: 'bun', hairColor: '#1d1a1a', glasses: true });
const kid1 = person('kid1', { skin: 'brown', shirt: '#e86a5a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', hair: 'curly', hairColor: '#1d1a1a', scale: .72 });
const kid2 = person('kid2', { skin: 'brown', shirt: '#5aa0e8', shirtStyle: 'hoodie', pants: '#2f3a52', hair: 'short', hairColor: '#1d1a1a', scale: .66 });

// ------------------------------------------------------------ sets
// 1) a pastel street at dusk: the pizza delivery (house A), Missus Patel (house P), the pizza place
place('street');
const [hA, , , hP] = street('street', { len: 320,
  houses: [{ x: 0, side: 1, id: 'A', color: '#a9d3e8' }, { x: 24, side: 1 }, { x: -24, side: 1 }, { x: -48, side: 1, id: 'P', color: '#f2b8b0', door: '#2f5f8f' },
    { x: 48, side: 1 }, { x: -72, side: 1 }, { x: -96, side: 1 }, { x: -60, side: -1 }, { x: -36, side: -1 }, { x: -12, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }],
  lamps: [-84, -36, 12, { x: 80, side: -1 }, { x: -12, side: -1 }], trees: [-12, 36, -60, { x: 24, side: -1 }, { x: -48, side: -1 }] });
shop('street', 64, -22, -1, { sign: 'PIZZA', color: '#c9553f', awning: '#2f8a4a' });
car('street', 56, -4, '#e8c33a', 90); car('street', -30, 3.6, '#c0392b', 90);
fence('street', -56, -40, 11.4);

// 2) home: B's house, the same street at night, in a golden memory and the next morning
place('home');
const [hB] = street('home', { len: 260, houses: [{ x: 0, side: 1, id: 'B', color: '#bfe0b2', door: '#9b2f2a' }, { x: 24, side: 1 }, { x: -24, side: 1 }, { x: 48, side: 1 }, { x: -48, side: 1 },
  { x: -12, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }], lamps: [-30, 30, { x: 0, side: -1 }], trees: [12, -12, { x: 24, side: -1 }] });
car('home', -10, -3.6, '#6f8fb8', 90);

// 3) grandpa's street: every porch dark, one dim window
place('grand');
const [hG] = street('grand', { len: 360, houses: [{ x: 0, side: 1, id: 'G', color: '#e8c49a', winK: .3 },
  ...[-96, -72, -48, -24, 24, 48, 72, 96].map((x) => ({ x, side: 1, dark: true })), ...[-84, -60, -36, -12, 12, 36, 60, 84].map((x) => ({ x, side: -1, dark: true }))],
  lamps: [{ x: -54, side: -1 }, { x: 54, side: -1 }], trees: [12, -12, 36, -36, { x: 0, side: -1 }, { x: 48, side: -1 }] });

// 4) grandpa's living room
const liv = place('living', { ground: false }); window.BT.box(liv, window.BT.grassMat(), 0, -.5, -120, 400, 1, 200, { cast: false });   // lawn outside the window
room('living', { w: 22, d: 18, h: 11, winX: 0 }); armchair('living', 0, -3.4, 180, '#7a3f3a'); tableLamp('living', 4.2, 3, -5.6);

// ------------------------------------------------------------ timing
const T = (w, n = 1) => at(w, n);
const tTurns = T('turns'), tSee = T('see');
const tGlows = T('glows'), tRight = T('right'), tShow = T('show');
const t3 = lineStart(3), tDecided = T('decided'), tVisits = T('visits');
const t5 = lineStart(5), t7 = lineStart(7), tFlicked = T('flicked'), t8 = lineStart(8), tOpened = T('opened');
const t9 = lineStart(9), tWaiting = T('waiting'), t10 = lineStart(10), tOn2 = T('turned', 2);

// ------------------------------------------------------------ lights and doors
porchLight(hA, [[0, 0], [tTurns, 1]]);
porchLight(hP, [[0, 0], [tGlows, 1]]);
porchLight(hG, [[0, 0], [tFlicked, 1, true]], { big: true, loud: 1.2 });
porchLight(hB, [[0, 0], [tOn2, 1]]);
door(hA, [[0, 0], [tSee - .25, 78]]);
door(hG, [[0, 0], [tOpened + .05, 80]]);

// ------------------------------------------------------------ action
// pizza guy: along the sidewalk, up the path; the light is already on before he reaches the steps
{ const [dx, dz] = doorStep(hA, 2.4);
  act(pizza, [{ t: 0, do: 'place', set: 'street', at: [3, 8.6], yaw: -90 }, { t: 0, do: 'walk', path: [[dx, 8.6], [dx, 15.5], [dx, dz]], speed: 6.4, face: 'neutral' },
    { t: tTurns + .15, do: 'look', look: bulb(hA), face: 'hopeful' }, { t: tSee + .2, do: 'idle', face: 'smile', look: [dx, 4.5, 22.5] }]); }

// Missus Patel waits on her porch; the light glows; the grandkids run up and hug her
{ const [px, pz] = doorStep(hP, 2.2), kidT = tRight - .2, run = 11, dist = (x0) => Math.abs(x0 - px) + (16.8 - 8.6) + 1.6;
  const k1 = [px + 18, 8.6], k2 = [px + 21, 8.6]; const arrive1 = kidT + dist(k1[0]) / run, arrive2 = kidT + .2 + dist(k2[0]) / run;
  act(patel, [{ t: 0, do: 'place', set: 'street', at: [px, pz], yaw: 180, face: 'neutral' }, { t: tGlows + .1, do: 'look', face: 'hopeful', lookUp: 12 },
    { t: T('sunday') + .1, do: 'idle', face: 'smile', yaw: 150 }, { t: arrive1 - .25, do: 'hug', yaw: 180, face: 'smile' }]);
  act(kid1, [{ t: 0, do: 'place', set: 'street', at: k1, yaw: -90, hidden: true }, { t: kidT, do: 'run', path: [[px + .6, 8.6], [px + .6, 16.6], [px + .6, pz - 1.7]], speed: run, face: 'smile' },
    { t: arrive1, do: 'hug', face: 'smile', yaw: 0 }]);
  act(kid2, [{ t: 0, do: 'place', set: 'street', at: k2, yaw: -90, hidden: true }, { t: kidT + .2, do: 'run', path: [[px - 1.4, 8.6], [px - 1.4, 16.6], [px - 1.4, pz - 2.1]], speed: run, face: 'smile' },
    { t: arrive2, do: 'hug', face: 'smile', yaw: 0 }]);
  window.__hug = arrive1; }

// B: sad on the dark porch, a memory of the day Grandpa left, decides, walks across town, the light, the door, the hug
const sitB = doorStep(hB, 4.25), standB = doorStep(hB, 2.6);
const walkFrom = [44, 8.6], [gx, gz] = doorStep(hG, 0), gate = [gx, 8.6], gpDoor = doorStep(hG, .9);
const tArrive = t7 - .15, sp1 = (walkFrom[0] - gx) / (tArrive - t5 + .05);
const upStart = Math.max(tFlicked + .7, T('brighter') + .4), porchB = doorStep(hG, 3.0), sp2 = (porchB[1] - 8.6) / (t8 - .1 - upStart);
act(B, [{ t: 0, do: 'place', set: 'home', at: sitB, yaw: 180 }, { t: 0, do: 'sit', drop: 1.5, slump: true, face: 'sad' },
  { t: T('three') - .05, do: 'sit', drop: 1.5, face: 'sad', lookDown: 10 },
  // the memory (golden): B on the porch waving goodbye
  { t: T('not') - .02, do: 'place', set: 'home', at: standB, yaw: 180 }, { t: T('not'), do: 'wave', face: 'sad' },
  // back to the night
  { t: lineStart(4) - .02, do: 'place', set: 'home', at: sitB, yaw: 180 }, { t: lineStart(4), do: 'sit', drop: 1.5, face: 'sad' },
  { t: tDecided, do: 'stand', face: 'determined' },
  { t: tVisits - .25, do: 'walk', path: [[sitB[0], 9.2], [30, 8.6]], speed: 7, face: 'determined' },
  // grandpa's street
  { t: t5 - .02, do: 'place', set: 'grand', at: walkFrom, yaw: -90 }, { t: t5, do: 'walk', path: [gate], speed: sp1, endYaw: 0, face: 'determined', surface: 'step-path' },
  { t: lineStart(6) + .3, do: 'look', face: 'worried' },
  { t: tFlicked, do: 'look', look: bulb(hG), face: 'hopeful' },
  { t: upStart, do: 'walk', path: [[gx, 16.4], porchB], speed: sp2, face: 'hopeful' },
  { t: t8 - .1, do: 'knock', n: 0, face: 'determined', yaw: 0 },
  { t: tOpened + .55, do: 'stand', face: 'hopeful', look: [gx, 5.2, gpDoor[1]] },
  { t: T('knock') + .05, do: 'stand', face: 'smile', look: [gx, 5.2, gpDoor[1]] },
  { t: tWaiting - .03, do: 'place', set: 'grand', at: doorStep(hG, 2.05), yaw: 0 }, { t: tWaiting - .02, do: 'hug', face: 'smile' },
  // the next morning: on his own porch, the light clicks on, Grandpa walks up with a pie
  { t: t10 - .03, do: 'place', set: 'home', at: standB, yaw: 180 }, { t: t10 - .02, do: 'look', face: 'neutral', look: bulb(hB) },
  { t: tOn2 + .2, do: 'look', face: 'hopeful', look: [-30, 4, 8] }, { t: T('too') + .25, do: 'cheer', face: 'smile' }]);

// Grandpa: the memory (suitcase), the doorway, the armchair, the hug, the morning visit (pie)
{ const [fx, fz] = doorStep(hB, 1.2);
  act(gpBag, [{ t: 0, do: 'place', set: 'home', at: [fx, fz], yaw: 180, hidden: true }, { t: T('not') - .02, do: 'place', set: 'home', at: [fx + .2, fz], yaw: 180 },
    { t: T('not'), do: 'walk', path: [[fx, 15.8]], speed: 5.5, face: 'sad' }, { t: Math.min(T('moved') - .1, T('not') + 1), do: 'wave', yaw: 0, face: 'hopeful' },
    { t: lineStart(4) - .02, do: 'idle', hidden: true }]); }
act(gp, [{ t: 0, do: 'place', set: 'grand', at: gpDoor, yaw: 180, hidden: true }, { t: tOpened + .3, do: 'idle', face: 'hopeful', look: [gx, 4.4, porchB[1]] },
  { t: T('knock') + .05, do: 'idle', face: 'smile', look: [gx, 4.4, porchB[1]] },
  { t: t9 - .03, do: 'place', set: 'living', at: [0, -2.9], yaw: 180 }, { t: t9 - .02, do: 'sit', drop: 0, face: 'neutral', look: [0, 6, -12] },
  { t: T('three', 2) - .1, do: 'sit', drop: 0, face: 'hopeful', look: [0, 6.5, -12] },
  { t: tWaiting - .03, do: 'place', set: 'grand', at: doorStep(hG, .9), yaw: 180 }, { t: tWaiting - .02, do: 'hug', face: 'cry' }]);
act(gpPie, [{ t: 0, do: 'place', set: 'home', at: [-26, 8.6], yaw: 90, hidden: true },
  { t: t10 - .02, do: 'walk', path: [[sitB[0] - 1, 8.6]], speed: 5.2, face: 'smile' }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (t, set, look, cam, o = {}) => shot({ t, set, look, cam, ...o });
// L0 hook: the porch light turns on by itself as the pizza guy comes up the path
S(0, 'street', 'dusk', { pos: [-1.2, 3.6, -7], look: [-2.4, 4.6, 19], pos2: [-1.4, 3.8, -3.5], fov: 40 }, { ext: 40, lights: [porchLamp(hA)], tag: 'hook wide' });
S(T('porch'), 'street', 'dusk', { pos: [-1.2, 4.1, 17.2], look: bulb(hA), pos2: [-.9, 4.3, 18.4], fov: 32 }, { lights: [porchLamp(hA, 18, 10)], tag: 'bulb xclose' });
S(T('by'), 'street', 'dusk', { on: 'pizza', at: 'head', size: 'medium', side: 70, move: 'track', lookY: .8 }, { lights: [porchLamp(hA)], tag: 'pizza guy looks up' });
S(T('someone'), 'street', 'dusk', { pos: [-7.5, 7, 3], look: [-2.6, 4.2, 21], pos2: [-6.8, 6.6, 5.5], fov: 42 }, { lights: [porchLamp(hA), { at: L2W(hA, 2.6, 3.5, 1.5), i: 18, r: 10 }], tag: 'door opens' });
// L1 Missus Patel
S(lineStart(1), 'street', 'dusk', { pos: [-56, 4, 0], look: [-49.5, 5.5, 20], pos2: [-55, 4.2, 2.5], fov: 40 }, { ext: 40, lights: [porchLamp(hP)], tag: 'patel wide' });
S(tGlows, 'street', 'dusk', { on: 'patel', at: 'head', size: 'medium', side: 20, move: 'push', amt: .1, lookY: .4 }, { lights: [porchLamp(hP)], tag: 'patel light glows' });
S(T('sunday'), 'street', 'dusk', { on: 'patel', at: 'chest', size: 'full', side: -30, move: 'drift', amt: 8 }, { lights: [porchLamp(hP)], tag: 'patel waits' });
S(T('grandkids'), 'street', 'dusk', { on: 'kid1', at: 'chest', size: 'full', side: -30, height: 1.5, move: 'track' }, { ext: 40, lights: [porchLamp(hP)], tag: 'kids run' });
S(Math.max(tShow, window.__hug - .45), 'street', 'dusk', { pos: [-55, 4.5, 11], look: [-50.6, 3.2, 18.6], pos2: [-54.4, 4.3, 12.5], fov: 38 }, { lights: [porchLamp(hP)], tag: 'patel hug' });
// L2 the pizza place
S(lineStart(2), 'street', 'night', { pos: [52, 3.5, 6], look: [64, 6, -21], pos2: [55, 3.8, 3], fov: 42 }, { ext: 40, lights: [{ at: [62, 4, -17], i: 40, r: 22 }], tag: 'pizza place wide' });
S(T('never'), 'street', 'night', { pos: [65, 7.6, -4], look: [64, 8, -21.6], pos2: [64.6, 7.8, -6.5], fov: 34 }, { lights: [{ at: [62, 4, -17], i: 40, r: 22 }], tag: 'sign' });
// L3 B alone on the dark porch; the memory of Grandpa leaving
S(t3, 'home', 'night', { pos: [6, 9, 2], look: [-2.4, 2.2, 17.5], pos2: [5, 8, 4], fov: 40 }, { ext: 34, lights: [{ at: [-2.6, 9, 12], i: 10, r: 20, color: '#9fb6ff' }], tag: 'B alone wide' });
S(T('turned'), 'home', 'night', { pos: [-1.3, 4.1, 17.6], look: bulb(hB), pos2: [-1, 4.3, 18.6], fov: 32 }, { tag: 'B dark bulb' });
S(T('three'), 'home', 'night', { on: 'B', at: 'head', size: 'close', side: 15, move: 'push', amt: .12, lookY: .1 }, { lights: [{ at: [-2.6, 7, 10], i: 14, r: 14, color: '#9fb6ff' }], tag: 'B sad close' });
S(T('not'), 'home', 'golden', { pos: [4, 4.5, 2], look: [-2.6, 4, 15], pos2: [3, 4.4, 4], fov: 40 }, { grade: 'warm', ext: 34, tag: 'memory wide' });
S(T('moved'), 'home', 'golden', { pos: [-5.4, 5.2, 19.6], look: [-2.6, 4.3, 15.8], pos2: [-5, 5.1, 19], fov: 36 }, { grade: 'warm', tag: 'memory grandpa waves' });
S(T('across'), 'home', 'golden', { on: 'B', at: 'chest', size: 'full', side: -35, move: 'drift', amt: 6 }, { grade: 'warm', tag: 'memory B waves' });
// L4 the decision
S(lineStart(4), 'home', 'night', { on: 'B', at: 'chest', size: 'full', side: 25, move: 'push', amt: .08 }, { lights: [{ at: [-2.6, 7, 10], i: 14, r: 14, color: '#9fb6ff' }], tag: 'B stands' });
S(T('be'), 'home', 'night', { on: 'B', at: 'head', size: 'close', side: -10, height: -1.2, move: 'push', amt: .15, lookY: .3 }, { lights: [{ at: [-2.6, 6, 13], i: 16, r: 14, color: '#9fb6ff' }], tag: 'B determined low' });
S(tVisits, 'home', 'night', { pos: [10, 3.2, 3.5], look: [-2, 2.8, 12], pos2: [12, 3.2, 4], look2: [6, 2.8, 9], fov: 42 }, { ext: 34, tag: 'B sets off' });
// L5 the long walk
S(t5, 'grand', 'night', { on: 'B', at: 'chest', size: 'full', side: -90, move: 'track', zoom: 1.1 }, { ext: 30, tag: 'walk track side' });
S(T('twelve'), 'grand', 'night', { on: 'B', at: 'chest', size: 'wide', side: 200, height: 9, move: 'track', zoom: .8 }, { ext: 44, tag: 'walk wide behind' });
S(T('dark', 2), 'grand', 'night', { on: 'B', at: 'head', size: 'medium', side: 20, height: -1.5, move: 'track' }, { lights: [{ at: [20, 7, 2], i: 22, r: 40, color: '#a9c0ff' }], tag: 'walk low front' });
// L6 every porch is black
S(lineStart(6), 'grand', 'night', { pos: [30, 18, -14], look: [0, 3, 14], pos2: [24, 17, -14], fov: 46 }, { ext: 60, tag: 'dark street wide' });
S(T('street'), 'grand', 'night', { on: 'B', at: 'head', size: 'close', side: -30, height: -1, move: 'track', lookY: .4 }, { lights: [{ at: [8, 7, 2], i: 22, r: 40, color: '#a9c0ff' }], tag: 'B worried' });
// L7 the light flicks on
S(t7, 'grand', 'night', { pos: [gx + 4, 3.6, 1.5], look: [gx, 4.8, 21], pos2: [gx + 3.4, 3.8, 3.5], fov: 40 }, { ext: 36, lights: [porchLamp(hG, 34, 20)], tag: 'light flicks on' });
S(T('brighter'), 'grand', 'night', { on: 'B', at: 'head', size: 'close', side: 12, move: 'track', lookY: .2 }, { lights: [porchLamp(hG, 40, 26)], tag: 'B lit face' });
S(T('moon'), 'grand', 'night', { pos: [-14, 22, -20], look: [-2, 2, 18], pos2: [-14, 26, -24], look2: [-2, 6, 18], fov: 44 }, { ext: 60, lights: [porchLamp(hG, 40, 26)], tag: 'one bright porch' });
// L8 the door opens before B can knock
S(t8, 'grand', 'night', { pos: [gx - 6, 8.5, 6], look: [gx, 4.2, 21.4], pos2: [gx - 5.4, 8, 8.5], fov: 38 }, { lights: [porchLamp(hG, 34, 20), { at: L2W(hG, 2.6, 4, 1.8), i: 22, r: 10 }], tag: 'door opens OTS' });
S(T('before', 2), 'grand', 'night', { on: 'B', at: 'head', size: 'xclose', side: -50, move: 'push', amt: .08 }, { lights: [porchLamp(hG, 34, 20), { at: L2W(hG, 2.6, 4, 1.8), i: 30, r: 12 }], tag: 'B fist raised' });
S(T('knock'), 'grand', 'night', { on: 'gp', at: 'head', size: 'close', side: 35, move: 'push', amt: .1, lookY: .1 }, { lights: [porchLamp(hG, 30, 16), { at: L2W(hG, 2.6, 5, 4), i: 20, r: 10 }], tag: 'grandpa smiles' });
// L9 he had been waiting by the window
S(t9, 'living', 'interior', { pos: [8, 8.5, 6.5], look: [0, 4, -7], pos2: [7, 8, 5], fov: 42 }, { ext: 20, lights: [{ at: [4.2, 6, -5.6], i: 40, r: 22 }, { at: [0, 6, -7.5], i: 12, r: 14, color: '#9fb6ff' }], tag: 'living wide' });
S(T('window'), 'living', 'interior', { pos: [1.6, 5.6, 1.5], look: [0, 6, -9], pos2: [1.2, 5.6, -.2], fov: 38 }, { ext: 20, lights: [{ at: [4.2, 6, -5.6], i: 40, r: 22 }, { at: [0, 6, -7.5], i: 12, r: 14, color: '#9fb6ff' }], tag: 'over shoulder window' });
S(T('three', 2), 'living', 'interior', { on: 'gp', at: 'head', size: 'close', side: 0, move: 'push', amt: .1 }, { ext: 20, lights: [{ at: [3, 6, -6], i: 30, r: 16 }, { at: [0, 6, -8.5], i: 14, r: 12, color: '#9fb6ff' }], tag: 'grandpa hopeful close' });
S(tWaiting, 'grand', 'night', { pos: [gx - 3, 5.5, 13], look: [gx - .3, 4.2, 20.6], pos2: [gx - 2.6, 5.3, 14.5], fov: 36 }, { lights: [porchLamp(hG, 38, 22), { at: L2W(hG, 2.6, 4, 4), i: 22, r: 12 }], tag: 'hug orbit' });
S(T('glow'), 'grand', 'night', { pos: [gx - 6, 4, 6], look: [gx, 4.5, 19.5], pos2: [gx - 9, 9, -2], look2: [gx, 5, 19], fov: 40 }, { ext: 40, lights: [porchLamp(hG, 38, 22)], tag: 'hug wide pull' });
// L10 the next morning
S(t10, 'home', 'morning', { pos: [9, 5, -2], look: [-2, 5, 18], pos2: [8, 5, 0], fov: 42 }, { ext: 40, tag: 'morning wide' });
S(T('light', 5), 'home', 'morning', { pos: [-1.3, 4.1, 17.6], look: bulb(hB), pos2: [-1, 4.3, 18.6], fov: 32 }, { tag: 'B bulb on' });
S(T('on', 5) + .15, 'home', 'morning', { on: 'gpPie', at: 'chest', size: 'medium', side: 15, move: 'track', lookY: .6 }, { tag: 'grandpa with pie' });
S(T('too'), 'home', 'morning', { pos: [-12, 4, -8], look: [-7, 4.5, 15], pos2: [-11, 4.4, -5.5], fov: 44 }, { ext: 44, tag: 'B cheers, grandpa arrives' });
