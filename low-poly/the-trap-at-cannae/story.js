// "The Trap At Cannae" (216 BC; Polybius 3, Livy 22, 23, 29). Suspense by dramatic irony: the viewer sees the trap (weak bulging
// centre, strong ends) before the Romans walk into it. Sets: the plain at Cannae (FIELD), a battle diagram on the desk (BAT), the
// map of Italy, Sicily and Africa (GEO), the Roman camp (CAMP), the senate steps (SEN), the crossing to Sicily (SEA), Zama (ZAMA).
// Tone: nobody is struck on screen, no bodies, no blood; the loss is a block turning grey on the diagram and an empty field of
// dropped shields. Real people are generic figures (Hannibal: plain cloak, no eye patch). Plain colours, no emblems, no text.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, box, plane, cyl, ball, prism, group,
  each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, horse, gallop, tent, temple, ship, chest, shield, spear, sword,
  flag, puff, weather, crowd, mapTable, shot, flash, label, year, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);
const TURN = at('turned'), SURR = at('surrounded');

// ------------------------------------------------------------ outfits (plain colours only)
const ROMAN = { ...OUTFIT.legionary };
const GAUL = { shirt: 0x8a6a3a, trousers: 0x6a5a3a, belt: 0x3a2a1a, hair: 0xb07a3a, beard: true, longHair: true };
const SPAN = { shirt: 0xe8e2d4, trousers: 0xe8e2d4, belt: 0x6a2a5a, hair: 0x2a1a10, skin: SKIN.tan };
const AFR = { shirt: 0x3a3a46, trousers: 0x4a4038, belt: 0x8a6a3a, hat: 'cap', hatM: 0x6a6050, skin: SKIN.brown, hair: 0x1a1410 };
const HANN = { shirt: 0x5a2a24, trousers: 0x4a3a2a, cape: 0x2a2228, belt: 0xa8883a, beard: true, hair: 0x6a4a30, skin: SKIN.tan };
const CONSUL = { robe: 0xece6d6, trousers: 0xece6d6, cape: 0x9a2a2a, belt: 0x6a4a2a, hair: 0x4a3a2a };
const CONSUL2 = { ...CONSUL, hair: 0x9a9088, beard: true };
const SCIPIO = { ...OUTFIT.legionary, robe: 0xb03a2a, cape: 0x8a2a22, hair: 0x5a3a20 };
const SEN = { robe: 0xece6d6, trousers: 0xece6d6, cape: 0x8a2a3a, hair: 0x8a8078 };

// ============================================================ SET FIELD: the plain at Cannae (Romans at -z, Hannibal's line at z 0)
const FIELD = set({ sky: 'day', fog: [30, 150], ground: 'dirt' });
hills(FIELD, { z: -110, colors: [0x9a8a5a, 0xa8986a, 0x8a7a52] }); hills(FIELD, { z: 110, colors: [0x9a8a5a, 0xa8986a] });
forest(FIELD, scatter(16, -70, 70, -80, -45, [1.6, 2.6]), 'oak', 0x6a7a3a);
forest(FIELD, scatter(10, -70, 70, 40, 70, [1.6, 2.6]), 'oak', 0x6a7a3a);
// the bulging centre: Gauls and Spaniards in two ranks on a curve, convex toward the Romans; it bends back from "gave"
const BULGE0 = 2.4, BULGE1 = -2.6, HALF = 7.4;
const centre = Array.from({ length: 30 }, (_, i) => { const p = person(i % 3 === 1 ? SPAN : { ...GAUL, shirt: [0x8a6a3a, 0x6a7a4a, 0x9a5a3a][i % 3] }); FIELD.add(p.g); if (i % 2) shield(p.hands[0], i % 3 === 1 ? 0xd8d0c0 : 0x8a5a2a, false).position.set(0.05, 0.2, 0.15); return p; });
const zOf = (x, b) => -b * (1 - (x / HALF) ** 2);
// the best infantry (Africans) at both ends; they turn inward on "turned" and close on "closed"
const afr = [-1, 1].map((s) => { const g = group(FIELD, s * 10.2, 0, 0.4); (crowd(g, AFR, { rows: 4, cols: 5, x: 0, z: 0, face: PI, t0: -1 })).forEach((q) => { q.im.frustumCulled = false; }); return { g, s }; });
// the Roman army: one deep block, front row at RG.z, rows running back to -z (crowd turned round inside a group)
const RG = group(FIELD, 0, 0, -16, PI);
crowd(RG, ROMAN, { rows: 12, cols: 14, x: 0, z: 0, dx: 0.86, dz: 0.95, face: PI, t0: -1 }).forEach((q) => { q.im.frustumCulled = false; });
const roman1 = Array.from({ length: 6 }, (_, i) => { const p = person(ROMAN); RG.add(p.g); p.g.position.set((i - 2.5) * 0.86, 0, -1.0); p.g.rotation.y = PI; shield(p.hands[0], 0xa8322a, false).position.set(0.05, 0.25, 0.18); return p; });
// Hannibal behind his centre
const hann = person(HANN); FIELD.add(hann.g); hann.g.position.set(1.6, 0, 3.8); hann.g.rotation.y = PI;
// Hannibal's horsemen: ride in behind the Roman block on "horsemen"
const riders = Array.from({ length: 10 }, (_, i) => { const h = horse(FIELD, [0x6a4a2a, 0x8a6a4a, 0x3a2a1a][i % 3]); const r = person({ ...AFR, shirt: 0x5a4a3a }); h.g.add(r.g); r.g.position.set(0, 0.72, 0); r.g.rotation.y = PI / 2; for (const l of r.legs) l.rotation.x = -1.2; r.legs[0].rotation.z = 0.4; r.legs[1].rotation.z = -0.4; spear(r.hands[1]).rotation.x = -0.6; return { h, i }; });
// dust over the fight while it is surrounded, then the empty field: dropped shields and helmets (no bodies)
const dust = Array.from({ length: 26 }, () => { const m = ball(FIELD, 1, basic({ color: 0xd8c8a0, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0); return { m, x: (rnd() - .5) * 18, z: -2 - rnd() * 13, s: 1.2 + rnd() * 1.6, ph: rnd() * 6 }; });
const litter = group(FIELD);
for (let i = 0; i < 70; i++) { const x = (rnd() - .5) * 16, z = -1 - rnd() * 14;
  if (i % 3) { const sh = box(litter, 0.55, 0.05, 0.8, lam(i % 2 ? 0x8a6a3a : 0x9a8a5a), x, 0.03, z, 0, rnd() * 3, 0); sh.rotation.z = (rnd() - .5) * 0.3; }
  else { const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 4, 0, 2 * PI, 0, PI / 2), lam(0xa8a49a)); s.position.set(x, 0, z); s.rotation.x = (rnd() - .5) * 2; litter.add(s); }
  if (i % 9 === 0) { const sp = cyl(litter, 0.025, 0.025, 2.0, 4, lam(0x7a5a3a), x + 0.4, 0.03, z, 0, rnd() * 3, PI / 2); } }
const varroH = horse(FIELD, 0xd8d0c0); const varroR = person(CONSUL); varroH.g.add(varroR.g); varroR.g.position.set(0, 0.72, 0); varroR.g.rotation.y = PI / 2; for (const l of varroR.legs) l.rotation.x = -1.2;
each((t) => {
  // the centre bends back from "gave" to the end of line 12
  const k = smooth(at('gave') - 0.2, E(10), t), b = lerp(BULGE0, BULGE1, k), fight = t < L(16);
  const step = t < L(1) ? smooth(0, L(1), t) * 0.8 : 0.8;   // the line steps forward in the first line
  centre.forEach((p, i) => { const rank = i % 2, n = i >> 1, x = -HALF + 0.3 + n * (2 * HALF - 0.6) / 14; p.g.visible = fight;
    p.g.position.set(x + rank * 0.25, 0, zOf(x, b) + rank * 1.1 + 0.8 - step + k * 0.6); p.g.rotation.y = PI + Math.atan2(2 * b * x / HALF ** 2, 1) * 0.6;
    walkPose(p, t + i * 0.1, (t < L(1)) || (k > 0.02 && k < 0.98), 1.2); if (k > 0.02 && k < 0.98) p.g.rotation.y += 0; });
  // Africans: stand still; turn inward on "turned"; close on the Roman sides from "closed"
  const tu = smooth(TURN - 0.1, TURN + 0.5, t), cl = smooth(at('closed') - 0.2, E(12), t);
  afr.forEach(({ g, s }) => { g.visible = fight; g.rotation.y = -s * PI / 2 * tu; g.position.set(s * lerp(10.2, 8.4, cl), 0, lerp(0.4, -5.5, cl)); });
  // the Roman block: deepens on "packed" (scale), marches from "marched", pushes into the hollow on "pushed"
  const deep = smooth(at('packed') - 0.1, at('packed') + 0.8, t), mv = smooth(at('marched') - 0.2, E(9), t), push = smooth(at('pushed') - 0.2, E(10) + 0.3, t);
  RG.visible = fight; RG.scale.set(lerp(1, 0.86, deep), 1, lerp(1, 1.3, deep)); RG.position.z = lerp(-16, -4.4, mv) + push * 3.4 + 0.25 * Math.sin(t * 9) * (mv > 0 && mv < 1);
  roman1.forEach((p, i) => walkPose(p, t + i * 0.15, (mv > 0.02 && mv < 0.98) || (push > 0.02 && push < 0.98), 1.6));
  // Hannibal raises his arm in the first line and watches; he is behind the line until the end of the fight
  hann.g.visible = fight; hann.arms[1].rotation.x = -1.6 * smooth(0.2, 0.9, t) * (1 - smooth(L(1), L(1) + 0.5, t)) - (t > TURN - 0.3 && t < E(12) ? 1.4 * smooth(TURN - 0.3, TURN, t) : 0);
  // horsemen gallop in behind the block from "horsemen"
  const hr = at('horsemen');
  riders.forEach(({ h, i }) => { const k = lin(hr - 0.6 + (i % 5) * 0.08, hr + 2.2, t), side = i < 5 ? -1 : 1;
    h.g.visible = fight && t > hr - 0.6; const zz = RG.position.z - 16.5 - (i % 2) * 1.6;
    const x = side * lerp(26, 1.2 + (i % 5) * 1.4, 1 - (1 - k) ** 2);
    h.g.position.set(x, 0, zz); h.g.rotation.y = side > 0 ? PI : 0; gallop(h, t + i * 0.1, k < 1); });
  // dust while surrounded
  dust.forEach((d) => { const on = t > SURR - 0.6 && fight; d.m.visible = on; const a = lin(SURR - 0.6, SURR + 0.6, t);
    d.m.position.set(d.x * 0.8, 0.8 + 0.5 * Math.sin(t + d.ph), RG.position.z - 6 + d.z * 0.45 + 4); d.m.scale.setScalar(d.s * a); });
  litter.visible = !fight;
  // Varro rides away (line 18, on "escaped")
  const vr = lin(at('varro', 2) - 0.4, at('escaped') + 2.4, t); varroH.g.visible = !fight && t >= at('varro', 2) - 0.4 && t < L(18);
  varroH.g.position.set(lerp(-2, -16, vr), 0, lerp(-6, -24, vr)); varroH.g.rotation.y = Math.atan2(18, -14); gallop(varroH, t, true);
});

// ============================================================ SET BAT: the battle as a diagram on the desk (Romans at the top)
const B = mapTable({ w: 6.4, h: 10.4 });
B.land([[-3.2, -5.2], [3.2, -5.2], [3.2, 5.2], [-3.2, 5.2]], 0xc8b07a);
B.line([[2.3, -5.2], [2.6, -2.4], [2.2, 0.4], [2.7, 3.0], [2.4, 5.2]], { dashed: false, color: 0x3a6aa8, width: 0.12 });   // the river Aufidus, unnamed
const romM = lam({ color: 0xb8322a, emissive: 0x200404 }), carM = lam({ color: 0x2e5ea8, emissive: 0x04081a }), afrM = lam({ color: 0x1e2a5a, emissive: 0x04081a }), cavM = lam({ color: 0xd8b040, emissive: 0x201804 });
const rb = box(B.map, 2.2, 0.12, 1.4, romM, 0, 0.08, -2.6);
const cdots = Array.from({ length: 13 }, () => box(B.map, 0.34, 0.12, 0.3, carM, 0, 0.08, 0));
const ab = [-1, 1].map((s) => box(B.map, 0.6, 0.12, 0.9, afrM, s * 1.8, 0.08, 0.2));
const cav = [-1, 1].map((s) => box(B.map, 0.5, 0.12, 0.4, cavM, s * 2.6, 0.08, 1.4));
const GREY = new THREE.Color(0x6a6660), RED = new THREE.Color(0xb8322a);
const arL = B.line([[-1.95, 0.2], [-1.6, -1.0], [-1.05, -1.6]], { t0: at('closed'), t1: at('closed') + 0.6, arrow: true, color: 0xffffff, width: 0.07, until: L(16) });
const arR = B.line([[1.95, 0.2], [1.6, -1.0], [1.05, -1.6]], { t0: at('closed'), t1: at('closed') + 0.6, arrow: true, color: 0xffffff, width: 0.07, until: L(16) });
const arC = B.line([[-2.6, 1.4], [-2.8, -2.0], [-2.2, -4.2], [0, -4.4]], { t0: at('horsemen'), t1: at('horsemen') + 1.0, arrow: true, color: 0xffe080, width: 0.07, until: L(16) });
each((t) => {
  const deep = smooth(at('packed') - 0.1, at('packed') + 0.8, t), mv = smooth(at('marched') - 0.2, E(9), t), push = smooth(at('pushed') - 0.2, E(10) + 0.3, t);
  rb.scale.set(lerp(1, 0.78, deep), 1, lerp(1, 1.6, deep)); rb.position.z = lerp(-2.6, -2.2, deep) + mv * 0.9 + push * 0.9;
  const k = smooth(at('gave') - 0.2, E(10), t), bb = lerp(0.6, -0.7, k);
  cdots.forEach((m, i) => { const x = -1.5 + i * 0.25; m.position.set(x, 0.08, -bb * (1 - (x / 1.6) ** 2) + 0.2); });
  const tu = smooth(TURN - 0.1, TURN + 0.5, t), cl = smooth(at('closed') - 0.2, E(12), t);
  ab.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.y = tu * PI / 2; m.position.set(s * lerp(1.8, 1.4, cl), 0.08, lerp(0.2, -1.2, cl)); });
  const hk = smooth(at('horsemen') - 0.2, at('horsemen') + 1.6, t);
  cav.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * lerp(2.6, 0.5, hk) , 0.08, lerp(1.4, -4.0, Math.min(1, hk * 1.4))); });
  romM.color.copy(RED).lerp(GREY, smooth(at('forty-eight') - 0.3, at('forty-eight') + 0.6, t));
});

// ============================================================ SET GEO: Italy, Sicily and Africa on the desk
const G = mapTable({ w: 6.4, h: 10.4 });
G.land([[-2.8, -5.2], [0.4, -5.2], [0.2, -4.4], [-0.1, -3.6], [0.5, -2.6], [1.2, -1.7], [2.2, -1.0], [3.0, -0.5], [2.6, 0.0], [1.9, -0.2], [1.6, 0.4], [1.9, 1.0], [1.5, 1.7], [1.0, 1.45], [1.05, 0.7], [0.4, 0.15], [-0.3, -0.6], [-1.0, -1.5], [-1.6, -2.4], [-2.2, -3.4], [-2.8, -3.9]]);
G.land([[0.0, 2.0], [1.35, 1.9], [1.05, 3.0], [0.25, 2.8], [-0.45, 2.3]]);                                          // Sicily
G.land([[-3.2, 4.0], [-1.2, 3.9], [-0.7, 3.3], [-0.25, 3.6], [0.1, 4.2], [0.8, 4.4], [3.2, 4.6], [3.2, 5.2], [-3.2, 5.2]]);   // Africa
const CANNAE = [1.45, -1.25], SIC = [0.5, 2.4], ZAMAP = [-0.95, 4.55];
G.pin(CANNAE[0], CANNAE[1], { t0: at('cannae') });
G.line([[1.45, -1.05], [1.6, 0.0], [1.3, 1.2], [0.7, 2.1]], { t0: at('away'), t1: at('away') + 0.9, arrow: true, width: 0.06 });
G.line([[0.3, 2.7], [-0.2, 3.2], [-0.6, 3.9]], { t0: at('invade') - 0.3, t1: at('invade') + 0.5, arrow: true, width: 0.06, color: 0xffe080 });
G.pin(ZAMAP[0], ZAMAP[1], { t0: at('zama'), color: 0xe8c040 });

// ============================================================ SET CAMP: the Roman camp (the two consuls; later the survivors and Scipio)
const CAMP = set({ sky: 'day', fog: [25, 120], ground: 'dirt' });
hills(CAMP, { z: -100, colors: [0x9a8a5a, 0xa8986a] });
for (let i = 0; i < 26; i++) tent(CAMP, -24 + (i % 13) * 4 + rnd() * 0.6, -7 - Math.floor(i / 13) * 5 - rnd(), { kind: 'ridge', color: 0xe0d4b8 });
const big = tent(CAMP, 0, -3.4, { kind: 'ridge', color: 0xd8c8a8 }); big.scale.setScalar(1.6);
const cA = person(CONSUL); CAMP.add(cA.g); cA.g.position.set(-0.75, 0, 0); const cB = person(CONSUL2); CAMP.add(cB.g); cB.g.position.set(0.75, 0, 0);
const staff = group(CAMP); cyl(staff, 0.03, 0.03, 1.3, 5, lam(0x5a3a1a), 0, 0, 0); ball(staff, 0.06, lam({ color: 0xd8a83a, emissive: 0x2a1a04 }), 0, 0.68, 0);
const sigFlag = flag(CAMP, -2.4, 0, -1.6, { cols: [0xb02a2a], pole: 4.2, w: 1.2, h: 0.9 });
const sol = Array.from({ length: 8 }, (_, i) => { const p = person(ROMAN); CAMP.add(p.g); p.g.position.set(-4 + i * 1.1 + (i > 3 ? 1.0 : 0), 0, 3.6); p.g.rotation.y = PI; return p; });
// survivors (line 21) and the line Scipio inspects (line 22), on the right of the camp
const surv = Array.from({ length: 5 }, (_, i) => { const p = person({ ...ROMAN, robe: 0x8a3a30, trousers: 0x8a3a30 }); CAMP.add(p.g); p.g.position.set(9 + [-1.2, 1.2, -0.6, 0.7, 1.9][i], 0, -0.4 - [0, 0, 1.2, 1.3, 0.2][i]); p.g.rotation.y = [0.5, -0.5, 0.3, -0.3, -0.9][i]; p.head.rotation.x = 0.45; return p; });
const scip = person(SCIPIO); CAMP.add(scip.g);
const rowM = Array.from({ length: 9 }, (_, i) => { const p = person({ ...ROMAN, robe: 0x8a3a30, trousers: 0x8a3a30 }); CAMP.add(p.g); p.g.position.set(14 + i * 1.0, 0, 3.0); p.g.rotation.y = PI; return p; });
each((t) => {
  // the staff of command passes from one consul to the other on "turns"; Varro (left) has it from "Varro's"
  const tt = at('turns'), d7 = t < L(6) ? Math.floor(Math.max(0, t - tt) / 0.7) % 2 : 0, holder = t < tt ? cB : (t < L(6) ? (d7 ? cA : cB) : cA);
  const hand = holder === cA ? cA.hands[1] : cB.hands[0]; hand.updateWorldMatrix(true, false); staff.position.copy(hand.getWorldPosition(V(0, 0, 0))).add(V(0, 0.3, 0.08));
  const sig = smooth(at('signal') - 0.2, at('signal') + 0.3, t) * (t < L(7) ? 1 : 0);
  cA.arms[1].rotation.x = holder === cA ? -0.6 - 1.6 * sig : 0; cB.arms[0].rotation.x = holder === cB ? -0.6 : 0;
  cA.g.rotation.y = 0.35; cB.g.rotation.y = -0.35 + (t > L(7) ? 2.6 * smooth(L(7) + 0.4, L(7) + 1.2, t) : 0); cB.head.rotation.x = t > L(7) ? 0.25 : 0;
  sigFlag.visible = t >= at('signal') - 0.1 && t < L(8); sigFlag.position.y = -4.2 + 4.2 * smooth(at('signal') - 0.1, at('signal') + 0.5, t);
  sol.forEach((p, i) => { p.g.rotation.y = t > at('signal') ? PI - (i - 3.5) * 0.08 : PI; p.head.rotation.x = 0; });
  // Scipio: among the survivors in line 21; walks the line, looking at each man, in line 22
  const s22 = t >= L(21) - 0.1;
  if (!s22) { scip.g.position.set(9, 0, 0.9); scip.g.rotation.y = PI * 0.95; walkPose(scip, t, false); }
  else { const k = lin(L(21), E(21), t); scip.g.position.set(14 + k * 8, 0, 4.4); scip.g.rotation.y = PI / 2 + (Math.sin(t * 3) > 0 ? 0.0 : -0.9) * 0; scip.head.rotation.y = -1.1; walkPose(scip, t, true, 1.1); }
  rowM.forEach((p, i) => { p.head.rotation.x = 0; });
});

// ============================================================ SET SEN: the senate steps (ransom refused)
const SENATE = set({ sky: 'day', fog: [25, 120], ground: 'pebble' });
temple(SENATE, 0, -5.5, { w: 8, d: 7, h: 4.6 }); hills(SENATE, { z: -100 });
const sens = [-1.6, 0, 1.6].map((x, i) => { const p = person({ ...SEN, hair: [0x8a8078, 0xb8b0a8, 0x5a4a3a][i] }); SENATE.add(p.g); p.g.position.set(x, 0.75, -1.4); return p; });
const env = [-0.5, 0.5].map((x) => { const p = person({ shirt: 0x7a6a5a, trousers: 0x5a4a3a, belt: 0x3a2a1a, hair: 0x4a3a2a }); SENATE.add(p.g); p.g.position.set(x, 0, 1.6); p.g.rotation.y = PI; return p; });
const ch = chest(SENATE, 0, 0, 0.6);
each((t) => {
  const no = smooth(at('would') - 0.2, at('would') + 0.3, t), shut = smooth(at('ransom'), at('ransom') + 0.4, t);
  sens[1].arms[1].rotation.x = -1.5 * no; sens[1].arms[1].rotation.z = -0.2 * no; sens[0].g.rotation.y = 0.3; sens[2].g.rotation.y = -0.3;
  ch.lid.rotation.x = -1.2 * (1 - shut); env.forEach((p, i) => { p.head.rotation.x = 0.35 * shut; p.arms[i].rotation.x = -0.7 * (1 - shut); });
});

// ============================================================ SET SEA: the survivors shipped to Sicily
const SEA = set({ sky: 'day', fog: [30, 160], ground: 'water' });
hills(SEA, { z: -120, h: [5, 12], colors: [0x8a9a6a, 0x9aa878] });
const boat = ship(SEA, { masts: 1, len: 11 }); const crew = Array.from({ length: 7 }, (_, i) => { const p = person({ ...ROMAN, robe: 0x8a3a30, trousers: 0x8a3a30 }); boat.g.add(p.g); p.g.position.set(-3.2 + i * 1.0, 1.82, (i % 2 ? 0.7 : -0.6)); p.g.rotation.y = -PI / 2 + 0.4; p.head.rotation.x = 0.35; return p; });
each((t) => { const k = lin(L(19) - 0.5, E(19) + 1, t); boat.g.position.set(lerp(-12, 6, k), 0.05 * Math.sin(t * 1.4), -6); boat.g.rotation.set(0.02 * Math.sin(t * 1.1), 0, 0.02 * Math.sin(t * 0.9)); });

// ============================================================ SET ZAMA: the plain near Zama, in Africa (line 23)
const ZAMA = set({ sky: 'day', fog: [30, 150], ground: 'sand' });
hills(ZAMA, { z: -110, colors: [0xc8a46a, 0xb8945a, 0xd4b07a] }); forest(ZAMA, scatter(14, -60, 60, -70, -35, [1.6, 2.6]), 'palm');
const ZR = group(ZAMA, 0, 0, -12, PI); crowd(ZR, ROMAN, { rows: 6, cols: 14, x: 0, z: 0, face: PI, t0: -1 }).forEach((q) => { q.im.frustumCulled = false; });
const zscip = person(SCIPIO); ZR.add(zscip.g); zscip.g.position.set(0, 0, -1.6); zscip.g.rotation.y = PI;
const zhann = person(HANN); ZAMA.add(zhann.g); zhann.g.position.set(1.6, 0, 3.8); zhann.g.rotation.y = PI;
const zline = Array.from({ length: 12 }, (_, i) => { const p = person(i % 2 ? AFR : { ...GAUL, shirt: 0x6a5a3a }); ZAMA.add(p.g); p.g.position.set(-6 + i * 1.1, 0, 0); p.g.rotation.y = PI; return p; });
each((t) => {
  const adv = smooth(at('officer', 2) - 0.3, E(22) + 0.4, t); ZR.position.z = lerp(-14, -6.5, adv);
  zscip.arms[1].rotation.x = -1.8 * smooth(at('officer', 2), at('officer', 2) + 0.4, t);
  zline.forEach((p, i) => { const back = smooth(at('beat') , E(22) + 0.4, t); p.g.position.z = back * 1.4; walkPose(p, t + i * 0.1, back > 0.02 && back < 0.98, 1.0); });
  zhann.head.rotation.x = 0.25 * smooth(at('beat'), E(22), t);
});

// ============================================================ shots (cut on words)
shot(0, FIELD, [[5.2, 2.1, 9.0], [0.4, 1.2, 0.6]], [[4.6, 2.0, 8.2], [0.3, 1.2, 0.4]]);                                      // behind Hannibal: the bulging line, the Romans far off
shot(at('bulging'), FIELD, [[0, 9, 10], [0, 0, -3]], [[0, 8.4, 8.6], [0, 0, -3.5]], { ease: 'out' });                 // from above: the curve toward the Romans
shot(L(1), FIELD, [[-5.0, 2.2, 8.0], [-10.2, 1.0, 0.5]], [[-5.6, 2.1, 7.2], [-10.2, 1.0, 0.5]]);                    // the Africans at one end, standing still
shot(L(2), G.set, [[0.6, 9.5, -0.6], [0.6, 0, -0.6]], [[1.2, 6.5, -1.0], [1.2, 0, -1.0]], { ease: 'out', up: 'map' });  // Italy; the pin at Cannae
shot(L(3), FIELD, [[0, 4, 10], [0, 1, -10]], [[0, 22, 18], [0, 0, -14]], { ease: 'inout' });                            // pull up: the size of the Roman army
shot(L(4), FIELD, [[-6.6, 1.6, -11.6], [2, 1.3, -18]], [[-5.6, 1.6, -11.2], [3, 1.3, -18]]);                            // along the Roman front ranks
shot(at('far'), FIELD, [[9, 3.0, 5.5], [-1, 0.8, -1]], [[8.4, 2.8, 4.8], [-1, 0.8, -1]]);                                   // Hannibal's thinner line
shot(L(5), CAMP, [[0.2, 1.9, 4.6], [0, 1.3, 0]], [[0.15, 1.8, 4.0], [0, 1.35, 0]]);
shot(at('turns'), CAMP, [[0.3, 1.7, 2.4], [0, 1.25, 0]], [[0.2, 1.7, 2.1], [0, 1.3, 0]]);                                    // the two consuls; the staff changes hands
shot(L(6), CAMP, [[-2.0, 1.8, 2.6], [-0.75, 1.6, 0]], [[-1.7, 1.75, 2.1], [-0.9, 1.7, 0]], { ease: 'out' });             // Varro raises the staff; the signal flag goes up
shot(L(7), CAMP, [[2.6, 1.8, 2.8], [0.75, 1.3, 0]], [[2.3, 1.75, 2.4], [0.75, 1.35, 0]]);                              // his colleague turns away
shot(L(8), B.set, [[0, 8.4, -0.9], [0, 0, -0.9]], [[0, 8.0, -0.9], [0, 0, -0.9]], { ease: 'out', up: 'map' });            // the diagram: the block deepens
shot(L(9), FIELD, [[9, 2.4, -1.5], [-1, 1.0, -14]], [[8, 2.3, 1.0], [-1, 1.0, -8]], { ease: 'linear' });                 // the block marches
shot(L(10), B.set, [[0, 8.4, -0.9], [0, 0, -0.9]], [[0, 8.0, -0.9], [0, 0, -0.9]], { ease: 'out', up: 'map' });           // the centre bends back
shot(at('pushed'), FIELD, [[0, 5.5, 10], [0, 0.6, -3]], [[0, 5.0, 9], [0, 0.6, -3]]);                                 // from behind the centre: it gives ground
shot(L(11), FIELD, [[-15.5, 2.2, 6.5], [-9.5, 1.0, -0.5]], [[-15.0, 2.1, 5.8], [-9.5, 1.0, -0.5]], { ease: 'out' });         // the end turns
shot(L(12), B.set, [[0, 8.4, -0.9], [0, 0, -0.9]], [[0, 8.0, -0.9], [0, 0, -0.9]], { ease: 'out', up: 'map' });           // arrows from both sides
shot(L(13), FIELD, [[-14, 1.4, -24], [0, 1.3, -14]], [[-12, 1.4, -23], [0, 1.3, -12]]);                                   // horsemen ride in behind
shot(at('came'), B.set, [[0, 8.4, -0.9], [0, 0, -0.9]], [[0, 8.0, -0.9], [0, 0, -0.9]], { ease: 'out', up: 'map' });   // the horsemen ride round behind
shot(SURR - 0.9, FIELD, [[0, 26, 12], [0, 0, -4]], [[0, 30, 14], [0, 0, -4]], { ease: 'out' });                          // from high above: the ring
shot(L(16), B.set, [[0, 8.4, -0.9], [0, 0, -0.9]], [[0, 8.0, -0.9], [0, 0, -0.9]], { ease: 'out', up: 'map' });           // the block turns grey
shot(L(17), FIELD, [[4, 2.0, 4], [-2, 0.3, -8]], [[2.6, 2.4, 3.4], [-2, 0.3, -9]]);                                       // the empty field; a rider leaves
shot(L(18), SENATE, [[2.4, 3.0, 6.4], [0, 1.2, -0.4]], [[2.0, 2.8, 5.4], [0, 1.3, -0.6]]);                               // the senate refuses the ransom
shot(L(19), SEA, [[1, 5.0, 16], [-1, 2.2, -6]], [[2.5, 4.8, 15], [1.5, 2.2, -6]]);                                             // the ship to Sicily
shot(at('away'), G.set, [[0.6, 5.4, 2.5], [0.6, 0, 2.5]], [[0.5, 5.0, 2.7], [0.5, 0, 2.7]], { ease: 'out', up: 'map' });   // the line to Sicily
shot(L(20), CAMP, [[11.6, 1.8, 3.0], [9, 1.5, -0.2]], [[10.8, 1.75, 2.3], [9, 1.6, -0.2]], { ease: 'out' });              // survivors; the young officer
shot(L(21), CAMP, [[19, 1.9, 8.5], [18, 1.3, 3.5]], [[22, 1.9, 8.5], [21, 1.3, 3.5]]);                                    // Scipio walks the line
shot(at('invade'), G.set, [[-0.2, 5.0, 2.6], [-0.2, 0, 2.6]], [[-0.3, 4.6, 2.8], [-0.3, 0, 2.8]], { ease: 'out', up: 'map' });   // the arrow to Africa
shot(L(22), G.set, [[-0.7, 4.4, 3.2], [-0.7, 0, 3.2]], [[-0.8, 3.9, 3.4], [-0.8, 0, 3.4]], { ease: 'out', up: 'map' });   // the Zama pin
shot(at('officer', 2), ZAMA, [[5.2, 2.1, 9.0], [0.4, 1.2, 0.6]], [[4.6, 2.0, 8.2], [0.3, 1.2, 0.4]]);                              // Zama: behind Hannibal again, Scipio's line comes on

// ------------------------------------------------------------ overlays
flash(L(2)); flash(L(3)); flash(L(5)); flash(L(8), { o: 0.6 }); flash(TURN, { d: 0.12, o: 0.5 }); flash(L(17)); flash(L(18)); flash(at('officer', 2));
year('216 BC', at('two-sixteen'), at('two-sixteen') + 3);
year('202 BC', at('two-oh-two'), at('two-oh-two') + 3);
label('Hannibal', 1.0, at('bulging') - 0.1, { x: 0.1, y: 0.2 });
label('Cannae', at('cannae') + 0.2, L(3) - 0.1, { x: 0.52, y: 0.36 });
label('Polybius, Histories 3', at('polybius'), L(5) - 0.1, { x: 0.1, y: 0.2 });
label('Varro', at("varro's"), L(7) - 0.1, { x: 0.1, y: 0.2 });
label('Sicily', at('away') + 0.3, L(20) - 0.1, { x: 0.12, y: 0.25 });
label('Scipio', at('scipio'), L(21) - 0.1, { x: 0.1, y: 0.2 });
label('Zama', at('zama'), at('officer', 2) - 0.05, { x: 0.12, y: 0.4 });
emph('weakest', ['best', 1], 'deeper', 'turned', 'surrounded', 'ransom', 'scipio', ['hannibal', 3]);
