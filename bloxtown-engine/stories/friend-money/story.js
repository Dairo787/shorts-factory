// cinema
const me = cast('me', 'hero'), max = cast('max', 'friend', { shirt: '#3d7be0' });
const ann = cast('ann', 'kid', { shirt: '#e2574c' }), tom = cast('tom', 'kid', { shirt: '#4caf50' });
const clerk = cast('clerk', 'stranger');

const plaza = place('plaza'), shop = place('shop'), school = place('schoolyard'), street = place('street');
const park = place('park'), bedroom = place('bedroom'), yard = place('yard'), kitchen = place('kitchen'), living = place('livingroom');

const trampoline = thing((g) => {
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; cyl(g, plastic('#6b6f78'), Math.cos(a) * 2.7, .3, Math.sin(a) * 2.7, .12, .6); }
  cyl(g, plastic('#2f7fe0'), 0, .65, 0, 3, .2);
  cyl(g, plastic('#1d1d22'), 0, .78, 0, 2.6, .06);
});
const fence = thing((g) => {
  const white = plastic('#f4f1e8');
  for (let x = -6; x <= 6; x += 1) if (Math.abs(x) > 1) box(g, white, x, 1.5, 0, .6, 3, .2);
  box(g, white, -4, 1, 0, 5, .3, .3); box(g, white, 4, 1, 0, 5, .3, .3);
  box(g, white, -4, 2.3, 0, 5, .3, .3); box(g, white, 4, 2.3, 0, 5, .3, .3);
  box(g, plastic('#8a5a3a'), 0, 1.5, .05, 2.6, 3, .25);
  box(g, plastic('#f2c230'), .9, 1.6, .25, .35, .45, .15);
});
const gateClose = thing((g) => {
  const white = plastic('#f4f1e8');
  for (const x of [-2.2, -1.5, 1.5, 2.2]) box(g, white, x, 1.5, 0, .5, 3, .2);
  box(g, plastic('#8a5a3a'), 0, 1.5, .05, 2.4, 3, .25);
  box(g, plastic('#f2c230'), .8, 1.6, .25, .5, .6, .2);
  cyl(g, plastic('#f2c230'), .8, 2, .25, .18, .1).rotation.x = Math.PI / 2;
});
const bow = thing((g) => {
  const red = plastic('#e02b3a');
  sph(g, red, -.6, 0, 0, .5); sph(g, red, .6, 0, 0, .5); sph(g, red, 0, 0, .1, .3);
  box(g, red, -.3, -.7, 0, .2, 1, .1); box(g, red, .3, -.7, 0, .2, 1, .1);
});
const card = thing((g) => {
  box(g, plastic('#ff7eb6'), 0, .9, 0, 2, 1.6, .08);
  box(g, plastic('#ffffff'), 0, .9, .06, 1.6, .25, .02);
  sph(g, plastic('#f2c230'), 0, 1.4, .06, .18);
});
const myMoney = thing('money'), maxMoney = thing('money', { color: '#5cbf60' });
const key = thing('key', { color: '#f2c230', scale: 1.4 });
const gift = thing('gift'), cake = thing('cake'), coin = thing('coin'), balloon = thing('balloon');

// Line 0: the rule
shot(0, plaza, { light: 'morning', sign: 'BEST FRIENDS\nSHARE MONEY', crowd: 'calm', who: [me.wave('center', { face: 'grin' })] });
shot(w('best'), plaza, { cam: 'push', who: [ann.hug('left', { look: tom }), tom.hug('right', { look: ann })] });
shot(w('spend'), shop, { light: 'room', who: [tom.give('counter', { hold: coin, to: clerk, face: 'grin' }), clerk.stand('behind', { look: tom }), ann.gasp('left', { look: tom })] });
// Line 1
shot(L(1), school, { light: 'day', who: [ann.point('left', { look: tom, face: 'smile' }), tom.nod('right', { look: ann })] });
shot(w('boom'), school, { cam: { on: tom, size: 'medium' }, who: [tom.cheer('center', { face: 'laugh' })], with: [myMoney.at('front', { drop: 6 })], fx: [fx.flash(.1), fx.confetti(.3)] });
shot(w('buy'), street, { cam: 'follow', who: [tom.walk('far_left', 'right', { hold: balloon, face: 'grin' }), ann.slump('left', { face: 'sad' })] });
// Line 2: me and Max, five hundred each
shot(L(2), bedroom, { light: 'room', who: [me.point('left', { look: max }), max.wave('right', { face: 'grin' })] });
shot(w('max'), bedroom, { cam: { on: max, size: 'close' }, who: [max.talk('right', { look: me, face: 'smile' })] });
shot(w('saved'), bedroom, { cam: 'over', who: [me.proud('left', { hold: myMoney, face: 'grin' }), max.proud('right', { hold: maxMoney, face: 'grin' })] });
// Line 3: Max buys a trampoline with my money
shot(L(3), street, { light: 'day', who: [max.run('far_left', 'right', { hold: myMoney, face: 'grin' })] });
shot(w('spent'), shop, { light: 'room', cam: 'low', who: [max.give('counter', { hold: myMoney, to: clerk, face: 'grin' }), clerk.stand('behind', { look: max })] });
shot(w('trampoline'), yard, { light: 'day', cam: { on: trampoline, size: 'close' }, who: [], with: [trampoline.at('center', { drop: 6 })], fx: [fx.dust('center', .5)] });
// Line 4: he jumps all day
shot(L(4), yard, { cam: 'orbit', who: [max.jump('center', { face: 'laugh' })], with: [trampoline.at('center')] });
shot(w('day'), yard, { light: 'golden', who: [max.jump('center', { face: 'laugh' }), me.crossed('front_left', { look: max, face: 'sad' })], with: [trampoline.at('center')] });
shot(w('never'), yard, { light: 'golden', cam: { on: me, size: 'close' }, who: [me.angry('left', { face: 'angry' })] });
// Line 5: I buy a fence with Max's money
shot(L(5), living, { light: 'evening', who: [me.type('sofa_left', { face: 'determined' }), max.sit('sofa_right', { face: 'neutral' })] });
shot(w('maxs'), shop, { light: 'room', cam: 'push', who: [me.give('counter', { hold: maxMoney, to: clerk, face: 'determined' }), clerk.stand('behind', { look: me })] });
shot(w('fence'), yard, { light: 'day', cam: { on: me, size: 'full' }, who: [me.proud('front_left', { face: 'grin' })], with: [fence.at('center', { drop: 5 })], fx: [fx.dust('center', .4), fx.shake(.5)] });
shot(w('whole'), yard, { cam: { move: 'crane', on: fence, size: 'medium' }, who: [], with: [fence.at('center'), trampoline.at('back')] });
shot(w('keep'), yard, { cam: { on: max, size: 'close' }, who: [max.angry('front_right', { face: 'angry' })], with: [fence.at('back')] });
// Line 6: the key
shot(L(6), street, { light: 'day', who: [me.walk('far_left', 'center', { face: 'grin' })], with: [key.at('center', { drop: 3, delay: .8 })] });
shot(w('key'), street, { cam: { on: key, size: 'close' }, who: [], with: [key.at('center', { spin: 1 })] });
shot(w('max', 3), street, { cam: 'push', who: [max.proud('right', { hold: key, face: 'grin' }), me.gasp('left', { look: max })] });
// Line 7: he locks me out
shot(L(7), yard, { cam: { move: 'follow', on: max, size: 'full' }, who: [max.walk('front_right', 'back_right', { hold: key, face: 'grin' })], with: [fence.at('center')] });
shot(w('locked'), yard, { cam: { on: gateClose, size: 'close' }, who: [], with: [gateClose.at('center')] });
shot(w('kept'), yard, { light: 'golden', cam: { on: max, size: 'full' }, who: [max.jump('back', { face: 'laugh' }), me.gasp('front', { face: 'surprised' })], with: [fence.at('center'), trampoline.at('back')] });
// Line 8: begging at my own gate
shot(L(8), yard, { light: 'golden', cam: { move: 'over', on: me, size: 'full' }, who: [me.knock('front', { face: 'worried' })], with: [fence.at('center')] });
shot(w('beg'), yard, { light: 'golden', cam: { on: me, size: 'close' }, who: [me.think('front', { face: 'cry' })], with: [fence.at('back')] });
shot(w('let'), yard, { light: 'golden', cam: { move: 'crane', on: me, size: 'full' }, who: [me.slump('front_left', { face: 'sad' }), max.jump('back', { face: 'laugh' })], with: [fence.at('center'), trampoline.at('back')] });
// Line 9: not my best friend
shot(L(9), street, { light: 'sunset', who: [me.point('left', { look: max, face: 'angry' }), max.stand('right', { look: me })] });
shot(w('not'), street, { light: 'sunset', cam: { on: me, size: 'close' }, who: [me.no('left', { look: max, face: 'angry' })] });
// Line 10: the card
shot(L(10), street, { light: 'sunset', cam: { on: max, size: 'close' }, who: [max.slump('right', { face: 'sad' })] });
shot(w('card'), street, { light: 'sunset', cam: { on: card, size: 'medium' }, who: [max.give('right', { hold: card, to: me, face: 'sad' })] });
// Line 11: happy birthday
shot(L(11), plaza, { light: 'sunset', sign: 'HAPPY B-DAY\nFROM MAX', who: [me.read('center', { hold: card })] });
shot(w('birthday'), plaza, { light: 'sunset', cam: { on: me, size: 'medium' }, who: [me.gasp('center', { hold: card, face: 'surprised' })], fx: [fx.confetti(.3)] });
shot(w('best', 5), street, { light: 'sunset', cam: 'pull', who: [max.nod('right', { look: me, face: 'hopeful' }), me.stand('left', { hold: card, look: max, face: 'sad' })] });
// Line 12: I forgot my own birthday
shot(L(12), bedroom, { light: 'room', who: [me.angry('center', { face: 'angry' })] });
shot(w('mad'), park, { light: 'day', cam: 'low', who: [me.crossed('bench', { face: 'angry' })] });
shot(w('notice'), kitchen, { light: 'room', cam: { on: cake, size: 'close' }, who: [], with: [cake.at('tabletop')] });
shot(w('but', 2), kitchen, { light: 'room', cam: { on: max, size: 'close' }, who: [max.proud('right', { face: 'smile' })] });
// Line 13: he bought it for me and tested it
shot(L(13), shop, { light: 'room', who: [max.carry('center', { hold: gift, face: 'smile' }), clerk.wave('behind', { look: max })] });
shot(w('money', 5), shop, { light: 'room', cam: 'pull', who: [max.give('counter', { hold: myMoney, to: clerk, face: 'smile' })] });
shot(w('jumped', 2), yard, { light: 'day', cam: 'orbit', who: [max.jump('center', { face: 'determined' })], with: [trampoline.at('center')] });
shot(w('day', 2), yard, { light: 'day', cam: { on: max, size: 'close' }, who: [max.think('left', { face: 'determined' })], with: [trampoline.at('right')] });
shot(w('sure'), yard, { light: 'day', cam: 'low', who: [max.nod('center', { face: 'smile' })], with: [trampoline.at('back')] });
// Line 14: friends again
shot(L(14), yard, { light: 'sunset', who: [me.hug('left', { look: max }), max.hug('right', { look: me })] });
shot(w('best', 6), yard, { light: 'sunset', cam: { move: 'push', on: me, size: 'medium' }, who: [me.cheer('left', { face: 'laugh' }), max.cheer('right', { face: 'laugh' })], fx: [fx.sparkle('center', .3)] });
shot(w('jumped', 3), yard, { light: 'sunset', cam: 'crane', who: [me.jump('left', { face: 'laugh' }), max.jump('right', { face: 'laugh' })], with: [trampoline.at('back')] });
// Line 15: Max's birthday is next week
shot(L(15), kitchen, { light: 'evening', cam: { move: 'push', size: 'medium' }, who: [me.eat('left', { look: max }), max.talk('right', { look: me, face: 'grin' })] });
shot(w('next'), kitchen, { light: 'evening', cam: { on: me, size: 'medium' }, who: [me.gasp('center', { face: 'surprised' })] });
shot(w('already'), yard, { light: 'sunset', cam: { move: 'fly', on: fence, size: 'full' }, who: [], with: [fence.at('center')] });
shot(w('money', 6), living, { light: 'evening', cam: { on: me, size: 'close' }, who: [me.think('center', { face: 'worried' })] });
// Line 16: the bow
shot(L(16), street, { light: 'day', cam: 'follow', who: [me.carry('far_left', { hold: bow, face: 'grin' })] });
shot(w('tied'), yard, { light: 'day', cam: { on: me, size: 'full' }, who: [me.push('front', { face: 'determined' })], with: [fence.at('center'), bow.at('center', { y: 3.7, delay: .4 })] });
shot(w('bow'), yard, { light: 'day', cam: { on: bow, size: 'medium' }, who: [], with: [fence.at('center'), bow.at('center', { y: 3.7, spin: .5 })] });
shot(w('told', 2), yard, { light: 'day', crowd: 'cheer', who: [me.proud('front_left', { face: 'grin' }), max.cheer('front_right', { face: 'laugh' })], with: [fence.at('back'), bow.at('back', { y: 3.7 })], fx: [fx.confetti(.4)] });
// Line 17: the question
shot(L(17), street, { light: 'golden', cam: 'crane', who: [me.wave('left', { face: 'grin' }), max.wave('right', { face: 'grin' })] });
shot(w('best', 7), street, { light: 'golden', cam: { on: me, size: 'close' }, who: [me.talk('left', { face: 'grin' })] });

snd(w('boom'), 'coins', { db: -8 });
snd(w('spent'), 'coins', { db: -8 });
snd(w('trampoline') + .4, 'thud', { db: -8 });
snd(L(4) + .3, 'pop', { db: -12 });
snd(w('day') + .3, 'pop', { db: -12 });
snd(w('maxs'), 'coins', { db: -8 });
snd(w('fence') + .3, 'hammer', { db: -8 });
snd(w('fence') + 1.0, 'hammer', { db: -10 });
snd(L(6) + .9, 'clink', { db: -8 });
snd(w('locked'), 'latch', { db: -6 });
snd(w('kept') + .3, 'pop', { db: -12 });
snd(w('let') + .3, 'pop', { db: -12 });
snd(w('card'), 'paper', { db: -8 });
snd(w('birthday'), 'sparkle', { db: -10 });
snd(w('notice'), 'ding', { db: -12 });
snd(w('money', 5), 'coins', { db: -10 });
snd(w('jumped', 2) + .3, 'pop', { db: -12 });
snd(w('jumped', 3) + .3, 'pop', { db: -12 });
snd(w('dinner'), 'munch', { db: -12 });
snd(w('already'), 'wind', { db: -12 });
snd(w('bow'), 'cloth', { db: -8 });
snd(w('told', 2), 'crowd_cheer', { db: -10 });
