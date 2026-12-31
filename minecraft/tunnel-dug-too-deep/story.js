// "How Deep Can a Block Tunnel Go?" (Build It. Test It. Break It.; height and depth limits)
// The one fixed rule of this toy simulation (tonnes are made up, said on screen the whole video):
//   every row of ground above the tunnel adds 3 t, shared equally by the blocks that hold the roof up;
//   a block cracks when it carries more than 10 t.
//   flat roof: 3 blocks share it -> rows x 3 / 3 = 1 t per row each -> cracks at row 11 (max 10 rows)
//   ring:     12 blocks share it -> rows x 3 / 12 = 1/4 t per row each -> cracks at row 41 (max 40 rows, 4 times deeper)
const { THREE, DUR, at, lineStart, lineEnd, lineWords, M, WM, B, box, group, each, puffs, set, trees,
  tex16, wmat, lam, TX, C, mul, rnd, clamp, lin, lerp, easeIO, shot, shake, emph,
  sfx, orbit, tile, fall, digits, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const nrm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const wd = (line, w, n = 1) => { let k = 0; for (const x of lineWords(line)) if (nrm(x.w) === nrm(w) && ++k === n) return x; throw new Error(`"${w}" not in line ${line}`); };

// ---------------------------------------------------------------- the rule (one place)
const PER_ROW = 3, LIMIT = 10;
const perBlock = (rows, blocks) => rows * PER_ROW / blocks;
const cracks = (rows, blocks) => perBlock(rows, blocks) > LIMIT + 1e-9;
const maxRows = (blocks) => { let r = 0; while (!cracks(r + 1, blocks)) r++; return r; };
const FLAT = 3, RING = 12;
if (maxRows(FLAT) !== 10 || maxRows(RING) !== 40 || maxRows(RING) / maxRows(FLAT) !== 4) throw new Error('rule does not give 10 / 40 rows');

const S = set({ sky: 'day', ground: null, fog: [110, 320] });

// ---------------------------------------------------------------- materials
const outlined = (hex, edge = .72) => tex16((x, y) => mul(C(hex), (x === 0 || y === 15 ? edge : x === 15 || y === 0 ? 1.12 : 1) * (.92 + rnd() * .14)));
const shift = (m) => { m.userData.offU.value.set(.5, 0); return m; };        // block cells sit between half-integers in x
const cliffMat = shift(wmat(TX.stone, { top: TX.grassTop }));
const BANDS = [['#8a6440', '#7a5636'], ['#8d8d8d', '#7b7b7b'], ['#c9a86b', '#b8955a'], ['#a8573a', '#954a30'], ['#6f6a5e', '#615c52']];
const rowMats = BANDS.map((p) => p.map((hex) => shift(wmat(outlined(hex), { top: TX.grassTop }))));
const rowMat = (k) => rowMats[Math.min(4, Math.floor((k - 1) / 10))][k % 2];
const roofMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e4ddcf' : x === 15 || y === 15 ? '#7b7469' : '#b9b1a3'), .93 + rnd() * .12)));
const ringMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#f0a95e' : x === 15 || y === 15 ? '#9a5a26' : '#d4843a'), .94 + rnd() * .12)));
const yel = new THREE.MeshBasicMaterial({ color: 0xffd23a });

// ---------------------------------------------------------------- landscape: valley floor (y -5), a 5-row cliff step (top y 0)
// the tunnel: opening x -1.5..1.5, y -4..-1, running from the face (z 2) back to z -10
B(S, WM.grass, -90, -7, 2, 90, -5, 90);
B(S, cliffMat, -90, -5, -90, -2.5, 0, 2); B(S, cliffMat, 2.5, -5, -90, 90, 0, 2); B(S, cliffMat, -2.5, -5, -90, 2.5, 0, -10);
for (const s of [-1, 1]) { B(S, cliffMat, s < 0 ? -2.5 : 1.5, -1, -10, s < 0 ? -1.5 : 2.5, 0, 2); B(S, cliffMat, s < 0 ? -2.5 : 1.5, -5, -10, s < 0 ? -1.5 : 2.5, -4, 2); }
const sideRock = [-1, 1].map((s) => B(S, cliffMat, s < 0 ? -2.5 : 1.5, -4, -10, s < 0 ? -1.5 : 2.5, -1, 2));
const floorRock = B(S, cliffMat, -1.5, -5, -10, 1.5, -4, 2);
const plug = B(S, cliffMat, -1.5, -4, -10, 1.5, 0, 1);                       // solid rock before the dig
B(S, 'dark', -1.5, -4, -10.6, 1.5, -1, -10);
for (const x of [-1.5, 1.46]) B(S, 'dark', x, -4, -10, x + .04, -1, 1, { cast: false });   // dark tunnel walls inside
// distant hills and trees (scenery)
for (const [x, z, w, h] of [[-46, -60, 30, 14], [-14, -78, 34, 22], [28, -66, 30, 17], [58, -50, 24, 10]]) B(S, cliffMat, x - w / 2, 0, z - 10, x + w / 2, h, z + 10);
trees(S, [[-18, -4, 0, 5], [-24, -12, 0, 6, 'pine'], [19, -3, 0, 5, 'pine'], [26, -11, 0, 5], [-31, -2, 0, 4, 'pine'], [33, -6, 0, 6], [-16, -20, 0, 5, 'pine'], [15, -22, 0, 6],
  [-6, -16, 0, 5, 'pine'], [5, -18, 0, 6], [-10, -26, 0, 6], [9, -28, 0, 5, 'pine'], [0, -24, 0, 5, 'pine'], [-22, -30, 0, 7], [24, -32, 0, 6, 'pine'], [-3, -36, 0, 7], [13, -14, 0, 4, 'pine'], [-13, -13, 0, 4]]);
// foreground: embankment and track into the tunnel, boulders, pines, so the lower frame is never bare grass
B(S, 'gravel', -1.5, -5, 2, 1.5, -4, 70);
for (let z = -9.5; z < 70; z += 1) B(S, M.log[0], -1.2, -4, z - .2, 1.2, -3.9, z + .2);
for (const x of [-.65, .65]) B(S, 'steel', x - .07, -3.9, -10, x + .07, -3.78, 70);
const fg = group(S, 0, -5, 0);
trees(fg, [[-13, 5, 0, 4, 'pine'], [14, 6, 0, 5, 'pine'], [-20, 4, 0, 5], [21, 8, 0, 4, 'pine'], [-26, 10, 0, 6, 'pine'], [27, 4, 0, 5]]);
for (let i = 0; i < 40; i++) {
  const side = i % 2 ? 1 : -1, x = side * (2.8 + rnd() * 12), z = 4 + rnd() * 44, s = .5 + rnd() * 1.3;
  box(S, i % 3 ? WM.stone : WM.cobble, x, -5 + s * .3, z, s, s * .7, s);
}

// ---------------------------------------------------------------- tunnel pieces (front tiles + a strip back into the hill)
const cell = (x, y, mat, backMat = mat) => { const g = group(S, x, y, 0); tile(g, 0, 0, 1.5, mat); g.userData.back = box(g, backMat, 0, 0, -4.5, .98, .98, 11); return { g, x, y }; };
const digTiles = [];                                                        // 3 x 4 front cells dug out
for (let y = -3.5; y <= -.5; y++) for (let x = -1; x <= 1; x++) digTiles.push({ m: tile(S, x, y, 1.5, M.stone), x, y });
const roof = [-1, 0, 1].map((x) => cell(x, -.5, roofMat));
const ringCells = [];
for (const x of [-1, 0, 1]) ringCells.push({ ...cell(x, -.5, ringMat), top: true });
for (const y of [-1.5, -2.5, -3.5]) for (const s of [-1, 1]) ringCells.push({ ...cell(s * 2, y, ringMat), side: s });
for (const x of [-1, 0, 1]) ringCells.push({ ...cell(x, -4.5, ringMat), floor: true });
if (ringCells.length !== RING || roof.length !== FLAT) throw new Error('ring is not 12 blocks or roof not 3');

// ---------------------------------------------------------------- rows of ground (left | middle over the tunnel | right)
const NROWS = 41;
const width = (k) => Math.max(5, 25 - 2 * Math.floor((k - 1) / 4));
const rows = [];
for (let k = 1; k <= NROWS; k++) {
  const w = k === NROWS ? 5 : width(k), g = group(S, 0, 0, 0), mid = group(S, 0, 0, 0);
  B(g, rowMat(k), -w / 2, k - 1, -8, -1.5, k, 2); B(g, rowMat(k), 1.5, k - 1, -8, w / 2, k, 2); B(mid, rowMat(k), -1.5, k - 1, -8, 1.5, k, 2);
  rows.push({ k, g, mid, w });
}

// ---------------------------------------------------------------- timeline: when each row lands
const tA = wd(5, 'four').s, tB = wd(7, 'eight').s;
const plainLand = {};
for (let i = 0; i < 4; i++) plainLand[1 + i] = tA + .1 + i * .2;
for (let i = 0; i < 4; i++) plainLand[5 + i] = tB + .1 + i * .2;
plainLand[9] = wd(9, 'twelve').s; plainLand[10] = wd(9, 'twelve').s + .35; plainLand[11] = wd(10, 'eleven').e; plainLand[12] = plainLand[11] + .5;
// the rule finds the collapse: the first landing that puts more than 10 t on a roof block
let crackRow1 = null; for (let k = 1; k <= 12; k++) if (cracks(k, FLAT)) { crackRow1 = k; break; }
if (crackRow1 !== 11) throw new Error(`flat roof cracks at row ${crackRow1}, not 11`);
const tb1 = plainLand[crackRow1];
for (const k of [4, 8]) if (cracks(k, FLAT)) throw new Error('a passing flat-roof test broke the rule');

const tReb = L(11), tAway = tReb + .55, tRing0 = Math.max(wd(11, 'ring').s, tAway + .9), tRing1 = Math.max(E(11) + .1, tRing0 + 1.2);
const ringLand = {};
const t4a = L(13) + .02, t4b = wd(13, 'again').e;
for (let k = 1; k <= 12; k++) ringLand[k] = lerp(t4a, t4b, (k - 1) / 11);
for (let k = 13; k <= 40; k++) ringLand[k] = lerp(L(14) + .1, E(14) - .05, (k - 13) / 27);
ringLand[41] = wd(16, 'row').e;
let crackRow2 = null; for (let k = 1; k <= NROWS; k++) if (cracks(k, RING)) { crackRow2 = k; break; }
if (crackRow2 !== 41) throw new Error(`ring cracks at row ${crackRow2}, not 41`);
const tb2 = ringLand[crackRow2];
for (const k of [12, 40]) if (cracks(k, RING)) throw new Error('a passing ring test broke the rule');
if (Math.round(perBlock(12, RING)) !== 3 || perBlock(40, RING) !== 10 || perBlock(4, FLAT) !== 4 || perBlock(8, FLAT) !== 8 || perBlock(11, FLAT) !== 11) throw new Error('narrated tonnes do not match the rule');

// rows on top at time t (for the read-out and the rule)
const rowsAt = (t) => {
  if (t < tReb) { let n = 0; for (let k = 1; k <= crackRow1; k++) if (t >= plainLand[k]) n = k; return n; }
  if (t < t4a) return 0;
  let n = 0; for (let k = 1; k <= NROWS; k++) if (t >= ringLand[k]) n = k; return n;
};
const ringOn = (t) => t >= tReb;

// ---------------------------------------------------------------- effects and sound
const dust = [];
const tDig0 = .5, tDig1 = wd(1, 'flat').s - .1, tRoof = wd(1, 'roof').s - .15;
digTiles.forEach((d, i) => { d.t = lerp(tDig0, tDig1, i / (digTiles.length - 1)); sfx(d.t, 'clack'); dust.push({ t: d.t, x: d.x, y: d.y, z: 2.2, n: 5, r: .5, s: .15, col: '#a9a39a' }); });
roof.forEach((r, i) => { r.t = tRoof + i * .18; sfx(r.t, 'clack'); dust.push({ t: r.t, x: r.x, y: 0, z: 1, n: 6, r: .6, s: .16 }); });
for (let k = 1; k <= crackRow1; k++) { sfx(plainLand[k], 'clack'); dust.push({ t: plainLand[k], x: 0, y: k - 1, z: 2, n: 8, r: 2.5, s: .2, col: '#c7b08a' }); }
for (let k = 1; k <= NROWS; k++) { if (k <= 12 || k % 2 === 0 || k === NROWS) sfx(ringLand[k], 'clack'); if (k % 3 === 0 || k === NROWS) dust.push({ t: ringLand[k], x: 0, y: k - 1, z: 2, n: 6, r: 2.5, s: .2, col: '#c7b08a' }); }
ringCells.forEach((c, i) => { c.t = lerp(tRing0, tRing1, i / (RING - 1)); sfx(c.t, 'clack'); dust.push({ t: c.t, x: c.x, y: c.y, z: 2.2, n: 5, r: .5, s: .15 }); });
for (const t of [tb1, tb2]) { sfx(t, 'crack'); sfx(t + .45, 'boom'); shake(t + .05, .08); shake(t + .45, .1); dust.push({ t: t + .1, x: 0, y: -2, z: 2.4, n: 30, r: 2.2, s: .32, col: '#cdbb9c' }, { t: t + .45, x: 0, y: -3.5, z: 2.6, n: 26, r: 2.6, s: .34, col: '#b9a98c' }); }
dust.push({ t: tb2 + .5, x: 0, y: NROWS - 3, z: 0, n: 20, r: 2.5, s: .3, col: '#cdbb9c' });
for (let i = 0; i < 11; i++) sfx(tAway + i * .07, 'clack');
puffs(S, dust, 220);

// ---------------------------------------------------------------- poses
const DROP = 3;                                                              // the middle column sinks into the 3-high tunnel
const sinkAt = (t, t0) => Math.min(DROP, 11 * Math.max(0, t - t0 - .05) ** 2);
const rewind = (t) => 1 - easeIO(lin(tReb, tAway, t));                     // collapse played backwards
function rowPose(r, t) {
  const k = r.k;
  if (t < tReb) {
    if (k > crackRow1) return null;
    const tl = plainLand[k], hook = k <= 4 && t < tl - .45;
    if (hook) return { y: 3.2 + (k - 1) * 1.15 + Math.sin(t * 2 + k) * .15, mid: 0 };     // test-one rows hang over the cliff in the hook
    if (k > 4 && t < tl - .45) return null;                                    // later rows appear only as they drop
    if (t < tl) { const u = lin(tl - .45, tl, t); return { y: lerp(3.2 + (k - 1) * 1.15, 0, u * u), mid: 0 }; }
    const v = t - tl, b = .25 * Math.exp(-v * 10) * Math.cos(v * 26);
    return { y: v < .5 ? -b * .4 : 0, mid: t >= tb1 ? -sinkAt(t, tb1) : 0 };
  }
  if (t < t4a) {
    if (k > crackRow1) return null;
    if (t < tAway) return { y: 0, mid: -DROP * rewind(t) };
    const s0 = tAway + (crackRow1 - k) * .07, u = lin(s0, s0 + .5, t);
    return u >= 1 ? null : { y: 40 * u * u, mid: 0 };
  }
  const tl = ringLand[k];
  if (t < tl - .35) return null;
  if (t < tl) { const u = lin(tl - .35, tl, t); return { y: 6 * (1 - u * u), mid: 0 }; }
  const v = t - tl, b = .25 * Math.exp(-v * 10) * Math.cos(v * 26);
  return { y: v < .5 ? -b * .4 : 0, mid: t >= tb2 ? -sinkAt(t, tb2) : 0 };
}
function popOut(m, x, y, t, t0) {                                            // a dug block hops toward the camera and vanishes
  const u = t - t0; if (u < 0) { m.visible = true; m.position.set(x, y, 1.5); m.scale.setScalar(1); m.rotation.set(0, 0, 0); return; }
  m.visible = u < .45; const k = u / .45;
  m.position.set(x + x * .6 * k, y + 2.2 * Math.sin(Math.PI * k), 1.5 + 4 * k); m.rotation.set(k * 2, 0, x * k); m.scale.setScalar(1 - .7 * k);
}
function landIn(g, x, y, t, t0, from) {                                      // a block arrives from `from` and squashes in place
  const u = t - (t0 - .3); if (u < 0) { g.visible = false; return; } g.visible = true; g.userData.back.visible = t >= t0;
  if (t < t0) { const k = u / .3; g.position.set(lerp(from[0], x, k), lerp(from[1], y, k * k), lerp(from[2], 0, k)); g.scale.set(1, 1, 1); g.rotation.z = (1 - k) * 2; return; }
  const v = t - t0, q = .28 * Math.exp(-v * 11) * Math.cos(v * 30); g.position.set(x, y, 0); g.rotation.z = 0; g.scale.set(1 + q * .4, 1 - q, 1);
}

// ---------------------------------------------------------------- yellow frames: the roof (rule), then each ring block (sharing)
function frame(x0, y0, x1, y1) { const g = group(S, 0, 0, 2.06), w = .14;
  B(g, yel, x0 - w, y0 - w, 0, x1 + w, y0, .05); B(g, yel, x0 - w, y1, 0, x1 + w, y1 + w, .05); B(g, yel, x0 - w, y0, 0, x0, y1, .05); B(g, yel, x1, y0, 0, x1 + w, y1, .05); return g; }
const roofFrame = frame(-1.5, -1, 1.5, 0);
const ringFrames = ringCells.map((c) => frame(c.x - .5, c.y - .5, c.x + .5, c.y + .5));
const ORDER = [0, 1, 2, 4, 6, 8, 11, 10, 9, 7, 5, 3];                       // round the ring: top, right side down, floor, left side up
const tShare0 = wd(12, 'passes').s, tShare1 = wd(12, 'share').e;

// ---------------------------------------------------------------- on-screen: label the fiction, title, live read-out, verdicts
disclaimer('Simplified block sim - made-up tonnes');
banner('How deep can<br>a tunnel go?', 0, L(1) - .05);
verdict(wd(6, 'four').s, true, { until: L(7) + .25, set: S, y: 3, z: 3 });
verdict(wd(8, 'eight').s, true, { until: L(9) + .25, set: S, y: 5, z: 3 });
verdict(tb1 + .25, false, { text: 'Caved in!', until: tReb - .05 });
verdict(wd(13, 'three').s, true, { until: L(14) + .3, set: S, y: 6, z: 3 });
verdict(wd(15, 'ten').s, true, { until: L(16) + .2, set: S, y: 20, z: 3 });
verdict(tb2 + .25, false, { text: 'Caved in!', until: wd(17, 'not').s });
const fmt = (v) => digits(String(Math.round(v * 100) / 100));
const bar = (v, max) => { const c = v > max + 1e-9 ? '#ff4436' : v > max * .9 ? '#ffd23a' : '#6fdc5a';
  return `<div style="color:${c};font-size:84px;margin-top:4px">${fmt(v)} t <span style="color:#fff;font-size:54px">/ ${digits(max)} t</span></div><div style="height:34px;background:#15100c;margin-top:10px"><div style="height:34px;width:${Math.min(100, v / max * 100)}%;background:${c}"></div></div>`; };
const small = (s) => `<div style="font-size:58px;color:#ffd23a;margin-top:8px">${digits(s)}</div>`;
readout((t) => {
  if (t < L(1) - .05) return `Rows above the tunnel<div style="font-size:100px">${digits(0)}</div>`;
  if (t < L(2)) return `Roof blocks<div style="font-size:100px">${digits(roof.filter((r) => t >= r.t).length)} / ${digits(3)}</div>`;
  if (t < L(5)) return `The rule${small('Each row adds 3 t to the roof')}${t >= L(4) ? small('A block cracks over 10 t') : small('3 roof blocks share it')}`;
  if (t < tReb) { const n = rowsAt(t); return `Rows above: ${digits(n)}<div style="font-size:40px;margin-top:6px">per roof block</div>` + bar(perBlock(n, FLAT), LIMIT); }
  if (t < L(12)) return `Ring blocks<div style="font-size:100px">${digits(ringCells.filter((c) => t >= c.t).length)} / ${digits(12)}</div>`;
  if (t < t4a) return `The ring${small('Each row adds 3 t')}${small('12 blocks share it')}`;
  if (t < L(17)) { const n = rowsAt(t); return `Rows above: ${digits(n)}<div style="font-size:40px;margin-top:6px">per ring block</div>` + bar(perBlock(n, RING), LIMIT); }
  return `Deepest it holds${small(`Flat roof: ${maxRows(FLAT)} rows`)}${small(`Ring: ${maxRows(RING)} rows`)}`;
});

each((t) => {
  // dig, plug
  plug.visible = t < tDig0;
  for (const d of digTiles) popOut(d.m, d.x, d.y, t, d.t);
  // flat roof: lands, carries, falls in, rewinds, pops away for the ring
  roof.forEach((r, i) => {
    if (t >= tReb && t >= tAway + .3) { r.g.visible = false; return; }
    if (t < tReb && t < r.t + .6) { landIn(r.g, r.x, r.y, t, r.t, [r.x, 5, 0]); return; }
    r.g.visible = true; r.g.userData.back.visible = true; r.g.scale.set(1, 1, 1);
    let fk = t < tReb ? 1 : rewind(t);
    if (t >= tb1 || t >= tReb) {
      const q = fall(r.x, r.y, Math.min(t, tReb), tb1, (i - 1) * .8 + .3, -3.5);
      r.g.position.set(lerp(r.x, q.x, fk), lerp(r.y, q.y, fk), 0); r.g.rotation.z = q.rz * fk;
    } else { r.g.position.set(r.x, r.y, 0); r.g.rotation.z = 0; }
  });
  // side and floor rock give way to the ring
  const rockGone = t >= tAway + .3;
  for (const m of [...sideRock, floorRock]) m.visible = !rockGone;
  ringCells.forEach((c, i) => {
    if (t < tReb) { c.g.visible = false; return; }
    if (t < c.t + .6) { landIn(c.g, c.x, c.y, t, c.t, [c.x * 1.6, c.y + 3, 9]); return; }
    c.g.visible = true; c.g.userData.back.visible = true; c.g.scale.set(1, 1, 1); c.g.position.set(c.x, c.y, 0); c.g.rotation.z = 0;
    if (t >= tb2) {
      if (c.top) { const q = fall(c.x, c.y, t, tb2, (c.x || .4) * .9, -3.5); c.g.position.set(q.x, q.y, 0); c.g.rotation.z = q.rz; }
      else if (c.side) { const k = easeIO(lin(tb2, tb2 + .5, t)); c.g.rotation.z = -c.side * k * .5; c.g.position.x = c.x - c.side * k * .35; c.g.position.y = c.y - k * .3; }
    }
  });
  // rows
  for (const r of rows) {
    const p = rowPose(r, t); r.g.visible = r.mid.visible = !!p; if (!p) continue;
    r.g.position.y = p.y; r.mid.position.y = p.y + p.mid;
  }
  // frames
  roofFrame.visible = t >= L(3) && t < tReb && !(t >= tb1);
  ringFrames.forEach((f) => { f.visible = false; });
  if (t >= tShare0 && t < t4a) ORDER.forEach((ci, j) => { if (t >= lerp(tShare0, tShare1, j / RING)) ringFrames[ci].visible = true; });
});

// ---------------------------------------------------------------- camera: a new angle for every stage, every shot moves
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-28, 4, 46, 0, 2.5), orbit(-20, 4, 42, 0, 2));                            // hook: rows hang over the cliff
sh(L(1) - .05, orbit(28, 10, 34, 0, -2), orbit(20, 9, 30, 0, -2));                  // dig and roof
sh(L(2), orbit(-40, 12, 40, 0, -1.5), orbit(-32, 11, 37, 0, -1.5));                       // the rule: the whole cliff
sh(L(3), orbit(-6, 14, 34, 0, -1.5), orbit(0, 12, 31, 0, -1.5));                    // the roof framed
sh(wd(3, 'shared').s, orbit(14, 18, 30, 0, -1), orbit(8, 16, 28, 0, -1));           // three roof blocks share it
sh(L(4), orbit(24, 5, 28, 0, -2), orbit(18, 5, 26, 0, -2));                         // cracks over ten: close and low
sh(L(5) - .1, orbit(-44, 10, 46, 0, 0), orbit(-36, 9, 43, 0, 0));                  // test one
sh(L(6), orbit(12, 4, 36, 0, -.5), orbit(6, 4, 33, 0, -.5));                        // holds, low
sh(L(7) - .1, orbit(42, 10, 50, 0, 1.5), orbit(34, 9, 47, 0, 1.5));                    // test two
sh(L(8), orbit(-16, 5, 40, 0, 0), orbit(-10, 5, 36, 0, 0));                         // holds, low other side
sh(L(9) - .1, orbit(-36, 10, 54, 0, 1), orbit(-28, 9, 50, 0, 1));                  // test three
sh(tb1 + .1, orbit(18, 6, 34, 0, -1), orbit(12, 6, 30, 0, -1.5), { ease: 'out' });  // caves in
sh(tReb, orbit(34, 14, 56, 0, 3), orbit(26, 12, 44, 0, 0));                         // rewind, rows away, rock out
sh(tRing0 - .1, orbit(-24, 10, 30, 0, -2.5), orbit(-16, 9, 28, 0, -2.5));           // ring goes in
sh(L(12), orbit(8, 12, 28, 0, -2.5), orbit(2, 11, 26, 0, -2.5));                    // the weight goes round
sh(wd(12, 'share').s - .1, orbit(-26, 16, 34, 0, -2), orbit(-18, 14, 32, 0, -2));   // all twelve lit
sh(L(13) - .05, orbit(46, 10, 54, 0, 3), orbit(38, 9, 50, 0, 3));                  // test four
sh(wd(13, 'three').s, orbit(-12, 4, 36, 0, -.5), orbit(-6, 4, 33, 0, -.5));         // holds, low
sh(L(14), orbit(-36, 14, 70, 0, 9), orbit(-26, 12, 112, 0, 19));                    // piling to forty
sh(L(15), orbit(24, 8, 112, 0, 19), orbit(18, 7, 106, 0, 18));
sh(wd(15, 'limit').s, orbit(-10, 5, 34, 0, -1), orbit(-4, 5, 31, 0, -1));      // holds at forty: low on the ring
sh(L(16), orbit(-18, 20, 50, 0, 34), orbit(-12, 18, 46, 0, 34));                    // one more row
sh(tb2 + .05, orbit(14, 6, 32, 0, -1), orbit(9, 5, 29, 0, -1.5), { ease: 'out' });  // the ring caves in
sh(wd(17, 'than').s, orbit(-8, 6, 70, 0, 12), orbit(-14, 8, 96, 0, 18));            // payoff, pull back
sh(wd(17, 'not').s, orbit(30, 10, 118, 0, 23), orbit(36, 12, 124, 0, 23));          // the whole mountain, notch on top
emph('ring', 'forty', 'caves');
