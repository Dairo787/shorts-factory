// window-glow: "In this town, your windows glow when the people inside are happy."
// An original BloxTown story for the bloxtown-engine test. Hero: B (yellow top). Every shot starts on a word.
const { at, lineStart, DUR, place, street, house, shop, room, tree, lamp, car, person, act, porchLight, door, windowLight, shot } = window.BT;

// ------------------------------------------------------------ helpers (as in porch-light)
const L2W = (h, lx, ly, lz) => { const [x, z] = h.toSet(lx, lz); return [x, ly, z]; };
const doorStep = (h, lz) => { const [x, , z] = L2W(h, 2.6, 0, lz); return [x, z]; };
const winGlow = (h, i = 22, r = 16) => ({ at: L2W(h, 0, 5, -1.5), i, r, color: '#ffcf8a' });
const T = (w, n = 1) => at(w, n);

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const theo = person('theo', { skin: 'light', shirt: '#4f9a6a', shirtStyle: 'hoodie', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'curly', hairColor: '#c9862f', scale: .85 });
const mom = person('mom', { skin: 'light', shirt: '#c96a8a', shirtStyle: 'dress', pants: '#c96a8a', hair: 'long', hairColor: '#c9862f' });
const dad = person('dad', { skin: 'brown', shirt: '#3d7cc9', shirtStyle: 'tee', pants: '#2f3a52', hair: 'short', hairColor: '#1d1a1a' });
const kid = person('kid', { skin: 'brown', shirt: '#e86a5a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', hair: 'curly', hairColor: '#1d1a1a', scale: .72 });

// ------------------------------------------------------------ sets
place('town');   // the hook house, the bakery, the Parkers
const [h0, , , hP] = street('town', { len: 320, houses: [{ x: 0, side: 1, id: 'H', color: '#a9d3e8' }, { x: 24, side: 1 }, { x: -24, side: 1 }, { x: -48, side: 1, id: 'P', color: '#f2b8b0', door: '#2f5f8f' },
  { x: 48, side: 1 }, { x: -72, side: 1 }, { x: -60, side: -1 }, { x: -36, side: -1 }, { x: -12, side: -1 }, { x: 12, side: -1 }],
  lamps: [-36, 12, { x: 80, side: -1 }, { x: -12, side: -1 }], trees: [-12, 36, -60, { x: 24, side: -1 }, { x: -48, side: -1 }] });
shop('town', 64, -22, -1, { sign: 'BAKERY', color: '#e8b04a', awning: '#c0392b' });
place('home');   // B's house (north) and Theo's house across the street (south)
const [hB, hT] = street('home', { len: 300, houses: [{ x: 0, side: 1, id: 'B', color: '#bfe0b2', door: '#9b2f2a' }, { x: 0, side: -1, id: 'T', color: '#e8d6a8', door: '#3d5f8f' },
  { x: 24, side: 1 }, { x: -24, side: 1 }, { x: 48, side: 1 }, { x: -48, side: 1 }, { x: 24, side: -1 }, { x: -24, side: -1 }, { x: 48, side: -1 }, { x: -48, side: -1 }],
  lamps: [-36, 36, { x: -12, side: -1 }, { x: 36, side: -1 }], trees: [12, -12, { x: 12, side: -1 }, { x: -36, side: -1 }] });
car('home', -14, 3.6, '#c0392b', 90);
const bed = place('bedroom', { ground: false }); window.BT.box(bed, window.BT.grassMat(), 0, -.5, -120, 400, 1, 200, { cast: false });
room('bedroom', { w: 18, d: 16, h: 11, winX: 0, wall: '#d6e2ef', curtain: '#3d5f8f', rug: '#e8c33a' });

// ------------------------------------------------------------ timing
const t1 = lineStart(1), t2 = lineStart(2), t3 = lineStart(3), t4 = lineStart(4), t5 = lineStart(5), t6 = lineStart(6);
const t7 = lineStart(7), t8 = lineStart(8), t9 = lineStart(9), t10 = lineStart(10);

// ------------------------------------------------------------ lights and doors
windowLight(h0, [[0, 0], [T('happy'), 1]]);
windowLight(hP, [[0, 1], [T('flicker'), 1, true], [T('argue'), 1, true], [T('dishes'), 1, true]]);
windowLight(hT, [[0, 0], [T('time'), 1]]);
porchLight(h0, [[0, 1]]); porchLight(hT, [[0, 0]]);
door(hT, [[0, 0]]);

// ------------------------------------------------------------ action
// hook: a dad comes home, his kid runs out, the hug; the windows light up
{ const [hx] = doorStep(h0, 0);
  act(dad, [{ t: 0, do: 'place', set: 'town', at: [hx, 12.5], yaw: 0 }, { t: 0, do: 'walk', path: [[hx, 16.6]], speed: 5, face: 'smile' }, { t: .9, do: 'hug', face: 'smile', yaw: 0 }]);
  act(kid, [{ t: 0, do: 'place', set: 'town', at: [hx, 19.6], yaw: 180 }, { t: 0, do: 'run', path: [[hx, 18.3]], speed: 6, face: 'smile' }, { t: .9, do: 'hug', face: 'smile', yaw: 180 }]); }

// B: watches the dark house, walks over, plays with Theo, at his bedroom window that night
const [bx] = doorStep(hB, 0), [tx] = doorStep(hT, 0), theoSit = doorStep(hT, 4.25), toTheo = [tx, theoSit[1] + 2.2];
act(B, [{ t: 0, do: 'place', set: 'home', at: doorStep(hB, 2.6), yaw: 180, hidden: true },
  { t: t3 - .02, do: 'place', set: 'home', at: doorStep(hB, 2.6), yaw: 180 }, { t: t3, do: 'look', face: 'worried', look: [tx, 4, -20] },
  { t: t5 - .02, do: 'place', set: 'home', at: [bx, 8.6], yaw: 180 }, { t: t5, do: 'walk', path: [[tx - 1, -8.6], toTheo], speed: 9, face: 'hopeful' },
  { t: T('play') - .1, do: 'wave', face: 'smile', yaw: 180 },
  { t: t7 - .02, do: 'place', set: 'home', at: [-6, -8.6], yaw: 90 }, { t: t7, do: 'run', path: [[34, -8.6], [-10, -8.6]], speed: 12, face: 'smile' },
  { t: t8 - .02, do: 'place', set: 'home', at: [tx - 1, -8.6], yaw: 180 }, { t: t8, do: 'wave', face: 'smile' },
  { t: t9 - .02, do: 'place', set: 'bedroom', at: [0, -5.6], yaw: 180 }, { t: t9, do: 'look', face: 'neutral', look: [0, 5.5, -12] },
  { t: T('first'), do: 'look', face: 'hopeful', look: [0, 5.5, -12] }, { t: T('glowing') - .1, do: 'look', face: 'smile', look: [0, 6, -12] }]);
act(theo, [{ t: 0, do: 'place', set: 'home', at: theoSit, yaw: 0, hidden: true },
  { t: t4 - .02, do: 'place', set: 'home', at: theoSit, yaw: 0 }, { t: t4, do: 'sit', drop: 1.5, slump: true, face: 'sad' },
  { t: T('play') - .1, do: 'sit', drop: 1.5, face: 'hopeful', look: [tx, 4, toTheo[1]] },
  { t: t6, do: 'sit', drop: 1.5, face: 'hopeful' }, { t: T('friend') - .1, do: 'sit', drop: 1.5, face: 'smile' },
  { t: t7 - .02, do: 'place', set: 'home', at: [-6, -10], yaw: 90 }, { t: t7, do: 'run', path: [[33, -10], [-11, -10]], speed: 11.5, face: 'smile' },
  { t: t8 - .02, do: 'place', set: 'home', at: doorStep(hT, 2.2), yaw: 0 }, { t: T('waved') - .1, do: 'wave', face: 'smile' }, { t: t9 - .02, do: 'idle', hidden: true }]);
act(mom, [{ t: 0, do: 'place', set: 'home', at: L2W(hT, 1.0, 0, 1.0).filter((_, i) => i !== 1), yaw: 0, hidden: true },
  { t: t8 - .02, do: 'place', set: 'home', at: L2W(hT, 1.0, 0, 1.0).filter((_, i) => i !== 1), yaw: 0 }, { t: t8, do: 'wave', face: 'smile' }, { t: t9 - .02, do: 'idle', hidden: true }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (t, set, look, cam, o = {}) => shot({ t, set, look, cam, ...o });
const [hx] = doorStep(h0, 0);
// L0 hook: the hug at the door, the windows light up
S(0, 'town', 'dusk', { pos: [6, 5.5, 4], look: [hx, 4.2, 17.5], pos2: [5.4, 5.5, 5.5], fov: 42 }, { ext: 34, lights: [{ at: [hx + 3, 5.5, 14], i: 20, r: 12 }], tag: 'hook: dad home, hug' });
S(T('glow'), 'town', 'dusk', { pos: [2, 6, -3], look: [-1, 7, 20], pos2: [2, 6.4, 0], fov: 42 }, { ext: 40, tag: 'house, windows dark' });
S(T('happy'), 'town', 'dusk', { pos: [1, 9, -8], look: [-1, 7.5, 20], pos2: [1, 9.5, -12], fov: 44 }, { ext: 44, lights: [winGlow(h0, 40, 24)], flash: true, tag: 'windows burst on' });
// L1 the bakery never goes dark
S(t1, 'town', 'night', { pos: [52, 3.5, 6], look: [64, 6, -21], pos2: [55, 3.8, 3], fov: 42 }, { ext: 40, lights: [{ at: [62, 4, -17], i: 40, r: 22 }], tag: 'bakery wide' });
S(T('never'), 'town', 'night', { pos: [65, 7.6, -4], look: [64, 8, -21.6], pos2: [64.6, 7.8, -6.5], fov: 34 }, { lights: [{ at: [62, 4, -17], i: 40, r: 22 }], tag: 'bakery sign' });
// L2 the Parkers' windows flicker when they argue
S(t2, 'town', 'night', { pos: [-50, 5, 2], look: [-49, 7, 20], pos2: [-50, 5.2, 4], fov: 42 }, { ext: 40, lights: [winGlow(hP)], tag: 'parkers house' });
S(T('argue'), 'town', 'night', { pos: [-46, 8, 10], look: [-49.5, 8, 18], pos2: [-46.5, 8, 11], fov: 36 }, { lights: [winGlow(hP)], tag: 'parkers window flickers' });
// L3 the new house has been dark since they moved in
S(t3, 'home', 'dusk', { pos: [-12, 7, 14], look: [2, 4, -20], pos2: [-10, 7, 13], fov: 42 }, { ext: 40, tag: 'dark house across the street' });
S(T('dark', 2), 'home', 'dusk', { on: 'B', at: 'head', size: 'close', side: 20, move: 'push', amt: .1 }, { tag: 'B looks across' });
S(T('moved'), 'home', 'dusk', { pos: [4, 5, -6], look: [1, 7, -21], pos2: [3.6, 5.4, -8], fov: 40 }, { ext: 34, tag: 'dark windows' });
// L4 the boy alone on his steps
S(t4, 'home', 'morning', { pos: [8, 5, -5], look: [tx, 2.5, -17.5], pos2: [7, 5, -6.5], fov: 40 }, { ext: 34, tag: 'theo alone wide' });
S(T('alone'), 'home', 'morning', { on: 'theo', at: 'head', size: 'close', side: 15, move: 'push', amt: .12 }, { tag: 'theo sad' });
// L5 B walks over and asks him to play
S(t5, 'home', 'morning', { on: 'B', at: 'chest', size: 'full', side: 200, height: 1.5, move: 'track' }, { ext: 34, tag: 'B walks over' });
S(T('asked'), 'home', 'morning', { pos: [tx - 9, 4.6, -10], look: [tx, 3.4, -16.6], pos2: [tx - 8.4, 4.6, -10.6], fov: 40 }, { tag: 'B waves, theo looks up' });
// L6 Theo
S(t6, 'home', 'morning', { pos: [tx + 1.2, 4.6, -12], look: [tx, 3.2, -17.75], pos2: [tx + 1, 4.5, -12.8], fov: 34 }, { tag: 'theo hopeful' });
S(T('friend'), 'home', 'morning', { on: 'B', at: 'head', size: 'close', side: 15, move: 'push', amt: .1 }, { tag: 'B smiles' });
// L7 racing up and down until the lamps come on
S(t7, 'home', 'dusk', { on: 'B', at: 'chest', size: 'full', side: -90, move: 'track', zoom: 1.2 }, { ext: 30, tag: 'race track side' });
S(T('down'), 'home', 'dusk', { on: 'B', at: 'chest', size: 'wide', side: 20, height: 4, move: 'track', zoom: .7 }, { ext: 44, tag: 'race wide' });
S(T('lamps'), 'home', 'dusk', { pos: [-20, 16, 14], look: [6, 2, -10], pos2: [-22, 18, 16], fov: 46 }, { ext: 60, tag: 'street lamps on' });
// L8 his mom calls him in; he waves from the door
S(t8, 'home', 'dusk', { pos: [tx - 1, 4.2, -9.5], look: [tx, 4.2, -20.5], pos2: [tx - 1, 4.3, -11], fov: 40 }, { lights: [{ at: L2W(hT, 2.6, 4, 2), i: 22, r: 10 }], tag: 'mom at the door' });
S(T('waved'), 'home', 'dusk', { on: 'theo', at: 'head', size: 'medium', side: 10, move: 'push', amt: .1 }, { lights: [{ at: L2W(hT, 2.6, 4.5, 4), i: 20, r: 10 }], tag: 'theo waves' });
// L9 that night, B at the window
S(t9, 'bedroom', 'interior', { pos: [3, 6, 4], look: [0, 5.5, -8], pos2: [2.2, 5.8, 2.5], fov: 40 }, { ext: 20, lights: [{ at: [0, 6, -6.5], i: 14, r: 14, color: '#9fb6ff' }, { at: [5, 8, 3], i: 16, r: 18 }], tag: 'B at the window' });
// L10 every window in his house is glowing
S(t10, 'home', 'night', { pos: [-2, 6, 4], look: [1, 6, -21], pos2: [-1.5, 6.2, 1.5], fov: 42 }, { ext: 40, lights: [winGlow(hT, 36, 26)], tag: 'theo house glowing' });
S(T('window', 2), 'bedroom', 'interior', { on: 'B', at: 'head', size: 'close', side: 20, move: 'push', amt: .1 }, { ext: 20, lights: [{ at: [0, 6, -7], i: 30, r: 14, color: '#ffcf8a' }], tag: 'B smiles at the window' });
S(T('glowing'), 'home', 'night', { pos: [6, 14, 12], look: [1, 5, -20], pos2: [5, 15.5, 15], fov: 44 }, { ext: 50, lights: [winGlow(hT, 36, 26)], tag: 'final wide' });
