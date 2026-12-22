// pet-storm: "In this town, every time you get a new pet, a storm cloud follows you home."
// An original BloxTown twist story (owner format 2026-12-20: hook, setup, development, twist, ending). Hero: B (yellow top).
// Topic: inspired by a ChatGPT suggestion (topics.yml ask run 50930319359, "every new pet brings a storm"); story, twist
// and every model here are written in this file. Approved v2 look (owner 2026-12-22): bright day, contact shadows,
// every line acted in frame, signs shown whole (cam.fit + the engine's sign check). Faces stay closed-mouthed.
const { THREE, at, lineStart, place, sets, street, room, person, act, door, shot, flash, box, cyl, sph, plastic, move, sign, clamp, lerp, easeIO, DEG } = window.BT;

const T = (w, n = 1) => at(w, n);
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;   // a little overshoot: a cloud pops in

// ------------------------------------------------------------ props: storm clouds, dogs, cats, an umbrella
const clouds = [], dogs = [];
const dropM = new THREE.MeshStandardMaterial({ color: '#d8ecff', transparent: true, opacity: .85, roughness: .2, emissive: '#7fb4e8', emissiveIntensity: .25 });
const boltM = new THREE.MeshBasicMaterial({ color: '#fff27a' });
// cloud(parent, x, y, z, size, { color, drops, keys: [[t, scale, ease s (0 = cut)]], speed }): rain falls from it to the ground
// (y = its height above the parent's ground), the cloud pops in and out by its scale keys
function cloud(parent, x, y, z, size, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const m = plastic(o.color || '#8e96a8', { rough: .95 });
  for (const [cx, cy, cz, r] of [[0, 0, 0, 1], [-1.15, -.2, .1, .78], [1.15, -.15, -.1, .8], [-.55, .45, -.2, .74], [.6, .42, .15, .72], [0, -.22, .62, .72], [0, -.18, -.62, .72], [-1.8, -.35, 0, .5], [1.85, -.3, 0, .52]])
    sph(g, m, cx * size, cy * size, cz * size, r * size, { cast: false });
  const drops = [];
  for (let i = 0; i < (o.drops ?? Math.round(36 * size)); i++) { const d = box(g, dropM, (R() - .5) * 3.4 * size, 0, (R() - .5) * 1.8 * size, .09, .9, .09, { cast: false, recv: false }); d.userData.ph = R(); drops.push(d); }
  const c = { g, drops, fall: y, size, keys: o.keys || [[0, 1]], speed: o.speed ?? 18, moved: !!o.moved, bolt: null };
  if (o.bolt) { c.bolt = new THREE.Group(); g.add(c.bolt); [[0, -1.2, .35], [.5, -2.6, -.45], [0, -4, .35]].forEach(([bx, by, rz]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.7, .32), boltM); b.position.set(bx * size * .6, by * size * .6, .4); b.rotation.z = rz; c.bolt.add(b); }); c.bolt.userData.win = o.bolt; }
  clouds.push(c); return c;
}
// a blocky dog (faces +z); u.plan = [[t0, t1, { follow: actor, back, side } | { at: [x, z], yaw, y } | { local: [x, y, z], yaw }]]
function dog(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g); const body = new THREE.Group(); body.scale.setScalar(o.scale ?? 1.2); g.add(body);
  const fur = plastic(o.color || '#9a6a3a'), dark = plastic(o.dark || '#5a3a1e'), lite = plastic(o.light || '#d2a878'), ink = plastic('#1a1a1a');
  box(body, fur, 0, 1.15, 0, 1.0, .8, 1.8);
  if (o.mud !== false) for (const [x, y, z, sx, sy, sz] of [[.51, 1.2, .3, .04, .42, .6], [-.51, 1.05, -.35, .04, .36, .5], [0, 1.56, -.2, .5, .04, .6], [.51, .95, -.5, .04, .25, .3]]) box(body, dark, x, y, z, sx, sy, sz, { cast: false });
  const head = new THREE.Group(); head.position.set(0, 1.55, .95); body.add(head);
  box(head, fur, 0, .22, .1, .9, .85, .85); box(head, lite, 0, -.02, .62, .5, .38, .45); box(head, ink, 0, .12, .86, .18, .14, .06);
  for (const s of [-1, 1]) { box(head, ink, s * .22, .38, .53, .13, .13, .04); box(head, dark, s * .5, .22, .05, .14, .62, .4); }
  const tongue = box(head, plastic('#ff7a8a'), 0, -.26, .8, .22, .07, .34); tongue.visible = false;
  const legs = [[-.3, .6], [.3, .6], [-.3, -.6], [.3, -.6]].map(([x, z]) => { const L = new THREE.Group(); L.position.set(x, .75, z); body.add(L); box(L, fur, 0, -.37, 0, .28, .75, .28); return L; });
  const tail = new THREE.Group(); tail.position.set(0, 1.45, -.88); body.add(tail); box(tail, fur, 0, .3, -.1, .16, .62, .16);
  g.userData = { legs, tail, head, tongue, plan: o.plan || [], walk: o.walk || [], lick: o.lick || [] }; dogs.push(g); return g;
}
function cat(parent, color, x, z, yaw, s = 1.1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw * DEG; g.scale.setScalar(s); parent.add(g);
  const m = plastic(color), ink = plastic('#1a1a1a'), pink = plastic('#ff9aa8');
  box(g, m, 0, .55, 0, .7, .6, 1.1); box(g, m, 0, 1.02, .5, .64, .58, .56);
  for (const sx of [-1, 1]) { box(g, m, sx * .2, 1.38, .5, .18, .2, .14); box(g, ink, sx * .15, 1.08, .79, .1, .12, .03); for (const zz of [-.35, .35]) box(g, m, sx * .2, .14, zz, .2, .28, .2); }
  box(g, pink, 0, .96, .79, .1, .07, .03); const tl = box(g, m, 0, 1.0, -.62, .13, .85, .13); tl.rotation.x = -.35;
  return g;
}
function umbrella(parent, color) {
  const g = new THREE.Group(); parent.add(g);
  cyl(g, plastic('#2a2a2e'), 0, 2.1, 0, .07, 4.4); cyl(g, plastic(color), 0, 4.55, 0, 2.6, 1.0, { r2: .14, seg: 10 }); cyl(g, plastic('#2a2a2e'), 0, 5.15, 0, .08, .4);
  return g;
}

// ------------------------------------------------------------ cast (new faces: none of these people were in earlier videos)
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const mia = person('mia', { skin: 'tan', shirt: '#ff5f9e', shirtStyle: 'hoodie', pants: '#4a7fd0', shoes: '#3fae5a', hair: 'long', hairColor: '#2e1c14', scale: .82 });
const mayor = person('mayor', { skin: 'light', shirt: '#26345f', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#2c3044', shoes: '#1e1e22', hair: 'rim', hairColor: '#d8d8d8', glasses: true });
const kidA = person('kidA', { skin: 'dark', shirt: '#6fd0c8', shirtStyle: 'tee', pants: '#e8a23a', shoes: '#f4f1ea', hair: 'bun', hairColor: '#1e140e', scale: .78 });
const kidB = person('kidB', { skin: 'light', shirt: '#a77be8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3d5f8f', shoes: '#e84a4a', hair: 'curly', hairColor: '#c8642a', scale: .76 });
// the mayor's top hat, and his umbrella (open on a sunny day: he hates getting wet)
{ const hatM = plastic('#1e1e24'); cyl(mayor.head, hatM, 0, .7, 0, .98, .08, { seg: 24 }); cyl(mayor.head, hatM, 0, 1.25, 0, .64, 1.05, { seg: 24 }); cyl(mayor.head, plastic('#c8323a'), 0, .86, 0, .66, .2, { seg: 24 }); }
const umb = umbrella(mayor.waist, '#4a5ad0'); umb.position.set(0, -.3, 1.35);

// ------------------------------------------------------------ sets
place('town');
const [hB, , hM] = street('town', { len: 300, houses: [{ x: 0, side: 1, id: 'B', color: '#bfe0b2', door: '#3d5f8f' }, { x: 26, side: 1, color: '#f2c7c0' }, { x: -28, side: 1, id: 'M', color: '#ece6f4', roof: '#6a3a3a', door: '#6a3a3a' },
  { x: 54, side: 1 }, { x: -56, side: 1, color: '#f4e3b0' }, { x: 14, side: -1 }, { x: -14, side: -1, color: '#cfe0f4' }, { x: 40, side: -1 }], lamps: [-40, 62, { x: 0, side: -1 }],
  trees: [13, -13.5, 39, { x: 27, side: -1 }, { x: -27, side: -1 }] });
const town = sets.town;
const noPets = sign('town', 'NO NEW\nPETS!', -19.5, 3.6, 12.6, 5.4, 3.0, { size: 78 });
const welcome = sign('town', 'PETS\nWELCOME!', -19.5, 3.6, 12.6, 5.4, 3.0, { size: 78, ink: '#2f8a4a', bg: '#f4fff0' });
place('kitchen');
room('kitchen', { wall: '#f6ecd6', floor: '#c9a27a', rug: '#e8b04a', curtain: '#e86a5a' });
const kit = sets.kitchen;
{ const wood = plastic('#c98a4a'); box(kit, wood, 0, 3.0, -1.4, 6.4, .3, 3.6); for (const [x, z] of [[-2.9, -2.9], [2.9, -2.9], [-2.9, .1], [2.9, .1]]) box(kit, wood, x, 1.45, z, .3, 2.9, .3);
  box(kit, plastic('#f4f1ea'), -6.5, 2, -7.6, 7, 4, 2.4); box(kit, plastic('#d8dde4'), -6.5, 4.1, -7.6, 7.2, .2, 2.6); box(kit, plastic('#f4f1ea'), 8.4, 4.2, -7.4, 3, 8.4, 2.6);
  box(kit, plastic('#e8c48a'), 1.8, 3.4, -.8, 1.2, .5, 1.2); }
const bowlGlass = new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: .3, roughness: .05 });
const bowlWater = new THREE.MeshStandardMaterial({ color: '#59b8ff', transparent: true, opacity: .45, roughness: .1 });
sph(kit, bowlGlass, -.6, 4.05, -.6, .95, { cast: false, seg: 28 }); sph(kit, bowlWater, -.6, 3.95, -.6, .78, { cast: false, seg: 28 });
const fish = new THREE.Group(); kit.add(fish); box(fish, plastic('#ff8a1e', { emissive: '#ff6a00', ei: .25 }), 0, 0, 0, .5, .3, .14); box(fish, plastic('#ff8a1e'), -.32, 0, 0, .18, .3, .1);
place('bedroom');
room('bedroom', { wall: '#dbe8f4', floor: '#9a6b45', rug: '#7fb2e8', curtain: '#3d5f8f' });
const bed = sets.bedroom;
box(bed, plastic('#7a4f2e'), -5.2, .6, -3, 4.8, 1.2, 8); box(bed, plastic('#ffffff'), -5.2, 1.45, -3, 4.6, .5, 7.8); box(bed, plastic('#e85a6a'), -5.2, 1.84, -1.4, 4.7, .3, 5.2); box(bed, plastic('#ffffff'), -5.2, 1.95, -6.2, 3.2, .5, 1.4);
const puddle = cyl(bed, new THREE.MeshStandardMaterial({ color: '#6fb8ff', transparent: true, opacity: .7, roughness: .05 }), -1.2, .04, -.8, 2.6, .04, { seg: 32, cast: false });

// ------------------------------------------------------------ timing
const t = Array.from({ length: 15 }, (_, i) => lineStart(i));
const tBoom = T('boom'), tPop = T('popped'), tRain = T('raining', 2), tThat = T('that'), tGrab = T('grabbed'), tLick = T('licked'), tHuge = T('huge'),
  tThunder = T('him', 2), tGone = T('gone'), tPicked = T('picked'), tBan = T('ban'), tGone2 = T('gone', 2), tStorm = T('storm', 2);
flash(tBoom); flash(tThunder); flash(tGone2);

// ------------------------------------------------------------ clouds, pets, props over time
cloud(kidA.root, 0, 8.8, 0, .8, { keys: [[0, 1]] });
cloud(kit, 0, 8.4, -1.2, 1.3, { keys: [[0, 0], [tBoom - .06, 1]] });
cloud(mia.root, 0, 8.8, 0, .85, { keys: [[0, 1]], speed: 12 });
cloud(B.root, 0, 8.6, 0, .9, { keys: [[0, 0], [tPop - .12, 1], [tRain - .15, 2.1], [t[7] - .02, 1, 0], [tGone - .05, 0, .5], [tStorm - .08, .8]] });
const big = cloud(mayor.root, -14, 9.6, 0, 2.4, { color: '#4a5060', drops: 130, speed: 24, keys: [[0, 0], [tHuge - .1, 1, .6]], moved: true, bolt: [[tThunder - .05, tThunder + .3]] });
move(big.g, [[tHuge - .1, -14, 9.6, 0], [tHuge + .05, 0, 9.6, 0]], 1.4);
cloud(kidB.root, 0, 8.8, 0, .7, { keys: [[0, 0], [tGone2 + .15, 1]] });

const [bdx, bdz] = [-2.6, 15.4], [mdx, mdz] = [-2.6, 12.6];   // B on his front path; the mayor in front of him (outside the porch roof)
dog(town, { color: '#f4f1ea', dark: '#d8c8b0', light: '#ffffff', mud: false, scale: .95, plan: [[0, t[1], { follow: kidA, back: 2.4, side: -1.3 }], [t[13] - .02, 99, { at: [-13.6, 8.4], yaw: 200 }]], walk: [[0, t[1]]] });
const muddy = dog(town, { plan: [[t[4] - .02, t[5] + .02, { follow: B, back: 3.2, side: .8 }], [t[5] + .02, t[6], { at: [-4.2, 7.4], yaw: 160 }], [tThat - .02, tGrab - .05, { at: [-4.6, 14.8], yaw: 160 }],
  [t[12] - .02, t[13], { follow: mayor, back: -.6, side: -2.3 }]], walk: [[t[4], t[5] + .3], [t[12], t[13]]] });
dog(bed, { plan: [[0, 99, { at: [-5.6, -2.8], yaw: 50, y: 2.0 }]] });
dog(mayor.waist, { scale: .8, plan: [[tGrab - .05, t[12] - .02, { local: [0, .1, 1.45], yaw: 90 }]], lick: [[tLick - .05, tLick + 1.1]] });
const cats = [['#f0a040', 23.4, 8.0, 230], ['#2a2a2e', 24.6, 7.1, 200], ['#f4f1ea', 26, 6.8, 180], ['#9a9aa6', 27.4, 7.1, 160], ['#e8c48a', 28.6, 8.0, 130]].map(([c, x, z, y]) => cat(town, c, x, z, y));
const kitten = cat(B.waist, '#f0a040', 0, 0, 0, .8); kitten.visible = false;
const kidCat = cat(town, '#2a2a2e', -25.2, 8.4, 170);
move(kidCat, [[tGone2 - .02, -25.2, 0, 8.4]]);
move(kitten, [[0, 0, -.1, 1.45, false], [t[14] - .02, 0, -.1, 1.45]]);
move(umb, [[0, 0, -.3, 1.35], [t[4] - .02, 0, -.3, 1.35, false]]);
move(noPets, [[0, -19.5, 0, 12.6], [tGone2 - .02, 0, -30, 0, false]]);
move(welcome, [[tGone2 - .02, -19.5, 0, 12.6]]);
door(hB, [[0, 0], [T('door') + .2, 70]]);

// every frame: rain, cloud pops, the thunder bolt, dogs (follow, wag, walk, lick), the fish, the puddle
const floorY = (set, x, z) => { let y = 0; for (const f of set.userData.floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) y = Math.max(y, f.y); return y; };
function keyed(keys, tt) {
  let v = 0, from = 0;
  for (const [kt, kv, ke = .35] of keys) { if (kt > tt) break; const u = ke ? clamp((tt - kt) / ke, 0, 1) : 1; v = lerp(from, kv, kv > from ? backOut(u) : easeIO(u)); from = kv; }
  return v;
}
function tick(tt) {
  for (const c of clouds) {
    const s = keyed(c.keys, tt); c.g.scale.setScalar(Math.max(.001, s)); c.g.visible = (c.moved ? c.g.visible : true) && s > .01;
    for (const d of c.drops) { const u = (tt * c.speed / c.fall + d.userData.ph) % 1; d.position.y = -.3 * c.size - u * (c.fall - .3 * c.size); }
    if (c.bolt) c.bolt.visible = c.bolt.userData.win.some(([a, b]) => tt >= a && tt < b);
  }
  for (const d of dogs) {
    const U = d.userData, p = U.plan.find(([a, b]) => tt >= a && tt < b)?.[2];
    d.visible = !!p; if (!p) continue;
    if (p.follow) {
      const r = p.follow.root; if (!r.visible) { d.visible = false; continue; }
      const set = d.parent, yaw = r.rotation.y, x = r.position.x - set.userData.ox - Math.sin(yaw) * p.back + Math.cos(yaw) * p.side, z = r.position.z - set.userData.oz - Math.cos(yaw) * p.back - Math.sin(yaw) * p.side;
      d.position.set(x, floorY(set, x, z), z); d.rotation.y = yaw;
    } else if (p.local) { d.position.set(...p.local); d.rotation.y = (p.yaw || 0) * DEG; }
    else { d.position.set(p.at[0], p.y ?? floorY(d.parent, p.at[0], p.at[1]), p.at[1]); d.rotation.y = p.yaw * DEG; }
    const walking = U.walk.some(([a, b]) => tt >= a && tt < b);
    U.legs.forEach((L, i) => { L.rotation.x = walking ? Math.sin(tt * 15 + (i === 0 || i === 3 ? 0 : Math.PI)) * .6 : 0; });
    U.tail.rotation.set(-.5, 0, Math.sin(tt * 18) * .6);
    const licking = U.lick.some(([a, b]) => tt >= a && tt < b);
    U.tongue.visible = licking; U.head.rotation.x = licking ? -.35 - Math.max(0, Math.sin(tt * 16)) * .3 : 0; U.head.position.z = licking ? 1.05 : .95;
  }
  const a = tt * 2.2; fish.position.set(-.6 + Math.cos(a) * .38, 3.95 + Math.sin(tt * 3) * .1, -.6 + Math.sin(a) * .38); fish.rotation.y = -a;
  const k = clamp((tt - tRain) / 2.2, 0, 1); puddle.scale.set(.02 + k, 1, .02 + k); puddle.visible = k > 0;
}

// ------------------------------------------------------------ action
// L0 hook: a girl walks home with her new puppy; a little rain cloud follows her. L13: her puppy at the new sign
act(kidA, [{ t: 0, do: 'place', set: 'town', at: [46, 8.6], yaw: -90 }, { t: 0, do: 'walk', path: [[30, 8.6]], speed: 4.2, face: 'smile', endYaw: 200 }, { t: t[1] - .02, do: 'place', set: 'town', at: [30, 8.6], yaw: 200, hidden: true },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-15, 9.4], yaw: 200 }, { t: t[13], do: 'idle', face: 'hopeful', look: [-19.5, 4.4, 12.6] },
  { t: tGone2 + .05, do: 'cheer', face: 'laugh' }]);
// L1 the goldfish: boom, rain over the kitchen table
act(kidB, [...hidden('kitchen', [0, -3.6], 0, t[1]), { t: t[1], do: 'idle', face: 'smile', look: [-.6, 4, -.6] }, { t: tBoom + .05, do: 'gasp', face: 'worried', lookUp: 30 },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-24, 9.6], yaw: 160 }, { t: t[13], do: 'idle', face: 'hopeful', look: [-19.5, 4.4, 12.6] },
  { t: tGone2 + .05, do: 'cheer', face: 'laugh' }]);
// L2 Mia, five cats, a raincoat, a drizzle
act(mia, [...hidden('town', [26, 9.6], 180, t[2]), { t: t[2], do: 'wave', face: 'smile' }, { t: T('cats') - .05, do: 'idle', face: 'smile', lookDown: 20 },
  { t: T('raincoat') - .1, do: 'shrug', face: 'smile' }]);
// the mayor: umbrella on a sunny day; points at his sign; knocks; grabs the dog; the dog licks him; he smiles; the storm; the walk
act(mayor, [...hidden('town', [-24.2, 9.4], 170, t[3]), { t: t[3], do: 'hold', face: 'determined' }, { t: T('banned') - .1, do: 'point', face: 'determined', yaw: 56 },
  { t: t[4] - .02, do: 'place', set: 'town', at: [-24.2, 9.4], yaw: 170, hidden: true },
  { t: t[7] - .02, do: 'place', set: 'town', at: [-2.6, 19.2], yaw: 0 }, { t: t[7], do: 'knock', face: 'determined' },
  { t: tThat - .02, do: 'place', set: 'town', at: [mdx, mdz], yaw: 0 }, { t: tThat, do: 'point', face: 'determined' },
  { t: tGrab - .05, do: 'hold', face: 'determined' }, { t: tLick - .05, do: 'hold', face: 'worried' },
  { t: t[9], do: 'hold', face: 'smile' }, { t: T('years') - .05, do: 'hold', face: 'laugh' },
  { t: tHuge, do: 'hold', face: 'smile', lookUp: 18 }, { t: tPicked - .05, do: 'hug', face: 'laugh', yaw: 170 },
  { t: t[12] - .02, do: 'place', set: 'town', at: [-40, 8.4], yaw: 90 }, { t: t[12], do: 'walk', path: [[-22, 8.4]], speed: 4.6, face: 'smile' },
  { t: t[13] - .02, do: 'place', set: 'town', at: [-40, 8.4], yaw: 90, hidden: true }]);
// B: walks home, the dog behind; the cloud pops up; hides him in his room; the rain inside; the mayor at the door; his cloud goes
act(B, [...hidden('town', [-13, 8.6], 90, t[4]), { t: t[4], do: 'walk', path: [[-5, 8.6]], speed: 6, face: 'smile', endYaw: 180 },
  { t: t[5] + .05, do: 'idle', face: 'smile' }, { t: tPop - .05, do: 'idle', face: 'worried', lookUp: 35 },
  { t: t[6] - .02, do: 'place', set: 'bedroom', at: [-1.2, -.8], yaw: -25 }, { t: t[6], do: 'idle', face: 'hopeful', look: [-5.6, 3, -2.8] },
  { t: tRain - .1, do: 'gasp', face: 'worried', lookUp: 35 },
  { t: t[7] - .02, do: 'place', set: 'town', at: [bdx, bdz], yaw: 180, hidden: true }, { t: tThat - .02, do: 'place', set: 'town', at: [bdx, bdz], yaw: 180 },
  { t: tThat, do: 'idle', face: 'worried' }, { t: tHuge, do: 'idle', face: 'hopeful', look: [mdx, 9, mdz] },
  { t: t[11], do: 'idle', face: 'smile', lookUp: 30 }, { t: tPicked, do: 'idle', face: 'smile', look: [mdx, 4, mdz] },
  { t: t[14] - .02, do: 'place', set: 'town', at: [1.2, 9.4], yaw: 180 }, { t: t[14], do: 'hold', face: 'smile' }, { t: tStorm, do: 'hold', face: 'laugh', lookUp: 15 }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, each: tick, ...o });
const inL = [{ at: [0, 9.5, 1], i: 40, r: 22, color: '#fff1dc' }];
// L0 hook: the new puppy, the little cloud, it follows her home
S(0, 'town', { on: 'kidA', at: 'waist', size: 'full', zoom: 1.5, side: -30, move: 'track', lookY: 2.2 }, { ext: 30, tag: 'hook: girl walks her new puppy, a rain cloud above' });
S(T('storm'), 'town', { on: 'kidA', at: 'chest', size: 'full', zoom: 1.25, side: 20, move: 'track', height: .8, lookY: 2.6 }, { tag: 'the storm cloud over her' });
S(T('follows'), 'town', { on: 'kidA', at: 'waist', size: 'full', zoom: 1.7, side: -95, move: 'track', lookY: 2.6 }, { ext: 30, tag: 'the cloud follows her home' });
// L1 a goldfish; boom, rain in the kitchen
S(t[1], 'kitchen', { pos: [2.6, 5.0, 6.8], look: [-.4, 3.8, -1.2], pos2: [2.4, 4.9, 6.0], fov: 48 }, { ext: 22, lights: inL, tag: 'kid with a goldfish bowl' });
S(tBoom, 'kitchen', { pos: [0, 4.4, 7.6], look: [0, 6.0, -1.4], fov: 60 }, { ext: 22, lights: inL, tag: 'boom: rain cloud over the table' });
// L2 Mia, five cats, raincoat
S(t[2], 'town', { on: 'mia', at: 'chest', size: 'full', zoom: 1.4, side: 0, move: 'push', amt: .06, lookY: 2 }, { tag: 'Mia waves' });
S(T('cats'), 'town', { pos: [26, 3.4, .6], look: [26, 2.4, 8.6], pos2: [26, 3.3, 1.4], fov: 54 }, { tag: 'five cats around Mia' });
S(T('raincoat'), 'town', { on: 'mia', at: 'chest', size: 'full', zoom: 1.5, side: -25, move: 'static', lookY: 2.4 }, { tag: 'raincoat in the drizzle' });
// L3 Mayor Grimsby, umbrella on a sunny day; his NO NEW PETS sign, whole in frame
S(t[3], 'town', { on: 'mayor', at: 'chest', size: 'full', zoom: 1.35, side: -30, move: 'push', amt: .06, lookY: 1.6 }, { tag: 'the mayor under his umbrella' });
S(T('banned'), 'town', { fit: [noPets, 'mayor'], yaw: 200, height: .8, fov: 46, move: 'push' }, { tag: 'the mayor points at NO NEW PETS' });
// L4 the muddy dog follows B home
S(t[4], 'town', { on: 'B', at: 'waist', size: 'full', zoom: 1.25, side: 55, move: 'track' }, { tag: 'B walks home, the dog behind' });
S(T('dog'), 'town', { on: 'B', at: 'feet', size: 'full', zoom: 1.3, side: 125, move: 'track', height: -.2 }, { tag: 'the muddy dog trots after him' });
// L5 the tiny cloud pops up over B
S(t[5], 'town', { on: 'B', at: 'chest', size: 'full', zoom: 1.5, side: 0, move: 'static', lookY: 2.2 }, { tag: 'B stops, the dog beside him' });
S(tPop, 'town', { on: 'B', at: 'head', size: 'medium', zoom: 1.3, side: 15, move: 'static', height: 1.2, lookY: 2.2 }, { tag: 'the cloud pops up over B' });
// L6 hidden in his room; the room rains
S(t[6], 'bedroom', { pos: [3.8, 5.4, 7.2], look: [-2.8, 3.2, -2.2], pos2: [3.4, 5.3, 6.4], fov: 52 }, { ext: 22, lights: inL, tag: 'B hides the dog on his bed' });
S(tRain, 'bedroom', { pos: [3.2, 4.4, 7.8], look: [-1.8, 5.0, -1.6], fov: 62 }, { ext: 22, lights: inL, tag: 'his room rains, a puddle grows' });
// L7 the mayor knocks; on the path: "That dog goes to the pound!"
S(t[7], 'town', { pos: [4.6, 4.4, 12.4], look: [-2.6, 4.2, 19.6], pos2: [4.2, 4.3, 13.2], fov: 46 }, { tag: 'the mayor knocks on the door' });
S(tThat, 'town', { fit: ['mayor', 'B'], yaw: 78, height: .6, fov: 46, move: 'push' }, { tag: 'the mayor points at the dog' });
// L8 he grabs the dog; it licks his face
S(tGrab, 'town', { on: 'mayor', at: 'chest', size: 'medium', zoom: 1.2, side: 55, move: 'push', amt: .06 }, { tag: 'the mayor grabs the dog' });
S(tLick, 'town', { on: 'mayor', at: 'head', size: 'medium', side: 40, move: 'push', amt: .08, height: -.2 }, { tag: 'the dog licks his face' });
// L9 his first smile in years
S(t[9], 'town', { on: 'mayor', at: 'head', size: 'medium', side: 15, move: 'push', amt: .1 }, { tag: 'the mayor smiles' });
// L10 the huge black cloud rolls over him; thunder
S(tHuge, 'town', { pos: [8.4, 2.4, 5.2], look: [-1.8, 7.6, 13.6], fov: 58 }, { ext: 34, tag: 'a huge cloud rolls over the mayor' });
// L11 B's little cloud is gone; the dog picked the mayor
S(t[11], 'town', { on: 'B', at: 'head', size: 'medium', zoom: 1.3, side: -70, move: 'static', height: 1.4, lookY: 2 }, { tag: "B's cloud shrinks away" });
S(tPicked, 'town', { on: 'mayor', at: 'chest', size: 'full', zoom: 1.5, side: 20, move: 'push', amt: .05, lookY: 2.4 }, { ext: 30, tag: 'the mayor hugs the dog in the rain' });
// L12 every morning: the mayor walks his dog under his own storm
S(t[12], 'town', { on: 'mayor', at: 'waist', size: 'full', zoom: 1.6, side: 70, move: 'track', lookY: 2.8 }, { ext: 34, look: 'morning', tag: 'the morning walk in the rain' });
S(T('soaking'), 'town', { on: 'mayor', at: 'chest', size: 'medium', zoom: 1.4, side: 25, move: 'track', lookY: 1.6 }, { ext: 34, look: 'morning', tag: 'soaking wet and smiling' });
// L13 the pet ban: the sign, then the new sign, kids cheer with pets
S(t[13], 'town', { fit: [noPets, 'kidA', 'kidB'], yaw: 190, height: .6, fov: 46, move: 'push' }, { tag: 'kids at the NO NEW PETS sign' });
S(tGone2, 'town', { fit: [welcome, 'kidA', 'kidB'], yaw: 190, height: .6, fov: 46, move: 'pull' }, { tag: 'PETS WELCOME, the kids cheer' });
// L14 the question: B with a kitten, a little cloud pops over him
S(t[14], 'town', { on: 'B', at: 'chest', size: 'full', zoom: 1.3, side: 0, move: 'push', amt: .06, height: .6, lookY: 2.2 }, { tag: 'B asks the viewer, holding a kitten' });

