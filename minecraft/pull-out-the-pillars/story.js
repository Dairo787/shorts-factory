// Cubic Curious, "Build It. Test It. Break It.": How many pillars can we pull out before this tower falls?
// The one fixed rule of this toy simulation: blocks never break; the tower stands while its centre of weight (straight
// below the middle of the tower, x = 0, z = 0) lies inside the area spanned by the pillars still in place (their support
// polygon: the convex hull of their footprints). The code computes every outcome from that rule and asserts it.
const { THREE, DUR, at, lineStart, lineEnd, lineWords, V, M, WM, B, box, inst, group, each, puffs, set, trees,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, shot, shake, emph,
  sfx, orbit, tile, fall, digits, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];

// ---------------------------------------------------------------- the rule
const CX = 0, CZ = 0;                                           // centre of weight, projected to the ground
function hull(pts) {                                            // monotone chain convex hull
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const footprint = (ps) => hull(ps.flatMap((p) => [[p.x - .5, p.z - .5], [p.x + .5, p.z - .5], [p.x + .5, p.z + .5], [p.x - .5, p.z + .5]]));
function inside(poly, x, z) {                                   // strictly inside a counter-clockwise convex polygon
  if (poly.length < 3) return false;
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length];
    if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) <= 1e-9) return false; }
  return true;
}
const stands = (ps) => inside(footprint(ps), CX, CZ);

const S = set({ sky: 'day', ground: 'grass', fog: [90, 300] });

// ---------------------------------------------------------------- town square (scenery, never in the fall path x 1..16)
B(S, WM.concrete, -9, 0, -7, 19, .06, 7);
const pave = lam(tex16((x, y) => mul(C((x % 8 === 0 || y % 8 === 0) ? '#8f8a80' : '#bdb7ab'), .94 + rnd() * .1)));
B(S, pave, -30, 0, 7, 40, .04, 11);                             // a path in front
const houseCols = ['#e8dcc4', '#d9a679', '#c9d6e0', '#e3c9a0', '#cfd9bd'];
function house(x, z, w, d, h, k) {
  const g = group(S, x, 0, z);
  B(g, solid(houseCols[k % houseCols.length]), -w / 2, 0, -d / 2, w / 2, h, d / 2);
  B(g, M.roof, -w / 2 - .3, h, -d / 2 - .3, w / 2 + .3, h + .5, d / 2 + .3);
  B(g, M.roof, -w / 2 + .5, h + .5, -d / 2 + .3, w / 2 - .5, h + 1, d / 2 - .3);
  for (let i = -w / 2 + 1; i < w / 2 - .5; i += 2) B(g, 'dark', i, h * .45, d / 2, i + .8, h * .45 + .9, d / 2 + .05);
  B(g, 'plank', -.5, 0, d / 2, .5, 1.6, d / 2 + .05);
}
function solid(hex) { return lam(tex16(() => mul(C(hex), .93 + rnd() * .12))); }
[[-16, -14, 6, 5, 4], [-7, -15, 5, 5, 5], [2, -16, 6, 5, 4], [11, -15, 5, 5, 6], [20, -14, 6, 5, 4], [29, -13, 5, 5, 5],
 [-22, -4, 5, 6, 4], [-24, 5, 5, 5, 5], [28, -3, 5, 6, 4], [-34, 16, 6, 5, 4], [40, 17, 6, 5, 5], [-36, 7, 5, 5, 4]]
  .forEach(([x, z, w, d, h], k) => house(x, z, w, d, h, k));
trees(S, [[-12, -8, 0, 4], [-4, -9, 0, 5, 'pine'], [7, -9, 0, 4], [15, -9, 0, 5], [23, -8, 0, 4, 'pine'], [-14, 4, 0, 4],
  [-19, 12, 0, 4, 'pine'], [24, 12, 0, 4, 'pine'], [32, 8, 0, 5], [-26, 0, 0, 5, 'pine'], [30, 24, 0, 4], [-28, 24, 0, 5]]);
// low flower beds and lamp posts in the foreground: something to look at, never tall enough to hide the pillars
const bloom = lam(tex16(() => rnd() < .22 ? pick(['#f2d23a', '#e8503c', '#f4f0e8', '#c46ad8']) : pick(['#4c8631', '#5c9b3b', '#3f7a2a'])));
function pick(a) { return C(a[Math.floor(rnd() * a.length)]); }
for (const [x, z, w] of [[-10, 26, 4], [3, 28, 4], [15, 26, 4], [-16, 33, 4], [-3, 35, 5], [10, 34, 4], [22, 32, 4], [-9, 41, 4], [5, 42, 5], [18, 40, 4], [-12, 9, 3], [-6, 13, 3], [7, 13, 3], [14, 9, 3], [0, 16, 4], [-14, 17, 3], [16, 17, 3], [22, 10, 3], [-20, 8, 3]]) {
  B(S, WM.cobble, x - w / 2 - .2, 0, z - 1.2, x + w / 2 + .2, .35, z + 1.2); B(S, bloom, x - w / 2, .35, z - 1, x + w / 2, .55, z + 1);
}
for (const x of [-17, 21]) { B(S, 'dark', x - .12, 0, 11.6, x + .12, 3.2, 11.84); B(S, M.glow, x - .3, 3.2, 11.42, x + .3, 3.6, 12.02); }
// ---------------------------------------------------------------- pillars: 3 x 3 grid, 3 countable blocks each
const pilMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#f0a45c' : x === 15 || y === 15 ? '#9a5a26' : '#d9843a'), .94 + rnd() * .12)));
const pillars = [];
for (const x of [-2, 0, 2]) for (const z of [-2, 0, 2]) {
  const g = group(S, x, 0, z);
  const tiles = [0, 1, 2].map((k) => tile(g, 0, k + .5, 0, pilMat));
  pillars.push({ x, z, g, tiles, pulls: [] });
}
const P = (x, z) => pillars.find((p) => p.x === x && p.z === z);
if (pillars.length !== 9) throw new Error('not nine pillars');

// ---------------------------------------------------------------- tower: 14 floors of 5 x 5, on top of the pillars (y = 3)
const FLOORS = 14, BASE = 3;
const winMat = lam(tex16((x, y) => {
  if (y < 3 || y > 12) return mul(C('#d8d3c8'), .92 + rnd() * .1);
  if (x < 2 || x > 13 || y === 3 || y === 12) return mul(C('#8d8a84'), .95 + rnd() * .08);
  return (x - y > 2 && x - y < 6) ? [190, 226, 246] : mul(C('#4f86b8'), .92 + rnd() * .12);
}));
const roofMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 || x === 15 || y === 15 ? '#6b6760' : '#8e8a82'), .94 + rnd() * .1)));
const body = group(S, 0, BASE, 0);                              // local origin = middle of the tower's base
const floors = [];
for (let f = 0; f < FLOORS; f++) {
  const g = group(body, 0, f, 0), list = [];
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.abs(x) === 2 || Math.abs(z) === 2) list.push([x, .5, z, 1, 1, 1]);
  inst(g, winMat, list);
  B(g, roofMat, -2.45, 0, -2.45, 2.45, .15, 2.45);
  if (f === FLOORS - 1) { B(g, roofMat, -2.55, 1, -2.55, 2.55, 1.2, 2.55); B(g, 'steel', -1, 1.2, -1, 1, 1.9, 1); }
  floors.push({ g, f });
}

// ---------------------------------------------------------------- timeline: pulls (word-anchored)
const tB0 = L(1) - .1, tB1 = E(1) + .2;                           // construction
const pull = (p, t, dir, d) => p.pulls.push({ t, dir, d });
// hook: a corner pillar starts to slide out, then the scene is built for real
const hookP = P(2, 2);
// test one: one corner
pull(P(2, 2), word(5, 2).s, [.707, .707], 3);
// test two: the other three corners
const tC = word(7, 3).s;
pull(P(-2, 2), tC, [-.707, .707], 3); pull(P(-2, -2), tC + .12, [-.707, -.707], 3); pull(P(2, -2), tC + .24, [.707, -.707], 3);
// test three: the four around the middle
const tA = word(9, 3).s;
[[0, 2, [0, 1]], [2, 0, [1, 0]], [0, -2, [0, -1]], [-2, 0, [-1, 0]]].forEach(([x, z, dir], i) => pull(P(x, z), tA + i * .12, dir, 3));
// all nine go back
const tBack = L(11) + .1;
// test four: the whole right row (x = 2)
const tR = word(12, 2).s + .2;
[2, 0, -2].forEach((z, i) => pull(P(2, z), tR + i * .12, [1, 0], 3));
// test five: the middle row, the outer two first, the centre last
const tM = word(14, 2).s + .2;
pull(P(0, 2), tM, [0, 1], 3); pull(P(0, -2), tM + .15, [0, -1], 3); pull(P(0, 0), Math.max(word(15, 0).s - .3, tM + .5), [0, 1], 3);

const SLIDE = .5;
const leaveDt = (d) => SLIDE * Math.sqrt(1 / d);                // displacement d * k^2 passes 1 block: out of its footprint
const backT = (p) => tBack + (pillars.indexOf(p) % 5) * .08;      // pulled pillars drop back in, staggered
const GONE = SLIDE + 1.15;                                       // a pulled pillar lies a moment, then is cleared away
function pillarState(p, t) {                                    // which pull is active and whether the pillar is in its slot
  let cur = null;
  for (const q of p.pulls) if (t >= q.t) cur = q;
  if (!cur) return { inPlace: true };
  if (t >= tBack && cur.t < tBack) return { inPlace: t >= backT(p) + .3, back: cur };
  return { inPlace: t < cur.t + leaveDt(cur.d), pull: cur };
}
const inPlaceAt = (t) => pillars.filter((p) => pillarState(p, t).inPlace);

// ---------------------------------------------------------------- the rule decides when it tips
let tTip = null;
for (let t = L(5) - .2; t < DUR; t += 1 / 240) if (!stands(inPlaceAt(t))) { tTip = t; break; }
if (tTip === null) throw new Error('the tower never tips');
if (tTip < E(14) - .1) throw new Error(`the tower tips at ${tTip.toFixed(2)} s, before the centre pillar of the middle row leaves`);
const stageCount = (t) => inPlaceAt(t).length;
for (const [t, n] of [[L(6), 8], [L(8), 5], [word(10, 0).s + .3, 1], [L(13), 6], [tTip + .01, 3]]) {
  if (stageCount(t) !== n) throw new Error(`expected ${n} pillars in place at ${t.toFixed(2)} s, found ${stageCount(t)}`);
}
for (let t = L(5) - .2; t < tTip; t += 1 / 60) if (!stands(inPlaceAt(t))) throw new Error('a passing test broke the rule');
if (!stands([P(0, 0)])) throw new Error('the centre pillar alone should hold it');
if (stands([P(-2, -2), P(-2, 0), P(-2, 2)])) throw new Error('the left row alone should not hold it');
if (DUR - tTip < 4) throw new Error('the fall comes too late for the payoff lines');

// ---------------------------------------------------------------- the fall: rotate about the support edge, then about the ground corner
const EDGE = Math.max(...inPlaceAt(tTip + .01).map((p) => p.x)) + .5;     // x of the support area's right edge (-1.5)
const TF = 2.0, th1 = Math.asin(BASE / (2.5 - EDGE));          // corner (2.5, 0) reaches the ground at th1
const tImpact = tTip + TF;
const theta = (t) => t < tTip ? 0 : (Math.PI / 2) * Math.pow(Math.min(1, (t - tTip) / TF), 2);
const rot = (x, y, th) => [x * Math.cos(th) + y * Math.sin(th), -x * Math.sin(th) + y * Math.cos(th)];
const cornerP = (() => { const [a, b] = rot(2.5 - EDGE, 0, th1); return [EDGE + a, BASE + b]; })();
function bodyPose(t) {
  const th = theta(t);
  const [pv, lp] = th < th1 ? [[EDGE, BASE], [EDGE, 0]] : [cornerP, [2.5, 0]];
  const [a, b] = rot(lp[0], lp[1], th);
  return { x: pv[0] - a, y: pv[1] - b, rz: -th };
}
const restX = bodyPose(tImpact).x;

// impact: floors shake apart a little, loose blocks from the roof tumble, dust along the length
const loose = [];
for (let i = 0; i < 7; i++) {
  const m = tile(S, 0, 0, 0, i % 2 ? winMat : roofMat);
  loose.push({ m, x0: restX + 10 + i * .7, y0: 3.5 + (i % 3) * .6, z: (i % 3 - 1) * 2.2, spin: (i % 2 ? 1 : -1) * (.8 + rnd()) });
}
const dust = [];
for (let k = 0; k < 8; k++) dust.push({ t: tImpact + k * .02, x: restX + 1 + k * 1.8, y: .3, z: (k % 2 ? 1.5 : -1.5), n: 18, r: 1.4, s: .4, col: '#e8d9c0' });
dust.push({ t: tTip, x: EDGE, y: BASE, z: 0, n: 12, r: .9, s: .2, col: '#e8d9c0' });
sfx(tTip, 'crack'); sfx(tImpact, 'boom'); shake(tImpact, .12);

// pillar sounds and dust
const pDust = [];
for (const p of pillars) for (const q of p.pulls) {
  sfx(q.t, 'clack'); sfx(q.t + SLIDE + .35, 'clack');
  const ex = p.x + q.dir[0] * q.d, ez = p.z + q.dir[1] * q.d;
  pDust.push({ t: q.t + SLIDE + .35, x: ex + q.dir[0] * 1.5, y: .2, z: ez + q.dir[1] * 1.5, n: 10, r: .8, s: .2 });
  pDust.push({ t: q.t + GONE, x: ex + q.dir[0] * 1.5, y: .5, z: ez + q.dir[1] * 1.5, n: 8, r: .7, s: .18 });
}
for (const p of pillars) if (p.pulls.some((q) => q.t < tBack)) sfx(backT(p) + .3, 'clack');

// construction: pillar blocks then floors drop in and bounce
const buildT = [];
pillars.forEach((p, i) => p.tiles.forEach((m, k) => { buildT.push(m); m.userData.t = tB0 + k * .28 + (i % 9) * .03; sfx(m.userData.t, 'clack'); }));
const tF0 = tB0 + .95;
floors.forEach((f) => { f.t = tF0 + f.f * ((tB1 - tF0) / FLOORS); if (f.f % 2 === 0) sfx(f.t, 'clack'); });
puffs(S, [...pillars.map((p) => ({ t: tB0, x: p.x, y: .1, z: p.z, n: 6, r: .5, s: .15 })),
  { t: tF0, x: 0, y: BASE, z: 0, n: 14, r: 1.6, s: .25 }], 80);
puffs(S, [...dust, ...pDust], 200);

// ---------------------------------------------------------------- the support area (yellow) and the centre of weight (red line + dot)
const yMat = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .8, depthWrite: false });
let areaMesh = null, areaKey = '';
function drawArea(ps, vis) {
  const key = vis ? ps.map((p) => `${p.x},${p.z}`).join(';') : '';
  if (key === areaKey) return; areaKey = key;
  if (areaMesh) { S.remove(areaMesh); areaMesh.geometry.dispose(); areaMesh = null; }
  if (!vis || !ps.length) return;
  const h = footprint(ps), sh = new THREE.Shape();
  h.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  areaMesh = new THREE.Mesh(new THREE.ShapeGeometry(sh), yMat); areaMesh.rotation.x = -Math.PI / 2; areaMesh.position.y = .09; S.add(areaMesh);
}
const redMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });
const plumb = box(S, redMat, CX, 1.5, CZ, .12, 3, .12, { cast: false });
const dot = box(S, redMat, CX, .12, CZ, 2.1, .12, 2.1, { cast: false });

// ---------------------------------------------------------------- on-screen
disclaimer('Simplified block sim - blocks never break');
banner('Pull the pillars.<br>When does it fall?', 0, L(1) - .1);
verdict(word(6, 0).s, true, { until: E(6) + .25, set: S, y: 5 });
verdict(word(8, 0).s, true, { until: L(9) - .05, set: S, y: 5 });
verdict(word(10, 0).s + .15, true, { text: 'Still up!', until: L(11) - .05, set: S, y: 8 });
verdict(word(13, 0).s, true, { until: L(14) - .05, set: S, y: 5 });
verdict(tImpact, false, { text: 'It fell!', until: L(17) - .05, set: S, x: restX + 7, y: 2 });

function gridMap(t) {
  const on = inPlaceAt(t), ok = stands(on) && t < tTip;
  let cells = '';
  for (const z of [-2, 0, 2]) for (const x of [-2, 0, 2]) {
    const has = on.includes(P(x, z));
    cells += `<div style="position:absolute;left:${(x + 2) / 2 * 58}px;top:${(z + 2) / 2 * 58}px;width:46px;height:46px;box-sizing:border-box;${has ? 'background:#d9843a;border:5px solid #f0a45c' : 'border:5px dashed #6b5a4a'}"></div>`;
  }
  cells += `<div style="position:absolute;left:69px;top:69px;width:18px;height:18px;border-radius:9px;background:${ok ? '#6fdc5a' : '#ff4436'};border:3px solid #fff"></div>`;
  return `<div style="position:relative;width:162px;height:162px;display:inline-block;vertical-align:middle;margin-right:34px">${cells}</div>`;
}
readout((t) => {
  if (t < L(1) - .1) return `${gridMap(t)}<span style="display:inline-block;vertical-align:middle;text-align:left">Pillars: ${digits(9)}<br>Floors: ${digits(14)}</span>`;
  if (t < L(2)) {
    const np = buildT.filter((m) => t >= m.userData.t).length, nf = floors.filter((f) => t >= f.t).length;
    return `Pillar blocks <span style="color:#ffd23a">${digits(np)} / ${digits(27)}</span><br>Floors <span style="color:#ffd23a">${digits(nf)} / ${digits(14)}</span>`;
  }
  if (t < L(5) - .1) return `The rule<div style="font-size:50px;color:#ffd23a;margin-top:8px">Red dot over the yellow area<br>= it stands</div>`;
  const n = t >= tTip ? 3 : inPlaceAt(t).length, ok = t < tTip;
  return `${gridMap(t)}<span style="display:inline-block;vertical-align:middle;text-align:left">Pillars left<div style="font-size:100px;color:#ffd23a">${digits(n)} / ${digits(9)}</div><span style="color:${ok ? '#6fdc5a' : '#ff4436'}">${ok ? 'Centre: over' : 'Centre: outside'}</span></span>`;
});

// ---------------------------------------------------------------- per frame
const AX = new THREE.Vector3(), Q = new THREE.Quaternion();
each((t) => {
  const building = t >= L(1) - .1;                               // the hook shows the finished tower
  // pillars
  for (const p of pillars) {
    p.g.position.set(p.x, 0, p.z); p.g.quaternion.identity(); p.g.scale.set(1, 1, 1); p.g.visible = true;
    p.tiles.forEach((m, k) => {
      let y = k + .5, vis = true, s = 1;
      if (building && t < m.userData.t + .6) {
        const u = t - (m.userData.t - .28); vis = u >= 0; const kk = clamp(u / .28, 0, 1);
        if (t < m.userData.t) { y += 4 * (1 - kk * kk); s = .55 + .45 * kk; }
        else { const v = t - m.userData.t; y += -.15 * Math.exp(-v * 11) * Math.cos(v * 30); }
      }
      m.visible = vis; m.position.set(0, y, 0); m.scale.setScalar(s);
    });
    if (!building) { if (p === hookP) p.g.position.x += 1.3 * easeIO(lin(.9, 2.6, t)); continue; }
    const st = pillarState(p, t);
    if (st.back) {                                             // drop back into the slot, squash and bounce
      const u = t - backT(p); p.g.visible = u >= 0;
      if (u < .3) { const k = clamp(u / .3, 0, 1); p.g.position.y = 6 * (1 - k * k); }
      else { const v = u - .3; p.g.scale.set(1, 1 - .2 * Math.exp(-v * 12) * Math.cos(v * 30), 1); }
      continue;
    }
    p.g.visible = true; p.g.scale.set(1, 1, 1);
    const q = st.pull; if (!q) continue;
    const d = q.d * Math.pow(clamp((t - q.t) / SLIDE, 0, 1), 2);
    const a = easeIO(lin(q.t + SLIDE, q.t + SLIDE + .35, t)) * Math.PI / 2;
    const g = 1 - lin(q.t + GONE, q.t + GONE + .25, t);
    p.g.visible = g > 0; p.g.scale.setScalar(Math.max(g, .001));
    p.g.position.set(p.x + q.dir[0] * d, .5 * Math.sin(a) * g, p.z + q.dir[1] * d);
    AX.set(q.dir[1], 0, -q.dir[0]).normalize(); Q.setFromAxisAngle(AX, a); p.g.quaternion.copy(Q);
  }
  // tower
  const bp = bodyPose(t);
  body.position.set(bp.x, bp.y, 0); body.rotation.z = bp.rz;
  for (const f of floors) {
    let y = f.f, sy = 1, vis = true;
    if (building && t < f.t + .5) {
      const u = t - (f.t - .22); vis = u >= 0;
      if (t < f.t) { const k = u / .22; y += 2.5 * (1 - k * k); }
      else { const v = t - f.t; sy = 1 - .25 * Math.exp(-v * 13) * Math.cos(v * 30); }
    }
    let jx = 0, jy = 0;
    if (t > tImpact) { const v = t - tImpact, h = ((f.f * 37) % 11) / 11; jy = .5 * Math.exp(-v * 5) * Math.abs(Math.sin(v * 9 + h)) * (f.f / FLOORS); jx = (h - .5) * .35 * Math.min(1, v * 4); }
    f.g.visible = vis; f.g.position.set(jx, y + jy, 0); f.g.scale.set(1, sy, 1);
  }
  // loose roof blocks
  for (const b of loose) {
    b.m.visible = t >= tImpact;
    const q = fall(b.x0, b.y0 + 1.5, t, tImpact, b.spin, .5);
    b.m.position.set(q.x + (t - tImpact > 0 ? Math.min(1.8, (t - tImpact) * 3) : 0), Math.max(.5, q.y), b.z); b.m.rotation.set(0, 0, q.rz);
  }
  // rule drawing: from the rule lines on, and in every test until the fall settles
  const show = t >= L(3) && t < tImpact + .3;
  drawArea(t < tTip ? inPlaceAt(t) : inPlaceAt(tTip + .01), show);
  plumb.visible = dot.visible = show;
  const bad = t >= tTip;
  yMat.color.set(bad ? 0xff8a2a : 0xffd23a);
});

// ---------------------------------------------------------------- camera: a new angle every stage, every shot moves
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-34, 8, 58, 0, 6), orbit(-24, 6, 52, 0, 5));                      // hook: tower looms, a pillar slides
sh(L(1) - .1, orbit(40, 24, 66, 0, 5), orbit(28, 19, 62, 0, 6));              // build
sh(L(2), orbit(-12, 12, 62, 0, 6), orbit(-2, 10, 58, 0, 6));                  // the rule
sh(L(4) - .05, orbit(24, 16, 24, 0, 0.5), orbit(12, 13, 21, 0, 0.5));               // under the tower: area + centre
sh(L(5) - .1, orbit(-48, 14, 30, 0, 0.5), orbit(-38, 12, 27, 0, 0.5));            // test one
sh(L(6), orbit(-16, 4, 30, 0, 2.5), orbit(-9, 3, 28, 0, 2.5));                    // holds, low
sh(L(7) - .05, orbit(48, 16, 30, 0, 0.5), orbit(38, 14, 27, 0, 0.5));             // test two
sh(L(8), orbit(16, 4, 30, 0, 2.5), orbit(9, 3, 28, 0, 2.5));                      // holds, low
sh(L(9) - .05, orbit(-40, 11, 27, 0, 0.8), orbit(-30, 9, 24, 0, 0.8));            // test three
sh(word(10, 0).s, orbit(-8, 3, 54, 0, 6), orbit(2, 4, 60, 0, 7));             // one pillar, the whole tower
sh(L(11) - .05, orbit(36, 24, 64, 0, 5), orbit(26, 19, 60, 0, 5));            // all nine back
sh(L(12) - .05, orbit(62, 12, 32, 0, 0.5), orbit(52, 10, 28, 0, 0.5));            // test four
sh(L(13), orbit(-24, 4, 30, 0, 2.5), orbit(-17, 3, 28, 0, 2.5));                  // holds, low
sh(L(14) - .05, orbit(14, 9, 32, 0, 0.5), orbit(20, 7, 28, 0, 0.5));              // test five
sh(tTip - .05, orbit(6, 12, 56, 6, 5), orbit(2, 9, 52, 6, 3), { ease: 'out' }); // the fall, across the frame
sh(tImpact - .08, orbit(-18, 7, 48, 7, 1), orbit(-13, 6, 45, 7, 1), { ease: 'out' }); // closer and lower at the impact
sh(L(16), orbit(-32, 22, 46, 6, 2), orbit(-22, 18, 42, 6, 2));                // aftermath: three pillars and the tower
sh(L(17) - .05, orbit(30, 28, 54, 6, 3), orbit(40, 24, 50, 6, 3));            // final wide
emph('pull', 'still', 'tips', 'where');
