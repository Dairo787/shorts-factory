// WireFocus "Seven Errands", rich version. Running object: the Saturday list on the fridge. It holds seven errands and
// no goal; your goal is the shut laptop. At the end the goal is written above the list.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, hour, lamp, win, desk, plant, sparks, plate, shot, path, line } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const ERR = ['GROCERIES', 'PHARMACY', 'RETURN', 'CAR WASH', 'BANK', 'LAUNDRY', 'DRY CLEAN'];

  // the fridge with the list. n = lines written, goal 0..1 = the goal line written above them
  function fridge(c, x, { n = 7, goal = 0, done = 0, lit = 1 } = {}) {
    rect(c, x - 230, F - 1010, 460, 1010, .55, { r: 34, lw: 6 }); seg(c, [[x - 230, F - 300], [x + 230, F - 300]], .55, 5); seg(c, [[x + 190, F - 230], [x + 190, F - 110]], .6, 10);
    const top = F - 960; rect(c, x - 170, top, 340, 620, lit, { fill: grey(.94 * lit), r: 10 }); disc(c, x, top, 18, '#222', .9, 5);
    const ink = (y, s, size, a) => { c.save(); c.globalAlpha *= a; text(c, x - 130, y, s, size, 0, { dark: true, align: 'left' }); c.restore(); };
    ink(top + 60, 'SATURDAY', 44, 1); seg(c, [[x - 130, top + 92], [x + 130, top + 92]], .3, 4);
    ERR.forEach((e, i) => { const k = clamp(n - i); if (k <= 0) return; const y = top + 215 + i * 55; ink(y, e.slice(0, Math.ceil(e.length * k)), 32, 1); rect(c, x + 105, y - 15, 28, 28, .3, { fill: null, r: 4, lw: 3 }); if (done > i) seg(c, [[x + 108, y - 4], [x + 117, y + 6], [x + 138, y - 24]], 0.05, 7); });
    if (goal > 0) { const s = 'MY GOAL: 1 HR'; c.save(); c.fillStyle = '#111'; c.beginPath(); c.roundRect(x - 155, top + 108, 310 * out(ramp(goal, 0, .4)), 72, 12); c.fill(); c.restore(); if (goal > .25) text(c, x, top + 144, s.slice(0, Math.ceil(s.length * ramp(goal, .25, .7))), 36, 1); }
  }
  // laptop: x,y = middle of the base bottom, open 0..1
  function laptop(c, x, y, s, { open = 0, lit = 1 } = {}) {
    if (open > 0) { const h = s * .62 * ease(open); glow(c, x, y - h / 2, s, .35 * open); rect(c, x - s * .45, y - s * .07 - h, s * .9, h, lit, { fill: grey(.35 * open), r: 10, lw: 5 }); if (open > .8) for (let i = 0; i < 3; i++) rect(c, x - s * .34, y - h + i * s * .11, s * (.65 - i * .14), s * .045, null, { fill: '#fff', r: 5 }); }
    else { c.save(); line(c, lit, 5); c.fillStyle = '#151515'; path(c, [[x - s * .4, y - s * .34], [x + s * .4, y - s * .34], [x + s * .48, y - s * .07], [x - s * .48, y - s * .07]], true); c.fill(); c.stroke(); c.restore(); disc(c, x, y - s * .205, s * .05, grey(lit)); }
    rect(c, x - s / 2, y - s * .07, s, s * .07, lit, { r: 6, lw: 5 });
  }
  const table = (c, x) => desk(c, x, F, 340, 240, .65);
  function kitchen(c, far, day = .5) { far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); win(c, 700, 280, 300, 320, { p: .3, kind: 'sun', day, lit: .28 }); }); lamp(c, 780, 120, { on: .8, top: -400, w: 340, toY: F, a: .05 }); }
  const bag = (c, x, y, s = 1) => put(c, x, y, c => { rect(c, -50, -110, 100, 110, .9, { r: 8, lw: 6 }); seg(c, [[-25, -110], [-22, -145], [22, -145], [25, -110]], .9, 6); seg(c, [[-22, -110], [-30, -140]], .6, 8); }, { s });
  function car(c, x, y, lit = 1) { put(c, x, y, c => { c.save(); line(c, lit, 6); c.fillStyle = '#0d0d0d'; path(c, [[-170, -35], [-170, -95], [-100, -108], [-62, -175], [66, -175], [108, -108], [165, -92], [170, -35]], true); c.fill(); c.stroke(); c.restore(); seg(c, [[-92, -108], [100, -108]], lit, 4); seg(c, [[0, -173], [0, -108]], lit, 4); for (const w of [-95, 95]) disc(c, w, -36, 36, '#0a0a0a', lit, 9); }); }

  // S1: "Saturday morning, and the list on your fridge has seven errands."  first picture: fridge, you, shut laptop
  const first = (c, t, far, o, armR) => { kitchen(c, far); fridge(c, 340, o); table(c, 800); laptop(c, 800, F - 240, 240, { lit: o.goal ? 1 : .5 }); fig(c, 640, F, 360, { lit: 1, armL: armR }); };
  shot(0, L(1), [[0, 500, 740, 1.02], [at('fridge'), 430, 720, 1.12], [at('seven'), 440, 730, 1.14], [L(1), 500, 740, 1.04]], (c, t, far) => {
    const n = .6 + 6.4 * ramp(t, .2, at('errands') - .1);
    first(c, t, far, { n }, [-.42, -.22 - .04 * Math.sin(t * 13)]);
    const s = ramp(t, at('seven') - .05, .25); if (s > 0) plate(c, 760, 600, '7 ERRANDS', s, { size: 58 });
  });
  // S2: "Your goal isn't one of them."
  shot(L(1), L(2), [[L(1), 600, 760, 1.06], [at('isnt'), 660, 790, 1.14], [L(2), 670, 790, 1.18]], (c, t, far) => {
    const g = ramp(t, at('goal') - .15, .3);
    kitchen(c, far); fridge(c, 340, { lit: lerp(1, .5, g) }); table(c, 800); glow(c, 800, F - 270, 240, .35 * g); laptop(c, 800, F - 240, 240, {});
    if (g > 0) plate(c, 780, 680, 'YOUR GOAL', g, { size: 56 });
    const x = ramp(t, at('one') - .1, .3); G.cross(c, 340, 760, 130 * x, x);
    fig(c, 640, F, 360, { lit: 1, armR: mix([.1, .1], [.4, -.15], g) });
  }, { arrive: 'right' });
  // S3: "Groceries and the pharmacy, then a return and the car wash."  one street, four stops
  const sx = [200, 680, 1160, 1640], words = ['groceries', 'pharmacy', 'return', 'car'], names = ['GROCERIES', 'PHARMACY', 'RETURNS', 'CAR WASH'];
  shot(L(2), L(3), [[L(2), 300, 760, 1.04], ...words.map((w, i) => [at(w) + .15, sx[i] + 40, 750, 1.06]), [L(3), 1700, 750, 1.08]].sort((a, b) => a[0] - b[0]), (c, t) => {
    sx.forEach((x, i) => { const k = ramp(t, at(words[i]) - .2, .3), lit = .3 + .6 * k;
      rect(c, x - 190, 500, 380, F - 500, lit * .6, { r: 8 }); rect(c, x - 200, 420, 400, 96, lit, { r: 12 }); text(c, x, 470, names[i], 54, lit);
      rect(c, x - 150, 590, 300, 250, lit * .5, { fill: grey(.05 + .12 * k), r: 6 });
      if (i === 0) { for (let j = 0; j < 3; j++) bag(c, x - 90 + j * 90, 820, .7 * k); }
      if (i === 1) { seg(c, [[x, 640], [x, 780]], lit, 40); seg(c, [[x - 70, 710], [x + 70, 710]], lit, 40); }
      if (i === 2) { rect(c, x - 80, 670, 160, 120, lit, { r: 6, lw: 6 }); seg(c, [[x - 40, 640], [x - 75, 665], [x - 40, 690]], lit, 8); seg(c, [[x - 75, 665], [x + 40, 665]], lit, 8); }
      if (i === 3) { car(c, x, F - 40, lit); for (let j = 0; j < 14; j++) { const q = (t * .7 + j * .137) % 1; disc(c, x - 160 + (j * 71) % 320, 870 + q * 300, 9 + (j % 4) * 5, null, .8 * k * (1 - q), 3); } } });
    const i = words.reduce((a, w, j) => (t > at(w) - .3 ? j : a), 0), u = ease(ramp(t, at(words[i]) - .3, .5)), from = i ? sx[i - 1] + 130 : 0, x = lerp(from, sx[i] + 130, u), hop = u < 1 ? Math.abs(Math.sin(u * Math.PI * 3)) * 24 : 0;
    fig(c, x, F - hop, 320, { lit: 1, armR: [.22, .16] }); bag(c, x + 100, F - 80 - hop, .65);
  }, { arrive: 'left' });
  // S4: "First the small stuff, so the afternoon is free."
  shot(L(3), L(4), [[L(3), 520, 750, 1.08], [at('afternoon'), 560, 740, 1.02], [L(4), 570, 740, 1.05]], (c, t, far) => {
    kitchen(c, far); const d = clamp((t - at('first')) / .35, 0, 4);
    fridge(c, 340, { done: d });
    const f = ramp(t, at('afternoon') - .1, .4), fr = ramp(t, at('free') - .1, .25);
    rect(c, 640, 820, 330, 300, .8 * f, { fill: null, r: 30 }); if (f > 0) { text(c, 805, 880, 'AFTERNOON', 42, f); hour(c, 805, 1010, 150, { lit: .9, solid: false, a: f, turn: t * 2 }); }
    if (fr > 0) plate(c, 800, 730, 'FREE LATER', fr, { size: 50 });
    const tick = d < 4 ? Math.abs(Math.sin(d * Math.PI)) : 0; fig(c, 640, F, 320, { lit: 1, armL: d < 4 ? [-.48, -.1 - .15 * tick] : [-.2, -.35] });
  }, { arrive: 'zoom', d: .34, fx: 340, fy: 700 });
  // S5: "At noon you're in a parking lot, with five errands still to go."
  shot(L(4), L(5), [[L(4), 540, 800, 1.14], [at('lot'), 540, 750, 1.0], [at('five'), 540, 730, 1.04], [L(5), 540, 730, 1.08]], (c, t, far) => {
    far(.3, c => { rect(c, -100, 640, 1300, 500, .14, { r: 6 }); for (let i = 0; i < 9; i++) rect(c, -40 + i * 140, 720, 90, 120, .14, { r: 4, lw: 3 }); });
    const s = ramp(t, at('noon') - .15, .4); glow(c, 540, 260, 360, .35 * s); disc(c, 540, 260, 90 * back(s), '#fff'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * .4; seg(c, [[540 + Math.cos(a) * 120 * s, 260 + Math.sin(a) * 120 * s], [540 + Math.cos(a) * 165 * s, 260 + Math.sin(a) * 165 * s]], s, 8); }
    text(c, 860, 260, '12:00', 70, s);
    for (let i = 0; i < 6; i++) seg(c, [[-40 + i * 230, F - 40], [i * 230 + 10, F - 170]], .35, 6);
    car(c, lerp(-250, 330, out(ramp(t, at('parking') - .4, .8))), F - 10);
    for (let i = 0; i < 5; i++) { const k = ramp(t, at('five') - .1 + i * .1, .25), x = 190 + i * 175; if (k > 0) { bag(c, x, 760 - (1 - out(k)) * 300, 1.15); text(c, x, 815, String(i + 1), 46, k); } }
    const g = ramp(t, at('still') - .05, .25); if (g > 0) plate(c, 540, 470, '5 TO GO', g, { size: 80 });
    const slump = ramp(t, at('go') - .2, .4); fig(c, 760, F, 360, { lit: 1, lean: .1 * slump, armL: [-.12, .2], armR: [.12, .2] }); bag(c, 690, F - 20, .7); bag(c, 840, F - 20, .7);
  }, { arrive: 'right' });
  // S6: "Your laptop stays shut all day, and somehow the day feels productive."
  shot(L(5), L(6), [[L(5), 480, 820, 1.16], [at('day'), 500, 780, 1.08], [at('productive'), 600, 730, 1.0], [L(6), 600, 730, 1.03]], (c, t, far) => {
    const d = ramp(t, at('all') - .1, at('productive') - at('all'));
    far(.35, c => { win(c, 90, 320, 300, 300, { p: lerp(.15, 1.15, d), kind: 'sun', day: Math.sin(Math.PI * clamp(d)) * .7, lit: .28 }); for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    desk(c, 430, F, 480, 250, .7); laptop(c, 430, F - 250, 300, {});
    for (let i = 0; i < 16; i++) { const q = ramp(t, at('day') - .3 + i * .1, .3); disc(c, 300 + (i * 83) % 260, F - 292 - (i % 4) * 7, 4, grey(.8, q)); }
    const p = ramp(t, at('productive') - .15, .3), up = out(p);
    for (let i = 0; i < 5; i++) bag(c, 680 + (i % 3) * 130, F - Math.floor(i / 3) * 170, .95);
    if (p > 0) plate(c, 720, 470, 'PRODUCTIVE!', p, { size: 66 });
    sparks(c, 800, 700, ramp(t, at('productive'), .7), 12, 280);
    fig(c, 800, F - 260 * 0, 420, { lit: 1, armL: up > 0 ? mix([-.1, .15], [-.3, -.42], up) : [-.15, .15], armR: up > 0 ? mix([.1, .15], [.3, -.42], up) : [.15, .15] });
  }, { arrive: 'left' });
  // S7: "The errands never run out, so the free afternoon never comes."  a belt that keeps delivering
  shot(L(6), L(7), [[L(6), 520, 760, 1.04], [at('out'), 560, 740, 1.0], [at('free', 2), 580, 720, 1.06], [L(7), 580, 720, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) rect(c, -200 + i * 190, 180, 150, 900, .09, { fill: '#080808', lw: 2 }); });
    rect(c, 330, 880, 900, 60, .8, { r: 30 }); for (let i = 0; i < 7; i++) disc(c, 370 + i * 140, 970, 30, null, .5, 5);
    const off = (t - L(6)) * 240; for (let i = 0; i < 6; i++) { const x = ((i * 190 - off) % 1140 + 1140) % 1140 + 250; bag(c, x, 875, 1.2); }
    rect(c, 950, 620, 200, 260, .7, { fill: '#0b0b0b', r: 10 }); text(c, 1000, 700, '+1', 60, .5 + .5 * pulse((t * 2.2) % 1, 0, 1));
    const n = ramp(t, at('never') - .1, .25); if (n > 0) plate(c, 520, 280, 'NEVER RUNS OUT', n, { size: 62, dark: true });
    const fr = ramp(t, at('free', 2) - .2, .3), gone = ease(ramp(t, at('never', 2) - .1, .8));
    if (fr > 0) put(c, lerp(760, 1350, gone), 560, c => { rect(c, -180, -100, 360, 200, 1, { r: 26 }); text(c, 0, -30, 'FREE', 60, 1); text(c, 0, 45, 'AFTERNOON', 46, 1); }, { a: fr, r: gone * .2 });
    const reach = ramp(t, at('free', 2), .3), w = Math.sin(t * 10) * .06;
    fig(c, 200, F, 420, { lit: 1, lean: .08 * reach, armR: reach > 0 ? [.45 + w, -.35 * reach] : [.4 + w, .05], armL: [.3 - w, .1] });
  }, { arrive: 'up' });
  // S8: "Your best hours keep going to the jobs that need you least."
  shot(L(7), L(8), [[L(7), 540, 720, 1.1], [at('going'), 540, 750, 1.0], [at('least'), 540, 770, 1.06], [L(8), 540, 770, 1.08]], (c, t, far) => {
    far(.3, c => { win(c, 400, 240, 280, 280, { p: .25, kind: 'sun', day: .5, lit: .22 }); });
    const b = ramp(t, at('best') - .15, .3); text(c, 540, 270, 'BEST HOURS', 70, b);
    [['ERRANDS', 830], ['GOAL', 250]].forEach(([n, x], j) => { rect(c, x - 180, 900, 360, 190, j ? .35 : .9, { r: 16 }); text(c, x, 855, n, 52, j ? .5 : 1); });
    const go = at('going') - .15; for (let i = 0; i < 4; i++) { const q = ease(ramp(t, go + i * .3, .6)), x0 = 240 + i * 200, x1 = 730 + (i % 2) * 190, y1 = 945 + Math.floor(i / 2) * 100;
      hour(c, lerp(x0, x1, q), lerp(430, y1, q) - Math.sin(q * Math.PI) * 150, lerp(150, 90, q), { lit: 1, turn: t * 2, a: ramp(t, L(7) - .1 + i * .08, .2) }); }
    const n = ramp(t, at('need') - .1, .25); if (n > 0) plate(c, 760, 720, 'NEED YOU LEAST', n, { size: 46, dark: true });
    const push = Math.max(...[0, 1, 2, 3].map(i => pulse(t, go + i * .3, .4)));
    laptop(c, 250, 1080, 220, { lit: .45 }); fig(c, 540, F, 290, { lit: 1, armR: mix([.15, .05], [.42, -.3], push), armL: [-.15, .1] });
  }, { arrive: 'right' });
  // S9: "Nothing on that list spoils in an hour."
  shot(L(8), L(9), [[L(8), 500, 760, 1.04], [at('spoils'), 560, 750, 1.08], [L(9), 580, 750, 1.14]], (c, t, far) => {
    kitchen(c, far); fridge(c, 340, {});
    const h = ramp(t, at('hour') - .4, .35), turn = 6.283 * ease(ramp(t, at('spoils') - .2, 1.0));
    hour(c, 800, 520, 300 * lerp(.8, 1, h), { lit: lerp(.5, 1, h), turn }); if (h > 0) plate(c, 800, 730, '1 HOUR', h, { size: 64 });
    const ok = ramp(t, at('spoils'), .6); for (let i = 0; i < 3; i++) { bag(c, 700 + i * 110, F, .95); if (ok > i * .3) seg(c, [[678 + i * 110, F - 190], [697 + i * 110, F - 170], [728 + i * 110, F - 215]], 1, 9); }
    const no = ramp(t, at('nothing') - .05, .3), shr = Math.sin(clamp(no) * 3.14) * .04; fig(c, 610, F, 310, { lit: 1, lean: shr, armL: [-.25, -.2 * no], armR: [.25, -.2 * no] });
  }, { arrive: 'down' });
  // S10: "Phone in the other room."
  shot(L(9), L(10), [[L(9), 480, 770, 1.06], [at('room') + .3, 600, 770, 1.02], [L(10), 600, 770, 1.06]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); });
    seg(c, [[660, -200], [660, F]], .6, 14); rect(c, 720, 520, 280, F - 520, .65, { r: 6 }); text(c, 860, 450, 'OTHER ROOM', 44, .8); lamp(c, 860, 120, { on: .5, top: -400, w: 150, toY: F, a: .06 });
    rect(c, 770, F - 260, 190, 260, .55, { r: 8 });
    const go = ease(ramp(t, at('phone') - .1, at('room') - at('phone') + .1)), px = lerp(360, 865, go), py = lerp(F - 330, F - 285, go) - Math.sin(go * Math.PI) * 60, x = lerp(250, 640, go) - 260 * ease(ramp(t, at('room') + .2, .5)), back_ = ramp(t, at('room') + .2, .3);
    fig(c, x, F, 400, { lit: 1, armR: back_ < 1 ? mix([.35, -.2], [.1, .1], back_) : null });
    put(c, back_ > 0 ? 865 : Math.max(px, x + 150), py, c => { rect(c, -38, -70, 76, 140, 1, { r: 14, lw: 6 }); rect(c, -24, -52, 48, 100, null, { fill: grey(.6 * (1 - back_)), r: 6 }); });
    plate(c, 340, 560, 'PHONE OUT', ramp(t, at('phone') - .05, .25), { size: 60 });
    laptop(c, 150, F - 4, 200, { lit: .6 });
  }, { arrive: 'right' });
  // S11: "Before the keys leave the hook, open the laptop."
  shot(L(10), L(11), [[L(10), 500, 740, 1.0], [at('keys'), 420, 700, 1.14], [at('open'), 600, 790, 1.1], [L(11), 610, 780, 1.14]], (c, t, far) => {
    far(.35, c => { rect(c, 820, 400, 260, 740, .2, { r: 8 }); disc(c, 850, 790, 10, grey(.35)); for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    const k = ramp(t, at('keys') - .15, .3), sw = Math.sin(t * 7) * .12 * (1 - ramp(t, at('hook') + .4, .6));
    rect(c, 180, 470, 260, 44, .8, { r: 10 }); seg(c, [[310, 514], [310, 560]], .9, 7);
    put(c, 310, 560, c => { disc(c, 0, 36, 38, null, 1, 10); seg(c, [[0, 74], [0, 200]], 1, 14); seg(c, [[0, 160], [38, 160]], 1, 12); seg(c, [[0, 195], [30, 195]], 1, 12); }, { r: sw, a: .55 + .45 * k });
    if (k > 0) plate(c, 310, 880, 'KEYS STAY', ramp(t, at('leave') - .05, .25), { size: 52, dark: true });
    const op = ramp(t, at('open') - .05, at('laptop', 2) - at('open') + .3);
    desk(c, 740, F, 420, 240, .7); laptop(c, 740, F - 240, 320, { open: op }); sparks(c, 740, F - 380, ramp(t, at('laptop', 2) + .1, .6), 14, 320);
    const r = ease(ramp(t, at('open') - .4, .4)); fig(c, 420, F, 380, { lit: 1, armR: mix([.1, .1], [.47, -.1 - .15 * ease(op)], r) });
  }, { arrive: 'left' });
  // S12: the first picture again, with one change: your goal is written above the seven errands
  shot(L(11), G.dur + 1, [[L(11), 500, 740, 1.08], [at('above'), 420, 690, 1.16], [at('goal', 2) + .3, 450, 700, 1.14], [G.dur + .4, 500, 740, 1.03, 'lin']], (c, t, far) => {
    const g = ramp(t, at('above') - .2, at('goal', 2) - at('above') + .4);
    first(c, t, far, { goal: g }, g > 0 && g < 1 ? [-.4, -.18] : [-.1, .1]);
    sparks(c, 340, 515, ramp(t, at('goal', 2), .7), 14, 300); glow(c, 340, 515, 300, .25 * ramp(t, at('goal', 2), .4));
    const p = ramp(t, at('goal', 2) - .05, .25); if (p > 0) plate(c, 770, 600, 'GOAL FIRST', p, { size: 54 });
  }, { arrive: 'zoom', d: .36, fx: 340, fy: 700 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
