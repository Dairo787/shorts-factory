// cinema
const me = cast('me', 'hero');
const mum = cast('mum', 'mum');
const dad = cast('dad', 'dad');
const max = cast('max', 'friend', { shirt: '#3a7bd5' });
const teen = cast('teen', 'brother', { shirt: '#9b59d0' });
const maxMum = cast('maxMum', 'neighbour', { shirt: '#3fb8a6' });
const maxDad = cast('maxDad', 'stranger', { shirt: '#e2574c' });
const gran = cast('gran', 'gran');
const grandpa = cast('grandpa', 'grandpa');

const street = place('street'), hall = place('hallway'), kitchen = place('kitchen'), living = place('livingroom');
const school = place('schoolyard'), bedroom = place('bedroom'), yard = place('yard');
const secret = place('stage', { name: 'secretRoom' }), oldRoom = place('stage', { name: 'oldRoom' });

// a purple secret door with a gold knob
const doorMaker = (panel) => thing((g) => {
  const frame = plastic('#4a2e1a');
  box(g, frame, 0, 2.6, 0, 3.1, 5.2, .3);
  box(g, plastic(panel), 0, 2.5, .12, 2.5, 4.7, .2);
  box(g, plastic('#ffffff'), 0, 3.6, .24, 1.6, 1.2, .04).material = plastic('#c9a8f0');
  sph(g, plastic('#f2c230'), .85, 2.4, .32, .2);
});
const secretDoor = doorMaker('#7d3fc4');
const sideDoor = doorMaker('#2f8f5a');
const tinyDoor = doorMaker('#d23a2e');

const papers = thing((g) => {
  for (let i = 0; i < 6; i++) box(g, plastic(i % 2 ? '#f7f3e8' : '#e8e2d2'), (i % 3 - 1) * .05, .15 + i * .14, 0, 1.6, .12, 1.2);
  box(g, plastic('#d23a2e'), 0, 1.02, 0, .3, .04, 1.25);
});
const basketMaker = () => thing((g) => {
  const w = cyl(g, plastic('#c8a46a'), 0, .7, 0, 1.1, 1.4);
  for (const y of [.3, .7, 1.1]) cyl(g, plastic('#9c7a44'), 0, y, 0, 1.13, .1);
  sph(g, plastic('#ffffff'), -.4, 1.5, 0, .5); sph(g, plastic('#7fb8ef'), .35, 1.5, .2, .5); sph(g, plastic('#f28fb0'), 0, 1.6, -.3, .45);
});
const basket = basketMaker();
const trampoline = thing((g) => {
  for (const a of [0, 1, 2, 3]) cyl(g, plastic('#333333'), Math.cos(a * 1.57 + .78) * 2.4, .5, Math.sin(a * 1.57 + .78) * 2.4, .12, 1);
  cyl(g, plastic('#2f6fd6'), 0, 1.05, 0, 3.2, .25);
  cyl(g, plastic('#1b1b1b'), 0, 1.12, 0, 2.7, .2);
});
const candy = thing((g) => {
  box(g, plastic('#d23a2e'), 0, 1.2, 0, 1.8, 2.4, 1.6);
  box(g, plastic('#222222'), 0, 1.4, .82, .6, .4, .1);
  sph(g, plastic('#bfe6ff'), 0, 3.4, 0, 1.3);
  const cols = ['#f2c230', '#5cbf60', '#e2574c', '#9b59d0', '#3a7bd5', '#ff8c2a'];
  for (let i = 0; i < 9; i++) sph(g, plastic(cols[i % 6]), Math.cos(i * 1.2) * .7, 3.0 + (i % 3) * .35, .9, .25);
  sph(g, plastic('#d23a2e'), 0, 4.7, 0, .3);
});
const ballpit = thing((g) => {
  const rim = plastic('#2f8fd6');
  box(g, rim, 0, .7, -2, 6, 1.4, .3); box(g, rim, 0, .7, 2, 6, 1.4, .3);
  box(g, rim, -3, .7, 0, .3, 1.4, 4.3); box(g, rim, 3, .7, 0, .3, 1.4, 4.3);
  const cols = ['#f2c230', '#5cbf60', '#e2574c', '#9b59d0', '#ff8c2a', '#f28fb0'];
  for (let x = 0; x < 9; x++) for (let z = 0; z < 6; z++) sph(g, plastic(cols[(x * 7 + z * 3) % 6]), -2.5 + x * .62, 1.2 + ((x + z) % 2) * .2, -1.6 + z * .64, .33);
});
const pizza = thing((g) => {
  const b = cyl(g, plastic('#e8a33c'), 0, 0, 0, 1.1, .12); b.rotation.x = 1.2;
  const c = cyl(g, plastic('#f2c94c'), 0, .02, .06, .95, .1); c.rotation.x = 1.2;
  for (const [x, y] of [[-.4, .3], [.35, .35], [0, -.1], [-.3, -.45], [.4, -.35]]) {
    const p = cyl(g, plastic('#c0392b'), x, y * .36 + .05, .12 + y * .93 * -.1 + .02, .18, .06); p.rotation.x = 1.2;
  }
});
const cake = thing('cake');
const coaster = thing((g) => {
  const rail = plastic('#e2574c'), post = plastic('#f7f3e8');
  for (let i = 0; i < 24; i++) {
    const x = -9 + i * .78, y = 3 + Math.sin(i / 23 * Math.PI * 2) * 2.2 + 2.2;
    box(g, rail, x, y, 0, .85, .25, 1.6);
    if (i % 3 === 0) box(g, post, x, y / 2, 0, .2, y, .2);
  }
  box(g, plastic('#2f6fd6'), -4.3, 7.2, 0, 2, 1, 1.4);
});

// line 0: the rule
shot(0, street, { light: 'day', sign: 'EVERY HOUSE\nHAS A SECRET', who: [me.point('center', { look: 'back', face: 'surprised' })] });
shot(w('secret'), hall, { light: 'room', cam: { move: 'push', on: secretDoor, size: 'close' }, who: [], with: [secretDoor.at('center')], fx: [fx.sparkle('center', .3)] });
shot(w('grownups'), hall, { light: 'room', who: [mum.point('left', { look: 'center', face: 'smile' }), me.think('right', { look: mum, face: 'worried' })], with: [secretDoor.at('center')] });
// line 1: boom
shot(L(1), kitchen, { light: 'evening', who: [teen.cheer('left', { face: 'grin' }), mum.wave('right', { look: teen })], with: [cake.at('tabletop')] });
shot(w('boom'), kitchen, { light: 'evening', who: [teen.gasp('left', { face: 'surprised' })], with: [secretDoor.at('right', { grow: [.1, 1] })], fx: [fx.flash(.1), fx.shake(.2)] });
shot(w('walked'), hall, { light: 'room', who: [teen.walk('front_left', 'right', { face: 'surprised', look: 'center' })], with: [secretDoor.at('center')] });
// line 2: tax papers
shot(L(2), living, { light: 'evening', who: [mum.sit('sofa_left'), dad.sit('sofa_right'), me.stand('tv', { look: dad })] });
shot(w('secret', 2), living, { light: 'evening', cam: { move: 'push', on: dad, size: 'close' }, who: [dad.talk('center', { hold: papers, face: 'neutral', look: me })] });
shot(w('tax'), living, { light: 'evening', cam: { on: papers, size: 'close' }, who: [], with: [papers.at('center', { y: 2 })] });
// line 3: yawning, laughing
shot(L(3), hall, { light: 'night', cam: 'lead', who: [mum.walk('front_left', 'left', { face: 'sleep' }), dad.walk('front_right', 'right', { face: 'sleep' })], with: [secretDoor.at('center')] });
shot(w('yawning'), hall, { light: 'night', cam: { move: 'push', on: dad, size: 'medium' }, who: [dad.slump('center', { face: 'sleep' })] });
shot(w('laughing'), hall, { light: 'night', cam: 'low', who: [mum.cheer('left', { face: 'laugh' }), dad.dance('right', { face: 'laugh' })], with: [secretDoor.at('center')] });
// line 4: Max
shot(L(4), school, { light: 'morning', cam: { move: 'push', on: max, size: 'close' }, who: [max.talk('right', { look: me, face: 'grin' }), me.think('left', { look: max })] });
shot(w('hide'), school, { light: 'morning', who: [max.point('right', { look: me, face: 'grin' }), me.nod('left', { look: max, face: 'determined' })] });
// line 5: knocking
shot(L(5), hall, { light: 'room', cam: 'low', who: [me.knock('lockers', { face: 'determined' })] });
shot(w('wall', 2), living, { light: 'lamp', cam: 'high', who: [me.knock('lamp', { face: 'determined' })] });
shot(w('found'), bedroom, { light: 'room', cam: { on: me, size: 'full' }, who: [me.no('center', { face: 'sad' })] });
// line 6: dad vanishes
shot(L(6), hall, { light: 'evening', who: [me.hide('front_left', { look: dad }), dad.carry('right', { hold: basket, face: 'neutral' })] });
shot(w('laundry'), hall, { light: 'evening', cam: { on: dad, size: 'close' }, who: [dad.carry('center', { hold: basket, face: 'smile' })] });
shot(w('hallway'), hall, { light: 'evening', cam: 'follow', who: [dad.walk('front_right', 'back', { hold: basket })] });
shot(w('vanish'), hall, { light: 'evening', cam: { move: 'push', on: me, size: 'medium' }, who: [me.gasp('left', { face: 'surprised', look: 'back' })], fx: [fx.smoke('back', 0)] });
// line 7: in the basket
shot(L(7), bedroom, { light: 'night', who: [me.sneak('left', 'center', { face: 'determined' })], with: [basket.at({ spot: 'center', dx: 2 })] });
shot(w('hid'), bedroom, { light: 'night', cam: { on: me, size: 'medium' }, who: [me.hide('center', { face: 'grin' })], with: [basket.at({ spot: 'center', dz: 1.2 }, { scale: 1.3 })] });
shot(w('dad', 2), hall, { light: 'dark', cam: 'lead', who: [dad.walk('front_left', 'back', { hold: basket, face: 'sleep' })] });
shot(w('through'), hall, { light: 'dark', cam: 'push', who: [], with: [basket.at('back')], fx: [fx.flash(.1), fx.smoke('back', .2)] });
// line 8: the playroom
shot(L(8), secret, { light: 'lamp', cam: 'fly', who: [], with: [trampoline.at('left'), candy.at('back'), ballpit.at('right')], fx: [fx.sparkle('back', .3)] });
shot(w('trampoline'), secret, { light: 'lamp', cam: { move: 'push', on: mum, size: 'full' }, who: [mum.jump('left', { face: 'laugh' })], with: [trampoline.at('left')] });
shot(w('candy'), secret, { light: 'lamp', cam: { on: candy, size: 'close' }, who: [], with: [candy.at('center')], fx: [fx.sparkle('center', .2)] });
shot(w('ball'), secret, { light: 'lamp', cam: { on: ballpit, size: 'medium' }, who: [dad.sit('right', { face: 'laugh' })], with: [ballpit.at('right')] });
// line 9: not taxes
shot(L(9), secret, { light: 'lamp', cam: 'orbit', who: [mum.dance('left', { face: 'laugh' }), dad.cheer('right', { face: 'grin' })], with: [candy.at('back')], fx: [fx.confetti(.2)] });
shot(w('playing'), secret, { light: 'lamp', cam: 'low', who: [dad.jump('left', { face: 'laugh' })], with: [trampoline.at('left'), ballpit.at('right')] });
shot(w('homework'), bedroom, { light: 'lamp', cam: { on: me, size: 'full' }, who: [me.type('desk', { face: 'sad' })] });
// line 10: caught
shot(L(10), secret, { light: 'lamp', who: [me.jump('center', { face: 'grin' }), mum.gasp('left', { look: me, face: 'surprised' }), dad.gasp('right', { look: me, face: 'surprised' })], with: [basket.at({ spot: 'center', dz: 1.2 })], fx: [fx.dust('center', .1)] });
shot(w('boring', 2), secret, { light: 'lamp', cam: { move: 'push', on: me, size: 'close' }, who: [me.crossed('center', { face: 'grin', look: dad })] });
// line 11: Max's parents
shot(L(11), secret, { light: 'lamp', cam: { on: sideDoor, size: 'close' }, who: [], with: [sideDoor.at('right')], fx: [fx.flash(.2)] });
shot(w('maxs'), secret, { light: 'lamp', cam: 'follow', who: [maxMum.walk('far_right', 'right', { hold: pizza, face: 'grin' }), maxDad.walk('back_right', 'center', { face: 'laugh' })], with: [sideDoor.at('back_right')] });
shot(w('pizza'), secret, { light: 'lamp', cam: { on: pizza, size: 'close' }, who: [], with: [pizza.at('center', { y: 2.5, scale: 1.6 })], fx: [fx.sparkle('center', .4)] });
// line 12: Max was right
shot(L(12), school, { light: 'golden', cam: { move: 'push', on: max, size: 'close' }, who: [max.proud('center', { face: 'grin' })] });
shot(w('every', 5), street, { light: 'dusk', cam: 'crane', crowd: 'calm', who: [maxDad.walk('far_left', 'left', { face: 'grin' }), mum.walk('far_right', 'right', { face: 'grin' })] });
shot(w('playroom'), secret, { light: 'lamp', cam: 'high', crowd: 'cheer', who: [mum.dance('left', { face: 'laugh' }), maxDad.dance('right', { face: 'laugh' }), maxMum.eat('center')], with: [trampoline.at('back_left'), ballpit.at('back_right')], fx: [fx.confetti(.2)] });
// line 13: the deal
shot(L(13), secret, { light: 'lamp', cam: { move: 'push', on: dad, size: 'close' }, who: [dad.talk('left', { face: 'worried', look: me }), me.crossed('right', { face: 'determined' })] });
shot(w('now'), bedroom, { light: 'lamp', cam: { on: dad, size: 'full' }, who: [dad.type('desk', { face: 'sad' }), me.sleep('bed', { face: 'grin' })] });
shot(w('homework', 2), bedroom, { light: 'lamp', cam: { move: 'push', on: dad, size: 'medium' }, who: [dad.type('desk', { face: 'cry' })] });
// line 14: tiny door
shot(L(14), secret, { light: 'lamp', cam: 'low', who: [me.jump('left', { face: 'laugh' })], with: [trampoline.at('left'), tinyDoor.at('back_right', { scale: .45 })] });
shot(w('tiny'), secret, { light: 'lamp', cam: { on: tinyDoor, size: 'close' }, who: [], with: [tinyDoor.at('center', { scale: .45 })], fx: [fx.sparkle('center', .2)] });
// line 15: Grandma
shot(L(15), secret, { light: 'lamp', cam: 'follow', who: [gran.walk('back_right', 'right', { face: 'grin', size: .9 })], with: [tinyDoor.at('back_right', { scale: .45 })] });
shot(w('stared'), secret, { light: 'lamp', who: [mum.gasp('left', { face: 'surprised', look: gran }), dad.gasp('center', { face: 'surprised', look: gran }), gran.wave('right', { face: 'grin' })] });
shot(w('never'), secret, { light: 'lamp', cam: { move: 'push', on: dad, size: 'close' }, who: [dad.shiver('center', { face: 'surprised', look: 'right' })] });
// line 16: the old people's room
shot(L(16), secret, { light: 'lamp', cam: { move: 'push', on: gran, size: 'medium' }, who: [gran.talk('center', { face: 'grin' })] });
shot(w('grandparents'), oldRoom, { light: 'evening', cam: 'fly', who: [grandpa.cheer('left', { face: 'laugh' })], with: [coaster.at('back')] });
shot(w('roller'), oldRoom, { light: 'evening', cam: { on: grandpa, size: 'full' }, who: [grandpa.cheer('front', { face: 'laugh' })], with: [coaster.at('back')], fx: [fx.whip()] });
// line 17: question
shot(L(17), yard, { light: 'golden', cam: 'pull', who: [me.proud('left', { face: 'grin' }), gran.wave('right', { face: 'grin' })] });

snd(w('boom'), 'poof', { db: -8 });
snd(w('laughing'), 'crowd_cheer', { db: -12 });
snd(w('knocked'), 'tap', { db: -8 });
snd(w('wall', 2), 'tap', { db: -8 });
snd(w('vanish'), 'poof', { db: -6 });
snd(w('hid'), 'cloth', { db: -10 });
snd(w('through'), 'whoosh', { db: -8 });
snd(w('trampoline'), 'pop', { db: -10 });
snd(w('candy'), 'sparkle', { db: -10 });
snd(w('ball'), 'thud', { db: -10 });
snd(w('jumped'), 'land', { db: -10 });
snd(w('another'), 'door_open', { db: -6 });
snd(w('playroom'), 'boom_party', { db: -12 });
snd(w('tiny'), 'door_open', { db: -6 });
snd(w('roller'), 'rumble', { db: -10 });
