// "The Battle Of Gaugamela" (331 BC). Omen frame: the moon goes dark over Babylon and its astronomers write it down; the same
// clay tablet later records the battle. Sets: BAB (a Babylon roof at night: opens and closes the video), PLAIN (the levelled
// plain by day), MAP (a map on a desk: Issus, Gaugamela, the battle as blocks), CAMP (the night before), GATE (Babylon opens),
// ROAD (dusk, the next summer), CASE (the museum). Every time is a word anchor.
// Tone rules: no one is hit on screen; chariots pass through open lanes; the charge cuts away before contact; Darius' death is an
// empty cart. Darius, Alexander and Parmenion are generic figures, never likenesses. No symbols, no readable text (the tablet's
// marks are scribbles).
const { THREE, at, lineStart, lineEnd, PI, rnd, smooth, lin, lerp, backOut, V, lam, basic, T, box, plane, cyl, ball, prism, group,
  each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, horse, gallop, house, tent, wall, tower, spear, shield, table,
  puff, fire, campfire, crowd, mapTable, shot, flash, label, year, emph } = window.LP;

const L = (i) => lineStart(i);
const LE = (i) => lineEnd(i);

// ------------------------------------------------------------ outfits (plain colours, no badges)
const PERS = { shirt: 0x9a5a3a, trousers: 0x6a5a7a, belt: 0x3a2a1e, hat: 'turban', hatM: 0xd8c8a0, beard: true, hair: 0x2a1a10, skin: SKIN.tan };
const PERS2 = { ...PERS, shirt: 0x5a6a8a, hatM: 0xc8b088 };
const DARIUS = { robe: 0x6a2a7a, trousers: 0x3a2a3a, belt: 0xd8a83a, hat: 'crown', beard: true, hair: 0x1a1410, skin: SKIN.tan, cape: 0xb8a070 };
const MACE = { shirt: 0xc8b890, trousers: 0xc8b890, armour: 0xb89040, hat: 'helmet', hatM: 0xb89040, belt: 0x4a3220, hair: 0x5a3a20 };
const ALEX = { shirt: 0xe8dcc0, trousers: 0xe8dcc0, armour: 0xd8b060, cape: 0xa82a2a, hat: 'helmet', hatM: 0xd8b060, hair: 0xb08a50 };
const PARM = { ...MACE, beard: true, hair: 0xb0aaa0, cape: 0x3a4a6a };
const ASTRO = { robe: 0xe0d4b8, trousers: 0xe0d4b8, belt: 0x8a6a3a, hat: 'turban', hatM: 0xf0e8d8, beard: true, hair: 0x1a1410, skin: SKIN.tan };

const clayM = lam({ color: 0xb8905c, emissive: 0x1a1006 }), markM = lam(0x5a3a20), metal = lam({ color: 0xc8c8c8, emissive: 0x202020 });
const woodM = lam({ map: T.plank, color: 0x9a7048 });

// a scythed chariot (faces local +z): cart, two wheels with blades on the hubs, two horses, a driver
function chariot(parent, driverOutfit = PERS, { blades = true } = {}) {
  const g = group(parent), wheels = [], horses = [];
  box(g, 1.1, 0.55, 0.8, woodM, 0, 0.88, 0); box(g, 1.1, 0.12, 0.85, lam(0x5a3e28), 0, 0.6, 0);
  box(g, 0.08, 0.08, 1.9, lam(0x5a3e28), 0, 0.7, 1.2);
  for (const s of [-1, 1]) {
    const w = group(g, s * 0.66, 0.55, 0); cyl(w, 0.55, 0.55, 0.08, 10, lam(0x6a4a2c), 0, 0, 0, 0, 0, PI / 2);
    for (let i = 0; i < 3; i++) box(w, 0.06, 1.0, 0.05, lam(0x3a2a1c), 0, 0, 0, i * PI / 3, 0, 0); wheels.push(w);
    if (blades) { box(g, 0.55, 0.05, 0.1, metal, s * 0.98, 0.55, 0); box(g, 0.22, 0.05, 0.3, metal, s * 1.2, 0.55, 0.1, 0, s * 0.4, 0); }
    const h = horse(g, s < 0 ? 0x6a4a2a : 0x8a6a4a); h.g.rotation.y = -PI / 2; h.g.position.set(s * 0.42, 0, 2.0); h.g.scale.setScalar(0.9); horses.push(h);
  }
  const d = person(driverOutfit); g.add(d.g); d.g.position.set(0, 0.62, -0.05); for (const a of d.arms) a.rotation.x = -0.9;
  return { g, wheels, horses, d };
}
const roll = (c, t, speed) => { c.wheels.forEach((w) => { w.rotation.x = t * speed; }); c.horses.forEach((h, i) => gallop(h, t + i * 0.1, speed > 0.1)); };
// a rider on a horse (horse faces local +x; the group is turned so the rider faces +z)
function rider(parent, outfit) {
  const g = group(parent), h = horse(g, outfit === ALEX ? 0xe8e0d0 : 0x6a4a2a); h.g.rotation.y = -PI / 2;
  const p = person(outfit); g.add(p.g); p.g.position.set(0, 0.9, 0); for (const l of p.legs) { l.rotation.x = -1.3; l.rotation.z = 0; } p.arms[0].rotation.x = p.arms[1].rotation.x = -0.6;
  return { g, h, p };
}

// ============================================================ SET BAB: a roof in Babylon at night (L01, L23, L25)
const BAB = set({ sky: 'night', fog: [40, 190], ground: null, light: 1.5 });
plane(BAB, 400, 400, lam({ map: T.sand, color: 0x9a8a70 }), 0, -3.2, 0, -PI / 2, 0, 100, 100, 30, 30);
box(BAB, 9, 3.2, 9, lam({ map: T.sandstone, color: 0xc8a878 }), 0, -1.6, -1);                           // the roof the astronomer stands on
for (const [x, z, w, d] of [[0, 3.4, 9, 0.2], [-4.4, -1, 0.2, 9], [4.4, -1, 0.2, 9]]) box(BAB, w, 0.45, d, lam({ map: T.sandstone, color: 0xb89868 }), x, 0.22, z);
const lowHouses = group(BAB, 0, -3.2, 0);
for (let i = 0; i < 40; i++) { const x = -40 + (i % 10) * 8.5 + rnd() * 2, z = -14 - Math.floor(i / 10) * 9 - rnd() * 3; if (Math.abs(x) < 6 && z > -16) continue; house(lowHouses, x, z, { w: 4 + rnd() * 2, d: 4, h: 2.6 + rnd() * 2.4, wall: 'sandstone', roof: 'flat' }); }
for (let i = 0; i < 4; i++) box(lowHouses, 28 - i * 6, 5, 28 - i * 6, lam({ map: T.sandstone, color: 0xb89a6a }), 18, 2.5 + i * 5, -85);   // a stepped temple tower in the distance
hills(BAB, { z: -170, colors: [0x2a3048, 0x262c44, 0x30364e] });
const moonM = new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false });
const moon = ball(BAB, 7, moonM, -8, 46, -140, 1);
const astro = person(ASTRO); BAB.add(astro.g); astro.g.position.set(0, 0, 0);
const tabHand = box(astro.hands[0], 0.2, 0.05, 0.28, clayM, 0.06, -0.02, 0.12); const stylus = cyl(astro.hands[1], 0.012, 0.012, 0.3, 4, lam(0xd8c89a), 0, 0.05, 0.1, 0.6, 0, 0);
const stand = table(BAB, 1.3, 0.4, 0.9, 0.7, -0.4);                                                                // a small stand with the big tablet
const tab = group(BAB, 1.3, 0.82, 0.4, -0.4); box(tab, 0.5, 0.09, 0.68, clayM, 0, 0.045, 0);
const marks = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { if (rnd() < 0.15) continue; const m = box(tab, 0.034, 0.014, 0.018, markM, -0.17 + c * 0.068 + rnd() * 0.01, 0.1, -0.27 + r * 0.075); m.rotation.y = rnd() * 0.6; marks.push(m); }
const lamp = group(BAB, 1.75, 0.82, 0.1); cyl(lamp, 0.05, 0.08, 0.08, 6, lam(0x8a5a30), 0, 0.04, 0); fire(lamp, 0, 0.08, 0, 0.18);
const MOONDARK = new THREE.Color(0x6a2a1e), MOONLIT = new THREE.Color(0xfff6d8);
each((t) => {
  // the moon darkens over L01, stays dark, brightens again over L23 (time has passed)
  const dark = smooth(0.2, 2.4, t) * (1 - smooth(at('clay') , at('battle', 2, true), t));
  moonM.color.copy(MOONLIT).lerp(MOONDARK, dark);
  // the astronomer: writes, looks up at the moon on "dark", back to the tablet
  const look = smooth(0.9, 1.4, t) * (1 - smooth(at('astronomers') - 0.3, at('astronomers'), t)) + (t > L(24) ? smooth(L(24), L(24) + 0.8, t) : 0);
  astro.g.rotation.y = 0.25; astro.head.rotation.set(-0.5 * look + 0.25 * (1 - look), -0.15 * look, 0);
  astro.arms[0].rotation.set(-1.0, 0, 0.2); astro.arms[1].rotation.set(-1.05 + 0.06 * Math.sin(t * 14) * (1 - look), 0, -0.25);
  // the marks on the big tablet: a first block written in L01, the rest in L23 (the battle)
  const n1 = Math.round(14 * lin(at('astronomers'), LE(0), t)), n2 = Math.round((marks.length - 14) * lin(at('clay'), LE(22), t));
  marks.forEach((m, i) => { m.visible = i < 14 ? i < n1 || t > L(22) : i - 14 < n2; });
});

// ============================================================ SET PLAIN: the levelled plain near Gaugamela, by day
const PLAIN = set({ sky: 'day', fog: [45, 190], ground: 'dirt' });
plane(PLAIN, 80, 44, lam({ map: T.sand, color: 0xe8dcb8 }), 0, 0.02, -2, -PI / 2, 0, 20, 11, 20, 12);       // the levelled ground, paler and smooth
{ const rm = lam(0x7a6a58), rm2 = lam(0x8a7a66);                                                        // rough ground with rocks all round it
  for (const [x, z] of scatter(260, -110, 110, -90, 60, [1, 1], (x, z) => Math.abs(x) > 41 || z < -25 || z > 21)) { const r = ball(PLAIN, 0.3 + rnd() * 0.7, rnd() > 0.5 ? rm : rm2, x, 0.1, z); r.scale.y = 0.6; } }
hills(PLAIN, { z: -150, colors: [0x9a8a6a, 0xa89878, 0x8a7a60] }); hills(PLAIN, { z: 150, colors: [0x9a8a6a, 0xa89878] });
// the Persian line (two blocks of infantry with Darius in the opening between them; the left-wing horsemen on the right end)
crowd(PLAIN, PERS, { rows: 5, cols: 22, x: -11.5, z: -19, face: 0, t0: -1 });
crowd(PLAIN, PERS2, { rows: 5, cols: 8, x: 5.2, z: -19, face: 0, t0: -1 });
const dar = chariot(PLAIN, DARIUS, { blades: false }); dar.g.position.set(0, 0, -15.2);
const parasol = group(dar.g, 0, 0, -0.3); cyl(parasol, 0.03, 0.03, 2.6, 4, lam(0x5a3e28), 0, 1.6, 0); cyl(parasol, 0.02, 0.8, 0.3, 8, lam(0xd8b060), 0, 2.9, 0);
const pcav = Array.from({ length: 8 }, (_, i) => { const r = rider(PLAIN, PERS2); return { ...r, x0: 10.2 + (i % 4) * 1.2, z0: -18.5 + Math.floor(i / 4) * 2.2 }; });
// the scythed chariots in front of the line
const LANES = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5];
const scy = LANES.map((x) => { const c = chariot(PLAIN, PERS); c.x = x; return c; });
const demo = chariot(PLAIN, PERS); demo.g.rotation.y = -PI / 2;
each((t) => { const k = lin(at('roll') - 0.4, L(5) + 0.2, t); demo.g.visible = t > at('roll') - 0.4 && t < L(5); demo.g.position.set(lerp(3, -12, k), 0, -8.6); roll(demo, t, 10); });
// workers clearing rocks (L05)
const rocks = Array.from({ length: 7 }, (_, i) => { const g = group(PLAIN); const r = ball(g, 0.5 + rnd() * 0.25, lam(0x7a6a58), 0, 0.3, 0); r.scale.y = 0.7; const p = person({ ...OUTFIT.peasant, skin: SKIN.tan }); PLAIN.add(p.g); return { g, p, x: -5 + i * 1.6 + rnd() * 0.5, z: -6 + (i % 3) * 2.2, s: i % 2 ? 1 : -1 }; });
// the Macedonian line: one front row of pikemen (they step apart for the chariots), the rest a crowd behind them
const phal = []; for (let x = -10; x <= 10; x += 1) { const p = person(MACE); PLAIN.add(p.g); const sp = spear(p.hands[1]); sp.scale.y = 2.0; sp.rotation.x = 0.15; shield(p.hands[0], 0xb89040).position.set(0, 0.2, 0.15); const lane = LANES.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a); phal.push({ p, x, lane }); }
crowd(PLAIN, MACE, { rows: 6, cols: 26, x: 0, z: 10.4, face: PI, t0: -1 });
const alex = rider(PLAIN, ALEX); const comp = Array.from({ length: 7 }, () => rider(PLAIN, MACE));
const dust = []; for (let i = 0; i < 12; i++) dust.push({ m: ball(PLAIN, 0.6, basic({ color: 0xd8c8a0, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, 0), ph: rnd(), dx: (rnd() - 0.5) * 2 });
each((t) => {
  // Darius: stands in his chariot; looks right in L15; in L20 the chariot turns and drives away with dust behind it
  const turn = smooth(at('turn') - 0.1, at('turn') + 0.7, t), away = lin(at('flee') - 0.2, at('flee') + 4, t);
  dar.g.rotation.y = PI * turn; dar.g.position.set(0, 0, -15.2 - away * 30);
  roll(dar, t, t > at('turn') - 0.1 && t < LE(19) + 2 ? 9 : 0);
  dar.d.head.rotation.y = t >= L(14) && t < L(16) ? -0.7 * smooth(L(14), L(14) + 0.5, t) : 0;
  dust.forEach((d, i) => { const on = t > at('turn') && t < LE(19) + 2; d.m.visible = on; const k = ((t * 0.8 + d.ph) % 1); d.m.position.set(dar.g.position.x + d.dx, 0.4 + k * 1.5, dar.g.position.z + 1.5 + k * 3); d.m.scale.setScalar(0.6 + k * 1.8); d.m.material.opacity = 0.6 * (1 - k); });
  // the Persian horsemen of the left wing ride out round the Macedonian right on "horsemen" (L16): the gap is where they stood
  const out = (i) => smooth(at('horsemen') + i * 0.07, at('horsemen') + 3.5 + i * 0.07, t);
  pcav.forEach((c, i) => { const k = out(i); c.g.position.set(c.x0 + k * 14, 0, c.z0 + k * 22); c.g.rotation.y = k > 0 && k < 1 ? 0.55 : 0; gallop(c.h, t + i * 0.13, k > 0 && k < 1); });
  // scythed chariots: stand until "launched", then roll down their lanes, through the opened pike line, and are gone after L17
  const go = lin(at('launched') - 0.1, LE(16) + 0.2, t);
  scy.forEach((c, i) => { const z = lerp(-11, 10.5, go ** 1.3); c.g.position.set(c.x, 0, z); c.g.visible = z < 10.4; roll(c, t + i * 0.2, go > 0 && go < 1 ? 10 : 0); });
  // rocks dragged off the levelled ground in L05
  const clr = (i) => smooth(L(4) + i * 0.18, at('roll') + i * 0.18, t);
  rocks.forEach((r, i) => { const k = clr(i), show = t >= L(4) - 0.1 && t < L(5); r.g.visible = r.p.g.visible = show && k < 0.98;
    const x = r.x + r.s * k * 9; r.g.position.set(x, 0, r.z); r.p.g.position.set(x + r.s * 0.75, 0, r.z); r.p.g.rotation.y = r.s * PI / 2; walkPose(r.p, t + i * 0.2, k > 0 && k < 1, 1.4);
    r.p.arms[0].rotation.x = r.p.arms[1].rotation.x = -1.2; r.p.g.rotation.x = r.s * 0; });
  // the pikemen step apart from each lane on "apart"
  const ap = smooth(at('apart') - 0.35, at('apart') + 0.2, t);
  phal.forEach(({ p, x, lane }, i) => { const d = x - lane, push = Math.abs(d) < 1.6 ? Math.sign(d || 1) * (1.6 - Math.abs(d)) : 0; p.g.position.set(x + push * ap, 0, 9 - (i % 2) * 0.15); p.g.rotation.y = PI; walkPose(p, t, ap > 0.05 && ap < 0.95, 2.5); });
  // Alexander: on the right of his line (L03); leads the horsemen into the gap and toward Darius (L19)
  const ch = lin(L(18) - 0.2, L(19) + 0.2, t), bend = smooth(at('straight') - 0.6, L(19), t);
  const ax = t < L(18) - 0.2 ? 13 : lerp(12.5, 6, bend), az = t < L(18) - 0.2 ? 8 : lerp(6, -13.5, ch);
  alex.g.position.set(ax, 0, az); alex.g.rotation.y = t < L(18) - 0.2 ? PI : PI + 0.5 * bend; gallop(alex.h, t, t >= L(18) - 0.2);
  comp.forEach((c, i) => { const ox = (i % 3 - 1) * 1.4 + 0.3, oz = 2 + Math.floor(i / 3) * 2.0; c.g.position.set(ax + ox + (t < L(18) - 0.2 ? 0 : 0), 0, az + oz); c.g.rotation.y = alex.g.rotation.y; gallop(c.h, t + i * 0.17, t >= L(18) - 0.2); });
});

// ============================================================ SET MAP: Issus, Gaugamela, and the battle as blocks
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-1.2, -5.2], [3.2, -5.2], [3.2, 5.2], [-3.2, 5.2], [-3.2, -0.6], [-1.7, -1.2], [-1.05, -2.4], [-1.15, -3.6], [-1.4, -4.6]]);
M.region([[-0.55, -5.2], [3.2, -5.2], [3.2, -1.5], [0.6, -1.7], [-0.25, -2.2], [-0.5, -3.0], [-0.62, -4.2]], 0x8a6a4a);     // mountains above Issus
M.trees(Array.from({ length: 26 }, () => [0.2 + rnd() * 2.8, -5 + rnd() * 3.2, 0.06, 0.02]), 0x6a5a3a);
const PATCH = [[-1.9, 0.5], [2.3, 0.5], [2.3, 3.9], [-1.9, 3.9]];
M.region(PATCH, 0xd8c890);                                                                                                    // the levelled ground
{ const rk = lam(0x5a4a3a); for (const [x, z] of scatter(90, -3.1, 3.1, -0.6, 5.1, [1, 1], (x, z) => !(x > -2.05 && x < 2.45 && z > 0.35 && z < 4.05))) box(M.map, 0.07, 0.05, 0.07, rk, x, 0.03, z, 0, rnd() * 3, 0); }
M.pin(-0.85, -3.2, { t0: at('narrow') + 0.1, until: L(3) + 1.2 });
M.pin(0.2, 0.2, { t0: at('gaugamela'), until: L(12) - 0.1, color: 0xd8b040 });
const blk = (c, x, z, w = 0.42) => { const m = box(M.map, w, 0.07, 0.2, lam({ color: c, emissive: 0x101010 })); m.position.set(x, 0.05, z); return { m, x, z }; };
const red = [-1.4, -0.85, -0.3, 0.3, 0.85, 1.4].map((x) => blk(0xc0302a, x, 1.35));
const rcav = [1.95, 2.45].map((x) => blk(0x8a1a18, x, 1.35, 0.4));
const darB = blk(0xe0b030, 0, 1.0, 0.26);
const blue = [-1.1, -0.55, 0, 0.55, 1.1].map((x) => blk(0x2e5ed2, x, 3.1));
const alexB = blk(0x8ab8ff, 1.65, 3.1, 0.36);
const issus = [blk(0xc0302a, -0.85, -3.6, 0.18), blk(0x2e5ed2, -0.82, -2.9, 0.18)];
const ARROW = [[2.25, 2.85], [2.3, 1.8], [2.2, 1.35], [0.6, 1.0]];
M.line(ARROW, { t0: at('gap') + 0.3, t1: at('gap') + 1.3, color: 0xfff6d0, arrow: true, width: 0.06, until: L(18) + 0.5 });
each((t) => {
  const b = smooth(L(12) + 0.2, LE(12), t) * 0.6, r = smooth(L(13), at('nearly') + 0.3, t) * 0.5;
  blue.forEach((o) => o.m.position.x = o.x + b); alexB.m.position.x = alexB.x + b;
  red.forEach((o) => o.m.position.x = o.x + r); darB.m.position.x = darB.x + r * 0.6;
  rcav.forEach((o, i) => { const k = smooth(at('horsemen') + i * 0.1, at('horsemen') + 1.8, t); o.m.position.x = o.x + r + k * (0.35 - i * 0.1); o.m.position.z = o.z + k * (1.2 + i * 0.8); o.m.rotation.y = k * 1.2; });
  for (const o of issus) o.m.visible = t < L(3) + 1.2;
  const blink = t > at('gap') - 0.1 && t < at('gap') + 0.3;   // the blocks shiver once as the gap opens
  red[5].m.position.y = blink ? 0.05 + 0.02 * Math.sin(t * 60) : 0.05;
});

// ============================================================ SET CAMP: the night before (L07-L12)
const CAMP = set({ sky: 'night', fog: [30, 140], ground: 'dirt', light: 1.7 });
const bigTent = tent(CAMP, 0, -1.2, { color: 0xd8c8a0 }); bigTent.scale.setScalar(2.2);
for (let i = 0; i < 14; i++) tent(CAMP, -18 + i * 2.8 + rnd(), 4 + rnd() * 3, { color: 0xc8b890 });
campfire(CAMP, 1.6, 1.6);
const alexN = person(ALEX), parm = person(PARM); CAMP.add(alexN.g, parm.g);
alexN.g.position.set(0.55, 0, 1.0); parm.g.position.set(-0.6, 0, 1.25);
// the Persian line across the plain: ranks standing in the dark, torches in front, a few men in the front row up close
crowd(CAMP, PERS, { rows: 4, cols: 40, x: 0, z: -34, face: 0, t0: -1 });
for (let x = -30; x <= 30; x += 3.2) fire(CAMP, x, 1.6, -30.8, 0.5);
for (let x = -28; x <= 28; x += 7) campfire(CAMP, x + 1.5, 3);
const front = Array.from({ length: 7 }, (_, i) => { const p = person(i % 2 ? PERS2 : PERS); CAMP.add(p.g); p.g.position.set(-4.2 + i * 1.4, 0, -30); spear(p.hands[1]); return p; });
const darN = person(DARIUS); CAMP.add(darN.g); darN.g.position.set(0.7, 0, -28.6); darN.g.rotation.y = 0;
each((t) => {
  // Parmenion points into the dark (L08); Alexander shakes his head (L09)
  parm.g.rotation.y = 0.9; alexN.g.rotation.y = -0.8;
  const pt = smooth(at('urged') - 0.2, at('urged') + 0.3, t) * (1 - smooth(L(8) + 0.4, L(8) + 0.9, t));
  parm.arms[1].rotation.set(-1.5 * pt, 0, -0.2 * pt); parm.head.rotation.y = 0.5 * pt;
  alexN.head.rotation.y = t > at('refused') - 0.1 && t < at('refused') + 1.3 ? 0.35 * Math.sin((t - at('refused')) * 9) : 0;
  // the front row: heads drop as the night wears on (L12), then come up again
  const droop = smooth(L(11), at('wore') + 0.4, t);
  front.forEach((p, i) => { p.g.rotation.y = 0; p.head.rotation.x = droop * (0.35 + 0.1 * (i % 3)); p.g.rotation.z = droop * 0.03 * Math.sin(t * 1.3 + i); });
  darN.head.rotation.y = 0.4 * Math.sin(t * 0.9); darN.g.visible = t < at('awake') - 0.1;
});

// ============================================================ SET GATE: Babylon opens its gates (L21)
const GATE = set({ sky: 'day', fog: [40, 170], ground: 'dirt' });
const BRICK = lam({ map: T.sandstone, color: 0xd8b888 });
wall(GATE, -60, -8, -3.2, -8, { h: 7, th: 1.6, mat: BRICK }); wall(GATE, 3.2, -8, 60, -8, { h: 7, th: 1.6, mat: BRICK });
for (const s of [-1, 1]) tower(GATE, s * 3.4, -7.6, { r: 2.0, h: 9, mat: BRICK });
for (let x = -52; x <= 52; x += 13) if (Math.abs(x) > 8) tower(GATE, x, -7.6, { r: 1.6, h: 8, mat: BRICK });
box(GATE, 5.4, 2, 1.8, BRICK, 0, 6.2, -8);
const doors = [-1, 1].map((s) => { const h = group(GATE, s * 1.7, 0, -7.2); box(h, 1.7, 5.2, 0.2, lam({ map: T.plank, color: 0x6a4a2e }), -s * 0.85, 2.6, 0); return h; });
for (let i = 0; i < 16; i++) house(GATE, -24 + (i % 8) * 6.5 + rnd(), -16 - Math.floor(i / 8) * 7, { w: 4, d: 4, h: 4 + rnd() * 3, wall: 'sandstone', roof: 'flat' });
const alexG = rider(GATE, ALEX), compG = [0, 1, 2].map(() => rider(GATE, MACE));
const babs = Array.from({ length: 6 }, (_, i) => { const p = person({ ...ASTRO, robe: [0xe0d4b8, 0xb86a4a, 0x8a9a6a][i % 3], hat: undefined }); GATE.add(p.g); p.g.position.set((i < 3 ? -1 : 1) * (2.2 + (i % 3) * 0.9), 0, -10.5 + (i % 3) * 0.6); p.g.rotation.y = 0; return p; });
each((t) => {
  const op = smooth(at('opened') - 0.2, at('gates') + 0.5, t); doors.forEach((h, i) => { h.rotation.y = (i ? -1 : 1) * 1.5 * op; });
  const k = lin(at('gates'), LE(20) + 1.2, t); alexG.g.position.set(0, 0, lerp(4, -6.5, k)); alexG.g.rotation.y = PI; gallop(alexG.h, t, true, 1.2);
  compG.forEach((c, i) => { c.g.position.set((i - 1) * 1.5, 0, lerp(4, -6.5, k) + 2.4 + (i % 2) * 0.6); c.g.rotation.y = PI; gallop(c.h, t + i * 0.2, true, 1.2); });
  babs.forEach((p, i) => { p.g.visible = op > 0.6; p.g.rotation.x = 0; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.6; });
});

// ============================================================ SET ROAD: the next summer, dusk; an empty covered cart (L22)
const ROAD = set({ sky: 'dusk', fog: [30, 150], ground: 'sand' });
plane(ROAD, 4, 300, lam({ map: T.dirt }), 0, 0.02, 0, -PI / 2, 0, 1, 70, 1, 20);
hills(ROAD, { z: -120, colors: [0x7a5a5a, 0x8a6a62] }); forest(ROAD, scatter(30, -60, 60, -80, 20, [1, 2], (x) => Math.abs(x) > 6), 'dead');
const cart = group(ROAD, 0.6, 0, -2, 0.2); box(cart, 1.6, 0.5, 2.6, woodM, 0, 0.9, 0); prism(cart, 1.7, 1.0, 2.6, lam({ map: T.canvas, color: 0xc8b8a0 }), 0, 1.15, 0, PI / 2);
for (const [x, z] of [[-0.85, -0.8], [0.85, -0.8], [-0.85, 0.8], [0.85, 0.8]]) cyl(cart, 0.45, 0.45, 0.08, 8, lam(0x5a3e28), x, 0.45, z, 0, 0, PI / 2);
box(cart, 0.08, 0.08, 1.8, lam(0x5a3e28), 0, 0.5, 2.1, -0.25, 0, 0);
const flee = [0, 1, 2].map(() => rider(ROAD, PERS2));
each((t) => { const k = lin(L(21) - 0.3, LE(21) + 1.5, t); flee.forEach((c, i) => { c.g.position.set(-1 + i * 1.3, 0, -8 - k * 40 - i * 1.5); c.g.rotation.y = PI; gallop(c.h, t + i * 0.2, true); }); });

// ============================================================ SET CASE: the museum (L24)
const CASE = set({ sky: false, bg: 0x10141c, fog: [8, 30], ground: false, light: 1.2 });
plane(CASE, 20, 20, lam({ color: 0x3a3a40 }), 0, 0, 0, -PI / 2); box(CASE, 20, 8, 0.3, lam({ color: 0x2a3a4a }), 0, 4, -3);
box(CASE, 1.4, 1.1, 1.0, lam({ color: 0xe8e4dc }), 0, 0.55, 0);
const tab2 = group(CASE, 0, 1.12, 0, 0.2); box(tab2, 0.5, 0.09, 0.68, clayM, 0, 0.045, 0);
for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { if (rnd() < 0.2) continue; box(tab2, 0.034, 0.014, 0.018, markM, -0.17 + c * 0.068, 0.1, -0.27 + r * 0.075, 0, rnd() * 0.6, 0); }
{ const g = lam({ color: 0xcfe0ff, transparent: true, opacity: 0.18, depthWrite: false }); box(CASE, 1.3, 0.8, 0.9, g, 0, 1.5, 0); }
const spot = new THREE.PointLight(0xfff0d0, 6, 6); spot.position.set(0.5, 2.6, 1.2); CASE.add(spot);

// ============================================================ shots (cut on words)
shot(0, BAB, [[1.5, 1.6, 3.6], [-0.3, 1.75, -3]], [[1.3, 1.6, 3.2], [-0.3, 1.8, -3]]);                                   // the astronomer; the moon going dark behind him
shot(at('astronomers'), BAB, [[1.85, 1.75, 1.55], [1.25, 0.86, 0.3]], [[1.75, 1.6, 1.35], [1.25, 0.86, 0.3]], { ease: 'out' });   // the clay tablet, marks being pressed
shot(L(1), PLAIN, [[2.6, 2.5, -10.4], [0, 1.8, -15.2]], [[2.1, 2.4, -11.2], [0, 1.8, -15.2]]);                          // Darius in his chariot
shot(at('empire'), PLAIN, [[-7, 6.5, 2], [0, 1.2, -17]], [[-4, 6.0, 0], [0, 1.2, -17]]);                                // his army
shot(L(2), PLAIN, [[10.6, 3.0, 3.6], [13, 2.1, 8]], [[11.2, 2.9, 3.4], [13, 2.1, 8]]);                                  // Alexander on horseback
shot(at('narrow'), M.set, [[-0.6, 3.4, -3.3], [-0.6, 0, -3.3]], [[-0.7, 2.8, -3.3], [-0.7, 0, -3.3]], { ease: 'out', up: 'map' });   // the narrow field at Issus
shot(L(3), M.set, [[-0.7, 2.8, -3.3], [-0.7, 0, -3.3]], [[0.3, 4.6, 1.6], [0.3, 0, 1.6]], { ease: 'inout', up: 'map' });           // across the map to Gaugamela
shot(at('plain'), PLAIN, [[22, 13, 26], [0, 0, -8]], [[18, 11, 22], [0, 0, -8]]);                                       // the open plain
shot(L(4), PLAIN, [[3, 3.2, 3.5], [0, 0.4, -4]], [[1.5, 3.0, 2.6], [0, 0.4, -4]]);                                      // rocks dragged off the levelled ground
shot(at('roll'), PLAIN, [[-2.8, 1.3, -7.0], [-4.5, 0.8, -11]], [[-2.4, 1.2, -7.4], [-4.5, 0.8, -11]]);                  // a chariot's wheel
shot(L(5), PLAIN, [[-13, 3.2, -4], [6, 0.6, -11]], [[-12, 3.0, -5], [6, 0.6, -11]]);                                     // the row of chariots
shot(at('blades'), PLAIN, [[3.9, 1.5, -8.4], [2.6, 0.6, -11]], [[3.6, 1.4, -8.8], [2.6, 0.6, -11]], { ease: 'out' });     // the blade on the hub
shot(L(6), CAMP, [[7, 6.5, 13], [0, 0.5, -14]], [[5.5, 6, 11], [0, 0.5, -14]]);                                                // two lines of fires across the plain
shot(at('camped'), CAMP, [[3.5, 2.4, 6.5], [0, 1.2, -6]], [[3.0, 2.2, 5.5], [0, 1.2, -6]]);                              // Alexander's camp
shot(L(7), CAMP, [[-0.3, 2.0, 4.2], [-0.1, 1.45, 1.0]], [[-0.25, 1.95, 3.8], [-0.1, 1.45, 1.0]]);                                  // Parmenion points
shot(at('dark', 3), CAMP, [[-1.4, 2.0, 2.6], [-4, 1.2, -30]], [[-1.4, 2.0, 2.4], [-3, 1.4, -30]]);                        // over their shoulders: the Persian fires
shot(L(8), CAMP, [[1.9, 1.9, 3.4], [0.45, 1.5, 0.9]], [[1.7, 1.85, 3.1], [0.45, 1.55, 0.9]]);                                // Alexander refuses
shot(at('steal'), CAMP, [[1.25, 1.85, 2.45], [0.5, 1.68, 1.0]], [[1.15, 1.82, 2.25], [0.5, 1.7, 1.0]], { ease: 'out' });          // closer
shot(L(9), CAMP, [[2.0, 2.0, -24.5], [0.6, 1.6, -28.6]], [[1.6, 1.9, -25.2], [0.6, 1.7, -28.6]]);                           // Darius before his ranks
shot(L(10), CAMP, [[-9, 2.4, -22], [2, 1.3, -32]], [[-4, 2.3, -22.5], [7, 1.3, -32]], { ease: 'inout' });                   // the army stands all night
shot(at('awake'), CAMP, [[-1.4, 1.85, -27.4], [-1.4, 1.7, -30]], [[-1.0, 1.85, -27.6], [-1.0, 1.7, -30]]);                     // a face in the front row
shot(L(11), CAMP, [[1.8, 1.8, -27.0], [0.6, 1.5, -30]], [[1.5, 1.7, -27.3], [0.6, 1.5, -30]]);                               // heads drop
shot(at('wore'), CAMP, [[0, 3.5, -22], [0, 1.0, -31]], [[0, 4.2, -20], [0, 1.0, -31]], { ease: 'out' });                       // the whole tired front
shot(L(12), M.set, [[1.3, 6.6, 3.3], [1.3, 0, 3.3]], [[1.6, 6.2, 3.25], [1.6, 0, 3.25]], { up: 'map' });                     // battle map: the blue line slides right
shot(at('right'), M.set, [[1.9, 4.8, 3.3], [1.9, 0, 3.3]], [[2.0, 4.5, 3.25], [2.0, 0, 3.25]], { up: 'map' });
shot(L(13), M.set, [[1.6, 6.4, 3.3], [1.6, 0, 3.3]], [[1.8, 6.0, 3.2], [1.8, 0, 3.2]], { up: 'map' });                     // the red line moves with him
shot(at('nearly'), M.set, [[2.2, 3.4, 3.4], [2.2, 0, 3.4]], [[2.3, 3.1, 3.4], [2.3, 0, 3.4]], { ease: 'out', up: 'map' });   // the edge of the levelled ground
shot(L(14), PLAIN, [[2.0, 2.5, -11.4], [0, 1.9, -15.2]], [[1.6, 2.45, -11.9], [0, 1.9, -15.2]]);                              // Darius looks right
shot(at('useless'), PLAIN, [[-9, 2.0, -3], [4, 0.8, -11]], [[-8, 1.9, -4], [4, 0.8, -11]]);                                   // the waiting chariots
shot(L(15), PLAIN, [[19, 3.2, -7], [12, 1, -15]], [[22, 3.4, -1], [19, 1, -5]]);                                               // Persian horsemen ride out round the flank
shot(at('launched'), PLAIN, [[0, 4.6, -18], [0, 0.4, 2]], [[0, 4.6, -15], [0, 0.4, 5]]);                                          // the chariots roll from behind
shot(L(16), PLAIN, [[9.5, 1.7, 4.5], [-1, 1.1, 6.5]], [[9.0, 1.7, 4.2], [-1, 1.1, 6.8]]);                                   // the pike line; the chariots come on
shot(at('apart'), PLAIN, [[13, 3.6, 3.5], [2, 0.8, 8.5]], [[12.5, 3.5, 4.0], [1.5, 0.8, 8.8]]);                                // they step apart; the chariots pass
shot(L(17), M.set, [[1.9, 6.6, 3.3], [1.9, 0, 3.3]], [[1.9, 6.2, 3.2], [1.9, 0, 3.2]], { up: 'map' });                       // the horsemen leave; a gap opens
shot(at('gap'), M.set, [[1.6, 4.0, 2.15], [1.6, 0, 2.15]], [[1.5, 3.8, 2.05], [1.5, 0, 2.05]], { ease: 'out', up: 'map' });        // the arrow into the gap
shot(L(18), PLAIN, [[20, 6.5, 14], [11, 1, -4]], [[17, 6, 4], [6, 1, -15]]);                                         // the charge, from behind the riders
shot(at('straight'), PLAIN, [[-2.2, 2.6, -19.5], [6, 1.4, -10]], [[-2.0, 2.6, -19.0], [6, 1.4, -11]]);                          // Darius ahead, through the gap
shot(L(19), PLAIN, [[3.6, 2.4, -11.5], [0, 1.4, -15.5]], [[3.2, 2.4, -12], [0, 1.4, -16.5]]);                                   // the chariot turns
shot(at('flee'), PLAIN, [[6, 6, -6], [0, 1, -28]], [[5, 6.5, -8], [0, 1, -36]]);                                                // it drives away in its dust
shot(L(20), GATE, [[5.0, 2.6, 11.5], [0, 2.4, -8]], [[4.2, 2.4, 9.5], [0, 2.4, -8]]);                                          // Babylon's gates open; Alexander rides in
shot(L(21), ROAD, [[3.2, 1.6, 3.2], [0.6, 1.0, -2]], [[2.6, 1.5, 2.6], [0.6, 1.0, -2]]);                                       // an empty cart at dusk
shot(at('killed'), ROAD, [[1.5, 3.5, 6], [0, 1, -30]], [[1.2, 3.8, 7], [0, 1, -40]]);                                            // riders gone down the road
shot(L(22), BAB, [[2.4, 1.6, 3.2], [0, 1.5, 0]], [[2.0, 1.55, 2.7], [0, 1.5, 0]]);                                              // back on the roof in Babylon
shot(at('clay'), BAB, [[1.85, 1.75, 1.55], [1.25, 0.86, 0.3]], [[1.75, 1.6, 1.35], [1.25, 0.86, 0.3]], { ease: 'out' });            // the tablet: new marks
shot(at('battle', 2), BAB, [[1.6, 1.45, 1.1], [1.27, 0.86, 0.35]], [[1.55, 1.4, 1.0], [1.27, 0.86, 0.35]]);                        // closer
shot(L(23), CASE, [[1.6, 1.9, 2.8], [0, 1.2, 0]], [[1.2, 1.7, 2.2], [0, 1.2, 0]], { ease: 'out' });                            // the tablet in its case
shot(L(24), CASE, [[0.45, 1.55, 0.75], [0, 1.15, 0]], [[0.35, 1.45, 0.55], [0, 1.15, 0]]);                                      // its marks, close
shot(at('king', 2), BAB, [[1.3, 1.6, 3.2], [-0.3, 1.8, -3]], [[1.9, 1.75, 4.6], [-0.3, 1.9, -3]], { ease: 'out' });               // the first frame again: the moon bright

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(6)); flash(L(12)); flash(L(20)); flash(L(22)); flash(L(23), { d: 0.12, o: 0.6 });
year('331 BC', at('three-thirty-one'), at('three-thirty-one') + 3);
label('Babylon', 1.0, at('astronomers') - 0.05, { x: 0.1, y: 0.2 });
label('Darius III', at('darius') + 0.1, at('empire') - 0.05, { x: 0.1, y: 0.2 });
label('Alexander', L(2) + 0.1, at('narrow') - 0.05, { x: 0.1, y: 0.2 });
label('Gaugamela', at('gaugamela'), L(4) - 0.1, { x: 0.1, y: 0.2 });
label('Parmenion', at('parmenion'), at('dark', 3) - 0.05, { x: 0.1, y: 0.2 });
label('British Museum', L(23) + 0.2, LE(23) + 0.3, { x: 0.1, y: 0.2 });
emph('sign', 'blades', 'steal', 'awake', 'useless', ['gap', 1], 'flee', 'world');
