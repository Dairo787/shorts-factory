// "The Road Hung Over The Danube" (the Iron Gates gorge, AD 100 to 1969). Trajan's army cuts a notch into the cliff and widens the old
// narrow towpath with wooden beams; the plaque on the cliff (Tabula Traiana); rapids downstream, the channel of 101,
// Dacia on the map; then the dam lake rises, the plaque is cut out and set higher, and the last shot echoes the first.
// Sets: GORGE (ancient and modern, one set changed by time), RIVER (rapids, channel), M (the map table).
// No battle, no blood. Trajan is a generic Roman commander, never a likeness. The plaques carry scribble rows, never letters.
// The dam is a plain grey wall: no flags, no names, no logos.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, tex, col, px, noise, T, box, plane, cyl,
  ball, group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, rowboat, puff, splash, mapTable, shot, flash, label, year,
  emph } = window.LP;

const L = (i) => lineStart(i);
const MODERN = L(11), RISE0 = L(15) - 0.2, RISE1 = lineEnd(15) + 0.4;

// ------------------------------------------------------------ materials
const rockTex = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x8c7f6c, 0.09);
  for (let k = 0; k < 9; k++) { const x = rnd() * 30 | 0, y = rnd() * 30 | 0; px(g, x, y, col(0x5e5446), 2 + (rnd() * 5 | 0), 1); }
  for (let k = 0; k < 6; k++) px(g, rnd() * 30 | 0, rnd() * 30 | 0, col(0xa89a84), 3, 1); });
rockTex.repeat.set(1, 1);
const rockM = (sx, sy, c = 0xffffff) => { const t = rockTex.clone(); t.needsUpdate = true; t.repeat.set(sx, sy); return lam({ map: t, color: c }); };
const plaqueTex = tex(48, 24, (g) => {   // a framed stone tablet: border, six rows of worn scribble (never readable letters)
  noise(g, 0, 0, 48, 24, 0xcbbfa4, 0.05);
  px(g, 0, 0, col(0x7a6e5a), 48, 2); px(g, 0, 22, col(0x7a6e5a), 48, 2); px(g, 0, 0, col(0x7a6e5a), 2, 24); px(g, 46, 0, col(0x7a6e5a), 2, 24);
  for (let r = 0; r < 6; r++) for (let x = 5; x < 43; x++) if (rnd() > 0.35) px(g, x, 4 + r * 3, col(0x5a5040, 0.9 + rnd() * 0.2), 1, 1 + (rnd() > 0.7 ? 1 : 0));
});
const plaqueM = lam({ map: plaqueTex, emissive: 0x1a160e });
const beamM = lam({ map: T.plank, color: 0x9a7048 }), plankM = lam({ map: T.deck, color: 0xc8a878 }), holeM = lam(0x1c1712);
const PX = 6, PY0 = 6.6, PY1 = 9.6, PZ = -5.96;
const LEG = { ...OUTFIT.legionary }, TRAJAN = { ...OUTFIT.legionary, cape: 0x6a2a6a, armour: 0xb8a070, robe: 0xe8dcc0, trousers: 0xe8dcc0, crest: 0x6a2a6a };
const WORKER = { shirt: 0xd8702a, trousers: 0x2c3a58, belt: 0x1a1612, hat: 'helmet', hatM: 0xe8c838, hair: 0x3a2818 };
const mkWater = (c = 0xb8c8cc) => { const t = T.water.clone(); t.needsUpdate = true; return { t, m: lam({ map: t, color: c }) }; };

// ============================================================ SET GORGE: the Iron Gates (ancient until L13, then modern)
const G = set({ sky: 'day', fog: [40, 190], ground: null });
const RX0 = -12, NB = 30, BX = (i) => RX0 + i * 1.5;   // beam stretch x = -12 .. 31.5; the old towpath runs the whole cliff
// north cliff: lower block (towpath ledge on top at y 3, front at z -5.1), upper cliff (front at z -6 outside the stretch)
box(G, 420, 12, 20, rockM(60, 2), 0, -3, -15.1);
box(G, 420 / 2 - 12.75 - 0, 64, 20, rockM(30, 9), -(12.75 + (210 - 12.75) / 2), 35, -16);
box(G, 210 - 32.25, 64, 20, rockM(25, 9), 32.25 + (210 - 32.25) / 2, 35, -16);
box(G, 45, 61.5, 20, rockM(6, 9), (RX0 - 0.75 + 32.25) / 2, 36.25, -16);           // over the cut: from y 5.5 up, front at z -6 (an overhang)
box(G, 45, 2.5, 20, rockM(6, 0.5, 0xd8d0c0), (RX0 - 0.75 + 32.25) / 2, 4.25, -16.8);   // the back of the cut, front at z -6.8
const band = Array.from({ length: NB }, (_, i) => box(G, 1.5, 2.5, 0.8, rockM(0.3, 0.4), BX(i), 4.25, -6.4));   // rock still to cut
for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 300, y = 9 + rnd() * 50; if (x > -16 && x < 36 && y < 14) continue;   // crags
  box(G, 2 + rnd() * 6, 2 + rnd() * 7, 1.5 + rnd() * 2, rockM(1, 1, 0xe8e0d0), x, y, -6.2 + rnd() * 0.8, 0, rnd() * 0.3, (rnd() - 0.5) * 0.4); }
// south cliff across the river and a far bend downstream
box(G, 420, 70, 20, rockM(60, 10, 0xd8ccb8), 0, 32, 24);
for (let i = 0; i < 50; i++) box(G, 3 + rnd() * 7, 3 + rnd() * 8, 2, rockM(1, 1, 0xd0c4b0), (rnd() - 0.5) * 300, 4 + rnd() * 55, 13.6 - rnd() * 0.8, 0, rnd() * 0.3, (rnd() - 0.5) * 0.4);
forest(G, [...scatter(60, -150, 150, -24, -8, [2, 3.4], () => true, 66), ...scatter(60, -150, 150, 16, 32, [2, 3.4], () => true, 67)]);
const GW = mkWater(); const gWater = plane(G, 420, 30, GW.m, 0, 0, 4, -PI / 2, 0, 140, 10, 40, 6);
// beams (set into sockets in the lower face) and the planks laid on them; the socket holes show once the beams are gone
const beams = [], planks = [];
for (let i = 0; i < NB; i++) {
  box(G, 0.26, 0.26, 0.04, holeM, BX(i), 2.72, -5.08);
  beams.push(box(G, 0.22, 0.22, 2.2, beamM, BX(i), 2.72, -4.1));
  planks.push(box(G, 1.52, 0.12, 1.6, plankM, BX(i), 3.06, -4.3));
}
const T_BEAM = (i) => i <= 8 ? -10 : i === 9 ? 0.2 : at('beams', 2) + (i - 10) * 0.11;   // i 9 (x 1.5) is the beam lowered in the first shot
const T_PLANK = (i) => i <= 8 ? -10 : at('widen') - 0.3 + (i - 9) * 0.08;
const T_CUT = (i) => i <= 9 ? -10 : L(4) + 0.3 + (i - 10) * 0.07;
// soldiers: two lower the beam (first shot), a third brings a plank; in L05 three cut the rock
const sold = [0, 1, 2].map(() => { const p = person(LEG); G.add(p.g); return p; });
const cutters = [0, 1, 2].map(() => { const p = person(LEG); G.add(p.g); return p; });
const pick = (p) => { const g = group(p.hands[1]); cyl(g, 0.03, 0.03, 0.8, 5, lam(0x6a4a2c), 0, -0.1, 0.25, PI / 2 - 0.3); box(g, 0.06, 0.4, 0.06, lam(0x8a8a8a), 0, -0.1, 0.62); return g; };
cutters.forEach(pick);
const carried = box(G, 1.4, 0.12, 0.5, plankM, 0, 0, 0);
for (const [k, x] of [[0, 9], [1, 12], [2, 15]]) puff(G, x, 4.3, -5.9, L(4) + 0.5 + k * 0.5, { n: 6, color: 0xd8ccb4, size: 0.7, hold: 0.3, life: 2, dx: 0.6, dz: 0.4 });
// the towpath man (L04): walks the narrow ledge far upstream with a rope to a boat
const tower = person({ ...OUTFIT.peasant, hair: 0x4a3020 }); G.add(tower.g);
const tBoat = rowboat(G); tBoat.rotation.y = PI / 2;
const rope = box(G, 0.03, 0.03, 1, lam(0x3a3028), 0, 0, 0);
// the column on the finished road (L06) led by Trajan; the carver and his ladder at the plaque (L07)
const column = Array.from({ length: 9 }, () => { const p = person(LEG); G.add(p.g); return p; });
const traj = person(TRAJAN); G.add(traj.g);
const carver = person({ ...LEG, hat: undefined, armour: undefined }); G.add(carver.g);
const ladder = group(G, PX + 2.05, 3.0, -5.85); for (const s of [-1, 1]) cyl(ladder, 0.04, 0.04, 3.2, 4, lam(0x7a5a3a), s * 0.25, 1.6, 0);
for (let k = 0; k < 6; k++) box(ladder, 0.5, 0.05, 0.05, lam(0x7a5a3a), 0, 0.3 + k * 0.5, 0); ladder.rotation.x = -0.18;
// the plaque, above the road on the overhang; its cut socket stays when it is lifted out; the new socket higher up
const plaque = group(G, PX, PY0, PZ);
box(plaque, 3.3, 1.5, 0.1, plaqueM, 0, 0, 0.05); box(plaque, 3.6, 0.16, 0.2, lam(0xb0a48a), 0, 0.82, 0.08); box(plaque, 3.6, 0.16, 0.2, lam(0xb0a48a), 0, -0.82, 0.08);
box(plaque, 3.7, 1.9, 0.5, rockM(0.6, 0.3, 0xd0c8b8), 0, 0, -0.26);   // the block of rock it is cut out with
const oldSocket = box(G, 3.5, 1.7, 0.05, lam(0x5a4e40), PX, PY0, -5.97);
// modern things: workers with a saw, a crane barge, the dam far downstream, a small boat at the end
const workers = [0, 1].map(() => { const p = person(WORKER); G.add(p.g); const h = group(p.hands[1]); cyl(h, 0.03, 0.03, 0.4, 5, lam(0x6a4a2c), 0, -0.05, 0.15, PI / 2); box(h, 0.12, 0.12, 0.2, lam(0x5a5a60), 0, -0.05, 0.36); const c = group(p.hands[0]); box(c, 0.04, 0.04, 0.35, lam(0x9a9aa0), 0, 0, 0.18); return p; });

const sparks = Array.from({ length: 10 }, () => box(G, 0.06, 0.06, 0.06, basic(0xffd060), 0, 0, 0));
const barge = group(G, PX, 0, -0.6), cableTop = V(0, 15, -3.6);
{ box(barge, 7, 1.2, 4.5, lam(0x4a5058), 0, 0.3, 0); box(barge, 2.2, 1.6, 1.8, lam(0xd8d8d0), 2.2, 1.6, 1.0);
  const mast = group(barge, -1.6, 0.9, 0.8); for (let k = 0; k < 7; k++) box(mast, 0.6, 2, 0.6, lam(0xd8a830), 0, 1 + k * 2, 0);
  const jib = group(barge, -1.6, 14.6, 0.8); box(jib, 0.5, 0.5, 6.4, lam(0xd8a830), 0, 0, -2.4); }
const cable = box(G, 0.05, 1, 0.05, lam(0x222222), 0, 0, 0);
const dam = group(G, 115, 0, 4); box(dam, 6, 50, 26, lam({ map: T.plaster, color: 0xa8a8a0 }), 0, 10, 0); for (let k = 0; k < 6; k++) box(dam, 6.4, 0.6, 26, lam(0x8a8a84), 0, 6 + k * 5, 0);
const mboat = group(G); box(mboat, 3.2, 0.7, 1.3, lam(0xe8e8e0), 0, 0.2, 0); box(mboat, 1.2, 0.8, 1.0, lam(0x3a5a7a), -0.4, 0.9, 0); box(mboat, 0.5, 0.25, 1.2, lam(0xc83a2a), 1.3, 0.55, 0);
const waterY = (t) => t < RISE0 ? 1.0 * smooth(L(12), L(13), t) : lerp(1.0, 7.6, smooth(RISE0, RISE1, t));
const plaqueY = (t) => lerp(PY0, PY1, smooth(at('set', 2) - 0.3, at('higher') + 0.2, t));
const plaqueOut = (t) => smooth(L(14) - 0.4, at('set', 2), t) * (1 - smooth(at('higher') - 0.2, at('higher') + 0.4, t));
each((t) => {
  const old = t < MODERN, wy = waterY(t);
  gWater.position.y = wy; GW.t.offset.set(t * 0.03, t * 0.01);
  beams.forEach((b, i) => { const k = smooth(T_BEAM(i), T_BEAM(i) + (i === 9 ? 2.2 : 0.35), t); b.visible = old && k > 0;
    b.position.y = i === 9 ? lerp(4.0, 2.72, k) : 2.72; b.position.z = i === 9 ? -4.1 : lerp(-2.6, -4.1, k); });
  planks.forEach((p, i) => { const k = lin(T_PLANK(i), T_PLANK(i) + 0.25, t); p.visible = old && k > 0; p.position.y = 3.06 + (1 - k) * 0.6; });
  band.forEach((b, i) => { b.visible = !(t > T_CUT(i) + 0.35); });
  // first shot: two soldiers lower beam 9 into its sockets, a third waits with a plank
  const first = t < L(1);
  sold.forEach((p, i) => { p.g.visible = first; const lower = smooth(0.2, 2.4, t);
    if (i < 2) { p.g.position.set(BX(9) + (i ? 0.75 : -0.75), 3.12, -5.25); p.g.rotation.y = 0; walkPose(p, t, false);
      for (const a of p.arms) a.rotation.x = lerp(-1.25, -0.75, lower); p.head.rotation.x = 0.35; }
    else { p.g.position.set(BX(7), 3.12, -5.0); p.g.rotation.y = PI / 2 + 0.3; walkPose(p, t, false); for (const a of p.arms) a.rotation.x = -1.0; } });
  carried.visible = first; carried.position.set(BX(7) + 0.45, 4.1, -4.95); carried.rotation.y = 0.3;
  // L05: three soldiers swing picks at the rock
  cutters.forEach((p, i) => { p.g.visible = t >= L(4) - 0.1 && t < L(5); p.g.position.set(BX(11) + i * 3.2, 3.12, -5.3); p.g.rotation.y = PI; walkPose(p, t, false);
    const sw = Math.sin(t * 9 + i * 1.7); p.arms[1].rotation.x = -2.2 + 0.9 * sw; p.arms[0].rotation.x = -1.4 + 0.5 * sw; });
  // L04: the towpath man pulls a boat along the narrow ledge, far upstream (x -46)
  const tow = t >= L(3) - 0.1 && t < L(4); tower.g.visible = tBoat.visible = rope.visible = tow;
  if (tow) { const x = -46 + 1.1 * (t - L(3)); tower.g.position.set(x, 3.0, -5.55); tower.g.rotation.y = PI / 2 - 0.25; walkPose(tower, t, true, 1.1);
    tower.arms[0].rotation.x = tower.arms[1].rotation.x = -0.4; tower.g.rotation.z = -0.12;
    tBoat.position.set(x - 6, 0.05 + 0.04 * Math.sin(t * 2), 0.4); tBoat.rotation.z = 0.03 * Math.sin(t * 1.7);
    const a = V(x - 0.25, 4.15, -5.4), b = V(x - 4.6, 0.6, 0.4); rope.position.copy(a).add(b).multiplyScalar(0.5); rope.scale.z = a.distanceTo(b); rope.lookAt(b); }
  // L06: the column marches along the finished road, Trajan at its head; L07: Trajan below the plaque
  const march = t >= L(5) - 0.1 && t < L(6);
  column.forEach((p, i) => { p.g.visible = march; const x = -9 + 1.4 * (t - L(5)) - i * 1.25; p.g.position.set(x, 3.12, -4.6 + (i % 2) * 0.55); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.2, true, 1.6); });
  traj.g.visible = march;
  if (march) { traj.g.position.set(-7.2 + 1.4 * (t - L(5)), 3.12, -4.35); traj.g.rotation.y = PI / 2; walkPose(traj, t, true, 1.6); traj.head.rotation.x = 0; }
  carver.g.visible = t >= L(6) - 0.1 && t < L(7); carver.g.position.set(PX + 2.05, 4.6, -5.35); carver.g.rotation.y = PI + 0.9; walkPose(carver, t, false);
  carver.arms[1].rotation.x = -2.3 + 0.5 * Math.abs(Math.sin(t * 8)); carver.arms[0].rotation.x = -2.0;
  ladder.visible = carver.g.visible;
  // modern: workers cut round the plaque (L16), the barge crane lifts it (L17), the lake rises (L18)
  const cutting = t >= L(13) - 0.1 && t < L(14);
  workers.forEach((p, i) => { p.g.visible = cutting; p.g.position.set(PX + (i ? 2.0 : -2.0), 3.12, -5.0); p.g.rotation.y = PI + (i ? 0.4 : -0.4); walkPose(p, t, false);
    p.arms[1].rotation.x = -2.3 + 0.5 * Math.abs(Math.sin(t * 9 + i)); p.arms[0].rotation.x = -1.7; });
  sparks.forEach((s, i) => { const k = ((t * 2.2 + i / 10) % 1), sd = i % 2 ? 1 : -1; s.visible = cutting; s.position.set(PX + sd * 1.85 + 0.2 * Math.cos(i), PY0 - 0.2 + k * 0.6, -5.6 + k * 0.7); });
  barge.visible = cable.visible = t >= L(13) && t < L(15) + 0.6; barge.position.y = wy + 0.1 * Math.sin(t * 1.3); barge.rotation.z = 0.01 * Math.sin(t);
  const py = plaqueY(t), out = plaqueOut(t);
  plaque.position.set(PX, py, PZ + 0.7 * out); plaque.visible = t >= L(6) - 0.1; oldSocket.visible = py > PY0 + 0.05 || out > 0.02;
  { const top = barge.localToWorld(cableTop.clone()), bot = V(PX, py + 0.9, PZ + 0.7 * out); cable.position.copy(top).add(bot).multiplyScalar(0.5); cable.scale.y = Math.max(0.01, top.y - bot.y); }
  dam.visible = !old;
  mboat.visible = t >= at('only') - 0.1; mboat.position.set(lerp(-1, 12, lin(at('only'), lineEnd(16) + 0.6, t)), wy + 0.05 * Math.sin(t * 2), -2.6);
});

// ============================================================ SET RIVER: rapids, the channel (101) (L08-L10)
const R = set({ sky: 'day', fog: [30, 160], ground: 'grass' });
const RW = mkWater(); plane(R, 420, 40, RW.m, 0, 0.05, -18, -PI / 2, 0, 140, 13, 40, 6);
hills(R, { z: -80, colors: [0x7a8a6a, 0x8a9676, 0x6e806a] }); forest(R, scatter(80, -120, 120, 14, 50, [1.5, 2.8]), 'oak');
const rocks = [], foam = [];
for (let i = 0; i < 26; i++) { const x = -8 + rnd() * 20, z = -1.5 - rnd() * 9; rocks.push(ball(R, 0.4 + rnd() * 0.6, lam(0x4a4a4a), x, 0.05, z)); }
for (let i = 0; i < 60; i++) foam.push({ m: box(R, 0.22, 0.07, 0.22, basic(0xf4f8f8), 0, 0, 0), x: -9 + rnd() * 22, z: -1 - rnd() * 10, ph: rnd() * 6 });
const rBoat = rowboat(R); rBoat.rotation.y = PI / 2;
const chSoil = plane(R, 30, 3, lam({ map: T.soil }), 0, 0.07, 3, -PI / 2, 0, 10, 1);
for (let x = -14; x <= 14; x += 1.6) box(R, 1.4, 0.3, 0.8, lam({ map: T.dirt }), x + rnd() * 0.4, 0.15, 6.2);
const CH = mkWater(0xc8d8dc), chWater = plane(R, 30, 2.6, CH.m, 0, 0.1, 3, -PI / 2, 0, 10, 1);
const diggers = [0, 1, 2, 3].map(() => { const p = person(LEG); R.add(p.g); return p; });
const spade = (p) => { const g = group(p.hands[1]); cyl(g, 0.025, 0.025, 1.0, 5, lam(0x7a5a3a), 0, -0.2, 0); box(g, 0.22, 0.28, 0.04, lam(0x8a8a8a), 0, -0.8, 0); return g; };
diggers.forEach(spade);
const cBoat = rowboat(R); cBoat.rotation.y = PI / 2;
each((t) => {
  RW.t.offset.set(t * 0.08, t * 0.01); CH.t.offset.set(t * 0.05, 0);
  foam.forEach((f) => { const k = (t * 0.9 + f.ph) % 1; f.m.position.set(f.x + k * 1.2, 0.12 + 0.1 * Math.abs(Math.sin(t * 6 + f.ph)), f.z); f.m.scale.setScalar(0.6 + 0.6 * Math.sin(k * PI)); });
  rBoat.position.set(1.5 + 0.5 * Math.sin(t * 1.3), 0.1 + 0.12 * Math.sin(t * 5), -4.5); rBoat.rotation.z = 0.22 * Math.sin(t * 4.2); rBoat.rotation.x = 0.12 * Math.sin(t * 3.1);
  diggers.forEach((p, i) => { p.g.visible = t >= L(9) - 0.1 && t < at('channel', 1) + 0.6; p.g.position.set(-5 + i * 3.0, 0, 3.0); p.g.rotation.y = 0.2 * (i - 1.5); walkPose(p, t, false);
    const d = Math.sin(t * 5 + i * 1.3); p.arms[1].rotation.x = -0.9 + 0.6 * d; p.arms[0].rotation.x = -0.8 + 0.5 * d; p.g.rotation.x = 0.25 + 0.1 * d; });
  const fill = smooth(at('channel', 1) - 0.2, at('channel', 1) + 1.6, t); chWater.visible = fill > 0.01; chWater.scale.x = Math.max(0.01, fill); chWater.position.x = -15 + 15 * fill;
  cBoat.visible = false;
});

// ============================================================ SET M: the map (L02, L13)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [2.2, -5.2], [2.5, -3.0], [2.2, -1.2], [2.9, 0.4], [2.6, 2.4], [3.2, 3.8], [3.2, 5.2], [-3.2, 5.2]]);
const DANUBE = [[-3.2, 0.9], [-2.4, 0.6], [-1.5, 1.0], [-0.7, 0.7], [-0.1, 1.1], [0.6, 0.8], [1.3, 1.3], [2.0, 1.1], [2.75, 1.5]];
const rome = M.region([[-3.15, 1.15], [-2.4, 0.85], [-1.5, 1.25], [-0.7, 0.95], [-0.1, 1.35], [0.6, 1.05], [1.3, 1.55], [2.0, 1.35], [2.65, 1.75], [2.95, 2.6], [3.15, 3.9], [3.15, 5.15], [-3.15, 5.15]], 0xb85a44);
const dacia = M.region([[-1.7, -1.6], [-0.6, -2.7], [0.9, -2.9], [2.0, -2.2], [2.1, -1.0], [2.0, 0.85], [1.3, 1.05], [0.6, 0.55], [-0.1, 0.85], [-0.7, 0.45], [-1.5, 0.75], [-2.0, -0.3]], 0xd0b050);
M.line(DANUBE, { dashed: false, color: 0x3b64a0, width: 0.09 });
M.line([[0.2, 2.6], [0.4, 1.6], [0.6, 0.2], [0.7, -1.4]], { t0: at('north'), t1: at('north') + 0.9, arrow: true, color: 0xffffff, width: 0.07, until: L(2) });
M.line([[0.2, 2.6], [0.5, 1.2], [0.8, -0.4], [0.9, -2.0]], { t0: at('crossed'), t1: at('crossed') + 0.7, arrow: true, color: 0xffffff, width: 0.07 });
M.pin(0.6, 0.8, { t0: at('kingdom') });
M.tint(dacia, [[-1, 0xd0b050], [at('fell'), 0xb85a44]]);

// ============================================================ shots
const sm = (k) => smooth(0.1, 0.9, k);
const BW = BX(9);
shot(0, G, [[BW + 3.4, 4.6, 0.6], [BW - 0.3, 3.4, -5.0]], [[BW + 2.8, 4.5, -0.3], [BW - 0.2, 3.5, -5.0]]);                                  // two soldiers lower a beam on the ledge
shot(at('beams', 1), G, [[BW - 3.5, 0.9, -1.6], [BW + 2, 3.0, -4.6]], [[BW - 2.6, 0.9, -1.4], [BW + 2.8, 3.0, -4.6]]);                    // under the beams, over the water
shot(L(1), M.set, [[0, 6.8, 0.6], [0, 0, 0.2]], [[0, 5.6, 0.2], [0, 0, -0.2]], { ease: 'out', up: 'map' });                              // the map: Rome, the Danube, the arrow north
shot(L(2), G, [[-20, 6, 9], [30, 12, -2]], [[-24, 5, 9], [30, 18, -2]], { ease: 'inout' });                                               // the gorge from mid-river
shot(at('cliffs'), G, [[-2, 1.5, 12.5], [0, 8, -6]], [[-2, 1.5, 12.5], [0, 34, -6]], { ease: sm });                                                // tilt up the cliff
shot(L(3), G, [[-40.5, 4.8, 1.8], [-44.5, 3.4, -5.0]], [[-38.5, 4.8, 1.6], [-42.5, 3.4, -5.0]]);                                                // the towpath man and his boat
shot(at('narrow'), G, [[-38.6, 4.9, -1.6], [-42.6, 4.1, -5.5]], [[-37.8, 4.9, -1.7], [-41.6, 4.1, -5.5]]);                                // close on the narrow ledge
shot(L(4), G, [[BX(15) + 2, 4.9, -1.6], [BX(13), 4.2, -6]], [[BX(15) + 1.2, 4.8, -2.0], [BX(13), 4.2, -6]]);                                         // soldiers cut the rock
shot(at('beams', 2), G, [[BX(10) - 2, 2.2, -1.0], [BX(16), 2.8, -4.6]], [[BX(10) - 1, 2.2, -1.2], [BX(20), 2.8, -4.6]]);                  // beams slide into place
shot(at('widen'), G, [[BX(4), 5.4, -3.8], [BX(22), 3.0, -4.6]], [[BX(6), 5.0, -3.8], [BX(24), 3.0, -4.6]]);                               // planks laid along the road
shot(L(5), G, [[-3.5, 4.8, 0.4], [-7.4, 3.8, -4.6]], [[-0.5, 4.8, 0.6], [-3.4, 3.8, -4.6]]);                                                   // the column marches, Trajan leads
shot(L(6), G, [[PX + 3.4, 5.0, 1.6], [PX + 0.9, 5.8, -5.6]], [[PX + 3.0, 5.0, 0.8], [PX + 0.9, 5.8, -5.6]]);                                                  // Trajan below the plaque, the carver
shot(at('plaque', 1), G, [[PX, 6.7, -1.2], [PX, 6.3, -6]], [[PX, 6.7, -2.0], [PX, 6.3, -6]], { ease: 'out' });                            // the plaque
shot(L(7), R, [[-6, 5.5, 10], [3, 0, -6]], [[-4, 5.0, 9], [3, 0, -6]]);                                                                   // the river downstream: white water
shot(L(8), R, [[-2, 1.6, 1.0], [1.6, 0.4, -4.5]], [[-1.4, 1.5, 0.6], [1.6, 0.4, -4.5]]);                                                  // a boat bucks in the rapids
shot(L(9), R, [[-0.5, 4.6, 12.5], [-0.5, 0.9, 3.0]], [[0.3, 4.4, 11.6], [-0.5, 0.9, 3.0]]);                                                         // soldiers dig the channel
shot(at('channel', 1), R, [[-16, 2.4, 6.5], [0, 0, 3]], [[-14, 2.2, 6.2], [2, 0, 3]]);                                                     // water runs into it
shot(L(10), M.set, [[0, 6.4, 0.2], [0, 0, -0.4]], [[0, 5.4, 0], [0, 0, -0.8]], { ease: 'out', up: 'map' });                               // across the river, Dacia turns red
shot(L(11), G, [[BW + 5, 5.4, 3.5], [BW - 2, 3.4, -5.2]], [[BW + 6, 5.6, 4.5], [BW - 1, 3.4, -5.2]]);                                   // modern: the beams gone, only holes
shot(at('planned'), G, [[20, 6, 2], [115, 12, 4]], [[24, 6, 2], [115, 12, 4]]);                                                               // the dam downstream
shot(L(12), G, [[PX + 4.5, 4.6, 3.0], [PX, 3.8, -6]], [[PX + 3.5, 4.6, 2.0], [PX, 4.0, -6]]);                                              // water below the ledge and the plaque
shot(L(13), G, [[PX + 1.5, 5.8, 4.0], [PX, 5.2, -6]], [[PX + 1.2, 5.8, 3.2], [PX, 5.2, -6]]);
shot(at('whole'), G, [[PX - 3.6, 5.3, -1.6], [PX - 0.9, 5.6, -6]], [[PX - 3.2, 5.3, -2.0], [PX - 0.9, 5.6, -6]]);                                           // workers chisel it out
shot(L(14), G, [[PX + 9, 8.0, 7], [PX, 7.5, -4]], [[PX + 8, 8.6, 6], [PX, 8.3, -4]]);                                                     // the crane lifts it higher
shot(L(15), G, [[PX - 7, 6.5, 6], [PX, 4.0, -5]], [[PX - 8, 8.0, 8], [PX, 5.5, -5]], { ease: 'out' });                                      // the lake rises over the ledge
shot(L(16), G, [[PX + 4, 10.4, 3.2], [PX - 0.5, 8.6, -5.6]], [[PX + 3.4, 10.0, 2.2], [PX - 0.3, 8.8, -5.6]]);
shot(at('only'), G, [[PX - 9, 9.5, 9], [PX + 2, 7.6, -4]], [[PX - 10, 10.5, 11], [PX + 2, 7.6, -4]], { ease: 'out' });                            // echo: the plaque above the water, a boat

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(2)); flash(L(7)); flash(L(10)); flash(L(11), { d: 0.3, o: 0.9 });
year('100 AD', at('year'), at('year') + 3);
year('101 AD', L(9), L(9) + 3);
label('Dacia', at('dacia') + 0.1, L(2) - 0.1, { x: 0.5, y: 0.3 });
label('Iron Gates', at('iron'), at('cliffs') - 0.05, { x: 0.1, y: 0.2 });
label('Trajan', at('year') + 0.6, L(6) - 0.1, { x: 0.1, y: 0.2 });
label('Tabula Traiana', at('plaque', 1), L(7) - 0.1, { x: 0.1, y: 0.2 });
emph(['beams', 1], 'narrow', 'finished', 'rapids', 'channel', 'drown', 'higher', 'boat');
