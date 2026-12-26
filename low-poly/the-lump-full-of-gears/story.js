// "The Lump Full Of Gears" (Antikythera, 1900-2006). Sets: underwater wreck, sea (calm and storm), salvage deck, map table,
// museum hall, macro table (the lump, the gears, the plate), a field with crude wooden gears, a study (1951), a street (the X-ray truck),
// the workbench (the rebuilt box, crank, dials). Every time is a word anchor. Tone: the diver's death is never shown (an empty helmet only);
// statues have no faces worth a likeness; no readable text anywhere (scribble marks only); no badges, no logos on the truck.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, tex, col, px, noise, T, uvs, box, plane, cyl,
  ball, group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, ship, table, weather, crowd, mapTable, shot, flash,
  label, emph } = window.LP;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);

// ------------------------------------------------------------ shared models
const COPPER = lam({ color: 0xb87a3a, emissive: 0x2a1406 }), GLASS = lam(0x1a2226), CANVAS = lam(0x8c8a78);
function diver(parent) {   // standard dress: canvas suit, round copper helmet with a dark window, lead boots
  const p = person({ coat: CANVAS, trousers: CANVAS, sleeve: CANVAS, boots: 0x3a3a3a, glove: 0x5a4a3a, button: 0x8c8a78, hair: 0x2a1a10 });
  ball(p.head, 0.27, COPPER, 0, 0.02, 0, 1); box(p.head, 0.2, 0.16, 0.06, GLASS, 0, 0.02, 0.25);
  cyl(p.g, 0.36, 0.38, 0.12, 10, COPPER, 0, 1.56, 0);   // the breastplate collar
  parent.add(p.g); return p;
}
// a lying statue: bronze (green) or marble (pale); arm raised or not
function statue(parent, x, z, ry, kind = 'bronze', { lying = true, armUp = false } = {}) {
  const c = kind === 'bronze' ? 0x5e7a58 : 0xd6d2c4, m = lam({ color: c, emissive: kind === 'bronze' ? 0x0c140a : 0x1a1a16 });
  const p = person({ skin: c, shirt: m, trousers: m, sleeve: m, boots: m, hair: m });
  p.head.children.forEach((k) => { if (k.material === lam(0x141010) || k.material?.color?.getHex() === 0x141010) k.material = m; });   // blank eyes
  p.g.traverse((k) => { if (k.isMesh && k.material?.color && k.material.color.getHex() === 0x8a4a3a) k.material = m; });
  if (armUp) p.arms[1].rotation.x = -2.6;
  if (lying) { p.g.rotation.set(-PI / 2, 0, 0); const g = group(parent, x, 0.16, z, ry); g.add(p.g); return { g, p }; }
  const g = group(parent, x, 0, z, ry); g.add(p.g); return { g, p };
}
function amphora(parent, x, y, z, rx = 0, rz = 0, c = 0xa8603a) {
  const g = group(parent, x, y, z), m = lam(c); g.rotation.set(rx, 0, rz);
  cyl(g, 0.16, 0.08, 0.5, 7, m, 0, 0.25, 0); cyl(g, 0.08, 0.16, 0.18, 7, m, 0, 0.59, 0); cyl(g, 0.05, 0.05, 0.2, 6, m, 0, 0.78, 0);
  for (const s of [-1, 1]) box(g, 0.03, 0.18, 0.03, m, s * 0.09, 0.74, 0);
  return g;
}
// a gear: disc + teeth + hub. Faces local +y (lay flat) unless rotated
function gear(parent, r, n, mat, x = 0, y = 0, z = 0, th = 0.06) {
  const g = group(parent, x, y, z);
  cyl(g, r, r, th, Math.max(12, n), mat, 0, 0, 0);
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; box(g, r * 0.12 + 0.02, th, r * 0.16 + 0.03, mat, Math.cos(a) * (r + 0.03), 0, Math.sin(a) * (r + 0.03), 0, -a, 0); }
  cyl(g, r * 0.16, r * 0.16, th * 1.6, 8, lam(0x2a3a28), 0, 0, 0);
  for (let i = 0; i < 4; i++) box(g, r * 1.4, th * 1.05, r * 0.08, lam(0x3e5238), 0, 0, 0, 0, i * PI / 4 + 0.2, 0);
  return g;
}
const BRONZE_C = lam({ color: 0x6a8458, emissive: 0x0e160a }), BRONZE_B = lam({ color: 0xb08a4a, emissive: 0x2a1a06 });
const CRUST = lam({ map: T.pebble, color: 0x8a9a7a });

// ============================================================ SET 1: underwater (the rising diver, the wreck, the diver on the bottom)
const UNDER = set({ sky: false, bg: 0x1d4a64, fog: [4, 28], ground: null, light: 0.9 });
plane(UNDER, 200, 200, lam({ map: T.sand, color: 0x8ab0b0 }), 0, 0, 0, -PI / 2, 0, 50, 50, 20, 20);
plane(UNDER, 200, 200, lam({ map: T.water, color: 0x9ac8d8, side: THREE.DoubleSide, emissive: 0x0e2a3a }), 0, 15, 0, -PI / 2, 0, 40, 40, 10, 10);
{ const wd = lam({ map: T.plank, color: 0x4a3a2a });   // broken timbers and ribs of the wreck
  for (let i = 0; i < 7; i++) box(UNDER, 0.3, 0.25, 6 + rnd() * 2, wd, 3.2 + i * 0.7, 0.12, -1.5 + rnd(), 0, 0.15 + rnd() * 0.1, 0);
  for (let i = 0; i < 5; i++) { box(UNDER, 0.22, 1.4 - i * 0.12, 0.22, wd, -2.6 + i * 1.1, 0.6, -4.4, 0, 0, 0.35); box(UNDER, 0.22, 1.2, 0.22, wd, -2.6 + i * 1.1, 0.55, 1.6, 0, 0, -0.3); }
  for (let i = 0; i < 9; i++) amphora(UNDER, -3 + rnd() * 6, 0.12, -3 + rnd() * 5, PI / 2 * (0.7 + rnd() * 0.3), rnd() * 3);
  for (let i = 0; i < 14; i++) { const r = cyl(UNDER, 0.4 + rnd(), 0.9 + rnd(), 0.6 + rnd() * 1.4, 5, lam(0x5a6a6a), -9 + rnd() * 18, 0.3, -9 + rnd() * 6); r.rotation.y = rnd() * 3; }
  for (let i = 0; i < 20; i++) { const w = box(UNDER, 0.05, 0.6 + rnd() * 0.8, 0.05, lam(0x3a6a4a), -8 + rnd() * 16, 0.4, -7 + rnd() * 10); w.rotation.z = (rnd() - 0.5) * 0.4; } }
const lyingStatues = [statue(UNDER, -0.6, 0.2, 0.4, 'bronze', { armUp: true }), statue(UNDER, 0.9, -0.6, -0.9, 'marble'), statue(UNDER, -1.9, -1.4, 1.6, 'marble'),
  statue(UNDER, 1.8, 0.9, 2.4, 'bronze'), statue(UNDER, 0.2, -2.4, -0.3, 'marble', { armUp: true })];
const hullUp = group(UNDER, 0.6, 15.05, -1.2);   // the boat's hull seen from below
box(hullUp, 5.6, 0.6, 1.6, lam(0x2a1e16), 0, 0.2, 0);
const D1 = diver(UNDER), rope1 = box(UNDER, 0.04, 1, 0.04, lam(0xc8b88a)), bubbles = [];
for (let i = 0; i < 14; i++) bubbles.push({ m: ball(UNDER, 0.05 + rnd() * 0.05, basic(0xd8f0f8)), ph: rnd(), dx: (rnd() - 0.5) * 0.5 });
const D2 = diver(UNDER), rope2 = box(UNDER, 0.04, 30, 0.04, lam(0xc8b88a));
each((t) => {
  // D1 rises up his rope through line 1 (until "seabed" the camera follows); later (L04) a diver goes down
  const up = t < L(1);
  D1.g.visible = up || (t >= at('bring') - 0.3 && t < L(4));
  const k = up ? smooth(-0.3, at('seabed') + 0.1, t) : 1 - smooth(at('bring') - 0.3, LE(3), t);
  D1.g.position.set(1.4, up ? lerp(1.0, 12.5, k) : lerp(2.0, 7.5, k), 1.8); D1.g.rotation.y = -0.5;
  D1.arms[1].rotation.x = up ? -2.7 : -2.9; D1.arms[0].rotation.x = up ? -0.6 + 0.3 * Math.sin(t * 5) : -2.9;
  D1.legs[0].rotation.x = 0.3 * Math.sin(t * 4); D1.legs[1].rotation.x = -0.3 * Math.sin(t * 4);
  rope1.visible = D1.g.visible; const top = 15, hy = D1.g.position.y + 2.2; rope1.scale.y = Math.max(0.1, top - hy); rope1.position.set(1.62, (top + hy) / 2, 1.85);
  bubbles.forEach((b) => { const kk = (t * 0.7 + b.ph) % 1; b.m.visible = D1.g.visible || t >= L(4) && t < at('died'); const src = D1.g.visible ? D1.g.position : D2.g.position;
    b.m.position.set(src.x + b.dx + Math.sin(t * 3 + b.ph * 9) * 0.1, src.y + 2.1 + kk * 4, src.z + 0.1); });
  // D2 walks slowly on the bottom (L05), his rope running up out of sight
  D2.g.visible = t >= L(4) && t < at('died'); D2.g.position.set(lerp(-3.4, -2.6, lin(L(4), at('died'), t)), 0, 2.2); D2.g.rotation.y = PI / 2 - 0.3; walkPose(D2, t, true, 0.6);
  rope2.visible = D2.g.visible; rope2.position.set(D2.g.position.x + 0.1, 17, 2.25);
  lyingStatues.forEach((s, i) => { s.g.position.y = 0.16 + 0.004 * Math.sin(t + i); });
});

// ============================================================ SET 2: the sea (calm day): the diver surfaces, the government steamer
const SEA = set({ sky: 'day', fog: [30, 140], ground: 'water' });
hills(SEA, { z: -60, x0: -60, x1: 40, h: [5, 14], colors: [0x7a7a62, 0x8a8468, 0x6e705a] });
const boat = ship(SEA, { masts: 1, len: 5.5, sails: 0xe8dfc8 }); boat.g.position.set(0, -0.9, 0); boat.g.rotation.y = 0.15;
const crewA = [0, 1].map((i) => { const p = person({ ...OUTFIT.peasant, shirt: i ? 0xd8d0b8 : 0x8a7a5a, hat: 'cap', hatM: 0x2a2a2a, beard: !i }); boat.g.add(p.g); p.g.position.set(-0.4 + i * 1.3, 0.9, 1.2); p.g.rotation.y = 0.2; return p; });
const D3 = diver(SEA);
const steamer = ship(SEA, { masts: 2, hull: 'grey', funnel: true, sails: false, len: 15 });
const STEAM_SMOKE = []; for (let i = 0; i < 8; i++) STEAM_SMOKE.push({ m: ball(SEA, 0.5, basic({ color: 0x6a6a6a, transparent: true, opacity: 0.6 })), ph: i / 8 });
each((t) => {
  boat.g.rotation.z = 0.03 * Math.sin(t * 1.3); boat.g.position.y = -0.9 + 0.08 * Math.sin(t * 1.7);
  // D3: the head breaks the surface on "seabed", an arm goes up
  const s = at('seabed') - 0.15; D3.g.visible = t >= s - 0.1 && t < L(1);
  D3.g.position.set(1.4, lerp(-2.3, -0.75, smooth(s, s + 0.7, t)), 2.9); D3.g.rotation.y = -0.6;
  D3.arms[1].rotation.x = -2.8 * smooth(s + 0.4, s + 0.9, t); D3.arms[0].rotation.x = -0.4;
  crewA.forEach((p, i) => { p.arms[1].rotation.x = t < L(1) ? -1.3 * smooth(s + 0.3 + i * 0.2, s + 0.8 + i * 0.2, t) : -0.1; p.head.rotation.x = 0.3; });
  // the steamer slides in during line 4
  steamer.g.visible = t >= L(3) - 0.2; steamer.g.position.set(lerp(-26, -9, smooth(L(3), LE(3), t)), -0.9, -12); steamer.g.rotation.y = 0.1;
  STEAM_SMOKE.forEach((b) => { const kk = (t * 0.35 + b.ph) % 1; b.m.visible = steamer.g.visible; const f = steamer.g.localToWorld(V(-1.8, 5.2, 0));
    b.m.position.set(f.x - kk * 4, f.y + kk * 3, f.z); b.m.scale.setScalar(0.6 + kk * 1.8); b.m.material.opacity = 0.6 * (1 - kk); });
});

// ============================================================ SET 3: the storm (1900): two sponge boats shelter by the rocky island
const STORM = set({ sky: 'grey', fog: [14, 70], ground: 'water', light: 0.8 });
{ const rockM = lam(0x6a6656);
  for (let i = 0; i < 9; i++) { const h = 8 + rnd() * 9; const c = cyl(STORM, 0.8, 6 + rnd() * 5, h, 6, rockM, -24 + i * 6 + rnd() * 3, h / 2 - 1.5, -26 - rnd() * 6); c.scale.z = 0.6; }
  forest(STORM, scatter(16, -26, 26, -27, -22, [1.0, 1.6], () => true, 6), 'dead', 0x5a5a48); }
const sb = [0].map((i) => { const b = ship(STORM, { masts: 1, len: 5.5, sails: false }); b.g.position.set(i ? 5 : -2, -0.9, i ? -4 : 0); b.g.rotation.y = i ? 0.5 : 0.2; return b; });
const crewB = [0, 1].map((i) => { const p = person({ ...OUTFIT.peasant, hat: 'cap', hatM: 0x2a2a2a }); sb[0].g.add(p.g); p.g.position.set(-1 + i * 1.6, 0.9, 0.6 - i * 1.2); return p; });
weather(STORM, { kind: 'rain', x: 0, z: 2, w: 20, d: 18, h: 9, n: 160 });
each((t) => { sb.forEach((b, i) => { b.g.rotation.z = 0.12 * Math.sin(t * 2.2 + i * 1.7); b.g.rotation.x = 0.06 * Math.sin(t * 1.6 + i); b.g.position.y = -0.9 + 0.25 * Math.sin(t * 2 + i); });
  crewB.forEach((p, i) => { p.arms[1].rotation.x = -0.9 - 0.2 * Math.sin(t * 3 + i); p.head.rotation.x = 0.2; }); });

// ============================================================ SET 4: the salvage deck: finds come aboard, the empty helmet, the lump
const DECK = set({ sky: 'day', fog: [20, 120], ground: 'water' });
hills(DECK, { z: -50, x0: -50, x1: 50, h: [5, 12], colors: [0x7a7a62, 0x8a8468] });
const deckG = group(DECK, 0, 0, 0);
box(deckG, 12, 0.5, 5, lam({ map: T.deck }), 0, 0.75, 0); box(deckG, 12, 1.4, 5, lam({ map: T.woodHull }), 0, -0.2, 0);
for (const s of [-1, 1]) box(deckG, 12, 0.4, 0.12, lam(0x4a3018), 0, 1.2, s * 2.45);
cyl(deckG, 0.12, 0.16, 8, 6, lam(0x6a5038), -3.5, 5, -1.5);
const DY = 1.0;   // deck surface
const helmet = group(deckG, -1.6, DY, 1.2); ball(helmet, 0.27, COPPER, 0, 0.26, 0, 1); box(helmet, 0.2, 0.16, 0.06, GLASS, 0, 0.28, 0.25); cyl(helmet, 0.36, 0.38, 0.12, 10, COPPER, 0, 0.06, 0);
const coil = group(deckG, -0.7, DY, 1.5); for (let i = 0; i < 4; i++) cyl(coil, 0.3 - i * 0.03, 0.3 - i * 0.03, 0.05, 10, lam(0xc8b88a), 0, 0.03 + i * 0.05, 0);
const crewC = [0, 1, 2].map((i) => { const p = person({ ...OUTFIT.peasant, shirt: [0x8a7a5a, 0xd8d0b8, 0x6a5a48][i], hat: 'cap', hatM: 0x2a2a2a, beard: i !== 1 }); deckG.add(p.g); return p; });
// the finds: a bronze arm, jars, glass, and the lump in a basket
const armFind = group(deckG, 0.6, DY, 0.6); { const m = lam({ color: 0x5e7a58, emissive: 0x0c140a }); box(armFind, 1.1, 0.16, 0.16, m, 0, 0.1, 0); box(armFind, 0.16, 0.12, 0.2, m, 0.6, 0.1, 0.04); armFind.rotation.y = 0.4; }
const jars = [[1.6, 1.2], [2.0, 0.9], [1.8, 1.6], [2.4, 1.3]].map(([x, z], i) => amphora(deckG, x, DY, z, i === 3 ? PI / 2 : 0, 0.1));
const glass = [[1.2, 1.7], [1.35, 1.85], [1.05, 1.95]].map(([x, z]) => { const g = group(deckG, x, DY, z); cyl(g, 0.07, 0.05, 0.22, 7, lam({ color: 0x8ac8c0, emissive: 0x0e2a28, transparent: true, opacity: 0.75 }), 0, 0.11, 0); return g; });
const basket = group(deckG, 3.6, DY, 0.4); cyl(basket, 0.42, 0.36, 0.3, 9, lam({ map: T.thatch, color: 0xa08050 }), 0, 0.15, 0);
const lumpDeck = group(basket, 0, 0.36, 0); box(lumpDeck, 0.42, 0.14, 0.32, CRUST, 0, 0, 0, 0.1, 0.3, 0.05); box(lumpDeck, 0.2, 0.08, 0.18, CRUST, 0.08, 0.08, 0.02, 0.2, 0.6, 0);
const carried = statue(deckG, 0, 0, 0, 'bronze', { lying: false });
each((t) => {
  const finds = t >= L(5);
  helmet.visible = true; armFind.visible = true; jars.forEach((j) => { j.visible = finds; }); glass.forEach((g) => { g.visible = finds; });
  // L06: the crew stand still around the empty helmet, heads down. L07-L08: they work; two carry a statue past the lump
  crewC.forEach((p, i) => {
    if (t < L(5)) { p.g.position.set(-2.4 + i * 0.9, DY, -0.3 - (i === 1 ? 0.3 : 0)); p.g.rotation.y = 0.15 * (i - 1); p.head.rotation.x = 0.1; walkPose(p, t, false); p.arms.forEach((a) => { a.rotation.x = 0; }); }
    else if (i < 2) { const k = lin(L(6) - 0.4, LE(6) + 0.4, t); p.g.position.set(lerp(-0.4, 5.0, k) + (i ? -2.2 : 0.3), DY, 0.1); p.g.rotation.y = PI / 2; walkPose(p, t, t > L(6) - 0.4, 1.4);
      p.arms[0].rotation.x = p.arms[1].rotation.x = -1.2; p.head.rotation.x = 0; }
    else if (t >= L(6)) { p.g.position.set(-2.6, DY, -1.4); p.g.rotation.y = PI * 0.8; walkPose(p, t, false); p.arms[1].rotation.x = -0.3; p.head.rotation.x = 0.2; }
    else { p.g.position.set(2.8, DY, -1.2); p.g.rotation.y = -0.7; walkPose(p, t, false); p.arms[1].rotation.x = -0.8 - 0.5 * smooth(at('lump') - 0.2, at('lump') + 0.4, t); p.head.rotation.x = 0.4; }
  });
  carried.g.visible = t >= L(6) - 0.4 && t < L(7); const k = lin(L(6) - 0.4, LE(6) + 0.4, t);
  carried.g.position.set(lerp(-0.4, 5.0, k), DY + 1.1, 0.1); carried.g.rotation.set(0, 0, PI / 2);
  armFind.position.y = DY + (t >= L(5) && t < at('glassware') ? 0.6 * (1 - smooth(L(5), L(5) + 0.6, t)) : 0);
  deckG.rotation.z = 0.012 * Math.sin(t * 1.1); deckG.position.y = 0.05 * Math.sin(t * 1.4);
});

// ============================================================ SET 5: the map table (Antikythera between the Peloponnese and Crete)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, -3.2], [1.4, -2.6], [0.9, -1.6], [0.2, -1.9], [-0.4, -1.4], [-1.2, -1.6], [-1.9, -1.1], [-3.2, -1.3]]);   // mainland
M.land([[-2.4, -1.2], [-1.0, -1.25], [-0.2, -0.9], [0.2, 0.1], [-0.3, 0.4], [-0.5, 0.95], [-0.95, 0.3], [-1.3, 1.05], [-1.7, 0.4], [-2.2, 0.8], [-2.6, -0.2]]);   // Peloponnese
M.land([[-2.6, 3.3], [-1.2, 3.05], [0.3, 3.3], [1.6, 3.1], [2.8, 3.35], [2.7, 3.75], [1.2, 3.9], [-0.4, 3.7], [-1.8, 3.85], [-2.6, 3.7]]);   // Crete
M.land([[-0.75, 1.55], [-0.5, 1.35], [-0.3, 1.6], [-0.55, 1.85]]);   // Kythera
for (const [x, z, s] of [[1.2, -0.6, 0.25], [1.8, 0.4, 0.2], [2.4, -1.2, 0.18], [0.9, 1.0, 0.14], [2.6, 1.6, 0.22]]) M.land([[x - s, z], [x, z - s * 0.8], [x + s, z], [x, z + s * 0.8]]);   // islands of the Aegean
const anti = M.region([[-0.88, 2.28], [-0.72, 2.2], [-0.62, 2.36], [-0.8, 2.46]], 0xd8b040);
M.pin(-0.75, 2.33, { t0: at('antikythera') });

// ============================================================ SET 6: the museum hall (statues on plinths; the lump on a low shelf)
const MUS = set({ sky: false, bg: 0x2a221c, fog: [10, 36], ground: null });
plane(MUS, 60, 60, lam({ map: T.stone, color: 0xb8b0a0 }), 0, 0, 0, -PI / 2, 0, 20, 20, 10, 10);
box(MUS, 40, 9, 0.5, lam({ map: T.plaster, color: 0xd0c4a8 }), 0, 4.5, -5); box(MUS, 0.5, 9, 30, lam({ map: T.plaster, color: 0xc8bca0 }), -8, 4.5, 6);
for (let i = 0; i < 5; i++) box(MUS, 0.8, 9, 0.8, lam({ map: T.marble }), -6 + i * 3.6, 4.5, -4.6);
const plinthStat = [[-3.6, -2.6, 'bronze'], [0, -2.8, 'marble'], [3.6, -2.6, 'bronze'], [6.4, -1.2, 'marble']].map(([x, z, k], i) => {
  box(MUS, 1.0, 0.9, 1.0, lam({ map: T.marble }), x, 0.45, z); const s = statue(MUS, x, z, 0.2 * (i - 1.5), k, { lying: false, armUp: i % 2 === 0 }); s.g.position.y = 0.9; return s; });
const shelf = table(MUS, -5.6, 0.6, 1.8, 0.8, 0.4);
const lumpMus = group(MUS, -5.6, 0.86, 0.6); box(lumpMus, 0.42, 0.14, 0.32, CRUST, 0, 0.07, 0, 0, 0.5, 0); box(lumpMus, 0.2, 0.08, 0.18, CRUST, 0.05, 0.16, 0.02, 0.2, 0.7, 0);
const trayG = group(MUS, -5.6, 0.82, 0.6); box(trayG, 0.7, 0.04, 0.5, lam(0x3a2a20), 0, 0.02, 0);
for (const [x, z, w] of [[-0.18, -0.08, 0.2], [0.1, 0.06, 0.24], [0.22, -0.12, 0.12], [-0.05, 0.14, 0.1], [-0.22, 0.12, 0.08]]) box(trayG, w, 0.06, w * 0.8, CRUST, x, 0.07, z, 0, rnd() * 3, 0);
each((t) => { lumpMus.visible = t < L(9); trayG.visible = t >= L(9); });
// the display case for the last shot (L25): glass box on a plinth, the gears inside under a light
const caseG = group(MUS, 2.0, 0, 3.4);
box(caseG, 1.4, 1.0, 1.0, lam({ map: T.plank, color: 0x3a2a20 }), 0, 0.5, 0);
box(caseG, 1.3, 0.9, 0.9, lam({ color: 0xc8e0e8, transparent: true, opacity: 0.18, depthWrite: false }), 0, 1.46, 0);
const caseLump = group(caseG, 0, 1.05, 0); box(caseLump, 0.5, 0.08, 0.4, CRUST, 0, 0.04, 0, 0, 0.3, 0); gear(caseLump, 0.16, 18, BRONZE_C, -0.05, 0.11, 0.02, 0.03); gear(caseLump, 0.07, 10, BRONZE_C, 0.13, 0.13, -0.06, 0.03);
cyl(caseG, 0.6, 0.9, 0.05, 10, basic({ color: 0xfff0c8, transparent: true, opacity: 0.12, depthWrite: false }), 0, 2.6, 0);
const visitors = [0, 1].map((i) => { const p = person({ coat: i ? 0x3a4a5a : 0x5a4a3a, trousers: 0x2a2a30, hair: i ? 0x1a1410 : 0x8a6a4a }); MUS.add(p.g); p.g.position.set(i ? 3.5 : 0.5, 0, 3.7); p.g.rotation.y = i ? -PI / 2 : PI / 2; return p; });
each((t) => { visitors.forEach((p) => { p.g.visible = t >= L(25); p.head.rotation.x = 0.35; }); });

// ============================================================ SET 7: the macro table (the lump falls apart, the gears, the hidden writing)
const MAC = set({ sky: false, bg: 0x16120e, fog: [6, 24], ground: null });
plane(MAC, 40, 40, lam({ color: 0x2e3a2c }), 0, 0, 0, -PI / 2, 0, 1, 1, 8, 8);   // dark green cloth
box(MAC, 30, 0.6, 2, lam({ map: T.plank, color: 0x6a4a30 }), 0, 0.3, -4.5);   // the shelf edge behind
// the gears (scale: about 1 unit = 3 cm), sandwiched in layers
const gearsMac = group(MAC, 0, 0.4, 0);
const GS = [[1.3, 48, -0.3, 0.0, 0.1], [0.55, 22, 1.25, 0.12, -0.6], [0.8, 32, 0.9, 0.24, 0.9], [0.4, 15, -1.6, 0.12, -0.9], [0.6, 24, -1.4, 0.24, 0.8], [0.3, 12, 0.3, 0.36, 1.4]].map(([r, n, x, y, z], i) => {
  const g = gear(gearsMac, r, n, i % 2 ? BRONZE_C : lam({ color: 0x5a7650, emissive: 0x0c1408 }), x, y, z, 0.1); g.rotation.y = rnd() * 3; return { g, r, base: g.rotation.y }; });
const crustBits = [[-1.2, 0.4, -0.8, 1.6, 0.9, 1.5], [1.1, 0.45, -0.7, 1.5, 1.0, 1.6], [-1.0, 0.45, 0.9, 1.7, 0.95, 1.4], [1.2, 0.4, 0.9, 1.4, 0.85, 1.5]].map(([x, y, z, w, h, d], i) => {
  const g = group(MAC, x, y, z); box(g, w, h, d, CRUST, 0, 0, 0); box(g, w * 0.5, h * 0.4, d * 0.6, CRUST, w * 0.1, h * 0.55, 0, 0.2, 0.3, 0.1); return { g, x, z, i }; });
// the bronze plate with its writing (scribble marks only), at x = 12
const plateG = group(MAC, 12, 0.3, 0);
box(plateG, 3.6, 0.12, 2.6, BRONZE_C, 0, 0, 0);
const marks = []; { for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { if (rnd() < 0.22) continue;
  const m = box(plateG, 0.16 + rnd() * 0.18, 0.02, 0.07, lam({ color: 0x2e3e2a, emissive: 0x000000 }), -1.5 + c * 0.36 + rnd() * 0.06, 0.07, -1.0 + r * 0.32); marks.push({ m, r, c }); } }
const plateCrust = [[-0.8, -0.4, 1.6, 1.2], [0.9, 0.5, 1.6, 1.3], [-0.5, 0.8, 1.2, 0.8], [1.0, -0.7, 1.1, 0.8]].map(([x, z, w, d]) => box(plateG, w, 0.18, d, CRUST, x, 0.14, z, 0, rnd(), 0));
each((t) => {
  // the crust falls apart on "apart" and stays apart
  const split = smooth(at('apart') - 0.05, at('apart') + 0.5, t);
  crustBits.forEach((b) => { const dx = Math.sign(b.x) * 1.5 * split, dz = Math.sign(b.z) * 1.0 * split;
    b.g.position.set(b.x * (1 - split * 0.1) + dx, 0.45 - split * 0.1, b.z + dz); b.g.rotation.set(Math.sign(b.z) * split * 0.5, b.i * 0.2 * split, -Math.sign(b.x) * split * 0.6); });
  GS.forEach((g, i) => { g.g.rotation.y = g.base + (t > at('gears', 2) && t < L(13) ? (t - at('gears', 2)) * 0.05 / g.r * (i % 2 ? 1 : -1) : 0); });
  // L19: the hidden marks light up row by row; the crust on the plate fades away first (as if seen through)
  const see = lin(L(18), at('letters', 1, true), t);
  marks.forEach(({ m, r }) => { const on = t >= L(18) && see > r / 7; m.material.emissive.setHex(on ? 0xe8c060 : 0x000000); m.material.color.setHex(on ? 0xf8e8a0 : 0x2e3e2a); });
  plateCrust.forEach((c, i) => { c.visible = !(t >= L(18) && see > 0.05 + i * 0.12); });
});

// ============================================================ SET 8: a field: the crude wooden gears people knew
const FIELD = set({ sky: 'day', fog: [20, 90], ground: 'grass' });
hills(FIELD, { z: -60 });
forest(FIELD, scatter(40, -40, 40, -40, -12, [1.2, 2.4]), 'oak');
const WOOD = lam({ map: T.plank, color: 0x9a7048 });
box(FIELD, 0.3, 2.6, 0.3, WOOD, -1.4, 1.3, 0); box(FIELD, 0.3, 2.6, 0.3, WOOD, 1.4, 1.3, 0); box(FIELD, 3.2, 0.3, 0.3, WOOD, 0, 2.6, 0);
const cogA = group(FIELD, -0.45, 1.5, 0.3), cogB = group(FIELD, 0.85, 1.5, 0.3);
cyl(cogA, 0.8, 0.8, 0.2, 10, WOOD, 0, 0, 0, PI / 2); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; box(cogA, 0.14, 0.4, 0.14, WOOD, Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0, 0, 0, a + PI / 2); }
for (let i = 0; i < 2; i++) cyl(cogB, 0.45, 0.45, 0.12, 8, WOOD, 0, 0, i * 0.5 - 0.25, PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; cyl(cogB, 0.06, 0.06, 0.55, 5, WOOD, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0, PI / 2); }
cyl(FIELD, 0.08, 0.08, 1.6, 6, lam(0x5a3e26), -0.45, 1.5, 0.3, PI / 2);
const ox = person({ ...OUTFIT.peasant }); FIELD.add(ox.g); ox.g.position.set(-2.4, 0, 1.6); ox.g.rotation.y = 0.9;
each((t) => { cogA.rotation.z = t * 0.6; cogB.rotation.z = -t * 0.6 * 8 / 6 + 0.25; ox.arms[1].rotation.x = -0.9 + 0.3 * Math.sin(t * 2); ox.head.rotation.x = 0.1; });

// ============================================================ SET 9: the study (1951): Price at a desk, the X-ray plate, a window of stars
const STUDY = set({ sky: false, bg: 0x1a1612, fog: [8, 26], ground: null, light: 0.9 });
plane(STUDY, 30, 30, lam({ map: T.plank, color: 0x6a4a34 }), 0, 0, 0, -PI / 2, 0, 10, 10, 6, 6);
box(STUDY, 20, 8, 0.4, lam({ map: T.plaster, color: 0x8a7e66 }), 0, 4, -2.2);
const win = plane(STUDY, 1.8, 2.2, basic({ map: tex(16, 20, (g) => { noise(g, 0, 0, 16, 20, 0x101a38, 0.06); for (let i = 0; i < 14; i++) px(g, rnd() * 16 | 0, rnd() * 20 | 0, col(0xf0f0ff)); px(g, 7, 0, col(0x5a4a3a), 2, 20); px(g, 0, 9, col(0x5a4a3a), 16, 2); }) }), 1.6, 2.6, -1.98);
const desk = table(STUDY, -0.2, 0, 2.2, 1.0);
const lamp = group(STUDY, -1.0, 0.82, -0.2); cyl(lamp, 0.12, 0.16, 0.06, 8, lam(0x2a4a3a), 0, 0.03, 0); cyl(lamp, 0.02, 0.02, 0.5, 5, lam(0x2a2a2a), 0, 0.28, 0); cyl(lamp, 0.06, 0.2, 0.18, 8, lam(0x2a4a3a), 0.05, 0.55, 0, 0, 0, 0.4); box(lamp, 0.1, 0.06, 0.1, basic(0xfff0b0), 0.1, 0.46, 0);
const frags = [[0.1, 0.0, 0.3], [0.5, 0.15, 0.2], [-0.2, 0.2, 0.15]].map(([x, z, s]) => box(STUDY, s, s * 0.35, s * 0.8, CRUST, x, 0.86, z, 0, rnd(), 0));
const xray = tex(48, 48, (g) => { noise(g, 0, 0, 48, 48, 0x0e1418, 0.05);
  for (const [cx, cy, r] of [[18, 20, 12], [30, 26, 8], [24, 34, 6], [34, 14, 5], [12, 34, 4]]) for (let a = 0; a < 140; a++) { const an = a / 140 * 2 * PI, rr = r + ((a % 7) < 3 ? 1 : 0); px(g, cx + Math.cos(an) * rr | 0, cy + Math.sin(an) * rr | 0, col(0xc8e0e8, 0.75 + rnd() * 0.25)); }
  for (let i = 0; i < 60; i++) px(g, rnd() * 48 | 0, rnd() * 48 | 0, col(0x6a8a94)); });
const lightbox = group(STUDY, 0.6, 1.2, -1.95); box(lightbox, 1.5, 1.3, 0.1, lam(0x2a2a2a), 0, 0, 0); const xplate = plane(lightbox, 1.3, 1.1, basic({ map: xray, color: 0x000000 }), 0, 0, 0.06);
const price = person({ coat: 0x4a4a52, trousers: 0x3a3a42, shirt: 0xe8e2d0, button: 0x2a2a2a, hair: 0x2a1a10 }); STUDY.add(price.g);
each((t) => {
  const xOn = smooth(at('x-rays') - 0.1, at('x-rays') + 0.5, t); xplate.material.color.setScalar(t >= L(15) ? xOn : 0);
  // at the desk (L14), turned to the plate (L15), looking up to the window (L16)
  if (t < L(14)) { price.g.position.set(-0.2, 0, 0.75); price.g.rotation.y = PI; price.head.rotation.set(0.55, 0, 0); price.arms[1].rotation.x = -0.9; price.arms[0].rotation.x = -0.5; }
  else if (t < L(15)) { price.g.position.set(0.4, 0, -0.6); price.g.rotation.y = PI * 0.8; price.head.rotation.set(-0.25, 0.2, 0); price.arms[1].rotation.x = -0.2; price.arms[0].rotation.x = -0.2; }
  else { price.g.position.set(-0.4, 0, -0.9); price.g.rotation.y = -PI * 0.75; price.head.rotation.set(0, -0.3, 0); price.arms[1].rotation.x = -1.6 * smooth(L(15) + 0.3, L(15) + 1, t); price.arms[0].rotation.x = 0; }
});

// ============================================================ SET 10: the street in Athens: the eight-ton X-ray machine on a truck
const STREET = set({ sky: 'day', fog: [24, 110], ground: 'dirt' });
plane(STREET, 200, 7, lam({ map: T.stone, color: 0x9a968c }), 0, 0.02, 0, -PI / 2, 0, 60, 2, 20, 2);
for (let i = 0; i < 14; i++) { house(STREET, -40 + i * 6, -7.5, { w: 5, d: 4, h: 3 + (i % 3) * 1.4, roof: 'flat', wall: 'plaster' }); house(STREET, -37 + i * 6, 7.5, { w: 5, d: 4, h: 3 + ((i + 1) % 3) * 1.4, roof: 'flat', wall: 'plaster', ry: PI }); }
const truck = group(STREET); { const g = lam(0x6a6e72), d = lam(0x1a1c1e);
  box(truck, 5.6, 2.6, 2.4, lam(0x9a9ea2), -0.8, 2.05, 0); box(truck, 1.8, 1.9, 2.3, g, 2.9, 1.7, 0); box(truck, 0.06, 0.8, 1.9, lam(0x2c3438), 3.82, 2.1, 0);
  box(truck, 7.6, 0.4, 2.2, d, 0.2, 0.75, 0);
  for (const x of [-2.6, -1.4, 2.8]) for (const s of [-1, 1]) cyl(truck, 0.5, 0.5, 0.35, 10, d, x, 0.5, s * 1.05, PI / 2); }
const police = [0, 1].map((i) => { const p = person({ coat: 0x1e2a44, trousers: 0x1e2a44, hat: 'cap', hatM: 0x161e30, button: 0x8a8a8a }); STREET.add(p.g); p.g.position.set(4 + i * 7, 0, 3.6 - i * 7.2); p.g.rotation.y = i ? 0 : PI; return p; });
crowd(STREET, { coat: 0x5a4a3a, trousers: 0x2a2a30, hat: 'cap', hatM: 0x2a2a2a }, { rows: 1, cols: 7, x: 14, z: 5.0, dx: 1.0, face: PI, t0: L(17) });
each((t) => {
  const k = lin(L(17) - 0.5, LE(17) + 1.5, t); truck.position.set(lerp(-6, 9, k), 0, 0.3);
  police.forEach((p, i) => { p.arms[1].rotation.x = -2.6 + 0.2 * Math.sin(t * 3 + i); p.arms[0].rotation.x = -0.1; });
});

// ============================================================ SET 11: the workbench: the rebuilt box, crank, front dial, eclipse, back dial
const BENCH = set({ sky: false, bg: 0x241a12, fog: [8, 30], ground: null });
plane(BENCH, 40, 40, lam({ map: T.desk }), 0, 0, 0, -PI / 2, 0, 12, 12, 8, 8);
const BOXM = lam({ map: T.plank, color: 0x8a6440 }), DIALM = lam({ color: 0xc8a050, emissive: 0x2a1a06 }), DIAL2 = lam({ color: 0x8a6a34, emissive: 0x1a1004 });
// front of the box (front dial faces +z)
const front = group(BENCH, 0, 0, 0);
box(front, 2.0, 2.6, 1.2, BOXM, 0, 1.3, 0);
cyl(front, 0.85, 0.85, 0.04, 24, DIALM, 0, 1.45, 0.62, PI / 2); cyl(front, 0.62, 0.62, 0.05, 24, DIAL2, 0, 1.45, 0.63, PI / 2); cyl(front, 0.4, 0.4, 0.06, 20, DIALM, 0, 1.45, 0.64, PI / 2);
for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * PI; box(front, 0.02, i % 3 ? 0.06 : 0.11, 0.02, lam(0x3a2a14), Math.cos(a) * 0.78, 1.45 + Math.sin(a) * 0.78, 0.66); }
for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 2 * PI; box(front, 0.08, 0.03, 0.02, lam(0x3a2a14), Math.cos(a) * 0.5, 1.45 + Math.sin(a) * 0.5, 0.67, 0, 0, a); }   // scribble zodiac marks
const sunPtr = group(front, 0, 1.45, 0.7), moonPtr = group(front, 0, 1.45, 0.73);
box(sunPtr, 0.04, 0.8, 0.02, lam(0x2a1a0a), 0, 0.4, 0); const sunBall = ball(sunPtr, 0.09, basic(0xffd040), 0, 0.72, 0.02);
box(moonPtr, 0.035, 0.66, 0.02, lam(0x5a5a5a), 0, 0.33, 0.02); const moonBall = ball(moonPtr, 0.08, lam(0x2a2a30), 0, 0.72, 0.07);
const crank = group(front, 1.02, 1.3, 0); cyl(crank, 0.05, 0.05, 0.2, 6, lam(0x3a2a14), 0.1, 0, 0, 0, 0, PI / 2); const crankArm = group(crank, 0.2, 0, 0);
box(crankArm, 0.04, 0.4, 0.06, lam(0x3a2a14), 0, 0.2, 0); cyl(crankArm, 0.04, 0.04, 0.22, 6, lam(0x6a4a2a), 0.11, 0.38, 0, 0, 0, PI / 2);
const handG = group(BENCH); { const glove = lam({ color: 0xd8a882, emissive: 0x241008 }), sleeve = lam(0x3a4a5a);
  box(handG, 0.2, 0.14, 0.24, glove, 0, 0, 0); box(handG, 0.24, 0.24, 1.6, sleeve, 0.12, 0.05, 0.85); }
// gears slide into the open box (L20), at x = -4
const openBox = group(BENCH, -4.5, 0, 0); box(openBox, 2.0, 2.6, 0.1, BOXM, 0, 1.3, -0.55); box(openBox, 0.1, 2.6, 1.2, BOXM, -1, 1.3, 0); box(openBox, 0.1, 2.6, 1.2, BOXM, 1, 1.3, 0); box(openBox, 2.0, 0.1, 1.2, BOXM, 0, 0.05, 0);
const slide = [[0.55, 30, -0.2, 1.5, 0.1], [0.3, 16, 0.5, 2.0, 0.2], [0.38, 20, 0.4, 0.9, 0.3], [0.22, 12, -0.5, 0.7, 0.2], [0.26, 14, -0.45, 2.15, 0.3]].map(([r, n, x, y, z], i) => {
  const g = gear(openBox, r, n, BRONZE_B, x, y, z, 0.05); g.rotation.x = PI / 2; return { g, x, y, z, i, r }; });
// back of a second box (x = 4.5): the big spiral rings and the small four-part games dial
const back = group(BENCH, 4.5, 0, 0);
box(back, 2.0, 2.6, 1.2, BOXM, 0, 1.3, 0);
for (let i = 0; i < 5; i++) cyl(back, 0.55 - i * 0.08, 0.55 - i * 0.08, 0.02, 22, i % 2 ? DIAL2 : DIALM, 0, 1.95, 0.61 + i * 0.004, PI / 2);
const spiralPtr = group(back, 0, 1.95, 0.64); box(spiralPtr, 0.03, 0.5, 0.02, lam(0x2a1a0a), 0, 0.25, 0);
const eMark = box(back, 0.09, 0.09, 0.03, lam({ color: 0x5a4a2a, emissive: 0x000000 }), Math.cos(1.2) * 0.42, 1.95 + Math.sin(1.2) * 0.42, 0.65);
const games = group(back, 0, 0.75, 0.62); [0xc8a050, 0xa8843a, 0xc8a050, 0xa8843a].forEach((c, i) => { const q = cyl(games, 0.32, 0.32, 0.02, 12, lam({ color: c, emissive: 0x1a1004 }), 0, 0, 0, PI / 2, 0, 0, false); q.geometry = new THREE.CylinderGeometry(0.32, 0.32, 0.02, 6, 1, false, i * PI / 2, PI / 2); });
for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; box(games, 0.1, 0.025, 0.03, lam(0x3a2a14), Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03, 0, 0, a); }
const gamesPtr = group(games, 0, 0, 0.05); box(gamesPtr, 0.03, 0.3, 0.02, lam(0x2a1a0a), 0, 0.15, 0);
each((t) => {
  // gears fly in from the sides and settle (L20)
  slide.forEach((s) => { const k = smooth(L(19) + s.i * 0.25, L(19) + s.i * 0.25 + 0.8, t); s.g.position.set(s.x + (1 - k) * (s.i % 2 ? 3 : -3), s.y + (1 - k) * 1.2, s.z + (1 - k) * 1.5); s.g.rotation.z = t * 0.5 / s.r * (s.i % 2 ? 1 : -1); });
  // the crank turns from L21; the pointers move with it; the moon passes over the sun on "eclipses"
  const turn = t < L(20) ? 0 : (t - L(20)) * 2.4;
  crankArm.rotation.x = -turn;
  const e = at('eclipses'); const sunA = 0.9 + (t - e) * 0.25, moonA = 0.9 + (t - e) * 1.2;
  sunPtr.rotation.z = sunA; moonPtr.rotation.z = moonA;
  front.updateMatrixWorld(true); const hp = crankArm.localToWorld(V(0.22, 0.38, 0)); handG.position.copy(hp); handG.rotation.set(0, -0.5, 0); handG.visible = t >= L(20) && t < L(22);
  // the back spiral pointer sweeps and stops on the mark (an eclipse month) on "eclipses"; the mark lights
  const ek = smooth(L(20), at('eclipses'), t); spiralPtr.rotation.z = lerp(-2.4, 1.2 - PI / 2, ek); eMark.material.emissive.setHex(t >= at('eclipses') ? 0xe8b040 : 0x000000);
  // the games pointer steps a quarter turn every 0.8 s (L23)
  gamesPtr.rotation.z = -Math.floor(Math.max(0, t - L(22)) / 0.8) * PI / 2 - smooth(0, 0.2, (Math.max(0, t - L(22)) % 0.8)) * PI / 2 + PI / 4;
});

// ============================================================ shots (cut on words; a new picture every 1.5-3 s)
shot(0, UNDER, [[4.6, 2.8, 6.2], [1.4, 3.6, 1.8]], [[4.4, 11.0, 6.0], [1.4, 12.6, 1.8]], { ease: 'inout' });                 // the diver rises up his rope
shot(at('seabed') - 0.2, SEA, [[4.0, 1.4, 7.6], [0.6, 0.8, 1.6]], [[3.6, 1.3, 7.0], [0.6, 0.8, 1.6]]);                        // he breaks the surface by the boat, arm up
shot(at('dead') - 0.1, SEA, [[2.4, 0.4, 4.4], [1.4, 0.1, 2.9]], [[2.3, 0.35, 4.1], [1.4, 0.1, 2.9]]);                         // close: the helmet in the water
shot(L(1), UNDER, [[1.2, 5.2, 3.6], [0.1, 0.0, -0.6]], [[0.9, 4.2, 2.8], [0.1, 0.0, -0.6]], { ease: 'out' });                  // statues lying among the timbers
shot(at('marble'), UNDER, [[-2.6, 3.4, 2.6], [0.0, 0.0, -0.8]], [[-3.0, 3.1, 2.0], [0.0, 0.0, -0.8]]);                       // the wreck, amphorae
shot(at('antikythera') - 0.15, M.set, [[0, 9.5, 1.6], [-0.4, 0, 1.2]], [[-0.5, 4.6, 2.5], [-0.7, 0, 2.2]], { ease: 'out', up: 'map' });   // the map: Antikythera
shot(L(2), STORM, [[6.4, 2.8, 9.2], [0.4, 1.4, -2.0]], [[5.4, 2.6, 8.4], [0.4, 1.4, -2.0]]);                                   // the storm, the boat by the rocks
shot(at('storm') - 0.6, STORM, [[1.6, 1.9, 4.2], [-1.6, 1.5, 0.4]], [[1.3, 1.8, 3.8], [-1.6, 1.5, 0.4]]);                      // the crew in the rain
shot(L(3), SEA, [[8.6, 3.4, 9.6], [-6, 1.6, -6]], [[7.6, 3.2, 8.8], [-8, 1.6, -8]]);                                          // the government steamer arrives
shot(at('bring') - 0.2, UNDER, [[4.4, 7.4, 6.4], [1.4, 7.6, 1.8]], [[4.2, 3.6, 6.0], [1.4, 3.4, 1.8]], { ease: 'inout' });                        // a diver goes down
shot(L(4), UNDER, [[-0.6, 1.8, 5.6], [-3.0, 1.6, 2.2]], [[-0.6, 3.0, 5.6], [-3.0, 3.6, 2.2]], { ease: 'inout' });               // a diver on the bottom, his rope up into the dark
flash(at('died') - 0.1);
shot(at('died') - 0.1, DECK, [[-1.2, 2.3, 4.6], [-1.8, 0.95, 0.4]], [[-1.0, 2.2, 4.1], [-1.8, 0.95, 0.4]]);                      // the empty helmet, the crew still
shot(L(5), DECK, [[2.4, 2.4, 4.4], [1.0, 1.1, 0.8]], [[2.2, 2.3, 4.0], [1.2, 1.1, 0.9]]);                                      // the bronze arm comes aboard
shot(at('glassware') - 0.1, DECK, [[0.6, 2.4, 3.4], [1.8, 1.1, 1.3]], [[0.7, 2.3, 3.1], [1.8, 1.1, 1.3]]);                      // jars and glass
shot(at('lump') - 0.1, DECK, [[3.9, 1.95, 2.0], [3.6, 1.25, 0.4]], [[3.85, 1.85, 1.75], [3.6, 1.25, 0.4]]);                    // the lump in the basket
shot(L(6), DECK, [[6.2, 2.4, 5.2], [2.4, 0.9, 0.2]], [[6.0, 2.3, 4.8], [2.6, 0.9, 0.2]]);                                      // they carry a statue past the lump
flash(L(7));
shot(L(7), MUS, [[1.0, 2.4, 7.8], [-1.6, 1.4, -1.0]], [[0.2, 2.2, 6.8], [-2.2, 1.3, -1.0]]);                                   // the museum hall, statues on plinths
shot(at('statues', 3) - 0.1, MUS, [[-4.2, 1.5, 2.4], [-5.6, 0.85, 0.5]], [[-4.5, 1.4, 2.1], [-5.6, 0.85, 0.5]]);                // the lump on the low shelf
shot(L(8), MAC, [[0, 5.2, 7.4], [0, 0.6, 0]], [[0, 5.8, 8.2], [0, 0.6, 0]]);                                                   // the lump falls apart
shot(L(9), MAC, [[2.6, 2.6, 3.6], [0, 0.5, 0]], [[3.4, 2.2, 1.6], [0, 0.5, 0]], { ease: 'inout' });                            // corroded gears in layers
shot(at('tiny') - 0.1, MAC, [[1.7, 1.2, 1.7], [0.9, 0.7, 0.8]], [[1.55, 1.1, 1.5], [0.9, 0.7, 0.8]]);                           // the tiny teeth
flash(L(10), { o: 0.6 });
shot(L(10), FIELD, [[1.8, 2.2, 4.6], [0, 1.6, 0.2]], [[1.4, 2.0, 4.0], [0, 1.6, 0.2]]);                                        // plain wooden cogs turning
shot(at('simple') - 0.4, FIELD, [[0.5, 1.7, 2.2], [0.2, 1.5, 0.3]], [[0.45, 1.7, 2.0], [0.2, 1.5, 0.3]]);                       // close on the wooden pegs
flash(L(11), { o: 0.6 });
shot(L(11), MAC, [[3.2, 2.6, 3.2], [0, 0.5, 0]], [[0.9, 1.0, 0.9], [0, 0.5, 0]], { ease: 'in' });                              // push in between the gears
flash(L(12));
shot(L(12), MUS, [[-4.6, 1.6, 2.6], [-5.6, 0.85, 0.5]], [[-4.9, 1.35, 1.9], [-5.6, 0.85, 0.55]]);                              // the fragments in a tray on the shelf
shot(at('mechanical') - 0.3, MUS, [[-2.0, 1.8, 4.6], [-4.6, 1.1, 0.4]], [[-2.4, 1.7, 4.2], [-4.6, 1.1, 0.4]]);                 // the tray, the hall behind
flash(L(13));
shot(L(13), STUDY, [[1.9, 2.1, 3.2], [-0.2, 1.6, 0.0]], [[1.6, 2.0, 2.8], [-0.2, 1.6, 0.0]]);                                  // Price at his desk
shot(at('ancient', 2) - 0.4, STUDY, [[0.4, 1.7, 1.4], [0.0, 0.9, 0.1]], [[0.35, 1.6, 1.2], [0.0, 0.9, 0.1]]);                    // the fragments under the lamp
shot(L(14), STUDY, [[-1.3, 1.2, 1.6], [1.2, 2.3, -1.9]], [[-1.1, 1.15, 1.3], [1.4, 2.5, -1.9]]);                               // he looks up at the stars in the window
shot(L(15), STUDY, [[1.4, 1.6, 1.9], [0.4, 1.3, -1.9]], [[1.1, 1.5, 1.4], [0.5, 1.25, -1.9]]);                                 // the X-ray plate glows
shot(L(16), MAC, [[12.0, 3.4, 3.4], [12.0, 0.2, 0.0]], [[12.0, 3.0, 2.8], [12.0, 0.2, 0.0]]);                                  // the plate under its crust
flash(L(17));
shot(L(17), STREET, [[10, 2.4, 6.2], [0, 2.0, 0]], [[9.6, 2.3, 5.8], [2, 2.0, 0]]);                                            // the truck comes down the cleared street
shot(at('police') - 0.1, STREET, [[1.6, 1.7, 1.2], [4, 1.4, 3.6]], [[1.8, 1.7, 1.0], [4, 1.4, 3.6]]);                          // a policeman holds the street
shot(at('eight-ton') - 0.2, STREET, [[11, 1.2, 3.6], [4, 1.8, 0]], [[12, 1.1, 3.2], [6, 1.8, 0]]);                              // the truck rolls past, low angle
flash(L(18));
shot(L(18), MAC, [[12.0, 3.6, 2.6], [12.0, 0.2, -0.1]], [[12.0, 3.0, 2.1], [12.0, 0.2, -0.1]]);                                // the hidden marks light up
shot(at('plates', 2) - 0.2, MAC, [[13.2, 1.2, 1.4], [12.2, 0.2, -0.3]], [[13.0, 1.1, 1.2], [12.2, 0.2, -0.3]]);                // close on the lit marks
flash(L(19));
shot(L(19), BENCH, [[-4.5, 1.6, 4.0], [-4.5, 1.4, 0]], [[-4.5, 1.5, 3.4], [-4.5, 1.4, 0]]);                                    // gears slide into place
shot(L(20), BENCH, [[2.8, 2.0, 3.6], [0.3, 1.4, 0.3]], [[2.6, 1.9, 3.2], [0.3, 1.4, 0.3]]);                                    // the hand turns the crank
shot(at('eclipses') - 0.3, BENCH, [[4.5, 2.1, 2.2], [4.5, 1.9, 0.6]], [[4.5, 2.05, 1.9], [4.5, 1.9, 0.6]]);                     // the back spiral dial: the pointer stops on the lit mark
shot(L(21), BENCH, [[0.0, 1.7, 3.2], [0.0, 1.5, 0.6]], [[0.0, 1.6, 2.7], [0.0, 1.5, 0.6]]);                                    // the front dial, sun and moon pointers
shot(L(22), BENCH, [[4.5, 1.2, 2.4], [4.5, 0.95, 0.6]], [[4.5, 1.05, 1.8], [4.5, 0.8, 0.6]]);                                  // the small games dial steps
flash(L(23));
shot(L(23), UNDER, [[2.4, 1.6, 4.2], [0.0, 0.2, -0.6]], [[3.4, 7.0, 6.0], [0.0, 2.0, -0.6]], { ease: 'inout' });                // the wreck, the camera rises off the seabed
shot(L(24), MAC, [[2.2, 1.8, 2.6], [0, 0.5, 0]], [[-2.2, 1.8, 2.6], [0, 0.5, 0]], { ease: 'inout' });                          // the gears, a slow pass
flash(L(25));
shot(L(25), MUS, [[2.0, 1.75, 4.7], [2.0, 1.1, 3.4]], [[2.2, 2.6, 8.8], [1.0, 1.3, 1.0]], { ease: 'inout' });                       // the case under a light, statues around it, visitors

// ------------------------------------------------------------ overlays
label('Elias Stadiatis', at('stadiatis'), L(1) - 0.1, { x: 0.12, y: 0.2 });
label('Antikythera', at('antikythera'), LE(1) + 0.4, { x: 0.12, y: 0.24 });
label('Athens', at('athens'), L(8) - 0.1, { x: 0.12, y: 0.22 });
label('Derek de Solla Price', at('derek'), L(14) - 0.1, { x: 0.1, y: 0.17 });
emph('bodies', 'storm', 'died', ['lump', 2], 'gearwheels', 'eclipses', 'olympic', ['thousand', 2]);
