// "The Emperor's Missing Confession" (Ashoka, Kalinga, about 260 BC). Rock Edict XIII carves the war's toll and the king's
// remorse, but at Dhauli and Jaugada in Kalinga it was left out, and orders to the officials stand in its place.
// Sets: the carving rock (open and close), the court, the map table, the field after the war, the forest edge, the Dhauli rock
// (with its carved elephant), a Kalinga town, Prinsep's study. Every figure is generic; no bodies, no blood, no flags with emblems.
// The orange rows on the rocks are a picture device for "the remorse edict" (they are never shown as a real blank patch).
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, V, lam, basic, T, uvs, box, plane, cyl, ball, prism, group,
  each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, hut, fort, tent, table, notice, spear, shield, fire,
  smokeColumn, crowd, mapTable, shot, flash, label, year, emph } = window.LP;

const L = (i) => lineStart(i);
const REMORSE = at('remorse'), MISSING = at('missing'), PUNISH = at('punish'), NOTICED = at('missing', 2);

// ------------------------------------------------------------ outfits (plain colours, no badges)
const ASHOKA = { ...OUTFIT.ruler, skin: SKIN.tan, robe: 0x6a2a7a, cape: 0xc88a2a, beard: false, hair: 0x1a1410 };
const MSOLDIER = { shirt: 0xe8dcc0, trousers: 0xd8ccb0, belt: 0x8a2a24, hat: 'turban', hatM: 0xe8e2d0, skin: SKIN.brown, hair: 0x1a1410, beard: true };
const OFFICIAL = { robe: 0xe8e0c8, trousers: 0xe8e0c8, belt: 0xc8a040, hat: 'turban', hatM: 0xc8902a, skin: SKIN.tan, hair: 0x1a1410, beard: true };
const VILLAGER = { shirt: 0xc8a878, trousers: 0x8a6a4a, belt: 0x4a3220, skin: SKIN.brown, hair: 0x1a1410 };
const FOLK = { shirt: 0x7a5a34, trousers: 0x5a4028, skin: SKIN.dark, hair: 0x140c08, longHair: true };
const CARVER = { shirt: 0xb8a07a, trousers: 0x6a5a44, belt: 0x3a2a1e, hat: 'headcloth', hatM: 0xd8ccb0, skin: SKIN.brown, hair: 0x1a1410 };
const SCHOLAR = { coat: 0x1e2230, trousers: 0x4a4a52, button: 0x8a8a8a, hair: 0x6a4a2a, skin: SKIN.light };

// ------------------------------------------------------------ an inscribed rock: a rounded boulder with a cut face of scribble rows
// rows appear one by one from t0 to t1 (t0 < 0: already cut). orange: the indices of rows drawn in the remorse colour
const ink = lam({ color: 0x3e3630, emissive: 0x0a0806 }), glow = lam({ color: 0xf0902a, emissive: 0x6a3008 });
const rockM = lam({ color: 0x9a9284 }), faceM = lam({ color: 0xc4baa6, emissive: 0x141210 });
function inscribed(S, x, y, z, { w = 4.6, h = 2.6, cols = 1, rows = 10, t0 = null, t1 = 0, orange = [], k = 1.5, base = ink } = {}) {
  const g = group(S, x, y, z);
  const r = ball(g, 1, rockM, 0, -0.15, -h * 0.62, 1); r.scale.set(w * 0.85, h * 0.95, h * 0.62);
  plane(g, w, h, faceM, 0, 0, 0.02);
  const R = [], cw = (w - 0.5) / cols;
  for (let c = 0; c < cols; c++) for (let i = 0; i < rows; i++) {
    const y0 = h / 2 - 0.3 - i * (h - 0.6) / (rows - 1), segs = [];
    for (let xx = 0; xx < cw - 0.15; xx += 0.1 + rnd() * 0.1) if (rnd() > 0.15) segs.push(box(g, 0.05 + rnd() * 0.07, 0.05, 0.02, base, -w / 2 + 0.25 + c * cw + xx + 0.05, y0 + (rnd() - .5) * 0.02, 0.035));
    R.push({ segs, base, glow: orange.includes(c * rows + i) });
  }
  return { g, R, show(t, glowOn = false) {
    R.forEach((row, i) => { const v = t0 === null || t >= lerp(t0, t1, i / R.length); row.segs.forEach((sg) => { sg.visible = v; sg.material = row.glow && glowOn ? glow : row.base; }); });
  } };
}

// ============================================================ SET ROCK: the carving rock at dusk (L00, L05, L06, L20)
const ROCK = set({ sky: 'dusk', fog: [20, 120], ground: 'dirt' });
hills(ROCK, { z: -90, colors: [0x6a5a5a, 0x7a6a62, 0x5e5458] });
forest(ROCK, scatter(26, -50, 50, -60, -22, [1.6, 2.8]), 'palm');
forest(ROCK, scatter(10, -30, 30, -20, -8, [1.2, 2.0]), 'oak');
const RK = inscribed(ROCK, 0, 1.75, -0.6, { w: 3.4, h: 2.3, rows: 9, t0: -0.3, t1: at('dead', 1, true), orange: [5, 6, 7] });
const carver = person(CARVER); ROCK.add(carver.g); carver.g.position.set(0.95, 0, 0.35); carver.g.rotation.y = PI + 0.35;
const hammer = group(carver.hands[1]); cyl(hammer, 0.03, 0.03, 0.4, 5, lam(0x6a4a2c), 0, -0.1, 0); box(hammer, 0.16, 0.1, 0.1, lam(0x5a5a5a), 0, -0.3, 0);
const chisel = group(carver.hands[0]); cyl(chisel, 0.02, 0.025, 0.3, 5, lam(0x8a8a8a), 0, -0.12, 0.05, 0.9);
const ashokaR = person(ASHOKA); ROCK.add(ashokaR.g); ashokaR.g.position.set(-0.95, 0, 1.0); ashokaR.g.rotation.y = 0.9;
const chips = Array.from({ length: 8 }, () => ({ m: box(ROCK, 0.06, 0.06, 0.06, lam(0xd0c8b8)), a: rnd() * PI, v: 0.6 + rnd() * 0.6 }));
// the pillar with a plain stone wheel (for the last line; never India's flag itself)
const pillar = group(ROCK, -3.4, 0, -1.2);
{ const sm = lam({ map: T.sandstone, color: 0xd8c8a8 }); cyl(pillar, 0.32, 0.38, 5.2, 10, sm, 0, 2.6, 0); cyl(pillar, 0.55, 0.42, 0.45, 10, sm, 0, 5.4, 0);
  const wh = group(pillar, 0, 6.35, 0), wm = lam({ color: 0x8a7a62, emissive: 0x141008 });
  wh.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 4, 16), wm));
  for (let i = 0; i < 12; i++) box(wh, 0.04, 1.2, 0.05, wm, 0, 0, 0, 0, 0, i * PI / 12);
  cyl(wh, 0.1, 0.1, 0.12, 8, wm, 0, 0, 0, PI / 2); pillar.wheel = wh; }
each((t) => {
  const strike = (t * 1.6) % 1, down = strike < 0.25, cutting = t < at('dead', 1, true) + 0.4 || (t >= L(5) && t < L(7));
  carver.g.visible = t < L(20);
  for (const l of carver.legs) l.rotation.x = -1.2;
  carver.g.position.y = -0.45;
  carver.arms[1].rotation.x = cutting ? (down ? lerp(-2.6, -1.4, strike / 0.25) : lerp(-1.4, -2.6, (strike - 0.25) / 0.75)) : -0.6;
  carver.arms[0].rotation.x = -1.35;
  const hit = cutting && strike < 0.3;
  chips.forEach((c, i) => { const k = strike / 0.3; c.m.visible = hit; c.m.position.set(0.72 + Math.cos(c.a) * 0.5 * k, 1.55 + c.v * 0.6 * k * (1 - k) * 2, -0.45 + Math.sin(c.a) * 0.3 * k); });
  // Ashoka: watches; lowers his head on "remorse"
  const bow = smooth(REMORSE - 0.15, REMORSE + 0.6, t) * (t < L(20) ? 1 : 0);
  ashokaR.head.rotation.x = 0.45 * bow; ashokaR.arms[0].rotation.x = ashokaR.arms[1].rotation.x = -0.2 * bow;
  RK.show(t, t >= REMORSE - 0.1 && t < L(7));
  pillar.wheel.rotation.z = 0.05 * Math.sin(t * 0.7);
});

// ============================================================ SET COURT: Ashoka on his dais (L01, L08)
const COURT = set({ sky: 'day', fog: [24, 120], ground: 'dirt' });
{ const sm = lam({ map: T.sandstone, color: 0xe0c898 });
  box(COURT, 7, 0.7, 4, sm, 0, 0.35, -2.5); box(COURT, 2.2, 0.35, 1, sm, 0, 0.17, -0.1);
  for (const [x, z] of [[-3, -4.2], [3, -4.2], [-3, -0.8], [3, -0.8]]) cyl(COURT, 0.18, 0.2, 3.6, 8, lam(0xa8743a), x, 2.5, z);
  box(COURT, 7, 0.3, 4, lam(0xb03a2a), 0, 4.35, -2.5); box(COURT, 7.2, 0.2, 0.1, lam(0xd8a83a), 0, 4.1, -0.45);
  box(COURT, 1.6, 1.2, 0.8, lam(0x8a3a2a), 0, 1.3, -3.8);   // the seat
  for (let i = 0; i < 6; i++) house(COURT, -16 + i * 6.4, -14 - (i % 2) * 3, { w: 4, d: 4, h: 3.5 + (i % 3), wall: 'sandstone', roof: 'flat' });
  hills(COURT, { z: -100, colors: [0x8a8a62, 0x9a9a70] }); forest(COURT, scatter(18, -50, 50, -40, -20, [1.6, 2.6]), 'palm'); }
const ashokaC = person(ASHOKA); COURT.add(ashokaC.g); ashokaC.g.position.set(0, 0.7, -3.0);
const guardsC = [-1, 1].map((s) => { const p = person(MSOLDIER); COURT.add(p.g); p.g.position.set(s * 1.8, 0.7, -3.2); spear(p.hands[1]); return p; });
const ranks = Array.from({ length: 8 }, (_, i) => { const p = person(MSOLDIER); COURT.add(p.g); p.g.position.set((i % 4 - 1.5) * 1.3, 0, 1.6 + Math.floor(i / 4) * 1.3); p.g.rotation.y = PI; spear(p.hands[1]); return p; });
each((t) => { ashokaC.arms[1].rotation.x = -1.5 * smooth(at('best') - 0.2, at('best') + 0.4, t); ranks.forEach((p, i) => { p.head.rotation.x = 0.1 * Math.sin(t + i); }); });

// ============================================================ SET MAP: India on the desk (L01-L02, L07, L13)
const M = mapTable({ w: 6.4, h: 10.4 });
const INDIA = [[-2.9, -4.6], [-1.5, -4.95], [0.2, -4.45], [1.4, -4.05], [2.9, -3.9], [3.0, -2.6], [2.0, -2.2], [1.6, -1.3], [1.25, -0.2], [0.6, 0.8], [0.25, 2.0], [-0.15, 3.2], [-0.45, 4.4], [-0.8, 4.65], [-1.15, 3.6], [-1.55, 2.0], [-1.95, 0.6], [-2.15, -0.6], [-2.95, -1.35], [-3.1, -2.6]];
M.land(INDIA);
const REALM = M.region([[-2.75, -4.45], [0.2, -4.3], [2.75, -3.75], [2.85, -2.7], [1.9, -2.25], [1.55, -1.6], [0.55, -1.75], [0.25, -0.1], [0.75, 0.45], [0.35, 1.6], [-0.3, 2.4], [-1.35, 2.2], [-1.8, 0.6], [-2.0, -0.6], [-2.8, -1.45], [-2.95, -2.6]], 0xc8a040);
const KAL = M.region([[0.62, -1.68], [1.55, -1.5], [1.3, -0.45], [0.95, 0.3], [0.36, -0.05], [0.42, -0.95]], 0xc87a3a);
const capital = M.pin(0.9, -3.05, { color: 0xd8a83a, t0: at('maurya') });
M.line([[0.9, -2.95], [0.95, -2.2], [0.9, -1.0]], { t0: at('army'), t1: at('conquered') + 0.3, color: 0xd23a2e, dashed: false, width: 0.045, arrow: true, until: L(3) });
const edgePins = [[-2.45, -3.85, 'rocks'], [-1.55, -3.45, 'rocks'], [-1.85, -0.95, 'edges'], [0.15, 1.75, 'edges']].map(([x, z, w], i) => M.pin(x, z, { color: 0xd23a2e, t0: at(w) + (i % 2) * 0.3, s: 1.6 }));
const kalPins = [[1.0, -0.85], [0.75, -0.2]].map(([x, z], i) => M.pin(x, z, { color: 0xe8e8e8, t0: at('great') + i * 0.35, s: 1.0 }));
M.tint(REALM, [[-1, 0xc8a040]]);
M.tint(KAL, [[-1, 0x5c9a40], [at('conquered') + 0.2, 0xc8a040]]);

// ============================================================ SET FIELD: Kalinga after the war, grey sky (L03, L04)
const FIELD = set({ sky: 'grey', fog: [16, 90], ground: 'dirt' });
hills(FIELD, { z: -80, colors: [0x6a7064, 0x767c70] }); forest(FIELD, scatter(30, -60, 60, -55, -25, [1.4, 2.4]), 'palm', 0x4a6a3a);
for (const [x, z] of [[-9, -10], [-5, -12], [-1, -11], [4, -12], [8, -10]]) hut(FIELD, x, z);   // homes left behind (no fire: not in the sources)
const dropped = group(FIELD);
for (let i = 0; i < 22; i++) { const x = (rnd() - .5) * 18, z = -6 + rnd() * 12; if (rnd() > 0.45) { const s = spear(group(dropped, x, 0.04, z, rnd() * PI)); s.rotation.z = PI / 2; } else { const sh = shield(group(dropped, x, 0.05, z, rnd() * PI), [0x8a5a2a, 0x6a4a2a, 0xa8743a][i % 3]); sh.rotation.x = PI / 2; } }
const captives = Array.from({ length: 12 }, (_, i) => { const p = person({ ...VILLAGER, shirt: [0xc8a878, 0xa86a4a, 0xd8ccb0, 0x8a7a5a][i % 4], longHair: i % 3 === 0 }); FIELD.add(p.g); return p; });
const escorts = Array.from({ length: 4 }, () => { const p = person(MSOLDIER); FIELD.add(p.g); spear(p.hands[1]); return p; });
each((t) => {
  const k = t - L(3) + 1.5, on = t < L(4) + 0.05;
  captives.forEach((p, i) => { p.g.visible = on; p.g.position.set(-6 + i * 1.15 + k * 0.9, 0, 1.2 + Math.sin(i * 1.7) * 0.25); p.g.rotation.y = PI / 2; p.head.rotation.x = 0.35; walkPose(p, t + i * 0.21, true, 1.2); });
  escorts.forEach((p, i) => { p.g.visible = on; p.g.position.set(-5 + i * 4.2 + k * 0.9, 0, 2.6); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.3, true, 1.2); });
});

// ============================================================ SET FOREST: the forest peoples hear the warning (L09-L11)
const FOREST = set({ sky: 'day', fog: [18, 90], ground: 'grass' });
forest(FOREST, scatter(140, -40, 40, -40, -5.5, [1.5, 3.0]), 'oak', 0x3a6a2a); forest(FOREST, scatter(60, -40, 40, -40, -7, [2, 3.4]), 'fir', 0x2a4a26);
hut(FOREST, -4.2, -4.6, { r: 1.1 }); hut(FOREST, 3.8, -5.0, { r: 1.2 });
const folk = Array.from({ length: 7 }, (_, i) => { const p = person({ ...FOLK, longHair: i % 2 === 0, shirt: [0x7a5a34, 0x6a4a2a, 0x8a6a3a][i % 3] }); FOREST.add(p.g); p.g.position.set((i - 3) * 0.95, 0, -3.1 + (i % 2) * 0.5); return p; });
const officer = person(OFFICIAL); FOREST.add(officer.g); officer.g.position.set(0.3, 0, 1.4); officer.g.rotation.y = PI;
const scr = group(officer.g, 0, 1.12, 0.38); plane(scr, 0.62, 0.42, lam({ map: T.notice, side: THREE.DoubleSide, emissive: 0x2a2418 }), 0, 0, 0, -0.4);
for (const s of [-1, 1]) cyl(scr, 0.035, 0.035, 0.5, 6, lam(0x8a6a44), s * 0.32, 0, 0, 0, 0, 0);
const fsold = [-1, 0, 1].map((s) => { const p = person(MSOLDIER); FOREST.add(p.g); spear(p.hands[1]); p.x0 = s * 1.4 + 0.3; return p; });   // soldiers stand back at z 4.2
each((t) => {
  const open = smooth(L(9) - 0.1, L(9) + 0.5, t); scr.scale.set(lerp(0.1, 1, open), 1, 1);
  officer.arms[0].rotation.set(-1.3, 0, 0.35); officer.arms[1].rotation.set(-1.3, 0, -0.35);
  fsold.forEach((p, i) => { p.g.position.set(p.x0, 0, 4.2); p.g.rotation.y = PI; walkPose(p, t, false); });
  folk.forEach((p, i) => { p.head.rotation.x = 0.1 * Math.sin(t * 0.8 + i); p.g.rotation.y = 0.1 * Math.sin(i * 2.3); p.arms[0].rotation.x = p.arms[1].rotation.x = 0; });
});

// ============================================================ SET DHAULI: the rock on the hill above the river, in Kalinga (L12-L13, L16-L17, L19)
const DH = set({ sky: 'day', fog: [30, 140], ground: 'grass' });
plane(DH, 300, 9, lam({ map: T.water, color: 0xb8c8cc }), 0, 0.03, 12, -PI / 2, 0, 60, 2, 30, 2);
cyl(DH, 4, 11, 3.2, 9, lam({ map: T.grass, color: 0xb8c890 }), 0, 1.6, -5);
hills(DH, { z: -95, colors: [0x7a8a6a, 0x6e806a] }); forest(DH, [...scatter(40, -50, 50, -40, -14, [1.4, 2.6]), ...scatter(14, -40, 40, 20, 40, [1.4, 2.4])], 'palm');
forest(DH, scatter(10, -3.8, 3.8, -8.5, -6.5, [0.8, 1.2], () => true, 3.2), 'oak');
const DR = inscribed(DH, 0, 4.7, -2.2, { w: 5.2, h: 2.8, cols: 3, rows: 8, orange: [10, 11, 12, 13] });
{ const special = lam({ color: 0x2a4a7a, emissive: 0x0a1020 }); [...DR.R.slice(0, 8), ...DR.R.slice(21, 24)].forEach((row) => { row.base = special; }); }   // left column: the special edicts, another tone
const shelter = group(DH, 0, 3.2, -2.0);   // today: the ASI roof and glass window (last line only)
{ const cm = lam(0xb8b4aa); for (const [x, z] of [[-3.1, -1.6], [3.1, -1.6], [-3.1, 1.2], [3.1, 1.2]]) box(shelter, 0.28, 3.9, 0.28, cm, x, 1.95, z);
  box(shelter, 7, 0.3, 3.6, cm, 0, 4.0, -0.2); plane(shelter, 5.8, 3.1, lam({ color: 0xbfe0ea, transparent: true, opacity: 0.22, depthWrite: false }), 0, 1.6, 0.75); }
{ const em = lam({ color: 0xb4aa98 }), el = group(DH, 0.4, 6.1, -2.5);   // the carved forepart of an elephant above the edicts, in profile
  box(el, 1.6, 1.0, 1.0, em, -0.3, 0.55, 0); box(el, 0.8, 0.8, 0.8, em, 0.75, 0.85, 0);
  box(el, 0.22, 0.55, 0.22, em, 1.2, 0.5, 0, 0, 0, 0.25); box(el, 0.2, 0.5, 0.2, em, 1.3, 0.05, 0, 0, 0, -0.15);
  box(el, 0.12, 0.75, 0.6, em, 0.45, 0.9, 0.45, 0, 0.3, 0); box(el, 0.12, 0.75, 0.6, em, 0.45, 0.9, -0.45, 0, -0.3, 0);
  for (const zz of [-0.3, 0.3]) box(el, 0.3, 0.6, 0.3, em, 0.35, -0.2, zz);
  box(el, 0.04, 0.06, 0.04, ink, 1.05, 1.0, 0.41); }
const viewers = group(DH); crowd(viewers, VILLAGER, { rows: 2, cols: 7, x: 0, z: 0, face: PI, t0: -1, y: 3.2 }); viewers.position.set(0, 0, 0.4);
each((t) => {
  // the remorse rows show as an orange ghost, then go on "missing"; a short flicker on "gap" (picture device)
  const ghostOn = t >= MISSING - 1.4 && (t < MISSING - 0.3 || (t < MISSING + 0.2 && Math.floor(t * 10) % 2));   // flickers out on "missing"
  DR.show(t, ghostOn);
  shelter.visible = t >= L(21) - 0.05;
  viewers.visible = t >= L(16) - 0.05 && t < L(17);
});

// ============================================================ SET TOWN: a Kalinga town; the officials and the prison (L14-L15)
const TOWN = set({ sky: 'day', fog: [24, 110], ground: 'dirt' });
for (let i = 0; i < 10; i++) house(TOWN, -18 + (i % 5) * 7.5 + rnd(), -10 - Math.floor(i / 5) * 7, { w: 3.6, d: 3, h: 2.6 + rnd(), wall: 'plaster', roof: i % 2 ? 'thatch' : 'flat' });
hills(TOWN, { z: -90 }); forest(TOWN, scatter(16, -50, 50, -40, -22, [1.6, 2.6]), 'palm');
for (const [x, z] of [[-2.2, -2.6], [2.2, -2.6], [-2.2, 0.2], [2.2, 0.2]]) cyl(TOWN, 0.1, 0.12, 2.8, 6, lam(0x7a5a34), x, 1.4, z);
box(TOWN, 4.8, 0.15, 3.2, lam({ map: T.canvas, color: 0xd8b878 }), 0, 2.85, -1.2);
table(TOWN, 0, -1.6, 1.8, 0.9); notice(TOWN, 0, 0.84, -1.6, 0.5, 0.36).rotation.x = -PI / 2;
const judge = person(OFFICIAL); TOWN.add(judge.g); judge.g.position.set(0, 0, -2.4);
const queue = [0, 1, 2].map((i) => { const p = person({ ...VILLAGER, shirt: [0xa86a4a, 0xd8ccb0, 0x8a7a5a][i] }); TOWN.add(p.g); p.g.position.set(-0.4 + i * 0.5, 0, 0.4 + i * 1.0); p.g.rotation.y = PI; return p; });
fort(TOWN, 7.5, -4.5, { w: 5, d: 4.5, h: 2.2, palisade: true });
const prisoner = person({ ...VILLAGER, shirt: 0x9a8a6a }); TOWN.add(prisoner.g);
const jailer = person(MSOLDIER); TOWN.add(jailer.g); spear(jailer.hands[1]);
each((t) => {
  judge.arms[1].rotation.x = -0.9 + 0.2 * Math.sin(t * 3); judge.head.rotation.x = 0.25;
  const k = lin(L(15) - 0.3, lineEnd(15), t);
  prisoner.g.position.set(7.5 + 0.2, 0, lerp(-3.4, 0.6, k)); prisoner.g.rotation.y = 0; prisoner.head.rotation.x = 0.35; walkPose(prisoner, t, k > 0 && k < 1, 1.3);
  prisoner.arms[0].rotation.set(-0.5, 0, 0.4); prisoner.arms[1].rotation.set(-0.5, 0, -0.4);   // hands held together in front
  jailer.g.position.set(7.5 - 0.8, 0, lerp(-4.2, -0.2, k)); jailer.g.rotation.y = 0; walkPose(jailer, t + 0.3, k > 0 && k < 1, 1.3);
});

// ============================================================ SET STUDY: Prinsep's desk at night (L18-L19)
const STUDY = set({ sky: false, bg: 0x140e0a, fog: [6, 22], ground: false, light: 0.75 });
plane(STUDY, 12, 12, lam({ map: T.plank, color: 0x7a5a42 }), 0, 0, 0, -PI / 2, 0, 4, 4);
box(STUDY, 12, 5, 0.3, lam({ map: T.plaster, color: 0x8a7a68 }), 0, 2.5, -2.6);
box(STUDY, 1.0, 1.3, 0.1, lam({ color: 0x1e2a50, emissive: 0x101830 }), 2.4, 2.6, -2.43);
box(STUDY, 2.2, 3.4, 0.6, lam({ map: T.plank, color: 0x5a3e2a }), -3.0, 1.7, -2.2);
for (let i = 0; i < 4; i++) box(STUDY, 2.0, 0.25, 0.4, lam([0x8a2a2a, 0x2a4a6a, 0x6a5a2a, 0x3a5a3a][i]), -3.0, 0.7 + i * 0.8, -2.0);
const wallCopy = plane(STUDY, 1.6, 1.1, lam({ map: T.notice, emissive: 0x2a2418 }), 0.2, 2.6, -2.43);
table(STUDY, 0, -0.8, 2.0, 1.0);
const papers = [[-0.45, -0.75, 0.2], [0.35, -0.85, -0.15], [0.05, -0.6, 0.05]].map(([x, z, r]) => { const m = notice(STUDY, x, 0.83 + rnd() * 0.01, z, 0.5, 0.68); m.rotation.set(-PI / 2, 0, r); return m; });
const lamp = group(STUDY, 0.85, 0.82, -1.05); cyl(lamp, 0.1, 0.13, 0.12, 8, lam(0xc89a3a), 0, 0.06, 0); fire(lamp, 0, 0.12, 0, 0.22);
const lampLight = new THREE.PointLight(0xffb060, 3, 7); lampLight.position.set(0.85, 1.3, -0.9); STUDY.add(lampLight);
const prinsep = person(SCHOLAR); STUDY.add(prinsep.g); prinsep.g.position.set(0, 0, 0.05); prinsep.g.rotation.y = PI;
box(STUDY, 0.6, 0.08, 0.6, lam(0x5a3e2a), 0, 0.5, 0.15); box(STUDY, 0.6, 0.9, 0.08, lam(0x5a3e2a), 0, 0.95, 0.45);
each((t) => {
  prinsep.g.position.y = -0.36; for (const l of prinsep.legs) l.rotation.x = -1.5;
  const stop = smooth(NOTICED - 0.1, NOTICED + 0.3, t), slide = t < NOTICED ? 0.18 * Math.sin(t * 1.4) : 0.18 * Math.sin(NOTICED * 1.4);
  prinsep.arms[1].rotation.set(-1.05, slide, -0.1); prinsep.arms[0].rotation.set(-0.9, 0, 0.15);
  prinsep.head.rotation.x = lerp(0.55, 0.05, smooth(NOTICED + 0.1, NOTICED + 0.6, t));
});

// ============================================================ shots (all word anchors)
shot(0, ROCK, [[0.2, 1.8, 6.4], [0.0, 1.6, -0.4]], [[0.15, 1.75, 5.6], [0.0, 1.6, -0.4]]);                                         // the chisel strikes; Ashoka watches
shot(at('count') - 0.1, ROCK, [[1.4, 1.8, 2.4], [0.4, 1.7, -0.6]], [[1.2, 1.8, 2.0], [0.4, 1.7, -0.6]], { ease: 'out' });           // the rows spread across the face
shot(L(1), COURT, [[0.4, 2.1, 1.0], [0, 1.9, -3.0]], [[0.25, 2.05, 0.2], [0, 1.95, -3.0]], { ease: 'out' });                       // Ashoka on the dais
shot(at('maurya') - 0.1, M.set, [[0, 8.6, 0.0], [0, 0, 0.0]], [[0, 7.6, -0.3], [0, 0, -0.3]], { ease: 'out', up: 'map' });          // his empire on the map
shot(L(2), M.set, [[0.6, 4.6, -1.7], [0.7, 0, -1.7]], [[0.8, 3.9, -1.2], [0.85, 0, -1.2]], { ease: 'out', up: 'map' });             // the arrow to Kalinga
shot(at('kalinga') + 0.2, M.set, [[1.0, 3.2, -0.5], [0.95, 0, -0.6]], [[1.0, 2.7, -0.4], [0.95, 0, -0.6]], { ease: 'out', up: 'map' });     // Kalinga turns the empire's colour
shot(L(3), FIELD, [[3.6, 1.0, 5.2], [-1.0, 1.2, 1.2]], [[2.8, 1.0, 5.0], [-1.5, 1.2, 1.2]]);                                     // the line of captives
shot(at('carried') - 0.1, FIELD, [[-6.5, 2.4, 6.0], [2.0, 1.0, 1.0]], [[-6.0, 2.6, 6.6], [3.0, 1.0, 0.8]]);                       // walking away
shot(L(4), FIELD, [[0.5, 1.4, 6.5], [0, 0.4, -2]], [[0.3, 1.3, 5.2], [0, 0.4, -3]]);                                             // the empty field: dropped spears, smoke
shot(at('many') - 0.1, FIELD, [[0, 7.5, 12], [0, 1, -6]], [[0, 8.5, 14], [0, 1.5, -8]], { ease: 'out' });                          // wide: the burning villages
shot(L(5), ROCK, [[-0.3, 1.9, 3.6], [-0.6, 1.6, 0.0]], [[-0.4, 1.85, 3.1], [-0.6, 1.6, 0.0]]);                                   // Ashoka by the rock; he bows his head
shot(L(6), ROCK, [[1.0, 1.7, 2.4], [0.3, 1.5, -0.6]], [[0.85, 1.65, 2.0], [0.3, 1.5, -0.6]], { ease: 'out' });                    // close: the orange rows, the chips
shot(L(7), M.set, [[-0.4, 12.5, -1.0], [-0.4, 0, -1.0]], [[-0.4, 11.8, -1.0], [-0.4, 0, -1.0]], { ease: 'out', up: 'map' });          // pins at the edges of the empire
shot(L(8), COURT, [[4.6, 2.3, 5.4], [0, 1.2, -1.0]], [[3.9, 2.2, 4.8], [0, 1.2, -1.0]]);                                         // the soldiers lay down their spears
shot(L(9), FOREST, [[-0.7, 2.0, 3.4], [0.6, 1.2, -2.5]], [[-0.6, 1.95, 3.0], [0.6, 1.2, -2.5]]);                                     // an officer unrolls a scroll
shot(L(10), FOREST, [[0.4, 1.5, 0.2], [0, 1.45, -3.0]], [[0.3, 1.5, -0.4], [0, 1.45, -3.0]]);                                     // the forest people listen
shot(PUNISH - 0.1, FOREST, [[5.0, 1.8, 0.6], [0.3, 1.3, 2.8]], [[4.6, 1.8, 0.8], [0.3, 1.3, 2.8]]);                          // the soldiers stand behind the officer
shot(L(11), FOREST, [[1.2, 1.65, -0.4], [-0.4, 1.45, -3.0]], [[1.0, 1.6, -0.8], [-0.4, 1.45, -3.0]], { ease: 'out' });                 // heads go down
shot(L(12), DH, [[3.8, 4.6, 10], [0, 4.8, -2.5]], [[3.0, 4.7, 8.0], [0, 4.9, -2.5]], { ease: 'out' });                                      // the rock above the river, in Kalinga
shot(MISSING - 1.2, DH, [[0.5, 5.0, 3.6], [0, 4.8, -2.2]], [[0.3, 4.95, 2.9], [0, 4.8, -2.2]], { ease: 'out' });                  // the orange rows fade out of the face
shot(L(13), M.set, [[0.6, 6.4, -0.8], [0.6, 0, -0.8]], [[0.6, 5.8, -0.7], [0.6, 0, -0.7]], { ease: 'out', up: 'map' });         // two pins in Kalinga
shot(at('left') - 0.1, DH, [[-1.6, 4.3, 3.2], [0, 4.8, -2.2]], [[-1.2, 4.4, 2.6], [0, 4.8, -2.2]]);                               // the face, the elephant above
shot(L(14), TOWN, [[2.0, 2.0, 3.4], [0, 1.2, -1.8]], [[1.6, 1.9, 2.8], [0, 1.2, -1.8]]);                                         // an official at his table
shot(at('officials') - 0.1, TOWN, [[-2.6, 1.6, 2.6], [0.2, 1.3, -1.6]], [[-2.3, 1.6, 2.2], [0.2, 1.3, -1.6]]);                    // the people queue before him
shot(L(15), TOWN, [[4.2, 1.7, 3.6], [7.6, 1.1, -1.6]], [[4.6, 1.7, 3.8], [7.7, 1.1, -0.4]]);                                       // a prisoner is led out
shot(at('jailed') + 0.6, TOWN, [[0.6, 1.75, -0.2], [0, 1.85, -2.4]], [[0.45, 1.75, -0.6], [0, 1.85, -2.4]], { ease: 'out' });      // the official's face
shot(L(16), DH, [[1.5, 6.6, 8.5], [0, 4.8, -2.2]], [[1.2, 6.3, 7.4], [0, 4.8, -2.2]], { ease: 'out' });                               // people below the rock
shot(L(17), STUDY, [[1.6, 1.9, 2.4], [0, 1.1, -0.6]], [[1.3, 1.8, 1.9], [0, 1.1, -0.7]]);                                         // Prinsep at his desk, 1837
shot(at('script') - 0.1, STUDY, [[0.1, 2.3, 0.5], [0, 0.8, -0.8]], [[0.05, 2.0, 0.2], [0, 0.8, -0.8]], { ease: 'out' });           // the paper copies
shot(L(18), STUDY, [[-1.2, 1.7, 0.9], [0.1, 1.0, -0.8]], [[-1.0, 1.65, 0.6], [0.1, 1.0, -0.8]]);                                   // his hand moves along the copy
shot(NOTICED - 0.6, STUDY, [[0.0, 1.55, -1.5], [0, 1.45, 0.05]], [[0.0, 1.55, -1.35], [0, 1.5, 0.05]], { ease: 'out' });           // he looks up
shot(L(19), DH, [[-5, 5.6, 10], [-1.2, 4.7, -2.2]], [[-1.6, 4.9, 2.6], [-1.6, 4.7, -2.2]], { ease: 'inout' });                                                   // wide: the hill and the river
shot(L(20), ROCK, [[-3.2, 6.3, 0.6], [-3.4, 6.3, -1.2]], [[-0.6, 3.6, 7.5], [-1.6, 2.6, -1.0]], { ease: 'inout' });                  // the stone wheel; pull back to the rock at dusk
shot(L(21), DH, [[6.0, 6.2, 12.5], [0, 5.0, -2.2]], [[4.6, 5.8, 10.0], [0, 5.0, -2.2]], { ease: 'out' });
shot(at('confession', 2) - 0.1, DH, [[0.4, 5.0, 3.4], [0, 4.75, -2.2]], [[0.25, 4.95, 2.8], [0, 4.75, -2.2]], { ease: 'out' });                           // today: the Dhauli rock under its roof and glass

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(3)); flash(L(5)); flash(L(9)); flash(L(12)); flash(L(14)); flash(L(17)); flash(L(20)); flash(L(21));
year('about 260 BC', at('two-sixty'), at('two-sixty') + 3);
label('Ashoka', at('ashoka'), at('maurya') - 0.15, { x: 0.1, y: 0.2 });
label('Maurya empire', at('maurya'), L(2) - 0.1, { x: 0.1, y: 0.2 });
label('Kalinga', at('kalinga'), L(3) - 0.1, { x: 0.1, y: 0.2 });
label('Rock Edict XIII', at('carving'), L(6) - 0.1, { x: 0.1, y: 0.2 });
label('Dhauli, Kalinga', L(12) + 0.3, MISSING - 0.2, { x: 0.1, y: 0.2 });
label('Dhauli and Jaugada', at('great'), at('left') - 0.15, { x: 0.1, y: 0.2 });
label('James Prinsep', at('prinsep'), at('script') + 1.2, { x: 0.1, y: 0.2 });
label('Dhauli today', L(21) + 0.2, L(21) + 2.4, { x: 0.1, y: 0.2 });
emph(['dead', 1], ['remorse', 1], 'warning', 'punish', ['missing', 1], 'jailed', 'children', 'flag');
