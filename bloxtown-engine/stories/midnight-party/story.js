// cinema
const me = cast('me', 'hero');
const mum = cast('mum', 'mum'), dad = cast('dad', 'dad'), gran = cast('gran', 'gran');
const leo = cast('leo', 'friend', { shirt: '#3b7dd8' });
const bell = cast('bell', 'boss', { glasses: true });
const kid1 = cast('kid1', 'kid', { shirt: '#5bbf6a' }), kid2 = cast('kid2', 'kid', { shirt: '#9b6bd6' });

const plaza = place('plaza'), street = place('street'), bedroom = place('bedroom'), park = place('park');
const yard = place('yard'), school = place('schoolyard'), leoYard = place('yard', { name: 'leoYard' });

// my bedroom window at night: white frame, dark blue glass, a yellow moon
const windowFrame = thing((g) => {
  const frame = plastic('#f7f4ee'), glass = plastic('#1d2b55');
  box(g, glass, 0, 3, 0, 3.6, 3.2, .1);
  box(g, frame, 0, 1.3, .05, 4, .25, .3); box(g, frame, 0, 4.7, .05, 4, .25, .3);
  box(g, frame, -1.9, 3, .05, .25, 3.6, .3); box(g, frame, 1.9, 3, .05, .25, 3.6, .3);
  box(g, frame, 0, 3, .05, .18, 3.4, .25); box(g, frame, 0, 3, .05, 3.6, .18, .25);
  sph(g, plastic('#f6e27a'), .9, 4, .1, .35);
});
// black binoculars
const binoculars = thing((g) => {
  const black = plastic('#22232b'), lens = plastic('#7fb8ef');
  for (const x of [-.32, .32]) { cyl(g, black, x, .5, 0, .22, .8).rotation.x = Math.PI / 2; cyl(g, lens, x, .5, .41, .16, .04).rotation.x = Math.PI / 2; }
  box(g, black, 0, .5, 0, .4, .14, .3);
});
// ice cream cone with a pink scoop
const makeCone = () => (g) => {
  cyl(g, plastic('#d9a35b'), 0, .5, 0, .06, 1, { r2: .32 });
  sph(g, plastic('#f48fb1'), 0, 1.15, 0, .38); sph(g, plastic('#c0392b'), 0, 1.55, 0, .1);
};
const cone = thing(makeCone()), cone2 = thing(makeCone()), cone3 = thing(makeCone());
// dad's long brown coat, laid out flat
const coat = thing((g) => {
  const brown = plastic('#8a5a34');
  box(g, brown, 0, 2, 0, 1.8, 3.4, .3);
  const l = box(g, brown, -1.15, 2.7, 0, .5, 2, .3); l.rotation.z = -.35;
  const r = box(g, brown, 1.15, 2.7, 0, .5, 2, .3); r.rotation.z = .35;
  for (const y of [1.2, 2, 2.8]) sph(g, plastic('#f2c230'), 0, y, .18, .1);
  box(g, plastic('#6b4224'), 0, 3.6, .1, 1.2, .4, .2);
});
// Leo on my shoulders under the coat: one very tall grown-up (Leo's face and hat on top, my sneakers at the bottom)
const tall = thing((g) => {
  const brown = plastic('#8a5a34');
  box(g, plastic('#2f3442'), -.35, .7, 0, .45, 1.4, .45); box(g, plastic('#2f3442'), .35, .7, 0, .45, 1.4, .45);
  box(g, plastic('#f2c230'), -.35, .1, .1, .55, .25, .7); box(g, plastic('#f2c230'), .35, .1, .1, .55, .25, .7);
  box(g, brown, 0, 4.1, 0, 2.1, 5.4, 1.1);
  box(g, brown, -1.3, 4.9, 0, .5, 3, .5); box(g, brown, 1.3, 4.9, 0, .5, 3, .5);
  for (const y of [2.4, 3.6, 4.8, 6]) sph(g, plastic('#f2c230'), 0, y, .58, .12);
  box(g, plastic('#6b4224'), 0, 6.9, 0, 1.6, .4, 1.2);
  box(g, plastic('#f2c79a'), 0, 7.7, 0, 1.2, 1.2, 1.1);
  sph(g, plastic('#22232b'), -.25, 7.85, .56, .09); sph(g, plastic('#22232b'), .25, 7.85, .56, .09);
  box(g, plastic('#22232b'), 0, 7.4, .56, .4, .08, .02);
  cyl(g, plastic('#3a3d46'), 0, 8.35, 0, .95, .12); cyl(g, plastic('#3a3d46'), 0, 8.75, 0, .6, .8);
});
const ball = thing('ball', { color: '#e2574c' });
const clock = thing('clock');
const bag = thing('bag', { color: '#3b7dd8' });

const N = (s) => ({ light: 'night', ...s });

// 0 In this town, nobody is allowed outside after midnight.
shot(0, plaza, N({ sign: 'NOBODY OUT\nAT NIGHT', who: [me.stand('front', { face: 'worried' })] }));
shot(w('nobody'), plaza, N({ cam: { on: clock, size: 'close' }, who: [], with: [clock.at('center', { y: 2, spin: 1 })] }));
// 1 Step out one minute late, and boom, your name lights up on the town hall board.
shot(L(1), yard, N({ door: 'opens', who: [kid1.walk('door', 'path', { face: 'worried' })] }));
shot(w('boom'), plaza, N({ sign: 'OUT LATE:\nYOUR NAME', cam: 'push', who: [kid1.gasp('front', { face: 'surprised' })], fx: [fx.flash(.1)] }));
shot(w('lights'), plaza, N({ sign: 'OUT LATE:\nYOUR NAME', cam: 'crane', crowd: 'calm', who: [kid1.slump('center', { face: 'sad' })] }));
// 2 My best friend Leo went out once for his ball, and his name stayed up there for a week.
shot(L(2), street, { light: 'dusk', who: [leo.run('far_left', 'right', { face: 'determined' })], with: [ball.fly('left', 'far_right', { arc: 1 })] });
shot(w('ball'), street, { light: 'dusk', cam: { on: ball, size: 'close' }, who: [], with: [ball.at('curb', { spin: 2 })] });
shot(w('name', 2), plaza, { light: 'day', sign: 'OUT LATE:\nLEO', who: [leo.slump('left', { face: 'sad' }), me.stand('right', { look: leo })] });
shot(w('for', 2), school, { light: 'day', who: [leo.slump('center', { face: 'cry' }), kid1.point('right', { face: 'laugh', look: leo }), kid2.cheer('left', { face: 'laugh' })] });
// 3 Last night I woke up at two and looked out my window.
shot(L(3), bedroom, N({ cam: 'high', who: [me.sleep('bed')] }));
shot(w('woke'), bedroom, N({ cam: { on: clock, size: 'close' }, who: [], with: [clock.at('bedside', { y: 1.5 })] }));
shot(w('looked'), bedroom, N({ who: [me.stand('center', { face: 'surprised', look: 'back' })], with: [windowFrame.at('back')] }));
// 4 My mom, my dad and my grandma were walking down the street in their pajamas.
shot(L(4), street, N({ cam: { on: mum, size: 'full' }, who: [mum.sneak('far_left', 'center', { face: 'grin' })] }));
shot(w('dad'), street, N({ cam: 'follow', who: [dad.sneak('far_left', 'left', { face: 'grin' }), mum.sneak('left', 'right', { face: 'grin' })] }));
shot(w('grandma'), street, N({ cam: { move: 'push', on: gran, size: 'close' }, who: [gran.walk('left', 'center', { face: 'laugh' })] }));
shot(w('street'), street, N({ who: [mum.walk('left', 'far_right'), dad.walk('center', 'far_right'), gran.walk('far_left', 'right')] }));
// 5 From my window, I could see the board, but their names never lit up.
shot(L(5), bedroom, N({ cam: { on: me, size: 'close' }, who: [me.think('center', { face: 'worried', look: 'back' })], with: [windowFrame.at('back')] }));
shot(w('board', 2), plaza, N({ sign: 'OUT LATE:\nNOBODY', who: [mum.walk('far_left', 'left'), dad.walk('left', 'center'), gran.walk('center', 'right')] }));
shot(w('never'), bedroom, N({ cam: 'low', who: [me.gasp('center', { face: 'surprised' })], with: [windowFrame.at('back')] }));
// 6 So the next night, I watched them with my dad's binoculars.
shot(L(6), bedroom, { light: 'dark', who: [me.stand('center', { hold: binoculars, face: 'determined' })], with: [windowFrame.at('back')] });
shot(w('with'), bedroom, { light: 'dark', cam: { on: binoculars, size: 'close' }, who: [], with: [binoculars.at('desk', { y: 2.5, spin: 1 })] });
// 7 They walked into the park, where every grown-up in town was dancing and eating ice cream.
shot(L(7), park, N({ cam: 'follow', who: [mum.walk('far_left', 'left'), dad.walk('far_left', 'center'), gran.walk('left', 'right')] }));
shot(w('every'), park, N({ crowd: 'cheer', cam: 'orbit', who: [dad.dance('left', { face: 'laugh' }), mum.dance('right', { face: 'laugh' })], fx: [fx.confetti(.2)] }));
shot(w('eating'), park, N({ cam: { on: gran, size: 'close' }, who: [gran.eat('bench', { hold: cone, face: 'grin' })] }));
// 8 Through the binoculars, I read the mayor's sign on the gate, and it said, grown-ups only, the board cannot see tall people.
shot(L(8), bedroom, { light: 'dark', cam: { move: 'push', on: me, size: 'close' }, who: [me.stand('center', { hold: binoculars, face: 'surprised' })], with: [windowFrame.at('back')] });
shot(w('mayors'), park, N({ sign: 'MAYOR BELL\nPARTY', who: [bell.proud('front_left', { face: 'grin' })] }));
shot(w('grownups'), park, N({ sign: 'GROWN-UPS\nONLY', crowd: 'calm', who: [bell.point('left', { face: 'grin' })] }));
shot(w('cannot'), park, N({ sign: 'TALL PEOPLE\nARE SAFE', who: [bell.point('front_left', { face: 'laugh', look: 'right' })] }));
// 9 So Leo slept over, sat on my shoulders under my dad's long coat, and we looked like one tall grown-up.
shot(L(9), bedroom, { light: 'lamp', who: [leo.walk('right', 'center', { hold: bag, face: 'grin' }), me.wave('left', { face: 'grin', look: leo })] });
shot(w('sat'), bedroom, { light: 'lamp', cam: 'over', who: [me.stand('left', { face: 'determined', look: leo }), leo.carry('right', { hold: coat, face: 'grin' })] });
shot(w('coat'), bedroom, { light: 'lamp', cam: { on: coat, size: 'close' }, who: [], with: [coat.at('bed', { y: 1.4 })] });
shot(w('looked', 2), bedroom, { light: 'lamp', cam: { on: tall, size: 'full' }, who: [], with: [tall.at('center', { spin: 1 })] });
// 10 At midnight, we walked right out the door, and the board stayed dark.
shot(L(10), yard, N({ door: 'opens', cam: 'low', who: [], with: [tall.fly('door', 'path', { arc: 0 })] }));
shot(w('right'), street, N({ cam: 'follow', who: [], with: [tall.fly('far_left', 'right', { arc: 0 })] }));
shot(w('board', 4), plaza, N({ sign: 'OUT LATE:\nNOBODY', cam: 'push', who: [] }));
// 11 We even danced with my mom, and she had no idea.
shot(L(11), park, N({ crowd: 'cheer', cam: { on: tall, size: 'wide' }, who: [mum.dance('left', { face: 'laugh', look: 'right' })], with: [tall.at('right', { spin: 2 })] }));
shot(w('she'), park, N({ cam: { on: mum, size: 'close' }, who: [mum.dance('left', { face: 'laugh' })] }));
// 12 Then Leo sneezed and fell off my shoulders, and right away our names lit up on the board.
shot(L(12), park, N({ cam: { on: tall, size: 'medium' }, who: [], with: [tall.at('center')], fx: [fx.shake(.2)] }));
shot(w('fell'), park, N({ cam: 'high', who: [leo.fall('right', { face: 'surprised' }), me.gasp('left', { face: 'surprised' })], with: [coat.at('center')], fx: [fx.dust('right', .3)] }));
shot(w('names', 2), plaza, N({ sign: 'OUT LATE:\nLEO + ME', cam: 'push', who: [], fx: [fx.flash(.05)] }));
// 13 In the morning, every kid at school asked why we were out, so we told them about the party.
shot(L(13), school, { light: 'morning', cam: 'lead', who: [kid1.run('far_left', 'left'), kid2.run('far_right', 'right'), me.stand('center', { face: 'worried' })] });
shot(w('asked'), school, { light: 'morning', cam: { on: kid1, size: 'close' }, who: [kid1.talk('left', { look: me, face: 'surprised' })] });
shot(w('told'), school, { light: 'morning', who: [me.talk('center', { face: 'grin' }), leo.point('right', { face: 'grin' }), kid2.gasp('left')] });
// 14 That night, every kid in town came to the park, and the grown-ups had to share their ice cream.
shot(L(14), street, { light: 'dusk', who: [kid1.run('far_left', 'right'), me.run('left', 'far_right', { face: 'grin' }), kid2.run('far_left', 'center')] });
shot(w('park', 2), park, N({ crowd: 'cheer', cam: 'orbit', who: [me.dance('left', { face: 'laugh' }), leo.jump('center', { face: 'laugh' }), kid1.dance('right', { face: 'laugh' })], fx: [fx.confetti(.1)] }));
shot(w('share'), park, N({ who: [mum.give('right', { hold: cone2, to: me, face: 'sad' }), me.cheer('left', { face: 'grin' })] }));
// 15 Now the board shows so many names that Mayor Bell finally switched it off.
shot(L(15), plaza, N({ sign: 'LEO MIA MAX\nSAM ZOE BEN', cam: 'pull', crowd: 'cheer', who: [me.cheer('front', { face: 'laugh' })] }));
shot(w('mayor'), plaza, N({ cam: { on: bell, size: 'close' }, who: [bell.slump('center', { face: 'sad' })] }));
shot(w('switched'), plaza, { light: 'storm', sign: 'BOARD\nSWITCHED OFF', who: [bell.push('center', { face: 'worried' })], fx: [fx.flash(.2)] });
// 16 So tell me, what would you do if you saw your family outside after midnight?
shot(L(16), park, N({ crowd: 'cheer', cam: 'crane', who: [me.wave('center', { face: 'grin' }), mum.dance('left'), gran.dance('right')] }));
shot(w('family'), park, N({ cam: { on: me, size: 'close' }, who: [me.eat('center', { hold: cone3, face: 'grin' })] }));

snd(w('outside'), 'owl', { db: -12 });
snd(w('boom'), 'ding', { db: -6 });
snd(w('hall'), 'crowd_murmur', { db: -12 });
snd(w('ball'), 'tap', { db: -10 });
snd(w('name', 2), 'ding', { db: -8 });
snd(w('week'), 'duck', { db: -12 });
snd(w('woke'), 'tap', { db: -12 });
snd(w('pajamas'), 'owl', { db: -12 });
snd(w('board', 2), 'wind', { db: -12 });
snd(w('binoculars'), 'clink', { db: -12 });
snd(w('every'), 'boom_party', { db: -10 });
snd(w('eating'), 'munch', { db: -10 });
snd(w('mayors'), 'boom_party', { db: -12 });
snd(w('cannot'), 'crowd_cheer', { db: -12 });
snd(w('coat'), 'cloth', { db: -10 });
snd(w('looked', 2), 'poof', { db: -10 });
snd(w('board', 4), 'wind', { db: -12 });
snd(L(11), 'boom_party', { db: -10 });
snd(w('sneezed'), 'pop', { db: -8 });
snd(w('fell'), 'thud', { db: -8 });
snd(w('names', 2), 'ding', { db: -6 });
snd(w('board', 5), 'crowd_murmur', { db: -10 });
snd(w('party'), 'crowd_cheer', { db: -12 });
snd(w('park', 2), 'boom_party', { db: -10 });
snd(w('share'), 'sparkle', { db: -12 });
snd(L(15), 'crowd_cheer', { db: -10 });
snd(w('switched'), 'lever', { db: -8 });
snd(L(16), 'crowd_cheer', { db: -12 });
snd(w('family'), 'munch', { db: -12 });
