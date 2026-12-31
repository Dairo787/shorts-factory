// "The News Reached Sparta" (371-369 BC; Xenophon, Hellenica 6.4; Plutarch, Agesilaus 28-34; Pelopidas 23). Suspense by dramatic
// irony: the viewer sees the messenger on the road while the city is at its festival. Sets: the road into Sparta (ROAD), the theatre
// (THEA), the plain of Leuctra (FIELD), the map of Greece on the desk (M), a Spartan street (STREET), the assembly (ASM), Sparta at
// night with the enemy's fires (NIGHT), the walls of Messene (MES). Tone: nobody is struck on screen, no bodies, no blood: the king's
// fall is far off inside dust, the loss is an empty field of dropped shields. Real people are generic figures. Plain colours, no
// emblems on shields, no text in the world. Sparta had no city wall at this time, so none is drawn.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, V, lam, basic, T, box, plane, cyl, ball, group,
  each, set, hills, forest, scatter, person, walk, walkPose, OUTFIT, SKIN, horse, gallop, house, wall, shield, spear,
  fire, smokeColumn, crowd, mapTable, shot, flash, sound, label, year, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);

// ------------------------------------------------------------ outfits (plain colours only)
const SPAR = { shirt: 0xa8322a, trousers: 0xa8322a, sleeve: 0xa8322a, armour: 0xb08a4a, hat: 'roman', hatM: 0xb08a4a, crest: 0x7a1e1a, belt: 0x4a3a2a, hair: 0x3a2818, beard: true, skin: SKIN.tan };
const KING = { ...SPAR, cape: 0xb02a2a, crest: 0xe8dcc0 };
const THEB = { shirt: 0x4a5a7a, trousers: 0x4a5a7a, sleeve: 0x4a5a7a, armour: 0x9a9488, hat: 'helmet', hatM: 0x8a8a7a, belt: 0x3a2a1a, hair: 0x2a1a10, beard: true, skin: SKIN.tan };
const EPAM = { ...THEB, cape: 0x23304e, hair: 0x4a3a2a };
const MSG = { shirt: 0xc8b48a, trousers: 0xc8b48a, belt: 0x6a4a2a, hair: 0x3a2818, skin: SKIN.tan };
const EPH = { robe: 0xe8e0cc, trousers: 0xe8e0cc, belt: 0x8a6a3a, hair: 0xb8b0a8, beard: true, skin: SKIN.tan };
const CHOR = { robe: 0xf0ead8, trousers: 0xf0ead8, belt: 0xa8322a, hair: 0x3a2818, beard: true, skin: SKIN.tan };
const CIT = (c, h = 0x3a2818) => ({ robe: c, trousers: c, belt: 0x4a3a2a, hair: h, beard: true, skin: SKIN.tan });
const WOM = (c, h = 0x2a1a10) => ({ robe: c, trousers: c, belt: 0x6a4a2a, hair: h, longHair: true, skin: SKIN.tan });
const AGES = { robe: 0x8a2a2a, trousers: 0x8a2a2a, cape: 0x6a1e1a, belt: 0xa8883a, hair: 0xc8c0b8, beard: true, skin: SKIN.tan };
const SURV = { robe: 0x6a5e4e, trousers: 0x6a5e4e, belt: 0x3a2a1a, hair: 0x3a2818, skin: SKIN.tan };
const HELOT = { shirt: 0x9a8a62, trousers: 0x6a5a44, belt: 0x3a2a1e, hair: 0x3a2818, skin: SKIN.tan };
const SPECS = [CIT(0xe0d4b8), CIT(0xa8322a), CIT(0x8a7a5a), CIT(0x6a5a8a), CIT(0xc8b48a), WOM(0x8a6a8a), WOM(0x5a7a6a)];
const P = (scene, o, x, z, ry = 0, y = 0) => { const p = person(o); scene.add(p.g); p.g.position.set(x, y, z); p.g.rotation.y = ry; return p; };
const halfBeard = (p, c = 0x3a2818) => { box(p.head, 0.13, 0.11, 0.05, lam(c), 0.065, -0.11, 0.12); box(p.head, 0.03, 0.12, 0.2, lam(c), 0.125, -0.06, 0.03); };   // Plutarch: half the beard shaved

// ============================================================ SET ROAD: the road into Sparta (the city far off along +x)
const ROAD = set({ sky: 'day', fog: [40, 170], ground: 'grass' });
hills(ROAD, { z: -120, h: [18, 34], colors: [0x6f7a6a, 0x7c8678, 0x66705e] });   // the mountains behind the valley
hills(ROAD, { z: 110, h: [8, 16] });
plane(ROAD, 200, 3.2, lam({ map: T.dirt }), 30, 0.01, 0, -PI / 2, 0, 50, 1);
forest(ROAD, scatter(30, -40, 90, -60, -8, [1.4, 2.6]), 'oak', 0x5a7a3a);
forest(ROAD, scatter(16, -40, 30, 8, 40, [1.4, 2.4]), 'oak', 0x5a7a3a);
for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; house(ROAD, 30 + (i >> 1) * 4.2, s * (4.6 + (i % 3) * 0.6), { w: 3.2, d: 2.8, h: 2.4 + (i % 3) * 0.3, wall: 'plaster', roof: 'tile', ry: s > 0 ? PI : 0 }); }
for (let i = 0; i < 18; i++) house(ROAD, 42 + (i % 6) * 4.5, -12 - Math.floor(i / 6) * 5, { w: 3.4, d: 3, h: 2.6, wall: 'plaster', roof: 'tile' });
// a hillside theatre beyond the houses: curved steps on a low hill
const rHill = cyl(ROAD, 10, 16, 5, 10, lam(0x7a8a5a), 62, 2.5, -30);
for (let k = 0; k < 4; k++) for (let a = -1.1; a <= 1.1; a += 0.18) box(ROAD, 1.6, 0.5, 1.0, lam({ map: T.stone }), 62 + Math.sin(a) * (6 + k), 3 + k * 0.5, -24 + (-Math.cos(a)) * (6 + k) + 6, 0, -a, 0);
const msg = P(ROAD, MSG, -4, 0, PI / 2);
const msgB = P(ROAD, MSG, 32, 0, PI / 2);
each((t) => {
  msg.g.visible = t < L(10) - 0.5; msgB.g.visible = t >= L(10) - 0.5;
  if (t < L(2)) walk(msg, [-4, 0], [1.4, 0], 0, L(2) - 0.05, t); else walk(msg, [1.4, 0], [3.2, 0], L(2), E(2) + 0.3, t);
  walk(msgB, [31.5, 0], [35.5, 0], L(10) - 0.5, at('officials') + 0.6, t);
});

// ============================================================ SET THEA: the theatre (seats rise toward -z; the dancing floor at 0, 0)
const THEA = set({ sky: 'day', fog: [30, 140], ground: 'grass' });
hills(THEA, { z: -110, h: [18, 32], colors: [0x6f7a6a, 0x7c8678] }); hills(THEA, { z: 110, h: [8, 14] });
plane(THEA, 9.6, 9.6, lam({ map: T.dirt }), 0, 0.012, 0, -PI / 2, 0, 3, 3);
const seatM = lam({ map: T.stone, color: 0xd8d0c0 });
const TIERS = 6;
for (let k = 0; k < TIERS; k++) { const r = 6.4 + k * 1.05, h = 0.45 + k * 0.5;
  for (let a = -1.75; a <= 1.75 + 1e-6; a += 0.7 / r) box(THEA, 0.72 * 1.05, h, 1.1, seatM, Math.sin(a) * r, h / 2, -Math.cos(a) * r, 0, -a, 0);
  const n = Math.floor(3.5 * r / 2.3);
  for (let j = 0; j < n; j++) { const a = -1.7 + (j + 0.5) * 3.4 / n; if (k === 0 && Math.abs(a) < 0.5) continue;   // the front middle is the officials' place
    const g = group(THEA, Math.sin(a) * r, h, -Math.cos(a) * r, -a); crowd(g, SPECS[(j + k) % SPECS.length], { rows: 1, cols: 3, dx: 0.7, x: 0, z: 0, face: 0, t0: -1 }); } }
box(THEA, 14, 2.6, 1.6, lam({ map: T.plaster }), 0, 1.3, 12.5);   // a low building closing the far side
const chorus = Array.from({ length: 10 }, (_, i) => P(THEA, CHOR, 0, 0));
const ephors = [-1.1, 0, 1.1].map((x, i) => P(THEA, { ...EPH, hair: [0xb8b0a8, 0x8a8078, 0xd8d0c8][i] }, x, -5.2, 0));
const msgT = P(THEA, MSG, 6, -3);
each((t) => {
  // the chorus walks in on line 1, then dances in a slow ring (arms up and down), through to the end of line 13
  const inK = smooth(L(1) - 0.3, E(1), t);
  chorus.forEach((p, i) => { const a = i / 10 * 2 * PI + 0.35 * Math.max(0, t - E(1)), r = lerp(4.8, 2.6, inK);
    p.g.position.set(Math.sin(a) * r + (1 - inK) * 6, 0, Math.cos(a) * r); p.g.rotation.y = a + (t > E(1) ? PI / 2 : -PI / 2 + 0.6);
    const d = t > E(1) ? 1 : 0; walkPose(p, t + i * 0.2, true, d ? 1.1 : 1.6);
    if (d) { const up = 0.5 + 0.5 * Math.sin(t * 3 + i * PI); p.arms[0].rotation.x = -1.2 * up - 0.2; p.arms[1].rotation.x = -1.2 * up - 0.2; } });
  // the messenger comes to the officials on line 11
  msgT.g.visible = t > L(10);
  walk(msgT, [3.0, -3.2], [2.0, -3.9], at('officials') - 0.4, at('ephors') + 0.3, t, { face: -PI / 2 - 0.5 });
  ephors.forEach((p, i) => { p.head.rotation.x = t > at('ephors') + 0.4 ? 0.22 : 0; p.g.rotation.y = t > at('ephors') ? 0.35 - i * 0.05 : 0; });
});

// ============================================================ SET FIELD: the plain of Leuctra (Spartans at -z facing +z, Thebans at +z)
const FIELD = set({ sky: 'day', fog: [40, 170], ground: 'grass' });
hills(FIELD, { z: -120, h: [8, 18] }); hills(FIELD, { z: 130, h: [8, 18] });
forest(FIELD, scatter(14, -80, 80, -90, -45, [1.6, 2.6]), 'oak', 0x5a7a3a);
plane(FIELD, 60, 70, lam({ map: T.dirt, transparent: true, opacity: 0.55 }), 4, 0.012, 4, -PI / 2, 0, 15, 17);
// the Spartan line: 12 deep, long and thin (rows run back to -z inside a group turned round)
const SP = group(FIELD, 0, 0, -6.6, PI);
crowd(SP, SPAR, { rows: 12, cols: 24, x: 0, z: 0, dx: 0.86, dz: 0.95, face: PI, t0: -1 });
const sp1 = Array.from({ length: 7 }, (_, i) => { const x = 3.4 + i * 0.95; if (Math.abs(x - 6.25) < 0.5) return null; const p = P(FIELD, SPAR, x, -5.7, 0); shield(p.hands[0], 0xb8904a).position.set(0.12, 0.25, 0.22); spear(p.hands[1]).rotation.x = 0.1; return p; }).filter(Boolean);
const king = P(FIELD, KING, 6.2, -4.5, 0); spear(king.hands[1]).rotation.x = 0.1;
// the Theban column: at least fifty deep, narrow, aimed at the king (rows run back to +z)
const TH = group(FIELD, 0, 0, 0);
crowd(TH, THEB, { rows: 50, cols: 7, x: 6.2, z: 6.6, dx: 0.86, dz: 0.95, face: PI, t0: -1 });
const th1 = Array.from({ length: 6 }, (_, i) => { const p = person(THEB); TH.add(p.g); p.g.position.set(3.85 + i * 0.95 - 0.05, 0, 5.7); p.g.rotation.y = PI; shield(p.hands[0], 0x7a8aa0).position.set(-0.12, 0.25, 0.22); spear(p.hands[1]).rotation.x = 0.1; return p; });
const epam = person(EPAM); TH.add(epam.g); epam.g.position.set(10.0, 0, 6.2); epam.g.rotation.y = PI;
// horsemen in front of both lines (line 7): Theban riders come on, Spartan riders turn and ride back into their own men
const rider = (o, c) => { const h = horse(FIELD, c); const r = person(o); h.g.add(r.g); r.g.position.set(0, 0.72, 0); r.g.rotation.y = PI / 2; for (const l of r.legs) l.rotation.x = -1.2; return h; };
const spH = Array.from({ length: 5 }, (_, i) => rider({ ...SPAR, cape: undefined }, [0x6a4a2a, 0x8a6a4a, 0x3a2a1a][i % 3]));
const thH = Array.from({ length: 5 }, (_, i) => rider({ ...THEB }, [0x7a5232, 0x4a3a2a, 0x9a7a5a][i % 3]));
const dust = Array.from({ length: 22 }, () => ({ m: ball(FIELD, 1, basic({ color: 0xd8c8a0, transparent: true, opacity: 0.5, depthWrite: false })), x: 6.2 + (rnd() - 0.5) * 9, z: -4.5 + (rnd() - 0.5) * 4, s: 0.9 + rnd() * 1.3, ph: rnd() * 6 }));
// afterwards: the empty field, dropped shields and spears (no bodies)
const litter = group(FIELD);
for (let i = 0; i < 60; i++) { const x = 6 + (rnd() - 0.5) * 16, z = -5 + (rnd() - 0.5) * 9;
  if (i % 4) cyl(litter, 0.38, 0.38, 0.05, 10, lam(i % 3 ? 0xb8904a : 0x7a8aa0), x, 0.04, z, (rnd() - 0.5) * 0.2, 0, (rnd() - 0.5) * 0.2);
  else cyl(litter, 0.025, 0.025, 2.0, 4, lam(0x7a5a3a), x, 0.04, z, 0, rnd() * 3, PI / 2); }
each((t) => {
  const fight = t < L(9);
  SP.visible = fight; TH.visible = fight; litter.visible = !fight; king.g.visible = fight; sp1.forEach((p) => { p.g.visible = fight; });
  // the column steps forward on "aimed", then drives into the king's men on "struck"
  const aim = smooth(at('aimed') - 0.2, E(6), t), adv = smooth(at('struck') - 0.5, at('struck') + 0.7, t);
  TH.position.z = -1.6 * aim - 8.2 * adv;
  th1.forEach((p, i) => walkPose(p, t + i * 0.13, (aim > 0.02 && aim < 0.98) || (adv > 0.02 && adv < 0.98), 1.6));
  walkPose(epam, t, (aim > 0.02 && aim < 0.98), 1.6); epam.arms[1].rotation.x = t > at('aimed') - 0.2 && t < E(6) + 0.3 ? -1.5 : 0;
  const push = smooth(at('struck') + 0.1, at('killed') + 0.6, t); SP.position.z = -6.6 - 1.4 * push; sp1.forEach((p) => { p.g.position.z = -5.7 - 1.4 * push; });
  // the king falls far off inside the dust (no blow is shown)
  const fall = smooth(at('killed') - 0.1, at('killed') + 0.5, t); king.g.position.z = -4.5 - 1.4 * push; king.g.rotation.x = -1.45 * fall;
  // horsemen (line 7): visible from the start of the battle until "struck"
  const hOn = fight && t < at('struck') - 0.3, beat = smooth(at('beaten') - 0.3, at('beaten') + 0.8, t), flee = smooth(at('fled') - 0.2, at('fled') + 1.4, t);
  spH.forEach((h, i) => { h.g.visible = hOn; h.g.position.set(1.0 + i * 2.2, 0, lerp(-2.4, -6.4, flee) + 0.3 * (i % 2)); h.g.rotation.y = flee > 0.05 ? PI / 2 : -PI / 2; gallop(h, t + i * 0.2, beat > 0.05 && flee < 0.98); });
  thH.forEach((h, i) => { h.g.visible = hOn; h.g.position.set(1.6 + i * 2.2, 0, lerp(2.4, -1.6, beat) - 0.3 * (i % 2)); h.g.rotation.y = PI / 2; gallop(h, t + i * 0.2, beat > 0.02 && beat < 0.98); });
  dust.forEach((d) => { const k = lin(at('struck'), at('struck') + 0.8, t); d.m.visible = fight && k > 0; d.m.position.set(d.x, 0.7 + 0.4 * Math.sin(t + d.ph), d.z - 1.0 * push); d.m.scale.setScalar(d.s * k); });
});

// ============================================================ SET M: the map of Greece on the desk (north at the top)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, -3.6], [2.4, -3.2], [1.6, -2.6], [0.9, -2.3], [0.55, -2.2], [0.2, -2.25], [-0.6, -2.6], [-1.6, -2.7], [-2.4, -2.9], [-3.2, -3.0]]);
M.land([[0.2, -2.3], [0.6, -2.25], [0.7, -1.6], [1.6, -1.2], [2.3, -0.6], [2.0, 0.2], [2.4, 1.4], [2.0, 2.6], [1.5, 3.6], [1.1, 4.6], [0.8, 3.6], [0.4, 3.2], [0.1, 4.0], [-0.3, 3.4], [-0.8, 3.6], [-1.3, 4.4], [-1.7, 3.6], [-2.2, 2.4], [-2.6, 1.2], [-2.4, 0.0], [-2.8, -1.0], [-2.0, -1.6], [-1.0, -1.9], [-0.2, -2.0]]);
const SPC = 0xb8604a, FREE = 0x4a7ab8;
const lac = M.region([[0.05, 0.7], [2.05, 0.3], [2.35, 1.4], [1.95, 2.6], [1.45, 3.6], [1.1, 4.45], [0.82, 3.55], [0.4, 3.12], [0.1, 3.85], [0.0, 2.0]], SPC);
const mess = M.region([[-2.5, 1.15], [0.05, 0.7], [0.0, 2.0], [0.1, 3.85], [-0.3, 3.35], [-0.8, 3.55], [-1.3, 4.35], [-1.68, 3.6], [-2.15, 2.4]], SPC);
M.tint(mess, [[-1, SPC], [at('lost') + 0.1, FREE]]);
M.pin(0.2, -3.5, { t0: at('leuctra') });
M.pin(1.05, 1.9, { t0: L(23) + 0.2, color: 0xe8c040, s: 1.6 });
M.pin(-1.2, 2.3, { t0: at('west') + 0.6, color: 0x3a8ac8 });
M.line([[0.2, -3.3], [0.45, -2.3], [0.6, -1.0], [0.85, 0.6], [1.0, 1.6]], { t0: at('marched'), t1: at('marched') + 1.4, arrow: true, width: 0.06 });
M.line([[0.85, 2.0], [0.0, 2.2], [-1.0, 2.3]], { t0: at('west'), t1: at('west') + 0.7, arrow: true, width: 0.06, color: 0xffe080 });

// ============================================================ SET STREET: a Spartan street (houses along z -4.4, doors facing +z, and z +4.4)
const STREET = set({ sky: 'day', fog: [30, 120], ground: 'dirt' });
hills(STREET, { z: -110, h: [18, 32], colors: [0x6f7a6a, 0x7c8678] }); hills(STREET, { z: 110, h: [10, 20] });
for (let i = 0; i < 9; i++) { house(STREET, -16 + i * 4.0, -4.4, { w: 3.4, d: 2.8, h: 2.5 + (i % 3) * 0.3, wall: 'plaster', roof: 'tile' }); house(STREET, -16 + i * 4.0, 4.4, { w: 3.4, d: 2.8, h: 2.5 + ((i + 1) % 3) * 0.3, wall: 'plaster', roof: 'tile', ry: PI }); }
forest(STREET, scatter(12, -30, 30, -30, -12, [1.4, 2.2]), 'oak', 0x5a7a3a);
// line 13: a man at his door is handed a wax tablet (the names) by an official
const official = P(STREET, EPH, 0.3, -1.7, PI);
const neigh = P(STREET, CIT(0x8a7a5a), 0, -2.75, 0);
// line 14: a woman in her doorway
const wom = P(STREET, WOM(0x6a5a7a), 8, -2.75, 0);
// line 15: families of the dead walking with heads up
const fam = [CIT(0xe0d4b8), WOM(0x8a6a8a), CIT(0x8a7a5a, 0xb8b0a8), WOM(0x5a7a6a)].map((o) => P(STREET, o, -12, 0));
// line 16: a survivor's family man, head down, passing a shut door
const down = P(STREET, CIT(0x5a5048), -10, 1.6);
// line 18: the law in general: one generic man with half his beard (not one of the Leuctra men)
const shamed = P(STREET, { ...SURV, robe: 0x5a5244, trousers: 0x5a5244 }, 12.4, -2.75, 0.2); halfBeard(shamed); shamed.head.rotation.x = 0.2;
each((t) => {
  const give = smooth(at('names') - 0.2, at('names') + 0.5, t);
  official.arms[1].rotation.x = -0.5 * give; neigh.head.rotation.x = 0.1 + 0.3 * give;
  wom.head.rotation.x = 0.28; wom.arms[0].rotation.x = -0.25;
  fam.forEach((p, i) => { const off = [[0, 0.6], [-0.7, -0.4], [-1.6, 0.5], [-2.3, -0.5]][i]; walk(p, [-12 + off[0], off[1]], [-1.5 + off[0], off[1]], L(14) - 0.4, E(14) + 0.6, t); p.head.rotation.x = -0.08; p.g.visible = t < L(15); });
  walk(down, [-9.6, 1.6], [-5.6, 1.6], L(16) - 0.5, E(16) + 0.4, t); down.head.rotation.x = 0.45; down.g.visible = t >= L(16) - 0.5;
});

// ============================================================ SET ASM: the assembly (Agesilaus on a low step at -z; the citizens face him)
const ASM = set({ sky: 'day', fog: [30, 130], ground: 'dirt' });
hills(ASM, { z: -110, h: [18, 32], colors: [0x6f7a6a, 0x7c8678] }); hills(ASM, { z: 110, h: [10, 20] });
forest(ASM, scatter(14, -40, 40, -40, -14, [1.4, 2.4]), 'oak', 0x5a7a3a);
for (let i = 0; i < 6; i++) house(ASM, -14 + i * 5.6, -11, { w: 3.6, d: 3, h: 2.6, wall: 'plaster', roof: 'tile' });
box(ASM, 3.4, 0.4, 2.2, lam({ map: T.stone }), 0, 0.2, -4);
const ages = P(ASM, AGES, 0, -4, 0, 0.4);
const staff = cyl(ages.hands[0], 0.03, 0.03, 1.5, 5, lam(0x5a3e26), 0, 0.15, 0.05);
const citz = group(ASM, 0, 0, 0);
[0, 1, 2, 3].forEach((k) => crowd(citz, SPECS[k], { rows: 5, cols: 3, x: -3.9 + k * 2.6, z: 2.2, dx: 0.85, dz: 0.95, face: PI, t0: -1 }));
const surv = [[7.0, -0.6], [8.0, -1.4], [8.4, 0.3], [9.3, -0.7], [9.6, 0.9], [10.4, -1.5]].map(([x, z], i) => { const p = P(ASM, SURV, x, z, -1.15 + (i % 2) * 0.15); p.head.rotation.x = 0.35; return p; });
each((t) => {
  citz.visible = t < L(30); surv.forEach((p) => { p.g.visible = t < L(30); });
  const up = smooth(at('sleep') - 0.6, at('sleep'), t) * (t < E(22) ? 1 : 0);
  ages.arms[1].rotation.x = -1.7 * up; ages.head.rotation.x = t >= L(30) ? 0.3 : 0;
});

// ============================================================ SET NIGHT: Sparta at night, enemy fires on the hills (no city wall)
const NIGHT = set({ sky: 'night', fog: [30, 160], ground: 'dirt', light: 1.15 });
hills(NIGHT, { z: -90, h: [10, 22], colors: [0x2a3242, 0x323a4a] });
for (let i = 0; i < 10; i++) house(NIGHT, i < 5 ? -14 + i * 5 : 10 + (i - 5) * 5, i < 5 ? 2 : 8, { w: 3.6, d: 3, h: 2.6, wall: 'plaster', roof: 'tile', ry: PI });
const roof = house(NIGHT, 2, -2, { w: 4.2, d: 3.2, h: 2.4, wall: 'plaster', roof: 'flat' });
const fires = [[-4, -34], [3, -46], [9, -30], [14, -52], [-9, -55], [20, -40], [0, -62]];
fires.forEach(([x, z], i) => { fire(NIGHT, x, 0, z, 4.2 + (i % 3) * 0.8); smokeColumn(NIGHT, x, 1.5, z, { color: 0x4a4a52, size: 2.4, h: 9 }); });
const women = [WOM(0x8a6a8a), WOM(0x6a5a7a, 0x4a3020)].map((o, i) => P(NIGHT, o, 1.3 + i * 1.3, -2.2 + i * 0.4, PI + 0.2, 2.6));
const guards = [-4.6, -3.6, -2.4, -1.4].map((x, i) => { const p = P(NIGHT, SPAR, x, 6.6 + (i % 2) * 0.3, 0); shield(p.hands[0], 0xb8904a).position.set(0.12, 0.25, 0.22); spear(p.hands[1]).rotation.x = 0.1; return p; });
const agesN = P(NIGHT, AGES, -3.0, 8.4, 0); cyl(agesN.hands[0], 0.03, 0.03, 1.5, 5, lam(0x5a3e26), 0, 0.15, 0.05);
const torchG = group(NIGHT, -5.4, 0, 6.9); cyl(torchG, 0.05, 0.06, 2.2, 5, lam(0x5a3e26), 0, 1.1, 0); fire(torchG, 0, 2.2, 0, 0.5);
const torchG2 = group(NIGHT, -0.8, 0, 6.9); cyl(torchG2, 0.05, 0.06, 2.2, 5, lam(0x5a3e26), 0, 1.1, 0); fire(torchG2, 0, 2.2, 0, 0.5);
const glow = new THREE.PointLight(0xffa050, 6, 9, 1.4); glow.position.set(-3, 2.4, 5.6); NIGHT.add(glow);
const glow2 = new THREE.PointLight(0xffa060, 5, 8, 1.4); glow2.position.set(2.6, 4.4, -5); NIGHT.add(glow2);
each((t) => { women[0].arms[1].rotation.x = t > at('women') + 0.3 ? -0.5 : 0; });

// ============================================================ SET MES: Messene: helots in the fields, then the walls on the hill
const MES = set({ sky: 'day', fog: [40, 180], ground: 'grass' });
hills(MES, { z: -130, h: [16, 30], colors: [0x6f8272, 0x7c8e7e] });
const ithome = cyl(MES, 6, 34, 16, 9, lam(0x6f8a4a), 0, 8, -44); ithome.scale.z = 0.7;
forest(MES, scatter(30, -50, 50, -30, 30, [1.4, 2.4], (x, z) => (Math.abs(x) > 22 && z < 0) || z < -26), 'oak', 0x5a7a3a);
plane(MES, 14, 8, lam({ map: T.soil }), 0, 0.012, 7, -PI / 2, 0, 5, 3);
const W = group(MES, 0, 0, 0), wallM = lam({ map: T.stone, color: 0xf0e8d8 });
const WP = [[-26, -24], [-16, -12], [-5, -9], [6, -9], [17, -12], [27, -24]];
for (let i = 0; i < WP.length - 1; i++) wall(W, WP[i][0], WP[i][1], WP[i + 1][0], WP[i + 1][1], { h: 3.4, th: 1.0, mat: wallM });
WP.forEach(([x, z], i) => { box(W, 2.6, 5.4, 2.6, wallM, x, 2.7, z); box(W, 0.4, 0.8, 0.06, lam(0x2a2420), x, 4.2, z + 1.31); });
[[0.5, -9]].forEach(([x, z]) => box(W, 2.6, 5.4, 2.6, wallM, x, 2.7, z));
const helots = [[-2.4, 6.0], [-0.6, 7.6], [1.3, 6.4], [3.0, 8.2]].map(([x, z], i) => { const p = P(MES, HELOT, x, z, 0.4 - i * 0.3); const hoe = cyl(p.hands[1], 0.025, 0.025, 1.3, 4, lam(0x6a4a2a), 0, -0.2, 0.3); hoe.rotation.x = 1.0; return p; });
const overseer = P(MES, SPAR, 3.4, 4.0, -2.6); spear(overseer.hands[1]).rotation.x = 0.1;
const builders = [[-3.2, -6.8], [-1.6, -7.2], [2.4, -6.9], [4.0, -7.3]].map(([x, z], i) => P(MES, HELOT, x, z, 0.3 - i * 0.2));
each((t) => {
  const field = t < L(29), rise = smooth(L(29) - 0.2, at('messene') + 0.4, t);
  W.scale.y = field ? 1 : Math.max(0.04, rise); W.visible = !field || true;
  helots.forEach((p, i) => { p.g.visible = field; p.g.rotation.x = 0.1 + 0.05 * Math.sin(t * 2.4 + i); p.arms[1].rotation.x = -0.6 - 0.4 * Math.sin(t * 2.4 + i); });
  overseer.g.visible = field;
  builders.forEach((p, i) => { p.g.visible = !field && t < L(32); p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9 - 0.3 * Math.sin(t * 2 + i); });
});

// ============================================================ shots (cut on words)
shot(0, ROAD, [[1.0, 1.45, 2.7], [-3.6, 1.15, 0]], [[3.6, 1.45, 2.5], [0.8, 1.15, 0]], { ease: 'linear' });               // the messenger walking (3/4 front)
shot(at('festival'), ROAD, [[-6, 4.2, 2.4], [44, 1, -8]], [[-5, 4.0, 2.2], [46, 1, -8]], { fov: 34 });                 // from behind him: the road to the city
shot(L(1), THEA, [[0, 3.4, 10.4], [0, 1.9, -4]], [[0, 3.2, 9.4], [0, 1.8, -4]]);                                         // the theatre, full; the chorus walks in
shot(at('chorus'), THEA, [[4.2, 1.5, 4.6], [0, 1.2, 0]], [[3.8, 1.5, 4.2], [0, 1.2, 0]]);                               // the chorus close
shot(L(2), ROAD, [[3.4, 1.75, 1.7], [1.6, 1.5, 0]], [[4.6, 1.75, 1.6], [2.8, 1.5, 0]], { ease: 'linear' });               // the messenger's face
shot(at('leuctra'), M.set, [[0.2, 6.0, -2.9], [0.2, 0, -2.9]], [[0.2, 5.2, -3.1], [0.2, 0, -3.1]], { ease: 'out', up: 'map' });   // Leuctra
shot(L(3), FIELD, [[7.0, 1.75, -2.0], [6.2, 1.45, -4.5]], [[6.8, 1.75, -2.3], [6.2, 1.5, -4.5]]);                       // King Cleombrotus before his line
shot(L(4), FIELD, [[-15, 2.4, -1.0], [4, 0.9, -9]], [[-14, 2.3, -1.3], [5, 0.9, -9]], { fov: 40 });                      // along the thin Spartan line
shot(L(5), FIELD, [[11.2, 1.8, 2.9], [9.8, 1.4, 6.2]], [[11.0, 1.8, 3.2], [9.8, 1.45, 6.2]]);                         // Epaminondas, the column beside him
shot(at('fifty'), FIELD, [[22, 15, 6], [6, 0, 22]], [[22, 16, 8], [6, 0, 24]], { fov: 46 });                              // high: the column, fifty deep
shot(L(6), FIELD, [[6.2, 10, 40], [6.2, 0, -5]], [[6.2, 9, 36], [6.2, 0, -5]], { fov: 38 });                              // along the column toward the king
shot(L(7), FIELD, [[-7, 2.0, 6.5], [5, 1.0, -1]], [[-6.4, 2.0, 6.0], [5, 1.0, -1.2]]);                                    // the horsemen
shot(at('fled'), FIELD, [[19, 3.0, 0.5], [5, 1.0, -4.5]], [[18.4, 2.9, 0.2], [5, 1.0, -4.8]]);                           // the Spartan riders flee into their own men
shot(L(8), FIELD, [[-9, 11, 9], [6, 0, -3]], [[-8.4, 10.4, 8.4], [6, 0, -3.6]], { fov: 46 });                             // high wide: the column strikes
shot(at('cleombrotus', 2), FIELD, [[16, 3.4, 1.8], [6.2, 0.8, -6]], [[15.6, 3.3, 1.4], [6.2, 0.7, -6.2]]);                // far off: the king falls in the dust
shot(L(9), FIELD, [[2.0, 1.1, 1.0], [6, 0.2, -6]], [[2.6, 1.1, 0.6], [6.2, 0.2, -6]]);                                    // the empty field, dropped shields
shot(at('xenophon'), FIELD, [[15, 5, -12], [6, 0, -5]], [[14.4, 4.6, -11.6], [6, 0, -5]]);                                    // the field from the other side
shot(L(10), ROAD, [[40, 1.7, 2.6], [34, 1.3, 0]], [[39.2, 1.7, 2.4], [34.6, 1.3, 0]]);                                    // the messenger reaches the houses
shot(at('officials'), THEA, [[4.0, 1.8, -1.0], [0.8, 1.35, -4.6]], [[3.85, 1.8, -1.15], [0.75, 1.4, -4.6]]);               // he comes to the officials
shot(at('ephors'), THEA, [[-2.7, 2.1, -2.6], [0, 1.5, -5.2]], [[-2.6, 2.1, -2.75], [0, 1.5, -5.2]]);               // the ephors' faces
shot(L(11), THEA, [[-3.4, 1.0, 4.4], [0, 1.6, -2]], [[-3.0, 1.0, 4.0], [0, 1.6, -2]]);                                    // the chorus dances on
shot(L(12), THEA, [[7, 8.5, -15], [0, 0.5, 0]], [[6.6, 8.2, -14.4], [0, 0.5, 0]]);                                          // from the top seats: the contest runs on
shot(at('names'), STREET, [[2.6, 1.65, -0.6], [0.15, 1.35, -2.2]], [[2.4, 1.65, -0.8], [0.15, 1.35, -2.2]]);             // an official at a door
shot(L(13), STREET, [[8.35, 1.78, -1.05], [8, 1.55, -2.75]], [[8.3, 1.78, -1.2], [8, 1.55, -2.75]]);                      // a woman in her doorway
shot(L(14), STREET, [[-15.5, 2.4, 1.6], [-6, 1.0, 0]], [[-15.0, 2.3, 1.5], [-5, 1.0, 0]]);                                   // families walk the street
shot(at('bright'), STREET, [[1.6, 1.65, 0.9], [-3.5, 1.5, 0]], [[1.8, 1.65, 0.8], [-2.6, 1.5, 0]]);                       // their faces
shot(L(15), STREET, [[-8, 2.2, -1.6], [-12, 1.4, 3.2]], [[-8.6, 2.1, -1.4], [-12.6, 1.4, 3.2]]);                         // shut doors across the street
shot(L(16), STREET, [[-3.2, 1.65, -0.4], [-7.6, 1.2, 2.6]], [[-3.0, 1.65, -0.6], [-7.2, 1.2, 2.6]]);                      // a man passes, head down
shot(L(17), ASM, [[5, 3.2, -6], [-1, 1.0, 4]], [[4.6, 3.1, -5.6], [-1, 1.0, 4]], { fov: 48 });                                  // the citizens of the assembly
shot(L(18), STREET, [[12.75, 1.78, -1.0], [12.4, 1.55, -2.75]], [[12.7, 1.78, -1.15], [12.4, 1.55, -2.75]]);             // the law: half a beard
shot(L(19), ASM, [[-7, 5, 11], [4, 0.8, -1]], [[-6.4, 4.8, 10.4], [4, 0.8, -1]]);                                          // wide: the citizens and the survivors
shot(at('feared'), ASM, [[6.6, 3.0, 4.6], [8.6, 1.0, -0.6]], [[6.7, 2.9, 4.3], [8.6, 1.0, -0.6]]);                         // the men who ran, from above the crowd's edge
shot(L(20), ASM, [[0.7, 2.15, -1.5], [0, 1.9, -4]], [[0.6, 2.15, -1.7], [0, 1.95, -4]]);                                 // Agesilaus
shot(L(21), ASM, [[-1.9, 1.0, -2.0], [0, 2.0, -4]], [[-1.8, 1.05, -2.2], [0, 2.05, -4]]);                                 // low: he raises his arm
shot(at('sleep'), ASM, [[-0.35, 2.25, -2.55], [0, 2.05, -4]], [[-0.3, 2.25, -2.7], [0, 2.05, -4]]);                         // close on his face
shot(L(22), ASM, [[3, 3.6, 13], [0, 1.4, -4]], [[2.6, 3.4, 12], [0, 1.4, -4]]);                                           // from behind the crowd
shot(L(23), M.set, [[0.6, 9.2, -0.4], [0.6, 0, -0.4]], [[0.7, 8.4, 0.0], [0.7, 0, 0.0]], { ease: 'out', up: 'map' });   // the arrow into Laconia
shot(L(24), NIGHT, [[-2, 9.5, 10], [4, 1.0, -40]], [[-1.6, 9.0, 9.2], [4, 1.0, -40]], { fov: 46 });                     // the town at night, fires on the hills
shot(at('six'), NIGHT, [[2.5, 3.2, -6], [5, 1.8, -40]], [[2.7, 3.1, -6.6], [5, 1.8, -40]], { fov: 40 });                     // the fires, closer
shot(L(25), NIGHT, [[4.4, 4.0, -5.6], [1.9, 3.95, -2.0]], [[4.2, 4.0, -5.4], [1.9, 3.95, -2.0]]);                               // women on a roof, the fires beyond
shot(L(26), NIGHT, [[-2.6, 1.9, 11.6], [-3.0, 1.4, 6.8]], [[-2.6, 1.9, 11.2], [-3.0, 1.4, 6.8]]);                       // Agesilaus and his men stay in the town
shot(at('lead'), NIGHT, [[6, 5.5, 17], [-3, 1.0, 6.5]], [[5.6, 5.2, 16.2], [-3, 1.0, 6.5]], { fov: 44 });                  // the men stay in the town
shot(L(27), M.set, [[0.3, 8.6, 1.0], [0.3, 0, 1.0]], [[0.3, 8.0, 1.2], [0.3, 0, 1.2]], { ease: 'out', up: 'map' });     // Sparta not taken
shot(at('west'), M.set, [[-0.4, 5.0, 2.4], [-0.4, 0, 2.4]], [[-0.5, 4.6, 2.4], [-0.5, 0, 2.4]], { ease: 'out', up: 'map' });   // the arrow west into Messenia
shot(at('helots'), MES, [[7.5, 2.8, 15], [1.0, 0.9, 5.4]], [[7.1, 2.7, 14.5], [1.0, 0.9, 5.4]]);                               // helots in the field, a Spartan watching
shot(L(29), MES, [[0, 7, 22], [0, 3, -12]], [[0, 6.4, 20.5], [0, 3, -12]], { fov: 44 });                                  // the walls rise
shot(at('messene'), MES, [[9, 2.4, -1], [2.5, 3.0, -9.5]], [[8.6, 2.4, -1.4], [2.5, 3.0, -9.5]]);                         // the walls and a tower
shot(L(30), M.set, [[-0.6, 6.6, 1.9], [-0.6, 0, 1.9]], [[-0.6, 6.0, 2.1], [-0.6, 0, 2.1]], { ease: 'out', up: 'map' });   // Messenia changes colour
shot(L(31), ASM, [[-3.6, 1.9, -2.4], [0, 1.9, -4]], [[-3.4, 1.9, -2.6], [0, 1.9, -4]]);                                   // Agesilaus alone
shot(L(32), MES, [[-12, 3.4, 6], [0, 3, -10]], [[-10.8, 3.2, 4.8], [0, 3, -10]], { ease: 'linear' });                      // the walls today
shot(at('best'), MES, [[-6, 2.2, -3.5], [-16, 3.2, -12]], [[-6.4, 2.2, -3.8], [-16, 3.2, -12]]);                          // close along the wall to a tower

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(2)); flash(at('leuctra')); flash(L(3)); flash(L(10)); flash(at('officials')); flash(at('names')); flash(L(18)); flash(L(19)); flash(L(17));
flash(L(23)); flash(L(24)); flash(L(27)); flash(at('helots')); flash(L(30)); flash(L(31)); flash(L(32));
year('371 BC', at('three-seventy-one'), at('three-seventy-one') + 3);
year('369 BC', at('three-sixty-nine'), at('three-sixty-nine') + 3);
label('Sparta', at('festival') + 0.2, L(1) - 0.1, { x: 0.55, y: 0.36 });
label('Leuctra', at('leuctra') + 0.2, L(3) - 0.1, { x: 0.52, y: 0.34 });
label('Cleombrotus', at('cleombrotus') , L(4) - 0.1, { x: 0.1, y: 0.2 });
label('Epaminondas', at('epaminondas'), at('fifty') - 0.1, { x: 0.1, y: 0.2 });
label('Xenophon, Hellenica 6.4', at('xenophon'), L(10) - 0.1, { x: 0.1, y: 0.2 });
label('the ephors', at('ephors') + 0.1, L(11) - 0.1, { x: 0.1, y: 0.2 });
label('Plutarch, Agesilaus 30', at('plutarch'), L(18) - 0.1, { x: 0.1, y: 0.2 });
label('Agesilaus', at('agesilaus'), L(21) - 0.1, { x: 0.1, y: 0.2 });
label('Messenia', at('messenia') + 0.1, at('helots') - 0.1, { x: 0.12, y: 0.36 });
label('Messene', at('messene') + 0.1, L(30) - 0.1, { x: 0.1, y: 0.2 });
emph('festival', 'stop', 'bright', 'beard', 'sleep', 'six', 'helots', ['messene', 1], 'never');
sound('wind', 0.3, 0.5); sound('cloth', L(1) + 0.3, 0.6); sound('whoosh', at('horsemen'), 0.7); sound('thud', at('struck'), 0.9);
sound('paper', at('names') + 0.2, 0.7); sound('wind', L(24) + 0.2, 0.6); sound('thud', at('founded'), 0.5); sound('wind', L(32), 0.4);
