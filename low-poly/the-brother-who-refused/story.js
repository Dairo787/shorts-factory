// "The Brother Who Refused" (Temujin and Jamukha, as the Secret History of the Mongols tells it; 1204-1206).
// Sets: NIGHT (the fire in the mountains, the night departure), STEPPE (Temujin's camp, the captive, the 1206 gathering),
// ICE (two boys on the frozen Onon, then spring), MAP (rival armies, the Naiman), HILL (the burial mound at dusk),
// ROOM (the chronicle: a scroll, a scholar writing). Real people are generic figures in plain coats: no likeness, no symbols.
// The five executions and Jamukha's death are never shown (cut away first). No blood. The white banner is plain white.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, tex, col, px, noise, T, box, plane, cyl,
  ball, prism, group, each, set, hills, forest, scatter, person, walkPose, horse, gallop, bird, campfire, fire, crowd, mapTable,
  shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i);
const SEIZED = at('seized'), ENEMY = at('enemy');

// ------------------------------------------------------------ people: plain steppe coats (deel), fur hats
const FUR = lam(0x5a4030);
const deel = (robe, extra = {}) => ({ robe, trousers: 0x4a3a2a, belt: 0x2a1c12, boots: 0x2a1c12, hair: 0x3a2618, skin: 0xc88a5e, ...extra });
function steppe(o, hat = true) {
  const p = person(o);
  box(p.head, 0.265, 0.22, 0.06, lam(o.hair ?? 0x3a2618), 0, 0.0, -0.115);   // hair at the back of the head (reads as hair, not a band)
  if (hat) { cyl(p.head, 0.165, 0.16, 0.12, 8, FUR, 0, 0.17, -0.01); cyl(p.head, 0.0, 0.13, 0.14, 6, lam(o.hatTop ?? 0x8a2a24), 0, 0.29, -0.01); }
  return p;
}
const TEM_O = deel(0x2a4a6a, { beard: true, hatTop: 0x2a4a6a });            // Temujin: blue coat
const JAM_O = deel(0x8a2a24, { beard: true, hatTop: 0x8a2a24 });            // Jamukha: dark red coat (every scene)
const COMP_O = [0x6a5a3a, 0x5a5a4a, 0x7a6a4a, 0x4e5a48, 0x6a4e3a].map((c) => deel(c, { hatTop: 0x5a4a3a }));
const GUARD_O = deel(0x3a4a5a, { hatTop: 0x2a3a4a });
const sit = (p, y = -0.74) => { p.g.position.y = y; for (const l of p.legs) l.rotation.x = -1.5; };

// ------------------------------------------------------------ props built here: felt tent (ger), cart, roast sheep, horse-tail banner
const FELT = lam({ map: T.canvas, color: 0xf0e8d8, emissive: 0x2a2822 });
function ger(S, x, z, r = 1.8, ry = 0) {
  const g = group(S, x, 0, z, ry);
  cyl(g, r, r, r * 0.8, 10, FELT, 0, r * 0.4, 0); cyl(g, 0.15, r * 1.06, r * 0.5, 10, FELT, 0, r * 0.8 + r * 0.25, 0);
  cyl(g, r * 1.01, r * 1.01, 0.08, 10, lam(0x7a5a3a), 0, r * 0.55, 0);
  box(g, r * 0.45, r * 0.6, 0.06, lam(0xa84a2a), 0, r * 0.3, r + 0.01); return g;
}
function cart(S) {
  const g = group(S), w = lam({ map: T.plank, color: 0x9a7048 });
  box(g, 1.6, 0.12, 1.1, w, 0, 0.75, 0); for (const s of [-1, 1]) { cyl(g, 0.6, 0.6, 0.08, 8, lam(0x5a3e26), 0.1, 0.6, s * 0.62, PI / 2); }
  box(g, 1.7, 0.06, 0.06, w, 1.5, 0.7, 0.3); box(g, 1.7, 0.06, 0.06, w, 1.5, 0.7, -0.3);
  const top = group(g, 0, 0.8, 0); cyl(top, 0.55, 0.55, 0.45, 8, FELT, 0, 0.22, 0); cyl(top, 0.08, 0.58, 0.3, 8, FELT, 0, 0.6, 0);
  return g;   // shafts toward local +x
}
function banner(S, x, z) {   // a pole with a ring and nine white horse-tail strands (plain white, no symbol)
  const g = group(S, x, 0, z), white = lam({ color: 0xf6f2ea, emissive: 0x2a2a28 });
  cyl(g, 0.06, 0.07, 5, 6, lam(0x6a5038), 0, 2.5, 0); cyl(g, 0, 0.09, 0.4, 4, lam(0xc8c8c8), 0, 5.2, 0);
  cyl(g, 0.45, 0.45, 0.06, 10, lam(0x8a6a44), 0, 4.8, 0);
  const tails = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, h = group(g, Math.cos(a) * 0.42, 4.78, Math.sin(a) * 0.42); box(h, 0.12, 1.3, 0.12, white, 0, -0.65, 0); tails.push(h); }
  return { g, tails };
}

// ============================================================ SET NIGHT: the fire in the mountains (L01, L02 face, L12-L13) and the night departure (L08)
const NIGHT = set({ sky: 'night', fog: [14, 90], ground: 'dirt', light: 1.2 });
hills(NIGHT, { z: -60, h: [14, 30], colors: [0x2e3448, 0x363c52, 0x2a3044] });
hills(NIGHT, { z: 70, h: [14, 30], colors: [0x2e3448, 0x363c52, 0x2a3044] });
for (const [x, z, r, h] of [[-14, -18, 7, 9], [12, -22, 9, 12], [-30, -8, 8, 10], [26, -6, 7, 8]]) cyl(NIGHT, 0.4, r, h, 6, lam(0x4a4a52), x, h / 2 - 0.5, z);
for (let i = 0; i < 26; i++) { const a = rnd() * 2 * PI, d = 3.5 + rnd() * 8; box(NIGHT, 0.4 + rnd() * 0.8, 0.25 + rnd() * 0.4, 0.4 + rnd() * 0.8, lam(0x6a6458), Math.cos(a) * d, 0.15, Math.sin(a) * d - 2, 0, rnd() * 3, 0); }
campfire(NIGHT, 0, 0);
const glow = new THREE.PointLight(0xffa050, 7, 9, 1); glow.position.set(0, 1.0, 0); NIGHT.add(glow);
{ const roast = lam(0x7a4424); cyl(NIGHT, 0.03, 0.03, 2.4, 5, lam(0x5a3e26), 0, 0.95, 0, 0, 0, PI / 2);
  for (const s of [-1, 1]) { cyl(NIGHT, 0.03, 0.03, 1.0, 5, lam(0x5a3e26), s * 1.05, 0.48, 0); }
  box(NIGHT, 0.75, 0.3, 0.32, roast, 0, 0.95, 0); box(NIGHT, 0.2, 0.18, 0.2, roast, 0.45, 0.98, 0); }
each((t) => { glow.intensity = 7 + 0.8 * Math.sin(t * 13) + 0.5 * Math.sin(t * 7.3); });
// six round the fire: Jamukha faces the camera (+z), across the fire from it
const jamN = steppe(JAM_O); NIGHT.add(jamN.g);
const comps = COMP_O.map((o) => { const p = steppe(o); NIGHT.add(p.g); return p; });
const SEATS = [[-1.3, -0.7], [1.3, -0.7], [-1.5, 0.3], [1.5, 0.3], [-1.9, -0.2]];
// the night departure: carts under the moon, far from the fire
const carts = [0, 1, 2, 3].map(() => cart(NIGHT)), oxen = carts.map(() => horse(NIGHT, 0x3a2c22, 0x1a1410));
const moon = ball(NIGHT, 4, new THREE.MeshBasicMaterial({ color: 0xf0f0e0, fog: false }), 60, 40, -150, 1);
each((t) => {
  // seizure 1 (L01): from frame 0 the two nearest rise and grab him; by "took" he is pulled up
  // seizure 2 (L13): the same, from "turned"
  const g1 = t < L(2), g2 = t >= L(11) - 0.1 && t < L(12);
  const t0 = g2 ? at('turned') - 0.6 : -0.2, k = smooth(t0, t0 + 1.1, t), up = smooth(t0 + 0.5, t0 + 1.6, t);
  const on = g1 || g2;
  jamN.g.visible = comps[0].g.visible = on || (t >= L(10) - 0.1 && t < L(11));
  comps.forEach((p) => { p.g.visible = jamN.g.visible; });
  if (t >= L(10) - 0.1 && t < L(11)) {   // L12: the six climb away from the camera, Jamukha first
    const w = lin(L(10) - 0.2, L(11), t);
    [jamN, ...comps].forEach((p, i) => { p.g.position.set(-6 + (i % 2) * 0.7, 0, lerp(-6, -12, w) - i * 1.1); p.g.rotation.y = PI; walkPose(p, t + i * 0.2, true, 1.5); p.g.position.y = 0; for (const a of p.arms) a.rotation.z = 0; });
    return;
  }
  jamN.g.position.set(0, lerp(-0.74, 0, up), -1.35); jamN.g.rotation.y = 0;
  for (const l of jamN.legs) l.rotation.x = lerp(-1.5, 0, up);
  jamN.head.rotation.set(lerp(0.15, -0.15, k), 0.3 * Math.sin(t * 3) * k, 0);
  jamN.arms[0].rotation.set(-0.4 * up, 0, 0.5 * up); jamN.arms[1].rotation.set(-0.4 * up, 0, -0.5 * up);
  comps.forEach((p, i) => {
    const [sx, sz] = SEATS[i], grab = i < 2 || (i < 4 && k > 0.3);
    const tx = i === 0 ? -0.55 : i === 1 ? 0.55 : i === 2 ? -0.8 : i === 3 ? 0.8 : -1.9, tz = i < 2 ? -1.35 : i < 4 ? -1.85 : -0.2;
    const kk = grab ? k : 0;
    p.g.position.set(lerp(sx, tx, kk), lerp(-0.74, 0, smooth(0, 0.5, kk)), lerp(sz, tz, kk));
    for (const l of p.legs) l.rotation.x = lerp(-1.5, 0, smooth(0, 0.5, kk));
    p.g.rotation.y = kk > 0.5 ? (i % 2 ? -PI / 2 : PI / 2) + (i < 2 ? 0 : 0) : Math.atan2(-sx, -sz);
    if (i === 4) { p.g.position.set(-1.9, -0.74, -0.2); p.g.rotation.y = Math.atan2(1.9, -1.15); p.head.rotation.y = 0.4 * k; }
    p.arms[0].rotation.x = p.arms[1].rotation.x = grab ? -1.2 * kk : -0.6;
    p.head.rotation.x = 0.1;
  });
  // the carts roll right to left under the moon (L08)
  const ck = lin(L(7), L(8) + 0.5, t);
  carts.forEach((c, i) => { c.position.set(lerp(36, 22, ck) - i * 4.6, 0, -24 - (i % 2) * 1.2); c.rotation.y = PI; oxen[i].g.position.set(c.position.x - 2.6, 0, c.position.z); oxen[i].g.rotation.y = PI; gallop(oxen[i], t * 0.4, true, 1.2); });
});

// ============================================================ SET STEPPE: Temujin's camp, the captive, the gathering (L01-L02, L06-L08, L14-L18, L20-L23)
const STEPPE = set({ sky: 'day', fog: [30, 160], ground: 'grass' });
hills(STEPPE, { z: -110, h: [8, 20], colors: [0x7a8a62, 0x8a9670, 0x6e7e5a] });
hills(STEPPE, { z: 110, h: [8, 20], colors: [0x7a8a62, 0x8a9670, 0x6e7e5a] });
ger(STEPPE, 0, -6.5, 2.6);
for (const [x, z, r] of [[-7, -9, 1.7], [7.5, -10, 1.8], [-12, -4, 1.6], [12, -5, 1.6], [-5, -16, 1.7], [6, -18, 1.7], [-16, -14, 1.6], [16, -15, 1.6]]) ger(STEPPE, x, z, r);
const tem = steppe(TEM_O); STEPPE.add(tem.g);
const jamS = steppe(JAM_O); STEPPE.add(jamS.g);
const fiveS = COMP_O.map((o) => { const p = steppe(o); STEPPE.add(p.g); return p; });
const guards = [0, 1, 2, 3].map(() => { const p = steppe(GUARD_O); STEPPE.add(p.g); return p; });
const msgr = steppe(deel(0x6a5a3a)); STEPPE.add(msgr.g);
const crows = [0, 1, 2].map(() => bird(STEPPE, 0x141414, 0x1e1e1e));
// the riders (L06) and the moving camp (L07-L08) on open ground to the east
const riders = [TEM_O, JAM_O].map((o) => { const h = horse(STEPPE, o === TEM_O ? 0x7a5232 : 0xc8b8a0), p = steppe(o); h.g.add(p.g); p.g.position.set(0, 0.62, 0); p.g.rotation.y = PI / 2; for (const l of p.legs) l.rotation.x = -1.2; return { h, p }; });
const temW = steppe(TEM_O), jamW = steppe(JAM_O), wife = person(deel(0x6a7a4a, { longHair: true, hair: 0x1a1410 })); [temW, jamW, wife].forEach((p) => STEPPE.add(p.g));
cyl(wife.head, 0.17, 0.15, 0.2, 8, lam(0xa83a2a), 0, 0.2, -0.01);   // a tall plain headdress
const dayCarts = [0, 1, 2].map((i) => { const c = cart(STEPPE); c.position.set(36 - i * 4.4, 0, 12.5); c.rotation.y = PI; return c; });
// the 1206 gathering at the source of the river: banner, crowd (west)
plane(STEPPE, 9, 70, lam({ map: T.water, color: 0xb8c8cc }), -40, 0.03, -40, -PI / 2, 0, 3, 20);
const BAN = banner(STEPPE, -40, -3.5);
const gather = group(STEPPE); crowd(gather, deel(0x6a5a3a), { rows: 8, cols: 16, x: -40, z: 2.5, face: PI, t0: -1 });
const gather2 = group(STEPPE); crowd(gather2, deel(0x3a4a5a), { rows: 3, cols: 16, x: -40, z: 10.3, face: PI, t0: -1 });
each((t) => {
  // Temujin before his tent: L01-L02 (looks up), L14-L22
  const court = t >= L(12) - 0.1 && t < L(20);
  tem.g.visible = t < L(2) || court || t >= L(20) - 0.1;
  if (t >= L(20) - 0.1) { tem.g.position.set(-40, 0, -2.2); tem.g.rotation.y = 0; tem.arms[0].rotation.x = tem.arms[1].rotation.x = 0; tem.head.rotation.x = -0.05; }
  else {
    tem.g.position.set(0, 0, -3.4); tem.g.rotation.y = 0;
    const point = smooth(at('live') - 0.4, at('live'), t) * (1 - smooth(L(15) - 0.4, L(15), t));
    const offer = smooth(L(15) - 0.1, L(15) + 0.5, t) * (1 - smooth(L(16), L(16) + 0.4, t));
    tem.arms[1].rotation.set(-1.45 * point - 1.0 * offer, 0, -0.2 * point - 0.7 * offer);
    tem.arms[0].rotation.x = 0;
    const bow = smooth(at('blood') - 0.1, at('blood') + 0.5, t) * (1 - smooth(at('burial') - 0.3, at('burial'), t)), nod = t > at('granted') - 0.2 && t < at('granted') + 0.7 ? 0.25 * Math.sin((t - at('granted') + 0.2) * 9) : 0;
    tem.head.rotation.set(0.35 * bow + nod + (t < L(2) ? lerp(0.2, -0.05, smooth(ENEMY - 0.2, ENEMY + 0.6, t)) : 0), 0, 0);
  }
  // the captive, the five, the guards (L14-L21)
  jamS.g.visible = t >= L(12) - 0.1 && t < L(20);
  jamS.g.position.set(0, 0, 0.4); jamS.g.rotation.y = PI;
  const away = smooth(at('refused') - 0.05, at('refused') + 0.4, t) * (1 - smooth(L(17) - 0.2, L(17) + 0.3, t));
  jamS.head.rotation.set(0.1, 0.8 * away, 0);
  const kneel = smooth(L(18) - 0.1, L(18) + 0.6, t);
  jamS.head.rotation.x += 0.35 * kneel;
  jamS.arms[0].rotation.z = 0.3; jamS.arms[1].rotation.z = -0.3;
  const led = smooth(at('death') - 0.2, at('front') + 1.0, t);
  fiveS.forEach((p, i) => { p.g.visible = t >= L(12) - 0.1 && t < L(15); p.g.position.set(-2 + i, 0, lerp(2.6, 2.6, led)); p.g.rotation.y = PI;
    if (t >= L(14)) { p.g.position.set(lerp(-2 + i, 9 + i * 0.9, led), 0, lerp(2.6, -1.5 - i * 0.2, led)); p.g.rotation.y = led > 0.02 ? PI / 2 + 0.4 : PI; } walkPose(p, t + i * 0.2, t >= L(14) && led > 0.02 && led < 0.98, 1.4); p.head.rotation.x = 0.35; });
  guards.forEach((p, i) => { p.g.visible = t >= L(12) - 0.1 && t < L(20); const side = i % 2 ? 1 : -1;
    p.g.position.set(side * (3.6 + (i >> 1) * 1.1), 0, 1.6 - (i >> 1) * 1.6); p.g.rotation.y = side > 0 ? -PI / 2 : PI / 2;
    if (i < 2 && t >= L(14)) { p.g.position.set(lerp(side * 3.6, 8 + side * 0.6, led), 0, lerp(1.6, -1.1, led)); p.g.rotation.y = PI / 2 + 0.4; walkPose(p, t, led > 0.02 && led < 0.98, 1.4); } });
  msgr.g.visible = t >= L(12) - 0.1 && t < L(13); msgr.g.position.set(1.0, -0.45, -1.6); msgr.g.rotation.y = PI; for (const l of msgr.legs) l.rotation.x = -1.5;
  crows.forEach((c, i) => { const k = lin(at('crows') - 0.2, at('crows') + 2.2, t); c.g.visible = k > 0 && k < 1; c.g.scale.setScalar(2.4); c.g.position.set(lerp(-7, 7, k) + i * 0.8, 4.6 + i * 0.5 + 0.3 * Math.sin(t * 3 + i), -4 - i); c.g.rotation.y = 0; for (const w of c.wings) w.w.rotation.x = w.s * 0.8 * Math.sin(t * 22 + i); });
  // L06: two riders side by side; L06 "camp": they walk among the tents
  riders.forEach(({ h, p }, i) => { const k = lin(L(5) - 0.2, at('shared'), t); h.g.visible = t >= L(5) - 0.2 && t < at('shared'); h.g.position.set(lerp(20, 27, k), 0, 30 + i * 1.6); gallop(h, t, true); p.arms[1].rotation.x = -0.4; });
  // L07-L08: the moving camp, two men walk in front of the carts; the wife beside a cart
  const walkOn = t >= at('shared') - 0.1 && t < L(8);
  [temW, jamW].forEach((p, i) => { p.g.visible = walkOn; const k = lin(at('shared'), L(6), t); p.g.position.set(lerp(30, 26.6, k) - 0.9 * i, 0, 12.5 + (i ? 1.0 : 0)); p.g.rotation.y = -PI / 2; walkPose(p, t + i * 0.3, t < L(6), 1.3); });
  jamW.head.rotation.y = t >= L(6) && t < L(7) ? -0.7 : 0; jamW.arms[1].rotation.x = t >= L(6) && t < L(7) ? -0.6 + 0.25 * Math.sin(t * 7) : jamW.arms[1].rotation.x;
  temW.head.rotation.set(t >= L(6) && t < L(7) ? 0.15 : 0, t >= L(6) && t < L(7) ? 0.6 : 0, t >= L(6) && t < L(7) ? 0.15 : 0);
  if (t >= L(7) - 0.1 && t < L(8)) { temW.g.position.set(34.6, 0, 13.6); temW.g.rotation.y = PI / 2 + 0.5; walkPose(temW, t, false); temW.head.rotation.set(0, 0, 0); jamW.g.visible = false; }
  wife.g.visible = t >= L(7) - 0.1 && t < L(8); wife.g.position.set(35.5, 0, 13.9); wife.g.rotation.y = -PI / 2 - 0.4;
  wife.arms[1].rotation.x = -0.7 + 0.2 * Math.sin(t * 5); wife.head.rotation.y = 0.2 * Math.sin(t * 2);
  // 1206: the banner rises on "banner", the crowd raises its arms on "khan"
  const rise = smooth(at('banner') - 0.3, at('banner') + 0.6, t);
  BAN.g.position.y = lerp(-3, 0, rise); BAN.tails.forEach((h, i) => { h.rotation.z = 0.15 * Math.sin(t * 3 + i); h.rotation.x = 0.1 * Math.cos(t * 2.4 + i); });
  const cheer = smooth(at('khan', 2) - 0.2, at('khan', 2) + 0.4, t), hop = 0.06 * cheer * Math.abs(Math.sin(t * 6));
  gather.position.y = hop; gather2.position.y = hop * 0.6;
});

// ============================================================ SET ICE: two boys on the frozen Onon (L04), then spring (L05)
const ICE = set({ sky: 'grey', fog: [20, 110], ground: 'snow' });
const iceM = lam({ color: 0xc8dce8, emissive: 0x1a2228 }), river = plane(ICE, 200, 9, iceM, 0, 0.02, 0, -PI / 2, 0, 1, 1);
const springGround = plane(ICE, 300, 300, lam({ map: T.grass }), 0, 0.01, 0, -PI / 2, 0, 75, 75, 20, 20);
const water = plane(ICE, 200, 9, lam({ map: T.water, color: 0xb8c8cc }), 0, 0.025, 0, -PI / 2, 0, 50, 3);
hills(ICE, { z: -80, colors: [0xb8c0c8, 0xc8d0d8, 0xa8b0b8] });
const firs = forest(ICE, [...scatter(60, -60, 60, -50, -9, [1.4, 2.6]), ...scatter(50, -60, 60, 9, 50, [1.4, 2.6])], 'snowy');
const boyA = steppe(deel(0x2a4a6a, { hatTop: 0x2a4a6a })), boyB = steppe(deel(0x8a2a24, { hatTop: 0x8a2a24 }));
[boyA, boyB].forEach((p, i) => { ICE.add(p.g); p.g.scale.setScalar(0.72); p.g.position.set(i ? 0.42 : -0.42, 0.02, 0); p.g.rotation.y = i ? -PI / 2 + 0.25 : PI / 2 - 0.25; });
const boneA = box(ICE, 0.05, 0.035, 0.035, lam(0xe8dcc0)), boneB = box(ICE, 0.05, 0.035, 0.035, lam(0xc87a3a));
const arrA = cyl(ICE, 0.008, 0.008, 0.5, 4, lam(0x8a6a44)), arrB = cyl(ICE, 0.008, 0.008, 0.5, 4, lam(0xd8c8a0));
const SPR = at('spring');
each((t) => {
  const spring = t >= SPR - 0.15;
  springGround.visible = water.visible = spring; river.visible = !spring;
  firs.leaf.color.set(spring ? 0x3f6a34 : 0xc8d8d8);
  ICE.background.set(spring ? 0x8ab3d6 : 0x8a96a2);
  [boyA, boyB].forEach((p, i) => { p.g.position.y = spring ? 0 : 0.02; p.g.position.z = spring ? -5.2 : 0; p.arms[i ? 0 : 1].rotation.x = -1.0; p.arms[i ? 1 : 0].rotation.x = 0; });
  const sw = smooth(at('knucklebones') - 0.1, at('knucklebones') + 0.7, t);
  boyA.g.updateMatrixWorld(true); boyB.g.updateMatrixWorld(true);
  const hA = boyA.hands[1].getWorldPosition(V(0, 0, 0)), hB = boyB.hands[0].getWorldPosition(V(0, 0, 0));
  const arc = (a, b, k) => V(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + 0.12 * Math.sin(k * PI), lerp(a.z, b.z, k));
  boneA.visible = boneB.visible = !spring; boneA.position.copy(arc(hA, hB, sw)); boneB.position.copy(arc(hB, hA, sw)); boneA.rotation.y = t * 3; boneB.rotation.x = t * 3;
  const sa = smooth(at('arrows') - 0.1, at('arrows') + 0.7, t);
  arrA.visible = arrB.visible = spring; arrA.position.copy(arc(hA, hB, sa)); arrB.position.copy(arc(hB, hA, sa)); arrA.rotation.z = arrB.rotation.z = PI / 2;
  arrA.position.y += 0.05; arrB.position.y += 0.05;
});

// ============================================================ SET MAP: rival armies, the Naiman (L09-L10)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, 5.2], [-3.2, 5.2]], 0xa8a868);
for (const [x, z, s] of [[-2.7, -4.7, 0.35], [-2.0, -4.85, 0.4], [-2.95, -4.1, 0.3], [2.8, 4.7, 0.35]]) cyl(M.map, 0, s, s * 0.5, 5, lam(0x8a7a60), x, s * 0.25, z);
M.line([[-3.2, 1.2], [-1.6, 0.6], [0, 1.4], [1.4, 0.8], [3.2, 1.6]], { dashed: false, color: 0x4a7aa8, width: 0.07 });   // a river (unnamed)
M.region([[1.7, 3.0], [2.4, 2.8], [2.3, 4.6], [1.8, 4.7]], 0x6a5a3a);   // a dark valley (unnamed)
const unit = (c) => { const g = group(M.map); const m = lam({ color: c, emissive: 0x100808 }); for (let i = 0; i < 12; i++) box(g, 0.16, 0.12, 0.16, m, (i % 4 - 1.5) * 0.24, 0.07, (Math.floor(i / 4) - 1) * 0.24); return g; };
const blue = [unit(0x2e5ed2), unit(0x2e5ed2)], red = [unit(0xc83a2e), unit(0xc83a2e)], yel = [unit(0xd8b03a), unit(0xd8b03a), unit(0xd8b03a)];
const six = Array.from({ length: 6 }, (_, i) => box(M.map, 0.14, 0.1, 0.14, lam({ color: i ? 0xb8a890 : 0xc83a2e, emissive: 0x100808 }), 0, 0.05, 0));
each((t) => {
  const r1 = smooth(L(8) - 0.1, L(8) + 1.2, t), push = 0;
  const map1 = t < L(9);
  blue.forEach((g, i) => { g.visible = true;
    if (map1) g.position.set(lerp(2.4, 1.0, r1) + push * 1.0, 0, lerp(1.0, 1.6, r1) + i * 0.9 + push * 1.8);
    else { const s = smooth(at('crushed') - 0.3, at('crushed') + 0.5, t); g.position.set(lerp(1.4, -0.6, s), 0, lerp(-0.2, -2.2, s) + i * 0.9); } });
  red.forEach((g, i) => { const gone = smooth(at('took', 2) - 0.1, at('took', 2) + 0.4, t); g.visible = map1 || gone < 0.99; g.scale.setScalar(map1 ? 1 : Math.max(0.01, 1 - gone));
    if (map1) g.position.set(lerp(-2.4, -0.7, r1) + push * 1.6, 0, lerp(-1.2, 0.8, r1) + i * 0.9 + push * 1.6); else g.position.set(-1.5 + i * 0.5, 0, -2.9); });
  yel.forEach((g, i) => { const s = smooth(at('crushed') - 0.1, at('crushed') + 0.4, t); g.visible = !map1 && s < 0.99; g.position.set(-1.0 + i * 0.75, 0, -3.4 + (i % 2) * 0.7); g.scale.setScalar(Math.max(0.01, 1 - s)); });
  six.forEach((m, i) => { const s = lin(at('took', 2) + 0.2, L(10), t); m.visible = !map1 && t > at('took', 2) + 0.1; m.position.set(lerp(-1.3, -2.4, s) + (i % 3) * 0.13, 0.05, lerp(-2.9, -4.2, s) + Math.floor(i / 3) * 0.13); });
});

// ============================================================ SET HILL: the burial mound at dusk (L21)
const HILL = set({ sky: 'dusk', fog: [30, 140], ground: 'grass' });
hills(HILL, { z: -90, colors: [0x5a5a5a, 0x6a6266, 0x52505a] });
{ const hc = cyl(HILL, 3, 16, 7, 9, lam({ map: T.grass, color: 0xb0a080 }), 0, 3.5, -6); hc.rotation.y = 0.3;
  const top = group(HILL, 0, 7, -6); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, r = 0.5 + (i % 3) * 0.35; box(top, 0.5, 0.35, 0.45, lam(0x8a8478), Math.cos(a) * r, 0.18 + (i % 2) * 0.2, Math.sin(a) * r, 0, a, 0); }
  cyl(top, 0.4, 0.9, 0.9, 6, lam(0x7a746a), 0, 0.45, 0); }

// ============================================================ SET ROOM: the chronicle (L03 scroll; L24 the script fades; L25 the scholar writes)
const ROOM = set({ sky: false, bg: 0x140e0a, fog: [6, 22], ground: false, light: 0.9 });
plane(ROOM, 20, 20, lam({ map: T.desk }), 0, 0, 0, -PI / 2, 0, 6, 6);
box(ROOM, 14, 8, 0.3, lam({ map: T.plaster, color: 0x6a5040 }), 0, 4, -3);
const lamp = new THREE.PointLight(0xffb060, 5, 8, 1); lamp.position.set(1.2, 1.6, 0.4); ROOM.add(lamp);
{ const g = group(ROOM, 1.3, 0, -0.6); cyl(g, 0.12, 0.16, 0.6, 6, lam(0x5a3e26), 0, 0.3, 0); fire(g, 0, 0.62, 0, 0.3); }
// old script: vertical scribble columns (never readable); new copy: columns of small square blocks (never readable)
const colScript = (blocks) => tex(32, 48, (g) => { noise(g, 0, 0, 32, 48, 0xe2d2a4, .04);
  for (let c = 0; c < 6; c++) { const x = 27 - c * 5; if (!blocks) { px(g, x + 1, 3, col(0x2a2018), 1, 42); for (let y = 5; y < 44; y += 3) if (rnd() > .3) px(g, x + (rnd() > .5 ? 2 : -1), y, col(0x2a2018), 2, 1); }
    else for (let y = 3; y < 45; y += 4) { px(g, x, y, col(0x2a2018), 3, 1); px(g, x + (rnd() > .5 ? 0 : 2), y, col(0x2a2018), 1, 3); if (rnd() > .4) px(g, x, y + 2, col(0x2a2018), 3, 1); } } });
const oldTex = colScript(false), newTex = colScript(true);
const oldScroll = plane(ROOM, 1.0, 1.5, lam({ map: oldTex, transparent: true }), -0.2, 0.012, 0.2, -PI / 2);
const newSheet = plane(ROOM, 1.0, 1.5, lam({ map: newTex, transparent: true }), -0.2, 0.012, 0.2, -PI / 2);
const cover = plane(ROOM, 1.0, 1.5, lam({ map: T.parch }), -0.2, 0.011, 0.2, -PI / 2);   // blank paper under the new copy
const mask = group(ROOM, -0.2, 0.016, 0.2); const maskP = box(mask, 1.02, 0.004, 1.52, lam({ map: T.parch }), 0, 0, 0);   // slides off column by column
const scholar = person(deel(0x3a3a4a, { skin: 0xd8a882, hair: 0x141010, beard: true })); ROOM.add(scholar.g);
cyl(scholar.head, 0.15, 0.15, 0.16, 8, lam(0x141418), 0, 0.2, -0.01);
sit(scholar, -0.55); scholar.g.position.set(-0.2, -0.55, -1.15);
const brush = group(ROOM); cyl(brush, 0.012, 0.012, 0.32, 5, lam(0x8a6a44), 0, 0.16, 0); cyl(brush, 0, 0.018, 0.05, 5, lam(0x141010), 0, 0, 0);
each((t) => {
  const fade = smooth(at('lost') - 0.4, at('lost') + 0.5, t), writing = t >= L(23) - 0.1;
  oldScroll.visible = t < L(23) - 0.1; oldScroll.material.opacity = 1 - fade; cover.visible = writing || fade > 0.5;
  newSheet.visible = mask.visible = writing; scholar.g.visible = writing; brush.visible = writing;
  const k = lin(L(23), lineEnd(23) - 0.2, t);   // the copy grows from right to left
  maskP.scale.x = Math.max(0.01, 1 - k); maskP.position.x = -0.51 * k;
  const bx = lerp(0.25, -0.65, k), by = 0.06 + 0.04 * Math.abs(Math.sin(t * 9)), bz = 0.2 + 0.6 * Math.sin(t * 2.2);
  brush.position.set(bx, by, bz); brush.rotation.z = 0.2;
  scholar.arms[1].rotation.set(-1.1, 0, 0.3 + 0.2 * Math.sin(t * 2)); scholar.head.rotation.x = 0.55;
});

// ============================================================ shots (cut on words)
shot(0, NIGHT, [[0.35, 1.55, 0.1], [0, 1.2, -1.35]], [[0.3, 1.7, 0.2], [0, 1.5, -1.35]]);                                         // the fire: the two rise and grab him
shot(ENEMY, STEPPE, [[0.4, 2.0, -0.4], [0, 1.65, -3.4]], [[0.3, 1.95, -1.0], [0, 1.7, -3.4]], { ease: 'out' });                     // Temujin before his tent looks up
shot(L(1), NIGHT, [[0.35, 1.75, -0.25], [0, 1.65, -1.35]], [[0.3, 1.77, -0.5], [0, 1.7, -1.35]]);                                // Jamukha's face, held
shot(at('temujin'), STEPPE, [[-0.6, 1.8, -1.6], [0, 1.7, -3.4]], [[-0.5, 1.8, -2.0], [0, 1.72, -3.4]], { ease: 'out' });         // Temujin, close
shot(L(2), ROOM, [[-0.2, 1.7, 0.95], [-0.2, 0, 0.15]], [[-0.2, 1.4, 0.75], [-0.2, 0, 0.15]], { ease: 'out' });                    // the chronicle: a scroll of old script
shot(at('sworn'), ICE, [[0, 1.3, 3.4], [0, 0.8, 0]], [[0, 1.2, 2.9], [0, 0.8, 0]]);                                               // two boys on the ice
shot(L(3), ICE, [[0.15, 1.15, 1.85], [0, 0.92, 0]], [[0.1, 1.1, 1.65], [0, 0.9, 0]]);                                            // the knucklebones change hands
shot(at('frozen'), ICE, [[-6, 4, 8], [0, 0.5, 0]], [[-4, 3.5, 7], [0, 0.5, 0]], { ease: 'out' });                               // the frozen river, wide
shot(L(4), ICE, [[0.15, 1.05, -3.65], [0, 0.82, -5.2]], [[0.1, 1.0, -3.85], [0, 0.8, -5.2]]);                                     // spring: arrows swapped
shot(L(5), STEPPE, [[21.5, 2.2, 37], [21.5, 1.4, 30.8]], [[27, 2.2, 37], [27, 1.4, 30.8]]);                                              // two riders side by side
shot(at('shared'), STEPPE, [[24.5, 2.0, 18], [28, 1.4, 12.5]], [[23.5, 2.0, 17.4], [26.8, 1.4, 12.5]]);                          // they walk ahead of the carts
shot(L(6), STEPPE, [[25.0, 1.85, 15.4], [26.2, 1.7, 13.0]], [[24.7, 1.85, 15.2], [26.0, 1.7, 13.0]]);                            // Jamukha speaks; Temujin silent
shot(L(7), STEPPE, [[32.4, 1.8, 15.8], [35.0, 1.6, 13.7]], [[32.8, 1.8, 15.5], [35.0, 1.6, 13.7]]);                              // the wife warns him
shot(at('night'), NIGHT, [[20, 3, -8], [24, 1.5, -24]], [[18, 3, -8], [20, 1.5, -24]]);                                         // carts leave under the moon
shot(L(8), M.set, [[0, 9, 1.4], [0, 0, 1.0]], [[0, 7.6, 1.1], [0, 0, 0.9]], { ease: 'out', up: 'map' });                          // rival armies close
shot(L(9), M.set, [[0.2, 7.4, -1.2], [0.2, 0, -1.6]], [[0, 6.6, -1.4], [0, 0, -1.8]], { ease: 'out', up: 'map' });                 // 1204: the Naiman broken
shot(at('took', 2) - 0.2, M.set, [[-1.7, 5.6, -3.2], [-1.7, 0, -3.5]], [[-1.9, 4.9, -3.5], [-1.9, 0, -3.8]], { ease: 'out', up: 'map' }); // Jamukha's people gone: six dots
shot(L(10), NIGHT, [[-6.4, 2.0, -2.6], [-6.2, 1.2, -9]], [[-6.4, 2.4, -3.4], [-6.2, 1.5, -11]]);                                // six men climb into the mountains
shot(L(11), NIGHT, [[1.0, 1.7, 1.5], [0, 0.9, -1.0]], [[0.8, 1.6, 1.2], [0, 1.0, -1.1]]);                                        // the fire again
shot(at('turned') + 0.05, NIGHT, [[0.3, 1.75, -0.25], [0, 1.6, -1.35]], [[0.25, 1.78, -0.5], [0, 1.7, -1.35]], { ease: 'out' });   // they turn on him
shot(L(12), STEPPE, [[2.6, 2.1, 2.4], [0.4, 1.3, -2.6]], [[2.2, 2.0, 1.8], [0.4, 1.3, -2.6]]);                                   // the messenger kneels before Temujin
shot(at('crows'), STEPPE, [[0, 3.0, 6.0], [0, 4.8, -4]], [[0.3, 3.0, 5.8], [0.6, 4.9, -4]]);                                         // crows over the tent
shot(at('servants'), STEPPE, [[-1.5, 1.8, 4.6], [-0.6, 1.4, 1.6]], [[-1.3, 1.8, 4.3], [-0.6, 1.4, 1.6]]);                       // the five behind the captive
shot(L(13), STEPPE, [[0.5, 1.85, -1.4], [0, 1.75, -3.4]], [[0.4, 1.85, -1.8], [0, 1.78, -3.4]], { ease: 'out' });                 // Temujin's verdict
shot(at('hands'), STEPPE, [[0.9, 2.0, 5.4], [0, 1.4, 1.0]], [[0.7, 1.9, 4.9], [0, 1.4, 1.0]]);                                  // the five stand behind Jamukha
shot(at('live'), STEPPE, [[0.6, 1.8, 2.2], [0, 1.7, -3.4]], [[0.5, 1.8, 1.6], [0, 1.75, -3.4]], { ease: 'out' });                  // Temujin points
shot(L(14), STEPPE, [[-3, 2.6, 6.5], [3, 1.2, 0]], [[-3.5, 2.8, 7.0], [5, 1.2, -1]]);                                           // the five led away behind the tents
shot(at('front'), STEPPE, [[0.3, 1.75, -0.7], [0, 1.68, 0.4]], [[0.25, 1.75, -0.85], [0, 1.7, 0.4]]);                            // Jamukha's face (the deaths are never shown)
shot(L(15), STEPPE, [[0.55, 1.95, 1.3], [0, 1.5, -3.4]], [[0.5, 1.92, 1.1], [0, 1.52, -3.4]]);                                     // the offer, over Jamukha's shoulder
shot(L(16), STEPPE, [[0.35, 1.75, -0.7], [0, 1.68, 0.4]], [[0.3, 1.75, -0.8], [0, 1.7, 0.4]]);                                  // Jamukha refused: he turns his head
shot(L(17) + 0.1, STEPPE, [[-0.6, 1.8, -0.9], [0, 1.65, 0.4]], [[-0.45, 1.78, -0.6], [0, 1.66, 0.4]]);                           // the louse and the thorn
shot(at('thorn'), STEPPE, [[-0.5, 1.8, -1.7], [0, 1.72, -3.4]], [[-0.45, 1.8, -2.0], [0, 1.72, -3.4]]);                          // Temujin listens
shot(L(18), STEPPE, [[0.5, 1.6, -1.0], [0, 1.6, 0.4]], [[0.45, 1.58, -0.8], [0, 1.55, 0.4]]);                                   // Jamukha bows his head and asks
shot(at('blood'), STEPPE, [[0.4, 1.8, -1.6], [0, 1.72, -3.4]], [[0.35, 1.8, -1.9], [0, 1.72, -3.4]]);                             // Temujin bows his head
shot(at('gave'), HILL, [[0.5, 7.9, 2.4], [0, 7.2, -6]], [[0.4, 7.8, 1.4], [0, 7.3, -6]], { ease: 'out' });                             // a mound of stones on a high hill at dusk
shot(L(20), STEPPE, [[-40, 9, 26], [-40, 1, -4]], [[-40, 7, 20], [-40, 1.5, -6]], { ease: 'out' });                              // 1206: the clans gather
shot(at('source'), STEPPE, [[-44, 4.5, 4], [-40, 1.0, -14]], [[-43, 4.0, 2], [-40, 1.0, -16]]);                                   // the river's source behind the banner pole
shot(L(21), STEPPE, [[-37.6, 1.6, 2.4], [-40, 3.6, -3.5]], [[-37.9, 1.7, 2.0], [-40, 3.8, -3.5]]);                                 // the banner rises
shot(at('khan', 2), STEPPE, [[-40, 2.0, 1.4], [-40, 2.0, -2.2]], [[-40, 1.9, 0.6], [-40, 2.0, -2.2]], { ease: 'out' });           // Temujin before the banner
shot(L(22), ROOM, [[-0.2, 1.7, 0.95], [-0.2, 0, 0.15]], [[-0.2, 1.9, 1.05], [-0.2, 0, 0.15]]);                                   // the old script fades into the dark
shot(L(23), ROOM, [[0.9, 1.2, 1.4], [-0.25, 0.4, -0.3]], [[1.1, 1.3, 1.7], [-0.3, 0.45, -0.4]], { ease: 'out' });                // a scholar writes the sounds in characters
shot(at('kept'), ROOM, [[0.2, 1.0, 1.25], [-0.2, 0, 0.3]], [[0.15, 0.85, 1.1], [-0.2, 0, 0.3]], { ease: 'out' });                // the copy, close
flash(ENEMY, { d: 0.12, o: 0.6 }); flash(L(2)); flash(L(8)); flash(L(10)); flash(L(12)); flash(at('gave')); flash(L(20)); flash(L(22));
label('Jamukha', at('jamukha') - 0.05, at('temujin') - 0.1, { x: 0.1, y: 0.22 });
label('Temujin', at('temujin'), L(2) - 0.1, { x: 0.1, y: 0.22 });
label('Secret History', at('secret'), at('sworn') - 0.1, { x: 0.1, y: 0.22 });
label('Onon River', at('onon'), L(4) - 0.1, { x: 0.1, y: 0.22 });
label('Naiman', at('naiman'), L(10) - 0.1, { x: 0.1, y: 0.22 });
label('Source of the Onon', at('source'), L(21) - 0.1, { x: 0.1, y: 0.22 });
emph(['seized', 1], 'knucklebones', 'turned', 'live', 'refused', 'blood', 'banner', 'words');
