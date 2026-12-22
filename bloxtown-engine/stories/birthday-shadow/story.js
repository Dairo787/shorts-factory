// birthday-shadow: "In this town, every birthday gives you one extra shadow."
// An original BloxTown twist story (owner format 2026-12-20: hook, setup, development, twist, ending). Hero: B = Leo (yellow top).
// Topic: a ChatGPT suggestion (topics.yml ask=roblox-in-this-town:3, run 51002892810); the story, the twist and every model
// here are written in this file. Approved v2 look (owner 2026-12-22): bright day, contact shadows, every line acted in frame,
// signs shown whole (cam.fit + the engine's sign check). Faces stay closed-mouthed (no lip sync to the narrator).
// The rule is SEEN: every extra shadow is a dark avatar-shaped decal on the ground, fanned around its owner's feet like
// stadium shadows (one per birthday); the real sun shadow stays as well. The mayor hides under an umbrella and casts none.
const { THREE, at, lineStart, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, move, sign, tree, fence, canvasTex, clamp, lerp, easeIO, DEG } = window.BT;

const T = (w, n = 1) => at(w, n);
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
let seed = 23; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;   // a little overshoot: a shadow pops out
const t = Array.from({ length: 15 }, (_, i) => lineStart(i));

// ------------------------------------------------------------ the extra shadows
// One shared avatar silhouette (4.4 x 5.6 studs at scale 1, feet at the bottom edge), laid flat on the ground; the mesh's
// origin is at the feet and the body runs along -z, so rotation.y = a points the head along (-sin a, -cos a).
const shTex = canvasTex(176, 224, (g) => {
  const X = (s) => 88 + s * 40, Y = (s) => 222 - s * 40; g.fillStyle = '#000';
  const r = (x0, y0, x1, y1) => g.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1));
  r(-1, 0, -.04, 2.05); r(.04, 0, 1, 2.05); r(-1, 2, 1, 4.05); r(-2, 2.15, -1, 4); r(1, 2.15, 2, 4);
  g.beginPath(); g.roundRect(X(-.64), Y(5.35), 1.28 * 40, 1.25 * 40, 14); g.fill();
});
const shGeo = new THREE.PlaneGeometry(4.4, 5.6); shGeo.translate(0, 2.8, 0); shGeo.rotateX(-Math.PI / 2);
const shMat = new THREE.MeshBasicMaterial({ map: shTex, color: '#000', transparent: true, opacity: .44, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
const SUN = 42;   // the 'day' sun shadow points this way (deg); the extra shadows fan around the rest of the circle
const SH = [];
// shadow(set, who, ang, { len, w, t0, grow, path: [[t, x, z, ang]] }): one extra shadow of actor `who` (null: path only)
function shadow(set, who, ang, o = {}) {
  const m = new THREE.Mesh(shGeo, o.mat || shMat); m.renderOrder = 1; m.visible = false; sets[set].add(m);
  const s = { m, set, who, ang, len: o.len ?? 1.5 + R() * .3, w: o.w ?? 1.1, t0: o.t0 ?? -1, grow: o.grow ?? 0, path: o.path || null };
  SH.push(s); return s;
}
// fan(set, who, n, slots): n shadows spread evenly around the circle (skipping the sun's own); returns the free slot angles
function fan(set, who, n, slots = n, o = {}) {
  const angs = Array.from({ length: slots }, (_, i) => SUN + 360 * (i + 1) / (slots + 1) + (o.turn ?? 0));
  angs.slice(0, n).forEach((a) => shadow(set, who, a, o)); return angs.slice(n);
}
const angLerp = (a, b, u) => { const d = ((b - a + 540) % 360) - 180; return a + d * u; };
function pathAt(P, tt) {
  if (!P || tt < P[0][0] || tt > P[P.length - 1][0]) return null;
  let i = 0; while (i + 1 < P.length && P[i + 1][0] <= tt) i++;
  const a = P[i], b = P[i + 1] || a, u = b === a ? 0 : easeIO((tt - a[0]) / (b[0] - a[0]));
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), angLerp(a[3], b[3], u)];
}
const floorY = (set, x, z) => { let y = 0; for (const f of set.userData.floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) y = Math.max(y, f.y); return y; };
function shadowTick(tt, setName) {
  for (const s of SH) {
    if (s.set !== setName) continue;
    const set = sets[s.set], k = tt < s.t0 ? 0 : s.grow ? backOut(clamp((tt - s.t0) / s.grow, 0, 1)) : 1;
    let x, z, y, a = s.ang, sc = 1;
    const p = pathAt(s.path, tt);
    if (p) { [x, z, a] = p; y = floorY(set, x, z); if (s.who) sc = s.who.L.scale; }
    else { const w = s.who; if (!w || !w.root.visible || !w.blob.visible) { s.m.visible = false; continue; } x = w.root.position.x - set.userData.ox; z = w.root.position.z - set.userData.oz; y = w.blob.position.y - .03; sc = w.L.scale; }
    s.m.visible = k > .01; s.m.position.set(x, y + .04, z); s.m.rotation.y = a * DEG; s.m.scale.set(s.w * sc, 1, Math.max(.01, s.len * sc * k));
  }
}

// ------------------------------------------------------------ props: cakes with candles, balloons, an umbrella, party hats
const flameM = plastic('#ffe27a', { emissive: '#ffb020', ei: 2.2, rough: .3 });
// cake(parent, r, n candles, { color, tiers }) -> { g, flames }; the top of the cake is at y .79 (one tier) above g
function cake(parent, r, n, o = {}) {
  const g = new THREE.Group(); parent.add(g); const flames = new THREE.Group(); g.add(flames);
  let top = 0;
  for (let k = 0; k < (o.tiers || 1); k++) { const rr = r * (1 - k * .28); cyl(g, plastic(o.color || '#f6a5c0'), 0, top + .35, 0, rr, .7, { seg: 32 }); cyl(g, plastic('#fff6ee'), 0, top + .74, 0, rr * 1.03, .1, { seg: 32, cast: false }); top += .79; }
  const rt = r * (1 - ((o.tiers || 1) - 1) * .28), cols = ['#4fb3e8', '#ffd24a', '#7ad06a', '#ff7aa8', '#b88af0'];
  let placed = 0;
  for (let ring = 0; placed < n; ring++) {
    const rad = Math.max(.001, rt * .8 - ring * .32), cap = rad < .05 ? 1 : Math.max(1, Math.floor(2 * Math.PI * rad / .3));
    for (let i = 0; i < cap && placed < n; i++, placed++) {
      const a = i / cap * 2 * Math.PI + ring * .4, x = Math.sin(a) * rad, z = Math.cos(a) * rad;
      cyl(g, plastic(cols[placed % 5]), x, top + .22, z, .055, .45, { seg: 6, cast: false });
      sph(flames, flameM, x, top + .55, z, .085, { seg: 8, cast: false });
      if (n <= 12 || placed % 4 === 0) glow(flames, x, top + .58, z, n <= 12 ? .7 : 1.6, '#ffc24a');
    }
  }
  return { g, flames };
}
// balloons: a knot (the group's origin) and strings up to the balloons; the knot is moved every frame
function balloons(parent, n = 7) {
  const g = new THREE.Group(); parent.add(g);
  const cols = ['#ff4a5a', '#4fb3e8', '#ffd24a', '#7ad06a', '#ff7ad0', '#ff9a3a', '#b88af0'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI, rr = i ? 1.1 : 0, p = new THREE.Vector3(Math.sin(a) * rr, 4.2 + (i % 3) * .55, Math.cos(a) * rr);
    sph(g, plastic(cols[i % cols.length], { rough: .25 }), p.x, p.y, p.z, .78, { s: [1, 1.18, 1], seg: 18 });
    const len = p.length() - .9, st = cyl(g, plastic('#f4f1ea'), 0, 0, 0, .025, len, { seg: 4, cast: false });
    st.position.copy(p.clone().normalize().multiplyScalar(len / 2)); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize());
  }
  return g;
}
function umbrella(parent) {
  const g = new THREE.Group(); parent.add(g); const ink = plastic('#1b1b20', { rough: .5 });
  cyl(g, ink, 0, 2.3, 0, .08, 4.8, { seg: 8 }); cyl(g, plastic('#1b1b20', { rough: .6 }), 0, 4.75, 0, 3.4, 1.2, { r2: .16, seg: 12 });
  cyl(g, ink, 0, 5.5, 0, .09, .5, { seg: 6 }); box(g, plastic('#c8a040'), 0, .1, 0, .22, .4, .22);
  return g;
}
function partyHat(a, color, t0, t1) {
  const h = cyl(a.head, plastic(color, { map: canvasTex(64, 64, (c, w, hh) => { c.fillStyle = color; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(8 + i * 13, 14 + (i % 2) * 24, 4, 0, 7); c.fill(); } }) }), 0, 1.16, .05, .46, 1.05, { r2: .02, seg: 16 });
  sph(h, plastic('#ffffff'), 0, .55, 0, .14, { seg: 8 });
  move(h, [[t0, 0, 1.16, .05], ...(t1 ? [[t1, 0, 1.16, .05, false]] : [])], .001);
  return h;
}

// ------------------------------------------------------------ cast (new faces: none of these people were in earlier videos)
const B = person('B', { skin: 'brown', shirt: '#f2c230', shirtStyle: 'tee', pants: '#2f6f5a', shoes: '#f4f1ea', hair: 'curly', hairColor: '#1e140e', scale: .82 });
const me = person('me', { skin: 'light', shirt: '#4fb3e8', shirtStyle: 'hoodie', pants: '#7a4fb8', shoes: '#ff7a8a', hair: 'long', hairColor: '#c8642a', scale: .8 });
const kidA = person('kidA', { skin: 'tan', shirt: '#ff8a3d', shirtStyle: 'stripes', shirt2: '#fff4e0', pants: '#3d5f8f', shoes: '#2a2a2e', hair: 'short', hairColor: '#3b2a20', scale: .78 });
const kidC = person('kidC', { skin: 'warm', shirt: '#6fd06a', shirtStyle: 'tee', pants: '#e8e0cc', shoes: '#3d5f8f', hair: 'swoop', hairColor: '#e8c070', scale: .76 });
const girl = person('girl', { skin: 'dark', shirt: '#ff5f9e', shirtStyle: 'dress', pants: '#ff5f9e', shoes: '#ffffff', hair: 'bun', hairColor: '#1e140e', scale: .66 });
const mayor = person('mayor', { skin: 'tan', shirt: '#5a2a6a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2c2438', shoes: '#1e1e22', hair: 'swoop', hairColor: '#141414', glasses: true });
{ const m = plastic('#e8c04a'); box(mayor.waist, m, 0, 1.25, .53, .7, .28, .06, { cast: false }); }   // a gold bow tie

// ------------------------------------------------------------ sets
place('park');
const park = sets.park;
for (const [x, z, s] of [[-30, 30, 1.3], [-20, 42, 1.1], [14, 40, 1.4], [32, 28, 1.2], [-40, 8, 1.3], [44, 6, 1.1], [-34, -22, 1.2], [40, -26, 1.3], [-8, 46, 1.2], [26, 46, 1]]) tree('park', x, z, s);
place('town');
street('town', { len: 320, houses: [{ x: -34, side: 1, color: '#c9b6e4' }, { x: -6, side: 1, color: '#a9d3e8', door: '#3d5f8f' }, { x: 74, side: 1, color: '#f3d98b' }, { x: 100, side: 1 },
  { x: 8, side: -1, color: '#f2b8b0' }, { x: 36, side: -1, color: '#bfe0b2' }, { x: 64, side: -1 }], lamps: [-20, 60, { x: 20, side: -1 }], trees: [{ x: 10, z: 14 }, { x: 86, z: 14 }] });
const town = sets.town;
// the backyard (x 28..58, z 15..34): a picket fence with a gate at x 41..45, a hedge, a party table, a chair with the balloons
fence('town', 28, 41, 15); fence('town', 45, 58, 15);
{ const w = plastic('#f4f1ea'); for (const x of [28, 58]) { box(town, w, x, 1.3, 24.5, .2, .3, 19); box(town, w, x, .6, 24.5, .2, .3, 19); for (let z = 15; z <= 34; z += .9) box(town, w, x, 1.0, z, .15, 2.0, .45, { cast: false }); }
  for (const x of [41, 45]) box(town, w, x, 1.4, 15, .5, 2.8, .5);
  for (let x = 28; x <= 58; x += 2.2) sph(town, plastic('#3f8a3a', { rough: .9 }), x, 1.2, 35.2, 1.7, { s: [1, .9, 1], seg: 10 });
  const wood = plastic('#c98a4a'), cloth = plastic('#ffffff', { map: canvasTex(128, 128, (c, ww, hh) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#ff8aa8'; c.fillRect(i * 16, j * 16, 16, 16); } }) });
  box(town, cloth, 51, 2.3, 28.5, 7, .2, 3.2); for (const [x, z] of [[48, 27.3], [54, 27.3], [48, 29.7], [54, 29.7]]) box(town, wood, x, 1.1, z, .3, 2.2, .3);
  for (const [x, c] of [[49, '#4fb3e8'], [51.2, '#ffd24a'], [53.2, '#b88af0']]) { box(town, plastic(c), x, 2.95, 28.6, 1.3, 1.1, 1.3); box(town, plastic('#ff4a5a'), x, 2.95, 28.6, 1.36, 1.14, .25, { cast: false }); }
  box(town, wood, 37.6, 1.2, 26, 1.8, .25, 1.8); for (const [x, z] of [[36.9, 25.3], [38.3, 25.3], [36.9, 26.7], [38.3, 26.7]]) box(town, wood, x, .6, z, .2, 1.2, .2); box(town, wood, 37.6, 2.2, 26.8, 1.8, 2, .25); }

// signs: the mayor's lawn signs on the grass strip in front of the yard (shown only in their own lines)
const SX = [15.5, 24.5], SZ = 12.9;
const age25 = sign('town', 'MAYOR VANCE\nAGE 25', SX[0], 3.0, SZ, 5.6, 3.0, { size: 64, ink: '#3d2a6a', bg: '#f4f0ff' });
const banSign = sign('town', 'NO BIRTHDAY\nPARTIES!', SX[1], 3.0, SZ, 5.6, 3.0, { size: 64 });
const age100 = sign('town', 'MAYOR VANCE\nAGE 100', SX[0], 3.0, SZ, 5.6, 3.0, { size: 64, ink: '#3d2a6a', bg: '#f4f0ff' });
// each sign stands only in the shot that is about it (the close-ups next to it would cut it)
move(age25, [[t[4], SX[0], 0, SZ], [T('umbrella') - .25, SX[0], 0, SZ, false]], .001);
move(banSign, [[t[5], SX[1], 0, SZ], [T('too') - .1, SX[1], 0, SZ, false]], .001);
move(age100, [[T('hundred', 2) - .04, SX[0], 0, SZ], [t[13] - .02, SX[0], 0, SZ, false]], .001);

// ------------------------------------------------------------ timing
const tBoom = T('boom'), tPop = tBoom + .12, tBlew = T('blew'), tOut = tBlew + .2, tNew = tOut + .25, tSlid = T('slid'), tFence = T('fence'),
  tUs = T('us'), tOver = T('over'), tTied = T('tied'), tUmb2 = T('umbrella', 2), tUp = t[10], tSpill = t[11] + .15, tHundred2 = T('hundred', 2);
flash(tBoom); flash(tSpill); flash(tHundred2);

// ------------------------------------------------------------ props over time
const gCake = cake(girl.waist, .72, 6); gCake.g.position.set(0, .2, 1.75);
move(gCake.flames, [[0, 0, 0, 0], [tBoom - .05, 0, 0, 0, false]], .001);
const lCake = cake(B.waist, .78, 10, { color: '#8ad0ff' }); lCake.g.position.set(0, .2, 1.8);
move(lCake.g, [[t[6] - .02, 0, .2, 1.8], [t[13] - .02, 0, .2, 1.8, false]], .001);
move(lCake.flames, [[0, 0, 0, 0], [tOut, 0, 0, 0, false]], .001);
const bigCake = cake(park, 1.8, 100, { tiers: 3, color: '#ffd2e0' }); bigCake.g.position.set(7.5, 2.6, 16);
{ const wood = plastic('#c98a4a'); box(park, plastic('#ffffff'), 7.5, 2.45, 16, 6, .3, 4.4); for (const [x, z] of [[5, 14.3], [10, 14.3], [5, 17.7], [10, 17.7]]) box(park, wood, x, 1.15, z, .3, 2.3, .3); }
const parkBalloons = [[-12, 26], [13, 24], [-14, 8]].map(([x, z]) => { const b = balloons(park, 6); b.position.set(x, 0, z); return b; });
const yardBalloons = balloons(town, 7);
const umb = umbrella(town);
for (const [a, c] of [[B, '#ff4a5a'], [me, '#4fb3e8'], [kidA, '#ffd24a'], [kidC, '#b88af0']]) partyHat(a, c, t[6] - .02);
partyHat(girl, '#7ad06a', 0);
partyHat(mayor, '#ff7a00', t[13] - .02);
const mayorMeshes = []; mayor.root.traverse((o) => { if (o.isMesh) mayorMeshes.push(o); });

// ------------------------------------------------------------ places
const L = [44, 24], MZ = 12.8;   // Leo at the party; the grass strip outside the fence
const M8 = [[40, MZ], [43, 13.8], [43, 19.4]];   // the mayor follows the runaway shadow through the gate
const t8end = Math.max(t[8] + 1.6, tOver - .35);   // he runs in and stops before "This party is over!"
const d8 = (40 - 28) + Math.hypot(3, 1) + 5.6, sp8 = Math.min(13, d8 / (t8end - t[8]));
const ME9 = [40.4, 20.8];

// ------------------------------------------------------------ shadows
// L0 hook: a kid crosses the park, 8 extra shadows. L1: a girl with 5, the 6th pops out when she blows out her candles.
fan('park', kidA, 8); fan('town', kidA, 9);
const gFree = fan('park', girl, 5, 6); shadow('park', girl, gFree[0], { t0: tPop, grow: .4 });
// Leo: 9, the 10th pops out of his party cake, slides under the fence, leads the mayor back in and joins the others
{ const [f] = fan('park', B, 9, 10); shadow('park', B, f, { t0: t[13] - .05 }); }   // ten after the party
const [lFree] = fan('town', B, 9, 10);
const runaway = shadow('town', B, lFree, { mat: new THREE.MeshBasicMaterial({ map: shTex, color: '#000', transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), t0: tNew, grow: .35, len: 1.05, path: (() => {
  const u = (f) => t[8] + f * (t8end - t[8]);
  return [[tSlid - .15, L[0], L[1], lFree], [tSlid + .55, 40.5, 20.2, 42], [tFence + .25, 36.4, 15.6, 40], [t[8] - .05, 36.6, MZ, 90],
    [u(.1), 36.6, MZ, 270], [u(.45), 40.2, MZ, 270], [u(.62), 43, 14.2, 180], [u(.85), 43.4, 20.4, 180], [u(1), L[0], L[1], lFree]]; })() });
fan('town', me, 9); fan('park', me, 9); fan('town', kidC, 10); fan('park', kidC, 10);
// the mayor: none while the umbrella is over him; a hundred pour out when it flies away (and stay, in the park, as shade)
for (let i = 0; i < 100; i++) {
  const a = i * 137.5 % 360, len = 1.5 + R() * 2.2;
  shadow('town', mayor, a, { t0: tSpill + i * .012, grow: .5, len }); shadow('park', mayor, a, { len });
}

// every frame: the shadows, the umbrella in the mayor's hands (then up and away), the balloons, the mayor's own sun shadow
function tick(tt, s) {
  const set = sets[s.set];
  const mr = mayor.root, my = mayor.blob.position.y - .03, ox = town.userData.ox, oz = town.userData.oz;
  const held = (x, z, yaw) => [x - .55 * Math.cos(yaw) + 1.3 * Math.sin(yaw), z + .55 * Math.sin(yaw) + 1.3 * Math.cos(yaw)];   // in his hands, right of his face
  let ux, uy, uz;
  if (tt < tUp) { [ux, uz] = held(mr.position.x - ox, mr.position.z - oz, mr.rotation.y); uy = mr.position.y + 2.3; }
  else { const u = tt - tUp; [ux, uz] = held(mr.position.x - ox, mr.position.z - oz, mr.rotation.y); uy = my + 2.3 + 9 * Math.pow(u, 1.6); ux += 1.2 * u; }
  umb.position.set(ux, uy, uz); umb.rotation.set(0, 0, tt < tUp ? 0 : Math.sin(tt * 3) * .08);
  umb.visible = s.set === 'town' && mr.visible && tt >= t[3] - .05 && tt < t[13];
  for (const m of mayorMeshes) m.castShadow = tt >= tUp;
  // the balloon knot: on the chair, then in my hand, then tied to the top of the umbrella
  const chair = [38.2, 2.4, 25.6], top = [ux, uy + 5.6, uz];
  let k;
  if (tt < t[9]) k = chair;
  else { const r = me.root, sc = me.L.scale, hand = [r.position.x - ox + Math.sin(r.rotation.y) * .5, r.position.y + 3.9 * sc, r.position.z - oz + Math.cos(r.rotation.y) * .5];
    const f = smoothstep(tUmb2 - .5, tUmb2 + .05, tt); k = hand.map((v, i) => lerp(v, top[i], f)); }
  yardBalloons.position.set(...k); yardBalloons.rotation.set(Math.sin(tt * 1.3) * .06, tt * .3, Math.sin(tt * 1.7) * .06);
  yardBalloons.visible = tt >= t[6] - .05 && tt < t[13];
  for (const b of parkBalloons) b.rotation.set(Math.sin(tt * 1.2 + b.position.x) * .05, 0, Math.sin(tt * 1.5 + b.position.z) * .05);
  shadowTick(tt, s.set);
}
const smoothstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------ action
// L0 hook: a kid crosses the park with eight extra shadows; party friend later
act(kidA, [{ t: 0, do: 'place', set: 'park', at: [-13, 4], yaw: 90 }, { t: 0, do: 'walk', path: [[4, 4]], speed: Math.max(3.5, 17 / Math.max(1, t[1] - .2)), face: 'smile', endYaw: 160 },
  { t: t[1] - .02, do: 'place', set: 'park', at: [4, 4], yaw: 160, hidden: true },
  { t: t[3] - .02, do: 'place', set: 'town', at: [24.8, 14.8], yaw: 230 }, { t: t[3], do: 'idle', face: 'smile', look: [20, 6, 13] },
  { t: t[4] - .02, do: 'place', set: 'town', at: [24.8, 14.8], yaw: 230, hidden: true },
  { t: t[6] - .02, do: 'place', set: 'town', at: [47.8, 23.4], yaw: 225 }, { t: t[6], do: 'cheer', face: 'laugh' }, { t: tBlew, do: 'idle', face: 'smile', look: [44, 4, 24] },
  { t: tSlid, do: 'gasp', face: 'surprised', look: [38, 0, 18] }, { t: t[8] + .6, do: 'idle', face: 'worried', look: [43, 4, 17] },
  { t: t[10], do: 'idle', face: 'grin', lookUp: 40 }, { t: t[11], do: 'gasp', face: 'surprised', look: [43, 0, 19] }, { t: t[12], do: 'laugh', face: 'laugh' },
  { t: t[13] - .02, do: 'place', set: 'park', at: [-3.6, 10.6], yaw: 20 }, { t: t[13], do: 'sit', face: 'laugh' }]);
// L1 the birthday girl: her cake, she blows, boom, a new shadow
act(girl, [...hidden('park', [30, -6], 200, t[1]), { t: t[1], do: 'hold', face: 'smile', lookDown: 15 }, { t: tBoom - .35, do: 'hold', face: 'surprised', lookDown: 20 },
  { t: tPop + .05, do: 'hold', face: 'grin' }, { t: T('pops') - .05, do: 'hold', face: 'surprised', look: [26, 0, -10] },
  { t: t[2] - .02, do: 'place', set: 'park', at: [30, -6], yaw: 200, hidden: true }]);
// Leo: walks through the park (9 shadows); by the mayor (L3); his party, the candles, the runaway shadow; the twist; the end
act(B, [...hidden('park', [-12, -10], 90, t[2]), { t: t[2], do: 'walk', path: [[6, -10]], speed: Math.max(3.5, 18 / Math.max(1, t[3] - t[2])), face: 'smile', endYaw: 150 },
  { t: t[3] - .02, do: 'place', set: 'town', at: [15.6, 14.6], yaw: 120 }, { t: t[3], do: 'idle', face: 'smile', look: [20, 6, 13] },
  { t: t[4] - .02, do: 'place', set: 'town', at: [15.6, 14.6], yaw: 120, hidden: true },
  { t: t[6] - .02, do: 'place', set: 'town', at: L, yaw: 180 }, { t: t[6], do: 'hold', face: 'grin' }, { t: tBlew - .1, do: 'hold', face: 'surprised', lookDown: 25 },
  { t: tNew, do: 'hold', face: 'grin' }, { t: tSlid, do: 'hold', face: 'surprised', look: [37, 0, 17] }, { t: t[8] + .6, do: 'hold', face: 'worried', look: [43, 4, 17] },
  { t: t[10], do: 'hold', face: 'grin', lookUp: 40 }, { t: t[11], do: 'hold', face: 'surprised', look: [43, 0, 19] }, { t: t[12], do: 'hold', face: 'laugh' },
  { t: t[13] - .02, do: 'place', set: 'park', at: [3.2, 10.2], yaw: -20 }, { t: t[13], do: 'sit', face: 'laugh' },
  { t: t[14] - .02, do: 'place', set: 'park', at: [-6, -2], yaw: 200 }, { t: t[14], do: 'idle', face: 'smile' }, { t: T('many') - .1, do: 'shrug', face: 'grin' }]);
// me (the narrator): the party; I tie the balloons to the umbrella
act(me, [...hidden('town', [40.6, 23.6], 150, t[6]), { t: t[6], do: 'cheer', face: 'laugh' }, { t: tBlew, do: 'idle', face: 'smile', look: [44, 4, 24] },
  { t: tSlid, do: 'gasp', face: 'surprised', look: [38, 0, 18] }, { t: t[8] + .6, do: 'idle', face: 'worried', look: [43, 4, 17] },
  { t: t[9], do: 'run', path: [[39.6, 22.6], ME9], speed: 9, face: 'determined', endYaw: 95 }, { t: tTied - .05, do: 'reachup', face: 'determined' },
  { t: tUmb2 + .25, do: 'idle', face: 'grin', look: [43, 9, 21] }, { t: t[10], do: 'cheer', face: 'grin' }, { t: t[11], do: 'gasp', face: 'surprised', look: [43, 0, 19] },
  { t: t[12], do: 'laugh', face: 'laugh' },
  { t: t[13] - .02, do: 'place', set: 'park', at: [-.4, 9.4], yaw: 0 }, { t: t[13], do: 'sit', face: 'laugh' }]);
act(kidC, [...hidden('town', [50.2, 21.4], 245, t[6]), { t: t[6], do: 'cheer', face: 'laugh' }, { t: tBlew, do: 'idle', face: 'smile', look: [44, 4, 24] },
  { t: tSlid, do: 'gasp', face: 'surprised', look: [38, 0, 18] }, { t: t[8] + .6, do: 'idle', face: 'worried', look: [43, 4, 17] },
  { t: t[10], do: 'idle', face: 'grin', lookUp: 40 }, { t: t[11], do: 'gasp', face: 'surprised', look: [43, 0, 19] }, { t: t[12], do: 'laugh', face: 'laugh' },
  { t: t[13] - .02, do: 'place', set: 'park', at: [6.4, 11.4], yaw: -40 }, { t: t[13], do: 'sit', face: 'laugh' }]);
// the mayor: under his umbrella by his signs; follows the runaway shadow in; the umbrella flies; a hundred shadows; his party
act(mayor, [...hidden('town', [20, MZ], 180, t[3]), { t: t[3], do: 'hold', face: 'smile' }, { t: T('umbrella') - .1, do: 'hold', face: 'smile', lookUp: 12 },
  { t: t[5], do: 'hold', face: 'determined' },
  { t: t[6] - .02, do: 'place', set: 'town', at: [20, MZ], yaw: 180, hidden: true },
  { t: t[8] - .02, do: 'place', set: 'town', at: [28, MZ], yaw: 90 }, { t: t[8], do: 'run', path: M8, speed: sp8, face: 'determined', endYaw: 0 },
  { t: tOver - .1, do: 'hold', face: 'determined' }, { t: tUp, do: 'reachup', face: 'surprised' }, { t: t[11], do: 'gasp', face: 'worried', look: [43, 0, 24] },
  { t: t[12], do: 'shrug', face: 'worried' }, { t: T('years') - .1, do: 'idle', face: 'sad' },
  { t: t[13] - .02, do: 'place', set: 'park', at: [0, 16], yaw: 180 }, { t: t[13], do: 'cheer', face: 'laugh' }, { t: T('picnic') - .1, do: 'wave', face: 'laugh' }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, each: tick, ext: 34, ...o });
// L0 hook: the kid with eight extra shadows crosses the park
S(0, 'park', { on: 'kidA', at: 'feet', size: 'full', zoom: 2.0, side: -20, height: 13, move: 'track', lookY: 1.2 }, { tag: 'hook: a kid with eight extra shadows' });
S(T('extra'), 'park', { on: 'kidA', at: 'feet', size: 'full', zoom: 1.3, side: 30, height: 6, move: 'track', lookY: 1.6 }, { tag: 'the shadows fan around his feet' });
// L1 the birthday girl blows out her candles: boom, a new shadow
S(t[1], 'park', { on: 'girl', at: 'chest', size: 'medium', zoom: 1.1, side: 10, height: .9, move: 'push', amt: .06 }, { tag: 'girl with her cake, six candles' });
S(tBoom, 'park', { on: 'girl', at: 'feet', size: 'full', zoom: 1.35, side: 20, height: 7.5, move: 'static', lookY: .6 }, { tag: 'boom: a new shadow pops out' });
// L2 Leo crosses the park with nine shadows
S(t[2], 'park', { on: 'B', at: 'chest', size: 'full', zoom: 1.2, side: -35, move: 'track', lookY: .8 }, { tag: 'Leo walks, yellow top' });
S(T('nine', 2), 'park', { on: 'B', at: 'feet', size: 'full', zoom: 1.6, side: 150, height: 11, move: 'track', lookY: 1 }, { tag: 'his nine shadows follow him' });
// L3 the only one with no shadows: the mayor under his umbrella, kids with theirs
S(t[3], 'town', { pos: [20.4, 18, -5], look: [20.4, 1, 14.6], pos2: [20.4, 17.2, -4], fov: 54 }, { tag: 'from above: kids with shadows, the mayor with none' });
S(T('mayor'), 'town', { on: 'mayor', at: 'head', size: 'medium', zoom: 1.3, side: 15, height: -.6, lookY: .5, move: 'push', amt: .06 }, { tag: 'Mayor Vance under his umbrella' });
// L4 "twenty-five" sign; the big black umbrella
S(t[4], 'town', { fit: [age25, 'mayor'], yaw: 192, height: 1.2, fov: 44, move: 'push' }, { tag: 'MAYOR VANCE AGE 25' });
S(T('umbrella') - .25, 'town', { on: 'mayor', at: 'chest', size: 'full', zoom: 1.25, side: 25, height: -2.6, lookY: 2.6, move: 'push', amt: .06 }, { tag: 'the big black umbrella' });
// L5 the ban
S(t[5], 'town', { fit: [banSign, 'mayor'], yaw: 168, height: 1.2, fov: 44, move: 'push' }, { tag: 'NO BIRTHDAY PARTIES' });
S(T('too') - .1, 'town', { on: 'mayor', at: 'head', size: 'medium', zoom: 1.25, side: 20, height: .6, move: 'push', amt: .08 }, { tag: 'Too many shadows!' });
// L6 the secret party in the backyard
S(t[6], 'town', { pos: [43, 15, 2], look: [44, 1.5, 24], pos2: [43, 14, 4], fov: 46 }, { tag: 'the secret party over the fence' });
S(T('backyard'), 'town', { on: 'B', at: 'chest', size: 'full', dist: 8.6, fov: 62, side: 0, height: 2.6, move: 'push', amt: .05, lookY: .4 }, { tag: 'kids cheer, Leo with his cake' });
// L7 Leo blows; his new shadow slides under the fence
S(t[7], 'town', { on: 'B', at: 'head', size: 'medium', zoom: 1.0, side: 0, height: .6, move: 'push', amt: .06, lookY: -.6 }, { tag: 'Leo blows out ten candles' });
S(tSlid, 'town', { pos: [50, 22, 33], look: [39, 0, 17], fov: 50 }, { tag: 'the new shadow slides to the fence' });
// L8 the mayor follows it in: "This party is over!"
S(t[8], 'town', { on: 'mayor', at: 'feet', size: 'full', dist: 17, fov: 50, side: 85, height: 15, lookY: 1, move: 'track' }, { tag: 'the mayor follows the runaway shadow' });
S(tOver - .3, 'town', { on: 'mayor', at: 'head', size: 'medium', side: -50, dist: 6, height: .7, move: 'push', amt: .06 }, { tag: 'This party is over!' });
// L9 I tie the balloons to his umbrella
S(t[9], 'town', { fit: ['me', 'mayor'], yaw: -60, height: 2.4, fov: 46, lookY: 1.4, move: 'track' }, { tag: 'I run over with the balloons' });
S(tUmb2 - .25, 'town', { on: 'mayor', at: 'head', size: 'medium', zoom: 2.0, side: -45, height: -1.5, lookY: 4.2 }, { tag: 'balloons tied to the umbrella' });
// L10 up it went
S(tUp, 'town', { on: 'mayor', at: 'head', size: 'full', zoom: 1.4, side: 20, height: -3, lookY: 5.5, move: 'push', amt: .06 }, { tag: 'the umbrella flies up' });
// L11 a hundred shadows spill across the yard
S(t[11], 'town', { pos: [43, 34, 2], look: [43, 0, 22], fov: 50 }, { tag: 'a hundred shadows spill out' });
// L12 he was a hundred
S(t[12], 'town', { on: 'mayor', at: 'feet', size: 'full', zoom: 2.2, side: -10, height: 17, lookY: 1, move: 'push', amt: .05 }, { tag: 'the mayor in his pool of shadows' });
S(tHundred2, 'town', { fit: [age100], yaw: 180, height: .8, fov: 40, margin: .45, lookY: -2.4, move: 'push' }, { tag: 'MAYOR VANCE AGE 100' });
// L13 his party in the park: a hundred candles; we picnic in his shade
S(t[13], 'park', { pos: [2, 18, -10], look: [2, 1.5, 14], pos2: [2, 17, -8], fov: 48 }, { tag: 'the biggest birthday party, 100 candles' });
S(T('picnic'), 'park', { pos: [-2, 9, -2], look: [1, 1.4, 11], fov: 46, pos2: [-1.6, 8.6, -1] }, { tag: 'we picnic in his shade' });
// L14 the question
S(t[14], 'park', { on: 'B', at: 'chest', size: 'full', zoom: 1.4, side: 0, height: 3.5, move: 'push', amt: .07, lookY: .2 }, { tag: 'Leo asks the viewer' });
