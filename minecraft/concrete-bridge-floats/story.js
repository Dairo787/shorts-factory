// "The Concrete Bridge That Floats": the SR 520 floating bridge on Lake Washington, Seattle. A six-lane highway rides on
// hollow concrete pontoons; the lake is too deep and soft for towers (what-if ghost); 77 pontoons cast in a basin on the
// coast, floated out, towed through a canal, joined end to end, anchored with steel cables; columns and a deck go on top;
// it floats because the pontoons push aside as much water as the bridge weighs; 75,000 tons of rock inside set the height.
// Four sets: FIN (finished bridge, cars), CON (the lake while building, a football field on the shore), BAS (the casting
// basin by the sea, and a canal with tugs), XR (an x-ray cross-section across the bridge on a plain backdrop).
// Claim-safe picture choices (writing/02-claim-ledger.md): not to scale; plain grey pontoons with no markings or text; the
// towers are a hypothetical ghost with "Estimate" on the label; at most one worker on screen.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, V, M, WM, solid, basic, B, box, inst, group,
  each, drop, puffs, set, terrain, trees, build, cuboid, person, walk, shot, label, emph, dip, flash, shake, PI, DUR } = window.VX;

const L = (i) => lineStart(i);                     // lines count from 0 (L01 = 0)
const PL = 12, PW = 3, PH = 3, PT = .9;            // pontoon length, width, height, top above the water
const DECK0 = 2.4, DECK1 = 3.4;                    // road deck bottom and top
const deckM = solid('#55565b'), stripeM = basic(0xf2f2ea), glassM = solid('#2c3a48');
const ghostM = basic(0xe4eaf2, { transparent: true, opacity: .5, depthWrite: false });

// ------------------------------------------------------------ shared pieces
function car(parent, col) {
  const g = group(parent);
  B(g, solid(col), -.6, .12, -.3, .6, .5, .3);
  B(g, glassM, -.3, .5, -.27, .32, .78, .27);
  for (const x of [-.38, .38]) for (const z of [-.3, .3]) B(g, M.dark, x - .14, 0, z - .05, x + .14, .25, z + .05);
  return g;
}
function tug(parent) {
  const g = group(parent);
  B(g, solid('#b8352d'), -1.4, -.5, -.65, 1.4, .3, .65);
  B(g, solid('#2d2d33'), -1.45, -.15, -.7, 1.45, 0, .7);
  B(g, solid('#ece8de'), -.7, .3, -.45, .5, 1.1, .45);
  B(g, glassM, .5, .6, -.35, .52, .95, .35);
  B(g, M.dark, -.4, 1.1, -.15, -.1, 1.6, .15);
  return g;
}
const COLS = ['#d9473b', '#f0c33c', '#3f7fd1', '#f2f2f2', '#2f9e5a', '#8a4fc0', '#e07b2f', '#33363d'];

// ============================================================ FIN: the finished bridge on the lake
const FIN = set({ sky: 'day', ground: 'water', fog: [160, 560] });
const finB = group(FIN);
for (let k = 0; k < 7; k++) {
  const x = (k - 3) * PL;
  B(finB, WM.concrete, x - PL / 2, PT - PH, -PW / 2, x + PL / 2, PT, PW / 2);
  for (const s of [-1, 1]) B(finB, WM.concrete, x - 3.5, .5 - 2, s * (PW / 2 + .5), x + 3.5, .5, s * (PW / 2 + 2.3));   // supplemental pontoons
}
{
  const cols = []; for (let x = -40.5; x <= 40.6; x += 3) for (const z of [-1, 1]) cols.push([x, (PT + DECK0) / 2, z, .5, DECK0 - PT, .5]);
  for (const x of [-45.5, -43.5, 43.5, 45.5]) for (const z of [-1, 1]) cols.push([x, (DECK0 - 1) / 2, z, .6, DECK0 + 1, .6]);
  inst(finB, M.concrete, cols);
  B(finB, deckM, -62, DECK0, -2.6, 62, DECK1, 2.6);
  B(finB, WM.concrete, -62, DECK1, -2.65, 62, DECK1 + .3, -2.4); B(finB, WM.concrete, -62, DECK1, 2.4, 62, DECK1 + .3, 2.65);
  B(finB, WM.concrete, -62, DECK1, -.12, 62, DECK1 + .25, .12);
  const dash = []; for (let x = -61; x < 61; x += 2.5) for (const z of [-1.4, -.7, .7, 1.4]) dash.push([x, DECK1 + .01, z, 1.1, .02, .08]);
  inst(finB, stripeM, dash, { cast: false });
}
terrain(FIN, (i) => (Math.abs(i) >= 49 ? 3 + (Math.abs(i) > 58 ? 1 : 0) + (Math.abs(i) > 66 ? 1 : 0) : 0), { x0: -76, x1: 76, z0: -34, z1: 34 });
trees(FIN, [[-54, -8, 3, 5, 'pine'], [-60, 6, 4, 6, 'pine'], [-52, 9, 3, 5, 'oak'], [55, -9, 3, 5, 'oak'], [61, 7, 4, 6, 'pine'], [53, 10, 3, 4, 'oak'], [-66, -14, 5, 6, 'pine'], [66, -12, 5, 5, 'pine']]);
const LANES = [[-2.05, -1], [-1.05, -1], [1.05, 1], [2.05, 1]];
const finCars = [];
for (let i = 0; i < 16; i++) { const [z, dir] = LANES[i % 4]; finCars.push({ g: car(finB, COLS[i % COLS.length]), z, dir, x0: -48 + (i * 13.7) % 96, v: 2 + (i % 3) * .35 }); }
finCars.push({ g: car(finB, '#d9473b'), z: 1.05, dir: 1, x0: -2.5, v: 1.6 }, { g: car(finB, '#3f7fd1'), z: 2.05, dir: 1, x0: -6, v: 2 }, { g: car(finB, '#f0c33c'), z: -1.05, dir: -1, x0: 3, v: 1.8 });
const wrap = (x) => ((x + 60) % 120 + 120) % 120 - 60;
each((t) => {
  finB.position.y = .04 * Math.sin(t * 1.7);
  for (const c of finCars) { c.g.position.set(wrap(c.x0 + c.dir * c.v * t), DECK1, c.z); c.g.rotation.y = c.dir > 0 ? 0 : PI; }
});

// ============================================================ CON: the lake while the bridge is built
const CON = set({ sky: 'day', ground: 'water', fog: [160, 560] });
terrain(CON, (i, j) => (j <= -10 ? 2 : 0), { x0: -70, x1: 70, z0: -40, z1: -10 });
trees(CON, [[-14, -15, 2, 5, 'oak'], [12, -18, 2, 5, 'oak'], [-22, -24, 2, 6, 'pine'], [24, -13, 2, 4, 'oak'], [-30, -14, 2, 5, 'pine']]);
// the football field on the shore (12 units = 360 feet, end zones included) and the pontoon parked beside it
{
  B(CON, solid('#4f9a3c'), -6, 2, -16.6, 6, 2.04, -10.8, { cast: false });
  const ln = []; for (let x = -5; x <= 5.01; x += 1) ln.push([x, 2.05, -13.7, .1, .02, 5.6]);
  ln.push([0, 2.05, -11.05, 12, .02, .1], [0, 2.05, -16.35, 12, .02, .1], [-6, 2.05, -13.7, .1, .02, 5.4], [6, 2.05, -13.7, .1, .02, 5.4]);
  inst(CON, stripeM, ln, { cast: false });
  const gy = solid('#f2c41c');
  for (const s of [-1, 1]) { B(CON, gy, s * 6.3 - .07, 2, -13.77, s * 6.3 + .07, 3.1, -13.63); B(CON, gy, s * 6.3 - .07, 3, -14.6, s * 6.3 + .07, 3.12, -12.8); for (const z of [-14.6, -12.8]) B(CON, gy, s * 6.3 - .06, 3, z - .06, s * 6.3 + .06, 4.4, z + .06); }
}
const parked = group(CON, 0, 0, -5); B(parked, WM.concrete, -PL / 2, PT - PH, -PW / 2, PL / 2, PT, PW / 2);
const fieldWorker = person({ shirt: '#e8742a', pants: '#3b3f48', scale: .6 }); fieldWorker.position.set(1.5, 2.04, -12.4); fieldWorker.rotation.y = .4; CON.add(fieldWorker);
// the line of 7 pontoons: they drop in (L04) with gaps, then slide together (L08)
const ZL = 8, GAP = 1.5;
const ORDER = [3, 4, 2, 5, 1, 6, 0];                // centre outward, so the drops land inside the frame
const dropT = (k) => L(3) + .1 + ORDER.indexOf(k) * (lineEnd(3) - L(3) - .4) / 6;
const tJoin0 = L(7) + .15, tJoin1 = at('joined') + .35;
const line = [];
for (let k = 0; k < 7; k++) { const g = group(CON); B(g, WM.concrete, -PL / 2, PT - PH, -PW / 2, PL / 2, PT, PW / 2); line.push(g); }
const lineX = (k, t) => (k - 3) * lerp(PL + GAP, PL, easeIO(clamp((t - tJoin0) / (tJoin1 - tJoin0), 0, 1)));
puffs(CON, line.map((_, k) => ({ t: dropT(k) + .02, x: (k - 3) * (PL + GAP), y: .1, z: ZL, n: 18, r: 2.6, s: .32, col: '#dcefff' })), 120);
puffs(CON, [0, 1, 2].map((i) => ({ t: tJoin1, x: 6, y: PT - .1 * i, z: ZL - 1 + i, n: 10, r: .8, s: .2, col: '#e6e2da' })), 40);
const joinOutline = group(CON);
for (const [x0, y0, z0, x1, y1, z1] of [[-.08, -.1, -1.6, .08, PT + .08, -1.44], [-.08, -.1, 1.44, .08, PT + .08, 1.6], [-.08, PT, -1.6, .08, PT + .16, 1.6]]) B(joinOutline, basic(0xffd23a), x0, y0, z0, x1, y1, z1, { cast: false, receive: false });
shake(tJoin1, .04);
each((t) => {
  line.forEach((g, k) => { const d = drop(t, dropT(k), .3, 5, .22); g.visible = t >= L(3) - .5 ? d.vis : true; g.position.set(lineX(k, t), d.vis ? d.y : 0, ZL); g.scale.set(d.sxz, d.sy, d.sxz); });
  parked.visible = fieldWorker.visible = t >= L(4) - .1;
  parked.position.y = .05 * Math.sin(t * 1.5);
  const a = t - tJoin1; joinOutline.visible = a > 0 && a < .9 && Math.floor(a / .15) % 2 === 0; joinOutline.position.set(6, 0, ZL);
});
// columns and deck build on the joined line (L10)
{
  const colB = []; for (let x = -18; x <= 18; x += 3) for (const z of [ZL - 1, ZL + 1]) for (let j = 0; j < 3; j++) colB.push({ x, y: PT + j * .5, z, m: 'concrete', s: .5 });
  build(CON, colB, { t0: at('columns'), t1: at('deck') - .1, h0: 1.6, dust: 6 });
  const deckB = []; for (let x = -20; x <= 20; x++) for (let z = ZL - 2; z <= ZL + 2; z++) deckB.push({ x, y: DECK0, z, m: deckM });
  build(CON, deckB, { t0: at('deck'), t1: at('top', 1, true) + .25, h0: 2.6, dust: 8 });
}

// ============================================================ BAS: the casting basin on the coast, and a canal
const BAS = set({ sky: 'day', ground: null, fog: [160, 560] });
{
  B(BAS, WM.sand, -200, -6, -200, -12, 0, 12, { cast: false }); B(BAS, WM.sand, 12, -6, -200, 200, 0, 12, { cast: false });
  B(BAS, WM.sand, -12, -6, -200, 12, 0, -9, { cast: false });
  B(BAS, WM.concrete, -12, -3.6, -9, 12, -3.5, 11, { cast: false });                       // basin floor
  for (const s of [-1, 1]) B(BAS, WM.concrete, s > 0 ? 11 : -12, -3.6, -9, s > 0 ? 12 : -11, 0, 11);
  B(BAS, WM.concrete, -12, -3.6, -9, 12, 0, -8);
  B(BAS, WM.water, -200, -6, 12, 200, -.5, 200, { cast: false });                          // the sea
  B(BAS, WM.sand, -200, -6, -200, 200, -5.9, 200, { cast: false });
}
const gate = B(BAS, M.steel, -11, -3.5, 10.4, 11, 0, 11.2);
const basinWater = B(BAS, WM.water, -11, 0, -8, 11, 1, 10.4, { cast: false });
const PZ = 1;
const castBlocks = [];
for (let x = -5.5; x <= 5.5; x++) for (let z = PZ - 1; z <= PZ + 1; z++) {
  castBlocks.push({ x, y: -3.5, z, m: 'concrete' });
  const edge = x === -5.5 || x === 5.5 || z !== PZ, cellWall = x === -1.5 || x === 2.5;
  if (edge || cellWall) castBlocks.push({ x, y: -2.5, z, m: 'concrete' });
  castBlocks.push({ x, y: -1.5, z, m: 'concrete', t: null, lid: true });
}
const castB = build(BAS, castBlocks.map(({ lid, ...b }) => b), { t0: at('cast') - .1, t1: at('near'), h0: 3, dust: 5 });
const tFl = at('floated');
const tFlood = at('coast');
const level = (t) => lerp(-3.5, -.5, easeIO(clamp((t - tFlood) / (tFl + .1 - tFlood), 0, 1)));
const outZ = (t) => PZ + 34 * easeIO(clamp((t - tFl - .35) / (L(6) - tFl - .1), 0, 1));
const basinP = group(BAS); B(basinP, WM.concrete, -PL / 2, 0, -PW / 2, PL / 2, PH, PW / 2);
const basinWorker = person({ shirt: '#e8742a', pants: '#3b3f48', scale: .6 }); basinWorker.position.set(-13.4, 0, -3); basinWorker.rotation.y = PI / 2 + .3; BAS.add(basinWorker);
puffs(BAS, [{ t: tFlood + .05, x: -9, y: -3.2, z: -6, n: 16, r: 1.6, s: .26, col: '#dcefff' }, { t: tFlood + .3, x: 9, y: -3, z: -6, n: 16, r: 1.6, s: .26, col: '#dcefff' }, { t: tFl + .2, x: 0, y: -.4, z: 10.8, n: 20, r: 2.6, s: .3, col: '#dcefff' }], 60);
each((t) => {
  const swap = t >= tFlood - .02;
  castB.meshes.forEach((m) => { m.visible = !swap; });
  basinP.visible = swap; basinWater.visible = t >= tFlood;
  const lv = level(t);
  basinWater.position.y = (-3.5 + lv) / 2; basinWater.scale.y = Math.max(.01, lv + 3.5);
  basinP.position.set(0, Math.max(-3.5, lv - (PH - PT)), outZ(t));
  const gl = easeIO(clamp((t - tFl + .05) / .5, 0, 1)); gate.position.set(0, -3.5 / 2 + 9 * gl, 0); gate.visible = gl < .99;
});
// the tow at sea (z 70) and through the canal (x 330)
{
  B(BAS, WM.grass, 250, -6, -40, 420, 1.2, -3.2, { cast: false }); B(BAS, WM.grass, 250, -6, 3.2, 420, 1.2, 40, { cast: false });
  B(BAS, WM.water, 250, -6, -3.2, 420, -.5, 3.2, { cast: false });
  trees(BAS, [[300, -9, 1.2, 5, 'oak'], [315, 10, 1.2, 5, 'pine'], [330, -11, 1.2, 6, 'pine'], [342, 10, 1.2, 4, 'oak'], [356, -9, 1.2, 5, 'oak'], [368, 11, 1.2, 5, 'pine']]);
}
const towP = group(BAS); B(towP, WM.concrete, -PL / 2, PT - PH - .5, -PW / 2, PL / 2, PT - .5, PW / 2);
const tug1 = tug(BAS), tug2 = tug(BAS);
const towLine = B(BAS, M.dark, 0, -.05, -.05, 1, .05, .05, { cast: false });
const tCanal = L(6), tLake = at('lake', 3);
puffs(BAS, Array.from({ length: 14 }, (_, i) => ({ t: L(6) + i * .32, x: 0, y: -.4, z: 0, n: 6, r: .5, s: .14, col: '#f2f8ff', key: i })), 80);
each((t) => {
  const inCanal = t < tLake - .02;
  const x = inCanal ? 322 + 2.2 * (t - tCanal) : -10 + 2.6 * (t - tLake);
  const z = inCanal ? 0 : 70;
  towP.position.set(x, .05 * Math.sin(t * 1.4), z);
  tug1.position.set(x + PL / 2 + 6, .04 * Math.sin(t * 2.1), z); tug1.rotation.y = 0;
  tug2.position.set(x - PL / 2 - 3.4, .04 * Math.sin(t * 2.3 + 1), z); tug2.rotation.y = 0;
  towLine.position.set(x + PL / 2, PT - .7, z); towLine.scale.x = 4.6;
});

// ============================================================ XR: the x-ray cross-section across the bridge
const XBG = 0x10192a, XGHOST = 0x56606f;
const XR = set({ bg: XBG, ground: null, fog: [200, 600] });
const bed = (x) => Math.min(0, -15 + Math.max(0, Math.abs(x) - 6) * .75);
{
  const mud = [], firm = [], grass = [];
  for (let x = -40; x <= 40; x++) {
    const b = Math.round(bed(x) * 2) / 2;
    if (Math.abs(x) < 26) { mud.push([x, b - 2, 0, 1, 4, 4]); firm.push([x, (b - 4 - 30) / 2, 0, 1, 26 + b + 4 + 4, 4]); }
    else { grass.push([x, .5, 0, 1, 1, 4]); firm.push([x, -15, 0, 1, 30, 4]); }
  }
  XR.userData.mud = inst(XR, solid('#5e4733'), mud); inst(XR, solid('#7b7771'), firm); inst(XR, M.grass, grass);
}
const waterXM = basic(0x3a86d0, { transparent: true, opacity: .42, depthWrite: false });
const wL = B(XR, waterXM, -26, -15, -2, -PW / 2, 0, 2, { cast: false, receive: false });
const wR = B(XR, waterXM, PW / 2, -15, -2, 26, 0, 2, { cast: false, receive: false });
const wU = B(XR, waterXM, -PW / 2, -15, -2, PW / 2, -3, 2, { cast: false, receive: false });
B(XR, basic(0xa8dcff), -26, -.04, 2, 26, .04, 2.05, { cast: false, receive: false });
// the pontoon section: hollow cells open toward the camera, columns, deck, cars
const xp = group(XR);
{
  const cM = M.concrete, back = solid('#3a3936');
  B(xp, cM, -PW / 2, PT - PH, -2, PW / 2, PT - PH + .3, 2);              // keel slab
  B(xp, cM, -PW / 2, PT - .3, -2, PW / 2, PT, 2);                          // top slab
  for (const x of [-PW / 2, PW / 2 - .25]) B(xp, cM, x, PT - PH, -2, x + .25, PT, 2);
  for (const x of [-.55, .4]) B(xp, cM, x, PT - PH, -2, x + .15, PT, 2);   // interior cell walls
  B(xp, back, -PW / 2, PT - PH, -2.1, PW / 2, PT, -1.9);
  for (const x of [-1, 1]) B(xp, cM, x - .25, PT, -.25, x + .25, DECK0, .25);
  B(xp, deckM, -2.6, DECK0, -2, 2.6, DECK1, 2);
  B(xp, M.concrete, -2.65, DECK1, -2, -2.4, DECK1 + .3, 2); B(xp, M.concrete, 2.4, DECK1, -2, 2.65, DECK1 + .3, 2);
}
const xCars = [['#d9473b', -1.6, 1], ['#3f7fd1', .6, -.6], ['#f0c33c', -.6, -1.2], ['#f2f2f2', 1.6, .8]].map(([c, x, z], i) => { const g = car(xp, c); g.rotation.y = PI / 2; g.position.set(x, DECK1, z); return { g, x, z, extra: i >= 2 }; });
const glowM = basic(0x67e8ff, { transparent: true, opacity: 0, depthWrite: false });
const glow = B(XR, glowM, -PW / 2 - .02, -2.1, -2.05, PW / 2 + .02, 0, 2.05, { cast: false, receive: false });
const markM = basic(0xffd23a);
const marks = [B(xp, markM, -PW / 2 - .1, .4, -2.02, -PW / 2, .5, 2.02, { cast: false }), B(xp, markM, PW / 2, .4, -2.02, PW / 2 + .1, .5, 2.02, { cast: false }),
  B(xp, markM, -PW / 2 - .1, .4, 2, PW / 2 + .1, .5, 2.05, { cast: false })];
// rock ballast in the cells (L12)
const rocks = [];
for (const [x0, x1] of [[-1.25, -.55], [-.4, .4], [.55, 1.25]]) for (let y = 0; y < 2; y++) for (const z of [1.3, .65, 0, -.65, -1.3]) for (const f of [.27, .73]) rocks.push({ x: lerp(x0, x1, f), y: PT - PH + .3 + y * .34, z, m: 'gravel', s: .34 });
const tRock0 = at('seventy-five'), tRock1 = at('rock');
build(xp, rocks, { t0: tRock0, t1: tRock1, h0: 1.4, dust: 6, dustCol: '#b9a98e' });
// anchors and steel cables (L09)
const AX = 7.5, anchors = [-1, 1].map((s) => { const g = group(XR); B(g, M.concrete, -.9, 0, -.9, .9, 1, .9); g.userData.x = s * AX; return g; });
const tAnc = (i) => L(8) + .25 + i * .25;
const cableM = basic(0xb4bcc6);
const cablePts = [-1, 1].map((s) => { const a = V(s * (PW / 2 - .1), PT - PH + .2, 0), b = V(s * AX, bed(s * AX) + .9, 0); const P = []; for (let i = 0; i <= 40; i++) P.push(a.clone().lerp(b, i / 40)); return P; });
const cables = cablePts.map((P) => inst(XR, cableM, P.map((p) => [p.x, p.y, p.z, .26, .26, .26]), { cast: false }));
puffs(XR, [0, 1].map((i) => ({ t: at('lakebed', 1, true) + i * .05, x: (i ? 1 : -1) * (PW / 2), y: PT - PH, z: 0, n: 10, r: .7, s: .18, col: '#9aa0a8' })), 30);
puffs(XR, [-3, 0, 3].map((x, i) => ({ t: at('mud') + i * .12, x, y: -15, z: 1, n: 12, r: 1, s: .22, col: '#7a6450' })), 40);
puffs(XR, [-1, 1].flatMap((s) => [0, .25].map((d) => ({ t: at('push') + d, x: s * 2.4, y: .1, z: 1, n: 10, r: .9, s: .18, col: '#bfe9ff' }))), 50);
// the what-if: an ordinary bridge's towers and a high deck (ghost look)
const ghost = group(XR);
const towerH = 30 - bed(4);
const legs = [-1, 1].map((s) => B(ghost, ghostM, s * 4 - .9, 0, -1.4, s * 4 + .9, 1, 1.4, { cast: false, receive: false }));
const beams = [B(ghost, ghostM, -4, 0, -1.2, 4, 1.2, 1.2, { cast: false, receive: false }), B(ghost, ghostM, -4, 0, -1.2, 4, 1.2, 1.2, { cast: false, receive: false })];
const gDeck = B(ghost, ghostM, -30, 3.6, -1.8, 30, 4.4, 1.8, { cast: false, receive: false });
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
const tTow = at('towers'), tNeedle = at('Needle');
each((t) => {
  // sinking: cars arrive on 'weighs', rock settles it to the mark
  const sink = .15 * smooth(at('weighs') - .1, at('weighs') + .5, t) + .3 * smooth(tRock0, tRock1 + .3, t);
  xp.position.y = -sink;
  const what = t >= L(2) - .02 && t < L(3) - .02;
  xp.visible = !what; ghost.visible = what;
  XR.background.set(what ? XGHOST : XBG); XR.fog.color.set(what ? XGHOST : XBG);
  wU.position.y = (-15 + (PT - PH - sink)) / 2; wU.scale.y = Math.max(.01, (PT - PH - sink) + 15);
  if (what) { wU.position.y = -7.5; wU.scale.y = 15; }
  // ghost towers grow up from the lakebed
  const g = easeOut(clamp((t - tTow + .05) / (tNeedle - tTow + .4), 0, 1)), h = Math.max(.01, towerH * g), b0 = bed(4);
  legs.forEach((m) => { m.position.y = b0 + h / 2; m.scale.y = h; m.visible = g > 0; });
  beams[0].position.y = Math.min(b0 + h, 4.6) + .6; beams[0].visible = g > 0 && b0 + h > 4;
  beams[1].position.y = b0 + h - .8; beams[1].visible = g > .9;
  gDeck.visible = true;
  // displaced water glows (L11)
  const gl = t >= at('push') - .05 && t < L(12) ? .28 + .14 * Math.sin((t - at('push')) * 9) : 0;
  glowM.opacity = gl; glow.visible = gl > 0;
  glow.position.y = (-(PH - PT) - sink) / 2; glow.scale.y = PH - PT + sink;
  marks.forEach((m) => { m.visible = t >= at('height') - .05 && Math.floor((t - at('height')) / .2) % 2 === 0 || t >= at('height') + 1.2; });
  // extra cars drop on the deck on 'weighs'
  xCars.forEach((c, i) => { if (!c.extra) return; const d = drop(t, at('weighs') + (i - 2) * .2, .25, 2, .25); c.g.visible = d.vis; c.g.position.y = DECK1 + d.y; });
  // anchors drop in, cables run down to them (L09); both stay afterwards
  anchors.forEach((a) => { a.position.set(a.userData.x, bed(a.userData.x), 0); });
  const prog = clamp((t - at('cables')) / (at('lakebed', 1, true) - at('cables')), 0, 1);
  cables.forEach((im, ci) => { const P = cablePts[ci]; P.forEach((p, i) => im.setMatrixAt(i, 1 - i / 40 <= prog ? m4.compose(v4.set(p.x, p.y - sink, p.z), q4, s4.setScalar(.26)) : Z0)); im.instanceMatrix.needsUpdate = true; });
});

// ============================================================ shots
const T1 = at('concrete'), T2b = at('soft'), T3b = at('towers'), T4b = at('hollow'), T5b = at('weigh'), T7b = tLake;
const T9b = at('anchors'), T10b = at('deck'), T12b = at('water'), T13b = at('seventy-five');
const u = (t, a, b) => easeIO(clamp((t - a) / (b - a), 0, 1));
// S1 (frame 0): a pontoon at the waterline, cars crossing the deck above it
shot(0, FIN, (t) => { const p = u(t, 0, T1); return [V(lerp(9.5, 8.5, p), lerp(6.4, 6, p), lerp(13.5, 12.5, p)), V(0, 2.4, 0), 12]; });
// S1b: closer, at water level, on the concrete box
shot(T1 - .02, FIN, (t) => { const p = u(t, T1, L(1)); return [V(lerp(5.5, 4.8, p), lerp(1.9, 1.7, p), lerp(10, 9, p)), V(0, 1.1, 0), 9]; });
// S2: x-ray: from the surface down to the lakebed
shot(L(1) - .02, XR, (t) => { const p = u(t, L(1), T2b); return [V(0, lerp(1.5, -8, p), lerp(20, 30, p)), V(0, lerp(.5, -9.5, p), 0), 30]; });
// S2b: close on the soft mud
shot(T2b - .02, XR, (t) => { const p = u(t, T2b, L(2)); return [V(lerp(6, 5, p), -12.5, lerp(12, 10.5, p)), V(2.5, -15.5, 0), 12]; });
// S3: what if: an ordinary bridge's deck spans the lake (ghost look)
shot(L(2) - .02, XR, (t) => { const p = u(t, L(2), T3b); return [V(0, lerp(4, 3, p), lerp(44, 50, p)), V(0, -3, 0), 40]; });
// S3b: towers rise from the lakebed; pull back and up
shot(T3b - .02, XR, (t) => { const p = u(t, T3b, L(3)); return [V(0, lerp(2, 9, p), lerp(58, 98, p)), V(0, lerp(0, 7.5, p), 0), 60]; });
// S4: pontoons drop into a line on the lake
shot(L(3) - .02, CON, (t) => { const p = u(t, L(3), T4b); return [V(lerp(28, 25, p), lerp(14, 12, p), lerp(32, 30, p)), V(-6, 0, ZL), 40]; });
// S4b: x-ray close on one pontoon: hollow cells
shot(T4b - .02, XR, (t) => { const p = u(t, T4b, L(4)); return [V(lerp(1.2, .4, p), lerp(.4, .6, p), lerp(10, 8.6, p)), V(0, -.3, 0), 8]; });
// S5: a pontoon beside a football field, the same length
shot(L(4) - .02, CON, (t) => { const p = u(t, L(4), T5b); return [V(lerp(-3, 3, p), 27, lerp(7, 6, p)), V(0, 1, -8.5), 22]; });
// S5b: low, the pontoon in the water
shot(T5b - .02, CON, (t) => { const p = u(t, T5b, L(5)); return [V(lerp(11, 10, p), 1.8, lerp(5, 4.2, p)), V(0, 1.2, -7), 14]; });
// S6: the casting basin: the pontoon builds block by block
shot(L(5) - .02, BAS, (t) => { const p = u(t, L(5), tFl); return [V(lerp(14, 12.5, p), lerp(11.5, 10.5, p), lerp(-9, -8, p)), V(-1, -3, 1), 20]; });
// S6b: the basin is flooded, the gate lifts out, the pontoon floats out to sea
shot(tFl - .02, BAS, (t) => { const z = outZ(t); return [V(20, 5.5, z + 24), V(0, -.8, z + 1), 28]; });
// S7: tugs tow the pontoon through the canal between grassy banks
shot(L(6) - .02, BAS, (t) => { const x = 322 + 2.2 * (t - tCanal); return [V(x - 13, 6.5, 2.5), V(x + 7, .3, 0), 22]; });
// S7b: out onto open water (the lake)
shot(T7b - .02, BAS, (t) => { const x = -10 + 2.6 * (t - tLake); return [V(x + 9, 6.5, 70 - 26), V(x + 8, 0, 70), 24]; });
// S8: two pontoons slide together and join
shot(L(7) - .02, CON, (t) => { const p = u(t, L(7), L(8)); return [V(lerp(9.5, 9, p), 4.2, lerp(15, 14.4, p)), V(6, .5, ZL), 10]; });
// S9: x-ray: cables run up from the anchors on the lakebed to the pontoon
shot(L(8) - .02, XR, (t) => { const p = u(t, L(8), T9b); return [V(0, lerp(-4, -5, p), lerp(52, 50, p)), V(0, -6, 0), 40]; });
// S9b: close on one anchor and its cable
shot(T9b - .02, XR, (t) => { const p = u(t, T9b, L(9)); return [V(lerp(11, 10.4, p), -9.5, lerp(10, 9, p)), V(6.6, -12, 0), 12]; });
// S10: columns build up on the joined pontoons
shot(L(9) - .02, CON, (t) => { const p = u(t, L(9), T10b); return [V(lerp(14, 12, p), lerp(6, 6.5, p), lerp(21, 20, p)), V(0, 1.6, ZL), 18]; });
// S10b: the deck drops in along the line
shot(T10b - .02, CON, (t) => { const p = u(t, T10b, L(10)); return [V(lerp(30, 28, p), lerp(13, 14, p), lerp(34, 32, p)), V(-3, 2.6, ZL), 36]; });
// S11: the finished bridge opens: from the first frame's view, up and back along its whole length
shot(L(10) - .02, FIN, (t) => { const p = u(t, L(10), L(11) - .1);
  return [V(lerp(9.5, 70, p), lerp(6.4, 24, p), lerp(13.5, 36, p)), V(lerp(0, -6, p), lerp(2.4, 0, p), 0), lerp(12, 70, p)]; });
// S12: x-ray close: the water the pontoon pushes aside glows
shot(L(11) - .02, XR, (t) => { const p = u(t, L(11), T12b); return [V(lerp(.8, 0, p), lerp(1.4, 1.6, p), lerp(12, 11, p)), V(0, .2, 0), 10]; });
// S12b: wider; more cars arrive and it sits a little lower
shot(T12b - .02, XR, (t) => { const p = u(t, T12b, L(12)); return [V(0, lerp(2, 2.4, p), lerp(17, 19, p)), V(0, .4, 0), 14]; });
// S13: the yellow waterline mark on the side
shot(L(12) - .02, XR, (t) => { const p = u(t, L(12), T13b); return [V(lerp(4.2, 3.8, p), .6, lerp(8.5, 8, p)), V(1.2, .1, 0), 8]; });
// S13b: rock drops into the cells; it settles to the mark; pull back to the whole section with its cars (the first frame's box, now understood)
shot(T13b - .02, XR, (t) => { const p = u(t, T13b, DUR - .3); return [V(0, lerp(.4, 2.2, p), lerp(9.5, 19, p)), V(0, lerp(-.7, .9, p), 0), 14]; });
dip(L(3) - .02, { down: .2, up: .25 });
dip(L(5) - .02, { down: .2, up: .25 });

// ============================================================ labels and caption colour
label('Deepest: 214 feet', at('deep') + .05, T2b + .9);
label('Estimate: 630 feet', T3b + .3, L(3) - .15);
label('77 pontoons', at('seventy-seven') + .05, T4b - .1);
label('360 feet', at('football'), T5b - .05);
label('11,000 tons', at('eleven'), L(5) - .15);
label('Up to 1,000 feet', at('cables') + .1, L(9) - .15, { y: 640 });
label('7,708 feet', at('longest'), L(11) - .15);
label('75,000 tons total', at('seventy-five') + .05, DUR);
emph(['float', 1], 'deep', 'towers', ['pontoons', 1], 'floated', 'anchors', 'longest', 'rock');
