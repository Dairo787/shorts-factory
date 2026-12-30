// "How Much Weight Can a 10-Block Tower Hold?" (Build It. Test It. Break It.; load test)
// The one fixed rule of this toy simulation: a block cracks when MORE THAN 20 t press down on it. Each block weighs 1 t,
// each crate 5 t. The bottom block carries every block above it plus the crates:  bottom = (height - 1) x 1 + crates x 5.
// 10 tall: 9 + 5 = 14 holds, 9 + 10 = 19 holds, 9 + 15 = 24 cracks.  4 tall (six blocks taken off): 3 + 15 = 18 holds.
// Max crate load = 20 - (height - 1): 11 t at 10 tall, 17 t at 4 tall -> six fewer blocks, six more tonnes.
// Tonnes are made up. The trend (the base of a column also carries the column's own weight) is real; see the claim ledger.
const { THREE, DUR, lineStart, lineEnd, lineWords, M, WM, B, box, group, each, puffs, set, terrain, inst,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, easeOut, shot, shake, emph,
  sfx, orbit, tile, fall, digits, meter, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const W = (line, w, n = 1) => { let k = 0; const x = lineWords(line).find((q) => norm(q.w) === norm(w) && ++k === n); if (!x) throw new Error(`"${w}" not in line ${line}`); return x; };

// ---------------------------------------------------------------- THE RULE
const LIMIT = 20, BLOCK_T = 1, CRATE_T = 5;
const bottomLoad = (height, crates) => (height - 1) * BLOCK_T + crates * CRATE_T;
const maxCrateLoad = (height) => LIMIT - (height - 1) * BLOCK_T;
const cracks = (load) => load > LIMIT + 1e-9;
if (bottomLoad(10, 1) !== 14 || bottomLoad(10, 2) !== 19 || bottomLoad(10, 3) !== 24 || bottomLoad(4, 3) !== 18) throw new Error('rule does not give 14 / 19 / 24 / 18');
if (cracks(14) || cracks(19) || !cracks(24) || cracks(18)) throw new Error('rule outcomes are not hold, hold, crack, hold');
if (maxCrateLoad(4) - maxCrateLoad(10) !== 6) throw new Error('six fewer blocks do not give six more tonnes');

const S = set({ sky: 'day', ground: null, fog: [70, 230] });

// ---------------------------------------------------------------- landscape: a sandy canyon floor, rock mesas behind
const land = group(S, 0, -1, 0);
B(S, WM.dirt, -90, -3, -90, 90, -1, 90);
terrain(land, (i, j) => {
  let h = 1;
  if (j < -16) h += Math.min(9, Math.floor((-16 - j) / 2) + (hashish(i) > .6 ? 1 : 0));
  if (Math.abs(i) > 26) h += Math.min(5, Math.floor((Math.abs(i) - 26) / 3));
  return h;
}, { x0: -70, x1: 70, z0: -60, z1: 70, top: 'sand', fill: 'rockLight' });
function hashish(i) { return Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; }
B(S, WM.cobble, -2.5, -.06, -2.5, 2.5, .02, 2.5);                              // the test pad
// foreground and mid ground: boulders and low bushes all round, so the lower frame is never a plain sheet of sand
const rocks = [];
for (let i = 0; i < 90; i++) {
  const a = rnd() * Math.PI * 2, r = 7 + rnd() * 26, x = Math.sin(a) * r, z = Math.cos(a) * r, s = .5 + rnd() * 1.4;
  if (Math.abs(x + 3) < 2.5 && Math.abs(z) < 2.5) continue;                     // keep the block pile clear
  if (x > 0 && x < 16 && Math.abs(z) < 3.5) continue;                            // keep the fall zone clear
  rocks.push([x, s * .3, z, s, s * .65, s * (.8 + rnd() * .4)]);
}
inst(S, WM.stone, rocks.filter((_, i) => i % 3));
inst(S, WM.cobble, rocks.filter((_, i) => i % 3 === 0));
const bush = [];
for (let i = 0; i < 46; i++) {
  const a = rnd() * Math.PI * 2, r = 8 + rnd() * 24, x = Math.sin(a) * r, z = Math.cos(a) * r;
  if (x > 0 && x < 16 && Math.abs(z) < 3.5) continue;
  bush.push([x, .35, z, .9, .7, .9]);
}
inst(S, M.leaves, bush);

// ---------------------------------------------------------------- the tower: 10 countable blocks, k = 0 at the bottom
const brick = tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e0866b' : x === 15 || y === 15 ? '#7a2e1f' : (y % 8 === 7 || (x + (y > 7 ? 8 : 0)) % 16 === 7) ? '#93402c' : '#b9573f'), .93 + rnd() * .12));
const cracked = tex16((x, y) => { const l = Math.abs(x - 7 - Math.round(Math.sin(y * .9) * 3)) < 1.6 || (Math.abs(y - 9) < 1 && x > 1 && x < 15) || (Math.abs(x - y) < 1.5 && x > 8) || (Math.abs(x + y - 15) < 1.2 && x < 6);
  return l ? C('#2a120c') : mul(C(x === 0 || y === 0 ? '#e0866b' : x === 15 || y === 15 ? '#7a2e1f' : '#b9573f'), .9 + rnd() * .12); });
const blocks = [];
for (let k = 0; k < 10; k++) {
  const mat = lam(brick, { emissive: 0x000000 });
  const m = tile(S, 0, .5 + k, 0, mat);
  blocks.push({ k, m, mat, x: 0, y: .5 + k, z: 0 });
}
if (blocks.length !== 10) throw new Error('tower is not 10 blocks');
const crackMat = lam(cracked);
const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.12, 1.12, 1.12)), new THREE.LineBasicMaterial({ color: 0xffd23a }));
outline.position.set(0, .5, 0); S.add(outline);
// a thicker yellow frame (four bars round each face edge) so the bottom block reads at a distance
const ymat = new THREE.MeshBasicMaterial({ color: 0xffd23a });
const frame = group(S, 0, .5, 0);
for (const a of [-.56, .56]) for (const b of [-.56, .56]) { B(frame, ymat, a - .05, -.56, b - .05, a + .05, .56, b + .05); B(frame, ymat, -.56, a - .05, b - .05, .56, a + .05, b + .05); B(frame, ymat, b - .05, a - .05, -.56, b + .05, a + .05, .56); }

// construction: blocks drop in during the hook and line 1
const bT0 = .2, bT1 = E(1) - .45;
blocks.forEach((b, i) => { b.t = bT0 + i / 9 * (bT1 - bT0); sfx(b.t, 'clack'); });

// ---------------------------------------------------------------- crates (5 t each) and the rope that lowers them
const crateTex = tex16((x, y) => { const edge = x < 2 || y < 2 || x > 13 || y > 13, diag = Math.abs(x - y) < 1.5;
  return mul(C(edge ? '#6b4423' : diag ? '#7d5229' : (y % 4 === 0 ? '#a8763f' : '#c18c4e')), .93 + rnd() * .12); });
const crateMat = lam(crateTex);
const CW = 1.5, CH = 1.1;
const crates = [0, 1, 2].map(() => { const m = box(S, crateMat, 0, 0, 0, CW, CH, CW); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(CW, CH, CW)), new THREE.LineBasicMaterial({ color: 0x2b2018 }))); return { m }; });
const ropeMat = new THREE.MeshLambertMaterial({ color: 0x3a3430 });
const rope = box(S, ropeMat, 0, 0, 0, .12, 1, .12), hook = box(S, M.iron, 0, 0, 0, .5, .3, .5);
const TOPY = 70;

const rest = (h, i) => h + CH / 2 + CH * i;                        // crate i resting on a tower of height h
// timeline (word anchored)
const tUpHook0 = L(2), tUpHook1 = L(3) + .4;                       // the hanging crates of the hook are lifted away
const land1 = E(5) - .05, land2 = W(7, 'ten').s, land3 = W(11, 'twenty-four').s;
const low1 = L(5) - .3, low2 = L(7) - .2, low3 = L(10) + .1;
const XFER = .35;                                                   // a crate's weight goes on over 0.35 s as it settles
const tR0 = L(12) + .05, tR1 = tR0 + .85;                          // rewind (crates fly up and away)
const rmT = [0, 1, 2, 3, 4, 5].map((i) => W(13, 'take').s + .1 + i * .22);   // top block first
const land4 = W(15, 'fifteen').s, low4 = L(15) - .1;
const xfer = (t, tl) => lin(tl, tl + XFER, t);
const heightAt = (t) => 10 - rmT.filter((r) => t >= r + .55).length;

// the weight on the bottom block, from the rule
function load(t) {
  if (t < low1) return t < bT1 + .5 ? 0 : bottomLoad(10, 0);
  if (t < tR0) return bottomLoad(10, xfer(t, land1) + xfer(t, land2) + xfer(t, land3));
  if (t < land4) return bottomLoad(heightAt(t), 0);
  return bottomLoad(heightAt(t), 3 * xfer(t, land4));
}
// the rule decides the crack
let tb = null; for (let t = land3; t < land3 + 2; t += 1 / 240) if (cracks(load(t))) { tb = t; break; }
if (tb === null) throw new Error('test three never cracks the bottom block');
for (const [a, b] of [[low1, land3], [tR1, DUR]]) for (let t = a; t < b; t += 1 / 120) if (cracks(load(t))) throw new Error(`a passing test cracks at ${t.toFixed(2)}`);
const settled = (tl) => tl + XFER + .02;
for (const [t, want] of [[settled(land1), 14], [settled(land2), 19], [settled(land4), 18]]) if (Math.abs(load(t) - want) > 1e-6) throw new Error(`load at ${t.toFixed(2)} is ${load(t)}, not ${want}`);
if (heightAt(L(14)) !== 4) throw new Error('tower is not 4 tall when line 14 starts');
if (land4 + XFER > W(16, 'and').s) throw new Error('crates not settled before the verdict');

// ---------------------------------------------------------------- collapse: the bottom block bursts, the rest drops one and tips
const DROP = Math.sqrt(2 / 11), t2 = tb + .12 + DROP, TIP = 1.05, hitT = t2 + TIP, PIV = .5;
const thAt = (t) => Math.min(Math.PI / 2, .5 * (Math.PI / (TIP * TIP)) * Math.pow(Math.max(0, t - t2), 2));
const sc = () => ({ dx: rnd() * .5 - .1, dz: (rnd() - .5) * .9, rz: (rnd() - .5) * .35 });
blocks.forEach((b) => { b.sc = sc(); });
crates.forEach((c) => { c.sc = sc(); });
function tipPose(px, py, pz, s, t, half = .5) {
  const dropY = t < tb + .12 ? 0 : -Math.min(1, .5 * 11 * Math.pow(t - tb - .12, 2));
  const th = thAt(t), dx = px - PIV, dy = py + dropY, c = Math.cos(th), sn = Math.sin(th);
  const x = PIV + dx * c + dy * sn, y = -dx * sn + dy * c + (half - .5) * th / (Math.PI / 2);
  const k = easeOut(lin(hitT, hitT + .5, t)), lift = t > hitT ? .35 * Math.sin(Math.PI * lin(hitT, hitT + .3, t)) * (1 - lin(hitT, hitT + .3, t)) : 0;
  return { x: x + k * (dy * .25 + s.dx * 1.4), y: lerp(y, half + (y - half) * .4, k) + lift, z: pz + k * s.dz, rz: -th + k * s.rz };
}
const frags = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ m: box(S, lam(brick), 0, 0, 0, .34), a: i / 8 * Math.PI * 2 + rnd() * .4, v: 1.6 + rnd() * 1.2, sp: (rnd() - .5) * 8 }));

// ---------------------------------------------------------------- poses
const pile = [[-3.5, .5, 0], [-2.5, .5, 0], [-3.5, 1.5, 0], [-2.5, 1.5, 0], [-3, 2.5, 0], [-3.3, 3.5, 0]].map(([x, y, z]) => ({ x, y, z }));
// six blocks: 2 + 2 + 1 + 1 would look odd, so stack 2 x 3
pile[4] = { x: -3.5, y: 2.5, z: 0 }; pile[5] = { x: -2.5, y: 2.5, z: 0 };
const removedIdx = (k) => 9 - k;                                    // block 9 goes first
function blockPose(b, t) {
  const p = { x: b.x, y: b.y, z: b.z, rz: 0, s: 1, sy: 1, vis: true };
  if (t < b.t + .001) { const u = t - (b.t - .26); p.vis = u >= 0; const k = clamp(u / .26, 0, 1); p.y = b.y + 4 * (1 - k * k); p.s = .55 + .45 * k; return p; }
  if (t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); p.sy = 1 - k; p.y = b.y + (v < .18 ? .3 * Math.sin(Math.PI * v / .18) : 0) - k / 2; return p; }
  const fallen = (s) => b.k === 0 ? { x: 0, y: .5, z: 0, rz: 0, gone: true } : tipPose(b.x, b.y, b.z, b.sc, s);
  if (t >= tb && t < tR0) { if (b.k === 0) { p.vis = t < tb + .12; return p; } return { ...p, ...fallen(t) }; }
  if (t >= tR0 && t < tR1 + .05) {                                 // rewind: everything flies back
    const k = easeIO(lin(tR0 + (9 - b.k) * .02, tR1, t)), a = fallen(tR0 - .001);
    if (b.k === 0) { p.s = .2 + .8 * k; p.vis = k > 0; return p; }
    return { ...p, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + Math.sin(Math.PI * k) * 1.5, z: lerp(a.z, b.z, k), rz: a.rz * (1 - k) };
  }
  if (b.k >= 4 && t >= tR1) {                                        // six blocks off the top, to a pile beside the tower
    const r = rmT[removedIdx(b.k)], to = pile[removedIdx(b.k)];
    if (t < r) return p;
    const k = easeIO(lin(r, r + .55, t));
    return { ...p, x: lerp(b.x, to.x, k), y: lerp(b.y, to.y, k) + Math.sin(Math.PI * k) * 2.2, z: lerp(b.z, to.z, k), rz: k < 1 ? k * Math.PI * 2 : 0 };
  }
  return p;
}
function cratePose(i, t) {
  const p = { x: 0, y: -50, z: 0, rz: 0, vis: false, rope: null };
  const sway = (a) => ({ x: Math.sin(t * 2.1) * a, rz: Math.sin(t * 2.1 + .4) * a * .04 });
  if (t < tUpHook1) {                                                // hook: the three crates hang over the tower
    const up = easeIO(lin(tUpHook0, tUpHook1, t)) * 50, s = sway(.35);
    return { ...p, vis: true, x: s.x, rz: s.rz, y: 11.2 + CH * i + up, rope: i === 2 ? 11.2 + CH * 3 + up : null };
  }
  const lower = (tLow, tLand, h, top) => {                          // crate i lowered on the rope onto height h
    const y0 = rest(h, i), k = easeOut(lin(tLow, tLand, t)), y = lerp(y0 + 26, y0, k);
    const ropeOn = t < tLand + .45, ropeY = t < tLand ? y + CH / 2 : y + CH / 2 + 30 * Math.pow(lin(tLand + .1, tLand + .45, t), 2);
    return { ...p, vis: t >= tLow, y, x: t < tLand ? Math.sin(t * 2.1) * .15 * (1 - k) : 0, rope: top && ropeOn ? ropeY : null };
  };
  if (t < tb) return [lower(low1, land1, 10, true), lower(low2, land2, 10, true), lower(low3, land3, 10, true)][i];
  const fallenAt = (s) => tipPose(0, rest(10, i), 0, crates[i].sc, s, CW / 2);
  if (t < tR0) return { ...p, vis: true, ...fallenAt(t) };
  if (t < tR1 + .05) { const k = easeIO(lin(tR0, tR1, t)), a = fallenAt(tR0 - .001);   // rewind: the crates fly straight up and away, never back onto the tall tower
    return { ...p, vis: k < .98, x: lerp(a.x, 0, k), y: lerp(a.y, 32, k), z: lerp(a.z, 0, k), rz: a.rz * (1 - k) }; }
  if (t < low4) return p;
  const y0 = rest(4, i), k = easeOut(lin(low4, land4, t)), y = lerp(y0 + 26, y0, k);       // the three go back on together
  const ropeY = t < land4 ? rest(4, 2) + (y - y0) + CH / 2 : rest(4, 2) + CH / 2 + 30 * Math.pow(lin(land4 + .1, land4 + .45, t), 2);
  return { ...p, vis: true, y, x: t < land4 ? Math.sin(t * 2.1) * .15 * (1 - k) : 0, rope: i === 2 && t < land4 + .45 ? ropeY : null };
}

// ---------------------------------------------------------------- dust, sounds, crack
const dust = [];
puffs(S, blocks.map((b) => ({ t: b.t, x: 0, y: b.y - .45, z: 0, n: 6, r: .6, s: .15 })), 40);
for (const tl of [land1, land2, land3, land4]) { sfx(tl, 'clack'); dust.push({ t: tl, x: 0, y: 10, z: 0, n: 6, r: .8, s: .14, col: '#c9a675' }); }
dust[dust.length - 1].y = 4;
sfx(tb, 'crack'); shake(tb, .06);
dust.push({ t: tb + .1, x: 0, y: .5, z: 0, n: 26, r: 1.4, s: .3, col: '#c9775e' });
for (let i = 0; i < 10; i++) dust.push({ t: hitT + i * .03, x: 1 + i * 1.2, y: .6, z: (rnd() - .5) * 1.5, n: 10, r: 1.2, s: .28, col: '#e8d9c0' });
shake(hitT, .1); for (let i = 0; i < 7; i++) sfx(hitT + .04 + i * .06, 'clack');
for (let i = 0; i < 8; i++) sfx(tR0 + .3 + i * .06, 'clack');
rmT.forEach((r) => sfx(r + .55, 'clack'));
puffs(S, dust, 150);
puffs(S, pile.map((q, i) => ({ t: rmT[i] + .55, x: q.x, y: q.y - .45, z: q.z, n: 5, r: .5, s: .15 })), 40);

// ---------------------------------------------------------------- highlights: the blocks the bottom one carries light up
const lit9 = [9, 8, 7, 6, 5, 4, 3, 2, 1].map((k, i) => ({ k, t: W(4, 'tonne').s + i * ((W(4, 'nine').s - W(4, 'tonne').s) / 8) }));
const lit3 = [3, 2, 1].map((k, i) => ({ k, t: W(14, 'carries').s + i * .3 }));
const litCount = (t) => (t >= lit9[0].t && t < L(5) ? lit9.filter((q) => t >= q.t).length : t >= lit3[0].t && t < L(15) ? lit3.filter((q) => t >= q.t).length : 0);
const isLit = (k, t) => (t >= L(4) && t < L(5) && lit9.some((q) => q.k === k && t >= q.t)) || (t >= L(14) && t < L(15) && lit3.some((q) => q.k === k && t >= q.t));

// ---------------------------------------------------------------- on-screen: label the fiction, title, live read-out, verdicts
disclaimer('Simplified block sim - made-up tonnes');
banner('10 blocks vs 3 crates', 0, L(1) - .1, { y: 220 });
const hold = (t0, nxt) => Math.max(t0 + 1.4, nxt);
const v1 = W(6, 'fourteen').s; verdict(v1, true, { until: hold(v1, L(7) - .05), set: S, y: 12.5 });
const v2 = W(8, 'under').s; verdict(v2, true, { text: 'Still holds!', until: hold(v2, L(10) - .05), set: S, y: 13.5 });
const v3 = tb + .2; verdict(v3, false, { text: 'Cracked!', until: tR0 });
const v4 = W(16, 'and').s; verdict(v4, true, { until: v4 + 1.5, set: S, y: 8.5 });
const big = (s) => `<div style="font-size:64px;color:#ffd23a;margin-top:8px">${s}</div>`;
readout((t) => {
  if (t < L(1) - .1) return null;                               // hook: the lower frame shows the tower going up
  if (t < L(2)) return `Blocks<div style="font-size:110px">${digits(blocks.filter((b) => t >= b.t).length)} / ${digits(10)}</div>`;
  if (t < L(4)) return `The rule` + big(`A block cracks over ${digits(LIMIT)} t`);
  if (t < L(5) - .05) return `Bottom block carries` + meter(litCount(t) * BLOCK_T, LIMIT);
  if (t < tR0) return `Weight on the bottom block` + meter(load(t), LIMIT);
  if (t < L(13)) return `Rewind` + big(`Same blocks`);
  if (t < L(14)) return `Blocks` + `<div style="font-size:110px">${digits(heightAt(t))} / ${digits(10)}</div>`;
  if (t < L(15) - .05) return `Bottom block carries` + meter(litCount(t) * BLOCK_T, LIMIT);
  if (t < L(17)) return `Weight on the bottom block` + meter(load(t), LIMIT);
  return `Heaviest crate load that holds` + big(`${digits(10)} tall: ${digits(maxCrateLoad(10))} t &nbsp; ${digits(4)} tall: ${digits(maxCrateLoad(4))} t`);
});

each((t) => {
  for (const b of blocks) {
    const p = blockPose(b, t); b.m.visible = p.vis; b.m.position.set(p.x, p.y, p.z); b.m.rotation.z = p.rz; b.m.scale.set(p.s, p.s * p.sy, p.s);
    b.mat.emissive.setHex(isLit(b.k, t) ? 0x6a5000 : 0x000000);
    if (b.k === 0) b.m.material = t >= tb - .02 && t < tR0 ? crackMat : b.mat;
  }
  let ropeY = null, ropeX = 0;
  crates.forEach((c, i) => { const p = cratePose(i, t); c.m.visible = p.vis; c.m.position.set(p.x, p.y, p.z || 0); c.m.rotation.z = p.rz || 0; if (p.rope != null) { ropeY = p.rope; ropeX = p.x; } });
  rope.visible = hook.visible = ropeY != null;
  if (ropeY != null) { rope.position.set(ropeX, (ropeY + TOPY) / 2, 0); rope.scale.set(1, TOPY - ropeY, 1); hook.position.set(ropeX, ropeY + .15, 0); }
  const fr = (t >= L(3) && t < L(5)) || (t >= L(14) && t < L(15));
  frame.visible = fr; outline.visible = fr;
  frags.forEach((f) => { const on = t >= tb + .12 && t < tR0; f.m.visible = on; if (!on) return;
    const d = t - tb - .12, q = fall(0, .6 + 1.2 * Math.min(d, .15), t, tb + .12, 0, .17);
    f.m.position.set(Math.cos(f.a) * f.v * Math.min(d, .55), Math.max(.17, q.y), Math.sin(f.a) * f.v * Math.min(d, .55)); f.m.rotation.set(f.sp * Math.min(d, .5), 0, f.sp * Math.min(d, .5)); });
});

// ---------------------------------------------------------------- camera: a new angle for every stage, closer and lower at each result
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-30, 10, 34, 0, 9.8), orbit(-22, 9, 31, 0, 9.6));                       // hook: crates hanging over a tower going up
sh(L(1), orbit(40, 22, 34, 0, 5), orbit(28, 18, 30, 0, 5));                            // build
sh(L(2), orbit(-8, 10, 34, 0, 6), orbit(-2, 9, 31, 0, 5.5));                           // the hook crates go up and away
sh(L(3), orbit(-16, 16, 17, 0, -.2), orbit(-8, 14, 15, 0, -.2));                         // the rule: bottom block framed
sh(L(4), orbit(24, 12, 30, 0, 5.5), orbit(14, 9, 27, 0, 5.5));                         // the nine above light up
sh(L(5) - .05, orbit(-50, 18, 38, 0, 8), orbit(-40, 16, 34, 0, 8));                    // test one: crate lowered
sh(v1, orbit(-18, 4, 26, 0, 11), orbit(-12, 3, 23, 0, 11));                             // holds (low)
sh(L(7) - .05, orbit(48, 16, 38, 0, 8.5), orbit(38, 14, 34, 0, 8.5));                  // test two
sh(v2, orbit(16, 3, 27, 0, 12), orbit(9, 3, 24, 0, 12));                                 // still holds (low, from the other side)
sh(L(10), orbit(-34, 22, 40, 0, 8.5), orbit(-26, 18, 36, 0, 8));                       // test three: the third crate comes down
sh(tb - .25, orbit(-14, 14, 13, 0, .2), orbit(-10, 12, 15, 0, .4), { ease: 'out' });      // close on the bottom block as it cracks
sh(tb + .5, orbit(-6, 14, 38, 5, 4), orbit(4, 18, 42, 6, 3), { ease: 'out' });         // the tower falls (side on)
sh(tR0, orbit(-40, 26, 44, 3, 4), orbit(-30, 22, 40, 0, 5.5));                         // rewind
sh(L(13), orbit(36, 18, 30, -1.5, 5.5), orbit(26, 15, 27, -1.5, 4));                   // six blocks off the top
sh(L(14), orbit(-14, 14, 18, -1, .6), orbit(-8, 12, 16, -1, .6));                      // the bottom block carries three
sh(L(15), orbit(-52, 14, 32, -.5, 6), orbit(-42, 12, 28, -.5, 5));                     // the same three crates go on
sh(v4, orbit(18, 4, 23, -.5, 7), orbit(10, 4, 20, -.5, 7));                       // it holds (low)
sh(v4 + 1.5, orbit(46, 18, 36, -1.5, 4.5), orbit(36, 16, 40, -1.5, 4.5));              // payoff: tower, crates and the six set aside
emph('backwards', ['six', 2]);
