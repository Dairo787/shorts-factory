// cinema
const GREY = { shirt: '#c3c7cc', pants: '#8d9198' };
const me = cast('me', 'hero');
const max = cast('max', 'friend', GREY);
const mum = cast('mum', 'mum', GREY);
const dad = cast('dad', 'dad', GREY);
const mayor = cast('mayor', 'boss', GREY);
const mayorPink = cast('mayorPink', 'boss', { shirt: '#ff7fc0', pants: '#8d9198' });
const red = cast('red', 'neighbour', { shirt: '#d8443a' });
const seller = cast('seller', 'chef', GREY);
const teacher = cast('teacher', 'teacher', GREY);
const kid = cast('kid', 'kid', GREY);
const kid2 = cast('kid2', 'brother', GREY);
const nb = cast('nb', 'neighbour', GREY);
const mumColor = cast('mumColor', 'mum', { shirt: '#3fa7d6' });
const maxColor = cast('maxColor', 'friend', { shirt: '#e2574c' });
const dadColor = cast('dadColor', 'dad', { shirt: '#5cbf60' });

const street = place('street'), plaza = place('plaza'), yard = place('yard'), shop = place('shop');
const bedroom = place('bedroom'), school = place('schoolyard'), classroom = place('classroom');
const cafe = place('kitchen', { name: 'cafeteria' }), living = place('livingroom');

const sirenMaker = () => thing((g) => {
  cyl(g, plastic('#4a4d52'), 0, .12, 0, .55, .25);
  cyl(g, plastic('#e8262a'), 0, .5, 0, .45, .55);
  sph(g, plastic('#ff3b30'), 0, .8, 0, .45);
  box(g, plastic('#ffe9e9'), 0, .6, .42, .3, .25, .08);
});
const siren = sirenMaker(), siren2 = sirenMaker();

const shirtMaker = (color, ducks) => thing((g) => {
  const m = plastic(color);
  box(g, m, 0, 1.4, 0, 2.2, 2.4, .35);
  box(g, m, -1.45, 2.25, 0, 1, .8, .35);
  box(g, m, 1.45, 2.25, 0, 1, .8, .35);
  box(g, plastic('#f4f1ea'), 0, 2.55, .19, .7, .2, .05);
  if (ducks) {
    for (const [x, y] of [[-.6, 2], [.55, 1.75], [-.35, .9], [.6, .65], [0, 1.4]]) {
      sph(g, plastic('#ffd31a'), x, y, .25, .22);
      sph(g, plastic('#ffd31a'), x + .12, y + .22, .25, .14);
      box(g, plastic('#ff8c1a'), x + .3, y + .22, .27, .14, .07, .06);
    }
  }
});
const duckShirt = shirtMaker('#ff6fae', true);
const greyShirts = [0, 1, 2].map(() => shirtMaker('#8c9096', false));
const colorShirts = ['#3fa7d6', '#5cbf60', '#9b59d0'].map((c) => shirtMaker(c, false));

const lolly = thing((g) => {
  cyl(g, plastic('#f4f1ea'), 0, .6, 0, .06, 1.2);
  const d = cyl(g, plastic('#ff4f9a'), 0, 1.35, 0, .45, .15); d.rotation.x = Math.PI / 2;
});
const lollies = [0, 1].map(() => thing((g) => {
  cyl(g, plastic('#f4f1ea'), 0, .6, 0, .06, 1.2);
  const d = cyl(g, plastic('#38c172'), 0, 1.35, 0, .45, .15); d.rotation.x = Math.PI / 2;
}));
const coin = thing('coin'), money = thing('money'), plate = thing('plate'), bag = thing('bag'), bag2 = thing('bag');

// line 0
shot(0, street, { light: 'morning', sign: 'WEAR GREY\nONLY', who: [mum.walk('far_left', 'left', { look: dad }), dad.stand('right', { look: mum, face: 'neutral' }), kid.walk('back_right', 'back', { quiet: true })] });
shot(w('grey'), plaza, { light: 'morning', cam: 'high', who: [mum.walk('left', 'center'), dad.walk('far_right', 'right'), kid.stand('steps'), nb.walk('front_left', 'back_left')] });
// line 1
shot(L(1), yard, { light: 'day', door: 'opens', who: [red.walk('step', 'path', { face: 'smile' })] });
shot(w('boom'), yard, { light: 'day', who: [red.gasp('path', { wear: siren, face: 'surprised' })], fx: [fx.shake(.1)] });
shot(w('top'), yard, { light: 'day', cam: { move: 'push', on: red, size: 'close' }, who: [red.shiver('path', { wear: siren, face: 'worried' })] });
// line 2
shot(L(2), plaza, { light: 'day', sign: 'MAYOR PRICE', who: [mayor.proud('steps', { face: 'grin' }), nb.nod('front_left', { look: mayor }), kid.stand('front_right', { look: mayor })] });
shot(w('shop'), shop, { light: 'room', cam: { move: 'push', on: mayor, size: 'full' }, sign: 'GREY CLOTHES\nONLY HERE', who: [mayor.point('behind', { face: 'grin' })], with: [greyShirts[0].at('shelf_left', { y: 1.5 }), greyShirts[1].at('shelf_right', { y: 1.5 })] });
shot(w('sells'), shop, { light: 'room', cam: { move: 'push', on: greyShirts[2], size: 'close' }, who: [], with: [greyShirts[2].at('counter', { y: 2.2 }), money.at('counter', { dx: 1.8, y: 2.2 })] });
// line 3
shot(L(3), bedroom, { light: 'room', cam: { move: 'push', on: me, size: 'medium' }, who: [me.crossed('center', { look: 'wardrobe', face: 'determined' })], with: [greyShirts[0].at('wardrobe', { y: 2 })] });
shot(w('monday'), street, { light: 'morning', cam: 'follow', who: [me.walk('far_left', 'right', { face: 'determined' })] });
shot(w('yellow'), street, { light: 'morning', cam: { move: 'push', on: me, size: 'close' }, who: [me.proud('center', { face: 'grin' })] });
// line 4
shot(L(4), street, { light: 'morning', cam: 'lead', who: [me.walk('far_right', 'left', { wear: siren, face: 'worried' }), nb.gasp('back_right', { look: me })] });
shot(w('way'), school, { light: 'day', who: [me.run('far_left', 'center', { wear: siren, face: 'worried' }), kid.point('right', { look: me })] });
shot(w('my', 2), classroom, { light: 'room', who: [me.slump('center', { wear: siren, face: 'sad' }), kid.gasp('desk_left', { look: me }), kid2.point('desk_right', { look: me })] });
shot(w('stared'), classroom, { light: 'room', cam: { move: 'push', on: me, size: 'close' }, who: [me.shiver('center', { wear: siren, face: 'worried' })] });
// line 5
shot(L(5), cafe, { light: 'room', cam: { move: 'push', on: max, size: 'full' }, who: [me.sit('seat_left', { wear: siren, look: max, face: 'hopeful' }), max.sit('seat_right', { look: me, face: 'worried' })] });
shot(w('lunch'), cafe, { light: 'room', cam: { move: 'follow', on: max, size: 'medium' }, who: [max.walk('seat_right', 'far_right', { hold: plate, face: 'neutral' }), me.slump('seat_left', { wear: siren, look: max })] });
shot(w('table'), cafe, { light: 'room', cam: { move: 'push', on: me, size: 'close' }, who: [me.sit('seat_left', { wear: siren, face: 'cry' })] });
// line 6
shot(L(6), shop, { light: 'room', cam: { move: 'push', on: me, size: 'full' }, sign: 'CANDY', who: [me.give('counter', { wear: siren2, hold: coin, to: seller, face: 'hopeful' }), seller.crossed('behind', { look: me, face: 'neutral' })], with: [lollies[0].at('shelf_left', { y: 2 }), lollies[1].at('shelf_right', { y: 2 })] });
shot(w('anything'), shop, { light: 'room', cam: { move: 'push', on: seller, size: 'close' }, who: [seller.no('behind', { face: 'neutral' })], with: [lolly.at('counter', { dx: 1.5, y: 2.2 })] });
shot(w('mom'), street, { light: 'day', who: [me.wave('left', { wear: siren, look: mum, face: 'hopeful' }), mum.walk('center', 'far_right', { face: 'neutral' })] });
shot(w('know'), street, { light: 'day', cam: { move: 'push', on: mum, size: 'close' }, who: [mum.no('right', { look: 'far_right', face: 'neutral' })] });
// line 7
shot(L(7), street, { light: 'night', cam: 'follow', who: [me.walk('far_left', 'right', { wear: siren, face: 'determined' })] });
shot(w('house'), yard, { light: 'night', door: 'open', who: [me.walk('path', 'mailbox', { wear: siren, face: 'hopeful' })] });
shot(w('change'), yard, { light: 'night', door: 'open', cam: { move: 'push', on: me, size: 'close' }, who: [me.think('mailbox', { wear: siren, face: 'hopeful' })] });
// line 8
shot(L(8), yard, { light: 'night', door: 'open', cam: 'over', who: [me.sneak('path', 'step', { wear: siren, look: 'door', face: 'worried' })] });
shot(w('dancing'), living, { light: 'lamp', cam: 'orbit', who: [mayorPink.dance('center', { face: 'laugh' })] });
shot(w('pink'), living, { light: 'lamp', cam: { move: 'push', on: mayorPink, size: 'close' }, who: [mayorPink.dance('center', { face: 'grin' })] });
shot(w('ducks'), living, { light: 'lamp', cam: { move: 'push', on: duckShirt, size: 'close' }, who: [], with: [duckShirt.at('center', { y: 1, spin: 1 })] });
// line 9
shot(L(9), living, { light: 'lamp', cam: 'low', who: [mayorPink.jump('tv', { face: 'laugh' })], with: [siren2.at('sofa', { y: 1.4 })] });
shot(w('home'), living, { light: 'lamp', who: [mayorPink.eat('sofa_left', { face: 'smile' })] });
// line 10
shot(L(10), yard, { light: 'night', door: 'open', cam: 'high', who: [me.push('step', { wear: siren, face: 'grin' })] });
shot(w('hid'), yard, { light: 'night', door: 'open', cam: { move: 'orbit', on: me, size: 'full' }, who: [me.hide({ spot: 'mailbox', dx: -1.4 }, { wear: siren, face: 'grin' })] });
shot(w('outside', 2), yard, { light: 'night', cam: { move: 'push', on: me, size: 'close' }, who: [me.hide({ spot: 'mailbox', dx: -1.4 }, { wear: siren, face: 'laugh' })] });
// line 11
shot(L(11), yard, { light: 'night', door: 'open', cam: 'follow', who: [mayorPink.run('door', 'path', { face: 'surprised' })] });
shot(w('siren', 4), yard, { light: 'night', who: [mayorPink.gasp('path', { wear: siren2, face: 'surprised' }), me.hide({ spot: 'mailbox', dx: -1.4 }, { wear: siren, face: 'grin' })], fx: [fx.flash(0), fx.shake(.1)] });
shot(w('top', 2), yard, { light: 'night', cam: { move: 'push', on: mayorPink, size: 'close' }, who: [mayorPink.shiver('path', { wear: siren2, face: 'worried' })] });
// line 12
shot(L(12), street, { light: 'night', cam: 'high', crowd: 'calm', who: [nb.walk('far_left', 'left'), mum.walk('far_right', 'right'), mayorPink.slump('center', { wear: siren2, face: 'sad' })] });
shot(w('mayor', 3), street, { light: 'night', who: [mayorPink.slump('center', { wear: siren2, face: 'cry' }), max.point('left', { look: mayorPink, face: 'laugh' }), mum.gasp('right', { look: mayorPink, face: 'surprised' })] });
// line 13
shot(L(13), plaza, { light: 'sunrise', cam: { move: 'push', on: mayorPink, size: 'full' }, who: [mayorPink.talk('steps', { wear: siren2, face: 'sad' }), dad.crossed('far_left', { look: mayorPink }), nb.crossed('far_right', { look: mayorPink })] });
shot(w('picked'), shop, { light: 'evening', cam: { move: 'push', on: mayor, size: 'close' }, who: [mayor.proud('behind', { hold: money, face: 'grin' })] });
shot(w('everyone', 2), street, { light: 'sunset', cam: 'lead', who: [mum.walk('far_left', 'left', { hold: bag, face: 'sad' }), dad.walk('far_right', 'right', { hold: bag2, face: 'sad' })] });
// line 14
shot(L(14), plaza, { light: 'day', sign: 'VOTE TODAY:\nNO SIRENS', who: [mum.nod('front_left', { look: me }), dad.nod('front_right', { look: me }), me.cheer('front', { wear: siren, face: 'grin' })] });
shot(w('sirens'), plaza, { light: 'day', cam: { move: 'push', on: siren2, size: 'close' }, who: [], with: [siren2.at('center', { y: 1, grow: [1.6, .05] })] });
shot(w('everyone', 3), plaza, { light: 'golden', cam: 'crane', crowd: 'cheer', who: [mumColor.dance('left', { face: 'laugh' }), dadColor.cheer('right', { face: 'grin' }), me.dance('center', { face: 'laugh' })], fx: [fx.confetti(.2)] });
// line 15
shot(L(15), shop, { light: 'room', cam: { move: 'push', on: mayorPink, size: 'full' }, sign: 'FREE CLOTHES', who: [mayorPink.talk('behind', { face: 'sad' })] });
shot(w('free'), shop, { light: 'room', cam: { move: 'pull', on: colorShirts[1], size: 'wide' }, who: [], with: [colorShirts[0].at({ spot: 'center', dx: -4.3 }, { y: 2.4 }), colorShirts[1].at('center', { y: 2.4 }), colorShirts[2].at({ spot: 'center', dx: 4.3 }, { y: 2.4 })] });
// line 16
shot(L(16), school, { light: 'golden', who: [me.proud('left', { face: 'grin' }), maxColor.run('far_right', 'right', { look: me, face: 'hopeful' })] });
shot(w('begs'), school, { light: 'golden', cam: { move: 'push', on: maxColor, size: 'close' }, who: [maxColor.think('right', { look: me, face: 'hopeful' }), me.crossed('left', { look: maxColor })] });
shot(w('hoodie', 2), school, { light: 'golden', cam: { move: 'push', on: me, size: 'close' }, who: [me.no('left', { face: 'laugh' })] });
// line 17
shot(L(17), street, { light: 'sunset', cam: 'crane', crowd: 'cheer', who: [me.wave('center', { face: 'grin' }), mumColor.wave('left', { face: 'smile' }), maxColor.dance('right', { face: 'laugh' })] });

snd(w('boom'), 'siren', { db: -6 });
snd(w('screamed'), 'siren', { db: -10 });
snd(w('class'), 'crowd_murmur', { db: -12 });
snd(w('lunch'), 'plate', { db: -10 });
snd(w('anything'), 'coins', { db: -12 });
snd(w('dancing'), 'boom_party', { db: -12 });
snd(w('doorbell'), 'doorbell', { db: -6 });
snd(w('hid'), 'cloth', { db: -12 });
snd(w('siren', 4), 'siren', { db: -6 });
snd(w('street'), 'crowd_murmur', { db: -10 });
snd(w('picked'), 'coins', { db: -10 });
snd(w('voted'), 'paper', { db: -12 });
snd(w('sirens'), 'pop', { db: -8 });
snd(w('everyone', 3), 'crowd_cheer', { db: -10 });
snd(w('free'), 'sparkle', { db: -10 });
snd(w('begs'), 'whoosh', { db: -12 });
snd(L(17), 'crowd_cheer', { db: -12 });
