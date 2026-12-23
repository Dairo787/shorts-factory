// fountain-goodbye: "In this town, the fountain gives back your last goodbye."
// An original BloxTown twist story (owner format 2026-12-20: hook, setup, development, twist, ending). Hero: B (yellow top).
// Topic: inspired by a ChatGPT suggestion (topics.yml ask run 51002892810, "the fountain gives back your last goodbye"); the
// story, the twist and every model here are written in this file. Approved v2 look (owner 2026-12-22): bright day, contact
// shadows, every line acted in frame, signs shown whole (cam.fit + the engine's sign check). Faces stay closed-mouthed.
// The rule is SEEN: a coin lands in the water, the jet shoots up, a see-through water copy of the coin's owner rises from the
// fountain and waves, and a water speech bubble shows the goodbye. Light and funny, never sad or spooky: bright day, smiles.
const { THREE, at, lineStart, place, sets, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, fitText, fence, tree, house, walkMat,
  clamp, lerp, easeIO, DEG } = window.BT;

const T = (w, n = 1) => at(w, n), L = (i) => lineStart(i);
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;   // a little overshoot: things pop in
const win = (tt, a, b) => tt >= a && tt < b;

// ------------------------------------------------------------ timing (word anchors)
const tGives = T('gives'), tCoin1 = T('coin'), tBoom = T('boom'), tLoud = T('loud'), tWhole = T('whole'),
  tTried = T('tried'), tW2 = T('water', 2), tYell = T('yelled'), tSmoochy = T('smoochy'), tFor2 = T('for', 2),
  tCoach1 = T('coach'), tHe2 = T('he', 2), tWhistle1 = T('whistle'), tWalks = T('walks'),
  tZoe2 = T('zoe', 2), tToss2 = T('toss', 2), tCoach2 = T('coach', 2), tBlew = T('blew'), tWhistle2 = T('whistle', 2), tBooted = T('booted'), tAway = T('away'),
  tBounced = T('bounced'), tFlew = T('flew'), tOver = T('over'), tPlopped = T('plopped'),
  tShot = T('shot'), tSang = T('sang'), tBye2 = T('bye', 2), tCoach3 = T('coach', 3), tRed = T('red'), tSmiled = T('smiled'), tWaved = T('waved'), tBye4 = T('bye', 4);
flash(tBoom); flash(tShot);

// ------------------------------------------------------------ the park: plaza with the fountain, trees, houses; the practice field behind a fence
place('park');
const P = sets.park;
box(P, walkMat(), 0, .05, 0, 26, .1, 26, { cast: false }); P.userData.floors.push({ x0: -13, x1: 13, z0: -13, z1: 13, y: .1 });   // paved plaza
for (const [x, c] of [[-34, '#f3d98b'], [-12, '#a9d3e8'], [12, '#f2b8b0'], [34, '#c9b6e4']]) house(P, x, 46, 1, { color: c, mailbox: false });
for (const [x, c] of [[-30, '#bfe0b2'], [0, '#f6efe0'], [30, '#e8c49a']]) house(P, x, -84, -1, { color: c, mailbox: false });
for (const [x, z, s] of [[12, 9, 1.1], [17, 15, 1.2], [-18, 16, 1.1], [-20, -4, 1.2], [20, -5, 1.1], [26, 18, 1]]) tree(P, x, z, s);
// Zoe's hiding tree: a big trunk a kid can hide behind
const bigTree = new THREE.Group(); bigTree.position.set(-11, 0, 9.5); P.add(bigTree);
cyl(bigTree, plastic('#6e4a2e', { rough: .9 }), 0, 3.4, 0, 1.25, 6.8, { r2: 1.0, seg: 14 });
{ const leaf = plastic('#4f9a3a', { rough: .85 }); for (const [dx, dy, dz, r] of [[0, 8.6, 0, 3.6], [2.4, 7.6, .4, 2.6], [-2.3, 7.7, -.3, 2.7], [.3, 10.6, -.2, 2.5], [-.4, 7.4, 2.0, 2.4]]) sph(bigTree, leaf, dx, dy, dz, r, { seg: 14 }); }

// the fountain: stone basin with water, a pedestal, a top bowl, the jet, an overflow curtain, coins on the bottom
const stone = plastic('#d9d2c4', { rough: .8 }), stoneDk = plastic('#b9b1a2', { rough: .85 });
const waterM = new THREE.MeshStandardMaterial({ color: '#5ab8f4', roughness: .08, emissive: '#2f8fd8', emissiveIntensity: .25 });
const sprayM = new THREE.MeshStandardMaterial({ color: '#d6f0ff', transparent: true, opacity: .62, roughness: .05, emissive: '#7fc8ff', emissiveIntensity: .35, depthWrite: false });
const F = new THREE.Group(); P.add(F);
cyl(F, stoneDk, 0, .5, 0, 4.7, 1.0, { seg: 40 });
cyl(F, waterM, 0, 1.12, 0, 4.2, .2, { seg: 40, cast: false });
{ const rim = new THREE.Mesh(new THREE.TorusGeometry(4.45, .38, 10, 48), stone); rim.rotation.x = Math.PI / 2; rim.position.y = 1.25; rim.castShadow = rim.receiveShadow = true; F.add(rim); }
cyl(F, stone, 0, 2.4, 0, .55, 2.6, { seg: 16 });
cyl(F, stone, 0, 3.85, 0, 1.75, .7, { r2: .7, seg: 28 });
cyl(F, waterM, 0, 4.17, 0, 1.55, .06, { seg: 28, cast: false });
const curtain = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.9, 2.9, 28, 1, true), sprayM); curtain.position.y = 2.7; F.add(curtain);
const jetGeo = new THREE.CylinderGeometry(.24, .34, 1, 14, 1, true); jetGeo.translate(0, .5, 0);
const jet = new THREE.Mesh(jetGeo, sprayM); jet.position.y = 4.15; F.add(jet);
const crown = sph(F, sprayM, 0, 6, 0, .55, { cast: false });
const drops = [...Array(16)].map((_, i) => { const d = sph(F, sprayM, 0, 5, 0, .13, { seg: 8, cast: false }); d.userData.a = i / 16 * 2 * Math.PI; d.userData.ph = (i * .37) % 1; return d; });
const gold = plastic('#f2c12e', { rough: .25, emissive: '#b8860b', ei: .25 });
for (const [x, z] of [[1.8, 2.2], [-2.2, 1.4], [2.6, -1.2], [-1.2, -2.8], [.4, 3.1], [-3.0, -.6]]) { const c = cyl(F, gold, x, 1.23, z, .28, .05, { seg: 14, cast: false }); c.rotation.z = (x * 7 % 3) * .05; }

// the practice field behind a white fence: stripes, a goal, cones, a ball, the bench with the coach's sports bag
fence('park', -30, 30, -14);
for (let i = 0; i < 9; i++) box(P, plastic(i % 2 ? '#74c652' : '#66b648', { rough: .9 }), 0, .02, -17 - i * 5, 64, .04, 5, { cast: false });
{ const wht = plastic('#ffffff'); box(P, wht, 0, .05, -15.6, 60, .02, .3, { cast: false });
  for (const s of [-1, 1]) cyl(P, wht, s * 5, 2.4, -52, .2, 4.8, { seg: 8 }); const bar = cyl(P, wht, 0, 4.8, -52, .2, 10.4, { seg: 8 }); bar.rotation.z = Math.PI / 2; }
for (const [x, z] of [[-9, -29], [-5, -30], [-1, -29], [3, -30], [7, -29]]) cyl(P, plastic('#ff7a1e'), x, .45, z, .12, .9, { r2: .45, seg: 12 });
const ball = sph(P, plastic('#ffffff', { map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e1e22';
  for (const [x, y] of [[30, 30], [100, 70], [170, 30], [230, 80], [60, 100], [140, 110], [200, 10]]) { c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * Math.PI; c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); } c.fill(); } }) }), -3, .55, -27, .55);
const bench = new THREE.Group(); bench.position.set(6, 0, -17.5); P.add(bench);
{ const wood = plastic('#b07a44'), leg = plastic('#4a4a52'); box(bench, wood, 0, 1.3, 0, 6, .3, 1.4); box(bench, wood, 0, 2.4, .75, 6, 1.0, .25);
  for (const x of [-2.6, 2.6]) { box(bench, leg, x, .65, -.5, .25, 1.3, .25); box(bench, leg, x, .65, .5, .25, 1.3, .25); box(bench, leg, x, 1.9, .75, .25, 1.0, .25); } }
const bag = new THREE.Group(); bag.position.set(7.7, 1.45, -17.6); P.add(bag);
{ const nv = plastic('#2c4a8a'), wh = plastic('#f4f1ea'), dk = plastic('#1e2a44');   // a duffel: a rounded tube on its side, dark ends, a white stripe, a zip, two handles
  const tube = cyl(bag, nv, 0, .62, 0, .62, 2.0, { seg: 24 }); tube.rotation.z = Math.PI / 2; tube.scale.set(1, 1, .82);   // a soft, slightly flat tube: a bag, not a pipe
  for (const s of [-1, 1]) { const e = sph(bag, nv, s * 1.0, .62, 0, .62, { seg: 18, s: [.28, 1, .82] }); }   // rounded, stuffed ends
  box(bag, wh, 0, .62, -.52, 1.7, .16, .06, { cast: false });   // a white stripe along the side
  box(bag, wh, 0, 1.24, 0, 1.8, .05, .1, { cast: false });   // the zip
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.42, .08, 8, 16, Math.PI), wh); h.position.set(s * .32, 1.18, 0); bag.add(h); } }

// ------------------------------------------------------------ small props
function catModel(parent, color, s = 1, o = {}) {   // a blocky kitten (faces +z); o.mat replaces every material (the water copy)
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const m = o.mat || plastic(color), ink = o.mat || plastic('#1a1a1a'), pink = o.mat || plastic('#ff9aa8'), bow = o.mat || plastic('#ff5f9e');
  box(g, m, 0, .55, 0, .8, .65, 1.15); box(g, m, 0, 1.12, .52, .78, .7, .66);
  for (const sx of [-1, 1]) { box(g, m, sx * .24, 1.55, .52, .2, .24, .16); box(g, ink, sx * .17, 1.18, .86, .12, .14, .03, { cast: false }); for (const zz of [-.38, .38]) box(g, m, sx * .22, .14, zz, .22, .28, .22); }
  box(g, pink, 0, 1.04, .86, .12, .08, .03, { cast: false }); const tl = box(g, m, 0, 1.05, -.68, .14, .9, .14); tl.rotation.x = -.35;
  box(g, bow, 0, .9, .82, .5, .22, .1, { cast: false }); return g;
}
function heart(parent, mat, s) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  sph(g, mat, -.24, .12, 0, .3, { seg: 12, cast: false }); sph(g, mat, .24, .12, 0, .3, { seg: 12, cast: false });
  const d = box(g, mat, 0, -.16, 0, .45, .45, .3, { cast: false }); d.rotation.z = Math.PI / 4; return g;
}
const coinMesh = (parent) => { const g = new THREE.Group(); parent.add(g); const c = cyl(g, gold, 0, 0, 0, .3, .07, { seg: 16, cast: false }); c.rotation.x = Math.PI / 2; const gl = glow(g, 0, 0, .1, 1.6, '#ffe27a'); gl.material.opacity = .8; return g; };
// a water speech bubble (a sign: the engine's check keeps it whole and out of the caption band); visible in [t0, t1), pops in
const bubbles = [];
function bubble(text, x, y, z, w, h, ry, t0, t1) {
  const tex = canvasTex(512, 300, (c, W, H) => {
    c.fillStyle = '#4aa8ec'; c.beginPath(); c.moveTo(120, 230); c.lineTo(80, 296); c.lineTo(190, 230); c.fill();
    c.fillStyle = '#f2faff'; c.strokeStyle = '#4aa8ec'; c.lineWidth = 12; c.beginPath(); c.roundRect(8, 8, W - 16, 230, 46); c.fill(); c.stroke();
    c.fillStyle = '#f2faff'; c.beginPath(); c.moveTo(128, 226); c.lineTo(98, 276); c.lineTo(176, 226); c.fill();
    const ls = text.split('\n'), fs = fitText(c, ls, W - 90, 190, 84); c.fillStyle = '#1f5fa8'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, W / 2, 124 + (i - (ls.length - 1) / 2) * fs * 1.05));
  }, { scale: 2 });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry * DEG; P.add(g);
  const b = box(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4, fog: false }), 0, 0, 0, w, h, .08, { cast: false }); b.renderOrder = 5;   // drawn after the see-through water
  b.userData.sign = text.replace('\n', ' '); g.userData.board = b; bubbles.push({ g, t0, t1 }); return g;
}

// ------------------------------------------------------------ cast (new faces; B is the series hero in his yellow tee)
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const zoe = person('zoe', { skin: 'tan', shirt: '#2fb8a8', shirtStyle: 'tee', pants: '#7a4fd0', shoes: '#ff7eb6', hair: 'curly', hairColor: '#e8b43a', scale: .8 });
const max = person('max', { skin: 'dark', shirt: '#f08a3a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'short', hairColor: '#1a120c', scale: .74 });
const coach = person('coach', { skin: 'light', shirt: '#d8343a', shirtStyle: 'hoodie', pants: '#24304e', shoes: '#f4f1ea', hair: 'cap', hairColor: '#1f3f8a', scale: 1.08 });
const gran = person('gran', { skin: 'brown', shirt: '#f2a0c0', shirtStyle: 'dress', pants: '#f2a0c0', shoes: '#6b4a2a', hair: 'bun', hairColor: '#e0e0e0', glasses: true });
const man = person('man', { skin: 'warm', shirt: '#5aa0e8', shirtStyle: 'cardigan', shirt2: '#ffffff', pants: '#6b5a4a', shoes: '#3a2a20', hair: 'swoop', hairColor: '#2a1c14' });
const teen = person('teen', { skin: 'light', shirt: '#9ad04a', shirtStyle: 'hoodie', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'long', hairColor: '#c8642a', scale: .9 });
const leo = person('leo', { skin: 'warm', shirt: '#3d7cc9', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#e8d070', scale: .78 });
const ivy = person('ivy', { skin: 'dark', shirt: '#b07ad8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'bun', hairColor: '#1a120c', scale: .76 });
// water copies: the fountain's replay of a goodbye (see-through, glowing a little)
const waterLook = (hair, scale) => ({ skin: '#a8e2ff', shirt: '#62bff4', shirtStyle: 'tee', pants: '#45a2e6', shoes: '#86cff8', hair, hairColor: '#d4f0ff', scale });
const toWater = (a) => { a.root.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { m.transparent = true; m.opacity = .74; if (m.emissive) { m.emissive.set('#3a9ee8'); m.emissiveIntensity = .3; } } }); return a; };
const wGran = toWater(person('wGran', waterLook('bun', 1))), wMax = toWater(person('wMax', waterLook('short', .74))),
  wZoe = toWater(person('wZoe', waterLook('curly', .8))), wCoach = toWater(person('wCoach', waterLook('cap', 1.08)));
const wKitty = catModel(wCoach.waist, null, .85, { mat: new THREE.MeshStandardMaterial({ color: '#c8ecff', transparent: true, opacity: .75, emissive: '#3a9ee8', emissiveIntensity: .3 }) });
wKitty.position.set(0, .2, 1.25);
// the coach's whistle (owner 2026-12-23: the old flat grey box read as a phone): a referee whistle, round barrel (axis = x),
// square mouthpiece toward -z, a ring at the back, bright orange; on a white lanyard round his neck. It hangs on his chest,
// and sits in his mouth (side view: the known "P" shape) while he blows, with a toot puff and lines from the barrel
function whistleModel(parent) {
  const g = new THREE.Group(); parent.add(g); const o = plastic('#ff8a12', { rough: .28, emissive: '#ff6a00', ei: .18 }), ink = plastic('#2a1a10');
  const bar = cyl(g, o, 0, 0, 0, .22, .3, { seg: 20 }); bar.rotation.z = Math.PI / 2;
  box(g, o, 0, .1, -.32, .24, .18, .46); box(g, ink, 0, .2, -.06, .16, .02, .12, { cast: false }); box(g, ink, 0, .1, -.555, .16, .07, .02, { cast: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.09, .03, 6, 12), plastic('#d8dde4', { rough: .2 })); ring.position.set(0, -.12, .24); ring.rotation.y = Math.PI / 2; g.add(ring);
  return g;
}
const whistleMouth = whistleModel(coach.head); whistleMouth.position.set(0, -.22, 1.2); whistleMouth.scale.setScalar(1.4); whistleMouth.visible = false;
const whistleChest = whistleModel(coach.waist); whistleChest.position.set(0, .5, .66); whistleChest.rotation.set(0, Math.PI / 2, .9); whistleChest.scale.setScalar(1.2);
const lanyardM = plastic('#f4f1ea'); const neckLoop = new THREE.Mesh(new THREE.TorusGeometry(.52, .045, 6, 24), lanyardM); neckLoop.position.set(0, 1.42, .02); neckLoop.rotation.x = Math.PI / 2; coach.waist.add(neckLoop);
const cords = [-1, 1].map(() => box(coach.waist, lanyardM, 0, 0, 0, .07, .07, 1, { cast: false }));
const toot = glow(whistleMouth, 0, .45, .05, 1.6, '#ffffff'); toot.material.opacity = 0;
const tootLines = [0, 1, 2].map((i) => { const l = box(whistleMouth, plastic('#ffffff', { emissive: '#ffffff', ei: .8 }), (i - 1) * .3, .75, .2, .08, .36, .08, { cast: false }); l.rotation.z = (i - 1) * -.5; return l; });
// coins held in hands
const handCoin = (a) => { const c = coinMesh(a.armR.k); c.position.set(0, -1.1, .3); c.visible = false; return c; };
const hcMax = handCoin(max), hcZoe = handCoin(zoe), hcB = handCoin(B);
const kitty = catModel(P, '#f7f4ee', .62); kitty.rotation.y = Math.PI;   // Mister Fluffles in the bag
const kittyShoulder = catModel(coach.waist, '#f7f4ee', .5); kittyShoulder.position.set(1.05, 1.4, .05); kittyShoulder.visible = false;
const heartM = plastic('#ff5f9e', { emissive: '#ff3f8e', ei: .35 });
const hearts = [...Array(6)].map(() => heart(P, heartM, .55));

// ------------------------------------------------------------ coins in flight, splashes, water bursts
const arc = (p0, p1, h, u) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 4 * h * u * (1 - u), lerp(p0[2], p1[2], u)];
const flights = [];   // { obj, keys: [[t, u]], p0, p1, h }: u eased piecewise-linearly between keys
const fly = (p0, p1, h, keys) => { const obj = coinMesh(P); obj.visible = false; flights.push({ obj, p0, p1, h, keys }); return obj; };
const tMaxLand = tBoom - .08, tZoeLand = tW2 - .12, tKick = tBooted + .2, tBench = tBounced + .2, tFence = tOver + .3, tPlop = tPlopped + .12;
fly([2.45, 3.0, 5.05], [1.2, 1.22, 2.5], 2.2, [[tCoin1 - .02, 0], [tMaxLand, 1]]);
fly([-1.1, 2.9, 4.75], [-.6, 1.22, 2.6], 2.4, [[tTried + .1, 0], [tZoeLand, 1]]);
fly([.45, 2.9, -23.1], [1.3, .15, -23.6], 1.1, [[tCoach2 + .12, 0], [tCoach2 + .62, 1]]);
const pFeet = [1.3, .15, -23.6], pBench = [5.8, 1.5, -17.6], pWater = [1.6, 1.22, -1.9];
for (const f of [fly(pFeet, pBench, 9, [[tKick, 0], [tBench, 1]]), fly(pBench, pWater, 8, [[tBench, 0], [tFence, .228], [tPlop, 1]])]) f.scale.setScalar(2);   // the kicked coin: big enough to follow in the sky
const footCoin = coinMesh(P); footCoin.position.set(...pFeet); footCoin.rotation.x = -Math.PI / 2;   // lying at his feet until the kick
const splashes = [[tMaxLand, 1.2, 2.5], [tZoeLand, -.6, 2.6], [tPlop, 1.6, -1.9]].map(([t0, x, z]) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 6, 32), sprayM); ring.rotation.x = Math.PI / 2; ring.position.set(x, 1.25, z); P.add(ring);
  const ds = [...Array(10)].map((_, i) => { const d = sph(P, sprayM, x, 1.3, z, .14, { seg: 8, cast: false }); d.userData.a = i / 10 * 2 * Math.PI; return d; });
  return { t0, x, z, ring, ds };
});
const benchSpark = glow(P, 5.8, 1.7, -17.6, 2.4, '#fff2a0'); benchSpark.material.opacity = 0;
const bursts = [[tMaxLand, L(2) - .3, 7], [tZoeLand, L(3) - .3, 7], [tPlop, tPlop + .6, 3], [T('coin', 4) + .1, tShot - .05, 3.4], [tShot - .05, L(11) - .2, 13]];   // [t0, t1, jet height]
function jetHeight(tt) {
  let h = 1.6 + Math.sin(tt * 5) * .12;
  for (const [a, b, H] of bursts) { if (tt < a) continue; const up = backOut(clamp((tt - a) / .3, 0, 1)), down = 1 - easeIO(clamp((tt - b) / .5, 0, 1)); h = Math.max(h, lerp(1.6, H, up * down)); }
  return h;
}

function tick(tt) {
  // fountain: jet, crown, falling drops
  const jh = jetHeight(tt); jet.scale.set(1 + (jh - 1.6) * .04, jh, 1 + (jh - 1.6) * .04); crown.position.y = 4.15 + jh; crown.scale.setScalar(1 + Math.sin(tt * 9) * .12 + (jh - 1.6) * .05);
  for (const d of drops) { const u = (tt * .9 + d.userData.ph) % 1, r = .3 + u * 1.25; d.position.set(Math.cos(d.userData.a) * r, 4.15 + jh - u * u * (jh + .2) + u * .6, Math.sin(d.userData.a) * r); }
  // coins
  for (const f of flights) {
    const K = f.keys; f.obj.visible = tt >= K[0][0] && tt < K[K.length - 1][0]; if (!f.obj.visible) continue;
    let i = 0; while (i + 2 < K.length && K[i + 1][0] <= tt) i++;
    const u = lerp(K[i][1], K[i + 1][1], clamp((tt - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1));
    f.obj.position.set(...arc(f.p0, f.p1, f.h, u)); f.obj.rotation.set(tt * 17, tt * 5, 0);
  }
  footCoin.visible = win(tt, tCoach2 + .62, tKick);
  hcMax.visible = win(tt, L(1) - .02, tCoin1 - .02); hcZoe.visible = win(tt, L(2) - .02, tTried + .1) || win(tt, tZoe2 - .02, tCoach2 + .12); hcB.visible = tt >= L(14) - .02;
  for (const s of splashes) { const u = (tt - s.t0) / .7, on = u >= 0 && u < 1; s.ring.visible = on; s.ring.scale.setScalar(.3 + u * 2.6);
    for (const d of s.ds) { d.visible = on; const r = .3 + u * 1.6; d.position.set(s.x + Math.cos(d.userData.a) * r, 1.3 + 4 * 2.2 * u * (1 - u), s.z + Math.sin(d.userData.a) * r); } }
  benchSpark.material.opacity = win(tt, tBench, tBench + .35) ? .95 * (1 - (tt - tBench) / .35) : 0;
  // bubbles pop in and out
  for (const b of bubbles) { const on = win(tt, b.t0, b.t1); b.g.visible = on; b.g.scale.setScalar(on ? Math.max(.02, backOut(clamp((tt - b.t0) / .3, 0, 1))) : 1); }
  // water copies leave no ground shadow
  for (const w of [wGran, wMax, wZoe, wCoach]) w.blob.visible = false;
  // hearts float up around the kissing water copies
  const hz = win(tt, tYell, L(3)) ? [wZoe, tYell] : win(tt, tBye2 - .2, L(11)) ? [wCoach, tBye2 - .2] : null;
  hearts.forEach((h, i) => { h.visible = !!hz; if (!hz) return; const u = ((tt - hz[1]) * .55 + i / 6) % 1, a = i * 2.1;
    h.position.set(Math.sign(Math.cos(a) || 1) * (1.6 + u * 1.4), (hz[0] === wCoach ? 7.4 : 6.2) + u * 2.4, Math.sin(a) * .8 + .8); h.scale.setScalar(.5 * Math.sin(Math.PI * u) + .05); h.rotation.y = Math.sin(tt * 3 + i) * .5; });
  // the coach: whistle toots, the kick, the red face, the kitten
  const blowing = win(tt, tWhistle1 - .1, tWhistle1 + .5) || win(tt, tWhistle2 - .1, tWhistle2 + .5);
  toot.material.opacity = blowing ? .6 + Math.sin(tt * 12) * .2 : 0; for (const l of tootLines) l.visible = blowing;
  whistleMouth.visible = blowing; whistleChest.visible = !blowing; coach.root.updateMatrixWorld(true);
  const ringAt = (wObj) => coach.waist.worldToLocal(wObj.localToWorld(new THREE.Vector3(0, -.12, .24)));
  const tip = ringAt(blowing ? whistleMouth : whistleChest);
  cords.forEach((m, i) => { const a = new THREE.Vector3((i ? .4 : -.4), 1.38, .52); m.position.copy(a).add(tip).multiplyScalar(.5); m.scale.z = a.distanceTo(tip); m.lookAt(coach.waist.localToWorld(tip.clone())); });
  if (win(tt, tKick - .35, tKick + .45)) { const u = (tt - tKick + .35) / .8; coach.legR.j.rotation.x = u < .35 ? .7 * easeIO(u / .35) : u < .65 ? lerp(.7, -1.5, easeIO((u - .35) / .3)) : lerp(-1.5, 0, easeIO((u - .65) / .35)); coach.legR.k.rotation.x = u < .35 ? .7 : .05; }
  const red = tt < tSmiled ? smoothU(tRed - .3, tRed + .3, tt) : 1 - smoothU(tSmiled, tSmiled + .8, tt);
  coach.headMat.color.set('#ffffff').lerp(new THREE.Color('#ff6a5a'), red);
  kitty.position.set(7.7, 1.45 + .2 + .9 * backOut(clamp((tt - L(11) - .1) / .35, 0, 1)), -18.0); kitty.visible = win(tt, L(11), L(13) - .02);
  kittyShoulder.visible = tt >= L(13) - .02;
}
function smoothU(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

// ------------------------------------------------------------ bubbles (each faces its shot's camera)
bubble('BYE,\nGRANDPA!', .7, 10.4, 2.2, 4.6, 2.7, -14, tBoom + .25, L(2));
bubble('BYE, MOMMY!\nSMOOCHY\nSMOOCH!', .7, 10.9, 2.2, 5.0, 3.0, -14, tYell + .02, L(3));
bubble('BYE BYE,\nMR. FLUFFLES!\nDADDY LOVES YOU!', .7, 12.6, 2.2, 5.8, 3.3, -14, tBye2 - .1, L(11));

// ------------------------------------------------------------ action
const C = [.5, -25];   // the coach's spot on the field
// L0 hook: gran waves at her own water copy
act(gran, [{ t: 0, do: 'place', set: 'park', at: [4.6, 6.0], yaw: 215 }, { t: 0, do: 'wave', face: 'laugh' }, { t: L(1) - .02, do: 'place', set: 'park', at: [-5.6, 4.6], yaw: 130 }, { t: L(1), do: 'idle', face: 'smile', look: [0, 4, 0] },
  { t: tLoud, do: 'gasp', face: 'surprised', look: [0, 7, 0] }, { t: L(2) - .02, do: 'place', set: 'park', at: [-4.2, 12.4], yaw: 175 }, { t: L(2), do: 'idle', face: 'smile', look: [0, 6, 0] },
  { t: tSmoochy, do: 'laugh', face: 'laugh' }, { t: L(3) - .02, do: 'idle', hidden: true }]);
act(wGran, [{ t: 0, do: 'place', set: 'park', at: [0, 0], yaw: -12 }, { t: 0, do: 'wave', face: 'smile', lift: 4.15 }, { t: L(1) - .02, do: 'idle', hidden: true }]);
// L1 Max tosses his coin; boom, his water copy waves "BYE, GRANDPA!"; the whole park turns to look
act(max, [...hidden('park', [3.0, 6.2], 206, L(1)), { t: L(1), do: 'reach', face: 'grin' },
  { t: tCoin1 + .1, do: 'idle', face: 'grin' }, { t: tBoom + .2, do: 'cheer', face: 'laugh' }, { t: tLoud, do: 'idle', face: 'grin', look: [0, 7, 0] }, { t: L(2) - .02, do: 'idle', hidden: true }]);
act(wMax, [...hidden('park', [0, 0], -15, tMaxLand), { t: tMaxLand, do: 'wave', face: 'grin', lift: 4.15, rise: .45 }, { t: L(2) - .02, do: 'idle', hidden: true }]);
act(man, [{ t: 0, do: 'place', set: 'park', at: [-6.2, -1.0], yaw: 110 }, { t: 0, do: 'idle', face: 'neutral', look: [-12, 4, 6] }, { t: tLoud, do: 'idle', face: 'surprised', look: [0, 8, 0] },
  { t: L(2) - .02, do: 'place', set: 'park', at: [1.2, 12.8], yaw: 185 }, { t: L(2), do: 'idle', face: 'smile', look: [0, 6, 0] }, { t: tSmoochy, do: 'laugh', face: 'laugh' }, { t: L(3) - .02, do: 'idle', hidden: true }]);
act(teen, [{ t: 0, do: 'place', set: 'park', at: [6.0, -1.5], yaw: 250 }, { t: 0, do: 'idle', face: 'neutral', look: [12, 4, 8] }, { t: tLoud, do: 'gasp', face: 'surprised', look: [0, 8, 0] },
  { t: L(2) - .02, do: 'place', set: 'park', at: [-1.6, 14.2], yaw: 178 }, { t: L(2), do: 'idle', face: 'smile', look: [0, 6, 0] }, { t: tSmoochy, do: 'point', face: 'laugh' }, { t: L(3) - .02, do: 'idle', hidden: true }]);
// L2-L3 Zoe tries it; her water copy blows kisses; she hides behind the big tree (day, then night)
// L5-L7 practice: Zoe dares the coach with a coin and tosses it to his feet; L12-L13 the team stares, then waves
const team = (a, x, z) => [{ t: L(5) - .02, do: 'place', set: 'park', at: [x, z], yaw: 180 }, { t: L(5), do: 'idle', face: 'neutral', look: [C[0], 5, C[1]] },
  { t: tWhistle1 - .1, do: 'gasp', face: 'worried' }, { t: tWalks, do: 'idle', face: 'neutral', look: [-8, 4, -30] },
  { t: L(6) - .02, do: 'place', set: 'park', at: [x - 9, -29], yaw: 90 }, { t: L(6), do: 'run', path: [[x + 9, -29]], speed: 9 }];
const stare = (a, x, z) => [{ t: L(12) - .02, do: 'place', set: 'park', at: [x, z], yaw: 180 }, { t: L(12), do: 'idle', face: 'surprised', look: [C[0], 5, C[1]] },
  { t: tSmiled, do: 'idle', face: 'smile', look: [C[0], 5, C[1]] }, { t: tBye4, do: 'wave', face: 'laugh' }];
act(zoe, [...hidden('park', [-1.4, 6.0], 167, L(2)), { t: L(2), do: 'idle', face: 'grin', look: [0, 3, 0] }, { t: tTried - .25, do: 'reach', face: 'grin' }, { t: tTried + .3, do: 'idle', face: 'smile', look: [0, 6, 0] },
  { t: tSmoochy - .1, do: 'gasp', face: 'worried' },
  { t: L(3) - .02, do: 'place', set: 'park', at: [-13.4, 10.4], yaw: 140 }, { t: L(3), do: 'idle', face: 'worried', look: [-4, 3.5, 0] }, { t: tFor2, do: 'idle', face: 'sad', look: [-4, 3.5, 0] },
  ...team(zoe, .4, -21.6),
  { t: tZoe2 - .02, do: 'place', set: 'park', at: [.45, -21.9], yaw: 180 }, { t: tZoe2, do: 'reach', face: 'determined' }, { t: tCoach2 + .3, do: 'idle', face: 'grin' },
  { t: tBlew, do: 'gasp', face: 'worried' }, { t: tBooted + .2, do: 'idle', face: 'surprised', look: [6, 6, -17] },
  ...stare(zoe, .6, -21.4)]);
act(B, [...hidden('park', [-4.2, 4.8], 150, L(2)), { t: L(2), do: 'idle', face: 'smile', look: [-1.6, 3, 6] }, { t: tW2, do: 'idle', face: 'grin', look: [0, 7, 0] }, { t: tSmoochy, do: 'laugh', face: 'laugh' },
  { t: L(3) - .02, do: 'idle', hidden: true },
  ...team(B, 2.5, -21.4),
  { t: tZoe2 - .02, do: 'place', set: 'park', at: [2.6, -21.0], yaw: 200 }, { t: tZoe2, do: 'idle', face: 'grin', look: [.5, 4, -24] }, { t: tBlew, do: 'gasp', face: 'worried' },
  { t: tBooted + .2, do: 'idle', face: 'surprised', look: [6, 6, -17] },
  ...stare(B, 2.6, -21.2),
  { t: L(14) - .02, do: 'place', set: 'park', at: [1.4, 7.4], yaw: 0 }, { t: L(14), do: 'reach', face: 'smile' }, { t: T('goodbye', 2), do: 'reach', face: 'grin' }]);
act(leo, [...hidden('park', [-3.4, -21.4], 180, L(5)), ...team(leo, -3.4, -21.4).slice(1),
  { t: tZoe2 - .02, do: 'place', set: 'park', at: [-2.0, -20.8], yaw: 165 }, { t: tZoe2, do: 'idle', face: 'smile', look: [.5, 4, -24] }, { t: tBlew, do: 'gasp', face: 'worried' },
  { t: tBooted + .2, do: 'idle', face: 'surprised', look: [6, 6, -17] }, ...stare(leo, -3.2, -21.2)]);
act(ivy, [...hidden('park', [-1.4, -21.6], 180, L(5)), ...team(ivy, -1.4, -21.6).slice(1),
  { t: tZoe2 - .02, do: 'place', set: 'park', at: [-.6, -20.2], yaw: 175 }, { t: tZoe2, do: 'idle', face: 'grin', look: [.5, 4, -24] }, { t: tBlew, do: 'gasp', face: 'worried' },
  { t: tBooted + .2, do: 'idle', face: 'surprised', look: [6, 6, -17] }, ...stare(ivy, -1.3, -21.4)]);
act(wZoe, [...hidden('park', [0, 0], -18, tZoeLand), { t: tZoeLand, do: 'wave', face: 'grin', lift: 4.15, rise: .45 }, { t: L(3) - .02, do: 'idle', hidden: true }]);
// the coach: L4 walks a wide circle around the fountain; L5 "goodbyes are for babies", whistle, walks off; L6-L7 the dare, the
// whistle, the kick; L9 his kick, his coin; L12 red as a tomato; L13 smiles and waves, his kitten on his shoulder
const ring = [[-11, 3.2], [-9.4, -4.6], [-4.6, -9.6], [2.6, -10.6], [8.6, -7.4], [11.2, -1], [11.6, 6], [16, 9]];
act(coach, [...hidden('park', [-14.5, 4], 100, L(4)), { t: L(4), do: 'walk', path: ring, speed: 12.5, face: 'determined' },
  { t: tCoach1 - .02, do: 'place', set: 'park', at: [11.4, 3.6], yaw: 225 }, { t: tCoach1, do: 'idle', face: 'determined' },
  { t: L(5) - .02, do: 'place', set: 'park', at: C, yaw: 0 }, { t: L(5), do: 'talk', face: 'determined' }, { t: tWhistle1 - .3, do: 'idle', face: 'determined' },
  { t: tWalks, do: 'walk', path: [[-6, -31], [-16, -36]], speed: 6.5, face: 'determined' },
  { t: L(6) - .02, do: 'place', set: 'park', at: C, yaw: 0 }, { t: L(6), do: 'idle', face: 'determined', look: [0, 3, -29] },
  { t: tZoe2, do: 'idle', face: 'determined', look: [.45, 3.5, -21.9] }, { t: tCoach2 + .2, do: 'idle', face: 'determined', look: [1.3, 0, -23.6] },
  { t: tBlew - .25, do: 'idle', face: 'determined' }, { t: tWhistle2 + .45, do: 'idle', face: 'determined', yaw: 35 },
  { t: T('kick') - .1, do: 'gasp', face: 'worried', look: [0, 6, 0], yaw: 20 }, { t: L(10), do: 'idle', face: 'worried', look: [0, 8, 0], yaw: 10 },
  { t: L(12) - .02, do: 'place', set: 'park', at: C, yaw: 0 }, { t: L(12), do: 'idle', face: 'worried', look: [0, 6, 0] }, { t: tCoach3, do: 'idle', face: 'worried' },
  { t: tSmiled, do: 'idle', face: 'smile' }, { t: tWaved, do: 'wave', face: 'laugh' }]);
act(wCoach, [...hidden('park', [0, 0], -14, tSang - .35), { t: tSang - .35, do: 'hug', face: 'smile', lift: 4.15, rise: .5 }, { t: L(11) - .02, do: 'idle', hidden: true }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, cam, o = {}) => shot({ t: time, set: 'park', look: 'day', cam, each: tick, ...o });
// L0 hook: a see-through water copy of gran rises from the fountain and waves; gran waves back; the GOODBYE FOUNTAIN sign
S(0, { pos: [-3.2, 6.6, 15.5], look: [0, 6.6, 0], pos2: [-2.8, 6.5, 14.2], fov: 44 }, { ext: 22, tag: 'hook: a water copy of gran waves from the fountain' });
S(tGives, { fit: ['gran', 'wGran'], yaw: 30, height: 1.5, fov: 46, move: 'push' }, { ext: 30, tag: 'gran waves back at her water copy' });
// L1 Max tosses a coin; boom: the jet, his water copy, "BYE, GRANDPA!"; the whole park looks
S(L(1), { fit: ['max', splashes[0].ring], yaw: 95, height: 2.2, fov: 44, move: 'push' }, { ext: 22, tag: 'Max tosses a coin in' });
S(tBoom - .08, { pos: [-4.2, 6.8, 17], look: [.4, 7.8, 0], fov: 48 }, { ext: 26, tag: 'boom: water Max waves, BYE GRANDPA' });
S(tLoud, { pos: [0, 7.4, 25], look: [0, 6.6, 0], pos2: [0, 7.3, 23.5], fov: 50 }, { ext: 34, tag: 'the whole park turns to look' });
S(tWhole, { on: 'gran', at: 'chest', size: 'medium', side: -20, move: 'push', amt: .08, height: .8 }, { tag: 'gran gasps' });
// L2 Zoe tries it; her water copy blows kisses: "BYE, MOMMY! SMOOCHY SMOOCH!"; Zoe gasps, the park laughs
S(L(2), { pos: [4.6, 4.0, 1.4], look: [-2.4, 2.8, 5.6], pos2: [4.3, 3.9, 1.7], fov: 54 }, { ext: 24, tag: 'Zoe tosses a coin, B beside her' });
S(tW2 - .12, { pos: [-4.2, 7.0, 17], look: [.4, 8.0, 0], fov: 48 }, { ext: 26, tag: 'water Zoe: BYE MOMMY SMOOCHY SMOOCH' });
S(tSmoochy, { pos: [-.6, 4.0, 1.2], look: [-1.6, 3.4, 8], fov: 46 }, { ext: 26, tag: 'Zoe gasps, the park laughs behind her' });
// L3 she hides behind a tree: day, then night (a week)
S(L(3), { pos: [-8.4, 4.0, 4.0], look: [-12.4, 3.0, 10.2], pos2: [-8.7, 3.9, 4.5], fov: 46 }, { ext: 24, tag: 'Zoe hides behind the big tree' });
S(tFor2, { pos: [-8.4, 4.0, 4.0], look: [-12.4, 3.0, 10.2], pos2: [-8.7, 3.9, 4.5], fov: 46 }, { ext: 24, look: 'night', lights: [{ at: [-8, 9, 11], i: 26, r: 18, color: '#ffe0a0' }], tag: 'still there at night' });
// L4 the coach walks a wide circle around the fountain; Coach Bruno
S(L(4), { pos: [0, 38, 17], look: [0, 0, -1.5], fov: 46 }, { ext: 34, tag: 'the coach walks a wide circle around the fountain' });
S(tCoach1, { on: 'coach', at: 'chest', size: 'medium', side: 10, move: 'push', amt: .08 }, { tag: 'Coach Bruno' });
// L5 practice: "goodbyes are for babies"; the whistle; he walks off
S(L(5), { fit: ['coach', 'leo', 'ivy', 'zoe', 'B'], yaw: 68, height: 3, fov: 44, move: 'push' }, { ext: 26, tag: 'the coach lectures the team' });
S(tHe2, { fit: ['coach'], yaw: -75, height: .8, fov: 40, move: 'push' }, { tag: 'he blows his whistle' });
S(tWalks, { pos: [10, 13, -12], look: [-5, 1.5, -32], fov: 50 }, { ext: 30, tag: 'he walks off' });
// L6 at practice: the drill; Zoe dares him with a coin
S(L(6), { pos: [16, 6.5, -20], look: [0, 2.6, -28], fov: 48 }, { ext: 30, tag: 'practice: kids run the drill' });
S(tZoe2, { fit: ['zoe', 'coach'], yaw: 90, height: 1.2, fov: 44, move: 'push' }, { ext: 26, tag: 'Zoe dares him, a coin in her hand' });
S(tToss2, { on: 'zoe', at: 'head', size: 'medium', side: 75, move: 'push', amt: .08, height: .4 }, { tag: 'Toss a coin, Coach!' });
// L7 the whistle; the kick; the coin flies away
S(L(7), { fit: ['coach', 'zoe'], yaw: -95, height: 1.2, fov: 42, move: 'push' }, { tag: 'he blows his whistle' });
S(tBooted - .12, { fit: ['coach', footCoin], yaw: 120, height: .4, fov: 46 }, { ext: 26, tag: 'he boots the coin away' });
S(tAway, { pos: [8.4, 1.4, -28.5], look: [3.6, 9.4, -20.8], fov: 54 }, { ext: 30, tag: 'the coin high in the sky' });
// L8 the bench, the fence, the fountain
S(L(8), { pos: [11.6, 3.4, -22.2], look: [5.8, 2.0, -17.4], fov: 46 }, { ext: 26, tag: 'the coin bounces off the bench' });
S(tFlew, { pos: [3.4, 1.8, -8.2], look: [4.8, 5.2, -14.4], pos2: [3.0, 1.4, -5.4], look2: [4.0, 7.6, -12.4], fov: 56 }, { ext: 30, tag: 'the coin flies over the fence' });
S(tPlopped - .35, { pos: [5.8, 5.0, 8.8], look: [1.3, 1.8, -1.2], pos2: [5.2, 4.7, 7.8], fov: 44 }, { ext: 26, tag: 'plop: into the fountain' });
// L9 his kick, his coin
S(L(9), { on: 'coach', at: 'head', size: 'close', side: 5, move: 'push', amt: .08 }, { tag: 'the coach: uh-oh' });
// L10 the water shoots up; water coach hugs a water kitten: "BYE BYE, MR. FLUFFLES! DADDY LOVES YOU!"
S(L(10), { pos: [0, 2.2, 17], look: [0, 9, 0], fov: 56 }, { ext: 30, tag: 'the water shoots up' });
S(tSang, { pos: [-4.6, 8.6, 20], look: [.4, 9.6, 0], fov: 48 }, { ext: 30, tag: 'water coach: BYE BYE MR FLUFFLES' });
// L11 Mister Fluffles pops out of the sports bag
S(L(11), { pos: [8.8, 3.4, -22.4], look: [7.7, 2.6, -17.8], pos2: [8.6, 3.3, -21.8], fov: 40 }, { ext: 22, tag: 'Mister Fluffles in the bag' });
// L12 the team stares; the coach turns red
S(L(12), { pos: [-6.5, 6.4, -30.5], look: [-.2, 3.4, -21.8], fov: 46 }, { ext: 30, tag: 'the whole team stares' });
S(tCoach3, { on: 'coach', at: 'head', size: 'close', side: 0, move: 'push', amt: .08 }, { tag: 'red as a tomato' });
// L13 he smiles and waves, the kitten on his shoulder; the team waves back
S(L(13), { on: 'coach', at: 'chest', size: 'medium', zoom: 1.4, side: 70, move: 'push', amt: .06 }, { tag: 'he smiles and waves' });
S(tBye4, { fit: ['coach', 'zoe', 'B', 'leo', 'ivy'], yaw: 80, height: 1, fov: 46, move: 'push' }, { ext: 30, tag: 'Bye, team! everyone waves' });
// L14 the question: B holds out a coin, the fountain behind him
S(L(14), { on: 'B', at: 'chest', size: 'full', zoom: 1.25, side: 0, move: 'push', amt: .06, height: .8, lookY: 1.4 }, { ext: 26, tag: 'B holds out a coin and asks' });
