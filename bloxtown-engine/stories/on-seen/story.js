const { THREE, at, lineStart, lineWords, place, sets, street, person, act, shot, flash, box, cyl, sph, glow, plastic, canvasTex, noiseTex, fitText,
  sign, car, tree, fence, door, walkMat, clamp, lerp, easeIO } = window.BT;
const PI = Math.PI;
const L = (i) => lineStart(i);
const N = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const W = (i, w, k = 1) => { let n = 0; for (const x of lineWords(i)) if (N(x.w) === N(w) && ++n === k) return x.s; throw new Error(`"${w}" #${k} not in line ${i}`); };
const win = (tt, a, b) => tt >= a && tt < b;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const pop = (o, tt, t0, t1 = 1e9, base = 1) => { const on = win(tt, t0, t1); o.visible = on; if (on) o.scale.setScalar(base * Math.max(.02, backOut(clamp((tt - t0) / .3, 0, 1)))); };
const hidden = (set, pos, yaw, t0) => [{ t: 0, do: 'place', set, at: pos, yaw, hidden: true }, { t: t0 - .02, do: 'place', set, at: pos, yaw }];
const put = (set, t0, pos, yaw) => ({ t: t0 - .02, do: 'place', set, at: pos, yaw });
const gone = (t0) => ({ t: t0 - .02, do: 'idle', hidden: true });
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// an invisible box to frame with cam.fit (it does not move when its subject pops or shakes)
const anchor = (set, x, y, z, w, h, d = .2) => { const a = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); a.visible = false; a.position.set(x, y, z); sets[set].add(a); return a; };
// speech bubble: a sign (engine check keeps it whole and clear of the caption), shown in [t0, t1); returns its fit anchor
const bubbles = [];
function bubble(set, text, x, y, z, w, t0, t1, ry = 0) {
  const ls = text.split('\n'), h = w * (ls.length > 1 ? .62 : .46), CH = Math.round(512 * h / w);
  const tex = canvasTex(512, CH, (c, cw, ch) => {
    c.fillStyle = '#ffffff'; c.strokeStyle = '#22232b'; c.lineWidth = 12; c.beginPath(); c.roundRect(8, 8, cw - 16, ch - 52, 44); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(150, ch - 48); c.lineTo(120, ch - 6); c.lineTo(214, ch - 48); c.fill(); c.stroke(); c.fillRect(147, ch - 60, 70, 12);
    const fs = fitText(c, ls, cw - 80, ch - 90, 130, 700); c.fillStyle = '#d8262a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, cw / 2, (ch - 44) / 2 + 6 + (i - (ls.length - 1) / 2) * fs * 1.05));
  }, { scale: 2 });
  const g = group(sets[set], x, y, z); g.rotation.y = ry;
  const b = box(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4, fog: false }), 0, 0, 0, w, h, .06, { cast: false });
  b.userData.sign = text.replace(/\n/g, ' '); g.userData.board = b; bubbles.push({ g, t0, t1 });
  const a = anchor(set, x, y, z, w, h); a.rotation.y = ry; return a;
}
const tickBubbles = (tt) => { for (const b of bubbles) pop(b.g, tt, b.t0, b.t1); };
// an open room: floor and back wall only, so no camera ever ends up behind a wall
function interior(name, wall, floor) {
  place(name, { ground: false }); const s = sets[name];
  box(s, plastic(floor, { map: noiseTex('#ffffff', 52, [6, 6], 14), rough: .7 }), 0, -.25, 0, 80, .5, 80, { cast: false });
  box(s, plastic(wall, { rough: .85 }), 0, 12, -12, 80, 24, .5);
  box(s, plastic('#f7f4ee'), 0, .4, -11.6, 80, .8, .2, { cast: false });
  return s;
}
// ------------------------------------------------------------ sets
place('st');
const hs = street('st', { len: 300, houses: [{ x: -24, side: -1, color: '#a9d3e8', door: '#9b2f2a' }, { x: 0, side: -1, color: '#f3d98b', door: '#2f6fd8' },
  { x: 24, side: -1, color: '#f6efe0', door: '#2f5a3a', w: 16 }, { x: -48, side: -1 }, { x: 48, side: -1 }], lamps: [-36, 12, 36], trees: [{ x: -36, side: -1 }, { x: 12, side: -1 }, { x: 38, side: -1 }] });
const st = sets.st, [bHouse, tHouse, mHouse] = hs;
const home = interior('home', '#cfe0c8', '#a8744a');
{ const m = plastic('#b8574a', { rough: .95 }), d = plastic('#96453b', { rough: .95 });   // the couch
  box(home, m, 0, 1.0, -8, 11, 1.2, 3.4); box(home, d, 0, 3.0, -9.5, 11, 3.2, .8); for (const s of [-1, 1]) box(home, d, s * 5.8, 2.0, -8, .9, 2.0, 3.6);
  box(home, plastic('#5f7fa8', { rough: .95 }), 0, .04, -3, 16, .06, 9, { cast: false });
  for (const [x, c] of [[-6, '#f3d98b'], [6, '#a9d3e8']]) { box(home, plastic('#6b4a2a'), x, 9, -11.6, 3, 3.4, .2); box(home, plastic(c), x, 9, -11.45, 2.4, 2.8, .05, { cast: false }); }
  for (const [x, c] of [[-.7, '#f0a020'], [.9, '#3fae5a']]) sph(home, plastic(c, { rough: .95 }), x + 3.2, 1.9, -6.6, .45, { seg: 12 });   // balls of yarn
}
// phone close-ups: a big phone, the message on the upper half of the screen (above the caption)
function phone(name, bg, text, draw) {
  place(name, { ground: false }); const s = sets[name];
  box(s, new THREE.MeshBasicMaterial({ color: bg, fog: false }), 0, 8, -5, 90, 90, .2, { cast: false, recv: false });
  box(s, plastic('#1c1d24', { rough: .3 }), 0, 8, 0, 6.6, 13, .5);
  box(s, new THREE.MeshBasicMaterial({ color: '#eef2f8' }), 0, 8, .28, 6.0, 12.2, .04, { cast: false });
  box(s, new THREE.MeshBasicMaterial({ color: '#1c1d24' }), 0, 13.9, .33, 1.8, .3, .04, { cast: false });
  box(s, new THREE.MeshBasicMaterial({ color: '#c9d2e0' }), 0, 2.9, .33, 5.0, .9, .04, { cast: false });   // the typing bar stays empty
  const tex = canvasTex(560, 500, draw, { scale: 2 });
  box(s, new THREE.MeshBasicMaterial({ map: tex }), 0, 11.0, .36, 5.6, 5.0, .04, { cast: false }).userData.sign = text;
  return s;
}
const chat = (who, msg, status) => (c, w, h) => {
  c.fillStyle = '#eef2f8'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle';
  c.fillStyle = '#22232b'; c.textAlign = 'center'; c.font = '700 58px Poppins'; c.fillText(who, w / 2, 58); c.fillStyle = '#c9d2e0'; c.fillRect(30, 110, w - 60, 4);
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(30, 150, w - 90, 140, 50); c.fill();
  c.fillStyle = '#22232b'; c.textAlign = 'left'; fitText(c, [msg], w - 170, 100, 74); c.fillText(msg, 70, 224);
  c.fillStyle = '#d8262a'; c.textAlign = 'right'; c.font = '800 92px Poppins'; c.fillText(status, w - 34, 400);
};
phone('p0', '#7c5bd8', 'hey!! SEEN', chat('Zoe', 'hey!!', 'SEEN ✓'));
phone('p1', '#e0574a', '100 new messages', (c, w, h) => {
  c.fillStyle = '#eef2f8'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#d8262a'; c.beginPath(); c.roundRect(110, 20, w - 220, 190, 90); c.fill(); c.fillStyle = '#fff'; c.font = '800 130px Poppins'; c.fillText('100', w / 2, 122);
  c.fillStyle = '#22232b'; c.font = '700 58px Poppins'; c.fillText('NEW TEXTS', w / 2, 270);
  for (let i = 0; i < 2; i++) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(30, 320 + i * 90, w - 60, 76, 30); c.fill(); c.fillStyle = '#5f86b8'; c.beginPath(); c.arc(74, 358 + i * 90, 26, 0, 2 * PI); c.fill(); c.fillStyle = '#b9c2d0'; c.fillRect(120, 348 + i * 90, 340 - i * 70, 20); }
});
phone('p2', '#3a7fd0', 'OPEN ALL', (c, w, h) => {
  c.fillStyle = '#eef2f8'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#22232b'; c.font = '700 62px Poppins'; c.fillText('100 unopened', w / 2, 90);
  c.fillStyle = '#2f8a4a'; c.beginPath(); c.roundRect(30, 250, w - 60, 232, 60); c.fill(); c.fillStyle = '#fff'; fitText(c, ['OPEN ALL'], w - 110, 150, 110, 800); c.fillText('OPEN ALL', w / 2, 368);
});
const finger = group(sets.p2, 1.2, 8, 1.2);   // a fingertip that taps the button
{ // pointing hand: rounded index finger, curled fist, sleeve that runs off the bottom of the screen
  const sk = plastic('#8d5a3c'), hand = group(finger, -.3, .1, 0); hand.rotation.z = -.3;
  const cap = (m, r, len, x, y, z, rz = 0) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; hand.add(o); };
  cap(sk, .42, 2.0, 0, -1.3, 0);
  cap(sk, .9, .7, .45, -3.2, -.1);
  for (let i = 0; i < 3; i++) cap(sk, .3, .7, .75, -2.55 - i * .55, .5, PI / 2);
  cap(sk, .34, .9, -.55, -3.0, .35, -.6);
  cap(plastic('#3fae5a'), 1.05, 5, .55, -7.6, -.2);
}
phone('p3', '#2f9a7a', 'TYLER: HELP!!!', chat('Tyler', 'HELP!!!', ''));
phone('p4', '#2f9a7a', 'HELP!!! SEEN', chat('Tyler', 'HELP!!!', 'SEEN ✓'));
phone('p5', '#d86a9a', 'dinner? SEEN Tuesday', (c, w, h) => { chat('Mom', 'dinner?', 'SEEN ✓')(c, w, h); c.fillStyle = '#22232b'; c.textAlign = 'left'; c.font = '700 54px Poppins'; c.fillText('Tuesday', 40, 470); });
const kit = interior('kit', '#f3d98b', '#c9ccd4');
{ const wood = plastic('#b07a44'); box(kit, wood, 0, 2.3, -3, 9, .35, 4.4); for (const x of [-4, 4]) for (const z of [-4.8, -1.2]) box(kit, wood, x, 1.1, z, .4, 2.2, .4);
  const tex = canvasTex(256, 340, (c, w, h) => { c.fillStyle = '#f08a1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, ['CEREAL'], w - 24, 80, 72, 800); c.fillText('CEREAL', w / 2, 60);
    c.beginPath(); c.ellipse(w / 2, 250, 100, 60, 0, 0, PI); c.fill(); for (let i = 0; i < 16; i++) { c.fillStyle = ['#d8343a', '#f2c230', '#3fae5a'][i % 3]; c.beginPath(); c.arc(50 + (i * 47) % 160, 200 + (i * 29) % 50, 14, 0, 2 * PI); c.fill(); } });
  const cb = box(kit, plastic('#ffffff', { map: tex }), -1.9, 4.3, -2.6, 2.6, 3.5, .9); cb.userData.sign = 'CEREAL'; cb.rotation.y = .12;
  cyl(kit, plastic('#f4f1ea'), 1.0, 2.75, -1.9, .75, .55, { r2: 1.05, seg: 24 });
  for (let i = 0; i < 9; i++) sph(kit, plastic(['#d8343a', '#f2c230', '#3fae5a'][i % 3]), 1.0 + Math.cos(i * 2.4) * .65 * (i % 3) / 2, 3.08, -1.9 + Math.sin(i * 2.4) * .65 * (i % 3) / 2, .18, { seg: 8 }); }

// ------------------------------------------------------------ cast
const B = person('B', { skin: '#c68a5e', shirt: '#f2c230', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#5a3a22', scale: .9 });
const zoe = person('zoe', { skin: 'light', shirt: '#ff8fc0', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#ff8fc0', shoes: '#f7f4ee', hair: 'long', hairColor: '#c8642a', scale: .84 });
const rosa = person('rosa', { skin: 'tan', shirt: '#7a4fd0', shirtStyle: 'dress', pants: '#7a4fd0', shoes: '#2a2a2e', hair: 'curly', hairColor: '#1a120c' });
const dad = person('dad', { skin: '#c68a5e', shirt: '#4a8a6a', shirtStyle: 'cardigan', shirt2: '#f4f1ea', pants: '#6b5a4a', shoes: '#3a2a20', hair: 'short', hairColor: '#2a1c14', glasses: true });
const gran = person('gran', { skin: '#c68a5e', shirt: '#f2a0c0', shirtStyle: 'dress', pants: '#f2a0c0', shoes: '#6b4a2a', hair: 'bun', hairColor: '#e0e0e0', glasses: true, scale: .92 });
const tyler = person('tyler', { skin: 'light', shirt: '#d8262a', shirtStyle: 'hoodie', pants: '#24262e', shoes: '#f4f1ea', hair: 'swoop', hairColor: '#f2d060', scale: .9 });
const max = person('max', { skin: 'dark', shirt: '#3fae5a', shirtStyle: 'tee', pants: '#3a3a44', shoes: '#e84a4a', hair: 'short', hairColor: '#1a120c', scale: .82 });
const kidA = person('kidA', { skin: 'warm', shirt: '#5ab0e8', shirtStyle: 'tee', pants: '#3d5f8f', shoes: '#f4f1ea', hair: 'bun', hairColor: '#3a2418', scale: .78 });
const kidB = person('kidB', { skin: 'brown', shirt: '#f08a3a', shirtStyle: 'stripes', shirt2: '#ffffff', pants: '#2f3a52', shoes: '#f4f1ea', hair: 'cap', hairColor: '#2f6fd8', scale: .76 });
const teacher = person('teacher', { skin: 'light', shirt: '#2f5a7a', shirtStyle: 'cardigan', shirt2: '#ffffff', pants: '#5a5a66', shoes: '#2a2a2e', hair: 'bun', hairColor: '#8a5a34', glasses: true });
const mail = person('mail', { skin: 'brown', shirt: '#3d7cc9', shirtStyle: 'tee', pants: '#24304e', shoes: '#1e1e22', hair: 'cap', hairColor: '#1f3f8a' });
const dog = person('dog', { skin: 'tan', shirt: '#f4f1ea', shirtStyle: 'apron', pants: '#3a3a44', shoes: '#2a2a2e', hair: 'cap', hairColor: '#d8343a' });
const mayor = person('mayor', { skin: 'warm', shirt: '#3a3a52', shirtStyle: 'tee', pants: '#2a2a36', shoes: '#111116', hair: 'rim', hairColor: '#8a8a8a', glasses: true, scale: 1.04 });
const mom = person('mom', { skin: 'warm', shirt: '#2fb5a8', shirtStyle: 'dress', pants: '#2fb5a8', shoes: '#e86a5a', hair: 'bun', hairColor: '#e0e0e0', glasses: true, scale: .96 });
// mail bag and mayor's sash
box(mail.waist, plastic('#8a5a3a'), -.9, .15, .7, 1.1, 1.2, .5); box(mail.waist, plastic('#ffffff'), -.9, .6, .98, .8, .5, .05, { cast: false });
{ const s = box(mayor.waist, plastic('#f2c230'), 0, .55, .53, .45, 2.3, .06, { cast: false }); s.rotation.z = .8; }
const handPhone = (a) => { const g = group(a.armR.k, 0, -1.15, .35); g.scale.setScalar(1.35); box(g, plastic('#1c1d24', { rough: .3 }), 0, 0, 0, .7, 1.15, .14); box(g, new THREE.MeshBasicMaterial({ color: '#bfe4ff' }), 0, 0, .08, .56, .95, .02, { cast: false }); box(g, new THREE.MeshBasicMaterial({ color: '#bfe4ff' }), 0, 0, -.09, .5, .85, .02, { cast: false }); return g; };
const phones = [B, tyler, kidA, kidB, max, mayor, teacher].map(handPhone);
// the hot dog cart: a red cart with wheels and one huge hot dog on top
const cart = group(st, 7.5, 0, -13.5);
{ box(cart, plastic('#d8262a'), 0, 1.7, 0, 3.4, 1.9, 1.8); box(cart, plastic('#f7f4ee'), 0, 2.75, 0, 3.6, .25, 2.0); for (const x of [-1.2, 1.2]) { const w = cyl(cart, plastic('#1b1b1f'), x, .6, .95, .6, .3, { seg: 18 }); w.rotation.x = PI / 2; }
  const bun = plastic('#e8b05a', { rough: .8 }); for (const z of [-.3, .3]) { const b = cyl(cart, bun, 0, 3.3, z, .38, 2.4, { seg: 14 }); b.rotation.z = PI / 2; for (const x of [-1.2, 1.2]) sph(cart, bun, x, 3.3, z, .38, { seg: 12 }); }
  const s = cyl(cart, plastic('#a5402c', { rough: .45 }), 0, 3.66, 0, .3, 3.1, { seg: 14 }); s.rotation.z = PI / 2; for (const x of [-1.55, 1.55]) sph(cart, plastic('#a5402c'), x, 3.66, 0, .3, { seg: 12 });
  for (let i = 0; i < 9; i++) { const m = box(cart, plastic('#ffd21e'), -1.2 + i * .3, 3.97, i % 2 ? .1 : -.1, .34, .09, .1, { cast: false }); m.rotation.y = i % 2 ? .7 : -.7; } }
// ------------------------------------------------------------ doors and bubbles
const tSlam = W(15, 'slam');
door(bHouse, [[0, 0], [W(1, 'ding') - .1, 100], [L(2) - .3, 0], [W(2, 'run') - .2, 100], [L(3), 0]]);
door(mHouse, [[0, 0], [W(13, 'mayor') - .3, 100], [L(16) + 4, 0]]);
const ding = bubble('st', 'DING DONG!', -22.4, 9.3, -17.0, 5.2, W(1, 'ding') - .02, L(2));

// ------------------------------------------------------------ action
const X = { b: -24, t: 0, m: 24 };
act(rosa, [...hidden('st', [X.b + 3.8, -18.4], -25, W(1, 'boom') - .05), { t: W(1, 'boom'), do: 'wave', face: 'grin' }, { t: W(1, 'there'), do: 'point', face: 'grin' }, gone(L(2))]);
act(B, [...hidden('st', [X.b + 1.2, -19.2], 30, L(1)), { t: L(1), do: 'idle', face: 'smile' }, { t: W(1, 'boom') + .1, do: 'gasp', face: 'surprised', look: [X.b + 3.8, 5, -18.4] },
  { t: L(2), do: 'idle', face: 'surprised', look: [X.b + 4, 4, -16] },
  put('home', L(3), [-7.2, -4.5], 40), { t: L(3), do: 'shrug', face: 'worried' },
  put('st', L(4), [-3.3, -9], 8), { t: L(4), do: 'hold', face: 'determined' }, gone(L(5)),
  put('st', L(14), [X.m - 6, -13], 120), { t: L(14), do: 'run', path: [[X.m - 2.4, -15.4]], speed: 6, face: 'grin', endYaw: 160 }, gone(L(15)),
  put('st', L(17), [1.0, -10], 0), { t: L(17), do: 'hold', face: 'smile' }, { t: W(17, 'you'), do: 'point', face: 'grin' }]);
act(zoe, [...hidden('st', [X.b + 10, -14], -90, L(0)), { t: W(0, 'that') - .1, do: 'run', path: [[X.b + 6, -14.8], [X.b + 3.6, -17.6]], speed: 11, face: 'worried', endYaw: -40 }, { t: W(0, 'door'), do: 'knock', face: 'worried', yaw: -150 }, gone(L(1)),
  put('st', L(2), [X.b + 16, -13.6], -90), { t: L(2), do: 'run', path: [[X.b + 6.5, -14.8], [X.b + 3.9, -18.2]], speed: 6.2, face: 'worried', endYaw: -55 }, { t: W(2, 'pajamas') - .1, do: 'shrug', face: 'worried' }, gone(L(3)),
  put('st', L(4), [-1.1, -9], 0), { t: L(4), do: 'hold', face: 'determined' }, gone(L(5))]);
act(dad, [...hidden('home', [-3.6, -7.8], 8, L(3)), { t: L(3), do: 'sit', drop: .2, face: 'sad' }, { t: W(3, 'lives'), do: 'sit', drop: .2, face: 'worried', look: [1, 4, -8] }, gone(L(4))]);
act(gran, [...hidden('home', [.8, -7.6], -5, L(3)), { t: L(3), do: 'sit', drop: .2, arms: 'hold', face: 'smile' }, { t: W(3, 'lives'), do: 'sit', drop: .2, arms: 'hold', face: 'grin' }, gone(L(4))]);
act(kidA, [...hidden('st', [1.1, -9], -6, L(4)), { t: L(4), do: 'hold', face: 'determined' }, gone(L(5)),
  put('st', L(5), [-4.4, -13.2], 55), { t: L(5), do: 'cheer', face: 'grin' }, { t: L(6), do: 'idle', face: 'surprised' }, gone(L(8)),
  put('st', L(10), [-22, -11], 90), { t: L(10), do: 'run', path: [[-5.6, -13.6]], speed: 9, face: 'grin', endYaw: 25 }, { t: L(11), do: 'wave', face: 'laugh' }, gone(L(12)),
  put('st', L(14), [X.m - 10, -10], 100), { t: L(14), do: 'run', path: [[X.m - 6.4, -13]], speed: 6, face: 'grin', endYaw: 145 }, gone(L(15))]);
act(kidB, [...hidden('st', [3.3, -9], -10, L(4)), { t: L(4), do: 'hold', face: 'determined' }, gone(L(5)),
  put('st', L(5), [4.6, -13.4], -55), { t: L(5), do: 'cheer', face: 'grin' }, { t: L(6), do: 'idle', face: 'surprised' }, gone(L(8)),
  put('st', L(10), [-26, -8.6], 90), { t: L(10), do: 'run', path: [[-2.6, -12.2]], speed: 10, face: 'grin', endYaw: 10 }, { t: L(11), do: 'cheer', face: 'laugh' }, gone(L(12)),
  put('st', L(14), [X.m - 9, -8.6], 90), { t: L(14), do: 'run', path: [[X.m - 4.2, -11.4]], speed: 6.4, face: 'grin', endYaw: 150 }, gone(L(15))]);
act(tyler, [...hidden('st', [0, -14], 0, L(5)), { t: L(5), do: 'idle', face: 'grin' }, { t: W(5, 'popular'), do: 'wave', face: 'grin' }, { t: L(6), do: 'idle', face: 'smile' },
  { t: L(7), do: 'shrug', face: 'grin' }, { t: L(8), do: 'idle', face: 'smile' }, { t: W(8, 'grabbed'), do: 'gasp', face: 'surprised' }, gone(L(10)),
  put('st', L(12), [-4.35, -20.6], 14), { t: L(12), do: 'flail', face: 'worried', lift: 3 }, { t: W(12, 'window') - .15, do: 'idle', face: 'worried', lift: 0, rise: .35 },
  { t: W(12, 'texted'), do: 'hold', face: 'worried', lookDown: 15 }, gone(L(14)),
  put('st', L(14), [X.m - 9, -15], 90), { t: L(14), do: 'run', path: [[X.m + 2.4, -18.0]], speed: 8.5, face: 'worried', endYaw: 180 }, { t: W(14, 'behind'), do: 'knock', face: 'worried' },
  put('st', L(15), [X.m + 5.2, -18.2], -75), { t: L(15), do: 'idle', face: 'worried' }]);
act(max, [...hidden('st', [7.5, -14], -90, L(8)), { t: L(8), do: 'walk', path: [[2.6, -14]], speed: 8, face: 'determined', endYaw: -70 }, { t: W(8, 'grabbed'), do: 'reach', face: 'grin' }, gone(L(10))]);
act(teacher, [...hidden('st', [-20, -12], 90, L(10)), { t: L(10), do: 'run', path: [[-1.6, -10.6]], speed: 9.5, face: 'determined', endYaw: 0 }, { t: L(11), do: 'wave', face: 'smile' }, gone(L(12)),
  put('st', L(14), [X.m - 13, -12], 100), { t: L(14), do: 'run', path: [[X.m - 8, -12]], speed: 6, face: 'smile', endYaw: 130 }, gone(L(15))]);
act(mail, [...hidden('st', [18, -11], -90, L(10)), { t: L(10), do: 'run', path: [[2.2, -13.6]], speed: 9, face: 'grin', endYaw: -10 }, { t: L(11), do: 'wave', face: 'grin' }, gone(L(12))]);
act(dog, [...hidden('st', [7.5, -15.4], 0, L(10)), { t: L(10), do: 'idle', face: 'grin' }, { t: W(11, 'hot'), do: 'point', face: 'grin' }, gone(L(12))]);
act(mayor, [...hidden('st', [X.m + 2.4, -18.6], -10, W(13, 'mayor') - .3), { t: W(13, 'mayor') - .3, do: 'hold', face: 'neutral', lookDown: 15 }, { t: W(13, 'not'), do: 'shrug', face: 'smile' }, gone(L(14)),
  put('st', L(14), [X.m + 2.0, -20.0], 0), { t: L(14), do: 'gasp', face: 'worried' }, { t: L(15), do: 'reach', face: 'determined' }, { t: tSlam, do: 'reach', face: 'determined', yaw: 60 },
  { t: W(15, 'tapped'), do: 'gasp', face: 'surprised', yaw: 0 }, { t: L(16), do: 'gasp', face: 'worried', yaw: 40 }]);
act(mom, [...hidden('st', [X.m - .5, -19.4], 30, W(15, 'someone') - .05), { t: W(15, 'tapped'), do: 'reach', face: 'determined' }, { t: L(16), do: 'idle', face: 'determined' },
  { t: W(16, 'ignored'), do: 'idle', hidden: true },
  put('kit', W(16, 'already'), [1.0, -4.4], 0), { t: W(16, 'already'), do: 'sit', drop: .3, arms: 'hold', face: 'smile' }, { t: W(16, 'eating'), do: 'eat', face: 'grin' }]);

// ------------------------------------------------------------ frame
function tick(tt) {
  tickBubbles(tt);
  const u = clamp((tt - W(9, 'all') + .1) / .15, 0, 1) * (1 - clamp((tt - W(9, 'all') - .15) / .2, 0, 1));
  finger.position.set(1.3 - u * .5, 7.4 + u * 1.1, 1.2 - u * .6);
  phones.forEach((p) => { p.visible = false; });
  const hold = (i) => { phones[i].visible = true; };
  if (win(tt, L(4), L(5))) { hold(0); hold(2); hold(3); }
  if (win(tt, L(8), W(8, 'grabbed'))) hold(1);
  if (win(tt, W(8, 'grabbed'), L(10))) hold(4);
  if (win(tt, W(12, 'texted'), L(14))) hold(1);
  if (win(tt, W(13, 'mayor') - .3, L(14))) hold(5);
  if (win(tt, L(17), 1e9)) hold(0);
}
const S = (time, set, cam, o = {}) => shot({ t: time, set, look: 'day', cam, each: tick, ...o });
const ins = (z = 20) => ({ pos: [0, 8, z], look: [0, 8, 0], pos2: [0, 8, z - 1.2], fov: 40 });
S(0, 'p0', ins(), { tag: 'hook: a text marked SEEN' });
S(W(0, 'that'), 'st', { pos: [X.b - 1, 4.8, .5], look: [X.b + 5.4, 3.4, -16], fov: 54 }, { tag: 'Zoe sprints to the door' });
S(W(0, 'door') - .02, 'st', { fit: ['zoe'], yaw: -30, height: .6, fov: 40, move: 'push', margin: .4 }, { tag: 'she knocks' });
S(L(1), 'st', { fit: ['B'], yaw: 5, height: .6, fov: 40, move: 'push', margin: .4 }, { tag: 'B opens the door' });
S(W(1, 'boom') - .05, 'st', { fit: ['B', 'rosa', ding], yaw: -12, height: .2, fov: 46 }, { tag: 'boom: ding dong, there they are' });
S(L(2), 'st', { pos: [X.b + 1, 4.6, -2], look: [X.b + 7, 3.4, -15], pos2: [X.b, 4.4, -3], look2: [X.b + 4, 3.4, -17], fov: 48 }, { tag: 'Zoe runs over in pajamas' });
S(W(2, 'pajamas') - .25, 'st', { fit: ['zoe', 'B'], yaw: -14, height: .5, fov: 40, move: 'push' }, { tag: 'in her pajamas' });
S(L(3), 'home', { fit: ['dad', 'gran'], yaw: 8, height: 2.2, fov: 42, move: 'push' }, { tag: 'Grandma on the couch' });
S(W(3, 'lives'), 'home', { on: 'gran', at: 'head', size: 'medium', side: -10, height: .4, move: 'push' }, { tag: 'Grandma lives here now' });
S(L(4), 'st', { fit: ['B', 'zoe', 'kidA', 'kidB'], yaw: 6, height: 1.4, fov: 42, move: 'push' }, { tag: 'everyone types fast' });
S(L(5), 'st', { fit: ['tyler', 'kidA', 'kidB'], yaw: 0, height: 1.6, fov: 42 }, { tag: 'everyone except Tyler' });
S(W(5, 'popular'), 'st', { on: 'tyler', at: 'head', size: 'medium', side: 12, height: .4, move: 'push' }, { tag: 'the most popular kid' });
S(L(6), 'p1', ins(), { tag: 'a hundred new texts' });
S(W(6, 'never'), 'st', { fit: ['tyler'], yaw: -20, height: .8, fov: 40, move: 'push' }, { tag: 'he never opens one' });
S(L(7), 'st', { on: 'tyler', at: 'head', size: 'medium', side: -18, height: .3, move: 'push' }, { tag: 'it does not count' });
S(L(8), 'st', { fit: ['tyler', 'max'], yaw: 5, height: 1.2, fov: 42 }, { tag: 'Max walks up' });
S(W(8, 'grabbed'), 'st', { fit: ['tyler', 'max'], yaw: 25, height: .8, fov: 40, move: 'push' }, { tag: 'Max grabs the phone' });
S(L(9), 'p2', ins(), { tag: 'tap OPEN ALL' });
S(L(10), 'st', { pos: [8, 9, 6], look: [-6, 3, -13], fov: 52 }, { ext: 34, tag: 'the whole town runs' });
S(W(10, 'house') - .2, 'st', { pos: [1, 7, 6], look: [0, 4, -16], fov: 50 }, { ext: 34, tag: 'to his house' });
S(L(11), 'st', { fit: ['kidA', 'kidB'], yaw: 15, height: 1, fov: 40, move: 'push' }, { tag: 'kids' });
S(W(11, 'teachers'), 'st', { fit: ['teacher'], yaw: 0, height: .6, fov: 40, move: 'push' }, { tag: 'teachers' });
S(W(11, 'mailman') - .15, 'st', { fit: ['mail'], yaw: -5, height: .6, fov: 40, move: 'push' }, { tag: 'the mailman' });
S(W(11, 'hot') - .35, 'st', { fit: [cart, 'dog'], yaw: 0, height: 1.5, fov: 42, move: 'push' }, { tag: 'the hot dog guy' });
S(L(12), 'st', { fit: ['tyler', tHouse.win[2]], yaw: -8, height: .6, fov: 42 }, { tag: 'Tyler jumps out the window' });
S(W(12, 'texted'), 'p3', ins(), { tag: 'he texts HELP' });
S(W(13, 'mayor') - .3, 'st', { fit: ['mayor'], yaw: -15, height: .5, fov: 40, move: 'push' }, { tag: 'the mayor reads' });
S(W(13, 'opened') + .25, 'p4', ins(19), { tag: 'SEEN by the mayor' });
S(W(13, 'not'), 'st', { on: 'mayor', at: 'head', size: 'medium', side: -15, height: .2, move: 'push' }, { tag: 'no answer' });
S(L(14), 'st', { pos: [X.m - 6, 7, 6], look: [X.m - 3, 3, -16], fov: 50 }, { ext: 30, tag: 'Tyler runs to the mayor' });
S(W(14, 'behind') - .1, 'st', { pos: [X.m - 3, 6, 4.5], look: [X.m - 2.2, 4.4, -16], fov: 50 }, { ext: 30, tag: 'all of us behind him' });
S(L(15), 'st', { fit: ['mayor', 'tyler'], yaw: -8, height: .4, fov: 42, move: 'push' }, { tag: 'the mayor tries to slam it' });
S(W(15, 'someone') - .05, 'st', { fit: ['mayor', 'mom'], yaw: -4, height: .3, fov: 40, move: 'push' }, { tag: 'a tap on the shoulder' });
S(L(16), 'st', { on: 'mom', at: 'head', size: 'medium', side: -45, height: .4, move: 'push' }, { tag: 'his own mom' });
S(W(16, 'ignored'), 'p5', ins(), { tag: 'ignored on Tuesday' });
S(W(16, 'already'), 'kit', { pos: [-.4, 6.6, 13.5], look: [-.6, 1.7, -3], pos2: [-.4, 6.4, 12.4], fov: 42 }, { tag: 'mom eats his cereal' });
S(L(17), 'st', { on: 'B', at: 'chest', size: 'full', zoom: 1.2, side: 0, move: 'push', amt: .06, height: .5, lookY: .3 }, { tag: 'B asks the viewer' });
