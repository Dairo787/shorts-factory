// cinema
const me = cast('me', 'hero'), mina = cast('mina', 'friend', { shirt: '#e86bb0' });
const gran = cast('gran', 'gran'), mayor = cast('mayor', 'boss', { shirt: '#2b3f8c' });
const kid = cast('kid', 'kid', { shirt: '#4caf50' }), man = cast('man', 'stranger');
const t1 = cast('t1', 'stranger', { shirt: '#f28c28' }), t2 = cast('t2', 'kid', { shirt: '#29b6c9' });

const street = place('street'), yard = place('yard'), bedroom = place('bedroom'), plaza = place('plaza');
const park = place('park'), living = place('livingroom'), forest = place('forest'), lake = place('lake');

// The town gate: two stone towers and a beam, with a green lamp on top. Open in the middle.
const gate = thing((g) => {
  const stone = plastic('#8d8f98'), dark = plastic('#5d606b');
  for (const x of [-4.6, 4.6]) { box(g, stone, x, 4, 0, 1.4, 8, 1.4); box(g, dark, x, 8.3, 0, 1.8, .6, 1.8); }
  box(g, plastic('#7a4a2a'), 0, 8.6, 0, 10.6, 1.2, 1);
  sph(g, plastic('#3ee06a'), 0, 9.7, 0, .6);
});
const bus = thing((g) => {
  const yellow = plastic('#f5b800'), glass = plastic('#bfe6ff'), black = plastic('#1d1d22');
  box(g, yellow, 0, 2.6, 0, 4.4, 3.8, 10);
  box(g, glass, 0, 3.4, 5.02, 3.6, 1.4, .1);
  for (const z of [-3.4, -1.4, .6, 2.6]) { box(g, glass, 2.22, 3.4, z, .1, 1.2, 1.5); box(g, glass, -2.22, 3.4, z, .1, 1.2, 1.5); }
  box(g, black, 0, 1.4, 5.05, 4.4, .3, .1);
  for (const x of [-2.1, 2.1]) for (const z of [-3.2, 3.2]) cyl(g, black, x, .8, z, .8, .5).rotation.z = Math.PI / 2;
});
const postcard = thing((g) => {
  box(g, plastic('#ffffff'), 0, 1.2, 0, 3.2, 2.2, .08);
  box(g, plastic('#4fb3f0'), 0, 1.6, .05, 3, 1.2, .02);
  box(g, plastic('#f2d27a'), 0, .7, .05, 3, .8, .02);
  sph(g, plastic('#ffd23a'), .9, 1.85, .08, .3);
  box(g, plastic('#2e9e4a'), -1, .95, .07, .2, .9, .02);
  sph(g, plastic('#2e9e4a'), -1, 1.45, .07, .35);
});
const bag = thing('bag', { color: '#7b4bd1' }), phone = thing('phone'), hat = thing('hat', { color: '#2b2b33' });
const basket = thing((g) => { box(g, plastic('#b5782f'), 0, .5, 0, 1.8, 1, 1.2); box(g, plastic('#e04b4b'), 0, 1.05, 0, 1.9, .1, 1.3); });
const sandwich = thing('sandwich'), cup = thing('cup'), ball = thing('ball', { color: '#e8463a' });

// Line 0: the rule
shot(0, street, { light: 'morning', sign: 'ONE IN\nONE OUT', who: [me.stand('front_left', { face: 'worried', look: gate })] });
shot(w('leave'), street, { light: 'morning', cam: { on: gate, size: 'full' }, who: [], with: [gate.at('center')], fx: [fx.sparkle('center', .4)] });
shot(w('someone'), street, { light: 'morning', cam: 'follow', with: [gate.at('center')], who: [man.walk('back', 'front', { hold: bag, face: 'smile' })] });
// Line 1: one in, boom, one out
shot(L(1), street, { light: 'morning', cam: 'low', with: [gate.at('center')], who: [t1.walk('back', 'center', { face: 'smile' }), kid.stand('front_right', { look: t1, face: 'hopeful' })] });
shot(w('town', 2), street, { light: 'morning', cam: { on: kid, size: 'close' }, who: [kid.gasp('front_right', { face: 'surprised' })] });
shot(w('boom'), street, { light: 'morning', cam: { on: gate, size: 'medium' }, who: [], with: [gate.at('center')], fx: [fx.flash(.05), fx.sparkle('center', .2)] });
shot(w('lets'), street, { light: 'morning', cam: 'lead', with: [gate.at('center')], who: [kid.run('front', 'back', { face: 'laugh' })] });
// Line 2: visiting Grandma for one week
shot(L(2), yard, { light: 'day', door: 'open', who: [me.carry('path', { hold: bag, face: 'smile' }), gran.wave('step', { face: 'smile', look: me })] });
shot(w('grandma'), yard, { light: 'day', cam: { on: gran, size: 'close' }, who: [gran.hug('step', { face: 'laugh' })] });
shot(w('week'), yard, { light: 'day', cam: 'pull', who: [me.proud('left', { hold: bag, face: 'grin' }), gran.nod('right', { look: me, face: 'smile' })] });
// Line 3: three months later
shot(L(3), bedroom, { light: 'evening', sign: 'DAY NINETY', who: [me.slump('center', { face: 'sad' })] });
shot(w('months'), bedroom, { light: 'evening', cam: { on: me, size: 'close' }, who: [me.think('center', { face: 'cry' })] });
shot(w('nobody'), street, { light: 'fog', cam: 'fly', with: [gate.at('center')], who: [] });
shot(w('visits'), plaza, { light: 'fog', crowd: 'calm', who: [me.slump('center', { face: 'sad' })] });
// Line 4: begging Mina
shot(L(4), bedroom, { light: 'lamp', who: [me.phone('bed', { face: 'hopeful' })] });
shot(w('mina'), living, { light: 'room', cam: { on: mina, size: 'close' }, who: [mina.phone('center', { face: 'smile' })] });
shot(w('could'), bedroom, { light: 'lamp', cam: 'push', who: [me.cheer('center', { face: 'grin' })] });
// Line 5: Mina walks in
shot(L(5), street, { light: 'sunrise', cam: 'follow', with: [gate.at('center')], who: [mina.walk('back', 'front_right', { face: 'grin' })] });
shot(w('walked'), street, { light: 'sunrise', cam: { on: gate, size: 'full' }, with: [gate.at('center')], who: [mina.wave('front_right', { look: me, face: 'smile' }), me.cheer('front_left', { hold: bag, face: 'laugh' })], fx: [fx.sparkle('center', .2)] });
shot(w('turn'), street, { light: 'sunrise', cam: { on: me, size: 'close' }, who: [me.proud('front_left', { hold: bag, face: 'grin' })] });
// Line 6: the mayor cuts in
shot(L(6), street, { light: 'sunrise', cam: 'lead', who: [mayor.run('far_right', 'front_right', { wear: hat, face: 'determined' })] });
shot(w('mayor'), street, { light: 'sunrise', cam: { on: mayor, size: 'close' }, who: [mayor.stand('center', { wear: hat, face: 'grin' })] });
shot(w('pushed'), street, { light: 'sunrise', cam: 'over', who: [mayor.push('front', { wear: hat, look: me, face: 'angry' }), me.fall('front_left', { face: 'surprised' })], fx: [fx.dust('front_left', .3)] });
shot(w('ran'), street, { light: 'sunrise', cam: 'follow', with: [gate.at('center')], who: [mayor.run('front', 'back', { wear: hat, face: 'laugh' })] });
shot(w('first'), street, { light: 'sunrise', cam: { on: me, size: 'close' }, who: [me.gasp('front_left', { face: 'surprised' })] });
// Line 7: vacation from this boring town
shot(L(7), forest, { light: 'day', who: [mayor.talk('center', { wear: hat, face: 'laugh' })] });
shot(w('vacation'), forest, { light: 'day', cam: { on: mayor, size: 'medium' }, who: [mayor.dance('center', { wear: hat, face: 'laugh' })] });
shot(w('boring'), plaza, { light: 'dusk', cam: 'pull', crowd: 'calm', who: [gran.slump('center', { face: 'sad' })] });
// Line 8: Mina is stuck too, and mad
shot(L(8), plaza, { light: 'sunset', cam: 'push', who: [mina.slump('left', { face: 'sad' }), me.slump('right', { face: 'sad' })] });
shot(w('stuck'), street, { light: 'dusk', cam: { on: gate, size: 'full' }, with: [gate.at('center')], who: [mina.knock('front', { face: 'worried' })] });
shot(w('mad'), street, { light: 'dusk', cam: { on: mina, size: 'close' }, who: [mina.angry('center', { face: 'angry' })] });
// Line 9: the picture of the quiet park
shot(L(9), living, { light: 'evening', who: [mina.think('left', { face: 'determined' }), me.sit('sofa_right', { look: mina })] });
shot(w('posted'), living, { light: 'evening', cam: { on: mina, size: 'medium' }, who: [mina.type('center', { hold: phone, face: 'grin' })] });
shot(w('quiet'), park, { light: 'morning', cam: 'orbit', who: [mayor.sit('bench', { face: 'smile' })] });
shot(w('online'), park, { light: 'morning', cam: { on: mayor, size: 'close' }, who: [mayor.read('bench', { face: 'smile' })] });
// Line 10: the post
shot(L(10), plaza, { light: 'night', sign: 'BEST PICNIC\nCOME VISIT!', who: [mina.point('center', { face: 'grin' })] });
shot(w('world'), plaza, { light: 'night', cam: { on: mina, size: 'medium' }, who: [mina.cheer('center', { face: 'laugh' })], fx: [fx.confetti(.2)] });
// Line 11: the bus
shot(L(11), street, { light: 'sunrise', cam: 'low', with: [gate.at('center'), bus.fly({ spot: 'back', dz: -12 }, 'center', { secs: 2.4, arc: 0 })], who: [] });
shot(w('fifty'), street, { light: 'sunrise', cam: { on: bus, size: 'full' }, with: [bus.at('center')], who: [] });
shot(w('drove'), street, { light: 'morning', crowd: 'cheer', cam: 'low', with: [gate.at('back')], who: [t1.cheer('left', { face: 'laugh' }), t2.wave('right', { face: 'grin' })] });
// Line 12: fifty stuck townspeople out
shot(L(12), street, { light: 'morning', cam: 'follow', with: [gate.at('center')], who: [kid.run('front', 'back', { face: 'laugh' }), man.run('front_right', 'back_right', { face: 'laugh' })] });
shot(w('townspeople'), plaza, { light: 'morning', crowd: 'cheer', cam: 'pull', who: [gran.cheer('center', { hold: bag, face: 'laugh' })] });
shot(w('grandma', 2), street, { light: 'morning', cam: 'lead', with: [gate.at('center')], who: [mina.run('front_left', 'back_left', { face: 'laugh' }), me.run('front', 'back', { face: 'laugh' }), gran.run('front_right', 'back_right', { face: 'laugh' })] });
shot(w('first', 2), street, { light: 'morning', cam: { on: me, size: 'close' }, who: [me.cheer('center', { face: 'laugh' })], fx: [fx.confetti(.2)] });
// Line 13: we pass the mayor
shot(L(13), forest, { light: 'golden', cam: 'follow', who: [me.walk('far_left', 'left', { face: 'grin' }), mina.walk('far_left', 'center', { face: 'grin' })] });
shot(w('passed'), forest, { light: 'golden', cam: 'over', who: [mayor.walk('far_right', 'right', { wear: hat, face: 'sad' }), me.stand('left', { look: mayor })] });
shot(w('vacation', 2), forest, { light: 'golden', cam: { on: mayor, size: 'close' }, who: [mayor.slump('right', { wear: hat, face: 'sad' })] });
// Line 14: he missed his quiet park
shot(L(14), forest, { light: 'golden', cam: 'push', who: [mayor.talk('right', { wear: hat, look: mina, face: 'hopeful' }), mina.think('left', { look: mayor })] });
shot(w('park', 2), park, { light: 'morning', cam: 'fly', who: [] });
// Line 15: the park is full and they are stuck
shot(L(15), park, { light: 'day', crowd: 'cheer', cam: 'orbit', who: [t1.eat('left', { hold: sandwich, face: 'laugh' }), t2.dance('right', { face: 'laugh' })], with: [basket.at('center')] });
shot(w('loud'), park, { light: 'day', crowd: 'cheer', cam: { on: t2, size: 'medium' }, who: [t2.jump('center', { face: 'laugh' })] });
shot(w('leave', 3), street, { light: 'day', cam: { on: gate, size: 'full' }, with: [gate.at('center')], who: [t1.knock('center', { face: 'worried' })] });
shot(w('people'), street, { light: 'day', cam: { on: t1, size: 'close' }, who: [t1.shiver('center', { face: 'worried' })] });
// Line 16: the mayor walks back in, one tourist out
shot(L(16), street, { light: 'sunset', cam: 'follow', with: [gate.at('center')], who: [mayor.walk('back', 'front_left', { wear: hat, face: 'smile' })] });
shot(w('only', 2), street, { light: 'sunset', cam: 'lead', with: [gate.at('center')], who: [t1.run('front_right', 'back', { face: 'laugh' })] });
shot(w('forty'), park, { light: 'sunset', crowd: 'cheer', cam: 'pull', who: [mayor.slump('center', { wear: hat, face: 'sad' }), t2.eat('left', { hold: sandwich, face: 'laugh' })], with: [basket.at('right')] });
shot(w('picnic', 2), park, { light: 'sunset', cam: { on: mayor, size: 'close' }, who: [mayor.no('center', { wear: hat, face: 'cry' })] });
// Line 17: Grandma at the beach
shot(L(17), lake, { light: 'golden', cam: 'fly', who: [gran.walk('far_left', 'left', { face: 'smile' })] });
shot(w('years'), lake, { light: 'golden', cam: { on: gran, size: 'close' }, who: [gran.cheer('left', { face: 'laugh' })] });
shot(w('beach'), lake, { light: 'sunset', cam: 'crane', who: [gran.dance('pier', { face: 'laugh' })], fx: [fx.splash('water', .3)] });
shot(w('sent'), lake, { light: 'sunset', cam: { on: postcard, size: 'medium' }, who: [gran.give('left', { hold: postcard, face: 'grin' })] });
// Line 18: the postcard
shot(L(18), park, { light: 'sunset', crowd: 'cheer', who: [mayor.read('center', { hold: postcard, wear: hat, face: 'surprised' })] });
shot(w('thanks'), park, { light: 'sunset', cam: { on: postcard, size: 'close' }, who: [], with: [postcard.at('center', { y: 2.5 })] });
shot(w('enjoy'), park, { light: 'sunset', crowd: 'cheer', cam: { on: mayor, size: 'close' }, who: [mayor.angry('center', { hold: postcard, wear: hat, face: 'angry' })] });
// Line 19: the question
shot(L(19), street, { light: 'golden', cam: 'crane', sign: 'ONE IN\nONE OUT', who: [me.wave('left', { face: 'grin' }), mina.wave('right', { face: 'grin' })] });
shot(w('send'), street, { light: 'golden', cam: { on: me, size: 'close' }, who: [me.point('center', { face: 'grin' })] });

snd(w('leave'), 'sparkle', { db: -12 });
snd(w('boom'), 'ding', { db: -6 });
snd(w('lets'), 'whoosh', { db: -10 });
snd(w('grandma') + .2, 'door_open', { db: -12 });
snd(w('months'), 'wind', { db: -12 });
snd(w('nobody'), 'wind', { db: -10 });
snd(w('mina'), 'ding', { db: -12 });
snd(w('walked'), 'ding', { db: -6 });
snd(w('pushed') + .3, 'thud', { db: -8 });
snd(w('ran') + .4, 'whoosh', { db: -10 });
snd(w('vacation') + .2, 'boom_party', { db: -14 });
snd(w('stuck'), 'tap', { db: -10 });
snd(w('posted'), 'tap', { db: -12 });
snd(w('quiet'), 'duck', { db: -14 });
snd(w('world'), 'pop', { db: -10 });
snd(L(11), 'truck_engine', { db: -8 });
snd(w('fifty'), 'skid', { db: -10 });
snd(w('drove'), 'crowd_cheer', { db: -10 });
snd(w('townspeople'), 'crowd_cheer', { db: -10 });
snd(w('grandma', 2), 'whoosh', { db: -10 });
snd(w('first', 2), 'pop', { db: -12 });
snd(w('passed'), 'owl', { db: -14 });
snd(w('park', 2), 'duck', { db: -12 });
snd(L(15), 'crowd_murmur', { db: -10 });
snd(w('loud'), 'crowd_cheer', { db: -8 });
snd(w('leave', 3), 'tap', { db: -10 });
snd(w('only', 2), 'ding', { db: -8 });
snd(w('forty'), 'crowd_cheer', { db: -12 });
snd(w('beach'), 'splash', { db: -10 });
snd(w('sent'), 'paper', { db: -10 });
snd(w('thanks'), 'paper', { db: -8 });
snd(w('enjoy'), 'crowd_murmur', { db: -12 });
snd(L(19), 'ding', { db: -12 });
