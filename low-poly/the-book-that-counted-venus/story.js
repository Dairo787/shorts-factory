// "The Book That Counted Venus" (the Dresden Codex: Landa's fires 1562, Vienna 1739, Förstemann's photographs 1880 and the
// Venus table, the flooded cellar 1945). Sets: the cellar (opens and returns), the burning city (no people), the plaza at Maní
// (a generic friar, a bonfire of folded books), the map, the library, the desk with the open book, the temple under Venus, the museum.
// The book's pages are coloured blocks and red and black dots and bars only: no readable glyphs. No bodies, wounds, flags or uniforms.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, tex, col, px, noise, T, uvs, box, plane,
  cyl, ball, prism, group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, tower, pyramid, table, fire, campfire,
  smokeColumn, puff, crowd, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);
const MANI = window.LP.lineWords(3).find((w) => /^Man/.test(w.w)).s;   // "Maní" (the accent breaks at())

// ------------------------------------------------------------ the book: a strip of painted bark pages (lime-white, red and black
// dots and bars, coloured figure blocks, black glyph blocks that cannot be read). faded = the water-damaged state (upper part lost)
function codexTex(faded) {
  return tex(120, 32, (g) => {
    noise(g, 0, 0, 120, 32, faded ? 0xd8ccb0 : 0xece0c4, 0.04);
    for (let p = 0; p < 6; p++) {
      const x0 = p * 20; px(g, x0, 0, col(0x9a8a6a), 1, 32);
      px(g, x0 + 2, 2, col(0xb83a2a), 16, 1);                                           // red band at the top
      for (let k = 0; k < 3; k++) { const x = x0 + 3 + k * 5; px(g, x, 4, col(k % 2 ? 0xb83a2a : 0x1e1a16), 3, 1); for (let d = 0; d < 1 + (p + k) % 4; d++) px(g, x + d, 6, col(0x1e1a16)); }  // a bar and dots
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (rnd() > 0.2) { px(g, x0 + 3 + c * 5, 9 + r * 4, col(0x2a2420), 3, 3); px(g, x0 + 4 + c * 5, 10 + r * 4, col(0xece0c4)); }   // glyph blocks
      const fc = [0x3a8a8a, 0xc8902a, 0xa83a2a, 0x4a6aa8][p % 4];
      px(g, x0 + 4, 22, col(fc), 10, 7); px(g, x0 + 6, 20, col(0xb06a40), 4, 3); px(g, x0 + 5, 29, col(0x1e1a16), 8, 1);   // a figure block
    }
    if (faded) for (let y = 0; y < 18; y++) for (let x = 0; x < 120; x++) if (rnd() < 0.85 - y * 0.035) px(g, x, y, col(0xcfc3a6, 0.95 + rnd() * 0.1));  // paint gone at the top
  });
}
const PAGES = codexTex(false), PAGES_FADED = codexTex(true);
const pageM = (faded) => lam({ map: faded ? PAGES_FADED : PAGES, side: THREE.DoubleSide, emissive: 0x2a2418 });
const glassM = () => lam({ color: 0xcfe4ea, transparent: true, opacity: 0.22, emissive: 0x1a2a30 });
// a glass frame with the book between the panes, standing on its long edge (w along x), centre at y
function frame(parent, x, y, z, { w = 3.6, h = 0.62, faded = false } = {}) {
  const g = group(parent, x, y, z), wood = lam({ map: T.plank, color: 0x8a6a48 });
  const pg = plane(g, w, h, pageM(faded), 0, 0, 0);
  const glass = box(g, w + 0.1, h + 0.1, 0.05, glassM(), 0, 0, 0.04);
  box(g, w + 0.2, 0.05, 0.1, wood, 0, h / 2 + 0.07, 0); box(g, w + 0.2, 0.05, 0.1, wood, 0, -h / 2 - 0.07, 0);
  for (const s of [-1, 1]) box(g, 0.05, h + 0.2, 0.1, wood, s * (w / 2 + 0.08), 0, 0);
  return { g, pg, glass };
}

// ============================================================ SET 1: the cellar (L00, L17-L19)
const CEL = set({ sky: false, bg: 0x0c0e14, fog: [5, 22], ground: false, light: 0.75 });
plane(CEL, 30, 30, lam({ map: T.stone, color: 0x7a7468 }), 0, 0, 0, -PI / 2, 0, 10, 10, 8, 8);
box(CEL, 30, 8, 0.4, lam({ map: T.stone, color: 0x8a8478 }), 0, 4, -2.2);
for (const s of [-1, 1]) box(CEL, 0.4, 8, 30, lam({ map: T.stone, color: 0x7e786c }), s * 5.5, 4, 0);
for (let i = 0; i < 5; i++) { const a = group(CEL, -4 + i * 2, 4.2, 0); box(a, 0.5, 0.5, 30, lam({ map: T.stone, color: 0x6a645a }), 0, 0, 0); }  // vault ribs
const rack = group(CEL, 0, 0, -1.1);
{ const wood = lam({ map: T.plank, color: 0x7a5a3a }); for (const x of [-2.0, 2.0]) box(rack, 0.14, 2.6, 0.5, wood, x, 1.3, 0); box(rack, 4.3, 0.12, 0.5, wood, 0, 0.32, 0); }
const CF = [frame(rack, 0, 1.75, 0.05), frame(rack, 0, 0.95, 0.05)];   // the two glazed parts, one above the other
for (let i = 0; i < 8; i++) { const c = group(CEL, -4.2 + (i % 4) * 0.7, 0, -1.6 + Math.floor(i / 4) * 0.6); box(c, 0.55, 0.45, 0.45, lam({ map: T.plank, color: 0x8a6a44 }), 0, 0.22, 0); }
{ const c = group(CEL, 3.6, 0, -1.4); for (let i = 0; i < 6; i++) box(c, 0.5, 0.4, 0.4, lam({ map: T.plank, color: 0x8a6a44 }), (i % 2) * 0.55, 0.2 + Math.floor(i / 2) * 0.42, 0); }
const lamp = group(CEL, -1.6, 2.9, 0.4); box(lamp, 0.16, 0.22, 0.16, lam({ color: 0xffd890, emissive: 0xc89040 }), 0, 0, 0); cyl(lamp, 0.01, 0.01, 1.2, 4, lam(0x2a2420), 0, 0.7, 0);
const bulb = new THREE.PointLight(0xffc880, 2.2, 9, 1.4); bulb.position.set(-1.6, 2.7, 0.6); CEL.add(bulb);
const waterM = lam({ map: T.water.clone(), color: 0x3a5a6a, transparent: true, opacity: 0.78, emissive: 0x0a1418 }); waterM.map.needsUpdate = true;
const water = plane(CEL, 12, 8, waterM, 0, 0.05, 1.0, -PI / 2, 0, 4, 3, 8, 8);
const smears = [];   // paint swelling onto the inside of the glass (L18-L19)
CF.forEach((f, j) => { for (let i = 0; i < 9; i++) { const m = plane(f.g, 0.32, 0.16, lam({ color: [0xc8a070, 0xb04a3a, 0x3a8a8a, 0xd8ccb0][(i + j) % 4], transparent: true, opacity: 0.0, side: THREE.DoubleSide }), -1.6 + i * 0.4, 0.14, 0.065); smears.push({ m, i, j }); } });
const SEEP = at('seeped'), TWELVE = at('twelve');
each((t) => {
  // water: rising round the rack in L00-L01; in L17-L19 it climbs over the lower frame
  let lvl = 0.05;
  if (t < L(2)) lvl = lerp(0.1, 0.42, lin(0, L(2), t));
  else if (t >= at('water', 2) - 0.1) lvl = lerp(0.45, 1.05, smooth(at('water', 2), SEEP + 0.8, t));
  water.position.y = lvl; waterM.map.offset.set(t * 0.03, t * 0.05);
  water.rotation.z = 0.01 * Math.sin(t * 1.3);
  lamp.rotation.z = 0.06 * Math.sin(t * 1.1); bulb.intensity = 2.2 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  // the damage: smears fade in from "seeped" and darken on "twelve"
  smears.forEach(({ m, i, j }) => { const k = smooth(SEEP + 0.2 + i * 0.12, SEEP + 1.2 + i * 0.12, t); m.material.opacity = 0.85 * k; m.scale.set(1 + 0.6 * k, 1 + 1.6 * k, 1); });
  const late = t >= SEEP;
  CF.forEach((f) => { f.pg.material = late ? pageFadedShared : pageShared; });
  smears.forEach(({ m }) => { m.material.opacity = Math.min(0.95, m.material.opacity + 0.1 * smooth(TWELVE, TWELVE + 0.8, t)); });   // the glass is never lifted
});
const pageShared = pageM(false), pageFadedShared = pageM(true);

// ============================================================ SET 2: the city above, burning (L01). Roofs, fire, smoke; no people
const CITY = set({ sky: 'night', fog: [20, 120], ground: 'dirt', light: 1.3 });
for (let i = 0; i < 40; i++) { const x = -26 + (i % 10) * 5.4 + rnd(), z = -6 - Math.floor(i / 10) * 7 - rnd() * 2;
  const h = 4 + rnd() * 5; house(CITY, x, z, { w: 4, d: 4, h, wall: i % 3 ? 'stone' : 'plaster', roof: i % 2 ? 'tile' : 0x3a3a3a });
  if (i % 3 !== 1) fire(CITY, x, h + 0.4, z + 0.8, 5 + 2 * rnd()); }
tower(CITY, 4, -22, { r: 2, h: 16 }); tower(CITY, -12, -30, { r: 1.6, h: 13 });
for (let i = 0; i < 8; i++) smokeColumn(CITY, -24 + i * 7, 7, -12 - (i % 3) * 7, { color: i % 2 ? 0x6a4a3a : 0x3a3030, size: 4, h: 22, n: 14 });
const glow = new THREE.PointLight(0xff7a30, 3.5, 70, 1); glow.position.set(0, 10, -14); CITY.add(glow);
each((t) => { glow.intensity = 3.5 + 0.8 * Math.sin(t * 5.1) * Math.sin(t * 1.7); });

// ============================================================ SET 3: the plaza at Maní, 1562 (L02-L04). A generic friar; folded books burn
const PLZ = set({ sky: 'day', fog: [24, 120], ground: 'dirt' });
{ const st = lam({ map: T.stone, color: 0xe8dcc0 });
  box(PLZ, 14, 7, 4, st, 0, 3.5, -10); prism(PLZ, 14.4, 2.4, 4.4, lam(0xc8b898), 0, 7, -10);
  box(PLZ, 2.6, 4, 0.1, lam(0x3a2a1e), 0, 2, -7.95); tower(PLZ, -8.5, -9.5, { r: 1.6, h: 10, mat: st });
  for (let i = 0; i < 6; i++) box(PLZ, 0.8, 1.6, 0.1, lam(0x2a2420), -5 + i * 2 * (i < 3 ? 1 : 1) + (i < 3 ? 0 : 2), 4.6, -7.95); }
forest(PLZ, scatter(30, -40, 40, -40, -16, [1.6, 2.6]), 'palm'); forest(PLZ, scatter(20, -40, 40, -16, 6, [1.6, 2.6], (x) => Math.abs(x) > 14), 'oak');
hills(PLZ, { z: -100, colors: [0x7a8a5a, 0x6e8050] });
const pyre = campfire(PLZ, 0, 0); pyre.scale.setScalar(1.5);
const pile = group(PLZ, 0, 0.1, 0); const bookC = [0xece0c4, 0xe0d0b0, 0xd8c8a4];
for (let i = 0; i < 14; i++) box(pile, 0.5, 0.08, 0.3, lam({ color: bookC[i % 3], emissive: 0x2a1a0a }), (rnd() - .5) * 1.2, 0.05 + i * 0.05, (rnd() - .5) * 0.9, 0, rnd() * 3, (rnd() - .5) * 0.4);
const bigFire = fire(PLZ, 0, 0.5, 0, 1.0);
const dropBook = group(PLZ); box(dropBook, 0.6, 0.1, 0.34, lam({ color: 0xece0c4, emissive: 0x2a1a0a }), 0, 0, 0); { const f = box(dropBook, 0.58, 0.012, 0.32, lam(0xb83a2a), 0, 0.056, 0); }
const friar = person({ ...OUTFIT.monk, robe: 0x5e4630, trousers: 0x5e4630, hatM: 0x5e4630, skin: SKIN.light }); PLZ.add(friar.g);
const crowdG = group(PLZ); crowd(crowdG, { shirt: 0xece6d8, trousers: 0xece6d8, skin: SKIN.brown, hair: 0x1a1410 }, { rows: 2, cols: 9, x: 0, z: 0, face: 0, t0: -1 });
const sparks = Array.from({ length: 16 }, () => ({ m: box(PLZ, 0.06, 0.06, 0.06, basic(0xffc040)), ph: rnd(), dx: (rnd() - .5) * 1.6, dz: (rnd() - .5) * 1.6 }));
const DROP = at('wrote');
each((t) => {
  friar.g.position.set(-1.5, 0, 1.3); walkPose(friar, t, false);
  const away = smooth(at('all') - 0.1, at('all') + 0.6, t); friar.g.rotation.y = lerp(PI / 2 + 0.5, -0.6, away);
  friar.arms[1].rotation.x = -1.3 * smooth(DROP - 0.6, DROP - 0.2, t) * (1 - smooth(DROP + 0.3, DROP + 0.8, t));
  crowdG.position.set(0, 0, -6.2); crowdG.visible = true;
  const k = lin(DROP - 0.2, DROP + 0.5, t); dropBook.visible = t > DROP - 0.4 && t < DROP + 0.6;
  dropBook.position.set(lerp(-1.6, 0, k), lerp(1.5, 0.6, k * k), lerp(1.2, 0.2, k)); dropBook.rotation.set(k * 1.5, 0.5, k * 0.8);
  sparks.forEach((s) => { const q = (t * 0.9 + s.ph) % 1; s.m.position.set(s.dx * q, 0.8 + q * 4.5, s.dz * q); s.m.visible = q < 0.85; });
});

// ============================================================ SET 4: the map (L05-L06). Unlabelled coasts; four pins, then Vienna to Dresden
const M = mapTable({ w: 6.4, h: 10.4 });
const AMER = [[-3.2, -1.2], [-2.6, -1.0], [-2.2, 0.0], [-1.8, 1.0], [-1.6, 1.9], [-0.9, 1.7], [-0.6, 2.1], [-1.2, 2.7], [-1.4, 3.3], [-0.9, 4.0], [-0.4, 4.6], [-0.6, 5.2], [-3.2, 5.2]];
const EUR = [[0.6, -5.2], [0.8, -4.2], [0.4, -3.6], [0.9, -3.0], [0.6, -2.2], [0.5, -1.2], [1.2, -0.9], [1.9, -1.4], [2.4, -1.0], [2.8, -1.5], [3.2, -1.4], [3.2, -5.2]];
const AFR = [[0.7, 0.2], [1.8, -0.2], [3.2, 0.0], [3.2, 5.2], [2.2, 5.2], [1.4, 3.4], [0.6, 1.6]];
[AMER, EUR, AFR].forEach((p) => M.land(p));
const PINS = { mex: [-2.0, 3.0], mad: [0.95, -1.5], par: [1.4, -3.0], dre: [2.35, -3.6] }, VIE = [2.75, -2.75];
const FOUR = at('four');
Object.values(PINS).forEach(([x, z], i) => M.pin(x, z, { t0: FOUR + i * 0.18, color: 0xd8b048, until: L(6), s: 2.2 }));
M.pin(VIE[0], VIE[1], { t0: at('vienna'), color: 0xd23a2e, s: 1.4 });
M.line([VIE, PINS.dre], { t0: at('dresden', 2), t1: at('dresden', 2) + 0.6, color: 0xfff6d0, dashed: false, width: 0.06, arrow: true });
M.pin(PINS.dre[0], PINS.dre[1], { t0: at('dresden', 2) + 0.6, color: 0xd8b048, s: 1.4 });

// ============================================================ SET 5: the library (L07-L09, L21). Shelves, the hanging frames, the camera
const LIB = set({ sky: false, bg: 0x1a140e, fog: [10, 34], ground: false, light: 1.05 });
plane(LIB, 30, 30, lam({ map: T.plank, color: 0xb08a60 }), 0, 0, 0, -PI / 2, 0, 10, 10, 6, 6);
box(LIB, 30, 9, 0.4, lam({ map: T.plaster, color: 0xd8c8a8 }), 0, 4.5, -6);
for (const s of [-1, 1]) box(LIB, 0.4, 9, 30, lam({ map: T.plaster, color: 0xc8b898 }), s * 8, 4.5, 0);
const spineC = [0x7a2a24, 0x2a4a6a, 0x4a5a2a, 0x8a6a3a, 0x5a3a5a];
for (const sx of [-1, 1]) { const sh = group(LIB, sx * 5.2, 0, -5.4); box(sh, 4, 5, 0.6, lam({ map: T.plank, color: 0x6a4a2e }), 0, 2.5, 0);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 16; c++) box(sh, 0.2, 0.7, 0.1, lam(spineC[(r * 3 + c) % 5]), -1.7 + c * 0.23, 0.6 + r * 0.95, 0.32); }
for (const x of [-2.2, 2.2]) box(LIB, 1.4, 2.6, 0.1, lam({ color: 0xffe8b0, emissive: 0x6a5a30 }), x, 6.2, -5.75);
const LF = [frame(LIB, 0, 2.55, -4.2), frame(LIB, 0, 1.7, -4.2)];
for (const x of [-1.9, 1.9]) cyl(LIB, 0.01, 0.01, 4, 4, lam(0x2a2420), x, 5, -4.2);
const visit = [{ coat: 0x3a3a4a, trousers: 0x2a2a30, hair: 0x5a4a3a, hat: 'wide', hatM: 0x1a1a1a }, { robe: 0x6a3a4a, trousers: 0x6a3a4a, hair: 0x6a4a2a, longHair: true }].map((o) => { const p = person(o); LIB.add(p.g); return p; });
const FOR = { coat: 0x22222a, trousers: 0x2a2a30, button: 0x8a8a8a, hair: 0xd0ccc4, beard: true };   // Förstemann: a generic grey-haired librarian
const forL = person(FOR); LIB.add(forL.g);
const cam = group(LIB, 1.2, 0, -1.6);
{ const wd = lam(0x6a4a2e); for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI; cyl(cam, 0.03, 0.03, 1.5, 4, wd, Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3, Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); }
  box(cam, 0.5, 0.45, 0.55, lam(0x5a3a22), 0, 1.6, 0); cyl(cam, 0.12, 0.14, 0.28, 8, lam(0x2a2826), 0, 1.6, -0.38, PI / 2); box(cam, 0.6, 0.55, 0.3, lam(0x141414), 0, 1.62, 0.38); }
const copies = Array.from({ length: 12 }, (_, i) => box(LIB, 0.9, 0.09, 0.6, lam({ color: 0xece0c4, emissive: 0x2a2418 }), -3.0, 0.83 + i * 0.1, -1.0, 0, (rnd() - .5) * 0.2));
table(LIB, -3.0, -1.0, 1.6, 1.0);
const scholar = person({ coat: 0x4a3a2a, trousers: 0x3a3a3a, hair: 0x2a1a10, button: 0x8a8a8a }); LIB.add(scholar.g);
const PHOTO = at('photographed');
puff(LIB, 1.2, 1.9, -1.95, PHOTO + 0.1, { n: 8, color: 0xfffff0, size: 1.2, hold: 0.3, life: 1.6, dx: 0.2, dz: 0.1 });
each((t) => {
  const l21 = t >= L(21) - 0.1;
  visit.forEach((p, i) => { p.g.visible = t < L(8); p.g.position.set(i ? 1.0 : -1.1, 0, -2.6); p.g.rotation.y = PI + (i ? 0.25 : -0.25); walkPose(p, t, false);
    p.head.rotation.y = 0.35 * Math.sin((t - L(7)) * 5) * smooth(at('nobody') - 0.2, at('nobody') + 0.2, t); });   // they shake their heads on "nobody"
  forL.g.visible = t >= L(8) - 0.1 && !l21; forL.g.position.set(1.9, 0, -0.9); forL.g.rotation.y = PI - 0.5; walkPose(forL, t, false);
  forL.arms[0].rotation.x = -1.2; forL.arms[1].rotation.x = -0.6 - 0.5 * smooth(PHOTO - 0.3, PHOTO, t) * (1 - smooth(PHOTO + 0.4, PHOTO + 0.8, t));
  copies.forEach((c, i) => { const k = lin(at('dozen') - 0.6 + i * 0.1, at('dozen') - 0.4 + i * 0.1, t); c.visible = (t < L(10) && k > 0) || l21; });
  scholar.g.visible = l21; scholar.g.position.set(-3.0, 0, 0.1); scholar.g.rotation.y = PI; walkPose(scholar, t, false);
  scholar.arms[0].rotation.x = scholar.arms[1].rotation.x = -1.0; scholar.head.rotation.x = 0.45; scholar.arms[1].rotation.z = 0.2 * Math.sin(t * 3);
});

// ============================================================ SET 6: the desk with the open book (L10-L12, L16, L20)
const DSK = set({ sky: false, bg: 0x1a120c, fog: [8, 30], ground: false, light: 1.1 });
plane(DSK, 40, 40, lam({ map: T.desk }), 0, 0, 0, -PI / 2, 0, 12, 12, 6, 6);
const open = plane(DSK, 6, 1.6, pageM(false), 0, 0.02, 0, -PI / 2);          // six pages of the book, flat
const big = group(DSK, 0, 0.03, 0);   // the number, built large (L11): a bar = five, dots = ones
const barM = lam({ color: 0xb83a2a, emissive: 0x3a0a04 }), dotM = lam({ color: 0x1e1a16 });
box(big, 1.3, 0.02, 1.0, lam({ color: 0xece0c4, emissive: 0x2a2418 }), 0, 0.01, 0);
const bar = box(big, 0.7, 0.05, 0.16, barM, 0, 0.03, 0.15);
const dots = [-0.24, 0, 0.24].map((x) => box(big, 0.14, 0.05, 0.14, dotM, x, 0.03, -0.12));
const steps = Array.from({ length: 6 }, (_, i) => box(DSK, 0.7, 0.012, 0.5, lam({ color: 0xffe070, transparent: true, opacity: 0.0, emissive: 0x806020 }), -2.5 + i * 1.0, 0.035, -0.3));
const hand = group(DSK);
{ const sk = lam({ color: SKIN.light, emissive: 0x241008 }); box(hand, 0.22, 0.1, 0.3, sk, 0, 0, 0); box(hand, 0.06, 0.06, 0.26, sk, -0.04, 0, -0.26); box(hand, 0.3, 0.3, 2.4, lam(0x22222a), 0.02, 0.08, 1.4); }
// L20: the printed copy (bright) beside the damaged page under glass (faded)
const cmp = group(DSK, 0, 0, 3.5);
plane(cmp, 2.0, 1.6, lam({ map: PAGES, side: THREE.DoubleSide, emissive: 0x2a2418 }), -1.15, 0.02, 0, -PI / 2);
plane(cmp, 2.0, 1.6, lam({ map: PAGES_FADED, side: THREE.DoubleSide, emissive: 0x2a2418 }), 1.15, 0.02, 0, -PI / 2);
box(cmp, 2.1, 0.03, 1.7, glassM(), 1.15, 0.05, 0);
each((t) => {
  const l11 = t >= L(11) - 0.1 && t < L(12) - 0.1;
  big.visible = l11; big.position.set(-1.6, 0.03, 0.0);
  bar.visible = t >= at('bars') - 0.05; dots.forEach((d, i) => { d.visible = t >= at('dots') - 0.05 + i * 0.12; });
  steps.forEach((s, i) => { const t0 = at('climbing') + i * 0.45; s.material.opacity = t >= L(12) - 0.1 && t < L(13) ? 0.55 * smooth(t0, t0 + 0.25, t) : (t >= L(15) - 0.1 && t < L(16) ? 0.45 : 0); });
  const pt = t < L(12) ? smooth(L(10), L(10) + 0.8, t) : 1;
  hand.visible = (t >= L(10) - 0.1 && t < L(11) - 0.1) || (t >= L(15) - 0.1 && t < L(16));
  const lift = smooth(at('found', 2) - 0.2, at('found', 2) + 0.6, t) * (t >= L(15) - 0.1 ? 1 : 0);
  hand.position.set(lerp(-0.8, -1.6, pt), 0.12 + lift * 0.8, lerp(1.6, 0.4, pt) + lift * 0.6);
});

// ============================================================ SET 7: the temple under Venus (L13-L15). A generic stepped temple
const TMP = set({ sky: 'dusk', fog: [30, 170], ground: 'grass' });
const field = plane(TMP, 120, 120, lam({ map: T.grass, color: 0xffffff }), 0, 0.02, -20, -PI / 2, 0, 30, 30, 10, 10);
{ const st = lam({ map: T.stone, color: 0xd8ccb0 }); for (let i = 0; i < 6; i++) box(TMP, 14 - i * 2, 1.6, 14 - i * 2, st, 0, 0.8 + i * 1.6, -18);
  box(TMP, 2.6, 9.6, 3, lam({ map: T.stone, color: 0xc8bca0 }), 0, 4.8, -11.8, -0.6);   // the stair up the front
  box(TMP, 3.4, 2.6, 2.6, lam({ map: T.stone, color: 0xe0d4b8 }), 0, 10.9, -18); box(TMP, 1, 1.6, 0.1, lam(0x1a1410), 0, 10.4, -16.66); }
forest(TMP, scatter(60, -60, 60, -70, 0, [1.6, 3], (x, z) => Math.hypot(x, z + 18) > 14), 'palm');
const venus = ball(TMP, 1.3, new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false }), 0, 0, -150, 1);
const SEAS = [0x6f9a40, 0xa89a40, 0x8a6a3a, 0xd8dce0].map((c) => new THREE.Color(c));
const VPOS = (k) => V(lerp(-36, -27, k), lerp(0, 22, k), -70);
const halo = ball(TMP, 3.0, new THREE.MeshBasicMaterial({ color: 0xfff0c0, fog: false, transparent: true, opacity: 0.25 }), 0, 0, -150, 1);   // rising up the sky to the left of the temple
each((t) => {
  const l13 = t < L(14) - 0.1;
  if (l13) { const k = ((t - L(13)) / ((L(14) - L(13)) / 2)) % 1; venus.position.copy(VPOS(smooth(0, 0.7, k))); venus.visible = k < 0.82; }
  else { const k = ((t - L(14)) / ((E(14) + 0.3 - L(14)) / 5)) % 1; venus.position.copy(VPOS(smooth(0, 0.7, k))); venus.visible = k < 0.85; }
  const s = t >= L(14) ? lin(L(14), E(14) + 0.3, t) * 8 : 0, i = Math.floor(s) % 4, f = smooth(0, 1, s % 1);
  field.material.color.copy(SEAS[i]).lerp(SEAS[(i + 1) % 4], f);
  halo.position.copy(venus.position).add(V(0, 0, 1)); halo.visible = venus.visible;
});

// ============================================================ SET 8: the museum today (L22). The book in a lit case, visitors pass
const MUS = set({ sky: false, bg: 0x0e0c10, fog: [8, 30], ground: false, light: 0.8 });
plane(MUS, 30, 30, lam({ map: T.stone, color: 0x3a3a40 }), 0, 0, 0, -PI / 2, 0, 10, 10, 6, 6);
box(MUS, 30, 8, 0.4, lam({ map: T.plaster, color: 0x2a2a34 }), 0, 4, -4);
const vit = group(MUS, 0, 0, -1.2);
box(vit, 4.4, 0.9, 1.2, lam(0x1a1a20), 0, 0.45, 0);
box(vit, 4.5, 2.6, 1.3, lam({ color: 0xd8eef4, transparent: true, opacity: 0.16, emissive: 0x18242a }), 0, 2.2, 0);
const MF = [frame(vit, 0, 2.6, 0), frame(vit, 0, 1.75, 0, { faded: true })];
const spot = new THREE.PointLight(0xfff0d0, 3, 8, 1.2); spot.position.set(0, 4.2, 1.2); MUS.add(spot);
const vis = Array.from({ length: 4 }, (_, i) => { const p = person([{ coat: 0x3a4a5a }, { shirt: 0x8a5a4a }, { coat: 0x2a2a2a, hair: 0x8a8070 }, { shirt: 0x4a6a4a, longHair: true }][i]); MUS.add(p.g); return p; });
each((t) => {
  vis.forEach((p, i) => { const k = ((t - L(20)) * 0.16 + 0.3 + i * 0.12) % 1, dir = i % 2 ? 1 : -1; p.g.position.set(dir * lerp(-6, 6, k), 0, 1.8 + (i % 2) * 0.6); p.g.rotation.y = dir * PI / 2; walkPose(p, t + i * 0.3, true, 1.3); p.head.rotation.y = -dir * 0.7; });
});

// ============================================================ shots (cut on words)
// L00-L01: the cellar, the city
shot(0, CEL, [[0.9, 1.0, 2.6], [0, 1.0, -1.05]], [[0.5, 1.15, 1.9], [-0.1, 1.2, -1.05]], { ease: 'out' });                                  // water rising round the glazed book
shot(at('maya') - 0.1, CEL, [[-0.6, 1.5, 0.9], [-0.6, 1.4, -1.05]], [[-0.4, 1.45, 0.75], [-0.4, 1.4, -1.05]]);                            // close on the painted pages
shot(L(1), CITY, [[0, 10, 12], [0, 5, -14]], [[0, 12, 18], [0, 5, -16]], { ease: 'out' });                                                   // the city burning, pull back
// L02-L04: Maní
shot(L(2), PLZ, [[1.2, 1.6, 3.4], [0, 0.6, 0]], [[1.0, 1.5, 3.0], [0, 0.7, 0]]);                                                          // the bonfire of folded books
shot(L(3), PLZ, [[3.6, 3.0, 9.0], [-1.4, 1.6, -2]], [[2.8, 2.8, 8.0], [-1.4, 1.6, -2]]);                                                   // the church front, the friar, the fire
shot(MANI - 0.1, PLZ, [[-0.4, 1.8, 4.6], [-2.2, 1.3, 1.2]], [[-0.6, 1.75, 4.2], [-2.2, 1.3, 1.2]]);                                    // the friar by the fire
shot(L(4), PLZ, [[0.2, 1.4, 3.9], [-1.1, 0.9, 0.8]], [[0.1, 1.35, 3.5], [-1.1, 0.9, 0.8]]);                                                 // a book drops into the fire; he turns away
// L05-L06: the map
shot(L(5), M.set, [[0, 11.5, 0.0], [0, 0, 0.0]], [[0, 10.5, 0.0], [0, 0, 0.0]], { ease: 'out', up: 'map' });                                 // four pins
shot(at('vienna') - 0.2, M.set, [[2.0, 4.6, -2.6], [2.0, 0, -2.8]], [[2.1, 4.0, -2.8], [2.1, 0, -3.0]], { ease: 'out', up: 'map' });         // Vienna to Dresden
// L07-L09: the library
shot(at('dresden', 2) - 0.1, M.set, [[2.3, 3.4, -3.0], [2.3, 0, -3.2]], [[2.4, 3.0, -3.2], [2.4, 0, -3.3]], { ease: 'out', up: 'map' });   // the arrow lands on Dresden
shot(L(7), LIB, [[0.2, 2.0, 2.6], [0, 2.0, -4.2]], [[0.0, 2.1, 1.8], [0, 2.1, -4.2]]);                                                     // the frames on show, two visitors
shot(at('nobody') - 0.1, LIB, [[-1.2, 2.3, -1.2], [0.4, 2.2, -4.2]], [[-1.0, 2.3, -1.6], [0.4, 2.2, -4.2]]);                                   // close on the pages behind glass
shot(L(8), LIB, [[3.4, 2.0, 3.2], [1.4, 1.5, -1.4]], [[3.1, 1.95, 2.8], [1.4, 1.5, -1.4]]);                                                 // Förstemann by the camera
shot(PHOTO - 0.1, LIB, [[2.6, 2.0, 0.6], [0.6, 1.8, -3.6]], [[2.4, 2.0, 0.4], [0.4, 1.8, -3.6]]);                                          // the flash
shot(L(9), LIB, [[-1.2, 1.9, 1.2], [-3.0, 1.1, -1.0]], [[-1.4, 2.0, 1.0], [-3.0, 1.3, -1.0]]);                                              // the stack of copies grows
// L10-L12: the desk
shot(L(10), DSK, [[-0.6, 3.6, 2.2], [-0.6, 0, 0]], [[-0.8, 2.9, 1.6], [-0.8, 0, 0]], { ease: 'out' });                                      // the open book, his hand
shot(L(11), DSK, [[-1.6, 1.8, 0.9], [-1.6, 0, 0.0]], [[-1.6, 1.1, 0.55], [-1.6, 0, 0.0]], { ease: 'out' });                                  // dots, then a bar
shot(L(12), DSK, [[0, 5.2, 1.6], [0, 0, -0.1]], [[0, 4.6, 1.3], [0, 0, -0.1]]);                                                           // the steps light up
shot(at('hundred') - 0.1, DSK, [[1.6, 2.4, 1.6], [0.6, 0, -0.3]], [[1.2, 2.2, 1.2], [0.6, 0, -0.3]]);                                         // the same step, along the row
// L13-L14: the temple
shot(L(13), TMP, [[6, 3, 16], [-10, 12, -60]], [[5, 3.2, 14], [-12, 14, -60]]);                                                          // Venus rises by the temple
shot(at('back') - 0.1, TMP, [[-12, 3, 16], [-28, 9, -70]], [[-11, 3.2, 14], [-28, 10, -70]]);                                           // and back to the same place
shot(L(14), TMP, [[10, 4, 22], [-8, 9, -40]], [[8, 4.5, 19], [-8, 10, -40]]);                                                            // five risings, eight seasons
// L15: the desk again
shot(L(15), DSK, [[0, 2.6, 1.2], [0, 0, 0]], [[0, 5.4, 2.4], [0, 0, 0]], { ease: 'out' });                                                // the whole table glows, the hand lifts
// L16-L18: the bombing, the cellar again
shot(L(16), CITY, [[0, 6, 18], [0, 7, -14]], [[0, 6.5, 15], [0, 7.5, -14]]);                                                             // the city burning again
shot(at('water', 2) - 0.1, CEL, [[1.4, 1.1, 3.0], [0, 0.9, -1.05]], [[1.0, 1.0, 2.4], [0, 0.9, -1.05]]);                                    // the water climbs the frames
shot(L(17), CEL, [[-0.2, 1.75, 0.55], [-0.2, 1.7, -1.05]], [[-0.1, 1.75, 0.45], [-0.1, 1.7, -1.05]]);                                       // the paint swells onto the glass
shot(at('paint') - 0.1, CEL, [[0.8, 1.45, 0.9], [0.6, 1.5, -1.05]], [[0.75, 1.45, 0.8], [0.6, 1.5, -1.05]]);                                 // the colours swell
shot(L(18), CEL, [[1.6, 2.1, 1.3], [0, 1.75, -1.0]], [[1.4, 2.0, 1.1], [0, 1.75, -1.0]]);                                                  // paint on the glass, the pages pale
// L19-L21: the copies, the museum, the scholar
shot(L(19), DSK, [[0, 3.0, 4.9], [0, 0, 3.5]], [[0, 2.6, 4.6], [0, 0, 3.5]], { ease: 'out' });                                             // the bright copy beside the faded page
shot(L(20), MUS, [[0.6, 2.5, 6.0], [0, 2.4, -1.2]], [[0.3, 2.5, 5.0], [0, 2.4, -1.2]], { ease: 'out' });                                    // the book in its case, visitors pass
shot(at('only', 3) - 0.1, MUS, [[-1.6, 2.4, 2.6], [0.2, 2.2, -1.2]], [[-1.2, 2.35, 2.2], [0.2, 2.2, -1.2]]);                                  // close on the book in the case
shot(L(21), LIB, [[-1.4, 2.2, 2.4], [-3.0, 1.0, -0.6]], [[-1.6, 2.1, 2.0], [-3.0, 1.0, -0.6]], { ease: 'out' });                              // a scholar with the copies

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(2)); flash(L(5)); flash(L(7)); flash(L(13)); flash(L(15), { d: 0.12, o: 0.6 }); flash(L(16)); flash(L(19)); flash(L(20)); flash(L(21));
label('Dresden', at('dresden') + 0.1, L(1) - 0.1, { x: 0.1, y: 0.3 });
label('Diego de Landa', at('landa'), MANI - 0.15, { x: 0.1, y: 0.3 });
label('Maní, Yucatán', MANI, L(4) - 0.1, { x: 0.1, y: 0.3 });
label('Ernst Förstemann', at('ernst'), L(9) - 0.1, { x: 0.1, y: 0.3 });
label('584 days', at('eighty-four'), L(13) - 0.1, { x: 0.1, y: 0.3 });
label('dot = 1, bar = 5', at('dots'), L(12) - 0.1, { x: 0.1, y: 0.3 });
emph(['burned', 2], 'four', 'free', 'photographed', ['venus', 1], ['stuck', 1], ['copies', 3]);
