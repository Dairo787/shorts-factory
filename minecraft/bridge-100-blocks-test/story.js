// TEST VIDEO (branch only): "Can a Bridge Made of 100 Blocks Hold a Train?"  Build it, test it, break it.
// The one fixed rule of this toy simulation: the weight on a gap must not exceed 560 / gap length (tonnes).
// Gap 14 -> 40 t, gap 7 -> 80 t ("half the gap, double the load", as for an ideal beam). Tonnes are invented.
const { THREE, DUR, at, lineStart, lineEnd, lineWords, V, M, WM, B, box, group, each, puffs, set, terrain, trees, water,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, shot, shake, emph } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];
const limit = (gap) => 560 / gap;

const S = set({ sky: 'day', ground: null, fog: [90, 260] });
const sfx = [];

// ---------------------------------------------------------------- landscape: two banks, a river 6 blocks below the deck
const banks = group(S, 0, -7, 0);
terrain(banks, (i, j) => {
  const x = i + .5; if (x > -10 && x < 10) return 0;
  const hill = (j < -9 ? Math.min(6, Math.floor((-9 - j) / 3)) : 0) + (Math.abs(x) > 24 ? Math.min(3, Math.floor((Math.abs(x) - 24) / 4)) : 0);
  return 7 + hill;
}, { x0: -48, x1: 47, z0: -40, z1: 9 });
banks.children.forEach((m) => { m.position.x += .5; });                 // block cells between whole numbers
water(S, -70, -70, 70, 90, -5.85);                                      // surface at y = -6
B(S, WM.dirt, -70, -8, -70, 70, -7, 90);
trees(S, [[-15, -6, 0, 4], [-21, -3, 0, 5, 'pine'], [15, -7, 0, 4, 'pine'], [20, -4, 0, 5], [-28, 4, 0, 4], [30, 3, 0, 4], [-13, -12, 1, 4, 'pine'], [13, -14, 1, 5]]);
for (const side of [-1, 1]) {                                            // track on the banks (not part of the 100)
  for (let i = 0; i < 38; i++) B(S, M.log[0], side * (10.3 + i) - .2, 0, -.95, side * (10.3 + i) + .2, .08, .95);
  for (const z of [-.65, .65]) B(S, 'steel', side < 0 ? -48 : 10, .08, z - .07, side < 0 ? -10 : 48, .2, z + .07);
}

for (let i = 0; i < 46; i++) {                                           // boulders in the river (scenery)
  const side = i % 2 ? 1 : -1, x = side * (5 + rnd() * 4.3), z = -34 + rnd() * 66, s = .5 + rnd() * 1.5;
  if (Math.abs(z) > 2.5) box(S, i % 3 ? WM.stone : WM.cobble, x, -6.2 + s * .2, z, s, s * .7, s);
}

// ---------------------------------------------------------------- the 100 blocks
const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
const edgeMat = new THREE.LineBasicMaterial({ color: 0x2b2018 });
const deckMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e9a45a' : x === 15 || y === 15 ? '#9a5a26' : '#cf8238'), .94 + rnd() * .12)));
const pierMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#dcd6cb' : x === 15 || y === 15 ? '#77716a' : '#b3ada3'), .93 + rnd() * .12)));
const blocks = [];
function block(x, y, z, mat, extra = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); m.castShadow = m.receiveShadow = true; S.add(m);
  m.add(new THREE.LineSegments(edgeGeo, edgeMat));
  const b = { m, x, y, z, ...extra }; blocks.push(b); return b;
}
// towers: 3 x 2 x 5 = 30 each. The inner slice (10 each) later moves to the middle pillar.
for (const side of [-1, 1]) for (let k = 0; k < 5; k++) for (const z of [-.5, .5]) for (const d of [9.5, 8.5, 7.5])
  block(side * d, -5.5 + k, z, pierMat, d === 7.5 ? { to: { x: side * .5, y: -5.5 + k, z } } : {});
// deck: 20 x 2 = 40
for (let i = 0; i < 20; i++) for (const z of [-.5, .5]) {
  const b = block(-9.5 + i, -.5, z, deckMat, { deck: true });
  B(b.m, M.log[0], -.2, .5, -.45, .2, .57, .45);                                     // sleeper
  B(b.m, 'steel', -.5, .57, (z < 0 ? -.15 : .15) - .07, .5, .69, (z < 0 ? -.15 : .15) + .07);
}
if (blocks.length !== 100) throw new Error(`bridge is ${blocks.length} blocks, not 100`);

// construction: bottom layers first, towers then deck
const bT0 = L(1) - .15, bT1 = E(2) - .5;
[...blocks].sort((a, b) => (a.deck ? 1 : 0) - (b.deck ? 1 : 0) || a.y - b.y || a.x - b.x).forEach((b, i) => { b.t = bT0 + i / 99 * (bT1 - bT0); sfx.push({ t: b.t, k: 'clack' }); });

// ---------------------------------------------------------------- trains
const goldMat = M.gold, wheelMat = M.dark;
function car(kind) {
  const g = new THREE.Group(); S.add(g);
  const wheels = (xs) => { for (const x of xs) for (const z of [-.72, .72]) box(g, wheelMat, x, .32, z, .64, .64, .22); };
  if (kind === 'engine') {
    B(g, 'dark', -1.65, .5, -.85, 1.65, .85, .85);
    B(g, '#c63d33', -.35, .85, -.6, 1.45, 1.95, .6);                                // boiler
    B(g, '#c63d33', -1.6, .85, -.85, -.35, 2.55, .85);                              // cab
    B(g, 'dark', -1.72, 2.55, -.95, -.25, 2.75, .95);
    B(g, 'glass', -1.3, 1.7, -.87, -.65, 2.25, .87);
    B(g, 'dark', .75, 1.95, -.22, 1.2, 2.7, .22);
    B(g, 'gold', 1.45, 1.2, -.3, 1.6, 1.6, .3);
  } else {
    B(g, 'dark', -1.65, .5, -.85, 1.65, .8, .85);
    const c = kind === 'gold' ? '#4a5566' : '#2f7d6d';
    for (const z of [-.85, .7]) B(g, c, -1.6, .8, z, 1.6, 1.6, z + .15);
    for (const x of [-1.6, 1.45]) B(g, c, x, .8, -.7, x + .15, 1.6, .7);
    if (kind === 'gold') for (const [x, y] of [[-.95, 1.2], [0, 1.2], [.95, 1.2], [-.5, 2.0], [.5, 2.0]]) box(g, goldMat, x, y + .1, 0, .9, .8, 1.3);
    else B(g, 'gravel', -1.45, .8, -.7, 1.45, 1.25, .7);
  }
  wheels([-1.05, 1.05]);
  return g;
}
const PITCH = 3.5, WEIGHT = { engine: 20, wagon: 10, gold: 40 };
const keys = (list) => (t) => { if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, x] = list[i - 1], [b, y] = list[i]; return lerp(x, y, lin(a, b, t)); } return list[list.length - 1][1]; };
// a train: kinds front-to-back, front(t) = x of the nose, visible in [s, e)
function train(kinds, s, e, front) { return { kinds, s, e, front, cars: kinds.map(car), w: kinds.reduce((a, k) => a + WEIGHT[k], 0) }; }
const carX = (tr, i, t) => tr.front(t) - PITCH * i - PITCH / 2;
const loadOn = (tr, t, [a, b]) => tr.kinds.reduce((sum, k, i) => { const c = carX(tr, i, t); return sum + WEIGHT[k] * clamp((Math.min(c + PITCH / 2, b) - Math.max(c - PITCH / 2, a)) / PITCH, 0, 1); }, 0);

const G14 = [[-7, 7]], G7 = [[-8, -1], [1, 8]];
const T0 = train(['engine', 'wagon', 'wagon', 'wagon'], 0, L(1) - .2, keys([[0, -10.6], [L(1), -8.2]]));
const T1 = train(['engine'], L(5) - .1, L(7) - .15, keys([[L(5), -9], [word(5, 4).s, 1.75], [E(5), 3], [E(6), 4.2], [L(7) - .15, 17]]));
const T2 = train(['engine', 'wagon', 'wagon'], L(7) - .15, L(9) - .1, keys([[L(7), -7], [word(7, 5).s, 5.25], [E(8) - .2, 5.25], [L(9) - .1, 15]]));
const tReb = word(11, 3).s;                                   // the collapse stays on screen into the next line
const T3 = train(['engine', 'wagon', 'wagon', 'wagon'], L(9) - .1, tReb, keys([[L(9) - .1, -6], [E(9), 4.2], [E(10) + 3, 4.2]]));
const T4 = train(['engine', 'gold', 'gold', 'gold', 'gold', 'gold'], L(14) - .1, DUR + 1, keys([[L(14) - .1, -6], [L(16) + .2, 12]]));
const trains = [T0, T1, T2, T3, T4];

// ---------------------------------------------------------------- the rule decides when it breaks
let tb1 = null; for (let t = T3.s; t < T3.s + 8; t += 1 / 120) if (loadOn(T3, t, G14[0]) > limit(14) + 1e-6) { tb1 = t; break; }
if (tb1 === null) throw new Error('test three never exceeds the limit');
const tb2 = word(17, 7).e;                                   // block 101 (1 t) lands on the right half
const tMove = L(12);
for (const t of [T1, T2]) for (let s = t.s; s < t.e; s += 1 / 30) if (loadOn(t, s, G14[0]) > limit(14) + 1e-6) throw new Error('a passing test broke the rule');
for (let s = T4.s; s < tb2; s += 1 / 30) for (const g of G7) if (loadOn(T4, s, g) > limit(7) + 1e-6) throw new Error('gold train exceeds 80 t');
const stopped = G7.map((g) => Math.round(loadOn(T4, tb2 - .01, g)));
if (stopped[1] !== 80) throw new Error(`right side holds ${stopped[1]} t before block 101, not 80`);

// ---------------------------------------------------------------- falling
const FLOOR = -5.9, GRAV = 11;
function fall(x0, y0, t, t0, spin) {                       // -> { y, rz, x }
  const d = Math.max(0, t - t0), th = Math.sqrt(Math.max(0, y0 - FLOOR) / GRAV);
  const k = Math.min(d, th), after = Math.max(0, d - th);
  return { y: y0 - GRAV * k * k - Math.min(.35, after * .3), rz: spin * k / Math.max(th, .1), x: x0 + spin * .5 * k, hit: t0 + th };
}
const splashes = [];
const splash = (t, x, z = 0) => splashes.push({ t, x, y: -5.9, z, n: 14, r: 1.1, s: .42, col: '#cfe8ff', g: 2.2 });
const dust = [];
const broken = [];
for (const b of blocks) if (b.deck && Math.abs(b.x) < 7) {
  b.fall1 = { t0: tb1 + Math.abs(b.x) * .045, spin: (b.x < 0 ? -1 : 1) * (.7 + rnd() * .9) * (b.z < 0 ? 1 : .8) };
  broken.push(b);
}
for (const b of blocks) if (b.deck && b.x > 1 && b.x < 8) b.fall2 = { t0: tb2 + Math.abs(b.x - 4.5) * .05, spin: (b.x < 4.5 ? -1 : 1) * (.7 + rnd() * .9) };
for (const x of [-5.5, -2.5, .5, 3.5, 5.5]) splash(tb1 + Math.abs(x) * .045 + .72, x, rnd() - .5);
for (const x of [2.5, 4.5, 6.5]) splash(tb2 + Math.abs(x - 4.5) * .05 + .72, x, rnd() - .5);
for (const [t, x] of [[tb1, 0], [tb2, 4.5]]) { dust.push({ t, x, y: -.3, z: 0, n: 24, r: 1.6, s: .35, col: '#e8d9c0' }); sfx.push({ t, k: 'crack' }, { t: t + .75, k: 'splash' }); shake(t, .09); shake(t + .72, .07); }
shake(tb2 + .02, .05);
for (const b of blocks) if (b.to) { b.mt = tMove + Math.abs(b.y + 5.5) * .0 + (b.y + 5.5) * .24 + (b.z > 0 ? .08 : 0); sfx.push({ t: b.mt + .55, k: 'clack' }); dust.push({ t: b.mt + .55, x: b.to.x, y: b.to.y - .5, z: b.to.z, n: 5, r: .5, s: .16 }); }
for (let i = 0; i < 10; i++) sfx.push({ t: tReb + .3 + i * .07, k: 'clack' });
puffs(S, splashes, 160); puffs(S, dust, 140);
puffs(S, blocks.filter((b, i) => i % 3 === 0).map((b) => ({ t: b.t, x: b.x, y: b.y - .45, z: b.z, n: 6, r: .5, s: .15 })), 90);

// block 101
const extra = block(4.5, 6, 0, lam(tex16((x, y) => mul(C(x === 0 || y === 0 || x === 15 || y === 15 ? '#7d1712' : '#e2392c'), .95 + rnd() * .1))));
extra.extra = true;

const sag = (x, t) => {                                       // the deck bends with the load on it (drawn, not part of the rule)
  const tr = trains.find((r) => t >= r.s && t < r.e); if (!tr) return 0;
  const half = t > tReb + .9;
  for (const [a, b] of half ? G7 : G14) if (x > a && x < b) return -.55 * Math.pow(Math.min(1, loadOn(tr, Math.min(t, half ? tb2 : tb1), [a, b]) / limit(b - a)), 2) * Math.sin(Math.PI * (x - a) / (b - a));
  return 0;
};

function blockPose(b, t) {
  const p = { x: b.x, y: b.y, z: b.z, rz: 0, s: 1, sy: 1, vis: true };
  if (b.extra) {
    const t0 = L(17) + .3; p.vis = t >= t0;
    if (t < tb2) { const k = lin(t0, tb2, t); p.y = 2.6 + 5 * (1 - k * k); p.rz = (1 - k) * 2; }
    else { const f = fall(b.x, 2.6, t, tb2 + .02, .8); p.y = f.y; p.x = f.x; p.rz = f.rz; }
    return p;
  }
  if (t >= L(1) - .2 && t < b.t + .001) {                                  // dropping in
    const u = t - (b.t - .28); p.vis = u >= 0; const k = clamp(u / .28, 0, 1); p.y = b.y + 4 * (1 - k * k); p.s = .55 + .45 * k; return p;
  }
  if (t >= b.t && t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); p.sy = 1 - k; p.y = b.y + (v < .18 ? .3 * Math.sin(Math.PI * v / .18) : 0) - k / 2; return p; }
  if (b.to && t >= b.mt) {                                                 // tower slice flies to the middle
    const k = easeIO(lin(b.mt, b.mt + .55, t));
    p.x = lerp(b.x, b.to.x, k); p.y = lerp(b.y, b.to.y, k) + Math.sin(Math.PI * k) * (8 - (b.y + 5.5)); p.rz = k * Math.PI * 2 * Math.sign(-b.x);
    if (t > b.mt + .55) p.rz = 0; return p;
  }
  if (b.deck) p.y += sag(b.x, t);
  for (const [f, t1] of [[b.fall1, tReb], [b.fall2, DUR + 1]]) {
    if (!f || t < f.t0 || (f === b.fall2 && t < tb2)) continue;
    const at_ = (s) => fall(b.x, b.y - (f === b.fall2 ? .5 : .5), s, f.t0, f.spin);
    if (t < t1) { const q = at_(t); p.x = q.x; p.y = q.y + .5 * (1 - lin(f.t0, f.t0 + .15, t)); p.rz = q.rz; return p; }
    const s0 = t1 + Math.abs(b.x) * .04, k = easeIO(lin(s0, s0 + .7, t));    // rebuild: the pieces rise back
    if (k < 1) { const q = at_(t1); p.x = lerp(q.x, b.x, k); p.y = lerp(q.y, b.y, k) + Math.sin(Math.PI * k) * 2; p.rz = q.rz * (1 - k); return p; }
  }
  return p;
}

// ---------------------------------------------------------------- gap markers (yellow bars under the deck)
const marks = (gaps) => gaps.map(([a, b]) => { const g = group(S, 0, -2, 1.3);
  const m = new THREE.MeshBasicMaterial({ color: 0xffd23a });
  B(g, m, a, -.12, -.1, b, .12, .1); B(g, m, a, -.7, -.1, a + .25, .7, .1); B(g, m, b - .25, -.7, -.1, b, .7, .1); return g; });
const mk14 = marks(G14), mk7 = marks(G7);

// ---------------------------------------------------------------- on-screen read-outs
const DIG = ['.###.#...##..###.#.###..##...#.###.', '..#...##....#....#....#....#...###.', '.###.#...#....#...#...#...#...#####', '####.....#....#.###.....#....#####.', '...#...##..#.#.#..#.#####...#....#.',
  '######....####.....#....##...#.###.', '..##..#...#....####.#...##...#.###.', '#####....#...#...#...#....#....#...', '.###.#...##...#.###.#...##...#.###.', '.###.#...##...#.####....#...#..##..'];
const px = (s) => String(s).replace(/[0-9]/g, (d) => `<svg style="display:inline-block;width:.7em;height:.95em;vertical-align:-.14em;margin:0 .02em" viewBox="0 0 5 7">${[...DIG[d]].map((c, k) => c === '#' ? `<rect x="${k % 5}" y="${Math.floor(k / 5)}" width="1.04" height="1.04" fill="currentColor"/>` : '').join('')}</svg>`);
const root = document.getElementById('root');
const hud = (css) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:540px;transform:translateX(-50%);white-space:nowrap;text-align:center;font-family:Pixelify;font-weight:700;color:#fff;display:none;font-variant-ligatures:none;${css}`; root.appendChild(d); return d; };
const plate = 'background:#2e251dee;border:7px solid #15100c;box-shadow:10px 10px 0 rgba(0,0,0,.35);padding:16px 30px;';
const note = hud('top:150px;font-size:40px;padding:8px 18px;background:#000a;');
const title = hud('top:250px;font-size:74px;line-height:1.15;' + plate);
const panel = hud('top:235px;width:860px;font-size:52px;' + plate);
const stamp = hud('top:1290px;font-size:130px;padding:6px 36px 14px;border:10px solid #fff;box-shadow:12px 12px 0 rgba(0,0,0,.35);');
note.textContent = 'Simplified block sim - made-up tonnes'; note.style.display = 'block';
title.innerHTML = px('100 blocks<br>vs a train');
const show = (el, html, css) => { el.style.display = html == null ? 'none' : 'block'; if (html != null && el._h !== html) { el.innerHTML = html; el._h = html; } if (css) Object.assign(el.style, css); };
const meter = (load, max) => {
  const over = load > max + 1e-6, c = over ? '#ff4436' : load > max * .9 ? '#ffd23a' : '#6fdc5a';
  return `<div style="color:${c};font-size:88px;margin-top:6px">${px(Math.ceil(load - 1e-6))} t <span style="color:#fff;font-size:56px">/ ${px(max)} t</span></div>
  <div style="height:38px;background:#15100c;margin-top:12px"><div style="height:38px;width:${Math.min(100, load / max * 100)}%;background:${c}"></div></div>`;
};
const STAMPS = [[word(6, 0).s, E(6) + .1, 'Holds', '#2e9e3a'], [word(8, 0).s, E(8) + .1, 'Holds', '#2e9e3a'], [tb1 + .2, tReb - .05, 'Broke', '#c8271b'],
  [word(16, 4).s, L(17), 'Holds', '#2e9e3a'], [tb2 + .25, DUR + 1, 'Broke', '#c8271b']];
for (const s of STAMPS) sfx.push({ t: s[0], k: s[2] === 'Holds' ? 'ding' : 'boom' });

each((t) => {
  for (const b of blocks) { const p = blockPose(b, t); b.m.visible = p.vis; b.m.position.set(p.x, p.y, p.z); b.m.rotation.z = p.rz; b.m.scale.set(p.s, p.s * p.sy, p.s); }
  for (const tr of trains) tr.cars.forEach((g, i) => {
    g.visible = t >= tr.s && t < tr.e; if (!g.visible) return;
    const tb = tr === T3 ? tb1 : tr === T4 ? tb2 : 1e9, gap = tr === T3 ? G14[0] : G7[1];
    let x = carX(tr, i, Math.min(t, tb)), y = .2 + sag(x, Math.min(t, tb - .01)), rz = 0;
    if (tr !== T4 || x < 8.5) rz = Math.atan2(sag(x + .8, Math.min(t, tb - .01)) - sag(x - .8, Math.min(t, tb - .01)), 1.6);
    const over = Math.min(x + 1.75, gap[1]) - Math.max(x - 1.75, gap[0]);
    if (t >= tb && over > .6) { const q = fall(x, y, t, tb + .08 + i * .03, (x < (gap[0] + gap[1]) / 2 ? -1 : 1) * (.6 + .25 * (i % 2))); x = q.x; y = q.y; rz += q.rz; }
    g.position.set(x, y, 0); g.rotation.z = rz;
  });
  const gapOn = t >= L(3) && t < L(5) - .1, halfOn = t >= word(13, 0).s && t < L(14) - .1;
  mk14.forEach((g) => { g.visible = gapOn; }); mk7.forEach((g) => { g.visible = halfOn; });

  show(title, t < L(1) - .1 ? title.innerHTML : null);
  const tr = trains.find((r) => r !== T0 && t >= r.s && t < r.e);
  let html = null;
  if (t >= L(1) - .1 && t < L(3)) html = `Blocks<div style="font-size:110px">${px(blocks.filter((b) => !b.extra && t >= b.t).length)} / ${px(100)}</div>`;
  else if (t >= L(3) && t < L(5) - .1) html = `The rule<div style="font-size:64px;color:#ffd23a;margin-top:8px">${px(14)} block gap<br>max ${px(40)} t</div>`;
  else if (t >= L(5) - .1 && t < tReb) html = `Weight on the gap` + meter(tr ? loadOn(tr, Math.min(t, tb1 + .01), G14[0]) : 0, 40);
  else if (t >= tReb && t < L(13) - .05) html = `Same ${px(100)} blocks<div style="font-size:60px;color:#ffd23a">move ${px(20)}</div>`;
  else if (t >= L(13) - .05 && t < L(14) - .1) html = `New gaps<div style="font-size:64px;color:#ffd23a;margin-top:8px">${px(7)} blocks<br>max ${px(80)} t each</div>`;
  else if (t >= L(14) - .1) {
    const l = t >= tb2 ? 81 : Math.max(...G7.map((g) => loadOn(T4, t, g)));
    html = `${t >= L(15) && t < L(16) ? `<span style="color:#ffd23a">Train: ${px(220)} t</span>` : 'Weight on one side'}` + meter(l, 80);
  }
  show(panel, html);
  const st = STAMPS.find(([a, b]) => t >= a && t < b);
  show(stamp, st ? st[2] : null, st ? { background: st[3], transform: `translateX(-50%) scale(${(1 + .5 * Math.max(0, 1 - (t - st[0]) / .15)).toFixed(3)}) rotate(-5deg)` } : null);
  window.__stats.sfx = sfx.map((s) => [+s.t.toFixed(3), s.k]);      // read by sfx.py from the render log
});

// ---------------------------------------------------------------- camera
const cam = (az, el, d, tx, ty) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [[tx + d * Math.sin(a) * Math.cos(e), ty + d * Math.sin(e), d * Math.cos(a) * Math.cos(e)], [tx, ty, 0]]; };
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, cam(-58, 18, 50, -5, -1), cam(-52, 17, 44, -4, -1));                    // hook: the train at the edge
sh(L(1) - .15, cam(48, 30, 66, 0, -2), cam(36, 26, 60, 0, -2));               // build
sh(L(3), cam(30, 16, 68, 0, -2), cam(20, 14, 64, 0, -2));                     // the rule, gap marked
sh(L(5) - .1, cam(-52, 22, 58, -1, -1), cam(-42, 20, 56, 1, -1));             // test one
sh(L(7) - .15, cam(46, 20, 58, 0, -1), cam(36, 17, 54, 0, -1));               // test two
sh(L(8), cam(-40, 5, 52, 0, -1.5), cam(-34, 4, 48, 0, -1.5));                 // low: it holds
sh(L(9) - .1, cam(-44, 22, 62, -1, -1), cam(-30, 18, 56, 0, -1.5));           // test three
sh(tb1 + .3, cam(40, 30, 54, 0, -3), cam(34, 28, 48, 0, -4), { ease: 'out' }); // collapse
sh(tReb, cam(34, 28, 66, 0, -2), cam(24, 22, 64, 0, -2));                     // rebuild
sh(tMove, cam(22, 20, 68, 0, -1), cam(12, 16, 62, 0, -2));                    // blocks fly to the middle
sh(L(13) - .05, cam(14, 10, 66, 0, -2), cam(8, 9, 62, 0, -2));                // two gaps
sh(L(14) - .1, cam(-60, 22, 48, -5, 0), cam(-52, 20, 52, -2, -1));            // gold
sh(L(15), cam(52, 26, 72, 0, -1), cam(42, 23, 68, 0, -1));                    // the whole train
sh(L(16), cam(30, 12, 68, 0, -1), cam(22, 11, 62, 1, -1));                    // holds
sh(L(17), cam(30, 14, 52, 4, 1.5), cam(26, 12, 46, 4, 1));                    // block 101
sh(tb2 + .2, cam(34, 24, 54, 3, -2), cam(24, 20, 60, 1, -2), { ease: 'out' }); // final
emph('eighty-one', 'gold', 'gone');
