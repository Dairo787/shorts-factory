// cinema
const me = cast('me', 'hero'), mum = cast('mum', 'mum'), max = cast('max', 'friend');
const mayor = cast('mayor', 'boss', { shirt: '#6b3fa0', hair: 'short', hairColor: '#d8d8d8' });
const gran = cast('gran', 'gran'), chef = cast('chef', 'chef'), cop = cast('cop', 'police'), nb = cast('nb', 'neighbour');

const kitchen = place('kitchen'), yard = place('yard'), street = place('street'), plaza = place('plaza');
const park = place('park'), living = place('livingroom'), mayorYard = place('yard', { name: 'mayorYard' });

const paper = plastic('#fff6e0'), ink = plastic('#c9a36a'), seal = plastic('#e0524a');
const card = (g, x, y, z, k) => {
  box(g, paper, x, y, z, 2 * k, 1.3 * k, .12);
  for (const f of [-1, 1]) {
    for (let i = 0; i < 9; i++) box(g, ink, x + (i - 4) * .22 * k, y + (.55 - .14 * (4 - Math.abs(i - 4))) * k, z + f * .08, .2 * k, .14 * k, .04);
    box(g, seal, x, y - .04 * k, z + f * .11, .36 * k, .36 * k, .06);
  }
};
const envelope = (k = 1) => thing((g) => card(g, 0, .65 * k, 0, k));
const inv = envelope(), e2 = envelope(.8), e3 = envelope(.8), e4 = envelope(.8), big = envelope(1.4);
const held = envelope(.7), held2 = envelope(.7), held3 = envelope(.7);
const pile = thing((g) => {
  [[-1.6, .5, 0], [0, .5, .3], [1.6, .5, 0], [-.8, 1.4, -.1], [.9, 1.5, .1], [0, 2.4, -.2], [-2.3, 1.1, -.4], [2.3, 1.2, -.4], [.2, 3.3, -.5]].forEach(([x, y, z]) => card(g, x, y, z, .9));
});
const redone = thing((g) => {
  card(g, 0, 1.3, 0, 2);
  box(g, plastic('#3a3f4a'), -.6, .55, .2, 1.6, .16, .04);
  box(g, seal, -.6, .55, .24, 2, .09, .04);
  box(g, plastic('#6b3fa0'), .9, .55, .2, 1, .32, .06);
});

const calendar = thing((g) => {
  box(g, plastic('#ffffff'), 0, 1.3, 0, 2.4, 2.2, .2);
  box(g, plastic('#d8433b'), 0, 2.6, 0, 2.4, .5, .25);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) box(g, plastic('#8a8f99'), -.8 + c * .53, 1.9 - r * .55, .12, .28, .28, .05);
  for (let a = 0; a < 12; a++) sph(g, plastic('#e01818'), .26 + Math.cos(a / 12 * 6.283) * .34, 1.35 + Math.sin(a / 12 * 6.283) * .34, .2, .09);
});
const cake = thing('cake'), bigCake = thing('cake', { scale: 1.4 });
const candle = thing((g) => {
  cyl(g, plastic('#7ec8f2'), 0, .6, 0, .16, 1.2);
  sph(g, plastic('#ff8a1f'), 0, 1.4, 0, .2); sph(g, plastic('#ffd23a'), 0, 1.62, 0, .13); sph(g, plastic('#ffd23a'), 0, 1.78, 0, .07);
});
const bucket = thing('bucket', { scale: 1.6 });
const plate = thing((g) => { cyl(g, plastic('#ffffff'), 0, .1, 0, 1, .18); cyl(g, plastic('#d5dbe6'), 0, .2, 0, .65, .06); });

// 0: the rule
shot(0, plaza, { light: 'morning', sign: 'INVITE\nEVERYONE', crowd: 'calm', who: [me.stand('center', { face: 'worried' })] });
shot(w('invite'), plaza, { cam: 'crane', who: [me.think('center'), mayor.point('left', { look: me })], crowd: 'calm', sign: 'INVITE\nEVERYONE' });
// 1
shot(L(1), kitchen, { light: 'room', cam: { on: calendar, size: 'close' }, who: [], with: [calendar.at('seat_back', { y: 2.4 })] });
shot(w('boom'), kitchen, { cam: { on: inv, size: 'medium' }, who: [], with: [inv.at('center', { y: 3, spin: 1 })], fx: [fx.flash(0), fx.sparkle('center', .1)] });
shot(w('every'), street, { light: 'day', who: [gran.gasp('left', { hold: held }), chef.wave('center', { hold: held2 }), cop.cheer('right', { hold: held3 })] });
// 2: last year
shot(L(2), yard, { light: 'sunset', cam: 'high', crowd: 'cheer', who: [me.no('center', { face: 'worried' }), chef.type('left', { quiet: true }), gran.jump('right')] });
shot(w('ate'), yard, { light: 'sunset', who: [chef.eat('left', { hold: cake }), cop.eat('right'), me.gasp('center', { look: chef })] });
shot(w('all'), yard, { light: 'sunset', cam: { on: me, size: 'medium' }, who: [me.slump('center', { face: 'sad' })] });
shot(w('candle'), yard, { light: 'sunset', cam: { on: candle, size: 'close' }, who: [], with: [plate.at('center'), candle.at('center', { y: .2 })] });
// 3: the secret plan
shot(L(3), park, { light: 'golden', who: [me.sneak('far_left', 'center', { face: 'determined' })] });
shot(w('secret'), park, { light: 'golden', cam: { on: me, size: 'close' }, who: [me.point('center', { face: 'grin' })] });
shot(w('only'), park, { light: 'golden', who: [me.talk('left', { look: max }), max.cheer('right')] });
// 4
shot(L(4), kitchen, { light: 'room', who: [me.no('left'), mum.wave('right', { face: 'grin' })], with: [calendar.at('seat_back', { y: 2.4 })] });
shot(w('mom'), kitchen, { cam: { on: mum, size: 'close' }, who: [mum.point('right', { look: calendar })], with: [calendar.at('seat_back', { y: 2.4 })] });
shot(w('circled'), kitchen, { cam: { on: calendar, size: 'close' }, who: [], with: [calendar.at('seat_back', { y: 2.4 })], fx: [fx.sparkle('seat_back', .3)] });
// 5
shot(L(5), kitchen, { who: [me.gasp('left'), mum.cheer('right')], with: [pile.at('front', { drop: 7 })], fx: [fx.smoke('front', 0)] });
shot(w('pile'), kitchen, { cam: { on: pile, size: 'medium' }, who: [], with: [pile.at('front')] });
shot(w('ready'), kitchen, { cam: 'high', who: [me.think('left', { face: 'worried' })], with: [pile.at('center'), e2.fly('center', 'right', { secs: 1.4, arc: 3 })] });
// 6: the bucket
shot(L(6), kitchen, { cam: 'high', who: [me.carry('left', { hold: held, face: 'determined' })], with: [bucket.at('center'), e2.at('center', { y: 1.6 }), e3.fly('far_right', 'center', { secs: 1, arc: 3 })] });
shot(w('jumped'), kitchen, { cam: { on: bucket, size: 'full' }, who: [], with: [bucket.at('center'), e2.fly('center', 'left', { secs: 1.4, arc: 6 }), e3.fly('center', 'right', { secs: 1.6, arc: 5 }), e4.fly('center', 'front', { secs: 1.8, arc: 6 })], fx: [fx.dust('center', 0)] });
// 7: change the address
shot(L(7), kitchen, { light: 'lamp', cam: { move: 'push', on: me, size: 'close' }, who: [me.think('left', { face: 'determined' })] });
shot(w('changed'), kitchen, { light: 'room', cam: { on: redone, size: 'medium' }, who: [], with: [redone.at('front', { y: 2 })], fx: [fx.sparkle('front', .5)] });
shot(w('mayor'), mayorYard, { light: 'day', sign: 'MAYOR BELL', cam: 'high', who: [mayor.stand('left', { wear: thing('hat') })] });
// 8: everyone marches past
shot(L(8), yard, { light: 'golden', who: [me.cheer('center', { face: 'grin' })] });
shot(w('watched'), street, { light: 'golden', cam: 'follow', who: [gran.walk('far_left', 'right'), chef.walk('left', 'far_right'), cop.walk('back_left', 'back_right'), nb.walk('front_left', 'front_right')] });
shot(w('past'), street, { light: 'golden', cam: 'high', who: [gran.walk('left', 'right', { hold: held }), chef.walk('far_left', 'center', { hold: held2 }), nb.walk('back_left', 'back_right', { hold: held3 })] });
// 9: cake at home
shot(L(9), kitchen, { light: 'evening', who: [mum.carry('right', { hold: cake }), me.stand('left', { face: 'hopeful' })] });
shot(w('cake', 2), kitchen, { light: 'evening', cam: { on: cake, size: 'close' }, who: [], with: [cake.at('seat_back', { y: 2.4 })] });
shot(w('waited'), kitchen, { light: 'evening', who: [me.sit('seat_left', { face: 'hopeful' })], with: [cake.at('seat_back', { y: 2.4 })] });
// 10: Max never came
shot(L(10), kitchen, { light: 'night', cam: { on: me, size: 'close' }, who: [me.sit('seat_left', { face: 'sad' })] });
shot(w('came'), street, { light: 'dusk', who: [max.walk('left', 'far_right', { face: 'smile' })], with: [inv.at('left', { y: 3 })] });
shot(w('changed', 2), street, { light: 'day', cam: { on: redone, size: 'medium' }, who: [], with: [redone.at('center', { y: 2 })] });
shot(w('invitation', 2), kitchen, { light: 'lamp', who: [me.gasp('left', { face: 'surprised' })], fx: [fx.shake(.2)] });
// 11: run there
shot(L(11), kitchen, { light: 'evening', who: [me.carry('center', { hold: cake, face: 'determined' })] });
shot(w('ran'), street, { light: 'dusk', cam: 'lead', who: [me.run('far_left', 'right', { hold: cake, face: 'worried' })] });
shot(w('find'), mayorYard, { light: 'dusk', sign: 'MAYOR BELL', who: [me.walk('far_left', 'left', { hold: cake })] });
// 12: the party
shot(L(12), mayorYard, { light: 'sunset', sign: 'MAYOR BELL', crowd: 'cheer', cam: 'high', who: [mayor.stand('left', { wear: thing('hat'), face: 'surprised' })] });
shot(w('party', 3), mayorYard, { light: 'sunset', cam: 'high', crowd: 'cheer', who: [gran.cheer('left', { look: mayor }), mayor.stand('center', { wear: thing('hat') }), chef.dance('right')] });
shot(w('max', 5), mayorYard, { light: 'sunset', cam: { on: max, size: 'close' }, who: [max.cheer('left', { look: mayor, face: 'laugh' })] });
shot(w('singing'), mayorYard, { light: 'sunset', who: [max.dance('left', { look: mayor }), mayor.stand('center', { wear: thing('hat'), face: 'smile' }), me.gasp('right', { hold: cake })] });
// 13: happy tears
shot(L(13), mayorYard, { light: 'sunset', cam: { move: 'push', on: mayor, size: 'close' }, who: [mayor.stand('center', { wear: thing('hat'), face: 'cry' })] });
shot(w('ever'), park, { light: 'night', who: [mayor.sit('bench', { face: 'sad' })], with: [cake.at('left', { y: 0 })] });
shot(w('come'), mayorYard, { light: 'sunset', crowd: 'cheer', who: [mayor.cheer('center', { wear: thing('hat'), face: 'cry' })] });
// 14: the cake goes
shot(L(14), mayorYard, { light: 'sunset', who: [me.think('left', { look: mayor }), mayor.stand('right', { wear: thing('hat'), face: 'hopeful', look: me })] });
shot(w('gave'), mayorYard, { light: 'sunset', who: [me.give('left', { hold: cake, to: mayor }), mayor.stand('right', { wear: thing('hat'), face: 'grin' })] });
shot(w('whole', 3), mayorYard, { light: 'sunset', cam: { on: mayor, size: 'close' }, who: [mayor.eat('right', { hold: cake, face: 'laugh', wear: thing('hat') })] });
// 15: the thank-you
shot(L(15), living, { light: 'lamp', who: [mayor.point('left', { wear: thing('hat'), look: calendar, face: 'grin' })], with: [calendar.at('right', { y: 0 })] });
shot(w('circled', 2), living, { light: 'lamp', cam: { on: calendar, size: 'full' }, who: [], with: [calendar.at('center', { grow: [1.4, 1.8] })], fx: [fx.sparkle('center', .2)] });
shot(w('second'), mayorYard, { light: 'night', who: [me.gasp('left'), mayor.wave('right', { wear: thing('hat'), face: 'grin' })] });
// 16: they all come back
shot(L(16), street, { light: 'morning', cam: 'pull', who: [gran.walk('far_right', 'left'), chef.walk('right', 'far_left'), max.run('back_right', 'back_left'), mayor.walk('front_right', 'front_left', { wear: thing('hat') })] });
shot(w('town', 5), yard, { light: 'day', crowd: 'cheer', sign: 'PARTY\nTODAY', who: [me.stand('door', { face: 'worried' })] });
shot(w('house', 3), yard, { light: 'day', crowd: 'cheer', cam: 'crane', who: [me.no('center', { face: 'surprised' }), gran.wave('left'), mayor.dance('right', { wear: thing('hat') })] });
shot(w('no', 1), yard, { light: 'day', cam: { on: me, size: 'medium' }, who: [me.no('center', { face: 'sad', hold: plate })] });
// 17: question
shot(L(17), yard, { light: 'golden', who: [me.point('center', { face: 'smile' })], crowd: 'calm' });
shot(w('hate'), yard, { light: 'golden', cam: 'high', crowd: 'calm', who: [me.think('center', { face: 'grin' }), mayor.wave('right', { wear: thing('hat') }), max.wave('left')] });
snd(w('lit'), 'pop', { db: -12 });
