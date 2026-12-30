// cinema
const me = cast('me', 'hero');
const mum = cast('mum', 'mum');
const dad = cast('dad', 'dad');
const bell = cast('bell', 'boss', { shirt: '#5a4fcf' });
const teacher = cast('teacher', 'teacher');
const nb = cast('nb', 'neighbour');
const nb2 = cast('nb2', 'stranger');
const newMum = cast('newMum', 'neighbour', { shirt: '#3fb8a6' });
const baby = cast('baby', 'kid', { shirt: '#ffc2dc', scale: .45 });

const bedroom = place('bedroom'), dadRoom = place('bedroom', { name: 'dadRoom' }), kitchen = place('kitchen');
const classroom = place('classroom'), yard = place('yard'), park = place('park'), plaza = place('plaza'), street = place('street');

const tentMaker = (color) => thing((g) => {
  const m = plastic(color);
  const a = box(g, m, -1.3, 1.8, 0, 4.44, .18, 4); a.rotation.z = .946;
  const b = box(g, m, 1.3, 1.8, 0, 4.44, .18, 4); b.rotation.z = -.946;
  box(g, plastic('#2a2622'), 0, .9, 2.02, 1.3, 1.8, .06);
  cyl(g, plastic('#6b4a2a'), 0, 4, 0, .1, .9);
  box(g, plastic('#4a3a2a'), 0, .03, 0, 5.4, .06, 4.2);
});
const tent = tentMaker('#f2a62b');
const tentMum = tentMaker('#e2574c');
const tentDad = tentMaker('#4a8fe0');
const parkTents = ['#f2a62b', '#e2574c', '#4a8fe0', '#5cbf60', '#9b59d0'].map(tentMaker);
const bigRoof = thing((g) => {
  const post = plastic('#7a5232');
  for (const x of [-13, 13]) for (const z of [-9, 9]) cyl(g, post, x, 5, z, .4, 10);
  const r = plastic('#c9302c');
  const a = box(g, r, -7.2, 11.6, 0, 15.6, .5, 21); a.rotation.z = .3;
  const b = box(g, r, 7.2, 11.6, 0, 15.6, .5, 21); b.rotation.z = -.3;
});
const clock = thing((g) => {
  const f = cyl(g, plastic('#d23a2e'), 0, 1.6, 0, 1.3, .4); f.rotation.x = Math.PI / 2;
  const d = cyl(g, plastic('#f7f3e8'), 0, 1.6, .22, 1.08, .06); d.rotation.x = Math.PI / 2;
  sph(g, plastic('#d23a2e'), -.9, 2.85, 0, .38); sph(g, plastic('#d23a2e'), .9, 2.85, 0, .38);
  const hr = box(g, plastic('#222222'), .27, 1.44, .3, .12, .65, .05); hr.rotation.z = 2.09;
  box(g, plastic('#222222'), 0, 2.03, .3, .1, .86, .05);
  for (const a of [0, 1, 2, 3]) box(g, plastic('#222222'), Math.sin(a * Math.PI / 2) * .9, 1.6 + Math.cos(a * Math.PI / 2) * .9, .28, .12, .12, .04);
  box(g, plastic('#444444'), -.7, .2, 0, .15, .5, .15); box(g, plastic('#444444'), .7, .2, 0, .15, .5, .15);
});
const hat = thing('hat', { color: '#222222' });
const crown = thing('crown');
const paper = thing('letter');

// line 0: the rule
shot(0, street, { light: 'dusk', sign: 'ONE SLEEPER\nPER ROOF', who: [me.point('center', { look: 'back', face: 'worried' })] });
shot(w('asleep'), bedroom, { light: 'night', cam: { move: 'push', on: me, size: 'medium' }, who: [me.sleep('bed', { face: 'sleep' })] });
shot(w('else'), bedroom, { light: 'lamp', who: [mum.stand('left', { look: 'bed' }), dad.stand('right', { look: 'bed' }), me.sleep('bed', { face: 'sleep' })] });
shot(w('awake'), dadRoom, { light: 'lamp', cam: { move: 'push', on: dad, size: 'close' }, who: [dad.wave('center', { face: 'grin' })] });
// line 1: boom
shot(L(1), bedroom, { light: 'night', cam: 'high', who: [me.sleep('bed', { face: 'sleep' })] });
shot(w('dad'), dadRoom, { light: 'dark', cam: { move: 'push', on: dad, size: 'close' }, who: [dad.sleep('bed', { face: 'sleep' })] });
shot(w('boom'), bedroom, { light: 'night', cam: { move: 'push', on: me, size: 'close' }, who: [me.gasp('center', { face: 'surprised' })], fx: [fx.shake(.1)] });
shot(w('pop'), bedroom, { light: 'dark', cam: 'low', who: [me.shiver('desk', { face: 'surprised', look: 'bed' })] });
// line 2: turns
shot(L(2), kitchen, { light: 'evening', sign: 'SLEEP TURNS\nDAD MOM ME', who: [dad.point('left', { look: mum }), mum.nod('right', { look: dad })] });
shot(w('turns'), kitchen, { light: 'evening', cam: { move: 'push', on: me, size: 'medium' }, who: [me.slump('seat_back', { face: 'sad' }), dad.proud('seat_left'), mum.eat('seat_right')] });
shot(w('last'), kitchen, { light: 'evening', cam: { move: 'push', on: me, size: 'close' }, who: [me.no('center', { face: 'sad' })] });
// line 3: four in the morning
shot(L(3), bedroom, { light: 'dark', cam: { move: 'push', on: clock, size: 'close' }, who: [], with: [clock.at('bedside', { y: 2 })] });
shot(w('morning'), bedroom, { light: 'dark', who: [me.walk('left', 'bed', { face: 'sleep' })], with: [clock.at('bedside', { y: 2 })] });
shot(w('yawn'), classroom, { light: 'room', who: [me.slump('desk_left', { face: 'sleep' }), teacher.point('teacher', { look: me, face: 'worried' })] });
// line 4: the trick
shot(L(4), yard, { light: 'day', cam: { move: 'push', on: me, size: 'medium' }, who: [me.think('path', { face: 'determined' })] });
shot(w('tent'), yard, { light: 'day', cam: { move: 'orbit', on: tent, size: 'close' }, who: [], with: [tent.at('center', { grow: [.2, 1] })] });
shot(w('roof', 2), yard, { light: 'golden', who: [me.cheer('left', { face: 'grin' })], with: [tent.at('right')] });
// line 5: ten hours
shot(L(5), yard, { light: 'night', cam: { move: 'push', on: me, size: 'full' }, who: [me.walk('far_left', 'left', { face: 'hopeful' })], with: [tent.at('right')] });
shot(w('yard'), yard, { light: 'night', cam: { move: 'push', on: me, size: 'close' }, who: [me.sleep('center', { face: 'sleep' })], with: [tent.at('back')] });
shot(w('hours'), yard, { light: 'sunrise', who: [me.dance('left', { face: 'laugh' })], with: [tent.at('right')], fx: [fx.sparkle('left', .2)] });
// line 6: everyone in tents
shot(L(6), yard, { light: 'day', who: [mum.walk('far_left', 'left', { face: 'smile' }), dad.walk('far_right', 'right', { face: 'smile' })], with: [tentMum.at('back_left', { drop: 6 }), tentDad.at('back_right', { drop: 6, delay: .5 })] });
shot(w('we'), yard, { light: 'night', cam: 'high', who: [me.sleep('front', { face: 'sleep' }), mum.sleep('front_left', { face: 'sleep' }), dad.sleep('front_right', { face: 'sleep' })], with: [tent.at('back'), tentMum.at('back_left'), tentDad.at('back_right')] });
// line 7: the town in the park
shot(L(7), park, { light: 'morning', cam: 'fly', crowd: 'calm', who: [nb.walk('far_left', 'left'), nb2.walk('far_right', 'right')], with: parkTents.map((t, i) => t.at({ spot: 'back', dx: (i - 2) * 6, dz: (i % 2) * 3 })) });
shot(w('park'), park, { light: 'dusk', cam: { move: 'pull', on: me, size: 'full' }, who: [me.wave('front', { face: 'grin' }), mum.stand('front_left'), dad.stand('front_right')], with: parkTents.slice(0, 3).map((t, i) => t.at({ spot: 'back', dx: (i - 1) * 6 })) });
// line 8: rain and the giant roof
shot(L(8), park, { light: 'storm', weather: 'rain', who: [me.shiver('center', { face: 'worried' }), nb.run('far_left', 'right', { face: 'worried' })], with: [parkTents[0].at('back_left'), parkTents[1].at('back_right')] });
shot(w('mayor'), plaza, { light: 'storm', weather: 'rain', cam: { move: 'push', on: bell, size: 'medium' }, who: [bell.point('steps', { wear: hat, face: 'grin' })] });
shot(w('giant'), park, { light: 'storm', weather: 'rain', cam: { move: 'pull', on: bigRoof, size: 'wide' }, who: [bell.proud('front', { wear: hat, face: 'grin' })], with: [bigRoof.at('center', { drop: 14 }), parkTents[2].at('left'), parkTents[3].at('right')], fx: [fx.shake(.6), fx.dust('center', .6)] });
// line 9: one roof, one sleeper
shot(L(9), park, { light: 'night', cam: { move: 'pull', on: me, size: 'wide' }, crowd: 'calm', who: [me.stand('center', { face: 'worried' })], with: [bigRoof.at('center'), parkTents[0].at('left'), parkTents[4].at('right')] });
shot(w('only', 2), park, { light: 'night', cam: { move: 'push', on: me, size: 'close' }, who: [me.gasp('center', { face: 'surprised' })] });
shot(w('time', 2), park, { light: 'night', who: [mum.shiver('left', { face: 'worried' }), dad.shiver('right', { face: 'worried' })], with: [parkTents[1].at('back')] });
// line 10: the mayor takes it
shot(L(10), park, { light: 'night', cam: { move: 'push', on: bell, size: 'medium' }, who: [bell.talk('center', { wear: hat, face: 'grin' }), me.angry('left', { look: bell }), mum.crossed('right', { look: bell })] });
shot(w('always', 2), park, { light: 'night', cam: { move: 'push', on: bell, size: 'close' }, who: [bell.sleep('center', { face: 'sleep' })], with: [hat.at('left')] });
// line 11: the vote
shot(L(11), plaza, { light: 'night', sign: 'VOTE FOR\nNEW MAYOR', crowd: 'calm', who: [nb.give('left', { hold: paper, to: mum }), mum.stand('right', { look: nb })] });
shot(w('snored'), park, { light: 'night', cam: { move: 'push', on: bell, size: 'full' }, who: [bell.sleep('center', { face: 'sleep' }), nb2.sneak('far_right', 'right', { hold: paper, face: 'grin' })] });
shot(w('mom', 2), plaza, { light: 'morning', sign: 'MAYOR MOM', crowd: 'cheer', who: [mum.proud('center', { wear: crown, face: 'grin' }), me.cheer('left', { face: 'laugh' })], fx: [fx.confetti(1.2)] });
// line 12: the new rule
shot(L(12), plaza, { light: 'day', cam: { move: 'push', on: mum, size: 'close' }, who: [mum.talk('steps', { wear: crown, face: 'determined' })] });
shot(w('youngest'), plaza, { light: 'day', sign: 'YOUNGEST\nSLEEPS', who: [mum.point('left', { wear: crown, look: me }), me.gasp('right', { look: mum, face: 'surprised' })] });
shot(w('sleep', 2), plaza, { light: 'day', cam: { move: 'push', on: me, size: 'medium' }, who: [me.cheer('center', { face: 'grin' })] });
// line 13: I sleep, everyone watches
shot(L(13), park, { light: 'dusk', cam: { move: 'follow', on: me, size: 'medium' }, who: [me.walk('left', 'center', { face: 'grin' })], with: [bigRoof.at('center')] });
shot(w('me'), park, { light: 'dusk', cam: { move: 'push', on: me, size: 'close' }, who: [me.proud('center', { face: 'laugh' })] });
shot(w('slept', 3), park, { light: 'night', cam: { move: 'pull', on: me, size: 'medium' }, who: [me.sleep('center', { face: 'sleep' })], with: [tent.at('back')] });
shot(w('everyone', 2), park, { light: 'night', cam: { move: 'push', on: bell, size: 'close' }, who: [bell.shiver('center', { wear: hat, face: 'cry' })] });
// line 14: the baby
shot(L(14), park, { light: 'sunrise', cam: { move: 'push', on: newMum, size: 'full' }, who: [newMum.walk('right', 'center', { face: 'smile' }), baby.walk('front_right', 'front', { face: 'smile' })] });
shot(w('baby'), park, { light: 'sunrise', cam: { move: 'push', on: baby, size: 'full' }, who: [baby.wave('center', { face: 'laugh' }), newMum.proud('left', { look: baby, face: 'smile' })] });
shot(w('moved'), park, { light: 'morning', who: [me.gasp('left', { look: baby, face: 'surprised' }), baby.stand('right', { face: 'smile' }), newMum.wave('back_right')] });
// line 15: back to yawning
shot(L(15), park, { light: 'night', who: [baby.sleep('center', { face: 'sleep' }), newMum.stand('left', { look: baby }), me.slump('right', { look: baby, face: 'sad' })] });
shot(w('night', 4), park, { light: 'night', cam: { move: 'push', on: me, size: 'close' }, who: [me.shiver('center', { face: 'cry' })] });
shot(w('yawning'), classroom, { light: 'room', cam: { move: 'push', on: me, size: 'medium' }, who: [me.slump('desk_left', { face: 'sleep' }), teacher.no('teacher', { look: me })] });
// line 16: the question
shot(L(16), park, { light: 'golden', cam: 'orbit', who: [me.wave('center', { face: 'grin' }), bell.slump('left', { wear: hat }), baby.sleep('right', { face: 'sleep' })] });
shot(w('baby', 3), park, { light: 'golden', cam: { move: 'push', on: baby, size: 'full' }, who: [baby.sleep('center', { face: 'sleep' }), newMum.stand('left', { look: baby, face: 'smile' })] });
shot(w('mayor', 4), park, { light: 'golden', cam: { move: 'push', on: bell, size: 'close' }, who: [bell.shiver('center', { wear: hat, face: 'sad' })] });

snd(w('asleep'), 'owl', { db: -12 });
snd(w('pop'), 'pop', { db: -8 });
snd(L(3), 'tap', { db: -10 });
snd(w('yawn'), 'ding', { db: -12 });
snd(w('tent'), 'cloth', { db: -8 });
snd(w('yard'), 'owl', { db: -12 });
snd(w('hours'), 'sparkle', { db: -10 });
snd(L(6) + .2, 'land', { db: -10 });
snd(L(6) + .7, 'land', { db: -10 });
snd(w('we'), 'owl', { db: -12 });
snd(L(7), 'cloth', { db: -12 });
snd(L(8), 'rumble', { db: -8 });
snd(L(8), 'wind', { db: -12 });
snd(w('giant'), 'hammer', { db: -8 });
snd(w('giant') + .6, 'low_hit', { db: -6 });
snd(w('park', 2), 'hammer', { db: -10 });
snd(w('snored'), 'paper', { db: -12 });
snd(w('only', 2), 'whoosh', { db: -10 });
snd(w('always'), 'crowd_murmur', { db: -12 });
snd(L(11), 'paper', { db: -10 });
snd(w('voted'), 'crowd_murmur', { db: -12 });
snd(w('mom', 2), 'crowd_cheer', { db: -8 });
snd(w('youngest'), 'ding', { db: -10 });
snd(w('slept', 3), 'owl', { db: -12 });
snd(w('baby'), 'pop', { db: -10 });
snd(w('night', 4), 'owl', { db: -12 });
snd(w('yawning'), 'ding', { db: -12 });
snd(L(16), 'whoosh', { db: -12 });
