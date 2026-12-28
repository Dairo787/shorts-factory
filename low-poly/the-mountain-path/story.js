// "The Immortals Took The Mountain Path" (Thermopylae, 480 BC, Herodotus 7.211-225). Suspense by dramatic irony: the first frame
// is the night climb, so the viewer knows the Persians are coming before the Phocian guard or Leonidas do.
// Sets: MTN (the mountain at night), TOP (the same mountain at dawn, the Phocian post), PASS (the narrow road between cliff and
// sea, the king's throne, the last hill), CAMP (the Persian camp at dusk), M (the map). Everyone is a generic figure, never a likeness.
// Tone: nobody is hit on screen. Arrows land in the ground; Leonidas' death is said, never shown; the last stand is a ring round a hill.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, uvs, box, plane, cyl, ball, group, each,
  set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, tent, campfire, crowd, spear, shield, notice, mapTable, shot, flash, label,
  year, emph } = window.LP;

const L = (i) => lineStart(i);

// ------------------------------------------------------------ outfits (plain colours, no emblems)
const IMM = { shirt: 0xc8963e, sleeve: 0xc8963e, trousers: 0x6a3a5a, belt: 0x3a2a1e, hat: 'turban', hatM: 0xe8dcc0, beard: true, hair: 0x1a1410, skin: SKIN.tan };
const CMDR = { ...IMM, shirt: 0x8a2a3a, sleeve: 0x8a2a3a, cape: 0x5a2a4a };
const GRK = { shirt: 0xa83a2a, trousers: 0xc88a5e, boots: 0x5a3a20, belt: 0x4a3020, hat: 'helmet', hatM: 0xb08a3a, beard: true, hair: 0x3a2818 };
const PHO = { ...GRK, shirt: 0x4a6a8a };
const LEO = { ...GRK, hat: 'roman', crest: 0xb02a2a, cape: 0xa82a24, shirt: 0x8a2a22 };
const KING = { robe: 0x5a2a7a, trousers: 0x3a2a3a, cape: 0xc8a040, hat: 'crown', belt: 0xd8a83a, hair: 0x1a1410, beard: true, skin: SKIN.tan };
const GUIDE = { shirt: 0x7a6a4a, trousers: 0x5a4a3a, belt: 0x2a1c12, hair: 0x4a3020, beard: true };
const wicker = (p) => { const g = group(p.g, 0.05, 1.05, 0.26); box(g, 0.42, 0.62, 0.05, lam({ map: T.thatch, color: 0xc8a870 }), 0, 0, 0); return g; };
const hopShield = (p, c = 0xb8903a) => { const g = group(p.g, 0.02, 1.12, 0.3); shield(g, c); return g; };
const armed = (o, { sp = true, sh = 'wicker', c } = {}) => { const p = person(o); if (sp) { const s = spear(p.hands[1]); s.rotation.x = 0.15; } if (sh === 'wicker') wicker(p); else if (sh) hopShield(p, c); return p; };

// ============================================================ the mountain (built twice: night climb, dawn summit)
const px = (z) => 1.2 * Math.sin(z * 0.12);                                                   // the path's centre line
const H = (x, z) => { const top = z <= -34 && z >= -52;
  const base = z > 10 ? 0 : z > -34 ? (10 - z) * 0.33 : z >= -52 ? 14.52 : 14.52 - (-52 - z) * 0.33;
  return base + (top ? 0.08 : 0.4) * Math.sin(x * 0.5 + z * 0.3) + 0.012 * x * x; };
function mountain(sky) {
  const S = set({ sky, fog: sky === 'night' ? [14, 70] : [22, 110], ground: null });
  const g = new THREE.PlaneGeometry(120, 120, 60, 60); g.rotateX(-PI / 2); g.translate(0, 0, -20);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); S.add(new THREE.Mesh(uvs(g, 30, 30), lam({ map: T.grass, color: sky === 'night' ? 0x9aa890 : 0xc8c0a0 })));
  const pth = new THREE.PlaneGeometry(2.2, 120, 1, 120); pth.rotateX(-PI / 2); pth.translate(0, 0, -20);   // the bare path
  const q = pth.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i), x = q.getX(i) + px(z); q.setX(i, x); q.setY(i, H(x, z) + 0.04); }
  pth.computeVertexNormals(); S.add(new THREE.Mesh(uvs(pth, 1, 40), lam({ map: T.dirt, color: 0xb09878 })));
  const oaks = forest(S, scatter(320, -45, 45, -70, 16, [1.7, 2.8], (x, z) => Math.abs(x - px(z)) > (z > -12 ? 3.8 : 2.3) && !(z < -33 && z > -54 && Math.abs(x) < 14)).map(([x, z, k]) => [x, z, k, H(x, z) - 0.1]), 'oak');
  hills(S, { z: -140, h: [20, 40], colors: [0x5a6a6a, 0x6a7a78, 0x4e5e5e] });
  return { S, oaks };
}
const placeOn = (p, x, z, ry) => { p.g.position.set(x, H(x, z), z); p.g.rotation.y = ry; };

// ------------------------------------------------------------ MTN: night (L01, L11, L27)
const MTN = mountain('night').S;
const colN = Array.from({ length: 14 }, (_, i) => armed(i === 0 ? GUIDE : IMM, { sp: i > 0, sh: i > 0 ? 'wicker' : null }));
colN.forEach((p) => MTN.add(p.g));
const moon = ball(MTN, 6, new THREE.MeshBasicMaterial({ color: 0xf0f0e0, fog: false }), -40, 80, -150, 1);
const HEAD_N = (t) => t < L(9) ? lerp(-2, -7.5, lin(0, L(2), t)) : lerp(-12, -18, lin(L(10), L(11), t));
each((t) => {
  const climb = t < L(2) || (t >= L(10) - 0.1 && t < L(11));
  colN.forEach((p, i) => { p.g.visible = climb; if (!climb) return;
    const z = HEAD_N(t) + i * 1.35 + (i ? 0.6 : 0), x = px(z) + (i % 2 ? 0.35 : -0.35) * (i ? 1 : 0);
    placeOn(p, x, z, PI + 0.12 * Math.cos(z * 0.12)); walkPose(p, t + i * 0.21, true, 1.3); p.g.rotation.x = -0.12; });
});

// ------------------------------------------------------------ TOP: dawn at the Phocian post (L12-L21)
const TOP = mountain('dusk').S;
const PZ = -40;                                                                                 // the Phocian camp on the plateau
for (let i = 0; i < 9; i++) tent(TOP, -13 + (i % 5) * 2.4 + rnd() * 0.5, PZ - 3 - Math.floor(i / 5) * 4, { color: i % 2 ? 0xd8c8a0 : 0xa89878 }).position.y = H(0, PZ);
const camp = group(TOP); crowd(camp, PHO, { rows: 4, cols: 6, x: -8, z: PZ - 9, face: 0, t0: -1, y: H(0, PZ) });
const knoll = cyl(TOP, 2.5, 5.5, 3.2, 9, lam({ map: T.ridge, color: 0xa89878 }), 7, H(7, -48) + 1.4, -48);
const guards = Array.from({ length: 8 }, (_, i) => { const p = armed(PHO, { sh: 'hop', c: 0xb8903a }); TOP.add(p.g); return p; });
const colD = Array.from({ length: 16 }, (_, i) => armed(i === 0 ? GUIDE : i === 1 ? CMDR : IMM, { sp: i > 1, sh: i > 1 ? 'wicker' : null }));
colD.forEach((p) => TOP.add(p.g));
const leaves = Array.from({ length: 70 }, () => { const m = box(TOP, 0.14, 0.02, 0.1, lam([0x8a5a2a, 0xa8742e, 0x6a4a22, 0x9a8a3a][Math.floor(rnd() * 4)]), 0, 0, 0); return { m, x: (rnd() - .5) * 3.2, z: -21.5 + (rnd() - .5) * 3, ph: rnd() * 6, r: rnd() * 3 }; });
const arrows = Array.from({ length: 30 }, (_, i) => { const g = group(TOP); cyl(g, 0.015, 0.015, 0.9, 4, lam(0x3a2a1a), 0, 0.45, 0); box(g, 0.06, 0.12, 0.01, lam(0xe8e2d0), 0, 0.85, 0);
  return { g, x: -5 + (i % 10) * 1.1 + rnd() * 0.6, z: PZ + 5.2 + Math.floor(i / 10) * 0.9 + rnd() * 0.5, d: i * 0.045 + rnd() * 0.1 }; });
const NOISE = at('noise'), JUMP = at('jumped'), ARROWS = at('arrows'), FLED = at('fled'), FOLLOW = at('follow'), IGNORED = at('ignored');
each((t) => {
  // guards: at the camp edge looking down the slope; jump up on "jumped"; run up the knoll on "fled"; shields up there
  guards.forEach((p, i) => {
    const run = smooth(FLED - 0.1 + i * 0.05, FLED + 1.6 + i * 0.05, t), x0 = -4 + i * 1.1, z0 = PZ + 2.6 + (i % 2) * 0.6;
    const kx = 5.4 + (i % 4 - 1.5) * 0.9, kz = -47 + Math.floor(i / 4) * 1.4;
    const x = lerp(x0, kx, run), z = lerp(z0, kz, run), onKnoll = run > 0.8;
    const sit = t < JUMP ? 1 : 0, hop = t > JUMP && t < JUMP + 0.4 ? Math.sin((t - JUMP) / 0.4 * PI) * 0.35 : 0;
    p.g.position.set(x, (onKnoll ? H(7, -48) + 3.0 : H(x, z)) - sit * 0.45 + hop, z);
    p.g.rotation.y = run > 0 && run < 0.95 ? Math.atan2(kx - x0, kz - z0) : run >= 0.95 ? 0.3 : 0;
    for (const l of p.legs) l.rotation.x = sit ? -1.4 : 0;
    walkPose(p, t + i * 0.2, run > 0.02 && run < 0.95, 2.4); if (sit) for (const l of p.legs) l.rotation.x = -1.4;
    p.arms[0].rotation.x = t > JUMP + 0.2 ? -1.1 : -0.3;
  });
  // the column: under the oaks below the plateau edge, steps out on "already"; turns away on "follow" and goes down the far side
  const out = smooth(at('already') - 0.3, at('already') + 0.8, t), away = lin(FOLLOW - 0.2, lineEnd(21), t);
  colD.forEach((p, i) => {
    let x, z, ry;
    if (away <= 0) { z = lerp(lerp(-19, -23, lin(L(13), L(15), t)), -31.5, out) + Math.floor(i / 3) * 1.2; x = px(z) + (i % 3 - 1) * 0.9; ry = PI; }
    else { const k = clamp(away * 34 - i * 0.9, 0, 34); z = -31.5 - k + Math.floor(i / 3) * 1.2; x = px(z) + (i % 3 - 1) * 0.9; ry = PI; }
    placeOn(p, x, z, ry); walkPose(p, t + i * 0.17, (out > 0 && out < 1) || (away > 0 && away < 1) || (t > L(13) && t < L(15)), 1.4);
  });
  colD[1].head.rotation.y = t > at('asked') - 0.3 && t < L(17) + 0.4 ? 0.9 : 0;                                       // the commander turns to his guide
  colD[0].head.rotation.y = t > at('asked') + 0.2 && t < L(17) + 0.4 ? 0.5 * Math.sin((t - at('asked')) * 12) : 0;  // who shakes his head
  // the leaves jump under unseen feet from "noise"
  leaves.forEach((l) => { const k = t > NOISE ? Math.abs(Math.sin(t * 9 + l.ph)) * 0.18 : 0; l.m.position.set(px(l.z) + l.x, H(px(l.z) + l.x, l.z) + 0.05 + k, l.z); l.m.rotation.set(k * 3, l.r + k * 2, 0); });
  // arrows fall in an arc and stick in the ground near the guards (nobody is hit)
  arrows.forEach((a) => { const t0 = ARROWS + a.d, k = lin(t0 - 0.55, t0, t); a.g.visible = t > t0 - 0.55;
    a.g.position.set(a.x, H(a.x, a.z) + (1 - k) * 7 + Math.sin(k * PI) * 2, a.z + (1 - k) * 9); a.g.rotation.set(-0.9 + k * 0.5, 0, 0); });
});

// ============================================================ PASS: the narrow road between the cliff and the sea
const PASS = set({ sky: 'day', fog: [40, 160], ground: null });
const rock = lam({ map: T.pebble, color: 0xb4b0a0 }), rock2 = lam({ map: T.pebble, color: 0x8e9a7e });
plane(PASS, 300, 6, lam({ map: T.dirt }), 0, 0, -0.3, -PI / 2, 0, 75, 1.5, 30, 2);
plane(PASS, 300, 220, lam({ map: T.water, color: 0xb8c8cc }), 0, -0.15, 112.6, -PI / 2, 0, 75, 55, 30, 20);
const plainG = plane(PASS, 300, 220, lam({ map: T.grass, color: 0xd8d0a0 }), 0, -0.6, 112.6, -PI / 2, 0, 75, 55, 30, 20);
box(PASS, 300, 9, 10, rock, 0, 4.5, -8.4); box(PASS, 300, 18, 14, rock2, 0, 9, -22);
for (let i = 0; i < 40; i++) { const x = -60 + i * 3.1 + rnd(), h = 2 + rnd() * 5; box(PASS, 2.5 + rnd() * 2, h, 2.4, rock, x, h / 2, -3.9 - rnd() * 0.8, 0, rnd(), 0); }
forest(PASS, scatter(70, -70, 70, -13, -5, [1.6, 2.4], () => true, 9), 'oak'); forest(PASS, scatter(90, -90, 90, -28, -16, [2, 3], () => true, 18), 'oak');
hills(PASS, { z: 150, h: [10, 24] });
box(PASS, 15, 0.4, 2.4, rock, -14, 4.3, -2.6, 0, 0, -0.6435);                                    // the slope the lookouts run down
const hill = cyl(PASS, 1.6, 3.6, 1.3, 10, lam({ map: T.grass, color: 0xc8c090 }), -9, 0.62, -0.6);
// the throne on a rise behind the Persian army
const dais = group(PASS, 24, 0, -1.8); box(dais, 3, 1.4, 3, rock, 0, 0.7, 0); box(dais, 1.0, 0.7, 0.9, lam(0xc8a040), 0, 1.75, 0); box(dais, 0.2, 1.4, 0.9, lam(0xc8a040), 0.45, 2.1, 0);
const xerP = person(KING); dais.add(xerP.g); xerP.g.rotation.y = -PI / 2;
const ephP = person(GUIDE); PASS.add(ephP.g);
const scouts = [0, 1].map(() => { const p = armed(IMM); PASS.add(p.g); return p; });
const dropped = [[-8.4, -0.2], [-9.6, -1.1], [-9.2, 0.3], [-8.8, -1.3]].map(([x, z], i) => { const g = group(PASS, x, 1.31, z); cyl(g, 0.38, 0.38, 0.05, 10, lam(0xb8903a), 0, 0, 0, 0.1 * i, i); return g; });
const wallG = Array.from({ length: 14 }, (_, i) => { const p = armed(GRK, { sh: 'hop' }); PASS.add(p.g); p.g.position.set(-(i % 2) * 0.9, 0, -2.3 + Math.floor(i / 2) * 0.72); p.g.rotation.y = PI / 2; return p; });
const leo = armed(LEO, { sh: 'hop', c: 0xa88a3a }); PASS.add(leo.g);
const attackers = Array.from({ length: 15 }, (_, i) => { const p = armed(IMM); PASS.add(p.g); return { p, z: -2.2 + (i % 5) * 1.05, r: Math.floor(i / 5) }; });
const rank = Array.from({ length: 6 }, (_, i) => { const p = armed(IMM); PASS.add(p.g); return p; });
const lookouts = [0, 1].map(() => { const p = person(GRK); PASS.add(p.g); return p; });
const allies = group(PASS); crowd(allies, GRK, { rows: 5, cols: 8, x: 0, z: -1.9, dz: 0.9, face: -PI / 2, t0: -1 });
const behind = Array.from({ length: 14 }, () => { const p = armed(IMM); PASS.add(p.g); return p; });
const ring = Array.from({ length: 30 }, (_, i) => { const p = armed(IMM); PASS.add(p.g); const a = i / 30 * 2 * PI; p.g.position.set(-9 + Math.cos(a) * 5.6, 0, -0.6 + Math.sin(a) * 2.7); p.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); return p; });
const lastG = Array.from({ length: 9 }, (_, i) => { const p = armed(GRK, { sh: 'hop' }); PASS.add(p.g); const a = i / 9 * 2 * PI; p.g.position.set(-9 + Math.cos(a) * 1.0, 1.27, -0.6 + Math.sin(a) * 0.9); p.g.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); return p; });
const SENT = L(23), STAY = L(24), FELL = L(25), BEHIND = L(26), RING = L(27), KILLED = L(28), TODAY = L(29);
each((t) => {
  // the king on his throne; the local man walks up and stands before him (L06-L07; no bow: none recorded)
  xerP.g.position.set(0, 1.4, 0); for (const l of xerP.legs) l.rotation.x = -1.45;
  const wk = lin(L(5) - 0.1, L(6) - 0.2, t); ephP.g.visible = t >= L(5) - 0.15 && t < L(7);
  ephP.g.position.set(lerp(17, 21.6, wk), 0, lerp(2.4, -1.2, wk)); ephP.g.rotation.y = wk < 1 ? Math.atan2(4.6, -3.6) : PI / 2; walkPose(ephP, t, wk > 0 && wk < 1, 1.3);
  xerP.head.rotation.x = 0.25 * smooth(L(6) - 0.4, L(6), t);
  // (L09 shows the heights only: the doubt is not drawn as an event, so the scouts stay hidden)
  scouts.forEach((p, i) => { p.g.visible = false; const k = lin(L(8) - 0.2, L(9), t); p.g.position.set(lerp(6, 1, k) + i * 1.3, 9, -5.2 - i * 0.6); p.g.rotation.y = -PI / 2; walkPose(p, t + i * 0.3, true, 1.3); });
  // the front: the Persians press in and are thrown back (L05-L07); the wall holds
  const battle = t < SENT;
  attackers.forEach(({ p, z, r }, i) => { p.g.visible = battle;
    const push = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.4), back = smooth(at('failed') - 0.2, at('failed') + 1.0, t) * 3 * (t < L(5) ? 1 : 0);
    p.g.position.set(1.4 + r * 1.0 + push * 0.6 + back, 0, z); p.g.rotation.y = -PI / 2; walkPose(p, t + i * 0.3, back > 0.1 && back < 2.9, 1.8); });
  wallG.forEach((p, i) => { p.g.visible = t < SENT || (i < 6 && t < RING); p.g.position.x = -(i % 2) * 0.9 - 0.12 * Math.max(0, Math.sin(t * 1.6 + i)); });
  leo.g.visible = t < FELL; leo.g.position.set(-2.2, 0, 0.3); leo.g.rotation.y = PI / 2;
  // the rank of Immortals (L03)
  rank.forEach((p, i) => { p.g.visible = t >= L(2) - 0.1 && t < L(3); p.g.position.set(9 + (i % 3) * 0.95, 0, -1.0 + Math.floor(i / 3) * 1.2); p.g.rotation.y = PI; walkPose(p, t + i * 0.3, true, 1.2); });
  // lookouts run down the slope (L22)
  lookouts.forEach((p, i) => { const k = lin(L(22) - 0.2 + i * 0.3, L(23) - 0.2, t); p.g.visible = t >= L(22) - 0.3 && t < SENT; p.g.position.set(lerp(-20, -6 - i, k), k < 0.8 ? lerp(9, 0, k / 0.8) + 0.3 : 0, -2.6 + i * 0.5); p.g.rotation.y = PI / 2 - 0.4; walkPose(p, t + i * 0.3, true, 3); });
  // most Greeks march away along the road (L23)
  allies.visible = t >= SENT - 0.05 && t < STAY; allies.position.set(lerp(-2.5, -30, lin(SENT, STAY, t)), 0, 0);
  // the Immortals come down onto the road behind the Greeks (L25)
  behind.forEach((p, i) => { const k = lin(BEHIND - 0.2, RING, t); p.g.visible = t >= BEHIND - 0.2 && t < RING; p.g.position.set(lerp(-34, -16, k) - Math.floor(i / 4) * 1.2, 0, -1.8 + (i % 4) * 1.1); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.2, true, 1.7); });
  ring.forEach((p) => { p.g.visible = t >= RING - 0.05 && t < TODAY; walkPose(p, t, false); });
  lastG.forEach((p) => { p.g.visible = t >= RING - 0.05 && t < KILLED; });
  dropped.forEach((g) => { g.visible = t >= KILLED && t < TODAY; });
  // today: the sea gives way to a plain (L28)
  plainG.position.y = lerp(-0.6, 0.05, smooth(TODAY + 0.4, TODAY + 3.2, t));
  dais.visible = t < TODAY;
});

// ============================================================ CAMP: the Persian camp at dusk (L08, L10)
const CAMP = set({ sky: 'dusk', fog: [25, 120], ground: 'dirt' });
for (let i = 0; i < 26; i++) tent(CAMP, -22 + (i % 13) * 3.6 + rnd(), -6 - Math.floor(i / 13) * 5 - rnd() * 1.5, { color: i % 3 ? 0xd8c8a0 : 0x8a6a4a });
const royal = tent(CAMP, 0, -3.2, { color: 0x6a2a5a }); royal.scale.setScalar(2.2);
hills(CAMP, { z: -80, h: [14, 30] });
const throne2 = group(CAMP, 0, 0, 0.2); box(throne2, 1.6, 0.5, 1.4, lam(0x6a4a2a), 0, 0.25, 0); box(throne2, 0.9, 0.6, 0.8, lam(0xc8a040), 0, 0.8, 0); box(throne2, 0.9, 1.2, 0.18, lam(0xc8a040), 0, 1.1, -0.36);
const xer2 = person(KING); throne2.add(xer2.g); xer2.g.position.set(0, 0.38, 0.05); for (const l of xer2.legs) l.rotation.x = -1.45;
const fires = [[-4, 3], [4, 3.4], [-8, 1], [8, 1.5], [-2, 7], [3, 7.5], [-10, 5], [10, 6]].map(([x, z], i) => campfire(CAMP, x, z, { t0: at('lamps') + i * 0.12 }));
const marchers = Array.from({ length: 18 }, () => { const p = armed(IMM); CAMP.add(p.g); return p; });
each((t) => {
  xer2.head.rotation.x = 0.15;
  marchers.forEach((p, i) => { const k = lin(L(9), L(10) + 0.3, t); p.g.visible = t >= L(9) - 0.1; p.g.position.set(lerp(0, 12, k) - Math.floor(i / 3) * 1.25, 0, 4.6 + (i % 3) * 0.8); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.2, k > 0 && k < 1, 1.6); });
});

// ============================================================ M: the map (the pass, the mountain, the path behind the Greeks)
const M = mapTable({ w: 6.4, h: 10.4 });
const COAST = [[-3.2, -1.0], [-2.2, -0.8], [-1.2, -1.05], [-0.3, -0.75], [0.6, -0.95], [1.6, -0.7], [2.6, -0.95], [3.2, -0.8]];
M.land([...COAST, [3.2, 5.2], [-3.2, 5.2]]);
M.region([[-3.2, 0.15], [-2, 0.05], [-0.6, 0.2], [0.6, 0.1], [2, 0.25], [3.2, 0.15], [3.2, 4.8], [-3.2, 4.8]], 0x8a7a52);   // the mountain
M.trees(scatter(70, -3, 3, 0.5, 4.6, [0.06, 0.09]).map(([x, z, k]) => [x, z, k, 0.02]), 0x3e6a30);
M.line([[-3.2, -0.38], [3.2, -0.38]], { dashed: false, color: 0xe8d8b0, width: 0.04 });                                     // the coast road
M.region([[-0.25, -0.62], [0.12, -0.62], [0.12, -0.12], [-0.25, -0.12]], 0xc8302a);                                            // the Greeks
M.region([[0.7, -0.66], [2.0, -0.66], [2.0, -0.1], [0.7, -0.1]], 0x2e5ec8);                                                     // the Persians
const PATH = [[1.3, 0.0], [1.4, 1.2], [0.8, 2.4], [-0.2, 2.9], [-1.2, 2.4], [-1.6, 1.3], [-1.2, 0.3], [-0.9, -0.15]];
M.line(PATH, { t0: at('back'), t1: at('back') + 1.4, until: L(2), arrow: true, color: 0xfff6d0 });
M.line(PATH, { t0: at('path'), t1: at('path') + 1.3, arrow: true, color: 0xfff6d0 });

// ============================================================ shots (cut on words; map shots look straight down)
const camOn = (z, dz, h, look = 0.8) => [[px(z + dz) + 0.6, H(0, z + dz) + h, z + dz], [px(z), H(0, z) + look, z]];
const z0 = HEAD_N(0), z1 = HEAD_N(L(1));
const TOPY = H(0, PZ);
shot(0, MTN, camOn(z0, -3.4, 1.6, 1.1), camOn(z0 - 3, -3.6, 1.7, 1.1));                                                      // L01 the column climbs at night, toward the camera
shot(at('forest'), MTN, [[px(z0 - 4) - 1.2, H(0, z0 - 4) + 0.9, z0 - 4.5], [px(z0 - 1), H(0, z0 - 1) + 1.2, z0 - 1]], [[px(z0 - 5) - 1.0, H(0, z0 - 5) + 0.9, z0 - 5.2], [px(z0 - 2), H(0, z0 - 2) + 1.2, z0 - 2]]);   // L01 faces under the oaks
shot(L(1), MTN, [[px(z1 + 21), H(0, z1 + 21) + 2.0, z1 + 21], [px(z1 + 14), H(0, z1 + 14) + 1.0, z1 + 14]], [[px(z1 + 20), H(0, z1 + 20) + 1.9, z1 + 20], [px(z1 + 13), H(0, z1 + 13) + 1.0, z1 + 13]]);   // L02 from behind: up the path
shot(at('back'), M.set, [[0, 7.2, 1.2], [0, 0, 1.2]], [[0, 6.2, 1.0], [0, 0, 1.0]], { ease: 'out', up: 'map' });            // L02 round the back of the Greeks
shot(L(2), PASS, [[21.4, 2.5, -0.2], [24, 2.4, -1.8]], [[21.0, 2.5, 0.2], [24, 2.4, -1.8]]);                                   // L03 King Xerxes
shot(at('immortals'), PASS, [[13.4, 1.9, 2.0], [9.8, 1.4, -0.5]], [[13.0, 1.9, 1.6], [9.8, 1.4, -0.5]]);                      // L03 the Immortals
shot(L(3), PASS, [[9, 9, 14], [0, 1, -1]], [[7, 8, 12], [0, 1, -1]], { ease: 'out' });                                          // L04 Thermopylae: the road, the wall
shot(at('four-eighty'), PASS, [[2.6, 2.4, 6.0], [0.8, 1.2, -0.4]], [[2.2, 2.3, 5.4], [0.8, 1.2, -0.4]]);                            // L04 thrown back
shot(L(4), PASS, [[-5.2, 2.1, 1.8], [-1.8, 1.6, 0.2]], [[-4.8, 2.0, 1.5], [-1.8, 1.6, 0.2]]);                                   // L05 Leonidas behind the wall
shot(at('narrow'), PASS, [[-14, 14, 16], [2, 0, -1]], [[-12, 13, 15], [3, 0, -1]], { ease: 'out' });                            // L05 the narrow road, cliffs and sea
shot(L(5), PASS, [[14, 3.6, 9], [21, 1.4, -0.5]], [[14.6, 3.4, 8], [21, 1.4, -0.5]]);                                          // L06 a local man walks up to the king
shot(at('local'), PASS, [[18.2, 1.9, 3.2], [21.5, 1.5, -0.6]], [[18.6, 1.9, 2.6], [21.8, 1.6, -0.9]]);                        // L06 closer
shot(L(6), PASS, [[19.2, 2.3, 2.6], [22.8, 1.8, -1.3]], [[19.5, 2.2, 2.2], [22.8, 1.8, -1.3]], { ease: 'out' });            // L07 Ephialtes before the king
shot(L(7), M.set, [[0, 7.0, 1.4], [0, 0, 1.4]], [[0, 6.2, 1.4], [0, 0, 1.4]], { ease: 'out', up: 'map' });                      // L08 a path over the mountain (schematic)
shot(at('behind'), M.set, [[-0.4, 4.4, 0.6], [-0.4, 0, 0.6]], [[-0.4, 4.0, 0.5], [-0.4, 0, 0.5]], { ease: 'out', up: 'map' });   // L08 behind the Greeks
shot(L(8), M.set, [[0.3, 3.6, 3.4], [0.3, 0, 3.4]], [[0.1, 3.2, 3.3], [0.1, 0, 3.3]], { ease: 'out', up: 'map' });   // L09 the mountain on the map: the path through the woods (a doubt, not an event)
shot(L(9), CAMP, [[8, 3.6, 13], [0, 0.8, 3]], [[6.5, 3.2, 11.5], [0, 0.8, 3]]);                                                 // L10 lamps lit
shot(at('marched'), CAMP, [[8, 1.8, 10], [3, 1.1, 5]], [[8.4, 1.8, 9.4], [4.5, 1.1, 5]]);                                  // L10 the column marches out
shot(L(10), MTN, [[px(-17) + 1.2, H(0, -17) + 1.5, -17.2], [px(-14), H(0, -14) + 1.1, -14]], [[px(-20) + 1.2, H(0, -20) + 1.5, -20.6], [px(-17), H(0, -17) + 1.1, -17]]);   // L11 the climb, the guide in front
shot(L(11), TOP, [[-2, H(0, -34) + 6, -30], [0, TOPY + 0.6, PZ - 4]], [[-1.4, H(0, -34) + 5.4, -31], [0, TOPY + 0.6, PZ - 4]]);   // L12 the Phocian post
shot(L(12), TOP, [[-1.2, TOPY + 1.4, PZ - 0.6], [-1.6, TOPY + 1.0, PZ + 6]], [[-1.0, TOPY + 1.4, PZ - 0.9], [-1.6, TOPY + 0.9, PZ + 6]]);   // L13 guards facing down the slope
shot(L(13), TOP, [[0.5, TOPY + 1.7, PZ + 6.5], [-0.8, TOPY + 1.2, PZ + 2.4]], [[0.3, TOPY + 1.65, PZ + 6.1], [-0.8, TOPY + 1.2, PZ + 2.4]]);   // L14 still air
shot(at('noise'), TOP, [[px(-22) + 2.8, H(0, -22) + 0.5, -21.6], [px(-22), H(0, -22) + 0.3, -22.3]], [[px(-22) + 2.6, H(0, -22) + 0.45, -21.9], [px(-22.5), H(0, -22.5) + 0.3, -22.6]]);   // L14 the leaves jump
shot(L(14), TOP, [[8, H(8, -22) + 3, -20], [px(-25), H(0, -25) + 1, -25]], [[7, H(8, -22) + 3, -21], [px(-26), H(0, -26) + 1, -26]]);   // L15 under the oaks, the column
shot(L(15), TOP, [[-3, TOPY + 2.2, PZ - 4], [-1, TOPY + 0.8, PZ + 4]], [[-2.6, TOPY + 2.2, PZ - 3.6], [-1, TOPY + 0.8, PZ + 5]]);   // L16 the guards jump up
shot(at('persians', 2), TOP, [[-3.5, H(0, -32) + 1.6, -36.5], [px(-31), H(0, -31) + 1.2, -30]], [[-3.2, H(0, -32) + 1.6, -36.2], [px(-31), H(0, -31) + 1.2, -30]]);   // L16 the Persians are there
shot(L(16), TOP, [[px(-31.5) + 2.6, H(0, -31.5) + 1.9, -34.2], [px(-31.5) + 0.2, H(0, -31.5) + 1.6, -31]], [[px(-31.5) + 2.3, H(0, -31.5) + 1.9, -33.8], [px(-31.5) + 0.2, H(0, -31.5) + 1.6, -31]]);   // L17 the commander and the guide
shot(L(17), TOP, [[5, TOPY + 3.5, -36.5], [0.6, H(0, -30) + 0.8, -29.5]], [[4.6, TOPY + 3.4, -36], [0.6, H(0, -30) + 0.8, -29.5]]);                 // L18 formed up below the guards
shot(L(18), TOP, [[6, TOPY + 5, PZ + 10], [-0.5, TOPY + 0.5, PZ + 3.5]], [[5.4, TOPY + 4.6, PZ + 9], [-0.5, TOPY + 0.5, PZ + 3.5]]);   // L19 arrows into the ground
shot(L(19), TOP, [[-3, TOPY + 4.5, PZ + 5], [5, H(7, -48) + 2, -46]], [[-2, TOPY + 4.5, PZ + 3.5], [6, H(7, -48) + 2.5, -47]]);   // L20 they flee up the knoll
shot(L(20), TOP, [[-7.5, TOPY + 2.6, -34], [0.7, TOPY + 1.0, -31]], [[-7.6, TOPY + 2.6, -35], [0.8, TOPY + 1.0, -33]]);   // L21 the column turns away (side view)
shot(IGNORED - 0.1, TOP, [[-4.5, TOPY + 6, -39], [1, TOPY, -47]], [[-4.5, TOPY + 6.5, -43], [1, H(0, -58), -58]]);                    // L22 down the far side
shot(L(22), PASS, [[-4, 3, 8], [-14, 4, -2]], [[-4.5, 2.8, 7.5], [-10, 1.5, -2]]);                                              // L23 lookouts run down
shot(L(23), PASS, [[-6, 6, 12], [-10, 0.5, -0.5]], [[-9, 6, 12], [-16, 0.5, -0.5]]);                                            // L24 most of the Greeks march away
shot(at('away'), PASS, [[-20, 2.2, 5], [-28, 1.2, -1]], [[-21, 2.2, 5], [-31, 1.2, -1]]);                                        // L24 they go
shot(L(24), PASS, [[-6.2, 1.8, 3.4], [-1.6, 1.5, 0]], [[-5.8, 1.8, 3.0], [-1.6, 1.5, 0]]);                                      // L25 Leonidas stays
shot(at('spartans', 2), PASS, [[4, 3.4, 6], [-1, 1.2, -0.5]], [[3.6, 3.2, 5.4], [-1, 1.2, -0.5]]);                                // L25 the few left in the pass
shot(L(25), PASS, [[-2, 11, 14], [-1, 0.5, -0.5]], [[-2, 12, 15], [-1, 0.5, -0.5]]);                                            // L26 Leonidas fell (not shown): the wall from far above
shot(L(26), PASS, [[-6, 3.2, 9], [-22, 1, -1]], [[-7, 3.0, 8.5], [-19, 1, -1]]);                                               // L27 the Immortals behind
shot(at('path', 3), PASS, [[-12, 1.7, 3.2], [-20, 1.3, -0.6]], [[-12.4, 1.7, 3.0], [-19, 1.3, -0.6]]);                           // L27 close on them
shot(L(27), PASS, [[-9, 14, 9], [-9, 0.5, -0.6]], [[-9, 12, 7], [-9, 0.5, -0.6]], { ease: 'out' });                              // L28 surrounded on the hill
shot(L(28), PASS, [[-4.5, 6.5, 6.5], [-9, 1.0, -0.6]], [[-5, 6.2, 5.8], [-9, 1.0, -0.6]]);                                        // L29 the empty hill, dropped shields
shot(TODAY, PASS, [[-14, 14, 16], [2, 0, -1]], [[-15, 15, 18], [2, 0, 1]], { ease: 'inout' });                                  // L30 the sea becomes a plain (the L05 angle)
shot(at('narrow', 2), PASS, [[6, 2.2, 10], [-4, 0.6, 4]], [[4, 2.4, 11], [-6, 0.6, 5]]);                                        // L30 the plain where the sea was

// ------------------------------------------------------------ overlays
flash(at('back')); flash(L(2)); flash(L(7)); flash(L(9)); flash(L(10)); flash(L(11)); flash(L(22)); flash(TODAY);
year('480 BC', at('four-eighty'), at('four-eighty') + 3);
label('Xerxes', at('xerxes'), at('immortals') - 0.1, { x: 0.1, y: 0.2 });
label('Thermopylae', at('thermopylae'), at('four-eighty') - 0.1, { x: 0.1, y: 0.42 });
label('Leonidas', at('leonidas'), at('narrow') - 0.1, { x: 0.1, y: 0.2 });
label('Herodotus, Histories', L(5), at('local') - 0.1, { x: 0.1, y: 0.2 });
label('Ephialtes', at('ephialtes'), L(7) - 0.1, { x: 0.1, y: 0.2 });
label('Phocians', at('phocis'), L(12) - 0.1, { x: 0.1, y: 0.2 });
emph(['back', 1], 'failed', 'reward', 'leaves', 'die', 'follow', 'surrounded', 'plain');
