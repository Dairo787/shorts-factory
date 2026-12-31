// cinema
const me = cast('me', 'hero');
const mum = cast('mum', 'mum');
const max = cast('max', 'friend', { shirt: '#3b7dd8' });
const gray = cast('gray', 'stranger', { shirt: '#5f6670', hairColor: '#4a4a4a' });
const sam = cast('sam', 'neighbour', { shirt: '#2f6fd8' });
const visitor = cast('visitor', 'stranger', { shirt: '#5bbf6a' });
const cop = cast('cop', 'police');
const nb = cast('nb', 'neighbour', { shirt: '#e08a3c' });
const c1 = cast('c1', 'stranger', { shirt: '#6e7480' }), c2 = cast('c2', 'stranger', { shirt: '#4f5560', scale: .9 }), c3 = cast('c3', 'kid', { shirt: '#7a808a' });

const street = place('street'), yard = place('yard'), grayYard = place('yard', { name: 'grayYard' });
const plaza = place('plaza'), park = place('park'), garage = place('garage'), living = place('livingroom');
const hall = place('hallway'), bedroom = place('bedroom'), school = place('schoolyard'), road = place('street', { name: 'road' });

// a white "HELLO" name tag with a red top band, worn on the chest (origin = centre of the wearer's head)
const chestTag = () => thing((g) => {
  box(g, plastic('#ffffff'), 0, -1.75, .62, .9, .62, .06);
  box(g, plastic('#d8332a'), 0, -1.53, .63, .9, .2, .07);
  box(g, plastic('#2a2a33'), 0, -1.82, .66, .55, .07, .02);
});
const tagG = chestTag(), tagS = chestTag(), tag1 = chestTag(), tag2 = chestTag(), tag3 = chestTag(), tagV = chestTag();
// the same tag, big, lying or standing on its own for close-ups
const bigTag = () => thing((g) => {
  box(g, plastic('#ffffff'), 0, 1.2, 0, 2.4, 1.6, .12);
  box(g, plastic('#d8332a'), 0, 1.8, .02, 2.4, .5, .14);
  box(g, plastic('#2a2a33'), 0, 1, .08, 1.5, .14, .02);
  box(g, plastic('#2a2a33'), 0, .7, .08, 1.1, .14, .02);
});
const tagBig = bigTag(), tagBig2 = bigTag();
// a red bike
const bike = thing((g) => {
  const red = plastic('#d8332a'), black = plastic('#22232b');
  for (const x of [-1.1, 1.1]) { cyl(g, black, x, .8, 0, .8, .18).rotation.x = Math.PI / 2; cyl(g, plastic('#c9c9c9'), x, .8, 0, .25, .2).rotation.x = Math.PI / 2; }
  const bar = box(g, red, 0, 1.3, 0, 2.2, .18, .18); bar.rotation.z = .1;
  const post = box(g, red, -.5, 1.4, 0, .18, 1.2, .18); post.rotation.z = -.3;
  box(g, black, -.7, 2, 0, .7, .18, .4);
  box(g, red, 1, 1.7, 0, .16, 1.4, .16);
  box(g, black, 1, 2.4, 0, .16, .16, 1.1);
});
// a little brown puppy with floppy ears
const puppy = thing((g) => {
  const brown = plastic('#a8713f'), dark = plastic('#5a3a22');
  box(g, brown, 0, .7, 0, .8, .6, 1.3);
  box(g, brown, 0, 1.2, .75, .7, .65, .6);
  box(g, plastic('#22232b'), 0, 1.12, 1.08, .2, .14, .1);
  box(g, dark, -.4, 1.2, .7, .12, .5, .3); box(g, dark, .4, 1.2, .7, .12, .5, .3);
  for (const x of [-.25, .25]) for (const z of [-.45, .45]) box(g, brown, x, .25, z, .2, .5, .2);
  const tail = box(g, brown, 0, 1.05, -.75, .12, .12, .5); tail.rotation.x = .7;
});
const samDog = thing((g) => {
  const c = plastic('#e9e2d0'), dark = plastic('#22232b');
  box(g, c, 0, .8, 0, .9, .7, 1.5); box(g, c, 0, 1.4, .85, .8, .7, .7);
  box(g, dark, 0, 1.3, 1.22, .22, .16, .1); box(g, dark, -.45, 1.4, .8, .12, .55, .35); box(g, dark, .45, 1.4, .8, .12, .55, .35);
  for (const x of [-.3, .3]) for (const z of [-.5, .5]) box(g, c, x, .3, z, .22, .6, .22);
});
// a flat TV with a blue screen
const makeTV = () => (g) => {
  box(g, plastic('#1f2128'), 0, 1.3, 0, 2.6, 1.6, .2);
  box(g, plastic('#4aa3f0'), 0, 1.3, .11, 2.3, 1.3, .02);
  box(g, plastic('#1f2128'), 0, .3, 0, .9, .1, .5); box(g, plastic('#1f2128'), 0, .45, 0, .15, .4, .15);
};
const tv = thing(makeTV()), tv2 = thing(makeTV()), tv3 = thing(makeTV());
// a white van with dark windows
const van = thing((g) => {
  const white = plastic('#f2f2f2'), black = plastic('#22232b');
  box(g, white, 0, 2.2, 0, 7, 3, 3);
  box(g, plastic('#2c3a55'), 3, 2.9, 0, 1, 1.1, 3.05);
  for (const x of [-2.3, 2.3]) for (const z of [-1.5, 1.5]) cyl(g, black, x, .7, z, .7, .4).rotation.x = Math.PI / 2;
});
const remotes = [0, 1, 2].map(() => thing('remote'));
const letter = thing('letter'), box1 = thing('parcel'), box2 = thing('parcel', { color: '#8a5a34' });
const cake = thing('cake');

// 0 In this town, every stranger gets a name tag that tells the truth about them.
shot(0, street, { light: 'day', sign: 'NAME TAGS\nTELL TRUTH', who: [me.point('front', { face: 'grin' })] });
shot(w('stranger'), street, { cam: 'follow', who: [visitor.walk('far_left', 'right', { wear: tagV, face: 'smile' })] });
shot(w('tag'), street, { cam: { move: 'push', on: tagBig, size: 'close' }, who: [], with: [tagBig.at('center', { spin: 1 })] });
shot(w('truth'), plaza, { light: 'morning', crowd: 'calm', who: [me.think('front', { face: 'hopeful' })] });
// 1 A new mailman came by, and boom, his tag said, Sam, loves dogs.
shot(L(1), yard, { light: 'morning', who: [sam.walk('path', 'mailbox', { hold: letter, face: 'smile' })] });
shot(w('boom'), yard, { sign: 'SAM\nLOVES DOGS', cam: { move: 'push', on: sam, size: 'medium' }, who: [sam.wave('center', { wear: tagS, face: 'grin' })], fx: [fx.flash(.05)] });
shot(w('loves'), park, { light: 'day', who: [sam.cheer('left', { wear: tagS, face: 'laugh' })], with: [samDog.at('right')] });
// 2 Once the whole street gets to know you, your tag falls off.
shot(L(2), street, { light: 'golden', crowd: 'calm', who: [sam.wave('center', { wear: tagS, face: 'smile' }), nb.wave('right', { look: sam })] });
shot(w('falls'), street, { light: 'golden', cam: { on: tagBig, size: 'close' }, who: [], with: [tagBig.at('center', { drop: 6, spin: 1 })] });
// 3 Then Mister Gray moved in next door, and his tag said, Mister Gray, do not trust.
shot(L(3), grayYard, { light: 'sunset', cam: 'lead', who: [gray.walk('far_left', 'path', { hold: box1, face: 'smile' })] });
shot(w('door'), grayYard, { light: 'sunset', door: 'opens', who: [gray.carry('step', { hold: box2, face: 'grin' }), me.gasp('front_left', { look: gray })] });
shot(w('said', 2), grayYard, { light: 'sunset', sign: 'MISTER GRAY\nDO NOT TRUST', cam: { move: 'push', on: gray, size: 'medium' }, who: [gray.stand('center', { wear: tagG, face: 'grin' })], fx: [fx.shake(.4)] });
shot(w('trust'), grayYard, { light: 'sunset', cam: { on: gray, size: 'close' }, who: [gray.wave('center', { wear: tagG, face: 'grin' })] });
// 4 Mom locked every door and told me to stay away from him.
shot(L(4), hall, { light: 'evening', door: 'closes', who: [mum.push('center', { face: 'worried' })] });
shot(w('told'), living, { light: 'evening', who: [mum.point('left', { look: me, face: 'angry' }), me.slump('right', { face: 'sad' })] });
// 5 But Mister Gray fixed my best friend Max's bike for free.
shot(L(5), garage, { light: 'room', who: [gray.dig('left', { wear: tagG, face: 'smile' })], with: [bike.at('center')], fx: [fx.sparkle('center', .5)] });
shot(w('maxs'), garage, { light: 'room', cam: { on: max, size: 'close' }, who: [max.cheer('right', { face: 'laugh' })] });
shot(w('free'), street, { light: 'day', cam: { on: bike, size: 'close' }, who: [], with: [bike.at('center', { spin: 1 })] });
// 6 He found my lost puppy and brought it home.
shot(L(6), park, { light: 'golden', cam: 'follow', who: [gray.walk('far_left', 'center', { wear: tagG, hold: puppy, face: 'smile' })] });
shot(w('brought'), yard, { light: 'golden', who: [gray.give('left', { wear: tagG, hold: puppy, to: me }), me.cheer('right', { face: 'laugh' })] });
// 7 So Max and I told everyone that his tag must be broken.
shot(L(7), school, { light: 'day', crowd: 'calm', who: [me.talk('left', { face: 'grin' }), max.point('right', { face: 'grin' })] });
shot(w('everyone'), school, { light: 'day', cam: { on: me, size: 'close' }, who: [me.talk('center', { face: 'determined' })] });
shot(w('broken'), street, { light: 'day', cam: { move: 'orbit', on: tagBig2, size: 'close' }, who: [], with: [tagBig2.at('center')] });
// 8 Soon the whole street got to know Mister Gray, and his tag fell off.
shot(L(8), street, { light: 'golden', crowd: 'cheer', who: [gray.wave('center', { wear: tagG, face: 'grin' }), nb.cheer('right'), mum.wave('left', { face: 'smile' })] });
shot(w('fell'), street, { light: 'golden', cam: { on: tagBig2, size: 'close' }, who: [], with: [tagBig2.at('center', { drop: 6 })] });
// 9 That night, even Mom left our door unlocked.
shot(L(9), yard, { light: 'night', door: 'open', cam: { on: mum, size: 'full' }, who: [mum.wave('step', { face: 'smile' })] });
shot(w('unlocked'), yard, { light: 'night', cam: { move: 'follow', on: gray, size: 'full' }, who: [gray.sneak('far_left', 'left', { face: 'grin' })] });
// 10 In the morning, every TV on our street was gone, and so was Mister Gray.
shot(L(10), street, { light: 'morning', sign: 'WHERE ARE\nOUR TVS', who: [nb.gasp('left', { face: 'surprised' }), mum.angry('right', { face: 'angry' })] });
shot(w('gone'), bedroom, { light: 'room', cam: { move: 'push', on: me, size: 'medium' }, who: [me.gasp('center', { face: 'surprised' })] });
shot(w('so', 2), grayYard, { light: 'morning', cam: 'pull', sign: 'MOVED OUT', who: [max.gasp('front_left', { face: 'surprised' })] });
// 11 The tag was right, and he was only nice so it would fall off.
shot(L(11), grayYard, { light: 'morning', cam: { on: tagBig2, size: 'close' }, who: [], with: [tagBig2.at('path')] });
shot(w('only'), road, { light: 'dusk', cam: { move: 'follow', on: gray, size: 'full' }, who: [gray.carry('center', { hold: tv, face: 'laugh' })] });
// 12 Max and I felt terrible, because we told everyone to trust him.
shot(L(12), park, { light: 'sunset', cam: 'high', who: [me.slump('left', { face: 'sad' }), max.slump('right', { face: 'sad' })] });
shot(w('told', 3), park, { light: 'sunset', cam: { on: me, size: 'close' }, who: [me.stand('center', { face: 'cry' })] });
// 13 Then we found a trail of TV remotes that had fallen out of his van.
shot(L(13), road, { light: 'day', who: [me.point('left', { face: 'surprised' }), max.gasp('right')], with: [remotes[0].at('front'), remotes[1].at('front_right')] });
shot(w('remotes'), road, { light: 'day', cam: { on: remotes[1], size: 'close' }, who: [], with: [remotes[0].at({ spot: 'center', dx: -2 }), remotes[1].at('center'), remotes[2].at({ spot: 'center', dx: 2 })] });
shot(w('fallen'), road, { light: 'day', cam: { move: 'push', on: van, size: 'wide' }, who: [], with: [van.at('center'), remotes[2].at('front', { drop: 3, delay: .3 })] });
// 14 We followed the remotes all the way to the next town, where he was a stranger again.
shot(L(14), road, { light: 'day', cam: 'lead', who: [me.run('far_left', 'center', { face: 'determined' }), max.run('left', 'right', { face: 'determined' })], with: [remotes[0].at('front'), remotes[1].at('front_right')] });
shot(w('next', 2), plaza, { light: 'golden', sign: 'NEXT TOWN', crowd: 'calm', who: [me.walk('far_left', 'left', { face: 'determined' }), max.walk('far_right', 'right', { face: 'determined' })] });
shot(w('stranger', 2), plaza, { light: 'golden', cam: { move: 'push', on: gray, size: 'medium' }, who: [gray.carry('center', { hold: tv2, wear: tagG, face: 'worried' })] });
// 15 His new tag said, Mister Gray, TV thief.
shot(L(15), plaza, { light: 'golden', sign: 'MISTER GRAY\nTV THIEF', cam: { on: gray, size: 'medium' }, who: [gray.gasp('center', { wear: tagG, face: 'surprised' })], fx: [fx.flash(.1)] });
shot(w('thief'), plaza, { light: 'golden', cam: { on: gray, size: 'close' }, who: [gray.shiver('center', { wear: tagG, face: 'worried' })] });
// 16 A police officer read it and caught him, and every TV came home.
shot(L(16), plaza, { light: 'golden', who: [cop.point('left', { look: gray, face: 'determined' }), gray.gasp('right', { wear: tagG, face: 'worried' })] });
shot(w('caught'), plaza, { light: 'golden', cam: { move: 'orbit', on: gray, size: 'wide' }, who: [cop.run('far_left', 'left', { face: 'determined' }), gray.fall('right', { wear: tagG, face: 'surprised' })], fx: [fx.dust('right', .5)] });
shot(w('every', 4), living, { light: 'room', who: [mum.carry('left', { hold: tv3, face: 'laugh' }), me.cheer('right', { face: 'laugh' })], fx: [fx.confetti(.4)] });
// 17 That same afternoon, a new family moved in next door.
shot(L(17), grayYard, { light: 'golden', cam: 'follow', who: [c1.walk('far_left', 'left', { hold: box1 }), c2.walk('far_right', 'right', { hold: box2 })] });
shot(w('family'), grayYard, { light: 'golden', who: [c1.wave('left', { face: 'smile' }), c3.wave('center', { face: 'smile' }), c2.wave('right', { face: 'smile' })] });
// 18 All three of them had tags that said, Mister Gray's cousins, do not trust.
shot(L(18), grayYard, { light: 'golden', sign: 'GRAY COUSINS\nDO NOT TRUST', who: [c1.stand('left', { wear: tag1, face: 'grin' }), c3.stand('center', { wear: tag3, face: 'grin' }), c2.stand('right', { wear: tag2, face: 'grin' })] });
shot(w('cousins'), grayYard, { light: 'golden', cam: { on: c1, size: 'close' }, who: [c1.stand('center', { wear: tag1, face: 'grin' })] });
shot(w('trust', 3), grayYard, { light: 'sunset', cam: { on: c3, size: 'close' }, who: [c3.wave('center', { wear: tag3, face: 'laugh' })] });
// 19 This time, Mom locked the door before they could even wave.
shot(L(19), hall, { light: 'evening', door: 'closes', cam: { on: mum, size: 'medium' }, who: [mum.push('center', { face: 'determined' })] });
shot(w('wave'), yard, { light: 'sunset', door: 'closes', who: [c1.wave('path', { wear: tag1, face: 'grin' }), c2.wave('front_right', { wear: tag2, face: 'grin' })] });
// 20 So tell me, would you open the door for them?
shot(L(20), yard, { light: 'sunset', cam: 'crane', who: [me.think('front', { face: 'hopeful' })] });
shot(w('door', 6), yard, { light: 'sunset', cam: { on: me, size: 'close' }, who: [me.think('center', { face: 'worried' })] });

snd(w('boom'), 'ding', { db: -8 });
snd(w('falls'), 'tap', { db: -10 });
snd(w('said', 2), 'low_hit', { db: -8 });
snd(L(4), 'latch', { db: -8 });
snd(L(5), 'hammer', { db: -10 });
snd(w('brought'), 'dog_pant', { db: -10 });
snd(w('fell'), 'tap', { db: -10 });
snd(w('gone'), 'crowd_murmur', { db: -12 });
snd(w('fallen'), 'truck_engine', { db: -10 });
snd(L(15), 'ding', { db: -6 });
snd(L(16), 'siren', { db: -10 });
snd(w('caught'), 'thud', { db: -10 });
snd(w('every', 4), 'crowd_cheer', { db: -12 });
snd(L(19), 'latch', { db: -6 });
