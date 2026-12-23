// stranger-alarm: "In this town, the school fire alarm only rings for strangers."
// An original BloxTown twist story (owner format 2026-12-20: hook, setup, development, twist, ending). Hero: B (yellow top).
// Topic: inspired by a ChatGPT suggestion (topics.yml ask=roblox-in-this-town:3, run 51002892810, "the fire alarm only rings
// for strangers"); story, twist and every model here are written in this file. Approved v2 look (owner 2026-12-22): bright
// day, contact shadows, every line acted in frame, signs shown whole (cam.fit + the engine's sign check). Faces stay
// closed-mouthed. The rule is SEEN: a red bell over the school door shakes, its red light pulses and sound rings spread.
// Fair-play twist: the principal steps into the doorway in the same shot as Mom; the bell was ringing for him.
// Ending (owner 2026-12-23: one more payoff after the twist): on Monday he walks out to meet everyone, every bell along the
// school goes off as he passes, and his own office camera screen calls him UNKNOWN PERSON.
const { THREE, at, lineStart, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, pool, plastic, canvasTex, noiseTex, sign, car, tree, clamp, DEG } = window.BT;

const T = (w, n = 1) => at(w, n);
const PI = Math.PI;
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
const t = Array.from({ length: 15 }, (_, i) => lineStart(i));

// ------------------------------------------------------------ cast (new faces: none of these people were in earlier videos)
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const leo = person('leo', { skin: 'dark', shirt: '#3fae5a', shirtStyle: 'hoodie', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'cap', hairColor: '#2f6fd8', scale: .82 });
const mom = person('mom', { skin: '#c68a5e', shirt: '#2fb5a8', shirtStyle: 'dress', pants: '#2fb5a8', shoes: '#e86a5a', hair: 'long', hairColor: '#3a2418', scale: .97 });
const hart = person('hart', { skin: 'brown', shirt: '#7a2a3a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#3a3a44', shoes: '#1e1e22', hair: 'short', hairColor: '#9a9a9a', glasses: true });
const pizza = person('pizza', { skin: 'light', shirt: '#d8343a', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'cap', hairColor: '#d8343a', prop: 'pizza' });
const visitor = person('visitor', { skin: 'warm', shirt: '#f08a3a', shirtStyle: 'stripes', shirt2: '#ffe08a', pants: '#e8d8b0', shoes: '#6b4a2a', hair: 'curly', hairColor: '#e8e8e8', glasses: true, prop: 'suitcase' });
const kidA = person('kidA', { skin: 'light', shirt: '#b07ad8', shirtStyle: 'tee', pants: '#4a7fd0', shoes: '#f4f1ea', hair: 'bun', hairColor: '#e8c070', scale: .76 });
const kidB = person('kidB', { skin: 'brown', shirt: '#5ab0e8', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#3a3a44', shoes: '#e84a4a', hair: 'short', hairColor: '#1e140e', scale: .78 });
// school backpacks (everyday sign of "school"); the principal's red tie
for (const [a, c] of [[B, '#e84a4a'], [leo, '#f0a020'], [kidA, '#3fae5a'], [kidB, '#ff7eb6']]) { box(a.waist, plastic(c), 0, .75, -.78, 1.5, 1.35, .55); box(a.waist, plastic('#2a2a2e'), 0, .5, -1.07, 1.0, .5, .08, { cast: false }); }
box(hart.waist, plastic('#c8323a'), 0, .72, .52, .32, 1.05, .05, { cast: false });

// ------------------------------------------------------------ set: the school (facade z -20, door at x 0), the street in front
place('school');
street('school', { len: 300, houses: [{ x: -36, side: 1 }, { x: -12, side: 1, color: '#cfe0f4' }, { x: 12, side: 1 }, { x: 36, side: 1, color: '#f4e3b0' }], lamps: [-20, 24], trees: [{ x: -30, side: 1 }, { x: 24, side: 1 }] });
const sc = sets.school;
const brick = plastic('#c8603f', { map: noiseTex('#ffffff', 61, [3, 3], 0), rough: .8 }), trim = plastic('#f7f4ee'), cream = plastic('#efe4cc', { rough: .85 });
// main block behind, then the facade around the door (0..7.5 high) and the office window (x -13..-7, y 2.6..7.4)
box(sc, brick, 0, 7, -29.75, 48, 14, 8.5);
const FZ = -20.25;
for (const [x0, x1, y0, y1] of [[-24, -13, 0, 14], [-13, -7, 0, 2.6], [-13, -7, 7.4, 14], [-7, -2.5, 0, 14], [-2.5, 2.5, 7.5, 14], [2.5, 24, 0, 14]])
  box(sc, brick, (x0 + x1) / 2, (y0 + y1) / 2, FZ, x1 - x0, y1 - y0, .5);
for (const x of [-23.75, 23.75]) box(sc, brick, x, 7, -23, .5, 14, 5);
box(sc, trim, 0, 14.3, -27.2, 49.2, .6, 15.6);   // roof edge
box(sc, trim, 0, 7.2, -19.92, 50, .3, .2, { cast: false });   // a white band between the floors
// windows (painted glass, away from the bell)
const glassM = plastic('#5f86b8', { rough: .2 });
for (const [x, y] of [[-19, 4.6], [9, 4.6], [15, 4.6], [20.5, 4.6], [-19, 10.8], [-10, 10.8], [10, 10.8], [19, 10.8]]) { box(sc, trim, x, y, -19.92, 3.4, 3.4, .2); box(sc, glassM, x, y, -19.8, 2.8, 2.8, .1, { cast: false }); box(sc, trim, x, y, -19.72, .2, 2.8, .06, { cast: false }); }
// the doorway: white frame, two blue doors propped open inwards, a dark hall behind
for (const [x, y, w, h] of [[-2.7, 3.75, .4, 7.5], [2.7, 3.75, .4, 7.5], [0, 7.65, 5.8, .4]]) box(sc, trim, x, y, -19.9, w, h, .3);
for (const s of [-1, 1]) { box(sc, plastic('#5a5060'), s * 2.6, 7, -23, .2, 14, 5); box(sc, plastic('#3d5f8f'), s * 2.3, 3.6, -21.8, .2, 7, 2.4); box(sc, plastic('#a9d3e8'), s * 2.19, 4.8, -21.8, .05, 1.6, 1.1, { cast: false }); }
box(sc, plastic('#3a3440'), 0, 7, -25.4, 5, 14, .1); box(sc, plastic('#6a6070'), 0, .05, -23, 5, .1, 5, { cast: false });
// the principal's office behind its window: cream walls, a desk with towers of paper and mugs, a poster of the bell with a heart
box(sc, cream, -10, 7, -25.4, 12, 14, .1); for (const x of [-16, -4]) box(sc, cream, x, 7, -23, .2, 14, 5);
box(sc, plastic('#b98a5a'), -10, .05, -23, 12, .1, 5, { cast: false }); sc.userData.floors.push({ x0: -16, x1: -4, z0: -25.5, z1: -20.5, y: .1 });
const offWin = new THREE.Group(); sc.add(offWin);
for (const [x, y, w, h] of [[-13.2, 5, .4, 5.2], [-6.8, 5, .4, 5.2], [-10, 7.6, 6.8, .4], [-10, 2.4, 7.2, .5]]) box(offWin, trim, x, y, -19.9, w, h, .4);
const wood = plastic('#8a5a34');
box(sc, wood, -10, 1.85, -23.4, 5.4, .3, 2.0); for (const [x, z] of [[-12.4, -22.6], [-7.6, -22.6], [-12.4, -24.2], [-7.6, -24.2]]) box(sc, wood, x, .9, z, .3, 1.8, .3);
const paper = plastic('#fbfaf4', { rough: .9 });
for (const [x, h] of [[-12.2, 1.6], [-11.4, 2.3], [-8.6, 2.0], [-7.8, 1.2]]) box(sc, paper, x, 2.0 + h / 2, -23.3, .75, h, .95);
for (const [x, c] of [[-9.6, '#e84a4a'], [-9.0, '#3fae5a'], [-10.3, '#f0a020']]) cyl(sc, plastic(c), x, 2.25, -22.8, .18, .45, { seg: 10 });
const poster = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0262a'; c.beginPath(); c.arc(w / 2, 150, 80, PI, 0); c.lineTo(w / 2 + 80, 160); c.lineTo(w / 2 - 80, 160); c.fill();
  c.fillStyle = '#ff6a8a'; c.beginPath(); const hx = w / 2, hy = 250; c.moveTo(hx, hy + 30); c.bezierCurveTo(hx - 60, hy - 5, hx - 30, hy - 45, hx, hy - 15); c.bezierCurveTo(hx + 30, hy - 45, hx + 60, hy - 5, hx, hy + 30); c.fill(); });
box(sc, plastic('#ffffff', { map: poster }), -13.6, 7.6, -25.3, 2.4, 3.0, .08, { cast: false });
// the yard: front path, a tree, the SCHOOL sign on the lawn, Mom's car at the kerb
box(sc, plastic('#b9b6ae', { rough: .9 }), 0, .06, -15.3, 6, .12, 9.4, { cast: false });
tree('school', -21, -13.5, 1.1);
const schoolSign = sign('school', 'SCHOOL', 16.5, 4.4, -11.6, 6.6, 2.6, { ink: '#2f5fa8', bg: '#f4f8ff', size: 120, posts: 2, ry: -.3 });   // tall posts: the board sits above the people, clear of the caption
car('school', -15, -3.4, '#3d7cc9', 90);

// ------------------------------------------------------------ the fire alarms: a red bell over the door, three more along the school
// each: a back plate (the framing box for cam.fit; the sound rings would widen it), a shaking red bell, a red beacon, a red
// glow, a red wash on the wall and sound rings that grow and fade
function makeBell(x, y, k) {
  const g = new THREE.Group(); g.position.set(x, y, -19.95); g.scale.setScalar(k); sc.add(g);
  const plate = box(g, plastic('#e8e4dc'), 0, .55, 0, 2.7, 3.9, .15);
  const bell = new THREE.Group(); bell.position.set(0, 0, .1); g.add(bell);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 14, 0, 2 * PI, 0, PI / 2), plastic('#e0262a', { rough: .25 })); dome.rotation.x = PI / 2; dome.castShadow = true; bell.add(dome);
  sph(bell, plastic('#c8c8cc', { rough: .3 }), 0, 0, 1.02, .16, { seg: 12 }); box(bell, plastic('#8a8a90'), 0, -1.1, .4, .14, .5, .14); sph(bell, plastic('#c8c8cc', { rough: .3 }), 0, -1.35, .45, .2, { seg: 12 });
  box(g, plastic('#8a8a90'), 0, 1.35, .25, .5, .2, .5);
  const beacon = new THREE.MeshStandardMaterial({ color: '#ff4a3a', emissive: '#ff1e10', emissiveIntensity: .2, roughness: .25 });
  cyl(g, beacon, 0, 1.8, .3, .45, .75, { seg: 20 }); sph(g, beacon, 0, 2.17, .3, .45, { seg: 20, s: [1, .5, 1] });
  const halo = glow(g, 0, 1.85, .7, 6.5, '#ff3020'); halo.material.opacity = 0;
  const wash = pool(sc, x, y + .6 * k, -19.75, 7 * k, '#ff3020', [0, 0, 0]); wash.material.opacity = 0;
  const arcs = [];
  for (const ph of [0, 1 / 3, 2 / 3]) for (const s of [0, PI]) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(1.25, .09, 6, 20, 1.1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, fog: false }));
    a.position.set(0, 0, .6); a.rotation.z = s - .55; a.userData.ph = ph; g.add(a); arcs.push(a);
  }
  return { g, plate, bell, beacon, halo, wash, arcs, x };
}
const main = makeBell(0, 9.2, 1), plate = main.plate;
// along the facade, between the window rows (Monday: they go off one after another as the principal walks past)
const row = [6, 14, 22.4].map((x) => makeBell(x, 7.7, .72));
const floorWash = pool(sc, 0, .16, -16.5, 7, '#ff3020'); floorWash.material.opacity = 0;

// ------------------------------------------------------------ the office security monitor (on the left wall, facing the room)
// before Monday: a camera view of the door; on Monday the screen shows him with a red UNKNOWN PERSON banner (a sign: the
// engine's sign check keeps it whole, clear of the caption)
const mon = new THREE.Group(); mon.position.set(-15.85, 5.0, -23.0); mon.rotation.y = PI / 2; sc.add(mon);
box(mon, plastic('#26282e', { rough: .5 }), 0, 0, .14, 3.6, 2.6, .28); box(mon, plastic('#3a3c44'), 0, 1.55, .05, .3, .6, .1);
const camScreen = (unknown) => canvasTex(512, 352, (c, w, h) => {
  c.fillStyle = unknown ? '#1c2430' : '#22303a'; c.fillRect(0, 0, w, h);
  if (unknown) {   // the camera picture of him: grey hair, glasses, maroon cardigan, a red box round the face
    c.fillStyle = '#7a2a3a'; c.fillRect(150, 215, 212, 137); c.fillStyle = '#c8323a'; c.fillRect(246, 215, 20, 110);
    c.fillStyle = '#8a5a3a'; c.fillRect(196, 92, 120, 118); c.fillStyle = '#a8a8a8'; c.fillRect(188, 72, 136, 40);
    c.strokeStyle = '#111'; c.lineWidth = 7; for (const x of [228, 284]) { c.beginPath(); c.arc(x, 150, 17, 0, 2 * PI); c.stroke(); } c.beginPath(); c.moveTo(245, 150); c.lineTo(267, 150); c.stroke();
    c.strokeStyle = '#ff2a2a'; c.lineWidth = 6; c.strokeRect(170, 58, 172, 168);
    c.fillStyle = '#d8202a'; c.fillRect(0, 262, w, 90); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = 60; do { c.font = `800 ${fs}px Poppins, sans-serif`; fs -= 2; } while (c.measureText('UNKNOWN PERSON').width > w - 44); c.fillText('UNKNOWN PERSON', w / 2, 309);
  } else {         // the door and the bell, seen from the yard
    c.fillStyle = '#b8583a'; c.fillRect(40, 40, 432, 272); c.fillStyle = '#2c3e66'; c.fillRect(206, 150, 100, 162); c.fillStyle = '#e0262a'; c.beginPath(); c.arc(256, 112, 28, 0, 2 * PI); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
  c.fillStyle = '#ffffff'; c.font = '700 24px Poppins, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('CAM 1', 18, 14); c.fillStyle = '#ff3030'; c.beginPath(); c.arc(w - 30, 28, 10, 0, 2 * PI); c.fill();
}, { scale: 2 });
const screenDoor = box(mon, new THREE.MeshBasicMaterial({ map: camScreen(false) }), 0, 0, .3, 3.3, 2.27, .04, { cast: false });
const screenUnknown = box(mon, new THREE.MeshBasicMaterial({ map: camScreen(true) }), 0, 0, .31, 3.3, 2.27, .04, { cast: false });
screenUnknown.userData.sign = 'UNKNOWN PERSON';

// ------------------------------------------------------------ timing
// Monday: the principal walks along the school from the door (x .5) to the far end; each bell goes off as he passes it
const WALK = [.5, 24], WSPEED = (WALK[1] - WALK[0]) / Math.max(1.5, t[13] - t[12] - .25);
const passAt = (x) => t[12] + (x - WALK[0]) / WSPEED - .1;
const RING = [[0, t[1] - .15], [T('boom') - .05, t[2] - .1], [T('crazy') - .3, t[11] - .02], [T('everyone') - .05, t[13] - .02]];
const DING = [T('you') - .05, T('you') + .6];
flash(T('boom')); flash(T('crazy')); flash(T('hart', 3));
function ringBell(b, on, ding, tt, dingT) {
  const lv = on ? .5 + .5 * Math.sin((tt - .1 + b.x * .05) * 2 * PI * 2.0) : ding ? Math.sin(clamp((tt - dingT) / .65, 0, 1) * PI) : 0;   // a 2 Hz smooth pulse, never a hard strobe
  b.beacon.emissiveIntensity = .2 + 3 * lv; b.halo.material.opacity = .9 * lv; b.wash.material.opacity = .45 * lv;
  b.bell.rotation.z = on || ding ? Math.sin(tt * 2 * PI * 7 + b.x) * (on ? .1 : .06) : 0;
  for (const a of b.arcs) { const u = (tt * 2.2 + a.userData.ph) % 1; a.visible = on || ding; a.scale.setScalar(1.2 + u * 1.5); a.material.opacity = (1 - u) * .85; }
  return lv;
}
function tick(tt) {
  const on = RING.some(([a, b]) => tt >= a && tt < b), ding = tt >= DING[0] && tt < DING[1];
  floorWash.material.opacity = .3 * ringBell(main, on, ding, tt, DING[0]);
  for (const b of row) ringBell(b, tt >= passAt(b.x) && tt < t[13] - .02, false, tt, 0);
  screenUnknown.visible = tt >= t[13] - .02; screenDoor.visible = !screenUnknown.visible;
}

// ------------------------------------------------------------ action
const DOOR = [0, -19.4], ALARM = [0, 9.3, -19.6], HART = [0, 5, -19.4];
// the pick-up line (L4-L9): Leo and kidA stand left of the path, B and kidB right, so the cameras see the door between them
const LINE = { kidA: [-6.6, -15.0], leo: [-4.2, -15.4], B: [2.8, -15.6], kidB: [5.6, -15.2] };
// L10: the kids in a row, staring at the principal (seen over his shoulder)
const ROW = { kidA: [-2.25, -9.6], leo: [-.75, -9.8], B: [.75, -9.8], kidB: [2.25, -9.6] };
// Monday (L11-L13): everyone waits in the yard along the school; he walks behind them, between them and the bells
const MON = { B: [4.0, -13.2], leo: [8.6, -13.6], kidA: [12.6, -13.0], kidB: [16.8, -13.4] };
const monday = (id) => [{ t: t[11] - .02, do: 'place', set: 'school', at: MON[id], yaw: 200 }, { t: t[11], do: 'wave', face: 'smile', look: [0, 4.5, -18] },
  { t: T('meet') - .05, do: 'idle', face: 'smile', look: [1, 4.5, -17.4] }, { t: passAt(MON[id][0]) + .05, do: 'gasp', face: 'worried' }];
// L0 hook: a visitor with a suitcase by the SCHOOL sign; then at the door, the bell ringing over him; kids cover their ears
act(visitor, [{ t: 0, do: 'place', set: 'school', at: [12.4, -10.4], yaw: 205 }, { t: 0, do: 'idle', face: 'smile', look: [0, 6, -19.5] },
  { t: T('strangers') - .02, do: 'place', set: 'school', at: [1.0, -17.2], yaw: 20 }, { t: T('strangers'), do: 'gasp', face: 'surprised', lookUp: 20 },
  { t: t[1] - .02, do: 'place', set: 'school', at: [1.0, -17.2], yaw: 20, hidden: true }]);
// L1 the pizza guy walks up the path: boom, the whole school rings
act(pizza, [...hidden('school', [4.2, -9.8], 200, t[1]), { t: t[1], do: 'walk', path: [[.8, -17.4]], speed: 5.2, face: 'smile' },
  { t: T('boom') + .05, do: 'gasp', face: 'surprised', lookUp: 25 }, { t: t[2] - .02, do: 'place', set: 'school', at: [.8, -17.4], yaw: 180, hidden: true }]);
// kids: in the yard (ears covered at each ring), the pick-up line, the row that stares, waiting for high-fives
const kid = (a, yard, yardYaw, later) => act(a, [{ t: 0, do: 'place', set: 'school', at: yard, yaw: yardYaw }, { t: 0, do: 'gasp', face: 'worried' }, { t: t[1], do: 'idle', face: 'smile', look: [3, 4, -12] },
  { t: T('boom') + .05, do: 'gasp', face: 'worried' }, { t: t[2] - .02, do: 'place', set: 'school', at: yard, yaw: yardYaw, hidden: true },
  { t: t[4] - .02, do: 'place', set: 'school', at: LINE[a.id], yaw: 0 }, { t: t[4], do: 'idle', face: 'smile' }, { t: T('crazy') - .2, do: 'gasp', face: 'worried' },
  { t: t[6], do: 'idle', face: 'worried', look: HART },
  { t: T('not') - .02, do: 'place', set: 'school', at: ROW[a.id], yaw: 180 }, { t: T('not'), do: 'idle', face: 'worried', look: HART }, { t: T('knew') - .1, do: 'shrug', face: 'worried' },
  ...later]);
kid(kidA, [-4.6, -13.0], 25, monday('kidA'));
kid(kidB, [-6.6, -12.2], 40, monday('kidB'));
// L2 Leo walks along the school, right under the bell and in; not a sound
act(leo, [...hidden('school', [-9, -16.8], 90, t[2]), { t: t[2], do: 'walk', path: [[-1.2, -17.4], [0, -19.0]], speed: 6.0, face: 'smile', endYaw: 0 },
  { t: T('never') - .05, do: 'shrug', face: 'smile' },
  { t: t[3] - .02, do: 'place', set: 'school', at: [0, -19.0], yaw: 0, hidden: true },
  { t: t[4] - .02, do: 'place', set: 'school', at: LINE.leo, yaw: 0 }, { t: t[4], do: 'idle', face: 'smile' }, { t: T('crazy') - .2, do: 'gasp', face: 'worried' },
  { t: t[6], do: 'idle', face: 'worried', look: HART },
  { t: T('not') - .02, do: 'place', set: 'school', at: ROW.leo, yaw: 180 }, { t: T('not'), do: 'idle', face: 'surprised', look: HART },
  ...monday('leo')]);
// Principal Hart: at his office window (L3), steps out of the dark hall as Mom arrives (L5), points, slowly realises (L8-L9);
// alone at his desk for ten years (L10, a memory); Monday: steps out to meet everyone (L11), walks along the school while every
// bell he passes goes off (L12); back at his desk his own camera screen says UNKNOWN PERSON (L13)
act(hart, [...hidden('school', [-10, -21.6], 0, t[3]), { t: t[3], do: 'idle', face: 'smile', look: ALARM }, { t: T('watches') - .05, do: 'idle', face: 'grin', look: ALARM },
  { t: t[4] - .02, do: 'place', set: 'school', at: [0, -24.6], yaw: 0, hidden: true },
  { t: t[5] - .02, do: 'place', set: 'school', at: [0, -24.6], yaw: 0 }, { t: T('crazy') - 1.9, do: 'walk', path: [DOOR], speed: 3.0, face: 'determined' },
  { t: t[6], do: 'point', face: 'determined' }, { t: t[7], do: 'idle', face: 'determined', look: [2.4, 4, -13.6] },
  { t: t[8], do: 'idle', face: 'determined', look: [-6, 4, -9] }, { t: T('still', 2) - .1, do: 'idle', face: 'worried', lookUp: 30 },
  { t: t[9], do: 'idle', face: 'worried' }, { t: T('was') - .05, do: 'gasp', face: 'surprised', lookUp: 25 },
  { t: t[10] - .02, do: 'place', set: 'school', at: [-10, -24.9], yaw: 0 }, { t: t[10], do: 'hold', face: 'neutral', lookDown: 25 },
  { t: T('not') - .02, do: 'place', set: 'school', at: DOOR, yaw: 0 }, { t: T('not'), do: 'idle', face: 'worried' },
  { t: t[11] - .02, do: 'place', set: 'school', at: [0, -21.4], yaw: 0 }, { t: t[11], do: 'walk', path: [[WALK[0], -17.4]], speed: 3.2, face: 'laugh', endYaw: 0 },
  { t: T('meet') - .05, do: 'wave', face: 'laugh', look: [2, 4.5, -10] },
  { t: t[12], do: 'walk', path: [[WALK[1], -17.4]], speed: WSPEED, face: 'grin', endYaw: 0 },
  { t: t[13] - .02, do: 'place', set: 'school', at: [-10.5, -24.4], yaw: -75 }, { t: t[13], do: 'idle', face: 'worried', look: [-15.85, 5.0, -23.0] },
  { t: T('unknown') - .05, do: 'gasp', face: 'surprised', look: [-15.85, 5.0, -23.0] },
  { t: t[14] - .02, do: 'place', set: 'school', at: [-10.5, -24.4], yaw: -75, hidden: true }]);
// Mom: walks up from her car, the bell goes crazy, she hugs B, walks all the way back to her car, shrugs
act(mom, [...hidden('school', [-14, -8.6], 90, t[4]), { t: t[4], do: 'walk', path: [[-3, -8.6], [1.6, -16.0]], speed: 6.4, face: 'smile', endYaw: 180 },
  { t: t[5], do: 'idle', face: 'smile', look: [2.8, 3.5, -15.6] }, { t: T('crazy') - .2, do: 'gasp', face: 'surprised', lookUp: 25 },
  { t: t[6], do: 'idle', face: 'surprised', look: HART }, { t: T('stranger') - .05, do: 'shrug', face: 'worried' },
  { t: t[7] - .02, do: 'place', set: 'school', at: [2.4, -13.2], yaw: 180 }, { t: t[7], do: 'hug', face: 'smile' }, { t: T('still') - .05, do: 'idle', face: 'worried', look: ALARM },
  { t: t[8], do: 'walk', path: [[-2.6, -9.4], [-11, -8.4]], speed: 7, face: 'worried', endYaw: 137 }, { t: T('still', 2) - .05, do: 'idle', face: 'worried', look: ALARM },
  { t: t[9], do: 'shrug', face: 'hopeful' }, { t: t[10], do: 'idle', face: 'smile' }, { t: t[11] - .02, do: 'place', set: 'school', at: [-11, -8.4], yaw: 137, hidden: true }]);
// B: in the pick-up line, waves at Mom, the hug, stares at the principal, Monday in the yard, the question
act(B, [...hidden('school', LINE.B, 0, t[4]), { t: t[4], do: 'idle', face: 'smile' }, { t: T('pick') - .05, do: 'wave', face: 'smile' },
  { t: t[5], do: 'idle', face: 'smile' }, { t: T('crazy') - .2, do: 'gasp', face: 'worried' }, { t: t[6], do: 'idle', face: 'worried', look: HART },
  { t: t[7] - .02, do: 'place', set: 'school', at: [2.4, -14.9], yaw: 0 }, { t: t[7], do: 'hug', face: 'smile' }, { t: T('still') - .05, do: 'idle', face: 'worried', look: ALARM },
  { t: t[8], do: 'idle', face: 'worried', look: [-6, 4, -9] },
  { t: T('not') - .02, do: 'place', set: 'school', at: ROW.B, yaw: 180 }, { t: T('not'), do: 'idle', face: 'worried', look: HART }, { t: T('knew') - .1, do: 'shrug', face: 'worried' },
  ...monday('B'),
  { t: t[14] - .02, do: 'place', set: 'school', at: [1.4, -15.6], yaw: 0 }, { t: t[14], do: 'idle', face: 'smile' }, { t: T('you') - .1, do: 'point', face: 'grin' }]);

// ------------------------------------------------------------ shots (each starts on a word)
const S = (time, cam, o = {}) => shot({ t: time, set: 'school', look: 'day', cam, each: tick, ...o });
const offL = [{ at: [-10, 9.5, -22.5], i: 45, r: 20, color: '#fff1dc' }];
// L0 hook: a visitor with a suitcase at the SCHOOL sign; the bell rings; the visitor gasps under it
S(0, { fit: [schoolSign, 'visitor'], yaw: -10, height: 2.5, fov: 44, move: 'push' }, { ext: 30, tag: 'hook: a visitor with a suitcase at the SCHOOL sign' });
S(T('fire'), { pos: [1.6, 7.6, -13.4], look: [0, 9.8, -19.5], pos2: [1.3, 7.8, -14.4], fov: 50 }, { tag: 'the fire alarm rings, red light pulsing' });
S(T('strangers'), { on: 'visitor', at: 'head', size: 'medium', side: 0, height: 1.4, lookY: 1.4, move: 'push' }, { tag: 'the visitor with a suitcase gasps under it' });
// L1 the pizza guy; boom, the whole school rings; kids cover their ears
S(t[1], { on: 'pizza', at: 'waist', size: 'full', zoom: 1.3, side: 150, move: 'track', lookY: 1.8 }, { tag: 'pizza guy walks up to the door' });
S(T('boom'), { pos: [-6, 7, 5], look: [-1.5, 6, -19], fov: 50 }, { ext: 34, tag: 'boom: the whole school rings' });
S(T('whole'), { fit: ['kidA', 'kidB'], yaw: 30, height: 1, fov: 42, move: 'push' }, { tag: 'kids cover their ears' });
// L2 Leo walks right under it: not a sound
S(t[2], { on: 'leo', at: 'waist', size: 'full', zoom: 1.2, side: -40, move: 'track', lookY: 1.5 }, { tag: 'Leo walks along the school to the door' });
S(T('under'), { pos: [1.2, 1.6, -15.4], look: [0, 8.6, -19.6], fov: 58 }, { tag: 'low angle: Leo under the quiet bell' });
S(T('never'), { fit: [plate, 'leo'], yaw: 0, height: 1, fov: 40, move: 'push' }, { tag: 'Leo shrugs under the silent bell' });
// L3 Principal Hart at his office window; the window and the bell side by side
S(t[3], { pos: [-10.4, 5.4, -10.5], look: [-10, 4.7, -21.6], pos2: [-10.3, 5.3, -11.5], fov: 40 }, { lights: offL, tag: 'Principal Hart smiles out of his office window' });
S(T('watches'), { pos: [-8, 6, 5], look: [-5, 6.5, -20], fov: 50 }, { lights: offL, tag: 'his window looks along to the bell' });
// L4 Mom walks up; B waves from the pick-up line
S(t[4], { on: 'mom', at: 'waist', size: 'full', zoom: 1.4, side: -60, move: 'track', lookY: 1.5 }, { tag: 'Mom walks up to the school' });
S(T('pick'), { on: 'B', at: 'chest', size: 'full', zoom: 1.3, side: 0, move: 'static', lookY: 1.5 }, { tag: 'B waves from the pick-up line' });
S(T('front'), { pos: [9, 5, -6], look: [0, 4, -17], fov: 46 }, { tag: 'Mom walks up the path to the door' });
// L5 Mom reaches the door just as the principal steps out of the dark hall (the fair clue); the bell goes crazy
S(t[5], { pos: [-2.5, 8.5, -7.5], look: [.8, 4.2, -19], fov: 44 }, { tag: 'Mom at the door, the principal steps out behind it' });
S(T('crazy'), { pos: [-1.6, 7.4, -13.2], look: [0, 9.8, -19.5], fov: 50 }, { tag: 'the bell goes crazy' });
// L6 he points at Mom: "Stranger!"
S(t[6], { fit: ['hart', 'mom'], yaw: -40, height: 1.5, fov: 42, move: 'push' }, { tag: 'the principal points at Mom' });
S(T('stranger'), { on: 'hart', at: 'head', size: 'medium', side: -25, height: .6, move: 'push', amt: .08 }, { tag: '"Stranger!", red light on him' });
// L7 the hug; still ringing
S(t[7], { fit: ['mom', 'B'], yaw: -70, height: 1, fov: 42, move: 'push' }, { tag: 'Mom hugs B' });
S(T('still'), { fit: [plate, 'hart'], yaw: -15, height: 1, fov: 40 }, { tag: 'still ringing over the principal' });
// L8 all the way back to her car; still ringing
S(t[8], { pos: [-17, 6, 5], look: [-5, 3.6, -11], fov: 50 }, { tag: 'Mom walks back to her car' });
S(T('still', 2), { pos: [-3.5, 6.5, -11], look: [0, 6.5, -19.5], fov: 46 }, { tag: 'still ringing: the principal alone under it' });
// L9 the twist: it rings for Principal Hart
S(t[9], { pos: [-15, 7, 1], look: [-5, 5.5, -16.3], fov: 50 }, { ext: 34, tag: 'behind Mom at her car: the bell rings over the principal' });
S(T('was'), { fit: [plate, 'hart'], yaw: 0, height: .8, fov: 40, move: 'push', amt: .1 }, { tag: 'it rings for Principal Hart' });
// L10 ten years in his office (a memory, warm); the kids do not know him (over his shoulder)
S(t[10], { pos: [-10.6, 5.2, -10.5], look: [-10, 4.0, -24], pos2: [-10.5, 5.1, -11.5], fov: 40 }, { grade: 'warm', lights: offL, tag: 'memory: alone in his office, towers of paper' });
S(T('not'), { pos: [.2, 6.0, -19.0], look: [0, 3.0, -9.6], fov: 60 }, { tag: 'his view: the kids stare up at him, who is that?' });
// L11 Monday: he steps out of the door, waving, to meet everyone in the yard; the bell over the door goes off
S(t[11], { fit: ['hart', 'B', 'leo'], yaw: -25, height: 2, fov: 46, move: 'push' }, { look: 'morning', tag: 'Monday: he steps out to meet everyone' });
S(T('meet'), { on: 'hart', at: 'head', size: 'medium', side: -15, height: .6, move: 'push', amt: .06 }, { look: 'morning', tag: 'a big wave and a big smile' });
// L12 every bell he walks past goes off, one after another (seen along the school), the kids cover their ears
S(t[12], { pos: [27, 4.8, -14.6], look: [6, 6.8, -19.6], pos2: [26.6, 4.8, -14.8], fov: 50 }, { look: 'morning', tag: 'every bell along the school goes off as he passes' });
S(T('one', 2), { pos: [29, 4.2, -13], look: [20.6, 6, -18.4], fov: 56 }, { look: 'morning', tag: 'the last bell goes off over him' });
// L13 back at his desk: his own camera screen says UNKNOWN PERSON
S(t[13], { pos: [-5.2, 5.6, -21.0], look: [-13.6, 4.3, -23.2], fov: 56 }, { look: 'morning', lights: offL, tag: 'back in his office, the camera screen on the wall' });
S(T('unknown'), { pos: [-7.2, 5.6, -21.3], look: [-15.85, 3.4, -22.7], pos2: [-7.7, 5.6, -21.4], fov: 50 }, { look: 'morning', lights: offL, tag: 'UNKNOWN PERSON on his own screen' });
// L14 the question; the bell dings once on "you"
S(t[14], { on: 'B', at: 'chest', size: 'full', zoom: 1.2, side: 0, move: 'push', amt: .06, height: .4, lookY: 2.0 }, { look: 'morning', tag: 'B asks the viewer; the bell dings once' });
