// cinema
const me = cast('me', 'hero');
const clone = cast('clone', 'hero');
const mum = cast('mum', 'mum');
const mumClone = cast('mumClone', 'mum');
const max = cast('max', 'friend', { shirt: '#3b7dd8' });
const bell = cast('bell', 'boss', { shirt: '#4b3f8f' });
const bellClone = cast('bellClone', 'boss', { shirt: '#4b3f8f' });

const plaza = place('plaza'), bedroom = place('bedroom'), street = place('street'), living = place('livingroom');
const classroom = place('classroom'), kitchen = place('kitchen'), school = place('schoolyard'), hall = place('hallway');
const lake = place('lake'), park = place('park'), stage = place('stage'), yard = place('yard');

// a stack of golden pancakes with butter on a white plate
const pancake = thing((g) => {
  cyl(g, plastic('#f4f4f4'), 0, .1, 0, 1.4, .12);
  for (let i = 0; i < 4; i++) cyl(g, plastic(i % 2 ? '#d9a24a' : '#c98f3a'), 0, .3 + i * .22, 0, 1.05, .2);
  box(g, plastic('#ffe27a'), 0, 1.2, 0, .4, .14, .4);
});
// a brown suitcase with a handle
const suitcase = thing((g) => {
  box(g, plastic('#2f8fd8'), 0, 1, 0, 1.8, 1.4, .6);
  box(g, plastic('#22232b'), 0, 1.95, 0, .8, .14, .14);
  box(g, plastic('#22232b'), -.35, 1.8, 0, .12, .3, .12); box(g, plastic('#22232b'), .35, 1.8, 0, .12, .3, .12);
  box(g, plastic('#f2c94c'), 0, 1, .31, 1.82, .14, .02);
});
// a pile of dirty plates
const dishes = thing((g) => {
  for (let i = 0; i < 6; i++) cyl(g, plastic(i % 2 ? '#f2f2f2' : '#dcdcdc'), (i % 3 - 1) * .08, .1 + i * .16, 0, 1, .12);
  sph(g, plastic('#a8713f'), .3, 1.1, .2, .18);
  sph(g, plastic('#6aa84f'), -.25, 1.1, -.1, .14);
});
// a math test sheet with a big red check
const test = thing((g) => {
  box(g, plastic('#ffffff'), 0, 1.6, 0, 2, 2.6, .06);
  for (let i = 0; i < 4; i++) box(g, plastic('#2a2a33'), -.2, 2.4 - i * .45, .04, 1.2, .08, .02);
  const a = box(g, plastic('#d8332a'), .45, 1.05, .05, .2, .5, .02); a.rotation.z = .7;
  const b = box(g, plastic('#d8332a'), .75, 1.2, .05, .2, .9, .02); b.rotation.z = -.5;
});
const clock = thing('clock'), remote = thing('remote'), ball = thing('ball', { color: '#e2574c' });
const plate = thing('plate'), plate2 = thing('plate'), book = thing('book'), bag = thing('bag');

// 0 In this town, everyone gets a clone for one day, and at midnight it disappears.
shot(0, plaza, { light: 'day', sign: 'CLONE DAY\nTILL MIDNIGHT', crowd: 'calm', who: [me.point('front', { face: 'grin' })] });
shot(w('clone'), plaza, { cam: { move: 'push', on: clone, size: 'medium' }, who: [me.wave('left', { look: clone, face: 'laugh' }), clone.wave('right', { look: me, face: 'laugh' })], fx: [fx.sparkle('right', .1)] });
shot(w('midnight'), plaza, { light: 'night', cam: { on: clock, size: 'close' }, who: [], with: [clock.at('center', { spin: 1 })] });
// 1 On my birthday, I woke up, and boom, a second me was standing next to my bed.
shot(L(1), bedroom, { light: 'morning', who: [me.sleep('bed', { face: 'sleep' })] });
shot(w('boom'), bedroom, { light: 'morning', who: [me.gasp('left', { look: clone, face: 'surprised' }), clone.wave('right', { look: me, face: 'grin' })], fx: [fx.flash(.05), fx.shake(.1)] });
shot(w('standing'), bedroom, { light: 'morning', cam: { on: clone, size: 'close' }, who: [clone.stand('center', { face: 'smile' })] });
// 2 I sent my clone to school and played video games all day.
shot(L(2), street, { light: 'morning', cam: 'follow', who: [clone.walk('far_left', 'right', { hold: bag, face: 'smile' }), me.wave('front_left', { face: 'grin' })] });
shot(w('played'), living, { light: 'room', who: [me.sit('sofa', { hold: remote, face: 'laugh', look: 'tv' })] });
// 3 My clone aced the math test and washed every dish after school.
shot(L(3), classroom, { light: 'room', who: [clone.proud('left', { face: 'grin' })], with: [test.at('right')] });
shot(w('math'), classroom, { cam: { on: test, size: 'close' }, who: [], with: [test.at('center')] });
shot(w('washed'), kitchen, { light: 'evening', who: [clone.carry('counter', { hold: plate, face: 'smile' })] });
// 4 At midnight, my clone should have disappeared, but it climbed into my bed instead.
shot(L(4), bedroom, { light: 'night', cam: { on: clock, size: 'close' }, who: [], with: [clock.at('center', { spin: 2 })] });
shot(w('should'), bedroom, { light: 'night', who: [me.think('left', { look: clone, face: 'hopeful' }), clone.stand('right', { face: 'smile' })] });
shot(w('climbed'), bedroom, { light: 'dark', who: [clone.sleep('bed', { face: 'sleep' }), me.gasp('desk', { look: clone, face: 'surprised' })] });
// 5 In the morning, Mom gave my clone the big pancake, because it had washed every dish.
shot(L(5), kitchen, { light: 'morning', who: [mumClone.give('left', { hold: pancake, to: clone, face: 'smile' }), clone.sit('seat_right', { face: 'grin' })] });
shot(w('pancake'), kitchen, { light: 'morning', cam: { on: pancake, size: 'close' }, who: [], with: [pancake.at('tabletop')] });
shot(w('washed', 2), kitchen, { light: 'morning', cam: { move: 'push', on: me, size: 'full' }, who: [me.slump('left', { face: 'sad' })] });
// 6 Even my best friend Max picked my clone for his team, because it never missed a ball.
shot(L(6), school, { light: 'day', who: [max.point('left', { look: clone, face: 'grin' }), clone.cheer('right', { face: 'laugh' })] });
shot(w('team'), school, { light: 'day', cam: { on: max, size: 'close' }, who: [max.cheer('center', { face: 'laugh' })] });
shot(w('never'), school, { light: 'day', cam: 'low', who: [max.throw('left', { hold: ball, to: clone }), clone.catch('right', { face: 'grin' })] });
// 7 So I went to town hall to ask Mayor Bell why my clone would not leave.
shot(L(7), plaza, { light: 'day', sign: 'TOWN HALL', cam: 'lead', who: [me.run('far_left', 'steps', { face: 'determined' })] });
shot(w('mayor'), hall, { light: 'room', cam: { on: bellClone, size: 'medium' }, who: [bellClone.read('right', { hold: book, face: 'worried' }), me.talk('left', { look: bellClone })] });
// 8 He said he was too busy and shut the door.
shot(L(8), hall, { light: 'room', cam: { on: bellClone, size: 'close' }, who: [bellClone.no('center', { face: 'angry' })] });
shot(w('shut'), hall, { light: 'room', door: 'closes', cam: { move: 'pull', on: me, size: 'wide' }, who: [me.gasp('center', { face: 'surprised' })] });
// 9 But on my way home, I saw a second Mayor Bell snoring on a park bench.
shot(L(9), street, { light: 'golden', cam: { move: 'pull', on: me, size: 'wide' }, who: [me.walk('left', 'right', { face: 'sad' })] });
shot(w('second', 2), park, { light: 'golden', who: [bell.sit('bench', { face: 'sleep' }), me.gasp('right', { look: bell, face: 'surprised' })] });
shot(w('snoring'), park, { light: 'golden', cam: { move: 'push', on: bell, size: 'close' }, who: [bell.sit('bench', { face: 'sleep' })] });
// 10 The snoring one was the real mayor, and the busy one in town hall was his clone.
shot(L(10), park, { light: 'golden', cam: 'orbit', who: [bell.sit('bench', { face: 'sleep' }), me.point('right', { look: bell, face: 'surprised' })] });
shot(w('busy', 2), hall, { light: 'room', cam: { on: bellClone, size: 'medium' }, who: [bellClone.type('center', { face: 'worried' })] });
// 11 I shook him awake, and he told me a clone never leaves while it still has your work to do.
shot(L(11), park, { light: 'sunset', who: [me.push('left', { look: bell, face: 'determined' }), bell.gasp('right', { face: 'surprised' })] });
shot(w('told'), park, { light: 'sunset', cam: { on: bell, size: 'medium' }, who: [bell.talk('right', { look: me, face: 'grin' }), me.think('left', { look: bell })] });
shot(w('work'), park, { light: 'sunset', cam: { on: bell, size: 'close' }, who: [bell.point('center', { face: 'grin' })] });
// 12 His clone had done his job for twenty years while he napped.
shot(L(12), plaza, { light: 'day', crowd: 'calm', sign: 'TOWN HALL', who: [bellClone.carry('center', { hold: book, face: 'worried' })] });
shot(w('twenty'), park, { light: 'golden', cam: 'high', who: [bell.sit('bench', { face: 'sleep' })] });
// 13 So I did my own homework and my own dishes, and my clone faded away.
shot(L(13), bedroom, { light: 'lamp', who: [me.read('desk', { hold: book, face: 'determined' })] });
shot(w('dishes'), kitchen, { light: 'evening', who: [me.carry('counter', { hold: plate2, face: 'determined' })] });
shot(w('faded'), living, { light: 'evening', cam: 'pull', who: [clone.wave('left', { face: 'smile', grow: [1, .05] }), me.wave('right', { look: clone, face: 'hopeful' })], fx: [fx.sparkle('left', .2)] });
// 14 Then I told the whole town, and they marched the real mayor back to work.
shot(L(14), plaza, { light: 'morning', crowd: 'calm', cam: 'high', who: [me.talk('steps', { face: 'determined' })] });
shot(w('marched'), street, { light: 'morning', crowd: 'cheer', cam: 'follow', who: [bell.walk('far_left', 'right', { face: 'worried' }), me.point('front_left', { look: bell, face: 'grin' })] });
// 15 His clone had nothing left to do, so it faded away in the middle of a speech.
shot(L(15), stage, { light: 'evening', crowd: 'calm', who: [bellClone.talk('mic', { face: 'smile' })] });
shot(w('faded', 2), stage, { light: 'evening', cam: 'pull', crowd: 'calm', who: [bellClone.talk('mic', { face: 'surprised', grow: [1, .05] })], fx: [fx.sparkle('mic', .2)] });
// 16 The real mayor had to finish the speech, and he did not even know the name of the town.
shot(L(16), stage, { light: 'evening', crowd: 'calm', cam: { on: bell, size: 'medium' }, who: [bell.talk('mic', { face: 'worried' })] });
shot(w('even', 2), stage, { light: 'evening', cam: { on: bell, size: 'close' }, who: [bell.think('center', { face: 'worried' })] });
shot(w('name'), living, { light: 'evening', cam: { move: 'pull', on: me, size: 'wide' }, who: [max.gasp('left', { face: 'surprised', look: 'tv' }), me.cheer('right', { face: 'laugh', look: 'tv' })] });
// 17 That night, the real Mom walked in with a suitcase, home from a week at the beach.
shot(L(17), yard, { light: 'night', door: 'opens', cam: { move: 'pull', on: mum, size: 'wide' }, who: [mum.carry('path', { hold: suitcase, face: 'smile' })] });
shot(w('suitcase'), hall, { light: 'night', door: 'opens', cam: { move: 'push', on: mum, size: 'medium' }, who: [mum.carry('center', { hold: suitcase, face: 'smile' })] });
shot(w('week'), lake, { light: 'sunset', cam: 'orbit', who: [mum.dance('pier', { face: 'laugh' })] });
// 18 The Mom who had been cooking and cleaning all week was her clone.
shot(L(18), kitchen, { light: 'night', who: [mumClone.carry('counter', { hold: plate, face: 'smile' })] });
shot(w('week', 2), kitchen, { light: 'night', who: [mum.point('left', { look: mumClone, face: 'grin' }), mumClone.stand('right', { face: 'smile' }), me.gasp('front', { face: 'surprised' })] });
// 19 And her clone is still here, because Mom still has not washed a single dish.
shot(L(19), living, { light: 'lamp', who: [mum.sit('sofa', { face: 'laugh' }), mumClone.carry('right', { hold: plate2, face: 'worried' })] });
shot(w('washed', 3), kitchen, { light: 'lamp', cam: { on: dishes, size: 'close' }, who: [], with: [dishes.at('tabletop')] });
// 20 So tell me, what work would you give your clone?
shot(L(20), yard, { light: 'golden', cam: 'crane', who: [me.think('front', { face: 'hopeful' })] });
shot(w('give'), yard, { light: 'golden', cam: { on: me, size: 'close' }, who: [me.think('center', { face: 'grin' })] });

snd(w('boom'), 'poof', { db: -6 });
snd(w('played'), 'tap', { db: -12 });
snd(w('math'), 'ding', { db: -8 });
snd(w('washed'), 'clink', { db: -10 });
snd(L(4), 'ding', { db: -10 });
snd(w('pancake'), 'plate', { db: -10 });
snd(w('never'), 'whoosh', { db: -10 });
snd(w('shut'), 'latch', { db: -8 });
snd(w('second', 2), 'owl', { db: -14 });
snd(L(11), 'cloth', { db: -12 });
snd(w('dishes'), 'clink', { db: -10 });
snd(w('faded'), 'sparkle', { db: -6 });
snd(w('marched'), 'crowd_murmur', { db: -12 });
snd(w('faded', 2), 'sparkle', { db: -6 });
snd(w('name'), 'crowd_murmur', { db: -10 });
snd(L(17), 'door_open', { db: -8 });
snd(w('week', 2), 'low_hit', { db: -8 });
snd(w('washed', 3), 'clink', { db: -10 });
