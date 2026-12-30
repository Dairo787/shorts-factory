// BloxTown writer library for cinema stories (story.js whose first line is "// cinema"). A story only says who is where
// doing what; the places, camera, framing and sounds come from here. build.py imports it for the story and calls __done()
// after it. Everything is worked out once, at build time, and every frame is a pure function of t (8 parts render in parallel).
// Guide for writers: bloxtown-engine/DAILY.md.
import { THREE, V, DEG, PI, TAU, DUR, at, lineStart, clamp, lerp, smooth, hash, plastic, canvasTex, box, cyl, sph, glow, pool, sets, house, tree, lamp, fence, car, sign,
  actors, shade, LOOKS, bt, EASE, POSE, add, mixPose, pup, newActor, S, snd, bed, fx, dyn, shake, whip, facet, basic, grp, mesh, inst, pines, rocks, ground, peaks,
  clouds, parts, burst, confetti, crowd, townHall, bunting, goldKey, rocketCar, bathtub, bicycle, fireTruck, PARTY } from './cinema.js';
import { furniture, support, shape, platform, settle, thingBoxes, personBoxes, stand, holdAt, check } from './placement.js';

const W_PX = 1080, H_PX = 1920;
const fail = (m) => { throw new Error('story: ' + m); };
const names = (o) => Object.keys(o).join(', ');

// ------------------------------------------------------------ words -> times
const w = (word, n = 1) => at(word, n);              // start of the n-th time the word is spoken
const L = (i) => lineStart(i);                       // start of narration line i (0 = first)

// ------------------------------------------------------------ people
const P = (skin, shirt, shirtStyle, pants, hair, hairColor, o = {}) => ({ skin, shirt, shirtStyle, pants, hair, hairColor, shoes: '#2a2a2e', ...o });
const PEOPLE = {
  hero: P('#c68a5e', '#f2c230', 'hoodie', '#3d5f8f', 'swoop', '#5a3a22', { scale: .9, shoes: '#f4f1ea' }),   // the narrator: the only yellow top
  mum: P('#f2c9a0', '#d1556a', 'cardigan', '#3a3f58', 'long', '#7a3b22', { shirt2: '#f7f4ee' }),
  dad: P('#c68a5e', '#3d7cc9', 'tee', '#5a4636', 'short', '#2a1c18', { scale: 1.06 }),
  sister: P('#ffd9b3', '#8a5fc9', 'dress', '#8a5fc9', 'bun', '#3b2a20', { scale: .78, shoes: '#e86aa0' }),
  brother: P('#f2c9a0', '#4fae63', 'stripes', '#2f3a52', 'short', '#a5622a', { shirt2: '#e8f4e0', scale: .76 }),
  friend: P('#8d5a3a', '#2fa7a0', 'hoodie', '#4b4f5c', 'curly', '#1f1a1a', { scale: .9 }),
  kid: P('#ffd9b3', '#e2574c', 'tee', '#3f5d4a', 'cap', '#3d7cc9', { scale: .75 }),
  gran: P('#f2c9a0', '#7fd0e8', 'dress', '#7fd0e8', 'bun', '#d8d8de', { glasses: true, scale: .92 }),
  grandpa: P('#c68a5e', '#7a8a5a', 'cardigan', '#5a4636', 'rim', '#d8d8de', { glasses: true, shirt2: '#f7f4ee' }),
  teacher: P('#8d5a3a', '#5a3590', 'cardigan', '#2a2a33', 'bun', '#1f1a1a', { glasses: true, shirt2: '#f7f4ee', scale: 1.02 }),
  boss: P('#f2c9a0', '#3a3f4c', 'cardigan', '#22222a', 'rim', '#b9bcc4', { shirt2: '#f7f4ee', scale: 1.08 }),
  neighbour: P('#ffd9b3', '#f08a3c', 'stripes', '#6a7288', 'short', '#b9bcc4', { shirt2: '#f7e0c0' }),
  chef: P('#f2c9a0', '#f7f4ee', 'apron', '#6a7288', 'short', '#a5622a', { shirt2: '#e2574c' }),
  police: P('#8d5a3a', '#2a4a90', 'tee', '#1c2440', 'cap', '#1c2440'),
  stranger: P('#c68a5e', '#6a6f7a', 'hoodie', '#3a3f4c', 'short', '#3b2a20'),
};
const FACE = { happy: 'grin', angry: 'determined', scared: 'worried', shocked: 'surprised', proud: 'smile', crying: 'cry', asleep: 'sleep', laughing: 'laugh' };
const FACES = ['neutral', 'smile', 'grin', 'laugh', 'sad', 'worried', 'surprised', 'determined', 'sleep', 'cry', 'hopeful'];

// ------------------------------------------------------------ verbs. pose(x = seconds since the action started, t)
const sn = (x, f) => Math.sin(x * f);
const SIT = { lR: -1.52, lL: -1.52, kR: 1.5, kL: 1.5, aRx: -.4, aLx: -.4, eR: -.7, eL: -.7, y: -1.15 };
const VERB = {
  stand: { pose: () => POSE.stand },
  walk: { move: 6, pose: () => POSE.stand }, run: { move: 12, pose: () => POSE.stand, face: 'determined' }, sneak: { move: 3, pose: () => ({ wx: .42, nx: -.34, aRx: -.7, aLx: -.7, eR: -1.3, eL: -1.3 }), face: 'worried' },
  sit: { pose: () => SIT, sit: 1 },
  talk: { pose: (x) => ({ aRx: -.55 + sn(x, 7) * .22, eR: -1.2 + sn(x, 9.3) * .3, aRz: -.2, aLx: -.2 + sn(x, 5.1) * .12, eL: -.55, nx: sn(x, 6) * .05 }) },
  point: { pose: (x) => ({ ...POSE.stand, aRx: -1.55 * smooth(0, .18, x), eR: -.04, aRz: -.04, wx: -.04 }), snd: [['whoosh_small', .02, -18]] },
  wave: { pose: (x) => ({ aRz: -2.5, eR: -.45 + sn(x, 11) * .5, aLz: .1, eL: -.15 }), face: 'grin', snd: [['cloth', .05, -18]] },
  gasp: { pose: (x) => mixPose(POSE.stand, POSE.gasp, EASE.back(clamp(x / .2, 0, 1))), face: 'surprised', snd: [['whoosh_small', 0, -16]] },
  cheer: { pose: (x) => ({ ...POSE.cheer, y: Math.abs(sn(x, 8)) * .7 }), face: 'laugh', snd: [['cloth', .02, -17], ['step_stone', .4, -18], ['step_stone', .79, -18]] },
  slump: { pose: (x) => mixPose(POSE.stand, POSE.slump, smooth(0, .5, x)), face: 'sad', snd: [['cloth', .1, -19]] },
  proud: { pose: () => POSE.proud, face: 'smile' }, crossed: { pose: () => POSE.crossed, face: 'determined' },
  angry: { pose: (x) => ({ aRx: -.35, aLx: -.35, eR: -1.9, eL: -1.9, aRz: -.3, aLz: .3, wx: .14, nx: -.06 + sn(x, 13) * .04 }), face: 'determined', snd: [['thud', .12, -16]] },
  think: { pose: (x) => ({ aRx: -.95, eR: -1.7, aRz: .28, aLx: -.3, eL: -1.4, aLz: -.3, nx: .08, ny: sn(x, 1.6) * .2 }), face: 'hopeful' },
  nod: { pose: (x) => ({ ...POSE.stand, nx: .12 + sn(x, 9) * .22 }), face: 'smile' }, no: { pose: (x) => ({ ...POSE.stand, ny: sn(x, 9) * .5 }), face: 'worried' },
  phone: { pose: () => ({ aRx: -.95, aRz: .22, eR: -1.55, aLz: .1, eL: -.15, nx: .34 }), hold: 'phone', snd: [['tap', .25, -18], ['tap', .5, -19]] },
  read: { pose: () => ({ aRx: -1.0, aLx: -1.0, eR: -1.1, eL: -1.1, aRz: .28, aLz: -.28, nx: .3 }), hold: 'book', both: 1, snd: [['paper', .15, -18]] },
  type: { pose: (x) => ({ aRx: -.95, aLx: -.95, eR: -.7 + sn(x, 19) * .1, eL: -.7 + sn(x, 23) * .1, nx: .22, wx: .08 }), rep: ['tap', .1, .24, -20] },
  eat: { pose: (x) => ({ aRx: -1.0 - Math.max(0, sn(x, 7)) * .35, eR: -1.75, aRz: .3, aLz: .1, eL: -.3, nx: .12 }), face: 'grin', hold: 'sandwich', rep: ['munch', .25, .9, -16] },
  dig: { pose: (x) => ({ wx: .34 + sn(x, 7) * .2, nx: -.1, aRx: -.9 + sn(x, 7) * .6, aLx: -.9 + sn(x, 7) * .6, eR: -.4, eL: -.4, lR: -.45, kR: .5, lL: .6, kL: .3 }), face: 'determined', rep: ['thud', .25, .9, -15] },
  push: { pose: () => POSE.pushLow, face: 'determined', snd: [['cloth', .05, -18]] },
  carry: { pose: () => POSE.carry, both: 1 },
  knock: { pose: (x) => ({ aRx: -1.45, eR: -1.0 - .55 * Math.abs(sn(clamp(x - .12, 0, .84), PI / .28)), aRz: -.05 }), rep: ['tap', .26, .28, -12, 3] },
  throw: { pose: (x) => ({ aRx: x < .25 ? -2.7 * smooth(0, .2, x) : lerp(-2.7, -1.1, smooth(.25, .42, x)), eR: -.5, wx: x < .25 ? -.12 : .14 }), snd: [['whoosh', .28, -13]] },
  catch: { pose: () => ({ aRx: -1.4, aLx: -1.4, eR: -.55, eL: -.55, aRz: .12, aLz: -.12 }), both: 1 },
  give: { pose: (x) => ({ aRx: -1.35 * smooth(0, .3, x), eR: -.3, wx: .06 }), snd: [['cloth', .28, -16]] },
  hug: { pose: (x) => ({ aRx: -1.45 * smooth(0, .3, x), aLx: -1.45 * smooth(0, .3, x), eR: -.6, eL: -.6, aRz: .5, aLz: -.5, wx: .1 }), face: 'laugh', snd: [['cloth', .25, -14]] },
  hide: { pose: () => ({ y: -1.15, wx: .55, nx: -.34, lR: -1.3, lL: -1.3, kR: 1.7, kL: 1.7, aRx: -.9, aLx: -.9, eR: -1.6, eL: -1.6 }), face: 'worried', snd: [['cloth', .03, -17]] },
  jump: { pose: (x) => { const k = clamp(x / .55, 0, 1); return { ...POSE.cheer, y: sn(k, PI) * 2.6 }; }, face: 'grin', snd: [['whoosh_small', .02, -16], ['thud', .55, -15]] },
  fall: { pose: () => ({ aRz: -1.5, aLz: 1.5, eR: -.3, eL: -.3, lR: -.4, kR: .5 }), fall: 1, face: 'surprised', snd: [['whoosh_small', .02, -15], ['thud', .4, -10]] },
  dance: { pose: (x) => ({ wz: sn(x, 8) * .2, wy: sn(x, 4) * .35, aRz: -1.7 - sn(x, 8) * .8, aLz: 1.7 - sn(x, 8) * .8, eR: -.8, eL: -.8, lR: Math.max(0, sn(x, 8)) * -.5, kR: Math.max(0, sn(x, 8)) * .7, lL: Math.max(0, -sn(x, 8)) * -.5, kL: Math.max(0, -sn(x, 8)) * .7, y: Math.abs(sn(x, 8)) * .25 }), face: 'laugh', rep: ['step_wood', .2, .39, -18] },
  shiver: { pose: (x, t) => ({ ...POSE.crossed, wz: sn(t, 41) * .035, nz: sn(t, 37) * .05, nx: .15 }), face: 'worried' },
  sleep: { pose: () => ({ aRz: -.1, aLz: .1 }), lie: 1, face: 'sleep' },
};
const GAIT = (d, running) => { const ph = d / (running ? 5.2 : 3.6) * TAU, s = Math.sin(ph), c = Math.cos(ph), sw = running ? .95 : .62;
  return { lR: s * sw, lL: -s * sw, kR: Math.max(0, -Math.cos(ph - .6)) * (running ? 1.3 : .7), kL: Math.max(0, Math.cos(ph - .6)) * (running ? 1.3 : .7), aRx: -s * sw * .95, aLx: s * sw * .95, eR: running ? -1.3 : -.25, eL: running ? -1.3 : -.25, y: Math.abs(c) * (running ? .3 : .14), wx: running ? .26 : .05, wy: s * .1, nx: running ? -.16 : 0 }; };

const CAST = {};
function cast(id, look, o = {}) {
  if (CAST[id]) return CAST[id];
  const base = typeof look === 'string' ? PEOPLE[look] || fail(`unknown person "${look}" (have: ${names(PEOPLE)})`) : look || PEOPLE[id] || PEOPLE.stranger;
  const a = newActor('k_' + id, { ...base, ...o });
  const h = { actor: a, id, isPerson: true };
  for (const v in VERB) h[v] = VERB[v].move
    ? (from, to, opt = {}) => ({ who: h, verb: v, at: from, to, ...opt })
    : (spot, opt = {}) => ({ who: h, verb: v, at: spot, ...opt });
  h.does = (v, spot, opt = {}) => VERB[v] ? h[v](spot, opt) : fail(`unknown action "${v}" (have: ${names(VERB)})`);
  return (CAST[id] = h);
}

// ------------------------------------------------------------ things (small objects that change place and hands)
const col = (c, o) => plastic(c, o);
const THINGS = {
  parcel: (g, c) => { box(g, col(c || '#c99a5b'), 0, .6, 0, 1.5, 1.2, 1.3); box(g, col('#d9443a'), 0, .6, 0, 1.54, 1.24, .25); },
  gift: (g, c) => { box(g, col(c || '#3fa7ff'), 0, .65, 0, 1.4, 1.3, 1.4); box(g, col('#ffd23f'), 0, .65, 0, 1.46, 1.34, .26); box(g, col('#ffd23f'), 0, .65, 0, .26, 1.34, 1.46); for (const s of [-1, 1]) sph(g, col('#ffd23f'), s * .28, 1.45, 0, .24, { s: [1.3, .7, .8] }); },
  cake: (g, c) => { cyl(g, col('#f7f4ee'), 0, .08, 0, 1.35, .14, { seg: 24 }); cyl(g, col(c || '#f5a9c0'), 0, .55, 0, 1.05, .8, { seg: 24 }); cyl(g, col('#fff6e8'), 0, 1.0, 0, 1.1, .16, { seg: 24 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cyl(g, col(PARTY[i]), Math.sin(a) * .6, 1.35, Math.cos(a) * .6, .07, .55, { seg: 6 }); glow(g, Math.sin(a) * .6, 1.72, Math.cos(a) * .6, .5, '#ffc860'); } },
  phone: (g) => { box(g, col('#1c1f2a'), 0, .5, 0, .66, 1.1, .14); box(g, col('#8fd0ff', { emissive: '#4aa8ff', ei: .9 }), 0, .52, -.09, .54, .9, .04); },
  book: (g, c) => { for (const s of [-1, 1]) { const b = box(g, col(c || '#8a3a3a'), s * .52, .3, 0, 1.05, 1.3, .12); b.rotation.y = s * .3; const p = box(g, col('#fbf6e8'), s * .5, .3, -.09, .94, 1.16, .06); p.rotation.y = s * .3; } },
  letter: (g) => { box(g, col('#fbf6e8'), 0, .45, 0, 1.2, .85, .06); box(g, col('#d9443a'), 0, .45, .05, .22, .22, .04); },
  key: (g) => { const k = goldKey(g); k.scale.setScalar(.55); k.position.y = .6; },
  bag: (g, c) => { box(g, col(c || '#3f7f5a'), 0, .6, 0, 1.2, 1.1, .7); mesh(g, new THREE.TorusGeometry(.35, .07, 6, 16, PI), col('#2a2a2e'), 0, 1.15, 0); },
  money: (g) => { for (let i = 0; i < 4; i++) box(g, col(i % 2 ? '#5fbf6a' : '#72cf7c'), 0, .1 + i * .17, 0, 1.3, .14, .7).rotation.y = (i - 1.5) * .12; box(g, col('#f7f4ee'), 0, .36, 0, .34, .75, .76); },
  coin: (g) => { cyl(g, col('#ffc62e', { rough: .25 }), 0, .45, 0, .45, .14, { seg: 24 }).rotation.x = PI / 2; },
  ball: (g, c) => { sph(g, col(c || '#e8443a'), 0, .7, 0, .7); },
  balloon: (g, c) => { sph(g, col(c || '#ff4d5e', { rough: .2 }), 0, 2.9, 0, .85, { s: [1, 1.2, 1] }); box(g, col('#ffffff'), 0, 1.2, 0, .05, 2.4, .05); },
  plate: (g) => { cyl(g, col('#f7f4ee'), 0, .07, 0, .85, .12, { seg: 24 }); sph(g, col('#c9803a'), 0, .25, 0, .42, { s: [1.2, .6, 1] }); },
  cup: (g, c) => { cyl(g, col(c || '#3d7cc9'), 0, .35, 0, .32, .7, { seg: 16 }); mesh(g, new THREE.TorusGeometry(.2, .06, 6, 12), col(c || '#3d7cc9'), .36, .38, 0); },
  trophy: (g) => { const m = col('#ffc62e', { rough: .2 }); box(g, col('#5a3a22'), 0, .15, 0, .9, .3, .9); cyl(g, m, 0, .6, 0, .12, .6); cyl(g, m, 0, 1.3, 0, .35, .9, { r2: .65, seg: 20 }); },
  hat: (g, c) => { const m = col(c || '#4b2a78'); cyl(g, m, 0, .08, 0, 1.15, .16, { seg: 24 }); cyl(g, m, 0, .85, 0, .78, 1.5, { r2: .86, seg: 24 }); cyl(g, col('#ffc62e'), 0, .32, 0, .82, .34, { seg: 24 }); },
  crown: (g) => { const m = col('#ffc62e', { rough: .2 }); cyl(g, m, 0, .25, 0, .72, .45, { seg: 20 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(g, new THREE.ConeGeometry(.18, .5, 6), m, Math.sin(a) * .6, .7, Math.cos(a) * .6); } },
  clock: (g) => { cyl(g, col('#e0443a'), 0, .9, 0, .9, .4, { seg: 28 }).rotation.x = PI / 2; cyl(g, col('#fffdf4'), 0, .9, .22, .74, .05, { seg: 28 }).rotation.x = PI / 2; box(g, col('#222'), 0, 1.16, .28, .09, .55, .03); box(g, col('#222'), .18, .9, .28, .4, .09, .03); for (const s of [-1, 1]) sph(g, col('#e0443a'), s * .55, 1.75, 0, .26); },
  bucket: (g, c) => { cyl(g, col('#aab4c2'), 0, .6, 0, .55, 1.1, { r2: .7, seg: 18 }); cyl(g, col(c || '#3fa7ff'), 0, 1.16, 0, .68, .06, { seg: 18 }); },
  sandwich: (g) => { box(g, col('#e8c48a'), 0, .34, 0, .8, .18, .6); box(g, col('#5fbf6a'), 0, .2, 0, .86, .1, .66); box(g, col('#e8c48a'), 0, .08, 0, .8, .16, .6); },
  stool: (g) => { box(g, col('#8a5a3a'), 0, .68, 0, 1.7, .22, 1.4); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, col('#5a3a22'), a * .65, .29, b * .5, .18, .58, .18); },
  remote: (g) => { box(g, col('#22222a'), 0, .4, 0, .34, .9, .2); sph(g, col('#e0443a'), 0, .7, .12, .08); },
};
let PN = 0;
function thing(kind, o = {}) {
  const build = typeof kind === 'function' ? kind : THINGS[kind] ? (g) => THINGS[kind](g, o.color) : fail(`unknown thing "${kind}" (have: ${names(THINGS)}; or pass a function that builds it)`);
  const h = { isThing: true, id: ++PN, per: {}, scale: o.scale ?? 1, name: typeof kind === 'string' ? kind : 'prop' };
  h.in = (set) => h.per[set] ??= (() => { const g = dyn(set, grp(sets[set])); g.visible = false; g.userData.prop = 1; const inner = grp(g); inner.scale.setScalar(h.scale); build(inner); return g; })();
  h.at = (spot, opt = {}) => ({ thing: h, at: spot, ...opt });
  h.fly = (from, to, opt = {}) => ({ thing: h, from, to, ...opt });
  return h;
}

// ------------------------------------------------------------ places
const BASE = { center: [0, 0], left: [-2.4, .4], right: [2.4, .4], far_left: [-8, 0], far_right: [8, 0], back: [0, -4], back_left: [-4, -4], back_right: [4, -4], front: [0, 3.5], front_left: [-2.6, 3.5], front_right: [2.6, 3.5] };
const PLACES = {};
const sky = (g, o) => Object.assign({ indoor: false, ground: 'stone', bed: 'country', db: -25, light: 'day', echo: 0, spots: {} }, o);
const slab = (g, c, o = {}) => { const m = box(g, plastic(c, { rough: .92 }), 0, -.5, 0, o.w || 500, 1, o.d || 500, { cast: false }); m.userData.ground = true; return m; };
const strip = (g, c, x, z, sx, sz, y = .02) => box(g, plastic(c, { rough: .9 }), x, y / 2, z, sx, y, sz, { cast: false });
const skyline = (g, z, cols, o = {}) => { for (let i = -6; i <= 6; i++) { const h = (o.h ?? 12) + hash(i + 9, 71) * (o.v ?? 12), x = i * (o.gap ?? 13); box(g, plastic(cols[(i + 6) % cols.length]), x, h / 2 + (o.y ?? 0), z - hash(i + 9, 72) * 6, (o.gap ?? 13) - 2.5, h, 8, { cast: false });
  for (let r = 0; r < Math.floor(h / 4) - 1; r++) for (const s of [-1, 1]) box(g, plastic('#4a6a8c', { emissive: '#ffd98a', ei: o.lit ?? .2 }), x + s * 2.4, (o.y ?? 0) + 3 + r * 4, z - hash(i + 9, 72) * 6 + 4.1, 2.2, 2.4, .2, { cast: false }); } };
const ring = (set, n, r0, r1, seed) => Array.from({ length: n }, (_, i) => { const a = PI * .55 + hash(i, seed) * PI * .9, d = r0 + hash(i, seed + 1) * (r1 - r0); return [Math.sin(a) * d * 1.5, Math.cos(a) * d, .8 + hash(i, seed + 2) * .9]; });

PLACES.street = (g, id) => { slab(g, '#64a844'); strip(g, '#b9b6ae', 0, 2, 120, 12); strip(g, '#3b3d44', 0, -10.5, 220, 11, .04); for (let x = -90; x < 90; x += 6) strip(g, '#e8c33a', x, -10.5, 3, .35, .07);
  for (let i = -4; i <= 4; i++) house(id, i * 21, -28, -1); for (const x of [-22, -9.5, 12, 26]) tree(id, x, -18, 1); for (const x of [-14, 14]) lamp(id, x, -4.6, 1); car(id, -20, -8, '#c0392b', 90); car(id, 24, -13, '#3d7cc9', 90); clouds(id, 7);
  return sky(g, { bed: 'country', spots: { car: [-12, -3], curb: [0, -3.6] } }); };
PLACES.yard = (g, id) => { slab(g, '#64a844'); strip(g, '#c9c0ac', 0, 3, 5.4, 20);
  const wall = plastic('#f3d98b', { rough: .8 }), tr = plastic('#f7f4ee'); for (const s of [-1, 1]) { box(g, wall, s * 9.6, 6, -7.4, 14.8, 12, 1); box(g, tr, s * 8, 5.4, -6.8, 4.6, 4.4, .2); box(g, plastic('#3b5a7c', { emissive: '#ffd98a', ei: .35 }), s * 8, 5.4, -6.68, 4, 3.8, .1, { cast: false }); box(g, tr, s * 2.45, 4, -6.8, .5, 8, .4); }
  box(g, wall, 0, 10, -7.4, 4.4, 4, 1); box(g, tr, 0, 8.2, -6.8, 5.4, .5, .4); const rf = plastic('#a5473a'); const r = box(g, rf, 0, 13, -7, 36, 1, 5); r.rotation.x = .45; box(g, plastic('#2a2030', { emissive: '#ffcf8a', ei: .4 }), 0, 4, -8.6, 4.4, 8, .2);
  const hinge = dyn(id, grp(g, -2.2, 0, -7), true); box(hinge, plastic('#3f7f78', { rough: .5 }), 2.2, 4, 0, 4.4, 8, .3); sph(hinge, plastic('#ffc62e'), 3.7, 3.8, .3, .22); g.userData.door = hinge;
  for (const s of [-1, 1]) { fence(id, s < 0 ? -22 : 9, s < 0 ? -9 : 22, 6.5); tree(id, s * 17, -3, 1.1); house(id, s * 30, -20, -1); } for (let i = 0; i < 16; i++) sph(g, plastic(PARTY[i % 6]), (i % 2 ? 1 : -1) * (4 + hash(i, 5) * 9), .5, -5.6 + hash(i, 6), .35); clouds(id, 6);
  return sky(g, { bed: 'country', spots: { door: [0, -4.8], step: [0, -3], path: [0, 3], mailbox: [-5.5, 3] } }); };
PLACES.plaza = (g, id) => { slab(g, '#cfc6b4'); for (let i = -5; i <= 5; i++) strip(g, '#bdb3a0', i * 7, 0, .25, 90, .03); townHall(id, 0, -34); bunting(id, [-24, 15, -10], [0, 15, -12]); bunting(id, [0, 15, -12], [24, 15, -10]);
  for (const s of [-1, 1]) { for (const z of [-4, -18]) tree(id, s * 19, z, 1.2); lamp(id, s * 11, -8, 1); } clouds(id, 7); return sky(g, { bed: 'crowd_bed', db: -27, light: 'day', spots: { steps: [0, -10], fountain: [-9, -6] } }); };
PLACES.park = (g, id) => { slab(g, '#6cb04a'); strip(g, '#d9caa4', 0, 1, 140, 5); pines(id, ring(id, 30, 26, 60, 31)); for (const [x, z] of [[-13, -9], [14, -11], [-22, -2], [23, -4]]) tree(id, x, z, 1.2); cyl(g, plastic('#4fa8e0', { rough: .1 }), 9, .05, -12, 7, .1, { seg: 32, cast: false });
  const wd = plastic('#8a5a3a'); box(g, wd, -5.5, 1.3, -3.4, 4.6, .35, 1.6); box(g, wd, -5.5, 2.6, -4.2, 4.6, 1.5, .25); for (const s of [-1, 1]) box(g, plastic('#2d3038'), -5.5 + s * 2, .6, -3.4, .25, 1.2, 1.4); clouds(id, 8);
  return sky(g, { bed: 'country', ground: 'soft', spots: { bench: [-5.5, -2.9], tree: [-11, -6], pond: [6, -5] } }); };
PLACES.schoolyard = (g, id) => { slab(g, '#8a8f98'); strip(g, '#f2f0ea', 0, -5, 30, .3, .03); box(g, plastic('#c9553f'), 0, 9, -30, 60, 18, 8); box(g, plastic('#f7f4ee'), 0, 18.4, -30, 62, 1, 9); for (let r = 0; r < 2; r++) for (let i = -7; i <= 7; i++) box(g, plastic('#9fd4f5', { emissive: '#ffd98a', ei: .2 }), i * 3.9, 6 + r * 6.5, -25.9, 2.6, 3.2, .2, { cast: false }); box(g, plastic('#5a3a22'), 0, 3.4, -25.8, 5, 6.8, .3);
  cyl(g, plastic('#c4cad4'), -13, 5, -9, .3, 10); box(g, plastic('#f7f4ee'), -13, 10, -8.7, 4, 2.8, .25); mesh(g, new THREE.TorusGeometry(.9, .12, 6, 20), plastic('#f08a3c'), -13, 9.2, -7.8, { r: [PI / 2, 0, 0] }); fence(id, -34, -16, -14); fence(id, 16, 34, -14); for (const s of [-1, 1]) tree(id, s * 24, -8, 1.2); clouds(id, 6);
  return sky(g, { bed: 'crowd_bed', db: -30, spots: { school: [0, -18], hoop: [-10, -7] } }); };

// indoor rooms: back and side walls only, the camera side is open so the view is never blocked
function room(g, id, wall, floor, o = {}) {
  const W = o.w ?? 30, H = 17, zb = o.zb ?? -8, wm = plastic(wall, { rough: .88 }), tr = plastic('#f2eee6');
  slab(g, floor); for (let x = -W / 2; x < W / 2; x += 2.6) strip(g, shade(floor, .9), x, 12, .09, 60, .012);
  box(g, wm, 0, H / 2, zb - .4, W, H, .8); for (const s of [-1, 1]) box(g, wm, s * (W / 2 + .4), H / 2, zb + 20, .8, H, 40); box(g, tr, 0, .45, zb + .15, W, .9, .3);
  // the walls go on above the room without casting shadows, so a camera that looks high never sees the empty sky colour
  box(g, wm, 0, H + 10, zb - .4, W, 20, .8, { cast: false }); for (const s of [-1, 1]) box(g, wm, s * (W / 2 + .4), H + 10, zb + 20, .8, 20, 40, { cast: false });
  if (o.window !== false) { const x = o.winX ?? 7.5, pane = plastic('#8fd0ff', { emissive: '#8fd0ff', ei: .5 }).clone(); box(g, tr, x, 8, zb + .1, 6.6, 5.6, .2); box(g, pane, x, 8, zb + .22, 6, 5, .1, { cast: false }); box(g, tr, x, 8, zb + .3, .25, 5, .1); box(g, tr, x, 8, zb + .3, 6, .25, .1); for (const s of [-1, 1]) box(g, plastic(o.curtain || '#b8574a'), x + s * 3.8, 7.6, zb + .5, 1.3, 7, .4);
    fx(id, (t, s) => { const night = ['bedtime', 'nightlit'].includes(s.look); pane.color.set(night ? '#1b2c5c' : '#9fd8ff'); pane.emissive.set(night ? '#14244a' : '#8fd0ff'); }); }
}
const shelf = (g, x, y, z, n, seed) => { box(g, plastic('#8a5a3a'), x, y, z, n * 1.05 + .6, .25, 1.4); for (let i = 0; i < n; i++) box(g, plastic(PARTY[Math.floor(hash(i, seed) * 6)]), x + (i - (n - 1) / 2) * 1.05, y + .5 + hash(i, seed + 1) * .3, z, .8, .8 + hash(i, seed + 1) * .6, .9); };
const table = (g, x, z, w, d, c = '#9a6b45', h = 2.1) => { box(g, plastic(c), x, h, z, w, .3, d); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, plastic(shade(c, .75)), x + a * (w / 2 - .4), h / 2, z + b * (d / 2 - .4), .35, h, .35); };
const indoor = (o) => Object.assign({ indoor: true, ground: 'wood', bed: 'room', db: -27, light: 'room', echo: 0, spots: {} }, o);

PLACES.kitchen = (g, id) => { room(g, id, '#f2dcae', '#b9855a'); table(g, 0, -2.8, 8, 3, '#9a6b45', 2.2); const food = dyn(id, grp(g), true); for (const x of [-2.4, 0, 2.4]) { cyl(food, plastic('#f7f4ee'), x, 2.42, -2.6, .6, .1, { seg: 20 }); sph(food, plastic('#c9803a'), x, 2.6, -2.6, .3); }
  box(g, plastic('#e8ecf2', { rough: .3 }), -11.5, 5, -6.6, 4, 10, 2.6); box(g, plastic('#aab4c2'), -10, 6, -5.2, .25, 3, .25); box(g, plastic('#3f7f78'), -4.5, 1.6, -7, 9, 3.2, 2); box(g, plastic('#2f3138'), -4.5, 3.35, -7, 9.2, .3, 2.2); shelf(g, -5, 8.6, -7.4, 5, 11);
  return indoor({ food, spots: { table: [0, -.2], tabletop: [0, -2.6, 0, 2.4], seat_left: [-4.6, -2.4, 70], seat_right: [4.6, -2.4, -70], seat_back: [0, -5.2], fridge: [-9.5, -3.6], counter: [-4.5, -4.8] } }); };
PLACES.livingroom = (g, id) => { room(g, id, '#cfe0d0', '#a5734d'); strip(g, '#8a5fc9', 0, 0, 15, 8, .05); const so = plastic('#e06a4a', { rough: .95 }); box(g, so, -6.5, 1.1, -5.6, 9, 1.4, 3); box(g, so, -6.5, 3, -6.9, 9, 3, .9); for (const s of [-1, 1]) box(g, so, -6.5 + s * 4.9, 2, -5.6, 1, 2.2, 3.2);
  box(g, plastic('#5a3a22'), 8, 1.1, -6.6, 7, 2.2, 1.8); box(g, plastic('#1c1f2a'), 1, 7.6, -7.6, 6.4, 3.8, .3); box(g, plastic('#6fb8ff', { emissive: '#3a90e0', ei: .7 }), 1, 7.6, -7.4, 5.9, 3.3, .1, { cast: false }); shelf(g, -8, 8.4, -7.3, 4, 23); cyl(g, plastic('#2d3038'), 12.5, 4, -5, .15, 8); cyl(g, plastic('#fff0cf', { emissive: '#ffcf8a', ei: 1 }), 12.5, 8.4, -5, 1.2, 1.4, { r2: .7, cast: false });
  return indoor({ spots: { sofa: [-6.5, -4.7, 0, 1.05], sofa_left: [-8.2, -4.7, 0, 1.05], sofa_right: [-4.8, -4.7, 0, 1.05], tv: [1, -4.6], lamp: [10, -3.5] } }); };
PLACES.bedroom = (g, id) => { room(g, id, '#b9cdee', '#9a6b45'); box(g, plastic('#7a4a2a'), -8, 1, -4.6, 8, 1.2, 5.6); box(g, plastic('#f7f4ee'), -8, 2, -4.6, 7.6, .8, 5.2); box(g, plastic('#e2574c', { rough: .95 }), -6.8, 2.5, -4.6, 5.2, .35, 5.4); box(g, plastic('#f7f4ee'), -10.8, 2.7, -4.6, 1.6, .6, 3.4); box(g, plastic('#7a4a2a'), -12.3, 2.8, -4.6, .6, 4.6, 5.8);
  box(g, plastic('#c99a5b'), 12, 5, -6.8, 4.4, 10, 2.4); box(g, plastic('#8a5a3a'), 12, 5, -5.55, .12, 9, .1); table(g, 2.5, -6.4, 4, 1.8, '#8a5a3a', 2.4); shelf(g, -5, 9, -7.4, 5, 41); strip(g, '#f2c230', 0, .5, 10, 6, .05);
  return indoor({ spots: { bed: [-8, -3.6, 0, 2.2], bedside: [-2.8, -3.8], desk: [2.5, -4.4], wardrobe: [10, -4.4] } }); };
PLACES.classroom = (g, id) => { room(g, id, '#d8ecd2', '#c29a6a', { winX: 11 }); box(g, plastic('#7a4a2a'), -2, 8.2, -7.8, 13.4, 6.2, .3); box(g, plastic('#2f5f4a'), -2, 8.2, -7.6, 12.6, 5.4, .1, { cast: false }); for (let i = 0; i < 5; i++) box(g, plastic('#e8f4ea'), -5.5 + i * 1.6, 9.4 - (i % 2) * 1.4, -7.5, 1.1, .18, .05, { cast: false });
  table(g, -7.5, -4.6, 5, 2.2, '#8a5a3a', 2.4); for (const [x, z] of [[-10, 0], [10, 0], [-10, 5], [10, 5]]) table(g, x, z, 3.6, 2, '#d9a35a', 1.9);
  return indoor({ bed: 'room', spots: { board: [-2, -5.6], teacher: [-7.5, -2.4], desk_left: [-6.4, 1], desk_right: [6.4, 1] } }); };
PLACES.hallway = (g, id) => { room(g, id, '#e8dcc0', '#8a8f98', { window: false, zb: -6 }); for (let i = -9; i <= 9; i++) { if (Math.abs(i - 4) < 2) continue; box(g, plastic(i % 2 ? '#3d7cc9' : '#3a70b8', { rough: .45 }), i * 1.55, 4.2, -5.6, 1.45, 8.4, .9); box(g, plastic('#c4cad4'), i * 1.55 + .4, 4.4, -5.05, .14, .7, .1); box(g, plastic('#22324e'), i * 1.55, 7.2, -5.1, .8, .12, .05); }
  box(g, plastic('#f7f4ee'), 6.2, 4.6, -5.9, 5.2, 9.4, .3); const hinge = dyn(id, grp(g, 4, 0, -5.6), true); box(hinge, plastic('#c9803a'), 2.2, 4.4, 0, 4.4, 8.8, .25); sph(hinge, plastic('#ffc62e'), 3.7, 4, .2, .2); g.userData.door = hinge;
  return indoor({ echo: 1, spots: { lockers: [-5, -3.6], door: [6.2, -3.4] } }); };
PLACES.shop = (g, id) => { room(g, id, '#f4b9a0', '#d8cfbf', { window: false }); for (let r = 0; r < 3; r++) for (const x of [-7.5, 7.5]) shelf(g, x, 3 + r * 3, -7.2, 8, 51 + r + x); box(g, plastic('#7a4a2a'), 0, 1.5, -3.6, 9, 3, 1.8); box(g, plastic('#f7f4ee'), 0, 3.1, -3.6, 9.4, .25, 2.2); box(g, plastic('#2d3038'), -3, 3.8, -3.6, 1.6, 1.2, 1.2); box(g, plastic('#8fd0ff', { emissive: '#4aa8ff', ei: .8 }), -3, 4.1, -2.97, 1.2, .5, .05);
  return indoor({ spots: { counter: [0, -1.4], behind: [0, -5.4], shelf_left: [-8, -4], shelf_right: [8, -4] } }); };
PLACES.stage = (g, id) => { room(g, id, '#3a1f4a', '#a5734d', { window: false, w: 40 }); for (let i = -9; i <= 9; i++) box(g, plastic(i % 2 ? '#b3263a' : '#8f1c2e', { rough: .9 }), i * 2, 8.5, -7.4, 2, 17, .8 + (i % 2) * .4); for (const x of [-10, 0, 10]) { glow(g, x, 13, -5, 7, '#ffe6b0'); pool(g, x, .06, -1, 5, '#ffe2a8'); }
  cyl(g, plastic('#2d3038'), -3.6, 2, -.6, .1, 4); sph(g, plastic('#22222a'), -3.6, 4.2, -.6, .35);
  return indoor({ bed: 'crowd_bed', db: -28, light: 'evening', echo: 1, spots: { mic: [-3.6, .8], stage_back: [0, -5] } }); };
PLACES.garage = (g, id) => { room(g, id, '#b98a6a', '#7a7f88', { window: false }); table(g, -7, -6, 9, 2.2, '#8a5a3a', 2.8); for (let i = 0; i < 7; i++) box(g, plastic(i % 2 ? '#c4cad4' : '#e0443a'), -10.5 + i * 1.2, 7 + (i % 3) * .4, -7.7, .3, 2.2, .2); shelf(g, 7, 7.5, -7.2, 6, 61); car(id, 9, -4.5, '#3d7cc9', 90); for (let i = 0; i < 3; i++) mesh(g, new THREE.TorusGeometry(1, .45, 8, 18), plastic('#22222a'), -12.5, .5 + i * .9, -3, { r: [PI / 2, 0, 0] });
  return indoor({ ground: 'stone', light: 'evening', echo: 1, spots: { bench: [-7, -3.8], car: [6, -1] } }); };
PLACES.vault = (g, id) => { room(g, id, '#8a94a8', '#5a6172', { window: false }); const st = plastic('#c4cad4', { rough: .25 }); cyl(g, st, 0, 7, -7.6, 6, .8, { seg: 40 }).rotation.x = PI / 2; cyl(g, plastic('#8b93a4', { rough: .3 }), 0, 7, -7.2, 4.8, .6, { seg: 40 }).rotation.x = PI / 2; for (let k = 0; k < 3; k++) box(g, st, 0, 7, -6.8, .5, 6, .3).rotation.z = k * PI / 3;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) box(g, plastic('#ffc62e', { rough: .2, emissive: '#7a5200', ei: .4 }), s * (9 + j * 1.6 + i * .8), .45 + i * .85, -5.5, 1.5, .8, 2.4);
  return indoor({ ground: 'stone', echo: 1, bed: 'cave', db: -28, spots: { vault_door: [0, -5], gold_left: [-7, -3], gold_right: [7, -3] } }); };

PLACES.forest = (g, id) => { ground(id, '#4f7a3c', { h: (x, z) => Math.hypot(x / 2, z) > 14 ? (hash(Math.round(x / 9), Math.round(z / 9)) * 2.4) : 0 }); strip(g, '#8a6a46', 0, 2, 100, 5, .06); pines(id, ring(id, 90, 13, 60, 81)); pines(id, [[-15, 2, 1.2], [15, -1, 1.3], [-24, 6, 1], [23, 7, 1.1]]); rocks(id, [[-7, -7, 1.4], [8, -8, 2], [-12, -4, 1], [12, -5, .9]]); for (let i = 0; i < 14; i++) sph(g, plastic('#e0443a'), -14 + i * 2.1, .2, -6 - hash(i, 3) * 3, .22);
  return sky(g, { bed: 'forest_air', ground: 'soft', light: 'forest', spots: { log: [-6, -4], deep: [0, -9] } }); };
PLACES.farm = (g, id) => { slab(g, '#a8b84a'); strip(g, '#b98a5a', 0, 1, 140, 7); const red = plastic('#c0392b'), wh = plastic('#f7f4ee'); box(g, red, -12, 6, -28, 18, 12, 12); for (const s of [-1, 1]) { const r = box(g, plastic('#5a3a3a'), -12 + s * 4.6, 14, -28, 11, .8, 13); r.rotation.z = -s * .55; } box(g, wh, -12, 4, -21.8, 6, 8, .3); box(g, red, -12, 4, -21.6, 4.8, 6.8, .2);
  for (const [x, z] of [[10, -8], [13.5, -9], [11.7, -8.5, 1]]) cyl(g, plastic('#e8c24a', { rough: .95 }), x, x === 11.7 ? 4 : 1.5, z, 1.8, 3, { seg: 16 }).rotation.x = PI / 2; fence(id, -40, -20, -8); fence(id, 16, 44, -12); tree(id, 20, -18, 1.5); for (let i = 0; i < 70; i++) box(g, plastic('#5f9a3a'), -30 + (i % 14) * 4.4, .5, -38 - Math.floor(i / 14) * 4, .6, 1, .6, { cast: false }); clouds(id, 7);
  return sky(g, { bed: 'country', light: 'golden', ground: 'soft', spots: { barn: [-10, -12], hay: [10, -5] } }); };
PLACES.lake = (g, id) => { slab(g, '#e2cc98'); box(g, plastic('#3f8fd0', { rough: .08 }), 0, -.1, -48, 300, .3, 84, { cast: false }); const wd = plastic('#8a5a3a'); box(g, wd, 9, .5, -13, 4.4, .4, 15); for (let z = -19; z < -6; z += 4) for (const s of [-1, 1]) cyl(g, wd, 9 + s * 2, .6, z, .3, 1.6);
  pines(id, ring(id, 40, 85, 130, 91)); peaks(id, [[-60, -150, 40, 44, '#6a7aa0'], [50, -160, 55, 60, '#7d8aa5']]); for (const x of [-16, 19]) tree(id, x, -5, 1.1); rocks(id, [[-9, -6, 1.1], [-7.5, -6.6, .6]]); clouds(id, 6);
  return sky(g, { bed: 'water', db: -27, light: 'lake', ground: 'soft', spots: { water: [0, -5], pier: [9, -5.5] } }); };
PLACES.snow = (g, id) => { slab(g, '#eef4ff'); peaks(id, [[-55, -120, 38, 52], [8, -150, 56, 76], [66, -130, 40, 50]]); pines(id, ring(id, 44, 22, 60, 101), ['#3a6a52', '#4a7a62']); rocks(id, [[-9, -6, 1.6], [11, -8, 2.2]], '#c9d4e6'); sph(g, plastic('#f7fbff'), -7, 1.2, -4, 1.4); sph(g, plastic('#f7fbff'), -7, 3.1, -4, .9); for (const s of [-1, 1]) sph(g, plastic('#14141a'), -7 + s * .3, 3.3, -3.2, .12); mesh(g, new THREE.ConeGeometry(.18, .7, 8), plastic('#f08a3c'), -7, 3.05, -3, { r: [PI / 2, 0, 0] });
  return sky(g, { bed: 'wind', db: -27, light: 'snow', ground: 'soft', weather: 'snow', spots: { snowman: [-5, -2.4] } }); };
PLACES.tunnel = (g, id) => { slab(g, '#5a4438'); const li = []; for (let i = 0; i < 130; i++) { const s = i % 2 ? 1 : -1, x = i < 60 ? (i - 30) * 1.2 : s * (15 + hash(i, 2) * 3), z = i < 60 ? -9 - hash(i, 3) * 2 : -9 + hash(i, 4) * 22; li.push([x, z, 2 + hash(i, 5) * 2.4, i < 60 ? (i % 4) * 3.4 : hash(i, 6) * 9]); } rocks(id, li, '#7a5a48'); box(g, plastic('#2a1c18'), 0, 9, -13, 60, 22, 1);
  for (const x of [-9, 0, 9]) { box(g, plastic('#6e4a2e'), x - 3.6, 5, -6.6, .7, 10, .7); box(g, plastic('#fff0cf', { emissive: '#ffb45a', ei: 1.4 }), x, 8, -6.4, .8, 1, .8, { cast: false }); glow(g, x, 8, -6, 9, '#ff9a3a'); pool(g, x, .06, -3.5, 5, '#ff9a3a'); }
  return sky(g, { bed: 'cave', db: -25, light: 'tunnel', echo: 1, indoor: true, spots: { rocks: [-8, -5], deep: [0, -6] } }); };
PLACES.rooftop = (g, id) => { slab(g, '#6a7080', { w: 40, d: 30 }); box(g, plastic('#8b93a4'), 0, .8, -9, 40, 1.6, .8); for (const s of [-1, 1]) box(g, plastic('#8b93a4'), s * 20, .8, 4, .8, 1.6, 27); box(g, plastic('#aab4c2'), -12, 1.6, -5, 4, 3.2, 3); cyl(g, plastic('#8a5a3a'), 13, 4.4, -5, 2.4, 3.6, { seg: 16 }); for (const s of [-1, 1]) box(g, plastic('#2d3038'), 13 + s * 1.8, 1.4, -5, .35, 2.8, .35);
  skyline(g, -46, ['#2a3a6a', '#34467a', '#22305a'], { y: -30, h: 30, v: 26, lit: .9 }); return sky(g, { bed: 'wind', db: -28, light: 'night', spots: { edge: [0, -6.6], vent: [-9, -3] } }); };

const PLACED = {};
function place(kind, o = {}) {
  const key = o.name ?? kind; if (PLACED[key]) return PLACED[key];
  const build = PLACES[kind] || fail(`unknown place "${kind}" (have: ${names(PLACES)})`);
  const id = 'k_' + key; bt.place(id, { ground: false }); const info = build(sets[id], id);
  info.spots = { ...BASE, ...info.spots }; bed(id, info.bed, info.db); if (info.echo) bt.cue(0, 'echo', { set: id });
  const h = { isPlace: true, id, kind, ...info, group: sets[id] };
  h.add = (fn) => { fn(h.group); return h; };                       // a story's own furniture or landmark
  h.spot = (n, x, z, yaw, y) => { h.spots[n] = [x, z, yaw, y]; return h; };
  return (PLACED[key] = h);
}
function where(pl, s) {                                             // spot name | [x, z] | { spot, dx, dz } -> { x, z, yaw, y }
  let a, dx = 0, dz = 0;
  if (typeof s === 'string') a = pl.spots[s] || fail(`no spot "${s}" in ${pl.kind} (have: ${names(pl.spots)})`);
  else if (Array.isArray(s)) a = s;
  else if (s && s.spot) { a = where(pl, s.spot); a = [a.x, a.z, a.yaw, a.y]; dx = s.dx ?? 0; dz = s.dz ?? 0; }
  else a = pl.spots.center;
  return { x: a[0] + dx, z: a[1] + dz, yaw: a[2], y: a[3] ?? 0 };
}

// ------------------------------------------------------------ light
const extra = { storm: { ...LOOKS.day, top: '#3a4660', mid: '#7f8ba0', bot: '#4a5468', sunI: 1.1, hemiI: 1.5, hemiSky: '#aab8d0', fog: '#6a768c', fogD: [50, 260] }, fog: { ...LOOKS.morning, top: '#9fb0c4', mid: '#d8e0ea', sunI: 1.4, hemiI: 2, fog: '#cfd8e4', fogD: [24, 150] },
  room: { ...LOOKS.interior, hemiSky: '#fff1dc', hemiGround: '#8a6a50', hemiI: 1.85, sun: [.4, .8, .6], sunI: 1.1, sunLight: '#fff0dc', fog: '#e8dcc8', fogD: [200, 700], stars: 0, exposure: 1.0, moon: false, exposure: 1.18 } };
extra.room.hemiI = 1.95; extra.room.sunI = 1.4;
Object.assign(extra, { evening: { ...extra.room, hemiSky: '#ffd9b0', hemiGround: '#7a5a48', hemiI: 1.75, sunI: 1.1, sunLight: '#ffc890', exposure: 1.12 }, bedtime: { ...LOOKS.interior, hemiSky: '#aebcf0', hemiGround: '#4a3a50', hemiI: 1.6, exposure: 1.35 },
  nightlit: { ...LOOKS.night, hemiI: 2.4, sunI: 1.7, exposure: 1.55 }, cave: { ...LOOKS.tunnel, hemiI: 2.6, sunI: 1.4, exposure: 1.55 }, woods: { ...LOOKS.forest, hemiI: 1.8, exposure: 1.2 } });
Object.assign(LOOKS, extra);
const LIGHT_OUT = ['day', 'morning', 'sunrise', 'golden', 'sunset', 'dusk', 'night', 'storm', 'fog', 'snow', 'forest', 'lake', 'tunnel'];
const LIGHT_IN = { room: 'room', day: 'room', morning: 'room', evening: 'evening', golden: 'evening', sunset: 'evening', lamp: 'evening', night: 'bedtime', dark: 'bedtime', tunnel: 'cave' };
const LIGHT_AS = { night: 'nightlit', forest: 'woods', tunnel: 'cave' };
function lookFor(pl, light) {
  const l = light ?? pl.light;
  if (pl.indoor) return LIGHT_IN[l] || fail(`light "${l}" is not an indoor light (indoor: ${names(LIGHT_IN)})`);
  return LIGHT_OUT.includes(l) ? LIGHT_AS[l] ?? l : fail(`light "${l}" is not an outdoor light (outdoor: ${LIGHT_OUT.join(', ')})`);
}

// ------------------------------------------------------------ set pieces
const FX = {
  confetti: (delay = 0) => ({ kind: 'confetti', delay }), smoke: (spot, delay = 0) => ({ kind: 'smoke', spot, delay }), dust: (spot, delay = 0) => ({ kind: 'dust', spot, delay }),
  splash: (spot, delay = 0) => ({ kind: 'splash', spot, delay }), sparkle: (spot, delay = 0) => ({ kind: 'sparkle', spot, delay }), shake: (delay = 0) => ({ kind: 'shake', delay }),
  flash: (delay = 0) => ({ kind: 'flash', delay }), whip: () => ({ kind: 'whip', delay: 0 }),
};
const softTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, { a: 1 });
function puffs(set, t, p, n, color, o = {}) {   // soft smoke and dust: see-through sprites, not balls
  const list = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color, transparent: true, depthWrite: false, opacity: 0 })); m.raycast = () => {}; sets[set].add(m); return m; });
  fx(set, (tt) => list.forEach((m, i) => { const a = tt - t - hash(i, 41) * (o.spread ?? .15), life = (o.life ?? 1.1) * (.7 + hash(i, 42) * .6), k = a / life; m.visible = k >= 0 && k < 1; if (!m.visible) return; const d = EASE.out(k), r = o.r ?? 2.4;
    m.position.set(p[0] + (hash(i, 43) - .5) * r * 2 * (.3 + d), p[1] + hash(i, 44) * (o.up ?? 2.6) * d + .3, p[2] + (hash(i, 45) - .5) * r * (.3 + d)); m.scale.setScalar(lerp(.8, (o.s ?? 3.2) * (.6 + hash(i, 46) * .6), d)); m.material.opacity = .75 * (1 - smooth(.35, 1, k)); }));
}
const flake = (set, kind) => { const rain = kind === 'rain', I = new THREE.InstancedMesh(new THREE.BoxGeometry(rain ? .05 : .16, rain ? 1.1 : .16, rain ? .05 : .16), new THREE.MeshBasicMaterial({ color: rain ? '#cfe0ff' : '#ffffff', transparent: true, opacity: rain ? .6 : .95 }), 420), M = new THREE.Matrix4(); I.raycast = () => {}; I.frustumCulled = false; sets[set].add(I);
  fx(set, (t, s) => { I.visible = s.weather === kind; if (!I.visible) return; for (let i = 0; i < 420; i++) { const y = 24 - ((hash(i, 51) * 24 + t * (rain ? 34 : 3.5)) % 24); I.setMatrixAt(i, M.makeTranslation((hash(i, 52) - .5) * 60 + (rain ? 0 : Math.sin(t * 1.3 + i) * .6), y, (hash(i, 53) - .6) * 40)); } I.instanceMatrix.needsUpdate = true; }); };

// ------------------------------------------------------------ shots
const SHOTS = [], META = [];
const CAMS = ['push', 'pull', 'still', 'follow', 'lead', 'orbit', 'crane', 'low', 'high', 'over', 'fly'];
const SIZES = { close: { y0: 3.1, y1: 5.45, hw: 1.15, ny: .12, fov: 34, min: 7 }, medium: { y0: 1.6, y1: 5.45, hw: 1.6, ny: .2, fov: 38, min: 10 }, full: { y0: -.1, y1: 5.5, hw: 1.7, ny: .16, fov: 40, min: 16 }, wide: { y0: -.2, y1: 7.5, hw: 3, ny: .06, fov: 44, min: 30 } };
function shot(t, pl, o = {}) {
  if (!pl?.isPlace) fail('shot(time, place, {...}): the second value must be a place');
  if (!(t >= 0 && t < DUR)) fail(`shot at ${t}: outside the video (0 to ${DUR.toFixed(1)} s)`);
  SHOTS.push({ t, pl, o, tag: o.tag ?? '' });
}
const BOARDS = {};
let crowdOn = null;
function board(set, spec) {
  const s = typeof spec === 'string' ? { text: spec } : spec, key = set + '|' + s.text + '|' + (s.at ?? '');
  return BOARDS[key] ??= (() => { const pl = Object.values(PLACED).find((p) => p.id === set), p = where(pl, s.at ?? 'back'), ls = s.text.split('\n'), W = clamp(Math.max(...ls.map((l) => l.length)) * .62 + 2, 5, 9.5), H = Math.max(2.4, ls.length * 1.3 + .9), y = s.y ?? 6.3;
    const g = sign(set, s.text, p.x, y, pl.indoor ? p.z - .5 : p.z - 1, W, H, { posts: W > 6 ? 2 : 1, bg: s.bg, ink: s.ink }); g.visible = false; return { g: dyn(set, g), x: p.x, y, z: pl.indoor ? p.z - .25 : p.z - .75, W, H }; })();
}

// one person in one shot -> everything that moves them
function plan(sh, spec, i, dur) {
  const v = VERB[spec.verb ?? 'stand'], h = spec.who, sc = h.actor.L.scale * (spec.size ?? 1), a = where(sh.pl, spec.at), b = v.move ? where(sh.pl, spec.to ?? spec.at) : a;
  const delay = spec.delay ?? 0, D = Math.hypot(b.x - a.x, b.z - a.z), span = v.move ? clamp(spec.secs ?? Math.min(D / v.move, dur - delay), .2, dur) : 0;
  return { spec, v, h, sc, a: { ...a }, b: { ...b }, delay, D, span, i, wide: spec.verb === 'dance' ? 2.1 : ['cheer', 'wave', 'jump'].includes(spec.verb) ? 1.55 : 1, sit: !!v.sit, lie: !!v.lie, y: spec.y ?? (v.sit || v.lie ? a.y : 0) };
}
const posAt = (p, t, t0) => { const k = p.v.move ? clamp((t - t0 - p.delay) / p.span, 0, 1) : 0; return { x: lerp(p.a.x, p.b.x, k), z: lerp(p.a.z, p.b.z, k), y: p.y, k }; };
const headY = (p) => p.y + p.sc * (p.sit ? 3.55 : p.v === VERB.hide ? 3.3 : 4.7);

function boxPoints(people, things, sz, t, t0, times) {
  const must = [], head = [], feet = [];
  for (const p of people) for (const tt of times) {
    const q = posAt(p, tt, t0), drop = p.sit || p.v === VERB.hide ? 1.15 : 0, lie = p.lie;
    const y0 = q.y + Math.max(-.1, sz.y0 - drop) * p.sc, y1 = q.y + (sz.y1 - drop) * p.sc, hw = sz.hw * p.sc;
    if (lie) { must.push(V(q.x - 3 * p.sc, q.y + .3, q.z), V(q.x + 3 * p.sc, q.y + 2, q.z)); head.push(V(q.x - 2.3 * p.sc, q.y + 1.2, q.z)); continue; }
    must.push(V(q.x - hw, y0, q.z), V(q.x + hw, y0, q.z), V(q.x - hw, y1, q.z), V(q.x + hw, y1, q.z));
    const hy = q.y + (4.7 - drop) * p.sc; head.push(V(q.x, hy, q.z)); if (sz === SIZES.full || sz === SIZES.wide) feet.push(V(q.x, q.y, q.z));
  }
  for (const th of things) must.push(...th);
  return { must, head, feet };
}
const probe = new THREE.PerspectiveCamera(40, W_PX / H_PX, .3, 1500), ray = new THREE.Raycaster(), q = new THREE.Vector3();
function fits(pos, look, fov, pts, signs) {
  probe.position.copy(pos); probe.lookAt(look); probe.fov = fov; probe.updateProjectionMatrix(); probe.updateMatrixWorld(true);
  const ok = (p, x, lo, hi) => { q.copy(p).applyMatrix4(probe.matrixWorldInverse); if (q.z > -.5) return false; q.copy(p).project(probe); return Math.abs(q.x) <= x && q.y >= lo && q.y <= hi; };
  return pts.must.every((p) => ok(p, .9, -.95, .9)) && pts.head.every((p) => ok(p, .8, -.03, .82)) && pts.feet.every((p) => ok(p, .9, -.9, 1)) && signs.every((p) => ok(p, .9, -.07, .86));
}
// distance, look point and position for one viewing direction
function frame(pts, signs, sz, yaw, pitch, fov) {
  const bb = new THREE.Box3(); for (const p of [...pts.must, ...signs]) bb.expandByPoint(p);
  const c = bb.getCenter(V()), tv = Math.tan(fov * DEG / 2), th = tv * W_PX / H_PX, d = V(Math.sin(yaw * DEG), 0, Math.cos(yaw * DEG)), rt = V(d.z, 0, -d.x);
  let dist = sz.min; for (const p of [...pts.must, ...signs]) { const k = p.clone().sub(c); dist = Math.max(dist, k.dot(d) + Math.abs(k.dot(rt)) / (th * .86)); }
  const top = pts.head.length ? Math.max(...pts.head.map((p) => p.y)) : c.y, sTop = signs.length ? Math.max(...signs.map((p) => p.y)) : null, low = pts.head.length ? Math.min(...pts.head.map((p) => p.y)) : c.y;
  let pos, look;
  for (let n = 0; n < 40; n++) {
    let ly = pts.head.length ? top - sz.ny * dist * tv : c.y - .1 * dist * tv;
    if (sTop !== null) ly = Math.max(ly, sTop - .8 * dist * tv);
    ly = Math.min(ly, low + .02 * dist * tv);
    look = V(c.x, ly, c.z); pos = V(c.x + d.x * dist, Math.max(.8, ly + Math.tan(pitch * DEG) * dist), c.z + d.z * dist);
    if (fits(pos, look, fov, pts, signs)) break; dist *= 1.07;
  }
  return { pos, look, fov, dist };
}
// how much is in the way: walls and furniture in front of the heads or right in front of the lens, and other people
function blockedBy(cam, pts, signs, solids, others) {
  let bad = 0;
  const targets = [...pts.head, ...(signs.length ? [signs[0], signs[1], signs[2], signs[3]] : [])];
  if (!pts.head.length) targets.push(cam.look);
  for (const p of targets) { const d = p.clone().sub(cam.pos), len = d.length(); ray.set(cam.pos, d.normalize()); ray.near = .3; ray.far = len - (pts.head.length ? 1 : 2.2);
    if (ray.intersectObjects(solids, false).length) bad++;
    for (const o of others) { const vx = o.x - cam.pos.x, vz = o.z - cam.pos.z, u = (vx * d.x + vz * d.z) / Math.max(1e-6, d.x * d.x + d.z * d.z); if (u > .5 && u < len - 1.6 && Math.hypot(vx - d.x * u, vz - d.z * u) < 1.15 * o.sc) { const y = cam.pos.y + d.y * u; if (y > -.2 && y < o.top + .4) bad++; } } }
  probe.position.copy(cam.pos); probe.lookAt(cam.look); probe.fov = cam.fov; probe.updateProjectionMatrix(); probe.updateMatrixWorld(true);
  for (const x of [-.8, 0, .8]) for (const y of [-.7, 0, .7]) { ray.setFromCamera(new THREE.Vector2(x, y), probe); ray.near = .3; ray.far = 3; if (ray.intersectObjects(solids, false).length) bad++; }
  return bad;
}
// ------------------------------------------------------------ exact placement (placement.js)
const FIX = !window.DATA.nofix, AIR = ['jump', 'dance', 'cheer', 'walk', 'run', 'sneak'];
const stands = [];
// where each listed thing really goes: out of furniture, on a stand or the wall when up in the air, and everyone apart
function arrange(s, people) {
  const pl = s.pl, set = pl.id, o = s.o, spots = new Map(), items = [];
  for (const it of o.with || []) {
    if (!it.thing || it.from !== undefined) continue;
    const a = where(pl, it.at), g = it.thing.in(set), sh = shape(g), k = it.grow ? it.grow[1] : 1, p = { x: a.x, y: it.y ?? a.y, z: a.z, sh, k };
    spots.set(it, p);
    if (!FIX || it.hidden || it.drop > 0 && it.y !== undefined) continue;
    const bottom = p.y + sh.all.y0 * k;
    if (bottom > .4 || p.y > .4) {                                   // up in the air or on furniture
      const top = support(pl, p.x, p.z, p.y + 2.5);
      if (bottom < top - .05) p.y = top - sh.all.y0 * k;             // sunk into a table: lift it onto it
      else if (bottom > top + .4) {
        if (pl.indoor && sh.d * k < .7 && sh.h * k > 1.5) p.z = -7.7;   // a flat tall thing hangs on the back wall
        else p.stand = { w: Math.max(.6, Math.min(2.4, sh.w * k * .8)), d: Math.max(.6, Math.min(2, sh.d * k)), y0: top, y1: bottom };
      }
      if (p.stand) items.push({ p, body: thingBoxes({ parts: [{ x0: -p.stand.w / 2, x1: p.stand.w / 2, y0: p.stand.y0, y1: p.y + sh.all.y1 * k, z0: -p.stand.d / 2, z1: p.stand.d / 2 }] }, p.x, 0, p.z) });
      continue;
    }
    const flat = platform(sh);
    items.push({ p, ghost: flat, plat: flat, it, body: thingBoxes(sh, p.x, p.y, p.z, k), core: flat ? null : thingBoxes(sh, p.x, p.y, p.z, k) });
  }
  if (FIX) {
    const rank = (p) => (p.sit || p.lie ? 0 : p.v.move ? 2 : 1);
    for (const p of [...people].sort((a, b) => rank(a) - rank(b))) items.push({ who: p, body: personBoxes(p, [1.8, .8]), core: p.sit || p.lie ? null : personBoxes(p, [1.1, .6]) });
    const b = s.board;
    settle(pl, items, b ? [{ x0: b.x - b.W / 2 - .5, x1: b.x + b.W / 2 + .5, y0: b.y - b.H / 2 - .6, y1: b.y + b.H / 2, z0: b.z - 1, z1: b.z + 4 }] : []);
    for (const it of items) {
      const [dx, dz] = it.off;
      if (it.who) { const p = it.who; p.a.x += dx; p.b.x += dx; p.a.z += dz; p.b.z += dz;
        if ((p.sit || p.lie) && (dx || dz) && p.y > 0) p.y = support(pl, p.a.x, p.a.z, p.y + .8); }
      else { it.p.x += dx; it.p.z += dz; }
    }
    // jumping on a trampoline means on top of it
    for (const p of people) for (const [it, t] of spots) if (platform(t.sh) && p.spec.verb === 'jump' && Math.abs(p.a.x - t.x) < t.sh.w / 2 && Math.abs(p.a.z - t.z) < t.sh.d / 2) { p.y = t.y + t.sh.all.y1 * t.k; p.platform = true; }
  }
  for (const [it, p] of spots) if (p.stand) { const g = dyn(set, stand(sets[set], plastic('#8a5a3a'), p.stand.w, p.stand.d, p.stand.y0, p.stand.y1)); g.userData.prop = 1; g.position.set(p.x, 0, p.z); g.visible = false; stands.push(g); p.standG = g; }
  return spots;
}

const SOLIDS = {};
const isProp = (o) => { for (; o; o = o.parent) if (o.userData.prop) return true; return false; };
const solidsOf = (set) => SOLIDS[set] ??= (() => { const L = []; sets[set].traverse((o) => { if (o.isMesh && !o.userData.ground && !o.userData.sign && !isProp(o) && !(Array.isArray(o.material) ? o.material : [o.material]).some((m) => m.transparent)) L.push(o); }); return L; })();

function __done() {
  if (!SHOTS.length) fail('the story has no shot()');
  SHOTS.sort((a, b) => a.t - b.t); if (SHOTS[0].t > .05) fail('the first shot must start at 0'); SHOTS[0].t = 0;
  // the writer times shots on a stand-in voice and the real one is faster: a shot under .6 s pushes the next one later
  for (let i = 1; i < SHOTS.length; i++) { const gap = SHOTS[i].t - SHOTS[i - 1].t; if (gap < .01) fail(`two shots start at ${SHOTS[i].t.toFixed(2)} s: two shots on the same word?`);
    if (gap < .6) SHOTS[i].t = Math.min(SHOTS[i - 1].t + .6, DUR - .3); }
  SHOTS.forEach((s, i) => { s.dur = (SHOTS[i + 1]?.t ?? DUR) - s.t; if (s.dur < .25) fail(`shot at ${s.t.toFixed(2)} s is only ${s.dur.toFixed(2)} s long: two shots on the same word?`); });
  const rows = [], WEATHER = {};
  // boards, things and crowds are built first, so the framing sees them
  for (const s of SHOTS) { const set = s.pl.id, o = s.o;
    s.weather = o.weather ?? (o.light === 'storm' ? 'rain' : s.pl.weather); if (s.weather && !WEATHER[set + s.weather]) { flake(set, s.weather); WEATHER[set + s.weather] = 1; }
    s.board = o.sign ? board(set, o.sign) : null;
    for (const it of [...(o.with || []), ...(o.who || [])]) { if (it.who) { const v = VERB[it.verb]; if (!it.hold && v.hold) it.auto ??= thing(v.hold); if (v.sit && !where(s.pl, it.at).y) it.stool ??= thing('stool'); } for (const h of [it.thing, it.hold, it.wear, it.auto, it.stool]) if (h) h.in(set); }
  }
  bt.scene.updateMatrixWorld(true);
  for (const s of SHOTS) {
    const o = s.o, pl = s.pl, set = pl.id, t0 = s.t, dur = s.dur, ox = sets[set].userData.ox, oz = sets[set].userData.oz, look = lookFor(pl, o.light);
    const people = (o.who || []).map((spec, i) => spec?.who ? plan(s, spec, i, dur) : fail(`shot at ${t0.toFixed(2)} s: "who" takes actions such as me.walk('left', 'right') or me.sit('sofa')`));
    // nobody and nothing inside anything else: the story's spots are moved apart where they collide
    const spots = arrange(s, people);
    const placeOf = (it) => spots.get(it) || (it.at ? where(pl, it.at) : it.to?.isPerson ? null : where(pl, it.to));
    const c = typeof o.cam === 'string' ? { move: o.cam } : o.cam || {};
    const move = c.move ?? (people.some((p) => p.v.move && p.D > 5) ? 'follow' : ['push', 'orbit', 'pull', 'push'][SHOTS.indexOf(s) % 4]);
    if (!CAMS.includes(move)) fail(`unknown camera "${move}" (have: ${CAMS.join(', ')})`);
    const things = [], on = [].concat(c.on ?? []);
    let subj = on.filter((x) => x.isPerson).map((h) => people.find((p) => p.h === h) || fail(`cam.on: ${h.id} is not in this shot`));
    // a thing's own size, so a tall prop a story built itself is not cut
    const addThing = (th, x, y, z) => { const g = th.in(set), b = new THREE.Box3().setFromObject(g), o_ = g.getWorldPosition(V()), k = b.isEmpty() ? 1.3 : null;
      const r = k ?? Math.max(.6, o_.x - b.min.x, b.max.x - o_.x), lo = k ? 0 : b.min.y - o_.y, hi = k ? 2.6 : b.max.y - o_.y;
      things.push([V(x - r, y + lo, z), V(x + r, y + lo, z), V(x, y + hi, z)]); };
    for (const th of on.filter((x) => x.isThing)) { const it = (o.with || []).find((w_) => w_.thing === th), holder = people.find((p) => p.spec.hold === th || p.spec.wear === th);
      const at_ = it ? placeOf(it) : holder ? { ...holder.a, y: holder.y + 2.4 * holder.sc, z: holder.a.z + 1.2 } : null; if (!at_) fail('cam.on: that thing is not in this shot');
      addThing(th, at_.x, spots.get(it)?.y ?? it?.y ?? at_.y, at_.z); }
    // what a shot lists is on screen: its things are framed with its people (a flying thing where it lands)
    if (!on.length) for (const it of o.with || []) { if (!it.thing || it.hidden || it.to?.isPerson) continue; const a_ = placeOf(it); addThing(it.thing, a_.x, spots.get(it)?.y ?? it.y ?? a_.y, a_.z); }
    if (!on.length || (!subj.length && !things.length)) subj = people;
    if (!subj.length && !things.length) things.push([V(-6, 0, -2), V(6, 0, -2), V(0, 8, -4)]);        // an empty place: show it
    const size = c.size ?? (things.length && !subj.length ? 'close' : !subj.length ? 'wide' : subj.length > 2 ? 'full' : subj.some((p) => p.v.move || p.v.fall || p.v.lie || p.spec.verb === 'jump') ? 'full' : 'medium');
    const sz = SIZES[size] || fail(`unknown size "${size}" (have: ${names(SIZES)})`), fov = c.fov ?? sz.fov;
    const bd = s.board, signs = bd ? [V(bd.x - bd.W / 2, bd.y, bd.z), V(bd.x + bd.W / 2, bd.y, bd.z), V(bd.x - bd.W / 2, bd.y + bd.H, bd.z), V(bd.x + bd.W / 2, bd.y + bd.H, bd.z)] : [];
    const tracking = move === 'follow' || move === 'lead';
    const ptsAt = (times) => boxPoints(subj, things, sz, 0, t0, times);
    const whole = ptsAt(tracking ? [t0] : [t0, t0 + dur * .5, t0 + dur - .02]);
    const pitch = c.pitch ?? (subj.some((p) => p.lie) ? 24 : { crane: 24, high: 26, low: -11, fly: 14 }[move] ?? (size === 'wide' ? 12 : 6));
    const others = people.filter((p) => !subj.includes(p)).map((p) => ({ x: p.a.x, z: p.a.z, sc: p.sc, top: headY(p) + .7 })).concat(people.length > 1 ? subj.map((p) => ({ x: p.a.x, z: p.a.z, sc: p.sc, top: headY(p) + .7 })) : []);
    const inWay = [];
    for (const [it, p] of spots) { if (it.hidden || on.includes(it.thing) || platform(p.sh)) continue; const g = it.thing.in(set); g.position.set(p.x, p.y, p.z); g.updateMatrixWorld(true); g.traverse((m) => { if (m.isMesh) inWay.push(m); }); }
    // try directions until nothing is in the way
    const side = c.side ?? (move === 'over' ? 28 : [0, 14, -14, 8, -8][SHOTS.indexOf(s) % 5]), lim = pl.indoor ? 40 : 70;
    let best = null;
    for (const extraP of [0, 9, 20]) { for (const dy of [0, 16, -16, 32, -32, 48, -48]) {
      const yaw = clamp(side + dy, -lim, lim), cam = frame(whole, signs, sz, yaw, pitch + extraP, fov);
      const w3 = { pos: V(cam.pos.x + ox, cam.pos.y, cam.pos.z + oz), look: V(cam.look.x + ox, cam.look.y, cam.look.z + oz), fov };
      const shiftP = { head: whole.head.map((p) => V(p.x + ox, p.y, p.z + oz)) }, shiftS = signs.map((p) => V(p.x + ox, p.y, p.z + oz));
      const bad = blockedBy(w3, shiftP, shiftS, FIX ? solidsOf(set).concat(inWay) : solidsOf(set), others.map((p) => ({ ...p, x: p.x + ox, z: p.z + oz })));
      if (!best || bad < best.bad) best = { bad, yaw, pitch: pitch + extraP, cam };
      if (!bad) break;
    } if (!best.bad) break; }
    const yaw0 = best.yaw, pit = best.pitch;
    // facing: walkers face where they go; the others face the camera, turned part of the way to what they look at
    for (const p of people) {
      if (p.v.move && p.D > .3) { p.yaw = Math.atan2(p.b.x - p.a.x, p.b.z - p.a.z) / DEG; }
      if (p.spec.turn !== undefined) { p.face = p.spec.turn; continue; }
      let target = null; const lk = p.spec.look;
      if (lk?.isPerson) { const x = people.find((y) => y.h === lk); if (x) target = [x.a.x, x.a.z, headY(x)]; } else if (lk && lk !== 'camera') { const sp = where(pl, lk); target = [sp.x, sp.z, 3]; }
      else if (!lk && people.length > 1) { const rest = people.filter((x) => x !== p); target = [rest.reduce((n, x) => n + x.a.x, 0) / rest.length, rest.reduce((n, x) => n + x.a.z, 0) / rest.length, null]; }
      let face = p.a.yaw ?? yaw0;
      if (target) { const to = Math.atan2(target[0] - p.a.x, target[1] - p.a.z) / DEG, rel = ((to - yaw0 + 540) % 360) - 180, turn = size === 'close' ? 28 : 55; face = yaw0 + clamp(rel, -turn, turn) * (lk ? 1 : .6); if (target[2] !== null && Math.abs(rel) < 85 && size !== 'close') p.lookAt = [target[0], target[2], target[1]]; }
      p.face = face;
    }
    // ---- sounds that follow from the actions
    const stepName = pl.ground === 'wood' ? 'step_wood' : pl.ground === 'soft' ? 'soft_step' : 'step_stone';
    for (const p of people) { const v = p.v, t1 = t0 + p.delay;
      if (v.move && p.D > .5) { const stride = v.move >= 10 ? 2.6 : 1.8, n = Math.floor(p.D / stride); for (let k = 1; k <= n; k++) { const tt = t1 + p.span * k / (n + .4); if (tt < t0 + dur - .03) snd(tt, stepName, { db: v.move < 4 ? -23 : v.move >= 10 ? -15 : -18, on: `${p.h.id} steps` }); } }
      for (const [name, off, db] of v.snd || []) if (off < dur - p.delay - .03 && !p.spec.quiet) snd(t1 + off, name, { db, on: `${p.h.id} ${p.spec.verb}` });
      if (v.rep && !p.spec.quiet) { const [name, off, every, db, max = 30] = v.rep; for (let k = 0; k < max && off + k * every < dur - p.delay - .05; k++) snd(t1 + off + k * every, name, { db, on: `${p.h.id} ${p.spec.verb}` }); }
    }
    // ---- door, set pieces
    const doorAt = o.door === 'open' ? -9 : o.door === 'opens' ? (o.doorDelay ?? .2) : o.door === 'closes' ? (o.doorDelay ?? .2) : null;
    if (o.door && !pl.group.userData.door) fail(`${pl.kind} has no door (yard and hallway do)`);
    if (o.door === 'opens') snd(t0 + doorAt, 'door_open', { db: -11, on: 'door opens' }); if (o.door === 'closes') snd(t0 + doorAt + .4, 'latch', { db: -11, on: 'door closes' });
    for (const e of o.fx || []) { const tt = t0 + (e.delay ?? 0), p = e.spot?.isPerson ? (() => { const x = people.find((y) => y.h === e.spot) || fail('fx: that person is not in this shot'); return { x: x.a.x, z: x.a.z, y: headY(x) }; })() : e.kind === 'shake' || e.kind === 'flash' || e.kind === 'whip' || e.kind === 'confetti' ? null : where(pl, e.spot ?? 'center');
      if (e.kind === 'confetti') { const cx = subj[0]?.a.x ?? 0; confetti(set, tt, 130, [22, 8, -6], 12); burst(set, tt, [cx, 7, -3], 70, { geo: 'flake', c: PARTY, v: 9, up: 12, g: 13, life: 2, s: .35, spin: 7, em: '#222222' }); snd(tt, 'boom_party', { db: -11, on: 'confetti' }); }
      else if (e.kind === 'smoke') { puffs(set, tt, [p.x, p.y + .5, p.z], 16, '#d9dbe2', { life: 1.5, up: 4 }); snd(tt, 'poof', { db: -10, on: 'smoke' }); }
      else if (e.kind === 'dust') { puffs(set, tt, [p.x, 0, p.z], 14, pl.kind === 'snow' ? '#f4f8ff' : '#c9b08a', { up: 1.6, s: 2.8 }); snd(tt, 'thud', { db: -11, on: 'dust' }); }
      else if (e.kind === 'splash') { burst(set, tt, [p.x, .5, p.z], 90, { v: 5, up: 12, g: 26, life: 1, s: .28, c: ['#bfe6ff', '#ffffff', '#7cc4f2'] }); snd(tt, 'splash', { db: -10, on: 'splash' }); }
      else if (e.kind === 'sparkle') { burst(set, tt, [p.x, (p.y || 2) + .6, p.z + .8], 34, { v: 3.4, up: 3.4, g: 2, life: .9, s: .2, glow: 1, c: ['#fff6c0', '#ffd23f', '#ffffff'] }); snd(tt, 'sparkle', { db: -13, on: 'sparkle' }); }
      else if (e.kind === 'shake') { shake(tt, .6, .45); snd(tt, 'low_hit', { db: -10, on: 'shake' }); }
      else if (e.kind === 'flash') { bt.flash(tt); snd(tt, 'whoosh', { db: -12, on: 'flash' }); }
      else if (e.kind === 'whip') { whip(tt); snd(Math.max(0, tt - .1), 'whoosh', { db: -13, on: 'whip' }); } }
    // ---- things
    const flights = (o.with || []).filter((x) => x.from !== undefined);
    for (const f of flights) snd(t0 + (f.delay ?? .3), 'whoosh_small', { db: -14, on: 'thing flies' });
    for (const f of flights) { const land = t0 + (f.delay ?? .3) + (f.secs ?? .55); if (land < t0 + dur - .03) snd(land, f.to?.isPerson ? 'cloth' : 'thud', { db: -13, on: 'thing lands' }); }
    // ---- the crowd
    if (o.crowd) { const key = set + (o.crowd === 'cheer' ? 'c' : ''); if (!BOARDS[key]) { const list = Array.from({ length: 26 }, (_, i) => { const s_ = i % 2 ? 1 : -1; return [s_ * (6 + hash(i, 61) * 9), pl.indoor ? -6 + hash(i, 62) * 4 : -13 + hash(i, 62) * 7, -s_ * 25, .7 + hash(i, 63) * .25]; });
          const mode = o.crowd; BOARDS[key] = crowd(set, list, { cheer: () => mode === 'cheer' ? 1 : 0, show: () => crowdOn === mode, seed: 7 }); BOARDS[key].userData.prop = 1; }
      if (o.crowd === 'cheer') snd(t0 + .05, 'crowd_cheer', { db: -16, dur: Math.min(dur, 3), on: 'crowd cheers' }); else snd(t0 + .05, 'crowd_murmur', { db: -19, dur: Math.min(dur, 3), on: 'crowd' }); }

    // ---- per frame
    const act = (t) => {
      crowdOn = o.crowd || null;
      if (s.board) s.board.g.visible = true;
      if (pl.group.userData.door) pl.group.userData.door.rotation.y = o.door === 'open' ? -1.9 : o.door === 'opens' ? -1.9 * smooth(0, .55, t - t0 - doorAt) : o.door === 'closes' ? -1.9 * (1 - smooth(0, .45, t - t0 - doorAt)) : 0;
      for (const p of people) {
        const x = Math.max(0, t - t0 - p.delay), now = posAt(p, t, t0), started = t - t0 >= p.delay, v = started ? p.v : VERB.stand;
        const moving = p.v.move && now.k < 1 && started;
        let pose = v.move ? (moving ? add(v.pose(x), GAIT(p.D * now.k, v.move >= 10)) : POSE.stand) : v.pose(x, t);
        if (p.spec.verb === 'carry' || (p.spec.hold && v.move)) pose = { ...pose, aRx: POSE.carry.aRx, aLx: POSE.carry.aLx, eR: POSE.carry.eR, eL: POSE.carry.eL };
        if (FIX && p.spec.hold && ['wave', 'cheer', 'dance', 'point', 'gasp', 'angry', 'jump'].includes(p.spec.verb)) pose = { ...pose, aRx: POSE.carry.aRx, aRz: POSE.carry.aRz, eR: POSE.carry.eR };
        const fall = v.fall ? smooth(0, .4, x) : 0, lie = v.lie ? 1 : 0;
        const face = p.spec.face ? FACE[p.spec.face] ?? p.spec.face : v.face ?? 'neutral';
        if (!FACES.includes(face)) fail(`unknown face "${p.spec.face}" (have: ${FACES.join(', ')})`);
        const grow = p.spec.grow ? lerp(p.spec.grow[0], p.spec.grow[1], smooth(0, 1, x / Math.max(.3, dur - p.delay - .1))) : p.spec.size ?? 1;
        p.h.actor.root.scale.setScalar(p.h.actor.L.scale * grow);
        const yaw = moving ? p.yaw : p.face;
        pup(p.h.actor, { x: now.x + lie * 2.4 * p.sc, y: now.y + fall * .55 + lie * .6, z: now.z, yaw: lie ? 90 : fall ? yaw0 : yaw, pose, face, tilt: -1.45 * fall - 1.52 * lie, look: moving || fall || lie ? undefined : p.lookAt, noBlob: fall > .5 || lie > 0, gy: p.y });
      }
      sets[set].updateMatrixWorld(true);
      const hand = (p, both) => { const A = p.h.actor; A.root.updateMatrixWorld(true); const r = A.armR.k.localToWorld(V(0, -1.05, .25)); if (both) r.add(A.armL.k.localToWorld(V(0, -1.05, .25))).multiplyScalar(.5); r.x -= ox; r.z -= oz; return r; };
      for (const p of people) {
        const th = p.spec.hold || p.spec.auto;
        if (p.spec.stool) { const g = p.spec.stool.in(set); g.visible = true; g.position.set(p.a.x, 0, p.a.z); }
        if (th) { const g = th.in(set), h = hand(p, p.v.both || p.spec.verb === 'carry' || (p.spec.hold && p.v.move)); g.visible = true; if (FIX) holdAt(g, p.h.actor, h, p.h.actor.root.rotation.y / DEG, ox, oz); else { g.position.set(h.x, h.y - .35, h.z); g.rotation.set(0, p.face * DEG, 0); }
          if (p.spec.verb === 'give' && p.spec.to?.isPerson) { const other = people.find((y) => y.h === p.spec.to); const k = smooth(.3, .65, t - t0 - p.delay); if (other && k > 0) { const h2 = hand(other, false), from = g.position.clone(); if (FIX) holdAt(g, other.h.actor, h2, other.h.actor.root.rotation.y / DEG, ox, oz); else g.position.set(h2.x, h2.y - .35, h2.z); g.position.lerpVectors(from, g.position.clone(), k); } }
          if (p.spec.verb === 'throw' && t - t0 - p.delay > .3) { const to = p.spec.to?.isPerson ? people.find((y) => y.h === p.spec.to) : null, sp = to ? hand(to, false) : (() => { const x_ = where(pl, p.spec.to ?? 'right'); return V(x_.x, x_.y, x_.z); })(), k = clamp((t - t0 - p.delay - .3) / .55, 0, 1); g.position.lerp(sp, k); g.position.y += Math.sin(k * PI) * 3; g.rotation.x = k * 7; } }
        if (p.spec.wear) { const g = p.spec.wear.in(set), A = p.h.actor; A.root.updateMatrixWorld(true); const h = A.head.localToWorld(V(0, .55, 0)); g.visible = true; g.position.set(h.x - ox, h.y, h.z - oz); g.rotation.set(0, p.face * DEG, 0); g.scale.setScalar(A.root.scale.x); }
      }
      if (pl.food) pl.food.visible = !(o.with || []).some((it) => it.thing && it.from === undefined && (it.y ?? where(pl, it.at).y) > 1.5);
      for (const it of o.with || []) {
        if (!it.thing) fail('"with" takes things, such as cake.at("table")');
        const g = it.thing.in(set); g.visible = true;
        const x = Math.max(0, t - t0 - (it.delay ?? 0));
        if (it.from !== undefined) { const pt = (v_) => v_?.isPerson ? hand(people.find((y) => y.h === v_) || fail('fly: that person is not in this shot'), false) : (() => { const a_ = where(pl, v_); return V(a_.x, it.y ?? a_.y, a_.z); })();
          const k = clamp((t - t0 - (it.delay ?? .3)) / (it.secs ?? .55), 0, 1); g.position.copy(pt(it.from)).lerp(pt(it.to), k); g.position.y += Math.sin(k * PI) * (it.arc ?? 3); g.rotation.set(FIX && ((it.arc ?? 3) <= .5 || shape(g).h > 3) ? 0 : k * 6 * (k < 1), 0, 0); }
        else { const a_ = spots.get(it); g.position.set(a_.x, a_.y, a_.z); if (a_.standG) a_.standG.visible = !it.hidden; if (it.drop) g.position.y += Math.max(0, it.drop - 30 * x * x); g.rotation.set(0, (it.spin ? x * it.spin : it.turn ?? 0) * (it.spin ? 1 : DEG), 0); }
        g.scale.setScalar(it.grow ? lerp(it.grow[0], it.grow[1], smooth(0, 1, x / Math.max(.3, dur - (it.delay ?? 0) - .1))) : 1);
        if (it.hidden) g.visible = false;
      }
    };
    META.push({ t: t0, pl,
      people: people.map((p) => ({ id: p.h.actor.id, verb: p.spec.verb ?? 'stand', sit: p.sit, lie: p.lie, fall: !!p.v.fall, air: AIR.includes(p.spec.verb), platform: p.platform })),
      things: [
        ...people.filter((p) => p.spec.hold || p.spec.auto).map((p) => ({ g: (p.spec.hold || p.spec.auto).in(set), name: (p.spec.hold || p.spec.auto).name, held: p.h.actor.id, flies: p.spec.verb === 'throw' || p.spec.verb === 'give' })).filter((x) => !x.flies),
        ...(o.with || []).filter((it) => it.thing).map((it) => ({ g: it.thing.in(set), name: it.thing.name, flies: it.from !== undefined || it.drop > 0, stood: !!spots.get(it)?.standG || spots.get(it)?.z === -7.7, platform: platform(shape(it.thing.in(set))) }))] });
    for (const it of o.with || []) if (it.drop) { const tt = t0 + (it.delay ?? 0) + Math.sqrt(it.drop / 30); if (tt < t0 + dur - .03) snd(tt, 'thud', { db: -11, on: 'thing drops' }); }
    // ---- the camera
    const still = best.cam;
    const view = (still, yaw, pitch) => (t, u) => {
      const f = tracking ? frame(ptsAt([t]), signs, sz, yaw, pitch, fov) : still;
      const p = f.pos.clone(), l = f.look.clone(), d = p.clone().sub(l); const e = EASE.io(u), q_ = EASE.out(u);
      let fv = f.fov;
      if (move === 'push' || move === 'over') d.multiplyScalar(1.16 - .1 * u - .06 * q_); else if (move === 'pull') d.multiplyScalar(1 + .12 * u + .05 * q_);
      else if (move === 'orbit') d.applyAxisAngle(V(0, 1, 0), (e - .5) * (c.amount ?? (pl.indoor ? 22 : 40)) * DEG);
      else if (move === 'crane') { d.multiplyScalar(1 + .12 * e); d.y += (e - .7) * 4; }
      else if (move === 'fly') { d.multiplyScalar(1.55 - .55 * q_); d.applyAxisAngle(V(0, 1, 0), (1 - e) * .3); }
      else if (move === 'low' || move === 'high') d.multiplyScalar(1.09 - .09 * q_);
      else d.multiplyScalar(1.04 - .04 * u);
      // the camera never stops: a slow sideways drift, or a shot of people standing reads as a still picture
      if (move !== 'orbit' && move !== 'fly' && !s.board) d.applyAxisAngle(V(0, 1, 0), (u - .5) * (pl.indoor ? 7 : 10) * DEG * (SHOTS.indexOf(s) % 2 ? 1 : -1));
      p.copy(l).add(d); p.y = Math.max(.7, p.y);
      return { p: [p.x, p.y, p.z], l: [l.x, l.y, l.z], fov: fv };
    };
    rows.push({ t: t0, set, look, tag: s.tag, cam: view(still, yaw0, pit), act, weather: s.weather });
    // the video runs on after the last word (whole bars of the song), which a writer cannot time: a long last shot gets a
    // second view of the same moment
    if (s === SHOTS.at(-1) && dur > 4.5) { const yaw = clamp(yaw0 + (yaw0 > 0 ? -30 : 30), -lim, lim);
      rows.push({ t: t0 + dur * .55, set, look, tag: s.tag, cam: view(frame(whole, signs, sz, yaw, pit + 8, fov), yaw, pit + 8), act, weather: s.weather }); }
  }
  for (const r of rows) S(r.t, r.set, r.look, { tag: r.tag, cam: r.cam, act: r.act, weather: r.weather });
  window.__kit = { shots: rows.map((r) => ({ t: r.t, set: r.set, look: r.look })) };
  window.__placementCheck = () => check(META);
}

export { cast, place, shot, thing, FX as fx, snd, w, L, DUR as END, box, cyl, sph, mesh, grp, plastic, THREE, __done };
