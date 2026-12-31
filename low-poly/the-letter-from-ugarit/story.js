// "The Letter From Ugarit" (about 1190-1185 BC; Cline, 1177 B.C., rev. ed. 2021; Coquinot, Bouquillon, Leclaire, Matoian 2008).
// Suspense through the king's own letters: the viewer knows the city will fall while the king is still writing for help. Sets: the
// palace courtyard (COURT, with a storeroom beside it), the coast south of Ugarit (COAST: enemy galleys, burning villages, the enemy
// camp at Rashu), the map of the eastern Mediterranean on the desk (M), the city of Ugarit (CITY: alive, burning, ruins, the 1950s dig)
// and a cutaway reconstruction of a two-storey palace room (RECON: the old kiln story, then the basket that probably fell).
// Tone: nobody is struck on screen, no bodies, no blood: the fall is fire and smoke far off, collapsed walls, people leaving.
// The enemy is never named (the Sea Peoples are unproven): plain tunics and helmets, no emblems. No readable text anywhere.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, lam, basic, T, box, plane, cyl, ball, group,
  each, set, hills, forest, scatter, person, walk, walkPose, SKIN, house, tent, shield, spear, fire, smokeColumn, campfire,
  table, notice, mapTable, shot, flash, sound, label, year, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);

// ------------------------------------------------------------ outfits (plain colours only)
const KING = { robe: 0x7a2430, trousers: 0x7a2430, sleeve: 0x7a2430, cape: 0x5a1a24, belt: 0xd8a83a, hat: 'crown', hair: 0xa8a098, beard: true, skin: SKIN.tan };
const SCRIBE = { robe: 0xe8e0cc, trousers: 0xe8e0cc, belt: 0x8a6a3a, hair: 0x2a1a10, skin: SKIN.tan };
const MSG = { shirt: 0xc8b48a, trousers: 0x8a7a5a, belt: 0x6a4a2a, hair: 0x3a2818, skin: SKIN.tan };
const HMSG = { robe: 0x4a5a7a, trousers: 0x4a5a7a, belt: 0x2a2a3a, hat: 'cap', hatM: 0x3a4a6a, hair: 0x2a1a10, beard: true, skin: SKIN.tan };
const FOE = { shirt: 0x8a7a62, trousers: 0x6a5a44, sleeve: 0x8a7a62, belt: 0x3a2a1a, hat: 'helmet', hatM: 0x8a8a7a, hair: 0x3a2818, skin: SKIN.tan };
const TOWN = (c, h = 0x2a1a10, f = false) => ({ robe: c, trousers: c, belt: 0x5a3e26, hair: h, beard: !f, longHair: f, skin: SKIN.tan });
const DIGGER = { shirt: 0xe8e0d0, trousers: 0xb8a888, sleeve: 0xe8e0d0, belt: 0x5a4a3a, hat: 'wide', hatM: 0xd8c8a0, hair: 0x5a3a20, skin: SKIN.light };
const RES = (c) => ({ coat: c, trousers: 0x3a3a40, button: 0x3a3a40, hair: 0x6a5a48, skin: SKIN.light });
const P = (scene, o, x, z, ry = 0, y = 0) => { const p = person(o); scene.add(p.g); p.g.position.set(x, y, z); p.g.rotation.y = ry; return p; };
const clayM = lam({ color: 0xb4825a, emissive: 0x1a0c04 }), clayDark = lam({ color: 0x8a5e3e, emissive: 0x140a04 });
const tablet = (parent, x, y, z, ry = 0, s = 1) => box(parent, 0.2 * s, 0.035 * s, 0.27 * s, clayM, x, y, z, 0, ry, 0);
const jar = (parent, x, z, s = 1) => { const g = group(parent, x, 0, z); cyl(g, 0.28 * s, 0.2 * s, 0.9 * s, 8, lam({ color: 0xc08a5a, emissive: 0x140a04 }), 0, 0.45 * s, 0);
  cyl(g, 0.16 * s, 0.28 * s, 0.22 * s, 8, lam({ color: 0xc08a5a, emissive: 0x140a04 }), 0, 1.0 * s, 0); cyl(g, 0.12 * s, 0.12 * s, 0.02, 8, lam(0x1e140c), 0, 1.115 * s, 0); return g; };
// a Bronze Age galley (built here: the engine's ship has gunports): long hull, curved posts, one mast, a square sail, oars. Bow toward +x.
function galley(parent, { sail = 0xe8dcc0, wood = 0x9a7048, s = 1 } = {}) {
  const g = group(parent), hm = lam({ map: T.plank, color: wood }), dk = lam(0x4a3220); g.scale.setScalar(s);
  box(g, 7, 0.7, 1.6, hm, 0, 0.35, 0); box(g, 6.8, 0.08, 1.4, dk, 0, 0.72, 0);
  for (const sd of [-1, 1]) { box(g, 1.2, 0.55, 1.1, hm, sd * 3.9, 0.55, 0, 0, 0, sd * -0.25); box(g, 0.22, 1.4, 0.22, hm, sd * 4.45, 1.25, 0, 0, 0, sd * -0.4); }
  box(g, 7.2, 0.14, 0.1, dk, 0, 0.78, 0.8); box(g, 7.2, 0.14, 0.1, dk, 0, 0.78, -0.8);
  cyl(g, 0.07, 0.09, 4.2, 5, dk, 0, 2.8, 0); box(g, 0.1, 0.1, 3.4, dk, 0, 4.6, 0);
  plane(g, 3.2, 2.5, lam({ color: sail, side: THREE.DoubleSide, emissive: 0x141210 }), 0.12, 3.3, 0, 0, PI / 2);
  for (let i = -2; i <= 2; i++) for (const sd of [-1, 1]) box(g, 0.06, 0.06, 2.0, dk, i * 1.1, 0.45, sd * 1.5, sd * 0.4, 0, 0);
  return g;
}

// ============================================================ SET COURT: the palace courtyard of Ugarit (back wall at z -4; storeroom at x 20)
const COURT = set({ sky: 'day', fog: [30, 140], ground: 'dirt' });
hills(COURT, { z: -110, h: [14, 26], colors: [0x6f7a6a, 0x7c8678] });
plane(COURT, 12, 10, lam({ map: T.stone, color: 0xe0d8c8 }), 0, 0.012, 0, -PI / 2, 0, 6, 5);
const wallM = lam({ map: T.plaster }), beamM = lam(0x5a3e26);
box(COURT, 12.4, 4.2, 0.5, wallM, 0, 2.1, -4.25); box(COURT, 0.5, 4.2, 9, wallM, -6, 2.1, 0.25); box(COURT, 0.5, 4.2, 9, wallM, 6, 2.1, 0.25);
box(COURT, 1.6, 2.6, 0.08, lam(0x3a2618), -2.6, 1.3, -3.98);                                         // a dark doorway in the back wall
for (const x of [-4.4, -1, 2.4, 4.6]) { cyl(COURT, 0.16, 0.18, 3.0, 8, beamM, x, 1.5, -3.2); }
box(COURT, 11.4, 0.25, 1.4, beamM, 0, 3.05, -3.45);                                                     // a shaded walk along the back wall
for (let i = 0; i < 5; i++) jar(COURT, -5.2 + i * 0.75, -3.6, 0.9);
const desk = table(COURT, 0, 0.15, 1.3, 0.7);
const tabs = [[-0.42, 0.12], [-0.42, -0.14], [0.45, -0.12]].map(([x, z]) => tablet(COURT, x, 0.84, 0.15 + z, 0.2));
const wet = box(COURT, 0.24, 0.045, 0.32, clayDark, 0.02, 0.845, 0.2);                                // the tablet being written
const scribe = P(COURT, SCRIBE, 0, -0.42, 0);
const stylus = cyl(scribe.hands[1], 0.015, 0.012, 0.28, 4, lam(0x8a6a3a), 0, 0.05, 0.08, 0.9, 0, 0);
const king = P(COURT, KING, 1.05, -0.55, -0.55);
const king0 = P(COURT, { ...KING, robe: 0x2a5a5a, trousers: 0x2a5a5a, sleeve: 0x2a5a5a, cape: 0x1e4040, hair: 0x2a1a10 }, 1.05, -0.55, -0.55);   // the king of the Cyprus letter: not named in our sources, so not drawn as Ammurapi
const msg = P(COURT, MSG, 4.5, 2.5);
const hmsg = P(COURT, HMSG, -4.5, 2.4);
const kingTab = tablet(king.hands[0], 0, -0.06, 0.12, 0, 1.1);
const held = tablet(msg.hands[0], 0, -0.06, 0.12, 0, 1.1); const held2 = tablet(hmsg.hands[1], 0, -0.06, 0.12, 0, 1.1);
each((t) => {
  // the scribe presses the stylus (L00, L10, L14): forearm dips in small strokes; else rests
  const writing = (t < E(0) + 0.6) || (t > L(10) - 0.3 && t < E(10) + 0.3) || (t > L(13) - 0.2 && t < E(14) + 0.5);
  scribe.arms[1].rotation.x = writing ? -0.75 - 0.12 * Math.abs(Math.sin(t * 7)) : -0.25; scribe.arms[0].rotation.x = -0.5;
  scribe.head.rotation.x = 0.42; scribe.g.rotation.x = 0.06;
  // the king speaks with one arm raised (L00, L13-L14), lowers his head at the scolding letter (L08)
  const speak = (t < E(0)) || (t > L(13) && t < E(14) + 0.5);
  king.g.visible = t >= L(5); king0.g.visible = t < L(5);
  for (const k of [king, king0]) { k.arms[1].rotation.x = speak ? -1.0 - 0.15 * Math.sin(t * 1.6) : -0.15; k.head.rotation.x = (t > at('scolded') + 0.2 && t < E(8) + 0.6) ? 0.4 : 0.05;
  k.g.rotation.y = t > L(8) - 0.5 && t < E(8) + 0.6 ? -1.4 : -0.55; }
  // L04: the messenger comes in, takes the tablet, leaves toward the camera side
  msg.g.visible = t > L(4) - 1 && t < L(5);
  if (t < at('warn')) walk(msg, [4.5, 2.5], [1.0, 0.75], L(4) - 0.6, at('cyprus', 2) + 0.2, t, { face: -2.3 });
  else walk(msg, [1.0, 0.75], [4.0, 3.5], at('warn') + 0.1, E(4) + 1.2, t);
  wet.visible = !(t > at('warn') && t < L(10)); held.visible = t > at('warn');
  msg.arms[0].rotation.x = t > at('cyprus', 2) && t < at('warn') + 0.3 ? -1.1 : -0.3;
  // L08: a Hittite messenger hands the king a tablet
  hmsg.g.visible = t > L(8) - 0.8 && t < L(9);
  walk(hmsg, [-3.5, 1.6], [-0.15, 0.85], L(8) - 0.8, at('scolded') - 0.1, t, { face: 1.1 });
  hmsg.arms[1].rotation.x = t > at('scolded') - 0.3 && t < at('scolded') + 0.3 ? -1.2 : -0.2; held2.visible = t < at('scolded') + 0.3;
  kingTab.visible = t > at('scolded') + 0.3 && t < L(10); king.arms[0].rotation.x = kingTab.visible ? -1.1 : 0;   // the king reads the letter
});
// the storeroom beside the palace (x 20): empty jars, a woman and a man with empty baskets (L07, L09)
const STX = 20;
box(COURT, 0.5, 3.6, 8, wallM, STX - 3.5, 1.8, -1); box(COURT, 7.5, 3.6, 0.5, wallM, STX, 1.8, -4.6);
plane(COURT, 7, 8, lam({ map: T.dirt }), STX, 0.013, -1, -PI / 2);
const store = []; for (let i = 0; i < 9; i++) store.push(jar(COURT, STX - 2.6 + (i % 5) * 0.9, -3.8 + Math.floor(i / 5) * 0.95, 1.15));
jar(COURT, STX + 0.2, -0.6, 1.15).rotation.z = 1.35;                                                     // one jar lies tipped over, empty
const basketM = lam({ map: T.thatch, color: 0xd0b080 });
const buyers = [TOWN(0x6a5a8a, 0x2a1a10, true), TOWN(0x8a7a5a)].map((o, i) => { const p = P(COURT, o, STX - 0.8 + i * 1.5, 1.4 + i * 0.3, 0.3 - i * 0.5);
  cyl(p.hands[0], 0.2, 0.15, 0.22, 8, basketM, 0, -0.12, 0.12); p.arms[0].rotation.x = -0.6; p.head.rotation.x = 0.3; return p; });

// ============================================================ SET COAST: the coast south of Ugarit (sea toward +z, the shore along z 8)
const COAST = set({ sky: 'day', fog: [40, 190], ground: 'sand' });
plane(COAST, 400, 160, lam({ map: (() => { const w = T.water.clone(); w.needsUpdate = true; return w; })(), color: 0xb8c8cc }), 0, 0.03, 88, -PI / 2, 0, 100, 40);
plane(COAST, 400, 30, lam({ map: T.grass }), 0, 0.015, -12, -PI / 2, 0, 100, 8);
hills(COAST, { z: -120, h: [16, 30], colors: [0x6f7a6a, 0x7c8678, 0x66705e] });
forest(COAST, scatter(40, -80, 80, -40, -6, [1.3, 2.4]), 'oak', 0x5a7a3a);
// small villages along the shore that burn in L00-L03
const vill = [[-14, 0], [-6, -3], [6, -1], [14, -4]];
vill.forEach(([x, z], i) => { house(COAST, x, z, { w: 3, d: 2.6, h: 2.2, wall: 'plaster', roof: 'flat' }); house(COAST, x + 3.6, z - 1.5, { w: 2.6, d: 2.4, h: 2.0, wall: 'plaster', roof: 'flat' });
  fire(COAST, x, 2.3, z, 2.8, { t1: L(5) }); smokeColumn(COAST, x, 2.8, z, { t1: L(5), n: 28, color: 0x4a4644, size: 3.4, h: 14 }); });
const raid = Array.from({ length: 7 }, (_, i) => { const g = galley(COAST, { sail: [0xe8dcc0, 0xd8c8a8][i % 2] }); g.position.set(-24 + i * 9, 0, 16 + (i % 3) * 3.5); return g; });
// the enemy camp at Rashu (x 60): beached galleys, tents, cooking fires, soldiers
const RX = 60;
[[RX - 6, 9.5, 0.3], [RX + 2, 10, -0.2], [RX + 9, 9.4, 0.1]].forEach(([x, z, r]) => { const g = galley(COAST, { sail: false }); g.position.set(x, -0.2, z); g.rotation.y = PI / 2 + r; g.rotation.z = 0.05; });
for (let i = 0; i < 9; i++) tent(COAST, RX - 8 + (i % 5) * 3.8, 1 - Math.floor(i / 5) * 4, { color: [0xd8ccb0, 0xc8bc9a][i % 2] });
[[RX - 3, 4.5], [RX + 4, 4], [RX + 10, 3]].forEach(([x, z]) => campfire(COAST, x, z));
const camp = [[RX - 2, 5.4, PI], [RX - 3.8, 4.0, 1.2], [RX + 3, 5.2, PI + 0.4], [RX + 5.2, 3.2, -1.6]].map(([x, z, r]) => { const p = P(COAST, FOE, x, z, r); spear(p.hands[1]).rotation.x = 0.1; return p; });
// L12: the advance troops march up the coast road toward Ugarit (toward -x)
const adv = Array.from({ length: 8 }, (_, i) => { const p = P(COAST, FOE, 0, 0); spear(p.hands[1]).rotation.x = 0.1; shield(p.hands[0], 0x8a7050).position.set(-0.12, 0.25, 0.22); return p; });
// L29: one ship of Ugarit sails out to sea, toward Cyprus
const outbound = galley(COAST, { sail: 0xf0e8d8, s: 0.9 });
each((t) => {
  raid.forEach((g, i) => { g.visible = t < L(5); g.position.x = -24 + i * 9 + 1.2 * t; g.position.y = 0.05 * Math.sin(t * 1.3 + i); g.rotation.x = 0.02 * Math.sin(t + i); });
  adv.forEach((p, i) => { const row = Math.floor(i / 2), side = i % 2; walk(p, [RX - 12 - row * 1.2, 6.2 + side * 0.9], [RX - 26 - row * 1.2, 6.2 + side * 0.9], L(12) - 0.4, E(12) + 1.6, t); p.g.visible = t > L(11) + 0.2 && t < L(13); });
  outbound.visible = t > L(28); outbound.position.set(-10 + 0.6 * (t - L(29)), 0.05 * Math.sin(t * 1.3), 14 + 2.2 * Math.max(0, t - L(29))); outbound.rotation.y = -1.2;
});

// ============================================================ SET M: the map of the eastern Mediterranean (north at the top)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, 5.2], [-3.2, 5.2], [-3.2, 4.4], [-1.5, 4.2], [0, 4.5], [1.2, 4.3], [1.5, 4.0], [1.7, 3.2], [1.9, 2.2], [2.0, 1.4], [2.1, 0.5], [2.0, -0.3], [1.2, -0.6], [0.0, -1.0], [-1.2, -1.4], [-2.2, -1.0], [-2.6, -1.3], [-3.2, -1.6]]);
M.land([[-0.6, 0.3], [0.2, 0.1], [0.9, 0.0], [1.35, -0.25], [1.0, 0.3], [0.4, 0.7], [-0.3, 0.7]]);
const hat = M.region([[-2.0, -4.6], [1.6, -4.6], [1.9, -2.6], [0.6, -1.8], [-1.6, -2.2]], 0xb8804a);
const luk = M.region([[-3.1, -2.6], [-1.8, -2.6], [-1.6, -1.55], [-2.2, -1.1], [-2.6, -1.35], [-3.1, -1.65]], 0x8aa070);
M.tint(luk, [[-1, 0x8aa070], [at('lukka') - 0.1, 0x6a90c0]]);
M.pin(2.0, -0.12, { t0: L(1) - 0.2 });                                                                  // Ugarit
M.pin(0.35, 0.35, { t0: at('already', 3) + 0.2, color: 0xe8c040 });                                                 // Cyprus (L28)
M.pin(2.75, -1.2, { t0: at('carchemish') - 0.1, color: 0x3a8ac8 });                                       // Carchemish
M.pin(-0.3, 4.6, { t0: at('egypt') - 0.1, color: 0x3a8ac8 });                                             // Egypt
M.line([[2.0, -0.2], [2.25, -1.0], [1.5, -2.1], [0.5, -3.2]], { t0: at('soldiers'), t1: at('lands') + 0.3, arrow: true, width: 0.06, until: L(24) });
M.line([[1.85, -0.05], [1.4, -0.45], [0.2, -0.75], [-1.0, -1.15], [-1.9, -1.45]], { t0: at('ships', 2), t1: at('lukka') + 0.2, arrow: true, width: 0.06, color: 0x9ad0ff, until: L(24) });
M.line([[1.85, 0.1], [1.55, 1.5], [1.2, 3.0], [0.3, 3.95], [-0.25, 4.35]], { t0: at('begged'), t1: at('egypt') + 0.4, arrow: true, width: 0.06, color: 0xffe080, until: L(24) });
M.line([[2.05, -0.25], [2.4, -0.8], [2.7, -1.1]], { t0: at('viceroy') - 0.2, t1: at('carchemish') + 0.2, arrow: true, width: 0.05, until: L(24) });
M.line([[1.85, -0.05], [1.35, 0.1], [0.75, 0.25]], { t0: at('already', 3), t1: at('cyprus', 4) + 0.3, arrow: true, width: 0.06, color: 0xffe080 });
// L24: a closed and an open book on the desk beside the map (scribble pages only)
const BK = group(M.set, 6.2, 0, 1.0, 0.25);
box(BK, 2.6, 0.12, 1.8, lam(0x6a2a2a), 0, 0.0, 0);
const pgs = [notice(BK, -0.64, 0.075, 0, 1.2, 1.7), notice(BK, 0.64, 0.075, 0, 1.2, 1.7)]; pgs.forEach((p) => { p.rotation.x = -PI / 2; });
box(BK, 0.06, 0.02, 1.7, lam(0x4a3a2a), 0, 0.07, 0);

// ============================================================ SET CITY: Ugarit by the sea (sea toward +z from z 18); the palace at the centre
const CITY = set({ sky: 'day', fog: [40, 200], ground: 'dirt' });
plane(CITY, 400, 150, lam({ map: (() => { const w = T.water.clone(); w.needsUpdate = true; return w; })(), color: 0xb8c8cc }), 0, 0.03, 93, -PI / 2, 0, 100, 40);
plane(CITY, 400, 8, lam({ map: T.sand }), 0, 0.02, 15, -PI / 2, 0, 100, 2);
hills(CITY, { z: -120, h: [16, 30], colors: [0x6f7a6a, 0x7c8678, 0x66705e] });
forest(CITY, scatter(40, -90, 90, -60, -24, [1.3, 2.4]), 'oak', 0x5a7a3a);
const grassOver = plane(CITY, 70, 50, lam({ map: T.grass, transparent: true, opacity: 0.0 }), 0, 0.016, -6, -PI / 2, 0, 18, 12);
const HOUSES = group(CITY), RUINS = group(CITY), stoneM = lam({ map: T.stone, color: 0xd8ccb4 });
const lots = [];
for (let gx = -6; gx <= 6; gx++) for (let gz = -5; gz <= 2; gz++) { const x = gx * 4.2 + (gz % 2) * 1.2, z = gz * 4.0;
  if (Math.abs(x) < 6.5 && z > -12 && z < 0) continue;                                                     // the palace
  if (Math.abs(z - 3.6) < 1.6) continue;                                                                   // the street along the shore side
  if (Math.abs(x + 2) < 1.4) continue;                                                                     // a lane north to south
  lots.push([x, z, 2.2 + ((gx * 7 + gz * 3) % 3) * 0.35]); }
lots.forEach(([x, z, h], i) => house(HOUSES, x, z, { w: 3.3, d: 3.0, h, wall: i % 4 ? 'plaster' : 'sandstone', roof: 'flat' }));
// the palace: a block of rooms round a courtyard
const PAL = group(HOUSES);
for (const [x, z, w, d, h] of [[0, -11, 13, 2.2, 5.0], [-5.6, -6, 2.2, 8, 4.6], [5.6, -6, 2.2, 8, 4.6], [-3.4, -1.5, 5, 2.2, 4.2], [3.4, -1.5, 5, 2.2, 4.2]]) {
  box(PAL, w, h, d, lam({ map: T.stone, color: 0xe8dcc4 }), x, h / 2, z); box(PAL, w + 0.2, 0.25, d + 0.2, lam(0xc8bca4), x, h + 0.12, z); }
const HARB = group(CITY); box(HARB, 14, 0.5, 2.0, stoneM, 6, 0.25, 17.4);
[[3, 19.6], [10.5, 19.9]].forEach(([x, z], i) => { const g = galley(HARB, { sail: false }); g.position.set(x, 0, z); g.rotation.y = i ? 0.06 : -0.04; });
// ruins (L16 on): low wall stubs where the houses stood, rubble heaps, the palace's broken walls
lots.forEach(([x, z], i) => { const g = group(RUINS, x, 0, z); const hh = 0.4 + (i % 3) * 0.25;
  box(g, 3.3, hh, 0.35, stoneM, 0, hh / 2, -1.35); box(g, 0.35, hh * 0.8, 2.7, stoneM, -1.5, hh * 0.4, 0); if (i % 2) box(g, 0.35, hh * 1.2, 2.7, stoneM, 1.5, hh * 0.6, 0);
  for (let k = 0; k < 3; k++) box(g, 0.5, 0.3, 0.45, stoneM, (rnd() - 0.5) * 2, 0.15, (rnd() - 0.5) * 2, rnd(), rnd(), rnd()); });
for (const [x, z, w, d, h] of [[0, -11, 13, 2.2, 1.2], [-5.6, -6, 2.2, 8, 0.9], [5.6, -6, 2.2, 8, 1.4], [-3.4, -1.5, 5, 2.2, 0.7], [3.4, -1.5, 5, 2.2, 1.0]]) box(RUINS, w, h, d, stoneM, x, h / 2, z);
// L16 close: arrowheads on the ground by a fallen wall (x 9, z 10)
const ARR = group(RUINS, 9, 0, 9.5);
plane(ARR, 3, 3, lam({ map: T.dirt }), 0, 0.02, 0, -PI / 2);
const bronze = lam({ color: 0xb08040, emissive: 0x1a1004 });
[[-0.3, 0.1, 0.4], [0.15, -0.2, 2.1], [0.4, 0.25, 4.0], [-0.1, 0.45, 1.2], [0.6, -0.3, 5.1]].forEach(([x, z, r]) => { const a = group(ARR, x, 0.02, z, r); a.scale.setScalar(1.8); cyl(a, 0, 0.035, 0.13, 3, bronze, 0, 0.0, 0.0, PI / 2); cyl(a, 0.008, 0.008, 0.08, 4, bronze, 0, 0, -0.1, PI / 2); });
for (let k = 0; k < 7; k++) box(ARR, 0.55, 0.32, 0.45, stoneM, -0.6 + rnd() * 1.4, 0.16, -0.9 - rnd() * 0.5, rnd(), rnd(), rnd());
// fire and smoke over the city (L15-L18)
const burn = [[-10, -6], [-4.5, -14], [9, -9], [13, 1], [-14, 1], [3, -17], [17, -13]];
burn.forEach(([x, z], i) => { fire(CITY, x, 2.6, z, 3.4, { t0: L(15) - 0.2, t1: L(19) }); smokeColumn(CITY, x, 3.2, z, { t0: L(15) - 0.2, t1: L(19), n: 32, color: 0x3e3a38, size: 5.5, h: 22 }); });
// L17: townspeople leave along the street toward -x
const leaving = [TOWN(0x8a6a4a), TOWN(0x6a5a8a, 0x2a1a10, true), TOWN(0x5a6a5a), TOWN(0xa08a6a, 0x4a3020, true), TOWN(0x7a4a3a), TOWN(0x6a6a7a, 0x2a1a10, true), TOWN(0x8a7a5a, 0xa8a098)]
  .map((o, i) => { const p = P(CITY, o, 0, 0); if (i % 3 === 1) { cyl(p.hands[0], 0.2, 0.15, 0.22, 8, basketM, 0, -0.12, 0.12); } return p; });
// L18: a man buries a jar of valuables by a wall (x 12.6, z 6.2), then goes
const burier = P(CITY, TOWN(0x6a5040), 34.7, 4.0, -PI / 2); burier.g.rotation.order = 'YXZ';
const pot = group(CITY, 34, 0, 4.0); cyl(pot, 0.2, 0.14, 0.42, 8, lam({ color: 0xa8784e, emissive: 0x140a04 }), 0, 0.21, 0); cyl(pot, 0.11, 0.11, 0.03, 8, lam(0x2a1a10), 0, 0.43, 0);
const hole = cyl(CITY, 0.34, 0.34, 0.01, 10, lam(0x2a1e14), 34, 0.025, 4.0), heap = cyl(CITY, 0.1, 0.42, 0.18, 8, lam({ map: T.soil }), 34, 0.09, 4.0);
box(CITY, 3.4, 2.2, 0.4, lam({ map: T.plaster }), 34, 1.1, 3.2);                                      // the wall he digs beside (stays as a stub later)
// the 1950s dig (L20-L22): a trench in the ruins, workers, a low stone structure with tablets (no find-spot is claimed: the sources disagree)
const DIG = group(CITY);
plane(DIG, 7, 5, lam({ map: T.soil }), 1.5, 0.018, -7.5, -PI / 2, 0, 3, 2);
const KX = 2.6, KZ = -8.3;
box(DIG, 1.4, 0.55, 0.3, stoneM, KX, 0.27, KZ - 0.55); box(DIG, 0.3, 0.55, 1.4, stoneM, KX - 0.55, 0.27, KZ); box(DIG, 0.3, 0.55, 1.4, stoneM, KX + 0.55, 0.27, KZ);
for (let k = 0; k < 9; k++) tablet(DIG, KX + (k % 3 - 1) * 0.24, 0.06 + Math.floor(k / 3) * 0.04, KZ + 0.05 + (k % 2) * 0.12 - 0.1, rnd() * 0.6, 0.9);
const diggers = [[0.4, -7.2, 0.9], [-0.6, -8.6, 1.6], [1.8, -6.0, PI + 0.3]].map(([x, z, r]) => { const p = P(DIG, DIGGER, x, z, r); p.g.rotation.order = 'YXZ'; return p; });
const found = tablet(diggers[0].hands[1], 0, -0.05, 0.12, 0, 1.1);
const sieve = box(DIG, 0.8, 0.1, 0.6, lam({ map: T.plank }), -1.5, 0.05, -6.2); void sieve;
// L25: two later researchers with notes at a table by the trench
const LATER = group(CITY);
table(LATER, -1.6, -5.2, 1.4, 0.8, 0.2);
for (const [x, z] of [[-1.9, -5.2], [-1.35, -5.1]]) notice(LATER, x, 0.835, z, 0.36, 0.5);
LATER.children.slice(-2).forEach((n) => { n.rotation.x = -PI / 2; });
const res = [RES(0x3a4a5a), RES(0x5a4a3a)].map((o, i) => P(LATER, o, -2.4 + i * 1.6, -4.3, PI - 0.4 + i * 0.8));
each((t) => {
  const alive = t < at('collapsed') - 0.1, ruin = !alive;
  HOUSES.visible = alive; RUINS.visible = ruin; HARB.visible = t < L(15);
  grassOver.material.opacity = 0.85 * smooth(L(19) - 0.5, E(19), t);
  leaving.forEach((p, i) => { const off = i * 1.3; walk(p, [6 - off, 3.4 + (i % 2) * 0.7], [-18 - off, 3.4 + (i % 2) * 0.7], L(17) - 0.6, E(17) + 1.2, t); p.g.visible = t > L(16) && t < L(18); p.head.rotation.x = 0.15; });
  // the burial: he bends, the pot goes down, the earth heaps, he walks off
  const bend = smooth(L(18) - 0.3, L(18) + 0.3, t) * (1 - smooth(at('first') + 0.3, at('first') + 0.7, t));
  burier.g.rotation.x = 0.25 * bend; burier.arms[0].rotation.x = burier.arms[1].rotation.x = -1.2 * bend;
  if (t > at('first') + 0.6) walk(burier, [34.7, 4.0], [40, 4.6], at('first') + 0.6, E(18) + 1.0, t); else { burier.g.position.set(34.7, 0, 4.0); burier.g.rotation.y = -PI / 2; }
  burier.g.visible = t > L(17) && t < L(19);
  const down = smooth(L(18) + 0.2, at('first'), t); pot.position.y = -0.48 * down; pot.visible = t < L(19) && t > L(17); hole.visible = t > L(17) && down < 0.98 && t < L(19);
  heap.visible = down > 0.98 && t < L(19); 
  DIG.visible = t > L(20) - 0.2 && t < L(25); LATER.visible = t > L(25) - 0.2 && t < L(26);
  diggers.forEach((p, i) => { if (i === 0) { p.g.rotation.x = 0.3 * (1 - smooth(at('among') - 0.2, E(21), t)); p.arms[1].rotation.x = lerp(-0.4, -1.5, smooth(at('among') - 0.2, E(21), t)); }
    else { p.g.rotation.x = 0.35; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9 - 0.25 * Math.sin(t * 3 + i); } });
  found.visible = t > at('among') - 0.3;
  res.forEach((p, i) => { p.head.rotation.x = 0.35; p.arms[1].rotation.x = i ? -0.6 : -0.3; });
});

// ============================================================ SET RECON: a cutaway of two palace rooms, one above the other (the old kiln story, then the basket)
const RECON = set({ sky: 'day', fog: [40, 160], ground: 'dirt' });
hills(RECON, { z: -110, h: [14, 26], colors: [0x6f7a6a, 0x7c8678] });
const rWall = lam({ map: T.plaster, color: 0xe0d4bc });
plane(RECON, 6, 5, lam({ map: T.stone, color: 0xd8d0c0 }), 0, 0.012, -0.5, -PI / 2, 0, 3, 2.5);
box(RECON, 6.4, 6.4, 0.4, rWall, 0, 3.2, -3.1); box(RECON, 0.4, 6.4, 5.4, rWall, -3.1, 3.2, -0.5); box(RECON, 0.4, 6.4, 5.4, rWall, 3.1, 3.2, -0.5);
box(RECON, 0.12, 0.12, 5.2, beamM, -1.0, 2.94, -0.5); box(RECON, 0.12, 0.12, 5.2, beamM, 2.6, 2.94, -0.5);
const floorL = box(RECON, 3.6, 0.22, 5.2, lam({ map: T.plank }), -1.1, 3.1, -0.5);                       // the upper floor (left part stays)
const hinge = group(RECON, 0.7, 3.1, -0.5); const floorR = box(hinge, 2.2, 0.22, 5.2, lam({ map: T.plank }), 1.1, 0, 0);   // the part that gives way
for (let i = 0; i < 4; i++) jar(RECON, -2.5 + i * 0.6, -2.5, 0.8).position.y = 3.21;                    // jars upstairs
const KRX = 1.6, KRZ = -1.6, kiln = group(RECON, KRX, 0, KRZ);
box(kiln, 1.4, 0.6, 0.3, stoneM, 0, 0.3, -0.55); box(kiln, 0.3, 0.6, 1.4, stoneM, -0.55, 0.3, 0); box(kiln, 0.3, 0.6, 1.4, stoneM, 0.55, 0.3, 0);
const kilnTabs = Array.from({ length: 8 }, (_, k) => tablet(kiln, (k % 3 - 1) * 0.22, 0.1 + Math.floor(k / 3) * 0.04, (k % 2) * 0.16 - 0.05, k * 0.4, 0.9));
const glow = fire(RECON, KRX, 0.05, KRZ, 1.3, { t0: L(23) - 0.2, t1: L(24) });
const kLight = new THREE.PointLight(0xff9040, 0, 6, 1.5); kLight.position.set(KRX, 1.0, KRZ + 0.6); RECON.add(kLight);
const smokeOut = []; for (const [x, z] of [[-10, -30], [8, -36], [16, -24]]) smokeOut.push(smokeColumn(RECON, x, 2, z, { t0: L(23) - 0.2, t1: L(24), color: 0x4a4644, size: 3.4, h: 18 }));
const basket = group(RECON, KRX, 3.21, KRZ);
cyl(basket, 0.34, 0.27, 0.42, 8, basketM, 0, 0.21, 0);
const bTabs = Array.from({ length: 5 }, (_, k) => tablet(basket, (k - 2) * 0.09, 0.44, 0, 0.3 + k * 0.5, 0.8));
const spill = Array.from({ length: 6 }, (_, k) => tablet(RECON, KRX + (rnd() - 0.5) * 0.8, 0.06 + k * 0.02, KRZ + 0.1 + (rnd() - 0.5) * 0.6, rnd() * 3, 0.9));
const dustR = Array.from({ length: 10 }, () => ({ m: ball(RECON, 0.4, basic({ color: 0xd8c8a8, transparent: true, opacity: 0.4, depthWrite: false })), x: KRX + (rnd() - 0.5) * 1.6, z: KRZ + (rnd() - 0.5) * 1.2, s: 0.6 + rnd() * 0.8 }));
each((t) => {
  const old = t < L(24);
  kLight.intensity = old ? 4 : 0; kilnTabs.forEach((m) => { m.visible = old || t > L(27) - 0.2; });
  basket.visible = !old && t < L(28); bTabs.forEach((m) => { m.visible = !old; });
  const give = smooth(at('floor') - 0.2, at('floor') + 0.4, t), fall = smooth(at('floor') + 0.1, at('basket') + 0.35, t);
  hinge.rotation.z = -0.95 * give;
  basket.position.y = lerp(3.21, 0.12, fall * fall); basket.rotation.z = 1.2 * fall; basket.position.x = KRX + 0.25 * fall;
  const landed = t > at('basket') + 0.35;
  spill.forEach((m) => { m.visible = landed && t < L(28); });
  dustR.forEach((d) => { const k = lin(at('basket') + 0.3, at('basket') + 1.6, t); d.m.visible = k > 0 && k < 1; d.m.position.set(d.x, 0.3 + k * 1.2, d.z); d.m.scale.setScalar(d.s * (0.4 + k)); d.m.material.opacity = 0.45 * (1 - k); });
});

// ============================================================ shots (cut on words)
shot(0, COURT, [[0.55, 1.62, 2.9], [0.55, 1.35, -0.5]], [[0.55, 1.58, 2.5], [0.55, 1.35, -0.5]]);                               // the scribe writes, the king speaks
shot(at('ships'), COAST, [[-30, 6, 44], [-4, 2, 2]], [[-27, 6, 43], [-3, 2, 2]], { fov: 44 });                                // galleys off a burning shore
shot(L(1), M.set, [[1.2, 7.4, -1.6], [1.2, 0, -1.6]], [[1.1, 6.6, -1.9], [1.1, 0, -1.9]], { ease: 'out', up: 'map' });     // the army to the Hittite lands
shot(at('hittite'), M.set, [[0.9, 5.8, -2.4], [0.9, 0, -2.4]], [[0.8, 5.2, -2.6], [0.8, 0, -2.6]], { ease: 'out', up: 'map' });   // close on the Hittite lands, the arrow arriving
shot(at('ships', 2), M.set, [[-1.2, 6.8, -1.3], [-1.2, 0, -1.3]], [[-1.4, 6.2, -1.4], [-1.4, 0, -1.4]], { ease: 'out', up: 'map' });   // the fleet to Lukka
shot(L(3), COAST, [[-40, 6, 6], [10, 1, 20]], [[-38, 5.8, 6.5], [10, 1, 20]], { fov: 40 });                                  // the line of seven galleys
shot(L(4), COURT, [[-1.4, 1.75, 3.2], [0.5, 1.25, 0.0]], [[-1.2, 1.75, 3.0], [0.5, 1.25, 0.0]]);                             // the messenger takes the tablet
shot(L(5), CITY, [[-4, 16, 46], [0, 0, -6]], [[-2, 14, 42], [0, 0, -6]], { fov: 46 });                                        // Ugarit by the sea, wide
shot(at('coast'), CITY, [[22, 4.5, 31], [4, 1.5, 12]], [[21, 4.4, 30.4], [3, 1.5, 12]]);                                     // the harbour, ships at the quay
shot(L(6), COURT, [[2.4, 1.85, 1.0], [1.05, 1.68, -0.55]], [[2.3, 1.85, 0.9], [1.05, 1.7, -0.55]]);                       // the king's face
shot(L(7), M.set, [[0.4, 10, -2.2], [0.4, 0, -2.2]], [[0.4, 9.2, -2.3], [0.4, 0, -2.3]], { ease: 'out', up: 'map' });       // famine in the Hittite lands (wide map)
shot(L(8), COURT, [[0.2, 1.7, 4.6], [0.35, 1.3, 0.1]], [[0.2, 1.7, 4.3], [0.35, 1.3, 0.1]]);                                  // the Hittite messenger and the king, side on
shot(at('scolded') + 0.4, COURT, [[0.15, 1.8, -2.0], [1.05, 1.6, -0.55]], [[0.2, 1.8, -1.9], [1.05, 1.58, -0.55]]);         // the king's head goes down
shot(L(9), COURT, [[STX - 0.1, 1.6, 5.4], [STX - 0.1, 1.2, 1.4]], [[STX - 0.1, 1.6, 5.0], [STX - 0.1, 1.2, 1.4]]);           // people with empty baskets
shot(at('begged'), M.set, [[0.7, 8.4, 2.8], [0.7, 0, 2.8]], [[0.6, 7.6, 2.9], [0.6, 0, 2.9]], { ease: 'out', up: 'map' });   // a line south to Egypt
shot(L(10), COURT, [[-1.7, 1.6, 1.7], [0.3, 1.3, -0.4]], [[-1.6, 1.6, 1.5], [0.3, 1.3, -0.4]]);                              // the scribe writes again (other side)
shot(at('viceroy'), M.set, [[2.4, 5.0, -0.8], [2.4, 0, -0.8]], [[2.4, 4.4, -0.9], [2.4, 0, -0.9]], { ease: 'out', up: 'map' });   // Carchemish
shot(L(11), COAST, [[RX - 4, 9, 30], [RX, 0.5, 3]], [[RX - 3, 8.5, 28.5], [RX, 0.5, 3]], { fov: 44 });                        // the enemy camp at Rashu
shot(L(12), COAST, [[RX - 30, 1.6, 9.5], [RX - 18, 1.2, 6.5]], [[RX - 31, 1.6, 9.3], [RX - 20, 1.2, 6.5]]);                  // the advance troops on the coast road
shot(L(13), COURT, [[1.9, 1.95, 1.5], [1.05, 1.68, -0.55]], [[1.85, 1.95, 1.4], [1.05, 1.68, -0.55]]);                        // close on the king
shot(L(14), COURT, [[4.2, 5.6, 5.2], [0.4, 0.9, -0.3]], [[3.8, 5.3, 4.8], [0.4, 0.9, -0.3]]);                               // high: the king and the scribe alone
shot(L(15), CITY, [[24, 14, 40], [0, 2, -6]], [[21, 13, 37], [0, 2, -6]], { fov: 46 });                                       // the city burning, wide
shot(at('fire', 2), CITY, [[-24, 4.5, 10], [-10, 2.8, -6]], [[-23, 4.5, 9.5], [-10, 2.8, -6]]);                               // flames among the houses
shot(L(16), CITY, [[9.25, 0.6, 10.7], [9.1, 0.0, 9.5]], [[9.2, 0.55, 10.5], [9.1, 0.0, 9.5]]);                               // arrowheads by a fallen wall
shot(L(17), CITY, [[-12, 1.9, 9.8], [-4, 1.2, 3.6]], [[-12.6, 1.9, 9.6], [-5, 1.2, 3.6]]);                                    // people leaving along the street
shot(L(18), CITY, [[34.5, 1.7, 7.6], [34.4, 0.7, 4.0]], [[34.6, 1.7, 7.3], [34.4, 0.7, 4.0]]);                                   // a man buries a jar
shot(L(19), CITY, [[30, 12, 30], [0, 0, -6]], [[28, 13, 29], [0, 0, -6]], { fov: 46 });                                       // the empty ruins, grassed over
shot(L(20), CITY, [[6, 3.4, -1.0], [1.2, 0.6, -7.6]], [[5.5, 3.2, -1.4], [1.2, 0.6, -7.6]]);                                // the 1950s dig in the ruins
shot(L(21), CITY, [[2.6, 1.55, -5.0], [0.4, 1.3, -7.2]], [[2.5, 1.55, -5.1], [0.4, 1.3, -7.2]]);                            // a digger lifts a tablet
shot(L(22), CITY, [[1.2, 1.7, -8.9], [1.8, 1.5, -6.0]], [[1.25, 1.7, -8.7], [1.8, 1.5, -6.0]]);                            // the dig's leader
shot(at('kiln'), CITY, [[KX + 0.2, 1.6, KZ + 2.0], [KX, 0.2, KZ]], [[KX + 0.1, 1.45, KZ + 1.8], [KX, 0.2, KZ]]);             // the low stone structure, tablets inside
shot(L(23), RECON, [[3.2, 1.6, 3.4], [KRX, 0.5, KRZ]], [[2.9, 1.55, 3.0], [KRX, 0.5, KRZ]]);                                // the old story: a glowing kiln
shot(at('baking'), RECON, [[0.7, 0.9, 0.4], [KRX, 0.3, KRZ]], [[0.8, 0.85, 0.3], [KRX, 0.3, KRZ]]);                           // close on the tablets in the glow
shot(L(24), M.set, [[6.0, 4.2, 2.6], [6.2, 0, 1.0]], [[6.0, 3.8, 2.3], [6.2, 0, 1.0]], { ease: 'out' });                       // a textbook on the desk
shot(L(25), CITY, [[-1.4, 1.9, -8.2], [-1.6, 1.1, -4.6]], [[-1.5, 1.9, -8.0], [-1.6, 1.1, -4.6]]);                          // later researchers with notes
shot(L(26), RECON, [[0.9, 3.6, 6.8], [1.3, 1.8, -1.6]], [[1.0, 3.5, 6.4], [1.3, 1.8, -1.6]], { fov: 56 });                  // the cutaway: the basket falls
shot(L(27), RECON, [[-0.6, 1.2, 0.6], [KRX, 0.35, KRZ]], [[-0.5, 1.15, 0.4], [KRX, 0.35, KRZ]]);                           // the low structure, from the side
shot(L(28), COURT, [[0.35, 1.45, 1.05], [0.05, 0.85, 0.15]], [[0.3, 1.42, 0.95], [0.05, 0.85, 0.15]]);                       // tablets on the scribe's table
shot(at('already', 3), M.set, [[1.1, 5.4, 0.3], [1.1, 0, 0.3]], [[1.0, 4.8, 0.3], [1.0, 0, 0.3]], { ease: 'out', up: 'map' });  // a line from Ugarit to Cyprus
shot(L(29), COAST, [[-18, 3.0, 4], [-8, 1.5, 22]], [[-18.5, 3.0, 4.5], [-6, 1.5, 24]]);                                       // one ship sails out
shot(L(30), CITY, [[-4, 16, 46], [0, 0, -6]], [[-4.6, 15, 44], [0, 0, -6]], { fov: 46 });                                    // the empty city, as in L05

// ------------------------------------------------------------ overlays
flash(at('ships')); flash(L(1)); flash(L(3)); flash(L(4)); flash(L(5)); flash(L(6)); flash(L(7)); flash(L(8)); flash(L(9)); flash(at('begged')); flash(L(10));
flash(at('viceroy')); flash(L(11)); flash(L(13)); flash(L(15)); flash(L(20)); flash(L(23)); flash(L(24)); flash(L(25)); flash(L(26)); flash(L(28)); flash(at('already', 3)); flash(L(29)); flash(L(30));
year('about 1190 BC', at('eleven-ninety'), at('eleven-ninety') + 3);
label('Ugarit, Syria', 1.0, at('ships') - 0.1, { x: 0.1, y: 0.2 });
label('Hittite lands', at('hittite') + 0.1, at('ships', 2) - 0.1, { x: 0.1, y: 0.2 });
label('Lukka', at('lukka') + 0.1, L(3) - 0.1, { x: 0.1, y: 0.2 });
label('Ugarit', L(5) + 0.2, L(6) - 0.1, { x: 0.1, y: 0.22 });
label('Ammurapi', at('ammurapi'), L(7) - 0.1, { x: 0.1, y: 0.28 });
label('Egypt', at('egypt') + 0.1, L(10) - 0.1, { x: 0.1, y: 0.2 });
label('Carchemish', at('carchemish'), L(11) - 0.1, { x: 0.1, y: 0.2 });
label('Rashu', at('rashu'), L(12) - 0.1, { x: 0.1, y: 0.2 });
label('Ras Shamra, Syria', L(20) + 0.3, L(21) - 0.1, { x: 0.1, y: 0.2 });
label('the old story', L(23) + 0.2, L(24) - 0.1, { x: 0.1, y: 0.2 });
label('one reconstruction', L(26) + 0.2, E(27), { x: 0.1, y: 0.2 });
label('Cyprus', at('already', 3) + 0.3, L(29) - 0.1, { x: 0.1, y: 0.2 });
emph('seven', 'famine', 'scolded', 'rashu', 'arrowheads', 'generation', 'basket', ['not', 1]);
sound('wind', 0.2, 0.4); sound('tap', 0.6, 0.6); sound('tap', 1.4, 0.5); sound('whoosh', at('ships'), 0.5); sound('cloth', at('warn'), 0.5);
sound('cloth', L(8), 0.5); sound('tap', L(10) + 0.4, 0.5); sound('wind', L(11) + 0.2, 0.5); sound('whoosh', L(15) + 0.2, 0.7); sound('thud', at('collapsed'), 0.8);
sound('thud', at('buried') + 0.4, 0.4); sound('wind', L(19) + 0.2, 0.5); sound('clink', at('among') + 0.3, 0.4); sound('thud', at('basket'), 0.9); sound('wind', L(30), 0.5);
