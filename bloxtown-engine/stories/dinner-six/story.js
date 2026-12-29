// cinema
const me = cast('me', 'hero'), mum = cast('mum', 'mum'), dad = cast('dad', 'dad');
const ben = cast('ben', 'grandpa', { shirt: '#4f8f6a' }), old = cast('old', 'gran', { shirt: '#9a6fb0' });
const sad = cast('sad', 'stranger'), rose = cast('rose', 'neighbour');

const kitchen = place('kitchen'), bens = place('kitchen', { name: 'benKitchen' }), hall = place('hallway');
const street = place('street'), yard = place('yard'), park = place('park'), plaza = place('plaza');

const rockPile = (g) => {
  cyl(g, plastic('#f4f4f4'), 0, .1, 0, .9, .2);
  const d = plastic('#6f7278'), l = plastic('#9a9ea6');
  sph(g, d, -.3, .5, 0, .4); sph(g, l, .3, .48, .1, .36); sph(g, d, 0, .95, 0, .34); sph(g, l, .05, .45, -.35, .3);
};
const rocks = thing(rockPile), rocksL = thing(rockPile), rocksR = thing(rockPile);
const soup = thing((g) => {
  cyl(g, plastic('#f4f4f4'), 0, .3, 0, .75, .6); cyl(g, plastic('#f08a24'), 0, .62, 0, .65, .06);
  box(g, plastic('#c9ccd2'), .55, .85, 0, .12, .7, .12);
});
const pot = thing((g) => {
  cyl(g, plastic('#c93a2c'), 0, .8, 0, 1.1, 1.6); cyl(g, plastic('#f08a24'), 0, 1.62, 0, .95, .08);
  for (const a of [-1.3, 1.3]) box(g, plastic('#33363d'), a, 1.2, 0, .45, .25, .5);
});
const shoes = thing((g) => {
  const red = plastic('#d8362a'), white = plastic('#f4f4f4');
  for (const x of [-1.2, 1.2]) {
    box(g, white, x, .15, 0, 2, .3, 1); box(g, red, x, .55, 0, 1.9, .5, .9); box(g, red, x - .5, 1.15, 0, .9, .7, .9);
    for (const d of [0, .35, .7]) box(g, white, x + d - .1, .86, 0, .14, .12, .8);
  }
});
const lock = thing((g) => {
  const s = plastic('#c9ccd2'), y = plastic('#f2b824');
  box(g, y, 0, .7, 0, 1.4, 1.2, .5);
  box(g, s, -.45, 1.65, 0, .22, .8, .22); box(g, s, .45, 1.65, 0, .22, .8, .22); box(g, s, 0, 2.05, 0, 1.12, .22, .22);
  box(g, plastic('#33363d'), 0, .7, .27, .22, .45, .06);
});
const clock = thing((g) => {
  const k = plastic('#23252b');
  cyl(g, k, 0, .1, 0, .1, .1);
  for (let i = 0; i < 24; i++) sph(g, plastic('#c93a2c'), Math.sin(i * Math.PI / 12) * 1.75, 2 + Math.cos(i * Math.PI / 12) * 1.75, 0, .3);
  box(g, plastic('#fbf7ee'), 0, 2, -.1, 2.7, 2.7, .2); box(g, plastic('#fbf7ee'), 0, 2, -.12, 3.4, 1.6, .2); box(g, plastic('#fbf7ee'), 0, 2, -.14, 1.6, 3.4, .2);
  for (let i = 0; i < 12; i++) sph(g, k, Math.sin(i * Math.PI / 6) * 1.35, 2 + Math.cos(i * Math.PI / 6) * 1.35, .05, .09);
  box(g, k, 0, 2.6, .1, .14, 1.25, .08); box(g, plastic('#c93a2c'), 0, 1.6, .16, .34, .85, .08); sph(g, k, 0, 2, .2, .2);
});
const chair = thing((g) => {
  const m = plastic('#b0713c'), leg = plastic('#6a4122');
  box(g, m, 0, 1.6, 0, 1.8, .3, 1.8); box(g, m, 0, 3, -.8, 1.8, 2.6, .3);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, leg, a * .7, .75, b * .7, .25, 1.5, .25);
});
const herChair = thing((g) => {
  const m = plastic('#e7879f'), leg = plastic('#6a4122');
  box(g, m, 0, 1.6, 0, 1.8, .3, 1.8); box(g, m, 0, 3, -.8, 1.8, 2.6, .3);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, leg, a * .7, .75, b * .7, .25, 1.5, .25);
});
const stool = thing('stool');
const table = thing((g) => {
  const m = plastic('#b0713c');
  box(g, m, 0, 2.2, 0, 4.4, .35, 2.2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, m, a * 1.9, 1.05, b * .85, .3, 2.1, .3);
});
const win = thing((g) => {
  const f = plastic('#f4f4f4');
  box(g, plastic('#c9a06a'), 0, 3.6, -.25, 7, 7.2, .2);
  box(g, plastic('#1f3560'), 0, 4, 0, 3, 3, .15);
  for (const x of [-1.6, 0, 1.6]) box(g, f, x, 4, .1, .22, 3.4, .22);
  box(g, f, 0, 5.6, .1, 3.4, .22, .22); box(g, f, 0, 2.4, .1, 3.4, .3, .5);
});

const miniTable = thing((g) => {
  const m = plastic('#b0713c');
  box(g, m, 0, 0, 0, 2, .2, 1.1);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, m, a * .85, -.5, b * .4, .15, .8, .15);
});
const miniPot = thing((g) => { cyl(g, plastic('#c93a2c'), 0, .4, 0, .5, .8); cyl(g, plastic('#f08a24'), 0, .82, 0, .42, .06); });
const chairShape = (g) => {
  const m = plastic('#e7879f');
  box(g, m, 0, .7, 0, .9, .15, .9); box(g, m, 0, 1.4, -.4, .9, 1.3, .15);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, m, a * .35, .35, b * .35, .12, .7, .12);
};
const miniChair = thing(chairShape), miniChair2 = thing(chairShape);
const onPlates = (more = {}) => [[rocksL, -1.4], [rocks, 0], [rocksR, 1.4]].map(([pile, dx]) => pile.at({ spot: 'table', dx }, { y: 1.9, scale: 1.15, ...more }));

// line 0: the rule
shot(0, kitchen, { light: 'evening', sign: 'DINNER\nAT SIX', who: [me.sit('seat_left', { face: 'smile' }), mum.sit('seat_right', { face: 'smile' }), dad.sit('seat_back', { face: 'smile' })] });
shot(w('family'), kitchen, { light: 'evening', cam: { move: 'push', size: 'medium' }, who: [mum.give('left', { hold: soup, to: dad }), dad.sit('seat_back', { face: 'grin' })] });
shot(w('dinner'), kitchen, { light: 'evening', cam: { on: clock, size: 'close' }, who: [], with: [clock.at('center', { y: 1.5 })] });

// line 1: one empty chair
shot(L(1), kitchen, { cam: { on: chair, size: 'medium' }, who: [mum.point('left', { look: 'center', face: 'worried' })], with: [chair.at('center')] });
shot(w('boom'), kitchen, { cam: { move: 'push', on: rocks, size: 'medium' }, who: [], with: onPlates({ drop: 5 }), fx: [fx.shake(.45)] });
shot(w('table'), kitchen, { who: [mum.gasp('left', { face: 'surprised' }), dad.gasp('right', { face: 'surprised' })], with: onPlates() });

// line 2: sneaking out
shot(L(2), hall, { light: 'evening', door: 'opens', who: [me.sneak('left', 'door', { face: 'determined' })] });
shot(w('house'), street, { light: 'dusk', cam: 'follow', who: [me.run('far_left', 'right', { face: 'determined' })] });

// line 3: rocks three nights
shot(L(3), kitchen, { light: 'room', cam: { on: chair, size: 'medium' }, who: [], with: [chair.at('center', { spin: .4 })] });
shot(w('mom', 1), kitchen, { who: [mum.angry('left', { face: 'worried' }), dad.slump('right', { face: 'sad' })], with: [chair.at('center')] });
shot(w('monday'), kitchen, { light: 'room', cam: { move: 'push', on: rocks, size: 'medium' }, who: [], with: onPlates({ drop: 3 }) });
shot(w('tuesday'), kitchen, { light: 'evening', who: [dad.no('left', { face: 'sad' })], with: onPlates() });
shot(w('wednesday'), kitchen, { light: 'night', cam: { on: mum, size: 'medium' }, who: [mum.stand('center', { face: 'cry' })], with: [chair.at('left')] });

// line 4: dad locks the door
shot(L(4), hall, { light: 'room', door: 'closes', who: [dad.push('door', { face: 'determined' }), me.stand('left', { face: 'surprised', look: dad })] });
shot(w('locked'), hall, { light: 'room', cam: { move: 'push', on: lock, size: 'close' }, who: [], with: [lock.at('door', { y: 2, drop: 3 })] });
shot(w('hid'), hall, { light: 'room', who: [dad.carry('center', { hold: shoes, face: 'grin' }), me.gasp('left', { look: dad })] });
shot(w('shoes'), hall, { light: 'room', cam: { on: shoes, size: 'medium' }, who: [], with: [shoes.at('center', { y: 1.4 })] });

// line 5: out the window
shot(L(5), kitchen, { light: 'night', who: [me.jump({ spot: 'center', dz: -1 }, { face: 'determined' })], with: [win.at({ spot: 'center', dz: -2.6 })] });
shot(w('window'), yard, { light: 'night', cam: { on: me, size: 'full' }, who: [me.jump('back_left', { face: 'grin' })] });
shot(w('anyway'), street, { light: 'night', cam: { on: me, size: 'full' }, who: [me.sneak('left', 'center', { face: 'worried' })] });

// line 6: followed
shot(L(6), street, { light: 'night', cam: 'lead', who: [mum.walk('far_left', 'left', { face: 'determined' }), dad.walk({ spot: 'far_left', dx: 3 }, { spot: 'center', dx: 1.5 }, { face: 'determined' })] });
shot(w('followed'), street, { light: 'night', who: [me.walk('center', 'far_right'), mum.sneak('far_left', 'left', { look: me }), dad.sneak('far_left', { spot: 'left', dx: 2 }, { look: me })] });

// line 7: the knock
shot(L(7), yard, { light: 'night', who: [me.knock('door'), mum.hide('left', { face: 'surprised', look: me }), dad.hide('far_left', { face: 'surprised', look: me })] });
shot(w('neighbor'), yard, { light: 'sunset', door: 'opens', who: [ben.wave('door', { face: 'smile' }), me.wave({ spot: 'step', dx: -2, dz: 1 }, { look: ben })] });

// line 8: her empty chair
shot(L(8), bens, { light: 'lamp', who: [ben.sit('seat_left', { face: 'sad' })], with: [herChair.at('right')] });
shot(w('died'), bens, { light: 'lamp', cam: { move: 'push', on: ben, size: 'close' }, who: [ben.stand('center', { face: 'cry' })] });
shot(w('since'), bens, { light: 'evening', cam: { on: herChair, size: 'medium' }, who: [], with: [herChair.at('center')] });
shot(w('turned'), bens, { light: 'lamp', cam: { on: rocks, size: 'close' }, who: [], with: [rocks.at('center', { y: 1.6, drop: 4 })], fx: [fx.dust('center', .4)] });

// line 9: I sit in her chair
shot(L(9), bens, { light: 'lamp', who: [me.walk('far_left', 'center', { face: 'hopeful' }), ben.stand('right', { look: me, face: 'hopeful' })], with: [herChair.at('left')] });
shot(w('sat'), bens, { light: 'lamp', who: [me.sit('seat_right', { face: 'smile' }), ben.sit('seat_left', { face: 'surprised', look: me })], with: [herChair.at('seat_right')] });
shot(w('so', 2), bens, { light: 'room', cam: { on: soup, size: 'close' }, who: [], with: [soup.at('center', { y: 1.6, scale: 1.4 })] });
shot(w('finally'), bens, { light: 'room', cam: { on: ben, size: 'close' }, who: [ben.eat('center', { face: 'grin' })] });

// line 10: the secret
shot(L(10), bens, { light: 'lamp', who: [ben.talk('right', { look: me, face: 'worried' }), me.nod('left', { look: ben })] });
shot(w('tell'), bens, { light: 'lamp', cam: { on: me, size: 'close' }, who: [me.think('center', { face: 'worried' })] });
shot(w('hates'), bens, { light: 'evening', cam: { on: ben, size: 'close' }, who: [ben.no('center', { face: 'sad' })] });

// line 11: mum cries
shot(L(11), yard, { light: 'night', who: [mum.stand('center', { face: 'surprised' }), dad.stand('right', { look: mum, face: 'worried' })] });
shot(w('got', 2), yard, { light: 'night', cam: { move: 'push', on: mum, size: 'close' }, who: [mum.stand('center', { face: 'cry' })] });
shot(w('walked'), street, { light: 'night', who: [mum.walk('center', 'far_left', { face: 'cry' }), dad.stand('right', { look: mum })] });

// line 12: they bring the table
shot(L(12), street, { light: 'golden', cam: 'follow', who: [mum.walk('left', 'right', { face: 'determined', hold: miniPot }), dad.walk({ spot: 'far_left', dx: 1 }, 'center', { face: 'smile', hold: miniTable })] });
shot(w('kitchen', 2), yard, { light: 'golden', who: [mum.point('right', { face: 'grin' }), dad.push('left', { face: 'smile' })], with: [table.at('center', { drop: 4 })], fx: [fx.dust('center', .4)] });
shot(w('giant'), yard, { light: 'golden', cam: { move: 'push', on: pot, size: 'close' }, who: [], with: [pot.at('center', { y: 1 })] });

// line 13: part of the family
shot(L(13), bens, { light: 'room', who: [ben.sit('seat_left', { face: 'grin' }), me.sit('seat_right', { face: 'grin' }), mum.stand('back_left', { face: 'smile' }), dad.give('back_right', { hold: soup, to: ben })] });
shot(w('ben', 2), bens, { light: 'room', cam: { on: ben, size: 'close' }, who: [ben.cheer('center', { face: 'laugh' })], fx: [fx.sparkle('center', .5)] });

// line 14: the town hears
shot(L(14), plaza, { light: 'morning', crowd: 'calm', who: [rose.talk('left', { face: 'surprised' }), old.gasp('right', { look: rose })] });
shot(w('every', 4), park, { light: 'sunset', who: [sad.sit('bench', { face: 'sad' })] });
shot(w('wanted'), street, { light: 'sunset', cam: 'lead', who: [sad.walk('left', 'right', { face: 'hopeful', hold: miniChair }), old.walk({ spot: 'far_left', dx: 1 }, 'center', { face: 'hopeful', hold: miniChair2 })] });

// line 15: forty people
shot(L(15), yard, { light: 'sunset', sign: 'FAMILY\nOF FORTY', crowd: 'cheer', who: [me.cheer('left'), ben.cheer('right', { face: 'grin' }), sad.cheer('far_left', { face: 'grin' }), old.cheer('far_right', { face: 'grin' }), rose.cheer('back', { face: 'laugh' })], with: [table.at('center'), pot.at('center', { y: 2.4, scale: .7 })] });
shot(w('if'), yard, { light: 'golden', cam: { on: clock, size: 'close' }, who: [], with: [clock.at('center', { y: 1.5 })] });
shot(w('all', 2), yard, { light: 'golden', cam: 'high', crowd: 'calm', who: [me.gasp('left'), ben.gasp('right', { face: 'surprised' })], with: [table.at('center'), rocksL.at({ spot: 'center', dx: -1.3 }, { y: 2.4, drop: 2 }), rocks.at('center', { y: 2.4, drop: 2.5 }), rocksR.at({ spot: 'center', dx: 1.3 }, { y: 2.4, drop: 3 })], fx: [fx.shake(.5)] });

// line 16: tonight mum is late
shot(L(16), yard, { light: 'sunset', who: [me.slump('left', { face: 'sad' }), dad.no('right', { face: 'sad' })], with: [table.at('center'), rocks.at('center', { y: 2.4, scale: 1.3 })] });
shot(w('rocks', 5), yard, { light: 'golden', cam: { move: 'push', on: rocks, size: 'medium' }, who: [], with: [table.at('center'), rocks.at('center', { y: 2.4, scale: 1.3 })] });
shot(w('mom', 3), street, { light: 'night', who: [mum.run('far_left', 'center', { face: 'grin' }), rose.run({ spot: 'far_left', dx: -2 }, 'left', { face: 'surprised' })] });
shot(w('looking'), street, { light: 'night', cam: { move: 'push', size: 'medium' }, who: [mum.wave('left', { face: 'grin' }), rose.stand('right', { face: 'hopeful', look: mum })] });

// line 17: question
shot(L(17), bens, { light: 'golden', who: [me.stand('left', { face: 'smile' })], with: [chair.at('right')] });
shot(w('who'), bens, { light: 'golden', cam: { move: 'pull', size: 'medium' }, who: [me.think('left', { face: 'hopeful' })], with: [herChair.at('center')] });

snd(w('six'), 'ding', { db: -6 });
snd(w('boom'), 'rock_hit', { db: -6 });
snd(w('monday'), 'rock_hit', { db: -10 });
snd(w('tuesday'), 'rock_hit', { db: -10 });
snd(w('locked'), 'latch', { db: -8 });
snd(w('turned'), 'rock_hit', { db: -10 });
snd(w('finally'), 'munch', { db: -10 });
snd(w('family', 2), 'sparkle', { db: -12 });
snd(w('forty'), 'crowd_cheer', { db: -12 });
snd(w('all', 2), 'rock_hit', { db: -6 });
